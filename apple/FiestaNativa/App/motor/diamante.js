// Diamante del atardecer, Apple TV. Un lanzamiento, un botón por jugador.
// El golpe decide la calle. Solo el jardinero de esa calle atrapa la pelota.
(function(G){
'use strict';
const L=(es,en)=>window.KFJ?.en?en:es;
const limite=t=>Math.max(0,Math.min(1,t)),suave=t=>limite(t)**2*(3-2*limite(t));
function iniciar(equipos,cpu,azar=Math.random){
  const tres=equipos[0],uno=equipos[1][0],orden=[uno,...tres];
  const a={tres,uno,orden,ronda:0,carreras:0,atrapadas:0,win:null};
  const error=amplitud=>(azar()*2-1)*amplitud;
  // El movimiento se calcula en el suelo. Ni la silueta del modelo ni
  // la oscilación de Hakuryū intervienen en la recepción.
  a.x=[0,0,0,0];a.eje=[0,0,0,0];
  a.mueve=(i,x)=>{if(tres.includes(i))a.eje[i]=Math.max(-1,Math.min(1,x||0))};
  function servir(){
    a.ronda++;a.fase='lanzar';a.t=0;a.zona=-1;a.captura=false;a.fallo=false;
    a.llega=1.46+azar()*.44;
    a.bate=null;a.guantes=[];a.vuelo=1.67+azar()*.32;
    a.meta=(azar()<.5?-1:1)*(.96+azar()*.51);a.x.fill(0);a.toco=false;
    // La CPU usa el mismo reloj y las mismas ventanas. Prepara sus errores
    // antes de saber en qué calle va a caer el batazo.
    a.accion=a.llega+error(.371);
    a.intentos=tres.map(()=>a.vuelo+error(.572));
  }
  a.pulsa=i=>{
    if(a.fase==='lanzar'&&i===uno&&a.bate==null){
      a.bate=a.t;return true;
    }
    if(a.fase!=='volar'||i!==tres[a.zona]||a.guantes[i]!=null)return false;
    a.guantes[i]=a.t;return true;
  };
  function resolver(parada){
    a.captura=parada;if(parada)a.atrapadas++;else a.carreras++;
    a.t=0;a.fase='punto';
  }
  a.tick=dt=>{
    const antes=a.t;a.t+=dt;
    if(a.fase==='lanzar'){
      if(cpu(uno)&&a.accion<=a.t&&a.bate==null)a.bate=a.accion;
      if(a.bate!=null||a.t>=a.llega+.34){
        const e=a.bate==null?1:a.bate-a.llega;
        if(Math.abs(e)>.32){a.fallo=true;resolver(true)}
        else{a.zona=e<-.105?0:e>.105?2:1;a.t=0;a.fase='volar'}
      }
    }else if(a.fase==='volar'){
      const i=tres[a.zona],momento=a.intentos[a.zona];
      for(const k of tres){
        const mando=cpu(k)?(i===k&&a.t>.36?Math.sign(a.meta):0):a.eje[k];
        const va=Math.abs(mando)>.16?mando:0,prev=a.x[k],d=a.meta-prev;
        let x=prev+va*2.65*dt;
        // Frenar al alcanzar la marca permite sostener la cruceta.
        if(k===i&&va*a.meta>0&&Math.abs(d)<=Math.abs(x-prev)+.055)x=a.meta;
        a.x[k]=Math.max(-1.58,Math.min(1.58,x));
      }
      if(cpu(i)&&antes<=momento&&a.t>=momento&&a.guantes[i]==null)a.guantes[i]=momento;
      if(a.t>=a.vuelo-.24&&a.guantes[i]!=null&&Math.abs(a.guantes[i]-a.vuelo)<=.24&&
          Math.abs(a.x[i]-a.meta)<=.7)a.toco=true;
      if(a.t>=a.vuelo+.24)resolver(a.toco);
    }else if(a.fase==='punto'&&a.t>=1.13){
      if(a.atrapadas===4||a.carreras===4){a.win=Number(a.carreras===4);a.t=0;a.fase='fin'}
      else servir();
    }
    return a.fase==='fin'&&a.t>=1.38;
  };
  servir();return a;
}
G.FZ_DIAMANTE={iniciar};
function panel(S,a){
  const C=G.FZK,ov=document.getElementById('fzov');
  const barra=document.createElement('div'),botones=document.createElement('div');
  barra.className='fc-marca';barra.innerHTML='<b></b><strong></strong><em></em>';
  botones.className='fz-pads fc-pads diamante-pads';botones.dataset.edges='1';
  const [cuenta,anuncio,tantos]=barra.children,iconos=[];
  for(const i of a.orden){
    const f=document.createElement('div'),p=S.pl[i];
    f.className='fc-fila';f.style.setProperty('--c',C.COLS[i]);
    f.innerHTML='<img><div><b></b><span></span></div><section><button data-notacto="1"><i></i></button></section>';
    f.querySelector('b').textContent=p.name;
    f.querySelector('span').textContent=i===a.uno?L('Batea','Swing'):L('Atrapa','Catch');
    const img=f.firstElementChild;img.src=C.pjCut(p.c.pj);img.alt='';S.st.grada?.colocar(i,null,img);
    if(i!==a.uno){
      const palanca=document.createElement('span');
      palanca.className='stick diamante-eje';palanca.textContent='‹  ›';
      f.querySelector('section').prepend(palanca);
      let centro;
      palanca.addEventListener('pointerdown',e=>{centro=e.clientX});
      palanca.addEventListener('pointermove',e=>{if(centro!=null)a.mueve(i,(e.clientX-centro)/52)});
      const soltar=()=>{centro=null;a.mueve(i,0)};
      palanca.addEventListener('pointerup',soltar);palanca.addEventListener('pointercancel',soltar);
    }
    iconos[i]=f.querySelector('i');
    f.querySelector('button').addEventListener('pointerdown',e=>{
      e.preventDefault();if(!G.FZ_CPU(p))a.pulsa(i);
    });
    botones.appendChild(f);
  }
  ov.append(barra,botones);
  const actualizar=()=>{
    const pads=[];Array.from(navigator.getGamepads?.()||[]).filter(Boolean).forEach((gp,k)=>{
      const i=G.GP?.playerOf(k);if(i!=null)pads[i]=gp;
    });
    for(const i of a.orden){
      const b=iconos[i],svg=G.FZ_TEAM.mikoshi?.teclaDe(pads[i],'D');
      b.style.backgroundImage=svg?'url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)+'")':'none';
      b.textContent=svg?'':'A';
    }
  };
  const eventos=['gamepadconnected','gamepaddisconnected','kotodama-pad'];
  for(const e of eventos)window.addEventListener(e,actualizar);
  actualizar();
  function quitar(){
    barra.remove();botones.remove();for(const e of eventos)window.removeEventListener(e,actualizar);
    S.st.cierresMini?.delete(quitar);
  }
  S.st.cierresMini?.add(quitar);
  let anterior,segundos;
  function pintar(){
    const seg=a.fase==='lanzar'?Math.max(0,Math.ceil(a.llega-a.t)):a.fase==='volar'?Math.max(0,Math.ceil(a.vuelo-a.t)):0;
    if(a.fase===anterior&&seg===segundos)return;
    anterior=a.fase;segundos=seg;
    cuenta.textContent=L('Carreras ','Runs ')+a.carreras+' / 4';
    tantos.textContent=L('Defensa ','Defense ')+a.atrapadas+' / 4';
    anuncio.textContent=a.fase==='lanzar'?L('Batea al cerrar el aro','Swing as the ring closes'):
      a.fase==='volar'?S.pl[a.tres[a.zona]].name+L(' · ¡Atrapa!',' · Catch!'):
      a.fase==='fin'?(a.win?L('¡Ganó el bateador!','Batter wins!'):L('¡Ganó la defensa!','Defense wins!')):
      a.fallo?L('¡Strike!','Strike!'):a.captura?L('¡Atrapada!','Caught!'):L('¡Carrera!','Run!');
    if(a.fase==='lanzar'||a.fase==='volar')anuncio.textContent+='  ·  '+seg+' s';
    for(let k=0;k<4;k++)botones.children[k].classList.toggle('listo',
      a.fase==='lanzar'?k===0:a.fase==='volar'&&k===a.zona+1);
  }
  pintar();return {pintar,quitar};
}
function parque(T,C,sc){
  const lienzo=C.canvasTex(1024,768,c=>{
    for(let k=0;k<20;k++){c.fillStyle=k%2?'#329158':'#29865f';c.fillRect(0,39*k,1024,39)}
    c.fillStyle='#c77346';c.beginPath();c.arc(512,530,386,Math.PI*1.23,Math.PI*1.77);c.lineTo(512,530);c.fill();
    c.save();c.translate(512,345);c.rotate(Math.PI*.25);c.fillStyle='#30875d';c.fillRect(-106,-106,212,212);c.restore();
    c.strokeStyle='#ffeabc';c.lineWidth=4;c.beginPath();c.moveTo(24,48);c.lineTo(512,530);c.lineTo(1000,48);c.stroke();
    for(const [x,y] of [[512,530],[512,160],[327,345],[697,345]]){
      c.beginPath();c.arc(x,y,42,0,7);c.fillStyle='#d88853';c.fill();
      c.save();c.translate(x,y);c.rotate(Math.PI*.25);c.fillStyle='#fff9e1';c.fillRect(-13,-13,26,26);c.restore();
    }
    c.fillStyle='#fff5dc';c.fillRect(492,340,40,10);
  });
  const obj=new T.Mesh(new T.PlaneGeometry(18.5,13.2),new T.MeshBasicMaterial({map:lienzo}));
  obj.rotation.x=-Math.PI/2;obj.position.y=.01;sc.add(obj);
}
async function partido(S){
  const T=THREE,C=G.FZK,st=S.st,a=iniciar(S.teams,i=>G.FZ_CPU(S.pl[i]));
  const sc=st.newScene('#633f75','#ff9987','#ffe092');st.setScene(sc);
  G.FZ_COMETA.gradas(sc,C,T);parque(T,C,sc);
  const crear=(geo,color)=>{
    const o=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.65}));sc.add(o);return o;
  };
  const pelota=crear(new T.SphereGeometry(.216,20,14),0xfff5d6);
  for(const x of [-.56,.56]){
    const costura=crear(new T.TorusGeometry(.186,.012,5,28),0xb92439);
    pelota.add(costura);costura.position.x=x*.195;costura.rotation.y=Math.PI/2;
  }
  const bate=new T.Group();sc.add(bate);
  for(const [a,b,h,y,c] of [[.089,.052,.79,.92,0xe39041],[.058,.044,.56,.245,0x342340],[.071,.073,.04,0,0xffcd68],[.099,.096,.05,1.27,0xffdf7e]]){
    const palo=crear(new T.CylinderGeometry(a,b,h,12),c);bate.add(palo);palo.position.y=y;
  }
  const sombra=crear(new T.CircleGeometry(.21,16),0x421c32);
  sombra.rotation.x=-Math.PI/2;sombra.material.transparent=true;sombra.material.opacity=.49;
  const anillo=(r,color)=>{
    const o=new T.Mesh(new T.RingGeometry(r-.047,r,48),new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,depthWrite:false}));
    sc.add(o);o.rotation.x=-.4;return o;
  };
  const fijo=anillo(.43,0x20324a),marca=anillo(.39,0xffec80),anima=anillo(.44,0xfffbd3);
  const caida=anillo(.71,0xffde4a);caida.rotation.x=-Math.PI/2;
  const blanco=anillo(.61,0xfff9c9);blanco.rotation.x=-Math.PI/2;
  const jugadores=[],bateador=a.uno;
  let ui;
  diamante.delantero=bateador;
  try{
    for(const i of a.orden){
      const c=S.pl[i].c,h=i===bateador?1.62:1.93,g=await C.makeMon(c,h);
      if(g.userData.flyer){g.scale.multiplyScalar(.84);g.userData.hold=true}
      sc.add(g);g.userData.noFace=true;
      const placa=G.FZ_EQ_INSIGNIA?.(g,i,C.COLS[i],h+.23);
      if(placa)placa.scale.multiplyScalar(.77);
      const base=crear(new T.CircleGeometry(.69,24),0x2c1531);
      base.material.transparent=true;base.material.opacity=.32;base.rotation.x=-Math.PI/2;
      const x=i===bateador?-.84:(a.tres.indexOf(i)-1)*4.26,z=i===bateador?2.32:-2.99;
      g.position.set(x,0,z);base.position.set(x,.03,z);g.rotation.y=i===bateador?2.15:0;
      jugadores[i]={g,x,z,accion:'',base};
    }
    const b=jugadores[bateador],mano=b.g.getObjectByName('RightHand');
    const actuar=(p,k)=>{if(k!==p.accion){p.g.userData.act?.(k,1);p.accion=k}};
    const ubicar=()=>{
      const entrada=a.fase==='lanzar',vuelo=a.fase==='volar',final=a.fase==='fin',fin=a.fase==='punto';
      const d=a.t,v=entrada?limite(d/a.llega):limite(d/a.vuelo);
      const zona=a.zona,cx=(zona-1)*4.26+a.meta;
      const exito=fin&&!a.captura||final&&a.win;
      const swing=entrada?0:final?0:1-suave((d-.14)/.5);
      b.g.rotation.y=2.15+.28*(entrada?suave(v):0)-swing*.84;
      actuar(b,fin||final?exito?'cheer':'hurt':'idle');
      bate.visible=entrada||vuelo&&d<.62;
      if(bate.visible){
        if(mano)mano.getWorldPosition(bate.position);else bate.position.set(-.49,.71,2.28);
        const angulo=entrada?.64-.4*suave(v):.24+1.54*suave(d/.13);
        bate.rotation.z=-angulo;bate.rotation.y=entrada?-.66:-.66+1.7*suave(d/.18);
      }
      for(const i of a.tres){
        const p=jugadores[i],t=a.guantes[i];
        const u=t==null?0:limite((d-t)/.49);
        const salto=vuelo&&u>0?Math.sin(Math.PI*u):0;
        const x=p.x+a.x[i]*(entrada?0:vuelo?1:1-suave((d-.39)/.72));
        const corre=vuelo&&Math.abs(x-p.g.position.x)>.0002;
        p.g.rotation.y=corre?Math.sign(x-p.g.position.x)*.73:0;
        p.g.position.set(x,.27*salto,p.z+.34*salto);
        p.base.position.x=x;p.base.position.z=p.g.position.z;
        actuar(p,fin||final?exito?'hurt':'cheer':salto?'jump':corre?'run':'idle');
      }
      caida.visible=blanco.visible=vuelo;
      if(vuelo){
        caida.position.set(cx,.055,-2.48);blanco.position.copy(caida.position);
        caida.material.color.set(Math.abs(a.x[a.tres[zona]]-a.meta)<=.7?0x5affcf:0xffdb4d);
      }
      const aro=entrada||vuelo,tiempo=entrada?a.llega:a.vuelo,dif=tiempo-d;
      const cerca=Math.abs(dif)<=(entrada?.32:.24);
      for(const o of [marca,fijo,anima]){
        o.visible=aro;o.position.set(entrada?0:cx,entrada?.88:1.02,entrada?2.46:-2.09);
      }
      anima.scale.setScalar(Math.max(.38,1+dif*1.18));
      marca.material.color.set(cerca?0x79ffd2:0xffbc39);anima.material.color.set(cerca?0x79ffd2:0xfff8da);
      pelota.visible=aro||fin&&!a.fallo&&d<.67;
      if(entrada)pelota.position.set(.14*Math.sin(5*v),.88+1.34*Math.sin(Math.PI*v),-4.5+6.85*v);
      else if(vuelo)pelota.position.set(cx*v,.88+.14*v+1.67*Math.sin(Math.PI*v),2.35-4.62*v);
      else pelota.position.set(cx,1.02-(a.captura?0:.75)*suave(d/.49),-2.27-(a.captura?0:2.6)*suave(d/.58));
      pelota.rotation.z=d*9;pelota.rotation.x=d*6;
      sombra.visible=pelota.visible;sombra.position.set(pelota.position.x,.044,pelota.position.z);
      st.camAt.set(vuelo?cx*.085:0,1.09,-.25);st.camT.set(0,5.12,10.45-(vuelo?.35*Math.sin(Math.PI*v):0));
    };
    ubicar();st.camP.copy(st.camT);st._la?.copy(st.camAt);await C.countdown();
    st._fzGo=true;ui=panel(S,a);
    await G.FZM.runLoop(st,(_,dt)=>{
      if(a.fase==='lanzar'&&(a.atrapadas===3||a.carreras===3)&&a.t<a.llega-.6&&a.t+dt>=a.llega-.6)
        st.toma?.preparar(1300);
      const antes=a.fase,fin=a.tick(dt);ubicar();
      ui.pintar();
      if(a.fase!==antes){
        if(a.fase==='volar')C.sfx.hit();
        if(a.fase==='volar'&&(a.atrapadas===3||a.carreras===3))st.toma?.preparar(2540);
        if(a.fase==='punto'){
          if(a.atrapadas===4||a.carreras===4)st.toma?.cerrar(285);
          if(a.captura)C.sfx.bump();else C.sfx.land();
          for(const i of a.orden)st.grada?.dar(i,(i===a.uno)===!a.captura?'alegria':'pena');
        }
        if(a.fase==='fin')C.sfx.fan();
        if(a.fase==='volar'||a.fase==='punto'&&!a.fallo)
          st.burst(pelota.position.clone(),['#fff2ab','#ffd337','#faf8f9'],12,{spd:2.6,size:.22});
      }
      return fin;
    });
    return {win:a.win,sc:[a.atrapadas,a.carreras]};
  }finally{ui?.quitar();st._fzGo=false;delete diamante.delantero}
}
const diamante=G.FZ_TEAM.diamante={e:'球',sz:['3v1'],noFace:true,noFit:true,noDress:true,ownEnd:true,
  n:L('Diamante del atardecer','Sunset Diamond'),
  d:L('Batea o atrapa al juntar los aros. El primero en llegar a cuatro gana.','Swing or catch when the rings meet. First to four wins.'),
  how:()=>L('Pulsa al coincidir los dos aros. Solo un intento.','Press as the rings meet. One try.'),
  run:partido};
const {FZ_COMO_BANDOS:bandos,FZ_CLIP:clip,FZ_PREVIA:previa,FZ_PISTA:pista}=G;
G.FZ_COMO_BANDOS=(m,tp)=>m!==diamante?bandos?.(m,tp):[
  {side:1,role:L('Batea','Swing'),html:L('Batea cuando se junten los aros. Antes va a la izquierda, después a la derecha. Un fallo suma para la defensa.','Swing early for left or late for right. Each drop scores a run.')},
  {side:0,role:L('Atrapa','Catch'),html:L('Corre con la palanca o la cruceta al círculo de tu zona. Pulsa al juntar los aros.','Use the stick or D-pad to reach your marker. Press when the rings meet.')}];
G.FZ_CLIP=m=>m===diamante?'':clip?.(m);
G.FZ_PISTA=m=>m===diamante?{nivel:2,habilidad:L('Ritmo','Timing'),consejo:m.d}:pista?.(m);
if(G.FZ_GPMAP)G.FZ_GPMAP['e:diamante']={b:[L('Golpear o atrapar','Swing or catch')],p:['D']};
if(previa)G.FZ_PREVIA=Object.assign(function(m,...args){
  const o=previa(m,...args);
  if(m===diamante){
    const z=o.querySelector('.fz-mp-clip');
    if(z){z.classList.remove('wait');z.innerHTML='<img style="width:100%;height:100%;object-fit:cover" src="img/fiesta/fotos/e-diamante.jpg" alt="">'}
  }
  return o;
},previa);
})(K.games);
