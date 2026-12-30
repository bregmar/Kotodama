# Narración grabada de la historia de cada personaje de la Fiesta (Mario 2026-12-29: nada de voz robótica).
# python3 tools/relatos-pj/generar.py [pj ...]  -> snd/relatos-pj-v1/<es|en>/<pj>.mp3
# Voz del Monje (minimax voice-design ya hecho), speech-2.8-hd, revisión con wizper y máster ffmpeg.
import json, os, sys, subprocess, difflib, re, unicodedata
from concurrent.futures import ThreadPoolExecutor
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import fal
H = json.load(open(os.path.join(D, 'historias.json')))
OUT = os.path.join(D, '..', '..', 'snd', 'relatos-pj-v1'); RAW = '/home/user/vzt/relatos'; os.makedirs(RAW, exist_ok=True)
# Narra el Monje (el que cuida el libro de goshuin cuenta la historia de cada uno), con su voz de tools/voces2/voces.json.
V = json.load(open(os.path.join(D, '..', 'voces2', 'voces.json')))['monje']
def norm(s):
    s = ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z ]', ' ', s).split()
def one(job):
    k, lg = job; dst = os.path.join(OUT, lg, k + '.mp3')
    if os.path.exists(dst): return job, 1.0
    txt = H[k][lg]; best = None
    for tr in range(3):
        r = fal.run('fal-ai/minimax/speech-2.8-hd', {'text': txt, 'voice_setting': {'voice_id': V, 'speed': .96, 'emotion': 'neutral'},
                    'language_boost': 'Spanish' if lg == 'es' else 'English', 'output_format': 'url'}, 300)
        if 'audio' not in r: print('ERR', k, lg, str(r)[:200]); continue
        u = r['audio']['url']; raw = f'{RAW}/{lg}_{k}_{tr}.mp3'; fal.get(u, raw)
        w = fal.run('fal-ai/wizper', {'audio_url': u, 'task': 'transcribe', 'language': lg}, 300)
        sc = difflib.SequenceMatcher(None, ' '.join(norm(txt)), ' '.join(norm(w.get('text') or ''))).ratio()
        if not best or sc > best[1]: best = (raw, sc)
        if sc > .85: break
    if not best: return job, 0
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    af = ('silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,'
          'highpass=f=70,equalizer=f=180:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1:g=1.5,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,'
          'afade=t=in:d=0.02,loudnorm=I=-16:TP=-1.5:LRA=8')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', best[0], '-af', af, '-ac', '1', '-ar', '44100', '-b:a', '64k', dst], check=True)
    return job, best[1]
jobs = [(k, lg) for k in (sys.argv[1:] or H) for lg in ('es', 'en') if H[k][lg]]
with ThreadPoolExecutor(6) as ex:
    for (k, lg), sc in ex.map(one, jobs): print(f'{sc:.2f} {lg}/{k}', flush=True)
