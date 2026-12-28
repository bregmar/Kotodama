// Kotodama: el libro de sellos (goshuinchō) en 3D para la escena del monje (G.FZ_BOOK).
// Tapas de brocado con dibujo de olas (seigaiha) e hilo dorado, etiqueta 御朱印帳, páginas de papel washi con fibras,
// cantos de acordeón, el libro llega cerrado y se abre; los sellos anteriores se ven en sus páginas;
// el primer sello va en la página derecha, el siguiente en la de al lado y, si las dos ya tienen sello, se pasa la página.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE; const PI = Math.PI;
const mkCv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c) => { const t = new (T().CanvasTexture)(c); t.colorSpace = 'srgb'; t.anisotropy = 4; return t; };
const hexS = (c) => typeof c === 'string' ? c : '#' + c.toString(16).padStart(6, '0');
const mix = (a, b, k) => { const A = new (T().Color)(hexS(a)), B = new (T().Color)(hexS(b)); return '#' + A.lerp(B, k).getHexString(); };
// rand estable por semilla (para que el papel no cambie al redibujar)
const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

// ---------- papel washi con fibras ----------
const washi = (g, w, h, seed = 7) => { const r = rng(seed); g.fillStyle = '#f7f0de'; g.fillRect(0, 0, w, h);
  const gr = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .2, w / 2, h / 2, Math.max(w, h) * .75); gr.addColorStop(0, '#fffaf000'); gr.addColorStop(1, '#c8b48a30'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 260; k++) { const x = r() * w, y = r() * h, L = 10 + r() * 40, a = r() * PI; g.strokeStyle = `rgba(150,120,80,${.05 + r() * .09})`; g.lineWidth = .6 + r() * .8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * .5 + (r() - .5) * 8, y + Math.sin(a) * L * .5 + (r() - .5) * 8, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
  for (let k = 0; k < 1400; k++) { g.fillStyle = `rgba(140,110,70,${r() * .07})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
  for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(255,255,255,${.25 + r() * .3})`; g.beginPath(); g.arc(r() * w, r() * h, 2 + r() * 5, 0, 7); g.fill(); } };
// ---------- brocado: seigaiha dorado sobre el color del jugador ----------
const brocade = (col, seed = 3) => { const c = mkCv(512, 512), g = c.getContext('2d'), base = mix(col, '#140a1e', .45), dark = mix(col, '#0a0510', .7); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  // tejido: hilos finos cruzados
  for (let y = 0; y < 512; y += 3) { g.fillStyle = y % 6 ? '#ffffff0a' : '#0000000f'; g.fillRect(0, y, 512, 1); } for (let x = 0; x < 512; x += 4) { g.fillStyle = '#00000010'; g.fillRect(x, 0, 1, 512); }
  const R = 32; for (let row = -1; row < 512 / (R / 2) + 2; row++) for (let k = -1; k < 512 / (R * 2) + 2; k++) { const cx = k * R * 2 + (row % 2 ? R : 0), cy = row * R / 2;
      for (let q = 4; q >= 1; q--) { g.beginPath(); g.arc(cx, cy, R * q / 4, PI, 2 * PI); g.lineTo(cx + R * q / 4, cy); g.fillStyle = q % 2 ? dark : base; g.fill(); g.strokeStyle = q === 4 ? '#e8c35a' : '#c9a03a'; g.lineWidth = q === 4 ? 2.4 : 1.3; g.stroke(); } }
  // flores de cerezo doradas sueltas
  const r = rng(seed); for (let k = 0; k < 9; k++) { const x = r() * 512, y = r() * 512, s = 10 + r() * 8; g.save(); g.translate(x, y); g.fillStyle = '#f2cf6a'; for (let p = 0; p < 5; p++) { g.rotate(PI * 2 / 5); g.beginPath(); g.ellipse(0, -s * .55, s * .34, s * .55, 0, 0, 7); g.fill(); } g.fillStyle = '#b0302a'; g.beginPath(); g.arc(0, 0, s * .22, 0, 7); g.fill(); g.restore(); }
  const sh = g.createLinearGradient(0, 0, 512, 512); sh.addColorStop(0, '#ffffff22'); sh.addColorStop(.5, '#ffffff00'); sh.addColorStop(1, '#00000033'); g.fillStyle = sh; g.fillRect(0, 0, 512, 512);
  const t = tex(c); t.wrapS = t.wrapT = T().RepeatWrapping; return t; };
// etiqueta del título (daisen): papel blanco con borde dorado y 御朱印帳; dibujada girada 180° (queda derecha cuando el libro está cerrado)
const label = (name) => { const c = mkCv(160, 520), g = c.getContext('2d'); g.translate(160, 520); g.rotate(PI); washi(g, 160, 520, 11); g.strokeStyle = '#c9a03a'; g.lineWidth = 8; g.strokeRect(6, 6, 148, 508); g.strokeStyle = '#8a1a12'; g.lineWidth = 2; g.strokeRect(16, 16, 128, 488);
  g.fillStyle = '#1a1410'; g.font = '900 84px "Hiragino Mincho ProN","Yu Mincho",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; [...'御朱印帳'].forEach((ch, k) => g.fillText(ch, 80, 80 + k * 96));
  if (name) { g.font = 'bold 22px sans-serif'; g.fillStyle = '#8a1a12'; g.fillText(String(name).slice(0, 10), 80, 488); } return tex(c); };
// canto de acordeón: pliegues claros y sombras
const edges = () => { const c = mkCv(256, 32), g = c.getContext('2d'); for (let y = 0; y < 32; y += 2) { g.fillStyle = (y / 2) % 2 ? '#efe4c8' : '#d8c8a2'; g.fillRect(0, y, 256, 2); g.fillStyle = '#00000018'; g.fillRect(0, y + 1.6, 256, .4); } return tex(c); };

// ---------- goshuin terminado (sello + 奉拝 + nombre del templo + fecha), en coordenadas del libro abierto (512×360) ----------
const kn = (n) => { const d = '〇一二三四五六七八九'; if (n <= 10) return n === 10 ? '十' : d[n]; return (n >= 20 ? d[Math.floor(n / 10)] : '') + '十' + (n % 10 ? d[n % 10] : ''); };
const dateStr = (now = new Date()) => `令和${kn(now.getFullYear() - 2018)}年${kn(now.getMonth() + 1)}月${kn(now.getDate())}日`;
const stamp = (g, u, v, kanji, rot = -.08) => { g.save(); g.translate(u, v); g.rotate(rot); g.globalAlpha = .9; g.strokeStyle = '#c8102e'; g.lineWidth = 9; g.strokeRect(-58, -58, 116, 116); g.fillStyle = '#c8102e'; g.font = `900 ${kanji.length > 2 ? 34 : 44}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const sk = kanji.slice(0, 4); if (sk.length <= 2) g.fillText(sk, 0, 2); else { g.fillText(sk.slice(0, 2), 0, -20); g.fillText(sk.slice(2), 0, 24); }
  g.globalCompositeOperation = 'destination-out'; const r = rng(kanji.charCodeAt(0) * 7 + 1); for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(0,0,0,${r() * .6})`; g.fillRect(-62 + r() * 124, -62 + r() * 124, 1 + r() * 2, 1 + r() * 2); } g.restore(); };
const goshuin = (g, e) => { const U = e.slot ? -256 : 0; stamp(g, 384 + U, 190, e.kanji);
  const col = (txt, u, v0, v1, fs) => { const step = Math.min(fs * 1.05, (v1 - v0) / txt.length), f = Math.min(fs, step); g.font = `900 ${f}px "Hiragino Mincho ProN","Yu Mincho",serif`; [...txt].forEach((ch, k) => g.fillText(ch, u, v0 + step * (k + .5))); };
  g.save(); g.fillStyle = '#141414'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#0006'; g.shadowBlur = 1;
  col('奉拝', 470 + U, 30, 110, 30); col(e.kanji, 384 + U, 50, 320, Math.min(88, 250 / e.kanji.length)); col(e.date || dateStr(), 298 + U, 40, 330, 24); g.restore(); };
G.FZ_BOOK_DATE = dateStr;

// ---------- el libro ----------
// o.W = ancho del libro abierto (las dos páginas); o.col = color del jugador; o.name. La cara de las páginas queda en y = 0.
G.FZ_BOOK = (o = {}) => { const TH = T(), W = o.W || 1.5, H = W * 360 / 512, hw = W / 2, ST = .055, CB = .035, M = .05;
  const g = new TH.Group(), bro = brocade(o.col || '#3d5aa8'), broM = new TH.MeshStandardMaterial({ map: bro, roughness: .45, metalness: .15 }), edgeM = new TH.MeshStandardMaterial({ map: edges(), roughness: .9 });
  bro.repeat.set(1.2, 1.2);
  // páginas: un lienzo por página (más resolución) con su textura
  const page = (seed) => { const c = mkCv(512, 720); const t = tex(c); return { c, t, seed }; }, PL = page(21), PR = page(37), PB = page(53);
  const draw = (P, side, list) => { const g2 = P.c.getContext('2d'); g2.setTransform(1, 0, 0, 1, 0, 0); washi(g2, 512, 720, P.seed); g2.setTransform(2, 0, 0, 2, side === 'R' ? -512 : 0, 0);
    // sombra suave hacia el pliegue
    const sx = side === 'R' ? 256 : 236, sh = g2.createLinearGradient(sx, 0, sx + 20, 0); sh.addColorStop(side === 'R' ? 0 : 1, '#0000001c'); sh.addColorStop(side === 'R' ? 1 : 0, '#00000000'); g2.fillStyle = sh; g2.fillRect(sx, 0, 20, 360);
    (list || []).forEach(e => { if ((e.slot ? 'L' : 'R') === side) goshuin(g2, e); }); g2.setTransform(1, 0, 0, 1, 0, 0); P.t.needsUpdate = true; };
  const pageM = (P) => new TH.MeshStandardMaterial({ map: P.t, roughness: .95, emissiveMap: P.t, emissive: 0x3a3a3a });
  const halfPlane = (P, x) => { const m = new TH.Mesh(new TH.PlaneGeometry(hw, H), pageM(P)); m.rotation.x = -PI / 2; m.position.set(x, 0, 0); m.receiveShadow = true; return m; };
  const half = (sd, P) => { const h = new TH.Group(); const cx = sd * hw / 2;
    const cov = new TH.Mesh(new TH.BoxGeometry(hw + M, CB, H + M * 2), broM); cov.position.set(cx + sd * M / 2, -ST - CB / 2, 0); cov.castShadow = cov.receiveShadow = true; h.add(cov);
    // hilo dorado que ribetea la tapa
    const rim = new TH.Mesh(new TH.BoxGeometry(hw + M + .008, .006, H + M * 2 + .008), new TH.MeshStandardMaterial({ color: 0xd9b24a, metalness: .6, roughness: .3 })); rim.position.set(cov.position.x, -ST - .002, 0); h.add(rim);
    const stk = new TH.Mesh(new TH.BoxGeometry(hw - .01, ST - .003, H - .01), [edgeM, edgeM, new TH.MeshStandardMaterial({ color: 0xf3ead2, roughness: .95 }), edgeM, edgeM, edgeM]); stk.position.set(cx, -ST / 2 - .002, 0); stk.castShadow = true; stk.receiveShadow = true; h.add(stk);
    h.add(halfPlane(P, cx)); return h; };
  const R = half(1, PR); g.add(R);
  const LH = new TH.Group(); LH.add(half(-1, PL)); g.add(LH);
  // etiqueta en la tapa (abajo de la mitad izquierda: queda arriba con el libro cerrado)
  const lab = new TH.Mesh(new TH.PlaneGeometry(hw * .32, H * .78), new TH.MeshStandardMaterial({ map: label(o.name), roughness: .85 })); lab.rotation.x = PI / 2; lab.position.set(-hw * .3, -ST - CB - .002, 0); LH.add(lab);
  // hoja que se pasa (frente = página izquierda vieja, reverso = papel nuevo)
  const leafG = new TH.PlaneGeometry(hw, H, 30, 8); leafG.translate(-hw / 2, 0, 0); leafG.rotateX(-PI / 2); const base = leafG.attributes.position.array.slice();
  const leafC = mkCv(512, 720), leafT = tex(leafC), leaf = new TH.Group(); leaf.visible = false; leaf.position.y = .004; g.add(leaf);
  leaf.add(new TH.Mesh(leafG, new TH.MeshStandardMaterial({ map: leafT, roughness: .95, side: TH.FrontSide, emissiveMap: leafT, emissive: 0x3a3a3a }))); leaf.add(new TH.Mesh(leafG, new TH.MeshStandardMaterial({ map: PB.t, roughness: .95, side: TH.BackSide, emissiveMap: PB.t, emissive: 0x3a3a3a })));
  // la hoja se dobla como papel: cada franja gira un poco más que la anterior (la esquina se adelanta al subir y se queda atrás al caer)
  const curl = (e) => { const p = leafG.attributes.position.array, sn = Math.sin(PI * e), bend = sn * Math.cos(PI * e) * 2.4 / hw;
    for (let i = 0; i < p.length; i += 3) { const sA = -base[i], z = base[i + 2], zn = z / (H / 2), ph = PI * (1 - e) - .28 * sn * zn, ka = bend * (1 + .45 * zn);
      let x, y; if (Math.abs(ka) < 1e-4) { x = sA * Math.cos(ph); y = sA * Math.sin(ph); } else { x = (Math.sin(ph) - Math.sin(ph - ka * sA)) / ka; y = (Math.cos(ph - ka * sA) - Math.cos(ph)) / ka; }
      p[i] = x; p[i + 1] = Math.max(0, y) + .002 * sn; p[i + 2] = z; } leafG.attributes.position.needsUpdate = true; leafG.computeVertexNormals(); leafG.computeBoundingSphere(); };
  draw(PB, 'R', []); let list = [];
  const ease = (k) => k * k * (3 - 2 * k);
  const B = { g, W, H,
    // qué sellos se ven ahora (cada uno con su lado: slot 0 = derecha, 1 = izquierda)
    show(l) { list = l || []; draw(PL, 'L', list); draw(PR, 'R', list); },
    closed() { LH.rotation.z = -PI; },
    // se abre: la mitad de arriba gira sobre el lomo y cae a la izquierda
    async open(st, ms = 900) { LH.rotation.z = -PI; await st.tween(ms, (k) => { const e = ease(k); LH.rotation.z = -PI * (1 - e); LH.position.y = Math.sin(e * PI) * .12; }); LH.rotation.z = 0; LH.position.y = 0; },
    // pasar la página: la hoja izquierda sube, cruza el lomo y queda a la derecha; quedan dos páginas limpias
    async turn(st, ms = 1600) { const lg = leafC.getContext('2d'); lg.clearRect(0, 0, 512, 720); lg.drawImage(PL.c, 0, 0); leafT.needsUpdate = true; leaf.visible = true; draw(PL, 'L', []);
      await st.tween(ms, (k) => curl(ease(k))); list = []; draw(PR, 'R', []); leaf.visible = false; curl(0); },
    dispose() { g.traverse(m => { if (m.isMesh) { m.geometry.dispose(); [].concat(m.material).forEach(x => { if (x.map) x.map.dispose(); x.dispose(); }); } }); } };
  B.show([]); return B; };
})();

// Estampa de viaje cuando aún no se ha descargado la fotografía del lugar.
// El mismo grabado queda disponible sin red, sin texturas ni modelos extra.
(() => {
  const G=K.games;
  const lugares={
    sensoji:[3,'#574887','#ffad7d','#cb3b36'], chureito:[5,'#486bac','#ffccb3','#c33733'],
    katsuoji:[2,'#34536e','#ffc78e','#b5372e'], kinkakuji:[3,'#176c82','#ffe6a4','#f39a39'],
    ginkakuji:[2,'#43609a','#ffdab6','#d1d9cf'], yasaka:[1,'#244774','#ffce84','#26897f'],
    nara:[2,'#18757c','#ffe1a0','#bc5541'], shibuya:[0,'#1c215c','#f67f99','#83ece0'],
    kasuga:[1,'#162652','#ad7080','#df4c34'], zojoji:[2,'#192657','#f89588','#c1333b']
  };
  G.FZ_ESTAMPA = B => {
    const [pisos,cielo,horizonte,laca]=lugares[B.id] || lugares.sensoji;
    const c=document.createElement('canvas'), g=c.getContext('2d');
    c.width=840; c.height=480; g.scale(2,2);
    const color=(x,y,w,h,t)=>{g.fillStyle=t;g.fillRect(x,y,w,h)};
    const disco=(x,y,r,t)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=t;g.fill()};
    const banda=(x,y,w,h,t)=>{g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,h/2);else g.rect(x,y,w,h);g.fillStyle=t;g.fill()};
    const degradado=(a,b,u,v)=>{const t=g.createLinearGradient(0,a,0,b);t.addColorStop(0,u);t.addColorStop(1,v);return t};
    const oro='#ffe193', tinta='#1d2341';
    let sem=271;
    const azar=()=>((sem=Math.imul(1664525,sem)+1013904223>>>0)/4294967296);
    color(0,0,420,240,degradado(0,155,cielo,horizonte));
    for(let i=0;i<42;i++)disco(azar()*420,azar()*85,.18+azar()*.7,'#fffada8a');
    disco(303,72,48,'#fff8cd21');disco(303,72,40,'#fff7cd35');disco(303,72,32,'#fff2c0');
    for(let j=0;j<12;j++){
      const x=azar()*405-30,y=20+azar()*90;
      banda(x,y,30+azar()*58,3,'#fff5cd70');banda(x+12,y-3,26,3.8,'#fff5cd70');
    }
    for(let j=0;j<3;j++){
      const y=104+j*20;
      g.beginPath();g.moveTo(-2,200);
      for(let x=-2;x<=425;x+=5)g.lineTo(x,y+15*Math.cos(x/31+j*4)+7*Math.sin(x/12)+azar()*4);
      g.lineTo(425,200);g.fillStyle=['#7b677e70','#45446780','#154350ab'][j];g.fill();
    }
    if(!pisos) {
      for(let j=0;j<23;j++){
        const x=j*19,y=37+azar()*98,w=19+azar()*10;
        color(x,y,w,194-y,j%2?tinta:'#382e59');
        for(let l=y+7;l<180;l+=8)for(let k=x+3;k<x+w-4;k+=6)
          if(azar()>.33)color(k,l,3,4,azar()>.5?laca:oro);
        if(j%3===0)color(x+1,y+8,4,25,'#fe6a92');
      }
    } else {
      g.save();g.translate(185,178);
      const h=Math.min(36,126/pisos), base=pisos===5?51:pisos===1?101:86;
      for(let p=0;p<pisos;p++){
        const w=base*(1-p*.09), y=-p*h;
        color(-w*.74,y-h,w*1.48,h,laca);
        color(-w*.74,y-h,w*1.48,h*.56,'#5d24385e');
        for(let i=-3;i<=3;i++){
          const x=i*w*.206;
          color(x-w*.08,y-h*.74,w*.16,h*.55,tinta);
          color(x-w*.063,y-h*.62,w*.126,h*.37,oro);
          color(x-1,y-h*.65,2,h*.45,laca);
        }
        color(-w*.88,y-4,w*1.76,4,tinta);color(-w*.88,y-5,w*1.76,1.3,oro);
        g.save();g.translate(0,y-h*.8);
        for(const [dy,t] of [[6,tinta],[3,oro],[1,'#183b48'],[-2,'#315760']]){
          g.beginPath();g.moveTo(-w,-10+dy);g.quadraticCurveTo(-w*.74,dy,-w*.31,-17+dy);
          g.lineTo(w*.31,-17+dy);g.quadraticCurveTo(w*.74,dy,w,-10+dy);
          g.quadraticCurveTo(0,10+dy,-w,-10+dy);g.fillStyle=t;g.fill();
        }
        banda(-w*.33,-21,w*.66,4,tinta);disco(0,-22,3.5,oro);g.restore();
      }
      g.restore();
    }
    for(let j=0;j<2;j++)for(let i=0;i<84;i++){
      const x=j?420-azar()*125:azar()*124,y=116+azar()*73+Math.min(x,420-x)*.43;
      disco(x,y,6+azar()*13,['#153644','#225255','#376a61','#a0824b'][i%4]);
    }
    color(0,178,420,62,degradado(178,240,'#3b7981','#102b45'));
    for(let i=0;i<170;i++){
      const y=180+azar()*60,x=azar()*420;
      banda(x,y,3+azar()*30,.6+azar()*1.5,Math.abs(x-285)<32||Math.abs(x-170)<53?'#ffcd777a':'#a2dbcf58');
    }
    for(let i=0;i<34;i++){
      const x=azar()*420,y=azar()*196;
      if(x<85||x>338)disco(x,y,1+azar()*1.7,oro);
    }
    return c.toDataURL();
  };
})();
