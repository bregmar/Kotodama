// Kotodama: escenario bonito para los minijuegos de la Fiesta (G.FZ_DRESS). Diseño original.
// Se aplica solo a cada minijuego (sin tocar su mecánica):
//  · cielo pintado: domo con degradado + franja panorámica con nubes, montañas en capas (Fuji a lo lejos), sol o luna;
//  · suelo con textura según su color (pasto con flores, tierra, arena, nieve, losas con musgo, tablones);
//  · alrededor del área de juego: bosque y jardín (cerezos, cedros, pinos, arces, arbustos, rocas, faroles de piedra)
//    juntados en 2 mallas, sin tapar a la cámara, y suelo hasta el horizonte;
//  · vida: pétalos, hojas de arce, nieve o luciérnagas según la hora.
// Pocas llamadas de dibujo (pensado para iPad). Los minijuegos ya rehechos a mano quedan fuera (SKIP).
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
const D = G.FZ_DRESS = { on: localStorage.kFzDress !== '0' };
// minijuegos con escenario propio hecho a mano (otros hilos): no se tocan
const SKIP = { g: ['shinkansen', 'pachinko', 'cucharon', 'tako', 'campana', 'bola', 'memoria', 'incienso', 'hanabi', 'pesca', 'sumo', 'kane'], d: ['zen', 'tronco', 'sushi'], s: ['yabusame'] };
// ajustes por minijuego: sky = solo cielo (juegos en las nubes), noLife = sin partículas, far = solo bosque lejano
const CFG = { 'g:matcha': { noLife: 1 }, 'g:zabuton': { noLife: 1 }, 'g:nubes': { sky: 1 }, 'g:toriicielo': { sky: 1, noFuji: 1 }, 'g:arbol': { far: 1 }, 'g:ojos': { sky: 1 }, 'g:shinkansen': { far: 1, noFuji: 1, fog: [90, 300] }, 'g:taiko': { sky: 1 } };
const keyOf = (M) => { if (!M) return null; for (const [t, O] of [['g', G.FZ_MINI], ['e', G.FZ_TEAM], ['d', G.FZ_DUEL], ['s', G.FZ_SOLO]]) for (const k in (O || {})) if (O[k] === M) return t + ':' + k; return null; };
D.key = () => keyOf(G.FZ_CURM);
D.skip = () => { const k = D.key(); if (!k) return false; const [t, n] = k.split(':'); return (SKIP[t] || []).includes(n) || (G.FZ_CURM && G.FZ_CURM.noDress); };

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ctex = (cv, rep) => { const TH = T(), t = new TH.CanvasTexture(cv); t.colorSpace = TH.SRGBColorSpace || 'srgb'; if (rep) { t.wrapS = t.wrapT = 1000; t.anisotropy = 4; } return t; };
const col = (h) => new (T().Color)(h);
const hex = (c) => '#' + c.getHexString();
const mix = (a, b, k) => col(a).lerp(col(b), k);
const css = (c, a = 1) => { const h = parseInt(c.getHexString(), 16); return `rgba(${h >> 16},${(h >> 8) & 255},${h & 255},${a})`; }; // en sRGB (Color guarda lineal)
const lum = (h) => { const c = col(h); return .3 * c.r + .59 * c.g + .11 * c.b; };
// ruido suave y periódico (para crestas de montaña que cierran la vuelta)
const ridge = (seed, oct) => { const ph = []; for (let k = 0; k < oct.length; k++) ph.push(seed * 7.13 + k * 1.91 + Math.random() * 6.28); return (u) => { let s = 0; oct.forEach(([f, a], k) => { s += Math.sin(u * 6.2832 * f + ph[k]) * a; }); return s; }; };

// ---------- tema según el cielo y el suelo ----------
const theme = (cols, floorCol) => { const top = col(cols[0]); const L = lum(cols[0]);
  if (L < .22) return 'night'; if (floorCol != null && kindOf(floorCol) === 'snow') return 'snow';
  if (top.r > top.b * 1.15 && top.r > .75) return 'sunset'; return 'day'; };

// ---------- cielo: domo con degradado + franja panorámica ----------
const BAND = { R: 300, top: 150, bot: -60 }; // la franja cubre de −11° a +26° de elevación
const domeTex = (cols, th) => { const cv = canvas(4, 512), g = cv.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 512);
  if (th === 'night') { gr.addColorStop(0, '#0b0f2e'); gr.addColorStop(.35, cols[0]); gr.addColorStop(.5, cols[1]); gr.addColorStop(1, cols[1]); }
  else { gr.addColorStop(0, hex(mix(cols[0], '#1f5fd0', .25))); gr.addColorStop(.3, cols[0]); gr.addColorStop(.46, cols[1]); gr.addColorStop(.5, cols[1]); gr.addColorStop(1, cols[1]); }
  g.fillStyle = gr; g.fillRect(0, 0, 4, 512); return ctex(cv); };
const cloud = (g, x, y, w, h, lit, shade, rim) => { // cúmulo: bolas suaves, base plana, sombra abajo y borde iluminado
  const n = Math.round(rnd(7, 13)), bs = []; for (let k = 0; k < n; k++) { const t = k / (n - 1), r = h * rnd(.45, .8) * (1 - Math.abs(t - .5) * .9); bs.push([x + (t - .5) * w * .85 + rnd(-.05, .05) * w, y - r * rnd(.35, .75), r]); }
  g.save(); g.beginPath(); g.rect(x - w, y - h * 3, w * 2, h * 3 + h * .08); g.clip();
  bs.forEach(([bx, by, r]) => { const gr = g.createRadialGradient(bx, by + r * .35, r * .1, bx, by + r * .2, r * 1.05); gr.addColorStop(0, css(shade, .95)); gr.addColorStop(.75, css(shade, .9)); gr.addColorStop(1, css(shade, 0)); g.fillStyle = gr; g.beginPath(); g.arc(bx, by + r * .2, r * 1.05, 0, 7); g.fill(); });
  bs.forEach(([bx, by, r]) => { const gr = g.createRadialGradient(bx - r * .25, by - r * .35, r * .05, bx, by - r * .1, r * .95); gr.addColorStop(0, css(rim, 1)); gr.addColorStop(.45, css(lit, .95)); gr.addColorStop(1, css(lit, 0)); g.fillStyle = gr; g.beginPath(); g.arc(bx, by - r * .1, r * .95, 0, 7); g.fill(); });
  g.restore(); };
const bandTex = (cols, th) => { const W = 4096, H = 768, cv = canvas(W, H), g = cv.getContext('2d'), span = BAND.top - BAND.bot, hy = H * BAND.top / span;
  const rowOf = (deg) => H * (BAND.top - Math.tan(deg * Math.PI / 180) * BAND.R) / span; // fila de la franja para una elevación
  const mid = col(cols[1]), bot = col(cols[2]), night = th === 'night', sunset = th === 'sunset', snow = th === 'snow';
  const wrap = (fn) => { fn(0); g.save(); g.translate(W, 0); fn(W); g.restore(); g.save(); g.translate(-W, 0); fn(-W); g.restore(); };
  // brillo del horizonte y sol / luna
  { const gr = g.createLinearGradient(0, rowOf(14), 0, hy); gr.addColorStop(0, css(bot, 0)); gr.addColorStop(1, css(bot, night ? .25 : .55)); g.fillStyle = gr; g.fillRect(0, rowOf(14), W, hy - rowOf(14)); }
  const sx = W * .53, sy = rowOf(sunset ? 4 : night ? 17 : 11);
  if (night) { const gr = g.createRadialGradient(sx, sy, 0, sx, sy, 160); gr.addColorStop(0, 'rgba(255,250,225,.55)'); gr.addColorStop(1, 'rgba(255,250,225,0)'); g.fillStyle = gr; g.fillRect(sx - 160, sy - 160, 320, 320);
    g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(sx, sy, 34, 0, 7); g.fill(); g.fillStyle = 'rgba(200,195,170,.35)'; [[-10, -8, 9], [12, 6, 7], [-4, 14, 5]].forEach(([a, b, r]) => { g.beginPath(); g.arc(sx + a, sy + b, r, 0, 7); g.fill(); });
    for (let k = 0; k < 900; k++) { const y = rnd(0, rowOf(4)), a = rnd(.25, 1) * (1 - y / hy * .7); g.fillStyle = `rgba(255,255,${Math.round(rnd(200, 255))},${a})`; const r = Math.random() < .06 ? 1.8 : .9; g.fillRect(rnd(0, W), y, r, r); } }
  else { const R0 = sunset ? 520 : 420, gr = g.createRadialGradient(sx, sy, 0, sx, sy, R0); const sc = sunset ? col('#fff1c0') : col('#fffbea'); gr.addColorStop(0, css(sc, .95)); gr.addColorStop(.06, css(sc, .8)); gr.addColorStop(.25, css(sunset ? col('#ffb070') : bot, .35)); gr.addColorStop(1, css(bot, 0)); g.fillStyle = gr; g.fillRect(sx - R0, sy - R0, R0 * 2, R0 * 2);
    g.fillStyle = css(sc, 1); g.beginPath(); g.arc(sx, sy, sunset ? 44 : 26, 0, 7); g.fill(); }
  // nubes (de día con base gris azulada; al atardecer rosadas; de noche casi invisibles)
  const lit = night ? mix('#3a3f6a', cols[1], .3) : sunset ? col('#ffe3c8') : col('#ffffff'), shade = night ? mix('#1c1f40', cols[0], .4) : sunset ? mix('#c06a7a', cols[1], .35) : mix('#9fb3cf', cols[1], .35), rim = night ? col('#8890c0') : sunset ? col('#fff0a0') : col('#ffffff');
  const NC = night ? 10 : 34; for (let k = 0; k < NC; k++) { const e = Math.pow(Math.random(), 1.6) * 18 + 2.5, y = rowOf(e), s = .35 + e / 18; const x = rnd(0, W);
    if (Math.abs(x - sx) < 120 && Math.abs(y - sy) < 80 && !night) continue; wrap((dx) => cloud(g, x, y, rnd(160, 420) * s, rnd(50, 95) * s, lit, shade, rim)); }
  for (let k = 0; k < (night ? 4 : 10); k++) { const y = rowOf(rnd(1.5, 9)), x = rnd(0, W), w = rnd(300, 800); const gr = g.createLinearGradient(0, y - 6, 0, y + 6); gr.addColorStop(0, css(lit, 0)); gr.addColorStop(.5, css(lit, night ? .12 : .45)); gr.addColorStop(1, css(lit, 0)); g.fillStyle = gr; wrap(() => { g.beginPath(); g.ellipse(x, y, w / 2, 7, 0, 0, 7); g.fill(); }); }
  // montañas en capas con perspectiva aérea (la más lejana casi del color del cielo)
  const tone = night ? ['#2a2d55', '#1e2146', '#141632'] : sunset ? ['#b98aa0', '#8a6a86', '#5a4a5e'] : snow ? ['#a9bcd6', '#8ea6c4', '#6f8aa8'] : ['#8eaad0', '#6e8fb5', '#4f7a6a'];
  const layers = [{ h: 6.5, base: .4, c: mix(tone[0], cols[1], .45), f: ridge(1, [[2, .5], [5, .3], [11, .15], [23, .06]]), snowy: !sunset },
    { h: 4.2, base: .2, c: mix(tone[1], cols[1], .3), f: ridge(2, [[3, .45], [7, .3], [17, .15], [37, .06]]) },
    { h: 2.4, base: 0, c: mix(tone[2], cols[1], .18), f: ridge(3, [[4, .4], [9, .3], [21, .2], [53, .08]]), trees: !night }];
  layers.forEach((L, li) => { const pts = []; for (let x = 0; x <= W; x += 4) { const u = x / W; let e = L.base + (L.f(u) * .5 + .55) * L.h;
      if (li === 0) { const d = Math.abs(u - .44); e = Math.max(e, (1 - Math.min(1, d / .055)) * 9.5 * (d < .006 ? .985 : 1)); } // Fuji
      pts.push([x, rowOf(Math.max(-1, e))]); }
    const top = Math.min(...pts.map(p => p[1])), gr = g.createLinearGradient(0, top, 0, hy + 30); gr.addColorStop(0, css(mix(L.c, '#ffffff', night ? 0 : .06))); gr.addColorStop(.7, css(L.c)); gr.addColorStop(1, css(mix(L.c, cols[1], .7)));
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, H); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(W, H); g.closePath(); g.fill();
    if (L.snowy) { g.save(); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.lineTo(W, 0); g.lineTo(0, 0); g.closePath(); g.restore();
      g.fillStyle = night ? 'rgba(200,210,255,.35)' : 'rgba(255,255,255,.92)'; const sl = rowOf(L.base + L.h * .92); const fy = rowOf(8.1);
      for (let i = 1; i < pts.length; i++) { const [x, y] = pts[i]; const lim = (Math.abs(x / W - .44) < .05) ? fy + 6 * Math.sin(x * .3) + 6 : sl + 4 * Math.sin(x * .2); if (y < lim) g.fillRect(x - 2, y, 4.5, lim - y); } }
    if (L.trees) { g.fillStyle = css(mix(L.c, '#1d3a2a', .35)); for (let i = 0; i < pts.length; i += 2) { const [x, y] = pts[i]; if (Math.random() < .55) { const h = rnd(5, 13); g.beginPath(); g.moveTo(x - h * .35, y + 3); g.lineTo(x, y - h); g.lineTo(x + h * .35, y + 3); g.fill(); } } }
    if (night && li === 2) for (let k = 0; k < 60; k++) { const i = Math.floor(rnd(0, pts.length)), [x, y] = pts[i]; g.fillStyle = `rgba(255,${Math.round(rnd(170, 220))},120,${rnd(.5, 1)})`; g.fillRect(x, y + rnd(4, 30), 2, 2); } });
  // niebla en la base (se funde con la niebla de la escena)
  { const gr = g.createLinearGradient(0, rowOf(2.2), 0, hy + 4); gr.addColorStop(0, css(mid, 0)); gr.addColorStop(1, css(mid, .85)); g.fillStyle = gr; g.fillRect(0, rowOf(2.2), W, hy + 4 - rowOf(2.2)); g.fillStyle = css(mid); g.fillRect(0, hy + 4, W, H); }
  const t = ctex(cv); t.wrapS = 1000; t.repeat.x = -1; return t; };
const sky = (sc, cols, th) => { const TH = T(), g = new TH.Group(); g.name = 'fzDressSky';
  const dm = new TH.Mesh(new TH.SphereGeometry(340, 24, 16), new TH.MeshBasicMaterial({ map: domeTex(cols, th), side: TH.BackSide, fog: false, depthWrite: false, toneMapped: false }));
  const bd = new TH.Mesh(new TH.CylinderGeometry(BAND.R, BAND.R, BAND.top - BAND.bot, 64, 1, true), new TH.MeshBasicMaterial({ map: bandTex(cols, th), side: TH.BackSide, transparent: true, fog: false, depthWrite: false, toneMapped: false }));
  bd.position.y = (BAND.top + BAND.bot) / 2; [dm, bd].forEach((m, i) => { m.renderOrder = -100 + i; m.frustumCulled = false; m.userData.dz = 1; g.add(m); });
  dm.onBeforeRender = (r, s, cam) => { g.position.copy(cam.position); g.updateMatrixWorld(true); };
  g.userData.dz = 1; sc.add(g); return g; };

// ---------- suelo con textura (color real pintado, no teñido) ----------
const kindOf = (c) => { const h = {}; col(c).getHSL(h, 'srgb'); if (h.l > .8 && h.s < .35) return 'snow'; if (h.s < .16 && h.l > .25) return 'stone'; if (h.h > .16 && h.h < .45 && h.s > .2) return 'grass'; if (h.l < .3) return 'wood'; return 'sand'; };
// Una baldosa continua por color. El muestreo no depende del orden de los minijuegos
// ni consume el generador que reparte objetivos y premios.
const TEX = new Map();
const groundTex = (c) => {
  const base = col(c), id = base.getHex(), k = kindOf(c);
  if (TEX.has(id)) return TEX.get(id);
  const S = 512, cv = canvas(S, S), g = cv.getContext('2d'), hsl = {};
  base.getHSL(hsl, 'srgb');
  let seed = id ^ 0x278d45;
  const rand = (a, b) => a + (b - a) * ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const tone = (l, s = 0, h = 0) => {
    const q = base.clone();
    q.setHSL((hsl.h + h + 1) % 1, Math.max(0, Math.min(1, hsl.s + s)), Math.max(0, Math.min(1, hsl.l + l)), 'srgb');
    return hex(q);
  };
  const wrap = (x, y, r, paint) => {
    paint(x, y);
    const dx = x < r ? S : x > S - r ? -S : 0, dy = y < r ? S : y > S - r ? -S : 0;
    if (dx) paint(x + dx, y);
    if (dy) paint(x, y + dy);
    if (dx && dy) paint(x + dx, y + dy);
  };
  const oval = (x, y, a, b, rot, fill) => {
    g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, a, b, rot, 0, 6.284); g.fill();
  };
  const wash = (x, y, r, color, alpha) => wrap(x, y, r, (u, v) => {
    const grad = g.createRadialGradient(u, v, 0, u, v, r);
    grad.addColorStop(0, css(col(color), alpha)); grad.addColorStop(1, css(col(color), 0));
    g.fillStyle = grad; g.fillRect(u - r, v - r, 2*r, 2*r);
  });
  g.fillStyle = hex(base); g.fillRect(0, 0, S, S);
  if (k === 'stone') {
    // Granito con cantos cortados, junta en sombra y reflejo en el bisel de arriba.
    g.fillStyle = tone(-.17, -.05, .025); g.fillRect(0, 0, S, S);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) {
      const w = S / 4, h = S / 5, x = i*w + (j % 2)*w*.5, y = j*h;
      const tint = rand(-.055, .035), cut = rand(3, 9);
      for (const u of x+w > S ? [x, x-S] : [x]) {
        const slab = (dx, dy, f) => {
          g.fillStyle = f; g.beginPath();
          g.moveTo(u+cut, y+dy); g.lineTo(u+w-5, y+dy); g.lineTo(u+w-dx, y+6);
          g.lineTo(u+w-dx, y+h-cut); g.lineTo(u+w-cut, y+h-4); g.lineTo(u+5, y+h-4);
          g.lineTo(u+dx, y+h-10); g.lineTo(u+dx, y+cut); g.fill();
        };
        slab(1, 1, tone(.095)); slab(2, 3.5, tone(tint));
      }
    }
  } else if (k === 'wood') {
    for (let j = 0; j < 7; j++) {
      const h = S/7, y = h*j, join = rand(24, S-24);
      g.fillStyle = tone(rand(-.035,.045)); g.fillRect(0, y, S, h);
      g.fillStyle = 'rgba(25,11,34,.55)'; g.fillRect(0, y, S, 3); g.fillRect(join, y, 2, h);
      g.fillStyle = 'rgba(255,205,141,.24)'; g.fillRect(0, y+3, S, 2);
      for (let i = 0; i < 32; i++) {
        const v = y+rand(8,h-5), amp = rand(1,4);
        g.strokeStyle = i%3 ? 'rgba(27,12,32,.18)' : 'rgba(255,199,133,.1)';
        g.beginPath();
        for (let x = 0; x <= S; x+=8) g.lineTo(x, v+amp*Math.sin(x*Math.PI/128+j));
        g.stroke();
      }
      for (const x of [join-7,join+9]) for (const v of [y+13,y+h-10]) oval(x,v,1.7,1.7,0,'#2e1c1b');
    }
  }
  const meadow = k === 'grass', snow = k === 'snow';
  for (let i = 0; i < 26; i++) {
    const cool = i%2;
    const color = meadow ? tone(cool ? -.14 : .12, .09, cool ? .064 : -.05) :
      snow ? (cool ? '#97b7e9' : '#fffdf1') : tone(cool ? -.12 : .08, 0, cool ? -.015 : .015);
    wash(rand(0,S),rand(0,S),rand(50,145),color,meadow ? .54 : .29);
  }
  if (meadow) {
    // Matas en pequeños mechones curvados, con envés frío y puntas iluminadas.
    const leaves = [tone(-.115, .08, .05), tone(-.045,.08,.018), tone(.07,.09,-.03), tone(.135,.1,-.05)];
    for (let i = 0; i < 1450; i++) {
      const x = rand(0,S), y = rand(0,S), size = rand(3,11), wind = Math.sin((x+2*y)*Math.PI/128)*.36;
      const tint = rand(0,1) < .52 ? 0 : 1;
      wrap(x,y,16,(u,v) => {
        g.globalAlpha = .56;
        for (let j = -1; j <= 1; j++) {
          const ax = (j*.7 + wind)*size, ay = size*(1-.35*Math.abs(j));
          g.fillStyle = leaves[tint+j+1]; g.beginPath(); g.moveTo(u-2,v);
          g.quadraticCurveTo(u-3+ax*.25,v-ay*.55,u+ax,v-ay);
          g.quadraticCurveTo(u+ax*.6+2,v-ay*.4,u+2,v); g.fill();
        }
      });
    }
    g.globalAlpha = 1;
    for (let i = 0; i < 8; i++) {
      const x = rand(0,S), y = rand(0,S), color = ['#fff6ba','#fffdf2','#ffbdba'][i%3];
      for (let j = 0; j < (i%3)+1; j++) {
        const u = (S+x+rand(-18,18))%S, v = (S+y+rand(-15,15))%S, r = rand(2,3.5);
        wrap(u,v,12,(a,b) => {
          oval(a,b+3,r*2,r*1.5,0,'rgba(22,78,48,.42)');
          for (let t = 0; t < 5; t++) {
            const angle = t*1.25664;
            oval(a+Math.cos(angle)*r,b+Math.sin(angle)*r,r,r*.65,angle,color);
          }
          oval(a,b,r*.7,r*.7,0,'#ffae31');
        });
      }
    }
  } else if (snow || k === 'sand') {
    // Huellas de viento y crestas redondeadas. Contraste menor que las marcas jugables.
    for (let i = 0; i < 78; i++) {
      const w = rand(6,32), a = rand(-.45,.12);
      wrap(rand(0,S),rand(0,S),36,(x,y) => {
        oval(x,y+2,w,2.2,a,snow ? 'rgba(85,132,185,.13)' : 'rgba(149,69,49,.13)');
        oval(x,y,w*.88,1.5,a,'rgba(255,252,212,.22)');
      });
    }
  }
  if (!meadow && k !== 'wood') {
    for (let i = 0; i < 2850; i++) {
      g.fillStyle = i%2 ? 'rgba(255,252,224,.24)' : 'rgba(72,52,76,.11)';
      g.fillRect(rand(0,S-3),rand(0,S-2),rand(.9,3),rand(.8,2));
    }
  }
  const tex = ctex(cv, 1);
  // Las escenas se encargan de liberar cada clon. Acotar el número de lienzos retenidos.
  if (TEX.size >= 8) TEX.delete(TEX.keys().next().value);
  TEX.set(id,tex); return tex;
};
// Tatami y shōji para los cuartos japoneses.
D.tatami = (w, d) => { const TH = T(), S = 512, cv = canvas(S, S), g = cv.getContext('2d'); g.fillStyle = '#cfc58a'; g.fillRect(0, 0, S, S);
  const mat = (x, y, mw, mh, vert) => { g.fillStyle = '#d2c98e'; g.fillRect(x, y, mw, mh); g.strokeStyle = 'rgba(120,120,50,.28)'; g.lineWidth = 1.5; if (vert) for (let xx = x + 2; xx < x + mw; xx += 4) { g.beginPath(); g.moveTo(xx, y); g.lineTo(xx, y + mh); g.stroke(); } else for (let yy = y + 2; yy < y + mh; yy += 4) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + mw, yy); g.stroke(); }
    const gr = g.createLinearGradient(x, y, x + mw, y + mh); gr.addColorStop(0, 'rgba(255,255,220,.12)'); gr.addColorStop(1, 'rgba(90,110,40,.12)'); g.fillStyle = gr; g.fillRect(x, y, mw, mh); g.fillStyle = '#2b2a28'; if (vert) { g.fillRect(x, y, 7, mh); g.fillRect(x + mw - 7, y, 7, mh); } else { g.fillRect(x, y, mw, 7); g.fillRect(x, y + mh - 7, mw, 7); } };
  mat(0, 0, 256, 512, 1); mat(256, 0, 256, 256, 0); mat(256, 256, 256, 256, 0); const t = ctex(cv, 1); t.repeat.set(w / 3.6, d / 3.6); return new TH.MeshStandardMaterial({ color: 0xffffff, map: t, roughness: .9 }); };
D.shoji = (w, h) => { const TH = T(), cv = canvas(256, 512), g = cv.getContext('2d'); g.fillStyle = '#fbf6e8'; g.fillRect(0, 0, 256, 512); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, 'rgba(255,240,200,.25)'); gr.addColorStop(1, 'rgba(200,180,140,.18)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  g.fillStyle = '#6b4a2a'; for (let x = 0; x <= 256; x += 64) g.fillRect(x - 3, 0, 6, 512); for (let y = 0; y <= 512; y += 85) g.fillRect(0, y - 3, 256, 6); g.fillRect(0, 0, 12, 512); g.fillRect(244, 0, 12, 512); g.fillRect(0, 430, 256, 82); g.fillStyle = '#5a3d22'; g.fillRect(0, 430, 256, 6);
  const t = ctex(cv, 1); t.repeat.set(w / 2.4, 1); return new TH.MeshStandardMaterial({ color: 0xffffff, map: t, roughness: .85, emissive: 0x302818, emissiveIntensity: .15 }); };
D.kind = kindOf;
D.floorMat = (c, size = 60) => { const TH = T(); if (!D.on || D.skip()) return null; const t = groundTex(c).clone(); t.needsUpdate = true; const rep = size / (kindOf(c) === 'stone' ? 5 : kindOf(c) === 'wood' ? 4 : 7); t.repeat.set(rep, rep);
  const m = new TH.MeshStandardMaterial({ color: 0xffffff, map: t, roughness: kindOf(c) === 'snow' ? .55 : .95 }); m.userData.fzCol = c; return m; };

// ---------- bosque y jardín alrededor (se mide la escena en el 2.º cuadro) ----------
const treeGeo = (kind, th) => { const FX2 = G.FZ_FX2; if (!FX2) return null; let o;
  if (kind === 'sakura') o = FX2.sakura(); else if (kind === 'maple') o = FX2.maple(th === 'sunset' ? undefined : [0xe8331c, 0xff7a1f, 0xffb52a]);
  else if (kind === 'pine') o = FX2.pine(th === 'snow' ? 0x5f8a72 : 0x2f6b3a); else if (kind === 'cedar') o = FX2.cedar(th === 'snow' ? 0x7fa597 : th === 'night' ? 0x1f4a38 : pick([0x2a6e43, 0x2f7a48, 0x3a8150]));
  else if (kind === 'bush') o = FX2.bush(pick([0x3f9a3a, 0x4aa040, 0x2f8a3a]), Math.random() < .5 ? pick([0xff6fa8, 0xffffff, 0xd9a1ff]) : null); else if (kind === 'rocks') o = FX2.rocks();
  else if (kind === 'lantern') { const B = FX2.B(), s = 0xb7b0a2; B.add('box', 0, .08, 0, .8, .16, .8, s).add('cyl6', 0, .55, 0, .22, .8, .22, s).add('box', 0, .98, 0, .62, .08, .62, s).add('box', 0, 1.2, 0, .46, .36, .46, 0xfff0c0).add('cone4', 0, 1.6, 0, .95, .42, .95, s, Math.PI / 4).add('sph', 0, 1.86, 0, .16, .16, .16, s); return B.geometry({ ao: true }); }
  if (!o) return null; const m = o.children[0]; return m && m.geometry; };
const SETS = { day: [['sakura', 3], ['cedar', 3], ['pine', 2], ['bush', 3], ['rocks', 1], ['maple', 1]], sunset: [['maple', 4], ['pine', 2], ['cedar', 2], ['bush', 2], ['rocks', 1]], snow: [['cedar', 5], ['pine', 3], ['rocks', 1]], night: [['cedar', 4], ['pine', 2], ['bush', 2], ['sakura', 1]] };
const wpick = (L) => { const s = L.reduce((a, b) => a + b[1], 0); let r = Math.random() * s; for (const [k, w] of L) { if ((r -= w) <= 0) return k; } return L[0][0]; };
// Parterres bajos fuera de la zona jugable. Tamaños en unidades del escenario,
// calculados para dejar libre la cuerda, las cartas y la plataforma de hielo.
const GARDEN = {
  'd:cuerda':   { edge: 4.9, back: -3.7, front: 2.6, hue: [0xff7280,0xffd44d,0xfff6db] },
  'd:karuta':   { edge: 3.9, back: -3.6, front: 2.7, hue: [0xea85c8,0xffb6d4,0xfffbef] },
  's:kakigori': { edge: 3.3, back: -4.3, front: 2.9, hue: [0x94bbff,0xc799ff,0xfffcf8] }
};
function garden(sc, spec, FX2) {
  const TH = T(), B = FX2.B(), {edge,back,front,hue} = spec;
  const sky = new TH.SphereGeometry(.5,7,5).toNonIndexed();
  const shade = canvas(512,512), ink = shade.getContext('2d');
  let seed = hue[0];
  const roll = () => ((seed = (Math.imul(1664525,seed)+1013904223) >>> 0)/4294967296);
  const shadow = (x,z,r) => {
    const u = 256+(x+.08)*32, v = 256+(z+.07)*32, d = r*32;
    const a = ink.createRadialGradient(u,v,0,u,v,d);
    a.addColorStop(0,'#26341f9e'); a.addColorStop(.57,'#36543158'); a.addColorStop(1,'#17321a00');
    ink.fillStyle = a; ink.fillRect(u-d,v-d,d*2,d*2);
  };
  const sprig = (x,z,y,h,i) => {
    const a = roll()*6.28, color = hue[i%3];
    B.add('ico',x,y+h*.33,z,.21,h*.55,.076,0x398347,a,0,.48);
    B.add('ico',x,y+h*.45,z,.24,h*.44,.086,0x89c440,a+1,0,-.49);
    const r = .061+roll()*.03;
    for (let q=0;q<5;q++) {
      const u = a+q*1.25664;
      B.add('ico',x+Math.cos(u)*r,y+h,z+Math.sin(u)*r,r*1.8,r,r*1.45,color,-u,0,.22);
    }
    B.add('ico',x,y+h+.024,z,r*1.25,r,r*1.25,0xffbc23);
  };
  for (const side of [-1,1]) {
    for (let j=0;j<12;j++) {
      const x = side*(1.7+j*.53), z = back-roll()*1.2, h = .45+roll()*.64;
      shadow(x,z,1.23);
      B.add(sky,x,.06,z,1.74,h*1.67,1.56,0x307836);
      B.add(sky,x+.12,h*.48,z+.1,1.26,h*1.1,1.18,j%2 ? 0x65ab34 : 0x91c631);
      for (let i=0;i<4;i++) sprig(x+roll()-.5,z+.58,h*.48,.12+roll()*.16,j);
    }
    for (let i=0;i<32;i++) {
      const x = side*(edge+.08+roll()*1.1), z = back+roll()*(front-back);
      shadow(x,z,.46); sprig(x,z,0,.14+roll()*.2,i);
    }
    for (let i=0;i<24;i++) {
      const x = side*(.6+roll()*3.8), z = front+.75*roll()+.8/(.5+x*x);
      const h = .14+roll()*.15;
      shadow(x,z,.35);
      if (i%4===0) sprig(x,z,0,h,i);
      for (let j=0;j<5;j++) {
        B.add('ico',x+roll()*.25,0,z+roll()*.17,.067,h*(.72+roll()),.095,
          [0x409833,0x71bc39,0xb4d947][j%3],0,.12,j*.32-.65);
      }
    }
  }
  const mesh = B.mesh({cast:false, m:{flatShading:false}});
  const contact = new TH.Mesh(new TH.PlaneGeometry(16,16),new TH.MeshBasicMaterial({
    transparent:true,depthWrite:false,map:ctex(shade)
  }));
  contact.rotation.x = -Math.PI/2; contact.position.y = .008;
  contact.userData.dz = mesh.userData.dz = 1;
  sc.add(contact,mesh);
}
const around = (st, sc, th, cfg) => { const TH = T(), FX = G.FZ_FX, FX2 = G.FZ_FX2; if (!FX2) return; sc.updateMatrixWorld(true);
  const box = new TH.Box3(), b = new TH.Box3(); let floor = null, floorBox = null, any = 0; const roads = [];
  sc.traverse(o => { if (o.userData && o.userData.dz) return; if (!o.isMesh || !o.visible) return; let p = o, skip = false; while (p) { if (p.userData && p.userData.dz) { skip = true; break; } p = p.parent; } if (skip) return;
    b.setFromObject(o); if (!isFinite(b.min.x) || !isFinite(b.max.x)) return; const sx = b.max.x - b.min.x, sz = b.max.z - b.min.z, sy = b.max.y - b.min.y;
    if ((sx > 34 || sz > 34) && sy < 2 && b.max.y < 1.2 && b.max.y > -1.5) { if (!floor || sx * sz > (floorBox.max.x - floorBox.min.x) * (floorBox.max.z - floorBox.min.z)) { floor = o; floorBox = b.clone(); } return; }
    if (sx > 160 || sz > 160) return; box.union(b); any++;
    // caminos y pistas lisas (tierra, arena, pasto, nieve): les damos textura sin cambiar su forma
    const mt = o.material, gt = o.geometry && o.geometry.type; if ((gt === 'BoxGeometry' || gt === 'PlaneGeometry') && mt && mt.isMeshStandardMaterial && !mt.map && !mt.vertexColors && (sx > 6 || sz > 6) && sy < .7 && b.max.y < .8 && b.min.y > -1) {
      const hc = mt.color.getHex(), kd = kindOf(hc); if (kd === 'sand' || kd === 'grass' || kd === 'snow') roads.push([o, hc, sx, sz]); } });
  roads.forEach(([o, hc, sx, sz]) => { const m2 = D.floorMat(hc, 7); if (!m2) return; m2.map.repeat.set(Math.max(1, sx / 7), Math.max(1, sz / 7)); o.material = m2; });
  if (!any) return; const c = box.getCenter(new TH.Vector3()), hx = Math.max(5, (box.max.x - box.min.x) / 2), hz = Math.max(5, (box.max.z - box.min.z) / 2);
  const fc = floor && floor.material && (floor.material.userData.fzCol != null ? floor.material.userData.fzCol : floor.material.color && floor.material.color.getHex());
  const grounded = !!floor && !cfg.sky; if (!grounded) return { c, hx, hz };
  const y0 = floorBox.max.y;
  const flowers = GARDEN[D.key()];
  if (flowers && Math.abs(y0) < .01 && localStorage.kFzGarden !== '0') garden(sc,flowers,FX2);
  // suelo hasta el horizonte (pasto si el patio es de piedra o madera)
  const ok = fc != null ? kindOf(fc) : 'grass', oc = ok === 'stone' || ok === 'wood' ? (th === 'snow' ? 0xeef3f8 : th === 'sunset' ? 0x8fae4a : 0x79b04a) : fc;
  { const m = D.floorMat(oc, 600) || new TH.MeshStandardMaterial({ color: oc }); const g = new TH.Mesh(new TH.CircleGeometry(300, 48), m); g.rotation.x = -Math.PI / 2; g.position.set(c.x, y0 - .06, c.z); g.receiveShadow = true; g.userData.dz = 1; sc.add(g); }
  // cámara: no poner nada entre la cámara y el juego
  const cam = st.camT.clone(), n = new TH.Vector3(cam.x - c.x, 0, cam.z - c.z), cd = n.length(); n.normalize(); const ext = Math.abs(n.x) * hx + Math.abs(n.z) * hz;
  const free = (x, z, m) => { if (x > box.min.x - m && x < box.max.x + m && z > box.min.z - m && z < box.max.z + m) return false; if (Math.hypot(x - cam.x, z - cam.z) < 14) return false; if (cd > 3 && (x - c.x) * n.x + (z - c.z) * n.z > ext + 1) return false; return true; };
  const near = FX2.B(), far = FX2.B(), set = SETS[th] || SETS.day, cache = {}; const gget = (k) => { const L = cache[k] || (cache[k] = []); if (L.length < 3) { const gg = treeGeo(k, th); if (gg) L.push(gg); return gg || L[0]; } return pick(L); };
  const per = 2 * (hx + hz), NN = cfg.far ? 0 : Math.min(70, Math.round(per * 1.1)), NF = Math.min(110, Math.round(per * 1.3) + 30); let placed = 0, lamps = [];
  const spot = (m0, m1) => { for (let tr = 0; tr < 12; tr++) { const a = rnd(0, 6.283), dx = Math.cos(a), dz = Math.sin(a); const t = Math.min(hx / Math.abs(dx || 1e-6), hz / Math.abs(dz || 1e-6)), m = rnd(m0, m1); const x = c.x + dx * (t + m), z = c.z + dz * (t + m); if (free(x, z, m0 - 1)) return [x, z]; } return null; };
  for (let i = 0; i < NN; i++) { const p = spot(4, 18); if (!p) continue; let k = wpick(set); if (i % 9 === 0 && th !== 'snow') k = 'lantern'; const gg = gget(k); if (!gg) continue; const s = k === 'lantern' ? rnd(1, 1.25) : k === 'bush' || k === 'rocks' ? rnd(.9, 1.5) : rnd(1.1, 1.7); near.addG(gg, p[0], y0, p[1], rnd(0, 6.28), null, s); placed++; if (k === 'lantern') lamps.push([p[0], y0 + 1.2 * s, p[1]]); }
  const fset = th === 'snow' ? [['cedar', 3], ['pine', 1]] : th === 'sunset' ? [['cedar', 2], ['maple', 2], ['pine', 1]] : [['cedar', 4], ['pine', 1], ['sakura', 1]];
  for (let i = 0; i < NF; i++) { const p = spot(20, 46); if (!p) continue; const gg = gget(wpick(fset)); if (gg) far.addG(gg, p[0], y0, p[1], rnd(0, 6.28), null, rnd(1.8, 3)); }
  const mat = FX ? FX.vmat('dress', { flatShading: true, roughness: .85 }, .03) : null;
  if (near.n) { const m = near.mesh({ mat, ao: false }); m.userData.dz = 1; m.castShadow = true; sc.add(m); }
  if (far.n) { const m = far.mesh({ mat, ao: false, cast: false }); m.userData.dz = 1; m.castShadow = false; sc.add(m); }
  if (lamps.length && (th === 'night' || th === 'sunset')) lamps.forEach(([x, y, z]) => { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffc060, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); s.scale.set(2.2, 2.2, 1); s.position.set(x, y, z); s.userData.dz = 1; sc.add(s); });
  return { c, hx, hz, y0 }; };

// ---------- vida: pétalos, hojas, nieve o luciérnagas ----------
const life = (st, sc, th, A) => { const TH = T(), N = th === 'snow' ? 260 : th === 'night' ? 70 : 110, cv = canvas(64, 64), g = cv.getContext('2d');
  if (th === 'snow') { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, '#fff'); gr.addColorStop(.5, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
  else if (th === 'night') { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, '#fffbd0'); gr.addColorStop(.25, 'rgba(220,255,120,.8)'); gr.addColorStop(1, 'rgba(160,255,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
  else if (th === 'sunset') { g.fillStyle = '#ff6a1f'; g.translate(32, 32); for (let k = 0; k < 5; k++) { g.rotate(1.256); g.beginPath(); g.ellipse(0, -13, 6, 14, 0, 0, 7); g.fill(); } }
  else { g.fillStyle = '#ffc2d8'; g.beginPath(); g.ellipse(32, 32, 14, 24, .5, 0, 7); g.fill(); g.fillStyle = '#ff9ec2'; g.beginPath(); g.ellipse(36, 26, 5, 9, .5, 0, 7); g.fill(); }
  const pos = new Float32Array(N * 3), ph = [], R = Math.max(A.hx, A.hz) + 6, y0 = A.y0 || 0;
  for (let i = 0; i < N; i++) { pos[i * 3] = A.c.x + rnd(-R, R); pos[i * 3 + 1] = y0 + rnd(.5, 12); pos[i * 3 + 2] = A.c.z + rnd(-R, R); ph.push(rnd(0, 6.28)); }
  const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
  const p = new TH.Points(geo, new TH.PointsMaterial({ map: ctex(cv), size: th === 'night' ? .35 : th === 'snow' ? .22 : .3, transparent: true, depthWrite: false, alphaTest: .02, blending: th === 'night' ? TH.AdditiveBlending : TH.NormalBlending }));
  p.frustumCulled = false; p.userData.dz = 1; sc.add(p); const a = geo.attributes.position;
  st.upd.push((t, dt) => { if (st.s !== sc) return; for (let i = 0; i < N; i++) { const q = ph[i]; let x = a.getX(i), y = a.getY(i), z = a.getZ(i);
      if (th === 'night') { x += Math.sin(t * .6 + q) * dt * .5; y += Math.sin(t * .9 + q * 2) * dt * .3; z += Math.cos(t * .5 + q) * dt * .5; }
      else { const fall = th === 'snow' ? .9 : .55; y -= dt * fall; x += (Math.sin(t * .8 + q) * .6 + .35) * dt; z += Math.cos(t * .6 + q) * .3 * dt; if (y < y0) { y = y0 + rnd(9, 13); x = A.c.x + rnd(-R, R); z = A.c.z + rnd(-R, R); } }
      a.setXYZ(i, x, y, z); }
    a.needsUpdate = true; if (th === 'night') p.material.opacity = .75 + Math.sin(t * 3) * .25; }); };

let pendingDress = null;
// ---------- entrada: Stage.newScene la llama en cada minijuego ----------
D.scene = (st, sc, cols) => { pendingDress = null; wrapEmoji(); if (!D.on || D.skip()) return; try { const k = D.key(), cfg = CFG[k] || {}; const th0 = theme(cols); sky(sc, cols, th0); sc.userData.dress = 1;
    // se viste cuando la escena ya está armada: al empezar la cuenta regresiva (o a los 5 s si el juego no la usa)
    let done = 0; const dress = () => { if (pendingDress === dress) pendingDress = null; if (done || st.s !== sc) return; done = 1;
      try { if (cfg.noFuji) sc.traverse(o => { const P = o.isMesh && o.geometry && o.geometry.type === 'ConeGeometry' && o.geometry.parameters; if (P && P.radius >= 9) o.visible = false; }); // su Fuji de cono: ya está el pintado
        if (cfg.fog && sc.fog) { sc.fog.near = cfg.fog[0]; sc.fog.far = cfg.fog[1]; }
        let fc = null; sc.traverse(o => { if (fc == null && o.isMesh && o.material && o.material.userData && o.material.userData.fzCol != null) fc = o.material.userData.fzCol; }); const th = theme(cols, fc);
        const A = around(st, sc, th, cfg); if (A && !cfg.noLife) life(st, sc, th, A); } catch (e) { console.error('FZ_DRESS', e); } };
    // Una nueva partida crea otro Stage. El contador tiene que vestir la escena actual
    // sin conservar el primer renderer en su cierre durante toda la sesión.
    pendingDress = sc.userData.dressNow = dress;
    const C = G.FZK;
    if (C && !C._dz) {
      const cd = C.countdown;
      C.countdown = function () { if (pendingDress) pendingDress(); return cd.apply(this, arguments); };
      C._dz = 1;
    }
    let tt = 0; const go = (t, dt) => { if (st.s !== sc) { if (pendingDress === dress) pendingDress = null; const i = st.upd.indexOf(go); if (i >= 0) st.upd.splice(i, 1); return; } if (G.FZ_FX) G.FZ_FX.T.value = t; tt += dt; if (!done && tt > 5) dress(); };
    st.upd.push(go); } catch (e) { console.error('FZ_DRESS', e); } };

// ---------- farolitos de papel 3D en vez del emoji 🏮 (todos los minijuegos que lo usan) ----------
D.lantern = (size = 1, col = 0xd42a1e) => { const TH = T(), FX2 = G.FZ_FX2, g = new TH.Group(), r = size * .24, l = FX2.chochin(r, col); g.add(l);
  const cord = new TH.Mesh(new TH.CylinderGeometry(.012, .012, size * .45, 4), new TH.MeshBasicMaterial({ color: 0x2a201a })); cord.position.y = r * 1.3 + size * .22; g.add(cord);
  const ph = Math.random() * 6.28, m = l.children[0]; m.onBeforeRender = () => { l.rotation.z = Math.sin(performance.now() / 700 + ph) * .08; };
  g.material = new TH.SpriteMaterial(); g.userData.lantern = 1; return g; };
const wrapEmoji = () => { const C = G.FZK; if (!C || C._dzE) return; const es = C.emojiSprite; C.emojiSprite = function (txt, size, bg) { if (txt === '🏮' && !bg && D.on && G.FZ_FX2 && G.FZ_CURM && !D.skip()) { try { return D.lantern(size || 1); } catch (e) { } } return es.apply(this, arguments); }; C._dzE = 1; };
D.wrap = wrapEmoji; wrapEmoji();
})();
