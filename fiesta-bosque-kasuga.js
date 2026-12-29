// Kasuga · Un puente de cedro sobre la corriente del Mantōrō.
// Los peldaños, el canto dorado y el reflejo siguen la misma curva que los dados.
(() => {
'use strict';
const G=K.games,{sin,cos,PI}=Math;
const oro=0xffcb65,bermellon=0xc9372c,seda=0xffefca,noche=0x142244;
const via=x=>1.6*cos(.58*x);
const lote=()=>G.FZ_FX2.B();
function colocar(s,o,x=0,y=0,z=0) {
  s.add(o);o.position.set(x,y,z);return o;
}
function unir(s,b,T,plano=false){
  const m=b.mesh({cast:false,mat:plano?new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}):null});
  return colocar(s,m);
}
// La luz está pintada en el agua. No se necesitan cámaras de reflexión,
// destinos de render, luces adicionales ni texturas de pantalla.
function rio(s,T,ligero){
  const material=new T.ShaderMaterial({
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
        float t=tiempo;
        float ondas=sin(9.1*p.y+1.8*p.x+t)+.44*cos(18.*p.y+3.1*p.x-1.31*t);
        float brillo=sin(30.*p.y+.6*cos(3.*p.x-t)+ondas)+.55*sin(43.*p.y+t);
        float claro=smoothstep(1.21,1.51,brillo);
        float puente=abs(p.y-1.6*cos(.58*p.x));
        float orilla=1.-smoothstep(.45,4.,abs(p.y+4.8));
        vec3 agua=mix(vec3(.013,.05,.15),vec3(.014,.30,.31),.54+.22*ondas);
        agua+=vec3(.10,.09,.31)*orilla;
        float luna=1.-smoothstep(0.,2.2,abs(p.x+.48*ondas));
        float farol=1.-smoothstep(.0,1.2,abs(mod(p.x+1.86+.25*ondas,3.72)-1.86));
        agua+=farol*orilla*vec3(.95,.31,.06)*(.18+claro*.98);
        agua+=luna*(.12+claro*.55)*vec3(.83,1.,.86);
        agua+=claro*vec3(.18,.27,.28);
        agua*=.38+.62*smoothstep(.9,2.2,puente);
        agua+=vec3(.01,.29,.29)*(1.-smoothstep(.0,.7,abs(puente-1.24)));
        agua=mix(agua,vec3(.06,.055,.19),1.-smoothstep(-16.,-4.,p.y));
        gl_FragColor=vec4(agua,1.);
        #include <colorspace_fragment>
      }`
  });
  const agua=colocar(s,new T.Mesh(new T.PlaneGeometry(70,36),material),0,-.66,-3);
  agua.rotation.x=-PI/2;agua.name='Kasuga · Reflejos del río';
  return t=>{material.uniforms.tiempo.value=ligero?t*.65:t;};
}
function puente(b,l,ligero){
  const pasos=ligero?72:96,ancho=25/pasos;
  for(let j=0;j<pasos;j++){
    const x=-12.5+(j+.5)*ancho,z=via(x),a=-Math.atan(-.928*sin(.58*x));
    const largo=ancho/Math.cos(a);
    b.add('box',x,-.07,z,largo*.98,.19,2.28,[0x8d4753,0x794154,0xa3544e,0x814057][j%4],a);
    for(const d of [-1,1]){
      // Abertura suficiente para el encaje de las curvas.
      const rx=x+d*1.10*sin(a),rz=z+d*1.10*cos(a);
      b.add('box',rx,-.096,rz,largo*1.76,.26,.16,0x4a2b42,a);
      l.add('box',rx,.091,rz,largo*1.61,.021,.096,d===1?0x83ffe4:0xdcffee,a);
      if(j%4===2){
        b.add('cyl',rx,-.35,rz,.19,.99,.19,0x623150);
        b.add('cyl',rx,.13,rz,.24,.14,.24,0x103552);
        l.add('cone4',rx,.254,rz,.24,.18,.24,oro);
      }
    }
  }
}
function farol(b,l,x,y,z,k){
  const pie=(tipo,h,w,alto,c,giro=PI/6)=>b.add(tipo,x,y+h*k,z,w*k,alto*k,w*k,c,giro);
  const piedra=0x434663;
  pie('cyl6',.09,1.16,.18,0x243456);
  pie('tcyl',.24,1.01,.19,0x898999);
  pie('cyl6',.72,.43,.82,piedra);
  pie('cyl6',.69,.47,.12,0x697496);
  pie('tcyl',1.08,.84,.17,0x544c70);
  pie('cyl6',1.21,1.06,.13,0x8290a8);
  pie('cyl6',1.30,.88,.09,0x243955);
  l.add('cyl6',x,y+1.64*k,z,.83*k,.65*k,.83*k,0xffe9a1,PI/6);
  for(let j=0;j<6;j++){
    const a=PI/6+PI*j/3;
    b.add('cyl6',x+.39*k*sin(a),y+1.63*k,z+.39*k*cos(a),.1*k,.69*k,.10*k,piedra);
  }
  pie('cyl6',1.93,1.09,.13,0x222d50);
  pie('cyl6',2.03,1.48,.11,0x4c536d);
  pie('tcyl',2.14,1.48,.14,0x286960);
  pie('cone',2.34,1.12,.38,0x425e69);
  pie('cyl6',2.48,.36,.16,0xb69965);
  pie('cone',2.71,.35,.39,0xc49944);
}
function portal(b,l) {
  // Torii bermellón con placas en bronce y doseles de seda.
  const z=-7.2;
  for(const d of [-1,1]){
    b.add('cyl12',2.05*d,1.88,z,.38,4.22,.38,bermellon,0,0,.045*d);
    for(const [y,w,h,c] of [[.16,.62,.38,noche],[.4,.58,.1,oro],[3.64,.51,.13,oro]])
      b.add('cyl12',(2.13-y*.045)*d,y,z,w,h,w,c);
    b.add('box',2.88*d,4.15,z,.92,.33,.63,noche,0,0,.19*d);
    b.add('box',2.88*d,3.99,z,.9,.08,.68,oro,0,0,.19*d);
    for(let i=0;i<3;i++){
      const x=d*(.51+i*.46),y=2.67+i*.09;
      l.add('box',x,y,z+.03,.11,.27,.02,seda,0,0,-.3*d);
      l.add('box',x+d*.025,y-.18,z+.03,.12,.2,.02,seda,0,0,.38*d);
    }
  }
  b.add('box',0,4.08,z,5,.33,.64,noche);
  b.add('box',0,3.91,z,5,.08,.68,oro);
  b.add('box',0,3.76,z,5.72,.26,.42,bermellon);
  b.add('box',0,3.13,z,5.55,.21,.27,bermellon);
  b.add('box',0,3.46,z+.18,.53,.88,.13,oro);
  b.add('box',0,3.46,z+.25,.44,.78,.05,0x20264f);
  for(let j=0;j<14;j++){
    const x=-2+j*4/14,x1=x+4/14;
    b.seg([x,2.73+x*x*.07,z],[x1,2.73+x1*x1*.07,z],.034,.034,oro,'cyl6');
  }
}
function bosque(b,l,ligero) {
  b.add('box',0,-.32,-10.30,39,.74,9.4,0x23435d);
  for(let j=-10;j<=10;j++) {
    const x=j*1.72;
    b.add('ico',x,-.48,-7.8,4.1,1.18+sin(j)*.3,6.7,0x224858,j*2.1);
    b.add('ico',x,-.12,-5.68,2.3,.88,1.57,j%2?0x247569:0x2f586b,j*2.15);
    for(let m=0;m<5;m++){
      const xx=x+m*.38,z=-5.18+.2*sin(j*7+m);
      b.add('ico',xx,-.23,z,.97,.57+.21*sin(j*5+m),.89,m%2?0x1c4261:0x296467,j+m*.67);
    }
    if(j%2===0){
      for(let m=0;m<5;m++){
        const px=x+.14*m,py=.23+.11*cos(j*32+m),pz=-5.25-.18*sin(j*7+m);
        for(let a=0;a<5;a++){
          const ang=2*PI*a/5+j;
          b.add('ico',px+.096*sin(ang),py+.10,pz+.096*cos(ang),.111,.124,.163,0xf794b4,ang,-.58);
        }
        l.add('ico',px,py+.143,pz,.07,.093,.07,0xffdc76);
      }
    }
    if(Math.abs(j)>1)for(let k=0;k<2;k++){
      const h=3.7+1.6*cos(j*2.3+k*3),z=-9.1-3.7*k;
      const xx=x+sin(j*5+k)*.76;
      b.add('tcyl',xx,h*.32,z,.36,h*.84,.39,0x422a43);
      for(let p=0;p<5;p++){
        const w=(2.72-p*.34)*(1+.1*cos(j)),y=h*(.39+.12*p);
        b.add('cone',xx,y,z,w,h*.43,w,[0x112449,0x113a56,0x21556c,0x226669,0x257576][p],p);
        if(!ligero&&p<3)b.add('tcyl',xx,y-h*.17,z,w*.97,.21,w*.97,0x164458,p);
      }
    }
    if(j%2)for(let k=0;k<9;k++){
      const a=k*2.4,r=.28+k*.041;
      b.add('ico',x+r*cos(a),.24+sin(k)*.11,-5.32+r*sin(a),.19,.71,.21,k%2?0x51ba88:0x218563,0,.42*cos(a),.75*sin(a));
    }
  }
  for(let j=-4;j<=4;j++){
    if(j)farol(b,l,j*3.72,-.03,-5.4,.86+.24*sin(j*1.66));
  }
}
function loto(b,l,ligero){
  for(let j=0;j<(ligero?22:46);j++){
    const x=sin(71*j+4)*12.74,z=(j%2?4.4:-4.1)+.88*sin(j*27);
    const k=.72+.38*sin(j*7);
    b.add('cyl12',x,-.618,z,.89*k,.043,.73*k,j%3?0x328675:0x236766,j*2);
    for(let m=0;m<4;m++){
      const a=m*1.5;
      b.add('box',x+.18*k*sin(a),-.586,z+.18*k*cos(a),.014,.009,.31*k,0x87cf91,a);
    }
    if(j%3===1){
      const petalos=ligero?6:9;
      for(let m=0;m<petalos;m++){
        const a=m*PI*2/petalos;
        b.add('ico',x+.16*k*sin(a),-.48,z+.16*k*cos(a),.166*k,.17*k,.42*k,m%2?0xff78ac:0xffc4da,a,-.51);
      }
      l.add('cone',x,-.452,z,.22*k,.26*k,.22*k,0xffda61);
    }
  }
}
// Un único lote de luz blanda, anclado a los faroles y a la orilla.
function luceros(s,T,ligero) {
  const puntos=[],color=[],semillas=[];
  const crear=(x,y,z,c)=>{
    puntos.push(x,y,z);const v=new T.Color(c);color.push(v.r,v.g,v.b);
  };
  for(let j=0;j<(ligero?42:87);j++){
    const x=sin(j*14.2)*14,y=.14+1.62*sin(j*39)**2,z=via(x)+(-1)**j*(1.3+2.7*sin(j*62)**2);
    crear(x,y,z,j%3?0xffef72:0xb9ff98);semillas.push(x,y,z);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(puntos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
  const m=new T.ShaderMaterial({
    vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec3 c;
      void main(){
        vec4 a=modelViewMatrix*vec4(position,1.);
        c=color;gl_Position=projectionMatrix*a;
        gl_PointSize=clamp(214./-a.z,4.,28.);
      }`,
    fragmentShader:`
      varying vec3 c;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float d=length(p);
        float halo=1.-smoothstep(0.,.5,d);
        gl_FragColor=vec4(c,halo*halo*.72+1.-smoothstep(.03,.108,d));
        #include <colorspace_fragment>
      }`
  });
  const a=geo.attributes.position;
  const obj=colocar(s,new T.Points(geo,m));obj.frustumCulled=false;
  return (t,p)=>{
    for(let j=0;j<a.count;j++){
      const x=semillas[j*3],z=semillas[j*3+2];
      const ola=Math.max(0,1-Math.abs(x-(p*22-11))/4);
      a.setXYZ(j,x+.39*cos(t*1.17+j),semillas[j*3+1]+.25*sin(t*1.62+3*j)+ola*.76,z+.46*sin(t+j));
    }
    a.needsUpdate=true;
  };
}
function nocheViva(s,T,b,ligero) {
  const cielo=new T.ShaderMaterial({
    uniforms:{tiempo:{value:0}},
    vertexShader:`
      varying vec2 p;
      void main(){p=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      uniform float tiempo;
      float ruido(vec2 p){return fract(sin(dot(p,vec2(115.76,444.27)))*47326.1);}
      void main(){
        vec2 luna=p-vec2(-2.2,-.18);
        float d=length(luna);
        vec3 color=mix(vec3(.26,.17,.44),vec3(.02,.024,.13),smoothstep(-7.,2.8,p.y));
        color+=exp(-.36*d)*vec3(.31,.35,.47);
        vec2 cuadra=p*1.36;
        float estrella=length(fract(cuadra)-.5);
        color+=vec3(.82,.99,.84)*(1.-smoothstep(.0,.062,estrella))*step(.56,ruido(floor(cuadra)))*(.7+.3*sin(3.*tiempo+p.x));
        color=mix(color,vec3(1.,.90,.60),1.-smoothstep(1.42,1.5,d));
        float relieve=.32*sin(1.7*p.x)+.67*sin(p.x*.72)+.23*sin(p.x*3.);
        color=mix(color,vec3(.085,.08,.25),1.-smoothstep(.0,.1,p.y+relieve+2.65));
        color=mix(color,vec3(.023,.032,.12),1.-smoothstep(.0,.1,p.y-relieve*.71+4.1));
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  });
  colocar(s,new T.Mesh(new T.PlaneGeometry(82,48),cielo),0,2.6,-26).name='Kasuga · Luna de papel';
  for(let j=0;j<24;j++){
    const x=1.5*j-17,z=-15+.8*cos(j);
    const h=2.8+1.23*cos(j*9.2)+.64*sin(j*2);
    b.add('ico',x,.41,z,4.8,h,4.6,j%2?0x1a3159:0x303464);
    if(j%3===1)b.add('cone',x,h*.64,z,1.65,3.44,1.63,0x152849);
  }
  // Tres lámparas de la luna indican las rondas visibles desde el sendero.
  const lamparas=[];
  for(let j=0;j<3;j++){
    const luz=new T.MeshBasicMaterial({color:0xffcb4c,toneMapped:false});
    const x=(j-1)*.93;
    const obj=colocar(s,new T.Mesh(new T.CylinderGeometry(.18,.18,.52,10),luz),x,2.23,-7.2);
    b.add('cyl',x,2.56,-7.2,.055,.36,.055,oro);
    b.add('cyl',x,2.49,-7.2,.38,.085,.38,noche);
    b.add('cyl',x,1.945,-7.2,.38,.09,.38,noche);
    b.add('cone',x,1.81,-7.2,.12,.2,.12,oro);
    lamparas.push(obj);
  }
  return (t,rondas)=>{
    cielo.uniforms.tiempo.value=t;
    for(let j=0;j<lamparas.length;j++){
      const m=lamparas[j];
      const c=j<rondas?0xffdf74:0x675471;
      if(m.userData.tono!==c){m.material.color.setHex(c);m.userData.tono=c;}
    }
  };
}
function halos(s,T) {
  const geo=new T.BufferGeometry(),p=[],uv=[];
  for(let j=-4;j<=4;j++){
    if(!j)continue;
    const x=j*3.72,h=.86+.24*sin(j*1.66),y=-.03+1.64*h;
    for(const i of [0,1,2,0,2,3]){
      const k=i===0||i===3?-1:1,l=i<2?-1:1;
      p.push(x+k*1.68*h,y+l*1.52*h,-4.84-l*.48);uv.push(k,l);
    }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const m=new T.ShaderMaterial({
    uniforms:{tiempo:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 p;varying float x;
      void main(){p=uv;x=position.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;varying float x;uniform float tiempo;
      void main(){
        float a=max(0.,1.-length(p));
        gl_FragColor=vec4(1.,.55,.19,a*a*(.87+.12*sin(4.*tiempo+x)));
      }`
  });
  colocar(s,new T.Mesh(geo,m));
  return t=>{m.uniforms.tiempo.value=t;};
}
function tablas(s,T,ligero) {
  const verts=[],tintes=[],n=ligero?72:98;
  const punto=(x,d)=>{
    const a=-Math.atan(-.928*sin(.58*x));
    return [x+d*1.14*sin(a),.067,via(x)+d*1.14*cos(a)];
  };
  const colores=[0xae6958,0x794154,0xb25349,0x99495a].map(c=>new T.Color(c));
  for(let j=0;j<n;j++){
    const x=-12.5+25*j/n,x1=x+25/n;
    for(const [u,v,c] of [[x,x1-.021,colores[j%4]],[x1-.021,x1,new T.Color(0x47253c)]]){
      const a=punto(u,-1),b=punto(v,-1),e=punto(v,1),f=punto(u,1);
      for(const q of [a,e,b,a,f,e]){
        verts.push(...q);tintes.push(c.r,c.g,c.b);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(tintes,3));geo.computeVertexNormals();
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.76});
  const obj=colocar(s,new T.Mesh(geo,m));obj.receiveShadow=true;obj.name='Kasuga · Tablones ajustados';
}

(G.FZ_BOSQUES ||= {}).kasuga=({s,T,ligero})=>{
  const b=lote(),l=lote();
  const moverAgua=rio(s,T,ligero),iluminar=halos(s,T);
  const luna=nocheViva(s,T,b,ligero);tablas(s,T,ligero);
  puente(b,l,ligero);bosque(b,l,ligero);loto(b,l,ligero);portal(b,l);
  unir(s,b,T).name='Kasuga · Cedros, lotos y dōrō';
  unir(s,l,T,true).name='Kasuga · Fuego y estrellas';
  const moverLuces=luceros(s,T,ligero);
  // Una columna de luciérnagas converge en el farol elegido, o dibuja
  // una onda por delante del viajero que toma el puente de las estrellas.
  const brillo=lote();
  for(let k=0;k<9;k++){
    const a=2*PI*k/9,x=.52*cos(a),y=.68*sin(a);
    brillo.add('ico',x,y,0,.084,.21,.071,0xffeca7);
    brillo.add('ico',x,y,0,.17,.081,.069,0xc7ffe1);
  }
  const destello=unir(s,brillo,T,true);
  destello.visible=false;
  function guiar(t,p,op) {
    destello.visible=op>=0;
    const x=22*p-11;
    const u=(t*.69)%1;
    const meta=(x>=0?1:-1)*Math.max(1,Math.round(Math.abs(x)/3.72))*3.72;
    if(op===1){
      destello.position.set(x+(meta-x)*u,1.4+1.2*sin(u*PI),via(x)*(1-u)-4.85*u);
    }else{
      const xx=Math.min(11.6,x+1.84+.62*u);
      destello.position.set(xx,.55+.52*sin(u*PI),via(xx));
    }
    destello.rotation.z=1.9*t;destello.scale.setScalar(.42+.55*sin(u*PI));
  }
  return {animar(t,p,op,c){moverAgua(t);moverLuces(t,p);guiar(t,p,op);iluminar(t);luna(t,(c?.total||3)-(c?.r||0));},cerrar(){}};
};
})();
