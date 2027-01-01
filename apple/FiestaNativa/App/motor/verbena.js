// Once atardeceres. Se tiñe la luz existente, sin segunda cámara ni sombras nuevas.
// Una sola textura pequeña y una sola tanda de geometría por tablero.
(function(G){
'use strict';
const PI=Math.PI, tau=2*PI, L=(es,en)=>window.KFJ?.en?en:es;
const temas={
 sensoji:['La noche de los cien faroles','Night of a hundred lanterns',0x594693,0xffb875,0xbb6693,112,'farol'],
 chureito:['Una ola de cerezos','Cherry blossom tide',0xefa6da,0xffe7cf,0xffbfdb,94,'flor'],
 katsuoji:['¡A un sello de la victoria!','One stamp from victory!',0xcc6684,0xffbc75,0xf7986d,38,'daruma'],
 kinkakuji:['El lago de oro','Lake of gold',0xc27762,0xffd55d,0xffa344,60,'arce'],
 ginkakuji:['Plata bajo la luna','Moonlit silver',0x6c79bd,0xbef2ff,0xbcb3ed,48,'luna'],
 nara:['El bosque de las luciérnagas','Firefly forest',0x346778,0xffed94,0x9acac0,104,'luz'],
 yasaka:['El rugido del león','Roar of the lion',0xb24c40,0xffca55,0xe58667,38,'abanico'],
 kasuga:['El sendero de bronce','Path of bronze',0x524385,0xff9e47,0xa178aa,72,'bronce'],
 zojoji:['El viento de los deseos','Wishing wind',0x5b67bd,0xffc071,0xbc94d4,72,'molino'],
 shibuya:['Todos en las pantallas','City of superstars',0x7551ce,0xff94d6,0x7569df,48,'neon'],
 kabuki:['Se alza el gran telón','The grand curtain rises',0xa04663,0xffd495,0xc56452,44,'teatro']
};
const tema=s=>temas[G.FZ_CRONICA_TV.id(s)];
const titulo=s=>s.st?.temaTV&&tema(s)?L(...tema(s)):'';
function trazo(g,tipo){
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const punto=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()};
  const oro='#ffde84',rojo='#fd392e',marfil='#fffce2',tinta='#311432';
  g.translate(64,64);
  if(['farol','bronce','daruma'].includes(tipo)){
    const dar=tipo==='daruma',metal=tipo==='bronce';
    const f=g.createRadialGradient(-9,-8,3,0,0,51);
    f.addColorStop(0,marfil);f.addColorStop(.46,metal?oro:'#ffad29');f.addColorStop(1,metal?'#643922':'#be0b24');
    if(!dar){
      rect(-24,-57,48,9,tinta);rect(-21,47,42,8,tinta);
      rect(-3,55,6,8,oro);rect(-19,-49,38,3,oro);
    }
    g.save();g.scale(dar?1:.82,1);punto(0,0,50,f);
    if(dar){
      punto(0,-10,33,marfil);
      for(const x of [-15,15]){punto(x,-15,9,tinta);punto(x-2,-18,3,marfil);rect(x-9,-32,18,4,tinta)}
      rect(-16,7,32,5,tinta);rect(-10,27,20,8,oro);
    }else{
      for(let j=-40;j<=40;j+=10){const r=Math.sqrt(2500-j*j);rect(-r,j,2*r,2,'#9c301f')}
      if(metal)for(let x=-30;x<=30;x+=15)rect(x,-38,4,76,'#492435');
      else {punto(0,0,17,marfil);punto(0,0,10,rojo)}
    }
    g.restore();return;
  }
  if(tipo==='luz'||tipo==='luna'){
    const f=g.createRadialGradient(0,0,0,0,0,64);
    f.addColorStop(0,marfil);f.addColorStop(.18,tipo==='luz'?'#dafa54':'#aaeaff');
    f.addColorStop(1,'rgba(170,249,222,0)');punto(0,0,64,f);
    if(tipo==='luna'){
      g.strokeStyle=marfil;g.lineWidth=9;g.beginPath();g.arc(0,-3,31,0,PI*1.23);g.stroke();
    }
    return;
  }
  if(tipo==='abanico'||tipo==='teatro'){
    g.translate(0,35);
    for(let j=-5;j<=5;j++){
      g.save();g.rotate(j*.164);g.fillStyle=j%2?rojo:oro;g.beginPath();g.moveTo(0,0);
      g.lineTo(-8,-81);g.lineTo(8,-81);g.fill();rect(-1,-80,2,91,tinta);g.restore();
    }
    punto(0,0,7,oro);return;
  }
  const n=tipo==='arce'?7:tipo==='flor'?5:4;
  for(let j=0;j<n;j++){
    g.rotate(tau/n);g.fillStyle=tipo==='arce'?(j%2?oro:'#ff9635'):tipo==='flor'?(j%2?'#ffc7e2':marfil):j%2?'#4ce6ef':'#ff5d9f';
    g.beginPath();g.moveTo(0,0);
    if(tipo==='flor'){
      g.bezierCurveTo(-37,-36,-16,-62,0,-43);g.bezierCurveTo(16,-62,37,-36,0,0);
    }else{
      g.lineTo(-12,-30);g.lineTo(tipo==='molino'?32:0,-58);g.lineTo(10,-23);
    }
    g.fill();
  }
  punto(0,0,9,oro);
}
function lote(s,H,T){
  const cv=document.createElement('canvas');cv.width=cv.height=128;
  trazo(cv.getContext('2d'),T[6]);
  const tex=new H.CanvasTexture(cv);tex.colorSpace=H.SRGBColorSpace;
  const material=new H.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,opacity:0,fog:false});
  const m=new H.InstancedMesh(new H.PlaneGeometry(1,1),material,T[5]);
  m.name='Faroles · '+T[0];m.frustumCulled=false;m.visible=false;
  const posicion=new H.Object3D(),st=s.st,datos=[];
  for(let j=0;j<T[5];j++){
    const p=j*2.3999632297,r=9+((j*13)%29);
    datos.push({x:r*Math.sin(p),z:r*Math.cos(p),p,j});
  }
  const tipo=T[6],farol=tipo==='farol'||tipo==='bronce',luz=tipo==='luz';
  s.board.add(m);
  return function pintar(t,k,ligero){
    m.visible=k>0&&!st.free&&!st.render2&&!(st.ahorro||st.rescate||st.neo);
    if(!m.visible)return;
    m.count=ligero?Math.min(24,T[5]):T[5];material.opacity=k*(luz?.86:.94);
    const centro=st.camAt;
    for(let i=0;i<m.count;i++){
      const d=datos[i],p=d.p,a=p+t*(luz?1.34:.65),b=(d.j*.373+t*(farol?.043:.071))%1;
      const ola=tipo==='flor'?2.9*Math.sin(d.x*.23-t*1.46):0;
      const y=luz?1.2+Math.sin(a)*.83:farol?3.6+b*10:tipo==='arce'?1.1+6*(1-b):6+ola+6*(1-b);
      const escala=(farol?1.07:luz?.49+.24*Math.sin(3*a):tipo==='flor'?.56:.8)*Math.min(1,Math.min(b,1-b)*10);
      posicion.position.set(d.x+Math.cos(a)*1.6,centro.y+y,d.z+Math.sin(a)*1.25);
      posicion.quaternion.copy(st.cam.quaternion);posicion.rotateZ(farol?.12*Math.sin(a):tipo==='molino'?2.7*a:tipo==='daruma'||tipo==='abanico'?.36*Math.sin(a):a);
      posicion.scale.setScalar(escala);posicion.updateMatrix();m.setMatrixAt(i,posicion.matrix);
    }
    m.instanceMatrix.needsUpdate=true;
  };
}
function montar(s){
  if(!s?.st||s.test||!tema(s)||localStorage.kFzVerbena==="0")return;
  const st=s.st,T=tema(s),H=window.THREE,sc=s.board;
  if(!H||!sc||!st.cam||!sc.children||st.verbenaTV)return;
  const breve=localStorage.kFzCam==='0'||window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const sol=sc.userData.sun||st.soles?.get(sc),amb=sc.children.find(o=>o.isHemisphereLight);
  const paleta=[],vincular=(color,objetivo,fuerza)=>{
    if(color?.isColor)paleta.push([color,color.clone(),new H.Color(objetivo),fuerza]);
  };
  vincular(sol?.color,T[3],.78);vincular(amb?.color,T[2],.48);vincular(amb?.groundColor,T[4],.33);
  vincular(sc.fog?.color,T[4],.51);vincular(sc.userData.domoTV?.material?.color,T[2],.77);
  const agua=sc.userData.aguaTV;
  if(agua)for(const u of agua){
    vincular(u.uSky?.value,T[4],.83);vincular(u.uLuz?.value,T[3],.85);
    vincular(u.uHorizonte?.value,T[3],.75);vincular(u.uMedio?.value,T[4],.76);
    vincular(u.uShallow?.value,T[4],.43);
  }
  // El paisaje acompaña también el resto de la partida. Se interpolan
  // siempre los valores originales. El último atardecer arranca en el
  // color ya alcanzado y no necesita otra luz, textura ni pasada.
  let tiempo=0,proximo=0,matiz=0,inicio=null;
  function luz(v){
    for(let j=0;j<paleta.length;j++){
      const p=paleta[j];
      p[0].copy(p[1]).lerp(p[2],p[3]*v);
    }
  }
  let pintar,t=0,ultimo=-1,pulso=0,fase=0,telon=0;
  const presion=()=>!!(st.ahorro||st.rescate||st.lk?.bajoPresion?.());
  // Repartir la preparación durante la penúltima ronda. Nada se crea al tirar o saltar.
  st.verbenaTV=dt=>{
    if(st.s!==sc)return;
    if(st.free||st.render2){pintar?.(t,0,true);return;}
    if(st.vivaTV)st.vivaTV.t+=dt;
    if(!st.temaTV){
      tiempo+=dt;
      if(!breve&&tiempo>=proximo&&!presion()&&!st.neo&&!st.scoreTV){
        const carrera=s.mec?.carreraDaruma;
        let avance=0;
        if(carrera){for(const p of s.pl)avance=Math.max(avance,(p.lan||0)/6)}
        else avance=Math.max(0,((s.round||1)-1)/Math.max(1,(s.rounds||1)-1));
        const evento=st.vivaTV;
        const ola=evento&&evento.t<2.36?Math.sin(PI*evento.t/2.36)**2:0;
        const tarde=.29*Math.min(1,avance)+.04*(1-Math.cos(tiempo*.19));
        const meta=tarde+ola*(evento?.sello?.27:.13);
        matiz+=(meta-matiz)*.35;luz(matiz);
        proximo=tiempo+(ola>.001?.067:.16);
      }
      if(!pintar&&!breve&&s.round>0&&(s.round+1===s.rounds||s.mec?.carreraDaruma&&s.pl.some(p=>p.lan===4))&&!presion()){
        pintar=lote(s,H,T);
      }
      return;
    }
    t+=dt;
    const bajo=presion();
    if(!pintar&&!breve&&!bajo)pintar=lote(s,H,T);
    if(t-ultimo<(bajo?1/10:1/24))return;
    ultimo=t;
    const k=breve?1:Math.min(1,t*.33),v=k*k*(3-2*k);
    if(inicio==null)inicio=matiz;
    luz(inicio+(1-inicio)*v);
    pintar?.(t,v,bajo);
    const final=st.temaTV==='festival';
    if(T[6]==='teatro'&&s.tablas?.telones&&!breve&&telon<1&&
       (telon>0||!document.querySelector('.fz-rd'))){
      telon=bajo?1:Math.min(1,telon+1/65);
      const k=telon*telon*(3-2*telon);
      s.tablas.telones.forEach((c,j)=>{
        c.scale.x=2-k;c.position.x=(j?1:-1)*(9+10*k);
      });
    }
    if(t>pulso&&fase<(final?8:4)&&!breve&&!bajo&&!G.FZ_CURM&&!st.scoreTV&&!st.neo&&
       !K.VOZ?.hablando?.()&&!document.querySelector('.fzr-ov,.kc-card,.fz-mpov,.fz-rd')){
      const snd=G.FZ_FINAL?.snd;
      if(fase%4===0)snd?.taiko?.(0,final?.28:.18);
      else if(fase%4===2)snd?.ka?.(0,.1);
      fase++;pulso=t+(final?.5:.8);
    }
  };
}
function abrir(s){
  const st=s.st;if(!st||st.temaTV||!tema(s)||localStorage.kFzVerbena==="0")return;
  st.temaTV='ocaso';
  for(const p of s.pl)p.obj?.userData?.expresionMini?.('focus',1.1);
  G.FZ_FINAL?.snd?.gong?.(0,.4);K.MUS?.planoFiesta?.();
}
function turno(s,k){
  const st=s.st;if(st?.temaTV!=='ocaso'||k<s.pl.length/2)return;
  st.temaTV='festival';K.MUS?.planoFiesta?.();
  G.FZ_OIDO?.evento?.('paisaje',G.FZ_CRONICA_TV.id(s));
}
function festejo(s,i,sello){
  if(!s.st||!s.pl[i])return;
  s.st.vivaTV={i,sello,t:0};
  if(G.FZ_CRONICA_TV.id(s)==='shibuya'&&s.pl.every(p=>p.c?.pj))G.FZ_BIOMBOS?.fotos(s);
}
function ciervo(s,D){
  const v=s?.st?.vivaTV,p=v&&s.pl[v.i]?.obj?.position;
  if(!D.home||!p||D.ctl){D.pasoTV=null;return;}
  if(!D.pasoTV||D.pasoTV.v!==v){
    if(v.t>.3)return;
    const x=p.x-D.home.x,z=p.z-D.home.z,d=Math.hypot(x,z);
    if(d<2||d>15)return;
    D.pasoTV={x,z,d,v};
  }
  const {x:difX,z:difZ,d}=D.pasoTV;
  const t=Math.min(1,v.t/4.2),f=Math.sin(PI*t)**2;
  const k=.88*f/d;
  D.g.position.set(D.home.x+difX*k,D.home.y+.056*Math.abs(Math.sin(4*t*PI))*f,D.home.z+difZ*k);
  if(t===1)D.pasoTV=null;
  D.tgt.bow=.21*f;D.tgt.tilt=.18*f;D.wag=Math.max(D.wag||0,.15);
}
function pantalla(s,g,w,h,t,todos){
  const u=s.album?.relato?.ultima;
  if(!G.FZ_BIOMBOS||(!todos&&!u)||todos&&!s.st.temaTV||s.st.neo)return false;
  const ids=todos?s.pl.map((_,i)=>i):u.ganan;
  const {retrato,texto}=G.FZ_BIOMBOS;
  g.save();g.fillStyle='#1c1644';g.fillRect(0,0,w,h);
  const col=w/ids.length;
  ids.forEach((i,j)=>{
    const x=col*(j+.5),y=h*.51;
    g.fillStyle=G.FZK.COLS[i];g.fillRect(j*col,0,col,6);
    retrato(s,g,i,x,y,Math.min(.39*col,h*.265),.06*Math.sin(t*2+j));
    texto(g,s.pl[i].name,x,h*.874,Math.min(h*.091,col*.17),'#fff9d4',col*.89);
  });
  texto(g,todos?'SHIBUYA':L('¡Victoria!','Victory!'),w*.5,h*.119,h*.119,'#ffde7e');
  g.restore();return true;
}
G.FZ_VERBENA={temas,tema,titulo,montar,abrir,turno,festejo,ciervo,pantalla,trazo};
})(K.games);
