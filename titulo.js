// titulo.js — portada de Kotodama estilo consola (Nintendo/Capcom): entrada cinematográfica con logo dorado,
// rayos de luz, monte Fuji, nubes doradas japonesas, elenco de personajes de la Fiesta y botón «EMPEZAR».
// Reemplaza K.ini.press (inicio.js). Solo sale al abrir la app; tocar en cualquier lado, Enter/Espacio o el botón A del control empiezan.
// Todo con transform/opacity para que vaya fluido en iPad/iPhone. Respeta «reducir movimiento» y «Sonidos: Silencio».
(() => {
const T = K.ini; if (!T) return;
const sfx = K.sfx;
const PJ = 'img/titulo/'; // personajes 3D de la Fiesta renderizados sin fondo ni base (desde img/fiesta/pj3d)
// elenco: los tres niños al centro (Daniel samurái, Ian Zumian, Mario hijo jabalí), Tanuki y amigos a los lados
const CAST = [['kitsune-v2', -3, .72], ['tanuki', -2, .74], ['inoshishi', -1, .92], ['samurai', 0, 1], ['zumian', 1, .9], ['geisha', 2, .86], ['ryu', 3, .76]];
const VER = () => (K.VER ? 'v' + (K.verName ? K.verName(K.VER) : K.VER) : '');

// nubes japonesas (kumo) con borde dorado
const kumo = (flip) => `<svg viewBox="0 0 260 110" ${flip ? 'style="transform:scaleX(-1)"' : ''}><defs><linearGradient id="ktk${flip ? 1 : 0}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d8"/><stop offset="1" stop-color="#f3cf7a"/></linearGradient></defs>
  <path d="M10 96 H236 Q254 96 254 80 Q254 62 234 60 Q240 34 214 28 Q196 4 166 18 Q150 0 124 10 Q100 -2 86 22 Q60 14 50 40 Q22 38 22 62 Q4 66 10 96Z" fill="url(#ktk${flip ? 1 : 0})" stroke="#b8771b" stroke-width="5" stroke-linejoin="round"/>
  <path d="M60 70 q14 -22 34 -6 q10 10 -2 18 q-10 4 -14 -6" fill="none" stroke="#c98a2a" stroke-width="4" stroke-linecap="round"/>
  <path d="M146 64 q16 -26 40 -8 q12 12 -2 20 q-12 4 -16 -6" fill="none" stroke="#c98a2a" stroke-width="4" stroke-linecap="round"/>
  <path d="M28 88 H230" stroke="#fffbe9" stroke-width="5" stroke-linecap="round" opacity=".7"/></svg>`;

// ---------- Monte Fuji fiel: perfil cóncavo real, cráter con Kengamine, cráter Hōei en el flanco, nieve en vetas y luz del amanecer ----------
const fuji = () => {
  const cx = 800, top = 118, base = 590, half = 780, flat = 46;
  // altura en cada distancia al centro: plano en la cima y laderas que se abren como las de verdad (empinadas arriba, suaves abajo)
  const yAt = (d) => { const a = Math.abs(d); if (a <= flat) return top; const t = Math.min(1, (a - flat) / (half - flat)); let y = top + (base - top) * (1 - Math.pow(1 - t, 2.5));
    if (d > 0) { const h = (t - .5) / .07; y -= 9 * Math.exp(-h * h); } return y; }; // hombro del cráter Hōei (lado sureste)
  const pts = []; for (let d = -half; d <= half; d += 8) pts.push([cx + d, yAt(d)]);
  // borde del cráter: pequeñas almenas y el pico Kengamine un poco más alto a la izquierda
  const rim = [[cx - flat, top], [cx - 36, top - 6], [cx - 28, top - 3], [cx - 18, top - 4], [cx - 8, top], [cx + 4, top - 3], [cx + 16, top - 1], [cx + 28, top - 3], [cx + 38, top - 1], [cx + flat, top]];
  const L = pts.filter(p => p[0] < cx - flat), R = pts.filter(p => p[0] > cx + flat);
  const body = 'M' + [...L, ...rim, ...R].map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + ` L${cx + half} 700 L${cx - half} 700Z`;
  // nieve: cubre el 40 % de arriba; abajo baja en vetas finas por los barrancos (patrón fijo, siempre igual)
  const Ys = top + .4 * (base - top); let ds = flat; while (yAt(ds) < Ys) ds += 2;
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const snowR = pts.filter(p => p[0] > cx + flat && p[0] < cx + ds), snowL = pts.filter(p => p[0] < cx - flat && p[0] > cx - ds);
  const edge = []; const N = 90;
  for (let i = 0; i <= N; i++) { const d = ds - 2 * ds * i / N, f = 1 - Math.pow(Math.abs(d) / ds, 1.6); const long = rnd();
    let y = i % 2 ? Ys + (10 + (long > .75 ? 70 + rnd() * 90 : long * 45)) * f : Ys - (4 + rnd() * 14) * f; y = Math.max(y, yAt(d) + 1); edge.push([cx + d + (i % 2 ? (rnd() - .5) * 4 : 0), y]); }
  const cap = 'M' + [...snowL, ...rim, ...snowR, ...edge].map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + 'Z';
  // barrancos (osadas): surcos finos que bajan de la cima por la nieve, con su sombra
  const gullies = Array.from({ length: 13 }, (_, i) => { const u = (i + .5) / 13 * 2 - 1, d0 = u * flat * 1.6, x1 = cx + d0, y1 = yAt(d0) + 22, x2 = cx + u * ds * (.62 + (i % 3) * .07), y2 = Ys + 10 + (i % 4) * 14;
    const q = `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${((x1 + x2) / 2 + u * 10).toFixed(1)} ${((y1 + y2) / 2).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    return `<path d="${q}" stroke="#9a8bd0" stroke-width="2.4" opacity=".35" fill="none" stroke-linecap="round"/><path d="${q}" transform="translate(-2.4 0)" stroke="#fff" stroke-width="1.1" opacity=".55" fill="none" stroke-linecap="round"/>`; }).join('');
  // estrías de roca en la falda, más tenues hacia abajo
  const ribs = Array.from({ length: 26 }, (_, i) => { const u = (i + .5) / 26 * 2 - 1, x1 = cx + u * ds * .95, y1 = Ys + 30, x2 = cx + u * half * .62, y2 = yAt(u * half * .62) - 8;
    return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} Q${(cx + u * half * .3).toFixed(1)} ${((y1 + y2) / 2).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${u < 0 ? '#7b6cc4' : '#1b1244'}" stroke-width="2" opacity=".22" fill="none"/>`; }).join('');
  const forest = 'M' + Array.from({ length: 81 }, (_, i) => { const x = cx - half + i * 2 * half / 80; return `${x.toFixed(0)} ${(Math.max(yAt(x - cx) + 30, 505) + Math.sin(i * 1.7) * 7 + (i % 3) * 3).toFixed(0)}`; }).join(' L') + ` L${cx + half} 700 L${cx - half} 700Z`;
  return `<g class="kt-fuji">
    <defs>
      <linearGradient id="ktFb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d5bb8"/><stop offset=".45" stop-color="#43358a"/><stop offset="1" stop-color="#221a52"/></linearGradient>
      <linearGradient id="ktFs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff1f4"/><stop offset=".48" stop-color="#ffffff"/><stop offset=".52" stop-color="#e6dcff"/><stop offset="1" stop-color="#b9a8e6"/></linearGradient>
      <linearGradient id="ktFsh" x1="0" y1="0" x2="1" y2="0"><stop offset=".46" stop-color="#140c38" stop-opacity="0"/><stop offset=".6" stop-color="#140c38" stop-opacity=".3"/><stop offset="1" stop-color="#140c38" stop-opacity=".42"/></linearGradient>
      <linearGradient id="ktFm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc2da" stop-opacity="0"/><stop offset=".55" stop-color="#ffc2da" stop-opacity=".55"/><stop offset="1" stop-color="#ffc2da" stop-opacity="0"/></linearGradient>
      <clipPath id="ktFc"><path d="${body}"/></clipPath>
      <radialGradient id="ktFg" cx=".5" cy="0" r=".6"><stop offset="0" stop-color="#ffe7b0" stop-opacity=".4"/><stop offset="1" stop-color="#ffe7b0" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="${cx}" cy="${top + 60}" rx="300" ry="150" fill="url(#ktFg)"/>
    <path d="${body}" fill="url(#ktFb)"/>
    <path d="${body}" fill="url(#ktFsh)"/>
    <path d="${cap}" fill="url(#ktFs)"/>
    <g clip-path="url(#ktFc)">${gullies}</g>
    <path d="${cap}" fill="url(#ktFsh)" opacity=".8"/>
    <path d="M${L.filter(p => p[0] > cx - 260).map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L')} L${rim.map(p => p.join(' ')).join(' L')}" fill="none" stroke="#fff3c4" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" opacity=".95"/>
    <path d="${forest}" fill="#1f1648" opacity=".9"/>
    <rect x="0" y="470" width="1600" height="120" fill="url(#ktFm)"/>
  </g>`;
};

T.fuji = fuji;
// paisaje: Fuji con luz de borde, colinas con bruma, pagoda y torii en silueta con faroles encendidos
const land = () => `<svg class="kt-land" viewBox="0 0 1600 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
    <linearGradient id="ktF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b3a8c"/><stop offset=".6" stop-color="#2a1f5c"/><stop offset="1" stop-color="#1c1542"/></linearGradient>
    <linearGradient id="ktS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ffd9e6"/></linearGradient>
    <linearGradient id="ktH1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a70"/><stop offset="1" stop-color="#20184a"/></linearGradient>
    <linearGradient id="ktH2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#241a50"/><stop offset="1" stop-color="#120d2e"/></linearGradient>
    <linearGradient id="ktMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9bc1" stop-opacity="0"/><stop offset=".5" stop-color="#ff9bc1" stop-opacity=".35"/><stop offset="1" stop-color="#ff9bc1" stop-opacity="0"/></linearGradient>
    <radialGradient id="ktL" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".35" stop-color="#ffb347" stop-opacity=".8"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient>
  </defs>
  ${fuji()}
  <rect x="0" y="430" width="1600" height="120" fill="url(#ktMist)"/>
  <path d="M-20 600 Q180 470 420 540 T860 520 T1300 500 T1640 540 V700 H-20Z" fill="url(#ktH1)"/>
  <g fill="#120d2e"><g transform="translate(1250 430)"><rect x="-6" y="-60" width="12" height="160" /><path d="M-70 -10 H70 L48 -32 H-48Z M-58 30 H58 L40 8 H-40Z M-48 70 H48 L32 48 H-32Z"/><rect x="-38" y="-10" width="76" height="20"/><rect x="-30" y="30" width="60" height="20"/><rect x="-24" y="70" width="48" height="40"/></g>
    <g transform="translate(330 470)"><path d="M-70 0 Q0 -16 70 0 L64 14 Q0 2 -64 14Z"/><rect x="-56" y="22" width="112" height="10"/><rect x="-46" y="10" width="13" height="100"/><rect x="33" y="10" width="13" height="100"/></g></g>
  <path d="M1250 370 V350" stroke="#ffd36b" stroke-width="4"/><circle cx="1250" cy="346" r="6" fill="#ffd36b"/>
  ${[[300, 560], [362, 560], [1180, 540], [1320, 540]].map(([x, y], i) => `<g class="kt-lamp" style="--d:${i * -.7}s"><circle cx="${x}" cy="${y}" r="34" fill="url(#ktL)"/><rect x="${x - 7}" y="${y - 10}" width="14" height="20" rx="5" fill="#ffcf5a"/></g>`).join('')}
  <path d="M-20 660 Q260 590 560 630 T1100 620 T1640 630 V700 H-20Z" fill="url(#ktH2)"/>
</svg>`;

const bgBase = () => `<div class="kt-sky"></div><div class="kt-rays"></div><div class="kt-glow"></div>
    <div class="kt-cloud l">${kumo(0)}</div><div class="kt-cloud r">${kumo(1)}</div><div class="kt-cloud l2">${kumo(1)}</div>
    ${land()}`;
const fxHTML = (n = 26) => `<div class="kt-fx">${Array.from({ length: n }, (_, i) => `<i class="kt-mote" style="left:${(i * 37.3 + 5) % 100}%;--t:${7 + (i % 6) * 1.4}s;--d:${-i * .9}s;--s:${.5 + (i % 4) * .28};--x:${(i % 2 ? 1 : -1) * (20 + i % 5 * 12)}px"></i>`).join('')}${Array.from({ length: Math.round(n / 2) }, (_, i) => `<i class="kt-petal" style="left:${(i * 7.9 + 2) % 100}%;--t:${8 + (i % 5) * 2}s;--d:${-i * 1.3}s;--x:${(i % 2 ? 1 : -1) * (50 + i * 7)}px"></i>`).join('')}</div><div class="kt-vig"></div>`;
// fondo y logo de la selección de jugador («¿Quién va a jugar hoy?»): el mismo mundo que la portada, quieto y sin elenco
T.whoScene = () => `<div class="kt-bg" aria-hidden="true">${bgBase()}${fxHTML(16)}</div>`;
T.whoLogo = () => `<div class="kt-logo kt-mini"><div class="kt-seal"><b>言</b><b>霊</b></div><h1 class="kt-word" aria-label="Kotodama">${[...'KOTODAMA'].map((c, i) => `<span style="--i:${i}" data-c="${c}">${c}</span>`).join('')}</h1></div>`;

let alive = null;
T.needsStart = () => !T._started;
T.press = (host, go) => {
  // la selección de jugador se vuelve a dibujar a veces (al cargar capacidades o sincronizar): la portada sigue, sin repetir la entrada
  if (alive && document.body.contains(alive.el)) { alive.go = go; return; }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = document.createElement('div'); el.className = 'kt' + (reduce ? ' kt-still' : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Kotodama');
  const word = [...'KOTODAMA'].map((c, i) => `<span style="--i:${i}" data-c="${c}">${c}</span>`).join('');
  el.innerHTML = `${bgBase()}
    <div class="kt-stage"><div class="kt-floor"></div>${CAST.map(([n, p, s], k) => `<div class="kt-pj" style="--p:${p};--s:${s};--k:${k}"><img src="${PJ}${n}.webp" alt="" draggable="false"></div>`).join('')}</div>
    ${fxHTML()}
    <div class="kt-head">
      <div class="kt-logo">
        <div class="kt-seal"><b>言</b><b>霊</b></div>
        <h1 class="kt-word" aria-label="Kotodama">${word}</h1>
        <div class="kt-kana">こ と だ ま</div>
        <div class="kt-sub"><span>La gran aventura de las palabras</span></div>
      </div>
    </div>
    <div class="kt-foot">
      <button class="kt-start" id="go" aria-label="Empezar"><span class="kt-btn-ring"></span><span class="kt-btn-a"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg></span><span class="kt-btn-t">EMPEZAR</span><span class="kt-btn-shine"></span></button>
      <div class="kt-hint">Toca la pantalla o pulsa A</div>
      <div class="kt-copy">© 2026 Familia Kotodama · 言霊 ${VER()}</div>
    </div>
    <div class="kt-flash"></div><div class="kt-black"></div>`;
  document.body.appendChild(el);
  alive = { el, go };
  // el golpe del logo al caer: destello y temblor
  if (!reduce) setTimeout(() => { if (!el.isConnected || el.classList.contains('kt-out')) return; el.classList.add('kt-slam'); try { sfx.hanko && sfx.hanko(); } catch (_) { } }, 1480);
  const btn = el.querySelector('#go');
  setTimeout(() => { try { if (el.isConnected) btn.focus({ preventScroll: true }); } catch (_) { } }, 900);
  let done = false;
  const fire = (e) => {
    if (done) return; done = true; if (e) { e.preventDefault(); e.stopPropagation(); }
    try { K.ac() && K.ac().resume(); } catch (_) { }
    T._started = true; K._lastIn = Date.now(); try { sfx.start(); } catch (_) { }
    window.removeEventListener('keydown', key);
    el.classList.add('kt-out');
    const r = btn.getBoundingClientRect(); K.burst && K.burst(r.left + r.width / 2, r.top + r.height / 2, 30);
    const host2 = document.querySelector('.who'); if (host2) host2.classList.add('ti-go');
    const cb = alive && alive.go; setTimeout(() => { el.remove(); alive = null; const a = document.querySelector('.who'); if (a) a.classList.remove('ti-wait'); try { cb && cb(); } catch (_) { } }, reduce ? 50 : 950);
  };
  const key = (e) => { if (e.key === 'Enter' || e.key === ' ') fire(e); };
  el.addEventListener('click', fire); window.addEventListener('keydown', key);
  // control (Switch, PS5, Xbox): cualquier botón empieza, también la primera pulsación con la que Safari «descubre» el control (Mario: «aquí A no me avanza»)
  const anyBtn = () => { try { return [...(navigator.getGamepads ? navigator.getGamepads() : [])].some(g => g && g.buttons.some(b => b && (b.pressed || b.value > .5))); } catch (_) { return false; } };
  const padIv = setInterval(() => { if (done || !el.isConnected) return clearInterval(padIv); if (anyBtn()) { clearInterval(padIv); fire(); } }, 60);
  const padOn = () => { window.removeEventListener('gamepadconnected', padOn); if (!done && el.isConnected) fire(); };
  window.addEventListener('gamepadconnected', padOn);
};
})();
