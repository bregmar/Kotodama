// Kotodama RPG «El Nombre del Silencio» en pixel art: el juego unido que abre el Inicio.
// Une la portada, la historia (K.rpgEsc, rpg-escenas.js), el mapa del mundo y sus ciudades (K.rpgMapa),
// la pelea (K.rpgPx.battle), encargos/mazmorras/equipo (K.rpgM) y las cinemáticas (K.rpgCine).
//
// Guardado: todo en P.rpg del perfil (se sincroniza con core2.js):
//   P.rpg.ch      capítulos terminados (0..12; 12 = final visto). Lo leen K.rpgM y el mapa.
//   P.rpg.join    héroes que ya se unieron; P.rpg.gone los que se fueron; P.rpg.team3 equipo de pelea (máx 3)
//   P.rpg.px      experiencia, Ki y malos vistos de la pelea (antes localStorage.kRpgPx)
//   P.rpg.mapa    rocas rotas, cofres y lugares vistos del mapa (antes localStorage.kRpgMapa)
//   P.rpg.cap     estado del reproductor de capítulos (K.rpgEsc)
//   P.rpg.pos     dónde estaba Kaito al salir {x, y, lugar}
//   P.rpg.mode    'idioma' | 'jugar'
//   P.rpg.pxv     1 si la partida ya es del RPG pixel
//
// Ganchos para otros hilos (todos opcionales; si faltan, el juego sigue con un respaldo):
//   K.rpgEsc.chapter(i, {mode, state, save, team}) → Promise<{done}>     capítulos en escenas pixel
//   K.rpgEsc.epilogue(opts) / K.rpgEsc.trueEnd(opts) → Promise              después del capítulo 12
//   K.rpgJ.on(evento, fn): 'abrir' | 'cerrar' | 'portada' | 'mapa' {lugar} | 'zona' {id, nombre, escena}
//                          'pelea' {place, boss} | 'fin-pelea' {win} | 'capitulo' {i} | 'fin-capitulo' {i}
//     (la música por zona se cuelga de aquí; K.rpgJ.musica(id) es el respaldo si no hay nadie colgado)
//   K.rpgJ.CAP_EN[i] = {scene:'mundo'|id de ciudad, x, y}   dónde se abre el capítulo i (si no, en su templo)
//   K.rpgJ.TEAM_OK(id) → bool                                si un héroe ya puede pelear (por defecto: tiene STAT en la pelea)
(() => {
  const K = window.K = window.K || {};
  const ev = {}; const emit = (e, d) => { (ev[e] || []).forEach(f => { try { f(d); } catch (x) { console.warn('rpgJ', e, x); } }); };
  const on = (e, f) => { (ev[e] = ev[e] || []).push(f); return () => { ev[e] = ev[e].filter(g => g !== f); }; };
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // lugar de cada capítulo (el templo en el mundo; ryugu y cielo se abren con buceo y nube desde el mapa)
  const CAP_PLACE = ['hoshimura', 'bosque', 'kurama', 'rio', 'inari', 'gion', 'asakusa', 'ryugu', 'zojoji', 'aokigahara', 'fuji', 'cielo'];
  // dentro de las ciudades y recintos (rpg-mapa-pueblos.js / rpg-mapa-templos.js): frente a la sala o junto al tambor roto
  const CAP_EN = { 2: { scene: 'kurama', x: 500, y: 400 }, 4: { scene: 'inari', x: 550, y: 1080 }, 6: { scene: 'hondo-asakusa', x: 320, y: 440 }, 8: { scene: 'zojoji', x: 550, y: 470 } };
  const HERO_N = { kaito: 'Kaito', zumian: 'Zumian', ino: 'Ino', tengu: 'Kurogane', kitsune: 'Hoshi', geisha: 'Geisha', ryu: 'Ryū', kodama: 'Kodama', komaa: 'Koma A', komaun: 'Koma Un', fenix: 'Fénix', kappa: 'Kappa', neko: 'Neko', raijin: 'Raijin' };

  let P = null, S = null, root = null, open_ = false, padMode = 'menu';
  const D = () => window.KRPG; // rpg-historia.js
  const st = () => { const s = P.rpg = P.rpg || {}; s.ch = s.ch || 0; s.join = s.join && s.join.length ? s.join : ['kaito']; s.gone = s.gone || []; s.px = s.px || {}; s.mapa = s.mapa || {}; s.cap = s.cap || {}; s.mode = s.mode || 'jugar'; return s; };
  const save = () => { try { S.t = Date.now(); K.save && K.save(); } catch (e) { console.warn('rpgJ save', e); } };
  // El guardado elegido por el jugador es independiente del autoguardado.
  // Guardar solo la aventura, sin claves, datos del perfil ni objetos de dibujo.
  const reloj = K.rpgPausa;
  let combate = null, pendiente = null;
  const claveManual = () => 'koto.rpg.manual.1.' + P.id;
  const leerManual = () => {
    try {
      if (!P?.id) return null;
      const m = JSON.parse(localStorage.getItem(claveManual()));
      if (m?.v !== 1 || !m.datos?.px || !m.datos.mapa || !m.datos.cap ||
          !Array.isArray(m.datos.join) || m.datos.reset !== S.reset) return null;
      return m;
    } catch (_) { return null; }
  };
  const tituloManual = m => {
    const fecha = new Date(m.t).toLocaleString('es', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    const zona = m.pelea ? 'Combate' : m.mision ? 'Mazmorra' : m.cap != null ? 'Historia' : 'Mapa';
    return zona + ' · Cap. ' + Math.min(12, m.datos.ch + 1) + ' · ' + fecha;
  };
  const guardarManual = () => {
    try {
      if (!P?.id) return null;
      const cap = K.rpgEsc?.puntoGuardado?.() ?? null;
      const pos = document.querySelector('.pm-exit') && K.rpgMapa?._dbg?.posicion?.();
      const mision = K.rpgM?.puntoGuardado?.();
      if (combate?.ganada && pos?.encuentro) {
        if (pos.encuentro.tipo === 'secreto') pos.encuentro.sala++;
        else delete pos.encuentro;
      }
      const turno = combate && !combate.ganada && !S.cap.at?.fight?.ganada && K.rpgPx?._dbg?.puntoGuardado?.();
      const pelea = turno ? { cfg: combate, turno } : null;
      const t = Date.now();
      const datos = { ...S, pos: pos || S.pos, t };
      const m = { v: 1, t, datos, cap, mision, pelea };
      const texto = JSON.stringify(m);
      localStorage.setItem(claveManual(), texto);
      if (localStorage.getItem(claveManual()) !== texto) return null;
      if (pos) S.pos = pos;
      S.t = t;
      try { K.save?.(); } catch (_) { /* la ranura local ya se verificó */ }
      return m;
    } catch (_) { return null; }
  };
  const continuarManual = async m => {
    const pos = S.pos;
    pendiente = m.pelea;
    try {
      if (m.cap != null) {
        const r = await playChapter(m.cap);
        if (r?.done && S.ch >= 12) await ending();
        return r;
      }
      if (m.mision && K.rpgM?.reanudar) return await K.rpgM.reanudar(m.mision);
      if (pos?.encuentro && await K.rpgMapa._dbg.reanudarEncuentro(pos)) return;
      if (!m.pelea) return;
      const cfg = m.pelea.cfg;
      const resultado = await K.rpgPx.battle(cfg);
      if (cfg.from === 'epilogo' && resultado?.win) {
        const q = vigils.find(v => v.boss === cfg.boss);
        if (q) premiarVigilia(q);
      }
    } finally { pendiente = null; }
  };
  const teamOk = (h) => K.rpgJ.TEAM_OK ? K.rpgJ.TEAM_OK(h) : !!(K.rpgPx && K.rpgPx.STAT && K.rpgPx.STAT[h] && K.rpgPx.SLOTS && K.rpgPx.SLOTS[h]);
  const team3 = () => { const s = S, ok = s.join.filter(h => !s.gone.includes(h) && teamOk(h)); const t = (s.team3 || []).filter(h => ok.includes(h)); for (const h of ok) if (t.length < 3 && !t.includes(h)) t.push(h); return t.slice(0, 3); };

  // ---------------------------------------------------------------- música de respaldo (el hilo de música se cuelga de on('zona'))
  const musica = (id) => { if (ev.zona && ev.zona.length) return; };

  // La muestra con todos los poderes solo se admite fuera de la campaña.
  // ---------------------------------------------------------------- la pelea siempre guarda en P.rpg.px y usa el equipo elegido
  let rawBattle = null;
  const wrapBattle = () => { if (!K.rpgPx || !K.rpgPx.battle || K.rpgPx.battle._rpgJ) return; rawBattle = K.rpgPx.battle;
    const w = async (o = {}) => {
      if (!open_) return rawBattle(o);
      const cfg = { lv: 0, ...o, save: S.px, onSave: save, show: false };
      if (!o.team?.length) cfg.team = team3();
      const anterior = padMode;
      const oculto = mb?.hidden;
      if (mb) mb.hidden = false;
      padMode = 'pelea';
      combate = {};
      for (const k of ['from','place','bg','foes','team','patrol','boss','fase','lv','ch','title','sub']) {
        if (cfg[k] != null) combate[k] = cfg[k];
      }
      cfg.alGanar = () => {
        combate.ganada = true;
        const vigilia = cfg.from === 'epilogo' && vigils.find(q => q.boss === cfg.boss);
        if (vigilia) premiarVigilia(vigilia);
        o.alGanar?.();
      };
      if (pendiente && pendiente.cfg.from === cfg.from && pendiente.cfg.boss === cfg.boss) cfg.retomar = pendiente.turno;
      pendiente = null;
      emit('pelea', { place: cfg.place, boss: cfg.boss });
      let r;
      try { r = await rawBattle(cfg); }
      finally {
        combate = null;
        padMode = anterior;
        if (mb) mb.hidden = !!oculto;
      }
      save(); emit('fin-pelea', r || {}); return r;
    };
    w._rpgJ = 1; K.rpgPx.battle = w; };

  // ---------------------------------------------------------------- capítulos
  const joinFromHist = (i) => { const c = D() && D().CHAPTERS[i]; const out = { join: [], leave: [] }; if (!c) return out; (c.beats || []).forEach(b => (b.scene || []).forEach(x => { if (x[0] === 'join') out.join.push(x[1]); if (x[0] === 'leave') out.leave.push(x[1]); })); if (i === 0) out.join.push('zumian', 'ino'); return out; };
  // respaldo mientras no exista rpg-escenas.js: tarjeta del capítulo y su primera pelea
  const capFallback = async (i) => { const c = D() && D().CHAPTERS[i]; if (!c) return { done: true };
    await card(`<div class="rj-cap" style="--c:${c.c || '#e8c15a'}"><small>Capítulo ${i + 1}</small><b class="rj-kan">${esc(c.kan || '')}</b><h2>${esc(c.t)}</h2><p>${esc(c.sum || '')}</p></div>`, 'Seguir');
    const bt = (c.beats || []).find(b => b.battle); if (bt && K.rpgPx && K.rpgPx.battle) { const foes = (bt.battle.foes || []).map(f => Array.isArray(f) ? f[0] : f); hide(); for (;;) { const r = await K.rpgPx.battle({ place: CAP_PLACE[i], foes, boss: bt.battle.boss || null, title: bt.t || c.t, lv: c.lv, from: 'historia' }); if (!r || r.win !== false) break; show(); const again = await card('<div class="rj-cap"><h2>Retirada</h2><p>¿Lo intentan otra vez?</p></div>', 'Otra vez', 'Más tarde'); if (!again) return { done: false }; hide(); } show(); }
    return { done: true }; };
  const playChapter = async (i) => { emit('capitulo', { i }); const pm0 = padMode, vis0 = root && root.style.visibility; padMode = 'escena'; let r = null; hide(); const mn = root && root.querySelector('.rj-menu'); if (mn) mn.style.visibility = 'hidden';
    try { if (K.rpgEsc && K.rpgEsc.chapter) r = await K.rpgEsc.chapter(i, { mode: S.mode, state: S.cap, save, team: team3(), P }); else { show(); r = await capFallback(i); } } catch (e) { console.warn('capítulo', i, e); r = { done: false }; }
    if (root) root.style.visibility = vis0 || ''; if (mn) mn.style.visibility = ''; padMode = pm0;
    if (r && r.done) { if (K.rpgEsc && K.rpgEsc.chapter) { // rpg-escenas.js sigue la historia ampliada: su join/gone/hab es la verdad
        if (S.cap.join) S.join = S.cap.join.slice(); if (S.cap.gone) S.gone = S.cap.gone.slice(); if (S.cap.hab) { S.hab = S.hab || {}; [].concat(Array.isArray(S.cap.hab) ? S.cap.hab : Object.keys(S.cap.hab).filter(k => S.cap.hab[k])).forEach(h => { S.hab[h] = 1; }); } }
      else { const j = joinFromHist(i); j.join.forEach(h => { if (!S.join.includes(h)) S.join.push(h); }); j.leave.forEach(h => { if (!S.gone.includes(h)) S.gone.push(h); }); if (i === 9) S.gone = S.gone.filter(h => h !== 'zumian'); }
      starter(); S.ch = Math.max(S.ch, i + 1); save(); emit('fin-capitulo', { i }); }
    return r; };
  // arma inicial (t1) de cada héroe que se une, como en la prueba de misiones
  const starter = () => { const E = window.KRPGM && KRPGM.EQUIPO; if (!E) return; S.own = S.own || {}; S.eq = S.eq || {}; S.join.forEach(h => { const id = h + '_w1'; if (!E[id] || S.own[id]) return; S.own[id] = 1; S.eq[h] = S.eq[h] || {}; S.eq[h].w = S.eq[h].w || id; }); };
  const ending = async () => { if (S.fin) return; try { if (K.rpgEsc && K.rpgEsc.epilogue) { hide(); await K.rpgEsc.epilogue({ mode: S.mode, state: S.cap, save, P }); show(); } else await card('<div class="rj-cap"><small>Epílogo</small><b class="rj-kan">言霊</b><h2>Fin de la tercera noche</h2><p>El monje cierra el libro. Pero el mundo sigue abierto: santuarios, mazmorras y la nube para volar.</p></div>', 'Seguir'); } catch (e) { console.warn(e); } show(); S.fin = 1; save(); };

  // disparador «Capítulo N» en el templo que toca (el mapa lo dibuja como objetivo y lo activa con A)
  const capTriggers = (scene) => { const i = S.ch; if (i < 1 || i > 11) return []; let at = K.rpgJ.CAP_EN[i] || CAP_EN[i]; if (at && at.scene && at.scene !== 'mundo' && !(K.rpgMapa && K.rpgMapa.towns && K.rpgMapa.towns[at.scene])) at = null; /* escena aún no publicada: al templo del mundo */ const pl = CAP_PLACE[i]; // (antes «const pl» quedaba dentro del comentario: los capítulos sin CAP_EN nunca ponían su marca)
    let x, y; if (at) { if ((at.scene || 'mundo') !== scene) return []; x = at.x; y = at.y; }
    else { if (pl === 'ryugu' || pl === 'cielo') return []; const M = K.rpgMapa && K.rpgMapa.PLACES; const p = M && M[pl]; if (!p) return []; if (p.town) { if (scene !== p.town) return []; const sc = K.rpgMapa._dbg && K.rpgMapa._dbg.scene; if (!sc || !sc.start) return []; x = sc.start.x; y = sc.start.y - 34; } else { if (scene !== 'mundo') return []; x = p.x; y = p.y + 10; } }
    const c = D() && D().CHAPTERS[i]; return [{ x, y, r: 22, label: `Capítulo ${i + 1}${c ? ' · ' + c.t : ''}`, act: () => playChapter(i) }]; };
  // objetivo principal para el minimapa y la brújula: siempre hay uno (Mario 2026-12-20)
  const mainGoal = () => { const i = S.ch, c = D() && D().CHAPTERS[Math.min(11, i)];
    if (i >= 12) return { title: 'Mundo libre', step: 'Santuarios y mazmorras: Menú › Mundo', place: null };
    const pl = CAP_PLACE[i], at = K.rpgJ.CAP_EN[i] || CAP_EN[i], M = K.rpgMapa && K.rpgMapa.PLACES; const wp = pl === 'cielo' ? 'fuji' : pl;
    const title = `Capítulo ${i + 1}${c ? ' · ' + c.t : ''}`;
    const extra = pl === 'ryugu' ? 'Bucea en el remolino del mar' : pl === 'cielo' ? 'Sube al cielo por el torii dorado del Fuji' : '';
    return { title, place: M && M[wp] ? wp : null, scene: at && at.scene && at.scene !== 'mundo' ? at.scene : null, step: extra, placeName: M && M[wp] ? M[wp].name : '', trig: (sid) => capTriggers(sid)[0] || null }; };
  // ryugu y cielo: el mapa los abre al bucear y al subir a la nube
  const onMapChapter = async (id) => { const i = CAP_PLACE.indexOf(id); if (i >= 0 && i === S.ch) { await playChapter(i); if (S.ch >= 12) await ending(); } };

  // ---------------------------------------------------------------- mapa
  const goMap = async manual => { if (!K.rpgMapa || !K.rpgMapa.open) { await card('<div class="rj-cap"><h2>El mapa no cargó</h2></div>', 'Volver'); return; }
    padMode = 'mapa'; const pos = S.pos || {}; hide(); menuBtn(true);
    const opts = { state: S.mapa, onSave: save, lugar: pos.x == null ? (S.ch <= 1 ? 'hoshimura' : '') : '', x: pos.x, y: pos.y, triggers: capTriggers, onChapter: onMapChapter, onZone: (z) => emit('zona', z) };
    opts.posicion = S.pos;
    if (manual) opts.alRetomar = () => continuarManual(manual);
    Object.defineProperty(opts, 'goal', { get: () => { const p = CAP_PLACE[S.ch]; return p === 'cielo' ? 'fuji' : p; } });
    opts.mainGoal = mainGoal;
    emit('mapa', { lugar: opts.lugar }); let r = null; try { r = await K.rpgMapa.open(opts); } catch (e) { console.warn(e); }
    menuBtn(false); if (r?.posicion) S.pos = r.posicion; else if (r && r.mode === 'world') S.pos = { x: Math.round(r.x), y: Math.round(r.y) }; save(); padMode = 'menu'; show(); };

  // Ecos de los jefes tras el epílogo. No se consumen encargos ni llaves de mazmorra.
  const vigils = [
    { boss: 'kagami', place: 'inari', lv: 41, ryo: 1200, seal: '鏡', n: 'Kagami', title: 'El espejo de Inari',
      goal: 'Una novia dejó su reflejo entre los torii. Vence a Kagami para que pueda volver a casa.', hint: 'Golpe y Palabra', end: 'La novia se mira en el agua. Su reflejo le devuelve la sonrisa.' },
    { boss: 'umibozu', place: 'ryugu', lv: 45, ryo: 1800, seal: '海', n: 'Umibōzu', title: 'La última barca',
      goal: 'En Ryūgū las mareas se han detenido. Vence a Umibōzu y abre paso a la barca de los pescadores.', hint: 'Magia y Palabra', end: 'Una luz cruza el arrecife. Desde la playa, siete faroles responden.' },
    { boss: 'orochi', place: 'izumo', lv: 49, ryo: 2600, seal: '川', n: 'Yamata no Orochi', title: 'Los ocho cauces',
      goal: 'Ocho ríos de Izumo han olvidado el camino al mar. Vence a Orochi antes de que se sequen los arrozales.', hint: 'Corte y Palabra', end: 'Los ocho cauces cantan al unísono. En el primer surco asoma un brote verde.' }
  ];
  const vigilDone = q => !!(S.vigils && S.vigils[q.boss]);
  const premiarVigilia = q => {
    if (vigilDone(q)) return;
    S.vigils = S.vigils || {};
    S.vigils[q.boss] = 1;
    S.ryo = (S.ryo || 0) + q.ryo;
    save();
  };
  const vigilMenu = async () => {
    const ov = document.createElement('div');
    ov.className = 'rj-root rj-pause rj-vigils';
    document.body.appendChild(ov);
    try {
      while (open_ && S.ch >= 12) {
        const count = vigils.filter(vigilDone).length;
        const levels = team3().map(h => window.KRPGB ? KRPGB.lvOf((S.px.xp || {})[h] || 0).lv : null).filter(Boolean);
        const team = levels.length ? ' · Equipo Nv. ' + levels.join(' / ') : '';
        ov.innerHTML = `<div class="rj-panel"><h3>Las tres vigilias</h3>
          <p class="rj-sub">${count === vigils.length ? 'Guardián del alba' : count + ' de 3 sellos'}${team}</p>
          ${vigils.map((q, i) => {
            const locked = i && !vigilDone(vigils[i - 1]);
            return `<button class="rj-item rj-vigil" data-i="${i}" ${locked ? 'disabled' : ''}>
              <strong aria-hidden="true">${q.seal}</strong><span><b>${q.title}</b>
              <small>${q.n} · Nv. ${q.lv}</small><em>${locked ? 'Vence a ' + vigils[i - 1].n : vigilDone(q) ? 'Sello obtenido · Repetir' : 'Premio · ' + q.ryo + ' ryō'}</em></span></button>`;
          }).join('')}
          <button class="rj-item" data-k="back"><b>Volver a la pausa</b></button></div>`;
        ov.style.visibility = '';
        const next = vigils.findIndex(q => !vigilDone(q));
        ov.querySelector(next < 0 ? '[data-k]' : '[data-i="' + next + '"]').focus();
        const q = await new Promise(resolve => {
          ov.onclick = e => {
            const b = e.target.closest('button');
            if (!b || b.disabled) return;
            ov.onclick = null; sfx(); resolve(vigils[b.dataset.i]);
          };
        });
        if (!q) return;
        ov.style.visibility = 'hidden';
        const E = K.rpgPx;
        if (!E.battle || !E.foeStat || !E.foeStat(q.boss)) {
          await card('<h3>El guardián aún no ha llegado</h3><p>Vuelve a abrir la aventura para cargarlo.</p>', 'Volver');
          continue;
        }
        const prompt = card(`<div class="rj-vow"><canvas width="220" height="124" aria-hidden="true"></canvas>
          <h3>${q.n}</h3><b>Nivel recomendado · ${q.lv}</b><p>${q.goal}</p>
          <small>Debilidades · ${q.hint}</small><p>${vigilDone(q) ? 'Revancha · Sin premio adicional' : 'Primer triunfo · Sello ' + q.seal + ' y ' + q.ryo + ' ryō'}</p></div>`, 'Luchar', 'Volver');
        const cv = document.querySelector('.rj-vow canvas');
        try {
          const g = cv.getContext('2d'), bg = E.sceneFor && E.sceneFor(q.place, 220, 124, 107);
          if (bg && bg.L) for (const l of bg.L) g.drawImage(l.c, -bg.PAD, 0);
          const art = E.sprite(q.boss, { glow: [170, 90, 255] }).idle[0].cv;
          g.imageSmoothingEnabled = false;
          g.drawImage(art, Math.round(110 - art.width * .4), 121 - Math.round(art.height * .8), Math.round(art.width * .8), Math.round(art.height * .8));
        } catch (e) { if (cv) cv.hidden = true; }
        if (!(await prompt)) continue;
        let result;
        try {
          const primera = !vigilDone(q);
          result = await E.battle({ from: 'epilogo', place: q.place, boss: q.boss, foes: [q.boss], lv: q.lv });
          if (!primera) continue;
        } finally { padMode = 'menu'; eatPad = performance.now() + 300; }
        if (!result || !result.win) continue;
        premiarVigilia(q);
        await card(`<div class="rj-cap"><small>Vigilia cumplida</small><b class="rj-kan">${q.seal}</b><h3>${q.title}</h3>
          <p>${q.end}</p><b>+${q.ryo} ryō</b>${vigils.every(vigilDone) ? '<p>Título obtenido · Guardián del alba</p>' : ''}</div>`, 'Continuar');
      }
    } finally { ov.remove(); }
  };

  // botón de menú sobre el mapa: equipo, encargos, equipo/armas, mundo, salir
  let mb = null, eatPad = 0;
  const menuBtn = (v) => { if (!v) { if (mb) mb.remove(); mb = null; return; } if (mb) return; mb = document.createElement('button'); mb.className = 'rj-mbtn'; mb.setAttribute('aria-label', 'Pausar y guardar'); mb.innerHTML = '<i></i><i></i><i></i><small>Pausa</small>'; document.body.appendChild(mb); mb.onclick = () => pause(); };
  // Preferencia del dispositivo. No se guarda en el perfil ni se reinicia
  // al comenzar una partida. La historia sigue con sus propias escenas.
  const cineKey = 'koto.rpg.cine';
  const cineChoices = [
    ['todas', 'Todas', 'Cada ataque de tus héroes y las escenas especiales.'],
    ['especiales', 'Solo especiales', 'Combos, definitivos y entradas de jefes.'],
    ['ninguna', 'Ninguna', 'Pasa directamente a la acción del combate.']
  ];
  const cineMode = () => {
    if (K.rpgPx.modoCine) return K.rpgPx.modoCine();
    try {
      const mode = localStorage.getItem(cineKey);
      if (cineChoices.some(([id]) => id === mode)) return mode;
      return localStorage.kRpgCine === '0' ? 'ninguna' : 'todas';
    } catch (_) { return 'todas'; }
  };
  const cineLabel = () => {
    const mode = cineMode();
    return 'Cinemáticas · ' + cineChoices.find(([id]) => id === mode)[1];
  };
  const options = opener => {
    const dialog = document.createElement('div');
    dialog.className = 'rj-root rj-pause rj-options';
    const parent = opener.closest('.rj-root');
    parent.inert = true;
    dialog.innerHTML = `<div class="rj-panel" role="dialog" aria-modal="true" aria-labelledby="rj-cine-heading">
      <h3>Opciones</h3><p class="rj-sub" id="rj-cine-heading">Cinemáticas de combate</p>
      ${cineChoices.map(([id, title, detail]) => `<button class="rj-item" data-cine="${id}">
        <b>${title}</b><small>${detail}</small></button>`).join('')}
      <p class="rj-pref" role="status">Se guarda en este dispositivo.</p>
      <button class="rj-item rj-ok"><b>Volver</b></button></div>`;
    document.body.appendChild(dialog);
    const mark = () => {
      const mode = cineMode();
      dialog.querySelectorAll('[data-cine]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.cine === mode));
      });
    };
    const back = () => {
      dialog.remove(); parent.inert = false;
      opener.querySelector('small').textContent = cineLabel();
      opener.focus();
    };
    mark(); dialog.querySelector('[aria-pressed=true]').focus();
    dialog.onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); back(); } };
    dialog.onclick = e => {
      const button = e.target.closest('button');
      if (!button) return;
      sfx();
      if (!button.dataset.cine) return back();
      const status = dialog.querySelector('.rj-pref');
      try {
        localStorage.setItem(cineKey, button.dataset.cine);
        status.textContent = 'Guardado en este dispositivo.';
      } catch (_) { status.textContent = 'No se pudo guardar en este dispositivo.'; }
      mark();
    };
  };

  let panel = null, devolver = null;
  const enPausa = () => panel?.isConnected && panel.style.visibility !== 'hidden' && !document.querySelector('.rj-options');
  const pausaMedia = () => {
    const videos = [...document.querySelectorAll('.ce-root video,.px-root video,.pm-root video')].filter(v => !v.paused && !v.ended);
    const anims = (document.getAnimations?.() || []).filter(a => a.playState === 'running' && a.effect?.target?.closest?.('.px-root,.ce-root,.pm-root'));
    const audio = reloj.audio?.state === 'running' && reloj.audio;
    videos.forEach(v => v.pause());
    anims.forEach(a => a.pause());
    audio && audio.suspend().catch(() => {});
    K.rpgMus?.volumenPausa?.();
    return () => {
      audio && audio.resume().catch(() => {});
      videos.forEach(v => { if (v.isConnected && !v.ended) v.play().catch(() => {}); });
      anims.forEach(a => { if (a.playState === 'paused' && a.effect?.target?.isConnected) a.play(); });
      K.rpgMus?.volumenPausa?.();
    };
  };
  const seleccionar = d => {
    const botones = [...panel.querySelectorAll('button:not(:disabled)')];
    const i = botones.indexOf(document.activeElement);
    const b = botones[(i + d + botones.length) % botones.length];
    b?.focus(); b?.scrollIntoView({ block: 'nearest' });
  };
  const reanudar = () => {
    if (!panel) return;
    const actual = panel;
    panel = null;
    actual.remove();
    K.rpgPx?._dbg?.resetPad?.();
    eatPad = performance.now() + 300;
    reloj.seguir();
    devolver?.(); devolver = null;
  };
  const pause = () => {
    if (enPausa()) return panel.querySelector('[data-k="back"]')?.click();
    if (!open_ || !mb || mb.hidden || panel || document.querySelector('.rj-options')) return;
    const dbg = document.querySelector('.pm-exit') && K.rpgMapa?._dbg;
    const mapa = padMode === 'mapa' && dbg && !dbg.busy && !dbg.sayOpen && !overMap();
    const previo = padMode;
    const origen = document.activeElement;
    eatPad = performance.now() + 280;
    reloj.detener();
    const media = pausaMedia();
    padMode = 'menu';
    mb.hidden = true;
    const ov = panel = document.createElement('div');
    ov.className = 'rj-root rj-pause rj-guardar';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'Pausa');
    document.body.appendChild(ov);
    devolver = () => {
      padMode = previo;
      if (mb) mb.hidden = false;
      media();
      if (origen && origen !== mb && origen.isConnected) origen.focus?.({ preventScroll: true });
    };
    const M = K.rpgM;
    const items = [
      ['back', 'Seguir jugando', 'Vuelve al instante en que pausaste'],
      ['save', 'Guardar partida', 'En este dispositivo · Cargar desde la portada'],
      mapa && ['team', 'Equipo de pelea', 'Elige a los 3 que pelean'],
      mapa && S.ch >= 12 && ['vigils', 'Las tres vigilias', 'Epílogo · Nv. 41 a 49'],
      mapa && M?.gear && ['gear', 'Armas y armaduras', 'Equipa a cada héroe'],
      mapa && M?.journal && ['journal', 'Encargos', 'Misiones que tienes'],
      mapa && M?.world && ['world', 'Mundo', 'Lo que falta por completar'],
      mapa && ['modo', 'Modo', 'Cambia entre aprender y solo jugar'],
      ['options', 'Opciones', ''],
      mapa && ['exit', 'Guardar y salir', 'Vuelve a la portada']
    ].filter(Boolean);
    const draw = (foco = 'back') => {
      const zona = combate ? 'Combate' : previo === 'escena' ? 'Historia' : 'Aventura';
      ov.innerHTML = '<div class="rj-panel"><h3>Pausa</h3><p class="rj-sub">' + zona + ' · Capítulo ' + Math.min(12, S.ch + 1) + ' de 12</p>' +
        items.map(([k, n, d]) => '<button class="rj-item" data-k="' + k + '"><b>' +
          esc(k === 'modo' ? 'Modo ' + (S.mode === 'idioma' ? 'Idioma' : 'Solo jugar') : n) +
          '</b><small>' + esc(k === 'options' ? cineLabel() : d) + '</small></button>').join('') + '</div>';
      ov.querySelector('[data-k="' + foco + '"]').focus();
    };
    draw();
    ov.onclick = async e => {
      const b = e.target.closest('[data-k]');
      if (!b || !enPausa()) return;
      const k = b.dataset.k;
      if (k === 'save' || k === 'exit') {
        const m = guardarManual();
        const info = b.querySelector('small');
        info.setAttribute('role', 'status');
        b.classList.toggle('rj-error', !m);
        b.classList.toggle('rj-listo', !!m);
        info.textContent = m ? 'Guardado · ' + tituloManual(m) : 'No se pudo guardar. Revisa el espacio disponible.';
        if (!m || k === 'save') return;
        reanudar();
        document.querySelector('.pm-exit')?.click();
        return;
      }
      if (k === 'back') return reanudar();
      if (k === 'options') return options(b);
      if (k === 'modo') { S.mode = S.mode === 'idioma' ? 'jugar' : 'idioma'; save(); return draw(k); }
      // Los submenús y las vigilias tienen sus propios relojes de interacción.
      // El mapa permanece bloqueado hasta volver al menú.
      reanudar();
      dbg.busy = 1; padMode = 'menu'; mb.hidden = true;
      try {
        if (k === 'vigils') await vigilMenu();
        else if (k === 'team') await teamPick();
        else await M[k]();
      } finally {
        if (k !== 'team' && k !== 'vigils') M?.close?.();
        dbg.busy = 0; padMode = previo;
        if (mb) { mb.hidden = false; pause(); if (panel) panel.querySelector('[data-k="' + k + '"]')?.focus(); }
      }
    };
  };

  // elegir los 3 que pelean (solo los que ya tienen pelea pixel)
  // Los niveles salen de la experiencia individual que usa la pelea. No
  // persistimos una segunda lista de técnicas que pueda quedarse anticuada.
  const lessons = (h) => {
    const B = window.KRPGB, X = window.KRPGX, hero = X && X.HEROES[h];
    if (!B || !hero) return null;
    const xp = (S.px.xp || {})[h] || 0;
    const { lv, rest, need } = B.lvOf(xp);
    const moves = Object.values(hero.pw).filter(p => p.k !== 'summon').sort((a, b) => a.lv - b.lv);
    const next = moves.find(p => p.lv > lv);
    let left = need - rest;
    if (next) for (let n = lv + 1; n < next.lv; n++) left += B.need(n);
    const earned = new Set([...((S.pwDef || {})[h] || []), ...((S.px.pwDef || {})[h] || [])]);
    const final = Object.entries(hero.pw).filter(([, p]) => p.k === 'summon');
    return { lv, moves, next, left, col: X.CLASES[hero.clase].col,
      won: final.filter(([id]) => earned.has(id)).length, total: final.length };
  };
  const teamPick = () => new Promise(res => {
    const ov = document.createElement('div'); ov.className = 'rj-root rj-pause rj-team'; document.body.appendChild(ov);
    let t = team3(), reading = false;
    const all = S.join.filter(h => !S.gone.includes(h));
    const info = new Map(all.map(h => [h, lessons(h)]));
    ov.innerHTML = `<div class="rj-panel"><h3>Equipo de pelea</h3>
      <p class="rj-sub">Elige hasta tres héroes.</p>
      <div class="rj-heroes">${all.map(h => {
        const ok = teamOk(h), data = info.get(h);
        return `<button class="rj-hero ${ok ? '' : 'off'}" data-h="${esc(h)}" ${ok ? '' : 'disabled'}>
          <canvas data-p="${esc(h)}" width="26" height="24"></canvas>
          <b>${esc(HERO_N[h] || h)}</b>${data ? `<span>Nv. ${data.lv}</span>` : ''}
          <small>${ok ? '' : 'Pronto'}</small></button>`;
      }).join('')}</div>
      <section class="rj-lessons" aria-live="polite"></section>
      <div class="rj-row">${info.get(t[0]) ? '<button class="rj-item" data-h="read" aria-pressed="false"><b>Ver poderes</b></button>' : ''}
      <button class="rj-item rj-ok" data-h="ok"><b>Listo</b></button></div></div>`;
    const cards = [...ov.querySelectorAll('.rj-hero')], panel = ov.querySelector('.rj-lessons');
    for (const c of ov.querySelectorAll('canvas[data-p]')) {
      try { if (teamOk(c.dataset.p)) c.getContext('2d').drawImage(K.rpgPx.portraitOf(c.dataset.p), 0, 0); } catch (e) { }
    }
    const preview = h => {
      const d = info.get(h);
      panel.hidden = !d;
      if (!d) return;
      panel.innerHTML = `<header><b>${esc(HERO_N[h] || h)} · Nv. ${d.lv}</b><span>Definitivos ${d.won}/${d.total}</span></header>
        <div class="rj-unlock">${d.next ? `Próximo · <b>${esc(d.next.n)}</b> · ${d.left} EXP restantes` : 'Todas las técnicas aprendidas'}</div>
        <div class="rj-path">${d.moves.map(p => `<div class="${p.lv <= d.lv ? 'known' : p === d.next ? 'next' : ''}">
          <canvas width="20" height="20" aria-hidden="true"></canvas><span><small>Nv. ${p.lv}${p.lv <= d.lv ? ' · Aprendida' : ''}</small>${esc(p.n)}</span></div>`).join('')}</div>
        ${reading ? '<p>Hasta cuatro poderes a la vez. Los definitivos se ganan en la aventura y requieren Ki.</p>' : ''}`;
      if (K.rpgPx.icon) panel.querySelectorAll('canvas').forEach((c, i) => c.getContext('2d').drawImage(K.rpgPx.icon(d.moves[i].fx, d.col), 0, 0));
    };
    // Conservar los botones y el foco al consultar o alternar compañeros.
    const refresh = () => cards.forEach(b => {
      if (b.disabled) return;
      const active = t.includes(b.dataset.h);
      b.classList.toggle('on', active);
      b.querySelector('small').textContent = active ? 'En el equipo' : 'En la banca';
    });
    let selected = t[0];
    const inspect = h => { if (selected !== h) { selected = h; preview(h); } };
    ov.onfocusin = e => { const b = e.target.closest('.rj-hero'); if (b) inspect(b.dataset.h); };
    refresh(); preview(selected);
    ov.onclick = e => {
      const b = e.target.closest('[data-h]'); if (!b || b.disabled) return;
      sfx(); const h = b.dataset.h;
      if (h === 'ok') { if (t.length) { S.team3 = t; save(); } ov.remove(); return res(); }
      if (h === 'read') {
        reading = !reading;
        b.setAttribute('aria-pressed', String(reading));
        b.querySelector('b').textContent = reading ? 'Editar equipo' : 'Ver poderes';
        ov.querySelector('.rj-sub').textContent = reading ? 'Consulta un héroe sin cambiar el equipo.' : 'Elige hasta tres héroes.';
        return preview(selected);
      }
      inspect(h);
      if (reading) return;
      if (t.includes(h)) { if (t.length > 1) t = t.filter(x => x !== h); }
      else { if (t.length === 3) t.pop(); t.push(h); }
      refresh();
    };
  });

  // ---------------------------------------------------------------- portada
  let cv = null, raf = 0;
  const hide = () => { if (root) root.style.visibility = 'hidden'; };
  const show = () => { if (root) root.style.visibility = ''; };
  const sfx = () => { if (reloj?.pausada) return; try { K.rpgPx && K.rpgPx.SX && K.rpgPx.SX.sel && K.rpgPx.SX.sel(); } catch (e) { } };
  const titleArt = () => { const E = K.rpgPx; if (!E) return; const g = cv.getContext('2d'); let W, H, gy, BG = null, T = 0, last = performance.now(); const HER = ['zumian', 'kaito', 'ino'];
    const fit = () => { const sw = cv.parentElement.clientWidth || innerWidth, sh = cv.parentElement.clientHeight || innerHeight, por = sh > sw * 1.1; const SC = Math.max(2, Math.round(Math.min(sw, sh) / (por ? 200 : 260))); W = Math.ceil(sw / SC); H = Math.ceil(sh / SC); cv.width = W; cv.height = H; cv.style.width = W * SC + 'px'; cv.style.height = H * SC + 'px'; gy = Math.round(H * (por ? .56 : .8)); cv._por = por; try { const SCN = E.SCENES && (E.SCENES.hoshimura || E.SCENES.fest); BG = (SCN || E.sceneBosque)(W, H, gy); } catch (e) { BG = E.sceneBosque(W, H, gy); } g.imageSmoothingEnabled = false; };
    fit(); addEventListener('resize', fit); cv._fit = fit;
    const frame = (now) => { if (!root || !root.isConnected) return; raf = requestAnimationFrame(frame); if (root.style.visibility === 'hidden') return; const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt;
      if (BG && BG.L) { const n = BG.L.length; for (let i = 0; i < n; i++) { const l = BG.L[i]; g.drawImage(l.c, Math.round(-BG.PAD + Math.sin(T * .05) * 30 * l.f), 0); } } else { g.fillStyle = '#120a1c'; g.fillRect(0, 0, W, H); }
      HER.forEach((h, k) => { try { const fr = E.sprite(h).idle; const f = fr[Math.floor(T * 4 + k) % fr.length]; const cx0 = cv._por || W < 350 ? W / 2 : W * .3; const x = Math.round(cx0 + (k - 1) * Math.min(52, W * .16)), y = gy + (k === 1 ? 6 : 0); g.drawImage(f.cv, x - E.GX, y - E.GY); } catch (e) { } });
      for (let i = 0; i < 26; i++) { const x = (E.hash(i, 3) * W + T * (6 + i % 5) * 3) % W, y = (E.hash(i, 7) * H * .7 + Math.sin(T + i) * 6); g.fillStyle = i % 3 ? 'rgba(255,214,140,.55)' : 'rgba(255,255,255,.4)'; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
      g.fillStyle = 'rgba(10,6,18,.18)'; g.fillRect(0, 0, W, H); };
    raf = requestAnimationFrame(frame); };
  const card = (html, ok, no) => new Promise(res => { const ov = document.createElement('div'); ov.className = 'rj-root rj-pause'; document.body.appendChild(ov); ov.innerHTML = `<div class="rj-panel rj-card">${html}<div class="rj-row"><button class="rj-item rj-ok" data-v="1"><b>${esc(ok)}</b></button>${no ? `<button class="rj-item" data-v="0"><b>${esc(no)}</b></button>` : ''}</div></div>`; const f = ov.querySelector('.rj-ok'); f && f.focus(); ov.onclick = (e) => { const b = e.target.closest('[data-v]'); if (!b) return; sfx(); ov.remove(); res(b.dataset.v === '1'); }; });

  const portada = () => { menuBtn(false); emit('portada', {}); musica('portada'); padMode = 'menu'; const s = S; const manual = leerManual(); const nuevo = !s.pxv || (!s.ch && !s.mapa.visto && !s.cap.at);
    const c = D() && D().CHAPTERS[Math.min(11, s.ch)]; const lugar = s.ch >= 12 ? 'Final completado' : `Capítulo ${s.ch + 1}${c ? ' · ' + c.t : ''}`;
    const box = root.querySelector('.rj-menu'); box.innerHTML = `<div class="rj-logo"><b>言霊</b><h1>El Nombre del Silencio</h1><small>Kotodama · RPG</small></div>
      <div class="rj-btns">${nuevo ? '' : `<button class="rj-item rj-big" data-k="seguir"><b>Continuar</b><small>${esc(lugar)}</small></button>`}
      ${manual ? `<button class="rj-item rj-manual" data-k="cargar"><b>Cargar guardado</b><small>${esc(tituloManual(manual))}</small></button>` : ''}
      <button class="rj-item ${nuevo ? 'rj-big' : ''}" data-k="nueva"><b>${nuevo ? 'Empezar la aventura' : 'Partida nueva'}</b><small>${nuevo ? 'El monje empieza a contar' : 'Borra esta partida'}</small></button>
      <button class="rj-item" data-k="modo"><b>Modo: ${s.mode === 'idioma' ? 'Idioma' : 'Solo jugar'}</b><small>${s.mode === 'idioma' ? 'Preguntas de idioma para cargar el poder' : 'Sin preguntas, solo aventura'}</small></button>
      <button class="rj-item" data-k="options"><b>Opciones</b><small>${cineLabel()}</small></button>
      <button class="rj-item" data-k="salir"><b>Salir</b><small>Volver al Inicio</small></button></div>`;
    const f = box.querySelector('.rj-item'); f && f.focus(); };

  const act = async (k) => { sfx();
    if (k === 'salir') return close();
    if (k === 'options') return options(root.querySelector('[data-k="options"]'));
    if (k === 'modo') { S.mode = S.mode === 'idioma' ? 'jugar' : 'idioma'; save(); return portada(); }
    let manual = null;
    if (k === 'cargar') {
      manual = leerManual();
      if (!manual) { K.toast?.('El guardado ya no está disponible.'); return portada(); }
      if (S.t > manual.t && !(await card('<div class="rj-cap"><h2>¿Cargar guardado?</h2><p>' +
          esc(tituloManual(manual)) + '</p><p>Reemplazará el avance automático de este perfil.</p></div>', 'Cargar', 'Volver'))) return;
      P.rpg = manual.datos; S = st();
    }
    if (k === 'nueva') { const nuevo = !S.pxv || (!S.ch && !S.mapa.visto && !S.cap.at); if (!nuevo && !(await card('<div class="rj-cap"><h2>¿Partida nueva?</h2><p>Se borra la aventura de este perfil: capítulos, héroes, equipo y mapa.</p></div>', 'Sí, empezar de nuevo', 'No'))) return;
      const mode = S.mode; P.rpg = { mode, pxv: 1, reset: Date.now() }; S = st(); /* reset: la sincronización respeta la partida nueva (mergeP0 en core2.js) */ save(); }
    menuBtn(true);
    if (S.ch === 0) {
      if (manual?.cap === 0) await continuarManual(manual);
      else await playChapter(0);
      manual = null;
    }
    if (S.ch >= 1) { S.pxv = 1; save(); await goMap(manual); }
    if (open_) portada(); };

  // ---------------------------------------------------------------- abrir / cerrar
  const open = (P0) => { P = P0 || (K.cur && K.cur()); if (!P) return; if (open_) return; if (!K.rpgPx) { K.toast && K.toast('Cargando la aventura…'); return; }
    S = st(); if (S.ch && !S.pxv) { S.pxv = 1; } if (S.ch) starter(); // partida del RPG 3D: se sigue desde el mismo capítulo
    open_ = true; wrapBattle(); K.rpgOn = true; K.inLesson = true; document.body.classList.add('kx-game', 'rj-on');
    root = document.createElement('div'); root.className = 'rj-root rj-title'; root.innerHTML = '<canvas class="rj-cv"></canvas><div class="rj-menu"></div>'; document.body.appendChild(root); cv = root.querySelector('canvas');
    titleArt(); portada(); root.onclick = (e) => { const b = e.target.closest('.rj-menu [data-k]'); if (b) act(b.dataset.k); };
    addEventListener('keydown', key); emit('abrir', {}); };
  const close = () => { if (!open_) return; reanudar(); document.querySelector('.rj-options')?.remove(); open_ = false; cancelAnimationFrame(raf); if (cv && cv._fit) removeEventListener('resize', cv._fit); removeEventListener('keydown', key); if (root) root.remove(); root = null; menuBtn(false); document.body.classList.remove('kx-game', 'rj-on'); K.rpgOn = false; K.inLesson = false; save(); emit('cerrar', {}); try { K.MUS && K.MUS.zona(null); } catch (e) { } if (K.toHome) K.toHome(); };
  const key = (e) => { if (padMode !== 'menu') return; const items = [...document.querySelectorAll('.rj-root:last-of-type .rj-item, .rj-root:last-of-type .rj-hero:not([disabled])')].filter(b => b.offsetParent); if (!items.length) return; const i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { (items[(i + 1) % items.length]).focus(); e.preventDefault(); } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { (items[(i - 1 + items.length) % items.length]).focus(); e.preventDefault(); } };

  // control de consola: en el mapa, la pelea y las escenas el control lo leen ellos; en los menús gamepad.js mueve el foco
  (() => { const G = K.games = K.games || {}; const prev = G.GP_HOOK;
    G.GP_HOOK = (gp, k) => { if (!open_) return prev ? prev(gp, k) : false; if (enPausa() || K.rpgM?.mandoDialogo || performance.now() < eatPad) return true; if (padMode === 'mapa' && overMap()) return prev ? prev(gp, k) : false; if (padMode === 'mapa' || padMode === 'pelea' || padMode === 'escena') return true; return prev ? prev(gp, k) : false; }; })();
  // pantallas de K.rpgM (diálogo con botones, tienda, encargos, equipo) abiertas sobre el mapa: tienen su propio .pm-root, sin la ✕ del mapa
  function overMap() { return [...document.querySelectorAll('.pm-root')].some(r => !r.querySelector('.pm-exit') && r.getClientRects().length && r.querySelector('button')); }
  // Navegación fuera del reloj pausado. Un solo flanco por pulsación.
  let botones = 0;
  const leerPausa = () => {
    requestAnimationFrame(leerPausa);
    if (!open_) { botones = 0; return; }
    let ahora = 0;
    for (const gp of navigator.getGamepads?.() || []) {
      if (!gp) continue;
      for (const i of [0, 1, 9, 12, 13, 14, 15]) if (gp.buttons[i]?.pressed || gp.buttons[i]?.value > .5) ahora |= 1 << i;
      if (gp.axes?.[1] < -.6) ahora |= 1 << 12;
      if (gp.axes?.[1] > .6) ahora |= 1 << 13;
      if (gp.axes?.[0] < -.6) ahora |= 1 << 14;
      if (gp.axes?.[0] > .6) ahora |= 1 << 15;
    }
    const nuevo = ahora & ~botones; botones = ahora;
    if (nuevo & (1 << 9)) return pause();
    if (!nuevo || performance.now() < eatPad) return;
    if (!enPausa()) { K.rpgM?.mandoDialogo?.(nuevo); return; }
    if (nuevo & ((1 << 12) | (1 << 14))) seleccionar(-1);
    else if (nuevo & ((1 << 13) | (1 << 15))) seleccionar(1);
    else if (nuevo & 3) {
      if (nuevo & 1) panel.querySelector('button:focus')?.click();
      else reanudar();
    }
  };
  requestAnimationFrame(leerPausa);
  const teclaPausa = e => {
    if (!open_ || document.querySelector('.rj-options')) return;
    const abrir = e.key === 'Escape' || e.key.toLowerCase() === 'p';
    if (!enPausa() && !(abrir && mb && !mb.hidden)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.repeat) return;
    if (abrir) return pause();
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') seleccionar(-1);
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') seleccionar(1);
    if (e.key === 'Enter' || e.key === ' ') panel.querySelector('button:focus')?.click();
  };
  addEventListener('keydown', teclaPausa, true);

  K.rpgJ = Object.assign(K.rpgJ || {}, { open, close, on, emit, musica, CAP_EN: (K.rpgJ && K.rpgJ.CAP_EN) || {}, CAP_PLACE, playChapter, team3, state: () => S, get padMode() { return padMode; }, set padMode(v) { padMode = v; } });
})();
