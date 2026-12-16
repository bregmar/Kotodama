// Kotodama: cofres sorpresa al terminar lecciones bien hechas (premios al azar) y fichas de fiesta 🎉
(function () {
const A = window.ARENA;
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// fichas de fiesta: se ganan en el tablero de fiesta y en cofres; se cambian por Esencia (no son la mesada)
K.fichas = (P) => (P.fiesta = P.fiesta || { f: 0, tot: 0 });
K.fichaGain = (P, n) => { const F = K.fichas(P); n = Math.max(0, Math.round(n)); F.f += n; F.tot += n; return n; };
K.FICHA_ESS = 2; // 1 ficha = 2 Esencia

// tabla de premios (peso, tipo)
const TABLE = [
  [34, 'ess'], [22, 'fichas'], [14, 'ess2'], [10, 'xp'], [8, 'dojo'], [7, 'egg'], [5, 'jackpot']
];
const pick = () => { const tot = TABLE.reduce((a, b) => a + b[0], 0); let r = Math.random() * tot; for (const [w, k] of TABLE) { r -= w; if (r <= 0) return k; } return 'ess'; };
// ¿sale cofre? más seguido con 3 estrellas; uno asegurado si llevas 5 lecciones seguidas sin cofre
K.rollChest = (P, stars) => {
  const F = K.fichas(P); F.dry = (F.dry || 0) + 1;
  const p = .22 + (stars === 3 ? .12 : 0);
  if (Math.random() > p && F.dry < 5) return null;
  F.dry = 0; const k = pick(), r = { k };
  if (k === 'ess') r.n = K.essGain(P, 25 + Math.floor(Math.random() * 30));
  else if (k === 'ess2') r.n = K.essGain(P, 70 + Math.floor(Math.random() * 50));
  else if (k === 'fichas') r.n = K.fichaGain(P, 15 + Math.floor(Math.random() * 25));
  else if (k === 'xp') { r.n = 30 + Math.floor(Math.random() * 30); K.addXP(P, r.n); }
  else if (k === 'dojo') { const a = A && A.st ? A.st(P) : null; if (!a) { r.k = 'ess'; r.n = K.essGain(P, 40); } else { r.n = 10 + Math.floor(Math.random() * 11); a.dojo.spent = (a.dojo.spent || 0) - r.n; } }
  else if (k === 'jackpot') { r.n = K.essGain(P, 150); r.f = K.fichaGain(P, 50); }
  else if (k === 'egg') { // criatura extra al azar (no adelanta ni atrasa las que se ganan practicando)
    const a = A && A.st ? A.st(P) : null, owned = a ? new Set(Object.values(a.coll).map(c => c.sp)) : new Set();
    const pool = A ? A.SPECIES.filter(s => (typeof s.unit === 'number' || typeof s.zone === 'number') && !owned.has(s.id) && (!A.READY || (A.READY.has ? A.READY.has(s.id) : A.READY.includes(s.id)))) : [];
    if (!a || !Object.keys(a.coll).length || !pool.length) { r.k = 'ess2'; r.n = K.essGain(P, 90); }
    else { const s = pool[Math.floor(Math.random() * pool.length)]; a.bonus = (a.bonus || 0) + 1; const uid = A.giveBonus(P, s.id); r.sp = s.id; r.uid = uid; }
  }
  return r;
};
const LABEL = (r) => r.k === 'ess' || r.k === 'ess2' ? [`✨ +${r.n} Esencia`, r.k === 'ess2' ? '¡Esencia doble!' : 'Para entrenar a tus criaturas']
  : r.k === 'fichas' ? [`🎉 +${r.n} fichas de fiesta`, 'Úsalas en la Fiesta Kotodama o cámbialas por Esencia']
  : r.k === 'xp' ? [`⭐ +${r.n} XP secretos`, '¡Puntos extra escondidos!']
  : r.k === 'dojo' ? [`🥋 +${r.n} puntos de dojo`, 'Para subir de rango los ataques']
  : r.k === 'jackpot' ? [`🎰 ¡PREMIO MAYOR!`, `+${r.n} Esencia y +${r.f} fichas de fiesta`]
  : r.k === 'egg' ? ['🥚 ¡Huevo misterioso!', 'Una criatura extra se unió a tu colección'] : ['', ''];
K.chestCard = (r) => r ? `<div class="chest" id="chest"><div class="chest-box"><div class="chest-rays"></div><div class="chest-lid"></div><div class="chest-body"></div><div class="chest-lock">?</div></div><div class="chest-txt"><b>¡Cofre sorpresa!</b><small>Tócalo para abrirlo</small></div></div>` : '';
K.chestWire = (r, P) => {
  const el = document.getElementById('chest'); if (!el || !r) return;
  let opened = false; const tone = K.tone, sfxOn = () => K.sfx && K.sfx.on;
  el.onclick = () => { if (opened) return; opened = true; el.classList.add('shake');
    if (sfxOn()) { [0, .12, .24, .36].forEach((t, i) => K.noise(t, .08, .25, 900 + i * 300)); }
    setTimeout(() => { el.classList.remove('shake'); el.classList.add('open'); const [t, s] = LABEL(r);
      if (sfxOn()) { [0, 4, 7, 12, 16].forEach((x, k) => tone(523 * Math.pow(2, x / 12), k * .07, .5, 'triangle', .1)); if (r.k === 'jackpot' || r.k === 'egg') [0, 4, 7, 12].forEach((x, k) => tone(392 * Math.pow(2, x / 12), .5 + k * .12, .6, 'square', .05)); }
      const b = el.getBoundingClientRect(); K.burst && K.burst(b.left + b.width / 2, b.top + b.height / 3, r.k === 'jackpot' ? 40 : 22); if (r.k === 'jackpot' || r.k === 'egg') K.petals && K.petals(60);
      el.querySelector('.chest-txt').innerHTML = `<b class="pop">${esc(t)}</b><small>${esc(s)}</small>${r.k === 'egg' && A ? `<img class="chest-egg" src="${A.imgOf(r.sp, 0)}" alt="">` : ''}`;
      K.save && P && K.save(P.id); }, 700); };
};
})();
