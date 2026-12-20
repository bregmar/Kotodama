// Kotodama: motor de ajedrez puro (reglas completas + compu). Se usa en la página y dentro de un Worker.
// Casillas 0..63: 0 = a8, 7 = h8, 56 = a1, 63 = h1. Piezas: PNBRQK blancas, pnbrqk negras, '' vacía.
// Variante con dragón (D/d = alfil + caballo): st.r = piezas en reserva (FEN «…/RNBQKBNR[Dd] w …»), st.z = dónde entra.
// Entradas en DROPZ: '' = primera fila propia (Dragon Chess de Illescas), 'c' = una de las 4 casillas centrales (d4, e4, d5, e5).
const KOTO_CHESS = () => {
  const FL = (s) => s & 7, RK = (s) => 7 - (s >> 3), SQ = (f, r) => (7 - r) * 8 + f;
  const name = (s) => 'abcdefgh'[FL(s)] + (RK(s) + 1);
  const parse = (n) => SQ(n.charCodeAt(0) - 97, +n[1] - 1);
  const isW = (p) => !!p && p < 'a';
  const low = (p) => p.toLowerCase();
  const D = { n: [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]], b: [[1, 1], [1, -1], [-1, 1], [-1, -1]], r: [[1, 0], [-1, 0], [0, 1], [0, -1]] };
  D.q = D.b.concat(D.r); D.k = D.q;
  // tablas de saltos y rayos
  const JMP = { n: [], k: [] }, RAY = { b: [], r: [] };
  for (let s = 0; s < 64; s++) {
    const f = FL(s), r = RK(s);
    for (const t of ['n', 'k']) JMP[t][s] = D[t].map(([df, dr]) => [f + df, r + dr]).filter(([a, b]) => a >= 0 && a < 8 && b >= 0 && b < 8).map(([a, b]) => SQ(a, b));
    for (const t of ['b', 'r']) RAY[t][s] = D[t].map(([df, dr]) => { const out = []; let a = f + df, b = r + dr; while (a >= 0 && a < 8 && b >= 0 && b < 8) { out.push(SQ(a, b)); a += df; b += dr; } return out; });
  }
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  // dónde puede ponerse el dragón de la reserva (para agregar otra regla de entrada basta otra línea aquí)
  const DROPZ = { '': (w) => w ? [56, 57, 58, 59, 60, 61, 62, 63] : [0, 1, 2, 3, 4, 5, 6, 7], c: () => [27, 28, 35, 36] };
  const dragonFEN = (z) => 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR[Dd] w KQkq - 0 1' + (z ? ' ' + z : '');
  const fromFEN = (fen) => {
    const [pos0, turn, cas, ep, h, n, z] = (fen || START).trim().split(/\s+/); const b = [], hm = pos0.match(/\[([^\]]*)\]/), pos = pos0.replace(/\[[^\]]*\]/, '');
    for (const ch of pos.replace(/\//g, '')) { if (/\d/.test(ch)) for (let k = 0; k < +ch; k++) b.push(''); else b.push(ch); }
    const st = { b, w: turn !== 'b', c: cas && cas !== '-' ? cas : '', ep: ep && ep !== '-' ? parse(ep) : -1, h: +h || 0, n: +n || 1 }; if (hm) { st.r = hm[1]; st.z = DROPZ[z] ? z : ''; } return st;
  };
  const toFEN = (st) => {
    let out = ''; for (let r = 0; r < 8; r++) { let e = 0; for (let f = 0; f < 8; f++) { const p = st.b[r * 8 + f]; if (!p) e++; else { if (e) out += e; e = 0; out += p; } } if (e) out += e; if (r < 7) out += '/'; }
    return `${out}${st.r != null ? '[' + st.r + ']' : ''} ${st.w ? 'w' : 'b'} ${st.c || '-'} ${st.ep >= 0 ? name(st.ep) : '-'} ${st.h} ${st.n}${st.z ? ' ' + st.z : ''}`;
  };
  const key = (st) => st.b.map(p => p || '.').join('') + (st.w ? 'w' : 'b') + st.c + (st.ep >= 0 && epUsable(st) ? st.ep : '') + (st.r ? '[' + st.r : '');
  const attacked = (b, s, byW) => { if (s < 0) return false;
    const f = FL(s), r = RK(s);
    // peones
    const pr = byW ? r - 1 : r + 1, pp = byW ? 'P' : 'p';
    if (pr >= 0 && pr < 8) { if (f > 0 && b[SQ(f - 1, pr)] === pp) return true; if (f < 7 && b[SQ(f + 1, pr)] === pp) return true; }
    const N = byW ? 'N' : 'n', Kk = byW ? 'K' : 'k', B = byW ? 'B' : 'b', R = byW ? 'R' : 'r', Q = byW ? 'Q' : 'q', Dg = byW ? 'D' : 'd';
    for (const t of JMP.n[s]) if (b[t] === N || b[t] === Dg) return true;
    for (const t of JMP.k[s]) if (b[t] === Kk) return true;
    for (const ray of RAY.b[s]) for (const t of ray) { const p = b[t]; if (p) { if (p === B || p === Q || p === Dg) return true; break; } }
    for (const ray of RAY.r[s]) for (const t of ray) { const p = b[t]; if (p) { if (p === R || p === Q) return true; break; } }
    return false;
  };
  const kingSq = (b, w) => b.indexOf(w ? 'K' : 'k');
  const inCheck = (st) => attacked(st.b, kingSq(st.b, st.w), !st.w);
  const epUsable = (st) => { if (st.ep < 0) return false; const f = FL(st.ep), r = RK(st.ep), pr = st.w ? r - 1 : r + 1, P = st.w ? 'P' : 'p'; return (f > 0 && st.b[SQ(f - 1, pr)] === P) || (f < 7 && st.b[SQ(f + 1, pr)] === P); };
  // movimientos: {f, t, p: pieza, x: capturada, pr: coronación (minúscula), fl: '' | 'e' al paso | 'k' | 'q' enroque | 'd' doble paso}
  const pseudo = (st) => {
    const b = st.b, w = st.w, out = [], own = (p) => p && isW(p) === w;
    for (let s = 0; s < 64; s++) {
      const p = b[s]; if (!p || isW(p) !== w) continue; const t = low(p);
      if (t === 'p') {
        const f = FL(s), r = RK(s), dr = w ? 1 : -1, last = w ? 7 : 0, nr = r + dr;
        const add = (to, x, fl) => { if (RK(to) === last) for (const pr of 'qrbn') out.push({ f: s, t: to, p, x, pr, fl }); else out.push({ f: s, t: to, p, x, pr: '', fl }); };
        if (nr >= 0 && nr < 8) {
          const one = SQ(f, nr); if (!b[one]) { add(one, '', ''); const sr = w ? 1 : 6; if (r === sr) { const two = SQ(f, r + 2 * dr); if (!b[two]) out.push({ f: s, t: two, p, x: '', pr: '', fl: 'd' }); } }
          for (const df of [-1, 1]) { const ff = f + df; if (ff < 0 || ff > 7) continue; const to = SQ(ff, nr); if (b[to] && !own(b[to])) add(to, b[to], ''); else if (to === st.ep) out.push({ f: s, t: to, p, x: w ? 'p' : 'P', pr: '', fl: 'e' }); }
        }
      } else if (t === 'd') { // dragón: salta como caballo y corre como alfil
        for (const to of JMP.n[s]) if (!own(b[to])) out.push({ f: s, t: to, p, x: b[to] || '', pr: '', fl: '' });
        for (const ray of RAY.b[s]) for (const to of ray) { const q = b[to]; if (!q) out.push({ f: s, t: to, p, x: '', pr: '', fl: '' }); else { if (!own(q)) out.push({ f: s, t: to, p, x: q, pr: '', fl: '' }); break; } }
      } else if (t === 'n' || t === 'k') {
        for (const to of JMP[t][s]) if (!own(b[to])) out.push({ f: s, t: to, p, x: b[to] || '', pr: '', fl: '' });
        if (t === 'k') {
          const home = w ? 60 : 4; if (s === home && !attacked(b, s, !w)) {
            const KC = w ? 'K' : 'k', QC = w ? 'Q' : 'q';
            if (st.c.includes(KC) && !b[s + 1] && !b[s + 2] && b[s + 3] === (w ? 'R' : 'r') && !attacked(b, s + 1, !w) && !attacked(b, s + 2, !w)) out.push({ f: s, t: s + 2, p, x: '', pr: '', fl: 'k' });
            if (st.c.includes(QC) && !b[s - 1] && !b[s - 2] && !b[s - 3] && b[s - 4] === (w ? 'R' : 'r') && !attacked(b, s - 1, !w) && !attacked(b, s - 2, !w)) out.push({ f: s, t: s - 2, p, x: '', pr: '', fl: 'q' });
          }
        }
      } else {
        const rays = t === 'b' ? RAY.b[s] : t === 'r' ? RAY.r[s] : RAY.b[s].concat(RAY.r[s]);
        for (const ray of rays) for (const to of ray) { const q = b[to]; if (!q) out.push({ f: s, t: to, p, x: '', pr: '', fl: '' }); else { if (!own(q)) out.push({ f: s, t: to, p, x: q, pr: '', fl: '' }); break; } }
      }
    }
    if (st.r) { const D0 = w ? 'D' : 'd'; if (st.r.includes(D0)) for (const to of (DROPZ[st.z || ''] || DROPZ[''])(w)) if (!b[to]) out.push({ f: -1, t: to, p: D0, x: '', pr: '', fl: '@' }); }
    return out;
  };
  const CAS = { 60: 'KQ', 4: 'kq', 63: 'K', 56: 'Q', 7: 'k', 0: 'q' };
  const apply = (st, m) => {
    const b = st.b.slice(), w = st.w; b[m.t] = m.pr ? (w ? m.pr.toUpperCase() : m.pr) : m.p; if (m.f >= 0) b[m.f] = '';
    if (m.fl === 'e') b[m.t + (w ? 8 : -8)] = '';
    if (m.fl === 'k') { b[m.t - 1] = b[m.t + 1]; b[m.t + 1] = ''; }
    if (m.fl === 'q') { b[m.t + 1] = b[m.t - 2]; b[m.t - 2] = ''; }
    let c = st.c; if (c) for (const s of [m.f, m.t]) if (CAS[s]) for (const ch of CAS[s]) c = c.replace(ch, '');
    const out = { b, w: !w, c, ep: m.fl === 'd' ? (m.f + m.t) >> 1 : -1, h: (low(m.p) === 'p' || m.x) ? 0 : st.h + 1, n: st.n + (w ? 0 : 1) };
    if (st.r != null) { out.r = m.fl === '@' ? st.r.replace(m.p, '') : st.r; out.z = st.z || ''; } return out;
  };
  const legal = (st) => pseudo(st).filter(m => { const n = apply(st, m); return !attacked(n.b, kingSq(n.b, st.w), !st.w); });
  const material = (b) => { const m = { w: [], b: [] }; b.forEach((p, s) => { if (p && low(p) !== 'k') m[isW(p) ? 'w' : 'b'].push(low(p) + ((FL(s) + RK(s)) & 1)); }); return m; };
  const noMate = (b, w, r) => { // ¿el bando w ya no puede dar mate con lo que tiene? (r = reserva: un dragón guardado sí puede)
    if (r && r.includes(w ? 'D' : 'd')) return false; const m = material(b)[w ? 'w' : 'b']; if (!m.length) return true; if (m.length === 1 && /^[nb]/.test(m[0])) return true; return false; };
  const insufficient = (b) => { const m = material(b), all = m.w.concat(m.b); if (all.length === 0) return true; if (all.length === 1 && /^[nb]/.test(all[0])) return true;
    if (all.every(x => x[0] === 'b')) { const col = new Set(all.map(x => x[1])); if (col.size === 1) return true; } return false; };
  // estado de la partida: keys = claves de posiciones anteriores (para triple repetición)
  const status = (st, keys) => {
    const ms = legal(st); if (!ms.length) return inCheck(st) ? { over: true, res: st.w ? '0-1' : '1-0', why: 'mate' } : { over: true, res: '½-½', why: 'ahogado' };
    if (!st.r && insufficient(st.b)) return { over: true, res: '½-½', why: 'material' };
    if (st.h >= 100) return { over: true, res: '½-½', why: '50' };
    if (keys) { const k = key(st); if (keys.filter(x => x === k).length >= 3) return { over: true, res: '½-½', why: 'rep' }; }
    return { over: false, check: inCheck(st) };
  };
  const LET = { n: 'N', b: 'B', r: 'R', q: 'Q', k: 'K', d: 'D' };
  const san = (st, m, ms) => {
    ms = ms || legal(st); let s;
    if (m.fl === 'k') s = 'O-O'; else if (m.fl === 'q') s = 'O-O-O'; else if (m.fl === '@') s = 'D@' + name(m.t);
    else {
      const t = low(m.p);
      if (t === 'p') s = (m.x ? 'abcdefgh'[FL(m.f)] + 'x' : '') + name(m.t) + (m.pr ? '=' + m.pr.toUpperCase() : '');
      else {
        const amb = ms.filter(o => o.p === m.p && o.t === m.t && o.f !== m.f); let d = '';
        if (amb.length) { if (amb.every(o => FL(o.f) !== FL(m.f))) d = 'abcdefgh'[FL(m.f)]; else if (amb.every(o => RK(o.f) !== RK(m.f))) d = String(RK(m.f) + 1); else d = name(m.f); }
        s = LET[t] + d + (m.x ? 'x' : '') + name(m.t);
      }
    }
    const n = apply(st, m), nl = legal(n); if (attacked(n.b, kingSq(n.b, n.w), !n.w)) s += nl.length ? '+' : '#';
    return s;
  };
  const clean = (s) => s.replace(/[+#!?]/g, '').replace(/0/g, 'O').replace(/=?([QRBN])$/i, (a, p) => '=' + p.toUpperCase());
  const fromSan = (st, s) => { const ms = legal(st), c = clean(s); return ms.find(m => clean(san(st, m, ms)) === c) || null; };
  const uci = (m) => m.fl === '@' ? 'D@' + name(m.t) : name(m.f) + name(m.t) + (m.pr || '');
  const fromUci = (st, u) => legal(st).find(m => uci(m) === u) || null;
  // posición tras una lista de jugadas SAN: devuelve {st, last}
  const play = (moves, fen) => { let st = fromFEN(fen), last = null; for (const s of (Array.isArray(moves) ? moves : moves.split(/\s+/)).filter(x => x && !/^\d+\.+$/.test(x))) { const m = fromSan(st, s.replace(/^\d+\.+/, '')); if (!m) throw new Error('jugada ilegal ' + s + ' en ' + toFEN(st)); last = m; st = apply(st, m); } return { st, last }; };

  // ---------- compu: alfa-beta con quiescencia y tablas de casillas ----------
  const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0, d: 850 };
  const PST = { // desde el lado blanco, índice 0 = a8
    p: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    r: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
    q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    k: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
    e: [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50]
  };
  const evaluate = (st) => { // a favor de quien mueve
    const b = st.b; let sc = 0, mat = 0;
    for (let s = 0; s < 64; s++) { const p = b[s]; if (p && low(p) !== 'k' && low(p) !== 'p') mat += VAL[low(p)]; }
    if (st.r) for (const p of st.r) { mat += VAL.d; sc += isW(p) ? 790 : -790; } // dragón guardado: vale un poco menos que puesto, para que la compu lo saque a tiempo
    const end = mat <= 2600;
    for (let s = 0; s < 64; s++) { const p = b[s]; if (!p) continue; const t = low(p), w = isW(p), i = w ? s : (7 - (s >> 3)) * 8 + (s & 7);
      const v = VAL[t] + PST[t === 'k' && end ? 'e' : t === 'd' ? 'n' : t][i]; sc += w ? v : -v; }
    return st.w ? sc : -sc;
  };
  const order = (ms) => ms.sort((a, b) => ((b.x ? VAL[low(b.x)] * 10 - VAL[low(b.p)] : 0) + (b.pr ? 800 : 0)) - ((a.x ? VAL[low(a.x)] * 10 - VAL[low(a.p)] : 0) + (a.pr ? 800 : 0)));
  const search = (st0, opt = {}) => {
    const t0 = Date.now(), ms = opt.ms || 1200, maxD = opt.depth || 4; let nodes = 0, stop = false;
    const legalFast = (st) => pseudo(st).map(m => [m, apply(st, m)]).filter(([m, n]) => !attacked(n.b, kingSq(n.b, st.w), !st.w));
    const q = (st, a, b, d) => {
      if (++nodes % 2048 === 0 && Date.now() - t0 > ms) stop = true; if (stop) return 0;
      const sp = evaluate(st); if (sp >= b) return b; if (sp > a) a = sp; if (d > 6) return a;
      const caps = order(pseudo(st).filter(m => m.x || m.pr));
      for (const m of caps) { const n = apply(st, m); if (attacked(n.b, kingSq(n.b, st.w), !st.w)) continue; const v = -q(n, -b, -a, d + 1); if (v >= b) return b; if (v > a) a = v; }
      return a;
    };
    const ab = (st, d, a, b, ply, first) => {
      if (++nodes % 2048 === 0 && Date.now() - t0 > ms) stop = true; if (stop) return 0;
      if (d <= 0) return q(st, a, b, 0);
      const list = legalFast(st); if (!list.length) return inCheck(st) ? -100000 + ply : 0;
      if (st.h >= 100) return 0;
      list.sort((x, y) => ((y[0].x ? VAL[low(y[0].x)] * 10 - VAL[low(y[0].p)] : 0) + (y[0].pr ? 800 : 0)) - ((x[0].x ? VAL[low(x[0].x)] * 10 - VAL[low(x[0].p)] : 0) + (x[0].pr ? 800 : 0)));
      if (first) { const i = list.findIndex(([m]) => uci(m) === first); if (i > 0) list.unshift(list.splice(i, 1)[0]); }
      for (const [, n] of list) { const chk = attacked(n.b, kingSq(n.b, n.w), !n.w); const v = -ab(n, d - 1 + (chk && ply < 6 ? 1 : 0), -b, -a, ply + 1); if (stop) return 0; if (v >= b) return b; if (v > a) a = v; }
      return a;
    };
    const root = legal(st0); if (!root.length) return null; if (root.length === 1) return root[0];
    let best = root[0], scores = [];
    for (let d = 1; d <= maxD; d++) {
      const sc = []; let alpha = -1e9, bm = null; const ordered = root.slice().sort((x, y) => (uci(y) === uci(best) ? 1 : 0) - (uci(x) === uci(best) ? 1 : 0));
      for (const m of ordered) { const n = apply(st0, m); const v = -ab(n, d - 1, -1e9, -alpha + (opt.noise ? opt.noise : 0), 1); if (stop) break; sc.push([m, v]); if (v > alpha) { alpha = v; bm = m; } }
      if (stop && !bm) break; if (bm) { best = bm; scores = sc; } if (stop || Date.now() - t0 > ms * .55) break;
      if (Math.abs(alpha) > 90000) break;
    }
    if (opt.noise && scores.length) { // nivel bajo: elige entre jugadas parecidas
      const top = Math.max(...scores.map(x => x[1])), ok = scores.filter(x => x[1] >= top - opt.noise); best = ok[Math.floor((opt.rnd != null ? opt.rnd : Math.random()) * ok.length)][0]; }
    return best;
  };
  return { START, dragonFEN, DROPZ, fromFEN, toFEN, key, legal, apply, inCheck, status, san, fromSan, uci, fromUci, play, search, name, parse, isW, attacked, kingSq, insufficient, noMate, evaluate, FL, RK, SQ };
};
if (typeof window !== 'undefined') window.KOTO_CHESS = KOTO_CHESS;
if (typeof module !== 'undefined') module.exports = KOTO_CHESS;
