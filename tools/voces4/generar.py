# Graba snd/voces4/<pj>/<momento><n>.mp3 (inglés) y snd/voces4-es/... (español) con la personalidad de personajes.py.
# python3 tools/voces4/generar.py [--es] [pj ...]   (revisión con wizper; hasta 2 tomas; máster ffmpeg)
import json, os, sys, re, subprocess, difflib, unicodedata
from concurrent.futures import ThreadPoolExecutor
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import fal
from personajes import P, M
LANG = 'es' if '--es' in sys.argv else 'en'
if '--es' in sys.argv: sys.argv.remove('--es')
DIS = json.load(open(os.path.join(D, '..', 'voces2', 'voces.json')))  # voces diseñadas (siguen vivas si se usan cada semana)
OUT = os.path.join(D, '..', '..', 'snd', 'voces4' + ('-es' if LANG == 'es' else '')); RAW = '/home/user/vzt/raw4'
EMO = {'elige': 'happy', 'turno': 'happy', 'gana': 'happy', 'feliz': 'happy', 'pierde': 'sad', 'enojo': 'angry',
       'auch': 'surprised', 'wow': 'surprised', 'objeto': 'happy', 'goshuin': 'happy', 'festeja': 'happy'}
SERENOS = {'komaun', 'monje', 'hakuryu', 'buda', 'grulla'}
def emo(k, e):
    if k in SERENOS and e in ('elige', 'turno', 'feliz', 'objeto', 'goshuin', 'pierde'): return 'neutral'
    if k == 'neko' and e in ('elige', 'turno', 'feliz', 'pierde'): return 'neutral'      # floja: todo con flojera
    if k == 'tengu' and e in ('turno', 'feliz'): return 'neutral'
    if k in ('komaa', 'raijin', 'inoshishi') and e == 'pierde': return 'angry'          # pierden enojados, no tristes
    if k == 'fenix' and e == 'pierde': return 'surprised'                               # drama
    if e == 'auch' and k in ('grulla', 'kodama', 'buda'): return 'fearful'
    return EMO[e]
EXTRA = {'kodama': ',aecho=0.8:0.6:90|170:0.28|0.16', 'hakuryu': ',aecho=0.8:0.7:60|120|190:0.25|0.18|0.1'}
def norm(s):
    s = ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z ]', ' ', re.sub(r'\*[^*]*\*', '', s)).split()
def score(line, heard):
    w = [x for x in norm(line) if len(x) > 3]
    if not w: return 1.0
    h = ' '.join(norm(heard)); return difflib.SequenceMatcher(None, ' '.join(w), ' '.join(x for x in h.split() if len(x) > 3)).ratio() if h else 0
def master(src, dst, k):
    tmp = dst + '.wav'
    af = ('silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02,areverse,'
          'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.05,areverse,'
          'highpass=f=90,equalizer=f=3000:t=q:w=1:g=2,acompressor=threshold=-18dB:ratio=3:attack=5:release=80')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-af', af, '-ac', '1', '-ar', '44100', tmp], check=True)
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', tmp]))
    tempo = min(1.25, d / 2.8) if d > 2.8 else 1
    af2 = (f'atempo={tempo:.3f},' if tempo > 1 else '') + 'afade=t=in:d=0.01' + EXTRA.get(k, '') + ',loudnorm=I=-15:TP=-1.5:LRA=7'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-af', af2, '-t', '3.2', '-ac', '1', '-ar', '44100', '-b:a', '64k', dst], check=True)
    os.remove(tmp)
def one(job):
    k, e, n, line = job
    dst = os.path.join(OUT, k, f'{e}{n}.mp3')
    if os.path.exists(dst): return job, 'ya', 1
    v, pitch, speed = P[k][0], P[k][1], P[k][2]
    vid = DIS[v[2:]] if v.startswith('d:') else v[2:]
    txt = re.sub(r'\*([^*]*)\*', r'(\1)', line)  # *yawn* -> (yawn)
    best = None
    for tr in range(2):
        r = fal.run('fal-ai/minimax/speech-2.8-hd', {'text': txt, 'voice_setting': {'voice_id': vid, 'emotion': emo(k, e), 'pitch': pitch, 'speed': speed},
                    'language_boost': 'Spanish' if LANG == 'es' else 'English', 'output_format': 'url'})
        if 'audio' not in r: best = best or (None, str(r)[:160], 0); continue
        u = r['audio']['url']; raw = f'{RAW}/{LANG}_{k}_{e}{n}_{tr}.mp3'; fal.get(u, raw)
        w = fal.run('fal-ai/wizper', {'audio_url': u, 'task': 'transcribe', 'language': LANG})
        heard = w.get('text') or ''; sc = score(line, heard)
        if not best or sc > best[2]: best = (raw, heard, sc)
        if sc >= .45: break
    if best[0]: os.makedirs(os.path.dirname(dst), exist_ok=True); master(best[0], dst, k)
    return job, best[1], best[2]
jobs = []
for k in (sys.argv[1:] or P):
    for e, ls in zip(M, P[k][4]):
        for i, l in enumerate(ls):
            en, es = [x.strip() for x in l.split(' | ')]
            jobs.append((k, e, i + 1, es if LANG == 'es' else en))
os.makedirs(RAW, exist_ok=True); log = []
with ThreadPoolExecutor(10) as ex:
    for (k, e, n, l), h, sc in ex.map(one, jobs):
        log.append(f'{sc:.2f}\t{k}/{e}{n}\t{l}\t=> {h}')
        if sc < .45: print('REVISAR', log[-1], flush=True)
open(f'/home/user/vzt/log4-{LANG}.txt', 'a').write('\n'.join(log) + '\n'); print('listo', len(jobs))
