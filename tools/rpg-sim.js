// Simulador de equilibrio del RPG pixel (node tools/rpg-sim.js). Usa rpg-balance.js y la fórmula de daño de rpg-pixel-pelea.js.
global.window = global; require('../rpg-balance.js'); const B = KRPGB;
const HB = { kaito: [{ hp: 105, atk: 21, def: 11, mag: 8, spd: 13 }, 'espada'], zumian: [{ hp: 150, atk: 17, def: 16, mag: 6, spd: 8 }, 'guardian'], ino: [{ hp: 125, atk: 23, def: 12, mag: 5, spd: 10 }, 'lanza'] };
const FB = { hongo: { hp: 110, atk: 13, def: 8, spd: 10 }, jagu: { hp: 140, atk: 19, def: 9, spd: 15 } };
// Ki (igual que rpg-pixel-pelea.js): acción +5, perfecta +10, bloqueo perfecto +8, golpe recibido +3; el Ki se guarda entre peleas
const KI = { act: 5, perf: 10, block: 8, hurt: 3 }; // KI0: Ki con que llegan al jefe (se guarda entre peleas; ≈ 45 por pelea normal)
const KI0 = +(process.env.KI0 || 50); const ULT = !process.env.NOULT; const ULT_P = 2.4, ULTX = +(process.env.ULTX || 3); const ultPct = [];
const FG = { hp: .13, atk: .115, def: .1, spd: .05 };
const foeStats = (b, L, boss) => { const k = (boss ? +(process.env.BOSSHP || 8) : 1) * +(process.env.HPM || .5); return { hp: Math.round(b.hp * (1 + FG.hp * (L - 1)) * k), atk: b.atk * (1 + FG.atk * (L - 1)) * (boss ? 1.3 : 1) * +(process.env.ATM || 2.1), def: b.def * (1 + FG.def * (L - 1)), spd: b.spd }; };
const DMG = (atk, def, p) => p * atk * atk / (atk + def) * (.9 + Math.random() * .2);
function fight(L, FL, perf, boss) { const H = Object.entries(HB).map(([id, [b, c]]) => ({ id, ...B.stats(b, c, L) })); H.forEach(h => { h.max = h.hp; h.ki = KI0; });
  const F = (boss ? ['jagu'] : ['hongo', 'jagu', 'hongo']).map(f => foeStats(FB[f], FL, boss)); F.forEach(f => f.max = f.hp); let rounds = 0, hitsTaken = 0, ults = 0;
  while (H.some(h => h.hp > 0) && F.some(f => f.hp > 0) && rounds < 60) { rounds++;
    for (const h of H) { if (h.hp <= 0) continue; const t = F.filter(f => f.hp > 0)[0]; if (!t) break;
      if (ULT && h.ki >= 100) { h.ki = 0; ults++; for (const f of F) if (f.hp > 0) { const d = DMG(h.atk, f.def, ULT_P * ULTX * B.potencia(L)); f.hp -= d; if (boss) ultPct.push(d / f.max); } continue; }
      const pf = Math.random() < perf; const weak = Math.random() < .3 ? 1.5 : 1; t.hp -= DMG(h.atk, t.def, 1.1) * (pf ? 1.5 : 1) * weak; h.ki = Math.min(100, h.ki + (pf ? KI.perf : KI.act)); }
    for (const f of F) { if (f.hp <= 0) continue; const al = H.filter(h => h.hp > 0); if (!al.length) break; const t = al[Math.floor(Math.random() * al.length)]; const pb = Math.random() < perf; t.hp -= DMG(f.atk, t.def, 1) * (pb ? .3 : 1); t.ki = Math.min(100, t.ki + (pb ? KI.block : KI.hurt)); hitsTaken++; } }
  const h0 = H.find(h => h.id === 'kaito'); const oneHit = DMG(F[0].atk, h0.def, 1) / h0.max;
  return { ults, rounds, win: H.some(h => h.hp > 0), hpLeft: H.reduce((s, h) => s + Math.max(0, h.hp) / h.max, 0) / 3, hitsToKO: 1 / oneHit }; }
const avg = (L, FL, perf, boss, n = 400) => { let r = 0, w = 0, hp = 0, k = 0, u = 0; for (let i = 0; i < n; i++) { const o = fight(L, FL, perf, boss); u += o.ults; r += o.rounds; w += o.win; hp += o.hpLeft; k += o.hitsToKO; } return { r: (r / n).toFixed(1), win: Math.round(w / n * 100) + '%', hp: Math.round(hp / n * 100) + '%', ko: (k / n).toFixed(1), u: (u / n).toFixed(1) }; };
console.log('Nv | peleas/nivel | normal (perfecto 0%) | normal (perfecto 50%) | 2 niveles abajo | jefe');
for (const L of [1, 3, 5, 10, 15, 20, 30, 40, 50]) { const bpl = (B.need(L) / (3 * B.xpFoe(L))).toFixed(1); const a = avg(L, L, 0), b = avg(L, L, .5), c = avg(L, L + 2, .3), d = avg(L, L, .3, true), e = avg(L, L, 0, true), f = avg(L, L, .6, true), h = avg(L - 3, L, .3, true);
  console.log(`${String(L).padStart(2)} | ${bpl.padStart(4)} | rondas ${a.r} gana ${a.win} vida ${a.hp} golpes-KO ${a.ko} | rondas ${b.r} vida ${b.hp} | gana ${c.win} vida ${c.hp} | definitivos ${a.u} | jefe rondas ${d.r} definitivos ${d.u} gana ${d.win} (sin perfectos ${e.win}, 60 % perfectos ${f.win}, 3 niveles abajo ${h.win})`); }
let tot = 0; for (let L = 1; L < 40; L++) tot += B.need(L) / (3 * B.xpFoe(L)); console.log('peleas normales para llegar al 40 (sin jefes ni misiones):', Math.round(tot));
const kiN = avg(10, 10, .3).r; console.log(`Ki por pelea normal (30 % perfectos): ≈ ${Math.round(kiN * (KI.act * .7 + KI.perf * .3) + kiN * (KI.hurt * .7 + KI.block * .3))} → un definitivo cada ≈ ${(100 / (kiN * (KI.act * .7 + KI.perf * .3) + kiN * (KI.hurt * .7 + KI.block * .3))).toFixed(1)} peleas por héroe`);
if (ultPct.length) console.log('definitivo contra jefe: quita en promedio', Math.round(ultPct.reduce((a, b) => a + b, 0) / ultPct.length * 100) + ' % de su vida');
// recorrido por zonas: 10 peleas normales (3 malos, 2 en las primeras zonas) en cada zona, en el orden de la historia
{ let xp = 0; const out = []; for (const [z, ch] of Object.entries(B.ZONE_CH)) { if (z === 'hoshimura' || z === 'gion') continue; const FL = B.FOE_LV(ch); const L0 = B.lvOf(xp).lv; for (let i = 0; i < 10; i++) { const L = B.lvOf(xp).lv; xp += (FL <= 5 ? 2 : 3) * B.xpFoe(FL) * B.xpMult(L, FL); } out.push(`${z} (malos nv ${FL}): llega nv ${L0} → sale nv ${B.lvOf(xp).lv}`); } console.log('recorrido, 10 peleas por zona:\n  ' + out.join('\n  ')); }

// Valores sin azar ni afinidades para comparar la maestría contra un mismo
// objetivo. También comprueba que ningún ascenso reduzca el ataque esperado.
if (process.env.MAESTRIA) {
  const jefe = foeStats(FB.jagu, 32, true);
  const danoMedio = (atk, p) => p * atk * atk / (atk + jefe.def);
  console.log('Nivel | grado | definitivo medio de Kaito | Kizuna de Kaito, Zumian e Ino');
  let anterior = 0;
  for (let nivel = 1; nivel <= 50; nivel++) {
    const ataques = Object.values(HB).map(([b, c]) => B.stats(b, c, nivel).atk);
    const combo = ataques.reduce((s, atk) => s + danoMedio(atk, B.aporteKizuna(nivel)), 0);
    if (combo <= anterior) throw Error('El daño conjunto dejó de crecer en el nivel ' + nivel);
    anterior = combo;
    if ([1, 15, 16, 31, 32, 50].includes(nivel)) {
      const especial = danoMedio(ataques[0], ULT_P * ULTX * B.potencia(nivel));
      console.log([nivel, B.maestria(nivel).grado, especial.toFixed(1), combo.toFixed(1)].join(' | '));
    }
  }
}
