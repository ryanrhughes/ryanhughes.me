// Each invite maps to one ephemeral room. The host simulates the level.
// Socket attachments survive hibernation. No database or room history is needed.
const VERSION = 'TT023';
const ROOM = /^[A-HJ-NP-Z2-9]{6}$/;
const headers = { 'Cache-Control': 'no-store' };
const fail = (reason, status = 400) => new Response(reason, { status, headers });
const isOpen = socket => socket.readyState === 1;

export function tinyTrouble(request, env) {
  const url = new URL(request.url);
  if (url.pathname === '/tt-room/health') {
    return Response.json({ relay: true, version: VERSION }, { headers });
  }
  const code = url.pathname.slice('/tt-room/'.length);
  const params = url.searchParams;
  if (!ROOM.test(code) || params.get('v') !== VERSION) return fail('Invalid room or version');
  if (!['host', 'guest'].includes(params.get('role'))) return fail('Invalid role');
  if (request.method !== 'GET' || request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
    return fail('WebSocket required', 426);
  }
  if (request.headers.get('Origin') !== url.origin) return fail('Same origin required', 403);
  const rooms = env.TINY_TROUBLE_ROOMS;
  return rooms.get(rooms.idFromName(code)).fetch(request);
}

function close(socket, code = 1000, reason = 'Room closed') {
  try { socket.close(code, reason); } catch { /* already gone */ }
}

function send(socket, packet) {
  try { socket.send(JSON.stringify(packet)); }
  catch { close(socket, 1011, 'Connection lost'); }
}

const count = n => Number.isSafeInteger(n) && n >= 0;
const choices = new Map([['say', 8], ['digit', 12], ['elf', 1], ['question', 4], ['guess', 6], ['hide', 12], ['ready', 1], ['tile', 50], ['down', 1], ['clue', 2]]);

// Rebuild guest packets so extra fields, text and claimed player IDs never reach the host.
function guestPacket({ type, round, l, r, j, u, kind, value }) {
  if (!count(round)) return;
  if (type === 'input' && count(j) && count(u)) {
    return { type, round, l: l === true, r: r === true, j, u };
  }
  if (type === 'choice' && count(value) && value < choices.get(kind)) {
    return { type, round, kind, value };
  }
}

export class TinyTroubleRoom {
  constructor(ctx) {
    this.ctx = ctx;
    this.rates = new WeakMap();
  }

  host() {
    return this.ctx.getWebSockets('host').find(isOpen);
  }

  guests() {
    return this.ctx.getWebSockets('guest').filter(isOpen);
  }

  fetch(request) {
    const params = new URL(request.url).searchParams;
    const role = params.get('role');
    const host = this.host();
    const n = this.guests().length;
    const error = role === 'host'
      ? (host || n ? 'taken' : null)
      : (!host ? 'missing' : n >= 7 ? 'full' : null);
    const [client, socket] = Object.values(new WebSocketPair());
    const upgrade = () => new Response(null, { status: 101, webSocket: client });
    if (error) {
      socket.accept();
      send(socket, { type: 'error', error });
      close(socket, 1008, 'Room unavailable');
      return upgrade();
    }

    // One host session per code. Ignore late disconnects from previous sessions.
    const session = role === 'host' ? crypto.randomUUID() : host.deserializeAttachment().session;
    const link = role === 'guest' ? crypto.randomUUID() : null;
    this.ctx.acceptWebSocket(socket, [role]);
    socket.serializeAttachment({ role, session, link });
    send(socket, { type: 'ready' });
    if (role === 'guest') {
      const hero = Number(params.get('hero'));
      const skin = Number(params.get('skin'));
      send(host, {
        type: 'join', link,
        h: count(hero) && hero < 14 ? hero : 0,
        skin: count(skin) && skin < 5 ? skin : 0,
      });
    }
    return upgrade();
  }

  webSocketMessage(socket, raw) {
    const { role, session, link } = socket.deserializeAttachment();
    if (!isOpen(socket)) return;
    const limit = role === 'host' ? 32768 : 320;
    if (typeof raw !== 'string' || raw.length > limit) return close(socket, 1009, 'Invalid size');
    const now = Date.now();
    let rate = this.rates.get(socket);
    if (!rate || now - rate.start >= 1000) {
      rate = { start: now, sent: 0 };
      this.rates.set(socket, rate);
    }
    if (++rate.sent > 80) return close(socket, 1008, 'Too many messages');
    let message;
    try { message = JSON.parse(raw); } catch { return; }
    if (!message || typeof message !== 'object') return;

    if (role === 'guest') {
      const host = this.host();
      if (host?.deserializeAttachment().session !== session) return close(socket);
      const data = guestPacket(message);
      if (data) send(host, { type: 'data', link, data });
      return;
    }

    const { type, data } = message;
    const guests = this.guests();
    if (type === 'all' && ['roster', 'start', 'snapshot', 'lobby'].includes(data?.type)) {
      // One host upload per frame, even in a full room.
      for (const guest of guests) send(guest, data);
      return;
    }
    const target = guests.find(g => g.deserializeAttachment().link === message.link);
    if (!target) return;
    if (type === 'close') close(target);
    if (type === 'one' && ['welcome', 'start', 'reject'].includes(data?.type)) send(target, data);
  }

  webSocketClose(socket) {
    const { role, session, link } = socket.deserializeAttachment();
    close(socket);
    if (role === 'host') {
      for (const guest of this.guests()) {
        if (guest.deserializeAttachment().session === session) close(guest, 1000, 'Host left');
      }
    } else {
      const host = this.host();
      if (host?.deserializeAttachment().session === session) send(host, { type: 'leave', link });
    }
  }

  webSocketError(socket) {
    this.webSocketClose(socket);
  }
}
