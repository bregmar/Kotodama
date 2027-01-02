# Voces de la edición de Apple TV: snd/voces5 (inglés) y snd/voces5-es (español).
# Parte de una copia de voces4 y graba solo lo nuevo o cambiado (nuevas.py):
#   risa1-2, grito1-2, tira1-3, recupera1-2 de los 19 personajes, Tanuki y el presentador,
#   las 31 tomas propias de Kabukimaru y los CAMBIOS de frases sosas.
# python3 tools/voces5/generar.py [--es] [pj ...]
# Sin cambios de velocidad en el máster: si una reacción no cabe, se repite la toma más ágil.
import json, os, sys, re, subprocess, difflib, unicodedata, shutil
from concurrent.futures import ThreadPoolExecutor
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, '..', '..')
sys.path.insert(0, os.path.join(D, '..', 'voces4'))
import fal
from personajes import P, M
sys.path.insert(0, D)
from nuevas import NUEVAS, KABUKIMARU, CAMBIOS, risas, ESTRIDENTES
LANG = 'es' if '--es' in sys.argv else 'en'
if '--es' in sys.argv: sys.argv.remove('--es')
DIS = json.load(open(os.path.join(D, '..', 'voces2', 'voces.json')))
SRC = os.path.join(R, 'snd', 'voces4' + ('-es' if LANG == 'es' else ''))
OUT = os.path.join(R, 'snd', 'voces5' + ('-es' if LANG == 'es' else ''))
RAW = '/home/user/vzt/raw5'
VOZ = {k: (v[0], v[1], v[2]) for k, v in P.items()}
VOZ['kabukimaru'] = ('s:Elegant_Man', 2, 1.0)   # actor de teatro: registro amplio, distinto de Samurái
VOZ['tanuki'] = ('s:cute_boy', 2, 1.0)          # la misma voz de snd/tanuki-v1
VOZ['presentador'] = ('s:Young_Knight', 0, 1.05)  # la misma voz del anuncio de rondas
VOZ['hakuryu'] = ('d:hakuryu', -3, .88)   # Mario 2027-01-02: vuelve la voz diseñada de «villano celestial» (voces3)
VOZ['monje'] = ('d:monje', -1, 1.0)      # abuelo alegre, distinto de Buda
VOZ['zumian'] = ('s:Patient_Man', 1, 1.05)  # Mario 2027-01-02: gordito más grave y caricaturesco (como su video de referencia)
REHACER = {'hakuryu', 'monje', 'zumian'}          # se regraban enteros, no solo lo nuevo
EMO = {'elige': 'happy', 'turno': 'happy', 'gana': 'happy', 'feliz': 'happy', 'pierde': 'sad', 'enojo': 'angry',
       'auch': 'surprised', 'wow': 'surprised', 'objeto': 'happy', 'goshuin': 'happy', 'festeja': 'happy',
       'risa': 'happy', 'grito': 'happy', 'tira': 'happy', 'recupera': 'happy'}
SERENOS = {'komaun', 'hakuryu', 'buda', 'grulla'}
def emo(k, e):
    if k == 'zumian' and e not in ('pierde', 'enojo'): return 'surprised'   # entonación de caricatura
    if k in ESTRIDENTES and (e == 'risa' or e == 'festeja'): return 'surprised'   # risa a todo pulmón
    if k in SERENOS and e in ('elige', 'turno', 'feliz', 'objeto', 'goshuin', 'pierde', 'tira'): return 'neutral'
    if k == 'neko' and e in ('elige', 'turno', 'feliz', 'pierde', 'tira', 'grito'): return 'neutral'
    if k == 'tengu' and e in ('turno', 'feliz', 'recupera'): return 'neutral'
    if k in ('komaa', 'raijin', 'inoshishi') and e == 'pierde': return 'angry'
    if k in ('fenix', 'kabukimaru') and e == 'pierde': return 'surprised'
    if e == 'auch' and k in ('grulla', 'kodama', 'buda'): return 'fearful'
    if e == 'grito' and k in ('raijin', 'komaa', 'inoshishi', 'presentador', 'kabukimaru'): return 'surprised'
    return EMO[e]
BREVE = {'risa', 'grito', 'tira', 'recupera'}   # reacciones que caben en un gesto de minijuego
EXTRA = {'kodama': ',aecho=0.8:0.6:90|170:0.28|0.16', 'hakuryu': ',aecho=0.8:0.7:60|120|190:0.25|0.18|0.1'}
def norm(s):
    s = ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z ]', ' ', re.sub(r'\([^)]*\)', '', s)).split()
def score(line, heard):
    w = [x for x in norm(line) if len(x) > 3]
    if not w: return 1.0
    h = ' '.join(norm(heard)); return difflib.SequenceMatcher(None, ' '.join(w), ' '.join(x for x in h.split() if len(x) > 3)).ratio() if h else 0
def dur(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
def master(src, dst, k):
    af = ('silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02,areverse,'
          'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.06,areverse,'
          'highpass=f=90,equalizer=f=3000:t=q:w=1:g=2,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,'
          'afade=t=in:d=0.01' + EXTRA.get(k, '') + ',loudnorm=I=-15:TP=-1.5:LRA=7')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-af', af, '-ac', '1', '-ar', '44100', '-b:a', '64k', dst], check=True)
def one(job):
    k, e, n, line = job
    dst = os.path.join(OUT, k, f'{e}{n}.mp3')
    if os.path.exists(dst + '.hecho'): return job, 'ya', 1, 0
    v, pitch, speed = VOZ[k]
    vid = DIS[v[2:]] if v.startswith('d:') else v[2:]
    tope = 1.6 if e == 'tira' else 1.25 if e in BREVE else 3.0
    best = None
    for tr in range(3):
        vel = min(1.35, speed + .08 * tr) if tr and best and best[3] > tope else speed
        r = fal.run('fal-ai/minimax/speech-2.8-hd', {'text': line, 'voice_setting': {'voice_id': vid, 'emotion': emo(k, e), 'pitch': pitch, 'speed': vel},
                    'language_boost': 'Spanish' if LANG == 'es' else 'English', 'output_format': 'url'})
        if 'audio' not in r: best = best or (None, str(r)[:160], 0, 9); continue
        u = r['audio']['url']; raw = f'{RAW}/{LANG}_{k}_{e}{n}_{tr}.mp3'; fal.get(u, raw)
        tmp = raw[:-4] + '_m.mp3'; master(raw, tmp, k); d = dur(tmp)
        w = fal.run('fal-ai/wizper', {'audio_url': u, 'task': 'transcribe', 'language': LANG})
        heard = w.get('text') or ''; sc = score(line, heard) - (.3 if d > tope else 0)
        if not best or sc > best[2]: best = (tmp, heard, sc, d)
        if sc >= .45 and d <= tope: break
    if best[0]:
        os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copyfile(best[0], dst); open(dst + '.hecho', 'w').close()
    return job, best[1], best[2], best[3]
def trabajos(pjs):
    jobs = []
    for k in pjs:
        lado = 1 if LANG == 'es' else 0
        sp = lambda l: [x.strip() for x in risas(k, l).split(' | ')][lado]
        for e, ls in NUEVAS[k].items():
            for i, l in enumerate(ls): jobs.append((k, e, i + 1, sp(l)))
        if k in REHACER:
            for e, ls in zip(M, P[k][4]):
                for i, l in enumerate(ls):
                    if e + str(i + 1) not in CAMBIOS.get(k, {}): jobs.append((k, e, i + 1, sp(l)))
        if k == 'kabukimaru':
            for e, ls in zip(M, KABUKIMARU[1]):
                for i, l in enumerate(ls): jobs.append((k, e, i + 1, sp(l)))
        for clave, l in CAMBIOS.get(k, {}).items():
            jobs.append((k, clave[:-1], int(clave[-1]), sp(l)))
    return jobs
def trabajos_risas(pjs):
    # Solo las tomas que ríen: las risas propias y toda frase con (laughs). Tengu queda igual.
    lado = 1 if LANG == 'es' else 0; jobs = []
    for k in pjs:
        if k == 'tengu': continue
        sp = lambda l: [x.strip() for x in risas(k, l).split(' | ')][lado]
        todas = [(e, i + 1, l) for e, ls in NUEVAS[k].items() for i, l in enumerate(ls)]
        if k in P or k == 'kabukimaru':
            base = KABUKIMARU[1] if k == 'kabukimaru' else P[k][4]
            todas += [(e, i + 1, CAMBIOS.get(k, {}).get(e + str(i + 1), l)) for e, ls in zip(M, base) for i, l in enumerate(ls)]
        jobs += [(k, e, n, sp(l)) for e, n, l in todas if '(laughs)' in sp(l)]
    return jobs
if __name__ == '__main__':
    if not os.path.isdir(OUT): shutil.copytree(SRC, OUT)
    solo = '--risas' in sys.argv
    if solo: sys.argv.remove('--risas')
    jobs = (trabajos_risas if solo else trabajos)(sys.argv[1:] or list(NUEVAS)); os.makedirs(RAW, exist_ok=True); log = []
    if solo:
        for k, e, n, l in jobs:
            try: os.remove(os.path.join(OUT, k, f'{e}{n}.mp3.hecho'))
            except FileNotFoundError: pass
    with ThreadPoolExecutor(8) as ex:
        for (k, e, n, l), h, sc, d in ex.map(one, jobs):
            log.append(f'{sc:.2f}\t{d:.2f}s\t{k}/{e}{n}\t{l}\t=> {h}')
            if sc < .45: print('REVISAR', log[-1], flush=True)
    open(f'/home/user/vzt/log5-{LANG}.txt', 'a').write('\n'.join(log) + '\n'); print('listo', len(jobs))
