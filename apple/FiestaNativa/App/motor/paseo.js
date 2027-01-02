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
    if(!q){
      const fin=st.sikaTV;
      if(fin?.sale>0){
        fin.sale=Math.max(0,fin.sale-Math.min(.08,dt||0));
        fin.guia.g.scale.setScalar(fin.escala*suave(fin.sale/.27));
        if(!fin.sale||st.s!==s.board||st.neo)fin.guia.g.visible=false;
      }
      return;
    }
    if(st.ahorro||st.rescate||st.neo||st.free||st.s!==s.board){
      pasos.visible=false;if(st.sikaTV)st.sikaTV.guia.g.visible=false;return;
    }
    q.t+=Math.min(.066,dt||0);
    if(q.t<q.proximo)return;
    q.proximo=q.t+1/65;
    const r=q.opts[q.foco];
    pasos.visible=!!r&&!r.blocked;
    if(pasos.visible){
      const path=r.path;
      let previo=s.pts[q.at],k=0;
      const f=(q.t*1.17)%1,onda=Math.sin(Math.PI*f)**2;
      pasos.material.opacity=.94*suave(Math.min(f,1-f)*7);
      for(let j=0;j<path.length&&k<16;j++){
        const b=s.pts[path[j]],dx=b.x-previo.x,dz=b.z-previo.z;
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
  if(st.sikaTV){st.sikaTV.sale=0;st.sikaTV.guia.g.visible=false;}
  const q=st.cruceTV={opts,at,wide,foco:-1,t:0,proximo:0,meta:sugerida?.b};
  // Elegir una vez el lado interior del camino, lejos de fichas y de
  // casillas vecinas. En el bosque la senda vuelve junto a la entrada.
  if(st.sikaTV&&q.meta!=null&&!wide){
    const a=s.pts[at],b=s.pts[q.meta],dx=b.x-a.x,dz=b.z-a.z;
    const d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;
    let mejor=-Infinity;
    for(const lado of [-1,1]){
      let margen=Infinity;
      for(const n of s.pts){
        if(n===a||n===b)continue;
        const x=n.x-a.x,z=n.z-a.z;
        const k=Math.max(1.2,Math.min(2.65,x*ux+z*uz));
        margen=Math.min(margen,Math.hypot(x-k*ux-.5*lado*uz,z-k*uz+.5*lado*ux));
      }
      if(margen>mejor){mejor=margen;q.lado=lado;}
    }
  }
  return ()=>{
    if(st.cruceTV!==q)return;
    st.cruceTV=null;st.guiaDePaso.pasos.visible=false;
    const fin=st.sikaTV;
    if(fin?.guia.g.visible){
      fin.escala=fin.guia.g.scale.x;
      fin.sale=.27;
    }
  };
}
// Dos brincos con contacto en los extremos y una reverencia mirando al
// viajero. Perfil y posición absolutos para que no se acumule deriva.
function guiar({guia:D,H},q,a,b){
  const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),t=q.t;
  if(d<2.65){D.g.visible=false;return;}
  const ux=dx/d,uz=dz/d,rumbo=Math.atan2(dx,dz);
  const avance=Math.min(2,Math.max(0,(t-.32)*2.22));
  const ciclo=avance%1,aire=salto(ciclo);
  const paso=(Math.floor(avance)+suave(ciclo))*.5;
  // Las linternas de Kasuga están a 1,85 del eje. Dejar libre también
  // la primera casilla. Sólo importa la pendiente del tramo que pisa.
  const alto=Math.abs(a.y-b.y)>.65;
  const dist=1.26+Math.min(alto?.87:1.37,d-2.49)*paso,orilla=(q.lado||1)*(.47-.1*paso);
  const x=a.x+ux*dist+uz*orilla,z=a.z+uz*dist-ux*orilla,y=H(x,z);
  if(!Number.isFinite(y)||Math.abs(y-a.y)>.57){D.g.visible=false;return;}
  D.g.visible=true;
  const saludo=suave((t-1.84)/.46)-suave((t-2.46)/.58);
  const respira=Math.sin(2.65*t);
  patas(D,ciclo);
  const pata=D.u.cvPaso.value;
  const atiende=suave((t-1.21)/.3)-suave((t-1.51)/.5);
  pata[2]=.125*aire+.14*atiende+.056*Math.sin(3.8*t);
  pata[3]=-.096*aire-.12*atiende-.076*Math.sin(4.12*t-.62);
  D.g.position.set(x,y+.23*aire,z);
  const vuelta=suave((t-1.23)/.61);
  D.g.rotation.set(cabeceo(ciclo),rumbo-(q.lado||1)*2.52*vuelta,.075*Math.sin(Math.PI*vuelta),'YXZ');
  const sc=D.s*suave(t/.28);
  D.g.scale.set(sc,sc*(1+.011*respira-.033*saludo-.059*apoyo(ciclo)),sc);
  D.u.uBow.value=.54*saludo-.12*aire+.047*respira;
  D.u.uYaw.value=-(q.lado||1)*.44*suave((t-.71)/.5)+.12*Math.sin(t*1.59);
  D.u.uTilt.value=.13*Math.sin(2*t)*suave((t-1.3)/.55);
  D.u.uTail.value=.32*Math.sin(t*16)*(.34+aire+.51*saludo);
}
// Al despegar recoge las manos, extiende los corvejones y recoge las
// patas de atrás al abrir las delanteras. Cero exacto al tocar suelo.
function salto(k){
  const u=Math.min(1,Math.max(0,(k-.14)/.67));
  const arco=4*u*(1-u);
  return arco*suave(arco*4);
}
function apoyo(k){return suave(k/.085)-suave((k-.085)/.115)+suave((k-.77)/.105)-suave((k-.875)/.125);}
function cabeceo(k){return -.112*(suave((k-.046)/.25)-suave((k-.31)/.26))+
  .103*(suave((k-.5)/.23)-suave((k-.79)/.21));}
function patas(d,k){
  const p=d.u.cvPaso.value;
  const manos=suave((k-.025)/.235)*(1-suave((k-.685)/.135));
  const empuje=suave((k-.118)/.17)*(1-suave((k-.788)/.205));
  p[0]=manos*(.43-.82*suave((k-.347)/.331));
  p[1]=empuje*(.35-.76*suave((k-.245)/.35));
}
G.FZ_PASEO={activo,preparar,abrir,guiar,patas,salto,cabeceo};
})(K.games);
