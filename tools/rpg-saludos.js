// Desde la raíz: node tools/rpg-saludos.js. No necesita DOM ni recursos externos.
// El pintor real usa ImageData. El doble sólo recoge los píxeles y la referencia
// al original cuando se pide el espejo. No comprueba la composición del navegador.
'use strict';
const leer = ruta => require('node:fs').readFileSync(require('node:path').join(__dirname, '..', ruta), 'utf8');
const verificar = (cond, motivo) => { if (!cond) throw Error(motivo); };
const window = { K: {}, addEventListener() {} };
class ImageData { constructor(datos) { this.data = datos; } }
const document = {
  createElement() {
    const lienzo = {
      getContext: () => ({
        putImageData: img => { lienzo.data = img.data; },
        translate() {}, scale() {},
        drawImage: src => { lienzo.espejoDe = src; }
      })
    };
    return lienzo;
  }
};
const mapa = leer('rpg-mapa.js');
for (const codigo of [leer('rpg-pixel.js'), mapa, leer('rpg-mapa-ciudad.js')]) {
  new Function('window', 'document', 'ImageData', 'addEventListener', codigo)(window, document, ImageData, () => {});
}
const K = window.K, M = K.rpgMapa, hero = { x: 200, y: 0 };
M._dbg = { hero, view: { a: 0 } };
const kit = M.kit({ H: M.H, ART: M.ART, ramp: K.rpgPx.ramp, mkSpr: M.mkSpr, roof: M.roof, SX: K.rpgPx.SX });
let distintos = 0;
for (const rol of Object.keys(kit.LOOK)) {
  const fr = kit.npcFrames(rol);
  verificar(fr === kit.npcFrames(rol), 'Caché de ' + rol);
  for (const s of [fr.bienvenida.lado, fr.bienvenida.frente]) {
    verificar(s.idle[0] === s.idle.at(-1), 'Cierre de ' + rol);
    const poses = new Set(s.idle);
    verificar(poses.size >= 5, 'Faltan poses de ' + rol);
    for (const pose of poses) {
      const cv = pose.r;
      verificar(cv === pose.r && cv === pose.l.espejoDe, 'Espejo de ' + rol);
      verificar(cv.data.length === 72*72*4, 'Tamaño de ' + rol);
      let x0 = 72, x1 = 0, y0 = 72, y1 = 0;
      for (let j=0; j<72*72; j++) if (cv.data[4*j+3]) {
        x0 = Math.min(x0,j%72); x1 = Math.max(x1,j%72);
        y0 = Math.min(y0,j/72|0); y1 = Math.max(y1,j/72|0);
      }
      verificar(x0 > 0 && x1 < 68 && y0 > 0 && y1 === 66, 'Recorte o pies despegados de ' + rol);
      distintos++;
    }
  }
}

// Una bienvenida por visita. La charla y la caminata interrumpen el gesto.
for (const fps of [30,60,120]) {
  const fr = kit.npcFrames('nina'), a = { id: 'nina', x: 0, y: 0, face: 1, t: 0, fr };
  const lado = fr.bienvenida.lado, frente = fr.bienvenida.frente;
  let actual, visita = 0, anterior;
  const vistos = new Set();
  kit.prepararNpc(a, function () {
    actual = this.fr;
    if (actual === lado) {
      if (anterior !== lado) visita++;
      vistos.add(actual.idle[Math.floor(this.t*1.5)]);
    }
    anterior = actual;
  });
  const ver = (x,t) => { hero.x = x; a.draw(null, 0, 0, t); };
  for (let i=0; i<3*fps; i++) ver(i < fps ? 46 : 60 + 7*Math.sin(i), i/fps);
  verificar(visita === 1 && vistos.size === new Set(lado.idle).size && !vistos.has(undefined), 'Umbral a ' + fps);
  ver(90, 3); ver(46, 3.1);
  verificar(visita === 2, 'Regreso a ' + fps);
  kit.conversarNpc(a,hero); ver(46, 3.3);
  verificar(actual === fr && a.talking, 'Conversación');
  a.talking = 0; ver(90, 4); ver(0, 4.1); ver(0, 4.4);
  verificar(actual === frente, 'Bienvenida frontal');
  a.moving = true; a.ux = 1; a.uy = 0; ver(46, 4.5); ver(46, 5);
  verificar(actual === fr && a.fr === fr, 'Recuperar la marcha');
}

console.log('Saludos correctos ·',Object.keys(kit.LOOK).length,'diseños ·',distintos,'celdas · 30/60/120 Hz simulados');
