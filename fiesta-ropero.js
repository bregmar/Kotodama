// El taller de Kioto. Un conjunto por perfil. El identificador viaja en la
// ficha guardada y la vista previa nunca modifica el modelo de otro jugador.
(() => {
'use strict';
const G=K.games;
const prendas=[
  ['Original','Siempre disponible','#8474ad'],
  ['Kimono de olas','Termina una fiesta','#4397e5'],
  ['Armadura del sol','Gana una fiesta','#dd5035'],
  ['Kasa de Nara','Consigue un sello en Nara','#d69640'],
  ['Sakura de Fuji','Descubre una excursión','#eb6399']
];
function premios(F,s,p,puesto) {
  const prev=F.taller||0;
  let num=prev|2;
  if(puesto===0)num|=4;
  if(G.FZ_BOARDS[s.bi]?.id==='nara' && p.lan>(p.hc===2?1:0))num|=8;
  if(p.excursion||s.album?.lugares?.some(a=>s.pl[a.i]===p))num|=16;
  F.taller=num;
  return prendas.filter((_,i)=>((num&~prev)>>i)&1).map(a=>a[0]).join(' · ');
}
function disponibles(P) {
  const f=P?.fiesta||{};
  return 1|(f.taller||0)|(f.r15||f.r30||f.top2?.length?2:0)|(f.wins?6:0);
}
function equipo(P,k) {
  const i=P?.fiesta?.indumentaria;
  if(!apto(k)||!prendas[i]||!Number.isInteger(i))return 0;
  return disponibles(P)&(1<<i)?i:0;
}
// El casco del samurái y las astas necesitan otra silueta. Reciben una
// diadema lateral en vez de atravesar el ala de un sombrero circular.
const apto=k=>!!k;
function menu(Q,c,actualizar) {
  if(!apto(c.pj))return;
  const d=document.createElement('div');
  d.className='ar-ov k-vestir';
  const puesto=equipo(Q,c.pj),libres=disponibles(Q);
  d.innerHTML='<section class="modal center" role="dialog" aria-label="Vestuario"><h2>Taller de Kioto</h2>'+
    prendas.map(([t,nota,col],j)=>{
      const hecho=libres&(1<<j);
      return `<button style="--tono:${col}" data-prenda="${j}" ${hecho?'':'disabled'} aria-pressed="${puesto===j}">
        <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M4 27L21 9H43L60 27L49 38L44 32V54H20V32L15 38Z" stroke="#ffeabf" stroke-width="3" fill="var(--tono)"/>
        <path d="M23 9L37 28M41 9L22 35M20 37H44" stroke="#ffdd95" stroke-width="5" fill="none"/></svg>
        <span>${t}<small>${puesto===j?'En uso':hecho?'Equipar':nota}</small></span><em>${puesto===j?'Puesto':hecho?'Usar':'Por ganar'}</em></button>`;
    }).join('')+'<button class="btn" id="bk">Volver</button></section>';
  document.body.appendChild(d);
  const cerrar=()=>{d.remove();G.GP?.setFocus?.(document.querySelector('.fz-ropero'));};
  d.querySelector('#bk').onclick=cerrar;
  for(const b of d.querySelectorAll('button[data-prenda]:enabled'))b.onclick=()=>{
    if(!d.isConnected)return;
    K.fichas(Q).indumentaria=+b.dataset.prenda;
    K.save(Q.id);cerrar();actualizar();
  };
  G.GP?.setFocus?.(d.querySelector('[aria-pressed=true]'));
}
// Patrón en centésimas de la altura en reposo. Cada cintura tiene su
// propio centro, profundidad y ancho. La cola y las alas no entran en el corte.
const cortes={
  neko:[0,27,3,20,15], kitsune:[0,29,13,13,15], kappa:[-3,26,0,16,14],
  kodama:[0,24,1,16,14], komaa:[3,29,3,16,15], komaun:[5,23,1,18,18],
  inoshishi:[0,24,-3,20,19], zumian:[0,29,0,30,32], samurai:[0,32,5,14,14],
  geisha:[0,32,5,14,14], buda:[0,30,0,16,17], monje:[0,36,0,18,19],
  ryu:[0,23,12,17,16], raijin:[1,30,2,15,13], grulla:[0,31,8,16,16],
  fenix:[1,28,-5,18,18], tengu:[0,25,0,22,19],tanuki:[1,27,4,30,30]
};
// Dos estampados dibujados una sola vez. Todos los personajes comparten
// el diseño, pero el cuerpo y el vuelo son independientes en cada instancia.
const estampas=[];
function estampa(T,id){
  if(estampas[id])return estampas[id];
  const cv=document.createElement('canvas');cv.width=512;cv.height=128;
  const c=cv.getContext('2d');
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
  const aro=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill();};
  const fran=(y,h,col)=>rect(0,y,512,h,col);
  const oro='#ffbf50',luz='#fff3b9',sombra='#311939';
  if(id===1){
    fran(0,128,'#0b397b');
    for(let y=48;y<160;y+=20)for(let x=-32;x<544;x+=64){
      let r=32;
      for(const tinta of [luz,'#167dac','#92f2ec','#125997','#64deda','#103477']){
        aro(x+((y-48)%40?32:0),y,r,tinta);r-=5;
      }
    }
  }else{
    fran(0,128,sombra);
    for(let y=42;y<112;y+=24)for(let x=0;x<512;x+=32){
      rect(x+1,y,30,22,'#882433');rect(x+1,y+3,30,12,'#d14828');
      rect(x+1,y+17,30,4,oro);
      for(const u of [6,25]){aro(x+u,y+7,4,sombra);aro(x+u,y+6,3,luz);}
    }
  }
  fran(0,42,sombra);fran(3,34,id===1?'#d7294a':'#182b5c');
  for(const y of [3,17,34,116,124])fran(y,4,oro);
  fran(18,2,luz);fran(119,5,sombra);
  for(let x=0;x<513;x+=32)aro(x,19,3,luz);
  for(const [r,col] of [[19,sombra],[17,oro],[13,luz],[10,'#e44431']])aro(256,20,r,col);
  const m=new T.CanvasTexture(cv);m.colorSpace=T.SRGBColorSpace;
  return estampas[id]=m;
}
function traje(g,T,id,corte){
  const ax=corte[3]*.01,az=corte[4]*.01,arm=id===2;
  const pos=[],uv=[],idx=[],n=48;
  for(let i=0;i<=6;i++)for(let j=0;j<=n;j++){
    const v=i/6,u=j/n,a=(u-.5)*Math.PI*2,vuelo=Math.max(0,(v-.32)/.68);
    const ancho=corte===cortes.tanuki ? .015 : corte===cortes.zumian ? .047 : .10;
    const r=1+vuelo*(ancho+.024*Math.cos(a*12))+(i===0?-.065:i===1?.023:0);
    pos.push(ax*r*Math.sin(a),.039-.145*v+.006*vuelo*Math.cos(a*8),az*r*Math.cos(a));
    uv.push(u,1-v);
    const t=i*(n+1)+j;
    if(j<n&&i<6)idx.push(t,t+n+1,t+1,t+1,t+n+1,t+n+2);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({map:estampa(T,id),side:T.DoubleSide,roughness:arm?.53:.87});
  mat.userData.rim=1;
  const pin=new T.Mesh(geo,mat);pin.name='tejido-taller';pin.frustumCulled=false;
  // Conservar fijos los dos aros del obi. Dos oscilaciones desfasadas,
  // sin simulación de tela, ni modificar los vértices de piel.
  if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
    const onda={value:new T.Vector2(0,0)};
    mat.onBeforeCompile=sh=>{
      sh.uniforms.vueloObi=onda;
      sh.vertexShader='uniform vec2 vueloObi;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        float pesoObi=1.-smoothstep(.0,.68,uv.y);
        transformed.y+=pesoObi*dot(position.xz,vueloObi);
        transformed.xz+=.14*pesoObi*vueloObi;`);
    };
    let t=0,env=0;
    g.userData.ondularTela=(dt,marcha)=>{
      env+=(Math.min(1,Math.abs(marcha)) -env)*(1-Math.exp(-dt*8));
      t+=dt*(3.3+6*env);
      const fuerza=(arm?.42:1)*(.021+.046*env);
      onda.value.set(fuerza*Math.sin(t),fuerza*Math.cos(1.32*t));
    };
  }
  return pin;
}
function insignia(id){
  const obra=G.FZ_FX2.B(),oro=0xffc153;
  const tinte=[0,0x24bfd8,0xdd342b,oro,0xff718e][id];
  for(const s of [-1,1]){
    obra.add('sph',s*.057,-.029,-.012,.051,.091,.033,0x138773,.1,0,-s*1.16);
    const fin=s===1?-.121:-.099;
    obra.seg([0,0,0],[.026*s,fin,0],.005,0,oro);
    obra.add('sph',.026*s,fin,0,.023,.029,.023,tinte);
  }
  for(let i=0;i<5;i++){
    const a=(i-2)*(id===3?.5:Math.PI*2/5);
    obra.add(id===3?'box':'sph',Math.sin(a)*.044,Math.cos(a)*.044,.008,
      .059,.089,.032,tinte,0,0,-a);
    obra.add('sph',Math.sin(a)*.029,Math.cos(a)*.029,.024,.014,.043,.008,0xffe5c5,0,0,-a);
  }
  obra.add('sph',0,0,.027,.054,.054,.033,oro);
  obra.add('sph',0,0,.039,.032,.032,.019,0xffefad);
  const pin=obra.mesh({cast:false,m:{roughness:.66}});
  pin.name='adorno-taller';pin.material.userData.rim=1;pin.frustumCulled=false;
  return pin;
}
function especiales(g,T,id){
  const d=g.userData;
  if(d.flyer){
    const pin=insignia(id),base=new T.Matrix4();
    g.add(pin);
    d.tocado=(o,lado,alto,frente,esc)=>{
      // No compite con la toalla del onsen.
      d.enCabeza?.(o,lado,alto,frente,esc);
      pin.visible=!d.enCabeza;
      pin.position.copy(o).addScaledVector(alto,.404*esc).addScaledVector(frente,.418*esc);
      pin.quaternion.setFromRotationMatrix(base.makeBasis(lado,alto,frente));
      pin.scale.setScalar(.86*esc);
    };
    pin.visible=false;
  }else if(d.vestirTanuki){
    const pin=id<=2?traje(g,T,id,cortes.tanuki):insignia(id);
    const local=new T.Matrix4().makeRotationY(id<=2?0:.56);
    if(id<=2)local.setPosition(.01,.27,.04);
    else local.setPosition(.21,.79,.245);
    d.vestirTanuki(pin,local,id>2);
  }else return false;
  d.traje=id;return true;
}
function vestir(g,id){
  if(!id||(!apto(g.userData.pj)&&!g.userData.vestirTanuki)||!prendas[id]||g.userData.traje)return;
  if(!G.FZ_FX2?.B && (g.userData.flyer || id>=3))return;
  const T=window.THREE;
  if(especiales(g,T,id))return;
  let cuerpo;
  g.traverse(m=>{if(m.isSkinnedMesh&&m.skeleton&&!m.userData.cara&&
      (!cuerpo||m.geometry.attributes.position.count>cuerpo.geometry.attributes.position.count))cuerpo=m;});
  if(!cuerpo)return;
  const p=cuerpo.geometry.attributes.position,b=new T.Box3().setFromBufferAttribute(p);
  const alto=b.max.y-b.min.y;
  if(!(alto>0))return;
  const k=g.userData.pj;
  if(id===3||id===4){
    // El adorno sigue la cabeza rígida, anclado al punto más alto de
    // la zona elegida en reposo. Las manos al saltar no lo desplazan.
    const sk=cuerpo.skeleton,j=sk.bones.findIndex(n=>/^head$/i.test(n.name));
    if(j<0)return;
    const flor=id===4, lateral=flor||/samurai|ryu|raijin|kappa|tengu|grulla|fenix|kodama|buda/.test(k);
    const v=new T.Vector3(),ancla=v.clone();
    const centro=b.getCenter(v.clone());
    let mejor=-Infinity;
    for(let a=0;a<p.count;a++){
      v.fromBufferAttribute(p,a);
      const x=(v.x-centro.x)/alto,z=(v.z-centro.z)/alto;
      if(k==='kodama'&&(v.y-b.min.y)/alto>.8)continue;
      const nota=(v.y-b.min.y)/alto-4*(x-(lateral?.17:0))**2-3*(z-(lateral?.14:0))**2;
      if(nota>mejor){mejor=nota;ancla.copy(v);}
    }
    let pin;
    if(lateral)pin=insignia(id);
    else{
      const obra=G.FZ_FX2.B();
      obra.add('cone',0,.051,0,.46,.17,.46,0xecad52);
      obra.add('cyl',0,-.032,0,.46,.046,.46,0x852e2a);
      obra.add('cyl',0,.105,0,.102,.043,.102,0xab3827);
      obra.add('sph',0,.145,0,.064,.048,.064,0xffcf50);
      pin=obra.mesh({cast:false,m:{roughness:.68}});
    }
    const tr=new T.Matrix4().makeRotationY(lateral?.44:0);
    tr.scale(v.setScalar(alto));tr.setPosition(ancla);
    tr.premultiply(cuerpo.bindMatrix).premultiply(sk.boneInverses[j]);
    pin.geometry.applyMatrix4(tr);pin.frustumCulled=false;pin.name='adorno-taller';
    pin.material.userData.rim=1;sk.bones[j].add(pin);
  }else{
    // Corte en el espacio de reposo del torso, antes de animar la piel.
    // La solapa, los pliegues y el obi se mueven con los mismos vértices.
    const m=cuerpo.material;
    if(!m?.isMeshStandardMaterial)return;
    const antes=m.onBeforeCompile,programa=m.customProgramCacheKey();
    const c=b.getCenter(new T.Vector3());c.y=b.min.y;
    const sk=cuerpo.skeleton,j=sk.bones.findIndex(n=>/^spine02$/i.test(n.name)),corte=cortes[k];
    if(corte&&j>=0){
      const pin=traje(g,T,id,corte);
      const tr=new T.Matrix4().makeScale(alto,alto,alto);
      tr.setPosition(c.x+corte[0]*alto/100,c.y+corte[1]*alto/100,c.z+corte[2]*alto/100);
      tr.premultiply(cuerpo.bindMatrix).premultiply(sk.boneInverses[j]);
      pin.matrixAutoUpdate=false;pin.matrix.copy(tr);sk.bones[j].add(pin);
    }
    // En los diecisiete rigs estándar los cuatro primeros huesos son
    // cadera y columna. La manga no debe pintar la mano al pasar delante,
    // ni quedar adherida al mentón o a los pantalones al levantar la cabeza.
    const piel=sk.bones.slice(0,4);
    const torso=piel.length===4&&piel.every(n=>/^(hips|spine0?[12]?)$/i.test(n.name));
    const limites={ryu:.35,fenix:.36,grulla:.4,komaun:.35};
    const cuello=limites[k]||.55;
    const falda=corte?corte[1]*.01-.082:.16;
    const cintura=({neko:.33,kodama:.29,kitsune:.30,geisha:.42,zumian:.36,monje:.37})[k]||.34;
    m.onBeforeCompile=function(sh,r){
      antes.call(this,sh,r);
      sh.uniforms.uSastre={value:new Float32Array([c.x,c.y,c.z,1/alto])};
      sh.vertexShader='uniform vec4 uSastre; varying vec4 vSastre;\n'+sh.vertexShader.replace('#include <begin_vertex>',
        `#include <begin_vertex>
        vSastre=vec4((position-uSastre.xyz)*uSastre.w,1.);
        ${torso?'vSastre.w=dot(1.-step(vec4(3.5),skinIndex),skinWeight);':''}`);
      sh.fragmentShader='varying vec4 vSastre;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
        {
          vec3 q=vSastre.xyz;
          float y=q.y-${cintura.toFixed(2)};
          float torso=(1.-smoothstep(.16,.202,abs(q.x)))*(1.-smoothstep(.004,.011,abs(y+.065)-.118));
          torso*=smoothstep(.27,.58,vSastre.w);
          torso*=smoothstep(${(falda-.026).toFixed(3)},${falda.toFixed(3)},q.y);
          // En Kitsune y Ryūjin la cola llega a la misma altura que el obi,
          // detrás del plano de la espalda en coordenadas de reposo.
          ${(k==='kitsune'||k==='ryu')?'torso*=smoothstep(-.012,.015,q.z);':''}
          torso*=1.-smoothstep(${(cuello-.016).toFixed(3)},${cuello.toFixed(3)},q.y);
          float pliegue=abs(fract(q.x*17.+y*.52)-.5);
          vec3 oro=vec3(1.,.61,.13);
          ${id===1?`
          vec2 trama=vec2(q.x*16.,y*31.);
          trama.x+=.5*mod(floor(trama.y),2.);
          float arco=length(vec2(fract(trama.x)-.5,fract(trama.y)*.56));
          vec3 tela=mix(vec3(.012,.062,.25),vec3(.07,.47,.68),smoothstep(-.17,.04,y));
          tela+=vec3(.27,.45,.48)*(1.-smoothstep(.019,.045,abs(arco-.43)));
          tela*=.8+.4*pliegue;
          float solapa=abs(abs(q.x+.02)-(y+.07)*.75);
          tela=mix(tela,vec3(.96,.76,.54),1.-smoothstep(.008,.014,solapa));
          tela=mix(tela,vec3(.86,.085,.08),1.-smoothstep(.02,.024,abs(y+.067)));
          tela=mix(tela,oro,1.-smoothstep(.003,.006,abs(y+.067)));`:`
          float fila=fract((y-.28*q.x*q.x)*21.);
          vec3 tela=mix(vec3(.14,.015,.03),vec3(.66,.047,.02),fila);
          tela=mix(tela,oro,smoothstep(.82,.98,fila));
          tela=mix(tela,vec3(.012,.024,.074),1.-smoothstep(.01,.015,abs(abs(q.x)-.104)));
          float disco=length(vec2(q.x,y+.024));
          tela=mix(tela,oro,1.-smoothstep(.038,.042,disco));
          tela=mix(tela,vec3(.72,.021,.01),1.-smoothstep(.022,.026,disco));`}
          diffuseColor.rgb=mix(diffuseColor.rgb,tela,torso);
        }`);
    };
    m.customProgramCacheKey=()=>programa+'-kimono-'+k+'-'+id;
    m.needsUpdate=true;
  }
  g.userData.traje=id;
}
G.FZ_ROPERO={vestir,menu,disponibles,premios,equipo,apto};
})();
