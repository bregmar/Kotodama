// Lienzo de píxeles del salón de Shibuya para JavaScriptCore de tvOS.
// Swift lee RGBA8 directamente del búfer. En Apple Silicon cada Uint32
// se escribe en orden little endian. El telón es opaco y las hojas de
// personajes conservan su transparencia hasta componerlas sobre él.
var PincelTV = (() => {
  'use strict';
  const paleta = Object.create(null);
  function color(s) {
    if (paleta[s] !== undefined) return paleta[s];
    if (!/^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(s)) throw Error('Color de píxel inválido: ' + s);
    const hex = s.length < 6 ? s.slice(1).replace(/./g, '$&$&') : s.slice(1);
    const valor = parseInt(hex.length === 6 ? hex + 'ff' : hex, 16);
    return paleta[s] = ((valor >>> 24) | ((valor >>> 8) & 0xff00) |
      ((valor << 8) & 0xff0000) | (valor << 24)) >>> 0;
  }
  function sobre(fondo, tinta, a) {
    // La ruta habitual solo mezcla sobre píxeles ya opacos.
    if (a === 255) return tinta;
    if (!a) return fondo;
    const b = ((fondo >>> 24) * (255 - a) + 127) / 255 | 0;
    const op = a + b;
    return (op << 24) |
      Math.round(((tinta & 255) * a + (fondo & 255) * b) / op) |
      (Math.round((((tinta >>> 8) & 255) * a + ((fondo >>> 8) & 255) * b) / op) << 8) |
      (Math.round((((tinta >>> 16) & 255) * a + ((fondo >>> 16) & 255) * b) / op) << 16);
  }
  class Degradado {
    constructor(y, fin) {
      this.y = y;
      this.alto = fin - y;
      this.pasos = [];
    }
    addColorStop(t, s) {
      this.pasos.push([t, color(s)]);
      this.pasos.sort((a, b) => a[0] - b[0]);
    }
    fila(y) {
      const pasos = this.pasos;
      const t = (y + 0.5 - this.y) / this.alto;
      if (!pasos.length) return 0;
      if (t <= pasos[0][0]) return pasos[0][1];
      for (let i = 1; i < pasos.length; i++) {
        const [fin, b] = pasos[i];
        if (t > fin) continue;
        const [inicio, a] = pasos[i-1], f = (t - inicio) / (fin - inicio);
        let pix = 0;
        for (let k = 0; k < 32; k += 8) {
          pix |= Math.round((a >>> k & 255) * (1 - f) + (b >>> k & 255) * f) << k;
        }
        return pix >>> 0;
      }
      return pasos[pasos.length-1][1];
    }
  }

  // Alfabeto original de cinco por siete. Se reserva una fila adicional
  // para los diacríticos sin alterar la línea base ni desplazar las cifras.
  const glifos = {
    A:[14,17,17,31,17,17,17], B:[30,17,17,30,17,17,30], C:[15,16,16,16,16,16,15],
    D:[30,17,17,17,17,17,30], E:[31,16,16,30,16,16,31], F:[31,16,16,30,16,16,16],
    G:[15,16,16,23,17,17,14], H:[17,17,17,31,17,17,17], I:[14,4,4,4,4,4,14],
    J:[7,2,2,2,2,18,12], K:[17,18,20,24,20,18,17], L:[16,16,16,16,16,16,31],
    M:[17,27,21,21,17,17,17], N:[17,25,25,21,19,19,17], O:[14,17,17,17,17,17,14],
    P:[30,17,17,30,16,16,16], Q:[14,17,17,17,21,18,13], R:[30,17,17,30,20,18,17],
    S:[15,16,16,14,1,1,30], T:[31,4,4,4,4,4,4], U:[17,17,17,17,17,17,14],
    V:[17,17,17,17,17,10,4], W:[17,17,17,21,21,21,10], X:[17,17,10,4,10,17,17],
    Y:[17,17,10,4,4,4,4], Z:[31,1,2,4,8,16,31],
    0:[14,17,19,21,25,17,14], 1:[4,12,4,4,4,4,14], 2:[14,17,1,2,4,8,31],
    3:[30,1,1,14,1,1,30], 4:[2,6,10,18,31,2,2], 5:[31,16,16,30,1,1,30],
    6:[14,16,16,30,17,17,14], 7:[31,1,2,4,8,8,8], 8:[14,17,17,14,17,17,14],
    9:[14,17,17,15,1,1,14], '+':[0,4,4,31,4,4,0], '-':[0,0,0,31,0,0,0],
    '¡':[4,0,4,4,4,14,14], '!':[14,14,4,4,4,0,4], '?':[14,17,1,2,4,0,4],
    '¿':[4,0,4,8,16,17,14], '…':[0,0,0,0,0,0,21], '.':[0,0,0,0,0,0,4],
    ':':[0,4,4,0,4,4,0], '/':[1,1,2,4,8,16,16], ' ':[0,0,0,0,0,0,0],
    '·':[0,0,4,14,4,0,0], '%':[25,25,2,4,8,19,19], ',':[0,0,0,0,0,4,8],
    '’':[4,4,8,0,0,0,0], '(': [2,4,8,8,8,4,2], ')':[8,4,2,2,2,4,8],
    '×':[0,0,10,4,10,0,0], '=':[0,0,31,0,31,0,0], '—':[0,0,0,31,0,0,0],
    '<':[0,2,4,8,4,2,0], '>':[0,8,4,2,4,8,0], '&':[12,18,18,12,21,18,13],
    '←':[0,4,8,31,8,4,0], '→':[0,4,2,31,2,4,0], '↑':[4,14,21,4,4,4,0], '↓':[0,4,4,4,21,14,4]
  };
  const acento = {Á:'A', É:'E', Í:'I', Ó:'O', Ú:'U', Ñ:'N', Ü:'U'};
  const mascaras = new Map();
  function rotulo(s, tam, max, borde) {
    const clave = s+'|'+tam+'|'+max+'|'+borde;
    if (mascaras.has(clave)) return mascaras.get(clave);
    const escala = Math.max(1, Math.min(Math.floor((tam + 2) / 8), Math.floor(max/(s.length*5-1))));
    const paso = Math.max(2 * escala, Math.min(6 * escala, Math.floor((max + escala) / s.length)));
    const w = paso * s.length - escala + borde * 2, h = 9 * escala + borde * 2;
    const datos = new Uint8Array(w * h);
    for (let i = 0; i < s.length; i++) {
      const ch = s[i], base = acento[ch];
      const filas = glifos[base || ch] || glifos['?'];
      const ancho = Math.max(1, paso - escala);
      for (let j = -2; j < 7; j++) {
        const fila = j >= 0 ? filas[j] : !base ? 0 : ch === 'Ñ' ? (j === -2 ? 13 : 0)
          : ch === 'Ü' ? (j === -2 ? 10 : 0) : j === -2 ? 2 : 4;
        if (!fila) continue;
        for (let dx = 0; dx < ancho; dx++) {
          if (!(fila & (16 >> Math.round(dx * 4 / Math.max(1, ancho-1))))) continue;
          const x = i * paso + dx + borde, y = (j + 2) * escala + borde;
          for (let l = -borde; l < escala + borde; l++) {
            let p = (y + l) * w + x - borde;
            for (let k = -borde; k <= borde; k++, p++) if (!datos[p]) datos[p] = 1;
          }
          for (let k = 0; k < escala; k++) datos[(y + k) * w + x] = 2;
        }
      }
    }
    const m = {w,h,datos,escala};
    if (mascaras.size >= 128) mascaras.delete(mascaras.keys().next().value);
    mascaras.set(clave,m);
    return m;
  }

  // La sombra de cada carril cubre decenas de miles de píxeles. Guardamos
  // una copia de la entrada y otra de la mezcla para cada velo grande.
  // Comparamos con el píxel real antes de reutilizarlo para que un destello
  // o una partícula que se mueve detrás no deje estela. La caché se limita
  // a tres superficies por cuadro, compartidas entre todos los carriles.
  class Velo {
    constructor(w,h,tinta) {
      this.tinta = tinta;
      this.base = new Uint32Array(w * h);
      this.filas = [];
      const resultado = new Uint32Array(w * h);
      for (let j = 0; j < h; j++) this.filas.push(resultado.subarray(j*w,(j+1)*w));
    }
    aplicar(pixels,inicio,paso) {
      const tinta = this.tinta, alpha = tinta >>> 24, base = this.base;
      for (let j = 0, k = 0; j < this.filas.length; j++, inicio += paso) {
        const fila = this.filas[j];
        for (let i = 0; i < fila.length; i++, k++) {
          const original = pixels[inicio + i];
          if (original !== base[k] || !fila[i]) {
            base[k] = original;
            fila[i] = sobre(original,tinta,alpha);
          }
        }
        pixels.set(fila,inicio);
      }
    }
  }
  class Pincel {
    constructor(cv) {
      this.canvas = cv;
      this.pila = [];
      this.reiniciar();
    }
    reiniciar() {
      this.pila.length = 0;
      this.velos = null;
      this.iz = this.arriba = this.tx = this.ty = 0;
      this.der = this.canvas.width;
      this.abajo = this.canvas.height;
      this.sx = this.sy = this.globalAlpha = this.lineWidth = 1;
      this.fillStyle = this.strokeStyle = '#000';
      this.font = '10px';
      this.textAlign = 'center';
      this.textBaseline = 'middle';
      this.imageSmoothingEnabled = false;
      this.beginPath();
    }
    save() {
      const {iz,arriba,der,abajo,tx,ty,sx,sy,globalAlpha,lineWidth,font,fillStyle,strokeStyle,
        textAlign,textBaseline,lineJoin,imageSmoothingEnabled} = this;
      this.pila.push({iz,arriba,der,abajo,tx,ty,sx,sy,globalAlpha,lineWidth,font,fillStyle,strokeStyle,
        textAlign,textBaseline,lineJoin,imageSmoothingEnabled});
    }
    restore() {
      if (this.pila.length) Object.assign(this, this.pila.pop());
    }
    translate(x,y) {
      this.tx += this.sx * x;
      this.ty += this.sy * y;
    }
    scale(x,y) {
      this.sx *= x;
      this.sy *= y;
    }
    beginPath() { this.recorte = null; }
    rect(x,y,w,h) {
      const a = x * this.sx + this.tx, b = y * this.sy + this.ty;
      const c = a + w * this.sx, d = b + h * this.sy;
      this.recorte = [Math.round(Math.min(a,c)), Math.round(Math.min(b,d)),
        Math.round(Math.max(a,c)), Math.round(Math.max(b,d))];
    }
    clip() {
      if (!this.recorte) return;
      const [x,y,u,v] = this.recorte;
      this.iz = Math.max(x,this.iz);
      this.arriba = Math.max(y,this.arriba);
      this.der = Math.min(u,this.der);
      this.abajo = Math.min(v,this.abajo);
    }
    createLinearGradient(x,y,u,v) {
      if (x !== u || y === v) throw Error('El salón solo utiliza degradados verticales');
      return new Degradado(y,v);
    }
    fillRect(x,y,w,h) {
      if (this.sx === 1 && this.sy === 1 && !this.tx && !this.ty && w === 1 && h === 1 &&
          x === (x|0) && y === (y|0) && typeof this.fillStyle === 'string') {
        if (x >= this.iz && x < this.der && y >= this.arriba && y < this.abajo) {
          const {width,pixels} = this.canvas;
          const k = y * width + x, tinta = color(this.fillStyle);
          pixels[k] = sobre(pixels[k],tinta,Math.round(this.globalAlpha * (tinta >>> 24)));
        }
        return;
      }
      const a = x * this.sx + this.tx, b = y * this.sy + this.ty;
      const c = a + w * this.sx, d = b + h * this.sy;
      const x0 = Math.max(this.iz, Math.round(Math.min(a,c))), x1 = Math.min(this.der, Math.round(Math.max(a,c)));
      const y0 = Math.max(this.arriba, Math.round(Math.min(b,d))), y1 = Math.min(this.abajo, Math.round(Math.max(b,d)));
      if (x1 <= x0 || y1 <= y0) return;
      const {pixels, width} = this.canvas;
      const grad = typeof this.fillStyle !== 'string';
      const solido = grad ? 0 : color(this.fillStyle);
      const area = (x1 - x0) * (y1 - y0);
      if (!grad && this.velos && area >= 2400 && this.globalAlpha === 1 && (solido >>> 24) < 255 && (solido >>> 24)) {
        const clave = [solido,x0,y0,x1,y1].join('/');
        let velo = this.velos.get(clave);
        if (!velo && this.restante >= area) {
          this.restante -= area;
          velo = new Velo(x1 - x0,y1 - y0,solido);
          this.velos.set(clave,velo);
        }
        if (velo) return velo.aplicar(pixels,y0 * width + x0,width);
      }
      for (let j = y0, k = y0 * width + x0; j < y1; j++, k += width) {
        const tinta = grad ? this.fillStyle.fila(j) : solido;
        const alpha = Math.round(this.globalAlpha * (tinta >>> 24));
        const fin = k + x1 - x0;
        if (alpha === 255) {
          if (x1 - x0 >= 16) pixels.fill(tinta, k, fin);
          else for (let i = k; i < fin; i++) pixels[i] = tinta;
        } else if (alpha) {
          for (let i = k; i < fin; i++) pixels[i] = sobre(pixels[i], tinta, alpha);
        }
      }
    }
    // El muestreo inverso conserva la silueta al reducir y al reflejar.
    drawImage(origen,x,y) {
      const {sx,sy,canvas} = this;
      const {width,height,pixels} = origen;
      if (!sx || !sy || !width || !height) return;
      const a = x * sx + this.tx, b = y * sy + this.ty;
      const u = a + width * sx, v = b + height * sy;
      const x0 = Math.max(this.iz, Math.round(Math.min(a,u))), x1 = Math.min(this.der, Math.round(Math.max(a,u)));
      const y0 = Math.max(this.arriba, Math.round(Math.min(b,v))), y1 = Math.min(this.abajo, Math.round(Math.max(b,v)));
      const dst = canvas.pixels;
      // La mesa de juego es completamente opaca y usa siempre el mismo
      // telón de fondo. Para colocarla en el cuadro de TV, una copia por
      // fila evita componer sesenta mil píxeles individuales en cada paso.
      if (origen.opaco && sx === 1 && sy === 1 && this.globalAlpha === 1 &&
          a === x0 && b === y0 && x1 === u && y1 === v) {
        if (!origen.filas) {
          origen.filas = [];
          for (let k=0; k<height; k++) origen.filas.push(pixels.subarray(k*width,(k+1)*width));
        }
        for (let k=0, i=y0*canvas.width+x0; k<height; k++, i+=canvas.width) dst.set(origen.filas[k],i);
        return;
      }
      for (let j = y0; j < y1; j++) {
        const fila = Math.min(height-1, Math.max(0, Math.floor((j + .5 - b) / sy))) * width;
        for (let i = x0, p = j * canvas.width + x0; i < x1; i++, p++) {
          const col = Math.min(width-1, Math.max(0, Math.floor((i + .5 - a) / sx)));
          const tinta = pixels[fila + col], alpha = Math.round(this.globalAlpha * (tinta >>> 24));
          if (alpha) dst[p] = sobre(dst[p],tinta,alpha);
        }
      }
    }
    strokeText(s,x,y,max) { this.letras(s,x,y,max,true); }
    fillText(s,x,y,max) { this.letras(s,x,y,max,false); }
    letras(s,x,y,max,trazo) {
      if (s === '') return;
      const tam = Number(/(\d+)px/.exec(this.font)?.[1] || 10);
      const m = rotulo(String(s).toUpperCase(),tam,max || this.canvas.width,Math.round(this.lineWidth/2));
      const {w,h,datos,escala} = m;
      const left = Math.round(x - w/2), top = Math.round(y - h/2 - escala);
      const tinta = color(trazo ? this.strokeStyle : this.fillStyle), op = Math.round(this.globalAlpha * (tinta >>> 24));
      const {width,pixels} = this.canvas;
      const hasta = Math.min(this.der,left+w);
      for (let j = Math.max(top,this.arriba); j < Math.min(this.abajo,top+h); j++) {
        for (let i = Math.max(left,this.iz), k = j * width + i, t = (j - top) * w + i - left; i < hasta; i++, k++, t++) {
          if (datos[t] === 2 || trazo && datos[t]) pixels[k] = sobre(pixels[k],tinta,op);
        }
      }
    }
  }
  class Lienzo {
    constructor(w,h) {
      this.ajustar(w,h);
      this.ctx = new Pincel(this);
    }
    ajustar(w,h) {
      this._w = w;
      this._h = h;
      this.telon = this.filas = null;
      this.opaco = false;
      this.pixels = new Uint32Array(w*h);
      if (this.ctx) this.ctx.reiniciar();
    }
    get width() { return this._w; }
    get height() { return this._h; }
    set width(w) { this.ajustar(w,this._h); }
    set height(h) { this.ajustar(this._w,h); }
    getContext(tipo) { return tipo === '2d' ? this.ctx : null; }
  }
  function iniciarCuadro(lienzo,fondo) {
    const ctx = lienzo.ctx;
    if (!ctx.velos) {
      ctx.velos = new Map();
      ctx.restante = lienzo.pixels.length * 3;
    }
    if (lienzo.telon !== fondo.pixels) {
      lienzo.opaco = fondo.pixels.every(pixel => (pixel >>> 24) === 255);
      lienzo.telon = fondo.pixels;
    }
    lienzo.pixels.set(fondo.pixels);
  }
  return {crear:(w,h) => new Lienzo(w,h), iniciarCuadro};
})();

// En JavaScriptCore los personajes de fiesta-pixel-reparto.js piden
// estas hojas de dibujo privadas. No hay navegador ni acceso a la red.
var document = {
  createElement(tipo) {
    if (tipo !== 'canvas') throw Error('Solo se admiten hojas de píxeles');
    return PincelTV.crear(0,0);
  }
};
