// Zōjō-ji · Jardín de invierno. Los jizō se tornean con perfiles de piedra.
// Una sola manga de viento de sección hueca reúne la lana de toda la mesa.
(() => {
'use strict';
const G=K.games,{PI,sin,cos}=Math,TAU=PI*2;
const escarlata=0xd43746,oro=0xffcc61,nieve=0xfaf7ff,sombra=0x9586b6;
const tintes=['#ef2451','#3278ee','#ffb51e','#19ad79'];
const lote=()=>G.FZ_FX2.B();
function poner(s,o,x=0,y=0,z=0,k=1) {
  o.position.set(x,y,z);o.scale.setScalar(k);s.add(o);return o;
}
function unir(T,s,b,fuego=false) {
  const m=fuego?new T.MeshBasicMaterial({toneMapped:false,vertexColors:true}):undefined;
  return poner(s,b.mesh({mat:m,cast:false}));
}
function oval(g,x,y,w,h,c,a=0) {
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fill();
}
function trazo(g,c,w) {g.lineWidth=w;g.strokeStyle=c;g.stroke();}
function tela(T,w,h) {
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const texture=new T.CanvasTexture(c);
  texture.colorSpace=T.SRGBColorSpace;
  return {g:c.getContext('2d'),texture};
}
function bordar(g,x,y,w,h,color) {
  g.lineCap='round';
  g.beginPath();
  for(let j=0;j<h;j+=12)for(let i=8;i<w-6;i+=12){
    g.moveTo(x+i-4,y+j);g.lineTo(x+i,y+j+6);g.lineTo(x+i+4,y+j);
  }
  trazo(g,color,2);
}
// Superficie de revolución. u=.5 está orientado hacia el jugador.
// Los anillos de la carpa avanzan por X; los de la piedra por Y.
function perfil(T,puntos,n,pez=false) {
  const xyz=[],uv=[],ind=[];
  for(let j=0;j<puntos.length;j++){
    const [u,r,z,v]=puntos[j];
    for(let i=0;i<=n;i++){
      const a=(i/n-.5)*TAU;
      if(pez)xyz.push(u,r*sin(a),z*cos(a));
      else xyz.push(r*sin(a),u,z*cos(a));
      uv.push(pez?v:i/n,pez?i/n:v);
      if(j===0||!i)continue;
      const k=j*(n+1)+i;
      if(pez)ind.push(k-n-2,k-1,k,k-n-2,k,k-n-1);
      else ind.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ind);
  geo.computeVertexNormals();geo.computeBoundingSphere();return geo;
}
function cara(T) {
  const {g,texture}=tela(T,512,256);
  const piedra=g.createLinearGradient(0,0,0,256);
  piedra.addColorStop(0,'#7d6d8e');piedra.addColorStop(.28,'#f5eadd');
  piedra.addColorStop(.55,'#fff5e7');piedra.addColorStop(1,'#a48f9f');
  g.fillStyle=piedra;g.fillRect(0,0,512,256);g.lineCap='round';
  for(let j=0;j<630;j++){
    const x=(j*42.71)%512,y=(93.13*j)%256;
    oval(g,x,y,1.3,.92,'#72598120');
  }
  for(const d of [-1,1]){
    const x=256+d*33;
    g.beginPath();g.moveTo(x-13,119);g.quadraticCurveTo(x,141,x+13,119);trazo(g,'#291835',8.1);
    g.beginPath();g.moveTo(x-9,111);g.quadraticCurveTo(x,107,x+9,113);trazo(g,'#ac7667',3.4);
    oval(g,256+d*52,142,17,10,'#ff6d68');
    for(let j=-1;j<=1;j++){
      g.beginPath();g.moveTo(256+d*52+j*6,146);g.lineTo(254+d*52+j*6,151);trazo(g,'#f49174',1.7);
    }
  }
  oval(g,256,102,6,7,'#9a6662');oval(g,255,100,4,5,'#ffc17c');
  g.beginPath();g.moveTo(243,152);g.quadraticCurveTo(256,169,269,152);trazo(g,'#5a2d42',6.9);
  return texture;
}
function gorro(T) {
  const {g,texture}=tela(T,512,256);
  g.fillStyle='#e92b48';g.fillRect(0,0,512,256);
  for(let j=0;j<40;j++){
    g.fillStyle=j%2?'#a9163e':'#f14652';g.fillRect(j*13,0,3,256);
  }
  g.fillStyle='#a00e3d';g.fillRect(0,163,512,93);
  g.fillStyle='#eb364d';g.fillRect(0,167,512,77);
  bordar(g,0,18,512,136,'#ffd5a966');
  bordar(g,0,175,512,61,'#ffdbbc9b');
  return texture;
}
function jizos(s,T,ligero) {
  const g=new T.Group(),b=lote();
  const capucha=perfil(T,[
    [.49,.018,.025,0],[.5,.32,.29,.02],[.57,.45,.39,.11],
    [.68,.53,.46,.25],[.91,.56,.495,.56],[1.06,.51,.46,.82],
    [1.17,.37,.31,.93],[1.22,.001,.002,1]
  ],ligero?20:32);
  const cabeza=poner(g,new T.Mesh(capucha,new T.MeshStandardMaterial({map:cara(T),roughness:.97,emissive:0x120901})),0,.2);
  const forma=perfil(T,[
    [0,.51,.43,0],[.018,.573,.494,.04],[.119,.59,.51,.22],[.162,.571,.485,.32],
    [.174,.529,.454,.35],[.284,.478,.401,.56],[.405,.35,.292,.76],[.461,.194,.156,.91],[.479,.012,.013,1]
  ],ligero?20:32);
  poner(cabeza,new T.Mesh(forma,new T.MeshStandardMaterial({map:gorro(T),roughness:.98})),0,1.014);
  const cuerpo=perfil(T,[
    [0,.03,.03,0],[.04,.476,.365,.06],[.18,.495,.405,.41],[.44,.43,.35,.7],[.7,.33,.29,.96],[.72,.04,.05,1]
  ],18);
  poner(g,new T.Mesh(cuerpo,new T.MeshStandardMaterial({color:0xcac4ca,roughness:1})));
  b.add('cyl12',0,-.03,0,1.28,.17,1.12,0x84829c);
  b.add('cyl12',0,.04,0,1.25,.08,1.10,nieve);
  const cintura=perfil(T,[[.50,.439,.376,0],[.54,.46,.402,.2],[.59,.455,.388,.56],[.67,.409,.372,.97],[.69,.379,.32,1]],18);
  poner(g,new T.Mesh(cintura,new T.MeshStandardMaterial({color:escarlata,roughness:.98})));
  b.add('box',0,.45,.359,.38,.33,.071,escarlata,.0,-.23);
  b.add('box',0,.45,.404,.028,.13,.02,oro);
  b.add('box',0,.45,.409,.12,.029,.02,oro);
  // Juntas, no atravesadas: cada mano sale de su manga hasta el centro.
  for(const d of [-1,1]){
    b.add('tcyl',d*.218,.253,.308,.207,.32,.26,0xc6bdcc,0,0,d*.89);
    b.add('tcyl',d*.073,.357,.475,.126,.23,.15,0xf9e8d4,0,.2,d*.112);
    b.add('tcyl',d*.522,1.01,.011,.149,.274,.185,0xe6dace,0,0,-d*.094);
  }
  // El molinillo de papel nace detrás del hombro izquierdo.
  b.seg([-.52,.06,.04],[-.733,.986,.02],.018,0,oro,'cyl6');
  const pin=lote();
  for(let j=0;j<4;j++){
    const a=j*PI/2;
    pin.add('box',.10*cos(a),.10*sin(a),0,.16,.081,.014,[0xff5576,0xffbc32,0x32bcff,0x46d9a4][j],0,.37,a+.27);
  }
  pin.add('cyl',0,0,.019,.064,.054,.064,oro,0,PI/2);
  const rueda=unir(T,g,pin);rueda.position.set(-.733,.986,.02);
  unir(T,g,b);
  const figuras=[];
  for(let j=-4;j<=4;j++){
    if(ligero&&j%2!==0)continue;
    const x=j*3.19;
    const k=1.42+.21*cos(j*2.3);
    const f=poner(s,g.clone(),x,.081,-4.52+.48*cos(j*2),k);
    f.rotation.y=-.23*sin(j);
    f.name='Zōjō-ji · Jizō '+j;
    figuras.push({f,hd:f.children[0],rueda:f.children[g.children.indexOf(rueda)]});
  }
  return (t,x,entrega)=>{
    for(let j=0;j<figuras.length;j++){
      const {f,rueda,hd}=figuras[j],cerca=Math.max(0,1-Math.abs(x-f.position.x)/3);
      rueda.rotation.z=2.35*t+j;
      hd.rotation.z=.035*sin(1.9*t+j);
      hd.rotation.x=cerca*(entrega?.174:.051)*(.5+.5*sin(t*3));
    }
  };
}
function tokio(b,l) {
  // Cerchas de sección cuadrada. Los dos miradores conservan su silueta
  // escalonada y las luces dibujan la dirección de la torre hasta su cúspide.
  const x=2.36,z=-8.9;
  const ancho=y=>.10+1.58*(1-y/5.6)**3;
  for(let j=0;j<11;j++){
    const ya=j*.44,yb=ya+.44,a=ancho(ya),c=ancho(yb);
    const col=j%4===3||j%4===2?nieve:escarlata;
    for(const d of [-1,1]){
      for(const e of [-1,1]){
        b.seg([x+d*a,ya,z+e*a],[x+d*c,yb,z+e*c],.063,.065,col,'box');
        if(j>1)b.seg([x+d*a,ya,z+e*a],[x-d*c,yb,z+e*c],.023,.02,col,'box');
      }
      if(j>1)b.add('box',x,ya,z+a*d,2*a,.045,.044,col);
    }
  }
  for(const [y,w] of [[2.2,1.5],[3.98,.69]]){
    b.add('box',x,y,z,w,.33,w,0xe43443);
    l.add('box',x,y+.034,z,w+.03,.142,w+.03,0xffce73);
    b.add('box',x,y+.15,z,w+.09,.06,w+.09,nieve);
    for(let j=-4;j<=4;j++)b.add('box',x+j*w/9,y,z+w*.5+.026,.034,.31,.034,escarlata);
  }
  b.add('tcyl',x,4.99,z,.135,.42,.135,escarlata);
  l.add('cyl',x,5.18,z,.147,.085,.147,0xffbc4a);
  for(let j=-16;j<=16;j++){
    const xx=1.32*j+sin(j*23)*.13,h=1.45+.62*cos(j*18);
    b.add('box',xx,h*.5,-15,1.33,h,1.8,j%2?0x766b98:0x937fa0);
    b.add('box',xx,h+.046,-15,1.38,.086,1.83,nieve);
    for(let a=-1;a<2;a++)for(let y=0;y<5;y++)
      l.add('box',xx+a*.33,h-.24-y*.33,-14.09,.17,.168,.04,cos(j*a+y*7)>.15?0xffcf76:0x43476e);
  }
}
function nieveJardin(s,T,b,l,ligero) {
  for(let j=-14;j<=14;j++){
    const x=1.3*j;
    b.add('ico',x,-.063,-4.95,2.7,.42,2.26,0xd8e8ff,j*.45);
    b.add('ico',x,.18,-7.83,3,.99,4.7,nieve,j*.42);
    if(j===1||j===2)continue;
    const z=-7.5+sin(j*17)*.8;
    const h=2.15+1.23*sin(j*14.2);
    b.add('tcyl',x,.5,z,.18,1.36,.18,0x5d4f65);
    for(let k=0;k<4;k++){
      const w=1.7-.29*k,y=.69+h*(.25+k*.205);
      ramas(T,b,x,y-h*.23,z,w*.55,h*.59,k);
    }
  }
  // Vía roja con bordado en zigzag. La casilla se apoya en el hilo.
  for(let j=0;j<76;j++){
    const x=-11.9+.315*j,a=-Math.atan(-.928*sin(.58*x)),z=1.6*cos(.58*x);
    b.add('box',x,.016,z,.385/cos(a),.089,.492,0xc62d42,a);
    for(const d of [-1,1]){
      b.add('box',x+d*.124*sin(a),.067,z+d*.124*cos(a),.283,.023,.061,0xffb185,a+d*.4);
    }
  }
  // Faroles del paseo. El injerto de cristal proyecta una luz de miel.
  for(let j=-4;j<5;j++) {
    const x=3.19*j+1.595,z=-3.43+.14*cos(j*8.2);
    b.add('cyl6',x,.25,z,.17,.5,.17,0x312941);
    b.add('cyl6',x,.47,z,.49,.09,.49,0x364068);
    l.add('cyl6',x,.755,z,.42,.49,.42,0xffd084);
    for(const d of [-1,1])b.add('box',x+d*.108,.755,z+.166,.031,.5,.042,0x7e3040);
    b.add('cyl6',x,1.01,z,.65,.12,.65,0x423451);
    b.add('cone',x,1.16,z,.71,.24,.71,nieve);
    b.add('cone',x,1.32,z,.08,.18,.08,oro);
  }
  // Islas de nieve en primer plano y tallos secos de invierno.
  for(let j=0;j<(ligero?20:38);j++) {
    const x=sin(17*j)*14,z=4.4+.68*cos(45*j);
    b.add('ico',x,-.12,z,1.35,.58,.83,0xe8f4ff,j*31);
    for(let k=-2;k<=2;k++){
      const y=.29+sin(11*k+j)*.13;
      b.seg([x,.01,z],[x+k*.13,y,z+.13],.019,.024,0x966147,'cyl6');
      b.add('ico',x+k*.13,y,z+.13,.096,.194,.086,k%2?0xff8870:0xe13261,j,0,-k*.4);
    }
  }
  const geo=new T.BufferGeometry(),xyz=[];
  for(let j=0;j<(ligero?85:220);j++){
    xyz.push(16*sin(89.71*j),4+4*sin(j*21.87),8*cos(j*42)-1.4);
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  const m=new T.PointsMaterial({color:nieve,size:.069,transparent:true,opacity:.86,depthWrite:false});
  const obj=poner(s,new T.Points(geo,m));obj.frustumCulled=false;
  return t=>{
    const a=geo.attributes.position;
    for(let j=0;j<a.count;j++)
      a.setXYZ(j,xyz[3*j]+.47*cos(j+t*.91),7.7-(xyz[3*j+1]+t*.88)%8,xyz[3*j+2]);
    a.needsUpdate=true;
  };
}
function dibujarCarpa(g,escamas){
  const f=g.createLinearGradient(0,0,0,256);
  f.addColorStop(0,'#822149');f.addColorStop(.27,'#e42f4b');f.addColorStop(.55,'#f3584c');
  f.addColorStop(.8,'#d4374c');f.addColorStop(1,'#822149');
  g.fillStyle=f;g.fillRect(0,0,512,256);
  g.fillStyle='#ffebbc';g.fillRect(0,0,12,256);
  g.fillStyle='#e72b54';g.fillRect(12,0,92,256);
  oval(g,117,125,36,168,'#ffe888');
  // Desde la cola hacia la cabeza para dejar el borde de cada escama visible.
  for(let j=3;j>=0;j--)for(let k=0;k<3;k++){
    const o=escamas[j*3+k],x=125+j*86,y=87+39*k;
    g.beginPath();g.moveTo(x,y-24);g.lineTo(x+54,y-24);
    g.bezierCurveTo(x+141,y-15,x+145,y+19,x+54,y+23);g.lineTo(x,y+23);g.closePath();
    g.fillStyle=o==null?'#a72849':tintes[o];g.fill();trazo(g,o==null?'#e67464':'#fff2a0',3.6);
    oval(g,x+72,y-12,21,3,'#ffe6b89a');
    if(o!=null){
      g.beginPath();g.moveTo(x+67,y-12);g.lineTo(x+74,y);
      g.lineTo(x+94,y+5);g.lineTo(x+75,y+8);g.lineTo(x+67,y+17);g.lineTo(x+61,y+8);
      g.lineTo(x+44,y+5);g.lineTo(x+61,y);g.closePath();g.fillStyle='#fff5b9';g.fill();
    }
  }
  for(let j=0;j<6;j++){
    g.beginPath();g.moveTo(383,66+j*27);g.quadraticCurveTo(426,55+j*27,502,66+j*27);trazo(g,'#ffbe66',4);
  }
  oval(g,66,114,50,30,'#5d223e');oval(g,66,114,45,26,'#ffe6bb');
  oval(g,61,115,31,20,'#22214c');oval(g,55,107,13,7,'#fff');
  oval(g,76,121,5,3,'#ffeac3');oval(g,76,151,23,6,'#ff967b');
  bordar(g,2,0,512,256,'#fff6c51f');
}
// Cuerpo continuo y boca abierta, costuras y cuatro cintas cosidas a la cola.
// El viento viaja por el mismo shader para todas las partes de la pieza.
function koinobori(s,T,ligero,st) {
  const grupo=poner(s,new T.Group(),-4,3.61,-4.78);
  grupo.name='Zōjō-ji · Carpa de bufandas';
  const {g,texture}=tela(T,512,256);
  const geo=perfil(T,[
    [-2.38,.44,.375,0],[-2.3,.48,.409,.03],[-2.12,.581,.477,.084],[-1.82,.683,.53,.143],
    [-1.5,.735,.612,.205],[-1.09,.791,.66,.302],[-.41,.748,.61,.454],
    [.26,.639,.514,.59],[.85,.472,.375,.72],[1.32,.362,.278,.812],
    [1.70,.305,.177,.885],[2.09,.459,.112,.95],[2.43,.656,.128,1]
  ],ligero?22:36,true);
  const m=new T.MeshStandardMaterial({map:texture,roughness:.85,side:T.DoubleSide});
  const tiempo={value:0};
  function viento(shader){
    shader.uniforms.tiempoJizo=tiempo;
    shader.vertexShader='uniform float tiempoJizo;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float h = smoothstep(-2.2,3.2,position.x);
      transformed.z += .42*h*sin(tiempoJizo*3.51-position.x*1.59);
      transformed.y += .27*h*cos(tiempoJizo*3.23-position.x*2.12);
    `);
  }
  m.onBeforeCompile=viento;
  poner(grupo,new T.Mesh(geo,m)).name='Koinobori';
  const b=lote();
  // Aletas de hilo plegado y ribete de la boca.
  b.add('tor',-2.37,0,0,.88,.88,.41,0xffda7a,PI/2);
  for(let j=0;j<2;j++){
    const d=j?1:-1;
    b.add('ico',-1.15,-.315,d*.57,1.12,.372,.19,0xff8935,d*.368,0,-.41);
    b.add('ico',-.23,d*.7,0,1.2,.44,.23,0xe33856,0,0,d*.21);
    for(let k=0;k<13;k++){
      const x=2.3+k*.128, y=d*(.24+.075*sin(.64*k));
      b.add('box',x,y,0,.148,.104,.05,d>0?0xf8344d:0xffd44d,0,0,d*.28*cos(.64*k));
    }
  }
  const aletas=unir(T,grupo,b);aletas.material.onBeforeCompile=viento;
  let ultimas=-1;
  return (t,p,op,c)=>{
    tiempo.value=t;
    const escamas=c?.d?.escamas||[];
    if(ultimas!==escamas.length){
      dibujarCarpa(g,escamas);texture.needsUpdate=true;ultimas=escamas.length;
    }
    // El encuadre del jardín sigue el camino, con margen a cada lado.
    // En vertical la cabeza y las cintas caben juntas sobre el viajero.
    const ang=st?.cam?.aspect||1.44,vertical=ang<.8;
    const x=22*p-11,margen=vertical?1.58:1.45;
    const tope=vertical?10.8:Math.max(5.6,11-(ang-.55)*4.4);
    const vista=Math.min(tope,Math.max(-tope,x+margen*Math.max(-1,Math.min(1,-x/5))));
    const final=c?.ultimo&&op>=0;
    const lado=vertical?-.46:Math.max(-2.87,-1.72*ang);
    grupo.position.x=vista+lado+(vertical?.19:final?.83:.32)*cos(t*(final?.81:1.52));
    grupo.position.y=(final?3.92:3.79)+.17*sin(t*1.86);
    grupo.position.z=final?-4.9:-5.3;
    grupo.rotation.y=.23+.129*sin(.87*t);
    grupo.rotation.z=.048*sin(1.68*t);
    grupo.scale.setScalar(vertical?Math.min(.92,1.78*ang):final?1.13:1.04);
  };
}
function paisaje(s,T,ligero) {
  const cielo=new T.ShaderMaterial({
    vertexShader:`
      varying vec2 p;
      void main(){
        p=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      void main(){
        float linea=.34*sin(p.x*.63)+.25*sin(p.x*1.03)+.17*cos(p.x*2.4);
        vec3 cielo=mix(vec3(1.,.54,.25),vec3(.18,.09,.39),smoothstep(-5.,4.,p.y));
        vec2 sol=p-vec2(-3.,-1.7);
        cielo+=vec3(.8,.6,.29)*exp(-length(sol)*.36);
        cielo+=vec3(.83,.73,.49)*(1.-smoothstep(1.08,1.17,length(sol)));
        float nube=smoothstep(.72,1.,cos(3.5*p.y+.7*sin(.77*p.x))*.7+.31*sin(p.x*.3+.9));
        cielo+=nube*vec3(.24,.18,.17);
        cielo=mix(cielo,vec3(.27,.19,.43),1.-smoothstep(-2.46,-2.39,p.y+linea));
        gl_FragColor=vec4(cielo,1.);
        #include <colorspace_fragment>
      }`
  });
  poner(s,new T.Mesh(new T.PlaneGeometry(82,34),cielo),0,4,-23);
  const copos=new T.ShaderMaterial({
    uniforms:{tiempo:{value:0}},
    vertexShader:`
      varying vec2 p;
      void main(){
        p=(modelMatrix*vec4(position,1.)).xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      uniform float tiempo;
      void main(){
        float k=floor((p.x+1.595)/3.19);
        float arco=abs(p.y-1.6*cos(.58*p.x));
        float estatua=length(vec2(.80,1.34)*(p-vec2(3.19*k,-4.52+.48*cos(2.*k))));
        float granos=sin(291.*p.x+cos(103.*p.y))*.5+.5*sin(224.*p.y+p.x);
        float ondas=sin(3.2*p.y+.71*cos(2.*p.x)+.25*p.x);
        vec3 nieve=mix(vec3(.43,.58,.87),vec3(.97,.91,1.),.65+.21*ondas+.052*granos);
        nieve=mix(nieve,vec3(.51,.54,.82),.47*smoothstep(1.,7.,-p.y));
        nieve=mix(nieve,vec3(.21,.30,.55),1.-smoothstep(.0,1.64,estatua));
        float pista=1.-smoothstep(11.6,12.5,abs(p.x));
        nieve=mix(nieve,vec3(.26,.32,.61),pista*(1.-smoothstep(.0,1.17,arco)));
        float bordes=1.-smoothstep(.036,.11,abs(arco-.65));
        nieve+=pista*bordes*vec3(.27,.31,.26);
        float cristales=step(.98,granos)*max(0.,sin(tiempo*2.7+p.y*4.42));
        nieve+=cristales*vec3(.4,.43,.22);
        gl_FragColor=vec4(nieve,1.);
        #include <colorspace_fragment>
      }`
  });
  poner(s,new T.Mesh(new T.PlaneGeometry(65,34),copos),0,.011,-4).rotation.x=-PI/2;
  return t=>{copos.uniforms.tiempo.value=t;};
}
// Copas recortadas por capas. El mismo perfil construye el borde de la
// nieve y su sombra en cada rama para que las siluetas no sean conos lisos.
function ramas(T,b,x,y,z,w,h,j) {
  const puntos=[],colores=[];
  const tonos=[0x224365,0x28587b,0x6c9cbb,0xcee6fa,0xfff6f5].map(c=>new T.Color(c));
  function vertice(a,f){
    const k=sin(5*a+j*.64)+.68*cos(3*a+z);
    const r=[.24,.89,.95,.81,.43,.03][f]*(1+k*.09);
    return [w*r*cos(a),h*([.0,.0,.08,.21,.61,1][f]+k*.046),w*r*sin(a)];
  }
  for(let k=0;k<12;k++){
    const a=PI*k/6,v=a+PI/6;
    for(let f=0;f<5;f++) {
      const p=vertice(a,f),q=vertice(v,f),r=vertice(v,f+1),u=vertice(a,f+1);
      const c=tonos[f];
      for(const pt of [p,r,q,p,u,r]){
        puntos.push(...pt);colores.push(c.r,c.g,c.b);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(puntos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colores,3));
  b.addG(geo,x,y,z);
}

(G.FZ_BOSQUES ||= {}).zojoji=({s,T,ligero,st})=>{
  const b=lote(),l=lote();
  tokio(b,l);
  const nevada=nieveJardin(s,T,b,l,ligero),destellos=paisaje(s,T,ligero);
  unir(T,s,b).name='Zōjō-ji · Torre y vía de lana';
  unir(T,s,l,true).name='Zōjō-ji · Ventanas de Tokio';
  const saludar=jizos(s,T,ligero),volar=koinobori(s,T,ligero,st);
  return {animar(t,p,op,c){
    saludar(t,22*p-11,op===1);nevada(t);destellos(t);volar(t,p,op,c);
  },cerrar(){}};
};
})();
