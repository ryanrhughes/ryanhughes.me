import assert from 'node:assert/strict';
import test from 'node:test';
import site, { TinyTroubleRoom } from './games.mjs';

const origin = 'https://ryanhughes.me';
const url = origin + '/tt-room/ABC234?v=TT023&role=';
const upgrade = { Upgrade: 'websocket', Origin: origin };
const req = (path, headers = upgrade) => new Request(path, { headers });

// Only the Cloudflare APIs are doubled. Test the actual router and room handlers.
class Socket {
  readyState = 1;
  messages = [];
  accept() {}
  serializeAttachment(a) { this.a = a; }
  deserializeAttachment() { return this.a; }
  send(data) { this.messages.push(JSON.parse(data)); }
  close(code) { this.readyState = 3; this.code = code; }
}

globalThis.WebSocketPair = class {
  constructor() { this[0] = { server: this[1] = new Socket() }; }
};
const NativeResponse = globalThis.Response;
globalThis.Response = class extends NativeResponse {
  constructor(body, init) {
    if (init?.status !== 101) return super(body, init);
    super(null, { status: 200 });
    this.webSocket = init.webSocket;
  }
};

function room() {
  const sockets = [];
  const ctx = {
    acceptWebSocket(socket, tags) { socket.tags = tags; sockets.push(socket); },
    getWebSockets(tag) { return sockets.filter(s => s.tags.includes(tag)); },
  };
  let instance = new TinyTroubleRoom(ctx);
  return {
    join: role => instance.fetch(req(url + role)).webSocket.server,
    send: (s, data) => instance.webSocketMessage(s, JSON.stringify(data)),
    leave: s => instance.webSocketClose(s),
    wake: () => { instance = new TinyTroubleRoom(ctx); },
  };
}

test('site routes remain separate, upgrades require same origin and matching version', async () => {
  const env = {
    TINY_TROUBLE_ROOMS: { idFromName: c => c, get: c => ({ fetch: () => new Response(c) }) },
    ASSETS: { fetch: () => new Response('asset') },
  };
  assert.equal(await (await site.fetch(req(origin + '/'), env)).text(), 'asset');
  const version = async route => (await (await site.fetch(req(origin + route), env)).json()).version;
  assert.equal(await version('/lo-room/health'), 'LO022');
  assert.equal(await version('/tt-room/health'), 'TT023');
  assert.equal(site.fetch(req(url + 'host', {}), env).status, 426);
  assert.equal(site.fetch(req(url + 'host', { ...upgrade, Origin: 'https://other.example' }), env).status, 403);
  assert.equal(site.fetch(req(url + 'nobody'), env).status, 400);
  assert.equal(site.fetch(req(url.replace('TT023', 'TT020') + 'host'), env).status, 400);
  assert.equal(site.fetch(req(url.replace('ABC234', 'abc-12') + 'host'), env).status, 400);
  assert.equal(await site.fetch(req(url + 'host'), env).text(), 'ABC234');
});

test('one host, seven guests, hibernation, late join, host exit and room reuse', () => {
  const r = room();
  assert.equal(r.join('guest').messages[0].error, 'missing');
  const host = r.join('host');
  assert.equal(r.join('host').messages[0].error, 'taken');
  const guests = Array.from({ length: 7 }, () => r.join('guest&hero=4&skin=2'));
  assert.equal(host.messages.at(-1).h, 4);
  assert.equal(host.messages.at(-1).skin, 2);
  assert.equal(r.join('guest').messages[0].error, 'full');
  r.wake();
  const link = guests[0].a.link;
  r.send(host, { type: 'one', link, data: { type: 'welcome', id: 1 } });
  assert.equal(guests[0].messages.at(-1).id, 1);
  assert.equal(guests[1].messages.at(-1).type, 'ready');
  r.send(host, { type: 'all', data: { type: 'snapshot', frame: 3 } });
  assert.ok(guests.every(g => g.messages.at(-1).frame === 3));
  r.leave(guests[0]);
  assert.deepEqual(host.messages.at(-1), { type: 'leave', link });
  const late = r.join('guest');
  assert.equal(late.messages[0].type, 'ready');
  r.leave(host);
  assert.ok([...guests, late].every(g => g.readyState === 3));
  r.join('host');
  const next = r.join('guest');
  r.leave(host);
  assert.equal(next.readyState, 1);
});

test('guest identity, direction checks, bounded selections and size/rate limits', () => {
  const r = room();
  const host = r.join('host');
  const a = r.join('guest'), b = r.join('guest');
  const before = host.messages.length;
  r.send(a, { type: 'choice', round: 1, kind: 'say', value: 8 });
  r.send(a, { type: 'all', data: { type: 'snapshot' } });
  assert.equal(host.messages.length, before);
  const choice = { type: 'choice', round: 1, kind: 'say', value: 4 };
  r.send(a, { ...choice, link: b.a.link, text: 'extra' });
  assert.deepEqual(host.messages.at(-1), { type: 'data', link: a.a.link, data: choice });
  r.send(a, { type: 'input', round: 1, l: true, j: 1, u: 0, id: 7 });
  assert.deepEqual(host.messages.at(-1).data, { type: 'input', round: 1, l: true, r: false, j: 1, u: 0 });
  r.send(a, 'x'.repeat(321));
  assert.equal(a.code, 1009);
  for (let i = 0; i < 81; i++) r.send(b, {});
  assert.equal(b.code, 1008);
});
