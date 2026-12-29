// fiesta-sel.js — «Elige tu personaje» de la Fiesta con acabado de consola (pedido de Mario, 2026-12-18:
// «el dado de elegir al azar no se ve premium 3D ni la plataforma donde se paran los personajes, ni los cuadros de arriba
//  donde están los jugadores, todo cuadrado; mejor los personajes más grandes en 3D, estilo juego de Nintendo. Sorpréndeme»).
// G.FZ_SEL.stage(): escenario 3D del personaje (pedestal de festival en tres pisos con laca, oro y anillo de luz del color
// del jugador, haz de luz, chispas que suben, brillo de fondo y sombra suave), dado de oro 3D del Azar que gira, salta y
// revienta al sortear. G.FZ_SEL.ico(): íconos SVG dibujados (sin emojis). Todo lo creado se libera con dispose().
(function () {
const G = K.games = K.games || {};
const S = G.FZ_SEL = {};
const T = () => window.THREE;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const eOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const eBack = (t) => { t = clamp(t, 0, 1); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

// ---------- íconos (SVG con degradado, contorno y brillo, como KICO) ----------
const OL = '#2b2340';
let gid = 0;
const grad = (a, b) => { const id = 'fzs' + (++gid); return [id, `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`]; };
const ICO = {
  compu: () => { const [g, d] = grad('#e9f4ff', '#8fb0d6'), [g2, d2] = grad('#9ff3ff', '#2fb5d8'); return `<defs>${d}${d2}</defs><path d="M16 3.2v3.6" stroke="${OL}" stroke-width="2.2" stroke-linecap="round"/><circle cx="16" cy="3" r="2.2" fill="#ff5a6e" stroke="${OL}" stroke-width="1.6"/><rect x="5" y="7.5" width="22" height="17" rx="6" fill="url(#${g})" stroke="${OL}" stroke-width="2.2"/><rect x="2.2" y="12.5" width="3.2" height="7" rx="1.6" fill="#ffc94a" stroke="${OL}" stroke-width="1.6"/><rect x="26.6" y="12.5" width="3.2" height="7" rx="1.6" fill="#ffc94a" stroke="${OL}" stroke-width="1.6"/><rect x="8.4" y="11" width="15.2" height="8.6" rx="4.3" fill="#1d1836"/><circle cx="12.6" cy="15.3" r="2" fill="url(#${g2})"/><circle cx="19.4" cy="15.3" r="2" fill="url(#${g2})"/><path d="M13 21.6h6" stroke="${OL}" stroke-width="1.8" stroke-linecap="round"/><path d="M8 9.6c3-1.4 9-1.6 13-.6" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8" fill="none"/><path d="M10 27.5h12l-1.4-3H11.4z" fill="#8fb0d6" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>`; },
  tel: () => { const [g, d] = grad('#5a5a7a', '#1d1836'); return `<defs>${d}</defs><rect x="8" y="2.5" width="16" height="27" rx="4" fill="url(#${g})" stroke="${OL}" stroke-width="2"/><rect x="10.4" y="6" width="11.2" height="18" rx="1.6" fill="#7fd8ff"/><path d="M11 7c3 0 6 .4 10 1.6v3C17 10 14 9.6 11 9.6z" fill="#fff" opacity=".5"/><circle cx="16" cy="26.6" r="1.3" fill="#c8c8e0"/>`; },
  ok: () => { const [g, d] = grad('#9ff59a', '#21a64a'); return `<defs>${d}</defs><circle cx="16" cy="16" r="13" fill="url(#${g})" stroke="${OL}" stroke-width="2.2"/><path d="M9.6 16.4l4.4 4.4 8.4-9" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`; },
  torii: () => { const [g, d] = grad('#ff8a6a', '#c8250c'); return `<defs>${d}</defs><path d="M2.5 6.5c8 1.6 19 1.6 27 0l-1.2 4.2c-8 1-16.6 1-24.6 0z" fill="url(#${g})" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><rect x="6" y="13" width="20" height="3" rx="1" fill="url(#${g})" stroke="${OL}" stroke-width="1.8"/><path d="M8.6 10.6h3.2l.6 18.4H8z M20.2 10.6h3.2l.6 18.4h-4.4z" fill="url(#${g})" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/><rect x="14.4" y="10" width="3.2" height="4" fill="#ffd45a" stroke="${OL}" stroke-width="1.4"/>`; },
  pata: () => { const [g, d] = grad('#ffe7b0', '#e0962a'); return `<defs>${d}</defs><path d="M16 15.5c4.6 0 9 4.6 9 8.6 0 3-2.4 4.4-4.6 4.4-1.8 0-2.8-.9-4.4-.9s-2.6.9-4.4.9C9.4 28.5 7 27.1 7 24.1c0-4 4.4-8.6 9-8.6z" fill="url(#${g})" stroke="${OL}" stroke-width="2"/><ellipse cx="7.2" cy="13.6" rx="2.8" ry="3.6" transform="rotate(-20 7.2 13.6)" fill="url(#${g})" stroke="${OL}" stroke-width="1.8"/><ellipse cx="12.4" cy="7.6" rx="2.9" ry="3.8" transform="rotate(-8 12.4 7.6)" fill="url(#${g})" stroke="${OL}" stroke-width="1.8"/><ellipse cx="19.6" cy="7.6" rx="2.9" ry="3.8" transform="rotate(8 19.6 7.6)" fill="url(#${g})" stroke="${OL}" stroke-width="1.8"/><ellipse cx="24.8" cy="13.6" rx="2.8" ry="3.6" transform="rotate(20 24.8 13.6)" fill="url(#${g})" stroke="${OL}" stroke-width="1.8"/>`; },
  vivo: () => { const [g, d] = grad('#c4f7e2', '#13906a'); return `<defs>${d}</defs><circle cx="16" cy="16" r="13" fill="url(#${g})" stroke="${OL}" stroke-width="2"/><circle cx="16" cy="17.5" r="2.6" fill="#fff"/><path d="M11.4 12.6a6.6 6.6 0 0 0 0 9.8M20.6 12.6a6.6 6.6 0 0 1 0 9.8M8 9.2a11.2 11.2 0 0 0 0 16.6M24 9.2a11.2 11.2 0 0 1 0 16.6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`; },
  voz: () => { const [g, d] = grad('#fff4b8', '#e0962a'); return `<defs>${d}</defs><path d="M4.5 12h5l7-6v20l-7-6h-5z" fill="url(#${g})" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><path d="M20.5 11.5a6 6 0 0 1 0 9M24 8a11 11 0 0 1 0 16" fill="none" stroke="${OL}" stroke-width="2.2" stroke-linecap="round"/>`; },
  rollo: () => { const [g, d] = grad('#fff9ec', '#e8d3a8'), [g2, d2] = grad('#e0a86a', '#8a4a1a'); return `<defs>${d}${d2}</defs><rect x="7" y="5" width="18" height="22" fill="url(#${g})" stroke="${OL}" stroke-width="1.8"/><rect x="4" y="3" width="24" height="4.4" rx="2.2" fill="url(#${g2})" stroke="${OL}" stroke-width="1.8"/><rect x="4" y="24.6" width="24" height="4.4" rx="2.2" fill="url(#${g2})" stroke="${OL}" stroke-width="1.8"/><path d="M11 11.5h10M11 15h10M11 18.5h6.5" stroke="#b5462e" stroke-width="1.6" stroke-linecap="round"/>`; },
  candado: () => { const [g, d] = grad('#fff4b8', '#c8851a'); return `<defs>${d}</defs><path d="M10.6 14.5V10a5.4 5.4 0 0 1 10.8 0v4.5" fill="none" stroke="#cfd5e6" stroke-width="3.2"/><rect x="6.5" y="13.5" width="19" height="15" rx="3.5" fill="url(#${g})" stroke="${OL}" stroke-width="2"/><path d="M14.6 19.4a1.9 1.9 0 1 1 2.8 1.6l.6 3.4h-4l.6-3.4a1.9 1.9 0 0 1 0-1.6z" fill="${OL}"/>`; },
  dado: () => { const [g, d] = grad('#fff7d6', '#f3c24a'); return `<defs>${d}</defs><rect x="4" y="4" width="24" height="24" rx="6.5" fill="url(#${g})" stroke="${OL}" stroke-width="2.2"/><circle cx="10.6" cy="10.6" r="2.4" fill="#c8250c"/><circle cx="16" cy="16" r="2.4" fill="#c8250c"/><circle cx="21.4" cy="21.4" r="2.4" fill="#c8250c"/><path d="M7.4 8.6c1-2.4 3-3.4 6-3.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none"/>`; },
  ficha: () => { const [g, d] = grad('#fff4b8', '#c8851a'); return `<defs>${d}</defs><ellipse cx="16" cy="16" rx="10" ry="13" fill="url(#${g})" stroke="${OL}" stroke-width="2"/><rect x="12.6" y="9" width="6.8" height="14" rx="1.2" fill="none" stroke="#8a4a0a" stroke-width="1.6"/><path d="M9 10c1.4-3 3.6-4.6 6-5" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none"/>`; },
  mando: () => `<path d="M9 9h14c4 0 6.5 4.6 7 10.4.4 4-2.4 5.6-4.4 3.6L22 19H10l-3.6 4c-2 2-4.8.4-4.4-3.6C2.5 13.6 5 9 9 9z" fill="#2b2340"/><path d="M8.4 12.4v5M5.9 14.9h5" stroke="#ffd400" stroke-width="2" stroke-linecap="round"/><circle cx="22.6" cy="13" r="1.5" fill="#ffd400"/><circle cx="25.4" cy="15.8" r="1.5" fill="#ffd400"/>`
};
S.ico = (n, cls = '') => ICO[n] ? `<svg class="fz-sico fz-sico-${n} ${cls}" viewBox="0 0 32 32" aria-hidden="true">${ICO[n]()}</svg>` : '';
// dificultad de la compu: barras en vez de caritas
S.lvl = (n) => `<i class="fz-lvb">${[0, 1, 2].map(k => `<b class="${k <= n ? 'on' : ''}"></b>`).join('')}</i>${['Fácil', 'Normal', 'Difícil'][n] || ''}`;
// dado 3D en CSS para la tarjeta «Azar»
const face = (n) => { const P = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] }[n]; return `<i class="f f${n}">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<b class="${P.includes(k) ? 'p' : ''}${n === 1 ? ' r' : ''}"></b>`).join('')}</i>`; };
// retrato 3D de cabeza y pecho (renderizado de los mismos modelos del juego, fondo transparente)
const BUSTO = new Set('buda fenix geisha grulla hakuryu inoshishi kappa kitsune kodama komaa komaun monje neko raijin ryu samurai tengu zumian'.split(' '));
S.bust = (k) => k === 'tanuki' ? 'img/fiesta/pj-cut/tanuki-luz.webp' : BUSTO.has(k) ? 'img/fiesta/pj-busto/' + k + '.webp' : 'img/fiesta/pj/' + k + '.png';
S.cube = () => `<span class="fz-cube"><span class="fz-cube-in">${[1, 2, 3, 4, 5, 6].map(face).join('')}</span></span>`;

// ---------- texturas ----------
const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new (T().CanvasTexture)(c); if (T().SRGBColorSpace) t.colorSpace = T().SRGBColorSpace; t.anisotropy = 4; return t; };
const radial = (stops) => ctex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
// superficie del pedestal: mármol crema con seigaiha (olas) en relieve y borde dorado
const topTex = () => ctex(512, 512, (g) => {
  const gr = g.createRadialGradient(256, 230, 30, 256, 256, 256); gr.addColorStop(0, '#fffdf8'); gr.addColorStop(.75, '#f7ecdc'); gr.addColorStop(1, '#e8d6bb'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.save(); g.beginPath(); g.arc(256, 256, 236, 0, Math.PI * 2); g.clip();
  g.strokeStyle = 'rgba(190,150,100,.22)'; g.lineWidth = 3;
  for (let y = -20, row = 0; y < 540; y += 22, row++) for (let x = (row % 2) * 22 - 22; x < 540; x += 44) for (let r = 21; r > 4; r -= 7) { g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.stroke(); }
  g.restore();
  // círculo central liso donde se para el personaje
  const c2 = g.createRadialGradient(256, 256, 0, 256, 256, 150); c2.addColorStop(0, '#fffefb'); c2.addColorStop(.85, '#fbf3e6'); c2.addColorStop(1, 'rgba(251,243,230,0)'); g.fillStyle = c2; g.beginPath(); g.arc(256, 256, 150, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#d9a43a'; g.lineWidth = 7; g.beginPath(); g.arc(256, 256, 160, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = 'rgba(217,164,58,.55)'; g.lineWidth = 2.5; g.beginPath(); g.arc(256, 256, 170, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#c8901f'; g.lineWidth = 14; g.beginPath(); g.arc(256, 256, 247, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#ffe9a6'; g.lineWidth = 3; g.beginPath(); g.arc(256, 256, 242, 0, Math.PI * 2); g.stroke();
});
// anillo de luz: trazos que giran (se tiñe con el color del jugador)
const ringTex = () => ctex(512, 64, (g) => {
  g.clearRect(0, 0, 512, 64);
  for (let k = 0; k < 24; k++) { const x = k * 512 / 24; const gr = g.createLinearGradient(x, 0, x + 18, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x, 18, 18, 28); }
  const v = g.createLinearGradient(0, 0, 0, 64); v.addColorStop(0, 'rgba(255,255,255,0)'); v.addColorStop(.5, 'rgba(255,255,255,.55)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 512, 64);
});
// haz de luz: fuerte abajo, se desvanece arriba y en los bordes
const beamTex = () => ctex(128, 256, (g) => { for (let x = 0; x < 128; x++) { const e = Math.sin(x / 127 * Math.PI); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.55, `rgba(255,255,255,${.18 * e})`); gr.addColorStop(1, `rgba(255,255,255,${.85 * e * e})`); g.fillStyle = gr; g.fillRect(x, 0, 1, 256); } });
// laca de los pisos: brillo vertical y filete
const bandTex = () => ctex(512, 64, (g) => { const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.18, '#f0f0f0'); gr.addColorStop(.55, '#bdbdbd'); gr.addColorStop(1, '#7a7a7a'); g.fillStyle = gr; g.fillRect(0, 0, 512, 64);
  g.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 16; k++) { const x = k * 32 + 16; g.beginPath(); g.moveTo(x, 22); g.lineTo(x + 7, 32); g.lineTo(x, 42); g.lineTo(x - 7, 32); g.closePath(); g.fill(); } });
const starTex = () => ctex(64, 64, (g) => { g.translate(32, 32); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, q = k % 2 ? 7 : 30; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); g.beginPath(); g.arc(0, 0, 7, 0, Math.PI * 2); g.fill(); });

// ---------- escenario ----------
// Orla del festival. Los motivos quedan detrás del modelo, sin tocar su malla.
const insignias = {
  kappa: ['agua', 12], hakuryu: ['agua', 16], ryu: ['agua', 10],
  kitsune: ['hoja', 9], kodama: ['hoja', 12], tanuki: ['hoja', 8], inoshishi: ['hoja', 10],
  fenix: ['pluma', 16], tengu: ['pluma', 10], grulla: ['pluma', 12],
  raijin: ['rayo', 8], samurai: ['rayo', 12], zumian: ['rayo', 10],
  komaa: ['rombo', 8], komaun: ['rombo', 12], neko: ['flor', 9],
  geisha: ['flor', 12], yukata: ['flor', 8], buda: ['loto', 16], monje: ['loto', 10],
  shafu: ['rombo', 10], abuelo: ['loto', 12], mono: ['flor', 10]
};
// Miniatura pintada en el propio lienzo de la orla. Se vuelve a dibujar
// sólo al cambiar de figura. El horizonte queda por debajo de la cara.
const fondos = {
  agua: ['#153273','#41afe8','#96f0e4','#23598b'],
  hoja: ['#153664','#26a392','#ddf28e','#166759'],
  pluma: ['#69336f','#f86b5c','#ffe892','#913850'],
  flor: ['#542979','#ea7aa8','#ffdbb2','#873865'],
  rayo: ['#23285e','#725de0','#ffca91','#442c81'],
  loto: ['#433164','#d75e60','#ffe19b','#672454'],
  rombo: ['#2b235d','#5972bf','#fcbd78','#36327e']
};
const paisaje = (g, clase, id) => {
  const [alto, medio, bajo, sombra] = fondos[id === 'tanuki' ? 'loto' : clase];
  const tau = 2 * Math.PI;
  const disco = (x,y,r,color) => {
    g.beginPath(); g.arc(x,y,r,0,tau); g.fillStyle = color; g.fill();
  };
  const cielo = g.createLinearGradient(0,-178,0,124);
  cielo.addColorStop(0,alto); cielo.addColorStop(.53,medio); cielo.addColorStop(1,bajo);
  g.save();
  disco(0,0,239,'#371e4b');
  disco(0,0,234,alto);
  disco(0,0,197,cielo); g.clip();
  // Luna de pan de oro y nubes de tinta.
  const luna = g.createRadialGradient(-108,-90,26,-108,-90,71);
  luna.addColorStop(0,'#ffdc94af'); luna.addColorStop(1,'#ffecae00');
  disco(-108,-90,71,luna); disco(-108,-90,28,'#fff3bd');
  g.lineCap = 'round'; g.strokeStyle = '#fff4c687';
  for (const [x,y,w,h] of [[-166,-74,60,7],[-118,-81,38,6],[-140,-67,90,6],[115,-91,79,8],[90,-82,78,9],[140,-100,58,7]]) {
    g.beginPath(); g.moveTo(x,y); g.lineTo(x+w,y); g.lineWidth = h; g.stroke();
  }
  g.fillStyle = sombra;
  if (clase === 'hoja') {
    // Troncos y siluetas de las copas en dos planos.
    for (const lado of [-1,1]) {
      g.save(); g.scale(lado,1);
      for (const [x,y,r] of [[124,-62,15],[148,-60,27],[173,-37,42],[194,-46,34],[183,-87,26],[144,-85,11]]) {
        disco(x,y+(lado>0?-48:8),r,sombra+'90');
      }
      g.strokeStyle = sombra+'d0'; g.lineWidth = 12;
      g.beginPath(); g.moveTo(169,110); g.quadraticCurveTo(158,24,178,-68); g.stroke();
      g.lineWidth = 5; g.beginPath(); g.moveTo(166,12); g.lineTo(138,-49); g.stroke();
      g.restore();
    }
  } else {
    g.globalAlpha = .7; g.fill(new Path2D('M51 67 Q117 6 133 -34 L149 -34 Q166 7 221 35 L221 82Z'));
    g.globalAlpha = 1; g.fillStyle = '#fffcdd';
    g.fill(new Path2D('M119 -7 L133 -34 L149 -34 L161 -10 L150 -15 L146 -10 L137 -18 L132 -10 L128 -13Z'));
  }
  g.fillStyle = sombra+'ac';
  g.fill(new Path2D('M-205 -1 Q-157 -2 -120 39 Q-77 24 15 78 Q127 36 201 4 L205 200 L-205 200Z'));
  g.fillStyle = sombra;
  g.fill(new Path2D('M-205 54 Q-105 59 -41 134 Q74 96 209 59 L209 207 L-205 207Z'));
  if (clase === 'agua') {
    g.strokeStyle = '#ddfffa88'; g.lineWidth = 2;
    for (let y=72;y<196;y+=31) for (let x=-186+(y%2)*31;x<=186;x+=62) {
      for (const r of [12,19,26,31]) { g.beginPath(); g.arc(x,y,r,Math.PI,tau); g.stroke(); }
    }
  }
  // Luciérnagas y puntos de luz en el cielo. Posiciones fijas entre visitas.
  for (let i=0;i<35;i++) {
    const x=(i*127%383)-191, y=(i*113%273)-151;
    disco(x,y,i%4 ? 1.4 : 2.6,'#fff3b5da');
    if (!(i%4)) disco(x,y,7,'#fff4b526');
  }
  g.restore();
};
const drawCrest = (g, key) => {
  const [kind, n] = insignias[key] || ['rombo', 16];
  g.clearRect(0, 0, 512, 512);
  g.save(); g.translate(256, 256);
  paisaje(g,kind,key);
  g.strokeStyle = '#ffdc91'; g.fillStyle = '#ffeac0';
  g.lineCap = 'round'; g.lineJoin = 'round';
  const arc = (x,y,r,a,b,w) => {
    g.beginPath(); g.arc(x,y,r,a,b); g.lineWidth = w; g.stroke();
  };
  const tau = 2 * Math.PI;
  arc(0,0,199,0,tau,1.6);
  for (let i = 0; i < n; i++) {
    g.rotate(tau / n);
    arc(0,0,236,.021,tau / n - .021,3);
    g.save(); g.translate(0,-218); g.lineWidth = 2.5;
    if (kind === 'agua') {
      for (const r of [7,14,21]) arc(0,7,r,Math.PI,tau,2.5);
    } else if (kind === 'flor') {
      for (let j=0;j<5;j++) {
        g.rotate(tau/5); g.beginPath(); g.ellipse(0,8,3.5,6,0,0,tau); g.fill();
      }
    } else if (kind === 'rayo') {
      g.beginPath(); g.moveTo(-20,3); g.lineTo(4,-11); g.lineTo(2,-2);
      g.lineTo(20,-3); g.lineTo(-4,11); g.lineTo(-2,2); g.closePath(); g.fill();
    } else if (kind === 'rombo') {
      g.rotate(Math.PI/4); g.strokeRect(-8,-8,16,16); g.fillRect(-3,-3,6,6);
    } else {
      const r = kind === 'loto' ? 16 : 22;
      g.beginPath(); g.moveTo(-r,0); g.quadraticCurveTo(0,-20,r,0);
      g.quadraticCurveTo(0,20,-r,0); g.closePath(); g.stroke();
      if (kind === 'pluma') { g.fillRect(-12,-1,24,2); g.fillRect(-6,-5,12,2); }
      if (kind === 'hoja') { g.beginPath(); g.moveTo(-r,0); g.lineTo(6,-3); g.stroke(); }
      if (kind === 'loto') { g.beginPath(); g.arc(0,0,4,0,tau); g.fill(); }
    }
    g.restore();
  }
  g.restore();
};
// En el podio reaparece el paisaje del selector, con la orla propia de
// cada figura. Una sola pintura, sin abrir otra escena ni otro contexto 3D.
S.medalla = key => {
  if (!Object.prototype.hasOwnProperty.call(insignias,key) || localStorage.kFzMedalla==='0') return;
  const medalla = document.createElement('div');
  medalla.className='fzq-medalla';
  medalla.setAttribute('aria-hidden','true');
  const fondo=document.createElement('canvas'), g=fondo.getContext('2d');
  if (!g) return;
  fondo.width=fondo.height=320;
  g.scale(320/512,320/512);
  drawCrest(g,key);
  medalla.appendChild(fondo);
  const foto=new Image();
  foto.alt='';
  foto.onload=()=>{ if (foto.naturalWidth) medalla.classList.add('lista'); };
  foto.onerror=()=>medalla.remove();
  foto.src=key==='tanuki' ? 'img/fiesta/pj-cut/tanuki-luz.webp' : S.bust(key);
  medalla.appendChild(foto);
  return medalla;
};
// Una firma por invitado. El vapor y las llamas comparten cuatro sprites
// de la vitrina, sin texturas ni mallas adheridas a los modelos en caché.
const firmas = (TH, s, keep, estrella) => {
  const fuego = keep(ctex(96, 128, c => {
    const tono = c.createLinearGradient(48, 108, 48, 12);
    tono.addColorStop(0, '#a3fff4');
    tono.addColorStop(.6, '#3beaff');
    tono.addColorStop(1, '#927cff');
    c.shadowBlur = 10; c.shadowColor = '#28ceff';
    c.fillStyle = tono;
    c.fill(new Path2D('M49 114 C15 114 7 81 26 57 Q24 74 35 73 C19 32 64 32 54 11 C81 32 52 55 66 65 Q76 53 73 44 C99 82 78 115 49 114'));
    c.fillStyle = '#fffbe3';
    c.fill(new Path2D('M49 109 C19 108 44 78 47 58 Q61 70 56 85 Q65 82 64 78 Q71 105 49 109'));
  }));
  // Cuatro sprites compartidos. La hoja sigue el gesto de Kodama y el
  // dragón sopla una perla de agua con una estela de pequeñas burbujas.
  const hoja = keep(ctex(96,96,c => {
    const tono = c.createLinearGradient(20,20,78,78);
    tono.addColorStop(0,'#fff99b'); tono.addColorStop(.6,'#aff85e'); tono.addColorStop(1,'#40ae61');
    c.fillStyle=tono; c.fill(new Path2D('M14 77 Q9 19 81 13 Q79 85 14 77Z'));
    c.strokeStyle='#fbffcf'; c.lineWidth=4; c.lineCap='round';
    c.beginPath(); c.moveTo(11,80); c.lineTo(64,30); c.stroke();
  }));
  const perla = keep(ctex(96,96,c => {
    const tono = c.createRadialGradient(40,37,3,48,48,38);
    tono.addColorStop(0,'#ecffff'); tono.addColorStop(.46,'#91ecfff0'); tono.addColorStop(.82,'#4989d7'); tono.addColorStop(1,'#7bfff5');
    c.shadowBlur=10; c.shadowColor='#6bfcff'; c.fillStyle=tono;
    c.beginPath(); c.arc(48,48,37,0,Math.PI*2); c.fill();
    c.shadowBlur=0; c.strokeStyle='#fffadb'; c.lineWidth=3; c.stroke();
    c.beginPath(); c.arc(37,34,9,0,Math.PI*2); c.fillStyle='white'; c.fill();
  }));
  const mapas = {
    kitsune: fuego, hakuryu: perla, ryu: perla, kodama: hoja, tanuki: hoja, samurai: estrella, neko: estrella,
    inoshishi: keep(ctex(96, 96, c => {
      const g = c.createLinearGradient(48, 15, 48, 80);
      g.addColorStop(0,'#fffdf2'); g.addColorStop(1,'rgba(229,246,255,.42)');
      c.fillStyle = g; c.shadowBlur = 5; c.shadowColor = '#fff';
      c.beginPath();
      for (const [x,y,r] of [[32,54,19],[53,36,24],[65,54,17],[50,65,15]]) {
        c.moveTo(x+r,y); c.arc(x,y,r,0,Math.PI*2);
      }
      c.fill();
    }))
  };
  const luces = Array.from({ length: 4 }, () => {
    const p = new TH.Sprite(keep(new TH.SpriteMaterial({ transparent:true, depthWrite:false, toneMapped:false })));
    p.visible = false; s.add(p); return p;
  });
  const centro = new TH.Vector3(), frente = new TH.Vector3(), boca = new TH.Vector3();
  return (cur, t) => {
    for (const p of luces) p.visible = false;
    if (!cur || !(t > 0 && t < 2)) return;
    const u = cur.userData, k = u.pj;
    if (!mapas[k]) return;
    const dragon = k === 'hakuryu';
    const hojas = k === 'kodama' || k === 'tanuki';
    const flotan = hojas || k === 'ryu';
    // La mirada acompaña la trayectoria del detalle. El rig amortigua
    // el ángulo y mantiene el sombrero de Tanuki en su propio soporte.
    if (k === 'kodama' || k === 'ryu') {
      const paso = clamp((t-.10)/1.38,0,1);
      u.gaze = Math.sin(paso*Math.PI) * (.46*paso - .18);
    }
    if (dragon) {
      if (!u.retrato) return;
      u.retrato(centro, frente, boca);
    }
    cur.updateWorldMatrix(true, false);
    for (let i = 0; i < luces.length; ++i) {
      const p = luces[i], m = p.material, lado = i % 2 ? 1 : -1;
      let a, r;
      if (dragon) {
        a = (t - .32 - i*.116) / .77; r = i === 1 ? .25 : .115;
        p.position.copy(boca).addScaledVector(frente,.04 + .29*a);
        p.position.y += .19*a*a + .035*Math.sin(8*a+i);
        m.rotation = -.2*a;
      } else if (flotan) {
        // Se mantiene fuera de la cara, incluso al girar con el mando.
        const grande = k === 'tanuki', radio = grande ? .86 : .65;
        a = (t - .1 - i*.18) / 1.10; r = i < 2 ? .155 : .102;
        p.position.copy(cur.position);
        p.position.x += lado * (radio + .1 * Math.sin(6*a+i));
        p.position.y += .46 + a * 1.27 + .06*Math.sin(4*a+i);
        p.position.z += .18 * Math.cos(5*a+i);
        m.rotation = lado*(1.4*a+.45*Math.sin(8*a));
      } else if (k === 'kitsune') {
        if (i > 2) break;
        a = (t - .12 - i*.14) / 1.34; r = i === 2 ? .2 : .32;
        const arco = a*2.6 + i*2.094;
        p.position.set(.82*Math.cos(arco), .44 + .84*a + .12*Math.sin(2*arco), .68*Math.sin(arco));
        m.rotation = .28*Math.cos(arco*3);
      } else if (k === 'inoshishi') {
        a = (t - .30 - .17*(i>>1)) / .54; r = .245;
        p.position.set(lado*(.065+.47*a), 1.15 - .21*a + .21*a*a, .56+.24*a);
        m.rotation = lado*a*1.2;
      } else if (k === 'samurai') {
        if (i > 1) break;
        a = (t - .32 - .16*i) / .53; r = i ? .15 : .27;
        p.position.set(-.34-.22*a,.66+.12*a,.26);
        m.rotation = a*1.4;
      } else {
        if (i > 1) break;
        a = (t - .33 - .23*i) / .48; r = i ? .12 : .19;
        p.position.set(.40+.13*a, .95+.19*a, .43);
        m.rotation = a*1.8;
      }
      if (!(a > 0 && a < 1)) continue;
      if (!flotan) p.position.applyMatrix4(cur.matrixWorld);
      const f = Math.sin(a*Math.PI);
      p.visible = true;
      p.scale.setScalar(r*f*(k === 'inoshishi' ? .6 + a : 1));
      m.opacity = Math.min(1, f*2) * (k === 'inoshishi' ? .83 : 1);
      m.map = dragon && i === 0 ? estrella : mapas[k];
    }
  };
};

// Aseo de Neko y rascada de Inoshishi. Girar hombro, codo o cadera, nunca
// escalar la pata ni retorcer los dedos. El mezclador puede saltarse
// pistas constantes, así que se restaura la base antes de cada muestra.
S.acento = (TH, g) => {
  const jabali = g.userData.pj === 'inoshishi';
  const parts = (jabali ? ['RightUpLeg'] : ['LeftArm','LeftForeArm']).map(n => g.getObjectByName(n));
  if (parts.some(b => !b)) return;
  const base = parts.map(b => b.quaternion.clone());
  const axis = new TH.Vector3(), q = new TH.Quaternion(), inv = new TH.Quaternion(), rot = new TH.Quaternion();
  let painted = false;
  const undo = () => {
    if (painted) parts.forEach((b,i) => b.quaternion.copy(base[i]));
    painted = false;
  };
  const apply = t => {
    if (!(t > .04 && t < 1.42)) return;
    const u = Math.min(1, (t-.04)/.44, (1.42-t)/.52);
    const f = u*u*(3-2*u), scrub = .105 * Math.sin(14*t);
    g.getWorldQuaternion(rot);
    for (let i=0;i<parts.length;i++) {
      const b = parts[i];
      base[i].copy(b.quaternion);
      b.parent.getWorldQuaternion(inv).invert().multiply(rot);
      if (jabali) {
        // Acerca el casco y lo arrastra hacia atrás sin girar los dedos.
        axis.set(1,0,0).applyQuaternion(inv);
        b.quaternion.premultiply(q.setFromAxisAngle(axis, .26*Math.sin(10*t)*f));
        continue;
      }
      axis.set(0,0,1).applyQuaternion(inv);
      b.quaternion.premultiply(q.setFromAxisAngle(axis, (i ? .56 : .91+scrub)*f));
      axis.set(0,1,0).applyQuaternion(inv);
      b.quaternion.premultiply(q.setFromAxisAngle(axis, (i ? -.12 : -.55)*f));
    }
    painted = true;
  };
  return {apply,undo};
};

// En móvil la historia se puede desplegar sin apartar al personaje de la selección.
S.lectura = (ficha) => {
  if (!ficha.closest('.fz-cs-right')?.querySelector('.fz-teatro')) return;
  ficha.classList.remove('leyendo');
  ficha.scrollTop = 0;
  const boton = document.createElement('button');
  boton.className = 'fz-leer';
  boton.type = 'button';
  const abrir = on => {
    ficha.classList.toggle('leyendo',on);
    boton.textContent = on ? 'Cerrar' : 'Leer';
    boton.setAttribute('aria-label', on ? 'Cerrar historia' : 'Leer historia');
    boton.setAttribute('aria-expanded',String(on));
    ficha.scrollTop = 0;
  };
  abrir(false);
  boton.onclick = () => abrir(!ficha.classList.contains('leyendo'));
  ficha.appendChild(boton);
};

// Un teatro de papel detrás de la figura. Dos lienzos reutilizados por escenario,
// independientes del renderizador y de las texturas de la colección.
const estaciones = {
  // cenit, horizonte, montaña, tinta, río, hojas en sombra, hojas al sol, recorte
  flor: ['#362963','#fb9caa','#945286','#332452','#5a4d99','#972f68','#ff93b7','#ffe4dc'],
  agua: ['#101956','#5ecede','#2869a8','#142f62','#185797','#126487','#54d3c2','#bdfff1'],
  hoja: ['#124451','#b5e688','#3a8c81','#133e51','#1f8484','#27705a','#a5dc54','#fff79c'],
  pluma:['#512165','#ffb64a','#b14456','#461b47','#8f3764','#b33246','#ff8140','#ffe184'],
  rayo: ['#19164c','#b67eed','#594093','#23184f','#463283','#57367e','#bb76f8','#ffe3fd'],
  loto: ['#3a2b65','#ffb673','#98525e','#381e49','#894577','#b83955','#ff8776','#ffecac'],
  rombo:['#142454','#fd9d67','#62457e','#211a48','#433582','#822d66','#f16f83','#ffd994']
};
const teatro = (host, quiet) => {
  const panel = host?.closest('.fz-cs');
  if (!panel || localStorage.kFzTeatro === '0') return null;
  const escena = document.createElement('div');
  escena.className = 'fz-teatro';
  escena.setAttribute('aria-hidden','true');
  const capas = [0,1].map(() => escena.appendChild(document.createElement('canvas')));
  if (!capas.every(c=>c.getContext('2d'))) return null;
  host.prepend(escena);
  panel.classList.add('fz-faroles');

  const pintar = (id, aspecto) => {
    const tipo = id === 'tanuki' ? 'loto' : insignias[id]?.[0] || 'rombo';
    const [cielo, sol, sierra, tinta, agua, sombra, luz, canto] = estaciones[tipo];
    const oceano = tipo === 'agua', bosque = tipo === 'hoja', sakura = tipo === 'flor';
    // Margen lateral para el paralaje. Coordenadas de diseño de 360 de alto.
    const w = Math.round(360 * aspecto * 1.08), centro = w/2, orilla = 217;
    const px = Math.min(1.75, 1260/w);
    let seed = 47;
    for (const char of id) seed = (seed*31 + char.charCodeAt(0))>>>0;
    const azar = () => (seed = Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
    let g;
    const capa = n => {
      const cv = capas[n];
      if (cv.width !== Math.ceil(w*px)) cv.width = Math.ceil(w*px);
      if (cv.height !== Math.ceil(360*px)) cv.height = Math.ceil(360*px);
      g = cv.getContext('2d');
      g.setTransform(1,0,0,1,0,0);
      g.clearRect(0,0,cv.width,cv.height);
      g.lineCap='round';
      g.scale(cv.width/w,cv.height/360);
    };
    const rect = (x,y,a,b,c) => { g.fillStyle=c;g.fillRect(x,y,a,b); };
    const elipse = (x,y,rx,ry,c,angulo=0) => {
      g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,angulo,0,2*Math.PI);g.fill();
    };
    const trazo = (p,c,grosor=0) => {
      const forma = new Path2D(p);
      if (grosor) { g.lineWidth=grosor;g.strokeStyle=c;g.stroke(forma); }
      else { g.fillStyle=c;g.fill(forma); }
    };
    const degradado = (a,b,...cols) => {
      const gr = g.createLinearGradient(0,a,0,b);
      cols.forEach((c,i)=>gr.addColorStop(i/(cols.length-1),c));
      return gr;
    };
    const halo = (x,y,r,color) => {
      const grad = g.createRadialGradient(x,y,0,x,y,r);
      grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00');
      rect(x-r,y-r,r*2,r*2,grad);
    };
    capa(0);
    rect(0,0,w,360,degradado(0,207,cielo,sierra,sol,'#ffe8a8'));
    const solX = w*.254;
    halo(solX,91,112,'#ffb753c4');
    for(let i=0;i<90;i++) {
      const x=azar()*w,y=azar()*108;
      elipse(x,y,azar()*.95+.3,1,'#fff4bd9c');
      if(i%13===0){rect(x-3,y,6,.7,'#fffeda');rect(x,y-3,.7,6,'#fffeda');}
    }
    elipse(solX,91,32,32,degradado(58,124,'#fffef2','#ffe38c'));
    halo(solX,91,46,'#fffdd9b0');
    // Nubes largas y escalonadas de las estampas japonesas.
    g.lineCap='round';
    for(let i=0;i<19;i++) {
      const x=azar()*w, y=70+azar()*98;
      g.save();g.translate(x,y);g.scale(.5+azar(),.5+azar()*.7);
      trazo('M-52 0H18M-19 -6H46M-11 -12H20','#ffebba44',5.9);
      trazo('M-54 4H0M-22 -3H42','#fffbe499',1.45);g.restore();
    }
    g.save(); g.translate(w*.73,93);
    trazo('M-210 119Q-64 67 -20 0 Q-4 3 20 0 Q75 75 184 119Z',degradado(5,119,sierra,sol));
    trazo('M-80 59Q-41 31 -20 0 Q-4 3 20 0L57 42 37 31 41 42 21 25 26 46 7 23 1 32 -6 19 -36 51 -26 30Z','#fff8e2');
    trazo('M-21 1L-4 9 9 7 1 22 16 16 26 28 21 12 47 36 20 0Q-2 3 -21 1','#ffd39c');
    g.restore();
    // Dos cordilleras, cada una con contornos y densidad de niebla propios.
    for(let i=0;i<2;i++) {
      g.beginPath();g.moveTo(-1,orilla);
      for(let x=-1;x<=w+10;x+=9)g.lineTo(x,172+i*21+13*Math.sin(.018*x+2*i)+8*Math.cos(.044*x)+azar()*5);
      g.lineTo(w+10,orilla);g.fillStyle=i?degradado(158,219,sierra,sierra+'59'):sierra+'74';g.fill();
    }
    // Santuario al pie del monte. El sol y la arquitectura flanquean el rostro.
    g.save();
    // Dejar libre la curva de los bigotes en la entrada de Hakuryū.
    const largo = id === 'hakuryu';
    g.translate(w*(largo ? .88 : .807),orilla);
    if (largo) g.scale(.67,.65);
    if (oceano || bosque) {
      rect(-31,-91,9,93,tinta);rect(22,-91,9,93,tinta);
      rect(-42,-72,84,6,tinta);rect(-4,-84,8,20,tinta);
      trazo('M-54 -98 Q0 -86 54 -98L49 -87 Q0 -78 -49 -87Z',tinta);
      trazo('M-54 -98 Q0 -86 54 -98','#ffdc97',2);
      for(const x of [-29,23])rect(x,-84,2,82,'#f58853');
      trazo('M-24 -59 Q0 -48 24 -59','#ffcc73',1.8);
      for(const x of [-16,-6,6,16])rect(x,-54,2,6,'#fff4b8');
    } else {
      const niveles=tipo==='rayo'||tipo==='rombo'?5:3;
      for(let n=0;n<niveles;n++) {
        const a=39-n*4;
        rect(-a*.58,-19,1.16*a,20,tinta);
        rect(-a*.57,-12,a*1.14,5,'#ffb663');
        for(let x=-a*.5;x<a*.53;x+=5)rect(x,-12,2,6,tinta);
        trazo(`M-${a} -21Q-20 -19 0 -34Q20 -19 ${a} -21L${a-6} -15H-${a-6}Z`,tinta);
        trazo('M-'+a+' -21Q-20 -19 0 -34Q20 -19 '+a+' -21','#ffcb7d',1.5);
        g.translate(0,-21);
      }
      rect(-1.5,-36,3,32,tinta);
      for(let y=-15;y>=-34;y-=4)elipse(0,y,3,1.2,tinta);
      elipse(0,-36,2,2,'#fff1a5');
    }
    g.restore();
    // Barrio de faroles y su reflejo. Agua graduada hasta el primer plano.
    rect(0,orilla,w,360-orilla,degradado(orilla,341,sol,agua,tinta));
    for(let i=0;i<68;i++) {
      const x=azar()*w,h=3+azar()*12;
      rect(x-7,orilla-h,14,h,tinta);
      g.fillStyle=tinta;g.beginPath();g.moveTo(x-11,orilla-h+1);g.lineTo(x,orilla-h-6);g.lineTo(x+11,orilla-h+1);g.fill();
      rect(x-4,orilla-h+2,3,3,'#ffc569');rect(x,orilla-h+2,2,3,'#ffe895');
      rect(x-2,orilla,3,5+azar()*16,'#ffe87d77');
    }
    for(let n=0;n<155;n++) {
      const y=azar()*106,x=azar()*w;
      rect(x,orilla+y,3+azar()*25,1+azar()*1.3,Math.abs(x-solX)<18+y*.21?'#fff8ccee':'#fff2db42');
    }
    for(let n=0;n<23;n++)rect(solX-25+azar()*32,orilla+4*n,7+azar()*24,1.9,'#fff2b2ab');
    halo(centro,147,148,'#fffad184');
    // Ramas laterales en el plano más cercano y flores con luz en el borde.
    capa(1);
    for(const lado of [1,-1]){
      g.save();g.translate(lado>0?0:w,0);g.scale(lado,1);
      const rama=Math.min(205,w*.31);
      g.save();g.scale(rama/200,1);
      trazo('M-8 114Q55 31 115 34Q165 36 196 -9L143 -4Q118 21 81 21L-8 63Z',tinta);
      trazo('M31 74Q104 12 162 64M58 53Q117 24 133 91',tinta,3);
      trazo('M144 48L155 41M123 62L138 65M126 66L118 74',tinta,1.6);
      g.restore();
      const flor = (x,y,r) => {
        g.save();g.translate(x,y);g.rotate(azar()*Math.PI);
        for(let k=0;k<5;k++){
          g.rotate(2*Math.PI/5);
          elipse(0,-r*.56,r*.34,r*.56,luz);
          elipse(0,-r*.74,r*.29,r*.31,canto+'c7');
        }
        elipse(0,0,r*.28,r*.28,'#ffe49a');g.restore();
      };
      for (let i=0;i<54;i++){
        const x=azar()*rama,y=azar()*52+20-52*x/rama, r=5+azar()*14;
        elipse(x,y,r*1.4,r,sombra,-.35);
        elipse(x+3,y+4,r,r*.72,luz+'88',-.26);
      }
      for (let i=0;i<42;i++){
        const x=azar()*rama,y=azar()*56+22-48*x/rama;
        if (sakura || tipo==='loto') flor(x,y,3+azar()*5);
        else { elipse(x,y,3,5+azar()*6,luz,azar()*3);elipse(x+2,y+1,2,5,canto+'99',.9); }
      }
      for(const [x,y] of [[162,64],[155,41],[133,91],[138,65],[118,74]]) {
        if(sakura || tipo==='loto') flor(x*rama/200,y,4.8);
        else elipse(x*rama/200,y,3.7,7.5,luz,-.75);
      }
      // Chōchin de papel acanalado, extremos de laca y borla de seda.
      const linterna=(x,y,tam)=>{
        g.save();g.translate(x,y);g.scale(tam,tam);
        rect(-1,-130,2,117,tinta);halo(0,0,59,'#ff9e39cc');
        rect(-1,21,2,15,'#ffce61');rect(-3,34,6,13,'#ff704a');
        elipse(0,0,18,24,degradado(-24,24,'#c23042','#ff8d3a','#fff49d','#ff8936','#bb2245'));
        for(let k=-16;k<=16;k+=5) {
          const a=Math.sqrt(1-k*k/576)*17;
          g.beginPath();g.moveTo(-a,k);g.quadraticCurveTo(0,k+3,a,k);g.strokeStyle='#a8313959';g.lineWidth=1.5;g.stroke();
        }
        for(const n of [-24,20]) {rect(-10,n,20,5,tinta);rect(-9,n+3,18,1.4,'#ffda82');}
        g.restore();
      };
      linterna(w*.081,lado>0?112:98,.95);
      linterna(w*.145,lado>0?76:67,.59);
      for(let n=0;n<58;n++) {
        const x=azar()*w*.34, y=303+Math.sin(x*.037)*14+azar()*61;
        elipse(x,y,28,23,tinta);elipse(x-4,y-12,23,13,sombra+'99');
        if(n%4===0)flor(x,y-22,4+azar()*6);
      }
      g.restore();
    }
    for(let i=0;i<21;i++){
      const x=azar()*w, y=60+azar()*244;
      halo(x,y,10,'#ffcf7b9c');elipse(x,y,1.65,1.65,'#fff9ae');
    }
  };

  let previo, anim, aspecto=0, giro=0, ultimo=0;
  return {
    tick(id, ratio, orientacion, dt) {
      if (previo!==id || Math.abs(aspecto-ratio)>.025) {
        previo=id; aspecto=ratio;
        pintar(id,ratio);
        if (!quiet && escena.animate) {
          anim?.cancel();
          anim=escena.animate([{opacity:.78},{opacity:1}],{duration:300,easing:'ease-out'});
        }
      }
      if(quiet)return;
      giro+=(Math.sin(orientacion)-giro)*(1-Math.exp(-dt*6));
      if(Math.abs(giro-ultimo)<.004)return;
      ultimo=giro;
      capas[0].style.transform='translateX('+(-.95*giro)+'%)';
      capas[1].style.transform='translateX('+(-3.3*giro)+'%)';
    },
    dispose() {
      anim?.cancel();
      panel.classList.remove('fz-faroles');
      escena.remove();
      for(const cv of capas) cv.width=cv.height=1;
    }
  };
};

S.stage = (TH, s, cam, host) => {
  const own = []; const keep = (o) => { own.push(o); return o; };
  const add = (m, p = root) => { p.add(m); return m; };
  const root = new TH.Group(); root.scale.setScalar(.74); s.add(root);
  cam.fov = 30; cam.position.set(0, 1.5, 4.75); cam.lookAt(0, .74, 0); cam.updateProjectionMatrix();
  // luces: llave cálida desde el frente, contraluz del color del jugador a los lados
  const key = new TH.DirectionalLight(0xe8f6ff, 1.08); key.position.set(2.35, 2.55, 4.5); s.add(key);
  const rimL = new TH.PointLight(0xff4d6d, 2.2, 6, 1.2); rimL.position.set(-1.9, 1.6, -1.1); s.add(rimL);
  const rimR = new TH.PointLight(0xff4d6d, 1.6, 6, 1.2); rimR.position.set(1.9, 2.1, -1.2); s.add(rimR);
  const under = new TH.PointLight(0xffddb6, .53, 3, 1.5); under.position.set(0, .35, 1.4); s.add(under);
  const gold = keep(new TH.MeshStandardMaterial({ color: 0xffc94a, metalness: .55, roughness: .28, emissive: 0x7a4a00, emissiveIntensity: .35 }));
  const lacq = keep(new TH.MeshStandardMaterial({ color: 0x2a1446, roughness: .22, metalness: .1, emissive: 0x12061f, emissiveIntensity: .4 }));
  const bt = keep(bandTex()); bt.wrapS = (TH.RepeatWrapping || 1000); bt.repeat.set(3, 1);
  const band = keep(new TH.MeshStandardMaterial({ color: 0xff4d6d, roughness: .3, metalness: .05, map: bt, emissive: 0xff4d6d, emissiveIntensity: .22 }));
  const geo = (g) => keep(g);
  // piso 1 (abajo): laca oscura ancha
  const p1 = add(new TH.Mesh(geo(new TH.CylinderGeometry(1.5, 1.62, .26, 72)), lacq)); p1.position.y = -.43;
  const tr1 = add(new TH.Mesh(geo(new TH.TorusGeometry(1.5, .04, 10, 96)), gold)); tr1.rotation.x = Math.PI / 2; tr1.position.y = -.3;
  // piso 2: banda del color del jugador con rombos
  const p2 = add(new TH.Mesh(geo(new TH.CylinderGeometry(1.3, 1.38, .22, 72, 1, true)), band)); p2.position.y = -.19;
  const p2c = add(new TH.Mesh(geo(new TH.CircleGeometry(1.3, 72)), lacq)); p2c.rotation.x = -Math.PI / 2; p2c.position.y = -.08;
  const tr2 = add(new TH.Mesh(geo(new TH.TorusGeometry(1.3, .035, 10, 96)), gold)); tr2.rotation.x = Math.PI / 2; tr2.position.y = -.08;
  const tr2b = add(new TH.Mesh(geo(new TH.TorusGeometry(1.38, .03, 10, 96)), gold)); tr2b.rotation.x = Math.PI / 2; tr2b.position.y = -.3;
  // piso 3 (arriba): mármol con olas y borde de oro
  const tt = keep(topTex());
  const topM = keep(new TH.MeshStandardMaterial({ map: tt, color: 0xe6d8c6, roughness: .45, metalness: 0 })), sideM = keep(new TH.MeshStandardMaterial({ color: 0xf3e6d0, roughness: .4 }));
  const p3 = add(new TH.Mesh(geo(new TH.CylinderGeometry(1.16, 1.2, .1, 72)), [sideM, topM, sideM])); p3.position.y = -.03;
  const tr3 = add(new TH.Mesh(geo(new TH.TorusGeometry(1.17, .03, 10, 96)), gold)); tr3.rotation.x = Math.PI / 2; tr3.position.y = .02;
  // botones de oro alrededor del piso de abajo (como tachuelas de un tambor taiko)
  const studG = geo(new TH.SphereGeometry(.045, 12, 8));
  // Las 28 tachuelas comparten geometría, material y llamada de dibujo.
  const clavos = add(keep(new TH.InstancedMesh(studG, gold, 28)));
  const matriz = new TH.Matrix4();
  for (let k = 0; k < 28; k++) {
    const a = k * Math.PI / 14;
    clavos.setMatrixAt(k, matriz.makeTranslation(Math.cos(a)*1.56, -.43, Math.sin(a)*1.56));
  }
  const add2 = (m) => { m.renderOrder = 2; return add(m); };
  // anillo de luz que gira sobre el mármol
  const rt = keep(ringTex()); rt.wrapS = (TH.RepeatWrapping || 1000);
  const ringM = keep(new TH.MeshBasicMaterial({ map: rt, color: 0xff4d6d, transparent: true, blending: TH.AdditiveBlending, depthWrite: false, side: TH.DoubleSide }));
  const ring = add2(new TH.Mesh(geo(new TH.RingGeometry(.84, 1.02, 96, 1)), ringM)); ring.rotation.x = -Math.PI / 2; ring.position.y = .03;
  // UV del anillo: la textura corre alrededor
  { const P = ring.geometry.attributes.position, uv = ring.geometry.attributes.uv; for (let k = 0; k < P.count; k++) { const x = P.getX(k), y = P.getY(k), a = Math.atan2(y, x), rr = Math.hypot(x, y); uv.setXY(k, (a / (Math.PI * 2) + 1) % 1 * 3, (rr - .84) / .18); } uv.needsUpdate = true; }
  const glowT = keep(radial([[0, 'rgba(255,255,255,1)'], [.35, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']]));
  const poolM = keep(new TH.MeshBasicMaterial({ map: glowT, color: 0xff4d6d, transparent: true, opacity: .3, blending: TH.AdditiveBlending, depthWrite: false }));
  const pool = add2(new TH.Mesh(geo(new TH.PlaneGeometry(2.4, 2.4)), poolM)); pool.rotation.x = -Math.PI / 2; pool.position.y = .028;
  // sombra suave bajo el personaje
  const shT = keep(radial([[0, 'rgba(40,10,40,.55)'], [.55, 'rgba(40,10,40,.22)'], [1, 'rgba(40,10,40,0)']]));
  const sh = add2(new TH.Mesh(geo(new TH.PlaneGeometry(1.3, 1.3)), keep(new TH.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false })))); sh.rotation.x = -Math.PI / 2; sh.position.y = .033;
  // haz de luz desde arriba
  const bmT = keep(beamTex());
  const beamM = keep(new TH.MeshBasicMaterial({ map: bmT, color: 0xff4d6d, transparent: true, opacity: .42, blending: TH.AdditiveBlending, depthWrite: false, side: TH.DoubleSide }));
  const beam = add(new TH.Mesh(geo(new TH.CylinderGeometry(.62, 1.02, 3.4, 48, 1, true)), beamM)); beam.position.y = 1.72; beam.renderOrder = 3;
  // brillo grande detrás del personaje
  const haloM = keep(new TH.SpriteMaterial({ map: glowT, color: 0xff4d6d, transparent: true, opacity: .5, blending: TH.AdditiveBlending, depthWrite: false }));
  const halo = add(new TH.Sprite(haloM)); halo.position.set(0, 1.05, -1.6); halo.scale.set(4.6, 4.6, 1); halo.renderOrder = -1;
  // Reutilizar la textura al recorrer la lista. Una sola llamada de dibujo.
  const retrato = localStorage.kFzRetrato !== '0';
  const quiet = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fondo = retrato && teatro(host,quiet);
  if (fondo) {
    // Menos luz frontal sobre el pelo, relleno del cielo y recorte cálido de los faroles.
    key.intensity = .77;
    under.intensity = .34;
    rimL.intensity = 1.9; rimR.intensity = 1.5;
  }
  const crestTex = fondo ? null : keep(ctex(512, 512, () => {}));
  const crestMat = keep(new TH.SpriteMaterial({map: crestTex, transparent:true, depthWrite:false, toneMapped:false}));
  const crest = add(new TH.Sprite(crestMat));
  crest.position.set(0,.99,-1.45); crest.renderOrder = -2;
  let lastKey = '', age = 0;
  // chispas que suben
  const stT = keep(starTex()); const N = quiet ? 0 : 28; const sp = [];
  const spM = [0xffffff, 0xffe27a, 0xff4d6d].map(c => keep(new TH.SpriteMaterial({ map: stT, color: c, transparent: true, blending: TH.AdditiveBlending, depthWrite: false })));
  for (let k = 0; k < N; k++) { const m = add(new TH.Sprite(spM[k % 3])); m.userData = { a: Math.random() * Math.PI * 2, r: .25 + Math.random() * .95, y: Math.random() * 3, v: .25 + Math.random() * .45, s: .05 + Math.random() * .08, w: Math.random() * 6 }; m.renderOrder = 4; sp.push(m); }
  // dado de oro del Azar (el dado de pan de oro de Kinkaku-ji)
  let die = null, dieOn = false, dieA = 0, roll = null;
  const mkDie = () => { if (die || !G.FZ_DADOS || !G.FZ_DADOS.make) return die; try { die = G.FZ_DADOS.make(G.FZ_DADOS.theme('kinkakuji')); die.scale.setScalar(.6); die.position.set(0, 1.45, 0); root.add(die); } catch (e) { die = null; } return die; };
  const qT = keep(ctex(128, 128, (g) => { g.font = '900 104px "Baloo 2",system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#4a2400'; g.strokeText('?', 64, 70); const gr = g.createLinearGradient(0, 20, 0, 110); gr.addColorStop(0, '#fff7c2'); gr.addColorStop(1, '#ffb21a'); g.fillStyle = gr; g.fillText('?', 64, 70); }));
  const qs = []; for (let k = 0; k < 3; k++) { const m = new TH.Sprite(keep(new TH.SpriteMaterial({ map: qT, transparent: true, depthWrite: false }))); m.scale.setScalar(.5); m.visible = false; root.add(m); qs.push(m); }
  // estallido (al elegir o al sortear): chispas que salen en círculo + onda en el piso
  const burst = []; const waveM = keep(new TH.MeshBasicMaterial({ map: rt, color: 0xffffff, transparent: true, opacity: 0, blending: TH.AdditiveBlending, depthWrite: false, side: TH.DoubleSide }));
  const wave = add2(new TH.Mesh(ring.geometry, waveM)); wave.rotation.x = -Math.PI / 2; wave.position.y = .04; let waveT = 9;
  const flashM = keep(new TH.SpriteMaterial({ map: glowT, color: 0xffffff, transparent: true, opacity: 0, blending: TH.AdditiveBlending, depthWrite: false }));
  const flash = add(new TH.Sprite(flashM)); flash.position.set(0, 1.45, .2); flash.renderOrder = 6; let flashT = 9;
  let col = new TH.Color(0xff4d6d), tPrev = 0;
  // Los gestos se colocan en coordenadas del mundo, fuera de la escala del pedestal.
  const efectos = new TH.Group();
  s.add(efectos);
  const firma = quiet || localStorage.kFzFirmas === '0' ? null : firmas(TH, efectos, keep, stT);
  const api = {
    firma,
    color: (c) => { col = new TH.Color(c); [band.color, band.emissive, ringM.color, poolM.color, beamM.color, haloM.color, spM[2].color, rimL.color, rimR.color].forEach(x => x.copy(col)); },
    dice: (on) => { dieOn = !!on; if (on) mkDie(); if (die) die.visible = dieOn; qs.forEach(q => q.visible = dieOn); },
    // el dado gira cada vez más rápido, sube, y revienta en luz: luego sale el personaje
    roll: () => new Promise(res => { if (!mkDie()) return res(); die.visible = true; roll = { t0: performance.now(), res }; }),
    burst: () => { if (quiet) return; waveT = 0; flashT = .35; const n = Math.min(20, 36 - burst.length); for (let k = 0; k < n; k++) { const m = add(new TH.Sprite(spM[k % 3])); const a = k / n * Math.PI * 2 + Math.random() * .2; m.userData = { a, v: 1.6 + Math.random() * 1.6, vy: 1 + Math.random() * 2.2, t: 0, s: .09 + Math.random() * .09 }; m.position.set(0, 1.2, 0); m.renderOrder = 5; burst.push(m); } },
    tick: (t, cur) => {
      const dt = Math.min(.05, Math.max(0, t - tPrev)); tPrev = t;
      rt.offset.x = (t * .12) % 1; ringM.opacity = .8 + Math.sin(t * 3) * .2;
      beamM.opacity = .12 + Math.sin(t * 1.7) * .035; haloM.opacity = .14 + Math.sin(t * 1.1) * .04; poolM.opacity = .28 + Math.sin(t * 2.3) * .07;
      for (const m of sp) { const u = m.userData; u.y += u.v * dt; if (u.y > 3.1) { u.y = 0; u.a = Math.random() * Math.PI * 2; u.r = .25 + Math.random() * .95; } const a = u.a + t * .35; m.position.set(Math.cos(a) * u.r * (1 - u.y * .12), u.y, Math.sin(a) * u.r * (1 - u.y * .12)); const f = Math.min(1, u.y * 3) * Math.min(1, (3.1 - u.y) * 1.5); m.scale.setScalar(u.s * (.6 + .4 * Math.sin(t * 5 + u.w)) * f + .001); }
      const key = cur && cur.userData.pj;
      const enPose = !!key && !dieOn;
      if (fondo) {
        const pose = cur?.parent;
        fondo.tick(key || 'azar',cam.aspect,(pose?.rotation.y||0)+(pose?.parent?.rotation.y||0),dt);
      }
      crest.visible = enPose && !fondo;
      if (enPose) {
        if (key !== lastKey) {
          lastKey = key; age = 0;
          if (!fondo) {
            drawCrest(crestTex.image.getContext('2d'), key);
            crestTex.needsUpdate = true;
          } else {
            const tonos = estaciones[insignias[key]?.[0] || 'rombo'];
            rimL.color.set(tonos[7]); rimR.color.set(tonos[6]);
            haloM.color.set(tonos[7]);
          }
        }
        age += dt;
        const enter = quiet ? 1 : eOut(age / .56);
        crestMat.opacity = .94 * enter;
        crestMat.rotation = quiet ? 0 : (enter - 1) * .055;
        crest.scale.setScalar((key === 'hakuryu' ? 3.42 : 3.57) + .19 * enter);
      } else { lastKey = ''; age = 0; }
      // La cámara se acerca sin escalar el modelo. Respetar la apertura
      // del selector durante el salto y dejar aire para sombreros y manos.
      let focal = 30;
      if (enPose && retrato) {
        const vuelo = key === 'hakuryu';
        const amplio = /^(tanuki|grulla|fenix|raijin|zumian)$/.test(key);
        const factor = vuelo ? clamp((cam.aspect-1.22)*.34,0,.18) : amplio ? .079 : .124;
        const entrada = quiet ? 1 : eOut(age / .54);
        const salto = clamp(cur.parent.position.y * 5, 0, 1);
        focal /= 1 + factor * entrada * (1 - .46*salto);
      }
      if (Math.abs(focal-cam.fov) > .001) { cam.fov = focal; cam.updateProjectionMatrix(); }
      // El salto del selector se anima en el padre. Leer la altura mundial
      // también cubre los modelos anteriores que movían directamente la raíz.
      if (cur) {
        cur.updateWorldMatrix(true, false);
        const y = Math.max(0, cur.matrixWorld.elements[13]);
        sh.scale.setScalar(1 / (1 + y * 1.5));
        sh.material.opacity = 1 / (1 + y * 2);
      }
      sh.visible = !!cur && !dieOn;
      if (die && die.visible) {
        if (roll) { const e = (performance.now() - roll.t0) / 1000; dieA += dt * (3 + e * 26); die.position.y = 1.45 + Math.sin(Math.min(1, e / .85) * Math.PI) * .6; die.rotation.set(dieA * 1.3, dieA, dieA * .7); die.scale.setScalar(.6 * (1 + Math.max(0, e - .6) * 1.4));
          if (e > .85) { die.visible = false; qs.forEach(q => q.visible = false); dieOn = false; api.burst(); const r0 = roll.res; roll = null; r0(); } }
        else { dieA += dt; die.position.y = 1.45 + Math.sin(t * 2) * .1; die.rotation.set(Math.sin(t * .9) * .5 + dieA * .6, dieA * 1.1, Math.cos(t * .7) * .3); die.scale.setScalar(.6); }
        qs.forEach((q, k) => { const a = t * .9 + k * Math.PI * 2 / 3; q.position.set(Math.cos(a) * 1.05, 1.45 + Math.sin(t * 2.2 + k * 2) * .18, Math.sin(a) * 1.05); q.material.opacity = 1; });
      }
      if (waveT < 1) { waveT += dt * 1.6; const e = eOut(waveT); wave.scale.setScalar(.8 + e * 1.1); waveM.opacity = (1 - waveT) * .9; } else waveM.opacity = 0;
      if (flashT < 1) { flashT += dt * 2.4; flash.scale.setScalar(.8 + eOut(flashT) * 3.4); flashM.opacity = Math.sin(clamp(flashT, 0, 1) * Math.PI) * .95; } else flashM.opacity = 0;
      for (let k = burst.length - 1; k >= 0; k--) { const m = burst[k], u = m.userData; u.t += dt; u.vy -= dt * 4; m.position.x += Math.cos(u.a) * u.v * dt; m.position.z += Math.sin(u.a) * u.v * dt * .6; m.position.y += u.vy * dt; m.scale.setScalar(u.s * Math.max(0, 1 - u.t / 1.1) + .001); if (u.t > 1.1) { root.remove(m); burst.splice(k, 1); } }
    },
    dispose: () => {
      if (fondo) fondo.dispose();
      if (roll) { const r0 = roll.res; roll = null; r0(); }
      own.forEach(o => { try { o.dispose(); } catch (e) {} });
      s.remove(root, efectos, key, rimL, rimR, under);
    }
  };
  return api;
};
S.eBack = eBack;
})();
