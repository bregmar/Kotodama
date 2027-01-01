// El cruce de medianoche. Las secuencias usan el reloj del tablero, sin otro bucle de animación.
(()=>{
'use strict';
const G=K.games,F=G.FZ_PIXEL ||= {};
const mar='#130e35',azul='#292257',uva='#6146a0',rosa='#ff527d',oro='#ffd464',
  luz='#fff8dc',agua='#52f8e1',lila='#c9a2ff',rojo='#cd263e',miel='#ee9139';
const en=()=>!!window.KFJ?.en,L=(es,eng)=>en()?eng:es;
const lim=x=>Math.min(1,Math.max(0,x)),suave=x=>(x=lim(x),x*x*(3-2*x)),pi=Math.PI;
const vigente=s=>G._fz()===s&&!s.st.dead;
const calma=st=>st.ahorro||st.rescate||localStorage.kFzCam==='0'||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function pinceles(g){
  g.imageSmoothingEnabled=false;
  g.textAlign='center';g.textBaseline='middle';
  const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
  const texto=(m,x,y,k,c=luz,ancho=385)=>{
    g.font='900 '+k+'px system-ui, sans-serif';g.fillStyle=mar;g.fillText(String(m),x,y+1.6,ancho);
    g.fillStyle=c;g.fillText(String(m),x,y,ancho);
  };
  const estrella=(x,y,k,c)=>{r(x-k,y,k*2+1,1,c);r(x,y-k,1,2*k+1,c);r(x-1,y-1,3,3,luz);};
  const moneda=(x,y,t)=>{
    const a=Math.max(1,Math.round(Math.abs(Math.cos(t))*6));
    for(const [b,c] of [[1,mar],[0,miel],[-1,oro]]){
      r(x-a-b,y-4-b,2*(a+b)+1,9+2*b,c);
      r(x-a+2-b,y-6-b,2*(a+b)-3,13+2*b,c);
    }
    if(a>=4){r(x-1,y-2,3,4,'#854435');r(x-2,y-5,4,1,luz);}
  };
  return {g,r,texto,estrella,moneda};
}
function noche({r,estrella},u){
  for(let k=0;k<10;k++)r(0,k*14,416,15,['#111039','#17144c','#201a63','#352682','#47339a','#6544a7','#9352ae','#c165ad','#ff8987','#ffba86'][k]);
  for(let j=0;j<23;j++)estrella(j*61%416,7+j*31%92,1+j%2,j%3?lila:agua);
  for(const d of [-1,1]){
    for(let j=0;j<8;j++){
      const x=208+d*(35+25*j)-13,y=62+(j*43)%58;
      r(x,y,27,88,mar);r(x+2,y+2,23,70,j%2?azul:'#33174b');
      r(x,y,27,2,j%2?agua:rosa);
      for(let k=0;k<7;k++)r(x+4+(k%2)*6,y+6+k*7,k%3?8:17,3,k%3?uva:lila);
    }
    for(let j=0;j<3;j++){
      const x=208+d*(132+29*j)-10,y=73-10*j;
      r(x-2,y-2,23,63,mar);r(x,y,19,59,j%2?rosa:'#137d93');
      for(let k=0;k<4;k++)r(x+3+(k%2)*5,y+4+k*14,8,8,k%2?oro:luz);
    }
  }
  r(0,133,416,101,mar);
  for(let j=0;j<8;j++){
    const y=135+j*7+j*j*.8,w=11+4*j;
    for(let d=-3;d<=3;d++)r(208+(w+9)*d-w*.5,y,w,2+j*.48,d%2?'#7668af':'#a594ca');
  }
  for(let j=0;j<12;j++)r((j*83+u*86)%416,134+j*13%86,12,1,j%2?agua:rosa);
}
function fiesta({r,estrella},t,cx=208,cy=111){
  for(let j=0;j<24;j++){
    const a=j*2.4,d=(j%5)*6+38+13*Math.sin(t*5+j);
    estrella(cx+1.7*d*Math.cos(a),cy+d*Math.sin(a),1+j%3,[rosa,luz,agua,oro][j%4]);
  }
}
async function escena(s,ms,pintar,cambio){
  const st=s.st,cv=document.createElement('canvas'),corto=calma(st);
  cv.width=416;cv.height=234;cv.className='kt-cine-pixel';
  const pl=pinceles(cv.getContext('2d'));
  let fallo=false,hecho=false;
  const cuadro=u=>{
    if(!vigente(s)||fallo)return;
    try{
      if(cambio&&!hecho&&u>=.51){hecho=true;cambio();}
      pl.g.clearRect(0,0,416,234);
      pintar(pl,u,corto);
    }catch(e){fallo=true;console.warn('Escena de Shibuya',e);}
  };
  try{
    st.host.parentElement.appendChild(cv);
    cuadro(0);await st.tween(corto?Math.min(ms,1490):ms,cuadro,k=>k);
  }finally{cv.remove();cv.width=cv.height=0;}
}
F.umbralTV=async(A,p,montar)=>{
  const s=A.S;
  G.FZ_FINAL?.snd?.taiko?.();
  await escena(s,4040,(pl,u,corto)=>{
    const {r,texto,g}=pl,t=corto?0:u*4;
    const v=corto?1:suave(u/.2),b=corto?0:suave((u-.78)/.22);
    g.globalAlpha=.32+.68*v;
    noche(pl,t);g.globalAlpha=1;
    r(43,18,330,46,mar);r(47,21,322,2,u<.51?oro:agua);
    if(u<.51){
      texto(L('Algo pasa en Shibuya…','Something’s happening in Shibuya…'),208,42,16,luz,310);
      const x=corto?208:51+157*suave((u-.09)/.32);
      F.pintar(g,'kitsune',x,165-(corto?0:31*Math.sin(pi*lim((u-.24)/.22))),71,u<.35?'correr':'saltar',t,1);
      for(let j=0;j<3;j++){
        const activa=u>.084+j*.13;
        r(173+24*j,181,21,19,'#090822');r(176+24*j,184,15,13,activa?[rosa,oro,agua][j]:azul);
        if(activa)r(177+24*j,184,9,3,luz);
      }
    }else{
      texto('SHIBUYA  ARCADE',208,42,21,oro);
      const n=s.pl.length;
      s.pl.forEach((q,i)=>F.pintar(g,q.c?.pj,208+(i-(n-1)/2)*65,155-(corto?0:8*Math.max(0,Math.sin(u*25+i))),62,'ganar',t,1));
      r(58,169,300,46,mar);r(61,211,294,2,rosa);
      texto(L('Rondas ','Rounds ')+p.desde+' – '+p.hasta,208,181,14,agua);
      texto(L('Mismas casillas · Nuevos minijuegos','Same spaces · New minigames'),208,199,12);
    }
    if(!corto&&u>.39&&u<.63){
      const d=Math.abs(.51-u)*12;
      for(let j=0;j<26;j++){
        const alto=Math.ceil(15*lim(1.3-d-.23*Math.sin(j*2.2)));
        r(16*j,j%2?234-16*alto:0,16,16*alto,[azul,agua,uva,rosa,oro][j%5]);
      }
    }
    if(b)for(let j=0;j<26;j++){
      const h=16*Math.ceil(15*lim(1.45*b-.38*Math.sin(j*.77)**2));
      g.clearRect(j*16,j%2?234-h:0,16,h);
    }
  },()=>{montar();G.FZ_FINAL?.snd?.chime?.();});
};
// El dado lento fija la cara al pulsar. El normal recibe el resultado al impacto.
// El orden y la cara inicial se eligen de nuevo para cada dado. No dependen del jugador.
F.giroTV=(n,azar=Math.random)=>{
  const orden=Array.from({length:n},()=>{
    const a=[1,2,3,4,5,6];
    for(let k=5;k>0;k--){const j=Math.floor(azar()*(k+1));[a[k],a[j]]=[a[j],a[k]];}
    return a;
  });
  const caras=orden.map(a=>a[0]);
  let ms=0;
  return {caras,d:0,fijo:false,golpe:0,completos:0,
    paso(dt,especial){
      if(!this.fijo)ms+=Math.max(0,dt)*1000;
      for(let j=this.d;j<n;j++)if(!(this.fijo&&j===this.d))
        caras[j]=especial||orden[j][Math.floor(ms/(129+13*j))%6];
      this.golpe=Math.max(0,this.golpe-dt);
    },
    turno(j,especial){this.d=j;this.fijo=false;if(especial)caras[j]=especial;},
    parar(n=caras[this.d]){this.fijo=true;return caras[this.d]=n;},
    impacto(){this.golpe=.49;this.completos=this.d+1;}
  };
};
F.cubosTV=(g,d,w,h,t,quieto)=>{
  const {r,estrella,texto}=pinceles(g),n=d.caras.length;
  const y=Math.round(h*.58-77),fin=d.completos===n;
  for(const [i,v] of d.caras.entries()){
    const x=Math.round(w/2+52*(i-(n-1)/2)),activo=d.d===i,hecho=i<d.completos;
    const golpe=activo&&!quieto?Math.sin(pi*d.golpe/.49):0;
    const a=y-Math.round(golpe*7),c=hecho?agua:activo?oro:lila;
    const k=activo||fin?19:16;
    r(x-k-3,a-k-4,2*k+7,k*2+10,mar);r(x-k,a-k-2,k*2+1,2*k+5,c);
    r(x-k+1,a-k,2*k-1,2*k+1,azul);r(x-k+2,a-k+1,k*2-3,3,uva);
    for(let j=-1;j<=1;j+=2)for(const l of [-1,1])r(x+(k-3)*j-1,a+(k-3)*l-1,3,3,c);
    texto(v,x,a,24,activo||hecho?luz:lila);
    if(activo&&!fin)r(x-9,a+k+4,19,2,c);
    if(golpe>.04)for(let j=0;j<8;j++)estrella(x+Math.sin(j*pi/4)*(25+14*golpe),a+Math.cos(j*pi/4)*(25+8*golpe),2,c);
  }
  if(fin&&n>1){r(w/2-58,y+25,117,17,mar);texto(d.caras.join(' + ')+' = '+d.caras.reduce((a,b)=>a+b,0),w/2,y+33,13,oro);}
};
// El libro y el sello de casilla comparten una sola impronta de Shibuya.
F.estamparTV=async(s,i,libro,sonido)=>{
  const p=s.pl[i];
  await escena(s,libro?2480:1670,(pl,u,corto)=>{
    const {g,r,texto}=pl,t=corto?0:u*3;
    noche(pl,t);
    r(126,22,166,178,mar);r(130,26,158,170,oro);r(134,30,150,162,'#fff0ca');
    for(let k=0;k<19;k++)r(138+(k*19)%87,35+k*8,13+k*2,1,'#efdaa2');
    for(let j=0;j<7;j++)r(122,38+23*j,16,4,miel);
    texto(libro?'GOSHUIN':'SHIBUYA',209,48,17,rojo);
    const y=97-(corto?0:115*(1-suave(u/.5)));
    if(u<.51||u<.69&&!corto){
      const a=y-95*suave((u-.51)/.18);
      r(188,a-55,40,14,mar);r(194,a-41,28,35,'#af4830');
      r(198,a-41,6,34,miel);r(166,a-18,84,27,rojo);r(166,a+6,84,6,mar);r(166,a,84,5,oro);
    }
    if(u>=.51){
      for(const d of [-1,1]){
        r(206+d*42,66,4,87,rojo);r(166,108+d*42,85,4,rojo);
        r(205+19*d,95,6,39,rojo);r(200+19*d,128,16,6,rojo);
      }
      r(176,85,64,6,rojo);r(180,100,56,4,rojo);r(174,82,5,6,rojo);r(237,82,5,6,rojo);
      for(let j=0;j<5;j++)r(189+8*j,144,5,4,rojo);
      texto(libro?'SHIBUYA':p.name,208,170,15,rojo,136);
      if(!corto)fiesta(pl,t);
    }
    F.pintar(g,'monje',75,172,74,u<.51?'idle':'ganar',t,1);
    F.pintar(g,p.c?.pj,341,172,74,u<.51?'idle':'ganar',t,-1);
    r(90,201,236,24,mar);
    texto(libro?p.name+'   '+p.lan+L(' sellos',' seals'):L('Tu sello domina la casilla','This space is yours'),208,212,13,oro,223);
  },sonido);
};
F.dragonTV=async(s,i,vals,bonus)=>{
  G.FZ_FINAL?.snd?.taiko?.();
  await escena(s,2600,(pl,u,corto)=>{
    const {g,r,texto,moneda}=pl,t=corto?0:3*u;
    noche(pl,t);fiesta(pl,t,203,105);
    const x=corto?180:175-110*(1-suave(u/.44));
    F.pintar(g,'ryu',x,171,114,u<.49?'saltar':'ganar',t,1);
    F.pintar(g,s.pl[i].c?.pj,291,171,69,u<.49?'idle':'ganar',t,-1);
    r(63,14,290,38,mar);
    texto(bonus===10?L('¡Triple del dragón!','Dragon triple!'):L('¡Dobles del dragón!','Dragon doubles!'),208,33,18,oro,280);
    r(93,183,230,34,mar);
    texto(vals.join(' + ')+' = '+vals.reduce((a,b)=>a+b,0),165,199,16);
    if(u>.5){
      for(let j=0;j<5;j++){
        const k=lim((u-.51-j*.04)/.23);
        if(k&&k<1)moneda(212+75*k,109+39*k-47*Math.sin(pi*k),k*6);
      }
      moneda(242,199,u*5);texto('+'+bonus,275,199,19,oro);
    }
  },()=>G.FZ_FINAL?.snd?.chime?.());
};
F.objetoTV=async(s,i,k,titulo)=>{
  await escena(s,1530,(pl,u,corto)=>{
    const {g,r,texto}=pl,t=corto?0:u*3;
    noche(pl,t);fiesta(pl,t,208,110);
    F.pintar(g,s.pl[i].c?.pj,208,177,87,u<.4?'idle':'ganar',t,1);
    r(53,24,310,44,mar);r(57,27,302,2,oro);texto(titulo,208,47,18,oro,294);
    r(128,186,160,27,mar);texto(s.pl[i].name,208,198,14,agua,148);
    const n=k==='dado3'?3:k==='dado2'?2:1;
    for(let j=0;j<n;j++){
      const x=208+(j-(n-1)/2)*30;
      if(n!==1||k==='lento'){r(x-11,71,22,22,oro);r(x-9,73,18,18,mar);texto('?',x,81,15);}
      else pl.estrella(x,81,9,oro);
    }
  },()=>G.FZ_FINAL?.snd?.chime?.());
};
F.roboTV=async(A,i,monto,joya,voz,actualizar)=>{
  const s=A.S,p=s.pl[i],neo=s.st.neo;
  const n=joya?Math.max(2,s.mec.zorro):Math.max(0,Math.min(p.f,monto));
  const el=neo.zorro={i,u:0,n,joya};
  try{
    voz('entrada');
    const fase=async(a,b,ms)=>s.st.tween(calma(s)?ms*.52:ms,v=>{el.u=a+(b-a)*v;},k=>k);
    await fase(0,.36,1030);
    if(!vigente(s))return;
    if(!joya)G.FZ_ALBUM?.zorro?.(s,i);
    voz(joya?'premio':n?'botin':'vacio');
    if(n)A.addF(i,joya?n:-n);
    s.mec.zorro=joya?0:s.mec.zorro+n;
    actualizar();
    A.act(p.obj,joya?'cheer':'fall',1.4);
    await fase(.36,1,2000);
    if(!vigente(s))return;
    const texto=joya?L('¡La joya del zorro!','Fox jewel!'):L('¡El zorro travieso!','The tricky fox!');
    const nota=joya?'+'+n:n?'−'+n:L('Sin monedas','No coins');
    await A.banner('<b>'+texto+'</b><small>'+A.esc(p.name)+' '+nota+' · '+L('Bote ','Pot ')+s.mec.zorro+'</small>',1750,joya?'gold':'bad');
  }finally{if(neo.zorro===el)delete neo.zorro;}
};
F.visitaTV=(g,z,x,y,t,quieto)=>{
  const {r,estrella,moneda,texto}=pinceles(g);
  const {u,n,joya}=z,lado=x<g.canvas.width*.5?1:-1;
  const paso=quieto?1:suave(u/.32)-suave((u-.72)/.27);
  const casa=x+lado*114,X=casa-lado*50*paso,Y=y-(quieto?0:12*Math.sin(pi*paso));
  const abrir=suave(u/.11)*(1-suave((u-.91)/.09));
  for(let k=0;k<4;k++){
    const w=(18-k*3)*abrir;
    r(casa-w,y+1-k*2,w*2+1,4,[mar,agua,uva,mar][k]);
  }
  for(let j=0;j<6;j++)estrella(casa+Math.cos(j*1.04+t)*17,y-7+7*Math.sin(j*1.04+t),1,aquaTV(j));
  const altura=quieto?53:Math.round(57*suave(u/.17)*(1-suave((u-.83)/.16)));
  if(altura>1)F.pintar(g,'kitsune',X,Y,altura,u<.31||u>.73?'correr':u>.48?'ganar':'idle',quieto?0:t,u>.73?lado:-lado);
  if(n&&u>.33&&u<.81)for(let j=0;j<Math.min(n,6);j++){
    const a=lim((u-.33-j*.03)/.23),b=joya?1-a:a;
    if(a>0&&a<1)moneda(x+(X-x)*b,y-33-35*Math.sin(pi*a),j+t*5);
  }
  if(u<.94){r(X-47,y-77,95,17,mar);texto(joya?L('¡Tu premio!','Your prize!'):L('¡Zorro!','Fox!'),X,y-69,12,oro);}
};
function aquaTV(j){return j%2?agua:luz;}
// Festival de medianoche. Fondo de faroles y tres tomoe pintados una sola vez.
F.tamborTV=(el,n)=>{
  const base=el.querySelector('.fc-musica'),svg=base?.querySelector('.fc-ilustra');
  if(!svg)return;
  const capa=()=>{
    const cv=document.createElement('canvas');cv.width=280;cv.height=132;
    return pinceles(cv.getContext('2d'));
  };
  const bg=capa(),fr=capa();
  const disco=(p,x,y,k,c)=>{
    for(let j=-k;j<=k;j++){const a=Math.floor(Math.sqrt(k*k-j*j));p.r(x-a,y+j,a*2+1,1,c);}
  };
  const {r,estrella}=bg;
  r(0,0,280,132,mar);r(0,43,280,88,azul);r(0,87,280,44,uva);
  for(let i=0;i<48;i++)r((i*67)%280,4+i%32,1,1,lila);
  for(const s of [-1,1]){
    for(let j=0;j<8;j++){
      const x=140+s*(131-j*10),y=18+j*3;
      r(x-5,y,11,15,mar);r(x-4,y+2,9,11,rojo);r(x-3,y+3,7,8,rosa);r(x-2,y+3,2,7,oro);
      r(x-5,86-j,11,41,mar);r(x-2,92-j,5,10,oro);
    }
    for(let j=0;j<4;j++)r(140+s*91-27+j*3,77+j*2,55-6*j,2,oro);
    estrella(140+s*121,55,3,lila);
  }
  for(const [k,c] of [[48,mar],[45,rojo],[43,rosa],[41,mar],[39,miel],[37,oro],[35,luz],[27,'#ffe2b0']])disco(bg,140,66,k,c);
  for(let j=0;j<24;j++)r(139+31*Math.sin(j*pi/12),65+31*Math.cos(j*pi/12),3,3,mar);
  for(let j=0;j<3;j++)for(let a=0;a<21;a++){
    const ang=j*2*pi/3+a*.087,rad=14+a*.48;
    disco(bg,140+rad*Math.cos(ang),66+rad*Math.sin(ang),Math.ceil((21-a)*.46),j?rojo:'#95173e');
  }
  const cv=fr.g.canvas;
  base.insertBefore(cv,svg);svg.remove();
  const tintas=['#ff6580','#70baff','#ffdc53','#92ee7b'];
  let previo=-1,estado=0;
  return (t,dif,golpes,quieto)=>{
    const ahora=Math.abs(dif)<=210,a=quieto?0:lim((dif-180)/440);
    const rad=42+Math.round(22*a),e=golpes.length+(ahora?8:0);
    if(previo===rad&&estado===e)return;
    previo=rad;estado=e;
    fr.g.drawImage(bg.g.canvas,0,0);
    const luzAro=ahora?agua:oro;
    for(let i=0;i<144;i++){
      const ang=pi*i/72;
      fr.r(139+rad*Math.cos(ang),65+rad*Math.sin(ang),3,3,luzAro);
      if(ahora)fr.r(140+(rad+2)*Math.cos(ang),66+(rad+2)*Math.sin(ang),2,2,luz);
    }
    for(let j=0;j<n;j++){
      const s=j%2?1:-1,x=140+s*89,y=j<2?98:33,ok=golpes.includes(j);
      disco(fr,x,y,14,mar);disco(fr,x,y,12,ok?luz:tintas[j]);
      disco(fr,x,y,9,ok?'#006255':mar);
      fr.texto(j+1,x,y,13,ok?agua:luz);
      if(ok)for(const b of [-1,1])fr.estrella(x+b*16,y-7,3,oro);
    }
    for(const s of [-1,1])for(let i=0;i<38;i++){
      const x=140+s*(69-i*(golpes.length&&!quieto?1.21:.8)),y=117-i*(golpes.length&&!quieto?.94:1.26);
      fr.r(x-3,y,6,5,mar);fr.r(x-2,y,4,3,i<10?rosa:miel);fr.r(x-2,y,2,2,i<10?lila:luz);
    }
  };
};
})();
