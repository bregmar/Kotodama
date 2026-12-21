// fiesta-mascaras.js — máscaras japonesas 3D hechas por nosotros (sin emojis) para el duelo «¡Fuera, Oni!» (Setsubun).
// G.FZ_MASK(tipo) → THREE.Group nuevo. Tipos: 'aka' (oni rojo), 'ao' (oni azul) y 'okame' (Otafuku, la máscara de la buena suerte).
// Basadas en las máscaras reales de Setsubun: el oni con cuernos, ojos de laca, colmillos y melena; la Otafuku con
// cachetes redondos, cejas hikimayu altas, ojitos sonrientes y boquita roja. Cara esculpida (cáscara deformada) + pintura en canvas.
// Las geometrías y materiales se hacen una sola vez y se comparten entre todas las copias (cuidado de memoria en iPad).
(() => {
const G = K.games = K.games || {}, T = () => window.THREE, PI = Math.PI;
const gs = (nx, ny, cx, cy, sx, sy, a, rot = 0) => { let dx = nx - cx, dy = ny - cy; if (rot) { const c = Math.cos(rot), s = Math.sin(rot); [dx, dy] = [dx * c + dy * s, -dx * s + dy * c]; } return a * Math.exp(-(dx * dx / (2 * sx * sx) + dy * dy / (2 * sy * sy))); };
// forma de cada cara: radios y relieve (en unidades normalizadas nx, ny de −1 a 1)
const FACE = {
  oni: { rx: .49, ry: .44, rz: .235, sculpt: (x, y) =>
    gs(x, y, 0, -.12, .12, .11, .045) + gs(x, y, 0, .48, .46, .23, .025)
    + gs(x, y, -.57, -.25, .25, .22, .056) + gs(x, y, .57, -.25, .25, .22, .056)
    - gs(x, y, 0, -.48, .31, .16, .028) },
  okame: { rx: .47, ry: .46, rz: .2, sculpt: (x, y) => gs(x, y, -.48, -.32, .28, .26, .16) + gs(x, y, .48, -.32, .28, .26, .16) + gs(x, y, 0, .42, .45, .3, .07)
    + gs(x, y, 0, -.06, .09, .12, .045) - gs(x, y, 0, -.42, .12, .06, .015) + gs(x, y, 0, -.74, .2, .1, .03) }
};
const zOf = (f, x, y) => { const r2 = x * x + y * y, base = f.rz * Math.pow(Math.max(0, 1 - r2), .5), e = Math.min(1, Math.max(0, (1 - r2) * 3)); return base + f.sculpt(x, y) * e; };
const shellGeo = (f) => { const TH = T(), g = new TH.SphereGeometry(1, 56, 44, 0, PI, 0, PI), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setXYZ(i, x * f.rx, y * f.ry, zOf(f, x, y)); uv.setXY(i, x * .5 + .5, y * .5 + .5); }
  g.computeVertexNormals(); return g; };
const tex = (draw) => { const TH = T(), cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d'); g.translate(256, 256); g.scale(256, -256); draw(g); const t = new TH.CanvasTexture(cv); t.colorSpace = 'srgb'; t.anisotropy = 4; return t; };
// pinturas (coordenadas −1…1, y hacia arriba)
// Laca de festival. Los rasgos finos quedan en una sola textura por color.
const paintOni = blue => tex(g => {
  const ink = '#23183a', milk = '#fff6d9';
  const dot = (x, y, rx, ry, color, angle = 0) => {
    g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, angle, 0, 2 * PI); g.fill();
  };
  const arc = (x, y, cx, cy, u, v, w, color) => {
    g.lineWidth = w; g.strokeStyle = color; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(cx, cy, u, v); g.stroke();
  };
  const rg = g.createRadialGradient(-.1, .16, .1, 0, 0, 1.04);
  rg.addColorStop(0, blue ? '#68e3ff' : '#ff8963');
  rg.addColorStop(.68, blue ? '#279fed' : '#fb453e');
  rg.addColorStop(1, blue ? '#3043a3' : '#991e51');
  g.fillStyle = rg; g.fillRect(-1,-1,2,2); g.lineCap = 'round';
  for (const s of [-1, 1]) {
    const x = .394 * s;
    dot(x, .035, .224, .273, ink);
    dot(x, .024, .193, .23, milk);
    dot(x - s * .024, .042, .153, .21, ink);
    dot(x - s * .024, -.055, .117, .095, blue ? '#32c3ef' : '#ffae39');
    dot(x - s * .024, .035, .12, .144, '#190f30');
    dot(x - .072, .128, .062, .07, '#fff');
    dot(x + .036, -.046, .025, .03, '#fff');
    const lift = blue && s > 0 ? .07 : 0;
    arc(s*.22,.32 + lift,s*.38,.48 + lift,s*.58,.36,.072,ink);
    dot(.61*s, -.314, .157, .088, blue ? '#ff9c97' : '#ff9771');
    for (let i=-1;i<=1;i++) dot(.61*s+i*.061,-.314,.014,.044,milk,-.35);
    // Marcas de pincel inspiradas en olas y llamas.
    arc(.69*s,.095,.77*s,.09,.86*s,.21,.038,milk);
    arc(.7*s,-.022,.79*s,-.02,.86*s,.05,.024,'#ffdf77');
  }
  dot(0, -.128, .094, .066, blue ? '#2c4bb1' : '#be2041');
  dot(-.024, -.099, .035, .014, milk);
  // Sonrisa abierta con lengua y dos colmillitos redondeados.
  const w = blue ? .306 : .35, y = blue ? -.61 : -.688;
  g.beginPath(); g.moveTo(-w,-.318); g.quadraticCurveTo(0,-.414,w,-.318);
  g.bezierCurveTo(w*.86,y-.1,-w*.86,y-.1,-w,-.318);
  g.closePath(); g.fillStyle=ink; g.fill();
  g.save(); g.clip();
  dot(0,y+.025,.224,.135,'#f46384');
  for (const x of [-.205,.205]) dot(x,-.326,.053,.133,milk);
  g.restore();
  arc(-w,-.318,0,-.414,w,-.318,.036,ink);
});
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
    aka: S({ map: paintOni(false), roughness: .54, emissive: 0x47151c, emissiveIntensity: .22 }),
    ao: S({ map: paintOni(true), roughness: .54, emissive: 0x103565, emissiveIntensity: .24 }),
    oka: S({ map: paintOkame(), roughness: .42, metalness: 0 }),
    gold: S({ color: 0xffda57, roughness: .34, metalness: .16, emissive: 0x663500 }),
    black: S({ color: 0x111111, roughness: .3 }), wood: S({ color: 0x2a1408, roughness: .6 }),
    indigo: S({ color: 0x392977, roughness: .56 }), plum: S({ color: 0x641c48, roughness: .56 }),
    sph: new TH.SphereGeometry(1, 20, 14), horn: bentCone(.094, .257, .17),
    rim: new TH.TorusGeometry(1, .025, 8, 48) };
  return K0; };
const M = (geo, mat, x, y, z, sx = 1, sy = sx, sz = sx) => { const m = new (T().Mesh)(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); return m; };
const oni = blue => {
  const TH = T(), k = kit(), f = FACE.oni, g = new TH.Group(), hair = blue ? k.indigo : k.plum;
  g.add(new TH.Mesh(k.oniG, blue ? k.ao : k.aka), M(k.sph, hair, 0, 0, -.025, f.rx+.016, f.ry+.016, .09));
  // Rizos en forma de nube. Uno o dos cuernos distinguen a los hermanos sin depender del color.
  for (let j=-2;j<=2;j++) {
    const t = Math.abs(j);
    g.add(M(k.sph, hair, j*.169, .382-.04*t*t, .124-.019*t*t, .152, .142-.012*t, .112));
  }
  for (const s of (blue ? [0] : [-1,1])) {
    const h = M(k.horn, k.gold, .245*s, .396, .154, s || 1, blue ? 1.12 : 1, 1);
    h.rotation.z = -.13*s; g.add(h);
    const ring = M(k.rim, hair, .25*s, .476, .17, .069, .069, .46);
    ring.rotation.x = PI/2; g.add(ring);
  }
  g.userData.kind = 'oni'; return g;
};
const okame = () => { const TH = T(), k = kit(), f = FACE.okame, g = new TH.Group(); g.add(new TH.Mesh(k.okaG, k.oka)); g.add(M(k.rim, k.wood, 0, 0, .005, f.rx, f.ry, 1));
  g.add(M(k.sph, k.black, 0, f.ry * .45, -.06, f.rx * 1.08, f.ry * .72, .16)); // pelo detrás de la frente
  for (const s of [-1, 1]) g.add(M(k.sph, k.black, s * f.rx * .95, -.02, -.05, .07, .2, .08)); // mechones a los lados
  g.userData.kind = 'good'; return g; };
G.FZ_MASK = (kind) => kind === 'okame' ? okame() : oni(kind === 'ao');
})();
