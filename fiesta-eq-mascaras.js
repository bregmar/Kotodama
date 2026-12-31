// Festival de las máscaras · decorados de papel recortado y laca pintados una vez por escena.
(() => {
'use strict';
const G=K.games,A=G.FZ_MASCARAS,{modos,nombres,trad,lugar}=A,pi=Math.PI,tau=2*pi;
const oro='#ffe299',tinta='#231b3c',blanco='#fff9dc',cielo='#70f9dd',rojo='#ff6074';
const color=['#ff506e','#478fff','#ffbe27','#3bc88b'];
const rect=(g,x,y,w,h,r,c,b,a=2)=>{
  g.beginPath();g.roundRect(x,y,w,h,r);pinta(g,c,b,a);
};
const oval=(g,x,y,w,h,c,b,a=2)=>{
  g.beginPath();g.ellipse(x,y,w,h,0,0,tau);pinta(g,c,b,a);
};
function pinta(g,c,b,a){
  if(c){g.fillStyle=c;g.fill();}
  if(b){g.lineWidth=a;g.strokeStyle=b;g.stroke();}
}
function forma(g,p,c,b,a=2){
  g.beginPath();g.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);
  if(c)g.closePath();pinta(g,c,b,a);
}
function texto(g,t,x,y,h,c=blanco,max=1000){
  g.fillStyle=c;g.font='900 '+h+'px system-ui';g.textBaseline='middle';g.textAlign='center';
  const str=String(t),w=g.measureText(str).width;
  if(w>max)g.font='900 '+Math.max(10,h*max/w)+'px system-ui';
  g.fillText(str,x,y);
}
function banda(g,y,h,...c){
  const grad=g.createLinearGradient(0,y,0,y+h);
  c.forEach((v,i)=>grad.addColorStop(i/(c.length-1),v));return grad;
}
function lienzo(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h;return c;
}
function estrella(g,x,y,t,c){
  forma(g,[x,y-t,x+t*.22,y-t*.25,x+t*.8,y,x+t*.22,y+t*.25,x,y+t,x-t*.22,y+t*.25,x-t*.8,y,x-t*.22,y-t*.25],c);
}
function linterna(g,x,y,r,c){
  g.save();g.translate(x,y);g.scale(r/20,r/20);
  rect(g,-2,19,4,18,2,'#f7bc57');rect(g,-7,32,14,12,3,'#cf3547');
  rect(g,-20,-25,40,50,16,banda(g,-24,47,c,oro,c),tinta,3);
  for(let j=-18;j<23;j+=7)rect(g,-18,j,36,1,0,'#6e143b55');
  for(const j of [-28,21])rect(g,-14,j,28,7,2,'#322440',oro,1);
  estrella(g,0,0,12,blanco);g.restore();
}
function techo(g,x,y,w,c){
  g.save();g.translate(x,y);g.scale(w/100,w/100);
  forma(g,[-53,2,-33,-2,-9,-16,9,-16,33,-2,53,2,44,8,-44,8],c);
  forma(g,[-54,-3,-42,2,42,2,54,-3,45,6,-45,6],c);
  g.restore();
}
function puerta(g,x,y,w,h){
  g.save();g.translate(x,y);g.scale(w/140,h/100);
  for(const a of [-46,46]){
    rect(g,a-6,-90,12,90,2,'#88213d',tinta);
    rect(g,a-6,-89,7,87,2,'#ff6135');rect(g,a-9,-16,18,18,2,tinta);
    rect(g,a-9,-15,18,4,2,oro);
  }
  rect(g,-62,-70,124,8,2,'#ff523e',tinta);rect(g,-66,-90,132,10,2,'#e44531',tinta);
  forma(g,[-76,-102,-53,-95,53,-95,76,-102,70,-91,52,-86,-52,-86,-70,-91],tinta,oro,2);
  rect(g,-10,-86,20,25,2,'#20315d',oro);estrella(g,0,-74,9,oro);
  g.restore();
}
function paisaje(g,w,h,m){
  const cielos=[['#372159','#ff7766','#ffe189'],['#171f51','#4268ac','#43dacf'],
    ['#202154','#8c52ca','#ffad7c'],['#151731','#634167','#f29a63']][m];
  const horizonte=h*.42;
  g.fillStyle=banda(g,0,horizonte,...cielos);g.fillRect(0,0,w,h);
  const r=Math.min(w,h)*.095;
  oval(g,w*.71,h*.226,r*1.35,r*1.35,'#ffeca521');
  oval(g,w*.71,h*.226,r,r,banda(g,h*.226-r,2*r,blanco,'#ffd28b'));
  for(let i=0;i<42;i++)estrella(g,(i*73.31%101)*w/100,(i*19.07%31)*h/100,1+i%4,'#fff3ceaa');
  for(let i=0;i<8;i++){
    const x=(i*39%89)*w/100,y=h*(.105+i%4*.049);
    rect(g,x,y,w*.12,5,3,'#ffe2d36b');rect(g,x+18,y-8,w*.06,4,2,'#fff7b94d');
  }
  for(let j=0;j<3;j++){
    g.beginPath();g.moveTo(0,horizonte);
    for(let i=0;i<=70;i++)g.lineTo(w*i/70,h*(.28+.046*j+.039*Math.sin(i*.27+j*8)+.021*Math.cos(i*.62+j)+.009*Math.sin(i*3)));
    g.lineTo(w,horizonte);g.closePath();g.fillStyle=['#664774a1','#393560bb','#25294e'][j];g.fill();
  }
  for(const lado of [.105,.88]){
    const x=w*lado;
    for(let i=0;i<3;i++){
      const W=r*(1.55-.29*i),y=horizonte-r*(.45+.51*i);
      g.fillStyle='#2c2346';g.fillRect(x-W*.29,y,W*.58,r*.5);
      for(let z=-1;z<=1;z++)rect(g,x+z*W*.13-2,y+4,5,r*.17,1,'#ffb565');
      techo(g,x,y,W,'#201c40');
    }
    forma(g,[x-r*.06,horizonte-r*1.7,x,horizonte-r*2.18,x+r*.06,horizonte-r*1.7],tinta);
  }
  g.fillStyle=banda(g,horizonte,h-horizonte,...[['#8d374d','#512451'],['#1d7884','#142552'],['#674fa2','#241a55'],['#953c47','#24193c']][m]);
  g.fillRect(0,horizonte,w,h-horizonte);
  // Columnas de luz y reflejos rotos a mano en el agua.
  for(let i=0;i<36;i++){
    const k=i/36,y=h*(.426+k*.575);
    for(const a of [.105,.71,.88]){
      const x=w*a+Math.sin(i*6.1+a*7)*r*(k+.12)*.42;
      const l=r*(.14+.66*k+.22*Math.cos(i*2+a));
      rect(g,x-l,y,l*2,Math.max(1,r*.047),2,a===.71?'#ffe7a846':'#ffa96d29');
    }
  }
  for(let i=0;i<100;i++)rect(g,(i*63.9%100)*w/100,horizonte+(i*12.63%56)*h/100,w*(.023+.018*(i%4)),1+i%3,1,i%3?'#ffecb527':'#080d3345');
  for(const l of [-1,1]){
    g.save();g.translate(l<0?0:w,0);g.scale(-l,1);
    forma(g,[0,h*.47,0,0,w*.31,0,w*.18,h*.06,w*.054,h*.15,w*.03,h*.39],tinta);
    for(let i=0;i<49;i++){
      const x=w*(.002+(i*3.09%20)*.01),y=h*(.11-x/w*.62+.05*Math.cos(i*6.7));
      const c=['#7a2758','#cf3e64','#f87978','#ffa97e'][i%4];
      for(let p=0;p<4;p++)oval(g,x+Math.sin(p*1.57)*6,y+Math.cos(p*1.57)*6,6,6,c);
      oval(g,x,y,2.8,2.8,oro);
    }
    for(let j=0;j<3;j++){
      const x=w*(.03+j*.052),y=h*(.26-j*.047);
      const luz=g.createRadialGradient(x,y,0,x,y,r*.86);
      luz.addColorStop(0,'#ffde987c');luz.addColorStop(1,'#ff774600');
      oval(g,x,y,r*.86,r*.86,luz);
      rect(g,x,0,2,y,1,tinta);linterna(g,x,y,r*(.34-j*.052),j===1?'#ff8f21':'#cb2444');
    }
    g.restore();
  }
}
// Máscara lacada. Se conserva la cara en una placa salvo párpados y gesto.
function mascara(g,m){
  g.translate(80,85);g.lineJoin='round';g.lineCap='round';
  const t=[['#ff9460','#e53637','#791b44'],['#80ffe2','#18aaa5','#1a4864'],
    ['#ce91ff','#8752c8','#411e82'],['#ffce72','#f35e51','#821b61']][m];
  for(const j of [-1,1]){
    g.save();g.scale(j,1);
    forma(g,[18,-40,29,-78,49,-37],banda(g,-74,40,'#fffdeb','#ffc450','#ba4727'),tinta,4);
    forma(g,[24,-57,37,-61,41,-56,22,-51],'#bd5b2d');
    forma(g,[43,-15,74,-27,68,2,43,21],t[1],tinta,4);
    forma(g,[55,-9,67,-17,60,3,52,5],t[2]);g.restore();
  }
  g.beginPath();g.moveTo(0,-53);g.bezierCurveTo(69,-58,67,12,47,33);
  g.bezierCurveTo(25,68,-25,68,-47,33);g.bezierCurveTo(-67,12,-69,-58,0,-53);
  pinta(g,banda(g,-53,111,...t),tinta,5);
  for(const j of [-1,1]){
    g.save();g.scale(j,1);g.beginPath();g.moveTo(15,-47);
    g.quadraticCurveTo(52,-42,52,-13);pinta(g,null,'#fffac378',3);
    forma(g,[6,-23,11,-34,29,-39,14,-30],oro);
    g.restore();
  }
  oval(g,0,-41,18,6,'#fffecc60');estrella(g,0,-31,10,oro);
  for(const j of [-1,1]){
    g.save();g.scale(j,1);
    forma(g,[7,-9,21,-25,46,-32,43,-21,18,-6],tinta);
    oval(g,28,-1,18,13,blanco,tinta,3);oval(g,25,-1,8,10,tinta);
    oval(g,23,-6,3,3,'white');oval(g,39,16,11,6,'#ffb280');
    forma(g,[35,12,29,21,32,22,39,12],blanco);g.restore();
  }
  oval(g,0,11,9,6,t[2]);oval(g,-2,8,5,2,oro);
  g.beginPath();g.moveTo(-28,22);g.quadraticCurveTo(0,31,28,22);g.quadraticCurveTo(0,64,-28,22);
  pinta(g,tinta,tinta,3);oval(g,0,37,10,4,'#f37382');
  for(const j of [-1,1])forma(g,[20*j,24,9*j,26,16*j,36],blanco);
}
function bola(g,x,y,r,giro){
  g.save();g.translate(x,y);g.rotate(giro);oval(g,0,0,r,r,'#cb294a',tinta,3);
  for(let i=0;i<6;i++){g.rotate(pi/3);forma(g,[0,-r,4,0,0,r,-4,0],i%2?oro:cielo);}
  oval(g,0,0,r*.38,r*.38,'#ffb433',blanco);g.restore();
}
// Centros de ambos ojos, radios del párpado, ancho de cara y color de piel.
// Espacio de la propia silueta 3D, normalizado a 200. En monje y Buda
// el modelo sonríe con los ojos cerrados, por eso se anima también la apertura.
const ojos={
  buda:[80,73,120,73,10,7,112,'#f9b454','#c57730',1],
  fenix:[65,77,104,77,11.7,13.7,115,'#ff8155','#e34643'],
  geisha:[94,75,125,75,10,9,96,'#ffe4c9','#f5b698'],
  grulla:[69,69,94,69,6.1,8.5,78,'#ecedeb','#a2a9b9'],
  hakuryu:[40.5,67,59.5,67,3.45,4.25,44,'#fff9d8','#baafa9'],
  inoshishi:[69,60,112,61,9,11,118,'#b77146','#743624'],
  kappa:[76,83,131,82,11.5,14.5,125,'#bedf80','#7fb158'],
  kitsune:[70,79,116,83,8,9,111,'#fff5ea','#bdb9c5'],
  kodama:[81,80,120,80,6,7,98,'#ffe7d2','#d0b1a5'],
  komaa:[79,58,119,56,9.5,9.5,126,'#eee9d5','#aaa99b'],
  komaun:[79,83,123,83,11,11.5,119,'#ffebdd','#c4afa6'],
  monje:[103,56,132,58,10,7,94,'#ffdbb5','#f4ab96',1],
  neko:[83,66,124,67,11,11,113,'#ffb14c','#d98b29','#52484b','#282332'],
  raijin:[78,83,127,88,13,14,122,'#dbf4fb','#79aacb'],
  ryu:[73,84,131,83,11.7,15.7,138,'#cde698','#83bc75'],
  samurai:[79,82,106,82,7,8,84,'#ffe3ce','#ffc3a1'],
  tanuki:[77,78,115,78,7,8,112,'#4c352b','#271f26'],
  tengu:[72,78,118,77,8.5,11.5,126,'#fff2dd','#beb3b7'],
  zumian:[77,76,124,77,9,9,127,'#ffdfbd','#dd9072']
};
function rostro(g,img,pj,x,y,r,izq,der,inclina){
  const a=ojos[pj]||ojos.neko,escala=r*2/a[6];
  g.save();g.translate(x,y);g.rotate(inclina);g.scale(escala,escala);
  g.translate(-(a[0]+a[2])*.5,-(a[1]+a[3])*.5-r*.027/escala);
  g.drawImage(img,0,0,200,200);
  for(let j=0;j<2;j++){
    const u=j?der:izq;
    if(!u&&a[9]!==1)continue;
    const X=a[2*j],Y=a[2*j+1],rx=a[4],ry=a[5],tono=j&&a[10]?9:7;
    g.save();g.translate(X,Y);g.scale(rx,ry);
    if(a[9]===1){
      oval(g,0,0,1.14,1.1,banda(g,-1,2,a[7],a[8]));
      oval(g,0,0,.66,.91,'#452339',tinta,.09);
      oval(g,-.22,-.33,.21,.23,blanco);oval(g,.24,.28,.095,.105,oro);
    }
    if(u>0){
      // Dos bordes curvos que se encuentran. El último fotograma cubre el iris entero.
      const k=Math.min(1,u),c=banda(g,-1.1,2.2,a[tono],a[tono+1]);
      g.beginPath();g.ellipse(0,0,1.13,1.13,0,0,tau);g.clip();
      if(k>=.95){g.fillStyle=c;g.fillRect(-1.2,-1.2,2.4,2.4);}
      else{
        const at=-1.45+1.52*k;
        g.beginPath();g.moveTo(-1.2,-1.3);g.lineTo(-1.2,at+.32);
        g.quadraticCurveTo(0,at-.5,1.2,at+.32);g.lineTo(1.2,-1.3);pinta(g,c);
        const ab=1.4-1.12*k;
        g.beginPath();g.moveTo(-1.2,1.4);g.lineTo(-1.2,ab+.28);
        g.quadraticCurveTo(0,ab-.35,1.2,ab+.28);g.lineTo(1.2,1.4);pinta(g,c);
      }
      const z=.21-(1-k)*1.55;
      g.beginPath();g.moveTo(-.86,z);g.quadraticCurveTo(0,z-.67,.86,z);
      const oscuro=pj==='neko'&&j||pj==='tanuki'||pj==='inoshishi';
      if(oscuro)pinta(g,null,'#e59e69',.4);
      pinta(g,null,oscuro?'#100c21':'#301c32',.258);
      if(k>.88){g.beginPath();g.moveTo(-.54,z+.22);g.quadraticCurveTo(0,z-.05,.54,z+.22);pinta(g,null,'#ffffff77',.095);}
    }
    g.restore();
  }
  g.restore();
}
function flecha(g,x,y,r,ang,tono){
  g.save();g.translate(x,y);g.rotate(ang);g.scale(r,r);
  g.translate(-1.49,0);
  forma(g,[-.12,-.16,.1,-.16,.1,-.32,.46,0,.1,.32,.1,.16,-.12,.16,.02,0],tinta,oro,.045);
  forma(g,[.096,-.126,.19,-.13,.19,-.16,.364,0,.19,.16,.19,.13,.096,.126,.2,0],tono);
  g.restore();
}

const pos=[[.18,.50],[.50,.205],[.82,.50],[.50,.81]];
function teatro(cv,pl,m){
  const g=cv.getContext('2d'),base=lienzo(cv.width,cv.height),cara=lienzo(160,156);
  const w=cv.width,h=cv.height,d=Math.min(h,w),v=w<h;
  const tam=Math.min(h/1.46,w/1.25),fs=d*.043;
  const carga=pl.map((q,i)=>{
    const foto=new Image(),k=q.c?.pj||['neko','kappa','kitsune','kodama'][i];
    foto.src=m===3&&k==="hakuryu"?"img/fiesta/pj-cut/hakuryu-frente489.webp":G.FZK?.pjCut?.(k)||'img/fiesta/pj-cut/'+k+'.webp';return foto;
  });
  const gc=cara.getContext('2d');gc.save();mascara(gc,m);gc.restore();
  const fondo=base.getContext('2d');fondo.lineJoin='round';paisaje(fondo,w,h,m);
  if(m===0){
    const x=w/2,y=h*.34;
    forma(fondo,[x-tam*.41,y,x+tam*.41,y,w,h,0,h],banda(fondo,y,h-y,'#ffda8c','#be6748'));
    for(let i=1;i<10;i++){
      const k=i/10,W=tam*.41+(w/2-tam*.41)*k;
      forma(fondo,[x-W,y+h*.59*k,x+W,y+h*.59*k],null,'#95402f70',2);
    }
    for(let i=0;i<2;i++){
      const j=2*i-1;
      forma(fondo,[x+j*tam*.41,y,x+j*w/2,h],null,'#ab2939',10);
      for(let k=0;k<=5;k++){
        const a=k/5.6,X=x+j*(tam*.41+(w/2-tam*.41)*a),Y=y+a*h*.66;
        rect(fondo,X-4,Y-32,8,34,2,'#8b2943');linterna(fondo,X,Y-38,11,'#ed4868');
      }
    }
    puerta(fondo,x,y,tam*.82,h*.23);
  }
  if(m===2){
    for(let i=0;i<2;i++){
      const f=i?1:-1;
      forma(fondo,[w/2+f*w*.32,h*.27,w/2+f*w*.48,h*.86],null,oro,7);
    }
    rect(fondo,w*.024,h*.735,w*.952,h*.109,15,'#42264b',oro,3);
    for(let i=1;i<20;i++)rect(fondo,w*(.014+i*.048),h*.745,2,h*.089,0,'#bb7a7255');
  }
  function etiqueta(t,x,y,c,z=fs*.67,max=w*.22){
    const W=Math.min(max,Math.max(z*2,t.length*z*.61+z*.95));
    rect(g,x-W/2,y-z*.76,W,z*1.55,z*.65,tinta,c,2);texto(g,t,x,y,z,blanco,W-z*.4);
  }
  const quieto=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function onda(x,y,r,u,c,alto=1){
    if(u<0||u>=1||quieto)return;
    g.save();g.globalAlpha=(1-u)*.95;
    const R=r*(.54+u*.92);
    oval(g,x,y,R,R*alto,null,c,Math.max(1,d*.009*(1-u)));
    for(let i=0;i<7;i++){
      const a=tau*i/7+u*.36;
      estrella(g,x+Math.cos(a)*R*1.15,y+Math.sin(a)*R*alto*1.15,r*.14*(1-u),i%2?blanco:c);
    }
    g.restore();
  }
  function actor(p,x,y,H,oni=false,dir=0){
    const img=carga[p.i],c=color[p.i],r=H*.34;
    oval(g,x,y+2,r*1.12,r*.26,'#23112e88');
    oval(g,x,y,r,r*.24,c,blanco,2);
    const b=p.aire?Math.sin(p.aire/.54*pi)*H*.82:0;
    const a=p.accion&&m===0&&!p.aturdido;
    const salto=a?Math.abs(Math.sin(reloj*13))*H*.068:0;
    const paso=quieto?0:Math.sin(reloj*3.8+p.i);
    if(a&&!quieto)for(let j=0;j<3;j++){
      const u=(reloj*2.7+j*.333)%1;
      oval(g,x+Math.sin(6*j+reloj*3)*r*u,y+r*u*.33,r*.22*(1-u),r*.11*(1-u),'#ffe7a8aa');
    }
    if(p.aire)onda(x,y,H*.62,1-p.aire/.54,cielo,.24);
    if(p.brillo)onda(x,y-H*.47,H*.78,1-p.brillo/.68,p.gesto==='susto'?rojo:oro);
    g.save();g.translate(x,y-b-salto-H*.014*(1+paso));
    g.rotate(paso*(oni?.035:.016));
    if(p.aturdido)g.rotate(Math.sin(reloj*30)*.14);
    else g.rotate(a?Math.sin(reloj*13)*.065:dir*.05);
    if(img.naturalWidth){
      const W=H*img.naturalWidth/img.naturalHeight;
      g.drawImage(img,-W/2,-H,W,H);
    }else oval(g,0,-H*.56,r,r,c,tinta,4);
    if(oni){
      const giro=m===0&&p.cd>1.91?Math.min(1,(2.13-p.cd)*5):1;
      g.save();g.translate(0,-H*.677);g.scale(.2+.8*giro,1);
      g.drawImage(cara,-H*.53,-H*.56,H*1.06,H*1.04);
      g.restore();
    }
    g.restore();
    if(p.brillo>0)for(let i=0;i<5;i++){
      const b=reloj*2+i*tau/5;estrella(g,x+Math.sin(b)*H*.48,y-H*.52+Math.cos(b)*H*.49,5+2*Math.cos(b),oro);
    }
  }
  let reloj=0;
  function dibuja(s){
    reloj=s.t;g.drawImage(base,0,0);g.lineJoin='round';g.lineCap='round';
    for(let j=0;j<12;j++){
      const t=reloj*.052+j*.376,x=((j*31)%100)*w/100+Math.sin(t*12)*d*.026;
      oval(g,x,(t%1)*h,5,2,'#ffdfbaae');
    }
    const rey=s.ps[s.oni],fin=s.fase==='final',juego=s.fase==='jugar',destapa=s.fase==='mostrar';
    const tarjeta=s.fase==='papel'||s.fase==='ocultar';
    let aviso='',nota='',cuenta=Math.ceil(s.reloj),c=oro;
    const pie=(p,x,y,max)=>{
      const nombre=(window.KFJ?.en?'P':'J')+(p.i+1)+' '+p.nombre;
      etiqueta(nombre,x,y,color[p.i],fs*.6,max);
    };
    if(tarjeta){
      const p=s.ps[s.humanos[s.turno]],ver=s.ver&&s.fase==='papel';
      rect(g,0,0,w,h,0,'#150f35b8');
      rect(g,w*.5-d*.228,h*.5-d*.264,d*.456,d*.528,d*.038,banda(g,h*.25,d*.52,'#ffebae','#e4864a'),oro,5);
      rect(g,w*.5-d*.212,h*.5-d*.246,d*.424,d*.492,d*.036,ver?'#722945':'#273057',tinta,3);
      if(ver&&p.i===s.oni)g.drawImage(cara,w/2-d*.16,h/2-d*.203,d*.32,d*.31);
      else if(ver)linterna(g,w/2,h/2-d*.055,d*.082,'#ff7346');
      else{estrella(g,w/2,h/2,d*.108,oro);estrella(g,w/2,h/2,d*.058,'#fffada');}
      if(ver)texto(g,trad(p.i===s.oni?'Eres el oni':'Detective'),w/2,h/2+d*.166,fs,blanco,d*.39);
      aviso=s.fase==='ocultar'?trad('Papel oculto'):p.nombre+'  ·  '+trad('Solo tú miras');
      nota=trad(ver?(p.i===s.oni?'Guiña sin que te vean':'Acusa al ver un guiño'):'Mantén para ver tu papel. Los demás cierran los ojos.');
    }else if(m===0){
      const x=w/2,y=h*.356;
      const gira=s.senal||s.mirada||!juego;
      const H=d*.211;
      if(s.senal||s.mirada){
        const luz=s.senal?oro:rojo, u=s.senal?1-s.senal/.43:1-s.mirada/.78;
        forma(g,[x-tam*.19,y,x+tam*.19,y,w*.98,h*.916,w*.02,h*.916],s.senal?'#ffcd474d':'#fa20434d');
        onda(x,y-H*.57,H*.78,u,luz);
        for(const l of [-1,1]){
          const X=x+l*H*.78;
          oval(g,X,y-H*.55,H*.184,H*.184,tinta,luz,d*.006);
          if(s.mirada){
            oval(g,X,y-H*.55,H*.139,H*.076,blanco);
            oval(g,X,y-H*.55,H*.062,H*.062,tinta);
          }else texto(g,'!',X,y-H*.55,H*.235,luz);
        }
      }
      actor(rey,x,y,H,gira);
      if(!gira){
        // Vista de espaldas del capuchón con cuernos, lazo y nudo de cordón.
        g.save();g.translate(x,y-H*.66);g.scale(H,H);
        for(const l of [-1,1]){
          forma(g,[l*.12,-.27,l*.233,-.51,l*.302,-.18],oro,tinta,.027);
          forma(g,[l*.31,-.14,l*.48,-.18,l*.38,.05,l*.27,.1],'#ff6146',tinta,.023);
        }
        oval(g,0,0,.384,.366,banda(g,-.35,.7,'#ff9861','#cf2c39','#6d1843'),tinta,.026);
        rect(g,-.38,-.032,.76,.068,.028,oro,tinta,.018);
        for(const l of [-1,1]){
          forma(g,[0,0,l*.19,.31,l*.1,.26,l*.082,.341],oro,tinta,.012);
          oval(g,l*.099,-.025,.096,.064,'#ffc038',tinta,.014);
        }
        oval(g,0,0,.068,.076,blanco,tinta,.015);g.restore();
      }
      for(const p of s.ps)if(p!==rey){
        const u=1-p.y,X=x+(p.x-.5)*(tam*.84+(w*.94-tam*.84)*u);
        const Y=h*(.38+.463*u),z=d*(.154+.111*u);
        actor(p,X,Y,z);pie(p,X,Y+fs*.88,w/(s.m+.4));
      }
      aviso=trad(s.senal?'¡Suelta ya!':s.mirada?'¡Quietos!':'¡Corre!');
      c=s.mirada?rojo:s.senal?oro:cielo;
      nota=trad(rey.cd?'El oni recarga':'El oni puede mirar')+'  ·  '+cuenta+' s';
    }else if(m===2){
      const x=w*.5,Y=h*.284;
      actor(rey,x,Y,d*.178,true);
      // La guía usa la misma velocidad y el mismo rebote que la bola.
      let X=.5,vx=(rey.x-.5)*2.12*.69;
      for(let j=1;j<=12;j++){
        X+=vx*.074;
        if(X<.02||X>.98){X=limitar(X,.02,.98);vx*=-1;}
        const xx=w*(.5+(X-.5)*.94),yy=h*(.194+(.16+.69*j*.074)*.765);
        if(j<12)oval(g,xx,yy,d*.006,d*.006,rey.cd?'#fff3b765':oro);
        else oval(g,xx,yy,d*.053,d*.018,null,oro,d*.005);
      }
      for(const b of s.bolas){
        const X=w*(.5+(b.x-.5)*.94),y=h*(.194+b.y*.765);
        const dx=w*b.vx*.072,dy=h*.040;
        const nx=d*.034*dy/Math.hypot(dx,dy),ny=-d*.034*dx/Math.hypot(dx,dy);
        forma(g,[X-dx*2.8,y-dy*2.8,X+nx,y+ny,X-nx,y-ny],'#ffac6ca0');
        forma(g,[X-dx*2,y-dy*2,X+nx*.55,y+ny*.55,X-nx*.55,y-ny*.55],blanco);
        bola(g,X,y,d*.043,b.giro);
        if(b.rebote)onda(X,y,d*.092,1-b.rebote/.22,cielo);
      }
      for(const p of s.ps)if(p!==rey){
        const X=w*(.5+(p.x-.5)*.94),y=h*(.194+p.y*.765);
        actor(p,X,y,d*.184,false,p.dx);pie(p,limitar(X,w*.087,w*.913),y+fs*.91,w*.165);
      }
      aviso=trad('Impactos')+'  '+s.puntos+' / '+s.meta;
      nota=cuenta+' s  ·  '+trad('Salta al acercarse la bola');
    }else{
      const guino=m===3,centro=h*.507;
      const escalaX=w*(v?.86:.78),escalaY=Math.min(h*.98,w*1.28);
      const radio=d*(guino?v?.147:.135:v?.103:.107);
      if(!guino&&destapa&&rey.eleccion>=0){
        const u=Math.min(1,(s.t-s.cambio)*3.4),pt=pos[rey.eleccion];
        const x=w/2+(pt[0]-.5)*escalaX*1.22*u,y=centro+(pt[1]-.5)*escalaY*u;
        forma(g,[w/2,centro,x,y],null,'#fd835290',radio*.18);
        forma(g,[w/2,centro,x,y],null,oro,radio*.045);
        estrella(g,x,y,radio*.35,blanco);
      }
      for(let i=0;i<4;i++){
        const x=w/2+(pos[i][0]-.5)*escalaX*(guino?1:1.22);
        const y=guino?centro+(i===1?-1:i===3?1:0)*h*.216:centro+(pos[i][1]-.5)*escalaY;
        const p=guino?s.ps.find(q=>lugar(q.i,s.ps.length)===i):null;
        if(guino&&!p)continue;
        const golpe=!guino&&destapa&&rey.eleccion===i;
        const tono=guino?color[p.i]:[cielo,oro,rojo,'#c196ff'][i];
        const ang=(i-2)*pi/2;
        if(!guino)forma(g,[w/2,centro,x,y],null,'#ffd68a84',4);
        if(!p?.fuera)flecha(g,x,y,radio,ang,tono);
        if(guino){
          const k=p.i,esta=s.t-s.guino,dormido=p.fuera;
          const cerrar=(t,d)=>t<0||t>=d?0:Math.min(1,t/.065,(d-t)/.075);
          // No combinar el parpadeo involuntario con el guiño, ni dar una pista
          // mediante sonido, destello o cambio de color del marco.
          const gui=juego&&k===s.oni?cerrar(esta,.49):0;
          const par=dormido?1:juego&&!gui?cerrar(s.t-s.cambio-p.parpadeo,.212):0;
          const inclina=quieto?0:(dormido?.158:.039*Math.sin(3*s.t+k)-gui*.068);
          if(dormido)onda(x,y,radio*1.2,(s.t-s.cambio)*1.53,cielo);
          oval(g,x,y+radio*.042,radio*1.046,radio*1.046,tinta);
          oval(g,x,y,radio,radio,banda(g,y-radio,radio*2,blanco,'#dc8638',oro),tinta,d*.004);
          oval(g,x,y,radio*.938,radio*.938,banda(g,y-radio,2*radio,tinta,tono),tinta,d*.006);
          g.save();g.beginPath();g.arc(x,y,radio*.91,0,tau);g.clip();
          if(dormido)g.globalAlpha=.66;
          if(carga[k].naturalWidth)rostro(g,carga[k],p.pj,x,y,radio,par,gui||par,inclina);
          else G.FZ_GESTOS?.pintar?.(g,k,x,y,radio*2,tono,p.gesto);
          g.restore();
          if(dormido)texto(g,'Z',x+radio*.85,y-radio*.73,fs,cielo);
          if(fin&&k===s.oni)g.drawImage(cara,x+radio*.5,y-radio*1.21,radio*.76,radio*.74);
          pie(p,x,y+radio*.918,w*.245);
        }else{
          oval(g,x,y,radio,radio,golpe?'#b7283f':'#161e49',tono,golpe?7:3);
          if(golpe)onda(x,y,radio*1.16,(s.t-s.cambio-.17)*1.32,rojo);
          g.save();g.translate(x,y-radio*.65);
          if(!quieto)g.rotate(.088*Math.sin(i+reloj*3));
          linterna(g,0,radio*.51,radio*.49,tono);g.restore();
          const casa=destapa?s.ps.filter(q=>q!==rey&&q.eleccion===i):[];
          for(const [j,q] of casa.entries()){
            const u=quieto?1:limitar((s.t-s.cambio-j*.057)*4,0,1);
            actor(q,x+(j-(casa.length-1)/2)*radio*.85,y+radio*(.94-.3*Math.sin(u*pi)),radio*(.58+.65*u));
          }
        }
      }
      if(!guino)actor(rey,w/2,centro+d*.093,d*.19,true);
      else if(juego){
        const R=d*.043;
        oval(g,w/2,centro,R,R,tinta,oro,d*.004);
        texto(g,String(cuenta),w/2,centro,fs,oro);
      }
      aviso=guino?(destapa?s.ps[s.victima].nombre+'  ·  '+trad('Sueño'):trad('¿Quién guiñó el ojo?')):trad('Capturas')+'  '+s.puntos+' / '+s.meta;
      nota=guino?trad(destapa?'¡Atentos al próximo guiño!':'Elige una dirección y confirma'):
        trad('Noche')+' '+s.ronda+' / 5  ·  '+(destapa?'+'+s.aciertos:cuenta+' s');
    }
    if(s.fase==='inicio'){
      aviso=trad(nombres[m]);nota=trad('Prepárate')+'  '+cuenta;
    }
    if(fin){
      c=cielo;aviso=s.win===1?rey.nombre+'  ·  '+trad('¡Gana el oni!'):trad('¡Gana el equipo!');
      nota=m===3?trad('Oni')+'  ·  '+rey.nombre:trad('¡Festival de máscaras!');
      for(let j=0;j<34;j++)estrella(g,(j*121.4%100)*w/100,((j*.137+reloj*.35)%1)*h,4+(j%8),j%2?oro:cielo);
    }
    etiqueta(aviso,w*.5,h*.067,c,fs*1.08,w*.80);
    if(fin&&!quieto)for(let j=0;j<20;j++){
      const u=(s.t-s.cambio)*.74-j*.023;
      if(u>0&&u<1)estrella(g,w*(j%2?1-u*.25:u*.25),h*(.82-(1+j%5*.16)*u+u*u),d*.021*(1-u),j%2?oro:cielo);
    }
    etiqueta(nota,w*.5,h*.947,oro,fs*.686,w*.88);
    if(!tarjeta&&(m!==3||fin)){
      s.ps.forEach((p,i)=>{
        const x=w*(i%2?.945:.055),y=h*(i<2?.15:.85),D=Math.min(d*.092,w*.093);
        if(!G.FZ_GESTOS?.pintar?.(g,i,x,y,D,color[i],p.gesto)){
          oval(g,x,y,D*.41,D*.41,color[i],blanco,3);texto(g,String(i+1),x,y,fs*.8);
        }
      });
    }
  }
  return {dibuja,soltar(){cara.width=base.width=0;carga.length=0;}};
}
const limitar=(x,a,b)=>Math.max(a,Math.min(b,x));
A.teatro=teatro;
})();
