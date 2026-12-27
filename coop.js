// Savienojums spēlei kopā. Divi ceļi: artefakta istaba (claude.ai lapā) vai tiešs savienojums starp ierīcēm (PeerJS).
// LINK.open(code, host, cb) -> { send(obj), close() }; cb: msg(from, obj), up(), fail(iemesls), gone(from)
const LINK = (() => {
  const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', PRE = 'bogbrawl-v14-'; let room_, js;
  const code = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), v => ABC[v % ABC.length]).join('');
  const clean = t => String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  const room = () => room_ || (room_ = window.claude && claude.use ? Promise.race([claude.use('room'), new Promise(r => setTimeout(() => r(null), 6000))]).catch(() => null) : Promise.resolve(null));
  const lib = () => js || (js = window.Peer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'peerjs.min.js'; s.onload = ok; s.onerror = () => { js = null; no(Error('net')); }; document.head.append(s); }));
  async function open(c, host, cb) {
    let dead = false, close = () => {}, send = () => {}; const L = { send: o => { if (!dead) try { send(o); } catch (e) {} }, close: () => { if (dead) return; dead = true; try { close(); } catch (e) {} } }, fail = w => { if (!dead) { L.close(); cb.fail(w); } };
    const R = await room();
    if (R) { try {
      const q = await R.join('bog-' + c.toLowerCase()), mine = host ? 'h' : 'g', his = host ? 'g' : 'h'; if (dead) { q.leave(); return L; }
      const off = q.on(his, m => { const d = m && (m.data !== undefined ? m.data : m.payload); if (!dead && d && typeof d === 'object' && !(m.isMe && m.sameTab)) cb.msg(String(d.me || 'h').slice(0, 24), d); }, () => {});
      send = o => { const r = q.emit(mine, o); if (r && r.catch) r.catch(() => {}); }; close = () => { if (typeof off === 'function') off(); q.leave(); }; L.kind = 'room'; cb.up(L);
    } catch (e) { fail('net'); } return L; }
    try { await lib(); } catch (e) { fail('net'); return L; } if (dead) return L;
    const P = new Peer(host ? PRE + c : undefined, { debug: 0 }), all = new Map(); close = () => P.destroy(); L.kind = 'peer';
    const wire = k => { k.on('data', d => { if (!dead && d && typeof d === 'object') cb.msg(k.peer, d); }); const end = () => { if (all.delete(k.peer) && !dead) cb.gone(k.peer); }; k.on('close', end); k.on('error', end); };
    P.on('error', e => { const t = e && e.type; if (t === 'peer-unavailable') fail('none'); else if (t === 'unavailable-id') fail('used'); else if (t === 'disconnected' || (t === 'network' && all.size)) return; else if (!all.size) fail('net'); });
    P.on('disconnected', () => { if (!dead && !P.destroyed) setTimeout(() => { if (!dead && !P.destroyed && P.disconnected) try { P.reconnect(); } catch (e) {} }, 1500); });
    if (host) { P.on('open', () => cb.up(L)); P.on('connection', k => { if (all.size > 7) return k.close(); k.on('open', () => { all.set(k.peer, k); }); wire(k); }); send = o => { for (const k of all.values()) if (k.open) k.send(o); }; }
    else P.on('open', () => { const k = P.connect(PRE + c, { reliable: true, serialization: 'json' }); wire(k); k.on('open', () => { all.set(k.peer, k); cb.up(L); }); send = o => { if (k.open) k.send(o); }; });
    return L;
  }
  return { open, code, clean, room };
})();
