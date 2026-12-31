"""Los retos se juegan dentro de las escenas existentes y antes de guardar el turno."""
from pathlib import Path
import sys
D=Path(sys.argv[1])
def v(f,a,b):
    p=D/('fiesta'+f+'.js')
    s=p.read_text()
    assert s.count(a)==1,(f,a,s.count(a))
    p.write_text(s.replace(a,b))

v('','    this.finZona?.();','    this.cerrarReto?.(); this.cerrarMarca?.();\n    this.finZona?.();')
v('-zonas',"""      const quedan=7-d.caras,ojos=Math.min(quedan,rapido||S.pl.length===2?2:1);
      ruta(quedan?'Pintar un ojo':'Tocar el tambor',0,ultimo?fin:1,'pincel',quedan?'+1 ojo':'');""",
  """      const quedan=7-d.caras,ojos=Math.min(quedan,rapido||S.pl.length===2?2:1);
      ruta('Sendero del pincel',0,ultimo?fin:1,'pincel');""")
p=D/'fiesta-zonas.js'
s=p.read_text()
a=next(l for l in s.splitlines() if "ruta(quedan?'Pedir un deseo'" in l)
v('-zonas',a,"      ruta('El cofre de los deseos',1,ultimo?(quedan<=ojos?6:4):2,'deseo');")
v('-zonas',"case 'katsuoji':return d.caras===7?'¡Aldea despierta!':'Despertad la aldea · '+d.caras+' de 7 ojos';",
  """case 'katsuoji':return 'Puntería · Cada acierto despierta un daruma · '+d.caras+'/7';""")
v('-zonas',"""case 'katsuoji':d.caras=Math.min(7,d.caras+(x.accion==='deseo'&&(n>=4||S.pl.length===2)?2:1));break;""",
  """case 'katsuoji':d.caras=Math.min(7,d.caras+(x.punteria>=3?2:x.punteria>0?1:0));break;""")
v('-zonas','    if(vivo(S)&&resolver(A,c,lista[op])){',"""    if(!vivo(S)||!lista[op])return;
    const puntos=await G.FZ_RETOS.etapa(A,i,c.z.id,c.r,c.total);
    lista[op].punteria=puntos??0;
    if(vivo(S)&&resolver(A,c,lista[op])){""")
v('-zonas',"mensaje.textContent=(c.ultimo?", """mensaje.textContent=id==='katsuoji'?(c.d.caras===7?'¡Aldea despierta!':c.d.caras+'/7 ojos')+'  ·  '+x.premio:(c.ultimo?""")
# La ruta compacta también da a todos el mismo turno. El séptimo ojo
# no puede cerrar la escena antes de que participe el último jugador.
v('-secretos','    const resultado=f.resolver(c,op);',"""    const puntos=await G.FZ_RETOS.etapa(A,i,mapa(S),c.r,c.total);
    if(!vivo(S))return;
    c.punteria=puntos??0;
    const resultado=f.resolver(c,op);""")
v('-secretos','if(resultado.cerrar)b.cerrado=true;', 'if(resultado.cerrar&&c.ultimo)b.cerrado=true;')
v('-secreto-katsuoji','  if(d.caras>=7)return;', """  if(d.caras>=7)return {titulo:'La aldea despierta',texto:'Tu puntería sigue contando.'};""")
v('-secreto-katsuoji','  d.caras+=ojos;',"""  d.caras=Math.min(7,d.caras+(ctx.punteria>=3?2:ctx.punteria>0?1:0));""")
v('-secreto-katsuoji',"const entrada='Pinta un ojo para llevarte un premio o avanzar más. Al completar siete, la aldea se cierra.';",
  """const entrada='Apunta al centro del ojo. Cada acierto despierta un daruma y el mejor total se lleva el premio.';""")
v('-viajes','    const plan=pasaje?.plan||planes(S,i,id);',"""    const plan=pasaje?.plan||planes(S,i,id);
    if(id==='daruma'){
      await G.FZ_RETOS.visita(A,i,'taller');
      if(!listo())return true;
    }""")
v('-sora','    fin=hasta===total;',"""    fin=hasta===total;
    if(fin){
      await G.FZ_RETOS.visita(A,i,'chureito');
      if(!vivo(S))return;
    }""")
v('-miyajima','      rotulo(\'Cruce de la grulla\',\'Naranja · 3 fichas    /    Violeta · Descuento de \'+descuento);',"""      await G.FZ_RETOS.visita(A,i,'sensoji');
      if(!listo())return true;
      rotulo('Cruce de la grulla','Naranja · 3 fichas    /    Violeta · Descuento de '+descuento);""")
# Una manga común al entrar en el reflejo del lago. Los dados siguen
# duplicándose durante todo el periodo, independientemente del resultado.
v('','  const previo=await viaje?.turno(mecA(),i,0,true);',"""  if(G.FZ_PASAJES?.espejo?.(S)&&S.round===S.mec.lago.desde){
    await G.FZ_RETOS.etapa(mecA(),i,'kinkakuji',0,1);
    if(S?.pl[i]!==p)return;
  }
  const previo=await viaje?.turno(mecA(),i,0,true);""")
v('-secreto-katsuoji',"const titulo=cerrar?'¡Las siete caras se inclinan!':ojos>1?'¡'+ojos+' calles nuevas!':'¡Una calle nueva!';",
"""const titulo=cerrar?'¡Las siete caras se inclinan!':ctx.punteria>=3?'¡Dos ojos!':ctx.punteria?'¡Un ojo!':'¡Por poco!';""")
