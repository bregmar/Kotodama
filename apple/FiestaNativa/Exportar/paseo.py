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

# Viajeros de los eventos. Los tiempos de las pruebas, los premios y los
# destinos siguen bajo el control del tablero. El cambio es sólo de pose.
editar('fiesta-scene',
    ('if (m3) mk.userData.act(\'jump\', 1); const q = S.pl[v].obj.position,',
     'const q = S.pl[v].obj.position,'),
    (('const jump = (a, b, ms, h) => st.tween(ms, (k) => { mk.position.lerpVectors',
      '  await jump(from, q.clone()'),
     '''const mirarTV=from.clone(),quietoTV=!G.FZ_PASEO?.activo();
  const jump=(a,b,ms,h)=>{
    const inicial=mk.rotation.y,dx=b.x-a.x,dz=b.z-a.z;
    const rumbo=Math.atan2(dx,dz),delta=rumbo-inicial;
    const giro=Math.atan2(Math.sin(delta),Math.cos(delta));
    const dur=quietoTV?Math.min(470,ms):ms;
    if(m3&&!quietoTV)mk.userData.act('jump',dur/1000);
    return st.tween(dur,k=>{
      // Despegar después del giro. Al llegar se apoya antes de saludar.
      const u=Math.max(0,Math.min(1,(k-.13)/.73)),env=4*u*(1-u);
      const foco=k*k*(3-2*k),suelo=1-env,ara=Math.min(1,k/.24);
      mk.position.lerpVectors(a,b,quietoTV?foco:u);
      mk.position.y+=quietoTV?0:h*env;
      mk.rotation.y=inicial+giro*ara*ara*(3-2*ara);
      mk.rotation.x=quietoTV?0:.145*env*(2*u-1)+.077*suelo*Math.sin(k*Math.PI*3);
      mk.rotation.z=quietoTV?0:-.05*env*Math.sin(giro);
      mirarTV.lerpVectors(a,b,foco);
      mirarTV.y+=quietoTV?0:.36*h*Math.sin(Math.PI*k)**2;
      st.look(mirarTV,10,7);
    },u=>u);
  };
'''))
editar('fiesta-lago',
    ('const salto=suave?1:Math.sin(pi*k),lado=.64+salto*.91;',
     'const salto=suave?1:4*k*(1-k),lado=.64+salto*.91;'),
    ('pez.children[1].rotation.y=suave?0:.45*Math.sin(k*pi*6);',
     'pez.children[1].rotation.y=suave?0:(.46-.27*salto)*Math.sin(k*pi*6-.73);'),
    ('const q=peces[j],angulo=j*2*pi/3+t*1.47,dist=3.27-1.69*giro;',
     '''const q=peces[j],braceo=t*(7.4+.53*j)+j;
      const angulo=j*2*pi/3+t*1.47+.046*Math.sin(braceo*.45),dist=3.27-1.69*giro;'''),
    ('q.children[1].rotation.y=.49*Math.sin(8*t+j);',
     'q.children[1].rotation.y=(.36+.115*Math.cos(2*pi*u))*Math.sin(braceo-.57);'))
editar('fiesta-horizonte',
    ('b.cola.rotation.z=.25+.38*sin(reloj*1.65);',
     '''b.cola.rotation.z=.25+.33*sin(reloj*1.65-.79);
        b.cola.rotation.y=.068*sin(reloj*.96-.52);'''),
    ('cola.rotation.z=.35*sin(t*2.74)+.25;',
     '''const impulsoTV=t*2.74+.24*sin(t*1.37);
      cola.rotation.z=.25+.31*sin(impulsoTV-.69);
      cola.rotation.y=.068*sin(t*1.55-.92);'''),
    ('aletas.forEach((f,j)=>f.rotation.x=(j?-1:1)*(.34+.31*sin(t*1.91+j*.55)));',
     '''for(let j=0;j<2;j++){
        aletas[j].rotation.x=(j?-1:1)*(.34+.27*sin(t*1.91+j*.26)+.042*cos(impulsoTV));
      }'''),
    ('const ala=.32+.62*sin(t*4.4+j*.74);',
     '''const aleteo=t*4.4+j*.74;
        const ala=.18+(.46+.24*cos(.97*t+j))*sin(aleteo+.18*cos(aleteo));'''),
    ('const v=t*3.28+num;', '''const v=t*(3.12+.13*num)+num;
    const faseTV=t*(11.65+.45*num)+num*.85, apoyoTV=paso*sin(faseTV);'''),
    ('cabeza.position.y=1.11+.041*sin(v)+.084*paso;',
     '''raiz.rotation.z=.042*apoyoTV;
    cabeza.position.y=1.11+.038*sin(v)+paso*(.03+.044*sin(faseTV-.31)**2);'''),
    ('piernas.forEach((pie,i)=>pie.rotation.x=(i?-1:1)*paso*.96*sin(t*13));',
     '''for(let i=0;i<piernas.length;i++){
      const signo=i?-1:1,pie=piernas[i];
      pie.rotation.x=signo*.69*apoyoTV;
      pie.position.y=.265+.072*paso*Math.max(0,signo*cos(faseTV))**2;
    }'''),
    ('cola.rotation.set(-.34-.28*sin(v),.23*sin(v*.71),-.074+.32*cos(v*.79));',
     '''cola.rotation.set(-.34-.28*sin(v-.57),.23*sin(v*.71)-.092*apoyoTV,
      -.074+.32*cos(v*.79)+.108*paso*sin(faseTV-.89));'''))
editar('fiesta-cielo',
    ('v.rotation.set(.12,-.45+.57*m,.32);',
     '''v.rotation.set(.12-.14*sin(PI*m),-.45+.57*m,.21+.11*cos(PI*m));'''),
    ('alas[0].rotation.x=.56*sin(t*11);',
     'alas[0].rotation.x=calma?.12:(.61-.26*m)*sin(t*11+.3*sin(PI*m));'))
editar('fiesta-miyajima',
    ('g.userData.volar=t=>a.forEach((o,i)=>o.rotation.z=(i?1:-1)*.55*sin(t*4.2));',
     '''g.userData.volar=t=>{
    const ciclo=t*4.2, batir=(.41+.135*cos(t*1.25))*sin(ciclo+.21*cos(ciclo));
    a[0].rotation.z=-batir;a[1].rotation.z=batir;
    g.rotation.x=.059*sin(ciclo-.87);g.rotation.z=.067*sin(t*1.15);
  };'''))
editar('fiesta-mareas',
    ('cola.rotation.z=.145*sin(t*2.74);','cola.rotation.z=.145*sin(t*2.74-.7)-.045*vuelo;'),
    ('cola.rotation.y=.265*sin(t*2.1);','cola.rotation.y=.237*sin(t*2.1-.94)-.074*l;'),
    ('gestos(t);g.position.set(x,y+.053*sin(3.4*t),z);',
     '''const cicloTV=t*(3.12+.221*tipo)+tipo;
    gestos(t);g.position.set(x,y+.053*sin(cicloTV),z);'''),
    ('alas.forEach((ala,j)=>{ala.rotation.z=(j?1:-1)*(.28*sin(t*12.9)+salto*.234);});',
     '''for(let j=0;j<alas.length;j++){
      alas[j].rotation.z=(j?1:-1)*((.22+.067*cos(cicloTV))*sin(t*12.9+tipo)+salto*.234);
    }'''))
editar('fiesta-bosque-nara',
    ('const h=t+indice*2.71;',
     'const h=t+indice*2.71+.157*sin(.715*t+indice*1.37);'),
    ('const resopla=sin(h*12.2)*suave((cos(h*1.12)-.72)/.22);',
     '''const resopla=sin(h*12.2)*suave((cos(h*1.12)-.72)/.22);
    objeto.rotation.z=.012*sin(1.6*h-.6)-.018*baja;'''),
    ('giro.value[0]=Math.atan2(hacia-x,9.6)*.34+sin(h*.93)*.065;',
     '''giro.value[0]=Math.atan2(hacia-x,9.6)*(.37-.13*baja)+sin(h*.93)*.065;'''))
editar('fiesta-paisaje2',
    ('B.forEach(b => { const f = Math.sin(t * 5 + b.userData.ph) * .55; b.userData.wl.rotation.z = f; b.userData.wr.rotation.z = -f; });',
     '''for(let i=0;i<B.length;i++){
      const b=B[i],ciclo=t*5+b.userData.ph;
      const vuelo=.55+.43*Math.sin(.91*t+.63*i);
      const f=Math.sin(ciclo+.17*Math.sin(ciclo))*.55*vuelo;
      b.userData.wl.rotation.z=f;b.userData.wr.rotation.z=-f;
      b.rotation.x=.056*vuelo*Math.sin(ciclo-.88);
    }'''))
editar('fiesta-estrella',
    ('const fl = Math.sin(tc * 11); wl.rotation.z = -fl * .55; wr.rotation.z = fl * .55; tails.forEach((t, j) => t.rotation.z = Math.sin(tc * 5 + j) * .12);',
     '''const fl = Math.sin(tc*11+.27*Math.sin(tc*3))*(.56+.38*Math.cos(3.2*tc));
        wl.rotation.z=-fl*.55;wr.rotation.z=fl*.55;
        for(let j=0;j<tails.length;j++)tails[j].rotation.z=Math.sin(tc*5-j*.45)*.12+.046*fl;'''))
editar('fiesta-fx',
    ('const latido = .5 + .5*Math.sin(t*22 + ph);',
     '''const latido = .5 + .5*Math.sin(t*22 + ph+.48*vuelo);
      b.rotation.z=calma?0:.13*Math.sin(a*1.3)-.08*susto;
      b.rotation.x=calma?0:.112*Math.cos(t*2.2+ph);'''),
    ('b.rotation.x = .19*impulso;',
     'b.rotation.x = .19*impulso; b.rotation.z=calma?0:.082*impulso*Math.sin(giro);'),
    ('const ang = calma ? .18 : .12 + .34*Math.sin(t*36 + ph);',
     'const ang=calma?.18:.12+(.239+.124*impulso)*Math.sin(t*36+ph);'))

# La malla cuantizada de Nara tiene el lomo oblicuo en planta. Las patas
# delanteras están en (-.08,.02) y las traseras cerca de (.23,-.14).
# Las dos parejas se pliegan alrededor de ejes locales distintos. El peso
# cae a cero bajo el pecho. No hay que copiar vértices desde JavaScript.
editar('fiesta-nara',
    ('uniform float uBow, uYaw, uTilt, uTail;', '''uniform float uBow, uYaw, uTilt, uTail;
uniform vec4 cvPaso;'''),
    ('float cvHW(vec3 p){ return smoothstep(.37, .53, p.y); }',
     '''float cvHW(vec3 p){ return smoothstep(.37, .53, p.y)*(1.-smoothstep(.19,.32,p.x)*(1.-smoothstep(.58,.73,p.y))); }
float cvFront(vec3 p){return 1.-smoothstep(.005,.16,p.x-.52*p.z);}
mat3 cvPatas(vec3 p){
  float w=1.-smoothstep(.13,.305,p.y);
  float ang=w*mix(cvPaso.y,cvPaso.x,cvFront(p));
  return cvRZ(ang*.86)*cvRX(ang*.51);
}
mat3 cvOrejas(vec3 p){
  float w=smoothstep(.696,.85,p.y);
  return cvRZ(w*(smoothstep(.265,.362,-p.x)*cvPaso.z+smoothstep(.122,.24,p.x)*cvPaso.w));
}'''),
    ("'ciervo-peluche-1'","'ciervo-peluche-tv-2'"),
    ('uTail: { value: 0 }','uTail: { value: 0 }, cvPaso:{value:[0,0,0,0]}'),
    ('cvHead(cvHW(position)) * vec3(normal)', 'cvHead(cvHW(position)) * cvOrejas(position) * cvPatas(position) * vec3(normal)'),
    ('vec3 transformed = cvNeck + cvHead(cvHW(position)) * (position - cvNeck);',
     r'''vec3 cvEje=mix(vec3(.23,.265,-.14),vec3(-.08,.265,.02),cvFront(position));\nvec3 cvPie=cvEje+cvPatas(position)*(position-cvEje);\nvec3 cvOido=vec3(-.08,.736,.04);\nvec3 cvPunto=cvOido+cvOrejas(position)*(cvPie-cvOido);\nvec3 transformed = cvNeck + cvHead(cvHW(position)) * (cvPunto - cvNeck);'''),
    despues('D.u.uTail.value = tail;', '''
    const pie=D.u.cvPaso.value;
    pie[2]=.052*Math.sin(t*3.22+D.ph)+.13*Math.max(0,Math.cos(t*1.73+D.ph))**9;
    pie[3]=-.043*Math.sin(t*3.11+D.ph)-.12*Math.max(0,Math.cos(t*1.73+D.ph-.46))**8;'''),
    ('lerp(yA, to.y, k) + Math.sin(k * Math.PI) * h','lerp(yA, to.y, ease(k)) + G.FZ_PASEO.salto(k)*h'),
    ('D.g.rotation.x=-.175*Math.sin(2*Math.PI*k);',
     '''D.g.rotation.x=G.FZ_PASEO.cabeceo(k);
    G.FZ_PASEO?.patas(D,k);'''),
    ('}).then(() => { D.g.rotation.x = 0; }); };',
     '}).then(() => { D.g.rotation.x = 0; G.FZ_PASEO?.patas(D,0); }); };'))

# La trama de pelo conserva el color base incluso a contraluz.
editar('fiesta-look',
    ("kind === 3 ? '.57' : '.72'", "kind === 3 ? '.37' : '.72'"),
    ('felpa*(.14+.16*plumon)', 'felpa*(.082+.109*plumon)'),
    ('felpa*(.06+.20*(1.-raiz))+.26*halo','felpa*(.045+.13*(1.-raiz))+.072*halo'),
    ('uRim*.12*felpa','uRim*.071*felpa'),
    ("kind === 3 ? '.66' : '.75'", "kind === 3 ? '.59' : '.75'"))
editar('fiesta-zancada',
    ('return .069*Math.sin(impulso*Math.PI)**2+.014*Math.sin(2*t*Math.PI)**2;',
     'return .025*Math.sin(impulso*Math.PI)**2+.007*Math.sin(2*t*Math.PI)**2;'))

# El ritmo se actualiza sobre el clip activo. Reiniciarlo cortaría la zancada.
editar('fiesta',
    antes('    blendStep(dt);', '''    if(g.userData.tiroTV!=null && cur===acts.run && cur)
      cur.timeScale+=(g.userData.tiroTV-cur.timeScale)*(1-Math.exp(-dt*15));
'''))
editar('fiesta-gente',
    ('const w = k > 0 ? \'run\' : \'idle\';', '''const w = k > .01 ? 'run' : 'idle';
    m.userData.tiroTV=w==='run'?.54+.69*k:null;
    m.userData.noFace=true;U.tiro=k;'''),
    ("w === 'run' ? 1.25 : 1", "w === 'run' ? m.userData.tiroTV : 1"),
    ('const moving = U.st === \'run\';', '''const moving = U.st === 'run';
      const peso=(U.tiro||0);
      m.rotation.x+=(.098*peso-m.rotation.x)*(1-Math.exp(-dt*10));
      m.rotation.z+=(-.038*(U.curva||0)*peso-m.rotation.z)*(1-Math.exp(-dt*9));'''))

# Cada compra tiene su propia fecha, incluso tras guardar y reabrir.
# Sin compra no se inicia ni la escena ni el seguimiento de esa mascota.
editar('fiesta-cuentos',
    despues('function especie(p,e){','\n  if(e.abre)return e.comida;'),
    ('const sale=s=>Math.min(6,s.rounds-1);','const sale=(s,e)=>e?.abre||Math.min(6,s.rounds-1);'),
    ('const cupo=s=>s.rounds>=15?2:1;', '''const cupo=(s,e)=>e?.abre?2:s.rounds>=15?2:1;
const descanso=e=>e.abre?2:6;'''),
    ('const reglaTV=s=>cupo(s)===1?', """const reglaTV=(s,e)=>e?.abre?textoTV(
    'Hasta dos ayudas. Descansa una ronda entre ellas.',
    'Up to two boosts. Your buddy rests one round between boosts.'):cupo(s)===1?"""),
    ("+reglaTV(s)+'</small>'","+reglaTV(s,grupo[0])+'</small>'"),
    ('const regla=reglaTV(s);','const regla=reglaTV(s,jugadores[0]);'),
    (('async function nido(A,c){','function cuna(A,jugadores,regla){'),'''function disponible(s,i){
  return activo(s)&&vivo(s)&&!!s.pl[i]&&s.round<s.rounds&&
    !camada(s.mec.cuentos).some(e=>e.i===i);
}
function comprar(s,i,k){
  if(!Number.isInteger(k)||k<0||k>2||!disponible(s,i))return false;
  const p=s.pl[i];
  if(!(p.f>=1))return false;
  const c=s.mec.cuentos||={dias:agenda(s.rounds,s.bi,s.mec.feria?.agenda)};
  const e={i,comida:k,tipo:k,fase:0,solo:false,abre:s.round+1};
  c.remota=s.pl.some(j=>j.dev!=null);
  if(c.nido)(c.otros||=[]).push(e);
  else{c.nido=e;c.otros=[];}
  p.f--;p.sx.spent=(p.sx.spent||0)+1;
  montar(s,i);
  return true;
}
async function tienda(s,i){
  const T=textoTV;
  const variedades=[T('Coral','Coral'),T('Turquesa','Turquoise'),T('Ámbar','Amber')];
  while(disponible(s,i)){
    const hasta=s.round+3<=s.rounds?T('Hasta dos ayudas. Descansa una ronda entre ellas.',
      'Up to two boosts. One round of rest between boosts.'):T('Queda tiempo para una ayuda.','Time for one boost.');
    const elegir=await new Promise(res=>{
      const o=G.FZK.ovl('<div class="nidoCompra"><h2>'+T('Elige un huevo','Choose an egg')+
        '</h2><p>'+T('1 moneda · Nace en la ronda ','1 coin · Hatches in round ')+(s.round+1)+'</p>'+
        nombres.map((n,k)=>'<button class="btn criaTV" style="left:'+(38+k*349)+'px;border-color:'+color[k]+'" data-cria="'+k+'">'+
          retrato(k,true)+'<b>'+n+' · '+variedades[k]+'</b><span>'+donTV(k)+'</span></button>').join('')+
        '<div>'+hasta+'</div><button id="out" class="btn ghost">'+T('Volver a la tienda','Back to shop')+'</button></div>','fz-encuentro');
      const salir=k=>{o.remove();res(k);};
      o.querySelector('#out').onclick=()=>salir(-1);
      o.querySelectorAll('[data-cria]').forEach(b=>b.onclick=()=>salir(+b.dataset.cria));
    });
    if(elegir<0||!disponible(s,i))return false;
    const si=await new Promise(res=>{
      const o=G.FZK.ovl('<div class="modal center fz-ask confirmaHuevo">'+retrato(elegir,true)+
        '<h3>'+nombres[elegir]+' · '+T('1 moneda','1 coin')+'</h3><p>'+donTV(elegir)+'</p>'+
        '<button id="no" class="btn ghost">'+T('Volver','Back')+'</button> <button id="yes" class="btn">'+
        T('Comprar','Buy')+'</button></div>','fz-encuentro');
      const salir=k=>{o.remove();res(k);};
      o.querySelector('#no').onclick=()=>salir(false);
      o.querySelector('#yes').onclick=()=>salir(true);
    });
    if(si)return comprar(s,i,elegir);
  }
  return false;
}
// Revelación en el mismo contexto del tablero.
'''),
    ('pendientes=camada(c).filter(e=>!e.solo&&e.fase!==2);','pendientes=camada(c).filter(e=>!e.solo&&e.fase!==2&&s.round>=sale(s,e));'),
    ('  if(s.round>=sale(s)){','  {'),
    (('  }else if(s.round>=3&&pendientes.some(e=>!e.fase)){','const energia='),'  }\n}\n'),
    ('s.round>=sale(s)&&(e.usos||0)<cupo(s)&&(!e.ultima||s.round-e.ultima>=6)',
     's.round<=s.rounds&&s.round>=sale(s,e)&&(e.usos||0)<cupo(s,e)&&(!e.ultima||s.round-e.ultima>=descanso(e))'),
    ('faltan=cupo(s)-(e.usos||0);','faltan=cupo(s,e)-(e.usos||0);'),
    ('e.ultima+6>s.rounds','e.ultima+descanso(e)>s.rounds'),
    ('(e.ultima+6);','(e.ultima+descanso(e));'),
    ("s.round<sale(s)?textoTV('Desde la ronda ','From round ')+sale(s)","s.round<sale(s,e)?textoTV('Desde la ronda ','From round ')+sale(s,e)"),
    ("'Your egg hatches in round ')+sale(s)","'Your egg hatches in round ')+sale(s,e)"),
    ('    await nido(A,c);if(!vivo(s))return;',''),
    ('G.FZ_CUENTOS={pasoExtra,','G.FZ_CUENTOS={disponible,comprar,tienda,pasoExtra,'))
editar('fiesta',
    antes('  if (p.items.length >= 3 && !HJ)', '''  const huevos=G.FZ_CUENTOS?.disponible?.(S,i);
'''),
    ('if (p.items.length >= 3 && !HJ)', 'if (p.items.length >= 3 && !HJ && !huevos)'),
    despues('    const L = cpuLv(i), presupuesto = G.FZ_ECONOMIA.disponible(S,p);','''
    if(huevos&&presupuesto>=1&&Math.random()<.21&&G.FZ_CUENTOS.comprar(S,i,ri(3))){
      sfx.coin(1);hud();
      await banner(esc(p.name)+(window.KFJ?.en?' bought an egg':' compró un huevo'),1400);
      return;
    }'''),
    ('while (p.items.length < 3 || (HJ && HJ.canBuy(S, p)))','while (p.items.length < 3 || huevos || (HJ && HJ.canBuy(S, p)))'),
    ('<div class="fz-wallet"><span><i class="fz-coin"></i> <b>','''<div class="fz-wallet">${huevos?'<button class="btn nidoPuesto" data-it="nido" '+(p.f<1?'disabled':'')+'>'+(window.KFJ?.en?'Eggs · 1 coin':'Huevos · 1 moneda')+'</button>':''}<span><i class="fz-coin"></i> <b>'''),
    antes("const it = r === 'hoju' ? HJ.info(S) : IT[r];",'''if(r==='nido'){
      o.remove();
      const partida=S,ok=await G.FZ_CUENTOS.tienda(S,i);
      if(S!==partida||S.st.dead)return;
      if(!ok)continue;
      sfx.coin(1);hud();if(TN)TN.thanks();
      await banner('<b>'+(window.KFJ?.en?'Egg purchased!':'¡Huevo comprado!')+'</b>'+G.FZ_CUENTOS.pista(S,i),2100,'gold nb');
      return;
    }
    '''))

# La mano de Shafu mide poco más de seis centímetros. La empuñadura
# sigue el punto de agarre exacto sin alargar huesos ni rehacer geometría.
editar('fiesta-gente',
    antes('    let wait = 0, running = false;', '''    const manos=(U.varasTV||[]).map(v=>{
      const lado=v.x>0?'Left':'Right';
      return {v,apoyo:new TH.Quaternion(),codo:new TH.Quaternion(),brazo:m.getObjectByName(lado+'Arm'),ante:m.getObjectByName(lado+'ForeArm'),
        palma:m.getObjectByName(lado+'Hand')};
    }).filter(o=>o.brazo&&o.ante&&o.palma);
    const a=new TH.Vector3(),b=new TH.Vector3(),c=new TH.Vector3(),eje=new TH.Vector3();
    const dir=new TH.Vector3(),q=new TH.Quaternion(),giro=new TH.Quaternion();
    function apuntar(hueso,desde,hasta,meta){
      // Cadena de dos eslabones en el espacio de su padre.
      hueso.parent.getWorldQuaternion(q).invert();
      dir.subVectors(hasta,desde).normalize().applyQuaternion(q);
      eje.subVectors(meta,desde).normalize().applyQuaternion(q);
      giro.setFromUnitVectors(dir,eje);
      hueso.quaternion.premultiply(giro);
    }
    function tirar({v,brazo,ante,palma,apoyo,codo}){
      // Codo abierto hacia atrás. No se fuerza la muñeca fuera de su alcance.
      const carro=g.parent;
      brazo.getWorldPosition(a);ante.getWorldPosition(b);
      c.set(.282*v.x,.581,.018);g.localToWorld(c);
      apuntar(brazo,a,b,c);
      ante.getWorldPosition(a);palma.getWorldPosition(b);
      c.set(.363*v.x,.555,.149);g.localToWorld(c);
      apuntar(ante,a,b,c);
      apoyo.copy(brazo.quaternion);codo.copy(ante.quaternion);
      palma.getWorldPosition(c);carro.worldToLocal(c);
      const dx=c.x-v.x*.365,dy=c.y-1.077,dz=c.z-.32;
      const largo=Math.hypot(dx,dy,dz);
      if(!(largo>.2))return;
      const h=.118/largo;
      v.cap.position.set(c.x+h*dx,c.y+h*dy,c.z+h*dz);
      v.sh.position.set((v.cap.position.x+v.x*.365)*.5,(v.cap.position.y+1.077)*.5,(v.cap.position.z+.32)*.5);
      v.sh.scale.y=(largo+.118)/2.6;
      dir.set(0,1,0);eje.set(dx,dy,dz).normalize();
      v.sh.quaternion.setFromUnitVectors(dir,eje);
    }
    let esperaTV=1;
'''),
    antes('      wait = moving !== running ? 0 : wait + dt;', '''      esperaTV+=dt;
      if(g.visible&&g.parent?.visible){
        if(moving||running||esperaTV>=.083){
          for(const mano of manos)tirar(mano);
          esperaTV=0;
        }else for(const mano of manos){
          mano.brazo.quaternion.copy(mano.apoyo);mano.ante.quaternion.copy(mano.codo);
        }
      }
'''))

# Pasos y vuelos. El reloj del viaje gobierna el suelo y el actor. Ninguna
# de las compensaciones cambia la altura de la casilla ni la cámara.
editar('fiesta',
    despues("PJW = false; PJK = null; if (CA) CA.morph();",
        "\n  const batirTV=k==='tengu'&&G.FZ_LATIDOS?.alas(m);"),
    despues('    apoyo?.(dt, active);', """
    if(batirTV)batirTV(vidaTV);
    if(ficha.ride && vidaTV && !ficha.viajeCalmo)pv.position.y=h*vidaTV.flex;"""),
    ('cl.position.y += .038 * ch * v.aire;',"""const aireTV=o.userData.latidoTV;
      cl.position.y += ch*(aireTV?.vuelo ? aireTV.flex : .038*v.aire);"""))
editar('fiesta-anim',
    ('    const cuerpo = peso * (.135 * v + .10 * empuje - .185 * parar + .205 * recoge -',
     """    const sello=G.FZ_LATIDOS?.estilo?.[id];
    pose.arranqueTV=empuje-.64*parar;
    const cuerpo = peso * ((sello?.[3] ? .046 : .014) * v + .087 * empuje - .112 * parar + .205 * recoge -"""),
    ('    const inclina=vaiven*DEG*peso*(apoyo+.17*Math.sin(fase-.42));',
     """    const bancoTV=vidaTV?.banco||0;
    const inclina=vaiven*DEG*peso*(apoyo+.17*Math.sin(fase-.42))+bancoTV;"""),
    ('|| Math.abs(pecheraTV)>.0001)) {','|| Math.abs(pecheraTV)>.0001 || Math.abs(bancoTV)>.0001)) {'),
    ('pecho.altura,-.78*inclina)',
     'pecho.altura,-.78*inclina+.31*(vidaTV?.cadera||0))'),
    antes('      pieza.giro += (meta - pieza.giro)',"""      if (vidaTV?.vuelo && (id==='grulla'||id==='fenix')) {
        // A estas dos aves las plumas les nacen del brazo. El antebrazo
        // continúa el gesto del hombro un instante después de la batida.
        meta-=(flexion?.25:.98)*vidaTV.aleteo;
      }
"""))
editar('fiesta-zancada',
    antes('    if (!dt || g.userData.ride || g.userData.post) {',"""    g.userData.apoyoTV=0;
"""),
    ('    despues=pv.position.x=antes+h*(.013-.006*correr)*apoyo;',"""    // Desplazamiento pequeño y solidario con las piernas y los pies.
    // El contacto ya medido por plantar corrige el exceso de deslizamiento.
    const estiloTV=g.userData.latidoTV?.estilo;
    const apoyoTV=.67*apoyo+.33*cargaIzq*peso;
    if(!sentado&&!saludo)g.userData.apoyoTV=apoyoTV;
    const cintura=estiloTV&&!sentado&&!saludo?estiloTV[2]*.19*(1-.38*correr)*apoyoTV:0;
    despues=pv.position.x=antes+h*((.013-.006*correr)*apoyo+cintura);"""))
editar('fiesta-hakuryu',
    despues('const viaje = g.userData.viaje?.tick(dt);','\n      g.userData.viajeActivo=viaje;'),
    ('-.54 * delta + (viaje?.banco || 0)','-.54 * delta + (viaje?.banco || 0)+(vidaTV?.banco||0)'),
    ('tgt.y+=h*(reaccionTV?.alto||0)*.74;', 'tgt.y+=h*((reaccionTV?.alto||0)*.74+(vidaTV?.flex||0));'))

# Se reutilizan el uniforme que ya dobla el césped y la malla de hojas de
# cada jardín. Proyectar el aire sobre el suelo, no sobre el techo de la nube.
editar('fiesta-cesped',
    ('o.userData.flyer || o.userData.ride || !(dt > 0) || dt > .2',
     'st.ahorro || st.rescate || st.neo || o.userData.pasajeroTV!=null || !(dt > 0) || dt > .2'),
    antes('    x = p.x; z = p.z;',"""    const u=o.userData, aire=u.latidoTV, vuela=u.ride||u.flyer;
    if(vuela&&!aire?.vuelo){previo=null;paso[3]=0;return;}
    const rasante=p.y-(u.ride?1.15:0);
"""),
    ('Math.abs(p.y - paso[1])','Math.abs(rasante - paso[1])'),
    ('paso[0] = x; paso[1] = p.y;', 'paso[0] = x; paso[1] = rasante;'),
    ('k; paso[1] = p.y;', 'k; paso[1] = rasante;'),
    ('const fuerza = Math.min(1, d / (dt * 3));',
    """const fuerza = Math.min(1, d / (dt * 3))*(vuela ?
        .18+.98*aire.brisa : .65+.51*(aire?.brisa||0));"""))
editar('fiesta-fx',
    ('st.upd.push((t, dt) => { P.forEach((p, k) => { p.y -= p.v * dt;',
    """st.upd.push((t, dt) => {
    const aire=st.soploTV, fuerza=aire && aire.t>0 && !st.ahorro && !st.neo && !st.rescate &&
      st.s===aire.tabla && !G.FZ_CURM ? aire.f*aire.t : 0;
    P.forEach((p, k) => { p.y -= p.v * dt;"""),
    ('o.position.set(p.x, p.y, p.z); o.rotation.set(t * p.s + p.w, t * p.s * .7, t * p.s * .5);',
    """let dx=0,dz=0,sube=0;
      if(fuerza && p.y<aire.y+2.4 && p.y>aire.y-.38){
        const x=p.x-aire.x,z=p.z-aire.z,r=x*x+z*z;
        if(r<7.84){
          const v=fuerza*(1-r/7.84)**2*(1-Math.abs(p.y-aire.y)/2.4);
          dx=v*(.69*x+.31*z);dz=v*(.69*z-.31*x);
          sube=v*(aire.vuela?.19*r-.46:.38);
        }
      }
      o.position.set(p.x+dx, p.y+sube, p.z+dz); o.rotation.set(t * p.s + p.w + dx, t * p.s * .7, t * p.s * .5+dz);"""))

# Piezas que deben conservar su forma al celebrar, y contactos de las manos.
editar('fiesta',
    despues("const batirTV=k==='tengu'&&G.FZ_LATIDOS?.alas(m);",
            "\n  const detalleTV=G.FZ_LATIDOS?.articulacion?.(m,k);\n "),
    despues('    if(batirTV)batirTV(vidaTV);',"""
    detalleTV?.(vidaTV);
    G.FZ_LATIDOS?.joya?.(g,vidaTV,!!viaje&&!ENMINI&&!ficha.post&&!ficha.hold);"""))
editar('fiesta-look',
    ('function broche(k, m) {','function broche(k, m, actor) {'),
    ('if (model) broche(k,model);','if (model) broche(k,model,obj);'),
    antes("  if (k==='neko') {\n    // Lazo", "  let corte=0;\n"),
    antes('    part(ring,gold,0,-19,35,16,18,14);','    corte=indices.length;\n'),
    ('  bone.add(pin);',"""  const colgar=(pieza,y,z)=>{
    const eje=new TH.Group();
    eje.position.set(0,y,z).applyMatrix4(transform);
    pieza.position.copy(eje.position).multiplyScalar(-1);
    eje.add(pieza);bone.add(eje);actor.userData.insigniaTV=eje;
  };
  if(corte){
    // El lazo sigue cosido a la ropa. El cascabel oscila desde su anilla.
    const aro=art.clone();aro.setIndex(indices.slice(corte));art.setIndex(indices.slice(0,corte));
    const cascabel=new TH.Mesh(aro,pin.material);
    cascabel.name='Suzu';cascabel.frustumCulled=false;
    bone.add(pin);colgar(cascabel,-5,35);
  }else colgar(pin,37,0);"""))
editar('caras',
    ('const mover=(dt,izq,der,pena,sonrisa,habla,abrazo=0)=>{',
     'const mover=(dt,izq,der,pena,sonrisa,habla,abrazo=0,aire=0)=>{'),
    ('(eleva-.083*recoge)*u*u','(eleva-.083*recoge+.024*aire*(inferior?.76:1))*u*u'),
    ('W[jaw],encuentro?.abrazo ? encuentro.lado*encuentro.abrazo : 0);',
     'W[jaw],encuentro?.abrazo ? encuentro.lado*encuentro.abrazo : 0,vidaTV?.muelle||0);'))
editar('fiesta-hakuryu',
    ('arco+vibrisa+lado*contrapunto+oscilacion',
     'arco+vibrisa+lado*contrapunto+oscilacion+.093*(g.userData.latidoTV?.muelle||0)'))
editar('fiesta-anim',
    antes('      pieza.giro += (meta - pieza.giro)',"""      // El pepino forma parte del puño derecho. Levantar el brazo
      // como una pieza rígida sin apartar los dedos de su empuñadura.
      if(vidaTV && !ficha.post&&!recibe&&!listo&&!habla&&!ficha.hold){
        if(id==='kappa'&&b.name.startsWith('Right'))
          meta+=(flexion?.074:-.24)*vidaTV.saludo;
        if(id==='neko')meta+=(flexion?.17:.057)*vidaTV.saludo;
        if(id==='buda')meta+=pausa*(flexion?.137:.055)*(vidaTV.saludo+.31*vidaTV.muelle);
        if(id==='tengu'||id==='monje'||id==='samurai')
          meta+=pausa*(flexion?.064:-.08)*(vidaTV.muelle+lado*vidaTV.saludo);
      }
"""))

# Dos apoyos, contrapeso, codo y salida. La carga rota el pecho sin girar
# el pie plantado. Desfase hombro/antebrazo, conservando la pose de contacto
# a los 0,55 y el límite de codo de cada modelo.
editar('fiesta-anim',
    antes('  const mano = tipo === \'abanico\' ? 1 : guia, dos = tipo === \'vuelo\';',
    """  const recogeTV=curva(.034,.246)-curva(.30,.455);
  const cargaTV=curva(.058,.288)-curva(.321,.53);
  const contraTV=curva(.52,.64)-curva(.69,.902);
  const pliegaTV=curva(.09,.29)-curva(.36,.534);
"""),
    antes("    Hips: q('y', mano * (-.2 * carga", """    Spine: q('z', mano * (dos?.53:1) * (-.153*cargaTV+.049*contraTV-.025*caida))
      .multiply(q('x',.108*recogeTV-.031*alto+.064*caida))
      .multiply(q('y',mano*(.147*cargaTV-.062*contraTV))),
"""),
    ("q('z', -mano * .07 * alto)", "q('z', mano*(.067*cargaTV-.07*alto))"),
    ('pega ? -63 - 6 * carga + (120 + ajuste[0])', 'pega ? -63 - 6 * carga + 9*recogeTV + (120 + ajuste[0])'),
    ('pega ? -56 + 96 * carga * (1 - sube)', 'pega ? -56 + 96 * carga * (1 - sube) + (dos?7:16)*pliegaTV'),
    ('27 + 46 * carga * (1 - sube)', '27 + 46 * carga * (1 - sube) - 8*recogeTV'))
editar('fiesta',
    ('await st.tween(puno ? 150 : 130, k => {','await st.tween(puno ? 227 : 178, k => {'),
    ('if (puno) o.userData.golpe(GL.salto * k);', '''if (puno) o.userData.golpe(GL.salto * k);
      else o.rotation.z=banco-.088*gesto*k;'''),
    ('o.rotation.z = banco - gesto * .057 * dx * arco;',
     'o.rotation.z = banco - gesto * (.057 * dx * arco+(puno?0:.088*(1-u)));'),
    ('if (puno) o.userData.golpe(GL.salto + (GL.toca - GL.salto) * k);',
     'if (puno) o.userData.golpe(GL.salto + (GL.toca - GL.salto) * k);\n      else o.userData.ataqueTV=4*k*(1-k);'),
    ('delete u.compasDado;delete u.dadoTV;', 'delete u.compasDado;delete u.dadoTV;delete u.ataqueTV;'))
editar('fiesta-hakuryu',
    ('ang[l][1] = Math.sin(u - 1.3 + giro)', 'ang[l][1] = (hind?0:.29)*(g.userData.ataqueTV||0)+Math.sin(u - 1.3 + giro)'))

# Las luces usan la sombra del tablero. El jardín reutiliza la tanda de
# hojas y la bandada del estanque, sin temporizadores ni bucles adicionales.
editar('fiesta-scene2',
    despues('gl.position.set(x, n.y + 1.9, z); s.add(gl);',
            ' (s.userData.farolesTV||=[]).push(gl);'),
    ('s.add(LM.mesh({ flatShading: false, emissive: 0xff5a20, emissiveIntensity: .9, roughness: .5, cast: false }));',
     '''const sedaTV=LM.mesh({ flatShading: false, emissive: 0xff5a20, emissiveIntensity: .9, roughness: .5, cast: false });
    s.add(sedaTV);s.userData.sedaTV=sedaTV.material;'''))
editar('fiesta-fx',
    antes('    const p = sun.target.position.copy(st.camAt), ', '''    const ejeTV=sun.userData.arcoTV;
    if(ejeTV&&light.distanceToSquared(ejeTV)>.000001){
      light.copy(ejeTV);z.copy(light).normalize();
      x.set(0,1,0).cross(z).normalize();y.copy(z).cross(x);
    }
'''),
    ('sun.position.set(st.camAt.x + sp[0], sp[1], st.camAt.z + sp[2]);',
     'if(sun.userData.arcoTV)sun.position.copy(st.camAt).add(sun.userData.arcoTV);else sun.position.set(st.camAt.x + sp[0], sp[1], st.camAt.z + sp[2]);'),
    antes('  const im = new TH.InstancedMesh(g, new TH.MeshStandardMaterial({ side: 2, roughness: .7 }), n),', '  const jardinTV=st.s.userData;\n'),
    antes('    const aire=st.soploTV, fuerza=', '''    const lluvia=jardinTV.lluviaTV||0,hielo=jardinTV.hieloTV||0;
'''),
    ('    P.forEach((p, k) => { p.y -= p.v * dt;', '    P.forEach((p, k) => { p.y -= p.v * dt*(1+lluvia*12);'),
    ('o.rotation.set(t * p.s + p.w + dx, t * p.s * .7, t * p.s * .5+dz);',
     '''if(jardinTV.estacionesTV){
        o.scale.set(.98-.88*lluvia-.48*hielo,1+2.5*lluvia-.55*hielo,1-.89*lluvia-.48*hielo);
      }
      const giraTV=1-lluvia;
      o.rotation.set((t*p.s+p.w+dx)*giraTV,t*p.s*.7*giraTV,(t*p.s*.5+dz)*giraTV+.145*lluvia);'''),
    ('im.setMatrixAt(k, o.matrix); }); im.instanceMatrix.needsUpdate = true; }); return true;',
     'im.setMatrixAt(k, o.matrix); }); im.instanceMatrix.needsUpdate = true; }); jardinTV.hojasTV=im;return true;'),
    antes('    st.s.add(b); const ph = rnd(0, 6.28), r = R * rnd(.6, 1.1)', '    const cieloTV=st.s.userData;\n'),
    ('b.rotation.y = -a; b.rotation.z = -.25; wings.forEach', '''const lejos=cieloTV.huidaTV||0;
      b.visible=lejos<1;if(!b.visible)return;
      b.position.x-=lejos*(33+k);b.position.z-=lejos*51;b.position.y+=lejos*(9+k);
      b.rotation.y=-a+Math.atan2(Math.sin(a-2.57),Math.cos(a-2.57))*lejos;
      b.rotation.z = -.25; wings.forEach'''))
editar('fiesta',
    antes('  const huevos=G.FZ_CUENTOS?.disponible?.(S,i);',"""  const mercadoTV=G.FZ_VERBENA?.nocturno;
  const lunaTV=mercadoTV?.luna.some((o,k)=>mercadoTV.permiso(S,i,k));
  const pagarLuna=async k=>{
    const s=S;
    if(k<0||s.pl[i]!==p||s.st.dead)return false;
    const pago=mercadoTV.adquirir(s,i,k);if(!pago)return false;
    const v=mercadoTV.luna[k],en=window.KFJ?.en;
    if(TN)TN.thanks();sfx.coin(1);hud();
    if(!k)await mercadoTV.mensajero(s,i,pago,coinFx);
    if(S!==s||s.st.dead)return true;
    const texto=k?v[en?3:2]:'+'+pago.reduce((a,b)=>a+b,0)+(en?' coins delivered':' monedas entregadas');
    await banner('<b>'+v[en?1:0]+'</b><small>'+texto+'</small>',2100,'gold nb');
    return true;
  };
"""),
    ('if (p.items.length >= 3 && !HJ && !huevos)', 'if (p.items.length >= 3 && !HJ && !huevos && !lunaTV)'),
    antes('    if (p.items.length >= 3) return;\n    const L = cpuLv(i), presupuesto', '''    if(lunaTV&&Math.random()<.33){
      const dinero=G.FZ_ECONOMIA.disponible(S,p);
      const opciones=[0,1,2,3,4].filter(k=>mercadoTV.permiso(S,i,k)&&mercadoTV.luna[k][4]<=dinero);
      if(opciones.length&&await pagarLuna(opciones[ri(opciones.length)]))return;
    }
'''),
    ('while (p.items.length < 3 || huevos ||', 'while (p.items.length < 3 || lunaTV || huevos ||'),
    ('<div class="fz-wallet">${huevos?', '''<div class="fz-wallet">${lunaTV?'<button class="btn nidoPuesto mercadoLuna" data-it="luna">'+(window.KFJ?.en?'Night market':'Mercado nocturno')+'</button>':''}${huevos?'''),
    antes("if(r==='nido'){","""if(r==='luna'){
      o.remove();const s=S,k=await mercadoTV.mercado(s,i);
      if(S!==s||s.st.dead||await pagarLuna(k))return;
      continue;
    }
    """),
    ("G.FZ_CUENTOS?.bono?.(S,i,'dado',tot,true));",
     "G.FZ_CUENTOS?.bono?.(S,i,'dado',tot,true)||G.FZ_VERBENA?.nocturno?.usar(S,i,1));"),
    ("  return base-((i!=null&&!feedB()", """  if(i!=null&&G.FZ_VERBENA?.nocturno?.usar(S,i,4,false))return Math.max(1,base-6);
  return base-((i!=null&&!feedB()"""),
    ("SELLO<sello()?'Mugi te ahorra una ficha. ':''", """SELLO<sello()?(G.FZ_VERBENA?.nocturno?.usar(S,i,4,false)?(window.KFJ?.en?'Lion’s letter · −6. ':'Carta del león · −6. '):'Mugi te ahorra una ficha. '):''"""),
    ("const ahorro=SELLO<sello()&&G.FZ_CUENTOS.bono", "const ahorro=SELLO<sello()&&!G.FZ_VERBENA?.nocturno?.usar(S,i,4)&&G.FZ_CUENTOS.bono"),
    antes("    const sui=!luz&&(doble===1", """    if(t==='red'&&!luz&&p.f>0){
      const capa=G.FZ_VERBENA?.nocturno?.usar(S,i,2);
      if(capa){
        await banner('<b>'+capa.nombre+'</b><small>'+(window.KFJ?.en?'No coins lost':'No pierdes monedas')+'</small>',1600,'gold nb');
        return;
      }
    }
    if(t==='blue'){
      const jade=G.FZ_VERBENA?.nocturno?.usar(S,i,3);
      if(jade){
        addF(i,3);hud();await banner('<b>'+jade.nombre+' · +3</b>',1350,'gold nb');
        if(S?.pl[i]!==p)return;
      }
    }
"""))

# El pecho también participa en la acción. El puño se queda recogido hasta
# la salida, sin volver a bajar a mitad del salto. No se escala ningún hueso.
editar('fiesta-anim',
    ('-63 - 6 * carga + 9*recogeTV + (120 + ajuste[0]) * alto',
     '-63 + 11*recogeTV + (130 + .45*ajuste[0]) * alto'),
    ('-56 + 96 * carga * (1 - sube) + (dos?7:16)*pliegaTV + (116 + ajuste[1]) * alto',
     '-56 + (103*curva(0,.26)+(dos?11:19)*pliegaTV)*(1-sube) + (132+.40*ajuste[1])*alto'),
    ('27 + 46 * carga * (1 - sube) - 8*recogeTV + (pega ? 14 + ajuste[2] : 30) * alto',
     '27 + 33*curva(0,.26)*(1-sube) + (pega ? 7+.38*ajuste[2] : 30)*alto'),
    ('slerp(P0[s + h], calma[j]);', "slerp(P0[s + h], name==='golpe'&&calma[j]<.5 ? .53*calma[j] : calma[j]);"))
# Hakuryū recoge la órbita al cargar el dado. En el salto el hocico
# guía al cuello con un resorte más rápido. Mantener los sólidos y la
# longitud de cada eslabón incluso al volver a la trayectoria habitual.
editar('fiesta-hakuryu',
    antes('      if (!local) g.localToWorld(tgt); const SOL', """      const punteriaTV=local?0:g.userData.punteriaTV||0;
      if(punteriaTV){
        tgt.x*=1-.95*punteriaTV;
        tgt.z+=(h*.064-tgt.z)*punteriaTV;
        tgt.y+=(h*(.88+.32*(g.userData.ataqueTV||0))-tgt.y)*punteriaTV;
      }
"""),
    ("46 * sub).multiplyScalar(1 - 12 * sub);",
     "(46+255*punteriaTV)*sub).multiplyScalar(1-(12+11*punteriaTV)*sub);"))
editar('fiesta',
    ('delete u.ataqueTV;', 'delete u.ataqueTV;delete u.punteriaTV;'),
    ('      flexion=k;\n      if (puno)', '''      flexion=k;
      if(o.userData.flyer&&!reducido)o.userData.punteriaTV=k;
      if (puno)'''),
    ('else o.userData.ataqueTV=4*k*(1-k);','else if(!reducido)o.userData.ataqueTV=k*(2-k);'),
    antes('      if (puno) o.userData.golpe(GL.toca +', """      if(o.userData.punteriaTV){
        o.userData.punteriaTV=u;
        o.userData.ataqueTV=u*u;
      }
"""))
editar('fiesta',
    antes("    if (rest.accion && b.name === 'Hips')", """    if (rest.golpeTV && b.name === 'Spine') peso *= 1 - .95*rest.golpeTV;
"""),
    antes('    rest.accion = Math.min(1, accion);',"""    rest.golpeTV=active.has(acts.golpe)?acts.golpe.getEffectiveWeight():0;
"""),
    ('rest.accion = deAccion.has(a) ? 1 : 0; relax', "rest.golpeTV=a===acts.golpe?1:0; rest.accion = deAccion.has(a) ? 1 : 0; relax"),
    ('if(puno&&!st.neo&&!st.ahorro&&!st.rescate&&!st.lk?.bajoPresion?.()){',"""die.userData.impactoTV=null;
    if(!reducido&&!st.neo&&!st.ahorro&&!st.rescate&&!st.lk?.bajoPresion?.()){"""),
    ("if(puntoTV)J?.stars?.(puntoTV.clone(),4,['#fffaca',COLS[i]]);", """if(puntoTV){
        die.userData.impactoTV=puntoTV;
        GP?.ascensoTV?.(st,o.userData.nudillosTV.a,puntoTV,COLS[i]);
      }"""))
editar('fiesta-dados',
    ('const toque = at.clone(); toque.y -= .52;', 'const toque = die.userData.impactoTV || at.clone(); if(!die.userData.impactoTV)toque.y-=.52;'))
# Tres pinceladas proyectadas en el plano de cámara. Reutilizan el lote
# del destello del dado y las coordenadas del nudillo de esta tirada.
editar('fiesta-golpe', antes('P.rayos = ', """P.ascensoTV=(st,mano,destino,tinte)=>{
  if(!st.cam||st.dead||calma())return;
  const l=poner(st),lo=l.ray,q=st.cam.quaternion;
  l.der.set(1,0,0).applyQuaternion(q);l.arr.set(0,1,0).applyQuaternion(q);
  const dx=destino.x-mano.x,dy=destino.y-mano.y,dz=destino.z-mano.z;
  const x=l.der.x*dx+l.der.y*dy+l.der.z*dz,y=l.arr.x*dx+l.arr.y*dy+l.arr.z*dz;
  const len=Math.hypot(x,y);
  if(!(len>.06&&len<1.65&&y>0))return;
  for(let k=-1;k<=1;k++){
    const p=nueva(lo),desvio=k*.055;
    p.a=Math.atan2(y,x)+k*.088;p.d=k?.146:.19;p.w=k?.12:.205;p.s=len*(k?.96:1.13);
    p.x=mano.x+.5*dx+desvio*l.der.x;p.y=mano.y+.5*dy+desvio*l.der.y;p.z=mano.z+.5*dz+desvio*l.der.z;
    p.vx=dx*3;p.vy=dy*3;p.vz=dz*3;
    lo.m.setColorAt(p.i,l.c.set(k<0?tinte:k?'#ffbf45':'#fffbd7'));
  }
  lo.m.instanceColor.needsUpdate=true;lo.m.visible=true;
};
"""))

# Ya hay posiciones para los labios y bisagras en estos modelos.
# Aplicar sólo a la voz. Nunca cambiar la pose base o los vértices del modelo.
editar('caras',
    ('let lastSound = -Infinity, listenUntil = -Infinity;', """let lastSound = -Infinity, listenUntil = -Infinity, ataqueTV = 0;
      const cierreTVoz = ajustarBoca ? (voice==='neko'?.38:voice==='raijin'?.64:.79) : 0;
      const picoTVoz = fiesta && (voice==='tengu'||voice==='fenix'||voice==='grulla');"""),
    ('WT[jaw] *= perfil[3];', """// Reservar la amplitud de conversación para la frase real. El
            // mismo personaje puede seguir riéndose sin estar hablando.
            const baseVoz = perfil[3];
            if (opening == null) WT[jaw] *= baseVoz;
            else if (picoTVoz) WT[jaw] = Math.min(.97, WT[jaw]*1.22);
            else WT[jaw] *= Math.max(baseVoz, ajustarBoca ? .74 : .84);"""),
    ('const pena = ajustarBoca ? sm(0, .86, W[6]) * (1 - .54 * W[jaw]) * (1 - W[5]) : W[6];',"""let pena = ajustarBoca ? sm(0, .86, W[6]) * (1 - .54 * W[jaw]) * (1 - W[5]) : W[6];
          if (cierreTVoz && (opening != null || ataqueTV > .001)) {
            // Las sonrisas abiertas necesitan juntar los labios en las
            // consonantes. Soltar el cierre al entrar la vocal y volver
            // suavemente al gesto que se esté interpretando.
            const metaTV = opening != null ? 1 : 1 - sm(55,225,release);
            ataqueTV += (metaTV-ataqueTV)*(1-Math.exp(-dt*31));
            if (ataqueTV < .001) ataqueTV = 0;
            const junta = ataqueTV * cierreTVoz * (1-sm(.035,.43,W[jaw]));
            pena = Math.max(pena,junta);
          }"""))
