// Fiesta Japón para Apple TV. Cuatro remates, sin turnos de información privada.
(()=>{
'use strict';
const G=K.games,ingles=!!window.KFJ?.en,L=(es,en)=>ingles?en:es;
const clamp=x=>Math.min(1,Math.max(0,x)),suave=x=>clamp(x)**2*(3-2*clamp(x));
function iniciar(equipos,cpu,rng=Math.random){
  const tres=equipos[0],uno=equipos[1][0],orden=[uno,...tres],fuera=new Set();
  const j={tres,uno,orden,fuera,tiro:0,win:null};
  function abrir(){
    j.tiro++;j.t=0;j.fase='elegir';j.tocados=[];j.eleccion=[];
    // La compu decide antes de que los mandos puedan intervenir.
    for(const i of orden)if(!fuera.has(i)&&cpu(i))j.eleccion[i]=Math.floor(rng()*3);
  }
  j.elegir=(i,k)=>{
    if(j.fase!=='elegir'||!orden.includes(i)||fuera.has(i)||j.eleccion[i]!=null||![0,1,2].includes(k))return false;
    j.eleccion[i]=k;return true;
  };
  j.tick=dt=>{
    j.t+=dt;
    if(j.fase==='elegir'){
      if(j.t>=5)for(const i of orden)if(!fuera.has(i)&&j.eleccion[i]==null)j.elegir(i,Math.floor(rng()*3));
      if(j.t>=.85&&orden.every(i=>fuera.has(i)||j.eleccion[i]!=null)){j.t=0;j.fase='carrera'}
    }else if(j.fase==='carrera'&&j.t>=.8){j.t=0;j.fase='vuelo'}
    else if(j.fase==='vuelo'&&j.t>=.54){
      j.t=0;j.fase='parada';
      for(const i of tres)if(!fuera.has(i)&&j.eleccion[i]===j.eleccion[uno]){
        fuera.add(i);j.tocados.push(i);
      }
    }else if(j.fase==='parada'&&j.t>=1.25){
      if(fuera.size===3||j.tiro===4){j.win=fuera.size===3?1:0;j.fase='fin';j.t=0}
      else{j.fase='volver';j.t=0}
    }else if(j.fase==='volver'&&j.t>=.65)abrir();
    return j.fase==='fin'&&j.t>1.45;
  };
  abrir();return j;
}
G.FZ_COMETA={iniciar};
const lados=[L('Izquierda','Left'),L('Centro','Middle'),L('Derecha','Right')];
function controles(S,j){
  const doc=document,ov=doc.getElementById('fzov'),C=G.FZK;
  const barra=doc.createElement('div'),pads=doc.createElement('div');
  barra.className='fc-marca';barra.innerHTML='<b></b><strong></strong><em></em>';
  const [tiro,frase,reloj]=barra.children;
  pads.className='fz-pads fc-pads';pads.dataset.edges='1';
  const filas=[],avisos=[],teclas=[];
  for(const i of j.orden){
    const p=S.pl[i],fila=filas[i]=doc.createElement('div');
    fila.className='fc-fila';fila.style.setProperty('--c',C.COLS[i]);
    fila.innerHTML='<img><div><b></b><span></span></div><section></section>';
    const foto=fila.firstElementChild;foto.src=C.pjCut(p.c.pj);foto.alt='';S.st.grada?.colocar(i,null,foto);
    fila.querySelector('b').textContent=p.name;
    avisos[i]=fila.querySelector('span');
    teclas[i]=lados.map((lado,k)=>{
      const b=doc.createElement('button');b.dataset.notacto='1';b.setAttribute('aria-label',lado);
      b.innerHTML='<i></i><small>'+(k+1)+'</small>';
      b.addEventListener('pointerdown',e=>{e.preventDefault();if(!G.FZ_CPU(p))j.elegir(i,k)});
      fila.lastElementChild.appendChild(b);return b.firstElementChild;
    });
    pads.appendChild(fila);
  }
  ov.append(barra,pads);
  function mandos(){
    const mapa=[];
    Array.from(navigator.getGamepads?.()||[]).filter(Boolean).forEach((gp,k)=>{
      const i=G.GP?.playerOf(k);if(i!=null)mapa[i]=gp;
    });
    for(const i of j.orden)teclas[i].forEach((e,k)=>{
      const svg=G.FZ_TEAM.mikoshi?.teclaDe(mapa[i],'LDR'[k]);
      e.style.backgroundImage=svg?'url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)+'")':'none';
      e.textContent=svg?'':['‹','●','›'][k];
    });
  }
  const eventos=['gamepadconnected','gamepaddisconnected','kotodama-pad'];
  mandos();for(const e of eventos)window.addEventListener(e,mandos);
  function quitar(){
    barra.remove();pads.remove();for(const e of eventos)window.removeEventListener(e,mandos);
    S.st.cierresMini?.delete(quitar);
  }
  S.st.cierresMini?.add(quitar);
  let previo,fase;
  function pintar(){
    const elige=j.fase==='elegir',seg=Math.max(0,Math.ceil(5-j.t));
    const clave=(j.tiro*16+j.orden.reduce((m,i)=>j.eleccion[i]!=null?m|1<<i:m,0))*8+(elige?seg:0);
    if(previo===clave&&fase===j.fase)return;
    fase=j.fase;

    previo=clave;
    tiro.textContent=L('TIRO ','SHOT ')+j.tiro+' / 4';
    frase.textContent=elige?L('Elige en secreto','Choose in secret'):j.fase==='fin'?
      (j.win?L('¡Pleno!','Clean sweep!'):L('¡A salvo!','Safe!')):
      j.fase==='parada'?(j.tocados.length?L('¡Impacto!','Hit!'):L('¡Esquiva!','Dodge!')):
      j.fase==='volver'?L('Prepárate','Get ready'):L('¡Remate!','Kick!');
    reloj.textContent=elige?seg+' s':(3-j.fuera.size)+' / 3';
    for(const i of j.orden){
      const out=j.fuera.has(i),listo=j.eleccion[i]!=null;
      filas[i].classList.toggle('fuera',out);
      avisos[i].textContent=out?L('Fuera','Out'):elige&&listo?L('Listo','Ready'):i===j.uno?L('Remata','Shoot'):L('Esquiva','Dodge');
      // Nunca resaltar qué botón se eligió antes de desvelar la jugada.
      filas[i].classList.toggle('listo',elige&&listo&&!out);
    }
  }
  pintar();return {pintar,quitar};
}
// Un tapiz pintado para todo el estadio, sin una malla por espectador o brizna.
function campo(sc,C,T){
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
  plano(33,11,estadio,0,5.32,-6);
  const campo=C.canvasTex(1536,1024,c=>{
    c.fillStyle='#137360';c.fillRect(0,0,1536,1024);
    for(let i=0;i<18;i++){
      c.fillStyle=i%2?'#178369':'#21916b';c.fillRect(0,i*57,1536,57);
    }
    c.strokeStyle='#fffbd8';c.lineWidth=4;c.strokeRect(198,149,1140,788);
    c.beginPath();c.arc(768,740,145,0,7);c.stroke();
    for(let k=0;k<3;k++){
      const x=768+(k-1)*336;
      c.fillStyle=['#23cfd5aa','#eebb45aa','#ec799faa'][k];
      c.fillRect(x-163,162,326,375);c.strokeRect(x-163,162,326,375);
      c.fillStyle='#123947';c.beginPath();c.arc(x,472,55,0,7);c.fill();
      c.font='bold 91px sans-serif';c.textAlign='center';c.fillStyle='#fff9e2';c.fillText(k+1,x,505);
    }
  });
  plano(16,12,campo,0,0,0,true);
  const red=C.canvasTex(1024,256,c=>{
    c.strokeStyle='#ffebc36c';c.lineWidth=2;
    for(let x=-256;x<1281;x+=52)for(const d of [-1,1]){
      c.beginPath();c.moveTo(x,0);c.lineTo(x+d*256,256);c.stroke();
    }
    c.lineWidth=12;c.strokeStyle='#fff8d8';c.strokeRect(6,6,1012,260);
  });
  return plano(11.9,3,red,0,1.5,-4.26);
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
async function partido(S){
  const T=THREE,C=G.FZK,st=S.st,pl=S.pl,j=iniciar(S.teams,i=>G.FZ_CPU(pl[i]));
  const sc=st.newScene('#485fab','#ffd091','#fff6ea');st.setScene(sc);
  const red=campo(sc,C,T),pelota=balon(sc,C,T);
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
    function poner(i,x,y,z,dir,accion){
      const p=P[i],o=p.g;
      if(accion!==p.accion){o.userData.act?.(accion,1);p.accion=accion}
      o.position.set(x,y,z);o.rotation.y=dir;
      p.sombra.position.set(x,.017,z);p.sombra.scale.setScalar(1-y*.25);
    }
    const dest=new T.Vector3();
    function dibujar(){
      const t=j.t,f=j.fase,corre=f==='carrera',vuela=f==='vuelo',gol=f==='parada',fin=f==='fin';
      const v=vuela?clamp(t/.54):gol||fin||f==='volver'?1:0;
      const a=corre?suave(t/.8):f==='volver'?1-suave(t/.65):f==='elegir'?0:1;
      const x=((j.eleccion[j.uno]??1)-1)*3.5,b=vuela?1:gol?1-suave(t/.9):0;
      const altura=gol?.88*Math.abs(Math.sin(t*6.8))*clamp(1-t):0;
      pelota.position.set(x*v+r.efecto*Math.sin(v*Math.PI),.36+.46*v+Math.sin(v*Math.PI)*.93+altura,
        1.84-4.51*v+(gol?1.3*suave(t):0));
      pelota.visible=f!=='volver'&&!fin;
      pelota.rotation.x=-v*12-t*(gol?3:0);pelota.rotation.z=v*8*r.efecto;
      pie.position.set(pelota.position.x,.02,pelota.position.z);pie.visible=pelota.visible;
      cola.visible=vuela;aro.visible=(gol&&t<.45)||(vuela&&t<.28);
      if(vuela){
        dest.set(x+Math.PI*r.efecto*Math.cos(Math.PI*v),.46+2.92*Math.cos(Math.PI*v),-4.51).normalize();
        const largo=1.9*Math.sin(v*Math.PI);
        cola.position.copy(pelota.position).addScaledVector(dest,-largo*.5);
        cola.scale.z=largo;cola.lookAt(pelota.position);
      }
      if(aro.visible){
        const p=gol?t/.45:t/.28;
        aro.position.set(gol?x:0,gol?.85:.44,gol?-1.93:1.84);
        aro.scale.setScalar(.35+p*(gol?1.35:.67));aro.material.opacity=(1-p)**2;
      }
      red.position.z=-4.26-(gol&&!j.tocados.length?.25*Math.sin(t*20)*Math.exp(-t*5):0);
      const pat=corre?-.55*Math.sin(Math.PI*a)+suave((t-.62)/.18):vuela?1-suave(t/.38):0;
      r.patada=pat;
      poner(j.uno,-r.lado*(.8-.43*a),r.alto*Math.max(0,pat),2.44-.36*a,Math.PI-r.lado*.29*(1-a)-a*x*.14,
        fin?(j.win?'cheer':'hurt'):corre&&t<.58?'run':'idle');
      for(const i of j.tres){
        const p=P[i],muerto=j.fuera.has(i),nuevo=gol&&j.tocados.includes(i);
        let w=0;
        if(muerto&&!nuevo)w=1;else if(nuevo)w=suave((t-.6)/.65);
        const u=p.origen/3.5,objetivo=((j.eleccion[i]??1)-1)*3.5;
        const lado=p.origen*(1-a)+(objetivo+u*1.21)*a;
        const remueve=muerto&&w===1;
        const salto=corre?.1*Math.sin(Math.PI*a):nuevo?.49*Math.sin(Math.PI*clamp(t/.54)):0;
        const z=-2.64+1.14*Math.sin(Math.PI*a)*u-(nuevo?.65*suave(t/.37):0);
        poner(i,lado*(1-w)+u*2*w,salto-w*2.9,z,Math.sin(Math.PI*a)*(objetivo-p.origen)*.15,
          muerto?'dizzy':fin?'cheer':(corre||f==='volver')&&objetivo!==p.origen?'run':gol?'cheer':'idle');
        p.g.rotation.z=nuevo?.21*Math.sin(14*t)*Math.exp(-2*t):0;
        p.g.visible=!remueve;p.sombra.visible=!remueve;if(p.insignia)p.insignia.visible=w===0;
      }
      st.camAt.set(x*b*.14,.84,-.24-b*.45);st.camT.set(0,5.02,9.42-b*.42);
    }
    dibujar();st.camP.copy(st.camT);st._la?.copy(st.camAt);
    await C.countdown();st._fzGo=true;ui=controles(S,j);
    await G.FZM.runLoop(st,(_,dt)=>{
      const antes=j.fase,fin=j.tick(dt);
      if(antes!==j.fase){
        if(j.fase==='carrera')C.sfx.whoosh();
        if(j.fase==='vuelo')C.sfx.hit();
        if(j.fase==='parada'){
          if(j.tocados.length)C.sfx.bump();else C.sfx.land();
          st.burst(pelota.position.clone(),['#ffba41','#fffbd0','#ff6938'],15,{spd:2.6,size:.28});
          for(const i of j.orden)if(!j.fuera.has(i)||j.tocados.includes(i))
            st.grada?.dar(i,(i===j.uno?j.tocados.length:!j.fuera.has(i))?'alegria':'pena');
        }
        if(j.fase==='fin')C.sfx.fan();
      }
      dibujar();ui.pintar();return fin;
    });
    return {win:j.win,sc:[3-j.fuera.size,j.fuera.size]};
  }finally{
    ui?.quitar();st._fzGo=false;delete M.delantero;
    if(P[j.uno])delete P[j.uno].g.userData.post;
  }
}
const M=G.FZ_TEAM.cometaGol={n:L('Fútbol del Cometa','Comet Kick'),e:'蹴',sz:['3v1'],noFace:true,noFit:true,noDress:true,ownEnd:true,
  d:L('Cuatro tiros. Elige una de tres zonas en secreto.','Four shots. Choose one of three zones in secret.'),
  how:()=>L('Pulsa el botón de tu zona. Sin pulsar, se sortea.','Press the button for your zone. Wait for a random pick.'),run:partido};
const reglas=[
  L('Remata a una zona. Saca a los tres en cuatro tiros.','Pick your shot. Knock all three out in four kicks.'),
  L('Elijan zonas distintas. Basta con que uno esquive los cuatro tiros.','Spread out. One survivor wins it for the trio.')];
const {FZ_COMO_BANDOS:bandos,FZ_CLIP:clip,FZ_PREVIA:previa,FZ_PISTA:pista}=G;
G.FZ_COMO_BANDOS=(m,tp)=>m!==M?bandos?.(m,tp):reglas.map((s,k)=>({side:1-k,
  role:k?L('Esquiva','Dodge'):L('Remata','Shoot'),html:'<strong>'+s+'</strong><div>'+M.how()+'</div>'}));
G.FZ_CLIP=m=>m===M?'':clip?.(m);
G.FZ_PISTA=m=>m===M?{nivel:1,habilidad:L('Intuición','Intuition'),consejo:M.d}:pista?.(m);
if(G.FZ_GPMAP)G.FZ_GPMAP['e:cometaGol']={b:lados,p:['L','D','R']};
if(previa)G.FZ_PREVIA=Object.assign(function(m,...args){
  const o=previa(m,...args);
  if(m===M){
    const z=o.querySelector('.fz-mp-clip');
    if(z){z.classList.remove('wait');z.innerHTML='<img style="width:100%;height:100%;object-fit:cover" src="img/fiesta/fotos/e-cometaGol.jpg" alt="">'}
  }
  return o;
},previa);
})();
