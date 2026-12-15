// Mascotas 3D (imágenes generadas en Canva), una por tipo de ejercicio, con medalla y título por nivel.
(function () {
  const M = {
    capi: { name: 'Capi', animal: 'capibara', cat: 'Vocabulario', color: '#c98b5a' },
    oka: { name: 'Oka', animal: 'okapi', cat: 'Escuchar', color: '#7b4a3a' },
    kitsu: { name: 'Kitsu', animal: 'kitsune', cat: 'Pronunciación', color: '#ff8a3d' },
    wombi: { name: 'Wombi', animal: 'wombat', cat: 'Escritura', color: '#8d7a6b' },
    baku: { name: 'Baku', animal: 'baku', cat: 'Oraciones', color: '#9b7fd6' },
    tanu: { name: 'Tanu', animal: 'tanuki', cat: 'Verbos', color: '#9b7b5b' },
    ryu: { name: 'Ryu', animal: 'dragón', cat: 'Repaso y flashcards', color: '#2bb3a3' },
    koma: { name: 'Koma', animal: 'komainu', cat: 'Exámenes', color: '#e8453c' },
    kappa: { name: 'Kappa', animal: 'kappa', cat: 'Kana', color: '#5fae6b' }
  };
  // títulos y colores por nivel (índice de banda)
  const RANKS = [
    { t: 'Semillita', c: '#ffb42e' }, { t: 'Aprendiz', c: '#3d8bff' }, { t: 'Viajero', c: '#3cc47c' },
    { t: 'Explorador', c: '#8e7cff' }, { t: 'Guardián', c: '#e8453c' }, { t: 'Sabio', c: '#2bb3a3' }, { t: 'Maestro', c: '#d4a017' }, { t: 'Leyenda', c: '#ff5fa2' }
  ];
  window.MASCOTS = M; window.RANKS = RANKS;
  // mascot(id, mood, size, level) ; level = {b, label} opcional
  window.mascot = (id, mood = 'idle', size = 120, level) => {
    const d = M[id] || M.capi;
    const medal = level && level.label ? `<span class="medal" style="background:${RANKS[level.b % RANKS.length].c}">${String(level.label).replace(/[<>&"]/g, '')}</span>` : '';
    return `<span class="masc masc-${mood}" style="width:${size}px;height:${size}px" role="img" aria-label="${d.name}, ${d.animal}"><img src="img/${id}.png" alt="" draggable="false">${medal}</span>`;
  };
})();
