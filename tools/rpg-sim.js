// Simulador de equilibrio del RPG pixel (node tools/rpg-sim.js). Usa rpg-balance.js y la fórmula de daño de rpg-pixel-pelea.js.
global.window = global; require('../rpg-balance.js'); const B = KRPGB;
const HB = { kaito: [{ hp: 105, atk: 21, def: 11, mag: 8, spd: 13 }, 'espada'], zumian: [{ hp: 150, atk: 17, def: 16, mag: 6, spd: 8 }, 'guardian'], ino: [{ hp: 125, atk: 23, def: 12, mag: 5, spd: 10 }, 'lanza'] };
const FB = { hongo: { hp: 110, atk: 13, def: 8, spd: 10 }, jagu: { hp: 140, atk: 19, def: 9, spd: 15 } };
const FG = { hp: .13, atk: .115, def: .1, spd: .05 };
const foeStats = (b, L, boss) => { const k = (boss ? 6.5 : 1) * +(process.env.HPM || .5); return { hp: Math.round(b.hp * (1 + FG.hp * (L - 1)) * k), atk: b.atk * (1 + FG.atk * (L - 1)) * (boss ? 1.3 : 1) * +(process.env.ATM || 2.1), def: b.def * (1 + FG.def * (L - 1)), spd: b.spd }; };
const DMG = (atk, def, p) => p * atk * atk / (atk + def) * (.9 + Math.random() * .2);
function fight(L, FL, perf, boss) { const H = Object.entries(HB).map(([id, [b, c]]) => ({ id, ...B.stats(b, c, L) })); H.forEach(h => h.max = h.hp);
  const F = (boss ? ['jagu'] : ['hongo', 'jagu', 'hongo']).map(f => foeStats(FB[f], FL, boss)); let rounds = 0, hitsTaken = 0;
  while (H.some(h => h.hp > 0) && F.some(f => f.hp > 0) && rounds < 60) { rounds++;
    for (const h of H) { if (h.hp <= 0) continue; const t = F.filter(f => f.hp > 0)[0]; if (!t) break; const weak = Math.random() < .3 ? 1.5 : 1; t.hp -= DMG(h.atk, t.def, 1.1) * (Math.random() < perf ? 1.5 : 1) * weak; }
    for (const f of F) { if (f.hp <= 0) continue; const al = H.filter(h => h.hp > 0); if (!al.length) break; const t = al[Math.floor(Math.random() * al.length)]; t.hp -= DMG(f.atk, t.def, 1) * (Math.random() < perf ? .3 : 1); hitsTaken++; } }
  const h0 = H.find(h => h.id === 'kaito'); const oneHit = DMG(F[0].atk, h0.def, 1) / h0.max;
  return { rounds, win: H.some(h => h.hp > 0), hpLeft: H.reduce((s, h) => s + Math.max(0, h.hp) / h.max, 0) / 3, hitsToKO: 1 / oneHit }; }
const avg = (L, FL, perf, boss, n = 400) => { let r = 0, w = 0, hp = 0, k = 0; for (let i = 0; i < n; i++) { const o = fight(L, FL, perf, boss); r += o.rounds; w += o.win; hp += o.hpLeft; k += o.hitsToKO; } return { r: (r / n).toFixed(1), win: Math.round(w / n * 100) + '%', hp: Math.round(hp / n * 100) + '%', ko: (k / n).toFixed(1) }; };
console.log('Nv | peleas/nivel | normal (perfecto 0%) | normal (perfecto 50%) | 2 niveles abajo | jefe');
for (const L of [1, 3, 5, 10, 15, 20, 30, 40, 50]) { const bpl = (B.need(L) / (3 * B.xpFoe(L))).toFixed(1); const a = avg(L, L, 0), b = avg(L, L, .5), c = avg(L, L + 2, .3), d = avg(L, L, .3, true), e = avg(L, L, 0, true), f = avg(L, L, .6, true), h = avg(L - 3, L, .3, true);
  console.log(`${String(L).padStart(2)} | ${bpl.padStart(4)} | rondas ${a.r} gana ${a.win} vida ${a.hp} golpes-KO ${a.ko} | rondas ${b.r} vida ${b.hp} | gana ${c.win} vida ${c.hp} | jefe rondas ${d.r} gana ${d.win} (sin perfectos ${e.win}, 60 % perfectos ${f.win}, 3 niveles abajo ${h.win})`); }
let tot = 0; for (let L = 1; L < 40; L++) tot += B.need(L) / (3 * B.xpFoe(L)); console.log('peleas normales para llegar al 40 (sin jefes ni misiones):', Math.round(tot));
