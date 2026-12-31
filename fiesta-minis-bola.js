// Kotodama: «Bola Loca» (pedido de Mario 2026-12-17). Reemplaza a MINI.bola de fiesta.js.
// Todos van en una pelota sobre la cabeza del Gran Buda (rizos de bronce y moño ushnisha), con un borde de hielo que resbala y se va rompiendo.
// Caen burbujas «?» con un poder al azar: 🔼 bola gigante (empuja más) o 🔽 bola mini (te empujan más). Botón 💨 da un empujón hacia donde apunta la palanca.
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n);

// ---------- forma del terreno ----------
const RH = 5.2;               // radio de la cabeza (bronce)
const GLAZE = 4.3;            // desde aquí la cabeza ya tiene una capa de hielo
const RINGS = [6.0, 6.8, 7.6]; // repisa de hielo alrededor de la cabeza (se rompe de afuera hacia adentro)
const BREAK = [15, 25, 35];   // segundos en que se rompe cada anillo (el de afuera primero)
const DOME = 1.5, USH = .95, USR = 1.25; // altura de la coronilla y del moño (ushnisha)
const hAt = (r) => r <= RH ? DOME * (1 - (r / RH) * (r / RH)) + USH * Math.exp(-(r / USR) * (r / USR)) : -.1 * (r - RH);
const slope = (r) => r <= RH ? -2 * DOME * r / (RH * RH) - USH * 2 * r / (USR * USR) * Math.exp(-(r / USR) * (r / USR)) : -.1;
const BR = .75; // radio de la pelota normal
const POW = { big: { s: 1.65, m: 3.2, a: 1.1, t: 'GIGANTE', e: '🔼', col: '#ff6a3d' }, small: { s: .58, m: .35, a: 1.15, t: 'mini', e: '🔽', col: '#3dc8ff' } };
const PDUR = 6.5; // segundos que dura un poder

// torno (el three.js recortado no trae LatheGeometry): gira un perfil [Vector2(r, y)] alrededor del eje Y
const lathe = (pts, seg = 48, a0 = 0, al = Math.PI * 2) => { const TH = T(), pos = [], uv = [], idx = [], np = pts.length;
  for (let i = 0; i <= seg; i++) { const a = a0 + al * i / seg, s = Math.sin(a), c = Math.cos(a); for (let j = 0; j < np; j++) { pos.push(pts[j].x * s, pts[j].y, pts[j].x * c); uv.push(i / seg, j / (np - 1)); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < np - 1; j++) { const a = i * np + j, b = a + np, c = b + 1, d = a + 1; idx.push(a, b, d, b, c, d); }
  const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };

// textura de rizos (rahotsu): espiral de caracol
const curlTex = (C) => C.canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(54, 50, 6, 64, 64, 64); gr.addColorStop(0, '#d8b878'); gr.addColorStop(.55, '#8a6a3c'); gr.addColorStop(1, '#3a2a16'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#2a1c0c'; g.lineWidth = 5; g.beginPath(); for (let a = 0; a < Math.PI * 6; a += .1) { const r = 3 + a * 3.1; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.stroke();
  g.strokeStyle = '#f3dca0aa'; g.lineWidth = 2; g.beginPath(); for (let a = .4; a < Math.PI * 6; a += .1) { const r = 2 + a * 3.1; g.lineTo(62 + Math.cos(a) * r, 61 + Math.sin(a) * r); } g.stroke(); });
const iceTex = (C) => C.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d6f2ff'; g.fillRect(0, 0, w, h); for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(255,255,255,${rnd(.2, .7)})`; g.lineWidth = rnd(.5, 2.5); g.beginPath(); let x = rnd(0, w), y = rnd(0, h); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += rnd(-40, 40); y += rnd(-40, 40); g.lineTo(x, y); } g.stroke(); }
  for (let k = 0; k < 120; k++) { g.fillStyle = `rgba(255,255,255,${rnd(.3, .9)})`; g.fillRect(rnd(0, w), rnd(0, h), 2, 2); } });
const textSprite = (C, txt, col) => { const TH = T(); const t = C.canvasTex(512, 160, (g, w, h) => { g.font = '900 92px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 18; g.strokeStyle = '#fff'; g.strokeText(txt, w / 2, h / 2); g.fillStyle = col; g.fillText(txt, w / 2, h / 2); });
  const s = new TH.Sprite(new TH.SpriteMaterial({ map: t, transparent: true, depthTest: false })); s.scale.set(3.2, 1, 1); s.renderOrder = 20; return s; };

// Gran Buda (Daibutsu de Tōdai-ji) abajo: solo su cara y hombros se asoman debajo del borde
let DBB = null;
const loadBuda = async (TH) => { try { if (!TH.GLTFLoader) return null; DBB = DBB || fetch('img/fiesta/daibutsu.glb').then(r => r.ok ? r.arrayBuffer() : null).catch(() => null); const b = await DBB; if (!b) return null;
  const L = new TH.GLTFLoader(); if (TH.MeshoptDecoder) L.setMeshoptDecoder(TH.MeshoptDecoder); const gl = await new Promise((res, rej) => L.parse(b.slice(0), '', res, rej)); const m = gl.scene; m.updateMatrixWorld(true);
  const v = new TH.Vector3(), all = []; let y0 = 1e9, y1 = -1e9;
  m.traverse(o => { if (!o.isMesh) return; o.castShadow = false; o.receiveShadow = true; o.frustumCulled = false; const mt = o.material; if (mt) { mt.metalness = .45; mt.roughness = .42; if (mt.color) mt.color.multiplyScalar(1.15); }
    const p = o.geometry.attributes.position; for (let k = 0; k < p.count; k += 3) { v.set(p.getX(k), p.getY(k), p.getZ(k)).applyMatrix4(o.matrixWorld); all.push(v.x, v.y, v.z); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } });
  const h = y1 - y0; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; // ancho de la cabeza a la altura de la frente
  for (let k = 0; k < all.length; k += 3) { const y = all[k + 1]; if (y > y1 - .14 * h && y < y1 - .1 * h) { x0 = Math.min(x0, all[k]); x1 = Math.max(x1, all[k]); z0 = Math.min(z0, all[k + 2]); z1 = Math.max(z1, all[k + 2]); } }
  const g = new TH.Group(); m.position.set(-(x0 + x1) / 2, -y1, -(z0 + z1) / 2); g.add(m); return { g, w: x1 - x0, h }; } catch (e) { console.warn('daibutsu', e); return null; } };

// controles: palanca + botón 💨 empujón en la esquina de cada jugador
const pads = (players, onStick, onPush) => {
  const C = X(), $ = (s, el) => el.querySelector(s), box = document.createElement('div'); box.className = 'fz-pads'; const hs = players.map((p, i) => i).filter(i => players[i].kind === 'human');
  const cs = [['l', 'b'], ['r', 'b'], ['l', 't'], ['r', 't']]; const btns = {}, wl = [];
  hs.forEach((i, k) => { const [x, y] = cs[k]; const el = document.createElement('div'); el.className = `fz-spad ${x} ${y}`; el.style.setProperty('--c', C.COLS[i]);
    el.innerHTML = `<div class="fz-pad stick"><div class="knob"><img src="${C.img(players[i].c)}" alt=""></div></div><div class="fz-sbtns"><button class="fz-spush"><b aria-hidden="true">»</b><small>Empujón</small></button></div>`; box.appendChild(el);
    const st = $('.stick', el), knob = $('.knob', el); let id = null, c0 = null; const RR = 46;
    st.addEventListener('pointerdown', (e) => { if (id != null && id !== e.pointerId) return; e.preventDefault(); id = e.pointerId; try { st.setPointerCapture(id); } catch (_) { } const r = st.getBoundingClientRect(); c0 = [r.left + r.width / 2, r.top + r.height / 2]; knob.classList.add('on'); st.classList.add('on'); mv(e); });
    const mv = (e) => { if (e.pointerId !== id || !c0) return; let dx = e.clientX - c0[0], dy = e.clientY - c0[1]; const l = Math.hypot(dx, dy); if (l > RR) { dx *= RR / l; dy *= RR / l; } knob.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`; const m = Math.min(1, l / RR), kk = m < .1 ? 0 : (m - .1) / .9 / (m || 1); onStick(i, dx / RR * kk, dy / RR * kk); };
    const up = (e) => { if (e.pointerId !== id) return; id = null; c0 = null; knob.classList.remove('on'); st.classList.remove('on'); knob.style.transform = ''; onStick(i, 0, 0); };
    st.addEventListener('pointermove', mv); st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up); st.addEventListener('lostpointercapture', up); addEventListener('pointermove', mv); addEventListener('pointerup', up); wl.push(mv, up);
    const b = $('.fz-spush', el); btns[i] = b; b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); onPush(i); }); });
  // teclado para probar en computadora: flechas + espacio (jugador 1), WASD + Enter (jugador 2)
  const keys = {}; const kd = (e) => { keys[e.key] = e.type === 'keydown'; if (!e.repeat && e.type === 'keydown') { if (e.key === ' ' && hs[0] != null) onPush(hs[0]); if (e.key === 'Enter' && hs[1] != null) onPush(hs[1]); }
    const ax = (a, b) => (keys[b] ? 1 : 0) - (keys[a] ? 1 : 0); if (hs[0] != null && e.key.startsWith('Arrow')) onStick(hs[0], ax('ArrowLeft', 'ArrowRight'), ax('ArrowUp', 'ArrowDown')); if (hs[1] != null && 'wasd'.includes(e.key)) onStick(hs[1], ax('a', 'd'), ax('w', 's')); };
  addEventListener('keydown', kd); addEventListener('keyup', kd); document.getElementById('fzov').appendChild(box);
  return { cd: (i, k) => { const b = btns[i]; if (b) { b.style.setProperty('--cd', Math.round(k * 360) + 'deg'); b.classList.toggle('wait', k < 1); } },
    off: () => { box.remove(); removeEventListener('keydown', kd); removeEventListener('keyup', kd); for (let k = 0; k < wl.length; k += 2) { removeEventListener('pointermove', wl[k]); removeEventListener('pointerup', wl[k + 1]); } } };
};

// La posición dentro del array no decide una caída en el mismo fotograma.
// En tiempo agotado gana la bola más próxima al centro, a la centésima.
const ordenBola = (P, F) => F.rankBy(P.length, i => {
  const p = P[i], {x,z} = p.g.position;
  return p.alive ? -Math.round(Math.hypot(x,z)*100) : -100000 + p.salida;
});
const receptorBola = (P, b) => {
  if (b.y >= b.gy + 1.5) return -1;
  let elegido = -1, mejor = Infinity;
  for (let i=0; i<P.length; i++) {
    const p = P[i];
    if (!p.alive) continue;
    const pos = p.g.position, d = Math.hypot(pos.x-b.x, pos.z-b.z);
    if (d >= BR*p.sc+.55) continue;
    if (d < mejor - .0001) { mejor = d; elegido = i; }
    else if (Math.abs(d-mejor) <= .0001) elegido = -1;
  }
  return elegido;
};
// Busca un único objetivo por decisión, incluso si un rival acaba de caer.
const planBola = (p,P,burbujas,R) => {
  const {x,z} = p.g.position;
  let rival = null, premio = null, distancia = Infinity, alcance = 4.5;
  for (const q of P) if (q !== p && q.alive) {
    const d = Math.hypot(q.g.position.x - x, q.g.position.z - z);
    if (d < distancia) { distancia = d; rival = q; }
  }
  if (p.pw !== 'big') for (const b of burbujas) {
    if (b.y > b.gy + 4 || Math.hypot(b.x,b.z) > R - 1) continue;
    const d = Math.hypot(b.x-x,b.z-z);
    if (d < alcance) { alcance = d; premio = b; }
  }
  return { rival, premio };
};

MINI.bola = { n: 'Bola Loca', e: '', d: 'Empuja a los demás y quédate en pie. Cuando el hielo tiemble, vuelve dentro del aro. Con la palanca suelta, el impulso te rescata si hay aviso de peligro. Las burbujas te hacen gigante o mini. A los 50 segundos gana quien esté más cerca del centro.', how: () => 'Muévete y pulsa para dar un impulso',
  run: async (S0) => {
    const C = X(), TH = T(), st = S0.st, sc = st.newScene('#ff9a6a', '#ffd2b0', '#fff1e0'); st.setScene(sc); sc.fog = new TH.Fog(0xffd2b0, 30, 95); const n = S0.pl.length;
    // --- cabeza del Buda: coronilla de bronce con moño y rizos ---
    const bronze = new TH.MeshStandardMaterial({ color: 0x8a6c40, metalness: .5, roughness: .42 });
    const prof = []; for (let k = 0; k <= 40; k++) { const r = RH * k / 40; prof.push(new TH.Vector2(Math.max(.001, r), hAt(r))); } prof.push(new TH.Vector2(RH * 1.01, -.5), new TH.Vector2(RH * .92, -1.6));
    const cap = new TH.Mesh(lathe(prof, 72), bronze); cap.receiveShadow = true; sc.add(cap);
    // rizos (rahotsu) en rejilla hexagonal sobre la coronilla
    const curlG = new TH.SphereGeometry(.3, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2); curlG.scale(1, .75, 1);
    const curlM = new TH.MeshStandardMaterial({ map: curlTex(C), metalness: .5, roughness: .5 }); const pts = []; const SP = .6;
    for (let gy = -14; gy <= 14; gy++) for (let gx = -14; gx <= 14; gx++) { const x = (gx + (gy & 1) * .5) * SP, z = gy * SP * .866, r = Math.hypot(x, z); if (r < RH - .25) pts.push([x, z, r]); }
    const curls = new TH.InstancedMesh(curlG, curlM, pts.length); const mm = new TH.Matrix4(), q = new TH.Quaternion(), up = new TH.Vector3(0, 1, 0), nrm = new TH.Vector3(), one = new TH.Vector3(1, 1, 1);
    pts.forEach(([x, z, r], k) => { const sl = slope(r); nrm.set(-sl * x / (r || 1), 1, -sl * z / (r || 1)).normalize(); q.setFromUnitVectors(up, nrm); const s = rnd(.92, 1.08); mm.compose(new TH.Vector3(x, hAt(r) - .04, z), q, one.clone().multiplyScalar(s)); curls.setMatrixAt(k, mm); });
    curls.receiveShadow = true; sc.add(curls);
    // capa de hielo sobre la orilla de la cabeza (no se rompe) y repisa de hielo alrededor (se rompe en anillos)
    const iceM = new TH.MeshStandardMaterial({ color: 0xcdefff, map: iceTex(C), roughness: .06, metalness: .15, transparent: true, opacity: .84, emissive: 0x1a5a7a, emissiveIntensity: .25 });
    const gp = []; for (let k = 0; k <= 10; k++) { const r = GLAZE + (RH - GLAZE) * k / 10; gp.push(new TH.Vector2(r, hAt(r) + .14)); } gp.push(new TH.Vector2(RH + .02, hAt(RH) - .02));
    const glaze = new TH.Mesh(lathe(gp, 72), iceM); sc.add(glaze);
    const shelf = []; let rin = RH;
    RINGS.forEach((rout, ri0) => { const chunks = []; const NS = 14 + ri0 * 4;
      for (let s = 0; s < NS; s++) { const a0 = s / NS * Math.PI * 2, al = Math.PI * 2 / NS; const pp = [new TH.Vector2(rin, hAt(rin) - .35), new TH.Vector2(rin, hAt(rin) + .1), new TH.Vector2(rout, hAt(rout) + .1), new TH.Vector2(rout + .05, hAt(rout) - .3), new TH.Vector2(rin, hAt(rin) - .35)];
        const gg = lathe(pp, 4, a0, al); const ch = new TH.Group(); const mesh = new TH.Mesh(gg, iceM); mesh.receiveShadow = true; ch.add(mesh);
        // carámbanos colgando de la orilla de afuera
        for (let j = 0; j < 3; j++) { const a = a0 + al * (j + .5) / 3, len = rnd(.5, 1.4); const ic = new TH.Mesh(new TH.ConeGeometry(rnd(.08, .16), len, 6), iceM); ic.visible = ri0 === RINGS.length - 1; ic.userData.icicle = 1; ic.rotation.x = Math.PI; ic.position.set(Math.sin(a) * (rout - .05), hAt(rout) - .3 - len / 2, Math.cos(a) * (rout - .05)); ch.add(ic); }
        const mid = a0 + al / 2; ch.userData = { dir: new TH.Vector3(Math.sin(mid), 0, Math.cos(mid)) }; sc.add(ch); chunks.push(ch); }
      shelf.push({ rin, rout, chunks, warn: false, gone: false }); rin = rout; });
    const limite = new TH.Mesh(new TH.RingGeometry(.977,1,80),new TH.MeshBasicMaterial({
      color:0xffaa24,transparent:true,depthWrite:false
    }));
    limite.visible = false; limite.rotation.x = -Math.PI/2; sc.add(limite);
    shelf.reverse(); // el de afuera primero
    // --- el Gran Buda debajo y el templo a lo lejos ---
    const head = new TH.Mesh(new TH.SphereGeometry(RH * 1.12, 48, 32), bronze); head.scale.y = 1.25; head.position.y = -RH * 1.25 * .95; sc.add(head); // respaldo si no carga el modelo
    let faceY = -RH; const budaP = loadBuda(TH).then(B => { if (!B || st.dead) return; const s = RH * 2.05 / B.w; B.g.scale.setScalar(s); B.g.position.y = .35; sc.add(B.g); head.visible = false; faceY = .35 - .2 * B.h * s; }).catch(() => { });
    // Un mar de nubes de amanecer bajo la plataforma. La misma textura sirve
    // para los dos planos de niebla y deja espacio libre al anillo de rescate.
    const sea = new TH.Mesh(new TH.PlaneGeometry(480,480),new TH.MeshBasicMaterial({color:0xffd5ae}));
    sea.rotation.x = -Math.PI/2; sea.position.y = -35; sc.add(sea);
    const nube = C.canvasTex(512,192,g => {
      const gr = g.createLinearGradient(0,0,0,192);
      gr.addColorStop(0,'#fffdf4'); gr.addColorStop(.56,'#fff2d6'); gr.addColorStop(1,'#ffbdac00');
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(0,192);
      g.bezierCurveTo(8,126,67,118,115,123);
      g.bezierCurveTo(126,68,145,61,181,74);
      g.bezierCurveTo(211,-12,324,-9,338,94);
      g.bezierCurveTo(393,50,438,80,446,129);
      g.bezierCurveTo(482,133,512,153,512,192); g.fill();
    });
    const cordillera = new TH.ConeGeometry(1,1,10);
    const lomas = [0xeac1b1,0xb08da1,0x827794].map(color=>new TH.MeshStandardMaterial({
      color,flatShading:true,roughness:1
    }));
    for (let k=0; k<18; k++) {
      const fila = k%3, lado = k%2 ? 1 : -1;
      const cima = new TH.Mesh(cordillera,lomas[fila]), h = 15 + Math.cos(k*5)*4;
      cima.scale.set(7+fila,h,9);
      cima.position.set(lado*(8+Math.floor(k/6)*13),-23+h/2,-40+fila*11);
      sc.add(cima);
    }
    const niebla = new TH.SpriteMaterial({map:nube,transparent:true,depthWrite:false,opacity:.83});
    for (let k=0; k<26; k++) {
      const c = new TH.Sprite(niebla), a = rnd(0,Math.PI*2), r = rnd(16,60);
      c.position.set(Math.cos(a)*r,rnd(-26,-8),Math.sin(a)*r-10);
      c.scale.set(rnd(14,30),rnd(5,9),1); sc.add(c);
    }
    for (const lado of [-1,1]) for (let k=0;k<4;k++) {
      const c = new TH.Sprite(niebla);
      c.position.set(lado*(10+3*k),-9-k*2,-12+k*4);
      c.scale.set(13+k,6+k,1); sc.add(c);
    }
    for (let k = 0; k < 24; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: ['#ffd45a', '#ff9ad5', '#fff'][k % 3], transparent: true, opacity: .5, depthWrite: false })); s.position.set(rnd(-40, 40), rnd(2, 16), rnd(-45, -12)); s.scale.setScalar(rnd(.4, 1.4)); sc.add(s); }
    // --- jugadores ---
    const P = []; const ballM = (c) => new TH.MeshStandardMaterial({ color: c, roughness: .15, metalness: .1, transparent: true, opacity: .85 });
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + .4, g = new TH.Group(); const ball = new TH.Mesh(new TH.SphereGeometry(BR, 32, 24), ballM(C.COLS[i])); ball.castShadow = true; g.add(ball);
      const stripe = new TH.Mesh(new TH.TorusGeometry(BR + .01, .06, 8, 32), new TH.MeshStandardMaterial({ color: 0xffffff })); ball.add(stripe);
      const aura = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: TH.AdditiveBlending })); aura.scale.setScalar(3); g.add(aura);
      const mon = await C.makeMon(S0.pl[i].c, 1.3); mon.position.y = .7; g.add(mon); const r0 = 3.2; g.position.set(Math.cos(a) * r0, hAt(r0) + BR, Math.sin(a) * r0); sc.add(g);
      P.push({ g, ball, mon, aura, v: new TH.Vector3(), in: [0, 0], alive: true, vy: 0, cpu: G.FZ_CPU(S0.pl[i]), t: rnd(0, 5), sc: 1, pw: null, pwT: 0, cd: 0, face: Math.atan2(-g.position.x, -g.position.z), ice: 0 }); }
    // entrada: la cámara empieza frente a la cara del Gran Buda y sube hasta la coronilla
    await Promise.race([budaP, new Promise(r => setTimeout(r, 4000))]); st.look(new TH.Vector3(0, faceY, 0), 24, 1); st.camP.copy(st.camT); await C.sleep(250); C.banner && C.banner('¡Arriba de la cabeza del Gran Buda!', 1700); await C.sleep(600);
    G.FZ_FIT(st, new TH.Vector3(0, .2, .6), 13, 10, 8, 2.8); await C.sleep(1500);
    // --- burbujas ❓ con poder al azar ---
    const bubbles = []; const qTex = C.canvasTex(256, 256, (g, w, h) => { g.font = '900 190px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = '#7a2ad8'; g.strokeText('?', w / 2, h / 2 + 10); g.fillStyle = '#fff'; g.fillText('?', w / 2, h / 2 + 10); });
    const bubM = new TH.MeshStandardMaterial({ color: 0xbfe6ff, roughness: .05, metalness: .2, transparent: true, opacity: .38, emissive: 0x6a3aff, emissiveIntensity: .35, depthWrite: false });
    const spawnBubble = () => { const a = rnd(0, Math.PI * 2), r = Math.sqrt(Math.random()) * (RH - .9); const g = new TH.Group(); const b = new TH.Mesh(new TH.SphereGeometry(.62, 24, 16), bubM); g.add(b);
      const qs = new TH.Sprite(new TH.SpriteMaterial({ map: qTex, transparent: true, depthWrite: false })); qs.scale.setScalar(.9); g.add(qs); const hl = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffffff, transparent: true, opacity: .8, depthWrite: false })); hl.scale.setScalar(.35); hl.position.set(-.22, .25, .4); g.add(hl);
      const sh = new TH.Mesh(new TH.CircleGeometry(.6, 24), new TH.MeshBasicMaterial({ color: 0x7a2ad8, transparent: true, opacity: .25, depthWrite: false })); sh.rotation.x = -Math.PI / 2; const x = Math.sin(a) * r, z = Math.cos(a) * r; sh.position.set(x, hAt(r) + .06, z); sc.add(sh);
      g.position.set(x, 12, z); sc.add(g); bubbles.push({ g, sh, x, z, y: 12, gy: hAt(r) + 1.1, t: 0, life: 9 }); C.sfx.beep && C.sfx.beep(); };
    const popText = (p, txt, col) => { const s = textSprite(C, txt, col); s.position.copy(p.g.position).add(new TH.Vector3(0, 2.6 * p.sc, 0)); st.s.add(s); const t0 = performance.now(); st.fx.push({ obj: s, upd: (now, dt) => { const k = (now - t0) / 1400; s.position.y += dt * 1.2; s.material.opacity = Math.min(1, 2.2 - k * 2.2); const z = k < .15 ? k / .15 : 1; s.scale.set(3.2 * z, z, 1); return k < 1; } }); };
    const givePower = (i) => { const p = P[i], k = Math.random() < .5 ? 'big' : 'small', w = POW[k]; p.pw = k; p.pwT = (st.edicion==='g:bola') ? 4 : PDUR; popText(p, `¡${w.t}!`, w.col);
      if (k === 'big') { C.tone(220, 0, .35, 'sawtooth', .07, 440); C.sfx.fan(); } else { C.tone(880, 0, .3, 'square', .05, 1500); C.sfx.boost(); }
      // Runas opuestas al crecer o encogerse al recibir el poder.
      G.FZ_HUELLA?.(st,i,p.g,'M-11-6L0-14L11-6L7 2L12 9L6 13L0 5L-6 13L-12 9L-7 2Z','#ce5eff',4,k==='big' ? 3.12 : 1.8,.64,k==='big' ? .5 : -.5);
      st.burst(p.g.position.clone().setY(p.g.position.y + .6), [w.col, '#fff', '#c58aff'], 26, { spd: 5, size: .5, life: 600 }); };
    // --- empujón 💨 ---
    const dirOf = (inp) => { const cx = st.cam.position.x, cz = st.cam.position.z, fl = Math.hypot(cx, cz) || 1, fx = -cx / fl, fz = -cz / fl; return [inp[0] * -fz + -inp[1] * fx, inp[0] * fx + -inp[1] * fz]; }; // relativo a la cámara: arriba = hacia adelante
    const powerTags = G.FZM.tags(st, P.map(p => p.g), 'sm');
    const aligned = (intent, x, z) => {
      const length = Math.hypot(x, z);
      return length >= .15 && intent.x*x + intent.z*z >= .8 * length;
    };
    const dash = (i) => {
      const p = P[i];
      if (!jugando || !p.alive || end) return;
      if (p.cd > 0) {
        const [x,z] = p.in, length = Math.hypot(x,z);
        if (p.cd <= .1 && length >= .15) p.pending = {x:x/length, z:z/length};
        return;
      }
      p.pending = null;
      let [dx, dz] = dirOf(p.in); let l = Math.hypot(dx, dz); if (l < .15) {
        // Con la dirección suelta y el aviso de cornisa, el impulso salva en vez de rematar.
        if (p.riesgo) {
          dx = -p.g.position.x; dz = -p.g.position.z; l = Math.hypot(dx, dz) || 1;
        } else { dx = Math.sin(p.face); dz = Math.cos(p.face); l = 1; }
      } dx /= l; dz /= l;
      const m = p.pw ? POW[p.pw].m : 1; const kick = 7.5 / Math.pow(m, .25); p.v.x += dx * kick; p.v.z += dz * kick; p.cd = 1.5; p.face = Math.atan2(dx, dz); p.mon.userData.hitK = .7;
      C.sfx.whoosh ? C.sfx.whoosh() : C.sfx.boost(); const at = p.g.position.clone(); for (let k = 0; k < 3; k++) st.burst(at.clone().add(new TH.Vector3(-dx * (k * .5 + .6), 0, -dz * (k * .5 + .6))), ['#ffffff', '#cfefff'], 6, { spd: 1.6, size: .55 * p.sc, life: 420, g: 0 }); };
    let end = false, jugando = false;
    const centroVista=new TH.Vector3(0,1.45,.34);
    let focoR=8,distancia=13,altura=10;
    const ajustarVista=(dt,R,avisar)=>{
      // El moño del Buda levanta a los jugadores del centro. Encuadrar a
      // altura del jinete y conservar el perímetro cuando tiembla el hielo.
      let frente=0,grupo=0;
      for(const p of P)if(p.alive){
        const v=p.g.position,margen=BR*p.sc+.15;
        grupo=Math.max(grupo,Math.hypot(v.x+.18*p.v.x,v.z+.18*p.v.z)+margen);
        frente=Math.max(frente,v.z+margen);
      }
      const radio=Math.max(R*.82+.55,Math.min(R+1.4,grupo),avisar?R+.52:0);
      const k=1-Math.exp(-dt*(radio>focoR?9:2.1));
      focoR+=(radio-focoR)*k;
      const d=Math.max(8.72,1.48*focoR+1.18,1.4*frente+1.73);
      distancia+=(d-distancia)*(1-Math.exp(-dt*(d>distancia?11:2.2)));
      altura+=(Math.max(7.9,distancia*.81)-altura)*(1-Math.exp(-dt*4));
      G.FZ_FIT(st,centroVista,distancia,altura,focoR,Math.min(2.45,.34*focoR));
    };
    const ctl = pads(S0.pl, (i, x, y) => {
      const p = P[i]; p.in = [x, y];
      if (p.pending && !aligned(p.pending,x,y)) p.pending = null;
    }, dash);
    await C.countdown(); jugando = true; let t = 0, nextB = (st.edicion==='g:bola') ? 1.5 : 3.5, shake = 0;
    await new Promise((resolve) => {
      const f = (tt, dt) => { if (end) return; t += dt;
        // anillos de hielo: aviso con temblor y luego se rompen
        shelf.forEach((sh, k) => { if (sh.gone) return; const tb = BREAK[k]; if (!sh.warn && t > tb - 2) { sh.warn = true; C.banner && C.banner('¡Dentro del aro!', 1200); C.tone(300, 0, .5, 'sawtooth', .03, 120); }
          if (sh.warn && t < tb) sh.chunks.forEach((ch, j) => { ch.position.set(Math.sin(tt * 60 + j) * .04, Math.sin(tt * 47 + j * 2) * .03, Math.cos(tt * 53 + j) * .04); });
          if (t >= tb) { sh.gone = true; const nx = shelf[k + 1]; if (nx) nx.chunks.forEach(ch => ch.children.forEach(o => { if (o.userData.icicle) o.visible = true; })); shake = .5; C.sfx.bump(); C.tone(1800, 0, .35, 'triangle', .05, 600); sh.chunks.forEach((ch, j) => { const v = ch.userData.dir.clone().multiplyScalar(rnd(1.5, 3)); v.y = rnd(1, 3); const spin = new TH.Vector3(rnd(-3, 3), rnd(-1, 1), rnd(-3, 3)); const t0 = performance.now() + j * 25;
            st.fx.push({ obj: ch, upd: (now, d2) => { if (now < t0) return true; ch.position.addScaledVector(v, d2); v.y -= 14 * d2; ch.rotation.x += spin.x * d2; ch.rotation.z += spin.z * d2; return ch.position.y > -45; } }); });
            st.burst(new TH.Vector3(0, .2, sh.rin + .4), ['#ffffff', '#bfe9ff'], 30, { spd: 6, size: .5, life: 700 }); } });
        const borde = shelf.find(s => !s.gone);
        const R = borde ? borde.rout : RH;
        const seguro = borde && borde.warn ? borde.rin : R;
        limite.visible = seguro < R;
        if (limite.visible) {
          limite.scale.setScalar(seguro); limite.position.y = hAt(seguro) + .2;
          limite.material.opacity = .78 + Math.sin(t*9)*.2;
        }
        ajustarVista(dt,R,limite.visible);
        if (shake > 0) { shake = Math.max(0, shake - dt); st.camP.x += Math.sin(tt * 90) * shake * .25; st.camP.y += Math.cos(tt * 77) * shake * .2; }
        // burbujas
        if (t > nextB && bubbles.length < 2) { spawnBubble(); nextB = t + ((st.edicion==='g:bola') ? rnd(2.4,3.4) : rnd(4.5, 7)); }
        for (let k = bubbles.length - 1; k >= 0; k--) { const b = bubbles[k]; b.t += dt; b.y = Math.max(b.gy, b.y - dt * 3.2); b.g.position.set(b.x + Math.sin(b.t * 2) * .15, b.y + Math.sin(b.t * 3) * .12, b.z); b.g.children[0].scale.set(1 + Math.sin(b.t * 5) * .05, 1 - Math.sin(b.t * 5) * .05, 1); b.sh.material.opacity = .15 + .25 * (1 - (b.y - b.gy) / 11);
          const got = receptorBola(P,b);
          if (got >= 0 || b.t > b.life) { if (got >= 0) givePower(got); else C.tone(900, 0, .12, 'sine', .04, 1400); st.burst(b.g.position.clone(), ['#ffffff', '#c58aff', '#8fd8ff'], 16, { spd: 3, size: .4, life: 400 }); sc.remove(b.g); sc.remove(b.sh); bubbles.splice(k, 1); } }
        P.forEach((p, i) => { const pos = p.g.position; if (!p.alive) { p.vy -= 20 * dt; pos.y += p.vy * dt; pos.x += p.v.x * dt; pos.z += p.v.z * dt; return; }
          // poder: tamaño y peso
          if (p.pw) { p.pwT -= dt; if (p.pwT <= 0) { p.pw = null; popText(p, 'Tamaño normal', '#7a5a2a'); C.tone(500, 0, .2, 'sine', .05, 700); } }
          const tsc = p.pw ? POW[p.pw].s : 1; p.sc += (tsc - p.sc) * (1 - Math.exp(-dt * 7)); p.g.scale.setScalar(p.sc);
          p.aura.material.opacity = p.pw ? .35 + Math.sin(tt * 10) * .15 * (p.pwT < 1.5 ? 2 : 1) : 0; if (p.pw) p.aura.material.color.set(POW[p.pw].col);
          p.cd = Math.max(0, p.cd - dt);
          if (p.pending && !p.cd) {
            if (aligned(p.pending, ...p.in)) dash(i);
            p.pending = null;
          }
          if (!p.cpu) ctl.cd(i, 1 - p.cd / 1.5);
          const r = Math.hypot(pos.x, pos.z) || .0001, onIce = r > GLAZE;
          if (p.cpu) {
            if (!p.plan || t >= p.decide || p.plan.rival && !p.plan.rival.alive ||
                p.plan.premio && !bubbles.includes(p.plan.premio)) {
              p.plan = planBola(p,P,bubbles,seguro); p.decide = t + G.FZ_T(p.cpu,.22);
            }
            const {premio,rival} = p.plan, q = rival && rival.g.position;
            let tx = -pos.x, tz = -pos.z, ataca = false;
            const frenar = Math.hypot(pos.x + .22*p.v.x,pos.z + .22*p.v.z) > seguro - 1.3 ||
              r > Math.min(seguro*.62,GLAZE - .7 + p.t*.1);
            if (!frenar && premio) { tx = premio.x - pos.x; tz = premio.z - pos.z; }
            else if (!frenar && q) {
              if (p.pw === 'small') { tx -= q.x - pos.x; tz -= q.z - pos.z; }
              else {
                tx = q.x - pos.x; tz = q.z - pos.z;
                ataca = !p.cd && Math.hypot(tx,tz) < 3 && r < seguro*.54;
              }
            }
            // Una anticipación blanca revela el rumbo. La CPU no corrige la puntería durante la carga.
            if (frenar || p.pw === 'small') p.carga = null;
            if (!p.carga && ataca) p.carga = {tx,tz,fin:t + G.FZ_T(p.cpu,.35)};
            if (p.carga) {
              tx = p.carga.tx; tz = p.carga.tz;
              p.aura.material.color.set(0xffffff); p.aura.material.opacity = .65;
            } else if (!frenar) { tx += Math.sin(tt*2+p.t)*.35; tz += Math.cos(tt*1.7+p.t)*.35; }
            const f = (frenar ? 1 : p.carga ? .42 : .75) / (Math.hypot(tx,tz) || 1);
            const {x,z} = st.cam.position, fl = Math.hypot(x,z) || 1;
            p.in[0] = (tx*z - tz*x)*f/fl; p.in[1] = (tx*x + tz*z)*f/fl;
            if (p.carga && p.carga.fin <= t) { p.carga = null; dash(i); }
          }
          const [dx, dz] = dirOf(p.in), m = p.pw ? POW[p.pw].m : 1, acc = (onIce ? 7 : 14) * (p.pw ? POW[p.pw].a : 1);
          p.v.x += dx * acc * dt; p.v.z += dz * acc * dt;
          const sl = slope(r) * (onIce ? 6.5 : 3.2); p.v.x -= pos.x / r * sl * dt; p.v.z -= pos.z / r * sl * dt; // la cabeza es redonda: la orilla te jala hacia afuera
          // Contravirar hacia la cumbre en el borde aumenta el agarre contra la deriva.
          const frena = r > seguro - 1.4 && pos.x * dx + pos.z * dz < -.42 * r && pos.x * p.v.x + pos.z * p.v.z > 0;
          p.v.multiplyScalar(Math.pow((onIce ? .6 : .35) * (frena ? .29 : 1), dt)); // en el hielo casi no frenas
          pos.x += p.v.x * dt; pos.z += p.v.z * dt; const sp = Math.hypot(p.v.x, p.v.z);
          p.ball.rotation.x += p.v.z * dt / (BR * p.sc); p.ball.rotation.z -= p.v.x * dt / (BR * p.sc);
          if (p.carga) p.face = Math.atan2(p.carga.tx,p.carga.tz); else if (sp > .3) p.face = Math.atan2(p.v.x, p.v.z); C.turnTo(p.mon, p.face, dt); p.mon.userData.lean = -Math.min(.3, sp * .05);
          if (onIce && sp > 2.5 && Math.random() < dt * 8) st.burst(new TH.Vector3(pos.x, hAt(r) + .1, pos.z), ['#ffffff', '#d6f2ff'], 2, { spd: 1.2, size: .35, life: 380, g: 1 });
          const r2 = Math.hypot(pos.x, pos.z); pos.y = hAt(Math.min(r2, R)) + BR * p.sc;
          if (r2 > R + .25 * p.sc) { if (G._bolaDbg) console.log('BOLA cae ' + i + ' t=' + t.toFixed(2) + ' r=' + r2.toFixed(1) + ' v=' + p.v.x.toFixed(1) + ',' + p.v.z.toFixed(1) + ' ' + (p.pw || '')); p.alive = false; p.vy = 2.5; p.salida = Math.round(t * 1000); C.sfx.fall(); st.burst(pos.clone(), [C.COLS[i], '#fff'], 20, { spd: 4 }); } });
        // choques: el más pesado empuja más (impulso con masa)
        for (let a = 0; a < P.length; a++) for (let b = a + 1; b < P.length; b++) { const A = P[a], B = P[b]; if (!A.alive || !B.alive) continue; const d = A.g.position.clone().sub(B.g.position); d.y = 0; const l = d.length(), rr = BR * (A.sc + B.sc);
          if (l < rr && l > 0) { d.divideScalar(l); const mA = A.pw ? POW[A.pw].m : 1, mB = B.pw ? POW[B.pw].m : 1, iA = 1 / mA, iB = 1 / mB; const rv = A.v.clone().sub(B.v).dot(d);
            if (rv < 0) { const j = -1.6 * rv / (iA + iB); const kick = Math.min(1.8,-rv) / (iA + iB); A.v.addScaledVector(d, (j + kick) * iA); B.v.addScaledVector(d, -(j + kick) * iB); if (rv < -.7) { { const f = Math.min(1.2, -rv / 7); G.FZ_JUGO?.aplasta(A.ball, f, d.x, 0, d.z); G.FZ_JUGO?.aplasta(B.ball, f, d.x, 0, d.z); G.FZ_JUGO?.golpe(A.g.position.clone().addScaledVector(d, -BR * A.sc), .4 + f * .7, 0xffffff); if (rv < -3.5) G.FZ_JUGO?.freno(65); } C.sfx.bump(); if (mA > 2 || mB > 2) C.tone(90, 0, .25, 'sine', .14, 50); A.mon.userData.hitK = B.mon.userData.hitK = .8;
              st.burst(A.g.position.clone().addScaledVector(d, -BR * A.sc).setY(A.g.position.y + .3), '#fff', 10, { spd: 3, size: .3, life: 300 }); } }
            const push = rr - l; A.g.position.addScaledVector(d, push * iA / (iA + iB)); B.g.position.addScaledVector(d, -push * iB / (iA + iB)); } }
        // Cuenta del poder encima del personaje. El botón indica solo la recarga del empujón.
        let powered = false;
        P.forEach((p,i) => {
          const seconds = p.alive && p.pw ? Math.ceil(p.pwT) : 0;
          // Avisar antes de llegar a la cornisa, según la velocidad hacia fuera.
          const { x, z } = p.g.position, radio = Math.hypot(x,z);
          const salida = (x * p.v.x + z * p.v.z) / Math.max(.01, radio);
          const riesgo = p.alive && !p.cpu && radio + .24 * Math.max(0, salida) > seguro + .25 * p.sc - (p.riesgo ? 1.45 : 1.1);
          if (seconds || riesgo) { powered = true; p.g.userData.tagY = 2.12 * p.sc + .18; }
          const refugio = riesgo && !p.cd && Math.hypot(...p.in) < .15;
          if(st.grada) {
            const borde=p.alive && radio+.24*Math.max(0,salida)>seguro+.25*p.sc-1.1;
            st.grada.fase(i,!p.alive?'pena':borde?'susto':seconds?'alegria':'atento');
            if(p.alive!==p.ultimoEstado||p.seconds!==seconds){
              p.ultimoEstado=p.alive;
              st.grada.marca(i,!p.alive?'Fuera':seconds?seconds+'s':'J'+(i+1));
            }
          }
          if (seconds !== p.seconds || p.lastPower !== p.pw || riesgo !== p.riesgo || refugio !== p.refugio) {
            p.refugio = refugio;
            p.riesgo = riesgo;
            p.seconds = seconds; p.lastPower = p.pw;
            powerTags.set(i, riesgo ? '<b style="background:' + (refugio ? '#075450' : '#82223b') + ';color:#fff;border-radius:1em;padding:0 .4em">' +
              (refugio ? '¡Impulso al centro!' : '¡Al centro!') +
              (seconds ? ' · ' + seconds + ' s' : '') + '</b>' : seconds ? '<b style="color:' + (seconds <= 2 ? '#a92d21' : '#332158') + '">' + POW[p.pw].t + ' · ' + seconds + ' s</b>' : '');
          }
          powerTags.guia?.(i,riesgo ? radio/Math.max(.1,seguro+.25*p.sc) : seconds ? p.pwT/(st.edicion==='g:bola' ? 4 : PDUR) : null,riesgo ? .82 : 0,1,riesgo);
        });
        if (powered) powerTags.place();
        const alive = P.map((p, i) => i).filter(i => P[i].alive); if (G._bolaDbg && Math.floor(t) !== Math.floor(t - dt)) console.log('BOLA t=' + t.toFixed(1) + ' R=' + R + ' ' + P.map(p => p.alive ? Math.hypot(p.g.position.x, p.g.position.z).toFixed(1) + (p.pw || '') : 'x').join(' '));
        if (alive.length <= 1 || t >= 50) {
          end = true;
          resolve(ordenBola(P,G.FZM));
        }
      };
      st.upd.push(f); S0.miniF = f; }).then(r => { S0.order = r; });
    powerTags.rm(); ctl.off();
    const idx = st.upd.indexOf(S0.miniF);
    if (idx >= 0) st.upd.splice(idx,1);
    S0.miniF = null;
    const oro = G.FZM.primeros(S0.order);
    // El último impacto puede haber derribado a ambos. La cámara no persigue
    // al vacío a quien acaba de caer. El podio conserva el empate.
    if (!P[oro[0]].alive) { await C.sleep(700); return S0.order; }
    for (const p of P) if (!p.alive) p.g.visible = false;
    const apoyos = P.map(p => p.mon.userData.lean || 0);
    C.sfx.fan();
    return G.FZM.remate(st, P, S0.order, 1500, {
      gesto:'propio', altura:1.55, elevacion:.4,
      recoger(k) { P.forEach((p,i) => { p.mon.userData.lean = apoyos[i]*(1-k); }); }
    });
  } };
})();
