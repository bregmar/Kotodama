// Kotodama: efectos visuales para los tableros de la Fiesta (luz y cielo por tablero, viñeta, viento en pasto y hojas,
// agua con olas y brillo, pasto denso, hojas que caen, pájaros, mariposas, libélulas, luciérnagas, ciervos, garzas y gente del templo).
// Se usa desde ground/decor de cada tablero: G.FZ_FX.  Pensado para iPad: casi todo va instanciado o junto en pocas mallas.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
const FX = G.FZ_FX = {};
FX.T = { value: 0 }; // reloj compartido para los sombreadores
const tick = (st) => { if (st._fxT) return; st._fxT = 1; st.upd.push((t) => { FX.T.value = t; }); };
const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new (T().CanvasTexture)(c); if (T().SRGBColorSpace) t.colorSpace = T().SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = 1000; t.repeat.set(rep[0], rep[1]); } t.anisotropy = 4; return t; };
FX.tex = tex;

// ---------- luz, cielo y ambiente ----------
// o = { sky:[arriba, medio, horizonte], sun:color, sunI, hemi:[cielo, suelo], hemiI, fill:color, fillI, fog:[color, cerca, lejos], exp, sunPos:[x,y,z], glow:[x,y] (posición del sol en el cielo 0..1) }
// Una paleta desde el último plano hasta el borde del camino. No mutar MOOD
// ni las paletas originales de los terrenos al cambiar de tablero.
const estaciones = {
  sensoji:   { sky:['#2783cf','#a0e5ff','#ffefd2'], fondo:'#628cb2', tipo:'barrio', hierba:0x81bc40, flores:[0xe93b47,0xfff5de,0xffbb24] },
  chureito:  { sky:['#258be1','#9edffd','#ffdbef'], fondo:'#758acc', tipo:'lago', hierba:0x46b672, flores:[0xff499a,0xffa1c5,0xfff8ef] },
  katsuoji:  { sky:['#a24875','#ff9955','#fff0b5'], fondo:'#95405f', tipo:'arce', hierba:0xd9912b, flores:[0xff4d2f,0xffb52e,0xbd3052] },
  kinkakuji: { sky:['#2698ad','#c4f1da','#ffeda1'], fondo:'#529694', tipo:'arce', hierba:0xb3b739, flores:[0xff980e,0xffd735,0xfff5d0] },
  ginkakuji: { sky:['#427ea5','#b9e1e0','#ecfff7'], fondo:'#38717c', tipo:'cedro', hierba:0x38976b, flores:[0x7876e8,0xf0ffff,0x74bffa] },
  yasaka:    { sky:['#773988','#ff796c','#ffdb79'], fondo:'#853957', tipo:'barrio', hierba:0xb3a436, flores:[0xff8742,0xffc946,0xcc367e] },
  nara:      { sky:['#389aca','#bdeef0','#fff5b3'], fondo:'#639989', tipo:'colina', hierba:0x9ccf44, flores:[0xffc21c,0xfffbea,0x6c8eed] },
  shibuya:   { sky:['#39277e','#eb63ad','#ffae86'], fondo:'#432775', tipo:'neon', hierba:0x4b9f98, flores:[0xff3c88,0x37edf9,0xac66fc] },
  kasuga:    { sky:['#13174a','#4550aa','#fd9b72'], fondo:'#201e57', tipo:'cedro', hierba:0x317679, flores:[0xff8929,0xffce68,0xc3bcff] },
  zojoji:    { sky:['#557ad3','#bce5ff','#fff0f9'], fondo:'#778fca', tipo:'nieve', hierba:0xb0d7ee, flores:[0xe9f9ff,0x78a6f9,0xe43257] }
};
// Friso a tinta sobre la misma cúpula que refleja el agua. Coordenadas en
// el atlas de 1024 por 512. Se pinta una vez, sin objetos ni luces en la escena.
function friso(g,w,h,perfil) {
  const id=Object.keys(estaciones).find(k=>estaciones[k]===perfil);
  if(!id)return;
  const {fondo,sky}=perfil;
  const acento={
    sensoji:'#ffdc99',chureito:'#fff1f2',katsuoji:'#ffd596',kinkakuji:'#ffca4e',
    ginkakuji:'#d3fffb',yasaka:'#ffcb60',nara:'#ffedaf',shibuya:'#8cfeff',
    kasuga:'#ffc55f',zojoji:'#f6fbff'
  }[id];
  g.save();g.scale(w/1024,h/512);
  const silueta=(color,...p)=>{
    g.fillStyle=color;g.beginPath();g.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.closePath();g.fill();
  };
  const piedra=(x,y,a,b,color=fondo)=>{g.fillStyle=color;g.fillRect(x,y,a,b)};
  const sol=(x,y,r,color)=>{
    g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
  };
  function templo(x,y,n,esc,teja=fondo){
    g.save();g.translate(x,y);g.scale(esc,esc);
    for(let j=0;j<n;j++){
      const a=26-j*3,b=a*.62,t=-j*13;
      piedra(-b,t-12,b*2,13,teja);
      piedra(-b+2,t-9,2*b-4,6,acento);
      for(let k=-2;k<=2;k++)piedra(k*b*.31-1,t-9,2,6,teja);
      silueta(fondo,-a,t-14,-a+3,t-10,0,t-9,a-3,t-10,a,t-14,a-6,t-13,4,t-22,-4,t-22,-a+6,t-13);
      silueta(acento,-a,t-14,-a+6,t-14,-4,t-23,4,t-23,a-6,t-14,a,t-14,a-6,t-13,4,t-22,-4,t-22,-a+6,t-13);
    }
    const cima=-13*n-9;
    piedra(-1,cima-12,2,13);sol(0,cima-8,2,acento);sol(0,cima-12,1.8,fondo);
    g.restore();
  }
  function pino(x,y,t){
    piedra(x-1,y-t,2,t);
    for(let j=0;j<3;j++){
      const a=t*(.13+j*.032),b=y-t*(1-j*.2);
      silueta(fondo,x,b,x+a,b+t*.39,x-a,b+t*.39);
      if(id==='zojoji')silueta(acento,x,b,x+a*.6,b+t*.24,x,b+t*.19,x-a*.6,b+t*.24);
    }
  }
  function puente(x,y,a){
    g.save();g.translate(x,y);g.scale(a/48,1);g.strokeStyle=fondo;
    for(const j of [0,-7]){
      g.beginPath();g.moveTo(-48,j);g.quadraticCurveTo(0,j-39,48,j);
      g.lineWidth=j?1.6:5;g.stroke();
    }
    for(let k=-4;k<=4;k++)piedra(k*10-1,-29+19.5*(k*10/48)**2,2,11);
    g.restore();
  }
  function torre(x,y,roja){
    g.save();g.translate(x,y);
    const metal=roja?'#d85364':fondo;
    silueta(metal,-18,0,-7,-29,-2,-70,2,-70,7,-29,18,0,10,0,0,-27,-10,0);
    for(const b of [-28,-52]){
      piedra(-7,b,14,5,metal);piedra(-6,b+1,12,2,acento);
    }
    piedra(-1,-86,2,19,metal);sol(0,-86,2,'#fff4bb');
    g.restore();
  }
  function torii(x,y){
    for(const j of [-13,10])piedra(x+j,y-36,3,36);
    piedra(x-18,y-29,36,3);piedra(x-2,y-38,4,10,acento);
    silueta(fondo,x-23,y-41,x-13,y-38,x+13,y-38,x+23,y-41,x+20,y-35,x-20,y-35);
  }
  const farol=(x,y)=>{
    piedra(x-1,y,2,17);piedra(x-3,y-5,6,7);piedra(x-2,y-4,4,5,acento);
    silueta(fondo,x-5,y-5,x,y-10,x+5,y-5);
  };
  // Los hitos forman dos vistas distintas al rodear el tablero.
  g.globalAlpha=.77;
  switch(id) {
    case 'sensoji':
      templo(628,249,5,1);torre(169,245,false);puente(399,254,77);templo(884,248,2,.82);break;
    case 'chureito':
      for(const x of [156,604]){
        const y=x===604?162:192;
        silueta(fondo,x-154,254,x-60,y+46,x-21,y+2,x+19,y,x+61,y+46,x+154,254);
        silueta(acento,x-49,y+34,x-21,y+2,x+19,y,x+46,y+31,x+24,y+21,x+27,y+32,x+6,y+19,x-6,y+29,x-14,y+17,x-37,y+34,x-30,y+22);
      }
      templo(360,250,4,.97);templo(807,251,3,.82);break;
    case 'katsuoji':
      puente(579,242,93);templo(706,244,2,1.17);torii(395,243);templo(181,240,2,.94);
      for(let j=0;j<13;j++)farol(482+j*16,237-22*Math.sin(j*Math.PI/12));
      break;
    case 'kinkakuji':
      templo(604,243,3,1.2,'#c48c36');puente(420,248,79);templo(119,242,2,.97);torii(874,239);break;
    case 'ginkakuji':
      templo(410,236,2,1.26);puente(641,232,56);templo(885,241,2,1);
      for(let j=0;j<10;j++)pino(186+j*11,249,45+19*Math.sin(j*1.8));break;
    case 'yasaka':
      templo(392,247,5,1.07);templo(834,254,4,.84);torii(696,236);
      for(let j=0;j<11;j++){const x=445+j*20;templo(x,251,1,.48+.32*Math.cos(j)**2);farol(x,238)}
      break;
    case 'nara':
      torii(363,244);templo(651,252,5,1);templo(176,252,2,1.35);puente(843,254,78);
      for(let j=0;j<5;j++)farol(449+24*j,236-6*Math.sin(j));break;
    case 'shibuya':
      for(const x of [136,385,651,783,925]){
        const y=166+14*Math.sin(x);
        piedra(x-14,y,28,69);piedra(x-9,y-5,18,6);piedra(x+3,y-15,2,12);
        for(let j=0;j<10;j++)piedra(x-12,y+j*6+2,j%3?15:23,2,j%2?acento:sky[1]);
        sol(x+4,y-15,1.8,'#ff9e85');
      }
      torre(543,219,false);break;
    case 'kasuga':
      torii(611,225);torii(209,237);templo(411,235,3,.94);
      for(let j=0;j<26;j++)farol(20+38*j,226-9*Math.cos(j));break;
    case 'zojoji':
      torre(621,223,true);templo(421,231,2,1.2);templo(157,237,3,.92);torii(862,227);break;
  }
  if(!['shibuya','sensoji','yasaka'].includes(id)){
    for(let k=0;k<62;k++){
      const x=12+k*16+4*Math.cos(k);
      pino(x,252,17+22*Math.sin(k*.27)**2+11*Math.sin(3*k)**2);
    }
  }
  g.restore();
}
// Dos planos de tinta en el lienzo del cielo, también visibles en el agua.
// Ondas con periodos enteros para empalmar los extremos en una vuelta completa.
function paisaje(g, w, h, perfil, random) {
  const { tipo, fondo, sky } = perfil;
  const ciudad = tipo === 'barrio' || tipo === 'neon';
  const altura = { barrio: .032, neon: .064, colina: .042, lago: .037, cedro: .072, arce: .063, nieve: .084 }[tipo];
  g.save();
  for (let i = 0; i < 2; i++) {
    const y0 = (.485 + .031 * i) * h;
    const velo = g.createLinearGradient(0, y0 - altura*h, 0, y0 + .028*h);
    velo.addColorStop(0, fondo); velo.addColorStop(1, sky[2]);
    g.globalAlpha = i ? .75 : .42;
    g.fillStyle = velo;
    g.beginPath(); g.moveTo(0, h);
    for (let x = 0; x <= w; x += 2) {
      const a = 2 * Math.PI * x / w;
      const cresta = .62 + .27*Math.sin(6*a+i*4) + .14*Math.cos(13*a-i) + .04*Math.sin(35*a+i);
      const y = y0 - altura*h*cresta;
      if (ciudad && x % 8 === 0 && x < w) {
        const techo = y - random()*h*altura;
        g.lineTo(x, techo); g.lineTo(x+8, techo);
      } else if (!ciudad) {
        g.lineTo(x, y);
        if (tipo === 'cedro' && i && x < w) {
          g.lineTo(x+1, y-3-random()*11); g.lineTo(x+2, y);
        }
      }
    }
    g.lineTo(w,h); g.closePath(); g.fill();
    if (!i) friso(g,w,h,perfil);
    if (tipo === 'neon' && i) {
      g.save(); g.clip();
      for (let x = 0; x < w; x += 8) {
        g.fillStyle = random() < .5 ? '#7ce5ff' : '#ffc79a';
        for (let y = .39*h; y < .48*h; y += 4) if (random() > .48) g.fillRect(x+2,y,4,1);
      }
      g.restore();
    }
  }
  g.restore();
}
// Cielo pintado una sola vez sobre la textura de la cúpula. Las nubes
// cercanas de fiesta-lindo siguen en 3D y se mueven a un ritmo distinto.
const paintSky = (g, w, h, o, board, day, perfil) => {
  const top = o.sky[0], mid = o.sky[1], horizon = o.sky[2];
  const warm = day && parseInt(mid.slice(1, 3), 16) > parseInt(mid.slice(5, 7), 16);
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, top); sky.addColorStop(warm ? .338 : .393, top);
  sky.addColorStop(warm ? .466 : .48, mid);
  sky.addColorStop(day ? .548 : .516, horizon); sky.addColorStop(1, horizon);
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  // El resplandor y las nubes se repiten al cruzar la unión de la cúpula.
  // La luna y las estrellas de Kasuga ya se dibujan en tres dimensiones.
  const sx = (o.glow || [.7])[0] * w, sy = h * (warm ? .457 : .37);
  const radius = h * (day ? .34 : .28);
  for (const x of [sx - w, sx, sx + w]) {
    if (x + radius < 0 || x - radius > w) continue;
    const glow = g.createRadialGradient(x, sy, 0, x, sy, radius);
    glow.addColorStop(0, day ? o.sunGlow || '#fff9de' : '#749cf57a');
    glow.addColorStop(.18, day ? 'rgba(255,235,184,.44)' : '#5674e74d');
    glow.addColorStop(1, day ? 'rgba(255,229,199,0)' : '#455ce000');
    g.fillStyle = glow; g.fillRect(x - radius, sy - radius, radius * 2, radius * 2);
  }
  let seed = 207 + board;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const [rim, body, base] = !day ? ['#94baff', '#5267ab', '#242957']
    : warm ? ['#fff1bd', '#ffceb2', '#bc7894'] : ['#fffefa', '#f1f9ff', '#8ebbe5'];
  // Bancos bajos, cúmulos y jirones altos. Repetir los bordes evita la costura al orbitar.
  for (const [count, band, width, height, alpha] of [[16,.494,93,10,.54], [10,.446,73,22,.94], [6,.352,110,7,.4]]) {
    for (let i = 0; i < count; i++) {
      const x = (i + random() * .7) * w / count, y = (band - random() * .033) * h;
      const span = width * (.62 + .58 * random()), tall = height * (.63 + .52 * random());
      const peak = .32 + random() * .36;
      const puffs = [];
      for (let j = 0; j < 9; j++) {
        const u = j / 8, k = .16 + .84 * Math.exp(-14 * (u - peak) ** 2);
        const rx = span * (.09 + .075 * random()), ry = tall * k * (.41 + .37 * random());
        puffs.push([(u - .5) * span, -ry * .78 + .07 * tall * Math.sin(i + j), rx, ry]);
      }
      for (const cx of [x - w, x, x + w]) {
        if (cx + span < 0 || cx - span > w) continue;
        g.save(); g.translate(cx, y); g.globalAlpha = day ? alpha : alpha * .35;
        const shade = g.createLinearGradient(0, -tall, 0, tall * .22);
        shade.addColorStop(0, rim); shade.addColorStop(.55, body); shade.addColorStop(1, base);
        g.fillStyle = shade; g.beginPath();
        for (const [px, py, rx, ry] of puffs) {
          g.moveTo(px + rx, py); g.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
        }
        g.fill(); g.clip();
        // Modelar los lóbulos de los cúmulos desde la cara en sombra hasta
        // el borde iluminado. Los bancos lejanos conservan un perfil suave.
        if (height > 12) {
          const light = Math.sin((sx - x) * 2 * Math.PI / w);
          for (const [px, py, rx, ry] of puffs) {
            g.save(); g.translate(px, py); g.scale(rx, ry);
            const puff = g.createRadialGradient(light * .34, -.69, .08, 0, 0, 1);
            puff.addColorStop(0, rim); puff.addColorStop(.48, body); puff.addColorStop(1, base);
            g.globalAlpha *= .47;
            g.fillStyle = puff; g.beginPath(); g.arc(0, 0, 1, 0, Math.PI * 2); g.fill();
            g.restore();
          }
        }
        g.restore();
      }
    }
  }
  if (perfil) paisaje(g, w, h, perfil, random);
};
// Alinear el foco a los texeles de sombra con la dirección propia de cada templo.
// Mantener constante la dirección al subir escaleras o montarse en una nube.
const boardShadow = (st, sun, sp) => {
  const TH = T(), light = new TH.Vector3(...sp), z = light.clone().normalize();
  const x = new TH.Vector3(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x);
  const sh = sun.shadow, pitch = (sh.camera.right - sh.camera.left) / sh.mapSize.x;
  sh.radius = 2.25; sh.intensity = .88;
  const scroll = () => {
    const p = sun.target.position.copy(st.camAt), u = p.dot(x), v = p.dot(y);
    p.addScaledVector(x, Math.round(u / pitch) * pitch - u);
    p.addScaledVector(y, Math.round(v / pitch) * pitch - v);
    sun.position.copy(p).add(light);
  };
  scroll(); st.upd.push(scroll);
};
// Rebote de color en la cara en sombra y velo de fondo. Cada paleta
// conserva la temperatura de la luz principal del tablero.
const reflejos = {
  sensoji:   [0xffb79a, 0xffdfcc, 28],
  chureito:  [0xcaaeff, 0xbdeaff, 23],
  katsuoji:  [0xff9a43, 0xffc09a, 31],
  kinkakuji: [0xffda73, 0xb9f9eb, 21],
  ginkakuji: [0x8fd4de, 0xc4dbff, 25],
  yasaka:    [0xff9763, 0xfba1bf, 18],
  nara:      [0xcfff83, 0xefffda, 33],
  shibuya:   [0xee72ff, 0x574797, 19],
  kasuga:    [0xfda166, 0x553859, 36],
  zojoji:    [0x83defb, 0x8cbbfe, 27]
};
// La segunda luz ya existe en todos los tableros. Situarla al otro lado
// del sol separa el perfil de las copas del primer plano. En el santuario
// nocturno viene de las linternas, en la nieve del rebote azul del cielo.
// Cielo, rebote bajo, luz de borde, bruma, altura del rebote,
// intensidad y alcance de la bruma desde el punto de interés.
const contraluz = {
  sensoji:   [0xb3d9ff, 0xb96156, 0x91d5ff, 0xf3dcce,  .53, .68, 178],
  chureito:  [0xc0dcff, 0xa56887, 0xffc0da, 0xcabffd,  .46, .70, 184],
  katsuoji:  [0xffcd9d, 0x854057, 0xff9451, 0xf9ae83,  .35, .82, 114],
  kinkakuji: [0xcbffff, 0x326e66, 0xffd478, 0xaddbc6,  .42, .75, 107],
  ginkakuji: [0xbde5ff, 0x466378, 0x8cffe6, 0x8bc1cb,  .58, .74,  89],
  yasaka:    [0xf8bbde, 0x883957, 0xff8550, 0xff987e,  .38, .86, 123],
  nara:      [0xc2f2ff, 0x7e7736, 0xffeb94, 0xf9d9ad,  .48, .72, 138],
  shibuya:   [0xd4b7ff, 0x5f3187, 0x76eaff, 0xbd91d6,  .33, .94, 139],
  kasuga:    [0x8c9bfb, 0x5e3548, 0xff9329, 0x443367,  .27, .76,  83],
  zojoji:    [0xcce4ff, 0x7397ca, 0x87caff, 0xc7d9fc,  .51, .76, 113]
};
function separarPlanos(st, o, id, fill) {
  const perfil = contraluz[id];
  if (!perfil || !o.fog || !jardin || localStorage.kFzPlanos === '0') return false;
  const TH = T(), s = st.s, [alto,bajo,filo,aire,altura,potencia,fondo] = perfil;
  const [x,,z] = o.sunPos || [12,24,10];
  const radio = Math.hypot(x,z) || 1;
  // Una ligera separación lateral evita dos haces exactamente opuestos.
  fill.position.set(-x-z*.32,radio*altura,-z+x*.32);
  fill.color.lerp(new TH.Color(filo), .72);
  fill.intensity = potencia;
  s.traverse(l => {
    if (!l.isHemisphereLight) return;
    l.color.lerp(new TH.Color(alto), .38);
    l.groundColor.lerp(new TH.Color(bajo), .44);
  });
  s.fog.color.lerp(new TH.Color(aire), .47);
  const fin = o.fog[2];
  // Sin filtros ni pasadas adicionales. A partir de una vista general se
  // amplía el plano despejado para incluir al grupo entero. En el mapa
  // la niebla pertenece a la consulta hasta que vuelve el turno.
  const enfocar = () => {
    if (st.s !== s || st.dofOff || G.FZ_CURM) return;
    const d = st.cam.position.distanceTo(st.camAt);
    const t = Math.max(0,Math.min(1,(d-12)/24));
    const general = t*t*(3-2*t);
    s.fog.near = d + 4.5 + general * 13;
    const pulso=s.userData.festival?.pulso.value||0;
    s.fog.far = d + fondo*(1-.14*pulso) + general * (Math.max(fin,fondo) - fondo);
  };
  enfocar();
  st.upd.push(enfocar);
  return true;
}
const matiz = (st, S, fill, sun) => {
  const s = st.s, tono = reflejos[G.FZ_BOARDS?.[S.bi]?.id];
  if (!jardin || !tono) return;
  const TH = T(), base = fill.intensity;
  fill.color.lerp(new TH.Color(tono[0]), .42);
  if (s.fog) s.fog.color.lerp(new TH.Color(tono[1]), .13);
  if (!brisa) return;
  const indice=()=>Math.min(1,Math.max(0,((S.round||1)-1)/Math.max(1,(S.rounds||10)-1)));
  const clave=sun?.color?.clone(),rebote=new TH.Color(tono[0]);
  const luz=s.userData.ocaso={value:new Float32Array([rebote.r,rebote.g,rebote.b,indice()])};
  let fase = 0;
  st.upd.push((t, dt) => {
    if (st.s !== s || !dt || G.FZ_CURM) return;
    // Las rondas desplazan el color de la luz rasante hacia el horizonte
    // de cada mundo. Al cargar una partida se restaura el punto exacto.
    const ocaso=luz.value;
    ocaso[3]+=(indice()-ocaso[3])*Math.min(.07,.53*dt);
    if(clave)sun.color.copy(clave).lerp(rebote,.28*ocaso[3]);
    fase += Math.min(.05, dt) * 2 * Math.PI / tono[2];
    fill.intensity = base * (1 + .24*luz.value[3] + .085 * Math.sin(fase) + .028 * Math.sin(fase * 2.4));
  });
};
// Las fiestas del cielo. Una pieza propia por paisaje, repetida en un solo
// lote. Cantidad, escala, duración, rebote, bruma y tres tintes del papel.
const festivales = {
  sensoji:   [ 9, .86, 8.5, 0xffb968, 0xffcada, [0xf0322e,0xff9131,0xea3856]],
  chureito:  [ 5, 1.14,8.1, 0xffbfe6, 0xa4ceff, [0xef3b4c,0x1579cc,0x00b59e]],
  katsuoji:  [ 7, 1.01,7.8, 0xffbe62, 0xff9078, [0xe72037,0xfa7938,0x822d55]],
  kinkakuji: [ 5, 1.11,8.4, 0xffd165, 0xffe5ae, [0xffbe19,0xf78825,0xfeec70]],
  ginkakuji: [ 4, 1.14,9.4, 0xb6faff, 0xa8baff, [0x52ceed,0xa695fd,0x5ce4cb]],
  yasaka:    [ 6,  .93,7.2, 0xff9843, 0xf097bc, [0xf63836,0xff7624,0xb52c61]],
  nara:      [13,  .87,8.9, 0xf3ff7e, 0xaeeacf, [0xfe9c26,0x70ce52,0x02beab]],
  shibuya:   [ 5, 1.05,7.1, 0x57fbff, 0x966ae8, [0xf33896,0x16dbed,0x9953fc]],
  kasuga:    [ 5, 1.19,9.1, 0xffc682, 0x8080e9, [0xffaf36,0xffdc79,0x5fecea]],
  zojoji:    [ 9,  .94,9.6, 0x77ecff, 0xb6affc, [0x6cefff,0x8891ff,0xe292ff]]
};
function papelDeFiesta(id) {
  const TH=T(), P=[], C=[], A=[], color=new TH.Color(), tau=Math.PI*2;
  const oro=0xffc23d, luz=0xfff3bf, tinta=0x272140, nieve=0xfffbf0, rojo=0xd93634;
  const seda='seda', cobre=0xc45f18, laca=0x641e34;
  // El parámetro de flexión vale cero en el cuerpo rígido. Se fija al
  // borde de cada pieza articulada en el espacio local de su bisagra.
  let modo=0;
  function vert(p,c,tono=1){
    P.push(p[0],p[1],p[2]);
    color.set(c===seda?0xffffff:c);
    C.push(color.r*tono,color.g*tono,color.b*tono,c===seda?1:0);
    A.push(modo);
  }
  function tri(a,b,c,t,u=t,v=t){vert(a,t);vert(b,u);vert(c,v);}
  function quad(a,b,c,d,t,u=t){tri(a,b,c,t,t,u);tri(c,d,a,u,u,t);}
  function disco(x,y,z,rx,ry,c,n=14,centro=c){
    const p=i=>[x+rx*Math.cos(tau*i/n),y+ry*Math.sin(tau*i/n),z];
    for(let i=0;i<n;i++)tri([x,y,z+.009],p(i),p(i+1),centro,c,c);
  }
  function hilo(x,y,X,Y,z,r,c){
    const l=Math.hypot(X-x,Y-y)||1,dx=(Y-y)*r/l,dy=(x-X)*r/l;
    quad([x-dx,y-dy,z],[x+dx,y+dy,z],[X+dx,Y+dy,z],[X-dx,Y-dy,z],c);
  }
  function bloque(x,y,z,a,h,c){
    quad([x-a,y-h,z],[x+a,y-h,z],[x+a,y+h,z],[x-a,y+h,z],c);
  }
  function estrella(x,y,z,r,c){
    for(let i=0;i<4;i++){
      const a=i*tau/4,dx=Math.cos(a)*r,dy=Math.sin(a)*r;
      tri([x+dx,y+dy,z],[x-dy*.23,y+dx*.23,z],[x+dy*.23,y-dx*.23,z],c,nieve,nieve);
    }
  }
  // Cuerpo de revolución: anillos con lomo iluminado y sombra en la base.
  function gajos(perfil,horizontal=false){
    const n=id==='sensoji'?10:14;
    const punto=([h,r],k)=>{
      const a=tau*(k/n-.25),u=Math.cos(a)*r,v=Math.sin(a)*r;
      return horizontal?[h,u,v]:[u,h,v];
    };
    for(let j=1;j<perfil.length;j++)for(let k=0;k<n;k++){
      const a=perfil[j-1],b=perfil[j],tono=.54+.44*Math.sin((k+.5)*Math.PI/n);
      for(const [f,i] of [[a,k],[a,k+1],[b,k+1],[a,k],[b,k+1],[b,k]])
        vert(punto(f,i),b[2],tono);
    }
  }
  function cintas(x,y,z,n){
    modo=id==='katsuoji'?5:2;
    for(let k=0;k<n;k++){
      const l=(k-(n-1)/2)*.11;
      for(let j=0;j<7;j++){
        const p=(i,d)=>[x+d*.042+(l+.07*Math.sin(i*.8+k))*Math.min(1,i*.62),
          y-i*.15,z+.06*Math.sin(i+k)*Math.min(1,i)];
        quad(p(j,-1),p(j,1),p(j+1,1),p(j+1,-1),k%2?oro:seda,j===6?luz:k%2?oro:seda);
      }
    }
    modo=0;
  }
  switch(id){
    case 'sensoji': { // Chōchin de papel plegado, flor de cinco pétalos y fleco.
      const perfil=[[-.62,.24,tinta],[-.53,.25,tinta],[-.49,.29,oro]];
      for(let j=0;j<11;j++){
        const h=(j-5)*.09,r=.52-.21*(h/.5)**2;
        perfil.push([h,r,seda],[h+.012,r+.012,j%2?seda:rojo]);
      }
      perfil.push([.51,.25,oro],[.59,.24,tinta],[.61,0,tinta]);
      gajos(perfil);
      disco(0,0,.54,.266,.266,oro,20);
      disco(0,0,.55,.235,.235,laca,20);
      for(let j=0;j<5;j++)disco(.112*Math.sin(j*tau/5),.112*Math.cos(j*tau/5),.57,.074,.074,luz,9);
      disco(0,0,.60,.058,.058,oro,8);
      cintas(0,-.56,0,3);
      break;
    }
    case 'chureito': { // Koinobori. Escamas pintadas sobre el lomo cilíndrico.
      modo=1;
      gajos([[-1,.19,seda],[-.62,.28,seda],[.05,.368,seda],[.42,.39,seda],[.54,.39,luz],
        [.58,.388,oro],[.92,.335,seda],[.96,.34,nieve],[1,.34,oro],[1.015,0,tinta]],true);
      for(const lado of [-1,1]){
        tri([-1,.17*lado,0],[-1.54,.43*lado,.03],[-1.32,0,.08],seda,luz,seda);
        tri([-1,.17*lado,0],[-1.32,0,.08],[-.91,0,.15],seda,seda,oro);
      }
      for(let j=0;j<5;j++){
        const x=.3-.244*j,r=.389-.021*j;
        for(let k=-1;k<=1;k++){
          const y=k*r*.49,z=Math.sqrt(r*r-y*y)+.024;
          disco(x,y,z,.126,.092,j%2?luz:nieve,9);
          disco(x+.035,y,z+.013,.122,.087,seda,9);
        }
      }
      disco(.728,.056,.395,.142,.142,luz); disco(.734,.057,.41,.11,.11,tinta);
      disco(.754,.106,.43,.037,.039,nieve,9);
      tri([.36,-.12,.39],[-.08,-.40,.49],[.14,-.08,.48],oro,seda,luz);
      break;
    }
    case 'katsuoji': { // Cometas de la victoria. Daruma y dos lazos de cola.
      for(const s of [-1,1]){
        tri([0,1,0],[.82*s,.16,0],[0,.05,.32],seda,oro,seda);
        tri([0,.05,.32],[.82*s,.16,0],[0,-.86,.02],seda,rojo,laca);
        hilo(0,1,.82*s,.16,.01,.026,luz);hilo(.82*s,.16,0,-.86,.02,.023,oro);
      }
      disco(0,.15,.34,.48,.414,seda,18);disco(0,.21,.36,.388,.27,luz,18);
      for(const s of [-1,1]){
        disco(.16*s,.22,.39,.079,.085,tinta,11);
        disco(.16*s-.02,.252,.404,.021,.021,nieve,7);
        hilo(.065*s,.31,.28*s,.385,.41,.036,tinta);
        hilo(.054*s,.10,.244*s,.032,.41,.029,laca);
        hilo(.07*s,-.21,.164*s,-.42,.36,.029,oro);
      }
      cintas(0,-.82,.02,2);
      break;
    }
    case 'kinkakuji': { // Fénix de pan de oro. Abanico de plumas articulado.
      modo=3;
      for(const s of [-1,1]) for(let j=0;j<7;j++){
        const u=j/6, a=[.06*s,.14-.31*u,.08];
        const x=s*(1.26-.62*u*u), y=.72-1.11*u;
        const l=[x,y,.27-.19*u], b=[.32*s,.12-.55*u,.19];
        const f=[.87*x,y-.135,.02];
        tri(a,l,b,rojo,luz,seda);tri(b,l,f,oro,luz,j%2?cobre:rojo);
        tri(a,f,b,seda,cobre,oro);
      }
      modo=2;
      for(let j=-2;j<=2;j++){
        const punta=[j*.27,-1.22+.12*Math.abs(j),-.06];
        tri([-.14,-.11,.04],punta,[.14,-.11,.04],oro,j%2?rojo:luz,seda);
      }
      modo=0;
      gajos([[-.39,0,oro],[-.12,.165,seda],[.18,.13,luz],[.35,.075,oro],[.45,.13,seda],[.55,.02,luz]]);
      tri([0,.49,.08],[-.135,.79,0],[.05,.50,.06],rojo,oro,rojo);
      tri([.03,.45,.17],[.28,.39,.13],[.04,.365,.17],cobre,luz,oro);
      disco(.048,.46,.17,.032,.032,tinta,8);
      break;
    }
    case 'ginkakuji': { // Barcas de luna. Vela de seda, casco de plata y conejo.
      for(let i=0;i<12;i++){
        const p=(k,r)=>{const x=k/6-1;return [x,-.15+.49*x*x-r*.32*(1-x*x),r*.13];};
        quad(p(i,0),p(i+1,0),p(i+1,1),p(i,1),nieve,seda);
      }
      hilo(-.4,.04,-.4,1,.08,.021,oro);
      tri([-.40,1,.1],[.22,.18,.24],[-.40,.05,.10],nieve,seda,seda);
      for(const s of [-1,1])disco(.39+.09*s,.37,.18,.054,.198,nieve,10);
      disco(.39,.16,.23,.205,.173,nieve); disco(.45,.19,.248,.035,.036,laca,9);
      estrella(-.16,.43,.245,.123,luz);estrella(.79,.66,0,.11,nieve);
      break;
    }
    case 'yasaka': { // Tambores de fiesta con tres remolinos y llamas.
      for(let i=0;i<14;i++){
        const a=i*tau/14, p=(r,b,z)=>[Math.cos(a+b)*r,Math.sin(a+b)*r,z];
        tri(p(.59,0,0),p(1.04,.54,.12),p(.64,.32,0),seda,oro,rojo);
        tri(p(.62,.05,.08),p(.86,.36,.13),p(.61,.29,.07),oro,luz,seda);
        disco(...p(.625,0,.23),.044,.044,luz,7);
      }
      disco(0,0,.06,.716,.716,seda,28);disco(0,0,.10,.58,.58,tinta,26);
      disco(0,0,.14,.50,.50,luz,26,nieve);
      for(let j=0;j<3;j++){
        const a=j*tau/3, p=(k,r)=>[Math.sin(a+k)*r,Math.cos(a+k)*r,.19];
        disco(...p(0,.255),.132,.132,laca,12);
        for(let i=0;i<6;i++)quad(p(i*.24,.136+i*.04),p(i*.24,.394),p((i+1)*.24,.394),p((i+1)*.24,.176+i*.04),laca);
      }
      break;
    }
    case 'nara': { // Bandada de mariposas. Nervios oscuros y ocelos de dos tonos.
      modo=3;
      for(const s of [-1,1]){
        for(const h of [1,-1]){
          const centro=[s*.38,h*.17,.14];
          for(let j=0;j<12;j++){
            const p=(i,k)=>[s*(.38+.39*k*Math.cos(i*tau/12)),h*(.19+.28*k*Math.sin(i*tau/12)+.14*k*Math.cos(i*tau/12)),.04];
            tri(centro,p(j,.92),p(j+1,.92),luz,seda,j%3?tinta:seda);
            quad(p(j,.92),p(j,1.06),p(j+1,1.06),p(j+1,.92),tinta);
          }
          disco(.56*s,h*.26,.17,.089,.082,tinta,8);
          disco(.56*s,h*.26,.19,.053,.043,luz,8);
        }
        hilo(0,.13,.14*s,.35,.1,.014,tinta);
      }
      modo=0;disco(0,0,.16,.05,.232,tinta,10);
      break;
    }
    case 'shibuya': { // Tren de neón, vagones con orejas y ventanas encendidas.
      bloque(0,0,.02,1.08,.41,tinta);bloque(0,.02,.04,1.04,.357,seda);
      bloque(0,.06,.06,1.04,.228,tinta);bloque(0,-.24,.08,1.12,.032,nieve);
      for(const s of [-1,1]){
        tri([.68*s,.35,.04],[.99*s,.68,.045],[.98*s,.35,.04],luz,seda,seda);
        disco(.76*s,-.4,.13,.129,.128,tinta,12);disco(.76*s,-.4,.144,.07,.07,seda,10);
        disco(.185*s,.078,.16,.061,.079,nieve,10);
        for(let j=0;j<2;j++){
          bloque((.52+.31*j)*s,.06,.088,.116,.148,j?luz:0x92eeff);
          hilo((.47+.31*j)*s,-.062,(.54+.31*j)*s,.175,.11,.02,nieve);
        }
        hilo(0,.013,.068*s,-.046,.16,.017,luz);
      }
      hilo(-1.08,-.48,1.08,-.48,.016,.022,seda);
      break;
    }
    case 'kasuga': { // Silueta del mensajero de Kasuga dibujada en estrellas.
      const nodos=[[-.82,.18],[-.48,.07],[-.26,.22],[.22,.2],[.45,.56],[.72,.47],
        [.46,.35],[.3,-.07],[-.23,-.13],[-.48,.07]];
      const hileras=[nodos,[[.45,.56],[.39,.82],[.21,.96]],[[.39,.82],[.57,.92]],
        [[.39,.74],[.14,.81]],[[.3,-.07],[.6,-.13],[.88,-.38]],
        [[.2,-.07],[.47,-.33],[.4,-.55]],[[-.23,-.13],[-.52,-.39],[-.74,-.43]],
        [[-.4,.02],[-.72,-.13],[-.94,-.07]]];
      tri([-.48,.07,0],[-.26,.22,.14],[.3,-.07,0],cobre,seda,cobre);
      tri([-.48,.07,0],[.3,-.07,0],[-.23,-.13,.12],seda,cobre,oro);
      tri([-.26,.22,.14],[.22,.2,.14],[.3,-.07,0],seda,oro,cobre);
      tri([.22,.2,.1],[.45,.56,.11],[.3,-.07,.1],oro,luz,seda);
      tri([.45,.56,.11],[.72,.47,.16],[.46,.35,.11],oro,seda,luz);
      hileras.forEach((fila,j)=>{
        if(j>=4) modo=j+2;
        fila.forEach(([x,y],i)=>{
          if(i)hilo(...fila[i-1],x,y,.19,.019,luz);
          estrella(x,y,.23,i%3 ? .069 : .111,nieve);
        });
      });
      break;
    }
    case 'zojoji': { // Ruedas de cristal. Cristales biselados en seis radios.
      for(let j=0;j<6;j++){
        const a=tau*j/6, p=(r,d,z)=>[r*Math.cos(a)-d*Math.sin(a),r*Math.sin(a)+d*Math.cos(a),z];
        for(const s of [-1,1]){
          tri(p(0,0,.23),p(.36,s*.18,.05),p(1,0,.17),luz,seda,s>0?nieve:seda);
          for(const r of [.45,.63])quad(p(r,0,.12),p(r+.12,0,.13),p(r+.27,s*.20,.10),p(r+.17,s*.21,.08),seda,nieve);
        }
        estrella(...p(.86,0,.2),.089,nieve);
      }
      disco(0,0,.27,.136,.136,seda,6,nieve);
      break;
    }
  }
  // En la tercera visita se revela una edición de gala. Los destellos
  // pertenecen a la misma malla y al mismo programa desde el inicio.
  modo=4;
  for(let j=0;j<5;j++)estrella(-.51-j*.31,.52*Math.sin(4.36*j+.31),-.37,.066+.019*(j%2),luz);
  const g=new TH.BufferGeometry();
  g.setAttribute('position',new TH.Float32BufferAttribute(P,3));
  g.setAttribute('tinta',new TH.Float32BufferAttribute(C,4));
  g.setAttribute('rama',new TH.Float32BufferAttribute(A,1));
  return g;
}

// Dos bancos de bruma con alturas y velocidades distintas. Son anillos
// en el mundo, así solo velan el paisaje que queda detrás de cada capa.
function nieblaDeFiesta(st,estado,sol) {
  const TH=T(),P=[],A=[];
  for(const [r,h,ancho,alfa] of [[17,1.2,2.6,.15],[36,3.4,5.5,.24]]){
    for(let j=0;j<48;j++) for(const k of [-1,1]){
      for(const [n,f] of [[j,0],[j,k],[j+1,k],[j,0],[j+1,k],[j+1,0]]){
        const a=n*Math.PI/24;
        P.push(r*Math.cos(a),h+f*ancho,r*Math.sin(a));
        A.push(a,f?0:alfa);
      }
    }
  }
  const g=new TH.BufferGeometry();
  g.setAttribute('position',new TH.Float32BufferAttribute(P,3));
  g.setAttribute('banco',new TH.Float32BufferAttribute(A,2));
  const faro=new TH.Vector2(sol[0],sol[2]).normalize();
  const mat=new TH.ShaderMaterial({transparent:true,depthWrite:false,side:TH.DoubleSide,
    uniforms:{uSol:{value:faro},uHora:estado.hora,uPulso:estado.pulso,
      uAire:{value:estado.aire},uLuz:{value:estado.luz},uDistancia:{value:0}},
    vertexShader:`
      attribute vec2 banco;
      uniform float uHora,uPulso,uDistancia;
      uniform vec2 uSol;
      uniform vec3 uAire,uLuz;
      varying vec4 vVelo;
      void main(){
        vec3 p=position;
        vec2 dir=normalize(p.xz);
        float rumbo=max(0.,dot(uSol,dir));
        float lejos=step(25.,length(p.xz));
        float onda=sin(banco.x*5.+uHora*.15+lejos*3.);
        p.xz+=dir*uDistancia;
        p.y+=onda*(.56+lejos)+.72*sin(banco.x*3.-uHora*.09)+uPulso*.87;
        float oro=rumbo*rumbo*(.39+.33*uPulso);
        vec3 aire=mix(mix(uAire,vec3(1.),.25),uLuz,oro);
        vVelo=vec4(aire,banco.y*(.83+.15*onda+.63*uPulso));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec4 vVelo;
      void main(){
        gl_FragColor=vVelo;
        #include <colorspace_fragment>
      }`});
  mat.forceSinglePass=true;
  const m=new TH.Mesh(g,mat);
  m.name='fz-bruma';m.frustumCulled=false;m.renderOrder=4;
  st.s.add(m);
  return m;
}
function figurasDeFiesta(st,estado,perfil,id) {
  const TH=T(),g=papelDeFiesta(id);
  const mat=new TH.ShaderMaterial({side:TH.DoubleSide,transparent:true,depthWrite:true,
    uniforms:{uHora:estado.hora,uPulso:estado.pulso,uLuz:{value:estado.luz},uMarcha:{value:1},uGala:{value:0},
      uPlano:{value:0}},
    vertexShader:`
      attribute vec4 tinta;
      attribute float rama;
      uniform float uMarcha,uGala,uPlano;
      uniform float uHora,uPulso;
      uniform vec3 uLuz;
      varying vec3 vTinta;
      varying float vFondo;
      void main(){
        vec3 p=position;
        float fase=uHora*4.2+instanceMatrix[3].y;
        if(rama==1.) {
          // Las carpas ondean desde la boca hacia la cola.
          float cola=1.-smoothstep(-1.49,.9,p.x);
          p.y+=sin(fase+p.x*2.3)*cola*.13;
          p.z+=cos(fase+p.x*2.3)*cola*.28;
        } else if(rama==2. || rama==5.) {
          float libre=max(0.,(rama==5. ? -.82 : -.56)-p.y);
          p.x+=sin(fase+p.y*2.4)*libre*.20;
          p.z+=cos(fase+p.y*2.4)*libre*.13;
        } else if(rama==3.) {
          // Ala rígida con el eje de giro en la línea del pecho.
          float a=.69*sin(fase);
          vec2 bisagra=vec2(.06*sign(p.x),.08);
          vec2 ala=p.xz-bisagra;
          float c=cos(a),s=sin(a)*sign(p.x);
          p.xz=bisagra+vec2(ala.x*c-ala.y*s,ala.y*c+ala.x*s);
        } else if(rama==4.) {
          p.x-=.3+.25*cos(fase);
          p.y+=.28*sin(fase+p.x*1.6);
          p*=uGala;
        } else if(rama>5.) {
          // Las constelaciones conservan la distancia entre las estrellas
          // al recoger las patas delanteras durante el salto.
          vec2 raiz=rama==6. ? vec2(.30,-.07) : rama==7. ? vec2(.20,-.07) :
            rama==8. ? vec2(-.23,-.13) : vec2(-.40,.02);
          vec2 pata=p.xy-raiz;
          float angulo=.26*sin(uHora*4.92+instanceMatrix[3].z*2.88+3.14*rama);
          float c=cos(angulo),s=sin(angulo);
          p.xy=raiz+vec2(c*pata.x-s*pata.y,s*pata.x+c*pata.y);
        }
        vec3 pigmento=tinta.rgb;
        #ifdef USE_INSTANCING_COLOR
          pigmento*=mix(vec3(1.),instanceColor,tinta.a);
        #endif
        vTinta=pigmento*(.91+.09*p.y)+uLuz*(.04+.11*uPulso)*max(0.,p.y);
        // Al girar hacia un extremo del desfile, retirar solamente la
        // pieza que quede demasiado cerca del plano de los personajes.
        float z=-(modelViewMatrix*instanceMatrix[3]).z;
        vFondo=smoothstep(uPlano+.55,uPlano+2.4,z);
        p.x*=uMarcha;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform float uPulso;
      varying vec3 vTinta;
      varying float vFondo;
      void main(){
        if(vFondo<.001) discard;
        gl_FragColor=vec4(vTinta,uPulso*vFondo);
        #include <colorspace_fragment>
      }`});
  mat.forceSinglePass=true;
  const m=new TH.InstancedMesh(g,mat,perfil[0]);
  m.name='fz-panorama';m.visible=false;m.frustumCulled=false;m.renderOrder=5;
  m.instanceMatrix.setUsage(TH.DynamicDrawUsage??35048);
  m.setColorAt(0,estado.luz); // Reservar el atributo antes del primer turno.
  st.s.add(m);
  return m;
}
// El contador local solo cambia al ver una fiesta real. No depende de
// los dados ni avanza al entrar en una vista previa o en una prueba.
const visitasDeFiesta=Object.create(null);
function siguienteFiesta(id) {
  const clave='kFzEstacion_'+id;
  let n=visitasDeFiesta[id]||0;
  try { n=Number(localStorage[clave])||n; } catch(e){}
  n=Number.isSafeInteger(n)&&n>=0?n%360:0;
  visitasDeFiesta[id]=n+1;
  try { localStorage[clave]=n+1; } catch(e){}
  return n;
}
function panorama(st,S,id,fill,sol) {
  const perfil=festivales[id];
  if(!perfil || !brisa || localStorage.kFzPanorama==='0' ||
     window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)return;
  const TH=T(), s=st.s;
  const [n,tam,segundos,reflejo,bruma,tintes]=perfil;
  const estado=s.userData.festival={
    hora:{value:0},pulso:{value:0},viento:{value:new Float32Array(4)},
    luz:new TH.Color(reflejo),aire:new TH.Color(bruma),variante:0
  };
  const niebla=nieblaDeFiesta(st,estado,sol||[12,24,10]);
  const grupo=figurasDeFiesta(st,estado,perfil,id), pieza=new TH.Object3D();
  const cenit=s.children.find(o=>o.isHemisphereLight);
  // El cielo tiñe el rebote incluso entre celebraciones.
  fill.color.lerp(estado.luz,.10);
  if(cenit) cenit.groundColor.lerp(estado.aire,.085);
  if(s.fog) s.fog.color.lerp(estado.aire,.11);
  const cielo=cenit?.color.clone(),suelo=cenit?.groundColor.clone();
  const borde=fill.color.clone(),fog=s.fog?.color.clone(), color=new TH.Color();
  const rumbo=new TH.Vector3(),vista=new TH.Vector3(),centro=new TH.Vector3();
  const viento=estado.viento.value, tau=Math.PI*2;
  const paso=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
  let visita, serie=0, ronda=0, t=-1, espera=0, signo=1, ancho=1, duracion=0, tono=0;
  function luz(k) {
    estado.pulso.value=k;
    fill.color.copy(borde).lerp(estado.luz,k*.52);
    if(cenit) {
      cenit.color.copy(cielo).lerp(estado.aire,k*.29);
      cenit.groundColor.copy(suelo).lerp(estado.luz,k*.24);
    }
    if(fog && s.fog) s.fog.color.copy(fog).lerp(estado.aire,.41*k);
  }
  function fin(){
    if(t<0)return;
    grupo.visible=false;t=-1;viento[3]=0;luz(0);
  }
  function inicia(d) {
    if(visita==null)visita=siguienteFiesta(id);
    ronda=S.round;t=0;espera=0;
    const v=estado.variante=(visita+serie++)%6;
    const gala=visita>=2 && v%3===2;
    signo=v%2===0?1:-1;tono=Math.floor(v/2);
    duracion=segundos*(.94+.055*(v%3));
    const fov=st.cam.fov*Math.PI/180;
    const eje=Math.atan2(st.camAt.y-st.cam.position.y,d);
    const distancia=Math.min(11,5+.34*d);
    // Elegir el plano una sola vez. Las figuras mantienen la perspectiva
    // al girar la cámara y nunca se dibujan por delante de los jugadores.
    rumbo.copy(vista);
    centro.copy(st.camAt).addScaledVector(rumbo,distancia);
    const escala=Math.min(2.6,Math.max(.68,(d+distancia)*Math.tan(fov*.5)/5.2));
    const alto=st.cam.position.y+(d+distancia)*Math.tan(eje+.265*fov);
    centro.y=Math.max(st.camAt.y+.92,alto);
    grupo.position.copy(centro);
    grupo.rotation.y=Math.atan2(-rumbo.x,-rumbo.z);
    grupo.scale.setScalar(escala);
    ancho=Math.min(10,Math.max(2.6,st.cam.aspect*5.2));
    const especial=id==='kinkakuji'?0xff5231:0xffd448;
    for(let i=0;i<n;i++){
      color.set(gala&&!i?especial:tintes[(i+v)%3]);
      if(v>=3) color.lerp(i%2?estado.luz:estado.aire,.22);
      grupo.setColorAt(i,color);
    }
    grupo.instanceColor.needsUpdate=true;
    grupo.material.uniforms.uMarcha.value=signo;
    grupo.material.uniforms.uGala.value=gala?1:0;
    viento[0]=-rumbo.z*signo;viento[1]=rumbo.x*signo;
    G.FZ_OIDO?.evento?.('paisaje',id);
  }
  function coreografia(u) {
    const recorrido=(u-.5)*(ancho*2+9), fase=t*1.5+tono*.85;
    for(let i=0;i<n;i++) {
      const par=i%2?1:-1, k=i/(n-1), q=i*2.4+fase;
      const arco=Math.sin(Math.PI*u),latido=Math.sin(q);
      let x=0,y=0,z=0,r=0,giro=.15*latido,m=1;
      switch(id){
        case 'sensoji': // El desfile asciende en dos hileras.
          x=(k-.5)*ancho*2.1+Math.sin(q*.6)*.52;
          y=3.8*(u-.52)+par*(.72+.32*latido)+.34*Math.cos(i);
          z=-1.6*Math.cos(i*.7);r=.11*latido;m=.75+.29*Math.cos(i*2);
          break;
        case 'chureito': // Banco de carpas a varias alturas.
          x=recorrido+Math.min(2.45,ancho*.42)-i*1.83;
          y=par*(.75+.32*latido)+.49*Math.sin(fase*.68-i*.85);
          z=-i*.33;r=.15*Math.sin(q*.7);m=(1.28-.14*i)*Math.min(1,.70+ancho*.084);
          break;
        case 'katsuoji': // Cometas en rombo que se separan y vuelven a reunirse.
          x=(k-.5)*(ancho*1.58+Math.cos(fase))+.78*Math.cos(fase*.6);
          y=par*.91+.52*latido+.74*(arco-.65);r=-.25+.24*Math.cos(q);
          z=-k*2;m=.68+.27*Math.cos(i);
          break;
        case 'kinkakuji': // El fénix abre una V sobre el pabellón.
          x=.48*recorrido+par*Math.ceil(i/2)*(2.35+.33*arco);
          y=(i?-.19:.52)+.42*Math.cos(fase-i*.66)+.35*(1-arco);
          z=-i*.55;r=-.20+.18*latido;m=i ? .78-.045*i : 1.22;
          break;
        case 'ginkakuji': // Barcas de plata remontando una ola.
          x=recorrido+3.12-i*2.69;
          y=.68*latido+.26*par;z=-i*.64;r=.17*Math.cos(q);m=1.04-.095*i;
          break;
        case 'yasaka': // Fila alterna de tambores giratorios.
          x=(k-.5)*ancho*1.8+.39*recorrido;
          y=.69*par+.37*latido;z=-arco*i*.26;r=par*(t*.62+i);m=.95+.12*latido;
          break;
        case 'nara': // Dos espirales de mariposas a contraluz.
          x=.55*recorrido+Math.cos(q*.47)*(1.6+2.8*k);
          y=.85*Math.sin(q*.47)+latido*.46;z=-1.6+1.7*Math.cos(q);
          r=.48*Math.cos(q*.47);m=.53+.47*(1-k);
          break;
        case 'shibuya': // Convoy en una curva elevada, sin huecos entre coches.
          x=recorrido*1.23+4.44-i*2.22;
          y=.48*Math.sin(x*.32+tono);r=.154*Math.cos(x*.32+tono);giro=0;
          break;
        case 'kasuga': // Los ciervos saltan de estrella en estrella.
          x=recorrido+3.34-i*2.38;
          y=.46*(1-Math.cos(4.92*t-i*1.44))-.35+par*.39;
          z=-i*.5;r=.17*Math.sin(4.92*t-i*1.44);m=1.17-.10*i;
          break;
        case 'zojoji': // Manto de cristales que baja en tres planos.
          x=(k-.5)*ancho*2.2+.62*Math.sin(q*.7);
          y=(.52-u)*3.7+par*.84+.38*latido;z=-i*.31;
          r=i+t*par*.43;m=.54+.48*Math.abs(Math.sin(i+1));
          break;
      }
      // El cambio de recorrido depende de la visita. El rostro de cada
      // modelo sigue orientado hacia la cámara incluso al invertir la marcha.
      y+=.38*Math.sin(u*tau+tono)*tono*.5;
      pieza.position.set(x*signo,y,z);
      pieza.rotation.set(.08*Math.sin(q),giro,r*signo,'YXZ');
      pieza.scale.setScalar(tam*m);
      pieza.updateMatrix();grupo.setMatrixAt(i,pieza.matrix);
    }
    grupo.instanceMatrix.needsUpdate=true;
  }
  st.upd.push((_,dt)=>{
    if(!dt)return;
    if(st.s!==s || G.FZ_CURM || st.free || st.dofOff || st.render2 || S.consultaMapa) {
      niebla.visible=false;espera=0;fin();return;
    }
    dt=Math.min(.05,dt);
    const f=st.camAt,c=st.cam.position;
    vista.set(f.x-c.x,0,f.z-c.z);
    const d=vista.length();
    if(d<.01){fin();return;}
    vista.multiplyScalar(1/d);
    estado.hora.value+=dt;
    niebla.position.copy(f);
    niebla.material.uniforms.uDistancia.value=d;
    niebla.visible=true;
    if(t<0) {
      const turno=S.who===S.cur && S.pl?.[S.cur]?.obj && !S.test;
      // El primer turno, varios encuentros espaciados y la última ronda.
      if(!turno || !S.round || (ronda && S.round-ronda<2) ||
         (ronda && S.round!==S.rounds && (S.round===S.rounds-1 || (S.round+(visita%3))%3!==1))) {
        espera=0;return;
      }
      espera+=dt;
      if(espera<.82)return;
      inicia(d);
    }
    t+=dt;
    const u=t/duracion;
    if(u>=1){fin();return;}
    // Se disuelve si la cámara avanza hasta el plano o gira en otra dirección.
    const fondo=(centro.x-f.x)*vista.x+(centro.z-f.z)*vista.z;
    const k=paso(u/.17)*paso((1-u)/.21)*paso((fondo-1.8)/3)*paso((vista.dot(rumbo)-.51)/.36);
    luz(k);
    viento[2]=f.x*viento[0]+f.z*viento[1]+(u-.5)*41;
    viento[3]=k;
    grupo.visible=k>.001;
    grupo.material.uniforms.uPlano.value=c.distanceTo(f);
    ancho+=(Math.min(10,Math.max(2.6,st.cam.aspect*5.2))-ancho)*(1-Math.exp(-dt*5));
    if(grupo.visible)coreografia(u);
  });
}

FX.mood = (st, S, o) => { const TH = T(), s = st.s; tick(st);
  const air = localStorage.kFzCielo !== '0', day = air && (o.sunI || 2.4) > 1.5;
  const perfil = air && estaciones[G.FZ_BOARDS?.[S.bi]?.id];
  if (perfil) o = { ...o, sky: perfil.sky };
  s.userData.estacion = perfil;
  if (perfil && localStorage.kFzAire !== '0') {
    const [x,y,z] = o.sunPos || [12,24,10];
    if (y > 0) s.userData.solTerreno = new TH.Vector2(x/y,z/y);
  }
  s.traverse(l => { if (l.isHemisphereLight) { l.color.set(o.hemi[0]); l.groundColor.set(o.hemi[1]); l.intensity = o.hemiI || 1.1; } });
  const sun = s.userData.sun; if (sun) { s.userData.sun = null; sun.color.set(o.sun); sun.intensity = o.sunI || 2.4; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; const sp = o.sunPos || [12, 24, 10]; if (air) boardShadow(st, sun, sp); else st.upd.push(() => { sun.position.set(st.camAt.x + sp[0], sp[1], st.camAt.z + sp[2]); sun.target.position.copy(st.camAt); }); }
  const fill = new TH.DirectionalLight(o.fill || 0x9fc8ff, o.fillI || .55); fill.position.set(-20, 14, -18); s.add(fill);
  if (o.fog) { s.fog.color.set(o.fog[0]); s.fog.near = o.fog[1]; s.fog.far = o.fog[2]; }
  const planos = perfil && separarPlanos(st, o, G.FZ_BOARDS[S.bi].id, fill);
  matiz(st, S, fill, sun);
  if (!planos && day && o.fog) {
    // Bruma detrás del foco. La vista general conserva la legibilidad de las casillas.
    const start = o.fog[1], end = o.fog[2];
    st.upd.push(() => {
      if (st.s !== s || st.dofOff) return; // La vista del mapa conserva su horizonte despejado.
      const d = st.cam.position.distanceTo(st.camAt);
      s.fog.near = Math.min(start, d + 6);
      s.fog.far = end + (start - s.fog.near) * .42;
    });
  }
  if (st.r.toneMappingExposure != null) st.r.toneMappingExposure = o.exp || 1.08;
  // cúpula de cielo con degradado, resplandor del sol y nubes pintadas
  const sk = o.sky, gl = o.glow || [.7, .62];
  const t = tex(1024, 512, (g, w, h) => {
    if (air) { paintSky(g, w, h, o, S.bi, day, perfil); return; }
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, sk[0]); gr.addColorStop(.5, sk[1]); gr.addColorStop(.62, sk[2]); gr.addColorStop(1, sk[2]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const rg = g.createRadialGradient(gl[0] * w, gl[1] * h, 0, gl[0] * w, gl[1] * h, h * .55); rg.addColorStop(0, o.sunGlow || 'rgba(255,244,214,.95)'); rg.addColorStop(.12, 'rgba(255,236,200,.45)'); rg.addColorStop(1, 'rgba(255,236,200,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 26; k++) { const x = Math.random() * w, y = h * rnd(.18, .55), r = rnd(30, 90); for (let j = 0; j < 6; j++) { const cg = g.createRadialGradient(x + j * r * .5, y + Math.sin(j) * r * .15, 0, x + j * r * .5, y, r * rnd(.5, .9)); cg.addColorStop(0, o.cloud || 'rgba(255,255,255,.55)'); cg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = cg; g.fillRect(x - r * 2, y - r, r * 6, r * 2); } } });
  if (air) t.wrapS = 1000; // RepeatWrapping en el Three recortado
  const dome = new TH.Mesh(new TH.SphereGeometry(320, 32, 16), new TH.MeshBasicMaterial({ map: t, side: TH.BackSide, fog: false, depthWrite: false }));
  dome.rotation.y = -Math.PI / 2; s.add(dome); s.background = null;
  const giro = {value:.25};
  st.upd.push(tt => {
    dome.position.copy(st.cam.position);
    if (!perfil) dome.rotation.y = -Math.PI / 2 + tt * .002;
    // Los cielos con un sol pintado tienen orientación fija. El estanque
    // comparte ese ángulo en vez de calcularlo de nuevo a partir del reloj.
    giro.value = -dome.rotation.y / (2*Math.PI);
  });
  s.userData.boardSky = air;
  if(perfil) panorama(st,S,G.FZ_BOARDS[S.bi].id,fill,o.sunPos);
  if (air) cielosDeAgua.set(s, { mapa: t, cielo: o, giro, ocaso:s.userData.ocaso, fiesta:s.userData.festival });
  FX.vignette(st, o.grade);
};
// Regreso desde el minijuego. El lienzo ya está en memoria y pertenece
// a este tablero. Solo se copia una franja, sin leer píxeles de la GPU.
FX.regreso = () => {
  const s=G._fz?.(), b=G.FZ_BOARDS?.[s?.bi];
  if (!s?.board || !b || s.st?.dead || s.st?.rescate ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
  const mapa=cielosDeAgua.get(s.board)?.mapa?.image;
  const perfil=estaciones[b.id];
  if(!perfil || !mapa?.width)return;
  const panel=document.createElement('div');
  panel.className='fz-pais';
  const lienzo=document.createElement('canvas');
  lienzo.width=864;lienzo.height=173;
  const ctx=lienzo.getContext('2d');
  if(!ctx)return;
  ctx.drawImage(mapa,80,112,864,173,0,0,864,173);
  panel.style.setProperty('--fz-niebla',perfil.fondo);
  panel.style.setProperty('--fz-cenit',perfil.sky[0]);
  const titulo=document.createElement('strong'), motivo=document.createElement('span');
  titulo.textContent=b.n;
  motivo.textContent=s.round>=s.rounds?'Gran final':'Ronda '+(s.round+1)+' de '+s.rounds;
  panel.append(lienzo,titulo,motivo);
  return panel;
};
// viñeta y tono de cine (una capa CSS barata encima del lienzo)
FX.vignette = (st, grade) => { const h = st.host; if (!h || h.querySelector('.fz-vig')) return; const d = document.createElement('div'); d.className = 'fz-vig';
  d.style.cssText = `position:absolute;inset:0;pointer-events:none;z-index:1;background:radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(20,10,30,.38) 100%)${grade ? ',' + grade : ''}`; if (getComputedStyle(h).position === 'static') h.style.position = 'relative'; h.appendChild(d); };

// ---------- viento: pasto, hojas y banderas se mecen ----------
const MATS = {};
const sinOla = {value:new Float32Array(4)};
// Todas las matas de una zona reciben la ráfaga en el mismo eje del
// mundo. La orientación aleatoria de las instancias no debe invertirla.
const sinBrisa = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
const brisa = localStorage.kFzAire !== '0' && !sinBrisa;
// Una única acuarela repetible por tablero. Semilla propia para que la
// ornamentación no altere las tiradas ni la distribución de la partida.
let follaje;
const hojas = () => {
  if (follaje) return follaje;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  if (!g) return null;
  let seed = 1287;
  const rnd = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  // En rojo, el relieve de cada hoja. En verde, la luz que atraviesa las
  // puntas. La misma muestra contiene las dos señales, sin otro mapa.
  g.fillStyle = '#800000'; g.fillRect(0, 0, 256, 256);
  const brote = (x,y,a,s) => {
    g.save(); g.translate(x,y); g.rotate(a); g.scale(s,s);
    for (const [angulo,l] of [[-.94,.74],[.83,.85],[-.16,1]]) {
      g.save(); g.rotate(angulo); g.scale(l,l);
      // La cara inferior cae en sombra. El nervio divide las dos caras.
      g.fillStyle = '#390000';
      g.beginPath(); g.moveTo(-3,2); g.quadraticCurveTo(3,13,23,0);
      g.quadraticCurveTo(9,-10,-3,2); g.fill();
      g.fillStyle = '#9d1000';
      g.beginPath(); g.moveTo(-1,0); g.quadraticCurveTo(7,8,22,-1);
      g.quadraticCurveTo(12,-5,-1,0); g.fill();
      g.fillStyle = '#df8400';
      g.beginPath(); g.moveTo(-1,0); g.quadraticCurveTo(8,-14,22,-1);
      g.quadraticCurveTo(12,-5,-1,0); g.fill();
      g.fillStyle = '#fff000';
      g.beginPath(); g.moveTo(7,-6); g.quadraticCurveTo(14,-9,22,-1);
      g.quadraticCurveTo(15,-6,7,-6); g.fill();
      g.restore();
    }
    g.restore();
  };
  for (let i=0; i<(G.FZ_FX2?.bosque ? 157 : 114); i++) {
    const x = 256*rnd(), y = 256*rnd(), a = rnd()*6.28, s = .55+rnd()*.71;
    for (const dx of [-256,0,256]) for (const dy of [-256,0,256]) {
      const u = x+dx, v = y+dy;
      if (u>=-32 && u<=288 && v>=-32 && v<=288) brote(u,v,a,s);
    }
  }
  // El canal azul queda reservado a los cerezos. Dibujar una roseta
  // con cinco pétalos hendidos, garganta y estambres. La suma solo
  // escribe azul y conserva el relieve de las demás especies en R y G.
  const sello = document.createElement('canvas');
  sello.width = sello.height = 32;
  const f = sello.getContext('2d');
  if (f) {
    f.translate(16,16);
    const rosa = f.createLinearGradient(0,0,0,-14);
    rosa.addColorStop(0,'#000025'); rosa.addColorStop(.61,'#0000b8'); rosa.addColorStop(1,'#0000ff');
    for (let j=0; j<5; j++) {
      f.rotate(Math.PI*.4); f.beginPath(); f.moveTo(0,0);
      f.bezierCurveTo(-4,-3,-9,-14,-1.6,-14);
      f.lineTo(0,-12); f.lineTo(1.6,-14);
      f.bezierCurveTo(9,-14,4,-3,0,0);
      f.fillStyle = rosa; f.fill();
    }
    f.fillStyle = '#000038'; f.beginPath(); f.arc(0,0,3.3,0,7); f.fill();
    f.fillStyle = '#0000dd';
    for (let j=0;j<5;j++) { f.rotate(Math.PI*.4); f.fillRect(-.8,2,1.6,1.6); }
    g.globalCompositeOperation = 'lighter';
    for (let i=0;i<41;i++) {
      const cx=256*rnd(), cy=256*rnd(), giro=rnd()*6.28;
      for (let j=0;j<3;j++) {
        const r=6+6*rnd(), a=giro+j*2.4, d=j?15+rnd()*4:0;
        const x=(cx+Math.cos(a)*d+256)%256, y=(cy+Math.sin(a)*d+256)%256;
        for (const dx of [-256,0,256]) for (const dy of [-256,0,256]) {
          if (x+dx < -r || x+dx > 256+r || y+dy < -r || y+dy > 256+r) continue;
          g.save(); g.translate(x+dx,y+dy); g.rotate(a);
          g.drawImage(sello,-r,-r,2*r,2*r); g.restore();
        }
      }
    }
    g.globalCompositeOperation = 'source-over';
  }
  follaje = new (T().CanvasTexture)(c);
  follaje.wrapS = follaje.wrapT = 1000;
  return follaje;
};
const jardin = localStorage.kFzJardin !== '0';
// Mismo frente para la alfombra, los tallos y los árboles. Las puntas
// altas responden con retraso, el pie del tronco queda anclado.
FX.brisaJardin = (p, tiempo, fase) => `vec2(
  sin(${tiempo} * 1.74 + dot(${p}, vec2(.42, .31)) - ${fase}),
  .65 * cos(${tiempo} * 1.31 + dot(${p}, vec2(.27, -.35)) - ${fase})
) * (.64 + .36 * sin(${tiempo} * .66 + dot(${p}, vec2(.13, .09))))`;
const trasluz = localStorage.kFzBarniz !== '0';
const copa = (sh, mapa, sakura, bosque) => {
  sh.uniforms.uHojas = { value: mapa };
  // Tres proyecciones en reposo. Mezclarlas por normal evita estirar
  // las hojitas en los costados y que patinen durante una ráfaga.
  const vary = 'varying vec4 vCopa; varying vec3 vPeso; varying float vReves;\n';
  sh.vertexShader = vary + sh.vertexShader.replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
    vCopa = vec4(position * .51, ${bosque ? 'min(1., brote)' : 'smoothstep(.75, 1.4, position.y)'} *
      (1. - smoothstep(8., 24., distance(wpW.xyz, cameraPosition))));
    // El envés de las hojas se enfría y el haz se vuelve dorado
    // al inclinarse la rama. El muestreo sigue anclado a la corteza.
    vReves = clamp(.52 + normal.y*.48 + viento.x*1.5, 0., 1.);
    ${bosque ? `// La punta deja pasar luz en el contraluz. El color queda ligado
    // al tono local de cada rama. No se enciende ninguna luz de escena.
    float filo = max(0., brote - 1.);
    float cielo = max(0.,normal.y);
    #ifdef USE_COLOR
      vColor.rgb *= mix(vec3(.71,.81,1.08),vec3(1.05,1.,.84),vReves);
      vColor.rgb += filo*vec3(.21,.125,.015) * (.42+.58*cielo);
    #endif
    vReves = min(1., vReves + .16*filo);` : ''}
    vec3 pesos = normal * normal;
    // Predomina el lado más de frente sin marcar costuras en las esquinas.
    pesos *= pesos;
    vPeso = pesos / max(dot(pesos, vec3(1.)), .001);`);
  sh.fragmentShader = 'uniform sampler2D uHojas;\n' + vary + sh.fragmentShader
    .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 peso = vPeso;
      ${bosque ? `// La cara geométrica elige la proyección. La normal suave
      // ilumina sin estirar la textura a lo largo del costado de un pino.
      vec3 cara = cross(dFdx(vCopa.xyz),dFdy(vCopa.xyz));
      vec3 pesosCara = cara * cara;
      peso = mix(peso, pesosCara / max(dot(pesosCara,vec3(1.)),1.e-16), .89);` : ''}
      vec3 papel = texture2D(uHojas, vCopa.yz).rgb * peso.x
                 + texture2D(uHojas, vCopa.xz).rgb * peso.y
                 + texture2D(uHojas, vCopa.xy).rgb * peso.z;
      float hoja = (papel.r - .54) * vCopa.w;
      float luzHoja = max(0., papel.g - .15) * vCopa.w;
      ${bosque ? `// Variar el relieve visible sobre el follaje iluminado.
      hoja *= .79;
      luzHoja *= .53 + .34*vReves;` : ''}
      vec3 tono = mix(vec3(.52,.68,.94),vec3(1.2,1.14,.98),vReves);
      diffuseColor.rgb *= mix(vec3(1.),tono,vCopa.w) + hoja * vec3(.87,.83,.68);
      diffuseColor.rgb += luzHoja * vec3(.4,.32,.076) * (.36+vReves);
      ${sakura ? `float brote = smoothstep(.065,.29,papel.b) * vCopa.w;
      vec3 rosa = mix(vec3(.67,.046,.16),vec3(1.36,.92,.97),papel.b);
      diffuseColor.rgb = mix(diffuseColor.rgb, rosa, brote);` : ''}`);
  // Las zonas claras de cada hoja dejan pasar parte del sol del tablero.
  // Reutilizar la máscara de las tres proyecciones. El peso de vCopa se
  // anula en la corteza y se desvanece en la distancia.
  if (bosque && trasluz) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
    #if NUM_DIR_LIGHTS > 0
      {
        vec3 sol = directionalLights[0].direction;
        vec3 luz = directionalLights[0].color * .41;
        float contraluz = smoothstep(-.64,.84,-dot(sol,geometryViewDir));
        float perfil = 1. - saturate(dot(normal,geometryViewDir));
        float laminas = smoothstep(.31,.83,papel.r + .23*papel.g);
        float suave = (.11+.23*contraluz) * (1.-smoothstep(-.45,.54,dot(normal,sol)));
        float filo = perfil*perfil * (.25 + .42*contraluz);
        vec3 tinta = sqrt(max(diffuseColor.rgb,vec3(0.)));
        outgoingLight *= 1. - vCopa.w*(1.-laminas)*vec3(.25,.18,.09);
        outgoingLight += tinta * luz * vCopa.w * (.16+.84*laminas) * (suave+filo);
      }
    #endif
    #include <opaque_fragment>`);
};
FX.wind = (mat, k = .06, key = 'w') => { tick({ upd: { push: () => {} }, _fxT: 1 }); const PL = FX.PL = FX.PL || { value: new Float32Array([0, -99, 0, 0, 0, -99, 0, 0, 0, -99, 0, 0, 0, -99, 0, 0]) };
  const arbol = /^(sakura|tree)/.test(key), jardinActivo = jardin && brisa;
  const bosque = arbol && G.FZ_FX2?.bosque && jardin;
  const flor = jardinActivo && /^(florBorde|florc|csp-flor)$/.test(key);
  // Propiedad directa para que texOf la libere junto a los demás mapas.
  if (arbol && jardin) mat.kHojas = hojas();
  mat.onBeforeCompile = (sh) => { sh.uniforms.uT = FX.T; sh.uniforms.uPl = PL;
    sh.uniforms.uOla=G._fz?.()?.st?.s?.userData?.festival?.viento||sinOla;
    sh.vertexShader = 'uniform vec4 uOla; uniform float uT;\nuniform vec4 uPl[4];\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    vec4 wpW = modelMatrix * vec4(position, 1.0);
    #ifdef USE_INSTANCING
      wpW = modelMatrix * instanceMatrix * vec4(position, 1.0);
    #endif
    float hW = max(0.0, position.y) * ${k.toFixed(3)};
    ${sinBrisa ? 'vec2 viento = vec2(0.);' : flor ? `// Una orientación por flor, compartida por el centro y los pétalos.
    #ifdef USE_INSTANCING
      vec3 raizFlor = (modelMatrix * instanceMatrix)[3].xyz;
    #else
      vec3 raizFlor = modelMatrix[3].xyz;
    #endif
    float retardo = .24 + .18 * sin(dot(raizFlor.xz, vec2(4.1,2.7)));
    vec2 viento = ${FX.brisaJardin('raizFlor.xz','uT','retardo')} * ${k.toFixed(3)};
    ` : jardinActivo ? `float desfase = ${arbol ? 'hW * 3.2' : '0.'};
    vec2 viento = ${FX.brisaJardin('wpW.xz', 'uT', 'desfase')} * hW;
    ${arbol ? `// La copa gira ligeramente tras la ráfaga, el tronco permanece fijo.
    viento += vec2(-viento.y,viento.x) * (.43 * sin(uT*2.33 + wpW.y*1.23 + wpW.x*.45));
    viento *= smoothstep(.08, 1.5, position.y);
    ${bosque ? `// Segunda onda más breve solo en las puntas, con respuesta
    // elástica y fase dependiente del punto en reposo. El tronco no se dobla.
    float flexible = max(0., brote - 1.);
    float hoja = sin(4.2*uT + dot(wpW.xyz,vec3(1.31,2.4,-1.23)));
    viento *= mix(.21,1.,min(brote,1.));
    transformed.y += .028*hoja*flexible;
    viento += vec2(.021,-.013)*hoja*flexible;` : ''}` : ''}` :
    `float gust = .6 + .4 * sin(uT * .7 + wpW.x * .05);
    vec2 viento = vec2(sin(uT * 1.9 + wpW.x * .35 + wpW.z * .25), .7 * cos(uT * 1.5 + wpW.x * .22 - wpW.z * .31)) * hW * gust;`}
    ${jardinActivo ? `// La ola de viento recorre el mundo, con el mismo frente en hierba,
    // flores y copas. La raíz del tallo y las ramas gruesas no se estiran.
    float distanciaOla = abs(dot(${flor ? 'raizFlor.xz' : 'wpW.xz'},uOla.xy)-uOla.z);
    float soplo = (1.-smoothstep(0.,10.,distanciaOla))*uOla.w;
    viento += uOla.xy*soplo*${flor ? '.135' : bosque ? 'hW*.88*min(1.,brote)' : 'hW*.78'};
    #ifdef USE_COLOR
      vColor.rgb *= 1. + vec3(.16,.10,.018)*soplo;
    #endif` : ''}
    // los personajes que pasan doblan el pasto y los arbustos (solo la parte baja, cerca del suelo del personaje)
    #ifdef USE_INSTANCING
      mat3 mP = mat3(modelMatrix * instanceMatrix);
    #else
      mat3 mP = mat3(modelMatrix);
    #endif
    vec3 pW = vec3(0.0);
    ${flor ? `// Rotación que lleva la vertical hasta el viento. Al mover todos
    // los puntos alrededor de la raíz, cada pétalo conserva su longitud.
    vec3 dir = normalize(vec3(viento.x,1.,viento.y));
    vec3 eje = vec3(dir.z,0.,-dir.x);
    vec3 giro = cross(eje,wpW.xyz - raizFlor);
    pW = giro + cross(eje,giro) / (1.+dir.y);
    #ifndef FLAT_SHADED
      vec3 ejeCam = mat3(viewMatrix) * eje;
      vec3 giroNormal = cross(ejeCam,vNormal);
      vNormal += giroNormal + cross(ejeCam,giroNormal) / (1.+dir.y);
    #endif` : brisa ? `#ifdef USE_INSTANCING
      pW.xz = viento * length(mP[1]);
    #else
      transformed.xz += viento;
    #endif` : 'transformed.xz += viento;'}
    for (int i = 0; i < 4; i++) { vec4 P = uPl[i]; vec2 dv = wpW.xz - P.xz; float d = length(dv); float f = (1.0 - smoothstep(.2, 1.35, d)) * P.w * (1.0 - smoothstep(.5, 1.5, wpW.y - P.y)) * step(-0.5, wpW.y - P.y);
      float hh = clamp((mP * vec3(0.0, max(0.0, position.y), 0.0)).y, 0.0, .9); pW.xz += dv / max(d, .05) * f * hh * .55; pW.y -= f * hh * .45; }
    transformed += inverse(mP) * pW;`);
    if (bosque) sh.vertexShader = 'attribute float brote;\n'+sh.vertexShader;
    if (mat.kHojas) copa(sh, mat.kHojas, key.startsWith('sakura'), bosque);
  }; mat.customProgramCacheKey = () => 'wind' + key + k + (bosque ? 'bosque' : '') + (mat.kHojas ? 'hojas' : ''); return mat; };
// material compartido con colores por vértice (para árboles y piezas juntadas), opcionalmente con viento
FX.vmat = (key, opt = {}, wind) => { const id = key + (wind || 0); if (MATS[id]) return MATS[id]; const m = new (T().MeshStandardMaterial)(Object.assign({ color: 0xffffff, vertexColors: true, roughness: .8 }, opt)); if (wind) FX.wind(m, wind, id); return MATS[id] = m; };
FX.reset = () => { follaje = null; for (const k in MATS) delete MATS[k]; };

// ---------- pasto denso (instanciado) ----------
// spots: función (i) => [x, y, z] o null; n instancias; cols: colores
let bladeGeo = null; const blade = () => { if (bladeGeo) return bladeGeo; const TH = T(), pos = [], col = [];
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI + rnd(-.2, .2), r = rnd(.04, .16), x = Math.cos(a) * r, z = Math.sin(a) * r, h = rnd(.28, .5), lean = rnd(-.12, .12), w = .045, ca = Math.cos(a + Math.PI / 2) * w, sa = Math.sin(a + Math.PI / 2) * w;
    pos.push(x - ca, 0, z - sa, x + ca, 0, z + sa, x + lean, h, z + lean * .5); col.push(.55, .55, .55, .55, .55, .55, 1.15, 1.15, 1.15); }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new TH.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return bladeGeo = g; };
FX.grass = (st, n, spot, cols, scale = 1) => { const TH = T(); tick(st); if (!TH.InstancedMesh) return null;
  const m = new TH.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: TH.DoubleSide }); FX.wind(m, .35, 'grass');
  const im = new TH.InstancedMesh(blade(), m, n), o = new TH.Object3D(), c = new TH.Color(); let k = 0;
  for (let i = 0; i < n * 3 && k < n; i++) { const p = spot(i); if (!p) continue; o.position.set(p[0], p[1] - .02, p[2]); o.rotation.set(0, rnd(0, 6.28), 0); const s = rnd(.7, 1.35) * scale; o.scale.set(s, s * rnd(.8, 1.3), s); o.updateMatrix(); im.setMatrixAt(k, o.matrix); c.set(pick(cols)).offsetHSL(rnd(-.02, .02), 0, rnd(-.05, .05)); im.setColorAt(k, c); k++; }
  im.count = k; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.receiveShadow = true; im.frustumCulled = false; st.s.add(im); return im; };
// flores pequeñas (instanciadas)
FX.flowers = (st, n, spot, cols) => { const TH = T(); if (!TH.InstancedMesh) return; const g = new TH.IcosahedronGeometry(.11, 0); const im = new TH.InstancedMesh(g, new TH.MeshStandardMaterial({ roughness: .6 }), n), o = new TH.Object3D(), c = new TH.Color(); let k = 0;
  for (let i = 0; i < n * 3 && k < n; i++) { const p = spot(i); if (!p) continue; o.position.set(p[0], p[1] + rnd(.18, .3), p[2]); o.scale.set(1, .6, 1); o.updateMatrix(); im.setMatrixAt(k, o.matrix); im.setColorAt(k, c.set(pick(cols))); k++; }
  im.count = k; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; st.s.add(im); };

// ---------- agua con olas, fresnel, brillo del sol y espuma en la orilla ----------
// La cúpula de la escena ya contiene las nubes y el horizonte. Proyectar la
// dirección reflejada sobre ese mismo lienzo evita otra cámara y otra textura.
const cielosDeAgua = new WeakMap();
// Solo los estanques de Kioto. Proyectar los aleros en la superficie
// evita dibujar una copia invertida del templo por debajo del terreno.
FX.reflejarPabellon = (agua, templo, oro) => {
  const mat = agua?.material;
  if (!mat?.uniforms?.uDomo || !templo) return false;
  mat.defines.PABELLON = oro ? 1 : 2;
  mat.uniforms.uTemplo = { value: templo.position };
  mat.uniforms.uMedida = { value: templo.scale };
  mat.needsUpdate = true;
  return true;
};
function aguaClara(TH, U, espejo) {
  U.uDomo = { value: espejo.mapa };
  U.uGiro = espejo.giro;
  U.uOla = espejo.fiesta?.viento || sinOla;
  U.uOcaso = espejo.ocaso||{value:new Float32Array(4)};
  U.uRebote = {value:espejo.fiesta?.luz||U.uLuz.value};
  U.uDia = { value: Math.min(1, (espejo.cielo.sunI || 2.4) / 2) };
  return new TH.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `
      attribute float edge;
      varying vec3 vP;
      varying float vE;
      uniform float uT;
      uniform vec4 uOla;
      varying float vFrente;
      void main(){
        vec4 w = modelMatrix * vec4(position, 1.);
        vFrente = uOla.w*(1.-smoothstep(0.,10.,abs(dot(w.xz,uOla.xy)-uOla.z)));
        w.y += .046*vFrente;
        w.y += (sin(w.x * .9 + uT * 1.3) + cos(w.z * 1.1 + uT * 1.1)) * .018;
        vP = w.xyz;
        vE = edge;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `
      uniform vec3 uDeep, uShallow, uSun, uLuz;
      uniform float uT, uOp, uFoam, uDia, uGiro;
      uniform vec3 uRebote;
      uniform vec4 uOcaso;
      varying float vFrente;
      uniform sampler2D uDomo;
      varying vec3 vP;
      varying float vE;
      #ifdef PABELLON
      uniform vec3 uTemplo, uMedida;
      #if PABELLON == 1
      // Los tres islotes del Kinkaku-ji. La copa se refleja en franjas
      // y bajo la roca nace una sombra con una orla de olas. La dirección
      // del rayo es común a los tres, sin segunda cámara ni luces nuevas.
      void islote(inout vec3 color, vec2 centro, float radio, vec2 rumbo, float alto, vec2 ola) {
        vec2 delta = (centro - vP.xz) / radio;
        float d = length(delta);
        if (d > 12.) return;
        float z = dot(delta,rumbo);
        float x = dot(delta,vec2(-rumbo.y,rumbo.x)) + ola.x;
        float h = z*alto + ola.y - (.05-vP.y)/radio;
        float r = d + .06*ola.y;
        float sombra = 1.-smoothstep(.72,1.82,r);
        if (z > 0. && h > -.4 && h < 4.1) {
          float piso = (.32+.72*floor(max(0.,h-.40)*1.39));
          float rama = (h-piso)*1.28;
          float ancho = 1.22-.29*piso;
          float follaje = 1.-smoothstep(.80,1.10,abs(x)/max(.05,ancho) + .49*rama*rama);
          float tronco = (1.-smoothstep(.075,.18,abs(x)))*(1.-smoothstep(1.,2.7,h));
          float pino = max(tronco,follaje*smoothstep(.42,.78,h));
          vec3 tinta = mix(vec3(.007,.063,.09),vec3(.065,.23,.16),clamp(rama,0.,1.));
          color = mix(color,tinta,pino*(.75-.45*smoothstep(4.,11.,z)));
        }
        color *= 1.-sombra*vec3(.69,.56,.42);
        float anillo = 1.-smoothstep(.013,.084,abs(r-1.14+.20*ola.x));
        color += vec3(.17,.46,.42)*anillo*(.31+max(0.,ola.y));
      }
      #endif
      // Silueta de la fachada a escala del modelo. La proyección sigue
      // tanto a la cámara como la bajada de marea en Ginkaku-ji.
      vec4 pabellon(vec3 V, vec2 oleaje) {
        vec2 delta = uTemplo.xz-vP.xz;
        float largo = max(.001,length(V.xz));
        vec2 rumbo = -V.xz/largo;
        float avance = dot(delta,rumbo);
        float lateral = dot(delta,vec2(-rumbo.y,rumbo.x));
        vec2 p = vec2(lateral,(vP.y-uTemplo.y)+V.y*avance/largo)/max(vec2(.01),uMedida.xy);
        p += oleaje;
        float x = abs(p.x), y = p.y;
        if (avance < .1 || x>3.5 || y<-.22 || y>7.23) return vec4(0.);
        vec3 sombra = vec3(.034,.064,.088);
        vec3 brillo = vec3(1.,.51,.045);
        float piso = 0., ancho = 2.5, borde = 3.3, alto = 1.68;
        vec3 base = vec3(.78,.68,.5);
        #if PABELLON == 1
          if (y>2.16) { piso=2.05; ancho=2.1; borde=2.9; alto=3.35; base=brillo; }
          if (y>3.91) { piso=3.75; ancho=1.45; borde=2.2; alto=4.82; }
          float cresta=4.82;
        #else
          if (y>2.28) { piso=2.18; ancho=1.72; borde=2.4; alto=3.5; base=vec3(.39,.48,.56); }
          float cresta=3.5;
          brillo=vec3(.79,.92,.97);
        #endif
        float curva = x/borde;
        float alero = alto + .24*curva*curva;
        float techo = alto==cresta ? cresta+1.6-1.42*curva : alto+.69-.32*curva;
        float t = (y-piso)/(alto-piso);
        if (y < alero && x < ancho+.05) {
          float ventana = smoothstep(.16,.29,t)*(1.-smoothstep(.76,.88,t));
          float viga = 1.-smoothstep(.31,.44,abs(fract(x*1.12)-.5));
          return vec4(mix(base,sombra,viga*ventana*.88),.86);
        }
        if (y >= alero-.09 && y < techo && x<borde)
          return vec4(y<alero+.026 ? brillo : sombra,.89);
        if (y>=cresta+1.43 && y<cresta+2.25 && x<.14+.31*max(0.,1.-abs(y-cresta-1.96)*6.))
          return vec4(brillo,.7);
        return vec4(0.);
      }
      #endif
      void main(){
        vec2 p = vP.xz;
        vec3 V = cameraPosition - vP;
        float cerca = 1. - smoothstep(19., 37., length(V));
        V = normalize(V);
        vec2 marea = sin(vec2(dot(p, vec2(.71,.57)), dot(p, vec2(-.42,1.31))) + vec2(.86,-.95) * uT);
        vec2 ondas = sin(p * vec2(2.8,4.7) + marea.yx * 1.6 + vec2(.72,-1.45) * uT);
        float rizo = sin(dot(p, vec2(2.5,10.5)) + ondas.x * 1.95 + marea.x - 2.4 * uT);
        float vetaLuz = sin(dot(p, vec2(6.7,-1.95)) + 2.54 * marea.y + .71 * uT);
        vec2 pendiente = marea * .085 + (ondas * .066 + vec2(.015,.048) * rizo) * cerca;
        vec3 n = normalize(vec3(pendiente.x, 1., pendiente.y));
        vec3 R = reflect(-V, n);
        float ras = 1. - clamp(dot(n, V), 0., 1.);
        float fresnel = ras * ras * (.65 + .35 * ras);
        // Exactamente el mismo giro que el cielo de FX.mood.
        vec2 uv = vec2(uGiro + atan(R.z, -R.x) * .159155,
                       .5 + asin(clamp(R.y, 0., 1.)) * .31831);
        vec3 cielo = texture2D(uDomo, uv).rgb;
        float playa = smoothstep(.26, .96, vE);
        // Dos corrientes de distinta escala mezclan un canal de jade con
        // el fondo índigo. La curva de color sigue el relieve de la orilla.
        float canalAncho = smoothstep(-1.18,1.24,marea.x-.46*marea.y+.27*ondas.x);
        vec3 hondo = mix(uDeep*vec3(.58,.64,.91), uDeep*vec3(.38,1.28,1.14),canalAncho);
        vec3 banco = mix(uShallow*vec3(.54,1.06,.96),vec3(.026,.77,.61),.26*uDia);
        vec3 col = mix(hondo, banco, (.045+.28*canalAncho)*cerca+.63*playa);
        // Las bandas de luz se estrechan en el fondo y se apagan a distancia.
        float red = abs(ondas.x + ondas.y * .63 + marea.x * .48);
        float aaRed = min(.4, fwidth(red));
        float veta = 1. - smoothstep(.03, .24 + aaRed, red);
        float brillo = smoothstep(.46, .98, ondas.x * ondas.y);
        // Los dos frentes de luz se cruzan en el fondo somero. La
        // dispersión se apaga en el horizonte para evitar centelleos.
        float canal = abs(vetaLuz-.36*rizo+.34*marea.y);
        float arco = 1.-smoothstep(.025,.24+aaRed,canal);
        float caustica = .68*veta+.55*arco+veta*arco+.8*brillo;
        col += mix(uShallow,vec3(.46,.93,.87),.24) * (.069 + .26 * playa)
               * caustica * cerca * uDia * (1.-aaRed);
        // Las nubes se disuelven hacia las orillas. Limitar los blancos
        // en ángulo rasante para que no parezcan mercurio o metal pulido.
        vec3 reflejado = cielo * mix(vec3(.41,.67,.84),vec3(1.),1.-cerca);
        col = mix(col, reflejado, (.065 + fresnel * .66) * (1. - .64 * playa));
        #if defined(PABELLON) && PABELLON == 1
          vec2 rumbo = -V.xz/max(.001,length(V.xz));
          float alto = V.y/max(.001,length(V.xz));
          vec2 oleaje = vec2(.11*ondas.x+.09*rizo, .12*ondas.y+.15*vetaLuz);
          islote(col,vec2(4.,-3.),1.2,rumbo,alto,oleaje);
          islote(col,vec2(-1.,1.2),.9,rumbo,alto,oleaje);
          islote(col,vec2(6.,1.8),.7,rumbo,alto,oleaje);
        #endif
        #ifdef PABELLON
          vec4 templo=pabellon(V,vec2(.09*ondas.x+.13*rizo,.12*ondas.y+.07*vetaLuz));
          col=mix(col,templo.rgb,templo.a*(.62+.34*fresnel)*(1.-.39*playa));
        #endif
        // Trazos breves sobre las crestas. Los brillos lejanos no parpadean.
        float l = max(dot(R, uSun), 0.);
        float sol = smoothstep(.835, 1., l);
        float filo = smoothstep(.85, .996, rizo) * smoothstep(.38, 1.16, ondas.x + .46 * ondas.y + .61 * vetaLuz);
        // Una franja de color cruza el estanque sin muestras de textura extra.
        float cinta = smoothstep(.73, .998, l+.032*marea.y);
        float sat = (.08+.56*filo+.27*fresnel)*cinta*(1.-.73*playa);
        col += uOcaso.rgb*uOcaso.w*sat;
        col += uRebote*vFrente*(.029+.45*filo+.039*caustica)*cerca;
        col += uLuz * (.15 * sol + cerca * (.175 * filo + 1.28 * smoothstep(.988, 1., l))) * uDia;
        // El reflejo del sol se alarga hacia la cámara y se fragmenta en
        // escamas al pasar la ola. El cielo y la cresta ya se han calculado.
        vec2 astro = uSun.xz * inversesqrt(max(.0001,dot(uSun.xz,uSun.xz)));
        float frente = smoothstep(.03,.64,dot(-V.xz,astro));
        float franja = dot(V.xz, vec2(astro.y,-astro.x)) + .058*ondas.x+.027*marea.x;
        float columna = 1.-smoothstep(.02,.19+.14*ras,abs(franja));
        float banda = abs(rizo-.42*ondas.y+.13*vetaLuz);
        float filtro = min(.38,fwidth(banda));
        float cresta = (1.-smoothstep(.04,.27+filtro,banda)) * smoothstep(.05,.79,ondas.x+.34*vetaLuz);
        float reflejo = columna*frente*(.09+.56*cresta)*(1.-.8*playa);
        // La misma ola dibuja un borde traslúcido y su valle en sombra.
        // Los planos lejanos se filtran con la huella de la cresta.
        float ribera = smoothstep(.06,.6,playa)*(1.-smoothstep(.65,.98,playa));
        float linea = 1.-smoothstep(.03,.16+filtro,abs(playa-.38-.084*ondas.y));
        col *= 1.-cerca*ribera*(.18-.09*caustica)*vec3(.96,.53,.31);
        col += cerca*linea*(.13+.19*cresta)*mix(vec3(.4,.66,.94),vec3(.83,.97,1.),uDia);
        col += mix(cielo,uLuz,.74) * reflejo * (.34+.66*uDia) * (.4+.6*cerca);
        col += mix(uShallow,cielo,.50) * (.11+.21*fresnel) * cresta*cerca*(1.-filtro);
        // El fondo gana profundidad sin perder el reflejo del pabellón.
        col *= mix(vec3(.81,.93,1.03),vec3(1.),max(playa,fresnel));
        // Hilos de nácar. La contraola fragmenta la cresta en medias
        // lunas. El ancho de píxel suaviza la línea al girar el tablero.
        float riel = abs(rizo + .33*vetaLuz-.38*ondas.x);
        float anchoLuz = min(.38,fwidth(riel));
        float lunar = (1.-smoothstep(.025,.12+anchoLuz,riel)) * smoothstep(.36,.94,ondas.y-.29*vetaLuz);
        float perla = cerca * (1.-2.3*anchoLuz) * lunar;
        col += mix(uRebote,vec3(.56,.98,1.),.74) * perla * (.24+.45*brillo+.34*frente);
        // La primera onda avanza por la orilla. La segunda se rompe en arcos.
        float fase = .5 + .5 * marea.y;
        float borde = vE + .036 * marea.x + .014 * ondas.y + .008 * vetaLuz;
        float aa = min(.04, fwidth(borde));
        float ola = 1. - smoothstep(.008, .039 + aa, abs(borde - .918));
        float rastro = 1. - smoothstep(.004, .027 + aa, abs(borde - .812 - .035 * fase));
        float encaje = smoothstep(-.71,.69,vetaLuz-.43*ondas.y);
        float espuma = uFoam * ((.38+.36*encaje+.15*marea.y)*ola + .53*rastro*fase*fase) * (.48 + .52 * cerca);
        // Segunda lámina de agua bajo la espuma. La orilla devuelve el
        // color del cielo entre dos olas y deja una sombra al retirarse.
        // Reutiliza las pendientes y el antialias de las crestas.
        float recodo = borde + .025*ondas.x*ondas.y;
        float fondo = 1. - smoothstep(.016,.079+aa, abs(recodo-.746-.064*fase));
        float remanso = fondo * uFoam * cerca * (1.-fresnel);
        col = mix(col, cielo * vec3(.68,.97,1.), remanso*(.11+.18*encaje));
        col *= 1.-vec3(.26,.19,.12)*rastro*remanso;
        col += mix(uLuz,vec3(.46,.99,1.),.63) * remanso * (.32*lunar+.38*cresta);
        col = mix(col, mix(cielo, vec3(.79, .99, 1.), uDia), espuma);
        float alfa = mix(.83, 1., max(playa, fresnel)) * uOp + espuma * .22;
        gl_FragColor = vec4(col, min(1., alfa));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
}
// la geometría trae el atributo 'edge' (0 = centro/hondo, 1 = orilla)
FX.water = (o = {}, cielo = o.cielo) => { const TH = T(); const U = { uT: FX.T, uDeep: { value: new TH.Color(o.deep || 0x0f5f8a) }, uShallow: { value: new TH.Color(o.shallow || 0x3fc2d8) }, uSky: { value: new TH.Color(o.sky || 0xcfeaff) }, uSun: { value: new TH.Vector3(.45, .75, .35).normalize() }, uOp: { value: o.op || .86 }, uFoam: { value: o.foam == null ? 1 : o.foam } };
  // Reflejo analítico del cielo del tablero, sin cámara ni textura extra.
  const espejo = brisa && cielosDeAgua.get(G._fz?.()?.st?.s);
  if (!cielo && espejo) cielo = espejo.cielo;
  const reflejo = cielo && cielo.sky && localStorage.kFzAgua !== '0';
  if (reflejo) {
    U.uCenit = {value:new TH.Color(cielo.sky[0])};
    U.uMedio = {value:new TH.Color(cielo.sky[1])};
    U.uHorizonte = {value:new TH.Color(cielo.sky[2])};
    U.uLuz = {value:new TH.Color(cielo.sun || 0xfff1db)};
    if (cielo.sunPos) U.uSun.value.set(...cielo.sunPos).normalize();
    if (espejo) return aguaClara(TH, U, espejo);
  }
  return new TH.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    defines: reflejo ? { CIELO_ESTANQUE: 1 } : {},
    vertexShader: `attribute float edge; varying vec3 vP; varying float vE; uniform float uT;
      void main(){ vec4 w = modelMatrix * vec4(position,1.0); w.y += (sin(w.x*.9+uT*1.3)+cos(w.z*1.1+uT*1.1))*.018; vP = w.xyz; vE = edge; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 uDeep, uShallow, uSky, uSun; uniform float uT, uOp, uFoam; varying vec3 vP; varying float vE;
      #ifdef CIELO_ESTANQUE
        uniform vec3 uCenit, uMedio, uHorizonte, uLuz;
      #endif
      void main(){ vec2 p = vP.xz;
        float a1 = p.x*1.3+uT*.9, a2 = p.y*1.7-uT*1.1, a3 = (p.x+p.y)*2.6+uT*1.7, a4 = (p.x-p.y)*3.4-uT*2.1;
        vec3 n = normalize(vec3(cos(a1)*.16+cos(a3)*.12+cos(a4)*.07, 1.0, cos(a2)*.16+cos(a3)*.12-cos(a4)*.07));
        vec3 V = normalize(cameraPosition - vP); float fr = pow(1.0 - max(dot(n, V), 0.0), 2.5);
        vec3 col = mix(uDeep, uShallow, smoothstep(.35, .95, vE));
        float cau = sin(a1*2.0+sin(a2*1.7))*sin(a2*2.1+sin(a1*1.3)); col += smoothstep(.55, .95, cau) * .10 * (1.0 - vE*.5);
        #ifdef CIELO_ESTANQUE
          vec3 r = reflect(-V, n);
          vec3 cielo = mix(uHorizonte, uMedio, smoothstep(.02, .43, r.y));
          cielo = mix(cielo, uCenit, smoothstep(.43, 1., r.y));
          float velo = smoothstep(.54, .96, dot(r, uSun));
          col = mix(col, cielo, (.13 + fr * .58) * (1. - .43 * vE));
          col += uLuz * (.13 * velo * velo);
        #else
          col = mix(col, uSky, fr * .55);
        #endif
        vec3 H = normalize(V + uSun); float sp = pow(max(dot(n, H), 0.0), 240.0) * 2.2 + pow(max(dot(n, H), 0.0), 40.0) * .12;
        #ifdef CIELO_ESTANQUE
          col += uLuz * sp;
        #else
          col += vec3(1.0, .96, .85) * sp;
        #endif
        float f = uFoam * smoothstep(.885, .915, vE) * (1.0 - smoothstep(.935, .97, vE)) * (.5 + .5 * sin(uT*2.2 + p.x*2.7 + p.y*1.9));
        ${brisa && localStorage.kFzAgua !== '0' ? `
        // Avance y retirada irregulares en la orilla. La segunda línea de
        // espuma se disuelve antes de llegar al borde de la primera.
        float fase = .5 + .5 * cau;
        float borde = vE + .041 * sin(uT * 1.22 + fase * 1.9 + p.x * .68 - p.y * .58);
        float ola = 1. - smoothstep(.015, .064, abs(borde - .916));
        float rastro = 1. - smoothstep(.0, .041, abs(borde - .81));
        f = uFoam * (.69 * ola + .55 * rastro * fase) + .31 * f;
        col = mix(col, vec3(.87, .99, 1.), f * .68);` : 'col = mix(col, vec3(1.0), f * .55);'}
        gl_FragColor = vec4(pow(col, vec3(1.0/2.2)), uOp + f * .2 + fr * .1); }` }); };
// estanque en forma de mancha (pts = borde [[x,z]...]) con el atributo de orilla
FX.pondGeo = (cx, cz, rim) => { const TH = T(), pos = [cx, 0, cz], e = [0], idx = []; const n = rim.length, ring = 3;
  for (let r = 1; r <= ring; r++) rim.forEach(([x, z]) => { const t = r / ring; pos.push(cx + (x - cx) * t, 0, cz + (z - cz) * t); e.push(t); });
  for (let k = 0; k < n; k++) { const k2 = (k + 1) % n; idx.push(0, 1 + k2, 1 + k); for (let r = 1; r < ring; r++) { const a = 1 + (r - 1) * n + k, b = 1 + (r - 1) * n + k2, c = 1 + r * n + k, d = 1 + r * n + k2; idx.push(a, b, d, a, d, c); } }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('edge', new TH.Float32BufferAttribute(e, 1)); g.setIndex(idx); return g; };

// ---------- hojas o pétalos que caen (una sola malla instanciada) ----------
// Pétalo bilobulado o arce de cinco puntas. Centro elevado para que
// cambie el brillo al girar. Un solo abanico compartido entre las 200 hojas.
function hoja(TH, perfil) {
  if (!perfil) return new TH.PlaneGeometry(.24, .17);
  const borde = perfil.tipo === 'arce'
    ? [[0,13],[-2,5],[-9,9],[-5,2],[-12,1],[-6,-3],[-8,-6],[-1,-5],[0,-10],[1,-5],[8,-6],[6,-3],[12,1],[5,2],[9,9],[2,5]]
    : [[0,7],[-3,10],[-7,8],[-8,3],[-6,-4],[0,-11],[6,-4],[8,3],[7,8],[3,10]];
  const g = new TH.BufferGeometry(), pos = [0,0,.023], indices = [];
  borde.forEach(([x,y], i) => {
    pos.push(x*.01,y*.01,Math.abs(x)*.001);
    indices.push(0,i+1,(i+1)%borde.length+1);
  });
  g.setAttribute('position', new TH.Float32BufferAttribute(pos,3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
FX.leaves = (st, cols, n = 180, area = [-28, 28, -22, 22]) => { const TH = T(); if (!TH.InstancedMesh) return false; const g = hoja(TH, st.s.userData.estacion);
  const im = new TH.InstancedMesh(g, new TH.MeshStandardMaterial({ side: 2, roughness: .7 }), n), o = new TH.Object3D(), c = new TH.Color(), P = [];
  for (let k = 0; k < n; k++) { P.push({ x: rnd(area[0], area[1]), y: rnd(0, 16), z: rnd(area[2], area[3]), v: rnd(.5, 1.1), w: rnd(0, 6), s: rnd(1.5, 3) }); im.setColorAt(k, c.set(pick(cols))); }
  if (im.instanceColor) im.instanceColor.needsUpdate = true; im.frustumCulled = false; st.s.add(im);
  st.upd.push((t, dt) => { P.forEach((p, k) => { p.y -= p.v * dt; p.x += (Math.sin(t * .7 + p.w) * .6 + .5) * dt; p.z += Math.cos(t * .5 + p.w) * .3 * dt; if (p.y < 0) { p.y = rnd(12, 16); p.x = rnd(area[0], area[1]); p.z = rnd(area[2], area[3]); }
      o.position.set(p.x, p.y, p.z); o.rotation.set(t * p.s + p.w, t * p.s * .7, t * p.s * .5); o.updateMatrix(); im.setMatrixAt(k, o.matrix); }); im.instanceMatrix.needsUpdate = true; }); return true; };

// ---------- vida ----------
const M = (c, o = {}) => new (T().MeshStandardMaterial)(Object.assign({ color: c, roughness: .6 }, o));
// pájaros que vuelan en círculos y aletean
FX.birds = (st, n, cx, cz, R, y, col = 0x2a2a33) => { const TH = T(); const wm = M(col, { side: 2 }), bm = M(col);
  for (let k = 0; k < n; k++) { const b = new TH.Group(); const body = new TH.Mesh(new TH.SphereGeometry(.12, 8, 6), bm); body.scale.set(.7, .7, 1.8); b.add(body);
    const wings = [-1, 1].map(sd => { const w = new TH.Group(); const m = new TH.Mesh(new TH.PlaneGeometry(.55, .22), wm); m.rotation.x = -Math.PI / 2; m.position.x = sd * .3; w.add(m); b.add(w); return [w, sd]; });
    st.s.add(b); const ph = rnd(0, 6.28), r = R * rnd(.6, 1.1), sp = rnd(.12, .2), hy = y + rnd(-2, 2), fl = rnd(9, 13);
    st.upd.push((t) => { const a = ph + t * sp; b.position.set(cx + Math.cos(a) * r, hy + Math.sin(t * .6 + ph) * .8, cz + Math.sin(a) * r * .75); b.rotation.y = -a; b.rotation.z = -.25; wings.forEach(([w, sd]) => { w.rotation.z = sd * Math.sin(t * fl + ph) * .7; }); }); } };
// Dos lóbulos, venas y manchas claras. Una textura compartida por bandada.
const ala = () => tex(128, 160, g => {
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(0, 71);
  g.bezierCurveTo(20, 53, 91, -6, 116, 8);
  g.bezierCurveTo(139, 21, 109, 74, 85, 85);
  g.bezierCurveTo(123, 107, 83, 166, 54, 154);
  g.bezierCurveTo(17, 143, 7, 103, 0, 88);
  g.closePath();
  const luz = g.createLinearGradient(0, 75, 113, 38);
  luz.addColorStop(0, '#6c566f');
  luz.addColorStop(.61, '#ffffff');
  luz.addColorStop(1, '#afadcc');
  g.fillStyle = luz;
  g.fill();
  g.clip();
  g.lineWidth = 19;
  g.strokeStyle = '#31243f';
  g.stroke();
  g.lineWidth = 3;
  g.strokeStyle = '#473954a0';
  for (const [x,z] of [[94,13],[115,41],[106,66],[89,85],[87,125],[48,147]]) {
    g.beginPath(); g.moveTo(3,82); g.quadraticCurveTo(40,76,x,z); g.stroke();
  }
  for (const [x,z,r] of [[113,19,4],[115,33,3],[111,48,4],[103,62,3],[69,121,12],[43,139,3],[57,146,4]]) {
    g.beginPath(); g.arc(x,z,r,0,2*Math.PI); g.fillStyle = r > 6 ? '#452343' : '#ffffff'; g.fill();
  }
  g.beginPath(); g.arc(71,119,6,0,2*Math.PI); g.fillStyle = '#fffacb'; g.fill();
});
const suave = x => x*x*(3-2*x);
const quieto = () => window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
FX.butterflies = (st, n, spot, cols = [0xffd23a, 0xff8ab0, 0xffffff, 0x7fd6ff, 0xff9a2a]) => {
  const TH = T(), calma = quieto();
  let mapa, geo;
  for (let k = 0; k < n; k++) {
    const p = spot(k); if (!p) continue;
    if (!geo) { mapa = ala(); geo = new TH.PlaneGeometry(.29, .39); }
    const c = pick(cols), b = new TH.Group(), ph = rnd(0, 6.28);
    const m = M(c, { side: TH.DoubleSide, map: mapa, alphaTest: .46, emissive: c, emissiveIntensity: .09 });
    const wings = [-1,1].map(sd => {
      const w = new TH.Group(), q = new TH.Mesh(geo,m);
      q.rotation.x = -Math.PI / 2;
      q.position.x = .14; w.scale.x = sd;
      w.add(q); b.add(w); return w;
    });
    b.userData.mariposa = true;
    st.s.add(b);
    let susto = 0;
    st.upd.push((t, dt = 1/60) => {
      const a = (calma ? 0 : t*.4) + ph;
      susto += ((b.userData.scare && !calma ? 1 : 0) - susto) * (1 - Math.exp(-dt*7));
      // Alternar tramos de aleteo y planeo con un ciclo lento de altura.
      const vuelo = calma ? 0 : .5 + .5*Math.sin(t*2.2 + ph);
      b.position.set(p[0] + Math.sin(a*1.3)*1.8, p[1] + .71 + vuelo*.46, p[2] + Math.cos(a)*1.4);
      if (!calma && b.userData.off) b.position.add(b.userData.off);
      b.rotation.y = Math.atan2(-2.34*Math.cos(a*1.3), 1.4*Math.sin(a));
      const latido = .5 + .5*Math.sin(t*22 + ph);
      const giro = calma ? .32 : .1 + (.61 + .35*vuelo + .3*susto)*latido;
      wings[0].rotation.z = -giro;
      wings[1].rotation.z = giro;
    });
  }
};

// Abdomen anillado, tórax y cabeza con ojos. Toda la libélula comparte
// una malla de colores por vértice, salvo las dos alas articuladas.
const cuerpoLibelula = (TH, tinte) => {
  const pos = [], col = [], norm = [], idx = [];
  const esfera = new TH.SphereGeometry(1, 8, 5);
  const {position: p, normal: n} = esfera.attributes;
  const elipse = (x,y,z,rx,ry,rz,tono) => {
    const j = pos.length / 3, c = new TH.Color(tono);
    for (let i = 0; i < p.count; i++) {
      pos.push(x+p.getX(i)*rx, y+p.getY(i)*ry, z+p.getZ(i)*rz);
      col.push(c.r,c.g,c.b);
      const a = n.getX(i)/rx, b = n.getY(i)/ry, d = n.getZ(i)/rz;
      const l = Math.hypot(a,b,d);
      norm.push(a/l,b/l,d/l);
    }
    for (const i of esfera.index.array) idx.push(j+i);
  };
  elipse(0,0,-.12,.021,.021,.17,0x263858);
  for (let i = 0; i < 4; i++) elipse(0,0,-.07-i*.057,.024,.024,.032,tinte);
  elipse(0,0,.04,.047,.046,.105,tinte);
  elipse(0,.01,.149,.059,.045,.048,0x163d53);
  for (const sd of [-1,1]) {
    elipse(.044*sd,.021,.158,.032,.036,.036,0x18304e);
    elipse(.044*sd,.051,.165,.012,.009,.011,0xffffff);
  }
  esfera.dispose();
  const g = new TH.BufferGeometry();
  g.setAttribute('position',new TH.Float32BufferAttribute(pos,3));
  g.setAttribute('normal',new TH.Float32BufferAttribute(norm,3));
  g.setAttribute('color',new TH.Float32BufferAttribute(col,3));
  g.setIndex(idx);
  return g;
};
// Libélulas. Las cuatro alas comparten una sola geometría por estanque.
FX.dragonflies = (st, n, cx, cz, r, y) => {
  const TH = T(), calma = quieto();
  const wm = new TH.MeshBasicMaterial({ color: 0xd5faff, transparent: true, opacity: .66, side: TH.DoubleSide, depthWrite: false });
  const alaG = new TH.BufferGeometry(), v = [];
  for (const sd of [-1,1]) {
    const a = [0,0,sd*.046], b = [.32,0,sd*.073], c = [.34,0,sd*.11], d = [.25,0,sd*.14];
    v.push(...a,...b,...c,...a,...c,...d,...a,...d,.013,0,sd*.093);
  }
  alaG.setAttribute('position', new TH.Float32BufferAttribute(v,3));
  const cuerpos = new Map(), bm = M(0xffffff,{vertexColors:true,metalness:.18});
  for (let k = 0; k < n; k++) {
    const b = new TH.Group(), c = pick([0x2f8fd8,0xd84a2a,0x3fae4a]);
    if (!cuerpos.has(c)) cuerpos.set(c,cuerpoLibelula(TH,c));
    b.add(new TH.Mesh(cuerpos.get(c),bm));
    const wings = [-1,1].map(sd => {
      const w = new TH.Mesh(alaG,wm); w.scale.x = sd; w.position.y = .024; b.add(w); return w;
    });
    st.s.add(b);
    const ph = (k+.5)*Math.PI*2/n;
    let x = cx + .55*r*Math.cos(ph), z = cz + .49*r*Math.sin(ph), tx = x, tz = z;
    let inicio = -1, fin = 0, salida = k*.32;
    st.upd.push((t, dt = 1/60) => {
      if (t >= salida && !calma) {
        x = tx; z = tz;
        const ang = rnd(0,Math.PI*2), radio = rnd(.28,.87)*r;
        tx = cx + Math.cos(ang)*radio; tz = cz + Math.sin(ang)*radio*.7;
        inicio = t; fin = inicio + .42 + Math.hypot(tx-x,tz-z)*.084;
        salida = fin + rnd(.4,1.6);
      }
      const progreso = suave(Math.max(0,Math.min(1,(t-inicio)/(fin-inicio))));
      const impulso = 4*progreso*(1-progreso);
      const altura = calma ? .5 : .5 + .08*Math.sin(t*3+ph) + .21*impulso;
      b.position.set(x+(tx-x)*progreso, y+altura, z+(tz-z)*progreso);
      const giro = Math.atan2(tx-x,tz-z) - b.rotation.y;
      b.rotation.y += Math.atan2(Math.sin(giro), Math.cos(giro))*(1-Math.exp(-dt*12));
      b.rotation.x = .19*impulso;
      const ang = calma ? .18 : .12 + .34*Math.sin(t*36 + ph);
      wings[0].rotation.z = -ang;
      wings[1].rotation.z = ang;
    });
  }
};
// luciérnagas / motas de luz (un solo dibujo)
FX.fireflies = (st, n, area, y0, y1, col = 0xfff2a0) => { const TH = T(), pos = new Float32Array(n * 3), P = [];
  for (let k = 0; k < n; k++) P.push([rnd(area[0], area[1]), rnd(y0, y1), rnd(area[2], area[3]), rnd(0, 6.28)]);
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); const pm = new TH.PointsMaterial({ color: col, size: .55, map: st.glow, transparent: true, depthWrite: false, blending: TH.AdditiveBlending });
  const pts = new TH.Points(g, pm); pts.frustumCulled = false; st.s.add(pts); const a = g.attributes.position;
  st.upd.push((t) => { P.forEach((p, k) => { a.setXYZ(k, p[0] + Math.sin(t * .5 + p[3]) * .8, p[1] + Math.sin(t * .9 + p[3] * 2) * .4, p[2] + Math.cos(t * .4 + p[3]) * .8); }); a.needsUpdate = true; pm.opacity = .75 + Math.sin(t * 2) * .2; }); };
// neblina de cascada
FX.mist = (st, x, y, z, w = 2) => { const TH = T(); for (let k = 0; k < 6; k++) { const sp = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffffff, transparent: true, opacity: .25, depthWrite: false })); st.s.add(sp); const ph = k / 6;
  st.upd.push((t) => { const q = (t * .25 + ph) % 1; sp.position.set(x + Math.sin(k * 2.1) * w * .5, y + q * 2.2, z + Math.cos(k * 1.7) * .6 + q * .6); const s = 1.6 + q * 2.6; sp.scale.set(s, s, 1); sp.material.opacity = .32 * Math.sin(q * Math.PI); }); } };
// ciervo (de Nara) que pasta y levanta la cabeza (pocas mallas: cuerpo y cuello juntados)
FX.deer = (st, x, y, z, ry = 0) => { const TH = T(), g = new TH.Group(), MG = G.FZ_MERGE; if (!MG) return; const B = MG(), Nk = MG(), fur = 0xb07a45, cream = 0xf3e2c4, dark = 0x3a2618;
  B.add('sph', 0, 1, 0, .68, .63, 1.3, fur); for (let k = 0; k < 8; k++) B.add('sph', rnd(-.22, .22), 1.25, rnd(-.4, .4), .1, .06, .1, cream);
  [[-.18, .4], [.18, .4], [-.18, -.42], [.18, -.42]].forEach(([lx, lz]) => { B.add('cyl', lx, .42, lz, .1, .8, .1, fur); B.add('cyl', lx, .04, lz, .1, .08, .1, dark); }); B.add('sph', 0, 1.12, -.68, .16, .16, .16, cream);
  Nk.add('cyl', 0, .22, .05, .24, .55, .24, fur, 0, .35); Nk.add('sph', 0, .48, .12, .29, .29, .44, fur); Nk.add('sph', 0, .44, .33, .16, .16, .16, dark);
  [-1, 1].forEach(sd => { Nk.add('cone', sd * .14, .6, .05, .12, .2, .12, fur, 0, 0, -sd); Nk.add('sph', sd * .1, .52, .22, .06, .06, .06, dark); Nk.add('cyl', sd * .07, .72, 0, .04, .3, .04, cream, 0, 0, -sd * .4); });
  const body = B.mesh({ flatShading: false, roughness: .8 }); g.add(body); const neck = new TH.Group(); neck.position.set(0, 1.18, .5); neck.add(Nk.mesh({ flatShading: false, roughness: .8 })); g.add(neck);
  g.position.set(x, y, z); g.rotation.y = ry; st.s.add(g); const ph = rnd(0, 6.28);
  st.upd.push((t) => { const c = (Math.sin(t * .35 + ph) + 1) / 2; neck.rotation.x = c > .55 ? 1.3 : .1 + Math.sin(t * 2 + ph) * .05; body.position.y = Math.sin(t * 1.5 + ph) * .01; }); return g; };
// garza blanca parada en el agua
FX.heron = (st, x, y, z, ry = 0) => { const TH = T(), g = new TH.Group(), w = M(0xf6f6f2), k = M(0x222222), yl = M(0xf2c230);
  const body = new TH.Mesh(new TH.SphereGeometry(.28, 10, 8), w); body.scale.set(.75, .8, 1.5); body.position.y = 1.05; g.add(body);
  const neck = new TH.Group(); neck.position.set(0, 1.2, .3); g.add(neck); const n1 = new TH.Mesh(new TH.CylinderGeometry(.04, .06, .6, 6), w); n1.position.y = .28; n1.rotation.x = -.3; neck.add(n1);
  const hd = new TH.Mesh(new TH.SphereGeometry(.09, 8, 6), w); hd.position.set(0, .58, .1); neck.add(hd); const bk = new TH.Mesh(new TH.ConeGeometry(.03, .3, 5), yl); bk.rotation.x = Math.PI / 2; bk.position.set(0, .56, .3); neck.add(bk);
  [-.08, .08].forEach(lx => { const l = new TH.Mesh(new TH.CylinderGeometry(.015, .015, .9, 4), k); l.position.set(lx, .45, 0); g.add(l); });
  g.position.set(x, y, z); g.rotation.y = ry; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); st.s.add(g); st.upd.push((t) => { neck.rotation.x = Math.sin(t * .4) > .8 ? .9 : Math.sin(t * 1.1) * .06; }); return g; };
// gente del templo: visitante con kimono y sombrilla, o monje que barre
FX.npc = (st, kind, x, y, z, ry = 0, col) => { const TH = T(), g = new TH.Group(), skin = M(0xf2c9a0), hair = M(0x1d1712);
  const kc = col || pick([0xd7385e, 0x3d6fd8, 0x7c4dff, 0x2fae8a, 0xe8892a]);
  const robe = new TH.Mesh(new TH.CylinderGeometry(.26, .4, 1.05, 12), M(kind === 'monk' ? 0x1d1d24 : kc)); robe.position.y = .55; g.add(robe);
  const obi = new TH.Mesh(new TH.CylinderGeometry(.27, .29, .16, 12), M(kind === 'monk' ? 0xb8862b : 0xf3e2b0)); obi.position.y = .78; g.add(obi);
  const head = new TH.Mesh(new TH.SphereGeometry(.2, 12, 10), skin); head.position.y = 1.28; g.add(head);
  if (kind !== 'monk') { const hr = new TH.Mesh(new TH.SphereGeometry(.21, 12, 10, 0, Math.PI * 2, 0, Math.PI * .55), hair); hr.position.y = 1.3; g.add(hr); const bun = new TH.Mesh(new TH.SphereGeometry(.1, 8, 6), hair); bun.position.set(0, 1.47, -.08); g.add(bun); }
  [-1, 1].forEach(sd => { const e = new TH.Mesh(new TH.SphereGeometry(.025, 5, 4), hair); e.position.set(sd * .07, 1.3, .18); g.add(e); });
  const arm = new TH.Group(); arm.position.set(.25, 1.0, .05); g.add(arm); const sl = new TH.Mesh(new TH.CylinderGeometry(.07, .1, .45, 6), M(kind === 'monk' ? 0x1d1d24 : kc)); sl.position.y = -.2; arm.add(sl);
  let prop = null;
  if (kind === 'monk') { prop = new TH.Group(); const st0 = new TH.Mesh(new TH.CylinderGeometry(.02, .02, 1.3, 5), M(0x8a6a3a)); st0.position.y = -.2; prop.add(st0); const br = new TH.Mesh(new TH.ConeGeometry(.16, .35, 8), M(0xc9b46a)); br.position.y = -.9; prop.add(br); prop.position.set(.05, -.3, .3); prop.rotation.x = .5; arm.add(prop); }
  else { prop = new TH.Group(); const sh = new TH.Mesh(new TH.CylinderGeometry(.015, .015, 1.1, 4), M(0x5a3a1e)); sh.position.y = .3; prop.add(sh); const um = new TH.Mesh(new TH.ConeGeometry(.75, .3, 16, 1, true), M(pick([0xd7261e, 0x2a5ab8, 0xf0a020, 0x8a3ab8]), { side: 2, roughness: .5 })); um.position.y = .88; prop.add(um); prop.position.set(0, -.2, .1); arm.add(prop); arm.rotation.z = .3; }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.position.set(x, y, z); g.rotation.y = ry; st.s.add(g); const ph = rnd(0, 6.28);
  st.upd.push((t) => { if (kind === 'monk') { arm.rotation.y = Math.sin(t * 2.2 + ph) * .7; g.rotation.y = ry + Math.sin(t * 2.2 + ph) * .12; } else { g.position.y = y + Math.abs(Math.sin(t * 1.4 + ph)) * .03; head.rotation.y = Math.sin(t * .5 + ph) * .5; prop.rotation.z = Math.sin(t * .9 + ph) * .1; } }); return g; };
})();
