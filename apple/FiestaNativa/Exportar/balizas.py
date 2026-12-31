from pathlib import Path
import sys
D=Path(sys.argv[1])
def v(f,a,b):
    p=D/('fiesta'+f+'.js');s=p.read_text()
    assert s.count(a)==1,(f,a,s.count(a))
    p.write_text(s.replace(a,b))
v('','    this.proyectarCruce?.();','    this.proyectarCruce?.();\n    this.balizasTV?.(t);')
v('','if (G._fzShot) { st.orbOn = false;',"""G.FZ_BALIZAS.montar(S);
  if (G._fzShot) { st.orbOn = false;""")
v('-mando','    MP.plano = !MP.plano;',"""    MP.plano = !MP.plano;
    if(S())S().st.planoTV=MP.plano;""")
v('-mando','    MP.mapa?.salir(); MP.mapa = null;',"""    if(S())S().st.planoTV=false;
    MP.mapa?.salir(); MP.mapa = null;""")
v('-mapa','      marca = marcaGrafica(capa,dibujo,radio);',"""      marca = marcaGrafica(capa,dibujo,radio);
      G.FZ_BALIZAS.plano(s,i,ov,puntos,radio,etiquetas,margen,cab,pie);""")
v('-mapa','if (metas.includes(k)) return meta;',"""if(carrera){
        const n=G.FZ_POSTAL.estacion(k,s);
        if(n>=0)return 'Daruma '+(n+1)+(G.FZ_POSTAL.falta(s,i,n)?' · Te falta':' · Conseguido');
      }
      if (metas.includes(k)) return meta;""")
v('-mapa','if (destino || (precio(s,k,i)', 'if ((destino&&!carrera) || (precio(s,k,i)')
v('-mapa',"const sign = destino ? meta", "const sign = destino&&!carrera ? meta")
v('-mapa',"const ayuda = valor == null ?", "const ayuda = carrera?'Estampa gratis · '+p.lan+'/6':valor == null ?")
v('-mapa',"const linea = sel === luz?.origen ?", """const linea = carrera&&sel===at?'Estás aquí · '+p.lan+'/6':sel === luz?.origen ?""")
v('-mapa',"if (meta === 'Galletas') {","""if(meta==='Daruma'){
      trazo('M4 31Q4 5 24 5T44 31Q44 44 24 44T4 31Z','#ce2933');
      trazo('M10 21Q10 11 24 11T38 21Q38 30 24 30T10 21Z','#fff3ce');
      for(const cx of [18,30])svg(sello,'circle',{cx,cy:20,r:3,fill:tinta});
    } else if (meta === 'Galletas') {""")
v('-mapa',"familia ? 'Palanca o cruceta' : 'Toca una casilla';","carrera ? 'Rojo · te falta   Verde · tuyo' : 'Palanca o cruceta';")
v('',"const referencia = compara && !lleva ?", """const referencia = carreraTV()?'<span class="fz-meta">Daruma · '+p.lan+'/6</span>':compara && !lleva ?""")
v('',"    const near = step || o.blocked ? null : nearest(o.land, cash);", """    const near = step || o.blocked ? null : nearest(o.land, cash);
    const puestoTV=carreraTV()&&step?G.FZ_POSTAL.estacion(path[step-1],S)+1:0;""")
v('',"      llegaPortal ? 'Portal de Sora en '+pasos(llegaPortal) :", """      puestoTV?'Daruma '+puestoTV+' en '+pasos(step):
      llegaPortal ? 'Portal de Sora en '+pasos(llegaPortal) :""")
