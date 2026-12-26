// Kotodama RPG · motor de lugares recorribles + Hoshimura y Asakusa (pedido de Mario 2026-12-20).
// K.rpgMapa.buildTown(E, S) arma una escena como la de Gion a partir de una receta S:
//   S.ground(x, y, o, T) → color [r,g,b]; o.b = 1 bloquea, o.w = 1 es agua (brilla sola).
//   S.build(T) coloca objetos (T.place, T.block, T.blockC) y S.npcs pone gente que habla.
//   S.doors [{x,y,r,town,label}] entra a otra escena (un templo por dentro) y al salir vuelve aquí.
// Todo se pinta con K.rpgPx.Px (sin imágenes), igual que el resto del RPG pixel.
(function () {
  const K = window.K || (window.K = {}); K.rpgMapa = K.rpgMapa || {}; K.rpgMapa.towns = K.rpgMapa.towns || {};

  // ------------------------------------------------------------------ sonidos cortos propios (campana, tambor, omikuji)
  let AC = null; const ac = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { } return AC; };
  const tone = (f, d, type = 'sine', v = .05, t0 = 0, glide = 0) => { const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, a.currentTime + t0); if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * glide), a.currentTime + t0 + d); g.gain.setValueAtTime(.0001, a.currentTime + t0); g.gain.exponentialRampToValueAtTime(v, a.currentTime + t0 + .012); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + t0 + d); o.connect(g); g.connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + d + .05); };
  const noise = (d, v = .1, f = 800, type = 'lowpass', t0 = 0) => { const a = ac(); if (!a) return; const b = a.createBuffer(1, Math.max(1, a.sampleRate * d | 0), a.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 2); const n = a.createBufferSource(); n.buffer = b; const fl = a.createBiquadFilter(); fl.type = type; fl.frequency.value = f; const g = a.createGain(); g.gain.value = v; n.connect(fl); fl.connect(g); g.connect(a.destination); n.start(a.currentTime + t0); };
  const SND = {
    bell: () => [110, 220, 331, 441, 553].forEach((f, i) => tone(f * (1 + i * .003), 5, 'sine', .15 / (i + 1))),
    rin: () => [1320, 1980, 2650].forEach((f, i) => tone(f, 3.5, 'sine', .05 / (i + 1))),
    clap: (t0 = 0) => noise(.08, .3, 2400, 'bandpass', t0),
    coin: () => { tone(1800, .12, 'square', .02); tone(2400, .2, 'square', .02, .07); noise(.15, .08, 5000, 'highpass', .12); },
    drum: (big = 1) => { tone(70 * big, .7, 'sine', .28, 0, .55); noise(.18, .2, 300); },
    shake: () => { for (let i = 0; i < 7; i++) noise(.05, .08, 3200, 'bandpass', i * .07); },
    anvil: () => { tone(1250, .5, 'triangle', .05, 0, .98); tone(2380, .35, 'sine', .03); noise(.05, .1, 4000, 'highpass'); },
    water: () => { for (let i = 0; i < 5; i++) tone(700 + Math.random() * 500, .12, 'sine', .02, i * .09, 1.6); },
    mokugyo: () => { tone(820, .12, 'triangle', .07, 0, .7); },
    sparkle: () => [0, .08, .16, .24].forEach((t, i) => tone(1500 + i * 260, .3, 'triangle', .03, t))
  };
  K.rpgMapa.snd = SND;

  // ------------------------------------------------------------------ texturas de suelo (devuelven [r,g,b])
  const texKit = (H) => { const { HX, mix, clamp, hash, fbm, bay } = H;
    const P = (a) => a.map(HX);
    const MOSS = P(['#4e7a3a', '#5a8a40', '#669846', '#76a650']), GRASS = P(['#4a8a3a', '#57983f', '#64a446', '#78b452']), GRAV = P(['#bdb8ac', '#cac6ba', '#d6d2c6', '#e4e0d4']), STN = P(['#8a8680', '#9c988e', '#aca89c', '#bcb8ac']), WATER = P(['#1e4a7a', '#2a6a9a', '#3a88b8', '#5aa8d0']), DIRT = P(['#9a7e5a', '#a88a64', '#b4966e', '#c2a47a']), SNOW = P(['#c8d0e4', '#dde3f0', '#eef1f8', '#fbfcff']), WOODF = P(['#6a3e26', '#7e4c2e', '#8e5a36', '#a06a40']), TATA = P(['#a8a060', '#b8b070', '#c8c07e', '#d6ce90']), MUD = P(['#5a6a4a', '#6a7a52', '#7a8a5a', '#8a9a62']), RICE = P(['#3e7a2e', '#5a9a3a', '#78b448', '#a8d468']);
    // filas de piedras precalculadas (antes se buscaba la piedra pixel por pixel: lento en iPad)
    const PR = new Map(); const pavRow = (ry) => { let R = PR.get(ry); if (R) return R; const idx = new Uint16Array(7200), st = []; let acc = 0, k = 0; while (acc < 7200) { const wv = 16 + Math.floor(hash(ry, k) * 14); st.push(acc); for (let i = acc; i < Math.min(7200, acc + wv); i++) idx[i] = k; acc += wv; k++; } R = { idx, st }; PR.set(ry, R); return R; };
    const T = {
      MOSS, GRASS, GRAV, STN, WATER, DIRT, SNOW, WOODF, TATA,
      grass: (x, y, k = 0) => { const n = hash(x >> 2, y >> 2), L = fbm(x * .01, y * .01, 7), b = bay(x, y); let c = GRASS[clamp(Math.floor(1.5 + (L - .5) * 3 + (n - .5) * 1.2 + b * .9 + k), 0, 3)]; const n1 = hash(x, y); if (n1 > .985) c = GRASS[3]; if (n1 < .005) c = [[255, 250, 240], [250, 210, 120], [240, 190, 220]][(x + y) % 3]; return c; },
      moss: (x, y) => { const n = hash(x >> 2, y >> 2), L = fbm(x * .012, y * .012, 3), b = bay(x, y); return MOSS[clamp(Math.floor(1.5 + (L - .5) * 3 + (n - .5) + b * .9), 0, 3)]; },
      dirt: (x, y) => { const n = hash(x >> 2, y >> 2), b = bay(x, y); let c = DIRT[clamp(Math.floor(1.5 + (n - .5) * 2 + b * .8), 0, 3)]; if (hash(x, y) > .97) c = DIRT[0]; return c; },
      gravel: (x, y) => { const wave = Math.sin(x * .045) * 2; const line = ((y + wave) % 7 + 7) % 7; let c = GRAV[line < 1 ? 0 : line < 2 ? 1 : clamp(Math.floor(2 + (hash(x >> 2, y >> 2) - .5) + bay(x, y) * .6), 1, 3)]; if (hash(x, y) > .985) c = GRAV[0]; return c; },
      paving: (x, y, ox = 0, oy = 0, pal = STN) => { const ry = Math.floor((y - oy) / 12), yy = ((y - oy) % 12 + 12) % 12; const off = ((ry * 37) % 24 + 24) % 24; const sx = clamp(x - ox + off + 2400, 0, 7199); const R = pavRow(ry); const i0 = R.idx[sx], xx = sx - R.st[i0]; if (yy === 0 || xx === 0) return mix(pal[0], [40, 36, 40], .35); const base = pal[1 + Math.floor(hash(ry, i0 + 99) * 3) % 3]; if (yy === 1 || xx === 1) return mix(base, [255, 255, 255], .18); if (hash(x, y) > .97) return mix(base, [0, 0, 0], .08); return base; },
      stairs: (x, y, oy = 0, pal = STN) => { const yy = ((y - oy) % 8 + 8) % 8; return yy === 0 ? mix(pal[0], [30, 24, 40], .3) : yy === 1 ? pal[3] : yy < 4 ? pal[2] : pal[1]; },
      water: (x, y, d = .5) => { const b = bay(x, y); return WATER[clamp(Math.floor(d * 3.4 + b * .8 + (hash(x >> 2, y >> 2) - .5) * .6), 0, 3)]; },
      snow: (x, y) => { const L = fbm(x * .02, y * .02, 11), b = bay(x, y); let c = SNOW[clamp(Math.floor(1.6 + (L - .5) * 2.6 + b * .8), 0, 3)]; if (hash(x, y) > .992) c = [255, 255, 255]; return c; },
      // tablones de madera pulida (dentro de los templos): vetas y brillo
      wood: (x, y, ox = 0, pal = WOODF) => { const row = Math.floor(y / 10), yy = y % 10, off = Math.floor(hash(row, 3) * 80), seg = Math.floor((x + off) / 80); if (yy === 0) return mix(pal[0], [20, 10, 10], .4); if ((x + off) % 80 === 0) return pal[0]; const g = Math.sin((x + off) * .23 + row * 7 + Math.sin(x * .05) * 2) > .7 ? -1 : 0; const base = clamp(1 + Math.floor(hash(row, seg) * 2.6) + g, 0, 3); let c = pal[base]; if (yy === 1) c = mix(c, [255, 230, 190], .15); return c; },
      // tatami con borde (heri) negro cada 2 esteras
      tatami: (x, y, ox, oy, pal = TATA, heri = [42, 34, 40]) => { const X = x - ox, Y = y - oy; const mw = 36, mh = 72; const col = Math.floor(X / mw), row = Math.floor((Y + (col % 2 ? mh / 2 : 0)) / mh); const lx = ((X % mw) + mw) % mw, ly = (((Y + (col % 2 ? mh / 2 : 0)) % mh) + mh) % mh; if (lx < 2 || ly < 2) return heri; if (lx === 2 || ly === 2) return [200, 180, 120]; const st = (ly >> 1) % 2; return pal[st ? 1 : 2 + (hash(col, row) > .5 ? 1 : 0) * (lx % 7 === 0 ? 0 : 0)]; },
      paddy: (x, y) => { const w = WATER[1 + (bay(x, y) > .5 ? 1 : 0)]; const rx = (x % 7), ry = (y % 6); if (rx < 3 && ry < 4) return RICE[ry === 0 ? 3 : rx === 0 ? 1 : 2]; if (rx < 3 && ry === 4) return mix(w, [0, 0, 0], .25); if (hash(x, y) > .97) return [220, 240, 255]; return mix(w, MUD[1], .3); }
    }; return T; };

  // ------------------------------------------------------------------ motor de escenas
  K.rpgMapa.buildTown = (E, S) => {
    const { H, mkSpr, ramp, SX } = E; const { HX, mix, clamp, hash, sr, rnd } = H; const KT = K.rpgMapa.kit(E); const TX = texKit(H);
    const TW = S.w, TH = S.h, N = TW * TH, D = new Uint8ClampedArray(N * 4), BL = new Uint8Array(N), WM = new Uint8Array(N);
    if (S.looks) Object.assign(KT.LOOK, S.looks);
    const o = { b: 0, w: 0 };
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { o.b = 0; o.w = 0; const c = S.ground(x, y, o, TX); const i = y * TW + x, q = i * 4; D[q] = c[0]; D[q + 1] = c[1]; D[q + 2] = c[2]; D[q + 3] = 255; BL[i] = o.b; WM[i] = o.w; }
    // objetos
    const O = []; const place = (spr, x, y, op = {}) => { const ob = Object.assign({ x, y, spr, k: 'static' }, op); O.push(ob); return ob; };
    const block = (x0, y0, x1, y1) => { for (let y = Math.max(0, y0 | 0); y < Math.min(TH, y1); y++) for (let x = Math.max(0, x0 | 0); x < Math.min(TW, x1); x++) BL[y * TW + x] = 1; };
    const unblock = (x0, y0, x1, y1) => { for (let y = Math.max(0, y0 | 0); y < Math.min(TH, y1); y++) for (let x = Math.max(0, x0 | 0); x < Math.min(TW, x1); x++) BL[y * TW + x] = 0; };
    const blockC = (cx, cy, r) => block(cx - r, cy - r * .6, cx + r, cy + r * .6);
    const isFree = (x, y, rx = 26, ry = 14) => { for (let dy = -ry; dy <= 4; dy += 4) for (let dx = -rx; dx <= rx; dx += 5) { const X = (x + dx) | 0, Y = (y + dy) | 0; if (X < 0 || Y < 0 || X >= TW || Y >= TH || BL[Y * TW + X]) return false; } return !O.some(q => Math.abs(q.x - x) < rx + 14 && Math.abs(q.y - y) < ry + 12); };
    const scatter = (sprs, n, rect, op = {}, ok = () => true, seed = 7) => { const r = sr(seed); let put = 0; for (let k = 0; k < n * 30 && put < n; k++) { const x = rect[0] + r() * (rect[2] - rect[0]), y = rect[1] + r() * (rect[3] - rect[1]); if (!ok(x, y) || !isFree(x, y, op.rx || 26, op.ry || 14)) continue; const s = sprs[put % sprs.length]; place(s, x, y, Object.assign({}, op.o || {})); if (op.block !== false) blockC(x, y - 3, op.br || 10); put++; } return put; };
    const ground = document.createElement('canvas'); ground.width = TW; ground.height = TH; const gctx = ground.getContext('2d');
    const T = { place, block, unblock, blockC, isFree, scatter, O, BL, WM, D, TW, TH, KT, ART: KT.ART, TX, H, mkSpr, ramp, E, gctx, set: (x, y, c) => { if (x < 0 || y < 0 || x >= TW || y >= TH) return; const q = ((y | 0) * TW + (x | 0)) * 4; D[q] = c[0]; D[q + 1] = c[1]; D[q + 2] = c[2]; } };
    if (S.build) S.build(T);
    H.ambientar(S.id,D,TW,TH,O);
    gctx.putImageData(new ImageData(D, TW, TH), 0, 0); if (S.paintOver) S.paintOver(gctx, T);
    // gente
    const LOOK = KT.LOOK; const AC2 = (S.npcs || []).map(n => Object.assign({ fr: KT.npcFrames(n.look in LOOK ? n.look : 'nino'), face: -1, t: rnd(0, 3), tx: n.x, ty: n.y, hx: n.x, hy: n.y, wt: rnd(1, 4), talking: 0 }, n));
    const extra = (() => { try { return K.rpgM && K.rpgM.npcs ? K.rpgM.npcs(S.id) || [] : []; } catch (e) { return []; } })()
      .map(n => ({ ...n, name: n.name || n.n }));
    const SP = S.spots || {}; const spotList = Object.values(SP);
    extra.forEach((n, i) => { const sp = S.puestosNPC?.[n.id] || SP[n.spot] || (n.x != null ? [n.x, n.y] : spotList[i % Math.max(1, spotList.length)] || [S.start.x, S.start.y - 60]); AC2.push({ id: n.id, name: n.name, look: n.look, x: sp[0], y: sp[1], mark: n.mark, ext: 1, fr: KT.npcFrames(n.look in LOOK ? n.look : ['nino', 'sachi', 'abuela', 'herrero'][i % 4]), face: -1, t: rnd(0, 3), tx: sp[0], ty: sp[1], wt: 2, talking: 0 }); });
    const drawNpc = function (g, sx, sy, T2) { const a = this; const set = a.talking ? a.fr.talk : a.moving ? a.fr.walk : a.fr.idle; const f = set[Math.floor(a.t * (a.moving ? 9 : a.talking ? 6 : 1.5)) % set.length]; g.drawImage(a.face < 0 ? f.l : f.r, Math.round(sx - 34), Math.round(sy - 66));
      let mk = a.mark; try { if (a.ext && K.rpgM && K.rpgM.npcs) { const m = (K.rpgM.npcs(S.id) || []).find(q => q.id === a.id); if (m) mk = m.mark; } } catch (e) { }
      if (mk) { const bx = Math.round(sx), by = Math.round(sy - 82 - Math.abs(Math.sin(T2 * 3)) * 3); g.fillStyle = '#1a0f22'; g.fillRect(bx - 3, by - 1, 7, 13); g.fillStyle = mk === '?' ? '#8ad0ff' : '#ffd84a'; if (mk === '?') { g.fillRect(bx - 1, by, 3, 2); g.fillRect(bx + 1, by + 2, 2, 3); g.fillRect(bx, by + 5, 2, 2); g.fillRect(bx, by + 9, 2, 2); } else { g.fillRect(bx - 1, by, 3, 7); g.fillRect(bx - 1, by + 9, 3, 2); } } };
    AC2.forEach(a => {
      const puesto = a.ext && S.encargos?.[a.id];
      if (puesto) { a.x = a.tx = puesto.x; a.y = a.ty = puesto.y; }
      KT.prepararNpc(a, drawNpc);
    });
    const talkTo = async (a, say, hero) => { KT.conversarNpc(a, hero);
      if (a.ext && K.rpgM && K.rpgM.talk) { try { await K.rpgM.talk(a.id, { say, town: S.id }); } catch (e) { } a.talking = 0; return; }
      await KT.dialogoNpc(a, say); if (a.act) await a.act(say, hero); if (a.shop && K.rpgM && K.rpgM.shop) { try { await K.rpgM.shop(a.shop, { say }); } catch (e) { } } a.talking = 0; };
    // palomas (opcional)
    const DOVES = (S.doves || []).flatMap(([x, y, n, sp]) => Array.from({ length: n }, () => { const d = { x: x + rnd(-sp, sp), y: y + rnd(-sp * .4, sp * .4), fly: 0, vx: 0, vy: 0, z: 0, t: rnd(0, 5), peck: rnd(0, 3) }; d.hx = d.x; d.hy = d.y; return d; }));
    const doveAct = (d) => ({ y: d.y + (d.fly ? 40 : 0), x: d.x, shadow: false, draw: (g, sx, sy, T2) => { const fl = d.fly && Math.sin(T2 * 30 + d.t) > 0; const yy = Math.round(sy - d.z); const X = Math.round(sx); g.fillStyle = 'rgba(20,16,40,.25)'; if (d.z < 60) g.fillRect(X - 2, Math.round(sy) + 1, 5, 1); g.fillStyle = '#6a6a7a'; g.fillRect(X - 2, yy - 3, 5, 3); g.fillStyle = '#8a8a9a'; g.fillRect(X - 1, yy - 4, 3, 1); g.fillStyle = '#5a5a6a'; const hx = d.vx < 0 ? -3 : 3; g.fillRect(X + hx, yy - 5 + (d.fly ? 0 : Math.round(Math.max(0, Math.sin(T2 * 3 + d.peck)) * 2)), 2, 2); g.fillStyle = '#9ad0a0'; g.fillRect(X + hx, yy - 3, 1, 1); if (d.fly) { g.fillStyle = '#b8b8c8'; g.fillRect(X - 5, yy - (fl ? 6 : 3), 4, 1); g.fillRect(X + 2, yy - (fl ? 6 : 3), 4, 1); } } });
    const scare = () => DOVES.forEach(d => { if (!d.fly) { d.fly = 1; const a = rnd(0, 6.28); d.vx = Math.cos(a) * 80; d.vy = Math.sin(a) * 30; } });
    // peces (koi) en estanques
    const KOI = (S.koi || []).flatMap(([x, y, rx, ry, n]) => Array.from({ length: n }, (_, i) => ({ x, y, rx, ry, a: rnd(0, 6.28), s: rnd(.15, .35) * (i % 2 ? 1 : -1), r: rnd(.3, .8), c: [['#ff7a2a', '#fff4e0'], ['#f4f0e8', '#e83a2a'], ['#ffb02a', '#ffffff'], ['#e83a2a', '#1a1a1a']][i % 4] })));
    // brillos del agua (los dibuja el motor del mapa con gB)
    const BK = 64; const gB = Array.from({ length: Math.ceil(TH / BK) + 8 }, () => []); { const rg = sr(5); const n = Math.min(4000, N / 160 | 0); for (let i = 0; i < n * 4; i++) { const x = rg() * TW | 0, y = rg() * TH | 0; if (WM[y * TW + x]) gB[clamp(Math.floor(y / BK), 0, gB.length - 1)].push([x, y, rg() * 6.28, 9]); } }
    // minimapa
    const mm = document.createElement('canvas'); mm.width = Math.ceil(TW / 8); mm.height = Math.ceil(TH / 8); const mg = mm.getContext('2d'); mg.imageSmoothingEnabled = true; mg.drawImage(ground, 0, 0, mm.width, mm.height); (S.miniBlocks || []).forEach(([x0, y0, x1, y1, c]) => { mg.fillStyle = c || '#3a4258'; mg.fillRect(x0 / 8, y0 / 8, (x1 - x0) / 8, (y1 - y0) / 8); });
    O.forEach(q => { if (q.flip) { const s0 = q.spr; const c2 = document.createElement('canvas'); c2.width = s0.w; c2.height = s0.h; const g2 = c2.getContext('2d'); g2.translate(s0.w, 0); g2.scale(-1, 1); g2.drawImage(s0.cv, 0, 0); q.spr = Object.assign({}, s0, { cv: c2 }); } });
    O.sort((a, b) => a.y - b.y); const buckets = Array.from({ length: Math.ceil(TH / BK) + 8 }, () => []); O.forEach(q => buckets[clamp(Math.floor(q.y / BK), 0, buckets.length - 1)].push(q)); let maxH = 0; O.forEach(q => maxH = Math.max(maxH, q.spr.h));
    const blocked = (x, y) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= TW || y >= TH) return true; if (BL[y * TW + x]) return true; for (const a of AC2) if (Math.abs(a.x - x) < 9 && Math.abs(a.y - y) < 5) return true; return false; };
    const smoke = [], sparks = []; const ANI = O.filter(q => q.frames);
    const fallCol = { sakura: ['#ffc8dc', '#ffffff'], snow: ['#ffffff', '#eef4ff'], momiji: ['#e85030', '#f08a30'], ember: ['#ffb040', '#ff7030'], dust: ['rgba(255,240,200,.7)'] };
    const scene = { id: S.id, zoom: S.zoom || 360, name: S.name, kanji: S.kanji, sub: S.sub, w: TW, h: TH, ground, mini: mm, miniK: 8, buckets, BK, maxH, blocked, gB, light: S.light || 'rgba(255,220,160,.12)', lift: S.lift,
      start: S.start, exitTo: S.exitTo || S.start, leafCol: S.leafCol || { sakura: ['#ffd0e0', '#f8a8c8', '#ffffff'], momiji: ['#e85030', '#f08a30'], broad: ['#7ab84e'], willow: ['#9ad060'], cedar: ['#5a8a4a'] }, marks: S.marks || [],
      regionAt: S.regionAt || (() => ({ name: S.name })), T, O, AC: AC2,
      actors: () => AC2.concat(DOVES.filter(d => !d.gone).map(doveAct), S.actors ? S.actors() : []),
      get triggers() { const tr = (S.exits || [{ x: S.exitTo.x, y: S.exitTo.y - 14, r: 26 }]).map(e => Object.assign({ exit: 1 }, e));
        (S.doors || []).forEach(d => { if (!d.if || d.if()) tr.push(Object.assign({ label: 'Entrar' }, d)); });
        AC2.forEach(a => tr.push({ x: a.x, y: a.y, r: 14, talk: (say, hero) => talkTo(a, say, hero), label: 'Hablar' }));
        (S.acts || []).forEach(q => { if (!q.if || q.if()) tr.push({ x: q.x, y: q.y, r: q.r || 26, label: q.label, talk: (say, hero) => q.talk(say, hero, scene) }); }); return tr; },
      update(dt, T2, hero, PT) { AC2.forEach(a => KT.moverNpc(a, dt, hero));
        DOVES.forEach(d => { d.t += dt; const dh = Math.hypot(hero.x - d.x, hero.y - d.y); if (!d.fly && dh < 46) { d.fly = 1; const a = Math.atan2(d.y - hero.y, d.x - hero.x) + rnd(-.5, .5); d.vx = Math.cos(a) * rnd(60, 90); d.vy = Math.sin(a) * 30; if (Math.random() < .4) SX.bird(); }
          if (d.fly === 1) { d.x += d.vx * dt; d.y += d.vy * dt; d.z += 70 * dt; if (d.z > 260) { d.fly = 2; d.ret = rnd(4, 8); } } else if (d.fly === 2) { d.ret -= dt; if (d.ret <= 0 && Math.hypot(hero.x - d.hx, hero.y - d.hy) > 120) { d.x = d.hx; d.y = d.hy; d.z = 160; d.fly = 3; } } else if (d.fly === 3) { d.z = Math.max(0, d.z - 90 * dt); if (!d.z) d.fly = 0; } });
        O.forEach(q => { if (q.smoke && Math.random() < dt * (q.smoke.n || 10)) smoke.push({ x: q.x + (q.smoke.dx || 0) + rnd(-q.smoke.w || -6, q.smoke.w || 6), y: q.y + q.smoke.dy, altura: q.smoke.altura, vy: -rnd(10, 18), life: rnd(2.2, 4), t: 0, c: q.smoke.c || '236,232,240', a: q.smoke.a || .5, big: q.smoke.big || 1 });
          if (q.sparks && Math.random() < dt * q.sparks.n) sparks.push({ x: q.x + q.sparks.dx + rnd(-4, 4), y: q.y + q.sparks.dy, vx: rnd(-20, 20), vy: -rnd(20, 50), life: rnd(.4, 1), c: Math.random() < .5 ? '#ffd27a' : '#ff8a3a' }); });
        for (let i = smoke.length - 1; i >= 0; i--) { const s = smoke[i]; s.t += dt; s.life -= dt; if (s.life <= 0) smoke.splice(i, 1); }
        for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 60 * dt; if (s.life <= 0) sparks.splice(i, 1); }
        ANI.forEach(q => { const f = q.frames[Math.floor(T2 * (q.fps || 6)) % q.frames.length]; q.spr = f; });
        if (S.update) S.update(dt, T2, hero, PT, scene); },
      drawUnder(g, cam, T2, W, Hh) { KOI.forEach(k => { k.a += k.s * .016; const x = k.x + Math.cos(k.a) * k.rx * k.r * .85, y = k.y + Math.sin(k.a * 1.3) * k.ry * k.r * .75; if (!WM[(y | 0) * TW + (x | 0)]) return; const sx = Math.round(x - cam.x), sy = Math.round(y - cam.y); const dir = Math.sign(-Math.sin(k.a) * k.s) || 1; const w = Math.round(Math.sin(T2 * 9 + k.r * 10)); g.globalAlpha = .85; g.fillStyle = k.c[0]; g.fillRect(sx - 3, sy, 7, 2); g.fillRect(sx - 1, sy - 1, 4, 1); g.fillStyle = k.c[1]; g.fillRect(sx + (dir > 0 ? 1 : -2), sy, 2, 1); g.fillStyle = k.c[0]; g.fillRect(sx - dir * 5, sy + w, 2, 2); g.globalAlpha = 1; });
        if (S.under) S.under(g, cam, T2, W, Hh, scene); },
      drawOver(g, cam, T2, W, Hh, wind, Vx, Vy, z, px, py) { for (const s of smoke) { const k = s.t / (s.t + s.life); const x = s.x + Math.sin(s.t * 1.4 + s.x) * 4 + s.t * wind * 6, y = s.y + s.vy * s.t; g.fillStyle = `rgba(${s.c},${(1 - k) * s.a})`; const r2 = Math.round((1 + k * 4) * s.big); if (!s.altura) g.fillRect(Math.round(x - cam.x - r2 / 2), Math.round(y - cam.y), r2, r2);
          else {
            // El humo de la forja sube en vertical desde la cumbrera, incluso de perfil.
            g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
            const dx = s.x - cam.x, dy = s.y - cam.y;
            g.fillRect(Math.round(Vx(dx, dy) + x - s.x - r2 / 2), Math.round(Vy(dx, dy) - z * s.altura + s.vy * s.t), r2, r2);
            g.restore();
          }
        }
        for (const s of sparks) { g.fillStyle = s.c; g.fillRect(Math.round(s.x - cam.x), Math.round(s.y - cam.y), 1, 1); }
        if (S.strings) {
          g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
          S.strings.forEach(st => drawString(g, cam, T2, wind, st, W, Hh, Vx, Vy, z, px, py));
          g.restore();
        }
        if (S.over) S.over(g, cam, T2, W, Hh, wind, scene); },
      extraLeaves(PT, cam, W, Hh, dt, wind) { const f = S.fall; if (!f) return; const rate = S.fallRate || 5; if (Math.random() < dt * rate) { const cols = fallCol[f]; PT.push({ leaf: 1, x: cam.x + rnd(-40, W), y: cam.y - 4, gy: cam.y + rnd(Hh * .3, Hh), vx: 0, vy: f === 'snow' ? rnd(14, 24) : rnd(10, 18), ph: rnd(0, 6), life: 16, c: cols[Math.floor(Math.random() * cols.length)], s: f === 'snow' && Math.random() < .3 ? 2 : f === 'momiji' ? 2 : 1 }); } },
      onEnter() { SX.enter(); if (S.onEnter) S.onEnter(scene); }, scare
    };
    // cuerdas con farolitos (chōchin) que cuelgan sobre la calle y se mecen
    // Cada chōchin comparte la misma textura de papel y halo en las cuatro vistas.
    const faroles = new Map();
    const farol = color => {
      if (faroles.has(color)) return faroles.get(color);
      const cv=document.createElement('canvas'); cv.width=cv.height=46;
      const c=cv.getContext('2d'), halo=c.createRadialGradient(23,23,0,23,23,23);
      halo.addColorStop(0,'#ff8c21cf'); halo.addColorStop(.37,'#ff6a2249'); halo.addColorStop(1,'#ff440000');
      c.fillStyle=halo; c.fillRect(0,0,46,46);
      c.fillStyle='#321732'; c.fillRect(20,16,6,14); c.fillRect(18,19,10,8);
      c.fillStyle=color; c.fillRect(20,18,6,10); c.fillRect(19,19,8,8);
      c.fillStyle=color==='#e8402e' ? '#ff9834' : '#fff7ae'; c.fillRect(20,19,5,7);
      c.fillStyle='#fff3ae'; c.fillRect(21,20,2,5);
      c.fillStyle='#90272f88'; for (let j=20;j<27;j+=3) c.fillRect(19,j,8,1);
      c.fillStyle='#fea42d'; c.fillRect(22,30,2,3);
      faroles.set(color,cv);
      return cv;
    };
    const drawString = (g, cam, T2, wind, st, W, Hh, Vx, Vy, z, px, py) => { const [x0, y0, x1, y1, h = 68, n = 7, cols] = st; if (Math.max(x0, x1) < cam.x - 20 || Math.min(x0, x1) > cam.x + W + 20 || Math.min(y0, y1) - h - 30 > cam.y + Hh || Math.max(y0, y1) + h + 30 < cam.y) return;
      const sag = 14 + Math.sin(T2 * 1.3 + x0) * 1.5; const ax = Vx(x0 - cam.x, y0 - cam.y), ay = Vy(x0 - cam.x, y0 - cam.y);
      const bx = Vx(x1 - cam.x, y1 - cam.y), by = Vy(x1 - cam.x, y1 - cam.y);
      const pt = t => [ax + (bx - ax) * t, ay + (by - ay) * t - (h - Math.sin(t * Math.PI) * sag) * z];
      const distancia = (x,y) => Math.max(Math.abs(x-px)-25, Math.abs(y-py+34)-33);
      const nudos = Math.ceil(Math.max(Math.abs(bx-ax), Math.abs(by-ay))+sag*4);
      g.fillStyle='#32182d';
      for (let i=0;i<=nudos;i++) {
        const [x,y]=pt(i/nudos);
        if (distancia(x,y)>1) g.fillRect(Math.round(x),Math.round(y),1,1);
      }
      for (let k = 1; k < n; k++) { const t = k / n; const [x, y] = pt(t); const sw = Math.round(Math.sin(T2 * 2 + k + x0 * .1) * (wind * .8)); const X = Math.round(x + sw), Y = Math.round(y); const c = (cols || ['#e8402e', '#f6e8c8'])[k % (cols || [0, 0]).length];
        g.globalAlpha=clamp(.05+distancia(X,Y+6)*.06,.05,1);
        g.drawImage(farol(c),X-23,Y-16);
        g.globalAlpha=1;
      }
    };
    return scene;
  };

  // ------------------------------------------------------------------ acciones de templo compartidas
  const ACTS = K.rpgMapa.acts = {
    pray: async (say, txt) => { SND.coin(); setTimeout(() => SND.rin(), 500); SND.clap(1.2); SND.clap(1.5); await say('', 'Kaito echa una moneda de cinco yenes, hace sonar la campana y junta las manos dos veces.'); await say('', txt || 'Por un momento, el viento trae un murmullo de palabras antiguas.'); },
    omikuji: async (say) => { SND.shake(); const F = [['大吉', 'Gran fortuna', 'Hoy tus palabras abrirán puertas cerradas.'], ['吉', 'Buena fortuna', 'Un amigo te necesitará pronto. Escucha bien.'], ['中吉', 'Fortuna mediana', 'El camino es largo, pero ya diste el primer paso.'], ['小吉', 'Pequeña fortuna', 'Lo pequeño también brilla si lo cuidas.'], ['末吉', 'Fortuna por llegar', 'Paciencia: la marea siempre vuelve.'], ['凶', 'Mala suerte', 'No pasa nada: átala a la cuerda del templo y el viento se la lleva.']]; const f = F[Math.floor(Math.random() * F.length)];
      await say('', 'Kaito sacude la caja de madera. ¡Clac, clac! Sale un palito con un número.'); await say(f[0] + ' · ' + f[1], f[2]); if (f[0] === '凶') await say('', 'Kaito dobla el papel y lo ata a la cuerda junto a cientos de otros papelitos blancos.'); },
    purify: async (say) => { SND.water(); await say('', 'Kaito se lava la mano izquierda, luego la derecha, y se enjuaga la boca. El agua está helada.'); },
    bell: async (say, txt) => { SND.bell(); await say('', txt || '¡GOOONG! El sonido de la campana rueda sobre los techos.'); },
    drum: async (say, txt) => { SND.drum(1); setTimeout(() => SND.drum(1.1), 260); setTimeout(() => SND.drum(.9), 700); await say('', txt || '¡DON, DON, DOOON! El tambor retumba en el pecho.'); },
    incense: async (say) => { await say('', 'Kaito abanica el humo del incienso hacia su cabeza. Dicen que así se aclaran las ideas.'); }
  };

  // Atlas de doce fotogramas. La fachada lleva su propio fuego, así la llama
  // sigue el plano de la fragua al girar y desaparece al mirar la pared trasera.
  const fuegoFragua = () => {
    const atlas = document.createElement('canvas'), w = 128, h = 83, n = 12;
    atlas.width = w * n; atlas.height = h;
    const g = atlas.getContext('2d');
    if (!g) return null;
    const shapes = [[-12, 21, 7, 2], [12, 24, 7, 4], [4, 32, 8, 1], [-4, 40, 9, 0]];
    const palette = ['#ce3327', '#ff7921', '#ffca47', '#fff6bc'];
    for (let i = 0; i < n; i++) {
      const t = 2 * Math.PI * i / n, x = i * w + 64, y = 53;
      const glow = g.createRadialGradient(x, y - 6, 3, x, y - 6, 50 + 5 * Math.sin(t));
      glow.addColorStop(0, '#ffb337cc'); glow.addColorStop(.56, '#ff612755'); glow.addColorStop(1, '#ff441500');
      g.fillStyle = glow; g.fillRect(x - 64, 0, w, h);
      // Cada lengua nace de las brasas y desplaza su punta a un ritmo propio.
      palette.forEach((color, band) => {
        g.fillStyle = color;
        for (const [dx, size, rad, phase] of shapes) {
          const a = t + phase, height = Math.round(size + 4 * Math.sin(a) + 2 * Math.sin(2 * a));
          const limit = height * (1 - band * .22);
          for (let j = 0; j < limit; j++) {
            const f = j / height, r = Math.round((rad - band * 1.5) * (1 - j / limit) ** .68);
            const bend = Math.round(6 * f * Math.sin(a - f * 5) + 2 * Math.sin(a + f * 2));
            g.fillRect(x + dx + bend - r, y - j, 2 * r + 1, 1);
          }
        }
      });
      for (let j = 0; j < 6; j++) {
        const age = (i + j * 5) % n;
        g.fillStyle = age < 6 ? '#ffed88' : '#f77530';
        g.fillRect(x - 22 + 9 * j + Math.round(Math.sin(t + j) * 3), y - age * 3 - 8, 1, 2);
      }
      // Ribete de luz en el hierro y el ladrillo refractario.
      g.fillStyle = i < 6 ? '#ffcd73' : '#f59550';
      g.fillRect(x - 34, y - 29, 1, 24);
      g.fillRect(x + 33, y - 24, 1, 21);
      for (let j = -20; j <= 18; j += 7) g.fillRect(x + j, y + 7, 5, 1);
    }
    return (ctx, x, y, time) => ctx.drawImage(atlas, Math.floor(time * 12) % n * w, 0, w, h, x + 51, y + 97, w, h);
  };
  // ------------------------------------------------------------------ arte propio de pueblos (casas de paja, forja, molino, puestos…)
  K.rpgMapa.kit2 = (E) => { if (K.rpgMapa._kit2) return K.rpgMapa._kit2; const { H, mkSpr, ramp } = E; const { HX, mix, clamp, hash, sr, inPoly } = H; const KT = K.rpgMapa.kit(E); const { bigRoof, brackets, TILE, RED, DRED, WOOD, DK, GOLD, WALL, STONE, PAPER, BRZ } = KT;
    const THATCH = ramp('#c8a060'), THD = ramp('#8a6a3a'), PLAST = ramp('#e8dcc0'), EARTH = ramp('#b89a74');
    const thatchRoof = (p, cx, y, w, h, R = THATCH) => { // tejado de paja kayabuki: grueso, redondeado, con cumbrera de madera
      const pts = [[cx - w / 2, y + h], [cx - w / 2 + h * .25, y + h * .35], [cx - w * .16, y], [cx + w * .16, y], [cx + w / 2 - h * .25, y + h * .35], [cx + w / 2, y + h]];
      for (let j = Math.floor(y); j <= y + h + 3; j++) for (let i = Math.floor(cx - w / 2 - 2); i <= cx + w / 2 + 2; i++) { if (!inPoly(pts, i + .5, j + .5)) continue; const k = (j - y) / h; const st = hash(i >> 1, j >> 2) > .55; let c = R[k < .2 ? 4 : k < .6 ? (st ? 3 : 2) : (st ? 2 : 1)]; if ((j - Math.floor(y)) % 5 === 0 && hash(i, j) > .4) c = R[1]; if (i < cx - w * .3 && k > .3) c = R[Math.max(0, (st ? 2 : 1) - 1)]; if (j > y + h - 3) c = R[0]; p.set(i, j, c); }
      p.rr(cx - w * .18, y - 6, w * .36, 8, 2, WOOD); for (let x = cx - w * .16; x < cx + w * .16; x += 10) { p.rr(x, y - 9, 4, 12, 1, WOOD); } return pts; };
    const A = {
      // casa de campo con techo de paja (minka)
      minka(seed, o = {}) { const w = 200, h = 170, r = sr(seed + 5); return mkSpr(w, h, (p) => { const cx = w / 2;
        p.rr(16, 88, w - 32, h - 92, 0, PLAST); for (let x = 16; x < w - 16; x += 36) p.rr(x, 88, 6, h - 92, 0, WOOD); p.rr(16, 88, w - 32, 6, 0, WOOD[1], { flat: 1 }); p.rr(16, h - 20, w - 32, 14, 0, WOOD[1], { flat: 1 });
        // engawa (veranda) y puertas de papel
        p.rr(10, h - 14, w - 20, 10, 0, WOOD); for (let x = 12; x < w - 12; x += 5) p.line(x, h - 13, x, h - 6, WOOD[2]);
        for (let k=0;k<4;k++) {
          const x0=24+k*38;
          if (k===1) {
            p.rr(x0,100,34,50,0,DK[1],{flat:1});
            for (let j=0;j<4;j++) {
              p.rr(x0+2,129+j*5,30,4,0,WOOD[j],{flat:1});
              p.line(x0+2,129+j*5,x0+30,129+j*5,j===3 ? GOLD[3] : WOOD[2]);
            }
            continue;
          }
          for (let j=0;j<5;j++) for (let i=0;i<4;i++) {
            const xx=x0+i*8, yy=101+j*9;
            const luz = clamp(1.1-Math.hypot(k*4+i-(seed%2 ? 11 : 3),j-2.8)*.16,0,1);
            const papel = mix([152,95,74],[255,236,135],clamp(.46+luz-j*.02,.22,1));
            const c = mix(papel,[75,39,63],j===0 ? .49 : j===4 ? .31 : .07);
            p.rr(xx,yy,8,9,0,WOOD[0],{flat:1}); p.rr(xx+1,yy,7,8,0,c,{flat:1});
            p.line(xx+1,yy,xx+7,yy,mix(c,WOOD[1],.29));
          }
          p.rr(x0-2,145,37,6,0,WOOD); p.line(x0,145,x0+34,145,GOLD[3]);
        }
        // Rastreles a la sombra del alero y un pequeño macetero de barro.
        for (let x=20;x<181;x+=11) {
          p.rr(x,94,6,7,0,DK[1],{flat:1}); p.rr(x,97,5,3,0,WOOD);
        }
        const maceta = seed%2 ? 152 : 36;
        p.rr(maceta-6,148,13,11,3,ramp('#9b4833')); p.rr(maceta-8,146,17,4,1,ramp('#bd6539'));
        for (let j=0;j<9;j++) {
          const x = maceta+Math.sin(j*2)*11, y = 136+r()*9;
          p.line(maceta,146,x,y,HX('#24594b'),3); p.line(maceta,144,x,y-2,HX('#829838'),2);
          if (j%2) p.ell(x,y-2,2.8,2.3,ramp(seed%3 ? '#ed4963' : '#f9cb47'));
        }
        if (o.noren) { const NR = ramp(o.noren); for (let i = 0; i < 3; i++) p.rr(64 + i * 11, 98, 10, 22, 0, NR); p.ell(80, 108, 4, 4, [240, 236, 226], { flat: 1 }); }
        thatchRoof(p, cx, 8, w + 6, 86);
        // humo por la ventanita del techo y faroles
        p.rr(cx - 14, 30, 28, 12, 0, WOOD[1], { flat: 1 }); for (let x = cx - 12; x < cx + 12; x += 4) p.line(x, 31, x, 40, WOOD[3]);
        if (o.lamp) { p.line(26, 94, 26, 100, DK[1]); p.rr(21, 100, 10, 14, 3, ramp('#e8402e')); p.rr(21, 100, 10, 2, 0, DK[1], { flat: 1 }); }
        // calabazas o caquis secándose
        if (o.kaki) for (let k = 0; k < 4; k++) { const x = w - 48 + k * 7; p.line(x, 92, x, 112, HX('#c8b080')); for (let j = 0; j < 4; j++) p.ell(x, 98 + j * 5, 2.5, 2.5, ramp('#f08a2a')); } }, { k: .6 }); },
      // forja del herrero (la del padre de Kaito)
      forja() { const w = 230, h = 180; return mkSpr(w, h, (p) => { const cx = w / 2; p.rr(14, 74, w - 28, h - 78, 0, EARTH); for (let y = 80; y < h - 4; y += 7) for (let x = 14; x < w - 14; x++) if (hash(x >> 3, y) > .6) p.set(x, y, EARTH[1]);
        p.rr(14, 74, w - 28, 6, 0, WOOD[1], { flat: 1 }); [14, 76, 150, w - 22].forEach(x => p.rr(x, 74, 8, h - 78, 0, WOOD));
        // boca de la fragua, brasas
        p.rr(cx - 34, 96, 68, h - 100, 0, DK[0], { flat: 1 }); p.rr(cx - 30, h - 36, 60, 30, 4, ramp('#5a4a4a')); p.ell(cx, h - 30, 22, 7, ramp('#ff7a2a')); p.ell(cx, h - 31, 14, 4, ramp('#ffd27a')); for (let k = 0; k < 14; k++) p.set(cx - 18 + k * 3, h - 32 + (k % 3), [255, 240, 180]);
        // herramientas colgadas
        [[cx + 46, 100], [cx + 58, 102], [cx + 70, 98]].forEach(([x, y], i) => { p.line(x, y, x, y + 26, DK[2]); if (i === 0) p.rr(x - 4, y + 22, 9, 6, 1, ramp('#6a6a72')); if (i === 1) p.ell(x, y + 26, 4, 3, ramp('#6a6a72')); if (i === 2) p.line(x - 3, y + 26, x + 3, y + 22, ramp('#8a8a92')[3], 2); });
        // espadas en un soporte
        for (let k = 0; k < 3; k++) { const x = 40 + k * 10; p.line(x, 96, x + 2, 140, HX('#d8dce8'), 2); p.rr(x - 2, 134, 7, 4, 1, GOLD); p.rr(x, 138, 3, 10, 0, DK[2], { flat: 1 }); }
        thatchRoof(p, cx, 6, w + 4, 72, ramp('#a88a5a'));
        // chimenea de piedra
        p.rr(w - 64, -0 + 4, 24, 46, 2, STONE); p.rr(w - 66, 2, 28, 6, 1, STONE); p.rr(w - 60, 2, 16, 3, 0, DK[0], { flat: 1 });
        // cartel 鍛冶
        p.rr(cx - 26, 78, 52, 16, 1, WOOD); p.rr(cx - 23, 81, 46, 10, 0, mix(WOOD[3], GOLD[3], .3), { flat: 1 }); [[cx - 14, 0], [cx + 6, 1]].forEach(([x]) => { p.rr(x, 82, 8, 8, 0, DK[0], { flat: 1 }); p.rr(x + 2, 84, 4, 4, 0, mix(WOOD[3], GOLD[3], .3), { flat: 1 }); }); }, { k: .6 }); },
      yunque() { return mkSpr(34, 26, (p) => { p.rr(10, 14, 14, 10, 1, ramp('#6a4a3a')); p.poly([[2, 6], [30, 6], [30, 12], [22, 14], [12, 14], [4, 11]], ramp('#5a5a66')); p.line(4, 6, 29, 6, HX('#b8bcc8')); }, { k: .6 }); },
      // molino de agua: cuerpo fijo + rueda con 4 cuadros
      molino() { const w = 140, h = 150; return mkSpr(w, h, (p) => { p.rr(30, 60, 100, 86, 0, PLAST); for (let x = 30; x < 130; x += 25) p.rr(x, 60, 5, 86, 0, WOOD); p.rr(56, 96, 28, 50, 0, DK[1], { flat: 1 });
        for (const x of [36,88,108]) {
          p.rr(x,86,18,26,0,WOOD[0],{flat:1});
          for (let i=0;i<3;i++) for (let j=0;j<3;j++)
            p.rr(x+2+i*5,88+j*7,4,6,0,[GOLD[2],GOLD[4],GOLD[3]][j],{flat:1});
        }
        for (let x=32;x<128;x+=6) p.rr(x,119,5,27,0,WOOD);
        p.rr(26,72,106,7,0,WOOD);
        p.rr(56,96,28,50,0,DK[1],{flat:1});
        for (let i=0;i<3;i++) p.rr(57+i*9,95,8,22,0,ramp('#8d2a36'));
        p.ell(70,105,5,5,PAPER,{flat:1}); p.ell(72,104,3,3,RED[1],{flat:1});
        thatchRoof(p, 80, 6, 120, 62); }, { k: .6 }); },
      rueda(ph) { const S2 = 76; return mkSpr(S2, S2, (p) => { const c = S2 / 2, R2 = 34, W2 = ramp('#7a5434'); for (let a = 0; a < 6.28; a += .02) { p.set(c + Math.cos(a) * R2, c + Math.sin(a) * R2, W2[2]); p.set(c + Math.cos(a) * (R2 - 1), c + Math.sin(a) * (R2 - 1), W2[3]); p.set(c + Math.cos(a) * (R2 - 6), c + Math.sin(a) * (R2 - 6), W2[1]); }
        for (let k = 0; k < 12; k++) { const a = ph + k * Math.PI / 6; p.line(c, c, c + Math.cos(a) * (R2 - 1), c + Math.sin(a) * (R2 - 1), W2[2]); const bx = c + Math.cos(a) * R2, by = c + Math.sin(a) * R2; p.rr(bx - 3, by - 3, 6, 6, 1, W2); }
        p.ell(c, c, 6, 6, ramp('#4a3a30')); }, { k: .6, ay: 74 }); },
      // puesto de festival (yatai) con toldo de color y productos
      yatai(seed, col, goods) { const w = 110, h = 110; const R = ramp(col || '#d8402e'), r = sr(seed + 3); return mkSpr(w, h, (p) => { p.rr(10, 62, 90, 40, 2, WOOD); p.rr(10, 62, 90, 6, 0, WOOD[3], { flat: 1 }); [12, 92].forEach(x => p.rr(x, 18, 6, 84, 1, WOOD));
        // Tela cosida encima del armazón, con luz en los pliegues y flecos.
        const lienzo = [251,218,148], tinta=[58,27,53], plano={flat:1};
        for (let k=0;k<10;k++) {
          const x=5+k*10, base=k%2 ? R[3] : lienzo;
          for (let i=0;i<10;i++) {
            const sombra=[.45,.25,.11,.04,0,0,.04,.12,.24,.28][i];
            for (let j=0;j<22;j++) p.set(x+i,12+j,mix(base,tinta,sombra+j*.008));
            p.set(x+i,13,mix(base,[255,243,148],.49));
            p.set(x+i,29,tinta);
          }
          p.ell(x+5,33,5,4,R[1],plano); p.ell(x+5,32,4,3,base,plano);
          p.line(x+3,34,x+7,34,lienzo);
        }
        // Tres cortinas con un emblema de flor, abanico o luna.
        for (let j=0;j<3;j++) {
          const x=29+j*18;
          p.rr(x,37,17,15,1,R[1],plano); p.line(x+1,50,x+15,50,lienzo);
          const u=x+8;
          if (seed%3===0) {
            for (let a=0;a<5;a++) p.ell(u+Math.sin(a*1.257)*3,44-Math.cos(a*1.257)*3,2,2,lienzo,plano);
            p.ell(u,44,1.7,1.7,R[3],plano);
          } else if (seed%3===1) {
            for (let i=-2;i<=2;i++) p.line(u,48,u+i*2,40+Math.abs(i),lienzo);
          } else {
            p.ell(u,44,5,5,lienzo,plano); p.ell(u+2,42,3.5,3.5,R[1],plano);
          }
        }
        // Listones y dos riostras en el frontal del puesto.
        for (let x=13;x<97;x+=7) {
          p.rr(x,69,6,31,0,WOOD[1+(r()>.4 ? 1 : 0)],plano); p.line(x,70,x,97,WOOD[3]);
        }
        for (const x of [13,92]) {
          p.line(x,93,x+(x<20 ? 24 : -24),70,WOOD[0],4);
          p.line(x,91,x+(x<20 ? 24 : -24),68,WOOD[3],2);
        }
        p.rr(10,96,90,6,0,DK[1],plano); p.line(11,95,99,95,GOLD[2],2);
        // Paño del mostrador. Las olas se solapan de abajo arriba.
        p.rr(32,69,46,24,1,R[0],plano);
        for (let j=0;j<2;j++) for (let i=0;i<3-j;i++) {
          const x=41+i*14+j*7, y=89-j*6;
          for (let d=6;d>0;d-=2) {
            p.ell(x,y,d,d,lienzo,plano);
            p.ell(x,y,d-1,d-1,R[1],plano);
          }
        }
        p.rr(32,90,46,4,0,R[0],plano); p.line(32,92,77,92,lienzo);
        p.rr(7,65,96,4,1,WOOD); p.line(8,65,101,65,lienzo);
        // Cuatro piezas de cerámica, papel o pastelería por puesto.
        const blanco=[255,244,207], rojo=[209,50,47];
        for (let k=0;k<4;k++) {
          const x=25+k*20, M=ramp(['#ffdeac','#e0503a','#ffc447','#56add0'][k]);
          p.ell(x,64,9,1,tinta,plano);
          if (goods==='masks') {
            for (const d of [-1,1]) {
              p.poly([[x+d*7,57],[x+d*7,48],[x+d,54]],M);
              p.line(x+d*6,51,x+d*5,54,rojo,2);
            }
            p.ell(x,58,7,6,M);
            for (const d of [-1,1]) {
              p.line(x+d*5,56,x+d*2,57,tinta,2);
              p.line(x+d*5,59,x+d*3,60,rojo);
            }
            p.ell(x,61,1,1,tinta,plano); p.line(x,53,x,55,rojo);
          } else if (goods==='goldfish') {
            p.ell(x,58,8,6,ramp('#64bad6'));
            p.ell(x,53,7,2,ramp('#d3f9ec'));
            p.ell(x,53,5,1,HX('#5394bc'),plano);
            const d=k%2?1:-1;
            p.poly([[x+d,58],[x+d*5,56],[x+d*5,61]],ramp('#f66329'));
            p.ell(x-d,58,3,2,ramp('#ff7426')); p.set(x-2*d,58,tinta);
            p.line(x-6,56,x-6,58,blanco); p.set(x-4,55,blanco);
          } else if (goods==='fish') {
            const masa=ramp('#ec923a');
            p.poly([[x+2,59],[x+9,54],[x+8,63]],masa);
            p.ell(x-2,59,6,5,masa); p.ell(x-5,58,1,1,tinta,plano);
            for (let j=-1;j<3;j+=2) p.line(x+j-1,57,x+j+1,60,WOOD[1]);
          } else if (goods==='fans') {
            p.poly([[x,64],[x-9,55],[x-5,52],[x,51],[x+5,52],[x+9,55]],M);
            for (let j=-2;j<=2;j++) p.line(x,64,x+j*3,54+Math.abs(j),lienzo);
            p.ell(x,62,2,2,GOLD);
          } else if (goods==='ningyo') {
            p.rr(x-5,55,11,9,3,M); p.line(x-4,61,x+4,61,lienzo,2);
            p.ell(x,53,6,6,tinta,plano); p.ell(x,54,4,4,ramp('#ffce9b'));
            p.line(x-4,51,x+3,51,tinta,2); p.ell(x+4,50,2,2,M);
            p.set(x-2,54,tinta); p.set(x+2,54,tinta);
          } else if (goods==='senbei') {
            p.ell(x,58,7,6,ramp('#d78d39'));
            p.rr(x-4,59,9,5,0,ramp('#383943'));
          } else {
            p.line(x-3,64,x+3,49,WOOD[2],2);
            ['#ff8597','#ffecd2','#8fc454'].forEach((c,j)=>p.ell(x+2-j*2,51+j*5,4,3,ramp(c)));
          }
        }
        // farolitos a los lados
        [8, 102].forEach(x => { p.ell(x, 48, 4, 6, ramp('#ff8a3a')); p.set(x - 1, 46, [255, 240, 200]); }); }, { k: .6 }); },
      // cuerda de farolitos: poste
      poste() { return mkSpr(10, 84, (p) => { p.rr(3, 6, 4, 78, 1, WOOD); p.rr(1, 2, 8, 5, 1, WOOD); }, { k: .6 }); },
      // parcela de verduras
      huerto(w = 90, h = 50) { return mkSpr(w, h, (p) => { for (let y = 4; y < h - 2; y += 8) { p.rr(2, y, w - 4, 6, 3, ramp('#7a5a3a')); for (let x = 6; x < w - 6; x += 7) { p.ell(x, y + 1, 3, 3, ramp(y % 16 ? '#6ab84a' : '#3e8a3a')); if (y % 24 === 4) p.ell(x + 1, y + 3, 2, 2, ramp('#f6f0e0')); } } }, { k: .6, ay: h - 2 }); },
      // pozo de agua con polea, cubo
      kakashi() { return mkSpr(40, 64, (p) => { p.rr(18, 20, 4, 44, 1, WOOD); p.rr(4, 26, 32, 4, 1, WOOD); p.rr(10, 28, 20, 18, 3, ramp('#4a7ac8')); p.ell(20, 16, 8, 8, ramp('#f0e6cc')); p.set(17, 15, [30, 20, 30]); p.set(22, 15, [30, 20, 30]); p.line(17, 19, 23, 19, [60, 40, 40]); p.poly([[6, 12], [34, 12], [20, 2]], ramp('#c8a060')); }, { k: .6 }); },
      lena() { return mkSpr(60, 34, (p) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 6 - j; i++) { const x = 6 + i * 9 + j * 4.5, y = 28 - j * 8; p.ell(x, y, 4.5, 4, ramp('#a8784a')); p.ell(x, y, 2, 2, ramp('#d8b07a')); } }, { k: .6 }); },
      // gran farol rojo (chōchin) de la puerta del Trueno
      kaminarimon() { const w = 320, h = 270, cx = 160; return mkSpr(w, h, (p) => { p.rr(14, h - 14, w - 28, 12, 0, STONE);
        // 4 pilares y nichos con Raijin y Fujin
        [26, 92, 216, 282].forEach(x => p.rr(x, 92, 12, h - 106, 1, RED)); [[30, 'fujin'], [226, 'raijin']].forEach(([x0, who]) => { p.rr(x0 + 8, 108, 58, h - 126, 0, DK[1], { flat: 1 }); for (let y = 110; y < h - 18; y += 5) p.line(x0 + 8, y, x0 + 65, y, mix(DK[2], WOOD[1], .5));
          const X = x0 + 37, C = ramp(who === 'raijin' ? '#e04a3a' : '#4aa86a'); p.ell(X, 140, 12, 12, C); p.rr(X - 15, 152, 30, 46, 8, C); p.rr(X - 17, 168, 34, 8, 2, ramp('#2a2230')); p.ell(X - 4, 138, 3, 3, [255, 255, 240], { flat: 1 }); p.ell(X + 4, 138, 3, 3, [255, 255, 240], { flat: 1 }); p.set(X - 4, 138, [20, 10, 20]); p.set(X + 4, 138, [20, 10, 20]); p.line(X - 6, 146, X + 6, 146, [255, 240, 220]); p.poly([[X - 10, 130], [X - 14, 120], [X - 6, 128]], ramp('#f0e6c0')); p.poly([[X + 10, 130], [X + 14, 120], [X + 6, 128]], ramp('#f0e6c0'));
          if (who === 'raijin') { for (let k = 0; k < 8; k++) { const a = -Math.PI * .9 + k * .26; p.ell(X + Math.cos(a) * 26, 124 + Math.sin(a) * 18, 4.5, 4.5, ramp('#d8a040')); p.ell(X + Math.cos(a) * 26, 124 + Math.sin(a) * 18, 1.6, 1.6, DK, { flat: 1 }); } } else { p.cap(X - 22, 120, X + 22, 116, 7, ramp('#9ad0c0')); p.cap(X - 26, 128, X - 20, 112, 4, ramp('#b8e8d8')); } });
        p.rr(16, 84, w - 32, 10, 0, RED[2], { flat: 1 }); brackets(p, 18, w - 18, 76); bigRoof(p, cx, 10, w + 8, 66, TILE, { ridge: TILE[1], sori: 16, top: .28 });
        // gran farol rojo con 雷門
        const LR = ramp('#d8302a'); p.rr(cx - 8, 80, 16, 8, 0, DK); p.ell(cx, 150, 42, 62, LR); for (let y = 96; y < 206; y += 7) { const ww = 42 * Math.sqrt(Math.max(0, 1 - ((y - 150) / 62) ** 2)); p.line(cx - ww + 1, y, cx + ww - 1, y, LR[1]); }
        p.rr(cx - 36, 84, 72, 14, 2, ramp('#2a2230')); p.rr(cx - 36, 202, 72, 14, 2, ramp('#2a2230')); for (let x = cx - 32; x < cx + 32; x += 6) { p.set(x, 90, GOLD[4]); p.set(x, 208, GOLD[4]); }
        // 雷 y 門 en negro (pincel)
        const K1 = [24, 16, 22]; const B = (x, y, w, h) => p.rr(cx + x, y, w, h, 0, K1, { flat: 1 });
        // 雷 (trueno): 雨 arriba y 田 abajo
        B(-13, 106, 26, 3); B(-1, 106, 3, 18); B(-16, 112, 32, 3); B(-16, 112, 3, 12); B(13, 112, 3, 12); B(12, 122, 4, 2); [[-11, 116], [-11, 120], [5, 116], [5, 120]].forEach(([x, y]) => B(x, y, 4, 2));
        B(-11, 127, 22, 3); B(-11, 127, 3, 21); B(9, 127, 3, 21); B(-11, 136, 22, 3); B(-11, 145, 22, 3); B(-1, 127, 3, 20);
        // 門 (puerta)
        B(-17, 158, 3, 36); B(14, 158, 3, 36); B(-17, 158, 13, 3); B(4, 158, 13, 3); B(-7, 158, 3, 15); B(4, 158, 3, 15); B(-17, 165, 13, 2); B(4, 165, 13, 2); B(-17, 171, 13, 2); B(4, 171, 13, 2); B(11, 191, 6, 3);
        p.ell(cx - 26, 150, 4, 34, [255, 150, 130], { flat: 1, clip: (x, y) => (x + y) % 3 === 0 }); }, { k: .6 }); },
      // puerta del Tesoro (Hōzōmon) con las sandalias de paja gigantes
      hozomon() { const w = 300, h = 300, cx = 150; return mkSpr(w, h, (p) => { p.rr(14, h - 14, w - 28, 12, 0, STONE); [26, 96, 196, 266].forEach(x => p.rr(x, 150, 12, h - 164, 1, RED)); p.rr(110, 168, 80, h - 182, 0, DK[1], { flat: 1 });
        // waraji gigantes a los lados del paso
        [[52, 0], [222, 1]].forEach(([x0]) => { p.rr(x0, 168, 42, 104, 16, ramp('#d8c088')); for (let y = 176; y < 266; y += 6) p.line(x0 + 4, y, x0 + 38, y, HX('#b89a5a')); p.rr(x0 + 18, 168, 6, 104, 2, ramp('#c8a060')); p.cap(x0 + 6, 200, x0 + 36, 200, 2.4, ramp('#e8402e')); p.cap(x0 + 6, 240, x0 + 36, 240, 2.4, ramp('#e8402e')); });
        p.rr(16, 140, w - 32, 12, 0, RED[2], { flat: 1 }); brackets(p, 18, w - 18, 132); bigRoof(p, cx, 98, w, 38, TILE, { sori: 10, top: .4 });
        p.rr(40, 54, w - 80, 46, 0, RED); for (let x = 48; x < w - 48; x += 14) p.rr(x, 58, 3, 40, 0, RED[2], { flat: 1 }); p.rr(54, 64, w - 108, 26, 0, mix(GOLD[3], WOOD[2], .5), { flat: 1 }); for (let x = 56; x < w - 56; x += 6) p.line(x, 65, x, 88, WOOD[2]); brackets(p, 40, w - 40, 46);
        bigRoof(p, cx, 0, w + 10, 50, TILE, { ridge: TILE[1], sori: 14, top: .3 });
        // farol negro y dorado
        const KR = ramp('#2a2230'); p.ell(cx, 196, 26, 34, KR); for (let y = 168; y < 228; y += 6) { const ww = 26 * Math.sqrt(Math.max(0, 1 - ((y - 196) / 34) ** 2)); p.line(cx - ww + 1, y, cx + ww - 1, y, KR[1]); } p.rr(cx - 20, 158, 40, 8, 1, GOLD); p.rr(cx - 20, 226, 40, 8, 1, GOLD); p.ell(cx, 196, 9, 9, GOLD); p.ell(cx, 196, 5, 5, KR[2], { flat: 1 }); }, { k: .6 }); },
      // gran sala de Sensō-ji (techo enorme e inclinado)
      sensoji() { const w = 480, h = 340, cx = 240; return mkSpr(w, h, (p) => {
        for (let y = h - 40; y < h - 2; y++) for (let x = 20; x < w - 20; x++) { const row = Math.floor((y - (h - 40)) / 10), off = row % 2 ? 0 : 14; p.set(x, y, STONE[((x + off) % 28 < 1 || (y - (h - 40)) % 10 === 0) ? 1 : hash(Math.floor((x + off) / 28), row) > .5 ? 3 : 2]); }
        for (let s2 = 0; s2 < 5; s2++) p.rr(cx - 90 - s2 * 3, h - 40 + s2 * 7, 180 + s2 * 6, 7, 0, STONE, {});
        p.rr(30, h - 60, w - 60, 20, 0, WOOD); p.rr(30, h - 66, w - 60, 4, 1, RED);
        p.rr(40, 140, w - 80, h - 202, 0, RED[1], { flat: 1 }); const bays = 9, bw = (w - 80) / bays;
        for (let i = 0; i < bays; i++) { const x0 = 40 + i * bw; if (i === 4) { p.rr(x0 + 4, 148, bw - 8, h - 216, 0, DK[0], { flat: 1 }); for (let k = 0; k < 3; k++) p.rr(x0 + 8 + k * (bw - 16) / 3, 160, (bw - 20) / 3, h - 240, 0, mix(GOLD[3], DK[1], .4), { flat: 1 }); continue; } for (let y = 150; y < h - 70; y++) for (let x = Math.floor(x0 + 5); x < x0 + bw - 5; x++) p.set(x, y, (x - x0) % 8 < 1 || (y - 150) % 10 < 1 ? RED[2] : (y > h - 110 ? WOOD[2] : mix(PAPER, [255, 220, 160], .25))); }
        for (let i = 0; i <= bays; i++) { const x = 40 + i * bw - 5; p.rr(x, 130, 10, h - 192, 1, RED); p.rr(x - 1, 130, 12, 3, 0, GOLD[3], { flat: 1 }); }
        p.rr(40, 124, w - 80, 10, 0, RED[2], { flat: 1 }); brackets(p, 36, w - 36, 116);
        bigRoof(p, cx, 8, w + 30, 112, TILE, { ridge: TILE[1], sori: 26, top: .2 }); p.rr(cx - 110, 2, 220, 8, 2, TILE); p.rr(cx - 120, -0 + 0, 18, 16, 3, DK); p.rr(cx + 102, 0, 18, 16, 3, DK); p.ell(cx - 111, 4, 4, 4, GOLD); p.ell(cx + 111, 4, 4, 4, GOLD);
        // gran farol 志ん橋 colgado al frente
        const LR = ramp('#d8302a'); p.ell(cx, 196, 30, 40, LR); for (let y = 160; y < 234; y += 6) { const ww = 30 * Math.sqrt(Math.max(0, 1 - ((y - 196) / 40) ** 2)); p.line(cx - ww + 1, y, cx + ww - 1, y, LR[1]); } p.rr(cx - 24, 152, 48, 10, 2, ramp('#2a2230')); p.rr(cx - 24, 230, 48, 10, 2, ramp('#2a2230')); for (let k = 0; k < 3; k++) p.rr(cx - 8, 172 + k * 14, 16, 8, 0, [30, 20, 26], { flat: 1 });
        // caja de ofrendas
        p.rr(cx - 50, h - 86, 100, 20, 1, WOOD); for (let x = cx - 46; x < cx + 46; x += 4) p.line(x, h - 84, x, h - 78, WOOD[1]); p.rr(cx - 50, h - 72, 100, 3, 0, GOLD[3], { flat: 1 }); }, { k: .6 }); },
      // gran incensario de bronce (jōkōro)
      jokoro() { return mkSpr(110, 130, (p) => { const B = ramp('#4a6a5e'); p.rr(25, 112, 60, 16, 3, STONE); p.cap(30, 110, 34, 96, 4, B); p.cap(80, 110, 76, 96, 4, B); p.ell(55, 84, 40, 20, B); p.rr(16, 70, 78, 16, 5, B); p.ell(55, 71, 36, 6, ramp('#6a5a4a')); for (let k = 0; k < 8; k++) p.line(34 + k * 6, 70, 34 + k * 6, 62, HX('#8a5a3a')); for (let k = 0; k < 8; k++) p.set(34 + k * 6, 61, [255, 150, 70]);
        // techito
        p.rr(48, 30, 14, 34, 2, B); p.poly([[20, 32], [90, 32], [74, 18], [36, 18]], B); p.poly([[36, 18], [74, 18], [55, 4]], B); p.ell(55, 4, 4, 4, GOLD); [20, 90].forEach(x => p.ell(x, 32, 3, 3, GOLD)); }, { k: .6 }); },
      // estatua de buda de piedra pequeña (jizō) con gorro y babero rojos
      jizo(seed = 0, snow) { const r = sr(seed + 9); const S2 = ramp(['#a8a498', '#9a968c', '#b4b0a4'][seed % 3]); return mkSpr(26, 40, (p) => { p.rr(4, 32, 18, 7, 1, STONE); p.rr(6, 16, 14, 18, 6, S2); p.ell(13, 12, 6.5, 6.5, S2); p.set(11, 12, [70, 64, 60]); p.set(15, 12, [70, 64, 60]); p.line(11, 15, 15, 15, [110, 100, 96]);
        p.poly([[5, 18], [21, 18], [18, 26], [8, 26]], ramp('#d8302e')); p.rr(6, 4, 14, 6, 3, ramp('#d8302e')); if (snow) { p.rr(6, 3, 14, 3, 1, ramp('#ffffff')); p.rr(4, 31, 18, 2, 0, [250, 252, 255], { flat: 1 }); } }, { k: .6 }); },
      // molinillo de viento (kazaguruma) en 4 cuadros
      kaza(ph, col) { const R = ramp(col || '#e8402e'); return mkSpr(18, 30, (p) => { p.line(9, 12, 9, 29, HX('#6a8a4a')); for (let k = 0; k < 4; k++) { const a = ph + k * Math.PI / 2; const x1 = 9 + Math.cos(a) * 7, y1 = 9 + Math.sin(a) * 7, x2 = 9 + Math.cos(a + .9) * 6, y2 = 9 + Math.sin(a + .9) * 6; p.poly([[9, 9], [x1, y1], [x2, y2]], k % 2 ? R : ramp('#f6d24a')); } p.ell(9, 9, 1.5, 1.5, ramp('#ffffff')); }, { k: .5, outline: false }); },
      // zorro de piedra de Inari (con babero rojo y algo en la boca)
      kitsune(flip, item = 'llave') { const S2 = ramp('#b8b2a6'); return mkSpr(46, 74, (p) => { p.rr(4, 54, 38, 18, 2, STONE); p.rr(2, 50, 42, 6, 1, STONE); const X = 22; p.ell(X, 40, 10, 12, S2); p.cap(X - 6, 50, X - 18, 30, 5, S2, { r1: 2 }); p.ell(X - 18, 28, 4, 5, ramp('#f6f2ea')); p.ell(X + 2, 22, 8, 7, S2); p.poly([[X - 4, 16], [X - 2, 4], [X + 2, 14]], S2); p.poly([[X + 4, 14], [X + 8, 4], [X + 9, 16]], S2); p.poly([[X + 6, 22], [X + 16, 25], [X + 6, 27]], S2); p.set(X + 4, 20, [40, 30, 30]); p.set(X + 5, 20, [40, 30, 30]); p.poly([[X - 7, 30], [X + 9, 30], [X + 3, 42]], ramp('#d8302e'));
        if (item === 'llave') { p.line(X + 12, 24, X + 20, 22, GOLD[3], 2); p.ell(X + 21, 22, 2.5, 2.5, GOLD); } else { p.ell(X + 15, 26, 3.5, 3.5, ramp('#f6f2ea')); p.poly([[X + 13, 23], [X + 15, 19], [X + 17, 23]], ramp('#f6f2ea')); } }, { k: .6 }); },
      // puerta torii pequeña (para túneles de mil puertas) con inscripción negra
      toriiS(seed = 0) { const w = 76, h = 92; const R = ramp('#e0482a'), KR = ramp('#2a2230'); return mkSpr(w, h, (p) => { [10, 60].forEach(x => { p.rr(x, 18, 7, h - 20, 1, R); p.rr(x - 1, h - 10, 9, 8, 1, KR); }); p.rr(4, 26, 68, 6, 1, R); p.poly([[0, 10], [10, 14], [66, 14], [76, 10], [74, 18], [66, 20], [10, 20], [2, 18]], KR);
        for (let k = 0; k < 3 + (seed % 3); k++) p.rr(62, 36 + k * 9, 3, 6, 0, [30, 20, 26], { flat: 1 }); }, { k: .55 }); },
      // linterna de pie roja (tōrō de madera) del camino de Kurama
      toroRojo() { return mkSpr(22, 62, (p) => { const R = ramp('#d8402e'); p.rr(9, 22, 4, 40, 1, R); p.rr(3, 8, 16, 16, 1, R); p.rr(6, 11, 10, 10, 0, HX('#fff0c0'), { flat: 1 }); p.rr(8, 13, 6, 6, 0, HX('#ffd27a'), { flat: 1 }); p.poly([[0, 9], [22, 9], [17, 3], [5, 3]], ramp('#3a3a4a')); p.rr(9, 0, 4, 4, 1, ramp('#3a3a4a')); }, { k: .6 }); },
      // máscara de tengu gigante (Kurama)
      tengu() { return mkSpr(110, 120, (p) => { const R = ramp('#d8302e'); p.rr(46, 76, 18, 44, 1, ramp('#5a4232')); p.ell(55, 50, 34, 38, R); p.cap(55, 52, 100, 58, 7, R, { r1: 4 }); p.ell(40, 40, 8, 5, [255, 250, 240], { flat: 1 }); p.ell(66, 40, 8, 5, [255, 250, 240], { flat: 1 }); p.ell(41, 40, 3, 3, [30, 20, 30], { flat: 1 }); p.ell(65, 40, 3, 3, [30, 20, 30], { flat: 1 }); p.poly([[28, 32], [48, 34], [46, 30], [30, 26]], ramp('#f6f2ea')); p.poly([[82, 32], [62, 34], [64, 30], [80, 26]], ramp('#f6f2ea'));
        for (let k = 0; k < 9; k++) p.cap(32 + k * 6, 78, 30 + k * 6.5, 96 + (k % 2) * 4, 3, ramp('#f6f2ea')); p.rr(38, 8, 34, 14, 3, ramp('#2a2230')); p.ell(55, 8, 8, 6, ramp('#2a2230')); }, { k: .6 }); },
      // piedra hexagrama (kongōshō) de Kurama: se pinta en el suelo
      // gran puerta de Zōjō-ji (Sangedatsumon), roja con dos pisos y nieve
      sangedatsu(snow = 1) { const w = 340, h = 280, cx = 170; const SN = ramp('#f6f8ff'); return mkSpr(w, h, (p) => { p.rr(18, h - 14, w - 36, 12, 0, STONE); for (let i = 0; i < 4; i++) { const x = 34 + i * 86; p.rr(x, 140, 14, h - 154, 1, RED); } p.rr(48, 158, 72, h - 176, 0, DK[1], { flat: 1 }); p.rr(220, 158, 72, h - 176, 0, DK[1], { flat: 1 }); for (let y = 160; y < h - 18; y += 6) { p.line(50, y, 118, y, WOOD[2]); p.line(222, y, 290, y, WOOD[2]); }
        p.rr(18, 130, w - 36, 12, 0, RED[2], { flat: 1 }); brackets(p, 20, w - 20, 122); bigRoof(p, cx, 86, w - 6, 40, TILE, { sori: 10, top: .4 }); if (snow) for (let x = 30; x < w - 30; x++) if (hash(x >> 2, 9) > .2) p.set(x, 88 + (x % 3), SN[4]);
        p.rr(50, 46, w - 100, 42, 0, RED); for (let x = 58; x < w - 58; x += 14) p.rr(x, 50, 3, 36, 0, RED[2], { flat: 1 }); p.rr(64, 56, w - 128, 22, 0, mix(GOLD[3], WOOD[2], .5), { flat: 1 }); for (let x = 66; x < w - 66; x += 6) p.line(x, 57, x, 76, WOOD[2]); brackets(p, 50, w - 50, 38);
        bigRoof(p, cx, 0, w + 14, 40, TILE, { ridge: TILE[1], sori: 14, top: .3 }); if (snow) { for (let x = 10; x < w - 10; x++) { const t = hash(x >> 3, 3) * 3 | 0; for (let j = 0; j < 2 + t; j++) p.set(x, 4 + j + Math.round(Math.abs(x - cx) / w * 26), SN[j ? 3 : 4]); } }
        p.rr(cx - 24, 92, 48, 22, 1, DK); p.rr(cx - 21, 95, 42, 16, 0, GOLD); for (let k = 0; k < 3; k++) p.rr(cx - 16 + k * 12, 98, 8, 10, 0, DK[0], { flat: 1 }); }, { k: .6 }); },
      // sala grande negra y dorada de Zōjō-ji (Daiden)
      daiden() { const w = 460, h = 320, cx = 230; const SN = ramp('#f6f8ff'), KR = ramp('#2e2a34'); return mkSpr(w, h, (p) => {
        for (let s2 = 0; s2 < 8; s2++) p.rr(cx - 110 - s2 * 3, h - 56 + s2 * 7, 220 + s2 * 6, 7, 0, STONE, {}); p.rr(24, h - 70, w - 48, 16, 0, STONE);
        p.rr(36, 130, w - 72, h - 200, 0, KR[1], { flat: 1 }); const bays = 7, bw = (w - 72) / bays;
        for (let i = 0; i < bays; i++) { const x0 = 36 + i * bw; for (let y = 140; y < h - 74; y++) for (let x = Math.floor(x0 + 6); x < x0 + bw - 6; x++) p.set(x, y, (x - x0) % 7 < 1 || (y - 140) % 7 < 1 ? GOLD[1] : (i === 3 ? mix(GOLD[3], [255, 220, 140], .3) : mix(KR[2], GOLD[2], .25))); }
        for (let i = 0; i <= bays; i++) { const x = 36 + i * bw - 5; p.rr(x, 118, 10, h - 188, 1, KR); p.rr(x - 1, 118, 12, 3, 0, GOLD[3], { flat: 1 }); p.rr(x - 1, h - 80, 12, 4, 0, GOLD[3], { flat: 1 }); }
        p.rr(36, 110, w - 72, 10, 0, KR[2], { flat: 1 }); brackets(p, 32, w - 32, 102); bigRoof(p, cx, 12, w + 24, 92, TILE, { ridge: TILE[1], sori: 22, top: .22 });
        for (let x = 0; x < w; x++) { const yy = 12 + Math.round(Math.abs(x - cx) / (w / 2) * 70); if (hash(x >> 2, 4) > .15) for (let j = 0; j < 3 + (hash(x >> 3, 5) * 3 | 0); j++) p.set(x, yy + j - 2, SN[j ? 3 : 4]); }
        // emblema dorado (aoi) y cortina morada
        p.ell(cx, 60, 12, 12, GOLD); p.ell(cx, 60, 7, 7, KR[1], { flat: 1 }); for (let x = 40; x < w - 40; x++) { const y = 124 + Math.round(Math.sin((x - 40) / (bw) * Math.PI) * 6); for (let j = 0; j < 8; j++) p.set(x, y + j, j < 6 ? (Math.floor((x - 40) / 30) % 2 ? [120, 70, 160] : [100, 56, 140]) : [80, 40, 110]); }
        p.rr(cx - 46, h - 96, 92, 22, 1, WOOD); for (let x = cx - 42; x < cx + 42; x += 4) p.line(x, h - 94, x, h - 88, WOOD[1]); }, { k: .6 }); },
      // pino con nieve
      pineSnow(seed, w = 110, h = 150) { const r = sr(seed + 3); const R = ramp('#2e5e4a'), SN = ramp('#f6f8ff'), TR = ramp('#6a4a36'); return mkSpr(w, h, (p) => { const cx = w / 2; p.cap(cx, h - 3, cx + 4, h * .4, w * .05, TR, { r1: w * .03 }); for (let t = 0; t < 6; t++) { const y = h * .12 + t * h * .1, ww = w * (.12 + t * .07); const x = cx + (t % 2 ? 4 : -4) + (r() - .5) * 6; p.ell(x, y, ww, h * .085, R); p.ell(x + (t % 2 ? -ww * .4 : ww * .4), y + h * .02, ww * .55, h * .06, R); for (let i = Math.floor(x - ww); i < x + ww; i++) for (let j = Math.floor(y - h * .07); j < y; j++) if (p.a(i, j) && !p.a(i, j - 2)) { p.set(i, j, SN[4]); p.set(i, j + 1, SN[3]); if (hash(i, j) > .5) p.set(i, j + 2, SN[2]); } } }, { cb: Math.round(h * .7) }); },
      // jinrikisha (carrito de tirar) para Asakusa
      rickshaw() { return mkSpr(90, 60, (p) => { const R = ramp('#2a2a3a'); for (let a = 0; a < 6.28; a += .05) { p.set(30 + Math.cos(a) * 20, 38 + Math.sin(a) * 20, R[2]); p.set(30 + Math.cos(a) * 19, 38 + Math.sin(a) * 19, R[3]); } for (let k = 0; k < 10; k++) { const a = k * .628; p.line(30, 38, 30 + Math.cos(a) * 19, 38 + Math.sin(a) * 19, R[1]); } p.rr(22, 14, 30, 22, 4, ramp('#c8302e')); p.rr(24, 6, 26, 10, 3, R); p.line(50, 30, 88, 40, WOOD[2], 2); p.line(50, 34, 88, 44, WOOD[2], 2); }, { k: .6 }); },
      barco() { return mkSpr(150, 60, (p) => { const W2 = ramp('#8a5a3a'); p.poly([[4, 34], [146, 34], [136, 52], [14, 52]], W2); p.rr(24, 14, 102, 22, 2, ramp('#f0e6cc')); for (let x = 28; x < 122; x += 8) p.line(x, 16, x, 34, W2[2]); p.poly([[18, 16], [132, 16], [124, 6], [26, 6]], ramp('#3e4258')); for (let x = 30; x < 120; x += 14) { p.ell(x, 20, 3, 4, ramp('#e8402e')); } }, { k: .6 }); },
      // biombo de ofrendas de sake (barriles apilados) y sacos de arroz (Inari)
      sakeWall() { return mkSpr(120, 70, (p) => { for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) { const x = 4 + i * 23, y = 6 + j * 32; const c = ramp(['#f2ece0', '#e8e0d0'][(i + j) % 2]); p.rr(x, y, 21, 30, 4, c); p.rr(x, y + 4, 21, 2, 0, ramp('#2a3a8a')[3], { flat: 1 }); p.rr(x, y + 24, 21, 2, 0, ramp('#2a3a8a')[3], { flat: 1 }); p.rr(x + 6, y + 9, 9, 12, 0, ramp(['#d8302e', '#2a2a3a', '#2a6a4a'][(i * 2 + j) % 3])[3], { flat: 1 }); p.rr(x + 8, y + 11, 5, 8, 0, [250, 245, 235], { flat: 1 }); } }, { k: .6 }); },
      ema() { return mkSpr(90, 70, (p) => { p.rr(6, 20, 78, 6, 1, WOOD); [10, 78].forEach(x => p.rr(x, 20, 4, 50, 1, WOOD)); p.poly([[2, 22], [88, 22], [76, 10], [14, 10]], ramp('#5a6a5a')); for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const x = 16 + i * 7 + (j % 2) * 3, y = 30 + j * 11; p.poly([[x, y + 2], [x + 3, y], [x + 6, y + 2], [x + 6, y + 8], [x, y + 8]], ramp(hash(i, j) > .7 ? '#f0d8a0' : '#e8cc90')); if (hash(i + 4, j) > .5) p.set(x + 3, y + 4, [200, 60, 50]); } }, { k: .6 }); },
      omikujiRack() { return mkSpr(80, 50, (p) => { [6, 72].forEach(x => p.rr(x, 8, 4, 42, 1, WOOD)); for (let j = 0; j < 3; j++) { p.line(6, 14 + j * 10, 76, 14 + j * 10, DK[2]); for (let x = 10; x < 72; x += 3) if (hash(x, j) > .25) p.rr(x, 12 + j * 10, 2, 5, 0, [250, 250, 244], { flat: 1 }); } }, { k: .55 }); }
    };
    return (K.rpgMapa._kit2 = Object.assign({ thatchRoof, THATCH }, A));
  };

  // Vegetación de Hoshimura. Las ramas comparten el plano de la copa durante el giro,
  // pero la franja que se mece termina antes de la cuerda y de las raíces.
  const bosqueHoshi = ({ mkSpr, H }) => {
    const { sr, HX, clamp } = H, pal = s => s.split(' ').map(c => HX('#' + c));
    const hojas = {
      sakura: pal('492f52 823d62 b24f75 de7690 f59ca2 ffcabb fff2ce'),
      momiji: pal('422443 712640 a63938 cc4628 f27828 ffac37 ffe681'),
      broad: pal('192e42 1b4750 236654 48934f 83ba48 bace52 f2ea82')
    };
    const corteza = pal('241e34 432541 613043 934437 cb6735 f09b40 ffd679');
    // Racimos superpuestos con sombra fría abajo y hojas recortadas a contraluz.
    const racimo = (p, R, r, x, y, w, h, l) => {
      const flat = { flat: 1 };
      p.ell(x, y, w * .91, h * .85, R[l - 1], flat);
      for (let i = 0; i < w * 1.9; i++) {
        const a = i * 2.4, d = Math.sqrt(r()), u = Math.cos(a) * d, v = Math.sin(a) * d;
        const X = x + u * w, Y = y + v * h;
        const tono = clamp(l - Math.round(v * 1.65 + u * .85 + r() * .6), 0, 5);
        const radio = 2 + r() * w * .23;
        p.ell(X, Y, radio, radio * .68, R[tono], flat);
        for (let j = 0; j < 4; j++) {
          const tx = X + (r() - .5) * radio * 2, ty = Y - r() * radio;
          p.line(tx - 1, ty + 1, tx + 1, ty, R[tono + 1], j ? 1 : 2);
        }
      }
    };
    const viejo = (seed, tipo, w, h) => mkSpr(w, h, p => {
      const r = sr(947 * seed), R = hojas[tipo], B = corteza, flat = { flat: 1 };
      const lado = seed % 3 === 1 ? 1 : -1;
      const X = x => w / 2 + lado * x * w / 180, Y = y => h - 4 + y * h / 190;
      const forma = (t, a) => p.poly(a.map(([x, y]) => [X(x), Y(y)]), B[t], flat);
      // Horquillas, hueco del tronco, contrafuertes y cortezas que se enroscan en la base.
      forma(0, [[-42,0],[-30,-7],[-18,-10],[-9,-26],[-19,-50],[-23,-71],[-48,-84],[-59,-106],[-39,-95],[-18,-89],[3,-133],[9,-107],[0,-72],[18,-84],[42,-86],[56,-118],[54,-77],[27,-72],[8,-55],[21,-34],[12,-16],[19,-8],[42,-1],[5,-4],[-4,2],[-15,-3]]);
      forma(2, [[-35,-2],[-17,-9],[-6,-26],[-17,-51],[-21,-73],[-46,-85],[-49,-95],[-12,-83],[5,-113],[-4,-68],[22,-83],[49,-85],[31,-76],[15,-70],[4,-54],[18,-35],[8,-15],[20,-5],[-5,-7],[-12,-4]]);
      forma(1, [[-31,-4],[-11,-11],[-1,-23],[-10,-53],[-6,-74],[2,-52],[12,-36],[3,-12],[10,-6],[-3,-9],[-7,-4]]);
      forma(3, [[-38,-2],[-17,-10],[-7,-27],[-14,-50],[-6,-43],[1,-25],[-3,-20],[-14,-7]]);
      forma(4, [[-17,-10],[-8,-27],[-15,-47],[-6,-33],[-5,-25],[-9,-17]]);
      forma(3, [[36,-2],[11,-6],[4,-12],[15,-33],[9,-46],[18,-34],[9,-15],[17,-9]]);
      forma(3, [[-18,-63],[-20,-76],[-44,-86],[-49,-95],[-30,-84],[-12,-80],[-14,-58],[-6,-48]]);
      forma(3, [[-4,-62],[18,-82],[47,-86],[19,-78]]);
      forma(2, [[-8,2],[0,-11],[9,-33],[6,-16],[10,-6],[22,0],[4,-3],[2,-9],[-4,1]]);
      for (const [x,y,x1,y1] of [[-16,-9,-24,-6],[-9,-29,-15,-45],[-19,-74,-29,-79],[0,-68,17,-81],[6,-29,2,-20],[14,-33,11,-26],[6,-10,12,-5]]) {
        p.line(X(x), Y(y), X(x1), Y(y1), B[4]);
      }
      for (const [x,y] of [[-22,-7],[14,-9],[-36,-4],[27,-5],[-28,-79],[21,-79]]) {
        for (let i = 0; i < 8; i++) p.ell(X(x + r()*9-4), Y(y + r()*4), 2.5, 1.6, hojas.broad[1+(r()*4|0)],flat);
      }
      // Shimenawa con tres tiras de papel plegado.
      for (let i = -13; i <= 14; i++) {
        const x = X(i), y = Y(-39 - i*i*.023);
        p.line(x,y,x,y+3,B[1],2); p.line(x,y,x,y+2,B[i % 4 ? 5 : 3],2); p.set(x,y,B[6]);
      }
      for (const i of [-9,0,9]) {
        const x = X(i), y = Y(-37 - i*i*.023);
        p.line(x,y,x-2,y+4,[255,229,151],2); p.line(x,y+4,x-2,y+8,[255,245,189],2);
      }
      // Distintas alturas de copa, desde las ramas del fondo hasta la corona bañada de sol.
      for (const [x,y,an,al,l] of [[1,-121,48,32,2],[-42,-112,25,20,1],[48,-102,25,15,1],[-13,-95,29,16,2],[41,-122,28,21,3],[-44,-125,28,20,3],[-6,-125,31,21,3],[19,-149,28,17,4],[-20,-151,30,21,4],[-35,-108,22,13,3],[16,-105,15,12,3]]) {
        racimo(p, R, r, X(x + r()*10 - 5), Y(y + r()*9 - 3), w*an/180, h*al/190, l);
      }
    }, { cb: Math.floor(h * .57), k: .48 });
    const mata = seed => mkSpr(56, 34, p => {
      const r = sr(seed * 737 + 155), R = hojas.broad;
      const flor = pal('ff8395 81bdeb fff4b4 ffa333 e89ad9')[seed];
      for (const [x,y,b] of [[13,22,2],[29,12,3],[43,20,3],[26,23,2]]) {
        racimo(p,R,r,x,y,10,7,b);
        for (let j = 0; j < 3; j++) {
          const X = x + r()*14 - 7, Y = y + r()*10 - 7;
          p.line(X-2,Y+1,X+2,Y+1,R[1],2); p.line(X-1,Y,X+1,Y,flor,2); p.set(X-1,Y-2,[255,251,209]);
        }
      }
    }, { k: .43 });
    return { viejo, mata };
  };

  // Terreno de la aldea. Las manchas de luz, huellas y sombras se pintan una vez
  // sobre el mismo suelo del mapa para que sigan al lugar al girar con L1/R1.
  const sueloHoshi = ({ H, mkSpr }) => {
    const { sr, HX, hash, vn, clamp } = H;
    const hierba = ['#205150','#306950','#407e4a','#569244','#76a343','#98b543','#b4c554'].map(HX);
    const tierra = ['#946043','#ae7547','#bf854e','#cc9354','#d7a360','#e2b574'].map(HX);
    const prado = (x,y) => {
      const luz = vn(x*.014, y*.019, 7)*4 + vn(x*.055, y*.09, 3)*2;
      return hierba[clamp(Math.floor(luz + hash(x>>1, y>>1) - .2), 0, 6)];
    };
    const calle = (x,y,borde) => {
      const d = borde - 11*vn(x*.036, y*.04, 19) - 3.2*vn(x*.14,y*.19,61);
      if (d<3 && hash(x>>1,y>>1)>.76) return hierba[2+Math.floor(hash(x,y)*4)];
      if (d < 0) return prado(x,y);
      const luz = vn(x*.024, y*.044, 4)*2.6 + hash(x>>2, y>>1) + Math.min(2,d*.09);
      return tierra[Math.floor(luz)];
    };
    // Hileras alternas de espigas, tallos y el reflejo del cielo entre los surcos.
    const grano = ['#1d5656','#539157','#9db23e','#e7bd42','#ffe883','#297877','#42918a','#80c3a4'].map(HX);
    const arroz = (x,y) => {
      const fila = y>>3, u = (x+fila*3)%8, v = y%8;
      const luz = hash((x+fila*3)>>3, fila);
      if (u>=2 && u<=5 && v===6) return grano[0];
      if (v<6 && (u===3 || u===4 || (u===2 && v>1) || (u===5 && v<4))) {
        return grano[clamp(4 - (v>>1) + (luz>.5 ? 0 : -1) - (u===4 ? 1 : 0),0,4)];
      }
      if ((u===1 && v===2) || (u===6 && v===1)) return grano[3];
      return grano[hash(x>>2,y)>.92 ? 7 : hash(x>>4,y>>2)>.42 ? 6 : 5];
    };
    const jardin = ({ TW, TH, D, O, BL, WM }, rio) => {
      const r = sr(1567);
      const tinta = (x,y,c,a=1) => {
        x = Math.round(x); y = Math.round(y);
        if (x < 0 || y < 0 || x >= TW || y >= TH) return;
        const i = (x + y*TW)*4;
        for (let k=0; k<3; k++) D[i+k] += (c[k] - D[i+k])*a;
      };
      const mancha = (cx,cy,rx,ry,c,f) => {
        for (let y=-ry; y<=ry; y++) {
          const dy = 1 - y*y/(ry*ry), w = Math.floor(rx*Math.sqrt(dy));
          for (let x=-w; x<=w; x++) tinta(cx+x,cy+y,c,f * (dy - x*x/(rx*rx)));
        }
      };
      const azul = [29,23,65], oro = [255,197,78], brasa = [255,112,28];
      // La máscara de agua marca la orilla. Si el puente o un edificio interrumpen
      // el cauce, no se pintan reflejos sobre sus tablas ni sobre sus cimientos.
      const agua = ['#192e49','#1c475f','#19586c','#1e7280','#258b8d','#34a79c','#68c7ad','#b1ebcd'].map(HX);
      const roca = ['#332b48','#51506a','#817575','#c5a273','#f4ca88'].map(HX);
      for (let y=0; y<TH; y++) {
        const eje = Math.round(rio(y)), fila = y*TW;
        for (const s of [-1,1]) {
          let w = 0;
          while (w<64 && WM[fila+eje+s*w]) w++;
          if (!w) continue;
          for (let d=s===1 ? 1 : 0; d<w; d++) {
            const x = eje+s*d;
            const onda = vn(x*.105,y*.038,72)*2 + hash(x>>1,y>>2)*.65;
            const b = Math.min(7, Math.floor(1 + 3*d/w + onda));
            tinta(x,y,agua[b]);
            if (hash(x>>1,y>>3)>.982) tinta(x,y,agua[7],.69);
          }
          const espuma = Math.round(5 * vn(y*.11,s,50));
          for (let d=-espuma; d<10; d++) {
            const x = eje+s*(w+d), u = x + Math.round(3*vn(x*.2,y*.19,57)), v = y + (x>>3)*3;
            const h = hash(u>>3,v>>3), n = u%8, m = v%8;
            const a = Math.abs(n-4)+Math.abs(m-4);
            if (d===-espuma) tinta(x,y,agua[7],.65);
            else if (a<4+h*2 && h>.16) {
              const t = m===1 || n===1 ? 4 : m<4 ? 3 : m<6 ? 2 : 1;
              tinta(x,y,roca[Math.max(0,t-(h>.73 ? 1 : 0))]);
            } else tinta(x,y,d<4 ? agua[1] : hierba[1],.86);
          }
        }
      }
      {
        const r=sr(5437);
        // Matas en las lindes del camino de tierra y las terrazas de arroz.
        const linde = (x,y) => {
          const u=x+r()*7-3, v=y+r()*7-3;
          if (WM[(v|0)*TW+(u|0)] || BL[(v|0)*TW+(u|0)]) return;
          mancha(u,v,6,3,azul,.41);
          for (let j=0;j<6;j++) {
            const X=u+r()*9-4, Y=v+r()*4, h=2+(r()*5|0);
            for (let n=0;n<h;n++) tinta(X+(n>>1),Y-n,hierba[n<h-2 ? 1 : 4+j%3]);
            if (r()>.8) tinta(X+(h>>1),Y-h,oro);
          }
        };
        for (const s of [-1,1]) for (let y=538;y<1173;y+=3+r()*7) {
          if (Math.abs(y-780)>39) linde(600+s*(35+r()*10),y);
        }
        for (const s of [-1,1]) for (let x=130;x<1160;x+=4+r()*9) {
          if (Math.abs(x-600)>39 && Math.abs(x-rio(780))>78) linde(x,780+s*(35+r()*7));
        }
      }
      // Adoquines erosionados, pequeños cantos y mechones a ambos lados de la vereda.
      const canto = (x,y,w,h) => {
        const claro = r()*.22 + .18;
        for (let i=0; i<h; i++) {
          const a = Math.abs(i*2/h - 1), d = Math.round(a*a*w*.24 + r()*1.5);
          for (let j=d; j<w-d; j++) {
            const luz = i===0 || j===d;
            tinta(x+j,y+i,i===h-1 ? azul : luz ? [255,223,155] : [255,200,146],luz ? .55 : claro);
          }
        }
      };
      for (let i=0; i<210; i++) {
        const vertical = i<95;
        const x = vertical ? 569+r()*48 : 130+r()*1030, y = vertical ? 523+r()*650 : 745+r()*61;
        if (BL[(y|0)*TW+(x|0)] || (!vertical && x>755 && x<935)) continue;
        const w = r()<.3 ? 10+r()*11 : 4+r()*5;
        canto(x,y,Math.floor(w),Math.ceil(w*.49));
      }
      const flor = [[255,167,48],[248,111,87],[130,213,221],[253,225,159]];
      for (let i=0; i<7100; i++) {
        const x = 75 + (r()*(TW-120)|0), y = 88 + (r()*(TH-96)|0), j = y*TW+x;
        if (BL[j] || WM[j] || D[j*4+1] < D[j*4]+12 || D[j*4+2] > D[j*4+1]) continue;
        const luz = r()>.34, f = flor[i%4];
        for (let k=0; k<5; k++) {
          const u = x + (r()-.5)*15, v = y + r()*6;
          const s = r()*3+1;
          tinta(u,v+1,azul,.4);
          for (let a=0; a<s; a++) tinta(u+(a>>1),v-a,luz ? hierba[6] : hierba[0],.72);
          if (i%9===0 && k<3) {
            tinta(u,v-s+1,[171,69,48]); tinta(u,v-s,f); tinta(u+1,v-s,f); tinta(u,v-s-1,[255,245,181]);
          }
        }
      }
      for (const o of O) {
        const { x,y,spr } = o, w = spr.w;
        const grande = w>=90, arbol = o.k==='tree';
        const fondo = grande ? 34 : 16;
        mancha(x+w*.09,y+3,Math.ceil(w*.59),fondo,azul,.35);
        mancha(x,y,Math.ceil(w*.45),Math.ceil(fondo*.66),azul,.41);
        if (arbol && o.kind!=='cedar') {
          // Luz rota entre las ramas y un lecho de hojas bajo cada copa.
          mancha(x+28,y+4,112,65,[21,46,69],.47);
          for (let i=0; i<62; i++) mancha(x+r()*155-62,y+r()*96-48,6+(r()*17|0),4+(r()*9|0),i%4 ? azul : oro,.27);
          for (let i=0; i<106; i++) {
            const dx = x+(r()-.5)*165, dy = y+(r()-.5)*76;
            const c = o.kind==='sakura' ? [255,180,159] : o.kind==='momiji' ? brasa : hierba[5];
            tinta(dx,dy+1,azul,.55); tinta(dx,dy,c); tinta(dx+1,dy,c); tinta(dx+2,dy-1,oro);
          }
        }
        if (o.lamp || o.glow) {
          const radio = o.lamp ? 48 : 84;
          mancha(x,y+5,radio,42,brasa,.4);
          mancha(x,y+8,radio*.75,25,oro,.32);
          if (o.glow) o.glow = { dy:-55, r:31, c:'255,151,51', a:.26 };
        }
      }
      // Reflejo de la fragua y de los faroles del festival sobre el camino.
      mancha(320,878,89,49,brasa,.62); mancha(320,876,43,25,oro,.59);
      for (const y of [540,600,760,900]) {
        mancha(600,y,92,31,brasa,.31);
        for (let x=549; x<=651; x+=17) mancha(x,y,14,13,oro,.37);
      }
      // Andon bajos entre los pastos de entrada. El motor proyecta sus halos
      // desde la mecha, siempre de pie, sin volver a generar texturas por fotograma.
      const andon = mkSpr(36,41,p => {
        const madera = [64,32,47], borde = [152,64,37], papel = [255,162,48], centro = [255,242,152];
        const flat = { flat: 1 };
        p.rr(7,34,22,5,1,madera,flat); p.rr(10,15,16,21,1,borde,flat);
        p.rr(12,16,12,16,0,papel,flat); p.ell(18,23,5,8,centro,flat);
        for (const x of [11,24]) p.line(x,14,x,35,madera,2);
        for (const y of [14,18,29,33]) p.line(11,y,24,y,borde);
        p.poly([[5,13],[17,4],[19,4],[31,13],[28,15],[8,15]],madera,flat);
        p.line(5,13,18,4,borde,2); p.line(8,13,26,13,papel);
        p.rr(16,2,4,5,1,papel,flat); p.line(19,3,19,6,borde);
        for (const s of [-1,1]) for (let i=0;i<7;i++) {
          const x = 18+s*(6+i), y = 38-i%3;
          p.line(x,y,x+s*(i%4),y-3-i%5,hierba[1],3);
          p.line(x,y-2,x+s*(i%4),y-4-i%5,hierba[i%3+3],2);
          if (i%2===0) p.set(x,y-7,oro);
        }
      }, { k:.54 });
      // Sustituye dos arbustos del borde, aprovechando su radio de colisión
      // y su orden de dibujo. No añade obstáculos a la calle.
      for (const x of [542,658]) {
        let mata = null, distancia = 100;
        for (const o of O) if (o.spr.mata && (x<600)===(o.x<600)) {
          const d = Math.hypot(x-o.x,1030-o.y);
          if (d<distancia) { mata = o; distancia = d; }
        }
        if (!mata) continue;
        const {x:X,y} = mata;
        mata.spr = andon; mata.glow = {dy:-16,r:21,c:'255,145,39',a:.33};
        mancha(X,y,63,40,brasa,.52); mancha(X,y,42,26,oro,.45);
        mancha(X,y,18,12,azul,.65);
      }
    };
    return { prado, calle, arroz, jardin };
  };

  // ================================================================== HOSHIMURA (aldea natal de Kaito)
  // Río con puente de madera, arrozales, casas de paja, la forja del padre de Kaito, molino que gira,
  // templo del maestro Hōzan con su campanario, y el festival de linternas del capítulo 1.
  K.rpgMapa.towns.hoshimura = (E) => { const { H, ramp } = E; const { clamp, hash, fbm, sr, mix, HX } = H;
    const W = 1240, Hh = 1180;
    // Las dos casas del este llegan hasta x=886. El cauce rodea sus cimientos
    // y conserva el paso del puente. Agua, orillas y colisiones usan el mismo eje.
    const cauce = new Float32Array(Hh), ancho = new Float32Array(Hh);
    for (let y = 0; y < Hh; y++) {
      const t = clamp(Math.min((y - 480) / 115, (762 - y) / 80), 0, 1);
      const u = clamp(Math.min((y - 882) / 78, (1170 - y) / 120), 0, 1);
      const f = Math.max(t, u), k = f * f * (3 - 2 * f);
      const rio = 880 + Math.sin(y * .006) * 34 + Math.sin(y * .017) * 12;
      cauce[y] = rio + k * (924 + 2 * Math.sin(y * .06) - rio);
      ancho[y] = 46 - 16 * k;
    }
    const RIVX = y => cauce[clamp(Math.round(y), 0, Hh - 1)];
    const BY = 780, BRIDGE = [RIVX(BY) - 66, BY - 18, RIVX(BY) + 66, BY + 20];
    const MAIN = [560, 460, 640, 1180], CROSS = [120, 740, 1180, 820], TEMPLE = [380, 90, 820, 520];
    const PAD = [[960, 160, 1190, 520], [970, 880, 1190, 1110], [120, 900, 400, 980], [120, 980, 294, 1082]];
    const inR = (x, y, r) => x >= r[0] && x < r[2] && y >= r[1] && y < r[3];
    const KS = K.rpgMapa.kit2(E);
    const { viejo, mata } = bosqueHoshi(E), { prado, calle, arroz, jardin } = sueloHoshi(E);
    return K.rpgMapa.buildTown(E, { id: 'hoshimura', name: 'Hoshimura', kanji: '星村', sub: 'Aldea de las linternas', w: W, h: Hh, zoom: 360,
      start: { x: 600, y: Hh - 70 }, exitTo: { x: 600, y: Hh }, exits: [{ x: 600, y: Hh - 12, r: 30 }], light: 'rgba(255,200,140,.14)', fall: 'momiji', fallRate: 2,
      looks: { hozan: { ki: '#3a3038', obi: '#3a3038', skin: '#eec0a0', hair: 'old', kesa: '#c86a2a', cane: 1 }, granjero: { ki: '#6a7a5a', obi: '#c8b070', skin: '#d8a078', hair: 'man', band: '#3a5a9a' }, ume: { ki: '#e05a6a', obi: '#f6e070', skin: '#f6cca8', hair: 'kid', col: '#3a2420' } },
      ground(x, y, o, TX) { const rx = RIVX(y), dr = Math.abs(x - rx), RW = ancho[y]; if (inR(x, y, BRIDGE)) return TX.wood(x, y); if (dr < RW) { o.w = 1; o.b = 1; return dr > RW - 4 ? mix(TX.WATER[3], [230, 240, 250], .4) : TX.water(x, y, 1 - dr / RW); }
        if (dr < RW + 10) { const r = fbm(x * .1, y * .1, 5); o.b = r > .55 ? 1 : 0; return TX.STN[clamp(Math.floor(r * 4), 0, 3)]; }
        for (const P of PAD) if (inR(x, y, P)) { const e = x - P[0] < 5 || P[2] - x < 5 || y - P[1] < 5 || P[3] - y < 5 || ((x - P[0]) % 76 < 4 && x - P[0] > 20); if (e) return TX.dirt(x, y); o.b = 1; o.w = hash(x >> 3, y >> 3) > .7 ? 1 : 0; return arroz(x, y); }
        if (x < 70 || x > W - 40 || y < 70) { o.b = 1; return mix(TX.GRASS[0], [20, 40, 30], .3); }
        if (inR(x, y, TEMPLE)) return y > 330 && Math.abs(x - 600) < 32 ? TX.paving(x, y) : TX.gravel(x, y);
        if (inR(x, y, MAIN) || inR(x, y, CROSS)) return calle(x,y,Math.max(40-Math.abs(x-600),40-Math.abs(y-780)));
        if (Math.abs(x - 290) < 22 && y > 520 && y < 740) return calle(x,y,22-Math.abs(x-290));
        return prado(x,y); },
      build(T) { const { place, block, blockC, scatter } = T;
        const KT = { ...T.KT, bigTree: viejo };
        const ART = { ...T.ART, shrub: i => ({ ...mata(i), mata: true }) };
        const ced = Array.from({ length: 4 }, (_, i) => KT.bigCedar(i + 3, 70, 170)); const r = sr(4);
        for (let x = 20; x < W; x += 40) place(ced[r() * 4 | 0], x + r() * 10, 70 + r() * 10, { k: 'tree', kind: 'cedar', amp: .6 });
        for (let y = 120; y < Hh - 40; y += 46) { place(ced[r() * 4 | 0], 30 + r() * 20, y, { k: 'tree', kind: 'cedar', amp: .6 }); place(ced[r() * 4 | 0], W - 20 - r() * 14, y, { k: 'tree', kind: 'cedar', amp: .6 }); }
        // templo del maestro Hōzan (sala, campanario, fuente, incienso, torii y komainu)
        place(ART.hondo(), 600, 320); block(390, 210, 810, 320);
        place(ART.shoro(), 290, 400); block(220, 370, 360, 400);
        place(ART.chozuya(), 740, 440); block(685, 406, 795, 440);
        [[548, 400], [652, 400]].forEach(([x, y]) => { place(ART.ishidoro(), x, y, { lamp: 1 }); blockC(x, y - 4, 12); });
        place(ART.incienso(), 600, 384, { smoke: { dy: -36, n: 12 } }); blockC(600, 379, 20);
        place(ART.torii(), 600, 520); blockC(511, 514, 9); blockC(689, 514, 9);
        place(ART.komainu(0), 520, 480); const k2 = place(ART.komainu(1), 680, 480); k2.flip = 1; blockC(520, 472, 22); blockC(680, 472, 22);
        place(KT.bigTree(7, 'momiji', 170, 190), 440, 480, { k: 'tree', kind: 'momiji', amp: .8 }); blockC(440, 476, 12);
        
        place(KT.bigTree(9, 'sakura', 150, 170), 180, 300, { k: 'tree', kind: 'sakura', amp: .8 }); blockC(180, 296, 12);
        // casas de paja
        const houses = [[420, 640, { lamp: 1, kaki: 1 }], [230, 640, { noren: '#3a5a9a' }], [790, 680, { lamp: 1 }], [400, 1066, { kaki: 1 }], [790, 1040, { lamp: 1, noren: '#8a3a2a' }], [200, 1170, {}]];
        houses.forEach(([x, y, o], i) => { place(KS.minka(i, o), x, y); block(x - 96, y - 76, x + 96, y - 2); });
        // forja del padre de Kaito
        const fragua = KS.forja();
        fragua.drawDetail = fuegoFragua();
        place(fragua, 320, 870, { smoke: { dx: 52, dy: -40, altura: 152, n: 9, c: '120,110,120', a: .55, big: 1.6 } }); block(212, 790, 428, 868);
        place(KS.yunque(), 450, 880); blockC(450, 876, 12); place(KS.lena(), 190, 900); blockC(190, 896, 22);
        // molino de agua junto al río
        place(KS.molino(), 1015, 760); block(960, 700, 1070, 758); const fr = Array.from({ length: 4 }, (_, i) => KS.rueda(i * Math.PI / 24)); place(fr[0], RIVX(730) + 46, 760, { frames: fr, fps: 5 });
        // puentecito: barandales
        const rail = ART.fence(130); place(rail, RIVX(BY), BY - 18); place(rail, RIVX(BY), BY + 22); block(BRIDGE[0], BRIDGE[1] - 4, BRIDGE[2], BRIDGE[1]); block(BRIDGE[0], BRIDGE[3], BRIDGE[2], BRIDGE[3] + 4);
        // puestos del festival en la calle principal
        const goods = [['dango', '#d8402e'], ['masks', '#3a6ad8'], ['goldfish', '#e88a2a'], ['fish', '#2a8a6a'], ['fans', '#c83a8a'], ['ningyo', '#8a4ac8']];
        goods.forEach(([g, c], i) => { const left = i % 2 === 0, y = [562, 720, 920][Math.floor(i / 2)]; const x = left ? 515 : 685; place(KS.yatai(i, c, g), x, y, { glow: { dy: -60, r: 12, c: '255,190,110', a: .1 } }); block(x - 46, y - 40, x + 46, y - 2); });
        // huertos, espantapájaros, cercas, arbustos y caquis
        place(KS.huerto(), 170, 500); block(125, 452, 215, 500); place(KS.kakashi(), 236, 510); blockC(236, 506, 8); place(KS.kakashi(), 1060, 1120); blockC(1060, 1116, 8);
        const fen = ART.fence(110); [[170, 720], [1020, 860], [1020, 620]].forEach(([x, y]) => { place(fen, x, y); block(x - 55, y - 6, x + 55, y); });
        place(ART.ido(), 700, 860); blockC(700, 848, 28);
        [[880, 1150, 'broad'], [140, 800, 'momiji'], [1130, 790, 'momiji']].forEach(([x, y, k], i) => { place(KT.bigTree(30 + i, k, 140, 160), x, y, { k: 'tree', kind: k, amp: .8 }); blockC(x, y - 4, 11); });
        const SHR = Array.from({ length: 5 }, (_, i) => ART.shrub(i)); scatter(SHR, 30, [90, 540, W - 60, Hh - 40], { br: 10 }, (x, y) => !inR(x, y, MAIN) && !inR(x, y, CROSS) && !houses.some(([hx, hy]) => Math.abs(x - hx + 21) < 48 && y > hy - 114 && y < hy + 68) && Math.abs(x - RIVX(y)) > ancho[y | 0] + 20 && !(Math.abs(x - 290) < 30 && y > 520 && y < 740), 31);
        [[480, 1150], [506, 1154], [700, 1150]].forEach(([x, y]) => { place(ART.barrel(), x, y); blockC(x, y - 4, 10); });
        place(ART.cat(), 470, 960, {}); place(ART.bench(), 700, 1120);
        jardin(T, RIVX); },
      miniBlocks: [[390, 210, 810, 320], [220, 370, 360, 400], [212, 790, 428, 868], [960, 700, 1070, 758]],
      // Los faroles cruzan de alero a alero sin tapar los mostradores.
      strings: [[560, 600, 640, 600, 76, 5], [560, 760, 640, 760, 76, 5], [560, 900, 640, 900, 76, 5], [470, 540, 730, 540, 96, 10, ['#f6e8c8']]],
      marks: [{ x: 600, y: 300, k: 'templo' }, { x: 320, y: 860, k: 'ciudad' }, { x: 600, y: Hh - 20, k: 'aldea' }],
      // Las coordenadas genéricas de misiones dejaban a Tetsu en el río y a Haru en el mostrador.
      puestosNPC: { tetsu: [286, 892], haru: [632, 744] },
      spots: { templo: [650, 460], plaza: [600, 800], forja: [400, 900], rio: [790, 800], campo: [290, 700] },
      doves: [[600, 560, 6, 50]],
      regionAt: (x, y) => ({ name: y < 530 ? 'Templo de Hōzan' : Math.abs(x - RIVX(y)) < 90 ? 'Río de las estrellas' : x < 460 && y > 780 && y < 940 ? 'Forja de la familia de Kaito' : x > 470 && x < 740 && y > 560 && y < 940 ? 'Calle del festival' : 'Arrozales de Hoshimura' }),
      doors: [{ x: 600, y: 332, r: 18, town: 'hondo-hoshimura', label: 'Entrar al templo' }].concat(K.rpgMapa.houseDoors ? K.rpgMapa.houseDoors('hoshimura') : []), // casas por dentro: rpg-casas.js
      // Dejar libres las puertas, el eje de la calle y las dos caras del mostrador.
      encargos: { tetsu: { x: 286, y: 892 }, ume: { x: 490, y: 782 }, haru: { x: 632, y: 781 } },
      npcs: [
        { id: 'hozan', name: 'Maestro Hōzan', look: 'hozan', x: 820, y: 365, lines: ['Kaito, si el Silencio se llevara tu nombre, ¿cómo sabrías quién eres?', { kaito: 'Papá me reconocería por el ruido de mis pasos.' }, 'Bien. Si alguna vez lo olvidas, ven a escuchar la campana. También ella te conoce.'] },
        { id: 'padre', name: 'Tetsuo el herrero', look: 'herrero', x: 390, y: 892, lines: ['Cuando doy dos golpes en el yunque, hasta el río se calla. ¿Sabes por qué, hijo?', { kaito: 'Espera a que yo dé el tercero.' }, 'Yo también. Así sé que has vuelto a casa.'], act: async () => { K.rpgMapa.snd.anvil(); setTimeout(K.rpgMapa.snd.anvil, 380); } },
        { id: 'mio', name: 'Mio', look: 'ume', x: 594, y: 670, wander: [[580, 660], [598, 684], [603, 613], [615, 639]], lines: ['Escribí tu nombre en mi farol. Ahora te toca escribir el mío.', { kaito: 'Mio… ¿Por qué tiemblas?' }, 'Ayer se me olvidó cómo se escribía. Solo un segundo. No se lo digas a nadie.'] },
        { id: 'granjero', name: 'Don Genta', look: 'granjero', x: 930, y: 860, lines: ['Este arroz brilla como el oro. Mi nieta dice que las estrellas se bañan río arriba.', { kaito: '¿Y tú qué dices?' }, 'Que si es verdad, mañana nos toca madrugar para verlas.'] },
        { id: 'abuela', name: 'Abuela Chiyo', look: 'abuela', x: 290, y: 690, wander: [[290, 660], [300, 720]], lines: ['Antes contaba las campanadas cada amanecer. Un día sonó una de más.', { kaito: '¿Fuiste a ver quién tocaba?' }, 'Claro. Encontré a tu padre de puntillas, colgado de la cuerda.'] },
        { id: 'nino', name: 'Taro', look: 'nino', x: 760, y: 820, wander: [[740, 790], [782, 787], [748, 811]], lines: ['¿Ves mi escondite desde aquí? ¡A que no!', { kaito: '¿Y si giro para mirar detrás de las casas?' }, '¡Oye! ¡Así me encuentras siempre!'] }
      ],
      acts: [
        { x: 290, y: 412, r: 34, label: 'Tocar la campana', talk: (say, h, sc) => { sc.scare(); return K.rpgMapa.acts.bell(say, '¡GOOONG! La campana de Hoshimura suena sobre los arrozales. Hasta los grillos se callan para escucharla.'); } },
        { x: 740, y: 450, r: 30, label: 'Purificarse', talk: (say) => K.rpgMapa.acts.purify(say) },
        { x: 700, y: 872, r: 26, label: 'Mirar el pozo', talk: (say) => say('', 'En el fondo del pozo se refleja el cielo. Kaito ve su propia cara… y por un instante, la de su padre de joven.') },
        { x: 600, y: 396, r: 22, label: 'Incienso', talk: (say) => K.rpgMapa.acts.incense(say) },
        { x: 320, y: 880, r: 30, label: 'Mirar la fragua', talk: async (say) => { K.rpgMapa.snd.anvil(); await say('', 'La fragua respira como un dragón dormido. En la pared cuelgan tres espadas sin terminar.'); } },
        { x: 1010, y: 772, r: 30, label: 'Mirar el molino', talk: (say) => say('', 'La rueda del molino gira y gira. El agua del río la empuja sin cansarse nunca.') }
      ]
    });
  };

  // ================================================================== ASAKUSA (ciudad de la puerta del Trueno)
  // Kaminarimon con el gran farol rojo, la calle Nakamise llena de puestos, la puerta Hōzōmon con las
  // sandalias gigantes, el incensario, la pagoda de cinco pisos y la gran sala de Sensō-ji. Al este, el río Sumida.
  K.rpgMapa.towns.asakusa = (E) => { const { H } = E; const { clamp, hash, fbm, sr, mix } = H;
    const W = 1200, Hh = 1720; const KS = K.rpgMapa.kit2(E);
    const NAKA = [540, 780, 660, 1660], PLAZA = [300, 330, 900, 780], ENT = [500, 1640, 700, 1720], RIVER = 1040;
    const inR = (x, y, r) => x >= r[0] && x < r[2] && y >= r[1] && y < r[3];
    return K.rpgMapa.buildTown(E, { id: 'asakusa', name: 'Asakusa', kanji: '浅草', sub: 'Puerta del Trueno', w: W, h: Hh, zoom: 360,
      start: { x: 600, y: Hh - 70 }, exitTo: { x: 600, y: Hh }, exits: [{ x: 600, y: Hh - 12, r: 30 }], light: 'rgba(220,200,255,.1)', fall: 'sakura', fallRate: 3,
      looks: { vendedor: { ki: '#2a4a8a', obi: '#f2f0ea', skin: '#e8b08a', hair: 'man', band: '#e8402e', apron: '#2a3a6a' }, jinriki: { ki: '#1a1a24', obi: '#e8402e', skin: '#d8a078', hair: 'man', band: '#f2f0ea' }, turista: { ki: '#c8508a', obi: '#f6e070', skin: '#f6cca8', hair: 'bun' }, raijin: { ki: '#e04a3a', obi: '#f6d24a', skin: '#e8b08a', hair: 'man', band: '#f6d24a' } },
      ground(x, y, o, TX) { if (x > RIVER) { const d = (x - RIVER) / (W - RIVER); if (x < RIVER + 10) { o.b = 1; return TX.STN[clamp(Math.floor(fbm(x * .2, y * .1, 3) * 4), 0, 3)]; } o.b = 1; o.w = 1; return TX.water(x, y, .3 + d * .6); }
        if (x < 60 || y < 60) { o.b = 1; return mix(TX.MOSS[0], [20, 30, 30], .3); }
        if (inR(x, y, NAKA) || inR(x, y, ENT)) return TX.paving(x, y, 0, 0); if (inR(x, y, PLAZA)) return y < 372 ? TX.stairs(x, y) : TX.paving(x, y, 7, 3);
        if (y < 330 && Math.abs(x - 600) < 260) return TX.gravel(x, y);
        if (x > 900 && x < RIVER) return TX.paving(x, y, 11, 5);
        return TX.moss(x, y); },
      build(T) { const { place, block, blockC, ART, KT, scatter } = T;
        const ced = Array.from({ length: 4 }, (_, i) => KT.bigCedar(i + 10, 70, 170)); const r = sr(6);
        for (let x = 20; x < 1000; x += 40) place(ced[r() * 4 | 0], x + r() * 10, 64 + r() * 8, { k: 'tree', kind: 'cedar', amp: .6 });
        for (let y = 120; y < Hh - 40; y += 46) place(ced[r() * 4 | 0], 30 + r() * 16, y, { k: 'tree', kind: 'cedar', amp: .6 });
        // Kaminarimon abajo
        place(KS.kaminarimon(), 600, 1700, { glow: { dy: -130, r: 30, c: '255,120,90', a: .06 } }); block(440, 1660, 556, 1700); block(644, 1660, 760, 1700);
        // calle Nakamise: puestos a los dos lados
        const goods = ['senbei', 'masks', 'ningyo', 'fans', 'dango', 'goldfish', 'fish', 'senbei', 'masks', 'fans'];
        const cols = ['#d8402e', '#e88a2a', '#3a6ad8', '#2a8a6a', '#c83a8a', '#8a4ac8'];
        for (let i = 0; i < 5; i++) { const y = 960 + i * 104; [[480, 0], [720, 1]].forEach(([x, s]) => { const k = i * 2 + s; place(KS.yatai(k + 20, cols[k % 6], goods[k % goods.length]), x, y, { glow: { dy: -62, r: 12, c: '255,190,110', a: .1 } }); block(x - 50, y - 44, x + 50, y - 2); }); }
        // casas de comerciantes detrás de los puestos
        [[300, 1000], [300, 1240], [300, 1480], [900, 1000], [900, 1240], [900, 1480]].forEach(([x, y], i) => { place(ART.machiya(i + 4, { noren: ['#2e4a8a', '#c8302e', '#5a3a7a', '#2a6a4a', '#3a3a3a', '#a85a2a'][i], kanban: i % 2 }), x, y); block(x - 106, y - 70, x + 106, y); });
        // Hōzōmon
        place(KS.hozomon(), 600, 850); block(420, 810, 556, 850); block(644, 810, 780, 850); block(436, 800, 764, 812);
        // plaza del templo
        place(KS.jokoro(), 600, 600, { smoke: { dy: -64, n: 24, w: 16, big: 1.6 }, glow: { dy: -64, r: 10, c: '255,150,80', a: .08 } }); blockC(600, 592, 36);
        place(ART.chozuya(), 400, 580); block(345, 546, 455, 580);
        place(ART.pagoda(), 300, 470); block(255, 440, 345, 470);
        place(KS.sensoji(), 600, 356); block(360, 176, 840, 356);
        [[480, 720], [720, 720], [470, 420], [730, 420]].forEach(([x, y]) => { place(ART.ishidoro(), x, y, { lamp: 1 }); blockC(x, y - 4, 12); });
        place(KS.omikujiRack(), 800, 570); block(760, 560, 840, 570); place(KS.ema(), 860, 480); block(815, 470, 905, 480);
        place(KT.bigTree(41, 'sakura', 220, 230), 830, 760, { k: 'tree', kind: 'sakura', amp: .9 }); blockC(830, 754, 12);
        place(KT.bigTree(42, 'sakura', 200, 210), 180, 740, { k: 'tree', kind: 'sakura', amp: .9 }); blockC(180, 734, 12);
        place(KT.willow(5), 980, 300, { k: 'tree', kind: 'willow', amp: 2 }); blockC(980, 294, 10);
        place(ART.shoro(), 160, 380); block(90, 350, 230, 380);
        // orilla del Sumida: barco, carrito y sauces
        place(KS.barco(), 1120, 1060); place(KS.rickshaw(), 960, 1400); blockC(960, 1396, 26);
        [[980, 860], [980, 1180], [970, 1580]].forEach(([x, y], i) => { place(KT.willow(i + 8), x, y, { k: 'tree', kind: 'willow', amp: 2 }); blockC(x, y - 4, 10); });
        const SHR = Array.from({ length: 5 }, (_, i) => ART.shrub(i + 1)); scatter(SHR, 24, [80, 300, 1000, Hh - 60], { br: 10 }, (x, y) => !inR(x, y, NAKA) && !inR(x, y, PLAZA) && !inR(x, y, ENT) && !(x > 900 && x < RIVER), 9);
        [[524, 1620], [676, 1620], [524, 880], [676, 880]].forEach(([x, y]) => { place(ART.chochin('#e0402e'), x, y - 30, { glow: { dy: -14, r: 8, c: '255,140,90', a: .12 } }); });
        place(ART.cat(), 860, 1420); },
      miniBlocks: [[360, 176, 840, 356], [420, 800, 780, 850], [440, 1660, 760, 1700], [255, 360, 345, 470]],
      strings: [[540, 920, 540, 1420, 80, 12, ['#e8402e', '#f6e8c8']], [660, 920, 660, 1420, 80, 12, ['#e8402e', '#f6e8c8']], [430, 400, 770, 400, 90, 9, ['#f6e8c8', '#e8402e']]],
      marks: [{ x: 600, y: 330, k: 'templo' }, { x: 600, y: 1200, k: 'ciudad' }, { x: 600, y: Hh - 20, k: 'aldea' }],
      spots: { templo: [660, 400], plaza: [540, 640], calle: [600, 1200], puerta: [640, 1600], rio: [1000, 1100] },
      doves: [[560, 500, 12, 90]],
      regionAt: (x, y) => ({ name: y < 372 ? 'Sensō-ji' : y < 790 ? 'Plaza del incensario' : y < 870 ? 'Puerta Hōzōmon' : x > 900 ? 'Orilla del Sumida' : y > 1620 ? 'Kaminarimon' : 'Calle Nakamise' }),
      doors: [{ x: 600, y: 368, r: 18, town: 'hondo-asakusa', label: 'Entrar a Sensō-ji' }],
      npcs: [
        { id: 'vendedor', name: 'Señor Kenji', look: 'vendedor', x: 560, y: 1100, lines: ['Me quedan dos pastelitos de paloma. ¡Y un ala!', { kaito: '¿Solo un ala?' }, 'Las palomas de verdad han descubierto el puesto.'] },
        { id: 'jinriki', name: 'Goro el del carrito', look: 'jinriki', x: 835, y: 1507, lines: ['Mi rueda olvidó su nombre. Llevo toda la mañana probando palabras.', { kaito: '¿Y si la llamas por el ruido que hacía?' }, '¡Traqueteo! Mira, samurái… Acaba de dar media vuelta.'] },
        { id: 'turista', name: 'Aya', look: 'turista', x: 660, y: 620, wander: [[640, 560], [520, 650], [680, 660]], lines: ['Dicen que si te echas el humo del incienso en la cabeza te vuelves más lista.', { kaito: '¿Y funciona?' }, 'Hoy me acordé de cerrar los ojos. ¡Eso ya es un avance!'] },
        { id: 'monje', name: 'Monje Kōun', look: 'monje', x: 700, y: 392, lines: ['La diosa Kannon de este templo nunca se muestra. Está guardada en un relicario de oro desde hace mil años.', 'Escucha con el corazón, no con los oídos.'] },
        { id: 'nina', name: 'Mei', look: 'nina', x: 610, y: 1400, wander: [[590, 1350], [610, 1460], [600, 1560]], lines: ['¿Te has fijado en el farol de la puerta? Es más alto que tres personas juntas.', { kaito: '¿Cómo lo has medido?' }, 'Nos subimos uno encima del otro. La próxima vez me toca arriba.'] }
      ],
      acts: [
        { x: 600, y: 612, r: 36, label: 'Incienso', talk: (say) => K.rpgMapa.acts.incense(say) },
        { x: 400, y: 590, r: 30, label: 'Purificarse', talk: (say) => K.rpgMapa.acts.purify(say) },
        { x: 800, y: 580, r: 26, label: 'Sacar omikuji', talk: (say) => K.rpgMapa.acts.omikuji(say) },
        { x: 860, y: 490, r: 26, label: 'Leer las tablillas', talk: (say) => say('', 'Cientos de tablillas de madera con deseos: «Que mi abuela se cure», «Aprender inglés», «Que vuelva el sonido a Asakusa».') },
        { x: 600, y: 1650, r: 40, label: 'Mirar el farol', talk: (say) => say('', 'El gran farol rojo dice 雷門, Kaminarimon: «Puerta del Trueno». A los lados vigilan Fūjin, dios del viento, y Raijin, dios del trueno.') },
        { x: 600, y: 860, r: 30, label: 'Mirar las sandalias', talk: (say) => say('', 'Dos sandalias de paja enormes cuelgan en la puerta. Dicen que asustan a los demonios: «¡Si sus sandalias son así, imagina el tamaño del guardián!».') },
        { x: 160, y: 392, r: 34, label: 'Tocar la campana', talk: (say, h, sc) => { sc.scare(); return K.rpgMapa.acts.bell(say, '¡GOOONG! Las palomas de la plaza salen volando todas a la vez.'); } }
      ]
    });
  };
})();
