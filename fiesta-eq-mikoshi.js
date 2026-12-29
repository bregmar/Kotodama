// Kotodama: «¡Wasshoi! Carrera de Mikoshi» — minijuego 2 contra 2 de la Fiesta (pedido de Mario, 2026-12-20). Diseño original.
// Cada pareja carga su mikoshi (santuario portátil de laca negra y oro con su fénix) por la calle del festival hasta el gran
// torii. Se avanza tocando POR TURNOS: primero uno, luego el compañero («¡Wa-sshoi!»). Si el mismo toca dos veces seguidas,
// el mikoshi se tambalea y pierde impulso. Gana la pareja que cruce primero el torii (o la que vaya más lejos al acabar el tiempo).
(function () {
const G = K.games = K.games || {}, TEAM = G.FZ_TEAM = G.FZ_TEAM || {};
const X = () => G.FZK, Z = () => G.FZM, EQ = () => G.FZ_EQ, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const V3 = (x = 0, y = 0, z = 0) => new (T().Vector3)(x, y, z);
const TAU = Math.PI * 2, JF = '"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif';
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new (T().CanvasTexture)(c); t.colorSpace = 'srgb'; t.anisotropy = 4; return t; };

// Encuadre común a los cinco patios de equipos. Proyectar las esquinas
// de cada zona activa, incluidas las elevadas (pelota, torre y gigante).
// Solo se recalcula al cambiar de formato y durante la partida, para
// no competir con la cámara de presentación o la del desenlace.
G.FZ_EQ_CAMPO = (st, y, z, inclinacion, zonas) => {
  let anterior, lente;
  const ajustar = () => {
    const a = st.cam.aspect || 1.4, f = st.cam.fov || 45;
    if (a === anterior && lente === f) return;
    anterior = a; lente = f;
    const k = inclinacion + (a < .9 ? .14 : 0);
    const c = Math.cos(k), s = Math.sin(k), v = Math.tan(f * Math.PI / 360);
    const margen = a < .9 ? .71 : a > 1.85 ? .49 : .60;
    let d = 0;
    for (const [ancho, alto, fondo, frente] of zonas) {
      for (const dz of [fondo - z, frente - z]) for (const dy of [-y, alto - y]) {
        const h = dy * c - dz * s;
        const vertical = h > 0 ? h / .76 : -h / margen;
        d = Math.max(d, dy * s + dz * c + Math.max(ancho / (a * .94), vertical) / v);
      }
    }
    st.camAt.set(0, y, z);
    st.camT.set(0, y + d * s, z + d * c);
    st.camP.copy(st.camT);
    st._la?.copy(st.camAt);
  };
  ajustar();
  return ajustar;
};

// El distintivo pertenece al personaje, incluso si juega con mando.
// La silueta blanca y la punta indican a quién controlar sin leer el color.
G.FZ_EQ_INSIGNIA = (mon, i, color, altura = 1.75) => {
  const TH = T(), map = cv(96, 112, c => {
    c.lineJoin = 'round';
    c.beginPath(); c.arc(48,43,36,Math.PI*.73,Math.PI*2.27);
    c.lineTo(48,104); c.closePath();
    c.strokeStyle = '#28182f'; c.lineWidth = 11; c.stroke();
    c.fillStyle = color; c.fill();
    c.strokeStyle = '#fffad9'; c.lineWidth = 6; c.stroke();
    c.textAlign = 'center'; c.font = '900 54px sans-serif';
    c.strokeStyle = '#28182f'; c.lineWidth = 8;
    c.strokeText(i+1,48,62); c.fillStyle = '#fff'; c.fillText(i+1,48,62);
  });
  const m = new TH.Sprite(new TH.SpriteMaterial({map, depthWrite:false, depthTest:false, toneMapped:false}));
  m.renderOrder = 12; m.scale.set(.60,.7,1); m.position.y = altura; mon.add(m);
  return m;
};

// ---------- el mikoshi: base de laca, cuerpo con puertas doradas, techo curvo, fénix (hōō), borlas y varas ----------
const mikoshi = (teamCol, kj) => { const TH = T(), E = EQ(), g = new TH.Group(), gold = E.gold(), lq = E.lacq(), red = E.lacq(0x9a1a18), mesh = E.mesh;
  const cloth = E.M(teamCol, { roughness: .75 }), rope = E.M(0xf4efe2, { roughness: .85 }), wood = E.M(0x6a4528, { roughness: .7 });
  // varas (2 a lo largo, 2 cortas) en madera clara con puntas doradas
  [-.62, .62].forEach(z => { const p = mesh(new TH.CylinderGeometry(.075, .075, 5.4, 10), E.M(0xd6b68a, { roughness: .55 }), 0, 1.36, z); p.rotation.z = Math.PI / 2; g.add(p); [-2.72, 2.72].forEach(x => { const c = mesh(new TH.CylinderGeometry(.09, .09, .16, 10), gold, x, 1.36, z); c.rotation.z = Math.PI / 2; g.add(c); }); });
  [-1.25, 1.25].forEach(x => { const p = mesh(new TH.CylinderGeometry(.06, .06, 1.5, 8), E.M(0xd6b68a, { roughness: .55 }), x, 1.36, 0); p.rotation.x = Math.PI / 2; g.add(p); });
  // base (dai) escalonada con cuerda blanca y faldón del color del equipo
  g.add(mesh(new TH.BoxGeometry(1.7, .14, 1.7), lq, 0, 1.52, 0)); g.add(mesh(new TH.BoxGeometry(1.86, .05, 1.86), gold, 0, 1.6, 0)); g.add(mesh(new TH.BoxGeometry(1.5, .16, 1.5), lq, 0, 1.7, 0));
  const skirt = mesh(new TH.BoxGeometry(1.74, .26, 1.74), cloth, 0, 1.36, 0); g.add(skirt);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; const fr = mesh(new TH.BoxGeometry(1.74, .05, .02), gold, Math.sin(a) * .88, 1.24, Math.cos(a) * .88); fr.rotation.y = a; g.add(fr); }
  // barandal dorado con postes
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, r = mesh(new TH.BoxGeometry(1.46, .04, .04), gold, Math.sin(a) * .72, 1.98, Math.cos(a) * .72); r.rotation.y = a; g.add(r); }
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => { g.add(mesh(new TH.CylinderGeometry(.03, .03, .22, 6), gold, x * .72, 1.88, z * .72)); g.add(mesh(new TH.SphereGeometry(.05, 10, 8), gold, x * .72, 2.0, z * .72)); });
  // cuerpo: santuario con columnas doradas y puertas con marco
  g.add(mesh(new TH.BoxGeometry(1.0, .9, 1.0), lq, 0, 2.25, 0));
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => g.add(mesh(new TH.CylinderGeometry(.06, .06, .96, 10), gold, x * .5, 2.25, z * .5)));
  const door = cv(256, 256, (c, W, H) => { c.fillStyle = '#9a1a18'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e8b840'; c.lineWidth = 14; c.strokeRect(10, 10, W - 20, H - 20); c.lineWidth = 6; c.beginPath(); c.moveTo(W / 2, 14); c.lineTo(W / 2, H - 14); c.stroke();
    c.fillStyle = '#e8b840'; [[W * .32, H * .5], [W * .68, H * .5]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 18, 0, TAU); c.fill(); }); for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(W * .25 + (k % 3) * W * .25, k < 3 ? 40 : H - 40, 8, 0, TAU); c.fill(); } });
  const dm = E.M(0xffffff, { map: door, roughness: .35, metalness: .2, envMap: E.env(), envMapIntensity: .6 });
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, d = mesh(new TH.PlaneGeometry(.78, .74), dm, Math.sin(a) * .505, 2.25, Math.cos(a) * .505, false); d.rotation.y = a; g.add(d); }
  // cuerda sagrada (shimenawa) con papeles shide
  const sh = mesh(new TH.TorusGeometry(.6, .045, 6, 28), rope, 0, 2.62, 0); sh.rotation.x = Math.PI / 2; sh.scale.set(1, 1, 1); g.add(sh);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, p = mesh(new TH.PlaneGeometry(.09, .26), E.M(0xffffff, { side: TH.DoubleSide, roughness: .9 }), Math.sin(a) * .6, 2.48, Math.cos(a) * .6, false); p.rotation.y = a; g.add(p); }
  // techo: dos capas de pirámide de laca con canto dorado y puntas curvas (warabite)
  const roof = mesh(new TH.ConeGeometry(1.2, .56, 4, 1), lq, 0, 2.98, 0); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 1); g.add(roof);
  const roofT = mesh(new TH.ConeGeometry(1.24, .1, 4, 1, true), gold, 0, 2.72, 0); roofT.rotation.y = Math.PI / 4; g.add(roofT);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, x = Math.sin(a) * .9, z = Math.cos(a) * .9; const w = mesh(new TH.TorusGeometry(.12, .035, 6, 12, Math.PI * 1.3), gold, x, 2.78, z); w.rotation.set(0, a + Math.PI / 2, 0); g.add(w);
    // borla roja con campanita dorada colgando de cada esquina
    const c = mesh(new TH.CylinderGeometry(.018, .018, .55, 5), red, x * 1.03, 2.46, z * 1.03); g.add(c); const t = mesh(new TH.ConeGeometry(.08, .22, 8), red, x * 1.03, 2.12, z * 1.03); g.add(t); g.add(mesh(new TH.SphereGeometry(.06, 10, 8), gold, x * 1.03, 2.0, z * 1.03)); }
  // add() devuelve el grupo. Girar solo el remate, no las varas de los cargadores.
  const remate = mesh(new TH.ConeGeometry(.5, .32, 4, 1), lq, 0, 3.36, 0);
  remate.rotation.y = Math.PI / 4; g.add(remate);
  g.add(mesh(new TH.CylinderGeometry(.16, .2, .14, 12), gold, 0, 3.56, 0));
  // fénix dorado (hōō) con alas abiertas y cola larga
  const ph = new TH.Group(); ph.position.set(0, 3.66, 0); g.add(ph);
  const body = mesh(new TH.SphereGeometry(.13, 14, 10), gold, 0, .14, 0); body.scale.set(1.5, 1, 1); ph.add(body); ph.add(mesh(new TH.SphereGeometry(.08, 12, 8), gold, .2, .26, 0)); const bk = mesh(new TH.ConeGeometry(.03, .1, 6), gold, .3, .25, 0); bk.rotation.z = -Math.PI / 2; ph.add(bk);
  ph.add(mesh(new TH.ConeGeometry(.025, .12, 5), red, .2, .36, 0));
  [-1, 1].forEach(s => { for (let k = 0; k < 3; k++) { const w = mesh(new TH.BoxGeometry(.34 - k * .06, .02, .1), gold, -.02 - k * .04, .26 + k * .08, s * (.16 + k * .03)); w.rotation.set(s * (.7 + k * .15), 0, .25 + k * .12); ph.add(w); } });
  for (let k = 0; k < 3; k++) { const tl = mesh(new TH.ConeGeometry(.04, .5, 6), gold, -.36, .26 + k * .04, (k - 1) * .07); tl.rotation.z = Math.PI / 2 + .5 - k * .12; ph.add(tl); }
  // banderín del equipo con su kanji colgado al frente
  const ban = cv(128, 256, (c, W, H) => { c.fillStyle = '#' + teamCol.toString(16).padStart(6, '0'); c.fillRect(0, 0, W, H); c.strokeStyle = '#f2d27a'; c.lineWidth = 8; c.strokeRect(6, 6, W - 12, H - 12); c.fillStyle = '#fff'; c.font = `900 96px ${JF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(kj, W / 2, H * .45); c.font = `900 40px ${JF}`; c.fillText('祭', W / 2, H * .82); });
  [-1, 1].forEach(s => { const b = mesh(new TH.PlaneGeometry(.34, .68), E.M(0xffffff, { map: ban, side: TH.DoubleSide, roughness: .8 }), 0, 1.39, s * .93, false); b.rotation.y = s > 0 ? 0 : Math.PI; g.add(b); });
  // Patines a la misma altura que el extremo de los banderines.
  const pies=G.FZ_MERGE?.();
  if(pies){
    for(const z of [-.58,.58]) {
      pies.add('box',0,1.15,z,1.42,.18,.19,0x391e2b);
      pies.add('box',0,1.07,z,1.5,.06,.22,0xdd993d);
    }
    g.add(pies.mesh({roughness:.58}));
  }
  g.userData.ph = ph; return g; };

// Dos planos a distinta distancia dan paralaje cuando la pareja avanza.
// Fachadas de machiya, celosías de madera, noren y ventanas al atardecer.
// Los patrones no consumen el generador aleatorio de la carrera.
const barrio = (sc, L, tall) => {
  const TH = T();
  for (const lejos of [true, false]) {
    const map = cv(1024, 256, (c, w, h) => {
      const rect = (col, x, y, a, b) => { c.fillStyle = col; c.fillRect(x, y, a, b); };
      if (lejos) {
        const cielo = c.createLinearGradient(0, 0, 0, h);
        cielo.addColorStop(0, '#d88ab2'); cielo.addColorStop(.48, '#ffb474'); cielo.addColorStop(1, '#ffde96');
        rect(cielo, 0, 0, w, h);
        for (let j = 0; j < 3; j++) {
          const col = ['#c18392', '#995e78', '#684d6e'][j];
          c.fillStyle = col; c.beginPath(); c.moveTo(0, h);
          for (let x = 0; x <= w; x += 4) {
            const a = TAU * x / w;
            c.lineTo(x, 70 + 37 * j + 28 * Math.sin(2 * a + j) + 8 * Math.sin(7 * a - j));
          }
          c.lineTo(w, h); c.fill();
        }
        for (let k = 0; k < 22; k++) {
          const x = k * 47, y = 161 + 19 * Math.sin(4.1 * k);
          rect('#564362', x, y, 47, h);
          for (let j = 0; j < 4; j++) rect(j === k % 4 ? '#ffd296' : '#a16a72', x + j * 11, y + 6, 7, 8);
        }
        return;
      }
      for (let j = 0; j < 4; j++) {
        const x = j * 256, y = [42, 12, 60, 26][j];
        const madera = '#613847';
        rect('#533349', x, y + 23, 256, h);
        rect(['#f1b985', '#d58d71', '#e99e75', '#ffd8ac'][j], x + 6, y + 30, 244, 91);
        rect('#514264', x, y, 256, 32);
        for (let k = 0; k < 22; k++) rect('#766084', x + 12 * k, y, 3, 32);
        rect('#382940', x, y + 30, 256, 6); rect('#f1b693', x, y + 36, 256, 3);
        for (let k = 0; k < 4; k++) {
          const a = x + 18 + k * 56;
          rect(madera, a, y + 48, 51, 60);
          rect(k === j ? '#a25446' : '#ffcb75', a + 4, y + 52, 43, 52);
          for (let r = 1; r <= 3; r++) rect(madera, a + r * 11, y + 52, 2, 53);
          rect(madera, a, y + 74, 50, 4);
        }
        rect('#33243c', x, y + 115, 256, 16);
        for (let k = 0; k < 28; k++) rect('#93514b', x + 9 * k, y + 131, 5, 124);
        for (let k = 0; k < 7; k++) rect(['#a83144', '#34617c', '#c74e3a', '#43665b'][j], x + 3 + k * 36, y + 131, 33, 27);
        rect('#483546', x, 237, 256, 19);
      }
    });
    const ancho = L + 72, alto = lejos ? 19 : 7;
    map.wrapS = TH.RepeatWrapping || 1000; map.repeat.x = ancho / (alto * 4);
    const m = new TH.MeshBasicMaterial({ map, alphaTest: .45 });
    const telon = new TH.Mesh(new TH.PlaneGeometry(ancho, alto), m);
    telon.position.set(L / 2, alto / 2 - .04, lejos ? -38 : -16.8); sc.add(telon);
    if (tall) {
      const otraOrilla = new TH.Mesh(telon.geometry, m);
      otraOrilla.rotation.y = Math.PI;
      otraOrilla.position.set(L / 2, alto / 2 - .04, lejos ? 32 : 10.8);
      sc.add(otraOrilla);
    }
  }
};

// La línea de llegada y el hueco entre los pilares se deducen de las mismas
// calles. También hay que despejar la vista desde la grada, perpendicular
// al recorrido. El pilar más próximo se retira como una pared de diorama.
const metaFestival = (sc, L, calles, arces) => {
  const TH = T(), E = EQ(), centro = (calles[0]+calles[1])/2;
  const radio = Math.abs(calles[0]-centro)+3;
  const rojo = 0xf44b2c, laca = 0x33273c, oro = 0xffce63;
  const poste = lado => {
    const b = G.FZ_MERGE?.();
    let o;
    if (b) {
      b.add('cyl',0,3.22,0,.60,6.44,.60,rojo);
      b.add('cyl',0,.13,0,.94,.25,.94,0x58465a);
      b.add('cyl',0,.45,0,.72,.4,.72,laca);
      for (const y of [.27,.66,5.07,5.49,6.25])
        b.add('cyl',0,y,0,.73,.074,.73,oro);
      b.add('box',0,6.34,0,.88,.16,.88,laca);
      // Los faroles pertenecen al poste correspondiente. Si la cámara
      // se coloca de lado, ni el farol cercano ni su borla tapan la calle.
      const z=-lado*1.05;
      b.add('cyl',0,4.55,z,.05,1.38,.05,laca);
      b.add('sph',0,4.21,z,.68,.86,.68,arces?0xff7b2c:0xffce60);
      for (const y of [3.82,4.6]) b.add('cyl',0,y,z,.45,.11,.45,laca);
      b.add('cyl',0,3.63,z,.09,.29,.09,rojo);
      o=b.mesh({roughness:.53});
    } else {
      o = E.mesh(new TH.CylinderGeometry(.30,.39,6.44,12),E.M(rojo));
      o.position.y=3.22;
    }
    o.name='pilar-mikoshi';
    o.position.x=L;
    o.position.z=centro+lado*radio;
    sc.add(o);
    return o;
  };
  const cerca=poste(1);
  poste(-1);
  cerca.material.transparent=true;
  const b = G.FZ_MERGE?.();
  if (b) {
    b.add('box',0,5.28,0,.28,.32,2*radio+1.36,rojo);
    b.add('box',0,5.83,0,.3,.89,.93,oro);
    b.add('box',0,5.83,0,.36,.79,.84,laca);
    b.add('cyl',0,5.82,0,.52,.41,.52,oro,0,0,Math.PI/2);
    // Kasagi, remates curvos, cuerda de paja y cintas de papel.
    const a=radio+1.59, paso=a/8;
    for(let i=-8;i<8;i++){
      const z=(i+.5)*paso, y=6.53+.45*(z/a)**4;
      const r=-Math.atan(1.8*z**3/a**4);
      b.add('box',0,y,z,.82,.25,paso+.04,laca,0,r);
      b.add('box',0,y-.16,z,.62,.075,paso+.04,oro,0,r);
      b.add('box',0,y-.28,z,.51,.18,paso+.04,rojo,0,r);
      const u=(i+.5)/8;
      b.add('cyl',0,4.48+.56*u*u,u*radio,.086,radio/8+.036,.086,0xefbd70,0,Math.PI/2-1.12*u/radio);
    }
    for(let j=-3;j<=3;j++){
      const z=1.24*j, y=4.47+.56*(z/radio)**2;
      for(let k=0;k<3;k++)
        b.add('box',0,y-.09-k*.125,z+(k%2)*.08,.034,.20,.13,0xfff3c9,0,k%2?.59:-.59);
    }
    const dintel=b.mesh({roughness:.67});
    dintel.position.set(L,0,centro);
    dintel.name='dintel-mikoshi';
    sc.add(dintel);
  } else sc.add(E.mesh(new TH.BoxGeometry(.82,.31,radio*2+3),E.M(laca),L,6.43,centro));
  const damero=cv(64,512,c=>{
    c.fillStyle='#ffcb57';c.fillRect(0,0,64,512);
    for(let j=0;j<24;j++)for(let k=0;k<2;k++){
      c.fillStyle=(j+k)%2?'#522337':'#fff4d8';
      c.fillRect(10+22*k,j*512/24,22,22);
    }
    for(const x of [4,57]){c.fillStyle='#a03432';c.fillRect(x,0,3,512);}
  });
  const linea=E.mesh(new TH.PlaneGeometry(1.31,2*radio-.68),new TH.MeshBasicMaterial({map:damero}),L,.022,centro,false);
  linea.rotation.x=-Math.PI/2;
  sc.add(linea);
  return (x,vertical)=>{
    const u=vertical?0:Math.max(0,Math.min(1,(x-L+16)/9));
    cerca.material.opacity=1-u*u*(3-2*u);
    cerca.visible=u<1;
  };
};

// ---------- la calle del festival ----------
const street = (st, sc, L) => { const TH = T(), E = EQ(), FX2 = G.FZ_FX2, mesh = E.mesh;
  const pave = cv(512, 512, (c, W, H) => { c.fillStyle = '#7d7368'; c.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 64) for (let x = -(y / 64 % 2) * 48; x < W; x += 96) { const s = rnd(-10, 10); c.fillStyle = `hsl(28,${rnd(6, 12)}%,${50 + s}%)`; c.fillRect(x + 3, y + 3, 90, 58); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x + 6, y + 6, 84, 6); } });
  pave.wrapS = pave.wrapT = TH.RepeatWrapping; pave.repeat.set((L + 60) / 4, 14 / 4);
  const road = mesh(new TH.PlaneGeometry(L + 60, 14), E.M(0xffffff, { map: pave, roughness: .92 }), L / 2, .01, -2.5, false); road.rotation.x = -Math.PI / 2; sc.add(road);
  // cordón de piedra a los lados
  [4.6, -9.6].forEach(z => sc.add(mesh(new TH.BoxGeometry(L + 60, .16, .4), E.M(0x9a948a, { roughness: .9 }), L / 2, .08, z)));
  // puestos del festival y farolitos a lo largo (atrás de la calle)
  if (FX2) { const cols = [0xe0392b, 0x2b8ad6, 0xf0a020, 0x3aa65a, 0xd94f9a, 0x8a5ad6]; for (let x = -12, k = 0; x < L + 26; x += 7.5, k++) { const s = FX2.stall(cols[k % cols.length]); s.scale.setScalar(1.55); s.position.set(x + rnd(-.6, .6), 0, -12.2); sc.add(s); }
    for (let x = -8, k = 0; x < L + 24; x += 9, k++) { const p = mesh(new TH.CylinderGeometry(.07, .09, 4.2, 8), E.M(0x4a3020, { roughness: .8 }), x, 2.1, -9.9); sc.add(p); const l = FX2.chochin(.34); l.position.set(x + .4, 3.6, -9.9); sc.add(l); const sw = rnd(0, 6); st.upd.push(t => { l.rotation.z = Math.sin(t * 1.8 + sw) * .08; }); } }
  if (FX2 && FX2.hall) { const h = FX2.hall({ w: 9, d: 6, post: 0xc8231c, roof: 0x34343c }); h.position.set(L + 16, 0, -3); h.rotation.y = -Math.PI / 2; h.scale.setScalar(1.3); sc.add(h); }
  // marcas de distancia (piedras con número) cada 20 m
  for (let x = 20; x < L; x += 20) { const s = mesh(new TH.BoxGeometry(.35, .7, .35), E.M(0x8f8a80, { roughness: .95 }), x, .35, 4.2); sc.add(s); }
};

// En el frenado los dos carros pueden llegar al límite de la barra. La
// marca decisiva es el cruce interpolado, o la distancia si expiró el tiempo.
const marcaFinal = (tm, win) => {
  const marca = tm[win < 0 ? 0 : win];
  const cifra = (v, n) => v.toFixed(n).replace('.', ',');
  if (!marca.done) return 'Distancia · ' + cifra(marca.x, 2) + ' m';
  const tiempo = cifra(marca.tFin / 1000, 3) + ' s';
  if (win < 0 || !tm[1 - win].done) return 'Meta · ' + tiempo;
  return tiempo + ' · Por ' + (tm[1 - win].tFin - marca.tFin) + ' ms';
};
TEAM.mikoshi = { n: '¡Wasshoi! Carrera de Mikoshi', e: '祭', sz: ['2v2'], noFace: true, noFit: true, noDress: true,
  d: 'Cada pareja carga su mikoshi por la calle del festival. Toquen POR TURNOS, uno y luego el otro: ¡Wa-sshoi! Si tocas dos veces seguidas, el mikoshi se tambalea. Gana la pareja que cruce primero el gran torii.',
  how: (k, pl, S0) => 'Toca cuando brille tu botón · alterna con tu compañero',
  run: async (S0) => { const C = X(), F = Z(), E = EQ(), TH = T(), st = S0.st, sc = st.newScene('#ffb36b', '#ffd9b0', '#fff2e0'); st.setScene(sc);
    const kt = E.kit(S0), L = 140, D = 42, LZ = [0, -6], n = S0.pl.length;
    const asp = (st.cam && st.cam.aspect) || 1.4, tall = asp < .9;
    // cámara inicial (antes del paisaje, que la usa para saber dónde es «atrás»)
    st.camAt.set(4, 1.5, -2.5); st.camT.set(4, 9, 16); st.camP.copy(st.camT);
    const arces = st.edicion==='e:mikoshi';
    street(st, sc, L);
    const umbral=metaFestival(sc,L,LZ,arces);
    barrio(sc, L, tall);
    const LJ = G.FZ_LUJO; if (LJ && LJ.on) LJ.world(st, sc, 'yuyake', { c: V3(L / 2, 0, -6), back: V3(0, 0, -1), follow: true, floorKind: 4, floorCol: '#7a7064', groundCol: 0x6f7a52, retex: false });
    // Cintas de la procesión. Cada tramo de 10 m termina en dos
    // franjas de oro. Un solo lienzo repetido por calle.
    LZ.forEach((z,t) => {
      const map = cv(512, 192, c => {
        c.fillStyle = kt.col(t); c.globalAlpha = .26; c.fillRect(0,0,512,192);
        c.globalAlpha = .9;
        for (const y of [4,188]) {
          c.fillStyle = kt.col(t); c.fillRect(0,y-4,512,8);
          c.fillStyle = '#ffdfa1'; c.fillRect(0,y-1,512,2);
        }
        c.strokeStyle = '#fff2be'; c.lineWidth = 5;
        for (const x of [106,128,362,384]) {
          c.beginPath(); c.moveTo(x,75); c.lineTo(x+15,96); c.lineTo(x,117); c.stroke();
        }
        c.fillStyle = '#ffda75'; c.fillRect(2,0,5,192); c.fillRect(11,0,2,192);
      });
      map.wrapS = TH.RepeatWrapping; map.repeat.x = L / 10 + 2;
      const cinta = new TH.Mesh(new TH.PlaneGeometry(L + 20,3.8), new TH.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
      cinta.position.set(L/2,.012,z); cinta.rotation.x = -Math.PI/2; sc.add(cinta);
    });
    // equipos: mikoshi + dos cargadores (adelante en la vara de este lado, atrás en la del otro lado)
    const MS = .74, TM = [0, 1].map(t => { const m = mikoshi(kt.hex(t), kt.kj(t)); m.scale.setScalar(MS); m.position.set(0, -.38, LZ[t]); sc.add(m);
      const ring = new TH.Mesh(new TH.RingGeometry(.42, .62, 40), new TH.MeshBasicMaterial({ color: kt.hex(t), transparent: true, opacity: .9, depthWrite: false })); ring.rotation.x = -Math.PI / 2; sc.add(ring);
      return { t, m, ring, x: 0, v: 0, yv: 0, y: 0, wob: 0, turn: 0, last: -1, steps: 0, done: false, tFin: 0, mem: S0.teams[t].slice(0, 2) }; });
    const P = []; for (const tm of TM) for (let j = 0; j < tm.mem.length; j++) { const i = tm.mem[j], mon = await C.makeMon(S0.pl[i].c, 1.22); mon.userData.noFace = true; sc.add(mon); const c = G.FZ_CPU(S0.pl[i]);
      if (!c) G.FZ_EQ_INSIGNIA(mon, i, kt.col(tm.t));
      P[i] = { i, mon, tm, slot: j, cpu: c, wait: 0, rate: c ? [4.4, 5.4, 6.4][c - 1] * rnd(.94, 1.06) : 0 }; }
    // Una sombra compartida conserva el contacto con el adoquín al bajar
    // el mikoshi, incluso cuando el ahorro ha desactivado las sombras del sol.
    const sombra=cv(64,64,c=>{
      const g=c.createRadialGradient(32,32,0,32,32,31);
      g.addColorStop(0,'#291328aa'); g.addColorStop(.52,'#29132877'); g.addColorStop(1,'#29132800');
      c.fillStyle=g; c.fillRect(0,0,64,64);
    });
    const plano=new TH.PlaneGeometry(1,1);
    const tinta=new TH.MeshBasicMaterial({map:sombra,transparent:true,depthWrite:false});
    const apoyo=(w,h)=>{
      const m=E.mesh(plano,tinta,0,0,0,false);
      m.rotation.x=-Math.PI/2; m.scale.set(w,h,1); sc.add(m);
      return m;
    };
    for (const tm of TM) tm.sombra=apoyo(2.55,1.86);
    for (const p of P) p.sombra=apoyo(1.14,.84);
    const place = (tm, salida=0) => tm.mem.forEach((i, j) => {
      // El hombro interior queda bajo la vara. Dejar sitio a la cabeza.
      const p = P[i], dir = j === 0 ? 1 : -1;
      p.mon.position.set(tm.x + dir * (1.48+.38*salida), 0, LZ[tm.t] + dir * (.73+.58*salida));
      p.mon.rotation.y = Math.PI / 2 - .14;
      tm.sombra.position.set(tm.x,.025,LZ[tm.t]);
      p.sombra.position.set(p.mon.position.x,.026,p.mon.position.z);
    });
    TM.forEach(tm=>place(tm));
    // marcador: barra de avance con los dos mikoshi y el torii al final
    const bar = document.createElement('div'); bar.className = 'fq-race'; bar.innerHTML = `<div class="fq-rtrack"><i class="fq-rgoal">Meta</i>${[0, 1].map(t => `<b class="fq-rm t${t}" style="--c:${kt.col(t)}">${kt.kj(t)}</b>`).join('')}</div>`; document.getElementById('fzov').appendChild(bar); const mk = bar.querySelectorAll('.fq-rm');
    // Un marcador por pareja conserva las dos caras, incluso al relevarse
    // muy rápido. El mismo orden se mantiene durante la animación de meta.
    // Mostrar en cada carril a quien le toca, incluso si juega con mando.
    const caras = TM.map(tm => tm.mem.map(i => {
      const cara = document.createElement('img'), pl = S0.pl[i];
      cara.src = pl.c.pj && C.pjCut ? C.pjCut(pl.c.pj) : C.img(pl.c);
      cara.alt = pl.name;
      st.grada?.colocar(i,null,cara);
      return cara;
    }));
    const medidores=TM.map(tm=>{
      const pulso=document.createElement('i');
      pulso.className=arces?'fq-cadena arces':'fq-cadena';
      pulso.innerHTML='<i></i>'.repeat(4);
      mk[tm.t].replaceChildren(...caras[tm.t],pulso);
      return pulso;
    });
    let reloj = 0;
    const pads = E.tapPads(S0.pl, (i) => tap(i), 'Espera');
    const setTurn = () => TM.forEach(tm => {
      const pasos=tm.racha||0, medidor=medidores[tm.t];
      if(medidor.dataset){
        medidor.dataset.pasos=pasos ? String(1+(pasos-1)%4) : '0';
        medidor.hidden=!st._fzGo;
      }
      tm.mem.forEach((i,j)=>{
        const activo=tm.turn===j && st._fzGo && !tm.done;
        caras[tm.t][j].classList?.toggle('turno',activo);
        const e=pads.el[i];
        if (!e) return;
        e.classList.toggle('fq-turn',activo);
        e.querySelector('b').textContent = tm.done ? 'Meta' : activo ? (pasos % 4 === 3 ? (arces?'¡Doble!':'¡Impulso!') : '¡Ahora!') : 'Espera';
      });
    });
    const tap = (i) => { const p = P[i]; if (!p || !st._fzGo) return; const tm = p.tm; if (tm.done) return;
      // Rebote del mismo dedo, nunca se bloquea al compañero.
      if (tm.ultimo === i && reloj - tm.toque < .13) return;
      tm.ultimo = i; tm.toque = reloj;
      if (tm.mem.length < 2 || tm.turn === p.slot) { // ¡bien! empuja y le toca al compañero
        tm.racha = (tm.racha || 0) + 1;
        const impulso = tm.racha % 4 === 0;
        tm.v = Math.min(7.2, tm.v + .78 + (tm.v < 2 ? .25 : 0) + (impulso ? (arces ? .64 : .32) : 0)); tm.jt = 0; tm.steps++; tm.turn = tm.mem.length < 2 ? 0 : 1 - tm.turn; p.mon.userData.hitK = .6;
        st.grada?.dar(i,impulso?'triunfo':'alegria');
        C.tone(tm.t ? 120 : 140, 0, .14, 'sine', .22, 60); if (K.noise) K.noise(0, .05, .05, 900); if (impulso && reloj >= (tm.voz || 0)) {
          tm.voz = reloj + 1;
          G.FZ_TRAZO?.(st,V3(tm.x-1.9,.15,LZ[tm.t]),'abanico',arces?0xff9d35:0xffda4d,1.5,true,Math.PI);
          st.burst(V3(tm.x-1.9,.25,LZ[tm.t]), ['#fff1af','#ffb029',kt.col(tm.t)], 8, {spd:1.6,size:.22,life:380});
          E.pop(st, tm.m.position.clone().add(V3(0, 4.3, 0)), arces?'¡Doble impulso!':'¡Wasshoi!', kt.col(tm.t));
        } }
      else { tm.racha = 0; st.grada?.dar(i,'pena'); tm.v *= .6; tm.wob = 1; C.tone(180, 0, .16, 'square', .04, 90); if (reloj >= (tm.voz || 0)) {
          tm.voz = reloj + 1;
          E.pop(st, p.mon.position.clone().add(V3(0, 2.2, 0)), '¡Por turnos!', '#ffffff');
        } act(p.mon, 'hurt', .5); }
      setTurn(); };
    window._mkD = { TM, P, tap };
    setTurn(); await C.countdown(); st._fzGo = true; setTurn(); const ck = F.clock(D); let winT = -1, endAt = 0; const camX = { v: 0 };
    const tgt = V3(), at = V3(); let formato;
    await F.runLoop(st, (t, dt) => { reloj = t; ck.set(t);
      TM.forEach(tm => {
        if (!tm.done) {
          // Interpolar el cruce antes de frenar. Resolver después de mover ambas calles.
          const prev = tm.x;
          tm.x += tm.v * Math.min(dt, Math.max(0, D - (t - dt)));
          if (tm.x >= L) {
            tm.done = true;
            tm.tFin = Math.round(1000 * (t - dt + (L - prev) / tm.v));
          }
          tm.v = Math.max(0, tm.v - (tm.v * .62 + .35) * dt); }
        else tm.v *= Math.exp(-3 * dt), tm.x += tm.v * dt;
        tm.jt = (tm.jt ?? 1) + dt; tm.y = tm.jt < .26 ? Math.sin(tm.jt / .26 * Math.PI) * .125 : 0; tm.wob = Math.max(0, tm.wob - dt * 1.6);
        tm.m.position.set(tm.x, tm.y - .38, LZ[tm.t]); tm.m.rotation.x = Math.sin(t * 22) * .09 * tm.wob; tm.m.rotation.z = Math.sin(t * 9 + tm.t) * .02 * Math.min(1, tm.v / 4) - tm.y * .08;
        if (tm.m.userData.ph) tm.m.userData.ph.rotation.y = Math.sin(t * 2 + tm.t) * .15;
        place(tm); const on = tm.mem[tm.turn]; if (on != null && P[on]) { tm.ring.visible = !!st._fzGo && !tm.done && tm.mem.length > 1; tm.ring.position.set(P[on].mon.position.x, .03, P[on].mon.position.z); // El cuarto turno encaja el aro en el siguiente empujón.
          const oro=tm.racha%4===3;
          tm.ring.material.color.setHex(oro?0xffd044:kt.hex(tm.t));
          tm.ring.scale.setScalar(1 + .31*Math.max(0,1-tm.jt/.23)**2);
           }
      });
      if (!endAt && TM.some(tm=>tm.x>L-6)) st.toma?.preparar?.(400);
      if (!endAt && TM.some(tm => tm.done)) {
        const [a,b] = TM.map(tm => tm.done ? tm.tFin : Infinity);
        winT = a === b ? -1 : a < b ? 0 : 1;
        endAt = t + 1;
        st.toma?.destacar?.('¡Wasshoi!',marcaFinal(TM,winT),winT<0 ? null : V3(L,1.35,LZ[winT]),6);
        // La entrada en meta cierra ambos turnos. El carro conserva su
        // inercia, pero nadie recibe una penalización tras el veredicto.
        st._fzGo = false;
        TM.forEach(tm => tm.ring.visible = false);
        C.sfx.fan();
        TM.forEach(tm => {
          if (tm.t !== winT && winT !== -1) return;
          st.confetti(V3(L, 5, LZ[tm.t]), winT === -1 ? 30 : 60);
          E.pop(st, V3(L, 4.4, LZ[tm.t]), winT === -1 ? '¡Empate!' : '¡Meta!', kt.col(tm.t), 'big');
        });
        setTurn();
      }
      // Un solo intento por pareja en el cuadro. El relevo no recibe el mismo dt dos veces.
      TM.forEach(tm => {
        const p = P[tm.mem[tm.turn]];
        if (!st._fzGo || !p || !p.cpu || tm.done) return;
        if (!p.period) p.period = rnd(.85, 1.2) / p.rate;
        p.wait += dt;
        if (p.wait < p.period) return;
        const rest = p.wait - p.period;
        p.period = 0; p.wait = 0;
        if (tm.mem.length > 1 && Math.random() < [.06,.03,.012][p.cpu - 1]) {
          tm.racha = 0; tm.v *= .6; tm.wob = 1; st.grada?.dar(p.i,'pena'); setTurn();
        } else tap(p.i);
        const next = P[tm.mem[tm.turn]];
        if (next && next.cpu) next.wait = rest;
      });
      // cámara: de lado en horizontal (se ven las dos calles); en vertical, desde atrás siguiendo la carrera
      const asp = st.cam.aspect || 1.4, vertical = asp < .9;
      const lo = Math.min(TM[0].x,TM[1].x), hi = Math.max(TM[0].x,TM[1].x), mid = (lo+hi)/2;
      umbral(hi,vertical);
      const objetivo = vertical ? lo : mid + 1.4;
      const giro = formato !== asp;
      formato = asp;
      camX.v += (objetivo-camX.v) * (giro ? 1 : 1-Math.exp(-dt*4));
      const tf = Math.tan((st.cam.fov || 45)*Math.PI/360);
      if (!vertical) {
        const d = Math.max(((hi-lo)/2 + 5.5)/(tf*asp)+3.6, 5.2/tf);
        at.set(camX.v, 1.2, -3.1);
        tgt.set(camX.v-d*.04,1.2+d*.42,-3.1+d*.9);
      } else {
        // A ambos lados quedan las dos varas de los corredores rezagados.
        const d = Math.max(10,6.15/(tf*asp)+2.8);
        at.set(camX.v+3+Math.min(6,(hi-lo)*.42),1,-3);
        tgt.set(camX.v-d*.81,1.5+d*.58,-3);
      }
      st.camAt.lerp(at, giro ? 1 : Math.min(1,dt*4));
      st.camT.copy(tgt); st.camP.lerp(tgt, giro ? 1 : Math.min(1,dt*3.2));
      if (giro) st._la?.copy(st.camAt);
      TM.forEach((tm, j) => { mk[j].style.left = 'calc(' + Math.min(1,tm.x/L)*100 + '% - ' + Math.min(1,tm.x/L)*18 + 'px)'; });
      return endAt ? t >= endAt : t >= D; });
    if (window._mkD?.TM === TM) delete window._mkD;
    st._fzGo = false; setTurn(); pads.off(); ck.rm();
    if (!endAt) {
      const [a,b] = TM.map(tm => Math.round(tm.x * 100));
      winT = a === b ? -1 : a > b ? 0 : 1;
    }
    kt.marca = marcaFinal(TM, winT);
    bar.remove();
    const inicio=TM.map(tm=>({y:tm.m.position.y,rx:tm.m.rotation.x,rz:tm.m.rotation.z}));
    let celebran=false;
    // Un paso hacia fuera despeja las varas antes del festejo. No mover
    // el centro de cada mikoshi, que ya ha determinado la marca oficial.
    const posar=seg=>{
      const u=Math.min(1,seg/.38),v=Math.max(0,Math.min(1,(seg-.16)/.45));
      const k=u*u*(3-2*u);
      TM.forEach(tm=>{
        place(tm,k);
        const origen=inicio[tm.t];
        tm.m.position.y=origen.y-(origen.y+.748)*v*v*(3-2*v);
        tm.m.rotation.x=origen.rx*(1-k);tm.m.rotation.z=origen.rz*(1-k);
        for(const i of tm.mem){
          const p=P[i],o=p.mon;
          const objetivo=Math.atan2(st.camP.x-o.position.x,st.camP.z-o.position.z);
          let giro=objetivo-o.rotation.y;
          giro=Math.atan2(Math.sin(giro),Math.cos(giro));
          o.rotation.y+=giro*v*v*(3-2*v);
        }
      });
      if(!celebran && seg>=.24){
        celebran=true;
        for(const p of P){
          const gana=p.tm.t===winT;
          act(p.mon,winT<0?'wave':gana?'cheer':'fall',gana?3:1.2);
        }
      }
    };
    TM.forEach(tm => {
      tm.ring.visible=false;
      const fin=tm.t===winT?'triunfo':winT<0?'atento':'pena';
      tm.mem.forEach(i=>st.grada?.dar(i,fin));
    });
    if (winT < 0) {
      await E.cierre(st, [], 1150,posar); return { win: -1 };
    }
    await E.cierre(st, TM[winT].mem.map(i => P[i].mon), 1150,posar); return { win: winT, sc: TM.map(tm => Math.round(Math.min(L, tm.x))) }; } };
})();
