#!/bin/bash
# sombras.sh carpeta : junta los sombreadores que el simulador guardó en Caches/sombras (*.metal y *.uso) y escribe App/Traducidos.metal y App/Traducidos.swift.
# Si cambia App/motor/glsl.js, estandar.js o un material del juego, hay que volver a recogerlos; el que falte se compila mientras se juega y da un tirón.
cd "$(dirname "$0")/.." && python3 - "$1" <<'P'
import sys,os,re,glob
C=sys.argv[1]; F=sorted(glob.glob(C+'/*.metal')); usos=sorted(os.path.basename(x)[:-4] for x in glob.glob(C+'/*.uso'))
T=[re.sub(r'\n\s*\n+','\n',re.sub(r'[ \t]*\n[ \t]*','\n',re.sub(r'//[^\n]*','',open(f,encoding='utf8').read()))) for f in F]; L=[t.split('\n') for t in T]
# Acabado de tvOS sobre la biblioteca compilada. Firma original del material
# Three, sin generar una permutación en cada estación. E.ojo.w es el
# calendario de esta toma. Las demás usan cero.
def estaciones(t):
    agua='uFoam' in t and 'float alfa = mix(.83' in t
    copa='vCopa.w' in t and 'uHojas' in t
    hierba='vWpC' in t and 'uCsM' in t
    if not (agua or copa or hierba): return t
    marca='gl_FragColor = float4(col, min(1., alfa));' if agua else 'float3 difusa_ = diffuseColor.rgb'
    if marca not in t: return t
    if copa: detalle="""
      float ramaTV = saturate(vCopa.w * 2.7);
      float3 hojasTV = mix(float3(1.,.39,.53), float3(.16,.49,.093), smoothstep(.15,.34,anoTV));
      hojasTV = mix(hojasTV,float3(.96,.205,.036),smoothstep(.42,.65,anoTV));
      float volumenTV = saturate(dot(diffuseColor.rgb,float3(.68,.99,.39)));
      float3 colorTV = mix(hojasTV*(.54+.72*volumenTV),float3(.66,.79,.96),hieloTV);
      diffuseColor.rgb = mix(diffuseColor.rgb,colorTV,.84*ramaTV);
  """
    elif hierba: detalle="""
      float mantoTV = saturate(dot(diffuseColor.rgb,float3(.22,.84,.4)));
      float zonaTV = smoothstep(.677,.857,anoTV+.052*mantoTV);
      float3 escarchaTV = float3(.60,.75,.94) * (.57+.60*mantoTV);
      float otonoTV=smoothstep(.406,.65,anoTV);
      diffuseColor.rgb = mix(diffuseColor.rgb * mix(float3(1.),float3(1.38,.78,.62),otonoTV),escarchaTV,.965*zonaTV);
  """
    else: detalle="""
      float hieloBordeTV = smoothstep(.683,.862,anoTV+.054*playa);
      float tramaTV = abs(fract(dot(p,float2(.13,.33))+.058*ondas.y+.12*ondas.x)-.5);
      float vetaTV = (1.-smoothstep(.0,.015+aa,tramaTV))*(.12+.28*encaje);
      float3 cristalTV = mix(col * float3(.86,1.,1.1),float3(.57,.82,1.),.24+.18*playa);
      col = mix(col,cristalTV + float3(.74,.94,1.)*vetaTV,hieloBordeTV);
      alfa = mix(alfa,.97,hieloBordeTV);
  """
    assert 'struct PF_ {' in t and 'p.gl_FragColor = float4(0);' in t
    inicio='if (anoEscenaTV > 0.) { float anoTV = anoEscenaTV; '
    if copa: inicio+='float hieloTV = smoothstep(.68,.85,anoTV);'
    return (t.replace('struct PF_ {','struct PF_ { float anoEscenaTV;')
        .replace('p.gl_FragColor = float4(0);','p.anoEscenaTV = E.ojo.w; p.gl_FragColor = float4(0);')
        .replace(marca,inicio+detalle.strip()+' }\n'+marca))
L=[estaciones(t).split('\n') for t in T]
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
