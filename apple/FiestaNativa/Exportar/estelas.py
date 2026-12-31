"""Reemplaza la construcción de las monturas sólo en la exportación de tvOS."""
from pathlib import Path
import sys
p=Path(sys.argv[1])/'fiesta-zancada.js'
s=p.read_text()
a=s.index('function soporte(id,h,quieto){')
b=s.index('G.FZ_DESPLAZA={perfiles,soporte,pie:',a)
s=s[:a]+s[b:].replace('perfiles,soporte,pie:', 'perfiles,pie:', 1)
p.write_text(s+'\n'+Path(__file__).with_name('estelas.js').read_text())

def cambiar(archivo,*pares):
    p=Path(sys.argv[1])/(archivo+'.js')
    s=p.read_text()
    for a,b in pares:
        assert s.count(a)==1,(archivo,a,s.count(a))
        s=s.replace(a,b)
    p.write_text(s)
cambiar('fiesta-zancada',("'salto','loto']);","'salto','loto','sakura']);"))
cambiar('fiesta',
    ("      if (ficha.pj === 'buda' && G.FZ_DESPLAZA.pie(ficha.pj))","""      ficha.rastro=G.FZ_DESPLAZA.rastro(p.obj,ficha.pj,ficha.h || 1.4,ficha.viajeCalmo || st.ahorro);
      if (ficha.pj === 'buda' && G.FZ_DESPLAZA.pie(ficha.pj))"""),
    ('    if (ficha.loto) ficha.loto.pulso',"""    ficha.rastro?.pulso(dt,null,saltoPos || ficha.ride || ficha.aparta || ficha.post || ENMINI);
    if (ficha.loto) ficha.loto.pulso"""),
    ('    if (o.userData.loto && !o.userData.ride)',"""    if (o.userData.rastro && !o.userData.ride) o.userData.rastro.avance=.10;
    if (o.userData.loto && !o.userData.ride)"""),
    ("if (sv.loto?.avance > 0 && mode", "if ((sv.loto?.avance > 0 || sv.rastro?.avance > 0) && mode"),
    ("sv.loto?.avance > 0 ? 1.24 : pace", "sv.loto?.avance > 0 ? 1.24 : sv.rastro?.avance > 0 ? 1.39 : pace"),
    ("({buda:.23,samurai:", "({buda:.23,geisha:.21,samurai:"))
cambiar('fiesta-hakuryu',('      if (LG) { // patas:', '''      g.userData.rastro?.pulso(dt,Lc,hold || g.userData.ride || G.FZ_CURM);
      if (LG) { // patas:'''))
cambiar('fiesta-procesion',
    ("    for(const d of lados)par.add('ico',d*.044,0,0,.084,.024,.149,luz,d*.21);", """    // Dos mitades de la pezuña con talón de ámbar y una hoja que se abre al pasar.
    for(const d of lados){
      par.add('ico1',d*.042,0,0,.074,.021,.146,luz,d*.21);
      par.add('ico',d*.053,0,.098,.036,.022,.045,oro,d*.21);
      par.add('ico',d*.112,.021,.062,.04,.022,.129,marfil,-d*.64,d*.21);
    }"""),
    ('      if(o.visible)o.scale.setScalar(1.62*(1-tramo(.354,.54,k))*(1-tramo(.458,.54,t)));','''      if(o.visible){
        const nace=tramo(.049,.12,k),luz=nace*(1-tramo(.354,.54,k))*(1-tramo(.458,.54,t));
        o.scale.setScalar(1.58*luz);
        o.rotation.y=.135*cos(PI*i/14)+lados[i%2]*(1-nace)*.43;
        o.position.y=.024+.12*(1-luz);
      }'''))
# El mismo trazo de Nube Veloz, con su propio generador local para no
# consumir el azar de dados y minijuegos al montar una nube.
cambiar('fiesta-minis-nubes',
    ('const TH = T(), out = [];\n  const rec = (a, b, disp', '''const TH = T(), out = [];
  const azar=o.azar || Math.random;
  const rnd=(a,b)=>a+(b-a)*azar();
  const rec = (a, b, disp'''),
    ('if (Math.random() < bp)', 'if (azar() < bp)'),
    ('// ---------- nube pintada', 'G.FZ_RAYO={boltGeo,boltSegs,boltMat};\n// ---------- nube pintada'))
cambiar('fiesta',('m.opacity = (1 - t) ** 2;', '''m.opacity = (m.opacidadViaje ?? 1)*(1 - t) ** 2;
        if(m.uniforms?.uI) m.intensidadViaje=m.intensidadViaje??m.uniforms.uI.value;
        if(m.uniforms?.uI) m.uniforms.uI.value=m.intensidadViaje*m.opacity;'''),
    ('m.opacity = 1 - k; });\n      cl.position.y -=','''m.opacity = (m.opacidadViaje ?? 1)*(1-k);
        if(m.uniforms?.uI){
          m.intensidadViaje=m.intensidadViaje??m.uniforms.uI.value;
          m.uniforms.uI.value=m.intensidadViaje*m.opacity;
        }
      });
      cl.position.y -='''))
