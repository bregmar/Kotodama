// Kotodama · Kana: hiragana y katakana con imágenes (estilo Dr. Moku, dibujos e historias propios).
// Datos: kana-h1/h2/k1/k2.js → window.KANA_D['あ'] = ['a', 'historia', 'dibujo SVG (viewBox 0 0 100 100) pensado alrededor del kana'].
(() => {
  const K = window.K; if (!K || !K.gram) return;
  const FILES = ['kana-h1.js', 'kana-h2.js', 'kana-k1.js', 'kana-k2.js'];
  let loading = null;
  const ready = () => loading || (loading = Promise.all(FILES.map(f => new Promise(res => { const s = document.createElement('script'); s.src = f; s.onload = s.onerror = res; document.head.appendChild(s); }))));
  // el kana se dibuja ENCIMA de la escena, siempre igual: así el dibujo de cada hilo se alinea con sus trazos
  const GLYPH = (ch, col) => `<text x="50" y="52" font-family="'M PLUS Rounded 1c',sans-serif" font-weight="800" font-size="76" text-anchor="middle" dominant-baseline="central" fill="${col || '#1b1530'}" fill-opacity=".86">${ch}</text>`;
  const art = (ch, glyph = true) => { const d = (window.KANA_D || {})[ch]; if (K.kanji && K.kanji.drawing) K.kanji.drawing({ t: 'r', c: '' });
    return `<svg viewBox="0 0 100 100" class="kn-svg" aria-hidden="true">${d ? d[2] : ''}${glyph ? GLYPH(ch) : ''}</svg>`; };
  K.kana = { ready, art, GLYPH };
})();
