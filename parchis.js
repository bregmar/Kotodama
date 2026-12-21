// Kotodama: Parchís (reglas españolas con las variantes de la familia).
// Dos dados; un 5 o una suma de 5 saca ficha; puentes de 2 fichas en cualquier casilla (en estrella pueden ser de 2 colores);
// tres dobles mandan a casa la ficha más adelantada que no esté en seguro; comer cuenta 20 y meter cuenta 10.
// Individual o por parejas (alternas o contiguas). En este aparato (con la compu o pasando el aparato) o en vivo con código.
(() => {
  const { $, $$, esc, sfx } = K;
  const AR = () => window.ARENA;
  const G = K.games = K.games || {};
  // tablero de 4 a 8 brazos (un color por brazo). Con 4 es el tablero cuadrado clásico; con 5 a 8, uno en forma de estrella.
  const ALLC = ['am', 'az', 'ro', 've', 'mo', 'na', 'rs', 'ci'];
  const CN = { am: 'Amarillo', az: 'Azul', ro: 'Rojo', ve: 'Verde', mo: 'Morado', na: 'Naranja', rs: 'Rosa', ci: 'Turquesa' };
  const CC = { am: ['#ffd23f', '#e0a000', '#fff3b8'], az: ['#3d8bff', '#1f5fc7', '#cfe2ff'], ro: ['#f2544b', '#b8312a', '#ffd3cf'], ve: ['#35c46f', '#1f8f4c', '#c9f2d9'],
    mo: ['#9b5de5', '#6a2fb5', '#e6d6fb'], na: ['#ff8c2b', '#c75f00', '#ffe0c2'], rs: ['#ff6fb5', '#c73d82', '#ffd6ea'], ci: ['#2ec4c4', '#168a8a', '#c8f2f2'] };
  let NARM = 0, NR = 68, COLS, EXIT, ENTRY, SAFE, LAST_RING, GOAL, W;
  const useN = (n) => { n = n || 4; if (n === NARM) return; NARM = n; NR = 17 * n; COLS = ALLC.slice(0, n); EXIT = {}; ENTRY = {}; SAFE = new Set();
    COLS.forEach((c, k) => { EXIT[c] = 17 * k + 5; ENTRY[c] = k ? 17 * k : NR; [5, 12, 17].forEach(d => SAFE.add(17 * k + d)); });
    LAST_RING = NR - 5; GOAL = LAST_RING + 8; W = n === 4 ? W4 : 2 * RAD().R; };
  // El orden físico de los colores y de los turnos no cambia. Una partida
  // anterior sin adjacent conserva la distribución alterna.
  const tm = (c, layout) => {
    const seat = ALLC.indexOf(c);
    return layout.adjacent ? Math.floor(seat / 2) : seat % 2;
  };
  const pairLabel = st => st.adjacent ? 'Aliados juntos' : 'Aliados alternos';
  const tableTitle = st => !st.team ? 'Parchís' : st.n === 4 ? 'Parchís · 2 contra 2' : 'Parchís en equipos';

  // ---------- íconos dibujados (degradado, contorno oscuro y brillo; sin emojis) ----------
  let gid = 0;
  const OL = 'stroke="#2b2340" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';
  const ico = (inner, c0, c1, cls = '') => { const id = 'mpg' + (++gid); return `<svg class="mp-ic ${cls}" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs><g transform="translate(0 5)" opacity=".28">${inner.replace(/FILL/g, '#000').replace(/HL/g, 'none')}</g>${inner.replace(/FILL/g, `url(#${id})`).replace(/HL/g, 'rgba(255,255,255,.6)')}</svg>`; };
  const I = {
    get dice() { return ico(`<path d="M18 30 L50 16 L82 30 L82 70 L50 86 L18 70Z" fill="FILL" ${OL}/><path d="M18 30 L50 44 L82 30 M50 44 V86" fill="none" ${OL.replace('6', '4')}/><ellipse cx="50" cy="30" rx="6" ry="4" fill="#c8202a"/><circle cx="30" cy="50" r="4.5" fill="#2b2340"/><circle cx="38" cy="66" r="4.5" fill="#2b2340"/><circle cx="62" cy="54" r="4.5" fill="#2b2340"/><circle cx="72" cy="66" r="4.5" fill="#2b2340"/><circle cx="62" cy="72" r="4.5" fill="#2b2340"/><path d="M30 28 L48 21" stroke="HL" stroke-width="5" stroke-linecap="round"/>`, '#fffdf6', '#e6dac2'); },
    get trophy() { return ico(`<path d="M28 14 H72 V40 C72 56 62 64 50 64 C38 64 28 56 28 40Z" fill="FILL" ${OL}/><path d="M28 22 H14 C14 40 22 46 30 46 M72 22 H86 C86 40 78 46 70 46" fill="none" ${OL}/><rect x="44" y="62" width="12" height="14" fill="FILL" ${OL}/><rect x="30" y="76" width="40" height="12" rx="4" fill="#7a1d12" ${OL}/><path d="M50 26 l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#fff8dc"/><path d="M34 20 V40" stroke="HL" stroke-width="5" stroke-linecap="round"/>`, '#fff1a6', '#e0a019'); },
    get x() { return ico(`<path d="M22 34 L34 22 L50 38 L66 22 L78 34 L62 50 L78 66 L66 78 L50 62 L34 78 L22 66 L38 50Z" fill="FILL" ${OL}/>`, '#fff6e2', '#e8cf9a'); },
    get sndOn() { return ico(`<path d="M12 38 H30 L54 18 V82 L30 62 H12Z" fill="FILL" ${OL}/><path d="M66 36 Q75 50 66 64 M77 26 Q92 50 77 74" fill="none" stroke="#2b2340" stroke-width="11" stroke-linecap="round"/><path d="M66 36 Q75 50 66 64 M77 26 Q92 50 77 74" fill="none" stroke="#f6dc92" stroke-width="5" stroke-linecap="round"/><path d="M20 44 H30" stroke="HL" stroke-width="5" stroke-linecap="round"/>`, '#fff6e2', '#e3c27a'); },
    get sndOff() { return ico(`<path d="M12 38 H30 L54 18 V82 L30 62 H12Z" fill="FILL" ${OL}/><path d="M66 38 L88 62 M88 38 L66 62" stroke="#2b2340" stroke-width="12" stroke-linecap="round"/><path d="M66 38 L88 62 M88 38 L66 62" stroke="#ff7a6a" stroke-width="5" stroke-linecap="round"/>`, '#fff6e2', '#c9b48a'); },
    get live() { return ico(`<path d="M50 52 L36 90 H64Z" fill="FILL" ${OL}/><circle cx="50" cy="42" r="11" fill="FILL" ${OL}/><path d="M28 22 Q16 42 28 62 M72 22 Q84 42 72 62 M17 12 Q-2 42 17 72 M83 12 Q102 42 83 72" fill="none" stroke="#2b2340" stroke-width="11" stroke-linecap="round"/><path d="M28 22 Q16 42 28 62 M72 22 Q84 42 72 62 M17 12 Q-2 42 17 72 M83 12 Q102 42 83 72" fill="none" stroke="#9fe0ff" stroke-width="4.5" stroke-linecap="round"/><circle cx="46" cy="38" r="3.5" fill="#fff"/>`, '#ffd76a', '#e08a12'); },
    get bot() { return ico(`<path d="M50 22 V10" ${OL}/><circle cx="50" cy="9" r="6" fill="#ff6a5c" ${OL.replace('6', '4')}/><rect x="16" y="22" width="68" height="58" rx="18" fill="FILL" ${OL}/><rect x="26" y="36" width="48" height="26" rx="11" fill="#2b2340"/><circle cx="39" cy="49" r="6" fill="#7ff0ff"/><circle cx="61" cy="49" r="6" fill="#7ff0ff"/><path d="M8 46 V60 M92 46 V60" ${OL} stroke-width="9"/><path d="M42 70 H58" stroke="#2b2340" stroke-width="5" stroke-linecap="round"/><path d="M26 30 H52" stroke="HL" stroke-width="5" stroke-linecap="round"/>`, '#e9f3ff', '#97acd0'); },
    get one() { return ico(`<circle cx="50" cy="32" r="17" fill="FILL" ${OL}/><path d="M18 88 C18 64 32 56 50 56 C68 56 82 64 82 88Z" fill="FILL" ${OL}/><path d="M41 23 Q46 19 52 21" stroke="HL" stroke-width="5" stroke-linecap="round" fill="none"/>`, '#ffc2a8', '#e0603e'); },
    get two() { return ico(`<circle cx="66" cy="30" r="14" fill="#8fb8ff" ${OL}/><path d="M44 80 C44 60 54 52 66 52 C80 52 90 60 90 80Z" fill="#8fb8ff" ${OL}/><circle cx="36" cy="36" r="15" fill="FILL" ${OL}/><path d="M8 90 C8 68 20 60 36 60 C52 60 64 68 64 90Z" fill="FILL" ${OL}/><path d="M28 28 Q32 24 38 25" stroke="HL" stroke-width="5" stroke-linecap="round" fill="none"/>`, '#ffc2a8', '#e0603e'); },
    get fam() { return ico(`<circle cx="26" cy="30" r="12" fill="#8fb8ff" ${OL}/><path d="M6 82 C6 62 14 54 26 54 C38 54 46 62 46 82Z" fill="#8fb8ff" ${OL}/><circle cx="74" cy="30" r="12" fill="#ffb3cb" ${OL}/><path d="M54 82 C54 62 62 54 74 54 C86 54 94 62 94 82Z" fill="#ffb3cb" ${OL}/><circle cx="50" cy="50" r="10" fill="FILL" ${OL}/><path d="M34 92 C34 76 40 68 50 68 C60 68 66 76 66 92Z" fill="FILL" ${OL}/>`, '#ffe27a', '#e9a515'); },
    get home() { return ico(`<path d="M10 50 L50 14 L90 50" fill="none" ${OL} stroke-width="9"/><path d="M22 46 V86 H78 V46 L50 22Z" fill="FILL" ${OL}/><rect x="42" y="60" width="16" height="26" rx="3" fill="#5a2a14"/><path d="M30 50 V64" stroke="HL" stroke-width="5" stroke-linecap="round"/>`, '#ff9a7a', '#d8402e'); },
    get goal() { return ico(`<path d="M22 92 V10" ${OL} stroke-width="8"/><path d="M24 14 H82 L72 34 L82 54 H24Z" fill="FILL" ${OL}/><path d="M24 14 H38 V27 H24Z M53 14 H68 V27 H53Z M38 27 H53 V40 H38Z M68 27 H76 L78 40 H68Z M24 40 H38 V54 H24Z M53 40 H68 V54 H53Z" fill="#2b2340"/>`, '#ffffff', '#e6e0d6'); },
    get exit() { return ico(`<path d="M10 40 H50 V20 L88 50 L50 80 V60 H10Z" fill="FILL" ${OL}/><path d="M18 46 H54" stroke="HL" stroke-width="5" stroke-linecap="round"/>`, '#a8f0b8', '#2fa860'); },
    get boom() { return ico(`<path d="M50 6 L60 32 L88 20 L72 46 L96 58 L68 64 L74 92 L50 74 L26 92 L32 64 L4 58 L28 46 L12 20 L40 32Z" fill="FILL" ${OL}/><circle cx="50" cy="52" r="11" fill="#fff3b0"/>`, '#ffe066', '#ff5a1a'); },
    get bridge() { return ico(`<path d="M4 70 Q50 18 96 70" fill="none" stroke="#2b2340" stroke-width="18" stroke-linecap="round"/><path d="M4 70 Q50 18 96 70" fill="none" stroke="FILL" stroke-width="9" stroke-linecap="round"/><path d="M22 52 V84 M50 42 V84 M78 52 V84" ${OL} stroke-width="8"/><path d="M22 52 V84 M50 42 V84 M78 52 V84" stroke="FILL" stroke-width="3"/><path d="M6 86 Q50 74 94 86" fill="none" stroke="#3d8bff" stroke-width="6" stroke-linecap="round" opacity=".8"/>`, '#ff6a4a', '#b8231a'); },
    get ticket() { return ico(`<path d="M8 28 H92 V42 A8 8 0 0 0 92 58 V72 H8 V58 A8 8 0 0 0 8 42Z" fill="FILL" ${OL}/><path d="M66 30 V70" stroke="#2b2340" stroke-width="4" stroke-dasharray="5 6"/><path d="M36 38 l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#fff8dc" stroke="#2b2340" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 34 H56" stroke="HL" stroke-width="4" stroke-linecap="round"/>`, '#ff8a6a', '#c8202a'); },
    get gift() { return ico(`<rect x="14" y="40" width="72" height="48" rx="6" fill="FILL" ${OL}/><rect x="10" y="28" width="80" height="16" rx="5" fill="FILL" ${OL}/><path d="M50 28 V88" stroke="#2b2340" stroke-width="14"/><path d="M50 28 V88" stroke="#ffe066" stroke-width="7"/><path d="M50 28 C36 8 22 16 30 26 C34 30 44 28 50 28 C56 28 66 30 70 26 C78 16 64 8 50 28Z" fill="#ffe066" ${OL.replace('6', '4')}/>`, '#ff8a9a', '#d8284a'); },
    get palette() { return ico(`<path d="M50 10 C24 10 8 30 8 52 C8 74 26 90 46 90 C56 90 58 82 54 76 C50 70 54 64 62 64 H74 C86 64 92 56 92 46 C92 24 72 10 50 10Z" fill="FILL" ${OL}/><circle cx="30" cy="50" r="7" fill="#e8453c"/><circle cx="38" cy="30" r="7" fill="#ffc83d"/><circle cx="60" cy="26" r="7" fill="#2fb86a"/><circle cx="76" cy="40" r="7" fill="#3d8bff"/>`, '#f8e6c4', '#c9a06a'); },
    get star() { return ico(`<path d="M50 6 C54 34 66 46 94 50 C66 54 54 66 50 94 C46 66 34 54 6 50 C34 46 46 34 50 6Z" fill="FILL" ${OL}/><path d="M50 22 C52 36 56 42 64 46" stroke="HL" stroke-width="4" fill="none" stroke-linecap="round"/>`, '#fff6b0', '#f2a900'); },
    get crest() { return ico(`<circle cx="50" cy="50" r="42" fill="FILL" ${OL}/><circle cx="50" cy="50" r="32" fill="none" stroke="#7a1d12" stroke-width="3"/><path d="M50 22 C58 34 58 42 50 50 C42 42 42 34 50 22Z M78 50 C66 58 58 58 50 50 C58 42 66 42 78 50Z M50 78 C42 66 42 58 50 50 C58 58 58 66 50 78Z M22 50 C34 42 42 42 50 50 C42 58 34 58 22 50Z" fill="#7a1d12"/><circle cx="50" cy="50" r="5" fill="#fff4c2"/><path d="M24 34 Q34 16 54 13" stroke="HL" stroke-width="5" fill="none" stroke-linecap="round"/>`, '#fff1a6', '#d89a1c'); },
    get ok() { return ico(`<path d="M12 52 L26 38 L42 54 L76 18 L90 32 L42 82Z" fill="FILL" ${OL}/>`, '#b8f5c8', '#2fa860'); }
  };
  // círculo de color (en lugar de los círculos emoji)
  const dot = (c) => `<i class="mp-dot" style="--a:${CC[c][0]};--b:${CC[c][1]}"></i>`;
  // adornos de cada tema dibujados dentro del tablero (centrados en cx,cy con radio r)
  const DECO = {
    madera: (cx, cy, r) => `<g transform="translate(${cx} ${cy}) scale(${r / 10})"><circle r="9.6" fill="#7a1d12" stroke="#e8c66e" stroke-width="1.2"/><path d="M0-7.6C2 -4.4 2 -2.4 0 0C-2 -2.4 -2 -4.4 0-7.6ZM7.6 0C4.4 2 2.4 2 0 0C2.4-2 4.4-2 7.6 0ZM0 7.6C-2 4.4-2 2.4 0 0C2 2.4 2 4.4 0 7.6ZM-7.6 0C-4.4-2-2.4-2 0 0C-2.4 2-4.4 2-7.6 0Z" fill="#e8c66e"/><circle r="1.4" fill="#7a1d12"/></g>`,
    sakura: (cx, cy, r) => `<g transform="translate(${cx} ${cy}) scale(${r / 10})">${[0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a})" d="M0 0C-4.6-3-5-8.4-2.4-9.6L0-8L2.4-9.6C5-8.4 4.6-3 0 0Z" fill="#ffb7cf" stroke="#c0567f" stroke-width=".7"/>`).join('')}<circle r="2" fill="#ffe27a" stroke="#c0567f" stroke-width=".6"/></g>`,
    oceano: (cx, cy, r) => `<g transform="translate(${cx} ${cy}) scale(${r / 10})"><path d="M-9 4A9 9 0 0 1 9 4" fill="#2b74b8"/><path d="M-6.4 4A6.4 6.4 0 0 1 6.4 4" fill="#f2fbff"/><path d="M-4 4A4 4 0 0 1 4 4" fill="#2b74b8"/><path d="M-1.8 4A1.8 1.8 0 0 1 1.8 4" fill="#f2fbff"/><path d="M-9.6 4.4H9.6" stroke="#1d5f8a" stroke-width="1"/><path d="M-9 -3A9 9 0 0 1 0 -9" stroke="#bfe3f2" stroke-width="1.2" fill="none"/></g>`,
    bambu: (cx, cy, r) => `<g transform="translate(${cx} ${cy}) scale(${r / 10})"><rect x="-6" y="-9.5" width="4" height="19" rx="1.6" fill="#5fae4f" stroke="#2f6b2a" stroke-width=".7"/><rect x="1.2" y="-8" width="4" height="17" rx="1.6" fill="#7bc96f" stroke="#2f6b2a" stroke-width=".7"/><path d="M-6 -2H-2M1.2 1H5.2M-6 5H-2" stroke="#2f6b2a" stroke-width=".9"/><path d="M3 -3C7 -6 9 -5 9.6 -3C7 -2 5 -2 3 -3Z" fill="#3f8a3a"/></g>`,
    estrellas: (cx, cy, r) => `<g transform="translate(${cx} ${cy}) scale(${r / 10})"><path d="M0-9L2.4-2.8L9-2.8L3.8 1.2L5.6 8L0 4L-5.6 8L-3.8 1.2L-9-2.8L-2.4-2.8Z" fill="#ffd95a" stroke="#8a6200" stroke-width=".8" stroke-linejoin="round"/><circle cx="7" cy="-7" r="1" fill="#fff"/><circle cx="-7.5" cy="6.5" r=".8" fill="#fff"/></g>`,
    volcan: (cx, cy, r) => `<g transform="translate(${cx} ${cy}) scale(${r / 10})"><path d="M-9.5 7L-2.6-5H2.6L9.5 7Z" fill="#6b2a1c" stroke="#2a0f0a" stroke-width=".8" stroke-linejoin="round"/><path d="M-2.6-5L-4.4-2L-2-1L0-3L2-1L4.4-2L2.6-5Z" fill="#ff7a2f"/><circle cx="-1.5" cy="-8" r="1.4" fill="#ffb13a" opacity=".85"/><circle cx="1.8" cy="-9" r="1" fill="#ffb13a" opacity=".7"/></g>`,
    oro: (cx, cy, r) => `<g transform="translate(${cx} ${cy}) scale(${r / 10})"><path d="M-8 5L-9-5L-4.4-1L0-7.6L4.4-1L9-5L8 5Z" fill="#ffd95a" stroke="#8a6200" stroke-width=".9" stroke-linejoin="round"/><rect x="-8" y="5" width="16" height="3" rx="1" fill="#d4a017" stroke="#8a6200" stroke-width=".7"/><circle cx="0" cy="1" r="1.4" fill="#c8202a"/></g>`
  };
  const decoSVG = (T, cx, cy, r) => (DECO[T.deco] || DECO.madera)(cx, cy, r);
  // ícono suelto del tema (para la tienda)
  const decoIcon = (T) => `<svg class="mp-ic" viewBox="-11 -11 22 22" aria-hidden="true">${decoSVG(T, 0, 0, 10)}</svg>`;

  // ---------- geometría: tablero de 19 × 19 ----------
  const cellOf = (n) => {
    if (n === 68) return [0, 9];
    if (n <= 8) return [n - 1, 10];
    if (n <= 16) return [8, n + 2];
    if (n === 17) return [9, 18];
    if (n <= 25) return [10, 36 - n];
    if (n <= 33) return [n - 15, 10];
    if (n === 34) return [18, 9];
    if (n <= 42) return [53 - n, 8];
    if (n <= 50) return [10, 50 - n];
    if (n === 51) return [9, 0];
    if (n <= 59) return [8, n - 52];
    return [67 - n, 8];
  };
  const lane = (c, k) => ({ am: [k, 9], az: [9, 18 - k], ro: [18 - k, 9], ve: [9, k] })[c];
  // las 3 columnas de cada brazo son más anchas (B) para que quepan dos fichas lado a lado
  const B = 1.85, W4 = 16 + 3 * B, CTR = 8 + 1.5 * B, FAR = 8 + 3 * B;
  const M = (i) => i <= 8 ? i : i <= 11 ? 8 + (i - 8) * B : FAR + (i - 11);
  const SZ = (i) => i >= 8 && i <= 10 ? B : 1;
  const ctr = (x, y) => [M(x) + SZ(x) / 2, M(y) + SZ(y) / 2];
  const hc = (v) => v < 8 ? 4 : FAR + 4;
  const HOME = { am: [hc(4), hc(15)], az: [hc(15), hc(15)], ro: [hc(15), hc(4)], ve: [hc(4), hc(4)] };
  const META = { am: [(16 + CTR) / 3, CTR], az: [CTR, (2 * FAR + CTR) / 3], ro: [(2 * FAR + CTR) / 3, CTR], ve: [CTR, (16 + CTR) / 3] };
  const ringNo = (c, s) => ((EXIT[c] - 1 + s) % NR) + 1;
  // ---------- geometría del tablero en estrella (5 a 8 brazos) ----------
  const RAD = () => { const r0 = Math.max(2.9, 3.5 / (2 * Math.sin(Math.PI / NARM))); return { r0, R: r0 + 9.4 }; };
  const ang = (m) => Math.PI / 2 + 2 * Math.PI * m / NARM;
  const RP = (m, r, off) => { const a = ang(m), { R } = RAD(); return [R + r * Math.cos(a) - off * Math.sin(a), R + r * Math.sin(a) + off * Math.cos(a)]; };
  const rCell = (q) => { const { r0 } = RAD(), m = Math.floor((q - 1) / 17), j = (q - 1) % 17;
    if (j < 8) return { m, r: r0 + 7 - j, off: 1 }; if (j < 16) return { m: (m + 1) % NARM, r: r0 + j - 8, off: -1 }; return { m: (m + 1) % NARM, r: r0 + 8, off: 0 }; };
  const rSpot = (c, s, i) => { const m = COLS.indexOf(c), { r0, R } = RAD();
    if (s < 0) { const a = ang(m) + Math.PI / NARM, rh = r0 + 5.4, hx = R + rh * Math.cos(a), hy = R + rh * Math.sin(a); return [hx + (i % 2 ? .78 : -.78), hy + (i < 2 ? -.78 : .78)]; }
    if (s <= LAST_RING) { const k = rCell(ringNo(c, s)); return RP(k.m, k.r, k.off); }
    if (s < GOAL) return RP(m, r0 + 8 - (s - LAST_RING), 0);
    return RP(m, r0 * .62 - (i >> 1) * .62, (i % 2 ? .3 : -.3) * Math.min(1.4, r0 / 3)); };
  useN(4);
  const gridOf = (c, s) => s >= 0 && s <= LAST_RING ? cellOf(ringNo(c, s)) : s > LAST_RING && s < GOAL ? lane(c, s - LAST_RING) : null;
  // centro (en unidades de casilla) donde se dibuja una ficha en el paso s
  const spot = (c, s, i) => {
    if (NARM !== 4) return rSpot(c, s, i);
    if (s < 0) { const [x, y] = HOME[c]; return [x + (i % 2 ? 1.5 : -1.5) - .5 + .5, y + (i < 2 ? -1.5 : 1.5)]; }
    if (s <= LAST_RING) return ctr(...cellOf(ringNo(c, s)));
    if (s < GOAL) return ctr(...lane(c, s - LAST_RING));
    const [x, y] = META[c], a = [-.36, .36][i % 2], b = [-.62, .62][i >> 1], h = c === 'am' || c === 'ro';
    return h ? [x + a, y + b] : [x + b, y + a];
  };

  // ---------- reglas ----------
  const active = (st) => st.seats.map(s => s.c);
  const isMate = (st, a, b) => st.team && a !== b && tm(a, st) === tm(b, st);
  const done = (st, c) => st.p[c].every(s => s === GOAL);
  const ctrl = (st, seat) => { const c = st.seats[seat].c; if (!st.team || !done(st, c)) return c; return active(st).find(x => isMate(st, c, x) && !done(st, x)) || c; };
  const occ = (st, n) => { const r = []; for (const c of active(st)) st.p[c].forEach((s, i) => { if (s >= 0 && s <= LAST_RING && ringNo(c, s) === n) r.push({ c, i }); }); return r; };
  // En una estrella el permiso pertenece a los colores de las fichas,
  // incluso por equipos. En el resto del anillo se comparte con el compañero.
  const bridge = (st, n) => occ(st, n).length === 2;
  const blocks = (st, n, c) => {
    const o = occ(st, n);
    if (o.length < 2 || o.some(x => x.c === c)) return false;
    return SAFE.has(n) || !isMate(st, o[0].c, c);
  };
  // ¿puede la ficha (c, i) avanzar n? → {to, cap} o null
  const canGo = (st, c, i, n) => {
    const s = st.p[c][i]; if (s < 0 || s === GOAL) return null; const t = s + n; if (t > GOAL) return null;
    for (let k = s + 1; k < t; k++) if (k <= LAST_RING && blocks(st, ringNo(c, k), c)) return null;
    if (t > LAST_RING) return { to: t, cap: null };
    const no = ringNo(c, t), o = occ(st, no);
    if (o.length >= 2) return null;
    if (o.length === 1) { const x = o[0]; if (x.c === c || SAFE.has(no)) return { to: t, cap: null }; return { to: t, cap: x }; }
    return { to: t, cap: null };
  };
  const canExit = (st, c) => {
    const i = st.p[c].indexOf(-1); if (i < 0) return null; const o = occ(st, EXIT[c]);
    if (o.length < 2) return { i, to: 0, cap: null };
    const foe = o.slice().reverse().find(x => x.c !== c); if (!foe) return null;
    return { i, to: 0, cap: foe };
  };
  // Un puente mixto también pertenece al color que tiene una ficha en él.
  // Solo se exige abrir uno si al menos una de esas fichas puede avanzar.
  const ownBridges = (st, c) => {
    const available = [];
    st.p[c].forEach((s, i) => {
      if (s >= 0 && s <= LAST_RING && bridge(st, ringNo(c, s)) && canGo(st, c, i, st.d[0])) available.push(i);
    });
    return available;
  };
  // opciones de jugada del turno actual
  const options = (st) => {
    useN(st.n); if (st.ph !== 'move') return [];
    const c = ctrl(st, st.turn), out = [];
    if (st.bon.length) { const n = st.bon[0]; st.p[c].forEach((s, i) => { const g = canGo(st, c, i, n); if (g) out.push({ c, i, n, use: 'b', to: g.to, cap: g.cap }); }); return out; }
    const [a, b] = st.d, fa = !st.u[0], fb = !st.u[1];
    // El doble, incluido el 5+5, abre primero el puente elegido. Ambos dados
    // son equivalentes y la elección de ficha sigue siendo del jugador.
    if (st.must && fa && fb) {
      for (const i of st.must) {
        const g = canGo(st, c, i, a);
        if (g) for (const j of [0, 1]) out.push({ c, i, n: a, use: [j], to: g.to, cap: g.cap });
      }
      if (out.length) return out;
    }
    // No volver a ocupar la casilla que quedó con una ficha, ni siquiera
    // sacando una de casa. Los premios de 10 y 20 no consumen el otro dado.
    const opened = st.opened;
    const ex = opened === EXIT[c] ? null : canExit(st, c);
    if (ex && fa && fb && a !== 5 && b !== 5 && a + b === 5) return [{ c, i: ex.i, n: 5, use: [0, 1], exit: true, to: 0, cap: ex.cap }];
    [[0, a, fa], [1, b, fb]].forEach(([j, v, free]) => {
      if (!free) return;
      if (v === 5 && ex) { if (!out.some(o => o.exit)) out.push({ c, i: ex.i, n: 5, use: [j], exit: true, to: 0, cap: ex.cap }); else out.push({ c, i: ex.i, n: 5, use: [j], exit: true, to: 0, cap: ex.cap, alt: true }); return; }
      st.p[c].forEach((s, i) => {
        if (i === st.ban) return;
        const g = canGo(st, c, i, v);
        if (!g || (g.to <= LAST_RING && opened === ringNo(c, g.to))) return;
        out.push({ c, i, n: v, use: [j], to: g.to, cap: g.cap });
      });
    });
    // con un 5 y fichas en casa, sacar es obligatorio para ese dado
    const ex5 = out.filter(o => o.exit && !o.alt); if (ex5.length) { const j = ex5[0].use[0]; return out.filter(o => !(o.use[0] === j && !o.exit) && !o.alt).concat(out.filter(o => o.alt && o.use[0] !== j)); }
    return out;
  };
  const winner = (st) => {
    if (st.team) { for (const t of [0, 1]) { const g = active(st).filter(c => tm(c, st) === t); if (g.length && g.every(c => done(st, c))) return g; } return null; }
    for (const c of active(st)) if (done(st, c)) return [c]; return null;
  };
  const nextTurn = (st, ev) => { st.turn = (st.turn + 1) % st.seats.length; st.ph = 'roll'; st.dbl = 0; st.must = null; st.ban = null; st.opened = null; st.u = [true, true]; st.bon = []; ev.push({ e: 'turn', seat: st.turn }); };
  const settle = (st, ev) => {
    for (;;) {
      const w = winner(st); if (w) { st.ph = 'over'; st.win = w; ev.push({ e: 'win', w }); return; }
      if (st.bon.length) { st.ph = 'move'; if (options(st).length) return; ev.push({ e: 'lost', n: st.bon[0] }); st.bon.shift(); continue; }
      st.ph = 'move'; if (!st.u.every(Boolean) && options(st).length) return;
      if (!st.u.every(Boolean)) { ev.push({ e: 'stuck' }); st.u = [true, true]; }
      if (st.d[0] === st.d[1]) { st.ph = 'roll'; ev.push({ e: 'again' }); return; }
      nextTurn(st, ev); return;
    }
  };
  // aplica una acción (igual en todos los aparatos); devuelve eventos para animar
  const step = (st, a) => {
    useN(st.n); const ev = [];
    if (a.t === 'bot') { const s = st.seats.find(x => x.c === a.c); if (s) { s.kind = 'bot'; if (a.away) s.away = s.dev; s.dev = null; ev.push({ e: 'bot', c: a.c }); } return ev; }
    // volvió quien se había desconectado: recupera su color
    if (a.t === 'back') { const s = st.seats.find(x => x.c === a.c); if (s) { s.kind = 'human'; s.dev = a.dev; s.away = null; ev.push({ e: 'back', c: a.c }); } return ev; }
    if (a.t === 'roll') {
      if (st.ph !== 'roll') return ev;
      st.d = a.d.slice(); st.u = [false, false]; st.bon = []; st.must = null; st.ban = null; st.opened = null; ev.push({ e: 'roll', d: st.d, seat: st.turn });
      if (st.d[0] === st.d[1]) { st.dbl++; if (st.dbl >= 3) {
        const c = ctrl(st, st.turn); let best = -1, bi = -1; st.p[c].forEach((s, i) => { if (s >= 0 && s <= LAST_RING && !SAFE.has(ringNo(c, s)) && s > best) { best = s; bi = i; } });
        ev.push({ e: 'triple', c, i: bi, from: best }); if (bi >= 0) st.p[c][bi] = -1; st.u = [true, true]; nextTurn(st, ev); return ev; } }
      if (st.d[0] === st.d[1]) { const mb = ownBridges(st, ctrl(st, st.turn)); if (mb.length) { st.must = mb; ev.push({ e: 'mustbreak' }); } }
      st.ph = 'move'; if (!options(st).length) ev.push({ e: 'none' });
      settle(st, ev); return ev;
    }
    if (a.t === 'mv') {
      const o = options(st).find(x => x.c === a.c && x.i === a.i && JSON.stringify(x.use) === JSON.stringify(a.use) && !!x.exit === !!a.exit); if (!o) return ev;
      const from = st.p[o.c][o.i];
      if (o.use === 'b') st.bon.shift(); else o.use.forEach(j => { st.u[j] = true; });
      if (st.must && o.use !== 'b') {
        if (st.must.includes(o.i)) {
          st.opened = ringNo(o.c, from);
          const other = occ(st, st.opened).find(x => x.c === o.c && x.i !== o.i);
          if (other) st.ban = other.i;
        }
        st.must = null;
      }
      if (o.cap) { ev.push({ e: 'move', c: o.c, i: o.i, from, to: o.to, exit: !!o.exit, cap: o.cap }); st.p[o.cap.c][o.cap.i] = -1; ev.push({ e: 'eat', c: o.cap.c, i: o.cap.i, by: o.c, byI: o.i }); st.p[o.c][o.i] = o.to; st.bon.push(20); }
      else { st.p[o.c][o.i] = o.to; ev.push({ e: 'move', c: o.c, i: o.i, from, to: o.to, exit: !!o.exit }); }
      if (o.to === GOAL) { ev.push({ e: 'goal', c: o.c, i: o.i }); if (!done(st, o.c) || !winner(st)) st.bon.push(10); }
      if (o.to <= LAST_RING && bridge(st, ringNo(o.c, o.to))) { const bo = occ(st, ringNo(o.c, o.to)); ev.push({ e: 'bridge', star: SAFE.has(ringNo(o.c, o.to)), mix: bo[0].c !== bo[1].c, cs: bo.map(x => x.c) }); }
      settle(st, ev); return ev;
    }
    return ev;
  };
  const newGame = (seats, team, n, adjacent = false) => { useN(n || 4); const st = { v: 1, n: NARM, seats, team: !!team, adjacent: !!team && NARM === 4 && !!adjacent, p: {}, turn: 0, ph: 'roll', d: [5, 2], u: [true, true], bon: [], dbl: 0, win: null }; seats.forEach(s => { st.p[s.c] = [-1, -1, -1, -1]; });
    // Mario (2026-12-20): ya no empieza siempre el 1.º: empieza quien más practicó hoy (empate al azar, la compu al final). quien-empieza.js
    if (K.QE) { const r = K.QE.order(seats.map(s => ({ pid: s.kind === 'human' ? s.pid : null, cpu: s.kind !== 'human' }))); st.turn = r.ord[0]; st.qe = { ord: r.ord, why: r.why, tied: r.tied, mins: r.mins, top: r.top }; }
    return st; };
  G.pz = { useN, cellOf, canGo, options, step, newGame, ringNo, SAFE, EXIT, spot };

  // ---------- la compu ----------
  const threat = (st, c, n) => { // ¿hay rivales detrás a 1–12 casillas que puedan comer en n?
    if (SAFE.has(n)) return 0; let t = 0;
    for (const x of active(st)) { if (x === c || isMate(st, x, c)) continue; st.p[x].forEach(s => { if (s < 0 || s > LAST_RING) return; for (let k = 1; k <= 12; k++) if (s + k <= LAST_RING && ringNo(x, s + k) === n) t++; }); }
    return t;
  };
  const botPick = (st) => {
    const ops = options(st); if (!ops.length) return null; let best = null, bs = -1e9;
    for (const o of ops) { const s0 = st.p[o.c][o.i]; let v = Math.random() * 3;
      if (o.cap) v += isMate(st, o.cap.c, o.c) ? -90 : 120; if (o.exit) v += 60; if (o.to === GOAL) v += 90; else if (o.to > LAST_RING) v += 45;
      if (o.to <= LAST_RING) { const n = ringNo(o.c, o.to); if (SAFE.has(n)) v += 25; v -= 22 * threat(st, o.c, n); }
      if (s0 >= 0 && s0 <= LAST_RING && threat(st, o.c, ringNo(o.c, s0))) v += 18;
      v += (o.to - Math.max(0, s0)) * .4 + o.to * .15;
      if (v > bs) { bs = v; best = o; } }
    return { t: 'mv', c: best.c, i: best.i, use: best.use, exit: !!best.exit };
  };

  // ---------- temas de tablero (se compran con boletos que da cada lección) ----------
  const THEMES = [
    { id: 'madera', n: 'Madera clásica', cost: 0, bg: 'linear-gradient(160deg,#7a4a26,#2a140a)', frame: '#a8693a', frame2: '#4a2611', cell: '#fffaf0', line: '#d8c7a8', safe: '#d9d2c4', num: '#a39579', deco: 'madera' },
    { id: 'sakura', n: 'Sakura', cost: 8, bg: 'linear-gradient(160deg,#ffb3cf,#7a3d6b)', frame: '#f6a7c1', frame2: '#b85c84', cell: '#fff5f8', line: '#f2c9d8', safe: '#ffd6e5', num: '#c48aa2', deco: 'sakura' },
    { id: 'oceano', n: 'Océano', cost: 15, bg: 'linear-gradient(160deg,#2bb3d9,#0b2a5b)', frame: '#3fa3c9', frame2: '#1d5f8a', cell: '#f2fbff', line: '#bfe3f2', safe: '#cdeaf6', num: '#6ea7c0', deco: 'oceano' },
    { id: 'bambu', n: 'Bosque de bambú', cost: 25, bg: 'linear-gradient(160deg,#7bc96f,#1c3d22)', frame: '#6aa84f', frame2: '#2f6b2a', cell: '#f8fff2', line: '#cfe5bf', safe: '#dcefcf', num: '#7fa36a', deco: 'bambu' },
    { id: 'estrellas', n: 'Noche de estrellas', cost: 40, bg: 'radial-gradient(circle at 30% 20%,#3a3f8f,#0a0b24 70%)', frame: '#2b2f6b', frame2: '#14163d', cell: '#f4f2ff', line: '#c9c4ee', safe: '#d9d4ff', num: '#8a84c4', deco: 'estrellas' },
    { id: 'volcan', n: 'Volcán', cost: 60, bg: 'linear-gradient(160deg,#ff7a2f,#3a0d0d)', frame: '#5a2a1f', frame2: '#2a0f0a', cell: '#fff6ec', line: '#e8c9b0', safe: '#f2d4bf', num: '#b8836a', deco: 'volcan' },
    { id: 'oro', n: 'Dorado imperial', cost: 100, bg: 'linear-gradient(160deg,#f7d774,#6b4a00)', frame: '#d4a017', frame2: '#8a6200', cell: '#fffcf0', line: '#ecd9a0', safe: '#f5e6b3', num: '#b8962e', deco: 'oro' }
  ];
  const gm = (P) => { P.games = P.games || {}; const g = P.games; g.spent = g.spent || 0; g.own = g.own || ['madera']; g.board = g.board || 'madera'; return g; };
  const tickets = (P) => Math.max(0, ((P.stats && P.stats.lessons) || 0) - gm(P).spent);
  const theme = (id) => THEMES.find(t => t.id === id) || THEMES[0];
  const skinUrl = (P) => { const g = gm(P), a = P.arena && P.arena.coll; const c = g.skin && a && a[g.skin]; return c && AR() ? AR().img(c) : ''; };
  G.tickets = tickets; G.gm = gm;

  // ---------- sala japonesa detrás de la mesa (la comparten parchís y dados mentirosos) ----------
  const lanternSVG = (side) => `<svg class="mp-lan ${side}" viewBox="0 0 60 120" aria-hidden="true"><defs><radialGradient id="mpgl${side}" cx="50%" cy="55%" r="50%"><stop offset="0" stop-color="#ffd27a" stop-opacity=".55"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient><linearGradient id="mppa${side}" x1="0" x2="1"><stop offset="0" stop-color="#8e1d12"/><stop offset=".35" stop-color="#e2492a"/><stop offset=".55" stop-color="#ff7a3c"/><stop offset="1" stop-color="#7a160d"/></linearGradient></defs>
    <path d="M30 0v22" stroke="#1a0d08" stroke-width="1.5"/><circle class="gl" cx="30" cy="66" r="44" fill="url(#mpgl${side})"/><rect x="20" y="22" width="20" height="8" rx="2" fill="#1a0d08"/><ellipse cx="30" cy="64" rx="22" ry="32" fill="url(#mppa${side})"/>
    <g fill="none" stroke="#5a1209" stroke-opacity=".55" stroke-width="1">${[40, 48, 56, 64, 72, 80, 88].map(y => { const w = Math.sqrt(Math.max(0, 1 - ((y - 64) / 32) ** 2)) * 22; return `<path d="M${30 - w} ${y}h${2 * w}"/>`; }).join('')}</g>
    <path d="M24 56c3-4 9-4 12 0M23 70c4 3 10 3 14 0" stroke="#1a0d08" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".75"/><rect x="20" y="94" width="20" height="7" rx="2" fill="#1a0d08"/><path d="M30 101v10" stroke="#e2b04a" stroke-width="2"/><path d="M27 111h6l-1 7h-4z" fill="#e2b04a"/></svg>`;
  G.mpRoom = (tint) => `<div class="mp-room" aria-hidden="true"><svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice"><defs>
    <linearGradient id="mpw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c110b"/><stop offset="1" stop-color="#0d0705"/></linearGradient>
    <linearGradient id="mpsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d9a0" stop-opacity=".30"/><stop offset=".7" stop-color="#e9b86a" stop-opacity=".18"/><stop offset="1" stop-color="#c0803a" stop-opacity=".08"/></linearGradient>
    <linearGradient id="mptt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b4a26"/><stop offset="1" stop-color="#1e1c0c"/></linearGradient>
    <radialGradient id="mpv" cx="50%" cy="48%" r="70%"><stop offset=".42" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".8"/></radialGradient>
    <radialGradient id="mpsp" cx="50%" cy="50%" r="45%"><stop offset="0" stop-color="#ffcf86" stop-opacity=".24"/><stop offset="1" stop-color="#ffcf86" stop-opacity="0"/></radialGradient>
    <pattern id="mplat" width="40" height="52" patternUnits="userSpaceOnUse"><path d="M0 0h40v52H0z" fill="none" stroke="#2b1a10" stroke-width="3"/></pattern>
    <pattern id="mptat" width="18" height="6" patternUnits="userSpaceOnUse"><path d="M0 3h18" stroke="#6b6a38" stroke-opacity=".35" stroke-width="1.4"/></pattern></defs>
    <rect width="1200" height="800" fill="url(#mpw)"/>
    ${[0, 1, 2, 3, 4, 5].map(k => `<g transform="translate(${120 + k * 160} 40)"><rect width="160" height="470" fill="url(#mpsh)"/><rect width="160" height="470" fill="url(#mplat)"/><rect width="160" height="470" fill="none" stroke="#1a0f09" stroke-width="10"/></g>`).join('')}
    <rect x="0" y="0" width="1200" height="44" fill="#140b07"/><rect x="0" y="36" width="1200" height="8" fill="#2a170d"/>
    <rect x="70" y="0" width="54" height="560" fill="#1f120b"/><rect x="1076" y="0" width="54" height="560" fill="#1f120b"/><rect x="70" y="0" width="6" height="560" fill="#3a2414" opacity=".6"/><rect x="1076" y="0" width="6" height="560" fill="#3a2414" opacity=".6"/>
    <rect x="0" y="506" width="1200" height="22" fill="#2a170d"/><rect x="0" y="526" width="1200" height="274" fill="url(#mptt)"/><rect x="0" y="526" width="1200" height="274" fill="url(#mptat)"/>
    <path d="M0 640h1200M400 526v274M800 526v274" stroke="#0e0a04" stroke-width="9"/>
    <ellipse cx="600" cy="400" rx="560" ry="380" fill="url(#mpsp)"/><rect width="1200" height="800" fill="url(#mpv)"/></svg>${tint ? `<div class="mp-tint" style="background:${tint}"></div>` : ''}${lanternSVG('l')}${lanternSVG('r')}</div>`;
  // ---------- sonido ----------
  const snd = {
    roll() { if (!sfx.on) return; for (let k = 0; k < 9; k++) K.noise(k * .055 + Math.random() * .02, .035, .22, 2600 + Math.random() * 2600); K.tone(150, .62, .09, 'triangle', .22); K.noise(.62, .06, .3, 900); },
    hop(k) { if (!sfx.on) return; K.tone(560 + k * 18, 0, .06, 'triangle', .08); K.noise(0, .025, .12, 1800); },
    eat() { if (!sfx.on) return; K.noise(0, .35, .35, 700); K.tone(820, 0, .32, 'square', .07, 140); K.tone(90, .1, .3, 'sine', .4, 50); },
    home() { if (!sfx.on) return;[784, 988, 1175, 1568].forEach((f, i) => K.tone(f, i * .08, .28, 'triangle', .12)); },
    bridge() { if (!sfx.on) return; K.tone(110, 0, .25, 'sine', .35, 70); K.noise(0, .12, .2, 400); },
    ko() { if (!sfx.on) return; K.noise(0, .18, .5, 2500); K.tone(95, 0, .35, 'sine', .5, 40); K.tone(1400, .05, .7, 'sine', .09, 180); K.tone(700, .08, .5, 'square', .05, 90); },
    boing(k) { if (!sfx.on) return; const f = 260 + k * 30; K.tone(f, 0, .22, 'sine', .14, f * 2.6); K.tone(f / 2, 0, .1, 'triangle', .12); },
    bad() { if (!sfx.on) return; K.tone(330, 0, .2, 'sawtooth', .08, 160); K.tone(220, .18, .35, 'sawtooth', .08, 90); },
    mine() { if (!sfx.on) return; K.tone(1047, 0, .18, 'sine', .1); K.tone(1568, .1, .3, 'sine', .08); }
  };

  // ---------- dibujo del tablero ----------
  const star = (cx, cy, r, fill) => { let d = ''; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .45 : r; d += (k ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(2) + ' ' + (cy + rr * Math.sin(a)).toFixed(2); } return `<path d="${d}Z" fill="${fill}"/>`; };
  const starSVG = (T, seats) => {
    const U = 10, { r0, R } = RAD(), V = 2 * R * U, used = new Set(seats), deg = (m) => ang(m) * 180 / Math.PI;
    const cell = (x, y, a, fill) => `<rect x="-4.6" y="-4.6" width="9.2" height="9.2" rx="1.4" fill="${fill}" transform="translate(${(x * U).toFixed(2)} ${(y * U).toFixed(2)}) rotate(${a.toFixed(1)})"/>`;
    let o = `<svg viewBox="0 0 ${V} ${V}" class="pz-svg" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="fr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${T.frame}"/><stop offset="1" stop-color="${T.frame2}"/></linearGradient></defs>
      <circle cx="${V / 2}" cy="${V / 2}" r="${V / 2}" fill="url(#fr)"/><circle cx="${V / 2}" cy="${V / 2}" r="${V / 2 - 2.4}" fill="none" stroke="#f0d27a" stroke-width=".9" opacity=".9"/><circle cx="${V / 2}" cy="${V / 2}" r="${V / 2 - 5}" fill="${T.line}"/>`;
    COLS.forEach((c, m) => { const on = used.has(c), a = ang(m) + Math.PI / NARM, rh = r0 + 5.4, hx = (R + rh * Math.cos(a)) * U, hy = (R + rh * Math.sin(a)) * U;
      o += `<circle cx="${hx}" cy="${hy}" r="${Math.min(26, (2 * rh * Math.sin(Math.PI / NARM) - 2.6) * U / 2)}" fill="${on ? CC[c][0] : '#cfc8bd'}"/>`;
      for (let i = 0; i < 4; i++) { const [px, py] = rSpot(c, -1, i); o += `<circle cx="${px * U}" cy="${py * U}" r="4.6" fill="${on ? CC[c][1] : '#a9a196'}" opacity=".5"/>`; } });
    for (let q = 1; q <= NR; q++) { const k = rCell(q), [x, y] = RP(k.m, k.r, k.off), sf = SAFE.has(q), ex = COLS.find(c => EXIT[c] === q);
      o += cell(x, y, deg(k.m), ex ? CC[ex][2] : sf ? T.safe : T.cell);
      if (sf) o += star(x * U, y * U, 3.1, ex ? CC[ex][1] : T.num); else o += `<text x="${x * U}" y="${y * U + 1.5}" font-size="3.6" text-anchor="middle" fill="${T.num}" font-family="system-ui" font-weight="800" opacity=".85">${q}</text>`; }
    COLS.forEach((c, m) => { for (let k = 1; k <= 7; k++) { const [x, y] = RP(m, r0 + 8 - k, 0); o += cell(x, y, deg(m), CC[c][0]); } });
    const pts = (m, r) => { const [x, y] = RP(m, r, 0); return `${(x * U).toFixed(1)},${(y * U).toFixed(1)}`; };
    COLS.forEach((c, m) => { const a1 = ang(m) - Math.PI / NARM, a2 = ang(m) + Math.PI / NARM, rr = (r0 - .5) / Math.cos(Math.PI / NARM);
      o += `<polygon points="${((R + rr * Math.cos(a1)) * U).toFixed(1)},${((R + rr * Math.sin(a1)) * U).toFixed(1)} ${((R + rr * Math.cos(a2)) * U).toFixed(1)},${((R + rr * Math.sin(a2)) * U).toFixed(1)} ${R * U},${R * U}" fill="${CC[c][0]}" stroke="${T.line}" stroke-width=".8"/>`; });
    o += `<circle cx="${R * U}" cy="${R * U}" r="7.4" fill="${T.frame2}" stroke="#e8c66e" stroke-width="1"/><circle cx="${R * U}" cy="${R * U}" r="6.2" fill="${T.cell}"/>${decoSVG(T, R * U, R * U, 5.4)}</svg>`;
    return o;
  };
  const boardSVG = (T, seats) => {
    if (NARM !== 4) return starSVG(T, seats);
    const U = 10, V = W * U, R = (x, y, fill) => `<rect x="${M(x) * U + .4}" y="${M(y) * U + .4}" width="${SZ(x) * U - .8}" height="${SZ(y) * U - .8}" rx="1.4" fill="${fill}"/>`;
    let s = `<svg viewBox="-6 -6 ${V + 12} ${V + 12}" class="pz-svg" xmlns="http://www.w3.org/2000/svg"><defs>
      <linearGradient id="fr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${T.frame}"/><stop offset="1" stop-color="${T.frame2}"/></linearGradient>
      <linearGradient id="mpsheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient></defs>
      <rect x="-6" y="-6" width="${V + 12}" height="${V + 12}" rx="10" fill="url(#fr)"/><rect x="-6" y="-6" width="${V + 12}" height="${V + 12}" rx="10" fill="url(#mpsheen)"/><rect x="-4.3" y="-4.3" width="${V + 8.6}" height="${V + 8.6}" rx="8" fill="none" stroke="#f0d27a" stroke-width=".9" opacity=".9"/><rect x="-2" y="-2" width="${V + 4}" height="${V + 4}" rx="6" fill="${T.line}"/>`;
    const used = new Set(seats);
    for (const c of COLS) { const [hx, hy] = HOME[c], x0 = (hx - 4) * U, y0 = (hy - 4) * U, [c1, c2] = CC[c], on = used.has(c);
      s += `<rect x="${x0}" y="${y0}" width="80" height="80" fill="${on ? c1 : '#cfc8bd'}"/><rect x="${x0 + 9}" y="${y0 + 9}" width="62" height="62" rx="9" fill="${on ? c2 : '#b9b1a5'}" opacity=".55"/><rect x="${x0 + 5}" y="${y0 + 5}" width="70" height="70" rx="12" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".8"/>`;
      for (let i = 0; i < 4; i++) { const [px, py] = spot(c, -1, i); s += `<circle cx="${px * U}" cy="${py * U}" r="9.5" fill="${on ? c2 : '#a9a196'}" opacity=".5"/>`; }
      s += `<g opacity="${T.deco === 'madera' ? .22 : .32}">${decoSVG(T, x0 + 40, y0 + 40, 10)}</g>`; }
    for (let n = 1; n <= 68; n++) { const [x, y] = cellOf(n), sf = SAFE.has(n), ex = Object.keys(EXIT).find(c => EXIT[c] === n), [cx, cy] = ctr(x, y);
      s += R(x, y, ex ? CC[ex][2] : sf ? T.safe : T.cell);
      const vert = x >= 8 && x <= 10 && !(y >= 8 && y <= 10), tx = vert ? cx * U : cx * U, ty = cy * U;
      if (sf) { s += star(cx * U, cy * U - (vert ? 0 : 0), 3.3, ex ? CC[ex][1] : T.num); s += `<text x="${tx + (vert ? 6.2 : 0)}" y="${ty + (vert ? 1.6 : 6.4)}" font-size="3.4" text-anchor="middle" fill="${ex ? CC[ex][1] : T.num}" font-family="system-ui" font-weight="800">${n}</text>`; }
      else s += `<text x="${tx}" y="${ty + 2}" font-size="5.4" text-anchor="middle" fill="${T.num}" font-family="system-ui" font-weight="800" opacity=".9">${n}</text>`; }
    for (const c of COLS) for (let k = 1; k <= 7; k++) s += R(...lane(c, k), CC[c][0]);
    const lo = 8 * U, hi = FAR * U, m = CTR * U, C = [[lo, lo], [hi, lo], [hi, hi], [lo, hi]];
    const tri = { ve: [C[0], C[1]], ro: [C[1], C[2]], az: [C[2], C[3]], am: [C[3], C[0]] };
    for (const c of COLS) { const [p, q] = tri[c]; s += `<polygon points="${p} ${q} ${m},${m}" fill="${CC[c][0]}" stroke="${T.line}" stroke-width=".8"/>`; }
    s += `<circle cx="${m}" cy="${m}" r="9" fill="${T.frame2}" stroke="#e8c66e" stroke-width="1.2"/><circle cx="${m}" cy="${m}" r="7.6" fill="${T.cell}"/>${decoSVG(T, m, m, 6.6)}</svg>`;
    return s;
  };

  // ---------- dados 3D ----------
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const face = (v) => `<div class="pz-f f${v}">${Array.from({ length: 9 }, (_, k) => `<i${PIPS[v].includes(k) ? ' class="on"' : ''}></i>`).join('')}</div>`;
  const dieHTML = () => `<div class="pz-die"><div class="pz-cube">${[1, 2, 3, 4, 5, 6].map(face).join('')}</div><b class="pz-dsh"></b></div>`;
  const ROT = { 1: [0, 0], 6: [0, 180], 2: [0, -90], 5: [0, 90], 3: [-90, 0], 4: [90, 0] };
  const spin = [0, 0];
  const showDie = (el, v, k, roll) => {
    const cube = el.querySelector('.pz-cube'); const [rx, ry] = ROT[v];
    if (roll) { spin[k] += 2 + Math.floor(Math.random() * 2); }
    const X = rx + 360 * spin[k], Y = ry + 360 * (spin[k] + (roll ? 1 : 0)), Z = roll ? (Math.random() < .5 ? -1 : 1) * 360 : 0;
    cube.style.transition = roll ? 'transform 1s cubic-bezier(.15,.75,.25,1)' : 'none'; cube.style.transform = `rotateX(${X}deg) rotateY(${Y}deg) rotateZ(${Z}deg)`;
    if (roll) { const dx = (k ? 1 : -1) * (10 + Math.random() * 14); el.animate([{ transform: `translate(${-dx}px,-70px) scale(1.15)` }, { transform: 'translate(0,0) scale(1)', offset: .45 }, { transform: 'translate(0,-16px)', offset: .62 }, { transform: 'translate(0,0)', offset: .78 }, { transform: 'translate(0,-4px)', offset: .88 }, { transform: 'none' }], { duration: 1000, easing: 'ease-out' }); }
  };

  // ---------- pantalla del juego ----------
  let S = null; // sesión actual
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const seatOf = (c) => S.st.seats.findIndex(x => x.c === c);
  const myTurn = () => { const s = S.st.seats[S.st.turn]; return s && s.kind === 'human' && (S.mode === 'local' || s.dev === S.dev); };
  const px = (u) => (u / W * 100).toFixed(3) + '%';
  const pcHTML = (c, i, skin) => `<div class="pz-pc c-${c}" id="pc-${c}${i}" data-c="${c}" data-i="${i}"><i style="--a:${CC[c][0]};--b:${CC[c][1]}">${skin ? `<img src="${esc(skin)}" alt="">` : ''}</i></div>`;
  const plateHTML = (s, k) => `<div class="pz-pl c-${s.c}" data-seat="${k}" style="--a:${CC[s.c][0]};--b:${CC[s.c][1]}"><div class="pz-av">${s.skin ? `<img src="${esc(s.skin)}" alt="">` : (s.kind === 'bot' ? I.bot : `<b>${esc((s.name || '?')[0])}</b>`)}</div><div class="pz-nm"><b>${esc(s.name)}</b><small>${S.st.team ? `<strong class="pz-side">Eq. ${tm(s.c, S.st) + 1}</strong> · ` : ''}${CN[s.c]}${s.kind === 'bot' && !S.st.team ? ' · Compu' : ''}</small><span class="pz-home"></span></div><div class="pz-dslot"></div></div>`;
  // posición final de cada ficha (con el lado a lado cuando hay dos en la misma casilla)
  const finalPos = () => { const st = S.st, groups = {}, out = {};
    for (const s of st.seats) st.p[s.c].forEach((v, i) => { const [x, y] = spot(s.c, v, i); const key = v >= 0 && v < GOAL ? x + ',' + y : 'x' + s.c + i; (groups[key] = groups[key] || []).push([s.c, i, x, y]); });
    Object.values(groups).forEach(g => g.forEach(([c, i, x, y], j) => { let dx = 0, dy = 0; if (g.length > 1) { const o = j ? .47 : -.47; if (NARM !== 4) { const h = W / 2, d = Math.hypot(x - h, y - h) || 1; dx = (x - h) / d * o * .7; dy = (y - h) / d * o * .7; } else { const gg = gridOf(c, st.p[c][i]); if (gg && SZ(gg[1]) > SZ(gg[0])) dy = o; else dx = o; } } out[c + i] = [x + dx, y + dy]; }));
    return out; };
  const layout = (instant) => {
    const st = S.st, fp = finalPos();
    for (const s of st.seats) st.p[s.c].forEach((v, i) => { const el = $('#pc-' + s.c + i); if (!el || el.classList.contains('moving')) return; const [x, y] = fp[s.c + i], L = px(x), T = px(y);
      if (el.style.left !== L || el.style.top !== T) { el.style.transition = instant ? 'none' : ''; el.style.left = L; el.style.top = T; } el.classList.toggle('pz-in', v === GOAL); });
    st.seats.forEach((s, k) => { const pl = $(`[data-seat="${k}"]`); if (!pl) return; pl.classList.toggle('on', k === st.turn && st.ph !== 'over'); const h = st.p[s.c]; const hn = h.filter(v => v < 0).length, gn = h.filter(v => v === GOAL).length, hk = hn + ':' + gn, hm = pl.querySelector('.pz-home'); if (hm.dataset.k !== hk) { hm.dataset.k = hk; hm.innerHTML = `<span title="En casa">${I.home}${hn}</span><span title="En la meta">${I.goal}${gn}</span>`; } });
  };
  const say = (t, cls = '') => { const m = $('#pzmsg'); if (!m) return; m.className = 'pz-msg show ' + cls; m.innerHTML = t; clearTimeout(say.t); say.t = setTimeout(() => { m.className = 'pz-msg'; }, 2600); };
  const floatAt = (c, i, txt) => { const el = $('#pc-' + c + i), b = $('#pzb'); if (!el || !b) return; const f = document.createElement('div'); f.className = 'pz-float'; f.textContent = txt; f.style.left = el.style.left; f.style.top = el.style.top; b.appendChild(f); setTimeout(() => f.remove(), 1400); };
  const placeDice = () => { const sl = innerWidth < 600 ? $('#pzdt') : $(`[data-seat="${S.st.turn}"] .pz-dslot`), d = $('#pzd'); if (sl && d && d.parentNode !== sl) sl.appendChild(d); };
  // movimiento suave: una sola animación continua por todas las casillas, con un saltito por casilla, y termina justo en su lugar final
  const hopTo = (el, pts, fin) => new Promise((res) => {
    if (fin) pts = pts.slice(0, -1).concat([fin]); if (!pts.length) return res();
    el.getAnimations().forEach(a => a.cancel()); $$('.pz-pc.can').forEach(x => x.classList.remove('can')); $$('.pz-chips').forEach(x => x.remove()); el.style.transition = 'none'; el.classList.add('moving');
    const n = pts.length, per = n === 1 ? 420 : n > 8 ? 115 : 150, lift = n === 1 ? -38 : -22, sc = n === 1 ? 1.25 : 1.1, frames = [];
    let ax = el.style.left, ay = el.style.top;
    frames.push({ left: ax, top: ay, transform: 'translate(-50%,-50%) scale(1)', offset: 0, easing: 'ease-out' });
    pts.forEach(([x, y], k) => { const L = px(x), T = px(y); const o0 = k / n, o1 = (k + 1) / n;
      frames.push({ transform: `translate(-50%,-50%) translateY(${lift}%) scale(${sc})`, offset: o0 + (o1 - o0) / 2, easing: 'ease-in' });
      frames.push({ left: L, top: T, transform: 'translate(-50%,-50%) scale(1)', offset: o1, easing: 'ease-out' }); });
    // left/top intermedios: interpolar en los fotogramas del salto
    for (let k = 1; k < frames.length; k += 2) { const p = frames[k - 1], q = frames[k + 1]; frames[k].left = ((parseFloat(p.left) + parseFloat(q.left)) / 2).toFixed(3) + '%'; frames[k].top = ((parseFloat(p.top) + parseFloat(q.top)) / 2).toFixed(3) + '%'; }
    for (let k = 0; k < n; k++) setTimeout(() => snd.hop(k), (k + 1) * per - 30);
    const last = pts[n - 1]; el.style.left = px(last[0]); el.style.top = px(last[1]);
    const an = el.animate(frames, { duration: n * per, easing: 'linear' });
    an.finished.catch(() => { }).then(() => { el.classList.remove('moving'); res(); });
  });
  // explosión de estrellas donde comen
  const boom = (el) => { const b = $('#pzb'); if (!b) return; const f = document.createElement('div'); f.className = 'pz-boom'; f.style.left = el.style.left; f.style.top = el.style.top;
    f.innerHTML = '<b></b>' + Array.from({ length: 10 }, (_, k) => `<i class="s${k % 3}" style="--r:${k * 36}deg"></i>`).join(''); b.appendChild(f); setTimeout(() => f.remove(), 1100); };
  // la ficha comida regresa a su casa brincando
  const bounceHome = async (el, [hx, hy]) => {
    el.style.transition = 'none'; const x0 = parseFloat(el.style.left) / 100 * W, y0 = parseFloat(el.style.top) / 100 * W, n = 5;
    for (let k = 1; k <= n; k++) { const ax = x0 + (hx - x0) * (k - 1) / n, ay = y0 + (hy - y0) * (k - 1) / n, bx = x0 + (hx - x0) * k / n, by = y0 + (hy - y0) * k / n, hgt = 150 - k * 22;
      snd.boing(k); await el.animate([{ left: px(ax), top: px(ay), transform: 'translate(-50%,-50%) scaleX(1.25) scaleY(.75)' }, { transform: `translate(-50%,-50%) translateY(-${hgt}%) rotate(${k * 72}deg) scale(1.25)`, offset: .5 }, { left: px(bx), top: px(by), transform: 'translate(-50%,-50%) scaleX(1.3) scaleY(.7)' }], { duration: 300 - k * 12, easing: 'ease-in-out' }).finished.catch(() => { });
      el.style.left = px(bx); el.style.top = px(by); }
    await el.animate([{ transform: 'translate(-50%,-50%) scaleX(1.3) scaleY(.7)' }, { transform: 'translate(-50%,-50%) scale(1)' }], { duration: 160 }).finished.catch(() => { });
  };
  const pathPts = (c, i, from, to) => { if (from < 0) return [spot(c, 0, i)]; const r = []; for (let s = from + 1; s <= to; s++) r.push(spot(c, s, i)); return r; };
  const nameC = (c) => { const s = S.st.seats.find(x => x.c === c); return s ? s.name : CN[c]; };
  const animate = async (evs) => {
    for (let ix = 0; ix < evs.length; ix++) { const e = evs[ix];
      if (!S || S.dead) return;
      if (e.e === 'roll') { placeDice(); snd.roll(); $$('#pzd .pz-die').forEach((d, k) => showDie(d, e.d[k], k, true)); await wait(1050); if (e.d[0] === e.d[1]) say(`${I.dice}${I.dice} ¡Dobles!`, 'gold'); }
      else if (e.e === 'move') { const el = $('#pc-' + e.c + e.i); if (el) { const nextEat = evs[ix + 1] && evs[ix + 1].e === 'eat'; await hopTo(el, pathPts(e.c, e.i, e.from, e.to), nextEat ? null : finalPos()[e.c + e.i]); } if (e.exit) say(`${esc(nameC(e.c))} saca ficha`); }
      else if (e.e === 'eat') { const el = $('#pc-' + e.c + e.i), by = $('#pc-' + e.by + e.byI); snd.ko(); floatAt(e.by, e.byI, '+20');
        if (by) by.animate([{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: 'translate(-50%,-50%) translateY(-45%) scale(1.7)', offset: .35 }, { transform: 'translate(-50%,-50%) scaleX(1.35) scaleY(.6)', offset: .6 }, { transform: 'translate(-50%,-50%) scale(1)' }], { duration: 520 });
        if (el) { boom(el); const bd = $('#pzb'); bd && bd.animate([{ transform: 'none' }, { transform: 'translate(-6px,3px)' }, { transform: 'translate(5px,-4px)' }, { transform: 'translate(-3px,2px)' }, { transform: 'none' }], { duration: 380 });
          el.classList.add('ko'); await wait(380); await bounceHome(el, spot(e.c, -1, e.i)); el.classList.remove('ko'); }
        say(`${I.boom} ¡${esc(nameC(e.by))} se comió una ficha de ${esc(nameC(e.c))}! <b>+20</b>`, 'red'); await wait(250); }
      else if (e.e === 'goal') { snd.home(); floatAt(e.c, e.i, '+10'); say(`${I.goal} ¡Ficha en la meta! <b>+10</b>`, 'gold'); await wait(300); }
      else if (e.e === 'bridge') { snd.bridge(); say(e.mix ? `${I.bridge} ¡Puente de ${e.cs.map(x => CN[x]).join(' y ')}! Solo pasan esos colores` : `${I.bridge} ¡Puente de ${CN[e.cs[0]]}! Solo pasa ${!e.star && S && S.st.team ? 'su equipo' : 'su dueño'}`); }
      else if (e.e === 'mustbreak') say(`${I.dice} ¡Doble! Elige qué puente abrir`);
      else if (e.e === 'triple') { snd.bad(); say(`${I.boom} ¡Tres dobles! La ficha más adelantada vuelve a casa`, 'red'); if (e.i >= 0) { const el = $('#pc-' + e.c + e.i); if (el) { const [x, y] = spot(e.c, -1, e.i); await el.animate([{ left: el.style.left, top: el.style.top, transform: 'translate(-50%,-50%) scale(1)' }, { left: px(x), top: px(y), transform: 'translate(-50%,-50%) rotate(540deg) scale(1)' }], { duration: 700 }).finished.catch(() => { }); } } await wait(600); }
      else if (e.e === 'none') { say('No hay jugada posible con esos dados'); await wait(700); }
      else if (e.e === 'lost') { say(`No se pueden contar ${e.n}: ninguna ficha puede moverse`); await wait(500); }
      else if (e.e === 'again') { await wait(250); }
      else if (e.e === 'bot') say(`${esc(nameC(e.c))} se desconectó: sigue la compu hasta que vuelva`);
      else if (e.e === 'back') say(`${I.live} ¡${esc(nameC(e.c))} volvió a la mesa!`);
      else if (e.e === 'turn') { await wait(200); layout(); placeDice(); if (myTurn()) snd.mine(); }
      else if (e.e === 'win') { layout(); await wait(300); return finish(e.w); }
      if (!(e.e === 'move' && evs[ix + 1] && evs[ix + 1].e === 'eat')) layout();
    }
  };
  // cola: todas las acciones pasan por aquí, en orden, en cada aparato
  const run = async () => {
    if (S.busy) return; const me = S; S.busy = true;
    while (S === me && S.q.length && !S.dead) { const a = S.q.shift(); const evs = step(S.st, a); await animate(evs); }
    if (S !== me) return; S.busy = false; hostSave(); if (!S.dead) prompt();
  };
  const hostSave = () => { if (!S) return; if (S.host && S.mode === 'live') K.live.saveHost('pz', { code: S.code, st: S.st, q: S.q, theme: S.theme }); else if (S.mode !== 'live' && K.partidas) K.partidas.auto('pz', S); };
  const push = (a) => { S.q.push(a); hostSave(); run(); };
  // quien manda (este aparato en local, el anfitrión en vivo) decide dados y jugadas de la compu
  const boss = () => S.mode === 'local' || S.host;
  const act = (a) => {
    if (S.mode === 'local') return push(a);
    if (S.host) { S.peers.forEach(p => p.send({ t: 'do', a })); push(a); } else S.link.send({ t: 'want', a });
  };
  const roll = () => { const d = [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)]; if (S.cheat) { const c = S.cheat.shift(); if (c) { d[0] = c[0]; d[1] = c[1]; } } return { t: 'roll', d }; };
  const prompt = () => {
    const st = S.st; $$('.pz-pc').forEach(e => e.classList.remove('can')); const dz = $('#pzd'); if (dz) dz.classList.remove('tap');
    if (st.ph === 'over') return; const seat = st.seats[st.turn];
    $$('#pzd .pz-die').forEach((d, k) => d.classList.toggle('used', st.ph === 'move' && st.u[k] && !st.bon.length));
    const hint = $('#pzhint');
    if (seat.kind === 'bot') { if (hint) hint.innerHTML = `${I.bot}Turno de <b>${esc(seat.name)}</b>`; if (boss()) { clearTimeout(S.bt); S.bt = setTimeout(() => { if (S.dead || S.busy) return; if (st.ph === 'roll') act(roll()); else { const m = botPick(st); if (m) act(m); } }, st.ph === 'roll' ? 650 : 750); } return; }
    if (!myTurn()) { if (hint) hint.textContent = `Turno de ${seat.name}…`; return; }
    if (st.ph === 'roll') { if (hint) hint.innerHTML = `${S.mode === 'local' && S.humans > 1 ? `<b>${esc(seat.name)}</b>: ` : ''}Toca los dados para tirar`; if (dz) dz.classList.add('tap'); return; }
    const ops = options(st); if (hint) hint.innerHTML = st.bon.length ? `${I.gift}Cuenta <b>${st.bon[0]}</b> con la ficha que elijas` : st.must ? 'Doble · Elige una ficha para abrir un puente'
      : st.opened ? 'Elige otra jugada sin rehacer el puente' : 'Toca una ficha que brilla para moverla';
    const seen = new Set(); ops.forEach(o => { const k = o.c + o.i; if (seen.has(k)) return; seen.add(k); const el = $('#pc-' + k); if (el) el.classList.add('can'); });
    ringSizes();
  };
  // círculo grande y translúcido en cada ficha que se puede mover; no se encima con las fichas vecinas
  const cen = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; };
  const ringSizes = () => { const all = $$('.pz-pc'), can = $$('.pz-pc.can');
    can.forEach(el => { const [x, y, w] = cen(el); let d = w * 1.25; all.forEach(o => { if (o === el) return; const [a, b] = cen(o); const dd = Math.hypot(a - x, b - y); if (dd > 1) d = Math.min(d, dd * (o.classList.contains('can') ? .5 : .92)); }); el.style.setProperty('--rr', Math.max(w * .62, d) + 'px'); }); };
  const nearCan = (ev) => { let best = null, bd = 1e9; $$('.pz-pc.can').forEach(el => { const [x, y] = cen(el), d = Math.hypot(ev.clientX - x, ev.clientY - y), rr = parseFloat(el.style.getPropertyValue('--rr')) || 0; if (d <= rr + 2 && d < bd) { bd = d; best = el; } }); return best; };
  const choose = (c, i) => {
    if (!myTurn() || S.busy || S.st.ph !== 'move') return; const ops = options(S.st).filter(o => o.c === c && o.i === +i); if (!ops.length) return;
    const uniq = []; ops.forEach(o => { if (!uniq.some(u => JSON.stringify(u.use) === JSON.stringify(o.use) && u.exit === o.exit)) uniq.push(o); });
    const go = (o) => { $$('.pz-chips').forEach(x => x.remove()); act({ t: 'mv', c: o.c, i: o.i, use: o.use, exit: !!o.exit }); };
    if (uniq.length === 1 || uniq.every(o => o.n === uniq[0].n && o.to === uniq[0].to)) return go(uniq[0]);
    $$('.pz-chips').forEach(x => x.remove()); const el = $('#pc-' + c + i), ch = document.createElement('div'); ch.className = 'pz-chips'; ch.style.left = el.style.left; ch.style.top = el.style.top;
    ch.innerHTML = uniq.map((o, k) => `<button data-k="${k}">${o.exit ? I.exit + 'Sacar' : '<b class="mp-n">' + o.n + '</b>'}${o.use === 'b' ? '' : o.use.length > 1 ? ' (suma)' : ''}${o.cap ? I.boom : ''}${o.to === GOAL ? I.goal : ''}</button>`).join('');
    $('#pzb').appendChild(ch); ch.querySelectorAll('button').forEach(b => b.onclick = (ev) => { ev.stopPropagation(); go(uniq[+b.dataset.k]); });
  };
  // experiencia (Esencia) para las criaturas al terminar cualquier juego de mesa: más al ganador; tope diario para que no reemplace a estudiar
  G.reward = (P, how, len) => { if (!K.essGain) return 0; P.games = P.games || {}; const d = K.today ? K.today() : new Date().toISOString().slice(0, 10), g = P.games.essDay && P.games.essDay.d === d ? P.games.essDay : (P.games.essDay = { d, n: 0 });
    let n = how === 'win' ? 30 : how === 'draw' ? 18 : 12; if (len != null && len < 10) n = 3; n = Math.min(n, Math.max(0, 150 - g.n)); g.n += n; return n ? K.essGain(P, n) : 0; };
  const finish = (w) => {
    const st = S.st, names = st.seats.filter(s => w.includes(s.c)).map(s => s.name);
    sfx.levelup && sfx.levelup(); setTimeout(() => sfx.fanfare && sfx.fanfare(), 600);
    const me = st.seats.filter(s => s.kind === 'human' && (S.mode === 'local' || s.dev === S.dev) && s.pid);
    const ess = []; me.forEach(s => { const P = K.state.profiles[s.pid]; if (!P) return; const g = gm(P); g.pz = g.pz || { n: 0, w: 0 }; g.pz.n++; if (w.includes(s.c)) g.pz.w++; const e = G.reward(P, w.includes(s.c) ? 'win' : 'lose'); if (e) ess.push(`${I.star} ${esc(s.name)}: +${e} Esencia`); K.save(P.id); });
    const ov = document.createElement('div'); ov.className = 'ar-ov dark mp-winov'; ov.innerHTML = `<div class="pz-win mp-win"><div class="pz-conf mp-conf">${Array.from({ length: 26 }, (_, k) => `<i style="--d:${k * .11}s;--x:${(k * 37) % 100}%"></i>`).join('')}</div><div class="mp-rays"></div><div class="mp-crest">${I.trophy}</div><div class="mp-wdots">${w.map(dot).join('')}</div><h2>¡${esc(names.join(' y '))} ${names.length > 1 ? 'ganan' : 'gana'}!</h2><p class="muted" style="color:#e9dcc0">${st.team ? 'La pareja metió sus 8 fichas.' : 'Metió sus 4 fichas en la meta.'}</p>${ess.map(x => `<p style="color:#ffe9a8">${x}</p>`).join('')}<button class="btn" id="ok">Volver</button></div>`;
    document.body.appendChild(ov); ov.querySelector('#ok').onclick = () => { ov.remove(); leave(); };
  };
  // el invitado vuelve: se arma otra vez la mesa con el estado que manda el anfitrión
  const reopen = (link, m) => { const o = S; o.dead = true; clearTimeout(o.bt); const ov = $('#pzov'); if (ov) ov.remove();
    open({ mode: 'live', host: false, dev: o.dev, P: o.P, link, code: o.code, st: m.st, theme: m.theme }); guestNet(); (m.q || []).forEach(a => push(a)); };
  const leave = () => { if (!S) return; S.dead = true; clearTimeout(S.bt); S.re && S.re.stop(); if (S.mode === 'live') { K.live.forget('pz'); if (S.host) K.live.dropHost('pz'); if (S.host) (S.peers || []).forEach(p => p.send({ t: 'end' })); else if (S.link) S.link.send({ t: 'quit' }); } try { (S.peers || []).forEach(p => p.close()); S.link && S.link.close(); S.room && S.room.close(); } catch (e) { } S = null; document.body.classList.remove('pz-on'); const ov = $('#pzov'); if (ov) ov.remove(); (K.toHome ? K.toHome() : K._tab && K._tab('arena')); };
  const open = (sess) => {
    S = Object.assign({ q: [], busy: false, dead: false }, sess);
    hostSave();
    const st = S.st; useN(st.n); const T = theme(S.theme), skins = {}; st.seats.forEach(s => { skins[s.c] = s.skin || ''; });
    S.humans = st.seats.filter(s => s.kind === 'human').length;
    document.querySelectorAll('.ar-ov').forEach(o => o.remove()); document.body.classList.add('pz-on');
    const many = NARM !== 4, sc = st.seats.map(x => x.c), top = sc.slice(0, Math.ceil(sc.length / 2)), bot = sc.slice(Math.ceil(sc.length / 2));
    const order = ['ve', 'ro', 'am', 'az'], pl = (c) => { const k = seatOf(c); return k < 0 ? '<div></div>' : plateHTML(st.seats[k], k); };
    const ov = document.createElement('div'); ov.id = 'pzov'; ov.className = 'pz mp mp-pz th-' + T.id + (NARM !== 4 ? ' many' : '');
    ov.innerHTML = `${G.mpRoom(T.bg)}<div class="pz-top"><button class="pz-x" id="pzx" aria-label="Salir">${I.x}</button><b>${I.dice}${tableTitle(st)}</b>${S.code ? `<span class="pz-code">Sala ${esc(S.code)}</span>` : '<span></span>'}<button class="pz-x" id="pzs" aria-label="Sonido">${sfx.on ? I.sndOn : I.sndOff}</button></div>
      ${many ? `<div class="pz-row r1" style="--k:${top.length}">${top.map(pl).join('')}</div>` : `<div class="pz-row">${pl(order[0])}${pl(order[1])}</div>`}
      <div class="pz-bw"><div class="pz-board" id="pzb" style="--pw:${(NARM === 4 ? 4.45 : 88 / W).toFixed(2)}%">${boardSVG(T, st.seats.map(s => s.c))}${st.seats.map(s => [0, 1, 2, 3].map(i => pcHTML(s.c, i, skins[s.c])).join('')).join('')}<div class="pz-msg" id="pzmsg"></div></div></div>
      ${many ? `<div class="pz-row r2" style="--k:${bot.length}">${bot.map(pl).join('')}</div>` : `<div class="pz-row">${pl(order[2])}${pl(order[3])}</div>`}
      <div class="pz-hint" id="pzhint"></div><div class="pz-dt" id="pzdt"></div>
      <div id="pzd" class="pz-dice">${dieHTML()}${dieHTML()}</div>`;
    document.body.appendChild(ov);
    $$('#pzd .pz-die').forEach((d, k) => showDie(d, st.d[k], k, false));
    layout(true); placeDice();
    $('#pzx').onclick = () => { if (confirmLeave()) leave(); };
    $('#pzs').onclick = (e) => { sfx.on = !sfx.on; e.currentTarget.innerHTML = sfx.on ? I.sndOn : I.sndOff; };
    $('#pzd').onclick = () => { if (S.busy || !myTurn() || S.st.ph !== 'roll') return; if (boss()) act(roll()); else S.link.send({ t: 'want', a: { t: 'roll' } }); $('#pzd').classList.remove('tap'); };
    $('#pzb').onclick = (ev) => { if (ev.target.closest('.pz-chips')) return; const p = nearCan(ev) || ev.target.closest('.pz-pc'); if (p) choose(p.dataset.c, p.dataset.i); else $$('.pz-chips').forEach(x => x.remove()); };
    if (st.qe && !st.qe.seen && K.QE) { const me = S; st.qe.seen = 1; hostSave(); // cinemática «¿Quién empieza?» antes del primer dado
      K.QE.show(st.seats.map(s => ({ name: s.name, img: s.skin || '', cpu: s.kind !== 'human', color: CC[s.c][0] })), st.qe, { game: 'Parchís', all: false }).then(() => { if (S === me && !S.dead) prompt(); }); }
    else prompt();
  };
  const confirmLeave = () => S.st.ph === 'over' || window.confirm('¿Salir de la partida?');

  // ---------- en vivo ----------
  const hostNet = () => {
    S.peers.forEach(p => wireHostPeer(p));
  };
  const wireHostPeer = (p) => {
    p.on((m) => { if (!S || S.dead) return; if (m.t === 'want') { const st = S.st, seat = st.seats[st.turn]; if (!seat || seat.dev !== p.dev) return;
      if (m.a.t === 'roll') { if (st.ph === 'roll' && !S.busy) act(roll()); }
      else if (m.a.t === 'mv') { if (options(st).some(o => o.c === m.a.c && o.i === m.a.i)) act(m.a); } } });
    // si se corta (iPhone en segundo plano), se le espera unos segundos; luego juega la compu hasta que vuelva
    p.onclose = () => { if (!S || S.dead) return; const i = S.peers.indexOf(p); if (i >= 0) S.peers.splice(i, 1); const me = S;
      setTimeout(() => { if (S !== me || S.dead || S.st.ph === 'over' || S.peers.some(q => q.dev === p.dev)) return; const s = S.st.seats.find(x => x.dev === p.dev); if (s) act({ t: 'bot', c: s.c, away: true }); }, p.quit ? 0 : GRACE); };
    p.on0 = p.h; p.on((m) => { if (m.t === 'quit') p.quit = true; else p.on0 && p.on0(m); });
  };
  // alguien vuelve a entrar con el mismo código a media partida: recibe la partida tal como va y su mismo color
  const resumeGuest = (p, m) => {
    if (!S || S.dead || S.mode !== 'live' || !S.host || S.st.ph === 'over') { p.send({ t: 'full' }); return; }
    const st = S.st, s = st.seats.find(x => x.kind !== 'bot' ? x.dev === m.dev : x.away && x.away === m.dev) || st.seats.find(x => x.kind === 'bot' && x.away && x.name === m.name);
    if (!s || s.dev === S.dev) { p.send({ t: 'full' }); return; }
    S.peers.filter(q => q.dev === m.dev).forEach(q => { q.onclose = null; ((_i) => _i >= 0 && S.peers.splice(_i, 1))(S.peers.indexOf(q)); try { q.close(); } catch (e) { } });
    p.dev = m.dev; S.peers.push(p); wireHostPeer(p);
    p.send({ t: 'go', st: JSON.parse(JSON.stringify(st)), q: S.q.slice(), theme: S.theme });
    if (s.kind === 'bot') act({ t: 'back', c: s.c, dev: m.dev });
  };
  const guestNet = () => {
    S.link.on((m) => { if (!S || S.dead) return; if (m.t === 'do') push(m.a); else if (m.t === 'end') { S.ended = true; K.toast('Quien creó la mesa terminó la partida'); leave(); } });
    // se cortó: se vuelve a entrar solo con el mismo código y se sigue con el mismo color
    S.link.onclose = () => { if (!S || S.dead || S.st.ph === 'over' || S.ended) return; say('Se cortó la conexión: volviendo a la mesa…', 'red'); const me = S, P = S.P;
      S.re = K.live.rejoin({ code: S.code, hello: { t: 'hi', name: P.name, dev: S.dev, skin: skinUrl(P) }, onQuit: () => { if (S === me) leave(); },
        onGo: (link, m) => { if (S !== me || S.dead) { link.close(); return; } reopen(link, m); } }); };
  };

  // ---------- menús ----------
  const ovl = (html, cls = '') => { const o = document.createElement('div'); o.className = 'ar-ov mp-ov ' + cls; o.innerHTML = html; document.body.appendChild(o); return o; };
  const meSeat = (P, c) => ({ c, name: P.name, pid: P.id, kind: 'human', skin: skinUrl(P) });
  // Los dos diagramas siguen las cuatro esquinas del tablero, leídas
  // de izquierda a derecha. También se distinguen por número de equipo.
  const layoutButton = adjacent => `<button type="button" data-layout="${adjacent ? 'juntos' : 'alternos'}">
    <span class="pz-plan" aria-hidden="true">${['ve','ro','am','az'].map(c => `<i style="--a:${CC[c][0]}">${tm(c, { adjacent }) + 1}</i>`).join('')}</span>
    <b>${adjacent ? 'Juntos' : 'Alternos'}</b><small>${adjacent ? 'Lado a lado' : 'Frente a frente'}</small></button>`;
  const modes = `<div class="k-modes pz-mode">
    <button class="k-mode" data-m="0"><i>${I.one}</i><b>Individual</b></button>
    <button class="k-mode" data-m="1"><i>${I.two}</i><b>2 contra 2</b></button></div>
    <div class="pz-layout" role="group" aria-label="Ubicación de los aliados" hidden>${layoutButton(false)}${layoutButton(true)}</div>`;
  const teamHTML = (nameOf, layout) => [0, 1].map(t => `<span>Equipo ${t + 1} · ` + COLS.filter(c => tm(c, layout) === t).map(c => `${dot(c)} ${esc(nameOf(c) || 'Libre')}`).join(' + ') + '</span>').join('<br>');
  const modeUI = (ov, choice, n, nameOf, update) => {
    const four = NARM === 4, complete = n === NARM, even = NARM % 2 === 0;
    const help = $('.pz-help', ov);
    if (!even || (!four && !complete)) choice.team = false;
    if (!four) choice.adjacent = false;
    if (help) help.textContent = choice.team ? 'Elige una persona o la compu para cada color.' : 'Elige quién juega con cada color (mínimo 2).';
    ov.querySelectorAll('.pz-mode [data-m]').forEach(b => {
      const teams = b.dataset.m === '1', selected = teams === choice.team;
      if (teams) b.querySelector('b').textContent = four ? '2 contra 2' : even ? (NARM / 2) + ' contra ' + (NARM / 2) : 'En equipos';
      b.classList.toggle('on', selected); b.setAttribute('aria-pressed', String(selected));
      b.disabled = teams && (!even || (!four && !complete));
      b.onclick = () => { choice.team = teams; update(); };
    });
    $('.pz-layout', ov).hidden = !choice.team || !four;
    ov.querySelectorAll('[data-layout]').forEach(b => {
      const adjacent = b.dataset.layout === 'juntos';
      b.setAttribute('aria-pressed', String(choice.adjacent === adjacent));
      b.onclick = () => { choice.adjacent = adjacent; update(); };
    });
    $('.pz-tinfo', ov).innerHTML = choice.team
      ? teamHTML(nameOf, choice) + '<br>' + (!complete ? 'Completa los cuatro colores con personas o la compu.' :
        '<span class="muted">Los aliados se ayudan en los puentes, salvo en las estrellas. Pueden comerse entre sí.</span>')
      : !even ? `Con ${NARM} colores se juega individualmente.`
      : complete ? 'Cada quien juega solo.' : `Para jugar en equipos, completa los ${NARM} colores.`;
    $('#go', ov).disabled = n < 2 || (choice.team && !complete);
  };
  // tamaño del tablero: de 4 a 8 colores
  const NSEL = '<div class="pz-nsel" style="display:flex;gap:6px;justify-content:center;align-items:center;margin:4px 0 10px;flex-wrap:wrap"><b class="small">Colores en el tablero:</b>' + [4, 5, 6, 7, 8].map(n => `<button class="btn sm ghost" data-n="${n}" style="min-width:44px">${n}</button>`).join('') + '</div>';
  const nselUI = (ov, set, minN = 4) => ov.querySelectorAll('.pz-nsel [data-n]').forEach(b => { const n = +b.dataset.n; b.className = 'btn sm ' + (n === NARM ? '' : 'ghost'); b.disabled = n < minN; b.onclick = () => set(n); });
  const BOTN = { am: 'Compu Sol', az: 'Compu Mar', ro: 'Compu Fuego', ve: 'Compu Hoja', mo: 'Compu Uva', na: 'Compu Mandarina', rs: 'Compu Flor', ci: 'Compu Ola' };
  G.parchisMenu = (P) => {
    const ov = ovl(`<div class="modal pz-menu"><h3>${I.dice}Parchís</h3><p class="muted small">Reglas de la casa: un 5 o una suma de 5 saca ficha · en estrella solo pasan los colores del puente, fuera también sus compañeros · con dobles elige un puente y ábrelo. El otro dado no puede mover la ficha que quedó ni rehacer el puente · tres dobles: a casa la más adelantada que no esté en estrella ni en su carril final · por parejas también se pueden comer · comer cuenta 20 · meter cuenta 10.</p>
      <button class="btn wide" id="vsc">${I.bot}Contra la compu</button>
      <button class="btn wide blue" id="loc" style="margin-top:10px">${I.fam}En este aparato (pasando el turno)</button>
      <button class="btn wide gold" id="liv" style="margin-top:10px">${I.live}En vivo: cada quien en su aparato</button>
      <button class="btn wide ghost" id="shop" style="margin-top:10px">${I.palette}Tableros y fichas <span class="mp-tk">${I.ticket}${tickets(P)}</span></button>
      <button class="btn wide ghost" id="cl" style="margin-top:10px">Cerrar</button></div>`);
    $('#cl', ov).onclick = () => ov.remove();
    $('#vsc', ov).onclick = () => { ov.remove(); setupLocal(P, false); };
    $('#loc', ov).onclick = () => { ov.remove(); setupLocal(P, true); };
    $('#liv', ov).onclick = () => { ov.remove(); liveMenu(P); };
    $('#shop', ov).onclick = () => { ov.remove(); shop(P, () => G.parchisMenu(P)); };
  };
  // mesa en este aparato: cada color puede ser nadie, la compu o una persona de la familia
  const setupLocal = (P, fam) => {
    const ppl = K.order().map(id => K.state.profiles[id]).filter(Boolean);
    useN(4); const seat = { am: P.id, az: fam ? null : 'bot', ro: 'bot', ve: fam ? null : 'bot' }; ALLC.slice(4).forEach(c => { seat[c] = fam ? null : 'bot'; }); const choice = { team: false, adjacent: false };
    if (fam) { const o = ppl.filter(x => x.id !== P.id); if (o[0]) seat.ro = o[0].id; }
    const opts = (c) => [['', 'Nadie'], ['bot', 'Compu'], ...ppl.map(x => [x.id, x.name])].map(([v, t]) => `<option value="${v}" ${String(seat[c] || '') === v ? 'selected' : ''}>${esc(t)}</option>`).join('');
    const draw = () => { nselUI(ov, (n) => { useN(n); draw(); }); ov.querySelector('.pz-seats').innerHTML = COLS.map(c => `<label class="pz-seat" style="--a:${CC[c][0]}"><i></i><span>${CN[c]}</span><select data-c="${c}">${opts(c)}</select></label>`).join('');
      ov.querySelectorAll('select').forEach(s => s.onchange = () => { seat[s.dataset.c] = s.value || null; check(); }); check(); };
    const check = () => { const n = COLS.filter(c => seat[c]).length; modeUI(ov, choice, n, (c) => seat[c] === 'bot' ? BOTN[c] : seat[c] && K.state.profiles[seat[c]] ? K.state.profiles[seat[c]].name : '', check); };
    const ov = ovl(`<div class="modal pz-menu"><h3>${fam ? I.fam + 'Partida en este aparato' : I.bot + 'Contra la compu'}</h3><p class="muted small pz-help">Elige quién juega con cada color (mínimo 2).</p>${NSEL}${modes}<div class="pz-seats"></div>
      <p class="small pz-tinfo" aria-live="polite" style="margin:6px 0 10px;font-weight:700"></p>
      <div class="grid2"><button class="btn ghost" id="bk">← Volver</button><button class="btn" id="go">¡Jugar!</button></div></div>`);
    $('#bk', ov).onclick = () => { ov.remove(); G.parchisMenu(P); };
    $('#go', ov).onclick = () => { const seats = COLS.filter(c => seat[c]).map(c => seat[c] === 'bot' ? { c, name: BOTN[c], kind: 'bot' } : meSeat(K.state.profiles[seat[c]], c));
      ov.remove(); open({ mode: 'local', P, st: newGame(seats, choice.team, NARM, choice.adjacent), theme: gm(P).board }); };
    draw();
  };
  // el anfitrión cerró la app: abre la misma mesa con la partida guardada; los demás vuelven solos
  const restoreHost = async (P, sv) => { if (!sv || !sv.st || sv.st.ph === 'over') { K.live.dropHost('pz'); K.toast('Esa partida ya terminó'); G.parchisMenu(P); return; }
    const dev = K.live.dev(); K.live.awayAll(sv.st, dev); useN(sv.st.n || 4);
    const room = await K.live.hostBack(sv.code, (p, m) => resumeGuest(p, m), () => G.parchisMenu(P)); if (!room) return;
    K.live.remember('pz', room.code); open({ mode: 'live', host: true, P, dev, peers: [], room, code: room.code, st: sv.st, theme: sv.theme }); (sv.q || []).forEach(a => push(a)); };
  const liveMenu = (P) => {
    const ov = ovl(`<div class="modal center pz-menu"><h3>${I.live}Parchís en vivo</h3><p class="muted">Una persona crea la mesa y los demás entran con el código, cada quien en su iPad o iPhone.</p>
      ${K.live.backHTML('pz')}<button class="btn wide" id="mk">Crear mesa</button><div class="row" style="margin-top:12px;justify-content:center"><input id="cd" maxlength="4" placeholder="CÓDIGO" value="${K.live.recent('pz')}" class="ar-in" style="text-transform:uppercase;letter-spacing:.3em;text-align:center;width:150px;font-size:22px;padding:10px;border-radius:14px;border:2px solid var(--line)"><button class="btn blue" id="jn">Entrar</button></div>
      <p class="small muted" id="st"></p><button class="btn ghost" id="bk">← Volver</button></div>`);
    K.live.wireBack(ov, 'pz', (sv) => { ov.remove(); restoreHost(P, sv); }, (c) => { $('#cd', ov).value = c; $('#jn', ov).click(); });
    $('#bk', ov).onclick = () => { ov.remove(); G.parchisMenu(P); };
    $('#mk', ov).onclick = () => { ov.remove(); hostLobby(P); };
    $('#jn', ov).onclick = async () => { const code = $('#cd', ov).value.trim(); if (code.length < 4) return; $('#st', ov).textContent = 'Conectando…';
      try { const link = await K.live.enter(code); ov.remove(); guestLobby(P, link); } catch (e) { $('#st', ov).textContent = K.live.errText(e); } };
    return ov;
  };
  // invitaciones a la familia (invitar.js): abrir la mesa directo y entrar con el código de una invitación
  G.pzHost = (P) => { hostLobby(P); };
  G.pzJoin = (P, code) => { const ov = liveMenu(P); $('#cd', ov).value = code; $('#jn', ov).click(); };

  const devId = () => K.live.dev(); const GRACE = 12000;
  const hostLobby = async (P) => {
    useN(4); const dev = devId(); const seats = { am: Object.assign(meSeat(P, 'am'), { dev }) }; ALLC.slice(1).forEach(c => { seats[c] = null; }); const peers = []; const choice = { team: false, adjacent: false }; let room = null, started = false;
    const ov = ovl(`<div class="modal center pz-menu"><h3>${I.live}Mesa de parchís</h3><div class="ar-code" id="code">····</div><p class="muted small">Diles este código. Cada quien toca «Entrar» en su aparato.</p>${NSEL}${modes}<div class="pz-seats" id="ls"></div>
      <p class="small pz-tinfo" aria-live="polite" style="margin:6px 0 10px;font-weight:700"></p><div class="grid2" style="margin-top:10px"><button class="btn ghost" id="bk">Cancelar</button><button class="btn" id="go">¡Empezar!</button></div><p class="small muted" id="st">Abriendo mesa…</p></div>`);
    const send = (o) => peers.forEach(p => p.send(o));
    const lobby = () => send({ t: 'lobby', seats, ...choice, n: NARM });
    const humans = () => ALLC.filter(c => seats[c] && seats[c].dev).length;
    const resize = (n) => { useN(n); ALLC.filter(c => !COLS.includes(c) && seats[c]).forEach(c => { const s0 = seats[c]; seats[c] = null; if (s0.dev) { const f = COLS.find(x => !seats[x] || seats[x].kind === 'bot'); if (f) seats[f] = Object.assign(s0, { c: f }); } }); draw(); lobby(); };
    const draw = () => { nselUI(ov, resize, Math.max(4, humans())); $('#ls', ov).innerHTML = COLS.map(c => { const s = seats[c]; return `<label class="pz-seat" style="--a:${CC[c][0]}"><i></i><span>${CN[c]}</span>${s && s.dev ? `<b>${esc(s.name)}${s.dev === dev ? ' (tú)' : ''}</b>` : `<select data-c="${c}"><option value="" ${!s ? 'selected' : ''}>Libre / nadie</option><option value="bot" ${s && s.kind === 'bot' ? 'selected' : ''}>Compu</option></select>`}</label>`; }).join('');
      ov.querySelectorAll('select').forEach(x => x.onchange = () => { seats[x.dataset.c] = x.value === 'bot' ? { c: x.dataset.c, name: BOTN[x.dataset.c], kind: 'bot' } : null; draw(); lobby(); });
      const n = COLS.filter(c => seats[c]).length; modeUI(ov, choice, n, (c) => seats[c] && seats[c].name, () => { draw(); lobby(); }); };
    $('#bk', ov).onclick = () => { send({ t: 'bye' }); peers.forEach(p => p.close()); room && room.close(); ov.remove(); G.parchisMenu(P); };
    draw();
    try { room = await K.live.room((p) => {
        if (started) { p.on((m) => { if (m.t === 'hi') resumeGuest(p, m); }); return; }
        p.on((m) => { if (m.t === 'hi') { peers.filter(q => q.dev === m.dev).forEach(q => { q.onclose = null; ((_i) => _i >= 0 && peers.splice(_i, 1))(peers.indexOf(q)); try { q.close(); } catch (e) { } }); COLS.forEach(x => { if (seats[x] && seats[x].dev === m.dev && x !== 'am') seats[x] = null; }); const c = COLS.find(x => !seats[x] || (seats[x].kind === 'bot')); if (!c) { p.send({ t: 'full' }); return; } p.dev = m.dev; seats[c] = { c, name: m.name, kind: 'human', dev: m.dev, skin: m.skin || '' }; peers.push(p); sfx.coin(); draw(); lobby(); } });
        p.onclose = () => { const i = peers.indexOf(p); if (i >= 0) peers.splice(i, 1); const c = COLS.find(x => seats[x] && seats[x].dev === p.dev); if (c && !started) { seats[c] = null; draw(); lobby(); } };
      });
      $('#code', ov).textContent = room.code; K.inv && K.inv.lobby(ov, 'pz', room.code, P); $('#st', ov).textContent = 'Esperando jugadores…';
    } catch (e) { $('#st', ov).textContent = K.live.errText(e); }
    $('#go', ov).onclick = () => { if (!room) return; started = true; const list = COLS.filter(c => seats[c]).map(c => seats[c]); const st = newGame(list, choice.team, NARM, choice.adjacent);
      send({ t: 'go', st, theme: gm(P).board }); ov.remove(); K.live.remember('pz', room.code); open({ mode: 'live', host: true, dev, P, peers, room, code: room.code, st, theme: gm(P).board }); peers.forEach(wireHostPeer); };
  };
  const guestLobby = (P, link) => {
    const dev = devId();
    const ov = ovl(`<div class="modal center pz-menu"><h3>${I.live}Mesa ${esc(link.code)}</h3><p class="muted small">Ya estás dentro. Espera a que quien creó la mesa toque «Empezar».</p><div class="pz-seats" id="ls"></div><button class="btn ghost" id="bk">Salir</button></div>`);
    $('#bk', ov).onclick = () => { link.close(); ov.remove(); G.parchisMenu(P); };
    link.on((m) => {
      if (m.t === 'lobby') { useN(m.n || 4); $('#ls', ov).innerHTML = COLS.map(c => { const s = m.seats[c]; return `<div class="pz-seat" style="--a:${CC[c][0]}"><i></i><span>${CN[c]}</span><b>${s ? esc(s.name) + (s.dev === dev ? ' (tú)' : '') : '—'}</b></div>`; }).join('') + (m.team ? `<p class="small" style="font-weight:700">${I.two}${NARM === 4 ? '2 contra 2 · ' + pairLabel(m) : 'En equipos'}<br>${teamHTML(c => (m.seats[c] || {}).name, m)}</p>` : `<p class="small">${I.one}Individual</p>`); }
      else if (m.t === 'full') { K.toast('La mesa ya está llena o empezó'); link.close(); ov.remove(); }
      else if (m.t === 'go') { ov.remove(); K.live.remember('pz', link.code); open({ mode: 'live', host: false, dev, P, link, code: link.code, st: m.st, theme: m.theme }); guestNet(); (m.q || []).forEach(a => push(a)); }
    });
    link.onclose = () => { if (document.body.contains(ov)) { K.toast('La mesa se cerró'); ov.remove(); } };
    link.send({ t: 'hi', name: P.name, dev, skin: skinUrl(P) });
  };
  // tienda: tableros con tema (boletos) y criatura sobre tus fichas
  const shop = (P, back) => {
    const g = gm(P), coll = (P.arena && P.arena.coll) || {};
    const ov = ovl(`<div class="ar-sheet pz-shop"><div class="row"><button class="btn ghost sm" id="bk">← Volver</button><h2 style="margin:0 0 0 8px">${I.palette}Tableros y fichas</h2><span class="pill mp-tk" style="margin-left:auto">${I.ticket}${tickets(P)}</span></div>
      <p class="muted small">Cada lección terminada te da 1 boleto. Mientras más avanzas en tu idioma, más tableros puedes comprar.</p>
      <div class="pz-th">${THEMES.map(t => { const own = g.own.includes(t.id); return `<button class="pz-tc ${g.board === t.id ? 'on' : ''}" data-t="${t.id}" style="background:${t.bg}"><div class="pz-mini" style="background:${t.frame}"><i style="background:${t.cell}"></i><i style="background:${CC.am[0]}"></i><i style="background:${t.safe}"></i><i style="background:${CC.az[0]}"></i></div><b>${decoIcon(t)}${esc(t.n)}</b><small>${g.board === t.id ? I.ok + 'En uso' : own ? 'Usar' : I.ticket + t.cost}</small></button>`; }).join('')}</div>
      <h3 class="ar-h">Criatura sobre tus fichas</h3><p class="muted small">Los colores no cambian; tu criatura aparece encima de tus fichas.</p>
      <div class="pz-sk"><button class="pz-skc ${!g.skin ? 'on' : ''}" data-s=""><i class="pz-pc0" style="--a:${CC.am[0]};--b:${CC.am[1]}"></i><small>Clásica</small></button>${Object.entries(coll).map(([u, c]) => `<button class="pz-skc ${g.skin === u ? 'on' : ''}" data-s="${u}"><i class="pz-pc0" style="--a:${CC.am[0]};--b:${CC.am[1]}"><img src="${AR().img(c)}" alt=""></i><small>${esc(c.nick || (AR().sp(c.sp).forms || [])[c.f] || '')}</small></button>`).join('') || '<p class="muted small">Todavía no tienes criaturas: gánalas practicando.</p>'}</div></div>`, 'sheet');
    $('#bk', ov).onclick = () => { ov.remove(); back && back(); };
    ov.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const t = theme(b.dataset.t);
      if (!g.own.includes(t.id)) { if (tickets(P) < t.cost) { sfx.wrong(); K.toast(`Te faltan ${t.cost - tickets(P)} boletos: completa más lecciones`); return; } if (!window.confirm(`¿Comprar el tablero ${t.n} por ${t.cost} boletos?`)) return; g.spent += t.cost; g.own.push(t.id); sfx.coin(); }
      g.board = t.id; K.save(P.id); sfx.tap(); ov.remove(); shop(P, back); });
    ov.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { g.skin = b.dataset.s || null; K.save(P.id); sfx.tap(); ov.remove(); shop(P, back); });
  };
  // menú de juegos de mesa
  G.menu = (P) => {
    const ov = ovl(`<div class="modal pz-menu"><h3>Juegos de mesa</h3><p class="muted small">Para jugar en familia, en un aparato o cada quien en el suyo.</p>
      <button class="ar-big pz-gm" id="g1"><span class="pz-gi">${K.ini ? K.ini.ICON.parchis() : ''}</span><b>Parchís</b><small>Individual o por parejas, contra la compu o en vivo</small></button>
      <button class="ar-big pz-gm" id="g2" style="background:linear-gradient(135deg,#8a5a2b,#3b2414)"><span class="pz-gi">${K.ini ? K.ini.ICON.domino() : ''}</span><b>Dominó</b><small>Doble seis, por parejas o individual · con escuelita</small></button>
      <button class="ar-big pz-gm" id="g3" style="background:linear-gradient(135deg,#3a3f5c,#111526)"><span class="pz-gi">${K.ini ? K.ini.ICON.chess() : ''}</span><b>Ajedrez</b><small>3D, con reloj de torneo y escuela de aperturas</small></button>
      <button class="ar-big pz-gm" id="g4" style="background:linear-gradient(135deg,#7a3b1c,#2a120a)"><span class="pz-gi">${K.ini ? K.ini.ICON.dice() : ''}</span><b>Dados mentirosos</b><small>Vasos y dados en 3D: apuesta o grita «¡Mentiroso!»</small></button>
      <button class="ar-big pz-gm" id="g5" style="background:linear-gradient(135deg,#ff4d6d,#9b3bff 55%,#3d8bff)"><span class="pz-gi">${K.ini ? K.ini.ICON.fiesta() : ''}</span><b>Fiesta Kotodama</b><small>Tablero de fiesta con tus criaturas y minijuegos · el ganador se lleva un goshuin</small></button>
      <button class="btn wide ghost" id="cl" style="margin-top:10px">Cerrar</button></div>`);
    $('#cl', ov).onclick = () => ov.remove(); $('#g1', ov).onclick = () => { ov.remove(); G.parchisMenu(P); }; $('#g2', ov).onclick = () => { ov.remove(); G.dominoMenu(P); }; $('#g4', ov).onclick = () => { ov.remove(); G.liarMenu && G.liarMenu(P); }; $('#g5', ov).onclick = () => { ov.remove(); G.fiestaMenu && G.fiestaMenu(P); }; $('#g3', ov).onclick = () => { ov.remove(); if (G.chessMenu) G.chessMenu(P); else K.toast('El ajedrez llega muy pronto'); };
  };
  // para pruebas: abre una partida directa
  G._open = (sess) => open(sess); G._S = () => S; G.pz.bot = botPick;
  // autoguardado y 5 partidas guardadas (guardado.js)
  K.partidas && K.partidas.reg('pz', { n: 'Parchís', ico: 'parchis', ov: 'pzov', menu: 'parchisMenu', cur: () => S, skip: (s) => s.mode === 'live', over: (s) => s.st.ph === 'over',
    snap: (s) => ({ st: s.st, q: s.q, theme: s.theme }),
    meta: (s) => { const st = s.st; useN(st.n || 4); return { t: tableTitle(st) + (st.team && st.n === 4 ? ' · ' + pairLabel(st) : ''), sub: `${st.seats.length} jugadores · turno de ${st.seats[st.turn] ? st.seats[st.turn].name : ''}`,
      pl: st.seats.map(x => ({ n: x.name, c: CC[x.c][0], s: `${(st.p[x.c] || []).filter(v => v === GOAL).length}/4` })) }; },
    open: (d, P) => { useN(d.st.n || 4); open({ mode: 'local', P, st: d.st, theme: d.theme }); (d.q || []).forEach(a => push(a)); } });
})();
