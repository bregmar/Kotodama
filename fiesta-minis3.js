// Kotodama: minijuegos de la Fiesta Kotodama, tanda 3 (diseños propios con cultura japonesa)
// G.FZ_MINI: para todos · G.FZ_DUEL: 1 contra 1 (casilla VS) · G.FZ_SOLO: un jugador (casilla de premio, devuelve 0..1)
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {}, DUEL = G.FZ_DUEL = G.FZ_DUEL || {}, SOLO = G.FZ_SOLO = G.FZ_SOLO || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const cpu = (S0, i) => G.FZ_CPU(S0.pl[i]);
const end = (F, P) => F.rankBy(P.length, i => P[i].pts);
// Trazos de acción. Un lote pequeño por escena, incluso con cuatro impactos
// simultáneos. El centro queda transparente para poder seguir jugando.
// Los colores de las dos caras simulan el pliegue del papel o de una pluma.
const trazos = new WeakMap();
G.FZ_TRAZO = (st, punto, forma, color, radio, suelo = false, giro = 0) => {
  const sc = st.s, TH = T();
  if (!sc || st.dead || !punto || !st.upd || !TH?.Float32BufferAttribute) return;
  let lote = trazos.get(sc);
  if (lote===false) return;
  if (!lote) {
    // Los UUID de Three consumen números aleatorios. Crear la misma base
    // una vez en ambos modos conserva el orden de los turnos de la CPU.
    const max = 4, geo = new TH.BufferGeometry(), piezas = [];
    const papel = new TH.Mesh(geo,new TH.MeshBasicMaterial({
      vertexColors:true,side:TH.DoubleSide,transparent:true,depthWrite:false,toneMapped:false
    }));
    let calmo=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    try { calmo=calmo || localStorage.kFzTrazos==='0'; } catch (_) {}
    if (calmo) {
      // Sin buffers, nodos, dibujos ni tareas por cuadro en este modo.
      trazos.set(sc,false);
      geo.dispose();
      papel.material.dispose();
      return;
    }
    // Máximo de 24 rombos de dos triángulos por impacto.
    const xyz = new TH.Float32BufferAttribute(new Float32Array(max*24*6*3),3);
    const tinta = new TH.Float32BufferAttribute(new Float32Array(xyz.array.length),3);
    geo.setAttribute('position',xyz); geo.setAttribute('color',tinta);
    // En transparente las caras duplicadas no necesitan una pasada separada.
    papel.material.forceSinglePass=true;
    geo.setDrawRange(0,0);
    papel.visible=false; papel.frustumCulled=false; papel.renderOrder=3;
    sc.add(papel);
    for (let i=0;i<max;i++) piezas.push({pos:new TH.Vector3(),col:new TH.Color(),fin:0});
    lote = {piezas,proxima:0}; trazos.set(sc,lote);
    const v = new TH.Vector3(), claro = new TH.Color();
    let n;
    function vertice(p,x,y,c) {
      if (p.suelo) v.set(x,0,y);
      else v.set(x,y,0).applyQuaternion(st.cam.quaternion);
      xyz.setXYZ(n,p.pos.x+v.x,p.pos.y+v.y,p.pos.z+v.z);
      tinta.setXYZ(n++,c.r,c.g,c.b);
    }
    function pintar(_,dt) {
      if (!papel.visible || st.s!==sc) return;
      n=0;
      for (const p of piezas) {
        if (p.fin<=0) continue;
        p.fin=Math.max(0,p.fin-dt/p.duracion);
        if (!p.fin) continue;
        const t=1-p.fin, a=1-p.fin*p.fin;
        const abanico=p.forma==='abanico', corte=p.forma==='corte', onda=p.forma==='onda';
        const flor=p.forma==='flor', hielo=p.forma==='hielo', giro=p.forma==='viento';
        const lados=onda?24:corte?8:hielo?6:flor?5:abanico?9:giro?12:10;
        claro.copy(p.col).lerp(blanco,.8);
        for (let j=0;j<lados;j++) {
          const arco=abanico?(j-4)*.256:j*2*Math.PI/lados;
          const ang=p.giro+arco+(giro?1.16:flor?.62:abanico?0:.16)*a;
          const c=Math.cos(ang), s=Math.sin(ang);
          const r=p.radio*(.4+.6*a)*(corte && j%4?.64:j%2 && !onda && !flor?.86:1);
          const mitad=p.radio*(1-t*t);
          const l=mitad*(corte?(j%4?.19:.48):onda?.035:flor?.21:abanico?.33:.24);
          const h=mitad*(onda?.14:flor?.148:hielo?.08:.061);
          const sesgo=giro?mitad*.17:0;
          const y= p.suelo?0:p.radio*t*(flor?.42:abanico?.25:.12);
          const interior=r-l, exterior=r+l;
          vertice(p,interior*c+sesgo*s,y+interior*s-sesgo*c,p.col);
          vertice(p,r*c-h*s,y+r*s+h*c,p.col);
          vertice(p,exterior*c-sesgo*s,y+exterior*s+sesgo*c,claro);
          vertice(p,interior*c+sesgo*s,y+interior*s-sesgo*c,p.col);
          vertice(p,r*c+h*s,y+r*s-h*c,claro);
          vertice(p,exterior*c-sesgo*s,y+exterior*s+sesgo*c,claro);
        }
      }
      papel.visible=n>0; geo.setDrawRange(0,n);
      if (n) xyz.needsUpdate=tinta.needsUpdate=true;
    }
    const blanco=new TH.Color(0xfffce4);
    lote.papel=papel; st.upd.push(pintar);
  }
  const p=lote.piezas[lote.proxima++%lote.piezas.length];
  p.pos.copy(punto); p.col.set(color); p.radio=radio;
  p.suelo=suelo; p.giro=giro; p.forma=forma; p.fin=1;
  p.duracion=forma==='corte'?.32:forma==='flor'?.66:.48;
  lote.papel.visible=true;
};

// En duelos de reacción se decide al cerrar el cuadro. Dos respuestas
// en el mismo milisegundo no se desempatan por el orden de las fichas.
const primero = (a, b) => a === b ? -1 : a < b ? 0 : 1;
const relojDuelo = st => {
  let t = 0, cuadro = performance.now();
  return {
    marcar(s) { t = s; cuadro = performance.now(); },
    leer() { return t + Math.max(0, Math.min(50, performance.now()-cuadro)) * (st.pace || 1) / 1000; }
  };
};
const cierre = async (id, st, P, ms, opciones) => {
  const orden = end(Z(), P);
  if (st.dead) return orden;
  if (G.FZV?.cierreDuelo) return G.FZV.cierreDuelo(id,st,P,orden,ms,opciones);
  if (orden.sc[0] === orden.sc[1]) {
    await X().banner('¡Empate!<small>Los dos conservan sus fichas</small>', 1250);
    return orden;
  }
  return Z().remate(st, P, orden, ms, { gesto:'propio', ...opciones });
};
// Una señal por participante. Conserva los botones y sus textos de dirección
// (mando y mesa girada). Solo se actualiza al cambiar de fase.
G.FZ_AVISO_DUELO = S0 => {
  if (!document.getElementById('fz-avisos-duelo')) {
    const css = document.createElement('style'); css.id = 'fz-avisos-duelo';
    css.textContent = `
      #fzov [data-aviso]{--tinta:#fff8dc;--borde:#ffe3a0;--fondo:#252441}
      #fzov [data-fase="ya"]{--tinta:#102442;--borde:#fff4bc;--fondo:#ffd15a}
      #fzov [data-fase="alto"]{--tinta:white;--borde:#ffbc98;--fondo:#992e4b}
      #fzov [data-fase="bien"]{--tinta:white;--borde:#bfffd5;--fondo:#08716a}
      #fzov [data-aviso]:is(.fzv-pad,.stick)::after,#fzov .fz-pad.tap[data-aviso]>b{
        background:var(--fondo);color:var(--tinta);border:2px solid var(--borde);box-shadow:0 3px 0 #18132d66;
        font:900 clamp(15px,2.2vmin,19px)/1.15 system-ui;letter-spacing:0;text-shadow:none;
        padding:4px 8px;border-radius:18px;white-space:nowrap;pointer-events:none}
      #fzov [data-aviso]:is(.fzv-pad,.stick)::after{
        content:attr(data-aviso);position:absolute;bottom:calc(100% - 10px);left:50%;transform:translateX(-50%);z-index:4}
      #fzov .fz-pad.tap[data-aviso]>b{bottom:0}
      #fzov .fz-pad.tap[data-aviso] img:not(.fz-gl){width:68%;height:68%;margin-top:-8%}
      #fzov [data-fase="ya"].fz-pad.tap,#fzov [data-fase="ya"].fzv-pad>button:only-of-type{
        outline:3px solid #ffe58e;outline-offset:2px}
    `; document.head.appendChild(css);
  }
  const pads = [...document.querySelectorAll('#fzov .fz-pads .fz-pad,#fzov .fz-pads .fzv-pad')];
  const item = S0.pl.map(p => {
    if (p.kind !== 'human') return null;
    const pad = pads.shift();
    const face = pad?.querySelector('img:not(.fz-gl)');
    // El mando remoto identifica al jugador por el atributo src original.
    if (face && p.c?.pj && X().pjCut) face.srcset = X().pjCut(p.c.pj);
    const seat = Object.getPrototypeOf(S0)?.pl?.indexOf(p) ?? -1;
    if (pad && seat >= 0) pad.style.setProperty('--c', X().COLS[seat]);
    return pad && {pad, label:pad.querySelector(':scope.tap > b')};
  });
  return (i, text, phase = 'espera') => {
    const a = item[i]; if (!a) return;
    if (a.text !== text) {
      a.text = text; a.pad.dataset.aviso = globalThis.KFJ?.en ? KFJ.tr(text) : text;
      if (a.label) a.label.textContent = text;
    }
    if (a.phase !== phase) { a.phase = phase; a.pad.dataset.fase = phase; }
  };
};
// Un único intento por jugador. La misma aguja y la misma ventana para ambos lados.
const precision = async (S0, P) => {
  const C = X(), F = Z(), box = document.createElement('div');
  box.style.cssText = 'position:absolute;top:14%;left:50%;transform:translateX(-50%);z-index:8;pointer-events:none;width:min(80vw,380px);padding:10px 18px 16px;background:#251c36ed;border:2px solid #ffda7a;border-radius:22px;text-align:center;color:white;font:900 17px system-ui';
  box.innerHTML = 'Desempate · Pulsa en el centro<div style="height:12px;position:relative;margin-top:14px;border-radius:8px;background:linear-gradient(90deg,#916146,#ffc554 42%,#39bf86 42% 58%,#ffc554 58%,#916146)"><b style="position:absolute;top:-5px;left:0;width:6px;height:22px;border-radius:5px;background:#fff;box-shadow:0 0 0 2px #251c36"></b></div>';
  document.getElementById('fzov').appendChild(box);
  const needle = box.querySelector('b'), target = 1.35;
  const errors = [Infinity,Infinity];
  let elapsed = 0, active = false;
  const pick = i => {
    if (!active || errors[i] !== Infinity || window.kPause?.paused) return;
    errors[i] = Math.abs(Math.round(elapsed * 1000) - target * 1000); aviso(i,'Hecho','bien');
    const mark = document.createElement('i');
    mark.style.cssText = `position:absolute;left:${elapsed / (2*target) * 100}%;top:${i ? 8 : -6}px;width:10px;height:10px;border-radius:50%;background:${C.COLS[i]};border:2px solid white;transform:translateX(-50%)`;
    needle.parentElement.appendChild(mark);
    C.tone(560+i*110,0,.08,'sine',.06);
  };
  const off = C.pads(S0.pl,'tap',pick), aviso = G.FZ_AVISO_DUELO(S0);
  try {
    for (let intento = 0; intento < 2; intento++) {
      const aim = P.map(p => p.cpu ? target + G.FZ_T(p.cpu, rnd(-.24,.24)) : Infinity);
      needle.parentElement.querySelectorAll('i').forEach(mark=>mark.remove());
      errors.fill(Infinity);
      elapsed = 0; active = true;
      await F.runLoop(S0.st,t=>{
        elapsed = Math.min(2*target,t);
        needle.style.left = elapsed / (2*target) * 100 + '%';
        const zone = Math.abs(elapsed - target) < target*.16;
        P.forEach((p,i)=>{
          if (errors[i] === Infinity) aviso(i, zone ? '¡Centro!' : 'Espera', zone ? 'ya' : 'espera');
          if (p.cpu && elapsed >= aim[i]) pick(i);
        });
        return elapsed >= 2*target || errors.every(Number.isFinite);
      });
      active = false;
      const w = primero(...errors);
      if (w >= 0) { await sleep(300); return w; }
      if (!errors.some(Number.isFinite)) break;
      if (!intento) await C.banner('Igualados · Último intento', 900);
    }
    return -1;
  } finally { off(); box.remove(); }
};
// escena para dos: frente a frente
const duelScene = async (S0, sky, ground, d = 2.3, cv = null) => { // cv = {d, h, y}: encuadre más cercano en horizontal (premium)
  const C = X(), F = Z(), st = S0.st, sc = st.newScene(...sky); st.setScene(sc); F.floor(sc, ground, 80); const th = look3(st, sc); if (!th) backdrop(sc);
  const P = []; for (let i = 0; i < 2; i++) { const mon = await C.makeMon(S0.pl[i].c, 1.35); const x = i ? d : -d; mon.position.set(x, 0, 0); mon.rotation.y = i ? -Math.PI / 2 : Math.PI / 2; sc.add(mon); P.push({ mon, x, pts: 0, cpu: cpu(S0, i) }); }
  // cámara más baja que antes para que se vea el paisaje detrás (cielo, montañas, Fuji) sin perder a los dos jugadores
  if (th) { if (cv && !st.portrait) st.look(new (T().Vector3)(0, cv.y, 0), cv.d, cv.h); else if (cv) st.look(new (T().Vector3)(0, 1.3, 0), 10, 3); /* celular vertical: que quepan completos */ else st.look(new (T().Vector3)(0, 1.45, 0), 8.6, st.portrait ? 2.6 : 1.7); } else st.look(new (T().Vector3)(0, .9, 0), 8, 3.2); st.camP.copy(st.camT); return { sc, P }; };
// paisaje deslumbrante por minijuego (fiesta-paisaje.js): ambiente + escenario cercano
const LOOK3 = { 'd:kendo': ['alba', 'dojo', { birds: 1 }], 'd:cuerda': ['dia', 'campo', { birds: 1 }], 'd:mochi': ['dia', 'aldea', { birds: 1, fuji: 14 }], 'd:karuta': ['dorada', 'santuario', { birds: 1 }], 'd:otoshi': ['ocaso', 'festival', { hanabi: 1, lanterns: 1 }],
  's:shateki': ['noche', 'festival', { hanabi: 1, lanterns: 1 }], 's:kingyo': ['noche', 'festival', { hanabi: 1, lanterns: 1 }], 's:takoyaki': ['ocaso', 'festival', { hanabi: 1 }], 's:kakigori': ['dia', 'santuario', { birds: 1 }] };
const look3 = (st, sc, z0 = -6) => { const P3 = G.FZ_PAIS, k = G.FZ_DRESS && G.FZ_DRESS.key(), L = k && LOOK3[k]; if (!P3 || !L) return null; const r = P3(st, sc, L[0], L[2]); if (!r) return null;
  P3.set(st, sc, L[1], { z0, night: L[0] === 'noche' || L[0] === 'ocaso' }); return r; };
// fondo de festival: colinas, cerezos, torii y farolitos (para que no quede vacío)
const backdrop = (sc, z0 = -6) => { const TH = T(), PT = G.FZ_PARTS; for (let k = 0; k < 7; k++) { const h = mesh(new TH.ConeGeometry(rnd(6, 10), rnd(5, 9), 8), Mt([0x4caf50, 0x66bb6a, 0x2e7d32][k % 3], { flatShading: true })); h.position.set(-24 + k * 8, 2, z0 - 16 - rnd(0, 6)); sc.add(h); }
  const tr = PT.torii(1.4); tr.position.set(0, 0, z0 - 2); sc.add(tr); for (let k = 0; k < 8; k++) { const t = PT.tree(k % 2 === 0, rnd(1.1, 1.5)); t.position.set((k < 4 ? -1 : 1) * (4 + (k % 4) * 2.2), 0, z0 + rnd(-2, 1)); sc.add(t); }
  for (let k = -4; k <= 4; k++) sc.add(lantern(k * 1.5, 3.6 + Math.cos(k * .6) * .3, z0 + 1)); };
const lantern = (x, y, z) => { const l = X().emojiSprite('🏮', 1); l.position.set(x, y, z); return l; };
// ---------- piezas premium de los duelos (kendo, tsunahiki, karuta, daruma otoshi) ----------
const lathe3 = (pts, seg = 40) => { const TH = T(), pos = [], uv = [], idx = [], np = pts.length;
  for (let i = 0; i <= seg; i++) { const a = Math.PI * 2 * i / seg, s = Math.sin(a), c = Math.cos(a); for (let j = 0; j < np; j++) { pos.push(pts[j][0] * s, pts[j][1], pts[j][0] * c); uv.push(i / seg, j / (np - 1)); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < np - 1; j++) { const a = i * np + j, b = a + np, c = b + 1, d = a + 1; idx.push(a, b, d, b, c, d); }
  const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
const rep = (t, x = 1, y = 1) => { t.wrapS = t.wrapT = 1000; t.repeat.set(x, y); return t; };
// madera con veta (tablones opcionales)
const woodTex = (base = '#b98a55', planks = 0, w = 256, h = 256) => X().canvasTex(w, h, (g) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 90; k++) { g.strokeStyle = `rgba(${k % 3 ? '70,40,15' : '255,235,200'},${rnd(.04, .14)})`; g.lineWidth = rnd(.6, 2.4); const y = rnd(0, h), f = rnd(.01, .04), A = rnd(.5, 3); g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x * f + k) * A); g.stroke(); }
  if (planks) { const ph = h / planks; for (let k = 0; k < planks; k++) { g.fillStyle = `rgba(0,0,0,${rnd(0, .08)})`; g.fillRect(0, k * ph, w, ph); g.fillStyle = 'rgba(40,22,8,.55)'; g.fillRect(0, k * ph, w, 2); const x = rnd(20, w - 20); g.fillRect(x, k * ph, 2, ph); } } });
// shinai: cuatro duelas de bambú, sakigawa y nakayui de cuero, tsuru, tsuka blanca, tsuba de cuero y tsubadome
const shinaiP = (L) => { const TH = T(), g = new TH.Group(), bam = Mt(0xe9d394, { roughness: .45 }), lea = Mt(0xf4eddc, { roughness: .8 }), dk = Mt(0x2a1a10, { roughness: .55 }), bl = L - .3;
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, s = mesh(new TH.CylinderGeometry(.019, .027, bl, 6), bam); s.rotation.x = Math.PI / 2; s.position.set(Math.cos(a) * .02, Math.sin(a) * .02, .3 + bl / 2); g.add(s); }
  for (let k = 1; k < 4; k++) { const n = mesh(new TH.TorusGeometry(.045, .007, 5, 12), Mt(0xc9a860)); n.position.z = .3 + bl * k / 4.4; g.add(n); }
  const cap = mesh(new TH.CylinderGeometry(.036, .04, .1, 12), lea); cap.rotation.x = Math.PI / 2; cap.position.z = L - .05; g.add(cap); const capT = mesh(new TH.SphereGeometry(.036, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), lea); capT.rotation.x = Math.PI / 2; capT.position.z = L; g.add(capT);
  const nak = mesh(new TH.CylinderGeometry(.042, .042, .04, 12), lea); nak.rotation.x = Math.PI / 2; nak.position.z = .3 + bl * .74; g.add(nak);
  const tsu = mesh(new TH.CylinderGeometry(.005, .005, L - .14, 4), Mt(0x2b2b33)); tsu.rotation.x = Math.PI / 2; tsu.position.set(0, .043, (L + .14) / 2); g.add(tsu);
  const grip = mesh(new TH.CylinderGeometry(.043, .047, .44, 14), lea); grip.rotation.x = Math.PI / 2; grip.position.z = .05; g.add(grip); const gk = mesh(new TH.TorusGeometry(.045, .009, 6, 14), Mt(0x8a5a30)); gk.position.z = -.16; g.add(gk);
  const tb = mesh(new TH.CylinderGeometry(.12, .12, .026, 22), dk); tb.rotation.x = Math.PI / 2; tb.position.z = .28; g.add(tb); const tbr = mesh(new TH.TorusGeometry(.12, .009, 6, 26), Mt(0x6a4a2a)); tbr.position.z = .28; g.add(tbr);
  const td = mesh(new TH.CylinderGeometry(.05, .05, .03, 14), Mt(0xc0282a)); td.rotation.x = Math.PI / 2; td.position.z = .305; g.add(td); return g; };
// bōgu en su soporte: men con rejilla de metal y futon, dō lacado, tare y kote
const boguP = (himo = 0xc0282a) => { const TH = T(), g = new TH.Group(), navy = Mt(0x1e2742, { roughness: .95 }), navy2 = Mt(0x2a3557, { roughness: .9 }), lac = Mt(0x17120f, { roughness: .22, metalness: .25 }), wood = Mt(0x6b4a2e, { roughness: .7 }), gold = Mt(0xd8b24a, { metalness: .85, roughness: .3 }), silver = Mt(0xc9ccd2, { metalness: .9, roughness: .25 }), lea = Mt(0x5a2f1c, { roughness: .55 }), hm = Mt(himo, { roughness: .7 });
  g.add(mesh(new TH.CylinderGeometry(.045, .055, 1.55, 8), wood, 0, .78, -.05)); g.add(mesh(new TH.BoxGeometry(.8, .07, .55), wood, 0, .035, 0)); g.add(mesh(new TH.BoxGeometry(.78, .05, .05), wood, 0, 1.18, -.05));
  // tare: faldón de 5 placas acolchadas
  for (let k = -2; k <= 2; k++) { const f = mesh(new TH.BoxGeometry(k ? .17 : .22, .34, .05), navy2, k * .19, .62, .17 - Math.abs(k) * .045); f.rotation.y = -k * .32; g.add(f); for (let r = 0; r < 4; r++) g.add(mesh(new TH.BoxGeometry(k ? .16 : .2, .008, .055), Mt(0x7a86a8), k * .19, .5 + r * .075, .17 - Math.abs(k) * .045)); }
  g.add(mesh(new TH.BoxGeometry(.9, .1, .22), navy, 0, .8, .06));
  // dō: peto lacado con mune de cuero y emblema dorado
  const doo = mesh(new TH.SphereGeometry(.4, 28, 16, Math.PI * .08, Math.PI * .84, Math.PI * .34, Math.PI * .36), lac); doo.scale.set(1.05, 1.35, .75); doo.position.set(0, 1.02, -.02); g.add(doo);
  const mune = mesh(new TH.SphereGeometry(.38, 24, 10, Math.PI * .14, Math.PI * .72, Math.PI * .2, Math.PI * .14), lea); mune.scale.set(1.05, 1.35, .75); mune.position.set(0, 1.02, -.02); g.add(mune);
  const mon = mesh(new TH.CylinderGeometry(.06, .06, .02, 20), gold); mon.rotation.x = Math.PI / 2; mon.position.set(0, 1.0, .29); g.add(mon); g.add(mesh(new TH.TorusGeometry(.075, .008, 6, 20), gold, 0, 1.0, .29));
  // men: casco acolchado con rejilla (mengane) y orejeras
  const men = new TH.Group(); men.position.set(0, 1.58, 0); g.add(men);
  const dome = mesh(new TH.SphereGeometry(.24, 24, 14, Math.PI * .75, Math.PI * 1.5, 0, Math.PI * .62), navy); dome.scale.set(1, 1.1, 1.05); men.add(dome);
  const back = mesh(new TH.SphereGeometry(.27, 20, 8, Math.PI * .7, Math.PI * 1.6, Math.PI * .5, Math.PI * .22), navy2); back.scale.set(1.1, 1.6, 1.1); back.position.y = .06; men.add(back);
  for (let k = 0; k < 13; k++) { const y = .17 - k * .032, r = .2 * Math.sqrt(Math.max(.15, 1 - Math.pow((y - .0) / .24, 2))); const bar = mesh(new TH.TorusGeometry(r, .006, 4, 16, Math.PI * .8), silver); bar.rotation.set(-Math.PI / 2, 0, Math.PI * .1); bar.position.y = y; bar.position.z = .02; men.add(bar); }
  const vb = mesh(new TH.TorusGeometry(.2, .011, 5, 20, Math.PI * .95), silver); vb.rotation.y = Math.PI / 2; vb.rotation.z = -Math.PI * .47; vb.position.set(0, -.02, .02); men.add(vb);
  const ring = mesh(new TH.TorusGeometry(.215, .02, 6, 28), lea); ring.scale.set(1, 1.12, 1); ring.position.z = .05; men.add(ring);
  [-1, 1].forEach(s => { const fl = mesh(new TH.BoxGeometry(.05, .36, .26), navy2, s * .25, -.12, -.05); fl.rotation.z = s * .18; men.add(fl); for (let r = 0; r < 4; r++) men.add(mesh(new TH.BoxGeometry(.055, .008, .27), Mt(0x7a86a8), s * (.25 + .01), -.24 + r * .07, -.05));
    const h = mesh(new TH.CylinderGeometry(.012, .012, .55, 5), hm, s * .2, -.2, -.22); h.rotation.z = s * .15; men.add(h); });
  // kote: guantes sobre la base
  [-1, 1].forEach(s => { const kg = new TH.Group(); kg.position.set(s * .2, .14, .15); kg.rotation.y = s * .4; g.add(kg); const cuff = mesh(new TH.CylinderGeometry(.08, .085, .2, 14), navy2); cuff.rotation.x = Math.PI / 2; cuff.position.z = -.1; kg.add(cuff); const hand = mesh(new TH.SphereGeometry(.09, 14, 10), lea); hand.scale.set(1, .8, 1.3); hand.position.z = .06; kg.add(hand); const th = mesh(new TH.SphereGeometry(.035, 8, 6), lea); th.position.set(s * .08, .02, .06); kg.add(th); });
  return g; };
// tsuna: cuerda de paja torcida en tres cabos, puntas deshilachadas
const tsunaP = (len = 8) => { const TH = T(), B = G.FZ_FX2.B(), n = Math.round(len / .07), R = .045;
  for (let s = 0; s < 3; s++) { let prev = null; for (let k = 0; k <= n; k++) { const x = -len / 2 + k * len / n, a = x * 7 + s * 2.094, p = [x, Math.cos(a) * R, Math.sin(a) * R]; if (prev) B.seg(prev, p, .05, 0, [0xd8b77c, 0xc9a266, 0xe2c590][s], 'cyl'); prev = p; } }
  [-1, 1].forEach(sd => { for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28; B.seg([sd * len / 2, Math.cos(a) * .045, Math.sin(a) * .045], [sd * (len / 2 + .2 + rnd(0, .12)), Math.cos(a) * .11 + rnd(-.04, .02) - .05, Math.sin(a) * .11], .011, 0, 0xe8d2a0, 'cyl'); } B.add('cyl12', sd * (len / 2 - .06), 0, 0, .15, .1, .15, 0xc0282a, 0, 0, Math.PI / 2); B.add('cyl12', sd * (len / 2 - .17), 0, 0, .14, .05, .14, 0xf6f1e6, 0, 0, Math.PI / 2); });
  const g = new TH.Group(); g.add(B.mesh({ noise: .12, m: { flatShading: false, roughness: .95 } })); return g; };
// moño kōhaku (rojo y blanco) con shide de papel: marca el centro de la cuerda
const kohakuP = () => { const TH = T(), g = new TH.Group(), red = Mt(0xd21f2b, { roughness: .45 }), wh = Mt(0xfaf7f0, { roughness: .5 });
  [-1, 1].forEach(s => { const l = mesh(new TH.TorusGeometry(.12, .035, 8, 22), s < 0 ? red : wh); l.scale.set(1.1, .62, .45); l.position.set(s * .14, .07, .07); l.rotation.z = s * .25; g.add(l);
    const t = mesh(new TH.BoxGeometry(.08, .42, .018), s < 0 ? wh : red); t.position.set(s * .07, -.2, .07); t.rotation.z = s * .22; g.add(t); });
  g.add(mesh(new TH.SphereGeometry(.07, 14, 10), red, 0, .05, .08));
  for (let k = 0; k < 4; k++) g.add(mesh(new TH.BoxGeometry(.11, .1, .01), wh, (k % 2 ? .05 : -.05), -.12 - k * .1, -.06)); return g; };
// carta de karuta (torifuda): papel washi, marco verde con filete dorado, kana en círculo rojo, dibujo y palabra
const KAR_GL = { '🌸': 'sakura', '🗻': 'yama', '🐟': 'fish', '🍵': 'tea', '🐱': 'cat', '🐶': 'dog', '🌙': 'moon', '☀️': 'sun', '🍙': 'onigiri', '🎋': 'bamboo', '⛩️': 'torii', '🐉': 'dragon', '🌊': 'wave', '🍎': 'apple' };
const KAR_KANA = { sakura: 'さくら', yama: 'やま', sakana: 'さかな', ocha: 'おちゃ', neko: 'ねこ', inu: 'いぬ', tsuki: 'つき', hi: 'ひ', onigiri: 'おにぎり', take: 'たけ', torii: 'とりい', 'ryū': 'りゅう', umi: 'うみ', ringo: 'りんご' };
const KAR_CV = {}, JFONT = '"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif';
const karCanvas = (W) => { if (KAR_CV[W[0]]) return KAR_CV[W[0]]; const c = document.createElement('canvas'); c.width = 200; c.height = 280; const g = c.getContext('2d'), kana = KAR_KANA[W[1]] || W[1];
  const gr = g.createLinearGradient(0, 0, 200, 280); gr.addColorStop(0, '#fffaf0'); gr.addColorStop(1, '#f1e6cc'); g.fillStyle = gr; g.fillRect(0, 0, 200, 280);
  for (let k = 0; k < 60; k++) { g.strokeStyle = `rgba(150,120,70,${rnd(.05, .14)})`; g.lineWidth = rnd(.5, 1.2); const x = rnd(0, 200), y = rnd(0, 280); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + rnd(-14, 14), y + rnd(-6, 6), x + rnd(-24, 24), y + rnd(-10, 10)); g.stroke(); }
  g.lineWidth = 12; g.strokeStyle = '#1f5e3a'; g.strokeRect(6, 6, 188, 268); g.lineWidth = 2.5; g.strokeStyle = '#c9a24a'; g.strokeRect(15, 15, 170, 250);
  const gl = G.FZ_GLYPHTEX && G.FZ_GLYPHTEX(KAR_GL[W[0]]); if (gl && gl.image) { g.save(); g.shadowColor = 'rgba(0,0,0,.18)'; g.shadowBlur = 6; g.shadowOffsetY = 3; g.drawImage(gl.image, 38, 62, 124, 124); g.restore(); }
  g.fillStyle = '#c0282a'; g.beginPath(); g.arc(44, 44, 23, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = '#7a1218'; g.stroke(); g.fillStyle = '#fff'; g.font = `900 28px ${JFONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(kana[0], 44, 46);
  g.fillStyle = '#2a1d14'; g.font = `900 ${kana.length > 3 ? 26 : 32}px ${JFONT}`; g.fillText(kana, 100, 222); g.font = '700 15px system-ui,sans-serif'; g.fillStyle = '#7a5a3a'; g.fillText(W[1], 100, 250);
  return (KAR_CV[W[0]] = c); };
const KAR_URL = {}; const karUrl = (W) => KAR_URL[W[0]] || (KAR_URL[W[0]] = karCanvas(W).toDataURL('image/png'));

// ===================== DUELO 1) Kendo: reflejos =====================
DUEL.kendo = { noFace: true, n: 'Duelo de Kendo', e: '🎋', d: 'Frente a frente con espadas de bambú. Espera el golpe del tambor y el grito «¡MEN!». El primero que toque gana el punto. Si tocas antes, pierdes el punto. Gana quien llegue a 2.', how: () => '👆 Toca al oír ¡MEN!',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, P } = await duelScene(S0, ['#f7e1b5', '#f4d9a8', '#e8c28a'], 0xa8a49a, 2.3, { d: 7.8, h: 1.7, y: 1.2 });
    // shiaijō: tarima de tablones encerados con cinta blanca, líneas de salida y marca del centro; bōgu en soportes y estante de shinai
    { const fl = mesh(new TH.BoxGeometry(9, .06, 4), [Mt(0x8a5a30), Mt(0x8a5a30), new TH.MeshStandardMaterial({ map: rep(woodTex('#c9965c', 8, 512, 512), 2, 1), roughness: .35, metalness: .05 }), Mt(0x8a5a30), Mt(0x7a4e28), Mt(0x7a4e28)]); fl.position.y = .03; fl.receiveShadow = true; sc.add(fl);
      const tape = Mt(0xf8f6ef, { roughness: .6 }), tp = (w, d, x, z, r = 0) => { const t = mesh(new TH.BoxGeometry(w, .008, d), tape, x, .064, z); t.rotation.y = r; t.castShadow = false; sc.add(t); };
      tp(8.4, .07, 0, -1.7); tp(8.4, .07, 0, 1.7); tp(.07, 3.47, -4.2, 0); tp(.07, 3.47, 4.2, 0); [-1, 1].forEach(sd => tp(.06, .6, sd * 1.05, 0)); tp(.32, .05, 0, 0, .8); tp(.32, .05, 0, 0, -.8);
      [[-4.2, -1.7], [4.2, -1.7], [-4.2, 1.7], [4.2, 1.7]].forEach(([x, z], k) => { tp(.36, .07, x - Math.sign(x) * .18, z); });
      [[-1, 0xc0282a], [1, 0xf4f1ea]].forEach(([sd, hc]) => { const b = boguP(hc); b.position.set(sd * 3.7, .06, -2.6); b.rotation.y = -sd * .35; sc.add(b); });
      const rack = new TH.Group(); rack.position.set(0, .06, -3.1); sc.add(rack); const rw = Mt(0x5a3a20, { roughness: .6 }); [-1, 1].forEach(sd => rack.add(mesh(new TH.BoxGeometry(.08, 1.25, .08), rw, sd * .9, .62, 0))); [.35, 1.15].forEach(y => rack.add(mesh(new TH.BoxGeometry(1.95, .07, .1), rw, 0, y, 0)));
      for (let k = 0; k < 5; k++) { const sh = shinaiP(1.2); sh.rotation.x = -Math.PI / 2 + .12; sh.position.set(-.7 + k * .35, .2, .1); rack.add(sh); }
      // cuerda con farolitos entre dos postes (antes flotaban en el aire)
      [-6.4, 6.4].forEach(x => sc.add(mesh(new TH.CylinderGeometry(.08, .1, 4, 8), Mt(0x5a3a20), x, 2, -3)));
      const cord = mesh(new TH.CylinderGeometry(.015, .015, 12.8, 5), Mt(0x2a1a10), 0, 3.78, -3); cord.rotation.z = Math.PI / 2; sc.add(cord); for (let k = -3; k <= 3; k++) sc.add(lantern(k * 1.8, 3.4, -3)); }
    // tasuki: cinta roja (aka) y blanca (shiro) atada a la espalda de cada luchador
    P.forEach((p, i) => { const bx = new TH.Box3().setFromObject(p.mon), h = bx.max.y - bx.min.y, rib = new TH.Group(), m = Mt(i ? 0xf6f3ea : 0xd21f2b, { roughness: .5 });
      [-1, 1].forEach(s => { const t = mesh(new TH.BoxGeometry(.05, .5, .012), m, 0, -.25, s * .05); t.rotation.x = s * .18; rib.add(t); const l = mesh(new TH.TorusGeometry(.06, .02, 6, 14), m, 0, .02, s * .07); l.rotation.y = Math.PI / 2; l.scale.set(1, .7, 1); rib.add(l); });
      const bk = Math.min((bx.max.x - bx.min.x) / 2, .3); rib.position.set(p.mon.position.x + (i ? bk : -bk), bx.min.y + h * .5, p.mon.position.z); sc.add(rib); p.mon.attach(rib); });
    // shinai de verdad (Mario 2026-12-17: el palo atravesaba a los personajes): va en las manos, frente al cuerpo, y el golpe se detiene en el men (la cabeza) del rival
    const L = 1.25, HY = .78, HZ = .46;
    const shinai = () => shinaiP(L); // cuatro duelas de bambú, cuero y tsuba (premium)
    P.forEach((p, i) => { const g = shinai(); sc.add(g); p.sw = g; p.ang = .35; p.side = 0; });
    // cada cuadro: la espada sigue al luchador y apunta al rival (ang = qué tan alzada, side = desviada a un lado)
    const swUpd = () => P.forEach((p, i) => { const dir = i ? -1 : 1, m = p.mon.position; p.sw.position.set(m.x + dir * HZ, m.y + HY, m.z + .12 * dir); p.sw.rotation.set(0, 0, 0, 'YXZ'); p.sw.rotation.y = dir * Math.PI / 2 + p.side * dir; p.sw.rotation.x = -p.ang; });
    P.forEach(p => p.sw.rotation.order = 'YXZ'); st.upd.push(swUpd); swUpd();
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); let state = 'show', times;
    // Las fichas se mueven a 0,8 de velocidad. El cronómetro del reflejo,
    // la entrada de mando y el rival miden todos en milisegundos sin dilatar.
    const reloj = relojDuelo({pace:1}), plano = planoTorneo(st,3.47,7.8,1.7,1.2);
    const calma = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const vela = new TH.Mesh(new TH.RingGeometry(.83,1.26,22,1,0,1.12),
      new TH.MeshBasicMaterial({color:0xffeb9c,side:TH.DoubleSide,transparent:true,depthWrite:false}));
    vela.visible=false; sc.add(vela); plano();
    const tap = i => {
      const p = P[i]; if (state === 'show' || p.done || window.kPause?.paused) return;
      p.done = true;
      if (state === 'wait') {
        p.foul = true; C.sfx.lose(); tg.set(i, 'Falta · antes de la señal'); tg.place(); aviso(i,'Falta','alto');
      } else {
        const cuando = p.cpu ? times[i] : reloj.leer();
        if (cuando > 1.1) { p.done = false; return; }
        p.t = Math.round(1000 * cuando); aviso(i,'¡MEN!','bien');
      }
    };
    const off = C.pads(S0.pl, 'tap', tap), aviso = G.FZ_AVISO_DUELO(S0);
    // El amago levanta las puntas del shinai, pero nunca enciende la señal.
    // Cada salida arranca desde la misma guardia, incluso tras una doble falta.
    const espera = (seconds,amago=false) => F.runLoop(st, t => {
      plano(); tg.place();
      const fin = t>=seconds || P.some(p=>p.foul);
      const u = Math.min(1, t/(amago ? .48:seconds)), gesto = Math.sin(Math.PI*u);
      for (const p of P) p.ang = fin || calma ? .35 : .35 + gesto*gesto*(amago ? .32:.08);
      return fin;
    });
    P.forEach((_,i) => aviso(i,'Espera')); await C.countdown();
    let sinPunto = 0;
    while (P[0].pts < 2 && P[1].pts < 2) {
      P.forEach((p, i) => { p.done = false; p.foul = false; p.t = null; tg.set(i, p.pts + ' / 2'); aviso(i,'Espera'); });
      // Tras un empate se repite la señal sin volver a lanzar un amago.
      tg.place(); state = 'wait'; await espera(sinPunto ? rnd(1.1, 2.2) : rnd(1.3, 3.6));
      if (!sinPunto && !P.some(p => p.foul) && ((st.edicion==='d:kendo') || Math.random() < .4)) {
        C.tone(330, 0, .12, 'sine', .1); C.banner('Espera…', 500);
        P.forEach((p, i) => { if (p.cpu && Math.random() < G.FZ_P(p.cpu, .08)) tap(i); });
        await espera(rnd(.7, 1.5),true);
      }
      if (!P.some(p => p.foul)) {
        if (P.some(p=>p.pts===1)) st.toma?.preparar?.(1800);
        state = 'go'; reloj.marcar(0);
        // Destello en los dos cascos justo al abrir la guardia. El amago
        // nunca usa la señal dorada ni el mismo sonido que la orden.
        P.forEach((p,i) => {
          tg.set(i, '<b style="background:#ffe06e;color:#472341;padding:1px 6px;border-radius:9px">¡MEN!</b>');
          st.burst(p.mon.position.clone().setY(1.55), ['#ffe174','#fffde4'], 6, { spd:1.6, life:260, size:.15 });
        });
        tg.place(); Z().drum(300); C.banner('<b class="big">¡MEN!</b>', 600, 'cd');
        times = P.map((p,i) => { aviso(i,'¡MEN!','ya'); return p.cpu ? G.FZ_T(p.cpu,rnd(.3,.56)) : Infinity; });
        await F.runLoop(st, sim => {
          const t=sim/(st.pace || 1);
          plano(); reloj.marcar(t);
          times.forEach((when,i) => { if (t >= when && when <= 1.1) tap(i); });
          return P.every(p => p.done) || t >= 1.1;
        });
      }
      state = 'show';
      P.forEach((p,i) => { if (!p.foul) aviso(i, p.t == null ? 'Espera' : p.t + ' ms', p.done ? 'bien' : 'espera'); });
      const doble = P.every(p=>p.foul), falta = P.findIndex(p=>p.foul);
      const w = doble ? -1 : falta >= 0 ? 1-falta : primero(P[0].t ?? Infinity, P[1].t ?? Infinity);
      if (w < 0) {
        const motivo = doble ? 'Doble falta' : P[0].t == null ? 'Nadie tocó' : '¡Al mismo tiempo!';
        if (++sinPunto >= 3) { await C.banner('Tres rondas sin punto · Fin del duelo', 1100); break; }
        await C.banner(motivo + ' · Repetimos', 950);
        continue;
      }
      sinPunto = 0;
      const p = P[w], q = P[1 - w], x0 = p.mon.position.x, dir = w ? -1 : 1;
      P.forEach((p,i)=>st.grada?.dar(i,i===w?'triunfo':'pena'));
      P[w].pts++; G.FZ_OIDO?.marcador?.(P, 'pts');
      P.forEach((r,i) => {
        const txt = r.foul ? 'Antes' : r.t == null ? 'Sin golpe' : r.t + ' ms';
        tg.set(i, '<b>' + txt + '</b>');
      });
      tg.place();
      // Una salida en falso concede el punto sin representar un golpe que
      // nadie ejecutó. El tanteo se actualiza antes de preparar el siguiente.
      if (q.foul) {
        tg.set(w,'Punto · '+p.pts+' / 2'); tg.place();
        await C.banner('Salida anticipada<small>El rival gana un punto</small>',900);
        continue;
      }
      // El paso, la flexión del bambú y la retirada ocupan los mismos 1050 ms.
      const y0 = p.mon.position.y, hitAng = Math.asin(Math.min(.9, (1.38 - HY) / L)), reach = HZ + L * Math.cos(hitAng) - .18, x1 = q.mon.position.x - dir * reach;
      const foco = new TH.Vector3((x1 + q.mon.position.x)*.5, 1.02, 0);
      if (p.pts === 2) st.toma?.preparar?.();
      await F.instante(st, 1050, {
        cuando:p.pts === 2, foco, giro:-dir*.19, elevacion:.12,
        pico:.36, salida:.55, distancia:.64, ancho:1.65, alto:1.48, tags:tg
      }, async cine => {
        await st.tween(150, k => { p.ang = .35 + (1.9 - .35) * k; q.side = .55 * k; q.ang = .35 - .45 * k; });
        await st.tween(170, k => {
          p.mon.position.x = x0 + (x1 - x0) * k;
          p.mon.position.y = y0 + .055 * Math.sin(k * Math.PI);
          p.ang = 1.9 + (hitAng - 1.9) * k;
          // Estela corta trazada en torno a la empuñadura y dirigida hacia la hoja.
          vela.visible = !calma && k>0 && k<1;
          vela.position.set(p.mon.position.x + dir * HZ,p.mon.position.y + HY,.12 * dir);
          vela.rotation.set(0,dir<0 ? Math.PI : 0,p.ang,'YXZ');
          vela.geometry.setDrawRange(0,6*Math.ceil(22*k));
          vela.material.opacity = .62*Math.sin(Math.PI*k);
        });
        vela.visible=false;
        const margen=q.t==null ? null : q.t-p.t;
        // Los rivales ven por cuánto se decidió el punto antes de la retirada.
        if (margen>0) { tg.set(w,'Por '+margen+' ms'); tg.place(); }
        G.FZ_TRAZO?.(st,q.mon.position.clone().setY(1.45),'corte',0xffbd39,.89,false,dir*.42);
        if (p.pts===2) st.toma?.destacar?.('¡Men!',p.t+' ms de reacción',q.mon.position.clone().setY(1.42),6);
        G.FZ_JUGO?.golpe(q.mon.position.clone().setY(1.45), 1.1, 0xffbd39);
        C.sfx.hit(); Z().drum && Z().drum(160); st.burst(q.mon.position.clone().setY(1.45), ['#fff', '#ffd45a'], 18, { spd: 4 }); act(q.mon, 'fall', 1.4); q.mon.userData.hitK = 1; C.banner('<b class="big">¡MEN!</b>', 450, 'cd');
        if (cine) await st.tween(350, (_, t) => { p.ang = hitAng + .11*Math.sin(t*Math.PI)*(1-t); });
        else await sleep(350);
        await st.tween(380, k => {
          p.mon.position.x = x1 + (x0 - x1)*k;
          p.ang = hitAng + (.35 - hitAng)*k;
          q.side = .55*(1-k); q.ang = -.1 + .45*k;
        });
      });
      if (p.pts < 2) act(p.mon, 'cheer', .8);
      const diferencia=q.t==null ? '' : ' · +' + (q.t-p.t) + ' ms';
      if(diferencia) tg.set(1-w, q.t + ' ms' + diferencia);
      tg.set(w, 'Punto · ' + p.pts + ' / 2'); tg.place();
      if (P[w].pts < 2) await sleep(1000);
    }
    off(); const ku = st.upd.indexOf(swUpd); if (ku >= 0) st.upd.splice(ku, 1);
    // Las espadas bajan antes de girarse hacia la cámara.
    const recoger = k => P.forEach(p => {
      p.sw.rotation.x = -.35 * (1 - k);
      p.sw.position.y = HY + (.12 - HY) * k;
    });
    try { return await cierre('kendo', st, P, 1300, { tags:tg, recoger, elevacion:.27 }); }
    finally { tg.rm(); } } };

// ===================== DUELO 2) Tsunahiki: jalar la cuerda =====================
// Al cambiar de orientación (o al tirar de la cuerda) respetar el ancho
// de las dos siluetas. La Stage ya añade distancia en vertical.
const planoTorneo = (st, ancho, fondo, alto, centro) => {
  const at = new (T().Vector3)(0,centro,0);
  let aspecto, seguimiento = 0;
  return (desvio=0,dt=0) => {
    if (aspecto !== st.cam.aspect) {
      aspecto = st.cam.aspect;
      const margen = ancho/(aspecto*Math.tan(st.cam.fov*Math.PI/360));
      st.look(at, Math.max(fondo, margen/(st.portrait?1.3:1)), alto);
      st.camP.copy(st.camT);
    }
    if (!desvio && !seguimiento) return;
    seguimiento += (desvio-seguimiento)*(1-Math.exp(-5*dt));
    at.x = st.camAt.x = st.camT.x = seguimiento;
  };
};
// Ritmo compartido de arranque, descanso y esprint. El promedio sigue
// dependiendo de la dificultad. No se modifica por ir ganando o perdiendo.
const ritmoSoga = t => t < 2 ? .84 : t < 5 ? 1.06 : t < 8 ? .91 : t < 10 ? 1.02 : 1.18;
DUEL.cuerda = { n: 'Tsunahiki', e: '🪢', d: 'Jalen la cuerda del festival. Toca lo más rápido que puedas para traer la cinta roja a tu lado. Cuando se lea «¡Aguanta!», suelta el botón: quien tire resbala. Al ver «¡AHORA!», el primero en tirar da un gran jalón. 12 segundos.', how: () => '👆 Toca rápido',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, P } = await duelScene(S0, ['#9fd3ff', '#d7efff', '#fff4d6'], 0x8fbf6a, 2.6, { d: 9.2, h: 1.9, y: 1.1 });
    // tsuna de paja torcida y moño kōhaku al centro (antes un cilindro liso y una caja roja)
    const rope = tsunaP(8); rope.position.y = .9; sc.add(rope); const rib = kohakuP(); rib.position.y = .9; sc.add(rib);
    // Las marcas de cal se hundían en la lona. Estampar el campo y las dos metas
    // en la misma superficie evita depender de la precisión del búfer de profundidad.
    const yard = 80, width = 9.6;
    const mat = C.canvasTex(768,224,(g,w,h) => {
      const bg = g.createLinearGradient(0,0,0,h);
      bg.addColorStop(0,'#bb773d'); bg.addColorStop(.4,'#edbe7d'); bg.addColorStop(1,'#c18147');
      g.fillStyle = bg; g.fillRect(0,0,w,h);
      g.fillStyle = '#fff5c529';
      for (let v=0;v<h;v+=4) g.fillRect(0,v,w,1);
      g.fillStyle = '#6c402f'; g.fillRect(0,0,w,12); g.fillRect(0,h-12,w,12);
      g.strokeStyle = '#fff0ad'; g.lineWidth = 2; g.strokeRect(4,6,w-8,h-12);
      for (const s of [-1,1]) {
        const paint = C.COLS[s===1 ? 1 : 0];
        g.save(); g.translate(w/2,h/2); g.scale(s,1);
        g.fillStyle = paint; g.fillRect(2*yard,12-h/2,9,h-24);
        g.fillRect(0,h/2-27,2*yard,19);
        g.fillStyle = '#fff3ce'; g.fillRect(2*yard-5,12-h/2,5,h-24);
        g.beginPath(); g.moveTo(2*yard-17,82); g.lineTo(2*yard+12,82);
        g.lineTo(2*yard,60); g.fill();
        for (let i=0;i<10;i++) g.fillRect(i*16,86,2,i%5===0 ? 13 : 7);
        // Los dos galones apuntan a la meta de cada equipo.
        g.lineWidth = 9; g.lineJoin = 'round'; g.strokeStyle = paint;
        for (const k of [3.9,4.18]) {
          g.beginPath(); g.moveTo(k*yard,-28); g.lineTo(k*yard+18,0); g.lineTo(k*yard,28); g.stroke();
        }
        g.restore();
      }
      g.fillStyle = '#fff8de'; g.fillRect(w/2-3,10,6,h-20);
    });
    mat.anisotropy = 4;
    const pad = mesh(new TH.BoxGeometry(width,.02,2.8), Mt(0xffffff,{map:mat,roughness:1}),0,.005,0);
    pad.castShadow = false; sc.add(pad);
    const markerMap = C.canvasTex(96,96,g => {
      g.lineWidth = 8; g.strokeStyle = '#4f2432'; g.fillStyle = '#ffdb55';
      g.beginPath(); g.moveTo(48,5); g.lineTo(89,79); g.lineTo(7,79); g.closePath(); g.fill(); g.stroke();
    });
    const marker = mesh(new TH.PlaneGeometry(.39,.44), new TH.MeshBasicMaterial({
      map:markerMap,alphaTest:.5
    }),0,.023,1.16);
    marker.rotation.x = -Math.PI/2; marker.castShadow = false; sc.add(marker);
    {
      [[-1, 0], [1, 1]].forEach(([sd, i]) => { const c = col(i), pole = new TH.Group(); pole.position.set(sd * 2, 0, -1.6); sc.add(pole); const bam = Mt(0x7d9a3a, { roughness: .5 });
        pole.add(mesh(new TH.CylinderGeometry(.04, .05, 2.6, 8), bam, 0, 1.3, 0)); for (let k = 1; k < 5; k++) pole.add(mesh(new TH.CylinderGeometry(.055, .055, .04, 8), Mt(0x5f7a2a), 0, k * .55, 0));
        const fl = mesh(new TH.BoxGeometry(.55, 1.3, .03), Mt(c, { roughness: .6 }), -sd * .33, 1.75, 0); pole.add(fl); pole.add(mesh(new TH.BoxGeometry(.06, 1.3, .035), Mt(0xffffff), -sd * .07, 1.75, 0)); { const bar = mesh(new TH.CylinderGeometry(.015, .015, .66, 5), bam, -sd * .33, 2.42, 0); bar.rotation.z = Math.PI / 2; pole.add(bar); }
        const tw = mesh(new TH.CylinderGeometry(.26, .26, .5, 14), Mt(0xc9a76a, { roughness: 1 }), sd * .6, .25, -.2); tw.rotation.z = Math.PI / 2; pole.add(tw); [-.18, 0, .18].forEach(dx => { const r = mesh(new TH.TorusGeometry(.265, .02, 5, 16), Mt(0x6a4a2a), sd * .6 + dx, .25, -.2); r.rotation.y = Math.PI / 2; pole.add(r); }); }); }
    // La soga pasa por delante de las manos, a la altura del pecho.
    rope.position.set(0,.67,.22);
    rib.position.copy(rope.position);
    const pulso = document.createElement('div');
    pulso.style.cssText = 'position:absolute;z-index:6;pointer-events:none;left:50%;top:24%;transform:translate(-50%,-50%);width:min(68vw,355px);background:linear-gradient(180deg,#43345b,#231d3d);border-radius:24px;border:2px solid #f9d88d;box-shadow:0 4px 8px #18082066;padding:8px 14px;color:#fff6d9;font:900 clamp(14px,2.2vmin,18px)/1.2 system-ui';
    pulso.innerHTML = '<div style="display:flex;justify-content:space-between"><b>0</b><span>Tirones</span><b>0</b></div>' +
      '<div style="position:relative;margin:7px 5px 3px;height:10px;border-radius:8px;background:linear-gradient(90deg,' + C.COLS[0] + ',#fff3bf 50%,' + C.COLS[1] + ')"><i style="display:block;position:absolute;left:50%;width:2px;height:16px;top:-3px;background:#fff"></i><em style="position:absolute;top:50%;left:50%;width:14px;height:14px;border:3px solid white;box-shadow:0 0 0 2px #2f1637;transform:translate(-50%,-50%) rotate(45deg);border-radius:4px;background:#ffb022"></em></div>';
    document.getElementById('fzov').appendChild(pulso);
    const totales = pulso.querySelectorAll('b'), avance = pulso.querySelector('em');
    const titulo = pulso.querySelector('span'), plano = planoTorneo(st,4.12,8.45,2.12,1.1);
    plano();
    totales.forEach((v,i) => {
      if (st.grada) {
        const lado=document.createElement('span');
        v.replaceWith(lado); lado.append(v); st.grada.colocar(i,lado);
        lado.style.cssText='display:flex;align-items:center;gap:4px;flex-direction:'+(i?'row-reverse':'row');
      }
      v.style.cssText = 'background:'+C.COLS[i]+';min-width:2.6em;border-radius:10px;text-align:center;color:#fff;text-shadow:0 1px 3px #211435';
    });
    let anuncio = '', signo = 0, ultimoTiron;
    // Dos veces por ronda los dos equipos clavan los pies. Tirar en «¡Aguanta!» resbala (con un margen
    // para soltar el botón); el primero que tira en «¡AHORA!» gana cuatro de golpe.
    const pausas = [rnd(2.6,3.6), rnd(6,6.9)].map(t => ({ t, ya:t+rnd(1.15,1.55), fin:0 }));
    const MARGEN = .4, JALON = 4; let pausa = null;
    // Si los dos tiran casi a la vez (60 ms), el jalón vale para ambos: nadie gana por ir primero en la lista.
    const PAREJO = .06; let primero = null;
    const llega = i => primero && primero.i !== i && elapsed - primero.t <= PAREJO;
    const senal = (ventaja,t) => {
      const texto = pausa ? (t<pausa.ya ? '¡Aguanta!' : '¡AHORA!') : (st.edicion==='d:cuerda') && t>=9 ? '¡Tirón doble!' : Math.abs(ventaja)>=18 ? '¡Casi en la meta!' : t >= 9 ? '¡Último esfuerzo!' : !ventaja ? 'Tirones iguales' :
        ventaja>0 ? 'Ventaja +' + ventaja + '   ›' : '‹   Ventaja +' + (-ventaja);
      if (anuncio !== texto) { titulo.textContent = anuncio = texto; titulo.style.color = pausa ? (t<pausa.ya ? '#ff9a8a' : '#9dffb0') : t>=9 || Math.abs(ventaja)>=18 ? '#ffdb6b' : '#fff6d9'; }
      if (Math.abs(ventaja)>=3 && signo !== Math.sign(ventaja)) {
        const remontada = signo !== 0;
        signo = Math.sign(ventaja);
        if (remontada) {
          G.FZ_TRAZO?.(st,rib.position,'abanico',C.COLS[signo>0?1:0],.91,false,signo>0?0:Math.PI);
          st.grada?.dar(signo>0?1:0,'triunfo');
        }
        if (remontada) st.burst(rib.position,[C.COLS[signo>0?1:0],'#ffdd82'],8,{spd:2,life:360});
      }
    };
    let x = 0, pulls = 0, done = true, elapsed = 0;
    const tap = i => {
      const p = P[i];
      if (done || window.kPause?.paused || elapsed - p.lastPull < .07) return;
      let tiron = (st.edicion==='d:cuerda') && elapsed>=9 ? 2 : 1;
      if (pausa && elapsed < pausa.ya) {
        if (elapsed < pausa.t + MARGEN || p.resbala === pausa) return;
        // Un solo resbalón por pausa: no se castiga cada toque.
        const cede = Math.min(2,p.count); p.resbala = pausa; p.lastPull = elapsed;
        pulls += i ? -cede : cede; p.count -= cede; totales[i].textContent = p.count;
        st.grada?.dar(i,'pena'); aviso(i,'¡Resbalas!','alto'); C.tone(260,0,.22,'sine',.06,120);
        G.FZ_JUGO?.piso(new TH.Vector3(p.mon.position.x,.05,.3),.7,0xe0b377,.4);
        return;
      }
      const parejo = !pausa && llega(i), jalon = parejo || pausa && elapsed >= pausa.ya;
      if (jalon) {
        tiron = JALON;
        if (parejo) primero = null; else { primero = { i, t:elapsed }; pausa.fin = 1; pausa = null; aviso(1-i,'¡Tira!'); }
        const lado = i ? 1 : -1, q = P[1-i];
        st.grada?.dar(i,'triunfo');
        G.FZ_JUGO?.golpe(rib.position,1.2,C.COLS[i]); G.FZ_JUGO?.freno(60); G.FZ_CAMFX?.kick?.(.9,260);
        G.FZ_JUGO?.piso(new TH.Vector3(q.mon.position.x+lado*.3,.05,.3),1,0xe0b377,.5);
        C.tone(330,0,.16,'triangle',.08,660);
      }
      p.lastPull = elapsed; pulls += i ? tiron : -tiron; p.pull = jalon ? .3 : .19;
      p.count += tiron; totales[i].textContent = p.count;
      if (!jalon) st.grada?.dar(i,Math.abs(pulls)<=1?'atento':(i?pulls:-pulls)>0?'alegria':'susto');
      aviso(i,jalon ? '¡Gran jalón! +'+JALON : elapsed > 9 ? '¡Final! ' + p.count : '¡Tira! ' + p.count,'ya');
      // El tono de la cuerda sigue la tensión y avisa de la remontada.
      C.tone(220 + Math.abs(pulls) * 12, 0, .05, 'sine', .04);
    };
    const off = C.pads(S0.pl, 'tap', tap), aviso = G.FZ_AVISO_DUELO(S0);
    const ck = F.clock(12);
    P.forEach((p,i) => { aviso(i,'¡Tira!'); p.count = p.acc = 0; p.lastPull = -1; p.rate = G.FZ_K(p.cpu,'f',rnd(5.4,6.8)); });
    await C.countdown(); done = false;
    await F.runLoop(st, (t, dt) => {
      const paso = Math.max(0,Math.min(dt,12-(t-dt)));
      elapsed = Math.min(t,12); ck.set(elapsed);
      if (Math.abs(pulls)>=12 && Math.abs(pulls)<23) st.toma?.preparar?.(350);
      const viene = pausas.find(q => !q.fin && elapsed>=q.t && elapsed<q.ya+1.4);
      if (viene !== (pausa||undefined)) {
        pausa = viene || null;
        if (pausa) {
          P.forEach((p,i) => { aviso(i,'¡Aguanta!','alto'); p.acc = 0;
            // La compu a veces no suelta a tiempo y reacciona como una persona.
            p.falla = p.cpu && Math.random() > G.FZ_K(p.cpu,'g',.72); p.reaccion = pausa.ya + G.FZ_K(p.cpu,'b',rnd(.26,.44)); });
          C.tone(196,0,.28,'triangle',.07,147);
        } else P.forEach((p,i) => aviso(i,'¡Tira!'));
      }
      if (pausa && elapsed>=pausa.ya && !pausa.suena) { pausa.suena = 1; P.forEach((p,i) => aviso(i,'¡AHORA!','ya')); C.tone(784,0,.2,'triangle',.09,1046); }
      P.forEach((p, i) => { if (pausa) { if (p.cpu && (p.falla ? elapsed>=pausa.t+.55 && p.resbala!==pausa || elapsed>=p.reaccion : elapsed>=p.reaccion)) tap(i); return; }
        if (p.cpu && llega(i) && elapsed>=p.reaccion) { tap(i); return; }
        if (p.cpu && (p.acc += p.rate*paso*ritmoSoga(elapsed-paso*.5)) >= 1) { p.acc--; tap(i); } });
      senal(pulls,elapsed);
      x += (Math.max(-1,Math.min(1,pulls*.045)) - x) * (1 - Math.exp(-24*dt));
      plano(x*1.48,dt);
      marker.position.x = rib.position.x = rope.position.x = x * 2;
      // El lado que gana terreno rellena la distancia desde el centro.
      const toma=Math.round((50+x*50)*4)/4;
      const fondo=avance.parentElement;
      if (toma!==ultimoTiron) {
        ultimoTiron=toma;
        fondo.style.background='linear-gradient(90deg,#19162f '+Math.min(50,toma)+'%,'
        +C.COLS[x>0?1:0]+' '+Math.min(50,toma)+'% '+Math.max(50,toma)+'%,#19162f '+Math.max(50,toma)+'%)';
        avance.style.left=toma+'%';
      }
      rib.rotation.z = .16 * ((P[0].pull || 0) - (P[1].pull || 0)) / .19;
      marker.scale.setScalar(1 + Math.max(0, Math.abs(x) - .68) * 1.5);
      P.forEach((p, i) => { p.mon.position.x = (i ? 2.6 : -2.6) + x * 2; p.pull = Math.max(0,(p.pull || 0) - dt);
        const lean = Math.sin(Math.PI * p.pull / .19);
        const resiste = Math.max(0,x*(i?-1:1));
        p.mon.rotation.z = (i ? -1 : 1) * (.08 + lean * .105 + resiste*.075) * (pausa ? 1.5 : 1);
        totales[i].style.transform = 'scale(' + (1+.095*lean) + ')';
        p.mon.position.y = .015 - lean*.012; }); return t >= 12 || Math.abs(pulls) * .045 >= 1; });
    if (pulls) st.toma?.destacar?.('¡Último tirón!',P[0].count+' a '+P[1].count+' tirones',rib.position);
    done = true; ck.rm(); off(); pulso.remove();
    for (const p of P) p.mon.rotation.z = 0;
    const w = pulls === 0 ? await precision(S0,P) : pulls > 0 ? 1 : 0;
    if (w >= 0) { P[w].pts = 1; C.sfx.fan(); }
    const recoger = k => { rope.position.y = rib.position.y = .67 - .53*k*k; };
    return cierre('cuerda', st, P, 1600, { recoger, elevacion:.38 }); } };

// ===================== DUELO 3) Mochitsuki =====================
DUEL.mochi = { n: 'Mochitsuki', e: '🍡', d: 'El mazo sube y baja solo. Toca cuando el mazo esté abajo, sobre el mochi, para golpearlo. ¡Pero si la mano del ayudante está dentro, no golpees! 15 segundos.', how: () => '👆 Toca con el mazo abajo',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, P } = await duelScene(S0, ['#a9d4ff', '#e6f2ff', '#ffffff'], 0xf2f4f8, 2.8);
    P.forEach((p, i) => { const g = new TH.Group(); g.position.set(i ? .9 : -.9, 0, .8); sc.add(g); const usu = mesh(new TH.CylinderGeometry(.6, .5, .8, 16), Mt(0x8a5a2b)); usu.position.y = .4; g.add(usu); const mo = mesh(new TH.SphereGeometry(.45, 16, 10), Mt(0xfaf6ee)); mo.scale.y = .45; mo.position.y = .85; g.add(mo);
      const ham = new TH.Group(); ham.position.set(0, 1.9, 0); g.add(ham); const h1 = mesh(new TH.CylinderGeometry(.22, .22, .6, 12), Mt(0x9c6b3a)); h1.rotation.z = Math.PI / 2; h1.position.y = -.9; ham.add(h1); const h2 = mesh(new TH.CylinderGeometry(.04, .04, 1, 6), Mt(0x6b4423)); h2.position.y = -.45; ham.add(h2);
      const hand = C.emojiSprite('✋', .7); hand.position.set(0, 1.1, .4); hand.visible = false; g.add(hand); Object.assign(p, { g, mo, ham, hand, ph: rnd(0, 6), sq: 0 }); });
    const tg = F.tags(st, P.map(p => p.g), 'sm'); const low = (p) => Math.cos(p.ph) < -.8;
    const tap = (i) => { const p = P[i]; if (p.cool > 0) return; p.cool = .25; if (p.hand.visible) { p.pts -= 2; C.sfx.lose(); tg.set(i, '✋ ¡Cuidado!'); act(p.mon, 'fall', 1); } else if (low(p)) { p.pts++; p.sq = 1; C.sfx.hit(); st.burst(p.mo.getWorldPosition(new TH.Vector3()), ['#fff'], 6, { spd: 2, size: .3 }); tg.set(i, '🍡 ' + p.pts); } else { tg.set(i, '💨'); } tg.place(); };
    const off = C.pads(S0.pl, 'tap', tap); const ck = F.clock(15); await C.countdown();
    await F.runLoop(st, (t, dt) => { ck.set(t); P.forEach((p, i) => { p.cool = (p.cool || 0) - dt; p.ph += dt * (3.2 + t * .12); p.ham.position.y = 1.5 + Math.cos(p.ph) * .5; p.ham.rotation.z = (i ? 1 : -1) * Math.cos(p.ph) * .3; p.sq = Math.max(0, p.sq - dt * 4); p.mo.scale.set(1 + p.sq * .3, .45 - p.sq * .15, 1 + p.sq * .3);
      if (!p.hand.visible && Math.random() < dt * .45) { p.hand.visible = true; p.hT = rnd(.7, 1.2); } if (p.hand.visible && (p.hT -= dt) < 0) p.hand.visible = false;
      if (p.cpu && low(p) && !p.hand.visible && Math.random() < dt * 9) tap(i); if (p.cpu && p.hand.visible && Math.random() < dt * .25) tap(i); }); return t > 15; });
    ck.rm(); off(); tg.rm(); return end(F, P); } };

// ===================== DUELO 4) Hanetsuki =====================
DUEL.hane = { n: 'Hanetsuki', e: '🏸', d: 'El volante va y viene. Toca cuando llegue cerca de ti para devolverlo; cada vez va más rápido. Si fallas, ¡te pintan la cara con tinta! Gana quien haga 3 puntos.', how: () => '👆 Toca cuando llegue',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, P } = await duelScene(S0, ['#cfe8ff', '#eef7ff', '#fff'], 0xe7d9c0, 3);
    for (let k = -2; k <= 2; k++) { const pine = G.FZ_PARTS.pine(1); pine.position.set(k * 3, 0, -5); sc.add(pine); }
    const sh = new TH.Group(); const b = mesh(new TH.SphereGeometry(.12, 10, 8), Mt(0x111111)); sh.add(b); for (let k = 0; k < 4; k++) { const f = mesh(new TH.ConeGeometry(.06, .35, 5), Mt([0xff4d6d, 0xffd45a, 0x3dd6ff, 0x3cc47c][k])); f.position.y = .2; f.rotation.z = (k - 1.5) * .35; sh.add(f); } sc.add(sh);
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); let to = 1, k = 0, dur = 1.6, hit = [false, false], ink = [0, 0];
    const tap = (i) => { if (i !== to || hit[i]) return; if (k > .72) { hit[i] = true; C.sfx.hit(); act(P[i].mon, 'jump', .8); } else { hit[i] = 'x'; } };
    const off = C.pads(S0.pl, 'tap', tap); await C.countdown();
    while (P[0].pts < 3 && P[1].pts < 3) { hit = [false, false]; k = 0; P[to].miss = Math.random() > .97 - (1.6 - dur) * .45; const from = to ? -2.6 : 2.6, dest = to ? 2.6 : -2.6; const lag = rnd(.04, .2);
      await F.runLoop(st, (t, dt) => { k = Math.min(1, t / dur); sh.position.set(from + (dest - from) * k, 1.3 + Math.sin(k * Math.PI) * 2.2, 0); sh.rotation.z += dt * 6; if (P[to].cpu && !hit[to] && k > .78 + lag && !P[to].miss) tap(to); return k >= 1 || hit[to] === true; });
      if (hit[to] === true) { to = 1 - to; dur = Math.max(.65, dur * .9); C.tone(880, 0, .06, 'sine', .06); }
      else { const l = to; P[1 - l].pts++; ink[l]++; C.sfx.lose(); act(P[l].mon, 'fall', 1.4); const dot = C.emojiSprite('⚫', .35); dot.position.set(rnd(-.2, .2), 1.2 + rnd(-.1, .15), .3); P[l].mon.add(dot);
        tg.set(0, '⭐'.repeat(P[0].pts) || '·'); tg.set(1, '⭐'.repeat(P[1].pts) || '·'); tg.place(); await C.banner(`¡Punto para ${X().esc(S0.pl[1 - l].name)}!`, 900); dur = 1.6; to = l; } }
    off(); tg.rm(); return end(F, P); } };

// ===================== DUELO 5) Karuta =====================
const KARUTA = [['🌸', 'sakura', 'flor de cerezo'], ['🗻', 'yama', 'montaña'], ['🐟', 'sakana', 'pez'], ['🍵', 'ocha', 'té'], ['🐱', 'neko', 'gato'], ['🐶', 'inu', 'perro'], ['🌙', 'tsuki', 'luna'], ['☀️', 'hi', 'sol'], ['🍙', 'onigiri', 'bola de arroz'], ['🎋', 'take', 'bambú'], ['⛩️', 'torii', 'puerta del templo'], ['🐉', 'ryū', 'dragón'], ['🌊', 'umi', 'mar'], ['🍎', 'ringo', 'manzana']];
// Mezclar sin reemplazo. En doce rondas se pronuncian doce palabras
// distintas, y las cuatro opciones se reparten igual a ambos jugadores.
const repartirKaruta = (mazo,azar=Math.random) => {
  const cartas=mazo.slice();
  for(let i=cartas.length-1;i>0;i--){
    const j=Math.floor(azar()*(i+1));
    [cartas[i],cartas[j]]=[cartas[j],cartas[i]];
  }
  return cartas;
};
DUEL.karuta = { n: 'Karuta', e: '🎴', d: 'Tanuki lee una palabra en japonés. Busca la carta correcta en tu esquina y tócala antes que tu rival. Si te equivocas, esperas esa ronda. Gana quien junte 4 cartas o tenga más tras 12 rondas.', how: () => '👆 Toca la carta correcta',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, P } = await duelScene(S0, ['#f4e7d0', '#f7eedd', '#fff8ec'], 0x7fae5a, 2.4, { d: 7, h: 2.3, y: .9 });
    // tatami con heri y cartas torifuda de verdad (papel washi, marco verde y dorado, kana y dibujo); al fondo la caja lacada de las cartas
    const DR = G.FZ_DRESS, tat = mesh(new TH.BoxGeometry(6, .05, 3.5), (DR && DR.tatami && DR.tatami(6, 3.5)) || Mt(0xd9cb8e)); tat.position.y = .03; sc.add(tat);
    [[0, -1.75, 6.04, .1], [0, 1.75, 6.04, .1]].forEach(([x, z, w, d]) => sc.add(mesh(new TH.BoxGeometry(w, .056, d), Mt(0x1e2a24, { roughness: .8 }), x, .03, z))); [-3, 3].forEach(x => sc.add(mesh(new TH.BoxGeometry(.1, .056, 3.5), Mt(0x1e2a24, { roughness: .8 }), x, .03, 0)));
    const cards = []; { const edge = Mt(0x1f5e3a, { roughness: .5 }), backM = new TH.MeshStandardMaterial({ map: X().canvasTex(64, 96, (g, w, h) => { g.fillStyle = '#1f5e3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a24a'; g.lineWidth = 3; g.strokeRect(5, 5, w - 10, h - 10); }), roughness: .5 }), deck = repartirKaruta(KARUTA);
      for (let k = 0; k < 8; k++) { const tx = new TH.CanvasTexture(karCanvas(deck[k])); tx.colorSpace = 'srgb'; tx.anisotropy = 4;
        const c = new TH.Mesh(new TH.BoxGeometry(.62, .025, .86), [edge, edge, new TH.MeshStandardMaterial({ map: tx, roughness: .55 }), backM, edge, edge]); c.position.set(-1.8 + (k % 4) * 1.2, .07, -.6 + Math.floor(k / 4) * 1.2); c.rotation.y = rnd(-.15, .15); c.castShadow = c.receiveShadow = true; c.userData.word = deck[k]; sc.add(c); cards.push(c); }
      const bx = new TH.Group(); bx.position.set(0, .055, -2.25); sc.add(bx); const lac = Mt(0x1a0d08, { roughness: .2, metalness: .2 }), gold = Mt(0xd8b24a, { metalness: .85, roughness: .3 });
      bx.add(mesh(new TH.BoxGeometry(.9, .26, .62), lac, 0, .13, 0)); bx.add(mesh(new TH.BoxGeometry(.96, .07, .68), lac, 0, .3, 0)); bx.add(mesh(new TH.BoxGeometry(.97, .012, .69), gold, 0, .27, 0));
      const lid = mesh(new TH.CylinderGeometry(.13, .13, .01, 24), gold, 0, .34, 0); bx.add(lid); { const rg = mesh(new TH.TorusGeometry(.17, .01, 6, 28), gold, 0, .34, 0); rg.rotation.x = Math.PI / 2; bx.add(rg); }
      for (let k = 0; k < 6; k++) { const yc = new TH.Mesh(new TH.BoxGeometry(.56, .02, .8), [edge, edge, backM, backM, edge, edge]); yc.position.set(.95 + rnd(-.02, .02), .01 + k * .021, rnd(-.02, .02)); yc.rotation.y = rnd(-.06, .06); bx.add(yc); } }
    const box = document.createElement('div'); box.className = 'fz-pads'; document.getElementById('fzov').appendChild(box); const hs = [0, 1].filter(i => !P[i].cpu); const corners = [['l', 'b'], ['r', 'b']];
    const els = hs.map((i, k) => { const el = document.createElement('div'); el.className = `fz-kar ${corners[k][0]} ${corners[k][1]}`; { const all = (Object.getPrototypeOf(S0) || {}).pl || S0.pl, bi = all.indexOf(S0.pl[i]); el.style.setProperty('--c', C.COLS[bi >= 0 ? bi : i]); } el.classList.add('kp'); el.innerHTML = '<button></button>'.repeat(4); box.appendChild(el); return [i, el]; });
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); let ans = null, open = false, lock = [false, false], won = -1;
    const reloj = relojDuelo(st), aciertos = [Infinity, Infinity];
    const lecturas=repartirKaruta(KARUTA), plano=planoTorneo(st,3.59,7,2.3,.9);
    plano();
    const pick = (i, e, cuando = reloj.leer()) => {
      if (!open || lock[i] || cuando > 6 || window.kPause?.paused) return;
      lock[i] = true;
      if (e === ans) aciertos[i] = Math.round(cuando * 1000);
      else { C.sfx.lose();
      const rack = els.find(a => a[0] === i);
      if (rack) rack[1].style.opacity = '.5';
      tg.set(i, 'Espera'); tg.place(); } };
    await C.countdown();
    let empty = 0;
    for (let ronda = 1; ronda <= 12 && P[0].pts < 4 && P[1].pts < 4; ronda++) {
      if (ronda === 12) await C.banner('Última carta · Gana quien tenga más', 1100);
      const W=lecturas[ronda-1]; ans=W[0];
      // Si la palabra falta en el tatami, reutiliza una textura sin crear otra malla.
      let card = cards.find(c=>c.userData.word === W);
      if (!card) {
        card = cards[ri(cards.length)]; card.userData.word = W;
        const tx = card.material[2].map; tx.image = karCanvas(W); tx.needsUpdate = true;
      }
      const opts=[W,...repartirKaruta(KARUTA.filter(x=>x!==W)).slice(0,3)];
      const mano=repartirKaruta(opts);
      els.forEach(([i,el])=>{
        el.style.opacity='';
        el.innerHTML=mano.map(o=>`<button data-e="${o[0]}" aria-label="${o[1]}"><img src="${karUrl(o)}" alt="${o[1]}" draggable="false"></button>`).join('');
        el.querySelectorAll('button').forEach(b=>b.addEventListener('pointerdown',ev=>{
          ev.preventDefault();
          if (!open || lock[i] || window.kPause?.paused) return;
          pick(i,b.dataset.e);
          if(lock[i]) b.style.outline='4px solid '+(b.dataset.e===ans?'#a7ffc1':'#f36259');
        }));
      });
      dispatchEvent(new Event('resize'));
      lock=[false,false]; won=-1;
      for(const i of [0,1]) tg.set(i,P[i].pts+' / 4');
      tg.place(); plano();
      // La vista previa sólo muestra las opciones. Antes se revelaba la
      // respuesta 1,4 s antes de abrir el control y el primer toque se perdía.
      await C.banner(ronda===1?'Mira tus cartas':'Carta '+ronda+' de 12',ronda===1?1250:830);
      if(K.speak) try { K.speak(W[1],'ja'); } catch(e) {}
      if(!els.length) C.banner(`<b class="big">${W[1]}</b><small>${KAR_KANA[W[1]]} · ${W[2]}</small>`,700,'cd');
      aciertos.fill(Infinity); reloj.marcar(0); open = true;
      els.forEach(([,el]) => {
        const word = document.createElement('b'); word.innerHTML = '<span lang="ja" style="font-size:1.22em;color:#ffde7c">' + KAR_KANA[W[1]] + '</span> · ' + W[1] + '<br><span style="color:white">' + W[2] + '</span>';
        word.style.cssText = 'pointer-events:none;position:absolute;bottom:calc(100% + 4px);left:50%;transform:translateX(-50%);background:linear-gradient(155deg,#49325b,#24193c);color:#ffedb7;font:900 16px/1.2 system-ui;border:2px solid #ffdb8a;padding:5px 8px;border-radius:16px;width:max-content;max-width:145px;text-align:center';
        el.appendChild(word);
      });
      let pista = false;
      const invierno = st.edicion==='d:karuta';
      const times = P.map(p => {
        if (!p.cpu) return Infinity;
        const tiempo = G.FZ_T(p.cpu, rnd(1.3, 2.6));
        // Deja ver la pista en fácil y al enseñar el primer turno en normal.
        return invierno && (p.cpu===1 || p.cpu===2 && ronda===1) ?
          Math.max(tiempo, 2 + rnd(.32,.57)) : tiempo;
      });
      await F.runLoop(st, t => {
        reloj.marcar(t);
        plano();
        if (t < .12) tg.place();
        // Si ninguno la encuentra, se descartan las mismas dos alternativas en ambos tatamis.
        if (!pista && t >= ((st.edicion==='d:karuta') ? 2 : 3.5)) {
          pista = true;
          for (const [i, el] of els) if (!lock[i]) {
            for (const b of el.querySelectorAll('button')) {
              if (![String(ans), String(opts[1][0])].includes(b.dataset.e)) b.style.opacity = '.28';
            }
          }
        }
        times.forEach((when,i) => {
          if (t >= when && !lock[i]) pick(i, Math.random() < G.FZ_P(P[i].cpu,.82) ? ans : opts[invierno && pista ? 1 : 1 + ri(3)][0], when);
        });
        return aciertos.some(Number.isFinite) || t >= 6 || lock.every(Boolean);
      });
      open = false;
      won = primero(...aciertos);
      els.forEach(([,el]) => {
        el.style.opacity = '';
        el.querySelectorAll('button').forEach(b => {
          if (b.dataset.e === ans) {
            b.style.outline='4px solid #ffe169';
            b.style.boxShadow='0 0 0 7px #593453,0 0 20px 7px #ffd878aa';
            b.style.zIndex='2';
          }
          else b.style.opacity = '.44';
        });
      });
      empty = won >= 0 || lock.some(Boolean) ? 0 : empty + 1;
      if (empty >= 3) { await C.banner('Sin pulsaciones · Fin del duelo', 1050); break; }
      if (won >= 0) { P.forEach((p,i)=>st.grada?.dar(i,i===won?'alegria':'pena')); P[won].pts++; G.FZ_OIDO?.marcador?.(P, 'pts'); C.sfx.coin(2); if (P[won].pts < 4) act(P[won].mon, 'jump', 1); tg.set(won, W[2] + ' · ' + P[won].pts + ' / 4'); tg.place();
        st.burst(card.position.clone(), ['#ffd45a', '#fff'], 12, { spd: 3 });
        const home = card.position.clone(), face = card.material[2];
        const lado = Math.sign(P[won].x), destino = home.clone();
        destino.x += (P[won].x-home.x)*.58;
        destino.y += .76;
        let revelada=false;
        await F.instante(st, 700, {
          cuando:P[won].pts === 4 || ronda === 12, foco:home, hasta:destino, tags:tg,
          giro:-lado*.12, elevacion:.68, distancia:.74, ancho:1.35, alto:1.22
        }, cine => st.tween(700, k => {
          const a = Math.sin(k*Math.PI);
          card.position.lerpVectors(home, destino, a);
          // Abrir la flor en lo alto, sin marcar la respuesta antes de tiempo.
          if (!revelada && k>=.44) {
            revelada=true;
            G.FZ_TRAZO?.(st,card.position,'flor',0xff97af,.74,true);
          }
          card.rotation.x = a*.68;
          if (cine) card.rotation.z = lado*.09*Math.sin(k*2*Math.PI);
          face.emissive.setRGB(.28*a,.17*a,0);
        }));
      } else await C.banner(aciertos.every(Number.isFinite) ? '¡Al mismo tiempo! · Nadie suma' : W[1] + ' · ' + W[2], 1100); }
    box.remove();
    try { return await cierre('karuta', st, P, 1250, { tags:tg, elevacion:.43 }); }
    finally { tg.rm(); } } };

// ===================== DUELO 6) Daruma otoshi =====================
// Una decisión al pasar por el centro, independiente de los FPS. Anotar
// cuándo intentará dar el golpe. La aguja vista por el jugador decide el acierto.
const intentoDaruma = (p, azar=Math.random) => {
  const pasada = Math.floor(p.ph/Math.PI + .5);
  if (pasada !== p.pasada) {
    p.pasada = pasada;
    const error = [.61,.455,.35][p.cpu-1];
    p.golpe = azar() < [.23,.14,.06][p.cpu-1] ? Infinity : pasada*Math.PI + (2*azar()-1)*error;
  }
  if (p.ph < p.golpe) return false;
  p.golpe = Infinity;
  return true;
};
DUEL.otoshi = { n: 'Daruma Otoshi', e: '🔨', d: 'Saca las piezas de colores de debajo del daruma con tu martillo. Toca cuando la aguja esté en la zona verde. Si fallas dos veces, la torre se tambalea y pierdes una pieza. ¡Gana quien saque las 5 primero!', how: () => '👆 Toca en lo verde',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, P } = await duelScene(S0, ['#ffb070', '#ffd0a8', '#fff0e0'], 0x9a968c, 3, { d: 7, h: 1.6, y: 1.1 });
    const CL = [0xe0262e, 0x3d8bff, 0xffc21a, 0x3cc47c, 0x9b6bff];
    // piezas de madera lacada con bisel, veta y filetes dorados; daruma 3D de laca arriba y kozuchi (mazo) de madera junto a cada torre
    const bGeo = lathe3([[0, -.14], [.35, -.14], [.385, -.132], [.4, -.105], [.4, -.05], [.4, 0], [.4, .05], [.4, .105], [.385, .132], [.35, .14], [0, .14]], 44), grainT = rep(woodTex('#ffffff', 0, 256, 128), 3, 1), ringM = Mt(0xd8b24a, { metalness: .85, roughness: .28 });
    const block = (c) => { const b = new TH.Mesh(bGeo, new TH.MeshStandardMaterial({ color: c, map: grainT, roughness: .26, metalness: .05 })); b.castShadow = b.receiveShadow = true; [-.075, .075].forEach(y => { const r = mesh(new TH.TorusGeometry(.401, .008, 5, 40), ringM, 0, y, 0); r.rotation.x = Math.PI / 2; b.add(r); }); return b; };
    const DY = .02, mallet = () => { const m = new TH.Group(), wd = Mt(0xa8743f, { roughness: .45 }), dk = Mt(0x5a3a1e, { roughness: .5 });
      const head = new TH.Mesh(lathe3([[0, -.2], [.085, -.2], [.1, -.185], [.11, -.12], [.112, 0], [.11, .12], [.1, .185], [.085, .2], [0, .2]], 24), new TH.MeshStandardMaterial({ color: 0xc08a50, map: grainT, roughness: .4 })); head.rotation.z = Math.PI / 2; head.castShadow = true; m.add(head);
      [-.15, .15].forEach(x => { const r = mesh(new TH.TorusGeometry(.111, .012, 5, 24), dk, x, 0, 0); r.rotation.y = Math.PI / 2; m.add(r); });
      const hd = mesh(new TH.CylinderGeometry(.028, .034, .95, 10), wd, 0, 0, .5); hd.rotation.x = Math.PI / 2; m.add(hd); const cap = mesh(new TH.CylinderGeometry(.04, .04, .1, 10), dk, 0, 0, .95); cap.rotation.x = Math.PI / 2; m.add(cap); return m; };
    const inicio = Math.PI/2;
    const plano = planoTorneo(st,3.98,7.36,1.85,1.1);
    plano();
    P.forEach((p, i) => { const g = new TH.Group(); g.position.set(i ? 1.2 : -1.2, 0, .6); sc.add(g); p.blocks = CL.map((c, k) => { const b = block(c); b.position.y = .14 + k * .29; g.add(b); return b; });
      const d = G.FZ_DARUMA3D ? G.FZ_DARUMA3D({ col: 0xc8161d, s: .4, eyes: 2, lite: true }) : (G.FZ_PARTS.daruma ? G.FZ_PARTS.daruma(.55) : mesh(new TH.SphereGeometry(.4, 16, 12), Mt(0xd7261e))); d.position.y = 5 * .29 + DY; g.add(d);
      const s0 = i ? -1 : 1, pv = new TH.Group(); pv.position.set(s0 * .63, .14, -.95); g.add(pv); const mm = mallet(); mm.position.z = .95; mm.rotation.y = Math.PI; pv.add(mm); pv.userData.rest = s0 * .55; // el mango va hacia atrás: se ve la cabeza junto a la pieza de abajo
      pv.rotation.y = pv.userData.rest;
      Object.assign(p, { g, d, pv, ph: inicio, miss: 0, left: 5 }); });
    // golpe del mazo: entra rápido, pega a la pieza de abajo y regresa (k de 0 a 1 dentro del mismo tween)
    const swing = (p, k, miss) => { const r = p.pv.userData.rest, hit = miss ? -r * .35 : 0; p.pv.rotation.y = k < .3 ? r + (hit - r) * Math.pow(k / .3, 2) : hit + (r - hit) * Math.min(1, (k - .3) / .7); };
    const box = document.createElement('div'); box.className = 'fz-meters fz-ot';
    box.style.cssText = 'gap:3%;top:calc(env(safe-area-inset-top) + clamp(41px,9vh,100px))';
    box.innerHTML = P.map((p, i) => `<div class="fz-otw ${i?'r':'l'}" style="--c:${C.COLS[i]};min-width:0;background:linear-gradient(#362e55,#161736);border-width:2px;box-shadow:0 4px #120f29,0 6px 10px #21103255">
      <div class="fz-otn" style="color:#fff7db"><img src="${S0.pl[i].c.pj && C.pjCut ? C.pjCut(S0.pl[i].c.pj) : C.img(S0.pl[i].c)}" alt=""><span>${C.esc(S0.pl[i].name)}</span><em style="color:#ffdb82;white-space:nowrap"></em></div>
      <div class="fz-meter" style="background:linear-gradient(#fff4,transparent 46%,#1b102c33),repeating-linear-gradient(90deg,#2d1c3938 0 2px,transparent 2px 5%),linear-gradient(90deg,#d83a49,#ffbe54 41.5%,#29c797 41.5%,#29c797 58.5%,#ffbe54 58.5%,#d83a49);border-color:#fff0c0">
        <i style="position:absolute;left:41.5%;right:41.5%;top:0;bottom:0;box-shadow:0 0 0 2px #164044;background:linear-gradient(90deg,transparent 32.35%,#c6fff0 32.35% 67.65%,transparent 67.65%)"></i>
        <span style="position:absolute;left:50%;top:50%;width:10px;height:10px;border:2px solid #0d644e;transform:translate(-50%,-50%) rotate(45deg);background:#fff9c8"></span>
        <b style="background:#fff;box-shadow:0 0 0 1px #28182d"></b></div></div>`).join('');
    document.getElementById('fzov').appendChild(box);
    const needles = [...box.querySelectorAll('b')], tantos = box.querySelectorAll('em');
    if(st.grada) box.querySelectorAll('.fz-otn img').forEach((foto,i)=>st.grada.colocar(i,null,foto));
    const tg = F.tags(st, P.map(p => p.g), 'sm'); // La aguja frena al cruzar el verde, sin ensanchar la zona de acierto.
    const val = p => { const v = Math.sin(p.ph); return .5 + .5*v*(.42+.58*v*v); }, ok = (p) => Math.abs(val(p) - .5) < .085; /* Mario: zona verde más chica (antes .12) */ let done = true;
    // La marca queda en el instante que pulsaste. La aguja puede seguir
    // avanzando sin ocultar si te adelantaste o te pasaste del centro.
    const marcas=needles.map(el=>{
      const m=document.createElement('span');
      m.style.cssText='position:absolute;top:0;height:100%;width:5px;transform:translateX(-50%);border-radius:3px;box-shadow:0 0 0 2px #301a33;visibility:hidden';
      el.style.borderColor='#432240';
      el.before?.(m); return m;
    });
    const score = (p,i) => {
      if (tantos[i]) {
        const cuenta=tantos[i];
        const piezas=CL.map((c,j)=>{
          const color=j<5-p.left?'#ffd865':'#151831';
          return '<i style="border-radius:3px;border:1px solid #ac967e;background:'+color+';width:clamp(5px,.9vmin,10px);height:12px;transform:skewX(-12deg)"></i>';
        }).join('');
        cuenta.innerHTML='<span style="display:inline-flex;gap:2px;margin:0 4px">'+piezas+'</span>'+(5-p.left)+'/5';
      }
      tg.set(i, p.miss ? 'Un fallo' : p.left === 1 ? 'Última' : '');
    };
    const tap = async (i) => { const p = P[i]; if (done || p.busy || p.left === 0 || window.kPause?.paused) return; p.busy = true;
      const marca=marcas[i];
      marca.style.left=val(p)*100+'%';
      marca.style.background=ok(p)?'#acffdb':'#ff9971';
      marca.style.visibility='visible';
      if (ok(p)) {
        const centro = Math.abs(val(p)-.5) < .03;
        st.grada?.dar(i,centro?'triunfo':'alegria');
        aviso(i,centro ? '¡Perfecto!' : '¡Bien!','bien');
        const b = p.blocks[5 - p.left];
        st.burst(b.getWorldPosition(new TH.Vector3()), centro ? ['#ffcb49','#fff9c6'] : ['#ffdcac'], centro?9:5,{spd:2,life:280});
        b.material.emissive.setHex(0); p.left--; C.sfx.hit(); G.FZ_JUGO?.golpe(b.getWorldPosition(new TH.Vector3()), centro ? 1 : .6, 0xffcb49); G.FZ_JUGO?.aplasta(p.d, centro ? .7 : .45); const x0 = b.position.x;
        const above = p.blocks.slice(5 - p.left).concat(p.d), base = above.map(o => o.position.y);
        await st.tween(290, k => {
          if (!p.contacto && k>=.28) {
            p.contacto=true;
            G.FZ_TRAZO?.(st,b.getWorldPosition(new TH.Vector3()),'abanico',centro?0xffcf43:0x57ffc5,.74,false,i?.2:Math.PI-.2);
          }
          const fall = Math.max(0,(k-.48)/.52);
          above.forEach((o,j) => { o.position.y = base[j] - .29*fall*fall; });
          swing(p, k); const kb = Math.max(0, (k - .25) / .75); b.position.x = x0 + (i ? 1 : -1) * 3 * kb; b.rotation.z = (i ? -1 : 1) * kb * 2.4; }); b.visible = false; p.contacto=false; score(p,i); }
      else { p.miss++; st.grada?.dar(i,'pena');
        aviso(i,p.miss===2 && p.left<5 ? 'Pierdes una' : 'Fallo','alto');
        C.tone(160, 0, .15, 'sine', .1); await st.tween(400, k => { swing(p, k, 1); p.g.rotation.z = Math.sin(k * Math.PI * 4) * .08 * (1 - k); }); if (p.miss >= 2) { p.miss = 0; if (p.left < 5) { p.blocks[5-p.left].material.emissive.setHex(0); p.left++; const b = p.blocks[5 - p.left]; b.visible = true; b.position.x = b.rotation.z = 0; p.blocks.slice(5 - p.left).forEach((o, k) => o.position.y = .14 + k * .29); p.d.position.y = p.left * .29 + DY; } act(p.mon, 'fall', 1); } score(p,i); }
      tg.place(); p.busy = false; };
    const off = C.pads(S0.pl, 'tap', tap), aviso = G.FZ_AVISO_DUELO(S0);
    P.forEach((p,i) => { score(p,i); aviso(i,'Espera'); }); tg.place();
    await C.countdown(); done = false;
    await F.runLoop(st, (t, dt) => {
      plano();
      if (P.some(p=>p.miss || p.left===1)) tg.place();
      P.forEach((p, i) => {
        const ritmo = ok(p) && (p.left === 1 || p.miss) ? .72 : 1;
        p.ph += dt * ((st.edicion==='d:otoshi') ? (p.left%2 ? 2.48 : 4.26) : 2.48 + (5-p.left)*.45)*ritmo;
        const punto = val(p);
        if (!p.busy && marcas[i].style.visibility==='visible') marcas[i].style.visibility='hidden';
        needles[i].style.left = punto * 100 + '%';
        const ready = !done && !p.busy && ok(p);
        // La pieza y la barra muestran la misma ventana de tiempo.
        if (p.left > 0) p.blocks[5-p.left].material.emissive.setHex(
          p.busy ? 0 : ready ? 0x4aa649 : p.miss ? 0x96310d : 0x261209);
        const cerca = Math.abs(punto-.5)<.24 && (punto-.5)*Math.cos(p.ph)<0;
        if (ready!==p.luz) {
          p.luz = ready;
          needles[i].style.boxShadow = ready ? '0 0 0 3px #62f3c6,0 0 14px #40e9a6' : '0 0 0 1px #28182d';
        }
        if (!p.busy) aviso(i, ready ? (p.left === 1 ? '¡Remata!' : '¡Golpea!') : cerca ? 'Prepárate' : 'Espera', ready ? 'ya' : 'espera');
        if (t <= 40 && p.cpu && intentoDaruma(p) && !p.busy) tap(i);
      });
      if (P.some(p=>p.left === 0) || t >= 40) done = true;
      return done && !P.some(p=>p.busy); });
    done = true; off(); box.remove();
    const w = P[0].left === P[1].left ? await precision(S0,P) : P[0].left < P[1].left ? 0 : 1;
    if (w >= 0) P[w].pts = 1;
    try { return await cierre('otoshi', st, P, 1200, { tags:tg, elevacion:.32, espacio:w ? -.26 : .26 }); }
    finally { tg.rm(); } } };

// ===================== SOLO: escena para uno =====================
const soloScene = async (S0, sky, ground) => { const C = X(), F = Z(), st = S0.st, sc = st.newScene(...sky); st.setScene(sc); F.floor(sc, ground, 80); if (!look3(st, sc, -7) && !/2a1a4a/.test(sky[0])) backdrop(sc, -7); const mon = await C.makeMon(S0.pl[0].c, 1.35); sc.add(mon); return { sc, mon }; };
// La CPU intenta las mismas acciones que una persona. Decidir en tiempo
// de juego evita que a 120 Hz tenga más oportunidades que a 30 Hz.
// La precisión gobierna también la memoria y el pulso del pincel.
const pulsoPuesto = G.FZ_PULSO_PUESTO = S0 => {
  if (S0.pl[0].kind === 'human') return null;
  const nivel = cpu(S0,0);
  if (!nivel) return null;
  const ritmo = [.58,.72,1][nivel-1], error = [1.62,1.31,1][nivel-1];
  return {
    error, ritmo,
    acierto: p => Math.max(0, Math.min(.97,p - (1-ritmo)*.62)),
    intenta(dt, frecuencia, fallo=false) {
      const tasa = frecuencia * (fallo ? error : ritmo);
      return Math.random() < -Math.expm1(-dt*tasa);
    }
  };
};
const soloTap = (S0, fn) => X().pads(S0.pl, 'tap', fn);

// ===================== SOLO: acabado premium de los puestos del festival =====================
// objetos 3D detallados hechos en código (sin emojis ni figuras de bolitas): torno lathe(), texturas pintadas en canvas y piezas con orillas
const PR = (() => { const TH = () => T(), RW = 1000;
  const lathe = (pts, seg = 32, a0 = 0, al = Math.PI * 2) => { const pos = [], uv = [], idx = [], np = pts.length;
    for (let i = 0; i <= seg; i++) { const a = a0 + al * i / seg, s = Math.sin(a), c = Math.cos(a); for (let j = 0; j < np; j++) { pos.push(pts[j][0] * s, pts[j][1], pts[j][0] * c); uv.push(i / seg, j / (np - 1)); } }
    for (let i = 0; i < seg; i++) for (let j = 0; j < np - 1; j++) { const a = i * np + j, b = a + np, c = b + 1, d = a + 1; idx.push(a, b, d, b, c, d); }
    const g = new (TH().BufferGeometry)(); g.setIndex(idx); g.setAttribute('position', new (TH().Float32BufferAttribute)(pos, 3)); g.setAttribute('uv', new (TH().Float32BufferAttribute)(uv, 2)); g.computeVertexNormals(); return g; };
  const cache = {}; const tex = (key, w, h, fn, rep) => { if (cache[key]) return cache[key]; const t = X().canvasTex(w, h, fn); if (rep) { t.wrapS = t.wrapT = RW; t.repeat.set(rep[0], rep[1]); } t.anisotropy = 4; return (cache[key] = t); };
  const freshTex = (w, h, fn) => { const t = X().canvasTex(w, h, fn); t.anisotropy = 4; return t; };
  const mat = (c, o) => Mt(c, Object.assign({ roughness: .5 }, o || {}));
  const add = (g, geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const o = new (TH().Mesh)(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
  const noise = (g, w, h, n, a, cols) => { for (let i = 0; i < n; i++) { g.globalAlpha = a * Math.random(); g.fillStyle = cols[i % cols.length]; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } g.globalAlpha = 1; };
  // madera con veta
  const wood = (base = '#8a5a32', dark = '#5a3418', key = 'w') => tex('wood' + key + base, 256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let k = 0; k < 46; k++) { g.strokeStyle = k % 3 ? dark + '55' : dark + '99'; g.lineWidth = 1 + Math.random() * 2.2; g.beginPath(); const y = Math.random() * h; g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * .03 + k) * 4 + (Math.random() - .5) * 2); g.stroke(); } noise(g, w, h, 900, .25, ['#000', '#fff']); }, [1, 1]);
  const woodM = (base, dark, rough = .62) => mat(0xffffff, { map: wood(base, dark), roughness: rough });
  // fieltro rojo de los estantes
  const felt = () => tex('felt', 128, 128, (g, w, h) => { g.fillStyle = '#9c1220'; g.fillRect(0, 0, w, h); noise(g, w, h, 2600, .35, ['#5a0610', '#d8384a', '#7a0c18']); }, [4, 1]);
  // texto en canvas (letreros con kanji)
  const sign = (key, w, h, fn) => tex('sg' + key, w, h, fn);
  const kanji = (g, s, x, y, px, fill, stroke) => { g.font = `900 ${px}px "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (stroke) { g.lineWidth = px * .12; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); };
  // ajusta un objeto a cierto alto con la base en y = 0
  const fitH = (inner, h) => { const b = new (TH().Box3)().setFromObject(inner), s = h / Math.max(.01, b.max.y - b.min.y); inner.scale.multiplyScalar(s); inner.updateMatrixWorld(true); b.setFromObject(inner); inner.position.x -= (b.min.x + b.max.x) / 2; inner.position.z -= (b.min.z + b.max.z) / 2; inner.position.y -= b.min.y; const g = new (TH().Group)(); g.add(inner); return g; };
  // íconos para los marcadores (en lugar de emojis)
  const sv = (vb, body) => `<svg viewBox="${vb}" style="width:1.15em;height:1.15em;vertical-align:-.2em;display:inline-block;filter:drop-shadow(0 1px 0 rgba(0,0,0,.35))">${body}</svg>`;
  const ICO = { tgt: sv('0 0 20 20', '<circle cx="10" cy="10" r="9" fill="#fff"/><circle cx="10" cy="10" r="7" fill="#d21f2e"/><circle cx="10" cy="10" r="4.6" fill="#fff"/><circle cx="10" cy="10" r="2.3" fill="#d21f2e"/>'),
    fish: sv('0 0 26 18', '<path d="M3 9 C7 2 16 2 19 9 C16 16 7 16 3 9Z" fill="#ff6a1f"/><path d="M18 9 L25 2 Q22 9 25 16Z" fill="#ffb070"/><circle cx="7.5" cy="8" r="1.5" fill="#111"/><circle cx="7.9" cy="7.5" r=".5" fill="#fff"/>'),
    poi: (on) => sv('0 0 16 24', `<rect x="6.8" y="13" width="2.4" height="10" rx="1.2" fill="${on ? '#e8456a' : '#9a8a90'}"/><circle cx="8" cy="7.5" r="6.4" fill="${on ? '#fffaf0' : 'rgba(255,255,255,.15)'}" stroke="${on ? '#e8456a' : '#9a8a90'}" stroke-width="1.6"/>${on ? '' : '<path d="M5 5 l3 3 l-2 3 M10 4 l-1 4 l3 2" stroke="#9a8a90" stroke-width="1.1" fill="none"/>'}`),
    tako: sv('0 0 20 20', '<circle cx="10" cy="11" r="8" fill="#d0862e"/><path d="M2.6 10 Q10 2.5 17.4 10 Q10 7.5 2.6 10Z" fill="#5a2a12"/><path d="M5 8.4 l2 1 l2 -1 l2 1 l2 -1 l2 1" stroke="#fff6c8" stroke-width="1.1" fill="none"/><circle cx="7" cy="13" r=".8" fill="#4a8a2a"/><circle cx="12" cy="15" r=".8" fill="#4a8a2a"/>'),
    ice: sv('0 0 20 22', '<path d="M3.5 11.5 Q10 0 16.5 11.5Z" fill="#ff6b8a"/><path d="M7 6 Q10 3 13 6" stroke="#fff" stroke-width="1" fill="none" opacity=".7"/><path d="M2.5 11.5 h15 l-3 5 h-9Z" fill="#d8eeff" stroke="#9fc8e8" stroke-width=".6"/><rect x="8.2" y="16.5" width="3.6" height="2.5" fill="#d8eeff"/><rect x="6" y="19" width="8" height="1.6" rx=".8" fill="#9fc8e8"/>') };
  const chochin = (r, col) => { const F2 = G.FZ_FX2; if (F2 && F2.chochin) return F2.chochin(r, col); const g = new (TH().Group)(); add(g, new (TH().SphereGeometry)(r, 16, 12), mat(col, { emissive: col, emissiveIntensity: .4 }), 0, 0, 0, 0, 0, 0, 1, 1.25, 1); return g; };
  // vapor / brillo con el sprite suave del escenario
  const puff = (st, col, op = .5) => { const s = new (TH().Sprite)(new (TH().SpriteMaterial)({ map: st.glow, color: col, transparent: true, opacity: op, depthWrite: false })); return s; };
  return { lathe, tex, freshTex, mat, add, noise, wood, woodM, felt, sign, kanji, fitH, ICO, chochin, puff }; })();

// Los cuatro yatai comparten un tejido teñido a mano. Se dibuja una vez
// al montar el puesto, sin actualizar la textura durante la partida.
const tapizYatai = (sc, id, w, h, x, y, z, vertical = false) => {
  if (G.FZ_DRESS?.on === false) return;
  const TH = T(), tiro = id === 'shateki', agua = id === 'kingyo', hielo = id === 'kakigori';
  const [base, claro, hilo, borde] = {
    shateki:['#461532','#b52d4a','#ffd688','#731839'],
    kingyo:['#132858','#197f97','#adebdf','#114576'],
    takoyaki:['#74162e','#db3b30','#ffe491','#471c35'],
    kakigori:['#164f89','#48c7c7','#e7fcf2','#1868a8']
  }[id];
  const map = PR.freshTex(1024, tiro ? 128 : 768, (c, a, b) => {
    const grad = c.createLinearGradient(0,0,0,b);
    grad.addColorStop(0,base); grad.addColorStop(.4,claro); grad.addColorStop(1,base);
    c.fillStyle = grad; c.fillRect(0,0,a,b);
    c.lineWidth = 2;
    // Olas seigaiha a dos tintas. La seda queda más oscura bajo la mesa.
    for (let j=-1;j<b/26+2;j++) for (let i=-1;i<17;i++) {
      const px = i*64+(j&1)*32, py = j*26;
      c.beginPath(); c.arc(px,py,32,Math.PI,2*Math.PI);
      c.fillStyle=grad; c.fill();
      c.strokeStyle=hilo+'45';
      for (let r=6;r<=32;r+=8) { c.beginPath(); c.arc(px,py,r,Math.PI,2*Math.PI); c.stroke(); }
    }
    const rect=(d,l,color) => { c.lineWidth=l; c.strokeStyle=color; c.strokeRect(d,d,a-2*d,b-2*d); };
    rect(10,20,borde); rect(6,4,hilo); rect(21,3,hilo); rect(30,2,hilo+'b0');
    // Escudo de cada puesto. Sombrilla de ocho gajos, flor, diana o burbujas.
    const emblema = (px,py,r) => {
      c.save(); c.translate(px,py); c.scale(r,r);
      const disco = (x,y,s,col) => { c.fillStyle=col; c.beginPath(); c.arc(x,y,s,0,Math.PI*2); c.fill(); };
      disco(0,0,1,hilo); disco(0,0,.91,borde);
      if (tiro) {
        disco(0,0,.67,hilo); disco(0,0,.45,claro); disco(0,0,.21,hilo);
      } else if (agua) {
        disco(-.18,.19,.47,hilo); disco(-.12,.13,.34,borde);
        disco(.36,-.38,.22,hilo); disco(-.21,-.54,.12,hilo);
      } else {
        const n = hielo ? 8 : 5;
        for (let i=0;i<n;i++) {
          c.rotate(Math.PI*2/n); c.beginPath();
          c.ellipse(0,-.47,hielo ? .11 : .23,.31,0,0,Math.PI*2); c.fillStyle=hilo; c.fill();
        }
        disco(0,0,.15,hilo);
      }
      c.restore();
    };
    if (tiro) {
      for (let i=0;i<8;i++) emblema(64+i*128,64,28);
    } else {
      for (const px of [86,a-86]) for (const py of [94,b/2,b-94]) emblema(px,py,38);
      const shadow=c.createRadialGradient(a/2,b/2,120,a/2,b/2,395);
      shadow.addColorStop(0,'#1d103fc4'); shadow.addColorStop(.8,'#1d103f83'); shadow.addColorStop(1,'#1d103f00');
      c.fillStyle=shadow; c.fillRect(0,0,a,b);
    }
  });
  const lienzo = PR.add(sc, new TH.PlaneGeometry(w,h), PR.mat(0xffffff,{map,roughness:.92,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.23}),x,y,z,vertical?0:-Math.PI/2);
  lienzo.castShadow=false;
};

// El ancho se mide a la altura de la acción, no a la del horizonte. El ajuste
// de la escena se rehace al girar el móvil y deja libre el botón táctil.
const planoYatai = (st, at, d, h, ancho, frente) => {
  let aspecto;
  const ajustar = () => {
    if (aspecto === st.cam.aspect) return;
    aspecto = st.cam.aspect;
    const minimo = ancho/(2*Math.tan(st.cam.fov*Math.PI/360)*aspecto)+frente;
    const zoom = Math.max(1,minimo/Math.hypot(d,h));
    st.look(at,d*zoom/(st.portrait?1.3:1),h*zoom/(st.portrait?1.25:1));
  };
  ajustar(); st.camP.copy(st.camT);
  return ajustar;
};

// Un lote sin sombras para todos los pequeños objetos de cada tenderete.
const puestoYatai = (sc, id) => {
  if (!G.FZ_FX2 || G.FZ_DRESS?.on === false) return;
  const B = G.FZ_FX2.B(), laca = 0x632239, miel = 0xffc64b;
  const farol = (x,z,tono) => {
    B.add('cyl12',x,.10,z,.7,.2,.7,laca);
    B.add('cyl12',x,.19,z,.6,.07,.6,miel);
    B.add('sph',x,.71,z,.82,1.08,.82,tono);
    for (const lado of [-1,1]) {
      B.add('cyl12',x,.71+lado*.47,z,.45,.12,.45,laca);
      B.add('cyl12',x,.71+lado*.37,z,.62,.045,.62,miel);
    }
    B.add('sph',x,1.33,z,.18,.16,.18,miel);
  };
  if (id === 'takoyaki') {
    // Placa lacada, bandeja de salsas y brochetas de dango.
    B.add('box',2.93,.035,-.56,.94,.06,1.4,laca);
    B.add('box',-2.95,.065,-.25,.95,.12,2,laca);
    B.add('box',-2.95,.135,-.25,.85,.04,1.9,0xffcf81);
    for(let i=0;i<2;i++){
      const x=-3.14+i*.38;
      B.add('cyl',x,.27,-.23,.04,1.57,.04,0xeaba71,0,Math.PI/2);
      [0xf37799,0xfff0cc,0x93d651].forEach((col,j)=>B.add('sph',x,.33,-.77+j*.39,.36,.36,.36,col));
    }
    for (const lado of [-1,1]) {
      farol(lado*3.1,-2.61,0xff823d);
      for (let i=-4;i<=4;i++) B.add('sph',lado*2.15,.84,i*.47,.10,.08,.10,miel);
    }
  } else if (id === 'kingyo') {
    for (const lado of [-1,1]) {
      farol(lado*2.78,-2.12,lado>0?0xff9652:0xff5463);
      // Lotos de papel junto a las linternas.
      const x=lado*3.22;
      for(let j=0;j<7;j++){
        const a=j*2*Math.PI/7;
        B.add('sph',x+Math.sin(a)*.24,.15,-.6+Math.cos(a)*.24,.26,.14,.53,j%2?0xff93ad:0xffdfd1,a,-.34);
      }
      B.add('hemi',x,.15,-.6,.38,.38,.38,miel);
    }
  } else if (id === 'kakigori') {
    // Sombrillas de papel con varillas de bambú. Dos capas escalonadas
    // dejan libre todo el recorrido de la máquina y de los bloques de hielo.
    for(const lado of [-1,1]){
      const x=lado*4.3,z=-2.5;
      B.add('cyl',x,1.39,z,.12,2.78,.12,0x975e3e);
      B.add('cyl12',x,.08,z,.67,.16,.67,laca);
      B.add('cone',x,2.71,z,4.52,.94,4.52,lado>0?0x31abc1:0xef4550);
      B.add('cone',x,2.82,z,3.8,.85,3.8,0xfff3cf);
      B.add('cone',x,2.96,z,2.68,.64,2.68,lado>0?0x1688ac:0xd83e5c);
      B.add('cyl12',x,3.33,z,.19,.18,.19,miel);
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5;
        B.seg([x,3.3,z],[x+2.25*Math.sin(a),2.27,z+2.25*Math.cos(a)],.019,.019,0xf6c783,'cyl6');
      }
    }
  }
  sc.add(B.mesh({cast:false}));
};

// La tina es poco profunda. Un velo de cáusticas deja leer las siluetas de
// los peces y las dos ondas nacen en el punto exacto donde entró la red.
const aguaKingyo = (sc, TH) => {
  const geo = new TH.CircleGeometry(2.46,48);
  const u = { reloj:{value:0}, pulso:{value:new TH.Vector3(0,0,9)}, acierto:{value:0} };
  const shader = G.FZ_PAIS && localStorage.kFzAgua !== '0';
  const mat = shader ? new TH.ShaderMaterial({
    transparent:true, depthWrite:false, uniforms:u,
    vertexShader:`varying vec2 p;
      void main(){p=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;
      uniform float reloj,acierto;
      uniform vec3 pulso;
      void main(){
        float r=length(p);
        vec2 q=4.*p+.44*sin(3.2*p.yx+reloj);
        float luz=abs(sin(q.x+.52*reloj)+cos(q.y-.72*reloj));
        float reflejo=(1.-smoothstep(.01,.13,luz))*(.5+.5*sin(p.x*3.+p.y*2.+reloj));
        float orilla=smoothstep(1.76,2.46,r);
        vec3 c=mix(vec3(.015,.31,.52),vec3(.18,.94,.87),orilla);
        c+=vec3(.45,.7,.76)*reflejo;
        float d=length(p-pulso.xy)-.24-pulso.z*2.15;
        float aro=(1.-smoothstep(.012,.052,min(abs(d),abs(d+.25))))*(1.-smoothstep(.04,.77,pulso.z));
        c=mix(c,mix(vec3(.8,.96,1.),vec3(1.,.81,.22),acierto),aro);
        gl_FragColor=vec4(c,.21+.18*orilla+.24*reflejo+.48*aro);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }) : PR.mat(0x56dadf,{roughness:.2,transparent:true,opacity:.27,depthWrite:false});
  const agua = new TH.Mesh(geo,mat);
  agua.rotation.x=-Math.PI/2; agua.position.y=.66; agua.renderOrder=2; sc.add(agua);
  return {
    tick(t,dt){ u.reloj.value=t; u.pulso.value.z+=dt; },
    tocar(p,bien){ u.pulso.value.set(p.x,p.z,0); u.acierto.value=bien?1:0; }
  };
};

// En el instante de un acierto se encienden únicamente los remaches del
// premio ganado. El color por vértice evita crear luces o materiales por tiro.
const lucesShateki = (sc,TH) => {
  if(!G.FZ_FX2 || G.FZ_DRESS?.on === false) return ()=>{};
  const B=G.FZ_FX2.B();
  // El premio mayor se entrega al sexto acierto, como indica el marcador.
  PR.add(sc,new TH.BoxGeometry(3.84,.32,.12),PR.mat(0x9d5429,{emissive:0x552411}),0,3.79,.86).castShadow=false;
  for(let i=0;i<6;i++) B.add('sph',(i-2.5)*.62,3.8,.93,.22,.22,.10,0x542040);
  const luces=B.mesh({cast:false,mat:new TH.MeshBasicMaterial({vertexColors:true})});
  sc.add(luces);
  const col=luces.geometry.attributes.color, n=col.count/6, oro=new TH.Color(0xffed75);
  return hits=>{
    if(hits>6) return;
    for(let i=(hits-1)*n;i<hits*n;i++) col.setXYZ(i,oro.r,oro.g,oro.b);
    col.needsUpdate=true;
  };
};

// ---------- Shateki: puesto de tiro con estantes de fieltro, toldo de rayas, letrero 射的 y escopeta de corcho ----------
const shatekiStall = (sc) => { const TH = T(), P = PR, g = new TH.Group(); sc.add(g);
  const wd = P.woodM('#8a5a32', '#4a2a10'), dk = P.woodM('#4a2c18', '#22120a', .5), gold = P.mat(0xd8a640, { metalness: .8, roughness: .3 });
  // pared del fondo: tela índigo con olas seigaiha doradas
  const back = P.tex('seigaiha', 256, 128, (g2, w, h) => { g2.fillStyle = '#1c2450'; g2.fillRect(0, 0, w, h); for (let y = -1; y < 9; y++) for (let x = -1; x < 18; x++) { const cx = x * 16 + (y % 2) * 8, cy = y * 16; for (let r = 14; r > 2; r -= 4) { g2.strokeStyle = r === 14 ? '#c9a24a' : '#3a4a8a'; g2.lineWidth = 1.6; g2.beginPath(); g2.arc(cx, cy, r, Math.PI, 2 * Math.PI); g2.stroke(); } } }, [3, 1.6]);
  P.add(g, new TH.BoxGeometry(8.4, 3.4, .14), P.mat(0xffffff, { map: back, roughness: .85 }), 0, 2.15, -.75);
  // estantes de fieltro con orilla dorada (arriba de cada uno se paran los premios)
  [1.6, 2.4].forEach(y => { const top = P.mat(0xffffff, { map: P.felt(), roughness: .95 }); P.add(g, new TH.BoxGeometry(8.2, .14, 1.15), [wd, wd, top, wd, wd, wd], 0, y, .05);
    P.add(g, new TH.BoxGeometry(8.24, .06, .04), gold, 0, y + .04, .64); P.add(g, new TH.BoxGeometry(8.2, .14, .06), P.mat(0xffffff, { map: P.felt(), roughness: .95 }), 0, y - .07, .62);
    for (let x = -3.6; x <= 3.6; x += 2.4) P.add(g, new TH.BoxGeometry(.14, .4, .14), dk, x, y - .27, -.35); });
  // postes, travesaño y toldo de rayas rojo/blanco con orilla ondulada
  [-4.3, 4.3].forEach(x => { P.add(g, new TH.CylinderGeometry(.13, .15, 4.8, 12), dk, x, 2.4, .75); P.add(g, new TH.CylinderGeometry(.13, .15, 4.8, 12), dk, x, 2.4, -.75); P.add(g, new TH.CylinderGeometry(.18, .2, .14, 12), gold, x, 4.2, .75); });
  const stripes = P.tex('stripes', 256, 64, (g2, w, h) => { for (let i = 0; i < 16; i++) { g2.fillStyle = i % 2 ? '#fdf6ea' : '#d21f2e'; g2.fillRect(i * w / 16, 0, w / 16 + 1, h); } P.noise(g2, w, h, 400, .15, ['#000']); });
  const awn = P.add(g, new TH.PlaneGeometry(9.2, 1.8), P.mat(0xffffff, { map: stripes, side: 2, roughness: .8 }), 0, 4.95, .3, -1.05); awn.castShadow = true;
  for (let k = 0; k < 16; k++) { const x = -4.6 + (k + .5) * 9.2 / 16, sc2 = P.add(g, new TH.CircleGeometry(.29, 16, Math.PI, Math.PI), P.mat(k % 2 ? 0xfdf6ea : 0xd21f2e, { side: 2, roughness: .8 }), x, 4.62, 1.15, -.35); sc2.castShadow = false; }
  P.add(g, new TH.BoxGeometry(9, .16, .16), dk, 0, 4.62, 1.12);
  // letrero de laca negra con 射的 dorado
  const sg = P.sign('shateki', 512, 160, (g2, w, h) => { const gr = g2.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a1a12'); gr.addColorStop(1, '#0e0806'); g2.fillStyle = gr; g2.fillRect(0, 0, w, h); g2.strokeStyle = '#d8a640'; g2.lineWidth = 10; g2.strokeRect(9, 9, w - 18, h - 18); g2.strokeStyle = '#c8202a'; g2.lineWidth = 4; g2.strokeRect(22, 22, w - 44, h - 44);
    P.kanji(g2, '射 的', w / 2, h / 2 + 4, 104, '#f6d27a', '#5a3a10'); });
  P.add(g, new TH.BoxGeometry(2.8, .82, .12), [dk, dk, dk, dk, P.mat(0xffffff, { map: sg, roughness: .35, metalness: .1 }), dk], 0, 4.35, 1.22);
  // mostrador de madera con fieltro y tablero de puntos al frente
  const cnt = P.add(g, new TH.BoxGeometry(8.6, 1.1, .7), [wd, wd, P.mat(0xffffff, { map: P.felt(), roughness: .95 }), wd, wd, wd], 0, .55, 1.55);
  P.add(g, new TH.BoxGeometry(8.7, .08, .78), gold, 0, 1.12, 1.55); for (let x = -4; x <= 4; x += 1) P.add(g, new TH.BoxGeometry(.04, .9, .02), dk, x, .55, 1.91);
  // farolitos que cuelgan del toldo
  [-3.4, -2.2, 2.2, 3.4].forEach((x, k) => { const l = P.chochin(.15, k % 2 ? 0xf2e8d0 : 0xd42a1e); l.position.set(x, 4.0, 1.15); g.add(l); P.add(g, new TH.CylinderGeometry(.008, .008, .3, 4), dk, x, 4.35, 1.15); });
  // corchos de repuesto en una cajita
  const cork = P.mat(0xc9955a, { roughness: .95 }); P.add(g, new TH.BoxGeometry(.7, .16, .4), dk, -2.6, 1.2, 1.5); for (let k = 0; k < 8; k++) P.add(g, new TH.CylinderGeometry(.05, .06, .1, 10), cork, -2.88 + (k % 4) * .18, 1.33, 1.42 + Math.floor(k / 4) * .16);
  return g; };
// escopeta de corcho (culata de madera, cañón de metal, corcho en la punta)
const corkGun = () => { const TH = T(), P = PR, g = new TH.Group(), wd = P.woodM('#9a6234', '#4a2a10', .4), met = P.mat(0x8a96a8, { metalness: .9, roughness: .22 }), brass = P.mat(0xd8a640, { metalness: .9, roughness: .25 });
  const stock = P.add(g, new TH.BoxGeometry(.2, .26, .9), wd, 0, -.06, .55); stock.rotation.x = .12; P.add(g, new TH.BoxGeometry(.2, .32, .22), wd, 0, -.1, 1.0).rotation.x = .25;
  P.add(g, new TH.BoxGeometry(.16, .14, .7), wd, 0, -.02, -.05);
  P.add(g, new TH.CylinderGeometry(.055, .06, .8, 14), met, 0, .07, -.38, Math.PI / 2); P.add(g, new TH.CylinderGeometry(.07, .07, .08, 14), brass, 0, .07, -.76, Math.PI / 2); P.add(g, new TH.CylinderGeometry(.068, .068, .06, 14), brass, 0, .07, -.1, Math.PI / 2);
  P.add(g, new TH.TorusGeometry(.07, .015, 6, 12, Math.PI), met, 0, -.14, .2, 0, Math.PI / 2); P.add(g, new TH.BoxGeometry(.03, .08, .03), met, 0, -.12, .18);
  const ck = P.add(g, new TH.CylinderGeometry(.05, .065, .12, 12), P.mat(0xc9955a, { roughness: .95 }), 0, .07, -.84, Math.PI / 2); g.userData.cork = ck; return g; };
// premios del estante (base en y = 0): daruma, kokeshi, carpa koinobori, ramune, kendama, maneki-neko y trompo koma
const toy3d = (k) => { const TH = T(), P = PR, g = new TH.Group(), S = (c, o) => P.mat(c, Object.assign({ roughness: .4 }, o || {})); const add = (...a) => P.add(g, ...a); let h = .6;
  switch (k % 7) {
    case 0: { const d = G.FZ_DARUMA3D ? G.FZ_DARUMA3D({ col: [0xc8161d, 0x2b6cd6, 0xe0a800][ri(3)], s: .3, eyes: 1, lite: true }) : G.FZ_DARUMA(.5); g.add(d); h = .6; break; }
    case 1: { // kokeshi: cuerpo torneado con kimono pintado y cabeza con flequillo
      const kim = P.tex('kokeshi', 256, 128, (c, w, hh) => { c.fillStyle = '#c81e3a'; c.fillRect(0, 0, w, hh); for (let i = 0; i < 10; i++) { const x = i * w / 10 + 12, y = 40 + (i % 2) * 40; c.fillStyle = '#ffd23a'; for (let p = 0; p < 5; p++) { c.beginPath(); c.arc(x + Math.cos(p * 1.256) * 7, y + Math.sin(p * 1.256) * 7, 5, 0, 7); c.fill(); } c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); } c.fillStyle = '#1a1a2a'; c.fillRect(0, 0, w, 10); c.fillRect(0, hh - 14, w, 14); c.fillStyle = '#e8b830'; c.fillRect(0, 10, w, 4); });
      add(P.lathe([[0, 0], [.2, 0], [.22, .04], [.2, .1], [.17, .3], [.15, .48], [.12, .54], [0, .55]], 28), S(0xffffff, { map: kim, roughness: .35 }));
      const face = P.tex('kkface', 256, 128, (c, w, hh) => { c.fillStyle = '#f8e4cc'; c.fillRect(0, 0, w, hh); c.fillStyle = '#141414'; c.fillRect(0, 0, w, hh * .38); c.fillRect(0, 0, w * .06, hh * .72); c.fillRect(w * .44, 0, w * .56, hh * .72); c.beginPath(); for (let x = w * .06; x < w * .44; x += 10) c.rect(x, 0, 10, hh * .4 + Math.sin(x) * 2); c.fill();
        c.strokeStyle = '#141414'; c.lineWidth = 3; [w * .2, w * .3].forEach(x => { c.beginPath(); c.arc(x, hh * .56, 6, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }); c.fillStyle = '#ff8a9a'; [w * .16, w * .34].forEach(x => { c.beginPath(); c.arc(x, hh * .64, 6, 0, 7); c.fill(); }); c.fillStyle = '#d21f2e'; c.beginPath(); c.arc(w * .25, hh * .68, 3, 0, 7); c.fill(); c.fillStyle = '#d21f2e'; c.fillRect(w * .5, hh * .15, w * .12, 8); });
      add(new TH.SphereGeometry(.17, 28, 18), S(0xffffff, { map: face, roughness: .3 }), 0, .68, 0); h = .86; break; }
    case 2: { // carpa koinobori en su palito con rehilete
      const sk = P.tex('koiscale', 256, 128, (c, w, hh) => { c.fillStyle = '#e0242c'; c.fillRect(0, 0, w, hh); c.strokeStyle = '#ff9aa0'; c.lineWidth = 2.5; for (let y = 10; y < hh * .7; y += 14) for (let x = (y / 14 % 2) * 9; x < w; x += 18) { c.beginPath(); c.arc(x, y, 9, 0, Math.PI); c.stroke(); } c.fillStyle = '#fff4e8'; c.fillRect(0, hh * .72, w, hh * .28); c.fillStyle = '#1a3a8a'; c.fillRect(0, hh * .7, w, 5); });
      const body = add(P.lathe([[0, -.42], [.06, -.4], [.12, -.3], [.15, -.1], [.15, .12], [.13, .26], [.16, .34], [.16, .38], [0, .4]], 24), S(0xffffff, { map: sk, roughness: .45, side: 2 }), 0, .4, 0, 0, 0, Math.PI / 2);
      const fin = S(0x1a3a8a, { side: 2, roughness: .5 }); add(new TH.CircleGeometry(.18, 3), fin, -.52, .4, 0, 0, 0, Math.PI); add(new TH.TorusGeometry(.155, .02, 8, 24), S(0xd8a640, { metalness: .8, roughness: .3 }), .38, .4, 0, 0, Math.PI / 2);
      [-1, 1].forEach(sd => { add(new TH.CircleGeometry(.06, 20), S(0xffffff), .24, .45, sd * .145, 0, sd * Math.PI / 2 - sd * .2); add(new TH.CircleGeometry(.035, 16), S(0x111111, { roughness: .1 }), .245, .45, sd * .15, 0, sd * Math.PI / 2 - sd * .2); });
      add(new TH.CylinderGeometry(.014, .016, .7, 6), P.woodM('#c09060', '#7a5030'), .5, .35, 0); h = .72; break; }
    case 3: { // botella de ramune con canica
      add(P.lathe([[0, 0], [.13, 0], [.15, .03], [.15, .32], [.1, .42], [.07, .46], [.08, .52], [.06, .58], [.06, .68], [0, .68]], 28), S(0x8fd6ff, { transparent: true, opacity: .55, roughness: .04, metalness: .1, side: 2 }));
      add(P.lathe([[0, .05], [.135, .05], [.135, .3], [.08, .4], [0, .4]], 24), S(0x4ab0ff, { transparent: true, opacity: .45, roughness: .05 }));
      add(new TH.SphereGeometry(.05, 16, 12), S(0xdff6ff, { transparent: true, opacity: .8, roughness: 0, metalness: .2 }), 0, .48, 0);
      add(new TH.CylinderGeometry(.068, .068, .08, 20), S(0x1a6ad8, { roughness: .3 }), 0, .7, 0);
      const lb = P.tex('ramlbl', 256, 64, (c, w, hh) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, hh); c.fillStyle = '#1a6ad8'; c.fillRect(0, 0, w, 10); c.fillRect(0, hh - 10, w, 10); P.kanji(c, 'ラムネ', w * .25, hh / 2, 30, '#1a6ad8'); P.kanji(c, 'ラムネ', w * .75, hh / 2, 30, '#1a6ad8'); });
      add(new TH.CylinderGeometry(.152, .152, .12, 28, 1, true), S(0xffffff, { map: lb, roughness: .4, side: 2 }), 0, .2, 0); h = .74; break; }
    case 4: { // kendama torneado
      const w = P.woodM('#d8b070', '#9a7040', .45); add(P.lathe([[0, 0], [.07, 0], [.08, .02], [.05, .05], [.035, .1], [.03, .36], [.07, .4], [.11, .44], [.11, .47], [.06, .47], [0, .45]], 24), w);
      add(new TH.CylinderGeometry(.18, .18, .08, 24), w, 0, .52, 0, 0, 0, Math.PI / 2); add(new TH.CylinderGeometry(.02, .03, .14, 10), w, 0, .62, 0);
      const ball = add(new TH.SphereGeometry(.15, 28, 20), S(0xd21f2e, { roughness: .15, metalness: .05 }), .26, .78, 0); add(new TH.CircleGeometry(.03, 12), S(0x2a1408), .26, .64, 0, Math.PI / 2);
      add(new TH.TorusGeometry(.13, .006, 4, 24, Math.PI), S(0xf4f0e0), .13, .62, 0, 0, 0, Math.PI * .5); h = .95; break; }
    case 5: { // maneki-neko: cuerpo torneado, cara pintada, patita arriba y cascabel dorado
      const wh = S(0xfffaf2, { roughness: .35 }), face = P.tex('neko', 256, 128, (c, w, hh) => { c.fillStyle = '#fffaf2'; c.fillRect(0, 0, w, hh); c.fillStyle = '#f0a030'; c.beginPath(); c.ellipse(w * .62, hh * .25, 30, 18, 0, 0, 7); c.fill(); c.fillStyle = '#222'; c.beginPath(); c.ellipse(w * .85, hh * .3, 20, 14, 0, 0, 7); c.fill();
        c.strokeStyle = '#222'; c.lineWidth = 3; [w * .2, w * .3].forEach(x => { c.beginPath(); c.arc(x, hh * .5, 6, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }); c.fillStyle = '#ff7a8a'; c.beginPath(); c.arc(w * .25, hh * .57, 3, 0, 7); c.fill(); c.strokeStyle = '#555'; c.lineWidth = 1.5; [-1, 1].forEach(sd => [0, 1].forEach(j => { c.beginPath(); c.moveTo(w * .25 + sd * 12, hh * (.58 + j * .05)); c.lineTo(w * .25 + sd * 34, hh * (.55 + j * .09)); c.stroke(); })); });
      add(P.lathe([[0, 0], [.2, 0], [.22, .05], [.21, .2], [.17, .32], [.1, .38], [0, .39]], 28), wh); add(new TH.SphereGeometry(.17, 28, 18), S(0xffffff, { map: face, roughness: .35 }), 0, .5, 0, 0, 0, 0, 1.1, .95, 1);
      [-1, 1].forEach(sd => { add(new TH.ConeGeometry(.06, .11, 12), wh, sd * .1, .66, 0, 0, 0, -sd * .3); add(new TH.ConeGeometry(.035, .07, 10), S(0xff9aaa), sd * .1, .65, .015, 0, 0, -sd * .3); });
      add(P.lathe([[0, 0], [.05, .01], [.055, .12], [.05, .2], [0, .21]], 16), wh, .17, .4, .05, 0, 0, -.3); add(new TH.CylinderGeometry(.035, .035, .02, 14), S(0xff9aaa), .23, .6, .05, 0, 0, -.3);
      add(new TH.TorusGeometry(.15, .022, 8, 28), S(0xd21f2e, { roughness: .4 }), 0, .37, 0, Math.PI / 2); add(new TH.SphereGeometry(.045, 16, 12), S(0xe8b830, { metalness: .9, roughness: .2 }), 0, .34, .15);
      const kb = P.tex('koban', 64, 96, (c, w, hh) => { c.fillStyle = '#e8b830'; c.beginPath(); c.ellipse(w / 2, hh / 2, w / 2 - 2, hh / 2 - 2, 0, 0, 7); c.fill(); c.strokeStyle = '#a07010'; c.lineWidth = 3; c.stroke(); P.kanji(c, '千', w / 2, hh / 2, 30, '#7a4a08'); });
      add(new TH.CircleGeometry(.08, 24), S(0xffffff, { map: kb, metalness: .7, roughness: .25 }), -.08, .17, .215, 0, 0, .1, .8, 1.2, 1); h = .72; break; }
    default: { // trompo koma con aros de colores
      const rings = P.tex('koma', 64, 256, (c, w, hh) => { const cs = ['#d21f2e', '#ffd23a', '#2b6cd6', '#3aa65a', '#ffffff', '#d21f2e', '#1a1a2a']; for (let i = 0; i < 14; i++) { c.fillStyle = cs[i % cs.length]; c.fillRect(0, i * hh / 14, w, hh / 14 + 1); } });
      add(P.lathe([[0, 0], [.03, .02], [.12, .12], [.24, .22], [.25, .26], [.2, .3], [.06, .32], [.05, .4], [.04, .48], [0, .48]], 32), S(0xffffff, { map: rings, roughness: .25 }));
      add(new TH.ConeGeometry(.025, .06, 10), S(0x9aa0a8, { metalness: .9, roughness: .2 }), 0, -.02, 0, Math.PI); h = .5; }
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  // La balda baja sólo tiene .59 libres. Reservar otro .09 por la
  // perspectiva del canto, con el origen en la base real del juguete.
  const f = PR.fitH(g,Math.min(h*.95,k%2 ? .86 : .5));
  const out = new TH.Group(); f.position.y = -.28; out.add(f);
  return out;
};
// pececito dorado 3D (mira hacia +x): escamas pintadas, cola de velo translúcida, aletas y ojos con brillo; variantes wakin, kohaku, calicó, demekin negro y dorado
const goldfish = (k) => { const TH = T(), P = PR, g = new TH.Group(), v = k % 5, CV = [['#ff5a1a', '#ffb070', '#ff8a3a'], ['#ffffff', '#ff3b1f', '#ffd0c0'], ['#f4f0e8', '#ff6a1a', '#2a2a3a'], ['#20202a', '#3a3a4a', '#6a6a7a'], ['#ffb01a', '#ffe070', '#ffd040']][v];
  const skin = P.tex('kgf' + v, 256, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, CV[0]); gr.addColorStop(.62, CV[0]); gr.addColorStop(1, '#fff6e8'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    if (v === 1 || v === 2) { c.fillStyle = CV[1]; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(Math.random() * w, h * (.2 + Math.random() * .3), 22 + Math.random() * 18, 14 + Math.random() * 10, 0, 0, 7); c.fill(); } }
    if (v === 2) { c.fillStyle = CV[2]; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(Math.random() * w, h * Math.random() * .6, 3 + Math.random() * 4, 0, 7); c.fill(); } }
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1.2; for (let y = 6; y < h; y += 8) for (let x = (y / 8 % 2) * 5; x < w; x += 10) { c.beginPath(); c.arc(x, y, 5, 0, Math.PI); c.stroke(); } });
  const m = P.mat(0xffffff, { map: skin, roughness: .28, metalness: .15, emissive: new TH.Color(CV[0]), emissiveIntensity: .08 });
  const b = P.add(g, new TH.SphereGeometry(.13, 28, 18), m); b.scale.set(1.5, .9, .85);
  const finT = P.tex('kfin' + v, 128, 128, (c, w, h) => { const gr = c.createRadialGradient(0, h / 2, 4, 0, h / 2, w); gr.addColorStop(0, CV[2] + 'ff'); gr.addColorStop(.7, CV[1] + 'cc'); gr.addColorStop(1, CV[1] + '22'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.3; for (let a = -1.2; a <= 1.2; a += .2) { c.beginPath(); c.moveTo(0, h / 2); c.lineTo(Math.cos(a) * w, h / 2 + Math.sin(a) * w); c.stroke(); } });
  const fin = P.mat(0xffffff, { map: finT, transparent: true, side: 2, roughness: .35, depthWrite: false });
  const tail = new TH.Group(); tail.position.x = -.17; [.42, -.42].forEach(a => { const t = P.add(tail, new TH.CircleGeometry(.24, 18, -.55, 1.1), fin, 0, 0, 0, Math.PI / 2, 0, Math.PI + a); t.castShadow = false; }); g.add(tail); g.userData.tail = tail;
  P.add(g, new TH.CircleGeometry(.12, 14, -.6, 1.2), fin, -.02, .1, 0, 0, 0, Math.PI / 2 + .5).castShadow = false;
  [-1, 1].forEach(sd => { P.add(g, new TH.CircleGeometry(.08, 12, -.5, 1), fin, .05, -.05, sd * .09, sd * .9, 0, Math.PI + .6).castShadow = false; });
  const eyeR = v === 3 ? .05 : .03; [-1, 1].forEach(sd => { const e = P.add(g, new TH.SphereGeometry(eyeR, 14, 10), P.mat(0x0a0a0a, { roughness: .05, metalness: .3 }), .12, .04, sd * (v === 3 ? .11 : .08)); P.add(g, new TH.SphereGeometry(eyeR * .35, 8, 6), P.mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: .6 }), .12 + eyeR * .6, .04 + eyeR * .45, sd * (v === 3 ? .11 : .08) + sd * eyeR * .5); });
  g.traverse(o => { if (o.isMesh && o.material !== fin) o.castShadow = true; }); return g; };
// red de papel poi: aro de plástico, mango y papel que se rompe un poco más en cada intento
const makePoi = () => { const TH = T(), P = PR, g = new TH.Group(), pk = P.mat(0xe8456a, { roughness: .3 });
  P.add(g, new TH.TorusGeometry(.46, .035, 10, 40), pk, 0, 0, 0, Math.PI / 2); P.add(g, new TH.BoxGeometry(.11, .04, 1.1), pk, 0, 0, .98); P.add(g, new TH.CylinderGeometry(.055, .055, .04, 16), pk, 0, 0, 1.53);
  P.add(g, new TH.BoxGeometry(.06, .042, .9), P.mat(0xffd23a, { roughness: .3 }), 0, .002, 1.02);
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 128, 128); P.noise(c, 128, 128, 1400, .25, ['#d8d0c0', '#ffffff']);
  c.globalAlpha = .5; c.fillStyle = '#ff9a6a'; c.beginPath(); c.ellipse(80, 50, 18, 9, .4, 0, 7); c.fill(); c.beginPath(); c.moveTo(64, 42); c.lineTo(54, 34); c.lineTo(56, 52); c.fill(); c.globalAlpha = 1;
  const t = new TH.CanvasTexture(cv); t.colorSpace = 'srgb'; const pm = P.mat(0xffffff, { map: t, transparent: true, opacity: .9, side: 2, roughness: .9, alphaTest: .02, depthWrite: false });
  P.add(g, new TH.CircleGeometry(.45, 40), pm, 0, 0, 0, -Math.PI / 2).castShadow = false;
  g.userData.tear = (used) => { c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 1 + used; i++) { const a = Math.random() * 7, r = 8 + Math.random() * 34, x = 64 + Math.cos(a) * r * .6, y = 64 + Math.sin(a) * r * .6; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 9; j++) { const b = j / 9 * 7, q = 3 + used * 2.2 + Math.random() * 6; c.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q); } c.fill(); }
    c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(160,190,210,.18)'; c.fillRect(0, 0, 128, 128); t.needsUpdate = true; pm.opacity = Math.max(.45, .9 - used * .07); };
  return g; };
// tina de kingyo-sukui (plástico azul con labio enrollado) y fondo con piedritas
const kingyoTub = (sc) => { const TH = T(), P = PR, g = new TH.Group(); sc.add(g);
  const tm = P.mat(0x3d8bff, { roughness: .22, metalness: .05, side: 2 }); P.add(g, P.lathe([[0, .02], [2.25, .02], [2.42, .1], [2.5, .55], [2.6, .63], [2.66, .66], [2.6, .7], [2.52, .68], [2.44, .6], [2.3, .16], [2.1, .1], [0, .1]], 64), tm);
  const bed = P.tex('kbed', 256, 256, (c, w, h) => { c.fillStyle = '#2599b7'; c.fillRect(0, 0, w, h); for (let i = 0; i < 240; i++) { c.fillStyle = ['#4fb8c8', '#339fbe', '#50bcc7', '#258bab'][i % 4]; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 1.5 + Math.random() * 3, Math.random() * 3, 0, 7); c.fill(); } c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 8 + Math.random() * 16, Math.random() * 3, Math.random() * 3 + 2); c.stroke(); } });
  P.add(g, new TH.CircleGeometry(2.3, 48), P.mat(0xffffff, { map: bed, roughness: .6 }), 0, .2, 0, -Math.PI / 2);
  // Cerámica del puesto. Un esmalte con dos filetes de oro, escamas
  // y flores dibujadas sobre el borde. Una textura para toda la pieza.
  const ceramica=P.tex('kingyo-ume',512,512,c=>{
    const tau=Math.PI*2;
    c.translate(256,256);
    for (const [r,w,color] of [[243,23,'#104478'],[234,3,'#ffbc52'],[252,4,'#fff3a3']]) {
      c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=color;c.lineWidth=w;c.stroke();
    }
    for(let i=0;i<48;i++){
      c.rotate(tau/48); c.save(); c.translate(0,-243);
      if(i%4){
        c.strokeStyle='#73ecf3'; c.lineWidth=2;
        for(let r=4;r<=10;r+=3){c.beginPath();c.arc(0,5,r,Math.PI,tau);c.stroke();}
      } else {
        for(let k=0;k<5;k++){
          c.rotate(tau/5);c.beginPath();c.ellipse(0,-5,3,4,0,0,tau);
          c.fillStyle=i%8?'#ff9884':'#fff3b4';c.fill();
        }
      }
      c.restore();
    }
  });
  P.add(g,new TH.RingGeometry(2.44,2.66,80),new TH.MeshBasicMaterial({map:ceramica}),0,.71,0,-Math.PI/2);
  // tarima de madera debajo y cubetitas para llevar los peces
  P.add(g, new TH.CylinderGeometry(2.9, 3, .04, 48), P.woodM('#7a4a26', '#3a1e0a'), 0, .005, 0);
  return g; };
// cuenco para llevar los peces que atrapas (porcelana blanca con orilla azul y agua)
const fishBowl = (sc) => { const TH = T(), P = PR, g = new TH.Group(); sc.add(g); const pt = P.tex('bowlp', 256, 64, (c, w, h) => { c.fillStyle = '#fbfbf6'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a4aa8'; c.fillRect(0, 0, w, 7); c.strokeStyle = '#2a5ab8'; c.lineWidth = 2; for (let x = 0; x < w; x += 32) { c.beginPath(); c.arc(x + 16, h * .6, 10, Math.PI, 0); c.stroke(); } });
  P.add(g, P.lathe([[0, 0], [.22, 0], [.24, .04], [.42, .2], [.55, .42], [.57, .46], [.53, .46], [.4, .24], [.22, .08], [0, .08]], 40), P.mat(0xffffff, { map: pt, roughness: .2, side: 2 }));
  P.add(g, new TH.CircleGeometry(.5, 32), P.mat(0x7ac8ff, { transparent: true, opacity: .7, roughness: .05, metalness: .2 }), 0, .38, 0, -Math.PI / 2); return g; };
// ondas en el agua
const ripple = (st, sc, at, col = 0xffffff) => { const TH = T(), r = new TH.Mesh(new TH.RingGeometry(.2, .26, 40), new TH.MeshBasicMaterial({ color: col, transparent: true, opacity: .8, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.copy(at); sc.add(r); st.tween(700, k => { r.scale.setScalar(1 + k * 3.2); r.material.opacity = .8 * (1 - k); }).then(() => { sc.remove(r); r.geometry.dispose(); r.material.dispose(); }); };

// SOLO 1) Shateki: tiro al blanco del festival
SOLO.shateki = { n: 'Shateki del Festival', e: '🎯', d: 'Los premios pasan por el estante. Toca cuando uno esté dentro de la mira para tumbarlo con el corcho. 20 segundos.', how: () => '👆 Toca con el premio en la mira',
  run: async (S0, premio = () => {}) => { const rival = pulsoPuesto(S0);
    const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, mon } = await soloScene(S0, ['#2a1a4a', '#5a2a5a', '#ff9a6b'], 0x8a8478); mon.position.set(-1.04, 0, 2.92); mon.rotation.y = 2.65;
    const puesto = shatekiStall(sc);
    tapizYatai(sc,'shateki',8.2,.89,0,.54,1.93,true);
    const encender = lucesShateki(sc,TH);
    // El toldo dejaba el blanco a oscuras. El reflejo de las linternas se
    // integra en los materiales del puesto, sin modificar la luz del personaje.
    const realzar = (grupo, brillo) => {
      const vistos = new Set();
      grupo.traverse(o => {
        if (!o.isMesh) return;
        for (const m of Array.isArray(o.material)?o.material:[o.material]) {
          // Los daruma de adorno reutilizan su material con el tablero.
          if (!m?.emissive || m.envMap || m.vertexColors || vistos.has(m) || m.emissive.getHex()!==0) continue;
          vistos.add(m);
          m.emissive.copy(m.color);
          m.emissiveMap=m.map;
          m.emissiveIntensity=brillo;
        }
      });
    };
    realzar(puesto,.43);
    const gun = corkGun(); gun.position.set(1.75, 1.25, 1.7); gun.scale.setScalar(1.05); sc.add(gun);
    // mira dorada/roja que brilla (aros, marcas y punto)
    const aim = new TH.Group(), am = (c, o) => new TH.MeshBasicMaterial(Object.assign({ color: c, transparent: true, depthWrite: false }, o || {}));
    aim.add(new TH.Mesh(new TH.RingGeometry(.36, .43, 48), am(0xff2d48))); aim.add(new TH.Mesh(new TH.RingGeometry(.43, .46, 48), am(0xffffff, { opacity: .85 }))); aim.add(new TH.Mesh(new TH.RingGeometry(.18, .2, 32), am(0xffd45a, { opacity: .9 })));
    [0, 1, 2, 3].forEach(q => { const t = new TH.Mesh(new TH.PlaneGeometry(.05, .2), am(0xff2d48)); const a = q * Math.PI / 2; t.position.set(Math.cos(a) * .56, Math.sin(a) * .56, 0); t.rotation.z = a + Math.PI / 2; aim.add(t); }); aim.add(new TH.Mesh(new TH.CircleGeometry(.045, 16), am(0xffffff)));
    const halo = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xff6070, transparent: true, opacity: .35, depthWrite: false })); halo.scale.setScalar(1.6); aim.add(halo); aim.renderOrder = 5; aim.position.set(0, 2.15, .7); sc.add(aim);
    const items = []; for (let k = 0; k < 9; k++) { const s = toy3d(k); s.userData.row = k % 2; s.userData.x = -4 + k * 1.1; s.position.set(s.userData.x, k % 2 ? 2.75 : 1.95, .1); sc.add(s); realzar(s,.63); items.push(s); }
    // El corcho llega antes de la recarga más corta. Una sola malla
    // y un solo impacto en vuelo incluso al pulsar con dos dedos.
    const corcho=new TH.Mesh(new TH.CylinderGeometry(.056,.075,.145,10),PR.mat(0xc9955a,{roughness:.95}));
    corcho.visible=false; sc.add(corcho);
    const carga=new TH.Mesh(new TH.RingGeometry(.49,.53,36,1,Math.PI/2),am(0xffda63));
    carga.position.z=.035; carga.visible=false; aim.add(carga);
    let vuelo=null, recarga=0, centros=0;
    const ajustar = planoYatai(st,new TH.Vector3(0,1.64,.15),9.35,1.78,4.35,2.4); let hits = 0, cool = 0, recoil = 0; const tg = F.tags(st, [mon], 'sm fzp-score'); tg.set(0, PR.ICO.tgt + ' 0'); tg.place();
    // Fijar la pieza dentro de la retícula al disparar. El corcho la sigue durante 140 ms.
    const target = () => {
      let best = null, dist = .46;
      for (const toy of items) {
        if (!toy.visible || toy.userData.down) continue;
        const d = Math.hypot(toy.position.x-aim.position.x,toy.position.y-aim.position.y);
        if (d < dist) { best = toy; dist = d; }
      }
      return best;
    };
    // Dos carriles independientes. Las flechas anticipan la entrada
    // del juguete y la corona se cierra al permitir una recarga rápida.
    const corona = new TH.Mesh(new TH.RingGeometry(.49,.54,40),am(0xffdc69));
    corona.position.z=.025; corona.visible=false; aim.add(corona);
    const centro = o => Math.hypot(o.position.x-aim.position.x,o.position.y-aim.position.y)<.26;
    const entradas = [1,-1].map((signo,i)=>{
      const m = new TH.Mesh(new TH.ConeGeometry(.09,.24,3),am(0xffd453));
      m.rotation.z=-signo*Math.PI/2; m.position.set(-signo*.89,i?2.75:1.95,.6);
      sc.add(m); return m;
    });
    const impact = (toy,pleno) => {
      hits++; if(pleno) centros++;
      st.grada?.dar(0,pleno?'triunfo':'alegria');
      G.FZ_TRAZO?.(st,toy.position.clone().setZ(.58),'diana',pleno?0xffc530:0x61ffea,pleno?.95:.62,false,.31);
      encender(hits); C.sfx.coin(1);
      st.burst(toy.position.clone(), pleno?['#ffe69a','#ffb12a']:['#cffff7','#fff'], pleno?14:7, {spd:3});
      toy.userData.down=.001;
      if(pleno) act(mon,'cheer',.8);
      tg.set(0, PR.ICO.tgt + ' ' + hits + (pleno ? ' · ¡Centro!' : '')); tg.place();
    };
    let live = false, barrido=0;
    const tap = () => {
      if (!live || cool > 0 || vuelo || window.kPause?.paused) return;
      const blanco=target(), pleno=blanco && centro(blanco);
      // Afinar la puntería ahorra recarga. Disparar al vacío cuesta una pasada.
      cool=recarga=pleno ? .18 : blanco ? .32 : .57;
      C.tone(520,0,.06,'sine',.08); recoil=1;
      if(K.noise) K.noise(0,.05,.12,2400);
      const mz = gun.localToWorld(new TH.Vector3(0,.07,-.9));
      corcho.visible=true; corcho.position.copy(mz);
      vuelo={a:mz,b:aim.position.clone().setZ(.25),toy:blanco,t:0,pleno};
    };
    const off = soloTap(S0, tap); const ck = F.clock(20); await C.countdown();
    await F.runLoop(st, (t, dt) => { ajustar(); live = t < 20; ck.set(Math.min(20,t)); cool -= dt;
      // Una misma escala temporal para mirilla y estantes. El tiempo
      // de recarga y el reloj siguen corriendo a velocidad normal.
      const blanco = cool<=0 && target();
      const pulso = dt * (blanco ? (centro(blanco) ? ((st.edicion==='s:shateki') ? .41 : .7) : .84) : 1);
      barrido+=pulso;
      items.forEach(s => { s.userData.x += pulso * (s.userData.row ? -1.3 : 1.6) * (1 + t * .03); if (s.userData.x > 5) s.userData.x -= 10; if (s.userData.x < -5) s.userData.x += 10; s.position.x = s.userData.x;
        // Entrada y salida por detrás de los postes, sin juguetes flotando fuera del mueble.
        const paso = Math.max(.001,Math.min(1,(4.03-Math.abs(s.position.x))/.5));
        s.children[0].scale.setScalar(paso*paso*(3-2*paso));
        // el premio tumbado cae hacia atrás y vuelve a aparecer después
        if (s.userData.down) { s.userData.down += dt; const d = s.userData.down; s.rotation.x = -Math.min(1.5, d * 7); if (d > .3 && s.visible) { s.visible = false; } if (d > 1 && Math.abs(s.position.x)>4.04) { s.userData.down = 0; s.rotation.x = 0; s.visible = true; } } });
      aim.position.y = 2.15 + Math.sin(barrido * 1.3) * .6; aim.rotation.z = Math.sin(t * 2) * .08; const locked = cool <= 0 && target();
      corona.visible=!!locked && centro(locked);
      if(corona.visible){
        const distancia=Math.hypot(locked.position.x-aim.position.x,locked.position.y-aim.position.y);
        corona.scale.setScalar(.83+.85*distancia);
      }
      carga.visible=cool>0;
      if (carga.visible) carga.geometry.setDrawRange(0,6*Math.ceil(36*cool/recarga));
      for (let i=0;i<2;i++) {
        const cerca=items.some(o=>o.userData.row===i && !o.userData.down &&
          (i?1:-1)*o.position.x>.38 && (i?1:-1)*o.position.x<1.42);
        entradas[i].visible=cerca && !locked;
        entradas[i].scale.setScalar(1+.18*Math.sin(9*t));
      }
      premio(hits / 8, !live ? 'Fin' : corona.visible ? '¡Al centro!' : locked ? '¡Dispara!' : cool > 0 ? 'Recarga' : 'Apunta', !!locked && live);
      // Las cuatro agujas se cierran al fijar la pieza y se abren con el retroceso.
      const ink = locked ? 0x39efac : cool > 0 ? 0xffd45a : 0xff2d48;
      aim.children[0].material.color.setHex(ink);
      const radius = locked ? .46 : .61 + recoil * .19;
      for (let j = 3; j < 7; j++) {
        const mark = aim.children[j];
        mark.position.setLength(mark.position.length() + (radius - mark.position.length()) * (1 - Math.exp(-26 * dt)));
        mark.material.color.setHex(ink);
        mark.scale.set(locked ? 2 : 1.3, locked ? 1.45 : 1, 1);
      }
      aim.children[2].scale.setScalar(1 + Math.max(0, cool) * 3);
      halo.material.color.setHex(locked ? 0x45ffbe : 0xff6070);
      halo.material.opacity = locked ? .21 : .12 + Math.sin(t * 6) * .05;
      // la escopeta apunta a la mira y retrocede al disparar
      gun.lookAt(aim.position); gun.rotateY(Math.PI); recoil = Math.max(0, recoil - dt * 6); gun.position.set(1.75, 1.25, 1.7 + recoil * .14); if (gun.userData.cork) gun.userData.cork.visible = cool < .05;
      if(vuelo){
        const f=vuelo;
        f.t=Math.min(1,f.t+dt/.14);
        if(f.toy) f.b.copy(f.toy.position).setZ(.25);
        corcho.position.lerpVectors(f.a,f.b,f.t);
        corcho.position.y+=.1*Math.sin(f.t*Math.PI);
        corcho.rotation.x+=dt*20;
        if(f.t>=1){
          if(f.toy) impact(f.toy,f.pleno);
          else { tg.set(0,PR.ICO.tgt+' '+hits+' · Espera el verde'); tg.place(); }
          corcho.visible=false; vuelo=null;
        }
      }
      if (rival && locked && rival.intenta(dt,2.45*rival.ritmo)) tap();
      return !live && !vuelo;
    });
    ck.rm(); off(); tg.rm(); const score = hits / 8;
    if (premio.cierre) {
      aim.visible = false;
      return premio.cierre(mon,score,hits + (hits === 1 ? ' acierto' : ' aciertos') + (centros ? ' · Al centro '+centros : ''),700,
        {recoger:k => { gun.position.y = 1.25 - 2*k; }});
    }
    premio(score, '¡Fin!');
    act(mon, score >= .35 ? 'cheer' : 'wave', 1.3);
    await sleep(700);
    return Math.min(1, score); } };

// Direcciones tangentes. La corriente de la tina mece los peces entre
// dos radios y no los deja girando en círculos sin cruzar nunca la red.
const nadarKingyo = (o,paso) => {
  o.a+=o.s*paso;
  const latido=o.a*1.7+o.desfase;
  const r=o.r+.21*Math.sin(latido), pendiente=.357*Math.cos(latido);
  const c=Math.cos(o.a),s=Math.sin(o.a);
  o.f.position.set(c*r,.49,s*r);
  o.f.rotation.y=-Math.atan2((c*r+s*pendiente)*o.s,(c*pendiente-s*r)*o.s);
};
// SOLO 2) Kingyo-sukui: pescar pececitos dorados
SOLO.kingyo = { n: 'Kingyo-sukui', e: '🐠', d: 'Tu red de papel (poi) da vueltas sobre la tina. Toca cuando un pececito esté debajo. Cada intento moja el papel: tienes 6 intentos.', how: () => '👆 Toca con un pez debajo',
  run: async (S0, premio = () => {}) => { const rival = pulsoPuesto(S0);
    const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, mon } = await soloScene(S0, ['#141a4a', '#2a2a6a', '#6a4a8a'], 0x8a8478); mon.position.set(-1.32, 0, 3.04); mon.rotation.y = 2.57;
    tapizYatai(sc,'kingyo',8.2,7.64,0,.003,0);
    puestoYatai(sc,'kingyo');
    kingyoTub(sc);
    const water=aguaKingyo(sc,TH);
    const bowl = fishBowl(sc); bowl.position.set(1.25, 0, 3.05);
    const fish = []; for (let k = 0; k < 7; k++) { const f = goldfish(k); f.scale.setScalar(1.6); f.position.y = .49; sc.add(f); fish.push({ f, a: k*2*Math.PI/7+rnd(-.18,.18), r:.69+k*.178, desfase:rnd(0,6.28), s: rnd(.5, 1.1) * (Math.random() < .5 ? 1 : -1), on: true }); }
    const poi = makePoi(); poi.position.y = .7; sc.add(poi); let dip = 0, live = false;
    const catchable = () => {
      let best = null, dist = .5;
      for (const o of fish) if (o.on) {
        const d = Math.hypot(o.f.position.x - poi.position.x, o.f.position.z - poi.position.z);
        if (d < dist) { best = o; dist = d; }
      }
      return best;
    };
    const signal = mesh(new TH.RingGeometry(.53,.57,36),new TH.MeshBasicMaterial({color:0xffda63,side:TH.DoubleSide}),0,0,0);
    signal.rotation.x = -Math.PI/2; signal.renderOrder=4; signal.visible = false; signal.castShadow = false; poi.add(signal);
    const ajustar = planoYatai(st,new TH.Vector3(0,.39,.69),6.6,6.1,5.97,.45); let tries = 6, got = 0, busy = false; const tg = F.tags(st, [mon], 'sm fzp-score');
    // El rastro celeste anticipa la curva de la red. El radio de captura es fijo.
    let curso=0;
    const pezCerca=()=>fish.some(o=>o.on && Math.hypot(o.f.position.x-poi.position.x,o.f.position.z-poi.position.z)<.73);
    const cuenta=new TH.RingGeometry(.042,.075,12);
    const camino=[1,2,3,4,5].map(i=>{
      const m=new TH.Mesh(cuenta,new TH.MeshBasicMaterial({color:0xcefff8,transparent:true,opacity:1-i*.105,depthWrite:false}));
      m.rotation.x=-Math.PI/2; m.scale.setScalar(1.6-i*.14);sc.add(m);return m;
    });
    const tagTxt = () => `${PR.ICO.fish} ${got} <span style="margin-left:.35em">${[...Array(6)].map((_, j) => PR.ICO.poi(j < tries)).join('')}</span>`; tg.set(0, tagTxt()); tg.place();
    const presagio=new TH.Mesh(new TH.RingGeometry(.31,.35,32,1,.35,Math.PI*1.78),
      new TH.MeshBasicMaterial({color:0xffdb7b,transparent:true,depthWrite:false}));
    presagio.rotation.x=-Math.PI/2; presagio.visible=false; sc.add(presagio);
    let avisoPez=null;
    const tap = async () => { if (!live || busy || dip > 0 || tries <= 0 || window.kPause?.paused) return; busy = true; tries--; dip = .35; signal.visible = false; poi.userData.tear(6 - tries);
      const c = catchable();
      presagio.visible=false; avisoPez=null;
      water.tocar(poi.position,!!c);
      st.grada?.dar(0,c?got>=3?'triunfo':'alegria':'susto');
      // La onda de un fallo deja clara la zona que realmente cubrió el papel.
      G.FZ_TRAZO?.(st,poi.position.clone().setY(.64),'onda',c?0x7cfff4:0xffb06e,.64,true);
      if (c) { c.on = false; got++; C.sfx.coin(2); act(mon, 'cheer', .8); const p0 = c.f.position.clone(), tgt = bowl.position.clone().add(new TH.Vector3(rnd(-.15, .15), .3, rnd(-.12, .12))); st.burst(p0.clone().setY(.7), ['#bfe8ff', '#fff'], 12, { spd: 2.5 });
        await st.tween(560, k => { c.f.position.set(p0.x + (tgt.x - p0.x) * k, p0.y + (tgt.y - p0.y) * k + Math.sin(k * Math.PI) * 1.5, p0.z + (tgt.z - p0.z) * k); c.f.rotation.z = Math.sin(k * 18) * .6; });
        c.f.scale.setScalar(1.1); c.f.rotation.z = 0; c.bowl = { a: rnd(0, 6), r: rnd(.08, .22) }; ripple(st, sc, tgt.clone().setY(.39), 0xbfe8ff); }
      else { C.sfx.lose(); st.burst(poi.position.clone(), ['#9fd8ff', '#fff'], 10, { spd: 2 }); }
      tg.set(0, tagTxt()); tg.place(); busy = false; };
    const off = soloTap(S0, tap), ck = F.clock(40); await C.countdown();
    await F.runLoop(st, (t, dt) => { ajustar(); water.tick(t,dt); ck.set(Math.min(40, t));
      // Red y peces desaceleran juntos, también si nadan en sentido opuesto.
      const antes = curso;
      dip = Math.max(0, dip - dt); curso += dt * (busy ? .26 : pezCerca() ? ((st.edicion==='s:kingyo') ? .42 : .64) : 1);
      poi.position.set(Math.cos(curso * .9) * 1.4, .72 - Math.sin(Math.min(1, dip / .35) * Math.PI) * .22, Math.sin(curso * 1.3) * 1.4);
      const pesca = curso-antes;
      fish.forEach(o => { if (!o.on) { if (o.bowl) { o.bowl.a += dt * 1.4; o.f.position.set(bowl.position.x + Math.cos(o.bowl.a) * o.bowl.r, .32, bowl.position.z + Math.sin(o.bowl.a) * o.bowl.r); o.f.rotation.y = -o.bowl.a - Math.PI / 2; if (o.f.userData.tail) o.f.userData.tail.rotation.y = Math.sin(t * 9) * .4; } return; }
        nadarKingyo(o,pesca); if (o.f.userData.tail) o.f.userData.tail.rotation.y = Math.sin(t * 12 + o.a * 5) * .5; });
      camino.forEach((m,i)=>{
        const u=curso+.32+i*.105;
        m.position.set(Math.cos(u*.9)*1.4,.64,Math.sin(u*1.3)*1.4);m.visible=!busy;
      });
       poi.rotation.y = Math.atan2(-poi.position.x, 3.4 - poi.position.z) * .5; poi.rotation.x = -.12; live = t < 40;
      // Cerrar el aro sobre el pez y bloquear el papel hasta sacar la red del agua.
      const fishInNet = live && tries > 0 && !busy && dip <= 0 && catchable();
      signal.visible = !!fishInNet;
      if (fishInNet) {
        const gap = Math.hypot(fishInNet.f.position.x - poi.position.x, fishInNet.f.position.z - poi.position.z);
        signal.scale.setScalar(.90 + gap * .56);
        // La estela se apaga durante la captura. Dejar sólo la silueta.
        for(const m of camino) m.visible=false;
        signal.material.color.setHex(gap < .32 ? 0x62ffbd : 0xffda63);
      }
      // El arco de espuma sigue al pez que va a cruzar en breve. La pista
      // predictiva no cambia el radio de captura ni consume papel al aparecer.
      let proximo=null;
      if(live && !busy && dip<=0 && !signal.visible){
        const u=curso+.32, px=Math.cos(u*.9)*1.4,pz=Math.sin(u*1.3)*1.4;
        let distancia=.46;
        for(const o of fish) if(o.on) {
          const a=o.a+o.s*.32,r=o.r+.21*Math.sin(a*1.7+o.desfase);
          const d=Math.hypot(Math.cos(a)*r-px,Math.sin(a)*r-pz);
          if(d<distancia) { distancia=d; proximo=o; }
        }
      }
      presagio.visible=!!proximo;
      if(proximo){
        if(avisoPez!==proximo) C.tone(640,0,.07,'sine',.037);
        presagio.position.copy(proximo.f.position).setY(.65);
        presagio.rotation.z=t*3; presagio.material.opacity=.76+.18*Math.sin(t*8);
      }
      avisoPez=proximo;
      premio(got/4,signal.visible?'¡Atrapa!':busy||dip>0?'Subiendo':proximo?'¡Se acerca!':'Espera',signal.visible);
      if (rival && !busy && dip<=0 && rival.intenta(dt,signal.visible ? 3.8*rival.ritmo : proximo ? .27 : .13,!signal.visible)) tap(); return (tries <= 0 || !live) && !busy && dip <= 0; });
    ck.rm(); off(); tg.rm(); const score = got / 4;
    if (premio.cierre) {
      poi.visible = signal.visible = presagio.visible = false;
      camino.forEach(o=>{o.visible=false;});
      return premio.cierre(mon,score,got + (got === 1 ? ' pez en la pecera' : ' peces en la pecera'),700);
    }
    premio(score, '¡Fin!');
    act(mon, score >= .35 ? 'cheer' : 'wave', 1.3);
    await sleep(700);
    return Math.min(1, score); } };

// El recorrido serpentea de fila en fila. Sólo el retorno a la primera
// esquina requiere levantar los palillos. El jugador ve la próxima pieza.
const plancha = [0,1,2,5,4,3,6,7,8];
const puntoTako = h => h<.45?'cruda':h<.8?'lista':'quemada';
// SOLO 3) Takoyaki: voltear a tiempo
// plancha de hierro con huecos, marco de madera, letrero たこ焼, salsas y picos de metal
const takoStand = (sc) => { const TH = T(), P = PR, g = new TH.Group(); sc.add(g);
  const iron = P.tex('iron', 256, 256, (c, w, h) => { c.fillStyle = '#26272a'; c.fillRect(0, 0, w, h); P.noise(c, w, h, 5000, .35, ['#111214', '#3a3c42', '#4a4030']); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = (i + .5) * w / 3, y = (j + .5) * h / 3, gr = c.createRadialGradient(x, y, 4, x, y, 40); gr.addColorStop(0, '#050505'); gr.addColorStop(.75, '#121214'); gr.addColorStop(.86, '#5a5a60'); gr.addColorStop(1, 'rgba(38,39,42,0)'); c.fillStyle = gr; c.beginPath(); c.arc(x, y, 40, 0, 7); c.fill(); } });
  const im = P.mat(0xffffff, { map: iron, metalness: .6, roughness: .38 }), side = P.mat(0x1c1c1e, { metalness: .7, roughness: .4 });
  P.add(g, new TH.BoxGeometry(4, .3, 4), [side, side, im, side, side, side], 0, .9, 0);
  for (let i = 0; i < 9; i++) { const x = -1.2 + (i % 3) * 1.2, z = -1.2 + Math.floor(i / 3) * 1.2; P.add(g, new TH.TorusGeometry(.5, .045, 8, 32), P.mat(0x3a3a40, { metalness: .8, roughness: .3 }), x, 1.05, z, Math.PI / 2); }
  const wd = P.woodM('#6a4024', '#2a160a'); P.add(g, new TH.BoxGeometry(4.6, .5, 4.6), wd, 0, .55, 0); P.add(g, new TH.BoxGeometry(4.9, .3, 4.9), P.woodM('#4a2c18', '#22120a'), 0, .15, 0);
  // brillo de la llama debajo de la plancha
  const sg = P.sign('tako', 512, 128, (c, w, h) => { c.fillStyle = '#d21f2e'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff6e0'; c.fillRect(0, h - 16, w, 16); c.fillRect(0, 0, w, 8); P.kanji(c, 'たこ焼', w / 2, h / 2 - 2, 82, '#ffffff', '#7a0a10'); });
  P.add(g, new TH.PlaneGeometry(3.2, .8), P.mat(0xffffff, { map: sg, roughness: .7, side: 2 }), 0, .5, 2.33);
  // botellas de salsa y mayonesa, y cuenco de jengibre rojo
  const sb = P.add(g, P.lathe([[0, 0], [.16, 0], [.17, .03], [.17, .5], [.12, .6], [.05, .66], [.04, .76], [0, .78]], 24), P.mat(0x5a2a10, { roughness: .15 }), 2.9, 0, -1.4); const my = P.add(g, P.lathe([[0, 0], [.15, 0], [.16, .04], [.16, .46], [.1, .56], [.04, .6], [.03, .7], [0, .72]], 24), P.mat(0xfff8e8, { roughness: .2 }), 2.95, 0, -.85);
  P.add(g, new TH.ConeGeometry(.03, .1, 10), P.mat(0xd21f2e), 2.95, .76, -.85); P.add(g, new TH.CylinderGeometry(.06, .06, .05, 12), P.mat(0x1a1a1a), 2.9, .8, -1.4);
  P.add(g, P.lathe([[0, 0], [.12, 0], [.28, .14], [.3, .2], [0, .19]], 24), P.mat(0xf8f4ec, { roughness: .25 }), 2.95, 0, -.2); for (let k = 0; k < 14; k++) P.add(g, new TH.BoxGeometry(.05, .02, .02), P.mat(0xe0304a, { roughness: .5 }), 2.95 + rnd(-.18, .18), .2, -.2 + rnd(-.18, .18), 0, rnd(0, 3));
  return g; };
const takoPick = () => { const TH = T(), P = PR, g = new TH.Group(); P.add(g, new TH.CylinderGeometry(.012, .006, .9, 8), P.mat(0xc8ccd4, { metalness: .9, roughness: .2 }), 0, -.45, 0); P.add(g, new TH.CylinderGeometry(.045, .04, .55, 12), P.woodM('#c89a60', '#7a5030', .5), 0, .27, 0); return g; };
const batterTex = () => PR.tex('batter', 256, 128, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); PR.noise(c, w, h, 3000, .3, ['#c8b090', '#ffffff', '#a88a60']); for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(120,80,40,.18)'; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 4 + Math.random() * 8, 2 + Math.random() * 4, Math.random() * 3, 0, 7); c.fill(); } });
SOLO.takoyaki = { n: 'Takoyaki al Punto', e: '🐙', d: 'La luz recorre las bolitas de takoyaki. Toca para voltear la que está iluminada: dorada da punto, cruda no sirve y quemada resta. Las quemadas se reponen solas. 20 segundos.', how: () => '👆 Voltea las doradas',
  run: async (S0, premio = () => {}) => { const rival = pulsoPuesto(S0);
    const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, mon } = await soloScene(S0, ['#ffb070', '#ffd0a8', '#fff0e0'], 0x8a8478); mon.position.set(-1.53, 0, 3.04); mon.rotation.y = 2.43;
    tapizYatai(sc,'takoyaki',8.07,6.97,0,.004,0);
    puestoYatai(sc,'takoyaki');
    takoStand(sc); const bt = batterTex();
    const balls = []; for (let k = 0; k < 9; k++) { const b = PR.add(sc, new TH.SphereGeometry(.42, 32, 22), PR.mat(0xf2e3b0, { map: bt, bumpMap: bt, bumpScale: .02, roughness: .55 })); b.position.set(-1.2 + (k % 3) * 1.2, 1.25, -1.2 + Math.floor(k / 3) * 1.2);
      const sk = PR.add(sc, new TH.RingGeometry(.4, .5, 32), PR.mat(0xf2e3b0, { map: bt, roughness: .7, side: 2 }), b.position.x, 1.07, b.position.z, -Math.PI / 2); sk.castShadow = false; balls.push({ b, sk, h: rnd(0, .4), r: rnd(.12, .2) }); }
    // anillo de luz que recorre las bolitas
    const hl = new TH.Mesh(new TH.TorusGeometry(.56, .05, 10, 40), new TH.MeshBasicMaterial({ color: 0x3dd6ff, transparent: true, opacity: .95, depthWrite: false })); hl.rotation.x = Math.PI / 2; sc.add(hl);
    const hg = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0x3dd6ff, transparent: true, opacity: .5, depthWrite: false, blending: TH.AdditiveBlending })); hg.scale.setScalar(1.8); sc.add(hg);
    const pk = [takoPick(), takoPick()]; pk.forEach(p => sc.add(p)); let pkT = 0, volteando;
    const puntero = new TH.Vector3(-1.2,0,-1.2);
    // Un aro segmentado marca el tiempo restante sobre la pieza seleccionada.
    const pulso = new TH.Mesh(new TH.RingGeometry(.584,.638,48,1,Math.PI/2),
      new TH.MeshBasicMaterial({color:0xfff6bf,side:TH.DoubleSide}));
    pulso.rotation.x = -Math.PI/2;
    sc.add(pulso);
    // vapor que sube de la plancha
    const steam = []; for (let k = 0; k < 14; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); sc.add(s); steam.push({ s, t: rnd(0, 1.6), x: rnd(-1.5, 1.5), z: rnd(-1.5, 1.5) }); }
    const pale = new TH.Color(0xf0d898), char = new TH.Color(0x784117), raw = new TH.Color(0xf6ecc8), gold = new TH.Color(0xd8902e), gold2 = new TH.Color(0xb8701e), burnt = new TH.Color(0x3a2410), tmp = new TH.Color();
    const colAt = (h) => h < .45 ? tmp.copy(raw).lerp(pale, h / .45) : h < .8 ? tmp.copy(gold).lerp(gold2, (h - .45) / .35) : tmp.copy(char).lerp(burnt, Math.min(1, (h - .8) / .2));
    const ajustar = planoYatai(st,new TH.Vector3(0,.68,.48),6.57,6.02,5.34,1.18); let pts = 0, cur = 0, ct = 0, live = false; const tg = F.tags(st, [mon], 'sm fzp-score'); tg.set(0, PR.ICO.tako + ' 0'); tg.place();
    // La marca pequeña avanza un hueco por delante de los palillos.
    const soon = new TH.Mesh(new TH.RingGeometry(.10, .16, 20), new TH.MeshBasicMaterial({ color: 0xfff5c8 }));
    soon.rotation.x = -Math.PI / 2;
    sc.add(soon);
    // La siguiente pieza anuncia su punto de cocción. Las piezas crudas
    // atraviesan la zona más deprisa y las listas dejan tiempo para pulsar.
    const ventana = h => h>=.45 && h<.8 ? .56 : h<.34 || h>=.8 ? .32 : .42;
    let paso=.46, turno=0, servido=false, cadena=0, fresca=0;
    const tap = () => {
      if (!live || pkT>0 || servido || window.kPause?.paused) return;
      const o=balls[cur], estado=puntoTako(o.h);
      // Cada hueco se puede voltear una sola vez por visita.
      servido=true;
      let nota='';
      if(estado==='lista'){
        pts++; cadena++; C.sfx.coin(1); act(mon,'cheer',.6);
        // Dos buenos giros bajan brevemente el fuego bajo las piezas
        // ya doradas. El tiempo de las crudas y los puntos no cambian.
        if(cadena===2){fresca=2.4;cadena=0; nota=' · Fuego suave';}
        st.burst(o.b.position.clone().setY(1.6),['#ffd45a','#fff'],12,{spd:2.5});
      } else {
        cadena=0;
        if(estado==='quemada'){
          pts=Math.max(0,pts-1); C.sfx.lose(); nota=' · Quemada';
          st.burst(o.b.position.clone().setY(1.6),['#3a3a3a','#777'],10,{spd:1.5});
        } else {C.tone(200,0,.08,'sine',.06);nota=' · Muy pronto';}
      }
      st.grada?.dar(0,estado==='lista'?cadena?'alegria':'triunfo':estado==='quemada'?'pena':'susto');
      if(estado==='lista') G.FZ_TRAZO?.(st,o.b.position.clone().setY(1.74),'flor',cadena?0xffdb4e:0x58eafa,cadena?.46:.74,true);
      const b0=o.b.rotation.x;
      st.tween(250,k=>{o.b.rotation.x=b0+Math.PI*k;o.b.position.y=1.25+Math.sin(k*Math.PI)*.25;});
      o.h=0; pkT=.25; volteando=o.b;
      tg.set(0,PR.ICO.tako+' '+pts+nota); tg.place();
    };
    const off = soloTap(S0, tap); const ck = F.clock(20); await C.countdown();
    await F.runLoop(st, (t, dt) => { ajustar(); live = t < 20; ck.set(t); fresca=Math.max(0,fresca-dt);
      pulso.material.color.setHex(fresca ? 0x61faff : 0xfff6bf);
      balls.forEach(o => { const prev = o.h;
        o.h += o.r*dt*((st.edicion==='s:takoyaki') && Math.abs(o.b.position.x)>1 && Math.abs(o.b.position.z)>1 ? .7 : 1)*(fresca && puntoTako(o.h)==='lista' ? .52 : 1);
        // Si se dora bajo el cursor, hay tiempo de reaccionar antes
        // del salto. Cada pieza cruza este umbral una vez por cocción.
        if (o===balls[cur] && prev<.45 && o.h>=.45) paso=Math.max(paso,ct+.32);
        // Si el jugador evita las piezas quemadas, la plancha debe seguir dando oportunidades.
        if (o.h >= 1.02) {
          o.h = 0;
          st.tween(320, k => { o.b.position.y = 1.25 + Math.sin(k * Math.PI) * .33; });
        }
        o.b.material.color.copy(colAt(o.h)); o.sk.material.color.copy(o.b.material.color);
        if (prev < .72 && o.h >= .72) st.burst(o.b.position.clone().setY(1.68), ['#fff5d8','#ffffff'], 4, { spd: .55, size: .15, g: -.6 });
      });
      ct += dt; while (ct >= paso - 1e-9) {
        ct -= paso; turno=(turno+1)%plancha.length; cur=plancha[turno]; servido=false;
        paso=ventana(balls[cur].h)+(turno===0 ? .09:0);
      } const cb = balls[cur].b, heat = balls[cur].h;
      const tint = heat >= .8 ? 0xff3947 : heat >= .72 ? 0xffbc30 : heat >= .45 ? 0x50ffd2 : 0x71aafc;
      const prox=balls[plancha[(turno+1)%plancha.length]], next=prox.b;
      soon.position.set(next.position.x, 1.7, next.position.z);
      const leve=puntoTako(prox.h)==='lista' ? Math.min(fresca,paso-ct) : 0;
      // El anticipo de las esquinas debe respetar el fuego lento de esa edición.
      const esquina=st.edicion==='s:takoyaki' && Math.abs(next.position.x)>1 && Math.abs(next.position.z)>1;
      const prevista=(prox.h+prox.r*(esquina?.7:1)*(paso-ct-.48*leve))%1.02;
      soon.material.color.setHex(prevista>=.8?0xff6251:prevista>=.45?0xffd240:0x91dfff);
      soon.scale.setScalar(1.6 - .46*ct/paso);
      hl.material.color.setHex(tint); hg.material.color.setHex(tint);
      hl.position.set(cb.position.x, 1.07, cb.position.z); hg.position.set(cb.position.x, 1.3, cb.position.z); hl.scale.setScalar(1 + Math.sin(t * 10) * .04);
      pulso.position.copy(hl.position); pulso.position.y += .035;
      pulso.geometry.setDrawRange(0,6*Math.ceil(48*(1-ct/paso)));
      pkT = Math.max(0, pkT - dt);
      // Al pasar de fila, los pinchos terminan el giro en la pieza que
      // se tocó y viajan elevados hasta la siguiente en vez de teletransportarse.
      const destino = pkT > 0 ? volteando : cb;
      const salto = puntero.distanceToSquared(destino.position)>4;
      puntero.lerp(destino.position,1-Math.exp(-(salto ? 28 : 38)*dt));
      const dp = Math.sin(pkT*4*Math.PI);
      const alzar = Math.min(.38,puntero.distanceTo(destino.position)*.34);
      pk.forEach((p,j)=>{
        const lado=j?1:-1;
        p.position.set(puntero.x+lado*(.34-.075*dp),2.13+alzar-.19*dp,puntero.z+.2);
        p.rotation.set(-.35,0,-lado*(.35+.05*dp));
      });
      steam.forEach(q => { q.t += dt; if (q.t > 1.8) { q.t = 0; q.x = rnd(-1.5, 1.5); q.z = rnd(-1.5, 1.5); } const k = q.t / 1.8; q.s.position.set(q.x + Math.sin(q.t * 2) * .1, 1.4 + k * 1.6, q.z); q.s.scale.setScalar(.4 + k * .9); q.s.material.opacity = Math.sin(k * Math.PI) * .22; });
      const flip = live && !servido && pkT<=0 && puntoTako(heat)==='lista';
      premio(pts / 10, flip ? '¡Voltea!' : heat >= .8 ? 'Quemada' : 'Espera', flip);
      // La CPU también puede confundirse con el azul a punto de dorarse.
      if (rival && !servido && pkT<=0 &&
        (flip ? rival.intenta(dt,2.25*rival.ritmo) :
          heat>.36 && heat<.45 && rival.intenta(dt,.32,true))) tap();
      return t >= 20 && pkT<=0;
    });
    ck.rm(); off(); tg.rm(); const score = pts / 10;
    if (premio.cierre) {
      hl.visible = hg.visible = soon.visible = pulso.visible = false;
      pk.forEach(p => { p.visible = false; });
      return premio.cierre(mon,score,pts + (pts === 1 ? ' takoyaki listo' : ' takoyaki listos'),700);
    }
    premio(score, '¡Fin!');
    act(mon, score >= .35 ? 'cheer' : 'wave', 1.3);
    await sleep(700);
    return Math.min(1, score); } };

// La tolerancia en el centro conserva un mínimo de tiempo para tocar
// en las últimas capas aunque la fresadora viaje casi al doble de velocidad.
const corteHielo = (centro,base,nivel) => {
  const distancia=Math.abs(centro-base.x);
  const margen=Math.min(.21,Math.max(.08+.011*nivel,base.w*.05));
  const pleno=distancia<=margen && distancia<base.w;
  return {pleno,margen:Math.min(base.w,margen),queda:pleno?base.w:Math.max(0,base.w-distancia)};
};
// SOLO 4) Torre de kakigōri
// hielo raspado con jarabe: costados nevados con el jarabe que escurre y tapa brillante
const iceMat = (() => { const memo = {}; return (hex) => { if (memo[hex]) return memo[hex]; const P = PR;
  const side = P.tex('iceS' + hex, 256, 96, (c,w,h) => {
    const gr = c.createLinearGradient(0,0,0,h);
    gr.addColorStop(0,hex); gr.addColorStop(.42,hex+'bb'); gr.addColorStop(.85,'#f8feff'); gr.addColorStop(1,'#b3d8f6');
    c.fillStyle='#f6fbff'; c.fillRect(0,0,w,h);
    c.fillStyle=gr; c.fillRect(0,0,w,h);
    c.fillStyle=hex; c.beginPath(); c.moveTo(0,0);
    // El jarabe se agrupa en gotas. Lomos largos y cortos de distinto grosor.
    for(let i=0;i<16;i++){
      const x=16*i, d=24+Math.random()*48, r=4+Math.random()*3;
      c.lineTo(x,17); c.quadraticCurveTo(x+8-r,13,x+8-r,d-r);
      c.arc(x+8,d-r,r,Math.PI,0,true);
      c.quadraticCurveTo(x+8+r,15,x+16,17);
    }
    c.lineTo(w,0); c.closePath(); c.fill();
    c.fillStyle='#ffffff88'; c.fillRect(0,3,w,3);
    P.noise(c,w,h,900,.4,['#ffffff','#dff0ff']);
  });
  const top = P.tex('iceT' + hex, 128, 128, (c, w, h) => { c.fillStyle = hex; c.fillRect(0, 0, w, h); P.noise(c, w, h, 700, .4, ['#ffffff', '#00000033']); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(w * .35, h * .3, 30, 12, -.4, 0, 7); c.fill(); });
  const s = P.mat(0xffffff, { map: side, roughness: .55, bumpMap: side, bumpScale: .01 }), tp = P.mat(0xffffff, { map: top, roughness: .18 }), bt = P.mat(0xf6fbff, { roughness: .7 });
  return (memo[hex] = [s, s, tp, bt, s, s]); }; })();
// copa de cristal, mantel de paja y bandera 氷
const kakiSet = (sc) => { const TH = T(), P = PR, g = new TH.Group(); sc.add(g);
  const goza = P.tex('goza', 128, 128, (c, w, h) => { c.fillStyle = '#c8b070'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 4) { c.fillStyle = y % 8 ? '#b89c58' : '#d8c080'; c.fillRect(0, y, w, 2); } c.fillStyle = '#2a5a3a'; c.fillRect(0, 0, w, 6); c.fillRect(0, h - 6, w, 6); }, [3, 3]);
  P.add(g, new TH.CircleGeometry(2.2, 48), P.mat(0xffffff, { map: goza, roughness: .9 }), 0, .01, 0, -Math.PI / 2);
  P.add(g, P.lathe([[0, 0], [.75, 0], [.78, .02], [.5, .06], [.14, .08], [.1, .14], [.12, .2], [.6, .23], [1.32, .27], [1.36, .3], [1.3, .3], [.6, .26], [0, .24]], 48), P.mat(0xcfeaff, { transparent: true, opacity: .55, roughness: .04, metalness: .15, side: 2 }));
  P.add(g, new TH.TorusGeometry(1.34, .025, 8, 64), P.mat(0x8ad0ff, { roughness: .05, metalness: .3, transparent: true, opacity: .8 }), 0, .3, 0, Math.PI / 2);
  const flag = P.sign('kori', 256, 300, (c, w, h) => { c.fillStyle = '#fdfdfb'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a5ac8'; c.beginPath(); c.moveTo(0, h * .72); for (let x = 0; x <= w; x += 8) c.lineTo(x, h * .72 + Math.sin(x * .05) * 8); c.lineTo(w, h); c.lineTo(0, h); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, h * .8); for (let x = 0; x <= w; x += 8) c.lineTo(x, h * .8 + Math.sin(x * .05 + 1.5) * 6); c.lineTo(w, h * .86); c.lineTo(0, h * .86); c.fill(); P.kanji(c, '氷', w / 2, h * .36, 170, '#d21f2e'); c.fillStyle = '#d21f2e'; for (let x = 0; x < w; x += 22) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 11, 14); c.lineTo(x + 22, 0); c.fill(); } });
  const fl = new TH.Group(); fl.position.set(-2.6, 0, -.6); g.add(fl); P.add(fl, new TH.CylinderGeometry(.04, .05, 3.2, 10), P.woodM('#d8b880', '#8a6a40'), 0, 1.6, 0); P.add(fl, new TH.CylinderGeometry(.015, .015, 1.15, 6), P.woodM('#d8b880', '#8a6a40'), .58, 3.05, 0, 0, 0, Math.PI / 2);
  const cloth = P.add(fl, new TH.PlaneGeometry(1.1, 1.3, 8, 8), P.mat(0xffffff, { map: flag, side: 2, roughness: .85 }), .6, 2.4, 0); g.userData.flag = cloth;
  return g; };
// máquina de raspar hielo (hierro rojo con rueda dorada) que va encima del bloque
const iceMachine = () => { const TH = T(), P = PR, g = new TH.Group(), red = P.mat(0xc8202a, { metalness: .5, roughness: .3 }), gold = P.mat(0xd8a640, { metalness: .9, roughness: .25 }), steel = P.mat(0xc8ccd4, { metalness: .9, roughness: .2 });
  const carcasa=P.add(g, new TH.CylinderGeometry(.42, .5, .5, 24), red.clone()); P.add(g, new TH.CylinderGeometry(.52, .52, .06, 24), gold, 0, -.26, 0); P.add(g, new TH.BoxGeometry(.5, .5, .5), P.mat(0xe8f6ff, { transparent: true, opacity: .7, roughness: .05 }), 0, .45, 0);
  P.add(g, new TH.BoxGeometry(.14, .9, .14), red, 0, .55, 0); P.add(g, new TH.BoxGeometry(.9, .1, .14), red, 0, 1.0, 0);
  const wheel = new TH.Group(); wheel.position.set(.5, .55, 0); g.add(wheel); P.add(wheel, new TH.TorusGeometry(.3, .035, 8, 32), gold, 0, 0, 0, 0, Math.PI / 2); for (let k = 0; k < 6; k++) P.add(wheel, new TH.BoxGeometry(.02, .58, .03), gold, 0, 0, 0, k * Math.PI / 6); P.add(wheel, new TH.CylinderGeometry(.03, .03, .3, 8), steel, 0, .26, 0, 0, 0, Math.PI / 2).position.set(.15, .3, 0);
  // Un eje real conecta la rueda al cabezal. De perfil sólo se veía una raya.
  P.add(g,new TH.CylinderGeometry(.055,.055,.58,10),steel,.26,.55,0,0,0,Math.PI/2);
  P.add(wheel,new TH.CylinderGeometry(.08,.08,.08,12),red,.045,0,0,0,0,Math.PI/2);
  g.rotation.y=-.83;
  const placa=PR.sign('frente-hielo',256,96,(c,w,h)=>{
    c.fillStyle='#b31c35'; c.fillRect(0,0,w,h);
    c.fillStyle='#ffcb53'; c.fillRect(0,3,w,5); c.fillRect(0,h-8,w,5);
    for(const x of [44,128,212]) PR.kanji(c,'氷',x,53,58,'#fff5ce','#891535');
  });
  const cuerpo=carcasa.material;
  cuerpo.color.setHex(0xffffff); cuerpo.map=placa; cuerpo.metalness=.13;
  cuerpo.emissiveMap=placa; cuerpo.emissive.setHex(0x532c1a);
  g.userData.wheel = wheel; return g; };
SOLO.kakigori = { n: 'Torre de Kakigōri', e: '🍧', d: 'Un bloque de hielo raspado va y viene. Toca para soltarlo encima de la torre: lo que sobresale se cae. ¡Haz la torre más alta!', how: () => '👆 Toca para soltar',
  run: async (S0, premio = () => {}) => { const rival = pulsoPuesto(S0);
    const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, mon } = await soloScene(S0, ['#a8e6ff', '#d8f4ff', '#fffaf0'], 0x8fbf6a); mon.position.set(2.4, 0, 1.5); mon.rotation.y = -Math.PI / 4;
    tapizYatai(sc,'kakigori',7.9,5.89,0,.004,0);
    puestoYatai(sc,'kakigori');
    const SY = ['#ff4774', '#3cc3ff', '#ffbc25', '#69d259', '#aa72fc']; let w = 1.8, x = 0, lvl = 0, mov = null, dirn = 1, done = true; const H = .38;
    const set = kakiSet(sc); const mach = iceMachine(); sc.add(mach); let top = { x: 0, w }; const bits = [];
    const snow = []; for (let k = 0; k < 18; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffffff, transparent: true, opacity: .8, depthWrite: false })); s.scale.setScalar(.12); sc.add(s); snow.push({ s, t: rnd(0, .6), dx: rnd(-.2, .2), dz: rnd(-.2, .2) }); }
    // Mantener el tamaño de las gotas del jarabe al cortar el bloque.
    const iceGeo = width => {
      const geo = new TH.BoxGeometry(width,H,1.2), uv = geo.attributes.uv;
      for (let i=8; i<uv.count; i++) uv.setX(i,.5+(uv.getX(i)-.5)*width/1.8);
      return geo;
    };
    const spawn = () => { const m = new TH.Mesh(iceGeo(w), iceMat(SY[lvl % 5])); m.castShadow = m.receiveShadow = true; // Alternar la entrada obliga a leer el encaje de cada capa.
      dirn = lvl%2 ? -1 : 1; x=-3*dirn;
      m.position.set(x, .3 + H / 2 + lvl * H, 0); sc.add(m); mov = m; };
    const tg = F.tags(st, [mon], 'sm fzp-score'); tg.set(0, PR.ICO.ice + ' 0'); tg.place(); spawn();
    // pedazo que sobresale: se corta y cae girando
    const chop = (L0, R0, y, col) => { if (R0 - L0 < .03) return; const b = new TH.Mesh(iceGeo(R0 - L0), iceMat(col)); b.castShadow = true; b.position.set((L0 + R0) / 2, y, 0); sc.add(b); bits.push({ b, v: (L0 + R0) / 2 > top.x ? 1 : -1, vy: 0, t: 0 }); };
    const encuadra = () => {
      // Se ven el borde del bloque y la rueda en ambos extremos del vaivén.
      const ancho = 2 * (3+Math.max(w*.5,.71)+.11);
      const d = ancho/(2*Math.tan(st.cam.fov*Math.PI/360)*st.cam.aspect)+.52;
      st.look(new TH.Vector3(0,1.25+lvl*H*.62,0),
        Math.max(6.65+lvl*.36,d)/(st.portrait?1.3:1), 2.52);
    };
    const exact = () => corteHielo(x,top,lvl).pleno;
    // La línea oscura marca la base útil. El color muestra qué parte se conservaría.
    const guide = new TH.Mesh(new TH.BoxGeometry(1,.07,.04), new TH.MeshBasicMaterial({ color: 0x413555 }));
    const overlap = new TH.Mesh(new TH.BoxGeometry(1,.05,.04), new TH.MeshBasicMaterial({ color: 0xffbe44 }));
    guide.visible = overlap.visible = false; sc.add(guide, overlap);
    // Los topes flanquean los cortes reales, incluso en las bases muy estrechas.
    const tope = new TH.Mesh(new TH.BoxGeometry(.038,.43,.045), overlap.material);
    const bordes = [tope, tope.clone()];
    sc.add(...bordes);
    // Dos líneas verticales de escarcha proyectan el ancho útil de la nueva capa.
    const encaje=new TH.Mesh(new TH.BoxGeometry(.045,H,.04),new TH.MeshBasicMaterial({color:0xccffff}));
    const guias=[encaje,encaje.clone()]; sc.add(...guias);
    // Plantilla de escarcha sobre la que encaja la pieza. El marco
    // desaparece al acertar y jamás oculta el jarabe de las capas colocadas.
    const patron=C.canvasTex(192,48,c=>{
      c.fillStyle='#12234b66'; c.fillRect(0,0,192,48);
      c.strokeStyle='#99f4ff'; c.lineWidth=3;
      c.setLineDash([11,5]); c.strokeRect(2,2,188,44);
      c.fillStyle='#f2ffff';
      for (const lado of [-1,1]){
        c.save(); c.translate(96,24); c.scale(lado,1);
        c.beginPath(); c.moveTo(14,0); c.lineTo(31,12); c.lineTo(31,-12); c.fill();
        c.restore();
      }
    });
    const plantilla=new TH.Mesh(new TH.PlaneGeometry(1,H),new TH.MeshBasicMaterial({
      map:patron,transparent:true,depthWrite:false
    }));
    plantilla.visible=false;sc.add(plantilla);
    let release = 0, aspect = st.cam.aspect;
    // Dos capas seguidas sin cortar enfrían la siguiente. La guía azul
    // marca la zona de precisión y muestra cuándo queda activa la ventaja.
    let hilo=0, frio=false;
    const nucleo=new TH.Mesh(new TH.BoxGeometry(1,.088,.026),new TH.MeshBasicMaterial({color:0xc1feff}));
    sc.add(nucleo);
    const tap = () => { if (!mov || done || release > 0 || window.kPause?.paused) return;
      release = .18;
      const perfect = exact();
      hilo=perfect?hilo+1:0;
      frio=hilo===2;
      if(frio) hilo=0;
      if (perfect) x = top.x;
      const L = Math.max(x - w / 2, top.x - top.w / 2), R = Math.min(x + w / 2, top.x + top.w / 2); if (R - L < .08) { done = true; C.sfx.lose(); const m = mov, y0 = m.position.y; st.tween(500, k => { m.position.y = y0 - 3*k*k; m.rotation.z = 1.5*k; }); return; }
      const col = SY[lvl % 5], y = mov.position.y;
      st.grada?.dar(0,perfect?'triunfo':R-L<w*.6?'susto':'alegria');
      if (perfect) G.FZ_TRAZO?.(st,new TH.Vector3(top.x,y,.69),'hielo',frio?0x5acaff:0xa5ffff,frio?1:.69,false,Math.PI/6);
       if (x - w / 2 < L) chop(x - w / 2, L, y, col); if (x + w / 2 > R) chop(R, x + w / 2, y, col);
      w = R - L; const cx = (L + R) / 2; if (!perfect) { mov.geometry.dispose(); mov.geometry = iceGeo(w); } mov.position.x = cx; top = { x: cx, w }; lvl++; C.sfx.hit(); act(mon, 'jump', .6); st.burst(new TH.Vector3(cx, y + H / 2, .6), ['#ffffff', col], 10, { spd: 2 }); tg.set(0, PR.ICO.ice + ' ' + lvl + (frio ? ' · ¡Capa lenta!' : perfect ? ' · ¡Exacto!' : '')); tg.place(); encuadra(); if (lvl >= 12) { done = true; return; } spawn(); };
    encuadra(); st.camP.copy(st.camT); const off = soloTap(S0, tap), ck = F.clock(45); await C.countdown(); done = false;
    await F.runLoop(st, (t, dt) => { if (aspect !== st.cam.aspect) { aspect=st.cam.aspect; encuadra(); }
      if (mov && !done) {
        release -= dt;
        // Suavizar el paso sobre bases finas, sin detener ni colocar la pieza por el jugador.
        const slow = (.37+.63*(1-Math.min(1,w))) * Math.max(0, 1-Math.abs(x-top.x)/.82);
        x += dirn * dt * (frio ? ((st.edicion==='s:kakigori') ? .5 : .69) : 1) * (2.2 + lvl * .22) * (1 - slow * .72); if (x > 3) { x = 6-x; dirn = -1; } if (x < -3) { x = -6-x; dirn = 1; } mov.position.x = x; if (rival && Math.abs(x-top.x) < .25*rival.error && rival.intenta(dt,7.8)) tap(); }
      ck.set(t);
      const corte=corteHielo(x,top,lvl);
      const keep=corte.queda;
      const aligned = !done && keep>=.08 && keep>=w*.72;
      guide.visible = !done;
      guide.position.set(top.x, .3 + lvl * H, .635);
      guide.scale.x = w + .04;
      plantilla.visible=!done && !corte.pleno;
      plantilla.position.set(top.x,guide.position.y+H/2,.63);
      plantilla.scale.x=w;
      plantilla.material.opacity=1-.85*keep/w;
      nucleo.visible=!done; nucleo.scale.x=2*corte.margen;
      nucleo.position.set(top.x,guide.position.y,.69);
      nucleo.material.color.setHex(frio?0x3ae3ff:hilo?0xffea65:0xd2efff);
      overlap.visible = !done && keep >= .08;
      overlap.position.set(exact() ? top.x : (x + top.x) / 2, guide.position.y, .66);
      overlap.scale.x = Math.max(.01, keep);
      overlap.material.color.setHex(exact() ? 0xffffff : aligned ? 0x52ffb1 : 0xffbe44);
      for (let j=0;j<2;j++) {
        const borde=bordes[j];
        const guia=guias[j];
        guia.visible=!done;
        guia.position.set(top.x+(j?.5:-.5)*w,guide.position.y+H*.5,.675);
        guia.material.color.setHex(corte.pleno?0x55ffcd:0xcbf6ff);
        borde.visible=overlap.visible;
        borde.position.set(overlap.position.x+(j ? .5 : -.5)*keep,guide.position.y+H/2,.654);
      }
      premio(lvl/9,done?'Fin':corte.pleno?'¡Exacto!':aligned?'¡Suelta!':
        keep>=.08?'Conservas '+Math.floor(keep/w*100)+' %':'Centra la capa',aligned);
      const my = .3 + lvl * H + H + .95; mach.position.set(mov && !done ? x : top.x, my, 0); mach.userData.wheel.rotation.x += dt * 9;
      snow.forEach(q => { q.t += dt; if (q.t > .6) { q.t = 0; q.dx = rnd(-.25, .25); q.dz = rnd(-.25, .25); } const k = q.t / .6; q.s.position.set(mach.position.x + q.dx, my - .3 - k * .85, q.dz); q.s.material.opacity = done ? 0 : .85 * (1 - k); });
      for (let k = bits.length - 1; k >= 0; k--) { const p = bits[k]; p.t += dt; p.vy -= dt * 9; p.b.position.x += p.v * dt * 1.2; p.b.position.y += p.vy * dt; p.b.rotation.z -= p.v * dt * 3; if (p.b.position.y < -1) { sc.remove(p.b); p.b.geometry.dispose(); bits.splice(k, 1); } }
      if (set.userData.flag) set.userData.flag.rotation.y = Math.sin(t * 1.6) * .18; return done || t > 45; });
    plantilla.visible = nucleo.visible = guide.visible = overlap.visible = false;
    bordes.concat(guias).forEach(b=>b.visible=false);
    // cereza de premio arriba de la torre
    let cereza;
    if (lvl > 0) { const ch = new TH.Group(); cereza = ch; PR.add(ch, new TH.SphereGeometry(.13, 20, 14), PR.mat(0xd8102a, { roughness: .12 })); PR.add(ch, new TH.CylinderGeometry(.01, .012, .3, 6), PR.mat(0x3a7a2a), .04, .18, 0, 0, 0, -.3); ch.position.set(top.x, .3 + lvl * H + .12, 0); sc.add(ch); }
    ck.rm(); off(); tg.rm(); const score = lvl / 9;
    if (premio.cierre) {
      mach.visible = false;
      snow.forEach(q => { q.s.visible = false; });
      bits.forEach(q => { q.b.visible = false; });
      if (mov && lvl < 12) mov.visible = false;
      const altura = .3 + lvl*H + .12;
      return premio.cierre(mon,score,lvl + (lvl === 1 ? ' capa de hielo' : ' capas de hielo'),900,{
        detalle: [top.x,altura,0],
        recoger: k => { if (cereza) cereza.position.y = altura + .54*(1-k)*(1-k); }
      });
    }
    premio(score, '¡Fin!');
    act(mon, score >= .35 ? 'cheer' : 'wave', 1.3);
    await sleep(900);
    return Math.min(1, score); } };

// SOLO 5) Yabusame: tiro con arco a caballo
SOLO.yabusame = { n: 'Yabusame', e: '🏹', d: 'Corres por la pista junto a los blancos de madera. Toca cuando un blanco quede frente a ti para disparar la flecha. Son 8 blancos.', how: () => '👆 Toca frente al blanco',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, mon } = await soloScene(S0, ['#bfe3ff', '#e6f4ff', '#fff8e6'], 0x8fbf6a);
    const track = mesh(new TH.BoxGeometry(2, .04, 200), Mt(0xc9a26b)); track.position.set(0, .02, -95); sc.add(track); for (let z = 0; z > -190; z -= 6) { const pine = G.FZ_PARTS.pine(.9); pine.position.set(-4, 0, z); sc.add(pine); }
    const tgs = []; for (let k = 0; k < 8; k++) { const g = new TH.Group(); g.position.set(2.6, 0, -14 - k * 20); const post = mesh(new TH.BoxGeometry(.12, 1.6, .12), Mt(0x6b4423)); post.position.y = .8; g.add(post); const bd = mesh(new TH.BoxGeometry(.06, .9, .9), Mt(0xfaf6ee)); bd.position.y = 1.9; g.add(bd); const eye = mesh(new TH.CylinderGeometry(.22, .22, .08, 16), Mt(0xd7261e)); eye.rotation.z = Math.PI / 2; eye.position.set(-.04, 1.9, 0); g.add(eye); sc.add(g); tgs.push({ g, bd, hit: false, done: false }); }
    let hits = 0, z = 0; const tg = F.tags(st, [mon], 'sm'); tg.set(0, '🏹 0'); tg.place();
    const tap = () => { const o = tgs.find(o => !o.done && Math.abs(o.g.position.z - z) < 1.3); C.tone(700, 0, .05, 'sine', .06); if (o) { o.done = true; o.hit = true; hits++; C.sfx.hit(); st.burst(o.g.position.clone().setY(1.9), ['#fff', '#ffd45a'], 14, { spd: 3 }); st.tween(300, k => o.bd.rotation.z = -k * 1.2); tg.set(0, '🏹 ' + hits); tg.place(); } };
    const off = soloTap(S0, tap); await C.countdown();
    await F.runLoop(st, (t, dt) => { z -= dt * 9; mon.position.set(0, 0, z); mon.rotation.y = Math.PI; st.look(new TH.Vector3(.8, 1, z - 3), 6, 2.6, -1); st.camP.copy(st.camT); tgs.forEach(o => { if (!o.done && o.g.position.z > z + 1.5) o.done = true; if (S0.pl[0].kind !== 'human' && !o.done && Math.abs(o.g.position.z - z) < .6 && Math.random() < .6) tap(); }); return z < -175; });
    off(); tg.rm(); return Math.min(1, hits / 7); } };

// ===================== PARA TODOS: Carrera en las nubes de Raijin =====================
MINI.nubes = { n: 'Nubes de Raijin', e: '☁️', d: 'Cada quien vuela en su nube. Muévete a los lados para atrapar los rayitos ⚡ y esquiva los nubarrones oscuros, que te paralizan un momento. 25 segundos.', how: () => '◀ ▶ para moverte',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#6fb6ff', '#bfe3ff', '#fff4e0'); st.setScene(sc); const n = S0.pl.length, LW = 3.4;
    for (let k = 0; k < 30; k++) { const c = mesh(new TH.SphereGeometry(rnd(1, 2.4), 12, 10), Mt(0xffffff, { roughness: 1 })); c.scale.y = .45; c.position.set(rnd(-20, 20), rnd(-6, -3), rnd(-60, 5)); sc.add(c); }
    const P = []; for (let i = 0; i < n; i++) { const g = new TH.Group(); const cx = F.laneX(i, n, LW); g.position.set(cx, 0, 2); sc.add(g); const cl = new TH.Group(); for (let k = 0; k < 5; k++) { const b = mesh(new TH.SphereGeometry(.45 + Math.random() * .2, 12, 10), Mt(0xffffff)); b.position.set((k - 2) * .35, 0, (k % 2) * .25); cl.add(b); } g.add(cl);
      const mon = await C.makeMon(S0.pl[i].c, 1.1); mon.position.y = .35; mon.rotation.y = Math.PI; g.add(mon); P.push({ g, cl, mon, cx, lane: 1, x: 0, pts: 0, stun: 0, cpu: G.FZ_CPU(S0.pl[i]) }); }
    const objs = []; const spawn = (z) => P.forEach((p, i) => { const bad = Math.random() < .3, lane = ri(3); const o = bad ? mesh(new TH.SphereGeometry(.5, 10, 8), Mt(0x45405a, { roughness: 1 })) : C.emojiSprite('⚡', .7); o.position.set(p.cx + (lane - 1) * 1, .8, z); sc.add(o); objs.push({ o, i, lane, bad, on: true }); });
    for (let z = -6; z > -60; z -= 4) spawn(z);
    G.FZ_FIT(st, new TH.Vector3(0, .5, -2), 6 + n * 1.6, 4.5, (n - 1) / 2 * LW + 1.2, 2); st.camP.copy(st.camT); const tg = F.tags(st, P.map(p => p.mon), 'sm');
    const off = F.pads2(S0.pl, (i, s) => { const p = P[i]; if (p.stun > 0) return; p.lane = Math.max(0, Math.min(2, p.lane + (s ? 1 : -1))); C.tone(600 + s * 100, 0, .04, 'sine', .04); });
    const ck = F.clock(25); await C.countdown(); let next = -60;
    await F.runLoop(st, (t, dt) => { ck.set(t); const v = 8 + t * .25; objs.forEach(ob => { ob.o.position.z += v * dt; if (ob.o.position.z > 6) { sc.remove(ob.o); ob.on = false; } }); next += v * dt; if (next > -56) { spawn(-60); next = -60; }
      P.forEach((p, i) => { p.stun -= dt; p.x += ((p.lane - 1) - p.x) * Math.min(1, dt * 10); p.g.position.x = p.cx + p.x; p.g.position.y = Math.sin(t * 3 + i) * .12; p.cl.rotation.z = (p.lane - 1 - p.x) * -.4; p.mon.rotation.z = p.stun > 0 ? Math.sin(t * 30) * .2 : 0;
        if (p.cpu && Math.random() < dt * 3) { const ahead = objs.filter(o => o.on && o.i === i && o.o.position.z > -8 && o.o.position.z < 1); const good = ahead.find(o => !o.bad), bad = ahead.find(o => o.bad && o.lane === p.lane); const want = good ? good.lane : bad ? (p.lane + 1 + ri(2)) % 3 : p.lane; if (want !== p.lane) p.lane += want > p.lane ? 1 : -1; } });
      objs.forEach(ob => { if (!ob.on) return; const p = P[ob.i]; if (Math.abs(ob.o.position.z - 2) < .5 && ob.lane === p.lane) { ob.on = false; sc.remove(ob.o); if (ob.bad) { p.stun = 1; p.pts = Math.max(0, p.pts - 1); C.tone(120, 0, .2, 'sine', .1); act(p.mon, 'fall', 1); } else { p.pts++; C.sfx.coin(1); } tg.set(ob.i, '⚡ ' + p.pts); tg.place(); } }); return t > 25; });
    ck.rm(); off(); await sleep(600); tg.rm(); return F.rankBy(n, i => P[i].pts); } };
const NAMES = { daruma: '¡Infla-ruma!', arbol: 'Trepa-Daruma', matcha: 'Matcha Express', buda: 'Un, Dos, ¡Buda!', pesca: '¡Pica, Koi!', taiko: 'Don-Don Taiko', caballitos: 'Galope Loco', linternas: 'Lluvia de Luces', sumo: '¡Hakkeyoi! Gran Sumo', memoria: 'Farolitos Gemelos', nubes: 'Nube Veloz', bola: 'Bola Loca', carritos: 'Turbo Carritos',
  kendo: '¡MEN!', cuerda: 'Tira-Tira', mochi: 'Pum-Mochi', hane: 'Hane-Hane', karuta: 'Karuta Rayo', otoshi: 'Martillazo', shateki: 'Tiro de Feria', kingyo: 'Pesca-Pez', takoyaki: 'Taco-Volteo', kakigori: 'Torre Helada', yabusame: 'Flecha Veloz' };
setTimeout(() => [MINI, DUEL, SOLO].forEach(R => Object.keys(R).forEach(k => { if (NAMES[k]) R[k].n = NAMES[k]; })), 0);
})();
