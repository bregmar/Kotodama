// Kotodama: «Un solo aparato» alrededor del iPad. Cada jugador humano tiene sus controles en su propio lado de la
// pantalla (abajo, arriba, izquierda, derecha), girados hacia él. Funciona con todos los minijuegos sin tocarlos:
// observa las cajas .fz-pads que crean y acomoda a cada hijo (un control por jugador) en su lado.
(function () {
const G = K.games = K.games || {};
const EDGES = ['b', 't', 'l', 'r'], ROT = { b: 0, t: 180, l: 90, r: -90 };
const edgeOf = (k, n) => n <= 1 ? 'b' : EDGES[k] || 'b';
G.FZ_EDGE = edgeOf; G.FZ_ROT = ROT;
const SAFE = (side) => `env(safe-area-inset-${side})`;
const place = (w) => { const e = w.dataset.edge, el = w.firstElementChild; if (!el) return; const W = el.offsetWidth, H = el.offsetHeight; if (!W || !H) return;
  // en el celular los botones van más chicos para que no tapen a los jugadores (se encogen desde su centro; se corrige la orilla)
  const Z = (innerHeight <= 500 || innerWidth <= 500) && w.closest('#fzov') ? .74 : 1, gv = (1 - Z) * H / 2, gh = (1 - Z) * H / 2;
  const s = w.style; s.width = W + 'px'; s.height = H + 'px'; s.transform = `rotate(${ROT[e]}deg)${Z < 1 ? ` scale(${Z})` : ''}`; const off = (H - W) / 2; // al girar 90° el ancho y el alto se cambian
  if (e === 'b') { s.left = `calc(50% - ${W / 2}px)`; s.bottom = `calc(${SAFE('bottom')} + ${10 - gv}px)`; }
  else if (e === 't') { s.left = `calc(50% - ${W / 2}px)`; s.top = `calc(${SAFE('top')} + ${(Z < 1 ? 46 : 60) - gv}px)`; }
  else if (e === 'l') { s.left = `calc(${SAFE('left')} + ${10 + off - gh}px)`; s.top = `calc(50% - ${H / 2}px)`; }
  else { s.right = `calc(${SAFE('right')} + ${10 + off - gh}px)`; s.top = `calc(50% - ${H / 2}px)`; } };
// flechas ◀ ▶: para quien está arriba (girado 180°) el botón de su izquierda mueve hacia su izquierda en la pantalla
const swapArrows = (el) => { const bs = [...el.querySelectorAll('button[data-s]')].filter(b => /[◀▶]/.test(b.textContent)); if (bs.length !== 2) return; const txt = bs.map(b => b.textContent.trim()).join(''); if (!/[◀▶]/.test(txt)) return; bs.forEach(b => { b.dataset.s = b.dataset.s === '0' ? '1' : '0'; }); };
// la palanca dibuja la perilla en coordenadas de pantalla: la regresamos al marco girado del jugador
const fixKnob = (el, deg) => { el.querySelectorAll('.knob').forEach(kn => { let last = ''; new MutationObserver(() => { const v = kn.style.transform; if (!v || v === last) return; const m = /translate\(([-\d.e]+)px,\s*([-\d.e]+)px\)/.exec(v); if (!m) return;
    const a = -deg * Math.PI / 180, x = +m[1], y = +m[2]; last = `translate(${(x * Math.cos(a) - y * Math.sin(a)).toFixed(1)}px,${(x * Math.sin(a) + y * Math.cos(a)).toFixed(1)}px)`; kn.style.transform = last; last = kn.style.transform; /* el navegador reescribe el texto (espacios, -0): sin esto se giraba una y otra vez y la página se congelaba */ }).observe(kn, { attributes: true, attributeFilter: ['style'] }); }); };
// Una sola escucha global. Las cajas de los minijuegos ya cerrados no
// deben quedar retenidas en window a la espera de una rotación del iPad.
const ajustar=box=>{if(box.isConnected)box.querySelectorAll('.fz-ew').forEach(place);};
addEventListener('resize',()=>document.querySelectorAll('#fzov .fz-pads').forEach(ajustar));
const layout = (box) => { if (box.dataset.edges) return; box.dataset.edges = '1'; const kids = [...box.children].filter(c => !c.classList.contains('fz-ew')); const n = kids.length; if (!n) return;
  kids.forEach((el, k) => { const e = edgeOf(k, n), w = document.createElement('div'); w.className = 'fz-ew fz-e-' + e; w.dataset.edge = e; box.insertBefore(w, el); w.appendChild(el); el.classList.add('fz-in-edge');
    if (e === 't') swapArrows(el); if (ROT[e]) fixKnob(el, ROT[e]); });
  const ov = document.getElementById('fzov'); if (ov) ov.classList.toggle('fz-has-top', n > 1);
  const go = () => ajustar(box);
  go(); requestAnimationFrame(go); setTimeout(go,120);
};
new MutationObserver(ms=>{
  let retiro=false;
  for(const m of ms){
    for(const nd of m.removedNodes){
      if(nd.nodeType===1&&nd.classList.contains('fz-pads'))retiro=true;
    }
    for(const nd of m.addedNodes){
      if(nd.nodeType!==1||!nd.isConnected)continue;
      if(nd.classList.contains('fz-pads'))layout(nd);
      else nd.querySelectorAll?.('.fz-pads').forEach(layout);
    }
  }
  if(retiro){
    const ov=document.getElementById('fzov');
    ov?.classList.toggle('fz-has-top',!!ov.querySelector('.fz-pads .fz-e-t'));
  }
})
  .observe(document.body, { childList: true, subtree: true });
})();
