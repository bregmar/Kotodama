// fiesta-previa.js — pantalla antes de cada minijuego, estilo fiesta de consola (pedido de Mario 2026-12-20):
// título, miniclip del minijuego (video corto en bucle), «Cómo se juega» paso a paso con el botón dibujado (fiesta-como.js),
// y abajo solo la cara 3D de cada personaje con su «¿Listo?», más «Práctica» y «¡Empezar!».
// fiesta.js (miniIntro) la usa si existe; los ids (#go, #pr, #sk) y data-rd/data-ay no cambian, así gamepad.js y fiesta-live siguen igual.
// localStorage.kFzPrevia = '0' vuelve a la pantalla vieja.
(() => {
  const G = K.games = K.games || {};
  if (localStorage.kFzPrevia === '0') return;
  const BUSTO = 'buda fenix geisha grulla hakuryu inoshishi kappa kitsune kodama komaa komaun monje neko raijin ryu samurai tengu zumian'.split(' ');
  const face = (c, img) => c && c.pj ? (G.FZ_SEL && G.FZ_SEL.bust ? G.FZ_SEL.bust(c.pj) : BUSTO.includes(c.pj) ? 'img/fiesta/pj-busto/' + c.pj + '.webp' : img(c)) : img(c);
  // Solo los bustos del reparto salen por arriba del aro. Las criaturas
  // coleccionables conservan el encuadre de cuerpo entero.
  const busto = c => BUSTO.includes(c?.pj) ? c.pj : '';
  const kind = (tag) => /EQUIPOS/i.test(tag) ? 'Equipos · ' + (tag.match(/\d CONTRA \d/i) || [''])[0].toLowerCase() : /DUELO/i.test(tag) ? 'Duelo' : /PREMIO/i.test(tag) ? 'Premio' : 'Minijuego';
  // Sincronizar por tiempo del medio. Con pausa, repetición y reproducción
  // lenta sigue visible la instrucción del fotograma que está en pantalla.
  const guiar = (o,v,M) => {
    let tomas = G.FZ_ENSAYO?.(M);
    if (!tomas) return;
    const pista = document.createElement('div');
    pista.className = 'fz-mp-pista';
    pista.setAttribute('aria-hidden','true');
    v.after(pista);
    // El jinete del ejemplo se aleja al adelantar a sus rivales. La marca
    // sigue su trayectoria en la película, incluso al ampliar o retroceder.
    const carrera = M === G.FZ_MINI?.caballitos;
    if (!carrera) pista.classList.add('fz-mp-arriba');
    const marca = carrera && document.createElement('div');
    if (marca) {
      marca.className = 'fz-mp-jinete';
      marca.innerHTML = '<svg viewBox="0 0 32 26" aria-hidden="true"><path d="M3 3H29L16 23Z" fill="#ffbd2c" stroke="#522344" stroke-linejoin="round" stroke-width="5"/><path d="M3 3H29L16 23Z" fill="#ffbd2c" stroke="#fff9de" stroke-linejoin="round" stroke-width="2.5"/></svg>';
      v.after(marca);
    }
    const recorrido = [[0,22,40],[10,27,39],[24,29.5,39],[55,31.5,39],[118,32.6,39],
      [128,32.8,34],[139,33,31],[150,33.6,33],[161,35.6,39],[178,38.5,38]];
    let anterior, frame, flechas;
    const pintar = t => {
      let actual = tomas[0];
      for (const toma of tomas) if (t + .001 >= toma.inicio) actual = toma;
      if (anterior !== actual) {
        anterior = actual;
        pista.dataset.estado = actual.estado;
        pista.innerHTML = actual.html;
        flechas = pista.querySelector('.fzm-alterna');
        o.querySelectorAll('.fzm-steps li').forEach((li,i) =>
          li.classList.toggle('fz-mp-paso', i + 1 === actual.paso));
      }
      if (marca) {
        const n = Math.min(t*24,178);
        let i = 1;
        while (i < recorrido.length-1 && n > recorrido[i][0]) i++;
        const [a,x,y] = recorrido[i-1], [b,x2,y2] = recorrido[i];
        const f = (n-a)/(b-a);
        marca.style.transform = `translate(${x+(x2-x)*f}%,${y+(y2-y)*f}%)`;
        // Una entrada cada 13 pasos de 60 Hz, a 24 cuadros/s al arrancar.
        if (flechas) flechas.classList.toggle('derecha', Math.floor((n*2.5-2)/13)%2 === 1);
      }
    };
    const ver = () => pintar(v.currentTime);
    const parar = () => {
      if (frame != null) v.cancelVideoFrameCallback?.(frame);
      frame = null;
    };
    const seguir = () => {
      if (v.paused || frame != null || !v.requestVideoFrameCallback) return;
      frame = v.requestVideoFrameCallback((_,datos) => {
        frame = null;
        pintar(datos.mediaTime);
        seguir();
      });
    };
    if (!v.requestVideoFrameCallback) v.addEventListener('timeupdate', ver);
    v.addEventListener('playing', seguir);
    v.addEventListener('seeked', ver);
    v.addEventListener('pause', parar);
    v.addEventListener('playing', ver);
    return {
      refrescar() { tomas = G.FZ_ENSAYO(M); if (anterior) ver(); },
      ocultar() {
        parar(); anterior = null;
        o.querySelector('.fz-mp-paso')?.classList.remove('fz-mp-paso');
      },
      fin() {
        parar();
        v.removeEventListener('playing', seguir);
        v.removeEventListener('playing', ver);
        v.removeEventListener('pause', parar);
        v.removeEventListener('seeked', ver);
        v.removeEventListener('timeupdate', ver);
      }
    };
  };
  // Solo las personas confirman. Las plazas de la CPU nunca llenan la barra.
  const estadoSalida = modal => {
    const botones = [...modal.querySelectorAll('[data-rd]')];
    const faltan = botones.filter(b => b.getAttribute('aria-pressed') !== 'true');
    const total = botones.length, listos = total - faltan.length;
    const go = modal.querySelector('#go');
    const nombre = faltan[0]?.dataset.jugador;
    go.textContent = !faltan.length ? '¡Empezar!' : total === 1 ? 'Pulsa ¿Listo?' :
      faltan.length === 1 && nombre ? 'Falta ' + nombre : 'Listos ' + listos + ' de ' + total;
    go.style.setProperty('--listos', (total ? 100 * listos / total : 100) + '%');
    go.setAttribute('aria-label', faltan.length ? go.textContent + '. Pendientes: ' +
      faltan.map(b => b.dataset.jugador).join(', ') : go.textContent);
  };
  const P = G.FZ_PREVIA = (M, pl, tag, x) => {
    const { ready, allCpu, head, col, img, esc } = x, R = G.FZ_RITMO, clip = M.clip || (G.FZ_CLIP ? G.FZ_CLIP(M) : ''), test = /PRUEBA/i.test(tag);
    const tp = x.tp, EQ = G.FZ_EQ, tOf = (k) => tp ? (tp.teams[0].includes(k) ? 0 : 1) : -1, ordK = tp ? tp.teams[0].concat(tp.teams[1]) : pl.map((p, k) => k);
    const badge = /<(?:svg|img|span|i)\b/i.test(head) ? head : '';
    const bands = G.FZ_COMO_BANDOS?.(M, tp);
    const player = k => { const p = pl[k]; const h = p.kind === 'human', ay = R && R.can && R.can(p), tt = tOf(k), tq = tt >= 0 && EQ ? ` fq-t" data-tk="${tp.teams[tt].length === 1 ? '独' : EQ.SIDE[tp.cols[tt]].kj}" style="--tc:${EQ.SIDE[tp.cols[tt]].c};--c:${col(p)}` : '';
      return (!bands && tp && k === tp.teams[1][0] ? '<i class="fq-vsdiv">VS</i>' : '') + `<div class="fz-mp-p ${h ? 'hum' : 'cpu'} ${ready[k] ? 'rd' : ''}${tq ? tq : `" style="--c:${col(p)}`}" title="${esc(p.name)}">
        <img class="fz-mp-key" src="${img(p.c)}" alt="" hidden>
        <div class="fz-mp-face" data-busto="${busto(p.c)}">
          <span class="fz-mp-retrato"><img src="${face(p.c, img)}" alt="${esc(p.name)}" draggable="false"></span>
          <i class="fz-mp-ok" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12 4.6 4.5L19 7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></i>
        </div>
        ${bands ? `<span class="fz-bando-name">${esc(p.name)}</span>` : ''}
        ${h ? `<button class="fz-ready ${ready[k] ? 'on' : ''}" data-rd="${k}" data-jugador="${esc(p.name)}" aria-label="Listo, ${esc(p.name)}" aria-pressed="${!!ready[k]}">${ready[k] ? '¡Listo!' : '¿Listo?'}</button>` : '<span class="fz-mp-cpu">CPU</span>'}
        ${ay ? `<button class="fz-ayu fz-mp-ayu ${R.on(p.pid) ? 'on' : ''}" data-ay="${esc(p.pid)}" title="La compu juega un poco más suave">Ayuda: ${R.on(p.pid) ? 'Sí' : 'No'}</button>` : ''}</div>`; };
    const o = document.createElement('div'); o.className = 'ar-ov fz-anim fz-mpov';
    const band = ({side, role, html}) => `
      <section class="fz-bando" data-color="${tp.cols[side]}" aria-label="${role}">
        <header>
          <div class="fz-bando-title"><small>${side ? 'En solitario' : 'En equipo'}</small><b>${role}</b></div>
          <div class="fz-ctl fz-mp-pl">${tp.teams[side].map(player).join('')}</div>
        </header>
        <div class="fz-bando-copy">${html}</div>
      </section>`;
    const instructions = () => bands ? bands.map(band).join('') : `<b class="fz-mp-tt">Cómo se juega</b>${G.FZ_COMO_HTML ? G.FZ_COMO_HTML(M) : `<p>${M.d}</p>`}`;
    const controls = () => bands && !G.FZ_GPFAM?.() ? '<b>Ejemplo de juego</b>' : G.FZ_COMO_CONTROLES ? G.FZ_COMO_CONTROLES(M) : '';
    const refresh = () => {
      const how = o.querySelector('.fz-mp-how'), top = how.scrollTop;
      // No sustituir las fotos y los botones al conectar un mando. Conservan el foco y el estado de cada plaza.
      if (bands) {
        const next = G.FZ_COMO_BANDOS(M, tp);
        how.querySelectorAll('.fz-bando-copy').forEach((el, i) => { el.innerHTML = next[i].html; });
      } else how.innerHTML = instructions();
      how.scrollTop = top;
      o.querySelector('.fz-mp-keys').innerHTML = controls();
      guia?.refrescar();
    };
    o.innerHTML = `<div class="modal fz-mi fz-mp${bands ? ' fz-mp-bandos' : ''}">
      <small class="fz-mp-tag">${test ? 'Prueba · ' : ''}${kind(tag)}${x.premio ? `<span class="fz-mp-premio">Hasta ${x.premio} monedas</span>` : ''}</small>
      <h2 class="fz-mp-h">${badge} <span>${esc(M.n)}</span></h2>
      <div class="fz-mp-body">
        <div class="fz-mp-demo">
          <div class="fz-mp-clip wait">
            ${clip ? `<video muted loop playsinline webkit-playsinline preload="auto" disablepictureinpicture disableremoteplayback aria-label="Demostración de ${esc(M.n)}"></video>` : ''}
            <div class="fz-mp-noclip">
              <strong>Prueba sin perder puntos</strong>
              <span>Elige Practicar para ensayar antes de la partida.</span>
              ${clip ? '<button type="button" class="fz-mp-retry" data-notacto hidden>Ver ejemplo</button>' : ''}
            </div>
            <i class="fz-mp-progress"></i>
          </div>
          <div class="fz-mp-tools">
            <div class="fz-mp-keys">${controls()}</div>
            ${clip ? `<div class="fz-mp-player" role="group" aria-label="Ver el ejemplo" hidden>
              <button type="button" data-film="inicio" aria-label="Ver desde el principio"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 2.3 8M4 4v6h6"/></svg></button>
              <button type="button" data-film="pausa" aria-label="Pausar ejemplo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14m8-14v14"/><path d="M7 5l11 7-11 7z"/></svg></button>
              <button type="button" data-film="lento" aria-label="Cámara lenta" aria-pressed="false">1×</button>
              <button type="button" data-film="ampliar" aria-expanded="false" aria-label="Ampliar ejemplo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg><span>Volver</span></button>
            </div>` : ''}
          </div>
        </div>
        <div class="fz-mp-how">${instructions()}</div>
      </div>
      <div class="fz-mp-foot">
        ${bands ? '' : `<div class="fz-ctl fz-mp-pl">${ordK.map(player).join('')}</div>`}
        <div class="fz-mp-btns"><button class="btn ghost" id="pr" data-tacto="opt">Practicar</button><button class="btn" id="go" data-tacto="ok" aria-live="polite" ${ready.every(v => v) ? '' : 'disabled'}>¡Empezar!</button></div>
      </div>
      ${allCpu ? '<button class="btn ghost fz-skipcpu fz-mp-sk" id="sk">Saltar <small>(solo juega la compu)</small></button>' : ''}
    </div>`;
    // fiesta.js resuelve su promesa con onclick. En la salida se conserva un
    // único destino hasta terminar el fundido, incluso con varios mandos.
    const modal = o.querySelector('.fz-mp');
    estadoSalida(modal);
    modal.addEventListener('click', e => {
      const b = e.target.closest('#pr,#go,#sk');
      if (!b || b.disabled || !b.onclick || modal.classList.contains('fz-mp-out')) return;
      const launch = b.onclick;
      b.onclick = null;
      modal.classList.add('fz-mp-out');
      b.classList.add('fz-mp-picked');
      modal.querySelectorAll('button').forEach(el => { el.disabled = true; });
      const end = () => { if (o.isConnected) launch.call(b, e); };
      setTimeout(end, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 230);
    }, true);
    document.body.appendChild(o);
    addEventListener('kotodama-pad', refresh);
    const v = o.querySelector('video'), cl = o.querySelector('.fz-mp-clip');
    const guia = v && guiar(o,v,M);
    let timer, disposed = false;
    if (v) {
      const retry = cl.querySelector('.fz-mp-retry'), bar = cl.querySelector('.fz-mp-progress');
      const player = o.querySelector('.fz-mp-player');
      const pause = player.querySelector('[data-film="pausa"]');
      const slow = player.querySelector('[data-film="lento"]');
      // El mismo vídeo al ampliar conserva el instante, la pausa y la
      // velocidad. No abrir otro reproductor ni salir de la aplicación en iOS.
      const ampliar = player.querySelector('[data-film="ampliar"]');
      let scroll = 0;
      const cine = on => {
        if (on === modal.classList.contains('fz-mp-cine')) return;
        if (on) scroll = modal.scrollTop;
        modal.classList.toggle('fz-mp-cine',on);
        modal.scrollTop = on ? 0 : scroll;
        ampliar.setAttribute('aria-expanded',String(on));
        ampliar.setAttribute('aria-label',on ? 'Volver a las instrucciones' : 'Ampliar ejemplo');
        if (on) document.addEventListener('keydown', escape);
        else document.removeEventListener('keydown', escape);
      };
      const escape = e => { if (e.key === 'Escape') { e.preventDefault(); cine(false); } };
      ampliar.onclick = () => cine(!modal.classList.contains('fz-mp-cine'));
      v.onclick = () => { if (!player.hidden) ampliar.click(); };
      let attempt = 0, stopped = false;
      const state = paused => {
        stopped = paused;
        pause.classList.toggle('reanudar', paused);
        pause.setAttribute('aria-label', paused ? 'Continuar ejemplo' : 'Pausar ejemplo');
      };
      const fallback = () => {
        if (disposed) return;
        if (attempt > 1) {
          retry.textContent = 'Reintentar';
          cl.querySelector('.fz-mp-noclip span').textContent = 'Si el vídeo no arranca, toca Reintentar o elige Practicar.';
        }
        guia?.ocultar();
        cine(false); clearTimeout(timer); player.hidden = true; retry.hidden = false; cl.classList.add('wait');
      };
      const play = () => {
        if (disposed || document.hidden) return;
        const n = ++attempt;
        clearTimeout(timer); retry.hidden = true;
        timer = setTimeout(fallback, 5000);
        // Safari consulta las propiedades al iniciar la reproducción en línea.
        v.defaultMuted = v.muted = v.playsInline = true;
        try {
          if (!v.getAttribute('src') || v.error) v.src = clip;
          const playing = v.play();
          if (playing) playing.catch(() => { if (n === attempt) fallback(); });
        } catch (e) { fallback(); }
      };
      v.addEventListener('playing', () => {
        if (disposed || stopped || document.hidden) { v.pause(); return; }
        clearTimeout(timer); cl.classList.remove('wait'); retry.hidden = true; player.hidden = false;
      });
      v.addEventListener('timeupdate', () => {
        if (v.duration > 0) bar.style.transform = `scaleX(${v.currentTime / v.duration})`;
      });
      v.addEventListener('error', fallback);
      // La velocidad solo afecta a este vídeo, nunca al tiempo de la partida.
      pause.onclick = () => {
        state(!stopped);
        if (stopped) { ++attempt; clearTimeout(timer); v.pause(); }
        else play();
      };
      player.querySelector('[data-film="inicio"]').onclick = () => {
        v.currentTime = 0;
        if (v.paused) { state(false); play(); }
      };
      slow.onclick = () => {
        const rate = v.playbackRate === 1 ? .5 : 1;
        v.playbackRate = rate;
        slow.textContent = rate === 1 ? '1×' : '½×';
        slow.setAttribute('aria-pressed', String(rate !== 1));
      };
      // tacto.js trata play() como audio, aunque la película esté silenciada.
      retry.onclick = () => { K.tacto?.play('game'); state(false); play(); };
      const visibility = () => {
        if (document.hidden) { ++attempt; clearTimeout(timer); v.pause(); }
        else {
          // Espera al reloj del juego. Safari puede haber parado el vídeo antes
          // del evento y la pausa manual del ejemplo se debe respetar.
          setTimeout(() => { if (!disposed && !stopped && v.paused && retry.hidden) play(); }, 0);
        }
      };
      document.addEventListener('visibilitychange', visibility);
      // Al cerrar se libera el decodificador y se evita que una promesa tardía lo reactive.
      new MutationObserver((_, ob) => {
        if (o.isConnected) return;
        disposed = true; guia?.fin(); ob.disconnect(); clearTimeout(timer);
        document.removeEventListener('visibilitychange', visibility);
        document.removeEventListener('keydown', escape);
        removeEventListener('kotodama-pad', refresh);
        v.pause(); v.removeAttribute('src'); v.load();
      }).observe(document.body, { childList: true });
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) fallback();
      else play();
    } else {
      new MutationObserver((_, ob) => {
        if (!o.isConnected) { ob.disconnect(); removeEventListener('kotodama-pad', refresh); }
      }).observe(document.body, { childList: true });
    }
    return o;
  };
  P.ready = (b, on) => {
    b.setAttribute('aria-pressed', String(on));
    const modal = b.closest('.fz-mp');
    if (modal) estadoSalida(modal);
    b.textContent = on ? '¡Listo!' : '¿Listo?'; const c = b.closest('.fz-mp-p'); if (c) { c.classList.toggle('rd', on); if (on) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); } } };
})();
