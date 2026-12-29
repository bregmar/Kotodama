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
// El tablero ya tiene las mallas, texturas, esqueletos y programas de
// cada participante en la GPU. En móvil pintar sólo un rectángulo de su
// lienzo, detrás del panel opaco. Ni setSize ni readPixels por retrato.
const areaRetrato = (vista,w,h) => {
  const {r,compartido}=vista;
  vista.ancho=w;vista.alto=h;
  if(!compartido && (r.domElement.width!==w || r.domElement.height!==h))
    r.setSize(w,h,false);
};
const copiarRetrato = (vista,ctx,x,y,w,h) => {
  const {r,recorte}=vista;
  if(!vista.compartido)ctx.drawImage(r.domElement,x,y,w,h);
  else ctx.drawImage(r.domElement,0,r.domElement.height-recorte.h,recorte.w,recorte.h,x,y,w,h);
};
const dibujarRetrato = vista => {
  const {r,escena,cam,recorte:a}=vista;
  const dibujar=()=>{
    if(G.FZ_LOOK?.retrato) G.FZ_LOOK.retrato(()=>r.render(escena,cam));
    else r.render(escena,cam);
  };
  if(!vista.compartido)return dibujar();
  // El panel puede rotar o el jugador pulsar «Seguir» entre dos cuadros.
  // Guardar también el área de recorte de una pantalla dividida anterior.
  const ratio=r.getPixelRatio(), cv=r.domElement;
  const k=Math.min(1.5,cv.width/vista.ancho,cv.height/vista.alto);
  a.w=Math.max(1,Math.floor(vista.ancho*k));
  a.h=Math.max(1,Math.floor(vista.alto*k));
  const destino=r.getRenderTarget(), tijera=r.getScissorTest(), sombra=r.shadowMap.enabled;
  const tono=r.toneMapping, exp=r.toneMappingExposure, alfa=r.getClearAlpha();
  r.getViewport(a.vista);r.getScissor(a.corte);r.getClearColor(a.color);
  try {
    if(destino)r.setRenderTarget(null);
    r.setViewport(0,0,a.w/ratio,a.h/ratio);
    r.setScissor(0,0,a.w/ratio,a.h/ratio);
    r.setScissorTest(true);
    r.setClearColor(0,0);
    r.shadowMap.enabled=false;
    r.toneMapping=0;r.toneMappingExposure=1;
    dibujar();
  } finally {
    r.shadowMap.enabled=sombra;
    r.toneMapping=tono;r.toneMappingExposure=exp;
    r.setClearColor(a.color,alfa);
    const v=a.vista,c=a.corte;
    r.setViewport(v.x,v.y,v.z,v.w);
    r.setScissor(c.x,c.y,c.z,c.w);r.setScissorTest(tijera);
    if(destino)r.setRenderTarget(destino);
  }
};
// El paquete recortado de Three no exporta Vector4.
const rectangulo = () => ({copy({x,y,z,w}){this.x=x;this.y=y;this.z=z;this.w=w;return this;}});
const estudio = (st, TH, lado) => {
  // Recuperación: usar las fotos del podio sin duplicar el contexto 3D.
  if (!st || st.dead || st.rescate || st.ahorro) return null;
  let vista = st.podio;
  if (vista && vista.r.getContext().isContextLost()) return null;
  if (!vista) {
    let r;
    const compartido=!!(st.movil && st.r && window.localStorage?.kFzEstudio!=='0');
    try {
      if(compartido) {
        r=st.r;
        if(r.getContext().isContextLost() || !r.getContext().getContextAttributes()?.alpha)return null;
      } else {
        r = new TH.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
        r.setClearColor(0, 0);
      }
      const escena = new TH.Scene(), cam = new TH.PerspectiveCamera(focal, 1, .01, 200);
      // El contraluz pertenece al estudio, nunca entra en la escena del tablero.
      const sol = new TH.DirectionalLight(0xffefd7, 1.93);
      const borde = new TH.DirectionalLight(0xffdf9f, 1.48);
      escena.add(sol, borde, new TH.HemisphereLight(0xfffbf4, 0xdecfff, 1.72));
      const recorte=compartido ? {vista:rectangulo(),corte:rectangulo(),color:new TH.Color()} : null;
      vista = st.podio = { r, escena, cam, sol, borde, compartido, recorte };
    } catch (_) {
      if(!compartido){r?.dispose();r?.forceContextLoss?.();}
      return null;
    }
  }
  areaRetrato(vista,lado,lado);
  return vista;
};
// Encuentro en el tablado. Las parejas con manos comparten plano y
// profundidad. El trío reúne ambas manos y el dragón ofrece el hocico.
// Permite volver al podio de retratos sin quitar los resultados 3D.
const encuentrosActivos=()=>{
  try { return window.localStorage?.kFzParejas !== '0'; }
  catch (_) { return true; }
};
const cuenta = (a,b,x) => {
  const k = Math.max(0,Math.min(1,(x-a)/(b-a)));
  return k*k*(3-2*k);
};
const dragon = u => u?.flyer || u?.pj === 'ryu';
// Dos cordones de mizuhiki siguen el relevo de la pareja. La forma se
// completa al tocarse las manos. En el abrazo sube hasta el lazo de oro.
// Se dibuja detrás de ambos personajes en el mismo lienzo del tablado.
const lazosEquipo=(c,t,actores,eco,junto)=>{
  const tira=cuenta(.18,.66,t)-cuenta(1.11,1.37,t);
  if(tira<=0)return;
  const junta=(junto?1:0)*cuenta(.63,.99,t);
  const celebra=cuenta(.53,.73,t)-cuenta(1.04,1.36,t);
  c.save();
  c.translate(460,272);
  c.scale(.08+.92*tira,.65+.35*tira);
  c.globalAlpha=.74*tira;
  c.lineCap='round';
  for(let i=0;i<2;i++){
    const d=i?-1:1;
    const {pj}=actores[i].u;
    const color=firmas[pj]?.[1]||'#ffc84a';
    const pulso=cuenta(.48+i*.07,.75+i*.07,t)-cuenta(.92,1.28,t);
    c.save();c.scale(d,1);
    // Dos pasadas de hilo de seda y una de metal, sobre la misma curva.
    const alto=-149-junta*55;
    c.beginPath();
    c.moveTo(0,alto+42*(1-junta));
    c.bezierCurveTo(-101,alto-69,-354,-206-33*pulso,-372,-67);
    c.bezierCurveTo(-392,86,-225,75,-268,-1);
    c.bezierCurveTo(-303,-63,-447,59,-414,124-44*pulso);
    for(const [ancho,tono] of [[10,'#79264b'],[7,color],[2,'#fff6c4']]){
      c.lineWidth=ancho;c.strokeStyle=tono;c.stroke();
    }
    if(celebra>0){
      c.fillStyle=color;c.strokeStyle='#fff4cc';c.lineWidth=1.8;
      const n=eco?7:4;
      for(let j=0;j<n;j++){
        const paso=t-.48-.043*j-.05*i;
        const vida=cuenta(0,.14,paso)-cuenta(.40,.78,paso);
        if(vida<=0)continue;
        const a=.31*j+.19, r=258+97*paso+42*(j%3);
        c.save();
        c.translate(-161-Math.sin(a)*r*.63,74-Math.cos(a)*r*.82-64*paso);
        c.rotate(1.9*j+paso*(j%2?2.94:-2.21));c.scale(vida,vida);
        c.beginPath();c.moveTo(0,11);
        c.bezierCurveTo(-10,3,-12,-13,-2,-13);c.lineTo(0,-9);c.lineTo(3,-13);
        c.bezierCurveTo(14,-8,8,5,0,11);c.fill();c.stroke();c.restore();
      }
    }
    c.restore();
  }
  c.restore();
};
const encuentro = (panel, lista, vista, TH) => {
  const grupo=lista.filter(f=>f.gesto==='gana');
  const solo=grupo.length===1, trio=grupo.length===3;
  if (!grupo.length || (solo && !dragon(grupo[0].u))) return;
  const fila=panel.querySelector('.fzr-row'), lienzo=document.createElement('canvas');
  const ctx=lienzo.getContext('2d');
  if (!fila || !ctx) return;
  // Si hay un tercero, asoma entre los dos al dar el salto. Geisha ofrece
  // la mano libre y conserva el abanico en la otra.
  grupo.sort((a,b)=>Number(!!a.u.flyer)-Number(!!b.u.flyer) ||
    Number(b.u.pj==='geisha')-Number(a.u.pj==='geisha'));
  const {r,cam,sol,borde,escena}=vista;
  const ancho=920, alto=500;
  lienzo.width=ancho; lienzo.height=alto;
  lienzo.setAttribute('aria-hidden','true');
  lienzo.className='fzr-encuentro';
  fila.append(lienzo);
  const v=()=>new TH.Vector3();
  const nudo=v(), eje=v(), meta=v(), boca=v(), centro=v(), frente=v();
  const rot=new TH.Quaternion(), inversa=new TH.Quaternion(), mundo=new TH.Quaternion();
  // La muñeca no es el borde del guante. Muestrear el extremo de la
  // malla una vez por saludo. Solo se proyectan hasta 64 puntos por mano.
  // Evita leer píxeles de GPU, clonar la figura o alargar los huesos.
  const preparar=(modelo,d)=>{
    const lado=d>0?'Left':'Right';
    const brazo=modelo.getObjectByName(lado+'Arm'), codo=modelo.getObjectByName(lado+'ForeArm');
    const palma=modelo.getObjectByName(lado+'Hand');
    if (!brazo?.isBone || !codo?.isBone || !palma?.isBone) return;
    let piel, puntos=[];
    modelo.traverse(o=>{
      if(!o.isSkinnedMesh || !o.applyBoneTransform || !o.skeleton) return;
      const {skinIndex:si,skinWeight:sw}=o.geometry.attributes;
      const i=o.skeleton.bones.indexOf(palma), j=o.skeleton.bones.indexOf(codo);
      if(!sw || !si || i<0 || j<0) return;
      const ids=[],candidatos=[];
      for(let n=0;n<si.count;n++){
        let mano=0,antebrazo=0;
        for(let k=0;k<4;k++){
          const h=si.getComponent(n,k);
          if(h===i)mano+=sw.getComponent(n,k);
          else if(h===j)antebrazo+=sw.getComponent(n,k);
        }
        // El puño del kimono suele tener más vértices que los dedos.
        // Reservar la muestra para la mano siempre que tenga peso propio.
        if(mano>.46)ids.push(n);
        else if(mano+antebrazo>.45)candidatos.push(n);
      }
      if(ids.length<9)for(const n of candidatos)ids.push(n);
      if(ids.length>puntos.length){piel=o;puntos=ids;}
    });
    // El orden del GLB favorece los flecos y las mangas. Reservar los
    // extremos de la mano y repartir el resto de la muestra por la piel.
    // La selección se hace una vez, con el mismo tope de 64 vértices.
    const usados=new Set();
    if(puntos.length>64){
      const pos=piel.geometry.attributes.position;
      const xyz=v();
      for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
        if(!x&&!y&&!z)continue;
        let valor=-Infinity,id;
        for(const i of puntos){
          xyz.fromBufferAttribute(pos,i);
          const borde=x*xyz.x+y*xyz.y+z*xyz.z;
          if(borde>valor){valor=borde;id=i;}
        }
        usados.add(id);
      }
    }
    const resto=Math.min(64,puntos.length)-usados.size;
    for(let j=0;j<resto;j++)usados.add(puntos[Math.floor(j*puntos.length/resto)]);
    const muestra=Array.from(usados,id=>({id,p:v()}));
    return {brazo,codo,palma,d,piel,muestra,borde:v()};
  };
  const proyectar=(a,h)=>{
    const {palma,codo,piel,muestra,borde,d}=a;
    palma.getWorldPosition(borde);
    codo.getWorldPosition(nudo);
    borde.addScaledVector(eje.subVectors(borde,nudo).normalize(),h*.04).project(cam);
    if(!muestra.length)return;
    let max=-Infinity;
    for(const {id,p} of muestra){
      p.fromBufferAttribute(piel.geometry.attributes.position,id);
      piel.applyBoneTransform(id,p).applyMatrix4(piel.matrixWorld).project(cam);
      max=Math.max(max,d*p.x);
    }
    // El centro de la pequeña zona de contacto apenas cambia al rotar
    // una manopla redonda. Evitar seleccionar otra pieza del traje.
    if(!Number.isFinite(max) || Math.abs(max-d*borde.x)>.29)return;
    let suma=0,y=0;
    for(const {p} of muestra){
      const w=cuenta(max-.086,max,d*p.x);
      suma+=w;
      y+=p.y*w;
    }
    if(suma>0)borde.set(d*max,y/suma,0);
  };
  // Un dragón largo se sitúa a un costado. En el centro el tercer
  // compañero abre los brazos para llegar a los dos a la vez.
  if(trio){
    // Reservar el centro a quien pueda abrir las dos manos. Dejar el
    // abanico y la caña hacia fuera para que no atraviesen la reunión.
    const libre=({u})=>u.flyer?0:/^(geisha|kappa|raijin|ryu)$/.test(u.pj)?1:
      /^(samurai|tengu|monje|buda|grulla|fenix)$/.test(u.pj)?2:3;
    grupo.sort((a,b)=>libre(a)-libre(b));
    if(grupo[0].u.flyer||grupo[1].u.pj==='geisha') [grupo[0],grupo[1]]=[grupo[1],grupo[0]];
  }
  // Una pareja que ya ganó junta se reconoce antes de saltar.
  // Mantener la identidad de cada asiento aunque se cambie de peón.
  const partida=G._fz?.();
  const asiento=grupo.map(f=>partida?.pl?.findIndex(p=>p.obj===f.modelo));
  const eco=grupo.length===2 && asiento.every((i,k)=>
    G.FZ_CARACTER?.leer?.(partida,i)?.parejas?.[asiento[1-k]]>=2);
  // Alcance del codo, acento de muñeca, profundidad del abrazo y
  // altura de la palmada. La pareja comparte la meta. El camino hasta
  // ella depende de las proporciones y el objeto que lleva cada uno.
  const firma={
    neko:[.96,.21,.87,.023], kitsune:[.94,.13,1.02,.006],
    komaa:[.91,.16,.91,.012], komaun:[.89,.24,1.04,-.029],
    inoshishi:[.92,.08,.86,-.007], zumian:[.85,.12,1.23,.006],
    kodama:[.98,.20,.83,-.015], kappa:[.89,.11,.96,.026],
    grulla:[.82,.25,1,.044], fenix:[.91,.18,1,.012],
    raijin:[.82,.09,1,.018], tengu:[.82,.06,1,-.008],
    ryu:[.92,.14,1,.032], geisha:[.77,.08,1,.022],
    samurai:[.84,.09,1,-.003], buda:[.91,.13,.89,-.012],
    monje:[.78,.07,.84,.004], hakuryu:[1,0,1,.018]
  };
  const actores=grupo.map(({u,modelo},i)=>{
    const lado=i===0?1:i===1?-1:0;
    const cabeza=modelo.getObjectByName('Head');
    const cuerpo=u.flyer && modelo.children.find(n=>n.isMesh && n.geometry?.attributes.position);
    const manos=solo || u.flyer ? [] : (lado?[lado]:[-1,1]).map(d=>preparar(modelo,d)).filter(Boolean);
    // La otra mano equilibra el salto. El ala, abanico, espada, caña o
    // tambor mantienen su pose propia. No muestrear una segunda malla.
    let libre;
    if(lado && manos.length && /^(neko|kitsune|komaa|komaun|kodama|inoshishi|zumian|buda)$/.test(u.pj)){
      const ladoLibre=lado>0?'Right':'Left';
      const brazo=modelo.getObjectByName(ladoLibre+'Arm');
      const codo=modelo.getObjectByName(ladoLibre+'ForeArm');
      const palma=modelo.getObjectByName(ladoLibre+'Hand');
      if(brazo?.isBone && codo?.isBone && palma?.isBone)libre={brazo,codo,palma,d:-lado};
    }
    const huesos=[cabeza,...manos.flatMap(m=>[m.brazo,m.codo,m.palma]),
      libre?.brazo,libre?.codo,libre?.palma].filter(b=>b?.isBone);
    return {u,modelo,lado,cabeza,cuerpo,manos,libre,rig:manos.length>0,
      estilo:firma[u.pj]||[1,.12,1,0],
      original:huesos.map(b=>[b,new TH.Quaternion()]),
      postura:u.hold, mirada:u.gaze, punto:v(), fuego:v()};
  });
  // Giro rígido en el espacio del padre. El mezclador recibe la pose
  // intacta después de cada toma, también al salir o perder el contexto.
  const girar = (hijo,padre,x,y,z,k) => {
    if (!k) return;
    padre.getWorldPosition(nudo);
    hijo.getWorldPosition(eje).sub(nudo);
    if (eje.lengthSq()<1e-10) return;
    padre.parent.getWorldQuaternion(inversa).invert();
    eje.normalize().applyQuaternion(inversa);
    meta.set(x,y,z).normalize().applyQuaternion(mundo).applyQuaternion(inversa);
    rot.identity().slerp(inversa.setFromUnitVectors(eje,meta),k);
    padre.quaternion.premultiply(rot).normalize();
  };
  // Pronación de la palma sobre el eje del antebrazo. El gesto se aplica
  // antes de medir el borde del guante y se deshace junto al resto del rig.
  const margenPalma=id=>/^(geisha|samurai|kappa|tengu|monje)$/.test(id)?0:
    id==='zumian'?.29:
    /^(neko|raijin|buda)$/.test(id)?.48:/^(ryu|kodama|kitsune)$/.test(id)?.78:1;
  const palmaAbierta=(m,k)=>{
    if(!k)return;
    m.palma.getWorldPosition(eje);m.codo.getWorldPosition(nudo);
    eje.sub(nudo);
    if(eje.lengthSq()<1e-10)return;
    m.palma.parent.getWorldQuaternion(inversa).invert();
    eje.normalize().applyQuaternion(inversa);
    m.palma.quaternion.premultiply(rot.setFromAxisAngle(eje,k*m.d)).normalize();
  };
  const foco = (x,y,R,color) => {
    const halo=ctx.createRadialGradient(x,y,0,x,y,R);
    halo.addColorStop(0,color);halo.addColorStop(1,'rgba(255,143,30,0)');
    ctx.fillStyle=halo;ctx.fillRect(x-R,y-R,R*2,R*2);
  };
  const chispa=(x,y,s,a,color)=>{
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s,s);
    ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,-1);
    for(let i=0;i<4;i++){ctx.quadraticCurveTo(.12,-.12,1,0);ctx.rotate(Math.PI/2);}
    ctx.fill();ctx.restore();
  };
  // De la boca sale una brasa que traza una estrella de cinco puntas.
  // El primer tramo está anclado al hocico real del dragón, no al lienzo.
  const estrella=(a,t)=>{
    const p=cuenta(.23,1.04,t), salida=cuenta(1.12,1.42,t);
    if (!p || salida===1) return;
    const d=a.lado||1, largo=actores[1]?.u.flyer && !actores[0].u.flyer;
    // Con dos astas o cuernos grandes, la estela pasa por el hueco
    // entre las cabezas, nunca por encima del penacho.
    const x=solo?700:trio?460-102*d:largo?576:460,y=solo?190:trio?56:86,R=solo?95:trio?32:54;
    // Una llama corta, orientada hacia la figura, se apaga en brasas.
    if (solo && t>.28 && t<1.3) {
      const q=cuenta(.28,.58,t)-cuenta(1.02,1.3,t), x0=a.fuego.x, y0=a.fuego.y;
      ctx.save();ctx.translate(x0,y0);ctx.rotate(Math.atan2(y-y0,x-x0));
      const l=Math.max(14,Math.hypot(x-x0,y-y0)-R*.95);
      for(let i=0;i<3;i++){
        const h=(27-8*i)*q,b=l*(1-.19*i)*q;
        ctx.beginPath();ctx.moveTo(0,0);
        ctx.bezierCurveTo(.4*b,-h*1.6,.45*b,h*.18,b,-h*.65*Math.sin(19*t));
        ctx.quadraticCurveTo(.68*b,h,.31*b,h*.26);ctx.lineTo(0,0);
        ctx.fillStyle=['#ff6035','#ffbb36','#fff5a4'][i];ctx.fill();
      }
      for(let i=0;i<8;i++){
        const j=(i/8+t*1.8)%1;
        chispa(j*l,(i%2?1:-1)*(8+39*j*j),q*(2+i%4),j*6,i%2?'#ffbf3a':'#ffe49c');
      }
      ctx.restore();
    }
    const camino=[[a.fuego.x,a.fuego.y]];
    for(let i=0;i<=10;i++){
      const ang=Math.PI*.5+d*Math.PI*i/5, radio=i%2?R:R*.51;
      camino.push([x+Math.cos(ang)*radio,y+Math.sin(ang)*radio]);
    }
    ctx.save();
    ctx.lineJoin=ctx.lineCap='round';
    const fin=Math.min(11,p*11), inicio=cuenta(.14,.42,p);
    let px,py;
    for(const [w,c] of [[22,'#fc461790'],[12,'#ff8a1f'],[7,'#ffdb52'],[3,'#fffce2']]){
      ctx.beginPath();ctx.strokeStyle=c;ctx.lineWidth=w*(solo ? 1 : .74);
      for(let j=1;j<=Math.ceil(fin);j++){
        const [ax,ay]=camino[j-1], [bx,by]=camino[j], k=Math.min(1,fin-j+1);
        if(j===1)ctx.moveTo(ax+(bx-ax)*inicio,ay+(by-ay)*inicio);
        px=ax+(bx-ax)*k;py=ay+(by-ay)*k;ctx.lineTo(px,py);
      }
      ctx.stroke();
    }
    foco(px,py,54,'#fff8b5');chispa(px,py,24,t*4,'#fffdf1');
    if(p>.92){
      foco(x,y,R*1.5,'#ffd33099');
      for(let j=0;j<10;j++){
        const a=j*2*Math.PI/10, s=R*(1+.5*cuenta(.92,1.3,t));
        chispa(x+s*Math.cos(a),y+s*Math.sin(a),7+j%3*3,a+t,'#fffad9');
      }
    }
    ctx.restore();
  };
  const juntas=[v().set(354,254,0),v().set(566,254,0)], manoDragon=v();
  // Abrazo de hombros. Los cuernos, el filo y el abanico requieren otra
  // distancia de seguridad. En esas parejas se conserva el saludo de palma.
  const mejillas={
    neko:89,kitsune:85,kappa:92,komaa:108,komaun:108,kodama:77,
    inoshishi:92,zumian:96,monje:80,buda:80
  };
  const altura=actores.reduce((s,a)=>s+a.estilo[3],0)/actores.length;
  const junto=actores.length===2 && actores.every(a=>a.rig && mejillas[a.u.pj]);
  // La anchura del casco o las orejas no sirve para medir la mejilla.
  // Conservar una muestra acotada de la piel ligada a Head. Durante el
  // abrazo medimos a la altura de los ojos y descartamos sienes y barbilla.
  if (junto) for (const a of actores) {
    const piel=a.manos[0].piel;
    const i=piel?.skeleton?.bones.indexOf(a.cabeza);
    if (!(i>=0) || !a.u.ojosMundo) continue;
    const {skinIndex,skinWeight}=piel.geometry.attributes;
    const ids=[];
    for (let j=0;j<skinIndex.count;j++) {
      for (let k=0;k<4;k++) if (skinIndex.getComponent(j,k)===i && skinWeight.getComponent(j,k)>.58) {
        ids.push(j);break;
      }
    }
    if (ids.length<48) continue;
    const paso=ids.length/Math.min(240,ids.length);
    a.perfil={piel,ojos:v(),puntos:[],margen:null};
    for (let j=0;j<ids.length;j+=paso) a.perfil.puntos.push(ids[Math.floor(j)]);
  }
  const bordeCara=(a,ancho,t)=>{
    const p=a.perfil;
    if (!p) return ancho;
    const {ojos,piel,puntos}=p;
    a.u.ojosMundo(ojos);
    ojos.applyMatrix4(a.raiz);
    let borde=-Infinity;
    for(const id of puntos) {
      eje.fromBufferAttribute(piel.geometry.attributes.position,id);
      piel.applyBoneTransform(id,eje).applyMatrix4(piel.matrixWorld).applyMatrix4(a.raiz);
      const y=eje.y-ojos.y;
      if (y<-.135 || y>.04 || eje.z<ojos.z-.30) continue;
      borde=Math.max(borde,a.lado*eje.x-.53*Math.abs(y+.046));
    }
    if (!Number.isFinite(borde)) return ancho;
    // Limitar el efecto de adornos salientes y filtrar cambios de vértice.
    const x=Math.max(ancho-.018,Math.min(ancho+.058,borde+.005));
    // Referencia de 60 Hz. Un móvil que baje a 30 Hz debe alcanzar la
    // misma distancia entre mejillas al mismo tiempo que la tableta.
    const dt=t-p.tiempo;
    p.tiempo=t;
    const sigue=dt>=0 && dt<.12 ? 1-Math.pow(.63,dt*60) : 1;
    return p.margen=p.margen==null ? x : p.margen+sigue*(x-p.margen);
  };
  // Quien no puede acercar las mejillas mantiene el contacto mientras
  // ambos hacen una reverencia. El segundo contesta 65 ms más tarde.
  const pacto=!junto&&!solo && actores.every(a=>a.rig||a.u.flyer);
  const venia=(t,d)=>pacto ? cuenta(.65,.87,t-(d<0?.065:0))-cuenta(.9,1.15,t-(d<0?.065:0)) : 0;
  const abrazo=t=>junto ? cuenta(.65,.945,t)-cuenta(1.125,1.415,t) : 0;
  // El impulso de las manos atraviesa el grupo de izquierda a derecha.
  // En los tríos el compañero central sostiene ambos extremos del movimiento.
  const impulso=(t,lado)=>{
    const u=t-(trio&&lado<0?.073:0);
    return cuenta(.625,.808,u)-cuenta(.82,1.044,u);
  };
  const largo=actores.find(a=>a.cuerpo&&a.u.saludoDragon);
  const conjunto=!solo && actores.every(a=>a.cuerpo&&a.u.saludoDragon?a.lado:
    a.manos.length===(a.lado?1:2)&&a.manos.every(m=>m.muestra.length));
  const anchoDuo=768,altoDuo=418;
  if(conjunto){
    for(const a of actores){
      a.raiz=new TH.Matrix4();
      a.base=new TH.Matrix4();
      a.mundo=new TH.Matrix4();
      a.contacto=v();
      a.segunda=v();
    }
    areaRetrato(vista,anchoDuo,altoDuo);
    cam.aspect=ancho/alto;cam.updateProjectionMatrix();
  }
  // Una base común y un punto de contacto en el espacio de la toma.
  // Girar cada actor en bloque, sin modificar su matriz local ni sacarlo
  // del tablero. La mano contraria puede pasar por detrás del compañero
  // durante el abrazo. La prueba de profundidad recorta ambos contornos.
  const trasladar=v(), escala=v(), qDuo=new TH.Quaternion(), ejeY=v().set(0,1,0);
  const medirPalma=(a,m,palma)=>{
    const d=m.d;
    // Medir la palma tras aplicar la pose. Centrar el borde exterior
    // en los tres ejes evita que dos muñecas alineadas en pantalla se
    // saluden realmente a profundidades diferentes.
    m.palma.getWorldPosition(palma).applyMatrix4(a.raiz);
    palma.x+=d*.049;
    let extremo=-Infinity;
    for(const {id,p} of m.muestra){
      p.fromBufferAttribute(m.piel.geometry.attributes.position,id);
      m.piel.applyBoneTransform(id,p).applyMatrix4(m.piel.matrixWorld).applyMatrix4(a.raiz);
      extremo=Math.max(extremo,d*p.x);
    }
    if(Number.isFinite(extremo)&&Math.abs(extremo-d*palma.x)<.16){
      let masa=0,y=0,z=0;
      for(const {p} of m.muestra){
        const w=cuenta(extremo-.056,extremo,p.x*d);
        masa+=w;y+=p.y*w;z+=p.z*w;
      }
      if(masa)palma.set(d*extremo,y/masa,z/masa);
    }
  };
  // La tercera figura coloca las dos manos antes de acercar las de los
  // compañeros. Cada contacto comparte las tres coordenadas durante el
  // saludo. El salto se resuelve trasladando la figura, sin alargar dedos.
  const nudos=[v(),v()];
  const contactoGrupo=(a,giro,acerca,t,unido,vuelo,apoyo)=>{
    const {modelo,u,lado:d}=a, h=u.h||1.4;
    const palma=a.contacto;
    const volador=!!u.flyer;
    if(volador){
      u.saludoDragon(palma,frente);
      giro=d*(.73+.164*acerca)-Math.atan2(frente.x,frente.z);
    }
    let mejilla=((mejillas[u.pj]||90)+.5)/368;
    const talla=volador?(trio?.75:.79):1;
    a.raiz.compose(trasladar.set(0,0,0),qDuo.setFromAxisAngle(ejeY,giro),escala.setScalar(talla/h));
    a.base.copy(modelo.matrixWorld).invert();
    modelo.updateMatrixWorld(true);
    if(volador)palma.applyMatrix4(a.raiz);
    else {
      a.raiz.multiply(a.base);
      medirPalma(a,a.manos[0],palma);
      if (unido>0) mejilla=bordeCara(a,mejilla,t);
      if(!d)medirPalma(a,a.manos[1],a.segunda);
      a.raiz.multiply(modelo.matrixWorld);
    }
    const paso=junto?cuenta(.24,.595,t)*(1-cuenta(1.06,1.42,t)):acerca;
    const salto=.043+.113*vuelo-.034*apoyo;
    if(!d){
      // Los dos vecinos se encuentran a su altura. El centro empieza
      // el salto un poco antes de recogerse, con una venia corta.
      trasladar.set(0,.083+.113*vuelo-.04*apoyo,-.085);
      nudos[0].copy(palma).add(trasladar);
      nudos[1].copy(a.segunda).add(trasladar);
    }else{
      const lado=d>0?0:1;
      const alza=junto ? (eco?.124:.096)*(cuenta(.28,.54,t)-cuenta(.64,.91,t)) : 0;
      const posicion=trio?nudos[lado]:meta.set(0,.572+altura+alza-.026*venia(t,1)+.128*impulso(t,1)*(pacto?1:0),.148);
      const cerca=trio?.004:.002;
      // Ambos reciben el mismo impacto, con una amortiguación corta
      // antes de levantarse. No separar las palmas durante el rebote.
      const rebote=cuenta(.574,.641,t)-cuenta(.641,.782,t);
      const aire=.034*Math.sin(t*6);
      // En vuelo usar siempre el hocico como pivote. El cuello puede
      // tomar otra dirección sin perder el punto de encuentro.
      if(volador)trasladar.set(-d*.29,.043+aire,-.075).multiplyScalar(1-paso).add(posicion).sub(palma);
      else {
        const inicial=(trio?.957:.62)+.06*(1-cuenta(.03,.4,t));
        const x=-d*inicial*(1-paso)+(posicion.x-palma.x+d*cerca)*paso;
        const y=salto*(1-paso)+(posicion.y-palma.y-(trio||pacto?0:.021*rebote))*paso;
        const z=(posicion.z-palma.z)*paso;
        const caricia=cuenta(.84,1,t)-cuenta(1.04,1.22,t);
        trasladar.set(x*(1-unido)-d*mejilla*unido,
          y*(1-unido)+(.039-.014*caricia+.004*d)*unido,
          z*(1-unido)+.018*d*unido);
      }
    }
    palma.add(trasladar);
    a.raiz.setPosition(trasladar);
    a.pieX=volador?palma.x-d*.56:trasladar.x;
    a.pieY=volador?.086:trasladar.y;
  };
  let centroX,altoCam,camZ,anterior=0;
  const rendirGrupo=(t,toque)=>{
    // Resolver también los márgenes de una cola que acaba de doblarse.
    // Mirar los vértices ya animados evita recortes tras el cambio de
    // casilla. El encuadre abre enseguida y recupera el zoom con calma.
    let izq=0,der=0,arriba=0,abajo=0;
    for(const a of actores){
      if(!a.u.flyer){
        const margen=a.u.pj==='ryu'?.595:.454;
        izq=Math.min(izq,a.pieX-margen);der=Math.max(der,a.pieX+margen);
        arriba=Math.max(arriba,a.pieY+1.063);abajo=Math.min(abajo,a.pieY);
      }else{
        const pos=a.cuerpo.geometry.attributes.position;
        for(let i=0;i<pos.count;i+=24){
          eje.fromBufferAttribute(pos,i).applyMatrix4(a.raiz);
          izq=Math.min(izq,eje.x-.072);der=Math.max(der,eje.x+.072);
          arriba=Math.max(arriba,eje.y+.062);abajo=Math.min(abajo,eje.y-.045);
        }
      }
    }
    const cx=(izq+der)*.5;
    const cy=(arriba+abajo)*.5;
    const seguir=1-Math.exp(-15*Math.max(0,t-anterior));
    // Segundo plano. Solemos acercarnos a la pareja tras el salto,
    // conservando el margen calculado de la cola en cada fotograma.
    const acercar=cuenta(.53,.915,t)-cuenta(1.11,1.415,t);
    anterior=t;
    centroX=centroX==null?cx:centroX+seguir*(cx-centroX);
    altoCam=altoCam==null?cy:altoCam+seguir*(cy-altoCam);
    const radioX=Math.max(der-centroX,centroX-izq);
    const radioY=Math.max(arriba-altoCam,altoCam-abajo);
    const dist=Math.max((trio?3.69:largo?3.53:junto?3.27:3.48)-.23*acercar,radioX*2.79+.08,radioY*5.06+.08)-.086*toque;
    camZ=camZ==null?dist:Math.max(dist,camZ+seguir*(dist-camZ));
    cam.position.set(centroX+.125*Math.sin(3*t),altoCam+.087,camZ);
    cam.lookAt(centroX,altoCam,0);
    cam.updateMatrixWorld(true);
    if(trio)for(let i=0;i<2;i++){
      const p=juntas[i].copy(nudos[i]).project(cam);
      p.set((1+p.x)*460,(1-p.y)*250,0);
    }
    sol.position.set(-.75,1.12,.83);borde.position.set(.65,.86,-.84);
    const n=escena.children.length;
    try{
      for(const a of actores){
        const o=a.modelo;
        a.auto=o.matrixWorldAutoUpdate;
        o.matrixWorldAutoUpdate=false;
        o.matrixWorld.copy(a.raiz);
        escena.children.push(o);
        const punto=a.punto.copy(a.contacto).project(cam);
        punto.set((1+punto.x)*460,(1-punto.y)*250,0);
        // La sombra sigue el apoyo en el tablado incluso cuando cambia
        // el encuadre. No debe viajar hasta la mano durante el salto.
        trasladar.set(a.pieX,a.u.flyer?0:Math.min(.09,a.pieY),0).project(cam);
        const suelo=Math.max(397,Math.min(450,(1-trasladar.y)*250));
        ctx.fillStyle='#2e122580';ctx.beginPath();
        ctx.ellipse((1+trasladar.x)*460,suelo,(121-32*toque)*(trio?.74:1),13,0,0,Math.PI*2);ctx.fill();
      }
      dibujarRetrato(vista);
      copiarRetrato(vista,ctx,0,0,ancho,alto);
    }finally{
      for(let j=0;j<escena.children.length-n;j++){
        const a=actores[j];
        a.modelo.matrixWorldAutoUpdate=a.auto;
      }
      escena.children.length=n;
    }
  };
  const abrazoCorto=(x,y,k)=>{
    // Nudo japonés de dos lazadas que se deshace al soltar los hombros.
    ctx.save();
    ctx.translate(x,y);ctx.scale(k,k);ctx.globalAlpha=k;
    for(const [color,ancho] of [['#a7492a',9],['#ffd35c',6],['#fff2b6',2]]) {
      ctx.strokeStyle=color;ctx.lineWidth=ancho;ctx.lineCap='round';
      for(const d of [-1,1]){
        ctx.beginPath();ctx.moveTo(0,0);
        ctx.bezierCurveTo(31*d,-38,45*d,4,8*d,-1);
        ctx.quadraticCurveTo(2*d,0,20*d,14);
        ctx.stroke();
      }
    }
    chispa(0,-2,12,.46,'#fffdf3');ctx.restore();
  };
  // Cada palma suelta un pequeño abanico de hojas de arce. Las puntas
  // nacen bajo las manos y se abren hacia fuera, lejos de las caras.
  const arce=[[-11,5],[-7,1],[-12,-5],[-5,-4],[-6,-12],[-2,-7],[0,-18],[3,-7],[6,-12],[5,-4],[12,-5],[7,1],[11,5],[0,8],[1,13]];
  const hojas=(x,y,d,t)=>{
    const u=cuenta(.61,1.255,t-(trio&&d<0?.073:0));
    if(u<=0||u>=1)return;
    for(let j=0;j<5;j++){
      const dir=(d||1)*(j%2?1:-1);
      ctx.save();
      ctx.translate(x+dir*(26+16*j)*u,y+12+u*(32+j*15));
      ctx.rotate(dir*(3.9*u+.86*j));
      ctx.globalAlpha=.86*Math.sin(Math.PI*u);
      const escala=(.54+.16*(j%3))*(trio?.85:1);
      ctx.scale(escala,escala);
      ctx.fillStyle=j%2?'#ff7953':'#ffcc67';
      ctx.strokeStyle='#ffeda0';ctx.lineWidth=1.3;
      ctx.beginPath();ctx.moveTo(0,8);
      for(const [px,py] of arce)ctx.lineTo(px,py);
      ctx.fill();ctx.stroke();ctx.restore();
    }
  };
  const sello=(x,y,t)=>{
    // Cinco lazadas, desde el punto preciso de encuentro de las palmas
    // o el hocico. Se abre después del destello, sin tapar las miradas.
    const k=cuenta(.62,.83,t)-cuenta(1.04,1.26,t);
    if(k<=0)return;
    const escala=k*(trio?.69:.91);
    ctx.save();ctx.translate(x,y-37*cuenta(.66,1.25,t));ctx.rotate(.38*(1-k));
    ctx.scale(escala,escala);ctx.globalAlpha=k;ctx.lineWidth=2;ctx.strokeStyle='#ffe9a9';
    for(let i=0;i<5;i++){
      ctx.rotate(Math.PI*2/5);
      ctx.fillStyle=i%2?'#db385e':'#f56b73';
      ctx.beginPath();ctx.moveTo(0,0);
      ctx.bezierCurveTo(-17,-14,-6,-24,0,-19);
      ctx.bezierCurveTo(6,-24,17,-14,0,0);
      ctx.fill();ctx.stroke();
    }
    chispa(0,0,12,.14,'#fff3b1');ctx.restore();
  };
  const toma=(a,t,toque,apoyo)=>{
    const {modelo,u,lado:d}=a, atras=!d;
    const inclina=venia(t,d);
    // El de la izquierda ofrece el relevo. El de la derecha lo devuelve
    // una décima después. La pareja aterriza sobre el mismo compás.
    const aviso=t-(d<0?.106:0);
    const senal=eco ? cuenta(.01,.13,aviso)-cuenta(.15,.32,aviso) : 0;
    const patita=eco ? cuenta(.79,1.02,aviso)-cuenta(1.09,1.30,aviso) : 0;
    const cabeza=cuenta(.02,.44,t)-(pacto?cuenta(1.04,1.39,t):cuenta(.84,1.27,t));
    const entrada=cuenta(.03,.4,t), salida=cuenta(.82,1.32,t);
    const alzar=cuenta(.18,.55,t)-(pacto?cuenta(1.05,1.41,t):cuenta(.73,1.21,t));
    const acerca=cuenta(.24,.595,t)-(pacto?cuenta(1.04,1.4,t):cuenta(.67,1.03,t));
    const vuelo=cuenta(.25,.58,t)-cuenta(.67,.97,t);
    const h=(u.h||1.4)*modelo.scale.y;
    modelo.getWorldPosition(centro);
    if(conjunto)a.mundo.copy(modelo.matrixWorld);
    frente.set(0,0,1).transformDirection(modelo.matrixWorld);
    if (u.flyer && u.retrato) {
      u.retrato(centro,frente,boca);
      // El hocico está en un extremo. Retroceder el punto de mira por el
      // lomo para que quepan también el penacho y la cola en el encuadre.
      centro.addScaledVector(frente,-h*.88);
      centro.y-=h*.19;
    } else {
      centro.y+=h*.51;
      if(u.ojosMundo){u.ojosMundo(boca);boca.addScaledVector(frente,h*.105);boca.y-=h*.157;}
      else boca.copy(centro).addScaledVector(frente,h*.19).addScaledVector(eje.set(0,1,0),h*.135);
    }
    const unido=abrazo(t);
    // Un aliado estrecha el abrazo y el otro contesta. La palma hace
    // una caricia corta a la espalda. El codo le sigue, sin escalar ni
    // trasladar dedos. Esperar a que ya haya pasado el choque de manos.
    const estrecha=unido*(cuenta(.79,.93,aviso)-cuenta(.94,1.10,aviso));
    const acaricia=unido*(cuenta(.86,.991,aviso)-cuenta(1.01,1.17,aviso));
    const giro=d*((u.flyer ? .72 : solo ? .52 : .16)+(u.flyer ? .08 : .25)*cabeza-.28*unido);
    const angulo=Math.atan2(frente.x,frente.z)-giro;
    const dist=h*retroceso*(u.flyer?3.72:2.57);
    cam.position.set(centro.x+Math.sin(angulo)*dist,centro.y+.075*h,centro.z+Math.cos(angulo)*dist);
    cam.lookAt(centro);
    sol.position.set(Math.sin(angulo-.75),1.14,Math.cos(angulo-.75));
    borde.position.set(Math.sin(angulo+2.2),.81,Math.cos(angulo+2.2));
    borde.intensity=1.23+toque;
    const tam=trio ? (atras?390:425) : solo ? (u.flyer?610:532) : 506;
    let x=460-d*(solo?203:(trio?293:u.flyer?197:221)+27*(1-entrada)+9*salida);
    let y=(trio?284:246)+10*apoyo-(atras?57:33)*vuelo+(u.flyer?31:0);
    for(const [hueso,q] of a.original)q.copy(hueso.quaternion);
    try {
      if(a.rig){
        modelo.getWorldQuaternion(mundo);
        const manga=/^(samurai|geisha|monje|yukata)$/.test(u.pj);
        const [alcance,acento,rodeo]=a.estilo;
        // Cada uno ofrece la mano con una anticipación distinta. La
        // rotación del antebrazo absorbe el golpe antes del repliegue.
        const muestra=cuenta(.16,.43,t)-cuenta(.48,.61,t);
        const palma=cuenta(.29,.55,t)-cuenta(.63,.76,t);
        for(const m of a.manos){
          // Primero avanza el codo. La mano llega algo después y se
          // recoge antes de que termine de bajar el hombro.
          const flex=cuenta(.27,.58,t)-(pacto?cuenta(1.035,1.34,t):cuenta(.70,1.10,t));
          const eleva=impulso(t,atras?-m.d:d)*(manga?.66:1)*(junto?.15:1);
          // Aceptar el impacto con los codos, sin comprimir el guante.
          const absorbe=cuenta(.56,.635,t)-cuenta(.635,.77,t);
          const hondo=(atras?.37:.58)-.11*eleva+.095*absorbe+.07*senal;
          const ofrece=junto ? cuenta(.26,.54,t)-cuenta(.59,.84,t) : 0;
          const alto=(atras?.24:manga?.20:.29)-.13*inclina+.34*eleva-.086*absorbe+.135*ofrece
            +acento*(.76*muestra-.39*absorbe);
          // Abrir primero el codo hacia la palma. Tras el choque rodear
          // al aliado por detrás con el brazo, sin modificar la longitud.
          girar(m.codo,m.brazo,m.d*.93,alto-.19*unido+.105*estrecha,hondo-.89*unido*rodeo-.061*estrecha,Math.max(alzar,unido)*alcance);
          girar(m.palma,m.codo,m.d*.83,(atras?.31:.69)+.12*ofrece-.82*unido+.42*eleva+acento*palma+.19*acaricia,
            hondo-1.31*unido*rodeo-.055*patita-.095*acaricia,Math.max(flex,unido)*(.62+.38*alcance));
          if(margenPalma(u.pj)){
            const abre=cuenta(.26,.54,t)-cuenta(.65,1.15,t);
            palmaAbierta(m,margenPalma(u.pj)*((.102+.22*acento)*abre-.075*eleva-.057*unido));
          }
        }
        if(a.libre){
          const m=a.libre;
          const abre=cuenta(.135,.42,t)-cuenta(.58,.86,t);
          // El brazo exterior se recoge hacia el pecho al tocar
          // mejillas y se abre de nuevo al soltar al compañero.
          const recoge=cuenta(.68,.93,aviso)-cuenta(1.055,1.34,aviso);
          const hombro=.25*abre+(.46+.24*patita)*unido+.17*recoge;
          const codo=.32*abre+(.56+.29*patita)*unido;
          girar(m.codo,m.brazo,m.d*(.85-.56*recoge),.055+.24*patita,.42-.56*abre+.47*recoge,hombro);
          girar(m.palma,m.codo,m.d*(.48-.82*recoge),.48+.46*patita+.23*recoge,.81,codo);
          palmaAbierta(m,margenPalma(u.pj)*(.061*patita-.063*abre));
        }
      }
      if(a.cabeza?.isBone && a.rig){
        // El del centro responde primero a la izquierda, después a la
        // derecha. La mirada arranca antes que la cabeza en caras.js.
        const mira=d || .61*(2*cuenta(.31,.58,t)-1)*(1-cuenta(.71,.96,t));
        a.cabeza.parent.getWorldQuaternion(inversa).invert();
        eje.set(0,1,0).applyQuaternion(inversa);
        a.cabeza.quaternion.premultiply(rot.setFromAxisAngle(eje,mira*.24*cabeza));
        eje.set(0,0,1).applyQuaternion(mundo).applyQuaternion(inversa);
        const replica=t-(d<0?.064:0);
        const ladea=.062*cuenta(.08,.42,t)-.109*cuenta(.46,.71,t)+.047*cuenta(.78,1.07,t)
          -.063*unido*(cuenta(.77,.98,replica)-cuenta(1,1.17,replica));
        a.cabeza.quaternion.premultiply(rot.setFromAxisAngle(eje,mira*(ladea-.154*unido-.086*inclina)));
        if(inclina || senal || patita || estrecha){
          eje.set(1,0,0).applyQuaternion(mundo).applyQuaternion(inversa);
          a.cabeza.quaternion.premultiply(rot.setFromAxisAngle(eje,inclina*.145+senal*.121-patita*.063+.066*estrecha));
        }
      }
      if(conjunto){
        contactoGrupo(a,giro,acerca,t,unido,vuelo,apoyo);
        if(dragon(u)){
          if(u.flyer)a.fuego.copy(a.contacto);
          else a.fuego.copy(boca).applyMatrix4(a.base).applyMatrix4(a.raiz);
        }
        return;
      }
      if(a.cuerpo){
        // La cola ondula en tres dimensiones. Comprobar el encuadre sobre
        // la geometría actual de Hakuryū, que cambia de forma en pleno vuelo.
        const puntos=a.cuerpo.geometry.attributes.position;
        let limite=1;
        a.cuerpo.updateWorldMatrix(true,false);
        cam.updateMatrixWorld(true);
        for(let i=0;i<puntos.count;i+=24){
          eje.fromBufferAttribute(puntos,i).applyMatrix4(a.cuerpo.matrixWorld).project(cam);
          limite=Math.max(limite,Math.abs(eje.x)/.88,Math.abs(eje.y)/.88);
        }
        cam.zoom=1/limite;
        cam.updateProjectionMatrix();
      }
      escena.children.push(modelo);
      try {
        dibujarRetrato(vista);
      } finally { escena.children.pop(); }
      if(a.rig){
        if(acerca>0 || junto)for(const m of a.manos)proyectar(m,h);
        if(atras){
          for(const m of a.manos){
            const p=m.borde;
            juntas[m.d<0?0:1].set(x+p.x*tam*.5,y-p.y*tam*.5,0);
          }
        } else {
          const m=a.manos[0].borde;
          const junta=juntas[d>0?0:1];
          const tx=trio?junta.x:460, ty=trio?junta.y:241+14*venia(t,1);
          // Desplazar el salto, sin invadir al aliado con la cabeza ni
          // sacar las orejas del plano. Un par de píxeles de compresión.
          const alcance=Math.max(tam*(pacto?.141:.162),d*m.x*tam*.5-2.8);
          // Cerrar con una única curva. El abrazo parte del contacto
          // alcanzado, evitando retroceder primero hacia el punto inicial.
          const avanza=junto ? cuenta(.24,.595,t)*(1-cuenta(1.06,1.42,t)) : acerca;
          x+=(tx-d*alcance-x)*avanza;
          y+=(Math.max(tam*.397, Math.min(tam*.58,ty+m.y*tam*.5))-y)*avanza;
          if(unido>0){
            x+=(460-d*mejillas[u.pj]-x)*unido;
            y+=(246+3*d-5*Math.sin((t-.86)*12)-y)*unido;
          }
          a.punto.set(x+m.x*tam*.5,y-m.y*tam*.5,0);
        }
      } else if(u.flyer && !solo){
        // Hakuryū saluda con el hocico. La cola queda libre de seguir
        // su propia curva, con un margen hasta el borde del lienzo.
        manoDragon.copy(boca).project(cam);
        const junta=juntas[d>0?0:1];
        const tx=trio?junta.x:460, ty=trio?junta.y:241+14*venia(t,1);
        const nariz=manoDragon.x*tam*.5;
        x+=(tx-nariz-x)*acerca;
        y+=(Math.min(310,Math.max(176,ty+manoDragon.y*tam*.5))-y)*acerca;
        a.punto.set(x+manoDragon.x*tam*.5,y-manoDragon.y*tam*.5,0);
      } else a.punto.set(460,225,0);
      if(dragon(u)){
        boca.project(cam);
        a.fuego.set(x+boca.x*tam*.5,y-boca.y*tam*.5+(u.flyer?tam*.015:0),0);
      }
      ctx.fillStyle='#2e122580';ctx.beginPath();
      ctx.ellipse(x,atras?390:436,(124-30*toque)*(trio ? .76:1),13,0,0,Math.PI*2);ctx.fill();
      copiarRetrato(vista,ctx,x-tam/2,y-tam/2,tam,tam);
    } finally {
      if(a.cuerpo){cam.zoom=1;cam.updateProjectionMatrix();}
      if(!conjunto)restaurar(a);
    }
  };
  const restaurar=a=>{
    for(const [hueso,q] of a.original)hueso.quaternion.copy(q);
    if(a.mundo)a.modelo.matrixWorld.copy(a.mundo);
    a.modelo.updateMatrixWorld(true);
  };
  const cerrar=()=>{
    if(conjunto){
      cam.aspect=1;cam.updateProjectionMatrix();
      if(!r.getContext().isContextLost())areaRetrato(vista,352,352);
    }
    lienzo.remove();
    lienzo.width=lienzo.height=1;
    for(const a of actores) {
      a.u.gaze=a.mirada;
      a.u.saludoEquipo?.(null);
      if(a.u.flyer)a.u.hold=a.postura;
    }
  };
  // Los dos compañeros fijan la palma antes de la palmada. Cada uno
  // recupera la mirada a su ritmo, incluso si hay un tercero en el centro.
  const miradas=actores.map(a=>/^(samurai|monje|buda|zumian|hakuryu)$/.test(a.u.pj)?.105:
    /^(neko|kitsune|fenix|kappa)$/.test(a.u.pj)?.025:.062);
  let inicio=false, golpe=false;
  const pintar=t=>{
    if(t>1.42)return false;
    if(!inicio){
      inicio=true;
      for(const a of actores){
        if(a.u.flyer)a.u.hold=true;
        a.u.act?.(a.u.flyer?'fist':a.rig?'orgullo':a.u.festejo?.()||'cheer',1.42);
        a.u.mood?.('win',1.42);
      }
    }
    const toque=cuenta(.52,.62,t)-cuenta(.67,.96,t);
    const apoyo=cuenta(.08,.23,t)-cuenta(.23,.32,t)+cuenta(.82,.96,t)-cuenta(.96,1.18,t);
    ctx.clearRect(0,0,ancho,alto);
    // Tablado lacado y dos hilos de oro. Las sombras se recogen al despegar.
    const tarima=ctx.createLinearGradient(0,372,0,482);
    tarima.addColorStop(0,'#ba5554');tarima.addColorStop(.52,'#e0664e');tarima.addColorStop(1,'#b43245');
    const tabla=(y,h,relleno,ancho)=>{
      ctx.beginPath();ctx.ellipse(460,y,396,h,0,0,Math.PI*2);
      ctx.fillStyle=relleno;ctx.fill();
      ctx.strokeStyle='#ffce77';ctx.lineWidth=ancho;ctx.stroke();
    };
    tabla(437,54,'#5e2338',2);
    tabla(424,54,tarima,4);
    tabla(424,47,'#e56c4410',1);
    foco(460,257,300,'#ffb75575');
    if(!solo)lazosEquipo(ctx,t,actores,eco,junto);
    for(let j=0;j<actores.length;j++){
      const a=actores[j],u=t-miradas[j],baja=venia(t,a.lado),junta=abrazo(t);
      const busca=cuenta(.16,.39,u)-cuenta(.39,.52,t);
      const asiente=cuenta(.72,.86,u)-cuenta(.86,1.03,u);
      const vuelve=cuenta(1.03,1.17,u)-cuenta(1.17,1.31,u);
      a.u.gaze=.19*toque-.34*apoyo-.31*baja+(solo?0:
        (-.09*busca-.106*asiente+.082*vuelve)*(1-junta)*(1-baja));
      if(!solo)a.u.saludoEquipo?.(t,a.lado,junta,baja,eco,miradas[j]);
    }
    if(conjunto){
      let iniciadas=0;
      try{
        for(let j=actores.length-1;j>=0;j--){iniciadas++;toma(actores[j],t,toque,apoyo);}
        rendirGrupo(t,toque);
        for(const a of actores)if(dragon(a.u)){
          const f=a.fuego.project(cam);f.set((1+f.x)*460,(1-f.y)*250,0);
        }
      } finally {
        for(let i=actores.length-iniciadas;i<actores.length;i++)restaurar(actores[i]);
      }
    }else for(let i=actores.length-1;i>=0;i--)toma(actores[i],t,toque,apoyo);
    if(!solo && t>.54 && t<1.12){
      ctx.save();ctx.globalAlpha=1-.9*abrazo(t);
      const p=(t-.54)/.58,k=1-p;
      const x=(actores[0].punto.x+actores[1].punto.x)/2;
      const y=trio?296:(actores[0].punto.y+actores[1].punto.y)/2;
      if(!golpe&&t>=.6){golpe=true;tone(1070,0,.095,'sine',.058,1430);}
      for (const lado of trio?[-1,1]:[0]){
        const p1=actores[lado>0?1:0].punto, p2=trio?juntas[lado>0?1:0]:actores[1].punto;
        const cx=.5*(p1.x+p2.x), cy=.5*(p1.y+p2.y);
        // Dejar libre la unión de los dedos. La luz salta por fuera
        // del contacto, sin cubrirlo en el instante de la palmada.
        foco(cx,cy,38*toque,'#ffe9994a');
        chispa(cx-7,cy-26,11*toque,.2,'#fffdee');
        chispa(cx+7,cy+25,9*toque,.2,'#fffdee');
      }
      for(let j=0;j<18;j++){
        const ang=j*Math.PI/9+t*.2, s=(50+j%3*26)*(1-k*k)+(trio?122:30);
        chispa(x+Math.cos(ang)*s,y+Math.sin(ang)*s,Math.sin(Math.PI*p)*(7+j%4*4),ang,
          j%2?'#ffffcb':'#ffbe45');
      }
      ctx.restore();
    }
    if(pacto && t>.62 && t<1.26){
      const a=actores[0].punto,b=actores[1].punto;
      if(trio)for(let i=0;i<2;i++){
        const p=actores[i].punto,j=juntas[i];
        hojas((p.x+j.x)/2,(p.y+j.y)/2,i?-1:1,t);
        sello((p.x+j.x)/2,(p.y+j.y)/2,t);
      }else {
        hojas((a.x+b.x)/2,(a.y+b.y)/2,1,t);
        sello((a.x+b.x)/2,(a.y+b.y)/2,t);
      }
    }
    if(junto && t>.74) {
      const k=cuenta(.74,.97,t)-cuenta(1.17,1.37,t);
      if(k>0)abrazoCorto(460,97-30*k,k);
    }
    const llama=actores.find(a=>dragon(a.u));
    if(llama)estrella(llama,t);
    lienzo.style.opacity=cuenta(0,.14,t)-cuenta(1.15,1.42,t);
    return true;
  };
  return {pintar,cerrar};
};

// Retratos de los jugadores del tablero. Una sola superficie pequeña para los
// cuatro puestos. No se vuelve a descargar, clonar ni reparentar el esqueleto.
// Cada participante agota sus cuatro gestos antes de repetir. La semilla
// de esta mezcla es visual y no consume tiradas ni cambia la CPU.
const recuerdos = new WeakMap();
const nuevoGesto = (jugador, ocupados) => {
  let bolsa=recuerdos.get(jugador);
  if(!bolsa){
    bolsa={cola:[],ultimo:-1,sal:performance.now()*1000>>>0};
    for(const c of jugador.c?.pj||'')bolsa.sal=Math.imul(bolsa.sal^c.charCodeAt(0),16777619);
    recuerdos.set(jugador,bolsa);
  }
  const azar=()=>((bolsa.sal=Math.imul(bolsa.sal,1664525)+1013904223>>>0)/4294967296);
  const {cola,ultimo}=bolsa;
  if(!cola.length)cola.push(0,1,2,3);
  let libres=cola.filter(v=>v!==ultimo&&!ocupados.has(v));
  // Si el último de la bolsa ya está en escena, adelantar otro gesto y
  // conservar el pendiente para la siguiente ocasión.
  if(!libres.length)libres=[0,1,2,3].filter(v=>v!==ultimo&&!ocupados.has(v));
  const estilo=libres[Math.floor(azar()*libres.length)];
  const i=cola.indexOf(estilo);
  if(i>=0)cola.splice(i,1);
  bolsa.ultimo=estilo;
  ocupados.add(estilo);
  return {estilo,signo:azar()<.5?-1:1,demora:azar()*.09,giro:0,lado:0,vistaX:0};
};
const consuelo = (r,t,curva) => {
  const u=Math.max(0,t-r.demora),s=r.signo;
  const pulso=(a,b,c)=>curva((u-a)/(b-a))-curva((u-b)/(c-b));
  const aire=pulso(.03,.36,.96),vuelve=pulso(.78,1.16,1.44);
  // Ambos ojos se cierran después de leer la reacción. La demora del
  // gesto y la inclinación de cabeza comparten el mismo reloj.
  const pausa=.56+.03*r.estilo;
  r.cerrar=curva((u-pausa)/.104)-curva((u-pausa-.192)/.156);
  r.lado=0;r.giro=0;r.vistaX=0;
  if(r.estilo===0){
    // Negación corta. El mentón baja primero y el segundo giro se apaga.
    r.giro=s*(.128*pulso(.07,.285,.485)-.106*pulso(.32,.565,.835)+.039*pulso(.64,.85,1.09));
    r.lado=s*.077*aire;
    r.vistaX=s*.051*(pulso(.02,.16,.39)-pulso(.25,.45,.75));
    return -.43*aire+.16*vuelve;
  }
  if(r.estilo===1){
    // Mirar al vecino de reojo, con los ojos por delante del cuello.
    r.vistaX=s*.126*pulso(.015,.21,.62);
    r.giro=s*.128*pulso(.12,.48,.93);r.lado=-s*.102*pulso(.22,.55,1.04);
    return -.24*aire+.19*vuelve;
  }
  if(r.estilo===2){
    // Soltar el aire, ceder los hombros y volver a erguirse.
    r.lado=s*.05*aire;
    return .11*pulso(0,.14,.32)-.64*pulso(.14,.59,1.08)+.094*vuelve;
  }
  // Un instante de duda y un asentimiento para la próxima ronda.
  r.lado=s*.086*pulso(.04,.29,.63);
  return -.29*aire+.22*pulso(.54,.79,.96)-.22*pulso(.87,1.05,1.29)+.1*vuelve;
};

// Cada participante alterna las viñetas en su propio orden. La selección
// se hace una vez al abrir el podio y nunca consume azar de los dados.
const turnosDeTinta=new WeakMap();
const emocionPodio=(p,gana,saluda,animo)=>{
  let n=turnosDeTinta.get(p);
  if(n==null){
    n=0;
    for(const c of p.c?.pj||'')n=(n*31+c.charCodeAt(0))%8;
  }
  turnosDeTinta.set(p,n+1);
  if(gana || saluda)return n%3===1?0:1;
  if(!animo)return 0;
  // Un gesto sencillo entre las reacciones más teatrales.
  const tipo=[2,6,0,3,5,0,4,0][n%8];
  return p.c?.pj==='tengu' && animo.estilo===1 ? 0 : tipo;
};
const caraPodio=(tipo,gesto)=>{
  if(gesto==='gana')return 'win';
  if(gesto==='saluda')return 'smile';
  return ['sad','ilusion','ilusion','angry','sad','ilusion','sad'][tipo]||'sad';
};
// La referencia la dan los centros de los ojos. La posición sigue la
// inclinación y la escala del rostro incluso con el retrato en movimiento.
const anclarSigno=(r,u,cam,a,b)=>{
  r.escala=0;
  if(!u.sienes)return;
  u.sienes(a,b);a.project(cam);b.project(cam);
  if(a.x>b.x){const aux=a;a=b;b=aux;}
  const dx=(b.x-a.x)*160,dy=(a.y-b.y)*160;
  const separacion=Math.hypot(dx,dy);
  if(!Number.isFinite(separacion)||separacion<9)return;
  r.x=160+(a.x+b.x)*80;r.y=160-(a.y+b.y)*80;
  r.angulo=Math.atan2(dy,dx);r.escala=Math.min(1.25,separacion/75);
};
// Manpu del podio. Un acento por gesto. No abre una escena auxiliar.
const manpu = (c,lado,r,t,tipo=0) => {
  if(!r.escala)return;
  const estilo=tipo===2 ? 0 : tipo===3 ? 4 : tipo===4 ? 5 : tipo===5 ? 3 : tipo===6 ? 1 : r.estilo;
  const inicio=estilo===2?.38:estilo===1?.20:.15;
  const fase=(t-r.demora-inicio)/.59;
  if(!(fase>0 && fase<1))return;
  const suave=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
  const sale=suave((fase-.66)/.34),k=suave(fase/.27);
  const tam=(.61+.39*k+.13*Math.sin(Math.PI*suave(fase/.46))-.18*sale);
  const s=r.signo;
  // La gota de susto nace en la frente. La de apuro se desliza
  // por debajo del ojo. Nunca cruzan la línea de los párpados.
  const frente=tipo===2;
  const dx=frente?41:estilo===2?35+fase*16:estilo===1?45:estilo===5?38:estilo===4?48:estilo===0?50:52;
  const y=frente?-47+8*fase:estilo===0?30+4*fase*fase:estilo===1?-32+7*fase:estilo===2?30-9*fase:estilo===5?17+20*fase:-35;
  c.save();
  c.translate(lado*r.x/320,lado*r.y/320);
  c.rotate(r.angulo||0);
  const base=r.escala*lado/320;
  c.scale(-s*base,base);
  c.translate(dx,y);
  const z=tam*(estilo===0?.51:estilo===5?.49:.68);
  c.scale(z,z);
  c.globalAlpha*=suave(fase/.13)*(1-sale);
  c.lineCap='round';c.lineJoin='round';
  const pintar=(color,borde='#362346',ancho=3.2)=>{
    c.fillStyle=color;c.fill();c.strokeStyle=borde;c.lineWidth=ancho;c.stroke();
  };
  if(estilo===4){
    // Ceño de tinta, cuatro trazos que se tensan y se relajan.
    c.rotate(-.27+.11*k);
    for(let j=0;j<4;j++){
      c.beginPath();c.moveTo(2,-17);c.quadraticCurveTo(2,-2,17,-2);
      c.lineWidth=8;c.strokeStyle='#fff1ca';c.stroke();
      c.lineWidth=4.8;c.strokeStyle='#b62b46';c.stroke();c.rotate(Math.PI/2);
    }
  }else if(estilo===0||estilo===5){
    c.rotate(estilo===0?-.25+.22*fase:0);
    const agua=c.createLinearGradient(-6,-20,5,22);
    agua.addColorStop(0,'#e2feff');agua.addColorStop(.42,'#67ddff');agua.addColorStop(1,'#3982ee');
    c.beginPath();c.moveTo(-3,-25);
    c.bezierCurveTo(-5,-16,-16,-4,-16,6);c.bezierCurveTo(-16,26,15,26,15,6);
    c.bezierCurveTo(15,-5,4,-12,-3,-25);c.closePath();pintar(agua,'#23386a');
    c.fillStyle='white';c.beginPath();c.ellipse(-7,2,3.2,6,.29,0,Math.PI*2);c.fill();
    c.beginPath();c.arc(-5,11,1.8,0,Math.PI*2);c.fill();
  }else if(estilo===1){
    c.rotate(.16);
    for(let i=0;i<3;i++){
      const largo=[24,34,19][i]*suave((fase-.074*i)/.25);
      if(largo<2)continue;
      const x=10*i-10;
      c.beginPath();c.moveTo(x-3,-16);c.quadraticCurveTo(x,-20,x+3,-16);
      c.lineTo(x+1,-16+largo);c.quadraticCurveTo(x,-13+largo,x-1,-16+largo);c.closePath();
      pintar(['#c7a4ff','#9989ff','#9dd7ff'][i],'#312259',2.7);
    }
  }else if(estilo===2){
    c.rotate(-.24);
    c.beginPath();c.moveTo(-22,3);c.quadraticCurveTo(-15,1,-11,-4);
    c.bezierCurveTo(-12,-18,4,-21,10,-13);c.bezierCurveTo(25,-16,28,1,18,5);
    c.bezierCurveTo(19,18,3,20,-2,11);c.quadraticCurveTo(-7,5,-22,3);
    c.closePath();pintar('#fff6e6');
    c.strokeStyle='#e5b8b1';c.lineWidth=3;c.beginPath();c.moveTo(4,9);c.quadraticCurveTo(11,14,12,6);c.stroke();
  }else{
    c.rotate(-.22+.24*k);
    for(let i=0;i<3;i++){
      const largo=(i===1?31:21)*suave((fase-.04*i)/.21);
      if(largo<3)continue;
      c.save();c.rotate((i-1)*.63);
      c.beginPath();c.moveTo(1,0);c.lineTo(largo,-5);c.lineTo(largo+2,4);c.closePath();
      pintar(i===1?'#fff6af':'#ffbc60','#48253c',3);c.restore();
    }
  }
  c.restore();
};

// El rostro se mantiene en movimiento entre el arranque y el parpadeo.
// Dos rampas de 80 ms enlazan el gesto con su velocidad normal.
const extraRetrato = 1.5;
const compasRetrato = segundos => {
  const inicio=.30, fin=.56, rampa=.08;
  if(segundos<=inicio)return segundos;
  if(segundos>=fin+extraRetrato)return segundos-extraRetrato;
  const avance=segundos-inicio, resto=fin+extraRetrato-segundos;
  const lento=(fin-inicio-rampa)/(fin-inicio+extraRetrato-rampa);
  const borde=t=>t-(1-lento)*t*t/(2*rampa);
  if(avance<rampa)return inicio+borde(avance);
  if(resto<rampa)return fin-borde(resto);
  return inicio+borde(rampa)+(avance-rampa)*lento;
};

// Todos los planos usan los huesos y las proporciones del propio peón.
// Guardamos la pose al entrar en cada toma, incluso si un cambio de
// orientación o la pérdida del contexto interrumpe la presentación.
const poseEstudio=(modelo,u)=>{
  const huesos={},base=[];
  if(!u.flyer)modelo.traverse(b=>{
    if(b.isBone && /^(Spine|Head|(Left|Right)(ForeArm|Arm|Hand))$/.test(b.name)){
      huesos[b.name]=b;
      base.push([b,b.quaternion.clone()]);
    }
  });
  return {modelo,huesos,base,perfil:retos[u.pj],voz:{}};
};

// Dar un segundo acento una vez que el puño desciende, en lugar de
// congelar la cara durante los 1,5 s adicionales. Se usa tiempo real
// para el cuerpo y el reloj del retrato sólo para el dibujo del gesto.
const compasFinal=(f,t)=>{
  const r=f.papel;
  const [estilo,demora,cabeza,energia,risa]=r.perfil;
  const gana=f.gesto==='gana', pierde=f.gesto==='animo';
  const d=r.d, u=t-demora;
  const toma=cuenta(.08,.27,u)-cuenta(.31,.60,u);
  const alto=cuenta(.26,.67,u)-cuenta(.81,1.31,u);
  const mira=cuenta(1.03,1.41,u)-cuenta(1.96,2.49,u);
  const eco=cuenta(1.45,1.81,u)-cuenta(1.96,2.49,u);
  const rinde=cuenta(2.02,2.37,u)-cuenta(2.46,2.91,u);
  const patita=estilo==='patita'||estilo==='abanico';
  const solemne=estilo==='reverencia'||estilo==='palmas';
  const lado=gana&&!f.igual?(f.sentido||1):d;
  const pecho=f.vuelve?1.28:gana?.85:.56;
  const respuesta=pierde?rinde:eco;
  // En una remontada el mentón se recoge, se alza y el jugador suspira.
  // En empate cada pareja se busca y contesta con un cabeceo en espejo.
  r.peso=pierde?.37*toma+.44*rinde-.22*eco:
    f.vuelve?.62*toma-.55*alto+.29*eco:f.igual?.28*mira-.16*eco:.16*toma;
  r.giro=lado*(pierde?.085*rinde:f.igual?.18*alto+.088*mira:.092*mira-.041*eco);
  r.ladeo=lado*(patita?.097:.044)*(pierde?-rinde:f.vuelve?-toma+eco:alto-.67*mira);
  r.cabeza=cabeza*(pierde?.6*rinde-.33*eco:f.vuelve?.77*toma-.58*alto+.45*eco:
    f.igual?.59*eco:.31*toma-.36*mira+.19*eco);
  // Las patas que se abren al celebrar y las alas que dan las gracias
  // regresan en orden inverso. La muñeca es la última en asentarse.
  r.brazo=energia*(pierde?.18*rinde:.36*pecho*mira);
  r.antebrazo=energia*(pierde?.22*rinde:.49*pecho*eco);
  r.segundo=patita?.22*respuesta:0;
  r.mano=.26*respuesta;
  r.palma=.07*respuesta*(patita?1:.42);
  r.orbita=lado*(pierde?.069*rinde-.025*toma:f.igual?.117*alto-.047*mira:
    f.vuelve?.165*toma-.148*alto+.066*mira:.095*mira-.033*alto);
  r.tilt=(pierde?.085*alto-.062*rinde:f.vuelve?.097*toma-.129*alto:
    f.igual?.061*eco:-.053*mira)*energia;
  r.luz=pierde?.51*rinde:f.vuelve?1.31*alto:f.igual?.54*alto:.42*mira;
  r.voz.ojos=lado*(pierde?.11*rinde:f.igual?.14*alto+.1*mira:.088*mira);
  r.voz.brillo=f.vuelve?alto:0;
  r.voz.cierre=pierde?0:(solemne?.72:.38)*eco;
  r.voz.risa=(.6+.4*risa)*respuesta;
  r.voz.alivio=f.vuelve?eco:0;
};

// Un abanico de papel recortado. Se abre por pliegues en la remontada,
// desde el compañero en el empate y al recuperar el ánimo si se pierde.
// El dibujo queda siempre detrás del peón, en su lienzo de retrato.
const abanicoFinal=(c,lado,f,t)=>{
  const pierde=f.gesto==='animo';
  const u=t-f.papel.perfil[1]-(pierde?1.96:f.igual?.19:f.vuelve?.08:.43);
  const k=cuenta(0,.52,u)-cuenta(pierde?.62:.92,pierde?.98:1.53,u);
  if(k<=0)return;
  const color=firmas[f.u.pj]?.[1]||'#ffdc6b';
  const fondo=pierde?'#4da7ad':f.vuelve?'#bb2440':f.igual?'#4553af':'#b46c32';
  const d=f.papel.d;
  c.save();c.scale(lado/320,lado/320);c.translate(160,179);
  c.globalAlpha=k*(f.vuelve?.91:f.igual?.78:.58);
  const alas=f.igual?1:2;
  for(let n=0;n<alas;n++){
    c.save();c.scale(n?-d:d,1);
    const delta=.153*k;
    c.lineWidth=1.25;
    for(let j=0;j<9;j++){
      const a=-Math.PI/2+delta*j;
      const x=Math.cos(a),y=Math.sin(a), x2=Math.cos(a+delta),y2=Math.sin(a+delta);
      const r=135+4*(j%2);
      c.beginPath();c.moveTo(0,0);c.lineTo(x*r,y*r);c.lineTo(x2*(274-r),y2*(274-r));c.closePath();
      c.fillStyle=fondo;c.fill();
      const tinta=c.globalAlpha;
      c.globalAlpha=tinta*(j%2?.12:.55);c.fillStyle=color;c.fill();
      c.globalAlpha=tinta;
      c.strokeStyle='#ffd783';c.stroke();
      c.beginPath();c.moveTo(120*x,120*y);c.lineTo(120*x2,120*y2);c.stroke();
      c.beginPath();c.moveTo(131*x,131*y);c.lineTo(131*x2,131*y2);c.stroke();
      const centro=a+.5*delta;
      c.fillStyle='#fff5c4';c.beginPath();
      c.arc(125*Math.cos(centro),125*Math.sin(centro),2.1*k,0,Math.PI*2);c.fill();
    }
    c.restore();
  }
  c.restore();
};

const retratos = (panel, rows, delay, inicio, equipos, motivo, reunir, felicita) => {
  const TH = window.THREE, partida = G._fz && G._fz();
  if (!TH || !partida || !partida.pl) return;
  const usados = new Set(), ocupados = new Set(), cuadros = panel.querySelectorAll('.fzr-pop');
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
    // En un duelo el segundo puesto es una derrota. Con tres o cuatro
    // participantes, conservar el saludo de plata y el de un buen rival.
    const saluda = rows.length>2 && rows[i] === felicita;
    const gesto = rank === 0 ? 'gana' : saluda || (rows.length>2 && rank === 1 && !equipos) ? 'saluda' : 'animo';
    // Los empates comparten la pose de orgullo. Los equipos se abren en espejo.
    // Una remontada y una racha cambian la mano, sin consumir azar de partida.
    const variante = motivo === 'empate' ? 2 : motivo === 'equipo' ? i%2 :
      motivo === 'revancha' || motivo === 'remontada' ? 1 : motivo === 'racha' ? (partida.round || 0)%2 : 0;
    const animo = gesto==='animo' && (planos[u.pj] || u.flyer) && window.localStorage?.kFzVida!=='0'
      ? nuevoGesto(p,ocupados) : null;
    const tinta=window.localStorage?.kFzVida==='0'?0:emocionPodio(p,gesto==='gana',saluda,animo);
    const papel=retos[u.pj] && window.localStorage?.kFzVida!=='0' ? poseEstudio(modelo,u) : null;
    if(papel)papel.d=motivo==='empate'?(i%2?-1:1):rank===0?1:-1;
    const vuelve=rank===0 && motivo==='remontada',igual=rank===0 && motivo==='empate';
    lista.push({ modelo, u, caja, canvas, ctx, gesto, variante, animo, tinta, papel, vuelve, igual, anterior:u.consuelo, felicita:saluda, espera: delay(rank), mirada: u.gaze, postura: u.hold });
  });
  if (!lista.length) return;
  // Medir sin la escala de entrada. Muestreo extra limitado a cuatro
  // lienzos 2D y una sola superficie WebGL compartida, incluso en Retina.
  const ancho = Math.max(...lista.map(f => f.caja.offsetWidth));
  const lado = reunir ? 352 : Math.min(352, Math.max(192, Math.ceil(ancho * Math.min(2, window.devicePixelRatio || 1))));
  const volumen = 1 / Math.sqrt(Math.max(1, lista.filter(f => f.gesto === 'gana').length));
  const vista = reunir ? partida.st.podio : estudio(partida.st, TH, lado);
  if (!vista) return;
  if(vista.compartido && partida.st.panelPodio!==panel)return;
  const { r, escena, cam, sol, borde } = vista;
  const boca = new TH.Vector3(), hocico = new TH.Vector3();
  const centro = new TH.Vector3(), frente = new TH.Vector3();
  const curva = x => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
  let duo = reunir ? encuentro(panel, lista, vista, TH) : null;
  const sienA=new TH.Vector3(),sienB=new TH.Vector3();
  const posar=posarReto(TH);
  const devolver=f=>{
    if(f.papel && f.u.finalFiesta===f.papel.voz)delete f.u.finalFiesta;
    f.u.vigneta?.(0,0,0);
    f.u.gaze=f.mirada;
    if(f.u.flyer)f.u.hold=f.postura;
    if(f.animo && f.u.consuelo===f.animo){
      if(f.anterior)f.u.consuelo=f.anterior;
      else delete f.u.consuelo;
    }
  };
  const limpiar = () => {
    duo?.cerrar();
    lista.forEach(f => { if (f.activo && !f.fin) devolver(f); });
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
      if (duo) {
        if(duo.pintar((ahora-inicio)/1000)){
          requestAnimationFrame(pintar);
          return;
        }
        duo.cerrar();
        duo=null;
      }
      for (const f of lista) {
        const segundos = (ahora - inicio - f.espera) / 1000;
        const rostro = compasRetrato(segundos);
        // Los saludos, sonidos y efectos de victoria conservan el ritmo del clip corporal.
        const t = f.animo ? rostro : segundos;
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
            if(gana || saluda || !f.animo)u.act?.(gana ? 'fist' : saluda ? 'wave' : 'bow', 1.48);
          }
          else if (u.act) {
            // Neko despeja la mano de su cola al celebrar por la izquierda.
            const triunfo = (gana && u.festejo?.(f.variante)) || (u.pj === 'neko' ? 'triunfoL' : 'triunfoR');
            f.sentido = triunfo === 'triunfoL' ? 1 : -1;
            if (gana) u.act(u.has && u.has(triunfo) ? triunfo : u.has && u.has('fist') ? 'fist' : 'cheer', 1.6);
            else if (saluda && u.has && u.has('wave')) u.act('wave', 1.1);
            else if (f.felicita && u.has?.('orgullo')) u.act('orgullo',1.38);
            else if (!saluda && !f.animo && u.has?.('bow') && ['samurai','monje','geisha'].includes(u.pj)) u.act('bow', 1.12);
          }
          if (u.mood) u.mood(caraPodio(f.tinta,gesto), (gana ? 1.86 : saluda ? 1.5 : .76) + (gana || saluda || f.animo ? extraRetrato : 0));
        }
        // Anticipación, impulso a los 590 ms y reposo. El encuadre
        // acompaña al brazo hasta que pasa el acento del clip de 1,6 s.
        const prep = curva(t/.21)*(1-curva((t-.21)/.26));
        const entrada = curva((t-.14)/.46), vuelve = curva((t-.8)/.78);
        const saludo = Math.sin(Math.PI*curva(t/1.15));
        const arco = entrada-vuelve;
        if (!gana && !saluda && !f.recupera && t >= .82+(f.animo?.demora||0)) {
          f.recupera = true;
          u.mood?.('smile',.9);
        }
        // Asentir después del saludo y recuperar la mirada tras el disgusto.
        // Solo se anima la intención de la mirada a través del rig de cada peón.
        const responde = Math.sin(Math.PI * curva((t - .83) / .65));
        if(f.animo)u.consuelo=f.animo;
        u.gaze = f.animo ? consuelo(f.animo,t,curva) : gana ? -.17*prep + .38*saludo - .12*responde :
          saluda ? -.38*saludo + .17*responde : -.74*arco + .32*responde;
        const papel=f.papel;
        if(papel){
          compasFinal(f,segundos);
          u.finalFiesta=papel.voz;
        }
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
        const giro = (f.felicita ? .45*saludo : 0) + barrido + perfil * (.55 + .45 * vuelve) + (f.sentido || 1)*(.16*(1-entrada)-.036*arco);
        // Dejar que el hocico de Hakuryū se aparte ligeramente del eje.
        // El seguimiento exacto del cuello compensaría su negación.
        const angulo = Math.atan2(frente.x, frente.z) + (u.flyer ? .465+.074*arco-.52*(f.animo?.giro||0) : giro)
          +(papel?.orbita||0)*(u.flyer?.42:1);
        if (gana && !u.flyer) {
          const margen = h * .045 * (f.sentido || 1) * arco;
          centro.x += Math.cos(angulo) * margen;
          centro.z -= Math.sin(angulo) * margen;
        }
        // Dejar aire para las orejas. En la celebración el puño necesita
        // algo más de espacio que en la reacción del segundo y tercer puesto.
        const margenCabeza = u.flyer ? .95 : (gana ? .97 : .935) + .022*prep - .045*entrada;
        if(!u.flyer)centro.y+=h*(.024+.023*entrada);
        const distancia = h * retroceso * ajuste * margenCabeza * (.055*prep + (u.flyer ? 2.12-.37*entrada-.075*vuelve :
          gana ? 2.38-.19*entrada-.16*vuelve+.11*arco*acento :
          saluda ? 2.47-.18*entrada-.22*vuelve : 2.44-.13*entrada-.20*vuelve));
        cam.position.set(centro.x + Math.sin(angulo) * distancia, centro.y + h * (.1 + (papel?.tilt||0) - (u.pj==='samurai' && !gana ? .385*entrada : 0) + (u.flyer ? 0 : acento*(.08*prep-.21*arco))) + (u.flyer ? frente.y * distancia : 0), centro.z + Math.cos(angulo) * distancia);
        cam.lookAt(centro);
        sol.position.set(Math.sin(angulo - .69), 1.05, Math.cos(angulo - .69));
        borde.position.set(Math.sin(angulo + 2.29), .64, Math.cos(angulo + 2.29));
        borde.intensity = 1.18 + (gana ? .85 * arco : .22 * saludo) + (papel?.luz||0);
        const instante=rostro-(f.animo?.demora||0);
        const tinta=f.tinta===1?curva((t-.21)/.17)*(1-curva((rostro-.63)/.24)):
          curva((instante-.083)/.10)*(1-curva((instante-.48)/.21));
        u.vigneta?.(f.tinta,tinta,f.animo?.signo||1);
        escena.children.push(modelo);
        if(papel)for(const [b,q] of papel.base)q.copy(b.quaternion);
        try {
          if(papel?.base.length)posar(papel);
          dibujarRetrato(vista);
          if(f.animo)anclarSigno(f.animo,u,cam,sienA,sienB);
        } finally {
          escena.children.pop();
          if(papel?.base.length){
            for(const [b,q] of papel.base)b.quaternion.copy(q);
            modelo.updateMatrixWorld(true);
          }
        }
        ctx.clearRect(0, 0, lado, lado);
        if(papel)abanicoFinal(ctx,lado,f,segundos);
        copiarRetrato(vista,ctx,0,0,lado,lado);
        if(f.animo){
          manpu(ctx,lado,f.animo,t,f.tinta);
        }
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
        f.fin = segundos >= (gana ? 1.78 : 1.58) + extraRetrato;
        if (f.fin) devolver(f);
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
// La clasificación contiene valores de desempate, milisegundos negativos
// y contadores internos. No son el número de monedas ni la marca visible.
const marcaGrupo = (id,orden,k) => {
  if (!Array.isArray(orden) || k<0 || k>=orden.length) return '';
  const cantidad=(n,uno,muchos=uno+'s')=>n+' '+(n===1?uno:muchos);
  const decimal=(n,d=1)=>Number(n.toFixed(d)).toString().replace('.',',');
  const pts=n=>decimal(n,2)+' pts';
  const reloj=n=>n.toFixed(3).replace('.',',')+' s';
  if (id==='kusudama') return k===0?'A salvo':'Ronda '+(orden.length-k);
  const v=orden.sc?.[k];
  if (!Number.isFinite(v)) return '';
  switch (id) {
    case 'impulso': return orden.marcas?.[k] || '';
    case 'pulso': case 'patio': case 'shuriken': case 'filo': return pts(v);
    case 'arbol': return 'Rama '+Math.ceil(v/10000);
    case 'buda': return v < -50 ? 'Sin cruzar' : reloj(-v);
    case 'caballitos': return v<=-60000?'Sin meta':reloj(-v/1000);
    case 'carritos': return v<55000?decimal(v/100)+' m':reloj((100000-v)/1000);
    case 'zabuton': return v===99?'Último cojín':'Ronda '+v;
    case 'shinkansen': return pts(Math.ceil(v/100));
    case 'pesca': return Math.ceil(v/10)+' koi';
    case 'daruma': return cantidad(v,orden.valvula ? 'punto' : 'toque');
    case 'sumo': return cantidad(Math.floor(v/100),'victoria');
    case 'kasa': return Number.isFinite(orden.aciertos?.[k]) ? cantidad(orden.aciertos[k],'acierto') : '';
    case 'sensu': return cantidad(Math.floor(v/10),'abanico');
    case 'temizu': return pts(Math.floor(v/10));
    case 'cucharon': return cantidad(Math.floor(v/10),'ritual','rituales');
    case 'bola': return v>-50000?'En pista':reloj((100000+v)/1000);
    case 'matcha': return decimal(v/100,2)+' / 100';
    case 'campana': return cantidad(Math.floor(v/10),'gong');
    case 'hanabi': return !v?'¡Exacto!':'A '+decimal(-v);
    case 'memoria': return 'Serie '+Math.floor(v%100);
    case 'kendama': return pts(Math.floor(v/1000));
    case 'toriicielo': return pts(Math.floor(v/1000000));
    case 'ojos': return pts(Math.floor(v));
    case 'zen': return cantidad(v,'zona');
    case 'taru': return pts(Math.floor(v/10000));
    case 'yukigassen': return Number.isFinite(orden.impactos?.[k]) ? pts(orden.impactos[k]) : '';
    case 'farolhumo': case 'gomi': case 'kane': case 'omikuji': case 'onsen':
    case 'tako': case 'taiko': case 'incienso': case 'linternas': case 'yukidaruma':
    case 'somen': case 'nubes': case 'pachinko': return pts(v);
    default: return '';
  }
};
const show = ({ rows, skip, dbl, head, juego, modo, orden }) => {
  const o = document.createElement('div'); o.className = 'ar-ov fzr-ov';
  const n = rows.length, ord = rows.map((r, k) => k);
  const places = [...new Set(rows.map(r => r.rank))].sort((a, b) => b - a);
  const reduced = skip || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const shared = rows.filter(r => r.rank === 0).length > 1;
  const tied = shared && (!head || rows.every(r => r.rank === 0));
  const momento = historia(rows, skip, head, tied);
  const vencedores=rows.filter(r=>r.rank===0);
  const partida=G._fz?.();
  // La memoria de carácter ya anotó el resultado. No inferir una
  // remontada por el orden de los colores ni por el saldo de monedas.
  const oro=vencedores[0];
  const asiento=oro && partida?.pl?.findIndex(p=>p.c===oro.c && p.name===oro.name);
  const recuerdo=asiento>=0 && G.FZ_CARACTER?.leer?.(partida,asiento);
  const resurge=!!(!skip && !head && !shared && recuerdo?.resurge &&
    recuerdo.resurge===partida.round && recuerdo.saldo===1);
  // Conservar el número y orden de frases que consume el sorteo original.
  const desenlace=resurge?'remontada':momento?.sonido;
  // Montar primero la capa opaca. No reservar el estudio sobre el juego saliente.
  if (partida?.st?.movil && partida.board && partida.st.descansoPodio) {
    document.body.appendChild(o);
    partida.st.descansoPodio(o, partida.board);
  }
  const activos=!reduced && !tied && encuentrosActivos();
  const opaco=!partida?.st?.movil || partida.st.panelPodio===o || window.localStorage?.kFzEstudio==='0';
  const reunir=activos && opaco && (momento?.sonido==='equipo' ||
    vencedores.some(r=>['ryu','hakuryu'].includes(r.c?.pj))) &&
    !!window.THREE && partida?.st && !partida.st.dead &&
    vencedores.every(r=>partida.pl?.some(j=>j.c===r.c && j.name===r.name && j.obj?.visible &&
      (vencedores.length>1 || dragon(j.obj.userData)))) &&
    !!estudio(partida.st,window.THREE,352);
  const felicita=activos && rows.find(r=>r.rank===1);
  // El encuentro ocupa el primer compás del resultado y nunca bloquea Seguir.
  const delay = rank => reduced ? 0 : reunir ? 1390 + 104 * places.indexOf(rank) :
    230 + 420 * places.indexOf(rank) + (rank === 0 && places.length > 1 ? 290 : 0);
  const revelar = reunir ? 210 : delay(0);
  const tema=!skip && G.FZ_FICHA?.(juego);
  const marcas=!skip && !head && orden && rows.length===orden.length ?
    rows.map((_,k)=>marcaGrupo(modo,orden,k)) : [];
  if (marcas.length && marcas.every(Boolean)) o.classList.add('fzr-con-marca');
  if (tema) {
    o.style.setProperty('--luz',tema.luz);
    o.style.setProperty('--tinta',tema.tinta);
    o.classList.add('fzr-tema');
  }
  const title = resurge ? '¡REMONTADA!' : momento ? momento.titulo : '¡VICTORIA!';
  const stamp = resurge ? '復活' : momento ? momento.sello : '勝利';
  const frases = [['¡Lo logré!', '¡Vamos!', '¡Qué bien!', '¡Sí!'], ['¡Casi!', '¡Muy cerca!', '¡Qué ronda!', '¡Bien!'], ['¡Oh, no!', '¡Uy!', '¡Otra vez!', '¡A la próxima!']];
  const decir = fila => {
    const rank = fila.rank;
    if (fila===felicita && !momento?.rival) return head ? '¡Bien hecho!' : '¡Qué jugada!';
    if (!momento && tema && rank===0 && !shared) return tema.voz;
    if (momento && rank === 0 && momento.voces.length) return momento.voces.shift();
    if (momento && rank === 1 && momento.rival && rows.filter(r => r.rank === 1).length === 1) return momento.rival;
    const grupo = frases[rank === 0 ? 0 : rank === 1 && !head ? 1 : 2];
    return grupo.splice(Math.floor(Math.random() * grupo.length), 1)[0];
  };
  const reveal = () => {
    if (!skip && !document.hidden && rows.some(r => r.rank === 0 && r.pts > 0)) {
      try { G.FZ_OIDO?.evento?.('premio', resurge?'revancha':momento?.sonido); } catch (_) { /* audio opcional */ }
    }
    if(!skip && !tied && !document.hidden) {
      const evento=({equipo:'equipo',revancha:'salto'})[momento?.sonido];
      if(evento || G._fz?.()?.round%4===1)
        K.VOZ?.dialogo?.(evento||'otra',o)?.catch(()=>{});
    }
    o.querySelector('.fzr-kj').textContent = stamp;
    o.querySelector('h2').textContent = title;
    o.classList.add('fzr-final');
    if (momento || resurge) {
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
  o.style.setProperty('--result',revelar+'ms');
  o.innerHTML = escenario() + `<div class="modal fzr n${n}${shared ? ' shared' : ''}"><div class="fzr-hd">${!reduced && places.includes(0) ? '<i class="fzr-espera" aria-hidden="true"></i>' : ''}<i class="fzr-ln"></i><span class="fzr-kj">結果</span><h2 aria-live="polite">RESULTADOS</h2><i class="fzr-ln r"></i></div>${skip ? '<div class="fzr-skip">Minijuego saltado</div>' : ''}${head ? `<div class="fzr-team" style="--c:${esc(head.c)}">${esc(head.t)}</div>` : ''}
    <div class="fzr-row">${ord.map(k => { const r = rows[k], ct = cut(r.c), rk = Math.min(3, r.rank);
      return `<div class="fzr-p r${r.rank + 1}${ct ? '' : ' flat'}" style="--c:${r.color};--d:${delay(r.rank)}ms">
        ${r.rank === 0 ? `<div class="fzr-rays"></div>` : ''}
        <div class="fzr-med m${rk}">${r.rank === 0 && r.pts > 0 ? espigas() : ''}<div class="fzr-disc"></div><div class="fzr-pop"><img src="${esc(ct || img(r.c))}" alt=""></div>${r.rank === 0 ? corona() + `<i class="fzr-sp s1">${SPARK}</i><i class="fzr-sp s2">${SPARK}</i><i class="fzr-sp s3">${SPARK}</i>` : ''}${num(r.rank + 1, rk)}</div>
        ${skip ? '' : `<span class="fzr-voz">${decir(r)}</span>`}<div class="fzr-nm">${esc(r.name)}</div>
        ${marcas[k] ? '<span class="fzr-marca">'+esc(marcas[k])+'</span>' : ''}
        ${monedas(r,dbl,reduced)}</div>`; }).join('')}</div>
    <button class="fzr-ok" id="ok">Seguir</button></div>`;
  if (!o.isConnected) document.body.appendChild(o);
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
    if (pending && elapsed >= revelar) { reveal(); pending = false; }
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
  if (!reduced) { requestAnimationFrame(tick); if(opaco) retratos(o, rows, delay, start, !!head, desenlace, reunir, felicita); }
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
// Dos tiempos del saludo. El primero sigue el golpe de los tambores,
// el segundo responde al rival. El solista mira a toda la fila, mientras
// los aliados se buscan entre sí antes de volver la mirada al otro lado.
// [estilo, entrada en segundos, inclinación, fuerza del gesto, sonrisa].
const retos = {
  samurai:  ['reverencia',.02,.19,.82,.27],
  geisha:   ['abanico',.06,.12,.82,.72],
  monje:    ['reverencia',.13,.22,.61,.61],
  buda:     ['reverencia',.17,.13,.52,.71],
  zumian:   ['palmas',.13,.14,1,.26],
  inoshishi:['palmas',.07,.17,.92,.34],
  raijin:   ['palmas',.01,.09,.95,.82],
  kappa:    ['patita',.08,.14,.74,.75],
  neko:     ['patita',.01,.17,1,.99],
  kitsune:  ['patita',.09,.12,.92,.84],
  komaa:    ['guardia',.12,.12,.94,.81],
  komaun:   ['guardia',.03,.18,.79,.39],
  grulla:   ['alas',.15,.16,.79,.62],
  fenix:    ['alas',.03,.09,.96,.88],
  tengu:    ['alas',.08,.15,.90,.43],
  ryu:      ['guardia',.03,.16,.97,.66],
  kodama:   ['patita',.12,.20,.82,.89],
  hakuryu:  ['vuelo',.08,.17,.91,.49],
  tanuki:   ['saludo',.08,.11,.84,.76]
};
// El dragón dobla el lomo incluso durante la entrada. Proyectar una
// muestra de su malla actual y repartir el espacio entre cola y hocico.
// Corregir sólo la cámara del retrato, nunca la escala del personaje.
const encuadrarDragon=(cam,cuerpo,eje)=>{
  const puntos=cuerpo.geometry.attributes.position;
  cuerpo.updateWorldMatrix(true,false);
  cam.updateMatrixWorld(true);
  let izq=0,der=0,alto=0;
  for(let i=0;i<puntos.count;i+=24){
    eje.fromBufferAttribute(puntos,i).applyMatrix4(cuerpo.matrixWorld).project(cam);
    izq=Math.min(izq,eje.x);der=Math.max(der,eje.x);
    alto=Math.max(alto,Math.abs(eje.y));
  }
  // El margen lateral protege los bigotes y la cresta al girar.
  const centro=(izq+der)*.41;
  cam.zoom=1/Math.max(1,(centro-izq)/.83,(der-centro)/.83,alto/.90);
  cam.updateProjectionMatrix();
  cam.projectionMatrix.elements[8]=centro*cam.zoom;
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
};
// Emblema de la pareja rival. El cordón bicolor se completa desde
// extremos opuestos. Dos cruces forman las primeras aspas, las siguientes
// aparecen al volver a enfrentarse. La quinta completa la flor de ciruelo.
const divisa=(c,lado,f,t)=>{
  const abre=cuenta(.26,.74,t)-cuenta(2.06,2.55,t);
  if(abre<=0)return;
  const d=f.d, centro=120, x=centro-65*d;
  const color=firmas[f.u.pj]?.[1]||'#fff8ad';
  const otro=firmas[f.contrario]?.[1]||'#fed48f';
  c.save();c.scale(lado/240,lado/240);c.globalAlpha=abre;
  c.translate(x,74-19*abre);c.scale(abre,abre);
  c.rotate(d*(.27*(1-abre)-.043*Math.sin(t*3)));
  c.fillStyle='#361442';c.strokeStyle='#fff4b2';c.lineWidth=1.5;
  c.beginPath();c.arc(0,0,25,0,Math.PI*2);c.fill();c.stroke();
  for(let i=0;i<2;i++){
    c.beginPath();c.lineWidth=2.3;c.lineCap='round';c.strokeStyle=i?otro:color;
    c.arc(0,0,21.6,i*Math.PI+.07,(i+1)*Math.PI-.07);c.stroke();
  }
  c.rotate(f.cruces%2?Math.PI/5:0);
  for(let j=0;j<5;j++){
    const tinta=j<f.cruces;
    c.save();c.rotate(j*2*Math.PI/5);
    const k=tinta?cuenta(.34+j*.064,.56+j*.064,t):1;
    c.scale(.55+.45*k,.55+.45*k);
    c.beginPath();c.moveTo(0,-1.5);
    c.bezierCurveTo(-11,-15,-3,-22,0,-16);
    c.bezierCurveTo(3,-22,11,-15,0,-1.5);
    c.fillStyle=tinta?(j%2?otro:color):'#705079';
    c.fill();c.restore();
  }
  c.fillStyle='#fff7cc';c.beginPath();c.arc(0,0,2.8,0,Math.PI*2);c.fill();
  c.restore();
};
const pulsoReto = (f, tiempo, vertical) => {
  const {d,j,n,duelo,perfil,voz}=f;
  const [estilo,retardo,cabeza,energia,sonrisa]=perfil;
  const t=tiempo-retardo-(duelo?0:.33)-(d===1?0:.135)-.11*j;
  const enEquipo=n>1, solo=!duelo && !enEquipo;
  const saludo=cuenta(.04,.37,t)-cuenta(.43,.8,t);
  // En solitario recorre la fila con los ojos y lleva el peso hacia atrás.
  // El codo y la palma responden después del asentimiento del capitán.
  const replica=solo?cuenta(.48,.85,t)-cuenta(1,1.58,t):0;
  const entra=cuenta(.30,.67,t), sale=cuenta(1.51,2.24,t);
  const brio=entra-.86*sale;
  const eco=cuenta(.72,.97,t)-cuenta(1.01,1.32,t);
  const ceja=cuenta(.37,.52,t)-cuenta(.57,.78,t);
  const sonrisaFinal=cuenta(.89,1.39,t)-.6*cuenta(1.70,2.18,t);
  const respira=Math.sin(3.7*t)*.021;
  const busca=enEquipo?(j===n-1?-1:1):d;
  const mira=cuenta(.01,.2,t)-cuenta(.32,.66,t);
  const rumbo=busca*mira+d*(.78*cuenta(.45,.68,t)-.51*sale);
  const gravedad=estilo==='reverencia'||estilo==='palmas';
  const curiosidad=estilo==='patita'||estilo==='abanico';
  voz.mira=.164*rumbo+.08*d*replica;
  voz.alto=(vertical?-d*.106*brio:0)-.08*saludo+.08*eco;
  voz.pulso=saludo;
  voz.cierre=ceja;
  voz.atento=energia*brio;
  voz.risa=sonrisaFinal*sonrisa;
  voz.sorpresa=solo?saludo*.87:(curiosidad?.72:.38)*saludo;
  f.cabeza=cabeza*(saludo*(gravedad?1.15:.57)-.35*eco)+respira;
  f.giro=.16*busca*saludo+d*.18*(entra-.42*sale)-d*.085*eco;
  f.ladeo=curiosidad?.17*busca*saludo-.086*d*eco:.044*d*eco;
  f.peso=energia*(.9*saludo-.36*eco+brio*.36);
  f.brazo=energia*(cuenta(.31,.65,t)-cuenta(1.43,2.14,t));
  f.antebrazo=energia*(cuenta(.41,.73,t)-cuenta(1.33,2.01,t));
  f.segundo=curiosidad?eco:0;
  f.angulo=busca*.15*saludo+d*(.125+.216*entra-.081*sale);
  f.giro+=d*.068*replica;
  f.peso-=.47*replica;
  f.mano=energia*(cuenta(.51,.81,t)-cuenta(1.31,1.93,t));
  f.palma=curiosidad?.14*eco:solo?.067*replica:0;
  if(f.rival) {
    // Tras dos enfrentamientos se reconocen. Una cabeza se ladea
    // mientras el otro se inclina y contesta con la mano.
    const llama=cuenta(.09,.26,t)-cuenta(.35,.64,t);
    const replica=cuenta(.63,.92,t)-cuenta(1.19,1.62,t);
    const mira=d>0?llama:replica, contesta=d>0?replica:llama;
    f.giro+=.113*d*contesta;
    f.ladeo+=.126*d*mira;
    f.angulo+=.109*d*mira;
    f.cabeza+=.106*contesta;
    voz.mira=d*Math.max(.154*(mira+contesta),d*voz.mira);
    voz.risa=Math.max(voz.risa,.79*mira);
    voz.cierre=Math.max(voz.cierre,.51*contesta);
    voz.sorpresa=Math.max(voz.sorpresa,.94*mira);
    f.palma+=mira*.06;
    // La voz del primer duelista arranca a 1,09 s. El segundo contesta a
    // 1,82 s. La mirada se fija antes de cada intervención. Tras compartir
    // equipo se saludan, y un quinto cruce ya merece una venia más larga.
    const habla=tiempo-(d>0?1.09:1.82);
    const pulso=cuenta(-.20,.025,habla)-cuenta(.08,.35,habla);
    const asiente=cuenta(-.11,.095,habla)-cuenta(.14,.42,habla);
    const amistad=f.aliados?.76:0;
    const veterano=cuenta(2,5,f.cruces);
    voz.atento=Math.max(voz.atento,pulso*(.64+.32*veterano));
    voz.cierre=Math.max(voz.cierre,asiente*(.27+.34*amistad));
    voz.risa=Math.max(voz.risa,pulso*(.47+.51*amistad));
    voz.mira+=d*.044*pulso;
    f.brazo+=energia*asiente*(gravedad?.057:.13);
    f.antebrazo+=energia*pulso*(curiosidad?.23:.082);
    f.giro+=d*(.073*pulso-.037*asiente);
    f.cabeza+=asiente*(.043+.068*veterano+.059*amistad);
    f.ladeo-=d*(.04+.052*amistad)*pulso;
    f.peso+=asiente*(.12+.18*veterano);
    f.angulo-=d*.061*asiente;
  }
  if(Math.abs(f.saldo)>=2) {
    const orgulloso=f.saldo>0;
    const hacia=cuenta(.41,.79,t)-cuenta(1.32,1.91,t);
    const vuelve=cuenta(1,1.45,t)-cuenta(1.73,2.35,t);
    f.cabeza+=(orgulloso?-.119:.108)*hacia-.064*vuelve;
    f.peso+=(orgulloso?-.41:.47)*hacia;
    f.ladeo+=d*(orgulloso?.143:-.08)*hacia;
    f.angulo+=d*(orgulloso?-.066:.092)*hacia;
    f.brazo*=1+(orgulloso?.14:-.40)*hacia;
    f.antebrazo+=.16*hacia;
    if(orgulloso) {
      voz.risa=Math.max(voz.risa,.95*hacia);
      voz.cierre=Math.max(voz.cierre,.61*hacia);
    } else {
      voz.risa*=1-.74*hacia;
      voz.atento=Math.max(voz.atento,.98*hacia);
      voz.sorpresa*=1-hacia;
      voz.alto+=.13*hacia;
    }
  }
};
// Los ejes de los GLB cambian entre personajes. Girar sobre los ejes
// de la ficha y conservar tanto el largo de los huesos como las manos
// originales. Sólo el estudio ve la pose, sin cambiar clips del tablero.
const posarReto = TH => {
  const mundo=new TH.Quaternion(), q=new TH.Quaternion(), v=new TH.Vector3();
  const rotar=(b,x,y,z)=>{
    if(!b?.isBone)return;
    b.parent.getWorldQuaternion(q).invert().multiply(mundo);
    v.set(x,y,z);
    const ang=v.length();
    if (ang>1e-5){
      v.normalize().applyQuaternion(q);
      b.quaternion.premultiply(q.setFromAxisAngle(v,ang)).normalize();
    }
  };
  return f=>{
    const {modelo,d,perfil:[estilo],huesos:h,brazo:a,antebrazo:b,segundo}=f;
    modelo.getWorldQuaternion(mundo);
    rotar(h.Spine,f.peso*(estilo==='reverencia'?.134:.077),.063*f.giro,-.22*f.ladeo);
    rotar(h.Head,f.cabeza,f.giro,f.ladeo);
    for(const s of [-1,1]){
      const lado=s>0?'Left':'Right', lider=estilo==='abanico'?s<0:s===d;
      let hombro=lider?.37:.12, flexion=lider?.47:.26, frente=lider?.23:.10;
      if(estilo==='reverencia'){hombro=.092;flexion=.18;frente=.17;}
      if(estilo==='alas'){hombro=lider?.54:.44;flexion=.27;frente=.12;}
      if(estilo==='palmas'){hombro=.20;flexion=.45;frente=.29;}
      if(estilo==='abanico'&&!lider){hombro=.06;flexion=.08;frente=.07;}
      rotar(h[lado+'Arm'],0,-s*frente*a,s*hombro*a);
      rotar(h[lado+'ForeArm'],0,-s*.18*b,s*(flexion*b-(lider?.18*segundo:0)));
      // Mantener el abanico y el guante pesado firmes. En el resto, la
      // muñeca termina el gesto con retardo sin tocar los dedos.
      if(lider && estilo!=='abanico' && estilo!=='reverencia')
        rotar(h[lado+'Hand'],.042*f.mano,0,s*(.075*f.mano-f.palma));
    }
  };
};
const desafio=(panel,grupos,duelo=false)=>{
  const s=G._fz?.(), TH=window.THREE;
  if(!s?.st||s.st.dead||!TH||off()||window.localStorage?.kFzFrente==='0'||
      window.localStorage?.kFzVida==='0'||window.localStorage?.kCine==='0'||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const lista=[];
  for (const [equipo,grupo] of grupos.entries()){
    const destino=panel.querySelectorAll(duelo?(equipo?'.kc-r':'.kc-l'):'.fq-s'+equipo+' .fq-pic');
    for(const [j,p] of grupo.entries()){
      const caja=destino[j], modelo=p?.obj,u=modelo?.userData;
      if(!caja||!modelo?.visible||!modelo.parent||!retos[u?.pj]||!s.pl.includes(p))continue;
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
      if(!ctx)continue;
      canvas.className='fz-reto';
      canvas.setAttribute('aria-hidden','true');
      const cuerpo=u.flyer && modelo.children.find(n=>n.isMesh && n.geometry?.attributes.position);
      const i=s.pl.indexOf(p), memoria=G.FZ_CARACTER;
      const recuerdo=memoria?.leer?.(s,i);
      const saldo=recuerdo?.saldo||0;
      const otro=duelo && grupos[1-equipo]?.[0], vecino=otro?s.pl.indexOf(otro):-1;
      const contrario=otro?.obj?.userData.pj;
      const cruces=vecino>=0?memoria?.frecuencia?.(s,i,vecino)||0:0;
      const rival=duelo && cruces>=2, aliados=rival && recuerdo?.parejas?.[vecino]>0;
      lista.push({...poseEstudio(modelo,u),u,cuerpo,d:equipo?-1:1,duelo,rival,cruces,contrario,aliados,saldo,
        caja,canvas,ctx,n:grupo.length,j,postura:u.hold});
    }
  }
  if(!lista.length)return;
  // La misma superficie que usa el podio. Un único contexto secundario
  // por partida, aun si todos los retos se disputan a cuatro mandos.
  const ligero=!!s.st.lk?.bajoPresion?.();
  const lado=duelo?(ligero?352:512):(ligero?256:352);
  const intervalo=ligero?49:32;
  const vista=estudio(s.st,TH,lado);
  if(!vista)return;
  const {r,cam,escena,sol,borde}=vista;
  const posar=posarReto(TH);
  const centro=new TH.Vector3(), frente=new TH.Vector3(), boca=new TH.Vector3(), eje=new TH.Vector3();
  const dibujar=(f,t,vertical)=>{
    const {modelo,u,ctx,canvas,caja,d}=f;
    pulsoReto(f,t,vertical);
    u.frenteFiesta=f.voz;
    const primer=duelo||f.n===1;
    const ataque=cuenta(.23,.67,t)-cuenta(.77,1.32,t);
    const foco=cuenta(.32,1.74,t)-.72*cuenta(1.86,2.59,t);
    const [ajuste,altura]=planos[u.pj]||neutro;
    const h=(u.h||1.47)*modelo.scale.y;
    modelo.getWorldPosition(centro);
    frente.set(0,0,1).transformDirection(modelo.matrixWorld);
    if(u.flyer&&u.retrato){
      u.hold=true;
      u.retrato(centro,frente,boca);
      centro.addScaledVector(frente,-h*(primer?.18:.42));
      centro.y-=h*(primer?.11:.15);
    }else centro.y+=h*((primer?.5:.51)+altura*.55+.012*foco);
    // Avance suave en dos pasos. Dejar espacio a la hoja de Kodama
    // y seguir la cabeza real del dragón, también al cambiar de lado.
    const angulo=Math.atan2(frente.x,frente.z)-f.angulo-(u.flyer?.29*d:0);
    const ancho=u.flyer?(primer?2.51:2.79):
      primer?(2.39-.21*foco-.03*ataque)*Math.max(.98,ajuste):2.34-.09*foco;
    const distancia=retroceso*h*ancho;
    cam.position.set(centro.x+Math.sin(angulo)*distancia,
      centro.y+h*(.13-.145*foco-.05*ataque)+(u.flyer?frente.y*distancia:0),
      centro.z+Math.cos(angulo)*distancia);
    cam.lookAt(centro);
    sol.position.set(Math.sin(angulo-d*.56),.93,Math.cos(angulo-d*.56));
    borde.position.set(Math.sin(angulo+d*2.31),.67,Math.cos(angulo+d*2.31));
    borde.intensity=1.32+1.12*ataque;
    for(const [b,q] of f.base)q.copy(b.quaternion);
    try{
      if(f.cuerpo)encuadrarDragon(cam,f.cuerpo,eje);
      else if(!u.flyer)posar(f);
      escena.children.push(modelo);
      try{
        dibujarRetrato(vista);
      }finally{escena.children.pop();}
    }finally{
      if(f.cuerpo){
        boca.project(cam);
        cam.zoom=1;
        cam.updateProjectionMatrix();
      }
      for(const [b,q] of f.base)b.quaternion.copy(q);
      modelo.updateMatrixWorld(true);
    }
    ctx.clearRect(0,0,lado,lado);
    if(f.rival)divisa(ctx,lado,f,t);
    copiarRetrato(vista,ctx,0,0,lado,lado);
    const revelar=t-(duelo?.70:1.03);
    if(primer && revelar>0 && revelar<.95){
      const p=revelar/.95;
      if(f.cuerpo){
        if(d===1){ctx.save();ctx.translate(lado,0);ctx.scale(-1,1);boca.x=-boca.x;}
        aliento(ctx,lado,p,boca);
        if(d===1)ctx.restore();
      }else if(firmas[u.pj])firma(ctx,lado,p,u.pj);
    }
    if(!canvas.parentNode){
      caja.appendChild(canvas);
      caja.classList.add('fz-frente');
    }
  };
  let fin=false, solicitud, ultimo=-Infinity, ancho=0, alto=0;
  const cerrar=(fallo=false)=>{
    if(fin)return;
    fin=true;
    if(s.st.retoFiesta===panel)delete s.st.retoFiesta;
    cancelAnimationFrame(solicitud);
    for(const {u,voz,postura,caja,canvas} of lista){
      if(u.frenteFiesta===voz){
        delete u.frenteFiesta;
        if(u.flyer)u.hold=postura;
      }
      if(fallo){caja.classList.remove('fz-frente');canvas.remove();}
    }
    if(fallo)panel.classList.remove('fz-actores');
    if(!s.st.dead)r.renderLists.dispose();
  };
  for(const f of lista)f.canvas.width=f.canvas.height=lado;
  const inicio=performance.now();
  const pintar=ahora=>{
    if(fin)return;
    if(!panel.isConnected||G._fz?.()!==s||s.st.dead||panel.classList.contains('out'))return cerrar();
    if(ahora-ultimo<intervalo){solicitud=requestAnimationFrame(pintar);return;}
    ultimo=ahora;
    try{
      if(r.getContext().isContextLost())return cerrar(true);
      const t=Math.max(0,(ahora-inicio)/1000),vertical=innerHeight>innerWidth*1.05;
      // La cortina de entrada termina a los 180 ms. Antes se ve el tablero.
      if(vista.compartido && t<.20){solicitud=requestAnimationFrame(pintar);return;}
      if(duelo && (ancho!==innerWidth||alto!==innerHeight)){
        ancho=innerWidth;alto=innerHeight;
        const sl=vertical?90-Math.atan(.12*alto/ancho)*180/Math.PI:Math.atan(.14*ancho/alto)*180/Math.PI;
        panel.classList.toggle('kc-port',vertical);
        panel.style.setProperty('--sl',sl.toFixed(1)+'deg');
      }
      for(const f of lista) {
        dibujar(f,t,vertical);
        // El taiko termina primero. Un gesto breve y espacio para que
        // replique el contrincante. No quedan temporizadores al saltarlo.
        if (duelo && f.rival && !f.dijo && t>=(f.d>0?1.09:1.82)) {
          f.dijo=true;
          if(t<(f.d>0?1.32:2.07) && !document.hidden && !window.kPause?.paused) {
            const matiz=f.saldo<=-2?'firme':f.saldo>=2?'risa':f.d>0?'duelo':'aliento';
            K.VOZ?.gesto?.(f.u.pj,f.d<0,matiz);
          }
        }
      }
      panel.classList.add('fz-actores');
      if(vista.compartido || t>.63)s.st.retoFiesta=panel;
      if(t>=(duelo?2.68:3.01))return cerrar();
    }catch(_){cerrar(true);return;}
    solicitud=requestAnimationFrame(pintar);
  };
  solicitud=requestAnimationFrame(pintar);
  return cerrar;
};
G.FZ_RES = { show, off, elegir, desafio };
})();
