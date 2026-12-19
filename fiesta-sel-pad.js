// fiesta-sel-pad.js — el control (PS5/Xbox/Switch) en «Elige tu personaje» de la Fiesta (pedido de Mario, 2026-12-19:
// «la cruceta y el joystick funcionan mal; debo poder pasar fácil de personajes y a los jugadores de arriba; usar L, ZL, R, ZR;
//  cuando elijo uno y se pone en la plataforma debo poder moverme a la derecha o abajo y elegir otro; con + o Start pasar directo»).
// gamepad.js llama G.GP_SEL(gp, k, now) antes que nada; si devuelve true, este archivo manejó el control.
//   Cruceta / palanca izquierda: mover el cuadro (rejilla, pestañas, jugadores de arriba y el botón de abajo). El cuadro no se pierde al elegir.
//   A (✕ en PS5, A en Xbox/Switch): elegir lo que está en el cuadro. En un jugador de arriba: cambia quién juega (Compu, Nadie, persona).
//   L / R: personaje anterior / siguiente (se elige al instante).   ZL / ZR: jugador anterior / siguiente.
//   B (○ / B): salir de la selección.   Botón de arriba (△, Y, X en Switch): Azar.   Botón izquierdo (□, X, Y en Switch): dificultad de la compu (en su placa).   + / Start: confirmar y pasar a lo siguiente.
//   Palanca derecha: girar al personaje en la plataforma.
(function () {
const G = K.games = K.games || {};
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const pressed = (b) => !!b && (b.pressed || b.value > .5);
const st = {}; let key = null; // lo que está en el cuadro: 'u:pj:kitsune', 'az', 'sl:1', 'tab:pj', 'ok'
const keyOf = (el) => el.dataset.u ? 'u:' + el.dataset.u : el.dataset.az ? 'az' : el.dataset.sl != null ? 'sl:' + el.dataset.sl : el.dataset.tab ? 'tab:' + el.dataset.tab : el.id === 'ok' ? 'ok' : null;
const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4; };
const root = () => { const ov = document.querySelector('.fz-cs'); if (!ov || !ov.querySelector('.fz-cards')) return null;
  // otra ventana encima (sala en vivo, avisos): ahí manda gamepad.js
  const h = document.elementFromPoint(innerWidth / 2, innerHeight / 2); if (h && !h.closest('.fz-cs')) return null; return ov; };
const pool = (ov) => $$('[data-sl], [data-tab], .fz-card:not([disabled]), #ok', ov).filter(vis);
const mid = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; };
const find = (ov, k) => k && pool(ov).find(el => keyOf(el) === k);
const show = (ov, el) => { $$('.gp-focus').forEach(x => { if (x !== el) x.classList.remove('gp-focus'); }); if (!el) return; el.classList.add('gp-focus'); key = keyOf(el);
  // que se vea en la lista (sin mover toda la pantalla)
  const sc = el.closest('.fz-cards'); if (sc) { const r = el.getBoundingClientRect(), q = sc.getBoundingClientRect(); if (r.top < q.top) sc.scrollTop -= q.top - r.top + 10; else if (r.bottom > q.bottom) sc.scrollTop += r.bottom - q.bottom + 10; } };
const cur = (ov) => { let el = find(ov, key); if (!el) { el = ov.querySelector('.fz-card.on') || ov.querySelector('.fz-card.azar') || ov.querySelector('#ok'); } return el; };
const tick = (t) => { try { const s = G.FZK && G.FZK.sfx; if (G.FZK && G.FZK.tone) G.FZK.tone(t ? 760 : 520, 0, .05, 'triangle', .04); } catch (e) {} };
// vecino en una dirección: primero lo que está en la misma fila/columna, luego lo más cercano
const step = (ov, el, dx, dy) => { const [fx, fy, fr] = mid(el); let best = null, bd = 1e9;
  pool(ov).forEach(o => { if (o === el) return; const [x, y, r] = mid(o), vx = x - fx, vy = y - fy, along = vx * dx + vy * dy; if (along <= 6) return;
    // se solapan en el otro eje (misma fila o columna): mucho mejor
    const ov2 = dx ? Math.min(fr.bottom, r.bottom) - Math.max(fr.top, r.top) : Math.min(fr.right, r.right) - Math.max(fr.left, r.left);
    const perp = Math.abs(dx ? vy : vx); const d = along + perp * (ov2 > 0 ? .3 : 2.4) + (ov2 > 0 ? 0 : 400);
    if (d < bd) { bd = d; best = o; } });
  return best; };
const click = (el) => { if (!el) return; el.classList.add('gp-hit'); setTimeout(() => el.classList.remove('gp-hit'), 120); el.click(); };
const cards = (ov) => $$('.fz-card[data-u]:not(.lock):not([disabled]), .fz-card.azar', ov).filter(vis);
G.GP_SEL = (gp, k, now) => {
  const ov = root(); if (!ov) { if (st[k]) st[k].on = 0; return false; }
  const c = st[k] || (st[k] = { held: {}, nav: null, navT: 0 }); const B = gp.buttons, A = gp.axes;
  const edge = (j) => { const p = pressed(B[j]), was = c.held[j]; c.held[j] = p; return p && !was; };
  // al entrar, no tomar como pulsación lo que ya venía apretado
  if (!c.on) { c.on = 1; for (let j = 0; j < 17; j++) c.held[j] = pressed(B[j]); }
  // leyenda de botones abajo (se vuelve a poner si la pantalla se redibuja)
  if (!ov.querySelector('.fz-gph')) { const bar = ov.querySelector('.fz-cs-bot'); if (bar) { const d = document.createElement('div'); d.className = 'fz-gph'; d.innerHTML = '<span><b>L</b><b>R</b>Personaje</span><span><b>ZL</b><b>ZR</b>Jugador</span><span><b class="r">▲</b>Azar</span><span><b class="r">+</b>Siguiente</span>'; bar.appendChild(d); } }
  let el = cur(ov); if (el && !el.classList.contains('gp-focus')) show(ov, el);
  let ax = A[0] || 0, ay = A[1] || 0; if (pressed(B[14])) ax = -1; if (pressed(B[15])) ax = 1; if (pressed(B[12])) ay = -1; if (pressed(B[13])) ay = 1;
  const dir = Math.abs(ax) > .55 || Math.abs(ay) > .55 ? (Math.abs(ax) > Math.abs(ay) ? [Math.sign(ax), 0] : [0, Math.sign(ay)]) : null;
  if (dir && el) { const kk = dir.join(); if (c.nav !== kk || now - c.navT > 150) { if (c.nav !== kk) c.navT = now + 170; else c.navT = now; c.nav = kk; const nx = step(ov, el, dir[0], dir[1]); if (nx) { show(ov, nx); el = nx; tick(0); } } } else if (!dir) c.nav = null;
  // A y B según la consola (gamepad.js G.GP.backIdx): en Switch B es el de abajo (0) y A el de la derecha (1); en PS5/Xbox al revés
  const bi = G.GP && G.GP.backIdx ? G.GP.backIdx(gp) : 1, ai = bi === 0 ? 1 : 0;
  const eA = edge(ai), eB = edge(bi), eX = edge(2), eY = edge(3), eL = edge(4), eR = edge(5), eZL = edge(6), eZR = edge(7), eMin = edge(8), ePlus = edge(9);
  // A: elegir lo que está en el cuadro
  if (eA && el) { if (el.dataset.sl != null) { const who = el.querySelector('[data-who]'); if (who) click(who); } else click(el); }
  // B: volver (en la selección = salir al menú, como el ✕ de arriba)
  if (eB || eMin) { const bk = ov.querySelector('#bk'); if (bk) click(bk); return true; }
  // L / R: personaje anterior / siguiente, elegido al instante
  if (eL || eR) { const cs = cards(ov); if (cs.length) { let i = cs.findIndex(x => keyOf(x) === key); if (i < 0) i = cs.findIndex(x => x.classList.contains('on')); i = ((i < 0 ? 0 : i) + (eR ? 1 : -1) + cs.length) % cs.length; key = keyOf(cs[i]); click(cs[i]); const n = find(ov, key); if (n) show(ov, n); } }
  // ZL / ZR: jugador anterior / siguiente (solo los que juegan en este aparato)
  if (eZL || eZR) { const sl = $$('[data-sl]', ov).filter(x => x.classList.contains('human') && !x.dataset.dev); if (sl.length > 1) { let i = sl.findIndex(x => x.classList.contains('on')); i = ((i < 0 ? 0 : i) + (eZR ? 1 : -1) + sl.length) % sl.length; click(sl[i]); key = null; } else tick(1); }
  // Y: Azar
  if (eY) { const az = ov.querySelector('[data-az]'); if (az) { key = 'az'; click(az); } }
  // X: dificultad de la compu en su placa
  if (eX && el && el.dataset.sl != null) { const lv = el.querySelector('[data-lv]'); if (lv) click(lv); }
  // + / Start: confirmar y pasar a lo siguiente
  if (ePlus) { const ok = ov.querySelector('#ok'); if (ok) { key = null; click(ok); } }
  return true;
};
// girar al personaje: solo la palanca derecha (L/R y ZL/ZR ya tienen otro uso aquí)
G.GP_SEL_TURN = () => { if (!navigator.getGamepads) return 0; let d = 0; for (const gp of navigator.getGamepads()) { if (!gp) continue; const ax = gp.axes[2] || 0; if (Math.abs(ax) > .3) d += ax; } return Math.max(-1, Math.min(1, d)); };
})();
