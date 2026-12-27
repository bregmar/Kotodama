// Kotodama: conversación de prueba con la mascota (Claude si hay clave; guion guiado si no)
(function () {
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const TURNS = 6, PASS = 60;

// ---------- escuchar (Azure, luego Web Speech) ----------
K.hearStop = () => { K.capStop && K.capStop(); if (K._hearH) K._hearH.stop(); };
K.hear = async (lang, onPartial, hold) => {
  if (K.azureReady()) {
    const { SDK, toma } = await K.micAzure();
    const { cfg, push, audio } = K.azRecognizer(SDK, lang);
    const rec = new SDK.SpeechRecognizer(cfg, audio);
    rec.recognizing = (_, e) => onPartial && onPartial(e.result.text);
    const heard = new Promise((res, rej) => rec.recognizeOnceAsync(r => { rec.close(); res((r && r.text) || ''); }, e => { rec.close(); rej(e); }));
    const cap = K.capture(push, K._onLevel, hold, toma).catch(e => { try { push.close(); } catch (x) { } throw e; });
    try { return (await Promise.all([heard, cap]))[0]; } finally { K.micFin(toma); }
  }
  if (K.canListen()) { const h = K._hearH = K.listen(lang, onPartial, { hold }); const alts = await h.promise; K._hearH = null; return alts[0] || ''; }
  return null;
};

// ---------- contexto de lo aprendido ----------
const ctxFor = (P, node) => {
  const c = K.catalog(P.lang); const n = K.node(P.lang, node);
  const upto = n.unit != null ? n.unit : c.units.length - 1;
  const recent = c.units.filter((u, i) => i <= upto && i >= upto - 1);
  const older = c.units.filter((u, i) => i < upto - 1 && u.b <= n.b).slice(-6);
  const words = (us) => us.flatMap(u => u.ids.map(id => c.items[id])).filter(Boolean);
  const weak = K.weakest(P, 12).map(id => c.items[id]).filter(i => i && i.ty !== 's');
  return { weak, P, n, lang: c.voice || 'en-US', ja: P.lang === 'ja', code: P.lang, cjk: K.isCJK(P.lang), L: K.lang(P.lang), topics: recent.map(u => u.t), recent: words(recent), older: words(older),
    sents: recent.flatMap(u => u.sids.map(id => c.items[id])).filter(Boolean), level: K.levelLabel(P), age: K.age(P), kid: P.kid, name: P.name };
};

// ---------- Claude ----------
const SCHEMA = { type: 'object', additionalProperties: false, required: ['correct', 'corrected', 'corrected_es', 'tip_es', 'score', 'reply', 'reply_es'],
  properties: { correct: { type: 'boolean' }, corrected: { type: 'string' }, corrected_es: { type: 'string' }, tip_es: { type: 'string' }, score: { type: 'integer' }, reply: { type: 'string' }, reply_es: { type: 'string' } } };
const sysPrompt = (x) => {
  const lang = x.L.en;
  const vocab = x.recent.map(i => i.tgt).slice(0, 40).join(', ');
  const old = x.older.map(i => i.tgt).slice(0, 30).join(', ');
  return `You are a warm, playful conversation partner inside a family language-learning game. The learner is ${x.kid ? `a ${x.age || 9}-year-old child` : 'an adult'} whose first language is Spanish, learning ${lang} at level ${x.level} (${x.L.exam} scale).
This conversation is a short speaking checkpoint about what they just studied. Topics: ${x.topics.join(', ')}. Words just learned: ${vocab}. Earlier words they know: ${old || 'none yet'}.${x.weak.length ? ` Words they keep forgetting (spaced-repetition review: work several of these into your questions so they must use them): ${x.weak.map(i => i.tgt).join(', ')}.` : ''}
How to talk: write every "reply" in ${lang} only, at the learner's level: one or two short sentences, simple grammar, mostly the words above, ending with one easy question they can answer with what they know.${x.ja ? ' Write Japanese in kana with only the kanji they have studied, and keep sentences in polite です/ます form.' : x.code === 'zh' ? ' Write in simplified Chinese characters only (no pinyin in the reply), with short, very common words.' : ''} Keep it friendly and concrete (their family, food, colors, school, daily life, Japan where they live). Never ask for personal data such as addresses, phone numbers or passwords.
"corrected_es" is the Spanish meaning of "corrected". How to correct: judge only the learner's latest message. "correct" is true when it is understandable and grammatical for their level. "corrected" is the natural corrected version of what they meant (or the same sentence if already correct; empty string on the very first turn). "tip_es" is one short, kind explanation in Spanish of the most useful fix, or brief praise if correct; speak to them as "tú". "score" is 0-100 for how well their message answers the question with correct grammar and suitable vocabulary at their level; a reply in Spanish, nonsense, copying your question, or one unrelated word scores under 30. Text may come from speech recognition, so ignore capitalization and punctuation. "reply_es" is the Spanish translation of "reply".
The conversation lasts ${TURNS} learner turns. On the final turn, "reply" says a cheerful goodbye in ${lang} with no new question.`;
};
let client = null;
const ensureClient = async () => {
  const st = K.state.settings;
  if (!window.Anthropic) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'vendor/anthropic.js'; s.onload = res; s.onerror = () => rej({ code: 'sdk' }); document.head.appendChild(s); });
  if (!client || client._k !== st.anKey) { client = new window.Anthropic({ apiKey: st.anKey, dangerouslyAllowBrowser: true }); client._k = st.anKey; }
  return client;
};
K.aiReady = () => !!((K.state.settings.anKey && !K.inArtifact()) || K.cap.sample);
// pide a Claude un objeto JSON (lecciones infinitas): con la clave del Panel o, dentro de claude.ai, con sample
K.aiJson = async (prompt) => {
  if (K.state.settings.anKey && !K.inArtifact()) {
    await ensureClient();
    const req = { model: 'claude-opus-5-5', max_tokens: 6000, messages: [{ role: 'user', content: prompt + '\n\nReply with only the JSON object, no other text.' }], output_config: { effort: 'low' } };
    let r;
    try { r = await client.beta.messages.create({ ...req, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' }); }
    catch (e) { if (e && e.status === 400) r = await client.messages.create(req); else throw e; }
    if (r.stop_reason === 'refusal') throw { code: 'refusal' };
    const t = r.content.filter(b => b.type === 'text').map(b => b.text).join('');
    const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0 || b < a) throw { code: 'json' };
    return JSON.parse(t.slice(a, b + 1));
  }
  if (K.cap.sample) return K.cap.sample.json(prompt, { modelTier: 'default' });
  throw { code: 'not_granted' };
};
const claudeTurn = async (x, msgs) => {
  const st = K.state.settings;
  if (st.anKey && !K.inArtifact()) {
    await ensureClient();
    const req = { model: 'claude-opus-5-5', max_tokens: 4000, system: sysPrompt(x), messages: msgs, output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } } };
    let r;
    try { r = await client.beta.messages.create({ ...req, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' }); }
    catch (e) { if (e && e.status === 400) r = await client.messages.create(req); else throw e; }
    if (r.stop_reason === 'refusal') throw { code: 'refusal' };
    const t = r.content.filter(b => b.type === 'text').map(b => b.text).join('');
    return { raw: t, v: JSON.parse(t) };
  }
  if (K.cap.sample) {
    const transcript = msgs.map(m => `${m.role === 'user' ? 'LEARNER' : 'YOU'}: ${m.content}`).join('\n');
    const v = await K.cap.sample.json(`${sysPrompt(x)}\n\nConversation so far:\n${transcript}\n\nRespond with only a JSON object with keys correct (boolean), corrected, corrected_es, tip_es, score (integer), reply, reply_es.`, { modelTier: 'default' });
    return { raw: JSON.stringify(v), v };
  }
  return null;
};
K.talkMode = () => (K.state.settings.anKey && !K.inArtifact()) ? 'claude' : K.cap.sample ? 'claude' : 'guided';

// ---------- guion guiado (sin IA) ----------
const norm = (s) => K.strip(s).toLowerCase().replace(/’/g, "'").replace(/[.,!?¿¡。、！？「」，«»“”:]/g, ' ').replace(/\s+/g, ' ').trim();
const GL = {
  en: { bye: 'That was fun! See you next time!' }, ja: { bye: 'たのしかった！またね！' },
  fr: { hi: 'Salut ! Je suis content de parler avec toi. Comment tu t\'appelles ?', name: (n) => `Je m'appelle ${n}.`, need: ['appelle', 'suis'], what: 'Regarde ! Qu\'est-ce que c\'est ?', it: (w) => `C'est ${w}.`, how: (es) => `Comment on dit en français : « ${es} » ?`, bye: 'C\'était super ! À bientôt !' },
  it: { hi: 'Ciao! Che bello parlare con te. Come ti chiami?', name: (n) => `Mi chiamo ${n}.`, need: ['chiamo', 'sono'], what: 'Guarda! Che cos\'è?', it: (w) => `È ${w}.`, how: (es) => `Come si dice in italiano: «${es}»?`, bye: 'È stato divertente! A presto!' },
  pt: { hi: 'Oi! Que bom falar com você. Como você se chama?', name: (n) => `Eu me chamo ${n}.`, need: ['chamo', 'sou', 'nome'], what: 'Olha! O que é isso?', it: (w) => `É ${w}.`, how: (es) => `Como se diz em português: «${es}»?`, bye: 'Foi divertido! Até a próxima!' },
  zh: { hi: '你好！很高兴和你说话。你叫什么名字？', name: (n) => `我叫${n}。`, need: ['叫', '是'], what: '看！这是什么？', it: (w) => `这是${w}。`, how: (es) => `“${es}”用中文怎么说？`, bye: '真好玩！下次见！' }
};
const article = (w) => /^[aeiou]/i.test(w) ? 'an' : 'a';
const guided = (x) => {
  const nouns = x.recent.filter(i => i.ty === 'w' && i.pic); const verbs = x.recent.filter(i => i.ty === 'v' || i.ty === 'jv');
  const sh = (a) => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
  const T = [];
  if (x.ja) {
    T.push({ q: 'こんにちは！おなまえは？', es: '¡Hola! ¿Cómo te llamas?', model: `${x.name}です。`, need: ['です'] });
    sh(nouns).slice(0, 2).forEach(i => T.push({ q: `これは なんですか？ ${i.pic}`, es: `¿Qué es esto? ${i.pic}`, model: `それは ${i.kana || i.tgt}です。`, need: [i.kana || i.tgt, i.tgt], also: ['です'] }));
    sh(verbs).slice(0, 1).forEach(i => T.push({ q: `まいにち ${i.masu || i.tgt}か？`, es: `¿${i.es} todos los días?`, model: `はい、${i.masu || i.tgt}。`, need: [i.masu || i.tgt, (i.masu || '').replace(/ます$/, 'ません')] }));
  } else if (x.code !== 'en') {
    const g = GL[x.code];
    T.push({ q: g.hi, es: '¡Hola! ¿Cómo te llamas?', model: g.name(x.name), need: g.need });
    sh(nouns).slice(0, 2).forEach(i => T.push({ q: `${g.what} ${i.pic}`, es: `¿Qué es esto? ${i.pic}`, model: g.it(i.tgt), need: [i.tgt.toLowerCase()] }));
  } else {
    T.push({ q: "Hi! I'm so happy to talk with you. What's your name?", es: '¡Hola! Me alegra hablar contigo. ¿Cómo te llamas?', model: `My name is ${x.name}.`, need: ['name', "i'm", 'i am'] });
    sh(nouns).slice(0, 2).forEach(i => T.push({ q: `Look! What is this? ${i.pic}`, es: `¡Mira! ¿Qué es esto? ${i.pic}`, model: /\u20e3|[🔴🟠🟡🟢🔵🟣🟤⚫⚪]/u.test(i.pic) ? `It's ${i.tgt}.` : `It's ${article(i.tgt)} ${i.tgt}.`, need: [i.tgt.toLowerCase()], also: ["it's", 'it is', 'this is'] }));
    sh(verbs).slice(0, 1).forEach(i => T.push({ q: `Did you ${i.tgt} today?`, es: `¿Hoy ${i.es}?`, model: `Yes, I ${i.past || i.tgt} today.`, need: [String(i.past || '').split('/')[0].toLowerCase(), "didn't", 'did not'] }));
  }
  sh(x.sents).slice(0, TURNS).forEach(i => { if (T.length < TURNS) T.push({ q: x.ja ? `「${i.es}」は にほんごで？` : x.code !== 'en' ? GL[x.code].how(i.es) : `How do you say this in English? "${i.es}"`, es: `¿Cómo se dice: «${i.es}»?`, model: i.tgt, id: i.id, overlap: norm(i.kana || i.tgt) }); });
  return T.slice(0, TURNS);
};
const gradeGuided = (t, said) => {
  const s = norm(said); if (!s) return { score: 0 };
  let score = 0;
  if (t.overlap) { const want = t.overlap.split(' '); const got = new Set(s.split(' ')); const hit = want.filter(w => got.has(w)).length; score = Math.round(hit / want.length * 100); if (x_ja(t)) score = s.replace(/\s/g, '').includes(t.overlap.replace(/\s/g, '')) ? 100 : Math.max(score, similarity(s, t.overlap)); }
  else { const ok = t.need.some(w => w && s.includes(norm(w))); score = ok ? 75 : 20; if (ok && (!t.also || t.also.some(w => s.includes(norm(w))))) score = 100; if (s.split(' ').length < 2 && !t.model.startsWith(s)) score = Math.min(score, 50); }
  return { score, correct: score >= 75 };
};
const x_ja = (t) => /[ぁ-んァ-ン一-龯]/.test(t.overlap || '');
const similarity = (a, b) => { a = a.replace(/\s/g, ''); b = b.replace(/\s/g, ''); const m = a.length, n = b.length; if (!m || !n) return 0; const d = Array.from({ length: m + 1 }, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return Math.round(Math.max(0, 1 - d[m][n] / Math.max(m, n)) * 100); };

// ---------- pantalla ----------
K.runTalk = (P, node, done) => {
  const x = ctxFor(P, node); const mode = K.talkMode(); const script = mode === 'guided' ? guided(x) : null;
  const msgs = []; const scores = []; let turn = 0, busy = false, fixes = 0; const t0 = Date.now();
  const ov = document.createElement('div'); ov.className = 'talk-ov';
  ov.innerHTML = `<div class="talk-top">${window.mascot('baku', 'idle', 64)}<div style="flex:1"><b>Conversación con Baku</b><small>${esc(x.topics.join(' · '))} · ${mode === 'guided' ? 'práctica guiada' : 'con Claude'}</small></div><div class="talk-dots">${Array.from({ length: TURNS }, (_, k) => `<i data-d="${k}"></i>`).join('')}</div></div>
    <div class="talk-log" id="tlog"></div>
    <div class="mic-info" id="talk-info">${K.micInfo(K.azureReady())}</div>
    <div class="talk-in"><button class="talk-mic" id="tmic" aria-label="Mantén pulsado para hablar" aria-describedby="talk-info">${K.ic.mic}</button><input id="ttx" placeholder="Escribe en ${esc(x.L.low)}…" autocomplete="off" autocapitalize="off"><button class="btn" id="tsend">Enviar</button></div>`;
  document.body.appendChild(ov);
  const log = $('#tlog', ov);
  const add = (html, cls) => { const d = document.createElement('div'); d.className = 'tb ' + cls; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; };
  const say = (text, es) => { const d = add(`<div>${esc(text)}</div><button class="tes">Ver en español</button><div class="es" hidden>${esc(es || '')}</div><button class="tsp" aria-label="Escuchar">🔊</button>`, 'bot'); d.querySelector('.tes').onclick = (e) => { e.target.hidden = true; d.querySelector('.es').hidden = false; }; d.querySelector('.tsp').onclick = () => K.speak(text, x.lang); K.speak(text, x.lang); };
  const thinking = () => add('<span class="dots"><i></i><i></i><i></i></span>', 'bot wait');
  const setBusy = (b) => { busy = b; ['#tmic', '#ttx', '#tsend'].forEach(s => $(s, ov).disabled = b); };
  const fail = (e) => { console.warn('talk', e); add(`No pude conectar con Claude (${esc((e && (e.status || e.code)) || 'error')}). Revisa la clave en el Panel de padres. Seguimos con la práctica guiada.`, 'sys'); };
  let guidedFallback = mode === 'guided';
  let gscript = script;
  const botFirst = async () => {
    setBusy(true);
    if (!guidedFallback) {
      const w = thinking();
      try { msgs.push({ role: 'user', content: `(Start the conversation now: greet ${x.name} by name and ask your first question.)` }); const r = await claudeTurn(x, msgs); w.remove(); msgs.push({ role: 'assistant', content: r.raw }); say(r.v.reply, r.v.reply_es); setBusy(false); return; }
      catch (e) { w.remove(); fail(e); guidedFallback = true; msgs.length = 0; gscript = guided(x); }
    }
    say(gscript[0].q, gscript[0].es); setBusy(false);
  };
  const feedback = (bub, v) => {
    const good = v.correct || v.score >= 85;
    const f = document.createElement('div'); f.className = 'tfix ' + (good ? 'ok' : 'no');
    f.innerHTML = good ? `✓ ${esc(v.tip_es || '¡Muy bien dicho!')}` : `<b>Mejor así:</b> <span class="tfx-t">${esc(v.corrected || '')}</span> <button class="tsp" aria-label="Escuchar">🔊</button><div class="small">${esc(v.tip_es || '')}</div>`;
    bub.after(f); const b = f.querySelector('.tsp'); if (b) b.onclick = () => K.speak(v.corrected, x.lang);
    if (good) K.sfx.correct(); else K.sfx.wrong(); log.scrollTop = log.scrollHeight;
  };
  const send = async (said) => {
    said = String(said || '').trim(); if (!said || busy) return;
    $('#ttx', ov).value = ''; const bub = add(esc(said), 'me'); setBusy(true);
    let v;
    if (!guidedFallback) {
      const w = thinking();
      try { msgs.push({ role: 'user', content: said + (turn === TURNS - 1 ? '\n(This is the final learner turn.)' : '') }); const r = await claudeTurn(x, msgs); w.remove(); msgs.push({ role: 'assistant', content: r.raw }); v = r.v; }
      catch (e) { w.remove(); msgs.pop(); fail(e); guidedFallback = true; gscript = guided(x); turn = 0; scores.length = 0; [...ov.querySelectorAll('.talk-dots i')].forEach(i => i.className = ''); say(gscript[0].q, gscript[0].es); setBusy(false); return; }
    } else {
      const t = gscript[turn]; const g = gradeGuided(t, said);
      if (!g.correct && t.id && K.items(x.P)[t.id]) K.grade(x.P, t.id, 0);
      v = { correct: g.correct, score: g.score, corrected: t.model, tip_es: g.correct ? '¡Muy bien!' : 'Escucha el ejemplo y repítelo.' };
      const nt = gscript[turn + 1]; v.reply = nt ? nt.q : (GL[x.code] || GL.en).bye; v.reply_es = nt ? nt.es : '¡Fue divertido! ¡Hasta la próxima!';
    }
    const sc = Math.max(0, Math.min(100, +v.score || 0)); scores.push(sc); feedback(bub, v);
    if (!guidedFallback && !(v.correct || sc >= 85) && v.corrected && v.corrected_es) { K.addFix(x.P, v.corrected, v.corrected_es); fixes++; }
    const dot = ov.querySelector(`[data-d="${turn}"]`); if (dot) dot.className = sc >= 70 ? 'g' : sc >= 40 ? 'y' : 'r';
    turn++;
    await new Promise(r => setTimeout(r, 600));
    if (v.reply) say(v.reply, v.reply_es);
    if (turn >= TURNS) return finish();
    setBusy(false);
  };
  const finish = () => {
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / Math.max(1, scores.length)); const pass = avg >= PASS;
    setTimeout(() => {
      const card = add(`<div class="center">${window.mascot('baku', pass ? 'happy' : 'sad', 110)}<h3>${pass ? '¡Conversación superada!' : 'Casi, ¡inténtalo otra vez!'}</h3><div class="money" style="font-size:40px">${avg}<small> / 100</small></div>${fixes ? `<p class="small">🐉 ${fixes} frase${fixes > 1 ? 's' : ''} corregida${fixes > 1 ? 's' : ''} pasaron a tus Flashcards para repasarlas.</p>` : ''}<p class="small muted">${pass ? 'Ganaste el sello especial 話 (conversación). En la Arena enseña una técnica secreta.' : `Necesitas ${PASS} para pasar. Lee las correcciones y repite las frases en voz alta.`}</p><button class="btn wide" id="tend">Continuar</button></div>`, 'sys end');
      if (pass) { K.sfx.levelup(); K.petals && K.petals(30); }
      card.querySelector('#tend').onclick = () => { ov.remove(); done({ avg, pass, turns: scores.length, secs: (Date.now() - t0) / 1000, mode: guidedFallback ? 'guided' : 'claude' }); };
    }, 900);
  };
  $('#tsend', ov).onclick = () => send($('#ttx', ov).value);
  $('#ttx', ov).onkeydown = (e) => { if (e.key === 'Enter') send(e.target.value); };
  const mic = $('#tmic', ov);
  // mantener presionado mientras hablas
  let held = false, downAt = 0, escuchando = false;
  mic.addEventListener('pointerdown', async (ev) => {
    ev.preventDefault(); if (busy || held || escuchando) return; escuchando = held = true; downAt = Date.now(); try { mic.setPointerCapture(ev.pointerId); } catch (e) { }
    try { speechSynthesis.cancel(); } catch (e) { } mic.classList.add('rec'); const inp = $('#ttx', ov); inp.placeholder = 'Te escucho… suelta al terminar';
    try { const t = await K.hear(x.lang, p => { inp.value = p; }, true); if (!mic.isConnected) return; mic.classList.remove('rec'); inp.placeholder = ''; if (t == null) { K.toast('Aquí no hay micrófono: escribe tu respuesta'); return; } if (t) send(t); else K.toast(Date.now() - downAt < 600 ? 'Mantén presionado el micrófono mientras hablas' : 'No te escuché bien, intenta otra vez'); }
    catch (e) { if (!mic.isConnected) return; mic.classList.remove('rec'); inp.placeholder = ''; K.toast(e && e.code === 'not-allowed' ? 'Permite el micrófono para hablar' : 'No pude escuchar. Puedes escribir.'); }
    finally { escuchando = false; }
  });
  const up = () => { if (!held) return; held = false; K.hearStop(); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(e => mic.addEventListener(e, up));
  mic.addEventListener('contextmenu', (e) => e.preventDefault());
  botFirst();
};
})();
