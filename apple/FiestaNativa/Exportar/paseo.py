"""Cambios exclusivos del paseo y las bifurcaciones de tvOS."""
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
    despues('  G.FZ_BALIZAS.montar(S);',
            '''
  if(!test&&!window.HORNO?.graba){
    G.FZ_HUELLAS?.prepararViaje(S);
    G.FZ_PASEO?.preparar(S);
  }'''),
    ('cur===acts.walk||cur===acts.run,spd/h,curvaTV,caidaTV,',
     '!!viaje||cur===acts.walk||cur===acts.run,spd/h,curvaTV,caidaTV,'),
    despues('const clear = routeLayer(at,opts,goals,goal,panel,wide);',
            '\n    const pasoTV=G.FZ_PASEO?.abrir(S,at,opts,guia?.salida,wide);'),
    ('finally { clear(); if (S) delete S.consultaMapa;',
     'finally { pasoTV?.(); clear(); if (S) delete S.consultaMapa;'),
    despues('if (j === marcada) return; marcada = j;',
            '\n    if(st.cruceTV)st.cruceTV.foco=j;'))
editar('fiesta-hakuryu',('mv<.12&&!viaje,false,0,0,0,local||compas','mv<.12&&!viaje,mv>.06,mv,0,0,local||compas'))
editar('fiesta-gente',
    ('const phase = t * 2.35,','const phase = t * 2.35 + .16*Math.sin(t*1.08),'),
    ('if (visita) m.rotation.y = visita.giro * .70;', '''const busca=(visita?.giro||0)*.70+.046*sw;
      m.rotation.y+=(busca-m.rotation.y)*(1-Math.exp(-dt*7));'''),
    ('let gesture = 10,', 'let vela=0, vaiven=0, gesture = 10,'),
    ('duration = .62 + Math.abs(to - from) * 1.1;', '''duration = .56 + Math.abs(to - from) * .93;
            m.userData.act('walk',duration);'''),
    ('const u = Math.max(0, (k - .12) / .88);','const u = Math.max(0, (k - .18) / .82);'),
    ('const yaw = k < 1 ? Math.sign(to - from) * Math.PI / 2 : visita?.giro || 0;',
     '''const peso=k<1?Math.min(1,k/.12,(1-k)/.16):0;
      const yaw=(visita?.giro||0)*(1-peso)+Math.sign(to-from)*1.54*peso;'''),
    ('um.rotation.set(-.12 - .11 * glance, m.rotation.y, -.09 + .13 * pulse(gesture, 1.5) + .20 * abre,',
     '''vela+=(m.rotation.y-vela)*(1-Math.exp(-dt*8));
        vaiven+=(peso*Math.sin(k*Math.PI*4)*.046-vaiven)*(1-Math.exp(-dt*13));
        um.rotation.set(-.12 - .11 * glance+vaiven, vela, -.09 + .13 * pulse(gesture, 1.5) + .20 * abre+.09*(vela-m.rotation.y),'''),
    ('m.userData.gaze = moving ? -.16 * pulse(wait, 1.2)',
     'const mira=moving ? -.16 * pulse(wait, 1.2)-.045+.025*Math.sin(wait*11)'),
    despues('+ .22 * pulse(wait % 6 - 2.5, 1.8);',
            '\n      m.userData.gaze=(m.userData.gaze||0)+(mira-(m.userData.gaze||0))*(1-Math.exp(-dt*11));'))
editar('fiesta-shibuya',
    ('moving = true; const e = q,','moving = true; const e = q-.13*Math.sin(2*Math.PI*q),'),
    ('p.ry = Math.atan2(nx - p.x, nz - p.z) || p.ry;', '''if(Math.abs(nx-p.x)+Math.abs(nz-p.z)>.00001){
            const dif=Math.atan2(nx-p.x,nz-p.z)-p.ry;
            p.ry+=Math.atan2(Math.sin(dif),Math.cos(dif))*(1-Math.exp(-Math.min(.1,t-(p.pulsoTV??t-.06))*13));
          }'''),
    ('const ph2 = t * 10 + p.ph, hop = moving ? Math.abs(Math.sin(ph2)) * .1 : 0, wob = moving ? Math.sin(ph2) * .16 : Math.sin(t * 1.4 + p.ph) * .035;',
     '''const lapso=Math.min(.1,Math.max(0,t-(p.pulsoTV??t)));p.pulsoTV=t;
      const paso=p.apoyoTV=(p.apoyoTV||0)+((moving?1:0)-(p.apoyoTV||0))*(1-Math.exp(-lapso*11));
      const ph2=t*(8.6+(k%7)*.32)+p.ph, hop=paso*Math.sin(ph2)**2*.085;
      const wob=Math.sin(ph2)*paso*.126+Math.sin(t*1.4+p.ph)*.035*(1-paso);'''),
    ('o3.rotation.set(moving ? .07 : 0, p.ry, wob,','o3.rotation.set(paso*(.065+.023*Math.sin(2*ph2-.6)), p.ry, wob,'))
editar('fiesta-nara',
    ('if (!D.g.parent) return; const c = D.cur', 'if (!D.g.parent||D.guiaTV) return; const c = D.cur'),
    ('const k = Math.min(1, dt * (D.ctl ? 9 : 3.2));','const k = 1-Math.exp(-dt*(D.ctl?10:3.6));'),
    ('Math.sin(t * 14) * .045','Math.sin(t*12+D.ph)*.035+Math.sin(t*6+D.ph)*.012'),
    ('Math.sin(t * 22) * .55','Math.sin(t*19+D.ph)*.47*Math.min(1,D.wag*6)'),
    ('const sq = Math.sin(k * Math.PI); D.g.rotation.x = (k < .5 ? -.25 : .2) * sq;',
     'D.g.rotation.x=-.175*Math.sin(2*Math.PI*k);'),
    ('if (cv && S && S.nara) putHerd();','''if (cv && S && S.nara && !st.dead) {
    putHerd();
    if(G.FZ_PASEO?.activo()){
      const guia=deer({s:.93});
      if(guia){guia.ctl=1;guia.guiaTV=true;guia.g.visible=false;guia.g.name='Sika · guía';
        s.add(guia.g);st.sikaTV={guia,H};}
    }
  }'''))

# Mantener la explicación completa de cada juego. En la cuenta, reconocer
# primero el gesto y luego el objetivo sin crear relojes ni tocar la física.
editar('fiesta-como',
    ('G.FZ_PRIMER_GESTO = M => {','G.FZ_PRIMER_GESTO = (M,cuenta=false) => {'),
    ('const id = keyOf(M), par = gestosMando[id] || gestos[id];',
     '''const id=keyOf(M), normal=gestosMando[id]||gestos[id];
    const muestra=G.FZ_PISTAS?.ejemplo(id,!!window.KFJ?.en);
    const par=(cuenta||!normal)&&muestra?muestra:normal;'''))
editar('fiesta',
    ('G.FZ_PRIMER_GESTO(G.FZ_CURM)', 'G.FZ_PRIMER_GESTO(G.FZ_CURM,true)'),
    despues('const face = drum.querySelector(\'b\'), lamps = drum.querySelectorAll(\'i\');',
            '\n  let pulsoTV=null;'),
    despues("    for (let n = short ? 1 : 3; n >= 0; n--) {",'''
      if(!short&&G.FZ_PASEO?.activo()&&(n===3||n===1)){
        const banda=drum.querySelector('.fz-gesto');
        if(banda){
          pulsoTV=pulsoTV||[banda.querySelector('strong'),banda.querySelector('span')];
          for(let j=0;j<2;j++)if(pulsoTV[j])pulsoTV[j].style.opacity=(j===0)===(n===3)?'1':'.78';
        }
      }'''))
editar('fiesta-arcade-sala',
    despues("  const guiaTV=G.FZ_PISTAS?.rotulo(G.FZ_PISTAS.perfiles['a:'+id]);",
            "\n  const practicaTV=G.FZ_PISTAS?.ejemplo('a:'+id,!!window.KFJ?.en);"),
    antes("        if(num!==ultimaCuenta){ultimaCuenta=num;suena(num>0?'cuenta':'ya');}",'''
        if(num!==ultimaCuenta&&num>0&&practicaTV&&!practica&&cuantos){
          $('.fxa-pista').textContent=practicaTV[num>=2?0:1];
        }
'''),
    ('if(vista.t>7||vista.fin)vista=simular(id,grupo,seed+1);',
     '''if(vista.t>7||vista.fin)vista=simular(id,grupo,seed+1);
          if(practicaTV&&cuantos&&!opciones.demo){
            const paso=Math.floor(trans/3)%2;
            if(paso!==ultimaPistaTV){ultimaPistaTV=paso;$('.fxa-pista').textContent=practicaTV[paso];}
          }'''),
    ('let modo=\'guia\',trans=0,','let ultimaPistaTV=-1,modo=\'guia\',trans=0,'))

editar('fiesta-aves',
    ('const burst = Math.sin(t * .45 + b.ph * 3) > .55 ? 1 : 0,',
     'const burst = ss(.42,.71,Math.sin(t*.45+b.ph*3)),'),
    ('(3.4 + b.flap * 1.4)', '(3.4 + b.flap * 1.4 + .16*Math.sin(b.ph))'),
    ('b.look, -b.bank * .6', 'b.look+.13*b.bank, -b.bank * .6'),
    ('const api = { root, set:', 'const deltaTV=new TH.Vector3(), cuelloTV=cur.n.slice();\n  const api = { root, set:'),
    ('const mv = new TH.Vector3().subVectors(root.position, prev);','const mv = deltaTV.subVectors(root.position, prev);'),
    ('let n = cur.n.slice(), hn = cur.hn,', 'for(let j=0;j<4;j++)cuelloTV[j]=cur.n[j];\n    let n = cuelloTV, hn = cur.hn,'),
    ('const jab = j > .78 ? Math.sin((j - .78) / .22 * PI) : 0;', 'const jab = j > .78 ? Math.sin((j-.78)/.22*PI)**2 : 0;'),
    ('hop = Math.max(0, Math.sin(c * PI * 2)) * .32;', 'hop = Math.max(0, Math.sin(c*PI*2))**2*.32;'),
    ('f += dt * 2 * PI * (fly > .5 ? 1.5 : 1.8);', 'f += dt*2*PI*(1.8-.3*fly+.035*Math.sin(t*.9+ph));'),
    ('flapPose(f, wfa * (fly > .5 ? 1 : .55),', 'flapPose(f, wfa * (.55+.45*fly),'),
    ('* wfa * (fly > .5 ? 1 : .6);', '* wfa * (.6+.4*fly);'))
editar('fiesta-mecanica',
    ('run = true; const r = 1.5; await st.tween(1100, (k) => { const a = a0 + k * Math.PI * 2.2,',
     '''run = true; const r = 1.5, desdeTV=fox.rotation.y;
    await st.tween(1260, (k) => {
      const u=k-.125*Math.sin(k*2*Math.PI);
      const a = a0 + u * Math.PI * 2.2,'''),
    ('fox.rotation.y = Math.atan2(nx - fox.position.x, nz - fox.position.z); fox.position.set(nx, at.y, nz);',
     '''const delta=-a-desdeTV;
      fox.rotation.y=desdeTV+Math.atan2(Math.sin(delta),Math.cos(delta))*ease(Math.min(1,k*6));
      fox.rotation.z=-.11*Math.sin(Math.PI*k)**2;
      fox.position.set(nx, at.y, nz);'''),
    ('      fox.rotation.x=0;', '      fox.rotation.x=fox.rotation.z=0;'))

# El anfitrión conserva la sincronización de la voz y la pose de sus gestos.
editar('tanuki-host',
    ('let miraAnterior, cambio=-1, direccion=0;', 'const posePaseoTV={};let miraAnterior, cambio=-1, direccion=0;'),
    ('const t = {}; for (const n in ch) t[n] = 0; t.ps = 1;', 'const t=posePaseoTV;for (const n in ch) t[n]=0;t.ps=1;'),
    despues('t.hy = yaw * .62; t.ty = yaw * .3; t.hx += pit; }', '''
    if(firma && expresivo && !C.freeze && !C.gest){
      const apoyoTV=Math.sin(now*1.23-.51)*(.6+.4*Math.cos(now*.83));
      t.tz+=.022*apoyoTV-.036*t.ty;
      t.cy-=.12*t.ty+.9*t.tz;
      t.cz+=.038*Math.sin(now*1.23-.92)+(C.talk?.024*Math.sin(now*2.7-.58):0);
    }'''))

# La mascota se inclina por la velocidad real de su compañero, incluso a 60 Hz.
editar('fiesta-cuentos',
    ('viaje.dot(derecha)*15', 'viaje.dot(derecha)*.5/Math.max(1/120,t)'),
    ('viaje.length()*15', 'viaje.length()*.5/Math.max(1/120,t)'),
    ('rabo.rotation.z=.14+.39*b+.13*marcha;', 'rabo.rotation.z=quieto?.14:.14+.35*sin(ritmo-.4)+.155*marcha+.10*festejo;'),
    ('ojos.scale.y=quieto?1:1-.94*Math.max(0,1-Math.abs(t%(3.2+.25*k)-1.92)/.106);',
     '''const parpadoTV=Math.max(0,1-Math.abs(t%(3.2+.25*k)-1.92)/.118);
    ojos.scale.y=quieto?1:1-.97*parpadoTV*parpadoTV*(3-2*parpadoTV);'''))
