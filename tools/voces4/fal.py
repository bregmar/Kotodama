import json, sys, time, urllib.request
H = {'Authorization': 'Key x', 'Content-Type': 'application/json'}
def req(url, data=None):
    r = urllib.request.Request(url, data=json.dumps(data).encode() if data is not None else None, headers=H, method='POST' if data is not None else 'GET')
    try:
        with urllib.request.urlopen(r, timeout=120) as f: return json.load(f)
    except urllib.error.HTTPError as e:
        return {'_err': e.code, 'body': e.read().decode()[:400]}
def submit(model, inp):
    return req('https://queue.fal.run/' + model, inp)
def wait(sub, t=180):
    t0 = time.time()
    while time.time() - t0 < t:
        s = req(sub['status_url'])
        if s.get('status') == 'COMPLETED': return req(sub['response_url'])
        if s.get('_err'): return s
        time.sleep(1.5)
    return {'_err': 'timeout'}
def run(model, inp, t=180):
    s = submit(model, inp)
    if 'status_url' not in s: return s
    return wait(s, t)
def get(url, path):
    urllib.request.urlretrieve(url, path)
if __name__ == '__main__':
    print(json.dumps(run(sys.argv[1], json.loads(sys.argv[2])), indent=1))
