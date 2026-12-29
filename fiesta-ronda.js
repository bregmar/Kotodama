// Kotodama: anuncio cinematográfico de cada ronda en el tablero de la Fiesta (pedido de Mario, 2026-12-17)
// Pincelada de tinta, sol rojo, sello con «第N回» en kanji y voz de anunciador original (joven, potente y grave, generada con IA para Kotodama) que grita «¡Ronda N!».
// Dura ~2.5 s y se salta tocando la pantalla. Sin emojis.
(function () {
const G = K.games = K.games || {};
const Z = () => G.FZK;
const ac = () => K.sfx && K.sfx.on && K.ac && K.ac();
const tone = (...a) => { if (ac() && Z()) Z().tone(...a); };
const noise = (t0, d, v, f) => G.FZK?.fxNoise?.(t0, d, v, f);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const KN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const kan = (n) => n <= 0 ? '〇' : n < 10 ? KN[n] : (n >= 20 ? KN[Math.floor(n / 10)] : '') + '十' + KN[n % 10];

// ---------- voz: un mp3 corto por ronda, decodificado con WebAudio (en iOS suena sin clave de Azure) ----------
// Sólo se necesita la ronda actual, la siguiente y el último aviso.
// Soltar además la promesa resuelta para no retener una segunda referencia.
const buf=new Map(), load=new Map();
const get=k=>{
  if(window.KFJ?.en || K.VOZ?.off?.() || document.hidden)return null; // la grabación dice «¡Ronda N!» en español
  const a=ac();
  if(!a)return null;
  if(buf.has(k))return Promise.resolve(buf.get(k));
  if(load.has(k))return load.get(k);
  const tarea=fetch(`snd/ronda-anunciador/${k}.mp3`).then(r=>{
    if(!r.ok)throw Error('Anuncio de ronda no disponible');
    return r.arrayBuffer();
  }).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no)?.catch(no))).then(b=>{
    if(document.hidden || K.VOZ?.off?.())return;
    if(buf.size===3)buf.delete(buf.keys().next().value);
    buf.set(k,b);
  }).catch(()=>null).finally(()=>load.delete(k));
  load.set(k,tarea);
  return tarea;
};
if(typeof document!=='undefined')document.addEventListener?.('visibilitychange',()=>{
  if(document.hidden){cerrarVoz();buf.clear();}
});
// Al saltarse el cartel, la locución no debe tapar el turno siguiente.
let actual = null;
const cerrarVoz = () => {
  if (!actual) return;
  const { src, g } = actual, t = src.context.currentTime;
  actual = null;
  g.gain.setTargetAtTime(0, t, .012);
  src.stop(t + .06);
  K.VOZ?.reserva?.(0,src);
};
const play = (k) => {
  try {
    if (K.VOZ?.off?.() || document.hidden || window.kPause?.paused) return 0;
    const a = ac();
    const b=buf.get(k);
    if (a?.state!=='running' || !b) return 0;
    cerrarVoz();
    const src = a.createBufferSource(), g = a.createGain();
    const t=a.currentTime+.031, base=1.075;
    const dur=b.duration/base;
    g.gain.value=k==='ult'?.68:.61;
    src.playbackRate.value=base;
    src.buffer=b; src.connect(g).connect(a.destination);
    K.VOZ?.narrar?.(src,k==='ult'?'ultima':'presentador',t,0,b.duration,base);
    src.onended = () => {
      src.disconnect(); g.disconnect();
      if (actual?.src === src) {actual=null;K.VOZ?.reserva?.(0,src);}
    };
    actual = { src, g };
    K.VOZ?.reserva?.((dur+.031)*1000,src,cerrarVoz);
    src.start(t);
    return dur+.031;
  } catch (e) { return 0; }
};
const key = (n) => n >= 1 && n <= 30 ? 'r' + n : null;

// tambor taiko + campanita (sintetizados)
const taiko = (t0 = 0, v = .32) => { tone(78, t0, .42, 'sine', v, 44); tone(156, t0, .12, 'triangle', v * .35, 90); noise(t0, .07, v * .35, 900); };
const chime = (t0) => [0, 7, 12].forEach((s, k) => { const f = 1047 * Math.pow(2, s / 12); tone(f, t0 + k * .06, .5, 'sine', .045); tone(f * 2, t0 + k * .06, .25, 'sine', .015); });

// pincelada (forma propia) con borde seco por la textura de ruido
const INK = `<svg class="rd-ink" viewBox="0 0 1000 220" preserveAspectRatio="none" aria-hidden="true"><defs><filter id="rdRough" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".018 .09" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="26"/></filter>
<linearGradient id="rdInkG" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2a1a14"/><stop offset=".5" stop-color="#0d0807"/><stop offset="1" stop-color="#241410"/></linearGradient></defs>
<g filter="url(#rdRough)" fill="url(#rdInkG)"><path d="M18 128 C60 92 150 66 260 58 C420 46 600 40 760 44 C860 47 930 56 984 70 C990 92 978 118 962 138 C900 152 820 160 700 166 C540 174 380 176 240 170 C150 166 80 156 30 148 Z"/>
<path d="M700 60 L992 74 L996 80 L720 72 Z" opacity=".75"/><path d="M640 160 L968 140 L972 148 L660 172 Z" opacity=".7"/><path d="M820 100 L998 104 L996 110 L830 108 Z" opacity=".55"/></g></svg>`;

let fontP = null; const font = () => fontP || (fontP = (async () => { try { if ([...document.fonts].some(f => f.family.replace(/"/g, '') === 'KotoDice')) return; const f = new FontFace('KotoDice', 'url(fonts/potta-digits.woff2)'); await f.load(); document.fonts.add(f); } catch (e) {} })());
G.FZ_RONDA = async (S, n, tot, subs = []) => { font();
  const ov = document.getElementById('fzov'); if (!ov || !S) return;
  const last = n === tot && tot > 1, k = key(n);
  G.FZ_NET && G.FZ_NET.msg(`Ronda <b>${n}</b> de ${tot}${last ? '<small>¡Última ronda!</small>' : ''}`);
  if (k) get(k); if (last) get('ult'); const nk = key(n + 1); if (nk && n + 1 <= tot) setTimeout(() => {if(G._fz?.()===S && !S.st?.dead)get(nk);}, 3000);
  const d = document.createElement('div'); d.className = 'fz-rd' + (last ? ' last' : '');
  const sparks = Array.from({ length: 14 }, (_, i) => `<i style="--a:${(i * 360 / 14 + Math.random() * 14).toFixed(0)}deg;--d:${(.55 + Math.random() * .5).toFixed(2)}"></i>`).join('');
  d.innerHTML = `<div class="rd-dim"></div><div class="rd-sun"><div class="rd-rays"></div></div>${INK}
    <div class="rd-row"><div class="rd-seal"><span>第</span><b>${[...kan(n)].map(c => `<i>${c}</i>`).join('')}</b><span>回</span></div>
    <div class="rd-txt"><span class="rd-w">RONDA</span><span class="rd-n" data-n="${n}">${n}</span></div></div>
    <div class="rd-sp">${sparks}</div>
    <div class="rd-sub">${last ? '<b>¡Última ronda!</b>' : `de ${tot}`}${subs.filter(Boolean).map(s => `<em>${s}</em>`).join('')}</div>`;
  ov.appendChild(d);
  let skip = false, wake = null; const nap = (ms) => new Promise(r => { const t = setTimeout(r, ms); wake = () => { clearTimeout(t); r(); }; });
  d.addEventListener('pointerdown', (e) => { e.stopPropagation(); skip = true; cerrarVoz(); wake && wake(); });
  taiko(0, .26); taiko(.16, .2);
  await nap(330); if (!skip) { taiko(0, .4); noise(0, .2, .06, 2600); }
  if (k && load.has(k)) await Promise.race([load.get(k), sleep(250)]);
  if (!skip) { await nap(160); if (!skip) { const dur = play(k || ''); chime(.05); if (last && dur) setTimeout(() => { if (!skip && d.isConnected) play('ult'); }, dur * 1000 + 150); } }
  if (!skip) await nap(last ? 2900 : 1800);
  d.classList.add('out'); await sleep(skip ? 260 : 420); d.remove();
};
G.FZ_RONDA.kan = kan;
})();
