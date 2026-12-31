// Fiesta · trazado de los tableros (pedido de Mario, 2026-12-30: recorridos que se entiendan, más azules y rojas,
// menos tiendas y premios, y desvíos que alejan del templo pero venden algo que no hay en ningún otro lugar).
// Solo cambia el tipo de casilla y los peajes. Las posiciones, los caminos y el relieve son los de siempre.
// Las partidas guardadas antes de este cambio conservan su reparto: S.mec.trazado marca las nuevas.
(() => {
'use strict';
const G = K.games;
const ev = ev => ({ k:'bev', ev });
// solo: el puesto del sendero, siempre en el lado largo de un cruce. tienda: la única tienda, en un tramo casi común.
// Lo que no se nombra queda azul. Salida, templo, cruces y puestos de galletas no se tocan.
const planos = {
  sensoji:  { solo:9, tienda:21, evt:[11,28], bev:[7,30], item:[32], vs:[4], prz:[19], red:[5,14,23,26,29] },
  chureito: { solo:8, tienda:16, evt:[2,31], bev:[6,21], item:[32], vs:[9], prz:[25], flip:[20], rev:[35], red:[4,10,15,24,28,33] },
  katsuoji: { solo:5, tienda:16, evt:[1,22], bev:[10,26,35], item:[30], vs:[12], prz:[20], rev:[19,37], red:[2,9,24,29,33,41], gratis:[39] },
  kinkakuji:{ solo:34, tienda:26, evt:[13,33], bev:[38,44], item:[17], vs:[8], prz:[19], flip:[30], rev:[42], fox:[2,47], red:[4,12,14,18,27,37,40,45,46], gratis:[32,36], peaje:{46:5} },
  ginkakuji:{ solo:39, tienda:30, evt:[15,49], bev:[5,38,46], item:[19], vs:[13], prz:[26], flip:[29], rev:[25], fox:[16,52], red:[1,7,12,18,27,34,42,47,51,54], gratis:[52], peaje:{45:4} },
  yasaka:   { solo:42, tienda:4, evt:[16,43], bev:[12,37], item:[35], vs:[24], prz:[10], flip:[22], rev:[38], fox:[6,32], red:[3,15,18,25,30,33,40,41] },
  nara:     { solo:48, tienda:18, evt:[13,38,52], bev:[6,28,47,59], item:[35,45], vs:[9,37], prz:[25], red:[4,11,17,23,26,31,40,43,55,57,60] },
  shibuya:  { solo:52, tienda:21, evt:[13,29,63], bev:[11,24,50,53,58], item:[9,44], vs:[8,32], prz:[37], red:[4,16,18,26,31,40,43,51,57,62,65] },
  kasuga:   { solo:6, tienda:27, evt:[22,48], bev:[12,30], item:[18,51], vs:[10], prz:[36], red:[4,14,17,25,29,34,38,41,43,46] },
  zojoji:   { solo:52, tienda:28, evt:[2,41], bev:[23,33], item:[7,43], vs:[16], prz:[36], red:[4,11,18,25,30,35,40,47,50,39] }
};
const clases = ['evt','bev','item','vs','prz','flip','rev','fox','red'];
const fijas = ['start','shrine','jct','senbei'];
let anterior = false;
const activo = () => { try { return localStorage.kFzTrazado !== '0'; } catch (_) { return true; } };
function aplicar(S) {
  const plano = planos[G.FZ_BOARDS[S.bi]?.id], N = S.nodes;
  if (!plano || anterior || S.test || !activo()) return false;
  const estrellas = N.map(n => n.ev);
  const poner = (at, k) => {
    const n = N[at];
    if (!n || fijas.includes(n.k)) return;
    n.k = k;
    // Una estrella conserva el suceso que el tablero ya tenía preparado ahí.
    if (k === 'bev') Object.assign(n, ev(estrellas[at] || 'ruleta')); else delete n.ev;
    if (k !== 'bev') delete n.ico;
  };
  N.forEach((_, at) => poner(at, 'blue'));
  for (const k of clases) for (const at of plano[k] || []) poner(at, k);
  poner(plano.tienda, 'shop');
  poner(plano.solo, 'shop');
  N[plano.solo].exclusiva = true;
  for (const at of plano.gratis || []) delete N[at].cost;
  for (const [at, coste] of Object.entries(plano.peaje || {})) N[at].cost = coste;
  (S.mec ||= {}).trazado = 1;
  return true;
}
// Retomar es síncrono hasta montar el tablero: basta con marcarlo durante la llamada.
const retomar = G.FZ_RESUME;
G.FZ_RESUME = (r, rec) => {
  anterior = !r.mec?.trazado;
  try { return retomar(r, rec); } finally { anterior = false; }
};

// ---------- lo que solo vende el puesto del sendero ----------
const FICHAS = 4, AZULES = 3;
G.FZ_ITEMS.maneki = { n:'Gato de la fortuna', e:'招', cost:6, soloTienda:true,
  d:'Tus próximas '+AZULES+' casillas azules dan '+FICHAS+' fichas más. No ocupa lugar en la bolsa.' };
G.FZ_ITEMS.sello.cost = 20;
const catalogo = ['sello','maneki','dado2'], unicos = ['sello','maneki'];
const enPuesto = (S, i) => !!S.nodes[S.pl[i].pos]?.exclusiva;
const seVende = (S, i, k) => {
  if (k === 'maneki' && (S.pl[i].maneki || S.round >= S.rounds)) return false;
  if (!S.nodes.some(n => n.exclusiva)) return k !== 'maneki';
  return enPuesto(S, i) ? catalogo.includes(k) : !unicos.includes(k);
};
const R = G.FZ_REVES, enVenta = R.enVenta, utiles = R.utiles;
R.enVenta = (S, i, k) => seVende(S, i, k) && enVenta(S, i, k);
R.utiles = (S, i, k) => seVende(S, i, k) && utiles(S, i, k);
// El gato acompaña al jugador en vez de entrar en la bolsa.
function recibir(p, k) {
  if (k !== 'maneki') return false;
  p.maneki = AZULES;
  return true;
}
const M = G.FZ_MECA;
if (M?.land) {
  const land = M.land;
  M.land = async (i, A) => {
    await land.call(M, i, A);
    const S = A.S, p = S.pl[i];
    if (!p?.maneki || S.st.dead || !['blue','jct','start'].includes(S.nodes[p.pos].k)) return;
    p.maneki--;
    A.addF(i, FICHAS); A.hud();
    await A.banner('<b>¡Gato de la fortuna!</b><small>+'+FICHAS+' fichas · '+
      (p.maneki ? 'Le quedan '+p.maneki : 'Se despide con una reverencia')+'</small>', 1300, 'gold nb');
  };
}
const gato = '<path d="M20 34 17 10 36 21Q48 17 60 21L79 10 76 34Q84 58 72 74 62 88 48 88T24 74Q12 58 20 34" fill="#fff6e2" stroke="#582235" stroke-width="5" stroke-linejoin="round"/>'+
  '<path d="M22 18 33 24 24 32ZM74 18 63 24 72 32Z" fill="#ff8d8d"/><path d="M27 60Q48 72 69 60L68 68Q48 79 28 68Z" fill="#d5303c"/>'+
  '<path d="M31 41q5-7 10 0M55 41q5-7 10 0" fill="none" stroke="#582235" stroke-width="4" stroke-linecap="round"/>'+
  '<path d="M45 48h6l-3 4Z" fill="#e2525f"/><path d="M48 52q-4 6-8 2M48 52q4 6 8 2" fill="none" stroke="#582235" stroke-width="2.6" stroke-linecap="round"/>'+
  '<path d="M72 58Q90 48 84 28 80 20 74 26 71 40 66 48Z" fill="#fff6e2" stroke="#582235" stroke-width="5" stroke-linejoin="round"/>'+
  '<circle cx="48" cy="75" r="9" fill="#ffc64a" stroke="#752e28" stroke-width="3"/><path d="M48 70v10" stroke="#752e28" stroke-width="3"/>';
const ico = G.FZ_ICO;
G.FZ_ICO = (k, cls = '') => k === 'maneki' ?
  '<svg class="fz-ii '+cls+'" viewBox="0 0 96 96" role="img" aria-label="Gato de la fortuna">'+gato+'</svg>' : ico(k, cls);
const ficha = G.FZ_SENDAS.ficha;
G.FZ_SENDAS.ficha = p => ficha(p) + (p.maneki ?
  '<s class="fz-don" title="Gato de la fortuna · '+p.maneki+'"><svg viewBox="0 0 96 96">'+gato+'</svg></s>' : '');

G.FZ_TRAZADO = { planos, aplicar, recibir, enPuesto };
})();
