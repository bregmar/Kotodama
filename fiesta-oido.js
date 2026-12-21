// Resonancias sintetizadas para Fiesta. La animación manda el instante del apoyo.
// Sin archivos, bucles ni temporizadores. Las fuentes breves comparten una muestra.
(() => {
const G = K.games = K.games || {}, muestras = new WeakMap(), espera = new WeakMap();
const mapas = {
  sensoji:   ['piedra', 698, .75], chureito: ['madera', 784, 1.5],
  katsuoji:  ['piedra', 523, 1.2], kinkakuji: ['grava', 660, 1.5],
  ginkakuji: ['piedra', 880, .75], yasaka: ['piedra', 392, 1.5],
  nara:      ['hierba', 740, 1.33], shibuya: ['piedra', 587, 1.25],
  kasuga:    ['grava', 440, 1.5], zojoji: ['nieve', 988, .75]
};
// Duración, frecuencia del cuerpo, caída de tono, brillo del roce y mezcla.
const materiales = {
  madera: [.14, 254, .12, .28, .17], piedra: [.085, 182, .37, .54, .33],
  grava: [.14, 128, .3, .67, .84], hierba: [.105, 97, .35, .29, .78],
  nieve: [.16, 113, .26, .19, .85], agua: [.165, 335, -.65, .48, .56],
  aire: [.16, 385, -.28, .065, .75]
};
function muestra(a, tipo) {
  let banco = muestras.get(a);
  if (!banco) muestras.set(a, banco = new Map());
  if (banco.has(tipo)) return banco.get(tipo);
  const [d, hz, caida, corte, mezcla] = materiales[tipo];
  const b = a.createBuffer(1, Math.ceil(a.sampleRate * d), a.sampleRate), y = b.getChannelData(0);
  let semilla = 471, ruido = 0;
  for (let i = 0; i < y.length; i++) {
    const t = i / a.sampleRate, u = t / d;
    semilla = Math.imul(semilla, 16807) >>> 0;
    ruido += (semilla / 2147483648 - 1 - ruido) * corte;
    const fase = t * 2 * Math.PI * hz * (1 - caida * u / 2);
    const caja = Math.sin(fase) + (tipo === 'madera' ? .31 * Math.sin(fase * 2.64) : 0);
    const roce = tipo === 'grava' ? .65 + .35 * Math.cos(146 * t) : 1;
    const ataque = Math.min(1, t / (tipo === 'aire' ? .048 : .003));
    y[i] = ataque * (1 - u) ** 3 * (caja * (1 - mezcla) + ruido * roce * 2 * mezcla);
  }
  banco.set(tipo, b);
  return b;
}
function apoyo(tipo, volumen, alterno) {
  const a = G.FZK.ac();
  if (!a || document.hidden) return;
  const voz = a.createBufferSource(), nivel = a.createGain();
  voz.buffer = muestra(a, tipo);
  voz.playbackRate.value = alterno ? .958 : 1.034;
  nivel.gain.value = volumen;
  voz.connect(nivel).connect(G.FZK.fxOut(a)); voz.start();
}
let anterior, suelo, izquierdo;
function paso(M, corre) {
  if (!M) return false;
  if (anterior !== M) {
    anterior = M;
    const m = G.FZ_MINI || {}, d = G.FZ_DUEL || {};
    suelo = [m.yukigassen, m.yukidaruma].includes(M) ? 'nieve' :
      [m.nubes, m.toriicielo].includes(M) ? 'aire' :
      [m.temizu, m.onsen].includes(M) ? 'agua' :
      [m.sumo, m.bola, d.cuerda].includes(M) ? 'grava' :
      [m.arbol, m.tako, m.gomi, m.caballitos].includes(M) ? 'hierba' :
      [m.zabuton, m.taru, d.kendo, d.tronco].includes(M) ? 'madera' : 'piedra';
  }
  apoyo(suelo, corre ? .052 : .038, izquierdo = !izquierdo);
  return true;
}
function casilla(S, i, at, n, ultima, musica) {
  if (document.hidden || !K.sfx?.on || G.FZ_CURM) return;
  const perfil = mapas[G.FZ_BOARDS[S.bi]?.id];
  if (!perfil) return;
  const [base, f, intervalo] = perfil, nodo = S.nodes[at], pj = S.pl[i].obj?.userData;
  // En vuelo se oye aire. Solo al posarse suena el suelo.
  const tipo = pj?.ride || pj?.flyer ? 'aire' :
    (nodo.sea && !S.tideLow) ? 'agua' : nodo.br === 'stones' ? 'piedra' : nodo.br ? 'madera' : base;
  apoyo(tipo, ultima ? .056 : .037, n % 2);
  if (!musica || K.MUS?.on === false) return;
  const ahora = performance.now(), final = S.rounds - S.round < 3;
  if (!ultima || ahora < (espera.get(S) || 0)) return;
  espera.set(S, ahora + (final ? 5500 : 9500));
  // Una respuesta al cascabel de la última casilla. Más corta y con tambor en la recta final.
  const tono = G.FZK.tone;
  tono(f, .065, .42, 'sine', .024);
  tono(f * intervalo, final ? .16 : .255, .49, 'sine', .018);
  if (final) tono(142, .16, .18, 'sine', .044, 70);
}
G.FZ_OIDO = { paso, casilla };
})();
