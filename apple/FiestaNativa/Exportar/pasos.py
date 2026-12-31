"""Preparar las caras del dado y compartir las piezas fijas de cada paso en tvOS."""
from pathlib import Path
import sys

def editar(nombre, *cambios):
    p = Path(sys.argv[1]) / nombre
    texto = p.read_text()
    for antes, despues in cambios:
        assert texto.count(antes) == 1, (nombre, antes, texto.count(antes))
        texto = texto.replace(antes, despues)
    p.write_text(texto)

# Conservar el camino síncrono de D.make como respaldo. No generar dados
# de demostración ni seis materiales temporales sólo para preparar el molde.
editar('fiesta-dados.js',
    ('D.make = (th, st) => {', '''const carasTV = [1, 6, 2, 5, 3, 4];
D.cargarTV = async (st, ceder, subirMapa, subirMolde) => {
  if (!st || st.dead || st.moldeDado) return;
  const th = D.theme(), mapas = [], molde = Z().roundBox(1.2);
  const vigente = () => !st.dead && S()?.st === st && !st.moldeDado;
  let listo = false;
  try {
    subirMolde(molde);
    for (let i=0; i<carasTV.length; i++) {
      if (i && i%2===0) await ceder(.8 + i*.01);
      if (!vigente()) return;
      const mapa = faceTex(th, carasTV[i]);
      mapas.push(mapa);
      subirMapa(mapa);
    }
    st.moldeDado = { th, geo: molde, mapas };
    listo = true;
  } finally {
    if (!listo) {
      molde.dispose();
      for (const mapa of mapas) mapa.dispose();
    }
  }
};
D.make = (th, st) => {'''),
    ('const caras = [1, 6, 2, 5, 3, 4];', 'const caras = carasTV;'))

editar('fiesta.js',
    ('  for (const [i, p] of S.pl.entries()) {\n    await pasoCarga(.86 + i * .035);', '''  if (!test && window.CARGANDO && !HORNO.graba && G.FZ_DADOS?.cargarTV) {
    try {
      await pasoCarga(.8);
      await dieFontLoad();
      if (S?.st === st && !st.dead) await G.FZ_DADOS.cargarTV(st, pasoCarga, tex, geo);
    } catch (e) { console.warn('Preparación del dado', e); }
    if (S?.st !== st || st.dead) return;
  }
  for (const [i, p] of S.pl.entries()) {
    await pasoCarga(.86 + i * .035);'''),
    # La rotación de la flecha, la escala y la opacidad del aro pertenecen
    # a cada paso. Sólo compartir el dibujo y los vértices, nunca el material.
    ('const pointer = sprite(canvasTex(128,128,g=>{',
     'const pointer = sprite(st.flechaTV ||= canvasTex(128,128,g=>{'),
    ('for (const s of [sp,pointer]) { s.material.map.dispose(); s.material.dispose(); }',
     'sp.material.map.dispose(); sp.material.dispose(); pointer.material.dispose();'),
    ('new TH.Mesh(new TH.RingGeometry(.86, 1.02, 40),',
     'new TH.Mesh(S.st.aroTV ||= new TH.RingGeometry(.86, 1.02, 40),'),
    ('g.remove(ring); g.remove(glow); ring.geometry.dispose(); ring.material.dispose(); glow.material.dispose();',
     'g.remove(ring); g.remove(glow); ring.material.dispose(); glow.material.dispose();'),
    ('const vivos = new Set([st.glow,st.destellos,st.moldeDado?.geo,',
     'const vivos = new Set([st.glow,st.destellos,st.flechaTV,st.aroTV,st.moldeDado?.geo,'),
    ('    if (this.destellos) recursos.add(this.destellos);', '''    if (this.flechaTV) { recursos.add(this.flechaTV); this.flechaTV = null; }
    if (this.aroTV) { recursos.add(this.aroTV); this.aroTV = null; }
    if (this.destellos) recursos.add(this.destellos);'''))
