"""Hornear la dicción de las grabaciones de Fiesta. Solo al editar el banco.
Python 3, NumPy y libsndfile con MP3. No se ejecuta en Xcode ni en la tele.
"""
from pathlib import Path
import ctypes as C, ctypes.util, hashlib, json
import numpy as np

aqui = Path(__file__).resolve().parent
raiz = aqui.parents[2]
lib = C.CDLL(C.util.find_library('sndfile'))
class Info(C.Structure):
    _fields_=[('frames',C.c_longlong)]+[(n,C.c_int) for n in ('rate','channels','format','sections','seekable')]
lib.sf_open.argtypes=[C.c_char_p,C.c_int,C.POINTER(Info)]
lib.sf_open.restype=C.c_void_p
lib.sf_readf_float.argtypes=[C.c_void_p,C.c_void_p,C.c_longlong]
lib.sf_readf_float.restype=C.c_longlong
lib.sf_close.argtypes=[C.c_void_p]
def leer(f):
    i=Info()
    a=lib.sf_open(bytes(f),16,C.byref(i))
    if not a:raise ValueError(f)
    x=np.empty((i.frames,i.channels),np.float32)
    n=lib.sf_readf_float(a,x.ctypes.data,i.frames)
    lib.sf_close(a)
    assert n>0
    return x[:n].mean(axis=1),i.rate

# 20 ms de paso, 40 ms de soporte. La curva va centrada sobre la muestra
# audible. Un mordente no debe abrir la boca como la vocal que lo sigue.
def guia(f):
    x,r=leer(f)
    h=int(round(r/50))
    ventanas=np.lib.stride_tricks.sliding_window_view(np.pad(x,(h,h*2)),2*h)[::h]
    espectro=np.abs(np.fft.rfft(ventanas*np.hanning(2*h),axis=1))**2
    hz=np.fft.rfftfreq(2*h,1/r)
    def banda(a,b):return espectro[:,(hz>=a)&(hz<b)].sum(1)
    voz=banda(70,4100)
    energia=banda(70,10800)
    base=voz+1e-10
    rms=np.sqrt(np.mean(ventanas*ventanas,axis=1))
    pico=float(rms.max())
    assert pico>.0005,f
    valores=rms[rms>.045*pico]
    def lim(a):return np.clip(a,0,1)
    fuerza=lim((rms/max(.001,float(np.percentile(valores,91)))-.042)/.958)
    aire=lim(2.45*banda(3800,11000)/(energia+1e-10))
    # Una nasal cerrada conserva energía grave, pero pierde el primer
    # formante abierto. Las vocales redondas conservan el formante medio.
    nasal=lim((banda(70,345)/base-.57)*2.4)
    red=lim((banda(100,1120)/base-.43)*1.95)*(1-aire)*(1-nasal)
    vocal=lim((banda(390,1190)/base-.12)*1.38)
    a=(fuerza**.59)*(.76+.24*vocal)*(1-.82*nasal)
    # Mantener los mínimos entre sílabas sin el castañeteo de las eses.
    a=np.convolve(a,[.14,.72,.14],'same')
    a[0]=a[-1]=0
    net=np.where(rms>.02*pico)[0]
    ini=max(0,int(net[0])-2)
    fin=min(len(a)-1,int(net[-1])+5)
    abc='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
    tira=''.join(abc[int(round(ak*63))]+abc[int(round(af*7))*8+int(round(rd*7))]
                 for ak,af,rd in zip(a,aire,red))
    return [round(1000*len(x)/r),ini,fin,round(float(np.sqrt(np.mean(valores**2))),5),
            round(float(np.max(np.abs(x))),5),tira]
if __name__=='__main__':
    guias={}
    for lang,carpeta in [('en','voces4'),('es','voces4-es')]:
        base=raiz/'snd'/carpeta
        for f in sorted(base.glob('*/*.mp3')):
            id=lang+'/'+str(f.relative_to(base).with_suffix(''))
            guias[id]=[hashlib.sha256(f.read_bytes()).hexdigest()[:16]]+guia(f)
    assert guias and len(guias)%2==0
    for k in guias:assert ('en' if k[:2]=='es' else 'es')+k[2:] in guias,k
    (aqui/'diccion.json').write_text('{\n'+',\n'.join(json.dumps(k)+':'+json.dumps(v,separators=(',',':')) for k,v in guias.items())+'\n}\n')
    print(len(guias),'grabaciones',sum(len(v[-1])//2 for v in guias.values()),'poses')
