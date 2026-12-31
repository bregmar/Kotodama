"""Vestuario de pruebas en tvOS. Ningún cambio de traje se guarda en el perfil."""
from pathlib import Path
import sys
def sustituir(f,*pares):
    ruta=Path(sys.argv[1])/(f+'.js')
    s=ruta.read_text()
    for a,b in pares:
        assert s.count(a)==1,(f,a[:80],s.count(a))
        s=s.replace(a,b)
    ruta.write_text(s)

# Captura la prueba y el asiento antes del await. Un figurante o el tablero no
# deben heredar ropa de un jugador, aunque termine de cargarse en otra escena.
sustituir('fiesta',
    ('const armaMon = async (c, h) => {','''const armaMon = async (c, h) => {
  const prueba=G.FZ_CURM, plaza=prueba ? (S?.pl || G.FZ_CURPL)?.findIndex(p=>p.c===c) : -1;'''),
    ('if(c.traje) G.FZ_ROPERO?.vestir(pm,c.traje);','''if(!(plaza>=0 && prueba===G.FZ_CURM && G.FZ_VESTUARIO?.vestir(pm,c.pj,prueba,plaza)) && c.traje) G.FZ_ROPERO?.vestir(pm,c.traje);'''))

# En los juegos sin muñeco 3D, el cuello de la prenda entra en el retrato.
sustituir('fiesta-minis',
    ('ctx.drawImage(f.tira,lado*estadosCara[f.gesto],0,lado,lado,-d/2,-d/2,d,d);',
     '''ctx.drawImage(f.tira,lado*estadosCara[f.gesto],0,lado,lado,-d/2,-d/2,d,d);
    G.FZ_VESTUARIO?.retrato(ctx,juego,0,d*.398,d,f.pj);'''),
    ('if (el && f.foto.parentNode!==el) el.prepend(f.foto);',
     '''if (el && f.foto.parentNode!==el) {
      el.prepend(f.foto);
      if(equipo==='ecos')G.FZ_VESTUARIO?.broche(el,juego,f.pj);
    }'''))
sustituir('fiesta-patio',
    ('const cara=G.FZ_MEDALLON?.(panel.querySelector(\'img\'),p.c.pj,p);',
     '''const cara=G.FZ_MEDALLON?.(panel.querySelector('img'),p.c.pj,p);
    G.FZ_VESTUARIO?.broche(panel,M,p.c.pj);'''))
sustituir('fiesta-eq-mascaras',
    ('g.drawImage(img,-W/2,-H,W,H);', '''g.drawImage(img,-W/2,-H,W,H);
      G.FZ_VESTUARIO?.retrato(g,G.FZ_CURM,0,-H*.226,H*.76,p.pj);'''),
    ("else G.FZ_GESTOS?.pintar?.(g,k,x,y,radio*2,tono,p.gesto);",
     """else G.FZ_GESTOS?.pintar?.(g,k,x,y,radio*2,tono,p.gesto);
          if(carga[k].naturalWidth)G.FZ_VESTUARIO?.retrato(g,G.FZ_CURM,x,y+radio*.78,radio*1.8,p.pj);"""))

# El kimono pixelado se estampa al construir el sprite, antes que manos y
# cara. Las 35 máquinas usan el límite de 180 cuadros que ya tenía la sala.
sustituir('fiesta-arcade',
    ('i,pj:j.c?.pj', 'i,ropa:G.FZ_VESTUARIO?.arcade(id),pj:j.c?.pj'),
    ('x,y,h,pose,t,q.mirar);','x,y,h,pose,t,q.mirar,q.ropa);'))
sustituir('fiesta-arcade-sala',
    ('56,pose,tiempo);','56,pose,tiempo,1,q.ropa);'))
sustituir('fiesta-pixel-reparto',
    ('function dibujo(pj,pose,f) {','function dibujo(pj,pose,f,ropa) {'),
    ("  if(pj==='samurai'){\n    linea(x-10,cadera", """  if(ropa)K.games.FZ_VESTUARIO.pixel(r,ropa,x,cadera,w);
  if(pj==='samurai'){
    linea(x-10,cadera"""),
    ("tiempo=0,d=1)=>{","tiempo=0,d=1,ropa)=>{"),
    ("const clave=pj+'/'+pose+'/'+f;", "const clave=pj+'/'+pose+'/'+f+(ropa?'/'+ropa.nombre:'');"),
    ('hojas.set(clave,dibujo(pj,pose,f));','hojas.set(clave,dibujo(pj,pose,f,ropa));'))
