// fiesta-previa.js — pantalla antes de cada minijuego, estilo fiesta de consola (pedido de Mario 2026-12-20):
// título, miniclip del minijuego (video corto en bucle), «Cómo se juega» paso a paso con el botón dibujado (fiesta-como.js),
// y abajo solo la cara 3D de cada personaje con su «¿Listo?», más «Práctica» y «¡Empezar!».
// fiesta.js (miniIntro) la usa si existe; los ids (#go, #pr, #sk) y data-rd/data-ay no cambian, así gamepad.js y fiesta-live siguen igual.
// localStorage.kFzPrevia = '0' vuelve a la pantalla vieja.
(() => {
  const G = K.games = K.games || {};
  if (localStorage.kFzPrevia === '0') return;
  const BUSTO = 'buda fenix geisha grulla hakuryu inoshishi kappa kitsune kodama komaa komaun monje neko raijin ryu samurai tengu zumian'.split(' ');
  const face = (c, img) => c && c.pj ? (G.FZ_SEL && G.FZ_SEL.bust ? G.FZ_SEL.bust(c.pj) : BUSTO.includes(c.pj) ? 'img/fiesta/pj-busto/' + c.pj + '.webp' : img(c)) : img(c);
  const zoomed = (c) => !!(c && c.pj && BUSTO.includes(c.pj)); // el busto se acerca a la cara; las criaturas de la Arena van completas
  const kind = (tag) => /EQUIPOS/i.test(tag) ? 'Equipos · ' + (tag.match(/\d CONTRA \d/i) || [''])[0].toLowerCase() : /DUELO/i.test(tag) ? 'Duelo' : /PREMIO/i.test(tag) ? 'Premio' : 'Minijuego';
  const P = G.FZ_PREVIA = (M, pl, tag, x) => {
    const { ready, allCpu, head, col, img, esc } = x, R = G.FZ_RITMO, clip = G.FZ_CLIP ? G.FZ_CLIP(M) : '', test = /PRUEBA/i.test(tag);
    const tp = x.tp, EQ = G.FZ_EQ, tOf = (k) => tp ? (tp.teams[0].includes(k) ? 0 : 1) : -1, ordK = tp ? tp.teams[0].concat(tp.teams[1]) : pl.map((p, k) => k);
    const players = ordK.map((k) => { const p = pl[k]; const h = p.kind === 'human', ay = R && R.can && R.can(p), tt = tOf(k), tq = tt >= 0 && EQ ? ` fq-t" data-tk="${tp.teams[tt].length === 1 ? '独' : EQ.SIDE[tp.cols[tt]].kj}" style="--tc:${EQ.SIDE[tp.cols[tt]].c};--c:${col(p)}` : '';
      return (tp && k === tp.teams[1][0] ? '<i class="fq-vsdiv">VS</i>' : '') + `<div class="fz-mp-p ${h ? 'hum' : 'cpu'} ${ready[k] ? 'rd' : ''}${tq ? tq : `" style="--c:${col(p)}`}" title="${esc(p.name)}">
        <img class="fz-mp-key" src="${img(p.c)}" alt="" hidden>
        <div class="fz-mp-face ${zoomed(p.c) ? 'zoom' : ''}"><img src="${face(p.c, img)}" alt="${esc(p.name)}" draggable="false"><i class="fz-mp-ok" aria-hidden="true"></i></div>
        ${h ? `<button class="fz-ready ${ready[k] ? 'on' : ''}" data-rd="${k}">${ready[k] ? '¡Listo!' : '¿Listo?'}</button>` : '<span class="fz-mp-cpu">CPU</span>'}
        ${ay ? `<button class="fz-ayu fz-mp-ayu ${R.on(p.pid) ? 'on' : ''}" data-ay="${esc(p.pid)}" title="La compu juega un poco más suave">Ayuda: ${R.on(p.pid) ? 'Sí' : 'No'}</button>` : ''}</div>`; }).join('');
    const o = document.createElement('div'); o.className = 'ar-ov fz-anim fz-mpov';
    const instructions = () => `<b class="fz-mp-tt">Cómo se juega</b>${G.FZ_COMO_HTML ? G.FZ_COMO_HTML(M) : `<p>${M.d}</p>`}<p class="fz-mp-pad">Sin control: tus botones están en la pantalla, en el mismo orden (el primero es A).</p>`;
    const refresh = () => { o.querySelector('.fz-mp-how').innerHTML = instructions(); };
    o.innerHTML = `<div class="modal fz-mi fz-mp">
      <small class="fz-mp-tag">${test ? 'Prueba · ' : ''}${kind(tag)}</small>
      <h2 class="fz-mp-h">${head} <span>${esc(M.n)}</span></h2>
      <div class="fz-mp-body">
        <div class="fz-mp-clip">${clip ? `<video src="${clip}" muted loop autoplay playsinline webkit-playsinline preload="auto" disablepictureinpicture disableremoteplayback></video>` : ''}<div class="fz-mp-noclip">${head}</div><i class="fz-mp-cl">Miniclip</i></div>
        <div class="fz-mp-how">${instructions()}</div>
      </div>
      <div class="fz-mp-foot">
        <div class="fz-ctl fz-mp-pl">${players}</div>
        <div class="fz-mp-btns"><button class="btn ghost" id="pr">Práctica</button><button class="btn" id="go" ${ready.every(v => v) ? '' : 'disabled'}>¡Empezar!</button></div>
      </div>
      ${allCpu ? '<button class="btn ghost fz-skipcpu fz-mp-sk" id="sk">Saltar <small>(solo juega la compu)</small></button>' : ''}
    </div>`;
    document.body.appendChild(o);
    addEventListener('kotodama-pad', refresh);
    const v = o.querySelector('video'), cl = o.querySelector('.fz-mp-clip');
    if (v) { cl.classList.add('wait'); v.addEventListener('playing', () => cl.classList.remove('wait', 'none')); v.addEventListener('error', () => cl.classList.add('none'));
      const t = setTimeout(() => { if (v.readyState < 2) cl.classList.add('none'); }, 6000); v.addEventListener('loadeddata', () => clearTimeout(t));
      try { const pr = v.play(); if (pr && pr.catch) pr.catch(() => { }); } catch (e) { } }
    else cl.classList.add('none');
    // al quitar la pantalla se suelta el video (memoria del iPad)
    new MutationObserver((_, ob) => { if (!document.body.contains(o)) { ob.disconnect(); removeEventListener('kotodama-pad', refresh); if (v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) { } } } }).observe(document.body, { childList: true });
    return o;
  };
  P.ready = (b, on) => { b.textContent = on ? '¡Listo!' : '¿Listo?'; const c = b.closest('.fz-mp-p'); if (c) { c.classList.toggle('rd', on); if (on) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); } } };
})();
