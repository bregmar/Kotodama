// Kotodama Arena: criaturas, tipos, movimientos (diseño original)
// ---- íconos premium (SVG dibujado: degradado, contorno #2b2340 y brillo; nunca emojis) ----
// KICO.svg('fuego') da el ícono; KICO.emo('🔥') traduce un emoji de los datos al dibujar (los datos guardados no cambian);
// KICO.watch() cambia solo los emojis que aparezcan dentro de cualquier elemento con la clase .kp (Arena, Ajedrez, Escuela).
(function () {
const KI = window.KICO = {};
const OL = '#2b2340';
// degradados de arriba (luz) a abajo (sombra)
const PAL = {
  gold: ['#fff4b8', '#f6bd32', '#b5650c'], fire: ['#fff2a0', '#ff8a2a', '#c8250c'], red: ['#ff9d8c', '#e8372c', '#8a1410'], blue: ['#bdeaff', '#3d8bff', '#1a3a9e'],
  green: ['#d2f7a8', '#3cc47c', '#13693a'], stone: ['#f3dcb8', '#b7864b', '#5e3d1b'], violet: ['#eadbff', '#9b6bff', '#47279a'], silver: ['#ffffff', '#cfd5e6', '#7a8099'],
  white: ['#ffffff', '#f4eedf', '#c2b59a'], pink: ['#ffe1ec', '#ff7aa8', '#ad2a60'], cyan: ['#d4fcff', '#38d0e8', '#0f6f8c'], ink: ['#77708c', '#3a3150', '#17121f'],
  jade: ['#c4f7e2', '#2fbf8f', '#0d6249'], bronze: ['#f7cfa4', '#c27a3e', '#6a3612'], night: ['#8f7fe0', '#3b2f8f', '#160f3d'], sky: ['#ffffff', '#d6ecff', '#8fb2d9']
};
const C = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const star = (cx, cy, R, r, n = 5, rot = -90) => { let d = ''; for (let k = 0; k < n * 2; k++) { const a = (rot + k * 180 / n) * Math.PI / 180, q = k % 2 ? r : R; d += (k ? 'L' : 'M') + (cx + Math.cos(a) * q).toFixed(1) + ' ' + (cy + Math.sin(a) * q).toFixed(1); } return d + 'z'; };
const rot = (d, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a); let i = 0, x = 0; return d.replace(/-?\d+(\.\d+)?/g, (v) => { v = +v; if (i++ % 2 === 0) { x = v; return '\u0000'; } const X = 16 + (x - 16) * c - (v - 16) * sn, Y = 16 + (x - 16) * sn + (v - 16) * c; return X.toFixed(1) + ' ' + Y.toFixed(1); }).replace(/\u0000\s*/g, ''); };
const RR = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
// capas: f = relleno con degradado y contorno; s = color plano con contorno; l = línea oscura; w = línea clara; h = brillo; t = letra (kanji)
const D = {
  fuego: [['f', 'M16 2.5c1.6 5.2 8.8 8.3 8.8 16.2a8.8 8.8 0 0 1-17.6 0c0-4.4 2.3-6.9 4.4-9 .1 3 1.2 4.9 3 5.6-.9-4.3-.1-8.7 1.4-12.8z', 'fire'], ['s', 'M16 15.5c2.3 2.2 4.3 4 4.3 6.6a4.3 4.3 0 0 1-8.6 0c0-2 1.4-3.2 2.4-4.6.4 1.1 1.1 1.6 1.9 1.6-.4-1.2-.4-2.4 0-3.6z', '#fff1a6'], ['h', 'M10.4 17.6c.2-2.2 1.3-3.6 2.3-4.6-.1 1.9-.9 3.4-2.3 4.6z']],
  agua: [['f', 'M16 2.5C12.2 9.4 6.8 14.3 6.8 20.4a9.2 9.2 0 0 0 18.4 0C25.2 14.3 19.8 9.4 16 2.5z', 'blue'], ['h', 'M11 20.6c-.1-3.6 2-6.8 4-9.3-.7 3.2-2.3 6.4-1.9 9.6-.6.9-2 .8-2.1-.3z'], ['h', C(20.5, 23, 1.3)]],
  hoja: [['f', 'M5 27C5.4 14 13.4 5.2 27.5 4.5 27 18.4 18.4 26.6 5 27z', 'green'], ['l', 'M6.5 25.5 21.5 10.5M12 20h5.5M15.8 16.2v-4.6M19.2 12.8h3.6', 1.6], ['h', 'M9.6 18.4c1.8-5 5.6-8.8 11-10.4-3.9 2.6-7.4 6.2-11 10.4z']],
  roca: [['f', 'M4.5 23 7.6 12.4 15.6 6l9.6 3.2 3.4 9.6-5.2 7.6H9.6z', 'stone'], ['l', 'M7.6 12.4l6.6 4.2 11-7.4M14.2 16.6l-1.4 9.8M14.2 16.6l14.4 2.2', 1.4], ['h', 'M8.6 12.6l6.8-5 4.4 1.4-6 5z']],
  rayo: [['f', 'M19 2 6.5 18.2h7.6L11 30l14.5-17.6h-8L21.8 2z', 'gold'], ['h', 'M18 3.6 9.4 15.8h3.2z']],
  espiritu: [['f', 'M15.2 29.5a8.3 8.3 0 0 1-2.3-16.3c3.4-1 6.4-3.5 6.6-10.2 5 3.8 7.6 9.6 6.5 15.4a8.6 8.6 0 0 1-10.8 11.1z', 'violet'], ['s', C(15.6, 21.4, 3.6), '#f3eaff'], ['h', 'M9.6 20.4a5.2 5.2 0 0 1 3.4-4.6c-1 1.3-1.8 2.8-2 4.6z']],
  aturdido: [['f', star(12, 13, 9, 4), 'gold'], ['l', 'M20 26.5c4.5 0 7.5-2.6 7.5-6 0-2.6-2-4.4-4.6-4.4-2.2 0-3.6 1.4-3.6 3.2 0 1.4 1 2.4 2.4 2.4', 1.8], ['h', 'M9.6 9.6 12 5.8l.7 4z']],
  brillo: [['f', 'M13.5 2.5l2.7 8.6 8.6 2.7-8.6 2.7-2.7 8.6-2.7-8.6-8.6-2.7 8.6-2.7z', 'gold'], ['f', 'M25 18.5l1.4 4.1 4.1 1.4-4.1 1.4-1.4 4.1-1.4-4.1-4.1-1.4 4.1-1.4z', 'cyan'], ['h', 'M13.5 6l1.4 4.8-2.6.4z']],
  espadas: [['f', 'M3.5 3.5h3.4l16.4 16.4-3.4 3.4L3.5 6.9z', 'silver'], ['f', 'M28.5 3.5h-3.4L8.7 19.9l3.4 3.4L28.5 6.9z', 'silver'], ['f', 'M18.6 23.8l5.2-5.2 1.9 1.9-5.2 5.2zM13.4 23.8l-5.2-5.2-1.9 1.9 5.2 5.2z', 'gold'], ['f', 'M22.4 24.6l2.2-2.2 4.4 4.4-2.2 2.2zM9.6 24.6l-2.2-2.2-4.4 4.4 2.2 2.2z', 'ink'], ['h', 'M5 4.6h1.4l7 7-.8.8z']],
  sello: [['f', RR(4, 4, 24, 24, 4.5), 'red'], ['t', '印', 16, 17.4, 15, '#fff3e6'], ['h', 'M7 6.5h11c-4 .8-8 2.2-11 4.6z']],
  escudo: [['f', 'M16 2.8 27 6.8v8.4c0 7-4.8 12-11 14C9.8 27.2 5 22.2 5 15.2V6.8z', 'blue'], ['f', 'M16 6.6 23.2 9.2v6c0 4.8-3 8.3-7.2 9.9-4.2-1.6-7.2-5.1-7.2-9.9v-6z', 'silver'], ['h', 'M7.2 8.4 15 5.4v3.2L9 10.8z']],
  envivo: [['f', C(16, 16, 13.2), 'jade'], ['s', C(16, 17.5, 2.6), '#ffffff'], ['w', 'M11.4 12.6a6.6 6.6 0 0 0 0 9.8M20.6 12.6a6.6 6.6 0 0 1 0 9.8M8 9.2a11.2 11.2 0 0 0 0 16.6M24 9.2a11.2 11.2 0 0 1 0 16.6', 2.2], ['h', 'M6 11a11 11 0 0 1 7.6-7.2c-3.4 2-5.6 4.4-7.6 7.2z']],
  dojo: [['f', 'M13.2 19.6 9.4 29.6l4.8-1.4 2-8.6zM18.8 19.6l3.8 10-4.8-1.4-2-8.6z', 'ink'], ['s', 'M10.6 26.4l1.3-3.2 2 .5-.8 3.3zM21.4 26.4l-1.3-3.2-2 .5.8 3.3z', '#e8b64a'], ['f', 'M2.5 12.6c9 2.4 18 2.4 27 0V18c-9 2.4-18 2.4-27 0z', 'ink'], ['f', 'M12.2 10.8h7.6l1 9.4h-9.6z', 'ink'], ['h', 'M4 13.8c2.6.6 5.4 1 8 1.2v1.4c-2.6-.2-5.4-.6-8-1.2zM13.4 12h2.4l-.4 5h-2.2z']],
  oro: [['f', 'M8.5 2.5h5.5l4.4 10h-5.5zM23.5 2.5H18l-4.4 10h5.5z', 'red'], ['f', C(16, 21, 8.4), 'gold'], ['f', star(16, 21.2, 4.8, 2.1), 'bronze'], ['h', 'M9.6 18.6a7 7 0 0 1 4.6-4.8c-1.6 1.6-2.8 3-4.6 4.8z']],
  medalla: [['f', 'M8.5 2.5h5.5l4.4 10h-5.5zM23.5 2.5H18l-4.4 10h5.5z', 'blue'], ['f', C(16, 21, 8.4), 'bronze'], ['f', star(16, 21.2, 4.8, 2.1), 'gold'], ['h', 'M9.6 18.6a7 7 0 0 1 4.6-4.8c-1.6 1.6-2.8 3-4.6 4.8z']],
  candado: [['k', 'M10.6 14.5V10a5.4 5.4 0 0 1 10.8 0v4.5', '#cfd5e6', 3.2], ['f', RR(6.5, 13.5, 19, 15, 3.5), 'gold'], ['s', 'M14.6 19.4a1.9 1.9 0 1 1 2.8 1.6l.6 3.4h-4l.6-3.4a1.9 1.9 0 0 1 0-1.6z', OL], ['h', 'M8.6 15.4h13c-4.6.8-8.8 2-13 4.2z']],
  libro: [['f', 'M7.5 3.5h17.5a1.6 1.6 0 0 1 1.6 1.6v22.4H8.6a3 3 0 0 1-3-3V5.4a1.9 1.9 0 0 1 1.9-1.9z', 'red'], ['s', 'M8.6 22.5h18v5H8.6a2.5 2.5 0 0 1 0-5z', '#fbf5e6'], ['f', C(17, 12.6, 4.6), 'gold'], ['l', 'M9.2 25h14.8', 1], ['h', 'M8 5.2h4.6v15.4H8z']],
  rollo: [['f', 'M8 5.5h17v19H8z', 'white'], ['f', RR(5, 3, 22, 4.4, 2.2), 'stone'], ['f', RR(5, 23, 22, 4.4, 2.2), 'stone'], ['l', 'M11.5 11h10M11.5 14.5h10M11.5 18h7', 1.4]],
  kabuto: [['f', 'M10 14 4.6 2.6l8.6 8.2zM22 14l5.4-11.4-8.6 8.2z', 'gold'], ['f', 'M5.6 21a10.4 9.4 0 0 1 20.8 0z', 'ink'], ['f', 'M2.5 20.5h27l-3.6 6H6.1z', 'red'], ['f', C(16, 16.4, 2.6), 'gold'], ['h', 'M8.6 17.4a8.4 8 0 0 1 5-4.6c-1.6 1.6-3 3-5 4.6z']],
  corazon: [['f', 'M16 28.2C6.4 21.6 3 16.4 3 11.2a6.6 6.6 0 0 1 13-1.8 6.6 6.6 0 0 1 13 1.8c0 5.2-3.4 10.4-13 17z', 'red'], ['h', 'M6.2 11.6a3.6 3.6 0 0 1 4.2-3.6c-1.8.9-3 2.2-4.2 3.6z']],
  corazonv: [['f', 'M16 28.2C6.4 21.6 3 16.4 3 11.2a6.6 6.6 0 0 1 13-1.8 6.6 6.6 0 0 1 13 1.8c0 5.2-3.4 10.4-13 17z', 'green'], ['w', 'M16 12.5v9M11.5 17h9', 2.6], ['h', 'M6.2 11.6a3.6 3.6 0 0 1 4.2-3.6c-1.8.9-3 2.2-4.2 3.6z']],
  compu: [['l', 'M10 3v4M16 3v4M22 3v4M10 25v4M16 25v4M22 25v4M3 10h4M3 16h4M3 22h4M25 10h4M25 16h4M25 22h4', 2.2], ['f', RR(6, 6, 20, 20, 4), 'ink'], ['f', RR(10.5, 10.5, 11, 11, 2.5), 'cyan'], ['h', 'M8 8h9c-3.6.8-6.4 2.2-9 4.4z']],
  ki: [['f', 'M8 5h16l5.5 7L16 28.5 2.5 12z', 'cyan'], ['l', 'M2.5 12h27M11 5 8.4 12 16 28.5 23.6 12 21 5M16 5l-4.6 7M16 5l4.6 7', 1.1], ['h', 'M8.6 6.4h4.6l-3 5H5z']],
  corona: [['f', 'M3.5 10.5l6.5 5.6L16 5.5l6 10.6 6.5-5.6-2.4 14.5H5.9z', 'gold'], ['f', 'M5.9 22h20.2v5H5.9z', 'bronze'], ['s', C(16, 24.5, 1.6), '#e8372c'], ['s', C(10, 24.5, 1.3), '#3d8bff'], ['s', C(22, 24.5, 1.3), '#3d8bff'], ['h', 'M6 13.2l3.8 3.2-1.6 2.4z']],
  torre: [['l', 'M16 1.5v4', 1.6], ['f', 'M9.5 7.5h13l3.5 3.4H6z', 'red'], ['f', 'M11 10.9h10v3.4H11z', 'white'], ['f', 'M7.4 14.3h17.2l3.8 3.6H3.6z', 'red'], ['f', 'M9.8 17.9h12.4v3.6H9.8z', 'white'], ['f', 'M5.2 21.5h21.6l4 3.6H1.2z', 'red'], ['f', 'M8.6 25.1h14.8v4.4H8.6z', 'white'], ['s', 'M14.4 26.4h3.2v3.1h-3.2z', OL]],
  casa: [['f', 'M5.5 15.5 16 6l10.5 9.5v12h-21z', 'white'], ['f', 'M2.5 16.5 16 3.5l13.5 13-2.2 2.2L16 8 4.7 18.7z', 'red'], ['s', 'M13.4 20h5.2v7.5h-5.2z', '#6a3612']],
  trofeo: [['k', 'M9 7.5H4.5c0 5 2.4 7.6 5.6 8M23 7.5h4.5c0 5-2.4 7.6-5.6 8', '#f6bd32', 2.2], ['f', 'M8.5 3.5h15V11a7.5 7.5 0 0 1-15 0z', 'gold'], ['f', 'M13.8 18h4.4v4.6h-4.4z', 'gold'], ['f', RR(9, 22.6, 14, 6, 1.6), 'ink'], ['s', 'M13 25h6v1.6h-6z', '#f6bd32'], ['h', 'M10.6 5.2h3.2v9.2c-2-1.6-3.2-4.2-3.2-9.2z']],
  pregunta: [['f', C(16, 16, 13), 'violet'], ['t', '?', 16, 17.6, 19, '#ffffff'], ['h', 'M6 12a11 11 0 0 1 7.4-7.4c-3.2 2-5.4 4.4-7.4 7.4z']],
  listo: [['f', RR(3.5, 3.5, 25, 25, 7), 'green'], ['w', 'M9.5 16.5l4.6 4.6 8.4-9.6', 3.4], ['h', 'M6 9a5 5 0 0 1 4.2-3.6h7C12.6 6.2 9 7.4 6 9z']],
  no: [['f', RR(3.5, 3.5, 25, 25, 7), 'red'], ['w', 'M11 11l10 10M21 11 11 21', 3.4], ['h', 'M6 9a5 5 0 0 1 4.2-3.6h7C12.6 6.2 9 7.4 6 9z']],
  tablas: [['k', C(12, 16, 7.4), '#f6bd32', 3.6], ['k', C(20, 16, 7.4), '#cfd5e6', 3.6], ['k', 'M17.2 10.6a7.4 7.4 0 0 1 0 10.8', '#f6bd32', 3.6]],
  subir: [['f', C(16, 16, 13), 'jade'], ['w', 'M16 23.5V9.5M9.8 15.4 16 9.2l6.2 6.2', 3.2], ['h', 'M6 12a11 11 0 0 1 7.4-7.4c-3.2 2-5.4 4.4-7.4 7.4z']],
  lapiz: [['f', 'M21.6 3.6l6.8 6.8L11.6 27.2 4.8 20.4z', 'gold'], ['f', 'M4.8 20.4l6.8 6.8-8.4 1.6z', 'white'], ['s', 'M3.2 28.8l.7-3.6 2.9 2.9z', OL], ['f', 'M21.6 3.6l2-2a2.4 2.4 0 0 1 3.4 0l3.4 3.4a2.4 2.4 0 0 1 0 3.4l-2 2z', 'pink'], ['l', 'M8.2 17 15 23.8', 1.2]],
  girar: [['f', C(16, 16, 13), 'blue'], ['w', 'M22.4 12.4A7.2 7.2 0 0 0 9.2 13.6M9.6 19.6a7.2 7.2 0 0 0 13.2-1.2', 2.6], ['s', 'M24.2 8.4l.2 6.2-6.1-.6zM7.8 23.6l-.2-6.2 6.1.6z', '#ffffff'], ['h', 'M6 12a11 11 0 0 1 7.4-7.4c-3.2 2-5.4 4.4-7.4 7.4z']],
  deshacer: [['f', C(16, 16, 13), 'violet'], ['w', 'M12.2 12.2h7a5.2 5.2 0 0 1 0 10.4H13', 2.8], ['s', 'M8 12.2l5.6-5v10z', '#ffffff'], ['h', 'M6 12a11 11 0 0 1 7.4-7.4c-3.2 2-5.4 4.4-7.4 7.4z']],
  ola: [['f', 'M2.5 27.5V20c3-8.6 10.6-14.6 19-14.6 3.6 0 6.2 1.2 8 3-4.6-.6-9 1.2-9.6 6 3.2-2.4 6.6-.2 6.6 2.6-2.2-1.4-5.6-.6-5.6 3 0 3.2 3.4 4.8 8.6 4.2v3.3z', 'blue'], ['w', 'M5 24c3-1.4 6-1.4 9 0', 1.6], ['h', 'M6 17.4c3-6 8-9.6 13.6-10-5 2.2-9.2 5.6-13.6 10z']],
  guante: [['f', 'M8.5 6.5c2-2.6 9-3.4 13.6-2a7 7 0 0 1 4.9 6.6v6.4a6.6 6.6 0 0 1-6.6 6.6H12a3.6 3.6 0 0 1-3.5-3.6z', 'red'], ['f', 'M8.5 21h12.6v7.5H8.5z', 'white'], ['f', 'M5 12.2a3.4 3.4 0 0 1 6.8 0v4.4a3.4 3.4 0 0 1-6.8 0z', 'red'], ['l', 'M8.5 24.6h12.6', 1.2], ['h', 'M11 6.6c2-1.4 5.6-1.8 8.4-1.2-3.4.6-6 1.8-8.4 4z']],
  loto: [['f', 'M16 4c3.4 3.4 4.6 8 4 13.4L16 22l-4-4.6C11.4 12 12.6 7.4 16 4z', 'pink'], ['f', 'M4 13.4c5 .2 9 3.2 12 8.6-5.2 2-9.6-.2-12-8.6zM28 13.4c-5 .2-9 3.2-12 8.6 5.2 2 9.6-.2 12-8.6z', 'pink'], ['f', 'M5 23.5c3.6-1.6 7.4-1.6 11 0 3.6-1.6 7.4-1.6 11 0-3 3.6-7 4.6-11 4.6S8 27.1 5 23.5z', 'jade'], ['h', 'M14.8 7.6c-1.2 2.4-1.6 5-1.4 8-1-2.6-.6-5.4 1.4-8z']],
  abanico: [['f', 'M16 27.5 3.2 12.4A18 18 0 0 1 28.8 12.4z', 'red'], ['l', 'M16 27.5 6.4 9.6M16 27.5 11 7.2M16 27.5V6.4M16 27.5 21 7.2M16 27.5 25.6 9.6', 1], ['s', 'M16 27.5 9.8 20.2a9.6 9.6 0 0 1 12.4 0z', '#fbf5e6'], ['s', C(16, 27, 1.6), '#f6bd32']],
  brujula: [['f', C(16, 16, 13), 'gold'], ['s', C(16, 16, 10), '#fbf5e6'], ['s', 'M16 6.5l3 9.5h-6z', '#e8372c'], ['s', 'M16 25.5l-3-9.5h6z', '#3a3150'], ['s', C(16, 16, 1.6), '#f6bd32']],
  dado: [['f', RR(4, 4, 24, 24, 6), 'white'], ['s', C(10.5, 10.5, 2.2), '#e8372c'], ['s', C(16, 16, 2.2), OL], ['s', C(21.5, 21.5, 2.2), OL], ['h', 'M7 7.4c2.6-1.6 6.6-1.8 10.6-1.4-3.6.8-7.2 2-10.6 4.2z']],
  huevo: [['f', 'M16 3c6 0 10.4 8.8 10.4 15.2a10.4 10.4 0 0 1-20.8 0C5.6 11.8 10 3 16 3z', 'white'], ['s', 'M9 17.6c2.4 1.6 4.4-1.4 7 0 2.6 1.4 4.6-1.6 7 0', 'none'], ['l', 'M7.6 18c2.6 1.8 5-1.6 8.4 0s5.8-1.8 8.4 0', 1.4], ['h', 'M10 11.4c.8-3 2.4-5.6 5-6.2-2.2 1.8-3.6 3.8-5 6.2z']],
  viento: [['f', C(16, 16, 13), 'sky'], ['l', 'M6.5 12.6h12.6a3.2 3.2 0 1 0-3.2-3.2M6.5 17h17.6a3.2 3.2 0 1 1-3.2 3.2M6.5 21.4h7.6', 2]],
  estrella: [['f', star(16, 17, 13.4, 6), 'gold'], ['h', 'M12.4 12.6 16 5.2l1.4 3.4-2.8 4.4z']],
  fugaz: [['k', 'M3 22 13 14M6 27l9-7', '#cfe4ff', 2.4], ['f', star(20, 12, 9.6, 4.2), 'gold'], ['h', 'M17.4 9.4 20 4.4l1 2.8z']],
  boom: [['f', star(16, 16, 14, 7.4, 9, -80), 'fire'], ['f', star(16, 16, 7, 3.8, 7, -70), 'gold']],
  reloj: [['f', RR(13, 1.6, 6, 3.6, 1.2), 'silver'], ['f', C(16, 18, 11.6), 'silver'], ['s', C(16, 18, 8.8), '#fbf5e6'], ['l', 'M16 18V12.2M16 18l4 2.4', 2], ['s', C(16, 18, 1.4), '#e8372c'], ['h', 'M7 15a9.6 9.6 0 0 1 6-6.4c-2.6 2-4.4 4-6 6.4z']],
  arena_reloj: [['f', 'M7 3.5h18v3H7zM7 25.5h18v3H7z', 'stone'], ['s', 'M9 6.5h14c0 5-7 6.6-7 9.5 0 2.9 7 4.5 7 9.5H9c0-5 7-6.6 7-9.5 0-2.9-7-4.5-7-9.5z', '#e9f5ff'], ['s', 'M12 25.5c1-2.4 4-3.4 4-5.4 0 2 3 3 4 5.4z', '#f6bd32']],
  aviso: [['f', 'M16 3.2 29.4 27H2.6z', 'gold'], ['t', '!', 16, 21.6, 15, OL]],
  diana: [['f', C(16, 16, 13), 'red'], ['s', C(16, 16, 9.2), '#ffffff'], ['s', C(16, 16, 5.4), '#e8372c'], ['s', C(16, 16, 2), '#ffffff'], ['h', 'M6 12a11 11 0 0 1 7.4-7.4c-3.2 2-5.4 4.4-7.4 7.4z']],
  bandera: [['l', 'M7 3.5v25', 2.6], ['f', 'M8.2 5.2c5.4-2.4 9 2.6 18.4 0v12.4c-9.4 2.6-13-2.4-18.4 0z', 'white'], ['h', 'M10 6.2c3-.6 5 .8 7.6 1.6-2.6 0-5-.4-7.6.6z']],
  sonido: [['f', 'M3.5 11.5h5.5l7-6v21l-7-6H3.5z', 'silver'], ['k', 'M20 11.4a6 6 0 0 1 0 9.2M23.6 7.6a11 11 0 0 1 0 16.8', '#ffffff', 2.4]],
  mudo: [['f', 'M3.5 11.5h5.5l7-6v21l-7-6H3.5z', 'silver'], ['k', 'M20.5 12.5l7 7M27.5 12.5l-7 7', '#ff8c7a', 2.4]],
  pausa: [['f', RR(7, 5, 6.4, 22, 2), 'silver'], ['f', RR(18.6, 5, 6.4, 22, 2), 'silver']],
  birrete: [['f', 'M2 11.6 16 5.4l14 6.2-14 6.2z', 'ink'], ['f', 'M7.6 14.6v6c4.8 3.4 12 3.4 16.8 0v-6L16 18.4z', 'ink'], ['k', 'M27 12.6v8', '#f6bd32', 1.8], ['s', 'M25.4 20.4h3.2l.8 4h-4.8z', '#f6bd32'], ['h', 'M7 10.8 15 7.2l3 1.2z']],
  montana: [['f', 'M1.5 27.5 12 8.5l5 7.4 3.6-4.4 9.9 16z', 'stone'], ['s', 'M12 8.5l3.4 5-1.8 2-1.6-1.6-2 2.4-1.4-1z', '#ffffff'], ['s', 'M20.6 11.5l2.8 4.4-1.4 1.2-1.4-1.2-1.4 1.2-1-.8z', '#ffffff']],
  sakura: [['f', [0, 72, 144, 216, 288].map(a => rot('M16 16C11.5 13 10.6 8.6 12.6 5.2C13.8 5.6 15 6.4 16 7.6C17 6.4 18.2 5.6 19.4 5.2C21.4 8.6 20.5 13 16 16Z', a)).join(''), 'pink'], ['s', C(16, 16, 2.4), '#f6bd32'], ['h', 'M13.4 7.2c.8.4 1.4.9 1.9 1.6-.6 1.4-.8 2.8-.6 4.2-1.2-1.8-1.6-3.8-1.3-5.8z']],
  luna: [['f', C(16, 16, 12.6), 'gold'], ['s', C(12, 12.6, 2.4), '#e6a83a'], ['s', C(20, 19.6, 3.2), '#e6a83a'], ['s', C(11.4, 21, 1.6), '#e6a83a'], ['h', 'M6.4 13.2a10.6 10.6 0 0 1 6.4-6.8c-2.6 2-4.6 4.2-6.4 6.8z']],
  sol: [['f', star(16, 16, 14.4, 10, 12), 'fire'], ['f', C(16, 16, 8.4), 'gold'], ['h', 'M10.4 14a6.4 6.4 0 0 1 4-4.4c-1.6 1.4-2.8 2.8-4 4.4z']],
  nube: [['f', 'M8.6 23.5a5.6 5.6 0 0 1-.6-11.2 7.6 7.6 0 0 1 14.6-1.6 6.4 6.4 0 0 1 1.4 12.8z', 'sky']],
  lluvia: [['f', 'M8.6 18.5a5.6 5.6 0 0 1-.6-11.2 7.6 7.6 0 0 1 14.6-1.6 6.4 6.4 0 0 1 1.4 12.8z', 'sky'], ['k', 'M10 22l-1.6 4.6M16 22l-1.6 4.6M22 22l-1.6 4.6', '#3d8bff', 2.2]],
  tormenta: [['f', 'M8.6 17.5a5.6 5.6 0 0 1-.6-11.2 7.6 7.6 0 0 1 14.6-1.6 6.4 6.4 0 0 1 1.4 12.8z', 'ink'], ['f', 'M17.4 15 11 23.4h4.4l-2 7 7.6-9.6h-4.6l2.6-5.8z', 'gold']],
  niebla: [['f', 'M8.6 15.5a5.6 5.6 0 0 1-.6-11.2 7.6 7.6 0 0 1 14.6-1.6 6.4 6.4 0 0 1 1.4 12.8z', 'silver'], ['k', 'M4 20h18M9 24h19M4 28h14', '#cfd5e6', 2.4]],
  remolino: [['f', C(16, 16, 13), 'cyan'], ['w', 'M16 16.4a2.2 2.2 0 1 1 2.2-2.2 4.6 4.6 0 0 1-4.6 4.6A6.8 6.8 0 0 1 6.8 12M16 16.4a2.2 2.2 0 0 0-2.2 2.2M18.2 14.2a6.8 6.8 0 0 1 6.8 6.8', 2]],
  calma: [['f', C(12, 11.5, 7.4), 'gold'], ['f', 'M10.6 26.5a5 5 0 0 1-.5-10 6.8 6.8 0 0 1 13-1.4 5.7 5.7 0 0 1 1.2 11.4z', 'sky']],
  volcan: [['f', 'M2 28.5 11 13h10l9 15.5z', 'stone'], ['f', 'M11 13h10l-2.4 4c-1.6-1.6-3.6.6-5.2-1z', 'fire'], ['f', 'M14 11.5c-2-2.2-1.2-5.6 2-8 .2 2.6 3.2 3.6 2 8z', 'fire']],
  torii: [['f', 'M2.5 5.5c8 1.6 19 1.6 27 0l-1.2 4.2c-7.8 1.2-16.8 1.2-24.6 0z', 'red'], ['f', 'M6.5 12.4h19v3h-19z', 'red'], ['f', 'M8.4 9.6h3.4v19H8.4zM20.2 9.6h3.4v19h-3.4z', 'red'], ['s', 'M7 27.5h6.2v2H7zM18.8 27.5H25v2h-6.2z', OL]],
  arcoiris: [['k', 'M3.5 25a12.5 12.5 0 0 1 25 0', '#e8372c', 3.2], ['k', 'M7.4 25a8.6 8.6 0 0 1 17.2 0', '#f6bd32', 3.2], ['k', 'M11.2 25a4.8 4.8 0 0 1 9.6 0', '#3cc47c', 3.2]],
  pata: [['f', 'M16 15.5c4 0 8 4.4 8 8.4 0 3-2.4 4-4.4 3.6-1.4-.2-2.4-.8-3.6-.8s-2.2.6-3.6.8c-2 .4-4.4-.6-4.4-3.6 0-4 4-8.4 8-8.4z', 'stone'], ['f', C(8, 13.4, 2.8), 'stone'], ['f', C(12.6, 7.8, 2.8), 'stone'], ['f', C(19.4, 7.8, 2.8), 'stone'], ['f', C(24, 13.4, 2.8), 'stone']],
  caparazon: [['f', 'M16 3.5 27 9.8v12.4L16 28.5 5 22.2V9.8z', 'jade'], ['f', 'M16 10.2l5.2 3v6L16 22.2l-5.2-3v-6z', 'green'], ['l', 'M16 3.5v6.7M27 9.8l-5.8 3.4M27 22.2l-5.8-3M16 28.5v-6.3M5 22.2l5.8-3M5 9.8l5.8 3.4', 1.3]],
  murcielago: [['f', 'M16 9.5c1.4 0 2.4 1 3 2.6 3-3.6 7.4-4.6 11-3.4-2.4 1.6-3 4.6-2.2 7.4-2-.8-4-.4-5 1.4-1.4-.8-3-.6-4 .8-1-.8-1.4-.8-2.8 0-1-1.4-2.6-1.6-4-.8-1-1.8-3-2.2-5-1.4.8-2.8.2-5.8-2.2-7.4 3.6-1.2 8-.2 11 3.4.6-1.6 1.6-2.6 3-2.6z', 'violet'], ['f', 'M14 9.8l-.6-3.2 1.8 2.2zM18 9.8l.6-3.2-1.8 2.2z', 'violet']],
  trebol: [['f', C(11.4, 11.6, 5), 'green'], ['f', C(20.6, 11.6, 5), 'green'], ['f', C(11.4, 20, 5), 'green'], ['f', C(20.6, 20, 5), 'green'], ['k', 'M16 16c1.6 4 3.4 8 7 12', '#13693a', 2.2]],
  espina: [['f', RR(11, 5, 10, 24, 5), 'green'], ['f', 'M11 17.5H7a2.5 2.5 0 0 1-2.5-2.5V10a2 2 0 0 1 4 0v3.5H11zM21 14.5h4V8.5a2 2 0 0 1 4 0V12a2.5 2.5 0 0 1-2.5 2.5', 'green'], ['l', 'M13.5 9l-2-1M18.5 12l2-1M13.5 18l-2-1M18.5 22l2-1', 1.2]],
  toxico: [['f', 'M16 3C12.2 9.4 7 14.2 7 20.2a9 9 0 0 0 18 0C25 14.2 19.8 9.4 16 3z', 'violet'], ['s', C(13, 20, 2.2), '#c4f7a0'], ['s', C(19, 23.6, 1.6), '#c4f7a0'], ['s', C(18.6, 16.4, 1.2), '#c4f7a0']],
  enojo: [['f', C(16, 16, 13), 'red'], ['w', 'M9.6 9.6l4 4M22.4 9.6l-4 4M9.6 22.4l4-4M22.4 22.4l-4-4', 3]],
  familia: [['f', C(10.6, 9, 4.4), 'blue'], ['f', C(21.8, 10.8, 3.6), 'pink'], ['f', 'M2.6 27.5c0-6 3.2-10.2 8-10.2s8 4.2 8 10.2z', 'blue'], ['f', 'M15.2 27.5c.4-5 2.6-8.4 6.6-8.4s6.2 3.4 6.6 8.4z', 'pink']],
  persona: [['f', C(16, 9.5, 5.6), 'blue'], ['f', 'M5 28.5c0-7.4 4.6-12 11-12s11 4.6 11 12z', 'blue']],
  shuriken: [['f', 'M16 2l3.2 10.8L30 16l-10.8 3.2L16 30l-3.2-10.8L2 16l10.8-3.2z', 'silver'], ['s', C(16, 16, 2.4), OL], ['h', 'M14.4 6.4 16 3.8l.8 5z']],
  arco: [['k', 'M8 3c9.6 3.4 9.6 22.6 0 26', '#c27a3e', 3], ['k', 'M8 3v26', '#fbf5e6', 1.2], ['k', 'M5.5 16H28', '#cfd5e6', 2], ['s', 'M28.6 16l-4.6-3v6z', '#cfd5e6']],
  orbe: [['f', 'M6 26.5h20l-2.4 3H8.4z', 'stone'], ['f', C(16, 15, 10.6), 'violet'], ['s', C(19, 18, 3.4), '#c9a8ff'], ['h', 'M8.6 12.4a8 8 0 0 1 5.4-5.4c-2.2 1.6-3.8 3.4-5.4 5.4z']],
  taiko: [['f', 'M4.5 10c0-3 5-5.4 11.5-5.4s11.5 2.4 11.5 5.4v12c0 3-5 5.4-11.5 5.4S4.5 25 4.5 22z', 'red'], ['s', 'M4.5 10c0 3 5 5.4 11.5 5.4s11.5-2.4 11.5-5.4-5-5.4-11.5-5.4S4.5 7 4.5 10z', '#fbf5e6'], ['t', '巴', 16, 11, 7, '#e8372c']],
  tridente: [['k', 'M16 9v20.5', '#f6bd32', 2.6], ['f', 'M7 3.5h2.6v7a6.4 6.4 0 0 0 12.8 0v-7H25v7.6a9 9 0 0 1-18 0z', 'gold'], ['f', 'M14.6 2.5h2.8v10h-2.8z', 'gold']],
  barca: [['f', 'M15 3.5v17H5.5z', 'white'], ['f', 'M17.5 6.5v14h8z', 'white'], ['f', 'M2.5 22.5h27l-4 6h-19z', 'stone'], ['l', 'M16.2 3v19.5', 1.6]],
  hielo: [['w', 'M16 3v26M4.8 9.5l22.4 13M4.8 22.5l22.4-13', 4.4], ['k', 'M16 3v26M4.8 9.5l22.4 13M4.8 22.5l22.4-13', '#7fdcf5', 2.2], ['k', 'M13 5.5l3 2.6 3-2.6M13 26.5l3-2.6 3 2.6', '#7fdcf5', 1.6]],
  nota: [['f', 'M11 6.5l15-3.5v16.6a4 4 0 1 1-3-3.9V9.6l-9 2.1v11.9a4 4 0 1 1-3-3.9z', 'violet'], ['h', 'M12.6 8 24.4 5.2v1.6L12.6 9.6z']],
  ficha: [['f', RR(8.5, 2.5, 15, 27, 4), 'white'], ['l', 'M11 16h10', 1.6], ['s', C(16, 9.2, 1.9), OL], ['s', C(12.6, 20, 1.7), OL], ['s', C(19.4, 25.2, 1.7), OL], ['s', C(16, 22.6, 1.7), OL], ['h', 'M10.6 4.6h7c-2.6.6-5 1.6-7 3.4z']],
  cerrar: [['f', C(16, 16, 13), 'ink'], ['w', 'M11 11l10 10M21 11 11 21', 3]],
  peon: [['f', 'M16 4.6a4.6 4.6 0 0 1 2.8 8.3c1.8 2.4 3 5.2 3.4 9.1H9.8c.4-3.9 1.6-6.7 3.4-9.1A4.6 4.6 0 0 1 16 4.6z', 'white'], ['f', RR(7.5, 22, 17, 5.5, 1.8), 'white'], ['h', 'M13 7.6a3 3 0 0 1 2.4-1.6c-1 .9-1.4 1.6-1.6 2.6z']],
  caballo: [['f', 'M22.4 27.5H9.8c0-4 1.4-6.4 4.4-8.6l-.8-1.6c-1.6.8-4.6 2.2-6 1.4-1.4-.8-1.6-2.4-.6-3.8l6-6c.8-1.6 1.4-3 1.4-4.4l2.2 2.2c5.2.8 8.8 5.2 8.8 11.2 0 3.6-.8 6.6-2.8 9.6z', 'white'], ['f', RR(7, 25.5, 18, 4, 1.4), 'white'], ['h', 'M13.4 8.4c1.2-1 2.4-1 3.4-.6-1.4.4-2.4 1-3.4 2.4z']],
  rey: [['f', 'M14.6 2.5h2.8v3h3v2.6h-3v3h-2.8v-3h-3V5.5h3z', 'gold'], ['f', 'M16 11.5c-6 0-9 4.4-7.4 11h14.8c1.6-6.6-1.4-11-7.4-11z', 'gold'], ['f', RR(7, 22.5, 18, 6, 1.8), 'gold'], ['h', 'M10.8 18c0-2.6 1.6-4.4 4-5-1.6 1.4-2.6 3-4 5z']]
};
// alias de nombres por tipo elemental (A.TYPES)
Object.assign(D, { planta: D.hoja, tierra: D.roca, agua: D.agua, rayo: D.rayo, fuego: D.fuego });
// rangos de la compu en ajedrez: medallón con kanji (sin animales)
const medal = (k, p) => [['f', C(16, 16, 13.4), p], ['s', C(16, 16, 10.2), 'none'], ['k', C(16, 16, 10.4), '#ffffff', .9], ['t', k, 16, 17.6, 13.4, '#fffaf0'], ['h', 'M6 12a11 11 0 0 1 7.4-7.4c-3.2 2-5.4 4.4-7.4 7.4z']];
Object.assign(D, { r_ini: medal('初', 'bronze'), r_apr: medal('習', 'silver'), r_clu: medal('段', 'jade'), r_mae: medal('名', 'red') });
KI.D = D; KI.PAL = PAL;
const SW = 2;
const layerSVG = (L) => {
  const [k, d] = L;
  if (k === 'f') return `<path d="${d}" fill="url(#kg-${L[2]})" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  if (k === 's') return `<path d="${d}" fill="${L[2]}" stroke="${OL}" stroke-width="${L[2] === OL || L[2] === 'none' ? 0 : 1.4}" stroke-linejoin="round"/>`;
  if (k === 'l') return `<path d="${d}" fill="none" stroke="${OL}" stroke-width="${L[2] || 2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (k === 'w') return `<path d="${d}" fill="none" stroke="#fff" stroke-width="${L[2] || 2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (k === 'k') return `<path d="${d}" fill="none" stroke="${OL}" stroke-width="${(L[3] || 2) + 2.6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${L[2]}" stroke-width="${L[3] || 2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (k === 'h') return `<path d="${d}" fill="#fff" fill-opacity=".6"/>`;
  if (k === 't') return `<text x="${L[2]}" y="${L[3]}" font-size="${L[4]}" fill="${L[5]}" text-anchor="middle" dominant-baseline="middle" font-family="'Yuji Syuku','Hiragino Mincho ProN','Yu Mincho','Noto Serif JP',serif" font-weight="900" stroke="${OL}" stroke-width=".6" paint-order="stroke">${d}</text>`;
  return '';
};
let sprite = null;
KI.ensure = () => {
  if (sprite && document.body.contains(sprite)) return; if (!document.body) return;
  const defs = Object.entries(PAL).map(([n, c]) => `<linearGradient id="kg-${n}" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".5" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>`).join('');
  const sym = Object.entries(D).map(([n, ls]) => `<symbol id="ki-${n}" viewBox="0 0 32 32">${ls.map(layerSVG).join('')}</symbol>`).join('');
  const d = document.createElement('div'); d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  d.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0"><defs>${defs}</defs>${sym}</svg>`; document.body.appendChild(d); sprite = d;
};
KI.has = (n) => !!D[n];
KI.svg = (n, cls = '') => { KI.ensure(); if (!D[n]) n = 'brillo'; return `<svg class="ki ki-${n} ${cls}" viewBox="0 0 32 32" aria-hidden="true"><use href="#ki-${n}"/></svg>`; };
// emoji (de datos o de textos viejos) → nombre de ícono
const EM = {
  '🔥': 'fuego', '💧': 'agua', '💦': 'agua', '🌿': 'hoja', '🌽': 'hoja', '🪨': 'roca', '⚡': 'rayo', '👻': 'espiritu', '💫': 'aturdido', '✨': 'brillo', '✦': 'brillo',
  '⚔': 'espadas', '🎴': 'sello', '🛡': 'escudo', '📡': 'envivo', '🥋': 'dojo', '🥇': 'oro', '🏅': 'medalla', '🔒': 'candado', '📕': 'libro', '📖': 'libro', '📜': 'rollo',
  '👹': 'kabuto', '❤': 'corazon', '💖': 'corazon', '💚': 'corazonv', '🤖': 'compu', '💎': 'ki', '👑': 'corona', '🗼': 'torre', '🏯': 'torre', '🏠': 'casa', '🏆': 'trofeo',
  '❓': 'pregunta', '✅': 'listo', '❌': 'no', '🤝': 'tablas', '⬆': 'subir', '✏': 'lapiz', '🌊': 'ola', '🏄': 'ola', '🤿': 'agua', '🥊': 'guante', '🧘': 'loto', '📿': 'loto',
  '💃': 'abanico', '🧭': 'brujula', '🎲': 'dado', '🥚': 'huevo', '💨': 'viento', '🪃': 'viento', '⭐': 'estrella', '🌟': 'estrella', '🌌': 'estrella', '🌠': 'fugaz', '💥': 'boom',
  '⏳': 'arena_reloj', '⚠': 'aviso', '🎯': 'diana', '🔁': 'girar', '🔄': 'girar', '↩': 'deshacer', '🏳': 'bandera', '🔊': 'sonido', '🔇': 'mudo', '⏸': 'pausa', '⏱': 'reloj',
  '🎓': 'birrete', '🎉': 'estrella', '🏔': 'montana', '🌸': 'sakura', '🌕': 'luna', '☀': 'sol', '🌧': 'lluvia', '🌩': 'tormenta', '⛈': 'tormenta', '🌫': 'niebla',
  '🌪': 'remolino', '🌀': 'remolino', '🌤': 'calma', '🌋': 'volcan', '⛩': 'torii', '🌈': 'arcoiris', '🐺': 'pata', '🐆': 'pata', '🦁': 'pata', '🐴': 'pata', '🐪': 'pata',
  '🦙': 'pata', '🐘': 'pata', '🐢': 'caparazon', '🐚': 'caparazon', '🦇': 'murcielago', '🍀': 'trebol', '🌵': 'espina', '🦉': 'rollo', '☣': 'toxico', '😤': 'enojo', '💢': 'enojo',
  '👨‍👩‍👦': 'familia', '👪': 'familia', '🥷': 'shuriken', '🏹': 'arco', '🔮': 'orbe', '🥁': 'taiko', '🔱': 'tridente', '⛵': 'barca', '🛶': 'barca', '🧊': 'hielo', '🧭 ': 'brujula',
  '♟': 'peon', '♞': 'caballo', '♛': 'rey', '🐣': 'r_ini', '🐥': 'r_apr', '🦊': 'r_clu', '🐉': 'r_mae', '😣': 'agua', '🎵': 'nota', '❗': 'aviso', '😏': '', '🤏': '', '☝': '', '😨': 'aviso',
  '✖': 'cerrar', '🁫': 'ficha', '🙂': '', '😀': '', '👍': 'listo'
};
// símbolos de texto que se quedan como letra (no son emoji en pantalla)
const KEEP = new Set(['★', '☆', '✓', '✕', '←', '→', '↔', '↑', '↓', '·', '−', '♪', '…']);
const RX = /(?:[\u{1F000}-\u{1FAFF}]|[\u{2600}-\u{27BF}]|[\u{2B00}-\u{2BFF}]|[\u{2190}-\u{21FF}]|[\u{2300}-\u{23FF}])(?:\uFE0F|[\u{1F3FB}-\u{1F3FF}]|\u200D(?:[\u{1F000}-\u{1FAFF}]|[\u{2600}-\u{27BF}])\uFE0F?)*/gu;
KI.nameOf = (e) => { const k = String(e || '').replace(/\uFE0F/g, ''); if (k in EM) return EM[k]; const b = [...k][0]; return b in EM ? EM[b] : null; };
// texto (con o sin emojis) → HTML con íconos; lo desconocido se quita
KI.emo = (s, cls = '') => String(s == null ? '' : s).replace(RX, (m) => { const k = m.replace(/\uFE0F/g, ''); if (KEEP.has(k)) return k; const n = KI.nameOf(k); return n ? KI.svg(n, cls) : ''; });
KI.plain = (s) => String(s == null ? '' : s).replace(RX, (m) => { const k = m.replace(/\uFE0F/g, ''); return KEEP.has(k) ? k : ''; }).replace(/\s{2,}/g, ' ').trim();
// dibuja en un lienzo 2D (mismo dibujo que el SVG)
KI.draw = (g, n, x, y, size) => {
  const ls = D[n] || D.brillo; g.save(); g.translate(x - size / 2, y - size / 2); g.scale(size / 32, size / 32); g.lineJoin = 'round'; g.lineCap = 'round';
  for (const L of ls) { const [k, d] = L; if (k === 't') { g.font = `900 ${L[4]}px 'Yuji Syuku',serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 1.2; g.strokeStyle = OL; g.strokeText(d, L[2], L[3]); g.fillStyle = L[5]; g.fillText(d, L[2], L[3]); continue; }
    const p = new Path2D(d);
    if (k === 'f') { const c = PAL[L[2]], gr = g.createLinearGradient(0, 2, 8, 30); gr.addColorStop(0, c[0]); gr.addColorStop(.5, c[1]); gr.addColorStop(1, c[2]); g.fillStyle = gr; g.fill(p); g.lineWidth = SW; g.strokeStyle = OL; g.stroke(p); }
    else if (k === 's') { if (L[2] !== 'none') { g.fillStyle = L[2]; g.fill(p); } if (L[2] !== OL && L[2] !== 'none') { g.lineWidth = 1.4; g.strokeStyle = OL; g.stroke(p); } }
    else if (k === 'l' || k === 'w') { g.lineWidth = L[2] || 2; g.strokeStyle = k === 'l' ? OL : '#fff'; g.stroke(p); }
    else if (k === 'k') { g.lineWidth = (L[3] || 2) + 2.6; g.strokeStyle = OL; g.stroke(p); g.lineWidth = L[3] || 2; g.strokeStyle = L[2]; g.stroke(p); }
    else if (k === 'h') { g.fillStyle = 'rgba(255,255,255,.6)'; g.fill(p); } }
  g.restore();
};
// cambia los emojis de los textos que aparezcan dentro de .kp (sin tocar datos ni otros juegos)
const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, svg: 1, SVG: 1, OPTION: 1 };
const needs = (v) => { if (!v) return false; RX.lastIndex = 0; let m, hit = false; while ((m = RX.exec(v))) { if (!KEEP.has(m[0].replace(/\uFE0F/g, ''))) { hit = true; break; } } RX.lastIndex = 0; return hit; };
const fixText = (t) => { const v = t.nodeValue; if (!needs(v)) return; const p = t.parentNode; if (!p || SKIP[p.nodeName]) return;
  if (p.nodeName === 'OPTION' || p.nodeName === 'TITLE') { t.nodeValue = KI.plain(v); return; }
  const s = document.createElement('span'); s.innerHTML = KI.emo(v.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])); const f = document.createDocumentFragment(); while (s.firstChild) f.appendChild(s.firstChild); p.replaceChild(f, t); };
KI.fix = (root) => { if (!root) return; if (root.nodeType === 3) return fixText(root); if (root.nodeType !== 1 || SKIP[root.nodeName]) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = []; let n; while ((n = w.nextNode())) list.push(n); list.forEach(fixText);
  if (root.querySelectorAll) root.querySelectorAll('select option').forEach(o => { if (needs(o.textContent)) o.textContent = KI.plain(o.textContent); }); };
const inKp = (n) => { const e = n.nodeType === 1 ? n : n.parentElement; return e && e.closest ? e.closest('.kp') : null; };
let obs = null;
KI.watch = () => { if (obs || !window.MutationObserver || !document.body) return; KI.ensure();
  obs = new MutationObserver((ms) => { for (const m of ms) {
    if (m.type === 'characterData') { if (inKp(m.target)) fixText(m.target); continue; }
    for (const a of m.addedNodes) { if (a.nodeType === 3) { if (inKp(a)) fixText(a); } else if (a.nodeType === 1) { if (inKp(a)) KI.fix(a); else if (a.querySelectorAll) a.querySelectorAll('.kp').forEach(KI.fix); } } } });
  obs.observe(document.body, { childList: true, subtree: true, characterData: true }); document.querySelectorAll('.kp').forEach(KI.fix); };
if (document.body) KI.watch(); else document.addEventListener('DOMContentLoaded', KI.watch);
})();
(function () {
const A = window.ARENA = {};
// ---- tipos: cada uno es fuerte contra 2 y débil contra 2 ----
A.TYPES = {
  agua: { n: 'Agua', e: '💧', c: '#3d8bff', strong: ['fuego', 'tierra'], status: 'empapado' },
  fuego: { n: 'Fuego', e: '🔥', c: '#ff5a2e', strong: ['planta', 'espiritu'], status: 'quemado' },
  planta: { n: 'Planta', e: '🌿', c: '#3cc47c', strong: ['agua', 'tierra'], status: 'enraizado' },
  tierra: { n: 'Tierra', e: '🪨', c: '#b7864b', strong: ['rayo', 'fuego'], status: 'aturdido' },
  rayo: { n: 'Rayo', e: '⚡', c: '#ffc21a', strong: ['agua', 'espiritu'], status: 'paralizado' },
  espiritu: { n: 'Espíritu', e: '👻', c: '#9b6bff', strong: ['planta', 'rayo'], status: 'maldito' }
};
A.mult = (atk, def) => { const T = A.TYPES[atk]; if (T.strong.includes(def)) return 2; if (A.TYPES[def].strong.includes(atk) || atk === def) return .5; return 1; };
A.STATUS = {
  quemado: { n: 'Quemado', e: '🔥', d: 'Pierde 8% de vida cada turno' },
  empapado: { n: 'Empapado', e: '💧', d: 'Velocidad a la mitad' },
  enraizado: { n: 'Enraizado', e: '🌿', d: 'Pierde 6% de vida y la cura el rival' },
  aturdido: { n: 'Aturdido', e: '💫', d: 'Pierde su siguiente turno' },
  paralizado: { n: 'Paralizado', e: '⚡', d: '25% de no poder atacar' },
  maldito: { n: 'Maldito', e: '👻', d: 'Ataque reducido 30%' }
};
// ---- movimientos por tipo: básico, técnica, guardia, poder, definitivo ----
const M = (id, n, t, pow, ki, acc, x) => Object.assign({ id, n, t, pow, ki, acc }, x || {});
A.MOVES = {};
const pools = {
  agua: [M('a1', 'Chapuzón', 'agua', 40, 0, 100), M('a2', 'Ola Burbuja', 'agua', 70, 2, 95, { st: 30 }), M('a3', 'Rocío Sanador', 'agua', 0, 2, 100, { heal: .3 }), M('a4', 'Cascada', 'agua', 110, 4, 90), M('a5', 'Tsunami Abisal', 'agua', 160, 7, 85, { st: 40 })],
  fuego: [M('f1', 'Chispa', 'fuego', 40, 0, 100), M('f2', 'Llamarada', 'fuego', 70, 2, 95, { st: 30 }), M('f3', 'Escudo Ígneo', 'fuego', 0, 1, 100, { buff: 'def' }), M('f4', 'Lanzallamas', 'fuego', 110, 4, 90), M('f5', 'Sol Naciente', 'fuego', 160, 7, 85, { st: 40 })],
  planta: [M('p1', 'Hoja Filo', 'planta', 40, 0, 100), M('p2', 'Esporas', 'planta', 60, 2, 100, { st: 45 }), M('p3', 'Fotosíntesis', 'planta', 0, 2, 100, { heal: .3 }), M('p4', 'Látigo Cepa', 'planta', 110, 4, 90), M('p5', 'Bosque Ancestral', 'planta', 160, 7, 85, { drain: .3 })],
  tierra: [M('t1', 'Pedrada', 'tierra', 40, 0, 100), M('t2', 'Temblor', 'tierra', 70, 2, 90, { st: 25 }), M('t3', 'Muralla', 'tierra', 0, 1, 100, { buff: 'def' }), M('t4', 'Avalancha', 'tierra', 115, 4, 85), M('t5', 'Terremoto Real', 'tierra', 165, 7, 85, { st: 35 })],
  rayo: [M('r1', 'Chispazo', 'rayo', 40, 0, 100), M('r2', 'Trueno', 'rayo', 70, 2, 95, { st: 30 }), M('r3', 'Carga', 'rayo', 0, 1, 100, { buff: 'atk' }), M('r4', 'Rayo Doble', 'rayo', 110, 4, 90), M('r5', 'Tormenta Celestial', 'rayo', 160, 7, 85, { st: 40 })],
  espiritu: [M('e1', 'Susurro', 'espiritu', 40, 0, 100), M('e2', 'Maldición', 'espiritu', 60, 2, 100, { st: 45 }), M('e3', 'Velo Astral', 'espiritu', 0, 1, 100, { buff: 'def' }), M('e4', 'Bola Sombra', 'espiritu', 110, 4, 90), M('e5', 'Loto Eterno', 'espiritu', 160, 7, 85, { heal: .25 })]
};
Object.values(pools).flat().forEach(m => A.MOVES[m.id] = m);
A.POOLS = pools;
// técnicas secretas (se aprenden ofreciendo un goshuin especial)
A.SECRETS = {
  exam: M('s_exam', 'Sello del Maestro', 'neutro', 130, 5, 100, { sure: 1, d: 'Nunca falla y no le afectan las resistencias' }),
  talk: M('s_talk', 'Voz del Equipo', 'neutro', 0, 3, 100, { heal: .3, buff: 'atk', d: 'Cura 30% y sube el ataque' }),
  ach: M('s_ach', 'Estrella de la Fortuna', 'neutro', 90, 3, 100, { crit: .6, d: '60% de golpe crítico' })
};
Object.values(A.SECRETS).forEach(m => A.MOVES[m.id] = m);
// técnicas de dojo: el segundo ataque extra, se gana con minutos de práctica
A.DOJO_COST = 60;
A.DOJO = {
  agua: M('d_agua', 'Remolino Dragón', 'agua', 130, 5, 90, { st: 30, d: 'Técnica de dojo' }),
  fuego: M('d_fuego', 'Fénix Ardiente', 'fuego', 125, 5, 90, { drain: .2, d: 'Técnica de dojo: recupera vida' }),
  planta: M('d_planta', 'Raíz Vital', 'planta', 120, 5, 95, { drain: .35, d: 'Técnica de dojo: roba vida' }),
  tierra: M('d_tierra', 'Puño Montaña', 'tierra', 140, 5, 85, { d: 'Técnica de dojo' }),
  rayo: M('d_rayo', 'Relámpago Veloz', 'rayo', 115, 4, 100, { d: 'Técnica de dojo' }),
  espiritu: M('d_espiritu', 'Danza Espectral', 'espiritu', 125, 5, 95, { st: 40, d: 'Técnica de dojo' })
};
Object.values(A.DOJO).forEach(m => A.MOVES[m.id] = m);
// ---- especies: 6 formas; la 6ª es legendaria ----
A.CAPS = [10, 20, 30, 40, 50, 60];             // nivel máximo de cada forma
A.COST = [3, 5, 8, 12, 20];                    // goshuin para pasar a la forma siguiente (48 en total)
A.FORM_MULT = [1, 1.18, 1.38, 1.6, 1.85, 2.2];
A.FORM_NAMES = ['Cría', 'Joven', 'Guerrero', 'Campeón', 'Maestro', 'Legendario'];
A.SPECIES = [
  { id: 'puri', t: 'agua', zone: 'starter', base: { hp: 60, atk: 45, def: 60, spd: 45 }, passive: ['Rocío', 'El aliado activo se cura 4% cada turno'],
    forms: ['Puri', 'Purizo', 'Puripúas', 'Glaciarpuri', 'Fortaleza Puri', 'Puri Abisal'] },
  { id: 'gobi', t: 'tierra', zone: 'starter', base: { hp: 55, atk: 60, def: 50, spd: 45 }, passive: ['Grito de guerra', 'El aliado activo pega 10% más fuerte'],
    forms: ['Gobi', 'Gobi Espadín', 'Gobrutus', 'Ogrón', 'Gran Gobi Sabio', 'Gobi Rey Dorado'] },
  { id: 'seti', t: 'planta', zone: 'starter', base: { hp: 58, atk: 50, def: 52, spd: 50 }, passive: ['Esporas', 'Los ataques del aliado pueden enraizar (10%)'],
    forms: ['Seti', 'Setilla', 'Setipulpo', 'Micoloso', 'Seta Fantasma', 'Seti Ancestral'] },
  { id: 'rai', t: 'rayo', zone: 0, base: { hp: 50, atk: 58, def: 42, spd: 70 }, passive: ['Viento rápido', 'El aliado activo es 10% más veloz'],
    forms: ['Rai', 'Raiko', 'Raijū', 'Raitora', 'Raijin', 'Raijin Celestial'] },
  { id: 'quetzi', t: 'planta', zone: 1, base: { hp: 52, atk: 55, def: 48, spd: 65 }, passive: ['Plumas de jade', '+1 Ki al inicio de la pelea'],
    forms: ['Quetzi', 'Quetzal', 'Serpiplumas', 'Quetzalón', 'Serpiente Solar', 'Quetzal Eterno'] },
  { id: 'drako', t: 'fuego', zone: 2, base: { hp: 55, atk: 66, def: 50, spd: 50 }, passive: ['Brasas', 'Los ataques del aliado pueden quemar (10%)'],
    forms: ['Drako', 'Drakito', 'Draconte', 'Wyverno', 'Gran Dragón', 'Dragón Carmesí'] },
  { id: 'khepri', t: 'fuego', zone: 3, base: { hp: 62, atk: 52, def: 62, spd: 38 }, passive: ['Sol del desierto', 'El aliado activo resiste 10% más'],
    forms: ['Khepri', 'Escarabol', 'Solarabajo', 'Faraón Escarabajo', 'Khepri Sol', 'Khepri Dorado'] },
  { id: 'koral', t: 'agua', zone: 4, base: { hp: 72, atk: 45, def: 66, spd: 32 }, passive: ['Arrecife', 'Al entrar, el aliado se cura 10%'],
    forms: ['Koral', 'Koralito', 'Tortucoral', 'Arrecifón', 'Isla Viviente', 'Koral Perla'] },
  { id: 'loto', t: 'espiritu', zone: 5, base: { hp: 64, atk: 50, def: 56, spd: 45 }, passive: ['Calma', 'El aliado activo no puede ser maldito ni aturdido'],
    forms: ['Lotín', 'Lotofante', 'Elefante Loto', 'Guardián Loto', 'Mahaloto', 'Loto Celestial'] },
  { id: 'aurora', t: 'rayo', zone: 6, base: { hp: 56, atk: 62, def: 46, spd: 62 }, passive: ['Aurora', 'Los ataques del aliado pueden paralizar (10%)'],
    forms: ['Lumi', 'Lobaurora', 'Aurorlobo', 'Lobo Boreal', 'Fenrir Aurora', 'Aurora Eterna'] }
];
// tipos de habilidad de banca de las 10 primeras
const PK = { puri: 'heal', gobi: 'atk', seti: 'st:enraizado', rai: 'spd', quetzi: 'ki', drako: 'st:quemado', khepri: 'def', koral: 'enter', loto: 'calm', aurora: 'st:paralizado' };
A.SPECIES.forEach(s => s.pk = PK[s.id]);
const PASS = { heal: (n) => [n, 'El aliado activo se cura 4% cada turno'], atk: (n) => [n, 'El aliado activo pega 10% más fuerte'], spd: (n) => [n, 'El aliado activo es 10% más veloz'],
  def: (n) => [n, 'El aliado activo resiste 10% más'], enter: (n) => [n, 'Al entrar, el aliado se cura 10%'], calm: (n) => [n, 'El aliado activo no puede ser maldito ni aturdido'], ki: (n) => [n, '+1 Ki al inicio de la pelea'],
  'st:quemado': (n) => [n, 'Los ataques del aliado pueden quemar (10%)'], 'st:enraizado': (n) => [n, 'Los ataques del aliado pueden enraizar (10%)'], 'st:paralizado': (n) => [n, 'Los ataques del aliado pueden paralizar (10%)'],
  'st:empapado': (n) => [n, 'Los ataques del aliado pueden empapar (10%)'], 'st:maldito': (n) => [n, 'Los ataques del aliado pueden maldecir (10%)'] };
// temporada 1: una criatura por país del Camino (se gana al terminar cada unidad, en orden) y 2 guardianes de la Torre
// [id, tipo, país, [vida, ataque, defensa, velocidad], habilidad, nombre de la habilidad, formas]
const NEW = [
  ['koi', 'agua', 'Japón', [56, 58, 48, 54], 'heal', 'Cascada', ['Koi', 'Koiri', 'Koigan', 'Koiryū', 'Ryūmon', 'Koi Celestial']],
  ['haetae', 'tierra', 'Corea del Sur', [62, 50, 64, 40], 'def', 'Guardián', ['Hae', 'Haeti', 'Haetae', 'Haetaego', 'Guardián Haetae', 'Haetae de Jade']],
  ['kirin', 'rayo', 'China', [52, 56, 46, 66], 'spd', 'Paso de nube', ['Lin', 'Linli', 'Qilin', 'Qilin Trueno', 'Qilin Imperial', 'Qilin Dorado']],
  ['takhi', 'tierra', 'Mongolia', [54, 62, 46, 58], 'atk', 'Galope', ['Takhi', 'Takhito', 'Corcel Estepa', 'Takhirón', 'Khan Takhi', 'Takhi Eterno']],
  ['nhai', 'planta', 'Vietnam', [58, 52, 54, 52], 'st:enraizado', 'Arrozal', ['Nhái', 'Nhaito', 'Rana Arrozal', 'Ranarroz', 'Rey Monzón', 'Nhái de Jade']],
  ['naga', 'agua', 'Tailandia', [60, 54, 56, 46], 'enter', 'Río sagrado', ['Nagi', 'Nagito', 'Naga', 'Naga Real', 'Naga del Mekong', 'Naga Áureo']],
  ['tarsi', 'espiritu', 'Filipinas', [52, 54, 50, 60], 'calm', 'Ojos de luna', ['Tarsi', 'Tarsito', 'Tarsiluz', 'Tarsombra', 'Ojo de Luna', 'Tarsi Estelar']],
  ['ajolo', 'agua', 'México', [64, 48, 58, 46], 'heal', 'Regenerar', ['Ajolo', 'Ajolito', 'Axolotl', 'Axolotón', 'Xólotl', 'Ajolote Divino']],
  ['alpi', 'tierra', 'Perú', [66, 46, 62, 42], 'def', 'Lana andina', ['Alpi', 'Alpaquita', 'Alpaca', 'Alpacón', 'Alpaca Inca', 'Alpaca de Oro']],
  ['jagu', 'planta', 'Brasil', [52, 64, 46, 58], 'atk', 'Selva', ['Jagu', 'Jaguito', 'Jaguar Selva', 'Jaguarón', 'Rey Amazonas', 'Jaguar Esmeralda']],
  ['quirqui', 'tierra', 'Argentina', [60, 50, 68, 38], 'enter', 'Caparazón', ['Pichi', 'Quirquincho', 'Armadillo', 'Armadurón', 'Coloso Pampa', 'Armadillo Titán']],
  ['thundi', 'rayo', 'Estados Unidos', [52, 64, 44, 60], 'st:paralizado', 'Tormenta', ['Thundi', 'Thunderito', 'Ave Trueno', 'Tormentaro', 'Ave del Trueno', 'Thunder Eterno']],
  ['alci', 'planta', 'Canadá', [64, 56, 56, 40], 'atk', 'Arce', ['Alci', 'Alcito', 'Alce Bosque', 'Alcerón', 'Rey Boreal', 'Alce de Arce']],
  ['zunzu', 'rayo', 'Cuba', [46, 56, 42, 72], 'spd', 'Zumbido', ['Zunzu', 'Zunzunito', 'Colibrí', 'Colibrayo', 'Zunzún Real', 'Colibrí Prisma']],
  ['nessi', 'agua', 'Reino Unido', [66, 52, 58, 40], 'enter', 'Lago profundo', ['Nessi', 'Nessito', 'Lagonés', 'Nessaurio', 'Guardián del Lago', 'Nessi Abismal']],
  ['galo', 'fuego', 'Francia', [52, 60, 48, 56], 'st:quemado', 'Amanecer', ['Galo', 'Gallito', 'Gallo Galo', 'Gallorrey', 'Fénix Galo', 'Gallo Solar']],
  ['vesu', 'fuego', 'Italia', [56, 64, 52, 44], 'atk', 'Volcán', ['Vesu', 'Vesuvito', 'Salamandra', 'Salamagma', 'Vesuvio', 'Salamandra Ígnea']],
  ['linci', 'espiritu', 'España', [50, 60, 46, 60], 'st:maldito', 'Sombra lunar', ['Linci', 'Lincito', 'Lince', 'Lincerón', 'Lince Lunar', 'Lince de Plata']],
  ['eulo', 'espiritu', 'Alemania', [56, 52, 56, 52], 'calm', 'Bosque Negro', ['Eulo', 'Euli', 'Búho Negro', 'Buhombra', 'Búho del Bosque', 'Búho Lunar']],
  ['pegi', 'rayo', 'Grecia', [54, 58, 48, 60], 'ki', 'Olimpo', ['Pegi', 'Pegasito', 'Pegaso', 'Pegatrueno', 'Pegaso Olímpico', 'Pegaso Áureo']],
  ['tuli', 'planta', 'Países Bajos', [60, 48, 58, 50], 'heal', 'Polen', ['Tuli', 'Tulito', 'Tulipán', 'Tulipardo', 'Molino Floral', 'Tulipán Arcoíris']],
  ['basti', 'espiritu', 'Egipto', [58, 54, 60, 44], 'def', 'Arena sagrada', ['Basti', 'Bastito', 'Gato del Nilo', 'Esfingato', 'Esfinge', 'Esfinge Dorada']],
  ['fenni', 'fuego', 'Marruecos', [48, 58, 44, 66], 'spd', 'Dunas', ['Fenni', 'Fennito', 'Fénec', 'Fenecario', 'Fénec del Sahara', 'Fénec Solar']],
  ['duma', 'rayo', 'Kenia', [50, 62, 42, 66], 'st:paralizado', 'Sabana', ['Duma', 'Dumita', 'Guepardo', 'Guepardrayo', 'Duma Veloz', 'Guepardo Relámpago']],
  ['twiga', 'planta', 'Tanzania', [66, 50, 54, 46], 'heal', 'Acacia', ['Twiga', 'Twiguita', 'Jirafa', 'Jirafón', 'Twiga del Kilimanjaro', 'Jirafa Celeste']],
  ['rino', 'tierra', 'Sudáfrica', [62, 62, 58, 34], 'atk', 'Embestida', ['Rino', 'Rinito', 'Rinoceronte', 'Rinoroca', 'Rino Coloso', 'Rino Diamante']],
  ['anka', 'fuego', 'Turquía', [54, 60, 46, 56], 'st:quemado', 'Ala de fuego', ['Anki', 'Ankito', 'Ave Anka', 'Ankafuego', 'Anka Real', 'Anka Esmeralda']],
  ['ori', 'tierra', 'Jordania', [58, 56, 56, 46], 'def', 'Roca rosa', ['Ori', 'Orito', 'Órix', 'Órix de Petra', 'Guardián del Desierto', 'Órix de Rubí']],
  ['kangu', 'tierra', 'Australia', [58, 60, 48, 50], 'atk', 'Salto', ['Kangu', 'Kanguito', 'Canguro', 'Canguroca', 'Rey del Outback', 'Canguro Solar']],
  ['kiwi', 'planta', 'Nueva Zelanda', [56, 50, 56, 54], 'ki', 'Helecho', ['Kiwi', 'Kiwito', 'Kiwi Helecho', 'Kiwirón', 'Guardián Helecho', 'Kiwi Plateado']],
  ['manti', 'agua', 'Fiyi', [56, 52, 52, 56], 'st:empapado', 'Marea', ['Manti', 'Mantito', 'Manta', 'Mantaraya', 'Manta Celeste', 'Manta de Coral']],
  ['komo', 'fuego', 'Indonesia', [62, 62, 52, 40], 'atk', 'Isla de fuego', ['Komo', 'Komito', 'Komodo', 'Komodragón', 'Rey Komodo', 'Komodo Volcánico']],
  ['pari', 'espiritu', 'Papúa Nueva Guinea', [52, 54, 48, 62], 'ki', 'Danza', ['Pari', 'Parito', 'Ave del Paraíso', 'Paradisa', 'Danza Paraíso', 'Ave Paraíso Prisma']],
  ['baghi', 'fuego', 'India', [56, 64, 48, 52], 'atk', 'Rugido', ['Baghi', 'Baghito', 'Tigre de Bengala', 'Tigrefuego', 'Rey Bengala', 'Tigre Real Ígneo']],
  ['pandi', 'planta', 'Nepal', [58, 52, 54, 52], 'heal', 'Bambú', ['Pandi', 'Pandito', 'Panda Rojo', 'Pandarce', 'Guardián del Himalaya', 'Panda Rojo Ancestral']],
  ['mayu', 'espiritu', 'Sri Lanka', [54, 56, 50, 56], 'calm', 'Plumas', ['Mayu', 'Mayito', 'Pavo Real', 'Pavoluz', 'Mayura', 'Pavo Real Celeste']],
  ['lundi', 'agua', 'Islandia', [54, 54, 52, 56], 'st:empapado', 'Mar helado', ['Lundi', 'Lundito', 'Frailecillo', 'Frailemar', 'Lundi del Hielo', 'Frailecillo Glaciar']],
  ['trolli', 'tierra', 'Noruega', [70, 54, 62, 30], 'enter', 'Fiordo', ['Trolli', 'Trollito', 'Trol de Musgo', 'Trolroca', 'Trol de la Montaña', 'Trol Ancestral']],
  ['hoo', 'fuego', 'Torre · piso 10', [58, 62, 50, 56], 'ki', 'Llama eterna', ['Hō', 'Hōchi', 'Ave Hōō', 'Hōōgami', 'Hōō Imperial', 'Hōō Eterno']],
  ['levi', 'agua', 'Torre · piso 25', [66, 60, 58, 42], 'heal', 'Abismo', ['Levi', 'Levito', 'Leviatán', 'Leviathor', 'Señor del Mar', 'Leviatán Abisal']]
];
// solo entran al juego las que ya tienen sus 6 dibujos
A.READY = new Set(['koi', 'haetae', 'kirin', 'takhi', 'nhai', 'naga', 'tarsi', 'ajolo', 'alpi', 'jagu', 'quirqui', 'thundi', 'alci', 'zunzu', 'nessi', 'galo', 'vesu', 'linci', 'eulo', 'pegi', 'tuli', 'basti', 'fenni', 'duma', 'twiga', 'rino', 'anka', 'ori', 'kangu', 'kiwi', 'manti', 'komo', 'pari', 'baghi', 'pandi', 'mayu', 'lundi', 'trolli', 'hoo', 'levi']);
NEW.forEach(([id, t, from, b, pk, pn, forms], k) => {
  if (!A.READY.has(id)) return;
  const sp = { id, t, from, base: { hp: b[0], atk: b[1], def: b[2], spd: b[3] }, pk, passive: PASS[pk](pn), forms };
  if (k < 38) sp.unit = k; else sp.tower = k === 38 ? 10 : 25;
  A.SPECIES.push(sp);
});
A.SEASON_SIZE = 50;
// equilibrio: todas las especies tienen el mismo total de estadísticas (216); cambia solo el estilo
A.SPECIES.forEach(s => { const b = s.base, t = b.hp + b.atk + b.def + b.spd; for (const k in b) b[k] = Math.round(b[k] * 216 / t * 10) / 10; });
// enemigos genéricos de las Hordas: no son coleccionables ni salen en el Kotodex, así no se revelan criaturas sin desbloquear
A.MINIONS = [
  ['brote', 'planta', 'Brote Zombi', [52, 50, 56, 58]], ['lodo', 'agua', 'Lodito', [62, 46, 62, 46]], ['hongo', 'espiritu', 'Hongo Sombra', [50, 58, 48, 60]],
  ['chispa', 'fuego', 'Chispón', [48, 62, 46, 60]], ['roca', 'tierra', 'Rocalín', [60, 50, 66, 40]], ['zumbi', 'rayo', 'Zumbido', [46, 58, 44, 68]],
  ['reybrote', 'planta', 'Rey Brote', [70, 62, 62, 40]]
].map(([id, t, n, b]) => ({ id, t, minion: true, boss: id === 'reybrote', base: { hp: b[0], atk: b[1], def: b[2], spd: b[3] }, pk: 'atk', passive: ['Horda', 'Enemigo de las Hordas'], forms: [n, n, n, n, n, n] }));
// Villano de la semana: jefe que toda la familia golpea durante la semana (vida compartida)
A.VILLAINS = [
  ['mudoni', 'espiritu', 'Mudoni, el Oni del Silencio', 'Se roba las palabras de quien deja de practicar.', [82, 64, 58, 40]],
  ['olvidra', 'agua', 'Olvidra, la Bestia del Olvido', 'Borra de tu memoria todo lo que no repasas.', [86, 56, 62, 38]],
  ['ruidon', 'tierra', 'Ruidón, el Gólem del Ruido', 'Hace tanto ruido que nadie entiende a nadie.', [88, 60, 66, 30]],
  ['enredo', 'fuego', 'Enredo, el Dragón de las Frases', 'Enreda las frases hasta que nadie las entiende.', [78, 68, 54, 48]]
].map(([id, t, n, d, b]) => ({ id, t, minion: true, villain: true, boss: true, desc: d, base: { hp: b[0], atk: b[1], def: b[2], spd: b[3] }, pk: 'atk', passive: ['Villano', 'Jefe de la semana'], forms: [n, n, n, n, n, n] }));
A.MINIONS.push(...A.VILLAINS);
A.RAID_DAY = 3;      // ataques al villano por persona y día
A.RAID_TURNS = 8;    // turnos por ataque; luego el villano se retira
A.RAID_FIN = .45;    // Golpe Kotodama: 45 puntos de vida
A.RAID_BASE = 6000;  // vida de la primera semana (unos 30 ataques de ~200) (100 = una criatura de tu nivel)
// la semana empieza el lunes 00:00 hora de Japón
A.weekKey = (t = Date.now()) => { const d = new Date(t + 9 * 3600e3), dow = (d.getUTCDay() + 6) % 7; return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - dow)).toISOString().slice(0, 10); };
A.weekEnd = (wk) => Date.parse(wk + 'T00:00:00+09:00') + 7 * 864e5;
A.weekNo = (wk) => Math.round((Date.parse(wk) - Date.parse('2026-12-14')) / (7 * 864e5));
A.villainOf = (wk) => A.VILLAINS[((A.weekNo(wk) % 4) + 4) % 4];
A.raidHP = (wk) => Math.round(A.RAID_BASE * (1 + .1 * Math.min(10, Math.max(0, A.weekNo(wk)))) / 50) * 50;
A.raidOf = (Q, wk) => (((Q && Q.arena) || {}).raid || {})[wk] || {};
A.raidTotal = (wk) => { const seen = new Set(); let t = 0; Object.values(K.state.profiles || {}).forEach(Q => { if (!Q || seen.has(Q.id)) return; seen.add(Q.id); t += A.raidOf(Q, wk).pts || 0; }); return t; };
A.raidMine = (P, wk) => { const a = A.st(P); a.raid = a.raid || {}; const ks = Object.keys(a.raid).sort(); while (ks.length > 6) delete a.raid[ks.shift()]; return a.raid[wk] = a.raid[wk] || { pts: 0, hits: 0, days: {} }; };
A.sp = (id) => A.SPECIES.find(s => s.id === id) || A.MINIONS.find(s => s.id === id);
// movimientos que conoce según la forma
A.movesFor = (c) => { const p = pools[A.sp(c.sp).t]; const n = [2, 3, 4, 5, 5, 5][c.f]; const ms = p.slice(0, n).map(m => m.id); if (c.dojo) ms.push(c.dojo); if (c.secret) ms.push(c.secret); return ms; };
A.stats = (c) => { const s = A.sp(c.sp), k = A.FORM_MULT[c.f] * (1 + c.lv / 18); return { hp: Math.round(s.base.hp * 1.6 * k + 15), atk: Math.round(s.base.atk * k), def: Math.round(s.base.def * k), spd: Math.round(s.base.spd * k) }; };
A.xpNext = (lv) => 20 + lv * 9;
// Dos evoluciones sin láminas de reacción. Dibujar su silueta completa para
// los poderes y dejar los ojos en la zona superior del recorte de combate.
// Solo se generan al pedirlas. Los ocho dibujos no hacen peticiones de red.
const gestosArena = new Map();
const gestoPropio = (id, gesto) => {
  const llave = id + gesto;
  if (gestosArena.has(llave)) return gestosArena.get(llave);
  const dragon = id === 'drako2', golpe = gesto === 'atk', feliz = gesto === 'joy';
  const dolor = gesto === 'hurt', cansado = gesto === 'tired';
  const contorno = dragon ? '#512037' : '#372456';
  const giro = feliz ? -7 : dolor ? 9 : golpe ? 6 : -4;
  const alza = feliz ? -4 : dolor ? 4 : cansado ? 8 : 0;
  const brazo = feliz ? -71 : golpe ? -32 : dolor ? 19 : 52;
  const grad = (id,a,b,c) => '<linearGradient id="'+id+'" x2="32%" y2="100%"><stop stop-color="'+a+'"/><stop offset=".55" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>';
  const d = (p, color, borde=contorno, ancho=1.65) =>
    '<path d="'+p+'" fill="'+color+'" stroke="'+borde+'" stroke-width="'+ancho+'"/>';
  const el = (x,y,rx,ry,c) => '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>';
  const grupo = (t, hijos) => '<g transform="'+t+'">'+hijos+'</g>';
  const par = fn => [1,-1].map(lado => grupo('translate(80 0) scale('+lado+' 1)',fn(lado))).join('');
  const piel = 'url(#piel)', oro = 'url(#oro)', marfil = 'url(#marfil)';
  const fondo = grad('piel',...(dragon ? ['#ff9c50','#ee4326','#a3123c'] : ['#f8e5ff','#b99ae3','#7360aa'])) +
    grad('oro','#fff7ad','#f5aa38','#b65324') + grad('marfil','#fffdf5','#ffdf8f','#e98a3c') +
    grad('ala','#fff7aa','#ff9b35','#cc3437') + grad('cuerno','#88525b','#402538','#251a31') +
    grad('rosa','#ffecff','#ff9dbe','#c65e9d') + grad('iris','#1c1429','#412242',dragon?'#f89324':'#b278ff');
  const luz = '#fffaf0';
  const ojo = par(lado => {
    const x=20, y=57;
    let ojo;
    if (feliz || (dolor && lado===1)) {
      ojo = d(feliz ? 'M11 59Q19 43 29 58Q20 51 11 61Z' : 'M12 52L28 56L12 62L21 56Z',contorno);
    } else if (cansado) {
      ojo = d('M10 56Q18 63 29 56Q18 69 10 56',contorno) + d('M14 64q5 3 10 0','none','#8e5675',1);
    } else {
      ojo = el(x,y,10.8,12,'#572343') + el(x,y,9.8,10.8,luz) +
        el(x-1.5,y,7.6,10.4,'url(#iris)') + el(x-1.2,y-1,5.6,7.5,'#211527') +
        el(x-1.5-2.6*lado,y-4.3,3.2,3.3,'white') + el(x-2.1+2.7*lado,y+3.1,1.25,1.35,'#fff3af');
    }
    const ceja = golpe ? 'M6 52Q14 42 32 40L30 43Q17 46 8 55Z' :
      feliz ? 'M12 45Q20 36 28 43Q19 40 12 46Z' : 'M9 41Q20 50 29 46Q19 52 9 44Z';
    return el(26,70,8,3.7,dragon?'#f85c50':'#fa97b0') + ojo + d(ceja,contorno,contorno,.8);
  });
  const boca = cansado ? d('M73 83Q80 77 87 83','none',contorno,2.3) :
    dolor ? d('M69 81Q78 72 91 80L89 85Q78 80 69 84Z',luz) :
    d('M63 77Q80 83 97 77Q94 95 80 95Q65 94 63 77Z','#481929') +
    d('M70 89Q80 82 90 89Q80 98 70 89Z','#ff8898','none') +
    d('M66 78l3 7 4-5M87 80l4 5 3-7',luz,'none');
  const patas = par(lado => grupo('translate(20 '+(feliz&&lado<0?'-5':'0')+')',
    d('M-14 121Q0 111 10 124L13 138Q22 149 8 151H-9Q-17 149-13 141Z',piel) +
    [0,6,12].map(x=>el(x-3,146,2.7,3.1,marfil)).join('')));
  const cuerpo = d('M45 124Q45 94 76 83Q114 85 115 124Q113 145 80 146Q46 145 45 124Z',piel);
  const brazos = par(lado => grupo('translate(27 108) rotate('+(brazo + (lado>0&&golpe?18:0))+')',
    d('M-3-9Q9-12 18-9C27-13 31-6 29 0Q31 12 18 10L2 9Q-4 4-3-9',piel) +
    [-5,0,5].map(y=>el(25,y,2.25,1.75,marfil)).join('') +
    (dragon ? d('M4-6Q14-9 18-5','none','#ffad65',2) : d('M13-9Q18 0 13 9L18 10Q23 0 18-9Z',oro))));
  let cara, silueta;
  if (dragon) {
    const cola = d('M65 125Q29 146 17 112Q17 143 54 145L72 140Z',piel) +
      d('M16 119Q0 112 12 95Q12 104 16 103Q23 94 15 82Q37 97 25 114Z','url(#ala)') +
      d('M15 117Q9 112 18 104Q17 109 22 108Q23 113 18 118Z',luz,'none');
    const alas = par(()=>grupo('translate(38 99) rotate('+(feliz?-18:cansado?17:1)+')',
      d('M-9 13Q5-18 32-38Q28-5 39 10Q23 3 18 18Q9 8 0 20Z',piel) +
      d('M1 13Q15-12 29-30Q28-4 35 6Q22 2 18 14Q10 6 1 13Z','url(#ala)','#af3540',1) +
      d('M18 14Q20-9 29-30','none','#ac3544',1.6)));
    silueta = cola + alas + patas + cuerpo + d('M70 101Q52 136 78 143Q104 139 90 101Z',marfil) +
      [113,123,133].map(y=>d('M66 '+y+'q13 5 26 0','none','#d27d43',1.4)).join('') + brazos;
    cara = par(()=>d('M23 46Q31 21 48 21Q58 20 54 9Q74 27 50 32Q39 32 38 47Z','url(#cuerno)') +
      d('M36 40Q50 30 63 35L56 44L62 45Q52 61 33 57Z',piel) +
      d('M36 49Q46 39 56 39Q50 51 39 52Z','url(#ala)','none')) +
      d('M38 67Q35 44 54 33L48 25L66 29L74 12L84 24L95 16L98 30Q129 35 121 70Q116 93 81 95Q48 95 38 67Z',piel) +
      d('M72 28L75 20L81 27L89 25Q81 34 80 42Z',oro,'none') +
      d('M49 73Q54 61 68 66Q80 60 92 66Q110 62 111 77Q106 99 80 99Q55 98 49 73Z',marfil) +
      ojo + el(74,71,2,1.5,'#953d29') + el(86,71,2,1.5,'#953d29') + boca;
  } else {
    const orejas = par(()=>grupo('translate(32 48) rotate('+(feliz?-15:cansado?22:0)+')',
      d('M-4-12Q18-40 39-21Q50-6 38 20Q24 45 2 32L-10 10Z',piel) +
      d('M-2-4Q16-30 34-18Q47-1 29 22Q18 37 1 21Z','url(#rosa)','#805398',1) +
      d('M11-6Q24-17 34-9M14 0Q28-7 34-1','none','#ffdbeb',2)));
    silueta = patas + cuerpo + brazos + d('M47 101Q80 129 113 101L111 113Q80 141 49 113Z',oro) +
      par(()=>[11,21].map((x,i)=>el(x,128-i*5,3,4,i?'#ff8889':'#90f2fd')).join('')) +
      d('M72 124L80 116L88 124L80 137Z','url(#rosa)');
    const trompa = feliz ? 'M71 71Q67 36 76 31Q87 22 90 33Q91 39 83 41L88 73Z' :
      golpe ? 'M71 72Q67 98 101 89Q111 86 111 98Q103 110 77 99Q64 92 71 72L89 72Z' :
      'M70 69Q72 116 90 112Q103 108 95 98Q87 98 88 103L90 69Z';
    cara = orejas + d('M39 56Q38 22 80 19Q120 20 121 55L117 79Q107 100 80 100Q42 97 39 56Z',piel) +
      d('M57 28Q80 18 103 28L99 32Q80 27 61 32Z',oro) +
      d('M67 30Q80 32 80 42Q79 33 93 30Q91 43 80 45Q69 43 67 30Z',oro) +
      d('M73 29L80 14L87 29L80 38Z','url(#rosa)') + el(78,26,2.4,3,luz) +
      ojo + boca + par(()=>d('M19 77Q26 102 34 70Q35 100 21 92Q15 88 15 79Z',oro)) +
      d(trompa,piel) + (feliz ? el(81,32,4,2.5,'#79447f') :
        d('M76 79Q81 81 86 78M77 85Q82 87 87 84','none','#9167b2',1.4));
  }
  const animo = cansado || dolor ? d('M128 31Q112 51 127 52Q138 51 128 31Z','#73deff') + el(125,46,2,2,luz) :
    par(()=>d('M47 65L49 72L55 74L49 77L47 84L45 77L39 74L45 72Z',oro,'none'));
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="384" height="384" viewBox="0 0 160 160" stroke-linejoin="round" stroke-linecap="round"><defs>'+fondo+'</defs>'+
    silueta + grupo('translate(0 '+alza+') rotate('+giro+' 80 70)',cara) + animo + '</svg>';
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg).replace(/'/g,'%27');
  gestosArena.set(llave,url);
  return url;
};
A.face = (c, e) => {
  const id = c.sp + (A.MINIONS.some(m=>m.id===c.sp) ? 0 : c.f);
  if ((id === 'drako2' || id === 'loto3') && ['atk','hurt','joy','tired'].includes(e)) return gestoPropio(id,e);
  return `img/arena/expr/${id}_${e}.webp`;
};
A.img = (c) => `img/arena/${c.sp}${A.MINIONS.some(m => m.id === c.sp) ? 0 : c.f}.webp`;
A.imgOf = (sp, f) => `img/arena/${sp}${f}.webp`;
A.kOf = (c) => A.FORM_MULT[c.f] * (1 + c.lv / 18);
A.formFor = (lv) => { for (let f = 0; f < 6; f++) if (lv <= A.CAPS[f]) return f; return 5; };
// rangos de movimiento por entrenamiento extra
// 10 rangos por poder; cada rango cuesta más minutos extra de práctica (entrenamiento en el dojo)
A.RANK_COST = [15, 25, 40, 60, 85, 115, 150, 190, 240];
A.RANKS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
A.rankPow = (r) => 1 + 0.08 * Math.min(9, r || 0);
})();
