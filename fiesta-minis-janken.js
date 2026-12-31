// Kotodama: duelo «Piedra, papel o tijera» (jan-ken-pon). Pedido de Mario (2026-12-30): dos mesas, una al lado de la otra,
// cada personaje detrás de la suya con tres botones, un semáforo arriba de cada uno, gana quien llegue a 5 y los empates no
// suman ni restan. Solo se pulsa el botón elegido. Los dos eligen a la vez y en secreto: como todos miran la misma pantalla,
// al pulsar solo se ve «¡Listo!», nunca cuál fue.
(function () {
const G = K.games = K.games || {}, DUEL = G.FZ_DUEL = G.FZ_DUEL || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE, V = () => G.FZV;
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const ov = () => document.getElementById('fzov');
const sm = u => u * u * (3 - 2 * u), cl = u => Math.max(0, Math.min(1, u));

// 0 piedra, 1 papel, 2 tijera. Papel gana a piedra, tijera a papel y piedra a tijera.
const NOMBRE = ['Piedra', 'Papel', 'Tijera'], COLOR = ['#e8623a', '#2f8fe0', '#2fb56a'];
// Resultado para el jugador a: 1 gana, -1 pierde, 0 empate.
const gana = (a, b) => a === b ? 0 : (a - b + 3) % 3 === 1 ? 1 : -1;
G.FZ_JANKEN = { gana };

// ---------- dibujos propios de los botones ----------
const svg = d => `<svg viewBox="0 0 64 64" aria-hidden="true">${d}</svg>`;
const ICONO = [
  svg('<path d="M10 42 L16 22 L31 11 L47 17 L56 33 L51 50 L32 56 L16 53 Z" fill="#aeb6c6" stroke="#2a3146" stroke-width="4" stroke-linejoin="round"/><path d="M16 22 L31 11 L47 17 L36 28 Z" fill="#e6ebf4"/><path d="M36 28 L47 17 L56 33 L51 50 L40 44 Z" fill="#8790a5"/>'),
  svg('<path d="M13 7 L42 7 L53 18 L53 57 L13 57 Z" fill="#ffffff" stroke="#2a3146" stroke-width="4" stroke-linejoin="round"/><path d="M42 7 L42 18 L53 18 Z" fill="#bcd3ee" stroke="#2a3146" stroke-width="3" stroke-linejoin="round"/><path d="M21 28 L45 28 M21 37 L45 37 M21 46 L36 46" stroke="#7fa6d6" stroke-width="4" stroke-linecap="round" fill="none"/>'),
  svg('<path d="M27 37 L46 6 L51 11 L35 42 Z" fill="#eef3fa" stroke="#2a3146" stroke-width="3.500" stroke-linejoin="round"/><path d="M37 37 L18 6 L13 11 L29 42 Z" fill="#cdd7e6" stroke="#2a3146" stroke-width="3.500" stroke-linejoin="round"/><circle cx="21" cy="48" r="8" fill="none" stroke="#2a3146" stroke-width="10"/><circle cx="43" cy="48" r="8" fill="none" stroke="#2a3146" stroke-width="10"/><circle cx="21" cy="48" r="8" fill="none" stroke="#ff5a5a" stroke-width="5"/><circle cx="43" cy="48" r="8" fill="none" stroke="#ff5a5a" stroke-width="5"/>')
];

if (!document.getElementById('fzjk-css')) { const s = document.createElement('style'); s.id = 'fzjk-css'; s.textContent = `
#fzov .fzv-pad.jk-pad{gap:18px;padding:12px 18px;border-radius:30px;background:linear-gradient(180deg,#20233dee,#12142aee);border:4px solid var(--c);transform:translateX(-50%);right:auto;bottom:calc(env(safe-area-inset-bottom) + 14px)}
#fzov .fzv-pad.jk-pad>img:not(.fz-gl){display:none}
:is(#fzov,.fzc) .fzv-pad button.jk{width:104px;height:112px;border-radius:26px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;line-height:1;overflow:visible;transform:none;filter:none}
:is(#fzov,.fzc) .fzv-pad button.jk0{--bc:${COLOR[0]}}:is(#fzov,.fzc) .fzv-pad button.jk1{--bc:${COLOR[1]}}:is(#fzov,.fzc) .fzv-pad button.jk2{--bc:${COLOR[2]}}
:is(#fzov,.fzc) .fzv-pad button.jk svg{width:60px;height:60px}
:is(#fzov,.fzc) .fzv-pad button.jk b{font:900 17px/1 system-ui;letter-spacing:0;color:#fff;text-shadow:0 2px 0 #0007}
:is(#fzov,.fzc) .fzv-pad button.jk::after{display:none}
/* Nadie debe ver qué botón se hundió: todos miran la misma pantalla. */
#fzov .fzv-pad.jk-pad button.jk:is(.hit,.hold,.gp-hit,:active){animation:none!important;transform:none!important;filter:none!important}
#fzov .fzv-pad.jk-pad.ya button.jk{opacity:.42}
#fzov .fzv-pad.jk-pad[data-aviso]::after{bottom:calc(100% + 26px)}
#fzov .fzv-pad.jk-pad.fuera{visibility:hidden}
#fzov .jk-pad .gph-on.gph-b.gph-one{width:50px;height:50px;bottom:calc(100% - 22px)}
#fzov .jk-voz{position:absolute;left:50%;top:34%;transform:translate(-50%,-50%);font:900 clamp(44px,9vmin,92px)/1 system-ui;color:#fff6d8;text-shadow:0 5px 0 #7c2430,0 0 22px #0009;pointer-events:none;z-index:5;white-space:nowrap}
#fzov .jk-voz.va{animation:jkVoz .3s ease-out}
@keyframes jkVoz{0%{transform:translate(-50%,-50%) scale(1.7);opacity:0}100%{transform:translate(-50%,-50%) scale(1);opacity:1}}
@media (max-width:760px){#fzov .fzv-pad.jk-pad{gap:8px;padding:9px}:is(#fzov,.fzc) .fzv-pad button.jk{width:min(13.5vw,84px);height:82px;border-radius:18px}:is(#fzov,.fzc) .fzv-pad button.jk svg{width:40px;height:40px}:is(#fzov,.fzc) .fzv-pad button.jk b{font-size:11px}}
@media (max-height:500px){:is(#fzov,.fzc) .fzv-pad button.jk{width:74px;height:70px}:is(#fzov,.fzc) .fzv-pad button.jk svg{width:38px;height:38px}:is(#fzov,.fzc) .fzv-pad button.jk b{font-size:12px}#fzov .fzv-pad.jk-pad{padding:7px 12px;gap:10px}}
`; document.head.appendChild(s); }

// ---------- piezas 3D: piedra, hoja de papel y tijeras, de unos 0.5 de alto ----------
const piedra = () => { const TH = T(), g = new TH.Group(), geo = new TH.IcosahedronGeometry(.27, 1), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .1 * Math.sin(x * 17 + 1) * Math.cos(y * 13) + .07 * Math.sin(z * 19); p.setXYZ(i, x * k * 1.12, y * k * .92, z * k); }
  geo.computeVertexNormals(); g.add(mesh(geo, Mt(0x9aa3b5, { roughness: .85, flatShading: true }))); return g; };
const hojaTex = () => { const c = document.createElement('canvas'); c.width = 128; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#fffdf4'; g.fillRect(0, 0, 128, 160);
  g.strokeStyle = '#3f86d6'; g.lineWidth = 6; g.strokeRect(5, 5, 118, 150); g.fillStyle = '#9bbce4'; for (let y = 36; y < 116; y += 20) g.fillRect(22, y, 84, 5);
  g.fillStyle = '#d8342e'; g.beginPath(); g.arc(94, 130, 13, 0, 7); g.fill(); const t = new (T().CanvasTexture)(c); t.colorSpace = 'srgb'; return t; };
// La hoja son dos mitades: la tijera las separa.
const papel = () => { const TH = T(), g = new TH.Group(), map = hojaTex(), mat = new TH.MeshStandardMaterial({ map, side: TH.DoubleSide, roughness: .8, emissive: 0x333333 });
  g.userData.mitad = [-1, 1].map(s => { const geo = new TH.PlaneGeometry(.23, .57, 4, 1), p = geo.attributes.position, u = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + s * .115; p.setXYZ(i, x, p.getY(i), -.55 * x * x); u.setX(i, x / .46 + .5); }
    geo.computeVertexNormals(); const m = new TH.Mesh(geo, mat); m.castShadow = true; g.add(m); return m; }); return g; };
const tijera = () => { const TH = T(), g = new TH.Group(), acero = Mt(0xdfe7f2, { metalness: .55, roughness: .28 }), rojo = Mt(0xf04a4a, { roughness: .4 });
  g.userData.hoja = [-1, 1].map(s => { const h = new TH.Group(), filo = mesh(new TH.ConeGeometry(.06, .4, 4), acero); filo.scale.z = .3; filo.position.y = .17; h.add(filo);
    const caña = mesh(new TH.CylinderGeometry(.022, .022, .16, 8), rojo); caña.position.set(-s * .02, -.08, 0); h.add(caña);
    const aro = mesh(new TH.TorusGeometry(.075, .026, 8, 18), rojo); aro.position.set(-s * .045, -.2, 0); h.add(aro); h.position.z = s * .012; g.add(h); return h; });
  const eje = mesh(new TH.CylinderGeometry(.028, .028, .07, 10), Mt(0xffd45a, { metalness: .6, roughness: .3 })); eje.rotation.x = Math.PI / 2; g.add(eje); abre(g, .32); return g; };
const abre = (g, a) => g.userData.hoja.forEach((h, k) => { h.rotation.z = (k ? -1 : 1) * a; });
const PIEZA = [piedra, papel, tijera];

const rigOf = mon => { const B = {}; mon.traverse(o => { if (!o.isBone) return; const m = /^(?:mixamorig:?)?(Left|Right)(Arm|ForeArm|Hand)$/i.exec(o.name); if (m && !B[m[1] + m[2]]) B[m[1] + m[2]] = o; }); return B.LeftArm && B.LeftForeArm && B.LeftHand && B.RightArm && B.RightForeArm && B.RightHand ? B : null; };

DUEL.janken = { n: 'Piedra, papel o tijera', e: '拳', noDress: true, d: 'Cada jugador tiene una mesa con tres botones: piedra, papel y tijera. Elijan en secreto, cada uno con su control, y descubran a la vez. La piedra rompe la tijera, la tijera corta el papel y el papel envuelve la piedra. Gana quien encienda primero sus 5 luces. Los empates no cuentan.',
  how: () => 'Piedra · Papel · Tijera',
  run: async S0 => { const C = X(), F = Z(), TH = T(), st = S0.st, FV = V(), { vsPads, winFx, colOf, end } = FV;
    const TGT = document.querySelector('#fzov .fz-practice') ? 2 : 5;
    const sc = st.newScene('#8fd0ff', '#e2f4ff', '#fffaf0'); st.setScene(sc); F.floor(sc, 0xd9c08a, 80); FV.backdrop(sc, -8);
    const upd = [], U = f => { upd.push(f); st.upd.push(f); }, fuera = () => st.dead || st.s !== sc;
    const espera = ms => F.runLoop(st, t => fuera() || t * 1000 >= ms);
    const mov = (ms, f) => F.runLoop(st, t => { const k = cl(t * 1000 / ms); if (!fuera()) f(k); return k >= 1 || fuera(); });
    // ---- tapete del patio y paisaje ----
    const tapete = mesh(new TH.CylinderGeometry(4.5, 4.6, .08, 48), Mt(0xb8323c, { roughness: .95 })); tapete.position.set(0, .04, -.1); sc.add(tapete);
    const orilla = mesh(new TH.TorusGeometry(4.4, .06, 8, 64), Mt(0xffd27a, { metalness: .5, roughness: .4 })); orilla.rotation.x = Math.PI / 2; orilla.position.set(0, .09, -.1); sc.add(orilla);
    { const W = G.FZ_LUJO && G.FZ_LUJO.on ? G.FZ_LUJO : null, lx = W ? W.world(st, sc, 'haru', { c: new TH.Vector3(0, 0, -2), fujiTh: -.3 }) : null;
      if (lx) { W.forest(lx, 'sakura', [[-7.5, -6, 1.3], [7.6, -7, 1.35], [-10.5, -1, 1.2], [10.5, -1.5, 1.25], [-12, -11, 1.4], [12.5, -12, 1.4]]); W.forest(lx, 'cedar', W.scatter(lx, 22, -1.2, 1.2, 28, 60, 1.3, 2));
        W.string(lx, new TH.Vector3(-7, 4.9, -5), new TH.Vector3(7, 4.9, -5), 12, { sag: .8, cols: [0xd42a1e, 0xffffff] }); } }
    const MX = 1.95, MZ = .7, MY = .56, laca = Mt(0x3a2018, { roughness: .45 }), oro = Mt(0xffc84a, { metalness: .65, roughness: .3 }), negro = Mt(0x1c2030, { roughness: .5 });
    const P = [];
    for (let i = 0; i < 2; i++) { const x0 = i ? MX : -MX, col = parseInt(colOf(S0, i).slice(1), 16), p = { x0, pts: 0, cpu: FV.cpu(S0, i), sel: -1, brazo: 0, baja: 0, b: [], luz: [] }; P.push(p);
      // mesa con faldón del color del jugador
      const mesa = new TH.Group(); mesa.position.set(x0, 0, MZ); sc.add(mesa);
      const tabla = mesh(new TH.BoxGeometry(2.5, .1, 1.0), laca); tabla.position.y = MY; mesa.add(tabla);
      const canto = mesh(new TH.BoxGeometry(2.54, .04, 1.04), oro); canto.position.y = MY - .05; mesa.add(canto);
      const falda = mesh(new TH.BoxGeometry(2.36, MY - .1, .86), Mt(col, { roughness: .8 })); falda.position.y = (MY - .1) / 2; mesa.add(falda);
      const banda = mesh(new TH.BoxGeometry(2.38, .1, .88), Mt(0xfff4dc, { roughness: .9 })); banda.position.y = .12; mesa.add(banda);
      // tres botones con su pieza encima
      for (let k = 0; k < 3; k++) { const bx = (k - 1) * .74, base = mesh(new TH.CylinderGeometry(.3, .33, .07, 28), negro); base.position.set(bx, MY + .08, .1); mesa.add(base);
        const tapa = mesh(new TH.CylinderGeometry(.24, .26, .1, 28), new TH.MeshStandardMaterial({ color: COLOR[k], emissive: COLOR[k], emissiveIntensity: .3, roughness: .35 })); tapa.position.set(bx, MY + .15, .1); mesa.add(tapa);
        const o = PIEZA[k](); sc.add(o); p.b.push({ tapa, y: MY + .15, o, casa: new TH.Vector3(x0 + bx, MY + .5, MZ + .1) }); }
      // semáforo: una caja con una luz redonda por victoria
      const sem = new TH.Group(), an = TGT * .4 + .22; sem.position.set(x0, 2.78, -.45); sem.rotation.x = .06; sc.add(sem);
      const caja = mesh(new TH.BoxGeometry(an, .54, .2), negro); sem.add(caja); const marco = mesh(new TH.BoxGeometry(an + .08, .62, .14), Mt(col, { roughness: .5 })); marco.position.z = -.05; sem.add(marco);
      [-1, 1].forEach(s => { const poste = mesh(new TH.CylinderGeometry(.045, .055, 2.66, 10), laca); poste.position.set(x0 + s * (an / 2 + .06), 1.33, -.52); sc.add(poste); });
      for (let k = 0; k < TGT; k++) { const lx = (k - (TGT - 1) / 2) * .4, visera = mesh(new TH.TorusGeometry(.165, .025, 8, 24), Mt(0x4a5168, { roughness: .4 })); visera.position.set(lx, 0, .11); sem.add(visera);
        const m = new TH.MeshStandardMaterial({ color: 0x39405a, emissive: 0x000000, roughness: .3 }), foco = new TH.Mesh(new TH.SphereGeometry(.15, 18, 12), m); foco.scale.z = .4; foco.position.set(lx, 0, .1); sem.add(foco);
        const halo = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0x5dff8a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: 0 })); halo.scale.set(.75, .75, 1); halo.position.set(lx, 0, .2); sem.add(halo); p.luz.push({ m, foco, halo }); }
      p.mon = await C.makeMon(S0.pl[i].c, 1.75); p.mon.position.set(x0, .1, -.42); p.mon.rotation.y = i ? -.1 : .1; sc.add(p.mon); p.rig = rigOf(p.mon);
      if (fuera()) return end(P); }
    const pinta = (p, k, c, op) => { const l = p.luz[k]; l.m.color.setHex(c || 0x39405a); l.m.emissive.setHex(c || 0); l.m.emissiveIntensity = c ? .85 : 0; if (c) l.halo.material.color.setHex(c); l.halo.material.opacity = c ? op : 0; };
    const VERDE = 0x35e36f, ROJO = 0xff4040, AMBAR = 0xffc02e;
    const luces = p => p.luz.forEach((l, k) => pinta(p, k, k < p.pts ? VERDE : 0, .55));

    // ---- brazos: puño arriba con el codo doblado y golpe hacia el botón, en un solo movimiento ----
    const vA = new TH.Vector3(), vB = new TH.Vector3(), dir = new TH.Vector3(), qA = new TH.Quaternion(), qB = new TH.Quaternion(), qI = new TH.Quaternion(), qP = new TH.Quaternion();
    const gira = (h, fin, x, y, z, e) => { h.getWorldPosition(vA); fin.getWorldPosition(vB); vB.sub(vA).normalize(); dir.set(x, y, z).normalize(); qA.setFromUnitVectors(vB, dir); qB.copy(qI).slerp(qA, e);
      h.getWorldQuaternion(qP); qP.premultiply(qB); h.parent.getWorldQuaternion(qA).invert(); h.quaternion.copy(qA.multiply(qP)); h.updateMatrixWorld(true); };
    const posa = p => { const R = p.rig, e = p.brazo; if (!R || e < .002) return; const b = p.baja;
      ['Left', 'Right'].forEach(n => { const A = R[n + 'Arm'], B = R[n + 'ForeArm'], H = R[n + 'Hand']; A.getWorldPosition(vA); const s = Math.sign(vA.x - p.x0) || 1;
        gira(A, B, s * (.85 - .35 * b), .3 - 1.05 * b, .3 + .4 * b, e); gira(B, H, s * (.2 - .35 * b), .95 - 1.4 * b, .3 + .5 * b, e); }); };
    P.forEach(p => { if (!p.rig) return; p.antes = p.mon.userData.post; p.mon.userData.post = dt => { p.antes?.(dt); posa(p); }; });

    // ---- piezas en reposo sobre su botón ----
    let reloj = 0, libres = true, aspecto = 0;
    const casa = (b, k, i) => { b.o.position.copy(b.casa); b.o.position.y += .035 * Math.sin(reloj * 2.2 + k * 1.7 + i); b.o.rotation.set(0, .28 * Math.sin(reloj * 1.1 + k), 0); b.o.scale.setScalar(.92 - .34 * P[i].brazo); };
    const compone = o => { if (o.userData.hoja) abre(o, .32); if (o.userData.mitad) o.userData.mitad.forEach(m => { m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); }); };
    const v3 = new TH.Vector3();
    const encuadra = () => { G.FZ_FIT(st, new TH.Vector3(0, 1.2, 0), 7.2, 1.55, 3.45, 1.2); st.camP.copy(st.camT); };
    const sitia = () => { if (aspecto === st.cam.aspect) return; aspecto = st.cam.aspect; encuadra(); };
    encuadra(); U((t, dt) => { reloj += dt; sitia(); if (libres) P.forEach((p, i) => p.b.forEach((b, k) => casa(b, k, i))); });

    // ---- botones de cada jugador debajo de su mesa ----
    let abierta = false;
    const elige = (i, k) => { const p = P[i]; if (!abierta || p.sel >= 0 || window.kPause?.paused) return; p.sel = k; C.tone(660, 0, .07, 'triangle', .06); C.tone(990, .06, .09, 'triangle', .05); aviso(i, '¡Listo!', 'bien'); padDe[i]?.classList.add('ya'); };
    const off = vsPads(S0, NOMBRE.map((n, k) => ({ t: ICONO[k] + '<b>' + n + '</b>', cls: 'jk jk' + k })), elige);
    const cajas = [...document.querySelectorAll('#fzov .fz-pads .fzv-pad')].slice(-P.filter(p => !p.cpu).length || 9e9), padDe = [];
    if (P.some(p => !p.cpu)) P.forEach((p, i) => { if (!p.cpu) padDe[i] = cajas.shift(); });
    padDe.forEach((el, i) => { if (!el) return; el.classList.add('jk-pad'); el.style.left = i ? '73%' : '27%'; });
    const aviso = G.FZ_AVISO_DUELO(S0);
    const voz = document.createElement('div'); voz.className = 'jk-voz'; voz.setAttribute('aria-live', 'polite'); ov()?.appendChild(voz);
    const di = (s, f) => { voz.textContent = s; voz.classList.remove('va'); void voz.offsetWidth; if (s) voz.classList.add('va'); if (f) C.tone(f, 0, .13, 'triangle', .1, f * .8); };
    P.forEach(p => { p.mon.userData.tagY = 2.05; }); const tags = F.tags(st, P.map(p => p.mon), 'sm');

    // ---- choque: la pieza ganadora actúa sobre la otra ----
    const choque = async (w, kw, kl) => { const a = P[w].b[kw].o, b = P[1 - w].b[kl].o, s = w ? 1 : -1, ax = a.position.x, ay = a.position.y, bx = b.position.x, by = b.position.y;
      if (kw === 0) { // la piedra cae sobre la tijera
        await mov(260, k => { a.position.set(ax + (bx - ax) * sm(k), ay + .75 * Math.sin(k * Math.PI * .5), .9 + .15 * k); a.rotation.z = -s * k * 2; });
        await mov(130, k => { a.position.y = ay + .75 - .7 * k * k; });
        C.tone(120, 0, .22, 'sine', .2, 60); st.burst(b.position.clone(), ['#ffffff', '#ffd45a', '#aeb6c6'], 16, { spd: 3 });
        await mov(380, k => { const e = 1 - (1 - k) * (1 - k); abre(b, .32 + 1.15 * e); b.position.y = by - .55 * e; b.rotation.x = -.5 * e; a.position.y = ay + .05 + .22 * Math.sin(k * Math.PI) * (1 - k); });
      } else if (kw === 2) { // la tijera corta el papel
        await mov(230, k => { a.position.set(ax + (bx - ax) * sm(k), ay - .34 * k, .95); a.rotation.z = 0; });
        for (let n = 0; n < 2; n++) { C.tone(1500 + 250 * n, 0, .05, 'square', .035); await mov(120, k => { abre(a, .32 - .3 * Math.sin(k * Math.PI)); a.position.y += .012; }); }
        st.burst(b.position.clone(), ['#ffffff', '#9bbce4', '#ffd45a'], 14, { spd: 2.4 });
        await mov(430, k => { b.userData.mitad.forEach((m, n) => { const q = n ? 1 : -1; m.position.set(q * .34 * k, -.42 * k * k, .1 * k); m.rotation.set(.7 * k, 0, -q * .95 * k); }); });
      } else { // el papel envuelve la piedra
        await mov(260, k => { a.position.set(ax + (bx - ax) * sm(k), ay + .3 * Math.sin(k * Math.PI), .9 + .5 * k); a.scale.setScalar(1.5 + .25 * k); });
        C.tone(420, 0, .2, 'sine', .08, 240); C.tone(620, .1, .2, 'sine', .06, 330);
        await mov(360, k => { a.userData.mitad.forEach((m, n) => { m.rotation.y = (n ? 1 : -1) * .75 * sm(k); }); b.scale.setScalar(1.5 * (1 - .5 * sm(k))); a.position.z = 1.4 - .12 * k; });
        st.burst(a.position.clone(), ['#9bd0ff', '#ffffff', '#ffd45a'], 14, { spd: 2.4 });
      } };

    let ronda = 0, vacias = 0; const w5 = () => P.findIndex(p => p.pts >= TGT);
    try {
      P.forEach(luces); P.forEach((p, i) => aviso(i, 'Prepárate')); await C.countdown();
      while (!fuera() && w5() < 0) {
        ronda++; P.forEach((p, i) => { p.sel = -1; padDe[i]?.classList.remove('ya', 'fuera'); aviso(i, '¡Elige!', 'ya'); }); abierta = true; di('');
        // La compu decide al azar, con un tiempo humano. No conoce la elección del rival.
        const piensa = P.map(p => .45 + Math.random() * .75), tope = vacias > 2 ? 2 : 7;
        await F.runLoop(st, t => { if (fuera()) return true; P.forEach((p, i) => { if (p.cpu && p.sel < 0 && t > piensa[i]) p.sel = Math.floor(Math.random() * 3); }); return P.every(p => p.sel >= 0) || t > tope; });
        if (fuera()) break; abierta = false; const humanos = P.filter(p => !p.cpu), nadie = humanos.length && humanos.every(p => p.sel < 0); vacias = nadie ? vacias + 1 : 0;
        P.forEach((p, i) => { if (p.sel < 0) { p.sel = Math.floor(Math.random() * 3); aviso(i, 'Al azar', 'alto'); } });
        // Jan, ken, pon: los dos levantan los puños y golpean la mesa a la vez.
        const ritmo = ronda > 4 ? 270 : 330;
        for (let n = 0; n < 2; n++) { di(n ? 'Ken…' : 'Jan…', n ? 440 : 392); await mov(ritmo, k => P.forEach(p => { if (!n) p.brazo = sm(cl(k * 2)); p.baja = .55 * Math.sin(k * Math.PI); p.mon.position.y = .1 + .13 * Math.abs(Math.sin(k * Math.PI)); })); }
        padDe.forEach(el => el?.classList.add('fuera'));
        di('¡Pon!', 660); await mov(110, k => P.forEach(p => { p.baja = k * k; p.b[p.sel].tapa.position.y = p.b[p.sel].y - .07 * k; }));
        if (fuera()) break; C.tone(170, 0, .14, 'sine', .16, 90); C.tone(880, .02, .16, 'triangle', .08);
        libres = false; const sale = P.map(p => p.b[p.sel].o.position.clone());
        await mov(330, k => { const e = 1 - Math.pow(1 - k, 3), r = 1 + .16 * Math.sin(k * Math.PI);
          P.forEach((p, i) => { const b = p.b[p.sel], s = i ? 1 : -1; b.o.position.set(sale[i].x + (s * .68 - sale[i].x) * e, sale[i].y + (1.62 - sale[i].y) * e, sale[i].z + (.9 - sale[i].z) * e); b.o.rotation.set(0, (1 - e) * 5 * s, 0); b.o.scale.setScalar((.92 + .58 * e) * r); p.brazo = 1 - k; p.b.forEach((q, n) => { if (n !== p.sel) { q.o.scale.setScalar(.92 * (1 - .98 * e)); q.o.visible = k < 1; } }); }); });
        P.forEach((p, i) => { aviso(i, NOMBRE[p.sel]); tags.set(i, NOMBRE[p.sel]); }); tags.place(); di('');
        await espera(340); if (fuera()) break;
        const r = gana(P[0].sel, P[1].sel);
        if (!r) { di('¡Empate!', 330); C.tone(330, .1, .16, 'triangle', .07);
          const q = P.map(p => p.b[p.sel].o.position.x); P.forEach(p => { if (p.pts < TGT) pinta(p, p.pts, AMBAR, .5); st.grada?.dar(P.indexOf(p), 'susto'); });
          await mov(520, k => P.forEach((p, i) => { p.b[p.sel].o.position.x = q[i] - (i ? 1 : -1) * .3 * Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k); }));
          await espera(260);
        } else { const w = r > 0 ? 0 : 1, g = P[w], o = P[1 - w]; await choque(w, g.sel, o.sel); if (fuera()) break;
          pinta(o, Math.min(o.pts, TGT - 1), ROJO, .5); g.pts++; G.FZ_OIDO?.marcador?.(P, 'pts'); C.sfx.coin(g.pts); pinta(g, g.pts - 1, VERDE, .9);
          const l = g.luz[g.pts - 1]; tags.set(w, '+1'); tags.set(1 - w, ''); act(g.mon, 'jump', .9); st.grada?.dar(w, 'alegria'); st.grada?.dar(1 - w, 'pena'); st.burst(g.mon.position.clone().setY(2.7), ['#7dffa6', '#ffffff', colOf(S0, w)], 16, { spd: 3 });
          await mov(560, k => { const e = 1 + .5 * Math.sin(k * Math.PI) * (1 - k); l.foco.scale.set(e, e, .4); l.halo.scale.setScalar(.75 + .9 * Math.sin(k * Math.PI)); });
          if (g.pts === TGT - 1 && o.pts < TGT - 1 && ronda > 1) { di('¡Punto de partida!', 523); await espera(620); } }
        P.forEach((p, i) => tags.set(i, '')); di(''); if (fuera()) break;
        // Recoger: cada pieza vuelve a su botón.
        const de = P.map(p => { const o = p.b[p.sel].o; return [o.position.clone(), o.scale.x]; });
        if (w5() < 0) await mov(260, k => { const e = sm(k); P.forEach((p, i) => { const b = p.b[p.sel]; b.o.position.lerpVectors(de[i][0], b.casa, e); b.o.scale.setScalar(de[i][1] + (.92 - de[i][1]) * e); b.tapa.position.y = b.y - .07 * (1 - k); if (k > .5) compone(b.o); p.b.forEach((q, n) => { if (n !== p.sel) { q.o.visible = true; q.o.scale.setScalar(.92 * (.02 + .98 * e)); } }); }); });
        if (w5() < 0) { P.forEach(p => { p.baja = 0; compone(p.b[p.sel].o); }); libres = true; P.forEach(luces); }
      }
    } finally { abierta = false; off(); voz.remove(); upd.forEach(f => { const k = st.upd.indexOf(f); if (k >= 0) st.upd.splice(k, 1); }); P.forEach(p => { if (p.rig) p.mon.userData.post = p.antes; }); }
    const w = P[0].pts === P[1].pts ? -1 : P[0].pts > P[1].pts ? 0 : 1; await winFx(st, P, w, tags, 'janken'); tags.rm(); return w < 0 ? end(P) : [w, 1 - w]; } };
})();
