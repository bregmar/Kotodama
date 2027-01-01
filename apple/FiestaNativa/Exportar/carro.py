"""Paradas y recorrido del jinrikisha en la edición de salón."""
from pathlib import Path
import sys
p=Path(sys.argv[1])/'fiesta-mecanica.js'
s=p.read_text()
a=s.index('MEC.defs.sensoji =')
b=s.index('    st.upd.push',a)
s=s[:a]+"""// La ladera sin aplanar y el suelo de paso no siempre coinciden.
// Medir ambas ruedas y los dos pies sobre la superficie terminada.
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
# El extremo delantero bajaba en el diseño pero subía en la malla.
cambia("sh.rotation.x = Math.PI / 2 - .2; sh.position.set(x * .45, .82, 1.6);",
       "sh.rotation.x = Math.PI / 2 + .2; sh.position.set(x * .45, .82, 1.6);")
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
    await card(A,'人力車',en?'Rickshaw ride!':'¡Jinrikisha!',
      mensaje,'#d7261e',1600,'viento');
    if(st.dead||G._fz()!==S)return;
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
    const correr=(distancia)=>{
      ph+=distancia*2.65;U.pl.userData.run(ph,1);
      // Girar en el plano de las ruedas, no alrededor del bastidor.
      for(const w of U.W)w.rotation.z+=distancia/(.845*.95);
    };
    const ubicar=(j,q)=>{
      const {a,b,l,ang}=pasos[j],d=q*l;
      g.position.lerpVectors(a,b,q);
      g.position.y=alto(j,d)+.046;
      const previo=j?arco(ang,pasos[j-1].ang):0,despues=j<ultimo?arco(ang,pasos[j+1].ang):0;
      g.rotation.y=ang+.5*(previo*tope(1-d/1.35)+despues*tope(1-(l-d)/1.35));
      const dh=alto(j,d+2.375)-g.position.y;
      g.rotation.x=-Math.atan2(dh,2.375)*.36;
      U.pl.rotation.x=-g.rotation.x;
      U.pl.position.y=(dh+2.375*Math.sin(g.rotation.x))/.95;
    };
    const sentar=()=>{
      asiento.copy(U.seat);asiento.y=1.44-(U0.flyer?0:.126*(U0.h||1.35));
      asiento.z=.145;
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
        const k=ease(Math.min(1,t/.84)),u=tope((t-.26)/.74);
        g.position.lerpVectors(desde,llegada,k);
        g.position.y+=.11*Math.sin(k*Math.PI);
        g.rotation.set(inclina*k,R.ry+lados*k,R.inclinacion*(1-k),'YXZ');
        U.pl.rotation.z=-g.rotation.z;U.pl.rotation.x=-g.rotation.x;
        U.pl.position.y=lerp(R.pie,pie,k);
        correr((k-anterior)*dist);anterior=k;
        U0.pasajeroTV=tope((u-.62)/.38);
        o.position.lerpVectors(original,sentar(),u);o.position.y+=Math.sin(u*Math.PI)*(cerca?.45:1.15);
        o.rotation.y=dir0+arco(dir0,g.rotation.y)*u;
      },t=>t);
      for(let j=0;j<ultimo;j++){
        if(st.dead||G._fz()!==S)return;
        const {a,b,l}=pasos[j];
        let anterior=0;
        const tiempo=Math.min(1300,Math.max(735,178*Math.hypot(l,b.y-a.y)));
        await st.tween(tiempo,t=>{
          const q=j===0&&t<.35?t*t/.35*(2-t/.35):
            j===ultimo-1&&t>.65?1-(1-t)**2/.35*(2-(1-t)/.35):t;
          ubicar(j,q);correr((q-anterior)*l);anterior=q;
          o.position.copy(sentar());o.rotation.y=g.rotation.y;
          if(!cerca)o.rotation.x=.032*Math.sin(ph*1.4);
          foco.copy(g.position);foco.y+=.72;
          st.look(foco,8.75,5.66);
        },t=>t);
        tone(800+j*55,0,.08,'triangle',.048);noise(0,.12,.042,900);
        if(st.dead||G._fz()!==S)return;
        p.hist.push(p.pos);p.pos=path[j+1];p.sx.steps++;
      }
      U.pl.userData.run(0,0);bell(1047,0,.4,.07);bell(1568,.1,.5,.06);
      const fin=nodos[ultimo].clone();fin.y+=.3;
      const salto=o.position.clone(),ry=g.rotation.y,apoyo=o.rotation.x;
      await A.sleep(190);
      // El carro sale de debajo del salto y se aleja en la misma dirección.
      let distancia=0;
      const sale=t=>{
        const d=pasos[ultimo].l*t;
        ubicar(ultimo,t);correr(d-distancia);distancia=d;
      };
      await st.tween(640,t=>{
        U0.pasajeroTV=1-tope(t*3);
        o.position.lerpVectors(salto,fin,ease(t));o.position.y+=Math.sin(t*Math.PI)*(cerca?.33:.95);
        o.rotation.y=ry+arco(ry,0)*ease(t);o.rotation.x=apoyo*(1-t);
        sale(.38*t*t);
      },t=>t);
      if(st.dead||G._fz()!==S)return;
      delete U0.pasajeroTV;
      A.placeAll();A.focus(i);A.act(o,'cheer',1.36);
      // Un barrido breve al final del recorrido. Ninguna malla se encoge
      // ni cambia de material. Restaurar la parada bajo la cortina.
      await st.tween(520,t=>sale(.38+.6175*t),t=>t);
      if(!st.dead&&G._fz()===S&&window.KCINE&&!window.KCINE.off()&&!cerca){
        await window.KCINE.wipe(()=>{g.visible=false;},'viento');
      }
    }finally{
      U0.noFace=mira;U0.hold=retener;delete U0.pasajeroTV;
      o.rotation.x=0;g.position.copy(R.home);g.rotation.set(0,R.ry,R.inclinacion,'YXZ');
      U.pl.rotation.set(0,0,-R.inclinacion);U.pl.position.y=R.pie;
      U.pl.userData.run(0,0);g.visible=true;R.busy=0;
    }
    if(st.dead||G._fz()!==S)return;
""" +s[b:]
p.write_text(s)
