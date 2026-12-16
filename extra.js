// Kotodama: gramática corta y diálogos para escuchar, por unidad (los escribe Claude una vez y se guardan en el aparato)
(function () {
const KEY = 'kotodama_extra';
let cache = null;
const load = () => { if (!cache) { try { cache = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { cache = {}; } } return cache; };
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) { } };
const kOf = (P, u) => `${P.lang}:${u}:${P.kid ? 'k' : 'a'}`;
K.getExtra = (P, u) => load()[kOf(P, u)] || null;
const pending = {};

const valid = (v) => {
  const g = v && v.grammar, d = v && v.dialogue; if (!g || !d) return null;
  const points = (g.points || []).filter(p => p && p.es && p.ex).slice(0, 3).map(p => ({ es: String(p.es), ex: String(p.ex), ex_es: String(p.ex_es || ''), ro: p.ro ? String(p.ro) : '' }));
  const lines = (d.lines || []).filter(l => l && l.tgt).slice(0, 10).map(l => ({ who: l.who === 'B' ? 'B' : 'A', name: String(l.name || l.who || ''), tgt: String(l.tgt), es: String(l.es || ''), ro: l.ro ? String(l.ro) : '', g: l.g === 'm' || l.g === 'f' ? l.g : '' }));
  const qs = (d.questions || []).filter(q => q && q.q && Array.isArray(q.options) && q.options.length >= 2 && q.answer >= 0 && q.answer < q.options.length).slice(0, 3).map(q => ({ q: String(q.q), options: q.options.map(String), answer: +q.answer }));
  if (!points.length || lines.length < 4 || !qs.length) return null;
  return { grammar: { title: String(g.title || 'Gramática'), points }, dialogue: { title: String(d.title || 'Diálogo'), lines, questions: qs } };
};

K.fetchExtra = (P, u) => {
  const key = kOf(P, u); if (load()[key]) return Promise.resolve(cache[key]);
  if (!K.aiReady || !K.aiReady()) return Promise.resolve(null);
  if (pending[key]) return pending[key];
  const c = K.catalog(P.lang), unit = c.units[u]; if (!unit) return Promise.resolve(null);
  const L = K.lang(P.lang), band = c.bands[unit.b] || {};
  const words = unit.ids.map(id => c.items[id]).filter(Boolean).map(i => i.tgt).join(', ');
  const sents = unit.sids.map(id => c.items[id]).filter(Boolean).map(i => i.tgt).join(' / ');
  const who = P.kid ? `a ${K.age(P) || 9}-year-old child` : 'an adult';
  const script = P.lang === 'ja' ? ' Write Japanese in simple hiragana/katakana with kanji only for words in the list; add "ro" with Hepburn romaji to every example and line.' : P.lang === 'zh' ? ' Write Chinese in simplified characters; add "ro" with pinyin (tone marks) to every example and line.' : '';
  const prompt = `You write short study material for a family language-learning app. The learner is ${who} whose first language is Spanish, learning ${L.en} at level ${band.label || ''} (${L.exam} scale). Unit topic: "${unit.t}". Unit words: ${words}. Unit sentences: ${sents}.${script}
Return JSON {"grammar": {"title": short Spanish title naming the grammar point this unit needs, "points": [2 or 3 items {"es": one or two very simple Spanish sentences explaining one rule${P.kid ? ' for a child' : ''}, "ex": short example in ${L.en} using the unit words, "ex_es": Spanish translation${script ? ', "ro": romanization' : ''}}]}, "dialogue": {"title": short Spanish title, "lines": [6 to 8 items {"who": "A" or "B", "name": a first name, "g": "f" if that speaker is a woman or girl, "m" if a man or boy (use one woman and one man), "tgt": one short line in ${L.en} at this level that uses the unit words and the grammar point, "es": Spanish translation${script ? ', "ro": romanization' : ''}}], "questions": [3 items {"q": comprehension question in Spanish about the dialogue, "options": 3 short Spanish answers, "answer": index of the right option}]}}. Keep everything at the learner's level and age, friendly and natural.`;
  pending[key] = K.aiJson(prompt).then(v => { const ok = valid(v); if (ok) { load()[key] = ok; keep(); } return ok; }).catch(e => { console.warn('extra', e); return null; }).finally(() => { delete pending[key]; });
  return pending[key];
};
// pide la de la unidad actual y la siguiente sin hacer esperar
K.prefetchExtra = (P) => { try { const n = K.node(P.lang, P.node); if (n.unit == null) return; K.fetchExtra(P, n.unit).then(() => K.fetchExtra(P, n.unit + 1)); } catch (e) { } };
})();
