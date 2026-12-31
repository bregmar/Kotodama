// Fiesta de Japón, tvOS. Vestuario temporal de competición. Las telas comparten
// una malla con el ribete y el bordado. La escena es dueña de esa malla.
(()=>{
'use strict';
const G=K.games;
const temas={
  // silueta, sombra, seda, ribete, insignia, pruebas
  dohyo:['mawashi',0x241d59,0x4258c5,0xffd169,'sol','sumo'],
  matsuri:['happi',0x601646,0xe43749,0xffcf62,'flor','mikoshi taiko hanabi campana kane suzu kusudama linternas toro fuegos campanas'],
  olas:['mar',0x142f72,0x199fbd,0xb8fff1,'ola','pesca kingyo temizu cucharon tronco onsen estanques perlas velas'],
  nieve:['invierno',0x45347b,0x6470e3,0xdbffff,'nieve','bola yukidaruma yukigassen kakigori cometa astros espejos'],
  cocina:['delantal',0x7c2541,0xe96336,0xffefbf,'sol','somen sushi takoyaki mochi mochimaki merienda cesta'],
  te:['kimono',0x12535a,0x28a57e,0xffdc84,'hoja','matcha bandeja zen bonsai taue gomi pulso setas bancos'],
  templo:['kimono',0x482160,0x9c52ac,0xffd18a,'flor','buda omikuji incienso farolhumo shodo grulla ecos memoria karuta sensu zabuton'],
  noche:['guardia',0x191d54,0x5147b7,0x81f4fd,'estrella','ninja estrellas shuriken oni guino farolFalso estatuas esquinas temari kanabo mame bomba foco tunel'],
  dojo:['lamelas',0x301844,0xa6294e,0xffc654,'cruz','kendo filo yabusame shateki mamoru arco coronas murales'],
  cielo:['mar',0x24419d,0x468ce4,0xffeb9a,'ala','avion tako nubes toriicielo kaze hane impulso cometas faros'],
  carrera:['pista',0x123457,0x207985,0xffdb49,'rayo','shinkansen carritos caballitos bici paquetes estacion sendas'],
  daruma:['happi',0x691339,0xe73735,0xffe69e,'sol','daruma arbol ojos otoshi kasa maneki pachinko janken patio tejas torre eco'],
  deporte:['pista',0x173858,0x368755,0xe4ffaf,'cruz','cuerda koma kendama hata kemari taru palas parejas cuatro futbol cometaGol muroFuji diamante'],
  mina:['lamelas',0x4d2850,0xb35c27,0xffda6a,'rayo','pozo veta ambar']
};
const porId=Object.create(null),registro=new WeakMap();
for(const [nombre,[corte,sombra,seda,borde,mon,lista]] of Object.entries(temas)){
  const patron={nombre,corte,sombra,seda,borde,mon};
  for(const id of lista.split(' '))porId[id]={...patron,id,patron};
}
function tema(m){
  if(!m||typeof m!=='object')return;
  if(registro.has(m))return registro.get(m);
  for(const catalogo of [G.FZ_MINI,G.FZ_TEAM,G.FZ_DUEL,G.FZ_SOLO]){
    for(const id in catalogo)if(catalogo[id]===m){
      const t=porId[id];if(t)registro.set(m,t);
      return t;
    }
  }
}
// Medidas en centésimas de altura en la pose de reposo. Centro x, y, z,
// radios delantero y lateral independientes, ancho relativo del bajo.
// La cola, las alas y los objetos de las manos se excluyen del patrón.
const tallas={
  neko:[0,24,2,19.5,15.7,1], kitsune:[-3.8,26,7.7,14.3,13.5,1.06],
  kappa:[0,23,-2,17.4,15,1], kodama:[0,23,1,16.8,14.4,1],
  komaa:[2,24,3,17.4,14.6,1], komaun:[5,22,1,19.4,17.6,.98],
  inoshishi:[0,25,-3,22.2,18.6,1.04], zumian:[0,27,1,30,31,.97],
  samurai:[0,29,4,15.4,13.6,1.12], geisha:[0,31,7,13.6,12.2,1.02],
  buda:[0,28,1,17.7,16.2,1.13], monje:[0,31,2,16.9,16.3,1.1],
  ryu:[0,22,10,17.1,16,1], raijin:[0,25,2,15,12.8,1.02],
  grulla:[0,28,6,16.5,16,1],fenix:[-6.45,24.6,-1.7,12.8,11.6,1.05],
  tengu:[0,23,0,20.6,18.7,1.07],tanuki:[1,27,4,30,30,1]
};
const plazas=[0xe83451,0x3164d6,0xe88d12,0x10a676];
function tejido(T,t,talla,i){
  const [, , ,rx,rz,vuelo]=talla, tipo=t.corte, lucha=tipo==='mawashi', panel=tipo==='delantal';
  const tela=lucha?plazas[i&3]:t.seda, borde=t.borde, sombra=t.sombra, luz=0xfff5cb;
  const pos=[],tintas=[],caras=[],col=new T.Color();
  // Unidades de la prenda en centésimas de la altura. Coordenadas cilíndricas
  // para que los motivos se apoyen siempre en la superficie, incluso de perfil.
  function v(a,y,r){
    pos.push(rx*r*Math.sin(a)*.01,y*.01,rz*r*Math.cos(a)*.01);
    tintas.push(col.r,col.g,col.b);
  }
  function franja(tono,y,h,arriba,abajo,inicio=-Math.PI,fin=Math.PI,n=24,curva=0){
    col.setHex(tono);
    for(let j=0;j<=n;j++){
      const u=j/n,a=inicio+(fin-inicio)*u,k=pos.length/3;
      const l=y+curva*(Math.abs(2*u-1)-1);
      v(a,l,arriba);v(a,l-h,abajo);
      if(j)caras.push(k-2,k-1,k,k,k-1,k+1);
    }
  }
  function adorno(tono,x,y,w,h,r,giro=0,puntas=4){
    col.setHex(tono);
    const k=pos.length/3;
    v(x,y,r+.015);
    for(let j=0;j<=puntas;j++){
      const a=giro+2*Math.PI*j/puntas;
      v(x+Math.cos(a)*w,y+Math.sin(a)*h,r);
      if(j)caras.push(k,k+j,k+j+1);
    }
  }
  const base=1.045;
  if(lucha){
    // Mawashi recogido en tres vueltas, con cinco flecos (sagari).
    franja(sombra,4.1,8.4,.96,1.01);
    franja(tela,4.12,.5,.59,1.043);
    for(let j=0;j<3;j++)franja(tela,3.7-j*2.54,2.4,1.022,1.064);
    franja(borde,3.8,.64,1.051,1.063);
    for(let j=-2;j<=2;j++){
      const a=j*.139,h=6-Math.abs(j)*.85;
      franja(sombra,-2,h,1.075,1.135,a-.05,a+.05,1);
      franja(j%2?luz:borde,-2,h-.6,1.09,1.15,a-.031,a+.031,1);
    }
    // El nudo de la espalda es visible al empujar hacia la cámara rival.
    for(const s of [-1,1]){
      adorno(sombra,Math.PI+s*.17,0,.24,3.8,1.092,s*.4);
      adorno(tela,Math.PI+s*.17,.32,.20,3.3,1.11,s*.4);
    }
    adorno(borde,Math.PI,0,.12,2,1.14);
  }else{
    const placa=tipo==='lamelas', corta=tipo==='pista'||tipo==='guardia';
    const h=corta?5:tipo==='invierno'?4.6:7.2;
    // Sisas abiertas y cuello en V. La tela se recoge hacia el torso
    // en la parte alta. Alas y mangas pueden girar sin arrastrar la prenda.
    const alto=placa?9.4:tipo==='invierno'?8:panel?10:corta?7:9;
    franja(tela,alto,alto+.3,.832,base);
    franja(tela,alto,.82,.57,.868);
    franja(borde,alto-.47,.62,.887,.907);
    franja(sombra,.1,h,base,vuelo*1.084);
    franja(borde,1.6,1.7,1.045,1.064);
    if(placa){
      for(let j=0;j<3;j++){
        const y=8.8-2.43*j,r=.914+.059*j;
        franja(sombra,y,2.27,r,r+.032,-1,1,10);
        franja(borde,y-1.95,.36,r+.042,r+.049,-1,1,10);
        for(const s of [-1,1])adorno(borde,s*.75,y-.89,.05,.59,r+.054);
      }
      for(let j=-5;j<5;j++){
        const a=j*Math.PI/5;
        franja(tela,-.45,h-1.2,1.058,vuelo*1.117,a+.023,a+.601,3);
        franja(borde,1.1-h,.78,vuelo*1.119,vuelo*1.116,a+.023,a+.601,3);
      }
    }else if(tipo==='invierno'){
      franja(luz,8,3.9,.927,1.052);
      franja(luz,8.1,.52,.56,.97);
      // Bufanda a cuadros, rematada en dos puntas de distinta longitud.
      for(const s of [-1,1]){
        const a=s*.716;
        franja(tela,5.1,10+s,1.067,1.196,a-.17,a+.17,3);
        franja(luz,-2.86-s,1.2,1.2,1.21,a-.17,a+.17,3);
      }
      franja(borde,4,1,1.052,1.023);
      for(let j=0;j<10;j++)adorno(luz,j*.628,-2.1,.072,1.38,1.09);
    }else if(panel){
      franja(luz,9,9,.912,1.115,-.51,.51,7);
      franja(luz,1.2,9.5,1.1,1.17,-.77,.77,9);
      for(const s of [-1,1]){
        const a=s*.46;
        franja(luz,11,4,.85,.99,a-.09,a+.09,2);
        adorno(borde,a,6.7,.073,.89,1.04,0,6);
      }
      franja(tela,-6.12,.92,1.186,1.19,-.75,.75,8);
    }else{
      const abierto=tipo==='happi';
      if(abierto){
        // Solapas índigo con dos bordados a cada lado.
        for(const s of [-1,1]){
          const a=s*.35;
          franja(sombra,9.1,8.1,.951,1.075,a-.165,a+.165,3);
          for(const y of [4.2,6.52])adorno(luz,a,y,.083,.93,1.058);
        }
        adorno(luz,Math.PI,4.23,.25,3.82,1.075,0,8);
        adorno(tela,Math.PI,4.23,.15,2.42,1.092,0,8);
      }
      franja(tela,-.5,h-1,1.06,1.117*vuelo,abierto?.23:0,Math.PI*2-(abierto?.23:0));
      franja(borde,.68-h,.72,1.12*vuelo,1.127*vuelo);
      for(const s of [-1,1]){
        const a=s*(abierto?.31:tipo==='mar'?.63:.45);
        if(!abierto)franja(corta?borde:luz,6,5.1,.99,1.07,a-.07,a+.07,2);
        if(abierto)franja(sombra,-.35,h,1.072,1.13*vuelo,a-.09,a+.08,2);
      }
      if(tipo==='kimono'||tipo==='mar'){
        franja(luz,8.4,1.23,1.049,1.073,-.8,.8,10,5.8);
        franja(borde,7.4,.65,1.067,1.084,-.8,.8,10,5.8);
      }
    }
    franja(placa?sombra:plazas[i&3],.12,2.08,1.074,1.101);
  }
  // Emblema de la casa en metal esmaltado.
  adorno(sombra,0,0,.22,3.7,1.127,0,8);
  adorno(borde,0,0,.191,3.26,1.149,0,8);
  adorno(sombra,0,0,.151,2.62,1.173,0,8);
  if(t.mon==='flor'||t.mon==='nieve'){
    for(let j=0;j<5;j++){
      const a=j*2*Math.PI/5;
      adorno(luz,.077*Math.sin(a),1.28*Math.cos(a),.037,.8,1.2,a);
    }
    adorno(borde,0,0,.044,.72,1.21);
  }else if(t.mon==='rayo'||t.mon==='hoja'||t.mon==='ala'||t.mon==='ola'){
    for(const s of [-1,1])adorno(luz,s*.043,s*.64,.077,1.28,1.205,t.mon==='rayo'?.4:-s*.7);
  }else adorno(luz,0,0,.116,1.96,1.205,0,t.mon==='sol'?8:4);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(tintas,3));geo.setIndex(caras);
  geo.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.79,side:T.DoubleSide});
  const m=new T.Mesh(geo,mat);m.name='uniforme-'+t.id;m.frustumCulled=false;
  return m;
}
function vestir(g,k,m,i){
  let t=tema(m);const T=window.THREE,u=g?.userData;
  if(t?.id==='cometaGol'||t?.id==='muroFuji'||t?.id==='diamante')t=m.delantero===i?{...t,seda:0xdf3534,borde:0xffdc81}:{...t,seda:0x1366c9,borde:0xb9fff7};
  if(!t||!u||u.traje||u.uniforme||!T||window.localStorage?.kFzUniformes==='0')return false;
  if(k==='zumian'&&t.id==='sumo')return true;
  if(u.flyer){
    // Cuello de Hakuryū en la parte rígida, bastante por debajo de la barba.
    const pin=tejido(T,t,[0,0,0,9.4,8.6,1],i),ejes=new T.Matrix4();
    pin.visible=false;g.add(pin);
    u.tocado=(o,X,Y,Z,s)=>{
      u.enCabeza?.(o,X,Y,Z,s);
      pin.position.copy(o).addScaledVector(Y,.136*s).addScaledVector(Z,.399*s);
      pin.quaternion.setFromRotationMatrix(ejes.makeBasis(X,Y,Z));
      pin.scale.set(.53*s,.43*s,.58*s);pin.visible=true;
    };
  }else{
    const corte=tallas[k];if(!corte)return false;
    if(u.vestirTanuki){
      u.vestirTanuki(tejido(T,t,corte,i),new T.Matrix4().makeTranslation(.01,.27,.04),false);
    }else{
      let cuerpo;
      g.traverse(a=>{
        if(a.isSkinnedMesh&&!a.userData.cara&&a.skeleton&&
            (!cuerpo||a.geometry.attributes.position.count>cuerpo.geometry.attributes.position.count))cuerpo=a;
      });
      if(!cuerpo)return false;
      // Las prendas cortas acompañan la cadera al empujar o caer.
      const sk=cuerpo.skeleton,hueso=k==='kitsune'||k==='fenix'?'Hips':'Spine02';
      const j=sk.bones.findIndex(b=>b.name===hueso);
      if(j<0)return false;
      const geo=cuerpo.geometry;
      // El boundingBox de Three incluye todos los gestos faciales a la vez.
      // Medir sólo la posición de reposo, nunca las extensiones de los morphs.
      const box=new T.Box3().setFromBufferAttribute(geo.attributes.position);
      const h=box.max.y-box.min.y;
      if(!(h>0))return false;
      const c=box.getCenter(new T.Vector3()),pin=tejido(T,t,corte,i);
      // Bajo recogido entre las alas del Fénix y sobre las patas de Kitsune.
      const tr=pin.matrix.makeScale(h,h*(k==='fenix'?.79:k==='kitsune'?.88:1),h);
      tr.setPosition(c.x+corte[0]*h/100,box.min.y+corte[1]*h/100,c.z+corte[2]*h/100);
      tr.premultiply(cuerpo.bindMatrix).premultiply(sk.boneInverses[j]);
      pin.matrixAutoUpdate=false;sk.bones[j].add(pin);
    }
  }
  u.uniforme=t.id;
  return true;
}
// El retrato de los juegos de precisión no muestra la cintura. Aquí se
// representa la misma tela como un pañuelo, por debajo de la expresión.
const hex=n=>'#'+n.toString(16).padStart(6,'0');
function cuello({patron:t}){
  if(t.cuello)return t.cuello;
  const cv=document.createElement('canvas');cv.width=96;cv.height=32;
  const c=cv.getContext('2d');
  function silueta(tono,...p){
    c.beginPath();c.moveTo(p[0],p[1]);
    for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);
    c.closePath();c.fillStyle=hex(tono);c.fill();
  }
  silueta(t.sombra,1,13,13,0,48,10,82,0,95,13,78,26,48,31,16,26);
  silueta(t.seda,6,13,15,3,48,13,81,3,91,13,79,21,48,28,17,21);
  silueta(t.borde,12,6,14,3,48,12,82,3,84,6,48,19);
  silueta(t.sombra,48,6,61,18,48,31,35,18);
  silueta(t.borde,48,9,57,18,48,28,39,18);
  silueta(0xfffae9,48,11,51,16,48,19,44,16);
  return t.cuello=cv;
}
function retrato(ctx,m,x,y,d,k){
  const t=tema(m);
  if(!t||window.localStorage?.kFzUniformes==='0'||k==='zumian'&&t.id==='sumo')return;
  ctx.drawImage(cuello(t),x-d*.247,y-d*.082,d*.494,d*.164);
}
// En DOM se añade un solo lienzo estático dentro del espacio de la foto.
// Se preservan el tamaño original del marcador y el área táctil.
function broche(el,m,k){
  if(!tema(m)||el._conTela||window.localStorage?.kFzUniformes==='0')return;
  const patio=m===G.FZ_MINI.patio, cont=patio?el.querySelector('.fpt-score'):el;
  if(!cont)return;
  const cv=document.createElement('canvas');cv.width=96;cv.height=32;
  cv.style.cssText='position:absolute;pointer-events:none;z-index:2;'+(patio?
    'left:.51em;top:66%;width:.98em;height:.33em':
    'left:calc(.19em + clamp(5px,.83vmin,8px));top:66%;width:clamp(12px,1.94vmin,18px);height:clamp(4px,.65vmin,6px)');
  retrato(cv.getContext('2d'),m,48,16,192,k);
  cont.append(cv);el._conTela=true;
}
// Sala de Shibuya. Colores precalculados, sin repintar el vestuario
// si ya existe la postura del personaje en el atlas.
function arcade(id){
  const t=porId[id];if(!t||window.localStorage?.kFzUniformes==='0')return;
  if(!t.paleta)t.paleta=[t.sombra,t.seda,t.borde].map(hex);
  return t;
}
function pixel(r,t,x,y,w){
  const [oscuro,seda,oro]=t.paleta,b=Math.min(w-1,9),luz='#fff5d3';
  r(x-b,y-5,b*2+1,9,oscuro);
  r(x-b+1,y-5,b*2-1,7,seda);
  r(x-b+1,y,b*2-1,2,oro);
  if(t.corte==='lamelas'){
    for(let j=-1;j<=1;j++){
      r(x+j*5-2,y+2,4,3,seda);r(x+j*5-2,y+4,4,1,oro);
    }
  }else if(t.corte==='delantal'){
    r(x-5,y-3,11,8,luz);r(x-4,y+3,9,1,seda);
  }else if(t.corte==='pista'){
    for(let j=-1;j<=1;j++)r(x+4*j,y-4,2,4,luz);
  }else if(t.corte==='invierno'){
    r(x-b,y-5,2*b+1,3,luz);r(x+b-3,y-2,3,6,oro);
  }else{
    for(let j=0;j<4;j++)for(const s of [-1,1])r(x+s*(6-j)-1,y+j-5,3,1,luz);
    if(t.corte==='mar')r(x-b,y+3,b*2,1,luz);
  }
  r(x-2,y-1,5,4,oscuro);r(x-1,y,3,2,oro);r(x-1,y,1,1,luz);
}
G.FZ_VESTUARIO={vestir,tema,porId,retrato,broche,arcade,pixel};
})();
