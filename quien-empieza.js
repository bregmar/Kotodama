// ¿Quién empieza? (Mario, 2026-12-20): «Al iniciar el juego siempre inicia el Jugador 1, debe empezar el que haya practicado
// más ese día y si están iguales, al azar, no siempre el mismo». La práctica es el tiempo efectivo de hoy (P.days[hoy].eff, en
// segundos; se compara en minutos enteros, que es lo que se ve). Empate = al azar entre los empatados. La compu va siempre al final.
// K.QE.order(rows) → { ord, why, tied, mins }   ·   K.QE.show(rows, res, opt) → Promise (cinemática corta, sin emojis)
(() => {
  const QE = K.QE = {};
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // minutos de práctica efectiva de hoy de un perfil
  QE.mins = (pid) => { const P = pid && K.state && K.state.profiles && K.state.profiles[pid]; if (!P) return 0; const D = (P.days || {})[K.today()]; return D ? Math.floor(Math.max(D.eff || 0, 0) / 60) : 0; };
  // rows: [{ pid?, cpu? }] en el orden de los asientos. Devuelve el orden de turnos (índices de rows).
  QE.order = (rows) => {
    const mins = rows.map(r => r.cpu || !r.pid ? -1 : QE.mins(r.pid));
    const hum = rows.map((r, i) => i).filter(i => mins[i] >= 0), cpu = shuffle(rows.map((r, i) => i).filter(i => mins[i] < 0));
    const byM = {}; hum.forEach(i => { (byM[mins[i]] = byM[mins[i]] || []).push(i); });
    const ord = Object.keys(byM).map(Number).sort((a, b) => b - a).flatMap(m => shuffle(byM[m])).concat(cpu);
    const top = hum.length ? Math.max(...hum.map(i => mins[i])) : 0, tied = hum.filter(i => mins[i] === top);
    const why = !hum.length ? 'cpu' : hum.length === 1 ? 'solo' : tied.length > 1 ? (top > 0 ? 'empate' : 'nadie') : 'mas';
    return { ord, why, tied, mins, top };
  };
  QE.line = (rows, r) => { const w = rows[r.ord[0]], n = esc(w && w.name), m = r.top;
    return r.why === 'mas' ? `${n} practicó <b>${m} min</b> hoy, más que nadie`
      : r.why === 'empate' ? `Empate a <b>${m} min</b> de práctica: lo decidió la suerte`
      : r.why === 'nadie' ? 'Nadie ha practicado hoy: lo decidió la suerte'
      : r.why === 'solo' ? (m > 0 ? `Practicó <b>${m} min</b> hoy` : 'Las personas van antes que la compu')
      : 'Lo decidió la suerte'; };

  // ---------- sonido suave ----------
  let ac = null; const tone = (f, t0, d, type = 'triangle', v = .06) => { if (K.sfx && K.sfx.on === false) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime + t0, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .05); } catch (e) { } };
  const tick = (k) => tone(880 + (k % 2) * 220, 0, .07, 'square', .03);
  const fan = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .4, 'triangle', .07));

  // ---------- estilos ----------
  const css = `
.qe{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:max(16px,env(safe-area-inset-top)) 14px max(16px,env(safe-area-inset-bottom));background:radial-gradient(120% 80% at 50% 40%,rgba(52,24,10,.93),rgba(8,6,18,.98));-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);font-family:inherit;opacity:0;transition:opacity .35s}
.qe.on{opacity:1}.qe.out{opacity:0;transition:opacity .3s}
.qe-box{position:relative;width:min(760px,100%);text-align:center;color:#fff}
.qe-rays{position:absolute;left:50%;top:46%;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;pointer-events:none;opacity:0;background:repeating-conic-gradient(from 0deg,rgba(255,214,120,.13) 0 6deg,transparent 6deg 18deg);animation:qeSpin 30s linear infinite;transition:opacity .6s;-webkit-mask:radial-gradient(circle,#000 8%,transparent 55%);mask:radial-gradient(circle,#000 8%,transparent 55%)}
.qe.win .qe-rays{opacity:1}
@keyframes qeSpin{to{transform:rotate(360deg)}}
.qe-k{font-size:13px;letter-spacing:.32em;color:#f6d58a;font-weight:800;text-transform:uppercase;opacity:.9}
.qe-h{margin:4px 0 2px;font-size:clamp(28px,6vw,46px);font-weight:900;line-height:1.05;background:linear-gradient(#fff6d8,#f2c14e 55%,#c98a1c);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 rgba(90,40,0,.55))}
.qe-s{font-size:clamp(14px,2.6vw,17px);opacity:.85;margin-bottom:clamp(14px,3vh,26px)}
.qe-row{display:flex;justify-content:center;gap:34px clamp(8px,2.2vw,18px);flex-wrap:wrap;padding-top:24px}
.qe-c{--c:#f2c14e;position:relative;width:clamp(124px,21vw,160px);padding:14px 10px 12px;border-radius:22px;background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.04));border:2px solid rgba(255,255,255,.14);box-shadow:0 10px 30px rgba(0,0,0,.35);transform:translateY(24px) scale(.92);opacity:0;transition:transform .45s cubic-bezier(.2,1.4,.4,1),opacity .35s,border-color .2s,box-shadow .2s,filter .3s}
.qe-c.in{transform:none;opacity:1}
.qe-c.hi{border-color:#ffe08a;box-shadow:0 0 0 3px rgba(255,224,138,.35),0 0 34px rgba(255,200,80,.55)}
.qe-c.lose{filter:saturate(.55) brightness(.75);transform:scale(.94)}
.qe-c.won{border-color:#ffe08a;transform:translateY(-10px) scale(1.1);box-shadow:0 0 0 4px rgba(255,224,138,.5),0 0 60px rgba(255,196,60,.75);z-index:2}
.qe-p{width:clamp(66px,12vw,88px);height:clamp(66px,12vw,88px);margin:0 auto 8px;border-radius:50%;background:#1d1830 center/cover no-repeat;border:4px solid var(--c);box-shadow:inset 0 0 0 3px rgba(0,0,0,.25),0 4px 12px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:20px;color:#fff;letter-spacing:.05em}
.qe-n{font-weight:900;font-size:clamp(15px,2.6vw,18px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.qe-bar{height:10px;margin:8px 4px 4px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden}
.qe-bar i{display:block;height:100%;width:0;border-radius:6px;background:linear-gradient(90deg,#ffd36b,#ff9f3d);transition:width 1.1s cubic-bezier(.2,.8,.2,1)}
.qe-m{font-size:14px;font-weight:800;color:#ffe3a3}.qe-m small{font-weight:700;opacity:.75}
.qe-cpu .qe-bar{visibility:hidden}.qe-cpu .qe-m{color:#c9c3dd;font-weight:700}
.qe-o{position:absolute;top:-12px;left:50%;transform:translateX(-50%) scale(0);min-width:40px;padding:3px 10px;border-radius:12px;background:linear-gradient(#fff3c4,#e9b23a);color:#5a2c00;font-weight:900;font-size:15px;box-shadow:0 3px 0 #9a5a0a,0 6px 14px rgba(0,0,0,.4);transition:transform .35s cubic-bezier(.2,1.6,.4,1)}
.qe-o.in{transform:translateX(-50%) scale(1)}
.qe-crown{position:absolute;top:-34px;left:50%;width:46px;height:30px;margin-left:-23px;opacity:0;transform:translateY(10px) scale(.6);transition:all .45s cubic-bezier(.2,1.6,.4,1)}
.qe-c.won .qe-crown{opacity:1;transform:none}.qe-c.won .qe-o{top:auto;bottom:-14px}
.qe-msg{min-height:58px;margin-top:clamp(16px,3.4vh,28px);opacity:0;transform:translateY(10px);transition:all .45s}
.qe-msg.in{opacity:1;transform:none}
.qe-msg b.qe-big{display:block;font-size:clamp(24px,5vw,36px);font-weight:900;color:#fff;text-shadow:0 3px 0 rgba(0,0,0,.4)}
.qe-msg span{font-size:clamp(14px,2.6vw,17px);opacity:.92}.qe-msg span b{color:#ffd76b}
.qe-go{margin-top:16px;opacity:0;pointer-events:none;transition:opacity .35s}.qe-go.in{opacity:1;pointer-events:auto}
@media (max-height:520px){.qe-s{margin-bottom:8px}.qe-p{width:54px;height:54px}.qe-msg{margin-top:10px;min-height:0}.qe-go{margin-top:8px}}
`;
  const addCss = () => { if (document.getElementById('qe-css')) return; const s = document.createElement('style'); s.id = 'qe-css'; s.textContent = css; document.head.appendChild(s); };
  const CROWN = '<svg class="qe-crown" viewBox="0 0 46 30"><path d="M3 26 6 7l10 9 7-13 7 13 10-9 3 19z" fill="#f6c342" stroke="#8a5300" stroke-width="2" stroke-linejoin="round"/><circle cx="23" cy="17" r="3" fill="#d6283b"/><circle cx="12" cy="20" r="2" fill="#2a7de1"/><circle cx="34" cy="20" r="2" fill="#2a7de1"/></svg>';
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const ORD = ['1.º', '2.º', '3.º', '4.º', '5.º', '6.º', '7.º', '8.º'];

  // rows: [{ name, img?, color?, cpu?, pid? }]; res: de QE.order; opt: { game: 'la Fiesta', all: true (mostrar el orden completo) }
  QE.show = (rows, res, opt = {}) => new Promise((done) => {
    addCss(); if (!rows.length) return done();
    const o = document.createElement('div'); o.className = 'qe';
    o.innerHTML = `<div class="qe-rays"></div><div class="qe-box"><div class="qe-k">${esc(opt.game || 'Nueva partida')}</div><div class="qe-h">¿Quién empieza?</div><div class="qe-s">Empieza quien más practicó hoy</div>
      <div class="qe-row">${rows.map((r, i) => `<div class="qe-c${r.cpu ? ' qe-cpu' : ''}" style="--c:${r.color || '#f2c14e'}" data-i="${i}">${CROWN}<span class="qe-o"></span><div class="qe-p" style="${r.img ? `background-image:url('${String(r.img).replace(/'/g, '%27')}')` : ''}">${r.img ? '' : r.cpu ? 'CPU' : esc(String(r.name || '?').slice(0, 1))}</div><div class="qe-n">${esc(r.name)}</div><div class="qe-bar"><i></i></div><div class="qe-m">${r.cpu ? 'Compu' : '<b>0</b> <small>min hoy</small>'}</div></div>`).join('')}</div>
      <div class="qe-msg"></div><button class="btn gold qe-go">¡A jugar!</button></div>`;
    document.body.appendChild(o); requestAnimationFrame(() => o.classList.add('on'));
    const cards = [...o.querySelectorAll('.qe-c')], first = res.ord[0];
    let closed = false; const close = () => { if (closed) return; closed = true; clearTimeout(auto); o.classList.add('out'); setTimeout(() => { o.remove(); done(); }, 300); };
    const go = o.querySelector('.qe-go'); go.onclick = () => { K.sfx && K.sfx.tap && K.sfx.tap(); close(); };
    let auto = 0;
    (async () => {
      for (const [k, c] of cards.entries()) { await wait(k ? 110 : 250); c.classList.add('in'); tone(520 + k * 90, 0, .12, 'triangle', .04); }
      await wait(350);
      const mx = Math.max(1, ...res.mins); // barras y minutos que suben contando
      cards.forEach((c, i) => { if (res.mins[i] < 0) return; c.querySelector('.qe-bar i').style.width = (res.mins[i] > 0 ? Math.max(8, res.mins[i] / mx * 100) : 0) + '%'; });
      const t0 = performance.now(); await new Promise(r => { const f = () => { const p = Math.min(1, (performance.now() - t0) / 1100), e = 1 - Math.pow(1 - p, 3);
        cards.forEach((c, i) => { if (res.mins[i] >= 0) c.querySelector('.qe-m b').textContent = Math.round(res.mins[i] * e); }); if (p < 1 && !closed) requestAnimationFrame(f); else r(); }; f(); });
      if (closed) return; await wait(250);
      // empate: la luz salta entre los empatados y se detiene en el elegido
      if (res.tied.length > 1) { const T = res.tied, land = T.indexOf(first), steps = T.length * 4 + ((land - 0 + T.length) % T.length); let d = 70;
        for (let s = 0; s <= steps && !closed; s++) { cards.forEach(c => c.classList.remove('hi')); cards[T[s % T.length]].classList.add('hi'); tick(s); await wait(d); d = Math.min(360, d * 1.11); }
        cards.forEach(c => c.classList.remove('hi')); }
      if (closed) return;
      cards.forEach((c, i) => c.classList.toggle(i === first ? 'won' : 'lose', true)); o.classList.add('win'); fan();
      const msg = o.querySelector('.qe-msg'); msg.innerHTML = `<b class="qe-big">¡Empieza ${esc(rows[first].name)}!</b><span>${QE.line(rows, res)}</span>`; msg.classList.add('in');
      await wait(650); if (closed) return;
      if (opt.all !== false && rows.length > 2) { cards.forEach(c => c.classList.remove('lose')); for (const [k, i] of res.ord.entries()) { const b = cards[i].querySelector('.qe-o'); b.textContent = ORD[k]; b.classList.add('in'); tone(660 + k * 110, 0, .1, 'triangle', .04); await wait(170); } }
      else { const b = cards[first].querySelector('.qe-o'); b.textContent = ORD[0]; b.classList.add('in'); }
      go.classList.add('in'); try { go.focus({ preventScroll: true }); } catch (e) { }
      auto = setTimeout(close, opt.auto || 9000); // si nadie toca, sigue solo
    })().catch(e => { console.warn('qe', e); close(); });
  });
  // atajo: ordena y muestra; devuelve el orden
  QE.run = async (rows, opt = {}) => { const res = QE.order(rows); try { if (!opt.silent) await QE.show(rows, res, opt); } catch (e) { console.warn('qe', e); } return res; };
})();
