// Cinemáticas estilo anime para entradas de duelo, batalla, eventos y transiciones (sin emojis).
// G.KCINE.emb(tipo) → emblema SVG dibujado · wipe(fn, emb) → transición · versus(opts, fn) → cara a cara · card(opts) → anuncio
// localStorage.kCine = '0' vuelve a lo de antes.
(() => {
  const G = window, K = () => G.K || {};
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const noEmo = (s) => String(s ?? '').replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\uFE0F\u200D]/gu, '').replace(/\s{2,}/g, ' ').trim();
  const rnd = (a, b) => a + Math.random() * (b - a);
  const off = () => { try { return localStorage.kCine === '0'; } catch (e) { return false; } };

  // ---------- sonido sintetizado (choque de katanas, taiko, viento) ----------
  const AC = () => { try { const k = K(); return k.sfx && k.sfx.on && k.ac && k.ac(); } catch (e) { return null; } };
  const nb = {}; const nbuf = (a, d) => { const key = Math.round(d * 100); if (nb[key] && nb[key].sampleRate === a.sampleRate) return nb[key]; const n = Math.max(1, Math.floor(a.sampleRate * d)), b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; return (nb[key] = b); };
  const nz = (t0, d, v, type, f0, f1, q = 1) => { const a = AC(); if (!a) return; const t = a.currentTime + t0, s = a.createBufferSource(); s.buffer = nbuf(a, d); const f = a.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + d);
    const g = a.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.03, d * .3)); g.gain.exponentialRampToValueAtTime(.0005, t + d); s.connect(f).connect(g).connect(a.destination); s.start(t); s.stop(t + d + .02); };
  const os = (t0, d, f0, f1, v, type = 'sine', atk = .004) => { const a = AC(); if (!a) return; const t = a.currentTime + t0, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + atk); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .05); };
  const SND = {
    whoosh: (t = 0, d = .36, v = .2) => nz(t, d, v, 'bandpass', 420, 3400, 1.1),
    back: (t = 0) => nz(t, .3, .14, 'bandpass', 3200, 600, 1.4),
    shing: (t = 0) => { nz(t, .5, .1, 'bandpass', 4200, 9500, 5); os(t, .45, 3600, 5400, .02); },
    clash: (t = 0) => { nz(t, .14, .42, 'highpass', 2400, 0, .7); [2093, 3271, 4402, 5870, 7321, 2637].forEach((f, k) => os(t, 1.5 - k * .16, f * (1 + Math.random() * .004), 0, .05 - k * .005, 'sine', .002)); os(t, .4, 150, 55, .32); },
    taiko: (t = 0, v = .45) => { os(t, .6, 118, 46, v); nz(t, .12, .22, 'lowpass', 900, 0, .7); },
    rise: (t = 0, d = .55) => { os(t, d, 170, 880, .035, 'sawtooth', d * .85); nz(t, d, .08, 'bandpass', 300, 4200, 2); },
    chime: (t = 0) => [0, 4, 7, 12].forEach((s, k) => os(t + k * .055, .9, 784 * Math.pow(2, s / 12), 0, .045)),
  };

  // ---------- emblemas dibujados (SVG propio, nada de emojis) ----------
  let U = 0; const uid = () => 'kc' + (++U);
  const GOLD = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c2"/><stop offset=".45" stop-color="#f0bd4f"/><stop offset=".55" stop-color="#c98a1f"/><stop offset="1" stop-color="#8a5510"/></linearGradient>`;
  const katana = (B, Gd) => `<path d="M-2.6 14L-2.6-40Q-2.4-50 3.2-57Q2.5-47 2.8-40L2.8 14Z" fill="url(#${B})" stroke="#4a5566" stroke-width=".5"/>
    <path d="M1.3 12L1.3-40Q1.4-48 3-54" stroke="#fff" stroke-width=".9" fill="none" opacity=".95"/><path d="M-.6 12L-.6-38" stroke="#5d6b80" stroke-width=".5" opacity=".7"/>
    <rect x="-3.3" y="13" width="6.6" height="4.6" rx="1" fill="url(#${Gd})"/><ellipse cx="0" cy="19.6" rx="9.6" ry="3.3" fill="#2a1a10" stroke="url(#${Gd})" stroke-width="1.5"/>
    <rect x="-3.9" y="22" width="7.8" height="30" rx="2.2" fill="#140b10"/><path d="M-3.9 24L3.9 28L-3.9 32L3.9 36L-3.9 40L3.9 44L-3.9 48M3.9 24L-3.9 28L3.9 32L-3.9 36L3.9 40L-3.9 44L3.9 48" stroke="#c21c33" stroke-width="1.6" fill="none"/>
    <rect x="-4.2" y="51" width="8.4" height="4.4" rx="1.8" fill="url(#${Gd})"/>`;
  const steel = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7f8ca0"/><stop offset=".55" stop-color="#f5f8fc"/><stop offset="1" stop-color="#c4cedb"/></linearGradient>`;
  const RED = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a0c1c"/><stop offset=".35" stop-color="#ff5a4a"/><stop offset="1" stop-color="#a70f22"/></linearGradient>`;
  const starPts = (cx, cy, R, r, n = 5, rot = -90) => Array.from({ length: n * 2 }, (_, k) => { const a = (rot + k * 180 / n) * Math.PI / 180, rr = k % 2 ? r : R; return `${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`; }).join(' ');
  const KAN = `font-family="'Yuji Syuku','Hiragino Mincho ProN','Yu Mincho',serif"`;
  const DRAW = {
    duelo: () => { const B = uid(), Gd = uid(), Gl = uid(); return `<defs>${steel(B)}${GOLD(Gd)}<radialGradient id="${Gl}"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#ffd27a" stop-opacity=".8"/><stop offset="1" stop-color="#ff7a00" stop-opacity="0"/></radialGradient></defs>
      <circle cx="60" cy="52" r="26" fill="url(#${Gl})"/><g transform="translate(60 56) rotate(-40) scale(.9) translate(0 6)">${katana(B, Gd)}</g><g transform="translate(60 56) rotate(40) scale(.9) translate(0 6)">${katana(B, Gd)}</g>
      <polygon points="${starPts(60, 50, 13, 3, 4, -90)}" fill="#fff"/>`; },
    torii: () => { const R = uid(); return `<defs>${RED(R)}</defs><path d="M10 28Q60 17 110 28L107 37Q60 27 13 37Z" fill="#1a0d10"/><path d="M17 37Q60 29 103 37L102 45L18 45Z" fill="url(#${R})"/>
      <rect x="23" y="57" width="74" height="7" fill="url(#${R})"/><rect x="54" y="44" width="12" height="14" fill="#1a0d10" stroke="#e8b44a" stroke-width="1.2"/>
      <rect x="31" y="44" width="9" height="62" fill="url(#${R})"/><rect x="80" y="44" width="9" height="62" fill="url(#${R})"/><rect x="28.5" y="102" width="14" height="7" rx="1" fill="#1a0d10"/><rect x="77.5" y="102" width="14" height="7" rx="1" fill="#1a0d10"/>`; },
    tienda: () => { const L = uid(), Gd = uid(); const ribs = [-30, -20, -10, 0, 10, 20, 30].map(dy => { const hw = 34 * Math.sqrt(1 - Math.pow(dy / 40, 2)); return `<path d="M${(60 - hw).toFixed(1)} ${60 + dy}Q60 ${60 + dy + 4} ${(60 + hw).toFixed(1)} ${60 + dy}" stroke="#7a0a14" stroke-width="1.2" fill="none" opacity=".45"/>`; }).join('');
      return `<defs><radialGradient id="${L}" cx=".42" cy=".4" r=".7"><stop offset="0" stop-color="#ffe2a0"/><stop offset=".45" stop-color="#ff6a3a"/><stop offset="1" stop-color="#b3102a"/></radialGradient>${GOLD(Gd)}</defs>
      <path d="M60 4V16" stroke="#1a0d10" stroke-width="3"/><rect x="42" y="14" width="36" height="9" rx="2.5" fill="#1a0d10"/><ellipse cx="60" cy="60" rx="34" ry="40" fill="url(#${L})"/>${ribs}
      <text x="60" y="72" text-anchor="middle" font-size="34" ${KAN} fill="#1a0d10">祭</text><rect x="42" y="97" width="36" height="9" rx="2.5" fill="#1a0d10"/><path d="M60 106V117" stroke="url(#${Gd})" stroke-width="5" stroke-linecap="round"/>`; },
    grupo: () => { const W = uid(), Gd = uid(); const st = (y) => Array.from({ length: 7 }, (_, k) => `<circle cx="${27 + k * 11}" cy="${y}" r="2" fill="url(#${Gd})"/>`).join('');
      return `<defs><linearGradient id="${W}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a1d0a"/><stop offset=".4" stop-color="#b5642a"/><stop offset="1" stop-color="#5a240c"/></linearGradient>${GOLD(Gd)}</defs>
      <path d="M22 54Q17 78 22 104L98 104Q103 78 98 54Z" fill="url(#${W})"/><rect x="21" y="74" width="78" height="7" fill="#c21c33"/>${st(60)}${st(99)}
      <ellipse cx="60" cy="54" rx="38" ry="11" fill="#f3e2c0" stroke="#3a1a08" stroke-width="2"/><ellipse cx="60" cy="54" rx="14" ry="4" fill="none" stroke="#c21c33" stroke-width="2.5"/>
      <path d="M26 10L64 46M94 10L56 46" stroke="#e9c48a" stroke-width="5.5" stroke-linecap="round"/><circle cx="26" cy="10" r="4.5" fill="#c21c33"/><circle cx="94" cy="10" r="4.5" fill="#c21c33"/>`; },
    tablero: () => `<polygon points="60,16 99,37 60,58 21,37" fill="#fffaf0" stroke="#b9a785" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="21,37 60,58 60,104 21,83" fill="#ecdfc6" stroke="#b9a785" stroke-width="1.6" stroke-linejoin="round"/><polygon points="60,58 99,37 99,83 60,104" fill="#cdbd9e" stroke="#b9a785" stroke-width="1.6" stroke-linejoin="round"/>
      <ellipse cx="60" cy="37" rx="8" ry="4.4" fill="#d4162b"/><ellipse cx="31" cy="55" rx="3.6" ry="5" fill="#221a14"/><ellipse cx="50" cy="87" rx="3.6" ry="5" fill="#221a14"/>
      <ellipse cx="69.5" cy="65" rx="3.4" ry="5" fill="#221a14"/><ellipse cx="79.5" cy="70.5" rx="3.4" ry="5" fill="#221a14"/><ellipse cx="89.5" cy="76" rx="3.4" ry="5" fill="#221a14"/>`,
    fiesta: () => { const cs = ['#ffd45a', '#ff4d6d', '#ff9ad5', '#7ad8ff']; return `<circle cx="60" cy="58" r="9" fill="#fff4c4"/>` + Array.from({ length: 18 }, (_, k) => { const a = k / 18 * Math.PI * 2, L = k % 2 ? 34 : 46, c = cs[k % 4], x = 60 + Math.cos(a) * L, y = 58 + Math.sin(a) * L, x0 = 60 + Math.cos(a) * 13, y0 = 58 + Math.sin(a) * 13;
      return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${k % 2 ? 3 : 4}" fill="${c}"/>`; }).join(''); },
    premio: () => { const Gd = uid(), R = uid(); return `<defs>${GOLD(Gd)}${RED(R)}</defs><polygon points="38,80 30,114 44,106 52,116 58,84" fill="url(#${R})"/><polygon points="82,80 90,114 76,106 68,116 62,84" fill="url(#${R})"/>
      <polygon points="${starPts(60, 54, 48, 36, 16)}" fill="url(#${Gd})" opacity=".9"/><circle cx="60" cy="54" r="33" fill="url(#${Gd})" stroke="#8a5510" stroke-width="2"/><circle cx="60" cy="54" r="26" fill="none" stroke="#8a5510" stroke-width="1.5"/>
      <text x="60" y="66" text-anchor="middle" font-size="34" ${KAN} fill="#a3112a">賞</text>`; },
    estrella: () => { const Gd = uid(); return `<defs>${GOLD(Gd)}</defs><polygon points="${starPts(60, 62, 50, 21)}" fill="url(#${Gd})" stroke="#8a5510" stroke-width="2.5" stroke-linejoin="round"/><polygon points="${starPts(60, 62, 30, 13)}" fill="#fff6cf" opacity=".55"/>`; },
    azul: () => disc('#3d8bff', '#0f3c99', 'M44 60H76M60 44V76'),
    roja: () => disc('#ff4d6d', '#99102c', 'M44 60H76'),
    evento: () => disc('#2bd17f', '#0b6a3a', '', `<text x="60" y="80" text-anchor="middle" font-size="58" font-weight="800" font-family="'Baloo 2',system-ui" fill="#fff" stroke="#0b4a28" stroke-width="3" paint-order="stroke">?</text>`),
    articulo: () => { const P = uid(); return `<defs><linearGradient id="${P}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b46dff"/><stop offset="1" stop-color="#4f1690"/></linearGradient></defs>
      <path d="M26 54Q20 102 60 104Q100 102 94 54Q60 44 26 54Z" fill="url(#${P})"/>${[[42, 70], [60, 64], [78, 70], [50, 86], [70, 86], [60, 98]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#f6e9ff" opacity=".75"/>`).join('')}
      <path d="M52 48Q34 26 44 16Q58 24 60 44Z" fill="url(#${P})"/><path d="M68 48Q86 26 76 16Q62 24 60 44Z" fill="url(#${P})"/><ellipse cx="60" cy="48" rx="11" ry="7.5" fill="#6a25b5" stroke="#f0bd4f" stroke-width="2"/>`; },
    lluvia: () => { const Gd = uid(); const coin = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${Gd})" stroke="#8a5510" stroke-width="1.6"/><rect x="${x - r * .28}" y="${y - r * .28}" width="${r * .56}" height="${r * .56}" fill="#5a3408"/><circle cx="${x}" cy="${y}" r="${r * .75}" fill="none" stroke="#fff3c2" stroke-width="1" opacity=".6"/>`;
      return `<defs>${GOLD(Gd)}</defs>${[[30, 8, 34], [62, 2, 50], [92, 14, 36]].map(([x, y0, y1]) => `<path d="M${x} ${y0}V${y1}" stroke="#ffe9a8" stroke-width="2" stroke-linecap="round" opacity=".55"/>`).join('')}${coin(30, 52, 16)}${coin(64, 74, 20)}${coin(94, 50, 14)}${coin(40, 98, 12)}`; },
    mapache: () => `<path d="M26 40L22 12L48 30Z" fill="#6b4220"/><path d="M94 40L98 12L72 30Z" fill="#6b4220"/><path d="M29 34L27 19L42 30Z" fill="#2a170a"/><path d="M91 34L93 19L78 30Z" fill="#2a170a"/>
      <ellipse cx="60" cy="64" rx="44" ry="40" fill="#9a6232"/><ellipse cx="60" cy="80" rx="28" ry="22" fill="#f1dcc0"/><path d="M20 62Q40 44 56 62Q46 78 26 74Z" fill="#2a170a"/><path d="M100 62Q80 44 64 62Q74 78 94 74Z" fill="#2a170a"/>
      <circle cx="40" cy="63" r="6" fill="#fff"/><circle cx="80" cy="63" r="6" fill="#fff"/><circle cx="41" cy="64" r="3.4" fill="#111"/><circle cx="79" cy="64" r="3.4" fill="#111"/><ellipse cx="60" cy="78" rx="7" ry="5" fill="#2a170a"/><path d="M52 90Q60 96 68 90" stroke="#2a170a" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
    zorro: () => `<path d="M22 50L18 8L50 34Z" fill="#fffaf2" stroke="#2a1a10" stroke-width="2"/><path d="M98 50L102 8L70 34Z" fill="#fffaf2" stroke="#2a1a10" stroke-width="2"/><path d="M25 40L24 18L41 32Z" fill="#d4162b"/><path d="M95 40L96 18L79 32Z" fill="#d4162b"/>
      <path d="M20 46Q60 22 100 46Q100 84 60 112Q20 84 20 46Z" fill="#fffaf2" stroke="#2a1a10" stroke-width="2.4"/><path d="M34 60Q44 52 52 62Q44 64 34 60Z" fill="#d4162b"/><path d="M86 60Q76 52 68 62Q76 64 86 60Z" fill="#d4162b"/>
      <path d="M38 60Q44 57 49 61" stroke="#111" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M82 60Q76 57 71 61" stroke="#111" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M60 34Q54 44 60 50Q66 44 60 34Z" fill="#d4162b"/><circle cx="60" cy="100" r="4.5" fill="#111"/>
      <path d="M44 78Q52 82 48 90M76 78Q68 82 72 90" stroke="#d4162b" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    remolino: () => `<path d="M60 60m0-6a6 6 0 1 1-6 6a12 12 0 0 1 12-12a18 18 0 0 1 18 18a24 24 0 0 1-24 24a30 30 0 0 1-30-30a36 36 0 0 1 36-36a42 42 0 0 1 42 42" fill="none" stroke="#21c4d8" stroke-width="8" stroke-linecap="round"/><path d="M60 60m0-6a6 6 0 1 1-6 6a12 12 0 0 1 12-12a18 18 0 0 1 18 18a24 24 0 0 1-24 24a30 30 0 0 1-30-30a36 36 0 0 1 36-36a42 42 0 0 1 42 42" fill="none" stroke="#e6fdff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>`,
    viento: () => `<path d="M10 44H70Q86 44 86 30Q86 18 74 18Q64 18 64 28" fill="none" stroke="#8fe3ff" stroke-width="7" stroke-linecap="round"/><path d="M10 64H92Q108 64 108 80Q108 94 94 94Q82 94 82 84" fill="none" stroke="#dff7ff" stroke-width="7" stroke-linecap="round"/><path d="M22 84H56" stroke="#8fe3ff" stroke-width="6" stroke-linecap="round"/>`,
    bache: () => `<ellipse cx="60" cy="72" rx="48" ry="22" fill="#6d5a44"/><ellipse cx="60" cy="72" rx="38" ry="15" fill="#120c08"/><path d="M14 66L4 58M24 88L14 98M100 62L114 54M96 88L108 100M60 50L58 38" stroke="#6d5a44" stroke-width="3.5" stroke-linecap="round"/>`,
    reversa: () => `<path d="M30 52A32 32 0 0 1 88 40" fill="none" stroke="#ffb02e" stroke-width="9" stroke-linecap="round"/><polygon points="98,30 96,56 74,44" fill="#ffb02e"/><path d="M90 68A32 32 0 0 1 32 80" fill="none" stroke="#ff4d6d" stroke-width="9" stroke-linecap="round"/><polygon points="22,90 24,64 46,76" fill="#ff4d6d"/>`,
    cambio: () => `<path d="M16 42H86" stroke="#3d8bff" stroke-width="10" stroke-linecap="round"/><polygon points="104,42 80,26 80,58" fill="#3d8bff"/><path d="M104 80H34" stroke="#ff4d6d" stroke-width="10" stroke-linecap="round"/><polygon points="16,80 40,64 40,96" fill="#ff4d6d"/>`,
    stop: () => `<polygon points="40,10 80,10 110,40 110,80 80,110 40,110 10,80 10,40" fill="#d4162b" stroke="#fff" stroke-width="5"/><rect x="30" y="52" width="60" height="16" rx="5" fill="#fff"/>`,
    reloj: () => `<circle cx="60" cy="64" r="44" fill="#fffaf0" stroke="#2a1a10" stroke-width="6"/><rect x="52" y="6" width="16" height="12" rx="3" fill="#2a1a10"/><path d="M60 64V34M60 64L80 74" stroke="#d4162b" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="64" r="5" fill="#2a1a10"/>`,
  };
  function disc(c1, c2, plus, extra = '') { const R = uid(); return `<defs><radialGradient id="${R}" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".25" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
    <circle cx="60" cy="60" r="44" fill="url(#${R})" stroke="#fff" stroke-width="3"/><circle cx="60" cy="60" r="36" fill="none" stroke="#ffffff70" stroke-width="2"/>${plus ? `<path d="${plus}" stroke="#fff" stroke-width="10" stroke-linecap="round"/>` : ''}${extra}`; }
  const ALIAS = { '🌧️': 'lluvia', '🌧': 'lluvia', '🪙': 'lluvia', '💰': 'lluvia', '🦝': 'mapache', '🦊': 'zorro', '🌀': 'remolino', '🌪️': 'viento', '🌪': 'viento', '💨': 'viento', '🎊': 'fiesta', '🕳️': 'bache', '🕳': 'bache', '🔄': 'reversa', '🔁': 'cambio', '🎒': 'articulo', '⏭': 'cambio', '⏭️': 'cambio', '🏅': 'premio', '🌟': 'estrella', '✨': 'estrella', '💫': 'estrella', '🛑': 'stop', '⏱': 'reloj', '⏱️': 'reloj', '⏰': 'reloj', '🏟️': 'grupo', '🎌': 'torii', '⚔️': 'duelo', '⚔': 'duelo', '🏆': 'premio', '🎮': 'grupo', '🎲': 'tablero', '🏮': 'tienda', '🎉': 'fiesta', '⛩️': 'torii', '⛩': 'torii', '🔵': 'azul', '🔴': 'roja', '❓': 'evento', '🏪': 'tienda', '🎁': 'articulo', '⭐': 'estrella', '👥': 'grupo' };
  const kindOf = (e) => ALIAS[e] || (DRAW[e] ? e : null);
  const emb = (e, cls = '') => { const k = kindOf(e); if (k) return `<svg class="kc-svg ${cls}" viewBox="0 0 120 120" aria-hidden="true">${DRAW[k]()}</svg>`;
    if (e && /[\u3040-\u30ff\u4e00-\u9fff]/.test(e)) return `<svg class="kc-svg ${cls}" viewBox="0 0 120 120" aria-hidden="true"><text x="60" y="92" text-anchor="middle" font-size="96" ${KAN} fill="#fff" stroke="#1a0d10" stroke-width="5" paint-order="stroke">${esc(e)}</text></svg>`;
    return ''; };
  const LAB = { duelo: ['決闘', 'DUELO'], premio: ['賞', 'PREMIO'], grupo: ['祭', 'MINIJUEGO'], tablero: ['盤', 'AL TABLERO'], tienda: ['店', 'TIENDA'], fiesta: ['宴', 'FIESTA'] };
  const petal = () => `<svg viewBox="0 0 20 20"><path d="M10 1C14 4 18 9 10 19C2 9 6 4 10 1Z" fill="#ffc3d8"/><path d="M10 4L10 15" stroke="#ff8fb5" stroke-width="1"/></svg>`;
  const jag = () => { const p = ['0 0', '97% 0']; for (let y = 10; y < 100; y += 10) p.push(`${(95.5 + Math.random() * 4.5).toFixed(1)}% ${y}%`); p.push('97.5% 100%', '0 100%'); return `polygon(${p.join(',')})`; };

  // ---------- transición: bandas de tinta, rayos y emblema ----------
  const wipe = (fn, e = '⛩️') => new Promise(res => {
    const k = kindOf(e), lab = k && LAB[k], w = document.createElement('div'); w.className = 'kc-wipe' + (k ? ' kc-k-' + k : '');
    w.innerHTML = `<div class="kc-base"></div>${[0, 1, 2, 3, 4].map(i => `<i class="kc-band" style="clip-path:${jag()}"></i>`).join('')}<div class="kc-rays"></div>
      ${e ? `<div class="kc-emb"><div class="kc-ring"></div>${emb(e)}${lab ? `<div class="kc-lab"><b>${lab[0]}</b><small>${lab[1]}</small></div>` : ''}</div>` : ''}
      ${Array.from({ length: 12 }, () => `<s style="--x:${rnd(0, 100).toFixed(0)}%;--d:${rnd(0, .45).toFixed(2)}s;--r:${rnd(0, 360).toFixed(0)}deg;--s:${rnd(.7, 1.3).toFixed(2)}">${petal()}</s>`).join('')}`;
    if(k==='tablero'){
      try {
        const postal=K().games?.FZ_FX?.regreso?.();
        if(postal)w.querySelector('.kc-emb').replaceWith(postal);
      } catch (err) { console.warn('Paisaje del tablero',err); }
    }
    document.body.appendChild(w); try { SND.whoosh(0); if (k === 'duelo') SND.shing(.25); else if (e) SND.taiko(.32, .3); } catch (er) {}
    setTimeout(() => { let out; try { out = fn && fn(); } catch (er) { console.error(er); } w.classList.add('out'); try { SND.back(0); } catch (er) {} setTimeout(() => w.remove(), 700);
      Promise.resolve(out).then(res, (er) => { console.error('cine', er && er.stack || er); res(undefined); }); }, 400); });

  // ---------- cara a cara estilo anime (duelos y batallas) ----------
  // opts: { l:{img,name,sub,color,flip}, r:{...}, kanji:'決闘', title:'DUELO', sub:'', ms:2300 }
  // El retrato entra como una pieza rígida. La segunda fase coincide con el
  // choque de las espadas a los 620 ms. Conserva el reflejo de la imagen rival.
  const encarar = (v, vertical) => {
    const quiet = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Con relleno hacia atrás, el blanco del primer fotograma ocultaba la
    // presentación durante toda la espera del choque.
    const flash = v.querySelector('.kc-flash').getAnimations?.()[0]?.effect;
    if (flash?.setKeyframes && flash.updateTiming) {
      flash.setKeyframes([{ opacity: quiet ? 0 : .35 }, { opacity: 0 }]);
      flash.updateTiming({ fill: 'forwards', delay: 620, duration: 280 });
    }
    for (const pic of v.querySelectorAll('.kc-pic')) {
      const animation = pic.getAnimations?.().find(a => /^kcPic[LR]$/.test(a.animationName));
      const effect = animation?.effect;
      if (!effect?.setKeyframes || !effect.updateTiming) continue;
      const sign = pic.closest('.kc-l') ? -1 : 1;
      const pose = (offset, shift, zoom, opacity = 1) => ({
        offset, opacity, easing: 'cubic-bezier(.25,.1,.25,1)',
        transform: 'translate' + (vertical ? 'Y' : 'X') + '(' + (shift + (vertical ? 4 : 1)) * sign + '%) scale(' + zoom * .94 + ')'
      });
      effect.setKeyframes(quiet ? [pose(0, 0, 1, 0), pose(1, 0, 1)] : [
        pose(0, 32, .95, 0), pose(.19, 1.2, 1), pose(.23, 1.2, 1),
        pose(.28, -1.8, 1.025), pose(.39, .4, 1), pose(1, -1.3, 1.02)
      ]);
      effect.updateTiming({ delay: 0, duration: quiet ? 150 : 2700, easing: 'linear' });
    }
  };
  const versus = (o, fn) => new Promise(res => {
    const W = innerWidth, H = innerHeight, port = H > W * 1.05, L = o.l || {}, R = o.r || {}, kan = (o.kanji || '決闘').split('');
    const sl = port ? 90 - Math.atan(.12 * H / W) * 180 / Math.PI : Math.atan(.14 * W / H) * 180 / Math.PI;
    const streaks = (n) => Array.from({ length: n }, () => `<i style="top:${rnd(0, 100).toFixed(1)}%;width:${rnd(18, 55).toFixed(0)}%;--d:${rnd(0, .6).toFixed(2)}s;--t:${rnd(.35, .7).toFixed(2)}s;opacity:${rnd(.25, .75).toFixed(2)}"></i>`).join('');
    const side = (P, c, sk, k2) => `<div class="kc-side kc-${c}"><div class="kc-strk">${streaks(16)}</div><div class="kc-kan">${esc(k2 || '')}</div>
      ${P.img ? `<img class="kc-pic ${P.flip ? 'flip' : ''}" src="${esc(P.img)}" alt=""${P.img2 ? ` onerror="this.onerror=null;this.src='${esc(P.img2)}'"` : ''}>` : ''}<div class="kc-nm"><b>${esc(noEmo(P.name))}</b>${P.sub ? `<small>${esc(noEmo(P.sub))}</small>` : ''}</div></div>`;
    const v = document.createElement('div'); v.className = 'kc-vs' + (port ? ' kc-port' : ''); v.style.cssText = `--a:${L.color || '#3d8bff'};--b:${R.color || '#ff4d6d'};--sl:${sl.toFixed(1)}deg`;
    const B = uid(), Gd = uid(), sword = `<svg viewBox="-20 -62 40 124"><defs>${steel(B)}${GOLD(Gd)}</defs>${katana(B, Gd)}</svg>`;
    v.innerHTML = `<div class="kc-shk"><div class="kc-bg"></div>${side(L, 'l', 0, kan[0])}${side(R, 'r', 1, kan[1] || kan[0])}<div class="kc-slash"></div>
      <div class="kc-sw kc-sw1">${sword}</div><div class="kc-sw kc-sw2">${sword}</div>
      <div class="kc-sparks">${Array.from({ length: 22 }, (_, k) => `<i style="--a:${(k / 22 * 360 + rnd(-6, 6)).toFixed(0)}deg;--d:${rnd(18, 46).toFixed(0)}vmin;--w:${rnd(.4, 1).toFixed(2)}"></i>`).join('')}</div>
      <div class="kc-vstx"><span>V</span><span>S</span></div><div class="kc-flash"></div></div>${o.title ? `<div class="kc-title"><b>${esc(noEmo(o.title))}</b>${o.sub ? `<small>${esc(noEmo(o.sub))}</small>` : ''}</div>` : ''}`;
    document.body.appendChild(v);
    // Un navegador sin edición de fotogramas conserva su animación original.
    let despedir;
    try {
      encarar(v, port);
      if (o.rivales) despedir = K().games?.FZ_RES?.desafio?.(v, o.rivales.map(p => [p]), true);
    } catch (_) { /* El retrato 2D sigue disponible sin WebGL. */ }
    try { SND.whoosh(0, .4, .22); SND.whoosh(.12, .4, .18); SND.rise(.05, .5); SND.shing(.3); SND.clash(.62); SND.taiko(.62, .55); SND.taiko(1.05, .3); } catch (er) {}
    const t0 = performance.now(), ms = o.ms || 2100; let done = false;
    const go = () => { if (done) return; done = true; despedir?.(); let out; try { out = fn && fn(); } catch (er) { console.error(er); } v.classList.add('out'); try { SND.back(0); } catch (er) {}
      setTimeout(() => v.remove(), 700); if (fn) Promise.resolve(out).then(res, (er) => { console.error('cine', er && er.stack || er); res(undefined); }); else setTimeout(res, 480); };
    v.addEventListener('pointerdown', () => { if (performance.now() - t0 > 900) go(); }); setTimeout(go, ms); });

  // ---------- anuncio: franja de cine con emblema y título ----------
  // opts: { e:'duelo', kanji:'決闘', title, sub, color, ms }
  const card = (o) => new Promise(res => {
    const c = document.createElement('div'); c.className = 'kc-card'; c.style.setProperty('--c', o.color || '#ff5a3d');
    c.innerHTML = `<div class="kc-cb"><div class="kc-strk">${Array.from({ length: 14 }, () => `<i style="top:${rnd(0, 100).toFixed(1)}%;width:${rnd(15, 45).toFixed(0)}%;--d:${rnd(0, .6).toFixed(2)}s;--t:${rnd(.4, .8).toFixed(2)}s;opacity:${rnd(.2, .6).toFixed(2)}"></i>`).join('')}</div>
      <div class="kc-ckan">${esc(o.kanji || '')}</div><div class="kc-cin">${o.e ? `<div class="kc-cemb">${emb(o.e)}</div>` : ''}<div class="kc-ctx"><b>${esc(noEmo(o.title))}</b>${o.subHtml ? `<small>${o.subHtml}</small>` : o.sub ? `<small>${esc(noEmo(o.sub))}</small>` : ''}</div></div></div>`;
    document.body.appendChild(c); try { SND.whoosh(0, .3, .16); if (o.e === 'duelo') { SND.shing(.12); SND.clash(.3); } else SND.chime(.15); SND.taiko(.3, .4); } catch (er) {}
    const bye = () => { c.classList.add('out'); setTimeout(() => c.remove(), 420); setTimeout(res, 260); }; const CQ = window.K && window.K.games && window.K.games.FZ_CUADRO; if (CQ && CQ.on && o.wait !== false) { /* Mario 2026-12-18: nada se va solo; la tarjeta espera a «Seguir» */ setTimeout(() => { const g = document.createElement('button'); g.className = 'btn kc-go fzq-go'; g.innerHTML = '<span>Seguir</span><i aria-hidden="true"></i>'; c.appendChild(g); c.classList.add('kc-wait'); const t0 = Date.now(); const go = (ev) => { if (ev) ev.stopPropagation(); if (Date.now() - t0 < 300 || c._done) return; c._done = 1; try { CQ.snd(); } catch (er) {} bye(); }; g.onclick = go; c.onclick = go; const RT = window.K.games.FZ_RITMO, au = RT && RT.autoMs(); if (au) { c.classList.add('fzb-auto'); c.style.setProperty('--au', au + 'ms'); setTimeout(() => { if (!c._done) { c._done = 1; bye(); } }, au); } }, Math.min(o.ms || 1500, 900)); } else setTimeout(bye, o.ms || 1500); });

  // ---------- limpiar emojis de un texto de anuncio: emblema dibujado, ficha o nada ----------
  const EMO = /([0-9#*])\uFE0F?\u20E3|(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}])(?:\uFE0F|\u200D(?:\p{Extended_Pictographic})|[\u{1F3FB}-\u{1F3FF}])*\uFE0F?/gu;
  const clean = (html) => String(html ?? '').replace(EMO, (m, d) => { if (d) return `<i class="kc-num">${d}</i>`; if (m.startsWith('🎉')) return '<i class="fz-coin kc-coin"></i>'; const k = kindOf(m); return k ? `<i class="kc-bi">${emb(k)}</i>` : ''; }).replace(/^(\s|&nbsp;)+/, '');
  const KJ = { duelo: ['決闘', '#ff5a3d'], premio: ['賞', '#ffb800'], lluvia: ['雨', '#ffc21a'], mapache: ['狸', '#c07a3a'], zorro: ['狐', '#ff6b3d'], remolino: ['渦', '#21c4d8'], viento: ['風', '#5ad1ff'], fiesta: ['祭', '#ff4da6'], articulo: ['贈', '#b45cff'], bache: ['穴', '#9a7a55'], reversa: ['逆', '#ffb02e'], cambio: ['換', '#3d8bff'], tablero: ['運', '#ff4d6d'], torii: ['社', '#ff3b3b'], tienda: ['店', '#ff9a3d'], estrella: ['星', '#ffd45a'], evento: ['謎', '#2bd17f'] };
  // anuncio grande si el texto empieza con emoji y un título «<b>¡…!</b>»
  const event = (html, ms) => { const m = /^\s*((?:\p{Extended_Pictographic})(?:\uFE0F)?)\s*<b>(¡[^<]*)<\/b>\s*(?:<small>([\s\S]*?)<\/small>)?\s*$/u.exec(String(html || '')); if (!m) return null; const k = kindOf(m[1]); if (!k) return null;
    const kj = KJ[k] || ['', '#ffb800']; return card({ e: k, kanji: kj[0], color: kj[1], title: m[2], subHtml: m[3] ? clean(m[3]) : '', ms: Math.max(1300, ms || 1500) }); };
  // quita emojis de los textos de un cuadro (menos lo que coincida con skip): emblema dibujado si lo hay
  const scrub = (root, skip) => { if (!root) return; const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), ns = []; let n; while ((n = tw.nextNode())) { EMO.lastIndex = 0; if (EMO.test(n.nodeValue) && !(skip && n.parentElement && n.parentElement.closest(skip))) ns.push(n); }
    ns.forEach(t => { EMO.lastIndex = 0; const h = clean(esc(t.nodeValue)); const sp = document.createElement('span'); sp.innerHTML = h; t.replaceWith(...sp.childNodes); }); };
  G.KCINE = { emb, wipe, versus, card, off, noEmo, SND, kindOf, clean, event, scrub };
})();
