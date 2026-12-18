// Kotodama: cortinillas entre pantallas, cámara que sigue la acción y temblor suave en los golpes
// (pedido de Mario 2026-12-18: «que se sienta como un juego de Nintendo»).
// · Cortinilla: al cambiar de pantalla (lección, resultados, Inicio, juegos de mesa…) la pantalla nueva se descubre con un círculo
//   que se abre desde donde tocaste, con aro dorado y chispas. No hace falta llamar nada: se detecta solo el cambio de pantalla.
//   K.trans.reveal(color, x, y) la hace a mano. localStorage.kTrans = '0' la apaga.
// · Cámara de los minijuegos de la Fiesta: se monta sobre el guardián de encuadre (G.FZ_GUARD). Respeta el encuadre con que empieza
//   cada minijuego y solo acompaña el movimiento de los jugadores (paneo suave hacia donde va la acción, con un poco de adelanto).
// · Temblor: K.shake(fuerza, elemento) para pantallas HTML; en la Fiesta, cada golpe (sfx.hit / sfx.bump) sacude un poquito la cámara.
//   G.FZ_CAMFX.kick(fuerza) lo hace a mano. localStorage.kCamFx = '0' apaga cámara y temblor.
(function () {
const G = K.games = K.games || {};
const reduce = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) { return false; } };
const offT = () => localStorage.kTrans === '0' || reduce(), offC = () => localStorage.kCamFx === '0';
const now = () => performance.now();
let pt = null, ptT = 0; // último toque: de ahí sale el círculo
addEventListener('pointerdown', (e) => { pt = [e.clientX, e.clientY]; ptT = now(); }, true);
addEventListener('keydown', () => { pt = null; }, true);
const busy = () => document.querySelector('.ti-iris,.kc-wipe,.fz-wipe,.ktr-cur,.kc-vs');

// ---------- cortinilla: círculo que se abre ----------
const whoosh = () => { try { if (window.KCINE && KCINE.SND && KCINE.SND.whoosh) return KCINE.SND.whoosh(0); } catch (_) { } };
const reveal = (col = '#2b2340', x, y) => {
  if (offT() || document.hidden) return;
  if (x == null) { const ok = pt && now() - ptT < 1500; x = ok ? pt[0] : innerWidth / 2; y = ok ? pt[1] : innerHeight / 2; }
  const W = innerWidth, H = innerHeight, R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 30;
  const ov = document.createElement('div'); ov.className = 'ktr-cur'; ov.style.setProperty('--c', col);
  ov.innerHTML = `<div class="ktr-bg"></div><i class="ktr-ring"></i>${Array.from({ length: 8 }, (_, k) => `<b class="ktr-st" style="--a:${k * 45 + 22}deg;--d:${(k % 2) * 40}ms"></b>`).join('')}`;
  ov.style.setProperty('--x', x + 'px'); ov.style.setProperty('--y', y + 'px');
  const bg = ov.firstChild, ring = ov.children[1];
  const set = (r) => { const m = `radial-gradient(circle at ${x}px ${y}px, #0000 ${r}px, #000 ${r + 1}px)`; bg.style.webkitMaskImage = m; bg.style.maskImage = m; ring.style.width = ring.style.height = (2 * r) + 'px'; ring.style.opacity = r > R * .85 ? (R - r) / (R * .15) : 1; };
  set(0); document.body.appendChild(ov); whoosh();
  const HOLD = 110, MS = 520, t0 = now();
  const f = () => { const k = Math.min(1, Math.max(0, (now() - t0 - HOLD) / MS)), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    set(e * R); if (k < 1 && ov.isConnected) requestAnimationFrame(f); else ov.remove(); };
  requestAnimationFrame(f); setTimeout(() => ov.remove(), HOLD + MS + 400); // por si la pestaña se queda quieta
};

// ---------- qué pantalla está en #app ----------
const app = document.getElementById('app');
const keyOf = () => { if (!app) return ''; const q = (s) => app.querySelector(':scope > ' + s);
  if (q('.who')) return 'who'; if (q('.les')) return 'les'; if (q('.res')) return 'res'; if (q('.ti-hubwrap')) return 'hub';
  const on = app.querySelector('.tabs .on'); return 'pg:' + (on ? on.textContent.trim() : (app.firstElementChild || {}).className || ''); };
const COL = { who: '#2b2340', hub: '#2b2340', les: '#3d8bff', res: '#f0a020' };
let key0 = keyOf();
if (app) new MutationObserver(() => { const k = keyOf(); if (k === key0) return; const k0 = key0; key0 = k;
  if (!k0 || busy() || document.querySelector('#fzov,.kx-title')) return; // la Fiesta y la portada de cada juego tienen su propia transición
  if (k === 'les' && k0 === 'les') return;
  reveal(COL[k] || (k0 === 'les' ? '#f0a020' : '#2b2340')); }).observe(app, { childList: true });

// ---------- juegos de mesa y hojas de la Arena ----------
const ROOT = { pzov: '#e0324a', dmov: '#1f7a4a', chov: '#5a3a22', ldov: '#6a2ad0' };
new MutationObserver((recs) => { if (offT()) return; let col = null;
  for (const r of recs) { for (const n of r.addedNodes) { if (n.nodeType !== 1) continue;
      if (ROOT[n.id]) col = ROOT[n.id]; else if (n.classList.contains('ar-ov') && n.classList.contains('sheet')) n.classList.add('ktr-sheet'); }
    for (const n of r.removedNodes) if (n.nodeType === 1 && ROOT[n.id] && !document.getElementById(n.id)) col = col || '#2b2340'; }
  if (col && !busy()) reveal(col); }).observe(document.body, { childList: true });

// ---------- temblor de pantallas HTML (juegos de mesa) ----------
const shakeEl = (el, amp = 1, ms = 320) => { if (offC() || reduce()) return; if (typeof el === 'string') el = document.querySelector(el); if (!el || !el.animate) return;
  const a = 7 * amp, fr = []; for (let k = 0; k <= 8; k++) { const d = Math.pow(1 - k / 8, 2) * a; fr.push({ transform: k === 8 ? 'none' : `translate(${(k % 2 ? -1 : 1) * d * (.6 + Math.random() * .4)}px,${(Math.random() - .5) * d}px)` }); }
  try { el.animate(fr, { duration: ms, easing: 'linear', composite: 'add' }); } catch (_) { el.animate(fr, { duration: ms, easing: 'linear' }); } };
K.shake = shakeEl; K.trans = { reveal, keyOf };

// ---------- cámara de la Fiesta ----------
const CAM = G.FZ_CAMFX = { st: null, kicks: [], punch: 0, last: 0,
  // golpe: temblor corto (fuerza 1 = poquito)
  kick(a = 1, ms = 300) { if (offC() || reduce()) return; const t = now(); if (t - this.last < 160) return; this.last = t;
    const J = G.FZ_JUICE, st = this.st;
    if (st && st.post && st.post._ktr) { this.kicks.push({ t0: t, ms, a, ph: Math.random() * 9 }); this.punch = Math.max(this.punch, .035 * a); }
    else if (J && J._shake0) setTimeout(() => { if (now() - this.lastJ > 80) J._shake0(.14 * a, ms); }, 0); }, lastJ: 0 }; // en el tablero: si el juego ya sacudió (dado), no se repite
const juiceHook = () => { const J = G.FZ_JUICE; if (!J || !J.shake || J._shake0) return; J._shake0 = J.shake; J.shake = function (...x) { CAM.last = CAM.lastJ = now(); return J._shake0.apply(this, x); }; };
const sfxHook = () => { const F = G.FZK, s = F && F.sfx; if (!s || s._ktr) return; s._ktr = 1;
  [['hit', 1], ['bump', .8]].forEach(([n, a]) => { const f = s[n]; if (typeof f !== 'function') return; s[n] = function (...x) { const r = f.apply(this, x); try { CAM.kick(a); } catch (_) { } return r; }; }); };

// sigue a los jugadores: solo el movimiento desde el encuadre inicial, de lado y un poco en profundidad
const director = (st, pl) => { const TH = window.THREE, pcs = new Set((pl || []).map(p => p.c)), c = new TH.Vector3(), v = new TH.Vector3(), base = new TH.Vector3(), off = new TH.Vector3(), tgt = new TH.Vector3(),
    right = new TH.Vector3(), fwd = new TH.Vector3(), up = new TH.Vector3(), prevC = new TH.Vector3(), vel = new TH.Vector3(), look = new TH.Vector3(), at0 = new TH.Vector3();
  let list = [], age = 99, T = 0, have = false, n0 = 0; CAM.st = st; CAM.off = off; CAM.kicks = []; CAM.punch = 0;
  return (dt) => { const cam = st.cam; if (!cam || !st.s || offC()) return; T += dt;
    if (++age > 30) { age = 0; list = []; st.s.traverse(o => { if (o.userData && o.userData.pc && pcs.has(o.userData.pc)) list.push(o); }); }
    let n = 0; c.set(0, 0, 0); for (const o of list) { if (!o.visible || !o.parent) continue; o.getWorldPosition(v); if (v.y < -3) continue; c.add(v); n++; }
    // corte de cámara del minijuego (salto grande del punto de mira) o cambio de jugadores visibles: se toma de nuevo el encuadre
    const mv = at0.distanceTo(st.camAt); if (n !== n0 || mv > 2 || (dt > 0 && mv / dt > 1.2)) { have = false; T = 0; } n0 = n; at0.copy(st.camAt); // si el minijuego mueve su cámara, manda él
    if (n) { c.multiplyScalar(1 / n); if (!have) { have = true; base.copy(c).sub(st.camAt); prevC.copy(c); vel.set(0, 0, 0); }
      if (dt > 0) { v.copy(c).sub(prevC).multiplyScalar(1 / dt); vel.lerp(v, Math.min(1, dt * 3)); } prevC.copy(c);
      const dist = cam.position.distanceTo(st.camAt) || 10, ramp = Math.min(1, T / 1.4);
      right.setFromMatrixColumn(cam.matrixWorld, 0).setY(0).normalize(); fwd.set(-right.z, 0, right.x);
      tgt.copy(c).sub(st.camAt).sub(base).addScaledVector(vel, .22); // dónde va la acción, con un poquito de adelanto
      const lx = tgt.dot(right) * .4, lz = tgt.dot(fwd) * .1; tgt.copy(right).multiplyScalar(lx).addScaledVector(fwd, lz);
      const mx = dist * .1; if (tgt.length() > mx) tgt.setLength(mx); tgt.multiplyScalar(ramp);
    } else tgt.set(0, 0, 0);
    off.lerp(tgt, 1 - Math.exp(-dt * 2.4));
    // temblor de golpes (suave, no al azar puro) y acercamiento de un instante
    let sx = 0, sy = 0; const t = now(); CAM.kicks = CAM.kicks.filter(k => { const q = (t - k.t0) / k.ms; if (q >= 1) return false; const d = Math.pow(1 - q, 2) * k.a; sx += Math.sin(q * 38 + k.ph) * d; sy += Math.cos(q * 31 + k.ph * 1.7) * d * .7; return true; });
    CAM.punch *= Math.exp(-dt * 9); if (CAM.punch < .001) CAM.punch = 0;
    if (off.lengthSq() < 1e-6 && !sx && !sy && !CAM.punch) return;
    const dist = cam.position.distanceTo(st.camAt) || 10, sa = dist * .011;
    up.setFromMatrixColumn(cam.matrixWorld, 1); right.setFromMatrixColumn(cam.matrixWorld, 0);
    look.copy(st.camAt).add(off); v.copy(cam.position).sub(st.camAt); cam.position.copy(look).addScaledVector(v, 1 - CAM.punch);
    cam.position.addScaledVector(right, sx * sa).addScaledVector(up, sy * sa); look.addScaledVector(right, sx * sa * .4).addScaledVector(up, sy * sa * .4);
    cam.lookAt(look); cam.updateMatrixWorld(); };
};
const guardHook = () => { const G0 = G.FZ_GUARD; if (!G0 || G0._ktr) return;
  const G1 = G.FZ_GUARD = (st, pl) => { const g = G0(st, pl); let d = null; try { d = director(st, pl); } catch (e) { console.warn('ktr', e); }
    const f = (dt) => { g(dt); if (d) try { d(dt); } catch (e) { d = null; console.warn('ktr', e); } }; f._ktr = 1; return f; }; G1._ktr = 1; };
const hookAll = () => { try { juiceHook(); sfxHook(); guardHook(); } catch (e) { console.warn('ktr', e); } };
hookAll(); setTimeout(hookAll, 0); addEventListener('load', hookAll);
})();
