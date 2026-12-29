// Kinkaku-ji · El otro lado del estanque. La geometría del pabellón ya
// pertenece al tablero. El reflejo sólo necesita otra transformación.
(() => {
'use strict';
const G=K.games, pi=Math.PI;
const ease=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*k*(10+k*(6*k-15));};
const quieto=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||window.localStorage?.kCine==='0'||window.localStorage?.kFzCam==='0';
const vivo=S=>!S.st.dead&&G._fz()===S;
function capa(host,n){
  if(!host?.appendChild)return;
  const o=document.createElement('div');
  o.className=n;o.setAttribute('aria-hidden','true');o.style.opacity='0';
  host.appendChild(o);return o;
}
function liberar(g){
  const recursos=new Set();
  g.traverse(o=>{if(o.geometry)recursos.add(o.geometry);if(o.material)recursos.add(o.material);});
  for(const r of recursos)r.dispose();
}
function mundo(S,encendido){
  const {board:b,st}=S;
  if(!b||!st||st.dead)return;
  b.userData.lagoDorado=+encendido;
  st.espejoDe=encendido?b:null;
  if(st.marea||!encendido)return;
  const velo=capa(st.host,'fz-reflejo');
  const mover=()=>{
    const estado=+(st.s===b&&!st.render2&&!st.free&&!!b.userData.lagoDorado);
    if(velo&&estado!==mover.antes){velo.style.opacity=estado;mover.antes=estado;}
  };
  st.marea=mover;st.upd.push(mover);mover();
  st.finLago=()=>{
    st.replegarLago?.();
    const i=st.upd.indexOf(mover);if(i>=0)st.upd.splice(i,1);
    velo?.remove();st.marea=st.finLago=null;st.espejoDe=null;
    delete b.userData.lagoDorado;
  };
}
function restaurar(S){
  if(S.mec?.lago?.girado&&G.FZ_PASAJES.espejo(S))mundo(S,true);
}
// Compartir el reloj del tablero. La tarjeta de colección y el salto se
// ejecutan a la vez, también al pausar o abandonar el turno.
async function carpa(A,i,at,n){
  const S=A.S,st=S.st,T=window.THREE,p=S.pts?.[at],o=S.pl[i]?.obj;
  if(!p||!o||!T||!vivo(S)||st.s!==S.board||!G.FZ_DESPERTAR?.carpa||st.rescate)return;
  const pez=G.FZ_DESPERTAR.carpa(),base=o.position.clone();
  const signo=base.x>1?-1:1;
  const giro=Math.atan2(st.camP.x-base.x,st.camP.z-base.z);
  const dx=Math.cos(giro)*signo,dz=-Math.sin(giro)*signo;
  const suave=quieto();
  const dest=base.clone().setY(base.y+2.38);
  o.userData?.saludo?.(true);
  pez.visible=false;S.board.add(pez);
  const quitar=()=>{if(pez.parent){pez.removeFromParent();liberar(pez);}};
  try{
    await st.tween(suave?790:1120,k=>{
      const salto=suave?1:Math.sin(pi*k),lado=.64+salto*.91;
      pez.visible=true;
      pez.scale.setScalar(.53*(ease(0,.16,k)-ease(.79,1,k)));
      pez.position.set(base.x+lado*dx,base.y+.45+2.36*salto,base.z+lado*dz);
      pez.rotation.set(suave?0:1.09*(2*k-1),giro+signo*(.73-1.7*k),.18*signo);
      pez.children[1].rotation.y=suave?0:.45*Math.sin(k*pi*6);
    },k=>k);
    if(!suave&&vivo(S)&&!st.ahorro)st.burst(dest,['#fffbe4','#ffe472','#aaffec'],n===3?19:9,{size:.29,spd:1.72,life:720,g:1.3});
  }finally{quitar();}
}
// El guardián tiene su propio esqueleto. Nunca liberar las texturas
// compartidas con un jugador ni esperar a la red en mitad de un turno.
function despertar(){
  let dragon,fin=false;
  const retirar=o=>{o.removeFromParent();o.userData.dispose?.();};
  G.FZ_HAKU.mon(1.95).then(o=>{
    if(!o)return;
    if(fin){retirar(o);return;}
    o.userData.pedestal=true;
    o.name='Guardián del espejo';dragon=o;
  }).catch(()=>{});
  return {vuelo(sc,k,asp){
    if(!dragon)return 0;
    if(!dragon.parent)sc.add(dragon);
    const u=ease(.035,.71,k),a=pi*u;
    const h=Math.sin(a),x=Math.cos(a);
    dragon.visible=k>.035&&k<.71;
    // En vertical, el hocico queda adelantado respecto al origen.
    // Compensarlo con posición, sin comprimir el cuerpo ni recortar la cara.
    const estrecho=1-ease(.53,1.05,asp);
    dragon.scale.setScalar(1-.29*estrecho);
    dragon.rotation.set(.17*x,.26+.25*x,.12*Math.cos(2*a));
    dragon.position.set(-x*(2.89-1.92*estrecho)-.92*estrecho,-3.78+4.23*h,4.31+.51*h);
    return ease(.064,.24,k)-ease(.47,.76,k);
  },cerrar(){fin=true;if(dragon)retirar(dragon);dragon=null;}};
}
function construir(S,guardian){
  const T=window.THREE,sc=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.06,120);
  const raiz=S.templeObj.children[0];
  const cielo=new T.Color(0x4f87ad);
  sc.background=cielo;sc.fog=new T.Fog(0x96d3d3,17,44);
  const oro=new T.DirectionalLight(0xffdfab,2.25);oro.position.set(-3,6,4);
  sc.add(oro,new T.HemisphereLight(0xfff5df,0x7ebbd8,1.74));
  const a=raiz.clone(),b=raiz.clone();
  a.position.y=.12;b.position.y=-.12;b.scale.y*=-1;
  sc.add(a,b);
  const piezas=G.FZ_FX2.B();
  for(let j=-9;j<=9;j++){
    const x=j*2.5, z=-10-2*Math.sin(j*2),h=4+Math.cos(j*3)+Math.sin(j*.48)*2;
    for(const d of [-1,1]){
      // Perfil quebrado de las crestas. La pendiente se espeja en el agua.
      piezas.seg([x,0,z],[x+.85*Math.sin(j),d*h,z+.95],4.93,.44,d>0?0x386994:0x216489,'cone');
    }
    if(Math.abs(j)>=2){
      for(const d of [-1,1]){
        piezas.add('cyl',x,d*.87,-2,.22,1.74,.22,0x422838);
        for(let k=0;k<4;k++){
          const y=.89+.42*k,off=.22*Math.cos(j+k),alto=1.17+.28*Math.sin(j*2)+k*.09;
          piezas.seg([x+off,d*y,-2],[x,d*(y+alto),-2],1.62-.27*k,.04,
            [0x193e52,0x195356,0x286c60,0x609174][k],'cone');
        }
        piezas.add('box',x,.14*d,-2,2.6,.3,1.55,0x413a55);
      }
    }
  }
  // Centenares de motas talladas en una sola malla, sin partículas por cuadro.
  const polvo=G.FZ_FX2.B();
  for(let j=0;j<154;j++){
    const x=18*Math.sin(j*4.31),z=4.49*Math.cos(j*3.7),y=7.8*Math.sin(j*.85);
    polvo.add('ico',x,y,z,.047,.127,.052,j%3?0xffd575:0xaeffec,0,0,j*1.3);
  }
  const luces=polvo.mesh({cast:false,m:{emissive:0xffd393,emissiveIntensity:.48}});
  sc.add(piezas.mesh({cast:false}),luces);
  // El cielo, el agua y el fondo del lago se funden detrás de las dos
  // fachadas. La transparencia del agua permite seguir la silueta sumergida.
  const pano=new T.Mesh(new T.PlaneGeometry(90,66),new T.ShaderMaterial({
    vertexShader:`varying vec2 p;void main(){p=position.xy;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;
      void main(){
        vec3 c=mix(vec3(.12,.40,.62),vec3(.004,.023,.112),smoothstep(0.,24.,abs(p.y)));
        float sol=distance(p,vec2(4.2,8.6));
        c+=vec3(1.,.58,.19)*(.72*exp(-sol*.19)+.98*(1.-smoothstep(3.19,3.23,sol)));
        float niebla=sin(.84*p.y+.57*sin(p.x*.39))*.18+.18;
        c=mix(c,vec3(.39,.80,.80),niebla*exp(-abs(p.y)*.08));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`}));
  pano.position.z=-16;sc.add(pano);
  const ondas=new T.Mesh(new T.PlaneGeometry(72,52),new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{tiempo:{value:0},anillo:{value:0},vuelo:{value:0}},
    vertexShader:`varying vec2 p;void main(){p=position.xy;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float tiempo,anillo,vuelo;
      void main(){
        float r=length(p+vec2(0.,4.35)),b=sin(1.78*p.x+.88*tiempo);
        float ola=sin(p.y*22.+b*1.2+tiempo*1.76)+.45*sin(p.y*40.-p.x*5.+tiempo*3.);
        float luz=smoothstep(.92,1.42,ola)*(.59+.4*b);
        float pulso=exp(-abs(2.8*(r-anillo)))*(.3+.7*cos(r*14.-tiempo*3.));
        float eco=r-2.35-.45*sin(tiempo*2.4);
        pulso+=vuelo*exp(-abs(eco)*1.55)*smoothstep(.57,.99,cos(eco*19.-tiempo*7.+b));
        vec3 c=vec3(.017,.26,.42)+vec3(.92,.62,.12)*luz+vec3(.44,1.,.88)*pulso;
        gl_FragColor=vec4(c,clamp(.29+.51*luz+.66*pulso,.16,.90));
        #include <colorspace_fragment>
      }`}));
  ondas.rotation.x=-pi/2;sc.add(ondas);
  const koi=G.FZ_DESPERTAR.carpa(),peces=[koi,koi.clone(),koi.clone()];
  sc.add(...peces);
  const agua=ondas.material.uniforms;
  const pintar=(r,k)=>{
    const t=k*6.5;
    const salto=ease(.06,.32,k),giro=ease(.33,.88,k),baja=ease(.17,.64,k);
    agua.vuelo.value=guardian?.vuelo(sc,k,S.st.cam.aspect)||0;
    agua.tiempo.value=t;agua.anillo.value=14*ease(.26,.91,k);
    luces.position.y=Math.sin(t*.73)*.54;luces.rotation.y=t*.13;
    for(let j=0;j<3;j++){
      const q=peces[j],angulo=j*2*pi/3+t*1.47,dist=3.27-1.69*giro;
      const u=Math.max(0,Math.min(1,(k-.09-.037*j)/.55));
      q.position.set(dist*Math.cos(angulo),Math.sin(u*2*pi)*1.22,4.35+dist*.63*Math.sin(angulo));
      q.rotation.set(-Math.cos(u*2*pi)*.68,-angulo,Math.cos(angulo)*.18);
      q.children[1].rotation.y=.49*Math.sin(8*t+j);
      q.scale.setScalar(.43*(1-ease(.67,.84,k)));
    }
    const asp=S.st.cam.aspect;
    if(cam.aspect!==asp){cam.aspect=asp;cam.updateProjectionMatrix();}
    const z=17.7+Math.max(0,1/asp-1)*2.4;
    cam.position.set((1-salto)*2.3,5.2-3.1*baja,z-2.4*salto);
    cam.lookAt(0,2.20-5.41*ease(.22,.71,k),.1);
    cam.rotateZ(pi*giro);
    r.render(sc,cam);
  };
  return {pintar,fin(){sc.remove(a,b);liberar(sc);}};
}
async function girar(A,abrir){
  const S=A.S,st=S.st;
  if(!vivo(S)||!S.board)return;
  const ov=st.host?.closest?.('#fzov'),n=G.FZK;
  const simple=quieto()||st.rescate||st.ahorro||!S.templeObj?.children?.length||!G.FZ_FX2||st.render2||!ov;
  const sujeto=S.pl[S.ord?.[0]??S.cur]?.obj?.position||S.pts?.[S.startAt];
  const fijar=(ojo,at)=>{
    st.camAt.copy(at);st.camP.copy(ojo);st.camT.copy(ojo);
    st._la?.copy(at);st._cp?.copy(ojo);st._lift=0;
  };
  const inicio=st.camP.clone(),foco=st.camAt.clone(),orb=st.orbOn;
  const velo=capa(st.host,'fz-agua-oro'),plano=st.render2;
  let guardian,toma,hecho=false,cerrado=false,avisos=0;
  function cambio(){
    if(hecho)return;
    hecho=true;mundo(S,abrir);
    if(!sujeto)return;
    st.orbOn=orb;
    st.look(sujeto.clone(),10,9,0,true);
    fijar(st.camT,st.camAt);
  }
  function fin(){
    if(cerrado)return;
    cerrado=true;
    if(st.render2===pintar)st.render2=plano;
    st.orbOn=orb;st.replegarLago=null;
    ov?.classList.remove('fz-cristal');velo?.remove();
    guardian?.cerrar();guardian=null;
    toma?.fin();toma=null;
    if(!abrir)st.finLago?.();
  }
  let instante=0;
  const pintar=r=>toma.pintar(r,instante);
  st.replegarLago=fin;
  try{
    ov?.classList.add('fz-cristal');
    if(simple){
      if(velo&&!st.render2)await st.tween(840,k=>{
        if(k>.48)cambio();
        velo.style.opacity=.9*Math.sin(pi*k);
      },k=>k);
    }else{
      if(abrir&&window.localStorage?.kFzGuardian!=='0'&&G.FZ_HAKU?.on?.())guardian=despertar();
      st.orbOn=false;
      const T=window.THREE,agua=new T.Vector3(-3.45,.18,-3.12),ojo=new T.Vector3(-2,5.2,5.18);
      const a=agua.clone(),b=ojo.clone(),dur=abrir?5960:3250;
      await st.tween(dur,k=>{
        if(cerrado||st.dead)return;
        const u=ease(0,.24,k),fade=ease(.169,.24,k)-ease(.24,.321,k)+ease(.774,.869,k)-ease(.869,1,k);
        velo.style.opacity=fade;
        if(k<.24){
          a.lerpVectors(foco,agua,u);b.lerpVectors(inicio,ojo,u);b.y+=Math.sin(u*pi)*6;
          fijar(b,a);
        }else if(k<.869){
          if(!toma){
            toma=construir(S,guardian);st.render2=pintar;
          }
          const v=(k-.24)/.629;
          instante=abrir?v:1-v;
        }else if(!hecho){
          st.render2=plano;cambio();
        }
        if(k>.13&&!avisos){n?.fxNoise?.(0,1.18,.042,670);avisos++;}
        if(k>.385&&avisos===1){n?.tone?.(abrir?315:890,0,.84,'sine',.055,abrir?890:315);avisos++;}
        if(k>.635&&avisos===2){n?.fxNoise?.(0,1.3,.056,1280);avisos++;}
        if(k>.849&&avisos===3){n?.sfx?.coin?.();avisos++;}
      },k=>k);
    }
  }finally{
    if(!cerrado&&vivo(S))cambio();
    fin();
  }
}
G.FZ_LAGO={girar,restaurar,carpa};
})();
