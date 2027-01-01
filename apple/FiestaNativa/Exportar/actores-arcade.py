"""Iluminación del reparto de Shibuya en la exportación de tvOS."""
import sys
from pathlib import Path
d=Path(sys.argv[1])
def editar(nombre, cambios):
    p=d/('fiesta-'+nombre+'.js')
    s=p.read_text()
    for a,b in cambios:
        if s.count(a)!=1:
            raise SystemExit('Revisar el pintor '+nombre+' en '+a[:60])
        s=s.replace(a,b)
    p.write_text(s)

editar('pixel-3d',[
    ('(luz===mina?1:0)',"(luz.clave||(luz===mina?1:0))"),
    ('F.luz3={abrir,ciudad,pozo,',Path(__file__).with_suffix('.js').read_text()+'\nF.luz3={abrir,ciudad,pozo,arcade,')])
editar('arcade-sala',[
    ("const reparto3=id==='pozo'?G.FZ_PIXEL?.luz3?.abrir(grupo):null;", "const reparto3=G.FZ_PIXEL?.luz3?.abrir(grupo);")])
editar('arcade',[
    ('i,ropa:G.FZ_VESTUARIO?', 'i,arcadeTV:id,anchoTV:W/n,ropa:G.FZ_VESTUARIO?'),
    ('if(!farol||!G.FZ_PIXEL.luz3?.pozo(c,q,x,y,t,farol,pj.quieto)){', '''const luz=G.FZ_PIXEL.luz3;
      const dibujado=farol?luz?.pozo(c,q,x,y,t,farol,pj.quieto):luz?.arcade?.(c,q,x,y,h,pose,t,pj.quieto);
      if(!dibujado){''')])
# Los resultados y retratos están en otro espacio de coordenadas.
editar('arcade-sala',[
    ('if(G.FZ_PIXEL?.pintar)G.FZ_PIXEL.pintar(acerca,q.pj,17,56-', '''if(G.FZ_PIXEL?.luz3?.retrato?.(acerca,q,pose,tiempo)){/* ya dibujado */}
  else if(G.FZ_PIXEL?.pintar)G.FZ_PIXEL.pintar(acerca,q.pj,17,56-''')])
editar('pixel-3d',[
    ('F.luz3={abrir,ciudad,pozo,arcade,', '''function retrato(g,q,pose,t){
  return pintar(g,q.pj,18,55,54,pose,t,1,luzCalle,'0');
}
F.luz3={abrir,ciudad,pozo,arcade,retrato,''')])
editar('arcade-juegos',[
    ('for(let k=0;k<20;k++)g.r(159,k*10,2,5,', 'if(equipo||todos)for(let k=0;k<20;k++)g.r(159,k*10,2,5,'),
    ("    g.aro(160,94,28,'#ffe7bcb3');","""    if(equipo){
      for(const x of [80,240]){g.aro(x,94,16,'#f8d57580');g.aro(x,94,11,'#fff6c969');}
    }else{
    g.aro(160,94,28,'#ffe7bcb3');"""),
    ('    // Proyección sólo al entrar', '    }\n    // Proyección sólo al entrar')])
editar('arcade-mina',[
    ("'#916280','#754866','#5b345e'","'#32857d','#2a6d72','#175362'"),
    ("'#a2778e','#975473','#854764'","'#65ada0','#53a7a6','#23798b'"),
    ("'#ffc08b',lateral:'#613755',sombra:'#422044',cielo:'#201733',bajo:'#2d1f41'", "'#c5efb7',lateral:'#1b4242',sombra:'#16384f',cielo:'#102539',bajo:'#182f3a'"),
    ("r(x,y,L,L,galeria.cielo);r(x,y+9,L,7,galeria.bajo);", """r(x,y,L,L,galeria.cielo);r(x,y+9,L,7,galeria.bajo);
        if(luna){r(x+tono,y+8,6,1,'#4279ab');r(x+3,y+12,6,1,'#3769a4');}
        if(duo&&i%N===9){r(x+7,y,2,L,'#7bcbb693');r(x+4,y+7,8,2,'#309375');}
        if(ambar){r(x+tono,y+12,8,2,'#ff403972');r(x+2,y+12,4,1,'#ffbc46');}""")])
