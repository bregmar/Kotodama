// Kotodama · Fiesta: la gente de los mapas con personajes 3D de verdad (pedido de Mario 2026-12-19: «revisa que en todos los mapas
// los personajes sean 3D premium… nada de bolitas en ninguno»). G.FZ_FX.npc antes armaba a los visitantes y al monje que barre
// con esferas y cilindros. Ahora el monje es el mismo monje 3D del tablero (con su escoba de bambú). Mientras carga, no se ve nada.
// localStorage.kFzGente = '0' vuelve a lo de antes.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a);
const MS = (c, o = {}) => new (T().MeshStandardMaterial)(Object.assign({ color: c, roughness: .75 }, o));
const off = () => window.localStorage && localStorage.kFzGente === '0';
// escoba de bambú (hōki): palo con nudos y abanico de ramitas atado con cuerda
const broom = (h) => { const TH = T(), g = new TH.Group(), bam = MS(0xc9a75a, { roughness: .6 }), twig = MS(0x8a6a34, { roughness: .9 }), rope = MS(0x5a3a1e);
  const L = h * .62; const stick = new TH.Mesh(new TH.CylinderGeometry(.018 * h, .022 * h, L, 8), bam); stick.position.y = -L / 2; g.add(stick);
  for (let k = 1; k < 4; k++) { const n = new TH.Mesh(new TH.TorusGeometry(.022 * h, .006 * h, 5, 10), bam); n.rotation.x = Math.PI / 2; n.position.y = -L * k / 4; g.add(n); }
  const tie = new TH.Mesh(new TH.CylinderGeometry(.035 * h, .035 * h, .05 * h, 10), rope); tie.position.y = -L; g.add(tie);
  for (let k = 0; k < 13; k++) { const a = (k / 12 - .5) * 1.1, len = h * rnd(.26, .32); const t = new TH.Mesh(new TH.CylinderGeometry(.004 * h, .008 * h, len, 4), twig); t.position.set(Math.sin(a) * len * .5, -L - Math.cos(a) * len * .5, rnd(-.02, .02) * h); t.rotation.z = a; g.add(t); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
// monje que barre: monje 3D + escoba que sigue su mano derecha y barre de lado a lado
const monk = (st, x, y, z, ry) => { const TH = T(), g = new TH.Group(); g.position.set(x, y, z); g.rotation.y = ry; st.s.add(g); const ph = rnd(0, 6.28);
  if (!G._fzPjMon) return g;
  G._fzPjMon('monje', 1.55).then(m => { if (!m) return; g.add(m); let hand = null; m.traverse(o => { if (!hand && o.isBone && o.name === 'RightHand') hand = o; });
    const br = broom(1.55); g.add(br); const v = new TH.Vector3(); let t = ph;
    m.userData.post = (dt) => { t += dt; const sw = Math.sin(t * 2.2); m.rotation.y = sw * .22; if (hand) { hand.getWorldPosition(v); g.worldToLocal(v); br.position.copy(v); } else br.position.set(.3, .95, .2);
      br.rotation.set(-.85, 0, sw * .45); }; }).catch(() => { });
  return g; };
const patch = () => { const FX = G.FZ_FX; if (!FX || !FX.npc || FX.npc._g) return !!FX; const old = FX.npc;
  FX.npc = (st, kind, x, y, z, ry = 0, col) => off() || kind !== 'monk' ? old(st, kind, x, y, z, ry, col) : monk(st, x, y, z, ry); FX.npc._g = 1; FX.npc.old = old; return true; };
if (!patch()) document.addEventListener('DOMContentLoaded', patch);
G.FZ_GENTE = { broom, monk };
})();
