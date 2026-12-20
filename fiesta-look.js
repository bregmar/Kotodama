// Kotodama: «Gráficas consola» (piloto, pedido de Mario 2026-12-17). En el tablero y en los minijuegos de la Fiesta (personajes con luz de contorno en todos; sombra de contacto y «vida» solo en las fichas del tablero).
// G.FZ_LOOK: posproceso (brillo/bloom suave, color más vivo y cálido, viñeta), luz de contorno en los personajes,
// sombra de contacto bajo cada uno, sombras del sol más nítidas cerca de la cámara y un poco de «vida» procedural
// (se inclinan al moverse, respiran quietos y se aplastan al caer). Botón ✨ en la barra de arriba para comparar.
// Si el aparato no aguanta (menos de ~35 cuadros por segundo), el posproceso se apaga solo y queda lo demás.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const L = G.FZ_LOOK = { on: localStorage.kFzLook !== '0', rim: { value: 0 } }; // ✨ en tablero y minijuegos
L.set = (on) => { L.on = !!on; localStorage.kFzLook = on ? '1' : '0'; };
const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
// filtro de brillo: solo lo que pasa de cierto nivel alimenta el bloom
const BRIGHT = 'uniform sampler2D tC; uniform float uTh; varying vec2 vUv; void main(){ vec3 c = texture2D(tC, vUv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(uTh, uTh + .6, l), 1.); }';
const BLUR = 'uniform sampler2D tC; uniform vec2 uD; varying vec2 vUv; void main(){ vec3 s = texture2D(tC, vUv).rgb * .227;' +
  's += (texture2D(tC, vUv + uD * 1.385).rgb + texture2D(tC, vUv - uD * 1.385).rgb) * .316; s += (texture2D(tC, vUv + uD * 3.231).rgb + texture2D(tC, vUv - uD * 3.231).rgb) * .070; gl_FragColor = vec4(s, 1.); }';
const COMP = 'uniform sampler2D tC; uniform sampler2D tB; uniform sampler2D tD; uniform sampler2D tF; uniform float uBloom; uniform float uSat; uniform float uVig; uniform float uDof; uniform vec3 uFoc; varying vec2 vUv;' +
  'void main(){ vec3 c = texture2D(tC, vUv).rgb;' +
  // fondo desenfocado como en los juegos de consola (Mario 2026-12-20, referencia Kirby): lo lejos del punto que mira la cámara se suaviza
  ' if (uDof > 0.0) { float d = texture2D(tD, vUv).x; float z = uFoc.y * uFoc.z / (uFoc.z - d * (uFoc.z - uFoc.y)); float k = smoothstep(uFoc.x * 1.3, uFoc.x * 3.2, z) * uDof * .85; c = mix(c, texture2D(tF, vUv).rgb, k); }' +
  ' c += texture2D(tB, vUv).rgb * uBloom; float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, uSat);' +
  'c *= vec3(1.035, 1.0, .955) * .96; vec2 d2 = vUv - .5; c *= 1. - dot(d2, d2) * uVig; gl_FragColor = vec4(c, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
const blobTex = () => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(35,22,8,.9)'); gr.addColorStop(.35, 'rgba(35,22,8,.6)'); gr.addColorStop(.7, 'rgba(35,22,8,.18)'); gr.addColorStop(1, 'rgba(40,25,10,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new (T().CanvasTexture)(cv); t.colorSpace = 'srgb'; return t; };

// ---------- posproceso ----------
const post = (r) => { const TH = T(); if (!TH.WebGLRenderTarget || !TH.ShaderMaterial) return null;
  const sz = new TH.Vector2(); r.getDrawingBufferSize(sz);
  const mk = (w, h, ms) => new TH.WebGLRenderTarget(w, h, { type: TH.HalfFloatType, samples: ms || 0 });
  const P = { main: mk(sz.x, sz.y, 4), a: mk(1, 1), b: mk(1, 1), fa: mk(1, 1), fb: mk(1, 1), w: 0, h: 0 };
  if (TH.DepthTexture && L.dof !== false && localStorage.kFzDof !== '0') { try { P.main.depthTexture = new TH.DepthTexture(sz.x, sz.y); P.dofOK = 1; } catch (e) { P.dofOK = 0; } }
  const quad = new TH.Mesh(new TH.PlaneGeometry(2, 2)); quad.frustumCulled = false; const sc = new TH.Scene(); sc.add(quad);
  const sh = (fs, u, tm) => new TH.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: !!tm });
  P.bright = sh(BRIGHT, { tC: { value: null }, uTh: { value: .9 } }); P.blur = sh(BLUR, { tC: { value: null }, uD: { value: new TH.Vector2() } });
  P.comp = sh(COMP, { tC: { value: null }, tB: { value: null }, uBloom: { value: .55 }, uSat: { value: 1.16 }, uVig: { value: .55 }, tD: { value: null }, tF: { value: null }, uDof: { value: 0 }, uFoc: { value: new TH.Vector3(10, .1, 400) } }, true);
  const pass = (m, to, cam) => { quad.material = m; r.setRenderTarget(to); r.render(sc, cam); };
  P.size = () => { r.getDrawingBufferSize(sz); if (sz.x === P.w && sz.y === P.h) return; P.w = sz.x; P.h = sz.y; P.main.setSize(sz.x, sz.y); const bw = Math.max(1, sz.x >> 2), bh = Math.max(1, sz.y >> 2); P.a.setSize(bw, bh); P.b.setSize(bw, bh); const fw = Math.max(1, sz.x >> 1), fh = Math.max(1, sz.y >> 1); P.fa.setSize(fw, fh); P.fb.setSize(fw, fh); };
  P.render = (s, cam) => { P.size(); const tm = r.toneMapping; r.setRenderTarget(P.main); r.render(s, cam);
    P.bright.uniforms.tC.value = P.main.texture; pass(P.bright, P.a, cam);
    for (let k = 0; k < 2; k++) { P.blur.uniforms.tC.value = P.a.texture; P.blur.uniforms.uD.value.set((k + 1) / P.a.width, 0); pass(P.blur, P.b, cam); P.blur.uniforms.tC.value = P.b.texture; P.blur.uniforms.uD.value.set(0, (k + 1) / P.a.height); pass(P.blur, P.a, cam); }
    // desenfoque del fondo: copia a media resolución, dos pasadas de blur (solo si hay textura de profundidad)
    const U = P.comp.uniforms, dof = P.dofOK && L.dofK ? L.dofK(cam) : 0; U.uDof.value = dof;
    if (dof > 0) { const B = P.blur.uniforms, bl = (src, dst, x, y) => { B.tC.value = src.texture; B.uD.value.set(x / dst.width, y / dst.height); pass(P.blur, dst, cam); };
      bl(P.main, P.fb, 1.2, 0); bl(P.fb, P.fa, 0, 1.2); bl(P.fa, P.fb, 2.4, 0); bl(P.fb, P.fa, 0, 2.4);
      U.tD.value = P.main.depthTexture; U.tF.value = P.fa.texture; U.uFoc.value.set(L.focus || 10, cam.near, cam.far); }
    P.comp.uniforms.tC.value = P.main.texture; P.comp.uniforms.tB.value = P.a.texture; r.toneMapping = tm; pass(P.comp, null, cam); };
  P.dispose = () => { [P.main, P.a, P.b, P.fa, P.fb].forEach(t => t.dispose()); [P.bright, P.blur, P.comp].forEach(m => m.dispose()); quad.geometry.dispose(); };
  return P; };

// ---------- personajes: luz de contorno (rim) cálida, como figuras de juguete ----------
// Aspecto de peluche (pedido de Mario 2026-12-17): mate, sin brillo, felpa suave con borde aterciopelado;
// los pájaros con plumitas en escamas y los animales con pelito. Va siempre (no depende del botón ✨).
L.PLUSH = { feather: ['tengu', 'grulla', 'fenix'], fur: ['kitsune', 'neko', 'inoshishi', 'komaa', 'komaun', 'tanuki'], none: ['buda'], silk: ['geisha'] }; // silk: kimono de seda = felpa fina normal (tipo 1), sin pelo ni plumas
const PLUSH_V = 'varying vec3 vPO;\n', PLUSH_F = `varying vec3 vPO; uniform float uPS; uniform float uPK;
float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
// plumitas: filas de escamas redondas que bajan como plumas
float feath(vec3 p){ vec2 q = vec2(atan(p.x, p.z) * 3.4, p.y * 11.0); float row = floor(q.y); q.x += mod(row, 2.) * .5; vec2 c = fract(q) - vec2(.5, .15); return smoothstep(.62, .25, length(c * vec2(1., 1.25))); }
`;
L.dress = (obj, blob = true) => { if (!obj) return; const TH = T(); if (!obj.userData.lookDressed) { const k = obj.userData.pj || '', kind = localStorage.kFzPlush === '0' || L.PLUSH.none.includes(k) ? 0 : L.PLUSH.feather.includes(k) ? 2 : L.PLUSH.fur.includes(k) ? 3 : 1;
  obj.traverse(o => { if (!o.isMesh || !o.material || o.material.userData.rim) return; const m = o.material; m.userData.rim = 1;
    let sc = 1; try { o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; sc = 1 / Math.max(1e-4, b.max.y - b.min.y); } catch (e) { }
    if (kind) { m.roughness = 1; m.metalness = 0; if ('specularIntensity' in m) m.specularIntensity = 0; m.envMapIntensity = 0; }
    m.onBeforeCompile = (sh) => { sh.uniforms.uRim = L.rim; sh.uniforms.uPS = { value: sc }; sh.uniforms.uPK = { value: kind };
      if (kind) { sh.vertexShader = PLUSH_V + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPO = position;');
        sh.fragmentShader = PLUSH_F + sh.fragmentShader
          .replace('#include <map_fragment>', `#include <map_fragment>
 { vec3 P = vPO * uPS; float fib = n3(P * 260.) * .6 + n3(P * 90.) * .4; float tone = uPK < 1.5 ? .87 + .13 * fib : .8 + .2 * fib; // felpa: fibras finas
   if (uPK > 1.5 && uPK < 2.5) { float f = feath(P); tone *= .68 + .32 * f; diffuseColor.rgb += .05 * f; } // plumitas
   if (uPK > 2.5) tone *= .8 + .2 * n3(P * vec3(60., 420., 60.)); // pelito que cae hacia abajo
   diffuseColor.rgb *= tone; }`)
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = 1.0;')
          .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor = 0.0;'); }
      sh.fragmentShader = 'uniform float uRim;\n' + sh.fragmentShader.replace('#include <opaque_fragment>',
        '{ float lo = dot(outgoingLight, vec3(.2126, .7152, .0722)); outgoingLight = max(vec3(0.), mix(vec3(lo), outgoingLight, 1.12)); } // colores más vivos (Mario 2026-12-20)\n float rimF = pow(1.0 - saturate(dot(normal, geometryViewDir)), 2.6);\n outgoingLight += uRim * rimF * vec3(1.0, .93, .8) * (.35 + .65 * diffuseColor.rgb) * .9;\n outgoingLight += uRim * diffuseColor.rgb * .10;\n' +
        (kind ? ' { float sh2 = pow(1.0 - saturate(dot(normal, geometryViewDir)), 1.6); outgoingLight = mix(outgoingLight, diffuseColor.rgb * .85 + .06, sh2 * .6); outgoingLight += diffuseColor.rgb * .1; } // borde aterciopelado de peluche\n' : '') + '#include <opaque_fragment>'); };
    m.customProgramCacheKey = () => 'fzrim' + kind; m.needsUpdate = true; }); obj.userData.lookDressed = 1; }
  if (!blob || obj.userData.blob) return;
  // sombra de contacto suave (oscurece el piso justo debajo, como oclusión ambiental)
  const bl = new TH.Mesh(new TH.PlaneGeometry(1.7, 1.7), new TH.MeshBasicMaterial({ map: L.blob || (L.blob = blobTex()), transparent: true, depthWrite: false, toneMapped: false }));
  bl.rotation.x = -Math.PI / 2; bl.position.y = .035; bl.renderOrder = -1; bl.userData.lookBlob = 1; obj.add(bl); obj.userData.blob = bl; };

// ---------- vida procedural: inclinarse al moverse, respirar quieto, aplastarse al caer ----------
const juice = (o, dt, t, on) => { const U = o.userData, pv = o.children.find(c => c.isGroup && !c.userData.lookBlob); if (!pv) return; const TH = T();
  const J = U.jz || (U.jz = { p: o.getWorldPosition(new TH.Vector3()), v: new TH.Vector3(), lx: 0, lz: 0, sq: 0, sv: 0, vy: 0, ph: Math.random() * 6, rx0: pv.rotation.x, rz0: pv.rotation.z, ry0: pv.rotation.y, s0: pv.scale.clone(), ord: pv.rotation.order });
  if (!on) { if (J.was) { if (J.ax) pv.quaternion.copy(J.ax[4]); pv.scale.copy(J.s0); J.was = false; } J.p = o.getWorldPosition(J.p); return; } J.was = true; if (U.sq) { J.p.copy(o.getWorldPosition(new TH.Vector3())); return; } // aplastado (G.FZ_ANIM.squash) manda en la escala // al apagar se restaura una sola vez (si no, pisa el aplastado de los minijuegos)
  const w = o.getWorldPosition(new TH.Vector3()), dtt = Math.max(dt, 1e-3), vel = w.clone().sub(J.p).divideScalar(dtt); J.p.copy(w);
  J.v.lerp(vel, Math.min(1, dt * 10)); const vy = J.v.y;
  if (J.vy < -1.5 && vy > -.3) J.sv -= Math.min(5, -J.vy * 1.4); // aterrizó: se aplasta y rebota
  J.vy = vy;
  // inclinarse hacia donde va (en el espacio del personaje)
  const inv = o.getWorldQuaternion(new TH.Quaternion()).invert(), lv = new TH.Vector3(J.v.x, 0, J.v.z).applyQuaternion(inv), sp = Math.min(1, lv.length() / 4);
  const tx = Math.max(-.22, Math.min(.22, lv.z * .06)), tz = Math.max(-.22, Math.min(.22, -lv.x * .06));
  J.lx += (tx - J.lx) * Math.min(1, dt * 8); J.lz += (tz - J.lz) * Math.min(1, dt * 8);
  // resorte del aplastado
  J.sv += (-J.sq * 140 - J.sv * 11) * dt; J.sq += J.sv * dt; J.sq = Math.max(-.22, Math.min(.18, J.sq));
  const br = (1 - sp) * Math.sin(t * 2.4 + J.ph) * .014; // respiración solo quieto
  const sy = 1 + J.sq + br, sxz = 1 / Math.sqrt(Math.max(.6, sy));
  // la inclinación se pone en el contenedor del modelo, en ejes del personaje (pv puede estar girado en y)
  const X = J.ax || (J.ax = [new TH.Vector3(1, 0, 0), new TH.Vector3(0, 0, 1), new TH.Quaternion(), new TH.Quaternion(), pv.quaternion.clone()]);
  X[2].setFromAxisAngle(X[0], J.lx); X[3].setFromAxisAngle(X[1], J.lz); pv.quaternion.copy(X[2]).multiply(X[3]).multiply(X[4]); pv.scale.set(J.s0.x * sxz, J.s0.y * sy, J.s0.z * sxz); };

// ---------- conectar con el escenario (Stage) ----------
// activo = interruptor encendido y la escena actual es el tablero (marcada con userData.look)
L.attach = (st) => { if (st.lk) return st.lk; const TH = T(); let P = null, bad = 0, fps = [], warm = 0; const t0 = performance.now();
  const A = st.lk = { failed: false,
    active: () => L.on && st.s && !st.render2, // tablero y minijuegos (pedido de Mario); la pantalla dividida queda sin posproceso
    frame: (dt, t) => { const on = A.active(); L.rim.value += ((L.on ? 1 : 0) - L.rim.value) * Math.min(1, dt * 6);
      (A.objs || []).forEach(o => { if (o.userData.blob) o.userData.blob.visible = on && st.s === o.parent; if (o.parent) juice(o, dt, t, on && st.s === o.parent); });
      const sun = st.s.userData.sun; if (sun && sun.shadow) { const sc = sun.shadow.camera, d = st.cam.position.distanceTo(st.camAt), hw = on ? Math.ceil(Math.max(9, Math.min(26, d * .85)) / 2.5) * 2.5 : 26; /* en pasos: si cambia cada cuadro, la sombra «tiembla» */
        if (Math.abs(sc.right - hw) > .5) { sc.left = sc.bottom = -hw; sc.right = sc.top = hw; sc.updateProjectionMatrix(); } sun.shadow.normalBias = on ? .02 : 0; sun.shadow.radius = on ? 3 : 1; }
      // si el aparato va lento con el posproceso, se apaga solo (lo demás sigue)
      if (on && !A.failed && P && !L.keep) { if (performance.now() - t0 > 4000) { fps.push(dt); if (fps.length > 90) { const avg = fps.reduce((a, b) => a + b, 0) / fps.length; fps = []; if (avg > 1 / 33) { if (++bad >= 2) { A.failed = true; console.warn('FZ_LOOK: posproceso apagado por rendimiento'); } } else bad = 0; } } } },
    render: (r, s, cam) => { if (!A.active() || A.failed) return false; try { L.focus = cam.position.distanceTo(st.camAt); L.dofK = () => st.dofOff || st.render2 ? 0 : (st.dofK != null ? st.dofK : G.FZ_CURM ? .55 : 1); if (!P) P = post(r); if (!P) { A.failed = true; return false; } P.render(s, cam); return true; } catch (e) { console.warn('FZ_LOOK', e); A.failed = true; try { r.setRenderTarget(null); } catch (_) { } return false; } },
    track: (o) => { L.dress(o); (A.objs = A.objs || []).push(o); },
    dispose: () => { try { P && P.dispose(); } catch (e) { } } };
  return A; };
})();
