"""Paradas y recorrido del jinrikisha en la edición de salón."""
from pathlib import Path
import sys
p=Path(sys.argv[1])/'fiesta-mecanica.js'
s=p.read_text()
a=s.index('MEC.defs.sensoji =')
b=s.index('    st.upd.push',a)
s=s[:a]+"""// La ladera sin aplanar y el suelo de paso no siempre coinciden.
// Medir ambas ruedas y los dos pies sobre la superficie terminada.
// Se lee una sola vez al mostrar la tarjeta, nunca en el bucle de dibujo.
// Los parámetros sólo reciben cambios perceptibles de velocidad.
let maderaTV;
function rodajeTV(){
  let audio,fuente,nivel,anterior=-1,fin=false;
  try{
    if(K.sfx?.on && K.ac && (audio=K.ac())){
      if(!maderaTV)maderaTV=fetch('snd/jinrikisha.mp3')
        .then(r=>r.arrayBuffer()).then(d=>audio.decodeAudioData(d))
        .catch(()=>{maderaTV=null;return null;});
      maderaTV.then(b=>{
        if(!b||fin||!K.sfx.on)return;
        fuente=audio.createBufferSource();nivel=audio.createGain();
        fuente.buffer=b;fuente.loop=true;fuente.loopStart=.23;fuente.loopEnd=3.67;
        nivel.gain.value=0;fuente.connect(nivel);nivel.connect(audio.destination);
        if(anterior>0)iniciar();
      }).catch(()=>{});
    }
  }catch(_){}
  let iniciado=false;
  function iniciar(){
    if(!iniciado){fuente.start();iniciado=true;}
    nivel.gain.setTargetAtTime(anterior>0?.21+.31*anterior:0,audio.currentTime,.056);
    fuente.playbackRate.setTargetAtTime(.64+.43*anterior,audio.currentTime,.093);
  }
  return (valor,cerrar=false)=>{
    if(fin)return;
    if(!K.sfx?.on||cerrar)valor=0;
    if(!cerrar&&Math.abs(valor-anterior)<.057&&!!valor===!!anterior)return;
    anterior=valor;fin=cerrar;
    if(!fuente)return;
    try{
      if(valor||iniciado)iniciar();
      if(cerrar&&iniciado)fuente.stop(audio.currentTime+.24);
    }catch(_){}
  };
}
function paradaTV(S,at){
  const n=S.nodes[at],m=S.nodes[n.nx[0]],ang=Math.atan2(m.x-n.x,m.z-n.z);
  const piso=(x,z)=>S.scn?.ground?.(x,z)??gH(S,x,z);
  let mejor=null;
  for(const signo of [1,-1])for(const lado of [1,-1])for(const d of [2.42,3.05,3.82]){
    const ry=ang+(signo<0?Math.PI:0),u=Math.sin(ry),v=Math.cos(ry);
    const x=n.x+v*lado*d-u*1.12,z=n.z-u*lado*d-v*1.12;
    const partes=[[-.684,0],[.684,0],[-.18,2.375],[.18,2.375],[0,1.2]];
    const alturas=partes.map(([a,b])=>piso(x+a*v+b*u,z-a*u+b*v));
    const lo=Math.min(...alturas),hi=Math.max(...alturas);
    if(lo<(S.scn?.def?.wl??-.5)+.08||hi-lo>.49||partes.some(([a,b])=>!free(S,x+a*v+b*u,z-a*u+b*v,1.47,1.11)))continue;
    const peso=12*(hi-lo)+Math.abs((n.y||0)-alturas[0])+.26*d+.07*(z-n.z)+(signo<0?.12:0);
    if(!mejor||peso<mejor.peso){
      const suelo=(alturas[0]+alturas[1])*.5+.043;
      mejor={peso,ry,p:V3(x,suelo,z),pie:((alturas[2]+alturas[3])*.5-suelo)/.95,
        inclinacion:Math.atan2(alturas[1]-alturas[0],1.368)};
    }
  }
  return mejor;
}
MEC.defs.sensoji = {
  names: { rick: 'Jinrikisha' },
  setup(st,S) {
    const X=S.mecX, sitios=new Map(); X.rk=[];
    const test=at=>{if(!sitios.has(at))sitios.set(at,paradaTV(S,at));return !!sitios.get(at)};
    for(const at of spread(S,2,{gap:8,test})){
      const {p,ry,pie,inclinacion}=sitios.get(at),r=rickshaw();
      markTile(S,at,'rick',0xd7261e,rickTile());
      r.position.copy(p);r.rotation.set(0,ry,inclinacion,'YXZ');r.scale.setScalar(.95);
      r.userData.pl.position.y=pie;r.userData.pl.rotation.z=-inclinacion;
      st.s.add(r);X.rk.push({at,g:r,home:p.clone(),ry,pie,inclinacion});
    }
"""+s[b:]
def cambia(antes,ahora):
    global s
    assert s.count(antes)==1,antes
    s=s.replace(antes,ahora)
# Si el techo de una parada tapa una tirada, despejar solo el coche
# aparcado. Usar el eje de la cámara ya calculado por Stage.
cambia("if (R.busy) return; const pl = R.g.userData.pl;", """if(R.busy)return;
      const cam=st.cam.position,q=R.g.position,v=st.camAt;
      const dx=v.x-cam.x,dy=v.y-cam.y,dz=v.z-cam.z;
      const x=q.x-cam.x,y=q.y+1.4-cam.y,z=q.z-cam.z;
      const t=(x*dx+y*dy+z*dz)/(dx*dx+dy*dy+dz*dz||1);
      R.g.visible=!(t>0&&t<.94&&(x-dx*t)**2+(y-dy*t)**2+(z-dz*t)**2<1.86);
      const pl = R.g.userData.pl;""")
# Cada vara pivota bajo el asiento, junto a su rueda. Los extremos
# siguen las manos, incluso con el eje y el conductor a distinta altura.
cambia('sh.rotation.x = Math.PI / 2 - .2; sh.position.set(x * .45, .82, 1.6);',
       'sh.rotation.x = Math.PI / 2 + .2; sh.position.set(x * .365, .82, 1.6);')
cambia('cap.position.set(x * .45, .56, 2.86); g.add(cap);',
       """cap.position.set(x * .365, .56, 2.86); g.add(cap);
    (g.userData.varasTV||=[]).push({sh,cap,x});""")
cambia('bar.position.set(0, .58, 2.78); g.add(bar);',
       'bar.position.set(0, .99, .42); g.add(bar);')
cambia('pl.position.set(0, 0, 2.5); g.add(pl); g.userData = { W, pl, seat:',
       """pl.position.set(0, 0, 2.5); g.add(pl);
  pl.userData.varasTV=g.userData.varasTV;
  g.userData = { W, pl, seat:""")
cambia('const {p,ry,pie,inclinacion}=sitios.get(at),r=rickshaw();',"""const {p,ry,pie,inclinacion}=sitios.get(at),r=rickshaw();
      const TH=T(), sombra=new TH.MeshBasicMaterial({color:0x352040,opacity:.27,transparent:true,depthWrite:false,map:st.glow});
      const apoyo=(padre,x,y,w,h)=>{
        const o=new TH.Mesh(new TH.PlaneGeometry(w,h),sombra);
        o.rotation.x=-Math.PI/2;o.position.set(x,y,0);padre.add(o);
      };
      apoyo(r.userData.pl,0,.053,1.56,1.2);
      for(const lado of [-1,1])apoyo(r,.72*lado,-.004,.56,1.59);""")
# Dos ruedas de radio .845 y eje a .8. El suelo del tablero y el centro
# del disco no están a la altura de la superficie por donde rueda el carro.
# Perfil por tramo, preparado una vez antes de la salida. El conductor
# toma una muestra independiente, a 2.375 unidades del eje.
a=s.index("    await card(A, '人力車'")
b=s.index('    if (stopShrine && A.shrineStop)',a)
s=s[:a]+"""    const path=[p.pos];
    let stopShrine=false;
    for(let j=0;j<RIDE;j++){
      path.push(nextTo(S,path[path.length-1]));
      if(path[path.length-1]===S.shrineAt){stopShrine=true;break;}
    }
    const en=window.KFJ?.en,distanciaTV=path.length-1;
    const mensaje=en?p.name+' rides '+distanciaTV+(distanciaTV===1?' space.':' spaces.'):
      p.name+' avanza '+distanciaTV+(distanciaTV===1?' casilla.':' casillas.');
    const madera=rodajeTV();
    await card(A,'人力車',en?'Rickshaw ride!':'¡Jinrikisha!',
      mensaje,'#d7261e',1600,'viento');
    if(st.dead||G._fz()!==S){madera(0,true);return;}
    const ultimo=path.length-1;
    path.push(nextTo(S,path[ultimo]));
    const nodos=path.map(j=>tilePos(S,j)),tmp=V3(),asiento=V3(),foco=V3();
    const pasos=[],U0=o.userData,dir0=o.rotation.y,cerca=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const arco=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
    const piso=(x,z)=>S.scn?.ground?.(x,z)??gH(S,x,z);
    const tope=(x)=>ease(Math.max(0,Math.min(1,x)));
    for(let j=0;j<=ultimo;j++){
      const a=nodos[j],b=nodos[j+1],l=Math.hypot(b.x-a.x,b.z-a.z),ang=Math.atan2(b.x-a.x,b.z-a.z);
      const e=S.scn?.E?.find(e=>e.a===S.nodes[path[j]]&&e.b===S.nodes[path[j+1]]);
      const n=Math.max(14,Math.ceil(l/.18)),ys=new Float32Array(n+1);
      const u=Math.sin(ang),v=Math.cos(ang),r1=path[j]===S.shrineAt?1.5:1,r2=path[j+1]===S.shrineAt?1.5:1;
      for(let k=0;k<=n;k++){
        const q=k/n,x=lerp(a.x,b.x,q),z=lerp(a.z,b.z,q);
        const inicio=tope((1.46*r1-q*l)/.64),fin=tope((1.46*r2-(1-q)*l)/.64);
        let y;
        if(e?.wet){
          tmp.lerpVectors(a,b,q);tmp.y+=.30;
          S.bridge?.place(a,path[j+1],q,tmp,0);
          y=tmp.y;
        }else if(e?.stairs&&l>2){
          const t=(q*l-1+(a.y<b.y?.59:-.59))/(l-2);
          y=lerp(a.y,b.y,Math.max(0,Math.min(1,t)))+.21;
        }else{
          const iz=piso(x+.684*v,z-.684*u),de=piso(x-.684*v,z+.684*u);
          y=Math.max(piso(x,z)+.12,Math.min(lerp(a.y,b.y,q)+.39,Math.max(iz,de)+.12));
        }
        ys[k]=Math.max(y,lerp(a.y,b.y,q)+.07+.25*(inicio+fin),inicio?a.y+.32*inicio:y,fin?b.y+.32*fin:y);
      }
      pasos.push({a,b,l,ang,n,ys});
    }
    const alto=(j,d)=>{
      let t=pasos[j];
      if(d>t.l&&j<ultimo){d-=t.l;t=pasos[j+1];}
      const x=Math.min(t.n,d*t.n/t.l),k=Math.min(t.n-1,Math.floor(x));
      return lerp(t.ys[k],t.ys[k+1],x-k);
    };
    const correr=(distancia,ritmo)=>{
      const v=Math.min(1,Math.max(0,ritmo));
      ph+=distancia*2.65;
      U.pl.userData.run(ph,v);
      madera(v);
      // Girar en el plano de las ruedas, no alrededor del bastidor.
      for(const w of U.W)w.rotation.z+=distancia/(.845*.95);
    };
    const ubicar=(j,q)=>{
      const {a,b,l,ang}=pasos[j],d=q*l;
      g.position.lerpVectors(a,b,q);
      g.position.y=alto(j,d)+.046;
      const previo=j?arco(ang,pasos[j-1].ang):0,despues=j<ultimo?arco(ang,pasos[j+1].ang):0;
      g.rotation.y=ang+.5*(previo*tope(1-d/1.35)+despues*tope(1-(l-d)/1.35));
      // El apoyo delantero se anticipa a la subida sin cambiar de golpe en un vértice.
      const dh=alto(j,d+2.375)-g.position.y;
      U.pl.userData.curva=Math.sin(g.rotation.y-ang);
      g.rotation.z=.021*U.pl.userData.curva;
      U.pl.rotation.z=-g.rotation.z;
      g.rotation.x=-Math.atan2(dh,2.375)*.36;
      U.pl.rotation.x=-g.rotation.x;
      U.pl.position.y=(dh+2.375*Math.sin(g.rotation.x))/.95;
    };
    const sentar=()=>{
      asiento.copy(U.seat);asiento.y=1.44-(U0.flyer?0:.126*(U0.h||1.35));
      asiento.z=.235;
      g.localToWorld(asiento);return asiento;
    };
    const original=o.position.clone(),mira=U0.noFace,retener=U0.hold;
    let ph=0;
    R.busy=1;g.visible=true;
    try{
      U0.noFace=true;U0.hold=true;
      const {ang}=pasos[0],desde=g.position.clone(),dist=desde.distanceTo(nodos[0]);
      ubicar(0,0);
      const pie=U.pl.position.y,inclina=g.rotation.x,llegada=g.position.clone();
      const lados=arco(R.ry,ang);
      let anterior=0;
      // El pasajero salta antes de que el eje llegue al centro del disco.
      await st.tween(960,(_,t)=>{
        // Primero despejar las varas. La cámara lenta conserva la misma
        // altura sobre el bastidor aunque se reduzca el resto del balanceo.
        const k=ease(Math.min(1,t/.86)),u=tope((t-.08)/.92);
        g.position.lerpVectors(desde,llegada,k);
        const sx=Math.sin(R.ry+lados*k)*.684,sz=Math.cos(R.ry+lados*k)*.684;
        const iz=piso(g.position.x-sz,g.position.z+sx),de=piso(g.position.x+sz,g.position.z-sx);
        const peso=tope(k*7)*tope((1-k)*7);
        g.position.y+=peso*Math.max(0,Math.min(.42,Math.max(iz,de)+.043-g.position.y));
        g.rotation.set(inclina*k,R.ry+lados*k,R.inclinacion*(1-k),'YXZ');
        U.pl.rotation.z=-g.rotation.z;U.pl.rotation.x=-g.rotation.x;
        U.pl.position.y=lerp(R.pie,pie,k);
        correr((k-anterior)*dist,.83*Math.sin(Math.PI*Math.min(1,t/.84)));anterior=k;
        U0.pasajeroTV=tope((u-.62)/.38);
        o.position.lerpVectors(original,sentar(),tope((u-.33)/.67));
        const vuelo=tope((t-.08)/.34)*(1-tope((t-.51)/.47));
        o.position.y=lerp(original.y,asiento.y,u)+vuelo*(cerca?1.35:1.60);
        o.rotation.y=dir0+arco(dir0,g.rotation.y)*u;
      },t=>t);
      for(let j=0;j<ultimo;j++){
        if(st.dead||G._fz()!==S)return;
        const {a,b,l}=pasos[j];
        let anterior=0;
        const tiempo=Math.min(1440,Math.max(792,191*Math.hypot(l,b.y-a.y)));
        await st.tween(tiempo,t=>{
          // Integrar las rampas de aceleración y frenado. Si sólo queda
          // una casilla actúan ambas, sin discontinuidades entre ellas.
          const a=j===0?.26:0,baja=j===ultimo-1?.31:0,escala=1-(a+baja)/2;
          const q=t<a?t*t/(2*a*escala):t>1-baja?1-(1-t)**2/(2*baja*escala):(t-a*.5)/escala;
          const ritmo=Math.min(a?t/a:1,baja?(1-t)/baja:1)*l*186/(tiempo*escala);
          ubicar(j,q);correr((q-anterior)*l,ritmo);anterior=q;
          o.position.copy(sentar());o.rotation.y=g.rotation.y;
          if(!cerca){
            const peso=Math.min(1,ritmo);
            o.rotation.x=g.rotation.x*.62+.017*Math.sin(2*ph-.76)*peso+
              (a&&t<a?-.044*Math.sin(Math.PI*t/a):baja&&t>1-baja?.059*Math.sin(Math.PI*(1-t)/baja):0);
            o.position.y+=.012*peso*(1-Math.cos(2*ph-.43));
          }
          foco.copy(g.position);foco.y+=.72;
          st.look(foco,8.75,5.66);
        },t=>t);
        if(j<ultimo-1)tone(720+j*48,0,.068,'triangle',.019);
        if(st.dead||G._fz()!==S)return;
        p.hist.push(p.pos);p.pos=path[j+1];p.sx.steps++;
      }
      U.pl.userData.run(0,0);bell(1047,0,.4,.07);bell(1568,.1,.5,.06);
      const fin=nodos[ultimo].clone();fin.y+=.3;
      const salto=o.position.clone(),ry=g.rotation.y,apoyo=o.rotation.x;
      await A.sleep(190);
      if(st.dead||G._fz()!==S)return;
      // El carro sale de debajo del salto y se aleja en la misma dirección.
      let distancia=0;
      const sale=t=>{
        const d=pasos[ultimo].l*t;
        ubicar(ultimo,t);correr(d-distancia,tope(t/.22)*(1-tope((t-.82)/.18)));distancia=d;
      };
      await st.tween(640,t=>{
        U0.pasajeroTV=1-tope(t*3);
        o.position.lerpVectors(salto,fin,tope((t-.48)/.52));
        o.position.y+=Math.sin(Math.PI*tope(t))*(cerca?.47:.81);
        // Salir por el lado libre y volver al centro al pasar la rueda.
        const costado=tope(t/.42)*(1-tope((t-.56)/.44))*.91;
        o.position.x+=Math.cos(ry)*costado;o.position.z-=Math.sin(ry)*costado;
        o.rotation.y=ry+arco(ry,0)*ease(t);o.rotation.x=apoyo*(1-t);
        sale(.47*t*t);
      },t=>t);
      if(st.dead||G._fz()!==S)return;
      delete U0.pasajeroTV;
      A.placeAll();A.focus(i);A.act(o,'cheer',1.36);
      // Un barrido breve al final del recorrido. Ninguna malla se encoge
      // ni cambia de material. Restaurar la parada bajo la cortina.
      await st.tween(520,t=>{sale(.47+.5275*t*(1.448-.448*t));},t=>t);
      madera(0,true);
      if(!st.dead&&G._fz()===S&&window.KCINE&&!window.KCINE.off()&&!cerca){
        await window.KCINE.wipe(()=>{g.visible=false;},'viento');
      }
    }finally{
      madera(0,true);U.pl.userData.curva=0;
      U0.noFace=mira;U0.hold=retener;delete U0.pasajeroTV;
      o.rotation.x=0;g.position.copy(R.home);g.rotation.set(0,R.ry,R.inclinacion,'YXZ');
      U.pl.rotation.set(0,0,-R.inclinacion);U.pl.position.y=R.pie;
      U.pl.userData.run(0,0);g.visible=true;R.busy=0;
    }
    if(st.dead||G._fz()!==S)return;
""" +s[b:]
p.write_text(s)
