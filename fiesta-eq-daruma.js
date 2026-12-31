// Kotodama: «Protege al Daruma» — minijuego 3 contra 1 (y 2 contra 1) de la Fiesta (pedido de Mario, 2026-12-20). Diseño original.
// El solitario cuida su gran daruma con un abanico gigante (uchiwa) que gira a su alrededor con la palanca. Los demás le lanzan
// bolsitas otedama desde su lado (se pueden mover un poco por el borde). Cada bolsita que pega en el daruma cuenta para el equipo.
// El guardián tiene una RÁFAGA que regresa todas las bolsitas que van hacia el daruma de su lado. El equipo gana si suma
// suficientes golpes antes de los 30 segundos; si no, gana el guardián.
(function () {
const G = K.games = K.games || {}, TEAM = G.FZ_TEAM = G.FZ_TEAM || {};
const X = () => G.FZK, Z = () => G.FZM, EQ = () => G.FZ_EQ, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const V3 = (x = 0, y = 0, z = 0) => new (T().Vector3)(x, y, z);
const TAU = Math.PI * 2, JF = '"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif';
const angD = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const cvT = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new (T().CanvasTexture)(c); t.colorSpace = 'srgb'; t.anisotropy = 4; return t; };

// abanico uchiwa gigante: papel del color del guardián con varillas de bambú, canto dorado y kanji 守 (proteger)
const uchiwa = (col, kj) => { const TH = T(), E = EQ(), g = new TH.Group();
  const tx = cvT(512, 512, (c, W) => { const C0 = W / 2; c.fillStyle = '#' + col.toString(16).padStart(6, '0'); c.beginPath(); c.arc(C0, C0, C0 - 4, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; for (let k = 0; k < 28; k++) { const a = k / 28 * TAU; c.beginPath(); c.moveTo(C0, C0); c.lineTo(C0 + Math.cos(a) * C0, C0 + Math.sin(a) * C0); c.stroke(); }
    c.fillStyle = '#fff7e6'; c.beginPath(); c.arc(C0, C0, C0 * .48, 0, TAU); c.fill(); c.fillStyle = '#1a1210'; c.font = `900 ${Math.round(C0 * .62)}px ${JF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(kj, C0, C0 + 8);
    c.strokeStyle = '#e8b840'; c.lineWidth = 14; c.beginPath(); c.arc(C0, C0, C0 - 8, 0, TAU); c.stroke(); });
  const face = E.mesh(new TH.CircleGeometry(1, 48), E.M(0xffffff, { map: tx, side: TH.DoubleSide, roughness: .7 }), 0, 1.35, 0); g.add(face);
  const rim = E.mesh(new TH.TorusGeometry(1, .045, 8, 56), E.gold(), 0, 1.35, 0); g.add(rim);
  g.add(E.mesh(new TH.CylinderGeometry(.06, .07, 1.1, 10), E.M(0xc9a066, { roughness: .6 }), 0, .2, 0)); g.add(E.mesh(new TH.CylinderGeometry(.08, .08, .08, 10), E.gold(), 0, .35, 0));
  const tas = E.mesh(new TH.ConeGeometry(.08, .3, 8), E.M(0xb0201a, { roughness: .7 }), 0, -.45, 0); g.add(tas); g.userData.face = face; return g; };
// bolsita otedama: tela con dibujo de cuadros (como las de verdad), cuatro esquinas redondeadas
const bagMats = {}; const bagMat = (col) => bagMats[col] || (bagMats[col] = (() => { const tx = cvT(128, 128, (c, W) => { c.fillStyle = col; c.fillRect(0, 0, W, W); c.fillStyle = 'rgba(255,255,255,.5)'; for (let y = 0; y < W; y += 16) for (let x = (y / 16 % 2) * 8; x < W; x += 16) { c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); } });
  return EQ().M(0xffffff, { map: tx, roughness: .85 }); })());
const otedama = (col) => { const TH = T(), E = EQ(), g = new TH.Group(); const b = E.mesh(new TH.SphereGeometry(.2, 14, 10), bagMat(col)); b.scale.set(1, .78, 1); g.add(b); const k = E.mesh(new TH.TorusGeometry(.12, .03, 6, 14), E.M(0xf2e6c8), 0, .14, 0); k.rotation.x = Math.PI / 2; g.add(k); return g; };

TEAM.mamoru = { n: 'Protege al Daruma', e: '守', sz: ['3v1', '2v1'], noFace: false, noFit: true, noDress: true,
  d: 'Uno cuida su gran daruma con un abanico gigante que gira con la palanca; la RÁFAGA regresa las bolsitas de su lado. Los demás lanzan bolsitas otedama desde el borde. Si el equipo pega suficientes veces antes de 30 segundos, gana; si no, gana el guardián.',
  how: (k, pl, S0) => S0 && S0.teams && S0.teams[1].includes(k) ? 'Gira el abanico con la palanca · Ráfaga' : 'Muévete por el borde · Lanzar',
  run: async (S0) => { const C = X(), F = Z(), E = EQ(), TH = T(), st = S0.st, sc = st.newScene('#5a9be8', '#ffe2c8', '#fff4e6'); st.setScene(sc);
    const kt = E.kit(S0), D = 30, asp = (st.cam && st.cam.aspect) || 1.4, tall = asp < .9, gI = S0.teams[1][0], att = S0.teams[0];
    const RA = tall ? 5.2 : 6.2, RS = 2.15, NEED = att.length >= 3 ? 15 : 10;
    // Misma ventana para reaccionar en vertical, donde el arco está más cerca.
    const recarga = (st.edicion==='e:mamoru') ? 3.5 : 4.5;
    const SPD = ((st.edicion==='e:mamoru') ? 8.55 : 7.4) * (RA - .4 - RS) / (6.2 - .4 - RS);
    // El patio cambia de escala. El comienzo y el fin del bloqueo deben
    // conservar el mismo tiempo de vuelo en ambos formatos de pantalla.
    const cerca = RS - .30 * SPD / 7.4, lejos = RS + .15 * SPD / 7.4;
    // Franja dorada solidaria al abanico. Solo el bloqueo pasivo exacto devuelve energía.
    const centro = new TH.Mesh(new TH.RingGeometry(cerca - .06, lejos + .06, 16, 1,
      -Math.PI / 2 - .15, .30), new TH.MeshBasicMaterial({ color: 0xffc83e, transparent: true, opacity: .9, depthWrite: false }));
    centro.rotation.order = 'YXZ'; centro.rotation.x = -Math.PI / 2; centro.position.y = .073;
    sc.add(centro);
    // La banda interior marca el bloqueo normal. La proyección sobre el suelo
    // sigue al abanico y enseña qué bolsas se devuelven con una ráfaga.
    const abanico = (desde, hasta, arco, color) => {
      const g = new TH.Mesh(new TH.RingGeometry(desde,hasta,32,1,-Math.PI/2-arco,2*arco),
        new TH.MeshBasicMaterial({ color, transparent:true, depthWrite:false, opacity:.24 }));
      g.rotation.order = 'YXZ'; g.rotation.x = -Math.PI/2; g.position.y = .06;
      sc.add(g); return g;
    };
    const pasivo = abanico(cerca,lejos,.42,0xffedb7);
    const soplo = abanico(lejos+.05,RA-.4,1,0x53e5ff);
    // El dorado señala la defensa que recupera energía. Se ve en la
    // franja exterior del abanico, incluso con la ráfaga en recarga.
    const centroFirme=abanico(lejos+.02,lejos+.48,.15,0xffcf32);
    centroFirme.position.y=.12; centroFirme.renderOrder=3;
    const encuadrar = G.FZ_EQ_CAMPO?.(st, 1, RA*.55, .78, [[RA+.65,2.2,0,RA+.55],[2.6,3.55,-1.8,0]]);
    const gr = E.mesh(new TH.PlaneGeometry(60, 60), E.M(0xd8c8a6, { roughness: 1 }), 0, 0, 0, false); gr.rotation.x = -Math.PI / 2; sc.add(gr);
    const LJ = G.FZ_LUJO; if (LJ && LJ.on) LJ.world(st, sc, 'yuyake', { c: V3(0, 0, -7), back: V3(0, 0, -1), floorCol: '#d8c8a6', floorKind: 2 });
    // tarima de piedra del daruma, arco de lanzamiento y fondo de templo
    sc.add(E.mesh(new TH.CylinderGeometry(1.35, 1.5, .35, 32), E.M(0x8f877a, { roughness: .9 }), 0, .17, 0));
    const arc = new TH.Mesh(new TH.RingGeometry(RA - .25, RA + .25, 80, 1, -Math.PI / 2 - 1.45, 2.9), new TH.MeshBasicMaterial({ color: kt.hex(0), transparent: true, opacity: .35, depthWrite: false, side: TH.DoubleSide })); arc.rotation.x = -Math.PI / 2; arc.position.y = .03; sc.add(arc);
    // Alfombra de lanzamiento. Los radios guían hacia el centro y los
    // doce sectores dejan leer el giro del abanico desde la vista aérea.
    const tatami=cvT(512,512,(g,w)=>{
      const r=w/2;
      g.translate(r,r);
      for(const lado of [-1,1]){
        g.save();g.scale(lado,1);
        for(let j=0;j<6;j++){
          g.beginPath();g.arc(0,0,219,Math.PI/2-1.45/6,Math.PI/2);
          g.arc(0,0,RS/RA*219+.5,Math.PI/2,Math.PI/2-1.45/6,true);
          g.closePath();g.fillStyle=j%2?'#ffefa234':'#86461918';g.fill();
          g.strokeStyle='#67333742';g.lineWidth=1;g.stroke();
          g.rotate(-1.45/6);
        }
        g.restore();
      }
      for(const radio of [219,237]){
        g.beginPath();g.arc(0,0,radio,Math.PI/2-1.45,Math.PI/2+1.45);
        g.strokeStyle='#6b363b';g.lineWidth=5;g.stroke();
        g.strokeStyle='#ffda89';g.lineWidth=2;g.stroke();
      }
      for(let j=-12;j<=12;j++){
        g.save();g.rotate(j*1.45/12);
        g.fillStyle='#7e3035';g.fillRect(-6,223,12,10);
        g.fillStyle='#ffdc84';g.fillRect(-4,225,8,6);g.restore();
      }
    });
    const piso=new TH.Mesh(new TH.PlaneGeometry(RA*512/228,RA*512/228),new TH.MeshBasicMaterial({
      map:tatami,transparent:true,depthWrite:false
    }));
    piso.rotation.x=-Math.PI/2;piso.position.y=.036;piso.renderOrder=1;sc.add(piso);
    const guardRing = new TH.Mesh(new TH.RingGeometry(RS - .06, RS + .06, 80), new TH.MeshBasicMaterial({ color: kt.hex(1), transparent: true, opacity: .35, depthWrite: false })); guardRing.rotation.x = -Math.PI / 2; guardRing.position.y = .04; sc.add(guardRing);
    const FX2 = G.FZ_FX2, PT = G.FZ_PARTS; if (FX2) { const h = FX2.hall({ w: 11, d: 6, post: 0xc8231c, roof: 0x30323a }); h.position.set(0, 0, -8.5); h.scale.setScalar(1.15); sc.add(h); [[-7.5, -4], [7.5, -4]].forEach(([x, z]) => { const s = FX2.sakura(); s.position.set(x, 0, z); s.scale.setScalar(1.2); sc.add(s); }); }
    if (PT && PT.lanternStone) [[-3.6, -3.2], [3.6, -3.2]].forEach(([x, z]) => { const l = PT.lanternStone(1); l.position.set(x, 0, z); sc.add(l); });
    // gran daruma del color del guardián
    const DR = new TH.Group(); DR.position.set(0, .35, 0); sc.add(DR); const dar = G.FZ_DARUMA3D ? G.FZ_DARUMA3D({ col: kt.hex(1) === 0x3d8bff ? 0x2b5fc8 : 0xc8161d, s: 1.05, eyes: 1 }) : G.FZ_DARUMA(2, 0xc8161d); DR.add(dar);
    // guardián detrás del daruma y su abanico
    const gm = await C.makeMon(S0.pl[gI].c, 1.3); gm.position.set(0, .35, -1.45); gm.scale.setScalar(1.08); gm.userData.noFace = true; sc.add(gm);
    const fan = uchiwa(kt.hex(1), '守'); sc.add(fan); const Gd = { i: gI, a: 0, ta: 0, ix: 0, iz: 0, cd: 0, gust: 0, cpu: G.FZ_CPU(S0.pl[gI]), blocks: 0 };
    if (!Gd.cpu) G.FZ_EQ_INSIGNIA?.(gm,gI,kt.col(1),1.89);
    // El guardián asoma en una tarima detrás del daruma.
    const tarima = E.mesh(new TH.CylinderGeometry(.78,.9,1.15,24), E.lacq(0x9f2a20),0,.58,-1.7);
    sc.add(tarima);
    sc.add(E.mesh(new TH.CylinderGeometry(.82,.82,.09,24),E.gold(),0,1.16,-1.7));
    gm.position.set(0,1.2,-1.7);
    // La ráfaga nace en el abanico y se desplaza por el sector que se defendió.
    const ola = abanico(.94,1,1,0xf1fff5);
    ola.visible = false; ola.position.y = .12; ola.renderOrder = 3;
    const flechas = cvT(64,256,c => {
      c.lineJoin = 'round'; c.lineCap = 'round';
      for (let y=10;y<235;y+=48) {
        c.beginPath(); c.moveTo(9,y+25); c.lineTo(32,y); c.lineTo(55,y+25);
        c.lineWidth = 20; c.strokeStyle = '#18152bc9'; c.stroke();
        c.lineWidth = 12; c.strokeStyle = '#fff'; c.stroke();
      }
    });
    // lanzadores en el borde (pueden moverse un poco a los lados)
    const base = att.length >= 3 ? [-1.0, 0, 1.0] : [-.6, .6]; const A = [];
    for (let k = 0; k < att.length; k++) { const i = att[k], mon = await C.makeMon(S0.pl[i].c, 1.2); sc.add(mon); mon.userData.tagY = 1.7; mon.userData.noFace = true; const c = G.FZ_CPU(S0.pl[i]);
      const line = new TH.Mesh(new TH.PlaneGeometry(c ? .28 : .57, 1), new TH.MeshBasicMaterial({ map:flechas, color: 0xffffff, transparent: true, opacity: .35, depthWrite: false })); line.rotation.x = -Math.PI / 2; sc.add(line);
      line.renderOrder = 2;
      if (!c) G.FZ_EQ_INSIGNIA?.(mon,i,kt.col(0));
      // La recarga dura 1,05 s. Una bolsita puede estar terminando de
      // rebotar al salir la siguiente. Se reutilizan dos por lanzador y
      // nunca se sacan del árbol que la escena libera al finalizar.
      const reserva = [0,1].map(() => {
        const b = otedama(['#ff3558','#ff9818','#189adc'][k]);
        b.scale.setScalar(1.35); b.visible = false; sc.add(b); return b;
      });
      A.push({ i, mon, line, reserva, a0: base[k], a: base[k], ix: 0, cd: rnd(.2, .6), cpu: c, rest: rnd(.3, .9), hits: 0 }); }
    const byI = {}; A.forEach(p => byI[p.i] = p);
    const bags = []; let hits = 0; const scb = E.score(S0, { lbl: (t) => t ? 'Bloqueos' : 'Golpes' }); scb.set(0, `0/${NEED}`); scb.set(1, 0);
    const posA = (a, r) => V3(Math.sin(a) * r, 0, Math.cos(a) * r);
    // Con un tercer frente el guardián reacciona antes. El margen varía una
    // sola vez por bolsa, nunca por fotograma.
    const reaction = att.length === 2 ? .345 : .31;
    const turnRate = Gd.cpu ? [4.95, 5.4, 5.75][Gd.cpu - 1] : 6.2;
    const throwB = p => {
      if (!st._fzGo || p.cd > 0) return;
      const b = p.reserva.find(m => !m.visible);
      if (!b) return;
      p.cd = 1.05; b.visible = true; b.rotation.set(0,0,0);
      const from = posA(p.a, RA - .4); b.position.set(from.x,1,from.z);
      bags.push({ b, a: p.a, r: RA - .4, st: 'in', react: reaction + rnd(-.045, .045), p, spin: V3(rnd(-8, 8), rnd(-8, 8), 0), vy: 0, y: 1 }); act(p.mon, 'throw', .5); C.tone(420, 0, .08, 'triangle', .04, 600); };
    // Una bolsa que ya rebasó el abanico tampoco admite una ráfaga manual.
    const alcanzable = q => q.st === 'in' && q.r > cerca && Math.abs(angD(q.a, Gd.a)) < 1;
    const gust = () => {
      // Un toque en vacío no cuesta la única defensa de los próximos 4,5 s.
      if (!st._fzGo || Gd.cd > 0 || !bags.some(alcanzable)) return; Gd.cd = recarga; Gd.gust = .45; ola.rotation.y = Gd.a; C.tone(200, 0, .5, 'sawtooth', .025, 900); if (K.noise) K.noise(0, .45, .14, 1400); E.pop(st, V3(Math.sin(Gd.a) * RS, 2.6, Math.cos(Gd.a) * RS), '¡Ráfaga!', kt.col(1), 'big');
      bags.forEach(q => { if (alcanzable(q)) { q.st = 'out'; q.vy = 3; Gd.blocks++; } }); scb.set(1, Gd.blocks); };
    // El guardián se compromete con una trayectoria visible. Conserva la
    // puntería hasta que la bolsa rebota o rebasa el arco del abanico.
    const guardar = (dt) => {
      if (Gd.lock && (Gd.lock.st !== 'in' || Gd.lock.r <= cerca)) Gd.lock = null;
      let first = null, nearby = 0;
      for (const q of bags) {
        if (q.st !== 'in' || q.r <= cerca || (RA - .4 - q.r) / SPD + dt * .5 < q.react) continue;
        const angle = Math.abs(angD(q.a, Gd.a));
        if (angle < 1) nearby++;
        // Si quedan menos de 100 ms, evitar un giro brusco por una segunda bolsa.
        if (angle > .42 && (q.r - cerca) / SPD < .10) continue;
        // En tiros simultáneos el más cercano al centro del abanico
        // prevalece sobre el orden de los jugadores en la lista.
        if (!first || q.r < first.r ||
            (q.r === first.r && angle < Math.abs(angD(first.a, Gd.a)))) first = q;
      }
      if (!first) return;
      if (!Gd.lock) {
        Gd.lock = first;
        const d = angD(first.a, Gd.a);
        Gd.ta = Math.abs(d) < .3 ? Gd.a : first.a + rnd(-.08, .08) * (3 - Gd.cpu);
      }
      if (nearby >= 2 && Gd.cd <= 0 && !first.checked) {
        first.checked = true;
        if (Math.random() < [.3, .55, .8][Gd.cpu - 1]) {
          gust();
          if (Gd.lock.st === 'out') Gd.ta = Gd.a;
        }
      }
    };
    // Un paso lateral, apoyo y tiro. Cada desplazamiento se completa antes de
    // elegir el siguiente. El máximo de la derivada de la curva es 1,5.
    // Se respeta así la velocidad de palanca de 1,1 radianes por segundo.
    const atacar = (p, dt) => {
      if (p.rest > 0) { p.rest -= dt; return; }
      if (!p.step) {
        const side = p.a === p.a0 ? (p.a < Gd.a ? -1 : 1) : Math.sign(p.a0 - p.a);
        const to = p.a0 + side * rnd(.22, .37);
        const dur = Math.max(.55, 1.5 * Math.abs(to - p.a) / 1.1);
        p.step = { from: p.a, to, dur, t: 0, aim: rnd(.1, .35) };
      }
      const s = p.step;
      s.t += dt;
      const u = Math.min(1, s.t / s.dur);
      p.a = u === 1 ? s.to : s.from + (s.to - s.from) * u * u * (3 - 2 * u);
      p.ix = (s.to - s.from) * 6 * u * (1 - u) / (s.dur * 1.1);
      if (s.t < s.dur + s.aim || p.cd > 0) return;
      if (Math.abs(angD(p.a, Gd.a)) < .45 && s.t < s.dur + s.aim + .28) return;
      throwB(p);
      p.step = null;
      // Apoyo durante el gesto de lanzamiento y respiro según la dificultad.
      p.rest = .5 + rnd(.01, .09) + [att.length === 3 ? .5 : .45, .12, 0][p.cpu - 1];
    };
    const pads = E.stickPads(S0.pl, (i, x, y) => { if (i === gI) { Gd.ix = x; Gd.iz = y; } else if (byI[i]) byI[i].ix = x; }, (i, d) => { if (!d) return; if (i === gI) gust(); else if (byI[i]) throwB(byI[i]); }, (i) => i === gI ? 'RÁFAGA' : 'LANZAR');
    window._drD = { A, Gd, bags };
    await C.countdown(); st._fzGo = true; const ck = F.clock(D); let won = false, wob = 0;
    const simular = (dt) => {
      Gd.cd = Math.max(0, Gd.cd - dt); Gd.gust = Math.max(0, Gd.gust - dt);
      // guardián: la palanca apunta hacia dónde va el abanico (gira rápido, pero no al instante)
      if (Gd.cpu && st._fzGo) guardar(dt);
      else if (Math.hypot(Gd.ix, Gd.iz) > .3) Gd.ta = Math.atan2(Gd.ix, Gd.iz);
      const d = angD(Gd.ta, Gd.a), mx = turnRate * dt;
      Gd.a += Math.max(-mx, Math.min(mx, d)); centro.rotation.y = Gd.a;
      // lanzadores
      A.forEach(p => {
        p.cd = Math.max(0, p.cd - dt);
        if (p.cpu && st._fzGo) atacar(p, dt);
        else if (st._fzGo && Math.abs(p.ix) > .15) { p.a = Math.max(p.a0 - .42, Math.min(p.a0 + .42, p.a + p.ix * 1.1 * dt)); }
      });
      // bolsitas
      for (let k = bags.length - 1; k >= 0 && !won; k--) { const q = bags[k];
        if (q.st === 'in') { q.r -= SPD * dt; q.y = 1 + Math.sin(Math.min(1, (RA - .4 - q.r) / (RA - 1.4)) * Math.PI) * .9;
          if (q.r <= lejos && q.r > cerca && Math.abs(angD(q.a, Gd.a)) < .42) {
            if (Gd.cd && Math.abs(angD(q.a, Gd.a)) < .15) {
              Gd.cd = Math.max(0, Gd.cd - .65);
              E.pop(st, fan.position.clone().add(V3(0, 2, 0)), '¡Recarga!', '#ffdc51');
            }
            st.grada?.dar(gI,'alegria');
            G.FZ_TRAZO?.(st,q.b.position,'abanico',0xffda52,.83,true,Math.PI/2-q.a);
            G.FZ_JUGO?.golpe(q.b.position, .6, 0xffda52); G.FZ_JUGO?.freno(45); q.st = 'out'; q.vy = 3.4; Gd.blocks++; scb.set(1, Gd.blocks); fan.scale.setScalar(1.12); C.tone(300, 0, .1, 'sine', .08, 180); st.burst(q.b.position.clone(), ['#ffffff', kt.col(1)], 8, { spd: 2.2, size: .3 }); }
          else if (q.r <= 1.05) {
            st.grada?.dar(q.p.i,'alegria');
            G.FZ_TRAZO?.(st,q.b.position,'corte',0xff8057,.84,false,q.a*.42);
            G.FZ_JUGO?.golpe(q.b.position, .9, 0xff8057); G.FZ_JUGO?.freno(70); q.st = 'hit'; hits++; q.p.hits++; wob = 1; scb.set(0, `${Math.min(hits, NEED)}/${NEED}`); C.tone(140, 0, .2, 'sine', .2, 70); C.tone(660, .02, .1, 'triangle', .05); st.burst(V3(Math.sin(q.a) * 1, 1.4, Math.cos(q.a) * 1), ['#ffd25a', '#fff', kt.col(0)], 14, { spd: 3 }); E.pop(st, V3(0, 3.4, 0), '¡Pum!', kt.col(0)); if (hits >= NEED) won = true; } }
        else if (q.st === 'out') { q.r += 6 * dt; q.vy -= 12 * dt; q.y += q.vy * dt; if (q.y < 0) { q.b.visible = false; bags.splice(k, 1); continue; } }
        else { q.y -= 4 * dt; q.r = Math.max(.9, q.r - dt); if (q.y < .2) { q.b.visible = false; bags.splice(k, 1); continue; } }
        q.b.position.set(Math.sin(q.a) * q.r, q.y, Math.cos(q.a) * q.r); q.b.rotation.x += q.spin.x * dt; q.b.rotation.y += q.spin.y * dt; }
    };
    await F.runLoop(st, (t, dt) => {
      encuadrar?.();
      ck.set(t);
      if (t > D) dt = Math.max(0, dt - (t - D));
      // Un fotograma lento no debe saltarse el paso por el abanico.
      // Subdividir solo la física y actualizar los indicadores una vez.
      const steps = Math.max(1, Math.ceil(dt * 60));
      for (let n = 0; n < steps && !won; n++) simular(dt / steps);
      pads.cd(gI, 1 - Gd.cd / recarga);
      const alcance = !Gd.cd && bags.some(alcanzable);
      centroFirme.rotation.y = pasivo.rotation.y = soplo.rotation.y = Gd.a;
      centroFirme.visible=Gd.cd>0;
      centroFirme.material.opacity=.84;
      pasivo.material.opacity = .68;
      soplo.visible = !Gd.cd || Gd.gust > 0;
      soplo.material.opacity = Gd.gust > 0 ? .52 * Gd.gust / .45 : alcance ? .34 : .13;
      soplo.material.color.set(alcance || Gd.gust > 0 ? 0x7bffd4 : 0x379ad6);
      pads.aviso(gI, Gd.cd ? 'espera' : alcance ? 'ya' : 'mueve', Gd.cd ? Math.ceil(Gd.cd) + ' s' : alcance ? '¡Sopla!' : 'Ráfaga');
      // Una sola sacudida por ráfaga, con entrada y salida suaves.
      const cast = 1 - Gd.gust / .45;
      ola.visible = Gd.gust > 0;
      if (ola.visible) {
        ola.scale.setScalar(RS+(RA-RS)*(1-(1-cast)**2));
        ola.material.opacity = 1-cast*cast;
      }
      const sweep = Gd.gust > 0 ? .32 * Math.sin(cast * TAU) * Math.sin(cast * Math.PI) : 0;
      fan.position.set(Math.sin(Gd.a) * RS, .05, Math.cos(Gd.a) * RS);
      fan.rotation.set(0, Gd.a, Math.sin(t * 3) * .04 + sweep);
      gm.rotation.y += angD(Gd.a * .8, gm.rotation.y) * (1 - Math.exp(-14 * dt));
      guardRing.material.opacity = Gd.gust > 0 ? .8 : .35;
      A.forEach(p => {
        pads.cd(p.i, 1 - p.cd / 1.05);
        const pp = posA(p.a, RA); p.mon.position.copy(pp);
        // El cuerpo acompaña el paso y vuelve a mirar al daruma al lanzar.
        p.mon.rotation.y = p.a + Math.PI - (p.cpu ? p.ix * Math.abs(p.ix) * .9 : 0);
        const tapado = Math.abs(angD(p.a, Gd.a)) < .42;
        const hasta = tapado ? RS : 1.3;
        if (!p.cpu) {
          pads.aviso(p.i, p.cd ? 'espera' : tapado ? 'mueve' : 'ya', p.cd ? 'Recarga' : tapado ? 'Gira' : '¡Lanza!');
        }
        // La trayectoria se mantiene visible durante la recarga si la
        // bolsita está en vuelo, incluso cuando quien lanza no usa el mando.
        const bolsa=bags.find(q=>q.p===p && q.st==='in');
        const enVuelo=!!bolsa;
        const angulo=enVuelo ? bolsa.a : p.a;
        const fin=enVuelo?Math.max(1.3,bolsa.r):hasta;
        const bloqueo=enVuelo?bolsa.r>cerca && Math.abs(angD(angulo,Gd.a))<.42:tapado;
        p.line.material.color.setHex(bloqueo ? 0xff943c : 0x78ffde);
        const mid = posA(angulo, (RA + fin) / 2);
        p.line.position.set(mid.x,.088,mid.z);p.line.scale.y=RA-fin;p.line.rotation.z=angulo; p.line.material.opacity = p.cd <= 0 ? (p.cpu ? .46 : .83) : enVuelo ? .68 : .15; });
      fan.scale.setScalar(1 + (fan.scale.x - 1) * Math.exp(-8 * dt));
      wob = Math.max(0, wob - dt * 1.6); DR.rotation.z = Math.sin(t * 18) * .12 * wob; DR.rotation.x = Math.cos(t * 15) * .06 * wob;
      return won || t >= D; });
    if (window._drD?.A === A) delete window._drD;
    st._fzGo = false; pads.off(); ck.rm(); bags.forEach(q => { if (q.b) q.b.visible = false; }); const win = won ? 0 : 1;
    if (win === 0) A.forEach(p => act(p.mon, 'cheer', 3)); else act(gm, 'cheer', 3);
    scb.finish(win, win === 0 ? '¡Objetivo!' : '¡A salvo!');
    centroFirme.visible = ola.visible = soplo.visible = centro.visible = pasivo.visible = false;
    A.forEach(p => p.line.visible = false);
    await E.cierre(st, win === 0 ? A.map(p => p.mon) : [gm], 1100); scb.rm(); return { win, sc: [hits, Gd.blocks] }; } };
})();
