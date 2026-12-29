// Kotodama Fiesta Japón en inglés. Solo se carga con el juego en inglés (la pide fiesta-japon-ini.js).
// El juego está escrito en español: aquí se cambia cada texto justo antes de pintarse (pantalla, lienzos 3D y voz).
// Un texto nuevo del juego necesita su línea en DIC; § es un hueco. KFJ.faltan guarda lo que salió sin traducir.
// Lo genera tools/textos-en.py desde fiesta-japon-en.tsv: el diccionario se edita allí.
(() => {
  const DIC = __DIC__;
  const M = new Map(Object.entries(DIC)), MAY = new Map(), POR = new Map(), PLA = [], faltan = new Set(), cache = new Map();
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), LET = /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/, ES = /[ñ¿¡]|(^|[^\wáéíóúñ])(el|la|los|las|de|del|una?|con|por|para|que|tu|tus|en|es|y|se|su|al|más|está|casillas?|fichas?|turno|juega|elige|gana|toca)(?=$|[^\wáéíóúñ])/i;
  for (const [k, v] of M) {
    if (k.includes('§')) { const lit = k.replace(/§/g, ''); if ((lit.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g) || []).length > 1) PLA.push([new RegExp('^' + k.split('§').map(esc).join('([\\s\\S]*?)') + '$'), v, lit.length]); continue; }
    if (LET.test(k)) { const u = k.toUpperCase(); if (u !== k) MAY.set(u, v.toUpperCase()); }
    const w = k.match(/[\wÁÉÍÓÚÜÑáéíóúüñ]+/); if (!w || (k.length < 4 && !/\s/.test(k))) continue;
    const i = w[0]; (POR.get(i) || POR.set(i, []).get(i)).push([k, v, w.index]);
  }
  PLA.sort((a, b) => b[2] - a[2]); for (const L of POR.values()) L.sort((a, b) => b[0].length - a[0].length);
  const letra = (c) => !!c && /[\wÁÉÍÓÚÜÑáéíóúüñ]/.test(c);
  // sin frase entera: cambia los trozos conocidos más largos
  const trozos = (s) => {
    let out = '', pos = 0; const re = /[\wÁÉÍÓÚÜÑáéíóúüñ]+/g; let m, resto = '';
    while ((m = re.exec(s))) {
      const L = POR.get(m[0]); if (!L) continue;
      for (const [k, v, d] of L) { const a = m.index - d; if (a < pos || !s.startsWith(k, a)) continue; const z = a + k.length; if (letra(k[k.length - 1]) && letra(s[z])) continue; resto += s.slice(pos, a) + ' '; out += s.slice(pos, a) + v; pos = z; re.lastIndex = z; break; }
    }
    resto += s.slice(pos); if (ES.test(resto) && faltan.size < 400) faltan.add(s);
    return out + s.slice(pos);
  };
  const nucleo = (s, n) => {
    const d = M.get(s) ?? MAY.get(s); if (d !== undefined) return d;
    if (n < 4) for (const [re, v, lit] of PLA) { if (s.length > lit * 5 + 40) continue; // una plantilla corta no parte un párrafo
      const m = re.exec(s); if (m) { let i = 1; return v.replace(/§/g, () => tr(m[i++] || '', n + 1)); } }
    return trozos(s);
  };
  const tr = (s, n = 0) => {
    if (typeof s !== 'string' || s.length > 4000 || !LET.test(s)) return s;
    let r = cache.get(s); if (r !== undefined) return r;
    const a = s.match(/^\s*/)[0], z = s.slice(a.length).match(/\s*$/)[0], c = s.slice(a.length, s.length - z.length);
    r = a + nucleo(c.replace(/\s+/g, ' '), n) + z;
    if (cache.size > 6000) cache.clear(); cache.set(s, r); cache.has(r) || cache.set(r, r); return r;
  };
  const ATR = ['aria-label', 'title', 'placeholder', 'alt'], hecho = new WeakMap(), orig = new WeakMap(), NO = /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/;
  const nodo = (t) => { const p = t.parentNode; if (!p || NO.test(p.nodeName) || hecho.get(t) === t.data) return; const r = tr(t.data); const o = t.data; hecho.set(t, r); if (r !== o) { t.data = r; orig.set(t, [r, o]); } };
  // el juego compara lo que hay escrito con su texto en español: al leerlo se le devuelve el original
  const PT = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
  Object.defineProperty(Node.prototype, 'textContent', { ...PT, get() { const h = this.nodeType === 1 && this.firstChild; if (h && h === this.lastChild && h.nodeType === 3) { const x = orig.get(h); if (x && x[0] === h.data) return x[1]; } return PT.get.call(this); } });
  const atr = (e) => { for (const a of ATR) { const v = e.getAttribute(a); if (v) { const r = tr(v); if (r !== v) e.setAttribute(a, r); } } };
  const arbol = (e) => { if (e.nodeType === 3) return nodo(e); if (e.nodeType !== 1 || NO.test(e.nodeName)) return; atr(e); const w = document.createTreeWalker(e, 5); let x; while ((x = w.nextNode())) x.nodeType === 3 ? nodo(x) : atr(x); };
  new MutationObserver(L => { for (const m of L) { if (m.type === 'characterData') nodo(m.target); else if (m.type === 'attributes') atr(m.target); else m.addedNodes.forEach(arbol); } })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATR });
  for (const C of [window.CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D]) if (C) for (const f of ['fillText', 'strokeText', 'measureText']) { const o = C.prototype[f]; C.prototype[f] = function (t, ...r) { return o.call(this, tr(String(t)), ...r); }; }
  KFJ.tr = tr; KFJ.faltan = faltan;
})();
