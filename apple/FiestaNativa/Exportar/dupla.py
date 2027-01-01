"""Alta y ayudas exclusivas de la Copa de faroles para tvOS."""
from pathlib import Path
import sys
ruta=Path(sys.argv[1])
def editar(archivo,*cambios,final=''):
    p=ruta/('fiesta-arcade'+archivo+'.js')
    s=p.read_text()
    for antes,despues in cambios:
        if s.count(antes)!=1:
            raise ValueError(f'{p.name}: falta una ancla única para {antes}')
        s=s.replace(antes,despues)
    if final:
        s+='\n'+Path(__file__).with_name(final).read_text()
    p.write_text(s)
editar('',("const sinDoble=new Set(['palas',","const sinDoble=new Set(['dupla','futbol','palas',"))
anterior=next(linea for linea in (ruta/'fiesta-arcade-juegos.js').read_text().splitlines() if linea.startswith("juego('futbol',"))
editar('-juegos',(anterior,''),final='dupla.js')
editar('-paisajes',final='dupla-campo.js')
editar('-sala',
    ("'futbol','estanques','setas'","'futbol','dupla','estanques','setas'"),
    ("  futbol:['Lejos, el botón corre','Cerca, el botón chuta'],", """  dupla:window.KFJ?.en?['Bump to dribble','Tap to pass · Hold to shoot']:['Empuja el balón','Toque para pasar · Mantén para tirar'],
  futbol:window.KFJ?.en?['Bump the ball','Tap to push ahead · Hold to shoot']:['Empuja el balón','Toque para adelantar · Mantén para tirar'],"""),
    ("futbol:['Camino del gol',1.44,'rebote'],","futbol:['Camino del gol',1.44,'rebote'],dupla:[window.KFJ?.en?'Lantern goal':'Gol de faroles',1.65,'rebote'],"),
    ("futbol:'Gol',","futbol:'Gol',dupla:window.KFJ?.en?'Goal':'Gol',"))
editar('-sonido',("futbol:['gol','gol','mal'],","futbol:['gol','gol','mal'],dupla:['gol','gol','mal'],"),
       ("bici merienda futbol'","bici merienda futbol dupla'"))
