"""Interpretación del reparto, duelos y fotogramas de reacción de Apple TV."""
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

# La lista de actualizaciones admite altas y bajas durante el propio cuadro.
# Conservar esa instantánea sin asignar otro vector en cada refresco.
editar('fiesta',
    ('    for (const f of this.upd.slice()) { try { f(t, dt); }',
     '''    const loteTV=this.loteTV||(this.loteTV=[]);
    for(let n=0;n<this.upd.length;n++)loteTV[n]=this.upd[n];
    for(let n=0;n<loteTV.length;n++){ const f=loteTV[n];loteTV[n]=null;
      try { f(t, dt); }'''),
    despues('if (j >= 0) this.upd.splice(j, 1); } } }','\n    loteTV.length=0;'),
    despues('const velocidadPrevia = spd;', ' let caidaTV=0;'),
    despues('const d = Math.hypot(W.x - last.x, W.z - last.z) / sc;',
            '\n      caidaTV=(W.y-last.y)/(dt*sc*h);'),
    antes('    const gestoTV=G.FZ_CRONICA_TV?.accion(g,dt,!ficha.post&&!ficha.frenteFiesta);',
          '''    const curvaTV=dt?Math.atan2(Math.sin(dy),Math.cos(dy))/dt:0;
    const vidaTV=G.FZ_LATIDOS?.cuadro(g,dt,cur===acts.idle&&!viaje&&!mirada?.cara&&!ficha.gaze,
      cur===acts.walk||cur===acts.run,spd/h,curvaTV,caidaTV,
      saltoPos||gestoDado||mirada?.recibe||ficha.gaze||ficha.hold);
'''),
    ('dt ? Math.atan2(Math.sin(dy),Math.cos(dy))/dt : 0, gestoDado || mirada?.recibe);','curvaTV, gestoDado || mirada?.recibe);'),
    ('const vertical = (gestoTV?', 'const vertical = (vidaTV?.alto||0)+(gestoTV?'),
    ('const lado = (gestoTV?', 'const lado = (vidaTV?.ladea||0)+(gestoTV?'),
    ('const giro = (gestoTV?', 'const giro = (vidaTV?.giro||0)+(gestoTV?'),
    ('g.userData.consuelo,gestoTV?.cierre);', 'g.userData.consuelo,Math.max(vidaTV?.cerrar||0,gestoTV?.cierre||0),vidaTV);'),
    despues('const [b1, b2] = apuestasTV, stake = Math.min(b1, b2, p.f, q.f);',
            '''
  if(!stake)await banner('<b>'+(window.KFJ?.en?'Friendly duel':'Duelo amistoso')+'</b><small>'+
    (window.KFJ?.en?'Both players need 5 coins to bet. No coins at stake.':'Cada jugador necesita 5 fichas para apostar. Nadie pierde fichas.')+'</small>',2000,'fzb-duel');
  else'''))
editar('caras',
    ('(dt, auto, mirada, consuelo,cierreTV) =>','(dt, auto, mirada, consuelo,cierreTV,vidaTV) =>'),
    ('cl((mirada?.giro || 0) * (miraDeCerca?', 'cl((vidaTV?.ojos||0)+(mirada?.giro || 0) * (miraDeCerca?'),
    ('cl((mirada?.alto || 0) * (miraDeCerca?', 'cl((vidaTV?.pupila||0)+(mirada?.alto || 0) * (miraDeCerca?'),
    ('oro.z += (reflejo-oro.z)', 'oro.z += (Math.max(reflejo,.54*(vidaTV?.brillo||0))-oro.z)'))
editar('fiesta-anim',
    ('const poseTV=ficha?.escenaTV, pecheraTV=', 'const poseTV=ficha?.escenaTV, vidaTV=ficha?.latidoTV, pecheraTV=(vidaTV?.pecho||0)+'),
    ('const poseTV=ficha?.escenaTV;\n    const pecheraTV=', 'const poseTV=ficha?.escenaTV, vidaTV=ficha?.latidoTV;\n    const pecheraTV=(vidaTV?.pecho||0)+'),
    ('lado*(poseTV?.oreja||0)','lado*((poseTV?.oreja||0)+(vidaTV?.oreja||0))'),
    ('(poseTV?.cola||0)+.85*punta','(poseTV?.cola||0)+(vidaTV?.cola||0)+.85*punta'),
    antes('      pieza.giro += (meta - pieza.giro)', '''      if(vidaTV && pausa && !firme && !recibe && !listo && !baja && !habla &&
         ocupado!==lado && ocupado!==2 && !ficha.viajeActivo && !ficha.post)
        meta+=pausa*(vidaTV.p[3]===lado?1:.34)*(flexion?vidaTV.codo:vidaTV.palma);
'''))
editar('fiesta-hakuryu',
    antes('      const reaccionTV=G.FZ_CRONICA_TV?.accion(g,dt,!local&&!g.userData.hold);',
          '      const vidaTV=G.FZ_LATIDOS?.cuadro(g,dt,!local&&!act&&mv<.12&&!viaje,false,0,0,0,local||compas||g.userData.hold);\n'),
    despues('const turn = Math.atan2(aim.x, aim.z)', ' + .86*(vidaTV?.giro||0)'),
    ('tilt * (1 - dado) + .25 * dado', '(tilt+.8*(vidaTV?.alto||0)) * (1 - dado) + .25 * dado'))
editar('fiesta-minis',
    ("samurai kodama'.split", "samurai kodama kabukimaru'.split"),
    despues('kodama:[-7,12,1.14]',',kabukimaru:[5,11,.99]'),
    despues("kodama:['¡Eco!','¡Eep!']",",kabukimaru:['¡Bravo!','¡Ay!']"),
    ("typeof Image==='undefined'||typeof Image.prototype.decode!=='function')return;", "typeof Image==='undefined')return;"),
    antes("    img.src='img/fiesta/dialogo467/'+pj+'.webp';", "    if(typeof img.decode!=='function')return;\n"),
    antes('  const elenco=s.pl.map((p,i)=>{','  G.FZ_LATIDOS?.cargar(s.pl);\n'),
    antes('  const fichas=pl.map(hacer);','  G.FZ_LATIDOS?.cargar(pl);\n'),
    ("id.textContent='J'+(plaza+1);","id.textContent=(window.KFJ?.en?'P':'J')+(plaza+1);"),
    ('    lema.textContent=frase;', '    lema.textContent=G.FZ_LATIDOS?.frase(f,n)||frase;'),
    despues('    dialogar(0);',"\n    G.FZ_LATIDOS?.vecino(s,i,j,reto?'reto':'alegria');"),
    despues('if(f.tipo===tipo&&f.resto>duracion-.65)return;',"""
    if(!quieto&&!turno&&!listo&&tipo!=='avanza')G.FZ_LATIDOS?.decir(s.pl[i].obj,principal);"""),
    ('!Object.hasOwn(estadosCara,n)', '!Object.prototype.hasOwnProperty.call(estadosCara,n)'),
    antes('      const cambio=u.expresionMini', '      if(!quieto)G.FZ_LATIDOS?.decir(f.actor,gesto);\n'))
# La galería de cuerpos es vertical. En el televisor sólo se ve su protagonista
# en la repetición. Conservarlo al cambiar de fase aunque repita el gesto.
editar('fiesta-arcade-sala',
    antes('  const parpadeo=!reducido', '''  const firmaTV=G.FZ_LATIDOS?.reparto[q.pj],ritmoTV=firmaTV?.[1]||1;
  const relojTV=A.t*ritmoTV+q.i*.83;
'''),
    ('(A.t+q.i*.83)%3.73>3.62','relojTV%3.73>3.62'),
    ('(A.t+q.i*.32)%2.1<.72','relojTV%2.1<.72'),
    ('  if(c.clave===clave)return;', '''  const completo=modo==='resultado'&&c.entero.c.canvas.classList.contains('fxa-prota');
  if(c.clave===clave&&c.completo===completo)return;
  c.completo=completo;'''),
    ('entero.c.clearRect(0,0,48,50);','if(completo)entero.c.clearRect(0,0,48,50);'),
    ('  entero.pj(q,24,46,40,pose,tiempo);', '''  if(completo)entero.pj(q,24,46,40,pose,tiempo);
  if(sube){
    // Acento de píxel en los extremos del retrato, lejos de ojos y tanteo.
    acerca.fillStyle='#ffde70';
    acerca.fillRect(2,9,7,2);acerca.fillRect(5,6,2,8);
    acerca.fillRect(29,4,5,1);acerca.fillRect(31,2,1,5);
    acerca.fillStyle='#fff9d2';acerca.fillRect(5,9,2,2);
  }'''))

# No sintetizar ni solicitar audio en plena jugada. Dar otra intención a una
# remontada y agotar tomas ya calientes antes de repetir. Kabukimaru sigue
# utilizando la voz grabada del samurái que ya comparte al elegirlo.
editar('voces',
    ('function grabacionBreve(k,papel,t){','function grabacionBreve(k,papel,t,remonta=false){'),
    ("const lista=cortasDe(k), prefijo=lang()+'/'+k+'/';",
     """const voz=k==='kabukimaru'?'samurai':k;
    const lista=cortasDe(voz), prefijo=lang()+'/'+voz+'/';"""),
    ("const llave=prefijo+papel, anterior=ecoPrevio.get(k),","const llave=prefijo+papel+(remonta?'vuelta':''), anterior=ecoPrevio.get(voz),"),
    ("const opciones=papel<2?[lista[papel],lista[1-papel],'feliz3','feliz1','feliz2']:",
     """const opciones=remonta?[lista[1],'festeja1','festeja2',lista[0],'feliz2','feliz3']:
      papel<2?[lista[papel],lista[1-papel],'feliz3','feliz1','feliz2']:"""),
    ('ecoPrevio.set(k,id);ultimaReplica=t;', 'ecoPrevio.set(voz,id);ultimaReplica=t;'),
    ('vol:papel===2?.48:.56},selection,t)', 'vol:papel===2?.48:remonta?.61:papel===3?.49:.56},selection,t)'),
    ('if(!PJS.includes(k) || off() || (!NAT() && !conTimbre(k)) || t-ultimaJugada<6',
     "if((!PJS.includes(k)&&!(NAT()&&k==='kabukimaru')) || off() || (!NAT() && !conTimbre(k)) || t-ultimaJugada<6"),
    ('if(!grabacionBreve(k,papel,t))return false;', 'if(!grabacionBreve(k,papel,t,acierto&&corte&&papel<2))return false;'))

# Todos atentos durante la cuenta, sin ninguna pista sobre la identidad
# secreta. Después las caras grandes vuelven a enseñar el guiño real.
editar('fiesta-eq-mascaras',
    ('''          if(carga[k].naturalWidth)rostro(g,carga[k],p.pj,x,y,radio,par,gui||par,inclina);
          else G.FZ_GESTOS?.pintar?.(g,k,x,y,radio*2,tono,p.gesto);
          if(carga[k].naturalWidth)G.FZ_VESTUARIO?.retrato''',
     '''          const atentoTV=s.fase==='inicio'&&G.FZ_GESTOS?.pintar?.(g,k,x,y,radio*1.92,tono,'atento');
          if(!atentoTV&&carga[k].naturalWidth)rostro(g,carga[k],p.pj,x,y,radio,par,gui||par,inclina);
          else if(!atentoTV)G.FZ_GESTOS?.pintar?.(g,k,x,y,radio*2,tono,p.gesto);
          if(!atentoTV&&carga[k].naturalWidth)G.FZ_VESTUARIO?.retrato'''))
