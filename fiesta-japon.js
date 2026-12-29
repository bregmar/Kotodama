// Kotodama Fiesta Japón: portada y menú propios de la edición solo Fiesta (última en fiesta-japon.html).
(() => {
  const G = K.games, T = K.ini, app = document.getElementById('app'), en = KFJ.en, L = (es, i) => en ? i : es;
  const IDS = ['j1', 'j2', 'j3', 'j4'];
  // En esta edición de prueba todo está abierto y ningún personaje queda apartado para nadie.
  K.tester = () => true; Object.keys(G.PJ_OWNER || {}).forEach(k => { G.PJ_OWNER[k] = 'nadie'; });
  if (en && KFJ.tr) { const di = K.speak; K.speak = (t, l, ...r) => l === 'es' ? di(KFJ.tr(t), 'en', ...r) : di(t, l, ...r); }
  K.load();
  const base = K.blankProfile(K.order()[0]), S = K.state;
  const perfiles = {};
  IDS.forEach((id, i) => {
    const P = perfiles[id] = Object.assign({}, base, S.profiles[id] || {}, { id, name: L('Jugador ', 'Player ') + (i + 1), kid: false, lang: 'ja' });
    P.arena = P.arena || {}; if (!Object.keys(P.arena.coll || {}).length) P.arena.coll = { f1: { sp: window.ARENA.SPECIES[i].id, f: 0, lv: 5, xp: 0, evo: 0, secret: null, ranks: {}, got: K.today(), gid: 'f1' } };
  });
  S.profiles = perfiles; S.current = IDS[0]; K.order = () => IDS.slice();
  const A = window.ARENA; if (A && !A.prac) A.prac = () => 0; if (A && !A.st) A.st = (P) => P.arena;
  K.VER = +((document.querySelector('meta[name=kv]') || {}).content) || 0;
  K.save(IDS[0]);

  const cerrarCapas = () => document.querySelectorAll('.ar-ov,.kfj-op').forEach(o => o.remove());
  const boton = (id, t, s, cls = '') => `<button class="kfj-b ${cls}" id="${id}"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</button>`;
  const mandos = () => { try { return [...(navigator.getGamepads?.() || [])].filter(p => p && p.connected !== false).length; } catch (_) { return 0; } };
  let elegidas = 0; const plazas = () => elegidas || Math.max(1, Math.min(4, mandos()));
  G.FZ_PLAZAS = () => IDS.slice(0, plazas());
  const menu = () => {
    cerrarCapas(); document.body.classList.remove('pz-on'); K.inLesson = false;
    app.innerHTML = T.whoScene() + `<div class="kfj-menu">${T.whoLogo()}
      <div class="kfj-sub">${L('Fiesta Japón', 'Fiesta Japan')}</div>
      <div class="kfj-bs">
        ${boton('fjJ', L('Jugar', 'Play'), L('Tableros de templos y minijuegos', 'Temple boards and minigames'), 'pri')}
        ${boton('fjM', L('Minijuegos', 'Minigames'), L('Elige uno y juega sin tablero', 'Pick one and play without a board'))}
        ${boton('fjC', L('Continuar', 'Continue'), L('Partidas guardadas', 'Saved games'))}
        ${boton('fjN', L('Jugadores', 'Players') + ' · ' + plazas(), L('Personas; las demás plazas son de la compu', 'People; the CPU fills the other seats'))}
        ${boton('fjI', en ? 'Español' : 'English', L('Cambiar el idioma', 'Change language'))}
      </div>
      <div class="kfj-pie">${L('Conecta hasta cuatro mandos', 'Connect up to four controllers')}${K.VER ? ' · ' + K.VER : ''}</div></div>`;
    const P = () => K.cur(), $ = (s) => app.querySelector(s);
    $('#fjJ').onclick = () => { K.sfx.start(); G.fiestaJugar(P()); };
    $('#fjM').onclick = () => { K.sfx.select(); G.fiestaTest(P()); };
    $('#fjC').onclick = () => { K.sfx.select(); K.partidas.screen(P(), 'fz', 'load'); };
    $('#fjN').onclick = () => { elegidas = plazas() % 4 + 1; K.sfx.select(); $('#fjN b').textContent = L('Jugadores', 'Players') + ' · ' + elegidas; };
    $('#fjI').onclick = () => { localStorage.kFjIdioma = en ? 'es' : 'en'; localStorage.kFjVozIni = en ? 'es' : 'en'; location.reload(); };
    K.tv?.mount($('.kfj-pie'));
    document.dispatchEvent(new Event('kfj-menu'));
  };
  K.toHome = G.menu = G.fiestaMenu = menu; K._tab = menu;
  if (localStorage.kFjVozIni && K.VOZ) { K.VOZ.setLang(localStorage.kFjVozIni); localStorage.removeItem('kFjVozIni'); }
  addEventListener('kotodama-pad', () => { const b = app.querySelector('#fjN b'); if (b) b.textContent = L('Jugadores', 'Players') + ' · ' + plazas(); });
  menu();
  // ?auto: arranca sola una partida y pulsa el botón principal del mando cada poco. Sirve para medir la fluidez en un aparato sin tocar nada.
  if (/[?&]auto\b/.test(location.search)) {
    const pulsa = (v) => window.KFJ_MANDOS && KFJ_MANDOS([['Siri Remote', [v, ...Array(16).fill(0)], [0, 0, 0, 0]]]);
    const jugar = () => setInterval(() => { pulsa(1); setTimeout(() => pulsa(0), 160); }, 1500);
    let n = 0; const t = setInterval(() => {
      const q = (x) => document.querySelector(x), ult = q('[data-r]'), b = ult ? q('#go') : q('#go') || q('#ok') || q('#fjJ');
      if (!b) { n = 0; return; } if (++n < 3) return; n = 0; if (ult) { clearInterval(t); setTimeout(jugar, 4000); }
      b.click();
    }, 1000);
  }
  T.press(app, () => { });
})();
