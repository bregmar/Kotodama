// La máquina de Shibuya. Los retratos y las fichas se pintan en la misma
// cuadrícula de 48 px. El punto de apoyo permanece en (24,45) en cada pose.
(() => {
'use strict';
const F=K.games.FZ_PIXEL ||= {};
const tinta='#1a1338',negro='#221732',crema='#fff5d6',miel='#ffc345',oro='#fff79a',
  rojo='#db2948',fruta='#ff777b',cielo='#61f5ed',nieve='#fffaff',carbon='#392444';
const gamas={
  nieve:['#735490','#c4bddf','#f7f0ee',nieve],
  oro:['#953557','#e98529','#ffbd43','#fff097'],
  laca:['#712248','#bb2440','#ef3744','#ffab65'],
  verde:['#175369','#2a9762','#78dc74','#ddff8c'],
  azul:['#282853','#3a5294','#428fe9','#a7efff'],
  pelaje:['#5a2f50','#ad5341','#e88a42','#ffcf7d'],
  violeta:['#453068','#8642ae','#de6fac','#ffaacf'],
  hoja:['#0e5065','#248991','#61dcc2','#befad4'],
  piel:['#913c58','#d87763','#ffb68a','#ffe3ad'],
  gris:['#3e295f','#635697','#9391cd','#d7ccff'],
  negro:['#17152d','#2c2249','#423962','#786298']
};
const reparto={
  neko:['nieve','laca'],kitsune:['nieve','laca'],kappa:['verde','hoja'],tengu:['negro','laca'],
  ryu:['verde','oro'],hakuryu:['nieve','azul'],raijin:['laca','negro'],tanuki:['pelaje','verde'],
  komaun:['gris','azul'],komaa:['pelaje','laca'],inoshishi:['pelaje','nieve'],zumian:['piel','azul'],
  geisha:['piel','laca'],kodama:['nieve','verde'],grulla:['nieve','laca'],fenix:['oro','laca'],
  samurai:['piel','laca'],monje:['piel','oro'],buda:['oro','laca'],abuelo:['piel','azul'],
  mono:['pelaje','laca'],shafu:['piel','azul'],yukata:['piel','violeta']
};
const hojas=new Map();
function dibujo(pj,pose,f) {
  const cv=document.createElement('canvas');cv.width=48;cv.height=48;
  const g=cv.getContext('2d'),[base,vestido]=reparto[pj],p=gamas[base],v=gamas[vestido];
  const es=(...xs)=>xs.includes(pj),dragon=es('ryu','hakuryu'),ave=es('tengu','grulla','fenix'),
    leon=es('komaa','komaun'),orejas=es('neko','kitsune','inoshishi','tanuki'),hum=base==='piel'||pj==='buda',
    atento=pose==='atento',alivio=pose==='alivio',
    corre=pose==='correr',gana=pose==='ganar',cae=pose==='perder',salta=pose==='saltar',
    paso=corre?[0,2,3,0,-2,-3][f%6]:0,alza=gana||salta,
    alto=cae?3:corre?-(f%3?1:0):alza?-(f%3?2:1):[0,0,0,-1,-1,-1,0,0][f],
    y=(es('kodama')?21:19)+alto,x=24+(corre?1:0);
  function r(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
  function oval(x,y,w,h,c){
    g.fillStyle=c;
    for(let j=-h;j<=h;j++){
      const z=Math.round(w*Math.sqrt(1-j*j/(h+.25)**2));
      g.fillRect(x-z,y+j,z*2+1,1);
    }
  }
  // Línea escalonada y polígonos sin suavizado. Los contornos y la luz
  // permanecen nítidos incluso en las alas o el casco de cuatro colores.
  function linea(x,y,a,b,c,h=1){
    const n=Math.max(Math.abs(a-x),Math.abs(b-y),1);
    for(let i=0;i<=n;i++)r(Math.round(x+i*(a-x)/n),Math.round(y+i*(b-y)/n),h,h,c);
  }
  function pol(c,...pts){
    const h=pts.map(q=>q[1]);
    for(let t=Math.min(...h);t<=Math.max(...h);t++){
      const a=[];
      pts.forEach(([x,y],i)=>{
        const [u,w]=pts[(i+1)%pts.length];
        if(t>=Math.min(y,w)&&t<Math.max(y,w))a.push(Math.round(x+(u-x)*(t-y)/(w-y)));
      });
      a.sort((a,b)=>a-b);
      for(let j=0;j<a.length-1;j+=2)r(a[j],t,1+a[j+1]-a[j],1,c);
    }
  }
  function forma(x,y,w,h,m){
    oval(x,y,w,h,tinta);
    oval(x,y,w-1,h-1,m[0]);oval(x,y-1,w-1,h-2,m[1]);
    oval(x-1,y-2,w-2,h-3,m[2]);r(x-w+4,y-h+2,Math.max(1,w>>1),1,m[3]);
  }
  const colita=[0,1,2,2,1,0,-1,-1][f],cadera=34+alto;
  if(dragon||leon||orejas||pj==='mono'){
    for(let k=0;k<(es('kitsune','neko')?2:1);k++){
      const z=26+colita+7*k;
      for(let j=0;j<9;j++){
        const m=k?gamas.pelaje:p,ancho=es('kitsune','tanuki')?4:3;
        const a=16-j,b=Math.round(36-(36-z)*(j/8)**2);
        oval(a,b,ancho,ancho,tinta);oval(a,b,ancho-1,ancho-1,j>6?crema:pj==='tanuki'&&j%4>=2?negro:m[1]);
        r(a-1,b-1,2,1,m[3]);
      }
    }
  }
  if(es('grulla','fenix','tengu')){
    for(const d of [-1,1]){
      const alto=alza?15:24+colita;
      for(let j=0;j<3;j++){
        pol(tinta,[x+10*d,34],[x+22*d,alto+j*5],[x+16*d,38],[x+8*d,39]);
        pol(es('fenix')?[rojo,miel,oro][j]:p[j+1],[x+10*d,34],[x+21*d,alto+j*5+2],[x+15*d,37],[x+9*d,38]);
      }
    }
  }
  if(pj==='raijin')for(let k=-3;k<=3;k++){
    const u=x+Math.round(18*Math.sin(k*.69)),z=y-Math.round(14*Math.cos(k*.69));
    oval(u,z,5,5,tinta);oval(u,z,4,4,miel);oval(u,z,3,3,crema);oval(u,z,2,2,rojo);r(u,z-1,1,2,oro);
  }
  for(const d of [-1,1]){
    const fx=x+d*(5+(salta?2:0))+paso*d,fy=42-(corre&&paso*d<0?3:alza&&d>0?2:0);
    linea(x+d*4-2,cadera,fx-2,fy-2,tinta,5);
    oval(fx,fy,5,3,tinta);oval(fx,fy-1,4,2,hum?v[0]:p[1]);
    r(fx-3,fy-2,5,2,hum?v[2]:p[2]);r(fx-3,fy+1,7,1,hum?miel:p[3]);
  }
  const w=pj==='zumian'?13:pj==='kodama'?8:10;
  forma(x,cadera-1,w,9,hum&&pj!=='zumian'?v:p);
  if(hum&&pj!=='zumian'){
    linea(x-5,cadera-5,x+2,cadera+2,negro,3);
    linea(x+5,cadera-6,x-3,cadera+2,crema,2);
    r(x-9,cadera+1,19,3,tinta);r(x-8,cadera+1,17,2,miel);r(x-1,cadera+1,3,2,oro);
  }else if(pj==='zumian'){
    r(x-11,cadera+2,23,4,v[0]);r(x-11,cadera+2,21,2,v[2]);r(x-3,cadera+2,7,5,v[1]);r(x-2,cadera+2,5,1,oro);
    r(x,cadera-1,2,1,p[0]);
  }else{
    oval(x,cadera,5,5,es('kappa','ryu')?oro:crema);
    r(x-7,cadera-4,15,3,v[0]);r(x-6,cadera-4,12,1,v[2]);
    oval(x+1,cadera-2,2,2,negro);oval(x+1,cadera-2,1,1,miel);r(x,cadera-3,1,1,oro);
  }
  if(pj==='samurai'){
    linea(x-10,cadera+3,x+18,cadera-2,tinta,3);
    linea(x+2,cadera+1,x+19,cadera-3,cielo);r(x+9,cadera-2,2,5,miel);
  }
  for(const d of [-1,1]){
    const levanta=alza&&(d===1||gana&&f%4<2);
    const u=x+d*(w+1+(levanta?3:0))-paso*d,z=cadera+(levanta?-10+colita:cae?5:1+d*paso);
    linea(x+7*d-3,cadera-5,u-3,z-3,tinta,7);
    linea(x+7*d-2,cadera-4,u-2,z-2,v[1],5);
    oval(u,z,3,3,tinta);oval(u,z,2,2,p[1]);r(u-1,z-2,3,2,p[3]);
  }
  const W=es('kodama','kappa')?14:pj==='grulla'?10:13;
  if(leon||es('raijin','buda','geisha','yukata','abuelo','ryu','hakuryu')){
    const m=es('geisha','yukata')?gamas.negro:dragon?gamas.oro:pj==='abuelo'?gamas.nieve:p;
    for(let j=0;j<14;j++){
      const a=2*Math.PI*j/14,u=x+Math.round(12*Math.cos(a)),z=y+Math.round(10*Math.sin(a))-1;
      forma(u,z,4,5,m);if(leon||pj==='buda')r(u-2,z,3,1,m[0]);
    }
  }
  for(const d of [-1,1]){
    if(orejas){
      const u=x+12*d,z=y-16+(d===1&&f===4?2:0);
      if(pj==='tanuki')forma(u,y-8,5,5,p);
      else{
        pol(tinta,[x+d*3,y-9],[u,z],[u+d*2,y+1]);
        pol(p[1],[x+d*5,y-9],[u,z+2],[u+d,y]);
        pol(fruta,[x+d*7,y-8],[u,z+4],[u,y-3]);
      }
    }
    if(es('mono','buda','monje','zumian','abuelo'))forma(x+11*d,y+1,4,5,p);
    if(dragon||pj==='raijin'){
      linea(x+d*7-1,y-8,x+d*10-1,y-16,tinta,4);
      linea(x+d*7,y-8,x+d*10,y-15,miel,2);
      if(dragon){linea(x+d*8,y-10,x+d*14,y-14,miel,2);r(x+d*10,y-15,2,2,oro);}
    }
  }
  forma(x,y,W,11,p);
  if(pj==='neko'){
    pol(gamas.pelaje[2],[x-11,y-6],[x-8,y-9],[x-1,y-10],[x-4,y-4],[x-12,y]);
    pol(negro,[x+1,y-10],[x+8,y-8],[x+12,y-5],[x+11,y+1],[x+6,y-3]);
  }
  if(pj==='samurai'||pj==='shafu'){
    oval(x,y-6,13,7,tinta);oval(x,y-7,12,5,v[0]);oval(x-2,y-8,10,3,v[2]);
    r(x-14,y-6,29,4,tinta);r(x-13,y-6,27,2,v[2]);r(x-11,y-6,20,1,fruta);
    for(const d of [-1,1]){
      if(pj==='samurai'){
        linea(x,y-8,x+8*d,y-14,tinta,4);linea(x,y-8,x+8*d,y-14,miel,3);linea(x,y-8,x+8*d,y-14,oro);
      }
      r(x+d*12-2,y-4,5,9,tinta);
      for(let j=0;j<3;j++)r(x+12*d-1,y-4+3*j,3,2,v[2]);
    }
    oval(x,y-8,3,3,tinta);oval(x,y-8,2,2,miel);
  }
  if(pj==='kodama'){
    linea(x,y-9,x-1,y-14,gamas.verde[0],2);
    for(const d of [-1,1])forma(x+d*4,y-15+colita,5,4,gamas.verde);
  }
  if(es('kappa','tengu','grulla')){
    oval(x,y-10,8,3,tinta);oval(x,y-11,7,2,pj==='kappa'?oro:rojo);
    oval(x,y-11,5,1,pj==='kappa'?cielo:fruta);
  }
  if(pj==='fenix')for(const d of [-1,0,1]){
    pol(rojo,[x-5+d*3,y-8],[x+1+d*7,y-16+Math.abs(d)*2],[x+4+d*2,y-6]);
    r(x+d*4,y-11,2,3,miel);
  }
  if(es('geisha','yukata','zumian')){
    oval(x,y-11,5,4,negro);r(x-4,y-10,9,1,pj==='zumian'?cielo:miel);
    for(const d of [-1,1])oval(x+5*d,y-7,6,4,negro);
    if(pj!=='zumian'){
      for(let j=0;j<5;j++)oval(x-9+Math.round(3*Math.cos(j*1.257)),y-7+Math.round(3*Math.sin(j*1.257)),2,2,fruta);
      oval(x-9,y-7,1,1,oro);
    }
  }
  if(pj==='monje')r(x-5,y-8,7,1,crema);
  if(pj==='buda')oval(x+1,y-6,1,1,oro);
  if(pj==='abuelo')oval(x,y+7,8,6,crema);
  if(pj==='mono')oval(x,y+2,10,7,crema);
  if(!hum&&!ave&&!es('kodama','kappa'))oval(x+1,y+5,8,4,crema);
  for(const d of [-1,1]){
    const u=x+1+d*5;
    if(pj==='tanuki'||pj==='tengu')oval(u,y,5,4,pj==='tanuki'||cae?carbon:nieve);
    if(es('kitsune','ryu','inoshishi','komaun'))linea(u-2*d,y-4,u+2*d,y-6,pj==='kitsune'?rojo:tinta,2);
    if(pj==='kitsune')linea(u+4*d,y+1,u+6*d,y-1,rojo);
    if(atento){
      oval(u,y+1,3,3,tinta);r(u-1,y+2,3,2,'#4878a1');
      r(u-2,y-1,2,2,nieve);r(u+1,y+1,1,1,nieve);
      linea(u-2*d,y-3,u+2*d,y-5,pj==='tengu'?crema:tinta,2);
    }else if(cae && es('kappa','kodama','grulla','mono','komaa','zumian')){
      oval(u,y+1,4,4,tinta);oval(u,y+1,3,3,nieve);
      r(u-1,y-1,2,2,tinta);
    }else if(cae && es('raijin','inoshishi','samurai','komaun','ryu','hakuryu')){
      pol(tinta,[u-4*d,y-1],[u+4*d,y-5],[u+3*d,y+3],[u-3*d,y+3]);
      pol(nieve,[u-2*d,y],[u+2*d,y-3],[u+2*d,y+2],[u-2*d,y+2]);
    }else if(cae&&pj==='tengu'){
      linea(u-3,y,u,y+2,crema,2);linea(u,y+2,u+3,y,crema,2);
      linea(u-d*2,y-5,u+d*2,y-3,negro,2);
    }else if(alivio||gana||cae||f===7){r(u-2,y+1,5,1,tinta);if(f!==7)r(u-1,y+(gana||alivio?0:2),3,1,tinta);}
    else{
      oval(u,y+1,2,pj==='zumian'?1:3,tinta);r(u-1,y+2,3,1,es('neko','tengu','kodama')?'#336abb':'#873952');r(u-1,y-1,2,2,nieve);
    }
    r(u+3*d-1,y+4,3,1,cae?cielo:fruta);
    if(alivio||gana)r(u+3*d-1,y+5,3,1,fruta);
    if(cae&&d===1&&es('neko','kitsune','geisha','tanuki','yukata','shafu')){
      r(u+3,y+2,1,2,cielo);r(u+2,y+4,3,3,tinta);r(u+2,y+4,2,2,cielo);r(u+2,y+4,1,1,nieve);
    }
    if(cae&&es('fenix','monje','buda','abuelo')){
      r(u-1,y+2,3,4,cielo);r(u-1,y+2,1,3,nieve);
    }
  }
  if(ave||pj==='kappa'){
    oval(x+1,y+5,4,2,tinta);oval(x+1,y+5,3,1,miel);r(x,y+4,3,1,oro);
  }else if(pj==='inoshishi'){
    oval(x,y+5,5,3,carbon);oval(x,y+5,4,2,fruta);
    for(const d of [-1,1]){r(x+2*d,y+4,1,2,tinta);r(x+d*6,y+4,2,3,nieve);}
  }else if(atento){oval(x+1,y+6,1,2,negro);}
  else if(alivio){r(x-1,y+6,5,1,tinta);r(x-2,y+5,1,1,tinta);r(x+4,y+5,1,1,tinta);}
  else if(gana||pj==='komaa'||pj==='kodama'){oval(x+1,y+5,2,2,negro);r(x,y+6,3,1,fruta);}
  else{if(!hum)r(x,y+3,3,2,tinta);r(x,y+6,3,1,carbon);r(x+3,y+(cae?7:5),1,1,carbon);}
  return cv;
}
F.reparto=Object.keys(reparto);
F.pintar=(ctx,pj,x,y,alto=48,pose='idle',tiempo=0,d=1)=>{
  if(!Object.hasOwnProperty.call(reparto,pj))pj='tanuki';
  const n=pose==='correr'?6:8,f=Math.floor(tiempo*(pose==='correr'?12:4))%n;
  const clave=pj+'/'+pose+'/'+f;
  if(!hojas.has(clave)){
    if(hojas.size>=180){
      const k=hojas.keys().next().value;
      hojas.get(k).width=0;hojas.delete(k);
    }
    hojas.set(clave,dibujo(pj,pose,f));
  }
  const s=alto/44;
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(Math.round(x*2)/2,Math.round(y*2)/2);
  ctx.scale(d<0?-s:s,s);ctx.drawImage(hojas.get(clave),-24,-45);ctx.restore();
};
F.limpiar=()=>{for(const h of hojas.values())h.width=0;hojas.clear();};
})();
