// Kotodama: Dados mentirosos (dudo / perudo) en 3D, cada quien en su aparato (y con la compu).
// Reglas: se decide quién empieza con una mano de póker (5 dados, se cambian los que quieras una vez). Cada quien tiene 5 dados bajo su vaso.
// Se apuesta «hay al menos N dados de la cara X» entre TODOS los vasos. Los unos son comodín, salvo que la ronda se abra apostando unos.
// Subir: más dados (cualquier cara) o los mismos dados con cara más alta. A unos: la mitad (redondeando hacia arriba). De unos a otra cara: el doble + 1.
// Cualquiera puede llamar «¡Mentiroso!» a quien apostó, hasta que el siguiente apueste. Si había al menos N, pierde un dado quien llamó; si no, quien apostó.
(() => {
  const { $, $$, esc, sfx } = K;
  const G = K.games = K.games || {};
  const T3 = () => window.THREE;
  // ---------- íconos dibujados (degradado, contorno oscuro y brillo; sin emojis) ----------
  let gid = 0;
  const OL = 'stroke="#2b2340" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';
  const ico = (inner, c0, c1) => { const id = 'ldg' + (++gid); return `<svg class="mp-ic" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs><g transform="translate(0 5)" opacity=".28">${inner.replace(/FILL/g, '#000').replace(/HL/g, 'none')}</g>${inner.replace(/FILL/g, `url(#${id})`).replace(/HL/g, 'rgba(255,255,255,.6)')}</svg>`; };
  const I = {
    get dice() { return ico(`<path d="M18 30 L50 16 L82 30 L82 70 L50 86 L18 70Z" fill="FILL" ${OL}/><path d="M18 30 L50 44 L82 30 M50 44 V86" fill="none" ${OL.replace('6', '4')}/><ellipse cx="50" cy="30" rx="6" ry="4" fill="#c8202a"/><circle cx="30" cy="50" r="4.5" fill="#2b2340"/><circle cx="38" cy="66" r="4.5" fill="#2b2340"/><circle cx="62" cy="54" r="4.5" fill="#2b2340"/><circle cx="72" cy="66" r="4.5" fill="#2b2340"/><circle cx="62" cy="72" r="4.5" fill="#2b2340"/><path d="M30 28 L48 21" stroke="HL" stroke-width="5" stroke-linecap="round"/>`, '#fffdf6', '#e6dac2'); },
    get cup() { return ico(`<path d="M24 16 H76 L84 84 H16Z" fill="FILL" ${OL}/><path d="M14 84 H86" ${OL} stroke-width="9"/><path d="M14 84 H86" stroke="#e8c66e" stroke-width="3.5" stroke-linecap="round"/><path d="M22 30 H78 M20 70 H80" stroke="#f2d59a" stroke-width="2.5" stroke-dasharray="5 4"/><path d="M32 22 L28 64" stroke="HL" stroke-width="5" stroke-linecap="round"/>`, '#b35a2a', '#5a2410'); },
    get trophy() { return ico(`<path d="M28 14 H72 V40 C72 56 62 64 50 64 C38 64 28 56 28 40Z" fill="FILL" ${OL}/><path d="M28 22 H14 C14 40 22 46 30 46 M72 22 H86 C86 40 78 46 70 46" fill="none" ${OL}/><rect x="44" y="62" width="12" height="14" fill="FILL" ${OL}/><rect x="30" y="76" width="40" height="12" rx="4" fill="#7a1d12" ${OL}/><path d="M50 26 l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#fff8dc"/><path d="M34 20 V40" stroke="HL" stroke-width="5" stroke-linecap="round"/>`, '#fff1a6', '#e0a019'); },
    get x() { return ico(`<path d="M22 34 L34 22 L50 38 L66 22 L78 34 L62 50 L78 66 L66 78 L50 62 L34 78 L22 66 L38 50Z" fill="FILL" ${OL}/>`, '#fff6e2', '#e8cf9a'); },
    get sndOn() { return ico(`<path d="M12 38 H30 L54 18 V82 L30 62 H12Z" fill="FILL" ${OL}/><path d="M66 36 Q75 50 66 64 M77 26 Q92 50 77 74" fill="none" stroke="#2b2340" stroke-width="11" stroke-linecap="round"/><path d="M66 36 Q75 50 66 64 M77 26 Q92 50 77 74" fill="none" stroke="#f6dc92" stroke-width="5" stroke-linecap="round"/><path d="M20 44 H30" stroke="HL" stroke-width="5" stroke-linecap="round"/>`, '#fff6e2', '#e3c27a'); },
    get sndOff() { return ico(`<path d="M12 38 H30 L54 18 V82 L30 62 H12Z" fill="FILL" ${OL}/><path d="M66 38 L88 62 M88 38 L66 62" stroke="#2b2340" stroke-width="12" stroke-linecap="round"/><path d="M66 38 L88 62 M88 38 L66 62" stroke="#ff7a6a" stroke-width="5" stroke-linecap="round"/>`, '#fff6e2', '#c9b48a'); },
    get scroll() { return ico(`<rect x="20" y="20" width="60" height="62" fill="FILL" ${OL}/><rect x="12" y="10" width="76" height="14" rx="7" fill="#8a4b2b" ${OL}/><rect x="12" y="78" width="76" height="14" rx="7" fill="#8a4b2b" ${OL}/><path d="M32 38 H68 M32 50 H68 M32 62 H56" stroke="#2b2340" stroke-width="4.5" stroke-linecap="round"/><path d="M26 30 V72" stroke="HL" stroke-width="4" stroke-linecap="round"/>`, '#fffaf0', '#ead9b4'); },
    get live() { return ico(`<path d="M50 52 L36 90 H64Z" fill="FILL" ${OL}/><circle cx="50" cy="42" r="11" fill="FILL" ${OL}/><path d="M28 22 Q16 42 28 62 M72 22 Q84 42 72 62 M17 12 Q-2 42 17 72 M83 12 Q102 42 83 72" fill="none" stroke="#2b2340" stroke-width="11" stroke-linecap="round"/><path d="M28 22 Q16 42 28 62 M72 22 Q84 42 72 62 M17 12 Q-2 42 17 72 M83 12 Q102 42 83 72" fill="none" stroke="#9fe0ff" stroke-width="4.5" stroke-linecap="round"/><circle cx="46" cy="38" r="3.5" fill="#fff"/>`, '#ffd76a', '#e08a12'); },
    get bot() { return ico(`<path d="M50 22 V10" ${OL}/><circle cx="50" cy="9" r="6" fill="#ff6a5c" ${OL.replace('6', '4')}/><rect x="16" y="22" width="68" height="58" rx="18" fill="FILL" ${OL}/><rect x="26" y="36" width="48" height="26" rx="11" fill="#2b2340"/><circle cx="39" cy="49" r="6" fill="#7ff0ff"/><circle cx="61" cy="49" r="6" fill="#7ff0ff"/><path d="M8 46 V60 M92 46 V60" ${OL} stroke-width="9"/><path d="M42 70 H58" stroke="#2b2340" stroke-width="5" stroke-linecap="round"/><path d="M26 30 H52" stroke="HL" stroke-width="5" stroke-linecap="round"/>`, '#e9f3ff', '#97acd0'); },
    get eye() { return ico(`<path d="M6 50 Q50 6 94 50 Q50 94 6 50Z" fill="FILL" ${OL}/><circle cx="50" cy="50" r="17" fill="#6a3a1a" stroke="#2b2340" stroke-width="5"/><circle cx="50" cy="50" r="7" fill="#1a0d08"/><circle cx="56" cy="44" r="4.5" fill="#fff"/>`, '#ffffff', '#e6e0d6'); },
    get liar() { return ico(`<path d="M50 6 L60 30 L86 18 L74 44 L96 56 L70 62 L76 90 L52 74 L28 92 L32 64 L4 58 L28 44 L14 18 L40 30Z" fill="FILL" ${OL}/><path d="M50 30 V58" stroke="#fff8dc" stroke-width="10" stroke-linecap="round"/><circle cx="50" cy="72" r="5.5" fill="#fff8dc"/>`, '#ff7a5a', '#c8202a'); },
    get cards() { return ico(`<rect x="12" y="20" width="46" height="64" rx="8" fill="#ffe1e8" ${OL} transform="rotate(-12 35 52)"/><rect x="40" y="14" width="46" height="64" rx="8" fill="FILL" ${OL} transform="rotate(10 63 46)"/><path d="M63 34 C70 26 80 34 63 52 C46 34 56 26 63 34Z" fill="#c8202a" transform="rotate(10 63 46)"/>`, '#ffffff', '#efe6d4'); },
    get star() { return ico(`<path d="M50 6 C54 34 66 46 94 50 C66 54 54 66 50 94 C46 66 34 54 6 50 C34 46 46 34 50 6Z" fill="FILL" ${OL}/><path d="M50 22 C52 36 56 42 64 46" stroke="HL" stroke-width="4" fill="none" stroke-linecap="round"/>`, '#fff6b0', '#f2a900'); }
  };
  const alive = (st) => st.seats.map((s, i) => s.n > 0 ? i : -1).filter(i => i >= 0);
  const nextAlive = (st, i) => { for (let k = 1; k <= st.seats.length; k++) { const j = (i + k) % st.seats.length; if (st.seats[j].n > 0) return j; } return i; };
  const total = (st) => st.seats.reduce((a, s) => a + s.n, 0);
  const valid = (st, q, f) => {
    if (!(q >= 1 && q <= total(st) && f >= 1 && f <= 6)) return false; const b = st.bid; if (!b) return true;
    if (!st.wild) return q > b.q || (q === b.q && f > b.f);
    if (b.f !== 1 && f !== 1) return q > b.q || (q === b.q && f > b.f);
    if (b.f !== 1 && f === 1) return q >= Math.ceil(b.q / 2);
    if (b.f === 1 && f === 1) return q > b.q;
    return q >= b.q * 2 + 1;
  };
  const minQ = (st, f) => { for (let q = 1; q <= total(st); q++) if (valid(st, q, f)) return q; return null; };
  const counts = (st, f) => { let c = 0; st.seats.forEach(s => s.dice.forEach(d => { if (d === f || (st.wild && f !== 1 && d === 1)) c++; })); return c; };
  // mano de póker con 5 dados: [categoría, desempates…]
  const HANDS = ['Nada', 'Par', 'Dos pares', 'Tercia', 'Escalera', 'Full', 'Póker', 'Quintilla'];
  const pokerRank = (d) => {
    const c = {}; d.forEach(v => c[v] = (c[v] || 0) + 1); const g = Object.entries(c).map(([v, n]) => [n, +v]).sort((a, b) => b[0] - a[0] || b[1] - a[1]), ns = g.map(x => x[0]).join('');
    const s = d.slice().sort((a, b) => a - b).join(''); let cat = 0;
    if (ns === '5') cat = 7; else if (ns === '41') cat = 6; else if (ns === '32') cat = 5; else if (s === '12345' || s === '23456') cat = 4; else if (ns === '311') cat = 3; else if (ns === '221') cat = 2; else if (ns === '2111') cat = 1;
    return [cat, ...g.map(x => x[1])]; };
  const cmp = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; };
  const newGame = (seats) => ({ v: 1, seats: seats.map(s => Object.assign({}, s, { n: 5, lost: 0, dice: [] })), ph: 'start', sd: seats.map(() => null), sdone: seats.map(() => false), turn: 0, bid: null, wild: true, starter: 0, win: null, rnd: 0, log: [] });
  const step = (st, a) => {
    const ev = [];
    if (a.t === 'sroll') { st.sd = a.vals; st.sdone = st.seats.map(() => false); st.ph = 'start'; ev.push({ e: 'sroll' }); return ev; }
    if (a.t === 'skeep') { if (st.ph !== 'start' || st.sdone[a.s]) return ev; (a.re || []).forEach(([i, v]) => { st.sd[a.s][i] = v; }); st.sdone[a.s] = true; ev.push({ e: 'skeep', s: a.s, re: a.re || [] });
      if (st.sdone.every(Boolean)) { let best = 0; st.seats.forEach((_, i) => { if (cmp(pokerRank(st.sd[i]), pokerRank(st.sd[best])) > 0) best = i; }); st.starter = best; st.ph = 'between'; ev.push({ e: 'starter', s: best }); }
      return ev; }
    if (a.t === 'roll') { if (st.ph !== 'between') return ev; st.seats.forEach((s, i) => { s.dice = (a.vals[i] || []).slice(0, s.n); }); st.turn = st.seats[st.starter].n > 0 ? st.starter : nextAlive(st, st.starter); st.bid = null; st.wild = true; st.ph = 'bid'; st.rnd++; st.log = []; ev.push({ e: 'roll' }); return ev; }
    if (a.t === 'bid') { if (st.ph !== 'bid' || a.s !== st.turn || !valid(st, a.q, a.f)) return ev; if (!st.bid && a.f === 1) st.wild = false;
      st.bid = { q: a.q, f: a.f, s: a.s }; st.log.push(st.bid); st.turn = nextAlive(st, a.s); ev.push({ e: 'bid', s: a.s, q: a.q, f: a.f, wild: st.wild }); return ev; }
    if (a.t === 'liar') { const b = st.bid; if (st.ph !== 'bid' || !b || a.s === b.s || !st.seats[a.s] || st.seats[a.s].n <= 0) return ev;
      const c = counts(st, b.f), loser = c >= b.q ? a.s : b.s; st.seats[loser].n--; st.seats[loser].lost++;
      ev.push({ e: 'reveal', caller: a.s, bidder: b.s, q: b.q, f: b.f, count: c, loser, wild: st.wild, dice: st.seats.map(s => s.dice.slice()) });
      st.starter = st.seats[loser].n > 0 ? loser : nextAlive(st, loser); st.ph = 'between'; st.bid = null;
      const al = alive(st); if (al.length === 1) { st.ph = 'over'; st.win = al[0]; ev.push({ e: 'win', s: al[0] }); } return ev; }
    if (a.t === 'bot') { const s = st.seats[a.s]; if (s) { s.kind = 'bot'; if (a.away) s.away = s.dev; s.dev = null; } ev.push({ e: 'bot', s: a.s }); return ev; }
    if (a.t === 'back') { const s = st.seats[a.s]; if (s) { s.kind = 'human'; s.dev = a.dev; s.away = null; } ev.push({ e: 'back', s: a.s }); return ev; }
    return ev;
  };
  const rollVals = (st) => st.seats.map(s => Array.from({ length: s.n }, () => 1 + Math.floor(Math.random() * 6)));
  // compu
  const botKeep = (d) => { const c = {}; d.forEach(v => c[v] = (c[v] || 0) + 1); const g = Object.entries(c).sort((a, b) => b[1] - a[1] || b[0] - a[0]);
    const s = d.slice().sort((a, b) => a - b).join(''); if (s === '12345' || s === '23456') return [];
    const keep = new Set(g.filter(([, n]) => n >= 2).map(([v]) => +v)); if (!keep.size) keep.add(+g[0][0]);
    return d.map((v, i) => keep.has(v) ? -1 : i).filter(i => i >= 0).map(i => [i, 1 + Math.floor(Math.random() * 6)]); };
  const botAct = (st, s) => {
    const me = st.seats[s], T = total(st), others = T - me.n, own = (f) => me.dice.filter(d => d === f || (st.wild && f !== 1 && d === 1)).length;
    const p = (f) => (!st.wild || f === 1) ? 1 / 6 : 1 / 3, exp = (f) => own(f) + others * p(f);
    if (st.bid) { const b = st.bid; const e = exp(b.f) + (st.wild || b.f !== 1 ? 0 : 0); if (b.q > e + 1.1 + Math.random() * .6) return { t: 'liar', s }; }
    let best = null; for (let f = 1; f <= 6; f++) { const q = minQ(st, f); if (q == null) continue; const m = exp(f) - q + (f === 1 && !st.bid ? -1 : 0) + Math.random() * .4; if (!best || m > best.m) best = { q, f, m }; }
    if (!best) return { t: 'liar', s };
    if (st.bid && best.m < -1.2) return { t: 'liar', s };
    if (!st.bid) { const q = Math.max(1, Math.floor(exp(best.f) - .5 - Math.random())); return { t: 'bid', s, q: Math.max(q, minQ(st, best.f)), f: best.f }; }
    return { t: 'bid', s, q: best.q, f: best.f };
  };

  // ---------- sonidos ----------
  const snd = {
    rattle(n, dur = 1.1) { if (!sfx.on) return; // dados chocando dentro del vaso; un solo dado solo rueda
      if (n <= 1) { for (let k = 0; k < 9; k++) { const t = k * dur / 9 + Math.random() * .04; K.noise(t, .09, .12, 700); K.tone(180 + Math.random() * 60, t, .05, 'sine', .08, 120); } K.noise(0, dur, .05, 400); return; }
      const hits = Math.min(60, 12 + n * 7); for (let k = 0; k < hits; k++) { const t = Math.random() * dur; K.noise(t, .018, .18 + Math.random() * .2, 3200 + Math.random() * 3500); if (Math.random() < .35) K.tone(1800 + Math.random() * 1600, t, .02, 'square', .025); }
      for (let k = 0; k < 6; k++) K.noise(k * dur / 6, .06, .08, 600); },
    slam() { if (!sfx.on) return; K.tone(110, 0, .14, 'sine', .55, 55); K.noise(0, .06, .5, 900); },
    roll(n) { if (!sfx.on) return; for (let k = 0; k < Math.min(14, n * 3); k++) { const t = .05 + k * .05 + Math.random() * .03; K.noise(t, .025, .3, 3000); K.tone(500 + Math.random() * 400, t, .03, 'triangle', .05); } },
    lift() { if (!sfx.on) return; K.noise(0, .12, .12, 1200); K.tone(300, 0, .12, 'sine', .05, 500); },
    bid() { if (!sfx.on) return; K.tone(660, 0, .09, 'triangle', .1); K.tone(880, .07, .12, 'triangle', .08); },
    liar() { if (!sfx.on) return; K.tone(220, 0, .25, 'sawtooth', .12, 110); K.noise(0, .2, .3, 1500); },
    jump() { if (!sfx.on) return; K.tone(400, 0, .25, 'sine', .15, 900); setTimeout(() => { K.noise(0, .03, .4, 3500); K.tone(1200, 0, .03, 'square', .05); }, 420); },
    win() { if (!sfx.on) return; sfx.levelup && sfx.levelup(); }
  };

  // ---------- 3D ----------
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const PIPS = { 1: [[.5, .5]], 2: [[.27, .27], [.73, .73]], 3: [[.27, .27], [.5, .5], [.73, .73]], 4: [[.27, .27], [.73, .27], [.27, .73], [.73, .73]], 5: [[.27, .27], [.73, .27], [.5, .5], [.27, .73], [.73, .73]], 6: [[.27, .25], [.73, .25], [.27, .5], [.73, .5], [.27, .75], [.73, .75]] };
  let DM = null;
  const dieMats = () => { if (DM) return DM; const THREE = T3(); const mk = (v) => { const c = cv(128, 128), g = c.getContext('2d'); const gr = g.createRadialGradient(50, 40, 10, 64, 64, 90); gr.addColorStop(0, '#fffdf6'); gr.addColorStop(1, '#e6dccb'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      PIPS[v].forEach(([x, y]) => { g.fillStyle = v === 1 ? '#c62828' : '#1b1b1b'; g.beginPath(); g.arc(x * 128, y * 128, v === 1 ? 17 : 12, 0, 7); g.fill(); g.fillStyle = '#ffffff55'; g.beginPath(); g.arc(x * 128 - 3, y * 128 - 3, 4, 0, 7); g.fill(); });
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: t, roughness: .28, emissive: 0x000000 }); };
    const m = {}; for (let v = 1; v <= 6; v++) m[v] = mk(v); DM = [m[2], m[5], m[1], m[6], m[3], m[4]]; DM.glow = DM.map(x => { const c = x.clone(); c.emissive.setHex(0x7a5e00); return c; }); return DM; };
  const BASE = { 1: [0, 0], 6: [Math.PI, 0], 2: [0, Math.PI / 2], 5: [0, -Math.PI / 2], 3: [-Math.PI / 2, 0], 4: [Math.PI / 2, 0] };
  const felt = () => { const c = cv(512, 512), g = c.getContext('2d'); const gr = g.createRadialGradient(256, 256, 20, 256, 256, 256); gr.addColorStop(0, '#22785c'); gr.addColorStop(.6, '#11493a'); gr.addColorStop(1, '#0a2e24'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    for (let k = 0; k < 6000; k++) { g.fillStyle = Math.random() < .5 ? '#ffffff08' : '#00000010'; g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); } g.strokeStyle = '#e8c66a44'; g.lineWidth = 6; g.beginPath(); g.arc(256, 256, 120, 0, 7); g.stroke();
    const t = new (T3().CanvasTexture)(c); t.colorSpace = T3().SRGBColorSpace; return t; };
  const leather = (hue) => { const c = cv(256, 256), g = c.getContext('2d'); g.fillStyle = hue; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 2500; k++) { g.fillStyle = Math.random() < .5 ? '#ffffff0c' : '#0000001a'; g.beginPath(); g.arc(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 0, 7); g.fill(); }
    g.strokeStyle = '#f2d59a99'; g.setLineDash([6, 5]); g.lineWidth = 3; [22, 234].forEach(y => { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }); const t = new (T3().CanvasTexture)(c); t.colorSpace = T3().SRGBColorSpace; t.wrapS = 1000; t.repeat.set(3, 1); return t; };
  const CUPC = ['#7a3b1c', '#2c4a7a', '#7a1c3b', '#2c6a4a', '#6a4a8a', '#8a6a1c'];
  const Scene = (host, nSeats, mine) => {
    const THREE = T3(), R = new THREE.WebGLRenderer({ antialias: true, alpha: true }); R.setClearColor(0x000000, 0); R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(R.domElement); R.domElement.className = 'ld-cv';
    const sc = new THREE.Scene(); sc.fog = new THREE.Fog(0x120c08, 14, 30);
    const cam = new THREE.PerspectiveCamera(40, 1, .1, 80);
    sc.add(new THREE.HemisphereLight(0xfff2dd, 0x201510, .7)); const sun = new THREE.DirectionalLight(0xfff0d8, 2.2); sun.position.set(2, 12, 5); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 }); sc.add(sun);
    const lamp = new THREE.PointLight(0xffcf8a, 25, 20); lamp.position.set(0, 6, 0); sc.add(lamp);
    const table = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.2, .3, 64), [new THREE.MeshStandardMaterial({ color: 0x4a1008, roughness: .22, metalness: .1 }), new THREE.MeshStandardMaterial({ map: felt(), roughness: .95 }), new THREE.MeshStandardMaterial({ color: 0x2a0704 })]);
    table.position.y = -.15; table.receiveShadow = true; sc.add(table);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(6.25, .22, 16, 80), new THREE.MeshStandardMaterial({ color: 0x6e1a0e, roughness: .18, metalness: .15 })); rim.rotation.x = Math.PI / 2; rim.position.y = .02; sc.add(rim);
    // filete de oro entre la laca y el fieltro
    const fil = new THREE.Mesh(new THREE.TorusGeometry(6.0, .035, 8, 96), new THREE.MeshStandardMaterial({ color: 0xd8b35c, roughness: .25, metalness: .8 })); fil.rotation.x = Math.PI / 2; fil.position.y = .01; sc.add(fil);
    const dieG = new THREE.BoxGeometry(.36, .36, .36);
    const ang = (i) => Math.PI / 2 + ((i - mine + nSeats) % nSeats) / nSeats * Math.PI * 2; // yo al frente
    const seatXZ = (i, r) => [Math.cos(ang(i)) * r, Math.sin(ang(i)) * r];
    const cups = [], dice = [], lostD = [], tweens = []; let dirty = 2, dead = false;
    for (let i = 0; i < nSeats; i++) {
      const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ map: leather(CUPC[i % 6]), roughness: .55, side: THREE.DoubleSide });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(.68, .82, 1.35, 40, 1, true), m); body.castShadow = true; g.add(body);
      const top = new THREE.Mesh(new THREE.CircleGeometry(.68, 40), m); top.rotation.x = -Math.PI / 2; top.position.y = .675; g.add(top);
      const lip = new THREE.Mesh(new THREE.TorusGeometry(.82, .05, 10, 40), new THREE.MeshStandardMaterial({ color: 0xd9b46a, roughness: .3, metalness: .6 })); lip.rotation.x = Math.PI / 2; lip.position.y = -.66; g.add(lip);
      const [x, z] = seatXZ(i, 3.7); g.position.set(x, .675, z); g.userData.home = [x, .675, z]; sc.add(g); cups.push(g); dice.push([]); lostD.push([]);
    }
    const fit = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); const a = w / h, d = 13.2 * Math.max(1, Math.pow(1.2 / a, .8)); cam.position.set(0, d * .8, d * .74); cam.lookAt(0, 0, 1.1); sc.fog.near = d + 2; sc.fog.far = d + 22; dirty = 2; };
    const ease = (t) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const tw = (o, to, dur, opt = {}) => new Promise(res => tweens.push({ o, from: o.position.toArray(), to, t0: performance.now() + (opt.delay || 0), dur, hop: opt.hop || 0, rot: opt.rot, r0: opt.rot ? o.rotation.toArray().slice(0, 3) : null, shake: opt.shake, done: res }));
    let onFrame = null;
    const loop = () => { if (dead) return; requestAnimationFrame(loop); const now = performance.now();
      for (let i = tweens.length - 1; i >= 0; i--) { const t = tweens[i]; if (now < t.t0) continue; const k = Math.min(1, (now - t.t0) / t.dur), e = ease(k); const p = t.from.map((v, j) => v + (t.to[j] - v) * e); p[1] += Math.sin(Math.PI * k) * t.hop;
        if (t.shake) { p[0] += Math.sin(k * 60) * .12 * (1 - k); p[2] += Math.cos(k * 47) * .1 * (1 - k); p[1] += Math.abs(Math.sin(k * 38)) * .35 * (1 - k * .6); t.o.rotation.z = Math.sin(k * 55) * .18 * (1 - k); }
        t.o.position.set(...p); if (t.rot) t.o.rotation.set(...t.r0.map((v, j) => v + (t.rot[j] - v) * e)); dirty = 2; if (k >= 1) { tweens.splice(i, 1); t.done(); } }
      if (dirty > 0) { R.render(sc, cam); dirty--; onFrame && onFrame(); } };
    const ro = new ResizeObserver(fit); ro.observe(host); fit(); loop();
    const mkDie = (v, yaw) => { const d = new THREE.Mesh(dieG, dieMats()); d.castShadow = true; d.receiveShadow = true; setFace(d, v, yaw); sc.add(d); return d; };
    const setFace = (d, v, yaw) => { d.rotation.order = 'YXZ'; const [x, z] = BASE[v]; d.rotation.set(x, yaw == null ? Math.random() * 6.28 : yaw, z); d.userData.v = v; };
    const spots = (n) => { const out = []; const R0 = n <= 1 ? 0 : n <= 3 ? .26 : .4; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + .4; out.push([Math.cos(a) * R0, Math.sin(a) * R0]); } if (n === 5) out[4] = [0, 0], out.slice(0, 4).forEach((p, k) => { const a = k / 4 * Math.PI * 2 + .78; p[0] = Math.cos(a) * .4; p[1] = Math.sin(a) * .4; }); return out; };
    const clearDice = (i) => { dice[i].forEach(d => sc.remove(d)); dice[i] = []; };
    // dados bajo el vaso
    const putUnder = (i, vals) => { clearDice(i); const [cx, , cz] = cups[i].userData.home, sp = spots(vals.length); vals.forEach((v, k) => { const d = mkDie(v); d.position.set(cx + sp[k][0], .18, cz + sp[k][1]); dice[i].push(d); }); dirty = 2; };
    // tirar a la vista (mano de póker): en fila frente al vaso
    const rowPos = (i, k, n) => { const a = ang(i), r = 2.25, along = (k - (n - 1) / 2) * .48; return [Math.cos(a) * r - Math.sin(a) * along, .18, Math.sin(a) * r + Math.cos(a) * along]; };
    const throwOpen = async (i, vals, only) => {
      if (!only) clearDice(i); const n = vals.length, list = [];
      vals.forEach((v, k) => { if (only && !only.includes(k)) return; let d = dice[i][k]; if (!d) { d = mkDie(v); dice[i][k] = d; } const [cx, , cz] = cups[i].userData.home; d.position.set(cx, 1.2, cz); setFace(d, v); const end = d.rotation.toArray().slice(0, 3); d.rotation.set(end[0] + 9 + Math.random() * 3, end[1] + 4, end[2] + 7);
        list.push(tw(d, rowPos(i, k, n), 650 + Math.random() * 250, { hop: .9, rot: end, delay: k * 60 })); });
      await Promise.all(list); };
    const glow = (i, k, on) => { const d = dice[i][k]; if (!d) return; d.material = on ? dieMats().glow : dieMats(); d.position.y = on ? .42 : .18; dirty = 2; };
    const glowFace = (f, wild) => { dice.forEach(row => row.forEach(d => { const on = d.userData.v === f || (wild && f !== 1 && d.userData.v === 1); d.material = on ? dieMats().glow : dieMats(); if (on) tw(d, [d.position.x, .5, d.position.z], 300); })); dirty = 2; };
    const unglow = () => dice.forEach(row => row.forEach(d => d.material.forEach(m => m.emissive.setHex(0))));
    const cupUp = (i, up, tilt) => { const c = cups[i], h = c.userData.home, a = ang(i); c.userData.up = up;
      const sx = -Math.sin(a), sz = Math.cos(a); return tw(c, up ? [h[0] + sx * 1.25 + Math.cos(a) * .3, 1.55, h[2] + sz * 1.25 + Math.sin(a) * .3] : h, up ? 380 : 300, { hop: up ? .5 : 0, rot: up ? [sz * -(tilt || .55), 0, sx * (tilt || .55)] : [0, 0, 0] }); };
    const cupsHide = async (show) => { await Promise.all(cups.map((c, i) => { const h = c.userData.home; return tw(c, show ? h : [h[0] * 1.6, 16, h[2] * 1.6], 450); })); };
    const shake = async (list) => { await Promise.all(list.map(i => { const c = cups[i]; c.rotation.set(0, 0, 0); return tw(c, c.userData.home, 1150, { shake: true }); })); cups.forEach(c => c.rotation.set(0, 0, 0)); dirty = 2; };
    const lostPos = (i, k) => { const a = ang(i), r = 5.35, along = (k - 2) * .45; return [Math.cos(a) * r - Math.sin(a) * along, .18, Math.sin(a) * r + Math.cos(a) * along]; };
    const loseDie = async (i, v) => { const [cx, , cz] = cups[i].userData.home, d = mkDie(v || 1); d.position.set(cx, .3, cz); const k = lostD[i].length; lostD[i].push(d); snd.jump(); K.shake && K.shake('#ldov .ld-cv', .6);
      const [x, y, z] = lostPos(i, k); setFace(d, d.userData.v); const end = d.rotation.toArray().slice(0, 3); await tw(d, [x, y, z], 900, { hop: 2.4, rot: [end[0] + 12.56, end[1], end[2] + 6.28] }); };
    const setLost = (i, n) => { lostD[i].forEach(d => sc.remove(d)); lostD[i] = []; for (let k = 0; k < n; k++) { const d = mkDie(1 + (k % 6)); d.position.set(...lostPos(i, k)); lostD[i].push(d); } dirty = 2; };
    const scr = (x, y, z) => { const r = R.domElement.getBoundingClientRect(), p = new THREE.Vector3(x, y, z).project(cam); return [(p.x + 1) / 2 * r.width, (1 - p.y) / 2 * r.height]; };
    const seatScr = (i) => { const [x, z] = seatXZ(i, 4.9); return scr(x, 1.6, z); };
    const pickDie = (cx, cy, i) => { const r = R.domElement.getBoundingClientRect(); let best = -1, bd = 1e9; dice[i].forEach((d, k) => { const [x, y] = scr(d.position.x, d.position.y, d.position.z), dd = Math.hypot(x + r.left - cx, y + r.top - cy); if (dd < bd) { bd = dd; best = k; } }); return bd < 60 ? best : -1; };
    const dispose = () => { dead = true; ro.disconnect(); try { R.dispose(); R.forceContextLoss && R.forceContextLoss(); } catch (e) { } R.domElement.remove(); };
    const dieScr = (i, k) => { const d = dice[i] && dice[i][k]; if (!d) return null; const r = R.domElement.getBoundingClientRect(), [x, y] = scr(d.position.x, d.position.y, d.position.z); return [x + r.left, y + r.top]; }; // tutorial.js
    return { putUnder, throwOpen, glow, glowFace, unglow, cupUp, cupsHide, shake, loseDie, setLost, seatScr, pickDie, dieScr, clearDice, dispose, cups, onFrame: (f) => { onFrame = f; }, redraw: () => { dirty = 2; } };
  };

  // ---------- partida ----------
  let S = null;
  // tutorial.js: la primera vez, señalar uno de mis dados para marcarlo y volver a tirar
  G.LD_TUTO = () => { try { if (!S || !S.g || !S.g.dieScr || S.st.ph !== 'start' || S.st.sdone[S.me] || !S.st.sd[S.me] || S.mark.size) return null; const p = S.g.dieScr(S.me, 0); return p ? [p] : null; } catch (e) { return null; } };
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const boss = () => S.mode !== 'live' || S.host;
  const say = (t, cls = '', ms = 2600) => { const m = $('#ldmsg'); if (!m) return; m.className = 'ld-msg show ' + cls; m.innerHTML = t; clearTimeout(say.t); say.t = setTimeout(() => { if (m) m.className = 'ld-msg'; }, ms); };
  const dieIcon = (f) => `<i class="ld-f f${f}">${PIPS[f].map(([x, y]) => `<b style="left:${x * 100}%;top:${y * 100}%"></b>`).join('')}</i>`;
  const bidTxt = (b) => `${b.q} × ${dieIcon(b.f)}`;
  const act = (a) => { if (S.mode !== 'live') return push(a); if (S.host) { S.peers.forEach(p => p.send({ t: 'do', a })); push(a); } else S.link.send({ t: 'want', a }); };
  const hostSave = () => { if (!S) return; if (S.host && S.mode === 'live') K.live.saveHost('ld', { code: S.code, st: S.st, q: S.q, theme: S.theme }); else if (S.mode !== 'live' && K.partidas) K.partidas.auto('ld', S); };
  const push = (a) => { S.q.push(a); hostSave(); run(); };
  const run = async () => { if (S.busy) return; const me = S; S.busy = true; while (S === me && S.q.length && !S.dead) { const a = S.q.shift(); const evs = step(S.st, a); for (const e of evs) { if (S !== me) return; await animate(e, a); } } if (S !== me) return; S.busy = false; hostSave(); if (S && !S.dead) prompt(); };
  const animate = async (e, a) => {
    const st = S.st, g = S.g;
    if (e.e === 'sroll') { await g.cupsHide(false); snd.roll(5 * st.seats.length); await Promise.all(st.seats.map((s, i) => g.throwOpen(i, st.sd[i]))); S.mark = new Set(); drawSeats(); return; }
    if (e.e === 'skeep') { if (e.re.length) { snd.roll(e.re.length); await g.throwOpen(e.s, st.sd[e.s], e.re.map(x => x[0])); } drawSeats(); return; }
    if (e.e === 'starter') { drawSeats(); say(`${I.cards} ${esc(st.seats[e.s].name)} empieza con ${HANDS[pokerRank(st.sd[e.s])[0]].toLowerCase()}`, 'gold', 3200); snd.bid(); await wait(2600); st.seats.forEach((_, i) => g.clearDice(i)); return; }
    if (e.e === 'roll') { $$('.ld-bub').forEach(b => b.className = 'ld-bub'); const al = alive(st); al.forEach(i => g.putUnder(i, st.seats[i].dice)); st.seats.forEach((s, i) => { if (s.n <= 0) g.putUnder(i, []); });
      await Promise.all(st.seats.map((_, i) => g.cupUp(i, false))); const mine = st.seats[S.me] && st.seats[S.me].n; snd.rattle(al.length > 1 ? Math.max(2, mine) : mine); await g.shake(al); snd.slam(); S.peek = false; drawSeats(); return; }
    if (e.e === 'bid') { snd.bid(); drawSeats(); bubble(e.s, `${e.q} × ${dieIcon(e.f)}`); if (!e.wild && st.log.length === 1) say('Se abrió con unos: esta ronda los unos NO son comodín', 'gold'); return; }
    if (e.e === 'reveal') {
      clearTimeout(S.bt); snd.liar(); bubble(e.caller, '¡Mentiroso!', 'red'); say(`${I.liar} ${esc(st.seats[e.caller].name)} dice que ${esc(st.seats[e.bidder].name)} miente`, 'red'); await wait(1300);
      st.seats.forEach((s, i) => { if (e.dice[i].length) g.putUnder(i, e.dice[i]); }); snd.lift(); await Promise.all(st.seats.map((s, i) => e.dice[i].length ? g.cupUp(i, true, .9) : null)); S.peek = false;
      g.glowFace(e.f, e.wild); await wait(600);
      say(`Había <b>${e.count}</b> × ${dieIcon(e.f)} ${e.wild && e.f !== 1 ? '(con unos)' : ''} · se apostó ${e.q}`, e.count >= e.q ? 'gold' : 'red', 3800); await wait(2400);
      const v = e.dice[e.loser][e.dice[e.loser].length - 1]; await g.loseDie(e.loser, v); drawSeats(); bubble(e.loser, `−1 ${I.dice}`, 'red'); await wait(900);
      if (S.st.seats[e.loser].n === 0) say(`${esc(st.seats[e.loser].name)} se quedó sin dados`, 'red');
      g.unglow(); await Promise.all(st.seats.map((s, i) => g.cupUp(i, false))); return; }
    if (e.e === 'win') { return finish(e.s); }
    if (e.e === 'bot') { drawSeats(); say(`${esc(S.st.seats[e.s].name)} se desconectó: sigue la compu hasta que vuelva`); return; }
    if (e.e === 'back') { drawSeats(); say(`${I.live} ¡${esc(S.st.seats[e.s].name)} volvió a la mesa!`); return; }
  };
  const bubble = (s, html, cls = '') => { const b = $(`.ld-seat[data-s="${s}"] .ld-bub`); if (!b) return; b.className = 'ld-bub show ' + cls; b.innerHTML = html; };
  const drawSeats = () => { const st = S.st; $('#ldtot').innerHTML = `${I.dice}Dados en juego: <b>${total(st)}</b>${st.ph === 'bid' && st.bid ? ` · Apuesta: <b>${bidTxt(st.bid)}</b>` : ''}${st.ph === 'bid' && !st.wild ? ' · <small>unos sin comodín</small>' : ''}`;
    st.seats.forEach((s, i) => { const el = $(`.ld-seat[data-s="${i}"]`); if (!el) return; el.classList.toggle('on', st.ph === 'bid' && st.turn === i); el.classList.toggle('out', s.n <= 0);
      el.querySelector('.ld-n').innerHTML = st.ph === 'start' ? (st.sd[i] ? (st.sdone[i] ? HANDS[pokerRank(st.sd[i])[0]] : 'eligiendo…') : '') : `${I.dice}${s.n}${s.lost ? ` · perdió ${s.lost}` : ''}`; }); };
  const place = () => { if (!S || S.dead) return; const st = S.st; st.seats.forEach((_, i) => { const el = $(`.ld-seat[data-s="${i}"]`); if (!el) return; const st0 = $('#ldst'), W = st0.clientWidth, Hh = st0.clientHeight, hw = el.offsetWidth / 2 + 4; let [x0, y] = S.g.seatScr(i); if (i === S.me) { x0 = hw + 4; y = Hh - el.offsetHeight / 2 - 6; } const x = Math.max(hw, Math.min(W - hw, x0)); el.style.left = x + 'px'; el.style.top = y + 'px'; }); };
  const myTurn = () => S.st.ph === 'bid' && S.st.turn === S.me && S.st.seats[S.me].kind === 'human';
  const prompt = () => {
    const st = S.st, pan = $('#ldpan'); if (!pan || st.ph === 'over') return; drawSeats();
    if (st.ph === 'start') { if (st.sd[0] == null) { if (boss()) act({ t: 'sroll', vals: st.seats.map(() => Array.from({ length: 5 }, () => 1 + Math.floor(Math.random() * 6))) }); pan.innerHTML = '<div class="pz-hint">Tirando para ver quién empieza…</div>'; return; }
      if (boss()) st.seats.forEach((s, i) => { if (s.kind === 'bot' && !st.sdone[i]) act({ t: 'skeep', s: i, re: botKeep(st.sd[i]) }); });
      if (st.sdone[S.me]) { pan.innerHTML = '<div class="pz-hint">Esperando a los demás…</div>'; return; }
      const hand = HANDS[pokerRank(st.sd[S.me])[0]];
      pan.innerHTML = `<div class="pz-hint">${I.cards}Para ver quién empieza: tienes <b>${hand}</b>. Toca los dados que quieras cambiar y vuelve a tirar.</div><div class="ld-row"><button class="btn gold" id="ldre">${I.dice}Volver a tirar marcados</button><button class="btn ghost" id="ldok">Me quedo así</button></div>`;
      $('#ldre').onclick = () => { const re = [...S.mark].map(i => [i, 1 + Math.floor(Math.random() * 6)]); S.mark = new Set(); act({ t: 'skeep', s: S.me, re }); };
      $('#ldok').onclick = () => { S.mark = new Set(); act({ t: 'skeep', s: S.me, re: [] }); }; return; }
    if (st.ph === 'between') { pan.innerHTML = `<div class="pz-hint">Agitando los vasos…</div>`; if (boss()) setTimeout(() => { if (S && !S.dead && S.st.ph === 'between' && !S.busy) act({ t: 'roll', vals: rollVals(S.st) }); }, 700); return; }
    // ronda de apuestas
    const seat = st.seats[st.turn], meAlive = st.seats[S.me] && st.seats[S.me].n > 0, canLiar = meAlive && st.bid && st.bid.s !== S.me;
    let h = `<div class="ld-row"><button class="btn ghost" id="ldpeek">${S.peek ? I.cup + 'Tapar mis dados' : I.eye + 'Ver mis dados'}</button>${canLiar ? `<button class="btn red ld-liar" id="ldliar">${I.liar}¡Mentiroso!</button>` : ''}</div>`;
    if (myTurn()) { if (S.bf == null || minQ(st, S.bf) == null) { S.bf = st.bid ? st.bid.f : 2; if (minQ(st, S.bf) == null) S.bf = [2, 3, 4, 5, 6, 1].find(f => minQ(st, f) != null); } if (S.bq == null || !valid(st, S.bq, S.bf)) S.bq = minQ(st, S.bf);
      h += `<div class="ld-bid"><div class="ld-q"><button class="btn sm ghost" id="ldm">−</button><b id="ldqv">${S.bq}</b><button class="btn sm ghost" id="ldp">+</button></div><div class="ld-faces">${[1, 2, 3, 4, 5, 6].map(f => `<button data-f="${f}" class="${f === S.bf ? 'on' : ''} ${minQ(st, f) == null ? 'no' : ''}">${dieIcon(f)}</button>`).join('')}</div>
        <button class="btn wide" id="ldgo" ${valid(st, S.bq, S.bf) ? '' : 'disabled'}>Apostar: hay ${S.bq} × ${dieIcon(S.bf)}</button></div><div class="small center" style="opacity:.8">${st.bid ? `Debes subir a ${esc(st.seats[st.bid.s].name)}: más dados, o los mismos con cara más alta.` : 'Abres la ronda. Si apuestas unos, esta ronda los unos no serán comodín.'}</div>`; }
    else h += `<div class="pz-hint">${seat.kind === 'bot' ? I.bot : ''}Turno de <b>${esc(seat.name)}</b>${st.bid ? ` · ${esc(st.seats[st.bid.s].name)} dijo ${bidTxt(st.bid)}` : ''}</div>`;
    pan.innerHTML = h;
    $('#ldpeek').onclick = () => { if (!meAlive) return; S.peek = !S.peek; snd.lift(); S.g.cupUp(S.me, S.peek, .5); prompt(); };
    const lb = $('#ldliar'); if (lb) lb.onclick = () => { lb.disabled = true; act({ t: 'liar', s: S.me }); };
    if (myTurn()) { const upd = () => prompt();
      $('#ldm').onclick = () => { S.bq = Math.max(1, S.bq - 1); upd(); }; $('#ldp').onclick = () => { S.bq = Math.min(total(st), S.bq + 1); upd(); };
      $$('[data-f]', pan).forEach(b => b.onclick = () => { const f = +b.dataset.f; if (minQ(st, f) == null) return; S.bf = f; if (!valid(st, S.bq, f)) S.bq = minQ(st, f); upd(); });
      $('#ldgo').onclick = () => { if (!valid(st, S.bq, S.bf)) return; const a = { t: 'bid', s: S.me, q: S.bq, f: S.bf }; S.bq = null; act(a); }; }
    if (seat.kind === 'bot' && boss()) { clearTimeout(S.bt); S.bt = setTimeout(() => { if (!S || S.dead || S.busy || S.st.ph !== 'bid' || S.st.turn !== st.turn) return; act(botAct(S.st, S.st.turn)); }, 1400 + Math.random() * 900); }
  };
  const finish = (w) => { const st = S.st; snd.win(); setTimeout(() => sfx.fanfare && sfx.fanfare(), 500);
    const ess = []; st.seats.forEach((s, i) => { if (s.kind !== 'human' || !s.pid || (S.mode === 'live' && i !== S.me)) return; const P = K.state.profiles[s.pid]; if (!P) return; P.games = P.games || {}; const g = P.games.ld = P.games.ld || { n: 0, w: 0 }; g.n++; if (i === w) g.w++;
      const e = G.reward ? G.reward(P, i === w ? 'win' : 'lose') : 0; if (e) ess.push(`${I.star} ${esc(s.name)}: +${e} Esencia`); K.save(P.id); });
    const ov = document.createElement('div'); ov.className = 'ar-ov dark mp-winov'; ov.innerHTML = `<div class="pz-win mp-win"><div class="pz-conf mp-conf">${Array.from({ length: 26 }, (_, k) => `<i style="--d:${k * .11}s;--x:${(k * 37) % 100}%"></i>`).join('')}</div><div class="mp-rays"></div><div class="mp-crest">${I.trophy}</div><h2>¡${esc(st.seats[w].name)} gana!</h2><p style="color:#e9dcc0">Fue quien conservó sus dados hasta el final.</p>${ess.map(x => `<p style="color:#ffe9a8">${x}</p>`).join('')}<button class="btn" id="ok">Volver</button></div>`;
    document.body.appendChild(ov); $('#ok', ov).onclick = () => { ov.remove(); leave(); }; };
  const leave = () => { if (!S) return; S.dead = true; clearTimeout(S.bt); S.re && S.re.stop(); if (S.mode === 'live') { K.live.forget('ld'); if (S.host) K.live.dropHost('ld'); if (S.host) (S.peers || []).forEach(p => p.send({ t: 'end' })); else if (S.link) S.link.send({ t: 'quit' }); } try { S.g.dispose(); } catch (e) { } try { (S.peers || []).forEach(p => p.close()); S.link && S.link.close(); S.room && S.room.close(); } catch (e) { } S = null; document.body.classList.remove('pz-on'); const o = $('#ldov'); if (o) o.remove(); (K.toHome ? K.toHome() : K._tab && K._tab('arena')); };
  const rules = () => { const o = document.createElement('div'); o.className = 'ar-ov dark mp-ov'; o.innerHTML = `<div class="modal mp-rules"><h3>${I.scroll}Reglas de los dados mentirosos</h3><ol class="ld-rules">
      <li>Cada quien tiene 5 dados bajo su vaso. Solo tú ves los tuyos (toca «Ver mis dados»).</li>
      <li>Para empezar, todos tiran 5 dados como en póker, pueden cambiar los que quieran una vez y la mejor mano empieza.</li>
      <li>En tu turno apuestas cuántos dados de una cara hay <b>entre todos los vasos</b>, por ejemplo «4 × ${dieIcon(5)}».</li>
      <li>Los <b>unos son comodín</b> (cuentan como cualquier cara), salvo que la ronda se abra apostando unos: entonces no son comodín para nadie.</li>
      <li>El siguiente debe subir: más dados de cualquier cara, o los mismos dados con una cara más alta. Para pasar a unos basta la mitad de dados; de unos a otra cara, el doble más uno.</li>
      <li>Cualquiera puede gritar <b>«¡Mentiroso!»</b> a quien acaba de apostar, aunque no sea su turno, hasta que el siguiente apueste.</li>
      <li>Se levantan los vasos y se cuentan. Si había al menos lo apostado, pierde un dado quien llamó mentiroso; si no, pierde quien apostó. El dado perdido salta a la mesa frente a esa persona.</li>
      <li>Quien pierde el dado empieza la siguiente ronda. Gana quien conserve dados al final.</li></ol><button class="btn wide" id="ok">Entendido</button></div>`; document.body.appendChild(o); $('#ok', o).onclick = () => o.remove(); };
  const open = (sess) => {
    if (!T3()) return K.toast('No se pudo cargar el 3D');
    S = Object.assign({ q: [], busy: false, dead: false, mark: new Set(), peek: false }, sess); hostSave(); const st = S.st;
    document.querySelectorAll('.ar-ov').forEach(o => o.remove()); document.body.classList.add('pz-on');
    const ov = document.createElement('div'); ov.id = 'ldov'; ov.className = 'ld mp mp-ld';
    ov.innerHTML = `${G.mpRoom ? G.mpRoom() : ''}<div class="pz-top"><button class="pz-x" id="ldx" aria-label="Salir">${I.x}</button><b>${I.dice}Dados mentirosos</b>${S.code ? `<span class="pz-code">Mesa ${esc(S.code)}</span>` : '<span></span>'}<button class="pz-x" id="ldr" aria-label="Reglas">${I.scroll}</button><button class="pz-x" id="lds" aria-label="Sonido">${sfx.on ? I.sndOn : I.sndOff}</button></div>
      <div class="ld-tot" id="ldtot"></div><div class="ld-stage" id="ldst">${st.seats.map((s, i) => `<div class="ld-seat ${i === S.me ? 'me' : ''}" data-s="${i}"><div class="ld-av" style="--c:${CUPC[i % 6]}">${s.skin ? `<img src="${esc(s.skin)}" alt="">` : s.kind === 'bot' ? I.bot : esc((s.name || '?')[0])}</div><div class="ld-nm"><b>${esc(s.name)}${i === S.me ? ' (tú)' : ''}</b><small class="ld-n"></small></div><div class="ld-bub"></div></div>`).join('')}<div class="ld-msg" id="ldmsg"></div></div>
      <div class="ld-pan" id="ldpan"></div>`;
    document.body.appendChild(ov);
    S.g = Scene($('#ldst'), st.seats.length, S.me); S.g.onFrame(place);
    st.seats.forEach((s, i) => { S.g.setLost(i, s.lost || 0); if (st.ph === 'bid' || st.ph === 'between') S.g.putUnder(i, s.dice || []); });
    $('#ldx').onclick = () => { if (S.st.ph === 'over' || window.confirm('¿Salir de la partida?')) leave(); };
    $('#ldr').onclick = rules; $('#lds').onclick = (e) => { sfx.on = !sfx.on; e.currentTarget.innerHTML = sfx.on ? I.sndOn : I.sndOff; };
    $('#ldst').addEventListener('click', (ev) => { if (!S || S.st.ph !== 'start' || S.st.sdone[S.me] || !S.st.sd[S.me]) return; const k = S.g.pickDie(ev.clientX, ev.clientY, S.me); if (k < 0) return; if (S.mark.has(k)) S.mark.delete(k); else S.mark.add(k); S.g.glow(S.me, k, S.mark.has(k)); sfx.tap && sfx.tap(); });
    drawSeats(); setTimeout(() => { if (S && !S.dead) { if (boss() || st.ph !== 'start') prompt(); else prompt(); } }, 600);
  };
  // ---------- en vivo ----------
  const wireHostPeer = (p) => { p.on((m) => { if (!S || S.dead || m.t !== 'want') return; const a = m.a, st = S.st, s = st.seats[a.s]; if (!s || s.dev !== p.dev) return;
      if (a.t === 'bid' || a.t === 'liar' || a.t === 'skeep') act(a); });
    // si se corta (iPhone en segundo plano), se le espera unos segundos; luego juega la compu hasta que vuelva
    p.onclose = () => { if (!S || S.dead) return; const i = S.peers.indexOf(p); if (i >= 0) S.peers.splice(i, 1); const me = S;
      setTimeout(() => { if (S !== me || S.dead || S.st.ph === 'over' || S.peers.some(q => q.dev === p.dev)) return; const s = S.st.seats.findIndex(x => x.dev === p.dev); if (s > 0) act({ t: 'bot', s, away: true }); }, p.quit ? 0 : 12000); };
    p.on0 = p.h; p.on((m) => { if (m.t === 'quit') p.quit = true; else p.on0 && p.on0(m); }); };
  const guestNet = () => { S.link.on((m) => { if (!S || S.dead) return; if (m.t === 'do') push(m.a); else if (m.t === 'end') { S.ended = true; K.toast('Quien creó la mesa terminó la partida'); leave(); } });
    // se cortó: se vuelve a entrar solo con el mismo código y se sigue en el mismo lugar
    S.link.onclose = () => { if (!S || S.dead || S.st.ph === 'over' || S.ended) return; say('Se cortó la conexión: volviendo a la mesa…', 'red'); const me = S, P = S.P;
      S.re = K.live.rejoin({ code: S.code, hello: { t: 'hi', name: P.name, dev: S.dev, skin: skinOf(P) }, onQuit: () => { if (S === me) leave(); },
        onGo: (link, m) => { if (S !== me || S.dead) { link.close(); return; } reopen(link, m); } }); }; };
  // alguien vuelve a entrar con el mismo código a media partida: recibe la partida tal como va y su mismo lugar
  const resumeGuest = (p, m) => {
    if (!S || S.dead || S.mode !== 'live' || !S.host || S.st.ph === 'over') { p.send({ t: 'full' }); return; }
    const st = S.st; let k = st.seats.findIndex((x, i) => i > 0 && (x.kind !== 'bot' ? x.dev === m.dev : x.away === m.dev)); if (k < 0) k = st.seats.findIndex((x, i) => i > 0 && x.kind === 'bot' && x.away && x.name === m.name);
    if (k < 0) { p.send({ t: 'full' }); return; }
    S.peers.filter(q => q.dev === m.dev).forEach(q => { q.onclose = null; ((_i) => _i >= 0 && S.peers.splice(_i, 1))(S.peers.indexOf(q)); try { q.close(); } catch (e) { } });
    p.dev = m.dev; S.peers.push(p); wireHostPeer(p);
    p.send({ t: 'go', st: JSON.parse(JSON.stringify(st)), q: S.q.slice(), me: k });
    if (st.seats[k].kind === 'bot') act({ t: 'back', s: k, dev: m.dev });
  };
  // el invitado vuelve: se arma otra vez la mesa con el estado que manda el anfitrión
  const reopen = (link, m) => { const o = S; o.dead = true; clearTimeout(o.bt); clearTimeout(o.autoNext); try { o.g.dispose(); } catch (e) { } const ov = $('#ldov'); if (ov) ov.remove();
    open({ mode: 'live', host: false, me: m.me, P: o.P, dev: o.dev, link, code: o.code, st: m.st }); guestNet(); (m.q || []).forEach(a => push(a)); };
  // ---------- menús ----------
  const ovl = (html, cls = '') => { const o = document.createElement('div'); o.className = 'ar-ov mp-ov ' + cls; o.innerHTML = html; document.body.appendChild(o); return o; };
  const skinOf = (P) => { const g = P.games || {}, a = P.arena && P.arena.coll, c = g.skin && a && a[g.skin]; return c && window.ARENA ? ARENA.img(c) : ''; };
  const me = (P) => ({ name: P.name, pid: P.id, kind: 'human', skin: skinOf(P) });
  const BOTN = ['Compu Sol', 'Compu Mar', 'Compu Luna', 'Compu Río', 'Compu Nube'];
  const devId = () => K.live.dev();
  G.liarMenu = (P) => { const ov = ovl(`<div class="modal pz-menu"><h3>${I.cup}Dados mentirosos</h3><p class="muted small">Cada quien con 5 dados bajo su vaso. Apuesta cuántos hay en toda la mesa… o grita «¡Mentiroso!».</p>
      <button class="btn wide gold" id="liv">${I.live}En vivo: cada quien en su aparato</button><button class="btn wide" id="vsc" style="margin-top:10px">${I.bot}Contra la compu</button>
      <button class="btn wide ghost" id="rl" style="margin-top:10px">${I.scroll}Reglas</button><button class="btn wide ghost" id="cl" style="margin-top:10px">Cerrar</button></div>`);
    $('#cl', ov).onclick = () => ov.remove(); $('#rl', ov).onclick = rules;
    $('#vsc', ov).onclick = () => { ov.remove(); let n = 3; const o2 = ovl(`<div class="modal center pz-menu"><h3>${I.bot}¿Contra cuántas compus?</h3><div class="ch-chips">${[1, 2, 3, 4, 5].map(k => `<button data-n="${k}" class="${k === n ? 'on' : ''}">${k}</button>`).join('')}</div><div class="grid2" style="margin-top:12px"><button class="btn ghost" id="bk">← Volver</button><button class="btn" id="go">¡Jugar!</button></div></div>`);
      o2.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { n = +b.dataset.n; o2.querySelectorAll('[data-n]').forEach(x => x.classList.toggle('on', x === b)); });
      $('#bk', o2).onclick = () => { o2.remove(); G.liarMenu(P); }; $('#go', o2).onclick = () => { o2.remove(); const seats = [me(P), ...BOTN.slice(0, n).map(name => ({ name, kind: 'bot' }))]; open({ mode: 'cpu', me: 0, P, st: newGame(seats) }); }; };
    $('#liv', ov).onclick = () => { ov.remove(); liveMenu(P); }; };
  // el anfitrión cerró la app: abre la misma mesa con la partida guardada; los demás vuelven solos
  const restoreHost = async (P, sv) => { if (!sv || !sv.st || sv.st.ph === 'over') { K.live.dropHost('ld'); K.toast('Esa partida ya terminó'); G.liarMenu(P); return; }
    const dev = K.live.dev(); K.live.awayAll(sv.st, dev);
    const room = await K.live.hostBack(sv.code, (p, m) => resumeGuest(p, m), () => G.liarMenu(P)); if (!room) return;
    K.live.remember('ld', room.code); open({ mode: 'live', host: true, me: 0, P, dev, peers: [], room, code: room.code, st: sv.st, theme: sv.theme }); (sv.q || []).forEach(a => push(a)); };
  const liveMenu = (P) => { const ov = ovl(`<div class="modal center pz-menu"><h3>${I.live}Dados mentirosos en vivo</h3><p class="muted">Una persona crea la mesa y los demás entran con el código.</p>
      ${K.live.backHTML('ld')}<button class="btn wide" id="mk">Crear mesa</button><div class="row" style="margin-top:12px;justify-content:center"><input id="cd" maxlength="4" placeholder="CÓDIGO" value="${K.live.recent('ld')}" style="text-transform:uppercase;letter-spacing:.3em;text-align:center;width:150px;font-size:22px;padding:10px;border-radius:14px;border:2px solid var(--line)"><button class="btn blue" id="jn">Entrar</button></div>
      <p class="small muted" id="st"></p><button class="btn ghost" id="bk">← Volver</button></div>`);
    K.live.wireBack(ov, 'ld', (sv) => { ov.remove(); restoreHost(P, sv); }, (c) => { $('#cd', ov).value = c; $('#jn', ov).click(); });
    $('#bk', ov).onclick = () => { ov.remove(); G.liarMenu(P); }; $('#mk', ov).onclick = () => { ov.remove(); hostLobby(P); };
    $('#jn', ov).onclick = async () => { const code = $('#cd', ov).value.trim(); if (code.length < 4) return; $('#st', ov).textContent = 'Conectando…'; try { const link = await K.live.enter(code); ov.remove(); guestLobby(P, link); } catch (e) { $('#st', ov).textContent = K.live.errText(e); } }; };
  const hostLobby = async (P) => { const dev = devId(), seats = [Object.assign(me(P), { dev })], peers = []; let room = null, started = false, bots = 0;
    const ov = ovl(`<div class="modal center pz-menu"><h3>${I.live}Mesa de dados</h3><div class="ar-code" id="code">····</div><p class="muted small">Diles este código. Cada quien toca «Entrar» en su aparato (hasta 6).</p><div class="pz-seats" id="ls"></div>
      <div class="row" style="justify-content:center;gap:8px;margin:8px 0"><span class="small">Compus:</span><button class="btn sm ghost" id="bm">−</button><b id="bn">0</b><button class="btn sm ghost" id="bp">+</button></div>
      <div class="grid2"><button class="btn ghost" id="bk">Cancelar</button><button class="btn" id="go">¡Empezar!</button></div><p class="small muted" id="st">Abriendo mesa…</p></div>`);
    const list = () => seats.concat(BOTN.slice(0, bots).map(name => ({ name, kind: 'bot' })));
    const send = (o) => peers.forEach(p => p.send(o)); const lobby = () => send({ t: 'lobby', seats: list() });
    const draw = () => { $('#ls', ov).innerHTML = list().map((s, k) => `<div class="pz-seat" style="--a:${CUPC[k % 6]}"><i></i><span>${k + 1}</span><b>${esc(s.name)}${s.dev === dev ? ' (tú)' : ''}</b></div>`).join(''); $('#bn', ov).textContent = bots; $('#go', ov).disabled = list().length < 2; };
    $('#bm', ov).onclick = () => { bots = Math.max(0, bots - 1); draw(); lobby(); }; $('#bp', ov).onclick = () => { if (list().length < 6) bots++; draw(); lobby(); };
    $('#bk', ov).onclick = () => { peers.forEach(p => p.close()); room && room.close(); ov.remove(); G.liarMenu(P); }; draw();
    try { room = await K.live.room((p) => { if (started) { p.on((m) => { if (m.t === 'hi') resumeGuest(p, m); }); return; }
        p.on((m) => { if (m.t !== 'hi') return; peers.filter(q => q.dev === m.dev).forEach(q => { q.onclose = null; ((_i) => _i >= 0 && peers.splice(_i, 1))(peers.indexOf(q)); try { q.close(); } catch (e) { } }); const j = seats.findIndex((x, i) => i > 0 && x.dev === m.dev); if (j > 0) seats.splice(j, 1); if (list().length >= 6) { p.send({ t: 'full' }); return; } p.dev = m.dev; seats.push({ name: m.name, kind: 'human', dev: m.dev, skin: m.skin || '' }); peers.push(p); sfx.coin(); draw(); lobby(); });
        p.onclose = () => { const i = peers.indexOf(p); if (i >= 0) peers.splice(i, 1); const k = seats.findIndex(x => x.dev === p.dev); if (k > 0 && !started) { seats.splice(k, 1); draw(); lobby(); } }; });
      $('#code', ov).textContent = room.code; $('#st', ov).textContent = 'Esperando jugadores…'; } catch (e) { $('#st', ov).textContent = K.live.errText(e); }
    $('#go', ov).onclick = () => { if (!room) return; started = true; const L = list(), st = newGame(L); L.forEach((s, k) => { if (s.dev && s.dev !== dev) { const p = peers.find(x => x.dev === s.dev); p && p.send({ t: 'go', st, me: k }); } });
      ov.remove(); K.live.remember('ld', room.code); open({ mode: 'live', host: true, me: 0, P, dev, peers, room, code: room.code, st }); peers.forEach(wireHostPeer); }; };
  const guestLobby = (P, link) => { const dev = devId(); const ov = ovl(`<div class="modal center pz-menu"><h3>${I.live}Mesa ${esc(link.code)}</h3><p class="muted small">Ya estás dentro. Espera a que quien creó la mesa toque «Empezar».</p><div class="pz-seats" id="ls"></div><button class="btn ghost" id="bk">Salir</button></div>`);
    $('#bk', ov).onclick = () => { link.close(); ov.remove(); G.liarMenu(P); };
    link.on((m) => { if (m.t === 'lobby') $('#ls', ov).innerHTML = m.seats.map((s, k) => `<div class="pz-seat" style="--a:${CUPC[k % 6]}"><i></i><span>${k + 1}</span><b>${esc(s.name)}${s.dev === dev ? ' (tú)' : ''}</b></div>`).join('');
      else if (m.t === 'full') { K.toast('La mesa ya está llena o empezó'); link.close(); ov.remove(); }
      else if (m.t === 'go') { ov.remove(); K.live.remember('ld', link.code); open({ mode: 'live', host: false, me: m.me, P, dev, link, code: link.code, st: m.st }); guestNet(); (m.q || []).forEach(a => push(a)); } });
    link.onclose = () => { if (document.body.contains(ov)) { K.toast('La mesa se cerró'); ov.remove(); } };
    link.send({ t: 'hi', name: P.name, dev, skin: skinOf(P) }); };
  G.ld = { newGame, step, valid, minQ, counts, pokerRank, botAct, botKeep, HANDS, rollVals }; G._ldS = () => S; G._ldOpen = open;
  // autoguardado y 5 partidas guardadas (guardado.js)
  K.partidas && K.partidas.reg('ld', { n: 'Dados mentirosos', ico: 'dice', ov: 'ldov', menu: 'liarMenu', cur: () => S, skip: (s) => s.mode === 'live', over: (s) => s.st.ph === 'over',
    snap: (s) => ({ st: s.st, q: s.q, theme: s.theme, me: s.me }),
    meta: (s) => { const st = s.st, C = ['#ffd23f', '#3d8bff', '#f2544b', '#35c46f', '#b06bff', '#ff8a3d']; return { t: 'Dados mentirosos', sub: `Ronda ${(st.rnd || 0) + 1} · ${st.seats.reduce((a, x) => a + (x.n || 0), 0)} dados en la mesa`,
      pl: st.seats.map((x, i) => ({ n: x.name, c: C[i % C.length], s: (x.n || 0) + ' dados' })) }; },
    open: (d, P) => { open({ mode: 'cpu', me: d.me || 0, P, st: d.st, theme: d.theme }); (d.q || []).forEach(a => push(a)); } });
})();
