// Kotodama: «Arrozal en Equipo» (taue) — minijuego 2 contra 2 de la Fiesta (pedido de Mario, 2026-12-20). Diseño original.
// En el arrozal inundado del pueblo, cada pareja planta arroz del color de su equipo: donde pisas, el agua se tiñe y brotan
// las plantitas. Si pisas lo del otro equipo, lo replantas tuyo. «Salpicar» planta todo alrededor (se recarga).
// Gana la pareja con más cuadros plantados al acabar los 35 segundos.
(function () {
const G = K.games = K.games || {}, TEAM = G.FZ_TEAM = G.FZ_TEAM || {};
const X = () => G.FZK, Z = () => G.FZM, EQ = () => G.FZ_EQ, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const V3 = (x = 0, y = 0, z = 0) => new (T().Vector3)(x, y, z);
const TAU = Math.PI * 2;
const cvT = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new (T().CanvasTexture)(c); t.colorSpace = 'srgb'; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = T().RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
// une geometrías (una sola llamada de dibujo)
const merge = (list) => { const TH = T(); const P = [], N = [], U = [], I = []; let off = 0;
  list.forEach(([g, m]) => { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, v = new TH.Vector3();
    for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, k).transformDirection(m); N.push(v.x, v.y, v.z); U.push(u ? u.getX(k) : 0, u ? u.getY(k) : 0); }
    if (g.index) for (let k = 0; k < g.index.count; k++) I.push(g.index.getX(k) + off); else for (let k = 0; k < p.count; k++) I.push(k + off); off += p.count; g.dispose(); });
  const o = new TH.BufferGeometry(); o.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new TH.Float32BufferAttribute(N, 3)); o.setAttribute('uv', new TH.Float32BufferAttribute(U, 2)); o.setIndex(I); return o; };
const M4 = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { const o = new (T().Object3D)(); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.setScalar(s); o.updateMatrix(); return o.matrix; };

// Tanada, terrazas detrás del campo. Al bajar la cámara para la cosecha
// se ven las acequias y los bancales. Una geometría estática sin texturas.
const bancales = (sc, borde) => {
  const TH=T(), pos=[], colores=[], color=new TH.Color();
  const tri=(a,b,c,tinta)=>{
    pos.push(...a,...b,...c); color.set(tinta);
    for(let i=0;i<3;i++) colores.push(color.r,color.g,color.b);
  };
  const quad=(a,b,c,d,col)=>{tri(a,b,c,col);tri(a,c,d,col);};
  // El borde de una parcela es también el inicio de la siguiente.
  const z=(x,j)=>borde-1.6-j*2.7+.55*Math.sin(x*.67+j*.51)+.33*Math.sin(x*.23-j*.9);
  const reflejos=[0x88d9cc,0xc0efe0,0x66adae,0x99decc];
  for(let j=0;j<6;j++){
    const y=.27+j*.46;
    for(let x=-21;x<21;x++){
      const p=(u,v=0,h=0)=>[x+u,y+h,z(x,j)*(1-u)+z(x+1,j)*u-v];
      const hierba=[0x98c537,0xc3cf36,0x75b953,0x77bb67][(j+Math.floor((x+21)/8))%4];
      quad(p(0,0,-.52),p(1,0,-.52),p(1),p(0),j%2?0x54874f:0x618b48);
      quad(p(0),p(1),p(1,.38),p(0,.38),0xcbe458);
      quad(p(0,.38),p(1,.38),p(1,.96),p(0,.96),0x51acac);
      const v=.48+.31*Math.abs(Math.sin(17*x+2*j));
      quad(p(.08,v,.012),p(.74,v,.012),p(.82,v+.056,.012),p(.12,v+.056,.012),reflejos[(x+j+21)%4]);
      quad(p(0,.96),p(1,.96),[x+1,y,z(x+1,j+1)],[x,y,z(x,j+1)],hierba);
      const semilla=x+21+13*j;
      for (let k=0;k<4;k++) {
        const u=(k+.5)*.25,h=.24+.115*Math.sin(semilla*5+k);
        tri(p(u-.14,1),p(u+.14,1),p(u-.13,1.08,h),k%2?0x6dad46:0x75b531);
        tri(p(u-.12,1),p(u+.09,1),p(u+.23,1.06,h+.04),j%3?0xffdc57:0xd9ed5a);
      }
    }
  }
  const g=new TH.BufferGeometry();
  g.setAttribute('position',new TH.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new TH.Float32BufferAttribute(colores,3));
  const m=new TH.Mesh(g,new TH.MeshBasicMaterial({vertexColors:true,side:TH.DoubleSide}));
  m.name='fz-tanada'; sc.add(m);
};
// mata de arroz: hojas largas que se abren (conos muy delgados inclinados)
const tuftGeo = () => { const TH = T(), L = []; for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + rnd(-.2, .2), lean = rnd(.25, .5), h = rnd(.42, .6); L.push([new TH.ConeGeometry(.022, h, 4, 1), M4(Math.sin(a) * .04, h / 2, Math.cos(a) * .04, Math.cos(a) * lean, 0, -Math.sin(a) * lean)]); } return merge(L); };
// espantapájaros (kakashi) con sombrero de paja y capa de hojas
const kakashi = () => { const TH = T(), E = EQ(), g = new TH.Group(), wood = E.M(0x7a5230, { roughness: .8 }), straw = E.M(0xd9b866, { roughness: .9 }), cloth = E.M(0x3a5a8a, { roughness: .8 });
  g.add(E.mesh(new TH.CylinderGeometry(.05, .06, 2, 6), wood, 0, 1, 0)); const arm = E.mesh(new TH.CylinderGeometry(.04, .04, 1.5, 6), wood, 0, 1.4, 0); arm.rotation.z = Math.PI / 2; g.add(arm);
  g.add(E.mesh(new TH.ConeGeometry(.42, .7, 10, 1, true), cloth, 0, 1.15, 0)); g.add(E.mesh(new TH.SphereGeometry(.2, 14, 10), E.M(0xf4ecd8, { roughness: .9 }), 0, 1.75, 0));
  const hat = E.mesh(new TH.ConeGeometry(.42, .22, 16), straw, 0, 1.98, 0); g.add(hat); const face = E.mesh(new TH.CircleGeometry(.12, 16), E.M(0x2a2018), 0, 1.76, .19, false); face.scale.set(1, .3, 1); g.add(face);
  [-.75, .75].forEach(x => g.add(E.mesh(new TH.ConeGeometry(.12, .3, 6), straw, x, 1.32, 0))); return g; };

TEAM.taue = { n: 'Arrozal en Equipo', e: '田', sz: ['2v2'], noFace: false, noFit: true, noDress: true,
  d: 'Planten arroz del color de su equipo en el arrozal: donde pisas, brotan plantitas tuyas. Si pisas lo del otro equipo, lo vuelves tuyo. Salpicar planta todo alrededor. Gana la pareja con más cuadros plantados en 35 segundos.',
  how: () => 'Camina con la palanca · Salpicar planta alrededor',
  run: async (S0) => { const C = X(), F = Z(), E = EQ(), TH = T(), st = S0.st, sc = st.newScene('#5fb4ff', '#d4efff', '#fff6e6'); st.setScene(sc);
    const kt = E.kit(S0), D = 35, asp = (st.cam && st.cam.aspect) || 1.4, tall = asp < .9, n = S0.pl.length;
    const NX = tall ? 7 : 11, NZ = tall ? 10 : 7, CS = 1.22, W = NX * CS, Dp = NZ * CS, x0 = -W / 2, z0 = -Dp / 2;
    const cx = (ix) => x0 + (ix + .5) * CS, cz = (iz) => z0 + (iz + .5) * CS;
    // cámara (antes del paisaje)
    const encuadrar = G.FZ_EQ_CAMPO?.(st, 0, .93, .82, [[W/2+.15,2.12,z0,-z0]]);
    // dique de tierra (aze) alrededor y agua del arrozal con reflejo
    const mud = cvT(256, 256, (g, w, h) => { g.fillStyle = '#6a5236'; g.fillRect(0, 0, w, h); for (let k = 0; k < 1600; k++) { g.fillStyle = ['#5a4430', '#7a6040', '#4e3a28', '#8a6e4a'][k % 4]; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 4), rnd(1, 3)); } }, [W / 3, Dp / 3]);
    const bed = E.mesh(new TH.PlaneGeometry(W, Dp), E.M(0xffffff, { map: mud, roughness: 1 }), 0, -.02, 0, false); bed.rotation.x = -Math.PI / 2; sc.add(bed);
    const water = E.mesh(new TH.PlaneGeometry(W, Dp), E.M(0x418698, { transparent: true, opacity: .74, roughness: .08, metalness: .25, envMap: E.env(), envMapIntensity: .55 }), 0, .04, 0, false); water.rotation.x = -Math.PI / 2; sc.add(water);
    // Flor de agua. Cuatro pozas, en espejo, con la misma huella que la bonificación.
    const loto = cvT(128, 128, c => {
      c.translate(64, 64);
      c.fillStyle = '#15566ced'; c.strokeStyle = '#87fff6'; c.lineWidth = 5;
      c.beginPath(); c.arc(0, 0, 59, 0, 2 * Math.PI); c.fill(); c.stroke();
      for (let i = 0; i < 8; i++) {
        c.rotate(Math.PI / 4); c.fillStyle = i % 2 ? '#fff7be' : '#ffacbc';
        c.beginPath(); c.ellipse(0, -29, 11, 21, 0, 0, 2 * Math.PI); c.fill();
      }
      c.fillStyle = '#ffba24'; c.beginPath(); c.arc(0, 0, 15, 0, 2 * Math.PI); c.fill();
    });
    const brillo = new TH.MeshBasicMaterial({ map: loto, transparent: true, depthWrite: false });
    const pozas = [], disco = new TH.PlaneGeometry(CS, CS);
    for (const x of [cx(2), cx(NX - 3)]) for (const z of [cz(1), cz(NZ - 2)]) {
      const m = new TH.Mesh(disco, brillo); m.rotation.x = -Math.PI / 2;
      m.position.set(x, .10, z); m.renderOrder = 3; sc.add(m); pozas.push(m.position);
    }
    const azeM = E.M(0x8a6a44, { roughness: .95 }), grassM = E.M(0x6fae44, { roughness: 1 });
    [[0, Dp / 2 + .35, W + 1.4, .7], [0, -Dp / 2 - .35, W + 1.4, .7], [W / 2 + .35, 0, .7, Dp], [-W / 2 - .35, 0, .7, Dp]].forEach(([x, z, a, b]) => { sc.add(E.mesh(new TH.BoxGeometry(a, .3, b), azeM, x, .1, z)); sc.add(E.mesh(new TH.BoxGeometry(a, .04, b), grassM, x, .27, z)); });
    // líneas de guía (cuerda tensada que se usa para plantar derecho)
    for (let ix = 1; ix < NX; ix++) { const r = E.mesh(new TH.BoxGeometry(.015, .015, Dp), E.M(0xe8dcc0, { roughness: .9, transparent: true, opacity: .55 }), x0 + ix * CS, .07, 0, false); sc.add(r); }
    for (let iz = 1; iz < NZ; iz++) { const r = E.mesh(new TH.BoxGeometry(W, .015, .015), E.M(0xe8dcc0, { roughness: .9, transparent: true, opacity: .55 }), 0, .07, z0 + iz * CS, false); sc.add(r); }
    // suelo y paisaje del pueblo (verano, montañas, Fuji)
    const gr = E.mesh(new TH.PlaneGeometry(80, 80), E.M(0x7fb850, { roughness: 1 }), 0, -.05, -10, false); gr.rotation.x = -Math.PI / 2; sc.add(gr);
    const LJ = G.FZ_LUJO; if (LJ && LJ.on) LJ.world(st, sc, 'natsu', { c: V3(0, 0, -8), back: V3(0, 0, -1), floorCol: '#7fb850', floorKind: 0 });
    const FX2 = G.FZ_FX2; if (FX2) { const h = FX2.house ? FX2.house({}) : null; if (h) { h.position.set(-W / 2 - 4.5, 0, z0 - 3.5); h.rotation.y = .5; h.scale.setScalar(1.2); sc.add(h); }
      const kk = kakashi(); kk.position.set(W / 2 + 1.6, .25, z0 - 1.2); kk.rotation.y = -.4; sc.add(kk); const k2 = kakashi(); k2.position.set(-W / 2 - 1.4, .25, Dp / 2 - .4); k2.rotation.y = .6; k2.scale.setScalar(.9); sc.add(k2);
      [[W / 2 + 3.5, -Dp / 2 - 3], [-W / 2 - 2.5, -Dp / 2 - 5], [W / 2 + 5, 1]].forEach(([x, z], k) => { const tr = FX2[k % 2 ? 'pine' : 'cedar'](); tr.position.set(x, 0, z); sc.add(tr); }); }
    if(LJ?.on) bancales(sc,z0);
    // cuadros: agua teñida del equipo (instancias) + matas de arroz (instancias, 5 por cuadro)
    const NC = NX * NZ, own = new Array(NC).fill(-1), grow = new Float32Array(NC), PER = 5;
    // El dibujo se repite en las instancias, una espiga o dos por
    // equipo para que el color no sea la única pista de propiedad.
    const parcelaTex = t => cvT(128,128,c => {
      const azul = kt.kj(t) === '青';
      const grad = c.createLinearGradient(0,0,22,128);
      grad.addColorStop(0,azul ? '#93e5ff' : '#ffaba1');
      grad.addColorStop(.44,kt.col(t));
      grad.addColorStop(1,azul ? '#2244b2' : '#bd244f');
      c.fillStyle = grad; c.fillRect(0,0,128,128);
      c.strokeStyle = '#fff4d98a'; c.lineWidth = 3;
      c.strokeRect(3,3,122,122);
      c.fillStyle = '#fffae3';
      for (let i=0;i<=t;i++) {
        c.beginPath(); c.ellipse(20+i*18,20,7,13,.66,0,TAU); c.fill();
      }
      c.strokeStyle = '#ffffff7a'; c.lineWidth = 4;
      for (let j=0;j<2;j++) {
        c.beginPath(); c.arc(74,75,26+j*9,.09,2.8); c.stroke();
      }
    });
    const tint = [0, 1].map(t => { const m = new TH.InstancedMesh(new TH.PlaneGeometry(CS * .96, CS * .96), new TH.MeshBasicMaterial({ map: parcelaTex(t), transparent: true, opacity: .9, depthWrite: false }), NC); m.renderOrder = 2; m.frustumCulled = false; sc.add(m); return m; });
    const tufts = [0, 1].map(t => { const m = new TH.InstancedMesh(tuftGeo(), new TH.MeshStandardMaterial({ color: t ? 0x7ad05a : 0x8ad85a, roughness: .7 }), NC * PER); m.castShadow = true; m.frustumCulled = false; sc.add(m); return m; });
    const flags = [0, 1].map(t => { const m = new TH.InstancedMesh(new TH.BoxGeometry(.05, .3, .03), new TH.MeshStandardMaterial({ color: kt.hex(t), roughness: .6 }), NC); m.frustumCulled = false; sc.add(m); return m; });
    const tp = []; for (let c = 0; c < NC; c++) { const a = []; for (let k = 0; k < PER; k++) a.push([rnd(-.38, .38) * CS, rnd(-.38, .38) * CS, rnd(0, TAU), rnd(.85, 1.15)]); tp.push(a); }
    const O = new TH.Object3D(), hide = (m, k) => { O.position.set(0, -50, 0); O.scale.setScalar(.0001); O.updateMatrix(); m.setMatrixAt(k, O.matrix); };
    const setCell = (c) => { const ix = c % NX, iz = Math.floor(c / NX), x = cx(ix), z = cz(iz), g = Math.min(1, grow[c]);
      [0, 1].forEach(t => { if (own[c] === t) { O.position.set(x, .06, z); O.rotation.set(-Math.PI / 2, 0, 0); O.scale.setScalar(.6 + .4 * Math.min(1, g * 2)); O.updateMatrix(); tint[t].setMatrixAt(c, O.matrix);
          tp[c].forEach(([dx, dz, r, s], k) => { O.position.set(x + dx, .02, z + dz); O.rotation.set(0, r, 0); O.scale.set(s * (.3 + .7 * g), s * (.15 + .85 * g), s * (.3 + .7 * g)); O.updateMatrix(); tufts[t].setMatrixAt(c * PER + k, O.matrix); });
          O.position.set(x + CS * .38, .15, z - CS * .38); O.rotation.set(0, 0, 0); O.scale.setScalar(g); O.updateMatrix(); flags[t].setMatrixAt(c, O.matrix); }
        else { hide(tint[t], c); for (let k = 0; k < PER; k++) hide(tufts[t], c * PER + k); hide(flags[t], c); } }); };
    for (let c = 0; c < NC; c++) setCell(c); const dirty = new Set(); const flush = () => { if (!dirty.size) return; dirty.forEach(setCell); dirty.clear(); [tint, tufts, flags].forEach(a => a.forEach(m => m.instanceMatrix.needsUpdate = true)); };
    const cnt = [0, 0]; const scb = E.score(S0, { lbl: (t) => kt.nm(t) });
    const plant = (c, t) => { if (c < 0 || c >= NC || own[c] === t) return false; if (own[c] >= 0) cnt[own[c]]--; own[c] = t; cnt[t]++; grow[c] = 0; dirty.add(c); return true; };
    const cellAt = (x, z) => { const ix = Math.floor((x - x0) / CS), iz = Math.floor((z - z0) / CS); return ix < 0 || iz < 0 || ix >= NX || iz >= NZ ? -1 : iz * NX + ix; };
    // jugadores: cada equipo empieza de su lado
    const P = []; let sl = [0, 0];
    for (let i = 0; i < n; i++) { const t = S0.teams[0].includes(i) ? 0 : 1, k = sl[t]++, mon = await C.makeMon(S0.pl[i].c, 1.15); const x = (t ? 1 : -1) * (W / 2 - 1.1), z = (k ? 1 : -1) * Dp * .25; mon.position.set(x, 0, z); mon.rotation.y = t ? -Math.PI / 2 : Math.PI / 2; mon.userData.tagY = 1.7; sc.add(mon);
      const c = G.FZ_CPU(S0.pl[i]); P.push({ i, t, mon, ix: 0, iz: 0, x, z, cd: 0, cpu: c, spd: c ? [2.66, 2.83, 3.03][c - 1] : 3.1, goal: null, think: 0, wake: 0 }); }
    // El marco, el cálculo de la compu y el salto usan las mismas casillas, también en las esquinas.
    const marco = cvT(192,192,c => {
      c.translate(96,96);
      c.fillStyle = '#fff2a514'; c.fillRect(-94,-94,188,188);
      c.strokeStyle = '#ffe680'; c.lineWidth = 2;
      c.strokeRect(-89,-89,178,178);
      for(let i=0;i<4;i++) {
        c.rotate(Math.PI/2);
        c.beginPath(); c.moveTo(-88,-54); c.lineTo(-88,-88); c.lineTo(-54,-88);
        c.strokeStyle = '#542d28'; c.lineWidth = 13; c.stroke();
        c.strokeStyle = '#ffed72'; c.lineWidth = 8; c.stroke();
        c.strokeStyle = '#fffde1'; c.lineWidth = 4; c.stroke();
      }
    });
    const reticula = new TH.PlaneGeometry(1,1).rotateX(-Math.PI/2);
    const onda = new TH.RingGeometry(.94,1,40);
    for (const p of P) {
      p.onda = new TH.Mesh(onda, new TH.MeshBasicMaterial({color:0xcfffff,transparent:true,depthWrite:false}));
      p.onda.rotation.x = -Math.PI/2; p.onda.visible = false; p.onda.renderOrder = 4; sc.add(p.onda);
      if (p.cpu) continue;
      G.FZ_EQ_INSIGNIA?.(p.mon, p.i, kt.col(p.t));
      p.marco = new TH.Mesh(reticula,new TH.MeshBasicMaterial({map:marco,transparent:true,depthWrite:false}));
      p.marco.renderOrder = 5;
      sc.add(p.marco);
    }
    const parcela = (p, sembrar = false) => {
      p.rivales = 0;
      const c = cellAt(p.x, p.z);
      if (c < 0) return 0;
      const x = c % NX, z = Math.floor(c / NX);
      const a = Math.max(0, x - 1), b = Math.min(NX - 1, x + 1);
      const u = Math.max(0, z - 1), v = Math.min(NZ - 1, z + 1);
      let k = 0;
      for (let j = u; j <= v; j++) for (let i = a; i <= b; i++) {
        const n = j * NX + i;
        if (own[n] === p.t) continue;
        k++;
        if (own[n] >= 0) p.rivales++;
        if (sembrar) plant(n, p.t);
      }
      if (p.marco) {
        p.marco.position.set((cx(a) + cx(b)) / 2, .11, (cz(u) + cz(v)) / 2);
        p.marco.scale.set(CS * (b - a + 1), 1, CS * (v - u + 1));
        p.marco.material.color.setHex(p.rivales?0xffce74:k?0xffffff:0xaabbdd);
        p.marco.material.opacity = k ? .96 : .32;
      }
      return k;
    };
    const splash = p => {
      if (!st._fzGo || p.cd > 0) return;
      const k = parcela(p, true);
      if (!k) return;
      p.cd = 3.2;
      // Acento de oro al recuperar tierra. El área coincide con el marco
      // recortado al borde del arrozal y se mantiene dentro del tablero.
      st.grada?.dar(p.i,p.rivales?'triunfo':'alegria');
      if(p.rivales){
        const centro=p.marco?.position;
        K.games?.FZ_TRAZO?.(st,V3(centro?.x??p.x,.18,centro?.z??p.z),'flor',0xffcf75,CS*.88,true);
      }
      p.onda?.position.set(p.x,.13,p.z);
      p.agua = .5;
      act(p.mon, 'jump', .6); st.burst(V3(p.x, .3, p.z), ['#bfe8ff', '#ffffff', kt.col(p.t)], 26, { spd: 3.4, up: 1.4, size: .32 }); C.tone(300, 0, .2, 'sine', .08, 120); if (K.noise) K.noise(0, .18, .12, 700);
      const cambio = p.rivales ? '  /  −' + p.rivales + ' rival' : '';
      E.pop(st, V3(p.x, 2.2, p.z), '+' + k + cambio, kt.col(p.t)); };
    const byI = {}; P.forEach(p => byI[p.i] = p);
    const pads = E.stickPads(S0.pl, (i, x, y) => { const p = byI[i]; if (p) { p.ix = x; p.iz = y; } }, (i, down) => { if (down && byI[i]) splash(byI[i]); }, 'SALPICAR');
    // Tomar las cuatro posiciones antes de adjudicar. Si pisan rivales
    // la misma parcela, mantiene su dueño hasta que uno se retire.
    const ocupada = new Uint8Array(NC);
    const pisadas = () => {
      ocupada.fill(0);
      for (const p of P) {
        p.casilla = cellAt(p.x, p.z);
        if (p.casilla >= 0) ocupada[p.casilla] |= 1 << p.t;
      }
      for (const p of P) if (ocupada[p.casilla] === (1 << p.t) && plant(p.casilla,p.t)) {
        if (Math.random() < .5) C.tone(700 + rnd(0,200), 0, .04, 'sine', .025);
      }
    };
    // Mirar hacia el siguiente surco. Si dos rivales pisan la misma casilla,
    // salir de ella y ganarla a la vuelta, sin intentar caminar sobre el sitio.
    const elegir = p => {
      const mate = P.find(q => q !== p && q.t === p.t);
      const actual = cellAt(p.x, p.z);
      let mejor = -1, minimo = Infinity;
      for (let c = 0; c < NC; c++) {
        if (c === actual || own[c] === p.t) continue;
        const x = cx(c % NX), z = cz(Math.floor(c / NX));
        const dx = x - p.x, dz = z - p.z, l = Math.hypot(dx, dz);
        // Preferir una pasada continua. Solo reservar el objetivo inmediato
        // del compañero. Sus posibles acciones futuras son desconocidas.
        const frente = (dx*p.ix + dz*p.iz) / l;
        let coste = l - frente * .89 - (own[c] >= 0 ? .92 : 0);
        if (ocupada[c] & (1 << (1 - p.t))) coste += 2.45;
        if (mate) {
          if (mate.goal === c) coste += 3;
          coste += Math.max(0, 2.4 - Math.hypot(x - mate.x, z - mate.z));
        }
        coste += rnd(0, .94 - .12 * p.cpu);
        if (coste < minimo) { mejor = c; minimo = coste; }
      }
      p.goal = mejor;
    };
    const guiar = (p, dt) => {
      p.think -= dt;
      // Una decisión por intervalo de atención, con prioridad para completar
      // el trayecto salvo que ya no quede nada que plantar.
      if (p.think <= 0) {
        p.think += G.FZ_T(p.cpu, .19);
        if (p.goal == null || p.goal < 0 || own[p.goal] === p.t ||
            p.goal === p.casilla || (ocupada[p.goal] & (1 << (1 - p.t)))) elegir(p);
        if (!p.cd) {
          // Recuperar un cuadro rival suma uno al equipo y resta uno al contrario.
          const ganancia = parcela(p) + (p.cpu >= 2 ? p.rivales : 0);
          if (ganancia >= (p.cpu === 3 ? 4 : 5)) p.salpicar = true;
        }
      }
      let ix = 0, iz = 0;
      if (p.goal >= 0) {
        const dx = cx(p.goal % NX) - p.x, dz = cz(Math.floor(p.goal / NX)) - p.z;
        const l = Math.max(.39, Math.hypot(dx, dz));
        ix = dx/l; iz = dz/l;
      }
      // Frenar para cambiar de sentido, en vez de invertir el paso en seco.
      const k = 1 - Math.exp(-dt * 12);
      p.ix += (ix - p.ix) * k; p.iz += (iz - p.iz) * k;
    };
    window._tuD = { P, own, cnt };
    await C.countdown(); st._fzGo = true; const ck = F.clock(D); let lastS = [-1, -1];
    await F.runLoop(st, (t, dt) => {
      encuadrar?.(); ck.set(t);
      brillo.opacity = .92 + .08 * Math.sin(t * 4);
      P.forEach(p => {
        p.poza = pozas.some(q => (p.x - q.x) ** 2 + (p.z - q.z) ** 2 <= CS * CS / 4);
        p.cd = Math.max(0, p.cd - dt * (p.poza ? ((st.edicion==='e:taue') ? 3 : 2) : 1)); pads.cd(p.i, 1 - p.cd / 3.2);
        if (p.agua > 0) {
          p.agua = Math.max(0,p.agua-dt);
          p.onda.visible = p.agua > 0;
          p.onda.scale.setScalar(.4+1.55*(1-4*p.agua*p.agua));
          p.onda.material.opacity = 2*p.agua;
        }
        if (p.cpu) guiar(p, dt);
      });
      // Decidir con las cuatro posiciones del mismo instante.
      P.forEach(p => {
        if (p.salpicar) { p.salpicar = false; splash(p); }
        const l = Math.hypot(p.ix, p.iz); if (l > .12 && st._fzGo) { const s = Math.min(1, l) * p.spd; p.x = Math.max(x0 + .3, Math.min(-x0 - .3, p.x + p.ix / l * s * dt)); p.z = Math.max(z0 + .3, Math.min(-z0 - .3, p.z + p.iz / l * s * dt)); X().turnTo(p.mon, Math.atan2(p.ix, p.iz), dt); p.mon.userData.lean = (p.mon.userData.lean || 0) + (.15 - (p.mon.userData.lean || 0)) * (1 - Math.exp(-dt * 14));
          p.wake -= dt; if (p.wake <= 0) { p.wake = .18; st.burst(V3(p.x, .12, p.z), ['#cfefff', '#ffffff'], 3, { spd: 1.2, up: .8, size: .22, life: 400 }); } }
        else p.mon.userData.lean = (p.mon.userData.lean || 0) * Math.exp(-dt * 14);
        p.mon.position.set(p.x, -.08, p.z); });
      if (st._fzGo) pisadas();
      for (const p of P) if (p.marco) {
        p.marco.visible = !p.cd;
        const k = p.cd ? 0 : parcela(p);
        pads.aviso(p.i, p.cd ? 'espera' : k ? 'ya' : 'mueve', p.cd ? (p.poza ? ((st.edicion==='e:taue') ? 'Agua ×3' : 'Agua ×2') : Math.ceil(p.cd) + ' s') : k ? (p.rivales ? 'Recupera +' : 'Salta +') + k : 'Avanza');
      }
      for (let c = 0; c < NC; c++) if (own[c] >= 0 && grow[c] < 1) { grow[c] = Math.min(1, grow[c] + dt * 2.4); dirty.add(c); }
      flush(); [0, 1].forEach(tt => { if (cnt[tt] !== lastS[tt]) { lastS[tt] = cnt[tt]; scb.set(tt, cnt[tt]); } });
      water.material.envMapIntensity = .55 + Math.sin(t * 1.3) * .06;
      return t >= D; });
    if (window._tuD?.P === P) delete window._tuD;
    st._fzGo = false; pads.off(); ck.rm();
    for (const p of P) {
      if (p.marco) p.marco.visible = false;
      p.onda.visible = false;
      p.mon.userData.lean = 0;
    }
    const win = cnt[0] === cnt[1] ? -1 : cnt[0] > cnt[1] ? 0 : 1;
    P.forEach(p => act(p.mon, win < 0 ? 'wave' : p.t === win ? 'cheer' : 'fall', win < 0 ? 1 : 1.8));
    scb.finish(win, '¡Cosecha!');
    await E.cierre(st, P.filter(p => p.t === win).map(p => p.mon), 1100); scb.rm(); return { win, sc: cnt.slice() }; } };
})();
