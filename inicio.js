// inicio.js — pantalla inicial estilo consola: paisaje animado según la hora, logo que rebota,
// «Toca para empezar», cursor de selección, sonidos de menú sintetizados y transición de círculo.
// Todo con transform/opacity (rápido en iPad/iPhone) y respetando «Sonidos: Silencio» y «reducir movimiento».
(() => {
const T = K.ini = {};
const sfx = K.sfx;
// ---------- sonidos de menú (osciladores, sin archivos) ----------
const ok = () => sfx.on && K.ac && K.ac();
const sweep = (t0, dur, f0, f1, vol = .12) => { const a = ok(); if (!a) return; const len = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / len);
  const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4; const t = a.currentTime + t0;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); const g = a.createGain(); g.gain.value = vol; s.connect(f).connect(g).connect(a.destination); s.start(t); };
Object.assign(sfx, {
  // toque general: un «pop» redondo que sube (antes era un pitido plano)
  tap() { if (!ok()) return; K.tone(520, 0, .07, 'sine', .11, 900); K.tone(1040, .015, .05, 'triangle', .04); },
  move() { if (!ok()) return; K.tone(1180, 0, .045, 'square', .035); K.tone(1770, .03, .05, 'triangle', .05); },
  select() { if (!ok()) return; K.tone(784, 0, .08, 'square', .05); K.tone(1175, .065, .16, 'square', .05); K.tone(2349, .09, .3, 'sine', .05); K.tone(1568, .11, .25, 'triangle', .07); },
  back() { if (!ok()) return; K.tone(740, 0, .07, 'square', .045, 600); K.tone(494, .07, .14, 'triangle', .1, 380); },
  whoosh() { sweep(0, .38, 300, 3200, .16); },
  pop() { if (!ok()) return; K.tone(300, 0, .09, 'sine', .14, 1200); },
  start() { if (!ok()) return; [523, 659, 784, 1047].forEach((f, i) => K.tone(f, i * .075, .16, 'square', .045)); [1319, 1568, 2093].forEach(f => K.tone(f, .34, .7, 'triangle', .06)); K.tone(2637, .4, .6, 'sine', .03); sweep(.3, .5, 2000, 6000, .05); },
  hanko() { if (!ok()) return; K.noise(0, .18, .5, 180); K.tone(110, 0, .22, 'sine', .3, 55); }
});

// ---------- hora del día ----------
const phase = () => { const h = new Date().getHours(); return h >= 6 && h < 17 ? 'day' : h >= 17 && h < 19 ? 'dusk' : 'night'; };
const PAL = {
  day: { sky: ['#6cc7ff', '#a9e2ff', '#fff3d6'], far: '#8fb7e8', snow: '#ffffff', mid: '#7fd37a', mid2: '#5fbf63', front: '#9be38a', tree: '#ffb3cb', sun: 'sun' },
  dusk: { sky: ['#5b6fd6', '#ff9a8b', '#ffd59a'], far: '#9a87c9', snow: '#ffe6ee', mid: '#7aa86e', mid2: '#5f8f5c', front: '#94c47c', tree: '#ff9fb8', sun: 'sunset' },
  night: { sky: ['#141a46', '#2c3a8a', '#6a5fb0'], far: '#36407e', snow: '#cfd6ff', mid: '#2f5a63', mid2: '#244a54', front: '#3c7068', tree: '#d48fb7', sun: 'moon' }
};
const cloud = (w, o) => `<svg viewBox="0 0 200 90" width="${w}" style="opacity:${o}"><path d="M30 78h140a26 26 0 0 0 2-52 34 34 0 0 0-62-12 26 26 0 0 0-42 14A24 24 0 0 0 30 78z" fill="#fff"/><path d="M30 78h140a26 26 0 0 0 20-10H18a24 24 0 0 0 12 10z" fill="#dfeefe"/></svg>`;
T.scene = () => {
  const ph = phase(), p = PAL[ph], night = ph === 'night';
  const stars = night ? Array.from({ length: 34 }, (_, i) => `<i class="ti-star" style="left:${(i * 37.7) % 100}%;top:${(i * 23.3) % 46}%;animation-delay:${(i % 7) * -.45}s;transform:scale(${.5 + (i % 3) * .3})"></i>`).join('') : '';
  const lum = p.sun === 'moon'
    ? `<div class="ti-moon"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#fff6d1"/><circle cx="38" cy="40" r="7" fill="#efe2b0"/><circle cx="60" cy="62" r="10" fill="#efe2b0"/><circle cx="64" cy="34" r="4" fill="#efe2b0"/></svg></div>`
    : `<div class="ti-sun ${p.sun}"><div class="ti-rays"></div><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="36" fill="${p.sun === 'sun' ? '#ffd84a' : '#ffb15a'}"/><circle cx="50" cy="50" r="28" fill="${p.sun === 'sun' ? '#ffe680' : '#ffc77a'}"/></svg></div>`;
  const clouds = [[230, .95, 12, 78, -20], [160, .8, 26, 96, -55], [300, .9, 6, 120, -80], [130, .7, 34, 70, -10]].map(([w, o, top, dur, del]) => `<div class="ti-cloud" style="top:${top}%;animation-duration:${dur}s;animation-delay:${del}s">${cloud(w, night ? o * .35 : o)}</div>`).join('');
  const petals = Array.from({ length: 12 }, (_, i) => `<i class="ti-petal" style="left:${(i * 8.7 + 3) % 100}%;animation-duration:${9 + (i % 5) * 2.2}s;animation-delay:${-i * 1.7}s;--dx:${(i % 2 ? 1 : -1) * (40 + i * 6)}px"></i>`).join('');
  const blossoms = (pts) => pts.map(([x, y, r]) => `<g><rect x="${x - 3}" y="${y}" width="6" height="${r * 1.2}" rx="3" fill="#7a4a3a"/><circle cx="${x}" cy="${y}" r="${r}" fill="${p.tree}"/><circle cx="${x - r * .35}" cy="${y - r * .3}" r="${r * .45}" fill="#fff" opacity=".35"/></g>`).join('');
  return `<div class="ti-bg ti-${ph}" aria-hidden="true" style="--s0:${p.sky[0]};--s1:${p.sky[1]};--s2:${p.sky[2]}">
    <div class="ti-dots"></div>${stars}${lum}${clouds}
    <svg class="ti-land" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice">
      <path d="M-20 600 L220 470 L400 530 L560 360 L640 300 L720 360 L900 500 L1060 440 L1220 520 V800 H-20Z" fill="${p.far}"/>
      <path d="M560 360 L640 300 L720 360 L694 372 L670 356 L646 376 L620 356 L596 374Z" fill="${p.snow}"/>
      <g class="ti-hill-mid"><path d="M-20 640 Q200 560 430 615 T860 600 T1220 585 V800 H-20Z" fill="${p.mid}"/>
        <g transform="translate(985 520)"><rect x="-8" y="0" width="16" height="70" fill="#8a2b26"/><path d="M-46 8 H46 L30 -6 H-30Z" fill="#c9372f"/><rect x="-30" y="8" width="60" height="16" fill="#f3e6d0"/><path d="M-40 30 H40 L26 18 H-26Z" fill="#c9372f"/><rect x="-24" y="30" width="48" height="16" fill="#f3e6d0"/><path d="M-36 52 H36 L22 40 H-22Z" fill="#c9372f"/><rect x="-20" y="52" width="40" height="22" fill="#f3e6d0"/><rect x="-6" y="60" width="12" height="14" fill="#8a2b26"/><path d="M0 -26 V-6" stroke="#c9a23a" stroke-width="4"/><circle cx="0" cy="-28" r="4" fill="#ffd84a"/></g>
        ${blossoms([[860, 585, 22], [1110, 570, 26], [380, 600, 20]])}</g>
      <g class="ti-hill-front"><path d="M-20 712 Q300 640 600 700 T1220 690 V800 H-20Z" fill="${p.front}"/><path d="M-20 740 Q320 690 640 735 T1220 730 V800 H-20Z" fill="${p.mid2}" opacity=".55"/>
        <g transform="translate(170 628)"><path d="M-48 0 Q0 -12 48 0 L44 10 Q0 0 -44 10Z" fill="#e2483d"/><rect x="-40" y="14" width="80" height="8" fill="#e2483d"/><rect x="-32" y="6" width="9" height="72" fill="#e2483d"/><rect x="23" y="6" width="9" height="72" fill="#e2483d"/><rect x="-4" y="10" width="8" height="12" fill="#e2483d"/><rect x="-35" y="74" width="15" height="6" fill="#3b2b2b"/><rect x="20" y="74" width="15" height="6" fill="#3b2b2b"/></g>
        ${blossoms([[70, 690, 24], [300, 680, 18], [720, 700, 22], [1180, 700, 20]])}
        ${Array.from({ length: 16 }, (_, i) => `<circle cx="${(i * 79) % 1200 + 20}" cy="${745 + (i * 13) % 40}" r="5" fill="${['#fff', '#ffe36b', '#ffb3cb'][i % 3]}"/>`).join('')}</g>
    </svg>${petals}</div>`;
};

// ---------- logo con letras que rebotan ----------
T.logo = () => `<div class="ti-logo"><div class="ti-hanko">言<br>霊</div><h1 class="ti-word" aria-label="Kotodama">${[...'Kotodama'].map((c, i) => `<span style="--i:${i}">${c}</span>`).join('')}</h1></div>`;
T.speakerBtn = () => `<button class="ti-mute${sfx.on ? '' : ' off'}" id="tiMute" aria-label="Sonidos">${'<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#fff" stroke="#2b2340" stroke-width="1.8" stroke-linejoin="round"/>'}${sfx.on ? '<path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="#2b2340" stroke-width="2" stroke-linecap="round"/>' : '<path d="M16 9l5 6M21 9l-5 6" stroke="#e8453c" stroke-width="2.4" stroke-linecap="round"/>'}</svg></button>`;

// ---------- banderas dibujadas (sin emojis) ----------
const FLAG = {
  ja: '<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#d7262f"/>',
  en: '<rect width="30" height="20" fill="#fff"/>' + [0, 2, 4, 6, 8, 10, 12].map(i => `<rect y="${i * 20 / 13}" width="30" height="${20 / 13}" fill="#c8323a"/>`).join('') + '<rect width="13" height="10.8" fill="#2c3f86"/>' + [[2.5, 2.2], [6.5, 2.2], [10.5, 2.2], [4.5, 5.4], [8.5, 5.4], [2.5, 8.6], [6.5, 8.6], [10.5, 8.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="#fff"/>`).join(''),
  zh: '<rect width="30" height="20" fill="#e02a20"/><path d="M6 2.6l1.2 3.6H11L8 8.4l1.1 3.6L6 9.8 2.9 12 4 8.4 1 6.2h3.8z" fill="#ffde00"/>' + [[12, 2], [14, 4.5], [14, 7.5], [12, 10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="#ffde00"/>`).join(''),
  fr: '<rect width="10" height="20" fill="#2a4fa3"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#e4323c"/>',
  it: '<rect width="10" height="20" fill="#1f9a52"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#d9333d"/>',
  pt: '<rect width="30" height="20" fill="#1e9a4a"/><path d="M15 2.5L27 10 15 17.5 3 10z" fill="#ffd21f"/><circle cx="15" cy="10" r="4.4" fill="#22408c"/><path d="M10.8 9.2q4.2-1.4 8.4.9" stroke="#fff" stroke-width=".9" fill="none"/>'
};
T.flag = (l) => FLAG[l] ? `<svg class="ti-flag" viewBox="0 0 30 20"><clipPath id="fc${l}"><rect width="30" height="20" rx="4"/></clipPath><g clip-path="url(#fc${l})">${FLAG[l]}</g><rect width="30" height="20" rx="4" fill="none" stroke="rgba(0,0,0,.25)"/></svg>` : '';
Object.keys(K.LANGS).forEach(l => { K.LANGS[l].flagE = K.LANGS[l].flag; K.LANGS[l].flag = T.flag(l); });

// ---------- iconos de menú dibujados (degradado, contorno y brillo, estilo consola) ----------
let gid = 0;
const ico = (inner, c0, c1) => { const id = 'tg' + (++gid); return `<svg class="ti-ico" viewBox="0 0 100 100"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs><g transform="translate(0 5)" opacity=".25">${inner.replace(/FILL/g, '#000').replace(/HL/g, 'none')}</g>${inner.replace(/FILL/g, `url(#${id})`).replace(/HL/g, 'rgba(255,255,255,.55)')}</svg>`; };
const OL = 'stroke="#2b2340" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const ICON = {
  parchis: () => ico(`<rect x="12" y="12" width="76" height="76" rx="12" fill="FILL" ${OL}/><rect x="17" y="17" width="26" height="26" rx="6" fill="#e8453c"/><rect x="57" y="17" width="26" height="26" rx="6" fill="#3d8bff"/><rect x="17" y="57" width="26" height="26" rx="6" fill="#ffc83d"/><rect x="57" y="57" width="26" height="26" rx="6" fill="#2fb86a"/><path d="M50 36 L64 50 L50 64 L36 50Z" fill="#fff" ${OL.replace('5', '3')}/><circle cx="30" cy="30" r="6" fill="#fff"/><circle cx="70" cy="70" r="6" fill="#fff"/><path d="M18 22 Q40 14 70 16" stroke="HL" stroke-width="5" fill="none" stroke-linecap="round"/>`, '#fff6e6', '#f2d7a8'),
  domino: () => ico(`<rect x="28" y="8" width="44" height="84" rx="10" fill="FILL" ${OL} transform="rotate(12 50 50)"/><g transform="rotate(12 50 50)"><path d="M32 50h36" stroke="#2b2340" stroke-width="4"/><circle cx="40" cy="22" r="5" fill="#2b2340"/><circle cx="60" cy="38" r="5" fill="#2b2340"/><circle cx="50" cy="30" r="5" fill="#2b2340"/>${[[40, 62], [60, 62], [40, 80], [60, 80], [50, 71]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#2b2340"/>`).join('')}<path d="M36 14 H62" stroke="HL" stroke-width="5" stroke-linecap="round"/></g>`, '#ffffff', '#e9e1d2'),
  chess: () => ico(`<path d="M30 88 H72 L68 74 H34Z" fill="FILL" ${OL}/><path d="M36 74 C34 60 44 54 46 46 C38 50 30 50 26 44 C24 36 36 26 44 16 L48 8 L54 16 C66 20 74 34 72 52 C71 62 66 68 66 74Z" fill="FILL" ${OL}/><circle cx="50" cy="28" r="4" fill="#fff"/><path d="M52 14 C62 18 68 28 68 40" stroke="HL" stroke-width="5" fill="none" stroke-linecap="round"/>`, '#5a6390', '#1d2238'),
  dice: () => ico(`<path d="M18 30 L50 16 L82 30 L82 70 L50 86 L18 70Z" fill="FILL" ${OL}/><path d="M18 30 L50 44 L82 30 M50 44 V86" fill="none" ${OL.replace('5', '4')}/><circle cx="50" cy="30" r="5" fill="#2b2340"/><circle cx="30" cy="50" r="4.5" fill="#e8453c"/><circle cx="38" cy="66" r="4.5" fill="#e8453c"/><circle cx="62" cy="54" r="4.5" fill="#e8453c"/><circle cx="72" cy="66" r="4.5" fill="#e8453c"/><circle cx="62" cy="70" r="4.5" fill="#e8453c"/><path d="M30 28 L48 21" stroke="HL" stroke-width="5" stroke-linecap="round"/>`, '#ffffff', '#e3d9f2'),
  fiesta: () => ico(`<path d="M50 8 L61 36 L91 37 L67 56 L76 86 L50 69 L24 86 L33 56 L9 37 L39 36Z" fill="FILL" ${OL}/><circle cx="42" cy="48" r="4" fill="#2b2340"/><circle cx="58" cy="48" r="4" fill="#2b2340"/><path d="M42 58 Q50 66 58 58" stroke="#2b2340" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M42 30 L50 14 L56 30" stroke="HL" stroke-width="5" fill="none" stroke-linecap="round"/>`, '#fff27a', '#ff9b1f'),
  arena: () => ico(`<path d="M20 80 L70 22 L82 18 L78 30 L28 88Z" fill="FILL" ${OL}/><path d="M80 80 L30 22 L18 18 L22 30 L72 88Z" fill="FILL" ${OL}/><rect x="14" y="72" width="22" height="9" rx="4" fill="#c9372f" ${OL.replace('5', '3')} transform="rotate(-48 25 76)"/><rect x="64" y="72" width="22" height="9" rx="4" fill="#c9372f" ${OL.replace('5', '3')} transform="rotate(48 75 76)"/><path d="M68 28 L40 60" stroke="HL" stroke-width="4" stroke-linecap="round"/>`, '#f1f6ff', '#9fb2d6'),
  path: () => ico(`<path d="M10 82 L38 34 L50 48 L64 26 L90 82Z" fill="FILL" ${OL}/><path d="M64 26 L72 40 L66 38 L60 44 L56 38Z" fill="#fff"/><path d="M26 86 C40 70 60 74 56 60 C52 48 70 50 72 40" stroke="#ffd23d" stroke-width="6" fill="none" stroke-dasharray="2 9" stroke-linecap="round"/><circle cx="72" cy="40" r="6" fill="#e8453c" ${OL.replace('5', '3')}/>`, '#8fe08a', '#3f9e58'),
  cards: () => ico(`<rect x="16" y="20" width="50" height="66" rx="10" fill="#ffd8e4" ${OL} transform="rotate(-12 40 52)"/><rect x="34" y="14" width="50" height="66" rx="10" fill="FILL" ${OL} transform="rotate(8 58 46)"/><text x="58" y="56" text-anchor="middle" font-size="30" font-weight="800" fill="#2b2340" transform="rotate(8 58 46)" font-family="M PLUS Rounded 1c,sans-serif">あ</text>`, '#ffffff', '#ffe9b8'),
  stamp: () => ico(`<rect x="36" y="8" width="28" height="40" rx="12" fill="#8a4b2b" ${OL}/><rect x="22" y="46" width="56" height="18" rx="6" fill="#5b3220" ${OL}/><rect x="16" y="66" width="68" height="24" rx="6" fill="FILL" ${OL}/><text x="50" y="86" text-anchor="middle" font-size="22" fill="#fff" font-family="Yuji Syuku,serif">印</text><path d="M42 14 V36" stroke="HL" stroke-width="4" stroke-linecap="round"/>`, '#ff6a5c', '#c22f27'),
  trophy: () => ico(`<path d="M28 14 H72 V40 C72 56 62 64 50 64 C38 64 28 56 28 40Z" fill="FILL" ${OL}/><path d="M28 22 H14 C14 40 22 46 30 46 M72 22 H86 C86 40 78 46 70 46" fill="none" ${OL}/><rect x="44" y="62" width="12" height="14" fill="FILL" ${OL}/><rect x="30" y="76" width="40" height="12" rx="4" fill="#8a4b2b" ${OL}/><path d="M50 26 l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#fff"/><path d="M34 20 V40" stroke="HL" stroke-width="5" stroke-linecap="round"/>`, '#fff27a', '#f2a900'),
  talk: () => ico(`<path d="M14 20 H70 Q80 20 80 30 V56 Q80 66 70 66 H40 L24 80 L28 66 H24 Q14 66 14 56 V30 Q14 20 24 20Z" fill="FILL" ${OL}/><circle cx="34" cy="43" r="5" fill="#2b2340"/><circle cx="48" cy="43" r="5" fill="#2b2340"/><circle cx="62" cy="43" r="5" fill="#2b2340"/><path d="M24 28 H54" stroke="HL" stroke-width="5" stroke-linecap="round"/>`, '#9fe0ff', '#3d8bff'),
  user: () => ico(`<circle cx="50" cy="34" r="18" fill="FILL" ${OL}/><path d="M18 88 C18 64 32 56 50 56 C68 56 82 64 82 88Z" fill="FILL" ${OL}/><path d="M40 24 Q46 20 52 22" stroke="HL" stroke-width="5" stroke-linecap="round" fill="none"/>`, '#ffb3cb', '#e8607e'),
  home: () => ico(`<path d="M12 50 L50 16 L88 50" fill="none" ${OL} stroke-width="8"/><path d="M22 46 V86 H78 V46 L50 22Z" fill="FILL" ${OL}/><rect x="42" y="60" width="16" height="26" rx="4" fill="#8a4b2b"/>`, '#ff8a7a', '#e8453c'),
  lock: () => ico(`<rect x="22" y="44" width="56" height="44" rx="10" fill="FILL" ${OL}/><path d="M34 44 V32 a16 16 0 0 1 32 0 V44" fill="none" ${OL} stroke-width="8"/><circle cx="50" cy="64" r="6" fill="#2b2340"/>`, '#ffe27a', '#e9a515'),
  flame: () => ico(`<path d="M50 8 C56 26 78 34 78 60 A28 28 0 0 1 22 60 C22 46 32 38 36 32 C38 42 42 46 46 46 C46 30 42 22 50 8Z" fill="FILL" ${OL}/><path d="M50 52 C58 60 62 64 62 72 A12 12 0 0 1 38 72 C38 66 42 62 50 52Z" fill="#ffe36b"/>`, '#ffb13a', '#ff5a1a')
};
T.ICON = ICON;
T.COLS = ['#e8453c', '#ff6fa5', '#ff9b2e', '#3d8bff', '#2fb86a', '#8e6cff', '#00b3b3'];

// «Toca para empezar»: solo al abrir la app (además desbloquea el audio en iOS con el primer toque)
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let started = false;
T.needsStart = () => !started;
T.press = (host, go) => {
  const ov = document.createElement('div'); ov.className = 'ti-press'; ov.innerHTML = `<div class="ti-pressbox"><span class="ti-tri"></span>Toca para empezar<span class="ti-tri r"></span></div>`;
  host.appendChild(ov);
  let done = false; const fire = (e) => { if (done) return; done = true; if (e) { e.preventDefault(); e.stopPropagation(); } started = true; try { K.ac() && K.ac().resume(); } catch (x) { }
    sfx.start(); ov.classList.add('out'); host.classList.add('ti-go'); setTimeout(() => { ov.remove(); go && go(); }, reduceMotion() ? 0 : 420); window.removeEventListener('keydown', key); };
  const key = (e) => { if (e.key === 'Enter' || e.key === ' ') fire(e); };
  ov.addEventListener('click', fire); window.addEventListener('keydown', key);
};

// ---------- cursor de selección y sonidos al pasar ----------
T.bindCards = (root, sel, onPick) => {
  const cards = [...root.querySelectorAll(sel)]; const cur = document.createElement('div'); cur.className = 'ti-cursor'; cur.innerHTML = '<svg viewBox="0 0 40 34"><path d="M4 4h32L20 30z" fill="#ffd23d" stroke="#2b2340" stroke-width="4" stroke-linejoin="round"/><path d="M10 8h20" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/></svg>';
  let at = -1, lock = false, ptrDown = false;
  const place = (i, quiet) => { if (i === at || !cards[i]) return; at = i; cards.forEach((c, k) => c.classList.toggle('hot', k === i)); cards[i].appendChild(cur); cur.classList.remove('bump'); void cur.offsetWidth; cur.classList.add('bump'); if (!quiet) sfx.move(); };
  cards.forEach((c, i) => {
    c.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !lock) place(i); });
    c.addEventListener('pointerdown', () => { ptrDown = true; if (!lock) place(i); setTimeout(() => ptrDown = false, 400); });
    c.addEventListener('focus', () => { if (!lock && !ptrDown) place(i); });
    c.addEventListener('click', (e) => { e.preventDefault(); if (lock) return; lock = true; place(i, true); sfx.select(); c.classList.add('picked');
      const r = c.getBoundingClientRect(); !reduceMotion() && K.burst && K.burst(r.left + r.width / 2, r.top + r.height * .35, 18);
      setTimeout(() => { lock = false; c.classList.remove('picked'); if (c.isConnected) onPick(c, i); }, reduceMotion() ? 0 : 360); });
  });
  const key = (e) => { if (!document.body.contains(root)) return window.removeEventListener('keydown', key); if (document.querySelector('.ov,.modal')) return;
    const cols = Math.max(1, Math.round(root.querySelector(sel).parentElement.clientWidth / (cards[0].offsetWidth + 12)));
    const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
    if (d) { e.preventDefault(); const n = Math.max(0, Math.min(cards.length - 1, (at < 0 ? 0 : at + d))); cards[n].focus({ preventScroll: false }); place(n); }
  };
  window.addEventListener('keydown', key);
};

// ---------- transición: círculo del color del jugador que cubre y luego descubre ----------
// Un cambio de pantalla a la vez. El escudo completo impide que un segundo
// toque atraviese el círculo o confirme una opción que aún no se ve.
let changing = false;
const guard = e => {
  if (e.type === 'keydown' && !['Enter', ' ', 'Escape', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  if (!changing && !document.querySelector('.kx-hub [data-kx].kx-go')) return;
  e.preventDefault();
  e.stopImmediatePropagation();
};
for (const type of ['pointerdown', 'click', 'keydown']) window.addEventListener(type, guard, true);
const crest = '<svg viewBox="-56 -56 112 112" fill="none" stroke="currentColor">' +
  '<circle r="51" stroke-width="2"/><circle r="46" opacity=".7"/>' +
  Array.from({length:5}, (_, i) => `<g transform="rotate(${72*i})"><path fill="currentColor" d="M0 -8 Q-23 -25 -6 -40 L0 -33 L6 -40 Q23 -25 0 -8Z"/><path d="M0 -6V-23" stroke="#9e411c" opacity=".5" stroke-width="2"/><circle cx="17" cy="-23" r="2" fill="currentColor"/></g>`).join('') +
  '<circle r="5" fill="currentColor"/></svg>';
T.iris = (x, y, col, mid) => {
  if (changing) return;
  changing = true;
  const cover = document.createElement('div');
  cover.className = 'ti-iris';
  cover.setAttribute('aria-hidden', 'true');
  const face = document.createElement('div');
  face.style.backgroundColor = col || '#342347';
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    cover.remove();
    changing = false;
  };
  // Si se cancela antes de presentar el primer fotograma, el evento
  // cancel puede no llegar. La promesa también cubre ese caso.
  const settle = (a, fn) => {
    if (a.finished) a.finished.then(fn, fn);
    else a.onfinish = a.oncancel = fn;
  };
  if (reduceMotion() || !face.animate || document.hidden) {
    try { mid(); } finally { setTimeout(close, 100); }
    return;
  }
  face.innerHTML = crest;
  cover.appendChild(face);
  document.body.appendChild(cover);
  const point = (radius, a, b) => ({ clipPath: `circle(${radius}px at ${a}px ${b}px)` });
  const full = () => point(Math.hypot(innerWidth, innerHeight) / 2 + 8, innerWidth / 2, innerHeight / 2);
  const easing = 'cubic-bezier(.45,0,.25,1)';
  let entered = false;
  const enter = () => {
    if (entered) return;
    entered = true;
    try { mid(); } catch (e) { close(); throw e; }
    if (!cover.isConnected || document.hidden) return close();
    try {
      const open = face.animate([full(), point(0, innerWidth / 2, innerHeight / 2)], { duration: 290, delay: 48, easing, fill: 'both' });
      settle(open, close);
    } catch (e) { close(); }
  };
  try {
    sfx.whoosh();
    const shut = face.animate([point(0, x, y), full()], { duration: 315, easing, fill: 'both' });
    settle(shut, enter);
  } catch (e) { enter(); }
};
T.bindMute = () => { const b = document.getElementById('tiMute'); if (!b) return; b.onclick = () => { sfx.on = !sfx.on; try { localStorage.setItem('kotodama_snd', sfx.on ? '1' : '0'); } catch (e) { } b.outerHTML = T.speakerBtn(); T.bindMute(); if (sfx.on) sfx.select(); }; };
})();

// ---------- menú principal (Inicio): todo lo construido a la vista, en mosaicos de consola ----------
(() => {
const T = K.ini, { esc } = K;
const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'; };
T.hubHTML = (P) => {
  const I = T.ICON; let ps = null; try { ps = K.planStatus(P); } catch (e) { }
  const pct = ps ? (Math.min(1, ps.min / ps.pl.min) + Math.min(1, ps.les / ps.pl.les) + (ps.revNeed ? Math.min(1, ps.rev / ps.revNeed) : 1)) / 3 : 0;
  const due = (() => { try { return K.due(P).length; } catch (e) { return 0; } })();
  const a = P.arena || {}; const lead = (a.team || []).map(u => (a.coll || {})[u]).find(Boolean);
  const crImg = lead && window.ARENA ? `<img class="ti-tart" src="${window.ARENA.img(lead)}" alt="">` : '';
  const ncoll = Object.keys(a.coll || {}).length, nst = (P.stamps || []).length;
  const tile = (k, col, icon, t, sub, cls = '') => `<button class="ti-tile ${cls}" data-hub="${k}" style="--c:${col}"><span class="ti-tic">${icon}</span><b>${t}</b><small>${sub}</small></button>`;
  return `<div class="ti-hub">
    <div class="ti-hi"><div class="ti-himasc">${window.mascot ? window.mascot(P.masc || 'capi', 'happy', 92) : ''}</div><div class="ti-bub"><b>${greet()}, ${esc(P.name)}</b><span>¿Qué jugamos hoy?</span></div></div>
    <button class="ti-hero" data-hub="path"><div class="ti-ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" stroke="rgba(255,255,255,.3)" stroke-width="12" fill="none"/><circle cx="50" cy="50" r="40" stroke="#fff27a" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="${pct * 251} 251" transform="rotate(-90 50 50)"/></svg><b>${Math.round(pct * 100)}%</b></div>
      <div class="ti-hero-t"><small>${ps && ps.met ? 'Plan de hoy cumplido' : 'Plan de hoy'}</small><b>Continuar mi aventura</b><span>${T.flag(P.lang)} ${esc(K.lang(P.lang).name)} · ${esc(K.levelLabel(P))}</span></div>
      <span class="ti-play"><svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" fill="#fff"/></svg></span></button>
    <h3 class="ti-sec">Aprender</h3>
    <div class="ti-grid">
      ${tile('path', '#2fb86a', I.path(), 'Camino', 'Lecciones por el mundo')}
      ${tile('cards', '#ff6fa5', I.cards(), 'Repaso', due ? `${due} tarjetas listas` : 'Todo al día')}
      ${tile('book', '#e8453c', I.stamp(), 'Sellos', `${nst} goshuin`)}
      ${tile('rank', '#f2a900', I.trophy(), 'Ranking', 'La familia esta semana')}
    </div>
    <h3 class="ti-sec">Aventura y batallas</h3>
    <div class="ti-grid">
      ${tile('arena', '#5b4bd6', crImg || I.arena(), 'Arena', ncoll ? `${ncoll} criaturas · batallas, torre y hordas` : 'Elige tu primera criatura', 'wide')}
      ${tile('fiesta', '#ff4d8d', I.fiesta(), 'Fiesta Kotodama', 'Tablero de fiesta y minijuegos con tus criaturas', 'wide')}
    </div>
    <h3 class="ti-sec">Juegos de mesa</h3>
    <div class="ti-grid">
      ${tile('parchis', '#e8453c', I.parchis(), 'Parchís', 'Individual o en parejas')}
      ${tile('domino', '#8a5a2b', I.domino(), 'Dominó', 'Doble seis')}
      ${tile('chess', '#3a3f5c', I.chess(), 'Ajedrez', 'Con escuela de aperturas')}
      ${tile('liar', '#7a3b1c', I.dice(), 'Dados mentirosos', 'Apuesta o desconfía')}
    </div>
    <h3 class="ti-sec">Mi cuenta</h3>
    <div class="ti-grid">${tile('me', '#8e6cff', I.user(), 'Perfil', 'Mascota, idioma y ajustes')}${tile('who', '#00a3a3', I.home(), 'Cambiar jugador', 'Volver a la portada')}</div>
  </div>`;
};
// enlaza mosaicos: tab(k) para pestañas, juegos abren su menú encima
T.bindHub = (P, tab) => {
  const G = K.games || {};
  const games = { fiesta: G.fiestaMenu, parchis: G.parchisMenu, domino: G.dominoMenu, chess: G.chessMenu, liar: G.liarMenu };
  const all = [...document.querySelectorAll('[data-hub]')];
  T.bindCards(document.querySelector('.ti-hub'), '[data-hub]', (b) => {
    const k = b.dataset.hub, r = b.getBoundingClientRect(), col = getComputedStyle(b).getPropertyValue('--c') || '#e8453c';
    if (games[k]) return games[k](P);
    if (k === 'who') { K.sfx.back(); return tab('who'); }
    T.iris(r.left + r.width / 2, r.top + r.height / 2, col.trim() || '#2fb86a', () => tab(k));
  });
  all.forEach((b, i) => b.style.setProperty('--k', i));
};
})();
