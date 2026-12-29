// El taller de Kioto. Un conjunto por perfil. El identificador viaja en la
// ficha guardada y la vista previa nunca modifica el modelo de otro jugador.
(() => {
'use strict';
const G=K.games;
// Cada tablero ofrece un obi al conseguir un sello y terminar la
// partida. Conservar los cinco primeros bits de los perfiles existentes.
const regiones=[
  ['sensoji','Farol de Asakusa','Sensō-ji','#d32f49','#631633','#ffc562','farol'],
  ['chureito','Nieve del Fuji','Chūreito','#357acb','#173164','#ffe1ef','monte'],
  ['katsuoji','Daruma de la victoria','Katsuō-ji','#cf3420','#5b1f35','#fff0c2','daruma'],
  ['kinkakuji','Carpas de oro','Kinkaku-ji','#1ca08e','#083f59','#ffb93c','pez'],
  ['ginkakuji','Jardín de plata','Ginkaku-ji','#8879cf','#303264','#dcefff','ondas'],
  ['yasaka','León de jade','Yasaka','#308c69','#163f35','#ffe192','leon'],
  ['nara','Ciervo de otoño','Parque de Nara','#d16129','#6b2838','#f8d472','arce'],
  ['shibuya','Cruce de neón','Shibuya','#343aa7','#1c104c','#68fff4','cruce'],
  ['kasuga','Luz de luciérnagas','Kasuga','#4d4996','#112343','#eef486','luz'],
  ['zojoji','Torre del atardecer','Zōjō-ji','#cd4973','#49204e','#ffa358','torre']
];
const prendas=[
  ['Original','Siempre disponible','#8474ad'],
  ['Kimono de olas','Termina una fiesta','#4397e5'],
  ['Armadura del sol','Gana una fiesta','#dd5035'],
  ['Kasa de Nara','Consigue un sello en Nara','#d69640'],
  ['Sakura de Fuji','Descubre una excursión','#eb6399'],
  ...regiones.map(([,t,l,c])=>[t,l+' · Gana un sello o vence al guardián sin fallos en equipo',c])
];
function premios(F,s,p,puesto) {
  const prev=F.taller||0;
  let num=prev|2;
  if(puesto===0)num|=4;
  if(G.FZ_BOARDS[s.bi]?.id==='nara' && p.lan>(p.hc===2?1:0))num|=8;
  if(p.excursion||s.album?.lugares?.some(a=>s.pl[a.i]===p))num|=16;
  const zona=regiones.findIndex(a=>a[0]===G.FZ_BOARDS[s.bi]?.id);
  // El brocado regional también recuerda una victoria compartida.
  // Exigir participación del perfil y el encuentro resuelto.
  const feria=s.mec?.feria;
  const coro=feria?.perfecto&&feria.victoria&&s.pl.includes(p)&&p.kind==='human';
  if(zona>=0 && (p.sx?.shrine>0||coro))num|=1<<(5+zona);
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
function emblema(j,col){
  const local=regiones[j-5],fondo=local?.[4]||'#27193d',filo=local?.[5]||'#ffdd95';
  const icon=j===0?'<circle cx="32" cy="32" r="16" fill="none" stroke="#d3c9eb" stroke-width="4"/>':
    j===3?'<path fill="'+col+'" d="M4 38L32 14L60 38L51 44H13Z"/><path fill="#e24335" d="M10 38H54V42H10Z"/>':
    j===4?Array.from({length:5},(_,i)=>'<ellipse cx="32" cy="18" rx="9" ry="13" transform="rotate('+i*72+' 32 32)" fill="'+col+'"/>').join('')+'<circle cx="32" cy="32" r="7" fill="#ffd859"/>':
    '<path d="M4 25L21 9H43L60 25L50 37L45 32V54H19V32L14 37Z" fill="'+col+'" stroke="'+filo+'" stroke-width="2"/><path d="M22 10L36 28M42 10L19 39M19 36H45M19 50H45" stroke="'+filo+'" stroke-width="4" fill="none"/><circle cx="32" cy="36" r="5" fill="'+fondo+'" stroke="#fff1cb" stroke-width="2"/>';
  return '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="'+fondo+'"/>'+icon+'</svg>';
}
function menu(Q,c,actualizar) {
  if(!apto(c.pj))return;
  const d=document.createElement('div');
  d.className='ar-ov k-vestir';
  const puesto=equipo(Q,c.pj),libres=disponibles(Q);
  d.innerHTML='<section class="modal center" role="dialog" aria-label="Vestuario"><h2>Taller de Kioto <small>'+prendas.filter((_,i)=>libres&(1<<i)).length+' de '+prendas.length+'</small></h2><div class="k-telas">'+
    prendas.map(([t,nota,col],j)=>{
      const hecho=libres&(1<<j);
      return `<button style="--tono:${col}" data-prenda="${j}" ${hecho?'':'disabled'} aria-pressed="${puesto===j}">
        ${emblema(j,col)}
        <span>${t}<small>${puesto===j?'En uso':hecho?'Equipar':nota}</small></span><em>${puesto===j?'Puesto':hecho?'Usar':''}</em></button>`;
    }).join('')+'</div><button class="btn" id="bk">Volver</button></section>';
  document.body.appendChild(d);
  const cerrar=()=>{d.remove();G.GP?.setFocus?.(document.querySelector('.fz-ropero'));};
  d.querySelector('#bk').onclick=cerrar;
  for(const b of d.querySelectorAll('button[data-prenda]:enabled'))b.onclick=()=>{
    if(!d.isConnected)return;
    K.fichas(Q).indumentaria=+b.dataset.prenda;
    K.save(Q.id);cerrar();actualizar();
  };
  const actual=d.querySelector('[aria-pressed=true]');
  actual.scrollIntoView?.({block:'nearest'});
  G.GP?.setFocus?.(actual);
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
// Estampados dibujados una sola vez. Todos los personajes comparten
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
  const zona=regiones[id-5];
  if(zona){
    const [,,,base,fondo,filo,motivo]=zona;
    fran(0,128,fondo);
    const trazo=(a,w,tinta)=>{
      c.beginPath();c.moveTo(a[0],a[1]);
      for(let k=2;k<a.length;k+=2)c.lineTo(a[k],a[k+1]);
      c.lineJoin='round';c.lineCap='round';c.strokeStyle=tinta;c.lineWidth=w;c.stroke();
    };
    const hoja=(x,y,rx,ry,a,col)=>{
      c.beginPath();c.ellipse(x,y,rx,ry,a,0,2*Math.PI);c.fillStyle=col;c.fill();
    };
    for(let x=0;x<512;x+=16)rect(x,42,13,77,base);
    for(let x=0;x<=512;x+=64){
      aro(x,80,29,fondo);aro(x,80,27,filo);aro(x,80,25,fondo);
      c.save();c.translate(x,80);
      if(motivo==='farol'){
        hoja(0,0,16,17,0,base);
        for(let y=-9;y<14;y+=6)rect(-13,y,26,2,filo);
        for(let y of [-18,15])rect(-9,y,18,4,luz);
      }else if(motivo==='monte'){
        aro(12,-9,7,'#fa6474');
        trazo([-17,9,-3,-11,4,-11,17,9],6,base);
        trazo([-8,-5,-4,-11,3,-11,8,-5],6,luz);rect(-13,14,26,2,filo);
      }else if(motivo==='daruma'){
        hoja(0,1,18,20,0,base);hoja(0,-5,15,10,0,luz);
        for(let x of [-7,7]){aro(x,-5,5,fondo);aro(x-1,-6,2,luz);rect(x-1,9,3,6,oro)}
        rect(-3,8,6,8,oro);
      }else if(motivo==='pez'){
        hoja(-5,-2,13,9,-.35,filo);aro(-11,-3,3,fondo);
        hoja(12,-11,9,4,-.84,oro);hoja(14,-2,8,4,.68,luz);
        for(let j=0;j<3;j++)aro(j*10-11,12,2+j,base);
      }else if(motivo==='ondas'){
        for(let j=0;j<4;j++){aro(0,0,20-5*j,filo);aro(0,0,17-5*j,fondo);}
      }else if(motivo==='leon'){
        for(let d of [-1,1]){
          aro(9*d,-6,6,filo);aro(8*d,-5,3,fondo);
          trazo([3*d,-13,15*d,-9],4,base);
        }
        trazo([-13,6,-9,11,9,6],5,luz);aro(0,1,4,oro);
      }else if(motivo==='arce'){
        for(let i=-2;i<3;i++)hoja(9*Math.sin(i*.94),-9*Math.cos(i*.94),4,11,i*.94,i%2?base:filo);
        trazo([0,0,1,17],3,oro);aro(0,0,5,luz);
      }else if(motivo==='cruce'){
        for(let d of [1,-1])for(let j=-2;j<=2;j++)trazo([j*6-5*d,j*6*d+5,j*6+5*d,j*6*d-5],3,d===1?filo:'#ff8cdb');
      }else if(motivo==='luz'){
        for(let d of [1,-1])hoja(d*9,-6,6,11,d*.84,base);
        aro(0,8,9,oro);aro(0,7,6,luz);aro(0,-4,5,filo);
      }else{
        trazo([-12,14,-4,1,0,-18,4,1,12,14],4,filo);
        rect(-9,-7,18,4,luz);rect(-13,3,26,4,luz);
      }
      c.restore();
    }
  }else if(id===1){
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
  fran(0,42,sombra);fran(3,34,zona?zona[4]:id===1?'#d7294a':'#182b5c');
  for(const y of [3,17,34,116,124])fran(y,4,oro);
  // Cordón trenzado sobre el obi y pespunte en el dobladillo. Cada
  // hebra lleva su propia sombra. Todo queda horneado en la textura.
  fran(12,15,sombra);fran(14,10,oro);fran(119,5,sombra);
  for(let x=0;x<=512;x+=8){
    c.save();c.translate(x,19);c.rotate((x%16?.63:-.63));
    rect(-3,-5,5,10,'#bc602d');rect(-2,-5,4,9,luz);c.restore();
    rect(x,120,5,2,oro);
  }
  // Flor de ciruelo con cinco vueltas de seda, en la unión de las hebras.
  c.save();c.translate(256,20);
  for(const [d,col] of [[10,sombra],[8,oro],[6,luz],[4,'#db3455']])
    for(let i=0;i<5;i++){c.rotate(Math.PI*.4);aro(0,-10,d,col);}
  aro(0,0,7,sombra);aro(0,-1,6,oro);aro(-1,-3,3,luz);c.restore();
  for(let i=0;i<5;i++)fran(42+4*i,4,'rgba(29,10,42,'+(.27-.054*i)+')');
  // Brocado. Sombra bajo cada pliegue y dos broches de cordón a los lados.
  // Son parte del tejido, no transparencias flotando delante de los brazos.
  for(let x=0;x<=512;x+=64){
    for(let j=0;j<6;j++){
      rect(x+21+j*2,42,2,75,'rgba(19,6,32,'+(.035+j*.026)+')');
      rect(x+33+j*2,42,2,75,'rgba(255,245,190,'+(.14-j*.021)+')');
    }
    for(let j=0;j<5;j++)rect(x+49+j*2,110-j*2,2,2,luz);
  }
  for(const x of [192,320]){
    aro(x,20,17,sombra);aro(x,19,15,oro);aro(x,18,12,zona?.[4]||'#612d43');
    for(let i=0;i<4;i++){
      c.save();c.translate(x,18);c.rotate(Math.PI*.5*i);
      rect(-2,-10,4,8,luz);c.restore();
    }
    aro(x,18,4,oro);aro(x-1,17,2,luz);
  }
  const m=new T.CanvasTexture(cv);m.colorSpace=T.SRGBColorSpace;
  return estampas[id]=m;
}
function traje(g,T,id,corte){
  const ax=corte[3]*.01,az=corte[4]*.01,arm=id===2;
  const pos=[],uv=[],idx=[],n=48;
  for(let i=0;i<=6;i++)for(let j=0;j<=n;j++){
    const v=i/6,u=j/n,a=(u-.5)*Math.PI*2,vuelo=Math.max(0,(v-.32)/.68);
    const ancho=corte===cortes.tanuki ? .015 : corte===cortes.zumian ? .047 : .10;
    // Cada motivo ocupa un tablón. Desde el obi se abren suavemente
    // ocho pliegues. Las placas se solapan en recto y no se retuercen.
    const fase=8*a+(arm?0:.49*vuelo*Math.sin(a*3));
    const pliegue=arm?.029*Math.cos(fase):.043*Math.cos(fase)-.009*Math.cos(fase*2);
    const r=1+vuelo*(ancho+.023+pliegue)+(i===0?-.065:i===1?.023:0);
    const bajo=arm?-.003*Math.cos(fase):.004*Math.cos(fase)-.002*Math.cos(a*3);
    pos.push(ax*r*Math.sin(a),.039-.145*v+vuelo*bajo,az*r*Math.cos(a));
    uv.push(u,1-v);
    const t=i*(n+1)+j;
    if(j<n&&i<6)idx.push(t,t+n+1,t+1,t+1,t+n+1,t+n+2);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  // La costura de las UV tiene dos vértices coincidentes. Soldar sus
  // normales evita la raya de luz en la espalda al girar la cámara.
  const normal=geo.attributes.normal,uno=new T.Vector3(),otro=new T.Vector3();
  for(let j=0;j<normal.count;j+=n+1){
    uno.fromBufferAttribute(normal,j).add(otro.fromBufferAttribute(normal,j+n)).normalize();
    normal.setXYZ(j,uno.x,uno.y,uno.z);normal.setXYZ(j+n,uno.x,uno.y,uno.z);
  }
  const mat=new T.MeshStandardMaterial({map:estampa(T,id),side:T.DoubleSide,
    roughness:arm?.47:.88,metalness:arm?.12:0});
  mat.userData.rim=1;
  const pin=new T.Mesh(geo,mat);pin.name='tejido-taller';pin.frustumCulled=false;
  // Conservar fijos los dos aros del obi. Dos oscilaciones desfasadas,
  // sin simulación de tela, ni modificar los vértices de piel.
  if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
    const onda={value:new T.Vector2(0,0)},arrastre={value:new T.Vector2(0,0)};
    const paso=g.position.clone(),anterior=g.position.clone();
    let angulo=g.rotation.y,velocidad=0,vuelta=0,caida=0,recoge=0;
    mat.onBeforeCompile=sh=>{
      sh.uniforms.vueloObi=onda;sh.uniforms.arrastreObi=arrastre;
      sh.vertexShader='uniform vec2 vueloObi,arrastreObi;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        float pesoObi=1.-smoothstep(.0,.68,uv.y);
        transformed.y+=pesoObi*dot(position.xz,vueloObi);
        transformed.xz+=.14*pesoObi*vueloObi;
        vec2 arrastre=arrastreObi*pesoObi*pesoObi;
        transformed.xz+=vec2(-position.z,position.x)*arrastre.x;
        transformed.xz*=1.+arrastre.y*.44;
        transformed.y+=arrastre.y*.052+arrastre.x*position.x*.19;
        transformed.xz+=vec2(-position.z,position.x)*vueloObi.y*pesoObi*pesoObi*.49;`);
    };
    let t=0,env=0;
    g.userData.ondularTela=(dt,marcha)=>{
      // Un mismo giro inclina más la seda que las placas de la armadura.
      // Integración amortiguada en pasos cortos para no oscilar al volver
      // de una pausa. Los portales y saltos de cámara borran la inercia.
      if(!Number.isFinite(dt)||dt<=0)return;
      paso.subVectors(g.position,anterior);anterior.copy(g.position);
      const da=g.rotation.y-angulo;angulo=g.rotation.y;
      const rapido=dt>.14||paso.lengthSq()>.65;
      const giro=rapido?0:Math.max(-1,Math.min(1,Math.atan2(Math.sin(da),Math.cos(da))/(dt*4)));
      const salto=rapido?0:Math.max(-1,Math.min(1,paso.y/(dt*2)));
      if(rapido)vuelta=velocidad=caida=recoge=0;
      const rigidez=arm?118:76,friccion=arm?19:12;
      const n=Math.ceil(Math.min(dt,.072)*90),h=Math.min(dt,.072)/n;
      for(let i=0;i<n;i++){
        velocidad+=h*((giro-vuelta)*rigidez-friccion*velocidad);
        vuelta+=velocidad*h;
        recoge+=h*((salto-caida)*rigidez-friccion*recoge);
        caida+=recoge*h;
      }
      arrastre.value.set(-(arm?.031:.108)*vuelta,-(arm?.026:.077)*caida);
      env+=(Math.min(1,Math.abs(marcha)||0) -env)*(1-Math.exp(-dt*8));
      t+=dt*(3.3+6*env);
      const fuerza=(arm?.42:1)*(.021+.046*env);
      onda.value.set(fuerza*Math.sin(t),fuerza*Math.cos(1.32*t));
    };
  }
  return pin;
}
function insignia(id){
  const obra=G.FZ_FX2.B(),oro=0xffc153;
  const tinte=regiones[id-5]?parseInt(regiones[id-5][3].slice(1),16):[0,0x24bfd8,0xdd342b,oro,0xff718e][id];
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
    d.manto?.(estampa(T,id===3?11:id===4?6:id));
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
    const tela=id<=2||id>=5;
    const pin=tela?traje(g,T,id,cortes.tanuki):insignia(id);
    const local=new T.Matrix4().makeRotationY(tela?0:.56);
    if(tela)local.setPosition(.01,.27,.04);
    else local.setPosition(.21,.79,.245);
    d.vestirTanuki(pin,local,!tela);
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
      // El vértice más alto de Neko está en la oreja. Apoyar el kasa
      // en la coronilla y dejar que ambas orejas asomen por los lados.
      if(!lateral && (k==='neko'||k==='kitsune') && Math.abs(x)>.065)continue;
      const nota=(v.y-b.min.y)/alto-4*(x-(lateral?.17:0))**2-3*(z-(lateral?.14:0))**2;
      if(nota>mejor){mejor=nota;ancla.copy(v);}
    }
    if(mejor===-Infinity)ancla.copy(centro).setY(b.max.y);
    let pin;
    if(lateral)pin=insignia(id);
    else{
      const obra=G.FZ_FX2.B();
      const chico=k==='neko'||k==='kitsune';
      const radio=chico?.149:.23;
      obra.add('cone',0,.051,0,radio*2,.17,radio*2,0xecad52);
      obra.add('cyl',0,-.032,0,radio*2,.029,radio*2,0x852e2a);
      obra.add('cyl',0,-.019,0,radio*2,.012,radio*2,0xffd771);
      for(let j=0;j<16;j++){
        const a=j*Math.PI/8;
        obra.seg([0,.14,0],[Math.sin(a)*radio,-.031,Math.cos(a)*radio],.0032,0,0x9f5727);
      }
      obra.add('cyl',0,.105,0,.102,.043,.102,0xab3827);
      obra.add('sph',0,.145,0,.064,.048,.064,0xffcf50);
      if(chico)ancla.x=centro.x;
      ancla.y+=alto*.016;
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
    const local=regiones[id-5];
    m.onBeforeCompile=function(sh,r){
      antes.call(this,sh,r);
      if(local){
        sh.uniforms.obiFondo={value:new T.Color(local[4])};
        sh.uniforms.obiBase={value:new T.Color(local[3])};
        sh.uniforms.obiBorde={value:new T.Color(local[5])};
        sh.fragmentShader='uniform vec3 obiFondo,obiBase,obiBorde;\n'+sh.fragmentShader;
      }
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
          // Las patas de Kitsune descansan por delante del obi. Algunos
          // de sus vértices están ligados al pecho. Recortar en reposo
          // para que la solapa nunca viaje por encima de los dedos.
          ${k==='kitsune'?'torso*=1.-smoothstep(.223,.243,q.z+.25*abs(q.x));':''}
          torso*=1.-smoothstep(${(cuello-.016).toFixed(3)},${cuello.toFixed(3)},q.y);
          // La costura se ensancha con la perspectiva. Desde el tablero
          // la trama se funde en la seda en vez de centellear con el giro.
          float hilo=q.x*17.+y*.52;
          float pliegue=mix(abs(fract(hilo)-.5),.25,smoothstep(.14,.54,fwidth(hilo)));
          vec3 oro=vec3(1.,.61,.13);
          ${local?`
          vec3 tela=mix(obiFondo,obiBase,smoothstep(-.18,.014,y));
          float solapa=abs(abs(q.x+.014)-(y+.08)*.87);
          tela*=.92+.28*pliegue;
          tela=mix(tela,obiFondo,1.-smoothstep(.02,.024,solapa));
          tela=mix(tela,obiBorde,1.-smoothstep(.004,.008,abs(solapa-.012)));`:id===1?`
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
          // Ribete superior del cuello y sombra de la solapa cruzada.
          float costura=abs(q.x-.008)-(y+.082)*.82;
          float ladoSuave=max(.004,.62*fwidth(costura));
          float hiloDorado=1.-smoothstep(.001,.001+ladoSuave,abs(costura-.006));
          float pliegueInterior=1.-smoothstep(.001,.015+ladoSuave,abs(costura+.005));
          tela*=1.-.41*pliegueInterior;
          tela=mix(tela,vec3(1.,.77,.32),hiloDorado*.84);
          diffuseColor.rgb=mix(diffuseColor.rgb,tela,torso);
        }`);
    };
    m.customProgramCacheKey=()=>programa+'-kimono-'+k+'-'+(local?'viaje':id);
    m.needsUpdate=true;
  }
  g.userData.traje=id;
}
G.FZ_ROPERO={vestir,menu,disponibles,premios,equipo,apto};
})();
