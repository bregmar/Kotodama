# Genera snd/voces2/<pj>/<momento><n>.mp3 con la voz diseñada de cada personaje.
# python3 tools/voces2/generar.py [pj ...]   (crudos en /home/user/vzt/raw, se revisan con wizper)
import json, os, sys, re, subprocess, difflib
from concurrent.futures import ThreadPoolExecutor
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import fal
from personajes import P, EMO
from personajes_es import ES
LANG = 'es' if '--es' in sys.argv else 'en'
if '--es' in sys.argv: sys.argv.remove('--es')
V = json.load(open(os.path.join(D, 'voces.json')))
OUT = os.path.join(D, '..', '..', 'snd', 'voces3' + ('-es' if LANG == 'es' else '')); RAW = '/home/user/vzt/raw3'
# Identidad de cada uno (Mario 2026-12-30): tono (semitonos), ritmo y carácter. Lo sereno usa emoción 'neutral'.
TONO = {'kitsune': (2, 1.1), 'komaa': (0, 1.08), 'komaun': (-2, .92), 'kappa': (3, 1.12), 'tengu': (-1, 1.0), 'raijin': (1, 1.1),
        'neko': (1, .97), 'ryu': (-1, 1.0), 'inoshishi': (-2, 1.05), 'zumian': (2, 1.05), 'samurai': (1, 1.04), 'geisha': (0, .95),
        'grulla': (3, 1.0), 'fenix': (2, 1.04), 'kodama': (5, 1.05), 'buda': (3, .95), 'monje': (-1, .92), 'hakuryu': (-3, .88)}
SERENOS = {'komaun', 'monje', 'hakuryu', 'buda', 'geisha'}
def emo(k, e):
    if k in SERENOS and e in ('elige', 'turno', 'feliz', 'objeto', 'goshuin'): return 'neutral'
    if k == 'tengu' and e in ('turno', 'feliz'): return 'neutral'
    if e == 'auch': return 'fearful' if k in ('grulla', 'kodama', 'buda') else 'surprised'
    return EMO[e]
EXTRA = {'eco': ',aecho=0.8:0.6:90|170:0.28|0.16', 'sala': ',aecho=0.8:0.7:60|120|190:0.25|0.18|0.1'}
SND = re.compile(r'^(m+|h+m+|hm+|mm-hm|mhm|hmph|hng|hngh|hrk|oof|mmf|eek|eep|gah|gwah|kyan|kya|mya|hiss|hssss|nya+|rrr|grr+|rawr|kwa|ka|tch|ugh|ow|hup|hah?|hehe+|hehehe+|jiji+|jijiji+|jeje+|jejeje+|jo|ja|jmm|jmmf|uf|uuh+|iik|iip|fsss+|fsssh|kua|miau|nyaa|ay|aay+|aaay|guah|agh|ngh|bum|ka-bum|yupi+|yuju|juajaja|hurra|ufufu+|ho|wahaha|nyaa?|mrrow|purr|ooh+|oh|ah|rrraah|rrraaah|hrm|hrrmph|hrrm|hrrm|whee+|yippee|ara|mou|yosh|dosukoi|konkon|yatta|wowee|woohoo|yay|kaa|ka-ka|ka-ka-ka|kwa ha ha|nya ha ha)$')
def norm(s):
    import unicodedata
    s = ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z ]', '', s.replace('-', ' ')).split()
def ok_txt(line, heard):
    w = [x for x in norm(line) if not SND.match(x)]
    if not w: return 1.0
    h = ' '.join(norm(heard)); return difflib.SequenceMatcher(None, ' '.join(w), h).ratio() if h else 0
def master(src, dst, k):
    tmp = dst + '.wav'
    af = ('silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02,areverse,'
          'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.05,areverse,'
          'highpass=f=90,equalizer=f=3000:t=q:w=1:g=2,acompressor=threshold=-18dB:ratio=3:attack=5:release=80')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-af', af, '-ac', '1', '-ar', '44100', tmp], check=True)
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', tmp]))
    # una toma larga se acelera un poco (hasta 1.3x) en vez de cortarse
    tempo = min(1.3, d / 2.3) if d > 2.3 else 1
    af2 = (f'atempo={tempo:.3f},' if tempo > 1 else '') + 'afade=t=in:d=0.01' + EXTRA.get(P[k][2], '') + ',loudnorm=I=-15:TP=-1.5:LRA=7'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-af', af2, '-t', '2.9', '-ac', '1', '-ar', '44100', '-b:a', '64k', dst], check=True)
    os.remove(tmp)
def one(job):
    k, e, n, line = job
    dst = os.path.join(OUT, k, f'{e}{n}.mp3')
    if os.path.exists(dst): return job, 'ya', 1
    best = None
    for tr in range(3):
        r = fal.run('fal-ai/minimax/speech-2.8-hd', {'text': line, 'voice_setting': {'voice_id': V[k], 'emotion': emo(k, e), 'pitch': TONO[k][0], 'speed': TONO[k][1]},
                    'language_boost': 'Spanish' if LANG == 'es' else 'English', 'output_format': 'url'})
        if 'audio' not in r: best = best or (None, str(r)[:200], 0); continue
        u = r['audio']['url']; raw = f'{RAW}/{LANG}_{k}_{e}{n}_{tr}.mp3'; fal.get(u, raw)
        w = fal.run('fal-ai/wizper', {'audio_url': u, 'task': 'transcribe', 'language': LANG})
        heard = w.get('text') or ''; sc = ok_txt(line, heard)
        if not best or sc > best[2]: best = (raw, heard, sc)
        if sc >= .5: break
    if best[0]: os.makedirs(os.path.dirname(dst), exist_ok=True); master(best[0], dst, k)
    return job, best[1], best[2]
jobs = [(k, e, i + 1, l) for k in (sys.argv[1:] or P) for e, L in (ES[k] if LANG == 'es' else P[k][1]).items() for i, l in enumerate(L)]
os.makedirs(RAW, exist_ok=True); log = []
with ThreadPoolExecutor(10) as ex:
    for (k, e, n, l), h, sc in ex.map(one, jobs):
        log.append(f'{sc:.2f}\t{k}/{e}{n}\t{l}\t=> {h}')
        if sc < .5: print('REVISAR', log[-1], flush=True)
open(f'/home/user/vzt/log3-{LANG}.txt', 'a').write('\n'.join(log) + '\n'); print('listo', len(jobs))
