// Kotodama: Academias de juegos (dominó, ajedrez…) con el mismo formato que las lecciones de idioma:
// camino de unidades con 3 lecciones, estrellas, Esencia ✨ para las criaturas y goshuin al sacar 3★ en las 3 lecciones de una unidad.
(() => {
  const { $, $$, esc, sfx } = K;
  const AC = K.academy = { courses: {} };
  const prog = (P, id) => { P.acad = P.acad || {}; return P.acad[id] = P.acad[id] || {}; };
  const key = (u, l) => u + '-' + l;
  const unitDone = (P, c, u) => [0, 1, 2].every(l => (prog(P, c.id)[key(u, l)] || 0) >= 3);
  const opened = (P, c, u, l) => { if ((u === 0 && l === 0) || (K.tester && K.tester(P))) return true; const p = prog(P, c.id); return l > 0 ? (p[key(u, l - 1)] || 0) > 0 : (p[key(u - 1, 2)] || 0) > 0; };
  const masc = (c, mood = 'idle', sz = 86) => window.mascot ? window.mascot(c.masc || 'tanu', mood, sz) : '';
  const ic = (n) => window.KICO ? KICO.svg(n) : '', cIcon = (c) => window.KICO ? KICO.emo(c.icon) : esc(c.icon);
  const ovl = (html, cls = '') => { const o = document.createElement('div'); o.className = 'ar-ov kp ' + cls; o.innerHTML = html; document.body.appendChild(o); return o; };

  // mapa de la academia
  AC.open = (P, id) => {
    const c = AC.courses[id]; if (!c) return K.toast('Pronto'); document.querySelectorAll('.ac-map').forEach(o => o.remove());
    const p = prog(P, id), stars = Object.values(p).reduce((a, b) => a + b, 0), total = c.units.length * 9;
    const ov = ovl(`<div class="ar-sheet ac-map" style="--ac:${c.color}"><div class="row"><button class="btn ghost sm" id="bk">← Volver</button><h2 style="margin:0 0 0 8px">${cIcon(c)} ${esc(c.name)}</h2><span class="pill ac-pill" style="margin-left:auto">${ic('estrella')} ${stars}/${total}</span></div>
      <div class="ac-hero">${masc(c, 'happy', 90)}<p>${c.intro}</p></div>
      ${c.units.map((u, ui) => `<section class="ac-unit ${unitDone(P, c, ui) ? 'done' : ''}"><div class="ac-uh"><span class="ac-k">${esc(u.k)}</span><div><b>Unidad ${ui + 1}: ${esc(u.t)}</b><small>${unitDone(P, c, ui) ? ic('torii') + ' Goshuin conseguido' : ic('torii') + ' 3 estrellas en las 3 lecciones = goshuin'}</small></div></div>
        <div class="ac-nodes">${u.lessons.map((l, li) => { const s = p[key(ui, li)] || 0, op = opened(P, c, ui, li); return `<div class="ac-n"><button class="node ac-node ${op ? '' : 'lock'}" ${op ? `data-l="${ui}-${li}"` : 'disabled'} style="background:${op ? c.color : '#c9c2d6'}"><span>${op ? li + 1 : ic('candado')}</span></button><i class="ac-st">${'★'.repeat(s)}<em>${'★'.repeat(3 - s)}</em></i><div class="ac-lt">${esc(l.t)}</div></div>`; }).join('')}</div></section>`).join('')}
    </div>`, 'sheet');
    $('#bk', ov).onclick = () => { ov.remove(); c.back && c.back(P); };
    $$('[data-l]', ov).forEach(b => b.onclick = () => { sfx.tap(); const [u, l] = b.dataset.l.split('-').map(Number); ov.remove(); lesson(P, c, u, l); });
  };

  // una lección: pasos de explicación y preguntas; las equivocadas se repiten al final
  const lesson = (P, c, ui, li) => {
    const L = c.units[ui].lessons[li], queue = L.steps.map((s, i) => ({ s, i })), total = L.steps.length; let done = 0, miss = 0, firstMiss = new Set(), locked = false;
    const ov = ovl(`<div class="les ac-les" style="--ac:${c.color}"><div class="lbar"><button class="x" id="qx">✕</button><div class="prog"><i id="pb"></i></div><div class="combo">${cIcon(c)}</div></div><div id="qa" class="ac-body"></div></div>`, 'sheet ac-lesson');
    $('#qx', ov).onclick = () => { if (window.confirm('¿Salir de la lección? Perderás el avance de esta lección.')) { ov.remove(); AC.open(P, c.id); } };
    const bar = () => { $('#pb', ov).style.width = (done / (total + firstMiss.size) * 100) + '%'; };
    const next = () => {
      bar(); const it = queue.shift(); if (!it) return finish(); const s = it.s, qa = $('#qa', ov); locked = false;
      const fig = s.fig ? `<div class="ac-fig">${typeof s.fig === 'function' ? s.fig() : s.fig}</div>` : '';
      if (s.k === 'info') {
        qa.innerHTML = `<div class="q"><div class="qhead">${masc(c, 'talk', 80)}<div class="say"><span class="cat">${esc(L.t)}</span>${s.say}</div></div>${fig}<div class="foot"><button class="btn wide" id="go">Continuar</button></div></div>`;
        $('#go', qa).onclick = () => { sfx.tap(); done++; next(); }; s.onShow && s.onShow(qa); return;
      }
      const opts = s.opts.map((o, k) => ({ o, k })); if (!s.keep) opts.sort(() => Math.random() - .5);
      qa.innerHTML = `<div class="q"><div class="qhead">${masc(c, 'idle', 80)}<div class="say"><span class="cat">Pregunta</span>${s.say}</div></div>${fig}
        <div class="opts ${s.wide ? 'one' : ''}">${opts.map(x => `<button class="opt" data-k="${x.k}">${x.o}</button>`).join('')}</div><div class="foot" id="ft"></div></div>`;
      s.onShow && s.onShow(qa);
      $$('[data-k]', qa).forEach(b => b.onclick = () => {
        if (locked) return; locked = true; const good = +b.dataset.k === s.ok; b.classList.add(good ? 'ok' : 'bad');
        if (!good) { const r = qa.querySelector(`[data-k="${s.ok}"]`); r && r.classList.add('ok'); }
        good ? sfx.correct() : sfx.wrong();
        if (!good) { miss++; if (!firstMiss.has(it.i)) { firstMiss.add(it.i); } queue.push(it); } else done++;
        const ft = $('#ft', qa); ft.className = 'foot ' + (good ? 'ok' : 'bad');
        ft.innerHTML = `<div class="fb">${masc(c, good ? 'happy' : 'sad', 56)}<div><div class="t">${good ? pick(['¡Muy bien!', '¡Exacto!', '¡Eso es!', '¡Perfecto!']) : 'Casi… mira por qué'}</div><div class="small">${s.why || ''}</div></div></div><button class="btn wide ${good ? '' : 'red'}" id="go">Continuar</button>`;
        $('#go', ft).onclick = () => { sfx.tap(); next(); };
      });
    };
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const finish = () => {
      const stars = miss === 0 ? 3 : miss === 1 ? 2 : 1, p = prog(P, c.id), k = key(ui, li), before = p[k] || 0; p[k] = Math.max(before, stars);
      const ess = K.essGain ? K.essGain(P, stars > before ? 10 + stars * 6 : 3) : 0;
      const newStamp = !before || before < 3 ? unitDone(P, c, ui) && !(P.stamps || []).some(x => x.cat === c.name + ': ' + c.units[ui].t) : false;
      let stamp = null; if (newStamp) { stamp = { k: c.units[ui].k, t: `${c.name}: ${c.units[ui].t}`, d: `3 estrellas en «${c.units[ui].t}» (${c.name})`, kind: 'unit', cat: c.name + ': ' + c.units[ui].t, game: c.id, n: 1, date: K.today(), sub: c.name }; P.stamps.push(stamp); }
      K.save(P.id); sfx.levelup && sfx.levelup();
      $('#pb', ov).style.width = '100%';
      $('#qa', ov).innerHTML = `<div class="q center ac-end">${masc(c, 'happy', 120)}<h2>¡Lección terminada!</h2><div class="ac-big">${'★'.repeat(stars)}<em>${'★'.repeat(3 - stars)}</em></div>
        <p>${ic('brillo')} <b>+${ess}</b> Esencia para entrenar a tus criaturas${stars > before ? '' : ' (repaso)'}</p>${stamp ? '<p>' + ic('torii') + ' ¡Ganaste un goshuin! Sirve para evolucionar criaturas.</p>' : !unitDone(P, c, ui) ? `<p class="small muted">Saca 3 estrellas en las 3 lecciones de «${esc(c.units[ui].t)}» para ganar su goshuin.</p>` : ''}
        <button class="btn wide" id="go">Continuar</button></div>`;
      $('#go', ov).onclick = () => { ov.remove(); if (stamp && K.showGoshuin) K.showGoshuin(stamp, true, () => AC.open(P, c.id)); else AC.open(P, c.id); };
    };
    next();
  };
  AC._lesson = lesson;

  // ---------- Escuelita de dominó ----------
  const T = (a, b, cls = 'fig') => K.games && K.games.domTile ? K.games.domTile(a, b, cls) : `[${a}|${b}]`;
  const row = (...ts) => `<div class="ac-row">${ts.join('')}</div>`;
  const chain = (list, note) => `<div class="ac-chain">${list.map(([a, b]) => T(a, b)).join('')}</div>${note ? `<div class="small muted center">${note}</div>` : ''}`;
  AC.courses.dom = { id: 'dom', name: 'Escuelita de dominó', icon: '🁫', color: '#a0662f', masc: 'tanu', back: (P) => K.games.dominoMenu(P),
    intro: '¡Hola! Soy Tanu. Te enseño a jugar dominó, solo o en pareja. Cada lección te da Esencia y cada unidad con 3 estrellas, un goshuin.',
    units: [
      { t: 'Las fichas', k: '牌', lessons: [
        { t: 'Conoce las fichas', steps: [
          { k: 'info', say: 'El dominó tiene <b>28 fichas</b>. Cada ficha tiene dos lados con puntos, del 0 (blanco) al 6.', fig: row(T(0, 0), T(1, 3), T(2, 5), T(6, 6)) },
          { k: 'info', say: 'Una ficha con el mismo número en los dos lados es un <b>doble</b>. En México le dicen <b>mula</b>: «la mula de seises».', fig: row(T(3, 3), T(5, 5), T(6, 6)) },
          { k: 'mc', say: '¿Cuántas fichas tiene un dominó doble seis?', opts: ['28', '24', '36', '21'], ok: 0, why: 'Son 28: todas las parejas posibles de 0 a 6.' },
          { k: 'mc', say: '¿Cuál de estas fichas es una mula?', opts: [T(2, 4), T(4, 4), T(1, 6), T(0, 3)], ok: 1, why: 'El 4|4 tiene el mismo número en los dos lados.' },
          { k: 'mc', say: '¿Cómo se llama el lado sin puntos?', opts: ['Blanco', 'Vacío', 'Cero negro', 'Comodín'], ok: 0, why: 'El lado sin puntos es el blanco (vale 0).' }] },
        { t: 'Contar puntos', steps: [
          { k: 'info', say: 'Los <b>puntos</b> de una ficha son la suma de sus dos lados. El 6|4 vale 10.', fig: row(T(4, 6)) },
          { k: 'mc', say: '¿Cuántos puntos vale esta ficha?', fig: row(T(3, 5)), opts: ['8', '7', '9', '15'], ok: 0, why: '3 + 5 = 8.' },
          { k: 'mc', say: '¿Cuánto vale la mula de seises?', fig: row(T(6, 6)), opts: ['12', '6', '36', '10'], ok: 0, why: '6 + 6 = 12. Es la ficha más pesada.' },
          { k: 'mc', say: '¿Cuántos puntos suman estas dos fichas juntas?', fig: row(T(1, 2), T(0, 4)), opts: ['7', '6', '8', '5'], ok: 0, why: '(1 + 2) + (0 + 4) = 7.' },
          { k: 'mc', say: '¿Cuál ficha vale más?', opts: [T(2, 6), T(3, 3), T(1, 5), T(0, 6)], ok: 0, why: '2 + 6 = 8, las otras valen 6.' }] },
        { t: 'Mulas y números', steps: [
          { k: 'info', say: 'Hay <b>7 mulas</b>: de blancos, de unos… hasta de seises. Y cada número aparece en <b>7 fichas</b>.', fig: row(T(0, 0), T(1, 1), T(2, 2), T(3, 3), T(4, 4), T(5, 5), T(6, 6)) },
          { k: 'mc', say: '¿Cuántas mulas hay en el dominó?', opts: ['7', '6', '8', '12'], ok: 0, why: 'Una por cada número del 0 al 6.' },
          { k: 'mc', say: '¿En cuántas fichas aparece el número 3?', opts: ['7', '6', '8', '3'], ok: 0, why: 'El 3 va con 0, 1, 2, 3, 4, 5 y 6: siete fichas.' },
          { k: 'mc', say: 'Si ya salieron 6 fichas con el 2, ¿cuántas con el 2 quedan?', opts: ['1', '0', '2', '7'], ok: 0, why: '7 − 6 = 1. ¡Contar así te ayuda a adivinar!' }] }] },
      { t: 'Cómo se juega', k: '遊', lessons: [
        { t: 'Repartir y salir', steps: [
          { k: 'info', say: 'Se revuelven las fichas boca abajo y cada quien toma <b>7</b>. Con 4 jugadores no sobra ninguna.' },
          { k: 'info', say: 'En la primera mano <b>sale quien tiene la mula de seises</b> y la pone al centro. Después sale quien ganó la mano anterior.', fig: row(T(6, 6)) },
          { k: 'mc', say: '¿Cuántas fichas toma cada jugador?', opts: ['7', '5', '6', '10'], ok: 0 },
          { k: 'mc', say: 'Primera mano: ¿quién sale?', opts: ['Quien tenga la mula de seises', 'El más pequeño', 'Quien tenga más blancos', 'Cualquiera'], ok: 0, wide: true },
          { k: 'mc', say: 'Con 2 o 3 jugadores sobran fichas. ¿Cómo se llaman?', opts: ['El pozo', 'La caja', 'El banco', 'La pila de castigo'], ok: 0, why: 'Las fichas que sobran forman el pozo, y de ahí se roba.' }] },
        { t: 'Empatar las puntas', steps: [
          { k: 'info', say: 'Se juega por turnos. Pones una ficha que tenga el <b>mismo número</b> que una de las dos <b>puntas</b> de la fila.', fig: chain([[6, 6], [6, 3], [3, 1]], 'Las puntas aquí son 6 y 1') },
          { k: 'mc', say: 'Las puntas son 6 y 1. ¿Cuál ficha SÍ puedes jugar?', fig: chain([[6, 6], [6, 3], [3, 1]]), opts: [T(1, 4), T(2, 3), T(0, 5), T(3, 3)], ok: 0, why: 'El 1|4 empata con la punta del 1.' },
          { k: 'mc', say: 'Las puntas son 4 y 2. ¿Cuál NO puedes jugar?', opts: [T(5, 5), T(2, 6), T(4, 0), T(4, 2)], ok: 0, why: 'El 5|5 no tiene ni 4 ni 2.' },
          { k: 'mc', say: 'Juegas el 1|4 en la punta del 1. ¿Cuál es la nueva punta?', fig: chain([[3, 1], [1, 4]]), opts: ['4', '1', '3', '5'], ok: 0, why: 'El 1 queda pegado al 1 y el 4 queda libre.' }] },
        { t: 'Pasar y robar', steps: [
          { k: 'info', say: 'Si no tienes ficha que empate: con 4 jugadores <b>pasas</b> (toc toc en la mesa). Con pozo, <b>robas</b> hasta que puedas jugar.' },
          { k: 'mc', say: 'Juegan 4 y no tienes ficha. ¿Qué haces?', opts: ['Paso', 'Robo del pozo', 'Pongo cualquiera', 'Pierdo la mano'], ok: 0 },
          { k: 'mc', say: 'Juegan 2, no tienes ficha y hay pozo. ¿Qué haces?', opts: ['Robo hasta poder jugar', 'Paso', 'Cambio una ficha', 'Gano'], ok: 0, wide: true },
          { k: 'mc', say: '¿Puedes pasar si tienes una ficha que sí empata?', opts: ['No, tienes que jugar', 'Sí, cuando quieras'], ok: 0, why: 'Si puedes jugar, juegas. Pasar es solo cuando no hay ficha.' }] }] },
      { t: 'Ganar la mano', k: '勝', lessons: [
        { t: '¡Dominó!', steps: [
          { k: 'info', say: 'Quien pone su <b>última ficha</b> grita «¡Dominó!» y gana la mano. Se lleva los puntos de las fichas que les quedaron a los rivales.' },
          { k: 'mc', say: 'Dominaste. A tus rivales les quedan 6|5 y 2|0. ¿Cuántos puntos ganas?', fig: row(T(5, 6), T(0, 2)), opts: ['13', '11', '2', '15'], ok: 0, why: '11 + 2 = 13.' },
          { k: 'mc', say: '¿Qué conviene tirar primero?', opts: ['Las fichas que valen más', 'Los blancos', 'Las que valen menos'], ok: 0, why: 'Si otro domina, cuentan tus puntos: mejor que te queden fichas chiquitas.' }] },
        { t: 'El tranque', steps: [
          { k: 'info', say: 'Si nadie puede jugar, hay <b>tranque</b> (cierre). Gana quien tenga <b>menos puntos</b> en la mano y se lleva los puntos de los rivales.', fig: chain([[5, 5], [5, 2], [2, 2], [2, 5]], 'Ya no hay fichas con 5 ni con 2 en juego') },
          { k: 'mc', say: 'Tranque. Tú tienes 9 puntos, Ian 14 y Daniel 6. ¿Quién gana?', opts: ['Daniel', 'Tú', 'Ian', 'Nadie'], ok: 0, why: 'Daniel tiene menos puntos (6).' },
          { k: 'mc', say: 'Si en un tranque empatan los puntos más bajos…', opts: ['Nadie suma y se juega otra mano', 'Gana el mayor', 'Se repite el tranque'], ok: 0, wide: true }] },
        { t: 'Llegar a 100', steps: [
          { k: 'info', say: 'La partida es de varias manos. Se van sumando los puntos y gana quien llegue primero a la <b>meta</b> (100, 150 o 200).' },
          { k: 'mc', say: 'Llevas 92. Dominas y te dan 11. ¿Qué pasa?', opts: ['¡Ganas la partida!', 'Te pasas y pierdes', 'Sigues jugando'], ok: 0, why: '92 + 11 = 103: llegaste a 100.' },
          { k: 'mc', say: '¿Quién sale en la segunda mano?', opts: ['Quien ganó la mano anterior', 'Quien tenga la mula de seises', 'El que perdió'], ok: 0, wide: true }] }] },
      { t: 'Jugar en pareja', k: '友', lessons: [
        { t: 'Tu pareja', steps: [
          { k: 'info', say: 'Con 4 jugadores se juega en <b>parejas</b>: tu compañero se sienta <b>enfrente</b>. Si cualquiera de los dos domina, gana la pareja.' },
          { k: 'mc', say: '¿Dónde se sienta tu pareja?', opts: ['Enfrente', 'A tu derecha', 'A tu izquierda', 'Donde quiera'], ok: 0 },
          { k: 'mc', say: 'Tu pareja domina. ¿Quién gana los puntos?', opts: ['Los dos (la pareja)', 'Solo tu pareja', 'Nadie'], ok: 0 },
          { k: 'mc', say: 'En pareja no se habla de las fichas. ¿Cómo te «comunicas»?', opts: ['Con las fichas que juegas', 'Con señas', 'Diciendo los números'], ok: 0, why: 'Lo que juegas le dice a tu pareja qué números tienes.' }] },
        { t: 'Ayuda a tu pareja', steps: [
          { k: 'info', say: 'Si tu pareja puso un número, seguramente tiene más de ese número. <b>Déjale abierta</b> esa punta; no la tapes.' , fig: chain([[4, 6], [6, 6], [6, 2]], 'Tu pareja jugó el 6|2: tiene doses') },
          { k: 'mc', say: 'Tu pareja jugó un 2 y la punta es 2. ¿Qué haces si puedes elegir?', opts: ['Juego por la otra punta', 'Tapo el 2', 'Paso'], ok: 0, wide: true, why: 'Así tu pareja puede seguir jugando sus doses.' },
          { k: 'mc', say: 'El rival de tu derecha pasó cuando la punta era 5. ¿Qué sabes?', opts: ['No tiene cincos', 'Tiene muchos cincos', 'Va a dominar'], ok: 0, why: '¡Ponle cincos para que vuelva a pasar!' }] },
        { t: 'Estrategia básica', steps: [
          { k: 'info', say: 'Tres consejos: <b>1)</b> suelta pronto las fichas grandes, <b>2)</b> guarda números variados para no quedarte sin jugada, <b>3)</b> pon los números que tus rivales no tienen.' },
          { k: 'mc', say: 'Tienes 6|6 y 1|0, y los dos se pueden jugar. Al inicio conviene…', fig: row(T(6, 6), T(0, 1)), opts: ['Jugar la mula de seises', 'Jugar el 1|0'], ok: 0, why: 'Así no te quedas con 12 puntos si alguien domina.' },
          { k: 'mc', say: 'Tienes 4|1, 4|3, 4|6 y 2|5. Las puntas son 4 y 5. ¿Cuál juegas?', fig: row(T(1, 4), T(3, 4), T(4, 6), T(2, 5)), opts: [T(2, 5), T(1, 4), T(3, 4)], ok: 0, why: 'Con el 2|5 te quedas con tres cuatros para las siguientes jugadas.' }] }] },
      { t: 'Contar las fichas', k: '数', lessons: [
        { t: 'Siete de cada número', steps: [
          { k: 'info', say: 'El secreto de los buenos jugadores es <b>contar</b>. De cada número hay exactamente <b>7 fichas</b>. Por ejemplo, los cincos: 5|0, 5|1, 5|2, 5|3, 5|4, 5|5 y 5|6.', fig: row(T(0, 5), T(1, 5), T(2, 5), T(3, 5), T(4, 5), T(5, 5), T(5, 6)) },
          { k: 'info', say: 'Cuenta los cincos que ya están en la mesa y los que tienes en la mano. Los que faltan los tienen los demás (o están en el pozo).' },
          { k: 'mc', say: '¿Cuántas fichas tienen el número 3?', fig: row(T(3, 3), T(1, 3), T(3, 6)), opts: ['7', '6', '8'], ok: 0, why: '3|0, 3|1, 3|2, 3|3, 3|4, 3|5 y 3|6: siete.' },
          { k: 'mc', say: 'En la mesa hay 4 fichas con 2 y tú tienes otras 2. ¿Cuántas fichas con 2 faltan por salir?', fig: row(T(2, 2), T(0, 2), T(2, 5), T(2, 6)), opts: ['1', '3', 'Ninguna'], ok: 0, why: '7 − 4 − 2 = 1. Si nadie la ha jugado, alguien la está guardando.' }] },
        { t: 'Lo que dice un «paso»', steps: [
          { k: 'info', say: 'Cuando alguien <b>pasa</b> (o tiene que robar), te está diciendo que <b>no tiene</b> ninguno de los números de las puntas. ¡Anótalo en tu cabeza!' },
          { k: 'mc', say: 'Las puntas eran 4 y 6 y tu rival de la derecha pasó. ¿Qué sabes?', fig: chain([[4, 1], [1, 1], [1, 6]]), opts: ['No tiene cuatros ni seises', 'No tiene unos', 'Tiene la mula de seises'], ok: 0, why: 'Si tuviera un 4 o un 6, lo habría jugado.' },
          { k: 'mc', say: 'Ya sabes que tu rival no tiene cincos. Puedes dejar en la punta un 5 o un 2. ¿Cuál conviene?', fig: row(T(2, 5)), opts: ['Dejar el 5, para que pase otra vez', 'Dejar el 2', 'Da igual'], ok: 0, why: 'Si dejas un número que no tiene, tendrá que pasar o robar.' },
          { k: 'mc', say: 'En pareja: tu compañero pasó con 3 en la punta. ¿Qué haces?', opts: ['Evito dejarle treses', 'Le pongo más treses', 'Paso yo también'], ok: 0, why: 'Ya sabes que no tiene treses: ayúdalo dejándole otros números.' }] },
        { t: 'Contar los puntos', steps: [
          { k: 'info', say: 'Al terminar la mano se cuentan los <b>puntos</b> (los puntitos) de las fichas que quedaron. Quien domina se lleva los puntos de los demás; en pareja, los de la pareja rival.', fig: row(T(6, 6), T(2, 3), T(0, 1)) },
          { k: 'mc', say: 'A tus rivales les quedaron 6|6, 2|3 y 0|1. ¿Cuántos puntos ganas?', fig: row(T(6, 6), T(2, 3), T(0, 1)), opts: ['18', '15', '12'], ok: 0, why: '12 + 5 + 1 = 18.' },
          { k: 'info', say: 'Todo el juego suma <b>168 puntos</b>. Si cuentas lo que hay en la mesa y en tu mano, sabes cuántos puntos tienen los demás. Así decides si conviene trancar.' },
          { k: 'mc', say: 'Hay tranque. Tu pareja tiene 9 puntos y la pareja rival 14. ¿Quién gana la mano?', opts: ['Tu pareja, por tener menos', 'La pareja rival', 'Nadie'], ok: 0, why: 'En el tranque gana quien tiene menos puntos.' }] }] }
    ] };
})();
