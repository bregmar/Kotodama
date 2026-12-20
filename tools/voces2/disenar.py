# Diseña una voz por personaje (minimax voice-design) y guarda voces.json {pj: voice_id}
import json, os, sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(__file__))
import fal
from personajes import P
J = os.path.join(os.path.dirname(__file__), 'voces.json')
V = json.load(open(J)) if os.path.exists(J) else {}
def one(k):
    d, L, _ = P[k]
    prev = ' '.join([L['elige'][0], L['gana'][0], L['pierde'][0], L['wow'][0]])
    r = fal.run('fal-ai/minimax/voice-design', {'prompt': d, 'preview_text': prev})
    return k, r
todo = [k for k in (sys.argv[1:] or P) if k not in V or len(sys.argv) > 1]
with ThreadPoolExecutor(6) as ex:
    for k, r in ex.map(one, todo):
        if r.get('custom_voice_id'):
            V[k] = r['custom_voice_id']; os.makedirs('/home/user/vzt/prev', exist_ok=True); fal.get(r['audio']['url'], f'/home/user/vzt/prev/{k}.mp3'); print('ok', k)
        else: print('ERR', k, r)
json.dump(V, open(J, 'w'), indent=1)
