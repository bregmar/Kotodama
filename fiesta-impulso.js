// Koinobori, las carpas de tela que flotan en las fiestas de mayo.
// Todos recorren las mismas colinas y manejan el peso con un solo botón.
(() => {
'use strict';
const G=K.games, largo=180, meta=largo*11, limite=34, paso=1/90;
const tau=2*Math.PI, acotar=(v,a,b)=>Math.max(a,Math.min(v,b));
const colores=['#ff506b','#369aff','#ffca36','#18d59d'];
const acentos=['#a41b47','#324298','#bf5421','#067a76'];
const violeta='#27183e',crema='#fffbdf',oro='#ffdb65';
const suelo=x=>.5-.5*Math.cos(tau*x/largo);
const fraccion=x=>x/largo%1;
const guiar=p=>p.aire>0?'Vuela':p.carga>.18&&fraccion(p.x)>=.42&&fraccion(p.x)<=.75?'Suelta':
  fraccion(p.x)<.47?'Mantén':'Espera';
function pista(pl,semilla=173){
  return {t:0,primero:0,pl:pl.map((q,i)=>({
    i,nombre:q.name,cpu:G.FZ_CPU?.(q)??(q.kind==='cpu'?1+acotar(q.lvl??1,0,2):0),
    x:0,v:54,aire:0,vuelo:0,boton:false,carga:0,racha:0,mejor:0,fin:0,
    nota:'',aviso:0,brillo:0,inicio:0,salida:0,cerro:-1,
    semilla:(semilla+Math.imul(i+1,15853))>>>0
  }))};
}
function piloto(p){
  const n=Math.floor(p.x/largo);
  if(p.cerro!==n){
    p.cerro=n;
    const azar=()=>((p.semilla=(Math.imul(p.semilla,1664525)+1013904223)>>>0)/4294967296);
    const k=p.cpu-1;
    p.inicio=[.37,.24,.105][k]*azar();
    p.salida=.565+[.72,.46,.25][k]*(azar()-.5);
  }
  const u=fraccion(p.x);
  return !p.aire&&u>=p.inicio&&u<p.salida;
}
function avanzar(s,botones,sonar=()=>{}){
  s.t+=paso;
  for(const p of s.pl){
    p.aviso=Math.max(0,p.aviso-paso);p.brillo=Math.max(0,p.brillo-paso);
    if(p.fin)continue;
    const u=fraccion(p.x),pulsa=p.cpu?piloto(p):!!botones[p.i];
    const baja=u<.5;
    if(!p.aire&&pulsa&&baja)p.carga=Math.min(1,p.carga+paso);
    if(!p.aire&&p.boton&&!pulsa){
      const impulso=p.carga>=.18&&u>=.42&&u<=.75;
      if(impulso){
        const justo=u>=.51&&u<=.66;
        p.racha=justo?Math.min(5,p.racha+1):0;
        p.mejor=Math.max(p.mejor,p.racha);
        p.nota=justo?'¡Viento! ×'+p.racha:'¡Salto!';
        p.v=Math.min(justo?126:102,p.v+(justo?23+4*p.racha:11));
        p.vuelo=p.aire=Math.min(1.18,(1.08-u)*largo/p.v);
        p.origen=suelo(p.x);
        p.brillo=.74;p.aviso=.82;sonar(p,'salto');
      }else if(p.carga>.15){p.nota=u<.42?'Un poco más':'Antes';p.aviso=.62;p.racha=0;}
      p.carga=0;
    }
    p.boton=pulsa;
    if(p.aire){
      p.aire=Math.max(0,p.aire-paso);
      p.v=Math.max(62,p.v-7*paso);
    }else{
      // Peso a favor de la gravedad en la bajada. En la subida se frena
      // pero la carpa nunca se atasca aunque un niño mantenga el botón.
      const a=baja?(pulsa?29:5):pulsa?-44:-13;
      p.v=acotar(p.v+(a-(p.v-61)*.55)*paso,52,108);
    }
    const anterior=p.x;
    p.x+=p.v*paso;
    if(fraccion(p.x)<u){p.carga=0;if(!p.aire)p.racha=0;}
    if(p.x>=meta){
      p.fin=s.t-(p.x-meta)/p.v;p.x=meta;
      if(!s.primero)s.primero=p.fin;
      sonar(p,'meta');
    }
  }
  return s.pl.every(p=>p.fin)||s.t>=limite||(s.primero&&s.t>=s.primero+4);
}
function resultado(s){
  // Distancia al sonar la campana y, para quien ya cruzó, tiempo al centésimo.
  const puntos=s.pl.map(p=>p.fin?meta+1+Math.round((limite-p.fin)*100):Math.min(meta-1,Math.floor(p.x)));
  const orden=s.pl.map((_,i)=>i).sort((i,j)=>puntos[j]-puntos[i]);
  orden.sc=orden.map(i=>puntos[i]);
  orden.marcas=orden.map(i=>s.pl[i].fin?s.pl[i].fin.toFixed(2).replace('.',',')+' s':puntos[i]+' m');
  return orden;
}
function pincel(g){
  const oval=(x,y,a,b,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,tau);g.fill();};
  const forma=(c,...pts)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill();};
  const raya=(c,n,...pts)=>{g.strokeStyle=c;g.lineWidth=n;g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.stroke();};
  const texto=(t,x,y,k,c=crema,alinear='center',ancho=420)=>{
    g.font='900 '+k+'px "Baloo 2", system-ui,sans-serif';g.textAlign=alinear;g.textBaseline='middle';
    g.lineJoin='round';g.lineWidth=k*.17;g.strokeStyle=violeta;g.strokeText(t,x,y,ancho);
    g.fillStyle=c;g.fillText(t,x,y,ancho);
  };
  const caja=(x,y,w,h,r,c)=>{
    g.fillStyle=c;g.beginPath();
    g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);
    g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.fill();
  };
  return {oval,forma,raya,texto,caja};
}
// Una estampa de amanecer compartida por las cuatro vistas.
function paisaje(){
  const c=document.createElement('canvas');c.width=1600;c.height=384;
  const g=c.getContext('2d'),{oval,forma,raya,caja}=pincel(g);
  g.scale(2,2);
  const luz=g.createLinearGradient(0,0,0,170);
  luz.addColorStop(0,'#554eab');luz.addColorStop(.34,'#fa8891');luz.addColorStop(.64,'#ffd886');luz.addColorStop(1,'#93ced8');
  g.fillStyle=luz;g.fillRect(0,0,800,192);
  for(let i=0;i<52;i++)oval((i*87)%800,3+(i*19)%38,.65,.63,'#fffacd');
  for(const r of [44,37,30])oval(510,62,r,r,r===30?'#fff5b9':'#ffe47d44');
  for(let i=0;i<18;i++){
    const x=i*257%800,y=35+i*17%72;
    oval(x,y,37,3,'#ffccbcae');oval(x-12,y-3,21,5,'#ffccd1bb');oval(x+7,y-4,14,7,'#ffbeb1');
    raya('#ffe2a4',1,x-42,y+1,x+53,y+1);
  }
  forma('#795591',90,146,224,104,286,77,342,31,372,31,417,69,491,113,600,145);
  forma('#443e87',354,34,373,31,423,76,498,116,579,144,437,122,380,83);
  forma('#d47792',209,114,277,88,349,35,313,79,301,78,263,106);
  forma('#fff1db',281,82,338,32,348,28,360,31,373,30,426,77,394,62,400,77,365,52,357,76,349,58,318,79,330,59);
  forma('#dfa4be',359,31,372,31,420,73,380,54,388,67,367,47,355,67);
  for(let i=0;i<34;i++){
    const x=i*31-56,y=107+14*Math.cos(i*.63);
    oval(x,y+44,74,43,'#77578e');oval(x,y+57,97,37,'#514378');
  }
  for(const x of [159,649]){
    g.save();g.translate(x,135);g.scale(.72,.72);
    raya('#452956',3,0,-105,0,1);oval(0,-96,4,3,oro);
    for(let j=0;j<4;j++){
      const y=-68+j*19,r=24+j*6;
      caja(-r*.68,y,r*1.36,20,1,'#942947');
      for(let k=0;k<5;k++)caja(-r*.55+k*r*.25,y+4,3,12,1,'#ffcb80');
      forma('#35254e',-r-6,y-4,-r*.4,y-7,0,y-13,r*.4,y-7,r+6,y-4,r,y+3,-r,y+3);
      raya('#ffd479',2,-r-5,y-4,-r,y-1,r,y-1,r+5,y-4);
    }
    g.restore();
  }
  for(let i=0;i<67;i++){
    const x=i*13,y=106+24*Math.cos(i*.47);
    raya('#373562',5,x,y+13,x,169);
    for(let j=0;j<4;j++)oval(x+7*Math.cos(j*4+i),y+8*j,15,10,j===0?'#f9b499':j===1?'#ee7b8b':'#a04c76');
  }
  return c;
}
function koinobori(g,p,t,quieto,zoom){
  const {forma,oval,raya}=pincel(g),a=colores[p.i],b=acentos[p.i];
  const u=fraccion(p.x),v=p.aire?Math.sin(Math.PI*(1-p.aire/p.vuelo)):0;
  const giro=quieto?0:p.aire?-.29*Math.cos(Math.PI*(1-p.aire/p.vuelo)):.48*Math.sin(tau*u);
  const ond=quieto?0:Math.sin(11*t+p.i);
  g.save();g.rotate(giro);g.scale(zoom,zoom);
  if(p.brillo>0)for(let j=0;j<10;j++){
    const x=-20-((t*192+11*j)%85);
    raya(j%2?oro:crema,1.8,x,Math.cos(j*13)*12,x-9,Math.cos(j*13)*12+ond*2);
  }
  for(const d of [-1,1]){
    forma(violeta,-15,0,-39,ond*5+18*d,-34,ond*5,-14,0);
    forma(a,-15,0,-36,ond*5+15*d,-32,ond*5,-14,0);
    forma(violeta,-8,0,-19,d*(18+10*v),9,d*8);
    forma(oro,-5,0,-16,d*(15+9*v),6,d*8);
  }
  oval(-1,0,25,15,violeta);oval(-1,0,23,13,a);
  for(let j=0;j<3;j++)for(let k=-1;k<=1;k++){
    oval(-15+j*6,k*6,4,3.5,b);oval(-17+j*6,k*6,4,3.5,k?crema:a);
  }
  oval(4,0,3,12,oro);oval(8,0,4,12,a);
  oval(11,-3,8,8,crema);oval(12,-3,5.7,5.7,violeta);oval(14,-5,2,2,'white');
  oval(10,7,3.4,1.5,crema);oval(22,0,3.2,8.5,violeta);oval(22,0,1.5,6.8,oro);
  g.restore();
}
function pistaVisual(g,s,p,fondo,ancho,alto,calma,demo){
  const {oval,forma,raya,texto,caja}=pincel(g),a=colores[p.i];
  const escala=Math.min(alto/192,ancho/305),w=ancho/escala,h=alto/escala;
  const x=Math.min(w*.4,205),origen=x-p.x;
  g.save();g.beginPath();g.rect(0,0,ancho,alto);g.clip();g.scale(escala,escala);
  const anch=Math.max(w,800),delta=calma?0:Math.sin(p.x*.0017)*.36;
  g.drawImage(fondo,(w-anch)*(.49+delta),0,anch,h);
  const base=h-78;
  if(!calma)for(let j=0;j<10;j++){
    const xx=(j*71-s.t*17+w*10)%w;
    oval(xx,(j*23+s.t*14)%h,3,1.8,'#ffddd5',j+s.t);
  }
  const piso=v=>base+48*suelo(v);
  for(let k=0;k<2;k++){
    g.beginPath();g.moveTo(-2,h+3);
    for(let j=-2;j<w+6;j+=4)g.lineTo(j,piso(j-origen)+k*12);
    g.lineTo(w+6,h+3);g.fillStyle=k?'#236052':'#80bf56';g.fill();
  }
  for(let j=Math.floor(-origen/12)*12;j<w-origen+15;j+=12){
    const y=piso(j),z=j+origen;
    const tono=Math.sin(j*.94)>.24?'#48934e':'#67a645';
    forma(tono,z-5,y+9,z-2,y+18,z+1,y+12,z+8,y+14,z+14,y+25,z-6,y+16);
    if(j%48===0){
      raya('#5f803a',2,z,y-2,z,y-9);
      for(let q=0;q<5;q++)oval(z+3*Math.sin(q*1.26),y-9+3*Math.cos(q*1.26),2.5,2.5,'#ffe6b4');
      oval(z,y-9,2.4,2.4,'#ff9359');
    }
  }
  // Leemos las mismas ventanas de la simulación al pintar la cinta.
  for(let j=Math.floor(-origen/largo)*largo;j<=w-origen+largo;j+=largo){
    if(j<0)continue;
    const z=j+origen;
    if(j===meta){
      for(const d of [-1,1]){raya(violeta,7,z+17*d,base+5,z+17*d,base-66);raya('#ed433d',4,z+17*d,base+3,z+17*d,base-66);}
      raya(violeta,10,z-30,base-65,z+30,base-65);raya('#fc613f',6,z-29,base-64,z+29,base-64);
      texto('META',z,base-53,14,crema);continue;
    }
    if(j>meta)continue;
    for(const [ini,fin,c] of [[0,.42,'#46fbe2'],[.42,.75,'#ffc441'],[.51,.66,crema]]){
      g.beginPath();for(let k=0;k<=16;k++){
        const v=(ini+(fin-ini)*k/16)*largo;
        g.lineTo(z+v,piso(v)+3);
      }
      g.lineWidth=8;g.strokeStyle=violeta;g.stroke();g.lineWidth=5;g.strokeStyle=c;g.stroke();
    }
    for(let k=0;k<3;k++){
      const u=.54+k*.047,xx=z+largo*u,yy=piso(largo*u)-9;
      raya('#a8492c',4,xx-3,yy+2,xx,yy-2,xx+3,yy+2);
      raya(oro,2.5,xx-3,yy+2,xx,yy-2,xx+3,yy+2);
    }
  }
  const vuelo=p.aire?Math.sin(Math.PI*(1-p.aire/p.vuelo)):0;
  const yy=piso(p.x),fase=p.aire?1-p.aire/p.vuelo:1;
  const y=yy-19+vuelo*((p.origen||0)*48*(1-fase)-(yy-base)-43);
  oval(x,yy-1,20-7*vuelo,3.5,'#1c184552');
  g.save();g.translate(x,y);koinobori(g,p,s.t,calma,p.fin?1.14:1);g.restore();
  // El mensaje de acción queda fijo para que no baile con cada cuesta.
  const accion=guiar(p),msg=s.termino?(s.ganadores.includes(p.i)?'¡Victoria!':'¡Bien!'):p.fin?'¡Meta!':p.aviso?p.nota:accion;
  const tam=demo?22:w>425?19:16;
  const activo=p.boton||p.fin;
  const anchoMsg=Math.min(w*.42,tam*7.8);
  const cx=w*.5;
  caja(cx-anchoMsg*.5,h*.22-tam*.8,anchoMsg,tam*1.6,tam*.7,activo?'#2f2064ef':'#151439eb');
  texto(msg,cx,h*.22,tam,accion==='Suelta'||p.aviso?oro:'#86fff3','center',anchoMsg-7);
  if(!demo){
    caja(6,6,Math.min(w*.45,167),24,10,'#171537e8');
    const gesto=p.fin?'triunfo':p.aviso?(p.aire?p.racha?'triunfo':'alegria':'pena'):p.boton?'atento':'reposo';
    if(!G.FZ_GESTOS?.pintar(g,p.i,19,18,24,a,gesto)){
      oval(19,18,9,9,a);texto(p.i+1,19,18,13);
    }
    texto(p.nombre,33,18,14,crema,'left',Math.min(80,w*.205));
    texto(p.fin?p.fin.toFixed(2)+' s':Math.floor(p.x)+' m',w-11,18,16,crema,'right');
  }
  if(!demo&&p.mejor>1)texto('Récord ×'+p.mejor,w-12,40,14,oro,'right');
  const bx=12,by=h-11;
  raya(violeta,8,bx,by,w-bx,by);
  raya(a,5,bx,by,bx+(w-2*bx)*p.x/meta,by);
  for(let i=1;i<11;i++)oval(bx+(w-2*bx)*i/11,by,1.4,1.4,crema);
  oval(bx+(w-2*bx)*p.x/meta,by,5,5,crema);
  g.restore();
}
function escena(cv,demo=false,ligero=false){
  const g=cv.getContext('2d',{alpha:false}),fondo=paisaje();
  const calma=ligero||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const {texto,caja}=pincel(g);
  // Preguntar el tamaño rehace la página: basta uno de cada ocho cuadros.
  let turno=0,w=0,h=0;
  function ver(s,cuenta=0){
    if(!w||!h||!(++turno%8)){w=cv.clientWidth;h=cv.clientHeight;}
    if(!w||!h)return;
    const k=Math.min(devicePixelRatio||1,ligero?1:1.6,1550/w,1550/h);
    if(cv.width!==Math.round(w*k)||cv.height!==Math.round(h*k)){
      cv.width=Math.round(w*k);cv.height=Math.round(h*k);
    }
    g.setTransform(k,0,0,k,0,0);
    const muchos=s.pl.length>=3,doble=muchos&&w/h>1.13;
    const cols=doble?2:1,filas=Math.ceil(s.pl.length/cols),espacio=demo?0:4;
    const reserva=demo||!doble?0:21;
    const alto=(h-reserva-(filas+1)*espacio)/filas;
    g.fillStyle=violeta;g.fillRect(0,0,w,h);
    s.pl.forEach((p,i)=>{
      const final=i===2&&s.pl.length===3&&doble;
      const ancho=final?w-espacio*2:(w-(cols+1)*espacio)/cols;
      g.save();g.translate(espacio+(i%cols)*(ancho+espacio),reserva+espacio+Math.floor(i/cols)*(alto+espacio));
      pistaVisual(g,s,p,fondo,ancho,alto,calma,demo);g.restore();
    });
    if(cuenta>0){
      const un=Math.min(1,w/450,h/260),cx=w*.5,cy=h*.5;
      caja(cx-184*un,cy-46*un,368*un,92*un,26*un,'#180e3beb');
      texto(Math.ceil(cuenta),cx,cy-15*un,42*un,oro);
      texto('Mantén al bajar · Suelta en oro',cx,cy+21*un,21*un,crema,'center',328*un);
    }else if(!demo){
      const segundos=Math.ceil(s.primero?Math.min(limite-s.t,s.primero+4-s.t):limite-s.t);
      caja(w/2-24,0,48,21,9,violeta);
      texto(s.termino?'FIN':Math.max(0,segundos)+' s',w/2,10,15,segundos<=4?oro:crema);
    }
  }
  return {ver,fin(){cv.width=fondo.width=0;}};
}
function demostracion(o){
  const hueco=o.querySelector('.fz-mp-clip');
  if(!hueco)return;
  const cv=document.createElement('canvas');
  cv.style='position:absolute;inset:0;width:100%;height:100%';
  cv.setAttribute('aria-label','Ejemplo de cuándo mantener pulsado y cuándo soltar');
  hueco.replaceChildren(cv);hueco.classList.remove('wait');
  const dibujo=escena(cv,true);
  let s=pista([{kind:'human'}]),antes=0,acum=0;
  function animar(t){
    if(!cv.isConnected){dibujo.fin();return;}
    if(!document.hidden&&t-antes>39){
      acum+=Math.min(.08,(t-antes)/1000)*.78;antes=t;
      if(s.t>7)s=pista([{kind:'human'}]);
      while(acum>=paso){
        const p=s.pl[0];avanzar(s,[!p.aire&&fraccion(p.x)<.57]);acum-=paso;
      }
      dibujo.ver(s);
    }
    requestAnimationFrame(animar);
  }
  requestAnimationFrame(animar);
}
function mandos(s,contenedor){
  const caja=document.createElement('div'),dedos=[],aprieta=[],btns=[];
  caja.className='fz-pads';
  const teclas=['Space','Enter','KeyA','KeyL'];
  const humanos=s.pl.filter(p=>!p.cpu);
  for(const p of humanos){
    const i=p.i,el=document.createElement('div'),b=document.createElement('button');
    dedos[i]=new Set();
    el.style.cssText='--c:'+G.FZK.COLS[i]+';width:max-content;pointer-events:auto';
    b.style.cssText='display:block;border:3px solid #fff7cc;background:'+acentos[i]+';border-radius:28px;color:white;font:900 clamp(18px,2vw,21px) sans-serif;text-shadow:0 2px #261841;padding:12px 18px;box-shadow:0 4px #291640;touch-action:none';
    b.textContent='J'+(i+1)+' · Impulso';b.dataset.s='0';b.dataset.notacto='';
    btns[i]=b;
    function pulsar(e){
      e.preventDefault();dedos[i].add(e.pointerId);
      try{b.setPointerCapture(e.pointerId);}catch(_){}
    }
    const soltar=e=>dedos[i].delete(e.pointerId);
    b.onpointerdown=pulsar;b.onpointerup=soltar;b.onpointercancel=soltar;b.onlostpointercapture=soltar;
    el.appendChild(b);caja.appendChild(el);
  }
  const tecla=e=>{
    const i=humanos[teclas.indexOf(e.code)]?.i;
    if(i==null)return;
    if(e.type==='keydown')dedos[i].add(-1);else dedos[i].delete(-1);
  };
  function liberar(){for(const d of dedos)d?.clear();}
  addEventListener('keydown',tecla);addEventListener('keyup',tecla);addEventListener('blur',liberar);
  if(humanos.length)contenedor.appendChild(caja);
  return {
    leer(){
      for(const p of humanos){
        const i=p.i,val=!!dedos[i].size,b=btns[i];
        if(val===aprieta[i])continue;
        aprieta[i]=val;b.style.background=val?colores[i]:acentos[i];b.style.transform=val?'translateY(3px)':'';
      }
      return aprieta;
    },liberar,fin(){
      removeEventListener('keydown',tecla);removeEventListener('keyup',tecla);removeEventListener('blur',liberar);caja.remove();
    }
  };
}
function carrera(S){
  return new Promise((resolve,reject)=>{
    const st=S.st,host=document.getElementById('fzov'),cv=document.createElement('canvas');
    const s=pista(S.pl,Math.floor(Math.random()*4294967296)),antes=st.retoFiesta;
    const ligero=!!(st.rescate||st.ahorro),dib=escena(cv,false,ligero);
    const humanos=s.pl.filter(p=>!p.cpu).length;
    const movil=Math.min(innerWidth,innerHeight)<=500;
    const arriba=humanos>=2?(movil?92:122):55,abajo=humanos?(movil?56:76):8,costado=humanos>=3?(movil?53:70):0;
    cv.className='fi-carpa';
    cv.style='position:absolute;pointer-events:none;z-index:3;left:'+costado+'px;top:calc('+arriba+'px + env(safe-area-inset-top));width:calc(100% - '+costado*2+'px);height:calc(100% - '+(arriba+abajo)+'px - env(safe-area-inset-top) - env(safe-area-inset-bottom));border-radius:16px';
    const telon=document.createElement('div');
    telon.style='position:absolute;inset:0;z-index:2;pointer-events:none;background:radial-gradient(ellipse at top,#514280,#20152e)';
    host.append(telon,cv);st.retoFiesta=cv;
    const mandosJuego=mandos(s,host);
    let cuenta=2.95,acum=0,hecho=false,cerrado=false;
    function cerrar(){
      if(cerrado)return;
      cerrado=true;retirar();mandosJuego.fin();cv.remove();telon.remove();dib.fin();
      st.cierresMini?.delete(cerrar);if(st.retoFiesta===cv)st.retoFiesta=antes;
      if(!hecho)resolve(resultado(s));
    }
    st.cierresMini?.add(cerrar);
    function sonido(p,tipo){
      if(tipo==='meta'){
        st.toma?.punto?.(p.i,p.fin.toFixed(2).replace('.',',')+' s',6);
        // El resto conserva los cuatro segundos para completar la carrera.
        st.toma?.cerrar?.(380);
      }
      if(p.cpu&&humanos)return;
      if(tipo==='meta')G.FZK.sfx?.go?.();
      else G.FZK.tone?.(550+55*p.racha,0,.12,'sine',.034,880+55*p.racha);
    }
    // Misma línea temporal que el tablero y los demás minijuegos.
    // La previa del menú conserva su animación autónoma.
    function retirar(){
      const i=st.upd.indexOf(bucle);
      if(i!==-1)st.upd.splice(i,1);
    }
    function bucle(_,dt){
      try{
        if(cerrado||!cv.isConnected||st.dead){cerrar();return;}
        if(window.kPause?.paused||document.hidden){
          mandosJuego.liberar();return;
        }
        const btn=mandosJuego.leer();
        if(cuenta>0){
          cuenta-=dt;
          if(cuenta<=0){dt=-cuenta;G.FZK.sfx?.go?.();}
        }
        if(cuenta<=0){
          acum+=dt;
          while(acum>=paso&&!hecho){hecho=!!avanzar(s,btn,sonido);acum-=paso;}
        }
        if(hecho){
          retirar();
          const orden=resultado(s);s.termino=true;
          s.ganadores=orden.filter((i,j)=>orden.sc[j]===orden.sc[0]);
          dib.ver(s,cuenta);mandosJuego.fin();resolve(orden);
          // El último plano queda detrás del anuncio de ganadores. La
          // ceremonia normal libera el lienzo al terminar, también en práctica.
          if(!st.cierresMini)cerrar();
        }else{dib.ver(s,cuenta);}
      }catch(error){hecho=true;cerrar();reject(error);}
    }
    st.upd.push(bucle);
    bucle(0,0);
  });
}
const M=G.FZ_MINI.impulso={
  n:'Carpas al viento',e:'鯉',noDress:true,noFit:true,noFace:true,ownEnd:true,
  d:'Cruza primero la puerta roja. Mantén Impulso en turquesa y suelta en la franja dorada para volar. Encadena saltos en blanco para acelerar.',
  how:()=> 'Mantén para bajar · Suelta en dorado para volar',
  run:carrera
};
if(G.FZ_COMO)G.FZ_COMO['g:impulso']=[
  'Llega primero a la puerta roja.',
  'Mantén {A} en la bajada turquesa.',
  'Suelta en dorado para saltar. Deja que tu carpa planee.',
  'Acierta en blanco varias veces para ganar velocidad.'
];
if(G.FZ_GPMAP)G.FZ_GPMAP['g:impulso']={b:['Mantén para bajar y suelta para volar']};
const pistaAnterior=G.FZ_PISTA;
G.FZ_PISTA=m=>m===M?{nivel:1,habilidad:'Ritmo',consejo:'Suelta en la línea blanca para ganar impulso.'}:pistaAnterior?.(m);
const clip=G.FZ_CLIP;
G.FZ_CLIP=m=>m===M?'':clip?.(m);
const previa=G.FZ_PREVIA;
if(previa)G.FZ_PREVIA=Object.assign(function(m,...args){
  const o=previa(m,...args);
  if(m===M)demostracion(o);
  return o;
},previa);
})();
