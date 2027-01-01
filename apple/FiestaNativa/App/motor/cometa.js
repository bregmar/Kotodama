// Dos partidos para Apple TV. Una sola elección simultánea por tiro.
(()=>{
'use strict';
const G=K.games,ingles=!!window.KFJ?.en,L=(es,en)=>ingles?en:es;
const clamp=x=>Math.min(1,Math.max(0,x)),suave=x=>clamp(x)**2*(3-2*clamp(x));
function iniciar(equipos,cpu,rng=Math.random,mural=false){
  const tres=equipos[0],uno=equipos[1][0],orden=[uno,...tres],fuera=new Set();
  const zonas=mural?3:4,max=mural?4:6;
  const j={tres,uno,orden,fuera,mural,tiro:0,win:null,goles:0,paradas:0,zonas,max};
  const sorteo=()=>Math.floor(rng()*zonas);
  function abrir(){
    j.tiro++;j.t=0;j.fase='elegir';j.tocados=[];j.eleccion=[];
    // Se decide a ciegas, antes de recibir la primera pulsación.
    for(const i of orden)if(!fuera.has(i)&&cpu(i))j.eleccion[i]=sorteo();
  }
  j.elegir=(i,k)=>{
    if(j.fase!=='elegir'||!orden.includes(i)||fuera.has(i)||j.eleccion[i]!=null||
       !Number.isInteger(k)||k<0||k>=zonas)return false;
    j.eleccion[i]=k;return true;
  };
  j.tick=dt=>{
    j.t+=dt;
    if(j.fase==='elegir'){
      if(j.t>=5)for(const i of orden)if(!fuera.has(i)&&j.eleccion[i]==null)j.elegir(i,sorteo());
      if(j.t>=.85&&orden.every(i=>fuera.has(i)||j.eleccion[i]!=null)){j.t=0;j.fase='carrera'}
    }else if(j.fase==='carrera'&&j.t>=.8){j.t=0;j.fase='vuelo'}
    else if(j.fase==='vuelo'&&j.t>=.54){
      j.t=0;j.fase='parada';
      for(const i of tres)if(!fuera.has(i)&&j.eleccion[i]===j.eleccion[uno]){
        if(mural)fuera.add(i);
        j.tocados.push(i);
      }
      if(!mural){if(j.tocados.length)j.paradas++;else j.goles++}
    }else if(j.fase==='parada'&&j.t>=1.25){
      const fin=mural?fuera.size===3||j.tiro===4:j.goles===3||j.paradas===4;
      if(fin){j.win=Number(mural?fuera.size===3:j.goles===3);j.fase='fin';j.t=0}
      else{j.fase='volver';j.t=0}
    }else if(j.fase==='volver'&&j.t>=.65)abrir();
    return j.fase==='fin'&&j.t>1.45;
  };
  abrir();return j;
}
G.FZ_COMETA={iniciar,porteria,controles,gradas:(sc,C,T)=>campo(sc,C,T,'gradas')};
const lados=[L('Izquierda','Left'),L('Centro','Middle'),L('Derecha','Right')];
const cuatro=[lados[0],L('Centro izquierda','Center left'),L('Centro derecha','Center right'),lados[2]];
// Compartido por las canchas y el juego de memoria. Los cuatro paneles
// mantienen sus lugares también cuando a un equipo solo le toca observar.
function controles(S,j){
  const eligiendo=()=>j.fase==='elegir'||j.fase==='votar';
  const doc=document,ov=doc.getElementById('fzov'),C=G.FZK;
  const barra=doc.createElement('div'),pads=doc.createElement('div');
  barra.className='fc-marca';barra.innerHTML='<b></b><strong></strong><em></em>';
  const [tiro,frase,reloj]=barra.children;
  pads.className='fz-pads fc-pads';pads.dataset.edges='1';
  const filas=[],avisos=[],teclas=[],zonas=doc.createElement('div');
  zonas.className='fc-zonas'+(j.mural?' tres':'');
  const marcas=Array.from({length:j.zonas},(_,k)=>{
    const d=doc.createElement('div');d.innerHTML='<b>'+(k+1)+'</b>';
    zonas.appendChild(d);return d;
  });
  for(const i of j.orden){
    const p=S.pl[i],fila=filas[i]=doc.createElement('div');
    fila.className='fc-fila';fila.style.setProperty('--c',C.COLS[i]);
    fila.innerHTML='<img><div><b></b><span></span></div><section></section>';
    const foto=fila.firstElementChild;foto.src=C.pjCut(p.c.pj);foto.alt='';S.st.grada?.colocar(i,null,foto);
    fila.querySelector('b').textContent=p.name;
    avisos[i]=fila.querySelector('span');pads.appendChild(fila);
  }
  ov.append(barra,pads,zonas);
  let fase,previo;
  if(j.farol)zonas.classList.add('faroles');
  if(!j.mural)pads.classList.add('cuatro');
  function mandos(){
    const mapa=[];
    Array.from(navigator.getGamepads?.()||[]).filter(Boolean).forEach((gp,k)=>{
      const i=G.GP?.playerOf(k);if(i!=null)mapa[i]=gp;
    });
    const dibujos=marcas.map(()=>new Set());
    for(const i of j.orden)teclas[i]?.forEach((e,k)=>{
      const cod=(j.mural?'LDR':'LDUR')[k];
      const svg=G.FZ_TEAM.mikoshi?.teclaDe(mapa[i],cod);
      e.style.backgroundImage=svg?'url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)+'")':'none';
      e.textContent=svg?'':(['L','D','R'].includes(cod)?{L:'‹',D:'●',R:'›'}[cod]:'▲');
      if(svg&&!G.FZ_CPU(S.pl[i]))dibujos[k].add(svg);
    });
    for(let k=0;k<marcas.length;k++){
      const m=marcas[k];m.innerHTML='<b>'+(k+1)+'</b>';
      for(const svg of dibujos[k]){
        const e=doc.createElement('i');
        e.style.backgroundImage='url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)+'")';
        m.appendChild(e);
      }
      m.hidden=!dibujos[k].size;
    }
  }
  function opciones(){

    for(const i of j.orden){
      const caja=filas[i].lastElementChild;caja.innerHTML='';
      const elige=eligiendo();
      teclas[i]=[];
      if(j.fuera.has(i)||!elige)continue;
      teclas[i]=(j.mural?lados:cuatro).map((lado,k)=>{
        const b=doc.createElement('button');b.dataset.notacto='1';b.dataset.secreto='1';b.setAttribute('aria-label',lado);
        b.innerHTML='<i></i><small>'+(k+1)+'</small>';
        b.addEventListener('pointerdown',e=>{e.preventDefault();if(!G.FZ_CPU(S.pl[i]))j.elegir(i,k)});
        caja.appendChild(b);return b.firstElementChild;
      });
    }
    mandos();
  }
  const eventos=['gamepadconnected','gamepaddisconnected','kotodama-pad'];
  for(const e of eventos)window.addEventListener(e,mandos);
  function quitar(){
    barra.remove();pads.remove();zonas.remove();for(const e of eventos)window.removeEventListener(e,mandos);
    S.st.cierresMini?.delete(quitar);
  }
  S.st.cierresMini?.add(quitar);
  function pintar(){
    const elige=eligiendo(),seg=Math.max(0,Math.ceil((j.limite||5)-j.t)),tabla=j.eleccion;
    let listos=0;for(const i of j.orden)if(tabla[i]!=null)listos|=1<<i;
    const clave=(j.tiro*16+listos)*16+(elige?seg:0);
    if(previo===clave&&fase===j.fase)return;
    if(fase!==j.fase&&elige)opciones();
    fase=j.fase;previo=clave;zonas.hidden=!elige;
    if(j.farol){
      tiro.textContent=L('Oni ','Oni ')+j.trucos+' / 3   ·   '+L('Trío ','Trio ')+j.aciertos+' / 3';
      frase.textContent=j.texto();
      reloj.classList.toggle('fc-prisa',elige&&seg<=2);
      reloj.textContent=elige?seg+' s':L('Noche ','Night ')+j.tiro+' / 5';
      for(const i of j.orden){
        const turno=elige&&j.participa(i),listo=turno&&tabla[i]!=null;
        avisos[i].textContent=listo?L('Listo','Ready'):turno?L('Elige','Choose'):i===j.uno?'Oni':L('Observa','Watch');
        filas[i].classList.toggle('listo',listo);
      }
      return;
    }
    const toca=j.tocados.length;
    tiro.textContent=L('TIRO ','SHOT ')+j.tiro+' / '+j.max+(j.mural?'':L('   ·   Goles ','   ·   Goals ')+j.goles+' / 3');
    frase.textContent=elige?L('Elige tu zona','Choose your zone'):
      fase==='fin'?(j.mural?(j.win?L('¡Pleno!','Clean sweep!'):L('¡A salvo!','Safe!')):j.win?L('¡Tres goles!','Three goals!'):L('¡Gran defensa!','Great defense!')):
      fase==='parada'?(j.mural?(toca?L('¡Impacto!','Hit!'):L('¡Esquiva!','Dodge!')):toca?L('¡Parada!','Saved!'):L('¡Gol!','Goal!')):
      fase==='volver'?L('Prepárate','Get ready'):L('¡Remate!','Kick!');
    reloj.classList.toggle('fc-prisa',elige&&seg<=2);
    reloj.textContent=elige?seg+' s':j.mural?(3-j.fuera.size)+' / 3':L('Paradas ','Saves ')+j.paradas+' / 4';
    for(const i of j.orden){
      const out=j.fuera.has(i),listo=tabla[i]!=null,solo=i===j.uno;
      filas[i].classList.toggle('fuera',out);
      avisos[i].textContent=out?L('Fuera','Out'):elige&&listo?L('Listo','Ready'):solo?L('Remata','Shoot'):
        j.mural?L('Esquiva','Dodge'):L('Defiende','Defend');
      filas[i].classList.toggle('listo',elige&&listo&&!out);
    }
  }
  pintar();return {pintar,quitar};
}
// Un tapiz pintado para todo el estadio, sin una malla por espectador o brizna.
function campo(sc,C,T,mural){
  const plano=(an,al,tex,x,y,z,piso=false)=>{
    const m=new T.Mesh(new T.PlaneGeometry(an,al),new T.MeshBasicMaterial({map:tex,transparent:true}));
    m.position.set(x,y,z);if(piso)m.rotation.x=-Math.PI/2;sc.add(m);return m;
  };
  const estadio=C.canvasTex(1536,512,c=>{
    const cielo=c.createLinearGradient(0,0,0,360);cielo.addColorStop(0,'#415999');cielo.addColorStop(.8,'#ff9687');cielo.addColorStop(1,'#ffd999');
    c.fillStyle=cielo;c.fillRect(0,0,1536,512);
    c.fillStyle='#fff6ce';c.beginPath();c.arc(880,178,73,0,7);c.fill();
    for(let j=0;j<3;j++){
      c.fillStyle=['#aa7189','#685281','#303568'][j];c.beginPath();c.moveTo(0,512);
      for(let x=0;x<=1540;x+=10)c.lineTo(x,226+j*48+40*Math.sin(x/98+j)+17*Math.sin(x/30)+6*Math.cos(32*x));
      c.lineTo(1536,512);c.fill();
    }
    for(let x=0;x<1536;x+=96){
      c.fillStyle='#532b40';c.fillRect(x,220,9,259);
      c.fillStyle=x%192===0?'#df3e41':'#1e688b';c.fillRect(x+10,222,42,122);
      c.fillStyle='#ffdc86';c.fillRect(x+10,226,42,3);c.fillRect(x+10,335,42,4);
      c.save();c.translate(x+31,273);c.rotate(.785);c.fillRect(-10,-10,20,20);c.restore();
    }
    c.fillStyle='#342745';c.fillRect(0,355,1536,157);
    for(let j=0;j<4;j++)for(let x=j*4;x<1536;x+=18){
      c.fillStyle=['#ef8760','#f8d6a4','#6bd4de','#dd6375','#f6b958'][(x*27+j)%5];
      const y=365+j*20+3*Math.cos(x);
      c.fillRect(x-7,y+2,14,11);c.fillStyle='#ffcc99';
      c.beginPath();c.arc(x,y,6,0,7);c.fill();
      c.fillStyle='#37273b';c.beginPath();c.arc(x,y-2,6,Math.PI,2*Math.PI);c.fill();
    }
    for(let x=0;x<1536;x+=56){
      const y=233+40*Math.cos(x/97);
      c.fillStyle='#603345';c.fillRect(x-11,y-19,22,40);
      c.fillStyle='#ffe291';c.beginPath();c.ellipse(x,y,15,17,0,0,7);c.fill();
      c.fillStyle='#ff9363';c.fillRect(x-14,y-2,28,4);
    }
    c.fillStyle='#9b3037';c.fillRect(0,447,1536,65);
    c.fillStyle='#ffbd67';c.fillRect(0,449,1536,7);
    for(let x=0;x<1536;x+=32)c.fillRect(x,459,4,53);
  });
  const grada=plano(33,11,estadio,0,5.32,-6.6);
  grada.material.transparent=false;
  if(mural==='gradas')return;
  const campo=C.canvasTex(1536,1024,c=>{
    c.fillStyle=mural?'#804337':'#137360';c.fillRect(0,0,1536,1024);
    for(let i=0;i<18;i++){
      c.fillStyle=mural?(i%2?'#8e4234':'#a65337'):(i%2?'#178369':'#21916b');c.fillRect(0,i*57,1536,57);
    }
    c.strokeStyle='#fffbd8';c.lineWidth=4;c.strokeRect(198,149,1140,788);
    c.beginPath();c.arc(768,740,145,0,7);c.stroke();
    const n=mural?3:4,w=1008/n;
    for(let k=0;k<n;k++){
      const x=768+(k-(n-1)/2)*w;
      c.fillStyle=['#23cfd5aa','#eebb45aa','#ec799faa','#5bea88b0'][k];
      c.fillRect(x-w/2+5,162,w-10,375);c.strokeRect(x-w/2+5,162,w-10,375);
      c.fillStyle='#123947';c.beginPath();c.arc(x,472,55,0,7);c.fill();
      c.font='bold 91px sans-serif';c.textAlign='center';c.fillStyle='#fff9e2';c.fillText(k+1,x,505);
    }
  });
  plano(16,12,campo,0,0,0,true);
  if(mural){
    // Panel lacado, con el Fuji al amanecer sobre tres hileras de olas.
    const tex=C.canvasTex(1536,512,c=>{
      const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
      const disco=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
      const poly=(f,...pts)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=f;c.fill()};
      const cielo=c.createLinearGradient(0,0,0,430);
      cielo.addColorStop(0,'#2b2762');cielo.addColorStop(.42,'#dd6672');cielo.addColorStop(.9,'#ffe298');
      rect(0,0,1536,512,cielo);
      disco(932,201,121,'#ffd379');disco(932,201,104,'#fff6cb');
      for(let i=0;i<11;i++){
        const x=68+(i*467)%1350,y=80+i*21;
        for(let j=0;j<3;j++)rect(x+j*12,y+j*7,60+(i*j*21)%105,j===1?4:2,'#ffe4a798');
      }
      poly('#374582',[205,415],[594,239],[738,117],[814,117],[975,252],[1350,412]);
      poly('#4869a4',[770,120],[627,408],[317,407],[610,260]);
      poly('#202955',[804,134],[885,350],[1290,405],[982,262]);
      poly('#fff4d7',[583,253],[738,117],[814,117],[988,263],[849,197],[879,247],[803,182],[790,225],[758,169],[680,243],[699,191]);
      for(let j=0;j<5;j++)for(let i=-1;i<20;i++){
        const x=i*88+(j%2)*44,y=379+j*30+12*Math.cos(i*.82);
        for(let z=0;z<5;z++){disco(x,y,57-z*10,'#a0ede4');disco(x,y,54-z*10,j%2?'#1b4378':'#216986')}
      }
      for(const x of [12,1496]){
        rect(x,0,28,512,'#29152b');rect(x+5,0,18,512,'#c73533');rect(x+6,0,4,512,'#ffad59');
      }
      for(const y of [0,484]){
        rect(0,y,1536,28,'#24162f');rect(0,y+8,1536,14,'#b52b39');rect(0,y+7,1536,4,'#ffc269');
      }
      for(const x of [73,1463]){
        rect(x-3,0,6,105,'#391a3c');disco(x,127,43,'#481f3c');disco(x,127,38,'#ffa952');disco(x,127,27,'#fff1be');
        for(const y of [90,163])rect(x-19,y-4,38,9,'#301833');
      }
    });
    plano(15.8,5.25,tex,0,2.61,-4.63);
    return null;
  }
  // Una sola malla de cuerdas, sin fondo. Cada cruce es un nudo compartido
  // por los tramos que salen de él. Solo flexiona el fondo al entrar un gol.
  return porteria(sc,T);
}
function porteria(sc,T){
  const ancho=11.4,alto=3.36,nx=38,ny=12,nz=4,frente=-4.05,fondo=-5.33;
  const puntos=[],colores=[],indices=[],nudos=[],tramos=[];
  function cuerda(dx,dy,dz,color,a,b){
    const k=puntos.length/3;
    for(let j=0;j<=1;j++){
      const [px,py,pz]=j?b:a;
      puntos.push(px-dx,py-dy,pz-dz,px+dx,py+dy,pz+dz);
      colores.push(color*.52,color*.71,color*.82,color,color,color);
    }
    indices.push(k,k+1,k+2,k+2,k+1,k+3);
  }
  const p=(i,j,k=nz)=>[ancho*(i/nx-.5),alto*j/ny,frente+(fondo-frente)*k/nz];
  function hilo(a,b,horizontal,dinamico=false){
    const i=puntos.length/3;
    cuerda(horizontal?0:.013,horizontal?.014:0,horizontal?.005:0,.98,a,b);
    if(dinamico)tramos.push(i,a[3],b[3]);
  }
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const a=p(i,j);a.push(nudos.length);nudos.push(a);
    if(i)hilo(nudos[a[3]-1],a,true,true);
    if(j)hilo(nudos[a[3]-nx-1],a,false,true);
  }
  for(let k=0;k<nz;k++){
    for(let i=0;i<=nx;i++){
      hilo(p(i,ny,k),p(i,ny,k+1),false);
      if(i)hilo(p(i-1,ny,k),p(i,ny,k),true);
    }
    for(const i of [0,nx])for(let j=0;j<ny;j++){
      hilo(p(i,j,k),p(i,j,k+1),true);
      hilo(p(i,j,k),p(i,j+1,k),false);
    }
  }
  const geo=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(puntos,3);
  geo.setIndex(indices);geo.setAttribute('position',pos);
  geo.setAttribute('color',new T.Float32BufferAttribute(colores,3));
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  sc.add(m);
  const postes=new T.MeshStandardMaterial({color:0xe7f6ff,roughness:.44});
  const poste=(a,b,r)=>{
    const v=new T.Vector3(...a),w=new T.Vector3(...b);
    const pieza=new T.Mesh(new T.CylinderGeometry(r,r,v.distanceTo(w),10),postes);
    pieza.position.lerpVectors(v,w,.5);
    pieza.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),w.sub(v).normalize());sc.add(pieza);
  };
  for(const i of [0,nx]){
    poste(p(i,0,0),p(i,ny,0),.095);poste(p(i,ny,0),p(i,ny),.05);
    poste(p(i,0),p(i,ny),.045);poste(p(i,0,0),p(i,0),.053);
  }
  poste(p(0,ny,0),p(nx,ny,0),.095);poste(p(0,ny),p(nx,ny),.045);
  const z=new Float32Array(nudos.length),fuerza=new Float32Array(z.length),d=new Float32Array(z.length);
  const color=geo.attributes.color;
  let activo=false;
  return (x,t)=>{
    if(t>.87)t=0;
    if(t<=0&&!activo)return 0;
    if(!activo){
      for(let i=0;i<nudos.length;i++){
        const a=nudos[i];
        d[i]=Math.hypot(a[0]-x,a[1]-.84);
        fuerza[i]=Math.min(1,(ancho*.5-Math.abs(a[0]))*1.6,a[1]*1.5,(alto-a[1])*1.5);
      }
    }
    activo=t>0;
    const empuje=activo?.87*Math.sin(Math.PI*clamp(t/.35)):0;
    for(let i=0;i<z.length;i++){
      const u=t-d[i]*.073,onda=u>0&&activo?.245*Math.sin(u*25)*Math.exp(-u*6-d[i]*.52):0;
      z[i]=fuerza[i]*(empuje*Math.exp(-1.42*d[i]*d[i])+onda);
    }
    const v=pos.array,c=color.array;
    for(let n=0;n<tramos.length;n+=3){
      const b=tramos[n]*3;
      for(let j=0;j<2;j++){
        const h=b+j*6,i=tramos[n+j+1],q=z[i],impacto=Math.min(1,Math.abs(q)*2);
        v[h+2]=puntos[h+2]-q;v[h+5]=puntos[h+5]-q;
        c[h+3]=.98+.02*impacto;c[h+4]=.98-.31*impacto;c[h+5]=.98-.89*impacto;
      }
    }
    pos.needsUpdate=color.needsUpdate=true;
    return empuje;
  };
}
function aturdido(sc,C,T){
  const tex=C.canvasTex(256,112,c=>{
    for(let k=0;k<3;k++){
      const x=39+89*k,y=k===1?37:73;
      c.beginPath();
      for(let j=0;j<10;j++){
        const a=j*Math.PI/5-1.56,r=j%2?15:33;
        if(j)c.lineTo(x+r*Math.cos(a),y+r*Math.sin(a));else c.moveTo(x+r*Math.cos(a),y+r*Math.sin(a));
      }
      c.closePath();c.strokeStyle='#5b2455';c.lineWidth=8;c.stroke();
      c.fillStyle='#ffde46';c.fill();c.strokeStyle='#fffbcf';c.lineWidth=3;c.stroke();
    }
  });
  const g=new T.PlaneGeometry(1.36,.6),lista=[];
  for(let i=0;i<3;i++){
    const o=new T.Mesh(g,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
    o.visible=false;sc.add(o);lista.push(o);
  }
  return (k,o,t)=>{
    const m=lista[k];m.visible=t>=0&&t<.86;
    if(!m.visible)return;
    m.position.copy(o.position);m.position.y+=1.87+.12*Math.sin(t*10);m.position.z+=.32;
    m.rotation.x=-.35;m.rotation.z=.23*Math.sin(t*14);
    m.scale.setScalar(.52+.46*suave(t/.14));m.material.opacity=1-suave((t-.52)/.34);
  };
}
function balon(sc,C,T){
  // Los veinte paneles claros y doce oscuros siguen las caras de un icosaedro truncado.
  const geo=new T.IcosahedronGeometry(1),pos=geo.attributes.position;
  const vertices=[],bordes=[],caras=[],color=[],v=new T.Vector3();
  for(let n=0;n<pos.count;n+=3){
    const a=[0,1,2].map(k=>{
      const p=new T.Vector3().fromBufferAttribute(pos,n+k);
      let i=vertices.findIndex(o=>o.distanceToSquared(p)<1e-6);
      if(i<0){i=vertices.length;vertices.push(p);bordes.push(new Set())}
      return i;
    });
    const arista=(i,j)=>vertices[i].clone().lerp(vertices[j],1/3).normalize();
    const hex=[];
    for(let k=0;k<3;k++){
      const i=a[k],j=a[(k+1)%3];bordes[i].add(j);bordes[j].add(i);
      hex.push(arista(i,j),arista(j,i));
    }
    panel(hex,0xfff7d9);
  }
  function panel(poly,hex){
    const c=new T.Color(hex),centro=new T.Vector3();
    for(const a of poly)centro.add(a);
    centro.normalize();
    for(let k=0;k<poly.length;k++){
      const a=poly[k],b=poly[(k+1)%poly.length];
      for(const p of [centro,a,b]){
        caras.push(p.x,p.y,p.z);
        const l=p===centro?1:.82;color.push(c.r*l,c.g*l,c.b*l);
      }
    }
  }
  vertices.forEach((p,i)=>{
    const eje=v.set(0,1,0).cross(p).normalize(),otro=p.clone().cross(eje);
    const ang=q=>Math.atan2(q.dot(otro),q.dot(eje));
    panel([...bordes[i]].map(j=>p.clone().lerp(vertices[j],1/3).normalize()).sort((a,b)=>ang(a)-ang(b)),0x17294a);
  });
  geo.dispose();
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(caras,3));
  g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.computeVertexNormals();
  const pelota=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.62}));
  pelota.scale.setScalar(.35);sc.add(pelota);return pelota;
}
function remate(g,pj){
  // El gesto solo añade flexión a la animación base. Los huesos vuelven a su pose al soltar.
  const grupos=['neko tengu fenix grulla','ryu kappa geisha kodama','zumian inoshishi buda komaa','kitsune monje samurai komaun raijin'];
  const tipo=Math.max(0,grupos.findIndex(s=>s.split(' ').includes(pj)));
  const lado=tipo%2?1:-1,nombre=lado===1?'Right':'Left';
  const muslo=g.getObjectByName(nombre+'UpLeg'),pierna=g.getObjectByName(nombre+'Leg');
  const acento=({neko:1,tengu:1.13,fenix:1.24,grulla:.82,ryu:1,kappa:1.21,geisha:.7,kodama:.8,
    zumian:.64,inoshishi:1.14,buda:.93,komaa:1.33,kitsune:1.08,monje:.7,samurai:.87,komaun:1.19,raijin:1.4,hakuryu:.67})[pj]||1;
  const r={lado,alto:[.24,.08,.04,.13][tipo]*acento,efecto:[.7,-.65,.12,.39][tipo]*acento,patada:0};
  if(muslo&&pierna){
    const anteriores=[muslo,pierna].map(b=>({b,base:b.quaternion.clone(),fin:b.quaternion.clone()}));
    g.userData.post=()=>{
      for(let k=0;k<2;k++){
        const {b,base,fin}=anteriores[k];
        if(b.quaternion.equals(fin))b.quaternion.copy(base);
        base.copy(b.quaternion);
        b.rotateX(r.patada*(k?.38:-.88));fin.copy(b.quaternion);
      }
    };
  }
  return r;
}
// Sello de viento. El giro se carga a ras del césped. Dos pinceladas en
// perspectiva se abren con el pie y el cono recorre la curva real del balón.
function trazo(sc,C,T,r,pj,mural){
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
    window.localStorage?.kFzRemate==='0')return null;
  const agua=['kappa','ryu','hakuryu','kodama'].includes(pj);
  const flor=['geisha','grulla','kitsune','komaun'].includes(pj);
  const tinta=agua?'#007dd8':flor?'#cc226a':mural?'#c52e1d':'#ec4311';
  const luz=agua?'#64fff8':flor?'#ffafe9':'#ffcc37';
  const panel=(map,an,al,orden)=>{
    const o=new T.Mesh(new T.PlaneGeometry(an,al),new T.MeshBasicMaterial({
      map,transparent:true,side:T.DoubleSide,depthWrite:false
    }));
    o.renderOrder=orden;o.visible=false;sc.add(o);return o;
  };
  const espiral=C.canvasTex(256,256,c=>{
    c.translate(128,128);
    for(let i=0;i<3;i++){
      c.rotate(2*Math.PI/3);
      for(let j=0;j<3;j++){
        c.fillStyle=[tinta,luz,'#fffde7'][j];c.beginPath();
        c.moveTo(-111,30);c.bezierCurveTo(-74,-108,63,-127,96,-48+j*5);
        c.bezierCurveTo(63,-78-j*6,-55,-77,-111,30);c.fill();
      }
      c.fillStyle='#fff7bd';c.beginPath();c.moveTo(-18,-115);c.lineTo(18,-107);
      c.lineTo(-9,-103);c.lineTo(-34,-107);c.fill();
    }
  });
  const destello=C.canvasTex(256,256,c=>{
    const g=c.createRadialGradient(128,128,3,128,128,106);
    for(const [t,color] of [[0,'#fffde9'],[.28,luz+'c4'],[.65,tinta+'60'],[1,tinta+'00']])g.addColorStop(t,color);
    c.fillStyle=g;c.fillRect(0,0,256,256);c.translate(128,128);
    for(let i=0;i<14;i++){
      c.rotate(Math.PI/7);const largo=125-(i*41)%69;
      for(let k=0;k<3;k++){
        const w=(3-k)*(i%2===0?4:2);
        c.fillStyle=[tinta,luz,'#fffde8'][k];c.beginPath();
        c.moveTo(9,0);c.lineTo(42,-w);c.lineTo(largo-3*k,-5);c.lineTo(34,w);c.fill();
      }
    }
    c.fillStyle='#fffbe9';c.beginPath();c.arc(0,0,27,0,Math.PI*2);c.fill();
  });
  const piso=panel(espiral,3,3,2),giro=panel(espiral,2.55,1.68,4),chispa=panel(destello,2.5,2.2,5);
  piso.rotation.x=-Math.PI/2;giro.rotation.x=-.69;chispa.rotation.x=-.38;
  // Dos tubos cónicos alrededor de una espina curva. El centro claro queda
  // dentro de la corona en todos los ángulos. El hilo de la corona da una
  // vuelta, con la misma costura a ambos lados del mapa UV.
  const n=13,lados=12;
  function llama(centro){
    const mapa=C.canvasTex(256,128,c=>{
      const g=c.createLinearGradient(0,0,256,0);
      g.addColorStop(0,tinta+'00');g.addColorStop(.22,centro?luz+'cc':tinta+'4d');
      g.addColorStop(.67,centro?'#fffbdc':luz+'62');g.addColorStop(.94,centro?'#fffef0':tinta+'80');
      g.addColorStop(1,centro?luz+'cf':tinta+'00');c.fillStyle=g;c.fillRect(0,0,256,128);
      if(centro)return;
      for(let k=0;k<4;k++){
        c.save();c.translate(0,16+32*k);
        for(let j=0;j<3;j++){
          c.fillStyle=[tinta+'99',luz+'ef','#fffdda'][j];
          const w=[13,8,3][j],inicio=10+(k*37)%74+j*19;
          c.beginPath();c.moveTo(inicio,3);c.quadraticCurveTo(178,2-w,250,-w*.64);
          c.lineTo(239,w);c.quadraticCurveTo(175,w,inicio,3);c.fill();
        }
        c.restore();
      }
    });
    const geo=new T.PlaneGeometry(1,1,n,lados),obj=new T.Mesh(geo,
      new T.MeshBasicMaterial({map:mapa,transparent:true,side:T.DoubleSide,depthWrite:false}));
    obj.frustumCulled=false;obj.visible=false;obj.renderOrder=centro?2:3;
    sc.add(obj);return obj;
  }
  const nucleo=llama(true),corona=llama(false);
  const eje=new T.Vector3(),tangente=new T.Vector3(),normal=new T.Vector3();
  const frente=new T.Vector3(0,1,0);
  return (fase,t,v,x,altura,profundidad,fondo)=>{
    const carga=fase==='carrera'?suave((t-.20)/.55):0;
    const vuela=fase==='vuelo',llega=fase==='parada',sale=vuela?suave(t/.32):1;
    const energia=vuela?1-sale:carga;
    piso.visible=giro.visible=energia>0;
    if(piso.visible){
      piso.position.set(0,.03,2);piso.rotation.z=r.lado*(carga*2.1+(vuela?2.1+sale:0));
      piso.scale.setScalar(.95+.29*Math.sin(carga*Math.PI)+.38*(vuela?sale:0));
      piso.material.opacity=energia*.87;
      giro.position.set(-r.lado*.1,.49,2.15);
      giro.rotation.z=r.lado*(vuela?2.72+sale*1.73:2.72*carga);
      giro.scale.setScalar(.61+.45*(vuela?1+sale:carga));giro.material.opacity=energia;
    }
    const impacto=llega?t-(fondo?.19:0):vuela?t:1;
    chispa.visible=impacto>=0&&impacto<.28;
    if(chispa.visible){
      const u=impacto/.28;
      chispa.position.set(llega?x:0,llega?altura:.5,llega?(fondo?-2.27-profundidad+.42:-1.83):2.26);
      chispa.rotation.z=r.lado*u*.48;chispa.scale.setScalar(.58+suave(u)*.75);
      chispa.material.opacity=1-suave(u);
    }
    nucleo.visible=corona.visible=vuela&&v>.04;
    if(!nucleo.visible)return;
    const cola=Math.max(0,v-.58),punta=v-.038;
    const a=nucleo.geometry.attributes.position,b=corona.geometry.attributes.position;
    const pulso=suave((v-.04)/.12)*(1-suave((v-.86)/.14));
    for(let i=0;i<=n;i++){
      const f=i/n,u=cola+(punta-cola)*f,s=Math.sin(u*Math.PI),c=Math.PI*Math.cos(u*Math.PI);
      const px=x*u+r.efecto*s,py=.36+(altura-.36)*u+s*(mural?.9:.66),pz=1.84-4.11*u;
      // z nunca se anula, ni siquiera en el tiro central. La base local
      // se mantiene ortogonal y no se invierte en la cima del vuelo.
      eje.set(x+r.efecto*c,altura-.36+c*(mural?.9:.66),-4.11).normalize();
      tangente.crossVectors(eje,frente).normalize();normal.crossVectors(eje,tangente);
      const giro=r.lado*(4.8*f-9*v),radio=.394*Math.pow(f,.82)*(.62+.38*pulso);
      const r1=radio*.57,r2=radio*(1+.11*Math.sin(8*f-15*v));
      for(let k=0;k<=lados;k++){
        const t=giro+k*2*Math.PI/lados,h=Math.cos(t),l=Math.sin(t),j=k*(n+1)+i;
        const dx=tangente.x*h+normal.x*l,dy=tangente.y*h+normal.y*l,dz=tangente.z*h+normal.z*l;
        a.setXYZ(j,px+r1*dx,py+r1*dy,pz+r1*dz);
        b.setXYZ(j,px+r2*dx,py+r2*dy,pz+r2*dz);
      }
    }
    a.needsUpdate=b.needsUpdate=true;
    nucleo.material.opacity=pulso;corona.material.opacity=.87*pulso;
  };
}
async function partido(S,M,mural){
  const T=THREE,C=G.FZK,st=S.st,pl=S.pl,j=iniciar(S.teams,i=>G.FZ_CPU(pl[i]),Math.random,mural);
  const sc=st.newScene('#485fab','#ffd091','#fff6ea');st.setScene(sc);
  const red=campo(sc,C,T,mural),pelota=balon(sc,C,T);
  const aro=new T.Mesh(new T.RingGeometry(.81,1,40),new T.MeshBasicMaterial({color:0xffec91,transparent:true,side:T.DoubleSide,depthWrite:false}));
  const cola=new T.Mesh(new T.ConeGeometry(.29,1,12,1,true),new T.MeshBasicMaterial({color:0xffc34f,transparent:true,opacity:.57,depthWrite:false}));
  cola.geometry.rotateX(Math.PI/2);sc.add(aro,cola);
  const sombra=C.canvasTex(96,96,c=>{
    const g=c.createRadialGradient(48,48,4,48,48,48);
    g.addColorStop(0,'#071c3abd');g.addColorStop(1,'#071c3a00');c.fillStyle=g;c.fillRect(0,0,96,96);
  });
  function apoyo(w){
    const o=new T.Mesh(new T.PlaneGeometry(w,w*.72),new T.MeshBasicMaterial({map:sombra,transparent:true,depthWrite:false}));
    o.rotation.x=-Math.PI/2;o.renderOrder=2;sc.add(o);return o;
  }
  const pie=apoyo(1.12),P=[];
  let ui;
  M.delantero=j.uno;
  try{
    for(const i of j.orden){
      const pj=pl[i].c.pj,h=i===j.uno?1.55:1.84;
      const g=await C.makeMon(pl[i].c,h);sc.add(g);g.userData.noFace=true;
      const insignia=G.FZ_EQ_INSIGNIA?.(g,i,C.COLS[i],h+.38);
      if(insignia)insignia.scale.multiplyScalar(.82);
      P[i]={g,sombra:apoyo(1.85),pj,insignia,accion:'',origen:3.5*(j.tres.indexOf(i)-1)};
    }
    const ficha=P[j.uno],r=remate(ficha.g,ficha.pj);
    const luz=trazo(sc,C,T,r,ficha.pj,mural);
    const estrellas=luz&&mural?aturdido(sc,C,T):null;
    function poner(i,x,y,z,dir,accion){
      const p=P[i],o=p.g;
      if(accion!==p.accion){o.userData.act?.(accion,1);p.accion=accion}
      o.position.set(x,y,z);o.rotation.y=dir;
      p.sombra.position.set(x,.017,z);p.sombra.scale.setScalar(1-y*.25);
    }
    const dest=new T.Vector3(),centro=k=>(k-(j.zonas-1)/2)*(mural?3.5:2.625);
    // Agrupar a quienes coinciden sin que crucen al carril vecino.
    function blanco(i){
      const k=j.eleccion[i];
      if(k==null||j.fuera.has(i)&&!j.tocados.includes(i))return P[i].origen;
      let antes=0,n=0;
      for(const t of j.tres)if(j.eleccion[t]===k){
        if(t===i)antes=n;
        n++;
      }
      return centro(k)+(antes-(n-1)/2)*1.17;
    }
    const objetivo=()=>{
      if(j.eleccion[j.uno]==null)return 0;
      const i=j.tres.find(i=>j.eleccion[i]===j.eleccion[j.uno]);
      return i==null?centro(j.eleccion[j.uno]):blanco(i);
    };
    function dibujar(){
      const t=j.t,f=j.fase,corre=f==='carrera',vuela=f==='vuelo',gol=f==='parada',fin=f==='fin';
      const v=vuela?clamp(t/.54):gol||fin||f==='volver'?1:0;
      const a=corre?suave(t/.8):f==='volver'?1-suave(t/.65):f==='elegir'?0:1;
      const x=f==='elegir'?0:objetivo(),b=vuela?1:gol?1-suave(t/.9):0;
      const fondo=!j.tocados.length,altura=.84;
      // Llegada al plano de defensa. La parada vuelve al campo, el gol entra en la red.
      const rebote=gol?clamp(t-(fondo?.22:0)):0;
      const hunde=red?red(x,gol&&fondo?t-.2:0):0;
      const profundidad=mural?2.1:2.69+hunde*.91;
      const y=.36+(altura-.36)*v+Math.sin(v*Math.PI)*(mural?.9:.66);
      const z=1.84-4.11*v-(gol&&fondo?profundidad*suave(t/.22):0);
      pelota.position.set(x*v+r.efecto*Math.sin(v*Math.PI),
        y-(altura-.36)*suave(rebote/.55)+.6*Math.abs(Math.sin(rebote*6.8))*clamp(1-rebote),
        z+(fondo?.84:2.23)*suave(rebote));
      pelota.visible=f!=='volver'&&!fin;
      pelota.rotation.x=-v*12-t*(gol?3:0);pelota.rotation.z=v*8*r.efecto;
      pie.position.set(pelota.position.x,.02,pelota.position.z);pie.visible=pelota.visible;
      luz?.(f,t,v,x,altura,profundidad,fondo);
      cola.visible=vuela&&!luz;aro.visible=(gol&&t<.45)||(vuela&&t<.28);
      if(cola.visible){
        dest.set(x+Math.PI*r.efecto*Math.cos(Math.PI*v),.46+2.92*Math.cos(Math.PI*v),-4.51).normalize();
        const largo=1.9*Math.sin(v*Math.PI);
        cola.position.copy(pelota.position).addScaledVector(dest,-largo*.5);
        cola.scale.z=largo;cola.lookAt(pelota.position);
      }
      if(aro.visible){
        const p=gol?t/.45:t/.28;
        aro.position.set(gol?x:0,gol?altura:.44,gol?-1.93:1.84);
        aro.scale.setScalar(.35+p*(gol?1.35:.67));aro.material.opacity=(1-p)**2;
      }
      const pat=corre?-.55*Math.sin(Math.PI*a)+suave((t-.62)/.18):vuela?1-suave(t/.38):0;
      r.patada=pat;
      poner(j.uno,-r.lado*(.8-.43*a),r.alto*Math.max(0,pat),2.44-.36*a,Math.PI-r.lado*.29*(1-a)-a*x*.14,
        fin?(j.win?'cheer':'hurt'):corre&&t<.58?'run':'idle');
      for(const i of j.tres){
        const p=P[i],muerto=j.fuera.has(i),nuevo=gol&&j.tocados.includes(i);
        let w=0;
        if(muerto&&!nuevo)w=1;else if(muerto&&nuevo)w=suave((t-.6)/.65);
        const u=p.origen/3.5,meta=blanco(i);
        const lado=p.origen*(1-a)+meta*a,remueve=muerto&&w===1;
        const salto=corre?.1*Math.sin(Math.PI*a):nuevo?(mural?.49:.18)*Math.sin(Math.PI*clamp(t/.54)):0;
        const z=-2.64+1.14*Math.sin(Math.PI*a)*u-(nuevo?(mural?.65:.18)*Math.sin(Math.PI*clamp(t/.72)):0);
        poner(i,lado*(1-w)+u*2*w,salto-w*2.9,z,Math.sin(Math.PI*a)*(meta-p.origen)*.15,
          muerto?'dizzy':fin?(j.win?'hurt':'cheer'):(corre||f==='volver')&&meta!==p.origen?'run':gol?(!mural&&fondo?'hurt':'cheer'):'idle');
        p.g.rotation.z=nuevo?.21*Math.sin(14*t)*Math.exp(-2*t):0;
        p.g.rotation.x=nuevo&&!mural?-.26*Math.sin(t*15)*Math.exp(-4*t):0;
        estrellas?.(j.tres.indexOf(i),p.g,nuevo?t:-1);
        p.g.visible=!remueve;p.sombra.visible=!remueve;if(p.insignia)p.insignia.visible=w===0;
      }
      const carga=luz?(corre?suave(t/.72):vuela?1-suave(t/.49):0):0;
      st.camAt.set(x*b*.12,1.10-.18*carga,-.24-b*.42+.66*carga);
      st.camT.set(r.lado*1.65*carga,4.92-.54*carga,9.74-b*.46-.92*carga);
    }
    dibujar();st.camP.copy(st.camT);st._la?.copy(st.camAt);
    await C.countdown();st._fzGo=true;ui=controles(S,j);
    await G.FZM.runLoop(st,(_,dt)=>{
      const antes=j.fase,fin=j.tick(dt);
      if(antes!==j.fase){
        if(j.fase==='carrera'&&(mural?j.tiro===4||j.fuera.size===2:j.goles===2||j.paradas===3))
          st.toma?.preparar(1710);
        if(j.fase==='carrera')C.sfx.whoosh();
        if(j.fase==='vuelo')C.sfx.hit();
        if(j.fase==='parada'){
          if(mural?j.fuera.size===3||j.tiro===4:j.goles===3||j.paradas===4)st.toma?.cerrar(290);
          if(j.tocados.length)C.sfx.bump();else C.sfx.land();
          if(mural||j.tocados.length)st.burst(new T.Vector3(objetivo(),.84,j.tocados.length?-2.27:-4.25),['#ffba41','#fffbd0','#ff6938'],15,{spd:2.6,size:.28});
          for(const i of j.orden)if(!j.fuera.has(i)||j.tocados.includes(i))
            st.grada?.dar(i,(mural?(i===j.uno?j.tocados.length:!j.fuera.has(i)):(i===j.uno)===!j.tocados.length)?'alegria':'pena');
        }
        if(j.fase==='fin')C.sfx.fan();
      }
      if(!mural&&j.fase==='parada'&&!j.tocados.length&&j.t>=.2&&j.t-dt<.2){
        st.burst(new T.Vector3(objetivo(),.84,-4.9),['#ffba41','#fffbd0','#ff6938'],15,{spd:2.6,size:.28});
      }
      dibujar();ui.pintar();return fin;
    });
    return {win:j.win,sc:mural?[3-j.fuera.size,j.fuera.size]:[j.paradas,j.goles]};
  }finally{
    ui?.quitar();st._fzGo=false;delete M.delantero;
    if(P[j.uno])delete P[j.uno].g.userData.post;
  }
}
const comun={e:'蹴',sz:['3v1'],noFace:true,noFit:true,noDress:true,ownEnd:true};
const futbol=G.FZ_TEAM.cometaGol={...comun,n:L('Fútbol del Cometa','Comet Kick'),
  d:L('Tres goles en seis tiros.','Three goals in six shots.'),
  how:()=>L('Elige una de cuatro zonas. Sin mirar otros mandos ni dar pistas.','Pick one of four zones. No peeking or giving hints.'),
  run:S=>partido(S,futbol,false)};
const pared=G.FZ_TEAM.muroFuji={...comun,n:L('El muro del Fuji','Mount Fuji Wall'),
  d:L('Cuatro tiros. Elige una de tres zonas en secreto.','Four shots. Choose one of three zones in secret.'),
  how:()=>L('Elige en secreto. Sin mirar otros mandos ni dar pistas.','Choose in secret. No peeking or giving hints.'),
  run:S=>partido(S,pared,true)};
const reglas=[
  L('Saca a los tres en cuatro tiros.','Knock all three out in four kicks.'),
  L('Basta con que uno esquive los cuatro tiros.','One survivor wins it for the trio.')];
const penales=[
  L('Marca tres goles en seis tiros. Evita a los defensas.','Score three goals in six shots. Avoid the defenders.'),
  L('Si uno toca el balón, lo para. Ganen con cuatro paradas.','Any touch saves the ball. Make four saves to win.')];
const {FZ_COMO_BANDOS:bandos,FZ_CLIP:clip,FZ_PREVIA:previa,FZ_PISTA:pista}=G;
const propio=m=>m===futbol||m===pared;
G.FZ_COMO_BANDOS=(m,tp)=>!propio(m)?bandos?.(m,tp):(m===futbol?penales:reglas).map((s,k)=>({side:1-k,
  role:k?(m===futbol?L('Defiende','Defend'):L('Esquiva','Dodge')):L('Remata','Shoot'),html:'<strong>'+s+'</strong><div>'+m.how()+'</div>'}));
G.FZ_CLIP=m=>propio(m)?'':clip?.(m);
G.FZ_PISTA=m=>propio(m)?{nivel:1,habilidad:L('Intuición','Intuition'),consejo:m.d}:pista?.(m);
if(G.FZ_GPMAP){
  G.FZ_GPMAP['e:cometaGol']={b:cuatro,p:['L','D','U','R']};
  G.FZ_GPMAP['e:muroFuji']={b:lados,p:['L','D','R']};
}
if(previa)G.FZ_PREVIA=Object.assign(function(m,...args){
  const o=previa(m,...args);
  if(propio(m)){
    const z=o.querySelector('.fz-mp-clip'),id=m===pared?'muroFuji':'cometaGol';
    if(z){z.classList.remove('wait');z.innerHTML='<img style="width:100%;height:100%;object-fit:cover" src="img/fiesta/fotos/e-'+id+'.jpg" alt="">'}
  }
  return o;
},previa);
})();
