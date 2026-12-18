// fiesta-mascaras.js — máscaras japonesas 3D hechas por nosotros (sin emojis) para el duelo «¡Fuera, Oni!» (Setsubun).
// G.FZ_MASK(tipo) → THREE.Group nuevo. Tipos: 'aka' (oni rojo), 'ao' (oni azul) y 'okame' (Otafuku, la máscara de la buena suerte).
// Basadas en las máscaras reales de Setsubun: el oni con cuernos, ojos dorados (kinme), colmillos y melena; la Otafuku con
// cachetes redondos, cejas hikimayu altas, ojitos sonrientes y boquita roja. Cara esculpida (cáscara deformada) + pintura en canvas.
// Las geometrías y materiales se hacen una sola vez y se comparten entre todas las copias (cuidado de memoria en iPad).
(() => {
const G = K.games = K.games || {}, T = () => window.THREE, PI = Math.PI;
const gs = (nx, ny, cx, cy, sx, sy, a, rot = 0) => { let dx = nx - cx, dy = ny - cy; if (rot) { const c = Math.cos(rot), s = Math.sin(rot); [dx, dy] = [dx * c + dy * s, -dx * s + dy * c]; } return a * Math.exp(-(dx * dx / (2 * sx * sx) + dy * dy / (2 * sy * sy))); };
// forma de cada cara: radios y relieve (en unidades normalizadas nx, ny de −1 a 1)
const FACE = {
  oni: { rx: .44, ry: .5, rz: .2, sculpt: (x, y) => gs(x, y, -.36, .34, .3, .11, .1, -.45) + gs(x, y, .36, .34, .3, .11, .1, .45) + gs(x, y, 0, .2, .1, .1, .05)
    - gs(x, y, -.36, .1, .14, .12, .05) - gs(x, y, .36, .1, .14, .12, .05) + gs(x, y, 0, -.1, .16, .2, .11) + gs(x, y, -.17, -.2, .1, .08, .05) + gs(x, y, .17, -.2, .1, .08, .05)
    + gs(x, y, -.56, -.08, .16, .2, .06) + gs(x, y, .56, -.08, .16, .2, .06) - gs(x, y, 0, -.52, .42, .12, .07) + gs(x, y, 0, -.82, .3, .1, .03) + gs(x, y, 0, .62, .5, .14, .03) },
  okame: { rx: .47, ry: .46, rz: .2, sculpt: (x, y) => gs(x, y, -.48, -.32, .28, .26, .16) + gs(x, y, .48, -.32, .28, .26, .16) + gs(x, y, 0, .42, .45, .3, .07)
    + gs(x, y, 0, -.06, .09, .12, .045) - gs(x, y, 0, -.42, .12, .06, .015) + gs(x, y, 0, -.74, .2, .1, .03) }
};
const zOf = (f, x, y) => { const r2 = x * x + y * y, base = f.rz * Math.pow(Math.max(0, 1 - r2), .5), e = Math.min(1, Math.max(0, (1 - r2) * 3)); return base + f.sculpt(x, y) * e; };
const shellGeo = (f) => { const TH = T(), g = new TH.SphereGeometry(1, 56, 44, 0, PI, 0, PI), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setXYZ(i, x * f.rx, y * f.ry, zOf(f, x, y)); uv.setXY(i, x * .5 + .5, y * .5 + .5); }
  g.computeVertexNormals(); return g; };
// punto de la superficie (nx, ny normalizados) → posición en la máscara
const at = (f, x, y, dz = 0) => new (T().Vector3)(x * f.rx, y * f.ry, zOf(f, x, y) + dz);
const tex = (draw) => { const TH = T(), cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d'); g.translate(256, 256); g.scale(256, -256); draw(g); const t = new TH.CanvasTexture(cv); t.colorSpace = 'srgb'; t.anisotropy = 4; return t; };
// pinturas (coordenadas −1…1, y hacia arriba)
const paintOni = (c0, c1, c2) => tex((g) => {
  const rg = g.createRadialGradient(0, .05, .05, 0, 0, 1.05); rg.addColorStop(0, c0); rg.addColorStop(.7, c1); rg.addColorStop(1, c2); g.fillStyle = rg; g.fillRect(-1, -1, 2, 2);
  g.lineCap = 'round'; g.strokeStyle = 'rgba(40,0,0,.55)'; g.lineWidth = .025; // arrugas de la frente y del entrecejo
  for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(0, -.1 - k * .02, .72 + k * .1, PI * .36, PI * .64); g.stroke(); }
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * .06, .1); g.quadraticCurveTo(s * .1, .3, s * .04, .44); g.stroke(); g.beginPath(); g.moveTo(s * .3, -.16); g.quadraticCurveTo(s * .48, -.3, s * .42, -.52); g.stroke(); g.beginPath(); g.moveTo(s * .62, .1); g.quadraticCurveTo(s * .72, -.1, s * .64, -.3); g.stroke(); }
  for (const s of [-1, 1]) { const eg = g.createRadialGradient(s * .36, .1, .02, s * .36, .1, .26); eg.addColorStop(0, 'rgba(20,0,0,.85)'); eg.addColorStop(1, 'rgba(20,0,0,0)'); g.fillStyle = eg; g.beginPath(); g.arc(s * .36, .1, .27, 0, 7); g.fill(); }
  // cejas pintadas en oro y negro (pelos que salen hacia afuera)
  for (const s of [-1, 1]) for (let k = 0; k < 16; k++) { const t = k / 15, x0 = s * (.08 + t * .56), y0 = .22 + t * .2 - t * t * .06; g.strokeStyle = k % 3 ? '#f2c14e' : '#1a0a02'; g.lineWidth = .02 + (1 - t) * .012; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + s * .1, y0 + .11 + t * .05); g.stroke(); }
  g.fillStyle = '#140202'; g.beginPath(); g.ellipse(0, -.52, .5, .17, 0, 0, 7); g.fill(); // boca abierta
  g.strokeStyle = '#5a0606'; g.lineWidth = .05; g.beginPath(); g.ellipse(0, -.52, .52, .2, 0, 0, 7); g.stroke();
  for (const s of [-1, 1]) { g.fillStyle = 'rgba(30,0,0,.8)'; g.beginPath(); g.ellipse(s * .12, -.2, .055, .03, s * .3, 0, 7); g.fill(); }
  const hl = g.createRadialGradient(-.25, .55, .01, -.25, .55, .4); hl.addColorStop(0, 'rgba(255,255,255,.35)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hl; g.fillRect(-1, -1, 2, 2); });
const paintOkame = () => tex((g) => {
  const rg = g.createRadialGradient(0, .1, .1, 0, 0, 1.05); rg.addColorStop(0, '#fffaf2'); rg.addColorStop(.8, '#f6ead8'); rg.addColorStop(1, '#e2cfb2'); g.fillStyle = rg; g.fillRect(-1, -1, 2, 2);
  // pelo negro con raya en medio
  g.fillStyle = '#121010'; g.beginPath(); g.moveTo(-1, .45); g.quadraticCurveTo(-.55, .82, -.03, .7); g.lineTo(0, .62); g.lineTo(.03, .7); g.quadraticCurveTo(.55, .82, 1, .45); g.lineTo(1, 1); g.lineTo(-1, 1); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(-.35, .82, .25, .05, .2, 0, 7); g.fill();
  for (const s of [-1, 1]) { g.fillStyle = '#1a1414'; g.beginPath(); g.ellipse(s * .27, .4, .085, .045, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(26,20,20,.35)'; g.beginPath(); g.ellipse(s * .27, .4, .12, .07, 0, 0, 7); g.fill(); } // hikimayu
  g.strokeStyle = '#1a1010'; g.lineCap = 'round'; g.lineWidth = .035; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * .32, .02, .13, PI * .2, PI * .8); g.stroke(); } // ojitos sonrientes
  for (const s of [-1, 1]) { const b = g.createRadialGradient(s * .5, -.22, .02, s * .5, -.22, .3); b.addColorStop(0, 'rgba(255,100,125,.9)'); b.addColorStop(1, 'rgba(255,110,130,0)'); g.fillStyle = b; g.beginPath(); g.arc(s * .5, -.22, .3, 0, 7); g.fill(); }
  g.fillStyle = '#d4142a'; g.beginPath(); g.ellipse(0, -.39, .085, .045, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, -.45, .06, .04, 0, 0, 7); g.fill(); // ochobo-guchi
  g.strokeStyle = 'rgba(120,70,40,.3)'; g.lineWidth = .02; g.beginPath(); g.arc(0, -.04, .06, PI * 1.15, PI * 1.85); g.stroke(); });
// cono doblado (cuerno o colmillo): punta en +y, se curva hacia +x
const bentCone = (r, h, bend) => { const TH = T(), g = new TH.ConeGeometry(r, h, 14, 8); g.translate(0, h / 2, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h; p.setX(i, p.getX(i) + bend * y * y * h); } g.computeVertexNormals(); return g; };
let K0 = null; // piezas compartidas
const kit = () => { if (K0) return K0; const TH = T(), S = (o) => new TH.MeshStandardMaterial(o);
  K0 = { oniG: shellGeo(FACE.oni), okaG: shellGeo(FACE.okame),
    aka: S({ map: paintOni('#f2402e', '#c41d16', '#6e0a08'), roughness: .32, metalness: .05 }), ao: S({ map: paintOni('#4f86e8', '#2453b8', '#0e2560'), roughness: .32, metalness: .05 }),
    oka: S({ map: paintOkame(), roughness: .42, metalness: 0 }),
    gold: S({ color: 0xf5c542, roughness: .25, metalness: .6, emissive: 0x6a4200, emissiveIntensity: .35 }), ivory: S({ color: 0xf4ead2, roughness: .35, metalness: .05 }), horn: S({ color: 0xeedfb8, roughness: .3, metalness: .1, emissive: 0x3a2a10, emissiveIntensity: .15 }),
    black: S({ color: 0x111111, roughness: .3 }), hair: S({ color: 0x1b1410, roughness: .7 }), hair2: S({ color: 0x6b4a2e, roughness: .75 }), wood: S({ color: 0x2a1408, roughness: .6 }), white: new TH.MeshBasicMaterial({ color: 0xffffff }), lidA: S({ color: 0x9a140f, roughness: .35 }), lidB: S({ color: 0x1b3f96, roughness: .35 }),
    sph: new TH.SphereGeometry(1, 20, 14), horn1: bentCone(.085, .46, .5), fang: bentCone(.042, .2, -.3), tooth: new TH.BoxGeometry(.05, .055, .03), strand: bentCone(.05, .24, .6), rim: new TH.TorusGeometry(1, .03, 8, 48) };
  return K0; };
const M = (geo, mat, x, y, z, sx = 1, sy = sx, sz = sx) => { const m = new (T().Mesh)(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); return m; };
const oni = (blue) => { const TH = T(), k = kit(), f = FACE.oni, g = new TH.Group(), face = new TH.Mesh(k.oniG, blue ? k.ao : k.aka); g.add(face);
  const rim = M(k.rim, k.wood, 0, 0, .005, f.rx, f.ry, 1); g.add(rim);
  for (const s of [-1, 1]) { // ojos dorados saltones con pupila
    const e = at(f, s * .36, .1, -.04); g.add(M(k.sph, k.gold, e.x, e.y, e.z, .105, .092, .085));
    g.add(M(k.sph, k.black, e.x + s * .006, e.y - .012, e.z + .074, .04, .046, .022)); g.add(M(k.sph, k.white, e.x - s * .024, e.y + .028, e.z + .08, .014));
    const lid = M(k.sph, blue ? k.lidB : k.lidA, e.x - s * .01, e.y + .06, e.z + .012, .13, .07, .088); lid.rotation.z = s * .38; g.add(lid); // párpado enojado
    const h = new TH.Mesh(k.horn1, k.horn); const hp = at(f, s * .42, .66, -.03); h.position.copy(hp); h.rotation.z = s > 0 ? -.3 : .3; h.rotation.x = -.15; h.scale.set(s > 0 ? 1 : -1, 1, 1); g.add(h); // cuernos
    const ring = M(k.rim, k.gold, hp.x + s * .014, hp.y + .04, hp.z, .085, .085, .8); ring.rotation.x = PI / 2; g.add(ring);
    const fg = new TH.Mesh(k.fang, k.ivory); const fp = at(f, s * .33, -.66, .0); fg.position.copy(fp); fg.scale.set(s > 0 ? -1 : 1, 1, 1); g.add(fg); } // colmillos hacia arriba
  for (let j = 0; j < 6; j++) { const x = (j - 2.5) * .12, up = at(f, x, -.42, -.025), lo = at(f, x * .9, -.63, -.025); g.add(M(k.tooth, k.ivory, up.x, up.y, up.z)); if (j > 0 && j < 5) g.add(M(k.tooth, k.ivory, lo.x, lo.y + .01, lo.z, .9, .8, 1)); }
  const n = at(f, 0, -.12, .005); g.add(M(k.sph, blue ? k.lidB : k.lidA, n.x, n.y + .01, n.z - .03, .1, .06, .05)); for (const s of [-1, 1]) g.add(M(k.sph, blue ? k.lidB : k.lidA, n.x + s * .07, n.y - .01, n.z - .04, .05, .045, .04)); // nariz ancha
  // melena salvaje alrededor de la frente y los lados
  let sd = 7; const r = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
  for (let j = 0; j < 26; j++) { const a = -.5 + j / 25 * (PI + 1), cx = Math.cos(a), cy = Math.sin(a); const s = new TH.Mesh(k.strand, j % 4 ? k.hair : k.hair2);
    s.position.set(cx * f.rx * .92, cy * f.ry * .92, -.02 - r() * .04); s.rotation.z = a - PI / 2 + (cx > 0 ? -.2 : .2) + (r() - .5) * .5; s.rotation.x = -.3 - r() * .3; const sc = .9 + r() * .7; s.scale.set(sc * (cx > 0 ? 1 : -1), sc, sc); g.add(s); }
  for (let j = 0; j < 9; j++) { const x = (j - 4) * .09, p = at(f, x, .86, -.06); g.add(M(k.sph, j % 2 ? k.hair2 : k.hair, p.x, p.y + .02 + Math.abs(x) * -.1, p.z, .055 + r() * .02)); } // rizos (chijire-ge)
  g.userData.kind = 'oni'; return g; };
const okame = () => { const TH = T(), k = kit(), f = FACE.okame, g = new TH.Group(); g.add(new TH.Mesh(k.okaG, k.oka)); g.add(M(k.rim, k.wood, 0, 0, .005, f.rx, f.ry, 1));
  g.add(M(k.sph, k.black, 0, f.ry * .45, -.06, f.rx * 1.08, f.ry * .72, .16)); // pelo detrás de la frente
  for (const s of [-1, 1]) g.add(M(k.sph, k.black, s * f.rx * .95, -.02, -.05, .07, .2, .08)); // mechones a los lados
  g.userData.kind = 'good'; return g; };
G.FZ_MASK = (kind) => kind === 'okame' ? okame() : oni(kind === 'ao');
})();
