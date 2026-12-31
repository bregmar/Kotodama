// En la misma pantalla todos leen en la misma dirección. Mantener el
// orden de plazas y los controles originales conserva las asignaciones.
(function () {
const G = K.games = K.games || {};
const EDGES = ['b', 't', 'l', 'r'], ROT = { b: 0, t: 0, l: 0, r: 0 };
const edgeOf = (k, n) => n <= 1 ? 'b' : EDGES[k] || 'b';
G.FZ_EDGE = edgeOf; G.FZ_ROT = ROT;
const SAFE = (side) => `env(safe-area-inset-${side})`;
const place = (w) => { const e = w.dataset.edge, el = w.firstElementChild; if (!el) return; const W = el.offsetWidth, H = el.offsetHeight; if (!W || !H) return;
  const lateral=e==='l'||e==='r', compacto=innerHeight<=500||innerWidth<=500;
  const region=compacto&&lateral ? .45 : lateral ? .32 : .94;
  const Z=Math.min(compacto?.82:1, Math.max(.62,innerWidth*region/W), (innerWidth-16)/W);
  const gv=(1-Z)*H/2,gh=(1-Z)*W/2;
  const s=w.style;
  s.width=W+'px';s.height=H+'px';
  s.transform=Z<1?'scale('+Z+')':'none';
  if(lateral){
    const borde=e==='l'?'left':'right';
    s[borde]='calc('+SAFE(borde)+' + '+(8-gh)+'px)';
    s.top='calc(50% - '+H/2+'px)';
  }else{
    s.left='calc(50% - '+W/2+'px)';
    if(e==='b')s.bottom='calc('+SAFE('bottom')+' + '+(10-gv)+'px)';
    else s.top='calc('+SAFE('top')+' + '+((compacto?46:60)-gv)+'px)';
  }
};
// Una sola escucha global. Las cajas de los minijuegos ya cerrados no
// deben quedar retenidas en window a la espera de una rotación del iPad.
const ajustar=box=>{if(box.isConnected)box.querySelectorAll('.fz-ew').forEach(place);};
addEventListener('resize',()=>document.querySelectorAll('#fzov .fz-pads').forEach(ajustar));
// Piedra, papel o tijera pone cada caja debajo de su mesa.
const layout = (box) => { if (box.dataset.edges || [...box.children].some(c => c.classList.contains('jk-pad'))) return; box.dataset.edges = '1'; const kids = [...box.children].filter(c => !c.classList.contains('fz-ew')); const n = kids.length; if (!n) return;
  kids.forEach((el, k) => { const e = edgeOf(k, n), w = document.createElement('div'); w.className = 'fz-ew fz-e-' + e; w.dataset.edge = e; box.insertBefore(w, el); w.appendChild(el); el.classList.add('fz-in-edge');
  });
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
