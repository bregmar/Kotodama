// Kotodama Fiesta Japón: edición independiente (Apple TV, iPad y navegador). Va PRIMERO en fiesta-japon.html.
// Guarda aparte de la app familiar: comparte dirección con ella, así que cada clave lleva el prefijo «fj:».
(() => {
  window.KFJ = { tv: /[?&]tv\b/.test(location.search) || !!window.KFJ_TV };
  window.CONTENT = window.CONTENT || {};
  const real = window.localStorage, PRE = 'fj:';
  const claves = () => { const L = []; for (let i = 0; i < real.length; i++) { const k = real.key(i); if (k.startsWith(PRE)) L.push(k.slice(PRE.length)); } return L; };
  const api = {
    getItem: (k) => real.getItem(PRE + k), setItem: (k, v) => real.setItem(PRE + k, v), removeItem: (k) => real.removeItem(PRE + k),
    clear: () => claves().forEach(k => real.removeItem(PRE + k)), key: (i) => claves()[i] ?? null
  };
  const caja = new Proxy(api, {
    get: (t, k) => typeof k !== 'string' ? undefined : k === 'length' ? claves().length : k in t ? t[k] : real.getItem(PRE + k) ?? undefined,
    set: (t, k, v) => { real.setItem(PRE + String(k), v); return true; },
    deleteProperty: (t, k) => { real.removeItem(PRE + String(k)); return true; },
    has: (t, k) => k in t || real.getItem(PRE + String(k)) != null,
    ownKeys: () => claves(),
    getOwnPropertyDescriptor: (t, k) => { const v = real.getItem(PRE + String(k)); return v == null ? undefined : { value: v, writable: true, enumerable: true, configurable: true }; }
  });
  try { Object.defineProperty(window, 'localStorage', { configurable: true, get: () => caja }); } catch (e) { console.warn('guardado', e); }
  KFJ.aislado = window.localStorage === caja;
  try {
    if (!caja.kFjIdioma) caja.kFjIdioma = /^es/i.test(navigator.language || 'es') ? 'es' : 'en';
    KFJ.en = caja.kFjIdioma === 'en';
    if (KFJ.tv) { caja.kModoTV = '1'; }
    if (!caja.kFjVoz) { caja.kFjVoz = '1'; caja.kFjVozIni = KFJ.en ? 'en' : 'es'; }
  } catch (_) { }
  document.documentElement.lang = KFJ.en ? 'en' : 'es';
  // En la tele se ve de lejos: se acomoda como en 1280×720 y así todo sale 1.5 veces más grande. El 3D conserva su nitidez.
  if (window.KFJ_TV) {
    const m = document.querySelector('meta[name=viewport]'); if (m) m.content = 'width=1280, viewport-fit=cover';
    const n = +(location.search.match(/[?&]nitidez=([\d.]+)/) || [])[1] || 1.5; Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => n });
  }
  if (KFJ.en) document.write('<script src="fiesta-japon-en.js"><\/script>');
  document.documentElement.classList.add('kfj'); document.documentElement.classList.toggle('kfj-tv', KFJ.tv);
})();
