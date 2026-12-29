// fiesta-tienda.js — cinemática premium al entrar a la Tienda de Tanuki (pedido de Mario, 2026-12-18: «todos deben tener su cinemática premium», sin emojis).
// G.FZ_TIENDA.intro(S, i) → promesa: la cámara se acerca a tu personaje, líneas de velocidad estilo anime, farolitos que se encienden
// uno a uno, cae el noren de «たぬき屋», corte de anime con Tanuki y el título, y el noren se abre para mostrar la tienda.
// La promesa termina justo cuando el noren empieza a abrirse: la tienda se pinta debajo y la capa se va sola.
// G.FZ_TIENDA.thanks() = voz «¡Arigatō!» o «¡Gracias por tu compra!». localStorage.kFzTienda = '0' la apaga (vuelve la cortina simple).
(() => {
const G = K.games = K.games || {};
const ac = () => K.sfx && K.sfx.on && K.ac && K.ac();
const tone = (f, t0, d, ty = 'sine', v = .1, f2) => G.FZK?.tone(f, t0, d, ty, v, f2);
const bell = (f, t0 = 0, d = .5, v = .07) => { tone(f, t0, d, 'sine', v); tone(f * 2, t0, d * .6, 'sine', v * .35); tone(f * 3.01, t0, d * .3, 'sine', v * .12); };
const noise = (t0, d, v, f) => G.FZK?.fxNoise?.(t0, d, v, f);
const taiko = (t0, v = .22) => { tone(95, t0, .45, 'sine', v, 55); tone(180, t0, .12, 'triangle', v * .4, 90); noise(t0, .08, v * .5, 500); };
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16];

// ---------- voz de Tanuki (mp3 corto con WebAudio, igual que el anuncio de rondas) ----------
const buf = {}, load = {};
const audible=()=>{
  if(document.hidden || window.kPause?.paused || K.VOZ?.off?.())return false;
  try{return localStorage.kVoces!=='0' && localStorage.kFzTienda!=='0';}
  catch(_){return true;}
};
const getV = (k) => { const a = audible() && ac(); if (!a) return null; if (buf[k]) return Promise.resolve(buf[k]); if (load[k]) return load[k];
  load[k] = fetch(`snd/tienda-tanuki/${k}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => a.decodeAudioData(b, ok, no)?.catch(no))).then(b => (buf[k] = b)).catch(() => { load[k] = null; return null; }); return load[k]; };
// Cortes medidos en los silencios del saludo y la despedida. «Irasshaimase»
// termina antes de abrir el menú. En español alternar con «Pasa, pasa».
// En inglés mantener las dos interjecciones japonesas de la tienda.
const tomas={hola:[[0,1.35],[1.465,1.28]],gracias:[[0,.80],[.88,1.46]]};
const turnos={hola:0,gracias:0};
let peticion=0, hablante;
function callar(){
  if(peticion && !hablante)K.VOZ?.reserva?.(0,peticion);
  peticion++;
  if(!hablante)return;
  const {a,g,n}=hablante;
  hablante=null;
  K.VOZ?.reserva?.(0,n);
  g.gain.cancelScheduledValues(a.currentTime);
  g.gain.setTargetAtTime(0,a.currentTime,.008);
  n.stop(a.currentTime+.034);
}
const say=async(k,vol=1)=>{
  if(!tomas[k] || !audible())return;
  callar();
  const turno=peticion,desde=performance.now(),idioma=K.VOZ?.lang?.();
  K.VOZ?.reserva?.(450,turno,callar);
  const b=await getV(k);
  if(turno!==peticion)return;
  K.VOZ?.reserva?.(0,turno);
  if(!b || !audible() || performance.now()-desde>450 || idioma!==K.VOZ?.lang?.())return;
  const a=ac();
  if(a?.state!=='running')return;
  const es=K.VOZ?.lang?.()!=='en';
  const [inicio,seg]=tomas[k][es?turnos[k]:0];
  if(es)turnos[k]=1-turnos[k];
  const n=a.createBufferSource(),g=a.createGain();
  const dur=Math.min(seg,b.duration-inicio);
  if(!(dur>.08))return;
  const t=a.currentTime+.038,vel=k==='hola'?1.085:1.062,fin=t+dur/vel;
  const nivel=vol*(k==='hola' ? .65 : 1);
  n.buffer=b;n.playbackRate.value=vel;
  K.VOZ?.narrar?.(n,k==='hola'?'bienvenida':'gracias',t,inicio,dur,vel);
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(nivel,t+.009);
  g.gain.setValueAtTime(nivel,fin-.04);
  g.gain.linearRampToValueAtTime(0,fin);
  n.connect(g).connect(a.destination);
  hablante={a,g,n};
  n.onended=()=>{
    n.disconnect();g.disconnect();
    if(hablante?.n===n){hablante=null;K.VOZ?.reserva?.(0,n);}
  };
  K.VOZ?.reserva?.(1000*(fin-a.currentTime),n,callar);
  K.MUS?.duck?.(1000*(fin-a.currentTime),.58);
  n.start(t,inicio,dur);
};

// ---------- piezas dibujadas (sin emojis) ----------
const lantern = (k, ch) => `<div class="tn-lan" style="--k:${k}"><i class="tn-cord"></i><div class="tn-cho"><b>${ch}</b></div><i class="tn-tas"></i></div>`;
const noren = () => `<div class="tn-noren"><div class="tn-rod"></div>
  <div class="tn-pan tn-p0"><span>た</span><span>ぬ</span></div><div class="tn-pan tn-p1"><div class="tn-crest"><b>狸</b></div></div><div class="tn-pan tn-p2"><span>き</span><span>屋</span></div></div>`;
const coins = (n) => Array.from({ length: n }, (_, k) => { const a = (k / n) * Math.PI * 2 + Math.random() * .4, r = 34 + Math.random() * 22; return `<i class="tn-cn" style="--x:${(Math.cos(a) * r).toFixed(1)}vmin;--y:${(Math.sin(a) * r * .8 - 6).toFixed(1)}vmin;--r:${(Math.random() * 720 - 360) | 0}deg;--d:${(Math.random() * .18).toFixed(2)}s"><s>福</s></i>`; }).join('');

// líneas de velocidad (canvas) que convergen hacia el centro, como en el anime
const speed = (cv) => { const g = cv.getContext('2d'); let on = true, t0 = performance.now();
  const fit = () => { const d = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; };
  fit(); const N = 90, L = Array.from({ length: N }, () => ({ a: Math.random() * Math.PI * 2, w: .004 + Math.random() * .012, r: .28 + Math.random() * .3, s: .6 + Math.random() * 1.4 }));
  const fr = (now) => { if (!on) return; const t = (now - t0) / 1000, W = cv.width, H = cv.height, cx = W / 2, cy = H * .46, R = Math.hypot(W, H) * .62; g.clearRect(0, 0, W, H);
    for (const l of L) { const r0 = R * (l.r + ((t * l.s * .9) % .35)), a = l.a + Math.sin(t * 2 + l.a) * .004; g.beginPath(); g.moveTo(cx + Math.cos(a - l.w) * R * 1.1, cy + Math.sin(a - l.w) * R * 1.1); g.lineTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a + l.w) * R * 1.1, cy + Math.sin(a + l.w) * R * 1.1); g.closePath();
      g.fillStyle = `rgba(255,${235 - (l.s * 30 | 0)},200,${.16 + l.s * .12})`; g.fill(); }
    requestAnimationFrame(fr); };
  requestAnimationFrame(fr); return () => { on = false; }; };

// la cámara del tablero se acerca de frente a tu personaje
const push = (S, i) => { try { const p = S.pl[i], st = S.st; if (!p || !p.obj || !st || !st.look) return; const k = st.portrait ? .78 : 1; st.look(p.obj.position.clone(), 4.2 * k, 2.6 * k); } catch (e) {} };

const intro = (S, i) => new Promise(done => {
  const p = S && S.pl[i]; if (!p) return done();
  getV('hola'); getV('gracias');
  const o = document.createElement('div'); o.className = 'tn-cine';
  o.innerHTML = `<div class="tn-dim"></div><canvas class="tn-speed"></canvas><div class="tn-glow"></div>
    <div class="tn-lans tn-l">${lantern(0, '福')}${lantern(1, '狸')}${lantern(2, '店')}</div><div class="tn-lans tn-r">${lantern(3, '店')}${lantern(4, '狸')}${lantern(5, '福')}</div>
    ${noren()}
    <div class="tn-cut"><div class="tn-band"><i></i></div><img class="tn-tanu" src="img/fiesta/pj-cut/tanuki-luz.webp" alt="" draggable="false"><div class="tn-burst">${coins(14)}</div>
      <div class="tn-title"><small>い ら っ し ゃ い ま せ</small><b>${'TIENDA'.split('').map((c, k) => `<span style="--k:${k}">${c}</span>`).join('')}</b><em>de Tanuki</em></div></div>
    <div class="tn-flash"></div><div class="tn-bars"><i></i><i></i></div>`;
  document.body.appendChild(o);
  const stop = speed(o.querySelector('.tn-speed'));
  const T = [], SL = G.FZ_TIENDA.slow || 1, at = (ms, f) => T.push(setTimeout(() => { try { f(); } catch (e) { console.warn('tienda', e); } }, ms * SL)); // slow: solo para grabar pruebas
  let fin = false; const end = (fast) => { if (fin) return; fin = true; callar(); T.forEach(clearTimeout); o.classList.add('open'); if (fast) o.classList.add('fast'); try { tone(520, 0, .5, 'sine', .05, 1400); noise(0, .35, .05, 3000); } catch (e) {} done();
    setTimeout(() => { stop(); o.remove(); }, (fast ? 380 : 900) * SL); };
  // tocar la pantalla adelanta (después de que se vea el noren)
  let canSkip = false; o.addEventListener('pointerdown', () => { if (canSkip) end(true); });
  // 0 · la cámara se acerca y entran las barras de cine y las líneas de velocidad
  push(S, i); o.classList.add('s0'); try { tone(220, 0, .45, 'sawtooth', .03, 900); noise(0, .4, .06, 1800); } catch (e) {}
  // 1 · farolitos que se encienden uno a uno (escala pentatónica)
  at(220, () => o.classList.add('s1'));
  [0, 1, 2, 3, 4, 5].forEach(k => at(320 + k * 120, () => { const l = o.querySelectorAll('.tn-lan')[[0, 3, 1, 4, 2, 5][k]]; l && l.classList.add('lit'); bell(523 * Math.pow(2, PENTA[k + 1] / 12), 0, .5, .05); }));
  // 2 · cae el noren de たぬき屋 con golpe de taiko
  at(620, () => { o.classList.add('s2'); taiko(0, .2); taiko(.16, .14); });
  at(1050, () => { canSkip = true; });
  // 3 · corte de anime: banda diagonal, Tanuki entra de un salto, título y lluvia de monedas
  at(1350, () => { o.classList.add('s3'); noise(0, .22, .08, 2600); tone(300, 0, .25, 'sine', .05, 1200); say('hola'); });
  at(1650, () => { o.classList.add('s4'); for (let k = 0; k < 6; k++) bell(1319 * Math.pow(2, PENTA[k % 5] / 12), k * .06, .3, .035); });
  // 4 · el corte se va, destello y se abre el noren
  at(3050, () => o.classList.add('s5'));
  at(3300, () => end(false));
  // seguro: nunca queda colgada
  T.push(setTimeout(() => end(true), 6000 * SL));
});

G.FZ_TIENDA = { on: () => localStorage.kFzTienda !== '0', intro, thanks: () => say('gracias', .9), say, lantern };
})();
