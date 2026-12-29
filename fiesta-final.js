// Kotodama: cinemáticas del final de la Fiesta (pedido de Mario, 2026-12-18: «hay que hacer mejor cinemática para premios
// finales y para ganador final. Hay cero cinemáticas»). Estilo consola, nada de emojis.
// Todo pasa en un escenario de festival de noche: tarima con cortina kōhaku, biombo de pan de oro, tambores taiko,
// farolas de papel, torii al fondo, fuegos artificiales y reflectores que buscan a los jugadores.
// G.FZ_FINAL.awards(S, got, apply)  → premios sorpresa: reflectores que barren, medalla que baja, tarjeta del premio.
// G.FZ_FINAL.winner(S, order)       → podio que sube, se revela del último al segundo y el campeón con columna de luz,
//                                      sello 優勝, fuegos artificiales y vuelta de cámara. Deja la escena viva para la tabla.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const F = G.FZ_FINAL = {};
const rnd = (a, b) => a + Math.random() * (b - a);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LOW = () => /iPhone|iPod/.test(navigator.userAgent) || Math.min(screen.width, screen.height) < 500;
const ease = (k) => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, eOut = (k) => 1 - Math.pow(1 - k, 3);
const MIN = '"Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif JP","Noto Serif CJK JP",serif';
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const tex = (c, rep) => { const t = new (T().CanvasTexture)(c); t.colorSpace = T().SRGBColorSpace || 'srgb'; if (rep) { t.wrapS = t.wrapT = T().RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
const stripEmoji = (s) => String(s || '').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{2190}-\u{21FF}\u{2934}\u{2935}]/gu, '').replace(/\s+/g, ' ').trim();
F.strip = stripEmoji;

// ---------- sonido propio (taiko, gong, redoble, fanfarria de shō y trompetas) ----------
const AC = () => K.sfx && K.sfx.on && K.ac && K.ac();
const osc = (f, t0, d, ty, v, f2, lp) => { const a = AC(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0; o.type = ty; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.03, d * .2)); g.gain.exponentialRampToValueAtTime(.0005, t + d); let n = o.connect(g); if (lp) { const fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; n = n.connect(fl); } n.connect(G.FZK?.fxOut?.(a) || a.destination); o.start(t); o.stop(t + d + .05); };
const nz = (t0, d, v, f) => G.FZK?.fxNoise?.(t0, d, v, f);
const SND = F.snd = {
  taiko: (t0 = 0, v = 1) => { osc(120, t0, .7, 'sine', .5 * v, 48); osc(240, t0, .12, 'triangle', .12 * v, 90); nz(t0, .18, .35 * v, 500); },
  ka: (t0 = 0) => { osc(1400, t0, .05, 'square', .04, 900, 3000); nz(t0, .04, .12, 4000); },
  gong: (t0 = 0, v = 1) => { [[110, 1], [167, .6], [232, .45], [331, .3], [447, .2]].forEach(([f, g]) => osc(f, t0, 3.2, 'sine', .14 * g * v, f * .985)); nz(t0, .5, .2 * v, 1800); },
  roll: (dur = 2.4) => { const n = Math.floor(dur / .05); for (let k = 0; k < n; k++) nz(k * .05, .06, .05 + .12 * k / n, 260 + 200 * k / n); osc(70, 0, dur, 'sine', .18, 95); },
  rise: (d = 1.6) => { osc(180, 0, d, 'sawtooth', .03, 900, 1400); nz(0, d, .12, 900); },
  chime: (t0 = 0) => [0, 4, 7, 12].forEach((s, k) => { const f = 784 * Math.pow(2, s / 12); osc(f, t0 + k * .07, .9, 'sine', .07); osc(f * 2, t0 + k * .07, .5, 'sine', .025); }),
  sho: (t0 = 0, d = 3) => [440, 554, 659, 740, 880].forEach((f, k) => osc(f, t0 + k * .02, d, 'sine', .025)),
  fanfare: (t0 = 0) => { const seq = [[0, .16], [0, .16], [0, .16], [5, .5], [9, .3], [7, .18], [12, .9]]; let t = t0; seq.forEach(([s, d]) => { const f = 392 * Math.pow(2, s / 12); osc(f, t, d + .1, 'sawtooth', .07, 0, 2200); osc(f * 1.5, t, d + .1, 'sawtooth', .03, 0, 1800); osc(f / 2, t, d + .1, 'triangle', .06); t += d; });
    SND.taiko(t0 + .48, .8); SND.taiko(t0 + 1.4, 1); SND.sho(t + .05, 2.6); },
  whoosh: (t0 = 0) => { nz(t0, .45, .18, 1500); osc(500, t0, .4, 'sine', .03, 1500); },
  stamp: (t0 = 0) => { osc(90, t0, .35, 'sine', .45, 40); nz(t0, .12, .4, 900); },
};

// ---------- texturas pintadas ----------
const woodTex = () => tex(cv(512, 512, (g, W, H) => { g.fillStyle = '#9a6a3c'; g.fillRect(0, 0, W, H); for (let k = 0; k < 8; k++) { const y = k * H / 8; const gr = g.createLinearGradient(0, y, 0, y + H / 8); gr.addColorStop(0, `hsl(28,${38 + k % 3 * 6}%,${36 + (k * 7) % 9}%)`); gr.addColorStop(1, `hsl(26,40%,${30 + (k * 5) % 8}%)`); g.fillStyle = gr; g.fillRect(0, y, W, H / 8);
  g.strokeStyle = 'rgba(40,20,5,.25)'; g.lineWidth = 1.4; for (let j = 0; j < 9; j++) { g.beginPath(); const yy = y + 4 + j * (H / 8 - 8) / 9; g.moveTo(0, yy); for (let x = 0; x <= W; x += 32) g.lineTo(x, yy + Math.sin(x * .02 + j + k) * 2.2); g.stroke(); } g.fillStyle = 'rgba(20,10,0,.55)'; g.fillRect(0, y, W, 2.5); } }), [3, 2]);
const kohakuTex = () => tex(cv(256, 64, (g, W, H) => { for (let k = 0; k < 4; k++) { const x = k * W / 4; const gr = g.createLinearGradient(x, 0, x + W / 4, 0); const c = k % 2 ? ['#f6f1e6', '#ffffff', '#d8d0c0'] : ['#b8141e', '#e02a2a', '#8c0e16']; gr.addColorStop(0, c[2]); gr.addColorStop(.45, c[1]); gr.addColorStop(1, c[0]); g.fillStyle = gr; g.fillRect(x, 0, W / 4, H); }
  const sh = g.createLinearGradient(0, 0, 0, H); sh.addColorStop(0, 'rgba(0,0,0,.25)'); sh.addColorStop(.15, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.18)'); g.fillStyle = sh; g.fillRect(0, 0, W, H); }), [7, 1]);
const goldLeaf = (g, W, H) => { const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#c99a3a'); gr.addColorStop(.5, '#f0cf72'); gr.addColorStop(1, '#b8862c'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const s = 64; for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,240,190' : '150,100,20'},${rnd(.04, .14)})`; g.fillRect(x, y, s, s); g.strokeStyle = 'rgba(120,80,20,.18)'; g.strokeRect(x + .5, y + .5, s, s); } };
// biombo de pan de oro: nubes suyari-gasumi, sol rojo, pino y olas
// Pintura continua para las seis hojas del biombo. Dos planos de tinta,
// horizonte de papel, monumento, reflejo y ramas en primer término.
const estampas = {
  sensoji:   ['#612154','#ed6645','#ffdfa0','#6c1832','puerta'],
  chureito:  ['#3366a1','#f08c96','#fff4d4','#952838','fuji'],
  katsuoji:  ['#b13b24','#ffab3d','#fff0ad','#a91b2a','daruma'],
  kinkakuji: ['#155061','#69ac91','#fff4ad','#e89631','oro'],
  ginkakuji: ['#183971','#54a8bd','#e4fcff','#aabccc','plata'],
  yasaka:    ['#24386b','#db5777','#ffdd98','#287160','leon'],
  nara:      ['#307379','#b0ca74','#fff4ac','#b9442b','ciervo'],
  shibuya:   ['#26134c','#803ba4','#ffa5ab','#fc4888','ciudad'],
  kasuga:    ['#191336','#3c466e','#ffdea1','#bb3926','faroles'],
  zojoji:    ['#321e59','#d85d85','#fff0a3','#d4382a','torre']
};
const tinta = () => { try { return localStorage.kFzBiombo !== '0'; } catch (_) { return true; } };
const paisajeFinal = id => cv(2048,640,(g,w,h)=>{
  const [alto,medio,luz,laca,tema]=estampas[id];
  const oscuro='#191d39', oro='#ffe4a0', mar='#183859';
  const caja=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b);};
  const oval=(x,y,r,b,c,t=0)=>{g.beginPath();g.ellipse(x,y,r,b,t,0,Math.PI*2);g.fillStyle=c;g.fill();};
  const trazo=(x,y,a,b,c,grosor)=>{g.strokeStyle=c;g.lineWidth=grosor;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke();};
  const forma=(c,...p)=>{g.beginPath();for(let j=0;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);g.closePath();g.fillStyle=c;g.fill();};
  let semilla=15;
  const azar=()=>((semilla=semilla*16807%2147483647)/2147483647);
  const cielo=g.createLinearGradient(0,0,0,485);
  [alto,medio,luz].forEach((c,j)=>cielo.addColorStop(j*.5,c));
  caja(0,0,w,h,cielo);
  const halo=g.createRadialGradient(715,190,85,715,190,320);
  halo.addColorStop(0,luz+'c9');halo.addColorStop(1,luz+'00');
  caja(395,0,640,510,halo);oval(715,190,101,101,'#fff6ca');
  for(let j=0;j<82;j++) {
    const x=azar()*w,y=azar()*300;
    oval(x,y,j%3+1,j%3+1,'#fff4c88a');
    if(j%6===0) {trazo(x-7,y,x+7,y,oro,1);trazo(x,y-8,x,y+8,oro,1);}
  }
  for(let j=0;j<18;j++){
    const x=azar()*w,y=60+azar()*325;
    trazo(x-130,y,x+95,y,luz+'60',7);
    trazo(x-110,y+11,x+14,y+11,luz+'80',3);
  }
  for(let j=0;j<3;j++){
    g.beginPath();g.moveTo(0,505);
    for(let x=0;x<=w;x+=8)g.lineTo(x,290+j*62+40*Math.sin(x/143+j*6)+24*Math.cos(x/89+j)+azar()*(3+j*4));
    g.lineTo(w,505);g.fillStyle=[alto+'69',mar+'95',mar+'c8'][j];g.fill();
  }
  if(tema==='fuji'){
    forma('#464f91',100,470,451,285,653,113,777,113,984,291,1230,470);
    forma('#a4839e',110,470,451,285,653,113,701,113,597,289);
    forma('#fff6ef',499,245,653,113,777,113,939,254,791,178,814,246,745,184,706,277,670,181,579,251,606,188);
  }
  const santuario=(x,y,n,escala)=>{
    g.save();g.translate(x,y);g.scale(escala,escala);
    for(let j=0;j<n;j++){
      const a=161-j*21, b=-j*77;
      caja(-a,b-65,2*a,66,laca);
      for(let u=-a+8;u<a-10;u+=26){
        caja(u,b-54,20,43,oscuro);caja(u+3,b-51,12,30,luz);
        caja(u+8,b-51,2,30,laca);caja(u,b-36,20,3,laca);
      }
      caja(-a-12,b-10,2*a+24,7,oro);
      forma(oscuro,-a-56,b-100,-a-24,b-87,-a*.63,b-101,-a*.38,b-127,a*.38,b-127,a*.63,b-101,a+24,b-87,a+56,b-100,a+34,b-65,-a-34,b-65);
      trazo(-a-40,b-65,a+40,b-65,oro,5);
      trazo(-a*.44,b-127,a*.44,b-127,oro,6);
    }
    trazo(0,-n*77-46,0,-n*77-115,oscuro,6);
    for(let j=0;j<4;j++)oval(0,-n*77-53-j*11,16-2*j,4,oro);
    g.restore();
  };
  const farol=(x,y,r)=>{
    trazo(x,y,x,0,oscuro,3);
    oval(x,y,r,r*1.27,laca);oval(x,y,r*.77,r*1.26,'#ff9141');oval(x,y,r*.55,r*1.27,luz);
    for(let j=-3;j<=3;j++)trazo(x-r*.91,y+j*r*.28,x+r*.91,y+j*r*.28,'#bf482593',2);
    for(const j of [-1,1])caja(x-r*.62,y+j*r*1.17-5,r*1.24,10,oscuro);
    trazo(x,y+r*1.28,x,y+r*2.1,oro,6);
  };
  if(tema==='ciudad'||tema==='torre'){
    for(let i=0;i<42;i++){
      const x=i*50,y=(tema==='ciudad'?115:260)+azar()*175;
      caja(x,y,51,495-y,oscuro);caja(x,y,6,495-y,laca);
      for(let a=0;a<3;a++)for(let b=y+12;b<476;b+=21)if(azar()>.35)caja(x+10+a*13,b,8,10,azar()<.5?luz:'#7ee8ff');
      if(i%5===1)caja(x+4,y-18,66,27,laca);
    }
    if(tema==='torre'){
      for(let j=0;j<12;j++){
        const y=91+j*33,a=8+j*j*.88,b=a+10;
        for(const dir of [-1,1]){
          trazo(1450+dir*a,y,1450+dir*b,y+34,laca,12);
          trazo(1450+dir*a,y,1450-dir*b,y+34,oro,4);
        }
        if(j===5||j===8)caja(1440-a,y,a*2+20,14,luz);
      }
      trazo(1450,92,1450,20,oro,7);
    }
  } else if(tema==='puerta'||tema==='faroles'){
    for(const dir of [-1,1]){
      const x=1400+dir*139;
      trazo(x,222,x+dir*13,496,laca,37);trazo(x-11,222,x-11+dir*13,496,oro,6);
      farol(1400+dir*69,360,30);
    }
    forma(oscuro,1120,140,1190,163,1610,163,1680,140,1650,202,1150,202);
    caja(1160,202,480,32,laca);caja(1190,260,420,18,laca);caja(1370,206,60,75,oro);
    santuario(382,482,3,.8);
    if(tema==='faroles')for(let j=0;j<8;j++)farol(j<4?50+90*j:1660+(j-4)*100,138+(j%4)*60,32);
  } else if(tema==='leon'||tema==='daruma'){
    const leon=tema==='leon';
    for(let j=0;j<3;j++){
      const x=[502,1705,1350][j],y=492,r=[94,105,177][j];
      oval(x,y-r,r,r,laca);oval(x,y-r*1.23,.81*r,.62*r,leon?'#104343':'#ffeacd');
      for(const d of [-1,1]){
        const a=x+d*r*.36;
        oval(a,y-r*1.28,.24*r,.23*r,oro);oval(a,y-r*1.26,.13*r,.14*r,oscuro);
        trazo(a+d*r*.22,y-r*1.61,a-d*r*.24,y-r*1.45,oscuro,r*.09);
        if(leon)oval(a+d*r*.27,y-r*1.83,r*.19,r*.3,oro,d*.55);
      }
      oval(x,y-r*.63,.63*r,.32*r,oscuro);
      for(let u=-2;u<=2;u++)caja(x+u*r*.18-.071*r,y-r*.89,r*.14,r*(leon ? .21 : .08),oro);
    }
  } else {
    santuario(1410,489,tema==='fuji'?4:tema==='oro'?3:2,1.02);
    if(tema==='ciervo'){
      for(const d of [-1,1]){
        trazo(580,294,580+75*d,185,oscuro,9);trazo(580+45*d,229,580+47*d,175,oscuro,7);
        oval(580+52*d,299,35,14,oscuro,-d*.5);
      }
      oval(580,324,40,49,oscuro);trazo(580,337,531,406,oscuro,46);oval(502,406,89,45,oscuro);
      for(let j=0;j<6;j++)oval(451+15*j,398+(j%2)*11,5,4,oro);
      for(let j=0;j<4;j++)trazo([440,474,541,557][j],427,438+j*40,498,oscuro,11);
    }
  }
  caja(0,490,w,150,mar);caja(0,488,w,6,oro);
  for(let j=0;j<440;j++){
    const y=azar()*150;
    const x=j%3===0?azar()*w:(j%3===1?710:1380)+(azar()-.5)*(275+y*1.4);
    caja(x,490+y,14+azar()*87,1+azar()*4,j%4?luz+'86':medio);
  }
  for(const dir of [-1,1]){
    g.save();if(dir<0){g.translate(w,0);g.scale(-1,1);}
    trazo(-20,550,94,157,oscuro,43);trazo(94,157,393,31,oscuro,27);
    for(let j=0;j<340;j++){
      const x=azar()*489,y=azar()*166-x*.21;
      oval(x,y,14+azar()*15,9,[oscuro,mar,alto,laca,oro][Math.floor(azar()*4.21)],x*.008);
    }
    g.restore();
  }
});
// Abanico de victoria. Un solo pliego articulado sobre varillas, con el
// color y el emblema de la figura. Los rayos se abren desde la bisagra real.
const sellos={
  neko:['#bc3d69','pata',9], kappa:['#208078','ola',7], kitsune:['#dd5429','llama',9],
  hakuryu:['#417cb7','nube',9], ryu:['#03876c','llama',7], geisha:['#a73e7f','flor',7],
  komaa:['#943948','pata',7], komaun:['#4954a6','pata',8], tengu:['#ad3230','pluma',7],
  raijin:['#7144ac','rayo',8], inoshishi:['#98512f','hoja',7], zumian:['#3c52a2','nudo',7],
  samurai:['#b82c33','espada',8], grulla:['#317498','pluma',9], fenix:['#df4c24','pluma',8],
  kodama:['#308355','hoja',9], monje:['#593e91','loto',7], buda:['#ac4b24','loto',8],
  tanuki:['#894628','hoja',8], yukata:['#487db6','flor',9], shafu:['#275c80','nudo',9],
  abuelo:['#67714c','loto',9], mono:['#ab4e27','flor',8]
};
const papel=(color,tipo,n)=>cv(1024,256,(g,w,h)=>{
  const gr=g.createLinearGradient(0,0,0,h);
  ['#fff9c7','#ffbe43',color,color,'#401f44','#201736'].forEach((c,i)=>gr.addColorStop([0,.05,.18,.55,.86,1][i],c));
  g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.fillStyle='#ffe5a0';
  for(const y of [4,32,36,112,116,237,246])g.fillRect(0,y,w,y===112?4:2);
  g.strokeStyle=g.fillStyle;g.lineCap='round';g.lineJoin='round';g.lineWidth=5;
  const petalo=(x,y,a,b,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,Math.PI*2);g.fill();};
  const trazo=(...p)=>{g.beginPath();for(let j=0;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);g.stroke();};
  for(let j=0;j<n;j++){
    const x=(j+.5)*w/n;
    g.save();g.translate(x,75);
    switch(tipo){
      case 'pata':
        petalo(0,7,16,11);for(let k=-1;k<=1;k++)petalo(16*k,-14+6*Math.abs(k),5,7,k*.46);break;
      case 'flor':
        for(let k=0;k<5;k++){petalo(0,-15,7,9);g.rotate(Math.PI*.4);}petalo(0,0,4,4);break;
      case 'nube':
        petalo(0,-6,14,13);petalo(-16,0,10,8);petalo(14,0,11,8);trazo(-15,15,24,15);break;
      case 'ola':
        for(const r of [8,16,24]){g.beginPath();g.arc(0,10,r,Math.PI,2*Math.PI);g.stroke();}break;
      case 'llama':
        g.beginPath();g.moveTo(0,21);g.bezierCurveTo(-31,10,-3,-8,-4,-25);g.quadraticCurveTo(13,-16,8,0);g.lineTo(16,-7);g.quadraticCurveTo(24,16,0,21);g.fill();break;
      case 'rayo':trazo(6,-22,-13,3,10,-4,-7,21);break;
      case 'hoja':petalo(-8,3,7,14,-.68);petalo(9,-5,8,17,.69);trazo(0,9,0,18);break;
      case 'nudo':
        for(const d of [-1,1]){g.beginPath();g.ellipse(d*10,-8,8,12,d*.72,0,7);g.stroke();trazo(0,0,d*15,19);}break;
      case 'espada':
        for(const d of [-1,1]){trazo(-d*19,18,d*19,-19);trazo(-d*18,4,-d*6,16);}break;
      case 'pluma':petalo(5,-6,9,20,.78);trazo(-17,16,0,0);break;
      case 'loto':petalo(0,-7,7,17);for(const d of [-1,1])petalo(d*15,6,6,16,-d*.86);break;
    }
    g.restore();
    for(let k=0;k<3;k++){g.beginPath();g.ellipse(x,228,14+13*k,35+24*k,0,Math.PI,2*Math.PI);g.stroke();}
    const a=w/n;
    const pliegue=g.createLinearGradient(x-a/2,0,x+a/2,0);
    pliegue.addColorStop(0,'#150c366b');pliegue.addColorStop(.47,'#fff0ba4d');pliegue.addColorStop(.5,'#fff6cf66');pliegue.addColorStop(1,'#28072352');
    g.fillStyle=pliegue;g.fillRect(x-a/2,0,a,h);
    g.fillStyle='#ffde84';g.fillRect(x-a/2,0,2,h);
  }
});
const abrirAbanico=(ctx,pj,wp)=>{
  const TH=T(), [color,tipo,n]=sellos[pj]||sellos.geisha, pasos=n*2;
  const geo=new TH.BufferGeometry(), idx=[], uv=[];
  const puntos=new TH.Float32BufferAttribute(new Float32Array((pasos+1)*6),3);
  for(let i=0;i<=pasos;i++){
    const j=i*2;
    uv.push(i/pasos,0,i/pasos,1);
    if(i)idx.push(j-2,j,j-1,j-1,j,j+1);
  }
  geo.setAttribute('position',puntos);geo.setAttribute('uv',new TH.Float32BufferAttribute(uv,2));geo.setIndex(idx);
  const m=new TH.MeshBasicMaterial({map:tex(papel(color,tipo,n)),side:TH.DoubleSide});
  const abanico=new TH.Mesh(geo,m);
  // La cámara del plano heroico no mira de frente. Centrar la bisagra
  // sobre su eje óptico y reservar un margen lateral en formato vertical.
  abanico.position.copy(wp);abanico.position.z-=1.12;abanico.position.y+=.08;
  abanico.position.x-=1.12*1.2/6.6;
  abanico.rotation.y=Math.atan2(1.2,6.6);
  const ajustar=()=>{abanico.scale.x=Math.min(1,Math.max(.58,ctx.st.cam.aspect*.91));};
  ajustar();
  abanico.frustumCulled=false;ctx.sc.add(abanico);
  return (k)=>{
    ajustar();
    abanico.visible=k>.002;
    if(!abanico.visible)return;
    const radio=2.34*(.24+.76*k);
    for(let i=0;i<=pasos;i++){
      const a=(i/pasos-.5)*2.71*k, x=Math.sin(a), y=Math.cos(a);
      puntos.setXYZ(i*2,.25*x,.25*y,0);
      puntos.setXYZ(i*2+1,radio*x,radio*y,i%2 ? .095 : 0);
    }
    puntos.needsUpdate=true;
  };
};
const byobuTex = () => cv(2048, 640, (g, W, H) => { goldLeaf(g, W, H);
  g.fillStyle = '#c8281e'; g.beginPath(); g.arc(W * .78, H * .3, 92, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.arc(W * .78 - 20, H * .3 - 24, 40, 0, 7); g.fill();
  const cloud = (x, y, w, h) => { const gr = g.createLinearGradient(0, y - h, 0, y + h); gr.addColorStop(0, '#fff4cc'); gr.addColorStop(1, '#e8c060'); g.fillStyle = gr; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y); for (let k = 0; k <= 6; k++) { const xx = x + w * k / 6; g.arc(xx, y, h * (.7 + (k % 2) * .25), Math.PI, 0); } g.lineTo(x + w, y + h); g.closePath(); g.fill(); g.strokeStyle = 'rgba(150,100,20,.35)'; g.lineWidth = 3; g.stroke(); };
  cloud(60, 120, 520, 36); cloud(900, 80, 620, 30); cloud(1500, 470, 480, 34); cloud(200, 520, 700, 30);
  g.fillStyle = '#2a4a8a'; for (let x = 0; x < W; x += 70) { g.beginPath(); g.arc(x + 35, H, 38, Math.PI, 0); g.fill(); } g.strokeStyle = '#f6efe0'; g.lineWidth = 4; for (let x = 0; x < W; x += 70) for (let r = 12; r < 36; r += 10) { g.beginPath(); g.arc(x + 35, H, r, Math.PI, 0); g.stroke(); }
  const trunk = (x0, y0, pts) => { g.strokeStyle = '#3a2a1a'; g.lineCap = 'round'; g.lineWidth = 34; g.beginPath(); g.moveTo(x0, y0); pts.forEach(p => g.quadraticCurveTo(p[0], p[1], p[2], p[3])); g.stroke(); g.lineWidth = 10; g.strokeStyle = '#5a4028'; g.stroke(); };
  trunk(420, 640, [[380, 470, 470, 360], [560, 250, 760, 220], [880, 200, 980, 240]]);
  const tuft = (x, y, r) => { g.fillStyle = '#1f4a2c'; g.beginPath(); g.ellipse(x, y, r * 1.5, r * .55, 0, 0, 7); g.fill(); g.strokeStyle = '#3a7a4a'; g.lineWidth = 3; for (let k = -6; k <= 6; k++) { g.beginPath(); g.moveTo(x + k * r * .2, y - r * .1); g.lineTo(x + k * r * .23, y - r * .55); g.stroke(); } };
  [[470, 350, 70], [600, 250, 80], [780, 210, 72], [960, 230, 66], [380, 470, 58], [700, 300, 54]].forEach(p => tuft(...p));
  g.fillStyle = 'rgba(80,40,0,.25)'; for (let k = 1; k < 6; k++) g.fillRect(k * W / 6 - 2, 0, 4, H); });
// tapa del tambor con mitsudomoe
const taikoHead = () => tex(cv(256, 256, (g, W) => { g.fillStyle = '#efe2c4'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.strokeStyle = '#2a1a10'; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.stroke();
  for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3; g.save(); g.translate(128, 128); g.rotate(a); g.fillStyle = k === 0 ? '#c8281e' : k === 1 ? '#1a1a1a' : '#e0a020'; g.beginPath(); g.arc(0, -32, 30, 0, 7); g.fill(); g.beginPath(); g.moveTo(30, -32); g.quadraticCurveTo(40, 30, -40, 52); g.quadraticCurveTo(10, 10, -30, -32); g.fill(); g.restore(); } }));
const lanternTex = (kj) => tex(cv(512, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#9a1010'); gr.addColorStop(.5, '#f04030'); gr.addColorStop(1, '#9a1010'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(60,0,0,.35)'; g.lineWidth = 2; for (let y = 10; y < H; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } g.fillStyle = '#150a05'; g.font = `900 150px ${MIN}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(kj, W * .25, H * .52); g.fillText(kj, W * .75, H * .52); }));
const podTex = (kj, c) => tex(cv(256, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a0e10'); gr.addColorStop(1, '#0c0405'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = c; g.lineWidth = 10; g.strokeRect(12, 12, W - 24, H - 24); g.lineWidth = 3; g.strokeRect(26, 26, W - 52, H - 52);
  const tg = g.createLinearGradient(0, 40, 0, 220); tg.addColorStop(0, '#fff6d0'); tg.addColorStop(.5, c); tg.addColorStop(1, '#6a4a10'); g.fillStyle = tg; g.font = `900 150px ${MIN}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(kj, W / 2, H / 2 + 6); }));
const medalTex = (kj) => tex(cv(256, 256, (g, W) => { const gr = g.createRadialGradient(100, 90, 10, 128, 128, 128); gr.addColorStop(0, '#fff6c8'); gr.addColorStop(.55, '#f0c040'); gr.addColorStop(1, '#a87010'); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
  g.strokeStyle = '#8a5a08'; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke(); g.setLineDash([4, 8]); g.lineWidth = 4; g.beginPath(); g.arc(128, 128, 100, 0, 7); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#b8141e'; g.font = `900 120px ${MIN}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(kj, 128, 134); }));

// ---------- reflectores (cono de luz volumétrico + luz real + charco en el piso) ----------
const beamMat = (c) => new (T().ShaderMaterial)({ transparent: true, depthWrite: false, blending: T().AdditiveBlending, side: T().DoubleSide, fog: false,
  uniforms: { uC: { value: new (T().Color)(c) }, uI: { value: 0 } },
  vertexShader: 'varying float vH; varying vec3 vN, vV; void main(){ vH = -position.y; vec4 mv = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'uniform vec3 uC; uniform float uI; varying float vH; varying vec3 vN, vV; void main(){ float e = abs(dot(vN, vV)); float a = pow(e, 2.) * mix(.5, .12, clamp(vH, 0., 1.)) * uI; gl_FragColor = vec4(uC * a, a); }' });
const makeSpot = (ctx, from, c = '#fff4d8') => { const TH = T(), sc = ctx.sc;
  const geo = new TH.ConeGeometry(1, 1, 32, 1, true); geo.translate(0, -.5, 0); const m = beamMat(c), cone = new TH.Mesh(geo, m); cone.renderOrder = 5; cone.frustumCulled = false; sc.add(cone);
  const pool = new TH.Mesh(new TH.CircleGeometry(1, 32), new TH.MeshBasicMaterial({ map: ctx.glow, color: new TH.Color(c), transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: 0 })); pool.rotation.x = -Math.PI / 2; pool.renderOrder = 4; sc.add(pool);
  const L = new TH.PointLight(new TH.Color(c), 0, 9, 1.6); L.userData.spot = 1; sc.add(L); // el three recortado no trae SpotLight: luz puntual sobre el blanco
  const S = { from: from.clone(), at: new TH.Vector3(0, 1, 0), on: 0, r: 1.3, cone, pool, L, set(at, y0) { this.at.copy(at); this._y = y0 == null ? this._y || 1 : y0; } };
  const up = new TH.Vector3(0, -1, 0), d = new TH.Vector3();
  ctx.upd(() => { const floorY = S._y || 1; d.copy(S.at).sub(S.from); const len = d.length() || 1; cone.position.copy(S.from); cone.quaternion.setFromUnitVectors(up, d.clone().normalize()); cone.scale.set(S.r, len, S.r); m.uniforms.uI.value = S.on;
    pool.position.set(S.at.x, floorY + .03, S.at.z); pool.scale.setScalar(S.r * 1.15); pool.material.opacity = S.on * .55; L.position.set(S.at.x, floorY + 3.2, S.at.z + 1.6); L.intensity = S.on * 34; });
  return S; };

// ---------- escenario ----------
const STAGE_Y = 1.0;
const buildStage = (st, bi) => { const TH = T(); const sc = st.newScene(); st.escenaFinal(sc); st.orbOn = false; st.post = null;
  st.camAt.set(0, 2, 0); st.camT.set(0, 4.5, 16); st.camP.copy(st.camT);
  const plaza = new TH.Mesh(new TH.PlaneGeometry(60, 60), new TH.MeshStandardMaterial({ color: 0x6a6458 })); plaza.rotation.x = -Math.PI / 2; plaza.receiveShadow = true; sc.add(plaza);
  const LJ = G.FZ_LUJO; let ctx = LJ && LJ.world(st, sc, 'matsuri', { c: new TH.Vector3(0, 0, 0), back: new TH.Vector3(0, 0, -1), floorCol: '#5c564c', floorKind: 4, parts: 'motes', fuji: 1, fujiTh: .3, pool: 30 });
  if (!ctx) { sc.background = new TH.Color('#0b1030'); sc.fog = new TH.Fog('#0b1030', 30, 120); ctx = { sc, st, U: { uT: { value: 0 } }, night: true, upd: (f) => { const g = (t, dt) => { if (st.s !== sc) { const i = st.upd.indexOf(g); if (i >= 0) st.upd.splice(i, 1); return; } f(t, dt); }; st.upd.push(g); } }; }
  ctx.glow = st.glow;
  // dibujo propio: siempre a la pantalla completa (algunos efectos del tablero o minijuegos dejan otro destino, recorte o ventana puestos)
  const v2 = new TH.Vector2(); st.render2 = null; ctx.upd(() => { const r = st.r; r.setRenderTarget(null); r.setScissorTest(false); r.getSize(v2); r.setViewport(0, 0, v2.x, v2.y); });
  // tarima: madera arriba, cortina kōhaku en los lados
  const kh = kohakuTex(), kh2 = kohakuTex(); kh2.repeat.set(4, 1); const skirt = new TH.MeshStandardMaterial({ map: kh, roughness: .85 }), skirt2 = new TH.MeshStandardMaterial({ map: kh2, roughness: .85 });
  const top = new TH.MeshStandardMaterial({ map: woodTex(), roughness: .55 }), dark = new TH.MeshStandardMaterial({ color: 0x1a1008, roughness: .6 });
  const base = new TH.Mesh(new TH.BoxGeometry(15, STAGE_Y, 7.5), [skirt2, skirt2, top, dark, skirt, skirt]); base.position.set(0, STAGE_Y / 2, -.5); base.receiveShadow = true; base.castShadow = true; sc.add(base);
  // La tapa quedaba por encima del entablado y lo ocultaba por completo.
  const barniz=top.clone();
  barniz.roughness=.41;
  barniz.emissiveMap=top.map;
  barniz.emissive.set(0x92472d);
  barniz.emissiveIntensity=.34;
  const lip = new TH.Mesh(new TH.BoxGeometry(15.3, .12, 7.8), barniz); lip.position.set(0, STAGE_Y + .02, -.5); lip.receiveShadow = true; sc.add(lip);
  for (let k = 0; k < 3; k++) { const s = new TH.Mesh(new TH.BoxGeometry(4.2, STAGE_Y * (k + 1) / 4, .45), top); s.position.set(0, STAGE_Y * (k + 1) / 8, 3.6 - k * .45 + .45); s.receiveShadow = true; sc.add(s); }
  // biombo dorado de 6 hojas en zigzag
  const id = G.FZ_BOARDS?.[bi]?.id;
  const pintura = tinta() && estampas[id];
  for(const tela of [skirt,skirt2]){
    tela.emissiveMap=tela.map;
    tela.emissive.set(0xffc595);
    tela.emissiveIntensity=.21;
  }
  // Las seis hojas comparten una textura y ajustan sus coordenadas UV.
  const t = tex(pintura ? paisajeFinal(id) : byobuTex()), bw = 2.25, bh = 4.4;
  const lienzo = pintura ? new TH.MeshBasicMaterial({map:t}) :
    new TH.MeshStandardMaterial({map:t,roughness:.35,metalness:.25,emissive:0x3a2808,emissiveIntensity:.5});
  for (let k = 0; k < 6; k++) {
    const fr = new TH.Group(), pan = new TH.Mesh(new TH.BoxGeometry(bw, bh, .06), [dark, dark, dark, dark, lienzo, dark]); fr.add(pan);
    const uv=pan.geometry.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setX(j,(k+uv.getX(j))/6);
    [[0, bh / 2, bw + .1, .1], [0, -bh / 2, bw + .1, .1]].forEach(([x, y, w, h]) => { const b = new TH.Mesh(new TH.BoxGeometry(w, h, .1), dark); b.position.set(x, y, 0); fr.add(b); });
    const x = (k - 2.5) * bw * .96; fr.position.set(x, STAGE_Y + bh / 2 + .05, -3.6 + (k % 2 ? -.28 : 0)); fr.rotation.y = (k % 2 ? -1 : 1) * .24; fr.traverse(o => { if (o.isMesh) o.castShadow = true; }); sc.add(fr); }
  // tambores taiko a los lados
  const hd = taikoHead(); [-5.7, 5.7].forEach((x) => { const g = new TH.Group(); const body = new TH.Mesh(new TH.CylinderGeometry(.72, .72, 1.0, 32, 1, true), new TH.MeshStandardMaterial({ color: 0x6a2a12, roughness: .45 })); g.add(body);
    [-1, 1].forEach(s => { const h = new TH.Mesh(new TH.CircleGeometry(.74, 32), new TH.MeshStandardMaterial({ map: hd, roughness: .7 })); h.position.y = s * .5; h.rotation.x = s * -Math.PI / 2; g.add(h); const rg = new TH.Mesh(new TH.TorusGeometry(.74, .04, 8, 40), new TH.MeshStandardMaterial({ color: 0xd8b060, metalness: .6, roughness: .3 })); rg.position.y = s * .48; rg.rotation.x = Math.PI / 2; g.add(rg); });
    g.rotation.x = Math.PI / 2; g.position.set(x, STAGE_Y + 1.05, -2.2); sc.add(g);
    const stand = new TH.Mesh(new TH.BoxGeometry(1.2, .3, .9), dark); stand.position.set(x, STAGE_Y + .15, -2.2); sc.add(stand); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); });
  // postes con grandes chōchin 祭
  const lan = []; [-8.2, 8.2].forEach((x, j) => { const post = new TH.Mesh(new TH.CylinderGeometry(.16, .2, 6.4, 12), new TH.MeshStandardMaterial({ color: 0x3a1a0a, roughness: .6 })); post.position.set(x, 3.2, 2.4); post.castShadow = true; sc.add(post);
    const arm = new TH.Mesh(new TH.BoxGeometry(1.4, .12, .12), dark); arm.position.set(x - Math.sign(x) * .6, 6.1, 2.4); sc.add(arm);
    const lt = new TH.Mesh(new TH.SphereGeometry(.62, 24, 18), new TH.MeshStandardMaterial({ map: lanternTex('祭'), emissive: 0xffffff, emissiveMap: lanternTex('祭'), emissiveIntensity: .85, roughness: .8 })); lt.scale.y = 1.35; lt.position.set(x - Math.sign(x) * 1.2, 5.1, 2.4); lt.rotation.y = Math.PI / 2 * -Math.sign(x) * .5; sc.add(lt);
    [-1, 1].forEach(s => { const cap = new TH.Mesh(new TH.CylinderGeometry(.36, .36, .12, 16), dark); cap.position.set(lt.position.x, lt.position.y + s * .82, 2.4); sc.add(cap); });
    const pl = new TH.PointLight(0xff8a40, 18, 14, 2); pl.position.copy(lt.position); sc.add(pl); lan.push(pl); });
  if (LJ && ctx.c) { try { LJ.string(ctx, new TH.Vector3(-7, 6.4, 2.4), new TH.Vector3(7, 6.4, 2.4), 13, { sag: 1.1, r: .2 }); LJ.string(ctx, new TH.Vector3(-14, 5.6, -8), new TH.Vector3(14, 5.6, -8), 17, { sag: 1.4, r: .24 }); LJ.torii(ctx, 0, -17, 3.6); LJ.toro(ctx, -11, 1, 1.4); LJ.toro(ctx, 11, 1, 1.4);
    const pts = LJ.scatter(ctx, LOW() ? 18 : 34, -1.3, 1.3, 22, 40); if (G.FZ_FX2) LJ.forest(ctx, 'pine', pts); } catch (e) { console.warn('final deco', e); } }
  // luz de escena (se puede bajar para el suspenso)
  const key = new TH.DirectionalLight(0xfff0dc, 1.4); key.position.set(4, 12, 12); key.target.position.set(0, 1.5, 0); sc.add(key); sc.add(key.target);
  const rim = new TH.DirectionalLight(0x8ab0ff, 1.1); rim.position.set(-6, 8, -10); sc.add(rim);
  ctx.key=key; ctx.rim=rim;
  const lights = []; sc.traverse(o => { if (o.isLight && !o.userData.spot) lights.push([o, o.intensity]); });
  ctx.dimK = 1; ctx.dim = (k, ms = 600) => { const k0 = ctx.dimK; return st.tween(ms, (e) => { ctx.dimK = k0 + (k - k0) * e; if(pintura)lienzo.color.setScalar(.14+.86*ctx.dimK); lights.forEach(([o, i0]) => { o.intensity = i0 * ctx.dimK; }); }); };
  // podio (escondido dentro de la tarima, sube al final)
  const POD = [[0, 1.25, '一', '#ffd45a'], [-2.7, .85, '二', '#e6ecf4'], [2.7, .55, '三', '#e0965a'], [5.0, .28, '四', '#b88a6a']];
  ctx.pods = POD.map(([x, h, kj, c]) => { const g = new TH.Group(); const front = new TH.MeshStandardMaterial({ map: podTex(kj, c), roughness: .35 }), side = new TH.MeshStandardMaterial({ color: 0x1a0809, roughness: .3, metalness: .1 }), gold = new TH.MeshStandardMaterial({ color: new TH.Color(c), metalness: .5, roughness: .3, emissive: new TH.Color(c), emissiveIntensity: .15 });
    const b = new TH.Mesh(new TH.BoxGeometry(2.1, h, 1.9), [side, side, gold, side, front, side]); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; g.add(b);
    const trim = new TH.Mesh(new TH.BoxGeometry(2.2, .07, 2.0), gold); trim.position.y = h; g.add(trim);
    g.position.set(x, STAGE_Y - h - .02, .4); g.userData.h = h; g.userData.top = () => new TH.Vector3(x, g.position.y + h + .04, .4); g.visible = false; sc.add(g); return g; });
  // tres reflectores colgados de la estructura
  ctx.spots = [new TH.Vector3(-6, 13, 7), new TH.Vector3(6, 13, 7), new TH.Vector3(0, 14, 9)].map((p, k) => makeSpot(ctx, p, ['#fff2d0', '#ffe4b0', '#ffffff'][k]));
  ctx.lan = lan; ctx.hanabi = LJ && ctx.c ? LJ.hanabi(ctx, { n: 3, R: 95, y0: 30, y1: 52, r: 15 }) : null;
  return ctx; };

// ---------- capa de pantalla (barras de cine, tarjetas, flash) ----------
// Solo el cine es transparente al tacto. Los cuadros interactivos del tablero usan .fzq.
const css = `
#fzov.fzq-on .fz-hud,#fzov.fzq-on .fz-rc,#fzov.fzq-on .fz-top .fz-tr,#fzov.fzq-on #fzround{opacity:0;pointer-events:none;transition:opacity .4s}
.fzq-cine{position:absolute;inset:0;z-index:30;pointer-events:none;font-family:'Baloo 2',system-ui,sans-serif;color:#fff;overflow:hidden}
.fzq-bar{position:absolute;left:0;right:0;height:11vh;background:#000;transition:transform .7s cubic-bezier(.6,0,.2,1)}.fzq-bar.t{top:0;transform:translateY(-100%)}.fzq-bar.b{bottom:0;transform:translateY(100%)}.fzq.bars .fzq-bar{transform:none}
.fzq-skip{position:absolute;right:max(14px,env(safe-area-inset-right));bottom:calc(11vh + 12px);pointer-events:auto;background:rgba(10,8,20,.55);color:#f6e6c0;border:1px solid rgba(255,212,90,.55);border-radius:999px;padding:6px 16px;font:600 14px 'Baloo 2',system-ui,sans-serif;letter-spacing:.08em;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.fzq-flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,#fff,#fff8 40%,#fff0 75%);opacity:0}.fzq-flash.go{animation:fzqFl .9s ease-out}
@keyframes fzqFl{0%{opacity:0}8%{opacity:1}100%{opacity:0}}
.fzq-title{position:absolute;left:0;right:0;top:calc(11vh + 4%);text-align:center;opacity:0;transition:opacity .5s}.fzq-title.on{opacity:1}
.fzq-title small{display:block;font:700 clamp(12px,2.2vw,17px)/1 'Baloo 2',sans-serif;letter-spacing:.45em;color:#ffd98a;text-transform:uppercase;margin-bottom:10px}
.fzq-title b{display:block;font:800 clamp(34px,7.5vw,76px)/1.02 ${MIN};letter-spacing:.04em;background:linear-gradient(180deg,#fff8de 0%,#ffd45a 48%,#b87a1a 52%,#ffe7a0 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 #3a1a00) drop-shadow(0 10px 24px #000a)}
.fzq-title i{display:block;width:min(420px,60vw);height:3px;margin:14px auto 0;background:linear-gradient(90deg,#ffd45a00,#ffd45a,#fff,#ffd45a,#ffd45a00);transform:scaleX(0);transition:transform .8s .2s cubic-bezier(.2,.8,.2,1)}.fzq-title.on i{transform:scaleX(1)}
.fzq-title em{display:block;margin-top:10px;font:600 clamp(14px,2.6vw,20px)/1.2 'Baloo 2',sans-serif;font-style:normal;color:#f6ecd8;text-shadow:0 2px 8px #000}
.fzq-lt{position:absolute;left:max(4vw,env(safe-area-inset-left));bottom:calc(11vh + 18px);display:flex;align-items:stretch;gap:0;transform:translateX(-120%);transition:transform .6s cubic-bezier(.2,.9,.2,1);max-width:92vw;filter:drop-shadow(0 10px 20px #000a)}.fzq-lt.on{transform:none}
.fzq-lt .k{display:grid;place-items:center;min-width:clamp(62px,11vw,92px);background:linear-gradient(160deg,#e4303a,#9a0e18);font:900 clamp(26px,5vw,44px)/1 ${MIN};color:#fff6e0;border-radius:12px 0 0 12px;box-shadow:inset 0 0 0 3px #fff3,inset 0 0 0 5px #9a0e18;padding:0 10px;writing-mode:horizontal-tb}
.fzq-lt .c{background:linear-gradient(90deg,#1a1020f2,#2a1830e6);border:1px solid #ffd45a66;border-left:0;border-radius:0 12px 12px 0;padding:10px 20px 10px 16px;min-width:0}
.fzq-lt .c small{display:block;font:700 clamp(11px,1.8vw,13px)/1 'Baloo 2',sans-serif;letter-spacing:.3em;color:#ffd98a;text-transform:uppercase}
.fzq-lt .c b{display:block;font:800 clamp(22px,4.6vw,38px)/1.1 'Baloo 2',sans-serif;color:#fff;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fzq-lt .c>span{display:block;font:600 clamp(13px,2.2vw,17px)/1.25 'Baloo 2',sans-serif;color:#efe2c8;margin-top:2px}
.fzq-seal{display:inline-grid;place-items:center;width:1.25em;height:1.25em;margin:0 .15em 0 .3em;vertical-align:-.2em;background:#c8201a;color:#fff5e0;font:900 .8em/1 ${MIN};border-radius:3px;box-shadow:inset 0 0 0 2px #fff5e0aa}
.fzq-coin{display:inline-block;width:1em;height:1em;margin:0 .15em 0 .3em;vertical-align:-.12em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6c0,#f0c040 45%,#a87010);box-shadow:inset 0 0 0 2px #8a5a0855}
.fzq-champ{position:absolute;left:50%;top:13vh;transform:translateX(-50%);text-align:center;width:96vw;opacity:0;transition:opacity .4s}.fzq-champ.on{opacity:1}
.fzq-champ .s{display:inline-grid;place-items:center;width:clamp(96px,18vw,150px);height:clamp(96px,18vw,150px);border-radius:14px;background:radial-gradient(circle at 40% 35%,#f0403a,#a80e14);color:#fff6e4;font:900 clamp(40px,8vw,64px)/1.02 ${MIN};grid-auto-flow:row;align-content:center;gap:2px;box-shadow:inset 0 0 0 5px #fff4,inset 0 0 0 9px #a80e14,0 12px 30px #000a;transform:rotate(-6deg) scale(3);opacity:0}
/* Abanico de luz tras el sello de campeón. */
.fzq-champ.on::before{content:"";position:absolute;z-index:-1;left:50%;top:clamp(48px,9vw,75px);
 width:68vmin;height:68vmin;border-radius:50%;pointer-events:none;
 background:repeating-conic-gradient(#ffd56e70 0deg,transparent 5deg 15deg);
 -webkit-mask-image:radial-gradient(black,transparent 69%);mask-image:radial-gradient(black,transparent 69%);
 animation:fzqAmanecer 4.6s ease-out both}
@keyframes fzqAmanecer{from{opacity:0;transform:translate(-50%,-50%) scale(.3)}
 18%{opacity:1}to{opacity:0;transform:translate(-50%,-50%) rotate(38deg) scale(1.55)}}
@media(prefers-reduced-motion:reduce){.fzq-champ.on::before{display:none}}
.fzq-champ.on .s{animation:fzqStamp .5s cubic-bezier(.5,0,.6,1.6) forwards}
@keyframes fzqStamp{0%{transform:rotate(-14deg) scale(3.2);opacity:0}60%{opacity:1}75%{transform:rotate(-6deg) scale(.9)}100%{transform:rotate(-6deg) scale(1);opacity:1}}
.fzq-champ small{display:block;margin-top:14px;font:700 clamp(12px,2.2vw,17px)/1 'Baloo 2',sans-serif;letter-spacing:.42em;color:#ffd98a;opacity:0;animation:fzqUp .6s .45s forwards}
.fzq-champ b{display:block;font:800 clamp(38px,9vw,92px)/1.05 'Baloo 2',sans-serif;background:linear-gradient(180deg,#fffbe8,#ffd45a 50%,#c08018 54%,#ffe9a8);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 #3a1a00) drop-shadow(0 12px 30px #000c);opacity:0;animation:fzqUp .7s .6s forwards}
.fzq-champ em{display:block;font:600 clamp(14px,2.4vw,19px)/1.2 'Baloo 2',sans-serif;font-style:normal;color:#f6ecd8;text-shadow:0 2px 8px #000;opacity:0;animation:fzqUp .6s .85s forwards}
/* Reservar la mitad inferior para la figura que aterriza. El retrato se
   activa sólo tras decodificarse. Si falta, se mantiene el sello de laca. */
.fzq-champ{--diam:clamp(78px,min(24vw,16vh),158px);top:12.6vh}
/* Medallón y nombre en una única banda. El gesto queda libre desde
   el primer fotograma, incluso antes de recibir la foto del personaje. */
.fzq-cine .fzq-champ{
  --diam:clamp(56px,min(14vh,18vw),112px);
  display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;
  text-align:left;gap:.2vh clamp(16px,2.5vw,32px);
  width:max-content;max-width:92vw;padding:.7vh 3.2vw .7vh .7vh;
  top:max(4.8vh,env(safe-area-inset-top));
  border-radius:65px 24px 24px 65px;
  background:linear-gradient(108deg,#21102fd1,#231738ef 55%,#161436c9);
  box-shadow:0 1px 0 #ffd780c9,inset 0 1px #fff6ae85,0 5px 16px #230f2a4a;
}
.fzq-cine .fzq-champ .s,.fzq-cine .fzq-medalla{grid-column:1;grid-row:1/4}
.fzq-cine .fzq-champ small,.fzq-cine .fzq-champ b,.fzq-cine .fzq-champ em{
  grid-column:2;margin:0;max-width:min(58vw,760px);overflow:hidden;white-space:nowrap;text-overflow:ellipsis;
}
.fzq-cine .fzq-champ small{font-size:clamp(10px,1.8vh,18px);letter-spacing:.12em;margin-top:.35vh}
.fzq-cine .fzq-champ b{line-height:1.26;font-size:clamp(22px,min(7.7vw,6.2vh),76px)}
.fzq-cine .fzq-champ em{background:none;box-shadow:none;padding:0 0 .42vh;border:0;font-size:clamp(12px,2.2vh,20px)}
.fzq-cine .fzq-champ.on::before{left:calc(var(--diam)*.5)}
@media(max-width:490px){
 .fzq-cine .fzq-champ{border-radius:48px 18px 18px 48px}
 .fzq-cine .fzq-champ small{font-size:10px;letter-spacing:.05em}
 .fzq-cine .fzq-champ em{font-size:12px;white-space:normal;line-height:1.3}
}
.fzq-champ.on::before{top:calc(var(--diam)*.5)}
.fzq-champ .s{width:var(--diam);height:var(--diam);font-size:calc(var(--diam)*.41)}
.fzq-medalla{display:none;width:var(--diam);height:var(--diam);position:relative;margin:0 auto;
  border-radius:50%;background:linear-gradient(145deg,#fffcd3,#ffa734 52%,#fff8c3 83%,#ef9e30);
  box-shadow:0 0 0 3px #412035,0 5px 0 2px #99501d,0 12px 24px #0c032a94}
.fzq-medalla.lista{display:block}
.fzq-medalla.lista+.s{display:none}
.fzq-medalla canvas,.fzq-medalla img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.fzq-medalla img{inset:8%;width:84%;height:84%;border-radius:50%;filter:drop-shadow(0 4px 3px #24163499)}
.fzq-medalla::after{content:"優勝";position:absolute;bottom:-3%;right:-9%;padding:.19em .33em;transform:rotate(-7deg);
  background:linear-gradient(#e74535,#991a20);border:2px solid #ffe6a4;border-radius:.28em;color:#fffbe9;
  font:900 calc(var(--diam)*.17)/1.12 ${MIN};box-shadow:0 2px 4px #24072588}
.fzq-champ small{letter-spacing:.24em;margin-top:1.8vh;font-size:clamp(11px,1.7vh,17px)}
.fzq-champ b{font-size:clamp(30px,min(8.5vw,7.2vh),82px);max-width:90vw;margin:auto;overflow-wrap:anywhere;text-wrap:balance}
.fzq-champ em{display:inline-block;font-size:clamp(13px,2vh,19px);padding:.35em 1em;border-radius:2em;
  background:#1d1638eb;border:1px solid #ffcf7e;color:#fff4da;box-shadow:0 3px 0 #35153277}
@media (prefers-reduced-motion:no-preference){
 .fzq-champ.on .fzq-medalla.lista{animation:fzqMedalla .58s cubic-bezier(.2,.8,.28,1) both}
}
@keyframes fzqMedalla{from{opacity:0;transform:translateY(-12%) scale(.62) rotate(-12deg)}
  68%{opacity:1;transform:scale(1.06) rotate(2deg)}to{transform:none}}
@media(max-height:540px){
 .fzq-champ{--diam:18vh;display:grid;grid-template-columns:auto auto;align-items:center;width:max-content;max-width:93vw;
   gap:0 4vw;text-align:left}
 .fzq-champ .s,.fzq-medalla{grid-column:1;grid-row:1/4}
 .fzq-champ b,.fzq-champ small,.fzq-champ em{grid-column:2;margin:0;max-width:69vw}
 .fzq-champ small{font-size:10px;letter-spacing:.1em}
 .fzq-champ em{font-size:12px;padding:.22em .76em}
 .fzq-champ b{font-size:clamp(22px,7vh,34px)}
 .fzq-champ.on::before{left:calc(var(--diam)*.5)}
}
@media(prefers-reduced-motion:reduce){
 .fzq-champ.on :is(.s,small,b,em){animation:none;opacity:1;transform:none}
}
@keyframes fzqUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
.fzq-tag{position:absolute;transform:translate(-50%,-100%);font:800 clamp(12px,2vw,16px)/1 'Baloo 2',sans-serif;color:#fff;background:#0009;border:2px solid var(--c);border-radius:999px;padding:3px 10px;white-space:nowrap;opacity:0;transition:opacity .4s}.fzq-tag.on{opacity:1}
.fzq-shake{animation:fzqSh .4s}@keyframes fzqSh{20%{transform:translate(6px,-4px)}40%{transform:translate(-5px,3px)}60%{transform:translate(3px,2px)}80%{transform:translate(-2px,-1px)}}
/* tabla final */
.fz-fin{position:fixed;inset:0;z-index:240;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 40%,#0000 0%,#0008 70%);animation:fzqUp .5s;padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));font-family:'Baloo 2',system-ui,sans-serif}
.fz-fin .pn{width:min(560px,94vw);max-height:92vh;overflow:auto;background:linear-gradient(180deg,#1c1226f2,#120a18f5);border:1px solid #ffd45a88;border-radius:20px;box-shadow:0 0 0 4px #0006,0 20px 60px #000c,inset 0 1px 0 #fff2;padding:18px 18px 16px;color:#f6ecd8}
.fz-fin h2{margin:0;text-align:center;font:800 clamp(24px,5vw,34px)/1.1 ${MIN};background:linear-gradient(180deg,#fff8de,#ffd45a 50%,#c08018 54%,#ffe7a0);-webkit-background-clip:text;background-clip:text;color:transparent}
.fz-fin .sub{text-align:center;font-size:13px;letter-spacing:.3em;color:#ffd98a;text-transform:uppercase;margin:4px 0 12px}
.fz-fin .rw{display:flex;align-items:center;gap:10px;padding:8px 10px;margin:6px 0;border-radius:14px;background:linear-gradient(90deg,#ffffff12,#ffffff06);border:1px solid #ffffff18;animation:fzqUp .45s both}
.fz-fin .rw.w{background:linear-gradient(90deg,#ffd45a33,#ffd45a0c);border-color:#ffd45a88}
.fz-fin .rk{display:grid;place-items:center;width:44px;height:44px;flex:none;border-radius:10px;font:900 24px/1 ${MIN};color:#2a1400;background:linear-gradient(160deg,#fff4c8,#d8a440)}
.fz-fin .rw:nth-child(2) .rk{background:linear-gradient(160deg,#ffffff,#aab4c4)}.fz-fin .rw:nth-child(3) .rk{background:linear-gradient(160deg,#ffe0c0,#b87040)}.fz-fin .rw:nth-child(n+4) .rk{background:linear-gradient(160deg,#e0d0c8,#7a6a62)}
.fz-fin .rw img{width:44px;height:44px;object-fit:contain;flex:none;filter:drop-shadow(0 3px 4px #0008)}
.fz-fin .rw .nm{flex:1;min-width:0}.fz-fin .rw .nm b{display:block;font-size:19px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fz-fin .rw .nm span{display:block;font-size:12.5px;color:#e6d6b8;line-height:1.25}
.fz-fin .sc{text-align:right;font-size:17px;font-weight:800;white-space:nowrap;color:#fff}.fz-fin .sc div{font-size:13px;color:#e6d6b8;font-weight:600}
.fz-fin .gn{margin-top:10px;padding:10px 12px;border-radius:12px;background:#ffffff0c;border:1px solid #ffffff14;font-size:14px;line-height:1.45}
.fz-fin .gn b{color:#fff}.fz-fin .gn .g{color:#ffd98a}
.fz-fin .un{margin-top:10px;padding:10px 12px;border-radius:12px;background:linear-gradient(90deg,#7a3cff44,#ff4d8a33);border:1px solid #c8a0ff88;font-size:15px;text-align:center}
.fz-fin .ok{display:block;width:100%;margin-top:14px;padding:13px;border:0;border-radius:14px;font:800 19px 'Baloo 2',system-ui,sans-serif;letter-spacing:.06em;color:#2a1400;background:linear-gradient(180deg,#fff1b8,#ffc93a 55%,#e09a10);box-shadow:0 5px 0 #8a5a08,0 10px 20px #0008;cursor:pointer}
.fz-fin .ok:active{transform:translateY(3px);box-shadow:0 2px 0 #8a5a08}
`;
const addCss = () => { if (!document.head) return; if (document.getElementById('fzq-css')) return; const s = document.createElement('style'); s.id = 'fzq-css'; s.textContent = css; document.head.appendChild(s); };

const layer = (S, ctx) => { addCss(); const ov = document.getElementById('fzov'); ov.classList.add('fzq-on'); const el = document.createElement('div'); el.className = 'fzq-cine';
  el.innerHTML = '<div class="fzq-flash"></div><div class="fzq-title"></div><div class="fzq-lt"></div><div class="fzq-champ"></div><div class="fzq-bar t"></div><div class="fzq-bar b"></div><button class="fzq-skip">Saltar</button>'; ov.appendChild(el);
  const U = { el, skip: false, tags: [] }; const $ = (q) => el.querySelector(q);
  $('.fzq-skip').onclick = () => { U.skip = true; $('.fzq-skip').remove(); };
  U.wait = (ms) => U.skip ? sleep(Math.min(ms, 60)) : sleep(ms);
  U.bars = (on) => el.classList.toggle('bars', on);
  U.flash = () => { const f = $('.fzq-flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); };
  U.shake = () => { const s = document.getElementById('fzst'); if (!s) return; s.classList.remove('fzq-shake'); void s.offsetWidth; s.classList.add('fzq-shake'); };
  U.title = (kick, big, sub) => { const t = $('.fzq-title'); if (big == null) { t.classList.remove('on'); return; } t.innerHTML = `${kick ? `<small>${kick}</small>` : ''}<b>${big}</b><i></i>${sub ? `<em>${sub}</em>` : ''}`; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); };
  U.lt = (k, kick, big, sub) => { const t = $('.fzq-lt'); if (k == null) { t.classList.remove('on'); return; } t.classList.remove('on'); void t.offsetWidth; t.innerHTML = `<div class="k">${k}</div><div class="c"><small>${kick}</small><b>${big}</b>${sub ? `<span>${sub}</span>` : ''}</div>`; requestAnimationFrame(() => t.classList.add('on')); };
  U.champ = (name, sub, pj) => { const t = $('.fzq-champ'); if (name == null) { t.classList.remove('on'); return; } t.innerHTML = `<div class="s"><span>優</span><span>勝</span></div><small>CAMPEÓN DE LA FIESTA KOTODAMA</small><b>${name}</b>${sub ? `<em>${sub}</em>` : ''}`;
    const medalla=G.FZ_SEL?.medalla?.(pj);
    if (medalla) t.prepend(medalla);
    t.classList.add('on'); };
  // etiquetas con el nombre encima de cada personaje
  const TH = T(), v = new TH.Vector3(); U.tag = (obj, name, col) => { const d = document.createElement('div'); d.className = 'fzq-tag'; d.style.setProperty('--c', col); d.textContent = name; el.appendChild(d); U.tags.push({ d, obj }); return d; };
  ctx.upd(() => { const st = S.st, w = st.host.clientWidth || innerWidth, h = st.host.clientHeight || innerHeight; U.tags.forEach(({ d, obj }) => { if (!obj.visible) { d.style.display = 'none'; return; } d.style.display = ''; obj.getWorldPosition(v); v.y += (obj.userData.h || 1.4) + .35; v.project(st.cam); d.style.left = ((v.x + 1) / 2 * w) + 'px'; d.style.top = ((1 - v.y) / 2 * h) + 'px'; }); });
  U.tagsOn = (on) => U.tags.forEach(t => t.d.classList.toggle('on', on));
  U.done = () => { ov.classList.remove('fzq-on'); el.remove(); };
  return U; };

// ---------- cámara a mano ----------
const camTo = (st, pos, at, ms, e = ease) => { const a0 = st.camAt.clone(), p0 = st.camP.clone(); if (!ms) { st.camAt.copy(at); st.camP.copy(pos); st.camT.copy(pos); return Promise.resolve(); }
  return st.tween(ms, (k) => { st.camAt.lerpVectors(a0, at, k); st.camP.lerpVectors(p0, pos, k); st.camT.copy(st.camP); }, e); };
// distancia para que quepa un ancho w (y un alto h) con la cámara actual (iPhone vertical incluido)
const fit = (st, w, h) => { const c = st.cam, vf = c.fov * Math.PI / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * c.aspect); return Math.max(w / 2 / Math.tan(hf / 2), h / 2 / Math.tan(vf / 2)); };
// Un punto de llegada calculado con el campo de visión y las medidas
// del intérprete. El centro óptico queda por encima de los ojos para
// dejar libre el espacio del medallón. No se escala nunca el cuerpo.
function planoEstrella(st,pie,actor,pj){
  const alto=actor.userData.h||1.47;
  const largo=pj==='hakuryu',alas=pj==='fenix'||pj==='grulla';
  const ancho=largo?2.45:alas?2.09:1.86;
  const cuadro=Math.max(alto*(largo?2.58:2.08),ancho*alto/st.cam.aspect);
  const radio=cuadro/(2*Math.tan(st.cam.fov*Math.PI/360));
  const at=pie.clone(),pos=pie.clone(),b=alto*(largo?.71:.54);
  at.y+=b+cuadro*.096;
  const giro=Math.atan2(1.2,6.6);
  pos.x+=Math.sin(giro)*radio;
  pos.y+=b+cuadro*.017;
  pos.z+=Math.cos(giro)*radio;
  return {pos,at};
}
// Desacelerar el acercamiento desde el plano general. Volver a calcular
// el encuadre sólo si la tableta gira antes del segundo saludo.
function retratoFinal(st,pie,actor,pj,calma,skip){
  const ojo=st.camP.clone(),mira=st.camAt.clone();
  let aspecto=st.cam.aspect,final=planoEstrella(st,pie,actor,pj),inicio=0;
  return st.tween(skip?50:calma?660:1110,t=>{
    if(aspecto!==st.cam.aspect){
      aspecto=st.cam.aspect;final=planoEstrella(st,pie,actor,pj);
      ojo.copy(st.camP);mira.copy(st.camAt);inicio=t;
    }
    const k=t>=1?1:(t-inicio)/(1-inicio);
    // Distancia geométrica para que el zoom en vertical no acelere al llegar.
    const a=ojo.distanceTo(mira),b=final.pos.distanceTo(final.at);
    const mezcla=a<.001||Math.abs(a-b)<.001?k:(a-a*Math.pow(b/a,k))/(a-b);
    st.camAt.lerpVectors(mira,final.at,mezcla);
    st.camP.lerpVectors(ojo,final.pos,mezcla);
    st.camT.copy(st.camP);
  },k=>k*k*(3-2*k));
}
// Partir de la posición real del plano anterior, sin salto de altura ni de radio.
const orbit = (st, c, R, y, destino, ms, actor) => {
  const dx = st.camP.x - c.x, dz = st.camP.z - c.z;
  const radio = Math.hypot(dx, dz), inicio = Math.atan2(dx, dz);
  const altura = st.camP.y, mira = st.camAt.clone();
  return st.tween(ms, (k) => {
    const a = inicio + (destino - inicio) * k, r = radio + (R - radio) * k;
    st.camP.set(c.x + Math.sin(a) * r, altura + (c.y + y - altura) * k, c.z + Math.cos(a) * r);
    st.camT.copy(st.camP);
    st.camAt.lerpVectors(mira, c, k);
    if (actor) actor.rotation.y = a * .4 + (actor.userData.flyer ? .63 : 0);
  }, k => k * k * (3 - 2 * k));
};

const FK = () => G.FZK || {};
const act = (o, n, s) => {
  const f = FK().act; if (!f || !o) return;
  const has = o.userData.has;
  if (n === 'wave' && has && !has('wave')) n = has('fist') ? 'fist' : 'cheer';
  f(o, n, s);
};

// La simulación de la cola debe seguir al podio desde el primer cuadro.
// En coordenadas de mundo intentaría alcanzar al hocico desde el origen.
function posarDragon(m){
  if(!m.userData.flyer)return;
  m.userData.hold=true;
  m.userData.pedestal=true;
  m.userData.cap=1;
  m.scale.setScalar(.83);
  m.userData.snap?.(1/60);
}
// personajes del escenario (copias nuevas; las del tablero se quedan como estaban)
const cast = async (S, ctx) => { if (ctx.mons) return ctx.mons; const mk = FK().makeMon; ctx.mons = [];
  for (const p of S.pl) { let m = null; try { m = mk ? await mk(p.c, 1.4) : null; } catch (e) { console.warn('final mon', e); } if (!m) { m = new (T().Group)(); m.userData.h = 1.4; } m.userData.noFace = true; m.traverse(o => { if (o.isMesh) o.castShadow = true; }); S.st.s.add(m); posarDragon(m); S.st.lk && S.st.lk.track && S.st.lk.track(m); ctx.mons.push(m); }
  return ctx.mons; };
const lineX = (n, i) => (i - (n - 1) / 2) * Math.min(2.6, 9 / Math.max(1, n - 1 || 1));

// barrido de reflectores sobre varios puntos y luego se fijan en uno
const sweep = async (U, ctx, pts, win, ms) => { const sp = ctx.spots.slice(0, 2), st = ctx.st; sp.forEach(s => { s.r = 1.05; }); const t0 = performance.now(); let cur = sp.map((s, k) => (k + 1) % pts.length);
  sp.forEach((s, k) => s.set(pts[cur[k]], STAGE_Y)); await st.tween(300, (e) => sp.forEach(s => { s.on = e; }));
  let iv = U.skip ? 0 : 220; while (performance.now() - t0 < ms && !U.skip) { sp.forEach((s, k) => { cur[k] = (cur[k] + 1 + Math.floor(Math.random() * (pts.length - 1))) % pts.length; }); const fr = sp.map(s => s.at.clone());
    await st.tween(iv, (e) => sp.forEach((s, k) => s.at.lerpVectors(fr[k], pts[cur[k]], e))); SND.ka(); iv = Math.min(520, iv * 1.12); }
  const fr = sp.map(s => s.at.clone()); await st.tween(U.skip ? 60 : 420, (e) => sp.forEach((s, k) => s.at.lerpVectors(fr[k], win, e)), eOut); };

// medalla de oro con listón que baja hasta el ganador del premio
const medal = (ctx, kj, at) => { const TH = T(), g = new TH.Group(); const face = new TH.MeshStandardMaterial({ map: medalTex(kj), metalness: .35, roughness: .3, emissive: 0x6a4808, emissiveIntensity: .45 }), rimM = new TH.MeshStandardMaterial({ color: 0xd8a030, metalness: .6, roughness: .25, emissive: 0x4a3008, emissiveIntensity: .4 });
  const d = new TH.Mesh(new TH.CylinderGeometry(.48, .48, .09, 40), [rimM, face, face]); d.rotation.x = Math.PI / 2; g.add(d);
  const rib = new TH.MeshStandardMaterial({ color: 0xc8201a, roughness: .6, side: 2 }); [-1, 1].forEach(s => { const r = new TH.Mesh(new TH.PlaneGeometry(.26, 1.0), rib); r.position.set(s * .2, .78, -.02); r.rotation.z = s * .38; g.add(r); });
  const halo = new TH.Sprite(new TH.SpriteMaterial({ map: ctx.glow, color: 0xffd27a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: .34 })); halo.scale.setScalar(2.25); halo.position.z = -.1; g.add(halo);
  g.position.copy(at); ctx.sc.add(g); return g; };
// columna de luz dorada
const pillar = (ctx, at) => { const TH = T(), geo = new TH.CylinderGeometry(1.1, 1.1, 1, 32, 1, true); geo.translate(0, -.5, 0); const m = beamMat('#ffd27a'); const c = new TH.Mesh(geo, m); c.position.set(at.x, 30, at.z); c.scale.set(1, 30 - at.y, 1); c.renderOrder = 6; ctx.sc.add(c); return { c, m }; };

// ================== PREMIOS SORPRESA ==================
F.awards = async (S, got, apply) => { const st = S.st, TH = T(), FZ = FK(); let ctx, U;
  try {
    await (FZ.wipe ? FZ.wipe(() => { ctx = buildStage(st,S.bi); }, '') : (ctx = buildStage(st,S.bi), null)); if (!ctx) ctx = buildStage(st,S.bi); ctx.st = st; S.finCtx = ctx;
    U = layer(S, ctx); const mons = await cast(S, ctx), n = mons.length;
    const spots = mons.map((m, i) => { m.position.set(lineX(n, i), STAGE_Y, 1.5); m.rotation.y = 0; return m.position.clone(); });
    S.pl.forEach((p, i) => U.tag(mons[i], p.name, (FZ.COLS || [])[i] || '#fff'));
    U.bars(true); SND.taiko(0, .8); SND.taiko(.35, .6); SND.sho(.5, 3.4);
    // toma de apertura: grúa desde lo alto del festival hasta la tarima
    const wide = fit(st, st.portrait ? 9 : 14, 7) + 3; camTo(st, new TH.Vector3(0, 16, wide + 18), new TH.Vector3(0, 6, -10), 0);
    const crane = camTo(st, new TH.Vector3(0, 3.6, wide), new TH.Vector3(0, 2.1, 0), U.skip ? 50 : 3400);
    await U.wait(700); U.title('Fiesta Kotodama', 'Premios sorpresa', 'Cada premio vale un sello extra'); await crane; U.tagsOn(true); mons.forEach((m, i) => act(m, i % 2 ? 'wave' : 'cheer', 2)); await U.wait(1400); U.title(null);
    for (const [i, title, why, kj] of got) { const name = stripEmoji(title), who = S.pl[i];
      U.lt(null); camTo(st, new TH.Vector3(0, 3.4, wide - 1), new TH.Vector3(0, 2, 0), U.skip ? 50 : 900);
      U.title('Premio', esc(name), 'El premio es para quien ' + esc(why) + '…'); await U.wait(1300);
      await ctx.dim(.22, U.skip ? 50 : 700); SND.roll(2.6); await sweep(U, ctx, spots.map(v => v.clone()), spots[i].clone(), 2400);
      SND.gong(0, .8); U.flash(); U.title(null); ctx.spots.slice(0, 2).forEach(s => { s.r = .85; }); ctx.spots[2].set(spots[i], STAGE_Y); ctx.spots[2].r = .9; ctx.spots[2].on = 1; await ctx.dim(.45, 300);
      // acercamiento heroico, de abajo
      const at = mons[i].position.clone(), dx = at.x > 0 ? -1.2 : 1.2;
      const yaw = mons[i].rotation.y;
      st.tween(U.skip ? 50 : 560, e => { mons[i].rotation.y = yaw + (Math.atan2(dx, 6.2) - yaw) * e; }, ease);
      camTo(st, at.clone().add(new TH.Vector3(dx, 1.14, 6.2)), at.clone().setY(at.y + 1.55), U.skip ? 50 : 900, ease);
      act(mons[i], 'cheer', 3.2); mons.forEach((m, j) => { if (j !== i) act(m, 'wave', 2.5); });
      const md = medal(ctx, kj || '賞', at.clone().add(new TH.Vector3(0, 6, .6))); SND.whoosh(.1);
      await st.tween(U.skip ? 60 : 1100, (e) => { md.position.y = at.y + 6 - (6 - 2.35) * e; md.rotation.y = (1 - e) * Math.PI * 2 + Math.atan2(dx, 6.2); }, k => k * k * (3 - 2 * k)); SND.chime(); st.burst(md.position.clone(), ['#ffd45a', '#ffffff', '#ff9a3a'], 34, { spd: 4, size: .45, g: 3 });
      U.lt(kj || '賞', 'Premio sorpresa · ' + esc(name), esc(who.name), `${esc(why)} <span class="fzq-seal">印</span>+1 sello`); apply && apply(i, title);
      await U.wait(1500); await st.tween(U.skip ? 50 : 500, (e) => { md.scale.setScalar(1 - e * .95); md.position.y = at.y + 2.35 - e * .9; }); ctx.sc.remove(md); st.burst(at.clone().setY(at.y + 1.2), ['#ffd45a', '#fff'], 24, { spd: 3, size: .35 }); FZ.sfx && FZ.sfx.coin && FZ.sfx.coin(3);
      st.confetti && st.confetti(at.clone().setY(at.y + 3), LOW() ? 40 : 70); await U.wait(1300);
      ctx.spots.forEach(s => { s.on = 0; }); await ctx.dim(1, 400); }
    U.lt(null); await U.wait(300);
  } catch (e) { console.error('final awards', e); }
  finally { if (U) U.done(); }
};

// ================== GANADOR FINAL ==================
// Tres toques de tambor, un anfitrión distinto según el tablero.
// La visita ocurre durante la subida de los podios. La última foto
// conserva el lado izquierdo libre para el anfitrión, incluso con cuatro.
const cortinas = {
  sensoji:   ['Dos colas',       0xff5353, 0xffd38e, -1, u=>.36*Math.abs(Math.sin(3*Math.PI*u))],
  chureito:  ['Viento de Fuji',  0xf987bd, 0xc4edff,  1, u=>1.55*(1-u)**2],
  katsuoji:  ['Bajo el paraguas',0xff8144, 0xffeaad, -1, u=>1.15*Math.abs(Math.sin(2*Math.PI*u))],
  kinkakuji: ['Lago de oro',     0x49e4c2, 0xffd65b,  1, u=>.64*Math.sin(2*Math.PI*u)],
  ginkakuji: ['Luna de plata',   0x9bbcfb, 0xf3e9ff, -1, u=>1.1*Math.sin(3*Math.PI*u)**2],
  yasaka:    ['Trueno azul',     0x43c3ff, 0xffb752,  1, u=>.45*Math.sin(4*Math.PI*u)**3],
  nara:      ['Mil reverencias', 0xb9da59, 0xffbf78, -1, u=>.56*Math.sin(Math.PI*u)**2],
  shibuya:   ['Zorro de neón',   0xfd5191, 0x71edff,  1, u=>.49*Math.abs(Math.sin(4*Math.PI*u))],
  kasuga:    ['Mil faroles',     0xff8a4d, 0xb4ffd4, -1, u=>.35*Math.cos(3*Math.PI*u)],
  zojoji:    ['Amanecer',        0xff4c23, 0xffd382,  1, u=>1.8*Math.sin(Math.PI*u)]
};
// Partituras propias para el sintetizador de Fiesta. Compás en segundos,
// grados sobre la tónica y silencios. La altura del motivo también dirige
// a los dos coros del fondo. No hay nuevos archivos de audio ni relojes.
const cuadros={
  sensoji:   [330,.174,[0,7,4,-1,9,7,12],       'fist', .72,1.28,.85],
  chureito:  [392,.213,[2,4,7,14,12,-1,9,12],   'wave',-.77,1.84,.79],
  katsuoji:  [294,.179,[0,0,-1,7,5,4,7,12],    'jump', .63,1.06,.93],
  kinkakuji: [370,.205,[4,7,11,14,-1,11,7,12], 'bow', -.58,1.56,.71],
  ginkakuji: [415,.218,[7,-1,9,4,11,9,12],     'wave', .53,1.64,.75],
  yasaka:    [311,.148,[0,3,7,-1,10,7,3,10,12],'fist',-.86,1.14,.94],
  nara:      [349,.212,[9,7,4,-1,2,4,0],       'bow',  .45,1.08,.68],
  shibuya:   [330,.152,[7,4,-1,9,11,4,12,9,16],'dance',-.89,1.37,.97],
  kasuga:    [440,.221,[0,5,7,-1,12,7,5,12],   'wave', .66,1.74,.80],
  zojoji:    [294,.192,[4,0,5,9,-1,12,14,16],  'cheer',-.64,1.89,.82]
};
function saludoMusical(id){
  if(!cuadros[id]||!K.sfx?.on||K.MUS?.on===false||!AC())return;
  const [base,pulso,notas]=cuadros[id];
  const limpio=['kinkakuji','ginkakuji','kasuga','chureito'].includes(id);
  notas.forEach((n,i)=>{
    if(n===-1)return;
    const t=.08+pulso*i,f=base*Math.pow(2,n/12),fin=i===notas.length-1;
    const dur=fin?1.24:pulso*(limpio?2.7:1.68);
    osc(f,t,dur,limpio?'sine':'triangle',.091,f*1.002,2900);
    osc(f*(limpio?2.01:2),t+.009,dur*.42,'sine',.028);
    if(!i||fin||i===3)osc(base/2,t,.61,'triangle',.061,0,720);
  });
}
function formacion(id,i,a){
  const lado=i%2?1:-1,j=i>>1;
  const fase=a*4.6+j*.65, onda=Math.sin(fase);
  let x=4.1+j*1.02,y=.44,z=-1.43-j*.37,giro=-lado*.36,inclina=0;
  switch(id){
    case 'kinkakuji': y+=.31*(1+Math.sin(fase*.54));z-=.41*Math.cos(fase*.54);inclina=.14*onda;break;
    case 'ginkakuji': x+=.31*Math.cos(fase*.56);y+=.22*(1+Math.sin(fase*.56));giro+=.32*onda;break;
    case 'chureito': y+=.22*j+.19*Math.sin(a*3+j);x+=.42*Math.sin(a*2);inclina=.18*onda;break;
    case 'nara': inclina=lado*(.09+.22*Math.max(0,onda));giro-=.27*lado;y+=.08*Math.cos(fase);break;
    case 'shibuya': x+=.31*Math.sin(a*4);inclina=.23*Math.cos(a*4);y+=.24*Math.max(0,onda);break;
    case 'yasaka': y+=.61*Math.pow(Math.max(0,onda),3);giro+=.25*onda;break;
    case 'kasuga': y+=.29*j+.2*Math.cos(a*2);inclina=.12*lado*onda;break;
    case 'zojoji': y+=.11*j*j+.16*onda;x+=.2*onda;giro+=.16*Math.sin(a*4);break;
    case 'katsuoji': y+=.21*Math.abs(onda);inclina=lado*.33*onda;break;
    default: y+=.21*Math.abs(onda);giro-=lado*.4*Math.sin(a*3);inclina=.12*onda;
  }
  return {x:x*lado,y,z,giro,inclina};
}
// Compañía de barrio. Un lote para los músicos y otro para las figuras
// suspendidas. El acto no bloquea el paso al podio ni el botón para saltar.
// Dos abanicos dibujados con luz en el borde de la tarima. Una firma por barrio.
function estela(id,t,a){
  const sen=Math.sin,cos=Math.cos;
  switch(id){
    case 'kinkakuji':return [sen(t)*1.72,sen(t*2)*.94];
    case 'ginkakuji':return [cos(t)*1.6,sen(t)*(.81+.44*cos(t*3))];
    case 'nara':return [sen(t)*1.74,-cos(t)*.86-.31*cos(2*t)];
    case 'chureito':return [cos(t)*(.94+.53*cos(t*5)),sen(t)*(.94+.53*cos(t*5))];
    case 'kasuga':return [cos(t)*1.54,sen(t)*1.2];
    case 'katsuoji':return [cos(t)*(1.1+.39*cos(2*t)),sen(t)*1.27];
    case 'zojoji':return [cos(t)*1.74,sen(t)*.7+.65*sen(t*3)];
    case 'yasaka':return [cos(t)*1.3,sen(t)*1.28-.32*cos(t*4+a)];
    case 'shibuya':return [cos(t)*1.62,sen(t*3)*.96];
    default:return [cos(t)*1.46,sen(t)*.76+.41*sen(t*2)];
  }
}
function comparsa(ctx,id,U,calma){
  const TH=T(), B=G.FZ_FX2.B,[,tono,oro,lado]=cortinas[id];
  const tinta=0x271932, crema=0xffefc6, laca=0xad3044;
  const noche=id==='kasuga'||id==='shibuya'||id==='yasaka';
  const vecino=B().add('sph',0,1.22,0,1.07,.99,.86,crema)
    .add('tcyl',0,.58,0,1.01,.85,.69,tono).add('cyl',0,.55,0,.97,.15,.73,oro)
    .add('sph',0,1.56,-.06,1.08,.49,.96,tinta)
    .add('box',0,1.48,.36,.83,.11,.17,laca)
    .add('sph',0,1.08,.419,.15,.084,.055,tinta);
  for(const d of [-1,1]){
    vecino.add('sph',d*.208,1.27,.39,.107,.15,.077,tinta)
      .add('sph',d*.33,1.145,.33,.17,.083,.087,0xff8867)
      .add('sph',d*.224,.15,.075,.35,.26,.46,tinta)
      .add('sph',d*.49,.78,.12,.35,.56,.37,tono,0,0,d*.88)
      .add('sph',d*.67,.983,.15,.26,.28,.28,crema);
    if(id==='nara'||id==='shibuya'||id==='ginkakuji')
      vecino.add('cone',d*.32,1.82,0,.34,id==='ginkakuji'?1.01:.57,.34,tono,0,0,-d*.28);
  }
  const adorno=B();
  switch(id){
    case 'kinkakuji': // carpas con aletas de seda
      adorno.add('sph',0,0,0,1.82,.88,.62,oro).add('sph',.31,0,0,.68,.91,.63,laca)
        .add('sph',.62,.13,.21,.16,.16,.15,tinta);
      for(const d of [-1,1])adorno.add('sph',-.94,.24*d,0,.8,.36,.18,oro,0,0,-d*.64);
      break;
    case 'chureito':
      for(let j=0;j<5;j++){const a=j*1.257;adorno.add('sph',Math.sin(a)*.43,Math.cos(a)*.43,0,.62,.88,.22,tono,0,0,-a);}
      adorno.add('sph',0,0,.15,.41,.41,.23,crema);break;
    case 'katsuoji':
      adorno.add('sph',0,0,0,1.32,1.51,1.15,laca).add('sph',0,.18,.43,1.18,.73,.32,crema);
      for(const d of [-1,1])adorno.add('sph',d*.24,.22,.58,.2,.25,.12,tinta).add('box',d*.24,.42,.57,.42,.09,.09,tinta,0,0,.28*d);
      break;
    case 'yasaka':case 'shibuya':
      for(let i=0;i<4;i++)adorno.add('box',0,0,0,i%2?.05:.14,i%2?1.11:1.88,.12,i%2?tono:oro,0,0,i*.785);
      break;
    case 'zojoji':case 'ginkakuji':
      adorno.add('sph',0,0,0,1.23,1.23,.28,oro);
      if(id==='ginkakuji')adorno.add('sph',.19,.19,.12,1,1,.19,0x352748);
      else for(let j=0;j<9;j++)adorno.add('box',0,0,0,.05,1.89,.05,oro,0,0,j*.349);
      break;
    case 'nara':
      for(let j=-2;j<=2;j++)adorno.add('sph',Math.sin(j*.72)*.53,Math.cos(j*.72)*.53,0,.32,1.22,.13,j%2?0xf96733:0xfdb343,0,0,-j*.72);
      adorno.add('box',0,-.42,0,.1,.9,.1,oro);break;
    default:
      adorno.add('sph',0,0,0,1.28,1.54,1.22,tono);
      for(let j=-2;j<=2;j++)adorno.add('cyl',0,j*.29,0,1.33-j*j*.092,.08,1.29-j*j*.092,j===0?crema:oro);
      for(const d of [-1,1])adorno.add('cyl',0,d*.73,0,.76,.18,.77,tinta);
  }
  function lote(b,n,brillo){
    const m=b.mesh({cast:false}),obj=new TH.InstancedMesh(m.geometry,m.material,n);
    const mat=m.material,antes=mat.onBeforeCompile;
    mat.onBeforeCompile=function(shader,r){
      antes.call(this,shader,r);
      shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*'+brillo.toFixed(2)+';');
    };
    mat.customProgramCacheKey=()=>'comparsa-'+brillo;
    obj.frustumCulled=false;ctx.sc.add(obj);return obj;
  }
  const fila=lote(vecino,8,.44),simbolo=lote(adorno,12,noche?.78:.61),pose=new TH.Object3D();
  const luces=lote(B().add('box',0,0,0,.1,.34,.1,crema).add('box',0,0,0,.24,.105,.1,oro),80,.93);
  const colocar=(o,i,x,y,z,giro,u,escala)=>{
    pose.position.set(x,y,z);pose.rotation.set(0,giro,u);pose.scale.setScalar(escala);
    pose.updateMatrix();o.setMatrixAt(i,pose.matrix);
  };
  return (t,foto,entrada)=>{
    const fiesta=!U.skip&&(foto||t<=3.4);
    luces.visible=fila.visible=simbolo.visible=fiesta;
    if(!fiesta)return;
    const a=calma?1.68:t;
    const vol=foto?(calma?1:entrada):Math.min(1,a*2.4,Math.max(0,(3.4-a)*2.4));
    for(let i=0;i<fila.count;i++){
      const v=formacion(id,i,a),lado=i%2?1:-1;
      // La tarima mide 1,08. Los pies de la primera fila quedaban enterrados.
      const apoyo=1.08+Math.abs(Math.sin(v.inclina))*.19;
      const alto=apoyo+Math.max(0,v.y-.44);
      colocar(fila,i,v.x+lado*(1-vol)*2,alto,v.z,v.giro,v.inclina,.88*vol);
    }
    for(let i=0;i<simbolo.count;i++){
      const d=i%2?1:-1,j=i>>1,fase=j*.86+lado*a;
      let x=d*(3.2+j*.91),y=4.11+Math.sin(fase*1.3);
      if(id==='kinkakuji'){x+=1.1*Math.sin(fase);y+=Math.sin(fase*1.83)*.71;}
      if(id==='chureito'||id==='nara'){x+=Math.cos(fase);y=6.3-((a*.66+j*.77)%4.7);}
      if(id==='kasuga'||id==='zojoji')y=2.55+j*.51+vol*.88;
      if(id==='shibuya'||id==='yasaka')y=3.71+j*.41+Math.cos(fase*3)*.42;
      const ang=id==='kinkakuji'?.53*Math.sin(fase):id==='chureito'||id==='nara'?fase:.18*Math.cos(fase);
      colocar(simbolo,i,x,y,-2.45,d*.14,ang,(.55+.105*Math.cos(fase*3))*vol);
    }
    const fase=a*2.17;
    for(let j=0;j<40;j++){
      const h=fase-j*Math.PI/20,[x,y]=estela(id,h,a);
      const tam=vol*(.14+.76*Math.pow(1-j/40,2)+.11*Math.sin(h*6));
      for(let d=-1;d<=1;d+=2)colocar(luces,2*j+(d>0?1:0),d*(5.69+x),4.22+y,-1.86,0,h*.5,tam);
    }
    luces.instanceMatrix.needsUpdate=fila.instanceMatrix.needsUpdate=simbolo.instanceMatrix.needsUpdate=true;
  };
}
function despedida(ctx, id, U) {
  const plan=cortinas[id], vecinos=G.FZ_DESPERTAR;
  if(!plan || !vecinos?.espiritu || !G.FZ_FX2 || U.skip)return;
  const [nombre,acento,oro,lado,arco]=plan,TH=T(),st=ctx.st;
  const actor=vecinos.espiritu(id,st),g=actor.raiz;
  const calma=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  ctx.rim.color.set(acento).lerp(new TH.Color(0xf4efff),.23);
  ctx.key.color.lerp(new TH.Color(oro),.26);
  ctx.pods[0].children[1].material.emissive.set(oro);
  const color=new TH.Color(oro);
  g.traverse(m=>{
    if(!m.material?.emissive)return;
    m.material.emissive.copy(color);
    m.material.emissiveIntensity=.018;
    // El foco sigue al anfitrión sin iluminar toda la tarima. Conserva
    // el color de los ojos y el modelado incluso con el telón a oscuras.
    const material=m.material,preparar=material.onBeforeCompile;
    material.onBeforeCompile=function(shader,r){
      preparar.call(this,shader,r);
      shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        vec3 foco=normalize(vec3(-.39,.67,.72));
        float seda=.26+.78*max(0.,dot(normal,foco));
        totalEmissiveRadiance+=diffuseColor.rgb*seda;
      `);
    };
  });
  ctx.sc.add(g);
  let animar;
  if(!st.rescate&&!st.ahorro&&TH.InstancedMesh&&localStorage.kFzComparsa!=='0'){
    try{animar=comparsa(ctx,id,U,calma);}catch(e){window.kLogErr?.(e,'fiesta-comparsa');}
  }
  let t=0, foto=false, entrada=0, pulso=0;
  // La visita se anima en el reloj de escena, sin temporizadores.
  function cuadro(_,dt) {
    t+=Math.min(.09,dt||0);
    animar?.(t,foto,entrada);
    if(U.skip&&!foto){g.visible=false;return;}
    if(calma&&!foto&&t>3.38){g.visible=false;return;}
    if(foto)entrada=Math.min(1,entrada+dt*1.2);
    const u=calma?.5:Math.min(1,t/3.38);
    if(!foto && u>=1){g.visible=false;return;}
    g.visible=true;
    const e=foto?entrada:Math.min(1,Math.min(u,1-u)*5), c=calma?1:e*e*(3-2*e);
    vecinos.saludar(actor,id,t,1, (id==='nara'?.41:.19)*Math.max(0, Math.sin(t*4.2)));
    g.rotation.y+=foto?.51:-.42*lado*(1-2*u);
    const vibra=calma?0:1;
    if(foto){
      g.scale.setScalar(.84);
      g.position.set(-5.04,2.47+.1*Math.sin(t*1.8)*vibra,-.05-1.2*(1-c));
    }else{
      const z=2.75+.42*Math.sin(Math.PI*u);
      g.position.set(lado*4.65*(1-2*ease(u)), 2.39+arco(u),z);
      g.scale.setScalar(.96*c);
      if(!calma&&pulso<3&&u>[.135,.27,.405][pulso]){
        pulso++;
        st.burst(g.position.clone().add(new TH.Vector3(0,-.7,-.22)),[acento,oro,0xfff3d6],LOW()?5:10,{life:670,g:1.4,size:.31,spd:1.82});
      }
    }
  }
  cuadro(0,0);
  ctx.upd(cuadro);
  return {nombre,lado, foto(){foto=true;cuadro(0,0);}};
}
// Parejas de amuletos pintados a mano. Se mueven detrás del intérprete,
// nunca entre la cámara y la cara. Una textura compartida para cada función.
function amuleto(id,pj,recuerdo){
  return cv(256,256,g=>{
    const [nombre,c1,c2]=cortinas[id];
    const tinta='#250f36',oro='#ffdb73',marfil='#fff8da',a='#'+c1.toString(16).padStart(6,'0'),b='#'+c2.toString(16).padStart(6,'0');
    const forma=(c,...p)=>{
      g.beginPath();for(let j=0;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);
      g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=tinta;g.lineWidth=4;g.stroke();
    };
    const oval=(x,y,r,h,c,ancho=0)=>{
      g.beginPath();g.ellipse(x,y,r,h,0,0,7);g.fillStyle=c;g.fill();
      if(ancho){g.lineWidth=ancho;g.strokeStyle=tinta;g.stroke();}
    };
    const linea=(c,w,...p)=>{
      g.beginPath();for(let j=0;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);
      g.strokeStyle=c;g.lineWidth=w;g.stroke();
    };
    g.translate(128,128);g.lineCap='round';g.lineJoin='round';
    const agua=g.createRadialGradient(0,-7,30,0,-7,124);
    agua.addColorStop(0,b+'af');agua.addColorStop(1,a+'00');oval(0,-7,124,124,agua);
    // Marco de laca mate, remache y cordel trenzado.
    for(const [r,c] of [[94,tinta],[90,oro],[86,'#b45732'],[81,marfil],[78,'#271537']])oval(0,-7,r,r,c);
    for(let j=0;j<32;j++){
      g.save();g.translate(0,-7);g.rotate(j*Math.PI/16);
      oval(0,84,2,2,marfil);oval(0,71,1.7,1.7,b);g.restore();
    }
    linea(tinta,11,0,81,0,108);linea(oro,5,0,82,0,108);
    for(const d of [-1,1])oval(11*d,87,11,7,a,3);
    forma(a,-8,95,8,95,15,119,-15,119);oval(0,93,6,6,marfil,2);
    g.translate(0,-7);
    if(recuerdo){
      G.FZ_PIXEL.pintar(g,pj,0,56,115,'ganar',.16,1);return;
    }
    const ojos=()=>{for(const d of [-1,1]){
      oval(19*d,-4,6,10,tinta);oval(19*d-2,-7,2,3,marfil);oval(29*d,10,7,4,'#ef6c69');
    }};
    switch(id){
      case 'kinkakuji':
        // Koi y su reflejo en tres ondas.
        for(let j=0;j<3;j++)linea(a,4,-35+j*9,31+j*9,30-j*9,31+j*9);
        g.rotate(-.46);forma(oro,-14,-6,-56,-36,-47,-5,-58,22,-14,7);
        forma('#ff883d',-30,-9,-20,-40,8,-21);oval(6,-3,44,25,marfil,4);
        oval(-8,-9,13,14,'#f8822b');oval(18,-18,11,8,'#ed521e');
        oval(29,-7,6,6,tinta);oval(27,-9,2,2,marfil);forma(oro,0,5,-24,25,-5,23,11,11);
        break;
      case 'ginkakuji':
        oval(-4,0,55,55,b);oval(13,-12,47,48,'#271537');
        forma(marfil,19,-34,26,-9,46,-1,26,5,19,33,12,5,-10,-1,12,-9);break;
      case 'chureito':
        for(let j=0;j<5;j++){
          g.rotate(Math.PI*.4);forma(a,0,0,-23,-33,-18,-58,0,-46,18,-58,23,-33);
          linea(marfil,4,0,-5,0,-35);
        }
        oval(0,0,18,18,oro,4);break;
      case 'katsuoji':
        oval(0,1,50,54,'#e2362e',5);oval(0,-10,41,32,marfil,4);ojos();
        for(const d of [-1,1])linea(tinta,6,d*8,-16,d*27,-24);
        linea(oro,5,-22,29,22,29);linea(oro,5,-16,40,16,40);break;
      case 'shibuya':
        for(const d of [-1,1])forma(a,45*d,0,45*d,-54,9*d,-29);
        forma(marfil,0,52,-49,7,-30,-27,0,-16,30,-27,49,7);ojos();oval(0,19,8,5,tinta);break;
      case 'yasaka':
        forma(oro,4,-58,-46,7,-3,7,-16,61,47,-9,10,-9,32,-58);
        linea(marfil,6,14,-47,-12,-6,18,-6,-3,28);break;
      case 'nara':
        for(const d of [-1,1]){
          linea(oro,8,14*d,-14,32*d,-36,29*d,-53);
          linea(oro,7,32*d,-36,47*d,-41);oval(39*d,-14,17,11,'#da8343',3);
        }
        oval(0,8,39,40,'#d68548',4);ojos();oval(0,23,22,18,marfil);oval(0,16,8,6,tinta);break;
      case 'zojoji':
        oval(0,-4,46,46,a);
        forma(marfil,-41,44,-15,6,-5,-53,5,-53,15,6,41,44,22,44,0,18,-22,44);
        linea(tinta,6,-21,0,21,0);linea(oro,7,-20,8,20,8);break;
      default:{
        const roja=id==='sensoji',r=roja?40:29;
        oval(0,0,r,47,roja?a:b,4);
        for(let j=-2;j<=2;j++)linea(roja?'#ab233c':'#438b7d',3,-r*.81,15*j,r*.81,15*j);
        for(const d of [-1,1]){linea(tinta,13,-18,44*d,18,44*d);linea(oro,4,-16,44*d,16,44*d);}
        if(roja){oval(0,1,22,26,marfil);linea(tinta,6,-12,-7,12,-7,0,10,-12,-7);oval(0,10,5,6,tinta);}
        else{oval(0,1,16,26,'#ff9034');oval(0,9,10,17,marfil);}
      }
    }
  });
}
// Disposición, contraste y respuesta de los dos testigos de la victoria.
const gala={
  sensoji:   ['ola',  'fist', .27],
  chureito:  ['viento','wave',.33],
  katsuoji:  ['salto','jump', .21],
  kinkakuji: ['nado', 'bow',  .13],
  ginkakuji: ['orbita','wave',.32],
  yasaka:    ['ritmo','fist', .25],
  nara:      ['saludo','bow',-.18],
  shibuya:   ['juego','dance',.17],
  kasuga:    ['vuelo','wave', .29],
  zojoji:    ['alba','cheer', .23]
};
function testigo(id,l,t){
  const v=Math.sin(t*2.3+l*.82);
  switch(gala[id][0]){
    case 'viento':return [.22*v,.29*Math.cos(t*2.5+l),v*.46];
    case 'salto':return [0,.36*Math.abs(v),v*.16];
    case 'nado':return [.21*Math.cos(2*t),Math.sin(4*t+l)*.14,.25*v];
    case 'orbita':return [.13*Math.cos(t*2),v*.25,.05*v];
    case 'ritmo':return [.17*v,.21*Math.max(0,Math.cos(t*6))**2,.14*v];
    case 'saludo':return [0,-.18*Math.abs(v),-.21*Math.abs(v)];
    case 'juego':return [.09*v,.22*Math.max(0,Math.sin(t*5+l)),.08*v];
    case 'vuelo':return [.16*v,.42*Math.sin(t+l),.07*v];
    case 'alba':return [0,.12+.19*Math.cos(t*2),0];
    default:return [v*.13,.21*v,.24*v];
  }
}
function remate(S,ctx,id,U,wp,wm,pil,calma){
  const st=ctx.st,TH=T(),plan=gala[id];
  if(!plan||U.skip||st.rescate||st.ahorro||localStorage.kFzRemate==='0')return;
  const [,acento,oro]=cortinas[id];
  const recuerdo=!!(id==='shibuya'&&S.mec?.pixel?.visitas?.length&&G.FZ_PIXEL?.pintar);
  const atlas=tex(amuleto(id,wm.userData.pc?.pj||'neko',recuerdo));
  const sellos=[-1,1].map(l=>{
    const mat=new TH.SpriteMaterial({map:atlas,transparent:true,depthWrite:false});
    const m=new TH.Sprite(mat);ctx.sc.add(m);return m;
  });
  const punto=ctx.pods[0].children[1].material;
  // Tres focos coincidentes blanqueaban el pelo y el barniz. Separar
  // el rebote frío, el contraluz del distrito y la luz de la cara.
  const c=new TH.Color(acento),d=new TH.Color(oro);
  punto.roughness=.46;punto.emissiveIntensity=.15;
  ctx.spots[0].L.color.copy(c);ctx.spots[1].L.color.copy(d);
  ctx.spots[2].L.color.set(0xfff2df);
  pil.m.uniforms.uC.value.lerp(c,.64);
  const bases=ctx.spots.map(o=>o.at.clone());
  const suave=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
  let t=0,fin=false;
  const gesto=plan[1],mirada=plan[2];
  ctx.upd((_,dt)=>{
    if(fin)return;
    t+=Math.min(.09,dt||0);
    const revelar=calma?1:suave((t-.37)*1.63),apartar=suave((t-3.31)*1.52);
    const inicio=suave(t*2.35);
    ctx.spots.forEach((f,i)=>{
      const fuerza=[.47,.39,.29][i];
      f.on=U.skip?.11:1-inicio*(1-fuerza);
      f.at.copy(bases[i]);
      if(i!==2){
        f.at.x+=(i===0?-1:1)*1.86*inicio;
        f.at.z-=inicio*(i===0?3.42:1.66);
      }
    });
    const eco=calma?.86:revelar*(1-apartar);
    for(let j=0;j<2;j++){
      const l=j*2-1,m=sellos[j],k=calma?1.4:t;
      const [x,y,a]=testigo(id,l,k);
      const margen=Math.min(1,Math.max(.61,st.cam.aspect*.88));
      const dist=(1.75+x*.73+(.39*(1-revelar)))*margen;
      m.visible=!U.skip&&eco>.002;
      m.position.set(wp.x-.09+l*dist,wp.y+1.1+y+.5*(1-revelar),wp.z-.5-.18*l*dist);
      m.scale.setScalar((.46+.42*Math.min(1,st.cam.aspect))*eco);
      m.material.rotation=l*a;
    }
    if(!calma)wm.userData.gaze=mirada*revelar*(1-apartar);
    if(U.skip||t>4.02){
      for(const m of sellos)m.visible=false;
      wm.userData.gaze=0;fin=true;
    }
  });
  return {recuerdo,gesto};
}
F.winner = async (S, order) => { const st = S.st, TH = T(), FZ = FK(); let ctx = S.finCtx, U, cfI;
  try {
    if (!ctx || st.s !== ctx.sc) { await (FZ.wipe ? FZ.wipe(() => { ctx = buildStage(st,S.bi); }, '') : null); if (!ctx || st.s !== ctx.sc) ctx = buildStage(st,S.bi); ctx.st = st; S.finCtx = ctx; }
    U = layer(S, ctx); const mons = await cast(S, ctx), n = mons.length; mons.forEach(m => { m.visible = false; });
    S.pl.forEach((p, i) => U.tag(mons[i], p.name, (FZ.COLS || [])[i] || '#fff'));
    const wide = fit(st, st.portrait ? 12.6 : 13.5, 6.5) + 2.5, home = new TH.Vector3(0, 3.6, wide), look = new TH.Vector3(0, 2.2, 0);
    U.bars(true); camTo(st, new TH.Vector3(5.8*(cortinas[G.FZ_BOARDS?.[S.bi]?.id]?.[3]||-1), 2.2, wide * .83), new TH.Vector3(0, 1.6, 0), 0); ctx.spots.forEach(s => { s.on = 0; }); await ctx.dim(.15, U.skip ? 50 : 500);
    const id=G.FZ_BOARDS?.[S.bi]?.id;
    const regional=localStorage.kFzGala!=='0'&&cuadros[id];
    let visita;
    try{visita=despedida(ctx,id,U);}catch(e){console.warn('Visita del podio',e);}
    const coro=regional&&S.mec?.feria?.victoria&&S.mec.feria.perfecto;
    U.title(visita?.nombre||'Fiesta Kotodama',coro?'Guardián vencido sin fallos en equipo':'Resultados finales');
    camTo(st,home,look,U.skip?60:3200);
    // el podio sube de la tarima con humo y tres golpes de taiko
    const pods = ctx.pods.slice(0, Math.max(1, n)); pods.forEach(p => { p.visible = true; }); SND.rise(1.8);
    for (let k = 0; k < 3; k++) { await U.wait(450); SND.taiko(0, 1); U.shake(); }
    await st.tween(U.skip ? 60 : 1500, (e) => pods.forEach(p => { p.position.y = STAGE_Y - p.userData.h - .02 + (p.userData.h + .02) * e; }), eOut);
    pods.forEach(p => { const t = p.userData.top(); for (let s = -1; s <= 1; s += 2) st.burst(t.clone().add(new TH.Vector3(s * 1.1, -.2, .9)), ['#d8d4e0', '#a8a4b8', '#fff'], 12, { spd: 1.6, size: 1.1, g: -.6, life: 1400 }); });
    await U.wait(900); U.title(null); await ctx.dim(.3, 500);
    // del último al segundo
    const RK = ['一位', '二位', '三位', '四位'], RKS = ['Campeón', 'Segundo lugar', 'Tercer lugar', 'Cuarto lugar'];
    for (let r = n - 1; r >= 1; r--) { const i = order[r], m = mons[i], P = pods[r] || pods[pods.length - 1], top = P.userData.top(), p = S.pl[i];
      const sp = ctx.spots[r % 2]; sp.r = 1.2; sp.set(top, top.y); camTo(st, top.clone().add(new TH.Vector3(top.x * .15, 1.6, 6.2)), top.clone().setY(top.y + 1.1), U.skip ? 50 : 900);
      await U.wait(500); SND.taiko(0, .9); m.position.copy(top).setY(top.y + 3.2); m.rotation.y = Math.atan2(top.x * .15, 6.2); m.visible = true; st.tween(300, (e) => { sp.on = e; });
      await st.tween(U.skip ? 50 : 580, (k) => { m.position.y = top.y + 3.2 * (1 - k * k); }, (k) => k); st.burst(top.clone().setY(top.y + .2), ['#ffffff', '#ffd45a'], 20, { spd: 3, size: .4 }); FZ.sfx && FZ.sfx.land && FZ.sfx.land();
      // Un único apoyo breve después del contacto y de su sonido.
      await st.tween(U.skip ? 30 : 160, k => { m.position.y = top.y + .32 * k * (1 - k); }, k => k);
      act(m, r === 1 ? 'cheer' : 'wave', 2.6); U.tags[i] && U.tags[i].d.classList.add('on');
      U.lt(RK[r], RKS[r], esc(p.name), `<span class="fzq-seal">印</span>${p.lan} sellos <span class="fzq-coin"></span>${p.f} fichas`); await U.wait(2100); U.lt(null); }
    // el campeón
    const wi = order[0], wm = mons[wi], wp = pods[0].userData.top(), w = S.pl[wi];
    ctx.spots.forEach(s => { s.on = 0; s.r = 1.2; }); camTo(st, new TH.Vector3(0, 2.6, wide - 2.5), new TH.Vector3(0, 2.4, 0), U.skip ? 50 : 1600); await ctx.dim(.06, U.skip ? 50 : 800);
    U.title('Y el campeón es…', ''); const tb = U.el.querySelector('.fzq-title b'); if (tb) tb.remove();
    SND.roll(2.58); const fly = []; ctx.spots.forEach((s, k) => { s.set(wp.clone().add(new TH.Vector3(rnd(-4, 4), 0, rnd(-1, 2))), STAGE_Y); fly.push(st.tween(250, (e) => { s.on = e; })); });
    const t0 = performance.now(); while (performance.now() - t0 < 2230 && !U.skip) { const fr = ctx.spots.map(s => s.at.clone()), to = ctx.spots.map(() => new TH.Vector3(rnd(-6, 6), STAGE_Y, rnd(-2, 3))); await st.tween(380, (e) => ctx.spots.forEach((s, k) => s.at.lerpVectors(fr[k], to[k], e))); }
    { const fr = ctx.spots.map(s => s.at.clone()); await st.tween(U.skip ? 50 : 350, (e) => ctx.spots.forEach((s, k) => { s.at.lerpVectors(fr[k], wp, e); s._y = wp.y; s.r = 1.2 - .25 * e; }), eOut); }
    if (!U.skip) await U.wait(340);
    U.title(null); SND.gong(0, 1.2); SND.stamp(.05); U.flash(); U.shake();
    const calma=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let abanico;
    if(!U.skip && tinta())try{abanico=abrirAbanico(ctx,w.c?.pj,wp);}
    catch(_){ /* El podio se completa también sin la textura de papel. */ }
    abanico?.(calma?1:0);
    const pil = pillar(ctx, wp); st.tween(1400, (e) => { pil.m.uniforms.uI.value = 2.2 * (1 - e) + .4; }); wm.position.copy(wp); wm.rotation.y = 0; wm.visible = true; wm.position.y += 1.4;
    let epilogo;
    if(regional)try{epilogo=remate(S,ctx,id,U,wp,wm,pil,calma);}
    catch(e){console.warn('Amuletos de la gala',e);}
    st.burst(wp.clone().setY(wp.y + .8), ['#ffd45a', '#ffffff', '#ff9a3a', '#ff4d8a'], LOW() ? 50 : 90, { spd: 7, size: .55, g: 4, life: 1200 });
    await st.tween(U.skip ? 50 : 520, k => {
      wm.position.y = wp.y + 1.4 * (1 - k);
      wm.rotation.y = (Math.atan2(1.2, 6.6) * .4 + (wm.userData.flyer ? .63 : 0)) * k;
    }, ease);
    ctx.dim(1, 600); U.tagsOn(false); act(wm, 'cheer', 4); order.slice(1).forEach(j => act(mons[j], 'wave', 3)); wm.userData.mood && wm.userData.mood('win', 6); { const lj = order[order.length - 1]; if (order.length > 2 && mons[lj] && mons[lj].userData.mood) setTimeout(() => mons[lj].userData.mood('sad', 2.5), 3200); }
    // fuegos artificiales en grande
    try { const LJ = G.FZ_LUJO; if (LJ && ctx.c) { const B = LJ.hanabi(ctx, { n: LOW() ? 4 : 7, R: 80, y0: 24, y1: 50, r: 19, size: 11 }); B.forEach((b, k) => { b.nt = .1 + k * .35; }); } } catch (e) { }
    if(!U.skip){
      if(regional)saludoMusical(id);
      else if(K.MUS?.on&&K.sfx.on)K.MUS.jingle('final',.95);
      else if(!K.MUS)SND.fanfare(.15);
    }
    U.champ(esc(w.name), `<span class="fzq-seal">印</span>${w.lan} sellos <span class="fzq-coin"></span>${w.f} fichas · ${esc((G.FZ_BOARDS[S.bi] || {}).n || '')}`, w.c?.pj);
    if(epilogo?.recuerdo){
      const rotulo=U.el.querySelector('.fzq-champ small');
      if(rotulo)rotulo.textContent='Campeón de Shibuya Arcade';
    }
    if(abanico && !calma) st.tween(940,k=>abanico(k),eOut);
    // toma heroica de abajo y luego vuelta alrededor del campeón con lluvia de confeti y pétalos
    await retratoFinal(st,wp,wm,w.c?.pj,calma,U.skip);
    const cf = () => { if(U.skip||st.dead||st.ahorro||calma)return; st.confetti && st.confetti(wp.clone().setY(wp.y + 4.5), LOW() ? 50 : 90); }; cf();
    cfI = setInterval(() => {
      if (st.dead || S.finCtx !== ctx || st.s !== ctx.sc) { clearInterval(cfI); return; }
      if (!window.kPause?.paused) cf();
    }, 1500);
    G.FZ_ALBUM?.instante?.(S,wi,"El baile del campeón",420);
    if(regional&&!U.skip){
      const gesto=epilogo?.gesto||regional[3];
      act(wm,!wm.userData.has||wm.userData.has(gesto)?gesto:'cheer',1.86);
      // Respuesta escalonada, en los mismos 1,9 s. En el Templo de Oro
      // pasan la reverencia de un extremo al otro. Sin temporizadores sueltos.
      const solemne=gesto==='bow'||id==='kinkakuji'||id==='zojoji';
      const invitados=order.slice(1).sort((j,k)=>mons[j].position.x-mons[k].position.x);
      if(id==='shibuya'||id==='nara'||id==='yasaka')invitados.reverse();
      const vivo=()=>!U.skip&&!st.dead&&S.finCtx===ctx&&st.s===ctx.sc;
      if(vivo())K.VOZ?.gesto?.(w.c?.pj,false,coro?'alianza':solemne?'alivio':'risa');
      let anterior=0;
      for(let j=0;j<invitados.length&&vivo();j++){
        const inicio=calma?860:650+j*182;
        if(inicio>anterior)await U.wait(inicio-anterior);
        anterior=inicio;
        if(!vivo())break;
        const m=mons[invitados[j]],accion=solemne?'bow':coro?'cheer':'wave';
        act(m,m.userData.has&&!m.userData.has(accion)?'cheer':accion,1.74);
      }
      if(vivo())await U.wait(1900-anterior);
    }else await U.wait(1900);
    const propio=epilogo&&wm.userData.festejo?.(1);
    const cierre=propio&&wm.userData.has?.(propio)?propio:'dance';
    act(wm,cierre,cierre==='dance'?9:2.6);U.champ(null);
    if (abanico && !calma) st.tween(U.skip?40:690,k=>abanico(1-k),ease);
    if (abanico && calma) abanico(0);
    const c=wp.clone().setY(wp.y+(wm.userData.flyer?1.15:.91));
    const R=Math.max(3.25,fit(st,wm.userData.flyer?3.65:2.68,wm.userData.flyer?3.84:2.95));
    const lado=regional?regional[4]:-.84,altura=regional?regional[5]:1.4;
    const ritmo=regional?regional[6]:1;
    await orbit(st,c,R,calma?.17:altura*.66,calma?.18:lado*.71,U.skip?60:calma?800:2200*ritmo,wm);
    await orbit(st,c,R*(calma?1:1.14),calma?.17:.39,calma?.18:-lado*.58,U.skip?60:calma?900:2420*ritmo,wm);
    clearInterval(cfI); pil.c.visible = false;
    const lastYaw = wm.rotation.y;
    st.tween(U.skip ? 60 : 1200, k => { wm.rotation.y = lastYaw * (1 - k); }, ease);
    visita?.foto();
    // para la tabla: plano general con todo el podio y vuelta lenta
    await camTo(st, new TH.Vector3(0, 4, wide + 1), new TH.Vector3(0, 2.4, 0), U.skip ? 60 : 1200); U.tagsOn(true); mons.forEach(m => act(m, 'cheer', 2));
    let a = 0; ctx.upd((t, dt) => { if (ctx.idle) { a += calma?0:dt*.18; const yw = Math.sin(a)*.29; st.camP.set(Math.sin(yw) * (wide + 1), 4 + Math.sin(a * 1.7) * .4, Math.cos(yw) * (wide + 1)); st.camT.copy(st.camP); st.camAt.set(0, 2.4, 0); } }); ctx.idle = true;
    U.bars(false);
  } catch (e) { console.error('final winner', e); }
  finally { clearInterval(cfI); if (U) { const el = U.el; el.querySelector('.fzq-skip') && el.querySelector('.fzq-skip').remove(); F._U = U; } }
};
addCss();
F.end = () => { if (F._U) { F._U.done(); F._U = null; } };
})();
