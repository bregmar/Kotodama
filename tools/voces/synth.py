# Sintetizador de voces tipo videojuego (formantes aditivos) para los personajes de la Fiesta.
import numpy as np, re
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
RNG = np.random.default_rng(7)

# formantes (F, ancho de banda, ganancia) de las vocales japonesas, voz adulta
VOW = {
    'a': [(800, 90, 1.0), (1250, 110, .55), (2600, 160, .22), (3500, 250, .08)],
    'i': [(300, 60, 1.0), (2300, 120, .35), (3000, 180, .2), (3700, 250, .08)],
    'u': [(340, 70, 1.0), (1300, 120, .35), (2300, 170, .14), (3400, 250, .06)],
    'e': [(500, 70, 1.0), (1850, 110, .42), (2550, 160, .2), (3500, 250, .07)],
    'o': [(520, 80, 1.0), (880, 90, .6), (2500, 170, .12), (3400, 250, .05)],
    'n': [(260, 60, 1.0), (1150, 200, .08), (2400, 250, .04), (3400, 300, .02)],  # nasal / boca cerrada
    'm': [(250, 60, 1.0), (1000, 220, .06), (2300, 260, .03), (3300, 300, .02)],
}
CONS = ['ch', 'sh', 'ts', 'ky', 'gy', 'ny', 'py', 'by', 'ry', 'hy', 'my', 'kw', 'gw', 'fu', 'k', 'g', 's', 'z', 'j', 't', 'd', 'n', 'h', 'f', 'b', 'p', 'm', 'r', 'y', 'w', 'v']


def bp(x, lo, hi, order=2):
    hi = min(hi, SR / 2 - 100)
    return sosfilt(butter(order, [lo, hi], 'bandpass', fs=SR, output='sos'), x)


def smooth(a, ms):
    n = max(1, int(SR * ms / 1000))
    k = np.hanning(2 * n + 1); k /= k.sum()
    return np.convolve(np.pad(a, n, mode='edge'), k, mode='valid')


class Voice:
    def __init__(self, f0=300, fs=1.2, tilt=1.0, breath=.05, rough=0., sub=0., vib=(5.5, .25), speed=1., whistle=False, nasal=0., bright=1.):
        self.__dict__.update(locals()); del self.__dict__['self']


def parse(syl):
    for c in CONS:
        if syl.startswith(c) and len(syl) > len(c):
            return c, syl[len(c):]
    if syl in ('n', 'm', 'nn', 'mm'):
        return '', syl
    return '', syl


def render(V, script):
    """script: lista de tokens 'syl:dur:a>b@vol' o '~:dur' (pausa) o '#efecto:dur:...'."""
    toks = script.split()
    total = sum(float(t.split('@')[0].split(':')[1]) for t in toks) / V.speed + 1.6
    N = int(total * SR)
    f0 = np.full(N, np.nan); amp = np.zeros(N); F = np.zeros((4, N)); Bw = np.zeros((4, N)); Gn = np.zeros((4, N))
    noise = np.zeros(N); extra = np.zeros(N)
    t = int(.03 * SR)
    lastF = None
    for tok in toks:
        vol = 1.
        if '@' in tok:
            tok, vs = tok.split('@'); vol = float(vs)
        parts = tok.split(':'); s = parts[0]; d = float(parts[1]) / V.speed
        rest = ':'.join(parts[2:])
        n = int(d * SR)
        if s == '~':
            t += n; continue
        if s.startswith('#'):
            fx(s[1:], extra, t, d, rest, vol, V); t += n; continue
        a, b = (rest.split('>') + [None])[:2] if rest else ('0', None)
        a = float(a or 0); b = float(b) if b not in (None, '') else a
        c, vs = parse(s)
        # consonante
        cd = 0
        if c:
            cd = cons(c, noise, t, V, vol)
        # vocales y glides
        st = t + int(cd * .6 * SR) if c not in ('m', 'n', 'ny', 'my', 'r', 'y', 'w', 'b', 'd', 'g', 'z', 'j', 'gy', 'by', 'gw', 'v') else t
        if c in ('m', 'my'):
            vs = 'm' + vs
        if c in ('n', 'ny'):
            vs = 'n' + vs
        if c in ('y', 'ky', 'gy', 'ny', 'py', 'by', 'ry', 'hy', 'my', 'ch', 'sh', 'j'):
            vs = vs[:0] + 'i' + vs if not vs.startswith('i') else vs
        if c in ('w', 'kw', 'gw'):
            vs = 'u' + vs
        vs = ''.join(ch for ch in vs if ch in VOW)
        L = t + n - st
        if L <= 0: t += n; continue
        # reparto de tiempo: glides cortos al principio, la última vocal se queda con lo demás
        seq = list(vs) if vs else ['a']
        w = []
        for k, ch in enumerate(seq):
            if k < len(seq) - 1 and ch in 'iu' and c in ('y', 'ky', 'gy', 'ny', 'py', 'by', 'ry', 'hy', 'my', 'ch', 'sh', 'j', 'w', 'kw', 'gw') and k == 0:
                w.append(.18)
            elif ch in 'nm' and k == 0 and c in ('m', 'n', 'ny', 'my'):
                w.append(.22)
            else:
                w.append(1.)
        w = np.array(w); w = w / w.sum()
        pos = st
        idx = np.arange(L)
        sem = a + (b - a) * (idx / max(1, L - 1))
        # «scoop» expresivo al empezar
        sc = np.exp(-idx / (SR * .035)) * -1.8
        vibd = V.vib[1] * np.clip((idx / SR - .12) / .15, 0, 1)
        sem = sem + sc + vibd * np.sin(2 * np.pi * V.vib[0] * idx / SR)
        f0[st:st + L] = V.f0 * 2 ** (sem / 12)
        env = np.ones(L)
        at = min(L, int(.012 * SR)); env[:at] = np.linspace(0, 1, at)
        rl = min(L, int(min(.07, d * .35) * SR)); env[-rl:] *= np.linspace(1, 0, rl) ** 1.5
        amp[st:st + L] = np.maximum(amp[st:st + L], env * vol)
        for k, ch in enumerate(seq):
            l = int(w[k] * L) if k < len(seq) - 1 else st + L - pos
            for j, (ff, bb, gg) in enumerate(VOW[ch]):
                F[j, pos:pos + l] = ff * V.fs; Bw[j, pos:pos + l] = bb * V.fs; Gn[j, pos:pos + l] = gg
            pos += l
        t += n
    # suavizar trayectorias de formantes (transiciones naturales)
    nz = Gn[0] > 0
    for j in range(4):
        for arr in (F, Bw, Gn):
            row = arr[j]
            if nz.any():
                ii = np.where(nz)[0]; row[~nz] = np.interp(np.where(~nz)[0], ii, row[ii])
            arr[j] = smooth(row, 18)
    # f0: rellenar huecos y suavizar
    ok = ~np.isnan(f0)
    if ok.any():
        ii = np.where(ok)[0]; f0[~ok] = np.interp(np.where(~ok)[0], ii, f0[ii])
    else:
        f0[:] = V.f0
    f0 = smooth(f0, 12)
    jit = 1 + smooth(RNG.standard_normal(N), 6) * .004 * (1 + 6 * V.rough)
    f0 = f0 * jit
    amp = smooth(amp, 4)
    ph = 2 * np.pi * np.cumsum(f0) / SR
    out = np.zeros(N)
    if V.whistle:
        out = np.sin(ph) + .12 * np.sin(2 * ph + .3) + .03 * np.sin(3 * ph)
        out *= amp
    else:
        K = int(min(10000 / max(60, f0.min()), 80))
        for k in range(1, K + 1):
            fk = k * f0
            g = np.zeros(N)
            for j in range(4):
                g += Gn[j] / (1 + ((fk - F[j]) / (Bw[j] * .5)) ** 2)
            g *= (1. / k ** (.35 * V.tilt)) * (fk < 9500) * (1 + (V.bright - 1) * (fk > 2000))
            out += g * np.sin(k * ph + (k * k * .37))
        if V.sub > 0:  # subarmónico: aspereza tipo gruñido / dragón
            out += V.sub * np.sin(ph * .5) * (Gn[0] > .01) * .35 * np.abs(np.sin(ph * .5))
        if V.rough > 0:
            am = 1 + V.rough * .6 * np.sin(ph * .5 + RNG.uniform(0, 6))
            am *= 1 + V.rough * .3 * smooth(RNG.standard_normal(N), 3)
            out *= am
        out *= amp
        # respiración por formantes
        if V.breath > 0:
            wn = RNG.standard_normal(N)
            br = bp(wn, 600 * V.fs, 3200 * V.fs) * .25 + bp(wn, 3500, 9000) * .12
            out += br * amp * V.breath * 3
    out = out / (np.abs(out).max() + 1e-9)
    noise = noise / (np.abs(noise).max() + 1e-9) * .22 if np.abs(noise).max() > 0 else noise
    y = out + noise + extra
    return y


def cons(c, noise, t, V, vol):
    """agrega el ruido de la consonante en noise[t:], devuelve duración en s."""
    wn = RNG.standard_normal(int(.12 * SR))
    def put(sig, at=0):
        a = t + int(at * SR); noise[a:a + len(sig)] += sig * vol
    hi = min(1.0, V.fs)
    if c in ('k', 'ky', 'kw'):
        b = bp(wn[:int(.025 * SR)], 1400 * V.fs, 4200 * V.fs) * np.exp(-np.linspace(0, 6, int(.025 * SR)))
        put(b * .9); return .045
    if c in ('g', 'gy', 'gw'):
        b = bp(wn[:int(.015 * SR)], 800, 3000) * np.exp(-np.linspace(0, 6, int(.015 * SR)))
        put(b * .5); return .02
    if c in ('t',):
        b = bp(wn[:int(.02 * SR)], 3000, 8000) * np.exp(-np.linspace(0, 7, int(.02 * SR)))
        put(b * .8); return .035
    if c in ('d',):
        b = bp(wn[:int(.012 * SR)], 2000, 6000) * np.exp(-np.linspace(0, 7, int(.012 * SR)))
        put(b * .4); return .015
    if c in ('p', 'py'):
        b = bp(wn[:int(.018 * SR)], 400, 2500) * np.exp(-np.linspace(0, 7, int(.018 * SR)))
        put(b * .8); return .035
    if c in ('b', 'by'):
        b = bp(wn[:int(.01 * SR)], 300, 1500) * np.exp(-np.linspace(0, 7, int(.01 * SR)))
        put(b * .35); return .01
    if c in ('s', 'z'):
        L = int(.075 * SR); e = np.sin(np.linspace(0, np.pi, L)) ** .7
        put(bp(wn[:L], 4500, 10000, 3) * e * (.55 if c == 's' else .3)); return .08
    if c in ('sh', 'j'):
        L = int(.08 * SR); e = np.sin(np.linspace(0, np.pi, L)) ** .7
        put(bp(wn[:L], 2400, 7000, 3) * e * (.6 if c == 'sh' else .3)); return .085
    if c in ('ts', 'ch'):
        b = bp(wn[:int(.015 * SR)], 3000, 8000) * np.exp(-np.linspace(0, 6, int(.015 * SR)))
        L = int(.05 * SR); e = np.sin(np.linspace(0, np.pi, L))
        put(b * .6); put(bp(wn[:L], 3000 if c == 'ch' else 4500, 9000, 3) * e * .5, .012); return .065
    if c in ('h', 'hy', 'f', 'fu'):
        L = int(.06 * SR); e = np.sin(np.linspace(0, np.pi, L)) ** .6
        put(bp(wn[:L], 700 * V.fs, 3800 * V.fs) * e * .45); return .065
    return 0.


def fx(name, extra, t, d, rest, vol, V):
    ring = {'drum': .7, 'bell': 1.2, 'sparkle': d + .3}.get(name, d)
    n = int(ring * SR); n = min(n, len(extra) - t); i = np.arange(n) / SR
    if name == 'drum':  # taiko «don»
        f = 70 * (1 + .6 * np.exp(-i * 30))
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-i * 7) + bp(RNG.standard_normal(n), 100, 900) * np.exp(-i * 40) * .4
        extra[t:t + n] += s * .9 * vol
    elif name == 'bell':  # campanita de templo
        s = np.zeros(n)
        for r, a, dc in ((1, 1, 2.2), (2.76, .5, 3.5), (5.4, .25, 5), (8.9, .12, 7)):
            s += a * np.sin(2 * np.pi * float(rest or 880) * r * i) * np.exp(-i * dc)
        extra[t:t + n] += s * .35 * vol * np.minimum(1, i / .004)
    elif name == 'click':  # cabecita de kodama que hace «kata»
        for k in range(int(rest or 3)):
            a = t + int(k * d / max(1, int(rest or 3)) * SR); L = int(.03 * SR); ii = np.arange(L) / SR
            s = np.sin(2 * np.pi * (1800 + 300 * (k % 2)) * ii) * np.exp(-ii * 180) + bp(RNG.standard_normal(L), 2000, 6000) * np.exp(-ii * 250) * .5
            extra[a:a + L] += s * .55 * vol
    elif name == 'hiss':
        e = np.sin(np.linspace(0, np.pi, n)) ** .5
        extra[t:t + n] += bp(RNG.standard_normal(n), 2500, 9000, 3) * e * .5 * vol
    elif name == 'snort':  # resoplido de jabalí
        e = np.sin(np.linspace(0, np.pi, n)) ** .4
        w = bp(RNG.standard_normal(n), 150, 900, 2) * (1 + .8 * np.sin(2 * np.pi * 38 * i))
        extra[t:t + n] += w * e * .9 * vol
    elif name == 'sparkle':  # brillitos (fénix, buda)
        for k in range(6):
            a = t + int(RNG.uniform(0, d * .8) * SR); L = min(int(.25 * SR), len(extra) - a); ii = np.arange(L) / SR; f = RNG.choice([2093, 2637, 3136, 3520, 4186])
            extra[a:a + L] += np.sin(2 * np.pi * f * ii) * np.exp(-ii * 22) * .18 * vol
    elif name == 'trill':  # trino de ave (silbido con modulación rápida)
        lo, hi = [float(x) for x in (rest or '1200>1500').split('>')]
        f = (lo + (hi - lo) * i / d) * (1 + .06 * np.sin(2 * np.pi * 26 * i))
        e = np.sin(np.linspace(0, np.pi, n)) ** .5 * (.6 + .4 * np.sin(2 * np.pi * 26 * i))
        extra[t:t + n] += (np.sin(2 * np.pi * np.cumsum(f) / SR) + .15 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * e * .55 * vol
    elif name == 'chirp':  # pío rápido
        lo, hi = [float(x) for x in (rest or '2000>3200').split('>')]
        f = lo * (hi / lo) ** (i / d)
        e = np.sin(np.linspace(0, np.pi, n)) ** .7
        extra[t:t + n] += np.sin(2 * np.pi * np.cumsum(f) / SR) * e * .5 * vol
    elif name == 'flap':  # papel / alas
        for k in range(3):
            a = t + int(k * d / 3 * SR); L = int(.06 * SR); ii = np.arange(L) / SR
            extra[a:a + L] += bp(RNG.standard_normal(L), 900, 5000) * np.sin(np.linspace(0, np.pi, L)) * .35 * vol


def master(y, wet=.13, room=.22):
    y = sosfilt(butter(2, 90, 'highpass', fs=SR, output='sos'), y)
    L = int(room * SR); ii = np.arange(L) / SR
    ir = RNG.standard_normal(L) * np.exp(-ii * 6.9 / room)
    ir = sosfilt(butter(2, 5000, 'lowpass', fs=SR, output='sos'), ir); ir /= np.sqrt((ir ** 2).sum())
    r = fftconvolve(y, ir)[:len(y)]
    y = y + wet * r * (np.abs(y).max() / (np.abs(r).max() + 1e-9))
    # recorte del silencio final
    e = smooth(np.abs(y), 10); thr = e.max() * .004
    last = np.where(e > thr)[0]
    if len(last): y = y[:min(len(y), last[-1] + int(.04 * SR))]
    fade = int(.09 * SR); y[-fade:] *= np.linspace(1, 0, fade)
    y = np.tanh(y / np.abs(y).max() * 1.4) / np.tanh(1.4)
    rms = np.sqrt((y ** 2).mean() + 1e-12)
    y = y * min(.89 / np.abs(y).max(), .2 / rms)
    return y.astype(np.float32)
