// Kotodama: plan diario por edad, mesada en dólares, pronunciación con Azure, sincronización con GitHub e historias
(function () {
const K = window.K;
const inArtifact = () => !!(window.claude && window.claude.use) || /claude\.ai|claudeusercontent|frame\.localhost/.test(location.host);
K.inArtifact = inArtifact;

// ---------- dinero ----------
// 1 moneda = 1 centavo de dólar. Tope semanal: 1,500 (plan) + 500 (calidad) + 500 (tiempo extra) = $25
K.CAP = { day: 300, dayNoPlan: 150, planBonus: 50, plan: 1500, quality: 500, extra: 500, week: 2500, extraPerMin: 5 };
K.usd = (coins) => '$' + (Math.max(0, coins) / 100).toFixed(2);

// ---------- plan diario según edad ----------
// Sesiones cortas y diarias (práctica distribuida) rinden más que sesiones largas y esporádicas.
// Meta de nivel por edad basada en los exámenes Cambridge para niños (Pre-A1 Starters, A1 Movers, A2 Flyers) y CEFR.
K.age = (P) => { const st = K.state.settings, b = (st.born || {})[P.id];
  if (b) { const d = new Date(b + 'T00:00:00'), n = new Date(); let a = n.getFullYear() - d.getFullYear(); if (n.getMonth() < d.getMonth() || (n.getMonth() === d.getMonth() && n.getDate() < d.getDate())) a--; return a; }
  return (st.ages || {})[P.id] || 0; };
K.plan = (P) => {
  const a = K.age(P); let min, les;
  if (!P.kid) { min = 20; les = 1; }
  else if (!a) { min = 15; les = 2; }
  else if (a <= 6) { min = 12; les = 1; }
  else if (a <= 8) { min = 15; les = 1; }
  else if (a <= 10) { min = 20; les = 2; }
  else if (a <= 12) { min = 25; les = 2; }
  else { min = 30; les = 2; }
  const target = !P.kid ? 0 : !a ? 2 : a <= 7 ? 1 : a <= 10 ? 2 : a <= 12 ? 3 : 4;
  const cur = K.bandOfNode(P); const behind = P.kid && cur < target;
  if (behind) les = Math.min(3, les + 1);
  const bands = K.catalog(P.lang).bands;
  return { min, les, reviews: 15, target, targetLabel: bands[Math.min(target, bands.length - 1)].label, behind };
};
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
K.weekDates = (wk) => { const [y, m, d] = wk.split('-').map(Number); const s = new Date(y, m - 1, d); return Array.from({ length: 7 }, (_, i) => iso(new Date(s.getFullYear(), s.getMonth(), s.getDate() + i))); };
K.day = (P, d = K.today()) => {
  P.days = P.days || {};
  if (!P.days[d]) {
    P.days[d] = { eff: 0, les: 0, rev: 0, due0: Math.min(K.due(P).length, 15), raw: 0, ok: 0, tot: 0, sp: 0, spN: 0, units: 0, exam: 0, lazy: 0 };
    const keys = Object.keys(P.days).sort(); while (keys.length > 42) delete P.days[keys.shift()];
  }
  return P.days[d];
};
K.planMet = (P, D) => { if (!D) return false; const pl = K.plan(P); return D.eff >= pl.min * 60 && D.les >= pl.les && D.rev >= Math.min(D.due0, pl.reviews); };
K.planStatus = (P) => { const D = K.day(P), pl = K.plan(P); return { D, pl, min: Math.floor(D.eff / 60), les: D.les, rev: D.rev, revNeed: Math.min(D.due0, pl.reviews), met: K.planMet(P, D) }; };
K.weekEarn = (P, wk = K.weekKey()) => {
  const C = K.CAP, pl = K.plan(P); let credits = [], planDays = 0, extraMin = 0, ok = 0, tot = 0, sp = 0, spN = 0, units = 0, exam = 0;
  for (const d of K.weekDates(wk)) {
    const D = P.days && P.days[d]; if (!D) continue;
    const met = K.planMet(P, D); if (met) planDays++;
    credits.push(Math.min(D.raw + (met ? C.planBonus : 0), met ? C.day : C.dayNoPlan));
    if (met && D.tot && D.ok / D.tot >= .75) extraMin += Math.max(0, (D.eff - pl.min * 60) / 60);
    ok += D.ok; tot += D.tot; sp += D.sp; spN += D.spN; units += D.units; exam += D.exam;
  }
  const plan = Math.min(C.plan, credits.sort((a, b) => b - a).slice(0, 5).reduce((a, b) => a + b, 0));
  const acc = tot ? ok / tot : 0, spAvg = spN ? sp / spN : 0;
  const q = { acc: planDays >= 4 && tot >= 40 && acc >= .8 ? 200 : 0, voice: planDays >= 4 && spN >= 15 && spAvg >= 80 ? 200 : 0, prog: planDays >= 4 && (units >= 2 || exam) ? 100 : 0 };
  const quality = Math.min(C.quality, q.acc + q.voice + q.prog);
  const extra = Math.min(C.extra, Math.floor(extraMin * C.extraPerMin));
  return { plan, quality, extra, q, total: Math.min(C.week, plan + quality + extra), planDays, acc, spAvg, spN, extraMin: Math.round(extraMin) };
};
K.refreshEarn = (P) => {
  if (!P.kid) return; P.earned = P.earned || {};
  const wks = new Set(Object.keys(P.days || {}).map(d => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x.getFullYear() + '-' + (x.getMonth() + 1) + '-' + x.getDate(); }));
  for (const wk of wks) P.earned[wk] = K.weekEarn(P, wk).total;
  P.coins = Math.max(0, Object.values(P.earned).reduce((a, b) => a + b, 0) - (P.paid || 0));
};

// ---------- pronunciación con Azure ----------
K.azureReady = () => { const s = K.state.settings; return !!(s.azKey && s.azRegion) && !inArtifact(); };
let sdkP = null;
K.loadAzure = () => sdkP || (sdkP = new Promise((res, rej) => { if (window.SpeechSDK) return res(window.SpeechSDK); const s = document.createElement('script'); s.src = 'vendor/speech.sdk.js'; s.onload = () => res(window.SpeechSDK); s.onerror = () => { sdkP = null; rej({ code: 'sdk' }); }; document.head.appendChild(s); }));

// ---------- voces naturales de Azure (misma clave que la pronunciación) ----------
const AZV = { 'en-US': ['en-US-AvaNeural', 'en-US-AnaNeural'], 'en-GB': ['en-GB-SoniaNeural'], 'en-AU': ['en-AU-NatashaNeural'], 'en-NZ': ['en-NZ-MollyNeural'],
  'ja-JP': ['ja-JP-NanamiNeural'], 'es-MX': ['es-MX-DaliaNeural'], 'es-ES': ['es-ES-ElviraNeural'], 'es-AR': ['es-AR-ElenaNeural'], 'es': ['es-MX-DaliaNeural'],
  'ko-KR': ['ko-KR-SunHiNeural'], 'zh-CN': ['zh-CN-XiaoxiaoNeural'], 'vi-VN': ['vi-VN-HoaiMyNeural'], 'th-TH': ['th-TH-PremwadeeNeural'], 'pt-BR': ['pt-BR-FranciscaNeural'],
  'fr-FR': ['fr-FR-DeniseNeural'], 'fr-CA': ['fr-CA-SylvieNeural'], 'it-IT': ['it-IT-ElsaNeural'], 'de-DE': ['de-DE-KatjaNeural'], 'el-GR': ['el-GR-AthinaNeural'], 'nl-NL': ['nl-NL-ColetteNeural'],
  'ar-EG': ['ar-EG-SalmaNeural'], 'ar-SA': ['ar-SA-ZariyahNeural'], 'tr-TR': ['tr-TR-EmelNeural'], 'id-ID': ['id-ID-GadisNeural'], 'hi-IN': ['hi-IN-SwaraNeural'], 'is-IS': ['is-IS-GudrunNeural'], 'nb-NO': ['nb-NO-PernilleNeural'] };
const AZM = { 'en-US': 'en-US-AndrewNeural', 'en-GB': 'en-GB-RyanNeural', 'en-AU': 'en-AU-WilliamNeural', 'en-NZ': 'en-NZ-MitchellNeural', 'ja-JP': 'ja-JP-KeitaNeural',
  'es-MX': 'es-MX-JorgeNeural', 'es-ES': 'es-ES-AlvaroNeural', 'es-AR': 'es-AR-TomasNeural', 'es': 'es-MX-JorgeNeural', 'ko-KR': 'ko-KR-InJoonNeural', 'zh-CN': 'zh-CN-YunxiNeural',
  'vi-VN': 'vi-VN-NamMinhNeural', 'th-TH': 'th-TH-NiwatNeural', 'pt-BR': 'pt-BR-AntonioNeural', 'fr-FR': 'fr-FR-HenriNeural', 'fr-CA': 'fr-CA-JeanNeural', 'it-IT': 'it-IT-DiegoNeural',
  'de-DE': 'de-DE-ConradNeural', 'el-GR': 'el-GR-NestorasNeural', 'nl-NL': 'nl-NL-MaartenNeural', 'ar-EG': 'ar-EG-ShakirNeural', 'ar-SA': 'ar-SA-HamedNeural', 'tr-TR': 'tr-TR-AhmetNeural',
  'id-ID': 'id-ID-ArdiNeural', 'hi-IN': 'hi-IN-MadhurNeural', 'is-IS': 'is-IS-GunnarNeural', 'nb-NO': 'nb-NO-FinnNeural' };
const azCache = new Map(); let azPlayer = null;
const silentWav = () => { const n = 800, b = new DataView(new ArrayBuffer(44 + n)); const w = (o, s) => [...s].forEach((ch, k) => b.setUint8(o + k, ch.charCodeAt(0)));
  w(0, 'RIFF'); b.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); w(36, 'data'); b.setUint32(40, n, true);
  for (let k = 0; k < n; k++) b.setUint8(44 + k, 128); return URL.createObjectURL(new Blob([b.buffer], { type: 'audio/wav' })); };
const player = () => { if (!azPlayer) { azPlayer = new Audio(); azPlayer.setAttribute('playsinline', ''); } return azPlayer; };
K.hush = () => { try { azPlayer && azPlayer.pause(); } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {} };
// iOS: el reproductor se "desbloquea" con el primer toque y luego puede sonar después de esperar a Azure
document.addEventListener('pointerdown', function unlock() { const a = player(); a.src = silentWav(); a.play().catch(() => { }); document.removeEventListener('pointerdown', unlock, true); }, true);
K.azSpeak = async (text, lang, slow, kid, male) => {
  const s = K.state.settings; const L = AZV[lang] ? lang : (AZV[lang.slice(0, 2)] ? lang.slice(0, 2) : null); if (!L || !text) return false;
  const voice = (male && AZM[lang]) || (male && AZM[L]) || (kid && AZV[L][1]) || AZV[L][0]; const rate = slow ? '-30%' : kid ? '-8%' : '0%';
  const key = voice + rate + text; let url = azCache.get(key);
  if (!url) {
    const SDK = await K.loadAzure();
    const cfg = SDK.SpeechConfig.fromSubscription(s.azKey, s.azRegion);
    cfg.speechSynthesisOutputFormat = SDK.SpeechSynthesisOutputFormat.Audio24Khz48KBitRateMonoMp3;
    const x = (t) => t.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
    const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${voice.slice(0, 5)}"><voice name="${voice}"><prosody rate="${rate}">${x(text)}</prosody></voice></speak>`;
    const syn = new SDK.SpeechSynthesizer(cfg, null);
    const data = await new Promise((res, rej) => syn.speakSsmlAsync(ssml, r => { syn.close(); r && r.audioData && r.audioData.byteLength ? res(r.audioData) : rej(r && r.errorDetails); }, e => { syn.close(); rej(e); }));
    url = URL.createObjectURL(new Blob([data], { type: 'audio/mpeg' }));
    if (azCache.size > 300) { const [k0, u0] = azCache.entries().next().value; URL.revokeObjectURL(u0); azCache.delete(k0); }
    azCache.set(key, url);
  }
  try { speechSynthesis.cancel(); } catch (e) { }
  const a = player(); a.pause(); a.src = url;
  await new Promise((res) => { a.onended = res; a.onerror = res; a.play().catch(res); setTimeout(res, 20000); });
  return true;
};
// ---------- voz de anunciador para la Arena (frases originales en inglés) ----------
const anCache = new Map(); let anPlayer = null;
const anSynth = async (text) => {
  if (anCache.has(text)) return anCache.get(text);
  const s = K.state.settings; const SDK = await K.loadAzure();
  const cfg = SDK.SpeechConfig.fromSubscription(s.azKey, s.azRegion);
  cfg.speechSynthesisOutputFormat = SDK.SpeechSynthesisOutputFormat.Audio24Khz48KBitRateMonoMp3;
  const x = (t) => t.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="en-US"><voice name="en-US-DavisNeural"><mstts:express-as style="cheerful" styledegree="1.2"><prosody pitch="+3%" rate="+3%">${x(text)}</prosody></mstts:express-as></voice></speak>`;
  const syn = new SDK.SpeechSynthesizer(cfg, null);
  const p = new Promise((res, rej) => syn.speakSsmlAsync(ssml, r => { syn.close(); r && r.audioData && r.audioData.byteLength ? res(URL.createObjectURL(new Blob([r.audioData], { type: 'audio/mpeg' }))) : rej(r && r.errorDetails); }, e => { syn.close(); rej(e); }));
  anCache.set(text, p); p.catch(() => anCache.delete(text)); return p;
};
K.announcerOn = () => K.state.settings.announcer !== false && K.sfx.on;
K.announcePreload = () => { if (K.announcerOn()) K.VOZ?.preArena?.(); };
let anTurn = 0;
K.announce = async (text) => {
  const token = ++anTurn, time = performance.now();
  const vigente = () => token === anTurn && K.announcerOn() && !document.hidden && performance.now() - time < 1200;
  if (!text || !vigente()) return;
  if (anPlayer) anPlayer.pause();
  if (K.VOZ?.arena && await K.VOZ.arena(text, vigente)) return;
  // Sin el banco local, conservar la voz configurada o la voz del aparato.
  // Una respuesta tardía nunca debe anunciar la jugada anterior.
  if (!vigente()) return;
  if (K.azureReady && K.azureReady() && !(K.azOff > Date.now())) {
    try {
      const url = await anSynth(text);
      if (!vigente()) return;
      if (!anPlayer) { anPlayer = new Audio(); anPlayer.setAttribute('playsinline', ''); }
      anPlayer.src = url; anPlayer.volume = .84; await anPlayer.play(); return;
    } catch (e) { /* sin conexión */ }
  }
  if (!vigente() || !('speechSynthesis' in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; u.pitch = 1.05; u.rate = 1.03; u.volume = .82;
    const v = speechSynthesis.getVoices().find(v => /^en[-_]US/.test(v.lang));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch (e) { }
};
// ---------- micrófono propio (para Azure) ----------
// En iPhone/iPad el audio solo arranca si el AudioContext se activa dentro del toque del usuario. Por eso K.micPrime()
// se llama al tocar el micrófono, y nosotros mismos grabamos, medimos el volumen (para que vean que sí los oye) y cortamos al detectar silencio.
let actx = null, tomaActiva = null;
K.micInfo = azure => {
  const destino = azure ? 'Microsoft Azure recibe tu voz para evaluar el ejercicio.' : 'El reconocimiento de voz del dispositivo puede enviar el audio a su proveedor.';
  return `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M12 2L3 6v6q0 6 9 10 9-4 9-10V6Z"/><path d="m8 12 3 3 5-6"/></svg><div><b>Micrófono opcional</b><span>${destino}</span></div>`;
};
K.micPrime = () => { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state !== 'running') actx.resume()?.catch(() => {}); } catch (e) { } };
// Compatibilidad con pantallas antiguas. Preparar el audio no pide acceso.
K.micAsk = () => K.micPrime();
const soltarPistas = s => { if (s) for (const t of s.getTracks()) t.stop(); };
// Cada gesto es dueño de sus pistas. Un permiso antiguo que llega tarde
// nunca puede abrir ni cerrar el micrófono de la siguiente pulsación.
const soltarToma = toma => {
  soltarPistas(toma.stream);
  toma.stream = null;
};
K.capStop = () => {
  const toma = tomaActiva;
  if (!toma) return;
  tomaActiva = null;
  soltarToma(toma);
  toma.fin?.();
};
K.micFin = toma => { if (toma === tomaActiva) K.capStop(); };
const vigente = toma => toma === tomaActiva && !document.hidden;
const iniciarToma = () => {
  K.capStop();
  K.micPrime();
  return tomaActiva = { stream: null, fin: null };
};
K.micAzure = async () => {
  const toma = iniciarToma();
  const SDK = await K.loadAzure();
  if (!vigente(toma)) throw { code: 'aborted' };
  return { SDK, toma };
};
const micStreamGet = async (ctx, toma) => {
  let st;
  try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
  catch (e) { throw { code: 'not-allowed' }; }
  // El diálogo del sistema puede resolverse después de soltar o salir.
  if (ctx !== actx || !vigente(toma)) {
    soltarPistas(st); throw { code: 'aborted' };
  }
  toma.stream = st;
  return st;
};
// manda audio PCM 16 kHz al "push" hasta que la persona termine de hablar; devuelve true si hubo voz
// iOS a veces entrega el micrófono "muerto" (contexto de audio interrumpido o pista en silencio digital tras
// reproducir voz). Se vigila: si en ~0.9 s no llega audio real, se rehace el contexto y el micrófono y se reintenta.
const micReset = () => {
  try { actx?.close()?.catch(() => {}); } catch (e) {}
  actx = null;
};
const ocultarMic = () => { K.capStop(); micReset(); };
// al salir a otra app (WhatsApp, llamada…) iOS interrumpe el audio y deja el micrófono muerto:
// lo soltamos al ocultarse para que el siguiente toque cree uno nuevo dentro del gesto
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') ocultarMic(); });
window.addEventListener('pagehide', ocultarMic);
const capOnce = async (push, onLevel, hold, t0, toma) => {
  if (!vigente(toma)) throw { code: 'aborted' };
  K.micPrime();
  const ctx = actx;
  if (!ctx) throw { code: 'audio-capture' };
  const st = await micStreamGet(ctx, toma);
  try { await ctx.resume(); } catch (e) {}
  if (ctx !== actx || !vigente(toma)) throw { code: 'aborted' };
  const src = actx.createMediaStreamSource(st), proc = actx.createScriptProcessor(4096, 1, 1), g = actx.createGain(); g.gain.value = 0;
  src.connect(proc); proc.connect(g); g.connect(actx.destination);
  const ratio = actx.sampleRate / 16000; let speechAt = 0, lastLoud = 0, noise = .008, stopped = false, frames = 0, peak = 0;
  return await new Promise(done => {
    const end = (v) => { if (stopped) return; stopped = true; toma.fin = null; proc.onaudioprocess = null; clearTimeout(dog); try { proc.disconnect(); src.disconnect(); g.disconnect(); } catch (e) { } if (v !== 'dead') { try { push.close(); } catch (e) { } onLevel && onLevel(0); } done(v === 'dead' ? 'dead' : !!speechAt); };
    const dog = setTimeout(() => { if (!frames || peak < 1e-5) end('dead'); }, 900);
    toma.fin = () => end();
    proc.onaudioprocess = (e) => {
      if (stopped) return; const x = e.inputBuffer.getChannelData(0); let sum = 0, pk = 0; for (let i = 0; i < x.length; i++) { const a = x[i]; sum += a * a; if (a > pk) pk = a; else if (-a > pk) pk = -a; }
      frames++; if (pk > peak) peak = pk;
      const rms = Math.sqrt(sum / x.length), n = Math.floor(x.length / ratio), out = new Int16Array(n);
      for (let i = 0; i < n; i++) { const v = x[Math.floor(i * ratio)]; out[i] = Math.max(-1, Math.min(1, v)) * 0x7fff; }
      if (peak >= 1e-5) { try { push.write(out.buffer); } catch (err) { } }
      const now = performance.now(); if (!speechAt) noise = noise * .9 + Math.min(rms, .05) * .1;
      if (rms > Math.max(.015, noise * 2.5)) { lastLoud = now; if (!speechAt) speechAt = now; }
      onLevel && onLevel(Math.max(.06, Math.min(1, rms * 10)));
      if (!vigente(toma) || now - t0 > 30000 || (!hold && ((speechAt && now - lastLoud > 1400 && now - speechAt > 500) || now - t0 > (speechAt ? 16000 : 10000)))) end();
    };
  });
};
K.capture = async (push, onLevel, hold, toma = iniciarToma()) => {
  const t0 = performance.now();
  for (let k = 0; k < 3; k++) {
    if (k) { micReset(); K.micDead = (K.micDead || 0) + 1; }
    let r;
    try { r = await capOnce(push, onLevel, hold, t0, toma); }
    finally { soltarToma(toma); }
    if (r !== 'dead') return r;
    if (!vigente(toma)) throw { code: 'aborted' };
  }
  try { push.close(); } catch (e) { } onLevel && onLevel(0); micReset();
  throw { code: 'deadmic' };
};
K.azRecognizer = (SDK, lang) => {
  const s = K.state.settings, cfg = SDK.SpeechConfig.fromSubscription(s.azKey, s.azRegion); cfg.speechRecognitionLanguage = lang;
  try { cfg.setProperty(SDK.PropertyId.SpeechServiceConnection_InitialSilenceTimeoutMs, '10000'); cfg.setProperty(SDK.PropertyId.SpeechServiceConnection_EndSilenceTimeoutMs, '1500'); } catch (e) { }
  const push = SDK.AudioInputStream.createPushStream(SDK.AudioStreamFormat.getWaveFormatPCM(16000, 16, 1));
  return { cfg, push, audio: SDK.AudioConfig.fromStreamInput(push) };
};
K.assess = async (lang, ref, onLevel, hold) => {
  const { SDK, toma } = await K.micAzure();
  const { cfg, push, audio } = K.azRecognizer(SDK, lang);
  const pa = new SDK.PronunciationAssessmentConfig(ref, SDK.PronunciationAssessmentGradingSystem.HundredMark, SDK.PronunciationAssessmentGranularity.Phoneme, true);
  if (lang === 'en-US') { try { pa.enableProsodyAssessment = true; pa.phonemeAlphabet = 'IPA'; } catch (e) { } }
  const rec = new SDK.SpeechRecognizer(cfg, audio); pa.applyTo(rec);
  const heard = new Promise((resolve, reject) => {
    rec.recognizeOnceAsync((r) => {
      try {
        if (r.reason === SDK.ResultReason.Canceled) { const c = SDK.CancellationDetails.fromResult(r); rec.close(); return reject({ code: 'azure', msg: c.errorDetails || '' }); }
        const js = JSON.parse(r.properties.getProperty(SDK.PropertyId.SpeechServiceResponse_JsonResult) || '{}');
        const nb = (js.NBest || [])[0]; rec.close();
        if (!nb) return resolve({ score: 0, heard: '', words: [], sub: {} });
        const pa = nb.PronunciationAssessment || {};
        const words = (nb.Words || []).map(w => ({ w: w.Word, s: Math.round((w.PronunciationAssessment || {}).AccuracyScore ?? 0), err: (w.PronunciationAssessment || {}).ErrorType || 'None', ph: (w.Phonemes || []).map(p => ({ p: p.Phoneme, s: Math.round((p.PronunciationAssessment || {}).AccuracyScore ?? 0) })) }));
        resolve({ score: Math.round(pa.PronScore ?? pa.AccuracyScore ?? 0), heard: nb.Display || r.text || '', words, sub: { acc: pa.AccuracyScore, flu: pa.FluencyScore, comp: pa.CompletenessScore, pros: pa.ProsodyScore } });
      } catch (e) { reject({ code: 'parse' }); }
    }, (err) => { try { rec.close(); } catch (e) { } reject({ code: 'azure', msg: String(err) }); });
  });
  const cap = K.capture(push, onLevel, hold, toma).catch(e => { try { push.close(); } catch (x) { } throw e; });
  try {
    const [res, spoke] = await Promise.all([heard, cap]); res.spoke = spoke; return res;
  } finally { K.micFin(toma); }
};
// consejos por sonido (IPA) para hispanohablantes
K.PH = {
  'θ': 'Punta de la lengua entre los dientes y sopla: "think".', 'ð': 'Lengua entre los dientes y haz vibrar la voz: "this".',
  'v': 'Dientes de arriba sobre el labio de abajo y vibra: "very". No es "b".', 'ɪ': 'I corta y relajada, casi "e": "sit".', 'i': 'I larga y sonriente: "seat".',
  'æ': 'Boca bien abierta, entre "a" y "e": "cat".', 'ʌ': 'A corta y relajada: "cup".', 'ə': 'Vocal muy suave y neutra, como un "eh" débil.',
  'ʃ': 'Como cuando pides silencio, "sh": "she".', 'ʒ': 'Como "sh" pero con voz: "vision".', 'dʒ': 'Como una "y" fuerte, casi "ch" con voz: "jam".', 'tʃ': 'Como la "ch" del español: "chair".',
  'z': 'Zumbido de abeja, con voz: "zoo", "is".', 'h': 'Suspiro suave, no "j" fuerte: "hello".', 'ɹ': 'La lengua no toca nada y no vibra: "red".', 'r': 'La lengua no toca nada y no vibra: "red".',
  'ŋ': 'Sonido nasal al final, sin pronunciar la "g": "sing".', 'ʊ': 'U corta y relajada: "book".', 'u': 'U larga: "food".', 'ɑ': 'A abierta y larga: "father".',
  'ɔ': 'O abierta: "saw".', 'ɝ': '"Er" con la lengua hacia atrás: "bird".', 'ɚ': '"Er" suave: "teacher".', 'oʊ': 'O que se desliza a u: "go".', 'eɪ': 'E que se desliza a i: "day".',
  'aɪ': 'A que se desliza a i: "my".', 'aʊ': 'A que se desliza a u: "now".', 'ɔɪ': 'O que se desliza a i: "boy".', 'w': 'Labios redondos como "u": "water".', 'j': 'Como "i" rápida: "yes".',
  't': 'Pronuncia la t final, no la comas: "cat".', 'd': 'Pronuncia la d final suave: "bed".', 's': 'S clara; al inicio no agregues "e": "school".', 'p': 'Suelta un poquito de aire: "pen".', 'k': 'Suelta un poquito de aire: "key".'
};
K.trackPhon = (P, words) => { P.phon = P.phon || {}; for (const w of words) for (const ph of w.ph || []) { const o = P.phon[ph.p] || (P.phon[ph.p] = { n: 0, s: 0 }); o.n++; o.s += ph.s; } };
K.weakSounds = (P, n = 3) => Object.entries(P.phon || {}).filter(([, o]) => o.n >= 5).map(([p, o]) => ({ p, avg: Math.round(o.s / o.n), n: o.n })).sort((a, b) => a.avg - b.avg).slice(0, n);

// ---------- sincronización con GitHub (fuera de claude.ai) ----------
const GHK = 'kotodama_gh';
K.GH_REPO = 'bregmar/Kotodam-datos'; // repositorio de datos de la familia (el token sigue solo en cada aparato)
const normRepo = (r) => { r = String(r || '').trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/, '').replace(/\/+$/, ''); const m = r.match(/^([\w.-]+)\/([\w.-]+)/); return m ? m[1] + '/' + m[2] : ''; };
K.ghCfg = () => { let c = {}; try { c = JSON.parse(localStorage.getItem(GHK)) || {}; } catch (e) { } c.repo = normRepo(c.repo) || K.GH_REPO; if (c.token) c.token = String(c.token).trim(); return c; };
K.ghSet = (c) => { try { localStorage.setItem(GHK, JSON.stringify(c)); } catch (e) { } };
K.ghReady = () => { const c = K.ghCfg(); return !!(c.token && c.repo) && !inArtifact(); };
const b64e = (s) => btoa(unescape(encodeURIComponent(s)));
const b64d = (s) => decodeURIComponent(escape(atob(s.replace(/\n/g, ''))));
const shas = {};
const gh = async (path, opt = {}) => {
  const c = K.ghCfg();
  const r = await fetch(`https://api.github.com/repos/${c.repo}/contents/${path}`, Object.assign({ headers: { Authorization: 'Bearer ' + c.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, cache: 'no-store' }, opt));
  if (r.status === 404 && (!opt.method || opt.method === 'GET')) return null; if (!r.ok) throw { code: r.status }; return r.json();
};
// une dos copias del mismo perfil sin perder avance (la más nueva manda en lo demás)
K.mergeP = (x, y) => {
  const lang = x.lang || y.lang; y = K.alignLang(y, lang);
  const courses = K.mergeCourses(x.courses, y.courses); delete courses[lang];
  const langs = [...new Set([lang, ...(x.langs || []), ...(y.langs || []), ...Object.keys(courses)])];
  const out = mergeP0(x, y); out.lang = lang; out.courses = courses; out.langs = langs; K.applyResets && K.applyResets(out); return out;
};
const mergeP0 = (x, y) => {
  const [a, b] = (x.t || 0) >= (y.t || 0) ? [x, y] : [y, x]; const m = JSON.parse(JSON.stringify(a));
  const mx = (k) => { m[k] = Math.max(a[k] || 0, b[k] || 0); };
  m.placed = !!(a.placed || b.placed); ['node', 'xp', 'coinsTotal'].forEach(mx);
  if (m.placed) delete m.placeRun;
  if ((b.node || 0) > (a.node || 0) && b.level) m.level = b.level;
  m.stars = m.stars || {}; for (const [k, v] of Object.entries(b.stars || {})) m.stars[k] = Math.max(m.stars[k] || 0, v);
  m.srs = m.srs || {}; for (const [id, c] of Object.entries(b.srs || {})) if (!m.srs[id] || (c.s || 0) > (m.srs[id].s || 0)) m.srs[id] = c;
  m.ach = Object.assign({}, b.ach || {}, m.ach || {});
  if (b.acad) { m.acad = m.acad || {}; for (const [c, o] of Object.entries(b.acad)) { const x = m.acad[c] = m.acad[c] || {}; for (const [k, v] of Object.entries(o || {})) x[k] = Math.max(x[k] || 0, v); } }
  m.stats = m.stats || {}; for (const [k, v] of Object.entries(b.stats || {})) if (typeof v === 'number') m.stats[k] = Math.max(m.stats[k] || 0, v);
  m.days = m.days || {}; for (const [d, v] of Object.entries(b.days || {})) if (!m.days[d] || ((v && v.secs) || 0) > ((m.days[d] && m.days[d].secs) || 0)) m.days[d] = v;
  m.earned = m.earned || {}; for (const [k, v] of Object.entries(b.earned || {})) if (m.earned[k] === undefined || (typeof v === 'number' && v > m.earned[k])) m.earned[k] = v;
  m.stories = Object.assign({}, b.stories || {}, m.stories || {});
  // Dojo de Gramática y Frases Omamori (gramatica.js): estrellas e hilos por idioma, gana el mayor
  // Kanji (kanji.js): nivel mayor y, por elemento, la etapa más alta
  if (b.kana) { const x = m.kana = m.kana || { it: {} }; x.it = x.it || {}; for (const [id, v] of Object.entries(b.kana.it || {})) { const o = x.it[id]; if (!o || v.s > o.s) x.it[id] = v; } }
  if (b.kj) { const x = m.kj = m.kj || { lv: 1, it: {}, w: {} }; x.lv = Math.max(x.lv || 1, b.kj.lv || 1); ['it', 'w'].forEach(f => { x[f] = x[f] || {}; for (const [id, v] of Object.entries(b.kj[f] || {})) { const o = x[f][id]; if (!o || v.s > o.s) x[f][id] = v; } }); }
  // RPG «El Nombre del Silencio» (rpg.js): gana la partida más avanzada; experiencia y ryō, el mayor
  // «Partida nueva» (rpg-juego.js) pone rpg.reset: la partida reiniciada más reciente gana entera, aunque la otra copia vaya más avanzada
  const rst = (r) => (r && r.reset) || 0;
  if (b.rpg && rst(b.rpg) !== rst(m.rpg)) { if (rst(b.rpg) > rst(m.rpg)) m.rpg = JSON.parse(JSON.stringify(b.rpg)); }
  else if (b.rpg) { const x = m.rpg, y = b.rpg, pos = (r) => r ? (r.ch || 0) * 100 + (r.st || 0) : -1; if (!x || pos(y) > pos(x) || (pos(y) === pos(x) && (y.t || 0) > (x.t || 0))) { const keep = x; m.rpg = JSON.parse(JSON.stringify(y)); if (keep) { m.rpg.xp = m.rpg.xp || {}; for (const [h, v] of Object.entries(keep.xp || {})) m.rpg.xp[h] = Math.max(m.rpg.xp[h] || 0, v); } } else { x.xp = x.xp || {}; for (const [h, v] of Object.entries(y.xp || {})) x.xp[h] = Math.max(x.xp[h] || 0, v); } }
  ['gram', 'frs'].forEach(k => { if (!b[k]) return; m[k] = m[k] || {}; for (const [l, o] of Object.entries(b[k])) { const x = m[k][l] = m[k][l] || {}; for (const [id, v] of Object.entries(o || {})) x[id] = Math.max(x[id] || 0, v); } });
  if ((a.crs || 0) !== (b.crs || 0)) { const w = (a.crs || 0) > (b.crs || 0) ? a : b; ['node', 'stars', 'level', 'aiUnits', 'placed', 'crs'].forEach(k => { m[k] = JSON.parse(JSON.stringify(w[k] === undefined ? null : w[k])); }); if (m.aiUnits == null) m.aiUnits = []; if (m.stars == null) m.stars = {}; }
  const sk = (s) => [s.k, s.t, s.date, s.kind].join('|'); const have = new Set((m.stamps || []).map(sk)); m.stamps = m.stamps || [];
  (b.stamps || []).forEach(s => { if (!have.has(sk(s))) { m.stamps.push(s); have.add(sk(s)); } });
  { const usedB = new Map((b.stamps || []).filter(s => s.used).map(s => [sk(s), s.used])); m.stamps.forEach(s => { if (!s.used && usedB.has(sk(s))) s.used = usedB.get(sk(s)); }); }
  if ((b.aiUnits || []).length > (m.aiUnits || []).length) m.aiUnits = b.aiUnits;
  m.fixes = K.unionFixes(m.fixes, b.fixes);
  m.talkPend = Object.assign({}, b.talkPend || {}, a.talkPend || {});
  if (b.streak && m.streak && ((b.streak.last || '') > (m.streak.last || '') || (b.streak.last === m.streak.last && b.streak.n > m.streak.n))) m.streak = b.streak;
  const rsA = (a.arena || {}).rs || 0, rsB = (b.arena || {}).rs || 0;
  if (rsB > rsA) { m.arena = JSON.parse(JSON.stringify(b.arena)); m.ess = b.ess || 0; }
  else if (b.arena && rsA === rsB) { const ma = m.arena = m.arena || {}; const ba = b.arena; ma.coll = ma.coll || {};
    for (const [u, c] of Object.entries(ba.coll || {})) { const o = ma.coll[u]; if (!o || c.f > o.f || (c.f === o.f && c.lv > o.lv)) ma.coll[u] = c; }
    ma.wins = Math.max(ma.wins || 0, ba.wins || 0); ma.bonus = Math.max(ma.bonus || 0, ba.bonus || 0); ma.n = Math.max(ma.n || 0, ba.n || 0);
    ma.beaten = Object.assign({}, ba.beaten || {}, ma.beaten || {}); ma.badges = Object.assign({}, ba.badges || {}, ma.badges || {}); ma.dex = Object.assign({}, ba.dex || {}, ma.dex || {}); if (ba.stars || ma.stars) { const sm = Object.assign({}, ba.stars || {}); for (const [k, v] of Object.entries(ma.stars || {})) sm[k] = Math.max(sm[k] || 0, v); ma.stars = sm; }
    const hA = ma.horde || {}, hB = ba.horde || {}; if (hA.best !== undefined || hB.best !== undefined) { const top = (hB.best || 0) > (hA.best || 0) || ((hB.best || 0) === (hA.best || 0) && (hB.ko || 0) > (hA.ko || 0)) ? hB : hA; ma.horde = Object.assign({}, top, { runs: Math.max(hA.runs || 0, hB.runs || 0), last: [hA.last || '', hB.last || ''].sort()[1] }); }
    if (ba.tower && (!ma.tower || (ba.tower.best || 0) > (ma.tower.best || 0))) ma.tower = ba.tower;
    if (ba.raid) { ma.raid = ma.raid || {}; for (const [w, r] of Object.entries(ba.raid)) { const o = ma.raid[w] || {}, d = Object.assign({}, o.days || {}); for (const [k, v] of Object.entries(r.days || {})) d[k] = Math.max(d[k] || 0, v);
      ma.raid[w] = { pts: Math.max(o.pts || 0, r.pts || 0), hits: Math.max(o.hits || 0, r.hits || 0), best: Math.max(o.best || 0, r.best || 0), gold: Math.max(o.gold || 0, r.gold || 0), kill: Math.max(o.kill || 0, r.kill || 0), days: d }; } }
    if (!(ma.team || []).length) ma.team = ba.team || []; }
  if (b.games) { const g = m.games = m.games || {}, h = b.games; g.spent = Math.max(g.spent || 0, h.spent || 0); g.own = [...new Set([...(g.own || []), ...(h.own || [])])]; if (!g.board) g.board = h.board; if (g.skin === undefined) g.skin = h.skin;
    if (h.pz) { const x = g.pz || { n: 0, w: 0 }; g.pz = { n: Math.max(x.n || 0, h.pz.n || 0), w: Math.max(x.w || 0, h.pz.w || 0) }; } }
  if (b.fiesta) { const x = m.fiesta = Object.assign({}, m.fiesta || {}), h = b.fiesta; ['tot', 'wins', 'cleared', 'r15', 'r30', 'hakuryu'].forEach(k => x[k] = Math.max(x[k] || 0, h[k] || 0)); ['portal', 'top2', 'pjSeen', 'hoju', 'nidos', 'lazos'].forEach(k => { if (x[k] || h[k]) x[k] = [...new Set([].concat(x[k] || [], h[k] || []))]; }); }
  if (!m.pin && b.pin && (b.t || 0) >= (a.t || 0)) m.pin = b.pin;
  if (!m.photo && b.photo) m.photo = b.photo;
  m.t = Math.max(a.t || 0, b.t || 0); return m;
};
const same = (p, q) => { const f = (o) => JSON.stringify(Object.assign({}, o, { t: 0 })); return f(p) === f(q); };
K.devName = () => { const u = navigator.userAgent; return /iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1) ? 'iPad' : /iPhone/.test(u) ? 'iPhone' : /Android/.test(u) ? 'Android' : 'compu'; };
// fotos privadas de la familia (repo de datos, nunca en el sitio público): devuelve un blob: URL o null
const blobs = {};
K.ghBlob = (path) => blobs[path] || (blobs[path] = (async () => {
  const CN = 'kotodama-fotos', key = 'https://kotodama.local/' + path;
  try { const ca = await caches.open(CN); const hit = await ca.match(key); if (hit) return URL.createObjectURL(await hit.blob()); } catch (e) { }
  if (!K.ghReady()) return null; const c = K.ghCfg();
  try { const r = await fetch(`https://api.github.com/repos/${c.repo}/contents/${path}`, { headers: { Authorization: 'Bearer ' + c.token, Accept: 'application/vnd.github.raw', 'X-GitHub-Api-Version': '2022-11-28' } }); if (!r.ok) return null;
    const b = await r.blob(); try { const ca = await caches.open(CN); await ca.put(key, new Response(b)); } catch (e) { } return URL.createObjectURL(b); } catch (e) { return null; } })());
K.ghPull = async () => {
  if (!K.ghReady()) return;
  let list = await gh('fam').catch(e => { K.syncErr = e.code || 'red'; K.onRemote && K.onRemote(); throw e; }); let changed = false;
  if (!list) { const c = K.ghCfg(); const r0 = await fetch(`https://api.github.com/repos/${c.repo}`, { headers: { Authorization: 'Bearer ' + c.token, Accept: 'application/vnd.github+json' }, cache: 'no-store' }).catch(() => null); if (!r0 || !r0.ok) { K.syncErr = r0 ? r0.status : 'red'; K.onRemote && K.onRemote(); throw { code: K.syncErr }; } list = []; } // repositorio vacío: igual subimos lo de este aparato
  for (const f of list) {
    const id = f.name.replace(/\.json$/, ''); if (shas[id] === f.sha) continue;
    const doc = await gh('fam/' + f.name); if (!doc) continue; shas[id] = doc.sha;
    let o; try { o = JSON.parse(b64d(doc.content)); } catch (e) { continue; }
    if (id === 'ajustes') { const local = K.state.settings; if ((o.t || 0) > (local.t || 0)) { const keep = { azKey: local.azKey, azRegion: local.azRegion, turnUser: local.turnUser, turnPass: local.turnPass }; K.state.settings = Object.assign(K.defaultSettings(), o, o.azKey ? {} : keep); changed = true; } }
    else if (K.state.profiles[id]) {
      if (K.inLesson && K.state.current === id) continue;
      const local = K.state.profiles[id], merged = Object.assign(K.blankProfile(id), K.mergeP(local, Object.assign(K.blankProfile(id), o)), { name: local.name, kid: local.kid, lang: local.lang });
      if (!same(merged, local)) { K.state.profiles[id] = merged; changed = true; }
      if (!same(merged, o)) K.save(id);
    }
  }
  if (!list.some(f => f.name === 'ajustes.json') && K.state.settings.t) K.save('_settings');
  for (const id of K.order()) if (K.state.profiles[id].t && !list.some(f => f.name === id + '.json')) K.save(id);
  if (changed) { try { (K.lsSet ? K.lsSet('kotodama_v1', JSON.stringify(K.state)) : localStorage.setItem('kotodama_v1', JSON.stringify(K.state))); } catch (e) { } K.onRemote && K.onRemote(); }
  K.synced = true; K.lastPull = Date.now();
};
K.ghPush = async (id) => {
  const name = id === '_settings' ? 'ajustes' : id; const obj = id === '_settings' ? K.state.settings : K.state.profiles[id];
  const body = (sha) => JSON.stringify({ message: 'progreso ' + name + ' (' + K.devName() + ')', content: b64e(JSON.stringify(obj)), sha: sha || undefined });
  if (!shas[name]) { const d = await gh('fam/' + name + '.json'); if (d) shas[name] = d.sha; }
  let r = await gh('fam/' + name + '.json', { method: 'PUT', body: body(shas[name]) }).catch(e => e);
  if (r && r.code === 409 || r && r.code === 422) { const d = await gh('fam/' + name + '.json'); shas[name] = d && d.sha; r = await gh('fam/' + name + '.json', { method: 'PUT', body: body(shas[name]) }); }
  if (r && r.code) throw r;
  if (r && r.content) shas[name] = r.content.sha;
};
// código para enlazar otro aparato (cifrado con el PIN de padres)
const kdf = async (pin, salt) => { const base = await crypto.subtle.importKey('raw', new TextEncoder().encode('kotodama:' + pin), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 250000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); };
const b64u = (u8) => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
K.linkCode = async (pin) => { const c = K.ghCfg(), st = K.state.settings; if (!(c.token && c.repo) && !st.azKey && !st.anKey) throw { code: 'nocfg' }; const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)); const key = await kdf(pin, salt); const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify({ r: c.repo || '', k: c.token || '', az: st.azKey || '', azr: st.azRegion || '', an: st.anKey || '' })))); const all = new Uint8Array(28 + ct.length); all.set(salt); all.set(iv, 16); all.set(ct, 28); return 'KTD1.' + b64u(all); };
K.useLinkCode = async (code, pin) => { const m = (code || '').trim().match(/KTD1\.([A-Za-z0-9_-]+)/); if (!m) throw { code: 'format' }; const all = unb64u(m[1]); const key = await kdf(pin, all.slice(0, 16)); let o; try { o = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(16, 28) }, key, all.slice(28)))); } catch (e) { throw { code: 'pin' }; } if (o.r && o.k) K.ghSet({ repo: o.r, token: o.k }); const st = K.state.settings; if (o.az) { st.azKey = o.az; st.azRegion = o.azr; } if (o.an) st.anKey = o.an; if (o.az || o.an) K.save('_settings'); return o; };
K.syncWhy = (c) => c === 401 ? '❌ El token no sirve o ya venció. Crea uno nuevo en GitHub y pégalo.' : c === 403 ? '❌ El token no tiene permiso de escritura: en GitHub, edita el token y pon Contents: Read and write.' : c === 404 ? '❌ No encuentro el repositorio. Revisa que diga bregmar/Kotodam-datos y que el token tenga acceso a ese repositorio.' : c === 'red' || !c ? '❌ No se pudo conectar. Revisa internet e inténtalo otra vez.' : '❌ Error ' + c + ' al sincronizar.';
let ghOn = false;
K.ghStart = () => {
  if (!K.ghReady() || ghOn) return; ghOn = true;
  K.ghPull().catch(e => console.warn('gh', e));
  setInterval(() => { if (document.visibilityState === 'visible') { K.ghPull().catch(() => { }); if (K.syncErr) K.push(); } }, 45000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') K.ghPull().catch(() => { }); });
};

// ---------- historias de cada nivel ----------
K.STORY = [
  { place: 'La aldea de las semillas', sky: ['#ffd9a8', '#ffb0c4'], scenes: [
    { m: 'capi', t: 'En la aldea de las semillas, las palabras eran pequeñas lucecitas llamadas kotodama.' },
    { m: 'kitsu', t: 'Una noche de viento, ¡las lucecitas salieron volando por todo el camino! Sin ellas, nadie podía hablar con los viajeros.' },
    { m: 'capi', t: 'Capi se acomodó su yuzu y dijo: “Vamos a recuperarlas una por una. ¿Nos ayudas?”' },
    { m: 'ryu', t: 'Cada palabra que aprendas devuelve una lucecita a su lugar. ¡Y las que repases brillarán más fuerte!' } ] },
  { place: 'El bosque de bambú', sky: ['#c9f2c7', '#8fd3a8'], scenes: [
    { m: 'oka', t: 'En el bosque de bambú todo susurra. Oka mueve sus orejotas: “¡Escucha! Las palabras se esconden en los sonidos.”' },
    { m: 'tanu', t: 'Tanu salta de rama en rama: “Aquí aprenderás a moverte con los verbos: correr, comer, jugar.”' },
    { m: 'kitsu', t: 'Kitsu, la zorrita del templo, guarda la llave del bosque: solo la abre quien dice las palabras en voz alta.' } ] },
  { place: 'El puerto de los viajeros', sky: ['#bfe6ff', '#7cc4ff'], scenes: [
    { m: 'capi', t: 'Llegamos al puerto. Barcos de todo el mundo traen palabras para viajar, comprar y pedir ayuda.' },
    { m: 'tanu', t: '“¡Cuidado!”, dice Tanu. “Aquí los verbos cambian cuando hablamos del pasado: go se vuelve went.”' },
    { m: 'baku', t: 'Baku, que come sueños, abre su libro: “Con las oraciones contarás tus propias aventuras.”' } ] },
  { place: 'La montaña de las nubes', sky: ['#e2d9ff', '#a99bff'], scenes: [
    { m: 'baku', t: 'Subiendo la montaña, las palabras ya no van solas: se unen en ideas, opiniones y emociones.' },
    { m: 'wombi', t: 'Wombi saca su lápiz gigante: “Escribir bien es como construir un puente piedra por piedra.”' },
    { m: 'kitsu', t: 'En la cima, el viento lleva tu voz muy lejos. ¡Pronuncia claro para que te escuchen del otro lado!' } ] },
  { place: 'El castillo de los guardianes', sky: ['#ffd1c9', '#ff8f80'], scenes: [
    { m: 'koma', t: 'Koma, el guardián del castillo, te observa: “Aquí se habla de trabajo, ciencia y noticias. ¿Estás listo?”' },
    { m: 'tanu', t: 'Los verbos frasales se esconden como ninjas: give up, figure out, come up with…' },
    { m: 'ryu', t: 'Ryu te recuerda: “Los grandes guardianes no son los que más saben, sino los que más repasan.”' } ] },
  { place: 'El templo de los sabios', sky: ['#c8f4ef', '#66cfc2'], scenes: [
    { m: 'kitsu', t: 'En el templo de los sabios, cada palabra tiene matices, como los colores del atardecer.' },
    { m: 'baku', t: 'Baku susurra: “Aquí aprenderás a decir lo mismo de muchas formas, con elegancia.”' } ] },
  { place: 'La cima del monte Fuji', sky: ['#fff1b8', '#ffc83d'], scenes: [
    { m: 'koma', t: '¡La cima! Muy pocos llegan aquí. Las kotodama brillan como estrellas a tu alrededor.' },
    { m: 'ryu', t: 'Pero el camino no termina: desde aquí, cada día hay nuevas palabras por descubrir. ¡Para siempre!' } ] }
];
})();
