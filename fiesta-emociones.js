// Kotodama: emociones de videojuego para los minijuegos de la Fiesta (G.FZ_EMO). Primero en «¡Al Cojín!».
// Nada de emojis: marcas manga dibujadas en SVG (alegría, alivio, susto, lágrimas, enojo, corona) que siguen al personaje,
// retrato que salta en la orilla al lograr algo (como los retratos de la Arena) y cinemática épica con franjas de cine,
// líneas de velocidad, retrato grande en una banda inclinada, kanji y título que golpea.
//   G.FZ_EMO.mark(st, obj, tipo, ms)            marca sobre la cabeza (sigue al personaje)
//   G.FZ_EMO.icon(tipo)                          la misma marca chica, para letreros (tags.set)
//   G.FZ_EMO.pop({ c, name, color, side, label, tipo })   retrato que salta en la orilla (no detiene el juego)
//   await G.FZ_EMO.cine(st, obj, { c, name, color, mood:'lose'|'win', title, kanji, sub, at })   cinemática (detiene)
// localStorage.kEmo = '0' la apaga (los minijuegos vuelven a lo de antes).
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const off = () => { try { return localStorage.kEmo === '0'; } catch (e) { return false; } };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let U = 0; const uid = () => 'ke' + (++U);
const portrait = (c) => c && c.pj ? 'img/fiesta/pj-cut/' + c.pj + '.webp' : (G.FZK && G.FZK.img ? G.FZK.img(c) : '');

// ---------- sonidos (sintetizados, sin archivos) ----------
const AC = () => { try { return K.sfx && K.sfx.on && K.ac && K.ac(); } catch (e) { return null; } };
const os = (t0, d, f0, f1, v, type = 'sine') => { const a = AC(); if (!a) return; const t = a.currentTime + t0, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(G.FZK?.fxOut?.(a) || a.destination); o.start(t); o.stop(t + d + .02); };
const SND = () => (window.KCINE && window.KCINE.SND) || {};
const S = {
  pop: () => { os(0, .12, 520, 1040, .07, 'triangle'); os(.06, .25, 1568, 0, .04); os(.1, .3, 2093, 0, .03); },
  joy: () => [0, 4, 7, 12, 16].forEach((s, k) => os(k * .06, .5, 523 * Math.pow(2, s / 12), 0, .05, 'triangle')),
  shock: () => { (SND().whoosh || (() => { }))(0, .3, .18); os(0, .5, 880, 220, .06, 'square'); os(.02, .5, 932, 233, .04, 'square'); (SND().taiko || (() => { }))(.12, .5); },
  sad: () => [[392, 0], [370, .3], [349, .6], [311, 1]].forEach(([f, t]) => { os(t, t > .9 ? 1.1 : .32, f, f * (t > .9 ? .97 : 1), .07, 'triangle'); os(t, .3, f / 2, 0, .04); }),
  win: () => { (SND().taiko || (() => { }))(0, .5); (SND().shing || (() => { }))(.1); [[523, 0], [659, .12], [784, .24], [1047, .4]].forEach(([f, t]) => { os(t, t > .3 ? 1.2 : .25, f, 0, .07, 'triangle'); os(t, t > .3 ? 1.2 : .25, f * 1.5, 0, .02); }); (SND().chime || (() => { }))(.6); }
};

// ---------- marcas manga dibujadas (viewBox 100x100) ----------
const spark = (x, y, r, c) => `<path d="M${x} ${y - r}Q${x + r * .12} ${y - r * .12} ${x + r} ${y}Q${x + r * .12} ${y + r * .12} ${x} ${y + r}Q${x - r * .12} ${y + r * .12} ${x - r} ${y}Q${x - r * .12} ${y - r * .12} ${x} ${y - r}Z" fill="${c}"/>`;
const note = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(-14)"><ellipse cx="0" cy="0" rx="7" ry="5.2" fill="${c}" stroke="#4a1030" stroke-width="1.6"/><path d="M6 -1V-30Q14 -26 18 -18" fill="none" stroke="#4a1030" stroke-width="3" stroke-linecap="round"/><path d="M6 -1V-30Q14 -26 18 -18" fill="none" stroke="${c}" stroke-width="1.4" stroke-linecap="round"/></g>`;
const drop = (x, y, s, c = '#5ec8ff') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -14Q9 -2 9 5A9 9 0 0 1 -9 5Q-9 -2 0 -14Z" fill="${c}" stroke="#0b4f88" stroke-width="1.8"/><ellipse transform="translate(${x} ${y}) scale(${s})" cx="-3" cy="3" rx="2" ry="3.4" fill="#fff" opacity=".85"/>`;
const MARK = {
  alegria: () => { const Gd = uid(); return `<defs><radialGradient id="${Gd}"><stop offset="0" stop-color="#fff8d0"/><stop offset="1" stop-color="#ffb81a"/></radialGradient></defs>` +
    Array.from({ length: 10 }, (_, k) => { const a = k / 10 * Math.PI * 2, r0 = 20, r1 = k % 2 ? 38 : 46; return `<path d="M${50 + Math.cos(a) * r0} ${54 + Math.sin(a) * r0}L${50 + Math.cos(a) * r1} ${54 + Math.sin(a) * r1}" stroke="url(#${Gd})" stroke-width="${k % 2 ? 3.5 : 5}" stroke-linecap="round"/>`; }).join('') +
    note(34, 64, 1, '#ff6fae') + note(64, 52, .8, '#ffd23a') + spark(78, 22, 9, '#fff6c8') + spark(20, 26, 6, '#fff'); },
  alivio: () => `<path d="M24 62Q12 62 14 50Q16 40 28 42Q30 28 46 30Q58 22 68 34Q84 32 84 46Q92 56 80 62Z" fill="#fff" stroke="#6fb6e6" stroke-width="3" stroke-linejoin="round"/>
    <path d="M34 50Q40 44 46 50M54 50Q60 44 66 50" fill="none" stroke="#3a6f99" stroke-width="3" stroke-linecap="round"/>` + spark(84, 18, 10, '#ffe27a') + spark(16, 22, 7, '#fff7c8') + spark(56, 12, 6, '#bfe8ff'),
  shock: () => `<g stroke="#2b5cff" stroke-width="3.2" stroke-linecap="round" opacity=".9"><path d="M16 8L19 22L14 34L18 50"/><path d="M28 4L31 20L26 34L30 46"/><path d="M84 8L81 22L86 34L82 50"/><path d="M72 4L69 20L74 34L70 46"/></g>
    <g fill="#ff2e3d" stroke="#5a0610" stroke-width="2.4" stroke-linejoin="round"><path d="M40 10L52 10L49 56L43 56Z"/><circle cx="46" cy="68" r="6.5"/><path d="M56 14L68 14L64 58L58 58Z" transform="rotate(8 62 36)"/><circle cx="64" cy="72" r="6" transform="rotate(8 62 36)"/></g>`,
  lagrima: () => drop(30, 40, 1.15) + drop(70, 48, 1) + drop(40, 76, .7) + drop(62, 84, .55),
  ira: () => `<g fill="none" stroke="#ff2e3d" stroke-width="7" stroke-linecap="round"><path d="M42 20Q46 40 26 42"/><path d="M58 20Q54 40 74 42"/><path d="M42 80Q46 60 26 58"/><path d="M58 80Q54 60 74 58"/></g>`,
  corona: () => { const Gd = uid(); return `<defs><linearGradient id="${Gd}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c2"/><stop offset=".45" stop-color="#f0bd4f"/><stop offset=".55" stop-color="#c98a1f"/><stop offset="1" stop-color="#8a5510"/></linearGradient></defs>
    <path d="M14 74L10 30L32 50L50 18L68 50L90 30L86 74Z" fill="url(#${Gd})" stroke="#6a3c08" stroke-width="3" stroke-linejoin="round"/><rect x="14" y="72" width="72" height="12" rx="3" fill="url(#${Gd})" stroke="#6a3c08" stroke-width="3"/>
    <circle cx="50" cy="56" r="7" fill="#e8263a" stroke="#6a0a14" stroke-width="2"/><circle cx="28" cy="62" r="4.5" fill="#2a8bff" stroke="#0a3a7a" stroke-width="1.5"/><circle cx="72" cy="62" r="4.5" fill="#2bd17f" stroke="#0b5a34" stroke-width="1.5"/>
    <circle cx="10" cy="30" r="4" fill="#fff3c2"/><circle cx="50" cy="18" r="4.5" fill="#fff3c2"/><circle cx="90" cy="30" r="4" fill="#fff3c2"/>` + spark(88, 10, 9, '#fff') + spark(14, 12, 6, '#fff6c8'); }
};
const svg = (k, cls = '') => `<svg class="kemo-svg ${cls}" viewBox="0 0 100 100" aria-hidden="true">${(MARK[k] || MARK.alegria)()}</svg>`;

// ---------- estilos (inyectados: no hace falta tocar index.html ni sw.js para el CSS) ----------
const css = `
.kemo-mark{position:fixed;z-index:310;width:74px;height:74px;margin:-74px 0 0 -37px;pointer-events:none;transform-origin:50% 100%;animation:kemoIn .45s cubic-bezier(.2,1.8,.4,1) both;filter:drop-shadow(0 3px 3px #0007)}
.kemo-mark.out{animation:kemoOut .3s ease-in forwards}
.kemo-mark.alegria .kemo-svg{animation:kemoSpin 1.6s linear infinite}.kemo-mark.shock{animation:kemoIn .3s cubic-bezier(.2,2.2,.4,1) both,kemoShake .12s linear .3s 6}
.kemo-mark.lagrima .kemo-svg{animation:kemoFall 1s ease-in infinite}.kemo-mark.ira .kemo-svg{animation:kemoThrob .45s ease-in-out infinite}
.kemo-mark.corona{width:86px;height:86px;margin:-86px 0 0 -43px}.kemo-mark.corona .kemo-svg{animation:kemoBob 1.4s ease-in-out infinite}
.kemo-svg{width:100%;height:100%;display:block;overflow:visible}
.fz-tag .kemo-svg{display:inline-block;width:1.5em;height:1.5em;vertical-align:-.4em}
@keyframes kemoIn{0%{transform:scale(0) rotate(-20deg);opacity:0}100%{transform:scale(1);opacity:1}}
@keyframes kemoOut{to{transform:scale(.2) translateY(-30px);opacity:0}}
@keyframes kemoSpin{0%{transform:rotate(0) scale(1)}50%{transform:rotate(8deg) scale(1.08)}100%{transform:rotate(0) scale(1)}}
@keyframes kemoShake{0%,100%{translate:0}25%{translate:-4px 0}75%{translate:4px 0}}
@keyframes kemoFall{0%{transform:translateY(-6px);opacity:0}30%{opacity:1}100%{transform:translateY(14px);opacity:.2}}
@keyframes kemoThrob{50%{transform:scale(1.18)}}
@keyframes kemoBob{50%{transform:translateY(-6px) rotate(3deg)}}
.kemo-pop{position:fixed;z-index:312;display:flex;align-items:center;gap:0;pointer-events:none;--c:#ffb800}
.kemo-pop.l{left:10px}.kemo-pop.r{right:10px;flex-direction:row-reverse}
.kemo-pop .kp-c{position:relative;width:78px;height:78px;border-radius:50%;background:radial-gradient(circle at 50% 40%,#fff 0,#fff6dc 45%,var(--c) 100%);border:4px solid #fff;box-shadow:0 0 0 3px var(--c),0 6px 16px #0008;overflow:hidden;animation:kpIn .5s cubic-bezier(.2,1.7,.4,1) both}
.kemo-pop .kp-c img{position:absolute;left:-6%;top:4%;width:112%;height:112%;object-fit:cover;object-position:50% 12%}
.kemo-pop .kp-c::after{content:'';position:absolute;inset:0;border-radius:50%;background:repeating-conic-gradient(from 0deg,#fff0 0 7deg,#fff9 7deg 9deg);mix-blend-mode:screen;animation:kpRays .5s ease-out both}
.kemo-pop .kp-m{position:absolute;top:-30px;width:50px;height:50px;animation:kemoIn .45s .15s cubic-bezier(.2,1.8,.4,1) both}.kemo-pop.l .kp-m{left:50px}.kemo-pop.r .kp-m{right:50px}
.kemo-pop .kp-t{font:italic 900 19px/1 'Baloo 2',system-ui,sans-serif;color:#fff;padding:8px 14px 7px;background:linear-gradient(90deg,var(--c),#1b1030);-webkit-text-stroke:.6px #0008;text-shadow:0 2px 0 #0009;white-space:nowrap;transform:skewX(-14deg);animation:kpBand .45s .1s cubic-bezier(.2,1.4,.4,1) both;box-shadow:0 4px 10px #0007}
.kemo-pop.l .kp-t{margin-left:-6px;clip-path:polygon(0 0,100% 0,94% 100%,0 100%)}.kemo-pop.r .kp-t{margin-right:-6px;background:linear-gradient(270deg,var(--c),#1b1030);clip-path:polygon(6% 0,100% 0,100% 100%,0 100%)}
.kemo-pop .kp-t small{display:block;font:800 11px/1.2 system-ui,sans-serif;font-style:normal;opacity:.9;margin-top:2px}
.kemo-pop.out{animation:kpOut .35s ease-in forwards}
@keyframes kpIn{0%{transform:scale(0) rotate(-40deg)}100%{transform:scale(1)}}
@keyframes kpRays{0%{opacity:1;transform:scale(1.6) rotate(-30deg)}100%{opacity:0;transform:scale(1) rotate(0)}}
@keyframes kpBand{0%{transform:skewX(-14deg) scaleX(0);transform-origin:0 50%}100%{transform:skewX(-14deg) scaleX(1)}}
@keyframes kpOut{to{opacity:0;transform:translateY(-20px) scale(.8)}}
.kemo-cine{position:fixed;inset:0;z-index:330;pointer-events:none;overflow:hidden;--c:#ffb800;--c2:#7a1d00}
.kemo-cine .kc-bar{position:absolute;left:0;right:0;height:11vh;background:#05030a;transition:transform .35s cubic-bezier(.3,1.2,.4,1)}
.kemo-cine .kc-bar.t{top:0;transform:translateY(-100%)}.kemo-cine .kc-bar.b{bottom:0;transform:translateY(100%)}
.kemo-cine.on .kc-bar{transform:none}
.kemo-cine .kc-spd{position:absolute;inset:-20%;background:repeating-conic-gradient(from 0deg at 50% 50%,#fff0 0deg 2.2deg,var(--sl) 2.2deg 3deg,#fff0 3deg 5.1deg);-webkit-mask:radial-gradient(circle at 50% 50%,#0000 22%,#000 55%);mask:radial-gradient(circle at 50% 50%,#0000 22%,#000 55%);opacity:0;transition:opacity .25s;animation:kcSpd .18s steps(2) infinite}
.kemo-cine.on .kc-spd{opacity:.75}
.kemo-cine .kc-tint{position:absolute;inset:0;background:var(--tint);opacity:0;transition:opacity .4s;mix-blend-mode:multiply}
.kemo-cine.on .kc-tint{opacity:1}
.kemo-cine .kc-flash{position:absolute;inset:0;background:#fff;opacity:0}
.kemo-cine.hit .kc-flash{animation:kcFlash .35s ease-out}
.kemo-cine .kc-band{position:absolute;left:-10%;right:-10%;top:50%;height:min(34vh,250px);margin-top:calc(min(34vh,250px)/-2);transform:rotate(-7deg) translateX(-120%);background:linear-gradient(100deg,var(--c2) 0,var(--c) 45%,var(--c2) 100%);box-shadow:0 0 0 4px #fff,0 0 0 8px #0a0612,0 18px 40px #000a;transition:transform .45s cubic-bezier(.2,1.3,.35,1)}
.kemo-cine.on .kc-band{transform:rotate(-7deg) translateX(0)}
.kemo-cine.bye .kc-band{transform:rotate(-7deg) translateX(120%);transition:transform .35s cubic-bezier(.6,0,.8,.4)}
.kemo-cine .kc-band::before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(90deg,#fff1 0 2px,#0000 2px 26px);animation:kcSlide .5s linear infinite}
.kemo-cine .kc-rays{position:absolute;left:24%;top:50%;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;background:repeating-conic-gradient(from 0deg,#fff0 0 8deg,#fff5 8deg 13deg);animation:kcRot 6s linear infinite;opacity:0;transition:opacity .5s}
.kemo-cine.win.on .kc-rays{opacity:1}
.kemo-cine .kc-por{position:absolute;left:4%;bottom:-6%;height:150%;transform:rotate(7deg) translateX(-60%);opacity:0;transition:transform .55s .08s cubic-bezier(.2,1.5,.35,1),opacity .2s .08s;filter:drop-shadow(6px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(5px 0 0 var(--pc)) drop-shadow(0 10px 14px #000a)}
.kemo-cine.on .kc-por{transform:rotate(7deg) translateX(0);opacity:1}
.kemo-cine.lose .kc-por{filter:drop-shadow(6px 0 0 #cfe0ff) drop-shadow(5px 0 0 var(--pc)) drop-shadow(0 10px 14px #000a) saturate(.55) brightness(.85) hue-rotate(-8deg)}
.kemo-cine.lose.on .kc-por{animation:kcTremble .09s linear .6s 9}
.kemo-cine .kc-pm{position:absolute;width:min(15vh,120px);height:min(15vh,120px);left:calc(4% + min(27vh,210px));top:-30%;transform:rotate(7deg) scale(0);transition:transform .4s .5s cubic-bezier(.2,1.8,.4,1)}
.kemo-cine.on .kc-pm{transform:rotate(7deg) scale(1)}
.kemo-cine .kc-gloom{position:absolute;left:3%;top:0;width:min(46vh,340px);height:60%;background:repeating-linear-gradient(90deg,#1d2f8a 0 3px,#0000 3px 13px);-webkit-mask:linear-gradient(#000,#0000);mask:linear-gradient(#000,#0000);opacity:0;transform:rotate(7deg);transition:opacity .6s .7s}
.kemo-cine.lose.on .kc-gloom{opacity:.75}
.kemo-cine .kc-txt{position:absolute;left:38%;right:4%;top:50%;transform:translateY(-50%) rotate(-7deg);text-align:center}
.kemo-cine .kc-kan{position:absolute;right:6%;top:50%;transform:translateY(-50%) rotate(-7deg) scale(3);opacity:0;font:900 min(30vh,220px)/1 'Yuji Syuku','Hiragino Mincho ProN','Yu Mincho',serif;color:#fff;opacity:0;transition:transform .5s .15s cubic-bezier(.2,1.4,.4,1),opacity .3s .15s;-webkit-text-stroke:2px #0003}
.kemo-cine.on .kc-kan{opacity:.18;transform:translateY(-50%) rotate(-7deg) scale(1)}
.kemo-cine .kc-ttl{display:inline-block;font:italic 900 clamp(34px,9vmin,92px)/1 'Baloo 2',system-ui,sans-serif;letter-spacing:.01em;color:#fff;-webkit-text-stroke:3px #1a0a12;paint-order:stroke fill;text-shadow:0 6px 0 #1a0a12,0 0 30px var(--c);transform:scale(3);opacity:0;transition:transform .32s .32s cubic-bezier(.3,1.7,.5,1),opacity .1s .32s;white-space:nowrap}
.kemo-cine.win .kc-ttl{background:linear-gradient(#fffbe6 0,#ffe27a 45%,#ffb21a 55%,#fff3c2 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.kemo-cine.on .kc-ttl{transform:scale(1);opacity:1}
.kemo-cine .kc-sub{margin-top:.5em;font:800 clamp(14px,3.2vmin,26px)/1.1 'Baloo 2',system-ui,sans-serif;color:#fff;text-shadow:0 2px 0 #0009;opacity:0;transform:translateX(40px);transition:all .35s .55s ease-out}
.kemo-cine.on .kc-sub{opacity:1;transform:none}
.kemo-cine .kc-sp{position:absolute;width:28px;height:28px;opacity:0}
.kemo-cine.on .kc-sp{animation:kcTw 1.2s ease-in-out infinite}
.kemo-cine .kc-rain{position:absolute;top:-10%;width:2px;height:60px;background:linear-gradient(#9fc4ff00,#9fc4ffcc);animation:kcRain .7s linear infinite;opacity:0}
.kemo-cine.lose.on .kc-rain{opacity:1}
.kemo-cine.bye .kc-txt,.kemo-cine.bye .kc-kan,.kemo-cine.bye .kc-por,.kemo-cine.bye .kc-pm{opacity:0;transition:opacity .25s}
@keyframes kcSpd{50%{transform:rotate(1.4deg)}}
@keyframes kcSlide{to{background-position:26px 0}}
@keyframes kcRot{to{transform:rotate(360deg)}}
@keyframes kcFlash{0%{opacity:.85}100%{opacity:0}}
@keyframes kcTremble{0%,100%{translate:0}50%{translate:5px 0}}
@keyframes kcTw{0%,100%{opacity:0;transform:scale(.3) rotate(0)}50%{opacity:1;transform:scale(1) rotate(45deg)}}
@keyframes kcRain{0%{transform:translateY(0) rotate(12deg)}100%{transform:translateY(130vh) rotate(12deg)}}
@media (orientation:portrait){.kemo-cine .kc-band{height:min(26vh,230px);margin-top:calc(min(26vh,230px)/-2)}.kemo-cine .kc-txt{left:30%}.kemo-cine .kc-por{left:-4%}.kemo-cine .kc-ttl{font-size:clamp(28px,8.6vw,64px)}}
`;
const addCss = () => { if (document.getElementById('kemo-css')) return; const s = document.createElement('style'); s.id = 'kemo-css'; s.textContent = css; document.head.appendChild(s); };

// posición en pantalla de lo alto de un personaje
const V = () => (V.v || (V.v = new (T().Vector3)()));
const screenOf = (st, obj, up) => { const v = V(); obj.getWorldPosition(v); v.y += up ?? ((obj.userData && obj.userData.tagY) || 1.6) + .25; v.project(st.cam); const r = st.r.domElement.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - (v.y + 1) / 2) * r.height, vis: v.z < 1 }; };

// ---------- marca sobre la cabeza que sigue al personaje ----------
const live = new Set();
const FACE = { alegria: 'happy', alivio: 'smile', shock: 'shock', lagrima: 'cry', ira: 'angry', corona: 'win' };
const mark = (st, obj, k, ms = 1500) => { if (!obj) return null; addCss(); if (obj.userData.mood && FACE[k]) obj.userData.mood(FACE[k], ms / 1000 + .3); const e = document.createElement('div'); e.className = 'kemo-mark ' + k; e.innerHTML = svg(k); document.body.appendChild(e);
  const it = { e, end: performance.now() + ms, st, obj }; live.add(it);
  const tick = () => { if (!live.has(it)) return; if (!e.isConnected || !st.r || !st.r.domElement.isConnected) { live.delete(it); e.remove(); return; }
    const p = screenOf(st, obj); e.style.left = p.x + 'px'; e.style.top = p.y + 'px'; e.style.visibility = p.vis && obj.visible !== false ? '' : 'hidden';
    if (performance.now() > it.end && !e.classList.contains('out')) { e.classList.add('out'); setTimeout(() => { live.delete(it); e.remove(); }, 320); }
    requestAnimationFrame(tick); }; tick(); return it; };
const clear = () => { live.forEach(it => it.e.remove()); live.clear(); document.querySelectorAll('.kemo-pop,.kemo-cine').forEach(e => e.remove()); };

// ---------- retrato que salta en la orilla (como los de la Arena); no detiene el juego ----------
const pops = { l: [], r: [] };
const pop = (o) => { addCss(); const side = o.side === 'r' ? 'r' : 'l', e = document.createElement('div'); e.className = 'kemo-pop ' + side; e.style.setProperty('--c', o.color || '#ffb800');
  const slot = [0, 1, 2, 3].find(k => !pops[side][k]) ?? 0; pops[side][slot] = e; e.style.top = `calc(${o.top ?? 22}% + ${slot * 96}px)`;
  e.innerHTML = `<div class="kp-c"><img src="${esc(portrait(o.c))}" alt=""></div><div class="kp-t">${esc(o.label || '')}${o.name ? `<small>${esc(o.name)}</small>` : ''}</div><div class="kp-m">${svg(o.tipo || 'alegria')}</div>`;
  document.body.appendChild(e); S[o.snd || 'pop'] && S[o.snd || 'pop']();
  setTimeout(() => { e.classList.add('out'); setTimeout(() => { e.remove(); if (pops[side][slot] === e) pops[side][slot] = null; }, 360); }, o.ms || 1500); return e; };

// ---------- cinemática épica (detiene el juego mientras dura) ----------
// La cámara se acerca al personaje (franjas de cine, líneas de velocidad) y entra una banda inclinada
// con su retrato grande, el kanji y el título que golpea. mood 'lose' = tonos azules, temblor, lluvia y líneas
// de tristeza; 'win' = dorado, rayos que giran, corona y destellos.
const cine = async (st, obj, o = {}) => { addCss(); const TH = T(), win = o.mood === 'win'; if (obj && obj.userData.mood) obj.userData.mood(win ? 'win' : 'cry', (o.ms || 2000) / 1000 + 1.2);
  const pal = win ? { c: '#ffb21a', c2: '#a3220d', sl: '#fff6', tint: 'radial-gradient(circle at 50% 45%,#fff0 30%,#ffb84a55 100%)' } : { c: '#4b6bff', c2: '#160c3a', sl: '#c8d6ff66', tint: 'radial-gradient(circle at 50% 45%,#fff0 25%,#2a2f6acc 100%)' };
  const w = document.createElement('div'); w.className = 'kemo-cine ' + (win ? 'win' : 'lose'); ['c', 'c2', 'sl', 'tint'].forEach(k => w.style.setProperty('--' + k, pal[k])); w.style.setProperty('--pc', o.color || '#fff');
  const sps = win ? Array.from({ length: 9 }, (_, k) => `<i class="kc-sp" style="left:${8 + Math.random() * 84}%;top:${12 + Math.random() * 76}%;animation-delay:${(k * .13).toFixed(2)}s"><svg class="kemo-svg" viewBox="0 0 100 100">${spark(50, 50, 48, k % 2 ? '#fff' : '#ffe27a')}</svg></i>`).join('') : '';
  const rain = win ? '' : Array.from({ length: 26 }, (_, k) => `<i class="kc-rain" style="left:${(k * 3.9 + Math.random() * 3).toFixed(1)}%;animation-delay:${(-Math.random() * .7).toFixed(2)}s;animation-duration:${(.5 + Math.random() * .4).toFixed(2)}s"></i>`).join('');
  w.innerHTML = `<div class="kc-tint"></div><div class="kc-spd"></div><div class="kc-rays"></div>${rain}
    <div class="kc-band"><div class="kc-kan">${esc(o.kanji || (win ? '王' : '落'))}</div><div class="kc-gloom"></div><img class="kc-por" src="${esc(portrait(o.c))}" alt=""><div class="kc-pm">${svg(win ? 'corona' : 'shock')}</div>
      <div class="kc-txt"><div class="kc-ttl">${esc(o.title || '')}</div><div class="kc-sub">${o.subHtml || esc(o.sub || '')}</div></div></div>${sps}<div class="kc-flash"></div><div class="kc-bar t"></div><div class="kc-bar b"></div>`;
  // cámara: se acerca al personaje desde donde estaba (a mano, no depende de los cuadros por segundo)
  const at = obj ? obj.getWorldPosition(new TH.Vector3()) : new TH.Vector3(); const a0 = st.camAt.clone(), p0 = st.camP.clone(), side = p0.clone().sub(at).setY(0); if (side.lengthSq() < .01) side.set(0, 0, 1); side.normalize();
  const tgt = at.clone().setY(at.y + .85), dist = o.dist || 3.4, p1 = at.clone().addScaledVector(side, dist).setY(at.y + (win ? 1.1 : 1.9));
  const glide = (ms, fn) => st.tween(ms, (k) => { fn(k * k * (3 - 2 * k)); st.camT.copy(st.camP); });
  if (obj && o.faceCam !== false && G.FZK && G.FZK.faceTo) try { G.FZK.faceTo(obj, p1.x, p1.z, 300); } catch (e) { }
  (SND().whoosh || (() => { }))(0, .4, .22);
  await glide(520, (k) => { st.camAt.lerpVectors(a0, tgt, k); st.camP.lerpVectors(p0, p1, k); });
  if (o.onClose) try { o.onClose(); } catch (e) { }
  // banda con retrato
  document.body.appendChild(w); void w.offsetWidth; w.classList.add('on'); setTimeout(() => { w.classList.add('hit'); (win ? S.win : S.shock)(); }, 320); if (!win) setTimeout(S.sad, 900);
  if (obj) mark(st, obj, win ? 'alegria' : 'lagrima', (o.ms || 2300) + 300);
  // mientras tanto la cámara sigue moviéndose un poco: gira alrededor si gana, se hunde despacio si pierde
  const hold = o.ms || 2300, p2 = p1.clone();
  await glide(hold, (k) => { if (win) { const a = k * .9; const v = p1.clone().sub(at); const c = Math.cos(a), s = Math.sin(a); st.camP.set(at.x + v.x * c - v.z * s, p1.y + k * .3, at.z + v.x * s + v.z * c); }
    else { st.camP.lerpVectors(p2, at.clone().addScaledVector(side, dist * .78).setY(at.y + 2.4), k); } st.camAt.copy(tgt); });
  w.classList.add('bye'); w.classList.remove('on'); (SND().back || (() => { }))(0);
  await sleep(380); w.remove();
};

G.FZ_EMO = { mark, icon: (k) => svg(k), pop, cine, clear, off, S, portrait };
})();
