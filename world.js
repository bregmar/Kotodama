// Kotodama: viaje por el mundo. Cada nivel es una región; cada unidad, un país con paisaje, dato cultural y saludo.
(function () {
const W = [
  { region: 'Asia Oriental', sky: ['#ffd6e0', '#ffeec9'], hills: ['#f7b6c8', '#e98aa8', '#c86488'], sun: '#ff7a6e', countries: [
    { n: 'Japón', f: '🇯🇵', hi: 'こんにちは', hl: 'ja-JP', lm: 'torii', fact: 'En Japón se quitan los zapatos al entrar a una casa, y en primavera las familias hacen picnic bajo los cerezos (hanami).' },
    { n: 'Corea del Sur', f: '🇰🇷', hi: '안녕하세요', hl: 'ko-KR', lm: 'pagoda', fact: 'El alfabeto coreano, hangul, lo creó el rey Sejong en el siglo XV para que todas las personas pudieran aprender a leer.' },
    { n: 'China', f: '🇨🇳', hi: '你好', hl: 'zh-CN', lm: 'wall', fact: 'Sumando todos sus tramos, la Gran Muralla China mide más de 20,000 kilómetros.' },
    { n: 'Mongolia', f: '🇲🇳', hi: 'Сайн байна уу', hl: '', lm: 'ger', fact: 'Muchas familias nómadas de Mongolia viven en tiendas redondas llamadas ger, que pueden armar y mover con sus animales.' },
    { n: 'Vietnam', f: '🇻🇳', hi: 'Xin chào', hl: 'vi-VN', lm: 'islands', fact: 'La bahía de Ha Long tiene cerca de 2,000 islas e islotes de piedra caliza que salen del mar.' },
    { n: 'Tailandia', f: '🇹🇭', hi: 'สวัสดี', hl: 'th-TH', lm: 'stupa', fact: 'El elefante es el animal nacional de Tailandia, y al saludar se juntan las manos como para rezar: el wai.' },
    { n: 'Filipinas', f: '🇵🇭', hi: 'Kumusta', hl: '', lm: 'islands', fact: 'Filipinas está formada por más de 7,000 islas.' } ] },
  { region: 'América', sky: ['#c9f1ff', '#fff5c4'], hills: ['#9fe0a8', '#5fbf6b', '#3e9a4a'], sun: '#ffb42e', countries: [
    { n: 'México', f: '🇲🇽', hi: '¡Hola!', hl: 'es-MX', lm: 'steppyr', fact: 'En el México antiguo el chocolate se tomaba como bebida, ¡y el maíz se domesticó allí hace miles de años!' },
    { n: 'Perú', f: '🇵🇪', hi: 'Allin p’unchay', hl: '', lm: 'machu', fact: 'Machu Picchu fue construida por los incas en lo alto de los Andes. En Perú también se habla quechua.' },
    { n: 'Brasil', f: '🇧🇷', hi: 'Olá', hl: 'pt-BR', lm: 'statue', fact: 'En Brasil se habla portugués, y allí está la mayor parte de la selva amazónica, la selva tropical más grande del mundo.' },
    { n: 'Argentina', f: '🇦🇷', hi: '¡Hola, che!', hl: 'es-AR', lm: 'mountain', fact: 'El tango nació a orillas del Río de la Plata, y en la Patagonia hay glaciares enormes como el Perito Moreno.' },
    { n: 'Estados Unidos', f: '🇺🇸', hi: 'Hello!', hl: 'en-US', lm: 'liberty', fact: 'La Estatua de la Libertad de Nueva York fue un regalo de Francia.' },
    { n: 'Canadá', f: '🇨🇦', hi: 'Hello / Bonjour', hl: 'fr-CA', lm: 'maple', fact: 'Canadá tiene dos idiomas oficiales, inglés y francés, y de sus árboles de maple sale el famoso jarabe.' },
    { n: 'Cuba', f: '🇨🇺', hi: '¡Hola!', hl: 'es-ES', lm: 'palms', fact: 'El son cubano es una de las raíces de la música salsa.' } ] },
  { region: 'Europa', sky: ['#dfe9ff', '#fff0f5'], hills: ['#b9d7a0', '#8fbf74', '#6c9a55'], sun: '#ffc83d', countries: [
    { n: 'Reino Unido', f: '🇬🇧', hi: 'Hello!', hl: 'en-GB', lm: 'bigben', fact: '“Big Ben” no es la torre: es el nombre de la campana gigante de su reloj en Londres.' },
    { n: 'Francia', f: '🇫🇷', hi: 'Bonjour', hl: 'fr-FR', lm: 'eiffel', fact: 'La Torre Eiffel se construyó para una gran exposición en 1889 y se iba a desarmar después.' },
    { n: 'Italia', f: '🇮🇹', hi: 'Ciao', hl: 'it-IT', lm: 'colosseum', fact: 'El Coliseo de Roma tiene casi 2,000 años y allí cabían unas 50,000 personas.' },
    { n: 'España', f: '🇪🇸', hi: '¡Hola!', hl: 'es-ES', lm: 'castle', fact: 'La paella nació en Valencia, y en España se habla español, catalán, gallego y euskera.' },
    { n: 'Alemania', f: '🇩🇪', hi: 'Hallo', hl: 'de-DE', lm: 'castle', fact: 'El castillo de Neuschwanstein inspiró el castillo de la Bella Durmiente de Disney.' },
    { n: 'Grecia', f: '🇬🇷', hi: 'Γειά σου', hl: 'el-GR', lm: 'columns', fact: 'Los Juegos Olímpicos nacieron en la antigua Grecia, en Olimpia.' },
    { n: 'Países Bajos', f: '🇳🇱', hi: 'Hallo', hl: 'nl-NL', lm: 'windmill', fact: 'Una buena parte de los Países Bajos está por debajo del nivel del mar; molinos y diques ayudan a sacar el agua.' } ] },
  { region: 'África y Medio Oriente', sky: ['#ffe2b8', '#fff6dc'], hills: ['#f2c27b', '#e0a050', '#b97a35'], sun: '#ff8a3d', countries: [
    { n: 'Egipto', f: '🇪🇬', hi: 'مرحبا', hl: 'ar-EG', lm: 'pyramids', fact: 'Las pirámides de Guiza tienen más de 4,500 años.' },
    { n: 'Marruecos', f: '🇲🇦', hi: 'Salam', hl: 'ar-SA', lm: 'arch', fact: 'El cuscús es un plato tradicional de Marruecos, y al sur del país empieza el desierto del Sahara.' },
    { n: 'Kenia', f: '🇰🇪', hi: 'Jambo', hl: '', lm: 'acacia', fact: 'Cada año más de un millón de ñus viajan entre Tanzania y Kenia en la gran migración.' },
    { n: 'Tanzania', f: '🇹🇿', hi: 'Jambo', hl: '', lm: 'kili', fact: 'El Kilimanjaro, en Tanzania, es la montaña más alta de África.' },
    { n: 'Sudáfrica', f: '🇿🇦', hi: 'Sawubona', hl: '', lm: 'mesa', fact: 'Sudáfrica tiene 12 idiomas oficiales, ¡incluida la lengua de señas!' },
    { n: 'Turquía', f: '🇹🇷', hi: 'Merhaba', hl: 'tr-TR', lm: 'mosque', fact: 'La ciudad de Estambul está en dos continentes a la vez: Europa y Asia.' },
    { n: 'Jordania', f: '🇯🇴', hi: 'مرحبا', hl: 'ar-SA', lm: 'petra', fact: 'Petra es una ciudad antigua tallada directamente en roca de color rosado.' } ] },
  { region: 'Oceanía', sky: ['#b8f0ff', '#e6fff7'], hills: ['#7fdcc6', '#3fbfa6', '#2a8f7c'], sun: '#ffc83d', countries: [
    { n: 'Australia', f: '🇦🇺', hi: 'G’day!', hl: 'en-AU', lm: 'opera', fact: 'El canguro es símbolo de Australia y carga a su bebé en una bolsa.' },
    { n: 'Nueva Zelanda', f: '🇳🇿', hi: 'Kia ora', hl: 'en-NZ', lm: 'mountain', fact: 'El kiwi es un ave de Nueva Zelanda que no puede volar. El maorí es uno de sus idiomas oficiales.' },
    { n: 'Fiyi', f: '🇫🇯', hi: 'Bula!', hl: '', lm: 'palms', fact: 'Fiyi tiene más de 300 islas y se saluda con un alegre “¡Bula!”.' },
    { n: 'Indonesia', f: '🇮🇩', hi: 'Halo', hl: 'id-ID', lm: 'stupa', fact: 'Indonesia tiene más de 17,000 islas, y en ellas viven los dragones de Komodo.' },
    { n: 'Papúa Nueva Guinea', f: '🇵🇬', hi: 'Gude', hl: '', lm: 'islands', fact: 'En Papúa Nueva Guinea se hablan más de 800 idiomas distintos.' } ] },
  { region: 'Asia del Sur y el Himalaya', sky: ['#ffe0f0', '#fff3d6'], hills: ['#f4b9d6', '#d98bb6', '#a35d8a'], sun: '#ff7a3d', countries: [
    { n: 'India', f: '🇮🇳', hi: 'नमस्ते', hl: 'hi-IN', lm: 'taj', fact: 'El Taj Mahal está hecho de mármol blanco que cambia de color con la luz del día.' },
    { n: 'Nepal', f: '🇳🇵', hi: 'नमस्ते', hl: 'hi-IN', lm: 'everest', fact: 'El Everest, la montaña más alta del mundo, está entre Nepal y China. ¡La bandera de Nepal no es rectangular!' },
    { n: 'Sri Lanka', f: '🇱🇰', hi: 'Ayubowan', hl: '', lm: 'tea', fact: 'Sri Lanka es uno de los mayores productores de té del mundo.' } ] },
  { region: 'La cima del mundo', sky: ['#1d2b5c', '#5b4b9a'], hills: ['#c9d6ff', '#9fb0e8', '#6f7fc4'], sun: '#fff3c4', night: 1, countries: [
    { n: 'Islandia', f: '🇮🇸', hi: 'Halló', hl: 'is-IS', lm: 'aurora', fact: 'Islandia tiene volcanes, géiseres y auroras boreales que bailan en el cielo de invierno.' },
    { n: 'Noruega', f: '🇳🇴', hi: 'Hei', hl: 'nb-NO', lm: 'fjord', fact: 'En el norte de Noruega, en pleno verano, el sol no se oculta: es el “sol de medianoche”.' } ] }
];

// siluetas de monumentos (viewBox 0 0 200 120, base en y=120)
const LM = {
  torii: '<path d="M30 30q70-14 140 0v9q-70-12-140 0z"/><rect x="40" y="46" width="120" height="7" rx="2"/><rect x="52" y="36" width="9" height="84"/><rect x="139" y="36" width="9" height="84"/><rect x="96" y="46" width="8" height="14"/><circle cx="160" cy="40" r="0"/><path d="M150 120l25-50 25 50z" opacity=".35"/>',
  pagoda: '<path d="M100 8l6 10h-12z"/>' + [0, 1, 2, 3].map(i => `<path d="M${60 - i * 6} ${30 + i * 22}h${80 + i * 12}l-10 8h-${60 + i * 12}z"/><rect x="${75 - i * 3}" y="${38 + i * 22}" width="${50 + i * 6}" height="14"/>`).join('') + '<rect x="70" y="104" width="60" height="16"/>',
  wall: '<path d="M0 90l30-20 40 10 40-25 50 15 40-20v90H0z"/><path d="M0 84' + Array.from({ length: 20 }, (_, i) => `h5v-5h5v5`).join('') + '" fill="none"/><rect x="62" y="48" width="18" height="34"/><rect x="140" y="52" width="18" height="34"/>',
  ger: '<path d="M40 120V88q60-36 120 0v32z"/><path d="M34 90q66-48 132 0" stroke-width="6" fill="none" stroke="currentColor"/><rect x="88" y="96" width="24" height="24" rx="3" fill="#fff" opacity=".5"/>',
  islands: '<path d="M10 120q20-60 40-20q10-40 25 0z"/><path d="M80 120q15-80 35-10q12-30 20 10z"/><path d="M140 120q20-50 40-10q8-20 15 10z"/>',
  stupa: '<path d="M100 6l4 26h-8z"/><path d="M70 70q30-60 60 0z"/><rect x="60" y="70" width="80" height="12"/><rect x="50" y="82" width="100" height="38"/><rect x="20" y="96" width="20" height="24"/><rect x="160" y="96" width="20" height="24"/>',
  steppyr: [0, 1, 2, 3, 4].map(i => `<rect x="${40 + i * 12}" y="${100 - i * 16}" width="${120 - i * 24}" height="${20}"/>`).join('') + '<rect x="90" y="14" width="20" height="10"/><rect x="95" y="24" width="10" height="96" opacity=".3"/>',
  machu: '<path d="M60 120L110 20l30 40 20-20 40 80z"/>' + [0, 1, 2, 3].map(i => `<rect x="${10 + i * 8}" y="${100 - i * 8}" width="${70 - i * 6}" height="5"/>`).join(''),
  statue: '<path d="M0 120q60-70 100-60t100 60z"/><rect x="96" y="24" width="8" height="40"/><rect x="70" y="30" width="60" height="7" rx="3"/><circle cx="100" cy="20" r="6"/>',
  mountain: '<path d="M0 120L60 40l25 30 35-50 80 100z"/><path d="M110 28l10-8 12 18-10-4-6 6z" fill="#fff"/>',
  liberty: '<path d="M70 120l8-40h44l8 40z"/><path d="M88 80l4-40h16l4 40z"/><circle cx="100" cy="34" r="7"/><path d="M92 28l-4-8 6 4 2-8 4 8 4-8 2 8 6-4-4 8z"/><rect x="108" y="10" width="4" height="26"/><path d="M110 4q4 4 0 8q-4-4 0-8z"/>',
  maple: '<rect x="96" y="70" width="8" height="50"/><path d="M100 10l8 18 14-6-4 16 16 2-14 12 6 10-18-4-8 14-8-14-18 4 6-10-14-12 16-2-4-16 14 6z"/>',
  palms: '<path d="M60 120q-6-40 4-70" stroke="currentColor" stroke-width="6" fill="none"/><path d="M64 50q-30-6-40 8q20-12 40-6q-14-24-6-30q6 20 8 28q14-20 30-18q-20 8-24 20q24 0 30 16q-20-10-34-12z"/><path d="M140 120q4-30-6-56" stroke="currentColor" stroke-width="6" fill="none"/><path d="M134 64q24-8 34 4q-18-8-32 0q8-18 2-26q-8 14-8 22q-12-16-26-12q18 4 22 16q-20 2-26 14q18-8 32-12z"/>',
  bigben: '<rect x="85" y="30" width="30" height="90"/><path d="M85 30l15-26 15 26z"/><circle cx="100" cy="46" r="9" fill="#fff" opacity=".6"/><rect x="40" y="80" width="40" height="40"/><rect x="120" y="80" width="50" height="40"/>',
  eiffel: '<path d="M100 4l4 20h-8z"/><path d="M94 24h12l10 46h-32z"/><path d="M84 70h32l24 50h-18q-6-24-22-24t-22 24H60z"/><rect x="80" y="68" width="40" height="5"/><rect x="74" y="92" width="52" height="5"/>',
  colosseum: '<path d="M20 120V60q80-30 160 0v60z"/>' + [0, 1, 2].map(r => Array.from({ length: 8 }, (_, i) => `<rect x="${32 + i * 18}" y="${66 + r * 18}" width="9" height="12" rx="4" fill="#fff" opacity=".35"/>`).join('')).join(''),
  castle: '<rect x="50" y="60" width="100" height="60"/><rect x="40" y="40" width="22" height="80"/><rect x="138" y="40" width="22" height="80"/><path d="M38 40l13-24 13 24zM136 40l13-24 13 24z"/><rect x="88" y="30" width="24" height="40"/><path d="M86 30l14-26 14 26z"/><path d="M90 120v-20q10-12 20 0v20z" fill="#fff" opacity=".4"/>',
  columns: '<path d="M30 40l70-26 70 26z"/><rect x="30" y="40" width="140" height="8"/>' + [0, 1, 2, 3, 4, 5].map(i => `<rect x="${38 + i * 24}" y="50" width="12" height="62"/>`).join('') + '<rect x="24" y="112" width="152" height="8"/>',
  windmill: '<path d="M80 120l8-60h24l8 60z"/><path d="M88 60l12-14 12 14z"/><g transform="translate(100 52)"><g class="spin">' + [0, 90, 180, 270].map(a => `<rect x="-4" y="-50" width="8" height="48" rx="2" transform="rotate(${a})"/>`).join('') + '</g></g>',
  pyramids: '<path d="M10 120L70 40l60 80z"/><path d="M90 120l50-60 50 60z"/><path d="M60 120l20-24 20 24z"/>',
  arch: '<path d="M40 120V50q60-50 120 0v70h-30V70q-30-30-60 0v50z"/><rect x="160" y="30" width="18" height="90"/><rect x="157" y="22" width="24" height="10"/>',
  acacia: '<path d="M96 120V70q-30-10-46-6M104 70q30-8 44-2" stroke="currentColor" stroke-width="7" fill="none"/><ellipse cx="100" cy="56" rx="78" ry="16"/><path d="M150 120q4-10 12-10t10 10M30 120q4-8 10-8t8 8"/>',
  kili: '<path d="M0 120q60-80 100-80t100 80z"/><path d="M70 52q30-16 60 0q-10 6-16 0q-6 8-14 2q-8 6-14 0q-8 4-16-2z" fill="#fff"/>',
  mesa: '<path d="M0 120l40-60h120l40 60z"/><path d="M40 60h120" stroke="#fff" stroke-width="3" opacity=".5"/>',
  mosque: '<path d="M50 120V80q50-60 100 0v40z"/><circle cx="100" cy="36" r="3"/><rect x="20" y="30" width="10" height="90"/><path d="M18 30l7-22 7 22z"/><rect x="170" y="30" width="10" height="90"/><path d="M168 30l7-22 7 22z"/>',
  petra: '<path d="M0 0h200v120H0z" opacity=".25"/><rect x="50" y="20" width="100" height="100"/><path d="M60 20l40-14 40 14z" fill="#fff" opacity=".3"/>' + [0, 1, 2, 3].map(i => `<rect x="${60 + i * 24}" y="70" width="8" height="50" fill="#fff" opacity=".35"/>`).join('') + '<rect x="90" y="86" width="20" height="34" fill="#fff" opacity=".5"/>',
  opera: '<rect x="20" y="104" width="160" height="16"/><path d="M40 104q10-56 40-70q-10 40-6 70z"/><path d="M72 104q14-66 50-80q-14 46-10 80z"/><path d="M110 104q14-50 44-60q-12 34-8 60z"/><path d="M142 104q10-30 30-36q-8 20-6 36z"/>',
  taj: '<rect x="40" y="70" width="120" height="50"/><path d="M70 70q30-60 60 0z"/><path d="M100 4v8"/><rect x="99" y="2" width="2" height="12"/>' + [20, 172].map(x => `<rect x="${x}" y="30" width="8" height="90"/><circle cx="${x + 4}" cy="28" r="5"/>`).join('') + '<path d="M90 120v-26q10-14 20 0v26z" fill="#fff" opacity=".4"/>',
  everest: '<path d="M0 120L50 60l20 20 40-70 40 50 50 60z"/><path d="M110 10l14 18-8-2-6 8-6-6-8 4z" fill="#fff"/><path d="M50 60l10 12-6-1-4 5-4-6z" fill="#fff"/>',
  tea: [0, 1, 2, 3, 4].map(i => `<path d="M0 ${120 - i * 18}q50-${10 + i * 4} 100 0t100 0v${i * 18 + 10}H0z" opacity="${.5 + i * .1}"/>`).join(''),
  aurora: '<path d="M0 40q50-30 100 0t100-10" stroke="#7dffc4" stroke-width="10" fill="none" opacity=".7"/><path d="M0 60q50-30 100 0t100-6" stroke="#b28bff" stroke-width="8" fill="none" opacity=".6"/><path d="M0 120l40-40 30 20 40-50 50 40 40-10v40z"/>',
  fjord: '<path d="M0 120V40l40 20 20 60z"/><path d="M200 120V30l-50 30-20 60z"/><path d="M60 120q40-10 70 0" fill="#fff" opacity=".4"/><circle cx="100" cy="40" r="14" fill="#ffd86e"/>'
};
const scene = (w, c, locked, i, k) => {
  const [h1, h2, h3] = w.hills;
  return `<svg class="scn" style="filter:hue-rotate(${((k * 67) % 40) - 20}deg) saturate(1.15)" viewBox="0 0 400 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="sk${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w.sky[0]}"/><stop offset="1" stop-color="${w.sky[1]}"/></linearGradient></defs>
    <rect width="400" height="160" fill="url(#sk${i})"/>
    ${w.night ? Array.from({ length: 24 }, (_, k) => `<circle class="tw" style="animation-delay:${(k % 7) * .4}s" cx="${(k * 53) % 400}" cy="${(k * 29) % 70 + 6}" r="${k % 3 ? 1.2 : 2}" fill="#fff"/>`).join('') : ''}
    <circle class="sun" cx="330" cy="40" r="22" fill="${w.sun}"/>
    <g class="cloud" fill="#fff" opacity=".85"><ellipse cx="60" cy="34" rx="26" ry="9"/><ellipse cx="78" cy="28" rx="16" ry="10"/></g>
    <g class="cloud c2" fill="#fff" opacity=".7"><ellipse cx="220" cy="22" rx="22" ry="7"/><ellipse cx="236" cy="17" rx="12" ry="8"/></g>
    <path d="M0 120q60-40 120-14t140-22 140 10v66H0z" fill="${h1}"/>
    <g transform="translate(110 22) scale(.92)" fill="${h3}" color="${h3}" class="lm">${LM[c.lm] || LM.mountain}</g>
    <path d="M0 140q80-28 170-6t230-12v38H0z" fill="${h2}"/>
    <path d="M0 152q100-14 200 0t200-4v12H0z" fill="${h3}" opacity=".6"/>
  </svg>`;
};
window.WORLD = W;
// tarjeta de país para el camino
window.countryStop = (bandIdx, unitIdxInBand, locked, idx) => {
  const w = W[Math.min(bandIdx, W.length - 1)]; const c = w.countries[unitIdxInBand % w.countries.length];
  const e = (s) => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  return `<div class="stop ${locked ? 'locked' : ''}" data-stop="${bandIdx}:${unitIdxInBand}">${scene(w, c, locked, idx, unitIdxInBand)}
    <div class="stop-info"><span class="flag">${c.f}</span><div><b>${e(c.n)}</b><small>${e(w.region)}</small></div>
    ${locked ? '<span class="pill">Por descubrir</span>' : `<button class="pill hi" data-hi="${e(c.hi)}" data-hl="${e(c.hl)}">“${e(c.hi)}”</button>`}</div>
    ${locked ? '' : `<p class="fact">¿Sabías que…? ${e(c.fact)}</p>`}</div>`;
};
window.worldOf = (b) => W[Math.min(b, W.length - 1)];
})();
