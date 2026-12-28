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
const apto=k=>!!k && !['hakuryu','tanuki'].includes(k);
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
function vestir(g,id){
  if(!id||!apto(g.userData.pj)||!prendas[id]||g.userData.traje)return;
  const T=window.THREE;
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
      const nota=(v.y-b.min.y)/alto-4*(x-(lateral?.17:0))**2-3*(z-(lateral?.14:0))**2;
      if(nota>mejor){mejor=nota;ancla.copy(v);}
    }
    const obra=G.FZ_FX2.B();
    if(lateral){
      for(let i=0;i<5;i++){
        const a=i*2*Math.PI/5;
        obra.add(flor?'sph':'box',Math.sin(a)*.045,.021,Math.cos(a)*.045,.065,.037,.089,flor?0xff7ca2:0xffba3e,0,a,0);
      }
      obra.add('sph',0,.045,0,.059,.044,.059,0xffde61);
    } else {
      obra.add('cone',0,.051,0,.46,.17,.46,0xecad52);
      obra.add('cyl',0,-.032,0,.46,.046,.46,0x852e2a);
      obra.add('cyl',0,.105,0,.102,.043,.102,0xab3827);
      obra.add('sph',0,.145,0,.064,.048,.064,0xffcf50);
    }
    const pin=obra.mesh({cast:false,m:{roughness:.68}});
    const tr=new T.Matrix4().makeRotationX(lateral?.8:0);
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
    const cintura=({neko:.33,kodama:.29,kitsune:.30,geisha:.42,zumian:.36,monje:.37})[k]||.34;
    m.onBeforeCompile=function(sh,r){
      antes.call(this,sh,r);
      sh.uniforms.uSastre={value:new Float32Array([c.x,c.y,c.z,1/alto])};
      sh.vertexShader='uniform vec4 uSastre; varying vec3 vSastre;\n'+sh.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n vSastre=(position-uSastre.xyz)*uSastre.w;');
      sh.fragmentShader='varying vec3 vSastre;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
        {
          vec3 q=vSastre;
          float y=q.y-${cintura.toFixed(2)};
          float torso=(1.-smoothstep(.16,.202,abs(q.x)))*(1.-smoothstep(.004,.011,abs(y+.065)-.118));
          // En Kitsune y Ryūjin la cola llega a la misma altura que el obi,
          // detrás del plano de la espalda en coordenadas de reposo.
          ${(k==='kitsune'||k==='ryu')?'torso*=smoothstep(-.012,.015,q.z);':''}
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
