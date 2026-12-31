"""Ventajas de viaje. Instrumentar solo la copia de los tableros para tvOS."""
from pathlib import Path
import sys
D=Path(sys.argv[1])
def editar(archivo,*cambios):
    p=D/archivo
    s=p.read_text()
    for original,nuevo,*veces in cambios:
        assert s.count(original)==(veces or [1])[0],(archivo,original,s.count(original))
        s=s.replace(original,nuevo)
    p.write_text(s)

editar('fiesta-scene2.js',
 ('if (p) tramos.push(p);','if (p) { tramos.push(p);G.FZ_HUELLAS?.puente(S,a,b); }'),
 ('let upper = 0; pose(upper);','let upper = 0; pose(upper);\n  S.puenteDeTurno=()=>roads[upper];'))
editar('fiesta.js',
 ('const addF = (i, n, compra) => {','const addF = (i, n, compra, huella) => {'),
 ("float(i,(d>0?'+':'')+d+", "float(i,(huella ? huella+' ' : '')+(d>0?'+':'')+d+"),
 ('const {num}=resultado;', '''const {num}=resultado;
  if(S?.pl[i]===p)G.FZ_HUELLAS?.dado(S,i,resultado.tirada??resultado.n);'''),
 ('    stepFx(i, p.pos, n - k, k === 1);', '''    G.FZ_HUELLAS?.paso(S,i,p.hist.at(-1),p.pos,k===1);
    stepFx(i, p.pos, n - k, k === 1);'''),
 ('  const ok = opts.filter(o => !o.blocked);','''  const ok = opts.filter(o => !o.blocked);
  if(ok.length>1)G.FZ_HUELLAS?.evento(S,i,'cruce');'''),
 ('const payToll = async (i, at, cost) => {','''const payToll = async (i, at, cost) => {
  const ficha=S.pl[i],antes=ficha.f;
  try{'''),
 ('; };\nconst puenteCerrado = k =>', ''';
  }finally{
    if(S?.pl[i]===ficha&&ficha.f<antes)G.FZ_HUELLAS?.evento(S,i,'peaje');
  }
};
const puenteCerrado = k =>'''),
 ('const teleport = (i,to) => llegadaColor(cruzarPortal,i,to);','''const teleport = async (i,to) => {
  const partida=S,origen=S.pl[i].pos;
  const r=await llegadaColor(cruzarPortal,i,to);
  if(S===partida&&origen!==to&&S.pl[i].pos===to)G.FZ_HUELLAS?.evento(S,i,'portal');
  return r;
};'''),
 ("if(k==='cambio'&&S===partida&&p.pos!==salida&&!p.out&&S.mec?.color?.activo)", """if(k==='cambio'&&S===partida&&p.pos!==salida&&!p.out)G.FZ_HUELLAS?.evento(S,i,'portal');
    if(k==='cambio'&&S===partida&&p.pos!==salida&&!p.out&&S.mec?.color?.activo)"""),
 ('const ord = await playSub(M, [p, q]); if (!S) return;', '''const ord = await playSub(M, [p, q]); if (!S) return;
  if(S.pl[i]===p)G.FZ_HUELLAS?.evento(S,i,'duelo');''',2),
 ("""const t = multitud ? 'jct' : S.forceTile || S.nodes[p.pos].k;""","""const t = multitud ? 'jct' : S.forceTile || S.nodes[p.pos].k;
  G.FZ_HUELLAS?.evento(S,i,t);"""),
 ('''      await turnOf(ord[k]);
      if (S!==actual) return;''','''      G.FZ_HUELLAS?.abrir(S,ord[k]);
      await turnOf(ord[k]);
      if (S!==actual) return;
      G.FZ_HUELLAS?.cerrar(S,ord[k],addF);'''))
