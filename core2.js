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
const azCache = new Map(); let azPlayer = null;
const silentWav = () => { const n = 800, b = new DataView(new ArrayBuffer(44 + n)); const w = (o, s) => [...s].forEach((ch, k) => b.setUint8(o + k, ch.charCodeAt(0)));
  w(0, 'RIFF'); b.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); w(36, 'data'); b.setUint32(40, n, true);
  for (let k = 0; k < n; k++) b.setUint8(44 + k, 128); return URL.createObjectURL(new Blob([b.buffer], { type: 'audio/wav' })); };
const player = () => { if (!azPlayer) { azPlayer = new Audio(); azPlayer.setAttribute('playsinline', ''); } return azPlayer; };
// iOS: el reproductor se "desbloquea" con el primer toque y luego puede sonar después de esperar a Azure
document.addEventListener('pointerdown', function unlock() { const a = player(); a.src = silentWav(); a.play().catch(() => { }); document.removeEventListener('pointerdown', unlock, true); }, true);
K.azSpeak = async (text, lang, slow, kid) => {
  const s = K.state.settings; const L = AZV[lang] ? lang : (AZV[lang.slice(0, 2)] ? lang.slice(0, 2) : null); if (!L || !text) return false;
  const voice = (kid && AZV[L][1]) || AZV[L][0]; const rate = slow ? '-30%' : kid ? '-8%' : '0%';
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
let micStream = null;
K.assess = async (lang, ref) => {
  const SDK = await K.loadAzure(); const s = K.state.settings;
  // pedir el micrófono una vez (iOS lo recuerda mientras la app está abierta)
  if (!micStream && navigator.mediaDevices) { try { micStream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { throw { code: 'not-allowed' }; } }
  const cfg = SDK.SpeechConfig.fromSubscription(s.azKey, s.azRegion); cfg.speechRecognitionLanguage = lang;
  const audio = SDK.AudioConfig.fromDefaultMicrophoneInput();
  const pa = new SDK.PronunciationAssessmentConfig(ref, SDK.PronunciationAssessmentGradingSystem.HundredMark, SDK.PronunciationAssessmentGranularity.Phoneme, true);
  if (lang === 'en-US') { try { pa.enableProsodyAssessment = true; pa.phonemeAlphabet = 'IPA'; } catch (e) { } }
  const rec = new SDK.SpeechRecognizer(cfg, audio); pa.applyTo(rec);
  return await new Promise((resolve, reject) => {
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
K.ghCfg = () => { try { return JSON.parse(localStorage.getItem(GHK)) || {}; } catch (e) { return {}; } };
K.ghSet = (c) => { try { localStorage.setItem(GHK, JSON.stringify(c)); } catch (e) { } };
K.ghReady = () => { const c = K.ghCfg(); return !!(c.token && c.repo) && !inArtifact(); };
const b64e = (s) => btoa(unescape(encodeURIComponent(s)));
const b64d = (s) => decodeURIComponent(escape(atob(s.replace(/\n/g, ''))));
const shas = {};
const gh = async (path, opt = {}) => {
  const c = K.ghCfg();
  const r = await fetch(`https://api.github.com/repos/${c.repo}/contents/${path}`, Object.assign({ headers: { Authorization: 'Bearer ' + c.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, cache: 'no-store' }, opt));
  if (r.status === 404) return null; if (!r.ok) throw { code: r.status }; return r.json();
};
K.ghPull = async () => {
  if (!K.ghReady()) return;
  const list = await gh('fam'); if (!list) return; let changed = false;
  for (const f of list) {
    const id = f.name.replace(/\.json$/, ''); if (shas[id] === f.sha) continue;
    const doc = await gh('fam/' + f.name); if (!doc) continue; shas[id] = doc.sha;
    let o; try { o = JSON.parse(b64d(doc.content)); } catch (e) { continue; }
    if (id === 'ajustes') { const local = K.state.settings; if ((o.t || 0) > (local.t || 0)) { const keep = { azKey: local.azKey, azRegion: local.azRegion }; K.state.settings = Object.assign(K.defaultSettings(), o, o.azKey ? {} : keep); changed = true; } }
    else if (K.state.profiles[id] && (o.t || 0) > (K.state.profiles[id].t || 0)) { if (K.inLesson && K.state.current === id) continue; K.state.profiles[id] = Object.assign(K.blankProfile(id), o); changed = true; }
  }
  if (changed) { try { localStorage.setItem('kotodama_v1', JSON.stringify(K.state)); } catch (e) { } K.onRemote && K.onRemote(); }
  K.synced = true;
};
K.ghPush = async (id) => {
  const name = id === '_settings' ? 'ajustes' : id; const obj = id === '_settings' ? K.state.settings : K.state.profiles[id];
  const body = (sha) => JSON.stringify({ message: 'progreso ' + name, content: b64e(JSON.stringify(obj)), sha: sha || undefined });
  if (!shas[name]) { const d = await gh('fam/' + name + '.json'); if (d) shas[name] = d.sha; }
  let r = await gh('fam/' + name + '.json', { method: 'PUT', body: body(shas[name]) }).catch(e => e);
  if (r && r.code === 409 || r && r.code === 422) { const d = await gh('fam/' + name + '.json'); shas[name] = d && d.sha; r = await gh('fam/' + name + '.json', { method: 'PUT', body: body(shas[name]) }); }
  if (r && r.content) shas[name] = r.content.sha;
};
K.ghStart = () => {
  if (!K.ghReady()) return;
  K.ghPull().catch(e => console.warn('gh', e));
  setInterval(() => { if (document.visibilityState === 'visible') K.ghPull().catch(() => { }); }, 45000);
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
