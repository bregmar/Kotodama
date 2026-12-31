"""Acotar los saltos grandes entre gestos sin desplazar el pie ni estirar el esqueleto."""
from pathlib import Path
import sys
p=Path(sys.argv[1])/'fiesta.js'
s=p.read_text()
def v(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a))
    s=s.replace(a,b)
v('  let gazing = false, orientacion;', '''  // Sólo las articulaciones con cambios bruscos. Guardar aparte la salida
  // de la mezcla y devolverla antes del siguiente paso (pistas constantes).
  const enlacesTV=[];
  m.traverse(b=>{
    if(!b.isBone || !/^(Left|Right)(Arm|ForeArm|Leg|UpLeg)$/.test(b.name))return;
    enlacesTV.push({q:b.quaternion,cruda:b.quaternion.clone(),vista:b.quaternion.clone(),
      limite:/Leg$/.test(b.name)?24:22});
  });
  let continuaTV=false;
  let gazing = false, orientacion;''')
v('    marcha?.undo(); porte?.undo();', '''    if(continuaTV)for(const r of enlacesTV)if(r.q.equals(r.vista))r.q.copy(r.cruda);
    marcha?.undo(); porte?.undo();''')
v('    apoyo?.(dt, active);', '''    // Si el gesto se interrumpe, cubrir el arco corto a velocidad limitada.
    // El caso normal sólo necesita un producto escalar. Ni escalado ni cambios de posición.
    const marcoTV=dt>0 && dt<.09 && !saltoPos && !ficha.post;
    for(const r of enlacesTV){
      r.cruda.copy(r.q);
      if(continuaTV && marcoTV && Math.abs(r.vista.dot(r.q))<.998){
        const d=r.vista.angleTo(r.q), paso=dt*r.limite;
        if(d>paso)r.q.slerp(r.vista,1-paso/d);
      }
      r.vista.copy(r.q);
    }
    continuaTV=marcoTV;
    apoyo?.(dt, active);''')
v('  g.userData.pose = (n, f) => { const a = acts[n];','  g.userData.pose = (n, f) => { continuaTV=false; const a = acts[n];')
p.write_text(s)
