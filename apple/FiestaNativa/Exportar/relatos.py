"""Ajustes de partida familiar, exclusivos de la exportación para tvOS."""
from pathlib import Path
import sys

juego = Path(sys.argv[1])

def editar(nombre, *cambios):
    p = juego / (nombre + '.js')
    s = p.read_text()
    for anterior, nuevo in cambios:
        if isinstance(anterior, tuple):
            a, b = anterior
            inicio = s.index(a)
            anterior = s[inicio:s.index(b, inicio+len(a))]
        assert s.count(anterior) == 1, (nombre, anterior[:80], s.count(anterior))
        s = s.replace(anterior, nuevo)
    p.write_text(s)

# Todos los cambios se aplican a los guiones empaquetados para Hermes.
def antes(n, texto):
    return n, texto+n

def despues(n, texto):
    return n, n+texto

editar('fiesta',
    antes('  const CN = G.FZ_JUICE && G.FZ_JUICE.coin, TH = T(), src = o.src',
          '  G.FZ_CRONICA_TV?.robo(S,from,to,pay);\n'),
    despues("st.rostrosMesa?.marcar(i,'sello');","G.FZ_CRONICA_TV?.sello(S,i);"),
    despues("  st.rostrosMesa?.marcar(i,celebra?'pleno':bajo?'corto':'avanza');",
            "\n  G.FZ_CRONICA_TV?.tirada(S,i,vals,bajo);"),
    despues('    G.FZ_POSTAL.ronda(S);','\n    G.FZ_CRONICA_TV?.ronda(S);'),
    despues('      G.FZ_HUELLAS?.cerrar(S,ord[k],addF);','\n      G.FZ_CRONICA_TV?.puestos(S);'),
    ('[B.tide && B.tide[S.tideLow ? 0 : 1]]','[G.FZ_VERBENA?.titulo(S),B.tide && B.tide[S.tideLow ? 0 : 1]].filter(Boolean)'),
    antes('  if(!carreraTV())try { await awards(); }','  await G.FZ_CRONICA_TV?.pelicula(S);if(S!==partida)return;\n'),
    despues('  G.FZ_RITMO?.elegirRitmo?.(M,false);','\n  if(G.FZ_CRONICA_TV){const mesa=S;await G.FZ_CRONICA_TV.duelo(S,M,pl,tp);if(mesa!==S)return "skip"}'),

    ('const cambio=addF(i, doble*(luz||sui ? 2 : 1));',
     '''const baseAzulTV=doble*(luz||sui ? 2 : 1);
      const cambio=addF(i,G.FZ_CRONICA_TV?.azul(S,i,baseAzulTV)??baseAzulTV);
      if(cambio>baseAzulTV)await banner('<b>'+(window.KFJ?.en?'Comeback! +2 extra':'¡Remontada! +2 extra')+'</b>',1250,'gold');'''),
    ("(human(i) ? G.FZ_CUENTOS?.pista?.(S,i)||'' : '');","(human(i) ? (G.FZ_CUENTOS?.pista?.(S,i)||'')+(G.FZ_CRONICA_TV?.pista(S,i)||'') : '');"),
    antes('  G.FZ_OIDO?.paisaje?.(S, music);','  G.FZ_VERBENA?.montar(S);\n'),
    antes('    if (this.s.userData.sun) sunFollow(this.s.userData.sun, this.camAt);','    this.verbenaTV?.(dt);\n'))
editar('familia',despues('async function mostrar(...args){','\n  G.FZ_CRONICA_TV?.marca(...args);'))
editar('fiesta-pixel',despues('  const {orden,rank,sc,ganancias,victorias,equipo}=resultado;', '\n  G.FZ_CRONICA_TV?.resultado(s,orden,victorias);'))
editar('musica',
    despues('    templo: [-.8,.9,.28], podio: [1.2,.82,.16]',',\n    desafio:[-.8,.66,.1], recuerdo:[-.4,.8,.19], ocaso:[.6,.91,.5], festival:[1.7,1,.21]'),
    antes("        if (junto) return 'templo';","        if(S.st.scoreTV)return S.st.scoreTV;\n        if(S.st.temaTV)return S.st.temaTV;\n"))
editar('fiesta',despues("      fzSave('t', k);","\n      G.FZ_VERBENA?.turno(S,k);"))
editar('fiesta-fx',
    despues('  dome.rotation.y = -Math.PI / 2; s.add(dome); s.background = null;', '\n  s.userData.domoTV=dome;'),
    despues('  const espejo = brisa && cielosDeAgua.get(G._fz?.()?.st?.s);',
            '\n  const mundoTV=G._fz?.()?.st?.s?.userData;if(mundoTV)(mundoTV.aguaTV ||= []).push(U);'))
editar('fiesta-shibuya',
    ('(g, W, H, t) => drawCat(g, W, H, t), 512, 360, 15','(g, W, H, t) => G.FZ_VERBENA?.pantalla(S,g,W,H,t,false)||drawCat(g, W, H, t), 512, 360, 15'),
    ('(g, W, H, t) => drawAds(g, W, H, t, 1), 320, 176, 10','(g, W, H, t) => G.FZ_VERBENA?.pantalla(S,g,W,H,t,true)||drawAds(g, W, H, t, 1), 320, 176, 10'))
editar('fiesta-nara',despues('    if (!D.ctl) { // vida normal','\n      G.FZ_VERBENA?.ciervo(S,D);'))
editar('fiesta-look',
    ('const difusion = 1 + .46 * suelta;', 'const difusion = 1 + .59 * suelta;'),
    ('.71 * (1 - suelta), 0, 1, rumbo);','.78 * (1 - suelta) ** 1.22, 0, 1, rumbo);'),
    ('roughnessFactor = mix(roughness,.41,max(fzOro,fzLaca*.74));',
     'roughnessFactor = mix(roughness,.35,fzOro); roughnessFactor = mix(roughnessFactor,.51,fzLaca*(1.-fzOro));'))

editar('fiesta',
    despues('    const gestoDado=ficha.compasDado;', '''
    const gestoTV=G.FZ_CRONICA_TV?.accion(g,dt,!ficha.post&&!ficha.frenteFiesta);
    ficha.pendienteTV=(ficha.pendienteTV||0)*Math.exp(-dt*6);
    ficha.miraTV=(ficha.miraTV||0)+((ficha.dadoTV||0)-(ficha.miraTV||0))*(1-Math.exp(-dt*9));'''),
    ('    const vertical = A.gz * GZ +','    const vertical = (gestoTV?.alto||0)+A.gz * GZ +'),
    ('    const giro = (A.miraDado?.giro || 0) +','    const giro = (gestoTV?.giro||0)+ficha.miraTV+(A.miraDado?.giro || 0) +'),
    ('    const lado = (A.miraDado?.lado || 0) +','    const lado = (gestoTV?.inclina||0)+(A.miraDado?.lado || 0) +'),
    ('      viaje?.cara || mirada?.cara, saludo ? mirada : viaje || mirada, g.userData.consuelo);',
     '      gestoTV?.caraActiva||viaje?.cara || mirada?.cara, saludo ? mirada : viaje || mirada, g.userData.consuelo,gestoTV?.cierre);'),
    despues('      if(nd>1)die.scale.setScalar(1-.23*espera);',
            '\n      if(activo&&!reducido)o0.userData.dadoTV=Math.max(-.16,Math.min(.16,(px-o0.position.x)*.13));'),
    ('if(neon)delete neon.dado;delete u.compasDado;', 'if(neon)delete neon.dado;delete u.compasDado;delete u.dadoTV;'),
    despues('    else S.bridge?.place(a, to, k, o.position, o.userData.ride ? LIFT : 0);',
            '''
    const yTV=o.position.y;
    if(k>0&&o.userData.sueloTV!=null&&!o.userData.ride&&!o.userData.flyer){
      const dy=yTV-o.userData.sueloTV;
      if(Math.abs(dy)<.22)o.userData.pendienteTV=Math.max(-.075,Math.min(.11,(o.userData.pendienteTV||0)*.82+dy*.77));
    }
    o.userData.sueloTV=yTV;'''),
    antes('  if (last) {\n    S._wPrev = null;', '  delete o.userData.sueloTV;\n'))
editar('caras',
    ('tick: (dt, auto, mirada, consuelo) =>','tick: (dt, auto, mirada, consuelo,cierreTV) =>'),
    despues('if(recibo?.propio && recibo.pierde && !CL)bl=Math.max(bl,recibo.parpado||0);','\n          if(cierreTV&&!CL)bl=Math.max(bl,cierreTV);'))
editar('fiesta-anim',
    ("'brote', 'hoja', 'penacho', 'moño', 'plumas']", "'brote', 'hoja', 'penacho', 'moño', 'plumas','bigotes','bigoteL','bigoteR']"),
    antes('    const inclina=vaiven*DEG*peso*(apoyo+.17*Math.sin(fase-.42));',
          '    const poseTV=ficha?.escenaTV, pecheraTV=(poseTV?.pecho||0)+(ficha?.pendienteTV||0);\n'),
    ('if (pecho && (Math.abs(gesto?.pecho)>.0001 || peso>.0001))','if (pecho && (Math.abs(gesto?.pecho)>.0001 || peso>.0001 || Math.abs(pecheraTV)>.0001))'),
    ('(gesto?.pecho||0)+peso*DEG*','pecheraTV+(gesto?.pecho||0)+peso*DEG*'),
    ('const oreja=.49*compas+', 'const oreja=lado*(poseTV?.oreja||0)+.49*compas+'),
    ("d.nombre==='mangas' ? .68*punta+","d.nombre==='mangas' ? pecheraTV+.68*punta+"),
    ("d.nombre==='cola' || d.nombre==='plumas' ? .85*punta+", "d.nombre==='cola' || d.nombre==='plumas' ? (poseTV?.cola||0)+.85*punta+"),
    ("const librePalma=!firme && ocupado!==lado;", "const librePalma=!firme && ocupado!==lado && ocupado!==2;"))
editar('fiesta-gente',
    antes('    m.userData.post = dt => {\n      gesture += dt;', '    const aplaudirTV=!girl&&G.FZ_CRONICA_TV?.aplaudir(m,TH);\n'),
    despues('      const visita = ver?.(dt,m.position.x,k >= 1 && gesture > 2.25);',
            '\n      if(aplaudirTV&&g.userData.ovacion?.m==="especial")aplaudirTV(g.userData.ovacion.dt);'))
editar('fiesta-cuentos',
    ('return {raiz,animar(t,festejo,marcha,quieto){','return {raiz,cabeza,ojos,rabo,alas,orejas,animar(t,festejo,marcha,quieto){'),
    ('const k=e.tipo,lazo=e.fase===2&&(e.lazo||','const nivelTV=G.FZ_CRONICA_TV?.nivel(s,i)||0;\n  const k=e.tipo,lazo=e.fase===2&&(nivelTV>0||e.lazo||'),
    ('g.visible=cache.actual===i&&st.s===s.board',
     '''const vecinoTV=cache.actual!==i&&modelo&&s.pl[cache.actual]?.pos===s.pl[i].pos&&
        !s.pl[cache.actual]?.out&&!st.lk?.bajoPresion?.()&&cache.get(cache.actual)?.fase===2&&
        !s.pl.some((q,h)=>h<i&&h!==cache.actual&&q.pos===s.pl[i].pos&&!q.out&&cache.get(h)?.fase===2);
    g.visible=(cache.actual===i||!!vecinoTV)&&st.s===s.board'''),
    antes('    const margen=radio+.94, espacio=lado<0?izq:der;', '    if(vecinoTV)lado=1;\n'),
    antes('    const viaje=dist.subVectors(p.position,anterior),saltoLargo=viaje.lengthSq()>4;',
          '''    if(!lento&&modelo){
      const actor=p.userData.escenaTV;
      if(actor){
        const pulso=Math.sin(Math.PI*actor.edad/actor.d);
        v.addScaledVector(arriba,(actor.vence?.33:actor.pena?-.18:.08)*pulso);
        if(actor.pena)v.addScaledVector(derecha,-lado*.16*pulso);
      }
    }
'''),
    despues('    modelo?.animar(reloj,gozo,sentido,lento);',
            '\n    if(!lento&&modelo)G.FZ_CRONICA_TV?.mascota(modelo,p,reloj,volando,lado,vecinoTV,G.FZ_CRONICA_TV.nivel(s,i));'))
editar('fiesta-previa',
    ('    const tema=ficha(M), estacion=G.FZ_ESTACION?.actual(M);',
     '''    const edicionTV=G.FZ_PISTAS?.perfil(M),tema=ficha(M)||(edicionTV&&localStorage.kFzCarteles!=='0'?{emblema:'',luz:'#ffdb8c',tinta:'#331f57'}:null), estacion=G.FZ_ESTACION?.actual(M);'''),
    (": tema.meta)+'</span>'",": esc(G.FZ_PISTAS?.rotulo(edicionTV)||tema.meta))+'</span>'"))
editar('fiesta-vista',
    despues('G.FZ_GUARD = (st, pl) => {','\n  const encuadreTV=G.FZ_PISTAS?.margen[G.FZ_PISTAS.perfil(G.FZ_CURM)?.plano]||[.93,.82,.86];'),
    ('(.93 * tx);','(encuadreTV[0] * tx);'),
    ('v.y / .82 : -v.y / .86','v.y / encuadreTV[1] : -v.y / encuadreTV[2]'))
editar('fiesta-ritmo',
    ('    const paso=base*.84;','    const paso=base*(G.FZ_PISTAS?.perfil(M)?.ritmo||84)/100;'))
editar('fiesta-arcade-sala',
    despues('  const ficha=R.lista.find(j=>j.id===id);',"\n  const guiaTV=G.FZ_PISTAS?.rotulo(G.FZ_PISTAS.perfiles['a:'+id]);"),
    ("modo==='juego'||modo==='cuenta'?ficha.d:ficha.modo==='equipos'?",
     "modo==='cuenta'&&guiaTV?guiaTV:modo==='juego'||modo==='cuenta'?ficha.d:ficha.modo==='equipos'?"))
editar('fiesta-arcade',
    despues('function simular(id,jugadores,semilla=777,sonar=()=>{}) {',"""
  const pausaTV=(G.FZ_PISTAS?.perfiles['a:'+id]?.ritmo||0)*.001;"""),
    ('q.proximo=A.t+rango(.135,.23)*(1.25-.24*q.nivel);',
     'q.proximo=A.t+rango(.135,.23)*(1.25-.24*q.nivel)+(q.nivel===0&&!demostracion?pausaTV:0);'))

# El puño decide dónde nace la onda. No duplicar la explosión del dado.
editar('fiesta',
    antes('    if (DZ) DZ.impact(die, o, d, nd, dice);',
          '''    if(puno&&!st.neo&&!st.ahorro&&!st.rescate&&!st.lk?.bajoPresion?.()){
      const puntoTV=G.FZ_CRONICA_TV?.puno(o,TH,die);
      if(puntoTV)J?.stars?.(puntoTV.clone(),4,['#fffaca',COLS[i]]);
    }
'''),
    despues('    this.dead = true;\n    upTrack = null;', '\n    this.corteTV?.();this.verbenaTV=null;this.fotosTV=null;'))
editar('fiesta-final',
    ("const gesto=epilogo?.gesto||regional[3];","const finalTV=G.FZ_CRONICA_TV?.podio(S,wi),gesto=finalTV?.gesto||epilogo?.gesto||regional[3];"),
    ("false,coro?'alianza':solemne?'alivio':'risa');","false,coro?'alianza':finalTV?.voz||(solemne?'alivio':'risa'));"))
editar('fiesta-pixel',
    antes('  const {st}=s,orb=st.orbOn;',"""  if(G.FZ_CRONICA_TV&&!s.st.neo){
    const grupos=m.modo==='equipos'?[[0,1],[2,3]]:null;
    await G.FZ_CRONICA_TV.duelo(s,m,indices.map(i=>s.pl[i]),{teams:grupos});
    if(!vivo(s))return;
  }
"""),
    despues('  if(st.neo)st.neo.festejo=victorias;', '\n  G.FZ_CRONICA_TV?.festejo(s);'))
editar('fiesta-previa',
    despues('    const guion=plano(M);',"""
    const tipoTV=G.FZ_PISTAS?.perfil(M)?.plano;
    const enfoqueTV=tipoTV==='pista'?.14:tipoTV==='ruedo'?.12:tipoTV==='alto'?.11:.16;"""),
    ('let z=.16*Math.sin(u*Math.PI*.84);','let z=enfoqueTV*Math.sin(u*Math.PI*.84);'),
    ('const r=.46+.24*golpe;',"""const r=(tipoTV==='pista'?.51:tipoTV==='alto'?.43:.46)+.24*golpe;"""),
    antes('      destino.drawImage(tira,f.x+w*x*z,f.y+h*y*z,w*(1-z),h*(1-z),0,0,w,h);',
          '''      // Mantener el recorte dentro de esta celda aun si el héroe sale por el borde.
      x=Math.max(0,Math.min(1,x));y=Math.max(0,Math.min(1,y));
'''))
editar('fiesta-arcade-sala',
    despues("  const [titulo,zoom,estilo]=planos[A.id]||[A.ficha.n,1.5,'luna'];",
            "\n  const focoTV=G.FZ_PISTAS?.perfiles['a:'+A.id]?.plano;"),
    ('const z=1+((i==null?1.15:zoom)-1)*k;',
     """const limiteTV=focoTV==='ruedo'?1.38:focoTV==='pista'?1.48:focoTV==='alto'?1.58:zoom;
    const z=1+((i==null?1.15:Math.min(limiteTV,zoom))-1)*k;"""))
editar('fiesta-arcade-juegos',
    # Rebotar cerca de la punta permanece legible, con pendiente continua y sin
    # aceleración excesiva en cuatro orillas (su campo útil es más estrecho).
    ('b[u]=L(impulso,-.84,.84);',
     '''const borde=Math.abs(impulso);
      b[u]=borde<=.55?impulso:Math.sign(impulso)*(.55+.29*Math.tanh((borde-.55)/.29));'''),
    ('b.v=Math.min(283,b.v*1.086);','b.v=Math.min(todos?261:283,b.v*(todos?1.068:1.086));'),
    # Ningún robo tardío en fútbol. Reservar la orden 180 ms, nunca hasta
    # el siguiente encuentro con la pelota por seguir sujetando el botón.
    ('q.patada=0;q.entrada=0;q.armado=false;q.cd=0;q.carga=0;', 'q.patada=0;q.entrada=0;q.armado=false;q.limiteTV=0;q.cd=0;q.carga=0;'),
    ('if(!q.pulsado)q.armado=false;\n    if(q.pulso&&!q.cpu)q.armado=true;',
     'if(!q.pulsado||A.t>q.limiteTV)q.armado=false;\n    if(q.pulso&&!q.cpu){q.armado=true;q.limiteTV=A.t+.18;}'))
editar('fiesta-oido',
    ('zojoji:[1860,2600,.89]', 'zojoji:[1860,2600,.89], kabuki:[390,2400,.26]'),
    ("golpe=id==='yasaka', tren=id==='shibuya';","golpe=id==='yasaka'||id==='kabuki', tren=id==='shibuya';"))
editar('voces',
    # Reusar la entonación de las voces naturales sin cambiar la duración de las vocales.
    antes("    const indice=e==='turno' ? (detras ? 1 : delante ? 0 : -1) :", """
    const encuentroTV=s.album?.relato?.racha?.[i]||0;
    if(e==='turno'&&s.st?.temaTV&&detras)return reparto[k][1];
    if(e==='pierde'&&encuentroTV<=-2)return reparto[k][5];
    if(e==='gana'&&s.album?.relato?.cambio?.i===i&&s.album.relato.cambio.r===s.round)return reparto[k][3];
    if(e==='gana'&&encuentroTV>=2)return reparto[k][2];
"""))

editar('fiesta-fx',('    viento[3]=k;', '    viento[3]=st.temaTV?Math.min(1,k*(1.16+.16*Math.sin(u*12))):k;'))
editar('fiesta-cuentos',
    ('function figuraNido(H,k,lazo){','function figuraNido(H,k,lazo,nivel){'),
    ('cache.get(i).lazo===lazo)return;', 'cache.get(i).lazo===lazo&&cache.get(i).nivelTV===nivelTV)return;'),
    ('?figuraNido(H,k,lazo):null','?figuraNido(H,k,lazo,nivelTV):null'),
    ('tipo:k,lazo,fin,g,salto()', 'tipo:k,lazo,nivelTV,fin,g,salto()'),
    antes('  const rabo=cola.unir(),ojos=iris.unir();','''  if(nivel>=2){
    // Dos hojas de oro esmaltado, integradas en la malla de la frente.
    for(const d of ladosNido){
      cara.arco(oro,[[0,.32,.517,.008],[d*.14,.389,.464,.048],[d*.235,.463,.402,.027],[d*.284,.532,.319,.003]],.5);
      cara.arco(0x208684,[[0,.32,.532,.006],[d*.14,.391,.496,.024],[d*.239,.462,.415,.001]],.5);
    }
  }
'''))

# Las incorporaciones exclusivas de tvOS no figuran en el guion de la web.
# Se conserva el atlas de 16 celdas. Sólo muestrear la aproximación y el
# remate, jamás los mandos ni los paneles de voto secreto.
editar('fiesta-previa',
    antes('  function plano(M){',"""  const tomasTV={
    kumadoriTV:['A','La última pincelada','The finishing stroke'],
    gunbaiTV:['A','El veredicto del abanico','The fan decides'],
    abanicosTV:['P','En el borde del escenario','At the edge of the stage'],
    cometaGol:['A','El remate decisivo','The decisive shot'],
    muroFuji:['A','Contra el muro del Fuji','Against the Fuji wall'],
    farolFalso:['A','Se enciende la pista','The clue lights up'],
    diamante:['A','El último lanzamiento','The last pitch']
  };
"""),
    despues('  function plano(M){',"""
    const idTV=G.FZ_PISTAS?.perfil(M)?.id,planoTV=tomasTV[idTV];
    if(planoTV)return {id:idTV,tv:true,camara:planoTV[0],titulo:planoTV[window.KFJ?.en?2:1]};
"""),
    despues('      if(st.dead || st.ahorro || st.rescate)return soltar();',"""
      if(guion?.tv && !final && t>hasta && !jugada)return;"""),
    ('        if(st._fzGo&&!final){arrancado=true;despues=t+310;}',
     '        if(st._fzGo&&!final&&!guion.tv){arrancado=true;despues=t+310;}'),
    ('        if(!guion||fin||reproduciendo||final)return;\n        final=true;',
     '        if(!guion||fin||reproduciendo||final||guion.tv&&!n)return;\n        final=true;if(guion.tv)hasta=-Infinity;'))
editar('cometa',
    antes("        if(j.fase==='carrera')C.sfx.whoosh();","""        if(j.fase==='carrera'&&(mural?j.tiro===4||j.fuera.size===2:j.goles===2||j.paradas===3))
          st.toma?.preparar(1710);
"""),
    despues("        if(j.fase==='parada'){","""
          if(mural?j.fuera.size===3||j.tiro===4:j.goles===3||j.paradas===4)st.toma?.cerrar(290);"""))
editar('diamante',
    despues("        if(a.fase==='volar')C.sfx.hit();","""
        if(a.fase==='volar'&&(a.atrapadas===3||a.carreras===3))st.toma?.preparar(2540);"""),
    despues("        if(a.fase==='punto'){","""
          if(a.atrapadas===4||a.carreras===4)st.toma?.cerrar(285);"""),
    antes("      const antes=a.fase,fin=a.tick(dt);ubicar();","""      if(a.fase==='lanzar'&&(a.atrapadas===3||a.carreras===3)&&a.t<a.llega-.6&&a.t+dt>=a.llega-.6)
        st.toma?.preparar(1300);
"""))
editar('farol',
    antes("        if(j.fase==='revelar'){","""        if(j.fase==='votar'&&(j.trucos===2||j.aciertos===2))st.toma?.preparar(1550);
"""),
    despues("        if(j.fase==='revelar'){","""
          if(j.trucos===3||j.aciertos===3)st.toma?.cerrar(540);"""),
    antes("      const antes=j.fase,fin=j.tick(dt);","""      if(j.fase==='votar'&&(j.trucos===2||j.aciertos===2)&&j.t<j.limite-1.2&&j.t+dt>=j.limite-1.2)
        st.toma?.preparar(1350);
"""))
editar('kabuki-juegos',
    antes('      // Integrar en pasos cortos también si se pierde un cuadro.',"""      const pausaTV=a.pausa;
      if(st.toma?.activa&&!pausaTV){
        if(tipo===2){
          if(a.t>=28.7||a.actores.some(p=>p.aire&&!p.fuera&&Math.hypot(p.x,p.z)>a.r-1.6))st.toma.preparar(860);
        }else if(tipo===0?a.paso===3:a.paso===8||a.actores.filter(p=>!p.fuera).length<=2){
          if(a.t<.15||a.plazo-a.t<1.25)st.toma.preparar(1340);
        }
      }
"""),
    antes('      situar(dt);return a.fin;',"""      if(tipo===2?a.fin:!pausaTV&&a.pausa&&(a.paso===(tipo===0?3:8)||a.actores.filter(p=>!p.fuera).length<=1))
        st.toma?.cerrar(tipo===2?0:310);
"""))
editar('fiesta',

    antes('    await sleep(skip || quiet ? 300 : 380);','    G.FZ_CRONICA_TV?.festejo(game);\n'),
    ('  S.st.orbOn = true; S.miInfo = null; await wipe(() => { if (S?.st === S0.st) S.st.setScene(S.board); }, \'🎲\'); return res;',
     """  S.st.orbOn = true; S.miInfo = null;
  await wipe(() => { if (S?.st === S0.st) S.st.setScene(S.board); }, '🎲');
  if(S?.st===S0.st)G.FZ_CRONICA_TV?.festejo(S);
  return res;"""),
    despues("¡Remontada! +2 extra')+'</b>',1250,'gold');",'\n      if(S?.pl[i]!==p)return;'))
editar('fiesta-pixel',despues('    const lista=orden.map(i=>indices.indexOf(i));','\n    G.FZ_CRONICA_TV?.festejo(s);'))
editar('fiesta-oido',despues("zojoji: ['nieve', 988, .75]",", kabuki:['madera',587,1.25]"))

editar('fiesta-oido',despues("zojoji:    { aire: 545, bronce: 131 }",", kabuki: { aire: 315, bronce: 196 }"))

# Los dos modelos con reloj propio no pasan por el mezclador de los bípedos.
editar('fiesta-hakuryu',
    despues("      const compas=g.userData.compasDado;","""
      const reaccionTV=G.FZ_CRONICA_TV?.accion(g,dt,!local&&!g.userData.hold);
      if(vuelo&&!local){
        tgt.x+=h*((reaccionTV?.giro||0)*.43+(g.userData.dadoTV||0)*.58);
        tgt.y+=h*(reaccionTV?.alto||0)*.74;
      }"""))
editar('kabukimaru',
    despues("    fase+=dt*(7+vel*4);aplicar(tiempo,fase,vel,gana,pierde);","""
    const eco=G.FZ_CRONICA_TV?.accion(g,dt,true);
    cabeza.rotation.y+=(eco?.giro||0)+(d.dadoTV||0);
    cabeza.rotation.x-=eco?.alto||0;
    cabeza.rotation.z+=eco?.inclina||0;
    mel.rotation.z+=(eco?.cola||0)*.28;
    tronco.rotation.x+=eco?.pecho||0;"""))
# Los rivales se miran antes del saludo. El punto de contacto pertenece a los
# dos modelos, también en la fase de amortiguación. No escalar los dedos.
editar('fiesta-resultados',
    despues('  const asiento=grupo.map(f=>partida?.pl?.findIndex(p=>p.obj===f.modelo));',"""
  const parejaTV=partida?.album?.relato?.pares;
  const rivalesTV=parejaTV&&grupo.length===2&&asiento.every(i=>i>=0)&&
    parejaTV[Math.min(...asiento)*4+Math.max(...asiento)];
  const treguaTV=rivalesTV?.n>=2&&partida.round-rivalesTV.r<=3;
  const saludoTV=t=>treguaTV?cuenta(.13,.32,t)-cuenta(.33,.56,t):0;"""),
    ('      const cerca=trio?.004:.002;',"""      const cerca=trio?.003:.001;
      if(treguaTV)posicion.y+=.034*saludoTV(t);
"""),
    ('      const rebote=cuenta(.574,.641,t)-cuenta(.641,.782,t);',"""      const rebote=cuenta(.574,.641,t)-cuenta(.641,.782,t);
      if(!trio)posicion.y-=(pacto?.012:.021)*rebote;"""),
    ('(posicion.y-palma.y-(trio||pacto?0:.021*rebote))*paso','(posicion.y-palma.y)*paso'),
    ('*cabeza-.28*unido);',
     '*cabeza-.28*unido+.091*saludoTV(t));'),
    ('const absorbe=cuenta(.56,.635,t)-cuenta(.635,.77,t);',
     """const masaTV=u.pj==='zumian'||u.pj==='inoshishi'?1.14:u.pj==='neko'||u.pj==='grulla'?.81:1;
          const absorbe=masaTV*(cuenta(.56,.635,t)-cuenta(.635,.77,t));"""))
