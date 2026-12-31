// El otro andén de Shibuya. La cámara recorre una ciudad dibujada a mano
// sobre el grafo del tablero. El fondo se pinta una vez, no en cada cuadro.
(() => {
'use strict';
const G=K.games,F=G.FZ_PIXEL ||= {};
const W=1520,H=1040,ex=16,ez=12;
const suelo=v=>[Math.round(W/2+ex*v.x),Math.round(H/2+ez*v.z)];
const dorado='#ffcb57',limon='#fff8a1',blanco='#fff7ed',azul='#75bfff',aqua='#51fbd6',
  coral='#ff567b',rosa='#ff8fd1',noche='#110e31',uva='#2a255d',turquesa='#109aac',piel='#ffc580';
const colores=['#ff5266','#5cafff','#ffcb49','#55e79a'];
const redondear=Math.round,entre=(x,a,b)=>Math.min(b,Math.max(a,x));
function tabla(g){
  const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(redondear(x),redondear(y),w,h);};
  const l=(x,y,a,b,c,k=1)=>{
    const n=Math.ceil(Math.max(Math.abs(x-a),Math.abs(y-b),1));
    for(let j=0;j<=n;j++)r(x+(a-x)*j/n,y+(b-y)*j/n,k,k,c);
  };
  const o=(x,y,w,h,c)=>{
    for(let i=-h;i<=h;i++){
      const a=redondear(w*Math.sqrt(1-i*i/(h+.23)**2));
      r(x-a,y+i,2*a+1,1,c);
    }
  };
  const halo=(x,y,k,c)=>{
    const grad=g.createRadialGradient(x,y,1,x,y,k);
    grad.addColorStop(0,c+'9e');grad.addColorStop(1,c+'00');r(x-k,y-k,2*k,2*k,grad);
  };
  function letra(x,y,s,size,c,col=noche){
    g.font='900 '+size+'px system-ui,sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=Math.max(2,size*.23);
    g.strokeStyle=col;g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y);
  }
  return {r,l,o,halo,letra};
}
function ciudad(){
  const base=document.createElement('canvas');base.width=W;base.height=H;
  const g=base.getContext('2d',{alpha:false}),{r,l,o,halo,letra}=tabla(g);
  let seed=703,azar=n=>(seed=Math.imul(seed,1664525)+1013904223>>>0)%n;
  const luces=[aqua,coral,azul,dorado,rosa],azules=['#231d4b','#242252','#22204b','#2a2253'];
  function asfalto(){
    r(0,0,W,H,noche);
    for(let y=0;y<H;y+=8)for(let x=(y%16?-9:0);x<W;x+=18)r(x,y,17,7,azules[azar(4)]);
    for(let k=0;k<2;k++){
      const w=900-10*k,h=534-10*k,col=k?'#252452':'#7572a4';
      r((W-w)/2,(H-h)/2,w,h,col);r(370+5*k,290+5*k,780-10*k,460-10*k,noche);
    }
    for(const x of [336,760,1184]){
      r(x-22,279,44,482,'#454377');r(x-20,276,40,487,'#191b42');
      for(let j=0;j<29;j++)r(x-1,285+16*j,2,8,azul);
    }
    for(const y of [274,520,766]){
      r(342,y-20,836,40,'#4a4379');r(342,y-18,836,36,'#1b1c43');
      for(let j=0;j<48;j++)r(378+j*16,y-1,8,2,limon);
    }
    // Las cuatro cebras de Scramble y los reflejos de los anuncios.
    for(const d of [-1,1]){
      for(let j=0;j<11;j++){
        r(731+6*j,520+32*d-8,3,17,'#b5a9ce');r(760+40*d-10,490+6*j,20,3,'#b5a9ce');
      }
      for(let j=0;j<34;j++){
        r(760+d*(42+j*11),497,7,1,rosa);r(760+d*(42+j*11),543,7,1,aqua);
      }
    }
    for(let j=0;j<2200;j++){
      const x=229+azar(1070),y=262+azar(559);
      r(x,y,2+azar(7),1,'#aa8ded20');
    }
  }
  function torre(x,y,w,h,k){
    const c=luces[k%5],pared=['#382654','#212455','#50326e','#334477'][k%4];
    r(x-2,y-h-2,w+4,h+3,noche);r(x,y-h,w,h,pared);r(x+w-7,y-h,7,h,'#141337');
    r(x+4,y-h-7,w-16,6,noche);r(x+8,y-h-10,w-20,3,pared);
    r(x+5,y-h-18,1,13,azul);r(x+4,y-h-19,3,2,coral);
    r(x,y-h,w,2,c);r(x,y-h+1,2,h,c);
    for(let j=6;j<h-4;j+=8)for(let i=5;i<w-10;i+=7){
      const v=azar(9);r(x+i,y-h+j,5,5,v<5?noche:v<7?'#6c64b9':v===7?c:piel);
      r(x+i,y-h+j+3,5,1,pared);
    }
    if(w>38)for(let j=8;j<h-10;j+=29)r(x+w-5,y-h+j,2,13,c);
  }
  function farol(x,y,c=coral){
    halo(x,y,15,c);r(x-3,y-8,7,16,noche);o(x,y,5,6,c);
    r(x-2,y-5,2,10,limon);r(x-4,y,9,1,'#ffaf8e');r(x,y+7,1,5,dorado);
  }
  function torii(x,y){
    const h=62;
    for(const d of [-1,1]){
      const a=x+d*23;
      r(a-5,y-h,11,h,noche);r(a-4,y-h,8,h-7,'#b52350');r(a-4,y-h,4,h-8,coral);
      r(a-5,y-11,11,3,dorado);farol(x+d*33,y-34);
    }
    for(let j=-44;j<=44;j++){
      const z=y-h-Math.floor((Math.abs(j)/15)**2);
      r(x+j,z,1,7,noche);r(x+j,z+1,1,1,aqua);r(x+j,z+6,1,4,coral);r(x+j,z+9,1,1,limon);
    }
    r(x-31,y-47,63,5,'#b52350');r(x-31,y-46,63,2,coral);r(x-8,y-58,17,19,dorado);r(x-7,y-57,15,17,uva);
    letra(x,y-49,'S',11,limon);
  }
  function sakura(x,y,m=1){
    r(x-2,y-31,5,32,noche);r(x-1,y-31,1,32,'#b37696');
    for(let k=0;k<8;k++){
      const u=x+azar(32)-16,z=y-17-azar(26);
      l(x,y-6,u,z,noche,2);
      for(let j=0;j<6;j++){
        const a=u+azar(14)-7,b=z+azar(14)-7;
        o(a,b,7,6,'#321c54');o(a,b-1,6,5,m?'#a8386b':'#136682');o(a-1,b-3,5,3,m?'#ff668e':'#32b6ad');
        r(a-2,b-5,3,2,m?'#ffbbba':aqua);
      }
    }
  }
  // Fachadas de dos plantas. El rótulo, el toldo, la cortina de entrada y
  // las lámparas forman siluetas distintas en cada una de las calles.
  function tienda(x,y,w,n,k){
    const c=luces[k%5],h=78+azar(25);
    r(x-2,y-h-2,w+4,h+6,noche);r(x,y-h,w,h,'#4a2861');r(x+4,y-h+4,w-8,h-7,noche);
    for(let i=8;i<w-10;i+=9){
      r(x+i,y-h+6,7,h-58,'#67335c');r(x+i,y-h+6,6,h-62,piel);r(x+i,y-h+6,1,h-62,limon);
      r(x+i,y-28,7,24,'#bf4960');r(x+i,y-24,5,13,dorado);r(x+i,y-22,5,4,limon);
    }
    r(x-1,y-h+19,w+2,2,noche);
    r(x-4,y-h-5,w+8,6,'#191937');r(x-5,y-h-5,w+10,1,aqua);
    for(let j=0;j<w;j+=7)r(x+j,y-h-6,3,6,'#475292');
    r(x+1,y-51,w-2,21,noche);r(x+3,y-49,w-6,17,c);r(x+5,y-47,w-10,13,'#2a1346');
    letra(x+w/2,y-40,n,Math.min(11,Math.floor((w-12)/(n.length*.72))),blanco);
    for(let j=0;j<w-2;j+=10){
      const z=(j/10)%2?c:crema;
      r(x+j,y-30,10,6,z);r(x+j+1,y-24,8,2,z);
    }
    const u=x+Math.floor(w/2);
    r(u-10,y-24,20,25,noche);r(u-9,y-22,8,12,'#b62452');r(u,y-22,9,11,'#e64d6b');
    r(u-7,y-18,4,3,limon);r(u+3,y-18,4,3,limon);
    farol(x+4,y-16);farol(x+w-5,y-16);
    r(x-2,y,w+4,2,'#935490');r(x,y+2,w,2,'#4c3462');
    halo(x+w/2,y+1,w/2,c);
    for(let j=0;j<35;j++)r(x+azar(w),y+4+azar(16),1+azar(7),1,c+'66');
  }
  const crema='#ffe7b2';
  asfalto();
  // Fondo de Tokyo al otro lado de las vías. Dos capas de siluetas y luna
  // creciente quedan visibles cuando la cámara se acerca al templo.
  const sky=g.createLinearGradient(0,0,0,255);
  sky.addColorStop(0,'#0e1037');sky.addColorStop(.63,'#533d92');sky.addColorStop(1,coral);r(0,0,W,245,sky);
  for(let k=0;k<180;k++)r(azar(W),azar(170),2,1,rosa);
  halo(819,81,96,coral);o(819,81,36,36,limon);o(803,70,25,26,'#4a367f');
  for(let k=0;k<46;k++)torre(35*k-10,198,38,28+azar(91),k);
  for(let k=0;k<22;k++)torre(72*k-15,230,71,45+azar(84),k);
  for(const x of [350,711,1150])torii(x,245);
  for(let i=0;i<2;i++){
    const x=361+i*425;
    for(const z of [489,737]){
      r(x,z-182,370,207,'#25224a');
      for(let j=0;j<8;j++)torre(x+j*45+4,z-52,42,53+azar(68),j+2*i);
    }
  }
  // Las azoteas de los cines llevan al barrio de los gatos.
  const zonas=[[375,480,'RAMEN','NOODLE','BOTICA'],[803,480,'ARCADE','SUSHI','NIGHT'],[384,716,'METRO','TOKIO','MOCHI']];
  zonas.forEach(([x,y,...n],i)=>{
    n.forEach((s,j)=>tienda(x+109*j,y,98,s,j+2*i));
    for(const a of [x+1,x+101,x+315])sakura(a,y+2,i!==2);
  });
  tienda(824,653,96,'NEKO',3);torii(864,732);sakura(808,690);sakura(914,712,0);
  for(const x of [94,1230])for(let j=0;j<5;j++){
    tienda(x,315+121*j,173,['KOI','HACHI','KOTO','YORU','SUMO'][j],j);sakura(x+159,319+121*j,j%2);
  }
  for(let k=0;k<13;k++){
    tienda(190+k*94,908,84,['HOTEL','CAFE','MISO','TAKO'][k%4],k);
    sakura(190+k*94,916,1);
  }
  for(let j=0;j<3;j++)r(0,162+j*8,W,1,'#101128');
  for(let j=0;j<91;j++)r(17*j,172,3,23,noche);
  for(let j=0;j<2;j++){
    const x=675+163*j,y=328;
    r(x-4,y-21,9,72,noche);r(x-3,y-19,7,72,'#7563a3');l(x-18,y,x+18,y,'#6e5b95',4);
    r(x-18,y-13,35,11,noche);r(x-16,y-11,31,7,aqua);r(x-14,y-10,26,4,noche);
  }
  for(let j=0;j<9;j++)farol(668+j*23,362+Math.round(8*Math.sin(Math.PI*j/8)),j%2?dorado:coral);
  // Cartel de la sala de juegos. El gato tiene orejas, bigotes y un mando.
  const x=911,y=358;
  r(x-97,y-45,195,94,noche);r(x-94,y-42,189,88,aqua);r(x-92,y-40,185,84,'#4b215b');
  for(let i=-39;i<42;i+=3)r(x-90,y+i,181,1,'#321a52');
  r(x-84,y-32,76,13,coral);letra(x-46,y-25,'SHIBUYA',11,blanco);
  letra(x-32,y+1,'ARCADE',21,limon);letra(x-42,y+25,'KOTODAMA',10,aqua);
  F.pintar(g,'neko',x+55,y+32,65,'ganar',.8,-1);
  return base;
}
const signos={blue:'+',red:'−',evt:'?',vs:'VS',prz:'P',item:'!',shop:'¥',fox:'Z',rev:'↶',bev:'★',start:'S',shrine:'門',jct:'+',flip:'↺'};
const tonos={blue:'#3374ca',red:'#de365d',evt:'#29976e',vs:'#be347d',prz:'#fa8729',item:'#7146e6',shop:'#c36225',fox:'#964dbb',rev:'#9049be',bev:'#e89723',start:'#18837d',shrine:'#b83551',jct:'#328ca1'};
// El circuito sigue las casillas vivas, incluidos los desvíos y los
// semáforos. Al abrir el mapa usamos la misma proyección que el trazado SVG.
function capa(s){
  const {st}=s,base=ciudad(),cv=document.createElement('canvas');
  const g=cv.getContext('2d',{alpha:false}),{r,l,o,halo,letra}=tabla(g);
  const posiciones=s.nodes.map(suelo),centro=s.nodes.findIndex(q=>q.hub);
  cv.className='fp-neon';cv.setAttribute('aria-hidden','true');
  st.host.appendChild(cv);
  const quieto=st.rescate||st.ahorro||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const reparto=F.luz3?.abrir(s.pl);
  const datos=s.pl.map(p=>({x:p.obj.position.x,z:p.obj.position.z,d:1,corre:0,f:p.f}));
  let X,Y,zona=0,ultimo=0,t=0,anterior,meta,objetivo=1;
  function sueloVivo([x,y],z){
    const fase=G.FZ_SEMAFORO?.fase(s);
    if(!fase)return;
    for(const j of [fase.verde,fase.rojo]){
      const [a,b]=z[j],u=x+(a-x)*.53,v=y+(b-y)*.53,ok=j===fase.verde;
      const c=ok?aqua:coral;
      if(cv.width>220)halo(u,v,16,c);
      r(u-8,v-6,17,13,noche);r(u-7,v-5,15,11,c);
      if(ok)flecha(u,v,Math.sign(a-x),Math.sign(b-y),noche,3);
      else{l(u-3,v-3,u+3,v+3,noche,2);l(u+3,v-3,u-3,v+3,noche,2);}
    }
  }
  function flecha(x,y,dx,dy,c,k){
    for(let i=0;i<k*2;i++){
      const a=Math.abs(k-i);
      r(x+Math.round((k/2-a)*dx+(i-k)*dy),y+Math.round((k/2-a)*dy-(i-k)*dx),2,2,c);
    }
  }
  function calles(z,mapa,paso){
    const vivo=G.FZ_SEMAFORO?.fase(s),ancho=mapa?3:9;
    const centroActual=s.pl[s.cur??0]?.pos;
    const paga=j=>s.nodes[j].cost&&!s.rev&&s.marks?.[j]?.i!==(s.cur??0);
    for(let j=0;j<s.nodes.length;j++){
      const [x,y]=z[j],n=s.nodes[j];
      const salidas=s.rev?s.prv[j]:n.nx;
      for(const fin of salidas){
        const [a,b]=z[fin],len=Math.hypot(a-x,b-y);
        if(!len||!visible(x,y,len+18))continue;
        const dx=(a-x)/len,dy=(b-y)/len;
        const cerrado=n.hub&&vivo?.rojo===fin;
        const color=cerrado?'#904570':paga(fin)?dorado:j===centroActual?aqua:'#779de5';
        if(mapa){
          g.lineWidth=3;g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke();
          continue;
        }
        for(const [k,c] of [[ancho+3,noche],[ancho,color],[ancho-3,'#252854']]){
          const off=k>>1;
          l(x-off,y-off,a-off,b-off,c,k);
        }
        if(!n.hub){
          const v=.5+(j===centroActual?.058*Math.sin(6*t):0);
          flecha(x+dx*len*v,y+dy*len*v,dx,dy,j===centroActual?limon:blanco,4);
        }
      }
    }
    for(let j=0;j<s.nodes.length;j++){
      const [x,y]=z[j],n=s.nodes[j];
      if(!visible(x,y,40))continue;
      const oro=s.mec?.gold?.includes(j),color=oro?dorado:(tonos[n.k]||'#7449cc');
      const k=mapa?entre(Math.round(paso/3.5),3,9):13;
      const aro=j===centroActual?limon:n.k==='bev'?dorado:n.hub?aqua:'#d6e3ff';
      o(x,y+2,k,k-1,noche);o(x,y,k,k-1,noche);o(x,y,k-1,k-2,aro);
      if(k>3)o(x,y,k-2,k-3,color);else o(x,y,2,1,color);
      if(k>8){
        o(x,y-2,k-4,k-6,color);
        letra(x,y,s.marks?.[j]&&n.k==='fox'?'S':signos[n.k]||'?',n.k==='vs'?9:13,oro?noche:blanco,oro?limon:noche);
        r(x-6,y-8,5,1,blanco);r(x+5,y+6,3,1,aro);
      }
      if(G.FZ_SENDAS_SECRETAS?.pixel(s,j)){
        const a=x-k-2,b=y-k+(quieto?0:Math.round(1.6*Math.sin(2*t+j)));
        if(mapa){r(a,b,6,4,noche);r(a+1,b+1,4,2,limon);}
        else{
          // Billete de último tren con perforaciones y banda iluminada.
          r(a-8,b-6,17,12,noche);r(a-7,b-5,15,10,limon);r(a-6,b-4,13,8,coral);
          r(a-5,b-3,10,2,blanco);r(a-5,b+1,6,2,uva);
          for(let h=-4;h<=4;h+=2)r(a+3,b+h,1,1,noche);
          r(a-7,b-1,2,2,noche);r(a+6,b-1,2,2,noche);
          r(a+8,b-6,5,1,aqua);r(a+10,b-8,1,5,blanco);
        }
      }
      if(paga(j)&&!mapa){
        o(x+11,y-11,7,7,noche);o(x+11,y-11,6,6,dorado);letra(x+11,y-11,n.cost,8,noche,limon);
      }
      if(s.marks?.[j])r(x-11,y-9,6,6,colores[s.marks[j].i]);
    }
    if(!mapa&&centro>=0&&visible(...z[centro],100))sueloVivo(z[centro],z);
  }
  function amigo(x,y,n,t){
    const z=y+Math.round(Math.sin(3*t)*2),c=[coral,aqua,dorado][n.tipo]||crema;
    if(n.fase!==2){
      o(x,z,6,8,noche);o(x,z,5,7,crema);o(x,z,3,2,c);
      return;
    }
    for(const d of [-1,1]){
      if(n.tipo===0)l(x,z-4,x+4*d,z-11,coral,3);
      if(n.tipo===1)o(x+5*d,z-5,3,3,aqua);
      if(n.tipo===2)o(x+3*d,z-7,4,2,'#57c076');
    }
    o(x,z,8,7,noche);o(x,z,7,6,c);o(x,z+1,6,4,crema);
    for(const d of [-1,1]){r(x+3*d,z,1,2,noche);r(x+3*d,z+5,2,2,fruta);}
    r(x-1,z+2,3,1,noche);
  }
  function visible(x,y,k){return x>=-k&&x<=cv.width+k&&y>=-k&&y<=cv.height+k;}
  // Un desfile de zorros de neón rompe la ciudad en bandas por las que
  // asoma la misma calle en 8 bits. Se conserva el último fotograma 3D.
  function invasion(u,w,h){
    if(u>=1){cv.style.clipPath='';return;}
    const filas=24,k=Math.max(1,Math.floor(Math.min(w,h)/192));
    const avance=(u*u*(3-2*u)*1.36-.18)*w;
    let recorte='polygon(0 0,';
    for(let j=0;j<filas;j++){
      const y=Math.round(j*h/filas),b=Math.round((j+1)*h/filas);
      const x=4*Math.floor((avance+w*(.055*Math.sin(2.9*j)+.066*Math.sin(j*.57+4*u)))/4);
      const v=entre(x,0,w);
      recorte+=(100*v/w)+'% '+(100*y/h)+'%,'+(100*v/w)+'% '+(100*b/h)+'%,';
      if(x<1||x>w+84)continue;
      const c=j%6<3?aqua:rosa;
      r(x-7,y,7,b-y,turquesa);r(x-4,y,4,b-y,c);r(x-2,y,2,b-y,blanco);
      for(let m=0;m<4;m++){
        const largo=1+(m+j)%4,dx=12+(j*71+m*23+Math.floor(65*u))%54;
        r(x-dx,y+(m*7+j)%(b-y),largo*2,largo,m?c:limon);
      }
      if(j%6===3){
        const a=x-19*k,d=y-6*k+Math.round(Math.sin(16*u+j)*3),paso=(j+Math.floor(11*u))%2;
        const piel=[coral,dorado,rosa,aqua][(j-3)/6];
        const paleta=[null,noche,piel,blanco,limon];
        ['..1......1..','..11....11..','..12111121..','..13222231..','..12244221..',
        '11221222121.','12121333131.','12213311331.','.122133331..','..1221111...',
        paso?'...13..13...':'..131...131.'].forEach((fila,i)=>{
          for(let t=0;t<fila.length;t++)if(fila[t]!=='.')r(a+k*t,d+k*i,k,k,paleta[fila[t]]);
        });
      }
    }
    cv.style.clipPath=recorte+'0 100%)';
  }
  function dibujar(now){
    const ov=st.host.parentElement;
    if(st.s!==s.board||st.render2||G.FZ_CURM||st.panelPodio||!F.activo(s)||
       ov.classList.contains('cine')||ov.classList.contains('fze-on')||ov.querySelector('.fzd-ov')||
       (st.orbOn===false&&!st.free&&!G._fzShot&&!st.neo.vista&&!st.neo.dado)){
      cv.hidden=true;return false;
    }
    const {host}=st,wi=host.clientWidth,he=host.clientHeight;
    if(!wi||!he)return false;
    const ruta=host.parentElement.classList.contains('fz-routing');
    const plano=!!(ruta||st.free);
    if(!cv.hidden&&!plano&&now-ultimo<(quieto?30:15)&&wi===anterior&&he===meta)return true;
    const dt=entre((now-ultimo)/1000,0,.06);t+=dt;ultimo=now;cv.hidden=false;
    anterior=wi;meta=he;
    const escala=plano?1:entre(Math.min(wi,he)/264,1.55,3.1);
    const w=redondear(wi/escala),h=redondear(he/escala);
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;g.imageSmoothingEnabled=false;}
    const pix=st.neo,turno=s.who??s.cur??0,actual=s.pl[turno],v=actual?.obj.position;
    if(!v)return false;
    const [xx,zz]=suelo(v);
    const dado=!plano&&pix.dado,cam=quieto||X==null||Math.abs(xx-X)+Math.abs(zz-Y)>210?1:1-Math.exp(-11*dt);
    X=(X??xx)+(xx-X||0)*cam;Y=(Y??zz)+(zz-Y||0)*cam;
    const todos=(pix.vista||s.who==null&&!pix.festejo)&&!plano;
    const zoom=dado?1:entre(st.orb?.zoom||1,.72,1.35);
    objetivo=todos?Math.min(w/970,h/780):1/zoom;
    zona=zona?zona+(objetivo-zona)*(quieto?1:1-Math.exp(-8*dt)):objetivo;
    const k=plano?Math.min(w/1060,h/800):zona;
    let ox=redondear(w*.5-(todos||plano?W/2:X)*k);
    let oy=redondear(h*(todos?.54:plano?.5:dado?.648:.586)-(todos||plano?H/2:Y)*k);
    r(0,0,w,h,noche);g.drawImage(base,ox,oy,Math.round(W*k),Math.round(H*k));
    if(plano){r(0,0,w,h,'#0d0835c9');st.cam.updateMatrixWorld();}
    if(!plano&&!quieto&&k>.32){
      // Ventanas de un tren en altura, charcos y pétalos de neón.
      const tren=ox+(1350-(t*105)%1420)*k;
      for(let j=0;j<4;j++){
        const a=tren+87*j,z=oy+141*k;
        r(a,z,84,27,noche);r(a+1,z+2,82,22,blanco);r(a+1,z+17,82,4,aqua);
        for(let q=0;q<6;q++)r(a+4+13*q,z+5,9,9,uva);
      }
      for(let j=0;j<39;j++){
        const x=((j*89+4*t+Math.sin(t+j)*9)%w),y=(j*113+14*t)%h;
        r(x,y,1+j%3,1,j%3?'#ffd4efae':aqua);
      }
    }
    const punto=(v,i)=>{
      const p=v.clone();p.y=(s.tiles?.[i]?.g.position.y??0)+(ruta?.48:.3);p.project(st.cam);
      return [redondear((p.x+1)*w/2),redondear((1-p.y)*h/2)];
    };
    const z=plano?s.pts.map(punto):posiciones.map(([x,y])=>[redondear(ox+x*k),redondear(oy+y*k)]);
    calles(z,plano||k<.7,plano?Math.hypot(z[1][0]-z[0][0],z[1][1]-z[0][1]):40*k);
    const orden=s.pl.map((p,i)=>i).sort((i,j)=>i===turno?1:j===turno?-1:0);
    for(const i of orden){
      const p=s.pl[i],q=p.obj.position,d=datos[i],u=p.obj.userData;
      const dx=q.x-d.x,dz=q.z-d.z;
      if(Math.abs(dx)>.02)d.d=Math.sign(dx);
      d.corre=Math.hypot(dx,dz)>.022?t+.11:d.corre;d.x=q.x;d.z=q.z;
      if(d.f!==p.f){d.cambio=p.f-d.f;d.hasta=t+1.48;d.f=p.f;}
      const companeros=orden.filter(j=>s.pl[j].pos===p.pos);
      const sep=(companeros.indexOf(i)-(companeros.length-1)/2)*(plano?17:18);
      const quieta=d.corre<t,anclada=quieta&&(companeros.length>1||p.out);
      const x=plano||anclada?z[p.pos][0]+sep:ox+(W/2+ex*q.x)*k;
      const y=plano||anclada?z[p.pos][1]:oy+(H/2+ez*q.z)*k;
      const alto=plano?(ruta?22:31):Math.round((i===turno?46:38)*k),rr=redondear;
      if(!visible(x,y,alto*2)||dado&&i!==turno||!plano&&!p.obj.visible)continue;
      const activo=i===turno,ganador=pix.festejo?.includes(i),vuela=Math.max(0,q.y-.4);
      const pose=ganador?'ganar':vuela>.8?'saltar':!quieta?'correr':d.hasta>t?(d.cambio>0?'ganar':'perder'):'idle';
      const pies=rr(y+3-(plano?0:vuela*11*k));
      o(x,y+3,rr(alto*.35),rr(alto*.09),noche);o(x,y+2,rr(alto*.32),rr(alto*.08),colores[i]);
      // El rumbo sale del desplazamiento en el mapa, nunca del movimiento de la cámara.
      const actor=p.c?.pj;
      if(!reparto||!F.luz3.ciudad(g,actor,x,pies,alto,pose,t+.48*i,d,ex*dx,ez*dz))
        F.pintar(g,actor,x,pies,alto,pose,t+.48*i,d.d);
      if(plano)continue;
      const top=pies-alto;
      if(activo&&!dado&&!todos){
        const c=s.mec.cuentos;
        if(c?.nido){
          const n=[c.nido,...c.otros||[]].find(n=>n.i===i&&!n.solo);
          if(n)amigo(x-d.d*26,pies-8,n,t);
        }
        const n=pix.pasos?.n;
        if(n){
          o(x,top-8,10,10,noche);o(x,top-8,9,9,colores[i]);letra(x,top-8,n,12,blanco);
        }else{
          const yy=top-7+(quieto?0:rr(Math.sin(t*5)*1.8));
          for(let j=0;j<8;j++)r(x-7+j,yy+j,15-j*2,1,j===0||j>6?noche:j<3?blanco:dorado);
        }
      }
      if(d.hasta>t&&!dado)letra(x+19,top-12-rr(5*(t-d.hasta)),(d.cambio>0?'+':'')+d.cambio,13,d.cambio>0?limon:fruta);
    }
    if(dado){
      const a=dado(),y=Math.max(he<475?53:69,Math.round(h*.648-72*k));
      a.forEach((n,j)=>{
        const x=Math.round(w/2+(j-(a.length-1)/2)*38);
        halo(x,y,28,coral);r(x-17,y-17,34,36,noche);r(x-15,y-15,30,32,coral);r(x-13,y-13,26,25,crema);
        letra(x,y,n,21,limon);
      });
    }
    if(pix.invasion!=null)invasion(pix.invasion,w,h);
    return true;
  }
  return {cv,dibujar,soltar(){
    reparto?.soltar();cv.remove();base.width=cv.width=0;F.limpiar();
  }};
}
const fruta='#ff929e',crema='#fff3cf';
F.capa=capa;
})();
