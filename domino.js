// Kotodama: Dominó (doble seis). Reglas latinas: 4 jugadores con 7 fichas (sin pozo) o 2–3 con pozo para robar;
// la primera mano sale con la mula de seises; gana la mano quien domina (se queda sin fichas) o, en tranque, quien tenga menos puntos;
// se suman los puntos de los rivales y gana quien llegue primero a la meta (100 por defecto). Individual o por parejas (de enfrente).
(() => {
  const { $, $$, esc, sfx } = K;
  const G = K.games = K.games || {};
  const ALL = []; for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) ALL.push(a * 10 + b);
  const va = (t) => Math.floor(t / 10), vb = (t) => t % 10, pips = (t) => va(t) + vb(t), dbl = (t) => va(t) === vb(t);
  const has = (t, v) => va(t) === v || vb(t) === v;
  const other = (t, v) => va(t) === v ? vb(t) : va(t);

  // ---------- reglas ----------
  const teamOf = (st, s) => st.team ? s % 2 : s;
  const nTeams = (st) => st.team ? 2 : st.n;
  const ends = (st) => st.c == null ? null : [st.L.length ? st.L[st.L.length - 1].o : st.cv[0], st.R.length ? st.R[st.R.length - 1].o : st.cv[1]];
  // jugadas posibles de un asiento: [{t, side}] (side 'L', 'R' o 'C' para la primera)
  const moves = (st, s) => {
    const h = st.hands[s], out = [];
    if (st.c == null) { for (const t of h) if (st.force == null || t === st.force) out.push({ t, side: 'C' }); return out; }
    const [l, r] = ends(st);
    for (const t of h) { if (has(t, l)) out.push({ t, side: 'L' }); if (has(t, r) && !(l === r && has(t, l))) out.push({ t, side: 'R' }); }
    return out;
  };
  const place = (st, t, side) => {
    if (side === 'C') { st.c = t; st.cv = [va(t), vb(t)]; return; }
    const [l, r] = ends(st), e = side === 'L' ? l : r; (side === 'L' ? st.L : st.R).push({ t, i: e, o: other(t, e) });
  };
  const scoreHand = (st, ev, win, how) => {
    const tw = teamOf(st, win); let pts = 0; st.hands.forEach((h, s) => { if (teamOf(st, s) !== tw) pts += h.reduce((x, t) => x + pips(t), 0); });
    st.score[tw] += pts; st.last = win; ev.push({ e: 'hand', win, how, pts, team: tw, hands: st.hands.map(h => h.slice()) });
    if (st.score[tw] >= st.target) { st.ph = 'over'; st.win = tw; ev.push({ e: 'win', team: tw }); } else st.ph = 'between';
  };
  const step = (st, a) => {
    const ev = [];
    if (a.t === 'bot') { const s = st.seats[a.s]; if (s) { s.kind = 'bot'; if (a.away) s.away = s.dev; s.dev = null; ev.push({ e: 'bot', s: a.s }); } return ev; }
    if (a.t === 'back') { const s = st.seats[a.s]; if (s) { s.kind = 'human'; s.dev = a.dev; s.away = null; ev.push({ e: 'back', s: a.s }); } return ev; }
    if (a.t === 'deal') {
      st.hands = a.hands.map(h => h.slice()); st.pool = a.pool.slice(); st.c = null; st.cv = null; st.L = []; st.R = []; st.passes = 0; st.hand++;
      st.turn = a.start; st.force = a.force == null ? null : a.force; st.ph = 'play'; st.by = {}; st.miss = st.seats.map(() => []); ev.push({ e: 'deal', start: a.start }); return ev;
    }
    if (st.ph !== 'play') return ev;
    const s = st.turn;
    if (a.t === 'play') {
      const m = moves(st, s).find(x => x.t === a.tile && x.side === a.side); if (!m) return ev;
      st.hands[s].splice(st.hands[s].indexOf(a.tile), 1); place(st, a.tile, a.side); st.force = null; st.passes = 0; if (st.by) st.by[a.tile] = s;
      ev.push({ e: 'play', s, t: a.tile, side: a.side });
      if (!st.hands[s].length) { ev.push({ e: 'domino', s }); scoreHand(st, ev, s, 'domino'); return ev; }
      st.turn = (s + 1) % st.n; ev.push({ e: 'turn', s: st.turn }); return ev;
    }
    if (a.t === 'draw') { if (moves(st, s).length || !st.pool.length) return ev; noHave(st, s); const t = st.pool.pop(); st.hands[s].push(t); ev.push({ e: 'draw', s, t }); return ev; }
    if (a.t === 'pass') {
      if (moves(st, s).length || st.pool.length) return ev; noHave(st, s); st.passes++; ev.push({ e: 'pass', s });
      if (st.passes >= st.n) { // tranque: gana quien (o la pareja que) tenga menos puntos
        const tot = Array.from({ length: nTeams(st) }, () => 0); st.hands.forEach((h, k) => { tot[teamOf(st, k)] += h.reduce((x, t) => x + pips(t), 0); });
        const lo = Math.min(...tot), who = tot.map((v, k) => v === lo ? k : -1).filter(k => k >= 0);
        ev.push({ e: 'tranque', tot });
        if (who.length > 1) { st.ph = 'between'; st.last = st.turn; ev.push({ e: 'hand', win: -1, how: 'tie', pts: 0, team: -1, hands: st.hands.map(h => h.slice()) }); return ev; }
        // el asiento del equipo ganador con menos puntos es quien sale la próxima
        let best = -1, bv = 99; st.hands.forEach((h, k) => { const v = h.reduce((x, t) => x + pips(t), 0); if (teamOf(st, k) === who[0] && v < bv) { bv = v; best = k; } });
        scoreHand(st, ev, best, 'tranque'); return ev;
      }
      st.turn = (s + 1) % st.n; ev.push({ e: 'turn', s: st.turn }); return ev;
    }
    return ev;
  };
  // principiante: anota los números de las puntas que alguien no tiene (robó o pasó)
  const noHave = (st, s) => { if (!st.miss || st.c == null) return; ends(st).forEach(v => { if (!st.miss[s].includes(v)) st.miss[s].push(v); }); st.miss[s].sort(); };
  // reparto (lo decide quien manda): primera mano sale la mula de seises (o el doble más alto si hay pozo)
  const deal = (st) => {
    const d = ALL.slice(); for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
    const hands = Array.from({ length: st.n }, (_, k) => d.slice(k * 7, k * 7 + 7)), pool = d.slice(st.n * 7);
    let start = st.last, force = null;
    if (st.hand === 0 || start == null || start < 0) { force = null; start = 0;
      for (const t of [66, 55, 44, 33, 22, 11, 0]) { const k = hands.findIndex(h => h.includes(t)); if (k >= 0) { start = k; force = t; break; } }
      if (force == null) { let best = -1; hands.forEach((h, k) => h.forEach(t => { if (pips(t) > best) { best = pips(t); start = k; force = t; } })); } }
    return { t: 'deal', hands, pool, start, force };
  };
  const newGame = (seats, team, target, learn) => ({ v: 1, learn: !!learn, by: {}, miss: seats.map(() => []), seats, n: seats.length, team: !!team && seats.length === 4, target: target || 100, score: Array.from({ length: team && seats.length === 4 ? 2 : seats.length }, () => 0), hand: 0, hands: seats.map(() => []), pool: [], c: null, cv: null, L: [], R: [], turn: 0, ph: 'between', passes: 0, last: null, force: null, win: null });

  // ---------- la compu ----------
  const botPick = (st) => {
    const s = st.turn, ms = moves(st, s);
    if (!ms.length) return st.pool.length ? { t: 'draw' } : { t: 'pass' };
    const h = st.hands[s], cnt = (v, ex) => h.filter(t => t !== ex && has(t, v)).length; let best = null, bs = -1e9;
    for (const m of ms) { let v = pips(m.t) + (dbl(m.t) ? 7 : 0) + Math.random() * 2;
      if (st.c != null) { const e = ends(st), open = other(m.t, m.side === 'L' ? e[0] : e[1]); v += cnt(open, m.t) * 3; }
      if (v > bs) { bs = v; best = m; } }
    return { t: 'play', tile: best.t, side: best.side };
  };

  // ---------- dibujo ----------
  const SC = ['#ffd23f', '#3d8bff', '#f2544b', '#35c46f'];
  const PIP = { 0: [], 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const half = (v) => `<span class="dm-h">${Array.from({ length: 9 }, (_, k) => `<i${PIP[v].includes(k) ? ' class="p"' : ''}></i>`).join('')}</span>`;
  const tileHTML = (t, cls = '', extra = '') => `<div class="dm-t ${cls}" data-t="${t}" ${extra}>${half(va(t))}<b class="dm-bar"></b>${half(vb(t))}</div>`;
  const tileOf = (a, b, cls = '') => `<div class="dm-t ${cls}">${half(a)}<b class="dm-bar"></b>${half(b)}</div>`;
  G.domTile = tileOf;
  // serpiente: posiciones (centro en unidades, ángulo) de todas las fichas en la mesa
  const snake = (st, TW) => {
    const out = []; if (st.c == null) return out;
    const c0 = st.c, cx = 0, cy = 0;
    out.push({ t: c0, x: cx, y: cy, rot: dbl(c0) ? 90 : 0, a: st.cv[0], b: st.cv[1] });
    const arm = (list, dir, turnY) => {
      let d = [dir, 0], cur = [cx + dir * (dbl(c0) ? .5 : 1), cy], lim = TW / 2 - .3, lastD = dbl(c0) && !list.length ? true : dbl(c0);
      for (const p of list) {
        const isD = p.i === p.o, len = isD ? 1 : 2;
        if (Math.abs(cur[0] + d[0] * len) > lim) { // gira: una ficha en vertical y regresa
          const x = cur[0] - d[0] * .5, y0 = cur[1] + turnY * (lastD ? 1 : .5); out.push({ t: p.t, x, y: y0 + turnY * 1, rot: turnY > 0 ? 90 : -90, a: p.i, b: p.o });
          cur = [x - d[0] * .5, y0 + turnY * 1.5]; d = [-d[0], 0]; lastD = false; continue; }
        lastD = isD;
        if (isD) out.push({ t: p.t, x: cur[0] + d[0] * .5, y: cur[1], rot: 90, a: p.i, b: p.o });
        else out.push({ t: p.t, x: cur[0] + d[0], y: cur[1], rot: d[0] > 0 ? 0 : 180, a: p.i, b: p.o });
        cur = [cur[0] + d[0] * len, cur[1]];
      }
    };
    arm(st.R, 1, 1); arm(st.L, -1, -1);
    return out;
  };


  // ---------- íconos y sala (sin emojis) ----------
  const ic = (d, vb = '0 0 24 24') => `<svg class="dm-ic" viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    tile: ic('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M8.5 12h7"/><circle cx="12" cy="7.3" r="1.1" fill="currentColor"/><circle cx="10" cy="15.5" r="1" fill="currentColor"/><circle cx="14" cy="18" r="1" fill="currentColor"/>'),
    bot: ic('<rect x="4.5" y="7.5" width="15" height="11" rx="3.5"/><path d="M12 7.5V4.5"/><circle cx="12" cy="3.6" r="1.1" fill="currentColor"/><circle cx="9.2" cy="12.8" r="1.4" fill="currentColor"/><circle cx="14.8" cy="12.8" r="1.4" fill="currentColor"/><path d="M2.5 12v3M21.5 12v3"/>'),
    fam: ic('<circle cx="8" cy="7" r="2.6"/><circle cx="16.5" cy="8.5" r="2.1"/><path d="M3.5 20c0-4 2-6.5 4.5-6.5s4.5 2.5 4.5 6.5M12.5 20c.3-3.2 1.7-5.2 4-5.2s3.7 2 4 5.2"/>'),
    live: ic('<circle cx="12" cy="13" r="1.8" fill="currentColor"/><path d="M8.3 9.3a5.2 5.2 0 0 0 0 7.4M15.7 9.3a5.2 5.2 0 0 1 0 7.4M5.4 6.4a9.3 9.3 0 0 0 0 13.2M18.6 6.4a9.3 9.3 0 0 1 0 13.2"/>'),
    cap: ic('<path d="M2 9.5 12 5l10 4.5-10 4.5z"/><path d="M6 11.5v4.5c3.5 2.5 8.5 2.5 12 0v-4.5M22 9.5v5"/>'),
    one: ic('<circle cx="12" cy="7.5" r="3.2"/><path d="M5 21c0-4.5 3-7.5 7-7.5s7 3 7 7.5"/>'),
    two: ic('<circle cx="8" cy="8" r="2.8"/><circle cx="16" cy="8" r="2.8"/><path d="M2.5 20c0-3.8 2.3-6.3 5.5-6.3 2 0 3.3.8 4 2 .7-1.2 2-2 4-2 3.2 0 5.5 2.5 5.5 6.3"/>'),
    leaf: ic('<path d="M12 21v-8"/><path d="M12 13C12 7.5 7.5 5 3.5 5c0 5 3 8 8.5 8zM12 11.5c0-4.5 3.5-7 8.5-7 0 4.5-3 7-8.5 7z"/>'),
    bulb: ic('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>'),
    x: ic('<path d="M6 6l12 12M18 6 6 18"/>', '0 0 24 24'),
    sndOn: ic('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.7 7.7 0 0 1 0 11"/>'),
    sndOff: ic('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>'),
    crest: ic('<circle cx="12" cy="12" r="10.5" stroke-width="1.2"/><path d="M12 2.8c2.2 3.6 2.2 5.8 0 9.2-2.2-3.4-2.2-5.6 0-9.2zM21.2 12c-3.6 2.2-5.8 2.2-9.2 0 3.4-2.2 5.6-2.2 9.2 0zM12 21.2c-2.2-3.6-2.2-5.8 0-9.2 2.2 3.4 2.2 5.6 0 9.2zM2.8 12c3.6-2.2 5.8-2.2 9.2 0-3.4 2.2-5.6 2.2-9.2 0z" stroke-width="1.1"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>')
  };
  const lantern = (side) => `<svg class="dm-lan ${side}" viewBox="0 0 60 120" aria-hidden="true"><defs><radialGradient id="dmg${side}" cx="50%" cy="55%" r="50%"><stop offset="0" stop-color="#ffd27a" stop-opacity=".55"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient><linearGradient id="dmp${side}" x1="0" x2="1"><stop offset="0" stop-color="#8e1d12"/><stop offset=".35" stop-color="#e2492a"/><stop offset=".55" stop-color="#ff7a3c"/><stop offset="1" stop-color="#7a160d"/></linearGradient></defs>
    <path d="M30 0v22" stroke="#1a0d08" stroke-width="1.5"/><circle class="gl" cx="30" cy="66" r="44" fill="url(#dmg${side})"/><rect x="20" y="22" width="20" height="8" rx="2" fill="#1a0d08"/><ellipse cx="30" cy="64" rx="22" ry="32" fill="url(#dmp${side})"/>
    <g fill="none" stroke="#5a1209" stroke-opacity=".55" stroke-width="1">${[40, 48, 56, 64, 72, 80, 88].map(y => `<path d="M${30 - Math.sqrt(Math.max(0, 1 - ((y - 64) / 32) ** 2)) * 22} ${y}h${Math.sqrt(Math.max(0, 1 - ((y - 64) / 32) ** 2)) * 44}"/>`).join('')}</g>
    <path d="M24 56c3-4 9-4 12 0M23 70c4 3 10 3 14 0" stroke="#1a0d08" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".75"/><rect x="20" y="94" width="20" height="7" rx="2" fill="#1a0d08"/><path d="M30 101v10" stroke="#e2b04a" stroke-width="2"/><path d="M27 111h6l-1 7h-4z" fill="#e2b04a"/></svg>`;
  const ROOM = `<div class="dm-room" aria-hidden="true"><svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice"><defs>
    <linearGradient id="dmw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c110b"/><stop offset="1" stop-color="#0d0705"/></linearGradient>
    <linearGradient id="dmsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d9a0" stop-opacity=".30"/><stop offset=".7" stop-color="#e9b86a" stop-opacity=".18"/><stop offset="1" stop-color="#c0803a" stop-opacity=".08"/></linearGradient>
    <linearGradient id="dmtt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b4a26"/><stop offset="1" stop-color="#1e1c0c"/></linearGradient>
    <radialGradient id="dmv" cx="50%" cy="45%" r="70%"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".78"/></radialGradient>
    <radialGradient id="dmsp" cx="50%" cy="55%" r="45%"><stop offset="0" stop-color="#ffcf86" stop-opacity=".22"/><stop offset="1" stop-color="#ffcf86" stop-opacity="0"/></radialGradient>
    <pattern id="dmlat" width="40" height="52" patternUnits="userSpaceOnUse"><path d="M0 0h40v52H0z" fill="none" stroke="#2b1a10" stroke-width="3"/></pattern>
    <pattern id="dmtat" width="18" height="6" patternUnits="userSpaceOnUse"><path d="M0 3h18" stroke="#6b6a38" stroke-opacity=".35" stroke-width="1.4"/></pattern></defs>
    <rect width="1200" height="800" fill="url(#dmw)"/>
    ${[0, 1, 2, 3, 4, 5].map(k => `<g transform="translate(${120 + k * 160} 40)"><rect width="160" height="470" fill="url(#dmsh)"/><rect width="160" height="470" fill="url(#dmlat)"/><rect width="160" height="470" fill="none" stroke="#1a0f09" stroke-width="10"/></g>`).join('')}
    <rect x="0" y="0" width="1200" height="44" fill="#140b07"/><rect x="0" y="36" width="1200" height="8" fill="#2a170d"/>
    <rect x="70" y="0" width="54" height="560" fill="#1f120b"/><rect x="1076" y="0" width="54" height="560" fill="#1f120b"/><rect x="70" y="0" width="6" height="560" fill="#3a2414" opacity=".6"/><rect x="1076" y="0" width="6" height="560" fill="#3a2414" opacity=".6"/>
    <rect x="0" y="506" width="1200" height="22" fill="#2a170d"/><rect x="0" y="526" width="1200" height="274" fill="url(#dmtt)"/><rect x="0" y="526" width="1200" height="274" fill="url(#dmtat)"/>
    <path d="M0 640h1200M400 526v274M800 526v274" stroke="#0e0a04" stroke-width="9"/>
    <ellipse cx="600" cy="420" rx="560" ry="360" fill="url(#dmsp)"/><rect width="1200" height="800" fill="url(#dmv)"/></svg>${lantern('l')}${lantern('r')}</div>`;

  // ---------- sonido ----------
  const snd = {
    clack() { if (!sfx.on) return; K.noise(0, .03, .5, 5200); K.tone(1900, 0, .04, 'square', .05, 900); K.tone(140, 0, .09, 'sine', .25, 80); },
    shuffle() { if (!sfx.on) return; for (let k = 0; k < 22; k++) K.noise(k * .045 + Math.random() * .02, .03, .2, 2500 + Math.random() * 3000); },
    knock() { if (!sfx.on) return; K.tone(120, 0, .09, 'sine', .4, 70); K.noise(0, .04, .3, 600); K.tone(120, .16, .09, 'sine', .4, 70); K.noise(.16, .04, .3, 600); },
    draw() { if (!sfx.on) return; K.noise(0, .08, .2, 3000); K.tone(500, 0, .08, 'triangle', .06, 800); },
    dom() { if (!sfx.on) return; K.noise(0, .05, .6, 4000); K.tone(110, 0, .3, 'sine', .5, 60);[523, 659, 784, 1047].forEach((f, i) => K.tone(f, .15 + i * .1, .3, 'triangle', .12)); },
    lock() { if (!sfx.on) return;[392, 330, 262].forEach((f, i) => K.tone(f, i * .15, .3, 'triangle', .1)); },
    mine() { if (!sfx.on) return; K.tone(988, 0, .15, 'sine', .08); K.tone(1319, .08, .25, 'sine', .07); }
  };

  // ---------- pantalla ----------
  let S = null;
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const tname = (st, k) => st.team ? st.seats.filter((_, s) => s % 2 === k).map(x => x.name).join(' y ') : st.seats[k].name;
  const viewSeat = () => { const st = S.st; if (S.mode !== 'local') return S.me; const hum = st.seats.map((x, k) => x.kind === 'human' ? k : -1).filter(k => k >= 0);
    if (hum.length === 1) return hum[0]; if (st.seats[st.turn] && st.seats[st.turn].kind === 'human') return st.turn; return S.lastView != null ? S.lastView : hum[0] || 0; };
  const myTurn = () => { const s = S.st.seats[S.st.turn]; return s && s.kind === 'human' && (S.mode === 'local' || S.st.turn === S.me); };
  const POS = { 2: ['b', 't'], 3: ['b', 'r', 'l'], 4: ['b', 'r', 't', 'l'] };
  const posOf = (s) => POS[S.st.n][(s - S.base + S.st.n) % S.st.n];
  const seatHTML = (s) => { const x = S.st.seats[s]; return `<div class="dm-seat dmp-${posOf(s)}${S.st.learn ? ' lrn' : ''}" data-s="${s}" style="--pc:${SC[s]}"><div class="dm-av">${x.skin ? `<img src="${esc(x.skin)}" alt="">` : x.kind === 'bot' ? I.bot : esc((x.name || '?')[0])}</div><div class="dm-nm"><b>${esc(x.name)}</b><small>${S.st.team ? 'Pareja ' + (s % 2 ? 'B' : 'A') : ''}</small></div><div class="dm-backs"></div><div class="dm-bub"></div></div>`; };
  const fit = () => { // escala la serpiente para que quepa en la mesa
    const tb = $('#dmtab'); if (!tb) return; const lay = snake(S.st, S.TW); const r = { width: tb.clientWidth, height: tb.clientHeight };
    let x0 = -2, x1 = 2, y0 = -1.2, y1 = 1.2; lay.forEach(p => { const w = p.rot % 180 ? .5 : 1, h = p.rot % 180 ? 1 : .5; x0 = Math.min(x0, p.x - w); x1 = Math.max(x1, p.x + w); y0 = Math.min(y0, p.y - h); y1 = Math.max(y1, p.y + h); });
    const u = Math.min(r.width * .92 / (x1 - x0), r.height * .9 / (y1 - y0), r.width / 9); const ox = r.width / 2 - (x0 + x1) / 2 * u, oy = r.height / 2 - (y0 + y1) / 2 * u;
    S.u = u; S.ox = ox; S.oy = oy; return lay; };
  const drawTable = (newT) => {
    const tb = $('#dmtab'); if (!tb) return; const lay = fit(); const u = S.u;
    tb.style.setProperty('--u', u + 'px');
    const have = new Set(); lay.forEach(p => { have.add(String(p.t)); let el = tb.querySelector(`.dm-t[data-t="${p.t}"]`);
      if (!el) { const v = p.rot % 180 !== 0, sw = p.rot === 180 || p.rot === -90; el = document.createElement('div'); el.className = 'dm-t on' + (v ? ' v' : ''); el.dataset.t = p.t; el.innerHTML = `${half(sw ? p.b : p.a)}<b class="dm-bar"></b>${half(sw ? p.a : p.b)}`; tb.appendChild(el); }
      const by = S.st.learn && S.st.by ? S.st.by[p.t] : undefined; el.classList.toggle('by', by != null); if (by != null) el.style.setProperty('--pc', SC[by]);
      el.style.setProperty('--u', (u * .97) + 'px'); el.style.left = (S.ox + p.x * u) + 'px'; el.style.top = (S.oy + p.y * u) + 'px'; el.classList.toggle('last', p.t === newT); });
    tb.querySelectorAll('.dm-t').forEach(el => { if (!have.has(el.dataset.t)) el.remove(); });
  };
  const drawSeats = () => {
    const st = S.st; st.seats.forEach((x, s) => { const el = $(`.dm-seat[data-s="${s}"]`); if (!el) return; el.classList.toggle('on', s === st.turn && st.ph === 'play');
      const show = s !== viewSeat() || S.cover; el.querySelector('.dm-backs').innerHTML = show ? Array.from({ length: st.hands[s].length }, () => '<i></i>').join('') : ''; });
    const sc = $('#dmsc'); if (sc) sc.innerHTML = st.score.map((v, k) => `<span><b>${v}</b> ${esc(tname(st, k))}</span>`).join('') + `<small>Meta ${st.target}</small>`;
    drawLearn();
    const pl = $('#dmpool'); if (pl) pl.innerHTML = st.pool.length || st.n < 4 ? `<i class="dm-bk"></i> Pozo: <b>${st.pool.length}</b>` : '';
  };
  const drawLearn = () => {
    const st = S.st, box = $('#dmlrn'); if (!box || !st.learn) return; const by = st.by || {}, miss = st.miss || [];
    box.innerHTML = `<button class="dm-lrnb" id="dmlrnb">${S.lrnOpen ? '▾' : '▸'} ${I.leaf} Lo que jugó cada quien</button>` + (S.lrnOpen ? st.seats.map((x, s) => { const ts = Object.keys(by).filter(t => by[t] === s).map(Number);
      return `<div class="dm-lrow" style="--pc:${SC[s]}"><i></i><b>${esc(x.name)}</b>${st.team ? `<small>${s % 2 === viewSeat() % 2 ? (s === viewSeat() ? 'tú' : 'compañero') : 'rival'}</small>` : s === viewSeat() ? '<small>tú</small>' : ''}<span>${ts.map(t => tileHTML(t, 'mini by', `style="--pc:${SC[s]}"`)).join('') || '<em>aún nada</em>'}</span>${(miss[s] || []).length ? `<u>no tiene ${miss[s].join(', ')}</u>` : ''}</div>`; }).join('') : '');
    $('#dmlrnb').onclick = () => { S.lrnOpen = !S.lrnOpen; drawLearn(); };
  };
  // consejo para quien aprende: la ficha que conviene y por qué
  const teach = (st, s) => {
    const ms = moves(st, s); if (!ms.length) return null; const h = st.hands[s], miss = st.miss || [];
    const foe = (k) => k !== s && (!st.team || k % 2 !== s % 2), pal = (k) => st.team && k !== s && k % 2 === s % 2;
    let best = null, bs = -1e9, why = '';
    for (const m of ms) { let v = pips(m.t) + (dbl(m.t) ? 7 : 0), w = dbl(m.t) ? 'las mulas son difíciles de colocar: sácalas pronto' : pips(m.t) >= 8 ? 'vale muchos puntos: si te queda al final, cuenta para el otro' : 'te deja fichas para seguir jugando';
      if (st.c != null) { const e = ends(st), open = other(m.t, m.side === 'L' ? e[0] : e[1]), keep = h.filter(t => t !== m.t && has(t, open)).length; v += keep * 3;
        const fo = st.seats.findIndex((_, k) => foe(k) && (miss[k] || []).includes(open)), pa = st.seats.findIndex((_, k) => pal(k) && (miss[k] || []).includes(open));
        if (fo >= 0) { v += 6; w = `${st.seats[fo].name} no tiene ${open}: si dejas ${open} en la punta, tendrá que ${st.pool.length ? 'robar' : 'pasar'}`; }
        else if (pa >= 0) { v -= 6; } else if (keep >= 2 && !dbl(m.t)) w = `te quedan más fichas con ${open}, así sigues teniendo jugada`; }
      if (v > bs) { bs = v; best = m; why = w; } }
    return { m: best, why };
  };
  const drawHand = () => {
    const st = S.st, v = viewSeat(), hd = $('#dmhand'); if (!hd) return; S.lastView = v;
    if (S.cover) { hd.innerHTML = `<button class="btn" id="dmcov">${esc(st.seats[st.turn].name)}: toca para ver tus fichas</button>`; $('#dmcov').onclick = () => { S.cover = false; drawSeats(); drawHand(); prompt(); }; return; }
    const ms = myTurn() && st.turn === v && st.ph === 'play' ? moves(st, v) : [], ok = new Set(ms.map(m => m.t));
    hd.innerHTML = st.hands[v].slice().sort((a, b) => a - b).map(t => tileHTML(t, 'v up' + (ok.has(t) ? ' can' : ms.length ? ' no' : ''))).join('');
    if (st.learn && ms.length > 1) { const tp = teach(st, v); const el = tp && hd.querySelector(`.dm-t[data-t="${tp.m.t}"]`); el && el.classList.add('dm-sug'); }
    hd.querySelectorAll('.dm-t').forEach(el => el.onclick = () => choose(+el.dataset.t));
  };
  const bubble = (s, txt) => { const b = $(`.dm-seat[data-s="${s}"] .dm-bub`); if (!b) return; b.textContent = txt; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); };
  const seatXY = (s) => { const tb = $('#dmtab'); if (!tb) return [0, 0]; const w = tb.clientWidth, h = tb.clientHeight; return ({ b: [w / 2, h * 1.1], t: [w / 2, -h * .1], l: [-w * .1, h / 2], r: [w * 1.1, h / 2] })[posOf(s)]; };
  const say = (t, cls = '') => { const m = $('#dmmsg'); if (!m) return; m.className = 'dm-msg show ' + cls; m.innerHTML = t; clearTimeout(say.t); say.t = setTimeout(() => { m.className = 'dm-msg'; }, 2400); };
  const animate = async (evs) => {
    for (const e of evs) {
      if (!S || S.dead) return; const st = S.st;
      if (e.e === 'deal') { snd.shuffle(); $('#dmtab').querySelectorAll('.dm-t').forEach(x => x.remove()); drawSeats(); S.cover = S.mode === 'local' && S.humans > 1; drawHand();
        $$('#dmhand .dm-t').forEach((el, k) => el.animate([{ transform: 'translateY(-160px) rotate(25deg) scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: k * 70, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'backwards' }));
        await wait(900); say(`Sale ${esc(st.seats[e.start].name)}${st.force != null ? ` con la mula de ${va(st.force)}` : ''}`); }
      else if (e.e === 'play') { drawTable(e.t); drawHand(); drawSeats(); const el = $(`#dmtab .dm-t[data-t="${e.t}"]`);
        if (el) { const [sx, sy] = seatXY(e.s), x = parseFloat(el.style.left), y = parseFloat(el.style.top);
          await el.animate([{ left: sx + 'px', top: sy + 'px', transform: 'translate(-50%,-50%) translateZ(120px) rotate(-35deg) scale(1.3)', opacity: .7 }, { left: x + 'px', top: y + 'px', transform: 'translate(-50%,-50%) translateZ(30px) scale(1.08)', opacity: 1, offset: .8 }, { left: x + 'px', top: y + 'px', transform: 'translate(-50%,-50%)' }], { duration: 480, easing: 'ease-out' }).finished.catch(() => { }); }
        snd.clack(); if (dbl(e.t)) { bubble(e.s, '¡Mula!'); K.shake && K.shake('#dmtab', .5); } if (st.learn && e.s !== viewSeat()) say(`<i class="dm-dot" style="--pc:${SC[e.s]}"></i> ${esc(st.seats[e.s].name)} jugó la ${va(e.t)}|${vb(e.t)}`); await wait(st.learn ? 450 : 150); }
      else if (e.e === 'draw') { snd.draw(); bubble(e.s, 'Roba'); if (st.learn && st.c != null && e.s !== viewSeat()) say(`${esc(st.seats[e.s].name)} roba: no tiene ${ends(st).join(' ni ')}`); drawSeats(); drawHand(); await wait(350); }
      else if (e.e === 'pass') { snd.knock(); bubble(e.s, 'Paso'); if (st.learn && st.c != null) say(`${esc(st.seats[e.s].name)} pasó: no tiene ${ends(st).join(' ni ')}`); drawLearn(); await wait(st.learn ? 1200 : 650); }
      else if (e.e === 'turn') { drawSeats(); drawHand(); if (myTurn()) snd.mine(); }
      else if (e.e === 'domino') { snd.dom(); K.shake && K.shake('#dmtab', 1); bubble(e.s, '¡Dominó!'); say(`¡${esc(st.seats[e.s].name)} dominó!`, 'gold'); await wait(900); }
      else if (e.e === 'tranque') { snd.lock(); K.shake && K.shake('#dmtab', .8); say('¡Tranque! Nadie puede jugar', 'red'); await wait(1100); }
      else if (e.e === 'hand') { await handSummary(e); }
      else if (e.e === 'win') { return finish(e.team); }
      else if (e.e === 'bot') { drawSeats(); say(`${esc(st.seats[e.s].name)} se desconectó: sigue la compu hasta que vuelva`); }
      else if (e.e === 'back') { drawSeats(); say(`¡${esc(st.seats[e.s].name)} volvió a la mesa!`); }
    }
  };
  const handSummary = (e) => new Promise((res) => {
    const st = S.st, box = document.createElement('div'); box.className = 'dm-sum';
    box.innerHTML = `<h3>${e.how === 'tie' ? 'Tranque empatado: nadie suma' : e.how === 'tranque' ? `Tranque: gana ${esc(tname(st, e.team))}` : `¡Dominó de ${esc(st.seats[e.win].name)}!`}</h3>
      ${e.pts ? `<p><b>+${e.pts}</b> puntos para ${esc(tname(st, e.team))}</p>` : ''}
      <div class="dm-rev">${e.hands.map((h, s) => `<div><b>${esc(st.seats[s].name)}</b> <small>${h.reduce((x, t) => x + pips(t), 0)} pts</small><div>${h.map(t => tileHTML(t, 'mini')).join('') || '—'}</div></div>`).join('')}</div>
      <div class="dm-tot">${st.score.map((v, k) => `<span>${esc(tname(st, k))}: <b>${v}</b></span>`).join('')}</div>
      ${st.ph === 'over' ? '' : boss() ? '<button class="btn" id="dmnx">Siguiente mano</button>' : '<p class="small">Esperando la siguiente mano…</p>'}`;
    $('#dmov').appendChild(box); const nx = box.querySelector('#dmnx');
    const go = () => { box.remove(); res(); if (boss() && S && !S.dead && S.st.ph === 'between') act(deal(S.st)); };
    if (st.ph === 'over') { setTimeout(() => { box.remove(); res(); }, 2600); return; }
    if (nx) { nx.onclick = go; S.autoNext = setTimeout(go, 9000); } else { S.waitDeal = () => { box.remove(); res(); }; }
  });
  const run = async () => { if (S.busy) return; const me = S; S.busy = true;
    while (S === me && S.q.length && !S.dead) { const a = S.q.shift(); if (a.t === 'deal' && S.waitDeal) { S.waitDeal(); S.waitDeal = null; } clearTimeout(S.autoNext); const evs = step(S.st, a); await animate(evs); }
    if (S !== me) return; S.busy = false; hostSave(); if (!S.dead) prompt(); };
  // en vivo la nueva mano llega mientras el resumen sigue en pantalla (la cola espera ese resumen): se cierra aquí
  const hostSave = () => { if (!S) return; if (S.host && S.mode === 'live') K.live.saveHost('dm', { code: S.code, st: S.st, q: S.q, theme: S.theme }); else if (S.mode !== 'live' && K.partidas) K.partidas.auto('dm', S); };
  const push = (a) => { S.q.push(a); hostSave(); if (a.t === 'deal' && S.waitDeal) { const w = S.waitDeal; S.waitDeal = null; w(); } run(); };
  const boss = () => S.mode === 'local' || S.host;
  const act = (a) => { if (S.mode === 'local') return push(a); if (S.host) { S.peers.forEach(p => p.send({ t: 'do', a })); push(a); } else S.link.send({ t: 'want', a }); };
  const prompt = () => {
    const st = S.st, hint = $('#dmhint'), dr = $('#dmdraw'); if (dr) dr.style.display = 'none'; if (st.ph !== 'play') return;
    const seat = st.seats[st.turn];
    if (seat.kind === 'bot') { hint.textContent = `Turno de ${seat.name}`; if (boss()) { clearTimeout(S.bt); S.bt = setTimeout(() => { if (S && !S.dead && !S.busy && S.st.ph === 'play' && S.st.seats[S.st.turn].kind === 'bot') act(botPick(S.st)); }, 750 + Math.random() * 500); } return; }
    if (!myTurn()) { hint.textContent = `Turno de ${seat.name}…`; return; }
    if (S.cover) { hint.textContent = ''; return; }
    const ms = moves(st, st.turn);
    if (ms.length) { if (st.learn) { const tp = teach(st, st.turn), e = st.c == null ? null : ends(st);
        hint.innerHTML = (st.force != null ? `Sales con la mula de ${va(st.force)}: tócala.` : e ? `Las puntas de la mesa son <b>${e[0]}</b> y <b>${e[1]}</b>. Puedes jugar una ficha que tenga ${e[0] === e[1] ? `un <b>${e[0]}</b>` : `<b>${e[0]}</b> o <b>${e[1]}</b>`} (las que brillan).` : 'Toca una ficha que brille.')
          + (tp && ms.length > 1 ? `<br>${I.bulb} Te sugiero la <b>${va(tp.m.t)}|${vb(tp.m.t)}</b> (la dorada): ${esc(tp.why)}.` : ''); return; }
      hint.innerHTML = st.force != null ? `Sales con la mula de ${va(st.force)}: tócala` : 'Toca una ficha que brille para jugarla'; return; }
    if (st.pool.length) { hint.innerHTML = st.learn ? `Ninguna ficha tuya tiene <b>${ends(st).join('</b> ni <b>')}</b>: roba del pozo hasta que salga una.` : 'No tienes ficha: roba del pozo'; dr.style.display = ''; dr.textContent = 'Robar del pozo'; dr.onclick = () => { dr.style.display = 'none'; act({ t: 'draw' }); }; return; }
    hint.innerHTML = st.learn ? `Ninguna ficha tuya tiene <b>${ends(st).join('</b> ni <b>')}</b> y el pozo está vacío: tienes que pasar.` : 'No tienes ficha para jugar'; dr.style.display = ''; dr.textContent = 'Paso'; dr.onclick = () => { dr.style.display = 'none'; act({ t: 'pass' }); };
  };
  const choose = (t) => {
    if (!myTurn() || S.busy || S.st.ph !== 'play') return; const ms = moves(S.st, S.st.turn).filter(m => m.t === t); if (!ms.length) { sfx.wrong(); return; }
    $$('.dm-chips,.dm-ghost').forEach(x => x.remove());
    if (ms.length === 1) return act({ t: 'play', tile: t, side: ms[0].side });
    // cabe en los dos extremos: se marcan en amarillo los dos lugares de la mesa y se toca el que quieras
    $$('#dmhand .dm-t').forEach(x => x.classList.toggle('pick', +x.dataset.t === t));
    const tb = $('#dmtab'), u = S.u; ms.forEach(m => { const c = JSON.parse(JSON.stringify(S.st)); place(c, t, m.side); const p = snake(c, S.TW).find(q => q.t === t); if (!p) return;
      const v = p.rot % 180 !== 0, sw = p.rot === 180 || p.rot === -90, g = document.createElement('div'); g.className = 'dm-t on dm-ghost' + (v ? ' v' : ''); g.innerHTML = `${half(sw ? p.b : p.a)}<b class="dm-bar"></b>${half(sw ? p.a : p.b)}`;
      g.style.setProperty('--u', (u * .97) + 'px'); g.style.left = (S.ox + p.x * u) + 'px'; g.style.top = (S.oy + p.y * u) + 'px';
      g.onclick = (ev) => { ev.stopPropagation(); $$('.dm-chips,.dm-ghost').forEach(x => x.remove()); $$('#dmhand .dm-t.pick').forEach(x => x.classList.remove('pick')); act({ t: 'play', tile: t, side: m.side }); }; tb.appendChild(g); });
    say('Toca en la mesa el lado amarillo donde la quieres poner');
  };
  const finish = (team) => {
    const st = S.st, names = tname(st, team); sfx.levelup && sfx.levelup(); setTimeout(() => sfx.fanfare && sfx.fanfare(), 600);
    const ess = []; st.seats.forEach((s, k) => { if (s.kind !== 'human' || !s.pid || (S.mode !== 'local' && k !== S.me)) return; const P = K.state.profiles[s.pid]; if (!P) return; P.games = P.games || {}; const g = P.games.dm = P.games.dm || { n: 0, w: 0 }; g.n++; if (teamOf(st, k) === team) g.w++; const e = G.reward ? G.reward(P, teamOf(st, k) === team ? 'win' : 'lose') : 0; if (e) ess.push(`${esc(s.name)}: +${e} Esencia`); K.save(P.id); });
    const ov = document.createElement('div'); ov.className = 'ar-ov dark dm-winov'; ov.innerHTML = `<div class="pz-win dm-win"><div class="pz-conf dm-conf">${Array.from({ length: 24 }, (_, k) => `<i style="--d:${k * .11}s;--x:${(k * 37) % 100}%"></i>`).join('')}</div><div class="dm-crest">${I.crest}</div><h2>¡${esc(names)} ${st.team ? 'ganan' : 'gana'}!</h2><p style="color:#ddd">${st.score.map((v, k) => `${esc(tname(st, k))}: ${v}`).join(' · ')}</p>${ess.map(x => `<p style="color:#ffe9a8">${x}</p>`).join('')}<button class="btn" id="ok">Volver</button></div>`;
    document.body.appendChild(ov); ov.querySelector('#ok').onclick = () => { ov.remove(); leave(); };
  };
  const leave = () => { if (!S) return; S.dead = true; clearTimeout(S.bt); S.re && S.re.stop(); if (S.mode === 'live') { K.live.forget('dm'); if (S.host) K.live.dropHost('dm'); if (S.host) (S.peers || []).forEach(p => p.send({ t: 'end' })); else if (S.link) S.link.send({ t: 'quit' }); } clearTimeout(S.autoNext); try { (S.peers || []).forEach(p => p.close()); S.link && S.link.close(); S.room && S.room.close(); } catch (e) { } S = null; document.body.classList.remove('pz-on'); const o = $('#dmov'); if (o) o.remove(); (K.toHome ? K.toHome() : K._tab && K._tab('arena')); };
  const open = (sess) => {
    S = Object.assign({ q: [], busy: false, dead: false, TW: 16, lrnOpen: true }, sess); const st = S.st;
    hostSave();
    S.humans = st.seats.filter(x => x.kind === 'human').length; S.base = S.mode === 'local' ? Math.max(0, st.seats.findIndex(x => x.kind === 'human')) : S.me;
    document.querySelectorAll('.ar-ov').forEach(o => o.remove()); document.body.classList.add('pz-on');
    const ov = document.createElement('div'); ov.id = 'dmov'; ov.className = 'dm';
    ov.innerHTML = `<div class="pz-top"><button class="pz-x" id="dmx" aria-label="Salir">${I.x}</button><b>${I.tile} Dominó${st.team ? ' por parejas' : ''}${st.learn ? ' ' + I.leaf : ''}</b>${S.code ? `<span class="pz-code">Mesa ${esc(S.code)}</span>` : '<span></span>'}<button class="pz-x" id="dms" aria-label="Sonido">${sfx.on ? I.sndOn : I.sndOff}</button></div>
      ${ROOM}<div class="dm-score" id="dmsc"></div>
      <div class="dm-stage"><div class="dm-table" id="dmtab"></div>${st.seats.map((_, s) => seatHTML(s)).join('')}<div class="dm-msg" id="dmmsg"></div><div class="dm-pool" id="dmpool"></div></div>
      <div class="pz-hint" id="dmhint"></div>${st.learn ? '<div class="dm-lrn" id="dmlrn"></div>' : ''}<button class="btn gold" id="dmdraw" style="display:none"></button>
      <div class="dm-hand" id="dmhand"></div>`;
    document.body.appendChild(ov);
    $('#dmx').onclick = () => { if (S.st.ph === 'over' || window.confirm('¿Salir de la partida?')) leave(); };
    $('#dms').onclick = () => { sfx.on = !sfx.on; $('#dms').innerHTML = sfx.on ? I.sndOn : I.sndOff; };
    $('#dmtab').onclick = () => $$('.dm-chips,.dm-ghost').forEach(x => x.remove());
    window.addEventListener('resize', () => { if (S && !S.dead) drawTable(); });
    { const tb = $('#dmtab'); S.TW = tb.clientWidth / Math.max(1, tb.clientHeight) < 1 ? 11 : 16; }
    drawSeats(); drawTable(); drawHand();
    if (boss() && st.ph === 'between') act(deal(st)); else prompt();
  };

  // ---------- en vivo ----------
  const wireHostPeer = (p) => {
    p.on((m) => { if (!S || S.dead || m.t !== 'want') return; const st = S.st; if (st.ph !== 'play' || st.seats[st.turn].dev !== p.dev) return;
      const a = m.a; if (a.t === 'play' && moves(st, st.turn).some(x => x.t === a.tile && x.side === a.side)) act(a); else if (a.t === 'draw' || a.t === 'pass') act(a); });
    // si se corta (iPhone en segundo plano), se le espera unos segundos; luego juega la compu hasta que vuelva
    p.onclose = () => { if (!S || S.dead) return; const i = S.peers.indexOf(p); if (i >= 0) S.peers.splice(i, 1); const me = S;
      setTimeout(() => { if (S !== me || S.dead || S.st.ph === 'over' || S.peers.some(q => q.dev === p.dev)) return; const s = S.st.seats.findIndex(x => x.dev === p.dev); if (s > 0) act({ t: 'bot', s, away: true }); }, p.quit ? 0 : 12000); };
    p.on0 = p.h; p.on((m) => { if (m.t === 'quit') p.quit = true; else p.on0 && p.on0(m); });
  };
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
  const reopen = (link, m) => { const o = S; o.dead = true; clearTimeout(o.bt); clearTimeout(o.autoNext);  const ov = $('#dmov'); if (ov) ov.remove();
    open({ mode: 'live', host: false, me: m.me, P: o.P, dev: o.dev, link, code: o.code, st: m.st }); guestNet(); (m.q || []).forEach(a => push(a)); };
  // ---------- menús ----------
  const ovl = (html, cls = '') => { const o = document.createElement('div'); o.className = 'ar-ov ' + cls; o.innerHTML = html; document.body.appendChild(o); return o; };
  const skinOf = (P) => { const g = P.games || {}, a = P.arena && P.arena.coll, c = g.skin && a && a[g.skin]; return c && window.ARENA ? ARENA.img(c) : ''; };
  const me = (P) => ({ name: P.name, pid: P.id, kind: 'human', skin: skinOf(P) });
  const BOTN = ['Compu Sol', 'Compu Mar', 'Compu Luna', 'Compu Río'];
  const devId = () => K.live.dev();
  G.dominoMenu = (P) => {
    const ov = ovl(`<div class="modal pz-menu"><h3>${I.tile} Dominó</h3><p class="muted small">Doble seis · 7 fichas cada quien · sale la mula de seises · gana quien domina o, si hay tranque, quien tenga menos puntos.</p>
      <button class="btn wide" id="vsc">${I.bot}Contra la compu</button>
      <button class="btn wide blue" id="loc" style="margin-top:10px">${I.fam}En este aparato (pasando el turno)</button>
      <button class="btn wide gold" id="liv" style="margin-top:10px">${I.live}En vivo: cada quien en su aparato</button>
      <button class="btn wide ghost" id="aca" style="margin-top:10px">${I.cap}Escuelita de dominó</button>
      <button class="btn wide ghost" id="cl" style="margin-top:10px">Cerrar</button></div>`);
    $('#cl', ov).onclick = () => ov.remove();
    $('#vsc', ov).onclick = () => { ov.remove(); setup(P, false); };
    $('#loc', ov).onclick = () => { ov.remove(); setup(P, true); };
    $('#liv', ov).onclick = () => { ov.remove(); liveMenu(P); };
    $('#aca', ov).onclick = () => { ov.remove(); K.academy && K.academy.open(P, 'dom'); };
  };
  // tarjetas grandes: Individual / Por parejas y el modo principiante
  const MODES = '<div class="k-modes" id="dmmd"><button class="k-mode" data-m="0"><i>' + I.one + '</i><b>Individual</b><small>Cada quien juega solo</small></button><button class="k-mode" data-m="1"><i>' + I.two + '</i><b>Por parejas</b><small>Asientos 1 y 3 contra 2 y 4</small></button></div>'
    + '<button class="k-mode wide" id="dmlv"><i>' + I.leaf + '</i><b>Modo principiante</b><small>Cada ficha toma el color de quien la jugó y te explico cada jugada</small></button>';
  const modeDraw = (ov, n, team, learn, set) => {
    ov.querySelectorAll('#dmmd [data-m]').forEach(b => { b.className = 'k-mode' + ((b.dataset.m === '1') === team ? ' on' : ''); b.disabled = b.dataset.m === '1' && n < 4; b.onclick = () => set(b.dataset.m === '1', learn); });
    const l = $('#dmlv', ov); l.className = 'k-mode wide' + (learn ? ' on' : ''); l.querySelector('b').textContent = learn ? 'Modo principiante: SÍ' : 'Modo principiante: no'; l.onclick = () => set(team, !learn);
    if (n < 4) ov.querySelector('#dmmd [data-m="1"] small').textContent = 'Necesita 4 jugadores'; else ov.querySelector('#dmmd [data-m="1"] small').textContent = 'Asientos 1 y 3 contra 2 y 4';
  };
  const setup = (P, fam) => {
    const ppl = K.order().map(id => K.state.profiles[id]).filter(Boolean), seat = [P.id, 'bot', 'bot', 'bot']; let team = true, target = 100, learn = false;
    if (fam) { const o = ppl.filter(x => x.id !== P.id); if (o[0]) seat[2] = o[0].id; }
    const ov = ovl(`<div class="modal pz-menu"><h3>${fam ? I.fam + 'Dominó en este aparato' : I.bot + 'Dominó contra la compu'}</h3><p class="muted small">Asientos en orden de juego. Con 4 se juega sin pozo; con 2 o 3 se roba del pozo.</p><div class="pz-seats" id="ss"></div>
      ${MODES}<div class="row" style="justify-content:center;margin:10px 0"><span class="small">Meta:</span>${[100, 150, 200].map(v => `<button class="btn sm ghost dm-tg" data-tg="${v}">${v}</button>`).join('')}</div>
      <div class="grid2"><button class="btn ghost" id="bk">← Volver</button><button class="btn" id="go">¡Jugar!</button></div></div>`);
    const draw = () => { $('#ss', ov).innerHTML = seat.map((v, k) => `<label class="pz-seat" style="--a:${['#ffd23f', '#3d8bff', '#f2544b', '#35c46f'][k]}"><i></i><span>Asiento ${k + 1}</span><select data-k="${k}">${[['', 'Nadie'], ['bot', 'Compu'], ...ppl.map(x => [x.id, x.name])].map(([id, t]) => `<option value="${id}" ${String(v || '') === id ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`).join('');
      ov.querySelectorAll('select').forEach(x => x.onchange = () => { seat[+x.dataset.k] = x.value || null; draw(); });
      const n = seat.filter(Boolean).length; if (n < 4) team = false; modeDraw(ov, n, team, learn, (t, l) => { team = t; learn = l; draw(); }); $('#go', ov).disabled = n < 2;
      ov.querySelectorAll('[data-tg]').forEach(b => b.classList.toggle('on', +b.dataset.tg === target)); };
    ov.querySelectorAll('[data-tg]').forEach(b => b.onclick = () => { target = +b.dataset.tg; draw(); });
    $('#bk', ov).onclick = () => { ov.remove(); G.dominoMenu(P); };
    $('#go', ov).onclick = () => { let bi = 0; const seats = seat.filter(Boolean).map(v => v === 'bot' ? { name: BOTN[bi++], kind: 'bot' } : me(K.state.profiles[v])); ov.remove(); open({ mode: 'local', P, st: newGame(seats, team, target, learn) }); };
    draw();
  };
  // el anfitrión cerró la app: abre la misma mesa con la partida guardada; los demás vuelven solos
  const restoreHost = async (P, sv) => { if (!sv || !sv.st || sv.st.ph === 'over') { K.live.dropHost('dm'); K.toast('Esa partida ya terminó'); G.dominoMenu(P); return; }
    const dev = K.live.dev(); K.live.awayAll(sv.st, dev);
    const room = await K.live.hostBack(sv.code, (p, m) => resumeGuest(p, m), () => G.dominoMenu(P)); if (!room) return;
    K.live.remember('dm', room.code); open({ mode: 'live', host: true, me: 0, P, dev, peers: [], room, code: room.code, st: sv.st, theme: sv.theme }); (sv.q || []).forEach(a => push(a)); };
  const liveMenu = (P) => {
    const ov = ovl(`<div class="modal center pz-menu"><h3>${I.live}Dominó en vivo</h3><p class="muted">Una persona crea la mesa y los demás entran con el código.</p>
      ${K.live.backHTML('dm')}<button class="btn wide" id="mk">Crear mesa</button><div class="row" style="margin-top:12px;justify-content:center"><input id="cd" maxlength="4" placeholder="CÓDIGO" value="${K.live.recent('dm')}" style="text-transform:uppercase;letter-spacing:.3em;text-align:center;width:150px;font-size:22px;padding:10px;border-radius:14px;border:2px solid var(--line)"><button class="btn blue" id="jn">Entrar</button></div>
      <p class="small muted" id="st"></p><button class="btn ghost" id="bk">← Volver</button></div>`);
    K.live.wireBack(ov, 'dm', (sv) => { ov.remove(); restoreHost(P, sv); }, (c) => { $('#cd', ov).value = c; $('#jn', ov).click(); });
    $('#bk', ov).onclick = () => { ov.remove(); G.dominoMenu(P); };
    $('#mk', ov).onclick = () => { ov.remove(); hostLobby(P); };
    $('#jn', ov).onclick = async () => { const code = $('#cd', ov).value.trim(); if (code.length < 4) return; $('#st', ov).textContent = 'Conectando…';
      try { const link = await K.live.enter(code); ov.remove(); guestLobby(P, link); } catch (e) { $('#st', ov).textContent = K.live.errText(e); } };
    return ov;
  };
  // invitaciones a la familia (invitar.js): abrir la mesa directo y entrar con el código de una invitación
  G.dmHost = (P) => { hostLobby(P); };
  G.dmJoin = (P, code) => { const ov = liveMenu(P); $('#cd', ov).value = code; $('#jn', ov).click(); };

  const hostLobby = async (P) => {
    const dev = devId(), seats = [Object.assign(me(P), { dev }), null, null, null], peers = []; let team = true, learn = false, room = null, started = false;
    const ov = ovl(`<div class="modal center pz-menu"><h3>${I.live}Mesa de dominó</h3><div class="ar-code" id="code">····</div><p class="muted small">Diles este código. Cada quien toca «Entrar» en su aparato.</p><div class="pz-seats" id="ls"></div>
      ${MODES}<div class="grid2" style="margin-top:10px"><button class="btn ghost" id="bk">Cancelar</button><button class="btn" id="go">¡Empezar!</button></div><p class="small muted" id="st">Abriendo mesa…</p></div>`);
    const send = (o) => peers.forEach(p => p.send(o)); const lobby = () => send({ t: 'lobby', seats, team, learn });
    const draw = () => { $('#ls', ov).innerHTML = seats.map((s, k) => `<label class="pz-seat" style="--a:${['#ffd23f', '#3d8bff', '#f2544b', '#35c46f'][k]}"><i></i><span>Asiento ${k + 1}</span>${s && s.dev ? `<b>${esc(s.name)}${s.dev === dev ? ' (tú)' : ''}</b>` : `<select data-k="${k}"><option value="" ${!s ? 'selected' : ''}>Libre / nadie</option><option value="bot" ${s && s.kind === 'bot' ? 'selected' : ''}>Compu</option></select>`}</label>`).join('');
      ov.querySelectorAll('select').forEach(x => x.onchange = () => { seats[+x.dataset.k] = x.value === 'bot' ? { name: BOTN[+x.dataset.k], kind: 'bot' } : null; draw(); lobby(); });
      const n = seats.filter(Boolean).length; if (n < 4) team = false; modeDraw(ov, n, team, learn, (t, l) => { team = t; learn = l; draw(); lobby(); }); $('#go', ov).disabled = n < 2; };
    $('#bk', ov).onclick = () => { peers.forEach(p => p.close()); room && room.close(); ov.remove(); G.dominoMenu(P); };
    draw();
    try { room = await K.live.room((p) => {
        if (started) { p.on((m) => { if (m.t === 'hi') resumeGuest(p, m); }); return; }
        p.on((m) => { if (m.t !== 'hi') return; peers.filter(q => q.dev === m.dev).forEach(q => { q.onclose = null; ((_i) => _i >= 0 && peers.splice(_i, 1))(peers.indexOf(q)); try { q.close(); } catch (e) { } }); seats.forEach((x, j) => { if (j > 0 && x && x.dev === m.dev) seats[j] = null; }); const k = seats.findIndex(x => !x || x.kind === 'bot'); if (k < 0) { p.send({ t: 'full' }); return; } p.dev = m.dev; seats[k] = { name: m.name, kind: 'human', dev: m.dev, skin: m.skin || '' }; peers.push(p); sfx.coin(); draw(); lobby(); });
        p.onclose = () => { const i = peers.indexOf(p); if (i >= 0) peers.splice(i, 1); const k = seats.findIndex(x => x && x.dev === p.dev); if (k >= 0 && !started) { seats[k] = null; draw(); lobby(); } }; });
      $('#code', ov).textContent = room.code; K.inv && K.inv.lobby(ov, 'dm', room.code, P); $('#st', ov).textContent = 'Esperando jugadores…';
    } catch (e) { $('#st', ov).textContent = K.live.errText(e); }
    $('#go', ov).onclick = () => { if (!room) return; started = true; const list = seats.filter(Boolean), st = newGame(list, team, 100, learn);
      list.forEach((s, k) => { if (s.dev && s.dev !== dev) { const p = peers.find(x => x.dev === s.dev); p && p.send({ t: 'go', st, me: k }); } });
      ov.remove(); K.live.remember('dm', room.code); open({ mode: 'live', host: true, me: 0, P, dev, peers, room, code: room.code, st }); peers.forEach(wireHostPeer); };
  };
  const guestLobby = (P, link) => {
    const dev = devId(); const ov = ovl(`<div class="modal center pz-menu"><h3>${I.live}Mesa ${esc(link.code)}</h3><p class="muted small">Ya estás dentro. Espera a que quien creó la mesa toque «Empezar».</p><div class="pz-seats" id="ls"></div><button class="btn ghost" id="bk">Salir</button></div>`);
    $('#bk', ov).onclick = () => { link.close(); ov.remove(); G.dominoMenu(P); };
    link.on((m) => {
      if (m.t === 'lobby') $('#ls', ov).innerHTML = m.seats.map((s, k) => `<div class="pz-seat" style="--a:${['#ffd23f', '#3d8bff', '#f2544b', '#35c46f'][k]}"><i></i><span>Asiento ${k + 1}</span><b>${s ? esc(s.name) + (s.dev === dev ? ' (tú)' : '') : '—'}</b></div>`).join('') + `<p class="small" style="font-weight:700">${m.team ? 'Por parejas' : 'Individual'}${m.learn ? ' · Modo principiante' : ''}</p>`;
      else if (m.t === 'full') { K.toast('La mesa ya está llena o empezó'); link.close(); ov.remove(); }
      else if (m.t === 'go') { ov.remove(); K.live.remember('dm', link.code); open({ mode: 'live', host: false, me: m.me, P, dev, link, code: link.code, st: m.st }); guestNet(); (m.q || []).forEach(a => push(a)); }
    });
    link.onclose = () => { if (document.body.contains(ov)) { K.toast('La mesa se cerró'); ov.remove(); } };
    link.send({ t: 'hi', name: P.name, dev, skin: skinOf(P) });
  };
  G.dm = { moves, step, newGame, deal, bot: botPick, snake, ALL, pips };
  G._dmS = () => S; G._dmOpen = (s) => open(s);
  // autoguardado y 5 partidas guardadas (guardado.js)
  K.partidas && K.partidas.reg('dm', { n: 'Dominó', ico: 'domino', ov: 'dmov', menu: 'dominoMenu', cur: () => S, skip: (s) => s.mode === 'live', over: (s) => s.st.ph === 'over',
    snap: (s) => ({ st: s.st, q: s.q, theme: s.theme }),
    meta: (s) => { const st = s.st; return { t: st.team ? 'Dominó por parejas' : 'Dominó', sub: `Mano ${st.hand || 1} · a ${st.target} puntos`,
      pl: st.team ? [0, 1].map(k => ({ n: st.seats.filter((x, i) => i % 2 === k).map(x => x.name).join(' y '), c: SC[k], s: st.score[k] })) : st.seats.map((x, i) => ({ n: x.name, c: SC[i], s: st.score[i] })) }; },
    open: (d, P) => { open({ mode: 'local', P, st: d.st, theme: d.theme }); (d.q || []).forEach(a => push(a)); } });
})();
