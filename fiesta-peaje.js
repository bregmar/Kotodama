// Kotodama: peaje del zorro en los atajos de la Fiesta (G.FZ_PEAJE). En vez del letrero de obras 🚧:
// un torii bermellón estilo Fushimi Inari con su placa de koban dorado que dice cuánto cuesta pasar,
// cuerda sagrada con papeles shide y dos zorros de piedra con babero rojo. Alto para que el personaje pase en su nube.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const mats = {}; const M = (c, o = {}) => { const k = c + JSON.stringify(o); return mats[k] || (mats[k] = new (T().MeshStandardMaterial)(Object.assign({ color: c, roughness: .55 }, o))); };
const plate = (n) => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, '#ffe27a'); gr.addColorStop(.5, '#e8b22e'); gr.addColorStop(1, '#b9801a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#8a5a10'; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke();
  g.strokeStyle = '#c99528'; g.lineWidth = 2; for (let x = 40; x < 220; x += 10) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x, 216); g.stroke(); }
  g.fillStyle = '#3a1e06'; g.font = '900 92px "Baloo 2", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(128, 132); g.scale(.75, 1); g.fillText(String(n), 0, 0); g.restore();
  const t = new (T().CanvasTexture)(cv); t.colorSpace = 'srgb'; t.anisotropy = 4; t.center.set(.5, .5); t.rotation = -Math.PI / 2; return t; };
const fox = (sd) => { const TH = T(), g = new TH.Group(), st = M(0xd9d3c4, { roughness: .85 }), dk = M(0x2a2420), red = M(0xd42a1e, { roughness: .6 });
  const add = (geo, m, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => { const o = new TH.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(rx, ry, rz); o.castShadow = true; g.add(o); return o; };
  const sph = new TH.SphereGeometry(.5, 18, 14), cone = new TH.ConeGeometry(.5, 1, 14), box = new TH.BoxGeometry(1, 1, 1);
  add(box, M(0x9c978a, { roughness: .9 }), 0, .2, 0, .62, .4, .62); add(box, M(0x8a857a, { roughness: .9 }), 0, .43, 0, .7, .06, .7);
  add(sph, st, 0, .72, 0, .42, .58, .38); add(sph, st, 0, 1.12, .05, .34, .32, .32); add(cone, st, 0, 1.1, .26, .14, .26, .14, Math.PI / 2);
  add(sph, dk, 0, 1.1, .4, .05, .05, .05); [-1, 1].forEach(x => { add(cone, st, x * .1, 1.33, 0, .1, .2, .08, 0, 0, -x * .25); add(cone, M(0xe08a7a), x * .1, 1.32, .03, .05, .12, .03, 0, 0, -x * .25); add(sph, dk, x * .085, 1.17, .19, .035, .02, .03); });
  add(sph, st, -sd * .26, .78, -.18, .2, .5, .2, .4, 0, sd * .5); add(sph, M(0xf6f2ea, { roughness: .8 }), -sd * .36, 1.0, -.3, .13, .2, .13);
  add(new TH.CylinderGeometry(.5, .5, 1, 20, 1, false, -Math.PI / 2, Math.PI), red, 0, .9, .02, .44, .2, .4);
  // llave del granero de arroz en la boca (como los zorros de Inari)
  add(new TH.CylinderGeometry(.02, .02, .22, 6), M(0xd4a017, { metalness: .6, roughness: .3 }), 0, 1.02, .34, 1, 1, 1, 0, 0, Math.PI / 2);
  return g; };
G.FZ_PEAJE = (cost) => { const TH = T(), g = new TH.Group(), red = M(0xe0401e, { roughness: .45 }), blk = M(0x1d1a18, { roughness: .5 }), W = 1.28, H = 4.25;
  const add = (geo, m, x, y, z, sx = 1, sy = 1, sz = 1, rz = 0) => { const o = new TH.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.z = rz; o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
  const cyl = new TH.CylinderGeometry(.5, .5, 1, 18), box = new TH.BoxGeometry(1, 1, 1);
  [-1, 1].forEach(x => { add(cyl, red, x * W, H / 2, 0, .26, H, .26); add(cyl, blk, x * W, .2, 0, .32, .4, .32); add(new TH.TorusGeometry(.5, .08, 8, 18), blk, x * W, .4, 0, .3, .3, .3).rotation.x = Math.PI / 2; });
  // nuki (travesaño) y kasagi negro curvado con shimaki rojo
  add(box, red, 0, H - .9, 0, 2 * W + .7, .16, .18); add(box, red, 0, H - .12, 0, 2 * W + .9, .16, .26);
  { const L = 2 * W + 1.3; for (let k = 0; k < 7; k++) { const x = -L / 2 + (k + .5) * L / 7, t = x / (L / 2), y = H + .08 + t * t * .16; add(box, blk, x, y, 0, L / 7 + .05, .18, .36, Math.atan(t * .32 / (L / 2)) * -1 * -1 * (1)); } }
  
  // placa de koban con el precio
  const tx = plate(cost), face = new TH.MeshStandardMaterial({ map: tx, metalness: .35, roughness: .35, emissive: 0x5a3a08, emissiveIntensity: .35 }), rim = M(0xb9801a, { metalness: .6, roughness: .3 }), tx2 = tx.clone(); tx2.rotation = -Math.PI / 2; tx2.needsUpdate = true; const face2 = face.clone(); face2.map = tx2;
  { const pl = new TH.Mesh(new TH.CylinderGeometry(.5, .5, .06, 28), [rim, face, face]); pl.rotation.x = -Math.PI / 2; pl.scale.set(.56, 1, .8); pl.position.set(0, H - .5, 0); pl.castShadow = true; g.add(pl); }
  // cuerda sagrada con papeles shide
  const N = 10, rope = M(0xd9c48a, { roughness: .9 }), paper = M(0xffffff, { roughness: .7, side: 2 }), ry = H - 1.12;
  for (let k = 0; k < N; k++) { const t0 = k / N, t1 = (k + 1) / N, x0 = -W + 2 * W * t0, x1 = -W + 2 * W * t1, y0 = ry - Math.sin(t0 * Math.PI) * .22, y1 = ry - Math.sin(t1 * Math.PI) * .22;
    add(cyl, rope, (x0 + x1) / 2, (y0 + y1) / 2, 0, .09, Math.hypot(x1 - x0, y1 - y0) + .02, .09, Math.PI / 2 + Math.atan2(y1 - y0, x1 - x0)); }
  [-.6, 0, .6].forEach(x => { const y0 = ry - Math.sin((x + W) / (2 * W) * Math.PI) * .22; [0, 1, 2].forEach(j => add(box, paper, x + (j % 2 ? .05 : -.05), y0 - .1 - j * .1, .02, .1, .1, .01)); });
  [-1, 1].forEach(sd => { const f = fox(sd); f.position.set(sd * (W + .62), 0, .15); f.rotation.y = Math.PI + sd * .35; f.scale.setScalar(.72); g.add(f); });
  g.userData.peaje = true; return g; };
})();
