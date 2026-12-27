// Kotodama Arena 3D: escenario, criaturas y efectos con three.js
(function () {
const A = window.ARENA;
const T = () => window.THREE;
const THEMES = [
  { bg: 'asia', fog: '#f6c9d3', ground: '#e9b9a8', rim: '#ff8fb1', sky: '#ffe3ea', sun: '#ffd2a8', part: 'petal', pc: '#ffb7cf' },
  { bg: 'america', fog: '#bfe3c0', ground: '#7fa66a', rim: '#ffd24a', sky: '#e6fff0', sun: '#fff0b0', part: 'firefly', pc: '#fff38a' },
  { bg: 'europa', fog: '#d9e2f2', ground: '#a5a89a', rim: '#8fb4ff', sky: '#eef3ff', sun: '#ffe6a8', part: 'dust', pc: '#fff6d8' },
  { bg: 'africa', fog: '#f4d2a0', ground: '#d7a565', rim: '#ffb347', sky: '#fff0d6', sun: '#ffc070', part: 'dust', pc: '#ffe1a8' },
  { bg: 'oceania', fog: '#b9ecf0', ground: '#e8d8b0', rim: '#4fe0d0', sky: '#e8fffb', sun: '#fff4c0', part: 'bubble', pc: '#c9fbff' },
  { bg: 'india', fog: '#f3cfe0', ground: '#e8d3d8', rim: '#ff9ad0', sky: '#fff0f6', sun: '#ffd6a0', part: 'petal', pc: '#ffd0ea' },
  { bg: 'artico', fog: '#27346b', ground: '#bcd2ff', rim: '#7dffcf', sky: '#22305f', sun: '#b9c8ff', part: 'snow', pc: '#ffffff', night: 1 },
  { bg: 'dojo', fog: '#2b2340', ground: '#8a6a4a', rim: '#ffb84a', sky: '#2b2340', sun: '#ffd9a0', part: 'firefly', pc: '#ffd37a', night: 1 }
];
A.THEMES = THEMES;
A.bgUrl = (i) => `img/arena/bg-${THEMES[i].bg}.webp`;
A.webgl = (() => { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } })();

// ---------- utilidades ----------
const ease = { out: t => 1 - Math.pow(1 - t, 3), in: t => t * t * t, io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, back: t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }, lin: t => t };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new (T().CanvasTexture)(c); t.colorSpace = T().SRGBColorSpace; return t; };
let DOT, RING, GLOW, LEAF, SHADOW;
// Tres trazos originales con el centro abierto para mantener legible la silueta.
// El mapa se comparte entre peleas. Cada instancia sólo cambia giro, escala y opacidad.
const accents = {};
const strokeMap = style => accents[style] || (accents[style] = canvasTex(256, 256, g => {
  g.translate(128, 128);
  g.fillStyle = '#fff';
  g.shadowColor = '#fff'; g.shadowBlur = 5;
  const count = style === 'cut' ? 2 : style === 'seal' ? 6 : 10;
  for (let i = 0; i < count; i++) {
    g.rotate(2 * Math.PI / count);
    g.beginPath();
    if (style === 'cut') {
      g.moveTo(-94, 23); g.bezierCurveTo(-97, -62, -8, -122, 83, -54);
      g.bezierCurveTo(-4, -96, -76, -56, -94, 23);
    } else if (style === 'seal') {
      g.moveTo(0, -116); g.lineTo(7, -94); g.lineTo(0, -82); g.lineTo(-7, -94);
      g.moveTo(9, -82); g.quadraticCurveTo(42, -83, 65, -48);
      g.quadraticCurveTo(42, -74, 9, -82);
    } else {
      g.moveTo(-3, -78); g.lineTo(i % 2 ? -9 : 1, i % 2 ? -99 : -124);
      g.lineTo(5, -80); g.lineTo(0, -70);
    }
    g.closePath(); g.fill();
  }
}));
// Motivos dibujados sobre un anillo abierto para que no cubra la cara.
// Un lienzo pequeño por elemento, compartido entre la carga y el impacto.
const emblems = {
  agua: 'M-24 0 Q-5 -17 6 -11 C20 -5 8 7 5 -2 Q-5 -3 -24 0 M13 -11 Q20 -21 23 -15 Q24 -10 13 -11',
  fuego: 'M-19 2 C-2 -5 -9 -16 8 -22 Q2 -14 8 -10 L18 -16 Q14 1 -1 3 Q8 -1 2 -6 Q0 3 -19 2',
  planta: 'M-17 2 Q-14 -18 18 -19 Q14 2 -9 2 L8 -12 Z',
  tierra: 'M-18 0 L-12 -12 L0 -19 L13 -12 L18 0 L2 -6 L0 -15 L-2 -6 Z',
  rayo: 'M-21 2 L0 -13 L-2 -6 L19 -19 L-5 4 L-3 -4 Z',
  espiritu: 'M-21 -20 C5 -13 18 -15 15 -3 C12 8 -5 3 -1 -5 Q2 -9 7 -5 Q7 -12 -1 -10 Q-12 -9 -21 -20',
  neutro: 'M-15 -6 Q-2 -8 0 -23 Q2 -8 15 -6 Q2 -4 0 6 Q-2 -4 -15 -6'
};
const crest = type => {
  const id = Object.prototype.hasOwnProperty.call(emblems, type) ? type : 'neutro';
  return accents[id] || (accents[id] = canvasTex(256, 256, g => {
    g.translate(128, 128); g.lineJoin = 'round';
    const motif = new Path2D(emblems[id]);
    for (let i = 0; i < 8; i++) {
      g.rotate(Math.PI / 4);
      g.save(); g.translate(0, -99);
      g.strokeStyle = '#452447'; g.lineWidth = 3; g.stroke(motif);
      g.fillStyle = typeColor(id); g.fill(motif);
      g.lineWidth = 1; g.strokeStyle = '#fff5cf'; g.stroke(motif);
      g.restore();
      g.beginPath(); g.arc(0, 0, 90, .03, .73); g.strokeStyle = '#ffe396'; g.lineWidth = 2; g.stroke();
      g.beginPath(); g.arc(85, 35, 2.5, 0, Math.PI * 2); g.fillStyle = '#fff8da'; g.fill();
    }
  }));
};
// Una pincelada elemental se enrolla en el aire al cargar y se abre sobre la
// piedra al acertar. La textura conserva su color incluso sobre fondos claros.
const tinta = {
  agua:     ['#193fb3', '#22d7ff', '#caffff'],
  fuego:    ['#ad1938', '#ff6d15', '#ffea79'],
  planta:   ['#096444', '#7cd632', '#efff95'],
  tierra:   ['#77362e', '#d88b42', '#ffe291'],
  rayo:     ['#c05d1c', '#ffc900', '#fff9ac'],
  espiritu: ['#592399', '#b371ff', '#f9cfff'],
  neutro:   ['#a0472d', '#ffbe40', '#fff0b8']
};
const pincel = (sc, tipo) => {
  const id = Object.prototype.hasOwnProperty.call(tinta, tipo) ? tipo : 'neutro';
  const mapas = sc.pinceles || (sc.pinceles = new Map());
  if (!mapas.has(id)) mapas.set(id, canvasTex(512, 128, g => {
    const [sombra, vivo, luz] = tinta[id];
    g.lineJoin = g.lineCap = 'round';
    const trazo = (d, color, ancho, brillo = 0) => {
      g.lineWidth = ancho; g.strokeStyle = color;
      g.shadowBlur = brillo; g.shadowColor = vivo;
      g.stroke(d);
    };
    const cola = new Path2D('M6 101 Q95 43 220 68 C284 82 343 79 404 54 S474 35 486 42');
    const cuerpo = new Path2D('M7 102 Q118 30 220 61 C304 84 347 59 404 39 Q453 21 498 38 Q454 41 435 60 C362 102 299 102 220 77 Q112 54 7 102');
    g.fillStyle = vivo; g.shadowColor = vivo; g.shadowBlur = 18;
    g.fill(cuerpo); g.fill(cuerpo);
    trazo(cuerpo, sombra, 2.8);
    trazo(cola, luz, 10, 8); trazo(cola, '#fffbea', 4);
    trazo(new Path2D('M73 97 Q147 61 213 87 T376 93 M94 49 Q157 29 239 53 T405 27'), luz, 3, 6);
    const sello = new Path2D(emblems[id]);
    for (const [x,y,k] of [[133,52,.85],[198,44,1.13],[338,114,.86],[428,94,1.22],[466,72,.73]]) {
      g.save(); g.translate(x, y); g.scale(k, k);
      trazo(sello, sombra, 4); g.fillStyle = luz; g.fill(sello);
      trazo(sello, '#fffdf0', 1.4); g.restore();
    }
    const estrella = new Path2D('M0 -16 Q2 -2 13 0 Q2 2 0 16 Q-2 2 -13 0 Q-2 -2 0 -16');
    for (const [x,y,k] of [[49,62,.54],[163,94,.74],[265,34,.56],[392,62,1.06],[462,25,.49]]) {
      g.save(); g.translate(x, y); g.scale(k, k);
      g.shadowBlur = 7; g.fillStyle = '#fff'; g.fill(estrella); g.restore();
    }
  }));
  return mapas.get(id);
};
// Dos trazos ahusados en una sola malla. Los vértices son fijos durante
// toda la animación. El material y la geometría los retira Scene.loop.
const cintas = (sc, tipo, suelo) => {
  const TH = T(), geo = new TH.BufferGeometry(), pos = [], uv = [], idx = [];
  const pasos = 44;
  for (let lado = 0; lado < 2; lado++) {
    for (let j = 0; j <= pasos; j++) {
      const u = j / pasos, a = (u * (suelo ? 1.03 : 1.24) + lado) * Math.PI;
      const x = Math.sin(a), z = Math.cos(a), n = pos.length / 3;
      if (suelo) pos.push(.48 * x, 0, .48 * z, x, 0, z);
      else {
        const y = (u - .5) * .19 + (lado ? .044 : -.044);
        pos.push(x, y - .153, z, x, y + .153, z);
      }
      uv.push(u, 0, u, 1);
      if (j < pasos) idx.push(n, n + 2, n + 1, n + 1, n + 2, n + 3);
    }
  }
  geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const mat = new TH.MeshBasicMaterial({ map: pincel(sc, tipo), transparent: true, opacity: 0,
    side: TH.DoubleSide, depthWrite: false, toneMapped: false });
  mat.forceSinglePass = true;
  const obj = new TH.Mesh(geo, mat); obj.renderOrder = 2;
  return obj;
};
const texInit = () => {
  if (DOT) return;
  DOT = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.85)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  GLOW = canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(.35, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
  RING = canvasTex(256, 256, (g) => { g.strokeStyle = '#fff'; g.lineWidth = 14; g.shadowColor = '#fff'; g.shadowBlur = 24; g.beginPath(); g.arc(128, 128, 100, 0, Math.PI * 2); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(128, 128, 78, 0, Math.PI * 2); g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.arc(128 + Math.cos(a) * 89, 128 + Math.sin(a) * 89, 4, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill(); } });
  LEAF = canvasTex(64, 64, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(32, 4); g.quadraticCurveTo(62, 32, 32, 60); g.quadraticCurveTo(2, 32, 32, 4); g.fill(); });
  SHADOW = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(.6, 'rgba(0,0,0,.22)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
};
// Una descarga pendiente en Safari no debe retener la entrada o el relevo.
// El modelo pertenece a la caché compartida, incluso si llega más tarde.
const conPlazo = async (recurso, ms) => {
  let timer;
  try {
    return await Promise.race([recurso, new Promise(resolve => {
      timer = setTimeout(() => resolve(null), ms);
    })]);
  } catch (_) { return null; }
  finally { clearTimeout(timer); }
};
const loadTex = (url) => new Promise((res) => { new (T().TextureLoader)().load(url, (t) => { t.colorSpace = T().SRGBColorSpace; t.anisotropy = 4; res(t); }, undefined, () => res(null)); });
const typeColor = (t) => (A.TYPES[t] || { c: '#ffd45a' }).c;

// ---------- escena ----------
A.Scene = class {
  constructor(host, themeIdx) {
    const TH = T(); texInit();
    this.host = host; this.th = THEMES[themeIdx] || THEMES[0]; this.themeIdx = themeIdx;
    this.tweens = []; this.fx = []; this.mons = [null, null]; this.t0 = performance.now(); this.shake = 0; this.dead = false;
    const r = this.r = new TH.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    r.outputColorSpace = TH.SRGBColorSpace; r.toneMapping = TH.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    host.appendChild(r.domElement);
    const s = this.s = new TH.Scene();
    s.background = new TH.Color(this.th.sky);
    s.fog = new TH.Fog(this.th.fog, 30, 95);
    const cam = this.cam = new TH.PerspectiveCamera(48, 1, .1, 300);
    // Pesos del plano de cada criatura. La carga aísla al atacante,
    // el contacto reúne a ambos y la órbita final sigue al rival.
    this.frame = [1, 1];
    this.framePoint = new TH.Vector3(); this.frameMatrix = new TH.Matrix4();
    this.frameBack = 0; this.choiceLift = this.choiceSpace = 0;
    this.P = [new TH.Vector3(-3.3, 0, 2.4), new TH.Vector3(3.1, 0, -2.6)];
    this.home = { pos: new TH.Vector3(-1.6, 3.6, 12.5), look: new TH.Vector3(1.2, 1.8, -1.4) };
    this.camPos = this.home.pos.clone(); this.camLook = this.home.look.clone();
    s.add(new TH.HemisphereLight(this.th.night ? 0x9fb0ff : 0xffffff, this.th.night ? 0x2a2040 : 0x8a7a60, this.th.night ? 1.6 : 2.2));
    const sun = new TH.DirectionalLight(new TH.Color(this.th.sun), this.th.night ? 1.2 : 2.4); sun.position.set(-8, 14, 10); s.add(sun);
    this.flashLight = new TH.PointLight(0xffffff, 0, 30); this.flashLight.position.set(0, 3, 0); s.add(this.flashLight);
    this.buildWorld();
    this.resize(); this.onR = () => { if (!this.dead) this.resize(); }; window.addEventListener('resize', this.onR);
    if (window.K?.tv?.enabled && window.ResizeObserver) {
      this.tvSize = new ResizeObserver(this.onR);
      this.tvSize.observe(host);
    }
    this.loop = this.loop.bind(this); requestAnimationFrame(this.loop);
  }
  async buildWorld() {
    const TH = T(), s = this.s, th = this.th;
    // panorama curvo al fondo
    const tex = await loadTex(A.bgUrl(this.themeIdx));
    if (this.dead) return;
    if (tex) {
      const R = 60, H = 70, len = Math.PI * .8, mid = Math.atan2(this.home.look.x - this.home.pos.x, this.home.look.z - this.home.pos.z);
      const g = new TH.CylinderGeometry(R, R, H, 64, 1, true, mid - len / 2, len);
      const m = new TH.MeshBasicMaterial({ map: tex, side: TH.BackSide, fog: false });
      const bg = new TH.Mesh(g, m); bg.position.set(this.home.pos.x * .3, H / 2 - 22, this.home.pos.z * .3); bg.scale.x = -1; s.add(bg); this.bg = bg;
    }
    // suelo
    const gtex = canvasTex(1024, 1024, (g, w) => {
      const r = g.createRadialGradient(512, 512, 60, 512, 512, 512); r.addColorStop(0, th.ground); r.addColorStop(.55, th.ground); r.addColorStop(1, th.fog); g.fillStyle = r; g.fillRect(0, 0, w, w);
      for (let i = 0; i < 2600; i++) { const a = Math.random() * Math.PI * 2, d = Math.random() * 500; g.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,0'},${Math.random() * .06})`; g.beginPath(); g.arc(512 + Math.cos(a) * d, 512 + Math.sin(a) * d, 2 + Math.random() * 7, 0, 7); g.fill(); }
    });
    const ground = new TH.Mesh(new TH.CircleGeometry(70, 64), new TH.MeshStandardMaterial({ map: gtex, roughness: .95 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -.025; s.add(ground); // separa el plano de la plataforma al mover la cámara
    // plataforma de piedra con el emblema 言霊
    const ptex = canvasTex(1024, 1024, (g) => {
      g.fillStyle = th.night ? '#5c5470' : '#d9cdb8'; g.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 9; i++) { g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 3; g.beginPath(); g.arc(512, 512, 60 + i * 52, 0, 7); g.stroke(); }
      for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2; g.beginPath(); g.moveTo(512 + Math.cos(a) * 112, 512 + Math.sin(a) * 112); g.lineTo(512 + Math.cos(a) * 500, 512 + Math.sin(a) * 500); g.stroke(); }
      for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '40,30,20'},${Math.random() * .12})`; g.fillRect(Math.random() * 1024, Math.random() * 1024, 3 + Math.random() * 8, 3 + Math.random() * 8); }
      g.save(); g.translate(512, 512); g.globalAlpha = .38; g.fillStyle = th.rim; g.font = 'bold 150px "Hiragino Mincho ProN", "Yu Mincho", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('言霊', 0, 0); g.restore();
    });
    const plat = new TH.Mesh(new TH.CylinderGeometry(7.6, 8.1, .5, 72), [new TH.MeshStandardMaterial({ color: th.night ? 0x403850 : 0xa89878, roughness: .9 }), new TH.MeshStandardMaterial({ map: ptex, roughness: .85 }), new TH.MeshStandardMaterial({ color: 0x6b5d48 })]);
    plat.position.y = -.25; s.add(plat);
    const rim = new TH.Mesh(new TH.RingGeometry(7.55, 7.85, 96), new TH.MeshBasicMaterial({ color: th.rim, transparent: true, opacity: .85, blending: TH.AdditiveBlending, depthWrite: false }));
    rim.rotation.x = -Math.PI / 2; rim.position.y = .02; s.add(rim); this.rim = rim;
    // pilares con fuego guardián
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2 + .3, x = Math.cos(a) * 10.5, z = Math.sin(a) * 10.5;
      const pil = new TH.Mesh(new TH.CylinderGeometry(.35, .5, 2.6, 12), new TH.MeshStandardMaterial({ color: th.night ? 0x51476a : 0xbfae90, roughness: .8 }));
      pil.position.set(x, 1.3, z); s.add(pil);
      const fl = new TH.Sprite(new TH.SpriteMaterial({ map: GLOW, color: th.rim, blending: TH.AdditiveBlending, depthWrite: false, transparent: true }));
      fl.position.set(x, 2.95, z); fl.scale.set(1.6, 1.9, 1); s.add(fl); (this.flames = this.flames || []).push(fl);
    }
    // partículas ambientales
    const N = 260, pos = new Float32Array(N * 3); this.amb = { v: [] };
    for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 60; pos[i * 3 + 1] = Math.random() * 18; pos[i * 3 + 2] = (Math.random() - .5) * 50 - 6; this.amb.v.push(Math.random()); }
    const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
    const tx = th.part === 'petal' ? LEAF : DOT;
    const pts = new TH.Points(geo, new TH.PointsMaterial({ map: tx, color: th.pc, size: th.part === 'snow' ? .18 : th.part === 'bubble' ? .3 : .26, transparent: true, depthWrite: false, opacity: .9, blending: th.part === 'firefly' ? TH.AdditiveBlending : TH.NormalBlending }));
    s.add(pts); this.amb.pts = pts;
  }
  resize() {
    const w = this.host.clientWidth || innerWidth, h = this.host.clientHeight || innerHeight;
    if (!(w > 0 && h > 0)) return;
    // Limitar también la pantalla grande y el monitor externo. Redimensionar
    // el búfer una sola vez evita reservar el tamaño anterior con el DPR nuevo.
    const ratio = Math.min(window.devicePixelRatio || 1, 1.75, Math.sqrt(3200000 / (w * h)));
    if (this.viewW === w && this.viewH === h && this.r.getPixelRatio() === ratio) return;
    this.viewW = w; this.viewH = h;
    this.r.setDrawingBufferSize(w, h, ratio);
    this.r.domElement.style.width = '100%'; this.r.domElement.style.height = '100%';
    this.cam.aspect = w / h; this.portrait = this.cam.aspect < .8;
    this.cam.fov = this.portrait ? 62 : 48;
    this.cam.updateProjectionMatrix();
  }
  tween(ms, fn, e = 'out') { return new Promise(res => this.tweens.push({ t0: performance.now(), ms, fn, e: ease[e], res })); }
  loop(now) {
    if (this.dead) return; requestAnimationFrame(this.loop);
    const t = (now - this.t0) / 1000;
    const dt = Math.max(0, (now - (this.lastFrame ?? this.t0)) / 1000); this.lastFrame = now;
    // Procesar solo la cola inicial. Un callback puede iniciar otra animación
    // cuya promesa se perdía al sustituir la cola por el resultado de filter().
    const pendientes = this.tweens, efectos = this.fx;
    this.tweens = [];
    for (const tw of pendientes) {
      const k = tw.ms > 0 ? Math.max(0, Math.min(1, (now - tw.t0) / tw.ms)) : 1;
      try {
        tw.fn(tw.e(k), k);
        if (k < 1) { this.tweens.push(tw); continue; }
      } catch (err) { window.kLogErr?.(err, 'arena-animacion'); }
      tw.res();
    }
    this.fx = [];
    for (const f of efectos) {
      try { if (f.update(now)) { this.fx.push(f); continue; } }
      catch (err) { window.kLogErr?.(err, 'arena-efecto'); }
      try {
        this.s.remove(f.obj);
        f.obj.traverse?.(o => {
          if (!o.isSprite) o.geometry?.dispose();
          o.material?.dispose?.();
        });
      } catch (err) { window.kLogErr?.(err, 'arena-retirar-efecto'); }
    }
    this.mons.forEach((m, i) => {
      if (!m || m.gone) return;
      const tired = m.mood != null && m.mood < .3;
      m.fatigue += ((tired ? 1 : 0) - m.fatigue) * (1 - Math.exp(-6 * dt));
      if (m.cara) {
        try { m.cara.tick(dt, tired ? 'sad' : null); }
        catch (err) { m.cara = null; window.kLogErr?.(err, 'arena-gesto'); }
      }
      // El peso se apoya en el suelo. Al iniciar una acción cede el movimiento de reposo.
      const lift = m.baseY + (m.dy || 0);
      const idle = 1 / (1 + 8 * Math.abs(m.lean || 0) + 4 * Math.abs(m.sq || 0) + Math.abs(lift) + 12 * Math.abs(m.soft?.uCarga?.value.x || 0));
      const breath = K.pulsoArena ? K.pulsoArena(m, dt, idle) : Math.sin(t * 2.3 + m.ph) * idle;
      const lean = (m.lean || 0) * .78, compression = (m.sq || 0) * .15;
      const zoom = m.soft ? 1 : 1 + breath * .016;
      const u = m.away;
      m.spr.position.y = lift;
      if (m.glb) {
        const weight = Math.sin(t * .92 + m.ph) * .016 * idle;
        const tilt = lean - .045 * m.fatigue * idle;
        m.spr.scale.set(m.sx * (1 - compression * .5), m.h * (1 + compression), m.sz * (1 - compression * .5)).multiplyScalar(zoom);
        m.spr.rotation.x = tilt * u.z + weight * u.x;
        m.spr.rotation.z = -tilt * u.x + weight * u.z;
        m.spr.rotation.y = m.face + .045 * Math.sin(t * .92 + m.ph - .4) * idle + (m.spin || 0);
        if (m.soft && this.syncBody) this.syncBody(m, t, breath);
      } else {
        m.spr.scale.set(m.w * (1 - compression * .5) * zoom, m.h * (1 + compression) * zoom, 1);
        m.spr.material.rotation = Math.sin(t * .9 + m.ph) * .016 * idle - lean * u.x * .6;
      }
      const altitude = Math.min(1, Math.max(0, lift / m.h));
      m.shadow.scale.setScalar(1 - .32 * altitude);
      m.shadow.material.opacity = (1 - .72 * altitude) * (m.fade ?? 1);
      m.ring.material.opacity = (.45 + Math.sin(t * 3 + i) * .2) * (m.fade ?? 1); m.ring.rotation.z = t * .4; if (m.aura) { m.aura.forEach((a, k) => { a.material.rotation = t * (k ? -.35 : .5); const sc = m.h * (1.25 + .06 * Math.sin(t * 2.5 + k)); a.scale.set(sc, sc, 1); }); } if (m.orbit) { const p = m.orbit.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const a = t * (0.8 + (k % 5) * .15) + k * 2.4, rr = m.w * .55 + (k % 3) * .25; p.setXYZ(k, Math.cos(a) * rr, ((k * 37) % 100) / 100 * m.h + Math.sin(t * 2 + k) * .2, Math.sin(a) * rr); } p.needsUpdate = true; } });
    if (this.amb) { const p = this.amb.pts.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - (this.th.part === 'bubble' || this.th.part === 'firefly' ? -.01 : .012) * (.5 + this.amb.v[i]); if (y < 0) y = 18; if (y > 18) y = 0; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(t + i) * .006); } p.needsUpdate = true; }
    if (this.flames) this.flames.forEach((f, i) => { const k = 1 + Math.sin(t * 9 + i * 2) * .08 + Math.sin(t * 23 + i) * .05; f.scale.set(1.5 * k, 1.9 * k, 1); });
    // cámara con balanceo suave
    const sw = Math.sin(t * .25) * .35, sh = this.shake > 0 ? this.shake : 0; this.shake *= Math.pow(.88, dt * 60); if (this.shake < .01) this.shake = 0;
    const wide = Math.min(this.frame[0], this.frame[1]);
    const portraitBack = this.portrait ? 1 + wide * .25 : 1;
    this.cam.position.set(this.camPos.x * portraitBack + sw + Math.sin(t * 39) * .23 * sh, this.camPos.y * (this.portrait ? 1 + wide * .15 : 1) + Math.sin(t * 48) * .23 * sh, this.camPos.z * portraitBack + Math.sin(t * 31) * .23 * sh);
    // Impulso sobre la toma en curso. No altera el destino de camTo ni camHome.
    const golpe = this.golpe;
    if (golpe && now < golpe.fin) {
      const k = Math.max(0, 1 - (golpe.fin - now) / golpe.ms);
      const subida = Math.min(1, k / .14), salida = Math.max(0, (k - .32) / .68);
      const peso = subida * (2 - subida) * (1 - salida * salida * (3 - 2 * salida));
      const avance = peso * golpe.fuerza * (this.portrait ? .7 : 1);
      this.cam.position.lerp(golpe.foco, avance);
      this.cam.lookAt(golpe.mira.copy(this.camLook).lerp(golpe.foco, avance * 1.35));
    } else {
      this.golpe = null;
      this.cam.lookAt(this.camLook);
    }
    this.fitActors(dt);
    this.r.render(this.s, this.cam);
  }
  // Apartar el plano general de los botones, sin mover la trayectoria de
  // ataque. Solo se mide al abrir el panel y cuando cambia su tamaño.
  frameChoices(panel) {
    this.choiceSize?.disconnect();
    if (!panel) { this.choiceSpace = 0; return; }
    const measure = () => {
      if (!panel.isConnected || panel.classList.contains('wait')) return;
      const top = this.host.parentNode.querySelector('.ar-head').offsetHeight + 12;
      const reserve = Math.max(.14, top / this.viewH);
      this.choiceSpace = Math.min(.18, Math.max(0, (panel.offsetHeight / this.viewH - reserve) / 2));
      this.choiceVertical = Math.max(.21, 1 - reserve - panel.offsetHeight / this.viewH);
    };
    measure();
    if (window.ResizeObserver) {
      this.choiceSize = new ResizeObserver(measure);
      this.choiceSize.observe(panel); this.choiceSize.observe(this.host);
    }
  }
  // Distancia mínima del encuadre desde las cajas orientadas de los modelos,
  // contando giro, salto y retroceso. Los márgenes dejan aire para el HUD y
  // el zoom de crítico. Solo se transforma la caja, nunca la malla por cuadro.
  fitActors(dt) {
    const cam = this.cam, tan = Math.tan(cam.fov * Math.PI / 360);
    const lastLift = this.choiceLift;
    this.choiceLift += (this.choiceSpace - lastLift) * (1 - Math.exp(-dt * 10));
    if (Math.abs(this.choiceSpace - this.choiceLift) < .0001) this.choiceLift = this.choiceSpace;
    if (this.choiceLift !== lastLift) {
      // Fracciones del visor en vez de píxeles para conservar el centro al girar.
      if (this.choiceLift) cam.setViewOffset(cam.aspect, 1, 0, this.choiceLift, cam.aspect, 1);
      else cam.clearViewOffset();
    }
    const available = this.choiceSpace > 0
      ? .72 + (this.choiceVertical - .72) * Math.min(1, this.choiceLift / this.choiceSpace)
      : .72 - this.choiceLift * 2;
    const horizontal = tan * cam.aspect * .88, vertical = tan * available;
    cam.updateMatrixWorld();
    const p = this.framePoint, matrix = this.frameMatrix;
    let back = 0;
    for (let i = 0; i < this.mons.length; i++) {
      const m = this.mons[i], weight = this.frame[i];
      if (!m || m.gone || !weight || m.baseY) continue;
      if (m.frameBox) {
        m.pivot.updateWorldMatrix(true, false);
        matrix.multiplyMatrices(cam.matrixWorldInverse, m.pivot.matrixWorld);
        for (const corner of m.frameBox) {
          p.copy(corner).applyMatrix4(matrix);
          const gap = Math.max(Math.abs(p.x) / horizontal, Math.abs(p.y) / vertical) + p.z;
          back = Math.max(back, weight * gap);
        }
      } else {
        p.copy(m.g.position).add(m.spr.position);
        p.y += m.h * .5; p.applyMatrix4(cam.matrixWorldInverse);
        const gap = Math.max((Math.abs(p.x) + m.w * .54) / horizontal, (Math.abs(p.y) + m.h * .54) / vertical) + p.z;
        back = Math.max(back, weight * gap);
      }
    }
    // Abrir lo necesario de inmediato y recuperar la distancia con suavidad.
    // El ajuste no modifica la trayectoria guardada por camTo.
    this.frameBack = back + Math.max(0, this.frameBack - back) * Math.exp(-dt * 8);
    cam.translateZ(this.frameBack);
    // Ajustar sólo los sellos al margen visible del plano. La escala de
    // cada uno se reconstruye en update, por lo que también admite giros.
    for (const f of this.fx) {
      const badge = f.obj;
      if (!badge?.userData?.insignia) continue;
      p.copy(badge.position).applyMatrix4(cam.matrixWorldInverse);
      const depth = this.frameBack - p.z;
      const radius = Math.max(0, Math.min(depth * tan * cam.aspect * .947 - Math.abs(p.x),
        depth * tan * .92 - Math.abs(p.y)));
      const diameter = Math.min(badge.scale.x, radius * 2);
      badge.scale.set(diameter, diameter, 1);
    }
  }
  // pantalla: coordenadas de un punto 3D
  screenOf(v) { const p = v.clone().project(this.cam); const r = window.K?.tv?.rect(this.r.domElement) || this.r.domElement.getBoundingClientRect(); return { x: (p.x + 1) / 2 * r.width + r.left, y: (1 - p.y) / 2 * r.height + r.top }; }
  monTop(i) { const m = this.mons[i], p = m.g.position.clone().add(m.spr.position); p.y += m.h * .9; return this.screenOf(p); }
  // ángulo para que la figura 3D mire al rival (de frente, uno contra otro), girada apenas hacia la cámara para que se le vea la cara
  faceTo(i) {
    const me = this.P[i], op = this.P[1 - i], cp = this.home.pos;
    const a = Math.atan2(op.x - me.x, op.z - me.z), c = Math.atan2(cp.x - me.x, cp.z - me.z);
    let d = c - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    return i === 0 ? a + Math.sign(d) * Math.min(Math.abs(d), .45) : a - Math.sign(d) * .5; // el rival se gira un poco más hacia el jugador para que se note que lo encara
  }
  async setMon(i, c, opt = {}) {
    const TH = T(), old = this.mons[i];
    if (old) { this.s.remove(old.g); }
    const glb = K.glbFor ? await conPlazo(K.glbFor(A.img(c)), 4500) : null;
    if (this.dead) return;
    const tex = glb ? null : await conPlazo(loadTex(A.img(c)), 2500);
    if (this.dead) { tex?.dispose(); return; }
    const g = new TH.Group(); g.position.copy(this.P[i]);
    const h = (i === 0 ? 2.3 : 2.6) + c.f * .38 + (c.f === 5 ? .3 : 0) + (c.big ? .8 : 0);
    let spr, w, gl = null;
    if (glb) { // modelo 3D real: normalizado a altura 1, pies en el suelo, mirando hacia el rival
      const mdl = glb.clone(true); mdl.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o._c0 = o.material.color.clone(); o.castShadow = true; } });
      const ak = (/arena\/([a-z]+\d)\.webp/.exec(A.img(c)) || [])[1];
      const datos = ak && K.CARA?.on && await conPlazo(K.CARA.load('arena'), 1200);
      if (this.dead) return;
      const cara = datos ? await K.CARA.arena(ak, mdl).catch(() => null) : null;
      if (this.dead) return;
      const bx = new TH.Box3().setFromObject(mdl), sz = new TH.Vector3(), ct = new TH.Vector3(); bx.getSize(sz); bx.getCenter(ct);
      const k = 1 / (sz.y || 1); mdl.scale.setScalar(k); mdl.position.set(-ct.x * k, -bx.min.y * k, -ct.z * k);
      const pv = new TH.Group(); pv.rotation.y = -Math.PI / 2 - (glb.userData.yaw || 0); pv.add(mdl); spr = new TH.Group(); spr.add(pv); g.add(spr);
      // La cara se añade después de clonar el cuerpo. Sus ojos y reflejos
      // acompañan el fundido, pero solo el cuerpo tiene un color de impacto.
      const mats = [], cuerpo = [];
      mdl.traverse(o => {
        if (!o.isMesh) return;
        mats.push(o.material);
        if (o._c0) cuerpo.push(o);
      });
      let op = 1;
      spr.material = {
        get opacity() { return op; },
        set opacity(v) { op = v; for (const mat of mats) mat.opacity = v; },
        color: { setRGB(r, g, b) {
          for (const o of cuerpo) {
            const c = o._c0;
            o.material.color.setRGB(c.r * r, c.g * g, c.b * b);
          }
        } }
      };
      w = h * Math.max(.6, Math.min(1.4, Math.max(sz.x, sz.z) / (sz.y || 1))); gl = { sx: h, sz: h, face: this.faceTo(i), cara };
      gl.pivot = pv;
      gl.frameBox = [];
      for (const x of [-.5, .5]) for (const y of [0, 1]) for (const z of [-.5, .5]) {
        gl.frameBox.push(new TH.Vector3(sz.x * k * x, y, sz.z * k * z));
      }
      spr.scale.set(h, h, h);
    } else {
      if (tex && A.figuraLimpia) tex.image = A.figuraLimpia(tex.image);
      const ar = tex ? tex.image.width / tex.image.height : 1; w = h * ar;
      spr = new TH.Sprite(new TH.SpriteMaterial({ map: tex || crest(A.sp(c.sp).t), transparent: true, alphaTest: .05 }));
      spr.center.set(.5, .03); spr.scale.set(w, h, 1); g.add(spr);
    }
    const sh = new TH.Mesh(new TH.PlaneGeometry(w * 1.1, w * .55), new TH.MeshBasicMaterial({ map: SHADOW, transparent: true, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = .03; g.add(sh);
    const col = typeColor(A.sp(c.sp).t);
    const ring = new TH.Mesh(new TH.PlaneGeometry(w * 1.3, w * 1.3), new TH.MeshBasicMaterial({ map: RING, color: col, transparent: true, blending: TH.AdditiveBlending, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = .05; g.add(ring);
    const m = { g, spr, ring, w, h, baseY: 0, c, col, shadow: sh, away: this.awayOf(i), ph: i * 2.4 + c.f * .47, fatigue: 0 }; if (gl) { m.glb = true; Object.assign(m, gl); }
    if (c.f === 5) { // aura legendaria: oro metálico + color del tipo, chispas en órbita y pilar de luz
      m.aura = [col, '#ffd86b'].map((cc, k) => { const a = new TH.Sprite(new TH.SpriteMaterial({ map: k ? RING : GLOW, color: cc, transparent: true, blending: TH.AdditiveBlending, depthWrite: false, opacity: k ? .55 : .75 })); a.center.set(.5, .38); a.renderOrder = -1; g.add(a); return a; });
      const n = 40, pp = new Float32Array(n * 3), geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pp, 3));
      m.orbit = new TH.Points(geo, new TH.PointsMaterial({ map: DOT, color: '#fff2b0', size: .32, transparent: true, blending: TH.AdditiveBlending, depthWrite: false })); g.add(m.orbit);
      const pil = new TH.Mesh(new TH.CylinderGeometry(w * .35, w * .55, 14, 24, 1, true), new TH.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: .12, blending: TH.AdditiveBlending, depthWrite: false, side: TH.DoubleSide })); pil.position.y = 7; g.add(pil);
    }
    this.s.add(g); this.mons[i] = m;
    if (opt.enter !== false) await this.enter(i);
    return m;
  }
  async enter(i) {
    const m = this.mons[i], TH = T();
    this.beam(m.g.position, m.col);
    m.spr.material.opacity = 0; m.baseY = 6;
    await this.tween(520, (k) => { m.baseY = 6 * (1 - k); m.spr.material.opacity = Math.min(1, k * 2); }, 'in');
    m.baseY = 0; this.shake = .25; this.burst(m.g.position.clone().setY(.2), '#ffffff', 40, { spd: 5, up: 1, life: 600, size: .5, flat: 1 });
    K.noise && K.noise(0, .25, .25, 200);
  }
  beam(pos, col) {
    const TH = T();
    const b = new TH.Mesh(new TH.CylinderGeometry(.9, 1.3, 20, 24, 1, true), new TH.MeshBasicMaterial({ color: col, transparent: true, opacity: .6, blending: TH.AdditiveBlending, depthWrite: false, side: TH.DoubleSide }));
    b.position.set(pos.x, 10, pos.z); this.s.add(b); const t0 = performance.now();
    this.fx.push({ obj: b, update: (now) => { const k = (now - t0) / 900; b.material.opacity = .6 * (1 - k); b.scale.set(1 - k * .7, 1, 1 - k * .7); return k < 1; } });
  }
  // ráfaga de partículas genérica
  burst(at, color, n, o = {}) {
    const TH = T(); const pos = new Float32Array(n * 3), vel = [];
    for (let i = 0; i < n; i++) {
      pos[i * 3] = at.x; pos[i * 3 + 1] = at.y; pos[i * 3 + 2] = at.z;
      const a = Math.random() * Math.PI * 2, e = o.flat ? Math.random() * .25 : (Math.random() - .3) * Math.PI / 2, sp = (o.spd || 6) * (.4 + Math.random() * .8);
      vel.push([Math.cos(a) * Math.cos(e) * sp, (Math.sin(e) * sp) + (o.up || 0) * Math.random() * 3, Math.sin(a) * Math.cos(e) * sp]);
    }
    const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
    const pts = new TH.Points(geo, new TH.PointsMaterial({ map: o.tex || DOT, color, size: o.size || .45, transparent: true, depthWrite: false, blending: o.normal ? TH.NormalBlending : TH.AdditiveBlending }));
    this.s.add(pts); const t0 = performance.now(), life = o.life || 800; let last = t0;
    this.fx.push({ obj: pts, update: (now) => { const dt = Math.min(.05, (now - last) / 1000); last = now; const k = (now - t0) / life, drag = Math.pow(.97, dt * 60); const p = geo.attributes.position; for (let i = 0; i < n; i++) { const v = vel[i]; v[1] -= (o.grav ?? 4) * dt; v[0] *= drag; v[2] *= drag; p.setXYZ(i, p.getX(i) + v[0] * dt, Math.max(.05, p.getY(i) + v[1] * dt), p.getZ(i) + v[2] * dt); } p.needsUpdate = true; pts.material.opacity = 1 - k * k; return k < 1; } });
  }
  flash(color, power = 6, ms = 400) { const L = this.flashLight; L.color.set(color); L.intensity = power * 10; this.tween(ms, (k) => { L.intensity = power * 10 * (1 - k); }); }
  glowAt(at, color, size, ms) {
    const TH = T(); const s = new TH.Sprite(new TH.SpriteMaterial({ map: GLOW, color, transparent: true, blending: TH.AdditiveBlending, depthWrite: false })); s.position.copy(at); this.s.add(s); const t0 = performance.now();
    this.fx.push({ obj: s, update: (now) => { const k = (now - t0) / ms; const sc = size * (0.3 + k * 1.2); s.scale.set(sc, sc, 1); s.material.opacity = 1 - k; return k < 1; } });
  }
  shockRing(at, color, size = 6, ms = 600) {
    const TH = T(); const r = new TH.Mesh(new TH.PlaneGeometry(1, 1), new TH.MeshBasicMaterial({ map: RING, color, transparent: true, blending: TH.AdditiveBlending, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.set(at.x, .15, at.z); this.s.add(r); const t0 = performance.now();
    this.fx.push({ obj: r, update: (now) => { const k = (now - t0) / ms; const sc = .5 + size * ease.out(k); r.scale.set(sc, sc, 1); r.material.opacity = 1 - k; return k < 1; } });
  }
  async camTo(pos, look, ms = 450, e = 'io', solo = -1) {
    const p0 = this.camPos.clone(), l0 = this.camLook.clone(), weights = this.frame.slice();
    await this.tween(ms, k => {
      this.camPos.lerpVectors(p0, pos, k); this.camLook.lerpVectors(l0, look, k);
      for (let i = 0; i < 2; i++) this.frame[i] = weights[i] * (1 - k) + (solo < 0 || solo === i ? k : 0);
    }, e);
  }
  camHome(ms = 600) { return this.camTo(this.home.pos, this.home.look, ms); }
  // proyectil con estela
  async projectile(from, to, color, size = .9, ms = 450, arc = 1.2, n = 1) {
    const TH = T();
    const shots = [];
    for (let j = 0; j < n; j++) {
      const s = new TH.Sprite(new TH.SpriteMaterial({ map: GLOW, color, transparent: true, blending: TH.AdditiveBlending, depthWrite: false })); s.scale.set(size, size, 1); this.s.add(s);
      const core = new TH.Sprite(new TH.SpriteMaterial({ map: DOT, color: '#ffffff', transparent: true, blending: TH.AdditiveBlending, depthWrite: false })); core.scale.set(size * .45, size * .45, 1); s.add(core);
      shots.push(s);
    }
    let lastTrail = 0;
    await this.tween(ms, (k) => {
      shots.forEach((s, j) => { const kk = Math.max(0, Math.min(1, k * 1.25 - j * .12)); const off = (j - (n - 1) / 2) * .6; s.position.set(from.x + (to.x - from.x) * kk + off * (1 - kk), from.y + (to.y - from.y) * kk + Math.sin(kk * Math.PI) * arc, from.z + (to.z - from.z) * kk); });
      const now = performance.now(); if (now - lastTrail > 30) { lastTrail = now; shots.forEach(s => this.burst(s.position.clone(), color, 4, { spd: .6, grav: 0, life: 380, size: size * .5 })); }
    }, 'lin');
    shots.forEach(s => { this.s.remove(s); s.traverse(o => o.material?.dispose()); });
  }
  lightning(at, color) {
    const TH = T();
    for (let b = 0; b < 3; b++) {
      const pts = []; let x = at.x + (Math.random() - .5) * 2, z = at.z + (Math.random() - .5) * 2;
      for (let y = 16; y >= at.y; y -= 1.1) { pts.push(new TH.Vector3(x, y, z)); x += (Math.random() - .5) * 1.1; z += (Math.random() - .5) * 1.1; }
      pts.push(at.clone());
      const geo = new TH.BufferGeometry().setFromPoints(pts);
      const ln = new TH.Line(geo, new TH.LineBasicMaterial({ color: b ? color : '#ffffff', transparent: true, blending: TH.AdditiveBlending }));
      this.s.add(ln); const t0 = performance.now() + b * 90;
      this.fx.push({ obj: ln, update: (now) => { const k = (now - t0) / 380; ln.visible = k > 0 && (Math.floor(now / 40) % 2 === 0 || k > .5); ln.material.opacity = 1 - Math.max(0, k); return k < 1; } });
    }
  }
  rocks(at, color, big) {
    const TH = T(); const n = big ? 14 : 8;
    for (let i = 0; i < n; i++) {
      const m = new TH.Mesh(new TH.IcosahedronGeometry(.25 + Math.random() * (big ? .55 : .35), 0), new TH.MeshStandardMaterial({ color: i % 3 ? '#8b6a45' : color, roughness: .9, flatShading: true }));
      const a = i / n * Math.PI * 2, r = .6 + Math.random() * 1.2; m.position.set(at.x + Math.cos(a) * r, -1, at.z + Math.sin(a) * r); this.s.add(m);
      const t0 = performance.now() + i * 25, peak = 1.2 + Math.random() * 2.4, rx = Math.random() * 4, ry = Math.random() * 4;
      this.fx.push({ obj: m, update: (now) => { const k = (now - t0) / 1100; if (k < 0) return true; m.position.y = -1 + Math.sin(Math.min(1, k) * Math.PI) * peak; m.rotation.set(k * rx, k * ry, 0); return k < 1; } });
    }
  }
  spiral(at, color, n = 60, h = 3, ms = 900, tex) {
    const TH = T(); const pos = new Float32Array(n * 3); const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
    const pts = new TH.Points(geo, new TH.PointsMaterial({ map: tex || DOT, color, size: tex ? .4 : .38, transparent: true, depthWrite: false, blending: tex ? TH.NormalBlending : TH.AdditiveBlending })); this.s.add(pts); const t0 = performance.now();
    this.fx.push({ obj: pts, update: (now) => { const k = (now - t0) / ms; const p = geo.attributes.position; for (let i = 0; i < n; i++) { const q = i / n, a = q * Math.PI * 8 + k * 9, r = (1.7 - q) * (1 - k * .5); p.setXYZ(i, at.x + Math.cos(a) * r, q * h * Math.min(1, k * 2), at.z + Math.sin(a) * r); } p.needsUpdate = true; pts.material.opacity = 1 - Math.max(0, k - .6) / .4; return k < 1; } });
  }
  orbs(at, color, ms = 900) {
    const TH = T(); const n = 6, grp = new TH.Group(); this.s.add(grp);
    const os = []; for (let i = 0; i < n; i++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: GLOW, color, transparent: true, blending: TH.AdditiveBlending, depthWrite: false })); s.scale.set(.9, .9, 1); grp.add(s); os.push(s); }
    const t0 = performance.now();
    this.fx.push({ obj: grp, update: (now) => { const k = (now - t0) / ms; os.forEach((s, i) => { const a = i / n * Math.PI * 2 + k * 8, r = 2.4 * (1 - ease.in(k)); s.position.set(at.x + Math.cos(a) * r, at.y + Math.sin(k * 6 + i) * .4, at.z + Math.sin(a) * r); s.material.opacity = 1 - Math.max(0, k - .85) / .15; }); return k < 1; } });
  }
  charge(i, color, ms = 900, tipo, tecnica) {
    const m = this.mons[i], TH = T();
    if (!window.Path2D || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.glowAt(m.g.position.clone().setY(m.h * .43), color, m.h * 1.25, ms);
      return;
    }
    const h = m.h, ancho = Math.max(.85 * h, m.w), signo = i ? -1 : 1;
    const cinta = cintas(this, tipo, false);
    const grupo = new TH.Group();
    grupo.add(cinta);
    // El lado cercano siempre pasa junto a los pies. El lejano sube hasta
    // los hombros. Al rodear al actor la cinta queda detrás de su silueta.
    const n = ms < 700 ? 20 : 36;
    const geo = new TH.BufferGeometry();
    const pos = new TH.Float32BufferAttribute(new Float32Array(n * 3), 3);
    geo.setAttribute('position', pos);
    const motas = new TH.Points(geo, new TH.PointsMaterial({ map: DOT, color,
      size: h * .095, transparent: true, opacity: 0, depthWrite: false, blending: TH.AdditiveBlending }));
    motas.frustumCulled = false;
    grupo.add(motas);
    const estilo = A.MOVE_BODY?.[tecnica];
    const salto = ['leap', 'pounce', 'dig', 'stomp', 'dash', 'headbutt'].includes(estilo);
    const gesto = (id, segundos) => {
      try { m.cara?.set(id, segundos); }
      catch (err) { m.cara = null; window.kLogErr?.(err, 'arena-gesto'); }
    };
    const apoyo = m.soft?.uCarga?.value;
    if (tecnica) gesto('focus', ms / 1000);
    let decidido = false;
    addFx(this, grupo, ms, k => {
      const recoger = ease.io(Math.min(1, k / .71)), soltar = ease.io(Math.max(0, (k - .71) / .29));
      const tension = recoger - soltar;
      // El Golpe Final ya tiene anticipación propia. En el resto se apoyan
      // los pies, se gira la parte alta y se recoge el gesto antes de atacar.
      if (tecnica) {
        const fuerza = tension * (salto ? 1 : .76);
        const giro = k < 1 ? signo * (tension * .13 - .042 * Math.sin(Math.PI * soltar)) : 0;
        apoyo?.set(-.064 * fuerza, -.045 * fuerza, giro);
        if (!decidido && k >= .72) {
          decidido = true;
          gesto('effort', .4 + ms * .00027);
        }
      }
      const r = ancho * Math.min(1, .60 + .45 * this.cam.aspect) * (.82 - .23 * recoger + .22 * soltar);
      const alpha = Math.min(1, k * 6, (1 - k) * 5);
      const fase = signo * (k * 2.3 + recoger * 1.6 + soltar * .65) + .3;
      grupo.position.copy(m.g.position);
      grupo.rotation.y = Math.atan2(this.cam.position.x - grupo.position.x, this.cam.position.z - grupo.position.z);
      cinta.rotation.set(.24 * h / r, fase, 0, 'XYZ');
      cinta.scale.set(r, h, r);
      cinta.position.y = h * (.36 + .09 * recoger - .09 * soltar);
      cinta.material.opacity = alpha;
      for (let j = 0; j < n; j++) {
        const u = (j * .618 + k * .68) % 1, a = j * 2.4 + fase * .77;
        const d = r * (1.25 - .45 * u);
        pos.setXYZ(j, Math.sin(a) * d, h * (u * .85 + .06 - .19 * Math.cos(a)), Math.cos(a) * d);
      }
      pos.needsUpdate = true;
      motas.material.opacity = alpha * .9;
    });
  }
  ondaElemento(m, tipo, grande) {
    if (!window.Path2D || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const origen = m.g.position, onda = cintas(this, tipo, true);
    const radio = Math.min(3.5, m.w * .42 + (grande ? 2.15 : 1.1));
    onda.position.copy(origen); onda.position.y = .09;
    addFx(this, onda, grande ? 780 : 540, k => {
      const avance = ease.out(k);
      onda.scale.setScalar(.44 + (radio - .44) * avance);
      onda.rotation.y = avance * 1.12;
      onda.material.opacity = Math.min(1, k * 12) * (1 - ease.io(k));
    });
  }
  async hitMon(i, crit, hold = 50, guard) {
    const m = this.mons[i], start = m.spr.position.clone();
    const power = guard === 'p' ? .32 : guard ? .6 : 1;
    const apoyo = m.soft?.uCarga?.value;
    const quiet = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!quiet) this.shake = Math.max(this.shake, crit ? .55 : .3) * power;
    // Una sola curva para la traslación y la postura. La pausa pertenece al
    // contacto, sin detener partículas, cámara ni el reloj de los controles.
    const attack = 85, release = 390, total = attack + hold + release;
    await this.tween(total, k => {
      const ms = k * total;
      const recoil = ms < attack ? ease.out(ms / attack)
        : ms < attack + hold ? 1 : 1 - ease.io((ms - attack - hold) / release);
      // Si se cubre, apoya el peso hacia el golpe y recupera el equilibrio.
      const settle = Math.max(0, (ms - attack - hold) / release);
      const support = quiet ? 0 : Math.sin(Math.PI * settle) ** 2 * settle * power;
      // Con patas apoyadas sólo ceden los hombros. La guardia se inclina
      // hacia el escudo y el golpe libre hace girar el torso hacia fuera.
      if (!quiet && apoyo) {
        const peso = recoil * power;
        apoyo.set((guard ? .048 : crit ? -.115 : -.08) * peso + (guard ? -.02 : .03) * support,
          -.04 * peso - .022 * support, (i ? -1 : 1) * (guard ? .05 : .145) * (peso - .36 * support));
      } else if (!quiet) {
        m.lean = (guard ? -.12 : crit ? .29 : .19) * recoil + (guard ? .09 : -.14) * support;
        m.sq = -.2 * recoil - .08 * support;
        const d = recoil * (crit ? .21 : .12) * power;
        m.spr.position.x = start.x + m.away.x * d;
        m.spr.position.z = start.z + m.away.z * d;
      }
      if (guard) m.spr.material.color.setRGB(1 - .18 * recoil, 1, 1);
      else m.spr.material.color.setRGB(1, 1 - .5 * recoil, 1 - .5 * recoil);
    }, 'lin');
    apoyo?.set(0, 0, 0);
  }
  async lunge(i) {
    const m = this.mons[i]; if (!m || m.gone) return;
    const origin = m.g.position.clone(), u = m.away;
    const move = d => m.g.position.set(origin.x + u.x * d, origin.y, origin.z + u.z * d);
    this.emote(i, 'angry', 900);
    await this.tween(250, k => { move(.33 * k); m.sq = -.15 * k; m.lean = .12 * k; }, 'io');
    await this.tween(240, (x, k) => {
      move(.33 - 1.36 * x); m.dy = .25 * Math.sin(k * Math.PI);
      m.sq = -.15 + .22 * x; m.lean = .12 - .32 * x;
    }, 'io');
    this.tween(300, (x, k) => {
      move(-1.03 * (1 - x)); m.dy = .64 * k * (1 - k);
      m.sq = .07 * (1 - x); m.lean = -.2 * (1 - x);
    }, 'io');
  }
  // un ataque completo según el tipo y la fuerza
  remate(to, col, tier) {
    if (this.dead || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ult = tier >= 4, ms = ult ? 640 : tier >= 3 ? 480 : 340;
    this.impulsoAmbiente?.(to, ult ? 1 : tier >= 3 ? .76 : .42);
    this.golpe = { fin: performance.now() + ms, ms, foco: to.clone(), mira: to.clone(),
      fuerza: ult ? .13 : tier >= 3 ? .095 : .07 };
    if (tier >= 2) {
      this.glowAt(to, col, ult ? 6 : 3.5, ms);
      this.burst(to, '#fff5cf', ult ? 18 : 9, { spd: 5, up: 2, size: .24, life: ms });
    }
  }
  accent(at, height, col, body, tier, combo, final = false, element) {
    if (this.dead || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const style = ['spin', 'whip', 'dash', 'pounce'].includes(body) ? 'cut'
      : ['cast', 'float', 'meditate', 'dance', 'breath'].includes(body) ? 'seal' : 'strike';
    const TH = T(), start = performance.now(), triple = combo === 3;
    const ms = final ? 760 : tier >= 3 ? 510 : 340;
    const count = triple ? 3 : final || tier >= 4 ? 2 : 1;
    for (let j = 0; j < count; j++) {
      const badge = j === 1 && element && tier >= 4;
      const mat = new TH.SpriteMaterial({ map: badge ? crest(element) : strokeMap(j ? 'seal' : style), depthWrite: false,
        color: badge ? '#ffffff' : j ? '#ffdf83' : col, transparent: true, opacity: 0 });
      const obj = new TH.Sprite(mat);
      obj.userData.insignia = !!badge;
      obj.position.copy(at); this.s.add(obj);
      this.fx.push({ obj, update: now => {
        const k = (now - start - j * 90) / ms;
        if (k < 0) return true;
        if (k >= 1) return false;
        const grow = ease.out(Math.min(1, k / .7));
        const d = height * (1.25 + grow * .69 + j * .17);
        obj.scale.set(d, d, 1);
        mat.rotation = (j % 2 ? -1 : 1) * (.3 + grow * (style === 'cut' ? 1.35 : .38));
        mat.opacity = Math.min(1, k * 14) * (1 - ease.io(k));
        return true;
      } });
    }
  }
  async attack(i, type, tier, banner, id, cue) {
    const TH = T(); const j = 1 - i; const me = this.mons[i], tg = this.mons[j]; if (!me || !tg) return;
    const col = typeColor(type === 'neutro' ? null : type) || '#ffd45a';
    const from = me.g.position.clone().setY(me.h * .55), to = tg.g.position.clone().setY(tg.h * .5), ground = tg.g.position.clone();
    const ult = tier >= 4;
    // tomas de película para figuras 3D: plano heroico de frente en contrapicado, carga con acercamiento lento y paneo lateral al disparar
    const d = new TH.Vector3(tg.g.position.x - me.g.position.x, 0, tg.g.position.z - me.g.position.z).normalize();
    let side = new TH.Vector3(-d.z, 0, d.x); const hp = this.home.pos.clone().sub(me.g.position); if (side.dot(hp) < 0) side.negate();
    const R = Math.max(me.h, me.w) * 1.25, look = me.g.position.clone().setY(me.h * .55), mid = me.g.position.clone().lerp(tg.g.position, .5).setY(1.4);
    const hero = (r, y) => me.g.position.clone().addScaledVector(d, r * .85).addScaledVector(side, r * .62).setY(y);
    if (ult && me.glb) {
      await this.camTo(hero(R * 1.35, me.h * .46), look, 420, 'out', i);
      this.charge(i, col, 1300, type, id); K.tone && K.tone(180, 0, 1.3, 'sawtooth', .05, 900);
      const dolly = this.camTo(hero(R * .85, me.h * .43), look.clone().setY(me.h * .51), 1300, 'io', i); banner && banner(); await dolly;
      this.flash(col, 6, 250); this.shake = .35;
      await this.camTo(mid.clone().addScaledVector(side, cue && (cue.guard || !cue.hit) ? 17 : 13).setY(3.2), mid, 300, 'out');
    } else if (ult) {
      const back = me.g.position.clone().add(new TH.Vector3(i ? 2.5 : -2.5, me.h * .6, i ? -4 : 4.5));
      await this.camTo(back, me.g.position.clone().setY(me.h * .55), 500, 'io', i);
      this.charge(i, col, 1100, type, id); K.tone && K.tone(180, 0, 1.1, 'sawtooth', .05, 900);
      banner && banner(); await sleep(1100);
      await this.camTo(new TH.Vector3(i ? 6 : -6, 4.5, i ? -3 : 8), new TH.Vector3((from.x + to.x) / 2, 1.4, (from.z + to.z) / 2), 380);
    } else if (tier >= 2 && me.glb) {
      await this.camTo(hero(R * 1.15, me.h * .46), look, 380, 'out', i); banner && banner(); this.charge(i, col, 500, type, id); await sleep(450);
      await this.camTo(mid.clone().addScaledVector(side, cue && (cue.guard || !cue.hit) ? 17 : 11).setY(2.8), mid, 260, 'out');
    } else if (tier >= 2) {
      const over = me.g.position.clone().add(new TH.Vector3(i ? 3 : -3.2, 2.4, i ? -3.6 : 4.2));
      await this.camTo(over, to, 420, 'io', j); banner && banner();
    } else {
      banner && banner();
      // El plano corto de los poderes ya anticipa al atacante. En un golpe
      // básico marcamos su lado sin interrumpir la lectura del tablero.
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const triple = cue && cue.combo === 3;
        await this.camTo(this.camPos.clone().lerp(mid, triple ? .085 : .045),
          this.camLook.clone().lerp(look, triple ? .17 : .1), triple ? 260 : 180);
      }
    }
    await this.lunge(i);
    // Una embestida cambia la posición del emisor durante la preparación.
    from.copy(me.g.position).setY(me.h * .55 + (me.dy || 0));
    const big = tier >= 3, n = ult ? 3 : 1, sz = ult ? 2 : big ? 1.4 : .9;
    // Un ataque fallido no debe explotar en el blanco. La postura y el
    // encuadre del emisor se conservan hasta que pase la estela.
    if (cue && !cue.hit) {
      await this.miss(j, { from, col, big });
      cue.evaded = true;
      return;
    }
    if (cue && cue.guard) {
      // El escudo se levanta antes de la llegada. Todos los poderes que
      // emplean el punto de destino estallan en su cara externa.
      guardFx(this, tg, cue.guard === 'p');
      to.copy(tg.shield.obj.position);
      ground.copy(to).setY(0);
    }
    const own = id && FX[id];
    if (own) {
      try { await own(this, from, to, ground, me, tg, big); }
      catch (err) {
        window.kLogErr?.(err, 'arena-poder-' + id);
        // El daño lo calcula el combate una sola vez al volver de attack().
        this.burst(to, col, 12);
      }
    }
    else switch (type) {
      case 'agua': this.snd('water'); await this.projectile(from, to, col, sz, 420, 1.4, n); this.spiral(ground, '#bfe8ff', big ? 120 : 60, big ? 5 : 3, 900); this.burst(to, '#9fd8ff', big ? 90 : 45, { spd: 7, up: 1, size: .5 }); this.shockRing(ground, col, big ? 9 : 5); break;
      case 'fuego': this.snd('fire'); await this.projectile(from, to, '#ff7a2e', sz, 400, 1, n); this.burst(to, '#ffb347', big ? 120 : 60, { spd: 8, up: 2, size: .6 }); this.burst(to, '#ff3d1f', big ? 60 : 30, { spd: 4, grav: -2, life: 1300, size: .5 }); this.glowAt(to, '#ff8a3d', big ? 8 : 5, 600); this.flash('#ff7a2e', big ? 8 : 5); break;
      case 'planta': this.snd('leaf'); this.spiral(ground, '#7be07f', big ? 110 : 55, big ? 5 : 3.2, 1000, LEAF); await this.projectile(from, to, col, sz * .8, 380, .6, ult ? 5 : 2); this.burst(to, '#b9ff9a', big ? 70 : 35, { spd: 6, up: 1, size: .55, tex: LEAF, normal: 1 }); break;
      case 'tierra': this.snd('rock'); this.rocks(ground, '#c79a5b', big); this.shockRing(ground, '#c79a5b', big ? 12 : 7, 700); this.shake = big ? 1 : .6; await sleep(420); this.burst(ground.clone().setY(.3), '#d9b98a', big ? 80 : 40, { spd: 6, up: 1.5, size: .7, normal: 1 }); break;
      case 'rayo': this.snd('zap'); this.lightning(to.clone().setY(0), col); if (ult) { await sleep(120); this.lightning(to.clone().setY(0), '#ffffff'); } this.flash('#fff6c0', big ? 10 : 6, 300); this.glowAt(to, '#fff19a', big ? 9 : 5, 420); await sleep(260); this.burst(to, '#fff4a0', big ? 80 : 40, { spd: 9, size: .4 }); break;
      case 'espiritu': this.snd('ghost'); this.orbs(to, col, 850); await sleep(700); this.glowAt(to, '#b48cff', big ? 9 : 5, 700); this.burst(to, '#c7a6ff', big ? 90 : 45, { spd: 5, grav: -1.5, life: 1200, size: .55 }); break;
      default: this.snd('gold'); await this.projectile(from, to, '#ffd45a', sz * 1.2, 380, .8, 1); this.shockRing(ground, '#ffd45a', 10, 800); this.glowAt(to, '#fff0a0', 9, 700); this.burst(to, '#ffe28a', 100, { spd: 8, size: .5 }); this.flash('#ffe28a', 8);
    }
    // Al cubrirse el sello recibe el golpe en hitMon. Evitar apilar
    // el destello, los trazos de daño y el zoom propios de un golpe directo.
    if (cue && cue.guard) return;
    const combo = cue && cue.combo;
    this.accent(to, Math.max(tg.w, tg.h), col, A.MOVE_BODY && A.MOVE_BODY[id], tier, combo, false, type);
    this.remate(to, col, combo === 3 ? Math.max(3, tier) : tier);
    if (tier >= 2) this.ondaElemento(tg, type, big);
    if (ult) { this.flash(col, 5, 460); this.shake = .82; }
  }
  async heal(i, color = '#8dff9c', id) { const m = this.mons[i]; this.snd('heal'); if (id && await this.selfFx(i, id)) return; this.spiral(m.g.position, color, 70, m.h * 1.2, 1000); this.glowAt(m.g.position.clone().setY(m.h * .5), color, m.h * 2, 900); await sleep(700); }
  async buff(i, color = '#ffd45a', id) { const m = this.mons[i]; this.snd('buff'); if (id && await this.selfFx(i, id)) return; this.shockRing(m.g.position, color, 5, 700); this.burst(m.g.position.clone().setY(.2), color, 40, { spd: 1.5, grav: -5, life: 1000, size: .4 }); await sleep(600); }
  async miss(i, shot) {
    const m = this.mons[i]; if (!m || m.gone) return;
    const TH = T(), origin = m.g.position.clone(), u = m.away;
    const quiet = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sq = m.sq || 0, dy = m.dy || 0, lean = m.lean || 0, spin = m.spin || 0;
    // La sombra sigue anclada al suelo. El rival desvía el cuerpo mientras
    // el poder cruza por debajo, sin estirar extremidades ni cambiar pesos.
    const arc = shot ? Math.min(1.05, .42 * m.h) : .26;
    const streaks = [], dir = new TH.Vector3(), pos = new TH.Vector3();
    if (shot && !quiet) {
      dir.subVectors(origin, shot.from).setY(0).normalize();
      // Una estela de tres capas, sin ráfagas de partículas por fotograma.
      for (const [map, color, length, height] of [[GLOW, shot.col, 3, .94], [DOT, shot.col, 1.9, .31], [DOT, '#ffffff', 1.3, .14]]) {
        const sp = new TH.Sprite(new TH.SpriteMaterial({ map, color, transparent: true, depthWrite: false, opacity: 0 }));
        const size = shot.big ? 1.18 : 1;
        sp.scale.set(length * size, height * size, 1);
        sp.center.x = .8;
        streaks.push(sp);
        this.s.add(sp);
      }
    }
    try {
      const fade = t => ease.io(Math.max(0, Math.min(1, t)));
      await this.tween(quiet ? 340 : shot ? 770 : 480, k => {
        const launch = Math.min(1, Math.max(0, (k - .12) / .6));
        const jump = quiet ? 0 : 16 * launch * launch * (1 - launch) * (1 - launch);
        const shift = fade((k - .1) / .35) - fade((k - .55) / .45);
        const land = quiet ? 0 : fade((k - .59) / .13) - fade((k - .72) / .28);
        // Flexión previa y frenada al apoyar, con velocidad nula en los extremos.
        const crouch = quiet ? 0 : fade(k / .115) - fade((k - .115) / .14);
        const dist = shift * (quiet ? .12 : .55) - .085 * crouch;
        m.sq = sq - .12 * crouch - .15 * land;

        m.g.position.set(origin.x + u.x * dist, origin.y, origin.z + u.z * dist);
        m.dy = dy + arc * jump;
        m.lean = lean + (quiet ? 0 : .16 * jump - .09 * land - .075 * crouch);
        m.spin = spin + (i ? -1 : 1) * .24 * jump;
        if (!streaks.length) return;
        const travel = Math.min(1, k / .46);
        pos.lerpVectors(shot.from, origin, travel);
        pos.y = .25 + (shot.from.y - .25) * (1 - travel) ** 2;
        pos.addScaledVector(dir, Math.max(0, k - .46) * 16);
        // Dirección en el plano de la cámara, incluso tras girar el iPad.
        const e = this.cam.matrixWorld.elements;
        const angle = Math.atan2(e[4] * dir.x + e[6] * dir.z, e[0] * dir.x + e[2] * dir.z);
        for (const sp of streaks) {
          sp.position.copy(pos);
          sp.material.rotation = angle;
          sp.material.opacity = fade(k / .16) - fade((k - .54) / .23);
        }
      }, 'lin');
    } finally {
      m.g.position.copy(origin); m.sq = sq; m.dy = dy; m.lean = lean; m.spin = spin;
      for (const sp of streaks) { this.s.remove(sp); sp.material.dispose(); }
    }
  }
  // El núcleo recorre el frente del atacante. Las dos cintas comparten
  // geometría y material, sin crear objetos por cada muestra del vuelo.
  estelaFinal(origen, destino, lateral, radio, color, ms) {
    const TH = T(), n = 28, geo = new TH.BufferGeometry();
    const pos = new TH.Float32BufferAttribute(2 * n * 6 * 3, 3);
    geo.setAttribute('position', pos);
    const cinta = new TH.Mesh(geo, new TH.MeshBasicMaterial({
      color, side: TH.DoubleSide, transparent: true, depthWrite: false, blending: TH.AdditiveBlending
    }));
    cinta.frustumCulled = false;
    const core = new TH.Sprite(new TH.SpriteMaterial({ map: GLOW, color, transparent: true, depthWrite: false, blending: TH.AdditiveBlending }));
    const centro = new TH.Sprite(new TH.SpriteMaterial({ map: DOT, transparent: true, depthWrite: false, blending: TH.AdditiveBlending }));
    const punto = (v, u) => {
      v.lerpVectors(origen, destino, u);
      v.y += radio * Math.sin(Math.PI * u) * .65;
      return v;
    };
    const a = new TH.Vector3(), b = new TH.Vector3(), c = new TH.Vector3(), d = new TH.Vector3();
    const borde = (v, u, ang, r) => {
      punto(v, u).addScaledVector(lateral, Math.cos(ang) * r);
      v.y += Math.sin(ang) * r;
    };
    const nucleo = new TH.Group(); nucleo.add(core, centro);
    addFx(this, nucleo, ms, t => {
      punto(nucleo.position, t * t);
      core.scale.setScalar(radio * (1.5 + t));
      centro.scale.setScalar(radio * (.32 + .32 * t));
    });
    addFx(this, cinta, ms, t => {
      let offset = 0;
      const put = v => pos.setXYZ(offset++, v.x, v.y, v.z);
      for (let j = 0; j < 2; j++) {
        for (let k = 0; k <= n; k++) {
          const f = k / n, u = Math.max(0, t - .52 * (1 - f)) ** 2;
          const ang = Math.PI * (j + 2.2 * u - 1.3 * t);
          const r = radio * (.63 - .48 * f) * Math.min(1, t * 5);
          borde(c, u, ang, r); borde(d, u, ang, r + radio * .15 * f);
          if (k) { put(a); put(b); put(c); put(b); put(d); put(c); }
          a.copy(c); b.copy(d);
        }
      }
      pos.needsUpdate = true;
    });
  }
  // Golpe Final. En el mismo eje, del apoyo a la suspensión y al aterrizaje.
  async finisher(i, type) {
    const TH = T(), j = 1 - i, me = this.mons[i], tg = this.mons[j]; if (!me || !tg) return;
    const element = type || 'neutro', col = typeColor(element === 'neutro' ? null : element);
    const quiet = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const home = me.g.position.clone(), tp = tg.g.position.clone();
    const axis = tp.clone().sub(home).normalize(), side = new TH.Vector3(-axis.z, 0, axis.x);
    if (side.dot(this.home.pos.clone().sub(home)) < 0) side.negate();
    const size = Math.max(me.h, me.w), span = home.distanceTo(tp);
    const from = home.clone().setY(me.h * .53), to = tp.clone().setY(tg.h * .5);
    this.snd('fin');
    if (quiet) {
      this.glowAt(from, col, me.h * 1.3, 620);
      await this.tween(620, () => {});
      this.snd('whoosh');
      await this.projectile(from, to, col, 1.1, 580, .4, 1);
    } else {
      // Cerrar el plano por el mismo lado del eje, sin cruzar al oponente.
      const close = home.clone().addScaledVector(side, size * 1.4).addScaledVector(axis, size * .9).setY(me.h * .39);
      await this.camTo(close, from, 640, 'io', i);
      const wind = home.clone().addScaledVector(axis, -size * .12);
      const near = wind.clone().addScaledVector(side, size * 1.12).addScaledVector(axis, size * .55).setY(me.h * .34);
      const badge = new TH.Sprite(new TH.SpriteMaterial({ map: crest(element), transparent: true, depthWrite: false }));
      badge.userData.insignia = true;
      badge.position.copy(from).addScaledVector(side, -.35 * size);
      this.charge(i, col, 1560, element);
      this.spiral(home, col, 90, me.h * 1.45, 1580);
      addFx(this, badge, 1560, k => {
        const ready = ease.io(k);
        badge.scale.setScalar(size * (1.96 - .36 * ready));
        badge.material.rotation = (i ? -1 : 1) * (1 - ready) * 1.25;
        badge.material.opacity = Math.min(1, k * 4, (1 - k) * 6);
      });
      await Promise.all([this.camTo(near, wind.clone().setY(from.y), 1560, 'io', i),
        this.tween(1560, k => {
          me.g.position.lerpVectors(home, wind, k); me.lean = .13 * k; me.sq = -.15 * k;
        }, 'io')]);

      // Abrir para el salto. Reservar espacio para las dos siluetas,
      // incluso si se enfrentan dos evoluciones grandes.
      const wide = from.clone().lerp(to, .46);
      // En vertical la cámara queda fuera de la tarima. Elevar el objetivo
      // para no mostrar la parte inferior del escenario al abrir el plano.
      const low = wide.clone().addScaledVector(side, span * 1.23).addScaledVector(axis, -1.55).setY(this.portrait ? 4.2 : Math.max(1.1, wide.y * .7));
      const gap = Math.min(span * .8, .52 * (me.w + tg.w) + .65);
      const contact = tp.clone().addScaledVector(axis, -gap);
      const lift = Math.max(.22 * me.h, to.y - me.h * .4);
      const impact = to.clone().addScaledVector(axis, -tg.w * .43).addScaledVector(side, tg.w * .17);
      const focus = contact.clone().setY(from.y + lift).lerp(to, .54);
      const lens = focus.clone().addScaledVector(side, gap + 2.8).addScaledVector(axis, -.85).setY(this.portrait ? 3.4 : Math.max(1.15, focus.y * .64));
      const origin = wind.clone().setY(from.y).addScaledVector(axis, me.w * .41).addScaledVector(side, me.w * .17);
      this.glowAt(origin, col, size * .76, 470);
      await this.camTo(low, wide, 400, 'io');
      this.shockRing(wind, col, me.h * 1.55, 520); this.snd('whoosh');
      this.estelaFinal(origin, impact, side, Math.min(1.34, size * .36), col, 680);
      await this.tween(680, k => {
        const u = k * k, arc = Math.sin(Math.PI * u);
        me.g.position.lerpVectors(wind, contact, u);
        me.dy = lift * u + arc * me.h * .26;
        me.lean = .13 - .32 * ease.io(Math.min(1, k * 1.45));
        me.sq = -.15 * (1 - Math.min(1, k * 4));
        this.camPos.lerpVectors(low, lens, u); this.camLook.lerpVectors(wide, focus, u);
      }, 'lin');
      // La onda nace en el borde visible de la silueta. El centro queda
      // transparente para leer las caras durante la pausa.
      const onda = new TH.Sprite(new TH.SpriteMaterial({ map: RING, color: col, transparent: true, depthWrite: false, blending: TH.AdditiveBlending }));
      onda.position.copy(impact);
      addFx(this, onda, 460, t => {
        const r = Math.min(size, tg.h) * (.26 + 1.15 * ease.out(t));
        onda.scale.set(r * .64, r, 1); onda.material.rotation = -.27 * axis.x; onda.material.opacity = 1 - t;
      });
      this.glowAt(impact, '#fff8c5', Math.min(size, tg.h) * 1.28, 330);
      this.burst(impact, '#fff2c4', 42, { spd: 7, size: .17 });
      this.shake = .29;
      if (type === 'rayo') this.lightning(tp, col);
    }
    this.flash(col, quiet ? .65 : 2.65, 410); this.snd('slam');
    const signature = type === 'agua' || type === 'planta' ? 'spin' : type === 'espiritu' || type === 'fuego' ? 'cast' : 'stomp';
    if (!quiet) {
      this.accent(to, Math.max(tg.w, tg.h), col, signature, 4, 0, true, element);
      this.impulsoAmbiente?.(tp, 1);
      this.ondaElemento(tg, element, true); this.shockRing(tp, col, 10, 780);
      this.burst(to, col, 70, { spd: 9, up: 2, size: .27 });
      if (type === 'tierra') this.rocks(tp, '#c79a5b', true);
      if (type === 'planta' || type === 'agua') this.spiral(tp, type === 'agua' ? '#bfe8ff' : '#7be07f', 90, 5, 1000);
      const apex = me.g.position.clone(), lift = me.dy;
      const reverse = tp.clone().addScaledVector(axis, .76);
      // Sostener la pose solo en el contacto. El polvo y la luz siguen vivos.
      await this.tween(140, () => {});
      const end = tp.clone().addScaledVector(side, Math.max(5.4, tg.h * 1.45)).addScaledVector(axis, -2.1).setY(tg.h * .69);
      await Promise.all([this.camTo(end, to, 1220, 'io', j), this.tween(1220, t => {
        const land = Math.min(1, t / .78), f = ease.io(land);
        me.g.position.lerpVectors(apex, home, f);
        me.dy = lift * (1 - f) + me.h * .18 * Math.sin(Math.PI * land);
        me.lean = -.19 * (1 - f);
        me.sq = -.13 * Math.sin(Math.PI * Math.max(0, (t - .78) / .22));
        const push = ease.out(Math.min(1, t / .32)) - ease.io(Math.max(0, (t - .36) / .64));
        tg.g.position.lerpVectors(tp, reverse, push);
        tg.lean = .25 * push; tg.sq = -.13 * push; tg.dy = .24 * push;
      }, 'lin')]);
      me.g.position.copy(home); tg.g.position.copy(tp);
      me.dy = me.lean = me.sq = tg.dy = tg.lean = tg.sq = 0;
    }
    // el rival se convierte en luz
    tg.spr.material.color.setRGB(3, 3, 3); this.glowAt(to, '#ffffff', tg.h * 4, 1200);
    this.burst(to, '#ffffff', quiet ? 16 : 120, { spd: 4, grav: -3, life: 1600, size: .45, normal: 1 }); this.burst(to, col, quiet ? 8 : 80, { spd: 3, grav: -4, life: 1800, size: .55 });
    await this.tween(1100, (k) => { tg.spr.material.opacity = 1 - k; tg.fade = 1 - k; }, 'in');
    tg.gone = true; this.s.remove(tg.g); this.shake = 0;
    await this.camHome(900);
  }
  async faint(i) {
    const m = this.mons[i]; if (!m || m.gone) return; this.snd('faint');
    this.burst(m.g.position.clone().setY(.3), '#ffffff', 50, { spd: 3, grav: -1, life: 900, size: .6, normal: 1 });
    await this.tween(700, (k) => { m.baseY = -k * m.h * .9; m.spr.material.opacity = 1 - k; m.ring.material.opacity = 0; }, 'in');
    m.gone = true; this.s.remove(m.g);
  }
  // sonidos sintetizados para cada tipo
  snd(k) {
    if (!K.tone || !K.sfx.on) return; const t = K.tone, n = K.noise;
    ({ water: () => { n(0, .5, .18, 900); t(400, 0, .3, 'sine', .08, 180); },
      fire: () => { n(0, .6, .3, 300); t(120, 0, .5, 'sawtooth', .06, 60); },
      leaf: () => { n(0, .45, .1, 4000); t(700, 0, .2, 'triangle', .06, 1200); },
      rock: () => { n(0, .7, .5, 90); t(70, 0, .6, 'sine', .35, 35); },
      zap: () => { n(0, .3, .25, 6000); t(1400, 0, .25, 'square', .05, 200); },
      ghost: () => { t(300, 0, .8, 'sine', .08, 600); t(450, .1, .7, 'sine', .05, 200); },
      gold: () => { [784, 1047, 1319, 1568].forEach((f, i) => t(f, i * .06, .4, 'triangle', .08)); },
      heal: () => { [523, 659, 784, 1047].forEach((f, i) => t(f, i * .08, .3, 'sine', .08)); },
      buff: () => { t(300, 0, .35, 'square', .05, 900); },
      faint: () => { t(500, 0, .7, 'triangle', .1, 80); },
      fin: () => { t(90, 0, 1.6, 'sawtooth', .07, 600); t(45, 0, 1.6, 'sine', .25, 90); n(0, 1.6, .12, 2000); },
      whoosh: () => { n(0, .7, .3, 1800); t(900, 0, .6, 'sine', .05, 120); },
      slam: () => { n(0, 1.2, .6, 120); t(60, 0, 1.2, 'sine', .45, 28); [523, 659, 784, 1047, 1319].forEach((f, k) => t(f, .35 + k * .07, .6, 'triangle', .07)); } }[k] || (() => { }))();
  }
  dispose() { this.dead = true; window.removeEventListener('resize', this.onR); this.tvSize?.disconnect(); this.choiceSize?.disconnect();
    this.pinceles?.forEach(t => t.dispose()); this.pinceles?.clear();
    try { this.r.dispose(); this.r.forceContextLoss && this.r.forceContextLoss(); } catch (e) { } this.r.domElement.remove(); }
};
// ---------- animación propia de cada poder ----------
const SP = A.Scene.prototype;
// ---------- lujo: emociones, reacciones del cuerpo y celebración ----------
SP.awayOf = function (i) { const me = this.P[i], op = this.P[1 - i]; const x = me.x - op.x, z = me.z - op.z, l = Math.hypot(x, z) || 1; return { x: x / l, z: z / l }; };
// burbujas de emoción: íconos dibujados (KICO, arena-data.js), sin emojis
const EMO = { angry: 'enojo', sweat: 'agua', dizzy: 'aturdido', joy: 'nota', heart: 'corazon', spark: 'brillo', fire: 'fuego', shock: 'aviso', tear: 'agua' };
const CARA_EMO = { tear: 'cry', dizzy: 'dizzy', sweat: 'hurt', angry: 'angry', heart: 'smile', spark: 'focus', joy: 'win', shock: 'shock', fire: 'effort' };
SP.emote = function (i, k, ms = 1200) {
  const m = this.mons[i]; if (!m || m.gone || this.dead) return; if (m.cara && CARA_EMO[k]) m.cara.set(CARA_EMO[k], ms / 1000 + .4);
  const p = this.monTop(i), e = document.createElement('div'); e.className = 'ar-emo ' + k; e.innerHTML = window.KICO ? KICO.svg(EMO[k] || 'brillo') : '';
  e.style.left = (p.x + (i ? -1 : 1) * 38) + 'px'; e.style.top = (p.y - 4) + 'px'; e.style.animationDuration = ms + 'ms';
  document.body.appendChild(e); setTimeout(() => e.remove(), ms + 60);
};
SP.setMood = function (i, r) { const m = this.mons[i]; if (!m) return; const was = m.mood == null ? 1 : m.mood; m.mood = r; if (r < .3 && was >= .3 && r > 0) setTimeout(() => this.emote(i, 'tear', 1300), 500); };
// Emblema de guardia con un motivo de tres hojas. Dos mapas compartidos
// entre peleas, sin luces adicionales ni geometrías generadas por cuadro.
const guards = {};
const guardMap = perfect => guards[perfect] || (guards[perfect] = canvasTex(256, 256, g => {
  const hi = perfect ? '#fffbb8' : '#c0fbff', edge = perfect ? '#ffac30' : '#35e4ff';
  const paint = g.createLinearGradient(0, 40, 0, 218);
  paint.addColorStop(0, perfect ? '#fff68a' : '#7dfbff');
  paint.addColorStop(.6, perfect ? '#eb7720' : '#2270de');
  paint.addColorStop(1, perfect ? '#a83229' : '#273486');
  g.translate(128, 128); g.lineJoin = 'round';
  const shield = new Path2D('M0 -92 Q37 -69 80 -68 Q80 53 0 96 Q-80 53 -80 -68 Q-37 -69 0 -92Z');
  g.shadowColor = edge; g.shadowBlur = 14;
  g.fillStyle = paint; g.fill(shield);
  g.shadowBlur = 0; g.strokeStyle = '#152f57'; g.lineWidth = 12; g.stroke(shield);
  g.strokeStyle = hi; g.lineWidth = 7; g.stroke(shield);
  g.save(); g.scale(.85,.85); g.strokeStyle = '#ffffffc0'; g.lineWidth = 3; g.stroke(shield); g.restore();
  g.fillStyle = '#fff'; g.translate(0,-4);
  for (let j = 0; j < 3; j++) {
    g.beginPath(); g.moveTo(0,-9);
    g.bezierCurveTo(-26,-32, -4,-44, 0,-54);
    g.bezierCurveTo(4,-44, 26,-32, 0,-9); g.fill();
    g.rotate(Math.PI * 2 / 3);
  }
  if (perfect) {
    for (let j = 0; j < 6; j++) {
      g.beginPath(); g.moveTo(0,-122); g.lineTo(6,-108);
      g.lineTo(0,-98); g.lineTo(-6,-108); g.fill();
      g.rotate(Math.PI / 3);
    }
  }
}));
const guardFx = (sc, m, perfect) => {
  const TH = T(), start = performance.now(), quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mat = new TH.SpriteMaterial({ map: guardMap(perfect), transparent: true,
    depthWrite: false, depthTest: false, toneMapped: false });
  const obj = new TH.Sprite(mat);
  obj.renderOrder = 80;
  const at = m.g.position, h = m.h;
  const offset = .47 * m.w + .24 * h;
  obj.position.set(at.x - m.away.x * offset, at.y + h * .48, at.z - m.away.z * offset);
  const shield = m.shield = { obj, impact: null };
  sc.s.add(obj);
  sc.fx.push({ obj, update: now => {
    const t = shield.impact == null ? 0 : Math.max(0, (now - shield.impact) / (perfect ? 710 : 590));
    if (m.shield !== shield) return false;
    if (t >= 1 || now - start > 8000 || m.gone) { m.shield = null; return false; }
    const pulse = Math.sin(Math.PI * Math.min(1, t * 2));
    const grow = quiet ? 1 : ease.out(Math.min(1, Math.max(0, (now - start) / 160))) * (.92 + .12 * pulse);
    const size = h * (perfect ? .89 : .78) * grow;
    obj.scale.set(size, size, 1);
    mat.opacity = 1 - ease.io(Math.max(0, (t - .55) / .45));
    return true;
  } });
};
const _hit = SP.hitMon;
SP.hitMon = async function (i, crit, hold, guard) {
  const m = this.mons[i]; if (!m || m.gone) return;
  if (guard) {
    if (!m.shield) guardFx(this, m, guard === 'p');
    m.shield.impact = performance.now();
    return _hit.call(this, i, crit, hold, guard);
  }
  const at = m.g.position.clone().setY(m.h * .55);
  this.burst(at, '#fff3c4', crit ? 46 : 26, { spd: crit ? 9 : 6, life: 420, size: .35 });
  this.shockRing(at, crit ? '#ff6b6b' : '#ffffff', crit ? 5 : 3.2, 380);
  this.emote(i, crit ? 'dizzy' : 'sweat', 1100);
  await _hit.call(this, i, crit, hold);
};
const _faint = SP.faint;
SP.faint = async function (i) {
  const m = this.mons[i]; if (!m || m.gone) return _faint.call(this, i);
  this.emote(i, 'dizzy', 1400);
  await this.tween(260, (k) => { m.sq = -.15 * Math.sin(k * Math.PI); m.spin = Math.sin(k * Math.PI * 4) * .25; }, 'lin');
  await this.tween(520, (k) => { m.lean = 1.25 * k; m.spin = 0; m.dy = -k * .2; }, 'in');
  this.shake = .3; this.burst(m.g.position.clone().setY(.2), '#d9c7a3', 30, { spd: 4, up: 1, life: 600, size: .5, flat: 1 });
  await _faint.call(this, i);
};
for (const k of ['heal', 'buff']) { const f = SP[k]; SP[k] = function (i, ...r) { this.emote(i, k === 'heal' ? 'heart' : 'spark', 1200); return f.call(this, i, ...r); }; }
SP.cheer = async function (i) {
  const m = this.mons[i]; if (!m || m.gone || this.dead) return;
  this.emote(i, 'joy', 1600); setTimeout(() => this.emote(i, 'heart', 1400), 600);
  for (let h = 0; h < 3; h++) {
    await this.tween(110, (k) => { m.sq = -.22 * k; }, 'out');
    await this.tween(360, (e, k) => { m.sq = -.22 * (1 - k) + .16 * Math.sin(k * Math.PI); m.dy = Math.sin(k * Math.PI) * 1.2; if (h === 1) m.spin = k * Math.PI * 2; }, 'lin');
    m.dy = 0; m.spin = 0;
  }
  await this.tween(180, (k) => { m.sq = -.1 * (1 - k); }, 'out'); m.sq = 0;
};
const addFx = (sc, obj, ms, fn, delay = 0) => { sc.s.add(obj); const t0 = performance.now() + delay; obj.visible = !delay; sc.fx.push({ obj, update: (now) => { const k = (now - t0) / ms; if (k < 0) return true; obj.visible = true; fn(Math.min(1, k)); return k < 1; } }); return obj; };
const addMat = (color, o = {}) => new (T().MeshBasicMaterial)(Object.assign({ color, transparent: true, depthWrite: false, blending: T().AdditiveBlending, side: T().DoubleSide }, o));
const spriteOf = (color, size, tex) => { const s = new (T().Sprite)(new (T().SpriteMaterial)({ map: tex || GLOW, color, transparent: true, blending: T().AdditiveBlending, depthWrite: false })); s.scale.set(size, size, 1); return s; };
const lerp3 = (a, b, k) => a.clone().lerp(b, k);
// chorro continuo de partículas (llamas, agua, esporas)
SP.stream = function (from, to, color, ms = 700, n = 140, o = {}) {
  const TH = T(); const pos = new Float32Array(n * 3).fill(-999); const st = [];
  for (let i = 0; i < n; i++) st.push([Math.random() * .7, (Math.random() - .5) * (o.spread || 1), (Math.random() - .5) * (o.spread || 1), (Math.random() - .5) * (o.spread || 1), Math.random() * 6]);
  const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
  const pts = new TH.Points(geo, new TH.PointsMaterial({ map: o.tex || DOT, color, size: o.size || .55, transparent: true, depthWrite: false, blending: o.normal ? TH.NormalBlending : TH.AdditiveBlending }));
  const life = o.life || .35;
  addFx(this, pts, ms, (k) => { const p = geo.attributes.position; for (let i = 0; i < n; i++) { const s = st[i]; const q = (k - s[0] * (1 - life)) / life; if (q < 0 || q > 1) { p.setXYZ(i, -999, -999, -999); continue; } const w = o.wave ? Math.sin(q * 9 + s[4]) * o.wave : 0; const sp = q * (o.grow || 1);
    p.setXYZ(i, from.x + (to.x - from.x) * q + s[1] * sp + w, from.y + (to.y - from.y) * q + s[2] * sp + Math.sin(q * Math.PI) * (o.arc || 0), from.z + (to.z - from.z) * q + s[3] * sp); } p.needsUpdate = true; });
};
// rayo entre dos puntos
SP.bolt = function (a, b, color, delay = 0, ms = 360, w = .9) {
  const TH = T(); const pts = []; const n = 14;
  for (let i = 0; i <= n; i++) { const q = i / n; const j = (i && i < n) ? w : 0; pts.push(new TH.Vector3(a.x + (b.x - a.x) * q + (Math.random() - .5) * j, a.y + (b.y - a.y) * q + (Math.random() - .5) * j, a.z + (b.z - a.z) * q + (Math.random() - .5) * j)); }
  const ln = new TH.Line(new TH.BufferGeometry().setFromPoints(pts), new TH.LineBasicMaterial({ color, transparent: true, blending: TH.AdditiveBlending }));
  addFx(this, ln, ms, (k) => { ln.visible = Math.floor(k * 10) % 2 === 0 || k > .5; ln.material.opacity = 1 - k; }, delay);
};
// objeto sólido lanzado (piedra, sello)
SP.throwMesh = async function (mesh, from, to, ms = 450, arc = 1.5, spin = 8) {
  this.s.add(mesh); await this.tween(ms, (k) => { mesh.position.set(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k + Math.sin(k * Math.PI) * arc, from.z + (to.z - from.z) * k); mesh.rotation.set(k * spin, k * spin * .7, 0); }, 'lin');
  this.s.remove(mesh); mesh.geometry.dispose(); mesh.material.dispose();
};
const rockMesh = (r, color = '#8b6a45') => new (T().Mesh)(new (T().IcosahedronGeometry)(r, 0), new (T().MeshStandardMaterial)({ color, roughness: .9, flatShading: true }));
// lluvia sobre un punto (rocas, gotas, estrellas)
SP.rain = function (at, color, n = 30, o = {}) {
  const TH = T(); const pos = new Float32Array(n * 3); const st = [];
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, r = Math.random() * (o.r || 1.6); st.push([at.x + Math.cos(a) * r, at.z + Math.sin(a) * r, Math.random() * .6]); }
  const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
  const pts = new TH.Points(geo, new TH.PointsMaterial({ map: o.tex || DOT, color, size: o.size || .4, transparent: true, depthWrite: false, blending: o.normal ? TH.NormalBlending : TH.AdditiveBlending }));
  const h = o.h || 9;
  addFx(this, pts, o.ms || 900, (k) => { const p = geo.attributes.position; for (let i = 0; i < n; i++) { const q = Math.max(0, Math.min(1, (k - st[i][2]) / .4)); p.setXYZ(i, st[i][0], (o.y || 0) + h * (1 - q * q), st[i][1]); } p.needsUpdate = true; pts.material.opacity = k > .85 ? (1 - k) / .15 : 1; });
};
// corte en arco mirando a la cámara
SP.slash = function (at, color, ang = 0, size = 3, delay = 0, ms = 320) {
  const TH = T(); const m = new TH.Mesh(new TH.RingGeometry(.92, 1, 32, 1, 0, Math.PI * .9), addMat(color)); m.position.copy(at); m.lookAt(this.camPos); m.rotateZ(ang);
  addFx(this, m, ms, (k) => { const s = size * (.4 + ease.out(k) * .8); m.scale.set(s, s, 1); m.material.opacity = 1 - k; m.rotateZ(.06); }, delay);
};
// muro que avanza (ola gigante)
SP.wall = async function (from, to, color, ms = 800, h = 5, w = 8) {
  const TH = T(); const g = new TH.Group(); const d = new TH.Vector3(to.x - from.x, 0, to.z - from.z); const yaw = Math.atan2(d.x, d.z);
  for (let i = 0; i < 3; i++) { const m = new TH.Mesh(new TH.PlaneGeometry(w, h, 1, 1), addMat(i ? '#ffffff' : color, { opacity: i ? .25 : .55 })); m.position.set(0, h / 2, -i * .6); g.add(m); }
  g.rotation.y = yaw; this.s.add(g); let last = 0;
  await this.tween(ms, (k) => { g.position.set(from.x + d.x * k, 0, from.z + d.z * k); g.scale.set(1, .4 + Math.sin(k * Math.PI) * .8, 1); const now = performance.now(); if (now - last > 50) { last = now; this.burst(g.position.clone().setY(h * .7), '#dff4ff', 8, { spd: 3, up: 1, size: .4, life: 500 }); } }, 'in');
  this.s.remove(g); g.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose(); });
};
// conos que brotan del suelo (púas, raíces, árboles)
SP.spikes = function (at, color, n = 7, o = {}) {
  const TH = T();
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + Math.random() * .5, r = (o.r || 1.4) * (.5 + Math.random() * .6), h = (o.h || 2) * (.6 + Math.random() * .6);
    const m = new TH.Mesh(new TH.ConeGeometry(o.w || .35, h, 6), new TH.MeshStandardMaterial({ color: i % 2 && o.c2 ? o.c2 : color, roughness: .8, flatShading: true, transparent: true }));
    m.position.set(at.x + Math.cos(a) * r, -h / 2, at.z + Math.sin(a) * r); m.rotation.z = (Math.random() - .5) * .5; m.rotation.x = (Math.random() - .5) * .5;
    addFx(this, m, o.ms || 1100, (k) => { const up = k < .25 ? ease.back(k / .25) : 1; m.position.y = -h / 2 + h * up * .95; if (k > .75) m.material.opacity = (1 - k) / .25; }, i * 40);
  }
};
// sello o círculo mágico en el suelo
SP.sigil = function (at, color, size = 5, ms = 1200, spin = 3) {
  const TH = T(); for (let i = 0; i < 2; i++) { const m = new TH.Mesh(new TH.PlaneGeometry(1, 1), addMat(color, { map: RING })); m.rotation.x = -Math.PI / 2; m.position.set(at.x, .12 + i * .02, at.z);
    addFx(this, m, ms, (k) => { const s = size * (i ? .62 : 1) * Math.min(1, k * 4); m.scale.set(s, s, 1); m.rotation.z = (i ? -1 : 1) * k * spin; m.material.opacity = k > .7 ? (1 - k) / .3 : 1; }); }
};
// esfera que crece y luego vuela
SP.orbShot = async function (from, to, color, size = 2, grow = 600, fly = 420) {
  const s = spriteOf(color, .1); const c = spriteOf('#200a33', .1, DOT); c.material.blending = T().NormalBlending; s.add(c); s.position.copy(from); this.s.add(s);
  await this.tween(grow, (k) => { const z = size * ease.out(k); s.scale.set(z, z, 1); c.scale.set(.55, .55, 1); s.position.y = from.y + k * .6; }, 'out');
  const f2 = s.position.clone(); let last = 0;
  await this.tween(fly, (k) => { s.position.lerpVectors(f2, to, k); const now = performance.now(); if (now - last > 35) { last = now; this.burst(s.position.clone(), color, 5, { spd: .5, grav: 0, life: 400, size: .5 }); } }, 'in');
  this.s.remove(s);
};
// golpe del cielo (sol, puño, sello)
SP.dropMesh = async function (mesh, at, ms = 450, h = 10) { mesh.position.set(at.x, h, at.z); this.s.add(mesh); await this.tween(ms, (k) => { mesh.position.y = h - (h - mesh.userData.land) * k; }, 'in'); return mesh; };
const fade = (sc, mesh, ms = 400) => sc.tween(ms, (k) => { mesh.traverse(o => { if (o.material) { o.material.transparent = true; o.material.opacity = 1 - k; } }); }).then(() => { sc.s.remove(mesh); mesh.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose(); }); });

// cada poder: (escena, desde, hasta, suelo del rival, yo, rival, grande)
const FX = {
  // --- agua ---
  a1: async (s, f, t, g) => { s.snd('water'); await s.projectile(f, t, '#7cc8ff', .8, 380, 1.6, 1); s.burst(g.clone().setY(.2), '#bfe8ff', 70, { spd: 3, up: 3, grav: 9, size: .5, life: 1000 }); s.shockRing(g, '#7cc8ff', 4, 500); },
  a2: async (s, f, t, g) => { s.snd('water'); for (let i = 0; i < 7; i++) { s.projectile(f, t.clone().add(new (T().Vector3)((Math.random() - .5) * 1.2, (Math.random() - .5) * 1.2, 0)), '#aee3ff', .5 + Math.random() * .5, 520, .8 + Math.random(), 1).then(() => { s.shockRing(t, '#e6f7ff', 2, 300); s.burst(t, '#e6f7ff', 8, { spd: 3, size: .3 }); }); await sleep(70); } await sleep(520); },
  a4: async (s, f, t, g, me, tg, big) => { s.snd('water'); s.stream(new (T().Vector3)(g.x, 14, g.z), g.clone().setY(0), '#8fd3ff', 900, 220, { spread: 1.4, size: .6, life: .3 }); await sleep(500); s.shockRing(g, '#bfe8ff', big ? 10 : 7, 700); s.burst(g.clone().setY(.3), '#dff4ff', 90, { spd: 7, up: 2, size: .5, flat: 1 }); s.shake = .5; await sleep(300); },
  a5: async (s, f, t, g, me) => { s.snd('water'); await s.wall(me.g.position.clone(), g.clone().add(new (T().Vector3)(g.x - me.g.position.x, 0, g.z - me.g.position.z).multiplyScalar(.3)), '#2f8fe0', 900, 6, 10); s.spiral(g, '#bfe8ff', 140, 6, 1000); s.burst(t, '#9fd8ff', 140, { spd: 9, up: 2, size: .55 }); s.shake = 1; },
  d_agua: async (s, f, t, g) => { s.snd('water'); s.spiral(g, '#5fb8ff', 160, 7, 1300); s.spiral(g, '#ffffff', 60, 5, 1300); await s.projectile(f, t, '#3aa0ff', 1.6, 700, 4, 1); s.sigil(g, '#5fb8ff', 6, 900, 8); s.burst(t, '#bfe8ff', 120, { spd: 8, up: 1, size: .55 }); },
  // --- fuego ---
  f1: async (s, f, t) => { s.snd('fire'); for (let i = 0; i < 3; i++) { s.projectile(f, t, '#ffb347', .5, 300, .6 + i * .5, 1); await sleep(90); } await sleep(260); s.burst(t, '#ffd27a', 40, { spd: 5, size: .4 }); },
  f2: async (s, f, t) => { s.snd('fire'); s.stream(f, t, '#ff8a2e', 750, 180, { spread: 1.6, grow: 1.4, size: .7 }); s.stream(f, t, '#ffe08a', 750, 80, { spread: .6, size: .45 }); await sleep(650); s.burst(t, '#ff5a1f', 70, { spd: 6, up: 2, size: .6 }); s.glowAt(t, '#ff7a2e', 6, 500); },
  f4: async (s, f, t, g) => { s.snd('fire'); s.stream(f, t, '#ff5a1f', 1200, 320, { spread: 1.2, grow: 1.6, size: .75, wave: .25 }); s.stream(f, t, '#ffd27a', 1200, 120, { spread: .4, size: .5 }); await sleep(800); s.spiral(g, '#ff7a2e', 90, 3.5, 900); s.shockRing(g, '#ff5a1f', 8, 700); await sleep(300); },
  f5: async (s, f, t, g, me) => { s.snd('fire'); const sun = spriteOf('#ffb52e', .1); sun.add(spriteOf('#fff6c8', .5)); const top = me.g.position.clone().setY(me.h + 3.5); sun.position.copy(top); s.s.add(sun);
    await s.tween(700, (k) => { const z = 6 * ease.out(k); sun.scale.set(z, z, 1); }, 'out'); s.flash('#ffb52e', 8, 400);
    await s.tween(500, (k) => { sun.position.lerpVectors(top, t, k); }, 'in'); s.s.remove(sun); s.burst(t, '#ffb347', 160, { spd: 10, up: 2, size: .7 }); s.shockRing(g, '#ff7a2e', 14, 900); s.shake = 1; },
  d_fuego: async (s, f, t, g, me) => { s.snd('fire'); const bird = spriteOf('#ff6a1f', 1.6); const wl = spriteOf('#ffb347', 1.2), wr = spriteOf('#ffb347', 1.2); bird.add(wl); bird.add(wr); s.s.add(bird); const top = f.clone().setY(f.y + 5); let last = 0;
    await s.tween(900, (k) => { const p = k < .5 ? lerp3(f, top, k * 2) : lerp3(top, t, (k - .5) * 2); bird.position.copy(p); const fl = Math.sin(k * 40) * .35; wl.position.set(-.9, fl, 0); wr.position.set(.9, fl, 0); const now = performance.now(); if (now - last > 30) { last = now; s.burst(p, '#ff8a2e', 6, { spd: 1, grav: -2, life: 500, size: .5 }); } }, 'io');
    s.s.remove(bird); s.burst(t, '#ffb347', 120, { spd: 9, up: 2, size: .6 }); s.glowAt(t, '#ff5a1f', 8, 600); s.spiral(me.g.position, '#ffd27a', 50, me.h, 800); },
  // --- planta ---
  p1: async (s, f, t) => { s.snd('leaf'); await s.projectile(f, t, '#7be07f', .7, 300, .4, 3); for (let i = 0; i < 4; i++) s.slash(t, '#b9ff9a', i * 1.4, 2.6, i * 70); s.burst(t, '#b9ff9a', 30, { spd: 5, size: .5, tex: LEAF }); await sleep(300); },
  p2: async (s, f, t) => { s.snd('leaf'); s.stream(f, t, '#c8a6ff', 1300, 120, { spread: 2.2, grow: 1, size: .55, wave: .5, arc: 1.5, life: .7 }); s.stream(f, t, '#9be38f', 1300, 60, { spread: 2, size: .45, wave: .4, arc: 1, life: .7 }); await sleep(1100); s.burst(t, '#d8c4ff', 50, { spd: 2, grav: -.5, life: 1200, size: .5 }); },
  p4: async (s, f, t, g) => { s.snd('leaf'); const TH = T(); const grp = new TH.Group(); s.s.add(grp); const n = 22, segs = [];
    for (let i = 0; i <= n; i++) { const q = i / n; const m = new TH.Mesh(new TH.SphereGeometry(.16 - q * .05, 6, 5), new TH.MeshStandardMaterial({ color: i % 4 ? '#3e9b4a' : '#6fd36f', roughness: .7 })); m.position.set(f.x + (t.x - f.x) * q, f.y + (t.y - f.y) * q + Math.sin(q * Math.PI) * 1.5 + Math.sin(q * 14) * .2, f.z + (t.z - f.z) * q); m.visible = false; grp.add(m); segs.push(m); }
    await s.tween(420, (k) => { segs.forEach((m, i) => { m.visible = i / n <= k; }); }, 'out'); s.slash(t, '#b9ff9a', .3, 3.4); s.slash(t, '#ffffff', 2, 2.6, 80); s.burst(t, '#b9ff9a', 50, { spd: 6, size: .5, tex: LEAF }); await sleep(250); fade(s, grp, 300); },
  p5: async (s, f, t, g, me, tg, big) => { s.snd('leaf'); s.spikes(g, '#2f7d3a', 9, { r: 2.6, h: 3.4, w: .7, c2: '#4fae4f', ms: 1500 }); s.spiral(g, '#7be07f', 120, 5, 1300, LEAF); await sleep(600); s.rain(g, '#b9ff9a', 50, { tex: LEAF, normal: 1, size: .6, ms: 1000 }); s.glowAt(t, '#9bff8a', 8, 800); await sleep(500); },
  d_planta: async (s, f, t, g, me) => { s.snd('leaf'); s.spikes(g, '#6b4a2b', 8, { r: 1.3, h: 2.6, w: .25, ms: 1200 }); s.shake = .5; await sleep(500); s.stream(t, me.g.position.clone().setY(me.h * .5), '#8dff9c', 900, 60, { spread: .8, size: .6, arc: 1.2 }); await sleep(800); s.glowAt(me.g.position.clone().setY(me.h * .5), '#8dff9c', me.h * 2, 600); },
  // --- tierra ---
  t1: async (s, f, t) => { s.snd('rock'); await s.throwMesh(rockMesh(.45), f, t, 420, 1.8); s.burst(t, '#d9b98a', 40, { spd: 5, size: .5 }); s.shake = .4; },
  t2: async (s, f, t, g) => { for (let i = 0; i < 3; i++) { s.snd('rock'); s.shockRing(g, '#c79a5b', 5 + i * 3, 600); s.burst(g.clone().setY(.2), '#d9b98a', 30, { spd: 4, up: 1, size: .5, flat: 1 }); s.shake = .5 + i * .2; await sleep(260); } },
  t4: async (s, f, t, g) => { s.snd('rock'); for (let i = 0; i < 9; i++) { const r = rockMesh(.3 + Math.random() * .5); const p = g.clone().add(new (T().Vector3)((Math.random() - .5) * 3, 0, (Math.random() - .5) * 3)); s.throwMesh(r, p.clone().setY(11), p.setY(.3), 520, 0, 5); await sleep(70); } await sleep(450); s.shockRing(g, '#c79a5b', 9, 700); s.burst(g.clone().setY(.4), '#d9b98a', 80, { spd: 6, up: 1.5, size: .55 }); s.shake = .9; },
  t5: async (s, f, t, g, me) => { s.snd('rock'); const a = me.g.position.clone(); for (let i = 1; i <= 6; i++) { const p = lerp3(a, g, i / 6); s.rocks(p, '#c79a5b', i === 6); s.shockRing(p, '#c79a5b', 3 + i, 500); s.shake = .4 + i * .12; await sleep(110); } s.spikes(g, '#8b6a45', 8, { r: 1.8, h: 3, w: .5 }); s.flash('#ffcf8a', 6, 400); },
  d_tierra: async (s, f, t, g, me, tg) => { s.snd('whoosh'); const fist = rockMesh(1.6, '#a07a4a'); fist.userData.land = tg.h * .6 + 1; await s.dropMesh(fist, g, 500, 12); s.snd('slam'); s.shockRing(g, '#c79a5b', 13, 800); s.rocks(g, '#c79a5b', true); s.shake = 1.3; s.flash('#ffcf8a', 8, 400); await sleep(300); fade(s, fist, 400); },
  // --- rayo ---
  r1: async (s, f, t) => { s.snd('zap'); s.bolt(f, t, '#fff19a', 0, 300, .7); s.bolt(f, t, '#ffffff', 60, 260, .5); await sleep(200); s.glowAt(t, '#fff19a', 3, 300); s.burst(t, '#fff6c0', 25, { spd: 6, size: .35 }); },
  r2: async (s, f, t, g, me, tg, big) => { s.snd('zap'); s.lightning(t.clone().setY(0), '#ffe14a'); s.flash('#fff6c0', big ? 10 : 6, 300); s.glowAt(t, '#fff19a', 6, 420); await sleep(260); s.burst(t, '#fff6a0', 60, { spd: 8, size: .4 }); },
  r4: async (s, f, t, g) => { s.snd('zap'); const TH = T(); const l = t.clone().add(new TH.Vector3(-.8, 0, 0)), r = t.clone().add(new TH.Vector3(.8, 0, 0)); s.bolt(f, l, '#ffe14a', 0); s.bolt(f, r, '#7fd8ff', 160); s.lightning(l.clone().setY(0), '#ffe14a'); await sleep(180); s.lightning(r.clone().setY(0), '#7fd8ff'); s.flash('#fff6c0', 8, 300); await sleep(220); s.burst(t, '#fff6a0', 80, { spd: 8, size: .45 }); },
  r5: async (s, f, t, g) => { s.snd('zap'); s.flash('#2a2a5a', 4, 600); s.sigil(g, '#ffe14a', 8, 1300, 2); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; s.lightning(g.clone().add(new (T().Vector3)(Math.cos(a) * 2, 0, Math.sin(a) * 2)), i % 2 ? '#ffffff' : '#ffe14a'); await sleep(110); } s.lightning(g.clone(), '#ffffff'); s.flash('#fff6c0', 12, 500); s.burst(t, '#fff19a', 120, { spd: 10, size: .5 }); s.shake = 1; },
  d_rayo: async (s, f, t, g, me) => { s.snd('zap'); const p0 = me.g.position.clone(); const hit = lerp3(p0, g, .8); for (let i = 0; i < 5; i++) s.glowAt(lerp3(p0, hit, i / 5).setY(me.h * .5), '#fff19a', me.h * 1.2, 400 + i * 60);
    await s.tween(120, (k) => { me.g.position.lerpVectors(p0, hit, k); }, 'in'); s.bolt(t.clone().setY(t.y + 1), t, '#ffffff', 0, 300, 1.2); s.slash(t, '#fff19a', .4, 3.4); s.slash(t, '#ffffff', 2.2, 3, 60); s.flash('#fff6c0', 8, 300); await sleep(220); await s.tween(220, (k) => { me.g.position.lerpVectors(hit, p0, k); }, 'out'); me.g.position.copy(p0); },
  // --- espíritu ---
  e1: async (s, f, t) => { s.snd('ghost'); s.stream(f, t, '#c7a6ff', 900, 50, { spread: .6, wave: .8, size: .6, life: .55 }); await sleep(800); s.glowAt(t, '#b48cff', 3.5, 500); },
  e2: async (s, f, t, g) => { s.snd('ghost'); s.sigil(g, '#9a5bff', 5, 1300, 6); s.spiral(g, '#5a2a8a', 90, 3.5, 1200); await sleep(700); s.burst(t, '#c7a6ff', 50, { spd: 3, grav: -2, life: 1100, size: .55 }); s.glowAt(t, '#6a2aa8', 5, 600); await sleep(300); },
  e4: async (s, f, t, g) => { s.snd('ghost'); await s.orbShot(f.clone().add(new (T().Vector3)(0, .8, 0)), t, '#8a4bff', 2.4, 650, 420); s.glowAt(t, '#b48cff', 8, 700); s.shockRing(g, '#8a4bff', 9, 700); s.burst(t, '#c7a6ff', 90, { spd: 6, size: .55 }); },
  e5: async (s, f, t, g, me) => { s.snd('ghost'); const TH = T(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const m = new TH.Mesh(new TH.CircleGeometry(1, 16, 0, Math.PI), addMat(i % 2 ? '#ff9ad5' : '#ffc8ec', { opacity: .7 })); m.position.set(g.x, .3, g.z); m.rotation.set(-Math.PI / 2, 0, a);
      addFx(s, m, 1400, (k) => { const o = ease.out(Math.min(1, k * 2)); m.rotation.x = -Math.PI / 2 + o * 1.0; m.scale.setScalar(.4 + o * 2.2); m.material.opacity = k > .7 ? (1 - k) / .3 * .7 : .7; }, i * 30); }
    await sleep(700); s.glowAt(t, '#ffc8ec', 8, 700); s.burst(t, '#ffd6f0', 80, { spd: 3, grav: -2, life: 1300, size: .5 }); s.spiral(me.g.position, '#ffc8ec', 50, me.h, 800); await sleep(400); },
  d_espiritu: async (s, f, t, g) => { s.snd('ghost'); s.orbs(t, '#c7a6ff', 1100); s.orbs(t, '#ffffff', 1100); await sleep(900); for (let i = 0; i < 4; i++) s.slash(t, '#b48cff', i * .8, 3, i * 60); s.glowAt(t, '#9a5bff', 9, 700); s.burst(t, '#c7a6ff', 100, { spd: 6, grav: -1.5, life: 1200, size: .55 }); },
  // --- secretas ---
  s_exam: async (s, f, t, g, me, tg) => { s.snd('whoosh'); const TH = T(); const st = new TH.Mesh(new TH.BoxGeometry(3, .7, 3), new TH.MeshStandardMaterial({ color: '#d7263d', roughness: .5 })); st.userData.land = tg.h + .5; await s.dropMesh(st, g, 450, 12);
    s.snd('slam'); s.sigil(g, '#ff4b5c', 9, 1200, 1); s.shockRing(g, '#ffd45a', 12, 800); s.flash('#ff6b6b', 10, 400); s.shake = 1.2; s.burst(t, '#ffd45a', 100, { spd: 8, size: .5 }); await sleep(350); fade(s, st, 400); },
  s_ach: async (s, f, t, g) => { s.snd('gold'); s.rain(g, '#ffe14a', 40, { size: .8, ms: 900, r: 1.5 }); for (let i = 0; i < 5; i++) { s.projectile(f, t, i % 2 ? '#ffffff' : '#ffd45a', .7, 450, 2 + i * .4, 1); await sleep(80); } await sleep(450); s.glowAt(t, '#fff0a0', 9, 700); s.burst(t, '#ffe28a', 100, { spd: 8, size: .5 }); }
};
// curas y mejoras con su propio estilo
const SELF = {
  a3: (s, m, p) => { s.rain(p, '#9fd8ff', 60, { size: .35, r: 1.4, h: m.h + 4, ms: 1000 }); s.spiral(p, '#bfe8ff', 60, m.h * 1.2, 1000); },
  p3: (s, m, p) => { s.beam(p, '#ffe9a0'); s.rain(p, '#9bff8a', 30, { tex: LEAF, normal: 1, size: .5, h: m.h + 3 }); },
  f3: (s, m, p) => { s.spiral(p, '#ff7a2e', 120, m.h * 1.3, 1000); s.shockRing(p, '#ff5a1f', 5, 800); },
  t3: (s, m, p) => { s.spikes(p, '#8b6a45', 8, { r: 1.9, h: m.h * .9, w: .45, ms: 1300 }); },
  r3: (s, m, p) => { s.lightning(p.clone(), '#ffe14a'); s.glowAt(p.clone().setY(m.h * .5), '#fff19a', m.h * 2.4, 800); s.charge(s.mons.indexOf(m), '#ffe14a', 700, 'rayo'); },
  e3: (s, m, p) => { s.orbs(p.clone().setY(m.h * .5), '#c7a6ff', 1000); s.sigil(p, '#9a5bff', 4, 1000); },
  s_talk: (s, m, p) => { for (let i = 0; i < 3; i++) setTimeout(() => s.shockRing(p, '#ffd45a', 4 + i * 2, 600), i * 180); s.burst(p.clone().setY(.3), '#ffe28a', 60, { spd: 2, grav: -4, life: 1100, size: .45 }); s.spiral(p, '#8dff9c', 60, m.h * 1.2, 1000); }
};
SP.selfFx = async function (i, id) { const m = this.mons[i]; const f = m && SELF[id]; if (!f) return false; f(this, m, m.g.position.clone()); await sleep(800); return true; };
A.MOVEFX = FX;
})();
