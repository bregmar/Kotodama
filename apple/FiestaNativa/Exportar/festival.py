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

# Los peldaños de fiesta-scene terminan a una unidad del centro de la
# casilla. La entrada y la salida son planas. Proyectar sobre la escalera
# real, incluso al desandar el camino o al compartir un extremo.
editar('fiesta',
  ('const pjStep = async', """const escaleraTV=(S,a,to)=>{
  const fin=S.nodes?.[to];
  if(!fin||!S.scn?.E)return;
  for(const e of S.scn.E){
    if(!e.stairs||e.len<=2||e.a!==fin&&e.b!==fin)continue;
    const inicio=e.a===fin?e.b:e.a;
    if((a.x-inicio.x)**2+(a.z-inicio.z)**2>1.5)continue;
    const lo=e.a.y<e.b.y?e.a:e.b,hi=lo===e.a?e.b:e.a;
    const dx=(hi.x-lo.x)/e.len,dz=(hi.z-lo.z)/e.len;
    const h=hi.y-lo.y,l=e.len-2;
    // Cubrir la punta del pie al subir y el talón al bajar. Suavizar
    // ambas uniones sin hacer botar la cámara veinte veces por tramo.
    const r=Math.min(.24,l*.15),ancho=l-r;
    const perfil=x=>x<=0?0:x<r?x*x/(2*r):x-r/2;
    return (p,k,lift)=>{
      const x=p.x-lo.x,z=p.z-lo.z,d=x*dx+z*dz;
      const lado=x*dz-z*dx,centro=Math.min(1,Math.max(0,Math.min(d,e.len-d)-.79)*2);
      const fuera=(lado-Math.max(-.15,Math.min(.15,lado)))*centro;
      p.x-=dz*fuera;p.z+=dx*fuera;
      const t=d-1+.195;
      const avance=t<=l/2?perfil(t)/ancho:1-perfil(l-t)/ancho;
      const partida=a.y-inicio.y-.30;
      p.y=lo.y+.30+h*avance+lift+partida*(1-k);
    };
  }
};
const pjStep = async"""),
  ('  const acomodo=last && others.length', '  const peldaños=escaleraTV(S,a,to);\n  const acomodo=last && others.length'),
  # Repartir el paso sobre el perfil 3D, sin acelerar el cuerpo en la pendiente.
  ('    path(j / segments, tan);\n    distance[j] = distance[j - 1] + Math.hypot(tan.x - tmp.x, tan.z - tmp.z);',
   """    path(j / segments, tan);
    if(peldaños)peldaños(tan,j/segments,0);
    distance[j]=distance[j-1]+Math.hypot(tan.x-tmp.x,tan.z-tmp.z,peldaños?(tan.y-tmp.y)*.64:0);"""),
  ('    S.bridge?.place(a, to, k, o.position, o.userData.ride ? LIFT : 0);',"""    if(peldaños)peldaños(o.position,k,o.userData.ride?LIFT:0);
    else S.bridge?.place(a, to, k, o.position, o.userData.ride ? LIFT : 0);"""),
  ('  const start = o.rotation.y, turn = angTo(start, Math.atan2(b.x - a.x, b.z - a.z)) - start;',
   '  const peldaños=escaleraTV(S,a,to);\n  const start = o.rotation.y, turn = angTo(start, Math.atan2(b.x - a.x, b.z - a.z)) - start;'),
  ("""    o.position.y += .68 * Math.sin(k * Math.PI);
    S.bridge?.place(a, to, k, o.position, 0);""","""    if(peldaños)peldaños(o.position,k,0);
    o.position.y += .68 * Math.sin(k * Math.PI);
    if(!peldaños)S.bridge?.place(a, to, k, o.position, 0);"""))

# Las rotaciones aleatorias sobre dos ejes podían ocultar una cara durante
# una vuelta entera. Pasar por seis orientaciones centradas en la cámara.
# Sólo la tortuga se puede apuntar. El dado normal termina su giro durante
# el salto, con el resultado ya decidido al pulsar (también en Shibuya).
editar('fiesta',
  (('const frontFace = (die)', '// Una trayectoria para el objetivo'), ''),
  ('let fsF = null; const C0 = { tone: (...a) => tone(...a) };',''),
  (('// Mario 2026-12-31: cada dado empieza', 'const rollDice0 = async'), """const vueltaTV=[3,2,1,4,6,5];
const resultadoTV=(lento,cara)=>lento?cara:1+ri(6);
const rotarTV=(die,t,orientar)=>{
  const inicio=Math.floor(t),u=t-inicio;
  const k=inicio%6;
  die.quaternion.copy(orientar(die,vueltaTV[k]));
  die.quaternion.slerp(orientar(die,vueltaTV[(k+1)%6]),u*u*(3-2*u));
};
"""),
  ('  // Cambiar la posición del ojo alteraría frontFace y el resultado.\n',''),
  ('orientarDado(die);','die.userData.vueltaTV=ri(6);'),
  ('  let lentoTV;',"""  let caraLenta=vueltaTV[dice[0].userData.vueltaTV];
  const cerrarGiro=(die,k)=>{
    const f=die.userData.finTV;
    die.quaternion.copy(f.desde).slerp(deFrente(die,f.n),k*k*(3-2*k));
  };"""),
  ('    if(dadosTV&&!st.free)dadosTV.paso(dt,slow&&lentoTV?.());',''),
  (('/* Mario 2026-12-19: solo el dado lento', 'const stopDrum = slow'), """
      die.position.set(px,py+ky+bobTV,pz);
      if(st.free||die.userData.finTV)return;
      const vel=(1-.45*espera)*(reducido ? .68 : 1);
      const indiceTV=die.userData.vueltaTV=(die.userData.vueltaTV+Math.min(dt,.075)*(slow?1/.7:vel/.163))%6;
      // Durante la mayor parte de cada pulso lento el número está de frente.
      const u=slow?Math.floor(indiceTV)+Math.min(1,Math.max(0,(indiceTV%1-.72)/.28)):indiceTV;
      rotarTV(die,u,deFrente);
      if(slow){
        const cara=vueltaTV[Math.round(u)%6];
        if(cara!==caraLenta&&sfx.beep)tone(500+cara*60,0,.05,'sine',.05);
        caraLenta=cara;
      }
    });
    if(dadosTV&&!st.free)dadosTV.paso(dt,slow&&caraLenta);
  }; S.st.upd.push(f);
  for (let d = 0; d < nd; d++) {
    if(dadosTV){
      dadosTV.turno(d,slow&&caraLenta);
      st.neo.dado=dadosTV;
    }
    """),
  ("""    const visibleTV=dadosTV?.parar();
    stopDrum(); if (slow) { clearInterval(ft); if(visibleTV)face=visibleTV; }""","""    const n=resultadoTV(slow,caraLenta);
    if(slow){
      dice[d].userData.finTV={desde:dice[d].quaternion.clone(),n};
      dadosTV?.parar(n);
    }
    stopDrum();"""),
  ('    await S.st.tween(190, k => {\n      if (puno)',"""    if(!slow)die.userData.finTV={desde:die.quaternion.clone(),n};
    await S.st.tween(190, k => {
      cerrarGiro(die,k);
      if (puno)"""),
  ('    o.userData.hitK = 1; spin = false;', """    cerrarGiro(die,1);
    dadosTV?.parar(n);
    o.userData.hitK = 1; spin = false;"""),
  (('    const front = visibleTV??frontFace(die);','    die.userData.sq = 1;'), '    dadosTV?.impacto();\n'),
  (('    const n = slow ? face : front;', 'vals.push(n); S.st.burst'), '    '))

# El objetivo se queda durante el silencio. El cronómetro independiente
# desaparece a los tres segundos como en las reglas originales.
editar('fiesta-minis-vs2',
  ("const meta = H.el('fzs-meta', '');","const meta = H.el('fzs-meta fzs-objetivo', '');"),
  (('      meta.innerHTML = `Ronda ', '      await C.banner(`Ronda '), """      const en=window.KFJ?.en;
      meta.innerHTML='<span>'+(en?'Round ':'Ronda ')+(r+1)+'/3</span>'+
        (en?'Press at':'Pulsa a los')+' <b>'+goal+' s</b>';
"""),
  ('#fzov .fzs-meta b{color:#ffde80}',"""#fzov .fzs-meta b{color:#ffde80}
#fzov .fzs-meta.fzs-objetivo{top:5vh!important;z-index:7;display:flex;align-items:center;justify-content:center;gap:2vh;padding:.6vh 2.6vh;border:3px solid #ffc867;border-radius:6vh;background:linear-gradient(155deg,#403175,#1d163d);font:900 3.7vh/1.1 system-ui;color:#fff}
#fzov .fzs-objetivo span{font-size:2.6vh;color:#ffefba}
#fzov .fzs-objetivo b{font:900 7.2vh/1.08 system-ui;color:#ffe27a;text-shadow:0 3px #7c3818}
#fzov .fzs-time.fzs-zen.fzs-tiempo{top:17vh}"""),
  ("H.el('fzs-time fzs-zen', '0')","H.el('fzs-time fzs-zen fzs-tiempo', '0')"))

# La velocidad del carro no debe despertar los ciclos de correr del modelo.
editar('fiesta',
  ('if (g.userData.aparta) spd = 0;', 'if (g.userData.aparta || g.userData.pasajeroTV!=null) spd = 0;'),
  ('mode = g.userData.ride || g.userData.aparta ||', 'mode = g.userData.ride || g.userData.pasajeroTV!=null || g.userData.aparta ||'),
  ('const libre = cur === acts.idle && !viaje &&','const libre = cur === acts.idle && g.userData.pasajeroTV==null && !viaje &&'),
  ('ficha.rastro?.pulso(dt,null,saltoPos', 'ficha.rastro?.pulso(dt,null,ficha.pasajeroTV!=null || saltoPos'),
  ('saltoPos || ficha.ride || ficha.aparta || ficha.post || ENMINI);\n    const viaje','ficha.pasajeroTV!=null || saltoPos || ficha.ride || ficha.aparta || ficha.post || ENMINI);\n    const viaje'))
editar('fiesta-zancada',
  ('    if(peso<.001 && !repartoSaludo',"""    const sentado=g.userData.pasajeroTV||0;
    if(!sentado && peso<.001 && !repartoSaludo"""),
  ('      girar(f.muslo,muslo);',"""      if(sentado){
        const ang=sentado*(.38+.86*margen);
        muslo-=ang;rodilla+=ang*.84;tobillo+=ang*.16;
      }
      girar(f.muslo,muslo);"""),
  ('g.userData.aparta || g.userData.ride || g.userData.post || G.FZ_CURM','g.userData.pasajeroTV!=null || g.userData.aparta || g.userData.ride || g.userData.post || G.FZ_CURM'))

# El huevo se asigna en la primera ronda. No anunciar una especie antes
# de nacer, porque los sucesos de la partida todavía pueden cambiarla.
editar('fiesta-cuentos',
  (("const talentos=['Si sacas", 'const semilla='), """const textoTV=(es,en)=>window.KFJ?.en?en:es;
function donTV(k){
  return (window.KFJ?.en?[
    'Roll 1 or 2 on a single die to move one extra space.',
    'Blue gives 2 coins instead of 1. Red costs 2 instead of 3.',
    'Save 1 coin at the shop or on a full-price seal.'
  ]:[
    'Si sacas 1 o 2 con un solo dado, avanzas un paso más.',
    'En azul ganas 2 monedas en vez de 1. En rojo pierdes 2 en vez de 3.',
    'Ahorras 1 moneda en la tienda o en un sello sin rebaja.'
  ])[k];
}
const reglaTV=s=>cupo(s)===1?textoTV('Una ayuda automática por jugador.','One automatic boost per player.'):
  textoTV('Hasta dos ayudas automáticas por jugador, separadas por 6 rondas.','Up to two automatic boosts each, at least 6 rounds apart.');
async function explicarTV(A,grupo,recien){
  const s=A.S;
  if(!grupo.length||!vivo(s))return;
  const antes=s.who;
  s.who=null;
  try{
    const lista=grupo.map(({i,tipo})=>'<small><b>'+A.esc(s.pl[i].name)+' · '+nombres[tipo]+'</b> · '+donTV(tipo)+'</small>').join('');
    const titulo=recien?textoTV('¡Así te ayuda tu compañero!','How your buddy helps'):
      textoTV('Tu compañero te ayudará desde la ronda ','Your buddy will help from round ')+sale(s);
    await A.banner('<b>'+titulo+'</b>'+lista+'<small>'+reglaTV(s)+'</small>',5200,'gold nidoTV');
  }finally{s.who=antes;}
}
"""),
  ("+talentos[k]+'</small></span>'", "+donTV(k)+'</small></span>'"),
  ("+talentos[k]+'</span></div>'", "+donTV(k)+'</span></div>'"),
  ('  montar(s,primero);sonido()?.chime?.();',"""  montar(s,primero);sonido()?.chime?.();
  const familia=camada(c).filter(e=>A.human(e.i));
  const huevos=familia.filter(e=>e.fase!==2);
  s.who=null;
  if(huevos.length){
    const quien=huevos.length===familia.length?
      textoTV('¡Cada jugador recibe un huevo!','An egg for every player!'):
      textoTV('Un huevo para ','An egg for ')+huevos.map(e=>A.esc(s.pl[e.i].name)).join(', ');
    const pista=textoTV('Juega para descubrir quién hay dentro. En la ronda '+sale(s)+' nacerá un compañero que te sigue y te ayuda.',
      'Play to discover who is inside. In round '+sale(s)+' a buddy will hatch, follow you and help you.');
    await A.banner('<b>'+quien+'</b><small>'+pista+'</small><small>'+
      textoTV('No tienes que pulsar nada para cuidarlo.','It grows as you play. No extra buttons needed.')+'</small>',5200,'gold nidoTV');
  }
  await explicarTV(A,familia.filter(e=>e.fase===2),false);"""),
  ("const titulo=n===1?'¡Ha nacido '+nombres[jugadores[0].tipo]+'!':'¡Han nacido!';",
   """const titulo=n===1?textoTV('¡Ha nacido '+nombres[jugadores[0].tipo]+'!',nombres[jugadores[0].tipo]+' has hatched!'):textoTV('¡Han nacido!','They hatched!');"""),
  ('<header><span>Compañeros del viaje</span>',"""<header><span>'+textoTV('Compañeros del viaje','Travel buddies')+'</span>"""),
  ("    const regla=cupo(s)===1?'Una ayuda automática':'Dos ayudas automáticas · Descansa 6 rondas tras la primera';","    const regla=reglaTV(s);"),
  (("    }else{\n      const fila=jugadores.map", "    if(vivo(s))sonido()?.chime?.();"),"""    }
    await explicarTV(A,jugadores,true);
"""),
  ("'<b>¡Se mueve el huevo!</b><small>Se abrirá al empezar la ronda '+sale(s)+'.</small>'",
   """textoTV('<b>¡Se mueve el huevo!</b><small>Se abrirá al empezar la ronda '+sale(s)+'.</small>',
      '<b>The egg is moving!</b><small>It will hatch at the start of round '+sale(s)+'.</small>')"""),
  (('  const estado=s.round<sale(s)?', '\n}\nfunction tambor()'), """  const estado=s.round<sale(s)?textoTV('Desde la ronda ','From round ')+sale(s):
    energia(s,e)?textoTV(faltan===1?'1 ayuda':'2 ayudas',faltan===1?'1 boost':'2 boosts'):
    textoTV('Descansa hasta la ronda ','Resting until round ')+(e.ultima+6);
  if(e.fase!==2)return '<small class="fc-ayuda">'+textoTV('Tu huevo se abre en la ronda ','Your egg hatches in round ')+sale(s)+'</small>';
  return '<small class="fc-ayuda">'+cara+nombres[t]+' · '+estado+(e.ultima&&!energia(s,e)?'':' · '+donTV(t))+'</small>';"""),
  ('cache.set(i,{fase:e.fase,tipo:k,lazo,fin,salto()', 'cache.set(i,{fase:e.fase,tipo:k,lazo,fin,g,salto()'),
  ("return {nombre:k===0?'Kohi te da un paso más':nombres[k],extra:1};", """return {nombre:k===0?textoTV('Kohi te da un paso más','Kohi gives you one more step'):nombres[k],extra:1,compa:k};"""),
  ('G.FZ_CUENTOS={retrato,',"""// Una sola pieza temporal. La bonificación ya está anotada y se
// conserva incluso sin modelo, en ahorro o con animaciones reducidas.
async function pasoExtra(s,i,contador){
  const st=s.st,raiz=montados.get(st)?.get(i)?.g,T=window.THREE;
  if(!raiz?.visible||!contador?.parent||leve(s)||st.render2||st.free||st.neo||st.s!==s.board||!vivo(s))return;
  const mapa=G.FZK.canvasTex(128,128,c=>{
    c.beginPath();c.arc(64,64,56,0,Math.PI*2);c.fillStyle='#362045';c.fill();
    c.lineWidth=7;c.strokeStyle='#ffd45a';c.stroke();
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff3ab';
    c.font='900 70px system-ui';c.fillText('+1',64,65);
  });
  const chispa=new T.Sprite(new T.SpriteMaterial({map:mapa,transparent:true,depthWrite:false,depthTest:false}));
  chispa.renderOrder=23;s.board.add(chispa);
  try{
    await st.tween(860,t=>{
      const u=Math.max(0,Math.min(1,(t-.25)/.75)),k=u*u*(3-2*u);
      chispa.position.lerpVectors(raiz.position,contador.position,k);
      chispa.position.y+=.62*(1-k)+.43*Math.sin(k*Math.PI);
      chispa.scale.setScalar((.48+.38*Math.min(1,6*t))*(1-.58*k));
      chispa.material.opacity=Math.min(1,(1-k)*6);
    },t=>t);
  }finally{
    s.board.remove(chispa);chispa.material.dispose();mapa.dispose();
  }
}
G.FZ_CUENTOS={pasoExtra,retrato,"""))

editar('fiesta',
  ('    num.userData.set(tot + don.extra);',"""    if(don.compa===0){
      await G.FZ_CUENTOS.pasoExtra(S,i,num);
      if(S?.st!==st||st.dead)return {n:tot+don.extra,tirada:tot,num:null};
      sfx.coin(1);
    }
    num.userData.set(tot + don.extra);"""),
  ("+(tot+don.extra)+' pasos' : 'Sin pasos extra esta vez'", "+(tot+don.extra)+(window.KFJ?.en?' steps':' pasos') : 'Sin pasos extra esta vez'"),
  ("    await banner('<b>'+don.nombre+'</b><small>'+cuenta+'</small>',1850,'gold nb');", """    await banner('<b>'+don.nombre+'</b><small>'+cuenta+'</small>',don.compa===0?2300:1850,'gold nb');"""),
  ("      await banner('<b>Sui te ayuda'+(doble===2?' · Lago ×2':'')+'</b><small>'+valor+'</small>',1420,'gold nb');",
   """      const amount=t==='red'?'Lose '+2*doble+' coins instead of '+3*doble:'Gain '+2*doble+' coins instead of '+doble;
      await banner('<b>'+(window.KFJ?.en?'Sui helps you':'Sui te ayuda')+(doble===2?(window.KFJ?.en?' · Lake ×2':' · Lago ×2'):'')+'</b><small>'+(window.KFJ?.en?amount:valor)+'</small>',2300,'gold nb');"""),
  ("if(oferta&&IT[k].cost<G.FZ_ITEMS[k].cost)G.FZ_CUENTOS.bono", "if(oferta&&IT[k].cost<G.FZ_ITEMS[k].cost)return G.FZ_CUENTOS.bono"),
  ("if (yes) { confirmar(r); if (/^(azar", "if (yes) { const ahorro=confirmar(r); if (/^(azar"),
  ("t.textContent = '¡Gracias!'; document.body.appendChild(t); setTimeout(() => t.remove(), 1300); } await itemFx(i, r);",
   """t.textContent = window.KFJ?.en?'Thank you!':'¡Gracias!'; document.body.appendChild(t); setTimeout(() => t.remove(), 1300); }
      if(ahorro)await rebajaTV(it.cost);
      if(S?.pl[i]===p)await itemFx(i, r);"""),
  ("const shopStop = async", """const rebajaTV=precio=>banner('<b>'+(window.KFJ?.en?'Mugi saved you 1 coin!':'¡Mugi te ahorró 1 moneda!')+
  '</b><small>'+(precio+1)+' − 1 = '+precio+'</small>',2000,'gold nb');
const shopStop = async"""),
  ("if (SELLO<sello()) G.FZ_CUENTOS.bono(S,i,'sello',sello(),true);", "const ahorro=SELLO<sello()&&G.FZ_CUENTOS.bono(S,i,'sello',sello(),true);"),
  ('p.sx.shrine++; p.lan++; hud(); await sealCine(i);', """p.sx.shrine++; p.lan++; hud();
  if(ahorro&&human(i))await rebajaTV(SELLO);
  if(S?.pl[i]===p)await sealCine(i);"""))

# Cuatro faroles. Una dirección nueva fija la elección. No publicar la
# dirección (ni siquiera a través del cursor o del pad), sólo el estado.
editar('fiesta-eq-oni',
  (("  ['Elige norte, sur, este u oeste", "  ['El oni apunta"),"""  [tv('Elige un farol en secreto.','Pick a lantern in secret.'),
   tv('Pulsa una dirección una vez y suelta. No necesitas confirmar.','Tap one direction and release. No need to confirm.'),
   tv('En cinco noches, el oni atrapa a quien elija su farol o se quede sin elegir.','Over five nights the oni catches anyone at its lantern or without a choice.')],
"""),
  (("  [['Viajeros',tv(", "  [['Equilibristas'"), """  [[tv('Viajeros','Travelers'),tv('Escóndete durante 5 noches.','Hide for 5 nights.'),
    tv('Pulsa una dirección para esconderte.','Tap one direction to hide.'),tv('SOLO DIRECCIÓN','D-PAD ONLY'),
    tv('Evita el farol del oni. Si no eliges, te atrapa.','Avoid the oni’s lantern. Pick in time or get caught.')],
   [tv('Oni del bosque','Forest oni'),tv('Busca a los viajeros.','Find the travelers.'),
    tv('Pulsa una dirección para buscar.','Tap one direction to search.'),tv('SOLO DIRECCIÓN','D-PAD ONLY'),
    tv('Atrapas a todos los de ese farol.','Catch everyone at that lantern.')]],
"""),
  ('  if(dir>=0&&!p.listo)p.dir=dir;',"""  if(s.modo===1&&!p.cpu){
    if(Math.max(Math.abs(x),Math.abs(y))<.24){p.sostenida=false;return;}
    if(Math.max(Math.abs(x),Math.abs(y))<.54||Math.abs(Math.abs(x)-Math.abs(y))<.12)return;
    const nueva=!p.sostenida;
    p.sostenida=true;
    if(nueva&&s.fase==='jugar'&&!p.listo){
      p.dir=p.eleccion=dir;p.listo=true;
    }
    return;
  }
  if(dir>=0&&!p.listo)p.dir=dir;"""),
  ("  if(s.fase==='papel'){\n    if(s.humanos", "  if(s.modo===1&&!p.cpu)return;\n  if(s.fase==='papel'){\n    if(s.humanos"))
editar('fiesta-eq-festival',
  ("""        (i,b)=>{
          if(pausa())""", """        modo===1?null:(i,b)=>{
          if(pausa())"""),
  ("        },trad('Espera'));", """        },trad('Espera'),modo===1);"""),
  ("G.FZ_GPMAP[id]={s:m===0?", """G.FZ_GPMAP[id]=m===1?{s:window.KFJ?.en?'Tap a direction':'Pulsa una dirección',b:[]}:{s:m===0?"""))
editar('fiesta-equipos',
  ("EQ.stickPads = (pl, onStick, onBtn, label = 'Acción')", "EQ.stickPads = (pl, onStick, onBtn, label = 'Acción',secreto=false)"),
  ("    const mv = (e) => { if (e.pointerId !== id || !c0) return;","""    if(secreto)st.dataset.secreto='1';
    const mv = (e) => { if (e.pointerId !== id || !c0) return;"""))
editar('fiesta-como',
  ("const key = (G.FZ_GPFAM?.() ? glyph('A', M) : '')", "const key = (M.festival!==1&&G.FZ_GPFAM?.() ? glyph('A', M) : '')"),
  ("'e:esquinas': ['Elige un farol','Confirma en secreto']", """'e:esquinas': window.KFJ?.en?['Tap a direction','Release for the next night']:['Pulsa una dirección','Suelta para la próxima noche']"""))

# El estanque y los caminos lacados de las cuatro estaciones se dibujan
# en el decorado existente. Los faroles viajan con su emblema y cordón.
editar('fiesta-eq-mascaras',
  ('function teatro(cv,pl,m){',"""function pabellonTV(g,w,h,d){
  const cy=h*.507,r=.102*d;
  const ruta=(x,y,finX,finY)=>{
    g.save();g.translate(x,y);g.rotate(Math.atan2(finY-y,finX-x));
    const l=Math.hypot(finY-y,finX-x);
    rect(g,0,-r*.19,l,r*.45,r*.05,'#131530b3');
    rect(g,0,-r*.18,l,r*.36,r*.03,'#893046');
    for(let j=0;j*r*.145<l;j++)rect(g,j*r*.145,-r*.166,r*.127,r*.322,1,j%2?'#c74447':'#dc604a');
    for(const lado of [-1,1]){
      rect(g,0,lado*r*.185,l,r*.028,1,'#ffe4a3');
      for(let k=r*.4;k<l;k+=r*.53){
        oval(g,k,lado*r*.19,r*.061,r*.065,tinta);
        oval(g,k,lado*r*.19-2,r*.042,r*.042,oro);
      }
    }
    g.restore();
  };
  for(let j=0;j<2;j++)for(let k=0;k<22;k++){
    const a=(.03+(k*37%311)/1000),x=(j?1-a:a)*w,y=(.69+(k*17%30)/100)*h;
    const u=r*(.15+.15*Math.sin(k*43)**2);
    oval(g,x,y,u,u*.42,'#13274599');
    oval(g,x,y-3,u,u*.42,k%2?'#186571':'#399788','#8dd2a295',1.4);
    if(k%4===1){
      for(let i=-2;i<=2;i++)forma(g,[x,y,x+i*u*.48-u*.38,y-u*.54,x+i*u*.5,y-u*(1.57-.32*Math.abs(i)),x+i*u*.48+u*.38,y-u*.54],i%2?'#ff8298':'#ffccc9');
      oval(g,x,y-u*.21,.31*u,.2*u,oro);
    }
  }
  for(let j=0;j<4;j++){
    const x=w/2+(pos[j][0]-.5)*w*.78*1.22,y=cy+(pos[j][1]-.5)*h*.98;
    ruta(w/2,cy,x,y);
    const tono=[cielo,oro,rojo,'#c196ff'][j];
    const halo=g.createRadialGradient(x,y,r*.38,x,y,r*1.54);
    halo.addColorStop(0,tono);halo.addColorStop(1,tono+'00');
    oval(g,x,y,r*1.54,r*1.54,halo);
    oval(g,x,y+r*.13,r*1.04,r,'#190d25b3');
    oval(g,x,y,r*1.04,r*1.04,tinta,oro,r*.043);
  }
  oval(g,w/2,cy,r*1.44,r*1.3,'#22122e',oro,3);
  oval(g,w/2,cy,r*1.38,r*1.22,'#702644','#ff9f65',2);
  for(let i=0;i<16;i++){
    const a=i*tau/16;
    estrella(g,w/2+Math.sin(a)*r*1.27,cy+Math.cos(a)*r*1.12,r*.061,oro);
  }
}
function teatro(cv,pl,m){"""),
  ("  if(m===0){\n    const x=w/2", """  if(m===1&&!v)pabellonTV(fondo,w,h,d);
  if(m===0){
    const x=w/2"""),
  ("  function onda(x,y,r,u,c,alto=1){", """  // Una textura compartida por los doce reflejos, incluso en la demostración.
  const brilloTV=m===1&&!quieto?lienzo(32,32):null;
  if(brilloTV)estrella(brilloTV.getContext('2d'),16,16,15,blanco);
  function onda(x,y,r,u,c,alto=1){"""),
  ("soltar(){cara.width=base.width=0;", "soltar(){if(brilloTV)brilloTV.width=0;cara.width=base.width=0;"),
  ("reloj=s.t;g.drawImage(base,0,0);", "reloj=s.t;g.cuadroCompletoTV?.();g.drawImage(base,0,0);"),
  ("if(!guino)forma(g,[w/2,centro,x,y]", "if(!guino&&v)forma(g,[w/2,centro,x,y]"),
  ("oval(g,x,y,radio,radio,golpe?'#b7283f':'#161e49',tono,golpe?7:3);", """oval(g,x,y,radio,radio,golpe?'#b7283f':banda(g,y-radio,2*radio,'#151935','#282453',tono),tono,golpe?7:3);
          if(brilloTV)for(let k=0;k<3;k++){
            const a=reloj*.84+i+k*tau/3,r=radio*(.055+.038*Math.cos(reloj*4+k))*16/15;
            g.drawImage(brilloTV,x+radio*.85*Math.cos(a)-r,y+radio*.85*Math.sin(a)-r,2*r,2*r);
          }"""),
  ('if(!guino)actor(rey,w/2,centro+d*.095,d*.18,true);',"""if(!guino){
        const u=destapa&&!quieto&&rey.eleccion>=0?Math.max(0,Math.min(1,(s.t-s.cambio)/.35)):0;
        const impulso=Math.sin(u*pi),p=pos[rey.eleccion]||[.5,.5];
        actor(rey,w/2+(p[0]-.5)*d*.29*impulso,centro+d*(.109-.046*impulso),d*(.218+.026*impulso),true);
      }"""),
  ("trad('Noche')+' '+s.ronda+' / 5  ·  '+(destapa?'+'+s.aciertos:trad('Elige una dirección y confirma'));",
   """(window.KFJ?.en?'Night':'Noche')+' '+s.ronda+' / 5  ·  '+(destapa?'+'+s.aciertos:
          window.KFJ?.en?'Tap a direction and release':'Pulsa una dirección y suelta');"""),
  ("        if(!G.FZ_GESTOS?.pintar?.(g,i,x,y,D,color[i],p.gesto)){", """        if(m===1&&juego&&p.listo&&!p.cpu){
          oval(g,x,y,D*.56,D*.56,'#153e45','#81ffcb',3);
          forma(g,[x+D*.25,y+D*.45,x+D*.38,y+D*.58,x+D*.62,y+D*.29],null,tinta,D*.119);
          forma(g,[x+D*.25,y+D*.45,x+D*.38,y+D*.58,x+D*.62,y+D*.29],null,'#85ffca',D*.069);
        }
        if(!G.FZ_GESTOS?.pintar?.(g,i,x,y,D,color[i],p.gesto)){"""))

# Las Traes ya usa movimiento libre. El empate que quedaba tras las dos
# mangas cortas desembocaba en una prueba de pulsar A. Resolverlo por
# distancia media de huida de cada corredor durante las mangas extra.
editar('fiesta-minis-vs2',
  ('DUEL.oni = {',"""// Un único mapa de color por superficie, pintado al preparar el duelo.
const estanqueTV=(TH)=>cvTex(TH,768,768,(c,w,h)=>{
  const r=nz(315),tau=Math.PI*2;
  const disco=(x,y,a,b,t,ang=0)=>{c.fillStyle=t;c.beginPath();c.ellipse(x,y,a,b,ang,0,tau);c.fill();};
  const agua=c.createLinearGradient(0,80,0,680);
  agua.addColorStop(0,'#102e4e');agua.addColorStop(.48,'#267884');agua.addColorStop(.72,'#164255');agua.addColorStop(1,'#122d49');
  c.fillStyle=agua;c.fillRect(0,0,w,h);
  for(let i=0;i<340;i++){
    const x=r()*w,y=r()*h;
    disco(x,y,3+r()*23,r()*1.3,'#b6f9e42d');
  }
  for(let i=0;i<9;i++){
    const x=384+(i%2?-1:1)*(185+r()*163),y=115+r()*491;
    c.save();c.translate(x,y);c.rotate(r()*tau);
    disco(0,5,22,8,'#06263866');disco(0,0,18,6.8,'#fff3cb');
    disco(9,0,6,6,'#f35b3e');disco(-3,1,4,5,'#fa9b43');
    for(const lado of [-1,1]){
      disco(-20,lado*3,7,2.9,'#ffc995',-lado*.5);
      disco(2,lado*7,5,2.5,'#ffe8aa',-lado*.53);
      disco(13,lado*3,1.6,1.2,'#172342');
    }
    c.restore();
  }
  for(let i=0;i<76;i++){
    const a=r()*tau,l=164+r()*41,x=384+Math.sin(a)*l,y=384+Math.cos(a)*l;
    disco(x,y+6,17,15,'#102b39ab');disco(x,y,16,15,'#255d48');disco(x,y-3,12,11,'#5e954e');
    if(i%3===0)for(let j=0;j<5;j++){
      const u=j*tau/5;
      disco(x+Math.cos(u)*4,y+Math.sin(u)*4,5,3,'#ffcab0',u);
    }
    disco(x,y,2.5,2.5,'#ffcc62');
  }
  for(let i=0;i<95;i++){
    const x=r()*w,y=r()*h;
    disco(x,y,4,1.7,i%2?'#ffc181':'#ff907a',r()*3);
  }
});
const jardinTV=TH=>cvTex(TH,640,640,(c,w,h)=>{
  const r=nz(81),tau=Math.PI*2;
  const piso=c.createRadialGradient(320,320,20,320,320,320);
  piso.addColorStop(0,'#f5d6ab');piso.addColorStop(.82,'#e3be84');piso.addColorStop(1,'#ac664c');
  c.fillStyle=piso;c.fillRect(0,0,w,h);
  const aro=(x,y,a,t,l)=>{
    c.lineWidth=l;c.strokeStyle=t;c.beginPath();c.arc(x,y,a,0,tau);c.stroke();
  };
  for(let j=0;j<4;j++)for(let i=0;i<13;i++){
    const x=j%2?640:0,y=j<2?0:640;
    aro(x,y,210+i*18,'#89543630',3);aro(x,y,214+i*18,'#fff2b653',3);
  }
  aro(320,320,290,'#8a3646',8);aro(320,320,290,'#ffcc64',2);
  for(let k=0;k<72;k++){
    const a=k*tau/72;
    aro(320+301*Math.cos(a),320+301*Math.sin(a),6,'#ffd281',2);
  }
  for(const [dx,dz] of pilaresTV){
    // La tapa del cilindro proyecta U sobre +Z y V sobre +X.
    const x=320+dz*320/4.85,y=320-dx*320/4.85;
    const luz=c.createRadialGradient(x,y,12,x,y,98);
    luz.addColorStop(0,'#fff6bb');luz.addColorStop(.57,'#ffc96373');luz.addColorStop(1,'#ff785300');
    c.fillStyle=luz;c.fillRect(x-98,y-98,196,196);
    for(let j=0;j<3;j++){aro(x,y,32+6*j,'#98512f54',2);aro(x,y,34+6*j,'#ffedb390',2);}
    c.fillStyle='#54263669';c.beginPath();c.ellipse(x+13,y+10,43,23,.59,0,tau);c.fill();
  }
  for(let j=0;j<92;j++){
    const a=r()*tau,l=r()*290;
    c.fillStyle=j%2?'#aa343a9b':'#fff0cfb8';
    c.beginPath();c.ellipse(320+Math.cos(a)*l,320+Math.sin(a)*l,6,2.8,r()*tau,0,tau);c.fill();
  }
});
const pilaresTV=[[-1.8,-1.2],[1.8,-1.2],[0,1.6],[-2.6,1.8],[2.6,1.8],[0,-2.9]];
DUEL.oni = {"""),
  ("F.floor(sc, 0x8fcf5a, 80); H.backdrop(sc, -9);", """const lago=mesh(new TH.PlaneGeometry(24,24),Mt(0xffffff,{roughness:.78,map:estanqueTV(TH)}));lago.rotation.x=-Math.PI/2;lago.castShadow=false;sc.add(lago); H.backdrop(sc, -9);"""),
  (('// suelo de grava rastrillada en círculos','const ONI_SVG ='), ''),
  (('    { const edge = new TH.MeshStandardMaterial({ map: stoneTex(TH), roughness: .9 }), eg = new TH.BoxGeometry(.3, .16, .52);','    sc.add(ropeRing(TH, R + .82))'), """    {
      const borde=new TH.InstancedMesh(new TH.BoxGeometry(.3,.16,.52),
        new TH.MeshStandardMaterial({map:stoneTex(TH),roughness:.9}),64);
      const pieza=new TH.Object3D();
      for(let k=0;k<64;k++){
        const a=k/64*Math.PI*2;
        pieza.position.set(Math.cos(a)*(R+.52),.08,Math.sin(a)*(R+.52));
        pieza.rotation.y=-a;pieza.scale.y=.85+(k*7%5)*.08;pieza.updateMatrix();
        borde.setMatrixAt(k,pieza.matrix);
      }
      borde.receiveShadow=true;sc.add(borde);
    }
"""),
  ('const gT = gravelTex(TH), ground', 'const gT = jardinTV(TH), ground'),
  ('const OBS = [[-1.8, -1.2], [1.8, -1.2], [0, 1.6], [-2.6, 1.8], [2.6, 1.8], [0, -2.9]].map', 'const OBS = pilaresTV.map'),
  ("    const P = []; for (let i = 0; i < 2; i++) { const mon = await C.makeMon(S0.pl[i].c, 1.3); mon.userData.tagY = 1.8; sc.add(mon); const mask =",
   """    const fugaTV=[0,0];
    const P = []; for (let i = 0; i < 2; i++) { const mon = await C.makeMon(S0.pl[i].c, 1.3); mon.userData.tagY = 1.8; sc.add(mon); const mask ="""),
  ("mask.scale.setScalar(.5); mask.position.set(0, 1.25, .3); mask.rotation.x = -.45;", "mask.scale.setScalar(.76); mask.position.set(0, 1.13, .414); mask.rotation.x = -.62;"),
  ("        marca.innerHTML = (r ? 'Marca ' : 'Aguanta ')", "        marca.innerHTML = (window.KFJ?.en?(r?'Target ':'Survive '):(r?'Marca ':'Aguanta '))"),
  ("          if (fin < .75) {", """          if(limit===6)fugaTV[ri2]+=fin*paso;
          if (fin < .75) {"""),
  ("      winner = await chase(6);", """      winner = await chase(6);
      if(winner<0){
        winner=compare(Math.round(fugaTV[0]*100),Math.round(fugaTV[1]*100));
        if(winner>=0)await C.banner(window.KFJ?.en?'Tiebreak · Best escape distance':'Desempate · Mayor distancia al huir',1650);
      }"""),
  ("const w = winner < 0 ? await firstTap(S0, P) : winner;", "const w = winner < 0 && juego!=='oni' ? await firstTap(S0, P) : winner;"))

# Una lámina por color, a la resolución de la tele. El vuelo sólo mueve
# la cola, la aleta y las cintas. No cambia la ventana de impulso.
editar('fiesta-impulso',
 ('function koinobori(g,p,t,quieto,zoom){',"""function sedaTV(i){
  const cv=document.createElement('canvas');cv.width=216;cv.height=152;
  const g=cv.getContext('2d'),{oval,forma,raya}=pincel(g);
  const a=colores[i],b=acentos[i];
  g.scale(4,4);g.translate(27,19);
  g.lineJoin='round';
  const panza=g.createLinearGradient(0,-15,0,15);
  for(const [k,c] of [[0,b],[.23,a],[.63,a],[.89,'#fff1c2'],[1,oro]])panza.addColorStop(k,c);
  g.beginPath();g.moveTo(-23,-7);g.bezierCurveTo(-9,-16,12,-18,22,-8);
  g.lineTo(22,8);g.bezierCurveTo(12,18,-7,15,-23,7);g.closePath();
  g.strokeStyle=violeta;g.lineWidth=3.4;g.stroke();g.fillStyle=panza;g.fill();
  for(let j=0;j<4;j++){
    const x=-14+5.2*j;
    for(let k=-1;k<=1;k++){
      const y=k*(4.7+j*.72);
      oval(x,y,5.4,3.7,b);
      oval(x-1.2,y-.19,4.4,3.23,crema);
      oval(x-2,y-.34,3.64,2.59,k===0?oro:a);
      oval(x-.8,y-1,1.4,.73,'#ffffff94');
    }
  }
  oval(4.5,0,3.7,13.1,b);oval(5.7,-.1,3.8,12.9,oro);oval(7.6,0,3.6,12.35,a);
  oval(10.6,-2.5,8.5,8.8,b);oval(10.6,-3,8,8.3,crema);
  oval(12,-3.1,6.3,6.32,violeta);oval(12,-1.45,4.1,3.85,'#774467');
  oval(12,-3.3,4.2,4.7,'#251931');oval(13.6,-5.5,2.16,2.16,'white');oval(10.5,-.6,1.06,1.06,oro);
  oval(10,7.48,3.38,1.52,'#ff9477');oval(9.4,7,1.85,.69,crema);
  oval(22,0,3.72,9.36,violeta);oval(22,-.2,2.55,8.31,oro);oval(22.6,0,1.48,6.77,b);
  raya('#fff2b4',1,-15,-9,0,-12.65,7,-12.35);
  return cv;
}
function koinobori(g,p,t,quieto,zoom,seda){"""),
 (('  for(const d of [-1,1]){\n    forma(violeta,-15', '  g.restore();\n}\nfunction pistaVisual'), """  const cola=ond*5,brisa=quieto?0:Math.sin(11*t+p.i-1.13);
  for(const d of [-1,1]){
    const y=d*(15+3*v)+cola;
    // Cintas de seda a distinta altura para que se vea la dirección del viento.
    raya(d===1?oro:crema,1.52,-29,y*.43,-44,y*.55+brisa*3,-54,y*.43-3*ond,-63,y*.44-4*brisa);
    forma(violeta,-13,-.75*d,-26,cola*.66+d*11,-41,y+d*2,-36,cola,-41,cola-d*3,-15,-d*7);
    forma(b,-15,0,-26,cola*.7+d*10,-39,y,-34,cola,-20,-d*5);
    forma(a,-22,0,-36,y*.80,-32,cola,-20,0);
    raya(oro,1.2,-21,4*d,-29,y*.63,-37,y*.89);
    forma(violeta,-12,0,-20,d*(14+5*v),-10,d*(20+4*v),8,d*10);
    forma(oro,-10,0,-17,d*(13+5*v),-10,d*(18+4*v),7,d*9);
  }
  g.drawImage(seda,-27,-19,54,38);
  g.save();g.translate(4,4);g.rotate(.14*ond+.18*v);
  forma(violeta,0,0,-7,0,-15,6,-10,11,0,7,2,3);
  forma(oro,0,1,-7,1,-13,6,-10,9,0,6);
  raya(b,1,-9,6,-2,3);g.restore();
"""),
 ('function pistaVisual(g,s,p,fondo,ancho,alto,calma,demo){','function pistaVisual(g,s,p,fondo,ancho,alto,calma,demo,seda){'),
 ('koinobori(g,p,s.t,calma,p.fin?1.14:1);','koinobori(g,p,s.t,calma,p.fin?1.14:1,seda);'),
 ('const g=cv.getContext(\'2d\',{alpha:false}),fondo=paisaje();',"""const g=cv.getContext('2d',{alpha:false}),fondo=paisaje(),sedas=[];"""),
 ('pistaVisual(g,s,p,fondo,ancho,alto,calma,demo);','pistaVisual(g,s,p,fondo,ancho,alto,calma,demo,sedas[i] ||= sedaTV(i));'),
 ('fin(){cv.width=fondo.width=0;}', 'fin(){cv.width=fondo.width=0;for(const c of sedas)c.width=0;}'),
 ('  for(let i=0;i<34;i++){\n    const x=i*31',"""  // Bancos de niebla iluminados por abajo y aristas nevadas del Fuji.
  for(let i=0;i<19;i++){
    const x=162+i*28,y=83+9*Math.cos(19*i);
    oval(x,y,34,2.1,'#ffccd77a');raya('#fff7c180',.65,x-29,y+1,x+28,y+1);
  }
  for(let i=0;i<9;i++){
    const x=428+i*7,y=50-4*Math.sin(i*.76);
    raya('#513961',.95,x-3,y-1,x,y,x+2.4,y-2.5);
  }
  for(let i=0;i<34;i++){
    const x=i*31"""),
 ('  return c;\n}\nfunction sedaTV',"""  for(let i=0;i<84;i++){
    const x=(i*29)%800,y=110+21*Math.cos(x*.036);
    for(let k=0;k<5;k++)oval(x+Math.sin(k*tau/5)*2.3,y+Math.cos(k*tau/5)*2.3,1.8,2.18,i%2?'#ffbfd0':'#ff997e',-k*tau/5);
    oval(x,y,1.25,1.25,'#fff4a3');
  }
  return c;
}
function sedaTV"""))

# Las indicaciones pintadas sobre el lienzo no pasan por el traductor del DOM.
editar('fiesta-impulso',
  ("function pistaVisual(g,s,p,fondo,ancho,alto,calma,demo,seda){", """const accionInglesTV={
  'Mantén':'Hold','Suelta':'Release','Espera':'Wait','Vuela':'Fly','¡Bien!':'Nice!',
  '¡Victoria!':'Victory!','¡Meta!':'Finish!','¡Salto!':'Jump!','Antes':'Earlier','Un poco más':'Hold longer'
};
function pistaVisual(g,s,p,fondo,ancho,alto,calma,demo,seda){
  const ingles=window.KFJ?.en;"""),
  ("texto('META',z", "texto(ingles?'GOAL':'META',z"),
  ("texto(msg,cx,h*.22", "texto(ingles?(accionInglesTV[msg]||msg.replace('¡Viento!','Gust!')):msg,cx,h*.22"),
  ("texto('Récord ×'+p.mejor", "texto((ingles?'Best ×':'Récord ×')+p.mejor"),
  ("texto('Mantén al bajar · Suelta en oro',", "texto(window.KFJ?.en?'Hold downhill · Release on gold':'Mantén al bajar · Suelta en oro',"),
  ("texto(s.termino?'FIN':", "texto(s.termino?(window.KFJ?.en?'END':'FIN'):"))
