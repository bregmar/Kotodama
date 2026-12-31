#!/usr/bin/env python3
# Voz de Tanuki, niño tierno y sin eco (pedido de Mario, 2026-12-30). Uso: generar.py <carpeta de trabajo>
# Deja las tomas maestras en la carpeta de trabajo; montar.py arma los archivos de snd/tanuki-v1.
import os, sys, subprocess
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'voces4'))
import fal
L = {
 'mapa': ('¡Cada mapa esconde sorpresas!', 'Every board hides surprises!'), 'guia': ('¡Ven, te enseño el camino!', "Come on, I'll show you the way!"),
 'asoma': ('¡Mira lo que se asoma!', 'Look what popped up!'), 'isla': ('¿Ves la isla?', 'Can you see the island?'), 'grulla': ('¡Sigue a esa grulla!', 'Follow that crane!'),
 'remos': ('¡Qué bien remas!', 'Nice rowing!'), 'barco': ('¡Todos a bordo!', 'All aboard!'), 'sendero': ('¡Elige un camino!', 'Choose a path!'), 'tierra': ('¡Tierra a la vista!', 'Land ahead!'),
 'portal': ('¡Se abrió el portal!', 'The gate is open!'), 'sello': ('¡Encontraste el sello!', 'You found the seal!'), 'adios': ('¡Buen viaje!', 'Safe travels!'),
 'premio': ('¡Un tesoro!', 'A treasure!'), 'premio2': ('¡Aquí vamos!', 'Here we go!'), 'veamos': ('¡Veamos!', "Let's see!"), 'mayor': ('¡Increíble!', 'Amazing!'), 'mayor2': ('¡Guau, qué bien!', 'Wow, so good!'),
 'bien': ('¡Qué bien!', 'Nice!'), 'casi': ('¡Uy, casi!', 'Oh, so close!'),
 'hola': ('¡Hola, hola! ¡Bienvenidos!', 'Hi, hi! Welcome!'), 'hola2': ('¡Pasa, pasa!', 'Come in, come in!'), 'gracias': ('¡Muchas gracias!', 'Thank you so much!'), 'gracias2': ('¡Vuelve pronto!', 'Come back soon!') }
VOZ, TONO, VEL = os.environ.get('VOZ', 'cute_boy'), int(os.environ.get('TONO', 2)), float(os.environ.get('VEL', 1.0))
AF = ('silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.05,areverse,'
      'highpass=f=110,equalizer=f=3200:t=q:w=1:g=2,acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80,loudnorm=I=-15:TP=-1.5:LRA=7')
def una(a):
    k, j, W = a; en = ('es', 'en')[j]; dst = f'{W}/{en}-{k}.wav'
    if os.path.exists(dst): return k, en, 'ya'
    r = fal.run('fal-ai/minimax/speech-2.8-hd', {'text': L[k][j], 'voice_setting': {'voice_id': VOZ, 'emotion': 'surprised' if k == 'casi' else 'happy', 'pitch': TONO, 'speed': VEL}, 'language_boost': ('Spanish', 'English')[j], 'output_format': 'url'})
    if 'audio' not in r: return k, en, 'MAL ' + str(r)[:200]
    fal.get(r['audio']['url'], dst + '.mp3'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', dst + '.mp3', '-af', AF, '-ac', '1', '-ar', '44100', dst], check=True)
    w = fal.run('fal-ai/wizper', {'audio_url': r['audio']['url'], 'task': 'transcribe', 'language': en}); return k, en, L[k][j] + ' => ' + (w.get('text') or '?')
if __name__ == '__main__':
    W = sys.argv[1]; os.makedirs(W, exist_ok=True); K = sys.argv[2].split(',') if len(sys.argv) > 2 else list(L)
    with ThreadPoolExecutor(8) as e:
        for r in e.map(una, [(k, j, W) for k in K for j in (0, 1)]): print(*r, flush=True)
