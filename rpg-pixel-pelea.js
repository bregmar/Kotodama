// Kotodama RPG en pixel art: la pelea (pedido de Mario 2026-12-20).
// - Héroes y malos bien separados, formación en 3 carriles.
// - Aro que se cierra con el botón A al centro: perfecto cuando el aro llega al tamaño de A; antes o después falla.
// - 4 poderes por héroe en botones con la forma del control (X arriba, Y izquierda, A derecha, B abajo).
// - Ki por héroe para los poderes definitivos con cinemática estilo Golden Sun (Espada del Cielo, Yokozuna, Jabalí).
// - Medidor Kizuna (絆) del equipo: se llena con golpes y bloqueos perfectos y abre un combo con cinemática del trío.
// Usa el motor de rpg-pixel.js (K.rpgPx) y los poderes de rpg-clases.js (KRPGX).
(function () {
  const { requestAnimationFrame, cancelAnimationFrame, performance, setTimeout, clearTimeout } = window.K?.rpgPausa || window;
  const K = window.K || (window.K = {}); const E = K.rpgPx; if (!E) return;
  const { Px, sprite, ramp, HX, clamp, rnd, GX, GY, FW, FH, portraitOf, sceneBosque, drawNum, SX, tone, noise } = E;
  E.modoCine = () => {
    try {
      const modo = localStorage.getItem('koto.rpg.cine');
      if (modo === 'ninguna' || modo === 'especiales' || modo === 'todas') return modo;
      return localStorage.kRpgCine === '0' ? 'ninguna' : 'todas';
    } catch (_) { return 'todas'; }
  };
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const ease = (k) => 1 - Math.pow(1 - k, 3);

  // Una misma abertura de tinta enlaza el mapa y la pelea. Las dos hojas
  // cubren todo el lienzo al cerrarse, incluso en vertical o al redimensionar.
  E.corteEncuentro = (g, w, h, x, y, cerrado) => {
    if (cerrado <= 0) return;
    g.save();
    const largo = Math.hypot(w, h), angulo = -.34;
    const margen = Math.max(x, w - x) * Math.abs(Math.sin(angulo)) +
      Math.max(y, h - y) * Math.cos(angulo);
    const hueco = (1 - cerrado) * (margen + 12) - 8;
    g.translate(x, y);
    g.rotate(angulo);
    for (const signo of [-1, 1]) {
      g.save();
      g.scale(signo, signo);
      g.fillStyle = '#0a0612';
      g.fillRect(-largo, hueco, 2*largo, largo + 12);
      if (cerrado < 1) {
        g.globalAlpha = Math.min(1, (1-cerrado)*8);
        g.fillStyle = '#471835'; g.fillRect(-largo, hueco, 2*largo, 9);
        g.fillStyle = '#cb4935'; g.fillRect(-largo, hueco, 2*largo, 4);
        g.fillStyle = '#ffca70'; g.fillRect(-largo, hueco, 2*largo, 1);
        g.fillStyle = '#fff7cb';
        const punta = (cerrado * 2 - 1) * largo;
        g.fillRect(punta - largo*.55, hueco - 1, largo*.55, 2);
        for (let i = 1; i <= 8; i++) {
          const d = i / 9, dx = punta - largo * d;
          g.fillStyle = i % 3 ? '#f7af51' : '#fff4c9';
          g.fillRect(dx, hueco + 5 + i%3, 2 + i%4, 1);
          g.fillRect(dx, hueco - 2 - i%4, 1 + i%2, 1);
        }
      }
      g.restore();
    }
    g.restore();
  };

  // Turnarse al hablar da espacio a los compañeros, sin escribir en la partida
  // ni consumir azar de la pelea. Un se expresa con el cuerpo, como en el templo.
  let turnoVoz = 0;
  const voces = {
    kaito: ['Una sombra. Un solo corte.', '¡Juntos! Que no nos separen.', 'Respira. Espera el hueco.'],
    zumian: ['¡A ver si me mueves de aquí!', '¡Detrás de mí! Yo aguanto.', 'Los pies firmes. Como en casa.'],
    ino: ['¡Esa sombra es mía!', '¡Yo abro paso!', '¡Apuesto a que llego primero!'],
    tengu: ['El viento te delata.', '¡Las hojas! Nos rodean.', 'Ni una pluma contra el viento.'],
    kappa: ['Ni una gota voy a perder.', 'Traigo agua para todos.', 'Cuenco lleno. Pulso firme.'],
    kitsune: ['¿Ya has contado mis colas?', '¿Cuántos son? Yo veo el doble.', 'Hoy le toca mentir al fuego.'],
    geisha: ['Te cedo el primer paso.', '¡Al ritmo de mi abanico!', 'Una vuelta. Y otra.'],
    neko: ['Te oí antes de verte.', 'Yo cubro la retaguardia.', '¡Las garras fuera!'],
    raijin: ['Escucha bien el primer golpe.', '¡A tres golpes de tambor!', '¿Quién pidió tormenta?'],
    ryu: ['Hasta aquí llega la marea.', '¡Juntos contra la corriente!', 'El mar también lucha aquí.'],
    kodama: ['Esa raíz acaba de temblar.', '¡Cuidado con las raíces!', 'Oigo pasos bajo tierra.'],
    komaa: ['¡Prueba a cruzar la puerta!', '¡Que nadie cruce el umbral!', 'Hoy guardo este camino.'],
    komaun: ['Un baja la cabeza y espera.', 'Un se planta frente al grupo.', 'Un clava las garras en la tierra.'],
    fenix: ['Aún queda una brasa.', '¡Mis alas nos cubren a todos!', 'Un destello antes del alba.']
  };
  const avisos = {
    brote: '¡El brote se mueve solo!', lodo: '¡Ese barro acaba de pestañear!',
    chispa: '¡Algo zumba ahí delante!', roca: 'Esa piedra acaba de respirar.',
    hongo: '¡Cuidado con las esporas!', jagu: 'Dos ojos en la hierba…'
  };
  const gritos = {
    kaito: ['¡Aquí!', '¡Sin dudar!'], zumian: ['¡Fuera del círculo!', '¡Con todo!'],
    ino: ['¡Paso!', '¡De frente!'], tengu: ['¡Al viento!', '¡Más alto!'],
    kappa: ['¡Al agua!', '¡Allá va!'], kitsune: ['¡Mira bien!', '¿Me ves?'],
    geisha: ['¡A compás!', '¡Media vuelta!'], neko: ['¡Por detrás!', '¡Sin ruido!'],
    raijin: ['¡Que truene!', '¡Un redoble!'], ryu: ['¡Sube, marea!', '¡Ruge, mar!'],
    kodama: ['¡Que broten!', '¡Raíces, venid!'], komaa: ['¡Alto ahí!', '¡Por el templo!'],
    komaun: ['', ''], fenix: ['¡Arde!', '¡Vuela!']
  };
  const replica = (a, pw, aliados) => {
    if (a.id === 'komaun') return '';
    if (pw.k === 'heal') {
      if (pw.fx === 'revive' && aliados.some(u => !u.hp)) return '¡Vuelve!';
      return aliados.some(u => u.hp && u.hp < u.max / 3) ? '¡Resiste!' : '¡Toma aliento!';
    }
    if (pw.k === 'buff') return pw.fx === 'stomp' ? '¡Ven por mí!' : pw.area === 'all' ? '¡Juntos!' : '¡En guardia!';
    if (pw.fx === 'cross') return '¡Uno, dos!';
    if (pw.fx === 'iai') return '¡En un suspiro!';
    a.grito = a.grito ? 0 : 1;
    return gritos[a.id]?.[1 - a.grito] || '';
  };

  // ------------------------------------------------------------------ iconos de poderes (pixel art 18x18)
  const ICON = {};
  const icon = (fx, col) => { const key = fx + col; if (ICON[key]) return ICON[key]; const p = new Px(20, 20); const R = ramp(col), S = ramp('#dfe6f2'), Gd = ramp('#f0c04a'), Wd = ramp('#8a5a32'), Sk = ramp('#f3c49c');
    const sword = (x0, y0, x1, y1) => {
      const mx = x0 + (x1 - x0) * .18, my = y0 + (y1 - y0) * .18;
      const d = Math.sign(y0 - y1) || 1;
      p.line(x0, y0, x1, y1, HX('#5372a0'), 3);
      p.line(x0, y0, x1, y1, HX('#89e9ff'), 2);
      p.line(x0, y0, x1 + 1, y1 - d, S[4]);
      p.line(mx - 3, my - 3 * d, mx + 3, my + 3 * d, Gd[2], 2);
      p.line(mx - 3, my - 3 * d, mx + 3, my + 3 * d, Gd[4]);
      p.line(x0 - 1, y0 + d, x0, y0, R[3], 3);
      p.set(x0 - 2, y0 + d, Gd[4]);
      p.set(mx, my, R[4]);
    };
    switch (fx) {
      case 'slash':
        sword(4, 16, 16, 4);
        p.line(6, 3, 6, 7, Gd[4]); p.line(4, 5, 8, 5, Gd[4]); p.set(6, 5, S[4]);
        p.set(11, 2, Gd[3]); break;
      case 'iai': sword(5, 15, 17, 3); p.line(1, 8, 7, 8, R[4]); p.line(1, 11, 5, 11, R[3]); p.line(2, 5, 8, 5, R[3]); break;
      case 'cross': sword(3, 16, 16, 3); sword(3, 3, 16, 16); break;
      case 'arc': for (let a = -2.4; a < .3; a += .08) p.set(10 + Math.cos(a) * 8, 12 + Math.sin(a) * 8, a > -1 ? S[4] : R[3]); sword(3, 17, 12, 8); break;
      case 'windblade':
        for (let j = -8; j <= 8; j++) {
          const w = 1 - (j / 8) ** 2, x = 5 + 12 * w;
          p.line(x - 5 * w - 1, j + 10, x, j + 10, HX('#16a7b8'));
          p.line(x - 3 * w, j + 10, x, j + 10, HX('#81fff0'));
          p.set(x, j + 10, S[4]); p.set(x - 4 * w, j + 10, Gd[4]);
        }
        p.line(2, 7, 7, 7, S[4]); p.line(5, 10, 9, 10, Gd[4]); p.line(1, 13, 6, 13, S[4]); break;
      case 'stance': sword(9, 18, 9, 2); p.ell(10, 10, 8, 8, R, { clip: (x, y) => Math.hypot(x - 10, y - 10) > 6.5 }); break;
      case 'push': p.ell(8, 10, 5.5, 5, Sk); p.rr(4, 6, 3, 8, 1, Sk); for (let i = 0; i < 3; i++) p.line(14 + i * 2, 5 + i, 14 + i * 2, 15 - i, R[3 + (i % 2)]); break;
      case 'stomp': p.ell(10, 9, 5, 6, Sk); p.rr(5, 13, 10, 3, 1, Sk); p.line(1, 18, 19, 18, R[2], 2); p.line(3, 16, 1, 13, R[4]); p.line(17, 16, 19, 13, R[4]); break;
      case 'salt': case 'wall': case 'shield': p.poly([[4, 3], [16, 3], [16, 10], [10, 18], [4, 10]], R); p.line(10, 5, 10, 14, R[4]); p.line(6, 8, 14, 8, R[4]); break;
      case 'quake': p.line(1, 14, 19, 14, Wd[2], 2); p.line(6, 14, 8, 10, R[4]); p.line(8, 10, 10, 16, R[4]); p.line(10, 16, 13, 9, R[4]); p.ell(4, 6, 1.5, 1.5, Wd); p.ell(15, 5, 2, 2, Wd); break;
      case 'grab': p.ell(10, 10, 7, 6, Sk); p.line(4, 10, 16, 10, Sk[1]); break;
      case 'spear': case 'charge': case 'rush': case 'spin': { p.line(2, 17, 14, 6, Wd[2], 3); p.line(2, 16, 14, 5, Gd[4]); p.poly([[10, 6], [13, 10], [19, 1]], S); p.line(12, 7, 18, 2, S[4]); p.line(11, 8, 15, 14, HX('#ec4a43'), 2); p.line(9, 6, 13, 10, Gd[4]); if (fx === 'rush') { p.line(1, 9, 6, 9, R[4]); p.line(2, 12, 6, 12, R[3]); } if (fx === 'spin') for (let a = 0; a < 6.2; a += .2) p.set(10 + Math.cos(a) * 9, 10 + Math.sin(a) * 9, R[3]); if (fx === 'charge') p.ell(5, 14, 3, 3, ramp('#8c5638')); break; }
      case 'fang': p.poly([[4, 3], [9, 3], [7, 17]], S); p.poly([[11, 3], [16, 3], [13, 13]], S); break;
      case 'mud': p.ell(10, 13, 8, 5, Wd); p.ell(7, 11, 2, 1.5, Wd[4], { flat: 1 }); break;
      case 'skysword': for (let y = 0; y < 20; y++) p.set(10, y, Gd[4]); p.rr(8, 6, 5, 13, 1, S); p.line(10, 6, 10, 18, S[4]); p.rr(5, 4, 11, 3, 1, Gd); p.rr(9, 0, 3, 4, 1, R); break;
      case 'giantstomp': p.ell(10, 8, 6, 5, Gd); p.rr(5, 11, 10, 6, 2, Gd); p.ell(10, 7, 3, 3, Sk); p.line(1, 19, 19, 19, R[3], 2); break;
      case 'giantboar': p.ell(9, 11, 8, 6, ramp('#e08a3a')); p.ell(15, 12, 3.5, 3, ramp('#f0b0a0')); p.poly([[3, 6], [5, 1], [8, 6]], ramp('#e08a3a')); p.cap(12, 15, 13, 11, 1, S); break;
      default: if (E.ICONX && E.ICONX[fx]) { E.ICONX[fx](p, R); break; } for (let k = 0; k < 5; k++) { const a = k * 1.256 - 1.57; p.line(10, 10, 10 + Math.cos(a) * 8, 10 + Math.sin(a) * 8, Gd[4], 2); } }
    p.outline([20, 10, 30], .75); return (ICON[key] = p.canvas()); };

  // espada gigante (Espada del Cielo)
  let SKYSWORD = null; const skySwordSpr = () => { if (SKYSWORD) return SKYSWORD; const w = 44, h = 190, p = new Px(w, h), cx = 22; const S = ramp('#dfe8f6'), Gd = ramp('#f0c04a'), Rd = ramp('#c8303c'), Dk = ramp('#2a2a3a');
    p.ell(cx, 6, 5, 5, Gd); p.rr(cx - 3.5, 9, 7, 34, 2, Rd); for (let y = 12; y < 42; y += 4) { p.line(cx - 3, y, cx + 3, y + 2, Dk[2]); p.line(cx - 3, y + 2, cx + 3, y, Gd[3]); }
    p.ell(cx, 46, 15, 5, Gd); p.ell(cx, 46, 6, 2, Gd[1], { flat: 1 });
    p.poly([[cx - 8, 50], [cx + 8, 50], [cx + 7, 168], [cx, 189], [cx - 7, 168]], S); p.poly([[cx - 1, 50], [cx + 1, 50], [cx + 1, 170], [cx, 182], [cx - 1, 170]], [255, 255, 255], { flat: 1 }); p.line(cx + 4, 54, cx + 4, 165, S[2]);
    for (let i = 0; i < 6; i++) p.set(cx - 4, 64 + i * 16, Gd[4]);
    p.outline([60, 40, 20], .6, [255, 230, 140]); return (SKYSWORD = p.canvas()); };
  // sprite gigante teñido (Yokozuna y Jabalí)
  const TINT = {}; const tinted = (cv, col, a) => { const key = col + a; const m = cv._t || (cv._t = {}); if (m[key]) return m[key]; const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d'); g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.globalAlpha = a; g.fillRect(0, 0, c.width, c.height); return (m[key] = c); };

  // ------------------------------------------------------------------ datos de la pelea
  const STAT = { kaito: { n: 'Kaito', hp: 105, atk: 21, def: 11, mag: 8, spd: 13 }, zumian: { n: 'Zumian', hp: 150, atk: 17, def: 16, mag: 6, spd: 8 }, ino: { n: 'Ino', hp: 125, atk: 23, def: 12, mag: 5, spd: 10 },
    hongo: { n: 'Hongo sombra', hp: 110, atk: 13, def: 8, spd: 10, sk: [['Esporas', .55, 'spore'], ['Mordisco', 1, 'claw']] }, jagu: { n: 'Jaguar sin nombre', hp: 140, atk: 19, def: 9, spd: 15, sk: [['Zarpazo', 1.1, 'leap']] } };
  // los 4 poderes que lleva cada uno en la muestra (X, Y, A, B)
  const SLOTS = { kaito: ['tajo', 'iai', 'hojaviento', 'tenken'], zumian: ['empuje', 'shiko', 'dohyo', 'yokozuna'], ino: ['embestida', 'yari', 'colmillo', 'inoyama'] };
  // héroes de rpg-heroes-px.js (los otros 11): stats y 4 poderes de inicio
  if (E.HSTAT) for (const k in E.HSTAT) if (!STAT[k]) STAT[k] = E.HSTAT[k]; if (E.HSLOTS) for (const k in E.HSLOTS) if (!SLOTS[k]) SLOTS[k] = E.HSLOTS[k];
  const PW = (h, id) => ((window.KRPGX && KRPGX.HEROES[h] && KRPGX.HEROES[h].pw[id]) || { n: id, k: 'm', p: 1, area: 'one', fx: 'slash' });
  const CLS = (h) => { const X = window.KRPGX; if (!X) return { n: '', col: '#888' }; return X.CLASES[X.HEROES[h].clase]; };
  // malos y jefes de rpg-malos.js / rpg-jefes.js (K.rpgPx.foeStat) además de los de aquí
  const ST = (id) => STAT[id] || (E.foeStat && E.foeStat(id)) || null;
  const META = (u) => (u.spr && u.spr.meta) || { half: u.id === 'jagu' ? 26 : 22, head: u.id === 'jagu' ? 40 : 52, shw: u.id === 'jagu' ? 15 : u.id === 'zumian' ? 12 : 9, gx: GX, gy: GY };
  const KCOST = 100; // ki para un definitivo
  // cuadros por segundo de cada animación y cuánto se aplasta (+) o estira (−) el cuerpo en cada una
  const FPS = { idle: 6, run: 12, win: 6, blink: 6 };
  const SQZ = { wind: .12, strike: -.14, follow: -.04, hurt: .16, cast: -.07, ko: .08, run: -.03 };
  // Ki: +5 por acción (+10 si fue perfecta), +3 al recibir un golpe (+8 si lo bloqueó perfecto); se guarda entre peleas.
  // Un definitivo pega ULTX veces más fuerte (≈ 7 golpes normales a todos). Ver tools/rpg-sim.js.
  const KI = { act: 5, perf: 10, hurt: 3, block: 8 }, ULTX = 3;

  // ------------------------------------------------------------------ la pelea
  const demo = (opts = {}) => new Promise((resolveBattle) => {
    const auto = !!opts.auto; const root = document.createElement('div'); root.className = 'px-root'; root.style.backgroundColor = '#0a0612'; document.body.appendChild(root);
    const cv = document.createElement('canvas'); cv.className = 'px-cv'; root.appendChild(cv); const g = cv.getContext('2d');
    let W, H, SC, gy, portrait, BG, techo, sueloHUD;
    const fit = () => {
      const sw = root.clientWidth || innerWidth, sh = root.clientHeight || innerHeight;
      portrait = sh > sw;
      // El selector de mando ocupa la franja superior en vertical y en
      // teléfonos apaisados. Medir la cruceta sin su transformación de entrada.
      const kiz = hud.querySelector('.px-kiz'), pad = hud.querySelector('.px-pad');
      const arriba = kiz.offsetTop + (portrait ? 101 : kiz.offsetHeight + 5);
      const abajo = pad.offsetTop - 10;
      const jefes = U.filter(esGrande), extras = FOES.length - jefes.length;
      const espacio = jefes.reduce((s,u) => portrait ? Math.max(s, META(u).w) : s + META(u).w, 0);
      const alto = jefes.reduce((s,u) => portrait ? s + META(u).gy + 12 : Math.max(s,META(u).gy), 0);
      // Mantener píxeles enteros. Reservar una o dos columnas de escoltas si
      // hay varios jefes, sin encoger todos los combates por el caso más ancho.
      const minW = jefes.length ? espacio + 98 + Math.ceil(extras / 2) * 55
        : extras > 3 ? 244 : 185;
      const minH = Math.max(alto + 9, sw > sh * 1.6 && extras <= 3 ? 72 : 140);
      SC = Math.max(1, Math.min(Math.round(Math.min(sw, sh) / (portrait ? 240 : 230)),
        Math.floor(sw / minW), Math.floor((abajo - arriba) / minH)));
      W = Math.ceil(sw / SC); H = Math.ceil(sh / SC);
      techo = Math.ceil(arriba / SC); sueloHUD = Math.floor(abajo / SC);
      cv.width = W; cv.height = H;
      cv.style.width = W * SC + 'px'; cv.style.height = H * SC + 'px';
      place();
      // Llevar el horizonte detrás de los pies más lejanos.
      const fondo = Math.min(gy, Math.min(...U.map(u => u.hy)) + Math.floor(H * .1) - 14);
      BG = (E.SCENES && E.sceneFor && E.sceneFor(opts.bg || opts.place, W, H, fondo)) || sceneBosque(W, H, fondo);
      g.imageSmoothingEnabled = false;
    };
    const B = window.KRPGB; // opts.save: guardado del juego unido (P.rpg.px, rpg-juego.js) y opts.onSave(); sin él, localStorage de la muestra
    const SAVE = opts.save || (() => { try { return JSON.parse(localStorage.kRpgPx || '{}'); } catch (e) { return {}; } })(); SAVE.xp = SAVE.xp || {}; SAVE.seen = SAVE.seen || {}; const store = () => { if (opts.save) { try { opts.onSave && opts.onSave(SAVE); } catch (e) { } return; } try { localStorage.kRpgPx = JSON.stringify(SAVE); } catch (e) { } };
    const FG = { hp: .13, atk: .115, def: .1 }; let foeLv = opts.lv || 0;
    const statOf = (id, side, lv) => { const d = ST(id); if (!side && B && window.KRPGX) { const s2 = B.stats(d, KRPGX.HEROES[id].clase, lv); return { hp: s2.hp, atk: s2.atk, def: s2.def, spd: s2.spd }; } const boss = opts.boss && side && !U.some(u => u.side); const nH = U.filter(u => !u.side).length, eh = .4 + .6 * nH / 3, ea = (.25 + .75 * nH / 3) * (lv <= 2 ? .8 : 1); // equipo corto y primeras peleas: malos más suaves
      return { hp: Math.round(d.hp * (1 + FG.hp * (lv - 1)) * .5 * (boss ? 8 : 1) * eh), atk: d.atk * (1 + FG.atk * (lv - 1)) * 2.1 * (boss ? 1.3 : 1) * ea, def: d.def * (1 + FG.def * (lv - 1)), spd: d.spd }; };
    const heroLv = (id) => { if (!SAVE.xp[id]) SAVE.xp[id] = 0; return B ? B.lvOf(SAVE.xp[id]).lv : 8; };
    // poderes por nivel (pedido de Mario): los normales que ya alcanzó su nivel (los 4 más nuevos) y el definitivo solo si lo ganó en su santuario
    const ownDef = (h, pw) => { try { if (K.rpgM && K.rpgM.hasDef && K.rpgM.hasDef(h, pw)) return true; } catch (e) { } return !!((SAVE.pwDef || {})[h] || []).includes(pw); };
    const slotsFor = (id, lv) => { const HH = window.KRPGX && KRPGX.HEROES[id]; if (opts.show || !HH) return (SLOTS[id] || []).slice(); const ent = Object.entries(HH.pw);
      const norm = ent.filter(([, p]) => p.k !== 'summon' && (p.lv || 1) <= lv).sort((x, y) => (x[1].lv || 1) - (y[1].lv || 1)).map(e => e[0]); const ul = ent.filter(([k, p]) => p.k === 'summon' && ownDef(id, k)).map(e => e[0]);
      if (!norm.length) norm.push(ent.find(([, p]) => p.k !== 'summon')[0]); return ul.length ? norm.slice(-3).concat(ul.slice(-1)) : norm.slice(-4); };
    const U = []; const mk = (id, side, row, col, lv) => { const d = ST(id); const st = statOf(id, side, lv); const u = { id, side, row, col, n: d.n, max: st.hp, atk: st.atk, def: st.def, spd: st.spd + Math.random(), grieta: 0, sk: d.sk, lv, anim: 'idle', t: Math.random() * 4, flash: 0, x: 0, y: 0, dx: 0, dy: 0, kage: side === 1, ki: side ? 0 : (SAVE.ki && SAVE.ki[id] != null ? SAVE.ki[id] : 30), slots: side ? SLOTS[id] : slotsFor(id, lv), scale: 1 }; u.boss = !!(opts.boss && side && !U.some(x => x.side)); u.hp = u.max; u.spr = (E.sprite || sprite)(id, { glow: side ? [170, 90, 255] : null }); U.push(u); return u; };
    // opts.team: ids del equipo (máx 3, el 1.º al centro); solo entran los que ya tienen STAT y SLOTS
    const TEAM = (opts.team || []).filter(h => STAT[h] && SLOTS[h]).slice(0, 3); if (!TEAM.length) TEAM.push('kaito', 'zumian', 'ino'); [1, 0, 2].slice(0, TEAM.length).forEach((col, i) => mk(TEAM[i], 0, 0, col, heroLv(TEAM[i])));
    // nivel de los malos: el pedido, o el de la zona del mapa, o el del equipo; cada malo varía ±1
    const hAvg = Math.round(U.reduce((s, h) => s + h.lv, 0) / U.length);
    if (!foeLv && opts.from === 'historia' && opts.ch && B) foeLv = opts.ch <= 1 ? 1 : Math.min(B.FOE_LV(opts.ch - 1), hAvg + 2); // historia: el nivel del capítulo, sin pasarse mucho del equipo
    if (!foeLv) foeLv = (opts.place && B && B.ZONE_LV && B.ZONE_LV(opts.place)) || Math.round(U.reduce((s, h) => s + h.lv, 0) / U.length); // aquí U solo tiene a los héroes
    let FOES = (opts.foes && opts.foes.length ? opts.foes : ['hongo', 'jagu', 'hongo']).slice(0, 5).map(f => (f === 'silencio' && opts.fase > 1 ? 'silencio' + opts.fase : f));
    if (opts.from === 'mapa' && FOES.length < 3 && !opts.boss) {
      const n = foeLv <= 5 ? 2 : 3, mates = ['hongo', 'jagu'];
      if (FOES.length === 1 && opts.patrol && opts.patrol[0] === FOES[0]) FOES = opts.patrol.slice(0, n);
      while (FOES.length < n) FOES.push(ST(FOES[0]) && FOES.length % 2 ? FOES[0] : mates[FOES.length % 2]);
    }
    const FP = [[0, 0], [0, 2], [1, 1], [0, 1], [1, 0]];
    FOES.forEach((f, i) => mk(ST(f) ? f : (i % 2 ? 'jagu' : 'hongo'), 1, FP[i][0], FP[i][1], Math.max(1, foeLv + (i && !opts.lv && opts.from !== 'historia' ? Math.floor(Math.random() * 3) - 1 : 0))));
    // Solo datos de juego. Las posiciones, retratos y efectos se reconstruyen para
    // el tamaño actual. El índice distingue enemigos con el mismo identificador.
    const SEV = opts.story?.events || [];
    SEV.forEach(ev => { delete ev._shown; delete ev._fallo; });
    const jefeHistoria = SEV.some(ev => ev.at > 0) && U.find(u => u.boss);
    const encuentro = JSON.stringify([opts.from, opts.place, opts.ch, opts.fase, opts.phase, opts.lv || 0,
      !!opts.boss, !!opts.show, TEAM, FOES, SEV.map(e => [e.round,e.join])]);
    const campos = ['lv','max','hp','atk','def','spd','ki','grieta','stun','guard','shield','immune','turns','siguiente'];
    const datos = u => Object.fromEntries(campos.map(k => [k, u[k] ?? 0]));
    const efectos = u => ({
      buf: Object.fromEntries(Object.entries(u.buf || {}).map(([k,{m,n}]) => [k,{m,n}])),
      dots: (u.dots || []).map(({amt,frac,turns,col,heal}) => ({amt,frac,turns,col,heal}))
    });
    let punto = null;
    const registrar = (ronda, orden = [], indice = 0) => {
      // Una copia al entrar al turno, nunca durante el dibujo ni al aplicar
      // cada impacto. Guardar en mitad de un ataque vuelve a su inicio.
      punto = JSON.stringify({
        v: 1, encuentro, ronda, indice, orden: orden.map(u => U.indexOf(u)),
        kizuna, comboUsado: comboUsed, vistos: SEV.map(ev => !!ev._shown),
        unidades: U.map(u => ({ id:u.id, side:u.side, named:!!u.named, ...datos(u), ...efectos(u) }))
      });
    };
    const entero = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;
    const positivo = n => Number.isFinite(n) && n > 0 && n < 1e7;
    const unidadValida = (u, id, side) => u?.id === id && u.side === side &&
      typeof u.named === 'boolean' && (!u.named || side) &&
      campos.every(k => Number.isFinite(u[k]) && u[k] >= 0) &&
      entero(u.lv, 100) && u.lv > 0 && positivo(u.max) && entero(u.hp,u.max) &&
      positivo(u.atk) && positivo(u.def) && positivo(u.spd) && u.ki <= KCOST &&
      entero(u.grieta,2) && entero(u.stun,1) && entero(u.siguiente, (ST(id).sk?.length || 1)-1) &&
      ['guard','shield','immune','turns'].every(k => entero(u[k],40)) &&
      u.buf && typeof u.buf === 'object' && !Array.isArray(u.buf) &&
      Object.entries(u.buf).every(([k,b]) => ['atk','def'].includes(k) && positivo(b?.m) && entero(b.n,40) && b.n) &&
      Array.isArray(u.dots) && u.dots.length <= 40 && u.dots.every(d =>
        entero(d?.turns,40) && d.turns && entero(d.amt,1e7) && Number.isFinite(d.frac) && d.frac >= 0 &&
        d.frac <= 1 && typeof d.heal === 'boolean' && typeof d.col === 'string' && d.col.length <= 32);
    const retomarPunto = p => {
      // Validar el conjunto antes de tocar el reparto, el guion o las barras.
      if (p?.v !== 1 || p.encuentro !== encuentro || !entero(p.ronda,40) ||
          !Array.isArray(p.orden) || !entero(p.indice,p.orden.length) ||
          (!p.ronda && p.orden.length) || new Set(p.orden).size !== p.orden.length ||
          !entero(p.kizuna,100) || typeof p.comboUsado !== 'boolean' ||
          !Array.isArray(p.vistos) || p.vistos.length !== SEV.length ||
          !p.vistos.every((v,i) => typeof v === 'boolean' && (!v || (SEV[i].round > 0 && SEV[i].round <= p.ronda) ||
            (jefeHistoria && SEV[i].at > 0 && p.ronda > 0))) ||
          !Array.isArray(p.unidades) || p.unidades.length > 8) return null;
      const extra = [];
      for (const ev of SEV.filter((_,k) => p.vistos[k]).sort((a,b) => a.round-b.round)) {
        if (ev.join && STAT[ev.join] && SLOTS[ev.join] && !TEAM.includes(ev.join) &&
            !extra.includes(ev.join) && TEAM.length + extra.length < 3) extra.push(ev.join);
      }
      const lista = p.unidades;
      if (lista.length !== U.length + extra.length ||
          !U.every((u,i) => unidadValida(lista[i],u.id,u.side)) ||
          !extra.every((id,i) => unidadValida(lista[U.length+i],id,0)) ||
          !p.orden.every(i => entero(i,lista.length-1))) return null;
      const acabada = !lista.some(u => u.side && u.hp) || !lista.some(u => !u.side && u.hp);
      if (!p.orden.length) {
        if (acabada || (p.ronda && !SEV.length)) return null;
      } else if (p.indice === p.orden.length) {
        if (!acabada && p.ronda !== 40) return null;
      } else if (acabada || !lista[p.orden[p.indice]].hp) return null;
      for (const id of extra) mk(id, 0, 0, [1,0,2][U.filter(u => !u.side).length], heroLv(id));
      U.forEach((u,i) => {
        const s = lista[i];
        Object.assign(u, datos(s), efectos(s));
        if (s.named) { u.named = true; u.kage = false; u.n = B?.SEAL?.[u.id]?.nombre || u.n; }
        if (u.hp <= 0) { u.anim = 'ko'; u.koT = 2; }
      });
      SEV.forEach((ev,i) => { if (p.vistos[i]) ev._shown = 1; });
      return { ronda:p.ronda, indice:p.indice, orden:p.orden.map(i => U[i]), kizuna:p.kizuna, comboUsado:p.comboUsado };
    };
    const retomada = retomarPunto(opts.retomar);
    // Las dos peleas dobles de la ladera liberan los recuerdos de Ren. Usar
    // el mismo sello dorado que al descubrir el nombre por las cinco familias.
    const ren = opts.story?.recuerdos && jefeHistoria;
    if (ren) {
      ren.named = true;
      ren.kage = false;
      ren.n = B?.SEAL?.[ren.id]?.nombre || ren.n;
      if (!retomada) for (const u of U) if (!u.side) u.ki = KCOST;
    }
    // Separar las siluetas sin cambiar el orden táctico (row/col) ni los
    // destinatarios del ataque. Sólo se calcula al entrar, rotar o reclutar.
    const esGrande = u => u.side && META(u).w > FW;
    const gigante = U.reduce((mayor, u) => esGrande(u) && (!mayor || META(u).w > META(mayor).w) ? u : mayor, null);
    const place = () => {
      const aliados = U.filter(u => !u.side);
      const grandes = U.filter(esGrande), malos = U.filter(u => u.side && !esGrande(u));
      const alto = sueloHUD - techo;
      const paso = Math.min(42, Math.max(0, Math.floor((alto - 76) / 2)));
      gy = Math.round(clamp(H * .6, techo + 66 + paso, sueloHUD - 5 - paso));
      const enPareja = portrait && grandes.length === 2;
      const anchoJefes = grandes.reduce((s,u) => enPareja ? Math.max(s, META(u).w) : s + META(u).w, 0);
      const columnas = Math.ceil(malos.length / 2);
      const borde = Math.min(W * .5, W - anchoJefes - (gigante ? columnas * 55 : 0) - 5);
      const poner = (u, x, y) => {
        u.hx = Math.round(x); u.hy = Math.round(y);
        if (!u.busy) { u.x = u.hx; u.y = u.hy; }
      };
      // Triángulo en la pantalla estrecha. Con ancho suficiente, abrir la
      // diagonal para que tampoco se crucen el casco y las caras al atacar.
      const grupo = (bando, inicio, ancho, sentido) => {
        const diagonal = ancho >= 170 || alto < 124;
        const centro = ancho * .55;
        const anchoPaso = Math.min(59, (ancho - 66) * .5);
        const frente = Math.min(ancho - 25, centro + 22), fondo = Math.max(32, frente - 46);
        for (const u of bando) {
          let dx = centro, dy = 0;
          if (bando.length > 1) {
            const fila = bando.length === 2 ? (u.col === 0 ? -1 : 1) : u.col - 1;
            dy = fila * (diagonal ? Math.min(paso, 28) : paso);
            dx = diagonal ? ancho * .5 + anchoPaso * fila : u.col === 1 ? frente : fondo;
          }
          poner(u, inicio + sentido * dx, gy + dy);
        }
      };
      grupo(aliados, 0, borde, 1);
      if (!gigante && malos.length <= 3) grupo(malos, W, W - borde, -1);
      else {
        // Cada jefe conserva el ancho completo de su cuadro y un suelo
        // común con sus escoltas. Dos jefes no comparten un mismo centro.
        let derecha = W - 5;
        const libre = W - borde - anchoJefes - columnas * 55 - 5;
        derecha -= Math.max(0, libre * .25);
        // En vertical caben dos jefes grandes uno detrás de otro. Dejar un
        // pasillo para que el sello del segundo no caiga sobre el primero.
        if (enPareja) {
          const [a,b] = grandes, x = derecha - anchoJefes * .5;
          const base = Math.min(sueloHUD - 4, gy + META(b).gy * .6);
          poner(a, x, base - Math.max(META(b).gy, META(b).head) - 16);
          poner(b, x, base);
          derecha -= anchoJefes;
        } else for (const u of grandes) {
          const m = META(u);
          poner(u, derecha - m.gx, clamp(gy + 8, techo + Math.max(m.gy, m.head + 12), sueloHUD - 5));
          derecha -= m.w;
        }
        const pasoX = (derecha - borde) / Math.max(1, columnas);
        malos.forEach((u,i) => {
          const fila = i === malos.length - 1 && i % 2 === 0 ? 0 : i % 2 ? 1 : -1;
          poner(u, borde + (Math.floor(i / 2) + .5) * pasoX, gy + fila * paso);
        });
      }
      // Si la flecha lateral señalaría otra cara, apuntar a la planta del pie.
      for (const u of U) {
        const x = u.hx + (u.side ? 1 : -1) * (META(u).half + 8), y = u.hy - META(u).head * .29;
        u.flechaAbajo = u.hy + 14 < sueloHUD && U.some(v => v !== u &&
          Math.abs(v.hx - x) < META(v).half + 6 && y > v.hy - META(v).gy && y < v.hy + 6);
      }
      // Buscar un hueco para cada sello. headAuto ya incluye los 12 píxeles
      // de margen de rpg-malos.js. El sello sigue al actor al recibir el golpe.
      const sellos = [];
      for (const u of U) if (u.side) {
        const m = META(u), cima = m.head + (m.headAuto ? 1 : 4);
        let mejor = Infinity;
        for (const dx of [0, -15, 15, -m.half - 10, m.half + 10]) {
          const dy = Math.abs(dx) > 15 ? -m.head * .7 : -cima;
          const x = u.hx + dx, y = u.hy + Math.round(dy);
          let coste = Math.abs(dx);
          if (x < 10 || x > W - 10 || y < techo + 9) coste += 500;
          for (const v of U) {
            if (v === u) continue;
            const a = META(v);
            if (Math.abs(v.hx - x) < a.half + 10 && y < v.hy + 11 &&
                y > v.hy - (esGrande(v) ? a.gy : a.head + 12)) coste += 200;
          }
          if (sellos.some(v => Math.abs(v.x - x) < 21 && Math.abs(v.y - y) < 22)) coste += 300;
          if (coste < mejor) {
            mejor = coste;
            u.selloX = dx; u.selloY = y - u.hy;
          }
        }
        sellos.push({x:u.hx + u.selloX, y:u.hy + u.selloY});
      }
    };
    const heroes = U.filter(u => !u.side);
    // ---------------- HUD
    const hud = document.createElement('div'); hud.className = 'px-hud'; root.appendChild(hud);
    hud.innerHTML = `<div class="px-title"><small>${opts.sub || (E.placeName ? E.placeName(opts.bg || opts.place).sub : 'Capítulo 2')}</small><b>${opts.title || (E.placeName ? E.placeName(opts.bg || opts.place).n : 'Bosque de cedros')}</b></div>
      <div class="px-kiz"><b>絆</b><span><i></i></span><small>Kizuna</small></div>
      <div class="px-party">${heroes.map(u => `<div class="px-pc" data-i="${U.indexOf(u)}"><canvas></canvas><div><b>${u.n}<small>${CLS(u.id).n}</small></b><span class="px-hpb"><i></i></span><span class="px-kib"><i></i></span><em></em></div></div>`).join('')}</div>
      <div class="px-pad">${['X', 'Y', 'A', 'B'].map((L, i) => `<button class="px-pb p${L}" data-s="${i}"><span class="px-ki"></span><canvas width="20" height="20"></canvas><em>${L}</em><span class="px-name"></span><small></small></button>`).join('')}<button class="px-combo" data-s="combo"><b>絆</b><small>Combo</small></button></div>
      <div class="px-call"></div><div class="px-ban"></div><div class="px-sum"></div><div class="px-flash"></div>`;
    hud.querySelectorAll('.px-pc').forEach(e => { const u = U[+e.dataset.i]; const pc = portraitOf(u.id), c = e.querySelector('canvas'); c.width = pc.width; c.height = pc.height; c.getContext('2d').drawImage(pc, 0, 0); });
    fit(); addEventListener('resize', fit);
    let kizuna = retomada?.kizuna ?? (opts.show ? 100 : 20), comboUsed = retomada?.comboUsado ?? false;
    if (opts.show && !retomada) {
      heroes.forEach(u => u.ki = KCOST);
      U.filter(u => u.side).forEach(u => { u.max *= 3; u.hp = u.max; });
    }
    const turn = document.createElement('div');
    turn.className = 'px-turn';
    turn.setAttribute('aria-live', 'polite');
    hud.appendChild(turn);
    let upcoming = [];
    // Un aturdimiento consume el turno, pero no adelanta la técnica del jefe.
    const cicloJefe = 3;
    // A media vida pasa de elegir al azar a alternar el repertorio de su ficha.
    // Los especiales mantienen su propio reloj y no consumen una técnica normal.
    const despierto = u => u?.boss && u.hp > 0 && u.hp * 2 <= u.max;
    const tecnica = u => despierto(u) && u.sk?.length ? u.sk[(u.siguiente || 0) % u.sk.length] : null;
    const fichaTurno = (celda, u, etiqueta) => {
      const jefe = u?.boss && !u.stun && E.BOSS?.special?.[u.id];
      const carga = jefe ? 1 + (u.turns || 0) % cicloJefe : 0;
      const aviso = u?.stun ? 'Aturdido' : carga === cicloJefe ? 'Especial'
        : carga ? 'Carga ' + carga + '/' + cicloJefe : '';
      const titulo = aviso ? etiqueta + ' · ' + aviso : etiqueta;
      const ataque = jefe && carga !== cicloJefe && tecnica(u);
      const nombre = ataque ? (ataque[2] === 'spore' ? 'Ataque en fila' : ataque[2] === 'leap' ? 'Salto individual' : 'Golpe individual') : u ? u.n : 'Nueva ronda';
      celda.title = ataque ? u.n + ' · ' + ataque[0] : nombre;
      // Las actualizaciones de vida también llaman a nextTurn. No repetir avisos
      // al lector de pantalla ni reiniciar la animación si el turno sigue igual.
      if (celda.firstChild.textContent !== titulo) celda.firstChild.textContent = titulo;
      if (celda.lastChild.textContent !== nombre) celda.lastChild.textContent = nombre;
      celda.classList.toggle('enemy', !!u?.side);
      celda.classList.toggle('px-carga', carga > 0);
      celda.classList.toggle('px-peligro', carga === cicloJefe);
      celda.classList.toggle('px-aturdido', !!u?.stun);
    };
    const showTurn = (a, order) => {
      hud.querySelector('.px-title').hidden = true;
      upcoming = order.slice(order.indexOf(a) + 1);
      turn.innerHTML = '<div><small>Ahora</small><strong></strong></div><div><small>Después</small><strong></strong></div>';
      fichaTurno(turn.firstChild, a, 'Ahora');
      hud.querySelectorAll('.px-pc').forEach(e => e.classList.toggle('acting', U[+e.dataset.i] === a));
      nextTurn();
    };
    const nextTurn = () => {
      if (!turn.lastChild) return;
      const next = upcoming.find(u => u.hp > 0 && !u.stun);
      fichaTurno(turn.lastChild, next, 'Después');
    };
    const upd = () => { nextTurn(); hud.querySelectorAll('.px-pc').forEach(e => { const u = U[+e.dataset.i]; e.querySelector('.px-hpb i').style.width = (u.hp / u.max * 100) + '%'; e.querySelector('.px-kib i').style.width = Math.min(100, u.ki) + '%'; e.querySelector('em').textContent = u.hp + ' / ' + u.max; e.classList.toggle('ko', u.hp <= 0); e.classList.toggle('low', u.hp > 0 && u.hp < u.max * .3); e.classList.toggle('kifull', u.ki >= KCOST); estadoEquipo(e, u); });
      const kz = hud.querySelector('.px-kiz'); kz.querySelector('i').style.width = kizuna + '%'; kz.classList.toggle('full', kizuna >= 100); };
    SAVE.tut = SAVE.tut || {}; let tipOn = null; const tipQ = [];
    const TIPS = {
      pad: ['Tu turno', 'Con la cruceta, cambia de héroe a izquierda o derecha y de objetivo arriba o abajo. También puedes tocar a un héroe y a un rival de la primera fila. Toca Poderes para comparar antes de elegir o pulsa el gatillo izquierdo. Cada héroe tiene un turno por ronda.'],
      atk: ['Golpe a tiempo', 'Al atacar aparece un aro dorado que se cierra sobre el botón del poder que elegiste. Presiona ese mismo botón (o toca la pantalla) justo cuando el aro llegue a su tamaño: golpe perfecto ×1.5. Si te adelantas, te pasas o presionas otro botón, el golpe es normal.'],
      def: ['Bloqueo a tiempo', 'Cuando una sombra te ataque, aparece un aro azul. Presiona cualquier botón (o toca la pantalla) justo cuando se cierre y el golpe casi no te hará daño.'],
      sello: ['Los sellos', 'Cada sombra tiene un sello de 5 pétalos: 刃 corte, 拳 golpe, 矢 distancia, 術 magia y 言 palabra. Al usar un tipo de ataque, su pétalo se descubre: rojo si es su debilidad (×1.5), azul si lo resiste.'],
      debil: ['¡Debilidad!', 'Cada golpe a su debilidad agrieta el sello. Con 3 grietas la sombra queda aturdida y pierde su turno.'],
      ki: ['Ki lleno', 'La barra dorada bajo tu retrato es el Ki. Se llena despacio con cada acción y más con los golpes y bloqueos perfectos. Lleno, el botón dorado lanza tu definitivo.'],
      combo: ['Combo Kizuna', 'Los perfectos de todo el equipo llenan 絆 Kizuna (arriba). Lleno, aparece el botón Combo: atacan juntos los aliados en pie.'],
      nombre: ['Nombre verdadero', 'Descubriste los 5 pétalos: la sombra recupera su nombre, pierde su resistencia y recibe más daño.'] };
    const tip = (k) => { if (auto || SAVE.tut[k] || !TIPS[k] || opts.noTips) return Promise.resolve(); SAVE.tut[k] = 1; store(); return new Promise(res => { const [t, d] = TIPS[k]; const e = document.createElement('div'); e.className = 'px-tip'; e.innerHTML = `<div><small>Cómo se juega</small><b>${t}</b><p>${d}</p><button>Entendido <em>A</em></button></div>`; hud.appendChild(e); requestAnimationFrame(() => e.classList.add('on')); SX.sel();
      const fin = () => { if (!tipOn) return; tipOn = null; e.classList.remove('on'); SX.ok(); setTimeout(() => e.remove(), 250); res(); }; setTimeout(() => { tipOn = fin; }, 500); e.querySelector('button').onclick = (ev) => { ev.stopPropagation(); tipOn = tipOn || fin; fin(); }; }); };
    const tipLater = (k) => { if (!auto && !SAVE.tut[k] && !tipQ.includes(k)) tipQ.push(k); };
    const tipFlush = async () => { while (tipQ.length) await tip(tipQ.shift()); };
    const call = (t, cls = '') => { const e = hud.querySelector('.px-call'); e.className = 'px-call ' + cls; e.textContent = t; void e.offsetWidth; e.classList.add('on'); };
    const banner = (t, sub) => new Promise(r => { const e = hud.querySelector('.px-ban'); e.innerHTML = `<b>${t}</b>${sub ? `<small>${sub}</small>` : ''}`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on');
      // Retirar el aviso antes de habilitar la siguiente acción.
      setTimeout(() => { e.classList.remove('on'); r(); }, 1500); });
    const sumTitle = (kan, name, who) => { const e = hud.querySelector('.px-sum'); e.innerHTML = `<i>${kan}</i><b>${name}</b><small>${who}</small>`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); };
    const flashScreen = (c = '#fff') => { const e = hud.querySelector('.px-flash'); e.style.background = c; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); };
    // ---------------- efectos
    const FX = [], NUM = [], PT = []; let shake = 0, hold = 0, camX = 0, camGoal = 0, ring = null, dark = 0, beam = null; const BIG = []; // BIG: objetos de cinemática
    const sparks = (x, y, col, n = 12, sp = 2) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(.4, 1) * sp; PT.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: rnd(.25, .5), c: i % 3 ? col : '#ffffff', s: i % 4 ? 1 : 2, gr: .12 }); } };
    const dust = (x, y, dir, n = 4) => { for (let i = 0; i < n; i++) PT.push({ x: x + rnd(-2, 2), y: y - 1, vx: -dir * rnd(.2, .7), vy: -rnd(.1, .4), life: rnd(.3, .5), c: '#d8c0a0', s: 2, gr: 0, fade: 1 }); };
    const debris = (x, y, n = 30) => { for (let i = 0; i < n; i++) PT.push({ x: x + rnd(-14, 14), y, vx: rnd(-2.4, 2.4), vy: -rnd(1.5, 4.5), life: rnd(.6, 1.1), c: ['#8a6644', '#b08658', '#5a4030', '#cfb08a'][i % 4], s: i % 3 ? 2 : 3, gr: .16 }); };
    const estela = (e, k) => {
      if (!movimiento || k >= 1) return;
      const zarpa = ['claw', 'claws', 'stonepaw', 'fang', 'bite'].includes(e.tipo);
      const onda = ['push', 'grab', 'bash', 'staff'].includes(e.tipo);
      g.save();
      for (let fila = -1; fila <= 1; fila++) {
        const punta = Math.min(1, 2.4 * k - Math.abs(fila) * .14);
        const ancho = onda ? 18 : 46;
        const x = e.x + e.dir * (punta - .6) * ancho;
        g.globalAlpha = 1 - k * k;
        g.fillStyle = !fila ? '#fffee6' : zarpa ? '#ff9273' : '#8de5ff';
        for (let i = 0; i < 48; i++) {
          const t = i / 48, u = t * 2 - 1;
          if (!onda && t > Math.min(punta, 1 - k)) break;
          const dx = onda ? fila * 5 - u * u * 11 : -t * ancho;
          const dy = onda ? u * (9 + k * 24) : fila * 6 - (zarpa ? t * 29 - 10 : t * fila * 4);
          g.fillRect(Math.round(x + dx * e.dir), Math.round(e.y + dy), 1, i < 16 && !onda ? 2 : 1);
        }
      }
      g.restore();
    };
    // La luz se abre desde la espada. Cada fila es una sección de dos parábolas
    // que se tocan en los extremos, de modo que las puntas conservan un solo píxel.
    const siluetas = new WeakMap();
    let capaLuna;
    const recordarPose = (u, f, x, y, mirror, sq) => {
      let pose = siluetas.get(u);
      if (!pose) { pose = {}; siluetas.set(u, pose); }
      pose.cv = f.white; pose.x = x; pose.y = y; pose.mirror = mirror; pose.sq = sq;
    };
    const mediaLuna = (e, k) => {
      if (k >= 1) return;
      const viajera = e.k === 'blade', iai = e.k === 'iai';
      const proyectil = viajera && e.y1 != null;
      const tx = proyectil ? e.x1 : viajera ? e.x1 - 30 * e.dir : e.x;
      const ty = proyectil ? e.y1 + 16 : e.y + (iai ? 20 : 18);
      const x = Math.round(viajera ? e.x0 + (e.x1 - e.x0) * k : e.x);
      const y = Math.round(proyectil ? e.y0 + (e.y1 - e.y0) * k : e.y + (iai ? 2 : 0));
      const rival = e.dir < 0;
      const c = capaDeLuz();
      c.scale(e.dir, 1);
      const fondo = rival ? '#7030c7' : '#135784';
      const centro = rival ? '#c181ff' : '#22c7cb';
      const luz = rival ? '#fbd6ff' : '#93ffeb';
      const oro = rival ? '#ffa2c6' : '#ffbf50';
      const radio = viajera ? (portrait ? 10 : 12) : iai ? 15 : e.r * .7;
      const largo = viajera ? 40 : iai ? 49 : e.r * 2.1;
      const va = movimiento ? Math.min(1, k * 2.1) : 1;
      const avance = 1 - (1 - va) ** 4;
      const fin = movimiento ? Math.max(0, (k - .54) / .46) : k;
      const alto = Math.round(radio * (.42 + .58 * avance + .1 * fin));
      const ancho = Math.round(largo * (.3 + .7 * avance));
      const frente = Math.round(viajera ? 4 : -1 + ancho * .72 + 4 * fin);
      const grosor = (iai || e.big ? 11 : 8) * (1 - fin);
      for (let j = -alto; j <= alto; j++) {
        const u = j / alto;
        const forma = 1 - u * u;
        const punta = frente - Math.round(ancho * u * u + (iai ? 5 : 2) * u);
        const w = Math.round(grosor * forma);
        // Solapar filas en las puntas evita escalones sueltos sin suavizar los píxeles.
        const n = Math.max(1, Math.ceil((2 * ancho * Math.abs(u) + 5) / alto));
        c.fillStyle = fondo; c.fillRect(punta - w - n - 1, j, w + n + 1, 1);
        c.fillStyle = centro; c.fillRect(punta - w - n + 1, j, w + n, 1);
        const brillo = Math.round(w * .68);
        c.fillStyle = luz; c.fillRect(punta - brillo - n + 1, j, brillo + n, 1);
        const filo = Math.round(w * .38);
        c.fillStyle = '#fffde9'; c.fillRect(punta - filo - n + 1, j, filo + n, 1);
        if (w > 2) {
          c.fillStyle = oro; c.fillRect(punta - w - n, j, 2, 1);
        }
      }
      if (movimiento) {
        // Dos ecos abiertos, con arrastre distinto, dejan despejado el centro.
        for (let i = 0; i < 2; i++) {
          c.fillStyle = i ? oro : luz;
          c.globalAlpha = (.95 - .25 * i) * (1 - fin);
          for (let j = 0; j < 2 * alto; j++) {
            const v = j / (2 * alto);
            if (v < .22 + .63 * fin || v > .72 + .24 * avance) continue;
            const u = i ? -v : v;
            const px = frente - Math.round(ancho * u * u + (iai ? 5 : 2) * u + 9 + 7 * (1 - v) + fin * 6);
            c.fillRect(px, Math.round(u * alto), Math.max(1, Math.round(2 + v * 2)), 1);
          }
        }
      }
      proyectar(c, x, y, tx, ty, 1 - fin * fin);
    };
    // El lienzo pequeño se comparte. Excluir a quienes quedan detrás del
    // golpe. En un bloqueo, el escudo también cubre la punta del arma rival.
    const capaDeLuz = () => {
      if (!capaLuna) {
        const cv = document.createElement('canvas');
        cv.width = 96; cv.height = 64;
        capaLuna = cv.getContext('2d');
        capaLuna.imageSmoothingEnabled = false;
      }
      capaLuna.clearRect(0, 0, 96, 64);
      capaLuna.save();
      capaLuna.translate(48, 32);
      return capaLuna;
    };
    const proyectar = (c, x, y, tx, ty, alpha, atacante) => {
      c.restore();
      c.save();
      c.globalCompositeOperation = 'destination-out';
      for (const u of U) {
        const a = siluetas.get(u);
        if (!a || u === atacante || u.fuga || (u.hp <= 0 && u.koT >= 1.2)) continue;
        if (Math.abs(u.x - tx) <= 2 && Math.abs(u.y - ty) <= 1) continue;
        const m = META(u);
        if (Math.abs(a.x - x) > 48 + a.cv.width || a.y + a.cv.height < y - 32 || a.y - a.cv.height > y + 32) continue;
        c.save();
        c.translate(48 + a.x - x, 32 + a.y - y);
        c.scale((a.mirror ? -1 : 1) * (1 + a.sq * .55), 1 - a.sq);
        c.drawImage(a.cv, -m.gx, -m.gy);
        c.restore();
      }
      c.restore();
      g.save();
      g.globalAlpha *= clamp(alpha, 0, 1);
      g.drawImage(c.canvas, x - 48, y - 32);
      g.restore();
    };
    // Pintar por capas, desde la sombra al filo. Reutilizar el mismo buffer
    // de coordenadas evita listas de puntos por cuadro en las curvas largas.
    const puntos = new Int16Array(256 * 3);
    let nPuntos = 0;
    const puntoLuz = (x, y, radio) => {
      puntos[nPuntos++] = Math.round(x);
      puntos[nPuntos++] = Math.round(y);
      puntos[nPuntos++] = Math.round(radio);
    };
    const repasar = (c, colores) => {
      for (let r = colores.length - 1; r >= 0; r--) {
        c.fillStyle = colores[r];
        for (let i = 0; i < nPuntos; i += 3) {
          if (puntos[i + 2] >= r) c.fillRect(puntos[i] - r, puntos[i + 1] - r, 2 * r + 1, 2 * r + 1);
        }
      }
      nPuntos = 0;
    };
    const oro = ['#fffbe0','#ffd467','#f78939','#c33852','#75254e'];
    const azul = ['#f4ffff','#8ff8ff','#30b8e8','#395bc9','#402e72'];
    const trazarLanza = (c, tipo, t) => {
      const avance = ease(Math.min(1, t * 2.4));
      if (tipo === 'spin') {
        // Dos medias espirales que se persiguen a distinta altura.
        for (const d of [1,-1]) {
          for (let i = 0; i <= 80; i++) {
            const u = i / 80, a = t * 6.28 - 2.65 * (1 - u);
            const x = d * Math.cos(a) * (18 + 10 * avance);
            const y = d * (Math.sin(a) * 8 + 5) + 2;
            puntoLuz(x, y, 3 * u * (1 - t * .45));
          }
          repasar(c, d === 1 ? oro : azul);
        }
      } else if (tipo === 'fang') {
        // Colmillos ascendentes, curvos y afilados en la punta.
        for (const d of [-1,1]) for (let j = 0; j < 32 * avance; j++) {
          const u = j / 32;
          puntoLuz(-7 + 21 * u - 13 * u ** 3 + d * 6, 14 - j - d * 3, 4 * (1 - u));
        }
        repasar(c, oro);
      } else {
        const yari = tipo === 'spear', avanceX = tipo === 'rush' ? 36 : yari ? 30 : 21;
        const punta = Math.round(-8 + avanceX * avance), largo = yari ? 58 : 39;
        const grosor = tipo === 'charge' ? 5 : 3;
        for (let i = -largo; i <= 0; i++) {
          const r = Math.min(-i / 12, (largo + i) / (largo - 12));
          const y = Math.round(-.14 * (punta + i));
          puntoLuz(punta + i, y, grosor * r);
        }
        repasar(c, oro);
        // Dos cintas de laca se abren al atravesar la defensa.
        for (const d of [-1, 1]) for (let i = 0; i < 32; i++) {
          const x = punta - i - 5, p = i / 32;
          const y = -x * .14 + d * (4 + 6 * p + Math.sin(p * 6.28 - t * 9) * 2);
          puntoLuz(x, y, Math.sin(p * Math.PI) * 1.6);
        }
        repasar(c, azul);
      }
    };
    const trazarBloqueo = (c, t) => {
      const r = Math.round(7 + ease(Math.min(1, t * 3.4)) * 13);
      // La cúpula queda abierta hacia el héroe. Un diamante para el bloqueo.
      for (let j = -r; j <= r; j++) {
        const p = j / r, w = 1 - p * p;
        const x = Math.round(4 + w * 11);
        c.fillStyle = '#40cdff44'; c.fillRect(4, j, x - 4, 1);
        puntoLuz(x, j, 2.6 * w);
        if (Math.abs(p) < .7) puntoLuz(x + 6, j, 0);
      }
      repasar(c, azul);
      for (let j = -8; j <= 8; j++) {
        const w = Math.round(5 * (1 - Math.abs(j) / 8));
        c.fillStyle = '#372462'; c.fillRect(9 - w, j, 2 * w + 1, 1);
        if (w) { c.fillStyle = '#90ecff'; c.fillRect(10 - w, j, w * 2 - 1, 1); }
        if (w > 1) { c.fillStyle = '#2d87ce'; c.fillRect(10, j, w - 1, 1); }
      }
      c.fillStyle = '#ffffff'; c.fillRect(7, 0, 5, 1); c.fillRect(9, -4, 1, 9);
    };
    const choque = (e, k) => {
      if (k >= 1) return;
      const t = movimiento ? k : .42, c = capaDeLuz();
      if (e.tipo === 'bloqueo') trazarBloqueo(c, t);
      else trazarLanza(c, e.tipo, t);
      proyectar(c, e.x, e.y, e.x, e.y + 18, Math.min(1, (1 - k) * 2.4), e.atacante);
    };
    const bloquear = (u, atacante) => FX.push({ k: 'choque', tipo: 'bloqueo', atacante, x: Math.round(u.x), y: Math.round(u.y - 18), t: 0, d: .4 });
    // La explosión se abre a los costados y se lee incluso durante el freno
    // de impacto. Cada rama se dibuja desde la base hasta la punta.
    const relampago = ['#fffef0','#ffff85','#fc990f','#893a9e'];
    const trazarElemento = (e, k) => {
      if (k >= 1) return;
      const c = capaDeLuz(), t = movimiento ? k : .45;
      const acento = e.el === 'fire' ? oro : e.el === 'thunder' ? relampago : azul;
      const altura = Math.round((e.big ? 34 : 26) * Math.sin(Math.PI * (t ** .66)));
      for (const d of [-1, 1]) {
        if (e.el === 'water') {
          // Abanico de espuma con la cresta vuelta hacia el centro.
          for (let j = 0; j < 34; j++) {
            const u = j / 33, a = u * 3.6;
            const x = 3 + (10 + 7 * t) * u + 8 * Math.sin(a);
            const y = 13 - altura * (.62 - .6 * Math.cos(a)) * .64;
            puntoLuz(d * x, y, 3.6 * Math.sin(.2 + u * 2.8));
          }
          if (t > .19 && t < .86) c.drawImage(motivo('gota'), d * 22 - 3, 5 - altura);
        } else if (e.el === 'thunder') {
          for (let j = 0; j < altura; j++) {
            const w = (j + (d > 0 ? 2 : 0)) % 12;
            const x = 8 + j * .5 + (w < 7 ? w : 7 - (w - 7) * 1.4);
            puntoLuz(d * x, 11 - j, j < altura * .65 ? 2 : 1);
          }
        } else {
          // Lenguas de fuego largas y cortas, de arranques desfasados.
          for (let i = 0; i < 2; i++) {
            const h = Math.round(altura * (i ? .63 : 1));
            for (let j = 0; j < h; j++) {
              const u = j / h, a = (i + t) * 7 + u * 5.5 + d;
              const x = 6 + 7 * i + 7 * u + Math.sin(a) * (2 + u);
              const r = Math.min(1, .32 + u * 4, (1 - u) * 1.45) * (i ? 2 : 4);
              puntoLuz(d * x, 12 - j - i * 2, r);
            }
          }
        }
      }
      repasar(c, acento);
      proyectar(c, Math.round(e.x), Math.round(e.y), e.x, e.y + 16, Math.min(1, 3 * (1 - k)));
    };
    // El segundo filo vuelve a encender la primera diagonal sobre el mismo rival.
    const cruzAcero = (e, k) => {
      if (k >= 1) return;
      g.save();
      g.translate(Math.round(e.x), Math.round(e.y));
      const r = e.r;
      const punta = movimiento ? Math.round(r * (2 * Math.min(1, k * 4) - 1)) : r;
      for (let i = 0; i <= e.h; i++) {
        const eco = e.h && !i;
        g.globalAlpha = (eco ? .72 : 1) * (1 - k * k);
        const fin = eco ? r : punta;
        for (let x = -r; x <= fin; x++) {
          const y = Math.round((i ? -x : x) * .83);
          const ancho = Math.round((1 - Math.abs(x) / r) * (1 - k) * (eco ? 3 : 5));
          g.fillStyle = i ? '#4a33ab' : '#b43551';
          g.fillRect(x, y - ancho, 1, 2 * ancho + 1);
          g.fillStyle = i ? '#5ceaff' : '#ffb638';
          g.fillRect(x, y - (ancho >> 1), 1, ancho + 1);
          g.fillStyle = '#fffdeb';
          g.fillRect(x, y, 1, 1);
        }
      }
      g.restore();
    };
    const slashFx = (x, y, dir, col, big) => FX.push({ k: 'slash', x, y, dir, col, t: 0, d: .26, r: big ? 18 : 14, big });
    const ringFx = (x, y, col, r = 16, d = .35) => FX.push({ k: 'ring', x, y, col, t: 0, d, r });
    // Una pila por objetivo. El golpe más reciente queda junto a su vida.
    const num = (u, v, col, crit) => {
      let bar = NUM.find(b => b.u === u);
      if (!bar) {
        bar = { u, hits: [], trail: 0 };
        NUM.push(bar);
      }
      const last = bar.hits[bar.hits.length - 1];
      const delay = last ? Math.max(0, .13 - last.t) : 0;
      bar.hits.push({ v: String(v), col, crit, t: -delay });
      bar.t = -delay;
      bar.trail = Math.max(bar.trail, Math.min(u.max, u.hp + (typeof v === 'number' ? v : 0)));
    };
    const drawHits = dt => {
      if (!NUM.length) return;
      g.save();
      for (let i = 0; i < NUM.length; i++) {
        const b = NUM[i], u = b.u;
        b.t += dt;
        if (b.t >= 1.7) { NUM.splice(i--, 1); continue; }
        const x = Math.round(u.x - camX), y = Math.round(u.y + u.dy - META(u).head);
        const ancla = u.side ? Math.min(y - 12, Math.round(u.y + u.dy + u.selloY - 15)) : y - 12;
        // Al atacar a un grupo se abren columnas hacia el centro del campo.
        // Los dos impactos anteriores comparten una fila sobre el último.
        const w = 42, h = b.hits.length > 1 ? 44 : b.hits.length ? (b.hits[0].crit ? 34 : 28) : 14;
        const top = Math.max(portrait ? 32 : 26, Math.ceil(64 / SC));
        const edge = w / 2 + 2, side = u.side ? 1 : -1;
        let base = clamp(x, edge, W - edge);
        if (portrait && NUM.length > 1 && u.row === 0) {
          const back = NUM.some(o => o.u.side === u.side && o.u.row > 0);
          if (back) base = side > 0 ? Math.min(base, W - edge - w - 2) : Math.max(base, edge + w + 2);
        }
        let score = Infinity;
        for (const offset of [0, 14, -14, 28, -28, 44, -44, 88, -88]) {
          const cx = clamp(base + offset * side, edge, W - edge);
          let cy = Math.max(top + h, ancla);
          for (let j = 0; j < i; j++) {
            const other = NUM[j];
            if (Math.abs(cx - other.x) < w && cy + 4 > other.y - other.h && cy - h < other.y + 4) {
              cy = other.y - other.h - 4;
              j = -1;
            }
          }
          // En formación diagonal una barra centrada puede tapar la cara
          // o el sello del compañero que está en la fila de atrás.
          let cover = 0;
          for (const peer of U) {
            if (peer === u || peer.hp <= 0 || Math.abs(peer.x - camX - cx) > 30) continue;
            const head = peer.y + peer.dy - META(peer).head;
            if (cy + 4 >= head - (peer.side ? 7 : -6) && cy - h <= peer.y - 2) cover += 72;
          }
          const cost = cover + Math.abs(cx - base) + Math.abs(cy - ancla) + Math.max(0, top + h - cy) * 6;
          if (cost < score) { score = cost; b.x = cx; b.y = cy; b.h = h; }
          if (!cost) break;
        }
        const left = b.x - w / 2, bottom = b.y;
        const hp = u.hp / u.max, color = hp < .25 ? '#ff667a' : hp < .5 ? '#ffc767' : '#76edba';
        g.globalAlpha = clamp((1.7 - b.t) * 4, 0, 1);
        g.fillStyle = '#21152e'; g.fillRect(left + 1, bottom - 9, w - 2, 10); g.fillRect(left, bottom - 8, w, 8);
        const label = String(u.hp), len = w - 5 - label.length * 4;
        if (b.t > .24) b.trail = Math.max(u.hp, b.trail - u.max * dt * 1.5);
        g.fillStyle = '#977493'; g.fillRect(left + 2, bottom - 9, w - 4, 1);
        g.fillStyle = '#58354c'; g.fillRect(left + 2, bottom - 6, len, 4);
        g.fillStyle = '#ff9668'; g.fillRect(left + 2, bottom - 6, Math.ceil(len * b.trail / u.max), 4);
        const fill = Math.ceil(len * hp);
        g.fillStyle = color; g.fillRect(left + 2, bottom - 6, fill, 4);
        g.fillStyle = '#fff7c8'; g.fillRect(left + 2, bottom - 6, fill, 1);
        drawNum(g, label, left + w - 1 - label.length * 2, bottom - 7, color, 1);
        const pin = clamp(x, left + 3, left + w - 4);
        g.fillStyle = '#21152e'; g.fillRect(pin - 2, bottom + 1, 5, 2); g.fillRect(pin - 1, bottom + 3, 3, 1);
        g.fillStyle = color; g.fillRect(pin - 1, bottom + 1, 3, 1); g.fillRect(pin, bottom + 2, 1, 1);
        let row = 0;
        for (let j = b.hits.length - 1; j >= 0; j--) {
          const n = b.hits[j]; n.t += dt;
          if (n.t < 0) continue;
          if (n.t >= 1.12 || row >= 3) { b.hits.splice(j, 1); continue; }
          const sc = row ? 1 : n.crit && n.v.length <= 3 ? 3 : 2;
          const rise = !row && n.t < .2 ? Math.round(2 * Math.sin(n.t * Math.PI * 5)) : 0;
          g.globalAlpha = clamp((1.12 - n.t) * 4, 0, 1);
          const dx = row === 2 ? -10 : row === 1 && j && b.hits[j - 1].t < 1.12 - dt ? 10 : 0;
          drawNum(g, n.v, b.x + 1 + dx, bottom - (row ? 38 : 13 + 5 * sc) - rise, n.col, sc);
          row++;
        }
      }
      g.restore();
    };

    // ---------------- efectos de elemento (fuego, agua, rayo, viento, sonido, hoja, acero, luz, sombra)
    // Partículas «vivas»: cambian de color con la edad (fuego: blanco → amarillo → naranja → rojo → humo), crecen y se apagan, con halo suave.
    const PAL = { fire: ['#ffffff', '#fff3a0', '#ffc83a', '#ff7a1a', '#d8301a', '#5a2030'], blue: ['#ffffff', '#d8f4ff', '#8ad0ff', '#4a8aff', '#2a40c8', '#1a1a50'],
      water: ['#ffffff', '#d8f6ff', '#8ad8ff', '#3aa0e8', '#1f6ab8'], thunder: ['#ffffff', '#fffbd0', '#fff27a', '#ffd23a', '#a8c8ff'], wind: ['#ffffff', '#e8fff4', '#bff0dc', '#8ad8c0'],
      sound: ['#ffffff', '#ffe8f6', '#ffb0d8', '#d070b0'], leaf: ['#e8ffb0', '#a8e070', '#5ab848', '#2f7a3a'], petal: ['#ffffff', '#ffe0ee', '#ffb0d0', '#f078a8'], steel: ['#ffffff', '#e0f0ff', '#a8c0e0', '#6a7a98'],
      light: ['#ffffff', '#fffbe0', '#ffe9a0', '#ffd060', '#e09a2a'], shadow: ['#e8d0ff', '#c080ff', '#8a4ae0', '#4a2090', '#1a0a30'], ice: ['#ffffff', '#e8f8ff', '#bfe8ff', '#7ab8e8'], rock: ['#e8d0a8', '#cfb08a', '#a07a50', '#6a4a30'] };
    const EL_OF = { foxfire: 'blue', bluefire: 'blue', tails: 'blue', lanterns: 'fire', firewing: 'fire', plumes: 'fire', mane: 'fire', fire: 'fire', eternalfire: 'fire', phoenix: 'fire',
      water: 'water', wave: 'water', tide: 'water', pearl: 'water', whirlpool: 'water', bolt: 'thunder', thunder: 'thunder', sparks: 'thunder', cloud: 'thunder',
      gust: 'wind', tornado: 'wind', fan: 'petal', feather: 'steel', kunai: 'steel', pin: 'steel', music: 'sound', echo: 'sound', hush: 'sound', roots: 'leaf', ball: 'light', sunray: 'light', spore: 'shadow' };
    const hexA = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;
    // una partícula de elemento; life en segundos
    const ep = (el, x, y, vx, vy, life, s = 2, o = {}) => PT.push(Object.assign({ el, x, y, vx, vy, life, L0: life, s, gr: 0, ph: Math.random() * 6.28 }, o));
    const flame = (x, y, el = 'fire', n = 6, sp = 1) => { for (let i = 0; i < n; i++) ep(el, x + rnd(-3, 3), y + rnd(-2, 2), rnd(-.25, .25) * sp, -rnd(.35, .9) * sp, rnd(.35, .7), Math.random() < .35 ? 3 : 2); };
    const smoke = (x, y, n = 3) => { for (let i = 0; i < n; i++) ep('smoke', x + rnd(-4, 4), y + rnd(-3, 1), rnd(-.2, .2), -rnd(.15, .4), rnd(.7, 1.2), 2); };
    const elBurst = (x, y, el, n = 26, sp = 2.4) => { el = PAL[el] ? el : (EL_OF[el] || 'light');
      if (el === 'fire' || el === 'blue' || el === 'water' || el === 'thunder') {
        FX.push({ k: 'elemento', x, y, el, big: n > 30, t: 0, d: el === 'thunder' ? .32 : .49 });
      }
      if (el === 'fire' || el === 'blue') { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(.3, 1) * sp; ep(el, x, y, Math.cos(a) * v, Math.sin(a) * v * .7 - .6, rnd(.3, .65), Math.random() < .4 ? 3 : 2, { drag: .9 }); } for (let i = 0; i < n / 3; i++) ep(el, x + rnd(-8, 8), y + rnd(-4, 4), rnd(-.6, .6), -rnd(1, 2.4), rnd(.6, 1.1), 1, { gr: .03, ember: 1 }); smoke(x, y - 4, Math.ceil(n / 6)); }
      else if (el === 'water') { for (let i = 0; i < n; i++) { const a = rnd(-3, -.1), v = rnd(.6, 1.2) * sp; ep(el, x, y, Math.cos(a) * v, Math.sin(a) * v * 1.3, rnd(.4, .8), Math.random() < .3 ? 2 : 1, { gr: .14 }); } FX.push({ k: 'splash', x, y: y + 10, t: 0, d: .45, col: PAL.water[2] }); }
      else if (el === 'thunder') { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(.8, 1.6) * sp; ep(el, x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(.12, .3), 1, { streak: 1 }); } }
      else if (el === 'wind') { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(.5, 1.1) * sp; ep(el, x, y, Math.cos(a) * v, Math.sin(a) * v * .5, rnd(.3, .6), 1, { streak: 1, swirl: 1 }); } }
      else if (el === 'leaf' || el === 'petal') { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(.4, 1) * sp; ep(el, x, y, Math.cos(a) * v, Math.sin(a) * v - .8, rnd(.7, 1.2), 2, { gr: .03, drag: .94, flutter: 1 }); } }
      else { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(.4, 1) * sp; ep(el, x, y, Math.cos(a) * v, Math.sin(a) * v - .5, rnd(.25, .55), Math.random() < .3 ? 2 : 1, { gr: .06 }); } }
      FX.push({ k: 'star', x, y, t: 0, d: .2, el, big: n > 30 }); };
    // proyectil con cabeza que brilla y estela de su elemento; al llegar revienta
    const proj = (el, x0, y0, x1, y1, d = .42, o = {}) => new Promise(r => FX.push(Object.assign({ k: 'orb', el: PAL[el] ? el : 'light', x0, y0, x1, y1, t: 0, d, done: r, arc: 10 }, o)));
    // rayo que cae del cielo (zigzag con ramas)
    const boltFx = (x, y) => { const pts = []; let px = x + rnd(-14, 14); for (let yy = -4; yy < y; yy += rnd(5, 9)) { px += rnd(-5, 5); pts.push([px, yy]); } pts.push([x, y]); FX.push({ k: 'bolt', pts, t: 0, d: .28 }); elBurst(x, y, 'thunder', 22, 2.6); };
    // Estrella de impacto. Centro marfil y astillas del elemento.
    const STAR_C = { fire: '#ffb040', blue: '#7ab8ff', water: '#8ad8ff', thunder: '#fff27a', wind: '#bff0dc', sound: '#ffb0d8', leaf: '#a8e070', petal: '#ffb0d0', steel: '#e0f0ff', light: '#ffe9a0', shadow: '#c080ff', ice: '#bfe8ff', rock: '#cfb08a' };
    const impact = (x, y, col, big) => FX.push({ k: 'star', x, y, t: 0, d: big ? .24 : .18, col, big });
    // halo de ki lleno: llamita del color de la clase que sube alrededor del héroe
    const charge = (el, x, y, n = 16) => { el = PAL[el] ? el : 'light'; for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), r = rnd(12, 20); ep(el, x + Math.cos(a) * r, y + Math.sin(a) * r, -Math.cos(a) * r / 14, -Math.sin(a) * r / 14, .25, i % 3 ? 1 : 2); } FX.push({ k: 'star', x, y, t: 0, d: .25, el }); };
    const KIC = (u) => { const c = (CLS(u.id) || {}).col || '#ffd27a'; return c; };
    // dibujo de los efectos nuevos (se llama dentro de la cámara)
    const dot = (x, y, s, c) => { g.fillStyle = c; g.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s); };
    const glowDot = (x, y, r, c, a) => { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = hexA(c, a); for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - j * j))); g.fillRect(Math.round(x - w), Math.round(y + j), w * 2 + 1, 1); } g.restore(); };
    // Trayectorias en píxeles. Cada dibujo se reconstruye a partir del tiempo
    // del proyectil, sin generar partículas por fotograma ni girar al héroe.
    const rangedArc = {
      feather: 14, gust: 5, tornado: -4, water: 24, wave: -9, tide: -14, pearl: 19, whirlpool: 4,
      foxfire: 16, lanterns: 28, bluefire: 5, tails: 21, fan: 18, pin: 5, music: 14, kunai: 2,
      bolt: 0, thunder: 0, sparks: 7, cloud: 0, echo: 6, roots: 0, ball: 14, mane: 8,
      hush: 0, firewing: 17, sunray: 1, plumes: 30
    };
    const drawRanged = (e, k) => {
      const f = e.kind, P = PAL[e.el], phase = k * Math.PI, wave = Math.sin(phase);
      const fall = f === 'bolt' || f === 'cloud' || f === 'thunder';
      const z = fall ? k * k : k * (.72 + .28 * k);
      const x = fall ? e.x1 : e.x0 + (e.x1 - e.x0) * z;
      const y = fall ? e.y1 - (1 - z) * 55 : f === 'roots' ? e.y1 + 13 - k ** 6 * 13
        : e.y0 + (e.y1 - e.y0) * z - wave * rangedArc[f];
      const c = P[2], rim = P[4] || P[3], white = P[0], bright = P[1];
      const line = (a, b, u, v, color, w = 1) => {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(u - a), Math.abs(v - b))));
        g.fillStyle = color;
        for (let j = 0; j <= n; j++) g.fillRect(Math.round(x + a + (u - a) * j / n), Math.round(y + b + (v - b) * j / n), w, w);
      };
      const curl = (ox, oy, r, h, angle, span, color, w = 1) => {
        const n = Math.ceil(Math.abs(span) * Math.max(r, h));
        for (let j = 0; j <= n; j++) {
          const a = angle + span * j / n;
          dot(x + ox + Math.cos(a) * r, y + oy + Math.sin(a) * h, w, color);
        }
      };
      const flame = (a, b, len) => {
        for (let i = len; i >= 0; i--) {
          const v = b + Math.sin(i * .46 + phase * 5) * i * .22;
          const w = 1 + Math.floor(6 * (1 - i / len));
          dot(x + a - i, y + v, w + 2, rim);
          dot(x + a - i, y + v - 1, w, c);
          if (w > 2) dot(x + a - i, y + v - 1, w - 2, bright);
        }
        dot(x + a, y + b - 1, 3, white);
      };
      const feather = (a, b) => {
        for (let j = 1; j < 13; j++) {
          const w = Math.round(4 * Math.sin(j * Math.PI / 13));
          if (j !== 8) line(a - j, b - j * .4, a - j - 2, b - j * .4 - w, c, 2);
          line(a - j, b - j * .4, a - j - 2, b - j * .4 + w, rim);
        }
        line(a, b, a - 17, b - 7, white);
      };
      glowDot(x, y, e.big ? 12 : 8, c, .13);
      switch (f) {
        case 'feather': case 'plumes':
          if (f === 'plumes') { feather(-7, -8 * wave); feather(-8, 8 * wave); }
          feather(4, 1); break;
        case 'kunai': case 'pin':
          line(-25, 0, -10, 0, c); line(-12, 0, 6, 0, '#312139', 3);
          if (f === 'kunai') {
            curl(-14, 1, 3, 3, 0, 6.29, bright);
            for (let i = 0; i < 10; i++) line(7 - i, 0, 7 - i, Math.sin(i * .32) * 4, c, 2);
            line(-3, 0, 7, 0, white); line(-5, 0, -10, -wave * 6, '#ff525c', 2);
          } else {
            line(-11, 0, 7, 0, '#fff4a8');
            for (let i = 0; i < 5; i++) dot(x - 11 + Math.cos(i * 1.257 + phase) * 4, y + Math.sin(i * 1.257 + phase) * 4, 4, '#ff8db9');
            dot(x - 11, y, 3, '#fff080');
          }
          break;
        case 'fan': {
          const a = phase * 2 - 2.4;
          for (let j = 0; j <= 32; j++) {
            const angle = a + j * .074;
            line(0, 0, 14 * Math.cos(angle), 14 * Math.sin(angle), j % 4 ? c : '#ffe5a4', 2);
          }
          curl(0, 0, 15, 15, a, 2.4, '#b33365', 2);
          curl(0, 0, 12, 12, a, 2.4, white); dot(x, y, 4, '#ffcd58'); break;
        }
        case 'water': case 'wave': case 'tide':
          if (f === 'water') {
            for (let j = 0; j < 24; j++) {
              const u = Math.max(0, k - j * .008), q = u * (.72 + .28 * u);
              const a = e.x0 + (e.x1 - e.x0) * q, b = e.y0 + (e.y1 - e.y0) * q - Math.sin(u * Math.PI) * 24;
              dot(a, b, 2 + (j >> 2), rim); dot(a, b - 1, 1 + (j >> 2), c); dot(a, b - 2, 2, white);
            }
          } else {
            const h = f === 'tide' ? 15 : 10;
            for (let i = 0; i < 5; i++) curl(-3 * i, i, h, h - i, 2.5 + .15 * Math.sin(phase * 6), 2.9, i === 4 ? bright : P[4 - i], 4);
            curl(0, 0, h - 3, h - 3, 5, 2, white, 2);
          }
          break;
        case 'tornado': case 'whirlpool': case 'gust':
          for (let i = 0; i < 6; i++) {
            const r = f === 'tornado' ? 14 - i * 2 : f === 'gust' ? 12 : 5 + i * 2;
            curl(f === 'gust' ? -i * 3 : 0, i * 4 - 10, r, 4, phase * 7 + i * .7, 4.4, P[i % 3], 2);
          }
          break;
        case 'lanterns':
          for (let j = -7; j <= 7; j++) {
            const w = Math.round(6 - j * j * .06);
            line(-w, j, w, j, j % 3 ? '#ff5136' : '#bd2826');
            line(-w + 2, j, w - 2, j, bright);
          }
          for (const s of [-8, 8]) line(-4, s, 4, s, '#442044', 2);
          line(0, 10, -4, 14 + Math.sin(phase * 4), '#ffb328', 2); break;
        case 'bluefire': case 'foxfire': case 'tails': case 'mane': case 'firewing': {
          const count = f === 'tails' ? 4 : f === 'mane' ? 2 : f === 'bluefire' ? 0 : 1;
          for (let j = -count; j <= count; j++) {
            const spread = f === 'firewing' ? 12 : f === 'tails' ? 4 : 6;
            flame(-Math.abs(j) * 3, j * spread * wave, j ? 12 : f === 'bluefire' ? 26 : 18);
          }
          break;
        }
        case 'roots':
          for (let j = 0; j < 4; j++) {
            const h = 9 + Math.sin(phase * 6 + j) * 5, a = -j * 6, b = e.y1 + 14 - y;
            line(a, b, a - 4, b - h, '#86432f', 4); line(a, b, a - 4, b - h, '#dea163');
            line(a - 3, b - h, a + 1, b - h - 5, c, 2); dot(x + a, y + b - h - 4, 2, bright);
          }
          break;
        case 'music': case 'echo': case 'hush':
          for (let j = 0; j < 3; j++) curl(-j * 5, 0, 5 + j * 2, 8 + j * 3, -1.15, 2.3, P[j], 2);
          if (f === 'music') {
            line(-7, 4, -7, -6, bright, 2); line(-7, -6, 0, -8, white, 2);
            line(0, -8, 0, 2, bright, 2); dot(x - 8, y + 5, 5, c); dot(x - 1, y + 3, 5, c);
          } else if (f === 'hush') { curl(-5, 0, 9, 9, 0, 6.3, '#b482ff', 2); line(-11, 6, 1, -6, white, 2); }
          break;
        case 'bolt': case 'thunder': case 'cloud': case 'sparks': {
          if (f === 'cloud') for (let i = -2; i <= 2; i++) glowDot(x + i * 5, e.y1 - 54 + Math.abs(i) * 2, 7, '#8b72ea', .44);
          const n = f === 'thunder' ? 3 : 1;
          for (let j = 0; j < n; j++) {
            let a = 0, b = 0;
            for (let i = 1; i <= 7; i++) {
              const u = fall ? (j - (n - 1) / 2) * i * 1.6 : -i * 5;
              const v = Math.sin(i * 37 + phase * 4) * 5;
              const dx = fall ? u + v : u, dy = fall ? -i * 7 * z : v;
              line(a, b, dx, dy, '#7260ea', 3); line(a, b, dx, dy, c, 2); line(a, b, dx, dy, white);
              a = dx; b = dy;
            }
          }
          break;
        }
        case 'sunray': case 'ball': case 'pearl':
          if (f === 'sunray') { line(-33, 0, 0, 0, c, 3); line(-33, 1, 0, 1, white); }
          else curl(0, 0, 7, 7, 0, 6.3, c, 3);
          curl(0, 0, 12, f === 'ball' ? 12 : 4, phase * 5, 4.5, bright, 2);
          line(-4, 0, 4, 0, white); line(0, -6, 0, 6, white); break;
      }
      if (k === 1) e.done();
    };
    const FX2 = {
      ranged: drawRanged,
      cruz: cruzAcero,
      choque,
      elemento: trazarElemento,
      orb: (e, k) => { const P = PAL[e.el]; const x = e.x0 + (e.x1 - e.x0) * k, y = e.y0 + (e.y1 - e.y0) * k - Math.sin(k * Math.PI) * e.arc; const vx = (e.x1 - e.x0) / (e.d * 60), vy = (e.y1 - e.y0) / (e.d * 60);
        if (k < 1) { // estela continua: se rellena el tramo desde el cuadro anterior para que no queden puntitos sueltos
          const px0 = e.px == null ? x : e.px, py0 = e.py == null ? y : e.py; e.px = x; e.py = y; const segN = Math.max(1, Math.ceil(Math.hypot(x - px0, y - py0) / 2));
          if (e.el === 'fire' || e.el === 'blue') { for (let i = 0; i < segN; i++) { const tt = i / segN, sx2 = px0 + (x - px0) * tt, sy2 = py0 + (y - py0) * tt; ep(e.el, sx2 + rnd(-1.5, 1.5), sy2 + rnd(-1.5, 1.5), rnd(-.15, .15), -rnd(.15, .5), rnd(.16, .34), Math.random() < .55 ? 3 : 2); } if (Math.random() < .3) smoke(x - vx * 3, y, 1); }
          else if (e.el === 'water') { ep('water', x + rnd(-2, 2), y + rnd(-2, 2), -vx * .2 + rnd(-.3, .3), rnd(-.6, .1), rnd(.3, .5), 1, { gr: .1 }); }
          else if (e.el === 'thunder') ep('thunder', x, y, rnd(-1.2, 1.2), rnd(-1.2, 1.2), .15, 1, { streak: 1 });
          else if (e.el === 'leaf' || e.el === 'petal') { if (Math.random() < .6) ep(e.el, x, y, -vx * .2, rnd(-.3, .3), rnd(.6, 1), 2, { flutter: 1, gr: .02 }); }
          else if (e.el !== 'sound') for (let i = 0; i < segN; i++) { const tt = i / segN; ep(e.el, px0 + (x - px0) * tt + rnd(-1, 1), py0 + (y - py0) * tt + rnd(-1, 1), 0, rnd(-.2, .2), rnd(.15, .3), i % 3 ? 1 : 2); }
          // cabeza
          const fl = Math.floor(T * 30) % 2;
          if (e.el === 'steel') { const L = 7, a = Math.atan2(vy, vx); for (let i = 0; i < L; i++) dot(x - Math.cos(a) * i, y - Math.sin(a) * i, 1, i < 2 ? '#ffffff' : i < 5 ? P[2] : P[3]); g.globalAlpha = .35; for (let i = 0; i < 10; i++) dot(x - Math.cos(a) * (i + 7), y - Math.sin(a) * (i + 7), 1, P[1]); g.globalAlpha = 1; }
          else if (e.el === 'sound') { for (let r = 0; r < 3; r++) { const rr = 3 + r * 3 + ((T * 20) % 3); g.fillStyle = P[r + 1]; for (let a = -.9; a <= .9; a += .25) g.fillRect(Math.round(x - r * 4 + Math.cos(a) * rr), Math.round(y + Math.sin(a) * rr), 1, 1); } }
          else if (e.el === 'wind') { for (let a = 0; a < 6.28; a += .35) { const rr = 4 + (a / 6.28) * 4; dot(x + Math.cos(a + T * 18) * rr, y + Math.sin(a + T * 18) * rr * .6, 1, a < 3 ? '#ffffff' : P[2]); } }
          else { const R = (e.big ? 5 : 3) + fl; glowDot(x, y, R + 4, P[2], .22); glowDot(x, y, R + 2, P[1], .25); g.fillStyle = P[3] || P[2]; for (let j = -R; j <= R; j++) { const w = Math.round(Math.sqrt(R * R - j * j)); g.fillRect(Math.round(x - w), Math.round(y + j), w * 2 + 1, 1); }
            g.fillStyle = P[1]; const r2 = R - 1; for (let j = -r2; j <= r2; j++) { const w = Math.round(Math.sqrt(r2 * r2 - j * j)); g.fillRect(Math.round(x - w - 1), Math.round(y + j - 1), w * 2 + 1, 1); } dot(x - 1, y - 1, 2, '#ffffff'); } }
        if (k >= 1 && !e.fired) { e.fired = 1; elBurst(e.x1, e.y1, e.el, e.n || 24, e.sp || 2.4); if (e.done) e.done(); } },
      bolt: (e, k) => { if (k > .85) return; const on = Math.floor(e.t * 40) % 3 !== 2; if (!on) return; g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,242,122,.35)'; g.lineWidth = 5; g.beginPath(); e.pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore();
        for (let i = 1; i < e.pts.length; i++) { const [x0, y0] = e.pts[i - 1], [x1, y1] = e.pts[i]; const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let j = 0; j <= n; j++) { const x = x0 + (x1 - x0) * j / n, y = y0 + (y1 - y0) * j / n; dot(x, y, 3, '#fff27a'); dot(x, y, 1, '#ffffff'); } if (i % 3 === 0 && !e['b' + i]) e['b' + i] = [x0 + rnd(-10, 10), y0 + rnd(6, 14)]; if (e['b' + i]) { const [bx, by] = e['b' + i]; const m = Math.ceil(Math.hypot(bx - x0, by - y0)); for (let j = 0; j <= m; j++) dot(x0 + (bx - x0) * j / m, y0 + (by - y0) * j / m, 1, '#fffbd0'); } } },
      splash: (e, k) => { const r = 4 + k * 18; g.globalAlpha = 1 - k; g.fillStyle = e.col; for (let a = 0; a < 6.28; a += 1.2 / r) g.fillRect(Math.round(e.x + Math.cos(a) * r), Math.round(e.y + Math.sin(a) * r * .32), 2, 1); g.fillStyle = '#ffffff'; for (let a = 0; a < 6.28; a += 2.4 / r) g.fillRect(Math.round(e.x + Math.cos(a) * r * .7), Math.round(e.y + Math.sin(a) * r * .22), 1, 1); g.globalAlpha = 1; },
      star: (e, k) => {
        const col = e.col || STAR_C[e.el] || '#ffe9a0';
        const t = movimiento ? k : .4;
        const x = Math.round(e.x), y = Math.round(e.y);
        const s = Math.round(Math.sin(Math.PI * Math.min(1, t * 1.22)) * (e.big ? 8 : 5));
        if (!s) return;
        g.save();
        g.globalAlpha = Math.min(1, (1 - k) * 2.5);
        for (let j = -s; j <= s; j++) {
          const r = Math.round(3 * (1 - Math.abs(j) / s) ** 2);
          g.fillStyle = col;
          g.fillRect(x - r, y + j, 2 * r + 1, 1);
          g.fillRect(x + j, y - r, 1, 2 * r + 1);
        }
        g.fillStyle = '#fff';
        g.fillRect(x - s + 2, y, s * 2 - 3, 1);
        g.fillRect(x, y - s + 2, 1, s * 2 - 3);
        g.fillRect(x - 1, y - 1, 3, 3);
        if (movimiento) {
          g.fillStyle = col;
          const r = Math.round((e.big ? 15 : 10) * ease(t));
          for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
            g.fillRect(x + dx * r, y + dy * r, 2, 2);
            g.fillRect(x + dx * (r - 2), y + dy * (r - 2), 1, 1);
          }
        }
        g.restore();
      }
    };
    // partícula de elemento: color según la edad, tamaño que se apaga, halo en lo caliente
    const drawEP = (p) => { if (p.drag) { p.vx *= p.drag; p.vy *= p.drag; } const f = clamp(1 - p.life / p.L0, 0, 1);
      if (p.flutter) p.x += Math.sin(T * 7 + p.ph) * .45; if (p.el === 'fire' || p.el === 'blue' || p.el === 'aura') p.x += Math.sin(T * 13 + p.ph) * .18;
      if (p.swirl) { const a = .12, vx = p.vx; p.vx = vx * Math.cos(a) - p.vy * Math.sin(a); p.vy = vx * Math.sin(a) + p.vy * Math.cos(a); }
      if (p.el === 'smoke') { const s = Math.round(p.s + f * 4); g.globalAlpha = .34 * (1 - f) * Math.min(1, f * 6); g.fillStyle = f < .3 ? '#6a5060' : '#3e3448'; g.fillRect(Math.round(p.x - s / 2), Math.round(p.y - s / 2), s, s); g.globalAlpha = 1; return; }
      const P = p.pal || PAL[p.el] || PAL.light; let ci = Math.min(P.length - 1, Math.floor(f * P.length)); if ((p.el === 'fire' || p.el === 'blue') && Math.random() < .12) ci = Math.max(0, ci - 1); const c = P[ci];
      const s = p.ember ? 1 : Math.max(1, Math.round(p.s * (f > .55 ? 1 - (f - .55) / .45 * .7 : 1))); const x = Math.round(p.x), y = Math.round(p.y);
      if (f < .6 && (p.el === 'fire' || p.el === 'blue' || p.el === 'thunder' || p.el === 'light' || p.el === 'aura')) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = hexA(P[Math.min(P.length - 1, ci + 1)], .3); g.fillRect(x - (s >> 1) - 1, y - (s >> 1), s + 2, s); g.fillRect(x - (s >> 1), y - (s >> 1) - 1, s, s + 2); g.restore(); }
      g.globalAlpha = f > .85 ? (1 - f) / .15 : 1;
      if (p.streak) { g.fillStyle = c; const n = 3; for (let i = 0; i < n; i++) g.fillRect(Math.round(p.x - p.vx * i * .8), Math.round(p.y - p.vy * i * .8), 1, 1); }
      else { g.fillStyle = c; g.fillRect(x - (s >> 1), y - (s >> 1), s, s); if (s >= 3 && f < .4) { g.fillStyle = P[0]; g.fillRect(x - (s >> 1) + 1, y - (s >> 1) + 1, 1, 1); } }
      g.globalAlpha = 1; };
    // Motivos de curación y estados. Se rasterizan una vez por combate al usarlos.
    const punta = '11000000000 14110000000 15441100000 01454110000 10145441100 13115444410 15434444441 13213333310 10143221100 01432110000 14321100000 12110000000 11000000000';
    const motivos = {
      guia: ['21132f b53c32 ff922d ffdf66 fffde1', punta],
      mira: ['220f33 a31a60 f24481 ff9fbc fff7ed', punta],
      escudo: ['1d1233 175bac 4ed6ff fff9cf', '111111111 144444441 143333241 143432241 143332241 014322410 001424100 000141000 000010000'],
      inmune: ['213568 5b7cd9 87f8ff ffffff', '000010000 001141100 013444310 013343310 134444431 013343310 013444310 001141100 000010000'],
      atraer: ['45174a c53048 ff9552 fff8a0', '000111000 011434110 014333410 143111341 133141331 143111341 014333410 011434110 000111000'],
      ataque: ['4d1926 b8482a ff9e31 fff8a0', '000010000 000141000 001444100 014434410 144333441 112333211 001232100 001232100 001111100'],
      brote: ['163947 169970 8dfc82 fffed9', '001111100 001434100 111434111 143434341 133333331 143434341 111434111 001232100 001111100'],
      estrellas: ['3c1425 c44c11 ffc433 ffffd7', '000010000 000141000 111141111 144444441 013343310 001343100 013333310 013111310 010000010'],
      quemar: ['4e193c d13342 ff8627 fff283', '000100000 000210000 010231010 012332010 123334321 123343321 012443210 001232100 000111000'],
      fragil: ['2e1837 813181 fd5f92 fff8be', '001111100 001232100 001232100 112333211 143333341 014434410 001444100 000141000 000010000'],
      koi: ['5d2447 ff7637 ffce4e fff7cf 212139', '1100001111000 1210113344110 0121233442311 0013334223511 0121233443310 1210113331100 1100001121000'],
      hoja: ['214052 268663 84df62 fff5a4', '000111 011331 123431 124321 143210 111100'],
      flor: ['833061 e65789 ffbdcc fff9b0', '0011100 0113310 1332331 1324231 0123210 0131310 0010100'],
      gota: ['213568 237ddb 46efff ffffff', '0001000 0013100 0013100 0133210 1343321 1433321 1233221 0122210 0011100'],
      pluma: ['872447 ff5643 ffa825 fff6a1', '000011 000131 001341 012431 012410 124310 142100 110000']
    };
    const sellos = {};
    const motivo = nombre => {
      if (sellos[nombre]) return sellos[nombre];
      const [paleta, forma] = motivos[nombre], tonos = paleta.split(' '), filas = forma.split(' ');
      const c = document.createElement('canvas');
      c.width = filas[0].length; c.height = filas.length;
      const ctx = c.getContext('2d');
      filas.forEach((fila, y) => [...fila].forEach((v, x) => {
        if (v !== '0') { ctx.fillStyle = '#' + tonos[v - 1]; ctx.fillRect(x, y, 1, 1); }
      }));
      return (sellos[nombre] = c);
    };
    // Emblemas de estado a 9 × 9. Las cifras son las activaciones restantes,
    // no la duración de la animación. Nunca escribir en buf, dots ni SAVE.
    const estadoEquipo = (e, u) => {
      if (!e) return;
      const lista = [];
      const agregar = (id, nombre, n) => {
        if (n > 0 && u.hp > 0) lista.push({ id, nombre, n });
      };
      agregar('atraer', 'Atrae ataques', u.guard);
      agregar('inmune', 'Inmune', u.immune);
      agregar('escudo', 'Escudo', u.shield);
      agregar('ataque', 'Ataque aumentado', u.buf?.atk?.m > 1 && u.buf.atk.n);
      const curas = u.dots?.filter(d => d.heal && d.turns > 0) || [];
      if (curas.length) agregar('brote', 'Regeneración', Math.max(...curas.map(d => d.turns)));
      const texto = lista.map(s => s.nombre + ' · ' + s.n).join(', ');
      if (e.title === texto) return;
      e.title = texto;
      e.querySelector('.px-estados')?.remove();
      if (!lista.length) return;
      const tira = document.createElement('span');
      tira.className = lista.length > 4 ? 'px-estados muchos' : 'px-estados';
      tira.setAttribute('role', 'img');
      tira.setAttribute('aria-label', texto);
      for (const s of lista) {
        const c = document.createElement('canvas');
        c.width = c.height = 9;
        c.getContext('2d').drawImage(motivo(s.id), 0, 0);
        const pieza = document.createElement('span');
        pieza.append(c, String(s.n));
        tira.append(pieza);
      }
      e.append(tira);
    };
    upd();

    // Flor de ciruelo. Tres matrices y dos reflejos componen los cinco
    // pétalos en el mismo orden que el bestiario, empezando arriba por corte.
    const petalos = [
      ['0011100','0133310','1344331','1333331','1233321','0123210','0012100','0001000'],
      ['0011110','0134431','1333331','1233331','0123321','0012210','0001100'],
      ['0111000','1343100','1433310','1333331','1233331','0123321','0011110']
    ];
    const esmalte = {
      oculto: ['#1c102f','#4d3564','#76638c','#b9a5c3'],
      normal: ['#21132b','#b88156','#f4c887','#fff4cf'],
      debil: ['#27122d','#b02052','#ff4761','#fff1a5'],
      duro: ['#14132e','#3572b7','#69d9ff','#ecffff'],
      oro: ['#36142b','#d36a27','#ffbd3a','#fffadc']
    };
    const flores = new WeakMap();
    const kamon = (u, dt) => {
      const vistos = SAVE.seen[u.id] || [], sello = B.SEAL[u.id];
      const pop = u.petal?.t < .6 ? u.petal.cat : '';
      if (u.petal && (u.petal.t += dt) >= .6) u.petal = null;
      let c = flores.get(u);
      if (!c) {
        const cv = document.createElement('canvas');
        cv.width = 21; cv.height = 23;
        c = cv.getContext('2d');
        flores.set(u, c);
      }
      const firma = `${vistos.length}/${pop}/${u.named}/${u.grieta}/${u.stun}`;
      if (c.firma !== firma) {
        c.firma = firma;
        c.clearRect(0, 0, 21, 23);
        c.fillStyle = '#211128'; c.fillRect(6, 5, 9, 9);
        B.CAT_ORDER.forEach((cat, i) => {
          const forma = petalos[Math.min(i, 5 - i)];
          const tonos = u.named ? esmalte.oro : !vistos.includes(cat) ? esmalte.oculto
            : sello?.w.includes(cat) ? esmalte.debil : sello?.s.includes(cat) ? esmalte.duro : esmalte.normal;
          const ox = [7, 13, 10, 4, 1][i], oy = [0, 5, 11, 11, 5][i];
          forma.forEach((fila, dy) => {
            for (let dx = 0; dx < fila.length; dx++) {
              const tinta = +fila[dx];
              if (!tinta) continue;
              c.fillStyle = cat === pop && tinta === 1 ? '#fff4b3' : tonos[tinta - 1];
              c.fillRect(ox + (i > 2 ? fila.length - dx - 1 : dx), oy + dy, 1, 1);
            }
          });
        });
        c.fillStyle = '#33173e'; c.fillRect(8, 8, 5, 4);
        c.fillStyle = u.named ? '#ffaf37' : '#d39064'; c.fillRect(9, 8, 3, 3);
        c.fillStyle = '#fff7ca'; c.fillRect(9, 9, 3, 1); c.fillRect(10, 8, 1, 3);
        if (u.stun) c.drawImage(motivo('estrellas'), 6, 5);
        else if (u.grieta) for (let i = 0; i < 3; i++) {
          const x = 5 + 5 * i;
          c.fillStyle = '#241228'; c.fillRect(x - 2, 19, 5, 3); c.fillRect(x - 1, 18, 3, 5);
          c.fillStyle = i < u.grieta ? '#ff4866' : '#765778'; c.fillRect(x - 1, 19, 3, 3);
          if (i < u.grieta) { c.fillStyle = '#fff6ba'; c.fillRect(x, 19, 1, 2); }
        }
      }
      const x = Math.round(u.x + u.dx + u.selloX), y = Math.round(u.y + u.dy + u.selloY);
      g.drawImage(c.canvas, x - 10, y - 10);
      const efecto = u.dots?.some(d => !d.heal && d.turns > 0) ? 'quemar' : u.buf?.def?.m < 1 ? 'fragil' : null;
      if (efecto) g.drawImage(motivo(efecto), x > W - 20 ? x - 18 : x + 10, y - 4);
    };
    // El centro sigue a los pies, también en el retroceso. Al despegar,
    // desaparece el contacto duro y se recoge la penumbra sobre el suelo.
    const sombra = u => {
      if (u.fuga) return;
      const alto = Math.max(0, -u.dy);
      const x = Math.round(u.x + u.dx), y = Math.round(u.y) + 1;
      const ancho = Math.max(7, META(u).shw + 3);
      const r = Math.round(ancho * clamp(1 - alto / 63, .44, 1));
      const h = clamp(Math.round(ancho / 4), 3, 7);
      g.globalAlpha = u.hp <= 0 ? clamp(1 - (u.koT || 0), 0, 1) : 1;
      for (let dy = -h; dy <= h; dy++) {
        const w = Math.round(Math.sqrt(1 - (dy / (h + .4)) ** 2) * r);
        g.fillStyle = '#180e313d'; g.fillRect(x - w - 5, y + dy, w * 2 + 11, 1);
        if (Math.abs(dy) === h) continue;
        g.fillStyle = '#210c335c'; g.fillRect(x - w, y + dy, w * 2 + 1, 1);
        if (alto < 4 && Math.abs(dy) <= 1) {
          g.fillStyle = '#170d26b0'; g.fillRect(x - w + 2, y + dy, w * 2 - 3, 1);
        }
      }
      g.globalAlpha = 1;
    };
    // Doble bóveda bajo el personaje. El centro queda libre para las suelas.
    const pisada = u => {
      const x = Math.round(u.x), y = Math.round(u.y), r = Math.max(12, META(u).shw + 4);
      const pulso = movimiento ? Math.sin(T * 3.5) : 0;
      const color = u.side ? '#f65687' : '#f49d31', luz = u.side ? '#ffc5d4' : '#fff2a8';
      for (let j = -5; j <= 5; j++) {
        const w = Math.round(r * Math.sqrt(1 - (j / 5) ** 2));
        g.fillStyle = '#24102c88'; g.fillRect(x - w - 1, y + j, 2 * w + 3, 2);
        g.fillStyle = color; g.fillRect(x - w, y + j, w * 2 + 1, 1);
        if (w > 5) { g.fillStyle = '#280e28ab'; g.fillRect(x - w + 2, y + j, w * 2 - 3, 1); }
      }
      for (const d of [-1, 1]) {
        g.fillStyle = luz;
        g.fillRect(x + d * (r - 2) - 1, y + 2, 3, 1);
        g.fillRect(x + d * Math.round(r * .47 + pulso * 1.6) - 2, y + 4, 5, 1);
      }
      // Una incrustación por técnica de nivel aprendida. Los enemigos
      // conservan el aro rosa para distinguirlos incluso en una pantalla pequeña.
      if (u.side) return;
      const gemas = u.gemas ??= (B?.POW_LV || []).filter(lv => lv > 1 && lv <= u.lv).length;
      for (let j = 0; j < gemas; j++) {
        const px = x + (j * 2 - gemas + 1) * 3;
        const py = y + 6 - Math.round((px - x) ** 2 / (r * r) * 2);
        g.fillStyle = '#29142d'; g.fillRect(px - 2, py - 1, 5, 3);
        g.fillStyle = '#ffdf87'; g.fillRect(px - 1, py - 1, 3, 3);
        g.fillStyle = KIC(u); g.fillRect(px, py, 1, 1);
      }
    };
    FX2.sanar = (e, k) => {
      const fx = e.fx, ave = fx === 'revive' || fx === 'ash', bosque = fx === 'moss' || fx === 'sap';
      const t = movimiento ? k : .45;
      const color = ave ? '#ffb449' : bosque ? '#96f577' : '#59ecfa';
      g.save();
      g.translate(Math.round(e.u.x + e.u.dx), Math.round(e.u.y + e.u.dy));
      g.globalAlpha = Math.min(1, k * 9, (1 - k) * 4);
      const sello = (id, x, y, rev = false) => {
        const c = motivo(id);
        if (rev) g.scale(-1, 1);
        g.drawImage(c, Math.round((rev ? -x : x) - c.width / 2), Math.round(y - c.height / 2));
        if (rev) g.scale(-1, 1);
      };
      // La luz recorre los pies. La cara y la cifra de vida quedan libres.
      const r = Math.round(10 + 11 * (1 - (1 - t) ** 3));
      for (let x = -r; x <= r; x++) {
        const y = Math.round(Math.sqrt(1 - (x / r) ** 2) * 4);
        g.fillStyle = Math.abs(x + r - 2 * r * t) < 3 ? '#fffce1' : color;
        g.fillRect(x, y, 1, 1);
        if (Math.abs(x) > 10) g.fillRect(x, -y, 1, 1);
      }
      if (fx === 'koi') {
        const a = Math.PI * (1.5 * t - .16);
        sello('koi', 19 * Math.sin(a), -4 + 6 * Math.cos(a) - 13 * t, Math.cos(a) < 0);
      } else if (bosque) {
        for (let i = 0; i < (fx === 'moss' ? 5 : 2); i++) {
          const d = i % 2 ? -1 : 1, x = d * (12 + (i >> 1) * 4);
          const h = Math.round((fx === 'moss' ? 8 : 22) * clamp(t * 2 - i * .15, 0, 1));
          if (!h) continue;
          g.fillStyle = '#3c9b5d'; g.fillRect(x, -h, 1, h);
          sello('hoja', x + d * 2, -h + 1, d < 0);
          if (t > .37 + i * .07) sello('flor', x, -h - 3);
        }
      } else if (ave) {
        for (const d of [-1, 1]) for (let j = 0; j < (fx === 'revive' ? 5 : 3); j++) {
          const x = 9 + j * 3 + 4 * Math.sin(Math.PI * t);
          const y = fx === 'revive' ? -3 - j * 3 - 14 * t : 2 - 29 * ((t + j / 3) % 1);
          sello('pluma', d * x, y, d < 0);
        }
      } else {
        for (let i = 0; i < 6; i++) {
          const d = i % 2 ? 1 : -1, u = (t + (i >> 1) / 3) % 1;
          const x = d * (13 + (i >> 1) * 3);
          if (fx === 'rain') {
            g.fillStyle = i % 3 ? color : '#eeffff';
            g.fillRect(x, Math.round(-33 + 29 * u), 1, 4);
          } else sello('gota', x + d * 4 * Math.sin(u * Math.PI), -2 - u * 23);
        }
      }
      g.restore();
    };
    // ---------------- dibujo
    let last = performance.now(), T = 0, closed = false;
    const GLY = { A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'], B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'], X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'], Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'] };
    let curBtn = null, lastOut = null; // botón del poder elegido: el golpe a tiempo se da con ese mismo botón (para defender sirve cualquiera)
    const circ = (x, y, r, col, w = 1) => { const st = Math.max(.02, .6 / r); for (let a = 0; a < 6.283; a += st) { g.fillStyle = col; g.fillRect(Math.round(x + Math.cos(a) * r - (w >> 1)), Math.round(y + Math.sin(a) * r - (w >> 1)), w, w); } };
    const radiusAt = now => ring.R0 * (1 - clamp((now - ring.t0) / ring.ms, 0, 1));
    const drawRing = now => {
      const r = ring.r = radiusAt(now), RA = ring.RA;
      const x = Math.round(ring.x - camX), y = Math.round(ring.y);
      const bien = r <= RA + 4 && r >= RA - 3, tarde = r < RA - 3;
      const tinta = '#1e1133';
      const [sombra, base, luz] = tarde ? ['#ad2455','#ff6c79','#ffc7ad']
        : bien ? ['#206378','#41eda3','#b1ffe0'] : ring.kind === 'def'
          ? ['#304599','#44ace9','#a1f1ff'] : ['#af452c','#ffac32','#ffe787'];
      // Botón esmaltado. Los cuatro engastes quedan al borde de la ventana
      // real de precisión, que funciona igual con cualquier nivel de efectos.
      for (let j = -RA; j <= RA; j++) {
        const w = Math.round(Math.sqrt(RA * RA - j * j));
        g.fillStyle = j < -6 ? '#fffbe1' : j < 3 ? luz : j < 7 ? base : sombra;
        g.fillRect(x - w, y + j, 2 * w + 1, 1);
      }
      g.fillStyle = tinta;
      GLY[ring.btn || 'A'].forEach((fila, j) => {
        for (let i = 0; i < fila.length; i++) if (fila[i] === '1') g.fillRect(x - 4 + Math.round(1.55 * i), y - 5 + Math.round(j * 1.45), 2, 2);
      });
      circ(x, y, RA + 2, tinta, 3);
      circ(x, y, RA + 3, bien ? '#fffde2' : base);
      if (r > RA) {
        circ(x, y, r, tinta, 5);
        circ(x, y, r, base, 3);
        circ(x, y, r, '#fffbe9');
      }
      for (let i = 0; i < 4; i++) {
        g.save();
        g.translate(x, y);
        g.rotate(i * Math.PI / 2);
        for (let j = -3; j <= 3; j++) {
          const w = 3 - Math.abs(j), h = RA + 6 + j;
          g.fillStyle = tinta; g.fillRect(h, -w - 1, 1, 2 * w + 3);
          g.fillStyle = bien ? '#fff' : j < 1 ? luz : base;
          if (w) g.fillRect(h, 1 - w, 1, 2 * w - 1);
        }
        g.restore();
      }
    };
    // Reloj real para que el encuadre siga respirando durante la pausa del golpe.
    const movimiento = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // El halo nace detrás del equipo, de modo que nunca tapa la defensa
    // ni los aliados que cruzan frente al jefe. Un lienzo por combate y fase.
    const aureola = (u, dt) => {
      if (!despierto(u) || u.fuga || u.stun || dark > .24) return;
      if (!u.halo) {
        const m = META(u), r = Math.ceil(Math.max(m.half + 8, m.head * .55));
        const cine = K.rpgCine, id = cine?.BOSS_ALIAS?.[u.id] || u.id;
        const col = cine?.BSP?.[id]?.[4] || '#ff8dc5';
        const cv = document.createElement('canvas');
        const c = r + 14;
        cv.width = cv.height = 2 * c + 1;
        const z = cv.getContext('2d');
        const luz = z.createRadialGradient(c, c, r * .55, c, c, c);
        luz.addColorStop(0, '#21092dbb'); luz.addColorStop(.55, col + '88'); luz.addColorStop(1, col + '00');
        z.fillStyle = luz; z.fillRect(0, 0, cv.width, cv.height);
        // Doce tramos de laca y pan de oro, separados por ranuras.
        for (let i = 0; i < 12; i++) {
          for (let j = 0; j < r; j++) {
            const a = Math.PI / 6 * (i + .06 + .88 * j / r);
            for (const dr of [0, -3]) {
              z.fillStyle = dr ? col : '#ffedb0';
              z.fillRect(c + Math.round((r + dr) * Math.cos(a)), c + Math.round((r + dr) * Math.sin(a)), 1, 1);
            }
          }
        }
        u.halo = { cv, col, c, r, t: 0 };
      }
      const h = u.halo; h.t += dt;
      const t = movimiento ? h.t : 0, abrir = movimiento && E.modoCine() !== 'ninguna' ? ease(Math.min(1, t * 1.9)) : 1;
      const x = Math.round(u.x + u.dx), y = Math.round(u.y + u.dy - META(u).head * .49);
      g.save(); g.globalAlpha = abrir * .85;
      g.drawImage(h.cv, x - h.c, y - h.c);
      const carga = (u.turns || 0) % cicloJefe;
      // Sellos de fuego fatuo. Una llama encendida por cada paso de la carga.
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 - .86 - i * .91 + .07 * Math.sin(t * 2.1);
        const r = (h.r + 4 + Math.sin(t * 3 + i)) * abrir;
        const cx = x + Math.round(Math.cos(a) * r), cy = y + Math.round(Math.sin(a) * r);
        for (let j = -5; j <= 5; j++) {
          const w = 5 - Math.abs(j);
          g.fillStyle = '#281134'; g.fillRect(cx - w, cy + j, 2 * w + 1, 1);
          if (w) { g.fillStyle = w > 1 ? h.col : '#ffefb4'; g.fillRect(cx - w + 1, cy + j, w * 2 - 1, 1); }
          if (w > 2) { g.fillStyle = i <= carga ? '#fff7ca' : '#512f62'; g.fillRect(cx - w + 2, cy + j, w * 2 - 3, 1); }
        }
        if (i <= carga) for (let j = 1; j <= 9; j++) {
          const w = Math.ceil((10 - j) / 4), dx = Math.round(j * .27 * Math.sin(j * .38 + i + t * 6));
          g.fillStyle = j < 4 ? '#fff7ca' : h.col;
          g.fillRect(cx + dx - w, cy - 1 - j, 2 * w - 1, 1);
        }
      }
      g.restore();
    };
    let acento = null;
    const enfocar = (u, jefe = false) => {
      if (!movimiento) return;
      const inicio = performance.now();
      // Una sola pausa y una sola cámara para todos los objetivos del mismo ataque.
      if (acento && inicio - acento.inicio < 230) return;
      acento = { inicio, x: u.x, y: u.y - (jefe ? 30 : 17), jefe, ms: jefe ? 950 : 470 };
      hold = Math.max(hold, jefe ? .12 : .075);
    };
    const destellos = (k, foco) => {
      const x = Math.round(foco.x - camX), y = Math.round(foco.y);
      g.save();
      g.globalAlpha = (1 - k) * .85;
      // Conservar la cámara pero no superponer otra diagonal al corte.
      if (!foco.jefe && (foco.luna || FX.some(e => e.k === 'slash' || e.k === 'iai' || e.k === 'blade' || e.k === 'choque' || e.k === 'elemento'))) {
        foco.luna = true;
        g.restore();
        return;
      }
      // Destello diagonal con núcleo blanco. Al entrar un jefe, el arco sube desde el suelo.
      const radio = foco.jefe ? 42 : 34;
      for (let i = -radio; !foco.sumo && i <= radio; i++) {
        const u = i / radio, ancho = Math.ceil((1 - Math.abs(u)) * 4 * (1 - k));
        if (!ancho) continue;
        const py = y + Math.round(foco.jefe ? 31 - 60 * k + 16 * u * u : -i * .58 + 6 * u * u);
        g.fillStyle = foco.jefe ? '#c42163' : '#ed682d';
        g.fillRect(x + i, py - ancho, 1, ancho * 2 + 1);
        g.fillStyle = '#fff5c7';
        g.fillRect(x + i, py - 1, 1, ancho);
      }
      // Estelas escalonadas en píxeles enteros. Dejar libre el centro de la silueta.
      for (let i = 0; i < 18; i++) {
        const a = i * 2.4, dx = Math.cos(a), dy = Math.sin(a) * .72;
        const r = (foco.jefe ? 34 : 16) + (1 - (1 - k) ** 3) * (24 + i % 5 * 9);
        g.fillStyle = i % 3 === 0 ? '#fff9dc' : foco.jefe ? '#ff4275' : '#ffb64c';
        for (let j = 0; j < 8 * (1 - k); j++) {
          g.fillRect(x + Math.round(dx * (r - j)), y + Math.round(dy * (r - j)), j < 2 ? 2 : 1, 1);
        }
      }
      g.restore();
    };
    // Un salto con impulso y aterrizaje por héroe. Sólo se usa la posición
    // de sus pies y la paleta de su clase, sin alterar el esqueleto ni la IA.
    const impulso = (u, now) => {
      const k = clamp((now-u.festejo)/390,0,1);
      return k < .16 ? Math.round(2*Math.sin(Math.PI*k/.16))
        : -Math.round(9*Math.sin(Math.PI*(k-.16)/.84));
    };
    const laureles = (u, now) => {
      const k = clamp((now-u.festejo)/500,0,1);
      if (!k || k >= 1) return;
      const x = Math.round(u.x), y = Math.round(u.y);
      g.save();
      const fuerza = Math.sin(Math.PI*k);
      g.globalAlpha = .7*fuerza;
      const luz = g.createRadialGradient(x,y-15,3,x,y-15,52);
      luz.addColorStop(0,'#ffda84');
      luz.addColorStop(.48,'#f88a3d80');
      luz.addColorStop(1,'#e5654c00');
      g.fillStyle = luz;
      g.fillRect(x-52,y-67,104,104);
      g.globalAlpha = fuerza;
      const tinta = KIC(u);
      for (let i = 0; i < 12; i++) {
        const lateral = (i%2 ? 1 : -1) * (14+i*1.6);
        const dx = Math.round(x + lateral * (.7 + k*.5));
        const dy = Math.round(y - ease(k)*(20 + (i*13)%48) + 8*k*k);
        g.fillStyle = i%3 ? '#fff7b2' : tinta;
        g.fillRect(dx-1,dy,3,1);
        g.fillRect(dx,dy-1,1,3);
      }
      g.restore();
    };
    let apertura = 0;
    // El primer RAF puede venir fechado antes de la preparación de los sprites.
    let podio = null;
    const draw = (now) => { let dt = clamp((now - last) / 1000, 0, .05); last = now; if (hold > 0) { hold -= dt; dt *= .06; } T += dt; pollPad();
      const fase = acento ? Math.max(0, (now - acento.inicio) / acento.ms) : 1;
      if (fase >= 1) acento = null;
      const avance = acento ? Math.min(1, fase * 6) * (1 - fase) ** 2 : 0;
      const focoX = acento ? Math.max(-26, Math.min(26, (acento.x - W / 2) * .28)) : 0;
      let destinoCam = camGoal + avance * focoX;
      if (gigante && gigante.hp > 0 && !gigante.busy) {
        const m = META(gigante);
        destinoCam = clamp(destinoCam, gigante.x + m.gx + 4 - W, gigante.x - (m.w - m.gx) - 4);
      }
      // Al acompañar la estocada, el margen de quienes esperan en los
      // extremos es el límite. Las entradas desde fuera quedan libres.
      for (const u of U) {
        if (u.busy || u.hp <= 0 || esGrande(u)) continue;
        const m = Math.max(30, META(u).half + 4);
        destinoCam = clamp(destinoCam, Math.min(0, u.x + m - W), Math.max(0, u.x - m));
      }
      camX += (destinoCam - camX) * Math.min(1, dt * 5);
      const amplitud = movimiento ? Math.min(shake, 1.5) : 0;
      const sx = shake > 0 ? Math.round(rnd(-1, 1) * amplitud * 2) : 0, sy = shake > 0 ? Math.round(rnd(-1, 1) * amplitud) : 0; shake = Math.max(0, shake - dt * 2.5);
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
      const LAY = BG.L;
      for (let i = 0; i < LAY.length - 1; i++) {
        const l = LAY[i], x = Math.round(-BG.PAD - camX * l.f + sx * l.f), y = Math.round(sy * l.f);
        g.drawImage(l.c, x, y);
        if (movimiento && l.animar) l.animar(g, T, x, y);
      }
      if (BG.rays !== null) { g.save(); g.globalCompositeOperation = 'lighter'; const sxp = BG.sunX - BG.PAD - camX * .1; for (let i = 0; i < 5; i++) { const a = -.2 + i * .28 + Math.sin(T * .3 + i) * .04; const al = .035 + Math.sin(T * .7 + i * 2) * .015; g.fillStyle = `rgba(${BG.rays || '255,190,120'},${al})`; g.beginPath(); g.moveTo(sxp, BG.sunY); g.lineTo(sxp + Math.cos(a) * H * 2, BG.sunY + Math.sin(a + .9) * H * 2); g.lineTo(sxp + Math.cos(a + .07) * H * 2, BG.sunY + Math.sin(a + .97) * H * 2); g.fill(); } g.restore(); }
      if (podio) {
        podio(now);
        if (!closed) requestAnimationFrame(draw);
        return;
      }
      // oscurecer para las cinemáticas
      if (dark > 0) { g.fillStyle = `rgba(12,6,30,${dark})`; g.fillRect(0, 0, W, H); }
      if (beam) { g.save(); g.globalCompositeOperation = 'lighter'; const bx = Math.round(beam.x - camX); for (let i = 0; i < beam.w; i++) { const a = beam.a * (1 - Math.abs(i - beam.w / 2) / (beam.w / 2)); g.fillStyle = `rgba(255,236,170,${a})`; g.fillRect(bx - beam.w / 2 + i, 0, 1, beam.y); } g.restore(); }
      for (const pinta of suelo) {
        g.save();
        try { g.translate(sx, sy); pinta(g, dt, T); } finally { g.restore(); }
      }
      vistaX = Math.round(-camX + sx); vistaY = sy;
      g.save(); g.translate(vistaX, vistaY);
      const list = U.filter(u => u.hp > 0 || (u.koT || 0) < 1.2).sort((a, b) => a.y - b.y);
      for (const u of list) sombra(u);
      for (const u of list) {
        if (u.festejo != null && now >= u.festejo) {
          u.anim = 'win';
          laureles(u,now);
        }
        if (u.boss) aureola(u, dt);
        if (u.side && u.hp > 0 && B) kamon(u, dt);
        if ((u.sel || u === objetivo) && u.hp > 0) pisada(u);
      }
      for (const u of list) { u.t += dt; let an = u.anim;
        // parpadeo al azar (a veces doble) mientras espera
        if (an === 'idle' && u.spr.blink && u.hp > 0) { u.bk = (u.bk == null ? rnd(.4, 3) : u.bk) - dt; if (u.bk < 0) { an = 'blink'; if (u.bk < -.13) u.bk = Math.random() < .25 ? .16 : rnd(2.2, 4.8); } }
        // de vez en cuando un gesto de vida (sube la mano o el arma, se inclina, sonríe), cada uno a su ritmo
        if (u.anim === 'idle' && u.spr.fidget && u.hp > 0 && !u.busy) { if (u.fgT != null) { u.fgT += dt; if (u.fgT * 8 >= 8) u.fgT = null; else an = 'fidget'; } else { u.fg = (u.fg == null ? rnd(2, 7) : u.fg) - dt; if (u.fg < 0) { u.fg = rnd(5, 10); u.fgT = 0; an = 'fidget'; } } } else u.fgT = null;
        const fr = u.spr[an] || u.spr.idle; const n = fr.length; const sp = FPS[an] || 4; const fi = an === 'run' && u.paso != null ? Math.floor(u.paso * n) % n : an === 'fidget' ? Math.min(n - 1, Math.floor((u.fgT || 0) * 8)) : ((Math.floor(u.t * sp) % n) + n) % n;
        // El primer cuadro visible arranca la acción. Se usa el mismo tiempo
        // que el golpe para no perder el gesto durante la pausa de impacto.
        const marcial = !u.side && E.tieneTecnica?.(u.id);
        if (marcial && u.poseAnterior !== an) { u.poseAnterior = an; u.inicioPose = T; }
        const gesto = marcial && movimiento && E.cuadroMarcial?.(u.id, an, (T - u.inicioPose) * 1000);
        const f = gesto || fr[fi] || u.spr.idle[0];
        // En los héroes el impulso se dibuja en pies y articulaciones, sin
        // comprimir armadura, lanza o cara. El resto conserva su resorte.
        if (movimiento && !marcial) {
          const tq = SQZ[u.anim] || 0;
          if (u.sqA !== u.anim) { u.sqA = u.anim; u.sv = (u.sv || 0) + (tq - (u.sq || 0)) * 7; }
          for (let k = 0; k < 2; k++) {
            const h2 = dt / 2;
            u.sv = (u.sv || 0) + ((tq - (u.sq || 0)) * 320 - (u.sv || 0) * 16) * h2;
            u.sq = (u.sq || 0) + u.sv * h2;
          }
        }
        const hop = u.festejo != null ? impulso(u,now)
          : movimiento && u.anim === 'win' && u.hp > 0 && E.modoCine() !== 'ninguna' ? -Math.round(Math.abs(Math.sin(u.t * 5.5)) * 5) : 0;
        const x = Math.round(u.x + u.dx), y = Math.round(u.y + u.dy) + hop;
        g.save(); const mirror = u.side ? !u.flip : !!u.flip; if (mirror) { g.translate(x, 0); g.scale(-1, 1); g.translate(-x, 0); }
        const sq = movimiento && !marcial ? clamp((u.sq || 0) * .25, -.035, .035) : 0; if (Math.abs(sq) > .015) { g.translate(x, y); g.scale(1 + sq * .55, 1 - sq); g.translate(-x, -y); }
        if (FX.length) recordarPose(u, f, x, y, mirror, Math.abs(sq) > .015 ? sq : 0);
        if (u.trail) u.trail.forEach((tp, i) => { g.globalAlpha = .2 * (i + 1) / u.trail.length; g.drawImage(f.cv, Math.round(tp - META(u).gx), y - META(u).gy); });
        const opacidad = u.hp <= 0 ? clamp(1.2 - (u.koT || 0), 0, 1) : 1;
        g.globalAlpha = opacidad;
        // La silueta distingue al actor incluso si se solapan dos compañeros.
        if ((u.sel || u === objetivo) && u.hp > 0) {
          const sx = x - META(u).gx, sy = y - META(u).gy;
          g.globalAlpha = u.side ? .68 : .84;
          g.drawImage(f.white, sx - 1, sy);
          g.drawImage(f.white, sx + 1, sy);
          g.drawImage(f.white, sx, sy - 1);
          g.globalAlpha = 1;
        }
        if (u.fuga) {
          const { x0, y0, x1, y1, t } = u.fuga;
          g.globalAlpha = 1 - Math.sin(Math.PI * t);
          g.drawImage(f.cv, (t < .5 ? x0 : x1) - META(u).gx, (t < .5 ? y0 : y1) - META(u).gy);
          g.globalAlpha = .9;
          for (let i = 0; i < 5; i++) {
            g.fillStyle = i === 2 ? '#fffbd4' : i % 2 ? '#6beaff' : '#749eff';
            const end = t * 1.8 - Math.abs(i - 2) * .1;
            for (let v = Math.max(0, end - .65 + (i % 2) * .2); v < Math.min(1, end); v += .01) {
              g.fillRect(Math.round(x0 + (x1 - x0) * v), Math.round(y0 + (y1 - y0) * v) - 30 + i * 5, 2, 1);
            }
          }
        } else {
          const ax = x - META(u).gx, ay = y - META(u).gy;
          // El golpe enciende el borde del lado que lo recibe. La cara,
          // el material y la pose siguen visibles incluso en el primer cuadro.
          const luz = clamp(u.flash / .22, 0, 1);
          if (luz) {
            g.globalAlpha *= luz;
            g.drawImage(f.white, ax + (u.side ? 1 : -1), ay - 1);
          }
          g.globalAlpha = opacidad;
          g.drawImage(f.cv, ax, ay);
          if (luz) {
            g.globalAlpha *= luz * (movimiento ? .36 : .15);
            g.drawImage(f.white, ax, ay);
          }
        }

        g.restore(); u.flash = Math.max(0, u.flash - dt); if (u.hp <= 0) u.koT = (u.koT || 0) + dt;
        if (!u.side && u.hp > 0 && u.ki >= KCOST && !u.ultOn) { if (!u.auraP) { const c = HX(KIC(u)); const hx = (m) => '#' + m.map(v => v.toString(16).padStart(2, '0')).join(''); u.auraP = ['#ffffff', hx(E.mix(c, [255, 255, 255], .6)), hx(c), hx(E.mix(c, [40, 10, 60], .45)), hx(E.mix(c, [20, 6, 30], .75))]; }
          if (Math.random() < .55 * dt * 60) { const hw = (META(u).shw || 12) * .9; ep('aura', u.x + rnd(-hw, hw), u.y - rnd(0, 6), rnd(-.1, .1), -rnd(.4, .9), rnd(.45, .8), Math.random() < .3 ? 2 : 1, { pal: u.auraP }); } }
        if (u.dots && u.dots.length && u.hp > 0 && u.dots.some(d => !d.heal) && Math.random() < .3 * dt * 60) flame(u.x + rnd(-8, 8), u.y - rnd(6, 26), 'fire', 1, .7);
        if (u.kage && u.hp > 0 && Math.random() < .35) PT.push({ x: u.x + rnd(-10, 10), y: u.y - rnd(2, 24), vx: 0, vy: -rnd(.2, .5), life: rnd(.4, .8), c: Math.random() < .5 ? '#a070ff' : '#5a2a9a', s: 1, gr: 0, fade: 1 });
      }
      // El indicador se pinta después de la fila delantera para que siempre sea visible.
      for (const u of U) if ((u.sel || u === objetivo) && u.hp > 0) {
        const dir = u.side ? -1 : 1;
        const pulse = movimiento ? Math.round(1.5 * Math.sin(T * 4)) : 0;
        const x = clamp(Math.round(u.x + u.dx) - dir * (META(u).half + 8 - pulse), 1, W - 2);
        const y = Math.round(u.y + u.dy - META(u).head * .29);
        g.save();
        if (u.flechaAbajo && !u.busy) {
          g.translate(Math.round(u.x), Math.round(u.y + u.dy + 13 - pulse));
          g.rotate(-Math.PI / 2);
        } else { g.translate(x, y); g.scale(dir, 1); }
        g.drawImage(motivo(u.side ? 'mira' : 'guia'), 0, -6);
        g.restore();
      }
      // objetos gigantes de las cinemáticas
      for (const b of BIG) { g.save(); if (b.k === 'sword') { const s = skySwordSpr(); g.globalAlpha = b.a == null ? 1 : b.a; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= .25; g.drawImage(s, Math.round(b.x - s.width / 2) - 2, Math.round(b.y)); g.drawImage(s, Math.round(b.x - s.width / 2) + 2, Math.round(b.y)); g.restore(); g.drawImage(s, Math.round(b.x - s.width / 2), Math.round(b.y)); }
        else if (b.k === 'giant') { const fr = b.spr[b.anim]; const f = fr[Math.floor(T * (b.anim === 'run' ? 14 : 4)) % fr.length]; const img = tinted(f.cv, b.col, b.ta); const S = b.s; if (b.col === '#ff8a3a' && b.anim === 'run') { for (let i = 0; i < 3; i++) flame(b.x - (b.flip ? -1 : 1) * rnd(10, 60), b.y - rnd(4, 70), 'fire', 1, 1.6); if (Math.random() < .4) smoke(b.x - (b.flip ? -1 : 1) * 50, b.y - rnd(10, 50), 1); } g.globalAlpha = b.a == null ? .92 : b.a; const x = Math.round(b.x), y = Math.round(b.y); if (b.flip) { g.translate(x, 0); g.scale(-1, 1); g.translate(-x, 0); } g.drawImage(img, x - GX * S, y - GY * S, FW * S, FH * S); }
        g.restore(); }
      for (const e of FX) { if (!e.guided) e.t += dt; const k = e.t / e.d; if (e.k === 'slash' || e.k === 'iai' || e.k === 'blade') mediaLuna(e, k);
        else if (e.k === 'aire') estela(e, k);
        else if (e.k === 'ring') { const r = e.r * (.3 + k * .9); g.fillStyle = e.col; g.globalAlpha = 1 - k; for (let a = 0; a < 6.28; a += 1 / r) { g.fillRect(Math.round(e.x + Math.cos(a) * r), Math.round(e.y + Math.sin(a) * r * .45), 2, 1); } g.globalAlpha = 1; }
        else if (e.k === 'spore') { const x = e.x0 + (e.x1 - e.x0) * k, y = e.y0 + (e.y1 - e.y0) * k - Math.sin(k * Math.PI) * 14; for (let i = 0; i < 9; i++) { const cc = Array.isArray(e.col) ? e.col : [e.col || '#9a5ae0', e.c2 || '#d8a8ff']; g.fillStyle = i % 2 ? cc[1] : cc[0]; g.fillRect(Math.round(x + Math.sin(T * 9 + i * 2) * 4), Math.round(y + Math.cos(T * 7 + i) * 3), 2, 2); } }
        else if (e.k === 'xslash') { const L = e.L * Math.min(1, k * 3); for (const s of [1, -1]) for (let i = -L; i <= L; i++) { g.fillStyle = Math.abs(i) < L * .7 ? '#ffffff' : '#ffd27a'; const w = Math.max(1, Math.round((1 - Math.abs(i) / L) * 4 * (1 - k))); g.fillRect(Math.round(e.x + i), Math.round(e.y + i * s * .6), w, w); } } }
      for (const e of FX) if (FX2[e.k]) FX2[e.k](e, Math.min(1, e.t / e.d));
      for (let i = FX.length - 1; i >= 0; i--) if (FX[i].t >= FX[i].d) FX.splice(i, 1);
      for (const p of PT) { p.life -= dt; p.x += p.vx; p.y += p.vy; p.vy += p.gr || 0; if (p.el) { drawEP(p); continue; } g.globalAlpha = p.fade ? clamp(p.life * 2, 0, 1) : 1; g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); } g.globalAlpha = 1;
      for (let i = PT.length - 1; i >= 0; i--) if (PT[i].life <= 0) PT.splice(i, 1);
      g.restore();
      if (ring && !ring.tap) drawRing(now);
      for (const fn of DRAW) { try { g.save(); fn(g, dt, T); g.restore(); } catch (e) { console.warn(e); } }
      const fgL = LAY[LAY.length - 1]; g.drawImage(fgL.c, Math.round(-BG.PAD - camX * fgL.f + sx), sy);
      if (BG.amb) { try { BG.amb(g, T, W, H, camX, dt); } catch (e) { } } else for (let i = 0; i < 18; i++) { const fx = (E.hash(i, 1) * W + Math.sin(T * .5 + i) * 14 + T * 3 * (i % 3 - 1) + W * 4) % W, fy = BG.hz + 4 + E.hash(i, 2) * (H - BG.hz) * .7 + Math.sin(T * .8 + i * 3) * 6; const on = (Math.sin(T * 2 + i * 1.7) + 1) / 2; if (on < .3) continue; g.fillStyle = `rgba(255,220,120,${on * .35})`; g.fillRect(Math.round(fx) - 1, Math.round(fy), 3, 1); g.fillRect(Math.round(fx), Math.round(fy) - 1, 1, 3); g.fillStyle = `rgba(255,250,200,${on})`; g.fillRect(Math.round(fx), Math.round(fy), 1, 1); }
      if (!BG.amb) for (let i = 0; i < 10; i++) { const lx = (E.hash(i, 9) * W * 1.3 + T * (8 + i)) % (W + 20) - 10, ly = (E.hash(i, 8) * H + T * (10 + i * 2)) % H; g.fillStyle = i % 2 ? '#c8783a' : '#e0a050'; g.fillRect(Math.round(lx), Math.round(ly), 2, 1); }
      const vg = g.createRadialGradient(W / 2, H * .45, H * .3, W / 2, H * .5, Math.max(W, H) * .8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, BG.vig || 'rgba(20,6,30,.45)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
      if (acento) destellos(fase, acento);
      drawHits(dt);
      if (apertura > 0) E.corteEncuentro(g,W,H,W*.5,H*.46,apertura);
      if (!closed) requestAnimationFrame(draw); };
    requestAnimationFrame(draw);
    // ---------------- entrada: tocar, teclado y control
    let tapAt = 0; const tap = (b) => {
      tapAt = performance.now();
      if (ring && !ring.tap) {
        ring.tap = { t: tapAt, r: b && ring.btn && b !== ring.btn ? 999 : radiusAt(tapAt) };
        ring.finish();
      }
    }; // otro botón = falla (el primero decide)
    root.addEventListener('pointerdown', (e) => { if (e.target.closest && e.target.closest('button')) return; E.ac(); tap(); });
    let resGo = null; let pick = null, consultar = null; // función que espera la elección de poder
    let navegar = null, objetivo = null, vistaX = 0, vistaY = 0;
    // El lienzo puede desbordar un píxel lógico al centrarlo. Restar también
    // el desplazamiento del último cuadro, no el destino de la cámara.
    cv.addEventListener('pointerdown', e => {
      if (!navegar || closed || tipOn || K.rpgPausa?.pausada || e.button !== 0) return;
      const r = cv.getBoundingClientRect();
      const x = (e.clientX - r.left) * W / r.width - vistaX;
      const y = (e.clientY - r.top) * H / r.height - vistaY;
      let elegido, distancia = Infinity;
      for (const u of U) {
        if (u.hp <= 0) continue;
        const m = META(u);
        const dx = (x - u.x - u.dx) / Math.max(22 / SC, m.half + 2);
        const dy = (y - u.y - u.dy + m.head / 2) / Math.max(22 / SC, m.head / 2 + 3);
        const d = dx * dx + dy * dy;
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1 || d >= distancia) continue;
        elegido = u; distancia = d;
      }
      if (!elegido) return;
      e.stopPropagation();
      E.ac();
      navegar(0, 0, elegido);
    });
    const flechas = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const key = (e) => {
      if (closed || K.rpgPausa?.pausada) return;
      if (!guia.hidden) {
        e.preventDefault();
        if (flechas[e.key]) fichas.scrollTop += flechas[e.key][1] * 100;
        else if (!e.repeat && ['i','escape','enter',' ','b'].includes(e.key.toLowerCase())) cerrarGuia();
        return;
      }
      if (consultar && e.key.toLowerCase() === 'i') { e.preventDefault(); if (!e.repeat) consultar(); return; }
      if (resGo && flechas[e.key]) {
        e.preventDefault();
        hud.querySelector('.px-premios').scrollTop += flechas[e.key][1] * 120;
        return;
      }
      if (navegar && flechas[e.key]) {
        e.preventDefault();
        if (!e.repeat) navegar(...flechas[e.key]);
        return;
      }
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (resGo && (k === ' ' || k === 'enter' || k === 'a')) return resGo(); if (tipOn && (k === ' ' || k === 'enter' || k === 'a')) return tipOn(); if (ring && (k === ' ' || k === 'enter')) return tap(); if (ring && 'xyab'.includes(k) && k.length === 1) return tap(k.toUpperCase()); if (pick) { const i = { x: 0, y: 1, a: 2, b: 3 }[k]; if (i != null) pick(i); if (k === 'c' || k === 'k') pick('combo'); } }; addEventListener('keydown', key);
    // Leer por flanco también durante la entrada, los avisos y el aro. La
    // dirección sostenida nunca confirma un golpe ni se repite al cambiar de turno.
    const prevPad = new Map();
    const pollPad = () => {
      if (closed || K.rpgPausa?.pausada) { prevPad.clear(); return; }
      const pads = navigator.getGamepads?.() || [];
      if (consultar) {
        let primero;
        for (const gp of pads) if (gp) { primero = gp.id; break; }
        atajo(primero);
      }
      // Un segundo mando no debe confirmar al cerrar la ficha en este mismo cuadro.
      const leyendo = !guia.hidden;
      for (const i of prevPad.keys()) if (!pads[i]) prevPad.delete(i);
      for (const gp of pads) {
        if (!gp) continue;
        const down = j => gp.buttons[j]?.pressed || gp.buttons[j]?.value > .5;
        const antes = prevPad.get(gp.index);
        const eje = (i, neg, pos) => {
          if (down(neg) || down(pos)) return Number(down(pos)) - Number(down(neg));
          const x = gp.axes?.[i] || 0;
          return Math.abs(x) > (antes?.dir ? .35 : .6) ? Math.sign(x) : 0;
        };
        const dx = eje(0, 14, 15), dy = eje(1, 12, 13);
        let mask = 0;
        for (let j = 0; j < 8; j++) if (down(j)) mask |= 1 << j;
        prevPad.set(gp.index, { mask, dir: !!(dx || dy) });
        if (!antes) continue;
        const pulso = mask & ~antes.mask;
        if (leyendo || !guia.hidden) {
          if (pulso) cerrarGuia();
          else if (!antes.dir && dy) fichas.scrollTop += dy * 110;
          continue;
        }
        if (resGo && !antes.dir && dy) hud.querySelector('.px-premios').scrollTop += dy * 120;
        if (consultar && (pulso & 192)) { consultar(); continue; }
        if (navegar && !antes.dir && (dx || dy)) navegar(dx, dx ? 0 : dy);
        const nuevo = pulso & 63;
        if (!nuevo) continue;
        // Posición física de abajo hacia arriba en la API estándar.
        const b = [0, 1, 2, 3, 4, 5].find(j => nuevo & (1 << j));
        // En iPad los mandos Nintendo llegan por letra, igual que en
        // gamepad.js. El aro usa el mismo botón que abrió el ataque.
        const nintendo = /057e|nintendo|switch|joy[ -]?con|pro controller/i.test(gp.id || '');
        const pos = nintendo ? [2, 3, 0, 1][b] : 3 - b;
        if (resGo && b < 4) resGo();
        else if (tipOn) { if (b < 4) tipOn(); }
        else if (ring) tap(b < 4 ? 'XYAB'[pos] : null);
        else if (pick) pick(b < 4 ? pos : 'combo');
      }
    };
    const tween = (d, fn) => new Promise(r => { const t0 = performance.now(); const st = () => { const k = Math.min(1, (performance.now() - t0) / (d * 1000)); fn(k); if (k < 1) requestAnimationFrame(st); else r(); }; st(); });
    const runTo = async (u, x, y, spd = 150) => { u.anim = 'run'; u.busy = 1; const x0 = u.x, y0 = u.y, d = Math.hypot(x - x0, y - y0); u.flip = (x < x0) !== !!u.side && Math.abs(x - x0) > 4;
      // Si se gira el dispositivo durante la entrada o el regreso, el destino
      // sigue a la formación que acaba de calcular place().
      const aCasa = x === u.hx && y === u.hy;
      const zancada = u.boss ? 48 : u.id === 'zumian' ? 28 : 34;
      let apoyo = 0;
      u.paso = 0;
      await tween(Math.max(.15, d / spd), k => {
        if (closed) return;
        // Acelerar y frenar en los extremos sin deslizar los pies en el centro.
        const t = k - Math.sin(k * Math.PI * 2) * .65 / (Math.PI * 2);
        u.x = x0 + ((aCasa ? u.hx : x) - x0) * t;
        u.y = y0 + ((aCasa ? u.hy : y) - y0) * t;
        u.paso = d * t / zancada;
        if (Math.floor(u.paso * 2) > apoyo) {
          apoyo = Math.floor(u.paso * 2);
          dust(u.x, u.y, x < x0 ? -1 : 1);
          SX.step();
        }
      });
      u.paso = null; u.flip = false; u.anim = 'idle'; };
    // ---------------- aro con A: perfecto cuando el aro llega al borde del botón; antes o después falla
    // La trayectoria comparte reloj con el aro. Una pulsación temprana se
    // registra al instante pero no teletransporta el arma hasta el objetivo.
    const timing = async (t, kind, travel) => {
      await tip(kind === 'def' ? 'def' : 'atk');
      const R0 = 46, RA = 9, ms = 1000, contact = ms * (1 - RA / R0);
      const cue = ring = { x: t.x, y: t.y - 18, t0: performance.now(), ms, kind, R0, RA, r: R0, btn: kind === 'def' ? null : curBtn };
      if (auto) {
        const when = Math.random() < .72 ? contact : ms * .3;
        setTimeout(() => { if (ring === cue && !closed) tap(); }, when);
      }
      const input = new Promise(resolve => {
        const timer = setTimeout(resolve, ms + 60);
        cue.finish = () => { clearTimeout(timer); resolve(); };
      });
      const arrival = travel && tween(contact / 1000, k => travel(k * contact, contact));
      await input;
      const tp = cue.tap, r = tp ? tp.r : -1;
      if (ring === cue) ring = null;
      let out;
      if (!tp) out = 'none'; else if (r > RA + 4) out = 'early'; else if (r >= RA - 3) out = 'perfect'; else out = 'late'; lastOut = out;
      if (out === 'perfect') { SX.ok(); call('¡Perfecto!', 'ok ' + kind); sparks(t.x, t.y - 18, kind === 'def' ? '#8fe0ff' : '#ffe27a', 22, 2.4); kizuna = Math.min(100, kizuna + 18); }
      else if (out === 'early') { call('Muy pronto', 'miss'); tone(220, .12, 'square', .03); } else if (out === 'late') { call('Tarde', 'miss'); tone(200, .12, 'square', .03); }
      upd();
      if (arrival) await arrival;
      return out === 'perfect';
    };
    const alive = (s) => U.filter(u => u.side === s && u.hp > 0);
    const front = (s) => { const a = alive(s), f = a.filter(u => u.row === 0); return f.length ? f : a; };
    // La estimación de la ficha usa la misma defensa y los mismos efectos activos.
    // Nunca llama a hit ni consulta los sellos que aún no se conocen.
    const factor = (a, t, p, opt, maximo) => {
      if (maximo) p *= B?.potencia?.(a.lv) || 1;
      const bf = (u, k) => u.buf?.[k]?.m ?? 1;
      return p * bf(a, 'atk') / bf(t, 'def') * (opt.tm ? 1.5 : 1) * (opt.bl ? .3 : 1)
        * (a === ren ? .75 : 1) * (t.guard ? .6 : 1) * (t.shield ? .7 : 1) * (maximo ? ULTX : 1);
    };
    const dano = (a, t, m, azar) => Math.max(1, Math.round(m * a.atk * a.atk / (a.atk + t.def) * azar));
    const hit = (a, t, p, opt = {}) => { if (t.hp <= 0) return 0; if (t.immune > 0) { bloquear(t, a); call('Protegido', 'ok def'); ringFx(t.x, t.y - 12, '#bfe8ff', 18); SX.guard(); return 0; } let m = factor(a, t, p, opt, a.ultOn && !a.side && !opt.kizuna);
      // sellos: tipo de daño del héroe contra los pétalos de la sombra
      let seal = 0; const cat = opt.cat || curCat; if (!a.side && t.side && cat && B) { const S = B.SEAL[t.id] || { w: [], s: [] }; const seen = SAVE.seen[t.id] || (SAVE.seen[t.id] = []); const nuevo = !seen.includes(cat); if (nuevo) { seen.push(cat); store(); }
        if (S.w.includes(cat)) { seal = 1; m *= 1.5; t.grieta++; } else if (S.s.includes(cat) && !t.named) { seal = -1; m *= .5; } if (t.named) m *= 1.2;
        if (nuevo) { t.petal = { cat, t: 0 }; tipLater('sello'); } if (!t.named && seen.length >= 5) setTimeout(() => nameFoe(t), 500); }
      const crit = opt.tm || opt.big || seal > 0 || Math.random() < .06; const d = dano(a, t, m, rnd(.9, 1.1));
      if (seal > 0) tipLater('debil'); if (seal > 0) { call(t.grieta >= 3 ? '¡Sello roto! Aturdido' : '¡Débil!', 'ok atk'); if (t.grieta >= 3) { t.stun = 1; t.grieta = 0; } } else if (seal < 0) call('Duro', 'miss');
      if (!opt.kizuna && (opt.big || opt.tm)) enfocar(t);
      if (opt.bl) bloquear(t, a);
      t.hp = Math.max(0, t.hp - d); t.flash = .22; t.anim = 'hurt'; shake = Math.max(shake, crit ? .9 : .5); if (crit && !opt.big) hold = .07; else if (!opt.big) hold = Math.max(hold, .035); if (!opt.bl && !opt.elemento) impact(t.x, t.y - 18, a.side ? '#c080ff' : '#ffe9a0', crit); t.sv = (t.sv || 0) + (crit ? 4 : 2.5); SX.hit(crit); sparks(t.x, t.y - 16, opt.bl ? '#7eeaff' : STAR_C[opt.elemento] || (a.side ? '#c080ff' : '#ffd27a'), crit ? 20 : 12, crit ? 2.6 : 2);
      num(t, d, opt.bl ? '#74edff' : t.side ? '#ffd27a' : '#ff7a8a', crit); const dir = t.side ? 1 : -1; tween(.3, (k) => { t.dx = dir * Math.sin(k * Math.PI) * 5; }).then(() => { t.dx = 0; if (t.hp > 0) t.anim = 'idle'; });
      if (!a.side && !opt.kizuna && !a.ultOn && !a.kiDone) { a.kiDone = 1; a.ki = Math.min(KCOST, a.ki + (opt.tm ? KI.perf : KI.act)); } else if (a.side && !t.side) t.ki = Math.min(KCOST, t.ki + (opt.bl ? KI.block : KI.hurt)); upd();
      if (t.hp <= 0) setTimeout(() => { t.anim = 'ko'; SX.ko(); sparks(t.x, t.y - 10, t.side ? '#a070ff' : '#ffffff', 24, 1.6); }, 200); return d; };
    // apoyo para cinemáticas externas: curar, revivir, proteger, subir atributos y efectos de varios turnos
    const healU = (u, f) => { if (!u || u.hp <= 0) return 0; const h = Math.max(1, Math.round(u.max * f)); const v = Math.min(u.max - u.hp, h); u.hp += v; num(u, '+' + v, '#7dffa0'); sparks(u.x, u.y - 16, '#9effc8', 14, 1.6); SX.ok(); upd(); return v; };
    const destinoCura = pw => {
      const dead = pw.fx === 'revive' && heroes.find(u => u.hp <= 0);
      const hs = heroes.filter(u => u.hp > 0);
      const tg = dead ? [dead] : pw.area === 'all' ? hs : [hs.sort((x, y) => x.hp / x.max - y.hp / y.max)[0]];
      const frac = dead ? .35 + pw.p * .2 : (pw.fx === 'revive' ? .2 : pw.area === 'all' ? .14 : .26) * pw.p;
      return { dead, tg, frac };
    };
    const reviveU = (u, f) => { if (!u || u.hp > 0) return 0; u.hp = Math.max(1, Math.round(u.max * f)); u.koT = 0; u.anim = 'idle'; u.x = u.hx; u.y = u.hy; u.dy = 0; ringFx(u.x, u.y, '#ffe9a8', 26, .6); sparks(u.x, u.y - 20, '#fff6c0', 30, 2); num(u, '+' + u.hp, '#7dffa0'); SX.win(); upd(); return u.hp; };
    const guardU = (u, n) => { if (!u) return; u.immune = Math.max(u.immune || 0, n); ringFx(u.x, u.y - 10, '#bfe8ff', 20, .5); upd(); };
    const buffU = (u, k, m, n) => { if (!u) return; u.buf = u.buf || {}; u.buf[k] = { m, n }; ringFx(u.x, u.y, '#ffd27a', 18, .5); upd(); };
    const dotU = (u, o) => { if (!u) return; (u.dots = u.dots || []).push({ amt: o.amt || 0, frac: o.frac || 0, turns: o.turns || 3, col: o.col || (o.heal ? '#7dffa0' : '#ff9a50'), heal: !!o.heal, from: o.from }); upd(); };
    const tickU = async (u) => { if (u.immune > 0) u.immune--; if (u.buf) for (const k of Object.keys(u.buf)) if (--u.buf[k].n <= 0) delete u.buf[k];
      if (u.dots && u.dots.length && u.hp > 0) { for (const d of u.dots) { const v = Math.max(1, Math.round(d.amt || u.max * d.frac)); if (d.heal) healU(u, v / u.max); else { u.hp = Math.max(0, u.hp - v); u.flash = .2; num(u, v, d.col); sparks(u.x, u.y - 16, d.col, 10, 1.4); SX.hit(false); upd(); if (u.hp <= 0) { u.anim = 'ko'; SX.ko(); } } d.turns--; await sleep(250); } u.dots = u.dots.filter(d => d.turns > 0); } };
    let curCat = null; const DRAW = [], suelo = new Set();
    // ctx para cinemáticas de definitivos hechas fuera (K.rpgPx.ULT[fx] = async (ctx, heroe, poder) => {...})
    const ctx = { enfocar, addGround(fn) { suelo.add(fn); return () => suelo.delete(fn); }, get W() { return W; }, get H() { return H; }, get gy() { return gy; }, get SC() { return SC; }, get camX() { return camX; }, cv, g, root, hud, U, heroes, foes: () => alive(1), centerOf: (l) => centerOf(l), sleep, tween: (d, f) => tween(d, f),
      hit: (a, t, p, o) => hit(a, t, p, Object.assign({ big: 1 }, o)), darkTo: (v, d) => darkTo(v, d), title: (k, n, w) => sumTitle(k, n, w), flash: (c) => flashScreen(c), sparks: (...x) => sparks(...x), elBurst: (...x) => elBurst(...x), flame: (...x) => flame(...x), smoke: (...x) => smoke(...x), proj: (...x) => proj(...x), bolt: (...x) => boltFx(...x), impact: (...x) => impact(...x), charge: (...x) => charge(...x), debris: (...x) => debris(...x), dust: (...x) => dust(...x), ring: (...x) => ringFx(...x), call: (...x) => call(...x),
      shake: (v) => { shake = Math.max(shake, v); }, hold: (v) => { hold = v; }, addDraw: (fn) => { DRAW.push(fn); return () => { const i = DRAW.indexOf(fn); if (i >= 0) DRAW.splice(i, 1); }; }, sfx: { SX, tone, noise }, sprite, GX, GY, FW, FH,
      timing: (t, kind) => timing(t, kind), heal: (u, f) => healU(u, f), revive: (u, f) => reviveU(u, f), guard: (u, n) => guardU(u, n), buff: (u, k, m, n) => buffU(u, k, m, n), dot: (u, o) => dotU(u, o), all: () => heroes.slice(), hitHero: async (b, h, p) => { if (!h || h.hp <= 0) return 0; const bl = await timing(h, 'def'); return hit(b, h, p, { bl }); } };
    const nameFoe = async (t) => { if (t.named || !B) return; t.named = true; t.kage = false; const nm = (B.SEAL[t.id] || {}).nombre || t.n; SX.win(); sparks(t.x, t.y - 20, '#fff6c0', 40, 2.4); ringFx(t.x, t.y - 10, '#fff6c0', 30, .6); t.n = nm; tipLater('nombre'); banner('名 ' + nm, '¡Recuperó su nombre! Recibe más daño'); };
    // pantalla de experiencia: sube de nivel solo, atributos de la clase y poderes nuevos
    // El techo de nivel no es un nivel 51 por alcanzar. La experiencia acumulada
    // se conserva y sólo se limita el indicador.
    const porcentaje = o => o.lv === 50 ? 100 : clamp(o.rest / o.need * 100, 0, 100);
    const proxima = (id, lv) => {
      const poderes = Object.entries(KRPGX.HEROES[id].pw);
      const normal = poderes.filter(([, p]) => p.k !== 'summon' && p.lv > lv)
        .sort((a, b) => a[1].lv - b[1].lv)[0];
      const poder = normal || poderes.find(([clave, p]) => p.k === 'summon' && !ownDef(id, clave));
      return poder && poder[1];
    };
    // Una figura por héroe. El lienzo tiene margen para las armas en alto y
    // mantiene las proporciones de los cuadros del combate al celebrar.
    const celebrar = (fila, ms, fase) => {
      const { pincel: c, h, sube, indice } = fila;
      const t = movimiento ? Math.max(0, ms) / 1000 : 0;
      const salto = movimiento && sube ? Math.sin(Math.PI * clamp((ms - 360) / 380, 0, 1)) : 0;
      const pico = Math.round(7 * salto);
      c.clearRect(0, 0, 88, 88);
      const ovalo = (y, rx, ry, color) => {
        c.fillStyle = color;
        for (let j = -ry; j <= ry; j++) {
          const w = Math.round(rx * Math.sqrt(1 - (j / (ry + .5)) ** 2));
          c.fillRect(44 - w, y + j, w * 2, 1);
        }
      };
      ovalo(80, 32, 6, '#100c20');
      ovalo(79, 31, 6, '#513055');
      ovalo(77, 32, 6, sube ? '#fbb360' : '#69c7c8');
      ovalo(76, 32, 6, sube ? '#fff2ac' : '#bdf4e6');
      ovalo(76, 29, 5, sube ? '#873947' : '#245369');
      ovalo(76, 18 - pico, 3, '#180f2c');
      const pasos = fase < .6 ? h.spr.idle : h.spr.win || h.spr.idle;
      const fr = pasos[Math.floor(t * 3 + indice) % pasos.length].cv;
      c.drawImage(fr, 44 - GX, 76 - GY - pico);
      if (!sube || fase < .6) return;
      for (let j = 0; j < 12; j++) {
        const a = j * 2.4 + indice;
        const x = 44 + Math.round(Math.sin(a) * 37);
        const y = 73 - Math.floor((j * 29 + t * 18) % 66);
        const d = 1 + Math.round(Math.sin(a + t * 4));
        c.fillStyle = j % 2 ? '#ffe491' : '#fffbe2';
        c.fillRect(x - d, y, d * 2 + 1, 1); c.fillRect(x, y - d, 1, d * 2 + 1);
      }
    };
    // El texto describe el efecto que realmente aplica act. Algunos nombres
    // tradicionales, como Shiko, no explican por sí solos qué hará el luchador.
    const efectoAprendido = pw => {
      if (pw.k === 'buff') return pw.fx === 'stomp'
        ? 'Atrae golpes y recibe un 40 % menos de daño.'
        : 'Reduce un 30 % el daño a todo el grupo.';
      if (pw.k === 'heal') return pw.fx === 'revive' ? 'Revive a un aliado o cura al más herido.'
        : pw.area === 'all' ? 'Cura a todo el equipo.' : 'Cura al aliado más herido.';
      if (pw.fx === 'iai') return 'Desenvaina y corta a un rival.';
      if (pw.fx === 'cross') return 'Da dos cortes al mismo rival.';
      return pw.desc;
    };
    const fichaPremio = (r, indice) => {
      const { h, o0, o1, s0, s1, nuevos } = r;
      const sube = o1.lv > o0.lv, sig = proxima(h.id, o1.lv);
      const el = document.createElement('article');
      el.className = 'px-rr';
      el.dataset.r = indice;
      el.style.setProperty('--clase', CLS(h.id).col);
      const atributos = [['hp', 'Vida'], ['atk', 'Ataque'], ['def', 'Defensa'], ['spd', 'Velocidad']];
      const cambios = atributos.map(([k, n]) => {
        const d = s1[k] - s0[k];
        return `<div><small>${n}</small><b>${s1[k]}</b>${d ? `<em>+${d}</em>` : ''}</div>`;
      }).join('');
      const faltan = o1.lv === 50 ? 'Nivel máximo' : `${o1.need - o1.rest} EXP para el nivel ${o1.lv + 1}`;
      const aprende = nuevos.map(p => `<div class="px-nueva"><canvas width="20" height="20"></canvas><div><small>Nuevo poder</small><b>${p.n}</b><span>${efectoAprendido(p)}</span></div></div>`).join('');
      const grado = B.maestria?.(o1.lv);
      const mejora = grado && grado.extra > B.maestria(o0.lv).extra
        ? `<div class="px-nueva px-grado"><div><small>Grado ${grado.grado} · +${grado.extra} %</small><b>Definitivos y Kizuna</b></div></div>` : '';
      if (mejora) el.classList.add('px-con-grado');
      const siguiente = sig ? `<div class="px-proximo"><canvas width="20" height="20"></canvas><div><small>${sig.lv ? 'Próximo · Nivel ' + sig.lv : sig.def}</small><b>${sig.n}</b></div></div>` : '';
      el.innerHTML = `<canvas class="px-podio" width="88" height="88"></canvas>
        <div class="px-ficha">
          <header><b>${h.n}</b><strong><span>Nv. </span><span class="lv">${o0.lv}</span></strong></header>
          <div class="px-reparto"><b>${o0.lv === 50 ? 'Nivel máximo' : '+' + r.gain + ' EXP'}</b><span>${o0.lv === 50 ? '' : faltan}</span></div>
          <span class="px-xpb"><i></i></span>
          <div class="px-atributos">${cambios}</div>
          ${aprende}${mejora}${siguiente}
        </div>`;
      el.querySelectorAll('.px-ficha canvas').forEach((cv, i) => {
        const pw = nuevos[i] || sig;
        cv.getContext('2d').drawImage(icon(pw.fx, pw.ult ? '#ffe187' : CLS(h.id).col), 0, 0);
      });
      const pincel = el.querySelector('.px-podio').getContext('2d');
      pincel.imageSmoothingEnabled = false;
      return { ...r, el, indice, sube, pincel, barra: el.querySelector('.px-xpb i'), lv: el.querySelector('.lv') };
    };
    const mostrarPremios = rows => new Promise(done => {
      const e = document.createElement('section'), filas = rows.map(fichaPremio);
      const cuantos = filas.filter(r => r.sube).length;
      e.className = 'px-res';
      e.setAttribute('aria-label', 'Resultados del combate');
      const titulo = cuantos === 1 ? filas.find(r => r.sube).h.n + ' sube de nivel'
        : cuantos ? (cuantos === filas.length ? '¡Todo el equipo sube de nivel!' : cuantos + ' héroes suben de nivel') : 'Experiencia del equipo';
      e.innerHTML = `<div class="px-trofeo"><h3>¡Victoria!</h3><b>${titulo}</b></div>
        <div class="px-premios"></div><button type="button"><span>Ver todo</span><em>A</em></button>`;
      const premios = e.querySelector('.px-premios'), boton = e.querySelector('button');
      premios.append(...filas.map(r => r.el));
      hud.appendChild(e);
      hud.classList.add('px-fin');
      const inicio = performance.now();
      let completo = false, cerrado = false, ultimo = -1;
      const avanzar = () => {
        if (cerrado || K.rpgPausa?.pausada) return;
        if (!completo) { pintar(performance.now(), true); return; }
        cerrado = true;
        resGo = null;
        if (opts.selfClose) boton.disabled = true;
        else { e.remove(); hud.classList.remove('px-fin'); }
        done();
      };
      const pintar = (now, saltar = false) => {
        if (cerrado || closed) return;
        const t = now - inicio;
        // Tras repartir, las figuras siguen celebrando a 12 fps con el reloj de pausa.
        if (completo && (!movimiento || Math.floor(t / 83) === ultimo)) return;
        ultimo = Math.floor(t / 83);
        let listo = true;
        for (const r of filas) {
          const ms = t - 155 * r.indice, f = completo || saltar || !movimiento ? 1 : clamp(ms / 820, 0, 1);
          if (!completo) {
            const antes = porcentaje(r.o0), despues = porcentaje(r.o1);
            // Si se cruzan varios niveles mostramos el primero y el último.
            const pct = !r.sube ? antes + (despues - antes) * ease(f)
              : f < .6 ? antes + (100 - antes) * ease(f / .6) : despues * ease((f - .6) / .4);
            r.barra.style.width = pct + '%';
            if (!r.visible && f >= .6) {
              r.visible = true;
              r.el.classList.add('px-listo');
              if (r.sube) {
                r.lv.textContent = r.o0.lv + ' → ' + r.o1.lv;
                r.el.classList.add('up');
                if (!saltar && movimiento) SX.ok();
              }
            }
            if (f < 1) listo = false;
          }
          celebrar(r, ms, f);
        }
        if (listo && !completo) {
          completo = true;
          boton.querySelector('span').textContent = 'Seguir';
          if (auto) setTimeout(avanzar, 3200);
        }
      };
      boton.onclick = ev => { ev.stopPropagation(); avanzar(); };
      setTimeout(() => { if (!cerrado && !closed) resGo = avanzar; }, 250);
      pintar(inicio);
      podio = pintar;
    });
    const results = async () => {
      if (closed) return;
      punto = null;
      if (opts.story?.ganada) opts.story.ganada();
      else opts.alGanar?.();
      try { K.rpgM?.onWin?.(U.filter(u => u.side).map(u => u.id)); } catch (e) { }
      if (!B) return;
      const foes = U.filter(u => u.side); const rows = [];
      for (const h of heroes) {
        const o0 = B.lvOf(SAVE.xp[h.id]);
        let gain = 0;
        for (const f of foes) gain += B.xpFoe(f.lv) * B.xpMult(o0.lv, f.lv) * (f.boss ? (B.BOSS_XP || 5) : 1);
        gain = Math.round(gain * (h.hp > 0 ? 1 : .5));
        SAVE.xp[h.id] += gain;
        const o1 = B.lvOf(SAVE.xp[h.id]);
        const cl = KRPGX.HEROES[h.id].clase, s0 = B.stats(STAT[h.id], cl, o0.lv), s1 = B.stats(STAT[h.id], cl, o1.lv); const nuevos = Object.values(KRPGX.HEROES[h.id].pw).filter(p => p.lv && p.lv > o0.lv && p.lv <= o1.lv);
        rows.push({ h, gain, o0, o1, s0, s1, nuevos });
      }
      if (!opts.show) {
        SAVE.ki = SAVE.ki || {};
        for (const h of heroes) SAVE.ki[h.id] = Math.round(h.ki);
      }
      store();
      await mostrarPremios(rows);
    };
    const centerOf = (l) => l.reduce((s, u) => s + u.x, 0) / Math.max(1, l.length);

    // ---------------- cinemáticas de definitivos (estilo Golden Sun)
    const darkTo = (v, d = .4) => { const a = dark; return tween(d, k => { dark = a + (v - a) * k; }); };
    const ULT = {
      // una espada inmensa baja del cielo y se clava entre los malos
      skysword: async (a, pw) => { const fs = alive(1); const cx = centerOf(fs), sw = skySwordSpr(); sumTitle('天剣', pw.n, a.n); await darkTo(.62, .5); a.anim = 'cast'; ringFx(a.x, a.y, '#ffe27a', 22, .6); SX.ok(); await sleep(500);
        beam = { x: cx, w: 30, a: 0, y: H }; await tween(.4, k => { beam.a = k * .22; }); const b = { k: 'sword', x: cx, y: -sw.height }; BIG.push(b);
        const yEnd = gy - sw.height + 14; tone(90, 1.6, 'sawtooth', .025, 1.8);
        await tween(1.5, k => { b.y = -sw.height + (yEnd - 40 + sw.height) * ease(k); shake = Math.max(shake, .15); if (Math.random() < .5) PT.push({ x: cx + rnd(-16, 16), y: b.y + sw.height * rnd(.3, 1), vx: 0, vy: rnd(.2, .6), life: .6, c: '#fff6c0', s: 1, gr: 0, fade: 1 }); });
        await tween(.12, k => { b.y = yEnd - 40 + 40 * k; }); flashScreen(); shake = 2; hold = .12; noise(.6, .2, 120); tone(60, .7, 'square', .08, .3); debris(cx, gy, 50); ringFx(cx, gy, '#ffffff', 60, .5); ringFx(cx, gy, '#ffe27a', 90, .7);
        for (const t of fs) { hit(a, t, pw.p, { big: 1 }); t.dy = -10; tween(.4, k => { t.dy = -Math.sin(k * Math.PI) * 14; }).then(() => t.dy = 0); }
        await sleep(900); await tween(.5, k => { b.a = 1 - k; beam.a = .22 * (1 - k); }); BIG.length = 0; beam = null; a.anim = 'idle'; await darkTo(0, .4); },
      // Zumian gigante baja del cielo y hace shiko sobre los malos
      giantstomp: async (a, pw) => { const fs = alive(1); const cx = centerOf(fs), S = 3; sumTitle('横綱', pw.n, a.n); await darkTo(.55, .5); a.anim = 'cast'; await sleep(400);
        const b = { k: 'giant', spr: a.spr, anim: 'idle', x: cx, y: -20, s: S, col: '#ffd27a', ta: .42 }; BIG.push(b); tone(110, 1, 'triangle', .04, 1.5);
        await tween(1.1, k => { b.y = -20 + (gy + 8 + 20) * ease(k); }); flashScreen('#fff6d0'); shake = 1.6; noise(.5, .18, 100); debris(cx, gy, 30); ringFx(cx, gy + 6, '#ffd27a', 70, .5);
        for (const t of fs) hit(a, t, pw.p * .4, { big: 1 }); await sleep(450);
        b.anim = 'wind'; await tween(.4, k => { b.y = gy + 8 - k * 10; }); b.anim = 'strike'; await tween(.1, k => { b.y = gy - 2 + k * 10; });
        flashScreen(); shake = 2.2; hold = .1; noise(.7, .22, 80); tone(50, .8, 'square', .09, .3); debris(cx, gy, 60); ringFx(cx, gy + 6, '#ffffff', 100, .6);
        for (const t of fs) { hit(a, t, pw.p * .7, { big: 1 }); tween(.5, k => { t.dy = -Math.sin(k * Math.PI) * 20; }).then(() => t.dy = 0); }
        await sleep(800); await tween(.6, k => { b.y = gy + 8 - k * 260; b.a = .92 * (1 - k); }); BIG.length = 0; a.anim = 'idle'; await darkTo(0, .4); },
      // un jabalí gigante de fuego cruza el campo y lanza a los malos
      giantboar: async (a, pw) => { const fs = alive(1); const S = 3; sumTitle('猪山', pw.n, a.n); await darkTo(.55, .5); a.anim = 'cast'; noise(.8, .06, 300); await sleep(500);
        const b = { k: 'giant', spr: a.spr, anim: 'run', x: -80, y: gy + 10, s: S, col: '#ff8a3a', ta: .5 }; BIG.push(b); const hitSet = new Set();
        await tween(1.4, k => { b.x = -80 + (W + 160) * k + camX; shake = Math.max(shake, .5); if (Math.random() < .8) dust(b.x - 30, gy + 10, 1, 2); for (const t of fs) if (!hitSet.has(t) && b.x + 30 > t.x) { hitSet.add(t); hit(a, t, pw.p, { big: 1 }); noise(.2, .14, 200); tween(.6, kk => { t.dy = -Math.sin(kk * Math.PI) * 34; }).then(() => t.dy = 0); sparks(t.x, t.y - 16, '#ffb070', 24, 3); } });
        BIG.length = 0; a.anim = 'idle'; await sleep(500); await darkTo(0, .4); }
    };
    // ---------------- combo del trío (cada combinación tendrá la suya)
    const COMBOS = { 'ino+kaito+zumian': { n: 'Torbellino del Dohyō', kan: '土俵旋風', run: async () => { const z = U.find(u => u.id === 'zumian'), i = U.find(u => u.id === 'ino'), k = U.find(u => u.id === 'kaito'); const fs = alive(1);
      sumTitle('土俵旋風', 'Torbellino del Dohyō', 'Kaito · Zumian · Ino'); await darkTo(.5, .4);
      await Promise.all([runTo(z, W / 2 - 40, gy, 180), runTo(i, W / 2 - 56, gy, 180)]); z.anim = 'cast'; i.anim = 'wind'; SX.sel(); await sleep(300);
      // Zumian lanza a Ino girando como bala de cañón
      const x0 = i.x, y0 = i.y; const giro = performance.now(); i.anim = 'strike'; noise(.4, .08, 1500);
      for (const t of fs) { const sx = i.x, sy = i.y; await tween(.28, kk => { i.flip = Math.floor((performance.now() - giro) / 70) % 2 === 1; i.x = sx + (t.x - 8 - sx) * kk; i.y = sy + (t.y - sy) * kk; i.dy = -Math.sin(kk * Math.PI) * 30; }); hit(i, t, .9, { big: 1, cat: 'golpe' }); ringFx(t.x, t.y - 12, '#ffb070', 20); }
      i.flip = false; i.dy = 0;
      // Kaito cruza a todos con el Iai y un corte en X
      k.anim = 'wind'; await sleep(200); k.trail = []; k.busy = 1; const kx = k.x; await tween(.3, kk => { k.x = kx + (W - kx + 30 + camX) * kk; k.trail.push(k.x); if (k.trail.length > 6) k.trail.shift(); }); SX.slash();
      FX.push({ k: 'xslash', x: centerOf(fs), y: gy - 20, L: 50, t: 0, d: .7 }); hold = .25; await sleep(350); flashScreen(); shake = 2; for (const t of fs) hit(k, t, 1.4, { big: 1, cat: 'corte' });
      k.trail = null; k.x = -20; await sleep(600); z.anim = 'idle'; await Promise.all([runTo(z, z.hx, z.hy), runTo(i, i.hx, i.hy), runTo(k, k.hx, k.hy, 200)]); [z, i, k].forEach(u => u.busy = 0); await darkTo(0, .4); } } };
    const comboKey = () => heroes.filter(u => u.hp > 0).map(u => u.id).sort().join('+');

    // ---------------- un ataque
    // El primer plano acaba antes de abrir el aro, también en los ataques dobles.
    const presentar = async (a, pw) => {
      if (a.side || pw.k === 'summon' || E.modoCine() !== 'todas') {
        call(pw.n, 'name'); await sleep(350); return;
      }
      const tira = document.createElement('div');
      tira.className = 'px-corte';
      tira.style.setProperty('--tinta', CLS(a.id).col);
      const sumo = a.id === 'zumian';
      const pasos = sumo ? (pw.fx === 'stomp' || pw.fx === 'quake' ? ['sonkyo', 'alza', 'shiko'] : ['sonkyo', 'tachiai', pw.fx === 'grab' ? 'yotsu' : 'oshi'])
        : pw.fx === 'iai' ? ['idle', 'amaga', 'estoca']
        : pw.fx === 'cross' ? ['wind', 'guardiaBaja', 'revés']
        : pw.k === 'm' ? ['idle', 'wind', 'strike'] : ['idle', 'wind', 'cast'];
      const lienzo = document.createElement('canvas');
      // Mismo pivote que en la pelea. Se redibuja solo al cambiar el gesto.
      lienzo.width = 128; lienzo.height = 80;
      const z = lienzo.getContext('2d'), tinta = KIC(a);
      const cielo = pw.k === 'heal' ? ['#ffffdc', '#dcff99', '#63e2ac', '#248f86']
        : pw.k === 'buff' ? ['#ffffff', '#b1ebff', '#5bb7f1', '#5354bb']
        : pw.k === 'r' ? ['#fff3ea', '#fdc8ef', '#c892ff', '#6844a8']
        : ['#fffad1', '#ffde85', '#ffa357', '#e76352'];
      z.imageSmoothingEnabled = false;
      const pintar = (i, ms) => {
        const paso = ms != null && E.cuadroMarcial?.(a.id, pasos[i], ms);
        const foto = (paso || (a.spr[pasos[i]] || a.spr.idle)[0]).cv;
        z.clearRect(0, 0, 128, 80);
        for (let y = -35; y <= 35; y++) {
          const w = Math.round(Math.sqrt(1225 - y * y));
          z.fillStyle = cielo[y < -21 ? 0 : y < -4 ? 1 : y < 14 ? 2 : 3];
          z.fillRect(63 - w, 39 + y, 2 * w + 1, 1);
        }
        for (let j = 0; j < 9; j++) {
          const x = (j * 43 + i * 5) % 111 - 6, y = 13 + (j * 31) % 54;
          z.fillStyle = j % 2 ? cielo[0] : tinta;
          z.fillRect(x, y, 30, 1); z.fillRect(x + 8, y - 2, 12, 2);
          z.fillRect(x + 3, y + 3, 13, 1);
        }
        if (i) {
          const guarda = pw.k === 'buff' || pw.k === 'heal';
          for (let j = 0; j < 150; j++) {
            const t = j / 149, ang = -2.7 + (guarda ? 5.4 : 3.3) * t;
            const x = 62 + Math.round(Math.cos(ang) * (38 + i * 8));
            const y = 41 + Math.round(Math.sin(ang) * 27 - Math.cos(ang) * 12);
            const ancho = Math.round(6 * Math.sin(t * Math.PI));
            z.fillStyle = tinta; z.fillRect(x, y, 2, ancho + 2);
            z.fillStyle = '#fffbe1'; z.fillRect(x, y, 2, ancho);
          }
        }
        for (let j = 0; j < 10; j++) {
          const x = 4 + (j * 47 + i * 11) % 118, y = 8 + (j * 23) % 64;
          z.fillStyle = '#fffde2'; z.fillRect(x - 2, y, 5, 1); z.fillRect(x, y - 2, 1, 5);
        }
        z.fillStyle = '#471f40'; z.fillRect(40, 69, 42, 2); z.fillRect(34, 71, 54, 2);
        z.drawImage(foto, 60 - GX, 71 - GY);
      };
      pintar(movimiento ? 0 : 2);
      const texto = document.createElement('div');
      const nombre = document.createElement('small');
      nombre.textContent = a.n;
      const poder = document.createElement('strong');
      poder.textContent = pw.n;
      texto.append(nombre, poder);
      const frase = replica(a, pw, heroes);
      if (frase) {
        const voz = document.createElement('span');
        voz.textContent = frase;
        texto.appendChild(voz);
      }
      tira.append(lienzo, texto);
      hud.classList.add('px-tecnica');
      hud.appendChild(tira);
      // Los cambios de pose no acumulan esperas ni desplazan el aro.
      const poses = [];
      if (movimiento) for (const [i, inicio] of [[1,144], [2,392]]) {
        const hitos = E.hitosMarciales?.(a.id, pasos[i]) || [];
        for (const t of [0, ...hitos]) poses.push(setTimeout(() => pintar(i, t), inicio + t));
      }
      try { await sleep(850); }
      finally { poses.forEach(clearTimeout); tira.remove(); hud.classList.remove('px-tecnica'); }
    };
    // Ataques de contacto. La trayectoria termina al cerrar el aro incluso
    // cuando se pulsa antes. El segundo arañazo parte del primer apoyo.
    const entradaBestia = (a, kind, gx, gy) => {
      const ave = a.id === 'tengu', gato = a.id === 'neko';
      const salto = kind === 'leap', sigilo = kind === 'shadowstep';
      const alto = ave ? 30 : salto ? 39 : gato ? (sigilo ? 2 : 12) : kind === 'bite' ? 6 : 4;
      const ms = ave || salto ? 510 : sigilo ? 210 : gato ? 330 : 410;
      const x = a.x, y = a.y;
      a.busy = 1; a.anim = 'wind';
      return (elapsed, contact) => {
        const k = clamp(1 - (contact - elapsed) / ms, 0, 1);
        if (!k) return;
        const t = k * k * (3 - 2 * k);
        a.x = x + (gx - x) * t; a.y = y + (gy - y) * t;
        a.dy = movimiento ? -4 * alto * k * (1 - k) : 0;
        a.anim = k > .86 ? 'strike' : ave || salto ? 'wind' : 'run';
        a.paso = k < 1 ? Math.abs(a.x - x) / (gato ? 22 : 32) : null;
        if (sigilo && movimiento) {
          a.trail = [];
          for (let i = 3; i > 0; i--) if (t > i * .1 && k < .95) a.trail.push(a.x - (gx - x) * i * .1);
        }
      };
    };
    FX2.bestia = (e, k) => {
      if (!movimiento || k >= 1) return;
      const t = Math.min(1, k * 2.8), r = e.r;
      g.save(); g.translate(Math.round(e.x), Math.round(e.y));
      g.globalAlpha = Math.min(1, (1 - k) * 1.7);
      const punto = (x, y, c, s = 1) => {
        g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), s, s);
      };
      if (e.id === 'neko') {
        // Cortes de punta a punta, con el revés en dirección contraria.
        const n = e.tipo === 'claws' ? 5 : e.tipo === 'steal' ? 1 : 3;
        const color = e.tipo === 'steal' ? '#ffb448' : e.tipo === 'shadowstep' ? '#a892ff' : '#3eddeb';
        for (let i = 0; i < n; i++) {
          const offset = (i - (n - 1) / 2) * 5;
          for (let j = 0; j <= 48; j++) {
            const f = j / 48;
            if (f > k * 4 - i * .14 || f < k * 1.6 - .6) continue;
            const u = 2 * f - 1, x = u * r + offset, y = (e.h ? -1 : 1) * (u * r * .8 - 6 * (1 - u * u)) - offset * .3;
            punto(x, y, color, 2); punto(x, y, '#fff8df');
          }
        }
      } else if (e.id === 'tengu') {
        // Los aros de latón del shakujō resuenan a distinta distancia.
        for (let j = 0; j < 3; j++) {
          const f = k * 1.55 - j * .2;
          if (f <= 0 || f >= 1) continue;
          g.globalAlpha = 1 - f * f;
          circ(0, 0, Math.round(6 + r * f), j === 1 ? '#ff9743' : '#ffe995', j === 1 ? 2 : 1);
        }
        for (let j = 0; j < 6; j++) {
          const angle = j * Math.PI / 3 + k * .36, d = r * (.7 + k * .7);
          const x = Math.cos(angle) * d, y = Math.sin(angle) * d;
          for (let i = -4; i < 5; i++) punto(x + i, y - i * .6, '#483a76', Math.abs(i) < 3 ? 3 : 1);
          punto(x, y, '#fff2c3', 2);
        }
      } else if (e.id === 'komaa') {
        // Fragmentos de ámbar sobre la huella, sin grietas sobre la fila.
        const salto = e.tipo === 'leap';
        for (let i = 0; i < 9; i++) {
          const a = i * Math.PI / 8, d = r * (.35 + k * .9);
          const x = Math.cos(a) * d, y = 15 - Math.sin(a) * d * (salto ? 1.5 : 1) - 26 * k * (1 - k);
          punto(x, y, '#a05634', 4); punto(x, y, '#ffbd46', 3); punto(x, y, '#fffcd2', 2);
        }
        for (let j = -r; j <= r; j++) {
          const y = 15 - (1 - (j / r) ** 2) * 6;
          punto(j * t, y, '#ff9944', 2); punto(j * t, y, '#fff4b1');
        }
      } else {
        // Dos mandíbulas de luz se cierran. El embate barre hacia delante.
        for (const side of [-1, 1]) for (let j = -r; j <= r; j++) {
          const u = j / r, curve = 1 - u * u;
          const x = e.tipo === 'bite' ? j : 18 * k + curve * 10;
          const y = e.tipo === 'bite' ? side * (4 + curve * (15 - 11 * t)) : side * (j + r) * .5;
          punto(x, y, '#6868dc', 3); punto(x, y, '#b3f7ff', 2);
          if (e.tipo === 'bite' && Math.abs(j) < r * .8 && j % 7 === 0) {
            for (let i = 0; i < 5; i++) punto(x + i * .4, y - side * i, '#f7ffff', i < 3 ? 2 : 1);
          }
        }
      }
      g.restore();
    };
    const act = async (a, choice, blanco) => { curBtn = typeof choice === 'number' ? 'XYAB'[choice] : null; const foe = 1 - a.side; if (!alive(foe).length) return;
      if (!a.side && choice === 'combo') { const ext = K.rpgPx.COMBO && K.rpgPx.COMBO[comboKey()]; const C = COMBOS[comboKey()]; if (ext || C) { kizuna = 0; comboUsed = true; upd(); if (ext) { await ext(ctx, heroes.filter(u => u.hp > 0)); BIG.length = 0; beam = null; dark = 0; DRAW.length = 0; suelo.clear(); } else await C.run(); } return; }
      let pw, kind, p; if (a.side) { const sk = tecnica(a) || a.sk[Math.floor(Math.random() * a.sk.length)];
        if (a.boss) a.siguiente = (a.sk.indexOf(sk) + 1) % a.sk.length;
        pw = { n: sk[0], fx: sk[2], k: sk[2] === 'spore' ? 'r' : 'm', area: sk[2] === 'spore' ? 'row' : 'one' }; p = sk[1]; } else { pw = PW(a.id, a.slots[choice]); p = pw.p; }
      kind = pw.fx; curCat = !a.side && B ? B.catOf(pw.fx) : null; await presentar(a, pw);
      if (pw.k === 'summon') { a.ki = 0; a.ultOn = true; upd(); { const ext = K.rpgPx.ULT && K.rpgPx.ULT[pw.fx]; if (ext) { await ext(ctx, a, blanco ? { ...pw, objetivo: blanco } : pw); BIG.length = 0; beam = null; dark = 0; DRAW.length = 0; suelo.clear(); return; } const f = ULT[pw.fx]; if (f) await f(a, pw); } return; }
      const sumo = a.id === 'zumian' && !!a.spr.sonkyo;
      // Da un paso fuera de la fila para que se vea el apoyo de la otra pierna.
      const shiko = sumo && (kind === 'quake' || kind === 'stomp');
      const pasoSumo = async vuelta => {
        const desde = a.x, hasta = vuelta ? a.hx : Math.min(W / 2 - 5, a.x + (portrait ? 42 : 56));
        a.anim = 'run';
        await tween(.21, k => {
          a.x = desde + (hasta - desde) * k;
          a.paso = Math.abs(a.x - desde) / 28;
        });
        a.paso = null;
        a.anim = 'idle';
      };
      if (shiko) await pasoSumo(false);
      if (pw.k === 'buff') {
        if (sumo) {
          a.anim = 'sonkyo'; await sleep(150);
          if (kind === 'stomp') {
            a.anim = 'alza'; await sleep(110);
            a.anim = 'shiko'; await sleep(230);
            a.anim = 'alza'; await sleep(75);
          } else { a.anim = kind === 'wall' ? 'oshi' : 'cast'; await sleep(160); }
          a.anim = 'sonkyo';
        } else {
          a.anim = 'cast';
          await tween(.18, t => { a.dy = -3 * Math.sin(Math.PI * t); });
          a.dy = 0; a.anim = 'idle';
        }
        const [marca, tint, gesto] = apoyos[kind] || ['shield', KIC(a), 'muro'];
        FX.push({ k: 'selloApoyo', t: 0, d: .66, u: a, solo: kind === 'stomp', tint, gesto, img: icon(marca, tint) });
        if (gesto === 'suelo' || gesto === 'muro') {
          shake = .6; SX.hit(true); dust(a.x - 6, a.y, 1); dust(a.x + 6, a.y, -1);
        } else {
          const nota = gesto === 'ala' ? 588 : gesto === 'onda' ? 440 : 660;
          tone(nota, .24, 'triangle', .055); tone(nota * 1.5, .38, 'sine', .035);
        }
        if (kind === 'stomp') { a.guard = 2; call('¡Atácame a mí!', 'name'); } else { heroes.forEach(u => u.shield = 2); } a.ki = Math.min(KCOST, a.ki + KI.perf); upd(); await sleep(180); if (shiko) await pasoSumo(true); a.anim = 'idle'; await sleep(shiko ? 310 : 520); return; }
      // curas y poderes a distancia de los héroes nuevos (rpg-heroes-px.js): curan al aliado más herido / lanzan un proyectil sin correr
      if (!a.side && pw.k === 'heal') {
        const { dead, tg, frac } = destinoCura(pw);
        const vuelo = a.id === 'fenix', planta = a.id === 'kodama';
        a.anim = 'wind';
        await tween(.28, k => {
          if (k > .35) a.anim = 'cast';
          if (!movimiento) return;
          const impulso = Math.sin(k * Math.PI);
          if (vuelo) a.dy = -9 * impulso;
          else if (planta) a.dy = 2 * impulso;
          else if (a.id === 'ryu') { a.dx = 5 * impulso; a.dy = -4 * Math.sin(2 * Math.PI * k); }
          else a.dy = (k < .4 ? 3 : -4) * Math.sin(Math.PI * (k < .4 ? k / .4 : (k - .4) / .6));
        });
        a.dx = a.dy = 0;
        for (const t of tg) {
          if (dead) { reviveU(t, frac); sparks(t.x, t.y - 16, '#ffd27a', 20, 1.8); }
          else healU(t, frac);
          FX.push({ k: 'sanar', fx: kind, u: t, t: 0, d: dead ? .86 : .68 });
          if (tg.length > 1) await sleep(90);
        }
        a.ki = Math.min(KCOST, a.ki + KI.act);
        upd(); await sleep(dead ? 820 : 610); a.anim = 'idle'; return;
      }
      if (!a.side && pw.k === 'r' && !(sumo && kind === 'quake')) { const fr = front(foe), r0 = (fr[0] || alive(foe)[0]); let tg = [blanco || fr.sort((x, y) => x.hp - y.hp + rnd(-20, 20))[0]];
        if (pw.area === 'all') tg = alive(foe); else if (pw.area === 'row') tg = alive(foe).filter(u => u.row === r0.row); else if (pw.area === 'lane') tg = alive(foe).filter(u => u.col === tg[0].col);
        const t0 = tg[0]; const col = CLS(a.id).col; const el = EL_OF[kind]; a.anim = 'wind'; if (el) charge(el, a.x + 10, a.y - 28); await sleep(200); const tm = await timing(t0, 'atk'); a.anim = 'cast'; SX.slash();
        if (kind !== 'windblade' && el && rangedArc[kind] != null) {
          if (el === 'fire' || el === 'blue') noise(.35, .05, 600);
          const flight = el === 'steel' ? .32 : el === 'thunder' ? .34 : .44;
          // La llegada de cada trazo, no un temporizador independiente, dispara el golpe.
          await Promise.all(tg.map(async (t, i) => {
            const x1 = t.x, y1 = t.y - 16;
            await new Promise(done => FX.push({ k: 'ranged', kind, el, x0: a.x + 10, y0: a.y - 28,
              x1, y1, big: tm || pw.area === 'one', t: 0, d: flight + i * .07, done }));
            elBurst(x1, y1, el, tg.length > 1 ? 10 : 18, 2);
            hit(a, t, p, { tm, elemento: el });
          }));
          await sleep(370); a.anim = 'idle'; return;
        }
        if (el === 'thunder') { await sleep(120); for (const t of tg) { boltFx(t.x, t.y - 6); SX.hit(true); await sleep(60); } shake = Math.max(shake, .9); await sleep(160); }
        else if (el) { if (el === 'fire' || el === 'blue') noise(.35, .05, 600); await Promise.all(tg.map((t, i) => proj(el, a.x + 10, a.y - 28, t.x, t.y - 16, .38 + i * .06, { big: tm || pw.area === 'one', arc: el === 'steel' ? 3 : el === 'water' ? 16 : 10 }))); }
        else { for (const t of tg) FX.push({ k: kind === 'windblade' ? 'blade' : 'spore', dir: 1, x0: a.x + 10, y0: a.y - 28, x1: t.x, y1: t.y - 16, t: 0, d: .4, col, c2: '#ffffff' }); await sleep(400); }
        for (const t of tg) { hit(a, t, p, { tm }); if (!el) sparks(t.x, t.y - 16, col, 10, 1.4); await sleep(70); } await sleep(300); a.anim = 'idle'; return; }
      if (kind === 'spore') {
        const tg = alive(foe).filter(u => u.row === (front(foe)[0] || {}).row);
        const t0 = tg[0];
        a.anim = 'wind';
        const cloud = { k: 'spore', col: (ST(a.id) || {}).fcol, x0: a.x - 10, y0: a.y - 26, x1: t0.x, y1: t0.y - 16, t: 0, d: 1, guided: true };
        const bl = await timing(t0, 'def', (elapsed, contact) => {
          const k = clamp(1 - (contact - elapsed) / 550, 0, 1);
          if (k > 0 && !cloud.t) { SX.spore(); a.anim = 'strike'; FX.push(cloud); }
          cloud.t = k;
        });
        for (const t of tg) { hit(a, t, p, { bl: t === t0 && bl }); await sleep(80); } a.anim = 'idle'; await sleep(400); return; }
      if (kind === 'quake' || kind === 'windblade') { const tg = kind === 'quake' ? alive(foe) : alive(foe).filter(u => u.row === front(foe)[0].row); const t0 = tg[0];
        a.anim = sumo ? 'sonkyo' : 'wind'; await sleep(220);
        const tm = await timing(t0, 'atk', sumo ? (elapsed, contact) => {
          const left = contact - elapsed;
          a.anim = left > 560 ? 'sonkyo' : left > 410 ? 'alza' : left > 95 ? 'shiko' : 'alza';
        } : null);
        a.anim = sumo ? 'sonkyo' : 'strike';
        if (kind === 'quake') { shake = 1.2; noise(.4, .15, 100); ringFx(a.x, a.y, '#d8c0a0', 40, .5); for (const t of tg) { debris(t.x, t.y, 8); hit(a, t, p, { tm }); } }
        else { SX.slash(); FX.push({ k: 'blade', x0: a.x + 10, x1: t0.x + 30, y: t0.y - 18, dir: 1, t: 0, d: .3 }); await sleep(280); for (const t of tg) { hit(a, t, p, { tm }); await sleep(60); } }
        if (shiko && acento) acento.sumo = true;
        await sleep(300); if (shiko) await pasoSumo(true); a.anim = 'idle'; return; }
      // cuerpo a cuerpo
      let tg = [blanco || front(foe).sort((x, y) => x.hp - y.hp + rnd(-20, 20))[0]]; if (pw.area === 'lane') tg = alive(foe).filter(u => u.col === tg[0].col); if (a.side) { const tz = alive(foe).find(u => u.guard > 0); if (tz) tg = [tz]; }
      const t0 = tg[0]; const dir = a.side ? -1 : 1; camGoal = (t0.x - W / 2) * .3;
      a.sel = 0; const gx = t0.x - dir * META(t0).half, gyy = t0.y;
      const bestia = !a.side && ['neko', 'tengu', 'komaa', 'komaun'].includes(a.id);
      let travel;
      const iaido = !!a.spr.amaga && kind === 'iai' && a.id === 'kaito';
      if (sumo) {
        const x0 = a.x, y0 = a.y;
        a.busy = 1;
        a.anim = 'sonkyo';
        travel = (elapsed, contact) => {
          const k = clamp(1 - (contact - elapsed) / 430, 0, 1);
          if (!k) return;
          a.anim = k < .78 ? 'run' : 'tachiai';
          a.x = x0 + (gx - x0) * k;
          a.y = y0 + (gyy - y0) * k;
          a.paso = Math.abs(a.x - x0) / 28;
        };
      } else if (bestia) {
        travel = entradaBestia(a, kind, gx, gyy);
      } else if (iaido) {
        const x0 = a.x, y0 = a.y;
        a.busy = 1;
        a.anim = 'envaina';
        travel = (elapsed, contact) => {
          const left = contact - elapsed;
          if (left > 520) return;
          a.anim = 'amaga';
          if (left > 240) return;
          const t = clamp(1 - left / 240, 0, 1);
          a.x = Math.round(x0 + (gx - x0) * t);
          a.y = Math.round(y0 + (gyy - y0) * t);
          if (movimiento && left > 90) {
            a.fuga = { x0, y0, x1: gx, y1: gyy, t: 1 - (left - 90) / 150 };
          } else {
            a.fuga = null;
            if (movimiento) { a.x = gx; a.y = gyy; }
          }
        };
      } else if (kind === 'leap' || kind === 'iai') {
        const leap = kind === 'leap', duration = leap ? 400 : 160;
        const x0 = a.x, y0 = a.y;
        a.anim = 'wind'; a.busy = 1;
        travel = (elapsed, contact) => {
          const k = clamp(1 - (contact - elapsed) / duration, 0, 1);
          if (!k) return;
          a.anim = 'strike';
          a.x = x0 + (gx - x0) * k;
          a.y = y0 + (gyy - y0) * k;
          if (leap) {
            a.dy = -104 * k * (1 - k);
            if (k === 1) dust(gx, gyy, -dir);
          } else {
            // Muestrear la estela por distancia, sin depender de los FPS.
            if (!a.trail) a.trail = [];
            a.trail.length = 0;
            for (let j = 5; j > 0; j--) if (k > j * .08) a.trail.push(x0 + (gx - x0) * (k - j * .08));
          }
        };
      } else await runTo(a, gx, gyy, kind === 'charge' || kind === 'spear' ? 230 : 170);
      const cruz = kind === 'cross' && a.id === 'kaito' && !!a.spr.revés;
      const hits = kind === 'claw' || kind === 'cross' ? 2 : 1;
      for (let h = 0; h < hits; h++) {
        if (bestia && h) {
          a.anim = 'wind';
          travel = (elapsed, contact) => {
            const k = clamp(1 - (contact - elapsed) / 260, 0, 1);
            if (!movimiento) return;
            a.dx = -Math.sin(k * Math.PI) * 7;
            a.dy = -Math.sin(k * Math.PI) * 4;
            if (k === 1) a.dx = a.dy = 0;
          };
        }
        if (!travel) { a.anim = cruz && h ? 'guardiaBaja' : 'wind'; await sleep(h ? 90 : 150); }
        const precise = await timing(t0, a.side ? 'def' : 'atk', travel);
        const tm = !a.side && precise, bl = !!a.side && precise;
        a.anim = sumo ? (kind === 'grab' ? 'yotsu' : 'oshi') : iaido ? 'estoca' : cruz && h ? 'revés' : 'strike';
        if (sumo) { a.paso = null; noise(.13, .07, 190); } else SX.slash();
        const lanza = a.id === 'ino' && ['spear','charge','rush','spin','fang'].includes(kind);
        if (!bestia && !lanza && !bl && ['push', 'grab', 'bash', 'staff', 'claw', 'claws', 'stonepaw', 'bite'].includes(kind)) {
          FX.push({ k: 'aire', tipo: kind, x: t0.x, y: t0.y - 18, dir, t: 0, d: .31 });
        }
        if (bestia) {
          a.trail = null; a.paso = null; a.dy = 0;
          if (movimiento) a.dx = kind === 'bite' ? 5 : 2;
          FX.push({ k: 'bestia', tipo: kind, id: a.id, h, x: t0.x, y: t0.y - 18, r: clamp(META(t0).half, 14, 22), t: 0, d: .38 });
        } else if (lanza) {
          if (kind === 'charge' || kind === 'spear' || kind === 'fang') a.dx = dir * 6;
          FX.push({ k: 'choque', tipo: kind, x: Math.round(t0.x), y: Math.round(t0.y - 18), t: 0, d: .38 });
        } else if (cruz) {
          if (movimiento) a.dx = h ? 4 : 2;
        } else if (iaido && movimiento) FX.push({ k: 'iai', x: t0.x, y: t0.y - 20, dir, t: 0, d: .36 });
        else if (kind === 'charge' || kind === 'spear' || kind === 'push' || kind === 'fang') { a.dx = dir * 6; ringFx(t0.x, t0.y - 12, kind === 'push' ? '#8fc0ff' : '#ffb070', 18); } else if (!sumo && !bl) slashFx(t0.x - dir * 2, t0.y - 18, dir, a.side ? '#b080ff' : kind === 'iai' ? '#ffffff' : '#ffe9a0', tm);
        for (const t of tg) { hit(a, t, p * (h ? .8 : 1), { tm, bl: t === t0 && bl }); if (tg.length > 1) await sleep(90); }
        if ((sumo || bestia) && acento) acento.sumo = true; // Omitir el tajo genérico.
        if (cruz) FX.push({ k: "cruz", x: t0.x, y: t0.y - 18, r: clamp(META(t0).half, 14, 24), h, t: 0, d: h ? .4 : .31 });
        const chain = h + 1 < hits && t0.hp > 0;
        await sleep(chain ? 95 : tm || bl ? 165 : 125);
        a.anim = sumo ? 'sonkyo' : cruz ? (h ? 'estoca' : 'guardiaBaja') : 'follow'; a.trail = null;
        const avance = a.dx || 0;
        await tween(chain ? .13 : .24, k => { a.dx = avance * (1 - k) ** 3; });
        if (!tg.some(t => t.hp > 0)) break;
      }
      a.trail = null; a.anim = 'idle';
      if (a.hp > 0) await runTo(a, a.hx, a.hy, 170); a.busy = 0; camGoal = 0; await sleep(180); };

    // ---------------- botones de poderes con la forma del control
    const pad = hud.querySelector('.px-pad');
    // Sellos de apoyo. Cada técnica combina un motivo de la paleta de poderes,
    // una tinta y un movimiento. El dibujo se compone una vez, a escala nativa.
    const apoyos = {
      stance: ['stance', '#78e7ff', 'filo'], stomp: ['stomp', '#ffab51', 'suelo'],
      salt: ['shield', '#b7faff', 'cristal'], wall: ['wall', '#f28054', 'muro'],
      mud: ['mud', '#df995e', 'suelo'], pride: ['pride', '#ffd870', 'ala'],
      wings: ['wings', '#a695ff', 'ala'], cucumber: ['cucumber', '#86ed65', 'hoja'],
      dish: ['dish', '#52dbff', 'onda'], mirage: ['mirage', '#ca93ff', 'espejo'],
      leaf: ['leaf', '#ffc764', 'hoja'], sakura: ['sakura', '#ff95bf', 'hoja'],
      parasol: ['fan', '#fe6e8b', 'abanico'], step: ['music', '#e5a5ff', 'onda'],
      smoke: ['smoke', '#aa9ad8', 'espejo'], drum: ['drum', '#ffce53', 'onda'],
      fury: ['bolt', '#fff482', 'rayo'], turtle: ['turtle', '#63efbc', 'muro'],
      scales: ['scales', '#68cbff', 'cristal'], seed: ['seed', '#9def69', 'hoja'],
      bell: ['bell', '#ffda62', 'onda'], roar: ['roar', '#ff983e', 'rayo'],
      guard: ['gate', '#ffc051', 'muro'], shield: ['shield', '#a0ceff', 'muro'],
      stoneskin: ['stoneskin', '#beaed0', 'suelo'], watch: ['watch', '#9beaff', 'filo'],
      inner: ['inner', '#ff783d', 'ala']
    };
    const selloApoyo = (e, k) => {
      const { u, tint, gesto } = e;
      const abre = ease(Math.min(1, k * 3.5)), luz = Math.sin(Math.PI * k);
      const alfa = Math.min(1, k * 9, (1 - k) * 4);
      const x = Math.round(clamp(u.x, 27, W - 27));
      // Sobre el conjunto, incluso si lanza el héroe de la fila inferior.
      let techo = u.y - META(u).head;
      for (const h of heroes) if (h.hp > 0) techo = Math.min(techo, h.y - META(h).head);
      const y = Math.round(techo - 12 - 8 * abre - 2 * luz);
      const marfil = '#fff9d4';
      g.save();
      // La elipse se dibuja solo a los pies. La onda alcanza a los aliados
      // según la distancia y no atraviesa sus caras.
      for (const h of heroes) {
        if (h.hp <= 0 || (e.solo && h !== u)) continue;
        const t = clamp((k - (h === u ? 0 : .12 + Math.abs(u.col - h.col) * .055)) * 1.36, 0, 1);
        if (!t || t === 1) continue;
        const w = Math.max(1, Math.round(((META(h).shw || 10) + 8) * ease(t)));
        g.globalAlpha = alfa * Math.sin(t * Math.PI);
        for (let j = -w; j <= w; j++) {
          const py = Math.round(h.y + 2 + 4 * Math.sqrt(1 - j * j / (w * w)));
          dot(h.x + j, py + 1, 2, tint);
          dot(h.x + j, py, 1, marfil);
        }
        for (let i = 0; i < 6; i++) {
          const d = i % 2 ? 1 : -1, r = i >> 1;
          const px = Math.round(h.x + d * (w + r * 2));
          const alt = Math.round((10 + 5 * r) * t);
          g.fillStyle = r === 1 ? marfil : tint;
          g.fillRect(px, h.y - alt, 1, 2 + r);
        }
      }
      // Dos mitades de un emblema. Se abren con la postura y se apagan
      // hacia las puntas. No se escala ni se gira la malla del personaje.
      g.translate(x, y);
      for (let d = -1; d <= 1; d += 2) {
        g.save(); g.scale(d, 1);
        for (let i = 0; i < 5; i++) {
          const a = Math.max(0, abre - .055 * i);
          const px = Math.round(9 + (4 + 3 * i) * a);
          let py = 0, alto = 3, ancho = 2;
          switch (gesto) {
            case 'ala': py = -i * 3 + Math.round((1 - luz) * i * 4); alto = 10 - i; break;
            case 'muro': py = -6 + i; alto = 14 - 2 * i; break;
            case 'suelo': py = 5 - Math.round(Math.sin(k * Math.PI) * (i % 2 ? 7 : 4)); ancho = 3; break;
            case 'onda': py = -2 - i; alto = 5 + i * 2; ancho = 1; break;
            case 'rayo': py = (i % 2 ? 2 : -3) - i; alto = 6; break;
            case 'hoja': py = Math.round(6 * Math.cos(i + k * 6) - 4 * k); break;
            case 'cristal': py = -2 - i; alto = i % 2 ? 4 : 9; break;
            case 'abanico': py = -9 + i * 2; alto = 6; break;
            case 'espejo': py = -4 + Math.round(4 * Math.sin(i + 7 * k)); alto = 8; break;
            default: py = 3 - i * 2; ancho = 4; alto = 2;
          }
          g.globalAlpha = alfa * (.91 - i * .09);
          g.fillStyle = tint; g.fillRect(px, py, ancho, alto);
          g.fillStyle = marfil; g.fillRect(px, py, ancho, 1);
          if (gesto === 'hoja' || gesto === 'ala') g.fillRect(px + 1, py - 1, 2, 1);
          if (gesto === 'onda') g.fillRect(px - 1, py + alto, 1, 1);
        }
        g.restore();
      }
      g.globalAlpha = alfa;
      // Aro de laca con filete dorado, reflejo que recorre el borde.
      for (let j = -13; j <= 13; j++) {
        const w = Math.round(Math.sqrt(169 - j * j));
        g.fillStyle = j < -7 ? marfil : tint; g.fillRect(-w, j, w * 2 + 1, 1);
        if (w > 4 && Math.abs(j) < 13) {
          g.fillStyle = j < 0 ? '#342559' : '#201a3a';
          g.fillRect(1 - w, j, w * 2 - 1, 1);
        }
      }
      g.drawImage(e.img, -10, -10);
      const ang = k * 5 - 3.1, xx = Math.round(13 * Math.cos(ang)), yy = Math.round(13 * Math.sin(ang));
      g.fillStyle = marfil; g.fillRect(xx - 2, yy, 5, 1); g.fillRect(xx, yy - 3, 1, 7);
      g.restore();
    };
    FX2.selloApoyo = selloApoyo;
    const selector = document.createElement('div');
    selector.className = 'px-selector';
    selector.innerHTML = ['Héroe', 'Objetivo'].map(t =>
      '<button type="button"><canvas aria-hidden="true"></canvas><span><small>' + t +
      ' <em></em></small><b></b><span class="px-reserva"><span></span></span><strong></strong></span><i></i></button>').join('');
    // Una estampa por selección. Usar el encuadre real del monstruo, incluso
    // cuando ocupa más de una celda o comparte nombre con otro de la fila.
    const retratoTactico = (el, u, lista) => {
      const cv = el.querySelector('canvas');
      const foto = u.side ? u.spr.idle[0].cv : party.querySelector(`.px-pc[data-i="${U.indexOf(u)}"] canvas`);
      const m = META(u);
      const lado = Math.ceil(Math.max(m.half * 2, m.head) + 4);
      cv.width = u.side ? lado : foto.width;
      cv.height = u.side ? lado : foto.height;
      const ctx = cv.getContext('2d');
      if (u.side) {
        ctx.translate(lado, 0); ctx.scale(-1, 1);
        ctx.drawImage(foto, Math.round(lado / 2 - m.gx), Math.round((lado + m.head) / 2 - m.gy));
      } else ctx.drawImage(foto, 0, 0);
      const varios = lista.length > 1;
      el.disabled = !varios;
      el.querySelector('em').textContent = varios ? (lista.indexOf(u) + 1) + '/' + lista.length : '';
      el.querySelector('b').textContent = u.n;
      el.querySelector('strong').textContent = u.hp + ' / ' + u.max;
      el.style.setProperty('--vida', (100 * u.hp / u.max) + '%');
      el.setAttribute('aria-label', (u.side ? 'Objetivo ' : 'Héroe ') + u.n + ', ' + u.hp + ' de ' +
        u.max + ' de vida' + (varios ? '. Cambiar con ' + (u.side ? 'arriba o abajo' : 'izquierda o derecha') : ''));
    };
    selector.hidden = true;
    selector.setAttribute('aria-live', 'polite');
    hud.appendChild(selector);
    const [cambio, mira] = selector.children;
    cambio.onclick = () => navegar?.(1, 0);
    mira.onclick = () => navegar?.(0, 1);
    const party = hud.querySelector('.px-party');
    // Guía de consulta. Leer no ejecuta act(), descubre sellos ni avanza el turno.
    const ayuda = document.createElement('button');
    ayuda.className = 'px-guia-btn';
    ayuda.type = 'button';
    ayuda.setAttribute('aria-haspopup', 'dialog');
    ayuda.innerHTML = '<kbd>i</kbd>Poderes';
    pad.appendChild(ayuda);
    const guia = document.createElement('div');
    guia.hidden = true;
    guia.className = 'px-guia';
    guia.innerHTML = '<section role="dialog" aria-modal="true" aria-label="Guía de poderes">' +
      '<header><canvas></canvas><div><small></small><strong></strong></div><button type="button">Volver</button></header>' +
      '<div class="px-fichas"></div><footer></footer></section>';
    hud.appendChild(guia);
    const fichas = guia.querySelector('.px-fichas'), volver = guia.querySelector('button');
    const cerrarGuia = () => {
      if (guia.hidden || K.rpgPausa?.pausada) return;
      guia.hidden = true;
      pad.inert = party.inert = selector.inert = false;
      ayuda.focus({ preventScroll: true });
      SX.sel();
    };
    volver.onclick = cerrarGuia;
    guia.onclick = e => { if (e.target === guia) cerrarGuia(); };
    ayuda.onclick = () => consultar?.();
    const gatillo = id => /057e|nintendo|switch|joy[ -]?con|pro controller/i.test(id) ? 'ZL'
      : /045e|xbox|xinput/i.test(id) ? 'LT' : 'L2';
    const atajo = id => {
      const texto = id ? gatillo(id) : 'i';
      if (texto === ayuda.dataset.tecla) return;
      ayuda.dataset.tecla = texto;
      ayuda.querySelector('kbd').textContent = texto;
      ayuda.setAttribute('aria-label', 'Consultar poderes sin usar el turno. ' + texto);
    };
    const pct = n => (Math.round(1000 * n) / 10 + ' %').replace('.', ',');
    // Refleja los blancos de act y targetsOf. Un golpe cuerpo a cuerpo solo
    // alcanza a otro rival si atraviesa una columna.
    const zona = (pw, varios) => {
      if (pw.k === 'm' && pw.area !== 'lane') return 'one';
      if (pw.k === 'summon' && pw.area === 'lane' && !varios) return 'row';
      return pw.area;
    };
    const selloConocido = (t, pw) => {
      if (!t || !B || pw.k === 'buff' || pw.k === 'heal' || K.rpgCine?.efecto?.(pw.fx).equipo) return '';
      const cat = B.catOf(pw.fx), s = B.SEAL[t.id];
      if (!s || !(SAVE.seen[t.id] || []).includes(cat)) return '';
      if (s.w.includes(cat)) return 'Débil';
      return !t.named && s.s.includes(cat) ? 'Duro' : '';
    };
    const explicar = (a, pw, t, sello, varios) => {
      const { k, fx, p } = pw;
      if (k === 'buff') return fx === 'stomp'
        ? 'Durante 2 turnos, ' + a.n + ' atrae los golpes directos y recibe un 40 % menos de daño.'
        : 'Todo tu equipo recibe un 30 % menos de daño durante 2 turnos. Útil contra ataques en grupo.';
      if (k === 'heal') {
        const { tg, dead, frac } = destinoCura(pw);
        if (dead) return 'Revive a ' + dead.n + ' con el ' + pct(frac) + ' de su vida.';
        if (pw.area === 'all') return 'Recupera un ' + pct(frac) + ' de la vida de cada aliado en pie.';
        if (fx === 'revive') return 'Revive a un caído. Como nadie ha caído, cura un ' + pct(frac) + ' de vida a ' + tg[0].n + '.';
        if (tg[0].hp === tg[0].max) return 'Cura un ' + pct(frac) + ' al aliado más herido. Todos tienen la vida completa.';
        return 'Cura un ' + pct(frac) + ' de vida al aliado más herido. Ahora es ' + tg[0].n + '.';
      }
      const ult = k === 'summon';
      const { equipo, continuo, cielo } = ult && K.rpgCine?.efecto?.(fx, a.lv) || {};
      if (equipo) {
        if (equipo.guard) return 'Los golpes no hacen daño a tu equipo durante ' + equipo.guard + ' turnos.';
        return 'Cura un ' + pct(equipo.heal) + ' de vida a tu equipo.' +
          (equipo.rev ? ' Revive a los caídos con el ' + pct(equipo.rev) + ' de vida.' : '') +
          (equipo.dot ? ' Recupera otro ' + pct(equipo.dot) + ' por turno durante 3 turnos.' : '') +
          (equipo.buff ? ' Sube su ataque un ' + pct(equipo.buff - 1) + ' durante 3 turnos.' : '') +
          (equipo.dmg ? ' También golpea a todos los rivales.' : '');
      }
      const area = zona(pw, varios);
      const contra = { all: 'todos los rivales', row: 'la primera fila', lane: 'la columna del objetivo', one: t?.n || 'un rival' }[area];
      const veces = fx === 'claw' || fx === 'cross' ? 2 : fx === 'giantstomp' || cielo ? 3 : 1;
      const golpe = (veces === 1 ? 'Golpea a ' : 'Da ' + veces + ' golpes a ') + contra + '. ';
      if (continuo) return golpe + 'Pierden un ' + pct(continuo) + ' de vida por turno durante 3 turnos.';
      if (fx === 'box') return golpe + 'Baja su ataque y defensa un 30 % durante 3 turnos.';
      if (!t) return golpe;
      if (t.immune) return golpe + t.n + ' es inmune en este turno.';
      let m = factor(a, t, p, {}, ult);
      if (sello === 'Débil') m *= 1.5;
      if (sello === 'Duro') m *= .5;
      if (t.named && B?.catOf(fx)) m *= 1.2;
      const base = fraccion => dano(a, t, m * fraccion, 1);
      const total = veces === 2 ? base(1) + base(.8) : fx === 'giantstomp' ? base(.6) + 2 * base(.2)
        : cielo ? 3 * base(1 / 3) : base(1);
      const ventaja = sello ? (sello === 'Débil' ? ' Es débil a este ataque (+50 %).' : ' Resiste este ataque (−50 %).') : '';
      return golpe + 'Unos ' + total + ' puntos de daño' + (area === 'one' ? '' : ' a ' + t.n) + '.' + ventaja;
    };
    const mostrarGuia = (a, t, varios, combo) => {
      if (!guia.hidden || !pick || tipOn || closed || K.rpgPausa?.pausada) return;
      const cv = guia.querySelector('canvas'), foto = cambio.querySelector('canvas');
      cv.width = foto.width; cv.height = foto.height;
      cv.getContext('2d').drawImage(foto, 0, 0);
      guia.querySelector('small').textContent = 'Poderes  ·  ' + Math.floor(a.ki) + '/' + KCOST + ' Ki';
      guia.querySelector('strong').textContent = a.n;
      guia.querySelector('footer').textContent = 'Consultar no usa tu turno.' +
        (combo ? ' Cada aliado en pie golpea a todos con su elemento. Usa Kizuna una vez por batalla.' : ' Acertar el aro de ataque aumenta el daño un 50 %.');
      fichas.replaceChildren();
      pad.querySelectorAll('.px-pb').forEach((b, i) => {
        if (a.slots[i] == null) return;
        const pw = PW(a.id, a.slots[i]), ult = pw.k === 'summon';
        const f = document.createElement('article');
        f.classList.toggle('maximo', ult);
        f.innerHTML = '<div><canvas width="20" height="20"></canvas><b></b></div><div><h3><span></span><small></small></h3><p></p></div>';
        f.querySelector('canvas').getContext('2d').drawImage(b.querySelector('canvas'), 0, 0);
        f.querySelector('b').textContent = b.querySelector('em').textContent;
        f.querySelector('span').textContent = pw.n;
        f.querySelector('small').textContent = ult
          ? KCOST + ' Ki' + (a.ki < KCOST ? ' · faltan ' + Math.ceil(KCOST - a.ki) : '')
          : '+' + (pw.k === 'buff' ? KI.perf : KI.act) + ' Ki' + (['m', 'r'].includes(pw.k) ? ' / +' + KI.perf + ' con aro' : '');
        const grado = ult && B?.maestria?.(a.lv);
        const guarda = ult && K.rpgCine?.efecto?.(pw.fx)?.equipo?.guard;
        const mejora = !grado || guarda ? '' : ' Grado ' + grado.grado +
          (grado.extra ? ' (+' + grado.extra + ' % incluido)' : '') +
          (grado.siguiente ? ' · Mejora en el nivel ' + grado.siguiente : ' · Máximo') + '.';
        f.querySelector('p').textContent = explicar(a, pw, t, b.dataset.sello, varios) + mejora;
        fichas.appendChild(f);
      });
      guia.hidden = false;
      fichas.scrollTop = 0;
      volver.focus({ preventScroll: true });
      pad.inert = party.inert = selector.inert = true;
      SX.sel();
    };

    party.onclick = e => {
      const el = e.target.closest('.px-pc.disponible');
      if (el) navegar?.(0, 0, U[+el.dataset.i]);
    };
    // Intercambiar solo las plazas de dos aliados pendientes en esta ronda.
    // Al recorrer retratos no se modifica la cola real ni se consumen estados.
    const pendientes = (order, i) => heroes.filter(h => h.hp > 0 && !h.stun && order.indexOf(h) >= i);
    const showPad = async (order, i, opciones) => {
      await tipFlush(); await tip('pad');
      if (opciones.some(h => h.ki >= KCOST && h.slots.some(x => PW(h.id, x).k === 'summon'))) await tip('ki');
      if (kizuna >= 100 && !comboUsed) await tip('combo');
      return showPad0(order, i, opciones);
    };
    const showPad0 = (order, indice, opciones) => new Promise(res => {
      const inicial = order[indice];
      let a = inicial;
      const blancos = auto ? [] : front(1).sort((u, v) => u.col - v.col);
      const kz = kizuna >= 100 && !comboUsed && (COMBOS[comboKey()] || (K.rpgPx.COMBO && K.rpgPx.COMBO[comboKey()]));
      const alcance = { one: 'Uno', row: 'Fila', lane: 'Columna', all: 'Todos', self: 'Propio' };
      const tipo = { m: 'Golpe', r: 'Ataque', heal: 'Cura', buff: 'Apoyo', summon: 'Máximo' };
      const intercambiar = lista => {
        const j = lista.indexOf(a);
        lista[j] = inicial;
        lista[indice] = a;
        return lista;
      };
      // Sólo revelar lo descubierto del enemigo que señala la cruceta.
      // El distintivo nunca promete que otros miembros de una fila reaccionen igual.
      const consultarSello = () => {
        const t = objetivo || (blancos.length === 1 ? blancos[0] : null);
        pad.querySelectorAll('.px-pb').forEach((b, i) => {
          delete b.dataset.sello;
          if (!t || !B || !a.slots[i]) return;
          const sello = selloConocido(t, PW(a.id, a.slots[i]));
          if (sello) b.dataset.sello = sello;
        });
      };
      const pintar = () => {
        if (!auto) retratoTactico(cambio, a, opciones);
        pad.querySelectorAll('.px-pb').forEach((b, i) => { b.classList.toggle('off', a.slots[i] == null); if (a.slots[i] == null) return; const pw = PW(a.id, a.slots[i]); const ult = pw.k === 'summon'; const ok = !ult || a.ki >= KCOST; b.classList.toggle('ult', ult); b.classList.toggle('lock', !ok); b.style.setProperty('--c', CLS(a.id).col); b.style.setProperty('--ki', (ult ? Math.min(100, a.ki) : 100) + '%');
          const c = b.querySelector('canvas'), cx = c.getContext('2d'); cx.clearRect(0, 0, 20, 20); cx.drawImage(icon(pw.fx, ult ? '#f0c04a' : CLS(a.id).col), 0, 0);
          b.querySelector('.px-name').textContent = pw.n;
          const cat = B && ['m','r'].includes(pw.k) && B.CATS?.[B.catOf(pw.fx)];
          const apoyo = ult && K.rpgCine?.efecto?.(pw.fx).equipo;
          const area = zona(pw, blancos.length > 1);
          let texto = [cat ? cat[1] : tipo[pw.k], alcance[area]].filter(Boolean).join(' · ');
          if (pw.k === 'buff') texto = pw.fx === 'stomp' ? 'Atrae · −40 %' : 'Equipo · −30 %';
          if (pw.k === 'heal') texto = pw.fx === 'revive' ? 'Revive o cura' : pw.area === 'all' ? 'Cura al equipo' : 'Cura a uno';
          if (apoyo) texto = apoyo.guard ? 'Inmunidad' : apoyo.rev ? 'Cura y revive' : apoyo.dmg ? 'Cura y golpea' : 'Cura al equipo';
          b.querySelector('small').textContent = ok ? texto : 'Ki ' + Math.floor(a.ki) + '/' + KCOST;
          b.setAttribute('aria-disabled', String(!ok));
        });
        consultarSello();
        pad.querySelector('.px-combo').classList.toggle('on', !!kz); pad.classList.add('on'); SX.sel();
      };
      const apuntar = u => {
        objetivo = u;
        retratoTactico(mira, u, blancos);
      };
      const mover = (lista, actual, delta) => lista[(lista.indexOf(actual) + delta + lista.length) % lista.length];
      if (!auto) {
        consultar = () => mostrarGuia(a, objetivo, blancos.length > 1, kz);
        ayuda.hidden = false;
        selector.hidden = false;
        mira.hidden = !blancos.length;
        if (blancos.length) apuntar(blancos.reduce((x, y) => x.hp <= y.hp ? x : y));
        party.querySelectorAll('.px-pc').forEach(el => {
          const h = U[+el.dataset.i];
          el.classList.toggle('disponible', opciones.length > 1 && opciones.includes(h));
          if (h.hp > 0 && !opciones.includes(h)) {
            el.classList.add('espera');
            el.querySelector('small').textContent = h.stun ? 'Aturdido' : 'Ya actuó';
          }
        });
        navegar = (dx, dy, elegido) => {
          if (!guia.hidden || tipOn || closed || K.rpgPausa?.pausada) return;
          if (dy || elegido?.side) {
            if (elegido && !blancos.includes(elegido)) { call('Primero la fila delantera', 'miss'); return; }
            if (blancos.length < 2 || elegido === objetivo) return;
            apuntar(elegido || mover(blancos, objetivo, dy)); consultarSello(); SX.sel();
          } else if (dx || elegido) {
            if (elegido && !opciones.includes(elegido)) { call(elegido.stun ? 'Aturdido' : 'Ya actuó', 'miss'); return; }
            const h = elegido || mover(opciones, a, dx);
            if (a === h) return;
            a.sel = 0; a = h; a.sel = 1;
            showTurn(a, intercambiar(order.slice()));
            pintar();
          }
        };
      }
      if (auto) ayuda.hidden = true;
      pintar();
      const done = v => {
        if (tipOn || !guia.hidden || pick !== done) return;
        if (v === 'combo') { if (!kz) return; }
        else {
          if (a.slots[v] == null) return;
          if (PW(a.id, a.slots[v]).k === 'summon' && a.ki < KCOST) {
            tone(180, .1, 'square', .03); call('Falta Ki', 'miss'); return;
          }
        }
        intercambiar(order);
        pick = navegar = consultar = null;
        pad.classList.remove('on'); selector.hidden = true;
        party.querySelectorAll('.disponible, .espera').forEach(el => {
          el.classList.remove('disponible', 'espera');
          el.querySelector('small').textContent = CLS(U[+el.dataset.i].id).n;
        });
        SX.sel();
        res({ v, blanco: blancos.length > 1 ? objetivo : null });
        objetivo = null;
      };
      pick = done;
      pad.querySelectorAll('[data-s]').forEach(b => b.onclick = () => done(b.dataset.s === 'combo' ? 'combo' : +b.dataset.s));
      if (auto) setTimeout(() => { const ui = a.slots.findIndex(x => PW(a.id, x).k === 'summon'), nn = a.slots.map((x, i) => i).filter(i => i !== ui); if (ui >= 0 && a.ki >= KCOST && (opts.show || Math.random() < .7)) return done(ui); if (kz && Math.random() < .8) return done('combo'); done(nn[Math.floor(Math.random() * nn.length)]); }, 900); });

    // ---------------- entrada de las sombras (pedido de Mario: como cuando aparece un enemigo al azar)
    const sting = () => { [392, 466, 554, 659, 784, 988, 1175].forEach((f, i) => setTimeout(() => tone(f, .07, 'square', .045), i * 42)); setTimeout(() => { tone(98, .5, 'sawtooth', .07, .5); noise(.35, .12, 600); }, 330); setTimeout(() => { tone(147, .18, 'square', .05); setTimeout(() => tone(139, .35, 'square', .05), 170); }, 620); };
    const reto = async (foes, names) => {
      const turno = turnoVoz++, u = heroes[turno % heroes.length];
      const vuelta = Math.floor(turno / heroes.length);
      const grupo = heroes.length > 1 && foes.length > 1;
      const pista = u.id === 'kaito' && !(vuelta % 2) && avisos[foes[0].id];
      const frase = pista || voces[u.id]?.[vuelta % 2 ? 2 : grupo ? 1 : 0];
      if (!frase) return banner('¡A pelear!', names.join(' · '));
      const caja = document.createElement('div');
      caja.className = 'px-reto';
      caja.style.setProperty('--tinta', KIC(u));
      const foto = portraitOf(u.id), texto = document.createElement('div');
      const quien = document.createElement('b'), linea = document.createElement('strong'), rivales = document.createElement('small');
      quien.textContent = u.n;
      linea.textContent = frase;
      rivales.textContent = names.join('  ·  ');
      texto.append(quien, linea, rivales);
      caja.append(foto, texto);
      // Las fichas vuelven antes del primer turno. El diálogo nunca intercepta
      // el mando ni ocupa el centro, donde acaban de llegar los enemigos.
      hud.classList.add('px-dialogando');
      hud.appendChild(caja);
      try { await sleep(2050); }
      finally { caja.remove(); hud.classList.remove('px-dialogando'); }
    };
    const encounter = async () => {
      if (opts.noEncounter) return;
      const foes = U.filter(u => u.side), bo = foes.find(f => f.boss);
      const cine = E.modoCine() !== 'ninguna';
      // La formación se oculta antes del primer cuadro. Cada carrera acaba
      // con el reloj de pausa y utiliza el destino corregido tras un giro.
      if (cine && movimiento) {
        for (const f of foes) {
          f.busy = 1;
          f.x = W + (META(f).w || FW);
        }
        sting();
        apertura = 1;
        hud.style.opacity = '0';
        await tween(.36, t => {
          apertura = 1-t*t*(3-2*t);
          hud.style.opacity = String(clamp((t-.5)*2,0,1));
        });
        hud.style.opacity = '';
        if (closed) return;
        await Promise.all(foes.map(async (f,i) => {
          if (i) await sleep(i*130);
          if (closed) return;
          f.x = W + (META(f).w || FW);
          f.y = f.hy;
          const tiempo = f.boss ? .64 : .46;
          await runTo(f,f.hx,f.hy,(f.x-f.hx)/tiempo);
          f.busy = 0;
        }));
      } else {
        cv.style.opacity = hud.style.opacity = '0';
        await tween(.145, t => { cv.style.opacity = hud.style.opacity = String(t); });
        cv.style.opacity = hud.style.opacity = '';
      }
      if (closed) return;
      const names = [...new Set(foes.map(f => f.n))];
      if (!bo && !auto && heroes.length && cine) return reto(foes,names);
      if (bo || cine) await banner(bo ? '¡' + bo.n + '!' : foes.length === 1 ? '¡Aparece ' + foes[0].n + '!' : '¡Aparecen sombras!',bo ? 'Jefe' : names.join(' · '));
    };
    // pasos de historia dentro de la pelea (opts.story.events: {round, steps, join}); los que se muestran aquí no se repiten al final
    const storyRound = async (round) => { for (const ev of SEV) { if (ev.round !== round || ev._shown) continue; ev._shown = 1;
      if (ev.steps && opts.story.play && !auto) { root.style.visibility = 'hidden'; try { await opts.story.play(ev.steps); } catch (e) { console.warn(e); } root.style.visibility = ''; }
      if (ev.join && STAT[ev.join] && SLOTS[ev.join] && !heroes.some(h => h.id === ev.join) && heroes.length < 3) { const col = [1, 0, 2].find(c => !heroes.some(h => h.col === c)); mk(ev.join, 0, 0, col, heroLv(ev.join)); const u = U[U.length - 1]; heroes.push(u); place(); u.busy = 1; u.x = u.hx - W * .5;
        const pe = document.createElement('div'); pe.className = 'px-pc'; pe.dataset.i = U.indexOf(u); pe.innerHTML = `<canvas></canvas><div><b>${u.n}<small>${CLS(u.id).n}</small></b><span class="px-hpb"><i></i></span><span class="px-kib"><i></i></span><em></em></div>`; hud.querySelector('.px-party').appendChild(pe); const pc = portraitOf(u.id), c = pe.querySelector('canvas'); c.width = pc.width; c.height = pc.height; c.getContext('2d').drawImage(pc, 0, 0);
        await runTo(u, u.hx, u.hy, 260); u.busy = 0; u.anim = 'win'; SX.win(); sparks(u.x, u.y - 20, '#ffe9a8', 26, 2); upd(); await banner('¡' + u.n + ' se une!', 'Ahora pelean juntos'); u.anim = 'idle'; }
      registrar(round);
    } };
    // Entre acciones completas, nunca entre los impactos de un combo. El punto
    // guardado ya apunta al siguiente actor, incluso al retomar el interludio.
    const interludio = async (round, order, i) => {
      for (const [n, ev] of SEV.entries()) {
        if (!ev.at || ev._shown || ev._fallo || jefeHistoria.hp > jefeHistoria.max * ev.at || !opts.story.play) continue;
        const pasos = !jefeHistoria.hp && ev.remate ? ev.remate : ev.steps;
        let respuesta;
        root.style.visibility = 'hidden';
        try { respuesta = await opts.story.play(pasos, n); }
        catch (e) { ev._fallo = true; console.warn('Interludio de historia', e); continue; }
        finally { root.style.visibility = ''; }
        if (closed) return;
        ev._shown = true;
        const efecto = jefeHistoria.hp && ev.efectos?.[respuesta];
        if (efecto === 'aturdir') jefeHistoria.stun = 1;
        if (efecto === 'escudo') for (const u of alive(0)) u.shield = Math.max(u.shield || 0, 2);
        registrar(round, order, i);
        if (efecto) {
          upd();
          if (efecto === 'escudo') for (const u of alive(0)) ringFx(u.x, u.y - 12, '#8aebff', 20);
          await banner(efecto === 'aturdir' ? '¡Mugon pierde su turno!' : '¡Escudo de tinta!', efecto === 'escudo' ? 'El equipo recibe un 30 % menos de daño' : '');
        }
      }
    };
    const iniciarTurno = async u => {
      u.kiDone = 0; u.ultOn = false;
      await tickU(u);
      if (u.hp <= 0) return;
      if (u.guard) u.guard--;
      if (u.shield) u.shield--;
      if (!u.side) estadoEquipo(party.querySelector(`.px-pc[data-i="${U.indexOf(u)}"]`), u);
    };
    // ---------------- bucle
    (async () => {
      let round = (retomada?.ronda || 1) - 1;
      let inicio = retomada?.ronda ? retomada : null;
      if (!inicio) {
        registrar(0);
        await encounter();
        if (closed) return;
        const boss = U.find(u => u.boss), BH = K.rpgPx.BOSS;
        if (boss && BH?.onIntro) {
          try { await BH.onIntro(ctx, boss); } catch (e) { console.warn(e); }
          BIG.length = 0; DRAW.length = 0; suelo.clear(); dark = 0;
        }
        if (ren) await banner('Los cuatro recuerdos', 'Ki al máximo · Ren golpea un 25 % más suave');
        else if (E.modoCine() !== 'ninguna') { call('¡A pelear!', 'big'); await sleep(900); }
      } else registrar(inicio.ronda, inicio.orden, inicio.indice);
      while (!closed && alive(0).length && alive(1).length && round < 40) {
        round++;
        if (!inicio?.orden.length && SEV.length) {
          registrar(round);
          await storyRound(round);
          if (closed) return;
        }
        const order = inicio?.orden.length ? inicio.orden : U.filter(u => u.hp > 0).sort((a,b) => b.spd - a.spd);
        const primero = inicio?.indice || 0;
        inicio = null;
        for (let i = primero; i < order.length; i++) {
          let a = order[i];
          if (a.hp <= 0 || !alive(0).length || !alive(1).length) continue;
          // Antes de tickU: el daño, la curación y la duración de los estados
          // se descuentan una sola vez aunque se vuelva a cargar este turno.
          registrar(round, order, i);
          if (jefeHistoria) { await interludio(round, order, i); if (closed) return; }
          const opciones = a.side || a.stun || auto ? [a] : pendientes(order, i);
          if (opciones.length === 1) await iniciarTurno(a);
          if (a.hp <= 0) continue;
          showTurn(a, order); a.sel = 1;
          if (a.stun) { a.stun = 0; a.sel = 0; call(a.n + ' está aturdido', 'miss'); await sleep(700); continue; }
          let ch = null, blanco;
          if (!a.side) {
            ({ v: ch, blanco } = await showPad(order, i, opciones));
            if (closed) return;
            a = order[i];
            if (opciones.length > 1) { registrar(round, order, i); await iniciarTurno(a); }
          } else await sleep(a.boss ? 590 : 440);
          a.sel = 0;
          if (a.hp <= 0) continue;
          if (a.boss) { a.turns = (a.turns || 0) + 1; const sp = K.rpgPx.BOSS && K.rpgPx.BOSS.special && K.rpgPx.BOSS.special[a.id]; if (sp && a.turns % cicloJefe === 0) { try { await sp(ctx, a); } catch (e) { console.warn(e); } BIG.length = 0; DRAW.length = 0; suelo.clear(); dark = 0; upd(); continue; } }
          await act(a, ch, blanco);
          if (closed) return;
        }
        if (!alive(0).length || !alive(1).length || round === 40) {
          registrar(round,order,order.length);
          if (jefeHistoria && alive(0).length) await interludio(round,order,order.length);
        }
      }
      if (closed) return;
      turn.remove(); hud.querySelectorAll(".acting").forEach(e => e.classList.remove("acting"));
      const win = alive(0).length > 0;
      if (win) {
        await sleep(360);
        if (closed) return;
        const inicioFiesta = performance.now();
        const festejo = movimiento && E.modoCine() !== 'ninguna';
        heroes.filter(u => u.hp > 0).forEach((u,i) => {
          if (festejo) u.festejo = inicioFiesta + i*64;
          else u.anim = 'win';
        });
        SX.win();
        if (B) await sleep(650); else await banner('¡Victoria!', '');
        if (closed) return;
        await results();
        if (closed) return;
      } else await banner('Retirada', '');
      if (opts.selfClose && !closed) {
        // Conservar los premios hasta el fundido evita un cuadro de HUD
        // vacío entre «Seguir» y la reapertura del mapa.
        await tween(movimiento ? .26 : .145, k => {
          cv.style.opacity = hud.style.opacity = String(1-k*k*(3-2*k));
        });
        if (!closed) K.rpgPx._close();
      }
      resolveBattle({ win });
    })();
    K.rpgPx._dbg = {
      puntoGuardado: () => !closed && punto ? JSON.parse(punto) : null,
      resetPad: () => prevPad.clear(),
      get ring() { return ring; }, get last() { return lastOut; }, ctx,
      slash: (x, y, d, c, b) => slashFx(x, y, d, c, b)
    };
    K.rpgPx._close = () => { closed = true; root.remove(); removeEventListener('resize', fit); removeEventListener('keydown', key); };
  });
  // la llama el mapa (rpg-mapa.js): {place, foes:['hongo','jagu',...]} → promesa {win}; quita su propia capa al terminar
  K.rpgPx.ULT = K.rpgPx.ULT || {}; K.rpgPx.COMBO = K.rpgPx.COMBO || {}; K.rpgPx.BOSS = K.rpgPx.BOSS || { special: {} };
  const battle = (o = {}) => demo(Object.assign({}, o, { selfClose: true }));
  K.rpgPx.demo = demo; K.rpgPx.battle = battle; K.rpgPx.icon = icon;
  // ganchos para otros hilos: STAT/SLOTS de héroes y malos nuevos (los fondos van en K.rpgPx.SCENES, hilo de malos y fondos)
  K.rpgPx.STAT = STAT; K.rpgPx.SLOTS = SLOTS;
})();
