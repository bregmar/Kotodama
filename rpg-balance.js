// Kotodama RPG en pixel art: equilibrio (pedido de Mario 2026-12-20: «ni demasiado fácil ni frustrante»).
//
// 1) Niveles (1 a 50; la historia termina cerca del 40, el 41-50 es para después del final).
//    Experiencia para el siguiente nivel: need(L) = 12·L^2.1 + 18. Cada malo da xp(Lm) = 9·Lm^1.4 + 6.
//    Con 3 malos de tu nivel: nivel 2 en la 1.ª pelea, ~2 peleas por nivel en el 10, ~4 en el 20, ~5 en el 30, ~6 en el 40.
//    Ajuste por diferencia de nivel (anti-grind y anti-frustración):
//      malos más fuertes que tú: +20 % por nivel (máx. ×2)  → si vas atrasado, te pones al día rápido;
//      malos más débiles: −15 % por nivel (mín. ×0.2)        → farmear zonas fáciles casi no sirve.
// 2) Atributos: suben solos en cada nivel según la clase (curvas de crecimiento por clase).
// 3) Poderes: 6 normales por nivel en 1, 2, 5, 10, 16 y 24 (los 2 primeros rápido, luego más peleas)
//    + 4 máximos en mazmorras especiales de cada héroe = 10. Solo 4 activos a la vez.
// 4) Sellos de las sombras (mecánica propia): cada sombra lleva un kamon (emblema) de 5 pétalos, uno por tipo de daño:
//      刃 Corte · 拳 Golpe · 矢 Distancia · 術 Magia · 言 Palabra (sagrado/kotodama).
//    Cada pétalo es débil (×1.5, se abre rojo), normal o duro (×0.5, pétalo de hierro). Empiezan ocultos (?).
//    Se descubren al pegarle con ese tipo, o con Hoshi (Ojo de Zorro: revela uno al empezar) y el Eco de Kodama (revela todos).
//    Cada golpe débil abre una grieta; 3 grietas = la sombra se aturde y pierde su turno.
//    Con los 5 pétalos descubiertos recuperas su NOMBRE VERDADERO (la historia trata de nombres robados):
//    la sombra queda «Nombrada»: pierde su aura, recibe +20 % de todo y su pétalo duro se rompe. Lo descubierto
//    se guarda en el Bestiario, así que la próxima vez se ve desde el inicio.
// 5) Objetivos de pelea (comprobados con tools/rpg-sim.js): pelea normal 3-4 rondas; un héroe aguanta 5-7 golpes;
//    jefe 7-10 rondas; con aro perfecto ~30 % más rápido; sin usar debilidades sigue siendo ganable.
(function () {
  const need = (L) => Math.round(12 * Math.pow(L, 2.1) + 18);
  const xpFoe = (Lm) => Math.round(9 * Math.pow(Lm, 1.4) + 6);
  const xpMult = (heroLv, foeLv) => { const d = foeLv - heroLv; return d >= 0 ? Math.min(2, 1 + .2 * d) : Math.max(.2, 1 + .15 * d); };
  const lvOf = (xp) => { let L = 1; while (L < 50 && xp >= need(L)) { xp -= need(L); L++; } return { lv: L, rest: xp, need: need(L) }; };
  // crecimiento por clase: fracción que sube cada nivel sobre el valor de nivel 1
  const GROW = {
    espada: { hp: .11, atk: .105, def: .08, mag: .06, spd: .07 }, guardian: { hp: .135, atk: .085, def: .11, mag: .05, spd: .05 },
    lanza: { hp: .12, atk: .11, def: .09, mag: .05, spd: .06 }, monje: { hp: .1, atk: .095, def: .075, mag: .08, spd: .085 },
    sanador: { hp: .11, atk: .06, def: .09, mag: .11, spd: .06 }, mago: { hp: .09, atk: .05, def: .07, mag: .12, spd: .075 },
    danza: { hp: .095, atk: .075, def: .075, mag: .1, spd: .085 }, ninja: { hp: .095, atk: .1, def: .07, mag: .07, spd: .09 },
    trueno: { hp: .1, atk: .07, def: .08, mag: .115, spd: .06 }, invocador: { hp: .115, atk: .08, def: .09, mag: .105, spd: .06 },
    sacerdote: { hp: .105, atk: .075, def: .08, mag: .11, spd: .07 }
  };
  const stats = (base, clase, L) => { const g = GROW[clase] || GROW.espada, o = {}; for (const k of ['hp', 'atk', 'def', 'mag', 'spd']) o[k] = Math.round((base[k] || base.atk) * (1 + g[k] * (L - 1))); return o; };
  const POW_LV = [1, 2, 5, 10, 16, 24];
  // El ataque de clase ya crece cada nivel. La maestría añade dos hitos
  // pequeños, también al aporte individual de Kizuna, nunca al total otra vez.
  const GRADOS = [
    { grado: 'I', extra: 0, siguiente: 16 },
    { grado: 'II', extra: 6, siguiente: 32 },
    { grado: 'III', extra: 12, siguiente: 0 }
  ];
  const maestria = lv => GRADOS[lv >= 32 ? 2 : lv >= 16 ? 1 : 0];
  const potencia = lv => 1 + maestria(lv).extra / 100;
  const aporteKizuna = lv => .8 * potencia(lv);
  // tipo de daño de cada efecto
  const CATS = { corte: ['刃', 'Corte'], golpe: ['拳', 'Golpe'], dist: ['矢', 'Distancia'], magia: ['術', 'Magia'], palabra: ['言', 'Palabra'] };
  const CAT_ORDER = ['corte', 'golpe', 'dist', 'magia', 'palabra'];
  const FXCAT = { corte: 'slash iai cross arc stance spear charge rush spin fang claw claws shadowstep dragonslash petals skysword dragonfly boarwarrior newmoon nekomata stonepaw bite leap', golpe: 'push stomp grab quake wall staff bash mountain giantstomp starhug earthspikes giantboar lionquake goldlion liondance', dist: 'windblade feather gust kunai pin fan ball tornado crows skydive cats', magia: 'foxfire bluefire lanterns tails kyubi foxwedding foxmoon torii bolt thunder sparks cloud drums fujin boltspear eternal water wave tide pearl whirlpool river riverking palace tsunami bluedragon firewing sunray plumes phoenix noon eternalfire mane roots cedar storm', palabra: 'words music hush spirits aun lastbreath echo maneki kabuki moondance cherrydance nightlion box' };
  const catOf = (fx) => { for (const c of CAT_ORDER) if ((' ' + FXCAT[c] + ' ').includes(' ' + fx + ' ')) return c; return 'golpe'; };
  // sellos de cada sombra: w = débil, s = duro; nombre verdadero
  const SEAL = {
    hongo: { w: ['magia', 'corte'], s: ['golpe'], nombre: 'Kinoko, el que olía a lluvia' },
    jagu: { w: ['dist', 'palabra'], s: ['corte'], nombre: 'Kōga, guardián de las lianas' },
    brote: { w: ['corte'], s: ['dist'], nombre: 'Mebuki, primer brote' }, lodo: { w: ['golpe', 'magia'], s: ['corte'], nombre: 'Doro, del arrozal' },
    chispa: { w: ['golpe'], s: ['magia'], nombre: 'Hibana' }, roca: { w: ['golpe'], s: ['corte', 'dist'], nombre: 'Ishimaru' },
    zumbi: { w: ['dist'], s: ['golpe'], nombre: 'Bunbun' }
  };
  // nivel de los malos por capítulo (la historia sube ~3 niveles por capítulo; jefes +3)
  const FOE_LV = (ch, boss) => Math.round(2 + ch * 3.1 + (boss ? 3 : 0));
  // nivel de los malos por zona del mapa, en el orden de la historia (capítulo en que se llega): las primeras zonas son suaves
  const ZONE_CH = { llanura: 0, hoshimura: 0, bosque: 1, rio: 2, bambu: 3, inari: 4, gion: 4, kurama: 5, asakusa: 6, zojoji: 7, ryugu: 8, aokigahara: 9, fuji: 11 };
  const ZONE_LV = (place) => (place in ZONE_CH ? FOE_LV(ZONE_CH[place]) : null);
  const BOSS_XP = 5; // un jefe da tanta experiencia como 5 malos de su nivel
  window.KRPGB = { need, xpFoe, xpMult, lvOf, GROW, stats, POW_LV, maestria, potencia, aporteKizuna, CATS, CAT_ORDER, catOf, SEAL, FOE_LV, ZONE_CH, ZONE_LV, BOSS_XP };
})();
