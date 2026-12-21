// arena-panel.js — tablillas de poderes y retratos de los combatientes activos.
(() => {
  const A = window.ARENA; if (!A) return;
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const KJ = { agua: '水', fuego: '火', planta: '木', tierra: '土', rayo: '雷', espiritu: '霊', neutro: '秘' };
  const ic = (n) => window.KICO ? KICO.svg(n) : '';

  A.moveBtn = (m, id, o) => {
    const TY = A.TYPES, t = m.t, col = t === 'neutro' ? '#d9a400' : TY[t].c, ok = o.ok, e = o.e, r = o.r || 0;
    const pow = m.pow ? Math.round(m.pow * A.rankPow(r)) : 0;
    const effect = pow ? 'Poder ' + pow : m.heal ? (m.buff ? 'Cura y ataque' : 'Cura')
      : m.debuff ? 'Debilita' : m.kig ? '+' + m.kig + ' Ki'
      : m.buff === 'atk' ? 'Ataque +' : m.buff === 'def' ? 'Defensa +' : 'Mejora';
    const what = `<span class="mb-sk">${effect}</span>`;
    const cost = m.ki ? m.ki + ' Ki' : 'Libre';
    const ki = `<span class="mb-cost">${cost}</span>`;
    const need = !ok ? `<span class="mb-need">${o.ki == null ? 'Falta Ki' : 'Falta' + (m.ki - o.ki === 1 ? ' ' : 'n ') + (m.ki - o.ki) + ' Ki'}</span>` : '';
    const ef = e === 2 ? '<em class="mb-ef good">¡Súper eficaz!</em>' : e === .5 ? '<em class="mb-ef bad">Poco eficaz</em>' : '';
    return `<button class="ar-mb ar-ofu ${ok ? '' : 'no'} ${m.ki >= 7 ? 'ult' : ''} ${e === 2 ? 'sup' : ''}" data-mv="${id}" style="--c:${col}" ${ok ? '' : 'disabled'}>
      <span class="mb-kj" aria-hidden="true">${KJ[t] || '秘'}</span>
      <span class="mb-ic">${ic(t === 'neutro' ? 'brillo' : t)}</span>
      <span class="mb-tx"><b>${esc(m.n)}${r ? ` <i class="mb-rk">${A.RANKS[r]}</i>` : ''}</b><span class="mb-meta">${ki}${what}</span>${need}</span>${ef}</button>`;
  };

  const css = `
.ar-mb.ar-ofu{display:flex;flex-direction:row;justify-content:flex-start;align-items:center;gap:9px;min-height:66px;padding:8px 12px 8px 9px;border-radius:14px;text-align:left;color:#fff8e8;
  background:radial-gradient(120% 140% at 0% 0%,color-mix(in srgb,var(--c) 38%,#0000) 0,#0000 46%),linear-gradient(165deg,#3a1f2a 0%,#1d0f17 55%,#120910 100%);
  border:1.5px solid #e8c36a;box-shadow:0 4px 0 #5e3d0e,0 7px 14px #0008,inset 0 1px 0 #fff3,inset 0 0 0 3px #12091080,inset 0 0 0 4px #e8c36a40;overflow:hidden;isolation:isolate}
.ar-mb.ar-ofu::before{content:"";position:absolute;left:0;top:0;bottom:0;width:5px;background:linear-gradient(var(--c),color-mix(in srgb,var(--c) 55%,#000));box-shadow:1px 0 0 #e8c36a99;z-index:-1}
.ar-mb.ar-ofu::after{opacity:.55}
.ar-mb.ar-ofu .mb-kj{position:absolute;right:-6px;bottom:-22px;font-size:74px;line-height:1;font-weight:900;color:var(--c);opacity:.16;font-family:'Hiragino Mincho ProN','Yu Mincho','Noto Serif JP',serif;pointer-events:none;z-index:-1;transform:rotate(-8deg)}
.ar-mb.ar-ofu .mb-ic{flex:0 0 40px;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;
  background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--c) 55%,#fff),var(--c) 55%,color-mix(in srgb,var(--c) 55%,#000));
  box-shadow:0 0 0 2px #1d0f17,0 0 0 3.5px #e8c36a,0 3px 6px #000a,inset 0 -3px 5px #0005,inset 0 2px 3px #fff6}
.ar-mb.ar-ofu .mb-ic svg{width:25px;height:25px;filter:drop-shadow(0 1px 1px #0008)}
.ar-mb.ar-ofu .mb-tx{display:flex;flex-direction:column;align-items:flex-start;gap:5px;min-width:0;flex:1;text-align:left}
.ar-mb.ar-ofu .mb-tx>b{font-size:15.5px;line-height:1.05;letter-spacing:.2px;text-shadow:0 2px 0 #000a;max-width:100%;overflow-wrap:anywhere}
.ar-mb.ar-ofu .mb-rk{font-style:normal;font-size:11px;padding:0 5px;border-radius:5px;background:linear-gradient(#ffe9a6,#c98f1d);color:#3a1d00;vertical-align:2px;text-shadow:none}
.ar-mb.ar-ofu .mb-meta{display:flex;align-items:center;gap:8px;min-width:0;width:100%}
.ar-mb.ar-ofu .mb-cost{font-size:12px;color:#acffff;font-weight:900;white-space:nowrap}
.ar-mb.ar-ofu .mb-sk{font-size:12px;font-weight:800;color:#ffe7a3}
.ar-mb.ar-ofu .mb-need{font-size:11px;font-weight:800;color:#ffb3a8}
.ar-mb.ar-ofu .mb-ef{position:absolute;left:56px;right:10px;top:auto;bottom:0;display:flex;align-items:center;justify-content:center;gap:4px;font-style:normal;font-size:10px;font-weight:900;padding:0 6px;border-radius:8px 8px 0 0;line-height:15px;height:15px;letter-spacing:.3px;z-index:2;white-space:nowrap;overflow:hidden}
.ar-mb.ar-ofu:has(.mb-ef){padding-bottom:17px}
.ar-mb.ar-ofu .mb-ef.good{background:linear-gradient(#fff1b8,#e8b43a);color:#4a1d00;box-shadow:0 0 10px #ffd45a99}
.ar-mb.ar-ofu .mb-ef.bad{background:#2c2236;color:#d9d2e6;border:1px solid #6b6282}
.ar-mb.ar-ofu.sup{border-color:#ffe08a;box-shadow:0 4px 0 #5e3d0e,0 0 16px color-mix(in srgb,#ffd45a 50%,#0000),0 7px 14px #0008,inset 0 1px 0 #fff3,inset 0 0 0 3px #12091080,inset 0 0 0 4px #e8c36a60}
.ar-mb.ar-ofu.ult{color:#2b1400;background:linear-gradient(115deg,#9a6a12 0%,#f5d77e 22%,#fff6cf 34%,#e8bb4c 48%,#a8760f 62%,#f2d27a 80%,#b88414 100%);background-size:220% 100%;animation:arMetal 4s linear infinite;border-color:#fff2c2}
.ar-mb.ar-ofu.ult:not(.no) .mb-tx>b{text-shadow:0 1px 0 #fff8}
.ar-mb.ar-ofu.ult .mb-kj{color:#5e3400;opacity:.18}
.ar-mb.ar-ofu.ult:not(.no) .mb-cost,.ar-mb.ar-ofu.ult:not(.no) .mb-sk{color:#4a2500}
.ar-mb.ar-ofu.no{filter:none;animation:none;border-color:#877986;background:#271f30;color:#ddd6e4}
.ar-mb.ar-ofu:active:not(.no){transform:translateY(4px);box-shadow:0 0 0 #5e3d0e,0 3px 8px #0008,inset 0 1px 0 #fff3}
.ar-mb.ar-ofu.agp-has{padding-right:86px}
.ar-mb.ar-ofu.agp-has:has(.agp-one){padding-right:44px}
.ar-mb.ar-ofu .agp.agp-mv{top:auto;bottom:18px;margin-top:0}
.ar-mb.ar-ofu .agp.agp-mv.agp-one{width:30px;height:30px;top:50%;bottom:auto;margin-top:-15px;right:7px}
.ar-mb.ar-ofu:has(.mb-ef) .agp.agp-mv.agp-one{margin-top:-22px}
.ar-mb.ar-ofu.agp-has .mb-ef{right:10px}
.ar-ctrl .ar-moves{gap:9px}
.ar-sw button{border:1.5px solid #e8c36a;background:radial-gradient(circle at 50% 35%,#3a1f2a,#140a10);box-shadow:0 3px 0 #5e3d0e,0 5px 10px #0007;border-radius:50%}
.ar-sw button i{background:linear-gradient(90deg,#3ddc84,#a6ffcf)}
@media (max-width:560px){.ar-mb.ar-ofu{min-height:60px;gap:7px;padding:7px 9px 7px 7px}.ar-mb.ar-ofu .mb-ic{flex-basis:32px;width:32px;height:32px}.ar-mb.ar-ofu .mb-ic svg{width:20px;height:20px}
  .ar-mb.ar-ofu .mb-tx>b{font-size:13.5px}.ar-mb.ar-ofu .mb-kj{font-size:58px}.ar-mb.ar-ofu.agp-has{padding-right:66px}.ar-mb.ar-ofu.agp-has:has(.agp-one){padding-right:40px}
  .ar-mb.ar-ofu .mb-ef{font-size:10px;left:44px}}
@media(max-width:760px),(min-width:761px) and (max-width:930px){
  .ar-mb.ar-ofu.agp-has:has(.agp-one){padding:6px 7px 6px 43px;min-height:54px}
  .ar-mb.ar-ofu:has(.agp-one) .mb-ic{display:none}
  .ar-mb.ar-ofu:has(.agp-one) .agp.agp-mv.agp-one{left:7px;right:auto}
  .ar-mb.ar-ofu.agp-has:has(.agp-one):has(.mb-ef){padding-bottom:17px}
  .ar-mb.ar-ofu .mb-tx{gap:3px}
  .ar-mb.ar-ofu .mb-meta{gap:5px}
  .ar-mb.ar-ofu .mb-sk,.ar-mb.ar-ofu .mb-cost{font-size:11px}
  .ar-mb.ar-ofu .mb-need{line-height:1.1}
}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();
