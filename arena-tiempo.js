// arena-tiempo.js — «Golpe a tiempo» en las batallas de la Arena (pedido de Mario 2026-12-18: «que el juego principal sea más divertido»).
// Antes de cada ataque sale un aro que se cierra sobre la criatura:
//   tu ataque  → toca cuando el aro toque el círculo: PERFECTO = +25 % de daño, no falla y +1 Ki · BIEN = +10 %
//   ataque rival → «¡Cúbrete!»: PERFECTO = recibes 45 % menos · BIEN = 20 % menos
// Se toca la pantalla, la barra espaciadora o cualquier botón del control (A B X Y, L R, ZL ZR).
// Racha de perfectos con notas que suben. En peleas en vivo no sale (cada aparato calcula la misma pelea).
// Al final: 1 a 3 estrellas por batalla (ganar · sin perder criaturas · 3 perfectos) y XP extra; la mejor se guarda por entrenador.
(() => {
  const A = window.ARENA; if (!A) return;
  const $ = (s, el = document) => el.querySelector(s);
  const tone = (...a) => { try { if (K.sfx && K.sfx.on === false) return; K.tone && K.tone(...a); } catch (e) { } };
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1568];
  let streak = 0;

  const css = `
.ar-tml{position:absolute;inset:0;z-index:60;touch-action:none;-webkit-tap-highlight-color:transparent}
.ar-tm{position:absolute;z-index:61;width:0;height:0;pointer-events:none;--c:#ffcf4a;--c2:#ff8a1f}
.ar-tm.grd{--c:#7fe3ff;--c2:#2f7bff}
.ar-tm .tm-t,.ar-tm .tm-o{position:absolute;left:0;top:0;width:var(--d,128px);height:var(--d,128px);border-radius:50%;transform:translate(-50%,-50%)}
.ar-tm .tm-t{background:radial-gradient(circle,#0000 52%,color-mix(in srgb,var(--c2) 30%,#0000) 62%,#0000 64%),radial-gradient(circle,#0b0f2a55 0,#0b0f2a22 60%,#0000 70%);
  box-shadow:0 0 0 3px #fff,0 0 0 7px var(--c),0 0 0 9px color-mix(in srgb,var(--c2) 80%,#000),0 0 26px 8px color-mix(in srgb,var(--c) 55%,#0000);animation:tmIn .25s cubic-bezier(.2,1.6,.4,1) both}
.ar-tm .tm-o{border:6px solid var(--c);box-shadow:0 0 18px color-mix(in srgb,var(--c) 80%,#0000),inset 0 0 14px color-mix(in srgb,var(--c) 60%,#0000);opacity:0;will-change:transform}
.ar-tm .tm-l{position:absolute;left:0;top:0;transform:translate(-50%,-50%);font-weight:900;font-size:22px;letter-spacing:.5px;color:#fff;white-space:nowrap;
  text-shadow:0 2px 0 color-mix(in srgb,var(--c2) 70%,#000),0 0 10px #0009;animation:tmBeat .5s ease-in-out infinite alternate}
.ar-tm .tm-h{position:absolute;left:0;top:calc(var(--d,128px)/2 + 18px);transform:translateX(-50%);white-space:nowrap;font-weight:800;font-size:14px;padding:5px 12px;border-radius:999px;
  background:linear-gradient(#1b1440ee,#0d0a26ee);border:1.5px solid color-mix(in srgb,var(--c) 70%,#fff);color:#fff;box-shadow:0 4px 12px #0007}
.ar-tm.done .tm-o{opacity:0!important;transition:opacity .12s}
.ar-tm.done .tm-l,.ar-tm.done .tm-h{display:none}
.ar-tm.done .tm-t{animation:tmOut .5s ease-out forwards}
.ar-tm .tm-r{position:absolute;left:0;top:0;transform:translate(-50%,-50%) scale(.4);font-weight:900;font-style:italic;white-space:nowrap;font-size:40px;letter-spacing:1px;opacity:0;
  -webkit-text-stroke:2px #3a1500;paint-order:stroke fill;text-shadow:0 4px 0 #3a1500,0 0 22px #ffd45acc;animation:tmPop .75s cubic-bezier(.2,1.7,.35,1) forwards}
.ar-tm .tm-r small{display:block;text-align:center;font-size:20px;font-style:normal;margin-top:-4px}
.ar-tm.q-p .tm-r{background:linear-gradient(#fffbe0,#ffd24a 45%,#ff9b12);-webkit-background-clip:text;background-clip:text;color:transparent}
.ar-tm.grd.q-p .tm-r{background:linear-gradient(#ffffff,#9cf0ff 45%,#3a8cff);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-stroke-color:#06244d;text-shadow:0 4px 0 #06244d,0 0 22px #7fe3ffcc}
.ar-tm.q-g .tm-r{color:#fff;font-size:32px;-webkit-text-stroke-color:#0b2a5c;text-shadow:0 3px 0 #0b2a5c,0 0 16px #7fc8ffaa}
.ar-tm.q-e .tm-r,.ar-tm.q-l .tm-r{color:#e8e4f6;font-size:24px;-webkit-text-stroke-color:#2a2440;text-shadow:0 3px 0 #2a2440}
.ar-tm .tm-sp{position:absolute;left:0;top:0;width:10px;height:10px;margin:-5px;border-radius:2px;background:var(--c);transform:rotate(45deg);box-shadow:0 0 8px var(--c);animation:tmSp .7s ease-out forwards}
@keyframes tmIn{from{transform:translate(-50%,-50%) scale(.2);opacity:0}to{transform:translate(-50%,-50%) scale(1);opacity:1}}
@keyframes tmOut{0%{transform:translate(-50%,-50%) scale(1);opacity:1}100%{transform:translate(-50%,-50%) scale(1.7);opacity:0}}
@keyframes tmBeat{from{transform:translate(-50%,-50%) scale(1)}to{transform:translate(-50%,-50%) scale(1.1)}}
@keyframes tmPop{0%{transform:translate(-50%,-50%) scale(.4);opacity:0}25%{opacity:1}55%{transform:translate(-50%,-110%) scale(1.15)}100%{transform:translate(-50%,-130%) scale(1);opacity:1}}
@keyframes tmSp{to{transform:translate(var(--x),var(--y)) rotate(200deg) scale(.2);opacity:0}}
.ar-res .ar-stars{display:flex;justify-content:center;gap:10px;margin:2px 0 8px}
.ar-res .ar-stars i{width:54px;height:54px;display:block;opacity:0;transform:scale(.2) rotate(-40deg);animation:stIn .55s cubic-bezier(.2,1.8,.35,1) forwards}
.ar-res .ar-stars i:nth-child(2){width:66px;height:66px;margin-top:-10px}
.ar-res .ar-stars i svg{width:100%;height:100%;display:block;filter:drop-shadow(0 3px 0 #0006)}
.ar-res .ar-stars i.off svg{filter:grayscale(1) brightness(.45)}
.ar-res .ar-stl{display:flex;flex-direction:column;gap:3px;margin:0 auto 10px;max-width:300px;font-size:13px;text-align:left}
.ar-res .ar-stl span{display:flex;align-items:center;gap:6px;opacity:.55}.ar-res .ar-stl span.ok{opacity:1}
.ar-res .ar-stl span b{width:16px;height:16px;flex:0 0 16px;border-radius:50%;background:#ffffff22;display:grid;place-items:center}
.ar-res .ar-stl span.ok b{background:linear-gradient(#ffe98a,#e3a21a);box-shadow:0 0 6px #ffd45a}
.ar-res .ar-stl span.ok b::after{content:"";width:6px;height:3px;border:2px solid #4a2a00;border-top:0;border-right:0;transform:rotate(-45deg) translate(1px,-1px)}
.ar-res .ar-stnew{display:inline-block;margin:-2px 0 8px;font-weight:900;font-size:13px;padding:3px 12px;border-radius:999px;background:linear-gradient(90deg,#ffcf4a,#ff8a1f);color:#3a1500;animation:tmBeat .6s ease-in-out infinite alternate}
@keyframes stIn{to{opacity:1;transform:scale(1) rotate(0)}}
.ar-tr .ar-trst{position:absolute;top:-7px;left:50%;transform:translateX(-50%);display:flex;gap:0;pointer-events:none}
.ar-tr .ar-trst svg{width:15px;height:15px;filter:drop-shadow(0 1px 0 #0007)}
.ar-tr .ar-trst svg.off{filter:grayscale(1) brightness(.6) drop-shadow(0 1px 0 #0007);opacity:.8}
.ar-tr.won.st i{display:none}
@media (max-width:560px){.ar-tm{--d:104px}.ar-tm .tm-r{font-size:32px}.ar-tm .tm-l{font-size:18px}.ar-tm .tm-h{font-size:12px}}
@media (prefers-reduced-motion:reduce){.ar-tm .tm-l{animation:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // estrella dorada dibujada (sin emojis)
  let sid = 0;
  const star = (on = true) => { const id = 'arst' + (++sid); return `<svg viewBox="0 0 48 48" class="${on ? '' : 'off'}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7c2"/><stop offset=".45" stop-color="#ffd24a"/><stop offset="1" stop-color="#e08a0b"/></linearGradient></defs><path d="M24 3.5l6.1 12.9 14.1 1.8-10.4 9.8 2.7 14L24 35.1 11.5 42l2.7-14L3.8 18.2l14.1-1.8z" fill="url(#${id})" stroke="#7a4300" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 9l4.3 9.2 9.6 1.3" fill="none" stroke="#fffbe6" stroke-width="2" stroke-linecap="round" opacity=".8"/></svg>`; };

  const sparks = (el, n) => { for (let k = 0; k < n; k++) { const s = document.createElement('i'); s.className = 'tm-sp'; const a = k / n * Math.PI * 2 + Math.random() * .4, r = 70 + Math.random() * 60; s.style.setProperty('--x', Math.cos(a) * r + 'px'); s.style.setProperty('--y', Math.sin(a) * r + 'px'); el.appendChild(s); } };

  const sound = (q, kind) => {
    if (q === 'p') { const b = Math.min(streak - 1, PENTA.length - 3); [0, 1, 2].forEach(k => tone(PENTA[Math.max(0, b) + k] * (kind === 'grd' ? .75 : 1), k * .055, .22, 'triangle', .14)); tone(PENTA[Math.max(0, b) + 2] * 2, .17, .35, 'sine', .06); try { navigator.vibrate && navigator.vibrate([18, 30, 22]); } catch (e) { } }
    else if (q === 'g') { tone(kind === 'grd' ? 520 : 660, 0, .18, 'triangle', .12); tone(kind === 'grd' ? 780 : 990, .06, .2, 'sine', .07); try { navigator.vibrate && navigator.vibrate(14); } catch (e) { } }
    else if (q === 'e') { tone(200, 0, .18, 'sine', .12, 140); }
  };

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ring = (o) => new Promise(res => {
    const host = $('.ar-bt'); if (!host) return res(null);
    const kind = o.kind === 'grd' ? 'grd' : 'atk', D = o.ms || 950, PW = o.pw || 110, GW = o.gw || 260, LEAD = 260;
    const el = document.createElement('div'); el.className = 'ar-tm ' + kind;
    // siempre al centro de la arena: la cámara se mueve en los ataques y así el aro nunca salta de lugar
    el.style.left = innerWidth / 2 + 'px'; el.style.top = clamp(innerHeight * .4, 120, innerHeight - 260) + 'px';
    const n = +(localStorage.kTmN || 0);
    const hint = n < 4 ? (kind === 'grd' ? 'Toca cuando el aro toque el círculo para cubrirte' : 'Toca cuando el aro toque el círculo') : '';
    el.innerHTML = `<div class="tm-t"></div><div class="tm-o"></div><div class="tm-l">${kind === 'grd' ? '¡Cúbrete!' : '¡Ahora!'}</div>${hint ? `<div class="tm-h">${hint}</div>` : ''}`;
    const layer = document.createElement('div'); layer.className = 'ar-tml';
    host.append(layer, el);
    const outer = $('.tm-o', el), t0 = performance.now() + LEAD;
    let done = false, raf = 0, padPrev = null;
    const kd = (e) => { if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); press(); } };
    const finish = (q) => {
      if (done) return; done = true; cancelAnimationFrame(raf); removeEventListener('keydown', kd, true); layer.remove();
      if (q === 'p') streak++; else streak = 0;
      if (q === 'p' || q === 'g') { try { localStorage.kTmN = n + 1; } catch (e) { } }
      el.classList.add('done', 'q-' + (q || 'l'));
      const txt = q === 'p' ? (kind === 'grd' ? '¡BLOQUEO!' : '¡PERFECTO!') + (streak >= 2 ? `<small>Racha ×${streak}</small>` : '') : q === 'g' ? '¡BIEN!' : q === 'e' ? 'Muy pronto' : kind === 'grd' ? '' : '';
      if (txt) { const r = document.createElement('div'); r.className = 'tm-r'; r.innerHTML = txt; el.appendChild(r); }
      if (q === 'p') sparks(el, 14); else if (q === 'g') sparks(el, 6);
      sound(q, kind);
      setTimeout(() => el.remove(), q ? 950 : 450);
      setTimeout(() => res(q || null), q === 'p' ? 420 : q ? 330 : 120);
    };
    const press = () => { if (done) return; const now = performance.now(); if (now < t0 - 120) return; const dt = now - (t0 + D), ad = Math.abs(dt); finish(ad <= PW ? 'p' : ad <= GW ? 'g' : dt < 0 ? 'e' : null); };
    layer.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); press(); });
    addEventListener('keydown', kd, true);
    const frame = (now) => {
      if (done) return;
      const k = (now - t0) / D, s = k < 0 ? 2.7 : 2.7 - 1.7 * Math.min(k, 1.35);
      outer.style.transform = `translate(-50%,-50%) scale(${s})`; outer.style.opacity = k < 0 ? Math.max(0, 1 + k * D / LEAD) : Math.max(0, 1 - Math.max(0, k - 1) * 4);
      const ad = Math.abs(now - (t0 + D)); outer.style.borderColor = ad <= PW ? '#ffffff' : '';
      const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
      const any = pads.some(p => [0, 1, 2, 3, 4, 5, 6, 7].some(i => p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > .5)));
      if (padPrev === null) padPrev = any; else { if (any && !padPrev) press(); padPrev = any; }
      if (!done && now > t0 + D + GW) return finish(null);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  });

  // estrellas de la batalla: [ganar, sin perder criaturas, 3 perfectos]
  const starsOf = (win, B) => { const t = B.tm || {}; const lost = B.sides[0].mons.some(m => m.hp <= 0); return [!!win, !!win && !lost, !!win && (t.p || 0) >= 3]; };
  const starsHTML = (got, best, isNew) => `<div class="ar-stars">${got.map((g, k) => `<i class="${g ? '' : 'off'}" style="animation-delay:${.35 + k * .28}s">${star(g)}</i>`).join('')}</div>
    <div class="ar-stl"><span class="${got[0] ? 'ok' : ''}"><b></b>Ganar la batalla</span><span class="${got[1] ? 'ok' : ''}"><b></b>Sin que caiga ninguna de tus criaturas</span><span class="${got[2] ? 'ok' : ''}"><b></b>3 golpes o bloqueos PERFECTOS</span></div>
    ${isNew ? '<div class="ar-stnew">¡Nuevo récord de estrellas!</div>' : ''}`;
  const trStars = (n) => `<span class="ar-trst">${[0, 1, 2].map(k => star(k < n)).join('')}</span>`;
  const sfxStars = (n) => { for (let k = 0; k < n; k++) { tone(PENTA[2 + k * 2], .35 + k * .28, .25, 'triangle', .13); tone(PENTA[4 + k * 2], .4 + k * .28, .3, 'sine', .06); } };

  A.tiempo = {
    on: () => { try { return localStorage.kTiempoOff !== '1'; } catch (e) { return true; } },
    ring, streak: () => streak, reset: () => { streak = 0; },
    starsOf, starsHTML, trStars, sfxStars, star
  };
})();
