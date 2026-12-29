// Kotodama · Fiesta: las siete Hōju (宝珠), joyas de los deseos, y el despertar de Hakuryū.
// Pedido de Mario 2026-12-19: en la tienda de cada mapa se vende una esfera multicolor 3D premium; al terminar esa partida
// se guarda como «trofeo misterioso». Cada una tiene un color con significado en Japón. En el mapa final (Yasaka),
// quien las tenga todas y pase junto al dragón recibe una conversación extra y desbloquea un personaje divino.
// Sin pistas: el personaje no aparece en ninguna lista hasta que se gana.
// Hōju = la joya de los deseos (nyoi-hōju) que los dragones japoneses llevan en la garra; tiene punta como llama.
// G.FZ_HOJU: list, model(k, r), shelf/buy (tienda), save (final), setup/at/awaken (estatua y cinemática), vit (vitrina).
(function () {
  const K = window.K; if (!K) return;
  const G = K.games || (K.games = {});
  const T = () => window.THREE;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tone = (...a) => { try { G.FZK?.tone(...a); } catch (e) { } };
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const off = () => localStorage.kFzHoju === '0';
  const PRICE = 20;

  // ---------- las siete joyas: un color tradicional japonés por mapa del camino ----------
  const H = [
    { b: 'sensoji', id: 'shu', h: 'Cuentan que cuando los dos hermanos pescadores sacaron del río Sumida la estatuita de Kannon, en su red brillaba también una gota roja como el fuego. El monje la escondió bajo el gran farol rojo de la puerta del Trueno… y esperó mil años a que alguien viniera por ella.', c: '#e8452c', c2: '#ff9a3a', k: '朱', n: 'Bermellón', jp: 'shu', d: 'Es el color de los torii y de los templos. Desde hace mil años se cree que protege y aleja a los malos espíritus.' },
    { b: 'chureito', id: 'sakura', h: 'Dicen que en la noche más bonita de la primavera, un pétalo de cerezo bajó volando desde el monte Fuji y nunca tocó el suelo: se volvió joya. Si la acercas a tu oído, se oye el viento entre los casi 400 escalones de la pagoda.', c: '#ff8fbf', c2: '#ffe0ee', k: '桜', n: 'Sakura', jp: 'sakura-iro', d: 'El rosa de la flor del cerezo, que dura pocos días. Enseña a disfrutar lo bonito mientras está aquí.' },
    { b: 'katsuoji', id: 'kachi', h: 'Un joven samurái subió a este templo antes de su prueba más difícil y le pintó un ojo a un daruma. Ganó. Cuando regresó a pintarle el otro ojo, encontró dentro del daruma esta joya azul, oscura como la noche antes de una victoria.', c: '#2a3f9e', c2: '#6f8cff', k: '勝', n: 'Kachi-iro', jp: 'kachi-iro', d: '«El color de la victoria»: un azul índigo tan oscuro que los samuráis lo vestían para tener suerte al competir.' },
    { b: 'kinkakuji', id: 'kin', h: 'El fénix dorado del techo dejó caer una lágrima de oro el día que el pabellón volvió a construirse. Una carpa del estanque del espejo la guardó en la boca durante setenta años, hasta hoy.', c: '#ffbf1f', c2: '#fff2a8', k: '金', n: 'Oro', jp: 'kin', d: 'La luz de Buda y la buena fortuna. Por eso el Pabellón Dorado está cubierto de hoja de oro de verdad.' },
    { b: 'ginkakuji', id: 'gin', h: 'Una noche de luna llena, la luz rebotó tanto en el monte de arena blanca del jardín que una gota de luna se quedó atrapada. Por eso esta joya brilla más cuando todo está oscuro.', c: '#b9c6d6', c2: '#ffffff', k: '銀', n: 'Plata', jp: 'gin', d: 'El color de la luna y de la calma. En el Pabellón de Plata hay un monte de arena para ver la luna.' },
    { b: 'nara', id: 'wakakusa', h: 'Cada invierno queman la hierba del monte Wakakusa para que vuelva a nacer más fuerte. Un venadito encontró entre las cenizas este brote de luz verde y lo cuidó con más cariño que a su galleta shika senbei.', c: '#5fbf3a', c2: '#d4ff8a', k: '若', n: 'Wakakusa', jp: 'wakakusa-iro', d: 'El verde de la hierba nueva de primavera, como el monte Wakakusa de Nara: la naturaleza y la vida que crece.' },
    { b: 'yasaka', id: 'murasaki', h: 'El gran león de Namba se traga la mala suerte… pero una sola vez escupió algo: esta joya púrpura. Los sacerdotes dicen que perteneció a alguien muy antiguo que todavía duerme cerca de aquí.', c: '#8a3fd1', c2: '#e3b8ff', k: '紫', n: 'Murasaki', jp: 'murasaki', d: 'El púrpura era el color más alto de Japón: solo podían vestirlo los nobles más importantes. Es el color de lo sagrado.' }
  ];
  const byBoard = (bid) => H.find(x => x.b === bid);
  const P_ = (pid) => pid && K.state && K.state.profiles && K.state.profiles[pid];
  const owned = (P) => ((P && P.fiesta && P.fiesta.hoju) || []).filter(id => H.some(x => x.id === id));

  // ---------- modelo 3D: joya con punta de llama, vidrio multicolor que gira por dentro, aro de llamas de oro ----------
  let FL = null; const flameTex = () => { if (FL) return FL; const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'); g.translate(128, 128);
    for (let k = 0; k < 9; k++) { g.save(); g.rotate(k / 9 * Math.PI * 2); const gr = g.createLinearGradient(0, -60, 0, -124); gr.addColorStop(0, 'rgba(255,215,90,.95)'); gr.addColorStop(.6, 'rgba(255,150,40,.7)'); gr.addColorStop(1, 'rgba(255,120,30,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(-22, -58); g.quadraticCurveTo(-26, -96, 0, -126); g.quadraticCurveTo(10, -100, 6, -88); g.quadraticCurveTo(26, -84, 22, -58); g.closePath(); g.fill(); g.restore(); }
    const rg = g.createRadialGradient(0, 0, 40, 0, 0, 70); rg.addColorStop(0, 'rgba(255,230,150,0)'); rg.addColorStop(.7, 'rgba(255,220,120,.9)'); rg.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = rg; g.beginPath(); g.arc(0, 0, 70, 0, 7); g.fill();
    FL = new (T().CanvasTexture)(cv); FL.colorSpace = 'srgb'; return FL; };
  let GL = null; const glowTex = () => { if (GL) return GL; const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(.3, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); GL = new (T().CanvasTexture)(cv); return GL; };
  const VS = `varying vec3 vN, vV, vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = position; vN = normalize(mat3(modelMatrix) * normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS = `uniform vec3 uC, uC2; uniform float uT, uK; varying vec3 vN, vV, vP;
    float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
    float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
    void main(){ vec3 N = normalize(vN), V = normalize(vV); float fr = pow(1.0 - abs(dot(N, V)), 2.2);
      vec3 q = vP * 3.2; float sw = n3(q + vec3(0.0, uT * .5, uT * .2)) * .6 + n3(q * 2.1 - vec3(uT * .3)) * .4;
      vec3 inner = mix(uC * .55, uC2, smoothstep(.35, .85, sw)) + pow(sw, 6.0) * 1.2;
      vec3 rb = .5 + .5 * cos(6.2831 * (fr * 1.3 + uT * .08 + vP.y * .8 + vec3(0.0, .33, .67)));
      vec3 col = mix(inner, rb * 1.1 + uC2 * .2, fr * .75) + fr * fr * .7;
      vec3 L = normalize(vec3(-.4, .8, .5)); float sp = pow(max(dot(reflect(-L, N), V), 0.0), 60.0); col += sp * 1.4;
      gl_FragColor = vec4(col * uK, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
  // geometría: esfera que se afina arriba en punta (forma de hōju)
  const hojuGeo = (r) => { const TH = T(), g = new TH.SphereGeometry(r, 48, 32), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const u = y / r; if (u > 0) { const k = 1 - .55 * Math.pow(u, 2.2); x *= k; z *= k; y *= 1 + .45 * Math.pow(u, 3); } p.setXYZ(i, x, y, z); } g.computeVertexNormals(); return g; };
  const model = (id, r = .4, o = {}) => { const TH = T(), J = H.find(x => x.id === id) || H[0], g = new TH.Group();
    const U = { uC: { value: new TH.Color(J.c) }, uC2: { value: new TH.Color(J.c2) }, uT: { value: Math.random() * 10 }, uK: { value: 1 } };
    const core = new TH.Mesh(hojuGeo(r), new TH.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: FS })); core.castShadow = false; g.add(core);
    const glow = new TH.Sprite(new TH.SpriteMaterial({ map: glowTex(), color: new TH.Color(J.c2), transparent: true, opacity: .55, depthWrite: false, blending: TH.AdditiveBlending })); glow.scale.setScalar(r * 4); g.add(glow);
    let halo = null; if (o.halo !== false) { halo = new TH.Sprite(new TH.SpriteMaterial({ map: flameTex(), transparent: true, opacity: .9, depthWrite: false, blending: TH.AdditiveBlending })); halo.scale.setScalar(r * 4.4); halo.position.y = r * .15; g.add(halo); }
    if (o.base) { const gold = new TH.MeshStandardMaterial({ color: 0xe0a93a, metalness: 1, roughness: .28 }); const b = new TH.Mesh(new TH.CylinderGeometry(r * .55, r * .75, r * .32, 24), gold); b.position.y = -r * 1.08; g.add(b);
      for (let k = 0; k < 8; k++) { const pe = new TH.Mesh(new TH.ConeGeometry(r * .26, r * .7, 10), gold); const a = k / 8 * Math.PI * 2; pe.position.set(Math.cos(a) * r * .55, -r * .82, Math.sin(a) * r * .55); pe.rotation.z = -Math.cos(a) * .7; pe.rotation.x = Math.sin(a) * .7; g.add(pe); } }
    g.userData.tick = (dt) => { U.uT.value += dt; core.rotation.y += dt * .6; if (halo) halo.material.rotation += dt * .25; glow.material.opacity = .45 + .15 * Math.sin(U.uT.value * 2.3); };
    g.userData.U = U; g.userData.J = J; g.userData.r = r; return g; };

  // ---------- sonidos (sintetizados, nada pesado) ----------
  const PENTA = [523, 587, 659, 784, 880, 1047, 1175];
  const chime = (k = 0, v = .07) => { const f = PENTA[k % PENTA.length]; tone(f, 0, .9, 'sine', v); tone(f * 2, .02, .6, 'triangle', v * .35); tone(f * 3, .04, .4, 'sine', v * .15); };
  const rumble = (d = 1.6) => { tone(55, 0, d, 'sawtooth', .05, 40); tone(82, .05, d, 'sine', .08, 60); };

  // ---------- tienda: la joya del mapa (no ocupa lugar en la bolsa, una por jugador y partida) ----------
  const canBuy = (S, p) => !off() && S && p && p.kind === 'human' && p.pid && !p.hoju && !!byBoard((G.FZ_BOARDS[S.bi] || {}).id);
  const shelfBtn = (S, p) => { const J = byBoard(G.FZ_BOARDS[S.bi].id); return `<button class="fz-it hj-it ${PRICE > p.f ? 'no' : ''}" data-it="hoju" style="--hc:${J.c};--hc2:${J.c2}"><span class="fz-ico"><i class="hj-orb"></i></span><b>Esfera misteriosa</b><em><i class="fz-coin"></i>${PRICE}</em></button>`; };
  const info = (S) => { const J = byBoard(G.FZ_BOARDS[S.bi].id); return { n: 'Esfera misteriosa', cost: PRICE, d: `Una joya antigua de color ${J.n.toLowerCase()} que brilla con todos los colores. No hace nada en el tablero… pero si terminas la Fiesta, se guarda en tu vitrina como trofeo misterioso.` }; };
  // película corta al comprarla: la joya aparece sobre el jugador, gira con su aro de llamas, su nombre y su significado
  const buy = async (S, i) => { const TH = T(), p = S.pl[i], J = byBoard(G.FZ_BOARDS[S.bi].id); p.hoju = J.id; if (!TH || !p.obj) return;
    const st = S.st, m = model(J.id, .5), at = p.obj.position.clone().add(new TH.Vector3(0, (p.obj.userData.h || 1.4) * 1.5, 0)); m.position.copy(at); m.scale.setScalar(.01); st.s.add(m);
    const A = G._fzA ? G._fzA() : null; try { A && A.focus(i, 5.4, 6.6); } catch (e) { }
    let run = true, t0 = performance.now(), last = t0; const loop = (now) => { if (!run) return; const dt = Math.min(.05, (now - last) / 1000); last = now; m.userData.tick(dt); const k = Math.min(1, (now - t0) / 700); m.scale.setScalar(.01 + (1 - Math.pow(1 - k, 3)) * .99 * (1 + .06 * Math.sin(now / 300))); m.position.y = at.y + Math.sin(now / 500) * .12; requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    chime(0); setTimeout(() => chime(2), 160); setTimeout(() => chime(4), 320); setTimeout(() => chime(6, .09), 480);
    try { st.burst(at.clone(), [J.c, J.c2, '#ffffff', '#ffd45a'], 40, { spd: 4, size: .5 }); } catch (e) { }
    const card = document.createElement('div'); card.className = 'hj-card'; card.style.setProperty('--hc', J.c); card.style.setProperty('--hc2', J.c2);
    card.innerHTML = `<div class="hj-k">${J.k}</div><div class="hj-tx"><small>宝珠 · Esfera misteriosa</small><h3>${esc(J.n)} <span>${esc(J.jp)}</span></h3><p class="hj-story">${esc(J.h)}</p><p class="hj-mean"><b>${J.k}</b> ${esc(J.d)}</p><p class="hj-sub">Termina la Fiesta para guardarla en tu vitrina.</p></div><button class="btn" id="hjok">Seguir</button>`;
    (document.querySelector('#fzov') || document.body).appendChild(card); requestAnimationFrame(() => card.classList.add('on')); try { if (K.games && K.games.FZ_NARRA && K.games.FZ_NARRA()) K.speak && K.speak(J.h, 'es'); } catch (e) { }
    await new Promise(res => { const b = card.querySelector('#hjok'); b.onclick = () => { try { K.hush ? K.hush() : speechSynthesis.cancel(); } catch (e) { } res(); }; });
    card.classList.remove('on'); setTimeout(() => card.remove(), 400);
    const from = m.position.clone(), to = p.obj.position.clone().add(new TH.Vector3(0, .8, 0)), t1 = performance.now();
    await new Promise(res => { const f = (now) => { const k = Math.min(1, (now - t1) / 500); m.position.lerpVectors(from, to, k * k); m.scale.setScalar(1 - k * .9); if (k < 1) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
    run = false; st.s.remove(m); disposeObj(m); tone(1568, 0, .25, 'sine', .05); try { A && A.act(p.obj, 'cheer', 1.6); } catch (e) { } };
  const disposeObj = (o) => o.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) { x.material.dispose(); } });

  // ---------- final de la partida: se guarda como trofeo misterioso ----------
  const save = (S, p, P) => { if (!p || !p.hoju || !P) return null; const F = K.fichas ? K.fichas(P) : (P.fiesta = P.fiesta || {}); F.hoju = [...new Set((F.hoju || []).concat(p.hoju))]; const J = H.find(x => x.id === p.hoju); return J; };

  // ---------- mapa final: estatua del dragón junto al camino ----------
  const FINAL = 'yasaka';
  const setup = async (st, S) => { S.hojuAt = null; if (off() || !G.FZ_HAKU || (G.FZ_BOARDS[S.bi] || {}).id !== FINAL) return; const TH = T(), N = S.nodes; if (!N || !N.length) return;
    // casilla a ~60 % del camino entre la salida y el templo, que no sea especial
    const st0 = S.startAt || 0, dist = new Array(N.length).fill(-1), q = [st0]; dist[st0] = 0; while (q.length) { const a = q.shift(); (N[a].nx || []).forEach(b => { if (dist[b] < 0) { dist[b] = dist[a] + 1; q.push(b); } }); }
    const mx = Math.max(...dist.filter(d => d >= 0)); let best = -1, bd = 1e9; N.forEach((n, k) => { if (dist[k] < 0 || !/^(blue|red)$/.test(n.k) || n.zone || (n.nx || []).length !== 1) return; const d = Math.abs(dist[k] - mx * .58); if (d < bd) { bd = d; best = k; } }); if (best < 0) return;
    S.hojuAt = best; const n = N[best], m = N[n.nx[0]], dx = m.x - n.x, dz = m.z - n.z, l = Math.hypot(dx, dz) || 1;
    // del lado de afuera (lejos del centro del mapa)
    let cx = 0, cz = 0; N.forEach(o => { cx += o.x; cz += o.z; }); cx /= N.length; cz /= N.length; let sx = -dz / l, sz = dx / l; if (sx * (n.x - cx) + sz * (n.z - cz) < 0) { sx = -sx; sz = -sz; }
    const g = await G.FZ_HAKU.statue(1.6); if (!g || !S.st || S.st.dead) return; const px = n.x + sx * 3.4, pz = n.z + sz * 3.4, gf = (S.scn && S.scn.ground) || S.groundAt; let y = n.y != null ? n.y : 0; try { if (gf) { const v = gf(px, pz); if (isFinite(v)) y = Math.min(v, y + .6); } } catch (e) { } g.position.set(px, y, pz);
    // que la cabeza (y su chorrito) mire hacia la casilla
    g.rotation.y = Math.atan2(n.x - g.position.x, n.z - g.position.z) - (g.userData.face || 0); st.s.add(g); S.hojuStatue = g; };
  const at = (S, pos, p) => !off() && S && S.hojuAt === pos && S.hojuStatue && p && p.kind === 'human' && p.pid && !p.hakuDone && full(S, p);
  const full = (S, p) => { const P = P_(p.pid); if (!P) return false; const have = new Set(owned(P)); if (p.hoju) have.add(p.hoju); return H.every(x => have.has(x.id)) && !((P.fiesta || {}).hakuryu); };

  // ---------- la cinemática del despertar ----------
  const awaken = async (i) => { const A = G._fzA ? G._fzA() : null; if (!A) return; const S = A.S, p = S.pl[i], st = S.st, TH = T(), sg = S.hojuStatue; if (!sg) return; p.hakuDone = 1;
    const P = P_(p.pid); try { K.MUS && K.MUS.duck(40000, .06); } catch (e) { }
    const bag = [], root = new TH.Group(); st.s.add(root); let alive = true; const ticks = new Set(); let tt = 0, last = performance.now();
    const loop = (now) => { if (!alive) return; const dt = Math.min(.05, (now - last) / 1000); last = now; tt += dt; ticks.forEach(f => { try { f(dt, tt); } catch (e) { } }); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    const tween = (ms, f) => new Promise(res => { const t0 = performance.now(); const g = (dt, t) => { const k = Math.min(1, (performance.now() - t0) / ms); f(k); if (k >= 1) { ticks.delete(g); res(); } }; ticks.add(g); });
    const skip = { on: false }; const wait = (ms) => skip.on ? sleep(60) : sleep(ms);
    // cielo de noche sagrada: capa de pantalla que oscurece el mundo sin tocar las luces del tablero
    const skyU = { uK: { value: 0 }, uT: { value: 0 }, uFlash: { value: 0 }, uAsp: { value: st.cam.aspect } };
    const sky = new TH.Mesh(new TH.PlaneGeometry(2, 2), new TH.ShaderMaterial({ uniforms: skyU, transparent: true, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `uniform float uK, uT, uFlash, uAsp; varying vec2 vUv;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main(){ vec2 p = vUv; p.x *= uAsp; float c = n(p * 3.0 + vec2(uT * .05, 0.0)) * .6 + n(p * 7.0 - vec2(0.0, uT * .04)) * .4; float top = smoothstep(.2, 1.0, vUv.y);
          vec3 col = mix(vec3(.02, .02, .07), vec3(.16, .09, .26), c * top); float st = step(.995, h(floor(p * 160.0))) * top * (.5 + .5 * sin(uT * 3.0 + h(floor(p * 160.0)) * 40.0)); col += st;
          float vig = length((vUv - .5) * vec2(1.0, 1.2)); float a = uK * (.62 + .3 * smoothstep(.2, .8, vig));
          col = mix(col, vec3(1.0, .97, .88), uFlash); gl_FragColor = vec4(col, clamp(a + uFlash * .7, 0.0, .96)); }` }));
    Object.assign(sky.material, { blending: 5, blendEquation: 100, blendSrc: 204, blendDst: 205, blendSrcAlpha: 200, blendDstAlpha: 201 }); sky.frustumCulled = false; sky.renderOrder = 50; root.add(sky); bag.push(sky);
    ticks.add((dt, t) => { skyU.uT.value = t; skyU.uAsp.value = st.cam.aspect; });
    const ov = document.createElement('div'); ov.className = 'hj-ov'; ov.innerHTML = '<div class="hj-bars"></div><button class="hj-skip">Tocar para seguir</button>'; document.body.appendChild(ov); requestAnimationFrame(() => ov.classList.add('on'));
    sg.updateMatrixWorld(true); const head = sg.localToWorld(sg.userData.headAt.clone()), top = sg.localToWorld(sg.userData.top.clone()), pp = p.obj.position.clone();
    sg.traverse(o => { if (o.isSprite) o.renderOrder = 62; });
    const look = (at, d, hgt) => { try { st.look(at.clone(), d * (st.portrait ? .8 : 1), hgt * (st.portrait ? .8 : 1)); } catch (e) { } };
    // 1. la estatua siente las joyas: se oscurece el cielo, retumba y se le encienden los ojos
    look(pp.clone().lerp(head, .5), 8, 4.2); rumble(2.2); await tween(1400, k => { skyU.uK.value = k; sg.userData.eyes(k * .4); });
    await wait(400);
    // 2. salen las siete joyas del jugador y giran a su alrededor
    const orbs = H.map((J, k) => { const m = model(J.id, .26, { halo: false }); m.traverse(o => { o.renderOrder = 61; if (o.material) o.material.transparent = true; }); m.position.copy(pp).add(new TH.Vector3(0, 1, 0)); m.scale.setScalar(.01); root.add(m); bag.push(m); return m; });
    let ring = 0; const ringC = pp.clone().add(new TH.Vector3(0, 1.6, 0)); let ringR = 1.3, ringOn = true;
    ticks.add((dt, t) => { orbs.forEach((m, k) => { m.userData.tick(dt); if (!ringOn) return; const a = t * 1.3 + k / 7 * Math.PI * 2; m.position.set(ringC.x + Math.cos(a) * ringR, ringC.y + Math.sin(a * 2 + k) * .12, ringC.z + Math.sin(a) * ringR); }); });
    for (let k = 0; k < 7; k++) { chime(k); const m = orbs[k]; tween(450, q => m.scale.setScalar(.01 + q * .99)); try { st.burst(ringC.clone(), [H[k].c, H[k].c2, '#fff'], 14, { spd: 3, size: .4 }); } catch (e) { } await wait(skip.on ? 40 : 320); }
    try { A.act(p.obj, 'cheer', 2); } catch (e) { }
    await wait(700);
    // 3. las joyas vuelan a la cabeza del dragón de piedra, que se ilumina
    look(head, 6.5, 2.6); const ringC2 = head.clone().add(new TH.Vector3(0, .9, 0)); rumble(1.6);
    await tween(1300, k => { const e = k * k * (3 - 2 * k); ringC.lerpVectors(pp.clone().add(new TH.Vector3(0, 1.6, 0)), ringC2, e); ringR = 1.3 - .5 * e; sg.userData.eyes(.4 + .6 * k); });
    await wait(500);
    // 4. destello: el dragón despierta y sale volando en espiral
    tone(196, 0, 1.6, 'triangle', .09, 392); tone(1568, .1, 1.2, 'sine', .05); tone(2093, .25, 1.4, 'sine', .04);
    await tween(220, k => { skyU.uFlash.value = k; }); try { st.shake && st.shake(.5); } catch (e) { }
    const D = await G.FZ_HAKU.mon(2.2); if (!D) { alive = false; return; } D.userData.onTop(60); root.add(D); bag.push(D); D.position.copy(head).add(new TH.Vector3(0, -.6, 0));
    await tween(700, k => { skyU.uFlash.value = 1 - k; });
    ringOn = false; orbs.forEach((m, k) => tween(900, q => { m.position.lerp(D.position.clone().add(new TH.Vector3(0, 2.6, 0)), q * .3); m.scale.setScalar(1 - q); }));
    // vuela: espiral grande alrededor de la estatua y sube; el cuerpo lo sigue solo (cadena)
    const c0 = head.clone(), path = (k) => { const a = k * Math.PI * 3.2, r = 2.2 + k * 1.2; return new TH.Vector3(c0.x + Math.cos(a) * r, c0.y - .4 + k * 3.4, c0.z + Math.sin(a) * r); };
    tone(110, 0, 3, 'sawtooth', .04, 220); chime(6, .08);
    await tween(skip.on ? 400 : 3600, k => { D.position.copy(path(k)); look(c0.clone().lerp(D.position, .6).add(new TH.Vector3(0, 1.5, 0)), 11 + k * 2, 2.4 + k * .8); });
    // 5. baja frente al jugador y le habla
    const cd = st.camT.clone().sub(pp).setY(0).normalize(), sd = new TH.Vector3(-cd.z, 0, cd.x), meet = pp.clone().addScaledVector(cd, 1.2).addScaledVector(sd, 1.5); const from = D.position.clone();
    await tween(1400, k => { const e = 1 - Math.pow(1 - k, 3); D.position.lerpVectors(from, meet, e); look(meet.clone().lerp(pp, .5).add(new TH.Vector3(0, 1.2, 0)), 9, 3.2); });
    D.userData.hold = 1; { const cp = st.camT; D.rotation.y = Math.atan2(cp.x - D.position.x, cp.z - D.position.z); } D.userData.act('bow', 2.4);
    const name = p.name || ((P && P.name) || '');
    const lines = [
      `¡${name}! Soy Hakuryū, el Dragón Blanco del cielo. Dormía dentro de esta piedra desde hace mil años.`,
      `Llevas contigo las siete Hōju, las joyas de los deseos: bermellón, sakura, kachi-iro, oro, plata, wakakusa y murasaki. Los dragones las cuidamos porque guardan lo más valioso de Japón.`,
      `Las reuniste templo por templo, en todo el camino. Muy pocos viajeros lo logran.`,
      `Por eso, desde hoy, volaré a tu lado. En tu próxima Fiesta podrás elegirme como tu personaje.`
    ];
    ov.classList.add('talk'); for (const [k, ln] of lines.entries()) { if (k === 2) D.userData.act('cheer', 2.6); await say(ov, ln, k === lines.length - 1); }
    ov.classList.remove('talk'); D.userData.hold = 0; { const sb = ov.querySelector('.hj-say'); sb && sb.remove(); }
    // 6. desbloqueo: sello 白龍 y el dragón da vueltas alrededor del jugador
    if (P) { const F = K.fichas ? K.fichas(P) : (P.fiesta = P.fiesta || {}); F.hakuryu = 1; try { K.save && K.save(P.id); } catch (e) { } }
    const m0 = D.position.clone(); tween(4200, k => { const a = k * Math.PI * 4, r = 2.4; D.position.set(pp.x + Math.cos(a) * r, pp.y + 1.4 + Math.sin(k * Math.PI) * 1.4, pp.z + Math.sin(a) * r); });
    try { st.confetti && st.confetti(pp.clone().setY(pp.y + 3), 160); } catch (e) { }
    fanfare(); await unlockCard(ov, name);
    // 7. se va volando al cielo y el cielo se aclara
    const f2 = D.position.clone(); tween(1600, k => { D.position.lerpVectors(f2, f2.clone().add(new TH.Vector3(0, 14, -6)), k * k); });
    await tween(1600, k => { skyU.uK.value = 1 - k; sg.userData.eyes(1 - k); });
    ov.classList.remove('on'); setTimeout(() => ov.remove(), 500);
    alive = false; root.parent && root.parent.remove(root); bag.forEach(o => { try { o.userData.dispose && o.userData.dispose(); } catch (e) { } disposeObj(o); });
    try { A.focus(i); } catch (e) { } };
  // cuadro de diálogo del dragón (texto que se escribe solo; tocar completa y luego sigue)
  const say = (ov, text, lastOne) => new Promise(res => { let box = ov.querySelector('.hj-say'); if (!box) { box = document.createElement('div'); box.className = 'hj-say'; box.innerHTML = '<img src="img/fiesta/pj-busto/hakuryu.webp" alt=""><div class="hj-nm">白龍 <b>HAKURYŪ</b></div><p></p><button class="btn hj-next">Seguir</button>'; ov.appendChild(box); }
    const pE = box.querySelector('p'), b = box.querySelector('.hj-next'); b.textContent = lastOne ? '¡Gracias!' : 'Seguir'; pE.textContent = ''; let n = 0, done = false;
    const iv = setInterval(() => { if (window.kPause?.paused) return; n += 2; pE.textContent = text.slice(0, n); if (n % 6 === 0) tone(330 + Math.random() * 60, 0, .05, 'triangle', .02); if (n >= text.length) { clearInterval(iv); done = true; } }, 28);
    try { if (K.games && K.games.FZ_NARRA && K.games.FZ_NARRA()) K.speak && K.speak(text, 'es'); } catch (e) { }
    b.onclick = () => { if (!done) { clearInterval(iv); pE.textContent = text; done = true; return; } try { K.hush ? K.hush() : speechSynthesis.cancel(); } catch (e) { } res(); }; });
  const fanfare = () => { [[523, 0], [659, .12], [784, .24], [1047, .4], [988, .62], [1047, .74], [1319, .9]].forEach(([f, t]) => { tone(f, t, .5, 'triangle', .07); tone(f / 2, t, .6, 'sine', .05); }); };
  const unlockCard = (ov, name) => new Promise(res => { const c = document.createElement('div'); c.className = 'hj-unl';
    c.innerHTML = `<div class="hj-seal"><b>白</b><b>龍</b></div><small>PERSONAJE DIVINO DESBLOQUEADO</small><h2>Hakuryū</h2><p>El Dragón Blanco vuela con ${esc(name)}. Elígelo al empezar tu próxima Fiesta.</p><button class="btn" id="hjgo">¡Increíble!</button>`;
    ov.appendChild(c); requestAnimationFrame(() => c.classList.add('on')); c.querySelector('#hjgo').onclick = () => { c.classList.remove('on'); setTimeout(() => c.remove(), 400); res(); }; });

  // ---------- vitrina: el trofeo misterioso ----------
  const vitInfo = (P) => { const have = owned(P); return `<div class="hj-vit">${H.map(J => { const ok = have.includes(J.id); return `<div class="hj-vr ${ok ? 'ok' : ''}" style="--hc:${J.c};--hc2:${J.c2}"><i class="hj-orb"></i><div>${ok ? `<b>${J.k} ${esc(J.n)}</b><small>${esc(J.h)}</small><small>${esc(J.d)}</small>` : '<b>?</b><small>Una esfera que aún no encuentras</small>'}</div></div>`; }).join('')}</div>`; };

  G.FZ_HOJU = { list: H, model, canBuy, shelfBtn, info, buy, save, setup, at, awaken, owned, vitInfo, PRICE, byBoard,
    // pruebas: G._fzHakuTest(i) con el tablero de Yasaka abierto (le da las 7 al jugador i y corre la cinemática)
  };
  G._fzHakuTest = async (i = 0) => { const A = G._fzA && G._fzA(); if (!A) return; const S = A.S, p = S.pl[i]; if (!S.hojuStatue) await setup(S.st, S); p.hoju = 'murasaki'; if (S.hojuAt != null) { p.out = 0; p.pos = S.hojuAt; p.hist = []; try { A.placeAll(); } catch (e) { } } const P = P_(p.pid); if (P) { const F = K.fichas(P); F.hoju = H.map(x => x.id); delete F.hakuryu; } return awaken(i); };
})();
