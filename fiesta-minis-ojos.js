// Kotodama: «Ojito de Daruma» rehecho con darumas 3D de verdad (pedido de Mario, 2026-12-17). Sobrescribe MINI.ojos de fiesta-minis5.js.
// Salón de un templo de darumas: escalones con tela roja llenos de darumas, pilares bermellón, cuerda sagrada y faroles.
// Pantalla dividida: cada quien ve de cerca SU daruma en su lado del iPad y pinta el ojo con el dedo; un pincel 3D sigue el desplazamiento
// (y el de la compu). La tinta se pinta en el ojo 3D (lo que se sale queda sobre la cara). Puntos = relleno − lo que se salió.
// Al final se ven todos los darumas y al ganador se le pinta el segundo ojo: ¡deseo cumplido!
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const DCOL = [0xc8161d, 0x2350c8, 0xe0a800, 0x2f9e57];
const DECO = [0xc8161d, 0xc8161d, 0xc8161d, 0xe0a800, 0xf4efe6, 0x1d1d1d, 0x2350c8, 0x2f9e57, 0x7a3fa0, 0xf08aa8];

// ---------- el salón ----------
const woodTex = (C, base, line, n = 8, w = 512) => C.canvasTex(w, w, (g) => { g.fillStyle = base; g.fillRect(0, 0, w, w); const pw = w / n;
  for (let k = 0; k < n; k++) { const sh = (Math.random() - .5) * .14; g.fillStyle = `rgba(${sh > 0 ? '255,240,220' : '40,20,0'},${Math.abs(sh)})`; g.fillRect(k * pw, 0, pw, w);
    g.strokeStyle = line; g.globalAlpha = .25; g.lineWidth = 1.5; for (let j = 0; j < 7; j++) { const x = k * pw + rnd(4, pw - 4); g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= w; y += 16) g.lineTo(x + Math.sin(y * .02 + j) * 3, y); g.stroke(); }
    g.globalAlpha = .9; g.lineWidth = 3; g.strokeStyle = line; g.beginPath(); g.moveTo(k * pw, 0); g.lineTo(k * pw, w); g.stroke(); g.globalAlpha = 1; } });
const hall = (sc, W, C, TH, Mt, mesh) => {
  sc.background = new TH.Color(0x2a1a12); sc.fog = new TH.Fog(0x2a1a12, 22, 60);
  // piso de madera
  const ft = woodTex(C, '#a8743f', '#5a3a1c', 8); ft.wrapS = ft.wrapT = TH.RepeatWrapping; ft.repeat.set(6, 4); ft.rotation = Math.PI / 2;
  const fl = new TH.Mesh(new TH.PlaneGeometry(W + 30, 50), new TH.MeshStandardMaterial({ map: ft, roughness: .45 })); fl.rotation.x = -Math.PI / 2; fl.position.z = -6; fl.receiveShadow = true; sc.add(fl);
  // pared del fondo: madera oscura abajo, yeso blanco arriba con vigas
  const wt = woodTex(C, '#4a2c18', '#22130a', 10); wt.wrapS = TH.RepeatWrapping; wt.repeat.set(4, 1);
  sc.add(mesh(new TH.BoxGeometry(W + 30, 3.4, .3), new TH.MeshStandardMaterial({ map: wt, roughness: .6 }), 0, 1.7, -12.5));
  sc.add(mesh(new TH.BoxGeometry(W + 30, 6, .3), Mt(0xefe6d2), 0, 6.4, -12.6));
  for (let x = -W / 2 - 12; x <= W / 2 + 12; x += 3.2) sc.add(mesh(new TH.BoxGeometry(.32, 9.5, .4), Mt(0x3a2414), x, 4.7, -12.3));
  sc.add(mesh(new TH.BoxGeometry(W + 30, .4, .5), Mt(0x3a2414), 0, 3.4, -12.2)); sc.add(mesh(new TH.BoxGeometry(W + 30, .5, .6), Mt(0x3a2414), 0, 9.2, -12.2));
  // escalones con tela roja (hi-mōsen) llenos de darumas
  const felt = C.canvasTex(256, 256, (g) => { g.fillStyle = '#b8141b'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 4000; k++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,120,120'},.06)`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); } });
  felt.wrapS = felt.wrapT = TH.RepeatWrapping; felt.repeat.set(8, 1); const fm = new TH.MeshStandardMaterial({ map: felt, roughness: .95 });
  const SW = W + 6, deco = [];
  for (let k = 0; k < 5; k++) { const y = .45 + k * .75, z = -7 - k * 1.05; const st = mesh(new TH.BoxGeometry(SW, y, 1.05), fm, 0, y / 2, z); st.receiveShadow = true; sc.add(st);
    const s = .42 + (4 - k) * .03, step = 1.05 * s + .25; for (let x = -SW / 2 + .6; x < SW / 2 - .4; x += step * rnd(.95, 1.15)) { const e = Math.random(), d = G.FZ_DARUMA3D({ col: DECO[Math.floor(Math.random() * DECO.length)], s: s * rnd(.85, 1.12), eyes: e < .45 ? 0 : e < .8 ? 1 : 2, lite: true });
      d.position.set(x, y, z + rnd(-.1, .1)); d.rotation.y = rnd(-.25, .25); sc.add(d); deco.push(d); } }
  // pilares bermellón con base de piedra
  for (const x of [-W / 2 - 1.6, W / 2 + 1.6]) { sc.add(mesh(new TH.CylinderGeometry(.42, .46, 11, 24), Mt(0xd23a1c, { roughness: .45 }), x, 5.5, -2.5)); sc.add(mesh(new TH.CylinderGeometry(.62, .7, .5, 24), Mt(0x8a8478), x, .25, -2.5)); sc.add(mesh(new TH.BoxGeometry(.5, .14, .5), Mt(0xd9a93a, { metalness: .6, roughness: .3 }), x, 2.2, -2.06)); }
  sc.add(mesh(new TH.BoxGeometry(W + 6, .6, .6), Mt(0xd23a1c, { roughness: .45 }), 0, 9.3, -2.5));
  // cuerda sagrada (shimenawa) con papelitos (shide)
  const rope = new TH.Group(); rope.position.set(0, 7.6, -2.4); sc.add(rope); const N = 36, RW = W + 4;
  const rt = C.canvasTex(128, 64, (g) => { g.fillStyle = '#dcc684'; g.fillRect(0, 0, 128, 64); g.strokeStyle = '#a88f4a'; g.lineWidth = 7; for (let x = -64; x < 192; x += 22) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 40, 64); g.stroke(); } });
  rt.wrapS = rt.wrapT = TH.RepeatWrapping; rt.repeat.set(2, 1); const rmt = new TH.MeshStandardMaterial({ map: rt, roughness: .95 }); const pt = (t) => new TH.Vector3(-RW / 2 + t * RW, -Math.sin(t * Math.PI) * 1.1, 0);
  for (let k = 0; k < N; k++) { const t0 = k / N, t1 = (k + 1) / N, a = pt(t0), b = pt(t1), r = .34 - Math.abs((t0 + t1) / 2 - .5) * .32, L = a.distanceTo(b) + r * .5; // cuerda gruesa en el centro, trenzada
    const seg = new TH.Mesh(new TH.CylinderGeometry(r, r, L, 16, 1, true), rmt); seg.position.copy(a).add(b).multiplyScalar(.5); seg.quaternion.setFromUnitVectors(new TH.Vector3(0, 1, 0), b.clone().sub(a).normalize()); seg.castShadow = true; rope.add(seg); }
  const shm = new TH.MeshStandardMaterial({ color: 0xffffff, roughness: .8, side: TH.DoubleSide });
  for (let k = 1; k < 6; k++) { const t = k / 6, x = -RW / 2 + t * RW, y = -Math.sin(t * Math.PI) * 1.1 - .3; const sh = new TH.Group(); sh.position.set(x, y, .1); rope.add(sh);
    for (let j = 0; j < 4; j++) { const p = new TH.Mesh(new TH.PlaneGeometry(.34, .34), shm); p.position.set((j % 2 ? .1 : -.1), -.2 - j * .3, 0); p.rotation.z = j % 2 ? .25 : -.25; sh.add(p); } }
  // faroles de papel colgados
  const lamps = [];
  for (const x of [-W / 2 + 1, W / 2 - 1]) { const g = new TH.Group(); g.position.set(x, 6.4, -4.5); sc.add(g);
    const body = new TH.Mesh(new TH.SphereGeometry(.7, 24, 16), new TH.MeshStandardMaterial({ color: 0xd8281e, emissive: 0xff5a1e, emissiveIntensity: .55, roughness: .7 })); body.scale.y = 1.35; g.add(body);
    for (const y of [-.95, .95]) g.add(new TH.Mesh(new TH.CylinderGeometry(.42, .42, .16, 20), Mt(0x161616))); g.children[1].position.y = -.95; g.children[2].position.y = .95;
    const band = new TH.Mesh(new TH.TorusGeometry(.7, .02, 6, 32), Mt(0x6a0d0a)); band.rotation.x = Math.PI / 2; for (const y of [-.4, 0, .4]) { const b = band.clone(); b.position.y = y; b.scale.setScalar(Math.sqrt(1 - (y / .95) ** 2)); g.add(b); }
    g.add(mesh(new TH.CylinderGeometry(.01, .01, 3, 4), Mt(0x222222), 0, 2.4, 0)); const pl = new TH.PointLight(0xffa860, 6, 9, 1.6); g.add(pl); lamps.push(g); }
  // luz cálida de interior
  const sun = sc.userData.sun; if (sun) { sun.color.setHex(0xfff0dc); sun.intensity = 1.9; sun.position.set(6, 16, 12); }
  return { deco, lamps }; };

// mesa baja con cojín (zabuton), daruma, tintero (suzuri) y pincel de cada jugador
const station = (sc, x, i, TH, Mt, mesh) => { const g = new TH.Group(); g.position.set(x, 0, 0); sc.add(g);
  const zb = mesh(new TH.BoxGeometry(1.9, .18, 1.9), Mt([0x7a1f3a, 0x23306e, 0x6e5212, 0x1f5a36][i] || 0x7a1f3a, { roughness: .9 }), 0, .64, 0); zb.castShadow = zb.receiveShadow = true; g.add(zb);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(mesh(new TH.SphereGeometry(.07, 8, 6), Mt(0xd9a93a, { metalness: .5, roughness: .4 }), a * .92, .66, b * .92));
  const d = G.FZ_DARUMA3D({ col: DCOL[i] || DCOL[0], s: 1.15 }); d.position.y = .73; g.add(d);
  // tintero de piedra con tinta y el apoyapinceles
  const sz = mesh(new TH.BoxGeometry(.55, .12, .8), Mt(0x1e1e22, { roughness: .35 }), 1.45, .61, .45); g.add(sz); g.add(mesh(new TH.BoxGeometry(.42, .02, .38), Mt(0x050505, { roughness: .08 }), 1.45, .675, .6));
  return { g, d }; };
// pincel (fude): punta en el origen, mango hacia +y
const fude = (TH, Mt) => { const b = new TH.Group(), h = new TH.Group(); b.add(h);
  const tip = new TH.Mesh(new TH.ConeGeometry(.07, .26, 14), Mt(0x0d0d0d, { roughness: .5 })); tip.rotation.x = Math.PI; tip.position.y = .13; h.add(tip);
  h.add(new TH.Mesh(new TH.CylinderGeometry(.075, .07, .08, 14), Mt(0x111111, { roughness: .3 }))); h.children[1].position.y = .29;
  const hd = new TH.Mesh(new TH.CylinderGeometry(.045, .05, 1.1, 12), Mt(0xc9a36a, { roughness: .55 })); hd.position.y = .88; h.add(hd);
  for (const y of [.62, 1.0, 1.32]) { const r = new TH.Mesh(new TH.TorusGeometry(.05, .012, 6, 14), Mt(0x9a7442)); r.rotation.x = Math.PI / 2; r.position.y = y; h.add(r); }
  const cap = new TH.Mesh(new TH.SphereGeometry(.05, 10, 8), Mt(0x6b1d12)); cap.position.y = 1.44; h.add(cap);
  b.traverse(o => { if (o.isMesh) o.castShadow = true; }); return b; };

// El mismo desplazamiento físico mueve lo mismo a ambos lados de la mesa.
// Al llegar al margen se consume el exceso para poder retroceder enseguida.
function reparto(n,w,h){
  const cols=n>=3||n===2&&w>=h?2:1;
  return {cols,rows:Math.ceil(n/cols)};
}
function deslizar(punta,dx,dy,w,h,c,r){
  const escala=r/Math.max(30,.258*Math.min(w,h));
  const limite=x=>Math.max(c-r*1.23,Math.min(c+r*1.23,x));
  return [limite(punta[0]+dx*escala),limite(punta[1]+dy*escala)];
}
MINI.ojos = { n: 'Ojito de Daruma', e: '👁️', noDress: true, d: 'Apoya el dedo a un lado del ojo. Arrastra para pintar sin tapar el pincel. Puedes levantar el dedo y seguir desde otro sitio. Gana quien mejor rellene el círculo sin salirse.', how: () => 'Arrastra desde un lado del ojo',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, n = S0.pl.length, D = G._fzOjosD || 14 /* ritmo: antes 10 */, Mt = (c, o) => F.M(c, o), mesh = (...a) => F.mesh(...a);
    const sc = st.newScene(); st.setScene(sc); const SP = n <= 2 ? 7 : 4, W = Math.max(14, n * SP + 6); const H = hall(sc, W, C, TH, Mt, mesh);
    // mesa larga y baja, laqueada, con camino de tela
    const tw = (n - 1) * SP + 3.4; sc.add(mesh(new TH.BoxGeometry(tw, .1, 2.6), Mt(0x2a120c, { roughness: .25 }), 0, .5, 0)); sc.add(mesh(new TH.BoxGeometry(tw - .2, .02, 1.2), Mt(0xc9a24a, { roughness: .6 }), 0, .56, .1));
    for (const x of [-tw / 2 + .3, tw / 2 - .3]) for (const z of [-1, 1]) sc.add(mesh(new TH.BoxGeometry(.2, .45, .2), Mt(0x2a120c), x, .23, z));
    const P = []; const INK = G.FZ_DARUMA3D_INK.size, IR = G.FZ_DARUMA3D_INK.r, C0 = INK / 2;
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * SP, s = station(sc, x, i, TH, Mt, mesh); const mon = await C.makeMon(S0.pl[i].c, 1.25); mon.position.set(x + 1.75, 0, 1.75); mon.rotation.y = -.35; sc.add(mon);
      const br = fude(TH, Mt); sc.add(br); const ink = document.createElement('canvas'); ink.width = ink.height = INK; const ig = ink.getContext('2d');
      P.push({ x, d: s.d, mon, br, ink, ig, cam: new TH.PerspectiveCamera(38, 1, .05, 200), cpu: G.FZ_CPU(S0.pl[i]), pts: 0, pen: [C0 + IR * 1.5, C0 + IR * 1.2], down: false, bp: null }); }
    // Una sola dirección de lectura. La cámara, el tacto y la vista
    // remota comparten el mismo rectángulo incluso tras girar la tableta.
    const VP = P.map(()=>[0,0,1,1]);
    // cámara de cerca: el ojo a pintar grande y la cara completa
    const nrm = new TH.Vector3(0, .3, 1).normalize(), ER = G.FZ_DARUMA3D.EYE_R * 1.15;
    const camOf = (p, asp) => { const d = p.d; d.updateMatrixWorld(true); const e = d.localToWorld(d.userData.eyeAt(1)), f = d.localToWorld(d.userData.face.clone()), pl = p.pull || 0, at = f.lerp(e, .55 * (1 - pl));
      const fov = asp < .8 ? 44 : 36, dist = ER / (.235 * Math.tan(fov * Math.PI / 360) * Math.min(1, asp)) * (1 + .5 * pl); p.cam.fov = fov; p.cam.aspect = asp; p.cam.updateProjectionMatrix();
      p.cam.position.copy(at).addScaledVector(nrm, dist); p.cam.up.set(0, 1, 0); p.cam.lookAt(at); p.cam.updateMatrixWorld(true); };
    const size = new TH.Vector2();
    let vwInicial=0,vhInicial=0;
    st.vpFor = (c) => { const i = S0.pl.findIndex(q => q.c === c); if (i < 0 || !P[i]) return null; const [vx, vy, vw, vh] = VP[i]; return { x: vx, y: 1 - vy - vh, w: vw, h: vh, cam: P[i].cam }; };
    st.render2 = (r) => { r.getSize(size); if(vwInicial!==size.x||vhInicial!==size.y){vwInicial=size.x;vhInicial=size.y;ajustar();} r.setScissorTest(true); const au = r.shadowMap.autoUpdate; P.forEach((p, i) => { r.shadowMap.autoUpdate = !i; // la sombra se calcula una vez por cuadro, no en cada vista
      const [vx, vy, vw, vh] = VP[i], x = vx * size.x, y = vy * size.y, w = vw * size.x, h = vh * size.y; r.setViewport(x, y, w, h); r.setScissor(x, y, w, h); camOf(p, w / h); r.render(sc, p.cam); }); r.shadowMap.autoUpdate = au; r.setScissorTest(false); r.setViewport(0, 0, size.x, size.y); };
    // capa de toque y rótulos sobre cada vista (mismo lugar que el canvas)
    const ov = document.getElementById('fzov');
    const grid = document.createElement('div'); grid.className='fz-split fz-ojos3';
    grid.style.cssText='inset:auto;z-index:6';
    grid.innerHTML=P.map((p,i)=>`<div style="--c:${C.COLS[i]};position:relative;min-width:0;min-height:0;overflow:hidden;pointer-events:${p.cpu?'none':'auto'};touch-action:none">
      <span class="lb" style="position:absolute;left:7px;right:7px;top:7px;display:flex;gap:5px;align-items:center;font:900 clamp(12px,2vmin,17px) system-ui;color:white;text-shadow:0 2px 3px #170a2b;pointer-events:none">
        <img src="${C.img(S0.pl[i].c)}" alt="" style="width:clamp(19px,4vmin,31px);aspect-ratio:1;object-fit:contain">
        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${C.esc(S0.pl[i].name)}${p.cpu?' · CPU':''}</span>
        <b class="sc" style="margin-left:auto;text-align:right;border-radius:10px;background:#1b1339b8;padding:3px 6px;max-width:55%;line-height:1.15"></b>
      </span></div>`).join('');
    ov.appendChild(grid);
    P.forEach((p,i)=>{p.el=grid.children[i]; p.plaza=i;st.grada?.colocar(i,null,p.el.querySelector('.lb img'));p.sc=p.el.querySelector('.sc');});
    const ajustar=()=>{
      const cr=st.r.domElement.getBoundingClientRect(),orr=ov.getBoundingClientRect();
      const {cols,rows}=reparto(n,cr.width,cr.height);
      Object.assign(grid.style,{left:(cr.left-orr.left)+'px',top:(cr.top-orr.top)+'px',width:cr.width+'px',height:cr.height+'px'});
      grid.style.setProperty('--cols',cols);grid.style.setProperty('--rows',rows);
      P.forEach((p,i)=>{
        const col=i%cols,row=Math.floor(i/cols);
        p.el.style.gridRow=row+1;p.el.style.gridColumn=col+1;
        VP[i]=[col/cols,1-(row+1)/rows,1/cols,1/rows];
        p.soltar?.();
      });
    };
    ajustar();st.r.getSize(size);vwInicial=size.x;vhInicial=size.y;
    // Proyección para ratón y lápiz. El dedo usa la mesa completa como
    // superficie relativa para poder pintar sin cubrir el ojo con la mano.
    // de pantalla a tinta: con el centro y los ejes del ojo proyectados en la vista
    const toInk = (p, e) => { const r = p.el.getBoundingClientRect(); camOf(p, r.width / r.height); const q = p.d.userData.eyeScreen(1, p.cam, r.width, r.height), dx = e.clientX - r.left - q.x, dy = e.clientY - r.top - q.y;
      const det = q.ax[0] * q.ay[1] - q.ay[0] * q.ax[1] || 1; return [C0 + (dx * q.ay[1] - dy * q.ay[0]) / det * IR, C0 + (q.ax[0] * dy - q.ax[1] * dx) / det * IR]; };
    // Muestra de cobertura sin leer el lienzo en cada cuadro. Cada
    // celda solo se marca una vez. La nota final usa la tinta real.
    const lado=22, celdas=[];
    for (let i=0;i<lado;i++) for(let j=0;j<lado;j++){
      const x=(2*i+1)/lado-1, y=(2*j+1)/lado-1;
      if (x*x+y*y<=1) celdas.push([C0+IR*x,C0+IR*y]);
    }
    const cobertura=(p,x0,y0,x1,y1)=>{
      const dx=x1-x0,dy=y1-y0,l2=dx*dx+dy*dy||1;
      for(let i=0;i<celdas.length;i++) {
        if (p.cubierto[i]) continue;
        const sx=celdas[i][0]-x0,sy=celdas[i][1]-y0;
        const k=Math.max(0,Math.min(1,(sx*dx+sy*dy)/l2));
        if ((sx-k*dx)**2+(sy-k*dy)**2<=BW*BW/4) {p.cubierto[i]=1;p.tinta++;}
      }
    };
    const BW = ((st.edicion==='g:ojos') ? .38 : .3) * IR * 2; // ancho del pincel (como antes: 0.3 del radio)
    // El ancho real del pincel cuenta. Anticipar el derrame sin volver a
    // leer píxeles durante la partida, incluso con cuatro pinceles a la vez.
    const borde = p => {
      const margen = IR + 6 - Math.hypot(p.pen[0] - C0, p.pen[1] - C0) - BW / 2;
      const aviso = !p.down && !p.gp ? '' : margen < 0 ? '¡Borde!' : margen < BW * .2 ? 'Justo' : 'Dentro';
      const tinta=Math.round(100*p.tinta/celdas.length);
      if (p.aviso===aviso && p.mostrado===tinta) return;
      p.mostrado=tinta;
      // El relleno se lee sin levantar el pincel. Si pisa el borde, la barra lo señala.
      const tono=margen<0 && aviso ? '#ff735f' : '#4bffd5';
      p.sc.style.backgroundImage='linear-gradient(to right,'+tono+' '+tinta+'%,transparent '+tinta+'%)';
      p.sc.style.backgroundSize='100% 3px';
      p.sc.style.backgroundRepeat='no-repeat';
      p.sc.style.backgroundPosition='left bottom';
      st.grada?.fase(p.plaza,aviso&&margen<0?'susto':tinta>80?'triunfo':tinta>45?'alegria':'atento');
      p.aviso = aviso;
      p.el.style.boxShadow = aviso ? 'inset 0 0 0 4px ' +
        (margen < 0 ? '#ff755f' : margen < BW * .2 ? '#ffe776' : '#7af8cb') : '';
      p.sc.textContent=(aviso ? aviso+' · ' : '')+'Relleno '+tinta+' %';
      p.sc.style.fontSize = 'clamp(12px,2vw,17px)';
    };
    const stroke = (p, x0, y0, x1, y1) => {
      if (live && !p.cpu) cobertura(p,x0,y0,x1,y1);
      const g = p.ig; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#0c0c0e'; g.lineWidth = BW; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); p.pen = [x1, y1]; p.dirty = true; };
    let live = false;
    P.forEach(p=>{
      if(p.cpu)return;
      let last=null,ancla=null;
      p.pen=[C0,C0];
      const pista=document.createElement('small');
      pista.textContent='Arrastra aquí';
      pista.style.cssText='position:absolute;right:5%;bottom:9%;border:2px dashed #ffe6a0;border-radius:2em;padding:.52em .8em;color:white;background:#211337b8;font:800 clamp(12px,1.8vmin,16px) system-ui;pointer-events:none';
      p.el.append(pista);
      p.el.addEventListener('pointerdown',e=>{
        e.preventDefault();
        if(!live||window.kPause?.paused||p.dedo!=null)return;
        p.dedo=e.pointerId;p.toco=true;p.gpDown=false;pista.hidden=true;
        try{p.el.setPointerCapture(e.pointerId);}catch(_){}
        const dedo=e.pointerType==='touch';
        ancla=dedo?{x:e.clientX,y:e.clientY}:null;
        last=dedo?p.pen.slice():toInk(p,e);
        p.down=true;
        // No sumar un punto de tinta al recolocar el dedo, ni al tocar
        // por accidente el borde del teléfono. El primer arrastre pinta.
        if(!dedo)stroke(p,...last,...last);
        C.tone(rnd(500,700),0,.05,'sine',.03);
      });
      p.el.addEventListener('pointermove',e=>{
        if(!last||!p.down||!live||p.dedo!==e.pointerId)return;
        if(window.kPause?.paused){p.soltar();return;}
        let q;
        if(ancla){
          const r=p.el.getBoundingClientRect();
          q=deslizar(last,e.clientX-ancla.x,e.clientY-ancla.y,r.width,r.height,C0,IR);
          ancla.x=e.clientX;ancla.y=e.clientY;
        }else q=toInk(p,e);
        if(q[0]===last[0]&&q[1]===last[1])return;
        stroke(p,...last,...q);last=q;
        if(Math.random()<.12)C.tone(rnd(1800,2400),0,.03,'sine',.01);
      });
      p.soltar=e=>{
        if(e&&e.pointerId!==p.dedo)return;
        p.dedo=null;last=ancla=null;p.down=false;
      };
      for(const k of ['pointerup','pointercancel','lostpointercapture'])p.el.addEventListener(k,p.soltar);
      p.ocultarPista=()=>{pista.hidden=true;};
    });
    // pincel 3D: la punta va al punto de la tinta sobre el ojo (levantado si no pinta)
    const tmp = new TH.Vector3(), up = new TH.Vector3(0, 1, 0);
    const brushTo = (p, dt) => { const d = p.d, eye = d.userData.eye[1], pts = eye.userData.pts, c = eye.localToWorld(pts[0].clone()), ex = eye.localToWorld(pts[1].clone()).sub(c), ey = eye.localToWorld(pts[2].clone()).sub(c);
      const ix = (p.pen[0] - C0) / IR, iy = (p.pen[1] - C0) / IR, nn = c.clone().sub(d.localToWorld(new TH.Vector3(0, .84, 0))).normalize();
      tmp.copy(c).addScaledVector(ex, ix).addScaledVector(ey, iy).addScaledVector(nn, p.down ? .02 : .22); if (!p.bp) p.bp = tmp.clone(); p.bp.lerp(tmp, Math.min(1, dt * (p.down ? 30 : 8))); p.br.position.copy(p.bp);
      const ax = nn.clone().multiplyScalar(.45).add(up.clone().multiplyScalar(.6)).add(ex.clone().normalize().multiplyScalar(.6)).normalize(); p.br.quaternion.setFromUnitVectors(up, ax); };
    const score = (p) => { const dd = p.ig.getImageData(0, 0, INK, INK).data; let inI = 0, inT = 0, out = 0; for (let y = 0; y < INK; y += 2) for (let x = 0; x < INK; x += 2) { const a = dd[(y * INK + x) * 4 + 3] > 60, r = Math.hypot(x + .5 - C0, y + .5 - C0); if (r <= IR) { inT++; if (a) inI++; } else if (r > IR + 6 && a) out++; } const fill = inI / inT, spill = out / inT; return { fill, spill, s: Math.max(0, Math.round(100 * fill - 160 * spill)) }; };
    // la compu pinta en espiral con algo de temblor
    P.forEach(p => { if (!p.cpu) return; p.skill = G.FZ_K(p.cpu, 'g', rnd(.55, .9)); p.ang = rnd(0, 6); p.rad = IR * rnd(.75, .9); p.prev = null; });
    // control de consola (gamepad.js): la palanca o la cruceta mueven el pincel y A/B/X/Y o los gatillos (mantener) pintan.
    // Mientras dure el minijuego gamepad.js deja en paz a estos jugadores (G._gpOwn); al salir, el control vuelve solo.
    const prs = (b) => !!b && (b.pressed || b.value > .5);
    G._gpOwn = (i) => grid.isConnected && !!P[i] && !P[i].cpu;
    const padStep = (dt) => { if (!navigator.getGamepads || !G.GP) return; [...navigator.getGamepads()].filter(Boolean).forEach((gp, k) => { const i = G.GP.playerOf(k), p = i != null ? P[i] : null; if (!p || p.cpu || p.dedo != null) return;
      const A = gp.axes, B = gp.buttons; let ax = A[0] || 0, ay = A[1] || 0; if (prs(B[14])) ax = -1; if (prs(B[15])) ax = 1; if (prs(B[12])) ay = -1; if (prs(B[13])) ay = 1;
      const m = Math.hypot(ax, ay); if (m < .15) { ax = 0; ay = 0; } else if (m > 1) { ax /= m; ay /= m; }
      if (!p.gp) { p.gp = true; p.ocultarPista?.(); if (!p.dirty && !p.toco) p.pen = [C0, C0]; } // con control el pincel empieza en el centro del ojo
      const paint = live && [0, 1, 2, 3, 4, 5, 6, 7].some(j => prs(B[j])), q0 = p.pen;
      // Ajuste de trazo en la banda del iris. Acompaña el contorno sin corregir la posición.
      const borde = Math.abs(Math.hypot(q0[0] - C0, q0[1] - C0) - (IR + 6 - BW / 2)) < IR * .15;
      const sp = IR * (paint ? (borde ? 1.18 : 1.8) : 2.6) * Math.min(1, Math.hypot(ax, ay) * 1.15);
      const q = [Math.max(C0 - IR * 1.6, Math.min(C0 + IR * 1.6, q0[0] + ax * sp * dt)), Math.max(C0 - IR * 1.6, Math.min(C0 + IR * 1.6, q0[1] + ay * sp * dt))];
      if (paint) { if (!p.gpDown) C.tone(rnd(500, 700), 0, .05, 'sine', .03); stroke(p, ...(p.gpDown ? q0 : q), ...q); if ((ax || ay) && Math.random() < .1) C.tone(rnd(1800, 2400), 0, .03, 'sine', .01); }
      else p.pen = q;
      if (paint !== !!p.gpDown) p.down = paint; p.gpDown = paint; }); };
    P.forEach(p => brushTo(p, 1)); const lines = grid; G._fzOjos = P; // para pruebas
    let pre = true; (async () => { let t0 = performance.now(); while (pre) { await sleep(33); const t1 = performance.now(), dt = Math.min(.1, (t1 - t0) / 1000); t0 = t1; padStep(dt); P.forEach(p => { if (p.gp) brushTo(p, dt); }); } })(); // el pincel ya se mueve durante la cuenta
    try { await C.countdown(); } finally { pre = false; }
    const round = async duration => {
      ajustar();
      P.forEach(p=>{ p.tinta=0; p.mostrado=-1; p.cubierto=new Uint8Array(celdas.length); });
      live = P.live = true; const ck = F.clock(duration);
      await F.runLoop(st, (t, dt) => { ck.set(t);
        padStep(dt);
        P.forEach(p => { if (p.cpu && t > .4) { p.down = true; p.ang += dt * 9; p.rad = Math.max(IR * .1, p.rad - dt * IR * .13 * (1.4 - p.skill)); const wob = (1 - p.skill) * IR * .45 * Math.sin(t * 7 + p.skill * 9); const r = p.rad + wob, q = [C0 + Math.cos(p.ang) * r, C0 + Math.sin(p.ang) * r]; if (p.prev) stroke(p, ...p.prev, ...q); p.prev = q; }
          if (!p.cpu) borde(p);
          else if (p.prev) {
            const radio=Math.hypot(p.prev[0]-C0,p.prev[1]-C0);
            st.grada?.fase(p.plaza,radio+BW/2>IR+6?'susto':radio<IR*.28?'alegria':'atento');
          }
          if (p.dirty && (!p.cpu || (p.turnoTinta = !p.turnoTinta))) { p.dirty = false; // subir la tinta de las compus un cuadro sí y otro no
            p.d.userData.eye[1].paint(p.ink); } brushTo(p, dt); });
        H.lamps.forEach((l, k) => l.rotation.z = Math.sin(t * 1.3 + k) * .03); return t >= duration; });
      live = P.live = false; P.forEach(p => { if (p.dirty) { p.dirty = false; p.d.userData.eye[1].paint(p.ink); } p.soltar?.(); p.ocultarPista?.(); p.down = false; p.pen = [C0 + IR * 1.6, C0 + IR * 1.3]; }); ck.rm();
      P.forEach(p => { p.el.style.boxShadow = p.sc.style.backgroundImage = p.sc.style.fontSize = p.sc.textContent = ''; p.aviso = ''; });
      return P.map(score);
    };
    let scores = await round(D);
    if (scores.every(r => !r.fill) && P.some(p => !p.cpu)) {
      // El ejemplo se borra antes del único reintento y nunca puntúa.
      const clear = p => { p.ig.clearRect(0, 0, INK, INK); p.d.userData.eye[1].paint(p.ink); };
      P.forEach(clear);
      await st.tween(1000, k => P.forEach(p => {
        stroke(p, C0 - IR * .48, C0, C0 + IR * (k - .5) * .96, C0);
        p.d.userData.eye[1].paint(p.ink); brushTo(p, 1);
      }));
      await C.banner('Pinta dentro del ojo<small>Arrastra desde un lado o mueve la palanca con un botón pulsado</small>', 1500);
      P.forEach(p => { clear(p); p.pen = [C0, C0]; p.gpDown = false; p.prev = null; });
      scores = await round(Math.min(7, D));
    }
    G._gpOwn = null;
    await C.banner('¡Pinceles abajo!', 1000);
    // puntos en la vista de cada quien: la cámara se aleja un poco para ver toda la cara
    P.forEach(p => { p.br.visible = false; st.tween(900, (k) => { p.pull = k; }); }); await sleep(700);
    const note = (p, txt) => { let e = p.el.querySelector('.nt'); if (!e) { e = document.createElement('span'); e.className = 'nt'; e.style.cssText = `position:absolute;left:0;right:0;bottom:12px;text-align:center;font:900 clamp(12px,2vmin,19px) system-ui;color:#fff;text-shadow:0 2px 5px #000c`; p.el.appendChild(e); } e.textContent = txt; };
    for (let i = 0; i < n; i++) { const p = P[i], r = scores[i]; p.pts = r.s;
      st.grada?.dar(i,!r.fill?'pena':r.s>=80?'triunfo':r.s>=50?'alegria':'susto');
      p.sc.textContent = `${r.s} pts`; note(p, !r.fill ? 'Sin tinta en el ojo' : `Relleno ${Math.round(r.fill * 100)}%${r.spill > .01 ? ` · se salió ${Math.round(r.spill * 100)}%` : ' · ¡limpio!'}`); if (!r.fill) continue; C.sfx.coin(1);
      // Pinceladas alrededor de la pupila al presentar un trazo limpio.
      if (r.spill<=.01 && r.s>=50) G.FZ_HUELLA?.(st,i,p.d.localToWorld(p.d.userData.eyeAt(1)),'M-13 13L-9-6Q-6-15 4-13L15-10L9-8L8 3L4 3L2 7L-9 10Z','#f54e55',5,ER*3,.02,-.23);
      st.tween(420, (k) => { p.d.rotation.z = Math.sin(k * Math.PI * 3) * .1 * (1 - k); }); st.burst(p.d.localToWorld(p.d.userData.eyeAt(1)), ['#ffffff', '#ffd45a'], 12, { spd: 1.5, size: .25 }); await sleep(420); }
    const order = F.rankBy(n, i => P[i].pts + (scores[i].fill ? .5 : 0)), win = order.filter(i => scores[i].fill && P[i].pts === P[order[0]].pts);
    // ¡deseo cumplido!: al ganador se le pinta el segundo ojo
    if (win.length) {
      for (const i of win) { const p = P[i], e0 = p.d.userData.eye[0], cv = document.createElement('canvas'); cv.width = cv.height = INK; const g = cv.getContext('2d'); g.fillStyle = '#0c0c0e';
        p.el.style.boxShadow = 'inset 0 0 0 7px #ffd23a, inset 0 0 40px #ffd23a88'; p.sc.textContent = `Mejor · ${p.pts} pts`;
        st.tween(900, (k) => { g.clearRect(0, 0, INK, INK); g.beginPath(); g.moveTo(C0, C0); g.arc(C0, C0, IR * .82, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); g.closePath(); g.fill(); e0.paint(cv); }); }
      C.tone(523, 0, .3, 'triangle', .08); C.tone(659, .12, .3, 'triangle', .08); C.tone(784, .24, .5, 'triangle', .08); await sleep(950);
      win.forEach(i => { const p = P[i]; note(p, '¡Deseo cumplido!'); st.burst(p.d.localToWorld(p.d.userData.face.clone()).add(new TH.Vector3(0, .2, .5)), ['#ffd45a', '#fff', '#ff6a5a'], 34, { spd: 3 }); });
      C.sfx.fan(); await sleep(1900);
    } else await sleep(1200);
    // en horizontal, una toma de todos los darumas del salón
    st.render2 = null; st.vpFor = null; lines.remove();
    if (st.portrait) { G.FZ_FIT(st, new TH.Vector3(0, 3.1, -1.2), 6, .5, (n - 1) / 2 * SP + 2, 1.5); st.camP.copy(st.camT); }
    else { G.FZ_FIT(st, new TH.Vector3(0, 1.7, -.6), 7.5, 1.6, (n - 1) / 2 * SP + 2.2, 1.5); st.camP.copy(st.camT);
      const tg = F.tags(st, P.map(p => p.d), 'sm'); P.forEach((p, i) => { p.d.userData.tagY = 2.9; tg.set(i, `${win.includes(i) ? 'Mejor · ' : ''}${p.pts} pts`); act(p.mon, win.includes(i) ? 'cheer' : 'idle', 2); }); tg.place(); await sleep(2000); tg.rm(); }
    return order;
  } };
})();
