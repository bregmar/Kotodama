// fiesta-cuadros.js — cuadros de texto del tablero con acabado de videojuego (Mario 2026-12-18).
// Diseño propio: placa de laca índigo con canto dorado de koban, emblema redondo arriba (símbolo dibujado o kanji de pincel),
// letras grandes y claras, botones de laca roja e índigo. Sin emojis: cada emoji se cambia por un dibujo o se quita.
// Los avisos del tablero (banner) ya no se van solos: esperan a que se toque «Seguir» (también con el control).
// G.FZ_CUADRO.ask(o) · .ban(b, html, cls) → promesa o null · .clean(html) · .tanuki() ; localStorage.kFzCuadro='0' lo apaga.
(() => {
const G = K.games = K.games || {};
const off = () => { try { return localStorage.getItem('kFzCuadro') === '0'; } catch (e) { return false; } };
// emoji → emblema: g = símbolo dibujado de fiesta-glifos.js · k = kanji de pincel
const EMB = { '⛩': 'g:torii', '🏪': 'k:店', '🛍': 'k:店', '🎒': 'k:袋', '⚔': 'k:戦', '🤫': 'k:秘', '㊞': 'k:印', '🧪': 'k:試', '⚠': 'g:warn', '🙏': 'k:礼', '🌧': 'k:雨', '🦝': 'g:tanuki',
  '🌀': 'g:swirl', '🌪': 'k:風', '🎊': 'k:祭', '🎉': 'k:祭', '🎁': 'k:贈', '🕳': 'k:穴', '🦊': 'k:狐', '🔁': 'k:替', '🔄': 'k:逆', '⏭': 'k:飛', '🏆': 'g:trophy', '🤝': 'k:和', '🎲': 'k:賽',
  '📖': 'k:帳', '🔀': 'k:道', '🚪': 'k:出', '🎮': 'k:遊', '🪙': 'k:福', '⭐': 'g:star', '✨': 'g:sparkle', '🌊': 'g:wave', '🪨': 'g:rock', '🧘': 'g:lotus', '🔔': 'g:bell' };
const KEY = (m) => [...String(m).replace(/[\uFE0F\uFE0E\u20E3]/g, '')][0];
const RX = /(?:\p{Extended_Pictographic}|[㊞㊗])(?:\uFE0F|\uFE0E|\u20E3|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic}\uFE0F?)*/gu;
const RX1 = /^\s*((?:\p{Extended_Pictographic}|[㊞㊗])(?:\uFE0F|\uFE0E|\u200D\p{Extended_Pictographic}\uFE0F?)*)\s*/u;
const embHTML = (m, cls = '') => { const e = EMB[KEY(m)] || (G.FZ_GLYPHOF && G.FZ_GLYPHOF(m) ? 'g:' + G.FZ_GLYPHOF(m) : 'k:祭'); const [t, v] = [e.slice(0, 1), e.slice(2)];
  const u = t === 'g' && G.FZ_GLYPH ? G.FZ_GLYPH(v) : null; return `<span class="fzq-emb ${cls}" aria-hidden="true">${u ? `<img src="${u}" alt="" draggable="false">` : `<b>${t === 'g' ? '祭' : v}</b>`}</span>`; };
// emoji suelto dentro del texto: dibujo pequeño si existe; las fichas de fiesta (🎉) son una moneda dibujada en CSS; lo demás se quita
const inl = (m) => { const k = KEY(m); if (k === '🎉' || k === '🎊' || k === '🪙') return '<i class="fzq-coin" aria-hidden="true"></i>'; const n = G.FZ_GLYPHOF && G.FZ_GLYPHOF(m) || (EMB[k] && EMB[k][0] === 'g' ? EMB[k].slice(2) : null); return n && G.FZ_GLYPHH ? G.FZ_GLYPHH(n, 'fz-gl fzq-gl') : ''; };
const cleanStr = (s) => String(s).replace(RX, inl).replace(/ {2,}/g, ' ');
// cambia los emojis en los textos de un nodo (sin tocar <img> ni atributos)
const cleanNode = (root) => { const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = []; let n; while ((n = tw.nextNode())) { RX.lastIndex = 0; if (RX.test(n.nodeValue)) list.push(n); }
  list.forEach(t => { const sp = document.createElement('span'); RX.lastIndex = 0; sp.innerHTML = cleanStr(t.nodeValue.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))); t.replaceWith(...sp.childNodes); }); };
// el primer elemento que solo trae un emoji (o un ㊞) es el emblema del cuadro
const takeEmblem = (box) => { const first = box.firstElementChild; if (first && !first.children.length) { const tx = first.textContent.trim(); RX.lastIndex = 0; const m = tx.match(RX1); if (m && m[0].trim() === tx) { first.remove(); return m[1]; } }
  const h = box.querySelector('h3,.fz-fq'); if (h && h.firstChild && h.firstChild.nodeType === 3) { const m = h.firstChild.nodeValue.match(RX1); if (m) { h.firstChild.nodeValue = h.firstChild.nodeValue.slice(m[0].length); return m[1]; } } return null; };
G.FZ_CUADRO = {
  get on() { return !off(); },
  clean: cleanStr, cleanNode, emb: embHTML,
  // ¿Pides el sello? y demás preguntas del tablero
  ask(o) { if (off() || !o) return; const box = o.querySelector('.fz-ask'); if (!box) return; if (o.classList.contains('fz-fork')) { cleanNode(box); return; }
    const em = takeEmblem(box); box.classList.add('fzq'); if (em) { box.classList.add('fzq-has'); box.insertAdjacentHTML('afterbegin', embHTML(em)); }
    const h = box.querySelector('h3'); if (h && !h.textContent.trim()) h.remove();
    cleanNode(box); box.querySelectorAll('.fz-btns .btn').forEach((b, k, all) => { b.classList.add('fzq-b'); if (all.length === 2) b.closest('.fz-btns').classList.add('fzq-two'); }); },
  // aviso del tablero: se arma la placa y, fuera de los minijuegos, espera a que se toque «Seguir»
  ban(b, html, cls = '') { if (off() || !b) return null; const big = /class="big"/.test(html) || /\bcd\b/.test(cls), mini = !!G.FZ_CURM; if (big) return null;
    const m = String(html).match(RX1); let body = m ? String(html).slice(m[0].length) : String(html); const lead = m ? m[1] : (/㊞/.test(String(html).slice(0, 60)) ? '㊞' : null); if (!m && lead) body = body.replace(/<span[^>]*>㊞<\/span>\s*/, '');
    b.classList.add('fzb'); if (/\bnb\b/.test(cls) || mini) b.classList.add('fzb-quick');
    b.innerHTML = `${lead ? embHTML(lead, 'sm') : ''}<div class="fzb-t">${cleanStr(body)}</div>`;
    if (mini || /\bnb\b/.test(cls)) return null;
    const btn = document.createElement('button'); btn.className = 'btn fzb-go'; btn.innerHTML = '<span>Seguir</span><i aria-hidden="true"></i>'; b.appendChild(btn); b.classList.add('fzb-wait');
    return new Promise(res => { const t0 = Date.now(); let done = false; const fin = () => { if (done) return; done = true; clearInterval(iv); res(); };
      const go = (e) => { if (e) e.stopPropagation(); if (Date.now() - t0 < 350) return; try { G.FZ_CUADRO.snd(); } catch (er) {} fin(); };
      btn.onclick = go; b.onclick = go; const iv = setInterval(() => { if (!b.isConnected) fin(); }, 250);
      const au = G.FZ_RITMO && G.FZ_RITMO.autoMs(); if (au) { b.classList.add('fzb-auto'); b.style.setProperty('--au', au + 'ms'); setTimeout(fin, au); } /* ritmo: en el turno de la compu sigue solo (barrita que se llena); tocar adelanta */ }); },
  snd() { const A = K.audio && K.audio.ctx; const ac = A || (G._fzAC || (G._fzAC = window.AudioContext ? new AudioContext() : null)); if (!ac) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(880, t); o.frequency.exponentialRampToValueAtTime(1320, t + .07); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.07, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .16); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .18); },
  // retrato redondo del jugador (cara + nombre en placa), para duelos y apuestas
  face(src, name, col = '#ffd45a', sub = '', cls = '') { const e = (t) => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    return `<span class="fzq-pj ${cls}" style="--c:${col}"><span class="fzq-pjc"><img src="${e(src)}" alt="" draggable="false"></span><b>${e(name)}</b>${sub ? `<small>${sub}</small>` : ''}</span>`; },
  vs(a, b) { return `<div class="fzq-duo">${a}<i class="fzq-vsm" aria-hidden="true">VS</i>${b}</div>`; },
  coin: '<i class="fzq-coin" aria-hidden="true"></i>',
  // placa del nombre del Tanuki (con su símbolo dibujado)
  tanuki() { const u = G.FZ_GLYPH && G.FZ_GLYPH('tanuki'); return `<b class="fzq-name">${u ? `<img src="${u}" alt="" draggable="false">` : ''}Tanuki</b>`; },
};
})();
