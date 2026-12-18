// Kotodama: conexión en vivo entre aparatos (WebRTC con PeerJS, sin cuentas).
// Una persona crea una sala con un código de 4 letras y la otra se une con ese código.
// Si se configura un relevo TURN de Metered en Panel de padres, también funciona con datos o en otra casa.
(() => {
  const L = K.live = {};
  const PFX = 'kotodama-sala-';
  const loadPeer = () => window.Peer ? Promise.resolve() : new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'vendor/peerjs.min.js'; s.onload = res; s.onerror = () => rej({ code: 'nolib' }); document.head.appendChild(s); });
  // relevo gratuito sin cuenta (Open Relay de Metered, clave compartida pública): sirve cuando los aparatos
  // no logran verse directo (iPhone/iPad en el mismo wifi a veces no se encuentran)
  const openRelay = async () => {
    const user = (Math.floor(Date.now() / 1000) + 24 * 3600) + ':kotodama';
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode('openrelayprojectsecret'), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
    const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(user));
    const credential = btoa(String.fromCharCode(...new Uint8Array(sig)));
    const h = 'staticauth.openrelay.metered.ca';
    return { urls: ['turn:' + h + ':80', 'turn:' + h + ':80?transport=tcp', 'turn:' + h + ':443', 'turns:' + h + ':443?transport=tcp'], username: user, credential };
  };
  const iceServers = async () => {
    const st = K.state.settings || {}, list = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.relay.metered.ca:80' }];
    if (st.turnUser && st.turnPass) { const c = { username: st.turnUser, credential: st.turnPass };
      list.push(Object.assign({ urls: 'turn:global.relay.metered.ca:80' }, c), Object.assign({ urls: 'turn:global.relay.metered.ca:80?transport=tcp' }, c), Object.assign({ urls: 'turn:global.relay.metered.ca:443' }, c), Object.assign({ urls: 'turns:global.relay.metered.ca:443?transport=tcp' }, c)); }
    else { try { list.push(await openRelay()); } catch (e) { } }
    return list;
  };
  L.relayReady = () => { const st = K.state.settings || {}; return !!(st.turnUser && st.turnPass); };
  // el iPhone corta la conexión con el servidor de salas al cambiar de app o apagar la pantalla:
  // la sala sigue "abierta" en pantalla pero ya nadie la encuentra. La volvemos a registrar sola.
  const keepAlive = (peer) => {
    // reintentos espaciados (2 s, 4 s, 8 s… hasta 30 s), máximo 8 seguidos, para no saturar el servidor
    let n = 0, timer = null, hid = 0;
    const again = () => { timer = null; if (peer.destroyed || !peer.disconnected || n >= 8) return; n++; try { peer.reconnect(); } catch (e) { } };
    const later = () => { if (timer || peer.destroyed || n >= 8) return; timer = setTimeout(again, Math.min(30000, 2000 * Math.pow(2, n))); };
    peer.on('open', () => { n = 0; });
    peer.on('disconnected', later);
    // al volver de otra app la conexión puede quedar "medio muerta" sin avisar: se renueva una vez
    const vis = () => { if (peer.destroyed) { document.removeEventListener('visibilitychange', vis); return; }
      if (document.hidden) { hid = Date.now(); return; }
      const away = hid && Date.now() - hid > 5000; hid = 0;
      if (peer.disconnected) { n = 0; later(); }
      else if (away) { try { peer.disconnect(); } catch (e) { } } };
    document.addEventListener('visibilitychange', vis);
  };
  // al entrar: si la sala no aparece puede estar reconectándose; reintenta unos segundos
  // si el servidor de códigos falla un momento (red, servidor ocupado) o la sala no aparece aún, reintenta solo
  const SOFT = ['nosala', 'network', 'server-error', 'socket-error', 'socket-closed', 'red'];
  const retry = async (fn) => { for (let i = 0; ; i++) { try { return await fn(); } catch (e) { if (!(e && SOFT.includes(e.code)) || i >= 4) throw e; await new Promise(r => setTimeout(r, 1500 + i * 1500)); } } };
  // teclado del iPhone: sin autocorrector en la casilla del código
  document.addEventListener('focusin', (e) => { const t = e.target; if (t && t.tagName === 'INPUT' && t.id === 'cd') { t.setAttribute('autocorrect', 'off'); t.setAttribute('autocapitalize', 'characters'); t.setAttribute('autocomplete', 'off'); t.spellcheck = false; } });
  L.newCode = () => Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 24)]).join('');
  // enlace: send(obj), recv(tipo) → promesa del siguiente mensaje de ese tipo ({gone:true} si se corta), close()
  // Si se corta (iPhone en segundo plano, wifi…) el enlace NO se pierde: se vuelve a conectar solo hasta 3 minutos
  // y reenvía lo que el otro no alcanzó a recibir (cada mensaje lleva número). Así la pelea sigue donde iba.
  const link = (peer, conn, host) => {
    const box = {}, wait = {}, outbox = []; let gone = false, cur = null, live = false, out = 0, rin = 0, downAt = 0, timer = null, hid = 0;
    const take = (t) => { if (box[t] && box[t].length) return box[t].shift(); return null; };
    const raw = (o) => { try { if (cur && live) cur.send(o); } catch (e) { } };
    const k = { host, code: null, peer, get conn() { return cur; },
      send: (o) => { if (gone) return; const s = ++out; outbox.push({ s, o }); if (outbox.length > 400) outbox.shift(); raw({ t: '_m', s, o }); },
      recv: (t) => { const m = take(t); if (m) return Promise.resolve(m); if (gone) return Promise.resolve({ gone: true }); return new Promise(r => { (wait[t] = wait[t] || []).push(r); }); },
      onGone: null, onDown: null, onUp: null,
      close: () => { if (gone) return; raw({ t: 'bye' }); gone = true; clearTimeout(timer); L.bar(null); setTimeout(() => { try { cur && cur.close(); } catch (e) { } try { peer.destroy(); } catch (e) { } }, 300); },
      get gone() { return gone; } };
    const deliver = (m) => { const ws = wait[m.t]; if (ws && ws.length) ws.shift()(m); else (box[m.t] = box[m.t] || []).push(m); };
    const end = (why) => { if (gone) return; gone = true; clearTimeout(timer); L.bar(null); Object.values(wait).forEach(ws => ws.splice(0).forEach(r => r({ gone: true, why }))); k.onGone && k.onGone(why); try { peer.destroy(); } catch (e) { } };
    const bar = () => { const b = L.bar('<span>📡 Se cortó la conexión. Volviendo a conectar…</span><button data-q>Salir</button>'); b.querySelector('[data-q]').onclick = () => { k.close(); end('bye'); }; };
    const down = () => { if (gone || !live) return; live = false; downAt = Date.now(); bar(); k.onDown && k.onDown(); if (!host) redial(); tick(); };
    const tick = () => { clearTimeout(timer); if (gone || live) return; if (Date.now() - downAt > 180000) { end('close'); return; } timer = setTimeout(tick, 5000); };
    // invitado: vuelve a marcar a la sala (el anfitrión sigue esperando con el mismo código)
    let dialing = false;
    const redial = () => { if (gone || live || dialing) return; if (peer.destroyed) { end('close'); return; }
      if (peer.disconnected) { try { peer.reconnect(); } catch (e) { } setTimeout(redial, 2500); return; }
      dialing = true; let c; try { c = peer.connect(PFX + k.code, { reliable: true }); } catch (e) { }
      const to = setTimeout(() => { dialing = false; if (!live) redial(); }, 7000);
      if (c) { c.on('open', () => { clearTimeout(to); dialing = false; attach(c); }); c.on('error', () => { }); } };
    const attach = (c) => { if (gone) { try { c.close(); } catch (e) { } return; } const old = cur; cur = c; live = true; clearTimeout(timer);
      if (old && old !== c) { try { old.close(); } catch (e) { } }
      c.on('data', (m) => { if (c !== cur || !m || !m.t) return;
        if (m.t === 'bye') return end('bye');
        if (m.t === '_m') { if (m.s > rin) { rin = m.s; deliver(m.o); } raw({ t: '_a', s: rin }); return; }
        if (m.t === '_a') { while (outbox.length && outbox[0].s <= m.s) outbox.shift(); return; }
        if (m.t === '_r') { outbox.forEach(x => { if (x.s > m.s) raw({ t: '_m', s: x.s, o: x.o }); }); return; }
        deliver(m); });
      const lost = () => { if (c === cur) down(); };
      c.on('close', lost); c.on('error', lost);
      raw({ t: '_r', s: rin }); if (old) { L.bar(null); k.onUp && k.onUp(); } };
    k.attach = attach; attach(conn);
    // al volver de otra app la conexión puede estar muerta sin avisar: se renueva
    const vis = () => { if (gone) { document.removeEventListener('visibilitychange', vis); return; }
      if (document.hidden) { hid = Date.now(); return; } const away = hid && Date.now() - hid > 3000; hid = 0;
      if (away && live) { try { cur.close(); } catch (e) { } down(); } else if (!live && !host) redial(); };
    document.addEventListener('visibilitychange', vis);
    window.addEventListener('pagehide', (e) => { if (!e.persisted) raw({ t: 'bye' }); });
    return k;
  };
  // crea una sala; onCode(código) en cuanto esté lista; resuelve con el enlace cuando alguien se une
  const needNet = () => navigator.onLine ? null : Promise.reject({ code: 'offline' });
  L.host = (onCode) => needNet() || retry(() => host1(onCode));
  const host1 = async (onCode) => {
    await loadPeer(); const cfg = Object.assign({ config: { iceServers: await iceServers() }, debug: 0 }, window.KOTO_PEER || {});
    for (let tries = 0; tries < 4; tries++) {
      const code = L.newCode();
      const r = await new Promise((res) => {
        const peer = new Peer(PFX + code, cfg); let ok = false;
        const to = setTimeout(() => { if (!ok) { ok = true; try { peer.destroy(); } catch (x) { } res({ err: 'red' }); } }, 10000); peer.on('open', () => clearTimeout(to));
        peer.on('open', () => { if (ok) return; ok = true; keepAlive(peer); onCode && onCode(code, () => { try { peer.destroy(); } catch (e) { } }); });
        let k0 = null; peer.on('connection', (conn) => conn.on('open', () => { if (k0) { k0.attach(conn); return; } const k = link(peer, conn, true); k0 = k; k.code = code; res(k); }));
        peer.on('error', (e) => { if (!ok) { try { peer.destroy(); } catch (x) { } res(e && e.type === 'unavailable-id' ? 'again' : { err: e && e.type || 'red' }); } });
      });
      if (r !== 'again') { if (r && r.err) throw { code: r.err }; return r; }
    }
    throw { code: 'unavailable-id' };
  };
  // se une a la sala con ese código
  L.join = (code) => needNet() || retry(() => join1(code));
  const join1 = async (code) => {
    await loadPeer(); const cfg = Object.assign({ config: { iceServers: await iceServers() }, debug: 0 }, window.KOTO_PEER || {});
    code = String(code || '').toUpperCase().replace(/[^A-Z]/g, '');
    return await new Promise((res, rej) => {
      const peer = new Peer(cfg); let done = false;
      const fail = (c) => { if (done) return; done = true; try { peer.destroy(); } catch (e) { } rej({ code: c }); };
      const to = setTimeout(() => fail('timeout'), 20000);
      peer.on('open', () => { const conn = peer.connect(PFX + code, { reliable: true }); conn.on('open', () => { if (done) return; done = true; clearTimeout(to); const k = link(peer, conn, false); k.code = code; res(k); }); conn.on('error', () => fail('conn')); });
      peer.on('error', (e) => fail(e && e.type === 'peer-unavailable' ? 'nosala' : (e && e.type) || 'red'));
    });
  };
  L.errText = (e) => ({ offline: 'Este aparato no tiene internet. Las salas en vivo necesitan conexión; sin internet pueden jugar todos en este mismo aparato.', nosala: 'No aparece una sala con ese código. Revisa las letras. Si quien la creó salió de la app, que vuelva a abrirla o cree otra.', timeout: 'No se pudo llegar al servidor de salas. Revisa el internet de este aparato e intenta otra vez.', conn: L.relayReady() ? 'Los aparatos no lograron conectarse entre sí. Toquen Entrar otra vez; si sigue, revisen que todos tengan internet.' : 'La sala sí está, pero este wifi no deja que los aparatos se hablen directo y el relevo gratis no respondió. Pongan su relevo propio en Panel de padres › Peleas en vivo (relevo); con la sincronización llega a los demás aparatos.', nolib: 'No se pudo cargar la conexión en vivo. Revisa el internet.', network: 'Sin internet o red bloqueada.', 'server-error': 'El servidor de salas no responde. Intenta en un momento.' })[e && e.code] || 'No se pudo conectar. Intenta otra vez.';
  // números al azar iguales en los dos aparatos (misma semilla)
  L.rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  // ---------- mesas de juego (parchís, dominó…): un anfitrión y varios invitados ----------
  const MESA = 'kotodama-mesa-';
  const wrap = (conn) => { const k = { conn, h: null, onclose: null, closed: false,
      send: (o) => { try { if (!k.closed) conn.send(o); } catch (e) { } }, on: (fn) => { k.h = fn; } };
    const end = () => { if (k.closed) return; k.closed = true; k.onclose && k.onclose(); };
    conn.on('data', (m) => { if (m && m.t === 'bye') return end(); k.h && k.h(m); }); conn.on('close', end); conn.on('error', end);
    window.addEventListener('pagehide', () => { try { conn.send({ t: 'bye' }); } catch (e) { } });
    k.close = () => { try { conn.send({ t: 'bye' }); } catch (e) { } end(); try { conn.close(); } catch (e) { } }; return k; };
  // abre una mesa; onConn(enlace) por cada persona que entra. Resuelve con {code, close}
  L.room = (onConn, fixed) => retry(() => room1(onConn, fixed));
  const room1 = async (onConn, fixed) => {
    await loadPeer(); const cfg = Object.assign({ config: { iceServers: await iceServers() }, debug: 0 }, window.KOTO_PEER || {});
    for (let tries = 0; tries < (fixed ? 14 : 4); tries++) {
      const code = fixed || L.newCode(); if (fixed && tries) await new Promise(r => setTimeout(r, 5000));
      const r = await new Promise((res) => { const peer = new Peer(MESA + code, cfg); let ok = false;
        const to = setTimeout(() => { if (!ok) { ok = true; try { peer.destroy(); } catch (x) { } res({ err: 'red' }); } }, 10000); peer.on('open', () => clearTimeout(to));
        peer.on('open', () => { if (ok) return; ok = true; keepAlive(peer); res({ code, peer, close: () => { try { peer.destroy(); } catch (e) { } } }); });
        peer.on('connection', (conn) => conn.on('open', () => onConn(wrap(conn))));
        peer.on('error', (e) => { if (!ok) { try { peer.destroy(); } catch (x) { } res(e && e.type === 'unavailable-id' ? 'again' : { err: e && e.type || 'red' }); } }); });
      if (r !== 'again') { if (r.err) throw { code: r.err }; return r; }
    }
    throw { code: 'unavailable-id' };
  };
  // ---------- volver a la mesa a media partida ----------
  // cada aparato tiene un número fijo (sobrevive a cerrar la app): así la mesa sabe que eres tú y te devuelve tu color
  L.dev = () => { let d = null; try { d = sessionStorage.kDev || localStorage.kDev; } catch (e) { }
    if (!d) d = Math.random().toString(36).slice(2, 10); try { sessionStorage.kDev = d; localStorage.kDev = d; } catch (e) { } return d; };
  // última mesa de cada juego (3 horas): el menú ya trae el código escrito
  // el anfitrión guarda la partida en el aparato: si cierra la app puede abrir la misma mesa otra vez y seguir
  L.saveHost = (game, data) => { try { localStorage['kHost_' + game] = JSON.stringify({ data, t: Date.now() }); } catch (e) { } };
  L.hostSaved = (game) => { try { const o = JSON.parse(localStorage['kHost_' + game] || 'null'); return o && Date.now() - o.t < 3 * 3600e3 ? o.data : null; } catch (e) { return null; } };
  L.dropHost = (game) => { try { delete localStorage['kHost_' + game]; } catch (e) { } };
  // botón «Volver a la partida» en el menú en vivo de cada juego (anfitrión: abre la misma mesa; invitado: entra con el código)
  L.backHTML = (game) => { const h = L.hostSaved(game); if (h) return `<button class="btn wide gold" data-back="h" style="margin-bottom:10px">↩️ Volver a la partida · mesa ${h.code}</button>`;
    const c = L.recent(game); return c ? `<button class="btn wide gold" data-back="g" style="margin-bottom:10px">↩️ Volver a la mesa ${c}</button>` : ''; };
  L.wireBack = (ov, game, onHost, onGuest) => { const b = ov.querySelector('[data-back]'); if (!b) return;
    b.onclick = () => { if (b.dataset.back === 'h') onHost(L.hostSaved(game)); else onGuest(L.recent(game)); }; };
  // el anfitrión vuelve a abrir su mesa con el mismo código; quienes estaban jugando entran solos (siguen reintentando)
  L.hostBack = (code, onHi, onCancel) => new Promise((res) => { let stop = false;
    const ov = document.createElement('div'); ov.className = 'ar-ov'; ov.innerHTML = `<div class="modal center pz-menu"><h3>📡 Volviendo a la mesa ${code}</h3><p class="muted small" id="kst">Abriendo la mesa otra vez…</p><button class="btn ghost" id="kbk">Cancelar</button></div>`; document.body.appendChild(ov);
    ov.querySelector('#kbk').onclick = () => { stop = true; ov.remove(); res(null); onCancel && onCancel(); };
    L.room((p) => p.on((m) => { if (m && m.t === 'hi') onHi(p, m); }), code).then((room) => { if (stop) { room.close(); return; } ov.remove(); res(room); },
      (e) => { if (!stop) ov.querySelector('#kst').textContent = L.errText(e); }); });
  // en la partida guardada, los demás quedan «fuera» (la compu juega por ellos) hasta que vuelvan
  L.awayAll = (st, dev) => { (st.seats || []).forEach(s => { if (s.kind === 'human' && s.dev && s.dev !== dev) { s.kind = 'bot'; s.away = s.dev; s.dev = null; } }); return st; };
  L.remember = (game, code) => { try { localStorage['kMesa_' + game] = JSON.stringify({ code, t: Date.now() }); } catch (e) { } };
  L.forget = (game) => { try { delete localStorage['kMesa_' + game]; } catch (e) { } };
  L.recent = (game) => { try { const o = JSON.parse(localStorage['kMesa_' + game] || 'null'); return o && Date.now() - o.t < 3 * 3600e3 ? o.code : ''; } catch (e) { return ''; } };
  // invitado: se cortó la mesa (iPhone en segundo plano, wifi…). Reintenta con calma (no satura el servidor de salas)
  // y al volver el anfitrión le manda el estado actual de la partida. opts: { code, hello, onGo(link, m), onQuit() }
  const bar = (html) => { let b = document.getElementById('kreb'); if (!html) { if (b) b.remove(); return null; }
    if (!b) { b = document.createElement('div'); b.id = 'kreb'; b.className = 'k-rejoin'; document.body.appendChild(b); } b.innerHTML = html; return b; };
  L.bar = bar;
  L.rejoin = (o) => {
    const WAIT = [1500, 3000, 5000, 8000, 12000, 20000, 30000, 30000, 30000, 30000, 30000, 30000];
    let n = 0, timer = null, stop = false, busy = false;
    const quit = () => { end(); o.onQuit && o.onQuit(); };
    const show = (t, btn) => { const b = bar(`<span>📡 ${t}</span>${btn ? '<button data-re>Reintentar</button>' : ''}<button data-q>Salir</button>`);
      b.querySelector('[data-q]').onclick = quit; const r = b.querySelector('[data-re]'); if (r) r.onclick = () => { n = 0; go(); }; };
    const end = () => { stop = true; clearTimeout(timer); document.removeEventListener('visibilitychange', vis); window.removeEventListener('online', vis); bar(null); };
    const go = async () => { clearTimeout(timer); timer = null; if (stop || busy) return; if (document.hidden) return;
      busy = true; show('Volviendo a la mesa ' + o.code + '…');
      try { const link = await enter1(o.code);
        const m = await new Promise((res) => { const to = setTimeout(() => res(null), 8000); link.on((x) => { if (x.t === 'go' || x.t === 'full') { clearTimeout(to); res(x); } }); link.onclose = () => { clearTimeout(to); res(null); }; link.send(o.hello); });
        busy = false; if (stop) { link.close(); return; }
        if (m && m.t === 'go') { end(); link.onclose = null; o.onGo(link, m); return; }
        link.close(); if (m && m.t === 'full') { end(); K.toast('La partida ya terminó o tu lugar ya no está'); o.onQuit && o.onQuit(); return; }
      } catch (e) { busy = false; if (stop) return; }
      if (n >= WAIT.length) { show('No se pudo volver a la mesa.', true); return; }
      show('Se cortó la conexión. Reintentando…'); timer = setTimeout(go, WAIT[n++]); };
    // al volver a la app o al wifi, se intenta enseguida
    const vis = () => { if (!document.hidden && !stop && !busy) { n = Math.min(n, 2); go(); } };
    document.addEventListener('visibilitychange', vis); window.addEventListener('online', vis);
    show('Se cortó la conexión. Reintentando…'); timer = setTimeout(go, 800);
    return { stop: end };
  };
  // un solo intento a la vez aunque toquen «Entrar» varias veces
  let entering = null;
  // directo y por el relevo a la vez (el relevo arranca 3 s después): gana el primero que abre. En el mismo wifi
  // muchos routers no dejan que dos iPads se vean directo y antes había que esperar 20 s + 20 s sin aviso.
  L.step = null; const step = (t) => { try { L.step && L.step(t); } catch (e) { } };
  const both = (code) => new Promise((res, rej) => { let done = false, errs = [], n = 2, t2 = null;
    const win = (k) => { if (done) { k.close(); return; } done = true; clearTimeout(t2); res(k); };
    const lose = (e) => { errs.push(e); if (--n > 0 || done) return; done = true; const pick = errs.find(x => x && x.code === 'nosala') || errs.find(x => x && x.code === 'conn') || errs[0]; rej(pick); };
    enter1(code, false).then(win, (e) => { if (e && e.code === 'nosala') { clearTimeout(t2); if (!done) { done = true; rej(e); } return; } lose(e); });
    t2 = setTimeout(() => { if (done) return; step('relay'); enter1(code, true).then(win, lose); }, 3000); });
  L.enter = (code) => entering || (entering = retry(() => both(code)).finally(() => { entering = null; }));
  // relay = segundo intento solo por el relevo TURN (iPhone y iPad en el mismo wifi a veces no se ven directo)
  const enter1 = async (code, relay) => {
    await loadPeer(); const cfg = Object.assign({ config: { iceServers: await iceServers(), iceTransportPolicy: relay ? 'relay' : 'all' }, debug: 0 }, window.KOTO_PEER || {});
    code = String(code || '').toUpperCase().replace(/[^A-Z]/g, '');
    return await new Promise((res, rej) => { const peer = new Peer(cfg); let done = false;
      const fail = (c) => { if (done) return; done = true; try { peer.destroy(); } catch (e) { } rej({ code: c }); };
      let opened = false; const to = setTimeout(() => fail(opened ? 'conn' : 'timeout'), 25000);
      peer.on('open', () => { opened = true; if (!relay) step('found'); const conn = peer.connect(MESA + code, { reliable: true }); conn.on('open', () => { if (done) return; done = true; clearTimeout(to); const k = wrap(conn); const c0 = k.close; k.close = () => { c0(); setTimeout(() => { try { peer.destroy(); } catch (e) { } }, 300); }; k.code = code; res(k); }); conn.on('error', () => fail('conn')); });
      peer.on('error', (e) => fail(e && e.type === 'peer-unavailable' ? 'nosala' : (e && e.type) || 'red')); });
  };
})();
