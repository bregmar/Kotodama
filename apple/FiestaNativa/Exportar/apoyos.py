"""Ajustes de Kitsune y Fénix sólo en tvOS, antes de calcular la versión del horno."""
import sys
from pathlib import Path

def ajustar(nombre, *pares):
    ruta = Path(sys.argv[1]) / (nombre + '.js')
    texto = ruta.read_text()
    for original, cambio in pares:
        assert texto.count(original) == 1, (nombre, original[:64])
        texto = texto.replace(original, cambio)
    ruta.write_text(texto)

# Referencias de las mallas en reposo, medidas desde el plano de los dedos.
# La cola del Fénix concentra muchas plumas y desviaba la mediana
# del tronco, la rodilla izquierda y la punta de su ala hacia atrás.
ajustar('fiesta-rig',
    ('  const tgt = {}; const rot =', '''  const ave = k === 'fenix', zorro = k === 'kitsune';
  if (ave || zorro) {
    x0 = (ave ? -.25 : -.12) * legH;
    zc = (ave ? -.09 : .26) * legH;
  }
  const tgt = {}; const rot ='''),
    ('    const sl = (y0, y1)', '''    if (ave || zorro) {
      // Las patas están abiertas en ángulos distintos. El tobillo queda
      // sobre el talón, no en el extremo de los dedos extendidos.
      const [ux,lx,lz,ax,az,tx,tz] = ave ?
        (sg > 0 ? [.01,.06,-.14,.04,-.09,.26,.32] : [-.53,-.55,-.16,-.58,-.16,-.82,.18]) :
        (sg > 0 ? [.08,.15,.22,.16,.19,.18,.46] : [-.35,-.41,.08,-.47,.07,-.53,.28]);
      const punto=(x,y,z)=>new TH.Vector3(x*legH, yG+y*legH, z*legH);
      legs[sd] = {UpLeg:punto(ux,.92,zc/legH),Leg:punto(lx,.45,lz),
        Foot:punto(ax,.16,az),ToeBase:punto(tx,.06,tz)};
      for(const n in legs[sd]) if(by[sd+n]!=null) tgt[by[sd+n]]=legs[sd][n];
      continue;
    }
    const sl = (y0, y1)'''),
    ('const planoPatas = (k ===', "const planoPatas = ave ? -.34 * legH : (k ==="))

ajustar('fiesta-anim',
    ('  const huella = [], cadena = new Set();','''  const huella = [], cadena = new Set();
  const rasante = id === 'fenix' || id === 'kitsune';'''),
    ('        if (p.y > h * .1) continue;', '''        // Al caer de espaldas, las plumas o la punta de la cola pueden
        // tocar tierra antes que el pie. Sólo se retiene su borde inferior.
        if (p.y > h * .1 && !(rasante && p.y < h * .34 && p.z < -h * .09)) continue;'''),
    ('      // En una pezuña o una garra', '''      // Conservar el talón y las puntas de los dedos aunque compartan
      // celda con la planta. Se calcula una vez en el horno de tvOS.
      const bordes = rasante ? new Map() : null;
      const direcciones = rasante && Array.from({length:8},(_,d)=> {
        const a = d * Math.PI / 4;
        return {x: Math.cos(a), z: Math.sin(a)};
      });
      // En una pezuña o una garra'''),
    ('        const actual = celdas.get(n);','''        if (bordes && p.y < h * .065) {
          const pie = p.x < (id === 'fenix' ? -.065 : -.035) * h ? 0 : 32;
          for (let d=0; d<8; d++) {
            const eje = p.x * direcciones[d].x + p.z * direcciones[d].z;
            for (let j=0; j<4; j++) {
              const clave=pie+4*d+j, valor=p.y-eje*(j===0 ? .22 : j===1 ? .55 : j===2 ? 1 : 2);
              if (!bordes.has(clave) || valor<bordes.get(clave).valor) bordes.set(clave,{i,valor});
            }
          }
        }
        const actual = celdas.get(n);'''),
    ('      indices = Array.from(celdas.values(), c => c.i);', '''      if (bordes) {
        const usados = new Set(Array.from(celdas.values(), v=>v.i));
        for (const v of bordes.values()) if (!usados.has(v.i)) {
          usados.add(v.i);
          celdas.set('b'+v.i,v);
        }
      }
      indices = Array.from(celdas.values(), c => c.i);'''),
    ('    let peso = 0, carrera = 0, victoria = 0, salto = 0;',
     '    let peso = 0, carrera = 0, victoria = 0, salto = 0, gesto = 0;'),
    ('      }\n    }\n    // Sin desplazar el centro lógico',
     '''      } else if (rasante) gesto += a.getEffectiveWeight();
    }
    // Sin desplazar el centro lógico'''),
    ('peso + carrera + victoria < .001', 'peso + carrera + victoria + gesto < .001'),
    ('Math.min(1, peso + carrera + victoria)', 'Math.min(1, peso + carrera + victoria + gesto)'),
    ('    const correccion = Math.min(h * .22,', '''    const correccion = Math.min(h * (rasante ? .48 : .22),'''),
    ('    const meta = piso + peso * correccion', '    let meta = piso + peso * correccion'),
    ('    altura += (meta - altura)', '''    // La huella ya incluye la mezcla de poses. En los gestos corregir
    // sólo la penetración, conservando tanto el salto como la expulsión.
    if (rasante && gesto > 0) meta = Math.max(meta, piso + correccion);
    altura += (meta - altura)'''),
    ('Math.max(meta - h * .002, altura)', 'Math.max(rasante ? meta : meta - h * .002, altura)'))

ajustar('fiesta',
    ('  g.userData.pose = (n, f) =>', '''  const apoyarMuestra = k === 'fenix' || k === 'kitsune';
  g.userData.pose = (n, f) =>'''),
    ('relax(rest, ranges.get(a), plenos.has(a) ? 1 : 0); return 1;',
     'relax(rest, ranges.get(a), plenos.has(a) ? 1 : 0); if (apoyarMuestra) apoyo?.(1/60, active); return 1;'),
    ('mixer.update(0); relax(rest, ranges.get(acts.idle)); return g;',
     'mixer.update(0); relax(rest, ranges.get(acts.idle)); if (apoyarMuestra) apoyo?.(1/60, active); return g;'))
