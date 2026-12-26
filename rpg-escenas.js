// Kotodama RPG pixel: reproductor de escenas de historia (los 12 capítulos de rpg-capitulos.js, epílogo y final verdadero).
// Pedido de Mario 2026-12-20: contar los capítulos en escenas pixel, con diálogos, peleas de historia, uniones de héroes,
// momentos de los videos (img/rpg/vid) y modo idioma / solo jugar.
// API (acordada con el hilo que une el juego):
//   K.rpgEsc.chapter(i, {mode:'idioma'|'jugar', state, save, team, lang, auto}) → Promise<{done, choices}>   (i = 0..11)
//   K.rpgEsc.epilogue(opts) · K.rpgEsc.trueEnd(opts) · K.rpgEsc.play(pasos, opts) · K.rpgEsc.page(n, opts) (diario de Ren)
//   state (P.rpg.cap del juego unido): { join:[], gone:[], hab:[], choices:{}, pages:[], at:{ch,step} }; sin state usa localStorage 'kRpgCap'.
// Las peleas llaman K.rpgPx.battle({place, foes, boss, team, title, sub, fase, story}) y esperan {win}.
// Dibujo: fondos pixel por lugar hechos en código (o K.rpgPx.BG[lugar] si existe), sprites K.rpgPx.C / sprite(),
// personajes secundarios propios (monje, grulla, Hōzan, herrero, Ume, Ren/Mugon, Kōji, mono, tortuga) y respaldo pixelado del retrato.
(function () {
  const K = window.K || (window.K = {});
  const { requestAnimationFrame, cancelAnimationFrame, performance, setTimeout, clearTimeout } = window.K?.rpgPausa || window;
  const pausada = () => !!K.rpgPausa?.pausada;
  const PX = () => K.rpgPx || {};
  const D = () => window.KRPGC;
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = (s) => esc(s).replace(/\*([^*]+)\*/g, '<i>$1</i>');
  const HX = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, t) => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)];
  const sr = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // ------------------------------------------------------------------ sonido suave (usa el de la pelea si está)
  const SX = (k) => { try { const S = PX().SX; if (S && S[k]) S[k](); } catch (e) { } };
  const tone = (f, d, t, v) => { try { PX().tone && PX().tone(f, d, t, v); } catch (e) { } };
  const noise = (d, v, hp) => { try { PX().noise && PX().noise(d, v, hp); } catch (e) { } };
  const SND = {
    blip: () => tone(520 + Math.random() * 60, .03, 'square', .012), narr: () => tone(300, .05, 'triangle', .012),
    hierro: () => { noise(.055, .08, 1900); tone(1175, .44, 'sine', .055); },
    toc: () => { noise(.05, .08, 500); setTimeout(() => noise(.05, .07, 500), 180); }, campana: () => { tone(392, 1.6, 'sine', .05); tone(588, 1.2, 'sine', .02); },
    agua: () => noise(1.2, .03, 2500), risa: () => [880, 988, 1175, 988, 1318].forEach((f, i) => setTimeout(() => tone(f, .09, 'sine', .025), i * 90)),
    zumbido: () => tone(140, .8, 'sawtooth', .02, 1.05), campanas: () => [300, 410, 520].forEach((f, i) => setTimeout(() => tone(f, .5, 'square', .025, .7), i * 120)),
    clac: () => { noise(.03, .09, 1800); setTimeout(() => noise(.03, .09, 1800), 120); }, sutra: () => [196, 196, 220, 196, 175, 196].forEach((f, i) => setTimeout(() => tone(f, .5, 'triangle', .03), i * 420)),
    rayo: () => { noise(.6, .18, 120); tone(70, .5, 'sawtooth', .06, .3); }, golpe: () => { noise(.15, .12, 300); tone(110, .14, 'square', .06, .4); },
    shing: () => { tone(1568, .25, 'triangle', .03); tone(2093, .35, 'sine', .02); }, gong: () => { tone(98, 2.2, 'sine', .07); tone(147, 1.6, 'sine', .03); },
    don: () => [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => tone(f, .2, 'square', .035), i * 90)), join: () => [392, 523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, .18, 'triangle', .04), i * 100)),
    triste: () => [440, 392, 349, 330].forEach((f, i) => setTimeout(() => tone(f, .4, 'triangle', .03), i * 260)), sello: () => { noise(.12, .15, 200); tone(90, .2, 'sine', .08); },
    sel: () => SX('sel'), ok: () => SX('ok')
  };

  // ------------------------------------------------------------------ estilos
  const CSS = `
.ce-root{position:fixed;inset:0;z-index:9100;background:#0b0816;overflow:hidden;touch-action:manipulation;-webkit-user-select:none;user-select:none;font-family:"Trebuchet MS",system-ui,sans-serif;color:#fff3dc}
.ce-cv{position:absolute;left:50%;top:0;transform:translateX(-50%);image-rendering:pixelated;image-rendering:crisp-edges}
.ce-ui{position:absolute;inset:0;pointer-events:none}.ce-ui button{pointer-events:auto}
.ce-box{position:absolute;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(94vw,980px);min-height:clamp(108px,22vh,170px);display:flex;gap:14px;align-items:stretch;padding:14px 18px 16px;background:linear-gradient(#24183cf2,#140c24f4);border:3px solid #f1d58a;box-shadow:0 0 0 3px #1a0f22,inset 0 0 0 2px #6b4a8a,0 8px 0 3px #0009;border-radius:3px;opacity:0;transition:opacity .15s}
.ce-box.on{opacity:1}
.ce-face{flex:none;width:clamp(74px,12vw,112px);aspect-ratio:1;align-self:center;background:radial-gradient(#4a3670,#2a1d44);border:3px solid #1a0f22;box-shadow:inset 0 0 0 2px #8a6ab0;image-rendering:pixelated}
.ce-face.no{display:none}
.ce-pf{flex:none;position:relative;width:clamp(112px,16.5vw,192px);aspect-ratio:1;align-self:flex-end;margin:-64px 2px -4px -6px;display:none}
.ce-pf.on{display:block}
.ce-pf::before{content:"";position:absolute;inset:16% 0 0;border-radius:10px 10px 4px 4px;background:radial-gradient(120% 90% at 50% 30%,color-mix(in srgb,var(--c,#8a6ab0) 55%,#2a1d44),#1a1030 78%);border:3px solid #f1d58a;box-shadow:0 0 0 3px #1a0f22,inset 0 0 0 2px #6b4a8a,inset 0 -18px 30px #0007}
.ce-pf::after{content:"";position:absolute;inset:16% 0 0;border-radius:10px 10px 4px 4px;background:linear-gradient(160deg,#fff3 0,#fff0 40%);pointer-events:none}
.ce-pf img{position:absolute;left:-4%;bottom:0;width:108%;height:auto;clip-path:inset(-60% -60% 0 -60%);transform-origin:50% 100%;animation:cePfBr 3.2s ease-in-out infinite;filter:drop-shadow(0 3px 0 #1a0f22aa);z-index:1;opacity:1;transition:opacity .12s}
.ce-pf img.ld{opacity:0}
.ce-pf.in img{animation:cePfIn .32s cubic-bezier(.2,1.4,.4,1),cePfBr 3.2s ease-in-out .32s infinite}
.ce-pf.pop img{animation:cePfPop .3s cubic-bezier(.2,1.6,.4,1),cePfBr 3.2s ease-in-out .3s infinite}
.ce-pf.g1 img{filter:grayscale(1) drop-shadow(0 3px 0 #1a0f22aa)}.ce-pf.g2 img{filter:grayscale(1) brightness(.75) contrast(.9) drop-shadow(0 3px 0 #1a0f22aa)}
@keyframes cePfIn{0%{transform:translateX(-22px) scale(.92);opacity:0}100%{transform:none;opacity:1}}
@keyframes cePfPop{0%{transform:scale(1.09,.94)}60%{transform:scale(.98,1.03)}100%{transform:none}}
@keyframes cePfBr{0%,100%{transform:none}50%{transform:scale(1.008,1.016)}}
.ce-box.pf .ce-name{margin-left:-2px}
.ce-txt{flex:1;display:flex;flex-direction:column;min-width:0}
.ce-name{align-self:flex-start;margin:-30px 0 6px -4px;padding:3px 14px 4px;font-weight:900;font-size:clamp(14px,2.1vw,19px);letter-spacing:.05em;background:#1a0f22;border:3px solid currentColor;box-shadow:0 3px 0 #0008;text-shadow:2px 2px 0 #000}
.ce-line{font-size:clamp(17px,2.6vw,25px);line-height:1.38;text-shadow:2px 2px 0 #1a0f22;white-space:pre-wrap}
.ce-line i{color:#ffd88a;font-style:italic}
.ce-next{position:absolute;right:14px;bottom:8px;width:0;height:0;border:8px solid transparent;border-top:10px solid #f1d58a;opacity:0}
.ce-box.done .ce-next{opacity:1;animation:ceNext .6s steps(2) infinite}
@keyframes ceNext{50%{transform:translateY(4px)}}
.ce-box.narr{background:linear-gradient(#0e0a16ee,#05030aee);border-color:#a89878;box-shadow:0 0 0 3px #000,inset 0 0 0 2px #3a3020,0 8px 0 3px #0009}
.ce-box.narr .ce-line{font-family:"Hiragino Mincho ProN","Yu Mincho",Georgia,serif;font-style:italic;color:#efe4c8;text-align:center;width:100%}
.ce-box.narr .ce-name{color:#a89878!important}
.ce-box.papel{background:linear-gradient(#f6efdf,#e8dcc2);border-color:#c8302c;box-shadow:0 0 0 3px #3a1a10,inset 0 0 0 2px #f8f2e4,0 8px 0 3px #0008;color:#2a1a10}
.ce-box.papel .ce-line{color:#2a1a10;text-shadow:none}.ce-box.papel .ce-line i{color:#c8302c}.ce-box.papel .ce-next{border-top-color:#c8302c}
.ce-skip{position:absolute;top:max(12px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right));font:700 14px/1 inherit;color:#f1d58a;background:#1a0f22cc;border:2px solid #f1d58a;padding:8px 14px;border-radius:2px;letter-spacing:.08em;cursor:pointer}
.ce-skip em{font-style:normal;display:inline-grid;place-items:center;width:20px;height:20px;margin-right:6px;border-radius:50%;background:#f1d58a;color:#1a0f22;font-size:11px}
.ce-card{position:absolute;inset:0;display:grid;place-items:center;background:#05030acc;opacity:0;transition:opacity .35s;pointer-events:auto}
.ce-card.on{opacity:1}
.ce-panel{min-width:min(86vw,420px);max-width:min(92vw,640px);text-align:center;padding:22px 26px 20px;background:linear-gradient(#2a1d44f4,#170f2af4);border:3px solid #f1d58a;box-shadow:0 0 0 3px #1a0f22,inset 0 0 0 2px #6b4a8a,0 10px 0 3px #000a;transform:scale(.9);transition:transform .35s cubic-bezier(.2,1.6,.4,1)}
.ce-card.on .ce-panel{transform:none}
.ce-panel small{display:block;font-size:12px;letter-spacing:.22em;text-transform:uppercase;color:#f1d58a;margin-bottom:6px}
.ce-panel h2{margin:4px 0;font-size:clamp(24px,4vw,38px);text-shadow:3px 3px 0 #1a0f22}
.ce-panel p{margin:8px 0;font-size:clamp(15px,2.2vw,19px);line-height:1.4}
.ce-panel p i{color:#ffd88a}
.ce-panel .ce-k{font-size:clamp(56px,10vw,96px);line-height:1;font-family:"Hiragino Mincho ProN","Yu Mincho",serif;color:#fff3dc;text-shadow:4px 4px 0 #c8302c,0 0 24px #ffb35e88}
.ce-panel .ce-ro{font-size:18px;color:#ffd88a;letter-spacing:.12em}
.ce-panel .ce-tl{margin:12px auto 4px;padding:8px 14px;background:#1a0f22;border:2px solid #6b4a8a;display:inline-block}
.ce-panel .ce-tl b{font-size:22px}
.ce-panel em{display:block;margin-top:8px;font-size:14px;opacity:.8}
.ce-panel canvas{image-rendering:pixelated;width:120px;height:120px;background:radial-gradient(#4a3670,#2a1d44);border:3px solid #1a0f22;box-shadow:inset 0 0 0 2px #8a6ab0;margin:4px auto 8px;display:block}
.ce-btns{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:14px}
.ce-b{font:700 clamp(15px,2.2vw,19px)/1.1 inherit;color:#fff3dc;background:#3a2a58;border:3px solid #1a0f22;box-shadow:inset 0 0 0 2px #7a5aa0,0 4px 0 #000a;padding:11px 20px 12px;cursor:pointer;display:flex;align-items:center;gap:10px;min-width:150px;justify-content:center}
.ce-b:active,.ce-b.f{background:#f1d58a;color:#2a1640;box-shadow:inset 0 0 0 2px #fff6d0,0 2px 0 #000a;transform:translateY(2px)}
.ce-b span{display:inline-grid;place-items:center;width:24px;height:24px;transform:rotate(45deg);background:#1a0f22;border:2px solid #f1d58a;font-size:12px}
.ce-b span b{transform:rotate(-45deg)}
.ce-card.ce-respuesta{place-items:end center;padding:0 0 max(24px,env(safe-area-inset-bottom));background:linear-gradient(transparent 56%,#100a2377 74%,#080411e8)}
.ce-respuesta .ce-panel{width:min(94vw,840px);max-width:94vw;padding:12px 14px 16px;border-width:2px;background:linear-gradient(115deg,#221732f7,#130f22f7)}
.ce-respuesta .ce-panel h2{font-size:clamp(19px,2.45vw,28px);line-height:1.13;text-wrap:balance}
.ce-respuesta .ce-btns{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.ce-respuesta .ce-b{min-width:0;min-height:56px;padding:10px 9px;gap:12px;font:700 clamp(15px,2vw,20px)/1.15 system-ui;background:linear-gradient(110deg,#4f3371,#291f48)}
.ce-respuesta .ce-b:last-child{background:linear-gradient(110deg,#1d4963,#1c2c48);box-shadow:inset 0 0 0 2px #5188a7,0 4px 0 #000a}
.ce-respuesta .ce-b:active{filter:brightness(1.35)}
.ce-respuesta .ce-b span{flex:none}
.ce-respuesta .ce-b em{font:500 clamp(13px,1.7vw,17px)/1.25 system-ui;color:#ffe9b2;opacity:1;margin-top:4px}
@media(max-width:600px){.ce-respuesta .ce-btns{grid-template-columns:1fr;gap:6px}.ce-respuesta .ce-b{justify-content:flex-start;padding:9px 20px;gap:18px;text-align:left}.ce-respuesta .ce-b em{margin-top:2px}}
@media(max-height:650px){.ce-card.ce-respuesta{place-items:center;padding:0;background:#08041191}}
.ce-b.ok{background:#2e8a4a}.ce-b.bad{background:#8a2e3a}
.ce-title{position:absolute;inset:0;display:grid;place-items:center;background:#05030a;opacity:0;transition:opacity .6s;pointer-events:auto}
.ce-title.on{opacity:1}
.ce-title div{text-align:center;transform:translateY(10px);transition:transform 1.2s}
.ce-title.on div{transform:none}
.ce-title .ce-k{font-size:clamp(70px,14vw,150px);font-family:"Hiragino Mincho ProN","Yu Mincho",serif;color:#f6ecd6;line-height:1;text-shadow:0 0 30px #ffb35e55}
.ce-title small{display:block;margin-top:14px;font-size:clamp(13px,1.8vw,16px);letter-spacing:.35em;text-transform:uppercase;color:#f1d58a}
.ce-title h1{margin:6px 0 0;font-size:clamp(28px,5vw,54px);font-weight:900;letter-spacing:.03em;text-shadow:4px 4px 0 #1a0f22}
.ce-title .ce-line2{display:block;width:0;height:3px;margin:14px auto 0;background:#f1d58a;transition:width 1.4s .3s}
.ce-title.on .ce-line2{width:min(60vw,360px)}
.ce-vid{position:absolute;inset:0;background:#000;display:grid;place-items:center;pointer-events:auto;opacity:0;transition:opacity .4s}
.ce-vid.on{opacity:1}.ce-vid video{width:100%;height:100%;object-fit:contain;image-rendering:pixelated}
.ce-big{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%) scale(.5);font-family:"Hiragino Mincho ProN","Yu Mincho",serif;font-size:clamp(70px,16vw,180px);color:#fff3dc;text-shadow:5px 5px 0 #c8302c,0 0 40px #ffd27a;opacity:0;transition:all .6s cubic-bezier(.2,1.5,.4,1)}
.ce-big.on{opacity:1;transform:translate(-50%,-50%) scale(1)}
.ce-sello{position:relative;width:clamp(150px,26vw,220px);aspect-ratio:1;margin:6px auto 10px;border-radius:50%;display:grid;place-items:center;background:#f4ead2;box-shadow:inset 0 0 0 6px #c8302c,inset 0 0 0 10px #f4ead2,inset 0 0 0 13px #c8302c}
.ce-sello b{font-family:"Hiragino Mincho ProN","Yu Mincho",serif;font-size:clamp(54px,9vw,80px);color:#1a1020;transform:scale(1.6);opacity:0;transition:all .5s cubic-bezier(.2,1.6,.4,1) .2s}
.ce-sello i{position:absolute;bottom:22%;font-style:normal;font-size:12px;letter-spacing:.3em;color:#c8302c}
.ce-card.on .ce-sello b{transform:none;opacity:1}
.ce-diario{max-width:min(90vw,560px);background:linear-gradient(#f6efdf,#e6d8bc);color:#2a1a10;border-color:#8a6a40;box-shadow:0 0 0 3px #2a1a10,0 10px 0 3px #000a}
.ce-diario small{color:#8a4a20}.ce-diario p{font-family:"Hiragino Mincho ProN","Yu Mincho",Georgia,serif;font-style:italic;font-size:clamp(17px,2.4vw,21px)}
@media (max-height:520px){.ce-box{min-height:96px;padding:10px 14px 12px}.ce-line{font-size:16px}.ce-face{width:68px}.ce-pf{width:96px;margin-top:-40px}}
`;
  let styled = false; const style = () => { if (styled) return; styled = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); };

  // ------------------------------------------------------------------ personajes secundarios dibujados en pixel (mismo pintor que la pelea)
  // Se registran solo si nadie más los dibujó (K.rpgPx.C[id] de otros hilos gana).
  const NPC = {};
  const regNPC = () => { const P = PX(); if (!P.C || NPC._ok) return; NPC._ok = 1; const C = P.C, ramp = P.ramp, GX = P.GX, GY = P.GY;
    const EYE = [34, 22, 40];
    const eyes = (p, x, y, face, gap = 4) => { for (const dx of [0, gap]) { if (face === 1) { p.line(x + dx - 1, y + 1, x + dx + 1, y + 1, EYE); continue; } if (face === 2) { p.set(x + dx - 1, y + 1, EYE); p.set(x + dx, y, EYE); p.set(x + dx + 1, y + 1, EYE); continue; } p.set(x + dx, y, EYE); p.set(x + dx, y + 1, EYE); } };
    // monje viejo: hábito gris, kesa azafrán, cabeza rapada, cejas y barba blancas, pincel
    NPC.monje = (p, q) => { const R = { robe: ramp('#6a6470'), kesa: ramp('#d8842a'), skin: ramp('#e6b48a'), wht: ramp('#f2eee6'), wood: ramp('#7a4a2a') }; const X = GX, G = GY, b = q.bob;
      p.poly([[X - 11, G], [X + 11, G], [X + 8, G - 26 + b], [X - 8, G - 26 + b]], R.robe); p.poly([[X - 7, G - 25 + b], [X + 4, G - 25 + b], [X + 9, G - 6], [X + 2, G - 4]], R.kesa);
      p.line(X - 5, G - 22 + b, X + 7, G - 8, R.kesa[1]); p.cap(X + 2, G - 21 + b, X + 9, G - 14 + b + (q.arm || 0) * 3, 2.6, R.robe); p.ell(X + 10, G - 13 + b, 2.2, 2, R.skin);
      p.line(X + 11, G - 14 + b, X + 15, G - 20 + b, R.wood[2]); p.set(X + 16, G - 21 + b, [30, 20, 30]);
      const hx = X + 2, hy = G - 33 + b; p.ell(hx, hy, 7, 7.5, R.skin); p.ell(hx - 6, hy + 1, 1.8, 2.4, R.skin);
      p.line(hx + 1, hy - 2, hx + 4, hy - 1, R.wht[3]); p.line(hx + 5, hy - 2, hx + 7, hy - 1, R.wht[3]); eyes(p, hx + 3, hy, q.face, 3);
      p.poly([[hx - 1, hy + 4], [hx + 7, hy + 3], [hx + 4, hy + 12], [hx + 1, hy + 9]], R.wht); };
    // grulla de papel (origami): flota, alas de papel con doblez
    NPC.grulla = (p, q) => { const R = { pap: ramp('#f4efe2'), fold: ramp('#d8cfbc'), red: ramp('#d8443a') }; const X = GX, y = GY - 22 + q.bob * 2 + (q.face === 2 ? -2 : 0);
      p.poly([[X - 12, y + 2], [X + 2, y - 2], [X + 10, y + 4], [X - 2, y + 8]], R.pap); p.poly([[X - 3, y + 1], [X - 14, y - 16 + q.bob * 2], [X + 4, y - 1]], R.fold);
      p.poly([[X - 1, y + 2], [X + 4, y - 18 - q.bob * 2], [X + 7, y + 1]], R.pap); p.poly([[X + 8, y + 3], [X + 15, y - 10], [X + 17, y - 9], [X + 11, y + 4]], R.pap);
      p.poly([[X + 15, y - 10], [X + 20, y - 8], [X + 17, y - 8]], R.fold); p.poly([[X - 11, y + 3], [X - 19, y - 6], [X - 16, y + 3]], R.fold); p.set(X + 16, y - 10, R.red[3]); p.set(X + 16, y - 9, R.red[2]); };
    // maestro Hōzan: anciano de hakama azul, barba larga, bastón
    NPC.hozan = (p, q) => { const R = { robe: ramp('#2e3e6e'), hak: ramp('#4a4a5a'), skin: ramp('#e8b890'), wht: ramp('#f0ece4'), wood: ramp('#8a5a32') }; const X = GX, G = GY, b = q.bob;
      p.poly([[X - 9, G], [X + 9, G], [X + 7, G - 14], [X - 7, G - 14]], R.hak); p.rr(X - 8, G - 30 + b, 16, 18, 4, R.robe); p.line(X + 13, G - 30 + b, X + 13, G, R.wood[2], 2); p.ell(X + 12, G - 18 + b, 2.4, 2.2, R.skin); p.cap(X + 3, G - 26 + b, X + 11, G - 18 + b, 2.6, R.robe);
      const hx = X + 1, hy = G - 37 + b; p.ell(hx, hy, 7, 7.5, R.skin); p.ell(hx - 2, hy - 5, 6, 3.4, R.wht); p.ell(hx - 7, hy - 1, 2, 3, R.wht); eyes(p, hx + 2, hy - 1, q.face, 3); p.line(hx + 1, hy - 3, hx + 6, hy - 3, R.wht[3]);
      p.poly([[hx - 2, hy + 3], [hx + 7, hy + 2], [hx + 3, hy + 17], [hx + 1, hy + 10]], R.wht); };
    // el herrero: grande, delantal de cuero, cinta en la frente, martillo
    NPC.padre = (p, q) => { const R = { skin: ramp('#d89a6a'), apr: ramp('#6a3e22'), pant: ramp('#3a3448'), band: ramp('#e8e2d4'), hair: ramp('#2a2026'), iron: ramp('#8a92a6'), wood: ramp('#7a4a2a') }; const X = GX, G = GY, b = q.bob, s = q.step || 0;
      p.cap(X - 4, G - 14, X - 5 - s * 3, G - 2, 4, R.pant); p.cap(X + 4, G - 14, X + 5 + s * 3, G - 2, 4, R.pant); p.rr(X - 11, G - 36 + b, 22, 24, 6, R.skin); p.rr(X - 8, G - 30 + b, 17, 22, 3, R.apr);
      p.cap(X - 9, G - 32 + b, X - 13, G - 18 + b, 3.6, R.skin); const a = q.arm == null ? .9 : q.arm; const ex = X + 9 + Math.cos(a) * 11, ey = G - 31 + b + Math.sin(a) * 11; p.cap(X + 9, G - 31 + b, ex, ey, 3.6, R.skin);
      p.line(ex, ey, ex + 2, ey - 9, R.wood[2], 2); p.rr(ex - 2, ey - 13, 9, 5, 1, R.iron);
      const hx = X + 2, hy = G - 43 + b; p.ell(hx, hy, 7.5, 7.5, R.skin); p.ell(hx - 2, hy - 4, 7.5, 4.5, R.hair); p.line(hx - 8, hy - 3, hx + 7, hy - 4, R.band[3], 2); eyes(p, hx + 3, hy, q.face, 3); p.line(hx + 1, hy + 4, hx + 6, hy + 4, R.hair[2]); };
    // señora Ume: abuelita pequeña de kimono rosa, moño gris y delantal
    NPC.ume = (p, q) => { const R = { kim: ramp('#d87a98'), apr: ramp('#f2ece0'), skin: ramp('#f0c4a0'), hair: ramp('#a8a4b0'), obi: ramp('#5a3a6a') }; const X = GX, G = GY, b = q.bob;
      p.poly([[X - 8, G], [X + 8, G], [X + 6, G - 22 + b], [X - 6, G - 22 + b]], R.kim); p.poly([[X - 3, G - 18 + b], [X + 7, G - 18 + b], [X + 8, G - 3], [X - 1, G - 3]], R.apr); p.rr(X - 6, G - 19 + b, 13, 3, 1, R.obi);
      const hx = X + 1, hy = G - 28 + b; p.ell(hx, hy, 6, 6.2, R.skin); p.ell(hx - 1, hy - 3, 6, 3.6, R.hair); p.ell(hx - 3, hy - 8, 3, 2.6, R.hair); eyes(p, hx + 2, hy, q.face === 0 ? 2 : q.face, 3); p.set(hx + 3, hy + 3, [200, 90, 100]); };
    // Ren / Mugon: alto y delgado, capa gris, pelo largo; Mugon lleva capucha y el Libro Negro
    const renF = (hood) => (p, q) => { const R = { cape: ramp(hood ? '#4a4458' : '#6a6a7e'), in: ramp('#2a2632'), skin: ramp(hood ? '#b8aab0' : '#e0b896'), hair: ramp('#1e1a26'), book: ramp('#1a1420'), glow: ramp('#a070ff') }; const X = GX, G = GY, b = q.bob;
      p.poly([[X - 12, G], [X + 10, G], [X + 6, G - 38 + b], [X - 7, G - 38 + b]], R.cape); p.poly([[X - 3, G - 34 + b], [X + 4, G - 34 + b], [X + 4, G - 2], [X - 2, G - 2]], R.in);
      if (hood) { for (let i = 0; i < 5; i++) p.poly([[X - 12 + i * 4, G], [X - 10 + i * 4, G - 4], [X - 8 + i * 4, G]], R.cape[1]); }
      const a = q.arm == null ? 1.1 : q.arm; p.cap(X + 3, G - 33 + b, X + 9, G - 22 + b, 2.6, R.cape); if (hood) { p.rr(X + 7, G - 28 + b, 9, 11, 1, R.book); p.line(X + 8, G - 27 + b, X + 15, G - 27 + b, R.glow[3]); p.set(X + 11, G - 23 + b, R.glow[4]); }
      const hx = X + 1, hy = G - 44 + b; p.ell(hx, hy, 6.4, 7, R.skin); if (hood) { p.ell(hx - 1, hy - 2, 8.5, 9, R.cape, { clip: (x, y) => !(x > hx - 1 && y > hy - 3 && y < hy + 6) }); p.line(hx + 1, hy + 1, hx + 5, hy + 1, [200, 150, 255]); }
      else { p.ell(hx - 2, hy - 4, 7, 4.4, R.hair); p.cap(hx - 6, hy - 2, hx - 8, hy + 10, 2, R.hair); eyes(p, hx + 2, hy, q.face, 3); } void a; };
    NPC.ren = renF(0); NPC.mugon = renF(1);
    // Kōji, barquero: sombrero de paja ancho, happi azul y pértiga
    NPC.koji = (p, q) => { const R = { hat: ramp('#d8b86a'), hap: ramp('#2e5a9a'), skin: ramp('#d8a070'), pant: ramp('#3a3a4a'), wood: ramp('#8a6a3a') }; const X = GX, G = GY, b = q.bob;
      p.line(X + 12, G - 46, X + 8, G, R.wood[2], 2); p.cap(X - 3, G - 13, X - 4, G - 1, 3, R.pant); p.cap(X + 3, G - 13, X + 4, G - 1, 3, R.pant); p.rr(X - 7, G - 30 + b, 14, 18, 3, R.hap); p.line(X - 6, G - 22 + b, X + 6, G - 22 + b, R.hap[4]);
      p.cap(X + 4, G - 27 + b, X + 10, G - 22 + b, 2.4, R.hap); const hx = X + 1, hy = G - 35 + b; p.ell(hx, hy, 5.6, 5.8, R.skin); eyes(p, hx + 2, hy, q.face, 3);
      p.poly([[hx - 13, hy - 3], [hx + 14, hy - 3], [hx, hy - 12]], R.hat); p.line(hx - 12, hy - 3, hx + 13, hy - 3, R.hat[1]); };
    // mono viajero: pelaje café, cara roja, hatillo
    NPC.mono = (p, q) => { const R = { fur: ramp('#9a6a42'), face: ramp('#e07a6a'), bun: ramp('#4a7ac8'), wood: ramp('#7a4a2a') }; const X = GX, G = GY, b = q.bob, s = q.step || 0;
      p.cap(X - 3, G - 10, X - 4 - s * 3, G - 1, 2.6, R.fur); p.cap(X + 3, G - 10, X + 4 + s * 3, G - 1, 2.6, R.fur); p.ell(X, G - 16 + b, 7, 8, R.fur); p.line(X - 6, G - 14 + b, X - 13, G - 22 + b, R.fur[2], 2);
      p.line(X - 4, G - 26 + b, X + 6, G - 14 + b, R.wood[2]); p.ell(X - 5, G - 28 + b, 4, 3.6, R.bun);
      const hx = X + 2, hy = G - 27 + b; p.ell(hx, hy, 6, 5.6, R.fur); p.ell(hx + 2, hy + 1, 4, 3.6, R.face); p.ell(hx - 6, hy - 1, 2, 2, R.face); eyes(p, hx + 1, hy - 1, q.face, 3); };
    // tortuga de Urashima: caparazón grande, barba, mirada antigua
    NPC.tortuga = (p, q) => { const R = { shell: ramp('#5a7a4a'), rim: ramp('#c8a85a'), skin: ramp('#8ab89a'), wht: ramp('#eeeae0') }; const X = GX, G = GY, b = q.bob;
      p.ell(X - 8, G - 3, 4, 3, R.skin); p.ell(X + 8, G - 3, 4, 3, R.skin); p.ell(X - 1, G - 10 + b, 14, 9, R.shell); p.ell(X - 1, G - 4 + b, 14, 3, R.rim);
      [[-6, -12], [1, -15], [5, -9], [-3, -7]].forEach(([dx, dy]) => p.ell(X + dx, G + dy + b, 2.6, 2, R.shell[4], { flat: 1 }));
      const hx = X + 15, hy = G - 12 + b; p.cap(X + 9, G - 8 + b, hx, hy, 3.6, R.skin); p.ell(hx + 1, hy, 4.6, 4, R.skin); eyes(p, hx + 2, hy - 1, q.face, 3); p.poly([[hx, hy + 3], [hx + 4, hy + 3], [hx + 1, hy + 10]], R.wht); };
    // El Silencio: una noche con dientes (masa de tinta con ojos blancos y borde violeta)
    NPC.silencio = (p, q) => { const R = { ink: ramp('#1a1426'), vio: ramp('#6a3aa8'), wht: ramp('#f4f0ff') }; const X = GX, G = GY - 6, b = q.bob;
      p.ell(X, G - 26 + b, 22, 24, R.ink); for (let i = 0; i < 7; i++) p.poly([[X - 22 + i * 7, G - 6 + b], [X - 18 + i * 7, G + 4 + (i % 2) * 3], [X - 15 + i * 7, G - 6 + b]], R.ink);
      p.ell(X - 15, G - 44 + b, 7, 9, R.ink); p.ell(X + 15, G - 46 + b, 7, 9, R.ink); p.ell(X, G - 30 + b, 15, 8, R.vio[0], { flat: 1 });
      for (let i = 0; i < 6; i++) { p.poly([[X - 12 + i * 4.4, G - 34 + b], [X - 9.8 + i * 4.4, G - 28 + b], [X - 7.6 + i * 4.4, G - 34 + b]], R.wht); p.poly([[X - 10 + i * 4, G - 23 + b], [X - 8 + i * 4, G - 29 + b], [X - 6 + i * 4, G - 23 + b]], R.wht); }
      const ey = q.face === 1 ? 1 : 0; p.ell(X - 8, G - 40 + b + ey, 3.2, 2 - ey, R.wht, { flat: 1 }); p.ell(X + 8, G - 40 + b + ey, 3.2, 2 - ey, R.wht, { flat: 1 });
      p.outline([120, 60, 200], .2); };
    for (const k in NPC) if (k !== '_ok') C['esc_' + k] = NPC[k];
  };

  // ------------------------------------------------------------------ sprites: K.rpgPx.C de otros hilos > personajes propios > retrato pixelado
  const SPRC = {};
  const greyOf = (cv, stone) => { if (cv._g && cv._g[stone ? 1 : 0]) return cv._g[stone ? 1 : 0]; const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d'); g.drawImage(cv, 0, 0); const im = g.getImageData(0, 0, c.width, c.height), d = im.data;
    for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const l = d[i] * .3 + d[i + 1] * .55 + d[i + 2] * .15; if (stone) { const n = ((i >> 2) % 7 === 0 ? -14 : 0); d[i] = clamp(l * .7 + 52 + n, 0, 255); d[i + 1] = clamp(l * .7 + 50 + n, 0, 255); d[i + 2] = clamp(l * .7 + 56 + n, 0, 255); } else { const v = l * .62 + 40; d[i] = v; d[i + 1] = v; d[i + 2] = v + 8; } }
    g.putImageData(im, 0, 0); (cv._g || (cv._g = []))[stone ? 1 : 0] = c; return c; };
  const pixelize = (img, th) => { const ar = img.naturalWidth / img.naturalHeight, h = th, w = Math.max(8, Math.round(h * ar)); const c = document.createElement('canvas'); c.width = w + 2; c.height = h + 2; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, 1, 1, w, h);
    const im = g.getImageData(0, 0, c.width, c.height), d = im.data; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 110) { d[i + 3] = 0; continue; } d[i + 3] = 255; for (let k = 0; k < 3; k++) d[i + k] = Math.round(d[i + k] / 24) * 24; }
    const src = new Uint8ClampedArray(d); const W2 = c.width; for (let y = 0; y < c.height; y++) for (let x = 0; x < W2; x++) { const i = (y * W2 + x) * 4; if (src[i + 3]) continue; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W2 || yy >= c.height) continue; const j = (yy * W2 + xx) * 4; if (src[j + 3]) { d[i] = src[j] * .3; d[i + 1] = src[j + 1] * .25; d[i + 2] = src[j + 2] * .35 + 10; d[i + 3] = 255; break; } } }
    g.putImageData(im, 0, 0); return c; };
  const BIG = { olvidra: 1.5, enredo: 1.5, ruidon: 1.6, mudoni: 1.4, silencio: 2, reybrote: 1.5, zumbido: 1.4, ryu: 1.3, fenix: 1.2, padre: 1.05, tortuga: 1.1 };
  const spr = (id) => { if (SPRC[id]) return SPRC[id]; const P = PX(); regNPC(); let key = null;
    if (P.C && P.C[id] && P.sprite) key = id; else if (P.C && P.C['esc_' + id]) key = 'esc_' + id;
    if (key) { try { const s = P.sprite(key); return (SPRC[id] = { px: s, gx: s.meta?.gx ?? P.GX, gy: s.meta?.gy ?? P.GY, sc: 1 }); } catch (e) { } }
    // respaldo: retrato 3D de la Fiesta pixelado
    const W = (D() && D().WHO[id]) || {}; const o = { img: null, sc: 1, fb: 1 }; SPRC[id] = o; const im = new Image(); im.onload = () => { o.img = pixelize(im, Math.round(52 * (BIG[id] || 1))); }; const pj = W.pj || 'tanuki'; im.src = K.games?.FZK?.pjCut?.(pj) || 'img/fiesta/pj-cut/' + (pj === 'kodama' ? 'kodama-v2' : pj) + '.webp'; return o; };
  const EMO_ANIM = { happy: 'win', wow: 'win', sad: 'hurt', cry: 'hurt', shock: 'hurt', angry: 'wind', focus: 'idle' };
  // retrato para el cuadro de diálogo (cabeza recortada del cuadro idle)
  const PORT = {};
  const portrait = (id) => { if (PORT[id]) return PORT[id]; const s = spr(id); let cv = null; let top; if (s.px) cv = s.px.idle[0].cv; else if (s.img) cv = s.img; if (!cv) return null;
    const g0 = cv.getContext('2d'), d = g0.getImageData(0, 0, cv.width, cv.height).data; top = cv.height; let l = cv.width, r = 0; for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3]) { if (y < top) top = y; if (x < l) l = x; if (x > r) r = x; }
    let hl = cv.width, hr = 0; for (let y = top; y < Math.min(cv.height, top + 12); y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3]) { if (x < hl) hl = x; if (x > hr) hr = x; }
    const sz = Math.max(24, Math.min(34, Math.round((r - l) * .75))); const cx = Math.round((hl + hr) / 2); if (id === 'silencio') top += 6; const c = document.createElement('canvas'); c.width = sz; c.height = sz; c.getContext('2d').drawImage(cv, cx - sz / 2, top - 2, sz, sz, 0, 0, sz, sz); return (PORT[id] = c); };

  // ------------------------------------------------------------------ caras premium (pedido de Mario 2026-12-20): retrato 3D con la expresión de la escena
  // img/rpg/caras/<id>-<emo>.webp. Si falta la expresión se usa neutral; si falta el personaje, el retrato pixel de siempre.
  const CARAS = (() => { const all = ['neutral', 'happy', 'sad', 'cry', 'angry', 'shock', 'focus', 'wow'], o = {};
    'kaito zumian ino tengu kappa kitsune geisha neko raijin ryu kodama komaa komaun fenix'.split(' ').forEach(h => o[h] = all);
    Object.assign(o, { monje: ['neutral', 'happy', 'sad', 'cry'], grulla: ['neutral', 'happy', 'sad'], hozan: ['neutral', 'happy', 'sad'], padre: ['neutral', 'happy', 'angry', 'sad'], ume: ['neutral', 'happy', 'sad'],
      ren: ['neutral', 'happy', 'sad', 'cry', 'angry', 'shock'], mugon: ['neutral', 'angry'], koji: ['neutral', 'happy'], mono: ['neutral', 'happy'], tortuga: ['neutral', 'happy'], voz: ['neutral'], silencio: ['neutral', 'angry'] });
    'mudoni olvidra'.split(' ').forEach(v => o[v] = ['neutral', 'angry']); 'enredo ruidon reybrote zumbido'.split(' ').forEach(v => o[v] = ['neutral']);
    'haru sabu gen akane okami momo daichi otohime jokei yuki mori fumiko'.split(' ').forEach(v => o[v] = ['neutral', 'happy']);
    return o; })();
  const CARA_ALIAS = { tetsu: 'padre', kame: 'tortuga', samurai: 'kaito', inoshishi: 'ino' };
  // expresiones parecidas cuando un personaje no tiene la pedida
  const EMO_NEAR = { wow: ['happy', 'shock'], cry: ['sad'], shock: ['wow', 'sad'], focus: ['angry'], angry: ['focus'], sad: ['cry'], happy: ['wow'] };
  const caraUrl = (id, emo) => { id = CARA_ALIAS[id] || id; const l = CARAS[id]; if (!l || localStorage.kRpgCaras === '0') return null; let e = emo && l.includes(emo) ? emo : null;
    if (!e && emo) e = (EMO_NEAR[emo] || []).find(x => l.includes(x)); return 'img/rpg/caras/' + id + '-' + (e || 'neutral') + '.webp'; };
  const CIMG = {};
  const caraImg = (url) => { if (!url) return null; if (!CIMG[url]) { const im = new Image(); im.decoding = 'async'; im.src = url; CIMG[url] = im; } return CIMG[url]; };
  const preCaras = (steps) => { const walk = (a) => { if (!Array.isArray(a)) return; if (a[0] === 'say' && typeof a[1] === 'string') caraImg(caraUrl(a[1], a[3])); else a.forEach(walk); }; try { walk(steps); } catch (e) { } };
  K.rpgCaras = { url: caraUrl, img: caraImg, has: (id) => !!CARAS[CARA_ALIAS[id] || id] };

  // ------------------------------------------------------------------ fondos pixel por lugar
  const SKY = {
    noche: ['#0a0920', '#121034', '#1c1846', '#2a2254', '#3a2e62', '#4a3a6a'], dia: ['#4f96dc', '#64a8e6', '#7cbaee', '#9accf2', '#bcdff6', '#dcefff'],
    tarde: ['#1e1846', '#33205a', '#552a6c', '#7e3874', '#ad4a70', '#d8646a', '#f08a5e', '#ffb35e', '#ffd889'], alba: ['#232456', '#3a3a72', '#6a5a8e', '#a8789a', '#e09a9a', '#f6c2a2', '#ffe2b8'],
    tormenta: ['#14141e', '#1e1e2c', '#2a2a3a', '#363648', '#444458', '#525266'], mar: ['#3ab0d8', '#1e8ac0', '#126aa0', '#0a4a80', '#063060', '#041c40'], blanco: ['#f6f0e4', '#f6f0e4']
  };
  const drawSky = (p, W, hz, pal) => { const S = pal.map(HX); for (let y = 0; y < p.h; y++) { const t = clamp(y / hz, 0, 1) * (S.length - 1); const i0 = Math.floor(t), fr = t - i0; for (let x = 0; x < W; x++) p.set(x, y, fr > bay(x, y) ? S[Math.min(S.length - 1, i0 + 1)] : S[i0]); } };
  const halo = (p, x, y, r, col, k) => { const c = HX(col); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j) / r; if (d > 1) continue; const a = (1 - d) * k; if (a < bay(x + i, y + j)) continue; const X = Math.floor(x + i), Y = Math.floor(y + j); if (X < 0 || Y < 0 || X >= p.w || Y >= p.h) continue; const q = (Y * p.w + X) * 4; const cur = [p.d[q], p.d[q + 1], p.d[q + 2]]; p.set(X, Y, mix(cur, c, .45)); } };
  const ridge = (p, W, base, amp, col, seed, fr = 1) => { const r = sr(seed), ph = [r() * 6, r() * 6, r() * 6]; const C0 = HX(col), C1 = mix(C0, [255, 240, 220], .12); for (let x = 0; x < W; x++) { const h = base - amp * (.55 * Math.sin(x * .011 * fr + ph[0]) + .3 * Math.sin(x * .029 * fr + ph[1]) + .15 * Math.sin(x * .071 * fr + ph[2])); for (let y = Math.floor(h); y < p.h; y++) p.set(x, y, y < h + 2 ? C1 : C0); } };
  const fuji = (p, cx, base, w, h, col, snow) => { const C = HX(col), S = HX(snow || '#f4f2fa'); for (let y = Math.floor(base - h); y < base; y++) { const t = (y - (base - h)) / h, hw = w * (.06 + t * .94) / 2; for (let x = Math.floor(cx - hw); x <= cx + hw; x++) { const sn = t < .32 + .05 * Math.sin(x * .7) && (t < .2 || (x * 7 + y * 3) % 5); p.set(x, y, sn ? (x > cx + hw * .2 ? mix(S, C, .25) : S) : (x > cx ? mix(C, [10, 8, 30], .25) : C)); } } };
  const cedar = (p, x, base, h, col, r) => { const C = P2(col); p.rr(x - 1.5, base - h * .3, 3, h * .3, 1, P2('#4a2e26'), { flat: 1 }); for (let i = 0; i < 6; i++) { const y = base - h * .25 - i * h * .13, hw = (6 - i) * h * .035 + 2; p.poly([[x - hw, y], [x + hw, y], [x + (r ? r() - .5 : 0), y - h * .24]], C); } };
  const P2 = (h) => { const c = HX(h); return [mix(c, [20, 12, 40], .55), mix(c, [20, 12, 40], .3), mix(c, [20, 12, 40], .1), c, mix(c, [255, 240, 200], .3)]; };
  const torii = (p, x, base, h, w, col) => { const R = P2(col || '#d8342a'), B = P2('#26202a'); p.rr(x - w / 2, base - h, 3, h, 1, R); p.rr(x + w / 2 - 3, base - h, 3, h, 1, R); p.rr(x - w / 2 - 3, base - h * .78, w + 6, 2.5, 1, R); p.poly([[x - w / 2 - 6, base - h - 1], [x + w / 2 + 6, base - h - 1], [x + w / 2 + 3, base - h + 3], [x - w / 2 - 3, base - h + 3]], B); p.rr(x - w / 2 - 4, base - h + 3, w + 8, 2.5, 1, R); };
  const house = (p, x, base, w, h, o = {}) => { const Wl = P2(o.wall || '#cbb89a'), Rf = P2(o.roof || '#3a3448'), Wd = P2('#5a3a2a'); p.rr(x, base - h, w, h, 1, Wl); for (let i = x + 3; i < x + w - 3; i += 6) p.line(i, base - h + 1, i, base - 1, Wd[1]);
    if (o.lit) for (let i = x + 4; i < x + w - 6; i += 9) { p.rr(i, base - h * .7, 5, h * .35, 0, P2(o.lit), { flat: 1 }); p.line(i + 2, base - h * .7, i + 2, base - h * .35, Wd[2]); }
    p.poly([[x - 5, base - h], [x + w + 5, base - h], [x + w - 3, base - h - h * .5], [x + 3, base - h - h * .5]], Rf); p.line(x - 5, base - h, x + w + 5, base - h, Rf[4]); };
  const lantern = (p, x, y, col, glow) => { if (glow) halo(p, x, y, 9, col, .7); p.ell(x, y, 2.6, 3.4, P2(col)); p.set(x, y - 4, [30, 20, 20]); p.set(x, y + 4, [30, 20, 20]); };
  const string = (p, x0, x1, y, sag, col) => { for (let x = x0; x <= x1; x++) { const t = (x - x0) / (x1 - x0); p.set(x, y + Math.sin(t * Math.PI) * sag, [40, 30, 40]); } for (let x = x0 + 6; x < x1; x += 11) { const t = (x - x0) / (x1 - x0); lantern(p, x, y + Math.sin(t * Math.PI) * sag + 5, col[(x >> 3) % col.length], 1); } };
  const pagoda = (p, x, base, h, col) => { const R = P2(col || '#3a2a3a'), Wl = P2('#a83a2a'); for (let i = 0; i < 5; i++) { const y = base - i * h / 5.5, w = 22 - i * 3; p.rr(x - w / 2 + 3, y - h / 7, w - 6, h / 7, 0, Wl); p.poly([[x - w / 2 - 4, y - h / 7], [x + w / 2 + 4, y - h / 7], [x + w / 2 - 2, y - h / 5], [x - w / 2 + 2, y - h / 5]], R); } p.line(x, base - h - 2, x, base - h * 1.25, P2('#d8b04a')[3]); };
  const jizo = (p, x, base, snow) => { const S = P2('#8a8a96'), Rd = P2('#d8342a'); p.ell(x, base - 5, 3.6, 5, S); p.ell(x, base - 11, 2.8, 2.8, S); p.poly([[x - 3, base - 8], [x + 3, base - 8], [x, base - 4]], Rd); p.ell(x, base - 13.5, 3, 1.6, Rd); if (snow) p.ell(x, base - 14.6, 3, 1, P2('#ffffff')[3], { flat: 1 }); };
  const water = (p, W, y0, y1, col, quiet) => { const C = P2(col); for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) { const t = (y - y0) / (y1 - y0); p.set(x, y, t * 2.4 + (quiet ? 0 : Math.sin(x * .3 + y) * .3) > bay(x, y) * 3 ? C[2] : C[3]); }
    const r = sr(11); for (let i = 0; i < W / 4; i++) { const x = r() * W, y = y0 + 2 + r() * (y1 - y0 - 3); p.line(x, y, x + 2 + r() * (quiet ? 2 : 7), y, C[4]); } };
  const clouds = (p, W, y, col, n, seed) => { const r = sr(seed), C = P2(col); for (let i = 0; i < n; i++) { const x = r() * W, s = 6 + r() * 10; p.ell(x, y + r() * 14, s * 1.6, s * .6, C); p.ell(x + s, y + r() * 10 - 3, s, s * .7, C); } };
  const ground = (p, W, gy, col, H) => { const C = P2(col); for (let y = gy; y < H; y++) for (let x = 0; x < W; x++) { const t = (y - gy) / (H - gy); p.set(x, y, y === gy ? C[4] : t * 3 > bay(x * 3, y) * 3 + .4 ? C[1] : ((x * 13 + y * 7) % 23 === 0 ? C[3] : C[2])); } };

  const BGF = {
    templo: (p, W, H, gy, o) => { drawSky(p, W, gy, SKY[o.t] || SKY.noche); if (o.t !== 'dia') stars(p, W, gy * .6, 5); fuji(p, W * .7, gy - 18, W * .9, gy * .55, '#3a3a6a'); ridge(p, W, gy - 10, 8, '#22203e', 3);
      // templo de la ladera: veranda, shoji encendidos y brasero
      const x0 = Math.round(W * .52), w = Math.round(W * .44); house(p, x0, gy + 2, w, 34, { wall: '#7a5a3a', roof: '#2a2434', lit: '#ffcf7a' }); 
      ground(p, W, gy, '#e6e2ee', H); p.rr(W * .46, gy - 6, 8, 6, 1, P2('#3a3030')); halo(p, W * .46 + 4, gy - 8, 10, '#ff8a3a', .8); p.ell(W * .46 + 4, gy - 8, 3, 2, HX('#ffd07a'), { flat: 1 }); },
    hoshimura: (p, W, H, gy, o) => { drawSky(p, W, gy, SKY[o.t] || SKY.noche); stars(p, W, gy * .5, 2); ridge(p, W, gy - 36, 12, '#2a2450', 1); ridge(p, W, gy - 22, 8, '#1e1a3a', 2);
      for (let i = 0; i < 6; i++) house(p, i * W / 5 - 10, gy - 8, W / 6, 18 + (i % 2) * 6, { wall: o.t === 'alba' ? '#d8c8a8' : '#8a7a6a', roof: '#2a2438', lit: o.t === 'alba' ? null : '#ffc070' });
      // puente arqueado rojo sobre el río
      water(p, W, gy - 8, gy + 4, '#2a3a6a'); const bx = W * .5; for (let x = -W * .3; x <= W * .3; x++) { const y = gy - 10 - Math.cos(x / (W * .3) * Math.PI / 2) * 10; p.line(bx + x, y, bx + x, y + 3, P2('#8a2a26')[2]); p.set(bx + x, y, P2('#e04a3a')[4]); p.set(bx + x, y - 5, P2('#c8342a')[3]); if ((x | 0) % 8 === 0) { p.line(bx + x, y - 6, bx + x, y, P2('#c8342a')[2]); p.set(bx + x, y - 7, P2('#e6b444')[4]); } }
      if (o.faroles) { string(p, 0, W * .45, 10, 12, ['#ff6a3a', '#ffb03a', '#ff4a5a']); string(p, W * .5, W, 14, 10, ['#ffb03a', '#ff6a3a']); }
      ground(p, W, gy + 4, '#5a4a52', H); },
    bosque: (p, W, H, gy, o) => { const PB = PX(); drawSky(p, W, gy, SKY[o.t] || SKY.tarde); ridge(p, W, gy - 30, 10, '#4a3a6a', 4); const r = sr(21); for (let i = 0; i < W / 9; i++) cedar(p, r() * W, gy - 6, 40 + r() * 20, '#24402e', r); for (let i = 0; i < W / 14; i++) cedar(p, r() * W, gy + 2, 56 + r() * 26, '#1e3424', r); ground(p, W, gy, '#3e4a2a', H); void PB; },
    kurama: (p, W, H, gy, o) => { drawSky(p, W, gy, SKY[o.t] || SKY.dia); ridge(p, W, gy - 44, 20, '#6a7aa0', 5); ridge(p, W, gy - 26, 14, '#3a4a6a', 6); const r = sr(31); for (let i = 0; i < W / 12; i++) cedar(p, r() * W, gy - 4, 50 + r() * 30, '#2a3e36', r);
      torii(p, W * .72, gy, 40, 34, '#d8342a'); for (let i = 0; i < 6; i++) p.rr(W * .62 + i * 3, gy - 2 - i * 3, W * .2, 3, 0, P2('#8a8a96')); ground(p, W, gy, '#4a5a4a', H); },
    rio: (p, W, H, gy, o) => { drawSky(p, W, gy, SKY[o.t] || SKY.dia); ridge(p, W, gy - 30, 12, '#5a7aa0', 7); ridge(p, W, gy - 18, 8, '#3a5a5a', 8); const r = sr(41); for (let i = 0; i < 4; i++) { const x = r() * W; p.cap(x, gy - 10, x + 4, gy - 40, 2, P2('#4a3a2a')); for (let k = 0; k < 9; k++) p.line(x + 4 + k * 2 - 8, gy - 38, x + k * 3 - 10, gy - 14 + r() * 8, P2('#5aa05a')[2 + (k % 2)]); }
      water(p, W, gy - 6, gy + 10, '#3a8ac8', o.quieto); for (let i = 0; i < W / 6; i++) { const x = r() * W; p.line(x, gy - 6, x + (r() - .5) * 3, gy - 14 - r() * 6, P2('#6a8a3a')[3]); } ground(p, W, gy + 10, '#6a6a4a', H); },
    inari: (p, W, H, gy, o) => { drawSky(p, W, gy, SKY[o.t] || SKY.tarde); ridge(p, W, gy - 24, 10, '#3a2a4a', 9); for (let i = 9; i >= 0; i--) { const s = .35 + i * .08; torii(p, W * .5 + (i - 5) * 3, gy - 2 + i, 26 + i * 8 * s, 20 + i * 7 * s, mix(HX('#d8342a'), [40, 20, 50], (9 - i) / 14).map(v => v.toString(16).padStart(2, '0')).reduce((a, b) => a + b, '#')); }
      ground(p, W, gy, '#6a5a4a', H); for (let i = 0; i < W / 26; i++) { const x = 6 + i * 26; p.rr(x, gy - 9, 5, 9, 1, P2('#9a9aa6')); p.ell(x + 2.5, gy - 11, 4, 2, P2('#5a5a66')); } },
    gion: (p, W, H, gy, o) => { drawSky(p, W, gy, SKY[o.t] || SKY.noche); stars(p, W, gy * .5, 6); if (o.luna) { p.ell(W * .8, gy * .3, 10, 10, HX('#fff4d8'), { flat: 1 }); halo(p, W * .8, gy * .3, 22, '#fff4d8', .4); } pagoda(p, W * .7, gy - 14, 70, '#2a2234');
      for (let i = 0; i < 7; i++) house(p, i * W / 6 - 12, gy, W / 6.4, 30 + (i % 3) * 4, { wall: '#5a3a2a', roof: '#22202e', lit: '#ffd08a' }); for (let i = 0; i < 7; i++) lantern(p, i * W / 6 + 8, gy - 20, '#ffcf8a', o.faroles); ground(p, W, gy, '#4a4048', H); },
    asakusa: (p, W, H, gy, o) => { drawSky(p, W, gy, SKY[o.t] || SKY.tormenta); clouds(p, W, 6, '#3a3a4e', 9, 3); pagoda(p, W * .82, gy - 6, 74, '#2a2232');
      // Kaminarimon: puerta roja con farol gigante
      const x = W * .5, w = 74; p.rr(x - w / 2, gy - 46, 8, 46, 1, P2('#b8302a')); p.rr(x + w / 2 - 8, gy - 46, 8, 46, 1, P2('#b8302a')); p.poly([[x - w / 2 - 12, gy - 46], [x + w / 2 + 12, gy - 46], [x + w / 2, gy - 60], [x - w / 2, gy - 60]], P2('#2a2a3a')); p.rr(x - w / 2, gy - 50, w, 5, 0, P2('#b8302a'));
      p.ell(x, gy - 30, 13, 15, P2('#d8342a')); p.rr(x - 13, gy - 45, 26, 3, 1, P2('#2a2a2a')); p.rr(x - 13, gy - 16, 26, 3, 1, P2('#2a2a2a')); p.line(x - 4, gy - 34, x + 4, gy - 34, [30, 20, 20], 2); p.line(x, gy - 38, x, gy - 24, [30, 20, 20], 2); halo(p, x, gy - 30, 20, '#ff6a3a', .25);
      ground(p, W, gy, '#4a4048', H); },
    costa: (p, W, H, gy, o) => { drawSky(p, W, gy - 20, SKY[o.t] || SKY.noche); stars(p, W, gy * .5, 8); p.ell(W * .25, gy * .32, 8, 8, HX('#fff4d8'), { flat: 1 }); water(p, W, gy - 20, gy, '#1e3a6a'); for (let y = gy - 18; y < gy; y += 3) p.line(W * .25 - 4, y, W * .25 + 4, y, HX('#fff4d8'));
      const r = sr(51); for (let i = 0; i < 5; i++) p.ell(r() * W, gy - 2, 10 + r() * 10, 6, P2('#3a3442')); ground(p, W, gy, '#7a6a5a', H); },
    ryugu: (p, W, H, gy, o) => { drawSky(p, W, gy, SKY.mar); for (let i = 0; i < 6; i++) { const x = W * (.1 + i * .17); for (let y = 0; y < gy; y++) if ((x + y * .4 + i) % 1 >= 0 && ((y + i * 7) % 3)) { if (bay(x + y * .4, y) < .25 * (1 - y / gy)) p.set(x + y * .4, y, HX('#9ae0ff')); } }
      // palacio
      const x = W * .62; p.rr(x - 40, gy - 40, 80, 40, 2, P2('#d84a3a')); p.poly([[x - 50, gy - 40], [x + 50, gy - 40], [x + 36, gy - 56], [x - 36, gy - 56]], P2('#2a6a7a')); p.rr(x - 16, gy - 68, 32, 14, 1, P2('#d84a3a')); p.poly([[x - 24, gy - 68], [x + 24, gy - 68], [x + 14, gy - 78], [x - 14, gy - 78]], P2('#2a6a7a')); for (let i = -3; i <= 3; i++) lantern(p, x + i * 11, gy - 30, '#ffe08a', 1);
      const r = sr(61); for (let i = 0; i < W / 10; i++) { const cx = r() * W, h = 6 + r() * 16; for (let k = 0; k < 3; k++) p.cap(cx, gy, cx + (k - 1) * 5, gy - h + k * 2, 1.6, P2(['#ff7a9a', '#ffa05a', '#c86aff'][i % 3])); } ground(p, W, gy, '#c8b88a', H); },
    zojoji: (p, W, H, gy, o) => { drawSky(p, W, gy, SKY[o.t] || SKY.dia); fuji(p, W * .2, gy - 24, W * .5, gy * .4, '#6a7aa0'); const x = W * .66; house(p, x - 50, gy - 6, 100, 30, { wall: '#c8342a', roof: '#3a3442' }); p.poly([[x - 64, gy - 36], [x + 64, gy - 36], [x + 40, gy - 62], [x - 40, gy - 62]], P2('#3a3442'));
      if (o.nieve) { p.poly([[x - 60, gy - 38], [x + 60, gy - 38], [x + 40, gy - 58], [x - 40, gy - 58]], P2('#f0f0fa')); } ground(p, W, gy, o.nieve ? '#e8e8f4' : '#8a8a7a', H); for (let r2 = 0; r2 < 2; r2++) for (let i = 0; i < W / 9; i++) jizo(p, 4 + i * 9 + r2 * 4, gy - 1 + r2 * 6, o.nieve); },
    aokigahara: (p, W, H, gy, o) => { drawSky(p, W, gy, SKY[o.t] || SKY.dia); const r = sr(71); for (let i = 0; i < W / 7; i++) { const x = r() * W, w = 3 + r() * 4; p.rr(x, 0, w, gy, 1, P2(['#2a3a2a', '#34462e', '#1e2a22'][i % 3])); }
      for (let i = 0; i < W / 4; i++) { const x = r() * W; p.cap(x, gy, x + (r() - .5) * 20, gy - 4 - r() * 6, 1.4, P2('#4a3a2a')); } for (let i = 0; i < W / 8; i++) p.ell(r() * W, gy - 2, 5 + r() * 6, 2, P2('#4a7a3a')); ground(p, W, gy, '#3a4a2e', H); },
    fuji: (p, W, H, gy, o) => { drawSky(p, W, gy, SKY[o.t] || SKY.tarde); stars(p, W, gy * .4, 9); fuji(p, W * .55, gy + 4, W * 1.3, gy * .92, '#4a4a7a'); ridge(p, W, gy - 6, 6, '#e0e0ee', 12); ground(p, W, gy, '#d8d8e8', H); },
    cima: (p, W, H, gy, o) => { drawSky(p, W, gy, SKY[o.t] || SKY.noche); stars(p, W, gy * .8, 13); clouds(p, W, gy - 20, '#3a3460', 12, 5); for (let x = 0; x < W; x++) { const h = gy - 6 - Math.abs(Math.sin(x * .05)) * 5; for (let y = Math.floor(h); y < gy; y++) p.set(x, y, P2('#5a5a7a')[2]); } ground(p, W, gy, '#cfd0e2', H); },
    cielo: (p, W, H, gy, o) => { drawSky(p, W, H, SKY.noche); stars(p, W, H, 14); p.ell(W * .7, H * .18, 9, 9, HX('#fff4d8'), { flat: 1 }); fuji(p, W * .3, H + 10, W * .7, H * .35, '#2a2a4a'); clouds(p, W, gy - 6, '#8a6ac8', 16, 8); clouds(p, W, gy + 4, '#b08ae0', 12, 9); },
    estrellas: (p, W, H, gy, o) => { drawSky(p, W, H, ['#05040e', '#0c0a22', '#16123a']); stars(p, W, H, 15); const r = sr(81); for (let i = 0; i < 8; i++) { const y = gy - i * 14, x = W * .2 + i * W * .08; p.line(x, y, x + 30, y - 6, HX('#ffe8a0')); halo(p, x + 15, y - 3, 8, '#ffe8a0', .3); }
      for (let i = 0; i < 7; i++) { const x = r() * W, y = r() * gy * .7; p.line(x, y, x + 10 + r() * 20, y + (r() - .5) * 20, HX('#6a6aa0')); } for (let x = 0; x < W; x++) p.set(x, gy, HX('#ffe8a0')); },
    jardin: (p, W, H, gy, o) => { drawSky(p, W, gy, SKY[o.t] || SKY.tarde); ridge(p, W, gy - 20, 8, '#6a4a6a', 2); const x = W * .65; p.cap(x, gy, x + 2, gy - 30, 3, P2('#5a3a2a')); p.ell(x, gy - 40, 24, 16, P2('#3a6a3a')); const r = sr(91); for (let i = 0; i < 16; i++) p.ell(x - 20 + r() * 40, gy - 50 + r() * 22, 1.6, 1.6, P2('#ffa03a')); ground(p, W, gy, '#6a7a4a', H); }
  };
  const stars = (p, W, h, seed) => { const r = sr(seed || 1); for (let i = 0; i < W * h / 260; i++) { const x = r() * W, y = r() * h; p.set(x, y, mix(HX('#fff6d8'), [30, 20, 60], r() * .6)); } };
  const TINT = { noche: 'rgba(30,30,90,.28)', tarde: 'rgba(255,120,60,.12)', alba: 'rgba(255,150,170,.12)', tormenta: 'rgba(20,20,40,.35)' };
  const makeBG = (place, o, W, H, gy) => { const P = PX(); const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    if (!BGF[place] && P.BG && typeof P.BG[place] === 'function') { try { const L = P.BG[place](W, H, gy, o); if (L && L.length) { L.forEach(l => g.drawImage(l.c, Math.round((W - l.c.width) / 2), 0)); if (TINT[o.t]) { g.fillStyle = TINT[o.t]; g.fillRect(0, 0, W, H); } return c; } } catch (e) { } }
    const p = new P.Px(W, H); (BGF[place] || BGF.bosque)(p, W, H, gy, o || {}); g.putImageData(new ImageData(p.d, W, H), 0, 0); return c; };

  // ------------------------------------------------------------------ escenario
  let S = null; // estado de la escena abierta
  const open = (opts) => { style(); if (S) return S; const root = document.createElement('div'); root.className = 'ce-root'; document.body.appendChild(root); const cv = document.createElement('canvas'); cv.className = 'ce-cv'; root.appendChild(cv); const ui = document.createElement('div'); ui.className = 'ce-ui'; root.appendChild(ui);
    ui.innerHTML = `<div class="ce-box"><div class="ce-pf"><img alt=""></div><canvas class="ce-face" width="30" height="30"></canvas><div class="ce-txt"><div class="ce-name"></div><div class="ce-line"></div></div><i class="ce-next"></i></div><button class="ce-skip"><em>${K.rpgOn ? 'Y' : '+'}</em>Saltar</button>`;
    S = { root, cv, g: cv.getContext('2d'), ui, box: ui.querySelector('.ce-box'), face: ui.querySelector('.ce-face'), pf: ui.querySelector('.ce-pf'), pfi: ui.querySelector('.ce-pf img'), nm: ui.querySelector('.ce-name'), ln: ui.querySelector('.ce-line'), cast: {}, parts: [], fx: [], bg: null, place: null, bgo: {}, opts, skipping: false, adv: null, t0: performance.now(), shake: 0, flash: 0, grey: 0, closed: false, pads: {} };
    const fit = () => { const sw = innerWidth, sh = innerHeight; const portrait = sh > sw * 1.1; const SC = Math.max(2, Math.round(Math.min(sw, sh) / (portrait ? 190 : 240))); S.SC = SC; S.W = Math.ceil(sw / SC); S.H = Math.ceil(sh / SC); cv.width = S.W; cv.height = S.H; cv.style.width = S.W * SC + 'px'; cv.style.height = S.H * SC + 'px'; S.portrait = portrait; S.gy = Math.round(S.H * (portrait ? .6 : .7)); S.g.imageSmoothingEnabled = false;
      for (const c of Object.values(S.cast)) {
        c.x = sx(c.xf);
        if (c.mv) { c.mv.x0 = c.x; c.mv.x1 = sx(c.mv.destino); }
      }
      if (S.place) S.bg = makeBG(S.place, S.bgo, S.W, S.H, S.gy); };
    S.fit = fit; fit(); addEventListener('resize', fit);
    // La pausa también bloquea los botones de decisiones, vídeo y práctica.
    root.addEventListener('click', e => { if (pausada()) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    S.offPausa = K.rpgPausa?.alVolver?.(() => pollPad(true));
    const tap = (e) => { if (e.target.closest && e.target.closest('button')) return; advance(); }; root.addEventListener('pointerdown', tap);
    S.key = (e) => { if (pausada() || S.root.style.visibility === 'hidden') return; if (['Enter', ' ', 'z', 'Z', 'a', 'A'].includes(e.key)) { e.preventDefault(); advance(); } if (K.rpgOn ? e.key === 'y' || e.key === 'Y' : e.key === 'Escape' || e.key === '+') skip(); }; addEventListener('keydown', S.key);
    ui.querySelector('.ce-skip').onclick = (e) => { e.stopPropagation(); skip(); };
    loop(); return S; };
  const close = () => { if (!S) return; try { K.rpgMus && K.rpgMus.tema && K.rpgMus.tema(null); dispatchEvent(new CustomEvent('kotodama:rpg-escena', { detail: { place: null } })); } catch (e) { } S.closed = true; S.offPausa?.(); cancelAnimationFrame(S.raf); removeEventListener('resize', S.fit); removeEventListener('keydown', S.key); S.root.remove(); S = null; };
  const advance = () => { if (!S || pausada()) return; const f = S.adv; if (f) { S.adv = null; f(); } };
  const skip = () => {
    if (!S || pausada()) return;
    const video = S.ui.querySelector('.ce-vid .ce-skip');
    if (video) return video.click();
    S.skipping = true;
    SND.sel();
    advance();
  };
  const waitAdv = (ms) => new Promise(res => { if (S.skipping) return res(); if (S.opts.auto) return setTimeout(res, ms || 900); S.adv = res; });
  // En campaña, Start abre la pausa. Al volver, esperar a que se suelten los botones.
  const pollPad = (rearmar = false) => {
    if (!S || (!rearmar && (pausada() || S.root.style.visibility === 'hidden'))) return;
    try {
      for (const p of navigator.getGamepads?.() || []) {
        if (!p) continue;
        const a = p.buttons[0]?.pressed, b = p.buttons[1]?.pressed;
        const saltar = p.buttons[K.rpgOn ? 3 : 9]?.pressed;
        const antes = S.pads[p.index] || {};
        S.pads[p.index] = { a, b, saltar };
        if (rearmar) continue;
        if (a && !antes.a) { if (S.choiceKey) S.choiceKey('a'); else advance(); }
        if (b && !antes.b && S.choiceKey) S.choiceKey('b');
        if (saltar && !antes.saltar) skip();
      }
    } catch (e) { }
  };

  // posición de pantalla de un personaje
  const sx = (x) => Math.round(S.W / 2 + x * S.W * (S.portrait ? .44 : .4));
  const loop = () => { if (!S || S.closed) return; S.raf = requestAnimationFrame(loop); const now = performance.now(), t = (now - S.t0) / 1000, g = S.g, W = S.W, H = S.H; pollPad();
    const shx = S.shake > 0 ? Math.round((Math.random() - .5) * S.shake) : 0, shy = S.shake > 0 ? Math.round((Math.random() - .5) * S.shake * .6) : 0; S.shake = Math.max(0, S.shake - .35);
    g.setTransform(1, 0, 0, 1, shx, shy); g.fillStyle = '#05030a'; g.fillRect(-4, -4, W + 8, H + 8); if (S.bg) g.drawImage(S.bg, 0, 0);
    // partículas de fondo
    weather(g, t, W, H);
    // personajes (de atrás hacia adelante por y)
    const cs = Object.values(S.cast).sort((a, b) => a.z - b.z);
    if (!S.duelo) for (const c of cs) drawChar(g, c, now, t);
    for (const f of S.fx) f.draw && f.draw(g, now); S.fx = S.fx.filter(f => !f.dead);
    if (S.grey > 0) { g.globalCompositeOperation = 'saturation'; g.fillStyle = `rgba(128,128,128,${S.grey})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
    if (S.flash > 0) { g.fillStyle = `rgba(255,252,240,${S.flash})`; g.fillRect(0, 0, W, H); S.flash = Math.max(0, S.flash - .05); }
    if (S.fade != null) { g.fillStyle = `rgba(5,3,10,${S.fade})`; g.fillRect(0, 0, W, H); }
    g.setTransform(1, 0, 0, 1, 0, 0); };
  const weather = (g, t, W, H) => { const o = S.bgo || {}; const want = []; if (o.nieve) want.push('nieve'); if (o.lluvia) want.push('lluvia'); if (o.hojas) want.push('hojas'); if (o.faroles) want.push('farol'); if (S.place === 'ryugu') want.push('burbuja'); if (S.place === 'aokigahara' || (S.place === 'rio' && o.t === 'noche')) want.push('luci'); if (o.niebla) want.push('niebla'); if (o.viento) want.push('viento');
    while (S.parts.length < want.length * 40) { const k = want[S.parts.length % (want.length || 1)]; if (!k) break; S.parts.push({ k, x: Math.random() * W, y: Math.random() * H, v: .3 + Math.random(), s: Math.random() * 6 }); }
    S.parts = S.parts.filter(p => want.includes(p.k));
    for (const p of S.parts) { const k = p.k;
      if (k === 'nieve') { p.y += p.v * .35; p.x += Math.sin(t + p.s) * .2 + (o.viento ? .6 : 0); g.fillStyle = '#f6f6ff'; g.fillRect(p.x | 0, p.y | 0, p.v > .9 ? 2 : 1, p.v > .9 ? 2 : 1); }
      else if (k === 'lluvia') { p.y += 3 + p.v * 2; p.x -= .8; g.fillStyle = 'rgba(160,180,230,.7)'; g.fillRect(p.x | 0, p.y | 0, 1, 4); }
      else if (k === 'hojas') { p.y += p.v * .3; p.x += Math.sin(t * 1.5 + p.s) * .5 + .2; g.fillStyle = ['#e8783a', '#d8a03a', '#8ab84a'][(p.s | 0) % 3]; g.fillRect(p.x | 0, p.y | 0, 2, 1); g.fillRect((p.x + Math.sin(t * 3 + p.s)) | 0, (p.y + 1) | 0, 1, 1); }
      else if (k === 'farol') { if (p.y > S.gy) p.y = S.gy * Math.random(); p.y -= p.v * .08; p.x += Math.sin(t * .4 + p.s) * .05; if (p.s > 3) continue; g.fillStyle = 'rgba(255,160,80,.25)'; g.fillRect((p.x - 2) | 0, (p.y - 2) | 0, 5, 6); g.fillStyle = '#ffb35e'; g.fillRect(p.x | 0, p.y | 0, 2, 3); }
      else if (k === 'burbuja') { p.y -= p.v * .4; p.x += Math.sin(t * 2 + p.s) * .2; g.strokeStyle = 'rgba(200,240,255,.7)'; g.strokeRect(p.x | 0, p.y | 0, 2, 2); }
      else if (k === 'luci') { const a = .5 + .5 * Math.sin(t * 2 + p.s * 3); if (p.y > S.gy) p.y = S.gy * Math.random(); p.x += Math.sin(t * .7 + p.s) * .15; p.y += Math.cos(t * .5 + p.s) * .1; g.fillStyle = `rgba(200,255,140,${a})`; g.fillRect(p.x | 0, p.y | 0, 1, 1); }
      else if (k === 'niebla') { p.x += p.v * .1; if (p.s > 2) continue; g.fillStyle = 'rgba(220,220,240,.06)'; g.fillRect((p.x - 40) | 0, (S.gy - 30 + p.s * 10) | 0, 80, 8); }
      else if (k === 'viento') { p.x += 4 + p.v * 3; g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(p.x | 0, p.y | 0, 6, 1); }
      if (p.y > H + 4) { p.y = -4; p.x = Math.random() * W; } if (p.y < -6) { p.y = H; } if (p.x > W + 8) p.x = -6; if (p.x < -8) p.x = W + 6; } };

  const drawChar = (g, c, now, t) => { const s = spr(c.id); const big = BIG[c.id] || 1; let x = c.x, y = S.gy + c.dy, alpha = c.alpha == null ? 1 : c.alpha;
    if (c.mv) { const k = clamp((now - c.mv.t0) / c.mv.ms, 0, 1); const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; x = c.mv.x0 + (c.mv.x1 - c.mv.x0) * e; c.x = x; if (k >= 1) { c.x = c.mv.x1; c.mv = null; c.walk = 0; } }
    let jx = 0, jy = 0, sq = 1; if (c.act) { const k = (now - c.act.t0) / c.act.ms; if (k >= 1) c.act = null; else { const a = c.act.k; if (a === 'jump') jy = -Math.sin(k * Math.PI) * 10; else if (a === 'shake') jx = Math.round(Math.sin(k * 40) * 2); else if (a === 'bow') sq = 1 - Math.sin(k * Math.PI) * .12; } }
    if (c.float) jy += Math.round(Math.sin(t * 2 + c.ph) * 2) - 6; if (c.ko) { alpha *= .9; }
    let img = null; if (s.px) { const an = c.mv ? 'run' : (c.pose || 'idle'); const fr = s.px[an] || s.px.idle; const f = fr[Math.floor(t * (an === 'run' ? 10 : 3) + c.ph) % fr.length]; img = f.cv; } else if (s.img) { img = s.img; if (!c.mv) jy += (Math.floor(t * 1.5 + c.ph) % 2); else jy -= Math.abs(Math.sin(t * 12)) * 2; }
    if (!img) return; if (c.grey) img = greyOf(img, c.grey === 2); const gx = s.px ? s.gx : img.width / 2, gyy = s.px ? s.gy : img.height - 1; // Los jefes ya tienen cuadros propios de hasta más de 100 px.
    const sc = s.px?.meta ? Math.min(1, S.gy * .89 / gyy, S.W * .46 / img.width) : big;
    // sombra
    g.fillStyle = 'rgba(10,5,20,.35)'; g.fillRect(Math.round(x - 10 * sc), Math.round(S.gy + c.dy), Math.round(20 * sc), 2);
    g.save(); g.globalAlpha = alpha; g.translate(Math.round(x + jx), Math.round(y + jy)); if (c.dir < 0) g.scale(-1, 1); if (c.ko) g.rotate(-1.3); g.scale(sc, sc * sq); g.drawImage(img, -gx, -gyy); g.restore();
    if (c.glow > 0) { g.save(); g.globalCompositeOperation = 'lighter'; const r = 26; const gr = g.createRadialGradient(x, y - 22, 2, x, y - 22, r); gr.addColorStop(0, `rgba(255,230,150,${.5 * c.glow})`); gr.addColorStop(1, 'rgba(255,200,100,0)'); g.fillStyle = gr; g.fillRect(x - r, y - 22 - r, r * 2, r * 2); g.restore(); c.glow = Math.max(0, c.glow - .006); }
    if (c.emote) {
      const k = (now - c.emote.t0) / 1600;
      const alto = s.px ? (s.px.meta?.head ?? gyy) : img.height;
      if (k >= 1) c.emote = null;
      else drawEmote(g, c.emote.k, Math.round(x + (c.dir < 0 ? -8 : 8)),
        Math.max(7, Math.round(y + jy - alto * sc - 6 - (k < .15 ? (1 - k / .15) * 4 : 0))), k, t);
    }
  };
  // globos de emoción en pixel (sin emojis)
  const ICO = { alerta: ['..#..', '..#..', '..#..', '.....', '..#..'], duda: ['.###.', '#...#', '...#.', '.....', '..#..'], puntos: ['.....', '.....', '#.#.#', '.....', '.....'], nota: ['..##', '..#.', '..#.', '###.', '##..'], corazon: ['.#.#.', '#####', '#####', '.###.', '..#..'], enojo: ['#.#..', '.#...', '#.#..', '...#.', '..#.#'], gota: ['..#..', '.###.', '#####', '#####', '.###.'] };
  const drawEmote = (g, k, x, y, prog, t) => { if (k === 'lagrima') { g.fillStyle = '#8ad0ff'; for (let i = 0; i < 2; i++) { const yy = y + 18 + ((t * 30 + i * 9) % 14); g.fillRect(x - 6 + i * 6, yy, 1, 2); } return; } if (k === 'gota') { g.fillStyle = '#8ad0ff'; g.fillRect(x + 2, y + 6, 2, 3); g.fillRect(x + 1, y + 7, 4, 2); return; }
    const m = ICO[k] || ICO.alerta; const col = { alerta: '#e83a3a', enojo: '#e83a3a', corazon: '#ff6a9a', nota: '#3a6ae8', duda: '#3a3a5a', puntos: '#3a3a5a' }[k] || '#3a3a5a';
    g.fillStyle = '#1a0f22'; g.fillRect(x - 5, y - 5, 11, 11); g.fillStyle = '#fffaf0'; g.fillRect(x - 4, y - 4, 9, 9); g.fillRect(x - 1, y + 5, 2, 2); g.fillStyle = col; m.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') g.fillRect(x - 2 + i, y - 2 + j, 1, 1); })); void prog; };

  // ------------------------------------------------------------------ cuadros, tarjetas y efectos
  const who = (id) => (D().WHO[id] || { n: id, c: '#fff3dc' });
  const typeLine = async (txt, kind) => { const box = S.box; box.classList.remove('done'); const full = String(txt); const seg = []; full.split(/(\*[^*]+\*)/).forEach(s => { if (!s) return; if (s[0] === '*' && s.endsWith('*')) seg.push({ t: s.slice(1, -1), it: 1 }); else seg.push({ t: s }); });
    const total = seg.reduce((a, s) => a + s.t.length, 0); const render = (n) => { let out = '', left = n; for (const s of seg) { const part = s.t.slice(0, Math.max(0, left)); left -= s.t.length; out += s.it ? `<i>${esc(part)}</i>` : esc(part); if (left <= 0) break; } S.ln.innerHTML = out; };
    if (S.skipping) { render(total); return; } if (S.opts.fast) { render(total); box.classList.add('done'); await sleep(S.opts.fast); return; } let n = 0, done = false; const speed = kind === 'narr' ? 38 : 52; S.adv = () => { done = true; };
    while (!done && n < total) { n += 1; render(n); if (n % 3 === 0) (kind === 'narr' ? SND.narr : SND.blip)(); const ch = (seg.map(s => s.t).join(''))[n - 1]; await sleep(ch === '.' || ch === '?' || ch === '!' ? 220 : ch === ',' ? 110 : 1000 / speed); if (!S) return; }
    S.adv = null; render(total); box.classList.add('done'); await waitAdv(700 + total * 28); };
  const say = async (id, txt, emo, kind) => { const box = S.box, w = who(id); const c = S.cast[id]; if (c) { c.pose = EMO_ANIM[emo] || 'idle'; if (emo === 'cry') c.emote = { k: 'lagrima', t0: performance.now() }; if (emo === 'shock') c.emote = { k: 'alerta', t0: performance.now() }; if (emo === 'angry') c.emote = { k: 'enojo', t0: performance.now() }; }
    box.className = 'ce-box on' + (kind === 'narr' ? ' narr' : kind === 'papel' ? ' papel' : ''); S.nm.textContent = kind === 'narr' ? 'El monje recuerda' : w.n; S.nm.style.color = kind === 'narr' ? '' : w.c; S.nm.style.display = '';
    const cu = kind === 'narr' ? null : caraUrl(id, emo), pf = S.pf; if (cu) { const prev = S.pfKey || ''; const im = caraImg(cu); pf.style.setProperty('--c', w.c || '#8a6ab0'); pf.classList.add('on'); pf.classList.toggle('g1', !!(c && c.grey === 1 || c && c.grey === true)); pf.classList.toggle('g2', !!(c && c.grey === 2));
      if (S.pfi.getAttribute('src') !== cu) { S.pfi.classList.toggle('ld', !im.complete); S.pfi.onload = () => S.pfi.classList.remove('ld'); S.pfi.onerror = () => { pf.classList.remove('on'); S.face.classList.remove('no'); }; S.pfi.src = cu; }
      const anim = prev.split('|')[0] !== id ? 'in' : prev !== id + '|' + cu ? 'pop' : ''; pf.classList.remove('in', 'pop'); if (anim && !S.skipping) { void pf.offsetWidth; pf.classList.add(anim); } S.pfKey = id + '|' + cu; box.classList.add('pf'); S.face.classList.add('no'); }
    else { pf.classList.remove('on'); S.pfKey = ''; }
    const pc = kind === 'narr' || cu ? null : portrait(id); if (!cu) S.face.classList.toggle('no', !pc); if (pc) { S.face.width = pc.width; S.face.height = pc.height; const fg = S.face.getContext('2d'); fg.clearRect(0, 0, pc.width, pc.height); fg.drawImage(c && c.grey ? greyOf(pc, c.grey === 2) : pc, 0, 0); }
    await typeLine(txt, kind); if (c) c.pose = 'idle'; };
  const hideBox = () => { S.box.className = 'ce-box'; };
  const card = (html, o = {}) => new Promise(res => { hideBox(); const e = document.createElement('div'); e.className = 'ce-card'; e.innerHTML = `<div class="ce-panel ${o.cls || ''}">${html}${o.btn === false ? '' : `<div class="ce-btns"><button class="ce-b"><span><b>A</b></span>${o.btn || 'Seguir'}</button></div>`}</div>`; S.ui.appendChild(e); requestAnimationFrame(() => e.classList.add('on'));
    let cerrada = false;
    const go = () => { if (cerrada) return; cerrada = true; o.confirmar?.(); S && (S.adv = null); e.classList.remove('on'); setTimeout(() => { e.remove(); res(); }, 300); }; const b = e.querySelector('.ce-b'); if (b) b.onclick = (ev) => { ev.stopPropagation(); SND.sel(); go(); };
    if (o.ms || S.skipping) setTimeout(go, S.skipping ? 500 : o.ms); else setTimeout(() => { if (cerrada) return; if (S) S.adv = go; if (S && S.opts.auto) setTimeout(() => S && S.adv === go && advance(), 1300); }, 450); });
  const titleCard = (kan, sub, h, ms) => new Promise(res => { hideBox(); const e = document.createElement('div'); e.className = 'ce-title'; e.innerHTML = `<div>${kan ? `<div class="ce-k">${esc(kan)}</div>` : ''}<small>${esc(sub || '')}</small><h1>${esc(h || '')}</h1><i class="ce-line2"></i></div>`; S.ui.appendChild(e); requestAnimationFrame(() => e.classList.add('on')); SND.gong();
    setTimeout(() => { e.classList.remove('on'); setTimeout(() => { e.remove(); res(); }, 600); }, S.skipping ? 600 : (ms || 2600)); });
  const video = (id) => new Promise(res => { if (S.skipping || localStorage.kRpgCine === '0') return res(); hideBox(); const e = document.createElement('div'); e.className = 'ce-vid'; e.innerHTML = `<video playsinline preload="auto" src="img/rpg/vid/${esc(id)}.mp4"></video><button class="ce-skip"><em>${K.rpgOn ? 'Y' : '+'}</em>Saltar video</button>`; S.ui.appendChild(e); const v = e.querySelector('video');
    let done = false; const end = () => { if (done) return; done = true; S && (S.adv = null); v.pause(); e.classList.remove('on'); setTimeout(() => { e.remove(); res(); }, 400); }; v.onended = end; v.onerror = end; e.querySelector('button').onclick = (ev) => { ev.stopPropagation(); end(); };
    // Safari cancela play() si se pausa mientras descarga. No reintentar
    // en silencio hasta que la persona haya elegido seguir jugando.
    const reproducir = async () => {
      if (pausada()) await K.rpgPausa.esperar();
      if (done || !v.isConnected) return;
      try { await v.play(); }
      catch (_) {
        if (done) return;
        if (pausada()) { await K.rpgPausa.esperar(); return reproducir(); }
        if (v.muted) end();
        else { v.muted = true; reproducir(); }
      }
    };
    requestAnimationFrame(() => e.classList.add('on'));
    reproducir();
    if (S.opts.auto) setTimeout(end, 2500);
  });
  const bigKanji = (k) => new Promise(res => { const e = document.createElement('div'); e.className = 'ce-big'; e.textContent = k; S.ui.appendChild(e); SND.shing(); requestAnimationFrame(() => e.classList.add('on')); setTimeout(() => { e.classList.remove('on'); setTimeout(() => { e.remove(); }, 600); res(); }, S.skipping ? 300 : 1500); });
  const fallFx = (kind) => { const N = kind === 'plumas' ? 40 : 60; const items = []; const glyphs = '名言葉心川星灯雪火風月山海空花水森夢光音'; for (let i = 0; i < N; i++) items.push({ x: Math.random() * S.W, y: -Math.random() * S.H, v: .3 + Math.random() * .8, r: Math.random() * 6, ch: glyphs[i % glyphs.length], up: kind === 'borrar' });
    const t0 = performance.now(); const f = { draw: (g, now) => { const k = (now - t0) / 6000; if (k > 1) f.dead = true; for (const it of items) { it.y += it.up ? -it.v * .6 : it.v * .5; it.x += Math.sin(now / 500 + it.r) * .3;
      if (kind === 'plumas') { g.fillStyle = '#16121e'; g.fillRect(it.x | 0, it.y | 0, 1, 5); g.fillRect((it.x + 1) | 0, (it.y + 1) | 0, 1, 3); g.fillRect((it.x - 1) | 0, (it.y + 2) | 0, 1, 2); }
      else { g.globalAlpha = it.up ? Math.max(0, 1 - k * 1.4) : Math.min(1, (1 - k) * 2); g.fillStyle = it.up ? '#2a2a3a' : '#ffe8a0'; g.font = '9px serif'; g.fillText(it.ch, it.x | 0, (it.up ? S.gy - 20 + it.y * .2 : it.y) | 0); g.globalAlpha = 1; } } } }; S.fx.push(f); };
  const rayo = (neg) => { const t0 = performance.now(), x0 = S.W * (.3 + Math.random() * .4); const pts = [[x0, 0]]; let x = x0; for (let y = 0; y < S.gy; y += 6) { x += (Math.random() - .5) * 10; pts.push([x, y]); }
    S.fx.push({ draw: (g, now) => { const k = (now - t0) / 450; if (k > 1) return; g.strokeStyle = neg ? '#1a0a2a' : '#fffbe0'; g.lineWidth = 2; g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.stroke(); }, get dead() { return performance.now() - t0 > 450; } }); S.flash = neg ? 0 : .7; S.shake = 6; SND.rayo(); };
  const nubeFx = () => { const t0 = performance.now(); S.fx.push({ draw: (g, now) => { const k = Math.min(1, (now - t0) / 2500); const y = S.H - k * (S.H - S.gy + 8); for (let i = 0; i < 10; i++) { const x = S.W * i / 9; g.fillStyle = i % 2 ? '#9a7ad8' : '#b89ae8'; g.beginPath(); g.ellipse(x, y + 8 + Math.sin(now / 400 + i) * 2, 18, 9, 0, 0, 7); g.fill(); } }, get dead() { return performance.now() - t0 > 3500; } }); };

  const goshuin = (wk, chT, confirmar) => { const W = D().WORDS[wk] || {}; const k = (W.ja || '言|').split('|')[0]; SND.sello(); return card(`<small>${esc(chT || '')}</small><div class="ce-sello"><b>${esc(k.length > 2 ? k.slice(0, 2) : k)}</b><i>御朱印</i></div><p>El monje escribe el sello del capítulo con la palabra <i>${esc((W.ja || '').split('|')[1] || wk)}</i>: ${esc(W.es || '')}.</p>`, { btn: 'Guardar sello', confirmar }); };
  const langOf = () => (S.opts.lang || (S.opts.P && S.opts.P.lang) || (window.P && window.P.lang) || 'en');
  const wordCard = async (wk, punto, guardar) => { const W = D().WORDS[wk]; if (!W) return; const lang = langOf(); const tl = (W[lang] || W.en || '').split('|')[0]; const LN = K.lang ? (K.lang(lang) || {}).name : lang; SND.shing();
    try { K.speak && !S.opts.auto && K.speak(lang === 'ja' ? W.ja.split('|')[0] : tl, lang); } catch (e) { }
    await card(`<small>Palabra del capítulo</small><div class="ce-k">${esc(W.ja.split('|')[0])}</div><div class="ce-ro">${esc(W.ja.split('|')[1] || '')}</div><p>${esc(W.es)}</p>${lang !== 'ja' ? `<div class="ce-tl"><small>En ${esc(LN || lang)}</small><b>${esc(tl)}</b></div>` : ''}<em>${esc(W.nota || '')}</em>`);
    if (S.opts.mode === 'idioma' && !S.skipping) { if (punto) punto.quiz = true; await quiz(wk, guardar); } };
  // práctica corta (modo idioma): ¿qué significa la palabra? 3 opciones
  const quiz = (wk, guardar) => new Promise(res => { const Wd = D().WORDS, W = Wd[wk], lang = langOf(); const others = Object.keys(Wd).filter(k => k !== wk).sort(() => Math.random() - .5).slice(0, 2); const opts = [wk, ...others].sort(() => Math.random() - .5);
    const label = (k) => lang === 'ja' ? Wd[k].es : (Wd[k][lang] || Wd[k].en).split('|')[0]; hideBox();
    const e = document.createElement('div'); e.className = 'ce-card'; e.innerHTML = `<div class="ce-panel"><small>Práctica Kotodama</small><p>¿Qué significa <i>${esc(W.ja.split('|')[0])}</i> (${esc(W.ja.split('|')[1])})?</p><div class="ce-btns">${opts.map((k, i) => `<button class="ce-b" data-k="${k}"><span><b>${'ABX'[i]}</b></span>${esc(label(k))}</button>`).join('')}</div></div>`;
    S.ui.appendChild(e); requestAnimationFrame(() => e.classList.add('on')); let done = false; const pick = (k) => { if (done) return; done = true; S.choiceKey = null; const ok = k === wk; e.querySelectorAll('[data-k]').forEach(b => { b.disabled = true; if (b.dataset.k === wk) b.classList.add('ok'); else if (b.dataset.k === k) b.classList.add('bad'); }); SX(ok ? 'ok' : 'hit');
      (S.state.words || (S.state.words = { n: 0, ok: 0 })).n++; if (ok) S.state.words.ok++; guardar(); setTimeout(() => { e.remove(); res(ok); }, ok ? 900 : 1900); };
    e.querySelectorAll('[data-k]').forEach(b => b.onclick = (ev) => { ev.stopPropagation(); pick(b.dataset.k); }); S.choiceKey = (btn) => pick(btn === 'a' ? opts[0] : opts[1]); if (S.opts.auto) setTimeout(() => pick(wk), 900); });
  // Las dos pinceladas que quedan suspendidas hasta que Kaito responde.
  const selloIncompleto = dorado => {
    const inicio = performance.now();
    const f = { draw(g, ahora) {
      if (f.dead || S.gy < 134) return;
      const t = (ahora - inicio) / 1000;
      g.save();
      g.translate(Math.round(S.W / 2), Math.round(S.gy - (S.portrait ? 120 : 99) + Math.sin(t * 2) * 2));
      g.globalAlpha = clamp(t * 4, 0, 1);
      const aro = dorado ? '#ffdc86' : '#e6a4ff';
      const halo = g.createRadialGradient(0,0,5,0,0,41);
      halo.addColorStop(0, dorado ? '#eba248aa' : '#ae50f7aa'); halo.addColorStop(1,'#9c4dff00');
      g.fillStyle = halo; g.fillRect(-41,-41,82,82);
      g.fillStyle = '#130c27ed'; g.beginPath(); g.arc(0,0,21,0,Math.PI*2); g.fill();
      for (let i = 0; i < 8; i++) {
        const ang = t * .22 + i * Math.PI / 4;
        g.strokeStyle = aro; g.lineWidth = .7;
        g.beginPath(); g.arc(0,0,23,ang,ang+.68); g.stroke();
        g.fillStyle = i % 2 ? aro : '#fff7db';
        g.fillRect(Math.round(Math.cos(ang)*27)-1, Math.round(Math.sin(ang)*27)-1, 2, 2);
      }
      for (const [y,w] of [[-6,10],[5,15]]) {
        if (y > 0 && t < .23) continue;
        g.fillStyle = aro; g.beginPath(); g.moveTo(-w,y); g.lineTo(w-4,y-3);
        g.lineTo(w,y); g.lineTo(-w+2,y+2); g.fill();
      }
      g.restore();
    } };
    S.fx.push(f);
    return f;
  };
  const choice = (q, list, decidir, key) => new Promise(res => {
    hideBox();
    const duelo = key === 'ren' || key === 'puente';
    if (duelo) for (const c of Object.values(S.cast)) c.emote = null;
    const sello = duelo && localStorage.kRpgCine !== '0' && selloIncompleto(key === 'ren');
    const e = document.createElement('div');
    e.className = duelo ? 'ce-card ce-respuesta' : 'ce-card';
    const botones = list.map(([t, , ayuda], i) => `<button class="ce-b" data-i="${i}"><span><b>${'AB'[i] || 'X'}</b></span><strong>${esc(t)}${ayuda ? '<em>' + esc(ayuda) + '</em>' : ''}</strong></button>`);
    e.innerHTML = `<div class="ce-panel"><small>Tú decides</small><h2>${fmt(q)}</h2><div class="ce-btns">${botones.join('')}</div></div>`;
    S.ui.appendChild(e);
    requestAnimationFrame(() => e.classList.add('on'));
    let done = false;
    const pick = i => {
      if (done) return;
      done = true;
      if (sello) sello.dead = true;
      S.choiceKey = null;
      decidir?.(list[i][1]);
      SND.ok();
      e.classList.remove('on');
      setTimeout(() => { e.remove(); res(list[i][1]); }, 300);
    };
    e.querySelectorAll('[data-i]').forEach(b => b.onclick = ev => { ev.stopPropagation(); pick(+b.dataset.i); });
    S.choiceKey = b => pick(b === 'a' ? 0 : 1);
    if (S.opts.auto) setTimeout(() => pick(0), 1200);
  });
  const DON = { roca: ['岩', 'Romper rocas', 'El empuje de Zumian parte las rocas grandes que tapan los caminos.'], viento: ['風', 'Salto del viento', 'La pluma de Kurogane te lleva sobre grietas y abismos.'], barca: ['舟', 'Barca de Kōji', 'Ya puedes navegar los ríos y el lago Biwa.'], luz: ['狐火', 'Luz de zorro', 'El kitsunebi de Hoshi ilumina las cuevas oscuras.'], buceo: ['泡', 'Buceo', 'La burbuja de Ryūjin te deja bajar por el remolino hasta el fondo del mar.'], nube: ['雲', 'Nube Shiun', 'La nube morada puede subir hasta el cielo sobre el Fuji.'] };
  const joinCard = (id, leave) => { const w = who(id), pc = portrait(id); (leave ? SND.triste : SND.join)(); const pr = card(`<small>${leave ? 'Deja el equipo' : 'Se une al equipo'}</small><canvas class="ce-jc" width="${pc ? pc.width : 1}" height="${pc ? pc.height : 1}"></canvas><h2 style="color:${w.c}">${esc(w.n)}</h2>`, { ms: 2200 });
    const cv = S.ui.querySelector('.ce-card:last-child .ce-jc'); if (cv && pc) cv.getContext('2d').drawImage(leave ? greyOf(pc) : pc, 0, 0); return pr; };

  // ------------------------------------------------------------------ estado (P.rpg.cap del juego unido o localStorage para pruebas)
  const loadState = (opts) => { if (opts.state) return opts.state; try { return JSON.parse(localStorage.kRpgCap || '{}'); } catch (e) { return {}; } };
  // Solo datos de puesta en escena, nunca sprites, temporizadores ni coordenadas de pantalla.
  // Los diálogos se retoman desde la línea actual. Un movimiento en curso comienza de nuevo.
  const puntoGuardado = () => {
    if (!S || S.closed || S.capitulo == null || !S.state?.at) return null;
    if (S.restaurando) return S.capitulo;
    const at = S.state.at;
    at.escena = {
      fondo: S.place, opciones: S.bgo, musica: S.musica,
      reparto: Object.values(S.cast).map(c => [c.id, c.xf, c.dir, c.grey, c.float])
    };
    return S.capitulo;
  };
  const saveState = () => { puntoGuardado(); const st = S.state; if (S.opts.save) try { S.opts.save(st); } catch (e) { } if (!S.opts.state) try { localStorage.kRpgCap = JSON.stringify(st); } catch (e) { } };
  const norm = (st) => { st.join = st.join || []; st.gone = st.gone || []; st.hab = st.hab || []; st.choices = st.choices || {}; st.pages = st.pages || []; return st; };
  // equipo esperado al empezar el capítulo i (por si se entra directo a un capítulo)
  const rosterAt = (i, st) => { const join = ['kaito'], gone = []; const CH = D().CHAPTERS; for (let k = 0; k < i; k++) { const c = CH[k]; (c.joins || []).forEach(id => { if (id === 'zumian' && k === 11) return; if (!join.includes(id)) join.push(id); const g = gone.indexOf(id); if (g >= 0) gone.splice(g, 1); }); (c.leaves || []).forEach(id => { if (!gone.includes(id)) gone.push(id); }); if (k === 9) { if (st.choices.hoshi === 'si') { const g = gone.indexOf('kitsune'); if (g >= 0) gone.splice(g, 1); } } } return { join, gone }; };
  const avail = () => S.state.join.filter(id => !S.state.gone.includes(id));

  // ------------------------------------------------------------------ cast
  const castSet = (list) => { S.cast = {}; (list || []).forEach(([id, x, dir], i) => addC(id, x, dir, i)); };
  const addC = (id, x, dir, i) => { S.cast[id] = { id, x: sx(x), xf: x, dir: dir || 1, dy: 0, z: (i || Object.keys(S.cast).length), ph: Math.random() * 4, pose: 'idle', grey: 0, alpha: 1, float: ['grulla', 'fenix', 'ryu', 'silencio', 'kodama', 'zumbido'].includes(id) }; spr(id); };

  // ------------------------------------------------------------------ pelea
  const battle = async (b, chI, punto) => {
    const pelea = punto ? (punto.fight ||= {}) : {};
    const yaGanada = pelea.ganada;
    if (!pelea.team) {
      if (b.intro && !await play(b.intro, pelea.intro ||= { step: 0 })) return false;
      let team = (b.team || []).slice(); const av = avail(); if (!team.length) { team = ['kaito']; for (const id of (S.opts.team || []).concat(av)) if (team.length < 3 && !team.includes(id) && av.includes(id)) team.push(id); }
      if (b.pick) { hideBox(); const left = av.filter(id => !team.includes(id)); if (left.length && team.length < 3) { const pickId = await new Promise(res => { const e = document.createElement('div'); e.className = 'ce-card'; e.innerHTML = `<div class="ce-panel"><small>Elige al tercero</small><h2>¿Quién pelea con Kaito e Ino?</h2><div class="ce-btns">${left.map(id => `<button class="ce-b" data-id="${id}" style="min-width:120px">${esc(who(id).n)}</button>`).join('')}</div></div>`; S.ui.appendChild(e); requestAnimationFrame(() => e.classList.add('on')); e.querySelectorAll('[data-id]').forEach(x => x.onclick = (ev) => { ev.stopPropagation(); SND.ok(); e.remove(); res(x.dataset.id); }); if (S.opts.auto) setTimeout(() => { e.remove(); res(left[0]); }, 800); }); team.push(pickId); } }
      team = team.slice(0, 3); if (b.guest) team.push(b.guest);
      pelea.team = team;
      puntoGuardado();
    }
    hideBox();
    // Las marcas de eventos pertenecen a un intento, nunca al guion compartido.
    const events = (b.events || []).map(ev => ({ ...ev }));
    // El motor guarda esta marca junto con la experiencia, antes de mostrar los premios.
    const ganada = () => {
      if (pelea.ganada) return;
      pelea.ganada = true;
      pelea.vistos = events.map(ev => !!ev._shown);
    };
    const fo = { place: b.place || S.place, bg: b.bg, foes: b.foes, boss: b.boss ? b.foes[0] : 0, team: pelea.team, title: b.title, sub: b.sub, ch: chI + 1, fase: b.fase, phase: b.phase, blank: b.blank, voices: b.voices, tutorial: b.tutorial, mode: S.opts.mode, from: 'historia', save: S.opts.saveBattle,
      story: { events, ganada, recuerdos: b.final === 'nombre', play: async (steps, i) => {
        // El turno y la decisión se guardan juntos. Continuar durante la respuesta
        // no vuelve a preguntar ni repite el ataque que alcanzó el umbral.
        if (i == null) return playOver(steps);
        const curso = (pelea.interludios ||= {});
        await playOver(steps, curso[i] ||= { step: 0 });
        return S.state.choices[events[i].decision];
      } } };
    while (!pelea.ganada) {
      S.root.style.visibility = 'hidden';
      let r = { win: true };
      try {
        if (!S.opts.noBattle && K.rpgPx?.battle) r = await K.rpgPx.battle({ auto: S.opts.auto, ...fo });
      } catch (e) {
        console.warn('pelea de historia', e);
        r = null;
      } finally { S.root.style.visibility = ''; }
      if (pelea.ganada || (r && (r.win || b.lose))) {
        ganada();
        if (r?.storyDone) pelea.storyDone = true;
        saveState();
        break;
      }
      delete pelea.interludios;
      const v = await choice('Perdiste la pelea. ¿Qué hacemos?', [['Reintentar', 'otra'], ['Volver al mapa', 'salir']]);
      if (v === 'salir') return false;
    }
    // Una partida guardada en resultados o durante este diálogo continúa sin volver a luchar.
    const despues = [];
    if (!pelea.storyDone) events.forEach((ev, i) => {
      if (!pelea.vistos?.[i] && ev.steps) {
        // Los guardados de v417 en resultados no necesitan una ventaja tras la victoria.
        const anterior = ev.remate && !S.opts.noBattle && yaGanada;
        despues.push(...(anterior ? ev.remate : ev.steps));
      }
      if (ev.join) despues.push(['join', ev.join]);
    });
    if (b.after) despues.push(...b.after);
    return play(despues, pelea.after ||= { step: 0 });
  };
  // pasos dentro de una pelea (la pelea puede pedir que se muestren encima)
  const playOver = async (steps, punto) => {
    if (!S) return;
    const escena = S, vis = S.root.style.visibility, saltando = S.skipping;
    // En el interludio la pelea queda oculta. Mostrar el escenario y el reparto,
    // incluidos los actores necesarios para responder al ataque.
    S.root.style.visibility = '';
    try { await play(steps, punto); }
    finally {
      if (S === escena) { hideBox(); S.skipping = saltando; S.root.style.visibility = vis; }
    }
  };
  const doJoin = async (id, guardar) => {
    const st = S.state;
    if (st.join.includes(id) && !st.gone.includes(id)) return;
    if (!st.join.includes(id)) st.join.push(id);
    st.gone = st.gone.filter(x => x !== id);
    guardar();
    if (!S.skipping) await joinCard(id);
  };

  // ------------------------------------------------------------------ intérprete de pasos
  let CUR = { ch: -1, t: '' };
  // Un cursor por lista. Confirmar una decisión, unión o premio adelanta su cursor
  // antes del guardado aunque aún se esté mostrando la tarjeta de celebración.
  const play = async (steps, punto) => {
    preCaras(punto?.step ? steps.slice(punto.step) : steps);
    const escena = S;
    for (let i = punto?.step || 0; i < steps.length; i++) {
      if (!S || S !== escena || S.closed) return false;
      const avanzar = () => {
        if (!punto || punto.step !== i) return;
        punto.step = i + 1;
        delete punto.sub; delete punto.fight; delete punto.quiz; delete punto.escena;
      };
      const r = await step(steps[i], punto, () => { avanzar(); saveState(); });
      if (r === false || !S || S !== escena) return false;
      avanzar();
      if (punto && steps[i][0] === 'battle') saveState();
    }
    return true;
  };
  const step = async (s, punto, guardar) => { const [k, a, b2, c2] = s; const now = performance.now();
    const rama = pasos => play(pasos, punto && (punto.sub ||= { step: 0 }));
    switch (k) {
      case 'bg': S.musica = null; try { K.rpgMus && K.rpgMus.tema && K.rpgMus.tema(null); } catch (e) { } S.place = a; S.bgo = b2 || {}; S.parts = []; S.bg = makeBG(a, S.bgo, S.W, S.H, S.gy); try { dispatchEvent(new CustomEvent('kotodama:rpg-escena', { detail: { place: a, t: S.bgo.t, ch: CUR.ch } })); } catch (e) { } if (!S.skipping) { S.fade = 1; for (let f = 1; f >= 0; f -= .1) { S.fade = f; await sleep(30); } } S.fade = null; break;
      case 'music': S.musica = a; try { K.rpgMus && K.rpgMus.tema && K.rpgMus.tema(a || null); } catch (e) { } break;
      case 'sequence': return rama(a);
      case 'cast': castSet(a); break;
      case 'add': addC(a, b2, c2); break;
      case 'del': delete S.cast[a]; break;
      case 'move': { const c = S.cast[a]; if (!c) break; const x1 = sx(b2); if (S.skipping) { c.mv = null; c.x = x1; c.xf = b2; break; } if (x1 !== c.x) c.dir = x1 > c.x ? 1 : -1; c.mv = { x0: c.x, x1, destino: b2, t0: now, ms: c2 || 800 }; if (Math.abs(x1 - c.x) > 2) SX('step'); await sleep(Math.min(c2 || 800, 900)); c.xf = b2; break; }
      case 'turn': { const c = S.cast[a]; if (c) c.dir = b2; break; }
      case 'say': await say(a, b2, c2); break;
      case 'narr': await say('monje', a, null, 'narr'); break;
      case 'grulla': await say('grulla', a, null, 'papel'); break;
      case 'act': { const c = S.cast[a]; if (!c) break; if (b2 === 'float') { c.float = true; break; } if (b2 === 'ko') { c.ko = true; SND.golpe(); S.shake = 4; await sleep(S.skipping ? 0 : 500); setTimeout(() => { if (c) c.ko = false; }, 2500); break; } if (b2 === 'run') { c.pose = 'run'; setTimeout(() => c.pose = 'idle', 900); break; } c.act = { k: b2, t0: now, ms: b2 === 'shake' ? 500 : 600 }; if (b2 === 'jump') SX('sel'); if (!S.skipping) await sleep(450); break; }
      case 'emote': { const c = S.cast[a]; if (c) c.emote = { k: b2, t0: now }; if (!S.skipping) await sleep(500); break; }
      case 'fx': await fx(a, b2); break;
      case 'title': await titleCard(null, a, b2); break;
      case 'night': { const N = D().NIGHTS[a - 1]; await titleCard(N.kan, N.t, N.sub, 3000); break; }
      case 'video': await video(a); break;
      case 'wait': if (!S.skipping) await sleep(a); break;
      case 'word': if (punto?.quiz) await quiz(a, guardar); else await wordCard(a, punto, guardar); break;
      case 'quiz': if (S.opts.mode === 'idioma' && !S.skipping) await quiz(a, guardar); break;
      case 'only': if ((S.opts.mode || 'jugar') === a) await rama(b2); break;
      case 'choice': { S.skipping = false; await choice(b2, c2, v => { S.state.choices[a] = v; guardar(); }, a); break; }
      case 'if': if (S.state.choices[a] === b2) await rama(c2); break;
      case 'join': await doJoin(a, guardar); break;
      case 'leave': { const st = S.state; if (!st.gone.includes(a)) st.gone.push(a); guardar(); if (!S.skipping) await joinCard(a, 1); break; }
      case 'don': { const st = S.state; if (!st.hab.includes(a)) st.hab.push(a); guardar(); const d = DON[a] || ['言', a, '']; SND.don(); await card(`<small>Nuevo don de campo</small><div class="ce-k">${esc(d[0])}</div><h2>${esc(d[1])}</h2><p>${esc(d[2])}</p>`); break; }
      case 'page': { const st = S.state; if (!st.pages.includes(a)) st.pages.push(a); guardar(); await diario(a); break; }
      case 'goshuin': await goshuin(a, CUR.t, guardar); break;
      case 'battle': { S.skipping = false; const ok = await battle(a, CUR.ch, punto); if (!ok) return false; break; }
    } };
  // Dos trazos de tinta y un tercero que parte del acero. Se repite la misma
  // anticipación en los tres encuentros para que se reconozca antes del golpe.
  const tercerTrazo = async modo => {
    const escena = S, k = S.cast.kaito, m = S.cast.mugon;
    if (!k || !m || S.skipping || localStorage.kRpgCine === '0') return;
    hideBox();
    const t0 = performance.now(), cae = modo === 'caida' || modo === 'recaida', muro = modo === 'muro';
    const luz = cae ? '#d69cff' : muro ? '#7efaff' : '#ffe493';
    const tinta = cae ? '#2d1044' : muro ? '#276fbb' : '#de652c';
    S.duelo = true;
    const efecto = { draw(g, now) {
      if (efecto.dead) return;
      const t = now - t0, u = clamp((t - 890) / 630, 0, 1);
      // Un plano corto de los dos rivales. No mover sus coordenadas guardadas.
      const centro = S.W / 2, zoom = clamp(S.W / 255, 1, 1.55);
      const avance = cae ? -10 * Math.sin(u * Math.PI) : 5 * Math.sin(u * Math.PI);
      const izq = centro - 46 + avance, der = centro + 50;
      const x = izq + (muro ? 26 : 20), y = S.gy - 27, fin = der - 12, alto = S.gy - 45;
      g.save();
      const velo = g.createLinearGradient(0, 0, 0, S.H);
      velo.addColorStop(0,'#080314d9'); velo.addColorStop(.48,'#1e0c3c77'); velo.addColorStop(1,'#050216e6');
      g.fillStyle = velo; g.fillRect(0, 0, S.W, S.H);
      g.translate(centro, S.gy); g.scale(zoom, zoom); g.translate(-centro, -S.gy);
      const brillo = (x, y, radio, color) => {
        const luz = g.createRadialGradient(x,y,0,x,y,radio);
        luz.addColorStop(0,color); luz.addColorStop(1,color.slice(0,7)+'00');
        g.fillStyle = luz; g.fillRect(x-radio,y-radio,radio*2,radio*2);
      };
      brillo(der, alto, 68, '#a551ffc9');
      brillo(izq, y, 52, cae ? '#744ebd99' : luz+'af');
      drawChar(g, {...m, x:der, mv:null, grey:0, pose:u > 0 && !cae ? 'hurt' : 'cast'}, now, t/1000);
      drawChar(g, {...k, x:izq, mv:null, dir:1}, now, t/1000);
      g.globalAlpha = clamp(t / 180, 0, 1) * (1 - u * u);
      // Pincel con borde de luz, sin filtros ni texturas.
      const pincel = (puntos, grosor, base, filo) => {
        for (const [color, ancho] of [[base, grosor], [filo, grosor * .44], ['#fffbe1', 1]]) {
          g.beginPath(); g.strokeStyle = color; g.lineWidth = ancho;
          puntos.forEach(([a,b], i) => i ? g.lineTo(a,b) : g.moveTo(a,b));
          g.stroke();
        }
      };
      for (let j = 0; j < 2; j++) {
        const f = clamp((t - 80 - j * 305) / 265, 0, 1), signo = j ? -1 : 1;
        if (!f) continue;
        const puntos = [];
        for (let i = 0; i <= 24; i++) {
          const v = f * i / 24;
          puntos.push([fin + (x - fin) * v, alto + (y - alto) * v + signo * (Math.sin(v * Math.PI) * (15 + 28*u) + u*12)]);
        }
        pincel(puntos, 6, '#1a092d', '#b05bee');
      }
      if (u > 0) {
        if (muro) {
          const puntos = [];
          for (let i = -16; i <= 16; i++) {
            const a = i / 16 * Math.min(1, u * 5) * 1.35;
            puntos.push([x - 20 + 35 * Math.cos(a), y - 4 + 41 * Math.sin(a)]);
          }
          pincel(puntos, 9, tinta, luz);
        } else {
          const destino = cae ? izq - 30 : der + 31;
          const f = Math.min(1, u * 5), dx = (destino - x) * f, dy = (cae ? 24 : -34) * f;
          for (let i=0; i<3; i++) {
            const ancho = [7,4,1.5][i] * (1-u);
            g.fillStyle = [tinta,luz,'#fffce6'][i]; g.beginPath();
            g.moveTo(x,y); g.quadraticCurveTo(x+dx*.35,y+dy*.45-ancho*2,x+dx,y+dy);
            g.quadraticCurveTo(x+dx*.32,y+dy*.5+ancho*2,x,y); g.fill();
          }
          brillo(x+dx*.8,y+dy*.8,20,luz+'bd');
        }
        brillo(x,y,28,luz+'99');
        const radio = 9 + u * 30;
        g.strokeStyle = luz; g.lineWidth = 1;
        for (let j = 0; j < 8; j++) {
          const a = j * Math.PI / 4 + u;
          g.beginPath(); g.arc(x,y,radio,a,a+.57); g.stroke();
          g.fillStyle = '#fffadd'; g.fillRect(Math.round(x+Math.cos(a)*radio),Math.round(y+Math.sin(a)*radio),2,2);
        }
        for (let i = 0; i < 36; i++) {
          const a = i * 2.4, d = (8 + (i % 9) * 6) * Math.sqrt(u);
          g.fillStyle = i % 3 ? luz : '#fffbe1';
          g.fillRect(Math.round(x + Math.cos(a)*d), Math.round(y + Math.sin(a)*d + u*u*15), 1+i%3, 2);
        }
      }
      g.restore();
    } };
    S.fx.push(efecto);
    const pasos = [[0, 'wind', 'zumbido'], [390, 'amaga', 'clac'], [765, cae ? 'strike' : 'guardiaBaja', 'shing'],
      [890, cae ? 'hurt' : muro ? 'cast' : 'revés', cae ? 'golpe' : 'hierro'], [1100, cae ? 'ko' : 'follow'], [1520, 'idle']];
    for (const [ms, pose, sonido] of pasos) {
      await sleep(Math.max(0, t0 + ms - performance.now()));
      if (S !== escena || escena.skipping) break;
      k.pose = pose;
      if (sonido) SND[sonido]();
      if (ms === 890) { S.shake = cae ? 5 : 2; if (!cae) k.glow = .8; }
    }
    k.pose = modo === 'caida' && !escena.skipping ? 'ko' : 'idle';
    escena.duelo = false; efecto.dead = true;
  };

  const fx = async (k, a) => { const c = a && S.cast[a];
    switch (k) {
      case 'trazo': await tercerTrazo(a); break;
      case 'shake': S.shake = 7; SND.golpe(); break; case 'flash': S.flash = .9; break;
      case 'fade': for (let f = 0; f <= 1; f += .1) { S.fade = f; await sleep(30); } for (let f = 1; f >= 0; f -= .1) { S.fade = f; await sleep(30); } S.fade = null; break;
      case 'gris': if (c) { c.grey = 1; if (!S.skipping) { SND.triste(); await sleep(400); } } break; case 'piedra': if (c) { c.grey = 2; S.shake = 3; SND.golpe(); if (!S.skipping) await sleep(600); } break;
      case 'color': if (c) { c.grey = 0; c.glow = 1; } else { Object.values(S.cast).forEach(x => { x.grey = 0; }); S.flash = .5; } SND.shing(); if (!S.skipping) await sleep(500); break;
      case 'plumas': fallFx('plumas'); break; case 'nombres': fallFx(a === 'borrar' ? 'borrar' : 'llover'); if (!S.skipping) await sleep(1200); break;
      case 'silencio': S.grey = .85; if (!S.skipping) await sleep(1400); setTimeout(() => { if (S) S.grey = 0; }, 2600); break;
      case 'sonido': (SND[a] || (() => { }))(); break;
      case 'luz': if (c) c.glow = 1.4; else S.flash = .6; SND.shing(); if (!S.skipping) await sleep(500); break;
      case 'kanji': await bigKanji(a); break; case 'rayo': rayo(a === 'negro'); if (!S.skipping) await sleep(500); break;
      case 'burbujas': S.parts.push(...Array.from({ length: 30 }, () => ({ k: 'burbuja', x: Math.random() * S.W, y: S.H + Math.random() * 30, v: .5 + Math.random(), s: Math.random() * 6 }))); break;
      case 'nube': nubeFx(); if (!S.skipping) await sleep(1200); break; case 'faroles': S.bgo = Object.assign({}, S.bgo, { faroles: 1 }); break;
      case 'nieve': if (a === 'para') S.bgo = Object.assign({}, S.bgo, { nieve: 0 }); break;
    } };
  const diario = (n) => { const txt = D().DIARIO[n - 1] || ''; return card(`<small>Diario de Ren · página ${n} de 24</small><p>«${esc(txt)}»</p>`, { cls: 'ce-diario', btn: 'Guardar página' }); };

  // ------------------------------------------------------------------ entradas públicas
  const run = async (steps, opts, chI, meta) => { open(opts); S.state = norm(loadState(opts)); S.skipping = false; CUR = { ch: chI, t: meta ? `Capítulo ${chI + 1} · ${meta.t}` : '' };
    const escena = S, st = S.state;
    let punto;
    if (chI >= 0) {
      S.capitulo = chI;
      const anterior = st.at;
      const valido = anterior?.ch === chI && Number.isInteger(anterior.step) && anterior.step >= 0 && anterior.step <= steps.length;
      punto = st.at = valido && !opts.restart ? anterior : { ch: chI, step: 0 };
      S.restaurando = true;
      const foto = punto.escena;
      if (foto && Array.isArray(foto.reparto)) {
        if (foto.fondo) await step(['bg', foto.fondo, foto.opciones]);
        if (foto.musica) await step(['music', foto.musica]);
        castSet(foto.reparto);
        for (const [id, , , gris, flota] of foto.reparto) Object.assign(S.cast[id], { grey: gris, float: flota });
      } else {
        // Compatibilidad con capítulos de partidas anteriores sin foto de la escena.
        const prev = steps.slice(0, punto.step).reverse();
        const bg = prev.find(s => s[0] === 'bg'), cast = prev.find(s => s[0] === 'cast');
        if (bg) await step(bg);
        if (cast) castSet(cast[1]);
      }
      S.restaurando = false;
    }
    const ok = await play(steps, punto);
    if (!S || S !== escena) return { done: false };
    hideBox();
    if (S.fade == null) for (let f = 0; f <= 1; f += .1) {
      S.fade = f;
      await sleep(25);
      if (S !== escena) return { done: false };
    }
    if (ok && chI >= 0) { st.at = null; st.done = Math.max(st.done || 0, chI + 1); }
    saveState();
    close();
    return { done: ok, choices: st.choices, state: st };
  };
  const chapter = async (i, opts = {}) => { const C = D() && D().CHAPTERS[i]; if (!C) return { done: true };
    const st = norm(loadState(opts)); if (!st.join.length || opts.fixRoster) { if (i === 0) { st.join = ['kaito']; st.gone = []; } else { const r = rosterAt(i, st); st.join = r.join; st.gone = r.gone; } if (!opts.state) try { localStorage.kRpgCap = JSON.stringify(st); } catch (e) { } else Object.assign(opts.state, st); }
    return run(C.steps, opts, i, C); };
  const epilogue = (opts = {}) => run(D().EPILOGUE, opts, -1);
  const trueEnd = (opts = {}) => run(D().TRUE_END, opts, -1);
  const page = async (n, opts = {}) => { open(opts); S.state = norm(loadState(opts)); S.bg = null; if (!S.state.pages.includes(n)) S.state.pages.push(n); saveState(); await diario(n); close(); };
  K.rpgEsc = { puntoGuardado, chapter, epilogue, trueEnd, play: (steps, opts = {}) => run(steps, opts, -1), page, _S: () => S, _BGF: BGF, _spr: spr, close };
})();
