// Kotodama: invitar a la familia a una mesa en vivo (parchís, dominó, ajedrez).
// Quien crea la mesa toca a las personas de su familia; a cada una le llega la invitación
// en su perfil (en cualquier aparato enlazado) y solo toca «Aceptar» para entrar a la mesa.
// Las invitaciones viajan por el repositorio privado de datos (inv/<perfil>.json), el mismo que
// sincroniza el progreso. Se revisa con ETag: si nada cambió, GitHub responde 304 y no gasta cupo.
(() => {
  const V = K.inv = {};
  const G = K.games = K.games || {};
  const GAMES = {
    pz: { n: 'Parchís', k: 'parchis', host: 'pzHost', join: 'pzJoin', c: ['#ff6a4d', '#c4232f'] },
    dm: { n: 'Dominó', k: 'domino', host: 'dmHost', join: 'dmJoin', c: ['#c98a4b', '#5a3317'] },
    ch: { n: 'Ajedrez', k: 'chess', host: 'chHost', join: 'chJoin', c: ['#5d6a9c', '#1b2038'] }
  };
  V.GAMES = GAMES;
  const VIDA = 20 * 60 * 1000; // una invitación dura 20 minutos
  const esc = (s) => K.esc ? K.esc(s) : String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const b64e = (s) => btoa(unescape(encodeURIComponent(s)));
  const b64d = (s) => decodeURIComponent(escape(atob(String(s).replace(/\n/g, ''))));
  V.ready = () => !!(K.ghReady && K.ghReady());
  const url = (id) => { const c = K.ghCfg(); return `https://api.github.com/repos/${c.repo}/contents/inv/${id}.json`; };
  const hdr = (x) => Object.assign({ Authorization: 'Bearer ' + K.ghCfg().token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, x || {});
  const tags = {}, last = {}; // ETag y última lectura de cada archivo
  // lee inv/<id>.json → {inv, sha} | null (no hay) | undefined (no cambió desde la última vez)
  const read = async (id, fresh) => {
    const h = hdr(); if (!fresh && tags[id]) h['If-None-Match'] = tags[id];
    const r = await fetch(url(id), { headers: h, cache: 'no-store' });
    if (r.status === 304) return undefined;
    if (r.status === 404) { tags[id] = null; last[id] = null; return null; }
    if (!r.ok) throw { code: r.status };
    tags[id] = r.headers.get('ETag'); const d = await r.json(); let inv = null; try { inv = JSON.parse(b64d(d.content)); } catch (e) { }
    return (last[id] = { inv, sha: d.sha });
  };
  const sha = async (id) => { const o = await read(id, true); return o && o.sha; };
  const put = async (id, inv) => {
    const body = (s) => JSON.stringify({ message: 'invitación ' + inv.g + ' para ' + id, content: b64e(JSON.stringify(inv)), sha: s || undefined });
    let r = await fetch(url(id), { method: 'PUT', headers: hdr(), body: body(await sha(id)) });
    if (r.status === 409 || r.status === 422) r = await fetch(url(id), { method: 'PUT', headers: hdr(), body: body(await sha(id)) });
    if (!r.ok) throw { code: r.status };
  };
  const del = async (id, onlyId) => { try { const o = await read(id, true); if (!o || (onlyId && (!o.inv || o.inv.id !== onlyId))) return;
    await fetch(url(id), { method: 'DELETE', headers: hdr(), body: JSON.stringify({ message: 'invitación cerrada (' + id + ')', sha: o.sha }) }); } catch (e) { } };
  V._read = read; V._del = del;

  // ---------- quien crea la mesa: lista de la familia para invitar ----------
  const I = {
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M3 11l18-8-7 18-3-7z" fill="rgba(255,255,255,.3)"/><path d="M11 13l10-10"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    wait: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    no: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>',
    fam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><circle cx="8" cy="8" r="3.2"/><circle cx="16.5" cy="9" r="2.6"/><path d="M2.5 20c0-4 2.4-6.5 5.5-6.5s5.5 2.5 5.5 6.5z" fill="rgba(255,255,255,.25)"/><path d="M13 14.6c1-.9 2.2-1.3 3.5-1.3 2.7 0 4.5 2.2 4.5 5.7h-6.5"/></svg>'
  };
  V.ICON = I;
  const ST = { send: ['Invitar', I.send], wait: ['Invitación enviada', I.wait], in: ['Ya aceptó', I.ok], no: ['Ahora no puede', I.no], err: ['No se pudo enviar', I.no] };
  // pone el panel «Invitar a la familia» dentro del menú de la mesa. Se llama cuando ya hay código.
  // Al cerrarse la mesa (el menú desaparece) se borran las invitaciones que nadie contestó.
  V.lobby = (ov, g, code, P) => {
    if (!ov || !GAMES[g] || ov.querySelector('.kinv')) return;
    const box = document.createElement('div'); box.className = 'kinv';
    const fam = K.order().filter(id => id !== P.id).map(id => K.state.profiles[id]).filter(Boolean);
    const st = {}, sent = {}; const iid = g + '-' + code + '-' + Date.now().toString(36);
    if (!V.ready()) {
      box.innerHTML = `<div class="kinv-h">${I.fam}<b>Invitar a la familia</b></div><p class="kinv-off">Para invitar desde aquí, este aparato tiene que estar enlazado con la familia (Perfil › Enlazar este aparato). Mientras, diles el código.</p>`;
    } else {
      box.innerHTML = `<div class="kinv-h">${I.fam}<b>Invitar a la familia</b><button class="kinv-all" type="button">Invitar a todos</button></div>
        <p class="kinv-sub">Les llega a su perfil, en su iPad o iPhone. Solo tienen que tocar «Aceptar».</p>
        <div class="kinv-list">${fam.map(Q => `<button class="kinv-p" type="button" data-id="${esc(Q.id)}"><span class="kinv-av">${K.avatar ? K.avatar(Q) : ''}</span><span class="kinv-n">${esc(Q.name)}</span><span class="kinv-s"></span></button>`).join('')}</div>`;
    }
    const paint = (id) => { const b = box.querySelector(`[data-id="${id}"]`); if (!b) return; const s = st[id] || 'send'; b.dataset.st = s; b.querySelector('.kinv-s').innerHTML = ST[s][1] + '<em>' + ST[s][0] + '</em>'; };
    fam.forEach(Q => paint(Q.id));
    const send = async (id) => { if (st[id] === 'wait' || st[id] === 'in') return; st[id] = 'wait'; paint(id); K.sfx && K.sfx.select && K.sfx.select();
      const inv = { id: iid, g, code, from: P.id, fromName: P.name, t: Date.now() };
      try { await put(id, inv); sent[id] = inv.id; tags[id] = null; } catch (e) { st[id] = 'err'; paint(id); } };
    box.querySelectorAll('.kinv-p').forEach(b => b.onclick = () => send(b.dataset.id));
    const all = box.querySelector('.kinv-all'); if (all) all.onclick = () => fam.forEach(Q => send(Q.id));
    const at = ov.querySelector('.modal .grid2') || null; const modal = ov.querySelector('.modal') || ov;
    if (at && at.parentNode === modal) modal.insertBefore(box, at); else modal.appendChild(box);
    // revisa cada 6 s quién aceptó (borró su invitación) o dijo «ahora no»
    const tick = async () => {
      if (!document.body.contains(box)) { clearInterval(tm); Object.keys(sent).forEach(id => { if (st[id] === 'wait' || st[id] === 'no') del(id, sent[id]); }); return; }
      if (document.hidden) return;
      for (const id of Object.keys(sent)) { if (st[id] !== 'wait') continue;
        try { const o = await read(id); if (o === undefined) continue;
          if (!o || !o.inv || o.inv.id !== sent[id]) { st[id] = 'in'; K.sfx && K.sfx.coin && K.sfx.coin(); }
          else if (o.inv.ans === 'no') st[id] = 'no';
          paint(id); } catch (e) { } } };
    const tm = setInterval(tick, 6000);
    return box;
  };

  // ---------- quien recibe: aviso en su perfil ----------
  const seen = new Set();
  const busy = () => K.inLesson || K.rpgOn || document.body.classList.contains('pz-on') || !!document.querySelector('#fzst, .ar-ov.bt, .kinv-card, .k-lesson');
  let showing = null;
  const card = (inv, P) => {
    const g = GAMES[inv.g]; const host = K.state.profiles[inv.from];
    const ov = document.createElement('div'); ov.className = 'ar-ov kinv-ov';
    ov.innerHTML = `<div class="kinv-card" style="--c0:${g.c[0]};--c1:${g.c[1]}" role="dialog" aria-modal="true">
      <div class="kinv-rays"></div>
      <div class="kinv-host">${host && K.avatar ? K.avatar(host) : ''}</div>
      <p class="kinv-tag">Invitación</p>
      <h2 class="kinv-t"><b>${esc(inv.fromName || (host && host.name) || 'Tu familia')}</b> te invita a jugar</h2>
      <div class="kinv-game">${(K.ini && K.ini.ICON && typeof K.ini.ICON[g.k] === 'function') ? K.ini.ICON[g.k]() : ''}<span>${esc(g.n)}</span></div>
      <p class="kinv-code">Mesa ${esc(inv.code)}</p>
      <div class="kinv-btns"><button class="kinv-no" type="button">Ahora no</button><button class="kinv-yes" type="button">${I.ok}Aceptar</button></div></div>`;
    document.body.appendChild(ov); K.sfx && K.sfx.start && K.sfx.start(); try { navigator.vibrate && navigator.vibrate([30, 40, 30]); } catch (e) { }
    const close = () => { ov.remove(); showing = null; window.removeEventListener('keydown', key); };
    const yes = () => { close(); seen.add(inv.id); del(P.id, inv.id); V.accept(inv, P); };
    const no = () => { close(); seen.add(inv.id); K.sfx && K.sfx.back && K.sfx.back(); put(P.id, Object.assign({}, inv, { ans: 'no' })).catch(() => { }); };
    ov.querySelector('.kinv-yes').onclick = yes; ov.querySelector('.kinv-no').onclick = no;
    const key = (e) => { if (e.key === 'Enter') { e.preventDefault(); yes(); } else if (e.key === 'Escape') { e.preventDefault(); no(); } };
    window.addEventListener('keydown', key);
    showing = inv.id;
  };
  // entra a la mesa: portada del juego y luego «Entrar» con el código ya puesto
  V.accept = (inv, P) => { const g = GAMES[inv.g]; if (!g) return;
    document.querySelectorAll('.ar-ov').forEach(o => o.remove());
    if (K.ini && K.ini.openTitle) { try { K.ini.openTitle(g.k, P); } catch (e) { } }
    const fn = G[g.join]; if (fn) fn(P, inv.code); else K.toast && K.toast('Actualiza Kotodama para entrar a esta mesa'); };
  let pend = null; // invitación que llegó mientras estaba ocupado
  V.check = async () => {
    if (!V.ready() || document.hidden) return; const P = K.cur && K.cur(); if (!P) return;
    let o; try { o = await read(P.id); } catch (e) { return; }
    if (o === undefined) o = last[P.id]; const inv = o && o.inv;
    if (!inv || inv.ans || seen.has(inv.id) || !GAMES[inv.g] || inv.from === P.id || Date.now() - (inv.t || 0) > VIDA) { pend = null; return; }
    if (showing === inv.id) return;
    if (busy()) { pend = inv; return; }
    pend = null; card(inv, P);
  };
  let on = false;
  V.start = () => { if (on) return; on = true;
    setInterval(V.check, 10000);
    setInterval(() => { if (pend && !busy() && !showing) V.check(); }, 2000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(V.check, 800); });
    setTimeout(V.check, 1500); };
  // al elegir perfil o volver al Inicio se revisa enseguida
  let curWas = null; setInterval(() => { const c = K.state && K.state.current; if (c && c !== curWas) { curWas = c; V.start(); V.check(); } }, 1000);
})();
