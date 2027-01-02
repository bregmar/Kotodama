// Un solo lote para el trazado de la salida enfocada, fuera del presupuesto
// de las tiradas. La brújula decide la ruta al objetivo, el mando decide el foco.
(function(G){
'use strict';
const activo=()=>localStorage.kFzCam!=='0'&&localStorage.kFzPaseo!=='0'&&
  !window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
const tau=2*Math.PI;
const suave=u=>(u=Math.min(1,Math.max(0,u)),u*u*(3-2*u));
function preparar(s){
  const st=s.st,T=window.THREE,tema=G.FZ_VERBENA?.tema(s);
  if(!st||!s.board||!T||!tema||st.guiaDePaso||!activo())return;
  // Una cinta bifurcada a ras del camino con los colores del festival local.
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([
    -.32,0,-.16, 0,0,0, .32,0,-.16, 0,0,.21,
    -.19,0,-.29, 0,0,-.20, .19,0,-.29, 0,0,-.10],3));
  g.setIndex([0,3,1,1,3,2,4,7,5,5,7,6]);
  const m=new T.MeshBasicMaterial({color:tema[3],side:T.DoubleSide,transparent:true,opacity:.92,depthWrite:false});
  m.forceSinglePass=true;
  const pasos=new T.InstancedMesh(g,m,16),aux=new T.Object3D();
  pasos.name='Luz del sendero';pasos.visible=false;pasos.frustumCulled=false;
  pasos.count=0;s.board.add(pasos);
  st.guiaDePaso={pasos,aux,tema};
  st.upd.push((_,dt)=>{
    const q=st.cruceTV;
    if(!q)return;
    if(st.ahorro||st.rescate||st.neo||st.free||st.s!==s.board){
      pasos.visible=false;if(st.sikaTV)st.sikaTV.guia.g.visible=false;return;
    }
    q.t+=Math.min(.066,dt||0);
    if(q.t<q.proximo)return;
    q.proximo=q.t+1/40;
    const r=q.opts[q.foco];
    pasos.visible=!!r&&!r.blocked;
    if(pasos.visible){
      const path=r.path;
      let previo=s.pts[q.at],k=0;
      for(let j=0;j<path.length&&k<16;j++){
        const b=s.pts[path[j]],dx=b.x-previo.x,dz=b.z-previo.z;
        const f=(q.t*1.35+.5)%1,onda=4*f*(1-f);
        const v=.35+.3*f;
        aux.position.set(previo.x+v*dx,previo.y+(b.y-previo.y)*v+.37+.05*onda,previo.z+v*dz);
        aux.rotation.y=Math.atan2(dx,dz);aux.scale.setScalar(.65+.57*onda);
        aux.updateMatrix();pasos.setMatrixAt(k++,aux.matrix);previo=b;
      }
      pasos.count=k;pasos.instanceMatrix.needsUpdate=true;
    }
    if(st.sikaTV&&q.meta!=null&&!q.wide)guiar(st.sikaTV,q,s.pts[q.at],s.pts[q.meta]);
  });
}
function abrir(s,at,opts,salida,wide){
  const st=s.st;
  if(!st.guiaDePaso||!s.pts[at])return;
  const sugerida=opts.find(o=>!o.blocked&&o.b===salida);
  const q=st.cruceTV={opts,at,wide,foco:-1,t:0,proximo:0,meta:sugerida?.b};
  return ()=>{
    if(st.cruceTV!==q)return;
    st.cruceTV=null;st.guiaDePaso.pasos.visible=false;
    if(st.sikaTV)st.sikaTV.guia.g.visible=false;
  };
}
// Dos brincos con contacto en los extremos y una reverencia mirando al
// viajero. Perfil y posición absolutos para que no se acumule deriva.
function guiar({guia:D,H},q,a,b){
  const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),t=q.t;
  if(d<1||Math.abs(a.y-b.y)>.65)return;
  const ux=dx/d,uz=dz/d,rumbo=Math.atan2(dx,dz);
  const avance=Math.min(2,Math.max(0,(t-.32)*2.22));
  const ciclo=avance%1,aire=Math.sin(Math.PI*ciclo)**2;
  const paso=(Math.floor(avance)+suave(ciclo))*.5;
  const dist=.28+Math.min(1.57,d*.55)*paso,orilla=1.16+.19*paso;
  const x=a.x+ux*dist+uz*orilla,z=a.z+uz*dist-ux*orilla,y=H(x,z);
  if(!Number.isFinite(y)||Math.abs(y-a.y)>.57){D.g.visible=false;return;}
  D.g.visible=true;
  const saludo=suave((t-1.52)/.46)-suave((t-2.14)/.58);
  const respira=Math.sin(2.65*t);
  D.g.position.set(x,y+.23*aire,z);
  D.g.rotation.set(-.115*Math.sin(tau*ciclo),rumbo-1.93*suave((t-1.08)/.6),0,'YXZ');
  const sc=D.s*suave(t/.28);
  D.g.scale.set(sc,sc*(1+.011*respira-.033*saludo),sc);
  D.u.uBow.value=.54*saludo-.12*aire+.047*respira;
  D.u.uYaw.value=-.33*suave((t-1.22)/.4)+.16*Math.sin(t*1.59);
  D.u.uTilt.value=.13*Math.sin(2*t)*suave((t-1.3)/.55);
  D.u.uTail.value=.32*Math.sin(t*16)*(.34+aire+.51*saludo);
}
G.FZ_PASEO={activo,preparar,abrir,guiar};
})(K.games);
