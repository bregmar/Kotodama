// Kotodama: minijuegos de PREMIO de la Fiesta Kotodama (casilla 🏆, un jugador). Diseños propios con costumbres de templos japoneses.
// Cada juego devuelve 0..1: ≥0.7 premio mayor, ≥0.35 premio menor (ver prizeSpace en fiesta.js). Gana la destreza, pero son fáciles de 8 a 43 años.
(function () {
const G = K.games = K.games || {}, SOLO = G.FZ_SOLO = G.FZ_SOLO || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const bot = (S0) => S0.pl[0].kind !== 'human';
const ov = () => document.getElementById('fzov');

// estilos propios (botones grandes en pantalla, para dedos de 8 años)
if (!document.getElementById('fzpr-css')) { const s = document.createElement('style'); s.id = 'fzpr-css'; s.textContent = `
.fzp-box{position:absolute;left:0;right:0;bottom:calc(14px + env(safe-area-inset-bottom));display:flex;justify-content:center;gap:10px;flex-wrap:wrap;padding:0 10px;z-index:6;pointer-events:none}
.fzp-box button{pointer-events:auto;min-width:74px;height:74px;border-radius:20px;border:4px solid #fff;background:linear-gradient(#fff8ec,#ffe2b8);font:800 30px/1 'Baloo 2',system-ui;color:#5a2a12;box-shadow:0 6px 0 #c98a4a,0 10px 18px #0004;touch-action:manipulation}
.fzp-box button:active,.fzp-box button.hit{transform:translateY(4px);box-shadow:0 2px 0 #c98a4a}
.fzp-box button small{display:block;font-size:13px;font-weight:700;margin-top:2px}
.fzp-box.grid{display:grid;grid-template-columns:repeat(3,84px);justify-content:center}
.fzp-box button.ok{background:linear-gradient(#d9ffe0,#8ee39f)}.fzp-box button.bad{background:linear-gradient(#ffe0e0,#ff9a9a)}
.fzp-big{position:absolute;left:50%;top:15%;transform:translateX(-50%);z-index:6;background:#fffdf7ee;border:4px solid #c8202a;border-radius:22px;padding:8px 22px;text-align:center;font:800 22px/1.15 'Baloo 2',system-ui;color:#5a2a12;box-shadow:0 8px 20px #0003;pointer-events:none}
.fzp-big b{display:block;font-size:54px;color:#c8202a}.fzp-big small{display:block;font-size:15px;color:#8a5a3a}
.fzp-fuse{height:8px;border-radius:4px;background:#f1e3cf;margin-top:6px;overflow:hidden;width:150px}.fzp-fuse i{display:block;height:100%;background:linear-gradient(90deg,#ff7a3a,#ffd45a)}
.fzp-box.grid button{min-width:0;width:64px;height:60px;font-size:26px}.fzp-box.grid{grid-template-columns:repeat(3,68px);gap:8px}
.fzp-big{top:10px}
.fzp-steps{position:absolute;left:50%;top:12px;transform:translateX(-50%);z-index:6;display:flex;gap:6px;pointer-events:none}
.fzp-steps i{font-style:normal;background:#fff;border:3px solid #ccc;border-radius:14px;padding:3px 9px;font:800 15px 'Baloo 2',system-ui;color:#777}
.fzp-steps i.on{border-color:#3d8bff;color:#1d4fa8;transform:scale(1.12)}.fzp-steps i.done{border-color:#3cc47c;color:#1f7a45;background:#e6ffef}
.fzp-meter{position:absolute;left:50%;bottom:calc(110px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(78vw,420px);height:26px;border-radius:14px;background:#fff;border:4px solid #fff;box-shadow:0 4px 12px #0003;z-index:6;overflow:hidden;pointer-events:none}
.fzp-meter i{position:absolute;top:0;bottom:0;background:#8ee39f}.fzp-meter b{position:absolute;top:-4px;bottom:-4px;width:8px;margin-left:-4px;border-radius:4px;background:#c8202a}
.fzp-meter em{position:absolute;inset:0;background:linear-gradient(90deg,#ffd0d0,#ffe9c9 30%,#ffe9c9 70%,#ffd0d0)}
`; document.head.appendChild(s); }

// fondo de santuario: torii, farolitos de piedra, cerezos y pinos
const shrineBack = (sc, z0 = -7, opt = {}) => { const TH = T(), PT = G.FZ_PARTS;
  for (let k = 0; k < 7; k++) { const h = mesh(new TH.ConeGeometry(rnd(6, 10), rnd(5, 9), 8), Mt([0x4caf50, 0x66bb6a, 0x2e7d32][k % 3], { flatShading: true })); h.position.set(-24 + k * 8, 2, z0 - 18 - rnd(0, 6)); sc.add(h); }
  if (opt.hall !== false) { const hl = PT.hall(6, 3.4); hl.position.set(0, 0, z0 - 4); sc.add(hl); }
  for (let k = 0; k < 6; k++) { const t = k % 3 === 2 ? PT.pine(1.4) : PT.tree(k % 2 === 0, rnd(1.2, 1.6)); t.position.set((k < 3 ? -1 : 1) * (5.5 + (k % 3) * 2.4), 0, z0 + rnd(-1.5, 1.5)); sc.add(t); }
  [-3.6, 3.6].forEach(x => { const l = PT.lanternStone(1.1); l.position.set(x, 0, z0 + 2.5); sc.add(l); });
  const path = mesh(new TH.PlaneGeometry(2.6, 30), Mt(0xcfc6b4, { roughness: 1 })); path.rotation.x = -Math.PI / 2; path.position.set(0, .01, z0 + 10); sc.add(path); };
const scene = async (S0, sky, ground, back) => { const C = X(), F = Z(), st = S0.st, sc = st.newScene(...sky); st.setScene(sc); F.floor(sc, ground, 90); if (back !== false) shrineBack(sc, -7, back || {}); const mon = await C.makeMon(S0.pl[0].c, 1.35); sc.add(mon); return { sc, mon, C, F, TH: T(), st }; };
// botones grandes en pantalla; devuelve {box, btns, off}
const buttons = (labels, onTap, cls = '') => { const box = document.createElement('div'); box.className = 'fzp-box ' + cls;
  const btns = labels.map((l, k) => { const b = document.createElement('button'); b.innerHTML = l; b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); onTap(k, b); }); box.appendChild(b); return b; });
  ov().appendChild(box); return { box, btns, off: () => box.remove() }; };
const div = (cls, html = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; ov().appendChild(d); return d; };
// texto en 3D (cartel)
const label = (txt, w = 2, h = .7, bg = '#fffdf7', fg = '#5a2a12') => { const C = X(), TH = T(); const tex = C.canvasTex(512, Math.round(512 * h / w), (g, W, H) => { g.fillStyle = bg; g.beginPath(); g.roundRect ? g.roundRect(6, 6, W - 12, H - 12, 40) : g.rect(6, 6, W - 12, H - 12); g.fill(); g.lineWidth = 10; g.strokeStyle = '#c8202a'; g.stroke(); g.fillStyle = fg; g.font = `800 ${Math.round(H * .5)}px 'Baloo 2', system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, H / 2 + 4); });
  const s = new TH.Sprite(new TH.SpriteMaterial({ map: tex, transparent: true })); s.scale.set(w, h, 1); return s; };
// resultado final con estrellas
const finish = async (C, mon, score, msg) => { const s = Math.max(0, Math.min(1, score)), n = s >= .7 ? 3 : s >= .35 ? 2 : s > .05 ? 1 : 0; act(mon, n >= 2 ? 'cheer' : 'wave', 2);
  if (n >= 2) C.sfx.fan(); else C.sfx.event(); await C.banner(`<b class="big">${'⭐'.repeat(n) || '💫'}</b><small>${msg}</small>`, 1900, 'gold'); return s; };

// ================= 1) ¡Suzu-Suzu! — el cascabel del santuario sintoísta =================
// La cuerda se balancea sola. Toca cuando la cuerda esté en lo más alto (zona verde) para darle impulso; con 3 impulsos buenos suena la campana.
SOLO.suzu = { n: '¡Suzu-Suzu!', e: '🔔', d: 'En los santuarios sintoístas, antes de rezar se sacude la cuerda del <b>suzu</b>, un cascabel dorado gigante. La cuerda se balancea sola: toca cuando la aguja esté en lo <b>verde</b> para darle impulso. Con 3 impulsos buenos, ¡el suzu suena! Tienes 20 segundos para sonarlo muchas veces.', how: () => '👆 Toca en lo verde',
  run: async (S0) => { const { sc, mon, C, F, TH, st } = await scene(S0, ['#ffd9a8', '#ffeed6', '#fff8ec'], 0xcfc6b4, { hall: false });
    const PT = G.FZ_PARTS, hl = PT.hall(6, 3); hl.position.set(0, 0, -5.2); sc.add(hl);
    const beam = mesh(new TH.BoxGeometry(3.4, .3, .3), Mt(0x8a2b1f)); beam.position.set(0, 4, -.6); sc.add(beam); [-1.6, 1.6].forEach(x => { const po = mesh(new TH.CylinderGeometry(.13, .15, 4.1, 10), Mt(0xc8202a)); po.position.set(x, 2.05, -.6); sc.add(po); });
    const piv = new TH.Group(); piv.position.set(0, 3.8, -.6); sc.add(piv);
    const bellG = mesh(new TH.SphereGeometry(.42, 24, 18), Mt(0xe8b830, { metalness: .8, roughness: .25 })); bellG.position.y = -.35; piv.add(bellG); const slit = mesh(new TH.BoxGeometry(.5, .05, .1), Mt(0x3a2a10)); slit.position.set(0, -.5, .36); piv.add(slit);
    const rope = new TH.Group(); rope.position.y = -.7; piv.add(rope); const RL = 2.1;
    for (let k = 0; k < 12; k++) { const seg = mesh(new TH.CylinderGeometry(.07, .07, RL / 12 + .01, 8), Mt(k % 2 ? 0xffffff : 0xe0262e)); seg.position.y = -(k + .5) * RL / 12; seg.rotation.y = k * .5; rope.add(seg); }
    const tassel = mesh(new TH.ConeGeometry(.16, .4, 10), Mt(0xe0262e)); tassel.position.y = -RL - .15; tassel.rotation.x = Math.PI; rope.add(tassel);
    const box = mesh(new TH.BoxGeometry(2.2, .9, .9), Mt(0x6b4423)); box.position.set(0, .45, -1.2); sc.add(box); const gr = mesh(new TH.BoxGeometry(2.2, .05, .9), Mt(0x3a2410)); gr.position.set(0, .92, -1.2); sc.add(gr);
    mon.position.set(0, 0, 1.0); mon.rotation.y = Math.PI;
    st.look(new TH.Vector3(0, 2.5, -.5), 7.4, 1.0); st.camP.copy(st.camT);
    const mt = div('fzp-meter', '<em></em><i></i><b></b>'), zone = mt.querySelector('i'), nd = mt.querySelector('b');
    let ph = 0, amp = .12, good = 0, rings = 0, cool = 0, ring = 0; const tg = F.tags(st, [mon], 'sm'); const upd = () => { tg.set(0, `🔔 ${rings} · ${'🟢'.repeat(good)}${'⚪'.repeat(3 - good)}`); tg.place(); }; upd();
    const W = () => .2 - Math.min(.06, rings * .012); // zona verde (se achica un poquito)
    const pos = () => (Math.sin(ph) + 1) / 2; // 0..1 izquierda-derecha
    const inZone = () => { const p = pos(); return p > 1 - W() || p < W(); };
    const tap = () => { if (cool > 0) return; cool = .28; if (inZone()) { good++; amp = Math.min(.5, amp + .12); C.tone(440 + good * 110, 0, .1, 'sine', .07); st.burst(tassel.getWorldPosition(new TH.Vector3()), ['#fff', '#8ee39f'], 8, { spd: 2, size: .3 }); act(mon, 'jump', .6);
        if (good >= 3) { good = 0; rings++; ring = 1; C.sfx.fan(); [0, .05, .1].forEach((d, k) => C.tone([523, 784, 1047][k], d, 1.4, 'sine', .08)); st.burst(bellG.getWorldPosition(new TH.Vector3()), ['#ffd45a', '#fff'], 26, { spd: 4 }); act(mon, 'cheer', 1.2); } }
      else { good = Math.max(0, good - 1); amp = Math.max(.12, amp - .1); C.tone(180, 0, .12, 'sine', .07); } upd(); };
    const off = X().pads(S0.pl, 'tap', tap); const ck = F.clock(20); await C.countdown();
    await F.runLoop(st, (t, dt) => { ck.set(t); cool -= dt; ph += dt * 2.6; piv.rotation.z = Math.sin(ph) * amp; ring = Math.max(0, ring - dt * 1.2); bellG.rotation.z = Math.sin(t * 40) * .15 * ring; bellG.scale.setScalar(1 + ring * .12); amp = Math.max(.12, amp - dt * .03);
      const w = W(); zone.style.left = '0'; zone.style.width = '100%'; zone.style.background = `linear-gradient(90deg,#8ee39f ${w * 100}%,transparent ${w * 100}%,transparent ${(1 - w) * 100}%,#8ee39f ${(1 - w) * 100}%)`; nd.style.left = (pos() * 100) + '%';
      mon.rotation.z = Math.sin(ph) * amp * .25; if (bot(S0) && inZone() && Math.random() < dt * 2.2) tap(); if (bot(S0) && !inZone() && Math.random() < dt * .4) tap(); return t > 20; });
    ck.rm(); off(); mt.remove(); tg.rm(); return finish(C, mon, rings / 5.5, `¡El suzu sonó ${rings} ${rings === 1 ? 'vez' : 'veces'}!`); } };

// ================= 2) Cucharón Travieso (temizu) — purificarse en la fuente =================
// El cucharón se mueve solo. Primero se llena (tocar cuando baja al agua), luego se vierte en orden: mano izquierda, mano derecha, boca.
const TZ = [['🫲', 'Mano izquierda'], ['🫱', 'Mano derecha'], ['👄', 'Boca']];
SOLO.temizu = { n: 'Cucharón Travieso', e: '🥄', d: 'Antes de rezar, en Japón se lavan en la fuente <b>temizu</b>, siempre en orden: <b>1) mano izquierda, 2) mano derecha, 3) boca</b>. El cucharón se mueve solo: toca cuando esté sobre el agua para llenarlo y luego cuando pase sobre lo que sigue. ¡Haz el ritual 3 veces!', how: () => '👆 Toca en el lugar correcto',
  run: async (S0) => { const { sc, mon, C, F, TH, st } = await scene(S0, ['#bfe3ff', '#e2f3ff', '#fff8ec'], 0xcfc6b4);
    const roofG = G.FZ_PARTS.roof ? G.FZ_PARTS.roof(4.2, 2.4, 1, 0x2e3a3a) : null; if (roofG) { roofG.position.set(0, 3.2, -.4); sc.add(roofG); } [-1.8, 1.8].forEach(x => [-1.4, .6].forEach(z => { const p = mesh(new TH.CylinderGeometry(.09, .1, 3.2, 8), Mt(0xc8202a)); p.position.set(x, 1.6, z - .4); sc.add(p); }));
    const basin = mesh(new TH.BoxGeometry(3, .8, 1.3), Mt(0x9c978c, { roughness: .95 })); basin.position.set(0, .4, -.4); sc.add(basin);
    const water = mesh(new TH.PlaneGeometry(2.7, 1.05), Mt(0x6fc3ff, { roughness: .05, transparent: true, opacity: .85 })); water.rotation.x = -Math.PI / 2; water.position.set(0, .82, -.4); sc.add(water);
    const spout = mesh(new TH.CylinderGeometry(.07, .07, 1.6, 8), Mt(0x9bbf55)); spout.rotation.z = Math.PI / 2.4; spout.position.set(-1.6, 1.3, -.6); sc.add(spout);
    // estaciones: agua (centro abajo) + izquierda, derecha, boca (arriba, a la altura del pecho)
    const ST = [{ x: 0, y: .95, e: '💧' }, { x: -1.6, y: 1.7, e: TZ[0][0] }, { x: 1.6, y: 1.7, e: TZ[1][0] }, { x: 0, y: 2.25, e: TZ[2][0] }];
    const sp = ST.map((s, k) => { const o = C.emojiSprite(s.e, k ? .75 : .55); o.position.set(s.x, s.y + (k ? .55 : .3), .3); sc.add(o); return o; });
    const ladle = new TH.Group(); const cup = mesh(new TH.CylinderGeometry(.2, .17, .22, 14, 1, true), Mt(0xd9b77a, { side: 2 })); const bot0 = mesh(new TH.CircleGeometry(.17, 14), Mt(0xd9b77a)); bot0.rotation.x = -Math.PI / 2; bot0.position.y = -.1; cup.add(bot0);
    const handle = mesh(new TH.CylinderGeometry(.03, .03, 1.3, 6), Mt(0xc9a26b)); handle.rotation.z = Math.PI / 2; handle.position.x = .75; ladle.add(cup, handle); const wfill = mesh(new TH.CircleGeometry(.18, 14), Mt(0x6fc3ff)); wfill.rotation.x = -Math.PI / 2; wfill.position.y = .07; wfill.visible = false; cup.add(wfill); sc.add(ladle);
    mon.position.set(-2.4, 0, 1.0); mon.rotation.y = Math.PI * .85; st.look(new TH.Vector3(0, 1.3, -.2), 6.4, 2.6); st.camP.copy(st.camT);
    const steps = div('fzp-steps', ['💧 Llenar', ...TZ.map(t => t[0] + ' ' + t[1])].map(s => `<i>${s}</i>`).join('')), sI = [...steps.querySelectorAll('i')];
    let want = 0, path = 0, ok = 0, miss = 0, laps = 0, busy = false, done = false; const tg = F.tags(st, [mon], 'sm');
    const show = () => { sI.forEach((e, k) => { e.className = k === want ? 'on' : k < want ? 'done' : ''; }); sp.forEach((o, k) => o.scale.setScalar((k ? .75 : .55) * (k === want ? 1.35 : 1))); tg.set(0, `✨ ${ok} · 🔁 ${laps}/3`); tg.place(); }; show();
    // camino del cucharón: recorre las 4 estaciones en un ciclo suave
    const SEQ = [0, 1, 0, 2, 0, 3], ORD = [0, 1, 0, 3, 0, 2]; /* el cucharón pasa por la boca ANTES que la mano derecha: hay que esperar */ const at = (u) => { const n = ORD.length, f = ((u % n) + n) % n, a = ST[ORD[Math.floor(f)]], b = ST[ORD[(Math.floor(f) + 1) % n]], k = f - Math.floor(f), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; return [a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e + Math.sin(k * Math.PI) * .25, Math.abs(k - .5) > .32 ? ORD[k < .5 ? Math.floor(f) : (Math.floor(f) + 1) % n] : -1]; };
    const near = () => at(path)[2];
    const tap = async () => { if (busy || done) return; const s = near(); busy = true;
      if (s === want) { ok++; C.sfx.hit(); if (want === 0) { wfill.visible = true; C.tone(300, 0, .3, 'sine', .06, 600); } else { wfill.visible = false; const p = sp[want].position.clone(); st.burst(p, ['#9fd8ff', '#fff'], 14, { spd: 2.5, size: .3 }); C.tone(700, 0, .4, 'sine', .05, 300); await st.tween(250, k => { ladle.rotation.z = -k * 1.2; }); await st.tween(200, k => { ladle.rotation.z = -1.2 + k * 1.2; }); act(mon, 'wave', .8); }
        const seqPos = ok % 6; want = SEQ[seqPos]; if (seqPos === 0) { laps++; C.sfx.coin(3); act(mon, 'cheer', 1.2); await C.banner(`✨ ¡Ritual ${laps} completo!`, 800); } }
      else { miss++; C.tone(170, 0, .15, 'sine', .08); st.burst(ladle.position.clone(), ['#9fd8ff'], 8, { spd: 1.5, size: .25 }); tg.set(0, '💦 ¡Ese no!'); tg.place(); await sleep(350); }
      show(); busy = false; if (laps >= 3) done = true; };
    const off = X().pads(S0.pl, 'tap', tap); const ck = F.clock(45); await C.countdown(); let spd = .75;
    await F.runLoop(st, (t, dt) => { ck.set(t); if (!busy) path += dt * spd * (1 + laps * .15); const [x, y] = at(path); ladle.position.set(x + .1, y + .2, .3); water.material.opacity = .8 + Math.sin(t * 3) * .05; sp.forEach((o, k) => o.position.y = ST[k].y + (k ? .55 : .3) + Math.sin(t * 3 + k) * .05);
      if (bot(S0) && !busy && near() === want && Math.random() < dt * 4) tap(); if (bot(S0) && !busy && near() >= 0 && near() !== want && Math.random() < dt * .3) tap(); return done || t > 45; });
    ck.rm(); off(); steps.remove(); tg.rm(); const sc0 = Math.max(0, (ok - miss * .5) / 18); return finish(C, mon, sc0, laps >= 3 ? '¡Quedaste purificado, listo para rezar!' : `Hiciste ${laps} ritual${laps === 1 ? '' : 'es'} completo${laps === 1 ? '' : 's'}`); } };

// ================= 3) ¡Lluvia de Mochis! — mochimaki =================
// Costumbre real: en fiestas de templos e inauguraciones, desde una torre lanzan mochis a la gente. Caen donde marca el círculo: muévete para atraparlos.
SOLO.mochimaki = { n: '¡Lluvia de Mochis!', e: '🍡', d: 'En las fiestas de los templos japoneses lanzan <b>mochis</b> desde una torre de madera (se llama <b>mochimaki</b>). Caen donde aparece el círculo: muévete con ◀ ▶ para atraparlos. Las monedas doradas valen doble. ¡Esquiva las castañas con espinas! 25 segundos.', how: () => '◀ ▶ para moverte',
  run: async (S0) => { const { sc, mon, C, F, TH, st } = await scene(S0, ['#ffcf9a', '#ffe7c8', '#fff6ea'], 0xcfc6b4);
    const pot = new TH.Group(); pot.position.set(0, 0, -2.4); sc.add(pot); /* torre (yagura) */
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => { const c = mesh(new TH.CylinderGeometry(.1, .12, 2.4, 8), Mt(0x8a5a2b)); c.position.set(sx * .9, 1.2, sz * .7); pot.add(c); }));
    const plat = mesh(new TH.BoxGeometry(2.3, .16, 1.9), Mt(0x9c6b3a)); plat.position.y = 2.4; pot.add(plat);
    for (let k = 0; k < 10; k++) { const st2 = mesh(new TH.BoxGeometry(.23, .55, .04), Mt(k % 2 ? 0xffffff : 0xe0262e)); st2.position.set(-1.035 + k * .23, 2.1, .97); pot.add(st2); }
    const rail = mesh(new TH.BoxGeometry(2.3, .08, .08), Mt(0x6b4423)); rail.position.set(0, 2.95, .9); pot.add(rail); const roofT = G.FZ_PARTS.roof ? G.FZ_PARTS.roof(2.6, 2.2, .9, 0xc8202a) : null; if (roofT) { roofT.position.y = 3.9; pot.add(roofT); [-1, 1].forEach(sx => [-1, 1].forEach(sz => { const c = mesh(new TH.CylinderGeometry(.06, .06, 1.4, 6), Mt(0x6b4423)); c.position.set(sx * .9, 3.15, sz * .7); pot.add(c); })); }
    const basket = mesh(new TH.CylinderGeometry(.35, .25, .35, 14), Mt(0xd9b77a)); basket.position.set(.5, 2.65, 0); pot.add(basket); for (let k = 0; k < 5; k++) { const m0 = mesh(new TH.SphereGeometry(.13, 10, 8), Mt(0xfaf6ee)); m0.scale.y = .6; m0.position.set(.5 + rnd(-.15, .15), 2.85, rnd(-.15, .15)); pot.add(m0); }
    [-1.4, 1.4].forEach(x => { const l = X().emojiSprite('🏮', .7); l.position.set(x, 3.3, .2); pot.add(l); });
    const LX = [-2.4, -1.2, 0, 1.2, 2.4]; let lane = 2, x = 0, pts = 0, stun = 0; mon.position.set(0, 0, 1.2); mon.rotation.y = Math.PI;
    st.look(new TH.Vector3(0, 1.5, -.5), 7.5, 2.6); st.camP.copy(st.camT);
    const puffs = [], amb = [];
    const mkPuff = (kind) => { const g = new TH.Group(); if (kind === 'gold') { const c = mesh(new TH.CylinderGeometry(.3, .3, .07, 20), Mt(0xffc21a, { metalness: .8, roughness: .25, emissive: 0x664400 })); c.rotation.x = Math.PI / 2; g.add(c); const h = mesh(new TH.BoxGeometry(.12, .12, .09), Mt(0x8a5a00)); g.add(h); }
      else if (kind === 'spark') { const b = mesh(new TH.IcosahedronGeometry(.26, 0), Mt(0x7a4a1a, { flatShading: true })); g.add(b); for (let k = 0; k < 10; k++) { const sp2 = mesh(new TH.ConeGeometry(.04, .22, 4), Mt(0x5a3a10)); const v = new TH.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(); sp2.position.copy(v.clone().multiplyScalar(.28)); sp2.quaternion.setFromUnitVectors(new TH.Vector3(0, 1, 0), v); g.add(sp2); } }
      else { const pink = Math.random() < .4, b = mesh(new TH.SphereGeometry(.3, 16, 12), Mt(pink ? 0xffc0d0 : 0xfaf6ee, { roughness: .9 })); b.scale.y = .62; g.add(b); } return g; };
    const shadow = () => { const r = new TH.Mesh(new TH.RingGeometry(.32, .45, 28), new TH.MeshBasicMaterial({ color: 0x3d8bff, transparent: true, opacity: .8 })); r.rotation.x = -Math.PI / 2; r.position.y = .03; sc.add(r); return r; };
    const spawn = (t) => { const kind = Math.random() < .18 ? 'gold' : t > 4 && Math.random() < .22 ? 'spark' : 'smoke', tl = ri(5), o = mkPuff(kind); o.position.set(.5, 2.9, -2.4); sc.add(o); const sh = shadow(); sh.position.set(LX[tl], .03, 1.2); if (kind === 'spark') sh.material.color.setHex(0xff4d4d); else if (kind === 'gold') sh.material.color.setHex(0xffc21a);
      puffs.push({ o, sh, kind, tl, t: 0, dur: rnd(1.9, 2.3) - Math.min(.5, t * .015) }); };
    const tg = F.tags(st, [mon], 'sm'); tg.set(0, '🍡 0'); tg.place();
    const move = (s) => { if (stun > 0) return; lane = Math.max(0, Math.min(4, lane + (s ? 1 : -1))); C.tone(600 + s * 120, 0, .04, 'sine', .04); };
    const off = Z().pads2(S0.pl, (i, s) => move(s)); const ck = F.clock(25); await C.countdown(); let nx = 0;
    await F.runLoop(st, (t, dt) => { ck.set(t); stun -= dt; nx -= dt; if (nx <= 0) { spawn(t); nx = rnd(.85, 1.25) - Math.min(.35, t * .012); }
      x += (LX[lane] - x) * Math.min(1, dt * 12); mon.position.x = x; mon.rotation.z = stun > 0 ? Math.sin(t * 30) * .15 : (LX[lane] - x) * -.12;
      for (const p of puffs) { if (p.done) continue; p.t += dt; const k = Math.min(1, p.t / p.dur); p.o.position.set(.5 + (LX[p.tl] - .5) * k, 2.9 + Math.sin(k * Math.PI) * 2.2 - k * 1.6, -2.4 + 3.6 * k); p.o.rotation.y += dt * 3; p.o.rotation.x += dt * 2; p.sh.scale.setScalar(1.4 - k * .6); p.sh.material.opacity = .4 + k * .5;
        if (k >= 1) { p.done = true; sc.remove(p.sh); const hit = Math.abs(x - LX[p.tl]) < .6;
          if (hit && p.kind === 'spark') { stun = .9; pts = Math.max(0, pts - 1); C.tone(140, 0, .25, 'sine', .1); act(mon, 'fall', 1); st.burst(p.o.position.clone(), ['#a0703a', '#fff'], 14, { spd: 3 }); }
          else if (hit) { const g = p.kind === 'gold' ? 2 : 1; pts += g; C.sfx.coin(g); st.burst(p.o.position.clone(), p.kind === 'gold' ? ['#ffd45a', '#fff'] : ['#fff', '#ffc0d0'], 16, { spd: 2.5 }); if (p.kind === 'gold') act(mon, 'cheer', .8); }
          sc.remove(p.o); tg.set(0, '🍡 ' + pts); tg.place(); } }
      for (let k = puffs.length - 1; k >= 0; k--) if (puffs[k].done) puffs.splice(k, 1);
      tg.place(); if (bot(S0) && Math.random() < dt * 1.4) { const nxt = puffs.filter(p => !p.done && p.kind !== 'spark').sort((a, b) => (b.t / b.dur) - (a.t / a.dur))[0]; const bad = puffs.find(p => !p.done && p.kind === 'spark' && p.tl === lane && p.t / p.dur > .5); const want = bad ? (lane + (lane < 2 ? 1 : -1)) : nxt ? (Math.random() < .55 ? nxt.tl : lane + ri(3) - 1) : lane; if (want !== lane) move(want > lane ? 1 : 0); }
      return t > 25; });
    ck.rm(); off(); puffs.forEach(p => { sc.remove(p.o); sc.remove(p.sh); }); tg.rm(); return finish(C, mon, pts / 17, `¡Atrapaste ${pts} mochis de la suerte!`); } };

// ================= 4) Omikuji Relámpago — el número de la suerte =================
// Se agita la caja y sale un palito con un número en kanji. Busca el cajón con ese número antes de que se acabe el tiempo. ¡Y aprendes los números en japonés!
const KN = ['一', '二', '三', '四', '五', '六', '七', '八', '九'], KR = ['ichi', 'ni', 'san', 'yon', 'go', 'roku', 'nana', 'hachi', 'kyū'];
const FORT = [['大吉', 'Daikichi: ¡gran suerte!'], ['中吉', 'Chūkichi: buena suerte'], ['小吉', 'Shōkichi: un poquito de suerte'], ['末吉', 'Suekichi: la suerte llegará después']];
SOLO.omikuji = { n: 'Omikuji Relámpago', e: '🎋', d: 'En los templos se agita una caja hasta que sale un palito con un número. Ese número dice qué <b>cajón</b> abrir para leer tu fortuna. Mira el número en <b>kanji</b> y toca el cajón correcto antes de que se acabe la mecha. Son 8 palitos; abajo aparece una pista.', how: () => '👆 Toca el cajón correcto',
  run: async (S0) => { const { sc, mon, C, F, TH, st } = await scene(S0, ['#ffe0e6', '#fff0f2', '#fffaf4'], 0xcfc6b4);
    const cab = new TH.Group(); cab.position.set(0, 0, -1.6); sc.add(cab); const body = mesh(new TH.BoxGeometry(3.2, 3, .8), Mt(0x8a5a2b)); body.position.y = 1.5; cab.add(body);
    const drawers = []; for (let k = 0; k < 9; k++) { const r = Math.floor(k / 3), c = k % 3; const d = mesh(new TH.BoxGeometry(.9, .8, .2), Mt(0xc98a4a)); d.position.set((c - 1) * 1, 2.5 - r * .95, .45); cab.add(d); const lb = label(KN[k], .5, .5, '#fff8ec', '#c8202a'); lb.position.set((c - 1) * 1, 2.5 - r * .95, .58); cab.add(lb); drawers.push(d); }
    const boxG = new TH.Group(); boxG.position.set(2.5, 0, -.6); boxG.scale.setScalar(.75); sc.add(boxG); const hex = mesh(new TH.CylinderGeometry(.32, .32, 1.1, 6), Mt(0xc8202a)); hex.position.y = 1.3; boxG.add(hex); const stick = mesh(new TH.BoxGeometry(.06, .7, .06), Mt(0xf2e3b0)); stick.position.y = 1.3; boxG.add(stick);
    mon.position.set(-2.4, 0, -.2); mon.rotation.y = Math.PI * .8; st.look(new TH.Vector3(0, 1.2, -.6), 7.6, 1.6); st.camP.copy(st.camT);
    const big = div('fzp-big', ''); big.style.display = 'none'; let cur = -1, open = false, got = 0, wrong = 0, picked = null, rounds = 8, tLeft = 0;
    const order = []; for (let k = 0; k < 9; k++) order.push(k);
    const nums = buttons(KN.map((k, i) => `${k}<small>${i + 1}</small>`), (k, b) => { if (!open) return; picked = k; }, 'grid');
    const tg = F.tags(st, [mon], 'sm'); tg.set(0, `🎋 0/${rounds}`); tg.place(); await C.countdown();
    for (let r = 0; r < rounds; r++) { // agitar la caja
      nums.btns.forEach(b => b.className = ''); for (let k = 0; k < 6; k++) { await st.tween(70, e => boxG.rotation.z = (k % 2 ? -1 : 1) * .4 * e); C.tone(300 + ri(200), 0, .04, 'square', .02); } boxG.rotation.z = 0;
      cur = ri(9); await st.tween(250, e => stick.position.y = 1.3 + e * .75); C.sfx.hit();
      const hint = r < 3; // primeras 3 rondas muestran el número normal
      big.style.display = ''; big.innerHTML = `<b>${KN[cur]}</b>${KR[cur]}${hint ? `<small>(es el ${cur + 1})</small>` : ''}<div class="fzp-fuse"><i></i></div>`; const fuse = big.querySelector('.fzp-fuse i'); if (K.speak) try { K.speak(KR[cur], 'ja'); } catch (e) { }
      // los números pequeños de los botones se ocultan después de las primeras rondas
      nums.btns.forEach((b, i) => b.querySelector('small').style.visibility = r < 5 ? 'visible' : 'hidden');
      picked = null; open = true; const lim = r < 3 ? 6 : 5;
      if (bot(S0)) setTimeout(() => { if (open) picked = Math.random() < .62 ? cur : ri(9); }, rnd(1500, 5600));
      await F.runLoop(st, (t) => { tLeft = lim - t; fuse.style.width = Math.max(0, tLeft / lim * 100) + '%'; big.style.borderColor = tLeft < 1.5 ? '#ff3b3b' : '#c8202a'; return picked != null || t > lim; }); open = false;
      if (picked === cur) { got++; nums.btns[cur].className = 'ok'; C.sfx.coin(2); act(mon, 'jump', .7); const d = drawers[cur], z0 = d.position.z; st.burst(d.getWorldPosition(new TH.Vector3()), ['#ffd45a', '#fff'], 12, { spd: 2.5 }); await st.tween(200, e => d.position.z = z0 + e * .4); await st.tween(200, e => d.position.z = z0 + .4 - e * .4); }
      else { wrong++; if (picked != null) nums.btns[picked].className = 'bad'; nums.btns[cur].className = 'ok'; C.sfx.lose(); await sleep(600); }
      tg.set(0, `🎋 ${got}/${rounds}`); tg.place(); stick.position.y = 1.3; big.style.display = 'none'; await sleep(300); }
    nums.off(); big.remove(); tg.rm(); const s = got / rounds, f = FORT[s >= .85 ? 0 : s >= .6 ? 1 : s >= .35 ? 2 : 3];
    const paper = div('fzp-big', `<b>${f[0]}</b>${f[1]}`); await sleep(1600); paper.remove();
    return finish(C, mon, (got - .25 * Math.max(0, wrong - 2)) / 7, `¡Encontraste ${got} de ${rounds} cajones!`); } };

// ================= 5) Farolito Río Abajo — tōrō nagashi =================
// Guía tu farolito de papel por el río: pasa por los toriis flotantes y esquiva las rocas.
SOLO.toro = { n: 'Farolito Río Abajo', e: '🏮', d: 'En el festival de verano, la gente suelta <b>farolitos de papel</b> en el río. Guía el tuyo con ◀ ▶: pasa por debajo de los <b>toriis</b> flotantes y esquiva las rocas. ¡Cada torii vale un punto!', how: () => '◀ ▶ para guiar',
  run: async (S0) => { const { sc, mon, C, F, TH, st } = await scene(S0, ['#2a2a5a', '#5a4a8a', '#ffb38a'], 0x3f6b3a, false);
    sc.fog && (sc.fog.near = 25, sc.fog.far = 70); const river = mesh(new TH.PlaneGeometry(8, 300), Mt(0x3a7ad0, { roughness: .15, metalness: .1 })); river.rotation.x = -Math.PI / 2; river.position.set(0, .02, -140); sc.add(river);
    for (let z = 4; z > -290; z -= 5) [-1, 1].forEach(s => { const b = Math.random() < .5 ? G.FZ_PARTS.pine(rnd(.9, 1.3)) : G.FZ_PARTS.tree(true, rnd(1, 1.3)); b.position.set(s * rnd(5, 7), 0, z + rnd(-2, 2)); sc.add(b); if (Math.random() < .35) { const l = X().emojiSprite('🏮', .6); l.position.set(s * 4.4, 1.6, z); sc.add(l); } });
    const land = mesh(new TH.PlaneGeometry(40, 320), Mt(0x3f6b3a, { roughness: 1 })); land.rotation.x = -Math.PI / 2; land.position.set(0, 0, -140); sc.add(land);
    for (let k = 0; k < 18; k++) { const f = X().emojiSprite('🏮', .35); f.position.set(rnd(-3.5, 3.5), .3, -rnd(10, 280)); sc.add(f); }
    const lamp = new TH.Group(); const base = mesh(new TH.BoxGeometry(.7, .12, .7), Mt(0x8a5a2b)); base.position.y = .06; lamp.add(base); const pap = mesh(new TH.BoxGeometry(.55, .6, .55), Mt(0xfff1c9, { emissive: 0xffb347, emissiveIntensity: .9, transparent: true, opacity: .95 })); pap.position.y = .45; lamp.add(pap);
    const lt = new TH.PointLight(0xffb347, 2.2, 6); lt.position.y = .6; lamp.add(lt); const top = mesh(new TH.BoxGeometry(.6, .06, .6), Mt(0x8a5a2b)); top.position.y = .78; lamp.add(top); sc.add(lamp);
    mon.scale.multiplyScalar(.45); mon.position.set(0, .82, 0); mon.rotation.y = Math.PI; lamp.add(mon); // pasajero pequeñito encima
    const LX = [-2.4, -1.2, 0, 1.2, 2.4]; let lane = 2, x = 0, z = 0, pts = 0, bump = 0; const objs = [];
    for (let k = 0; k < 14; k++) { const zz = -14 - k * 17; const tl = ri(5); const g = G.FZ_PARTS.torii(.55); g.position.set(LX[tl], 0, zz); sc.add(g); objs.push({ o: g, tl, z: zz, kind: 'torii' });
      const rocks = [0, 1, 2, 3, 4].filter(l => l !== tl).sort(() => Math.random() - .5).slice(0, k < 3 ? 1 : 2); rocks.forEach(l => { const r = mesh(new TH.SphereGeometry(.5, 7, 5), Mt(0x6b6b70, { flatShading: true })); r.position.set(LX[l], .2, zz - 8.5); r.scale.y = .7; sc.add(r); objs.push({ o: r, tl: l, z: zz - 8.5, kind: 'rock' }); }); }
    const tg = F.tags(st, [lamp], 'sm'); tg.set(0, '⛩️ 0'); tg.place();
    const move = (s) => { lane = Math.max(0, Math.min(4, lane + (s ? 1 : -1))); C.tone(500 + s * 120, 0, .05, 'sine', .04); };
    const off = Z().pads2(S0.pl, (i, s) => move(s)); await C.countdown(); const END = -14 - 13 * 17 - 6;
    await F.runLoop(st, (t, dt) => { const v = 7 + Math.min(3, t * .1); z -= dt * v * (bump > 0 ? .5 : 1); bump -= dt; x += (LX[lane] - x) * Math.min(1, dt * 7);
      lamp.position.set(x, Math.sin(t * 2.4) * .05, z); lamp.rotation.z = (LX[lane] - x) * -.12 + Math.sin(t * 1.7) * .04; lamp.rotation.x = bump > 0 ? Math.sin(t * 25) * .12 : 0; lt.intensity = 2 + Math.sin(t * 9) * .3; if ((lamp.userData.wv = (lamp.userData.wv || 0) - dt) <= 0) { lamp.userData.wv = 2.3; act(mon, Math.random() < .7 ? 'wave' : 'cheer', 2.6); }
      st.look(new TH.Vector3(x * .5, .4, z - 3.2), 8.5, 4.6); st.camP.lerp(st.camT, .2);
      for (const o of objs) { if (o.done || Math.abs(o.z - z) > .5) continue; o.done = true; const hit = Math.abs(LX[o.tl] - x) < .65;
        if (o.kind === 'torii' && hit) { pts++; C.sfx.coin(1); st.burst(new TH.Vector3(LX[o.tl], 1.4, o.z), ['#ffd45a', '#ff8a5a', '#fff'], 16, { spd: 3 }); tg.set(0, '⛩️ ' + pts); }
        else if (o.kind === 'rock' && hit) { bump = .7; C.tone(150, 0, .2, 'sine', .1, 90); st.burst(new TH.Vector3(LX[o.tl], .5, o.z), ['#9fd8ff', '#fff'], 14, { spd: 3 }); tg.set(0, '💦 ⛩️ ' + pts); } }
      if (bot(S0) && Math.random() < dt * 4) { const nx = objs.filter(o => !o.done && o.z < z && o.z > z - 9).sort((a, b) => b.z - a.z); const r0 = nx.find(o => o.kind === 'rock' && o.tl === lane), tr = nx.find(o => o.kind === 'torii'); const want = r0 ? (lane < 4 ? lane + 1 : lane - 1) : tr && Math.random() < .5 ? tr.tl : lane; if (want !== lane) move(want > lane ? 1 : 0); }
      tg.place(); return z < END; });
    off(); tg.rm(); return finish(C, mon, pts / 12, `¡Tu farolito pasó ${pts} toriis!`); } };

// nombres cortos con chiste (el registro de fiesta-minis3 pone los suyos con setTimeout; estos ya vienen con nombre final)
})();
