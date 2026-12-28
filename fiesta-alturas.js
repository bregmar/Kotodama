// Amanecer sobre el mar de nubes y noche sobre Shibuya.
// Un mismo escenario continuo para el ascenso, la elección y el desenlace.
(() => {
'use strict';
const G=K.games,{sin,cos,PI}=Math,tau=PI*2;
const tramo=(a,b,t)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x);};
const mezcla=(a,b,t)=>a+(b-a)*t;
const B=()=>G.FZ_FX2.B();
function poner(g,o,x=0,y=0,z=0,k=1){g.add(o);o.position.set(x,y,z);o.scale.setScalar(k);return o;}
const tinta=0x29213e,laca=0xc52221,oro=0xffaf36,cobre=0x974627,crema=0xffecb9;
function pintura(T,w,h,dibuja){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  dibuja(cv.getContext('2d'),w,h);
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
  return tex;
}
function mundo(T,s,noche){
  let semilla=noche?2001:107;
  const azar=()=>((semilla=Math.imul(semilla,1664525)+1013904223>>>0)/4294967296);
  const halo=pintura(T,96,96,c=>{
    const g=c.createRadialGradient(48,48,0,48,48,48);
    [[0,1],[.13,.77],[.35,.3],[.63,.075],[1,0]].forEach(([k,a])=>g.addColorStop(k,'rgba(255,255,255,'+a+')'));
    c.fillStyle=g;c.fillRect(0,0,96,96);
  });
  const luz=(g,x,y,z,r,color,intensidad=.58)=>{
    const o=poner(g,new T.Sprite(new T.SpriteMaterial({color,map:halo,depthWrite:false,transparent:true,
      opacity:intensidad,toneMapped:false,blending:T.AdditiveBlending})),x,y,z,r);
    return o;
  };
  const sombra=(g,x,y,z,w,h)=>{
    const o=poner(g,new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
      color:0x210f32,map:halo,transparent:true,opacity:.9,depthWrite:false})),x,y,z);
    o.rotation.x=-PI/2;return o;
  };
  function lote(g,b,brillo=false){
    const m=brillo?new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}):null;
    return poner(g,b.mesh({cast:false,mat:m,m:{roughness:.72}}));
  }
  function vista(cam,x,y,z,tx,ty,tz,fov){
    const vertical=1-tramo(.43,1.35,cam.aspect);
    cam.fov=fov+vertical*22;
    cam.updateProjectionMatrix();
    cam.position.set(x,y,z+vertical*1.1);cam.lookAt(tx,ty,tz);cam.updateMatrixWorld();
  }
  s.background=pintura(T,768,768,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    const colores=noche?['#0d133a','#291c67','#7045ab','#f18093','#2f234b']:
      ['#569bed','#ffbb9e','#ffeaaf','#f5998e','#96679c'];
    colores.forEach((v,i)=>g.addColorStop([0,.31,.5,.64,1][i],v));
    c.fillStyle=g;c.fillRect(0,0,w,h);
    if(noche){
      for(let j=0;j<520;j++){
        c.fillStyle='rgba(255,237,207,'+(.25+.7*azar())+')';
        c.fillRect(azar()*w,azar()*h*.56,azar()*2+.4,1.5);
      }
    }
  });
  s.fog=new T.Fog(noche?0x8659ac:0xffb599,noche?17:13,noche?88:74);
  s.add(new T.HemisphereLight(noche?0xe9eeff:0xfff9ef,noche?0xc694de:0xffb9ab,1.49));
  poner(s,new T.DirectionalLight(noche?0xffd7b8:0xffdec5,2.1),-5,8,7);
  poner(s,new T.DirectionalLight(noche?0x73ecff:0xffb452,2.29),5,4,-6);
  const a={T,s,azar,luz,lote,sombra,vista};
  return a;
}
// Perfil radial con barrancos y una línea de nieve que baja por los pliegues.
function monte(a){
  const {T,s,azar,luz}=a;
  const anillos=[],p=[],c=[],v=new T.Color(),n=68;
  for(let j=0;j<=8;j++){
    const fila=[];
    for(let i=0;i<n;i++){
      const u=i*tau/n,f=[0,.2,.42,.61,.69,.76,.88,.97,1][j];
      const r=1.8+27*(1-f)**1.34+sin(7*u+.4)*1.3*(1-f)+.52*sin(14*u)+.31*azar();
      const y=19*f-8+(j===4?1.41*sin(19*u)+.67*sin(8*u):.42*azar());
      fila.push([r*cos(u),y,r*sin(u)]);
    }
    anillos.push(fila);
  }
  for(let j=0;j<8;j++)for(let i=0;i<n;i++){
    const k=(i+1)%n,f=anillos[j],b=anillos[j+1],calido=cos(i*tau/n+.15)<.08;
    const nieve=j>=4||j===3&&i%6===0;
    v.set(nieve?(calido?0xffe5cf:0xb4bfea):(calido?0xb97483:0x5b5690)).multiplyScalar(.73+.27*azar());
    for(const pt of [f[i],b[i],b[k],f[i],b[k],f[k]]){p.push(...pt);c.push(v.r,v.g,v.b);}
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
  poner(s,new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})),10,0,-30);
  const sol=poner(s,new T.Mesh(new T.CircleGeometry(4.3,52),new T.MeshBasicMaterial({
    color:0xfff6cb,fog:false,toneMapped:false})),-12,8,-39);
  const aureola=luz(s,-12,8,-38,32,0xff9b38,.83);aureola.material.fog=false;
  return t=>{aureola.position.y=sol.position.y=6.6+4*tramo(.04,.82,t);};
}
function nubes(a){
  const {T,s,azar,lote}=a, filas=[];
  for(let j=0;j<4;j++){
    const b=B();
    for(let i=0;i<62;i++){
      const x=azar()*72-36,z=azar()*6-3,h=azar()*2.4+.8;
      b.add('sph',x,h*.33,z,h*3,h*1.4,h*2.54,[0xffd4cd,0xffe5d0,0xffe7e0,0xfff4e4][j]);
    }
    const f=lote(s,b);f.position.set(0,[-2.5,-2.7,-2.54,-3.05][j],[-21,-13,-7,1][j]);filas.push(f);
  }
  // Nubes de primer término con borde suave y dos velocidades de deriva.
  const velo=pintura(T,256,128,(c,w,h)=>{
    for(let j=0;j<22;j++){
      const x=43+azar()*170,y=43+azar()*46,r=12+azar()*29,g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'#fffdf3');g.addColorStop(.48,'#ffebdcaa');g.addColorStop(1,'#ffe8e000');
      c.fillStyle=g;c.fillRect(0,0,w,h);
    }
  });
  const niebla=Array.from({length:20},(_,i)=>{
    const o=poner(s,new T.Sprite(new T.SpriteMaterial({map:velo,transparent:true,opacity:.74,depthWrite:false})),
      -22+azar()*32,-4+azar()*5,-5+azar()*21);
    o.scale.set(10,4,1);
    return {o,x:o.position.x};
  });
  return t=>{
    filas.forEach((f,j)=>{f.position.x=sin(t*2+j)*1.5;});
    niebla.forEach(({o,x},i)=>{o.position.x=x+t*(3+i%4);o.material.opacity=.67*(1-tramo(.31,.55,t));});
  };
}
function linterna(a,g,x,y,z){
  const b=B();
  b.add('cyl',0,.55,0,.13,1.1,.13,tinta);
  for(const h of [.08,.91,1.36])b.add('box',0,h,0,.45,.09,.45,tinta);
  b.add('cone4',0,1.51,0,.9,.26,.9,0x294051,PI/4).add('sph',0,1.65,0,.14,.14,.14,oro);
  a.lote(g,b).position.set(x,y,z);
  a.lote(g,B().add('box',0,1.14,0,.33,.42,.33,0xffcc67),true).position.set(x,y,z);
  a.luz(g,x,y+1.14,z+.2,1.68,0xff8b26);
}
function templo(a){
  const {T,s,azar,lote,sombra}=a,b=B(),g=poner(s,new T.Group());
  b.add('cyl12',0,-.32,-3.6,14,.53,12,0x7aa245);
  for(let i=0;i<56;i++){
    const u=tau*i/56,x=6.32*cos(u),z=5.36*sin(u)-3.6;
    b.add('ico',x,-1.24+azar()*.3,z,2+azar(),2.27,1.87,0x817688,u);
    b.add('sph',x,-.13,z,1.44,.54,1.43,i%2?0x91ad48:0x74a23d);
    if(z<.7&&i%2===0)b.add('cone',x,.72,z,1.15,2+azar()*3,1.15,0x20544b);
  }
  for(let j=0;j<16;j++)for(let i=-1;i<=1;i++)
    b.add('box',i*.89,-.024,-4.9+j*.49,.875,.06,.468,(i+j)%2?0xf5b97c:0xffca91);
  for(let i=0;i<115;i++){
    const x=(i%2?-1:1)*(1.5+azar()*3.5),z=azar()*4-3.6;
    b.add('sph',x,.094,z,.34,.29,.37,i%3?0x5e9535:0x9cca55);
    if(i%3)b.add('ico',x,.256,z,.14,.11,.14,[0xffd13e,0xff7293,0xffeffa][i%3]);
  }
  for(const h of [-1,1]){
    for(let i=0;i<3;i++)linterna(a,g,h*1.86,0,-2.86+i*1.41);
    const x=h*1.62;
    b.add('cyl12',x,1.91,-1.84,.37,3.97,.37,laca);
    for(let j=0;j<3;j++)b.add('cyl12',x,.14+j*.12,-1.84,.43,.12,.43,j===2?oro:tinta);
    b.add('box',x,3.69,-1.84,.67,.15,.51,oro);
    const cerezo=G.FZ_FX2.sakura([0xfa839c,0xffb2b4,0xffcfbc,0xffbfc9]);
    poner(g,cerezo,h*4.31,0,-2.97,1.31);
    sombra(g,h*4.3,.033,-2.96,5,3);
  }
  b.add('box',0,3.08,-1.84,4.94,.23,.32,laca).add('box',0,3.49,-1.84,.54,.91,.39,laca);
  b.add('box',0,3.48,-1.61,.5,.79,.07,oro).add('box',0,3.48,-1.56,.4,.69,.05,tinta);
  for(let i=-10;i<=10;i++){
    const d=i/10,y=3.98+.28*d**4;
    b.add('box',i*.28,y,-1.84,.31,.32,.52,0xda301f,0,0,.3*d**3);
    b.add('box',i*.29,y+.2,-1.84,.32,.16,.73,0x1b293d,0,0,.3*d**3);
    if(i%2===0&&Math.abs(i)<=5)b.add('box',i*.27,2.82+.057*d*d,-1.83,.12,.34,.09,0xfff8e6,0,0,.21);
  }
  for(let i=-5;i<5;i++)b.seg([i*.31,2.94+.009*i*i,-1.68],[(i+1)*.31,2.94+.009*(i+1)**2,-1.68],.041,.04,oro,'cyl');
  lote(g,b);
  poner(g,G.FZ_FX2.hall({w:6.41,d:3.05,h:1.46,shachi:true,roof:0x1a4a58,mokoshi:true}),0,.04,-6.4,.93);
  // Muelle de madera que enlaza el umbral y la vagoneta.
  const suelo=B();
  for(let j=0;j<11;j++)suelo.add('box',0,-.105,1.17+.247*j,3.74,.2,.232,j%2?0x984529:0xbb6634);
  for(const h of [-1,1]){
    for(let j=0;j<5;j++)suelo.add('box',1.8*h,.31,1.21+.59*j,.1,.71,.11,laca);
    suelo.add('box',1.8*h,.71,2.39,.165,.13,2.59,laca);
  }
  lote(g,suelo);
}
function cabina(a){
  const {T,s,lote,luz}=a,b=B(),g=poner(s,new T.Group());
  for(const [y,w,h,d,c] of [[-.12,3.58,.31,2.42,laca],[-.27,3.63,.109,2.46,tinta],[.01,3.6,.121,2.44,oro],
    [2.37,3.69,.22,2.53,laca],[2.53,3.47,.16,2.4,0xee5e2b],[2.64,2.88,.12,2.12,tinta]])
    b.add('box',0,y,0,w,h,d,c);
  for(const x of [-1.67,1.67]){
    for(const z of [-1.07,1.07])b.add('cyl12',x,1.2,z,.153,2.4,.153,laca);
    for(const y of [.33,.52])b.add('box',x,y,0,.12,.085,2.13,oro);
    b.add('box',x,.28,0,.144,.47,2.15,laca);
    b.add('box',x,1.35,-.04,.06,1.86,.08,tinta);
    luz(g,x,2.26,1.1,.69,0xffac32);
  }
  for(const x of [-.79,.79]){
    b.seg([x,2.58,0],[x*.21,3.69,0],.074,.08,tinta,'cyl');
    b.add('cyl12',x*.26,3.68,0,.28,.14,.28,oro,0,0,PI/2);
    b.add('box',x,.2,1.07,1.62,.27,.08,laca);
  }
  b.add('box',0,.36,1.09,3.44,.1,.127,oro);
  b.add('box',0,3.56,0,.88,.15,.6,tinta);
  b.add('box',0,2.36,1.28,1.26,.32,.068,tinta);
  for(const x of [-.73,.73])b.add('sph',x,2.38,1.28,.092,.092,.092,oro);
  lote(g,b);
  const rotulo=pintura(T,256,60,c=>{
    c.fillStyle='#ffd787';c.font='bold 46px system-ui';c.textAlign='center';c.fillText('FUJI   01',128,47);
  });
  poner(g,new T.Mesh(new T.PlaneGeometry(1.21,.292),new T.MeshBasicMaterial({
    map:rotulo,transparent:true,depthWrite:false,toneMapped:false})),0,2.37,1.32);
  return g;
}
function amanecer(a){
  const {T,s,azar,lote,vista,sombra}=a;
  const sky=monte(a),nube=nubes(a),cab=cabina(a);
  templo(a);
  const via=B();
  // El cable y la abrazadera comparten el mismo eje inclinado.
  for(const x of [-.2,.2])via.seg([x,4.95,2.21],[x,4.95-16.7,35.61],.049,.049,tinta,'cyl');
  const cable=lote(s,via);
  const fin=B();
  for(const h of [-1,1]){
    fin.add('box',h*1.76,2.3,2.21,.15,4.65,.15,laca);
    for(const y of [.4,3.96,4.29])fin.add('box',h*1.76,y,2.21,.2,.125,.2,oro);
  }
  fin.add('box',0,4.55,2.21,4.04,.27,.38,tinta);
  fin.add('box',0,4.76,2.21,4.11,.14,.42,laca);
  for(const h of [-1,1])fin.add('cyl12',h*.2,4.87,2.21,.28,.16,.28,oro,0,0,PI/2);
  const soporte=lote(s,fin);
  const llegada=poner(s,new T.Group());
  llegada.add(soporte,cable,cab);
  // El cruce de la puerta queda detrás del hombro durante el desembarco.
  const fundido=material=>{
    material.transparent=true;
    return material;
  };
  const pinturas=[];
  llegada.traverse(o=>{if(o.material)pinturas.push([fundido(o.material),o.material.opacity]);});
  const sello=poner(s,new T.Group(),.93,1.25,-.11);
  const cartel=B().add('box',0,0,0,.693,1.08,.08,oro).add('box',0,0,.055,.609,.993,.016,crema);
  lote(sello,cartel);
  const papel=pintura(T,180,300,c=>{
    c.fillStyle='#ffeec1';c.fillRect(0,0,180,300);
    c.fillStyle='#d32820';c.fillRect(12,31,156,191);
    c.strokeStyle='#fff0c0';c.lineWidth=4;c.strokeRect(20,39,140,175);
    c.font='bold 78px system-ui';c.fillStyle='#fff7d8';c.textAlign='center';
    c.fillText('富',90,115);c.fillText('士',90,197);
    c.font='bold 26px system-ui';c.fillStyle='#30223c';c.fillText('FUJI',90,267);
  });
  poner(sello,new T.Mesh(new T.PlaneGeometry(.602,.99),new T.MeshBasicMaterial({map:papel,toneMapped:false})),0,0,.066);
  a.luz(sello,0,0,-.21,2.75,0xffc351,.75);
  const sakura=B();
  for(let i=0;i<148;i++)sakura.add('ico',azar()*14-7,azar()*8-.3,azar()*10-4,.095,.027,.175,i%3?0xffb1bd:0xffebe4,azar()*6,azar()*6);
  const petalos=lote(s,sakura,true),pie=sombra(s,0,.09,0,2.47,1.41);
  return {frame(t,choice,cam,actor){
    const asc=tramo(0,.43,t), desembarco=tramo(.415,.588,t), final=tramo(.61,.92,t),regreso=choice===1;
    const z=4.91+12.6*(1-asc),y=-(z-4.91)*.5-.08;
    cab.position.set(0,y,z);
    cab.rotation.z=.019*sin(t*35)*(1-asc);
    const k=1-tramo(.404,.443,t);
    llegada.visible=k>0;
    for(const [m,op] of pinturas)m.opacity=op*k;
    const v=tramo(.29,.571,t);
    // La cámara gira hacia el santuario por el lateral abierto de la estación.
    actor.position.set(.26*sin(PI*desembarco),y+.152*(1-desembarco),z-5.21*desembarco+(regreso?2.99*final:0));
    actor.position.y+=.08*desembarco;
    actor.rotation.y=-.37-.1*tramo(.185,.31,t)-2.66*tramo(.37,.432,t)+3.38*tramo(.52,.59,t);
    sello.visible=choice===0&&t>.637;
    const kSello=tramo(.637,.808,t);
    sello.scale.setScalar(.01+.99*kSello);
    sello.position.y=1.05+.35*kSello+.046*sin(t*29);
    sello.rotation.set(.05,PI*2*(1-kSello),-.14);
    sky(t);nube(t);
    pie.position.set(actor.position.x,actor.position.y+.018,actor.position.z);
    petalos.position.set(-2.9+4*t,1.42-2.55*t,0);petalos.rotation.y=.41*t;
    const dig=tramo(.27,.45,t),plano=tramo(.43,.57,t),premio=regreso?0:final;
    const adelante=mezcla(7.1,9,dig)+2.12*plano-5.62*premio;
    const camX=mezcla(-3.08,-4.15,tramo(.058,.33,t)) - 3.05*sin(PI*v)+3.84*plano+1.03*premio;
    vista(cam,camX,y+1.77+1.67*dig+.56*plano-2.15*premio,actor.position.z+adelante,
      0,y+1.59+1.02*dig-.93*premio,actor.position.z-.42-1.14*plano,40+7.6*plano);
    return {walk:(desembarco>0&&desembarco<1)||(regreso&&final>0&&final<1),gaze:.79*sin(PI*asc)};
  },espera(seg){petalos.rotation.y=.246+seg*.17;}};
}
// El horizonte se construye en profundidad, con hileras de ventanas en
// una sola malla. La cabina se detiene a ras de suelo en la terraza.
function horizonte(a){
  const {T,s,azar,lote,luz}=a, torres=B(),ventanas=B(),neon=B();
  const colores=[0xffab68,0xfff9e1,0x7ce7ff,0xc2aaff,0x68b0ff,0xff6b99];
  const fondos=[0x192753,0x31254f,0x131948,0x383677,0x16386a];
  for(let fila=0;fila<4;fila++){
    for(let col=-7;col<=7;col++){
      const x=col*4.6+(fila%2)*2.2,z=-12.6-fila*7-azar()*2,w=2.26+1.63*azar(),d=2.34+azar();
      const alto=(fila===0?-2.4:0)+azar()*6.1-3.5+Math.min(3,Math.abs(col)*.52);
      const tint=fondos[Math.floor(azar()*fondos.length)],tope=alto-20;
      torres.add('box',x,tope,z,w,40,d,tint);
      torres.add('box',x,alto+.32,z,w*.74,.64,d*.7,tint);
      torres.add('cyl',x,alto+1,z,.069,1.6,.069,tinta);
      ventanas.add('box',x,alto+1.79,z,.118,.118,.12,0xff432d);
      const color=colores[Math.floor(azar()*6)];
      for(const j of [-1,1])neon.add('box',x+j*w*.486,alto-4.25,z+d/2,.039,8.58,.04,color);
      for(let i=0;i<17;i++){
        const y=alto-.37-i*.65;
        if(azar()<.1)continue;
        for(let j=-2;j<3;j++)if(azar()<.66){
          ventanas.add('box',x+j*w*.19,y,z+d/2,w*.125,.24,.05,azar()<.3?0xffdea5:color);
        }
        const lado=Math.sign(-x)||1;
        for(let j=-1;j<=1;j++)if(azar()<.6)
          ventanas.add('box',x+lado*w/2,y,z+j*.31*d,.05,.221,d*.183,azar()<.2?color:0xfff5ce);
      }
      if(col%3===1||col%3===-1)neon.add('box',x,alto-.05,z,w*1.02,.096,d*1.02,color);
    }
  }
  lote(s,torres);lote(s,ventanas,true);lote(s,neon,true);
  const torre=B(),gir=B();
  const X=-6.6,Z=-14.2;
  for(let k=0;k<4;k++){
    const face=k*PI/2;
    const pata=(i,f)=>[X+(1-f)**1.73*2.38*cos(face+i*PI/2),-1.86+f*11.75,Z+(1-f)**1.73*2.38*sin(face+i*PI/2)];
    for(let j=0;j<15;j++){
      const a=pata(0,j/15),b=pata(0,(j+1)/15);
      torre.seg(a,b,.089,.09,j===9||j===13?0xffedcd:0xff5418,'cyl');
      if(j>0&&j<12){
        gir.seg(a,pata(1,(j+1)/15),.042,.04,0xff751d,'cyl');
        gir.seg(b,pata(1,j/15),.032,.03,0xffcd36,'cyl');
      }
    }
  }
  for(const [y,w] of [[2.9,2.22],[6.31,1.12],[8.48,.55]]){
    torre.add('box',X,y,Z,w,.46,w,0xff5123);
    gir.add('box',X,y+.061,Z,w+.018,.146,w+.018,0xfff297);
    luz(s,X,y,Z+.7,3.1,0xff7132,.58);
  }
  lote(s,torre);lote(s,gir,true);luz(s,X,9.96,Z,.93,0xff5551,.9);
  const luna=poner(s,new T.Mesh(new T.CircleGeometry(2.6,46),new T.MeshBasicMaterial({
    color:0xffebd7,fog:false,toneMapped:false})),12,12,-39);
  luz(s,luna.position.x,luna.position.y,-38,16,0xffc765,.34);
}
function terraza(a){
  const {T,s,lote,luz}=a,d=B(),b=B();
  const w=5.37;
  for(let i=-6;i<=6;i++)for(let j=-4;j<=4;j++){
    d.add('box',i*.82,-.125,j*.82-1.6,.802,.25,.808,((i+j)%2?0x312748:0x453468));
  }
  d.add('box',0,-.54,-1.6,10.77,.72,7.51,0x111930);
  for(const h of [-1,1]){
    for(let i=0;i<9;i++){
      d.add('cyl',h*w,.49,1.69-i*.83,.095,1.14,.095,0x20163d);
      d.add('cyl',h*.64*i,.5,-4.94,.091,1,.091,0x211638);
    }
    for(const y of [.18,.51,.99]){
      b.add('box',h*w,y,-1.63,.03,.036,6.82,y===.51?0x817bee:0x40fff8);
      b.add('box',0,y,-4.94,10.77,.036,.045,y===.51?0x785feb:0x48fff2);
    }
    for(let i=1;i<=4;i++){
      const x=h*i*1.16;
      d.add('box',x,.33,-3.88,.12,.55,.12,0x211831);
      b.add('cyl12',x,.86,-3.88,.49,.58,.49,i%2?0xff686c:0xffbc61);
      for(const y of [.56,1.15])d.add('cyl12',x,y,-3.88,.39,.079,.39,tinta);
      luz(s,x,.78,-3.68,1.85,0xff6955,.39);
    }
  }
  lote(s,d);lote(s,b,true);
  const sello=pintura(T,512,512,(c,w,h)=>{
    c.translate(w/2,h/2);c.strokeStyle='#ffcc76';c.lineWidth=4;
    for(const r of [198,208,240]){c.beginPath();c.arc(0,0,r,0,tau);c.stroke();}
    for(let i=0;i<16;i++){
      c.rotate(PI/8);c.beginPath();c.ellipse(0,116,28,76,0,0,tau);c.stroke();
      c.fillStyle=i%2?'#ffeab9':'#8cf9ff';c.fillRect(-3,212,6,23);
    }
  });
  const flor=poner(s,new T.Mesh(new T.PlaneGeometry(5.4,5.4),new T.MeshBasicMaterial({
    map:sello,transparent:true,opacity:.89,toneMapped:false,depthWrite:false})),0,.012,-1.22);
  flor.rotation.x=-PI/2;
}
function ascensor(a){
  const {T,s,lote,luz}=a,g=poner(s,new T.Group()),d=B(),lin=B();
  for(const h of [-1,1]){
    for(const z of [-1.04,1.04]){
      d.add('cyl12',1.65*h,1.38,z,.158,2.88,.158,0x1b1a41);
      lin.add('cyl12',1.65*h,1.38,z+.09,.039,2.6,.039,0x67efff);
      luz(g,h*1.65,2.54,z+.15,.74,0x76ffee);
    }
    d.add('box',1.65*h,.65,0,.14,.098,2.16,oro);
    lin.add('box',1.65*h,.7,0,.08,.03,2.17,0xffb132);
    for(let j=0;j<4;j++)lin.add('box',h*(.87+j*.17),2.81,1.19,.084,.17,.053,0x42f2fd,0,0,-.22);
  }
  for(const y of [-.1,2.8]){
    d.add('box',0,y,0,3.64,.27,2.32,0x39275b);
    lin.add('box',0,y-.013,0,3.69,.069,2.39,0xfa6699);
  }
  lote(g,d);lote(g,lin,true);
  const piezas=[];
  const panel=pintura(T,256,96,c=>{c.fillStyle='#21153a';c.fillRect(0,0,256,96);});
  poner(g,new T.Mesh(new T.PlaneGeometry(1.31,.5),new T.MeshBasicMaterial({map:panel,toneMapped:false})),0,2.76,1.24);
  g.traverse(o=>{if(o.material){o.material.transparent=true;piezas.push([o.material,o.material.opacity]);}});
  let piso=-1;
  return (y,k,fundido)=>{
    g.position.set(0,y,3.21);
    const n=1+Math.floor(45*k);
    if(n!==piso){
      piso=n;
      const c=panel.image.getContext('2d');
      c.fillStyle='#21153a';c.fillRect(0,0,256,96);c.fillStyle='#86ffef';c.font='900 76px system-ui';c.textAlign='center';
      c.fillText(String(n).padStart(2,'0'),152,77);
      c.beginPath();c.moveTo(34,63);c.lineTo(59,30);c.lineTo(84,63);c.fill();
      panel.needsUpdate=true;
    }
    for(const [m,op] of piezas)m.opacity=op*fundido;
    g.visible=fundido>0;
  };
}
// Chispas de trayectoria balística, estelas y segunda corona. Una sola
// geometría para todo el cielo. La misma función permite saltar de plano.
function hanabi(a){
  const {T,s,azar,luz}=a;
  const flores=[[-3.7,6.35,-8,.285,0xffb53e],[4.42,6.84,-8,.426,0x60ebff],
    [0,6.24,-6,.642,0xff77ae],[-5.68,5.07,-8,.738,0xffcd47],
    [5.95,5.93,-9,.793,0x66ebff],[0,6.03,-5,.866,0xffad4d]];
  const n=63,m=10,pos=new T.Float32BufferAttribute(new Float32Array(flores.length*n*m*3),3);
  const cl=new T.Float32BufferAttribute(new Float32Array(pos.array.length),3);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',pos);geo.setAttribute('color',cl);
  const pts=poner(s,new T.Points(geo,new T.PointsMaterial({size:.149,vertexColors:true,depthWrite:false,
    blending:T.AdditiveBlending,transparent:true,toneMapped:false})));
  pts.frustumCulled=false;
  const rayos=Array.from({length:n},(_,j)=>{
    const ang=tau*j/n,r=(j%2?3.01:1.63)+azar()*.65;
    return [cos(ang)*r,sin(ang)*r,azar()*1.33-.74];
  });
  const centros=flores.map(([x,y,z,t,color])=>({glow:luz(s,x,y,z,7.2,color),c:new T.Color(color)}));
  return t=>{
    for(let i=0;i<flores.length;i++){
      const [x,y,z,t0]=flores[i],{glow,c}=centros[i],q=(t-t0)/.211;
      const fase=tramo(0,1,q),k=1-(1-fase)**2,alpha=tramo(-.08,0,q)*(1-tramo(.3,1,q));
      glow.visible=alpha>.01;glow.material.opacity=alpha*.69;glow.scale.setScalar(1.63+k*7.81);
      for(let j=0;j<n;j++){
        const [vx,vy,vz]=rayos[j];
        for(let l=0;l<m;l++){
          const ix=(i*n+j)*m+l,h=(1-l/m),a=alpha*h;
          const r=k*(.63+.37*h);
          pos.setXYZ(ix,x+r*vx,y+r*vy-1.68*fase*fase,z+vz*r);
          cl.setXYZ(ix,(c.r+.3*(1-fase))*a,(c.g+.27*(1-fase))*a,(c.b+.16*(1-fase))*a);
        }
      }
    }
    pos.needsUpdate=cl.needsUpdate=true;
  };
}
function mirador(a){
  const {T,s,vista,sombra}=a;
  horizonte(a);terraza(a);
  const lift=ascensor(a),fuego=hanabi(a),pie=sombra(s,0,0,0,2.4,1.55);
  const reflejo=poner(s,new T.PointLight(0xff83bf,1,8,2),1,2.85,-2.33);
  const frame=(t,choice,cam,actor)=>{
    const sube=tramo(0,.35,t),camina=tramo(.357,.566,t),giro=tramo(.489,.606,t);
    const sal=tramo(.6,.88,t),paga=choice===1;
    const y=-19*(1-sube)-.037;
    lift(y,sube,1-tramo(.379,.432,t));
    const z=3.21-4.42*camina;
    actor.position.set(-.41*sin(PI*camina),y+.071-.021*camina,z);
    actor.rotation.y=-.36-2.79*tramo(.193,.369,t)+3.53*giro-.64*sal;
    pie.position.set(actor.position.x,actor.position.y+.019,z);
    const lado=tramo(.18,.5,t),arco=sin(PI*tramo(.29,.606,t));
    vista(cam,-2.62-3.78*arco+2.69*lado+1.76*sal,
      y+1.45+2.33*arco-.15*sal,z+6.33+2.51*lado-(paga?2.46:1.08)*sal,
      .08,y+1.58+.86*lado+.05*sal,z-.68,43+6*lado);
    fuego(t);
    reflejo.intensity=2.4+1.26*sin(46*t);
    return {walk:camina>0&&camina<1,gaze:.65*sin(PI*camina)};
  };
  return {frame,espera(seg){fuego(.6+(.496*seg/5.4)%.496);reflejo.intensity=2.4+sin(seg*2);}};
}
// Las escenas estacionales comparten luz, sombra y cámara adaptativa.
G.FZ_LUZ_VIAJE=mundo;
G.FZ_ALTURAS=(id,T,s)=>id==='fuji'?amanecer(mundo(T,s,false)):mirador(mundo(T,s,true));
})();
