// Kotodama: Arena simplificada (v366). Pedido de Mario 2026-12-20: «la Arena está demasiado saturada, menos opciones y sin cuadros».
// La pantalla de siempre se arma igual (arena.js) pero queda escondida; encima se pinta una escena libre:
// tu equipo de pie en el escenario, un solo botón grande «¡A pelear!» y tres botones redondos (Viaje, Villano, Más batallas).
// Las secciones originales se mudan a una hoja al tocar cada botón, así sus botones siguen funcionando igual.
// Colección, Kotodex y evoluciones viven en la pestaña «Criaturas» del Inicio. localStorage.kArenaSimple = '0' vuelve a la vista completa.
(function () {
  const K = window.K, A = window.ARENA; if (!K || !K.renderArena || !A || localStorage.kArenaSimple === '0') return;
  const r0 = K.renderArena, sfx = K.sfx || {}, S = (n) => { try { sfx[n] && sfx[n](); } catch (e) { } };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ic = (n, c) => window.KICO ? KICO.svg(n, c) : '';
  const num = (el) => el ? (el.textContent.match(/\d+|∞/) || [''])[0] : '';

  K.renderArena = function (P, ui) {
    const out = r0.apply(this, arguments);
    try { build(P); } catch (e) { console.warn('arena simple', e); }
    return out;
  };

  const build = (P) => {
    const home = document.querySelector('#app .ar-home'); if (!home || home.closest('.as-hid')) return;
    const a = A.st(P), app = document.getElementById('app');
    const hid = document.createElement('div'); hid.className = 'as-hid'; home.parentNode.insertBefore(hid, home); hid.appendChild(home);
    // datos que ya pintó arena.js
    const meters = [...home.querySelectorAll('.ar-meter')], left = num(meters[0] && meters[0].querySelector('b')), max = ((meters[0] && meters[0].textContent.match(/\/(\d+)/)) || [])[1], gos = num(meters[1] && meters[1].querySelector('b'));
    const next = [...home.querySelectorAll('.ar-tr[data-fight]:not(.won):not([disabled])')][0];
    const reg = next && next.closest('.ar-reg'), regN = reg ? (reg.querySelector('.ar-regh b') || {}).textContent || '' : '';
    const nextN = next ? ((next.querySelector('small') || next).textContent.trim() || 'Entrenador') : '';
    const vil = home.querySelector('.ar-vil'), vb = vil && vil.querySelector('[data-vil]'), vimg = vil && vil.querySelector('.ar-vpic img');
    const tip = home.querySelector('.card.tip');
    const team = (a.team || []).map(u => [u, a.coll[u]]).filter(x => x[1]);
    const bgI = (() => { try { return A.bgUrl(Math.min(6, A.zonesDone(P) || 0)); } catch (e) { return A.bgUrl(0); } })();
    const order = team.length >= 3 ? [team[1], team[0], team[2], ...team.slice(3)] : team; // el líder al centro
    const mons = order.map(([u, c], i) => { const lead = c === team[0][1];
      return `<button class="as-mon ${lead ? 'lead' : ''}" data-asu="${u}" style="--k:${i}" aria-label="${esc(c.nick || A.sp(c.sp).forms[c.f])}"><img src="${A.img(c)}" alt="" draggable="false"><i class="as-shd"></i><span class="as-mn"><b>${esc(c.nick || A.sp(c.sp).forms[c.f])}</b><small>Nv ${c.lv}</small></span></button>`; }).join('');
    const opt = (k, t, icon, extra = '') => `<button class="as-o" data-aso="${k}"><span class="as-oi">${icon}${extra}</span><b>${t}</b></button>`;
    const vilLive = vb && !vb.disabled;
    const page = document.createElement('div'); page.className = 'as'; page.style.setProperty('--bg', `url(${bgI})`);
    page.innerHTML = `<div class="as-bg"></div><div class="as-fx"></div>
      <div class="as-top"><h1>Arena</h1><div class="as-chips"><span class="as-chip">${ic('rayo')}<b>${esc(left)}${max ? `<small>/${max}</small>` : ''}</b><small>batallas hoy</small></span><span class="as-chip">${ic('sello')}<b>${esc(gos)}</b><small>goshuin libres</small></span></div>
        <button class="as-help" aria-label="Cómo se juega">?</button></div>
      <div class="as-stage">${mons || '<p class="as-empty">Elige tu criatura en la pestaña Criaturas</p>'}</div>
      <div class="as-main">
        <button class="as-go" ${(left === '0') ? 'data-off="1"' : ''}><span class="as-goi">${ic('espadas')}</span><span class="as-got"><b>¡A pelear!</b><small>${next ? esc((nextN ? 'Contra ' + nextN : '') + (regN ? ' · ' + regN : '')) : 'Criaturas salvajes de tu nivel'}</small></span></button>
        ${left === '0' ? `<p class="as-tip">Se acabaron las batallas de hoy. Cada lección bien hecha te da 3 más.</p>` : ''}
        <div class="as-opts">${opt('viaje', 'Viaje', ic('rollo'))}${vil ? opt('vil', 'Villano', vimg ? `<img src="${vimg.getAttribute('src')}" alt="">` : ic('kabuto'), vilLive ? '<i class="as-dot"></i>' : '') : ''}${opt('mas', 'Más batallas', ic('espadas'))}</div>
      </div>`;
    hid.parentNode.insertBefore(page, hid);
    document.body.classList.add('as-on');
    const click = (el) => { if (el && !el.disabled) el.click(); };
    page.querySelectorAll('[data-asu]').forEach(b => b.onclick = () => { S('tap'); const o = home.querySelector(`.ar-team [data-uid="${b.dataset.asu}"]`); click(o); });
    page.querySelector('.as-help').onclick = () => click(home.querySelector('[data-help]'));
    page.querySelector('.as-go').onclick = (e) => { const b = e.currentTarget; if (b.dataset.off) { S('wrong'); K.toast && K.toast('Haz una lección para ganar 3 batallas más'); return; }
      b.classList.add('go'); S('select'); setTimeout(() => { b.classList.remove('go'); click(next || home.querySelector('[data-train]')); }, 200); };
    // hojas: se mudan las secciones originales (con sus botones vivos) y vuelven a su lugar al cerrar
    const sheet = (title, nodes) => { S('select'); const o = document.createElement('div'); o.className = 'as-sheet'; const marks = nodes.filter(Boolean).map(n => { const m = document.createComment('as'); n.parentNode.insertBefore(m, n); return [n, m]; });
      o.innerHTML = `<div class="as-sbg"></div><div class="as-scard"><div class="as-sh"><h2>${title}</h2><button class="as-x" aria-label="Cerrar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg></button></div><div class="as-sb"></div></div>`;
      const sb = o.querySelector('.as-sb'); marks.forEach(([n]) => sb.appendChild(n)); document.body.appendChild(o);
      const close = () => { marks.forEach(([n, m]) => { if (m.parentNode) m.parentNode.replaceChild(n, m); }); o.remove(); };
      o.querySelector('.as-x').onclick = () => { S('back'); close(); }; o.querySelector('.as-sbg').onclick = () => { S('back'); close(); };
      sb.addEventListener('click', (e) => { if (e.target.closest('button:not([disabled])')) setTimeout(() => { if (document.body.contains(o)) close(); }, 0); }); };
    page.querySelectorAll('[data-aso]').forEach(b => b.onclick = () => { const k = b.dataset.aso;
      if (k === 'viaje') sheet('Viaje de batallas', [home.querySelector('.ar-regs')]);
      if (k === 'vil') sheet('Villano de la semana', [vil]);
      if (k === 'mas') sheet('Más batallas', [home.querySelector('.ar-test'), home.querySelector('.ar-tower'), home.querySelector('[data-horde]'), home.querySelector('.ar-home > .grid2')]); });
    if (tip) tip.remove();
  };
  // al salir de la Arena se quita la clase del fondo
  const app = document.getElementById('app');
  if (app) new MutationObserver(() => { if (!app.querySelector('.as')) document.body.classList.remove('as-on'); }).observe(app, { childList: true });
})();
