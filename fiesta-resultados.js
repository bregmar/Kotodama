// fiesta-resultados.js — pantalla de «Resultados» después de cada minijuego de grupo de la Fiesta (todos los minijuegos, todos los mapas).
// Pedido de Mario (2026-12-19): «se ven poco premium, con emoji. Pon un círculo con los personajes en zoom 3D sobre la parte superior,
// con números más estilizados de los puestos y los puntos, sin ese cuadrado ni emojis, algo premium estilo Nintendo».
// Cada jugador es un medallón redondo (aro de oro, plata, bronce o acero) con el busto de su personaje que sale por arriba del círculo,
// el puesto en números grandes con contorno (SVG, se ve igual en iPad e iPhone), su nombre en una cinta de su color y los puntos con
// una moneda dibujada que suben contando. Aparecen del último al primero; el primero lleva rayos de luz, corona y destellos.
// G.FZ_RES.show({ rows:[{name,c,color,rank,pts}], skip, dbl }) → overlay (.ar-ov) con botón #ok «Seguir». La hoja está en fiesta-resultados.css.
// localStorage.kFzRes = '0' la apaga (vuelve la lista de antes).
(() => {
const G = K.games = K.games || {};
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tone = (...a) => { try { G.FZK?.tone(...a); } catch (e) { } };
// miniRound y teamRound ya tocan la fanfarria. Solo un acento corto por puesto.
const accent = rank => tone([784, 523, 392, 330][rank] || 330, 0, rank ? .11 : .19, 'sine', rank ? .036 : .052);
const img = (c) => G._fzImg ? G._fzImg(c) : '';
const cut = (c) => c && c.pj ? G.FZK.pjCut(c.pj) : null;
// colores del número: oro, plata, bronce, acero
const MED = [['#fff6c8', '#ffd23a', '#c27a0a'], ['#ffffff', '#cfd8e6', '#7d8aa0'], ['#ffe2c4', '#e39a5a', '#8e4a1c'], ['#e9e4f2', '#a49cb8', '#5c5472']];
let uid = 0;
const num = (n, k) => { const id = 'fzrg' + (++uid), m = MED[Math.min(3, k)];
  return `<svg class="fzr-num" viewBox="0 0 120 96" aria-label="${n}.º puesto"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".05" stop-color="${m[0]}"/><stop offset=".55" stop-color="${m[1]}"/><stop offset="1" stop-color="${m[2]}"/></linearGradient></defs>
    <g font-family="'Baloo 2',system-ui,sans-serif" font-weight="800" font-style="italic" transform="skewX(-8)">
      <text x="58" y="80" text-anchor="end" font-size="96" fill="none" stroke="#1a1030" stroke-width="16" stroke-linejoin="round">${n}</text>
      <text x="58" y="80" text-anchor="end" font-size="96" fill="url(#${id})" stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${n}</text>
      <text x="62" y="46" font-size="34" fill="none" stroke="#1a1030" stroke-width="10" stroke-linejoin="round">º</text>
      <text x="62" y="46" font-size="34" fill="url(#${id})" stroke="#fff" stroke-width="5" stroke-linejoin="round" paint-order="stroke">º</text>
    </g></svg>`; };
const corona = () => { const id = "fzrcw"+ ++uid; return `<svg class="fzr-crown" viewBox="0 0 64 40"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c8"/><stop offset=".5" stop-color="#ffcf33"/><stop offset="1" stop-color="#c07a0a"/></linearGradient></defs><path d="M6 34 L3 10 L18 22 L32 4 L46 22 L61 10 L58 34 Z" fill="url(#${id})" stroke="#5a3200" stroke-width="2.5" stroke-linejoin="round"/><rect x="6" y="31" width="52" height="6" rx="2" fill="url(#${id})" stroke="#5a3200" stroke-width="2.5"/><circle cx="32" cy="22" r="4" fill="#ff3d5a" stroke="#5a3200" stroke-width="1.5"/><circle cx="17" cy="27" r="2.6" fill="#3dbcff" stroke="#5a3200" stroke-width="1.2"/><circle cx="47" cy="27" r="2.6" fill="#3dbcff" stroke="#5a3200" stroke-width="1.2"/></svg>`; };
const SPARK = `<svg viewBox="0 0 20 20"><path d="M10 0 C11 7 13 9 20 10 C13 11 11 13 10 20 C9 13 7 11 0 10 C7 9 9 7 10 0Z" fill="#fff8d0"/></svg>`;
const off = () => { try { return localStorage.kFzRes === '0'; } catch (e) { return false; } };
// Faroles de papel, bengalas y lomas vistas desde el escenario del festival.
// Las piezas de los dos extremos se reutilizan, sin luces ni geometrías 3D.
const escenario = () => {
  const id = 'plaza' + ++uid;
  const destellos = Array.from({ length:30 }, (_,j) => {
    const x = (j*713)%1200, y = 26+(j*229)%472;
    return `<circle cx="${x}" cy="${y}" r="${1+j%3}" opacity="${.23+(j%4)*.13}"/>`;
  }).join('');
  const petalos = Array.from({ length:18 }, (_,j) =>
    `<path transform="rotate(${j*20})" d="M0 17Q-3 34 0 ${j%2 ? 64 : 47}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`).join('');
  return `<div aria-hidden="true" class="fzr-plaza">
    <svg class="fzr-telones" viewBox="0 0 1200 800" preserveAspectRatio="none">
      <defs>
        <linearGradient id="${id}m" x2="0" y2="1">
          <stop stop-color="#714785"/><stop offset=".6" stop-color="#30214f"/><stop offset="1" stop-color="#151334"/>
        </linearGradient>
        <pattern id="${id}mar" width="56" height="26" patternUnits="userSpaceOnUse">
          <path d="M-28 26a28 28 0 0 1 56 0a28 28 0 0 1 56 0M-20 26a20 20 0 0 1 40 0M36 26a20 20 0 0 1 40 0M-12 26a12 12 0 0 1 24 0M44 26a12 12 0 0 1 24 0" fill="none" stroke="#9181cb" stroke-width="2"/>
        </pattern>
      </defs>
      <g fill="#ffe49e">${destellos}</g>
      <path d="M0 454Q48 406 118 445T276 498Q321 482 342 454T390 458Q478 497 554 448T692 442Q804 544 937 463T1100 426L1200 367V800H0Z" fill="url(#${id}m)" opacity=".46"/>
      <path d="M0 515Q96 459 186 520T484 514Q666 465 906 521T1200 478V800H0Z" fill="#171432" opacity=".69"/>
      <path d="M0 632Q390 789 1200 649V800H0Z" fill="#100e2e"/>
      <path d="M0 632Q390 789 1200 649V800H0Z" fill="url(#${id}mar)" opacity=".11"/>
      <path d="M0 632Q390 789 1200 649M0 642Q390 799 1200 659" stroke="#cf9059" stroke-width="2" opacity=".38" fill="none"/>
    </svg>
    <svg class="fzr-cordel" viewBox="0 0 1200 240" preserveAspectRatio="xMidYMin meet">
      <defs>
        <radialGradient id="${id}papel">
          <stop stop-color="#fff5b0"/><stop offset=".46" stop-color="#ffb45e"/><stop offset="1" stop-color="#d13351"/>
        </radialGradient>
        <radialGradient id="${id}aura">
          <stop stop-color="#ff8140" stop-opacity=".55"/><stop offset="1" stop-color="#ff7637" stop-opacity="0"/>
        </radialGradient>
        <g id="${id}l">
          <circle r="92" fill="url(#${id}aura)"/>
          <path d="M0-123V-30M0 35V51" fill="none" stroke="#dd9d64" stroke-width="3"/>
          <rect x="-17" y="-40" width="34" height="80" rx="4" fill="#1d1536" stroke="#ffc269"/>
          <rect x="-26" y="-34" width="52" height="68" rx="19" fill="url(#${id}papel)"/>
          <path d="M-22-26Q0-22 22-26M-25-17Q0-12 25-17M-26-7Q0-3 26-7M-26 4Q0 8 26 4M-26 15Q0 19 26 15M-22 26Q0 30 22 26" fill="none" stroke="#d53b46" stroke-width="2" opacity=".55"/>
          <path fill="#fff5be" d="M0-17Q1-2 14 0Q1 2 0 17Q-1 2-14 0Q-1-2 0-17"/>
          <path fill="#ee4c50" d="M-3 50H3L6 68H-6Z"/>
        </g>
        <g id="${id}b">${petalos}</g>
        <g id="${id}r">
          <use href="#${id}l" transform="translate(54 101) rotate(6)"/>
          <use href="#${id}l" transform="translate(121 53) rotate(-4) scale(.72)"/>
          <use href="#${id}l" transform="translate(178 13) rotate(-7) scale(.56)"/>
          <g transform="translate(228 141)"><use class="fzr-hanabi" href="#${id}b" stroke="#ffca63"/></g>
          <g transform="translate(118 183) scale(.55)"><use class="fzr-hanabi" href="#${id}b" stroke="#ff85b1"/></g>
        </g>
      </defs>
      <use href="#${id}r"/><use href="#${id}r" transform="translate(1200) scale(-1,1)"/>
    </svg>
  </div>`;
};

// Motivos dibujados en unidades de retrato. El tono comparte el interruptor de efectos.
const firmas = {
  hakuryu: ['llama','#ff8441',392], inoshishi: ['vapor','#fff5df',294],
  neko: ['huella','#ffc1da',880], samurai: ['corte','#fff1af',659],
  kitsune: ['llama','#85efff',784], kappa: ['burbuja','#77eaff',523],
  abuelo: ['hoja','#ffb961',392], fenix: ['pluma','#ff8d38',988],
  geisha: ['sakura','#ff9dca',932], grulla: ['papel','#fff8ef',698],
  kodama: ['hoja','#b9ff72',740], komaa: ['llama','#ffb439',440],
  komaun: ['llama','#b8a6ff',494], mono: ['fruta','#ff7751',587],
  raijin: ['rayo','#ffe750',330], ryu: ['ola','#53e5ed',554],
  shafu: ['rueda','#f9c581',370], tengu: ['pluma','#aca4ff',466],
  yukata: ['sakura','#86d9ff',830], zumian: ['onda','#fff2cb',262],
  tanuki: ['hoja','#f3da59',622], monje: ['onda','#a7f8fb',349],
  buda: ['loto','#ffdc51',1046]
};
const trazos = {
  corte:'M-12 8 Q-4 -4 12 -9 Q-1 0 -12 8',
  llama:'M0 9 Q-11 6 -4 -5 L-3 0 Q2 -4 1 -11 Q14 4 0 9',
  hoja:'M-7 8 Q-10 -6 8 -9 Q9 9 -7 8 M-7 8 L4 -5',
  pluma:'M-6 9 Q-9 -7 8 -10 L6 -2 L2 0 L5 1 Q3 6 -6 9 M-8 11 L3 -4',
  papel:'M-11 -6 L0 -1 L11 -8 L5 5 L-3 7 Z M0 -1 L-3 7',
  rayo:'M1 -11 L-8 2 H-1 L-4 11 L8 -3 H2 L6 -11Z',
  ola:'M-12 6 Q-1 -15 9 -5 Q3 -5 5 0 Q7 5 12 2 Q8 10 -12 6',
  fruta:'M0 -5 C-13 -10 -8 11 0 8 C8 11 13 -10 0 -5 M0 -5 Q1 -11 6 -9Z'
};
const dibujos = {};
const firma = (ctx, lado, p, id) => {
  const [tipo, color] = firmas[id];
  ctx.save();
  ctx.scale(lado / 240, lado / 240);
  for (let j = 0; j < 6; j++) {
    const t = (p - .052 * j) / .74;
    if (t <= 0 || t >= 1) continue;
    ctx.save();
    const k = Math.sin(Math.PI * t), dir = j % 2 ? -1 : 1;
    ctx.translate(120 + dir * (61 + 18 * k + 6 * Math.sin(j)), 148 - 95 * t - (j % 3) * 10);
    ctx.scale(k, k);
    ctx.rotate(dir * (.32 - .7 * t));
    ctx.fillStyle = color;
    ctx.strokeStyle = '#fffbe4';
    ctx.lineWidth = 1.25;
    ctx.shadowColor = color; ctx.shadowBlur = 4;
    const oval = (x,y,w,h,fill=true) => {
      ctx.beginPath(); ctx.ellipse(x,y,w,h,0,0,Math.PI*2);
      if (fill) ctx.fill();
      ctx.stroke();
    };
    if (trazos[tipo]) {
      const path = dibujos[tipo] || (dibujos[tipo] = new Path2D(trazos[tipo]));
      ctx.fill(path); ctx.stroke(path);
    } else if (tipo === 'huella') {
      oval(0,3,6,4);
      for (let i=-1;i<=1;i++) oval(i*6,-6+i*i*2,2,2.6);
    } else if (tipo === 'vapor') {
      ctx.globalAlpha = .75 * (1 - t);
      oval(-5,2,5,5); oval(4,2,6,5); oval(0,-3,6,6);
    } else if (tipo === 'burbuja') {
      ctx.fillStyle = color + '66'; oval(0,0,8,8);
      ctx.fillStyle = '#fff'; oval(-3,-3,1.4,1.4);
    } else if (tipo === 'onda' || tipo === 'rueda') {
      ctx.strokeStyle = color; ctx.lineWidth = 2;
      oval(0,0,10,tipo === 'onda' ? 4 : 10,false); oval(0,0,4,3,false);
    } else {
      for (let i=0;i<5;i++) {
        ctx.save(); ctx.rotate((i-2)*(tipo === 'loto' ? .62 : Math.PI*.4));
        oval(0,-5,3,5); ctx.restore();
      }
      ctx.fillStyle = '#fff6aa'; oval(0,0,2,2);
    }
    ctx.restore();
  }
  ctx.restore();
};
// Efectos originales sobre el retrato, sin texturas ni emisores en el tablero.
const aliento = (ctx, lado, p, boca, hocico) => {
  ctx.save();
  ctx.scale(lado, lado);
  if (boca) {
    ctx.translate((1 + boca.x) / 2 + .032, (1 - boca.y) / 2 + .012);
    const k = Math.sin(Math.PI * p);
    ctx.globalAlpha = Math.min(1, k * 3);
    ctx.rotate(-.19 + .065 * Math.sin(16 * p));
    // Chispas del soplido. El extremo de cada lengua cambia de altura
    // sin desplazar el origen, que viaja con el hocico.
    const llama = .026*Math.sin(24*p);
    for (let j=0; j<6; j++) {
      const t = (p*1.5+j/6)%1;
      ctx.globalAlpha = Math.sin(Math.PI*t)*k;
      ctx.fillStyle = j%2 ? '#ffb743' : '#fff8b3';
      ctx.beginPath();
      ctx.arc(-.12-.16*t, .02*Math.sin(35*t)-.08*t*t-.012*j, .008*(1-.4*t), 0, Math.PI*2);
      ctx.fill();
    }
    ctx.globalAlpha = Math.min(1,k*3);
    ctx.scale(k, k);
    for (const [s, color] of [[1, '#ff6534'], [.76, '#ffc234'], [.43, '#fffbd2']]) {
      ctx.save();
      ctx.scale(s, s);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-.048, .002, -.1, -.10, -.176, -.048-llama);
      ctx.lineTo(-.13, -.026);
      ctx.quadraticCurveTo(-.186, -.041, -.244, llama);
      ctx.quadraticCurveTo(-.215, llama, -.18, .025);
      ctx.lineTo(-.2, .039-llama*.55);
      ctx.bezierCurveTo(-.13, .022, -.12, .081, -.06, .031);
      ctx.fill();
      ctx.restore();
    }
  } else {
    for (const dir of [-1, 1]) for (let i = 0; i < 5; i++) {
      const t = (p - .06 * i) / .76;
      if (t <= 0 || t >= 1) continue;
      ctx.fillStyle = '#fff8ed';
      ctx.globalAlpha = .78 * (1 - t);
      ctx.beginPath();
      ctx.arc((1+hocico.x)/2 + dir * (.034 + .18 * t), (1-hocico.y)/2 + .068 * Math.sin(4 * t) - t * t * .11, .014 + .055 * t, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
};
// Cada toma deja libre la parte alta de la silueta. Las medidas son
// proporciones de la altura del peón, independientes del tamaño del tablero.
// Distancia relativa, altura adicional del centro y giro al posar.
const planos = {
  kodama: [.91, -.009, .115], tanuki: [1.01, -.026, -.14],
  ryu: [1.03, -.018, .098], kitsune: [1.008, -.012, -.092],
  neko: [.986, -.009, .104], kappa: [.97, -.012, -.12],
  geisha: [.95, -.026, .09], zumian: [.99, -.02, -.14],
  komaa: [.957, -.018, .12], komaun: [.957, -.018, -.12],
  fenix: [1.02, -.005, .08], grulla: [.98, -.014, -.08],
  inoshishi: [.98, -.013, .08], raijin: [1, -.018, -.09],
  samurai: [1.005, -.014, .085], tengu: [1, -.01, -.11],
  monje: [1, -.01, .075], buda: [1, -.01, -.075]
};
const neutro = [1, 0, 0];
// Una óptica más larga mantiene la proporción entre los puños y el rostro.
const focal = 24;
const retroceso = Math.tan(31 * Math.PI / 360) / Math.tan(focal * Math.PI / 360);
// Three registra callbacks en los materiales de las fichas del tablero.
// Un renderer nuevo en cada ronda dejaba esos callbacks vivos hasta salir.
// Conservar una sola superficie de retrato durante la partida, incluida su escena.
const estudio = (st, TH, lado) => {
  if (!st || st.dead) return null;
  let vista = st.podio;
  if (vista && vista.r.getContext().isContextLost()) return null;
  if (!vista) {
    let r;
    try {
      r = new TH.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
      r.setClearColor(0, 0);
      const escena = new TH.Scene(), cam = new TH.PerspectiveCamera(focal, 1, .01, 200);
      // El contraluz pertenece al estudio, nunca entra en la escena del tablero.
      const sol = new TH.DirectionalLight(0xffefd7, 1.93);
      const borde = new TH.DirectionalLight(0xffdf9f, 1.48);
      escena.add(sol, borde, new TH.HemisphereLight(0xfffbf4, 0xdecfff, 1.72));
      vista = st.podio = { r, escena, cam, sol, borde };
    } catch (_) {
      r?.dispose();
      r?.forceContextLoss?.();
      return null;
    }
  }
  if (vista.r.domElement.width !== lado) vista.r.setSize(lado, lado, false);
  return vista;
};
// Retratos de los jugadores del tablero. Una sola superficie pequeña para los
// cuatro puestos. No se vuelve a descargar, clonar ni reparentar el esqueleto.
const retratos = (panel, rows, delay, inicio, equipos, motivo) => {
  const TH = window.THREE, partida = G._fz && G._fz();
  if (!TH || !partida || !partida.pl) return;
  const usados = new Set(), cuadros = panel.querySelectorAll('.fzr-pop');
  const lista = [];
  rows.forEach(({ c, rank, name }, i) => {
    const p = partida.pl.find(j => !usados.has(j) && j.c === c && j.name === name);
    if (!p || !p.obj || !p.obj.visible) return;
    usados.add(p);
    const modelo = p.obj, u = modelo.userData, caja = cuadros[i];
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const gesto = rank === 0 ? 'gana' : rank === 1 && !equipos ? 'saluda' : 'animo';
    // Los empates comparten la pose de orgullo. Los equipos se abren en espejo.
    // Una remontada y una racha cambian la mano, sin consumir azar de partida.
    const variante = motivo === 'empate' ? 2 : motivo === 'equipo' ? i%2 :
      motivo === 'revancha' ? 1 : motivo === 'racha' ? (partida.round || 0)%2 : 0;
    lista.push({ modelo, u, caja, canvas, ctx, gesto, variante, espera: delay(rank), mirada: u.gaze, postura: u.hold });
  });
  if (!lista.length) return;
  // Medir sin la escala de entrada. Muestreo extra limitado a cuatro
  // lienzos 2D y una sola superficie WebGL compartida, incluso en Retina.
  const ancho = Math.max(...lista.map(f => f.caja.offsetWidth));
  const lado = Math.min(352, Math.max(192, Math.ceil(ancho * Math.min(2, window.devicePixelRatio || 1))));
  const volumen = 1 / Math.sqrt(Math.max(1, lista.filter(f => f.gesto === 'gana').length));
  const vista = estudio(partida.st, TH, lado);
  if (!vista) return;
  const { r, escena, cam, sol, borde } = vista;
  const boca = new TH.Vector3(), hocico = new TH.Vector3();
  const centro = new TH.Vector3(), frente = new TH.Vector3();
  const curva = x => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
  const limpiar = () => {
    lista.forEach(f => { if (f.activo && !f.fin) { f.u.gaze = f.mirada; if (f.u.flyer) f.u.hold = f.postura; } });
    // El último cuadro ya está copiado. Soltar las listas sin destruir la superficie.
    if (!partida.st.dead) r.renderLists.dispose();
  };
  let ultimo = -100;
  const pintar = ahora => {
    if (!panel.isConnected || G._fz() !== partida || partida.st.dead || r.getContext().isContextLost()) { limpiar(); return; }
    if (ahora - ultimo < 32) { requestAnimationFrame(pintar); return; }
    ultimo = ahora;
    let seguir = false;
    try {
      for (const f of lista) {
        const t = (ahora - inicio - f.espera) / 1000;
        if (t < 0) { seguir = true; continue; }
        if (f.fin) continue;
        const { u, modelo, gesto, caja, canvas, ctx } = f;
        const gana = gesto === 'gana', saluda = gesto === 'saluda';
        if (!f.activo) {
          f.activo = true;
          canvas.width = canvas.height = lado;
          // Punto central del hocico de Inoshishi en su GLB actual.
          // Si cambia la malla, usar una posición aproximada en el retrato.
          if (gana && u.pj === 'inoshishi') modelo.traverse(o => {
            if (o.isSkinnedMesh && !o.userData.cara && o.geometry.attributes.position.count === 12100) {
              f.piel = o;
              f.nariz = 9641;
            }
          });
          // Hakuryū orbita y sale del círculo al celebrar. Usa su vuelo frontal.
          if (u.flyer) {
            u.hold = true;
            u.act?.(gana ? 'fist' : saluda ? 'wave' : 'bow', 1.48);
          }
          else if (u.act) {
            // Neko despeja la mano de su cola al celebrar por la izquierda.
            const triunfo = (gana && u.festejo?.(f.variante)) || (u.pj === 'neko' ? 'triunfoL' : 'triunfoR');
            f.sentido = triunfo === 'triunfoL' ? 1 : -1;
            if (gana) u.act(u.has && u.has(triunfo) ? triunfo : u.has && u.has('fist') ? 'fist' : 'cheer', 1.6);
            else if (saluda && u.has && u.has('wave')) u.act('wave', 1.1);
            else if (!saluda && u.has?.('bow') && ['samurai','monje','geisha'].includes(u.pj)) u.act('bow', 1.12);
          }
          if (u.mood) u.mood(gana ? 'win' : saluda ? 'smile' : 'sad', gana ? 1.86 : saluda ? 1.5 : .76);
        }
        // Anticipación, impulso a los 590 ms y reposo. El encuadre
        // acompaña al brazo hasta que pasa el acento del clip de 1,6 s.
        const prep = curva(t/.21)*(1-curva((t-.21)/.26));
        const entrada = curva((t-.14)/.46), vuelve = curva((t-.8)/.78);
        const saludo = Math.sin(Math.PI*curva(t/1.15));
        const arco = entrada-vuelve;
        if (!gana && !saluda && !f.animo && t >= .82) {
          f.animo = true;
          u.mood?.('smile',.9);
        }
        // Asentir después del saludo y recuperar la mirada tras el disgusto.
        // Solo se anima la intención de la mirada a través del rig de cada peón.
        const responde = Math.sin(Math.PI * curva((t - .83) / .65));
        u.gaze = gana ? -.17*prep + .38*saludo - .12*responde :
          saluda ? -.38*saludo + .17*responde : -.74*arco + .32*responde;
        const [ajuste, alza, perfil] = planos[u.pj] || neutro;
        const h = (u.h || 1.4) * modelo.scale.y;
        modelo.getWorldPosition(centro);
        centro.y += h * (u.flyer ? .92 - (gana ? .1 : saluda ? -.04 : -.13) * saludo : gana ? .65 + .043 * saludo : saluda ? .62 : .62 - .026 * arco);
        frente.set(0, 0, 1).transformDirection(modelo.matrixWorld);
        if (u.flyer && u.retrato) {
          u.retrato(centro, frente, boca);
          // La toma sigue a la cabeza. La llama tiene sitio a
          // la izquierda y la cresta queda justo por debajo de la corona.
          centro.y += h * (-.132 - (gana ? .014 : saluda ? -.012 : -.036) * saludo);
        }
        if (!u.flyer) centro.y += h * (alza - .012 * responde);
        // Al alzar el puño se baja el punto de vista y se abre el plano.
        // Después se acerca al rostro por la misma curva, sin cambiar la focal.
        const acento = gana ? (motivo==='revancha' ? 1.2 : f.variante===2 ? .54 : 1) : 0;
        const barrido = (f.sentido || 1)*acento*(.086*prep-.105*arco);
        const giro = barrido + perfil * (.55 + .45 * vuelve) + (f.sentido || 1)*(.16*(1-entrada)-.036*arco);
        const angulo = Math.atan2(frente.x, frente.z) + (u.flyer ? .465+.074*arco : giro);
        if (gana && !u.flyer) {
          const margen = h * .045 * (f.sentido || 1) * arco;
          centro.x += Math.cos(angulo) * margen;
          centro.z -= Math.sin(angulo) * margen;
        }
        const distancia = h * retroceso * ajuste * (.055*prep + (u.flyer ? 2.12-.37*entrada-.075*vuelve :
          gana ? 2.38-.19*entrada-.16*vuelve+.11*arco*acento :
          saluda ? 2.47-.18*entrada-.22*vuelve : 2.44-.13*entrada-.20*vuelve));
        cam.position.set(centro.x + Math.sin(angulo) * distancia, centro.y + h * (.1 + (u.flyer ? 0 : acento*(.08*prep-.21*arco))) + (u.flyer ? frente.y * distancia : 0), centro.z + Math.cos(angulo) * distancia);
        cam.lookAt(centro);
        sol.position.set(Math.sin(angulo - .69), 1.05, Math.cos(angulo - .69));
        borde.position.set(Math.sin(angulo + 2.29), .64, Math.cos(angulo + 2.29));
        borde.intensity = 1.18 + (gana ? .85 * arco : .22 * saludo);
        escena.children.push(modelo);
        try {
          if (G.FZ_LOOK?.retrato) G.FZ_LOOK.retrato(() => r.render(escena, cam));
          else r.render(escena, cam);
        } finally { escena.children.pop(); }
        ctx.clearRect(0, 0, lado, lado);
        ctx.drawImage(r.domElement, 0, 0);
        if (gana && !u.flyer && u.pj !== 'inoshishi' && firmas[u.pj] && t >= .32 && t < 1.24) {
          if (!f.sono) {
            f.sono = true;
            tone(firmas[u.pj][2], 0, .18, 'sine', .028*volumen, firmas[u.pj][2] * 1.5);
          }
          firma(ctx, lado, (t - .32) / .92, u.pj);
        }
        if (gana && (u.flyer || u.pj === 'inoshishi') && t >= .32 && t < 1.24) {
          if (!f.sono) {
            f.sono = true;
            try {
              if (K.sfx && K.sfx.on && K.noise) {
                K.noise(0, u.flyer ? .32 : .13, .042*volumen, u.flyer ? 1450 : 680);
                if (!u.flyer) K.noise(.17, .12, .032*volumen, 540);
              }
            } catch (e) { /* audio opcional */ }
          }
          if (u.flyer) boca.project(cam);
          else if (f.piel) {
            f.piel.getVertexPosition(f.nariz,hocico);
            hocico.applyMatrix4(f.piel.matrixWorld).project(cam);
          } else hocico.set(-.06,-.15,0);
          aliento(ctx, lado, (t - .32) / .92, u.flyer ? boca : null, hocico);
        }
        if (!canvas.parentNode) {
          caja.appendChild(canvas);
          if (u.flyer) caja.classList.add('fzr-alado');
          caja.classList.add('fzr-vivo');
        }
        f.fin = t >= (gana ? 1.78 : 1.58);
        if (f.fin) { u.gaze = f.mirada; if (u.flyer) u.hold = f.postura; }
        else seguir = true;
      }
    } catch (e) {
      lista.forEach(f => f.caja.classList.remove('fzr-vivo'));
      limpiar(); return;
    }
    if (seguir) requestAnimationFrame(pintar);
    else limpiar();
  };
  requestAnimationFrame(pintar);
};

// Solo durante esta Fiesta. El color identifica el puesto del mando incluso
// si dos personas usan el mismo nombre o cambian de personaje.
const podios = new WeakMap();
const historia = (rows, skip, equipo, empate) => {
  const partida = G._fz && G._fz();
  const previo = partida && podios.get(partida);
  if (partida) podios.delete(partida);
  if (skip) return null;
  if (empate) return { sonido: 'empate', titulo: '¡EMPATE!', sello: '同点', voces: ['¡Juntos!', '¡Qué final!', '¡A la par!', '¡Bien!'] };
  if (equipo && rows.filter(r => r.rank === 0).length === 1) return null;
  if (equipo) return { sonido: 'equipo', titulo: '¡EN EQUIPO!', sello: '仲間', voces: ['¡Lo hicimos!', '¡Juntos!', '¡Equipo!'] };
  if (!partida) return null;
  const oro = rows.find(r => r.rank === 0);
  if (!oro || !oro.color) return null;
  const plata = rows.filter(r => r.rank === 1);
  const segundo = plata.length === 1 ? plata[0].color : null;
  const racha = previo && previo.oro === oro.color ? previo.racha + 1 : 1;
  podios.set(partida, { oro: oro.color, segundo, racha });
  if (racha > 1) return { sonido: 'racha', titulo: '¡' + racha + ' SEGUIDAS!', sello: '連勝', voces: ['¡Sigo!'], rival: '¡Te alcanzo!' };
  if (previo && segundo && previo.oro === segundo && previo.segundo === oro.color) {
    return { sonido: 'revancha', titulo: '¡REVANCHA!', sello: '逆転', voces: ['¡Esta sí!'], rival: '¡Buen juego!' };
  }
  return null;
};
// Dos ramas de arroz para enmarcar el premio. El disco oculta la raíz y el
// retrato siempre se dibuja por encima. Ninguna pieza invade el rostro.
function espigas() {
  const id='fzEspiga'+ ++uid;
  const rama=`<path d="M75 132Q6 119 12 41" fill="none" stroke="#743911" stroke-width="4"/>
    <path d="M75 131Q6 119 12 41" fill="none" stroke="#ffe897" stroke-width="2"/>
    ${[0,1,2,3,4].map((n)=>{
      const x=[12,13,16,22,32][n], y=48+n*15;
      return `<g transform="translate(${x} ${y}) rotate(${-n*11})">
        <path d="M0 0Q-16 -5 -12 -23Q1 -14 0 0M1 -4Q15 -11 9 -26Q-1 -18 1 -4" fill="url(#${id})" stroke="#854519" stroke-width=".76"/>
        <path d="M-1 -2L-10 -19M2 -7L9 -23" stroke="#fff4bc" stroke-width=".9"/>
      </g>`;
    }).join('')}
    <path fill="url(#${id})" d="M12 30Q5 20 15 7Q21 23 12 30"/>
    <path fill="#fff5c3" d="M23 32l1.8 6.2L31 40l-6.2 1.8L23 48l-1.8-6.2L15 40l6.2-1.8Z"/>`;
  return `<svg class="fzr-espigas" viewBox="0 0 200 148" aria-hidden="true">
    <defs><linearGradient id="${id}" x2=".28" y2="1">
      <stop stop-color="#fffad2"/><stop offset=".46" stop-color="#ffdc68"/>
      <stop offset=".75" stop-color="#f8a529"/><stop offset="1" stop-color="#bd5312"/>
    </linearGradient></defs>
    <g>${rama}</g><g transform="translate(200 0) scale(-1 1)">${rama}</g>
  </svg>`;
}
// Un único contador alimenta el premio y el saldo. El importe ya incluye
// el bonificador. Las pantallas antiguas pueden enviar filas sin saldo.
const monedas = (r, dbl, quieto) => {
  const oro = r.rank===0 && r.pts>0;
  const ficha = oro && !quieto ? '<i class="fzr-vuelo" aria-hidden="true"></i>' : '';
  const saldo = Number.isFinite(r.total);
  const extra = dbl && r.pts > 0;
  const texto = '+' + r.pts + (r.pts === 1 ? ' moneda' : ' monedas') +
    (extra ? ', premio doble incluido' : '') + (saldo ? ', total ' + r.total : '');
  return `<div class="fzr-cuenta" role="img" aria-label="${texto}">
    <div class="fzr-pt${oro ? ' fzr-pago' : ''}"><i class="fzr-coin">${ficha}</i><b data-v="${r.pts}">+${quieto ? r.pts : 0}</b>${extra ? '<small>Doble</small>' : ''}</div>
    ${saldo ? `<div class="fzr-saldo">Total <span>${r.total - (quieto ? 0 : r.pts)}</span></div>` : ''}
  </div>`;
};
const show = ({ rows, skip, dbl, head, juego }) => {
  const o = document.createElement('div'); o.className = 'ar-ov fzr-ov';
  const n = rows.length, ord = rows.map((r, k) => k);
  const places = [...new Set(rows.map(r => r.rank))].sort((a, b) => b - a);
  const reduced = skip || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const delay = rank => reduced ? 0 : 230 + 420 * places.indexOf(rank) + (rank === 0 && places.length > 1 ? 290 : 0);
  const shared = rows.filter(r => r.rank === 0).length > 1;
  const tied = shared && (!head || rows.every(r => r.rank === 0));
  const momento = historia(rows, skip, head, tied);
  const tema=!skip && G.FZ_FICHA?.(juego);
  if (tema) {
    o.style.setProperty('--luz',tema.luz);
    o.style.setProperty('--tinta',tema.tinta);
    o.classList.add('fzr-tema');
  }
  const title = momento ? momento.titulo : '¡VICTORIA!';
  const stamp = momento ? momento.sello : '勝利';
  const frases = [['¡Lo logré!', '¡Vamos!', '¡Qué bien!', '¡Sí!'], ['¡Casi!', '¡Muy cerca!', '¡Qué ronda!', '¡Bien!'], ['¡Oh, no!', '¡Uy!', '¡Otra vez!', '¡A la próxima!']];
  const decir = rank => {
    if (!momento && tema && rank===0 && !shared) return tema.voz;
    if (momento && rank === 0 && momento.voces.length) return momento.voces.shift();
    if (momento && rank === 1 && momento.rival && rows.filter(r => r.rank === 1).length === 1) return momento.rival;
    const grupo = frases[rank === 0 ? 0 : rank === 1 && !head ? 1 : 2];
    return grupo.splice(Math.floor(Math.random() * grupo.length), 1)[0];
  };
  const reveal = () => {
    if (!skip && !document.hidden && rows.some(r => r.rank === 0 && r.pts > 0)) {
      try { G.FZ_OIDO?.evento?.('premio', momento?.sonido); } catch (_) { /* audio opcional */ }
    }
    if(!skip && !tied && !document.hidden) {
      const evento=({equipo:'equipo',revancha:'salto'})[momento?.sonido];
      if(evento || G._fz?.()?.round%4===1)
        K.VOZ?.dialogo?.(evento||'otra',o)?.catch(()=>{});
    }
    o.querySelector('.fzr-kj').textContent = stamp;
    o.querySelector('h2').textContent = title;
    o.classList.add('fzr-final');
    if (momento) {
      o.classList.add('fzr-fiesta');
      // Dos pequeñas ráfagas de pétalos dibujadas en CSS. Se retiran con el panel.
      if (!reduced) o.querySelectorAll('.fzr-ln').forEach(linea => {
        for (let i = 0; i < 7; i++) {
          const petalo = document.createElement('i');
          petalo.style.setProperty('--x', (6 + i * 14) + '%');
          petalo.style.setProperty('--salto', (-11 - 7 * (i * 3 % 5)) + 'px');
          petalo.style.animationDelay = (i * 38) + 'ms';
          linea.appendChild(petalo);
        }
      });
    }
  };
  if (reduced) o.classList.add('fzr-calma');
  o.style.setProperty('--result',delay(0)+'ms');
  o.innerHTML = escenario() + `<div class="modal fzr n${n}${shared ? ' shared' : ''}"><div class="fzr-hd">${!reduced && places.includes(0) ? '<i class="fzr-espera" aria-hidden="true"></i>' : ''}<i class="fzr-ln"></i><span class="fzr-kj">結果</span><h2 aria-live="polite">RESULTADOS</h2><i class="fzr-ln r"></i></div>${skip ? '<div class="fzr-skip">Minijuego saltado</div>' : ''}${head ? `<div class="fzr-team" style="--c:${esc(head.c)}">${esc(head.t)}</div>` : ''}
    <div class="fzr-row">${ord.map(k => { const r = rows[k], ct = cut(r.c), rk = Math.min(3, r.rank);
      return `<div class="fzr-p r${r.rank + 1}${ct ? '' : ' flat'}" style="--c:${r.color};--d:${delay(r.rank)}ms">
        ${r.rank === 0 ? `<div class="fzr-rays"></div>` : ''}
        <div class="fzr-med m${rk}">${r.rank === 0 && r.pts > 0 ? espigas() : ''}<div class="fzr-disc"></div><div class="fzr-pop"><img src="${esc(ct || img(r.c))}" alt=""></div>${r.rank === 0 ? corona() + `<i class="fzr-sp s1">${SPARK}</i><i class="fzr-sp s2">${SPARK}</i><i class="fzr-sp s3">${SPARK}</i>` : ''}${num(r.rank + 1, rk)}</div>
        ${skip ? '' : `<span class="fzr-voz">${decir(r.rank)}</span>`}<div class="fzr-nm">${esc(r.name)}</div>
        ${monedas(r,dbl,reduced)}</div>`; }).join('')}</div>
    <button class="fzr-ok" id="ok">Seguir</button></div>`;
  document.body.appendChild(o);
  // Una sola línea de tiempo para todos los contadores. Al volver de otra
  // pestaña se muestran los totales sin reproducir de golpe los sonidos atrasados.
  const labels = o.querySelectorAll('.fzr-pt b'), start = performance.now();
  const cuentas = o.querySelectorAll('.fzr-cuenta');
  const saldos = Array.from(cuentas, c => c.querySelector('.fzr-saldo span'));
  // Un único acento por puesto, también al empatar.
  const golpe = rank => delay(rank) + (rank === 0 ? 585 : 280);
  const beats = places.map(golpe);
  const showTitle = !skip && places.includes(0);
  let next = 0, pending = showTitle;
  if (reduced && pending) reveal();
  const tick = now => {
    if (!o.isConnected) return;
    const elapsed = now - start;
    if (pending && elapsed >= delay(0)) { reveal(); pending = false; }
    while (next < beats.length && elapsed >= beats[next]) {
      if (!document.hidden && elapsed - beats[next] < 150) accent(places[next]);
      next++;
    }
    let counting = false;
    rows.forEach(({ rank, pts, total }, i) => {
      const age = elapsed - delay(rank) - 165;
      if (age < 0) { counting = true; return; }
      const t = Math.min(1, age / (rank === 0 ? 420 : 300));
      const ganado = Math.round(pts * t * (2 - t));
      if (labels[i].textContent !== '+' + ganado) {
        labels[i].textContent = '+' + ganado;
        if (saldos[i]) saldos[i].textContent = total - pts + ganado;
      }
      if (t < 1) counting = true;
    });
    if (counting) requestAnimationFrame(tick);
  };
  if (!reduced) { requestAnimationFrame(tick); retratos(o, rows, delay, start, !!head, momento?.sonido); }
  return o;
};
// En el pedestal se puede rotar el modelo. Los motivos flotan a los lados
// en lugar de anclarse al rostro, que puede estar de espaldas.
const elegir = (host, id) => {
  if (!host) return;
  const previo = host.querySelector('.fz-firma');
  if (previo) previo.remove();
  if (!firmas[id] || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas'), ctx = cv.getContext('2d');
  if (!ctx) return;
  const lado = 320;
  cv.height = cv.width = lado;
  cv.className = 'fz-firma';
  cv.setAttribute('aria-hidden', 'true');
  const ancho = Math.min(host.clientHeight, host.clientWidth);
  cv.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);pointer-events:none;width:' + ancho + 'px;height:' + ancho + 'px';
  host.appendChild(cv);
  const inicio = performance.now();
  const pintar = ahora => {
    if (!cv.isConnected) return;
    const t = (ahora - inicio) / 860;
    if (t >= 1) { cv.remove(); return; }
    ctx.clearRect(0,0,lado,lado);
    firma(ctx,lado,Math.max(0,t),id);
    requestAnimationFrame(pintar);
  };
  requestAnimationFrame(pintar);
};
G.FZ_RES = { show, off, elegir };
})();
