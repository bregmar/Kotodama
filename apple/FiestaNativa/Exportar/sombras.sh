#!/bin/bash
# sombras.sh carpeta : junta los sombreadores que el simulador guardó en Caches/sombras (*.metal y *.uso) y escribe App/Traducidos.metal y App/Traducidos.swift.
# Si cambia App/motor/glsl.js, estandar.js o un material del juego, hay que volver a recogerlos; el que falte se compila mientras se juega y da un tirón.
cd "$(dirname "$0")/.." && python3 - "$1" <<'P'
import sys,os,re,glob
C=sys.argv[1]; F=sorted(glob.glob(C+'/*.metal')); usos=sorted(os.path.basename(x)[:-4] for x in glob.glob(C+'/*.uso'))
T=[re.sub(r'\n\s*\n+','\n',re.sub(r'[ \t]*\n[ \t]*','\n',re.sub(r'//[^\n]*','',open(f,encoding='utf8').read()))) for f in F]; L=[t.split('\n') for t in T]
n=0
while all(len(l)>n and l[n]==L[0][n] for l in L): n+=1
while n and not L[0][n-1].rstrip().endswith((';','}','>','saturate')) : n-=1
cab='\n'.join(L[0][:n]); s=['// Escrito por Exportar/sombras.sh: los sombreadores del juego ya traducidos. No se edita a mano.',cab]
for f,l in zip(F,L):
    h=os.path.basename(f)[:-6]; c='\n'.join(l[n:]); s.append('namespace s'+h+' {\n'+c.strip()+'\n}')
    for m in sorted(set(re.findall(r'^\s*#define\s+(\w+)',c,re.M))): s.append('#undef '+m)
open('App/Traducidos.metal','w',encoding='utf8').write('\n'.join(s)+'\n')
open('App/Traducidos.swift','w').write('// Escrito por Exportar/sombras.sh: qué tubos usa el juego (sombreador-mezcla; k es el sombreador base).\nextension Sombras { static let usos = "'+' '.join(usos)+'" }\n')
print(len(F),'sombreadores,',len(usos),'tubos,',n,'líneas comunes')
P
