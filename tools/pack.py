# uso: pack.py in.glb out.glb Clip1,Clip2 1|2 (paquete UAL 1 o 2)
# Saca del paquete CC0 (Quaternius UAL) solo el esqueleto y las animaciones elegidas, sin malla. uso: pack.py in.glb out.glb
import json,struct,sys
d=open(sys.argv[1],'rb').read(); n=struct.unpack('<I',d[12:16])[0]; j=json.loads(d[20:20+n]); bo=20+n; bl=struct.unpack('<I',d[bo:bo+4])[0]; B=d[bo+8:bo+8+bl]
KEEP=sys.argv[3].split(',')
BONES=({'DEF-hips','DEF-spine.001','DEF-spine.002','DEF-spine.003','DEF-neck','DEF-head'}|{f'DEF-{b}.{s}' for b in ['shoulder','upper_arm','forearm','hand','thigh','shin','foot','toe'] for s in 'LR'}) if sys.argv[4]=='1' else ({'pelvis','spine_01','spine_02','spine_03','neck_01','Head'}|{f'{b}_{s}' for b in ['clavicle','upperarm','lowerarm','hand','thigh','calf','foot','ball'] for s in 'lr'})
HIP='DEF-hips' if sys.argv[4]=='1' else 'pelvis'
nodes=j['nodes']; out=bytearray(); bvs=[]; accs=[]
def acc(i):
  a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]; comp={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']]; assert a['componentType']==5126
  st=bv.get('byteStride',comp*4); o=bv.get('byteOffset',0)+a.get('byteOffset',0); raw=b''.join(B[o+k*st:o+k*st+comp*4] for k in range(a['count']))
  while len(out)%4: out.append(0)
  bvs.append({'buffer':0,'byteOffset':len(out),'byteLength':len(raw)}); out.extend(raw); na=dict(a); na['bufferView']=len(bvs)-1; na.pop('byteOffset',None); accs.append(na); return len(accs)-1
anims=[]
for a in j['animations']:
  if a['name'] not in KEEP: continue
  ch=[];sm=[]
  for c in a['channels']:
    if nodes[c['target']['node']].get('name') not in BONES: continue
    if c['target']['path']=='scale': continue
    if c['target']['path']=='translation' and nodes[c['target']['node']]['name']!=HIP: continue
    s=a['samplers'][c['sampler']]; sm.append({'input':acc(s['input']),'output':acc(s['output']),'interpolation':s.get('interpolation','LINEAR')}); ch.append({'sampler':len(sm)-1,'target':c['target']})
  anims.append({'name':a['name'],'channels':ch,'samplers':sm})
nn=[{k:v for k,v in x.items() if k not in ('mesh','skin')} for x in nodes]
g={'asset':{'version':'2.0','generator':'kotodama pack.py (Quaternius UAL, CC0)'},'scene':0,'scenes':j['scenes'],'nodes':nn,'animations':anims,'accessors':accs,'bufferViews':bvs,'buffers':[{'byteLength':len(out)}]}
js=json.dumps(g,separators=(',',':')).encode(); js+=b' '*((4-len(js)%4)%4)
while len(out)%4: out.append(0)
tot=12+8+len(js)+8+len(out)
open(sys.argv[2],'wb').write(struct.pack('<III',0x46546C67,2,tot)+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(out),0x004E4942)+bytes(out))
print(len(anims),'anims',tot,'bytes')
