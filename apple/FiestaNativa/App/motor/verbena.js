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
const titulo=s=>estacion(s)||(s.st?.temaTV&&tema(s)?L(...tema(s)):'');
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
// Reloj del jardín. El destino se calcula desde la ronda y el asiento de
// turno, no desde el tiempo de pared. Al reanudar, entrar en la fase guardada.
const suaviza=(x,a,b)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
const lugar=s=>G.FZ_CRONICA_TV.id(s);
const instante=(s,k=0)=>Math.min(1,Math.max(.001,((s.round||1)-1+k/Math.max(1,s.pl.length))/Math.max(1,s.rounds)));
const noche=s=>lugar(s)==='yasaka'&&s.round>Math.floor(s.rounds*2/3);
const epocas=[
  ['Cerezos en flor','Cherry blossom season'],['Lluvias de verano','Summer rain'],
  ['El rojo de los arces','Crimson maples'],['El estanque de hielo','Frozen pond'],
  ['Sol de la mañana','Morning sun'],['Luz de poniente','Setting sun'],['Mercado nocturno','Night market']
];
function estacion(s){
  const r=(s.round-.5)/s.rounds;
  const i=lugar(s)==='ginkakuji'?Math.min(3,Math.floor(r*4)):
    lugar(s)==='yasaka'?(noche(s)?6:r<1/3?4:5):-1;
  return epocas[i]?L(...epocas[i]):'';
}
function arcoiris(H,sc){
  // Arco completo, bandas contiguas con borde degradado en ambos extremos.
  const puntos=[],tintas=[],indices=[],col=new H.Color();
  const colores=[0xbc99ff,0x9f71fc,0x619fff,0x39efc9,0xeaff8c,0xffbe58,0xff686f,0xffbcba];
  for(let a=0;a<=58;a++)for(let j=0;j<8;j++){
    const t=a*PI/58,r=31+.49*j,v=puntos.length/3;
    puntos.push(3+r*Math.cos(t),-4+r*.76*Math.sin(t),-38);
    col.set(colores[j]);
    tintas.push(col.r,col.g,col.b,(j===0||j===7?0:.61)*Math.sin(t));
    if(a&&j)indices.push(v-9,v-8,v-1,v-8,v,v-1);
  }
  const g=new H.BufferGeometry();
  g.setAttribute('position',new H.Float32BufferAttribute(puntos,3));
  g.setAttribute('color',new H.Float32BufferAttribute(tintas,4));g.setIndex(indices);
  const m=new H.Mesh(g,new H.MeshBasicMaterial({vertexColors:true,fog:false,side:H.DoubleSide,
    transparent:true,opacity:0,depthWrite:false}));
  m.visible=false;sc.add(m);return m;
}
function aliento(s,H){
  // Una malla para los cuatro hocicos. Guardar el origen al exhalar para
  // que el vapor se desprenda aunque la cabeza gire durante la respiración.
  const sc=s.board,st=s.st,N=s.pl.length*2;
  const mat=new H.MeshBasicMaterial({map:st.glow||null,color:0xe9faff,transparent:true,depthWrite:false,side:H.DoubleSide});
  const m=new H.InstancedMesh(new H.PlaneGeometry(1,1),mat,N);
  const a=m.instanceColor=new H.Float32BufferAttribute(new Float32Array(N*4),4);
  const p=new H.Object3D();
  const bocas=s.pl.map(()=>({pos:new H.Vector3(),dir:new H.Vector3(),fase:-1}));
  m.frustumCulled=false;m.visible=false;sc.add(m);
  return (t,k)=>{
    if(k<.02||!st.cam){m.visible=false;return;}
    let cuenta=0;
    for(let j=0;j<s.pl.length;j++){
      const o=s.pl[j].obj,b=bocas[j];
      if(!o||!o.visible||o.parent!==sc||o.scale.x<.2)continue;
      const fase=t/(2.41+.16*j)+j*.24,r=Math.floor(fase),u=(fase-r)*2.35;
      if(u>=1.16)continue;
      if(b.fase!==r){
        b.fase=r;const h=o.userData.h||1.4;
        o.getWorldDirection(b.dir);b.dir.y=0;b.dir.normalize();
        if(o.userData.ojosMundo){
          o.userData.ojosMundo(b.pos);b.pos.y-=.058*h;b.pos.addScaledVector(b.dir,.099*h);
        }else b.pos.copy(o.position).addScaledVector(b.dir,.285*h).y+=h*.655;
      }
      for(let l=0;l<2;l++){
        const w=u-.145*l;if(w<0||w>1)continue;
        p.position.copy(b.pos).addScaledVector(b.dir,w*(.41-.06*l));
        p.position.y+=.31*w*w-.03*w;p.position.x+=.088*w*w;
        p.quaternion.copy(st.cam.quaternion);p.scale.set(.24+.47*w,.19+.57*w,1);
        p.updateMatrix();m.setMatrixAt(cuenta,p.matrix);
        const h=4*cuenta++;
        a.array[h]=a.array[h+1]=a.array[h+2]=1;
        a.array[h+3]=k*.40*Math.sin(w*PI);
      }
    }
    m.visible=!!cuenta;m.count=cuenta;
    if(cuenta)m.instanceMatrix.needsUpdate=a.needsUpdate=true;
  };
}
function encender(s,H){
  const sc=s.board,faroles=sc.userData.farolesTV||[];
  if(!faroles.length)return;
  const tela=sc.userData.sedaTV;
  const mat=new H.MeshBasicMaterial({map:s.st.glow,color:0xff953a,blending:H.AdditiveBlending,depthWrite:false,transparent:true});
  const m=new H.InstancedMesh(new H.PlaneGeometry(1,1),mat,faroles.length);
  const p=new H.Object3D();p.rotation.x=-PI/2;p.scale.set(5.6,5.6,1);
  for(let j=0;j<faroles.length;j++){
    p.position.copy(faroles[j].position);p.position.y-=1.86;p.updateMatrix();m.setMatrixAt(j,p.matrix);
  }
  m.frustumCulled=false;sc.add(m);
  return (n,t)=>{
    m.visible=n>.03;mat.opacity=.61*n;
    if(tela)tela.emissiveIntensity=.19+1.46*n;
    for(let j=0;j<faroles.length;j++){
      const pulso=.046*Math.sin(t*2.21+j*3.6)+.018*Math.sin(t*4.5+j);
      faroles[j].material.opacity=.08+n*(.83+pulso);
    }
  };
}
function calendario(s,H,sol,amb,breve){
  const parque=lugar(s)==='ginkakuji';
  if(!parque&&lugar(s)!=='yasaka')return;
  const sc=s.board,st=s.st,doc=sc.userData;
  const arco=parque&&!breve?arcoiris(H,sc):null;
  const vaho=parque&&!breve?aliento(s,H):null;
  const luces=parque?null:encender(s,H);
  const col=[],tinte=(c,...v)=>{if(c?.isColor)col.push([c,...v.map(f=>new H.Color(f))]);};
  const reloj=[],estanques=doc.aguaTV||[];
  const eje=new H.Vector3();
  const solI=sol?.intensity||2.3,ambI=amb?.intensity||1.6;
  if(parque){
    tinte(sol?.color,0xffefe6,0xfff8ee,0xffcb87,0xe7f5ff);
    tinte(amb?.color,0xffecf5,0xe0f7ff,0xffedc7,0xe0efff);
    tinte(amb?.groundColor,0xaa816d,0x789572,0xb5754c,0xa5b7d0);
    tinte(sc.fog?.color,0xffe0e7,0xadd7e3,0xffc497,0xd2e4fc);
    tinte(doc.domoTV?.material?.color,0xfff1fc,0xe9faff,0xffcda6,0xe3eeff);
    for(const u of estanques){
      tinte(u.uDeep?.value,0x165f71,0x0b656a,0x38596b,0x659eca);
      tinte(u.uShallow?.value,0x5bbfc0,0x63bfae,0xd79b58,0xbfeaff);
      tinte(u.uHorizonte?.value,0xfbe1ee,0xc8fcff,0xffc484,0xeefbff);
      if(u.uT){const f=u.uT;u.uT={value:f.value};reloj.push(u.uT);}
    }
  }else{
    tinte(sol?.color,0xfff2d1,0xff9f54,0x99bcff);
    tinte(amb?.color,0xf6fbff,0xffd5cf,0x8698df);
    tinte(amb?.groundColor,0xe5b47a,0xa15b47,0x634575);
    tinte(sc.fog?.color,0xffeacc,0xffb49d,0x414373);
    tinte(doc.domoTV?.material?.color,0xfff6df,0xff9e8d,0x343c84);
    for(const u of estanques){
      tinte(u.uDeep?.value,0x225989,0x773e5a,0x132056);
      tinte(u.uShallow?.value,0x3cccc9,0xf39468,0x3c4e8a);
      tinte(u.uLuz?.value,0xffdfad,0xff8d54,0xffbf7b);
    }
  }
  let t=0,ultima=-1,prog=instante(s,s.res?.i||0),objetivo=prog;
  const aspas=doc.hojasTV,rosa=new H.Color(0xffc4cf),nieve=new H.Color(0xeefbff),ocre=new H.Color(0xeb5a13);
  const tono=new H.Color(),color=new H.Color();
  const miel=aspas?.instanceColor?.array.slice();
  const bajo=()=>st.ahorro||st.rescate||st.neo||st.lk?.bajoPresion?.();
  function pintar(dt){
    t+=dt;
    prog+=(objetivo-prog)*(1-Math.exp(-Math.min(dt,.15)*.72));
    const ahorrar=bajo(),helada=parque?suaviza(prog,.685,.865):0;
    if(vaho)vaho(t,ahorrar?0:helada);
    for(const u of reloj)u.value+=dt*(1-.997*helada);
    if(t-ultima<(ahorrar?.16:.05))return;
    ultima=t;
    const tarde=parque?0:suaviza(prog,.236,.55),oscuro=parque?0:suaviza(prog,.503,.732);
    let j,w;
    if(parque){
      j=prog<.374?0:prog<.625?1:2;
      w=suaviza(prog,.137+j*.25,.36+j*.25);
      doc.estacionesTV=prog;
      doc.huidaTV=suaviza(prog,.57,.753);
      const chubasco=suaviza(prog,.25,.316)*(1-suaviza(prog,.336,.419));
      doc.lluviaTV=breve||ahorrar?0:chubasco;
      doc.hieloTV=helada;
      if(arco){
        arco.material.opacity=suaviza(prog,.343,.392)*(1-suaviza(prog,.445,.52));
        arco.visible=!ahorrar&&arco.material.opacity>.02;
      }
      if(s.lily)s.lily.visible=helada<.79;
      if(aspas&&miel){
        const a=aspas.instanceColor;
        tono.copy(rosa).lerp(ocre,suaviza(prog,.425,.63)).lerp(nieve,helada).lerp(nieve,chubasco);
        for(let f=0;f<miel.length;f+=a.itemSize){
          color.fromArray(miel,f).lerp(tono,.87+helada*.13).toArray(a.array,f);
        }
        a.needsUpdate=true;
      }
      if(sol)sol.intensity=solI*(1-.32*chubasco-.13*helada);
    }else{
      j=prog<.53?0:1;w=j?oscuro:tarde;
      luces?.(suaviza(prog,.407,.673),t);
      eje.set(19-39*suaviza(prog,.02,.71),10+16*Math.sin(PI*suaviza(prog,0,.64))+14*oscuro,8-13*oscuro);
      if(sol){
        sol.userData.arcoTV=eje;sol.position.copy(sol.target.position).add(eje);
        sol.intensity=solI*(1-.27*tarde-.44*oscuro);
      }
      if(amb)amb.intensity=ambI*(1-.12*tarde-.22*oscuro);
      for(const u of estanques)u.uSun?.value?.copy(eje).normalize();
    }
    for(const f of col)f[0].copy(f[1+j]).lerp(f[2+j],w);
  }
  st.calendarioTV=k=>{objetivo=instante(s,k);};
  pintar(0);
  return pintar;
}
function montar(s){
  if(!s?.st||s.test||!tema(s)||localStorage.kFzVerbena==="0")return;
  const st=s.st,T=tema(s),H=window.THREE,sc=s.board;
  if(!H||!sc||!st.cam||!sc.children||st.verbenaTV)return;
  const breve=localStorage.kFzCam==='0'||window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const sol=sc.userData.sun||st.soles?.get(sc)||sc.children.find(o=>o.isDirectionalLight),amb=sc.children.find(o=>o.isHemisphereLight);
  const clima=calendario(s,H,sol,amb,breve);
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
    if(clima)return;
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
    clima?.(dt);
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
  s.st?.calendarioTV?.(k);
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
// Mercado de Yasaka. Se cobra una sola vez y sólo si se puede entregar.
// Los amuletos viven en mec, igual que el resto de las reglas persistentes.
const luna=[
 ['Kitsune mensajero','Fox courier','Trae hasta 3 monedas de cada rival.','Brings up to 3 coins from each rival.',5,'狐'],
 ['Sandalias de luna','Moon sandals','Tu próxima tirada simple suma 2 pasos.','Add 2 steps to your next single roll.',3,'足'],
 ['Manto de sombra','Shadow cloak','Evita dos pérdidas en casillas rojas.','Block two losses on red spaces.',2,'守'],
 ['Farol de jade','Jade lantern','Gana 3 monedas más en tu próxima azul.','Get 3 extra coins on your next blue.',1,'青'],
 ['Carta del león','Lion’s letter','Ahorra 6 monedas en tu próximo sello.','Save 6 coins on your next seal.',3,'印']
];
function permiso(s,i,k){
  const p=s?.pl?.[i],o=luna[k],r=s?.mec?.nocheTV?.[i];
  if(!p||!o||!noche(s)||!s.mec||s.round>=s.rounds||p.f<o[4]||r?.ronda===s.round)return false;
  if(k)return !r?.[k];
  if(r?.zorro)return false;
  let total=0;
  for(const q of s.pl)if(q!==p)total+=Math.min(3,q.f);
  return total>o[4];
}
function adquirir(s,i,k){
  if(!permiso(s,i,k))return;
  const p=s.pl[i],coste=luna[k][4],lista=s.mec.nocheTV||={},r=lista[i]||={};
  const traslado=s.pl.map(q=>k||q===p?0:Math.min(q.f,3));
  p.f-=coste;p.sx.spent=(p.sx.spent||0)+coste;
  r.ronda=s.round;
  if(k)r[k]=k===2?2:1;
  else{
    r.zorro=true;
    for(let j=0;j<traslado.length;j++){
      const monto=traslado[j];
      if(!monto)continue;
      const q=s.pl[j];q.f-=monto;q.sx.lost=(q.sx.lost||0)+monto;p.f+=monto;
    }
  }
  return traslado;
}
function usar(s,i,k,gastar=true){
  const r=s?.mec?.nocheTV?.[i];
  if(!r?.[k]||!noche(s))return;
  if(gastar)r[k]--;
  return {nombre:L(luna[k][0],luna[k][1]),extra:k===1?2:k===3?3:k===4?6:0};
}
async function mensajero(s,i,traslado,efecto){
  const x=s.mecX,fox=x&&!x.thiefOut&&x.thief,st=s.st,sc=s.board;
  if(!fox||!sc||st.s!==sc||st.ahorro||st.rescate||st.neo||localStorage.kFzCam==='0'||
     window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)return;
  const pos=fox.position.clone(),esc=fox.scale.clone(),ang=fox.quaternion.clone(),v=fox.visible;
  const latir=(t,dt)=>fox.userData.tick?.(t,dt,true);
  const activo=()=>!st.dead&&st.s===sc&&s.mecX===x;
  x.thiefOut=1;st.upd.push(latir);sc.add(fox);
  try{
    for(let h=0;h<=traslado.length;h++){
      const recibe=h===traslado.length,j=recibe?i:h;
      if(!recibe&&!traslado[j])continue;
      const o=s.pl[j].obj;if(!o||o.parent!==sc||!activo())continue;
      const punto=o.position;
      fox.position.copy(punto);fox.visible=true;fox.scale.setScalar(.001);
      st.look(punto,8,6,1);
      await st.tween(recibe?950:780,k=>{
        if(!activo())return;
        const t=k*k*(3-2*k),a=(t-.45)*1.86;
        fox.rotation.y=recibe?-a-1.4:1.4-a;
        fox.position.set(punto.x+(recibe?-1:1)*1.39*Math.sin(a),punto.y+.13*Math.sin(PI*k),punto.z+1.31*Math.cos(a));
        fox.scale.setScalar(Math.max(.001,Math.min(1,5*k,5-5*k)));
      });
      if(!activo())break;
      efecto(j,recibe?traslado.reduce((a,b)=>a+b,0):-traslado[j]);
    }
  }finally{
    const l=st.upd.indexOf(latir);if(l>=0)st.upd.splice(l,1);
    fox.parent?.remove(fox);fox.visible=v;fox.position.copy(pos);fox.scale.copy(esc);fox.quaternion.copy(ang);x.thiefOut=0;
  }
}
function mercado(s,i){
  const a=s.pl[i];
  return new Promise(resolve=>{
    const tarjetas=luna.map((e,k)=>'<button class="btn puestoLuna" data-luna="'+k+'" style="top:'+(92+k*82)+'px" '+
      (permiso(s,i,k)?'':'disabled')+'><i>'+e[5]+'</i><b>'+L(e[0],e[1])+'</b><span>'+L(e[2],e[3])+'</span><em>'+e[4]+'</em></button>').join('');
    const o=G.FZK.ovl('<div class="nidoCompra listaLuna"><h2>'+L('Mercado nocturno','Night market')+
      ' · '+a.f+L(' monedas',' coins')+'</h2>'+tarjetas+'<button class="btn ghost" id="out">'+
      L('Volver','Back')+'</button></div>','fz-encuentro');
    const salir=k=>{o.remove();resolve(k);};
    o.querySelector('#out').onclick=()=>salir(-1);
    o.querySelectorAll('[data-luna]').forEach(b=>b.onclick=()=>salir(+b.dataset.luna));
  });
}
const nocturno={luna,usar,permiso,adquirir,mercado,mensajero};
G.FZ_VERBENA={nocturno,calendario,instante,noche,estacion,temas,tema,titulo,montar,abrir,turno,festejo,ciervo,pantalla,trazo};
})(K.games);
