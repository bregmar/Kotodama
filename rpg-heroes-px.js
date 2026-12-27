// Kotodama RPG en pixel art: los otros 11 héroes (pedido de Mario 2026-12-20).
// Mismo pintor y mismas poses que Kaito, Zumian e Ino (rpg-pixel.js): cuadro 72×72, pies en (GX, GY), mirando a la derecha.
// Diseños tomados de los personajes de la Fiesta (img/fiesta/pj-cut): Kurogane (tengu), Kawatarō (kappa), Hoshi (kitsune),
// Kiyo (geisha), Tama (nekomata), Raijin, Ryūjin, Kodama, A y Un (komainu) y Hōō (fénix). Cada uno lleva el arma de su clase
// (rpg-clases.js): shakujō, cuenco de agua, varita de zorro, abanicos, kunai, tambor, perla, rama con cascabel, bola sagrada, pluma.
// Cargar DESPUÉS de rpg-pixel.js y ANTES de rpg-pixel-pelea.js (que toma portraitOf al cargar).
// Exporta: K.rpgPx.C[id] (pintores), K.rpgPx.HSTAT[id] (stats base para la pelea), K.rpgPx.HSLOTS[id] (4 poderes de inicio),
//          K.rpgPx.HEROES_PX (lista de los 14 héroes) y K.rpgPx._C (alias de C que leen rpg-misiones.js y rpg-mapa.js).
(function () {
  const K = window.K || (window.K = {}); const E = K.rpgPx; if (!E) return;
  const { ramp, HX, mix, GX, GY, C } = E;
  const EYE = [30, 20, 38], WH = [252, 250, 244], BLUSH = [246, 150, 160];
  // Colores compartidos por bordados, mechones, plumas y piezas de metal.
  // Las zonas en sombra conservan su color local bajo el reflejo índigo.
  const tinta = {
    k:'#1c1434', n:'#33204a', i:'#413971', v:'#6763a8', V:'#b8aff2',
    u:'#15628c', a:'#379dd8', c:'#80dcf6', C:'#c2fffa', w:'#fff9eb',
    d:'#671a44', r:'#b52248', R:'#ed3d43', L:'#ff7956', P:'#ffbf8f',
    o:'#b75a31', g:'#ffa932', G:'#ffe569', h:'#fff0b7',
    b:'#195268', j:'#1a856e', m:'#50bd74', M:'#a3e876', H:'#ebffa6',
    s:'#886483', t:'#c3a3b1', f:'#ffe2cb', p:'#fa77a1', F:'#ffc6da'
  };
  for (const k in tinta) tinta[k] = HX(tinta[k]);
  const detalle = (p, x, y, ...filas) => {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < filas.length; j++) for (let i = 0; i < filas[j].length; i++) {
      const color = tinta[filas[j][i]];
      if (color) p.set(x+i,y+j,color);
    }
  };
  // Una pupila de cinco píxeles y otra más estrecha por el escorzo.
  // Durante un ataque se cierran los párpados desde el entrecejo.
  const mirada = (p, q, x, y, gap, iris) => {
    const cejas = q.face === 4;
    for (let i = 0; i < 2; i++) {
      const cx = Math.round(x) + gap * i, lado = i ? 1 : -1;
      if (q.face === 3) {
        p.line(cx-2,y+2,cx+1,y+2,EYE);
        p.set(cx+2*lado,y+1,EYE);
      } else if (q.face === 1) {
        p.line(cx+2*lado,y,cx-lado,y+1,EYE);
        p.line(cx+2*lado,y+3,cx-lado,y+2,EYE);
      } else if (q.face === 2) {
        detalle(p,cx-2,y+1,'.kkk.','k...k');
      } else if (q.face === 5) {
        detalle(p,cx-2,y,'.kkk.','kwwwk','kwknk','kwwwk','.kkk.');
      } else {
        // En el retrato de 24 px se conserva el dibujo más pequeño.
        if (q.id && !cejas) {
          if (i) detalle(p,cx-1,y-1,'.kk.','kkkn','kwkk','knkk','.nk.');
          else detalle(p,cx-2,y-1,'.kkk.','kkkkn','kwwkn','wnkkn','.ink.');
          p.set(cx-1,y+2,mix(iris,EYE,.46));
          p.set(cx,y+4,EYE);
        } else if (i) detalle(p,cx-1,y,'kkk','kwk','knk','.kk');
        else detalle(p,cx-2,y,'kkkk','kwkn','wnkk','.knk');
        if (cejas) {
          p.line(cx-lado,y+1,cx+lado*2,y-1,EYE,2);
          p.set(cx,y+1,WH);
        }
        p.set(cx,y+3,iris);
        p.set(cx+1,y+3,mix(iris,LUZ,.4));
      }
    }
  };
  const ORO = [255,197,68], LUZ = [255,240,177], SOMBRA = [59,29,67];
  // Cinta de dos vueltas con pliegue en la cara interior y borde de hilo dorado.
  const faja = (p, x, y, ancho, R) => {
    p.rr(x - ancho, y - 1, ancho * 2, 5, 2, SOMBRA, { flat: 1 });
    p.rr(x - ancho, y - 1, ancho * 2, 4, 1, R);
    p.line(x - ancho + 1, y + 1, x + ancho - 1, y, R[0]);
    p.line(x - ancho + 1, y, x + 1, y, R[4]);
    p.rr(x + 1, y - 1, 4, 4, 1, ORO, { flat: 1 });
    p.line(x + 1, y - 1, x + 3, y - 1, LUZ);
    p.line(x + 2, y, x + 3, y + 1, R[0]);
  };
  // El ribete se dibuja en el eje del antebrazo y gira con el puño.
  const manga = (p, x, y, A, radio, tela) => {
    const dx = Math.cos(A.a), dy = Math.sin(A.a);
    p.cap(x, y + 1, A.hx, A.hy + 1, radio + .35, [56, 31, 69], { flat: 1 });
    p.cap(x, y, A.hx, A.hy, radio, tela);
    const ex = Math.round(x*.54+A.hx*.46-dy), ey = Math.round(y*.54+A.hy*.46+dx);
    p.cap(x,y,ex,ey,radio+.7,tela,{r1:radio});
    p.line(x-2,y-1,ex-2,ey-1,tela[4]);
    p.line(ex-1,ey+2,ex+1,ey+2,tela[0]);
    for (const d of [4, 3]) {
      const u = A.hx - dx * d, v = A.hy - dy * d, r = radio - .5;
      p.line(u - dy * r, v + dx * r, u + dy * r, v - dx * r, d === 4 ? tela[0] : [255, 205, 111]);
    }
  };
  // Tres pliegues en abanico, sobre la tela o las plumas de la sien.
  const mechon = (p, x, y, c) => {
    for (let i = 0; i < 3; i++) {
      p.line(x - 8, y + i * 2, x - 5 + i, y + i * 2 + 2, c[1]);
      p.line(x - 9, y + i * 2, x - 6, y + i * 2 + 1, c[4]);
    }
  };
  const blush = (p, x, y) => { p.set(x, y, BLUSH); p.set(x + 1, y, BLUSH); };
  // brazo de adelante: devuelve la mano y el ángulo del objeto que sostiene (como la katana de Kaito)
  const armOf = (q, sx, sy, len = 8, def = .9) => {
    const a = (q.arm ?? def) + (q.armD || 0);
    // Al extender el brazo se adelanta el hombro y se abre el codo.
    const impulso = q.an === 'strike' ? 3 : q.an === 'follow' || q.an === 'cast' ? 2 : 0;
    if (q.id !== 'tengu') len += q.alcance ?? impulso;
    return { a, hx: sx + Math.cos(a) * len, hy: sy + Math.sin(a) * len, ba: q.angulo ?? a + (q.blade ?? -1.25) };
  };
  const dirp = (ang, d) => [Math.cos(ang) * d, Math.sin(ang) * d];
  // brillo mágico en la mano (cast / win)
  const orb = (p, x, y, R, r = 2.6) => { p.ell(x, y, r + 1.4, r + 1.4, R[4], { flat: 1 }); p.ell(x, y, r, r, R); p.set(x - 1, y - 1, [255, 255, 255]); };
  // Anticipación, contacto, salida y conjuro. El brazo y el arma giran
  // por separado respecto a hombro y puño. La suela conserva la línea GY.
  // Cada fila fija inclinación, altura, apertura del paso, ángulo del brazo,
  // ángulo absoluto del arma y fase de la ropa, plumas o cola.
  const stance = {
    tengu:   [[-2,1,.4,-.48,-.94,-1], [3,0,.8,.12,-.26,.4], [2,1,.6,.64,.42,1], [0,0,.3,-.65,-.81,1.4]],
    kappa:   [[-2,2,.4,1.55,0,-1], [3,0,.6,-.24,0,.3], [2,1,.5,.41,0,1], [0,0,.2,-.57,0,1.3]],
    kitsune: [[-2,1,.2,.9,-.77,.7], [2,0,.5,.14,-.24,-1], [1,0,.4,.42,-.54,-.5], [0,-1,.2,-.32,-.79,1.3]],
    geisha:  [[-1,1,.1,.93,-1.15,.6], [2,0,.5,-.24,-.62,-1], [2,1,.4,.56,.08,-.4], [0,0,.2,-.37,-.96,1]],
    neko:    [[-2,2,.5,1.63,-.21,.8], [4,1,.9,-.18,-.13,-1], [2,1,.7,.3,.52,-.5], [0,1,.4,.09,-.85,1.2]],
    raijin:  [[-2,1,.5,-.76,-1.06,-1], [3,1,.7,.31,.16,.5], [2,2,.6,.91,.68,1], [0,0,.4,-.53,-.88,1.4]],
    ryu:     [[-1,1,.4,1.33,0,-1], [3,0,.7,-.08,0,.4], [2,0,.5,-.43,0,1], [0,-1,.3,-.62,0,1.3]],
    kodama:  [[-1,1,.2,.75,-.91,-1], [2,0,.4,.26,-.42,.2], [1,1,.3,.61,-.13,1], [0,-1,.2,-.29,-.88,1.5]],
    komaa:   [[-2,2,.6,-.8,0,.9], [4,0,.8,-.1,0,-1], [3,1,.7,.71,0,-.5], [0,0,.3,-.56,0,1.2]],
    komaun:  [[-1,2,.7,1.27,0,-1], [2,1,.8,.19,0,.4], [1,1,.6,-.27,0,1], [0,1,.5,-.13,0,-1]],
    fenix:   [[-2,1,.4,.79,.16,-1], [3,0,.7,-.32,-.41,.4], [1,0,.4,-.68,-.86,1], [0,-1,.3,-.45,-.85,1.4]]
  };
  // Guardia de cada héroe: brazo, arma, fase del aliento, amplitud del gesto y ángulo de victoria.
  // El pecho inicia la inhalación. Luego suben la mano y la cabeza, y al final las telas.
  const guardia = {
    tengu: [.45, -.65, 0, .8, -.21], kappa: [.46, 0, 2, .85, -.32], kitsune: [.53, -.72, 4, .48, -.38],
    geisha: [.82, -.86, 1, .93, -.18], neko: [.38, -.52, 3, 1.05, -.49], raijin: [.24, -.71, 6, .72, -.55],
    ryu: [.65, 0, 5, .52, -.06], kodama: [.88, -.45, 2, .68, -.18], komaa: [.43, 0, 7, 1.08, -.42],
    komaun: [1.1, 0, 3, .56, -.29], fenix: [.83, -.59, 4, 1.13, -.53]
  };
  // Dos dibujos de paso por acción. El primero mueve el peso y el segundo
  // resuelve el gesto de la mano. La pose de destino sigue siendo stance.
  // Columnas de cada dibujo: lean, bob, paso, brazo, arma, tela, hombro,
  // nuca, expresión, extensión de codo y elevación del talón trasero.
  const preparar = (id, tiempos, dibujos) => {
    const [brazo, angulo, , , victoria] = guardia[id];
    // Al encajar un golpe cede la rodilla antes de caer el arma. En el
    // saludo el arma queda rezagada un instante al incorporarse el héroe.
    dibujos.hurt = [[-1,1,.5,brazo-.3,angulo,-1,-1,-1,5], [-3,2,.6,brazo+.26,angulo+.35,-1.6,1,0,1]];
    dibujos.win = [[0,2,.25,brazo+.22,angulo+.1,-.6,1,1,3], [1,0,.3,victoria-.12,angulo-.36,.7,-1,0,2]];
    const secuencia = {};
    for (const [an, par] of Object.entries(dibujos)) {
      const fin = tiempos[an] || (an === 'hurt' ? 138 : 212);
      secuencia[an] = par.map((trazo, fase) => [fase ? fin : Math.round(fin * .43), {trazo, fase}]);
    }
    E.registrarTecnica?.(id, secuencia);
  };
  // Kurogane toma altura con las alas y cruza el bastón en diagonal.
  preparar('tengu', {wind:146, strike:87, follow:131, cast:161}, {
    wind: [[-1,2,.3,.24,-.57,-.2,1,1,3], [-2,2,.5,-.22,-.68,-.7,-1,1]],
    strike: [[0,1,.5,-.55,-.77,-1,-1,0,4,0,1], [2,0,.7,-.13,-.45,-.45,-1,-1,4,0,2]],
    follow: [[3,0,.8,.26,.04,.6,0,0,4,0,1], [3,1,.8,.55,.32,.87,1,0]],
    cast: [[-2,1,.4,.13,-.47,-.5,1,1,3], [-1,0,.3,-.31,-.66,.5,-1,0]]
  });
  // Kawatarō recoge agua junto al vientre y lanza con las palmas.
  preparar('kappa', {wind:140, strike:90, follow:145, cast:176}, {
    wind: [[0,1,.3,.7,0,-.4,0,1], [-1,2,.4,1.2,0,-.8,1,1]],
    strike: [[0,2,.5,.94,0,-1,1,0,4,0,1], [2,1,.6,.22,0,-.5,0,-1,4,2,2]],
    follow: [[3,0,.6,-.04,0,.6,0,0,4,2,1], [2,1,.5,.23,0,.85,1,0,4,2]],
    cast: [[-1,2,.4,1,0,-.6,1,1,3], [0,1,.3,.05,0,.4,0,-1,2,1]]
  });
  // Hoshi gira la muñeca, con el contrapeso de sus colas.
  preparar('kitsune', {wind:126, strike:77, follow:124, cast:174}, {
    wind: [[0,0,.2,.54,-.95,.1,0,0], [-1,1,.25,.71,-1,.52,1,0,3]],
    strike: [[0,1,.3,.45,-.77,.4,-1,0,4,1,1], [2,0,.5,.02,-.5,-.43,-1,0,4,2,2]],
    follow: [[2,0,.5,.28,-.19,-1,0,0,4,3,1], [1,1,.4,.44,-.31,-.8,1,0,4,2]],
    cast: [[-1,1,.3,.64,-.45,-.3,1,1,3], [-1,0,.25,.11,-.68,.46,-1,0,3,1]]
  });
  // Kiyo conduce el abanico desde el obi y lo abre por encima de la cara.
  preparar('geisha', {wind:152, strike:91, follow:154, cast:178}, {
    wind: [[0,0,.1,.49,-.93,.1,-1,0], [-1,1,.2,.65,-1.28,.4,0,1,3]],
    strike: [[0,1,.2,.33,-1.19,.46,-1,0,4,1,1], [1,0,.4,-.07,-.88,-.36,-1,-1,4,2,1]],
    follow: [[2,0,.5,-.07,-.31,-1,0,0,4,3], [2,1,.4,.27,-.06,-.7,1,0,4,2]],
    cast: [[-1,1,.2,.65,-1.13,-.4,1,1,3], [0,0,.2,.07,-1.26,.5,-1,0,3,1]]
  });
  // Tama acecha y descarga el kunai casi paralelo al suelo.
  preparar('neko', {wind:118, strike:68, follow:110, cast:139}, {
    wind: [[0,2,.4,.69,-.45,.2,0,1], [-1,3,.5,1.18,-.33,.45,1,0]],
    strike: [[1,3,.7,.7,-.12,.6,0,0,4,1,2], [3,2,.9,.01,-.08,-.5,-1,-1,4,3,3]],
    follow: [[4,1,.9,-.05,.13,-1,0,0,4,3,2], [3,2,.8,.16,.4,-.85,1,0,4,2,1]],
    cast: [[-2,2,.4,1.27,-.2,-.3,1,1,3], [-1,2,.5,.45,-.69,.7,-1,-1,4,1]]
  });
  // Raijin alza el mazo desde el codo y rebota tras el golpe.
  preparar('raijin', {wind:148, strike:93, follow:138, cast:171}, {
    wind: [[-1,2,.35,.19,-.45,-.2,1,1], [-2,1,.5,-.43,-.79,-.58,-1,0]],
    strike: [[0,0,.5,-.59,-.95,-1,-1,-1,4,1,1], [2,1,.6,-.13,-.31,-.4,0,0,4,2,2]],
    follow: [[3,2,.7,.73,.59,.72,1,1,4,3,1], [2,2,.6,.66,.46,.86,0,1,4,2]],
    cast: [[-1,2,.4,.26,-.25,-.6,1,1,3], [0,1,.4,-.16,-.61,.6,-1,0,4,1]]
  });
  // Ryūjin barre de abajo arriba como una ola.
  preparar('ryu', {wind:144, strike:90, follow:154, cast:176}, {
    wind: [[0,1,.3,.82,0,-.2,1,0], [-1,2,.4,1.15,0,-.65,1,1,3]],
    strike: [[0,1,.5,.84,0,-1,1,0,4,1,1], [2,1,.7,.21,0,-.42,0,0,4,2,2]],
    follow: [[3,0,.7,-.29,0,.61,-1,0,4,3,1], [2,0,.6,-.48,0,.83,-1,0,4,2]],
    cast: [[-1,1,.4,.77,0,-.66,1,1,3], [0,0,.4,.08,0,.4,0,0,3,1]]
  });
  // Kodama sacude la rama con una pequeña reverencia.
  preparar('kodama', {wind:135, strike:81, follow:146, cast:179}, {
    wind: [[0,1,.2,1,-.49,-.22,1,1,3], [-1,2,.2,.92,-.66,-.54,0,1]],
    strike: [[0,1,.2,.41,-.96,-1,-1,0,4,1,1], [1,0,.3,.16,-.68,-.37,-1,0,4,2,2]],
    follow: [[2,1,.4,.46,-.08,.52,1,1,4,3,1], [1,1,.4,.71,.04,.87,1,0,4,2]],
    cast: [[-1,2,.2,.86,-.63,-.4,1,1,3], [0,0,.3,.19,-.73,.67,-1,0,2,1]]
  });
  // A ruge y araña desde arriba, Un se planta y empuja con el hombro.
  preparar('komaa', {wind:130, strike:79, follow:131, cast:163}, {
    wind: [[0,1,.3,.25,0,.2,0,1], [-1,2,.5,-.44,0,.45,-1,0]],
    strike: [[0,1,.7,-.64,0,.73,-1,0,4,1,1], [3,0,.8,-.38,0,-.46,-1,-1,4,3,3]],
    follow: [[4,0,.8,.18,0,-1,0,0,4,3,2], [3,1,.7,.52,0,-.82,1,1,4,2,1]],
    cast: [[-1,2,.4,.53,0,-.4,1,1,3], [0,1,.4,-.22,0,.62,-1,0,4,1]]
  });
  preparar('komaun', {wind:160, strike:94, follow:165, cast:187}, {
    wind: [[0,1,.4,.81,0,-.2,1,0,3], [-1,2,.6,1.04,0,-.67,1,1]],
    strike: [[0,2,.7,.83,0,-1,1,0,4,1], [1,1,.8,.35,0,-.41,0,0,4,2]],
    follow: [[2,1,.8,.04,0,.61,0,0,4,3], [1,1,.7,-.16,0,.9,-1,0,4,2]],
    cast: [[-1,2,.6,1.11,0,-.35,1,1,3], [0,2,.5,.37,0,-.73,0,0,3,1]]
  });
  // Hōō repliega las alas y eleva la pluma en un solo arco.
  preparar('fenix', {wind:148, strike:88, follow:155, cast:171}, {
    wind: [[0,1,.3,.99,-.22,-.27,1,1], [-1,2,.4,.94,.08,-.61,1,0]],
    strike: [[0,1,.5,.63,.02,-1,1,0,4,1,1], [2,0,.6,.08,-.17,-.51,0,0,4,2,2]],
    follow: [[3,0,.7,-.54,-.68,.66,-1,0,4,3,2], [2,0,.6,-.74,-.91,.82,-1,0,4,2,1]],
    cast: [[-1,1,.4,.86,-.12,-.4,1,1,3], [0,0,.4,.05,-.61,.63,-1,0,4,1]]
  });
  // Separación de pies y giro del tronco en guardia. Tama acecha,
  // Hoshi y Kiyo se sostienen erguidas, los guardianes aguantan el peso.
  const planta = {
    tengu:[6,0], kappa:[6,1], kitsune:[5,-1], geisha:[4,0], neko:[8,2],
    raijin:[7,0], ryu:[7,1], kodama:[4,-1], komaa:[8,1], komaun:[7,-1], fenix:[6,1]
  };
  // Gesto de espera de ocho cuadros. La primera fila regula la amplitud
  // del brazo, la segunda los párpados y la última la flexión de rodilla.
  // Cada gesto vuelve a cero para empatar con la respiración.
  const esperas = {
    tengu:   [[0,.24,.68,1,.93,.54,.2,0], [0,0,4,4,4,3,0,0], [0,1,0,0,0,0,0,0]],
    kappa:   [[0,.15,.43,.8,1,.9,.5,0], [0,0,0,5,2,2,0,0], [0,0,1,0,0,0,0,0]],
    kitsune: [[0,.11,.51,.91,.78,1,.64,0], [0,0,3,0,2,2,0,0], [0,0,0,0,0,0,0,0]],
    geisha:  [[0,.25,.71,.97,.62,.78,.4,0], [0,0,2,2,3,2,0,0], [0,0,1,2,2,1,0,0]],
    neko:    [[0,.57,1,.63,.33,.58,.31,0], [0,5,0,4,4,3,0,0], [0,0,-1,0,1,1,0,0]],
    raijin:  [[0,.48,.96,.31,.88,.36,.09,0], [0,0,2,2,2,2,0,0], [0,0,-1,1,-1,1,0,0]],
    ryu:     [[0,.1,.37,.79,1,.79,.37,0], [0,0,3,3,3,0,0,0], [0,1,1,0,0,0,0,0]],
    kodama:  [[0,.31,.68,.87,1,.75,.34,0], [0,0,5,5,2,2,0,0], [0,1,2,0,-1,0,0,0]],
    komaa:   [[0,.46,.91,.96,.57,.78,.32,0], [0,4,4,2,2,2,0,0], [0,1,0,-1,0,0,1,0]],
    komaun:  [[0,.14,.26,.6,.83,.77,.45,0], [0,0,3,3,0,4,0,0], [0,0,1,2,2,1,0,0]],
    fenix:   [[0,.2,.56,.9,1,.7,.3,0], [0,3,2,2,2,2,0,0], [0,1,0,-1,-1,0,0,0]]
  };
  const poseFight = (q, id) => {
    // El mapa envía las poses de marcha sin nombre, con la fase en sway.
    if (!q.an && q.sheath && q.sway != null) {
      const andar = q.arm != null;
      q = { ...q, an: andar ? 'run' : 'idle', i: Math.round((q.sway + Math.PI * 2) * (andar ? 3 : 4) / Math.PI) % (andar ? 6 : 8) };
    }
    const [brazo, angulo, fase, saludo, victoria] = guardia[id];
    if (q.i == null) q = { ...q, i: 0 };
    const quieto = q.an === 'idle' || q.an === 'blink', gesto = q.an === 'fidget';
    const n = q.i + fase, t = (n % 8) * Math.PI / 4;
    const pulso = quieto || gesto ? Math.round(Math.cos(t)) : 0;
    const hombro = quieto || gesto ? -Math.round(Math.cos(t - .68)) : 0;
    const nuca = quieto || gesto ? -Math.round(.87 * Math.cos(t - 1.32)) : 0;
    const [base, giro] = planta[id];
    q = { ...q, id, base, pulso, hombro, nuca, vuelo: Math.round(Math.sin(q.sway || 0) * 1.5) };
    if (q.trazo) {
      const [lean,bob,step,arm,angulo,sway,hombro,nuca,face=4,alcance=0,talon=0] = q.trazo;
      return {...q,lean,bob,step,arm,armD:0,angulo,sway,vuelo:Math.round(1.5*Math.sin(sway)),hombro,nuca,face,alcance,talon};
    }
    if (quieto || gesto) {
      const [mano, cara, flexion] = esperas[id], i = q.i % 8;
      const subir = gesto ? mano[i] : 0;
      return { ...q, lean: (q.lean || 0) + giro, bob: (id === 'neko' ? 2 : 0) + (gesto ? flexion[i] : 0),
        face: gesto ? cara[i] : q.face, sway: t - 1.6, vuelo: Math.round(1.5 * Math.sin(t - 1.6)),
        arm: brazo - subir * saludo - .08*Math.cos(t - 1), armD: 0,
        angulo: angulo - subir * .27 + Math.sin(t - 1.65) * .064 };
    }
    if (q.an === 'run') return { ...q, hombro: -Math.round(Math.sin((q.sway || 0)*2)), angulo: angulo - .1 + .17*(q.step || 0) };
    if (q.an === 'win') return { ...q, arm: victoria + q.i*.15, angulo: angulo -.29 + q.i*.19, vuelo: q.i ? -1 : 1, sway: q.i ? 3 : 1 };
    if (q.an === 'ko') return { ...q, bob: 3, lean: -2, arm: 1.26, angulo: .24, vuelo: -1 };
    if (q.an === 'hurt') return { ...q, angulo: .17, vuelo: -1 };

    const i = ['wind', 'strike', 'follow', 'cast'].indexOf(q.an);
    if (i < 0) return q;
    const [lean, bob, step, arm, angle, sway] = stance[id][i];
    return { ...q, lean, bob, step, arm, blade: angle - arm, sway, vuelo:Math.round(1.5*Math.sin(sway)), face: 4 };
  };
  // Las seis fases alternan contacto, transferencia de peso e impulso del pie libre.
  const zancada = [-2, 6, 8, 2, -6, -8], despeje = [4, 2, 0, 0, 0, 2];
  const apoyo = (q, delante) => q.an === 'run' ? despeje[(q.i + (delante ? 0 : 3)) % 6] : delante ? 0 : q.talon || 0;
  const paso = q => q.an === 'run' ? zancada[q.i % 6] : Math.round(q.base + (q.step || 0) * 4);
  const pierna = (p, q, delante, piel, bota, ancho = 3) => {
    const d = delante ? 1 : -1;
    const cadera = GX + (q.an === 'run' ? d : 3*d) + Math.round((q.lean || 0) * .3);
    const x = GX + d*paso(q), y = GY - apoyo(q, delante);
    const rodilla = Math.round((x + cadera) * .5 + (y < GY ? 4 : delante ? 2 : -1));
    const h = y - (y < GY ? 9 : 8), base = GY - 13 + q.bob;
    p.cap(cadera, base, rodilla, h, ancho + .7, SOMBRA, {flat:1});
    p.cap(rodilla, h, x, y - 4, ancho + .5, SOMBRA, {flat:1});
    p.cap(cadera, base, rodilla, h, ancho, piel, {b:delante ? -.12 : .05});
    p.cap(rodilla, h, x, y - 4, ancho, piel, { r1: ancho - .6 });
    const pie = delante || q.an === 'run' ? x+1 : x-1;
    p.rr(pie-4, y-5, 9, 5, 2, bota);
    p.line(pie-3,y-1,pie+3,y-1,bota[0]);
    p.line(pie-2,y-4,pie+1,y-4,bota[4]);
    p.set(pie+2,y-2,bota[1]);
    if (q.id === 'kodama') return;
    if (q.id === 'komaa' || q.id === 'komaun' || q.id === 'ryu') {
      p.line(x-2,y-7,x+2,y-7,tinta.o); p.line(x-2,y-8,x+2,y-8,ORO);
      detalle(p,pie-2,y-3,'w..w..w','t..t..t');
    } else {
      p.line(x-2,y-6,x+2,y-6,tinta.n);
      p.line(x-2,y-7,x+2,y-7,q.id === 'raijin' ? ORO : tinta.v);
      p.set(x-1,y-7,LUZ);
    }
  };
  const spark = (p, x, y, color) => {
    p.line(x - 1, y, x + 1, y, color); p.line(x, y - 2, x, y + 2, color);
    p.set(x, y, [255, 252, 215]);
  };
  // Se anima con el propio cuadro, también en las viñetas de invocación.
  // En el mapa y con movimiento reducido solo se pinta la posición final.
  const faseDe = q => q.fase ?? 2;
  const flor = (p,x,y) => detalle(p,x-2,y-2,'.pFp.','pFwFp','FwGwF','pFhFp','.p.p.');
  const casting = (q) => q.an === 'cast' || q.an === 'win' || (!q.an && q.face === 2 && q.arm < -1.3);

  // ------------------------------------------------------------------ KUROGANE: maestro tengu (cuervo), haori rojo, alas negras, shakujō y abanico de plumas
  C.tengu = (p, q) => { const R = { blk: ramp('#414367'), dk: ramp('#29253f'), red: ramp('#c83038'), wht: ramp('#f0ece4'), beak: ramp('#7c8094'), gold: ramp('#e6b444'), wood: ramp('#7a4e2c'), fan: ramp('#d8c8a8'), geta: ramp('#8a5634') };
    q = poseFight(q, 'tengu');
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, sw = q.sway || 0, fl = Math.round(Math.sin(sw) * 2);
    // ala de atrás (se abre un poco al correr y al lanzar)
    const op = Math.min(5 + l, q.an === 'wind' ? 1 + faseDe(q) :
      q.an === 'strike' ? 4 - faseDe(q) : casting(q) ? 2 + faseDe(q) : 1);
    p.poly([[X - 4 + l, G - 28 + b], [X - 22 + l - op, G - 36 + b - fl - op], [X - 24 + l - op, G - 28 + b - fl], [X - 20 + l - op, G - 20 + b], [X - 14 + l, G - 14 + b], [X - 5 + l, G - 16 + b]], R.blk);
    // Rémiges escalonadas. Las puntas tardan más en seguir al hombro.
    for (let k = 0; k < 5; k++) {
      const x = X - 27 + l - op + k, y = G - 45 + b - op - fl + k*6;
      const ex = X - 9 + l, ey = G - 26 + b + k*2;
      p.poly([[ex,ey-3],[x,y],[x+2,y+6],[ex,ey+3]], tinta.n,{flat:1});
      p.poly([[ex,ey-2],[x,y],[x+6,y+9]], tinta.i,{flat:1});
      p.line(x+2,y+1,x+7,y+5,tinta.v);
      p.line(x+4,y+3,x+6,y+4,tinta.c);
      p.line(x+2, y+2, x+5, y+4, [141,134,182]);
      p.line(x+2, y+5, ex-2, ey+3, R.dk[0]);
    }
    // pierna de atrás con geta de un diente
    const ya = G - apoyo(q, false);
    p.cap(X - 2 + l * .3, G - 12 + b, X - paso(q) + 1, ya - 5, 2.6, R.dk); p.rr(X - paso(q) - 4, ya - 5, 9, 2, 1, R.geta); p.rr(X - paso(q), ya - 3, 2, 3, 0, R.geta[1], { flat: 1 });
    // brazo de atrás con abanico de plumas (hauchiwa)
    const bx = X - 8 + l, by = G - 18 + b;
    p.cap(X - 3 + l, G - 25 + b, bx, by, 2.5, R.red);
    p.cap(bx, by, bx - 2, by + 4, 1, R.wood); for (let k = 0; k < 7; k++) { const an = -2.9 + k * .32 + fl * .05; p.cap(bx - 2, by + 4, bx - 2 + Math.cos(an) * 9, by + 4 + Math.sin(an) * 9 - 3, 1.6, R.fan, { r1: .8 }); }
    p.ell(bx, by, 2, 2, R.dk);
    // hakama negro
    p.poly([[X - 8 + l * .6, G - 17 + b], [X + 8 + l * .6, G - 17 + b], [X + 9 + l * .3, G - 7 + b], [X - 9 + l * .3, G - 7 + b]], R.dk);
    p.line(X + l * .4, G - 15 + b, X + l * .3, G - 8 + b, R.dk[0]);
    // haori rojo con cuello blanco cruzado y obi negro
    const pr = q.pulso, hombro = G - 29 + b + q.hombro;
    p.rr(X - 8 + l - pr, hombro, 16 + pr*2, 14 - q.hombro, 4, R.red);
    p.line(X - 7 + l - pr, hombro + 2, X - 6 + l, G - 20 + b, R.red[1]);
    p.line(X - 6 + l - pr, hombro + 3, X - 5 + l, G - 24 + b, R.red[4]);
    p.line(X - 3 + l, G - 29 + b, X + 3 + l, G - 20 + b, R.wht[3], 2); p.line(X + 5 + l, G - 29 + b, X + 2 + l, G - 23 + b, R.wht[3], 2);
    p.rr(X - 8 + l, G - 19 + b, 16, 3, 1, R.dk); p.rr(X + 1 + l, G - 19 + b, 3, 3, 0, R.wht[3], { flat: 1 });
    for (let i = 0; i < 3; i++) p.set(X - 5 + l + i * 4, G - 25 + b + (i % 2) * 3, R.red[4]);
    // pierna de adelante
    const yd = G - apoyo(q, true);
    p.cap(X + 2 + l * .3, G - 12 + b, X + paso(q) - 1, yd - 5, 2.6, R.dk); p.rr(X + paso(q) - 5, yd - 5, 9, 2, 1, R.geta); p.rr(X + paso(q) - 1, yd - 3, 2, 3, 0, R.geta[1], { flat: 1 });
    // Pliegues del hakama y cierre del obi.
    for (let k = -1; k <= 1; k++) {
      const x = X + k*5 + l*.4, y = G - 14 + b;
      p.line(x, y, x + k, y+6, [86,75,115]);
      p.line(x+1, y, x+k+1, y+6, R.dk[0]);
    }
    faja(p, X + l, G - 18 + b, 8, R.dk);
    detalle(p,X-10+l,G-30+b+q.hombro,
      '...nnnnnn...','.nrRRRrrrn..','nRLLLPRRrrn.','nrRRrrrrdrn.',
      'nGGgoggggon.','nroRgggRrdn.','.rRrLgRRrdn.','.drrrgrrddn.','..nnddddn...');
    detalle(p,X-7+l,G-15+b,'gnvi.ii.n.vin.g','ogvi.vi.n.ivnoo','.gni.vi.i.inog.');
    // cabeza de cuervo
    const hx = X + 2 + l, hy = G - 38 + b + q.nuca;
    p.ell(hx, hy + 1, 11.5, 10.5, [59, 27, 63], { flat: 1 });
    p.ell(hx, hy, 12.5, 10.5, R.blk);
    mechon(p, hx, hy, R.blk);
    for (let i = 0; i < 3; i++) p.cap(hx - 3 + i * 2, hy - 9, hx - 6 + i * 3 + fl, hy - 14 - i, 1.3, R.blk, { r1: .7 }); // copete
    p.cap(hx - 10, hy - 1, hx - 13, hy + 3, 1.6, R.blk, { r1: .8 });
    // tokin (gorrito de yamabushi)
    p.poly([[hx - 2, hy - 9], [hx + 3, hy - 9], [hx + 4, hy - 12], [hx + .5, hy - 14], [hx - 3, hy - 12]], R.dk); p.line(hx - 2, hy - 9, hx + 3, hy - 9, R.red[3]);
    p.line(hx-2,hy-12,hx+2,hy-12,ORO);
    p.set(hx,hy-13,LUZ);
    // Lazo del tokin.
    p.poly([[hx-3,hy-10],[hx-13,hy-12+fl],[hx-16,hy-9+fl],[hx-11,hy-9+fl]], R.red);
    p.line(hx-9,hy-11+fl,hx-12,hy-11+fl,ORO);
    detalle(p,hx-15,hy-10,
      '..........vVVvi..','.......vcVVvviii..','....vvVVviiinvvi..','...vccviiinnviiin.',
      '...ivvinnnninnin..','..iinnnniiiinkk...','..nniivviiink.....','..iivcviinkk......',
      '.nvVviinkk........','niviiikk..iv......','.niikk.niiv.......','..nkiivviink......',
      '...nviivvinnk.....','..ivviinnnink.....','ivviiinnkknn......','.nnnkkiiiin.......',
      '....knvvin........','.....knin.........');
    detalle(p,hx-4,hy-16,'...kkk...','..kiiink.','.kvvvink.','kniiiiiik','ngggggggn','.nRrrrdn.');
    p.line(hx-9,hy-7,hx-8,hy+1,ORO);
    detalle(p,hx-10,hy+1,'.gg.','gwwg','gGgo','.oo.','.rR.','.Rd.');
    // ojos grandes blancos con pupila chica (mira a la derecha)
    if (q.face !== 3) {
      p.ell(hx + 1, hy - 1.5, 4.2, 4.6, R.wht[4], { flat: 1 });
      p.ell(hx + 9, hy - 1.5, 3.6, 4.2, R.wht[4], { flat: 1 });
      mirada(p, q, hx+2, hy-3, 7, [194,106,53]);
    } else {
      p.line(hx-2, hy-1, hx+3, hy-1, R.wht[3]);
      p.line(hx+6, hy-1, hx+10, hy-1, R.wht[3]);
    }
    p.line(hx-2, hy-7, hx+3, hy-6, R.dk[0]);
    p.line(hx+6, hy-6, hx+10, hy-7, R.dk[0]);
    // pico
    p.poly([[hx + 2, hy + 2], [hx + 9, hy + 1], [hx + 15, hy + 5], [hx + 8, hy + 7], [hx + 3, hy + 6]], R.beak); p.line(hx + 4, hy + 5, hx + 13, hy + 5, R.beak[0]); p.set(hx + 7, hy + 2, R.beak[1]);
    if (q.face === 2) p.poly([[hx + 5, hy + 6], [hx + 12, hy + 6], [hx + 8, hy + 8]], [200, 70, 80], { flat: 1 });
    p.line(hx+4, hy+2, hx+8, hy+1, [185,184,204]);
    detalle(p,hx+2,hy+1,'...vvVVvvn..','..iVCwwVVvin','.iVviiivvvvin','nviviiiiiiiivn',
      '.nnnnnnnnnnnnn','..iivvvvvvnnn.','...nnnnnnn....');
    if (q.face===2) detalle(p,hx+5,hy+6,'drrrdd','drppd.');
    if (q.an==='strike' && faseDe(q)) detalle(p,hx+5,hy+5,'kkkkkkkk','ddrrrdd.','.rpppd..','..nnn...');
    shakuOf(p, q, R, X, G, b, l); };
  // El bastón se inclina hacia fuera al celebrar para despejar el pico.
  function shakuOf(p, q, R, X, G, b, l) {
    const sx = X + 2 + l, sy = G - 25 + b + q.hombro, A = armOf(q, sx, sy, 8, .9); const ba = A.ba - .15;
    const [ux, uy] = dirp(ba, 1); const alcance = Math.min(['wind', 'strike', 'follow', 'cast'].includes(q.an) ? 16 : 22, (62 - A.hx) / Math.max(.1, ux), (61 - A.hy) / Math.max(.1, uy));
    const tx = A.hx + ux * alcance, ty = A.hy + uy * alcance, bx2 = A.hx - ux * 14, by2 = A.hy - uy * 14;
    p.line(bx2, by2, tx, ty, R.wood[2], 2); p.line(bx2 + 1, by2, tx + 1, ty, R.wood[3]);
    p.ell(tx + ux * 4, ty + uy * 4, 4.2, 4.2, R.gold, { clip: (x, y) => Math.hypot(x + .5 - tx - ux * 4, y + .5 - ty - uy * 4) > 2.6 });
    p.set(tx + ux * 8, ty + uy * 8, R.gold[4]);
    for (const k of [-1, 1]) { const rx = tx + ux * 3 - uy * 4.5 * k, ry = ty + uy * 3 + ux * 4.5 * k; p.ell(rx, ry, 1.6, 1.6, R.gold, { clip: (x, y) => Math.hypot(x + .5 - rx, y + .5 - ry) > .8 }); }
    detalle(p,tx+ux*4-2,ty+uy*4-2,'..C..','.Cwa.','.uac.','..u..');
    // Remates lacados bajo las anillas.
    for (const d of [2,5]) p.line(tx-ux*d-uy,ty-uy*d+ux,tx-ux*d+uy,ty-uy*d-ux,ORO);
    p.line(tx+ux*4 - 2, ty+uy*4 - 3, tx+ux*4, ty+uy*4 - 4, LUZ);
    manga(p, sx, sy, A, 2.6, R.red); p.ell(A.hx, A.hy, 2.2, 2.2, R.dk);
    // Doble borla de seda, cogida a las dos lazadas de latón.
    const bx = tx - 3*ux, by = ty - 3*uy;
    p.line(bx,by,bx-2-q.vuelo,by+7,tinta.d,2);
    p.line(bx-1,by+2,bx-3-q.vuelo,by+6,tinta.R);
    p.line(bx,by,bx+2-q.vuelo,by+5,tinta.L);
    detalle(p,bx-1,by-1,'oGo','ghg','ooo');
    if (q.an === 'strike') {
      spark(p, tx + ux * 4, ty + uy * 4, R.gold[4]);
      if (faseDe(q)) detalle(p,tx-9,ty-7,'.....uacCw','...acCwwC.','.aCwwwC...','CwCa......');
    }
    if (q.an==='fidget' && q.i>1 && q.i<5) {
      const d = q.i-3;
      spark(p, tx+ux*4+d*3, ty+uy*4-4, WH);
    }
    if (casting(q)) orb(p, tx + ux * 4, ty + uy * 4, ramp('#a8c4ff'), 1.6);
  }

  // ------------------------------------------------------------------ KAWATARŌ: kappa sanador, caparazón, plato de agua en la cabeza, cuenco de agua y pepino
  C.kappa = (p, q) => { const R = { grn: ramp('#65c56a'), dgr: ramp('#257e62'), bel: ramp('#e8e07a'), shell: ramp('#8a6034'), beak: ramp('#f2c43a'), dish: ramp('#8fd8f0'), wood: ramp('#b07a44'), cuc: ramp('#3f8f3a'), wtr: ramp('#5ab8f0') };
    q = poseFight(q, 'kappa');
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, sw = q.sway || 0;
    // caparazón
    p.ell(X - 9 + l * .6, G - 20 + b, 11, 13, R.wood);
    detalle(p,X-20+l*.6,G-31+b,
      '.......hGgggoo','.....hGggooggg','....GggooggGgg','...Ggooogggoog','..Googooggoogd',
      '..googgooogood','.Gggoggooodddd','.ggooogoddodoo','hggggoooddoogg',
      'Goggggdddooogo','gooooddoggggoo','oddddoodoggood','doggoooodooodd',
      'doooggooddddoo','.doooooddooooo','.oddddddoooood','..dooogooooood',
      '...dooggooodd.','....dooogddd..','.....dddddd...');
    for (const [dx, dy] of [[-8, -24], [-9, -17], [-5, -12], [-4, -28]]) p.ell(X + dx + l * .6, G + dy + b, 2.6, 2.4, R.shell[2], { flat: 1 });
    p.line(X - 13 + l * .6, G - 20 + b, X - 1 + l * .6, G - 20 + b, R.shell[1]);
    const concha = X - 14 + l*.6, y0 = G - 20 + b;
    p.line(concha, y0-5, concha+4, y0-8, LUZ);
    p.line(concha, y0-4, concha+3, y0, R.wood[0]);
    p.line(concha+3,y0,concha+1,y0+5,R.wood[0]);
    p.line(concha+1,y0+1,concha+4,y0+1,R.wood[4]);
    // Los dos apoyos quedan detrás del vientre y de la ropa.
    pierna(p, q, false, R.grn, R.dgr, 3);
    pierna(p, q, true, R.grn, R.dgr, 3);
    // brazo de atrás con pepino
    p.cap(X - 3 + l, G - 24 + b, X - 8 + l, G - 15 + b, 2.6, R.grn);
    p.cap(X - 12 + l, G - 10 + b, X - 5 + l, G - 19 + b, 2, R.cuc); for (let i = 0; i < 3; i++) p.set(X - 10 + l + i * 2, G - 13 + b - i * 2.5, R.cuc[4]); p.ell(X - 8 + l, G - 14 + b, 2.2, 2.2, R.grn);
    // cuerpo con barriga amarilla en placas
    p.ell(X + 1 + l * .8, G - 20 + b, 9 + q.pulso, 10.5 - q.hombro * .5, R.grn);
    p.rr(X - 2 + l * .9, G - 28 + b, 9, 15, 4, R.bel);
    for (let j = 0; j < 3; j++) p.line(X - 1 + l * .9, G - 24 + j * 4 + b, X + 6 + l * .9, G - 24 + j * 4 + b, R.bel[1]);
    // Poncho de agua y nudo de cuerda de Kawatarō.
    const mar = ramp('#218da3'), bord = X - 7 + l - q.pulso, y = G - 26 + b + q.hombro;
    p.poly([[bord+2,y-3],[bord+15,y-3],[bord+11,y+1],[bord+6,y+10],[bord-2,y+7]], mar);
    p.line(bord-1,y+6,bord+6,y+9,R.dish[4]);
    p.line(bord+2,y+1,bord+8,y+3,mar[0]);
    p.line(bord+2,y+2,bord+5,y+3,mar[4]);
    p.line(bord+2,y+5,bord+8,y+1,ORO);
    p.ell(bord+9,y+3,2,2,R.wood);
    p.set(bord+8,y+2,LUZ);
    // cabeza
    const hx = X + 3 + l, hy = G - 38 + b + q.nuca;
    p.ell(hx, hy + 1, 11.5, 10.2, [59, 27, 63], { flat: 1 });
    p.ell(hx, hy, 11.5, 10.2, R.grn);
    mechon(p, hx, hy, R.grn);
    detalle(p,hx-13,hy-8,'.......jjjjjjjjjj','....jmmMMMMMmjjj','...mmHMMmmjjbbb',
      '..mHHMmmjjjbbbb','.mMMmmjjmbbmmb.','mMMmjjbmmmmm.mm','mMmjjmmMHMMmmm.',
      'mmjjmmMmmmmmmm.','mjjmmmmMMmmmmm.','jjmmMmmmmmmmmmm','.jmMmmmMmmmmmm.');
    detalle(p,hx-11,hy+1,'MmmMmmmm','.mHmmmM.','mMmMmm..','.mmMm...','..jjjmmm','..bjjjjj');
    // pelo corto en flecos alrededor del plato
    for (let i = 0; i < 7; i++) { const an = Math.PI + .25 + i * .44; p.cap(hx + Math.cos(an) * 8, hy - 5 + Math.sin(an) * 3.6, hx + Math.cos(an) * 10.5, hy - 2 + Math.sin(an) * 4, 1.3, R.dgr, { r1: .7 }); }
    // plato (sara) con agua
    p.ell(hx, hy - 8, 7.5, 3, R.dish[1], { flat: 1 }); p.ell(hx, hy - 8.4, 6, 2.2, R.dish); p.line(hx - 3, hy - 9, hx + 1, hy - 9, R.dish[4]);
    const tx = hx + 2 + q.vuelo, ty = hy - 17 + Math.round(Math.sin(sw+1));
    p.cap(hx + 1, hy - 10, tx, ty, .9, R.dgr);
    p.ell(tx + 2, ty-1, 2.8, 1.8, R.grn);
    p.line(tx,ty,tx+3,ty-1,R.dgr[1]);
    p.line(hx-2+q.vuelo,hy-9,hx+2+q.vuelo,hy-9,WH);
    detalle(p,hx-10,hy-12,
      '....uaCCCCCCau....','..ucCwwwCCCCccau..','.uaaccccccccaaauu.',
      'uacCwwCCccaaauuubu','.uuuaaaaaaauuubbb.','..bbbbbbbbbbbbbb..',
      '...jjbmjjjbbmjjb..','..jjb.mmjb.mjjj...','..bb..m.b....b....');
    detalle(p,tx-1,ty-4,'...mmMMmm','..mHHMMmj','.mmMMmjj.','jmmbbb..','jb......');
    p.line(hx-4+q.vuelo,hy-11,hx+q.vuelo,hy-11,WH);
    mirada(p, q, hx, hy - 2, 7, [59,132,105]);
    blush(p, hx - 3, hy + 3);
    if (!q.face) p.line(hx-1,hy-4,hx+1,hy-5,R.dgr[1]);
    // pico
    p.ell(hx + 7, hy + 4, 5, 3, R.beak); p.line(hx + 3, hy + 4, hx + 11, hy + 4, R.beak[1]);
    if (q.face === 2 || casting(q)) { p.rr(hx + 4, hy + 5, 6, 2, 1, [200, 70, 80], { flat: 1 }); p.line(hx + 6, hy + 6, hx + 8, hy + 6, [250, 140, 150]); }
    detalle(p,hx+1,hy+1,'...GhhGGGo..','.GGGGgggggo.','gGGggggggggo','ogoooooodddo','.oooooggggo.','..dooooood..');
    if (q.face===2) detalle(p,hx+3,hy+4,'drrrddd','.dpppd.');
    detalle(p,bord-2,y+2,'..uucCu..','..ucCcuu.','.ucauuuuu','.aauubbua','uaabbuucC',
      'bbbuucCwu','.ouCwuubb','..ogggggg');
    // brazo de adelante con cuenco de agua
    const sx = X + 4 + l, sy = G - 25 + b + q.hombro, A = armOf(q, sx, sy, 8, .8);
    manga(p, sx, sy, A, 2.8, R.grn);
    const cx = A.hx + 6, cy = A.hy - 1;
    p.ell(cx, cy, 5.6, 4.3, ramp('#bc3a31'), { clip: (x, y) => y >= cy - .5 }); p.ell(cx, cy - .3, 4, 1.2, R.wtr, { flat: 0 }); p.line(cx - 2, cy - 1, cx, cy - 1, R.wtr[4]);
    if (casting(q) || Math.sin(sw) > .9) { p.set(cx + 1, cy - 3, R.wtr[4]); p.set(cx - 1, cy - 4, R.wtr[3]); }
    p.line(cx - 5, cy, cx + 4, cy, ORO);
    p.line(cx-3, cy+3, cx+2, cy+3, R.wood[0]);
    p.line(cx-1, cy+2, cx+1, cy+2, LUZ);
    p.line(cx - 2 + q.pulso, cy - 1, cx + q.pulso, cy - 1, WH);
    detalle(p,cx-6,cy-3,'....aCCCc...','..acCwwCcaa.','.ucuuaaaaauu','gGGGGGGggggo','rRRRrrrdrrdd','.oLLRRrrddo.','..dggggggd..','...ddddd....');
    p.line(cx-3+q.pulso,cy-2,cx+q.pulso,cy-2,WH);
    if (q.an==='fidget' && q.i>1 && q.i<6) {
      detalle(p,cx+q.i-5,cy-[0,0,6,9,10,7][q.i],'.a.','cwc','aca','.u.');
    }
    if (casting(q)) {
      const y = cy - 5 - 2*faseDe(q);
      p.line(cx+1,cy-3,cx+3,y+2,R.dish[4]);
      detalle(p,cx,y-4,'...c...','..cCc..','.aCwCa.','aCwwCca','acCCcau','uaccauu','.uaauu.','..uuu..');
      if (faseDe(q) === 2) spark(p,cx+7,y-4,WH);
    }
    if (q.an === 'strike' || q.an === 'follow') {
      // El chorro se forma sobre el cuenco, se arquea y se rompe en dos gotas.
      const fase = faseDe(q) + (q.an === 'follow' ? 3 : 0);
      const x = Math.min(57, cx + fase - 1), y = cy - 4 - [0,2,5,6,4,2][fase];
      if (fase < 4) {
        p.cap(cx,cy-2,x+3,y+1,1.8,R.wtr,{r1:2.3});
        p.line(cx-1,cy-2,x+2,y,tinta.C);
      }
      if (fase > 0 && fase < 5) detalle(p,x,y-2,'...acCCCca.','..cwwwwCCca','.acCccaaauu','aCcaauu..u.','caau.......');
      if (fase >= 2) detalle(p,x+8,y+1,'.c..','cwc.','acu.','.u.a','...c');
    }
    p.ell(A.hx, A.hy, 2.4, 2.2, R.grn); };

  // ------------------------------------------------------------------ HOSHI: kitsune blanca hechicera, collar rojo con cascabel, cola enorme, varita gohei y kitsunebi
  C.kitsune = (p, q) => { const R = { fur: ramp('#f4efe6'), sh: ramp('#d8cfc4'), ear: ramp('#f08a8a'), red: ramp('#d63a3a'), gold: ramp('#f0c04a'), tip: ramp('#fff4e8'), wood: ramp('#9a6a3c'), paper: ramp('#fbfaf4'), fire: ramp('#ff9a3a'), blue: ramp('#6ab8ff') };
    q = poseFight(q, 'kitsune');
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, sw = q.sway || 0, ts = Math.sin(sw) * 2;
    // cola grande y esponjosa que se mece (curva suave, gruesa en el medio y con punta crema)
    // Dos masas de pelo, sin las costuras de una cadena de círculos.
    const tx0 = X - 19 + l*.4, ty0 = G - 31 + b;
    p.poly([[X-3,G-10+b],[tx0-2,ty0+15],[tx0-8,ty0+6],[tx0-6,ty0+3],
      [tx0-7,ty0-3],[tx0+ts-1,ty0-10],[tx0+ts+4,ty0-16],[tx0+ts+7,ty0-9],
      [tx0+8,ty0+5],[X-4,G-15+b]], R.sh);
    p.poly([[tx0-7,ty0+4],[tx0-8,ty0-4],[tx0-1+ts,ty0-13],[tx0+6+ts,ty0-17],
      [tx0+5+ts,ty0-6],[tx0+7,ty0-3],[tx0+3,ty0+6],[tx0+1,ty0+2],[tx0-3,ty0+9],[tx0-4,ty0+3]], R.fur);
    p.line(tx0-6,ty0-3,tx0-1+ts,ty0-10,R.tip[4]);
    p.line(tx0-3,ty0+8,tx0+2,ty0+12,R.sh[0]);
    p.line(tx0-6,ty0+3,tx0-4,ty0+6,R.sh[2]);
    // Mechones de la cola recortados por la luz fría del kitsunebi.
    const punta = tx0+ts-3, alto = ty0-20;
    p.poly([[tx0-7,ty0+2],[tx0-10,ty0-5],[punta+4,alto],[punta+6,alto+10],
      [punta+1,alto+8],[tx0-1,ty0-1],[tx0-4,ty0-4]], WH, {flat:1});
    detalle(p,tx0-9,ty0+1,'w...ww...ww.','fw..w....ww.','ffwwff..wwft','tfwff...wftt',
      '.ttff..fftts','..stftffttsv','...sttttsvv.','....sstsvv..','.....svvv...');
    p.line(punta-1,alto+9,punta+2,alto+4,tinta.C,2);
    p.line(tx0-5,ty0+7,tx0+5,ty0+11,tinta.r,3);
    p.line(tx0-5,ty0+6,tx0+4,ty0+10,ORO);
    // Los dos apoyos quedan detrás del vientre y de la ropa.
    pierna(p, q, false, R.fur, R.sh, 2.8);
    pierna(p, q, true, R.fur, R.sh, 2.8);
    // brazo de atrás
    p.cap(X - 3 + l, G - 25 + b, X - 7 + l, G - 17 + b, 2.3, R.fur); p.ell(X - 7 + l, G - 16 + b, 2.2, 2, R.sh);
    // cuerpo
    p.ell(X + 1 + l * .8, G - 20 + b, 7.5 + q.pulso, 9.5 - q.hombro * .5, R.fur); p.ell(X + 3 + l * .9, G - 19 + b, 3.5, 6, R.fur[4], { flat: 1 });
    // Sobrekimono de santuario, forro granate, cinta con cascabel.
    const x = X+l, y = G-26+b+q.hombro, cola = x-12-q.vuelo;
    p.poly([[x-7-q.pulso,y-2],[x+1,y],[x+5,y+9],[x+6,y+15],[x-4,y+14],[cola,y+17],[x-9,y+9]], R.red);
    p.poly([[x-5,y+10],[x+3,y+10],[x+5,y+14],[x-2,y+13],[cola+1,y+16]], R.red[1], { flat:1 });
    p.line(cola+1,y+15,x-4,y+12,ORO);
    p.line(x-6,y,x+2,y+8,R.tip[4],2);
    p.line(x-7,y+1,x-3,y+5,R.red[1]);
    faja(p,x,G-17+b,7,ramp('#744187'));
    // collar rojo y cascabel
    p.rr(X - 6 + l, G - 30 + b, 14, 3, 1, R.red); p.ell(X + 3 + l, G - 26 + b, 2.6, 2.6, R.gold); p.line(X + 2 + l, G - 25 + b, X + 4 + l, G - 25 + b, R.gold[0]);
    // cabeza de zorro
    const hx = X + 2 + l, hy = G - 39 + b + q.nuca;
    // orejas
    p.poly([[hx - 8, hy - 3], [hx - 9 + q.vuelo, hy - 18], [hx - 1, hy - 7]], R.fur); p.poly([[hx - 6.5, hy - 5], [hx - 8 + q.vuelo, hy - 15], [hx - 3, hy - 7]], R.ear);
    p.poly([[hx + 1, hy - 7], [hx + 7 - .5*q.vuelo, hy - 18], [hx + 9, hy - 4]], R.fur); p.poly([[hx + 3, hy - 7], [hx + 7 - .5*q.vuelo, hy - 15], [hx + 7, hy - 6]], R.ear);
    p.ell(hx, hy + 1, 11.0, 9.3, [59, 27, 63], { flat: 1 });
    p.ell(hx, hy, 11.0, 9.3, R.fur);
    mechon(p, hx, hy, R.fur);
    detalle(p,hx-13,hy-9,
      '...wwwwhwwwwwwwhhh..','..wwwwwffwwwwwffwww..','..wwFFfwfwwwwRwwfff..',
      '...wwffwwwwwRRwwwff..','...wwwwwhwwwLRwwwwww.','..wwwwwhwwwwwwwwwwww.',
      '...wwhhhwwwwwwwwwwww.','..wwwhwwwwwwwwwwwwww.','wwwwwfwwwfwwwwwwwwww.',
      '.wwffffwwwwwwwwwwwwww','..wwffwwwwwwwfffffwww','wwwwwwwfffwwwwwwwwww.',
      '.wwffwwwwwwwwwwwwww..','..fffttffwwwwwwwwwff.','.fffttttffffwwwfffft.',
      '...tttssstttffffttts.','.....svvssstttttsss..');
    detalle(p,hx-11,hy-3,'.gg..','gGgo.','oggd.','.drd.','.dRd.','..r..');
    // hocico
    p.poly([[hx + 4, hy - 1], [hx + 14, hy + 3], [hx + 12, hy + 6], [hx + 3, hy + 6]], R.fur); p.ell(hx + 13.5, hy + 3.5, 1.4, 1.2, [40, 30, 40], { flat: 1 });
    // mejillas esponjosas
    p.poly([[hx - 9, hy + 2], [hx - 12, hy + 6], [hx - 6, hy + 7]], R.fur);
    // marcas rojas (kumadori) y ojos rasgados
    p.line(hx + 5, hy - 5, hx + 8, hy - 6, R.red[3]); p.line(hx - 1, hy - 5, hx + 2, hy - 6, R.red[3]);
    mirada(p, q, hx - 1, hy - 3, 7, [197,74,46]);
    if (!q.face) { p.set(hx + 6, hy - 3, R.red[2]); p.set(hx + 1, hy - 3, R.red[2]); }
    blush(p, hx - 4, hy + 2);
    if (q.face === 2) { p.line(hx + 7, hy + 5, hx + 10, hy + 6, [150, 60, 70]); } else p.set(hx + 9, hy + 5, [150, 70, 80]);
    // marca de joya en la frente
    p.set(hx + 1, hy - 7, R.red[3]); p.set(hx + 1, hy - 6, R.red[2]);
    p.line(hx-7,hy+2,hx-5,hy+3,R.red[3]);
    p.line(hx-7,hy+4,hx-5,hy+5,R.red[2]);
    p.line(hx+6,hy+5,hx+9,hy+5,R.red[1]);
    detalle(p,hx-6,hy+9,'dRRRRRRrrrdd','rLLRRRrrrddd','drgggggoogrd','.dogGwoogo..','..ogGgoggo..','...oggggo...','....ddd.....');
    detalle(p,hx-10,hy+2,'dRr...','..RRr.','r..d..','.rRR..');
    p.line(hx+7,hy+6,hx+10,hy+5,tinta.d);
    p.set(hx+13,hy+3,tinta.k);
    // brazo de adelante con la varita de zorro: palo rojo con la joya hoshi-no-tama (perla con punta de llama)
    const sx = X + 3 + l, sy = G - 25 + b + q.hombro, A = armOf(q, sx, sy, 7, .9); const ba = A.ba;
    const [ux, uy] = dirp(ba, 1); const tx = A.hx + ux * 14, ty = A.hy + uy * 14;
    p.line(A.hx - ux * 3, A.hy - uy * 3, tx, ty, R.red[2], 2); p.line(A.hx - ux * 3, A.hy - uy * 3 - 1, tx, ty - 1, R.red[4], 1);
    p.line(A.hx + ux * 3 - uy * 2, A.hy + uy * 3 + ux * 2, A.hx + ux * 3 + uy * 2, A.hy + uy * 3 - ux * 2, R.gold[3]);
    const jx = tx + ux * 3, jy = ty + uy * 3; p.ell(jx, jy, 3.4, 3.2, ramp('#fbf6e6')); p.poly([[jx - 2.2, jy - 1.5], [jx + 2.2, jy - 1.5], [jx + 1, jy - 6]], ramp('#fbf6e6')); p.set(jx - 1, jy - 1, [255, 255, 255]); p.line(jx - 2, jy + 1, jx + 2, jy + 1, R.gold[3]);
    manga(p, sx, sy, A, 2.4, R.fur); p.ell(A.hx, A.hy, 2.2, 2, R.sh);
    // kitsunebi: llamita que flota a su lado (azul en reposo, naranja al lanzar)
    const lit = casting(q) || q.an === 'strike';
    const fr = lit ? R.fire : R.blue, fx = lit ? tx+1 : X + 22 + l + .5*ts, fy = lit ? ty - 6 : Math.min(ty-7,G-41+b+ts);
    p.ell(fx, fy + 1, 2.6, 2.6, fr); p.poly([[fx - 2.4, fy], [fx + 2.4, fy], [fx + Math.sin(sw) * 1.5, fy - 6]], fr); p.cap(fx+1,fy,fx+3,fy-4+q.pulso,1.4,fr,{r1:.55});
    // El núcleo azul sobrevive en la llama del zorro al prenderse la joya.
    if (q.an==='fidget' && q.i>1 && q.i<6) {
      const caida = q.i-3;
      detalle(p,fx-9+caida,fy-7+caida*caida,'..c.','.cc.','awCa','.ca.');
    }
    if (lit) {
      const dx = faseDe(q) - 1;
      p.cap(fx-1,fy-2,fx-3+dx,fy-6,1.8,R.fire,{r1:.85});
      p.line(fx-3+dx,fy-6,fx+dx,fy-9,tinta.L);
      detalle(p,fx-3,fy-3,'...G...','.gGhLg.','gGhwHGg','oGcCwhg','.gCwCg.','.oGaGo.','..ogo..');
    } else detalle(p,fx-2,fy-3,'..a..','.aCa.','ucwwc','acwCc','acCca','.uau.');
    p.set(fx,fy+1,fr[4]); };

  // ------------------------------------------------------------------ KIYO: maiko bailarina, kimono rojo con flores, obi dorado, flores en el peinado, dos abanicos
  C.geisha = (p, q) => { const R = { red: ramp('#d8303e'), dred: ramp('#9a1f30'), gold: ramp('#e8b848'), skin: ramp('#fbe4d8'), hair: ramp('#1e1a28'), pink: ramp('#ff9ab8'), wht: ramp('#f6f2ea'), fan: ramp('#f0d28a'), blk: ramp('#2a2230'), rib: ramp('#7a2a8a') };
    q = poseFight(q, 'geisha');
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, s = q.step || 0, sw = q.sway || 0;
    const flower = (x, y, r = 1.6) => { for (let k = 0; k < 5; k++) { const an = k * 1.256 - 1.57; p.ell(x + Math.cos(an) * r, y + Math.sin(an) * r, r * .9, r * .9, R.pink); } p.set(x, y, R.gold[4]); };
    // pies (okobo)
    for (const d of [-1, 1]) {
      const fx = X + d*paso(q), fy = G - apoyo(q,d>0);
      p.rr(fx-3, fy-5, 7, 5, 1, R.blk);
      p.line(fx-3, fy-4, fx+2, fy-4, R.wht[3]);
      p.line(fx-2, fy-2, fx+2, fy-2, R.dred[3]);
    }
    // brazo de atrás con manga larga (furisode) y abanico
    const bx = X - 13 + l - q.pulso, by = G - 21 + b - q.vuelo;
    p.poly([[X - 6 + l, G - 28 + b], [X - 2 + l, G - 24 + b], [X - 8 + l, G - 10 + b + Math.sin(sw)], [X - 14 + l, G - 11 + b + Math.sin(sw)], [X - 12 + l, G - 22 + b]], R.dred);
    for (let k = 0; k < 6; k++) { const an = -2.78 + k * .28 + q.vuelo*.09; p.line(bx - 3, by - 2, bx - 3 + Math.cos(an) * 8, by - 2 + Math.sin(an) * 8, R.fan[k % 2 ? 2 : 3], 2); } p.ell(bx - 3, by - 2, 1.4, 1.4, R.dred);
    p.line(bx-7,by-8,bx-3,by-10,R.red[2]);
    p.line(bx-2,by-10,bx,by-9,R.dred[3]);
    p.line(bx-5,by-6,bx-3,by-4,LUZ);
    p.cap(bx-3,by-1,bx+5,by+3,2.5,R.red);
    p.ell(bx-3,by-2,2.5,2.5,R.skin);
    detalle(p,bx-11,by-12,'.......ddrrr.','.....drGGhhGd','...drGhGwGGgo','..rGhGGGGggo.',
      '.rhGGgggggo..','rgGGgggogo...','dgggggogo....','.roooooo.....','...drrrdo....','.......oggo..','........gtg..');
    detalle(p,bx-1,by+2,'nnRRrrnrR','nRrRRrddr','drrgrrdrr','rpgGgdrrr','dppgrrrrd','rrpdrdrdr','rrdddrdrd','ggoobgggg','nnnnnnnnn');
    // kimono largo
    p.poly([[X - 7 + l - q.pulso, G - 28 + b + q.hombro], [X + 7 + l + q.pulso, G - 28 + b + q.hombro], [X + 9 + l * .3 + s, G - 4], [X - 9 + l * .3 - s, G - 4]], R.red);
    p.line(X + 7 + l * .5, G - 17 + b, X + 9 + s + l * .3, G - 5, R.wht[3]); // borde de la tela cruzada
    p.line(X - 9 - s + l * .3, G - 5, X + 9 + s + l * .3, G - 5, R.dred[1]);
    // Cerezo bordado en un panel de seda oscura.
    const ox = X+l*.6, oy = G-14+b;
    p.poly([[ox-8,oy-2],[ox+4,oy-1],[ox-3,oy+8],[ox-9,oy+8]], R.dred);
    p.line(ox-7,oy+6,ox-1,oy+2,ORO);
    p.line(ox-2,oy+7,ox+2,oy+1,R.red[1]);
    p.line(ox-1,oy+7,ox+3,oy+1,R.red[4]);
    flower(X - 4 + l * .6, G - 10 + b * .5); flower(X + 4 + l * .5, G - 7, 1.3); flower(X - 1 + l * .8, G - 23 + b, 1.2);
    // cuello blanco cruzado
    p.line(X - 2 + l, G - 28 + b, X + 2 + l, G - 23 + b, R.wht[3], 2); p.line(X + 5 + l, G - 28 + b, X + 2 + l, G - 23 + b, R.wht[2], 2);
    // obi dorado con cordón
    p.rr(X - 7 + l, G - 22 + b, 15, 6, 1, R.gold); p.line(X - 7 + l, G - 19 + b, X + 8 + l, G - 19 + b, R.rib[3]); p.ell(X + 3 + l, G - 19 + b, 1.4, 1.4, R.rib);
    p.rr(X - 12 + l, G - 23 + b, 6, 8, 2, R.gold); p.line(X - 12 + l, G - 19 + b, X - 7 + l, G - 19 + b, R.gold[1]); // nudo atrás
    // cabeza
    const hx = X + 2 + l, hy = G - 38 + b + q.nuca;
    detalle(p,X-8+l,G-21+b,'ogggGGGghhGgggggo','ogGGgogGGgogGGggo','nnvviiiivvvviinnn',
      'nviivvvViivVininn','ggoooogGGgggoooo.','dddddddgGgdd...','.......do......');
    p.ell(hx-3,hy-13,9,6,R.hair);
    p.line(hx-14,hy-16,hx+7,hy-12,ORO);
    p.line(hx-13,hy-18,hx-12,hy-16,LUZ);
    // peinado: moño grande y lados
    p.ell(hx - 1, hy - 9, 7.5, 5, R.hair); p.ell(hx - 1, hy - 13, 4, 3.2, R.hair); p.line(hx - 4, hy - 11, hx + 2, hy - 11, R.rib[3]);
    p.ell(hx - 8, hy - 1, 4.5, 6, R.hair);
    p.ell(hx, hy + 1, 10.5, 9.5, [59, 27, 63], { flat: 1 });
    p.ell(hx, hy, 10.5, 9.5, R.skin);
    p.ell(hx-9,hy-2,3.6,7.2,R.hair);
    p.cap(hx-7,hy-4,hx-6+q.vuelo*.5,hy+4,2.8,R.hair,{r1:.6});
    p.line(hx-11,hy-3,hx-9,hy-5,[127,93,139]);
    p.line(hx-10,hy-3,hx-8,hy-5,[76,53,102]);
    p.poly([[hx - 9, hy - 2], [hx - 6, hy - 9], [hx + 2, hy - 9], [hx + 9, hy - 5], [hx + 9, hy - 2], [hx + 4, hy - 5], [hx - 2, hy - 4], [hx - 6, hy]], R.hair); // flequillo
    detalle(p,hx-13,hy-17,
      '.......vViinnniiin..','.....vViiinviviiinnk','....iviiinnnininnnnk','...kinnnnnnkknnnnnnn',
      '..kknnnnkkkkdrrrrrdk','...kkrrRRRgGGggggggo','..drrdkkkniiiiinnnnn',
      '.krkkiiviiiviiinnnkn','kknivVvviiiinnnkkknn','knivviinniinnkkttttn',
      'niivinnnnkknkttfffff','ivviinnnkkktffffffff','vinnnkkknttfwwwwfwww',
      'innnkkknstfwwwwwwwww','nnkkknnstfwwwwwwwwww','nnknknttfwwwwwwwwwww',
      'nkkkntttfwwwwwwwwwww','knnknsttfwwwwwwwwwww','ninknnttfwwwwwwwwfff',
      'kinknntfffwwwwwwffff','.nnknnntfffwwwwffftt','..nkkknttffffffffttt',
      '....kkknttttffftttts','......knnsssttttsss.');
    // kanzashi: flores rosadas y colgantes dorados
    flower(hx - 6, hy - 10, 2); flower(hx + 4, hy - 11, 2); flower(hx + 7, hy - 8, 1.5);
    detalle(p,hx-14,hy-13,'..Fp..Fp.','.FwwpFwwp','.FwFFpFFp','ppppgGpp.',
      'FwpgGggFpp','FFpLggpFwF','.ppFpppFF.','..FwFFpp..','...ppp....');
    // Horquilla con colgantes que oscilan por detrás de la oreja.
    p.line(hx-2,hy-11,hx-13,hy-7,ORO);
    for (let i = 0; i < 2; i++) {
      const x = hx - 11 - i*2, y = hy + 2 - i*3 + q.hombro;
      p.line(x,hy-7,x+q.vuelo,y,i ? LUZ : ORO);
      p.ell(x+q.vuelo,y+1,1.25,1.6,R.pink);
      p.set(x+q.vuelo-1,y,WH);
    }
    p.line(hx-4,hy-6,hx-2,hy-7,[121,93,137]);

    mirada(p, q, hx, hy - 2, 7, [176,80,102]);
    if (!q.face) { p.line(hx, hy - 3, hx + 2, hy - 4, EYE); p.line(hx + 5, hy - 4, hx + 8, hy - 3, EYE); }
    blush(p, hx - 1, hy + 2); blush(p, hx + 7, hy + 2);
    detalle(p,hx+3,hy+4,'rRrr','.rR.');
    if (q.face === 2) p.line(hx+3,hy+5,hx+4,hy+5,R.red[3]);
    if (q.face === 1) p.set(hx+3,hy+5,R.dred[2]);
    if (!q.face || q.face === 4) p.line(hx-1,hy-2,hx-2,hy-3,R.hair[1]);
    // brazo de adelante con manga y abanico dorado abierto
    const sx = X + 3 + l, sy = G - 25 + b + q.hombro, A = armOf(q, sx, sy, 8, .7);
    p.poly([[sx - 2, sy - 2], [sx + 2, sy + 1], [A.hx + 1, A.hy + 4], [A.hx - 3, A.hy + 9 + Math.sin(sw) * .6], [A.hx - 5, A.hy + 4]], R.red); p.line(A.hx - 3, A.hy + 9, A.hx - 5, A.hy + 4, R.dred[1]);
    p.line(A.hx-5,A.hy+3,A.hx-2,A.hy+6,ORO);
    p.line(A.hx-5,A.hy+2,A.hx-2,A.hy+5,R.wht[3]);
    const fase = faseDe(q);
    const ba = A.ba + .73, spread = q.an === 'fidget' ? [1,.8,.48,.21,.51,.92,1,1][q.i] :
      q.an === 'wind' ? [.8,.5,.24][fase] :
      q.an === 'strike' || casting(q) ? [.4,.78,1][fase] : q.an === 'follow' ? [.92,.75,.63][fase] : 1;
    if ((q.an === 'strike' || casting(q)) && fase) {
      const px = A.hx + 10 + 2*fase;
      detalle(p,px-3,A.hy-14+fase,'.p.F','pFwF','pFp.','.p..');
      detalle(p,px+1,A.hy-6-fase,'..p.','.pwF','..Fp');
    }
    // Tela continua entre las varillas del abanico. El arco se pliega en la preparación.
    const punta = (k,r) => {
      const an = ba + (k * .26 - .9) * spread;
      return [A.hx + Math.cos(an)*r, A.hy + Math.sin(an)*r];
    };
    for (let k=0; k<7; k++) {
      p.poly([punta(k,2), punta(k,14), punta(k+1,14), punta(k+1,2)], k%2 ? R.fan[3] : LUZ, {flat:1});
      p.line(...punta(k,1), ...punta(k,10), R.gold[1]);
      p.line(...punta(k,13), ...punta(k+1,13), R.red[2],2);
    }
    if (spread > .5) flor(p,...punta(3.5,9));
    else p.line(...punta(3.5,4),...punta(3.5,11),tinta.R);
    p.ell(A.hx, A.hy, 1.8, 1.8, R.skin); };

  // ------------------------------------------------------------------ TAMA: nekomata calicó ladrona, dos colas, pañuelo morado, kunai y llama azul
  C.neko = (p, q) => { const R = { wht: ramp('#f6f1e8'), sh: ramp('#ddd3c6'), org: ramp('#f0943a'), blk: ramp('#3a3440'), pink: ramp('#f4a0a8'), pur: ramp('#8a5cc8'), steel: ramp('#cfd8e6'), blue: ramp('#5ab0ff'), gold: ramp('#e6b444') };
    q = poseFight(q, 'neko');
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, sw = q.sway || 0;
    // dos colas (nekomata)
    for (let k = 0; k < 2; k++) {
      const y = G - 15 + b, alto = k ? 30 : 18, ancho = k ? 17 : 22;
      const x = X - 5 + l*.4, fin = Math.max(5, x - ancho + Math.sin(sw + k*2)*2);
      const punta = y - alto + Math.sin(sw - k*1.5)*2;
      const c = k ? R.org : R.blk;
      // El lomo arrastra la base, la punta describe la curva con retraso.
      const codo = x-ancho*.55, curva = fin+2+.8*Math.sin(sw-1+k);
      p.cap(x,y,codo,y-1,2.7,c);
      p.cap(codo,y-1,curva,y-5,2.6,c);
      p.cap(curva,y-5,fin,punta+5,2.5,c);
      p.line(curva-1,y-6,fin-1,punta+8,c[4]);
      p.line(codo,y-3,curva,y-7,c[3]);
      p.cap(fin,punta+5,fin+2,punta,2.5,c,{r1:2});
      p.cap(fin+1,punta+2,fin+2,punta,2.2,R.wht);
      p.line(fin-1,punta+5,fin+2,punta+6,k?R.blk[2]:R.org[4]);
      detalle(p,fin-2,punta-2,'...ffw.','..fwwwf','.fwwwft','fwwwft.','fwftt..','ttss...','sss....');
      p.line(fin-1,punta+7,fin+1,punta+8,k ? tinta.n : tinta.g,2);
      p.line(fin-1,punta+10,fin+2,punta+11,k ? tinta.n : tinta.g);
    }
    // Los dos apoyos quedan detrás del vientre y de la ropa.
    pierna(p, q, false, R.wht, R.sh, 2.8);
    pierna(p, q, true, R.wht, R.sh, 2.8);
    // brazo de atrás con llama azul (hitodama)
    p.cap(X - 3 + l, G - 25 + b, X - 8 + l, G - 18 + b, 2.3, R.wht);
    const fx = X - 10 + l, fy = G - 22 + b; p.ell(fx, fy + 1, 2.4, 2.4, R.blue); p.poly([[fx - 2.2, fy], [fx + 2.2, fy], [fx + Math.sin(sw * 2) * 1.4, fy - 6]], R.blue); p.set(fx, fy, R.blue[4]); p.set(fx, fy + 1, [255, 255, 255]);
    p.ell(X - 8 + l, G - 17 + b, 2.2, 2, R.wht);
    // cuerpo con mancha naranja
    p.ell(X + 1 + l * .8, G - 20 + b, 8 + q.pulso, 9.5 - q.hombro * .5, R.wht); p.ell(X - 4 + l * .8, G - 22 + b, 3.5, 4.5, R.org, { clip: (x, y) => Math.hypot(x - X - 1 - l * .8, (y - G + 20 - b) * .85) < 7.8 });
    // Chaqueta corta de índigo y estuche de kunai.
    const cha = ramp('#483879'), cx = X+l, cy = G-25+b+q.hombro;
    p.poly([[cx-7-q.pulso,cy-2],[cx+5,cy-2],[cx+8,cy+7],[cx+9,cy+13],
      [cx+4,cy+11],[cx+2,cy+6],[cx-1,cy+12],[cx-9,cy+13]],cha);
    p.line(cx-4,cy,cx+4,cy+7,R.pur[4],2);
    p.line(cx-8,cy+11,cx-1,cy+9,cha[1]);
    faja(p,cx,G-17+b,8,R.org);
    p.rr(cx-9,G-16+b,5,5,1,R.blk);
    p.line(cx-8,G-15+b,cx-6,G-15+b,ORO);
    // pañuelo de ladrona (furoshiki) morado con nudo
    p.rr(X - 6 + l, G - 30 + b, 14, 4, 1, R.pur); p.poly([[X - 6 + l, G - 29 + b], [X - 12 + l, G - 26 + b + Math.sin(sw)], [X - 11 + l, G - 23 + b + Math.sin(sw)], [X - 5 + l, G - 27 + b]], R.pur);
    for (let i = 0; i < 3; i++) p.set(X - 3 + l + i * 4, G - 28 + b, R.pur[4]);
    // Cabos sueltos del pañuelo, con retraso respecto al salto.
    const x0 = cx-6, y0 = cy-2, xt = x0-14, yt = y0-7+q.vuelo*2;
    p.poly([[x0,y0],[xt+6,yt+1],[xt-2,yt],[xt+1,yt+3],[xt-2,yt+5],[xt+6,yt+5],[x0,y0+3]],R.pur);
    p.line(xt+3,yt+2,xt+9,yt+3,R.pur[4]);
    detalle(p,cx-10,cy+2,'ivvvi...v','vvViinvvv','nnivViivv','iinnvVvin','nggoonvii','ogggoooii',
      'knnnnnkkk','knvgvvink','kiogooink','knnnnnkkk');
    p.line(xt,yt+3,xt+7,yt+4,tinta.v,2);
    p.line(xt+2,yt+3,xt+3,yt+3,tinta.V);
    // cabeza
    const hx = X + 2 + l, hy = G - 39 + b + q.nuca;
    p.poly([[hx - 9, hy - 2], [hx - 9 + q.vuelo, hy - 15], [hx - 1, hy - 8]], R.org); p.poly([[hx - 7.5, hy - 5], [hx - 8 + q.vuelo, hy - 12], [hx - 3, hy - 7]], R.pink);
    p.poly([[hx + 1, hy - 8], [hx + 9 - q.vuelo*.5, hy - 15], [hx + 9, hy - 2]], R.blk); p.poly([[hx + 3, hy - 7], [hx + 8 - q.vuelo*.5, hy - 12], [hx + 7.5, hy - 5]], R.pink);
    p.ell(hx, hy + 1, 11.5, 9.7, [59, 27, 63], { flat: 1 });
    p.ell(hx, hy, 11.5, 9.7, R.wht);
    mechon(p, hx, hy, R.wht);
    p.ell(hx - 6, hy - 4, 5.5, 5, R.org, { clip: (x, y) => Math.hypot((x + .5 - hx) / 10.5, (y + .5 - hy) / 9) < 1 });
    p.ell(hx + 7, hy - 5, 5, 4.6, R.blk, { clip: (x, y) => Math.hypot((x + .5 - hx) / 10.5, (y + .5 - hy) / 9) < 1 });
    detalle(p,hx-13,hy-10,'.......Lgggffwwwwnnn....','.....LgGgggfwwwwwinni...',
      '...ggGGgggfwwwwwwivvnn..','..gggGGgggfwwwwwwivinnk.',
      '...ggggoogfwwwwfffinnnnk','..gggggoogfwwwwfffinnnnn',
      '..ggooggfwwwwwwwwfffinnn','..gooffwwwwwwwwwwfffinnn',
      '.ogffwwwwwwwwwwwwwffffff','ffffwwwwwwwwwwwwwwwfffff',
      '.ffwwwwwwwwwwwwwwwwwffff','fffwwwwwwwwwwwwwwwwwffff',
      '.ttffwwwwwwwwwwwwwwfffft','..ttffffwwwwwwwwwwfffftt',
      '.ttttfffffwwwwwwwwfffttt','...sttttffffwwwwffftttss',
      '.....ssttttfffffftttss..','.......ssstttttttsss....');
    detalle(p,hx-12,hy-7,'..n...','..on..','..gon.','....go','.no...','.gno..','..on..');
    detalle(p,hx-11,hy+7,'....iiiinnnnnnnn','...vVVvvviiiinnn','..vivviivvviiinn.',
      '.niivviiigggiiinn','..nniiiigGwhoiinn','....nnnnggoggnnn.','.........ooo.....');
    mirada(p, q, hx - 1, hy - 2, 7, [58,155,159]);
    blush(p, hx - 5, hy + 3); blush(p, hx + 7, hy + 3);
    // nariz, boca «ω» y bigotes
    detalle(p,hx+1,hy+2,'spps','.dd.');
    if (q.face === 2) p.rr(hx + 2, hy + 3, 3, 2, 1, [200, 70, 90], { flat: 1 }); else { p.set(hx + 2, hy + 4, EYE); p.set(hx + 3, hy + 3, EYE); p.set(hx + 4, hy + 4, EYE); }
    p.line(hx + 8, hy + 2, hx + 13, hy + 1, R.sh[1]); p.line(hx + 8, hy + 4, hx + 13, hy + 5, R.sh[1]);
    p.line(hx-8,hy+1,hx-14,hy-1,tinta.s);
    p.line(hx-7,hy+3,hx-12,hy+4,R.sh[1]);
    p.set(hx+2,hy+2,R.pink[1]);
    if (!q.face) {
      p.line(hx-3,hy-4,hx-1,hy-5,R.org[1]);
      p.line(hx+4,hy-4,hx+6,hy-5,R.org[3]);
      p.set(hx+5,hy+1,R.org[3]);
    }
    // brazo de adelante con kunai
    const sx = X + 3 + l, sy = G - 25 + b + q.hombro, A = armOf(q, sx, sy, 8, .9); const ba = A.ba;
    const [ux, uy] = dirp(ba, 1);
    p.line(A.hx - ux * 3, A.hy - uy * 3, A.hx, A.hy, R.blk[2], 2); p.ell(A.hx - ux * 5, A.hy - uy * 5, 1.4, 1.4, R.gold, { clip: (x, y) => Math.hypot(x + .5 - A.hx + ux * 5, y + .5 - A.hy + uy * 5) > .7 });
    p.poly([[A.hx + ux * 1 - uy * 2.2, A.hy + uy * 1 + ux * 2.2], [A.hx + ux * 1 + uy * 2.2, A.hy + uy * 1 - ux * 2.2], [A.hx + ux * 11, A.hy + uy * 11]], R.steel); p.line(A.hx + ux * 2, A.hy + uy * 2, A.hx + ux * 10, A.hy + uy * 10, R.steel[4]);
    if (q.an === 'strike') {
      const x = A.hx + 3*faseDe(q);
      p.line(x-10,A.hy+6,x+2,A.hy+5,tinta.a);
      p.line(x-6,A.hy+5,x+4,A.hy+4,tinta.C);
      p.line(x+2,A.hy+4,x+8,A.hy+1,WH);
      p.line(x-12,A.hy-4,x-2,A.hy-4,tinta.c);
      spark(p, A.hx + ux * 11, A.hy + uy * 11, R.steel[4]);
    }
    if (q.an==='fidget' && q.i>1 && q.i<5) spark(p,A.hx+ux*(q.i*3),A.hy+uy*(q.i*3),tinta.C);
    if (casting(q)) {
      const x = A.hx + ux*11, y = A.hy + uy*11;
      detalle(p,x-3,y-7,'...v....','..vV..i.','.iVc.vv.','vVCCvV..','vVwwCcV.','.vCCcVv.','..vVvi..');
    }
    // Filo frío y lomo oscuro, orientados con la muñeca.
    p.line(A.hx+ux*3+uy*2,A.hy+uy*3-ux*2,A.hx+ux*12,A.hy+uy*12,WH);
    p.line(A.hx+ux*3-uy*2,A.hy+uy*3+ux*2,A.hx+ux*12,A.hy+uy*12,R.steel[1]);
    manga(p, sx, sy, A, 2.4, cha); p.ell(A.hx, A.hy, 2.3, 2.1, R.wht); };

  // ------------------------------------------------------------------ RAIJIN: dios del trueno, oni celeste con cuernos, taparrabo de tigre, aro de tambores y baqueta
  C.raijin = (p, q) => { const R = { skin: ramp('#7cc4ec'), dsk: ramp('#4a90c4'), horn: ramp('#c87a3a'), hair: ramp('#3a6ab8'), tig: ramp('#f2a23a'), blk: ramp('#2a2230'), drum: ramp('#c83a32'), head: ramp('#f2e6c8'), gold: ramp('#f2c43a'), wood: ramp('#b07a44'), bolt: ramp('#fff27a'), wht: ramp('#f8f6f0') };
    q = poseFight(q, 'raijin');
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, sw = q.sway || 0;
    // aro de tambores detrás (renko)
    const rx = X + 1 + l * .7, ry = G - 36 + b; const rr2 = 22;
    for (let a = Math.PI * .75; a < Math.PI * 2.25; a += .04) p.set(rx + Math.cos(a) * rr2, ry + Math.sin(a) * rr2 * .9, R.gold[a > Math.PI * 1.25 && a < Math.PI * 1.75 ? 4 : 2]);
    for (let k = 0; k < 6; k++) { const a = Math.PI * .8 + k * Math.PI * .28 + Math.sin(sw) * .075; const dx = rx + Math.cos(a) * rr2, dy = ry + Math.sin(a) * rr2 * .9; p.ell(dx, dy, 3.8, 3.6, R.drum); p.ell(dx - .5, dy - .5, 2.2, 2, R.head); p.line(dx-2,dy-3,dx+1,dy-3,ORO);
      detalle(p,dx-5,dy-5,'...ddd....','.drogggod.','drgGhhGGod','rgGhhhrrgd','rghhhrhhgd',
        'rghhhrghgd','roghhhGgod','.rooggoogd','..drrrrdd.','...ddddd..');
      const encendido = casting(q) || q.an === 'strike';
      const pulso = encendido ? k === faseDe(q)*2 || k === faseDe(q)*2+1 : q.an === 'fidget' && k === q.i-1;
      if (pulso) detalle(p,dx-3,dy-3,'..GG..','.GhwhG','GhwwwG','wwwhwG','.GhhG.','..GG..');
    }
    // Los dos apoyos quedan detrás del vientre y de la ropa.
    pierna(p, q, false, R.skin, R.dsk, 3.2);
    pierna(p, q, true, R.skin, R.dsk, 3.2);
    // brazo de atrás
    p.cap(X - 4 + l, G - 25 + b, X - 9 + l, G - 17 + b, 3, R.skin); p.ell(X - 9 + l, G - 16 + b, 2.6, 2.4, R.skin); p.rr(X - 11 + l, G - 21 + b, 4, 2, 0, R.gold[3], { flat: 1 });
    // torso
    p.ell(X + 1 + l * .8, G - 21 + b, 9 + q.pulso, 9.5 - q.hombro * .5, R.skin); p.line(X + l, G - 26 + b, X + 5 + l, G - 26 + b, R.skin[2]); p.ell(X + 3 + l, G - 19 + b, 1, 1, R.dsk[1], { flat: 1 });
    // taparrabo de tigre
    p.poly([[X - 9 + l * .6, G - 16 + b], [X + 10 + l * .6, G - 16 + b], [X + 10 + l * .4, G - 9 + b], [X + 4 + l * .4, G - 8 + b], [X + 1, G - 11 + b], [X - 3, G - 8 + b], [X - 9 + l * .4, G - 9 + b]], R.tig);
    for (let i = 0; i < 5; i++) p.poly([[X - 7 + i * 4 + l * .5, G - 16 + b], [X - 5 + i * 4 + l * .5, G - 16 + b], [X - 6 + i * 4 + l * .5, G - 12 + b]], R.blk[2], { flat: 1 });
    p.rr(X - 9 + l * .6, G - 17 + b, 19, 2, 1, R.gold);
    // Banda de tambor con lazada al viento.
    const cx = X+l, y = G-26+b+q.hombro;
    p.line(cx-6-q.pulso, y+1, cx+4, y+8, R.hair[0],4);
    p.line(cx-6-q.pulso, y, cx+4, y+7, R.drum[3],3);
    p.line(cx-6-q.pulso, y-1, cx+4, y+6, LUZ);
    p.poly([[cx-6,G-16+b],[cx-15,G-13+b+q.vuelo],[cx-12,G-9+b+q.vuelo],[cx-6,G-13+b]],R.drum);
    faja(p,cx,G-17+b,9,R.hair);
    detalle(p,cx-10,G-14+b,'ogggGGGGGGGggggggo','nnGgknGggggggkngo.','ogngkkgggnnggkGgg.',
      'ogggkggggkgggkgggo','nnogggkkgnnggggno.','..nnnoogggggnno...','......nnnnn.......');
    detalle(p,cx-11,y,'...nnn..','..ngGgn.','.nggngo.','ngGgrroo','oggrrrLo','.orroogg','..doooo.');
    // cabeza
    const hx = X + 2 + l, hy = G - 38 + b + q.nuca;
    // cuernos
    p.cap(hx - 6, hy - 6, hx - 11, hy - 14, 2.2, R.horn, { r1: 1 }); p.cap(hx - 11, hy - 14, hx - 8, hy - 18, 1, R.horn[4], { flat: 1 });
    p.cap(hx + 6, hy - 6, hx + 10, hy - 14, 2.2, R.horn, { r1: 1 }); p.cap(hx + 10, hy - 14, hx + 8, hy - 18, 1, R.horn[4], { flat: 1 });
    p.ell(hx, hy + 1, 11.0, 9.7, [59, 27, 63], { flat: 1 });
    p.ell(hx, hy, 11.0, 9.7, R.skin);
    mechon(p, hx, hy, R.skin);
    // pelo de nube eléctrica
    for (let i=0; i<4; i++) {
      const x = hx - 8 + i*4, y = hy - 7 - (i%2)*2;
      p.ell(x,y,3.9,3.7,R.hair);
      p.cap(x,y,x+3+q.vuelo,y-5,2.4,R.hair,{r1:.65});
      p.line(x-2,y-1,x-1,y-2,[133,211,255]);
    }
    p.ell(hx-9,hy-3,3,3.2,R.hair);
    // orejitas en aleta
    p.poly([[hx - 10, hy], [hx - 15, hy - 3], [hx - 13, hy + 3]], R.dsk);
    detalle(p,hx-15,hy-16,'...g..........c.....a.','..Ggg.......ccua..caa.','..Ghgo...ccaauaacccaau',
      '..oggo.ccaaaaaauuaauuu','...oggaauuuuaaauuuauuu','...giguuuvaauuuuaaauin','...innivvuaaauuuuuaann',
      '..uuiivvuuuuvvvuuuinn.','.uaaaauuuiiaaauuiinn..','.cCCaauuuiiccauinnn...',
      '.acauuiivvvaaunnn.....','..uuiinaaauuin........','..iuucaauuin..........','..nuuuiinn............',
      '...ninuuin............','..caiin...............');
    detalle(p,hx-13,hy+1,'cCa.....','acCca...','uacccca.','uuauuaa.','..uauua.', '..oggo..', '..g.go..','..ooo...');
    detalle(p,hx-5,hy-3,'ccaaaacccccccaaaa','ccaaaCcccccCcaauu','aaacccccccccccaaa',
      'aaacccccccccccaaa','aauacccccccccaaaa','uaacccccccccaaauu','.uuaaaaaccaauuuu.');
    mirada(p, q, hx, hy - 2, 7, [173,87,29]);
    if (!q.face) { p.line(hx - 1, hy - 5, hx + 3, hy - 4, R.hair[0]); p.line(hx + 5, hy - 4, hx + 9, hy - 5, R.hair[0]); }
    blush(p, hx - 2, hy + 3); blush(p, hx + 8, hy + 3);
    if (q.face === 1) p.line(hx + 3, hy + 5, hx + 6, hy + 5, [70, 30, 50]);
    else { p.rr(hx + 2, hy + 3, 6, 3, 1, [120, 40, 60], { flat: 1 }); p.line(hx + 3, hy + 3, hx + 6, hy + 3, R.wht[4]); p.set(hx + 3, hy + 4, R.wht[3]); } // boca abierta con colmillo
    if (q.face!==1) detalle(p,hx+1,hy+3,'dwwwwwwd','dwdddrwd','ddrpppdd','.ddrrdd.');
    detalle(p,hx-8,hy+3,'cCCc','aacc','..aa');
    // brazo de adelante con baqueta (bachi)
    const sx = X + 3 + l, sy = G - 25 + b + q.hombro, A = armOf(q, sx, sy, 8, .9); const [ux, uy] = dirp(A.ba, 1);
    p.line(A.hx - ux * 2, A.hy - uy * 2, A.hx + ux * 13, A.hy + uy * 13, R.wood[3], 2); p.ell(A.hx + ux * 14, A.hy + uy * 14, 2.2, 2.2, R.wood);
    p.cap(A.hx+ux*11,A.hy+uy*11,A.hx+ux*12,A.hy+uy*12,1.35,R.drum);
    p.set(A.hx+ux*14-1,A.hy+uy*14-1,LUZ);
    manga(p, sx, sy, A, 3, R.skin); p.ell(A.hx, A.hy, 2.6, 2.4, R.skin); p.rr(A.hx - 3, A.hy - 4, 4, 2, 0, R.gold[3], { flat: 1 });
    if (casting(q) || q.an === 'strike') {
      const x = Math.min(64,A.hx + ux * 15), y = A.hy + uy * 15;
      const r = 3 + 2*faseDe(q);
      p.poly([[x,y-2],[x+4,y+3],[x+2,y+4],[x+5,y+5+r],[x-1,y+4],[x+1,y+3]],R.bolt);
      p.line(x,y,x+2,y+3,WH);
      p.line(x+1,y+4,x+4,y+4+r,WH);
      if (faseDe(q)) spark(p,x+2,y-1,WH);
    } };

  // ------------------------------------------------------------------ RYŪJIN: dios dragón del mar, verde con astas, barriga en placas, cola y perla del mar
  C.ryu = (p, q) => { const R = { grn: ramp('#36b780'), dgr: ramp('#196f76'), bel: ramp('#f2e0a0'), horn: ramp('#f0a83a'), gold: ramp('#f2c43a'), fin: ramp('#f08a3a'), pearl: ramp('#bfe8ff'), wht: ramp('#f8f6f0') };
    q = poseFight(q, 'ryu');
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, sw = q.sway || 0;
    // cola con púas
    let x = X - 6 + l * .3, y = G - 10 + b; for (let i = 0; i < 6; i++) { const nx = X - 10 - i * 2.6, ny = G - 8 - i * 1.6 + Math.sin(sw + i * .7) * 1.4 - (i > 3 ? (i - 3) * 2 : 0); p.cap(x, y, nx, ny, 3.4 - i * .45, R.grn); if (i % 2) p.poly([[nx - 1, ny - 2], [nx + 1.5, ny - 2.5], [nx, ny - 5]], R.horn); x = nx; y = ny; }
    detalle(p,x-5,y-10,'c........','cc..c....','aca.cc...','uac.ac...','uaccccua.','.uacccau.',
      '..uccaua.','...uuua..','...gggg..','...ogggo.','....gggo.');
    // Los dos apoyos quedan detrás del vientre y de la ropa.
    pierna(p, q, false, R.grn, R.dgr, 3.2);
    pierna(p, q, true, R.grn, R.dgr, 3.2);
    // brazo de atrás
    p.cap(X - 3 + l, G - 25 + b, X - 8 + l, G - 17 + b, 2.6, R.grn); p.ell(X - 8 + l, G - 16 + b, 2.4, 2.2, R.grn);
    // cuerpo
    p.ell(X + 1 + l * .8, G - 20 + b, 9 + q.pulso, 10.5 - q.hombro * .5, R.grn);
    p.rr(X - 1 + l * .9, G - 29 + b, 8, 18, 4, R.bel); for (let j = 0; j < 4; j++) p.line(X + l * .9, G - 26 + j * 4 + b, X + 6 + l * .9, G - 26 + j * 4 + b, R.bel[1]);
    // púas de la espalda
    for (let i = 0; i < 3; i++) p.poly([[X - 8 + l, G - 28 + i * 5 + b], [X - 8 + l, G - 24 + i * 5 + b], [X - 12 + l, G - 27 + i * 5 + b]], R.horn);
    // Hombrera de escamas lacadas y tahalí de seda azul.
    const mar = ramp('#235288'), x0 = X+l, y0 = G-25+b+q.hombro;
    for (let j=2; j>=0; j--) {
      const x = x0 - 8 - q.pulso - j, y = y0 + j*3;
      p.poly([[x,y-2],[x+9,y-2],[x+8,y+3],[x+3,y+5],[x,y+3]],mar);
      p.line(x+1,y+2,x+4,y+4,ORO);
      p.line(x+4,y+4,x+7,y+3,mar[4]);
    }
    faja(p,x0,G-16+b,8,mar);
    p.line(x0+1,y0+2,x0-3,y0+6,R.bel[4]);
    p.line(x0+2,y0+3,x0-2,y0+7,R.dgr[0]);
    // cabeza
    const hx = X + 2 + l, hy = G - 38 + b + q.nuca;
    // astas de ciervo
    const antler = (ax, dir) => { p.cap(ax, hy - 6, ax + dir * 3, hy - 16, 1.5, R.horn, { r1: 1 }); p.cap(ax + dir * 1.5, hy - 11, ax + dir * 7, hy - 14, 1.1, R.horn, { r1: .8 }); p.cap(ax + dir * 2.5, hy - 14, ax - dir * 1, hy - 19, 1, R.horn, { r1: .7 }); };
    antler(hx - 5, -1); antler(hx + 5, 1);
    p.poly([[hx - 1.5, hy - 8], [hx + 1.5, hy - 8], [hx, hy - 14]], R.gold); // cuerno del centro
    // aletas de oreja
    p.poly([[hx - 9, hy - 2], [hx - 16, hy - 6], [hx - 14, hy - 1], [hx - 16, hy + 3], [hx - 9, hy + 2]], R.fin);
    p.ell(hx, hy + 1, 11.0, 9.7, [59, 27, 63], { flat: 1 });
    p.ell(hx, hy, 11.0, 9.7, R.grn);
    // Crin de espuma hacia atrás y barba de seda que sigue al mentón.
    for (let k = 0; k < 4; k++) {
      const x = hx - 4 - k*2, y = hy - 8 + k*3;
      p.poly([[x+3,y],[x-7,y-6+q.vuelo],[x-3,y+2],[x-5,y+3],[x+2,y+4]],R.dgr);
      p.line(x-4,y-3+q.vuelo*.5,x,y, R.pearl[3]);
    }
    p.line(hx-5,hy+2,hx-13,hy+6+q.vuelo,ORO);
    p.line(hx-13,hy+6+q.vuelo,hx-16,hy+3+q.vuelo,LUZ);
    p.set(hx-13,hy+5+q.vuelo,LUZ);
    p.cap(hx+2,hy-7,hx+6,hy-5,.8,R.bel);
    p.line(hx-4,hy-6,hx,hy-5,R.dgr[1]);
    detalle(p,hx-19,hy-10,'...Cca.....a....c..','...CCca..cca...ca..','....Cccaccau..cau..',
      '...uaCCccauuaccau..','...uuaucauuauuui...','.CCcaauuuauuuii....','..CCcaauaauiibb....','...uCCaaaauibjj....',
      '...uuauuuibjjjj....','cccaauuibbjjjmm....','.cCCauauibjjmmM....','..uucauuibjmMM.....',
      '...uuauibbjmm......','.....uuiibjj.......','....cauiibb........','...uuuiib..........');
    detalle(p,hx-5,hy-8,'..mmMMmgGgmMMm.','..mmmMmogomMmmm','..jjmmmmoommmmm','..jbjjjjmmmjjjb.',
      '.jjjmmmjjjjmmmjj','jmMmmmmmmmmmmmmj','mmMmmmmmmmmmmmmj','mmmMmmmmmmmmmmjj',
      '.jmmMmmmmmmmjjjj','.jjjmmmmmjjjbbj.', '..bbbbbbbbbb...');
    detalle(p,hx-8,hy+1,'...HHhh..','..hhhGGh.','.Ghhggo..','hGgggo...','gggo.....','oo.......');
    // hocico
    p.ell(hx + 8, hy + 3, 6, 4.4, R.grn); p.set(hx + 11, hy + 1, R.dgr[0]); p.set(hx + 13, hy + 2, R.dgr[0]);
    // bigotes largos de dragón
    p.line(hx + 12, hy + 4, hx + 16, hy + 2 + Math.sin(sw) * 1, R.gold[4]); p.line(hx + 16, hy + 2 + Math.sin(sw), hx + 18, hy + 5, R.gold[3]);
    mirada(p, q, hx-1, hy - 3, 7, [184,112,22]);
    blush(p, hx - 3, hy + 2);
    if (q.face === 1) p.line(hx + 7, hy + 6, hx + 11, hy + 6, [40, 60, 40]); else { p.line(hx + 6, hy + 6, hx + 12, hy + 5, [40, 80, 50]); if (q.face === 2) p.rr(hx + 8, hy + 6, 3, 2, 1, [200, 70, 90], { flat: 1 }); }
    detalle(p,hx+4,hy+1,'...Mmmjmjm.','..mmmmjmmjj','.jmmmmmmjjj','hHHhhhhhhh.','GGhhhhhggg.');
    p.line(hx+5,hy+5,hx+11,hy+5,tinta.b);
    detalle(p,hx-5,hy+6,'...hhGGGggGG','..hGGhhGghhh','.hhGhhGghhhg','GggGhgGoogg.','..hGggg..g..','..Ggo.......');
    if (q.face===2) detalle(p,hx+7,hy+5,'dddd','.rr.');
    // brazo de adelante con la perla del mar
    const sx = X + 3 + l, sy = G - 25 + b + q.hombro, A = armOf(q, sx, sy, 8, .6); const [ux, uy] = dirp(A.a - .8, 1);
    const elevar = q.an === 'fidget' ? [0,0,2,5,6,4,1,0][q.i] : 0;
    const px = A.hx + ux * 2 + (casting(q) ? 8 : 5), py = A.hy + uy * 2 - 3 + q.pulso - elevar;
    if (elevar>2) detalle(p,px-2,py+6,'..c..','.aca.','ac.ca','a...a');
    if (casting(q)) p.line(px-7, py+3, px-4, py+2, R.pearl[4]);
    manga(p, sx, sy, A, 2.8, R.grn);
    if (casting(q) || Math.sin(sw) > .95) p.ell(px, py, 5, 5, R.pearl[4], { flat: 1 });
    if (q.an === 'strike' || casting(q)) {
      // Marea en dos planos. El aro de agua pasa por detrás de la esfera.
      const giro = -.9 + faseDe(q)*.57;
      for (let k=0; k<28; k++) {
        const a = k*.24, x = 9*Math.cos(a), y = 4*Math.sin(a);
        p.set(px+x*Math.cos(giro)-y*Math.sin(giro),py+x*Math.sin(giro)+y*Math.cos(giro),k<14 ? tinta.C : tinta.a);
      }
      spark(p, px + 7, py - 4, R.pearl[4]);
    }
    p.ell(px,py,5.4,5.4,mar);
    detalle(p,px-5,py-5,'...accca..','..cCwwwCca','.cCwwCCcaa',
      'aCwwCCCcau','aCwCCCcaau','acCCccauuu','uaccauuucu','.uaauuucuu','..uuaauuu.','...uuuu...');
    p.line(px+1,py+2,px+2,py+1,[87,154,218]); p.set(px - 1, py - 1, [255, 255, 255]); p.set(px - 2, py - 1, [255, 255, 255]);
    p.ell(A.hx, A.hy, 2.5, 2.3, R.grn); p.set(A.hx + 2, A.hy - 2, R.wht[3]); };

  // ------------------------------------------------------------------ KODAMA: espíritu del bosque, blanco y redondo, brote en la cabeza, bufanda verde, rama con cascabel
  C.kodama = (p, q) => { const R = { wht: ramp('#f4f1e2'), sh: ramp('#d6d2bc'), grn: ramp('#5c9a4a'), leaf: ramp('#7cc45a'), wood: ramp('#8a6034'), gold: ramp('#f2c43a'), red: ramp('#d63a3a'), dark: [58, 52, 64] };
    q = poseFight(q, 'kodama');
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, sw = q.sway || 0;
    // Los dos apoyos quedan detrás del vientre y de la ropa.
    pierna(p, q, false, R.wht, R.sh, 2.9);
    pierna(p, q, true, R.wht, R.sh, 2.9);
    // brazo de atrás (muñón)
    p.cap(X - 4 + l, G - 24 + b, X - 11 + l, G - 19 + b + Math.sin(sw), 2.6, R.wht);
    // cuerpo
    p.rr(X - 7 + l*.8 - q.pulso, G - 28 + b, 15 + q.pulso*2, 18, 6, R.wht);
    // bufanda
    // Capa de hojas de sakaki, cerrada con una baya de serbal.
    const cx0 = X+l, y0 = G-27+b+q.hombro, xt = cx0-22-q.vuelo;
    p.poly([[cx0-4,y0-2],[xt+4,y0+5+q.vuelo],[xt,y0+5+q.vuelo],[xt+5,y0+11+q.vuelo],
      [cx0-3,y0+6]], R.grn);
    p.line(cx0-6,y0+2,xt+3,y0+6+q.vuelo,R.leaf[4]);
    const jade = ramp('#298568');
    for (let k=0; k<3; k++) {
      const x = cx0 - 8 + k*5 + (k-1)*q.pulso;
      const y = y0+8+(1-k%2)*2;
      p.poly([[x-2,y0],[x+5,y0-3],[x+7,y-3],[x+3,y],[x-1,y-4]], k%2 ? jade : R.grn);
      p.line(x+2,y0+2,x+3,y-2,R.leaf[4]);
    }
    p.rr(cx0-6,y0-2,14,5,2,R.grn);
    p.ell(cx0-2,y0+4,2.3,2.3,R.gold);
    p.ell(cx0-2,y0+4,1.7,1.7,R.red);
    p.set(cx0-3, y0+3, LUZ);
    detalle(p,xt+1,y0+5+q.vuelo,'...MMmmjjj.....','..MHHMmmjjjjjj.','..jmHMmmMmmjjj',
      '...jmMMMmmMmmm','...bbjjjjjjjjj','..jjMmmMmmjjjb','...jjmmMmmmjb.','......jjjjjb..');
    detalle(p,cx0-10,y0+3,'jjMMHHMmmjjb','jmMHMMmmjjjj','jjjMMmjjjmjj',
      'bjmMmmjMMmmj','.bjmmjmMmjjb','..bjjjmMjjb.','..bbjjmjbb..','...bjbb.....');
    // cabeza ovalada, algo ladeada
    const hx = X + 2 + l, hy = G - 39 + b + q.nuca;
    p.ell(hx, hy + 1, 11.5, 10.2, [59, 27, 63], { flat: 1 });
    p.ell(hx, hy, 12.5, 11, R.wht);
    mechon(p, hx, hy, R.wht);
    // brote (dos hojas) que se mece
    const lx = hx + q.vuelo, ly = hy - 15 + q.pulso;
    p.cap(hx-1,hy-9,lx,ly,1.1,jade);
    for (const d of [-1,1]) {
      const x = lx + d*(d<0 ? 6 : 8), y = ly-3 + d*q.vuelo;
      p.poly([[lx,ly],[lx+d*2,ly-4],[x-d*2,y-1],[x+d,y],[x-d,y+3],[lx+d*3,ly+1]],R.leaf);
      p.line(lx,ly,x-d,y+1,jade[2]);
      p.line(lx+d,ly-2,x-d*2,y,R.leaf[4]);
    }
    p.line(hx - 6, hy - 5, hx - 4, hy - 6, [141, 185, 102]);
    p.line(hx - 4, hy - 6, hx - 3, hy - 4, [94, 145, 75]);
    detalle(p,hx-14,hy-7,'...jMMm..','..mHMMjMm','..mMMjjmj','.jjjjMMj.','jMMjmj...','MHHMmj...',
      'jmMjj....','jjjj.....','.bb......');
    detalle(p,hx-9,hy-4,'.......wwwwwwwwwww..','..wwwwwwwwwwwwwwfff.',
      '.wwwwwwwwwwwwwwwwfff','wwwwwwwwwwwwwwwwwfff','wwwwwwwwwwwwwwwwwfff',
      'wwwwwwwwwwwwwwwwwfff','fwwwwwwwwwwwwwwwwfff','ffwwwwwwwwwwwwwwwfff',
      'ffwwwwwwwwwwwwwwffft','fffwwwwwwwwwwwfffftt','tfffffwwwwwwfffffttt','tttffffffffffffttss.',
      '.sttttffffffttttss..','...ssstttttttsss....');
    detalle(p,hx-8,hy+9,'jmmjMHHHmjj','bgoggooggob','boogGggood.','.dogGhhgo..','...gGgog...','...oggo....');
    detalle(p,lx-10,ly-6,'.mmMMM...','jMHHHMMm.','jmmMHMMM.','.jjjmmMMj','..bjjjjjm','....bbjjj');
    if (q.an==='fidget' && q.i>1 && q.i<7) {
      if (q.i===2 || q.i===6) detalle(p,lx-1,ly-3,'pFp','ppp');
      else flor(p,lx,ly-3);
    }
    // cara simple: ojitos y boca pequeña (kodama clásico, más tierno)
    mirada(p, q, hx-1, hy - 1, 8, [89,137,94]);
    blush(p, hx - 2, hy + 3); blush(p, hx + 8, hy + 3);
    if (q.face === 2) p.rr(hx + 3, hy + 4, 3, 2, 1, [200, 80, 90], { flat: 1 }); else p.line(hx + 3, hy + 5, hx + 5, hy + 5, R.dark);
    if (!q.face) detalle(p,hx+2,hy+4,'n..n','.nn.');
    detalle(p,hx-6,hy+3,'ppp','FFF');
    // brazo de adelante con rama de sakaki y cascabel
    const sx = X + 3 + l, sy = G - 24 + b + q.hombro, A = armOf(q, sx, sy, 7, .9); const [ux, uy] = dirp(A.ba, 1);
    const tx = A.hx + ux * 15, ty = A.hy + uy * 15;
    p.line(A.hx - ux * 2, A.hy - uy * 2, tx, ty, R.wood[3], 1); p.line(A.hx - ux * 2 + 1, A.hy - uy * 2, tx + 1, ty, R.wood[2], 1);
    for (let i = 0; i < 3; i++) { const lx2 = A.hx + ux * (7 + i * 3.5), ly2 = A.hy + uy * (7 + i * 3.5); const side = i % 2 ? 1 : -1; p.ell(lx2 - uy * 2.6 * side, ly2 + ux * 2.6 * side, 2.4, 1.4, R.leaf); }
    p.ell(tx, ty, 2.6, 2.6, R.leaf);
    const cx = A.hx + ux * 9, cy = A.hy + uy * 9;
    const swing = q.an === 'strike' ? [1,-1,-3][faseDe(q)] : q.an === 'follow' ? [-1,2,1][faseDe(q)] : q.vuelo;
    p.line(cx, cy, cx + swing, cy + 4, R.red[3]);
    p.ell(cx + swing, cy + 5, 1.8, 1.8, R.gold); p.set(cx + swing, cy + 6, R.gold[0]);
    p.set(cx+swing-1,cy+4,LUZ);
    detalle(p,tx-4,ty-5,'...MMmm.','..MHHHMM','.mMMHMmm','mmjjmmjj','jjmMjjj.','.jjjj...');
    detalle(p,cx+swing-2,cy+3,'.gGo.','gGhhg','ogGgo','ogogo','.ooo.');
    if (q.an === 'strike') spark(p, tx, ty - 5, R.leaf[4]);
    manga(p, sx, sy, A, 2.6, R.wht); p.ell(A.hx, A.hy, 2.4, 2.2, R.wht);
    if (casting(q)) {
      if (faseDe(q) === 0) detalle(p,tx-1,ty-6,'ppp','pFp','.j.');
      else flor(p,tx+1,ty-6);
      if (faseDe(q) === 2) {
        detalle(p,tx+4,ty-11,'..mM','.mMH','jmM.','jj..');
        detalle(p,tx-6,ty-9,'HMm','mMj','.jj');
      }
    } };

  // ------------------------------------------------------------------ A y UN: leones guardianes (komainu) — A con boca abierta (verde jade), Un con boca cerrada y cuerno (gris piedra)
  const koma = (p, q, un) => { const R = un ? { body: ramp('#dfd9d2'), mane: ramp('#9294b3'), dk: ramp('#605d82'), red: ramp('#d63a3a'), gold: ramp('#f0c04a'), wht: ramp('#f8f6f0'), ball: ramp('#9a9690') }
      : { body: ramp('#8fd0ae'), mane: ramp('#35957b'), dk: ramp('#235968'), red: ramp('#d63a3a'), gold: ramp('#f0c04a'), wht: ramp('#f8f6f0'), ball: ramp('#b8c4be') };
    q = poseFight(q, un ? 'komaun' : 'komaa');
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, sw = q.sway || 0;
    // cola en remolinos
    const rizo = un ? -.9 : .75;
    for (let i=0; i<6; i++) {
      const a = i*.51 - 2.1;
      const tx = X - 13 - 8*Math.cos(a) + l*.3, ty = G - 22 - 10*Math.sin(a) + b + Math.sin(sw + i*rizo)*1.4;
      const r = i === 5 ? 4 : 3;
      p.ell(tx,ty,r,r,R.mane);
      p.line(tx-2,ty-1,tx,ty-2,R.mane[4]);
      if (i === 5) {
        p.line(tx+1,ty-1,tx+2,ty+1,R.dk[2]);
        p.line(tx+1,ty+2,tx-1,ty+2,R.dk[2]);
        p.set(tx,ty,LUZ);
      }
    }
    // Los dos apoyos quedan detrás del vientre y de la ropa.
    pierna(p, q, false, R.body, R.body, 3.6);
    pierna(p, q, true, R.body, R.body, 3.6);
    // brazo de atrás con la bola sagrada (A) / escudo de piedra (Un)
    p.cap(X - 4 + l, G - 25 + b, X - 10 + l, G - 17 + b, 3.2, R.body);
    if (!un) { p.ell(X - 14 + l, G - 15 + b, 5, 5, R.ball); for (let a = 0; a < 6.2; a += .9) p.set(X - 14 + l + Math.cos(a) * 3, G - 15 + b + Math.sin(a) * 3, R.ball[1]); }
    else { p.rr(X - 17 + l, G - 24 + b, 9, 13, 3, R.ball); p.ell(X - 14 + l, G - 17.5 + b, 2.4, 2.4, R.gold); p.rr(X - 17 + l, G - 24 + b, 9, 2, 1, R.ball[4], { flat: 1 }); }
    p.ell(X - 10 + l, G - 16 + b, 2.8, 2.6, R.body);
    // cuerpo robusto
    p.ell(X + 1 + l * .8, G - 20 + b, 10 + q.pulso, 10.5 - q.hombro * .5, R.body); p.ell(X + 3 + l * .9, G - 18 + b, 4.5, 6, R.body[4], { flat: 1 });
    // A protege la puerta solar y Un la lunar. Corazas de laca a juego.
    const brida = un ? ramp('#724a9f') : ramp('#cf3745');
    const cx = X+l, cy = G-24+b+q.hombro;
    p.poly([[cx-9-q.pulso,cy-2],[cx+8+q.pulso,cy-1],[cx+9,cy+9],[cx+2,cy+13],[cx-8,cy+10]], R.dk);
    for (let j=0; j<3; j++) {
      const y = cy+j*3, w = cx - 8 - q.pulso + j;
      p.rr(w,y,cx+6-w,3,1,brida);
      p.line(w+1,y+2,cx+6,y+2,brida[0]);
      p.line(w+2,y,w+4,y,brida[4]);
      p.set(w+1,y+1,ORO);
    }
    p.line(cx-7,cy+9,cx+2,cy+12,ORO);
    p.line(cx+2,cy+12,cx+7,cy+9,LUZ);
    if (un) {
      p.line(cx-16,G-21+b,cx-16,G-14+b,ORO);
      p.line(cx-16,G-14+b,cx-13,G-12+b,LUZ);
    } else {
      p.line(cx-17,G-17+b,cx-14,G-19+b,LUZ);
      p.line(cx-17,G-13+b,cx-14,G-11+b,ORO);
    }
    if (un) detalle(p,cx-20,G-25+b,'...nnnnnnn..','..ngGGGGGgn.','.ngGGvVVvggn','ngGviiiiiigg',
      'ngviivVviivg','ngviGggiiiig','ngvGggiiiivg','ngvGGgiiigvg','ngviGggggivg','ngviigggiivg',
      '.ngviiiiivgn','..ngvvvvvgn.','...ngggggn..','....nngnn...');
    else detalle(p,cx-19,G-22+b,'...ddddd...','..rggGGgr..','.rgGhhhGgr.','rgGhhgGGggr',
      'rghhgooooGr','rghggorrgor','rgGggorrgor','rgggggooogr','.rogggGgor.','..rooooor..','...ddddd...');
    // cabeza con melena rizada
    const hx = X + 2 + l, hy = G - 37 + b + q.nuca;
    for (let i = 0; i < 12; i++) { const an = Math.PI * .35 + i * .43; const mx = hx - 1 + Math.cos(an) * (11 + .7*Math.sin(sw+i)), my = hy + Math.sin(an) * 10.5; p.ell(mx, my, 3.6, 3.4, R.mane); p.set(mx - 1, my - 1, R.mane[4]); p.set(mx + 1, my + 1, R.mane[1]); }
    p.ell(hx + 1, hy, 10, 9.5, R.body);
    for (let j=0; j<3; j++) {
      const x = hx-8-j, y = hy-5+j*5;
      p.ell(x,y,3.6,3.6,R.mane);
      p.line(x-2,y,x-1,y-2,R.mane[4]);
      p.line(x-1,y-2,x+1,y-2,R.mane[4]);
      p.line(x+1,y-1,x,y,R.dk[1]);
    }
    // Espirales talladas en la crin de los dos guardianes.
    for (let i=0; i<5; i++) {
      const dx = [-14,-18,-18,-14,-8][i], dy = [-11,-7,0,5,-15][i];
      if (un) detalle(p,hx+dx,hy+dy,'..iVVvi..','.vVwwVvi.','iVwVvvVvi','vVviiivVi',
        'vVvVviiVi','vVviVvvvi','.ivviiiv.','..iiiinn.');
      else detalle(p,hx+dx,hy+dy,'..jmMMj..','.mHHHMmj.','jMHmmMMmj','mMmjjjmMj',
        'mMmMmjjMj','mMmjMmmmj','.jmmjjjm.','..jjjjbb.');
    }
    if (un) detalle(p,hx-6,hy-5,'..fttttttffffftt','..ffwwwffffwwfft','.fffwwwwwwwwwfff','ffwwwwwwwwwwwfff',
      'ffwwwwwwwwwwwwff','ffwwwwwwwwwwwfff','fffwwwwwwwwwwwff','.fffwwwwwwwwfff.','..fffffwwwwwfft.','...ttffffffttt..');
    else detalle(p,hx-6,hy-5,'..bjjjjjjMMMMMmm','..mMMHHMMMMHHMMm','.mMMHHHHHHHMMMMm','mMMHHHHHHHHHHMMm',
      'mMMHHHHHHHHHHMMm','mmMMHHHHHHHHMMmm','mmmMMHHHHHHMMMmm','.mmMMHHHHHHMMMmm','..mmmMMMMMMMMmm.','...jjmmmmmmmjj..');
    // Media luna de Un y sol de A.
    p.ell(hx + 3, hy - 7, 2, 2, R.gold);
    if (un) p.ell(hx + 4, hy - 8, 1.5, 1.5, R.body);
    // orejas
    p.poly([[hx - 7, hy - 6], [hx - 11 + q.vuelo, hy - 14], [hx - 2, hy - 8]], R.body); p.poly([[hx + 4, hy - 8], [hx + 10 - q.vuelo, hy - 14], [hx + 9, hy - 5]], R.body);
    if (un) { p.poly([[hx - 1, hy - 8], [hx + 2, hy - 8], [hx + .5, hy - 16]], R.gold); p.line(hx + .5, hy - 15, hx + .5, hy - 9, R.gold[4]); } // cuerno de Un
    if (un) detalle(p,hx-2,hy-19,'...G..','..hG..','..hGg.','..hGo.','.hGGg.','.hGGo.',
      '.GGgo.','hGGggo','GGgggo','gooog.');
    else detalle(p,hx,hy-12,'..gGg..','.gGGGg.','gGhhGGg','gGgogGg','gGgogGg','.gGGGg.','..ogo..');
    // cejas rizadas
    p.cap(hx - 2, hy - 6, hx + 3, hy - 5, 1.1, R.mane); p.cap(hx + 5, hy - 5, hx + 9, hy - 6, 1.1, R.mane);
    mirada(p, q, hx-1, hy - 3, 8, un ? [120,86,191] : [174,84,48]);
    blush(p, hx - 3, hy + 2); blush(p, hx + 9, hy + 2);
    // hocico y nariz
    p.ell(hx + 4, hy + 2, 4.5, 3, R.body[4], { flat: 1 }); p.rr(hx + 3, hy, 3, 2, 1, R.dk[0], { flat: 1 });
    if (!un && q.face !== 1) { // A: boca muy abierta con colmillos y lengua
      p.rr(hx, hy + 4, 9, 5, 2, [130, 40, 60], { flat: 1 }); p.rr(hx + 2, hy + 6, 5, 3, 1, [236, 110, 120], { flat: 1 }); p.set(hx + 1, hy + 4, R.wht[4]); p.set(hx + 7, hy + 4, R.wht[4]); p.set(hx + 1, hy + 5, R.wht[3]); p.set(hx + 7, hy + 5, R.wht[3]);
    } else { p.line(hx + 1, hy + 5, hx + 7, hy + 5, R.dk[0]); p.set(hx + 4, hy + 4, R.dk[0]); if (un) p.set(hx + 2, hy + 6, R.wht[4]); }
    detalle(p,hx+2,hy+1,'ikkki','.nnn.','..n..');
    if (!un && q.face!==1) detalle(p,hx-1,hy+4,'nwwddddwwn','ndwrrrrwdn','.ddrpppdd.','..drpppd..');
    if (un) detalle(p,hx,hy+4,'....n....','.n.n.n.n.','..n...n..','..w...w..');
    // collar rojo con campana / moneda de oro
    p.rr(hx - 6, hy + 8, 14, 3, 1, brida); if (un) { p.ell(hx + 2, hy + 12, 2.6, 2.6, R.gold); p.line(hx + 1, hy + 12, hx + 3, hy + 12, R.gold[0]); } else { p.ell(hx + 2, hy + 12, 2.4, 2.4, R.red); p.set(hx + 1, hy + 11, R.red[4]); }
    if (q.an==='fidget' && q.i>1 && q.i<6) {
      if (un) spark(p,hx+q.i-2,hy+10,WH);
      else detalle(p,hx+14,hy+4-q.i,'..hG.','.gG..','.....','gGGGh','.....','.gG..','..hG.');
    }
    // brazo de adelante: zarpa de piedra
    const sx = X + 4 + l, sy = G - 25 + b + q.hombro, A = armOf(q, sx, sy, 8.5, .8);
    manga(p, sx, sy, A, 3.4, R.body); p.ell(A.hx + 1, A.hy, 3.6, 3.4, R.body);
    for (let k = -1; k <= 1; k++) p.set(A.hx + 3, A.hy + k * 1.5, R.dk[1]);
    p.cap(A.hx - 3, A.hy - 4, A.hx - 1, A.hy - 4, 1.2, R.mane); // mechón en la muñeca
    detalle(p,A.hx+1,A.hy-3,'...s..','..tw..','sss...','..tww.','ss....','..tw..','...s..');
    detalle(p,A.hx-5,A.hy-4,'ngggn','gGhhg','ogogo','.ooo.');
    if (un) detalle(p,A.hx-6,A.hy+1,'iiv..','vVvii','iviii','.iin.');
    else detalle(p,A.hx-6,A.hy+1,'jjm..','mMmjj','jmjjj','.jjb.');
    if (q.an === 'strike' || casting(q)) {
      const x = A.hx+5+faseDe(q), y = A.hy;
      if (un) {
        // Escudo de media luna con borde de amatista.
        for (let d=-1;d<=1;d+=2) {
          p.poly([[x-2,y+10*d],[x+4,y+6*d],[x+6,y],[x+3,y],[x+2,y+5*d]],R.mane);
          p.line(x+2,y+5*d,x+4,y,tinta.V,2);
          p.line(x+5,y,x+3,y+6*d,WH);
        }
        detalle(p,x+2,y-2,'..C..','.CwC.','vVCVv','.vVv.','..i..');
      } else {
        // Tres filos de jade que convergen junto a la pata.
        for (let k=-1;k<=1;k++) {
          p.line(x-2,y+2*k,x+4,y+3*k-1,tinta.m,2);
          p.line(x,y+2*k,x+4,y+3*k-2,tinta.H);
          p.line(x+4,y+3*k-2,x+7,y+4*k-4,WH);
        }
      }
    }
    if (casting(q)) orb(p,A.hx+5,A.hy-7,un ? ramp('#c8b8ff') : ramp('#a8ffd0'),1.5);
  };
  C.komaa = (p, q) => koma(p, q, false);
  C.komaun = (p, q) => koma(p, q, true);

  // ------------------------------------------------------------------ HŌŌ: fénix rojo con cresta de fuego, alas doradas, plumas de cola y la Pluma del Sol
  C.fenix = (p, q) => { const R = { red: ramp('#e8483a'), dred: ramp('#b02a2e'), org: ramp('#f6922e'), yel: ramp('#ffd04a'), bel: ramp('#ffd27a'), beak: ramp('#f2b030'), leg: ramp('#f08a2a'), wht: ramp('#fff8e8'), fire: ramp('#ffe27a') };
    q = poseFight(q, 'fenix');
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, sw = q.sway || 0, fl = Math.sin(sw) * 3.5;
    // plumas de la cola (abanico)
    for (let k = 0; k < 5; k++) { const an = Math.PI * .72 + k * .2 + Math.sin(sw + k*.7) * .12; const ln = 18 + (k % 2) * 4; const ex = X - 5 + l * .3 + Math.cos(an) * ln, ey = Math.min(G - 7, G - 15 + b + Math.sin(an) * ln * .6 - k * 2.5);
      p.cap(X - 5 + l * .3, G - 12 + b, ex, ey, 1.4, k % 2 ? R.org : R.red, { r1: 2.6 }); detalle(p,ex-4,ey-3,'..rggo..','.oGhhGgo','oGGrrrGo','GGrCCCgo','oGgrrrGo','.ogGGgo.','..ooo...'); }
    // ala de atrás
    const op = q.an === 'strike' || casting(q) ? [1,3,5][faseDe(q)] :
      q.an === 'follow' ? 5 - faseDe(q) : q.an==='fidget' ? [0,1,2,4,5,4,1,0][q.i] : 0;
    const al = X - 3 + l, altura = G - 25 + b + q.hombro;
    for (let k = 4; k >= 0; k--) {
      const x = X - 25 + l - op + k, y = G - 47 + b - fl - op + k*6;
      p.poly([[al,altura-2],[x,y],[x+3,y+6],[al-4,altura+5]], k%2 ? R.org : R.yel);
      p.line(x+2,y+3,al-2,altura+3,R.dred[2]);
      p.line(x+2,y+2,x+6,y+4,LUZ);
    }
    // pierna de atrás
    const ya = G - apoyo(q, false);
    p.line(X - 2 + l * .3, G - 12 + b, X - paso(q) + 1, ya - 3, R.leg[3], 2); p.line(X - paso(q) - 2, ya - 1, X - paso(q) + 4, ya - 1, R.leg[2], 1); p.line(X - paso(q) + 1, ya - 3, X - paso(q) - 2, ya - 1, R.leg[2]); p.line(X - paso(q) + 1, ya - 3, X - paso(q) + 4, ya - 1, R.leg[2]);
    // cuerpo
    p.ell(X + 1 + l * .8, G - 20 + b, 8.5 + q.pulso, 10 - q.hombro * .5, R.red); p.ell(X + 3 + l * .9, G - 18 + b, 4.5, 7, R.bel);
    for (let j = 0; j < 3; j++) p.line(X + 1 + l * .9, G - 22 + j * 3 + b, X + 5 + l * .9, G - 21 + j * 3 + b, R.bel[2]);
    // pierna de adelante con garras
    const yd = G - apoyo(q, true);
    p.line(X + 3 + l * .3, G - 12 + b, X + paso(q), yd - 3, R.leg[3], 2); p.line(X + paso(q), yd - 3, X + paso(q) + 4, yd - 1, R.leg[2]); p.line(X + paso(q), yd - 3, X + paso(q) - 3, yd - 1, R.leg[2]); p.line(X + paso(q), yd - 3, X + paso(q) + 1, yd - 1, R.leg[2]);
    // Gola de fuego en tres alturas.
    const cx = X+l, cy = G-26+b+q.hombro;
    for (let j=-2; j<=2; j++) {
      const x = cx+j*3+1, y = cy+10-Math.abs(j)*2;
      p.poly([[x-3,cy-2],[x+3,cy-2],[x+2,y-2],[x,y]],j%2 ? R.org:R.yel);
      p.line(x-1,cy+1,x,y-2,LUZ);
    }
    detalle(p,cx-9,cy-3,'...GhhhhhhhGGGGg.','..GggggGGGGgggggo','..gRRrgGhhGgrRrro',
      '..rddroGccGodrrd.','..drdrgoCCgodrd..','.rdrdrroggoord...','.gogooggrrood....');
    detalle(p,X+paso(q)-4,yd-5,'...gGo...','..oggo...','.oggggo..','gogogogo.','w..w..w..');
    detalle(p,X-paso(q)-3,ya-4,'..ggg...','.oggggo.','ogogogo.','w..w..w.');
    // cabeza
    const hx = X + 2 + l, hy = G - 38 + b + q.nuca;
    // cresta de fuego (se mece)
    for (let k = 0; k < 6; k++) { const an = -2.5 + k * .28 + Math.sin(sw + k * .6) * .15; const ln = 9 + (k % 3) * 3; p.cap(hx - 1, hy - 5, hx - 1 + Math.cos(an) * ln, hy - 5 + Math.sin(an) * ln, 1.8, k % 2 ? R.yel : R.org, { r1: .7 }); }
    p.ell(hx, hy + 1, 10.5, 9.5, [59, 27, 63], { flat: 1 });
    p.ell(hx, hy, 10.5, 9.5, R.red);
    mechon(p, hx, hy, R.red);
    // plumas de mejilla
    p.poly([[hx - 8, hy], [hx - 14, hy + 2], [hx - 8, hy + 5]], R.org); p.poly([[hx - 8, hy - 4], [hx - 13, hy - 4], [hx - 8, hy]], R.yel);
    p.ell(hx+4, hy-2, 6, 4, R.org);
    p.line(hx-5,hy-6,hx+1,hy-4,R.yel[4]);
    p.line(hx+6,hy-4,hx+8,hy-6,R.yel[4]);
    detalle(p,hx-14,hy-12,'.....gG..........g..','.....Ghg....g..GGg..','..g..GhGg..GggGGgo..',
      '..ogGGhhGggGhGGor...','...oGggGGGggggor....','...rogggggggorrr....',
      '....rrooooorrRRr....','Gg..drrRRrrrRLLLRrr.','GhGGgrrrRLLLgGGGgRRr',
      '.gGhhGGgggGGhhgGgRRr','..ogGGhGGGhhhggggggg','....oggGGgGGgggggggg',
      'GgggggGgLggggggggggg','.GGhhhggLLgggggggggg','..oggggLRRRLLLLgLLLg','....roRRRrRRRLLRRRRr',
      '....rddrrRRRrrrrRRRr','.....rrdddrrrrrrrrrr','.......ddddddddddd..');
    // ojos con pestañas
    mirada(p, q, hx, hy - 2, 7, [132,68,184]);
    if (!q.face) { p.set(hx + 2, hy - 3, EYE); p.set(hx + 3, hy - 4, EYE); p.set(hx + 7, hy - 3, EYE); p.set(hx + 8, hy - 4, EYE); }
    blush(p, hx - 2, hy + 3);
    // pico
    p.poly([[hx + 4, hy + 1], [hx + 12, hy + 3], [hx + 4, hy + 6]], R.beak); p.line(hx + 5, hy + 3, hx + 10, hy + 3, R.beak[1]);
    if (q.face === 2) p.set(hx + 6, hy + 4, [200, 60, 70]);
    detalle(p,hx+3,hy+2,'.GhhhGg...','oGGGggggo.','goooooooog','oggggggo..','.ooooo....');
    if (q.face===2) detalle(p,hx+4,hy+4,'ddddd','.rpp.');
    // ala de adelante que sostiene la Pluma del Sol
    const sx = X + 3 + l, sy = G - 25 + b + q.hombro, A = armOf(q, sx, sy, 8, .9); const [ux, uy] = dirp(A.ba, 1);
    const tx = A.hx + ux * 13, ty = A.hy + uy * 13;
    p.cap(A.hx, A.hy, tx, ty, .9, R.yel, { r1: 2.6 }); p.cap(A.hx + ux * 5, A.hy + uy * 5, tx, ty, .6, R.org, { r1: 1.6 }); p.set(tx, ty, R.wht[4]);
    p.line(A.hx+ux*4,A.hy+uy*4,tx,ty,LUZ);
    for (const d of [6,9]) {
      p.line(A.hx+ux*d,A.hy+uy*d,A.hx+ux*(d-1)+uy*3,A.hy+uy*(d-1)-ux*3,ORO);
    }
    manga(p, sx, sy, A, 3, R.red); for (let k = 0; k < 3; k++) p.cap(A.hx, A.hy, A.hx - 3 - k * 2, A.hy + 4 + k, 1.4, k % 2 ? R.yel : R.org, { r1: .6 });
    p.ell(A.hx, A.hy, 2.4, 2.2, R.org);
    if (q.an === 'strike' || q.an === 'follow' || casting(q)) {
      // La estela se enrosca alrededor de la pluma y sigue su ascenso.
      const x = tx - 2, y = ty + 5 - faseDe(q);
      p.cap(x-10,y+4,x+1,y+3,1.4,R.org,{r1:2});
      p.cap(x+1,y+3,x+6,y-2,2,R.yel,{r1:.65});
      p.line(x-5,y+3,x+2,y+2,LUZ);
      detalle(p,x,y-8,'....R.','...RL.','..RLLg','..LgG.','.LgGh.','RgGhwg','gGhwGg','.Ghhg.','..gg..');
      if (faseDe(q)) spark(p, x - 3, y - 5, R.yel[4]);
    } };

  // ------------------------------------------------------------------ datos para la pelea
  // stats base (los mismos de rpg-historia.js) y 4 poderes de inicio (X, Y, A, B): 3 de nivel bajo + su primer definitivo
  const HSTAT = {
    tengu: { n: 'Kurogane', hp: 98, atk: 21, def: 10, mag: 15, spd: 16 }, kappa: { n: 'Kawatarō', hp: 112, atk: 13, def: 13, mag: 19, spd: 10 },
    kitsune: { n: 'Hoshi', hp: 86, atk: 10, def: 8, mag: 24, spd: 15 }, geisha: { n: 'Kiyo', hp: 92, atk: 14, def: 9, mag: 20, spd: 14 },
    neko: { n: 'Tama', hp: 94, atk: 23, def: 9, mag: 10, spd: 19 }, raijin: { n: 'Raijin', hp: 118, atk: 16, def: 12, mag: 23, spd: 11 },
    ryu: { n: 'Ryūjin', hp: 140, atk: 18, def: 15, mag: 22, spd: 12 }, kodama: { n: 'Kodama', hp: 92, atk: 8, def: 10, mag: 21, spd: 13 },
    komaa: { n: 'A', hp: 140, atk: 19, def: 18, mag: 8, spd: 9 }, komaun: { n: 'Un', hp: 140, atk: 20, def: 17, mag: 8, spd: 9 },
    fenix: { n: 'Hōō', hp: 120, atk: 16, def: 12, mag: 25, spd: 15 } };
  const HSLOTS = {
    tengu: ['pluma', 'kurama', 'torbellino', 'tormenta'], kappa: ['chorro', 'cura', 'ola', 'granola'], kitsune: ['kitsunebi', 'espejismo', 'farolillos', 'kyubi'],
    geisha: ['abanico', 'sakura', 'kanzashi', 'danzacerezo'], neko: ['garra', 'sombra', 'kunai', 'nekomata'], raijin: ['rayo', 'trueno', 'taiko', 'raijintaiko'],
    ryu: ['marea', 'perla', 'tortuga', 'ryugu'], kodama: ['savia', 'eco', 'raices', 'bosque'], komaa: ['rugido', 'zarpa', 'bola', 'aun'],
    komaun: ['escudo', 'mordida', 'silencio', 'unun'], fenix: ['alas', 'renacer', 'ceniza', 'hoo'] };
  // Retratos del HUD a su resolución nativa. La cabeza se dibuja completa,
  // con hueco para astas, flores y hojas, sin cortar ni reescalar la pose.
  const bustos = {
    tengu: ['#414367','#26213f'], kappa: ['#65c56a','#257e62'], kitsune: ['#f4efe6','#db4042'],
    geisha: ['#fbe4d8','#282037'], neko: ['#faf1e8','#ee843b'], raijin: ['#7cc4ec','#345ea8'],
    ryu: ['#36b780','#196f76'], kodama: ['#f4f1e2','#39955c'], komaa: ['#8fd0ae','#35957b'],
    komaun: ['#dfd9d2','#9294b3'], fenix: ['#e8483a','#ffa032']
  };
  const retrato = id => {
    const p = new E.Px(26,24), [piel, detalle] = bustos[id].map(c => ramp(c));
    p.personaje();
    const oro = ramp('#f5bb46'), rosa = ramp('#ff90a8'), fuego = ramp('#dd363b');
    const leon = id === 'komaa' || id === 'komaun';
    const x = leon ? 13 : 12, y = leon ? 13 : 14;
    if (leon) {
      for (let j=0; j<10; j++) {
        const a = .62*j;
        p.ell(x+Math.cos(a)*8,y+Math.sin(a)*6.4,2.9,2.9,detalle);
      }
      if (id === 'komaun') p.poly([[10,7],[12,1],[14,7]],oro);
    }
    if (id === 'ryu' || id === 'raijin') {
      for (const d of [-1,1]) {
        p.cap(x+d*4,8,x+d*7,2,1.5,oro,{r1:.7});
        if (id==='ryu') p.line(x+d*5,5,x+d*9,4,LUZ);
      }
      p.poly([[6,11],[2,9],[3,13],[2,16],[6,16]],id==='ryu' ? oro : detalle);
    }
    if (id==='neko' || id==='kitsune' || leon) {
      for (const d of [-1,1]) {
        const oreja = id==='neko' ? (d<0 ? detalle : ramp('#3a3440')) : piel;
        const alto = leon ? 4 : 1;
        p.poly([[x+d*9,13],[x+d*8,alto],[x+d,9]],oreja);
        p.poly([[x+d*7,10],[x+d*7,alto+3],[x+d*4,8]],rosa);
      }
    }
    if (id==='geisha') {
      p.ell(11,12,9,9,detalle);
      p.ell(10,6,6,3.6,detalle);
      p.line(4,6,17,4,ORO);
    }
    if (id==='fenix' || id==='tengu') {
      for (let i=0;i<4;i++) p.cap(11,9,5+i*3,i%2 ? 2 : 4,2,id==='fenix' ? oro : detalle,{r1:.7});
    }
    p.ell(x,y,9,8,piel);
    switch (id) {
      case 'tengu':
        p.ell(12,13,3.4,3.3,ramp('#f8f0e4'));
        p.ell(18,13,3.2,3.3,ramp('#f8f0e4'));
        p.poly([[13,16],[19,15],[24,18],[17,20],[13,19]],ramp('#878aa8'));
        p.line(15,18,22,18,detalle[1]);
        p.line(9,5,14,5,fuego[3],2);
        p.set(12,4,ORO);
        break;
      case 'kappa':
        p.ell(11,7,6.5,2,detalle);
        p.ell(11,6,5.5,1.5,ramp('#89d6ef'));
        p.line(8,6,11,6,WH);
        p.line(12,5,13,3,detalle[2]);
        p.ell(15,3,2,1,piel);
        p.ell(17,17,4.7,2.6,oro);
        p.line(14,17,20,17,oro[0]);
        break;
      case 'kitsune':
        p.ell(18,16,5,3,piel);
        p.ell(22,16,1.4,1.3,EYE,{flat:1});
        p.line(8,10,12,9,detalle[3]);
        p.line(16,10,19,9,detalle[3]);
        p.line(5,15,7,16,detalle[3]);
        p.line(14,7,14,9,detalle[3]);
        p.line(16,18,19,18,detalle[1]);
        break;
      case 'geisha':
        p.poly([[3,14],[4,6],[17,5],[21,11],[16,9],[9,11],[7,16]],detalle);
        for (const [a,b] of [[6,6],[15,5],[18,8]]) { p.ell(a,b,2.6,2.5,rosa); p.set(a,b,LUZ); }
        p.line(4,7,3,14,ORO); p.set(3,15,rosa[3]);
        p.line(13,17,15,17,fuego[2]);
        break;
      case 'neko':
        p.ell(7,10,4,3.8,detalle);
        p.ell(18,9,3.6,3.6,ramp('#3a3440'));
        p.line(5,16,2,15,detalle[1]); p.line(19,16,23,15,detalle[1]);
        p.line(13,16,15,16,rosa[1]); p.set(13,18,EYE); p.set(14,17,EYE); p.set(15,18,EYE);
        break;
      case 'raijin':
        for (let i=0;i<4;i++) p.ell(6+i*3.6,8-i%2,2.9,3,detalle);
        p.rr(12,16,6,3,1,SOMBRA,{flat:1});
        p.line(13,16,16,16,WH); p.set(13,17,WH);
        break;
      case 'ryu':
        for (let i=0;i<3;i++) p.poly([[7+i*3,12],[2+i*3,5],[10+i*3,8]],detalle);
        p.ell(18,16,5,3,piel);
        p.set(21,15,EYE); p.line(16,18,20,17,detalle[0]);
        p.line(12,16,6,19,LUZ); p.line(6,19,3,18,ORO);
        break;
      case 'kodama':
        p.line(11,8,12,4,detalle[1],2);
        p.ell(9,4,3.8,2,detalle); p.ell(16,4,4,2,ramp('#82cb52'));
        p.line(12,5,18,3,detalle[2]); p.line(13,18,15,18,EYE);
        p.line(6,11,8,10,detalle[3]);
        break;
      case 'komaun':
      case 'komaa':
        p.ell(14,8,1.9,1.9,oro);
        if (id==='komaun') p.ell(15,7,1.4,1.4,piel);
        p.ell(14,16,4.7,2.8,piel[4],{flat:1});
        p.line(13,15,15,15,detalle[0]);
        if (id==='komaa') {
          p.rr(11,17,7,4,1,SOMBRA,{flat:1});
          p.set(12,17,WH); p.set(16,17,WH); p.line(13,19,15,19,rosa[3]);
        } else p.line(12,18,16,18,detalle[0]);
        break;
      case 'fenix':
        p.poly([[8,9],[1,11],[6,13],[1,16],[9,16]],oro);
        p.poly([[14,15],[23,17],[14,19]],oro);
        p.line(15,17,20,17,fuego[1]);
        break;
    }
    if (leon || id==='tengu') {
      p.line(9,y-5,13,y-4,detalle[0]);
      p.line(16,y-4,19,y-5,detalle[0]);
    }
    if (id === 'geisha') {
      p.ell(14,15,6.5,5, [255,224,202], {flat:1});
      p.line(13,18,15,18,fuego[2]);
      p.set(14,19,fuego[3]);
      p.line(8,9,11,8,detalle[0]);
    }
    if (id === 'kodama') p.line(14,18,16,18,detalle[0]);
    mirada(p, {face:0}, 10, y-3, 7, detalle[2]);
    if (id==='geisha' || id==='fenix') {
      p.set(9,y-4,EYE);
      p.set(19,y-4,EYE);
    }
    if (id==='geisha') p.set(14,18,fuego[2]);
    blush(p,7,y+2);
    p.polish();
    p.outline([22,12,34],.86);
    return p;
  };
  const basePortrait = E.portraitOf, miniaturas = new Map();
  E.portraitOf = id => {
    if (!bustos[id]) return basePortrait(id);
    if (!miniaturas.has(id)) miniaturas.set(id,retrato(id));
    return miniaturas.get(id).canvas();
  };
  // magos y sanadores pegan con su magia: en la pelea el ataque es el mayor de atk y mag
  for (const k in HSTAT) HSTAT[k].atk = Math.max(HSTAT[k].atk, HSTAT[k].mag);
  E.HSTAT = Object.assign(E.HSTAT || {}, HSTAT); E.HSLOTS = Object.assign(E.HSLOTS || {}, HSLOTS);
  E.HEROES_PX = ['kaito', 'zumian', 'ino', 'tengu', 'kappa', 'kitsune', 'geisha', 'neko', 'raijin', 'ryu', 'kodama', 'komaa', 'komaun', 'fenix'];
  E._C = C;
})();

// ------------------------------------------------------------------ iconos de los poderes de los 11 héroes (pixel art 20×20, sin emojis)
// rpg-pixel-pelea.js los usa con E.ICONX[fx](p, R) cuando su icono no está en su lista. R = rampa del color de la clase (o dorado si es definitivo).
(function () {
  const E = window.K && K.rpgPx; if (!E) return; const { ramp } = E;
  const W = ramp('#f6f2ea'), Gd = ramp('#f0c04a'), Bl = ramp('#5ab8f0'), Gr = ramp('#6cc04a'), Rd = ramp('#e2443a'), Or = ramp('#ff9a3a'), Yl = ramp('#ffe04a'), St = ramp('#d4dceb'), Dk = ramp('#3a3440'), Pk = ramp('#ff9ab8'), Wd = ramp('#8a5a32'), Pu = ramp('#a070e0'), Sn = ramp('#b8b4ac');
  const D = {
    drop: (p, R) => { p.ell(10, 12, 5.5, 5.5, Bl); p.poly([[5, 11], [15, 11], [10, 2]], Bl); p.set(8, 10, [255, 255, 255]); p.set(8, 11, Bl[4]); },
    heart: (p, R) => { p.ell(7, 8, 4, 4, Gr); p.ell(13, 8, 4, 4, Gr); p.poly([[3, 9], [17, 9], [10, 17]], Gr); p.line(9, 6, 11, 6, Gr[4]); p.rr(9, 6, 2, 7, 0, W[4], { flat: 1 }); p.rr(6.5, 8.5, 7, 2, 0, W[4], { flat: 1 }); },
    flame: (p, R, c) => { const F = c || Or; p.ell(10, 13, 5.5, 5, F); p.poly([[4.5, 12], [15.5, 12], [12, 2], [10, 6], [7, 3]], F); p.ell(10, 14, 2.8, 2.6, Yl); p.set(9, 13, [255, 255, 255]); },
    bolt: (p) => { p.poly([[11, 1], [4, 11], [9, 11], [7, 19], [16, 8], [11, 8], [14, 1]], Yl); p.line(11, 3, 7, 10, Yl[4]); },
    swirl: (p, R) => { for (let a = 0; a < 12; a += .12) { const r = 1 + a * .7; p.set(10 + Math.cos(a) * r, 10 + Math.sin(a) * r * .8, a > 8 ? R[4] : R[3]); p.set(10 + Math.cos(a) * r, 11 + Math.sin(a) * r * .8, R[2]); } },
    feather: (p, R) => { p.cap(4, 17, 15, 3, 1, Dk, { r1: 3.2 }); p.line(4, 17, 15, 3, Dk[4]); for (let i = 0; i < 4; i++) p.line(8 + i * 2, 12 - i * 2.5, 12 + i * 2, 13 - i * 2.5, Dk[1]); },
    fan: (p, R) => { for (let k = 0; k < 9; k++) { const a = -2.8 + k * .3; p.line(10, 16, 10 + Math.cos(a) * 9, 16 + Math.sin(a) * 9, k % 2 ? Gd[3] : Gd[2], 2); } for (let k = 0; k < 9; k++) { const a = -2.8 + k * .3; p.set(10 + Math.cos(a) * 9, 16 + Math.sin(a) * 9, Rd[3]); } p.ell(10, 16, 1.5, 1.5, Rd); },
    petal: (p) => { for (let k = 0; k < 5; k++) { const a = k * 1.256 - 1.57; p.ell(10 + Math.cos(a) * 4.5, 10 + Math.sin(a) * 4.5, 3.4, 3.4, Pk); } p.ell(10, 10, 2, 2, Gd); },
    note: (p, R) => { p.ell(6, 15, 3, 2.4, R); p.ell(14, 13, 3, 2.4, R); p.line(8, 15, 8, 4, R[1], 2); p.line(16, 13, 16, 2, R[1], 2); p.line(8, 4, 16, 2, R[1], 2); p.line(8, 6, 16, 4, R[1], 2); },
    drum: (p) => { p.rr(3, 6, 14, 10, 3, Rd); p.ell(10, 6, 7, 2.6, W); for (let i = 0; i < 4; i++) p.set(4 + i * 4, 11, Gd[4]); p.line(14, 1, 9, 6, Wd[3], 2); },
    pearl: (p) => { p.ell(10, 10, 7, 7, ramp('#bfe8ff')); p.ell(8, 8, 2, 2, W[4], { flat: 1 }); for (let a = 0; a < 6.3; a += .5) p.set(10 + Math.cos(a) * 8.6, 10 + Math.sin(a) * 8.6, Bl[4]); },
    claw: (p, R) => { for (let i = 0; i < 3; i++) { p.line(5 + i * 4, 2, 2 + i * 4, 17, St[3], 2); p.line(6 + i * 4, 2, 3 + i * 4, 16, St[4]); } },
    kunai: (p) => { p.poly([[13, 2], [17, 6], [8, 13], [7, 12]], St); p.line(15, 4, 8, 12, St[4]); p.line(8, 13, 4, 17, Dk[3], 2); p.ell(3, 18, 1.6, 1.6, Gd, { clip: (x, y) => Math.hypot(x + .5 - 3, y + .5 - 18) > .7 }); },
    leaf: (p) => { p.poly([[3, 17], [6, 6], [17, 2], [14, 13]], Gr); p.line(3, 17, 15, 4, Gr[1]); for (let i = 0; i < 3; i++) p.line(6 + i * 3, 14 - i * 3, 9 + i * 3, 15 - i * 3.5, Gr[1]); },
    star: (p, R) => { for (let k = 0; k < 5; k++) { const a = k * 1.256 - 1.57; p.poly([[10, 10], [10 + Math.cos(a - .5) * 4, 10 + Math.sin(a - .5) * 4], [10 + Math.cos(a) * 9, 10 + Math.sin(a) * 9], [10 + Math.cos(a + .5) * 4, 10 + Math.sin(a + .5) * 4]], R); } p.ell(10, 10, 2, 2, R[4], { flat: 1 }); },
    paw: (p) => { p.ell(10, 13, 5, 4.4, Sn); for (const [x, y] of [[4, 7], [8, 4], [12, 4], [16, 7]]) p.ell(x, y, 2.2, 2.4, Sn); },
    ball: (p) => { p.ell(10, 10, 7, 7, Sn); for (let a = 0; a < 6.3; a += .8) p.cap(10, 10, 10 + Math.cos(a) * 6, 10 + Math.sin(a) * 6, .5, Sn[1], { flat: 1 }); p.ell(8, 8, 1.4, 1.4, Sn[4], { flat: 1 }); },
    shield: (p, R) => { p.poly([[4, 3], [16, 3], [16, 10], [10, 18], [4, 10]], R); p.line(10, 5, 10, 14, R[4]); p.line(6, 8, 14, 8, R[4]); },
    moon: (p) => { p.ell(10, 10, 7.5, 7.5, Yl, { clip: (x, y) => Math.hypot(x + .5 - 13.5, y + .5 - 7) > 6 }); },
    smoke: (p) => { p.ell(7, 12, 4.5, 4, Sn); p.ell(13, 11, 5, 4.4, Sn); p.ell(10, 7, 4, 3.6, Sn); p.ell(10, 14, 6, 3, Sn); },
    fang: (p) => { p.ell(10, 7, 8, 4, Rd, { clip: (x, y) => y < 8 }); p.poly([[4, 6], [7, 6], [5.5, 13]], W); p.poly([[13, 6], [16, 6], [14.5, 13]], W); p.ell(10, 15, 8, 3, Rd, { clip: (x, y) => y > 14 }); },
    wave: (p) => { for (let x = 1; x < 19; x++) { const y = 11 + Math.sin(x * .6) * 2.5; for (let j = y; j < 18; j++) p.set(x, j, j - y < 1.5 ? W[4] : Bl[j - y < 3 ? 4 : 3]); } p.ell(14, 6, 3.4, 3.4, Bl, { clip: (x, y) => Math.hypot(x + .5 - 12.5, y + .5 - 7.5) > 2.2 }); },
    bell: (p) => { p.ell(10, 11, 6, 6, Gd); p.line(5, 12, 15, 12, Gd[1]); p.rr(9, 13, 2, 3, 0, Dk[2], { flat: 1 }); p.rr(8, 2, 4, 3, 1, Rd); },
    roots: (p) => { p.line(10, 2, 10, 10, Wd[3], 2); for (const d of [-1, 0, 1]) { p.line(10, 10, 10 + d * 7, 18, Wd[2], 2); } p.ell(10, 3, 4, 2.4, Gr); },
    sun: (p) => { for (let k = 0; k < 8; k++) { const a = k * .785; p.line(10 + Math.cos(a) * 6, 10 + Math.sin(a) * 6, 10 + Math.cos(a) * 9.5, 10 + Math.sin(a) * 9.5, Or[4], 2); } p.ell(10, 10, 5, 5, Yl); },
    wing: (p) => { for (let k = 0; k < 5; k++) p.cap(3, 15, 9 + k * 2.2, 2 + k * 3, 1.8, k % 2 ? Yl : Or, { r1: .8 }); },
    mirror: (p, R) => { p.ell(10, 10, 6.5, 7.5, R, { clip: (x, y) => Math.hypot((x + .5 - 10) / 6.5, (y + .5 - 10) / 7.5) > .62 }); p.ell(7, 10, 2.6, 4, R[4], { flat: 1 }); p.ell(13, 10, 2.6, 4, R[2], { flat: 1 }); },
    tails: (p) => { for (let k = 0; k < 5; k++) { const a = -2.6 + k * .4; p.cap(10, 17, 10 + Math.cos(a) * 9, 17 + Math.sin(a) * 11, 2.2, k % 2 ? Or : W, { r1: 1.2 }); } },
    turtle: (p) => { p.ell(10, 11, 8, 6, Gr); for (const [x, y] of [[7, 10], [13, 10], [10, 13], [10, 8]]) p.ell(x, y, 2, 1.6, Gr[1], { flat: 1 }); p.ell(18, 11, 2, 2, Gr); },
    koi: (p) => { p.ell(9, 10, 6.5, 3.6, Or); p.poly([[14, 10], [19, 6], [19, 14]], Or); p.set(5, 9, Dk[0]); p.ell(9, 9, 2, 1.4, W[4], { flat: 1 }); },
    stone: (p) => { p.poly([[3, 16], [5, 6], [11, 2], [17, 7], [17, 16]], Sn); p.line(6, 10, 11, 7, Sn[1]); p.line(11, 7, 13, 12, Sn[1]); },
    eye: (p, R) => { p.ell(10, 10, 8, 4.4, W); p.ell(10, 10, 3, 3, R); p.ell(10, 10, 1.4, 1.4, Dk[0], { flat: 1 }); },
    hush: (p) => { p.ell(10, 10, 7, 7, Rd, { clip: (x, y) => Math.hypot(x + .5 - 10, y + .5 - 10) > 5.2 }); p.line(5, 15, 15, 5, Rd[3], 2); },
    gate: (p) => { p.rr(4, 6, 2, 13, 0, Rd[3], { flat: 1 }); p.rr(14, 6, 2, 13, 0, Rd[3], { flat: 1 }); p.rr(2, 4, 16, 2, 0, Dk[2], { flat: 1 }); p.rr(3, 8, 14, 2, 0, Rd[3], { flat: 1 }); },
    tree: (p) => { p.rr(9, 12, 3, 7, 0, Wd[3], { flat: 1 }); p.ell(10, 8, 7, 6, Gr); p.ell(7, 6, 2, 1.6, Gr[4], { flat: 1 }); },
    house: (p) => { p.poly([[1, 9], [10, 2], [19, 9]], Rd); p.rr(4, 9, 12, 9, 0, Gd[3], { flat: 1 }); p.rr(8, 12, 4, 6, 0, Rd[1], { flat: 1 }); },
    lion: (p) => { for (let a = 0; a < 6.3; a += .6) p.ell(10 + Math.cos(a) * 6, 10 + Math.sin(a) * 6, 2.6, 2.6, Or); p.ell(10, 10, 5, 5, Gd); p.set(8, 9, Dk[0]); p.set(12, 9, Dk[0]); p.line(9, 12, 11, 12, Dk[0]); },
    cat: (p) => { p.ell(10, 12, 7, 6, W); p.poly([[3, 9], [4, 2], [8, 7]], W); p.poly([[12, 7], [16, 2], [17, 9]], W); p.set(7, 11, Dk[0]); p.set(13, 11, Dk[0]); p.set(10, 13, Pk[2]); },
    box: (p) => { p.rr(3, 7, 14, 11, 1, Rd); p.rr(2, 5, 16, 4, 1, Rd); p.line(10, 5, 10, 18, Gd[3], 2); p.line(2, 12, 18, 12, Gd[3]); }
  };
  // poder → dibujo (los 11 héroes, también los definitivos)
  const MAP = {
    feather: 'feather', gust: 'swirl', tornado: 'swirl', pride: 'star', staff: 'stone', wings: 'feather', storm: 'swirl', crows: 'feather', skydive: 'feather', daitengu: 'fan',
    water: 'drop', heal: 'heart', wave: 'wave', rain: 'drop', cucumber: 'leaf', dish: 'drop', river: 'wave', spring: 'heart', riverking: 'wave', healmist: 'heart',
    foxfire: 'flame', mirage: 'mirror', lanterns: 'flame', leaf: 'leaf', bluefire: 'flameB', tails: 'tails', kyubi: 'tails', foxwedding: 'flame', foxmoon: 'moon', torii: 'gate',
    fan: 'fan', sakura: 'petal', pin: 'kunai', parasol: 'shield', music: 'note', step: 'petal', cherrydance: 'petal', kabuki: 'fan', moondance: 'moon', hanami: 'petal',
    claw: 'claw', shadowstep: 'smoke', kunai: 'kunai', steal: 'kunai', claws: 'claw', smoke: 'smoke', nekomata: 'cat', newmoon: 'moon', cats: 'cat', maneki: 'cat',
    bolt: 'bolt', thunder: 'bolt', drum: 'drum', sparks: 'bolt', cloud: 'smoke', fury: 'star', drums: 'drum', fujin: 'swirl', boltspear: 'bolt', eternal: 'bolt',
    tide: 'wave', pearl: 'pearl', turtle: 'turtle', scales: 'shield', whirlpool: 'swirl', koi: 'koi', palace: 'house', tsunami: 'wave', bluedragon: 'pearl', box: 'box',
    sap: 'heart', echo: 'note', roots: 'roots', seed: 'leaf', moss: 'heart', bell: 'bell', forest: 'tree', spirits: 'tree', cedar: 'tree', spring2: 'petal',
    roar: 'lion', stonepaw: 'paw', ball: 'ball', guard: 'shield', leap: 'paw', mane: 'flame', aun: 'lion', gate: 'gate', goldlion: 'lion', liondance: 'lion',
    shield: 'shield', bite: 'fang', hush: 'hush', stoneskin: 'stone', bash: 'paw', watch: 'eye', lastbreath: 'lion', stonewall: 'stone', lionquake: 'stone', nightlion: 'moon',
    firewing: 'wing', revive: 'heart', ash: 'heart', sunray: 'sun', plumes: 'wing', inner: 'flame', phoenix: 'wing', dawn: 'sun', noon: 'sun', eternalfire: 'flame' };
  D.flameB = (p, R) => D.flame(p, R, ramp('#5ab8ff'));
  E.ICONX = E.ICONX || {}; for (const fx in MAP) if (!E.ICONX[fx]) E.ICONX[fx] = D[MAP[fx]];
})();
