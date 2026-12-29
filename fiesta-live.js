// Fiesta Kotodama en vivo: un aparato es la PANTALLA CENTRAL (tablero y minijuegos para todos) y cada quien
// juega desde su iPhone o iPad como CONTROL. La pantalla central manda a cada control los botones que le tocan
// (dado, caminos, tienda, apuestas, «¿Listo?», palancas y botones de los minijuegos) y el control le devuelve los toques.
// Si un minijuego no se puede manejar desde el control, el control avisa: «juega en la pantalla grande».
(() => {
  const G = K.games = K.games || {};
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const N = G.FZ_NET = {};
  // ---------- pantalla central ----------
  let room = null, code = null, links = {}, ctx = null, inGame = false, loop = null; const sent = {}, roots = {};
  N.code = () => code;
  const all = (o) => Object.values(links).forEach(l => l.send(o));
  const S = () => G._fz && G._fz();
  const reset = () => { clearInterval(loop); loop = null; Object.values(calls).forEach(c => { try { c.close(); } catch (e) { } }); Object.keys(calls).forEach(k => delete calls[k]); detenerVideo(); salon=null; Object.values(links).forEach(l => { try { l.close(); } catch (e) { } }); links = {}; try { room && room.close(); } catch (e) { } room = null; code = null; ctx = null; inGame = false; Object.keys(sent).forEach(k => delete sent[k]); };
  N.stop = () => { if (!room) return; all({ t: 'end', html: 'La fiesta se canceló' }); reset(); K.live.forget('fz'); };
  N.end = (s) => { if (!room) return; const pl = s && s.pl || [], w = pl.slice().sort((a, b) => b.lan - a.lan || b.f - a.f)[0];
    all({ t: 'end', html: w ? `🏆 ¡${esc(w.name)} gana la Fiesta!` : 'La fiesta terminó' }); reset(); K.live.forget('fz'); };
  N.start = () => { if (!room) return; inGame = true; ctx = null; clearInterval(loop); loop = setInterval(mirror, 180); setTimeout(() => Object.values(links).forEach(l => l.tv && tv(l, true)), 1500); const s = S(); if (s) N.hud(s); all({ t: 'msg', html: '¡Empieza la fiesta!' }); };
  N.msg = (html) => { if (room) all({ t: 'msg', html }); };
  N.hud = (s) => { if (!room || !s || !s.pl) return; const img = G._fzImg, C = G._fzCOLS;
    all({ t: 'hud', round: s.round, rounds: s.rounds, cur: s.cur, pl: s.pl.map((p, i) => ({ n: p.name, f: p.f, lan: p.lan, img: img(p.c), c: C[i], dev: p.dev || null, it: (p.items || []).map(k => G.FZ_ICO ? G.FZ_ICO(k, 'sm') : (G.FZ_ITEMS[k] || {}).e || '') })) }); };
  // quién está en la sala (antes de empezar)
  const seatOf = (dev) => ctx && ctx.slots.findIndex(x => x.kind === 'human' && x.dev === dev);
  const onHi = (p, m) => {
    const dev = m.dev; p.dev = dev;
    if (inGame) { const s = S(), i = s ? s.pl.findIndex(x => x.dev === dev) : -1; if (i < 0) { p.send({ t: 'full', why: 'La fiesta ya empezó sin ti' }); return; }
      if (links[dev] && links[dev] !== p) { links[dev].onclose = null; try { links[dev].close(); } catch (e) { } }
      links[dev] = p; delete sent[dev]; p.send({ t: 'go', i, game: true }); N.hud(s); return; }
    if (!ctx) { p.send({ t: 'full', why: 'La sala ya se cerró' }); return; }
    if (!K.state.profiles[m.pid]) { p.send({ t: 'full', why: 'Ese perfil no existe en la pantalla central' }); return; }
    const sl = ctx.slots; let k = sl.findIndex(x => x.kind === 'human' && (x.dev === dev || x.pid === m.pid));
    if (k < 0) k = sl.findIndex((x, j) => j > 0 && x.kind !== 'human'); if (k < 0) { p.send({ t: 'full', why: 'Ya hay 4 jugadores' }); return; }
    if (links[dev] && links[dev] !== p) { links[dev].onclose = null; try { links[dev].close(); } catch (e) { } }
    sl[k] = { kind: 'human', pid: m.pid, dev }; ctx.ready[m.pid] = false; links[dev] = p; p.send({ t: 'go', i: k }); K.sfx && K.sfx.coin && K.sfx.coin();
    K.toast(`📱 ${m.name} se unió como ${k + 1}P`); ctx.refresh(); drawRoom(); N.sync && N.sync();
  };
  // elegir personaje desde el control
  const pidOf = (dev) => { const k = seatOf(dev); return ctx && k >= 0 ? ctx.slots[k].pid : null; };
  const pickMsg = (p, m) => { if (inGame || !ctx || !ctx.cards) return; const pid = pidOf(p.dev); if (!pid) return;
    if (m.t === 'pick') { const why = ctx.pick(pid, m.u); if (why) p.send({ t: 'msg', html: '⚠️ ' + esc(why) }); } else ctx.setReady(pid, !!m.on); };
  N.sync = () => { if (inGame || !ctx || !ctx.cards) return; Object.values(links).forEach(l => { const pid = pidOf(l.dev); const c = pid && ctx.cards(pid); if (c) l.send(Object.assign({ t: 'chars' }, c)); }); drawRoom(); };
  const openRoom = async (st) => {
    st('Abriendo sala…');
    try { room = await K.live.room((p) => { p.on((m) => { if (m.t === 'hi') onHi(p, m); else if (m.t === 'pixel' && links[p.dev] === p) salon?.recibir(p.dev,m);
        else if (m.t === 'ptr' && links[p.dev] === p && !salon) ptr(p.dev, m); else if (m.t === 'pick' || m.t === 'rdy') pickMsg(p, m); else if (m.t === 'tv') { p.tv = m.on; tv(p, m.on); } });
        p.onclose = () => { if (links[p.dev] === p) { salon?.soltar(p.dev); tv(p,false); delete links[p.dev]; delete sent[p.dev]; drawRoom(); } }; });
      code = room.code; K.live.remember('fz', code); st('Diles este código. En su aparato: <b>Fiesta › Cada quien en su aparato › Unirme</b>.'); } catch (e) { st('❌ ' + K.live.errText(e)); }
  };
  let roomBox = null; const drawRoom = () => { if (!roomBox || !document.body.contains(roomBox)) return; const sl = ctx ? ctx.slots : [];
    $('#fzlc', roomBox).textContent = code || '····';
    $('#fzll', roomBox).innerHTML = sl.map((x, i) => x.kind === 'human' ? `<div>${i + 1}P · ${esc((K.state.profiles[x.pid] || {}).name || '?')} ${x.dev ? (links[x.dev] ? '📱 conectado' : '📱 reconectando…') : '· en esta pantalla'}</div>` : '').join(''); };
  // menú «cada quien con su aparato» (desde la selección de personaje)
  N.menu = (c) => { ctx = c;
    const o = document.createElement('div'); o.className = 'ar-ov dark fz-livem'; roomBox = o;
    o.innerHTML = `<div class="modal center"><h3>📡 Fiesta con varios aparatos</h3>
      ${c.joinOnly ? '<p class="small muted">Para crear una fiesta en este aparato primero consigue una criatura en la Arena. Sí puedes unirte a la fiesta de otro aparato:</p>' : ''}<div class="fzl-a" ${c.joinOnly ? 'hidden' : ''}><b>📺 Este aparato es la pantalla central</b><p class="small muted">El tablero y los minijuegos se ven aquí. Los demás entran con este código y juegan desde su iPhone o iPad.</p>
        <div class="ar-code" id="fzlc">${code || '····'}</div><div class="small" id="fzll" style="text-align:left;margin:6px 0"></div>${room ? '' : '<button class="btn wide" id="fzmk">Abrir sala</button>'}</div>
      <div class="fzl-b"><b>📱 O usa este aparato como control</b><div class="row" style="justify-content:center;margin-top:8px"><input id="fzcd" maxlength="4" placeholder="CÓDIGO" value="${room ? '' : K.live.recent('fz')}" style="text-transform:uppercase;letter-spacing:.3em;text-align:center;width:150px;font-size:22px;padding:10px;border-radius:14px;border:2px solid var(--line)"><button class="btn blue" id="fzjn">Unirme</button></div></div>
      <p class="small muted" id="fzls"></p><button class="btn wide ghost" id="fzok">Listo</button></div>`;
    document.body.appendChild(o); const st = (t) => { const e = $('#fzls', o); if (e) e.innerHTML = t; };
    $('#fzok', o).onclick = () => { o.remove(); roomBox = null; if (c.joinOnly) ctx = null; c.refresh(); };
    const mk = $('#fzmk', o); if (mk) mk.onclick = async () => { mk.disabled = true; await openRoom(st); if (room) mk.remove(); else mk.disabled = false; drawRoom(); c.refresh(); };
    $('#fzjn', o).onclick = async () => { const cd = $('#fzcd', o).value.trim().toUpperCase(); if (cd.length !== 4) return st('El código tiene 4 letras'); if (room) return st('Este aparato ya es la pantalla central');
      let lab = '🔎 Buscando la sala…'; st(lab); const t0 = Date.now(), tk = setInterval(() => st(`${lab} ${Math.round((Date.now() - t0) / 1000)} s`), 1000); K.live.step = (w) => { lab = w === 'found' ? '✅ Sala encontrada · conectando…' : '📡 Probando también por el relevo…'; st(lab); }; try { await join(c.P, cd); o.remove(); roomBox = null; ctx = null; c.close(); } catch (e) { st('❌ ' + (e && e.why || K.live.errText(e))); } finally { clearInterval(tk); K.live.step = null; } };
    drawRoom(); if (c.autoOpen && mk) { c.autoOpen = false; mk.click(); } };
  // unirse con código (desde la pantalla de inicio de la Fiesta)
  N.joinBox = (P) => { const o = document.createElement('div'); o.className = 'ar-ov dark fz-livem';
    o.innerHTML = `<div class="modal center"><h3>🎮 Unirme a la fiesta</h3><p class="muted small">Escribe el código de 4 letras que sale en la pantalla grande.</p>
      <input id="fzcd" maxlength="4" placeholder="CÓDIGO" value="${K.live.recent('fz')}" autocomplete="off" style="text-transform:uppercase;letter-spacing:.35em;text-align:center;width:210px;font-size:30px;padding:12px;border-radius:16px;border:3px solid var(--line)">
      <button class="btn wide blue" id="fzjn" style="margin-top:12px">Unirme 🎉</button><p class="small muted" id="fzls"></p><button class="btn wide ghost" id="fzbk">← Volver</button></div>`;
    document.body.appendChild(o); const st = (t) => { $('#fzls', o).innerHTML = t; };
    $('#fzbk', o).onclick = () => { o.remove(); G.fiestaMenu(P); };
    $('#fzjn', o).onclick = async () => { const cd = $('#fzcd', o).value.trim().toUpperCase(); if (cd.length !== 4) return st('El código tiene 4 letras'); $('#fzjn', o).disabled = true;
      let lab = '🔎 Buscando la sala…'; st(lab); const t0 = Date.now(), tk = setInterval(() => st(`${lab} ${Math.round((Date.now() - t0) / 1000)} s`), 1000); K.live.step = (w) => { lab = w === 'found' ? '✅ Sala encontrada · conectando…' : '📡 Probando también por el relevo…'; st(lab); }; try { await join(P, cd); o.remove(); } catch (e) { $('#fzjn', o).disabled = false; st('❌ ' + (e && e.why || K.live.errText(e))); } finally { clearInterval(tk); K.live.step = null; } }; };

  // ---------- el tablero en cada aparato: video en vivo de la pantalla central (WebRTC) ----------
  const calls = {};
  let salon=null, fuente=null;
  N.arcade=datos=>{
    if(!inGame||!G.FZ_ARCADE_RED)return;
    const activo=salon=G.FZ_ARCADE_RED.central(datos);
    activo.cerrar=()=>{if(salon===activo)salon=null;};
    return activo;
  };
  const lienzo=s=>{
    const ciudad=s?.st?.neo?.escena?.cv;
    return salon?.lienzo||(ciudad&&!ciudad.hidden?ciudad:s?.st?.r?.domElement);
  };
  const detenerVideo=()=>{
    N.stream?.getTracks().forEach(t=>t.stop());
    N.stream=fuente=null;
  };
  // Una captura por sala. Pasar de tablero a ciudad y a cartucho sin
  // renegociar la llamada ni mantener vivo un lienzo ya retirado.
  const cambiarVideo=cv=>{
    if(fuente===cv&&N.stream?.getVideoTracks().some(t=>t.readyState==='live'))return;
    const nuevo=cv.captureStream(24),[pista]=nuevo.getVideoTracks(),anterior=N.stream;
    N.stream=nuevo;fuente=cv;
    for(const [dev,llamada] of Object.entries(calls)){
      const repetir=()=>{if(calls[dev]===llamada&&links[dev]?.tv)tv(links[dev],true);};
      try{
        const emisor=llamada.peerConnection?.getSenders().find(e=>e.track?.kind==='video');
        if(emisor)emisor.replaceTrack(pista).catch(repetir);
        else repetir();
      }catch(_){repetir();}
    }
    anterior?.getTracks().forEach(t=>t.stop());
  };
  const tv = (p, on) => { const dev = p.dev; if (calls[dev]) { try { calls[dev].close(); } catch (e) { } delete calls[dev]; }
    if (!on || !inGame || !room || links[dev] !== p) {
      if(!Object.keys(calls).length)detenerVideo();
      return;
    }
    const cv=lienzo(S());
    if (!cv || !cv.captureStream) { p.send({ t: 'tvno' }); return; }
    try { cambiarVideo(cv); calls[dev] = room.peer.call(p.conn.peer, N.stream);
      // más calidad de imagen (el wifi de casa aguanta; WebRTC la baja solo si hace falta)
      setTimeout(() => { try { const pc = calls[dev] && calls[dev].peerConnection; pc && pc.getSenders().forEach(sd => { if (!sd.track || sd.track.kind !== 'video') return; const pa = sd.getParameters(); pa.encodings = pa.encodings && pa.encodings.length ? pa.encodings : [{}]; pa.encodings[0].maxBitrate = 3000000; pa.encodings[0].maxFramerate = 30; sd.setParameters(pa).catch(() => { }); }); } catch (e) { } }, 1500); } catch (e) { p.send({ t: 'tvno' }); } };
  // ---------- espejo: lo que cada control debe ver ----------
  const srcOf = (i) => { const s = S(); return s ? G._fzImg(s.pl[i].c) : ''; };
  const hasImg = (el, src) => $$('img', el).some(im => im.getAttribute('src') === src);
  const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[hidden]'); };
  const view = (i) => { const s = S(); if (!s) return []; const src = srcOf(i), col = G._fzCOLS[i], out = [];
    // Mientras se examina el tablero, no enviar las opciones del cruce oculto.
    if ($('#kmdmap')) return s.who === i ? $$('#kmdmap .fm-volver,#kmdbk').filter(visible) : [];
    // palancas y botones de minijuegos (cada control tiene la imagen de su personaje o su color)
    // fiesta-edges envuelve cada control en .fz-ew (girado hacia su lado del iPad): al teléfono va el control de adentro, derecho.
    // Los símbolos dibujados (img.fz-gl de fiesta-glifos) no son la cara del jugador: si no hay cara, se reconoce por su color.
    $$('#fzov .fz-pads > *').forEach(w => { if (!visible(w)) return; const el = w.classList.contains('fz-ew') && w.firstElementChild ? w.firstElementChild : w;
      if (hasImg(el, src) || (!$('img:not(.fz-gl)', el) && [el, w].some(x => (x.style.getPropertyValue('--c') || '').trim() === col))) out.push(el); });
    // listo para el minijuego
    $$('.fz-mi .fz-ctl > div').forEach(el => {
      const ready = $('[data-rd]', el);
      if (!ready) return;
      const k = G.FZ_CURPL?.indexOf(s.pl[i]) ?? -1;
      if (G.FZ_CURPL ? +ready.dataset.rd !== k : !hasImg(el, src)) return;
      const mi = el.closest('.fz-mi'), d = document.createElement('div');
      d.className = 'fzc-intro';
      // En el teléfono solo se envían las instrucciones propias y un botón de listo.
      const band = el.closest('.fz-bando');
      const info = band ? band.querySelectorAll('.fz-bando-title,.fz-bando-copy') : mi.querySelectorAll('.fz-mp-how');
      d.innerHTML = [...mi.children].filter(x => /^(SMALL|H2|P)$/.test(x.tagName) && !x.classList.contains('muted')).concat([...info]).map(x => x.outerHTML).join('');
      out.push(d, el);
    });
    if (s.who === i) {
      $$('#fzov .fzp-box').forEach(el => visible(el) && out.push(el));
      $$('#fzov .fz-rollbox, #fzov .fz-peekbk').forEach(el => !el.hidden && out.push(el));
      const ovs = $$('.ar-ov').filter(o => !o.classList.contains('fz-livem') && $('button', o)); const top = ovs[ovs.length - 1]; if (top && !top.querySelector('.fz-ctl')) out.push(top.querySelector('.modal') || top);
    }
    return out; };
  const clean = (el) => { const c = el.cloneNode(true); c.removeAttribute('id'); $$('.knob', c).forEach(k => { k.style.transform = ''; k.classList.remove('on'); }); if (c.classList.contains('on') && c.classList.contains('stick')) c.classList.remove('on'); $$('.stick.on', c).forEach(x => x.classList.remove('on')); /* la perilla se mueve sola en el control: no hace falta reenviar la vista en cada movimiento */ $$('[id]', c).forEach(x => { x.dataset.hid = x.id; x.removeAttribute('id'); }); $$('canvas', c).forEach(x => x.remove()); return c.outerHTML; };
  const mirror = () => { const s = S(); if (!s) { if (inGame) N.end(null); return; }
    if(N.stream&&fuente!==lienzo(s)){
      try{cambiarVideo(lienzo(s));}catch(_){detenerVideo();}
    }
    s.pl.forEach((p, i) => { if (!p.dev || !links[p.dev]) return;
      if(salon){
        const pixel=salon.vista(p.dev), key='pixel-'+pixel.sesion;
        if(sent[p.dev]!==key){
          roots[p.dev]=[];sent[p.dev]=key;delete meSent[p.dev];
          links[p.dev].send({t:'view',parts:[],pixel});
        }
        return;
      }
      const els = view(i); roots[p.dev] = els; const html = els.map(clean), key = html.join('\u0001') + '|' + (s.who === i ? 1 : 0);
      const info = s.miInfo && s.miInfo.how[i] ? { t: s.miInfo.t, how: s.miInfo.how[i] } : null, k2 = key + (info ? info.t : '');
      meSend(s, p);
      if (sent[p.dev] === k2) return; sent[p.dev] = k2; links[p.dev].send({ t: 'view', parts: html, mine: s.who === i, info }); }); };
  // «solo mi personaje»: durante un minijuego, el control dibuja a su propio personaje de frente con la misma animación que en la pantalla grande
  // además manda dónde está su personaje en la pantalla (x, y de 0 a 1) para que el control centre el video en él
  const meSent = {}; const meSend = (s, p) => { const st = s.st; let m = null; if (st && st.pace && st.pace !== 1 && st.s && p.c) st.s.traverse(o => { if (o.userData && o.userData.pc === p.c && o.visible && (!m || (o.userData.anim && !m.userData.anim))) m = o; });
    const a = m && m.userData.anim ? m.userData.anim() : ['idle', 0], msg = m ? { t: 'me', on: true, pj: p.c.pj || '', a: a[0], ts: a[1] } : { t: 'me', on: false };
    if (m && window.THREE) { try { const v = m.getWorldPosition(new THREE.Vector3()); v.y += .8; const vp = st.render2 && st.vpFor ? st.vpFor(p.c) : null, cam = vp ? vp.cam : st.cam; v.project(cam);
      let x = (v.x + 1) / 2, y = (1 - v.y) / 2; if (vp) { x = vp.x + vp.w * x; y = vp.y + vp.h * y; } if (v.z < 1 && x > -.2 && x < 1.2 && y > -.2 && y < 1.2) { msg.x = Math.round(Math.max(0, Math.min(1, x)) * 50) / 50; msg.y = Math.round(Math.max(0, Math.min(1, y)) * 50) / 50; msg.z = vp ? Math.round(10 / Math.max(vp.w, vp.h)) / 10 : 2; } } catch (e) { } }
    // caja de todos los jugadores en la imagen: el control acerca solo hasta donde quepan todos completos (pedido de Mario: «en todos los minijuegos deben verse completos»)
    if (msg.x != null && !st.render2 && window.THREE) { try { const pcs = new Set(s.pl.map(q => q.c)), v = new THREE.Vector3(); let x0 = 1, x1 = 0, y0 = 1, y1 = 0;
      st.s.traverse(o => { if (!o.userData || !pcs.has(o.userData.pc) || !o.visible) return; o.getWorldPosition(v); if (v.y < -3) return; const h = o.userData.h || 1.2;
        for (const dy of [0, h]) { const u = v.clone(); u.y += dy; u.project(st.cam); if (u.z > 1) continue; const x = (u.x + 1) / 2, y = (1 - u.y) / 2; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } });
      if (x1 > x0) msg.bx = [x0, x1, y0, y1].map(q => Math.round(Math.max(0, Math.min(1, q)) * 50) / 50); } catch (e) { } }
    const key = JSON.stringify(msg);
    if (meSent[p.dev] === key) return; meSent[p.dev] = key; links[p.dev].send(msg); };
  // toques que llegan del control: se repiten sobre el mismo botón de la pantalla central
  const ptr = (dev, m) => { const rs = roots[dev]; if (window.KOTO_PEER) (N._log = N._log || []).push([m.ty, JSON.stringify(m.path), rs ? rs.length : -1, rs && rs[m.path[0]] ? rs[m.path[0]].className + (document.body.contains(rs[m.path[0]]) ? '' : ' (fuera)') : 'none'].join(' ')); if (!rs) return; let el = rs[m.path[0]]; if (!el || !document.body.contains(el)) return;
    for (const k of m.path.slice(1)) { const nx = el.children[k]; if (!nx) break; el = nx; }
    const s = S(), i = s ? s.pl.findIndex(x => x.dev === dev) : 0;
    if (m.ty === 'click') { if (typeof el.click === 'function' && !el.disabled) el.click(); else el.dispatchEvent(new MouseEvent('click', { bubbles: true })); return; }
    const r = el.getBoundingClientRect(), x = r.left + m.fx * r.width, y = r.top + m.fy * r.height;
    const ev = new PointerEvent(m.ty, { bubbles: true, cancelable: true, composed: true, pointerId: 40 + i, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, button: 0, buttons: m.ty === 'pointerup' || m.ty === 'pointercancel' ? 0 : 1 });
    el.dispatchEvent(ev); };

  // ---------- control (el aparato de cada quien) ----------
  let C = null;
  const join = (P, cd) => new Promise(async (res, rej) => {
    let link; try { link = await K.live.enter(cd); } catch (e) { rej(e); return; }
    const to = setTimeout(() => { link.close(); rej({ why: 'La pantalla central no respondió' }); }, 9000);
    link.on((m) => { if (m.t === 'go') { clearTimeout(to); K.live.remember('fz', cd); ctl(P, cd, link, m); res(); } else if (m.t === 'full') { clearTimeout(to); link.close(); rej({ why: m.why || 'No hay lugar' }); } });
    link.send({ t: 'hi', name: P.name, pid: P.id, dev: K.live.dev() }); });
  function quitarArcade(){
    C?.apagar?.();
    if(C)C.apagar=null;
  }
  const ctl = (P, cd, link, m0) => {
    quitarArcade();
    document.body.classList.add('pz-on');
    let ov = $('#fzctl'); if (!ov) { ov = document.createElement('div'); ov.id = 'fzctl'; ov.className = 'fzc'; document.body.appendChild(ov);
      ov.innerHTML = `<div class="fzc-top"><button class="pz-x" id="fzcx">✕</button><b>Fiesta · sala ${esc(cd)}</b><button class="fzc-tvb" id="fzctvb"></button><span class="fzc-me" id="fzcme">${m0.i + 1}P</span></div>
        <div class="fzc-hud" id="fzchud"></div><div class="fzc-msg" id="fzcmsg">${m0.game ? '📡 ¡De vuelta en la fiesta!' : `Estás dentro como <b>${m0.i + 1}P</b>. Elige tu personaje aquí abajo y toca «¡Listo!».`}</div>
        <div class="fzc-mine" id="fzcmine" hidden><b></b></div><div class="fzc-tvw" id="fzctvw" hidden><video id="fzctv" muted playsinline autoplay></video><span class="fzc-tvh">⤢</span></div>
        <div class="fzc-info" id="fzcinfo" hidden></div><div class="fzc-view" id="fzcv"></div><div class="fzc-idle" id="fzcidle">Mira la pantalla grande</div>`; }
    if (C && C.link && C.link !== link) { C.link.onclose = null; try { C.link.close(); } catch (e) { } }
    C = Object.assign(C || { P, cd, down: null, pend: null }, { link });
    $('#fzcx').onclick = () => { if (!window.confirm('¿Salir de la fiesta?')) return; quitCtl(); };
    // video del tablero: llega como llamada de la pantalla central
    const pr = link.conn && link.conn.provider; if (pr && !pr._fzTv) { pr._fzTv = 1; pr.on('call', (c) => { c.answer(); c.on('stream', (st) => { const v = $('#fzctv'); if (!v) return; v.srcObject = st; v.play().catch(() => { }); $('#fzctvw').hidden = !C || !C.tv; }); }); }
    if (C.tv == null) { try { C.tv = localStorage.kFzTv !== '0'; } catch (e) { C.tv = true; } }
    $('#fzctvw').onclick = () => { ov.classList.toggle('big'); };
    const tvBtn = () => { const b = $('#fzctvb'); b.textContent = C.tv ? 'Ocultar tablero' : 'Ver tablero'; $('#fzctvw').hidden = !C.tv || !($('#fzctv').srcObject); ov.classList.toggle('tv', !!C.tv); $('#fzcidle').textContent = C.tv ? 'Aquí salen tus botones cuando te toque' : 'Mira la pantalla grande'; };
    $('#fzctvb').onclick = () => { C.tv = !C.tv; try { localStorage.kFzTv = C.tv ? '1' : '0'; } catch (e) { } tvBtn(); C.link.send({ t: 'tv', on: C.tv }); };
    tvBtn(); link.send({ t: 'tv', on: C.tv });
    link.on((m) => {
      if (m.t === 'chars') chars(m);
      else if (m.t === 'view') {
        if(C?.link!==link)return;
        quitarArcade();C.chars=false;
        if(m.pixel&&G.FZ_ARCADE_RED){
          C.down=C.pend=null;
          render(m);mine({on:false});
          C.apagar=G.FZ_ARCADE_RED.telefono(ov,link,m.pixel);
        }else if(C.down)C.pend=m;
        else render(m);
      }
      else if (m.t === 'msg') { const e = $('#fzcmsg'); if (e) { e.innerHTML = m.html; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } }
      else if (m.t === 'hud') hudC(m);
      else if (m.t === 'me') mine(m);
      else if (m.t === 'tvno') { $('#fzctvw').hidden = true; $('#fzctvb').hidden = true; }
      else if (m.t === 'end') { quitarArcade(); C.ended = true; const e = $('#fzcmsg'); if (e) e.innerHTML = m.html || 'La fiesta terminó'; $('#fzcv').innerHTML = ''; $('#fzcidle').innerHTML = '<button class="btn" id="fzcok">Salir</button>'; $('#fzcok').onclick = quitCtl; K.live.forget('fz'); } });
    link.onclose = () => { if (!C || C.ended || C.link !== link) return; quitarArcade(); C.re = K.live.rejoin({ code: cd, hello: { t: 'hi', name: P.name, pid: P.id, dev: K.live.dev() }, onQuit: quitCtl,
      onGo: (l2, m) => ctl(P, cd, l2, m) }); };
    wire(); };
  // mi personaje en grande, de frente (canvas 3D propio del control)
  const camOn = (m) => { const ov = $('#fzctl'), w = $('#fzctvw'), v = $('#fzctv'); if (!ov || !w || !v) return false; const ok = !!(m.on && m.x != null && C && C.tv && v.srcObject && v.videoWidth); ov.classList.toggle('mine-cam', ok);
    if (!ok) { v.style.transform = ''; return false; } const W = w.clientWidth, H = w.clientHeight, ar = v.videoWidth / v.videoHeight; if (!W || !H) return true;
    let z = Math.max(m.z || 2, H * ar / W, 1), cx = m.x, cy = m.y; const b = m.bx;
    if (b) { const bw = b[1] - b[0] + .08, bh = b[3] - b[2] + .1; z = Math.max(1, Math.min(z, 1 / bw, H * ar / (W * bh))); // que quepan todos
      const hw = .5 / z, hh = Math.min(.5, H * ar / (2 * z * W)); cx = Math.max(b[1] + .04 - hw, Math.min(b[0] - .04 + hw, cx)); cy = Math.max(b[3] + .05 - hh, Math.min(b[2] - .05 + hh, cy)); }
    const mx = (1 - 1 / z) / 2, my = Math.max(0, (1 - H * ar / (z * W)) / 2), tx = Math.max(-mx, Math.min(mx, .5 - cx)), ty = Math.max(-my, Math.min(my, .5 - cy));
    v.style.transform = `translateY(-50%) scale(${z.toFixed(3)}) translate(${(tx * 100).toFixed(2)}%, ${(ty * 100).toFixed(2)}%)`; return true; };
  const mine = async (m) => { const box = $('#fzcmine'), ov = $('#fzctl'); if (!box || !C) return; camOn(m); const on = !!(m.on && window.THREE && G.FZK && m.pj); box.hidden = !on; ov.classList.toggle('mine-on', on);
    if (!on) { if (C.me) C.me.run = false; return; }
    if (!C.me || !C.me.run || C.me.pj !== m.pj) { if (C.me) { C.me.run = false; try { C.me.r.dispose(); C.me.r.forceContextLoss && C.me.r.forceContextLoss(); } catch (e) { } C.me.r.domElement.remove(); }
      const TH = THREE, r = new TH.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); if ('outputColorSpace' in r) r.outputColorSpace = TH.SRGBColorSpace; box.prepend(r.domElement);
      const sc = new TH.Scene(); sc.add(new TH.HemisphereLight(0xffffff, 0x8a6a3a, 1.6)); const sun = new TH.DirectionalLight(0xffffff, 2); sun.position.set(2, 4, 5); sc.add(sun);
      const cam = new TH.PerspectiveCamera(30, 1, .1, 50); cam.position.set(0, 1.05, 4.6); cam.lookAt(0, .72, 0);
      const me = C.me = { pj: m.pj, r, sc, cam, run: true, mon: null, last: 0 };
      G.FZK.makeMon({ pj: m.pj }, 1.4).then(mon => { if (!me.run) return; me.mon = mon; mon.rotation.y = 0; sc.add(mon); if (me.want) mon.userData.force && mon.userData.force(...me.want); });
      const loop = (t) => { if (!me.run) return; requestAnimationFrame(loop); const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; if (me.w !== w || me.h !== h) { me.w = w; me.h = h; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
        if (me.mon) me.mon.rotation.y += (Math.sin(t / 1600) * .12 - me.mon.rotation.y) * .05; r.render(sc, cam); }; requestAnimationFrame(loop); }
    const wk = m.a + '|' + m.ts; if (C.me.wk === wk) return; C.me.wk = wk; C.me.want = [m.a, m.ts]; if (C.me.mon && C.me.mon.userData.force) C.me.mon.userData.force(m.a, m.ts); };
  const quitCtl = () => { if (!C) return; quitarArcade(); try { C.re && C.re.stop(); C.link && C.link.close(); } catch (e) { } if (C.me) { C.me.run = false; try { C.me.r.dispose(); C.me.r.forceContextLoss && C.me.r.forceContextLoss(); } catch (e) { } } C = null; const o = $('#fzctl'); if (o) o.remove(); document.body.classList.remove('pz-on'); (K.toHome ? K.toHome() : K._tab && K._tab('arena')); };
  const hudC = (m) => { const me = K.live.dev(), h = $('#fzchud'); if (!h) return; const mi = m.pl.findIndex(p => p.dev === me);
    if (mi >= 0) { const b = $('#fzcme'); b.innerHTML = `<img src="${esc(m.pl[mi].img)}" alt=""> ${esc(m.pl[mi].n)}`; b.style.setProperty('--c', m.pl[mi].c); }
    h.innerHTML = `<small>Ronda ${Math.min(m.round, m.rounds)}/${m.rounds}</small>` + m.pl.map((p, i) => `<div class="${i === m.cur ? 'on' : ''} ${i === mi ? 'me' : ''}" style="--c:${p.c}"><img src="${esc(p.img)}" alt=""><b>${esc(p.n)}</b><span>⛩️${p.lan} · 🎉${p.f}${p.it.length ? ' · ' + p.it.join('') : ''}</span></div>`).join(''); };
  const chars = (m) => { const v = $('#fzcv'); if (!v || C.inView) return; C.chars = true; $('#fzcidle').hidden = true; $('#fzctl').classList.add('act');
    v.innerHTML = `<div class="fzc-pick"><h3>${m.ready ? '✔ ¡Listo! Esperando a los demás…' : '🎭 Elige tu personaje'}</h3><div class="fzc-cards">${m.list.map(x => `<button class="fzc-card ${x.u === m.mine ? 'on' : ''} ${x.no ? 'no' : ''}" data-u="${esc(x.u)}"><img src="${esc(x.img)}" alt=""><small>${esc(x.n)}</small></button>`).join('')}</div>
      <button class="btn wide ${m.ready ? 'ghost' : ''}" id="fzcrd">${m.ready ? '↩ Cambiar personaje' : `¡Listo con ${esc(m.name)}! ✔`}</button></div>`;
    $$('.fzc-card', v).forEach(b => b.onclick = () => { if (b.classList.contains('no')) { K.toast('Ese personaje ya está ocupado'); return; } $$('.fzc-card', v).forEach(x => x.classList.toggle('on', x === b)); C.link.send({ t: 'pick', u: b.dataset.u }); });
    $('#fzcrd').onclick = () => C.link.send({ t: 'rdy', on: !m.ready }); };
  const render = (m) => { const v = $('#fzcv'); if (!v) return; v.innerHTML = m.parts.map(h => `<div class="fzc-part">${h}</div>`).join(''); v.classList.toggle('mine', !!m.mine);
    const ov = $('#fzctl'); ov && ov.classList.toggle('act', !!m.parts.length); const inf = $('#fzcinfo'); if (inf) { inf.hidden = !m.info || m.parts.some(h => h.includes('fzc-intro')); if (m.info) inf.innerHTML = `<b>${esc(m.info.t)}</b> ${m.info.how}`; }
    $$('[data-hid]', v).forEach(x => { x.id = 'c-' + x.dataset.hid; }); $('#fzcidle').hidden = !!m.parts.length; if (m.parts.length && navigator.vibrate) try { navigator.vibrate(30); } catch (e) { } };
  // los toques del control se mandan con su posición dentro del botón
  const pathOf = (t) => { const part = t.closest('.fzc-part'); if (!part) return null; const root = part.firstElementChild, path = []; let el = t;
    while (el && el !== root) { const pa = el.parentElement; path.unshift([...pa.children].indexOf(el)); el = pa; } if (el !== root) return null;
    path.unshift([...$('#fzcv').children].indexOf(part)); return path; };
  const wire = () => { const v = $('#fzcv'); if (!v || v.dataset.w) return; v.dataset.w = 1; let lastMove = 0;
    const send = (ty, e, d) => { if (!C || !d) return; const r = d.el.getBoundingClientRect(); C.link.send({ t: 'ptr', ty, path: d.path, fx: (e.clientX - r.left) / (r.width || 1), fy: (e.clientY - r.top) / (r.height || 1) }); };
    v.addEventListener('pointerdown', (e) => { const t = e.target.closest('button, .fz-pad, .fz-pad2, .fzv-pad, [data-s], [data-k], [data-rd]') || e.target; const path = pathOf(t); if (!path) return; e.preventDefault();
      C.down = { el: t, path, x: e.clientX, y: e.clientY, t: Date.now(), id: e.pointerId }; try { v.setPointerCapture(e.pointerId); } catch (x) { } t.classList.add('fzc-hit'); knobAt(C.down, e); send('pointerdown', e, C.down); });
    // palanca: la perilla responde en el mismo control al instante, y los movimientos se mandan más seguido
    const knobAt = (d, e) => { const st = d.el.closest('.fz-pad.stick') || (d.el.classList.contains('stick') ? d.el : null); const kn = st && st.querySelector('.knob'); if (!kn) return false; const r = st.getBoundingClientRect(), R = r.width * .37;
      let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); const l = Math.hypot(dx, dy); if (l > R) { dx *= R / l; dy *= R / l; } const z = parseFloat(getComputedStyle(st).zoom) || 1; kn.classList.add('on'); st.classList.add('on'); kn.style.transform = `translate(${(dx / z).toFixed(1)}px,${(dy / z).toFixed(1)}px)`; return true; };
    v.addEventListener('pointermove', (e) => { const d = C && C.down; if (!d || d.id !== e.pointerId) return; const stick = knobAt(d, e); const now = Date.now(); if (now - lastMove < (stick ? 30 : 45)) return; lastMove = now; send('pointermove', e, d); });
    const up = (e) => { const d = C && C.down; if (!d || d.id !== e.pointerId) return; send(e.type === 'pointercancel' ? 'pointercancel' : 'pointerup', e, d); d.el.classList.remove('fzc-hit'); const st = d.el.closest('.fz-pad.stick'); if (st) { st.classList.remove('on'); const kn = st.querySelector('.knob'); if (kn) { kn.classList.remove('on'); kn.style.transform = ''; } }
      if (e.type === 'pointerup' && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 24 && Date.now() - d.t < 900) C.link.send({ t: 'ptr', ty: 'click', path: d.path }); C.down = null; if (C.pend) { const m = C.pend; C.pend = null; render(m); } };
    v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up); };
  N._ctl = () => C; N._roots = roots; N._view = (i) => view(i); N._ctlOpen = (...a) => ctl(...a);
})();
