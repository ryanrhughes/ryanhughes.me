// Site build only. A single same-origin WebSocket carries all 2–8 players'
// updates. The standalone build uses relay.js instead.
const PARTY_VERSION = 'TT023';

function openRoomTransport(p, join, code) {
  const url = new URL('/tt-room/' + code, location.href);
  url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  url.searchParams.set('v', PARTY_VERSION);
  url.searchParams.set('role', p.role);
  if (join) {
    url.searchParams.set('hero', prefs.hero);
    url.searchParams.set('skin', prefs.hat);
  }

  const socket = new WebSocket(url.href);
  const links = new Map();
  p.peer = { destroy() { links.clear(); socket.close(); } };

  function fail(reason) {
    if (p === party && !p.failed) roomError(p, reason);
  }
  function send(packet) {
    if (socket.readyState !== 1) return;
    // Skip stale frames on a slow uplink. Never drop the end of a round.
    if (packet.data?.type === 'snapshot' && !packet.data.state.won && socket.bufferedAmount > 65536) return;
    try { socket.send(JSON.stringify(packet)); }
    catch { fail('CONNECTION LOST. PLEASE TRY AGAIN.'); }
  }

  if (join) p.host = { open: true, send };
  else p.broadcast = data => send({ type: 'all', data });

  socket.onerror = () => fail('ROOMS OFFLINE. PLEASE TRY AGAIN.');
  socket.onclose = () => fail(join ? 'ROOM CLOSED. CHECK WITH YOUR HOST.' : 'CONNECTION LOST. CREATE A NEW ROOM.');
  socket.onmessage = event => {
    if (party !== p || p.failed) return;
    let msg;
    try { msg = JSON.parse(event.data); } catch { return; }
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'error') {
      if (msg.error === 'full') return fail('ROOM FULL - TRY AGAIN LATER');
      if (msg.error === 'taken') return fail('CODE TAKEN. CREATE ANOTHER ROOM.');
      return fail('ROOM NOT FOUND. CHECK THE CODE.');
    }
    if (msg.type === 'ready') {
      if (join) {
        p.status = 'FINDING ROOM...';
      } else {
        clearTimeout(p.timeout);
        p.ready = true;
        p.status = 'SHARE THE CODE AND WAIT FOR A FRIEND';
        go('lobby');
      }
      return;
    }

    if (join) return guestData(p, msg);
    const id = msg.link;
    if (msg.type === 'join') {
      // Reuse the game's roster, validation, late-join and input handling.
      const link = new PartyRelayEvents();
      links.set(id, link);
      link.metadata = { version: PARTY_VERSION, h: msg.h, skin: msg.skin };
      link.send = data => send({ type: 'one', link: id, data });
      link.close = () => send({ type: 'close', link: id });
      hostListen(p, link);
      link.open = true;
      link.emit('open');
    } else if (msg.type === 'data') {
      links.get(id)?.emit('data', msg.data);
    } else if (msg.type === 'leave') {
      const link = links.get(id);
      if (!link) return;
      links.delete(id);
      link.open = false;
      link.emit('close');
    }
  };
}
