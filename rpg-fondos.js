// Kotodama · Paisajes de combate. El fondo sigue el horizonte de la formación.
// Se pintan al entrar o al girar el aparato. El combate desplaza los lienzos
// ya terminados y anima detalles delante o detrás de los personajes.
(function () {
  const E = window.K?.rpgPx;
  if (!E) return;
  const { Px, HX, mix, clamp, hash, sr } = E;
  const { sin, cos, floor, round, max, min, abs, PI } = Math;
  const lados = [-1, 1];
  const pal = s => s.split(' ').map(c => HX('#' + c));
  const [tinta, vino, miel, crema, blanco] = pal('17152e 512238 ffaf55 ffe6a2 fffad6');
  const entre = (tonos, f) => {
    const t = clamp(f, 0, 1) * (tonos.length - 1), i = floor(t);
    return mix(tonos[i], tonos[min(i + 1, tonos.length - 1)], t - i);
  };

  class Lienzo extends Px {
    // Formas planas por filas. El borde se evalúa una vez por hilera,
    // incluso en las agujas del bosque y en las paredes de la cueva.
    fila(x, fin, y, c) {
      const a = max(0, x), b = min(this.w, fin), d = this.d;
      for (let i = (y * this.w + a) * 4, f = (y * this.w + b) * 4; i < f; i += 4) {
        d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
      }
    }
    caja(x, y, w, h, c) {
      const a = round(x), b = round(x + w), fin = min(this.h, round(y + h));
      for (let j = max(0, round(y)); j < fin; j++) this.fila(a, b, j, c);
    }
    mancha(x, y, w, h, c) {
      for (let j = max(0, Math.ceil(y - h - .5)); j < this.h && j + .5 <= y + h; j++) {
        const v = (j + .5 - y) / h, r = Math.sqrt(max(0, 1 - v * v)) * w;
        this.fila(Math.ceil(x - r - .5), floor(x + r - .5) + 1, j, c);
      }
    }
    forma(c, ...pts) {
      let y0 = this.h, y1 = 0;
      for (const xy of pts) { y0 = min(y0, xy[1]); y1 = max(y1, xy[1]); }
      const cruces = [];
      for (let j = max(0, floor(y0)); j < this.h && j + .5 < y1; j++) {
        const y = j + .5;
        cruces.length = 0;
        let a = pts[pts.length - 1];
        for (const b of pts) {
          if ((a[1] > y) !== (b[1] > y)) {
            cruces.push(Math.ceil(b[0] + (a[0] - b[0]) * (y - b[1]) / (a[1] - b[1]) - .5));
          }
          a = b;
        }
        if (cruces.length === 2) this.fila(min(...cruces), max(...cruces), j, c);
        else {
          cruces.sort((a, b) => a - b);
          for (let k = 0; k < cruces.length; k += 2) this.fila(cruces[k], cruces[k + 1], j, c);
        }
      }
    }
    franja(y, h, tonos) {
      for (let j = 0; j < h; j++) this.caja(0, y + j, this.w, 1, entre(tonos, j / h));
    }
    // Mezcla en la propia capa. Sobre un hueco el halo queda translúcido.
    luz(x, y, rx, ry, c, k) {
      const d = this.d;
      for (let j = max(0, floor(y - ry)); j < min(this.h, y + ry); j++) {
        const v = (j - y) / ry;
        for (let i = max(0, floor(x - rx)); i < min(this.w, x + rx); i++) {
          const u = (i - x) / rx, t = 1 - u * u - v * v;
          if (t <= 0) continue;
          const l = 4 * (j * this.w + i), a = k * t * t * t;
          const op = a + d[l + 3] / 255 * (1 - a), s = a / op;
          for (let m = 0; m < 3; m++) d[l + m] += (c[m] - d[l + m]) * s;
          d[l + 3] = 255 * op;
        }
      }
    }
    // Una sola transformación al acabar cada capa del pueblo sin color.
    ceniza() {
      const d = this.d;
      for (let i = 0; i < d.length; i += 4) {
        const v = (d[i] * .25 + d[i + 1] * .65 + d[i + 2] * .1) * .87;
        d[i] = 7 + v; d[i + 1] = 10 + v; d[i + 2] = 20 + v;
      }
    }
  }

  function cielo(p, h, colores, estrellas = 0) {
    const tonos = pal(colores);
    p.franja(0, h, tonos);
    p.caja(0, h, p.w, p.h - h, tonos[tonos.length - 1]);
    for (let i = 1; i <= estrellas; i++) {
      const x = floor(hash(3, i) * p.w), y = floor(hash(i, 8) * h * .74);
      if (i % 13 === 0) {
        p.luz(x, y, 7, 7, crema, .25);
        p.line(x - 1, y, x + 1, y, crema);
        p.line(x, y - 2, x, y + 2, crema);
      }
      p.set(x, y, mix(blanco, tonos[1], hash(i, 6) * .84));
    }
  }
  function astro(p, x, y, r, c, luna = false) {
    p.luz(x, y, r * 5, r * 5, c, .56);
    p.luz(x, y, r * 2, r * 2, crema, .48);
    p.mancha(x, y, r, r, blanco);
    if (luna) {
      const tono = mix(blanco, c, .27);
      for (const [u, v, w] of [[-.5,.18,.28], [-.24,.42,.14], [.29,-.36,.21], [.45,-.08,.09]]) {
        p.mancha(x + u * r, y + v * r, w * r, w * r, tono);
      }
    }
  }

  // Bordes de las copas, nubes, espumas y resaltes. Grupos de píxeles,
  // con un borde de luz discontinuo más preciso en el primer plano.
  function masa(p, x, y, w, h, tonos, semilla, detalle = false) {
    const rnd = sr(semilla + 1701), n = detalle ? 26 : 11;
    for (let i = 0; i < n; i++) {
      const dx = rnd() * 1.65 - .83, dy = rnd() * .82 - .38 - .36 * (1 - abs(dx));
      const cx = x + w * dx, cy = y + dy * h, rx = w * (.17 + .25 * rnd()), ry = h * (.35 + rnd() * .45);
      const k = dy < -.14 ? 2 : 1;
      p.mancha(cx, cy, rx, ry, tonos[0]);
      p.mancha(cx, cy - 1 - ry * .26, rx * .96, ry * .84, tonos[k]);
      p.mancha(cx - rx * .17, cy - 1 - ry * .83, rx * .76, ry * .37, tonos[k + 1]);
      if (!detalle) continue;
      for (let j = 0; j < 12; j++) {
        const u = rnd() * 2 - 1, v = rnd() * 2 - 1;
        const a = cx + rx * u, b = cy + ry * v;
        const c = v < -.66 ? tonos[3] : v > .3 ? tonos[0] : tonos[k];
        p.line(a, b, a + 1 + rnd() * 3, b - (j % 2), c);
        p.set(a - 1, b + 1, c);
      }
    }
  }
  function nubes(p, h, colores, bajo = false) {
    const tonos = pal(colores);
    for (let i = 0; i < (bajo ? 21 : 10); i++) {
      const x = i * p.w / (bajo ? 20 : 9), y = h * (bajo ? .88 + hash(9, i) * .14 : .14 + hash(4, i) * .53);
      const w = 17 + hash(i, 5) * 33;
      masa(p, x, y, w, (bajo ? .24 : .097) * w, tonos, i + 100);
      p.caja(x - w, y + 1, w * 2, 1, tonos[1]);
      if (!bajo) p.caja(x - w * .4, y + 4, w * .9, 1, tonos[2]);
    }
  }
  function cordillera(p, y, h, colores, fase = 0) {
    const tonos = pal(colores);
    let anterior = 0;
    for (let i = 0; i < p.w; i++) {
      const x = i + fase;
      const cima = y - h * (.55 + .23 * sin(x * .029) + .14 * sin(x * .056) + .07 * sin(x * .16) + .06 * hash(x >> 1, 6));
      const borde = anterior < cima ? tonos[0] : tonos[2];
      p.caja(i, cima, 1, y - cima + 2, tonos[1]);
      p.caja(i, cima, 1, 1 + abs(cima - anterior) * 2, borde);
      anterior = cima;
    }
  }
  // Los barrancos se abren cuesta abajo. Las vertientes de nieve comparten
  // su perfil con la roca, con crestas iluminadas desde la izquierda.
  function volcán(p, x, y, h, colores) {
    const [sombra, sol, nieve, hielo] = pal(colores);
    const roca = [sombra, mix(sombra, sol, .54), sol, mix(sol, hielo, .5)];
    const capa = [mix(hielo, sombra, .23), hielo, mix(hielo, nieve, .62), nieve];
    const ruido = sr(632);
    const radio = Math.ceil(h * .111) + 32;
    const loma = Array.from({length: radio * 2 + 1}, () => ruido());
    x = round(x);
    for (let j = 0; j < h; j++) {
      const f = j / h, ancho = round(h * (.111 + f * .93 + f * f * .78));
      const escala = 1.6 + f * h * .115, curva = sin(f * 9) * 1.7;
      for (let i = -ancho; i <= ancho; i++) {
        const u = (i + curva) / escala + radio, a = floor(u), dx = u - a;
        const surco = loma[a] * (1 - dx) + loma[a + 1] * dx;
        const rumbo = i < 0 ? 2 : 1;
        const filo = dx < .23 + .31 * surco ? 1 : (surco < .53 ? -1 : 0);
        const lado = clamp(rumbo + filo + (surco < .22 ? -1 : 0), 0, 3);
        const nivel = .24 + surco * .24 + .027 * sin(i * .74 + j * .61) - (i > 0 ? .04 : 0);
        let tono = f <= nivel ? capa[lado] : roca[lado];
        if (abs(i) === ancho || j === 0) tono = i < 0 ? nieve : hielo;
        else if (f < nivel + .13 && surco > .71 && dx < .24) tono = capa[lado];
        p.set(x + i, y - h + j, tono);
      }
    }
    // Bruma junto al pie, nubes largas que atraviesan la ladera.
    p.luz(x, y, h * 2, h * .87, sol, .44);
    for (let i = 0; i < 8; i++) {
      const u = x + (ruido() - .5) * h * 2.56, v = y - h * (.21 + ruido() * .25);
      p.luz(u, v, (ruido() + .39) * h, 2 + ruido() * 6, hielo, .52);
      p.luz(u + 5, v - 2, h * .42, 1.22, nieve, .45);
    }
  }
  function cedro(p, x, y, h, tonos, nevado = false) {
    const rnd = sr(201 + round(x * 3 + y));
    p.caja(x - h * .023, y - h * .88, max(1, h * .046), h * .88, tonos[0]);
    for (let i = 2; i < 15; i++) {
      const v = i / 15, b = y - h + h * v * .76;
      for (const s of lados) {
        const ancho = (v * .21 + .02) * h * (.61 + rnd() * .46);
        const u = x + s * ancho, a = b + h * (.015 + .04 * rnd());
        p.forma(tonos[0], [x, b - h * .13], [u, a], [x, a + 2]);
        p.line(x, b - h * .12, u, a, tonos[s < 0 ? 2 : 1]);
        for (let j = 0; j < ancho; j += 2) {
          const t = j / ancho, cx = x + s * j, cy = b - (1 - t) * .09 * h + (a - b) * t;
          p.line(cx, cy - rnd() * 2, cx + 2 * s, cy + h * .04, tonos[rnd() < .35 ? 2 : 1]);
          if (nevado || (s < 0 && rnd() > .6)) p.caja(cx, cy - 1, 2, nevado ? 2 : 1, tonos[3]);
        }
      }
    }
  }
  const arce = pal('421d42 922537 da4530 ff9851');
  const sakura = pal('51284d af5475 e88597 ffd6b3');
  const jade = pal('142839 175051 298060 91be61');
  const pino = pal('19233c 203550 446378 b0c99d');
  const nieve = pal('2b3659 354a74 6583b1 dfefff');

  function rama(p, x, y, d, l, tonos) {
    const tronco = mix(tonos[0], tinta, .6);
    for (let i = 0; i < 6; i++) {
      const u = x + d * l * (.17 + i * .147), v = y + l * (.23 * sin(i * 1.46) - .12);
      p.line(x, y + l * .27, u, v, tronco, max(1, 6 - i));
      p.line(u - d * 4, v + 4, u + d * 9, v - 8, tronco, 2);
      masa(p, u, v - 3, l * (.34 - i * .029), l * (.24 - i * .023), tonos, round(x) + i, true);
    }
  }

  // Aleros de tejas de arcilla. Cada hilada se recoge hacia la cumbrera.
  const añil = pal('181730 292446 3a416b 796595 dc937f');
  const lacre = pal('2f182b 712335 b53438 e96238 fbb25e');
  const turquesa = pal('0d2344 103968 156681 40b8bd aaffcc');
  const piedra = pal('252238 393653 62536a 938193 f2c592');
  const papel = pal('c3353d f86631 ff9e44 ffd266 fff4b9');
  function alero(p, x, y, w, h, tonos, hielo = false) {
    const r = round(w / 2);
    p.caja(x - r * .44, y - h - 1, w * .44, h + 4, tonos[0]);
    for (let i = -r; i <= r; i++) {
      const t = abs(i / r), v = max(0, (t - .46) / .54);
      const borde = y - h * .39 * t ** 4;
      const alto = y - h + h * v * (1 - v * .45);
      p.caja(x + i, alto, 1, borde - alto + 3, tonos[0]);
      p.caja(x + i, alto + 1, 1, borde - alto - 1, tonos[1 + (i % 3 === 0 ? 1 : 0)]);
      p.caja(x + i, alto, 1, hielo ? 3 : 1, hielo ? nieve[3] : tonos[3]);
      p.set(x + i, borde - 1, tonos[2]);
      p.set(x + i, borde, tonos[i % 3 ? 3 : 4]);
    }
    for (const s of lados) {
      p.caja(x + s * r - 1, y - h * .48 - 2, 2, 3, tonos[0]);
      p.set(x + s * r, y - h * .48 - 3, tonos[4]);
    }
  }
  function farol(p, x, y, r, lit = true) {
    const h = r * 1.26;
    p.mancha(x, y, r + 1, h + 1, vino);
    p.mancha(x, y, r, h, lacre[2]);
    if (lit) {
      p.luz(x, y, r * 4.6, r * 4.6, papel[1], .46);
      p.mancha(x, y, r * .84, h * .93, papel[1]);
      p.mancha(x, y + .5, r * .69, h * .7, papel[3]);
      if (r > 4) {
        for (let j = -2; j <= 2; j++) p.caja(x - r * .75, y + j * h * .3, r * 1.5, 1, papel[2]);
        p.mancha(x - 1, y, r * .34, h * .64, papel[4]);
      }
      p.set(x, y, blanco);
    }
    for (const s of lados) p.caja(x - r * .62, y + s * h - .5, r * 1.25, max(1, r * .18), tinta);
    if (r > 3) {
      p.caja(x - 1, y + h + 1, 2, r * .7, lacre[2]);
      p.caja(x - 1, y + h + 1, 2, 1, papel[3]);
    }
  }
  function guirnalda(p, x, y, w, alto, r, lit = true) {
    let a = x, b = y;
    const n = max(1, round(abs(w) / (r * 6)));
    for (let i = 1; i <= n; i++) {
      const u = x + i * w / n, v = y + alto * sin(i * PI / n);
      p.line(a, b, u, v, tinta);
      p.line(u, v, u, v + r * 1.62, tinta);
      farol(p, u, v + r * 2.6, r, lit);
      a = u; b = v;
    }
  }
  function galeria(p, x, y, w, h, R, luz) {
    p.caja(x - w / 2, y - h, w, h, R[0]);
    for (let i = 1; i + 3 < w; i += 5) {
      const u = x - w / 2 + i;
      p.caja(u, y - h + 2, 4, h - 4, luz);
      p.caja(u + 2, y - h + 2, 1, h - 4, R[1]);
      p.caja(u, y - h * .56, 4, 1, R[1]);
      p.caja(u - 1, y - h, 1, h - 1, R[2]);
    }
    p.caja(x - w * .56, y - 2, w * 1.12, 1, R[3]);
    p.caja(x - w * .56, y - 1, w * 1.12, 2, R[0]);
  }
  function pagoda(p, x, y, w, pisos, R, T, luz, hielo = false) {
    const h = round(max(7, w * .27));
    const cima = y - pisos * h;
    p.line(x, cima, x, cima - h * 1.6, R[0], 2);
    for (let i = 0; i < 5; i++) p.caja(x - 2, cima - 3 - i * 2, 4, 1, R[3]);
    p.set(x, cima - h * 1.6, miel);
    for (let i = 0; i < pisos; i++) {
      const v = y - i * h, s = w * (1 - i * .076);
      galeria(p, x, v, s * .6, h * .79, R, luz);
      alero(p, x, v - h * .6, s, h * (i === pisos - 1 ? .76 : .48), T, hielo);
    }
  }
  function torii(p, x, base, h, R, cuerda = true) {
    const t = max(2, round(h * .085)), y = base - h;
    for (const s of lados) {
      const a = x + s * h * .38;
      p.caja(a - t * .5, y, t, h, R[1]);
      p.caja(a - t * .5, y + t, t * .74, h - t, R[2]);
      p.caja(a - t * .5, y + t, max(1, t * .27), h - t, R[3]);
      p.caja(a - t * .72, base - 2 * t, t * 1.44, t * 2, R[0]);
      p.caja(a - t * .8, base - 2 * t, t * 1.6, 1, R[4]);
    }
    p.caja(x - h * .53, y + h * .18, h * 1.06, t * .8, R[1]);
    p.caja(x - h * .53, y + h * .18, h * 1.06, t * .47, R[3]);
    p.caja(x - h * .57, y - t, h * 1.14, t * 2, R[1]);
    p.caja(x - h * .57, y, h * 1.14, t * .63, R[3]);
    for (let i = -round(h * .63); i <= h * .63; i++) {
      const b = y - t - t * (i / (.63 * h)) ** 4;
      p.caja(x + i, b, 1, t + 1, R[0]);
      p.set(x + i, b, R[4]);
    }
    p.caja(x - t, y, t * 2, h * .26, R[0]);
    p.caja(x - t, y, t * 2, 1, R[4]);
    p.caja(x, y + 2, 1, h * .15, R[4]);
    if (!cuerda || h < 32) return;
    let v = 0;
    for (let i = -round(h * .34); i <= h * .34; i++) {
      const b = y + h * .41 - .85 * i * i / h;
      p.set(x + i, b, miel);
      p.set(x + i, b + 1, R[1]);
      if (++v % round(h * .135) === 3) {
        p.line(x + i, b + 1, x + i - 1, b + 3, crema);
        p.line(x + i + 1, b + 3, x + i, b + 5, crema);
      }
    }
  }
  function toro(p, x, y, s, hielo = false) {
    p.caja(x - 1.5 * s, y - 11 * s, 3 * s, 11 * s, piedra[1]);
    p.caja(x - 3 * s, y - 3 * s, 6 * s, 3 * s, piedra[2]);
    p.caja(x - 4 * s, y - 14 * s, 8 * s, 6 * s, piedra[0]);
    p.caja(x - 2 * s, y - 13 * s, 4 * s, 4 * s, miel);
    p.luz(x, y - 11 * s, 11 * s, 11 * s, papel[2], .55);
    p.caja(x - 1 * s, y - 13 * s, 2 * s, 3 * s, crema);
    alero(p, x, y - 14 * s, 11 * s, 3 * s, piedra, hielo);
    p.mancha(x, y - 18 * s, 1.6 * s, 1.6 * s, piedra[2]);
  }

  // Senderos de color en bandas. La perspectiva achata las manchas lejanas.
  // Las cuadrículas se calculan una sola vez por escenario, nunca en amb().
  function veta(w, h, dx, dy, semilla) {
    const ancho = 2 + floor(w / dx), rnd = sr(semilla);
    const campo = Float32Array.from({ length: ancho * (2 + floor(h / dy)) }, rnd);
    return (x, y) => {
      const u = x / dx, v = y / dy, a = floor(u), b = floor(v);
      const i = b * ancho + a, j = i + ancho, f = u - a, g = v - b;
      return (campo[i] + (campo[i + 1] - campo[i]) * f) * (1 - g)
        + (campo[j] + (campo[j + 1] - campo[j]) * f) * g;
    };
  }

  // Corolas de cinco pétalos, con un lado a contraluz.
  function flor(p, x, y, tamaño, R, tono) {
    const s = tamaño, d = x % 2 ? 1 : -1;
    p.line(x - d, y + s * 4, x, y, R[0], 2);
    p.line(x, y + s * 4, x, y, R[2]);
    for (const k of lados) {
      p.line(x, y + s * 3, x + k * s * 2, y + s, R[1], s);
      p.line(x, y + s * 3 - 1, x + k * s * 2, y + s - 1, R[3]);
    }
    const sombra = mix(tono, vino, .42), claro = mix(tono, blanco, .52);
    for (let i = 0; i < 5; i++) {
      const a = i * PI * .4 - 1.57;
      const u = x + cos(a) * s * 1.35, v = y + sin(a) * s;
      p.mancha(u, v + 1, s * .95, s * .93, sombra);
      p.mancha(u, v, s * .95, s * .88, i === 0 || i === 4 ? claro : tono);
    }
    p.mancha(x, y + .35, .86 * s, .72 * s, miel);
    p.set(x - 1, y - 1, blanco);
  }

  function camino(p, z, R) {
    const { piso, H, W, centro: c, id } = z, largo = H - piso;
    const bosque = id === 'bosque', musgo = id === 'aokigahara' || id === 'cedro';
    const hierba = bosque || musgo || id === 'llanura' || id === 'bambu';
    const nieve = id === 'zojoji' || id === 'cerezo', mar = id === 'ryugu' || id === 'marea';
    const roca = id === 'fuji' || id === 'cueva' || id === 'orochi' || id === 'manantial';
    const agua = mar || id === 'manantial', grano = sr(591);
    const margen = hierba ? pal(musgo ? '0f2335 163d42 316650 67a960 9ddb77'
      : id === 'llanura' ? '21373f 426b42 80a044 bacc52 fff6a6'
      : bosque ? '222438 494737 85723c d2a442 ffd765'
      : '152f38 315646 679443 adbb4d f8ee80') : R;
    const mancha = veta(p.w, largo, 36, 12, 240), mus = veta(p.w, largo, 8, 4, 818);
    const tonos = [R[2], R[1], R[0], R[4]];
    const luz = Array.from({length: 33}, (_, i) => entre(tonos, i / 32));
    const pasto = Array.from({length: 28}, (_, i) => entre(margen, i / 27));
    const ancho = t => W * (.115 + t * .31);
    const eje = j => c + sin(j * .041) * W * .025;
    for (let j = 0; j < largo; j++) {
      const t = j / largo, y = piso + j, cx = eje(j), lado = ancho(t);
      const fuga = j * (1.71 - t * .76);
      const cielo = .64 - t * .48, foco = j * .41 + W * .18;
      for (let x = 0; x < p.w; x++) {
        const u = x - cx, v = abs(u) / W;
        const a = mancha(x, fuga), b = mus(x, fuga), manchon = a * .6 + b * .4 - .5;
        // El claro permanece tranquilo. El material gana contraste fuera de los pies.
        const pendiente = abs(u) - lado + manchon * .21 * W;
        const sol = max(0, 1 - abs(u + W * .08 - j * .19) / foco);
        const brillo = cielo + sol * .21 - v * .24 + floor(manchon * 9) * .038;
        let banda = round(brillo * 32);
        if (hierba && pendiente > 0) {
          const i = round(21 - t * 13 - v * 6 + manchon * 13 + (pendiente < 4 ? 3 : 0));
          p.set(x, y, pasto[clamp(i, 0, 27)]);
        } else {
          if (agua) {
            const onda = sin(.096 * x + sin(j * .25)) + sin(.268 * j + 3.8 * a);
            if (abs(onda) < .11) banda += 3;
          }
          p.set(x, y, luz[clamp(banda, 0, 32)]);
        }
      }
    }
    // Motas de piedra, hierba en grupos y hojas de arce caídas.
    for (let n = 0; n < p.w * 1.2; n++) {
      const t = grano(), j = floor(t * largo), x = floor(grano() * p.w), y = piso + j;
      const u = abs(x - eje(j)) / W, i = (y * p.w + x) * 4;
      const base = [p.d[i], p.d[i + 1], p.d[i + 2]];
      const lejos = u + .16 * grano() < .21 + t * .28;
      const alt = nieve ? blanco : R[4], brillo = mix(base, alt, lejos ? .17 : .38);
      const sombra = mix(base, tinta, lejos ? .16 : .36);
      if (hierba && u > .11 + t * .31 && !lejos) {
        const tam = 2 + t * 5, filo = mix(brillo, margen[4], .31);
        for (let b = -2; b <= 2; b++) {
          const dx = b * tam * .42, altura = (1 - abs(b) * .2) * tam * (.52 + grano());
          p.line(x + b, y, x + dx, y - altura, b > 0 ? base : sombra);
          p.line(x + b, y - 1, x + dx - 1, y - altura, b === 2 ? filo : brillo);
        }
        if (n % 13 === 0 && u > .36 && u < .54) flor(p, x, y - 4, 1, margen, n % 2 ? crema : sakura[2]);
      } else if (roca && !lejos) {
        const r = 2 + t * 8;
        peña(p, x, y, r, r * .44, [sombra, base, brillo, mix(brillo, alt, .47)]);
      } else {
        const w = 1 + round(grano() * (3 + 5 * t));
        p.caja(x, y, w, 1, sombra);
        p.caja(x + 1, y - 1, w * .67, 1, brillo);
        if (n % 4 === 0) p.caja(x - 2, y + 2, 2, 1, brillo);
      }
      if ((bosque || id === 'rio' || id === 'cerezo') && n % 9 === 0 && !lejos) {
        const hojas = bosque ? arce : sakura;
        p.caja(x - 3, y + 1, 6, 1, sombra);
        p.line(x - 2, y, x + 2, y - 2, hojas[2]);
        p.line(x, y, x - 1, y - 2, hojas[3]); p.set(x + 1, y, hojas[1]);
      }
    }
    for (const d of lados) p.luz(c + d * W * .61, H * .85, W * .58, largo, tinta, .6);
  }

  // Luz filtrada entre las ramas. Cada franja nace de la misma abertura
  // que el contraluz detrás de las copas y alcanza el suelo en perspectiva.
  function haces(p, z, foco, alto, color, k) {
    const seed = sr(134), { piso, H, W } = z;
    for (let i = 0; i < 8; i++) {
      const pendiente = (i - 3) * .35 + seed() * .19, ancho = seed() * .13 + .027;
      const hasta = piso + (H - piso) * (.2 + seed() * .55);
      const fuerza = k * (.42 + seed() * .67);
      for (let y = round(alto); y < hasta; y++) {
        const t = (y - alto) / (hasta - alto);
        const x = foco + pendiente * (y - alto), r = (y - alto + 10) * ancho;
        const brillo = fuerza * (1 - t * t);
        const pixels = p.d;
        for (let j = max(0, floor(x - r)); j < min(p.w, x + r); j++) {
          const f = brillo * clamp((1 - abs(j - x) / r) * 3, 0, 1);
          const v = 4 * (y * p.w + j);
          if (f <= 0) continue;
          const op = f + pixels[v + 3] / 255 * (1 - f), peso = f / op;
          for (let a = 0; a < 3; a++) pixels[v + a] += (color[a] - pixels[v + a]) * peso;
          pixels[v + 3] = op * 255;
        }
      }
      if (abs(pendiente) < .82) p.luz(foco + (hasta - alto) * pendiente, hasta, W * .17, 11, color, fuerza);
    }
  }

  // Incrustaciones de pétalos de ciruelo y metal batido. Todo queda bajo
  // las figuras, en la capa del firme. Las juntas del enlosado siguen visibles.
  function emblema(p, z, R, flores, lado) {
    const { W, centro: c, H, piso } = z, alto = H - piso;
    const x = c, y = piso + alto * .36;
    const a = min(W * .278, alto * .9), b = min(a * .35, alto * .17);
    const oscuro = mix(R[1], tinta, .32), oro = mix(R[1], lado, .52);
    const laton = mix(oro, R[1], .55), luz = mix(oro, crema, .44);
    function arco(r, desde, hasta, tono, dy = 0) {
      let u = x + cos(desde) * r * a, v = y + sin(desde) * r * b;
      const n = max(1, round((hasta - desde) * a * r * .6));
      for (let j = 1; j <= n; j++) {
        const f = desde + (hasta - desde) * j / n;
        const X = x + cos(f) * r * a, Y = y + sin(f) * r * b;
        p.line(u, v + dy, X, Y + dy, tono); u = X; v = Y;
      }
    }
    arco(1, 0, PI * 2, oscuro, 1);
    arco(1, 0, PI * 2, oro);
    arco(.88, 0, PI * 2, laton);
    arco(.145, 0, PI * 2, oro);
    for (let j = 0; j < flores; j++) {
      const f = 2 * PI * j / flores - PI * .5;
      const xy = (u, v) => [x + a * (u * cos(f) - v * sin(f)), y + b * (u * sin(f) + v * cos(f))];
      const pts = [[.14,0],[.48,-.21],[.64,-.18],[.75,-.09],[.66,0],[.75,.09],[.64,.18],[.48,.21]].map(q => xy(...q));
      for (let i = 0; i < pts.length; i++) p.line(...pts[i], ...pts[(i+1)%pts.length], laton);
      p.line(...xy(.14, 0), ...xy(.49, 0), oro);
      const [u,v] = xy(.94,0);
      p.mancha(u,v,2.4,1.5,oscuro); p.caja(u-1,v-1,2,2,luz);
      arco(.94, f + .09, f + PI * .63 / flores, laton);
    }
  }

  // La calle conserva la fuga durante el desplazamiento. Los reflejos rotos
  // siguen juntas y charcos. El área de los pies se deja en medios tonos.
  function suelo(p, zona, colores, tipo = 'tierra') {
    const { centro, W, piso: y, H } = zona;
    const R = pal(colores), largo = H - y;
    if (tipo === 'tierra') return camino(p, zona, R);
    const madera = tipo === 'madera';
    const rnd = sr(614);
    p.franja(y, largo, R.slice(0, 3));
    for (let j = y, fila = 0; j < H; fila++) {
      const t = (j - y) / largo, h = round(3 + t * 14), ancho = round(10 + t * 38);
      const base = entre(R.slice(0, 3), t);
      if (madera) p.caja(0, j, p.w, 1, mix(base, tinta, .36));
      for (let i = -ancho * 2; i < p.w; i += madera ? ancho * 3 : ancho) {
        const x = i + (fila % 2 ? ancho * .51 : 0), w = madera ? ancho * 3 : ancho;
        const centroLuz = max(0, .69 - abs(x - centro) / W);
        const color = mix(base, rnd() > .6 ? R[4] : R[2], .19 * rnd());
        const c = mix(color, R[4], centroLuz * .21), hi = mix(c, R[4], .24), lo = mix(c, R[2], .29);
        if (!madera) {
          p.caja(x, j, w, h, lo);
          p.caja(x + 1, j + 1, w - 1, h - 1, c);
          p.caja(x + 2, j + 1, rnd() * (w - 3), 1, hi);
          p.caja(x + w - 3, j + h - 2, 2, 2, lo);
          p.set(x + 1, j + h - 2, lo);
          if (rnd() > .83) p.line(x + 4, j, x + 2, j + 2, lo);
        } else {
          p.caja(x, j + 1, w - 1, h - 1, c);
          p.caja(x, j + 1, w - 1, 1, hi);
          p.caja(x + 2, j + 2, 1, 1, lo);
        }
        for (let k = 0; k < (madera ? 7 : 3); k++) {
          const a = x + rnd() * .69 * w, v = j + rnd() * h;
          p.caja(a, v, 1 + rnd() * w * .25, 1, k % 2 ? hi : lo);
        }
      }
      j += h;
    }
    // Penumbra de los bordes y manchas de luz reflejada.
    for (const s of lados) p.luz(centro + s * W * .68, H * .87, W * .72, largo, tinta, .63);
    const fiesta = zona.id === 'hoshimura' || zona.id === 'gion';
    if (fiesta || zona.id === 'inari' || zona.id === 'lluvia' || zona.id === 'trueno') {
      emblema(p, zona, R, fiesta ? 5 : 6, fiesta ? papel[3] : R[4]);
    }
    p.luz(centro, y + largo * .14, W * .62, largo * .67, R[4], .14);
  }

  function reflejo(p, x, y, h, w, c, semilla) {
    const rnd = sr(semilla + 300);
    p.luz(x, y, w * 2.8, h * 1.52, c, .27);
    for (let i = 0; i < h * .51; i++) {
      const t = rnd(), u = x + w * (rnd() - .5) * (1 + t);
      p.luz(u, y + t * h, 3 + w * rnd(), 1.04, c, rnd() * (.43 - .31 * t));
    }
  }

  function peña(p, x, y, w, h, R, hielo = false) {
    const a = y - h, u = x - w * .54, v = x + w * .29;
    p.forma(R[0], [x - w, y], [u, a], [v, a - 1], [x + w, y - h * .35], [v, y + 1]);
    p.forma(R[1], [x - w, y], [u, a], [v, a], [x, y - 1]);
    p.forma(R[2], [u - 1, a + 1], [v, a - 1], [x + w * .6, a + h * .24], [x, a + h * .44]);
    p.line(u, a, v, a - 1, hielo ? nieve[3] : R[3], hielo ? 3 : 1);
  }
  function orilla(p, z, R, hielo = false) {
    const rnd = sr(80);
    for (let i = 0; i < p.w / 4; i++) {
      const x = rnd() * p.w, y = z.H - rnd() * z.H * .29;
      if (abs(x - z.centro) < z.W * (.49 - .48 * (y / z.H - .69))) continue;
      peña(p, x, y, rnd() * 16 + 5, rnd() * 13 + 4, R, hielo);
    }
  }
  function flores(p, z, R, corola) {
    const rnd = sr(111);
    for (const d of lados) {
      const x = z.centro + d * z.W * .5;
      for (let i = 0; i < 8; i++) {
        const u = x - d * i * .022 * z.W, y = z.H * (.81 + i * .04);
        masa(p, u, y, 20 + rnd() * 13, 12, R, i + 124, true);
        for (let j = 0; j < 9; j++) {
          const v = round(u + rnd() * 34 - 17), b = round(y - rnd() * 22);
          flor(p, v, b, 1 + (j % 4 === 0 ? 1 : 0), R, j % 3 ? corola : crema);
        }
      }
    }
  }

  // Efectos de coste fijo. Las figuras mayores se mantienen por encima
  // de la formación porque el combate llama a amb tras pintar a los héroes.
  function ambiente(tipo, piso) {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return () => {};
    const frio = tipo === 'nieve', lluvia = tipo === 'lluvia' || tipo === 'sol';
    const agua = tipo === 'mar', fuego = tipo === 'brasa', vacío = tipo === 'tinta';
    const gira = tipo === 'pétalo' || tipo === 'hoja';
    const colores = {
      'pétalo': ['#ffa6af', '#ffe3cd'], hoja: ['#fdad45', '#ea692c'], nieve: ['#eeeaff', '#fff'],
      mar: ['#d3fffa', '#86dfe7'], lluvia: ['#afd3ff', '#b5d5ff'], sol: ['#ffc07a','#ffe2ac'],
      brasa: ['#ffb04f', '#ff8357'], tinta: ['#110e24', '#c996ff'], ceniza: ['#9897a5', '#c7cadb'],
      estrellas: ['#e8c8ff', '#fffac4'], bosque: ['#bdfd92', '#fffcca']
    }[tipo] || ['#ffc478', '#fff5bc'];
    const n = lluvia || frio ? 44 : 16;
    return (g, T, W, H) => {
      g.save();
      for (let i = 0; i < n; i++) {
        const a = sin(T * 2.6 + i * 17), b = i % 4;
        const vx = lluvia ? 34 : 3 + b * 2, vy = lluvia ? 153 : 7 + b * 4;
        const sube = agua || fuego || vacío || tipo === 'festival' || tipo === 'bosque';
        const x = round((hash(i, 3) * W + vx * T + (lluvia ? 0 : a * 2) + W) % W);
        const alto = tipo === 'estrellas' ? piso : H;
        const v = (hash(i, 4) * alto + T * (tipo === 'estrellas' ? 0 : vy)) % alto;
        const y = round(sube ? alto - v : v);
        g.fillStyle = colores[i % 2];
        g.globalAlpha = lluvia ? .38 : .45 + a * .34;
        if (gira) {
          g.fillRect(x, y, a > .45 ? 3 : 1, 1);
          g.fillRect(x + 1, y - 1, 1, 1);
        } else if (agua) {
          g.fillRect(x - 1, y, 1, 2); g.fillRect(x + 1, y, 1, 2);
          g.fillRect(x, y - 1, 1, 1); g.fillRect(x, y + 2, 1, 1);
        } else if (lluvia) {
          g.fillRect(x, y, 1, 3 + b);
          g.fillRect(x + 1, y + 3 + b, 1, 2);
        } else if (frio || vacío || fuego || tipo === 'ceniza') {
          g.fillRect(x, y, b ? 1 : 2, fuego || !b ? 2 : 1);
        } else {
          g.fillRect(x, y, 1, 1);
          g.globalAlpha *= .5;
          g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3);
        }
      }
      if (tipo === 'festival') for (let i = 0; i < 7; i++) {
        const t = (T * (3 + i % 3) / piso + hash(2, i)) % .55;
        const x = round(W * (.15 + .7 * hash(17, i)) + 4 * sin(T * .47 + i));
        const y = round(piso * (.54 - t));
        const brillo = min(1, t * 13) * (.89 + .1 * sin(T * 2 + i));
        g.globalAlpha = .18 * brillo;
        g.fillStyle = '#ff9c59'; g.fillRect(x - 3, y-1, 7, 6); g.fillRect(x - 2, y-2, 5, 8);
        g.globalAlpha = brillo;
        g.fillStyle = '#ee5043'; g.fillRect(x - 1, y-1, 3, 6);
        g.fillStyle = '#ff9837'; g.fillRect(x - 1, y, 3, 4);
        g.fillStyle = '#ffefaa'; g.fillRect(x, y+1, 1, 2);
      }
      if (agua || tipo === 'aves') for (let i = 0; i < 5; i++) {
        const x = round((T * 13 + i * 9 + W * .22) % (W + 40)) - 20;
        const y = round(piso * .3 + sin(i * .9) * 7 + sin(T + i) * 1.6);
        const a = round(sin(T * 6 + i));
        g.globalAlpha = .73;
        g.fillStyle = agua ? '#154665' : '#422542';
        if (agua) {
          g.fillRect(x, y, 5, 2); g.fillRect(x + 1, y - 1, 3, 1);
          g.fillRect(x - 1, y, 1, 1); g.fillRect(x - 2, y + a - 1, 1, 3);
        } else {
          g.fillRect(x, y, 1, 1);
          g.fillRect(x - 2, y - a, 2, 1); g.fillRect(x + 1, y - a, 2, 1);
        }
      }
      g.restore();
    };
  }

  const SCENES = {}, NAMES = {};
  function lugar(id, n, sub, pintar) {
    NAMES[id] = { n, sub };
    SCENES[id] = (W, H, gy) => {
      const PAD = 90, WW = W + 2 * PAD, L = [];
      const piso = max(48, min(H - 6, round(gy - .118 * H)));
      const z = { id, W, H, PAD, WW, piso, centro: round(WW / 2), escala: min(1.65, piso / 109),
        capa(f, fn, animar) {
          const p = new Lienzo(WW, H);
          fn(p);
          if (id === 'gris') p.ceniza();
          L.push({ f, c: p.canvas(), animar });
        }
      };
      const tipo = pintar(z);
      return { L, PAD, WW, sunX: z.centro, sunY: 0, hz: piso, rays: null,
        amb: ambiente(tipo, piso), vig: 'rgba(20,9,38,.47)' };
    };
  }

  // Hoshimura y Gion comparten tejados. En la plaza quedan abiertos los
  // puestos y el yagura. La calle de Gion se estrecha entre las machiya.
  // Paseo del río. Los reflejos y los puestos se pintan una vez en la
  // capa del pueblo. No hay un lienzo adicional ni filtros por fotograma.
  function ribera(p, z, calle, ancho) {
    const { piso:h, centro:c, W, WW } = z, rnd = sr(417);
    const agua = pal(calle ? '19224a 354879 3287a0 3f8e99' : '381f48 6f4165 493465 2e214c');
    const y = h-ancho;
    p.caja(0,y-3,WW,3,tinta);
    p.caja(0,y-3,WW,1,calle ? turquesa[2] : lacre[2]);
    p.franja(y,ancho,agua);
    for (let j=0;j<WW;j+=3) {
      const t=rnd();
      p.caja(j, y+ancho*t, 1+rnd()*6, 1, agua[floor(rnd()*4)]);
    }
    const luces = calle ? [turquesa[4],sakura[3],papel[3]] : [papel[2],papel[4],lacre[3]];
    for (let j=0;j<WW;j+=19) {
      const x = round(j + rnd()*10), color = luces[floor(rnd()*3)];
      p.luz(x,y+3,9,ancho*1.4,color,.43);
      for (let v=0;v<ancho;v+=2) {
        const u = x + round((rnd()-.5)*6);
        p.caja(u-1,y+v,2+floor(rnd()*4),1,mix(agua[1],color,(1-v/ancho)*.75));
      }
    }
    // Orilla de piedra y postes de cobre. El centro queda despejado.
    for (let i=0;i<WW;i+=17) {
      p.caja(i,h-3,17,3,piedra[0]); p.caja(i,h-3,16,1,piedra[3]);
      p.caja(i,h-2,16,1,piedra[1]);
    }
    for (const d of lados) for (let i=0;i<4;i++) {
      const x=round(c+d*(W*.19+i*47));
      p.caja(x-2,h-11,5,10,lacre[0]); p.caja(x-1,h-11,3,9,lacre[2]);
      p.caja(x-2,h-11,1,9,lacre[4]); p.caja(x-3,h-12,7,3,tinta);
      p.mancha(x+.5,h-13,2.3,2.6,papel[2]); p.set(x-1,h-14,crema);
      p.caja(x+(d<0?-47:0),h-9,47,2,vino);
      p.caja(x+(d<0?-47:0),h-9,47,1,lacre[3]);
    }
  }

  // Faroles de piedra tallada con dos planos de luz y flores a contraluz.
  function orla(p,z,calle) {
    const {H,W,centro:c} = z, rnd = sr(93);
    const ramo = calle ? pal('301933 8b386a ee77a2 ffbeb8 fff0bb') : pal('241b3a 782750 da4545 ff9854 ffdd93');
    for (const d of lados) {
      const x=round(c+d*(W*.5-10)), y=round(H*.81);
      p.caja(x-5,y,10,25,piedra[0]); p.caja(x-3,y,5,23,piedra[2]);
      p.caja(x-9,y-2,18,4,tinta); p.caja(x-8,y-2,16,1,piedra[4]);
      p.caja(x-7,y-15,14,13,piedra[1]); p.caja(x-6,y-14,12,11,papel[1]);
      p.caja(x-5,y-11,10,7,papel[3]); p.caja(x-4,y-9,8,4,papel[4]);
      for (const a of [-3,3]) p.caja(x+a,y-14,1,11,vino);
      p.caja(x-10,y-16,20,2,tinta);
      alero(p,x,y-17,23,7,añil);
      p.mancha(x,y-26,3,3,piedra[1]); p.caja(x-1,y-30,2,4,piedra[2]);
      p.luz(x,y-7,24,23,papel[1],.44);
      for (let i=0;i<14;i++) {
        const u=x-round(d*(rnd()*W*.13-6)), v=y+floor(rnd()*18)+4;
        p.line(u-d*4,v+10,u,v,pino[1],2);
        p.mancha(u-3*d,v+4,4,2,pino[3]);
        p.mancha(u+2*d,v+6,3,1.5,pino[2]);
        const r=1+rnd()*2;
        for (let j=0;j<5;j++) {
          const a=j*PI*.4, b=u+cos(a)*r, f=v+sin(a)*r*.8;
          p.mancha(b,f,r*.85,r*.75,ramo[f>v ? 1 : 3]);
          p.set(round(b),round(f-1),ramo[f>v ? 2 : 4]);
        }
        p.set(u,v,crema);
      }
    }
  }

  function pueblo(z) {
    const { W, WW, piso: h, escala: e, centro: c, capa, id } = z;
    const vivo = id !== 'gris', calle = id === 'gion';
    const plaza = calle ? .085 : .156, tejado = calle ? turquesa : añil;
    const torre = calle ? c + W * .02 : c - W * .035;
    const orilla = vivo ? clamp(round(h * .13), 8, 26) : 0;
    capa(0, p => {
      cielo(p, h, calle ? '0b1937 103c63 1b728b dd7298 ffb399' : '0b103b 232363 6953a5 e76786 ffaa73', 125);
      nubes(p, h, calle ? '2c3e7a 3c5389 6773a3 b585b1' : '433678 63438b 975897 e889a3');
      astro(p, round(c + W * (calle ? -.215 : .223)), round(h * (z.H > W ? .49 : .359)), round(e * (z.H > W ? 9 : 11)), pal('ffb4aa')[0], true);
      cordillera(p, h, h * .39, '533672 603774 9b567d');
      cordillera(p, h, h * .29, '2e2455 3e2c60 664779', 103);
      for (let i = 0; i < WW; i += 19) {
        const y = h - 5 - hash(i, 9) * 12;
        galeria(p, i, h, 19, h - y, añil, hash(i, 7) > .67 && vivo ? lacre[3] : añil[2]);
        alero(p, i, y, 23, 4, añil);
      }
    });
    capa(.34, p => {
      // Elevar la calle para abrir el canal delante de la primera línea.
      const h = z.piso - orilla;
      const foco = vivo ? papel[2] : piedra[1];
      if (calle) pagoda(p, torre, h - 2, 34 * e, 5, lacre, añil, foco);
      else if (vivo) {
        const ancho = clamp(h*.35,25,55);
        p.luz(torre,h-25,ancho*1.2,ancho*1.5,lacre[3],.36);
        const follaje = pal('2f1838 562041 b7424b f98556');
        for (const d of lados) {
          const u=torre+d*ancho*.97;
          masa(p,u,h-12,ancho*.49,13,follaje,72+d,true);
          p.luz(u,h-9,ancho*.48,19,papel[1],.29);
        }
        pagoda(p,torre,h-3,ancho,4,lacre,añil,papel[3]);
        for (const d of lados) farol(p,torre+d*ancho*.33,h-7,3);
      } else {
        const v = h - round(20 * e);
        for (const s of lados) {
          p.caja(torre + s * 10 - 1, v - 2, 3, h - v + 2, lacre[1]);
          p.line(torre + s * 10, h, torre - s * 10, v, lacre[0], 2);
        }
        galeria(p, torre, v, 26, 15, lacre, foco);
        alero(p, torre, v - 15, 42, 10, añil);
        for (let i = -2; i <= 2; i++) farol(p, torre + i * 6, v - 6, 2, vivo);
      }
      if (vivo) p.luz(torre, h - 22, W * .24, h * .43, papel[1], .22);
      for (const d of lados) {
        let x = c + d * W * plaza;
        for (let i = 0; i < 9; i++) {
          const w = round((24 + i * 9) * e);
          const a = x + d * w / 2;
          const alto = round((calle ? 23 : 13) * e * (1 + i * .28) + hash(i + 7, d) * 12);
          const y = h - alto;
          if (i === 1) masa(p, a - 15 * d, y - 6, 29, 22, calle ? sakura : arce, i, true);
          galeria(p, a, h, w, alto, vinoCasa, vivo && i % 3 !== 0 ? (calle ? lacre[2] : lacre[3]) : añil[1]);
          if (calle) galeria(p, a, h, w, alto * .49, vinoCasa, i % 2 ? papel[2] : lacre[3]);
          alero(p, a, y, w + 9, w * .24, tejado);
          alero(p, a, h - alto * .5, w + 7, w * .1, tejado);
          const u = a - d * w * .42;
          farol(p, u, h - alto * .36, min(5, 2 + i), vivo);
          x += d * w;
        }
        if (!calle) {
          const a = c + W * .324 * d;
          const tela = d > 0 ? turquesa : lacre;
          p.caja(a - 22, h - 15, 44, 16, vino);
          p.caja(a - 21, h - 14, 42, 9, foco);
          for (let i = 0; i < 9; i++) {
            const u = a - 22 + i * 5;
            p.caja(u, h - 20, 5, 9, i % 2 ? tela[3] : crema);
            p.caja(u, h - 13, 5, 3, i % 2 ? tela[2] : papel[3]);
            p.mancha(u + 1, h - 6, 2, 2, tela[2]);
          }
          p.caja(a - 24, h - 6, 47, 1, papel[1]);
        }
        const inicio = torre + 15 * d;
        guirnalda(p, inicio, h - 31, d * W * .46, 8, 2.5, vivo);
        if (vivo) {
          const x = c + d * W * .22;
          p.caja(x-1,h-40,2,40,tinta);
          p.caja(x-2,h-40,1,40,lacre[3]);
          farol(p,x,h-32,5);
          p.caja(x-4,h-10,8,10,piedra[0]);
          p.caja(x-5,h-10,10,2,piedra[3]);
        }
      }
    });
    capa(1, p => {
      if (vivo) ribera(p,z,calle,orilla);
      suelo(p, z, calle ? '61507a 3a3860 131d37 2f2640 a583bb' : '8a5874 554169 221936 2f2640 e4937c', 'losa');
      if (vivo) for (const d of lados) {
        reflejo(p, c + d * W * .326, h, h * .83, 19, papel[1], d + 64);
        reflejo(p, c + d * W * .19, h, h * .61, 11, papel[3], d + 19);
      }
      if (vivo) {
        reflejo(p, torre, h, h, 14, papel[2], 223);
        // Pétalos arrastrados a las juntas, fuera de la franja de combate.
        const rnd = sr(252), petalo = calle ? sakura : arce;
        for (const d of lados) for (let i=0;i<4;i++) {
          const x = c + d*W*(.15+rnd()*.34), y = h + (z.H-h)*(.45+rnd()*.48);
          for (let j=0;j<5;j++) {
            const u = x+rnd()*25, v = y+rnd()*5;
            p.caja(u,v+1,3,1,piedra[0]); p.caja(u,v,2,1,petalo[2]);
            p.set(u+j%2,v-1,petalo[3]);
          }
        }
      }
    });
    capa(1.26, p => {
      for (const d of lados) {
        const x = c + W * .5 * d;
        rama(p, x + 5 * d, 2, -d, min(96, W * .22), calle ? sakura : arce);
        for (const [i, alto, r] of [[.06,.32,9], [.136,.17,6]]) {
          const u = x - d * i * W, y = h * alto * (d > 0 ? .83 : 1.11);
          p.line(u, 0, u, y, tinta, 2);
          farol(p, u, y, r, vivo);
        }
      }
      flores(p, z, pino, sakura[2]);
      if (vivo) orla(p,z,calle);
    });
    return vivo ? calle ? 'pétalo' : 'festival' : 'ceniza';
  }
  const vinoCasa = pal('2a1a39 482340 82324a d16249 e89273');
  lugar('hoshimura', 'Linternas de Hoshimura', 'Capítulo 1', pueblo);
  lugar('gris', 'Hoshimura sin color', 'Capítulo 1', pueblo);
  lugar('gion', 'Gion de noche', 'Capítulo 6', pueblo);

  // Raíces, corteza irregular y enredaderas iluminadas por el claro.
  function tronco(p, x, y, ancho, d, R, ramas) {
    const rnd = sr(501 + round(x)), v = y * .53;
    const u = x + d * ancho * .5;
    for (let j = 0; j < y; j++) {
      const t = j / y, s = sin(j * .081 + x);
      const a = x + ancho * d * sin(t * PI) * .48 + s;
      const w = ancho * (.74 + .2 * t + t ** 9 * 1.2);
      const b = a - d * w * .5;
      p.caja(a - w / 2, j, w, 1, R[0]);
      p.line(b, j, b + d * w * (.37 + .16 * s), j, R[1]);
      p.line(b, j, b + d * w * .14, j, R[2]);
      if (rnd() < .67) p.set(b, j, R[3]);
      if (j % 5 === 0) {
        const z = a + w * .8 * (rnd() - .5);
        p.line(z, j - 7, z - 1, j - 1, R[1]);
      }
    }
    for (const s of lados) {
      p.line(u, v, x + s * ancho, v - y * .19, R[1], round(ancho * .46));
      p.line(x + s * ancho, v - y * .19, x + s * ancho * 2, v - y * .23, R[0], round(ancho * .29));
      for (let i = 0; i < 3; i++) {
        const a = x + s * ancho * (1 + rnd()), b = y - rnd() * 5;
        p.cap(x, y - ancho * .9, a, b, ancho * .4, R[0], { flat: 1, r1: 1 });
        p.line(x, y - ancho, a, b, R[2], 2);
      }
    }
    if (ramas) {
      rama(p, u, v - y * .33, -d, ancho * 3.5, ramas);
      for (let i = 0; i < 11; i++) {
        const a = u - d * rnd() * ancho * 3;
        const b = v - y * .25;
        p.line(a, 0, a, b + rnd() * 22, ramas[0]);
        for (let j = 0; j < b; j += 3) p.caja(a + (j % 2 ? 0 : -2), j + 8, 3, 2, ramas[1 + j % 3]);
      }
    }
  }
  function maleza(p, z, R, c) {
    const { piso: h, W, WW, centro } = z;
    const rnd = sr(338);
    for (let i = 0; i < WW; i += 6) {
      const y = h + rnd() * 6;
      if (abs(i - centro) < W * .116 + rnd() * 8) continue;
      masa(p, i, y, 9, 3 + rnd() * 5, R, i);
      for (let j = 0; j < 4; j++) {
        const a = i + rnd() * 7 - 4, b = y - rnd() * 6;
        p.line(a, y + 1, a + 1, b, R[2]);
        p.caja(a, b - 1, 2, 1, c);
      }
    }
  }
  function arboleda(p, z, R, hueco, hmax, hielo = false) {
    const { WW, W, piso: h, centro: c } = z, rnd = sr(83);
    for (let i = 0; i < WW; i += 6 + rnd() * 9) {
      const d = abs(i - c) / W;
      if (d < hueco) continue;
      const alto = hmax * (.26 + rnd() * .74) * min(1, .37 + (d - hueco) * 2.46);
      cedro(p, i, h + 3, alto, R, hielo);
    }
  }
  function baranda(p, y, R, separacion = 35) {
    p.caja(0, y - 13, p.w, 13, R[0]);
    for (let i = 0; i < p.w; i += separacion) {
      p.caja(i + 3, y - 12, separacion - 7, 8, R[1]);
      p.caja(i - 3, y - 19, 6, 19, R[2]);
      p.caja(i - 3, y - 19, 1, 18, R[3]);
      p.caja(i - 4, y - 20, 8, 4, R[0]);
      p.caja(i - 4, y - 20, 8, 1, R[4]);
    }
    p.caja(0, y - 13, p.w, 3, R[2]);
    p.caja(0, y - 13, p.w, 1, R[4]);
    p.caja(0, y - 5, p.w, 2, R[3]);
  }

  function bosque(z) {
    const { piso: h, W, WW, escala: e, centro: c, capa, id } = z;
    const puente = id === 'puente';
    const movil = z.H > 1.72 * W;
    const sol = c - round(W * (movil ? .18 : .158));
    const oro = pal('42243e 823649 c55e38 f7ab47');
    capa(0, p => {
      cielo(p, h, '202457 76457d e47376 ffaf61 ffe494', 29);
      nubes(p, h, '9c4f75 d3616a ee8366 ffc582');
      astro(p, sol, h * (movil ? .713 : .49), (movil ? 7 : 12) * e, miel);
      volcán(p, c + W * .164, h, round(h * (movil ? .31 : .56)), '785075 b05c74 ffe29c e89586');
      cordillera(p, h, h * (movil ? .18 : .44), '7b4762 9c5671 ea9274');
      cordillera(p, h, h * (movil ? .13 : .29), '493853 5e4061 ae5965', 140);
      arboleda(p, z, pal('452e51 583455 854055 c76b61'), .025, h * .54);
      p.luz(sol, h * .66, W * .44, h, papel[2], .55);
    });
    capa(.38, p => {
      arboleda(p, z, pino, .17, h * .96);
      if (!puente) torii(p, c + 4, h + 2, round(h * (movil ? .285 : .37)), lacre);
      for (const d of lados) {
        tronco(p, c + d * W * .443, h + 2, round(13 * e), d, piedra, oro);
        for (let i = 0; i < 5; i++) {
          const x = c + d * (W * (.22 + i * .09) + hash(i, d) * 18);
          masa(p, x, h - 4, 25, 5 + 2 * i, i % 2 ? oro : jade, i * 47 + d, true);
        }
      }
      p.luz(sol, h * .68, h * .93, h, papel[2], .29);
    });
    capa(1, p => {
      if (puente) {
        suelo(p, z, 'bc6546 863844 331a36 5f2b46 f69c58', 'madera');
        baranda(p, h, lacre);
      } else {
        suelo(p, z, 'c78350 a16b52 362745 56744a f9c867');
        maleza(p, z, jade, miel);
        for (const d of lados) toro(p, c + d * W * .22, h + 3, 1.16);
      }
      haces(p, z, sol, h * (movil ? .713 : .49), crema, .178);
      for (let j = 0; j < 16; j++) {
        const x = c + (hash(j, 4) - .5) * W * 1.24;
        const y = h + hash(j, 8) * h * .88;
        p.luz(x, y, hash(26, j) * 47 + 9, 6, j % 3 ? miel : tinta, .29);
      }
    });
    capa(1.26, p => {
      for (const d of lados) rama(p, c + d * W * .517, 7 + d * 6, -d, W * .193, arce);
      if (puente) baranda(p, z.H - 3, lacre, 62);
      else flores(p, z, jade, papel[2]);
    });
    return 'hoja';
  }
  lugar('bosque', 'Bosque de cedros', 'Capítulo 2', bosque);
  lugar('puente', 'Puente del barranco', 'Capítulo 2', bosque);

  // Los contrafuertes del gran cedro se ensanchan a ras de suelo. Las
  // estrías siguen la curva de cada raíz hasta la abertura del santuario.
  function cedroSagrado(p, z, corteza, musgo, luz) {
    const { piso: h, centro: c, W } = z;
    const ancho = min(W * .32, h * 1.55);
    const R = pal('0b1b31 1e3142 355046 537752 98cb69');
    const cuerda = pal('522d31 b57e43 f4c56e fff6d6');
    for (const d of lados) {
      const rnd = sr(622 + d);
      for (let j = 0; j < h; j++) {
        const t = j / h, u = t * t, q = sin(9 * t + d);
        const base = c + d * ancho * (.045 + .26 * t + .7 * u * u + .04 * q);
        const radio = ancho * (.13 + .09 * u - .05 * q) + 1.1 * sin(j * .26);
        const borde = base - d * radio;
        p.caja(base - radio, j, 2 * radio, 1, corteza[0]);
        for (let k = 0; k < 6; k++) {
          const a = borde + d * radio * (.08 + k * .31 + .04 * sin(13 * t + k));
          const n = k < 2 ? 2 : 1;
          const b = radio * (.22 + .09 * cos(17 * t + k));
          p.caja(a, j, b, 1, R[n]);
          if (sin(21 * t + k * 6.6) > -.6) p.caja(a, j, b * .33, 1, R[n + 1]);
        }
        p.caja(borde, j, 1 + rnd() * 2, 1, R[t > .47 ? 3 : 2]);
        if (j % 7 === 0 && t > .3 && t < .92) {
          const x = base + radio * (.28 + .57 * rnd()) * d;
          masa(p, x, j, 6 + rnd() * 6, 5, musgo, j + d);
          p.line(x, j, x, j + rnd() * 12, musgo[1], 1);
        }
      }
      masa(p, c + 9 * d, 9, 31, 18, musgo, 71 + d, true);
    }
    // Cuerda ceremonial trenzada y tiras de papel dobladas.
    const r = round(ancho * .47);
    for (let i = -r; i <= r; i++) {
      const u = i / r, y = round(h * (.69 - .13 * u * u));
      p.caja(c + i, y, 1, 4, cuerda[0]);
      p.caja(c + i, y, 1, 3, cuerda[1]);
      p.caja(c + i, y + (i + r) % 3, 1, 1, cuerda[2]);
    }
    for (const k of [-2,-1,0,1,2]) {
      const u = k * .36, x = round(c + r * u), y = round(h * (.69 - .13 * u * u)) + 2;
      for (let j = 0; j < 3; j++) {
        const a = x + (j % 2 ? -1 : 1);
        p.line(a, y + j * 3, a - 1, y + j * 3 + 3, cuerda[3], 2);
      }
    }
    p.luz(c, h - 5, ancho * .85, h * .64, luz, .61);
  }

  function selva(z) {
    const { piso: h, centro: c, escala: e, W, WW, capa, id } = z;
    const raiz = id === 'cedro';
    const luz = pal('b0ffba')[0];
    const musgo = pal('0a2335 103a40 18644e 68aa55');
    const corteza = pal('10162e 182639 31514b 669549');
    capa(0, p => {
      cielo(p, h, raiz ? '11162a 135355 599664 a4bc70' : '0b1f3b 115466 4ba58b b0e680');
      for (let i = 0; i < WW; i += 8) {
        const y = h * (.71 + hash(i, 9) * .21), w = 1 + 6 * hash(8, i);
        const a = i + 12 - hash(i, 0) * 24;
        const tono = mix(musgo[1], luz, hash(4, i) * .27);
        p.line(i, 0, a, y, tono, round(w));
        p.line(i, 1, a + w * 3, h * .4, tono, 2);
        masa(p, i, y, 18, 5, musgo, i);
      }
      p.luz(c, h * .63, W * .44, h * .78, luz, .84);
    });
    capa(.41, p => {
      for (const d of lados) {
        for (let i = 0; i < 6; i++) {
          const x = c + d * W * (.12 + i * .087 + .03 * hash(d, i));
          tronco(p, x, h, 7 + i, d, corteza, i % 2 ? null : musgo);
        }
        tronco(p, c + d * W * .39, h, 25 * e, d, corteza, musgo);
      }
      if (raiz) cedroSagrado(p, z, corteza, musgo, luz);
      else {
        torii(p, c + 3, h, h * .36, piedra, false);
        p.luz(c, h - 22, 36, 28, luz, .58);
      }
      for (let i = 0; i < WW; i += 9) peña(p, i, h + 1, 14, 3 + hash(i, 11) * 15, musgo);
    });
    capa(1, p => {
      suelo(p, z, raiz ? '95664d 655044 151b2c 284135 dca65a' : '48876b 326158 10172b 15383c a4ce77');
      haces(p, z, c - W * .038, h * .35, luz, .197);
      maleza(p, z, musgo, luz);
      for (let i = 0; i < 27; i++) {
        const u = c + (hash(i, 6) - .5) * W;
        const v = h + hash(8, i) * 18;
        p.luz(u, v - 3, 14, 14, luz, .41);
        p.line(u, v, u + 1, v - 4, jade[3]);
        p.mancha(u + 1, v - 4, 3, 1.6, luz);
        p.caja(u, v - 6, 2, 1, crema);
      }
      for (let i = 0; i < 13; i++) {
        p.luz(c + W * (hash(i, 7) - .5), h * (1.2 + hash(33, i)), 45, 6, luz, .17);
      }
    });
    capa(1.22, p => {
      for (const d of lados) rama(p, c + d * W * .5, 6, -d, W * .23, musgo);
      flores(p, z, musgo, luz);
    });
    return 'bosque';
  }
  lugar('aokigahara', 'Bosque de Aokigahara', 'Capítulo 10', selva);
  lugar('cedro', 'Raíces del Cedro Viejo', 'Mazmorra', selva);

  function bambu(p, x, h, w, inclinacion, R) {
    const segmento = max(14, round(h * .18));
    for (let y = 0; y < h; y++) {
      const u = x + y * inclinacion / h, k = (y + round(x)) % segmento;
      p.caja(u, y, w, 1, R[0]);
      p.caja(u, y, w * .76, 1, R[1]);
      p.caja(u, y, w * .37, 1, R[2]);
      if (k === 0) p.caja(u - 1, y, w + 2, 1, R[0]);
      if (k !== 1) continue;
      p.caja(u, y, w, 1, R[3]);
      if (w < 4) continue;
      const d = hash(u, 7) > .5 ? 1 : -1;
      p.line(u, y, u + d * 19, y - 11, R[1]);
      for (let j = 0; j < 5; j++) {
        const a = u + d * (5 + j * 3), b = y - j * 2;
        p.forma(R[1 + j % 2], [a, b], [a + d * 5, b - 4], [a + d * 11, b + (j % 2 ? 4 : -9)]);
      }
    }
  }
  function arashiyama(z) {
    const { piso: h, centro: c, W, WW, capa } = z;
    const verde = pal('46845a 649950 a8c057 d4ea86');
    capa(0, p => {
      cielo(p, h, '155757 429460 8aca68 ffe986');
      for (let i = 0; i < WW; i += 4) bambu(p, i, h, 3, hash(9, i) * 17, verde);
      p.luz(c + 14, h * .75, W * .37, h * .86, crema, .85);
    });
    capa(.4, p => {
      for (const d of lados) for (let i = 0; i < W * .5 + 90; i += 9 + hash(i, d) * 5) {
        bambu(p, c + d * (i + W * .05), h, 4 + 5 * hash(8, i), d * hash(d, i) * 28, i % 4 < 1 ? verde : jade);
      }
      p.luz(c, h * .78, W * .32, h, miel, .38);
    });
    capa(1, p => {
      suelo(p, z, 'cfa961 94754c 292a35 326141 ffdf88');
      haces(p, z, c + W * .034, h * .46, crema, .23);
      maleza(p, z, jade, crema);
      for (const d of lados) for (let i = 0; i < 4; i++) toro(p, c + d * (.16 + i * .096) * W, h + i * 4, .6 + i * .27);
    });
    capa(1.24, p => {
      for (const d of lados) bambu(p, c + d * W * .46, h * .75, 13, d * W * .17, jade);
      flores(p, z, jade, crema);
    });
    return 'bosque';
  }
  lugar('bambu', 'Bosque de bambú', 'Arashiyama', arashiyama);

  function templo(z) {
    const { piso: h, centro: c, W, escala: e, capa, id } = z;
    const inari = id === 'inari' || id === 'lluvia', nido = id === 'cuervos', sol = id === 'lluvia';
    const escarlata = pal('381631 861b30 bc3227 de472b ff9453');
    const monte = pal('1b2f4e 345678 578c96 95c3a9');
    const niebla = pal('9ee2c8')[0];
    capa(0, p => {
      cielo(p, h, sol ? '395f7c 909885 ffcd77 fffcb5' : inari ? '702441 ee5236 ffa746 fff6b3' : nido ? '11172e 293766 525c95 d0958d' : '294368 548e9a 9ec9ae ffd785', nido ? 73 : 0);
      if (!inari) {
        astro(p, c - W * .17, h * .38, 10 * e, nido ? nieve[2] : crema, nido);
        cordillera(p, h, h * .57, '345270 4e7987 79a19a', 137);
        arboleda(p, z, monte, .032, h * .86);
        p.luz(c, h * .66, W * .36, h * .61, nido ? nieve[2] : niebla, .73);
      } else arboleda(p, z, sol ? monte : otoño, .03, h * 1.16);
    });
    capa(.4, p => {
      arboleda(p, z, sol ? jade : inari ? arce : pino, .22, h * 1.4);
      if (inari) {
        for (let i = 0; i < 6; i++) {
          const alto = round((.21 + i * i * .037) * h);
          torii(p, c, h - (5 - i) * 2, alto, escarlata, i === 5);
        }
        p.luz(c, h * .83, h * .72, h * .93, papel[2], .64);
        p.luz(c, h * .91, h * .29, h * .4, crema, .73);
      } else {
        for (let i = 0; i < 16; i++) {
          const w = 26 + i * 3;
          p.caja(c - w / 2, h - i * 2, w, 2, piedra[1]);
          p.caja(c - w / 2, h - i * 2, w, 1, piedra[3]);
        }
        pagoda(p, c, h - 25, 42 * e, nido ? 4 : 3, lacre, añil, papel[3]);
        if (!nido) torii(p, c, h - 9, 30, lacre);
        p.luz(c, h - 16, W * .46, 32, niebla, .5);
      }
      for (const d of lados) {
        tronco(p, c + d * W * .43, h, 19 * e, d, inari ? lacre : añil, sol ? jade : inari ? arce : pino);
        for (let i = 0; i < 5; i++) masa(p, c + d * W * (.14 + .084 * i), h, 22, 7 + i * 2, inari && !sol ? otoño : jade, 88 + i, true);
      }
    });
    capa(1, p => {
      suelo(p, z, sol ? '8c8177 585567 1d1c36 4d4856 ffde9f' : inari ? 'd77745 914646 341d37 79253e f0bb66' : '778b91 53647b 1a2034 263148 a2bc9f', 'losa');
      for (const d of lados) for (let i = 0; i < 4; i++) {
        const x = c + d * W * (.145 + .101 * i);
        toro(p, x, h + i * 3, .67 + i * .32);
        reflejo(p, x, h + i * 4, 26 + i * 12, 7, inari ? papel[1] : papel[2], i * 71 + d);
      }
    });
    capa(1.24, p => {
      for (const d of lados) {
        rama(p, c + d * W * .52, 8, -d, W * .209, inari && !sol ? otoño : jade);
        if (inari) {
          const x = c + d * W * .43;
          p.line(x, 0, x, 23, tinta, 2);
          farol(p, x, 26, 8);
        }
      }
      flores(p, z, sol ? jade : inari ? arce : pino, inari ? miel : crema);
    });
    return id === 'lluvia' ? 'sol' : inari ? 'brasa' : 'aves';
  }
  const otoño = pal('471337 9c183a df422b ff8532');
  lugar('kurama', 'Monte Kurama', 'Capítulo 3', templo);
  lugar('cuervos', 'Nido de los Cuervos', 'Mazmorra', templo);
  lugar('inari', 'Fushimi Inari', 'Capítulo 5', templo);
  lugar('lluvia', 'Sendero de la Lluvia con Sol', 'Mazmorra', templo);

  function agua(p, y, h, tonos) {
    p.franja(y, h, tonos);
    const rnd = sr(999);
    for (let i = 0; i < p.w * h / 10; i++) {
      const x = rnd() * p.w, t = rnd();
      const c = mix(entre(tonos, t), i % 2 ? tonos[0] : tonos[2], .42);
      p.caja(x, y + t * h, 1 + rnd() * (5 + 12 * t), 1, c);
    }
  }
  function paisaje(z) {
    const { piso: h, centro: c, W, WW, escala: e, capa, id } = z;
    const rio = id === 'rio';
    const trigo = pal('466039 809341 bfbb43 f6db6b');
    const roca = pal('36223c 523151 815062 d28a67');
    const movil = z.H > 1.72 * W;
    const orillaY = round(h * (movil ? .872 : .69)), sx = c + W * .137;
    capa(0, p => {
      cielo(p, h, rio ? '392d70 b15586 f58064 ffce68 fff5aa' : '1676af 40c2cc a2e5cd fffbc5');
      nubes(p, h, rio ? '9c4471 db6068 f89670 ffd084' : '79cadd a9e6df d9f6e5 fffada');
      if (rio) {
        astro(p, sx, h * (movil ? .731 : .52), (movil ? 6 : 13) * e, miel);
        cordillera(p, orillaY, h * .26, '8b4967 a85265 ea7563');
      } else volcán(p, c - W * .146, orillaY + 2, round(h * (movil ? .20 : .39)), '4179a3 639cb0 fdf7da d3ebe6');
      cordillera(p, orillaY, h * (movil ? .09 : .19), rio ? '503053 60335a aa5c6b' : '2d6f70 428477 83b461', 172);
      for (let i = 0; i < WW; i += 22) {
        const y = orillaY - 5 - hash(21, i) * 7;
        if (rio) {
          galeria(p, i, orillaY, 19, orillaY - y, vinoCasa, miel);
          alero(p, i, y, 24, 5, añil);
        } else masa(p, i, y + 7, 18, 6, jade, 6 + i);
      }
      pagoda(p, c + W * (rio ? -.13 : .18), orillaY, movil ? 20 : 23 * e, movil ? 3 : 4, rio ? vinoCasa : piedra, añil, rio ? miel : crema);
    });
    capa(.42, p => {
      agua(p, orillaY, h - orillaY + 4, pal(rio ? 'ffaf72 b56178 574369' : 'f1de8c 85cdb0 4a9996'));
      if (rio) {
        reflejo(p, sx, orillaY, h - orillaY, 23, crema, 31);
        for (let i = 0; i < WW; i += 34) peña(p, i, h - 5 - 7 * sin(i * .04), 12, 5, roca);
        for (const d of lados) {
          const x = c + W * d * .42;
          galeria(p, x, orillaY + 13, 72, 12, vinoCasa, miel);
          alero(p, x, orillaY, 88, 13, añil);
          guirnalda(p, x - 33, orillaY, 66, 2, 2);
        }
      } else {
        const grano = sr(902);
        const filas = movil ? 2 : 4;
        for (let i = 0; i < filas; i++) {
          const y = orillaY + (h - orillaY) * i / filas;
          p.caja(0, y, WW, 2 + i, trigo[1]);
          p.caja(0, y, WW, 1, trigo[3]);
          for (let j = 0; j < WW; j += 2) {
            const v = y - 1 - grano() * 3.4 + sin(j * .14 + i);
            p.line(j, y + 1, j + 2, v, trigo[1]);
            p.line(j, y, j - 2, v + 1, trigo[2]);
            p.caja(j + 1, v, 2, 1, i % 2 ? trigo[3] : crema);
          }
        }
      }
      for (const d of lados) tronco(p, c + W * d * .48, h, 12 * e, d, rio ? añil : piedra, rio ? sakura : jade);
    });
    capa(1, p => {
      suelo(p, z, rio ? 'd78e65 925063 33293e 503756 ffcd85' : 'e7b35c b8824e 3e542c 8ba644 ffe894');
      if (rio) {
        for (let i = 0; i < WW; i += 11) peña(p, i, h + 1, 10, 2 + hash(i, 11) * 6, roca);
      } else {
        maleza(p, z, trigo, crema);
        haces(p, z, c + W * .15, h * .53, crema, .12);
      }
    });
    capa(1.23, p => {
      for (const d of lados) rama(p, c + d * W * .51, 4, -d, W * .18, rio ? sakura : jade);
      flores(p, z, rio ? pino : trigo, rio ? sakura[3] : blanco);
    });
    return rio ? 'pétalo' : 'aves';
  }
  lugar('rio', 'Río Kamo', 'Capítulo 4', paisaje);
  lugar('llanura', 'Arrozales del camino', 'Llanura', paisaje);
  // El Kaminarimon aparece también en el telón del teatro.
  function puerta(z) {
    const { W, WW, piso: h, centro: c, escala: e, capa, id } = z;
    const teatro = id === 'trueno', torre = c + W * .236;
    const rojo = pal('200e25 4d1026 8c1630 b31d32 e13a37');
    capa(0, p => {
      cielo(p, h, teatro ? '380f27 97203b d84835 ffc267' : '101539 2b2f62 6d69aa eba996');
      nubes(p, h, teatro ? '7e1736 9c2645 ff9841 ffe682' : '23204c 302960 4b4882 8482ba');
      if (teatro) astro(p, c, h * .62, 33 * e, miel);
      else {
        const x = c - W * .205, rnd = sr(338);
        p.luz(x, h * .29, 94, 88, nieve[3], .72);
        let a = x, b = 0;
        for (let j = 1; j < 13; j++) {
          const u = x + rnd() * 24 - 12, v = h * j * .064;
          p.line(a, b, u, v, nieve[3], j < 4 ? 2 : 1);
          if (j % 3 === 2) p.line(a, b, u - 10, v + 6, nieve[3]);
          a = u; b = v;
        }
      }
      for (let i = 0; i <= WW; i += 14) {
        const alto = hash(i, 5) * h * .5;
        p.caja(i, h - alto, 14, alto + 1, añil[1]);
        for (let j = 4; j < alto; j += 6)
          p.caja(i + 3, h - j, 9, 2, hash(i, j) < .77 ? añil[2] : lacre[3]);
      }
      pagoda(p, torre, h, 43 * e, 5, lacre, añil, miel);
    });
    capa(.46, p => {
      const y = h * .47, w = min(W * .46, 181 * e);
      for (const d of lados) {
        for (let i = 1; i < 7; i++) {
          const x = c + d * (w * .34 + 37 * i * e);
          const v = h - (16 + 4 * i) * e;
          galeria(p, x, h, 37 * e, h - v, vinoCasa, i % 2 ? lacre[3] : miel);
          alero(p, x, v, 43 * e, 7 * e, añil);
          farol(p, x - 15 * d, v + 9, 4);
        }
        galeria(p, c + d * w * .265, h, w * .178, h - y, lacre, lacre[1]);
        for (const k of [.168, .36]) {
          const x = c + d * w * k;
          p.caja(x - w * .034, y, w * .068, h - y, lacre[1]);
          p.caja(x - w * .022, y + 7, w * .034, h - y - 7, lacre[2]);
          p.caja(x - w * .038, h - 9, w * .076, 10, lacre[0]);
          p.caja(x - w * .036, h - 9, w * .072, 1, miel);
        }
        farol(p, c + d * w * .27, y + (h - y) * .48, w * .049);
      }
      galeria(p, c, y + 6, w * .82, 10, lacre, miel);
      alero(p, c, y - 5, w, h * .218, añil);
      farol(p, c, y + h * .255, min(w * .132, h * .128));
      p.luz(c, y + h * .25, w * .53, h * .55, papel[1], .38);
    });
    capa(1, p => {
      suelo(p, z, teatro ? 'b36352 7f354d 29122f 301b39 ffc287' : '4e5680 363e66 13162c 24163a 9ca6e8', teatro ? 'madera' : 'losa');
      reflejo(p, c, h, h, 19, papel[1], 432);
      for (const d of lados) {
        for (let i = 0; i < 3; i++) reflejo(p, c + W * d * (.13 + i * .146), h + 1, h * .66, 10, miel, i + 11);
        if (!teatro) {
          toro(p, c + W * d * .43, h + 4, 1.64);
          continue;
        }
        for (let i = 0; i < W * .22; i++) {
          const t = i / (W * .22), x = c + d * W * .5;
          for (let j = 0; j < h; j++) {
            const curva = sin(j / h * 2.16);
            const v = sin(i * (.32 + curva * .44));
            if (t < 1 - curva * .68) p.set(x - i * d, j, j > h * .71 && j < h * .76 ? miel : entre(rojo, .45 + v * .4));
          }
        }
      }
    });
    capa(1.24, p => {
      if (teatro) guirnalda(p, c - W * .52, 0, W * 1.04, 4, 3);
      else for (const d of lados) {
        const x = c + d * W * .47;
        alero(p, x, h * .13, W * .28, 17, añil);
        farol(p, x - d * 6, h * .33, 9);
      }
      orilla(p, z, teatro ? rojo : añil);
    });
    return teatro ? 'brasa' : 'lluvia';
  }
  lugar('asakusa', 'Asakusa en tormenta', 'Capítulo 7', puerta);
  lugar('trueno', 'Teatro bajo la Puerta del Trueno', 'Mazmorra', puerta);

  const coral = pal('351f53 802d74 de4776 ff9791');
  function arrecife(p, x, y, h, R, semilla) {
    const rnd = sr(semilla + 44);
    function ramaMarina(a, b, l, inclinacion, s) {
      const u = a + inclinacion * l, v = b - l;
      p.line(a, b, u, v, R[0], s + 1);
      p.line(a, b, u, v, R[s > 2 ? 1 : 2], s);
      if (s === 1) { p.set(u, v, R[3]); return; }
      for (const d of lados) ramaMarina(u, v, l * (.44 + rnd() * .49), d * rnd() + inclinacion * .4, s - 1);
    }
    ramaMarina(x, y, h * .42, rnd() * .6 - .3, 4);
  }
  function oceano(z) {
    const { W, WW, piso: h, centro: c, escala: e, capa, id } = z;
    const gruta = id === 'marea', roca = pal('0b1838 122357 234788 3691a8');
    const abanico = pal('202464 1f5c88 159dab 7bfcc7');
    capa(0, p => {
      cielo(p, h, gruta ? '254a9c 183571 111d4e 140e37' : '94ffde 239cbe 26458f 23195d', 67);
      for (let i = 0; i < WW; i += 22) {
        const r = hash(i, 17) * 2;
        for (let j = 0; j < h; j++) {
          const x = i - j * .44, t = j / h;
          const a = min(1, .21 * r * (1 - t));
          p.luz(x, j, 9 + t * 17, 1, turquesa[4], a);
        }
        p.caja(i - 9, r * 6, r * 16, 1, abanico[2]);
      }
      for (let i = 0; i < WW; i += 26) {
        const alto = h * (.18 + .54 * hash(178, i)) * (.2 + abs(c - i) / W);
        peña(p, i, h, 28, alto, roca);
        arrecife(p, i, h - alto * .83, 26, roca, i);
      }
    });
    capa(.47, p => {
      if (!gruta) {
        for (const d of lados) {
          const x = c + d * min(54 * e, W * .188);
          galeria(p, x, h, 70 * e, h * .13, lacre, turquesa[4]);
          alero(p, x, h * .87, 75 * e, h * .09, turquesa);
          pagoda(p, x, h - 8, 31 * e, 4, lacre, turquesa, miel);
          p.luz(x, h * .85, 36, 31, turquesa[4], .33);
        }
        pagoda(p, c, h - 6, 54 * e, 4, lacre, turquesa, crema);
        torii(p, c, h + 5, h * .31, turquesa);
        p.luz(c, h * .77, 63 * e, h * .42, miel, .37);
      }
      for (const d of lados) {
        for (let i = 0; i < 13; i++) {
          const x = c + d * W * ((gruta ? .15 : .23) + .027 * i), y = h - i * 2;
          const alto = e * (6 + i * hash(d, i) * 4);
          arrecife(p, x, y, alto * 1.2, i % 3 ? abanico : coral, 36 + i);
          peña(p, x, y + 12, 13, 13, roca);
          if (gruta) peña(p, x, 0, 19, -alto * 1.37, roca);
        }
      }
      if (gruta) {
        torii(p, c, h, h * .53, turquesa);
        p.luz(c, h * .85, W * .36, h * .68, abanico[3], .8);
      }
    });
    capa(1, p => {
      suelo(p, z, gruta ? '235d7c 283968 0a1430 20215a 51e5ce' : '409697 36548b 101b43 1e2e69 82f1ce');
      reflejo(p, c, h, h, 24, turquesa[4], 711);
      for (const d of lados) for (let i = 0; i < 6; i++) {
        const x = c + d * W * (.21 + i * .061);
        arrecife(p, x, h + 4, (i + 2) * 5, i % 2 ? coral : abanico, 312 + i);
        peña(p, x + 4, h + 8, 14, 8, roca);
      }
    });
    capa(1.27, p => {
      orilla(p, z, roca);
      for (const d of lados) for (let i = 0; i < 8; i++) {
        const x = c + d * W * (.36 + .019 * i);
        arrecife(p, x, z.H, 14 + 7 * i, i % 3 ? coral : abanico, 118 + i);
      }
    });
    return 'mar';
  }
  lugar('ryugu', 'Ryūgū-jō', 'Capítulo 8', oceano);
  lugar('marea', 'Gruta de la Noche Marina', 'Mazmorra', oceano);
  function jizo(p, x, y, s) {
    p.mancha(x, y - 4 * s, s * 5, s * 7, piedra[0]);
    p.mancha(x, y - 5 * s, s * 4, s * 6, piedra[2]);
    p.caja(x - s * 6, y - 2 * s, s * 12, 3 * s, piedra[1]);
    p.forma(lacre[2], [x - 5 * s, y - 10 * s], [x, y - 4 * s], [x + 5 * s, y - 10 * s]);
    p.mancha(x, y - 14 * s, s * 5, s * 5, piedra[0]);
    p.mancha(x, y - 14 * s, s * 4, s * 4, piedra[3]);
    for (const d of lados) p.caja(x + d * s * 2 - 1, y - 13 * s, 2, 1, piedra[0]);
    p.mancha(x, y - 17 * s, s * 5, s * 3, lacre[2]);
    p.mancha(x, y - 19 * s, s * 4, s * 1.5, nieve[3]);
  }
  function invierno(z) {
    const { piso: h, centro: c, W, escala: e, capa, id } = z;
    const rosa = id === 'cerezo';
    const seda = pal('412950 974381 e68bb7 fff7f4');
    const blancoRojo = pal('65284d 97384a f05b42 ff8844 fffec6');
    capa(0, p => {
      cielo(p, h, rosa ? '592c77 b3558c f98a94 fff4bd' : '213060 445689 8397c8 ffc697', 84);
      astro(p, c - W * .179, h * .35, 12 * e, rosa ? papel[2] : nieve[3], true);
      cordillera(p, h, h * .59, rosa ? '7a3562 a3436e f498a1' : '4e5890 606fa8 c3ccdd');
      if (!rosa) {
        const x = c + W * .206;
        for (const d of lados) {
          let anterior = x;
          for (let j = 0; j < 11; j++) {
            const y = h * (.1 + j * .09), a = x + d * e * (.38 + .174 * j * j);
            p.line(anterior, y - h * .09, a, y, blancoRojo[2], j < 5 ? 1 : 2);
            p.line(x * 2 - anterior, y - h * .09, a, y, blancoRojo[3]);
            if (j > 2 && !(j % 3)) {
              const r = abs(x - a) + 2;
              p.caja(x - r, y, 2 * r, 3, lacre[1]);
              p.caja(x - r, y + 1, 2 * r, 1, blancoRojo[4]);
            }
            anterior = a;
          }
        }
        p.luz(x, h * .48, 29, 43, miel, .24);
      }
      arboleda(p, z, rosa ? seda : nieve, .335, h * 1.06, true);
    });
    capa(.4, p => {
      if (rosa) pagoda(p, c, h - 1, 63 * e, 4, lacre, añil, papel[3], true);
      else {
        galeria(p, c, h, 100 * e, 29 * e, lacre, miel);
        alero(p, c, h - 24 * e, 141 * e, h * .23, añil, true);
        alero(p, c, h - 41 * e, 96 * e, h * .18, añil, true);
        torii(p, c, h, 34 * e, lacre);
      }
      p.luz(c, h * .92, W * .27, h * .54, papel[2], .39);
      for (const d of lados) {
        for (let j = 0; j < 7; j++) {
          const x = c + W * (.295 + .06 * j) * d;
          if (rosa) tronco(p, x, h, 6, d, piedra, seda);
          else cedro(p, x, h, h * (.47 + hash(98, j)), nieve, true);
          peña(p, x, h, 22, 9, nieve, true);
        }
      }
    });
    capa(1, p => {
      suelo(p, z, rosa ? 'df95b1 b175a0 3b2d62 a35f8c fff1ea' : '9caedd 7482b1 2d3454 7589b3 e5faff');
      for (const d of lados) {
        for (let i = 0; i < 4; i++) {
          const x = c + W * d * (.14 + i * .102);
          const s = .69 + .25 * i;
          jizo(p, x, h + 1 + i * 2, s);
          if (i % 2) toro(p, x - d * 12, h + 2 + i * 2, s, true);
          p.mancha(x, h + i * 2 + 3, s * 7, s, nieve[3]);
        }
      }
    });
    capa(1.25, p => {
      for (const d of lados) rama(p, c + d * W * .51, 4, -d, W * .204, rosa ? seda : nieve);
      orilla(p, z, nieve, true);
    });
    return rosa ? 'pétalo' : 'nieve';
  }
  lugar('zojoji', 'Zōjō-ji en la nieve', 'Capítulo 9', invierno);
  lugar('cerezo', 'Castillo del Cerezo de Invierno', 'Mazmorra', invierno);

  function amanecer(z) {
    const { piso: h, centro: c, W, escala: e, capa } = z;
    const roca = pal('211637 482647 933e53 fa965b');
    const ascua = pal('371631 711c42 b1273b f46023 fffda4');
    const movil = z.H > 1.72 * W;
    const sol = c - W * .174, alto = h * (movil ? .723 : .57);
    capa(0, p => {
      cielo(p, h, '352364 8d3971 ef6547 ffb740 fff9b8', 32);
      nubes(p, h, 'af3761 e25643 ff9744 ffce55');
      astro(p, sol, alto, (movil ? 6 : 16) * e, papel[2]);
      volcán(p, c + W * (movil ? .069 : .088), h, round(h * (movil ? .34 : .56)), '5b2a56 b44361 ffdb8c ef8061');
      cordillera(p, h, h * (movil ? .115 : .34), '6e274d 99334c f47e3b', 60);
    });
    capa(.42, p => {
      nubes(p, h, '924356 c75e54 f78f45 ffd468', true);
      for (const d of lados) {
        const x = c + W * d * .334;
        const altoRoca = h * (d > 0 ? .26 : .23);
        peña(p, x, h + 4, movil ? W * .18 : 69 * e, altoRoca, roca);
        torii(p, x, h + 5 - altoRoca, movil ? 16 : 31 * e, ascua);
        for (let i = 0; i < 8; i++) {
          const u = x + d * 12 * i, alto = h * (.18 + hash(i, d) * i * .092);
          peña(p, u, h + 7, 14 + i * 3, alto, roca);
        }
      }
      p.luz(c, h, W * .49, h * .49, papel[2], .74);
    });
    capa(1, p => {
      suelo(p, z, 'b15a53 7d3852 2e1539 612247 f68948');
      haces(p, z, sol, alto, papel[3], .17);
      for (let x = 0; x < p.w; x += 14) {
        const t = abs(x - c) / W;
        peña(p, x, h + 6 * hash(4, x), 16, 5 + t * hash(x, 4) * 27, roca);
      }
      reflejo(p, c - W * .15, h, h * .87, 24, papel[2], 119);
    });
    capa(1.22, p => orilla(p, z, roca));
    return 'brasa';
  }
  lugar('fuji', 'Monte Fuji', 'Capítulo 11', amanecer);

  function firmamento(z) {
    const { piso: h, centro: c, W, escala: e, capa, id } = z;
    const final = id === 'silencio';
    const roca = final ? pal('0b0920 1c102f 441d58 e469b9') : pal('171647 323478 6856a5 fdd5ac');
    const seda = pal('29254e 594779 9f7eb0 f8c598 ffffb8');
    const violeta = pal('46158b 912dd9 e049cb ffbdef');
    capa(0, p => {
      cielo(p, h, final ? '0c051d 250d4a 82225e ff5579' : '090c33 312576 8e51a8 f991ac', 219);
      const rnd = sr(721);
      if (final) {
        // La barra de vínculo cruza el centro del cielo. Bajo ella
        // queda sitio para la corona sin recortar el disco del eclipse.
        const vertical = z.H > W;
        const y = h * (vertical ? .675 : .602), r = h * (vertical ? .142 : .201);
        for (let j = 0; j < 222; j++) {
          const a = rnd() * PI * 2, v = r * (1 + rnd() ** 3 * .59);
          p.line(c + r * sin(a), y + r * cos(a), c + v * sin(a), y + v * cos(a), violeta[j % 4]);
        }
        p.luz(c, y, 2 * r, 2 * r, violeta[2], .95);
        p.mancha(c, y, r + 2, r + 2, violeta[2]);
        p.mancha(c, y, r, r, violeta[3]);
        p.mancha(c + 1, y - 1, r - 1, r - 1, roca[0]);
      } else {
        for (let i = 0; i < 500; i++) {
          const x = rnd() * p.w, v = (rnd() - .5) * (rnd() * h), y = h * .39 + v - (x - c) * .36;
          if (i % 5) p.set(x, y, mix(rosaGalaxia, blanco, rnd()));
          else p.luz(x, y, 22, 15, rosaGalaxia, .32);
        }
        astro(p, c - W * .173, h * .363, 9 * e, nieve[3], true);
      }
    });
    capa(.4, p => {
      nubes(p, h, final ? '220a36 320f4e 5c165d b03372' : '503887 84549e b972ac fbb4ba', true);
      const rnd = sr(411);
      for (const d of lados) for (let i = 0; i < 21; i++) {
        const t = .107 + rnd() * .396, x = c + W * t * d;
        const y = (1 - t * 2 + rnd() * .38) * h, w = (.23 + rnd() * 1.58) * Math.sqrt(W) * t;
        peña(p, x, y, w, w * 1.63, roca);
        if (final) p.line(x + w * .3, y - w, x + w * .37, y - w * 3, roca[0], 2);
      }
      if (!final) {
        const x = c + W * .197, y = h * .62;
        peña(p, x, y + h * .18, 31 * e, h * .18, roca);
        torii(p, x, y, h * .32, seda);
      }
    });
    capa(1, p => {
      suelo(p, z, final ? '692452 3e1943 130d29 220d33 bf417a' : '8676af 534c96 201a4c 462e72 ffd1ac', 'losa');
      if (!final) {
        for (let i = 0; i < 21; i++) {
          const v = h * (.436 + i * .027), w = 9 + i * 1.27 + i * i * .108;
          p.caja(c - w * .5, v, w, h * .032, seda[1]);
          p.caja(c - w * .5, v, w, 1, i % 3 ? seda[3] : seda[4]);
        }
        p.luz(c, h * .52, 39, 42, crema, .88);
        reflejo(p, c, h, h, 22, papel[3], 100);
      }
      for (const d of lados) for (let i = 0; i < 9; i++) {
        const x = c + W * d * (.187 + i * .045);
        peña(p, x, h + i, 12, (final ? 9 : 4) + i * 2 * hash(i, 17), roca);
        if (final) p.line(x, h + i - 8, x - i * d, h * (.9 - i * .054), roca[0], i);
        else if (!(i % 3)) toro(p, x, h + i * 2, .6 + i * .123);
      }
    });
    capa(1.25, p => orilla(p, z, roca));
    return final ? 'tinta' : 'estrellas';
  }
  const rosaGalaxia = pal('cb6bbe')[0];
  lugar('cielo', 'Escalera de las Estrellas', 'Capítulo 12', firmamento);
  lugar('silencio', 'El Silencio', 'Batalla final', firmamento);
  function cristal(p, x, y, alto, dx, R) {
    const u = x + dx, v = y - alto * .74, w = max(2, abs(alto) * .13);
    p.forma(R[0], [x - w, y], [u - w, v], [u, y - alto], [u + w, v], [x + w, y]);
    p.forma(R[1], [x, y], [u, v], [u + w, v], [x + w, y]);
    p.forma(R[2], [u - w, v], [u, y - alto], [u + w, v], [u, v + 2]);
    p.line(u - w, v, u, y - alto, R[3]);
    p.line(u - w, v, x - w, y, R[2]);
    p.luz(u, v, 2.9 * w, 4 * w, R[2], .37);
  }
  // Las corrientes pertenecen al plano del lago. Quedan detrás de la roca,
  // los combatientes y el HUD incluso durante las sacudidas de cámara.
  function corriente(p, x, y, ancho, fondo, lava, chorros) {
    const R = pal(lava ? 'b02539 eb3f23 ff8023 ffc03b fff396' : '156989 2399aa 46c9cc 92f4e4 e7ffed');
    const rnd = sr(350 + round(x)), h = fondo - y;
    for (let i = 0; i < ancho;) {
      const w = 1 + floor(rnd() * ancho * .14), k = i === 0 ? 0 : floor(rnd() * 3);
      const u = x + i, t = y + rnd() * 2;
      p.caja(u, t, w, fondo - t, R[k]);
      p.caja(u, t, w, 2, R[3]);
      p.caja(u, t + 2, 1, h * (.1 + rnd() * .64), R[k + 2]);
      const espuma = h * (.11 + .26 * hash(i, round(x)));
      p.caja(u, fondo - espuma, w, espuma, R[k + 1]);
      if (i % 2 || !i) chorros.push({ x: round(u), y: round(t), h: floor(h) - 4, f: rnd() });
      i += w;
    }
    const c = x + ancho / 2;
    p.mancha(c, fondo, ancho * .91, 2, R[2]);
    for (let i = 0; i < ancho * 1.4; i++) {
      const u = c + (rnd() - .5) * ancho * 1.5;
      if (!lava) p.mancha(u, fondo - rnd() * 3, 1 + rnd() * 3, 1 + rnd() * 2, R[2 + i % 3]);
      p.caja(u, fondo - rnd() * 9, 1, 1, R[4]);
      p.caja(u - 2, fondo + rnd() * 5, 2 + rnd() * 4, 1, R[2 + i % 3]);
    }
    p.luz(c, fondo - 2, ancho * 2, h * .54, R[3], .52);
  }

  // El guardián de la puerta se talla en dos mitades desde el eje del hocico.
  function umbralOrochi(p, c, y, r) {
    const [negro, sombra, piedra, cobre, oro] = pal('230f24 411830 75283b bc4735 ff982b');
    for (const d of lados) {
      const cara = (color, ...pts) => p.forma(color, ...pts.map(([u, v]) => [c + d * r * u, y + r * v]));
      cara(sombra, [0, -.76], [.46, -.61], [.98, -.83], [.78, -.27], [.88, .12], [.55, .68], [0, .8]);
      cara(cobre, [.44, -.35], [.92, -.84], [1.17, -1.21], [1, -.54], [.67, -.2]);
      cara(piedra, [.44, -.35], [1.17, -1.21], [.75, -.32]);
      cara(piedra, [0, -.75], [.56, -.55], [.23, -.22], [0, -.06]);
      cara(negro, [.07, -.06], [.79, -.38], [.65, .16], [.23, .22]);
      cara(oro, [.17, .01], [.63, -.19], [.5, .08], [.3, .1]);
      cara(crema, [.23, .01], [.55, -.1], [.47, .04], [.29, .06]);
      cara(negro, [.4, -.11], [.44, -.03], [.39, .15], [.36, -.02]);
      cara(cobre, [.07, 0], [.18, -.19], [1, -.48], [.64, -.24]);
      cara(piedra, [.53, .21], [.85, .08], [.51, .53], [.39, .36]);
      cara(negro, [0, .36], [.51, .43], [.62, 1.18], [0, 1.18]);
      cara(cobre, [.31, .49], [.53, .34], [.48, .8], [.28, 1.05]);
      cara(oro, [.43, .47], [.53, .34], [.48, .8], [.28, 1.05]);
      cara(piedra, [0, -.16], [.24, .22], [.39, .36], [.23, .51], [0, .49]);
      cara(negro, [.08, .38], [.15, .24], [.26, .32], [.19, .39]);
      cara(oro, [0, -.64], [.13, -.45], [0, -.2]);
      p.luz(c + d * r * .39, y, r * .56, r * .32, oro, .42);
    }
    p.luz(c, y + r, r * 1.4, r * .68, cobre, .68);
  }

  function geoda(p, c, y, r, gema) {
    // Doble corona rota alrededor de una aguja de cristal suspendida.
    for (let j = 0; j < 32; j++) {
      const a = j * PI / 16;
      if (j % 8 === 3 || j === 20 || j === 31) continue;
      const tramo = (t, l) => [c + r * l * cos(t), y + r * l * sin(t)];
      const b = a + .16, color = j % 4 === 0 ? gema[2] : gema[1];
      p.forma(gema[0], tramo(a, 1), tramo(a, .85), tramo(b, .85), tramo(b, 1));
      p.line(...tramo(a, .85), ...tramo(b, .85), color);
      p.line(...tramo(a, 1.1), ...tramo(b, 1.1), gema[1]);
      if (j % 4 === 0) p.line(...tramo(a, 1), ...tramo(a, 1.2), gema[2]);
    }
    p.luz(c, y, r * 1.4, r * 1.4, gema[2], .66);
    p.forma(gema[0], [c, y - .73 * r], [c + .32 * r, y], [c, y + .72 * r], [c - .32 * r, y]);
    p.forma(gema[1], [c, y - .73 * r], [c, y + .72 * r], [c - .32 * r, y]);
    p.forma(gema[2], [c, y - .73 * r], [c + .32 * r, y], [c, y + .18 * r], [c - .32 * r, y]);
    p.forma(gema[3], [c, y - .73 * r], [c, y - .08 * r], [c - .32 * r, y]);
    p.line(c - .32 * r, y, c, y + .72 * r, gema[2]);
    p.luz(c, y + r * .9, r, r * .26, gema[2], .7);
  }

  function gruta(z) {
    const { piso: h, centro: c, W, WW, escala: e, capa, id } = z;
    const cascada = id === 'manantial', lava = id === 'orochi';
    const roca = pal(lava ? '180e24 38132a 65223c d34b2f' : cascada ? '101d32 214059 156471 61bd96' : '130f2b 211c43 403269 9264ad');
    const gema = pal(lava ? '8a1c2e f6411d ffa12e fffbab' : cascada ? '104e51 10837a 74ffca ecfcba' : '372885 6661d2 74eafe fffaf2');
    const musgo = pal('0e3647 176151 36a567 9de872');
    const mineral = gema.map(t => mix(t, roca[2], .31));
    const aguaY = round(h * .84), r = min(h * .27, W * .115), y = round(aguaY - 1.08 * r);
    const chorros = [];
    capa(0, p => {
      cielo(p, h, lava ? '240d28 6b172f e64a28 ffbc35' : cascada ? '0a263f 176074 62cabb b6ffc6' : '160f36 302173 7d5095 f79390', 32);
      const rnd = sr(412);
      for (let j = 0; j < 2; j++) {
        const lejos = roca.map(t => mix(t, lava ? gema[1] : gema[2], .23 - .08 * j));
        for (let i = 0; i < WW; i += 7) {
          const t = min(1, abs(i - c) / W * 3);
          const v = h * (.15 + t * (.47 + rnd() * .38) - .15 * j);
          peña(p, i, aguaY + 2, 8 + rnd() * 8, v, lejos);
          if (!cascada) cristal(p, i, 0, -h * (.04 + t * rnd() * .65), 0, lejos);
          else masa(p, i, aguaY - v, 8, 5, lejos, i + j);
        }
      }
      agua(p, aguaY, h - aguaY, pal(lava ? 'ffe35a f2521a a82227' : cascada ? '79ffdc 1b9b99 224257' : '9e64ca 473392 232647'));
      if (cascada) {
        corriente(p, c - r * .67, 0, r * 1.12, aguaY - h * .38, false, chorros);
        for (let i = -5; i <= 5; i++) {
          const v = h * (.37 + rnd() * .07);
          peña(p, c + i * r * .49, aguaY, r * .59, v, roca);
          masa(p, c + i * r * .49, aguaY - v, r * .46, 5, musgo, 357 + i);
        }
        corriente(p, c - r * .89, aguaY - h * .412, r * .96, aguaY, false, chorros);
        corriente(p, c + r * .22, aguaY - h * .399, r * .38, aguaY, false, chorros);
      } else if (lava) umbralOrochi(p, c, y, r);
      else geoda(p, c, y, r, gema);
      for (const d of lados) {
        if (lava || cascada) {
          for (let j = 0; j < 2; j++) {
            const x = c + d * (1.62 + j * .59) * r;
            const v = round(h * (j ? .35 : d < 0 ? .22 : .14)), ancho = r * (j ? .11 : .31);
            peña(p, x, aguaY, .55 * r, aguaY - v, roca);
            if (cascada) masa(p, x, v, .54 * r, 6, musgo, 54 + d + j);
            else p.luz(x, v, r * .72, r * .58, gema[1], .7);
            corriente(p, x - ancho / 2, v, ancho, aguaY, lava, chorros);
          }
        } else {
          for (let i = 0; i < 6; i++) {
            const x = c + d * r * (1.25 + i * .27);
            cristal(p, x, aguaY, h * (.09 + rnd() * .32), d * r * (rnd() - .35), mineral);
          }
        }
      }
      p.luz(c, aguaY, W * .39, h * .36, gema[3], .36);
      reflejo(p, c, aguaY + 1, h * .14, r * .68, gema[2], 331);
    }, (g, T, dx, dy) => {
      g.save();
      g.translate(dx, dy);
      g.fillStyle = lava ? '#fff7a4' : '#e4fff8';
      for (const a of chorros) {
        const t = (a.f + T * (lava ? .38 : 1.12) * (1 + a.f)) % 1;
        g.globalAlpha = .56 * sin(PI * t);
        g.fillRect(a.x, a.y + round(t * t * a.h), 1, 1 + round(t * 4));
        if (!lava) {
          const salto = t * (1 - t) * 28;
          g.fillRect(a.x + round((a.f - .5) * t * 12), a.y + a.h + 3 - round(salto), 1, 1);
        }
      }
      for (let i = 0; i < 12; i++) {
        const t = sin(i * 5 + T * 2.8);
        g.globalAlpha = .29 + .24 * t;
        g.fillRect(c + round(r * sin(i * 7) + t * 3), aguaY + 1 + i % (h - aguaY), 4 + i % 5, 1);
      }
      if (!lava && !cascada) {
        const brillo = .5 + .5 * sin(T * 2);
        g.globalAlpha = .65 * brillo;
        g.fillRect(c - 4, y, 9, 1);
        g.fillRect(c, y - 5, 1, 11);
      }
      g.restore();
    });
    capa(.43, p => {
      for (const d of lados) {
        for (let i = 0; i < 12; i++) {
          const x = c + d * W * (.175 + .036 * i), t = hash(i, d), v = h * (.12 + t * i * .135);
          cristal(p, x, 0, -v, 3 * d, roca);
          cristal(p, x + 5, h, v * .82, 3 * d, roca);
          peña(p, x, h, 26, v * .64, roca);
          if (cascada) {
            // Helechos en las repisas y lianas con hojas alternadas.
            masa(p, x, h - v * .64, 13, 5, musgo, i + 90);
            masa(p, x, v * .65, 14, 7, musgo, i + 22);
            const u = x - d * 6, largo = round(v * .69 + t * h * .22);
            p.line(u, 0, u, largo, musgo[0]);
            for (let b = 2; b < largo; b += 5) {
              const lado = b % 2 ? -1 : 1;
              p.line(u, b, u + 2 * lado, b + 2, musgo[1], 2);
              p.set(u + 2 * lado, b + 2, musgo[2]);
            }
          } else if (i % 3 === 1) cristal(p, x, h - 9, 22 * e + i * 2, -4 * d, gema);
        }
        if (lava) {
          const x = c + W * d * .128;
          p.caja(x - 6, h * .285, 12, h * .74, roca[1]);
          p.caja(x - 10, h * .96, 20, h * .07, roca[0]);
          p.caja(x - 5, h * .32, 2, h * .6, roca[2]);
          for (const v of [.285, .74, .92]) {
            p.caja(x - 9, h * v, 18, 5, roca[0]);
            p.caja(x - 8, h * v, 16, 1, roca[3]);
            p.caja(x - 7, h * v + 4, 14, 1, roca[2]);
          }
          for (let i = -2; i <= 2; i++) {
            const b = h * .285, u = x + i * 3;
            p.forma(gema[1], [u - 3, b], [u + i, b - 15 + 4 * abs(i)], [u + 3, b]);
            p.forma(gema[2], [u - 2, b], [u, b - 11 + 4 * abs(i)], [u + 2, b]);
          }
          p.luz(x, h * .25, 24, 21, gema[2], .56);
          p.line(x - 5, h * .37, x - 5, h * .73, roca[3]);
          p.line(x - 1, h * .48, x + 3, h * .53, gema[2], 2);
          p.line(x + 3, h * .53, x - 2, h * .64, gema[2], 2);
          p.luz(x, h * .53, 23, 22, gema[1], .44);
        }
      }
    }, lava ? (g, T, dx, dy) => {
      g.save();
      g.fillStyle = '#fff1a1';
      for (const d of lados) for (let i = -2; i <= 2; i++) {
        const k = T * 7 + i * 5 + d, b = round(dy + h * .285);
        const x = round(dx + c + W * d * .128 + i * 2), alto = round(7 - abs(i) * 2 + sin(k) * 2);
        g.globalAlpha = .49 + .22 * cos(k);
        g.fillRect(x, b - alto, 2, alto);
        g.fillRect(x + round(sin(k)), b - alto - 2, 1, 2);
      }
      g.restore();
    } : undefined);
    capa(1, p => {
      suelo(p, z, lava ? 'a63726 62223a 1b1025 4b1331 ff8020' : cascada ? '438e88 386366 122143 134444 84f8bc' : '6f537c 433960 1d1632 302048 be81d0');
      for (const d of lados) for (let i = 0; i < 8; i++) {
        const x = c + d * W * (.127 + .047 * i), y = h + 4 + i;
        if (i % 2) {
          reflejo(p, x, y, h * .57, 10, gema[2], i + d);
          if (!cascada) cristal(p, x, y, e * (11 + i * 2), -d * 7, gema);
        }
        peña(p, x, y + 4, 14, 6 + i, roca);
        if (cascada) {
          masa(p, x, y - i - 3, 14, 6, musgo, i + 81, true);
          flor(p, x, y - i - 9, 1 + i % 2, musgo, i % 2 ? crema : miel);
        }
      }
    });
    capa(1.25, p => {
      orilla(p, z, roca);
      for (const d of lados) for (let j = 0; j < 4; j++) {
        const x = c + W * d * (.425 + j * .021);
        if (cascada) {
          masa(p, x, z.H - 8 * j, 15, 13, musgo, j + 35, true);
          flor(p, x - d * 4, z.H - 8 * j - 11, 2, musgo, j % 2 ? miel : crema);
        } else cristal(p, x, z.H, 14 + j * 12, (j * 6 - 12) * d, gema);
      }
    });
    return lava ? 'brasa' : cascada ? 'bosque' : 'estrellas';
  }
  lugar('cueva', 'Cueva', 'Mazmorra', gruta);
  lugar('manantial', 'Cascada del Manantial', 'Mazmorra', gruta);
  lugar('orochi', 'Cueva de Orochi', 'Mazmorra', gruta);

  // Las misiones entregan el id del santuario en bg y conservan su zona en place.
  const ALIAS = { fest: 'hoshimura', kodama: 'aokigahara', ladera: 'fuji', cima: 'fuji', templo: 'zojoji',
    izumo: 'cueva', mazmorra: 'cueva', mar: 'ryugu', kioto: 'gion', camino: 'llanura',
    s_kaito: 'kurama', s_zumian: 'trueno', s_ino: 'cedro', s_tengu: 'cuervos', s_kappa: 'manantial',
    s_kodama: 'aokigahara', s_kitsune: 'lluvia', s_geisha: 'gion', s_neko: 'asakusa', s_raijin: 'cielo',
    s_ryu: 'marea', s_komaa: 'inari', s_komaun: 'zojoji', s_fenix: 'fuji' };
  const propio = (obj, k) => Object.prototype.hasOwnProperty.call(obj, k);
  const resolve = id => {
    if (!id) return 'bosque';
    const s = String(id).toLowerCase().replace(/^santuario[:_-]?/, '');
    return propio(SCENES, s) ? s : propio(ALIAS, s) ? ALIAS[s] : null;
  };
  let ultimo;
  E.SCENES = SCENES;
  E.ALIAS_BG = ALIAS;
  E.sceneFor = (id, W, H, gy) => {
    const r = resolve(id);
    if (!r) return null;
    const clave = r + ':' + W + 'x' + H + ':' + gy;
    if (ultimo?.clave === clave) return ultimo.escena;
    try {
      const escena = SCENES[r](W, H, gy);
      ultimo = { clave, escena };
      return escena;
    } catch (e) {
      console.warn('fondo', r, e);
      return null;
    }
  };
  E.placeName = id => {
    const r = resolve(id);
    const nombre = { ...(NAMES[r] || NAMES.bosque) };
    if (String(id).startsWith('s_')) {
      const sant = window.KRPGM?.SANTUARIOS?.[id.slice(2)];
      if (sant?.n) return { n: sant.n, sub: 'Santuario' };
    }
    if (id === 'ladera') nombre.n = 'Ladera del Fuji';
    if (id === 'cima') nombre.n = 'Cima del Fuji';
    return nombre;
  };
})();
