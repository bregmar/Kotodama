// Patio de los faroles. Cada familia levanta la misma fortaleza en las
// cuatro pistas. Los fragmentos vuelan sólo dentro de la pista de su dueño.
(function(G){
'use strict';
const W=600,H=244,piso=209,x0=79,y0=166,g=382,vy=-269;
const limitar=(u,a=0,b=1)=>Math.max(a,Math.min(b,u));
const tintas=['#ff6672','#58c1ff','#ffd557','#54deaa'];
const objetivo=[316,355,291],viento=[0,-47,39],turno=7.2;
const alto=(t)=>y0+vy*t+.5*g*t*t;
const tiempo=y=>(-vy+Math.sqrt(vy*vy-2*g*(y0-y)))/g;
const fuerza=(x,a)=>{const t=tiempo(piso-10);return (x-x0)/t-a*t*.5;};
const pos=(v,a,t)=>x0+v*t+a*t*t*.5;
const punteria=(q,t)=>{
  // El barrido tiene la misma velocidad en ambas direcciones. El punto
  // más alto y el aterrizaje usan la misma parábola que el tiro.
  const va=(t*.37)%2;
  const u=va<=1?va:2-va;
  return 245+286*u;
};
const bandas=[];
const tablero=(r,i,cpu,azar=Math.random)=>{
  const piezas=[],x=objetivo[r],a=viento[r],polvo=[];
  function caja(u,y,w,h,tipo='madera'){
    const b={x:x+u,y:piso-y-h/2,w,h,tipo,base:[],roto:false};
    for(const s of piezas)if(Math.abs(b.y+h/2-s.y+s.h/2)<.01&&Math.abs(b.x-s.x)<(w+s.w)/2-1)b.base.push(s);
    piezas.push(b);
  }
  // Las bases y los pisos se declaran de abajo arriba. El alero se
  // desploma cuando pierde la última viga con la que estaba en contacto.
  for(const lado of [-1,1]){
    caja(lado*50,0,24,40);
    caja(lado*50,40,44,9,'teja');
    if(r!==1)caja(lado*50,49,22,27,'farol');
  }
  caja(0,0,28,40,'barril');
  caja(0,40,52,9,'teja');
  caja(0,49,25,28,'farol');
  if(r===1){
    caja(-50,49,22,42);
    caja(50,49,22,42);
    caja(0,91,136,12,'teja');
    caja(0,103,24,23,'farol');
  }else if(r===2){
    caja(0,77,59,10,'teja');
    caja(0,87,22,29,'farol');
  }
  // Señalar la lámpara más alta antes de probar la primera colisión.
  const foco=piezas.slice().reverse().find(b=>b.tipo==='farol'&&b.x===x);
  const d=tiempo(foco.y),v=(x-x0)/d-.5*a*d;
  const centro=pos(v,a,tiempo(piso-10)),error=[0,119,74,42][cpu]||0;
  const segundo=azar()<.23;
  const meta=limitar(centro+(azar()+azar()-1)*error*1.7,251,525);
  const plan=(segundo?2-(meta-245)/286:(meta-245)/286)/.37;
  const q={r,i,cpu,piezas,x,a,foco,polvo,centro,plan,azar,t:0,tiro:null,fin:false,
    puntos:0,cadena:0,impacto:0,choque:0,reducido:false};
  if(!bandas[r]){
    let izquierda=centro,derecha=centro;
    while(prever(q,izquierda-1).oro)izquierda--;
    while(prever(q,derecha+1).oro)derecha++;
    bandas[r]=[izquierda,derecha];
  }
  q.banda=bandas[r];return q;
};
// Primera colisión real con fachadas, tejados y suelo. Paso inferior a
// cuatro píxeles, incluso cuando iOS entrega cuadros de 50 ms.
function contacto(q,v,t){
  const x=pos(v,q.a,t),y=alto(t),radio=9;
  for(const b of q.piezas){
    if(b.roto)continue;
    const dx=Math.max(0,Math.abs(b.x-x)-b.w*.5),dy=Math.max(0,Math.abs(b.y-y)-b.h*.5);
    if(dx*dx+dy*dy<=radio*radio)return {x,y,b};
  }
  return y>=piso-radio?{x,y:piso-radio,b:null}:null;
}
function prever(q,x){
  const v=fuerza(x,q.a);
  for(let j=1;j<=190;j++){
    const t=j/120,h=contacto(q,v,t);
    if(h)return {...h,t,v,oro:h.b===q.foco && Math.abs(x-q.centro)<=31};
  }
}
const lanzar=(q,meta=punteria(q,q.t))=>{
  if(q.tiro||q.fin)return false;
  const curso=prever(q,meta);
  q.tiro={curso,t:0,x:x0,y:y0};
  q.meta=meta;
  return true;
};
function romper(q,b,foco){
  if(b.roto)return;
  b.roto=true;q.cadena++;
  q.puntos+=b===q.foco?5:b.tipo==='farol'?3:1;
  const s=b.tipo==='teja'?3:2;
  for(let j=0;j<s;j++){
    const x=b.x+b.w*((j+.5)/s-.5);
    q.polvo.push({x,y:b.y,vx:(x-foco.x)*1.45+q.azar()*62-31,
      vy:-95-q.azar()*115,w:b.w/s,h:b.h,ang:0,giro:(q.azar()-.5)*16,
      tipo:b.tipo,rebotes:0});
  }
}
function impacto(q,hit){
  q.impacto=q.t;q.choque=1;
  const radio=hit.oro?92:hit.b?.tipo==='barril'?71:41;
  for(const b of q.piezas){
    if(b===hit.b||Math.hypot(b.x-hit.x,b.y-hit.y)<radio)romper(q,b,hit);
  }
  q.derribo=0;
  if(!q.reducido){
    for(let i=0;i<(hit.oro?44:16);i++){
      const a=q.azar()*Math.PI*2,f=67+q.azar()*178;
      q.polvo.push({x:hit.x,y:hit.y,vx:f*Math.cos(a),vy:f*Math.sin(a)-104,
        w:3+q.azar()*4,h:3,ang:a,giro:11,tipo:'papel',color:['#fffbb9','#ffcf43','#83ffff','#fff','#ff5976'][i%5],rebotes:0});
    }
  }
}
function paso(q,dt){
  if(q.fin)return;
  q.t+=dt;
  if(!q.tiro){
    if(q.cpu&&q.t>=q.plan)lanzar(q,punteria(q,q.plan));
    else if(q.t>=turno)lanzar(q,punteria(q,turno));
    else return;
  }
  const b=q.tiro;
  b.t+=dt;
  if(!q.choque){
    const h=b.curso,t=Math.min(b.t,h.t);
    b.x=pos(h.v,q.a,t);b.y=alto(t);
    if(t===h.t){b.x=h.x;b.y=h.y;impacto(q,h);}
  }
  if(!q.choque)return;
  const f=q.t-q.impacto;
  // Un piso por pulso. La siguiente fila ve los apoyos del pulso anterior.
  if(q.derribo<4&&f>=(q.derribo+1)*.086){
    q.derribo++;
    const sueltas=q.piezas.filter(c=>!c.roto&&c.base.length&&c.base.every(z=>z.roto));
    for(const c of sueltas)romper(q,c,b.curso);
  }
  for(const p of q.polvo){
    if(p.rebotes>=3)continue;
    p.vy+=g*dt*1.42;p.x+=p.vx*dt;p.y+=p.vy*dt;p.ang+=p.giro*dt;
    if(p.y>piso-p.h/2&&p.vy>0){
      p.y=piso-p.h/2;p.vy*=-.35;p.vx*=.72;p.giro*=.5;p.rebotes++;
    }
  }
  q.fin=f>=1.57;
}
// ARTE. El paisaje se pinta una vez por ronda, con relieves independientes
// en las piezas móviles. No se descargan imágenes ni se rellena la caché.
const noche='#272045',oro='#ffd25e',crema='#fff1b2';
function el(c,x,y,w,h,color,a=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,2*Math.PI);c.fill();
}
function tr(c,color,...p){
  c.fillStyle=color;c.beginPath();c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.closePath();c.fill();
}
function rect(c,x,y,w,h,f,r=0){
  c.fillStyle=f;
  if(!r){c.fillRect(x,y,w,h);return;}
  c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
}
function txt(c,s,x,y,size,color='#fff',just='center'){
  c.textAlign=just;c.textBaseline='middle';c.font='950 '+size+'px system-ui';
  c.strokeStyle='#281835';c.lineJoin='round';c.lineWidth=4;c.strokeText(s,x,y);
  c.fillStyle=color;c.fillText(s,x,y);
}
function fondo(r){
  const can=document.createElement('canvas');can.width=W*2;can.height=H*2;
  const c=can.getContext('2d');c.scale(2,2);
  const grad=c.createLinearGradient(0,0,0,184);
  const pal=[['#336ec2','#9ce0ff','#ffe4b5'],['#7a478a','#ffa27f','#ffe491'],['#121e53','#3549a1','#ef9c92']][r];
  grad.addColorStop(0,pal[0]);grad.addColorStop(.73,pal[1]);grad.addColorStop(1,pal[2]);
  rect(c,0,0,W,H,grad);
  el(c,476,65,52,52,'#fff2a038');el(c,476,65,43,43,'#fff7bc4f');el(c,476,65,35,35,'#fff8c6');
  for(let i=0;i<21;i++)rect(c,(83*i+74)%560,28+(i*41)%110,31+15*(i%5),3+i%5,'#fff6cf55',5);
  tr(c,['#668dbb','#ad6883','#443d84'][r],182,175,239,144,300,89,331,86,409,148,508,181);
  tr(c,'#fff2d9',251,133,300,89,331,86,379,125,335,107,342,119,313,103,293,113,297,107);
  tr(c,'#47386948',322,87,331,86,409,148,356,143);
  for(let j=0;j<3;j++){
    for(let i=-1;i<=21;i++){
      const x=i*31,h=20+18*Math.sin(4*i+j*.7);
      el(c,x,164+18*j,41,18+h,['#616198','#3e4b79','#313956'][j]);
    }
  }
  rect(c,0,174,W,35,['#62b7c9','#db8071','#595098'][r]);
  for(let i=0;i<106;i++)rect(c,i*51%590,176+(29*i)%33,8+17*(i%3),1.6,i%2?'#fff6c790':'#47396662');
  for(const x of [49,530]){
    const n=x===49?2:4;
    rect(c,x-5,148-n*23,10,n*23+40,'#381d46');
    for(let i=0;i<n;i++){
      const w=39-i*4,y=154-23*i;
      rect(c,x-w*.57,y,w*1.14,27,'#593254');
      for(let j=-2;j<=2;j++)rect(c,x+j*6-2,y+5,4,10,'#ffd583');
      rect(c,x-w*.72,y+1,w*1.44,5,'#ea6851');
      tr(c,noche,x-w,y-4,x-w*.58,y-3,x-w*.15,y-15,x+w*.15,y-15,x+w*.58,y-3,x+w,y-4,x+w-6,y+3,x-w+6,y+3);
      rect(c,x-w,y-4,w*2,2,'#ffb264');
    }
  }
  for(const x of [0,600]){
    for(let i=0;i<21;i++){
      const a=i*5;
      el(c,x+Math.sin(a)*55,178+Math.cos(a)*17,31,18,'#35244c');
      el(c,x+Math.sin(a)*55,161+Math.cos(a)*17,20,12,r===2?'#b94770':'#fc9398');
      el(c,x+Math.sin(a)*55,154+Math.cos(a)*17,14,8,r===2?'#eb8e95':'#ffccae');
    }
  }
  rect(c,0,piso,W,H-piso,'#70324a');rect(c,0,piso,W,19,'#bc6341');rect(c,0,piso,W,5,'#ffd489');
  for(let x=0;x<W;x+=26)tr(c,'#782c39',x,piso,x+2,piso,x+7,piso+19,x+3,piso+19);
  for(let i=0;i<82;i++)rect(c,(i*137)%600,214+i*5%12,7+i%6,2,'#ffb65272');
  rect(c,0,228,W,4,'#f09c45');rect(c,0,233,W,4,'#362138');
  return can;
}
function pieza(c,b,meta=false){
  const {x,y,w,h,tipo}=b;
  c.save();c.translate(x,y);c.rotate(b.ang||0);
  if(tipo==='papel'){rect(c,-w/2,-h/2,w,h,b.color);c.restore();return;}
  const l=-w/2,t=-h/2;
  if(tipo==='farol'&&!b.rebotes&&w>19){
    el(c,0,0,21,22,meta?'#ffea793f':'#ff504441');
    rect(c,-8,t,16,h,noche,2);
    el(c,0,0,w*.61,h*.44,noche);
    el(c,0,0,w*.53,h*.39,meta?'#ffc12a':'#ec4c34');
    for(let j=-2;j<=2;j++)rect(c,-8,j*3.3,16,1,'#79274771');
    el(c,-3,-4,5,3,'#fffcba');
    if(meta){
      tr(c,'#fffebe',0,-8,2,-2,9,0,2,2,0,8,-2,2,-9,0,-2,-2);
      c.strokeStyle='#fff7b0';c.lineWidth=2;c.beginPath();c.arc(0,0,18,0,Math.PI*2);c.stroke();
    }
  }else if(tipo==='teja'){
    tr(c,noche,l-4,t-4,l+6,t,-l-6,t,-l+4,t-4,-l,-t,l,-t);
    rect(c,l,t,w,h*.47,'#416583');rect(c,l,-t-2,w,2,'#eca543');
    for(let i=l+2;i<-l;i+=6)el(c,i,t+2,2,2,'#80babd');
  }else{
    const f=tipo==='barril'?'#db3840':'#b25634';
    rect(c,l,t,w,h,noche,3);rect(c,l+1,t+1,w-3,h-3,f,2);
    rect(c,l+2,t+2,4,h-4,'#ffb064');rect(c,l+1,t+1,w-2,2,'#ffdf8d');
    for(const d of [-1,1])rect(c,l+1,d*h*.34-1,w-2,3,'#753347');
    if(tipo==='barril')el(c,0,0,w*.31,w*.31,oro);
    else if(w>14)tr(c,'#ef9944',l+3,t+6,l+7,t+6,-l-3,-t-6,-l-7,-t-6);
  }
  c.restore();
}
function tanuki(c,q){
  const y=181+(q.reducido?0:Math.sin(q.t*5)*1.4);
  el(c,42,208,35,4,'#23183369');
  el(c,33,192,15,16,'#774030');el(c,34,194,12,12,'#f7bb6b');
  for(const x of [24,44]){
    el(c,x,205,6,4,noche);el(c,x,y-17,8,8,noche);el(c,x,y-17,5,5,'#e99462');
  }
  el(c,35,y-6,21,18,noche);el(c,35,y-6,19,16,'#ad6037');
  el(c,36,y-2,18,10,'#ffe4af');
  for(const x of [28,45]){
    el(c,x,y-5,8,6,'#502a3c');el(c,x+2,y-5,3,4,'#17182f');el(c,x+3,y-7,1.6,1.5,'#fff');
  }
  el(c,38,y,3,2,noche);el(c,34,y-22,11,5,'#a4ce40',-.4);
  rect(c,19,y+8,29,6,tintas[q.i],4);
  const u=q.tiro?limitar(q.tiro.t*5):0;
  tr(c,'#48213b',43,206,63,164,91,206);
  tr(c,'#c85a35',51,202,64,170,83,202);
  c.save();c.translate(67,182);c.rotate(-.54-u*.61);
  rect(c,-33,-6,62,13,noche,5);rect(c,-33,-4,62,7,'#e79c44',2);
  el(c,18,-8,15,6,'#71394b');c.restore();
  rect(c,39,197,72,8,'#592946',4);
  for(const x of [50,93]){el(c,x,201,9,9,noche);el(c,x,201,6,6,'#b07545');el(c,x,201,2,2,oro);}
}
function embate(c,q){
  const b=q.tiro.curso,d=(q.t-q.impacto)/.57;
  if(d<1&&!q.reducido){
    const u=1-(1-d)**3;
    c.save();c.translate(b.x,b.y);c.globalAlpha=1-d;
    for(let i=0;i<17;i++){
      c.rotate(2*Math.PI/17);
      const a=(i%2?108:79)*u;
      tr(c,i%2?'#fffcec':'#ffe270',a*.57,0,a,-4,a+23,0,a,3);
    }
    c.beginPath();c.strokeStyle='#fff5c3';c.arc(0,0,76*u,0,Math.PI*2);c.lineWidth=9*(1-d);c.stroke();
    c.restore();
  }
  if(!q.reducido){
    c.save();c.globalAlpha=limitar((1.38-q.t+q.impacto)*3);
    for(const p of q.polvo)pieza(c,p);
    c.restore();
  }
  const x=limitar(b.x,205,435),y=74-8*limitar(d);
  txt(c,q.cadena?'+'+q.puntos:'¡Casi!',x,y,36,b.oro?oro:crema);
  if(q.cadena)txt(c,q.cadena+' '+(q.cadena===1?'pieza':'piezas'),x,y+30,21);
}
function dibujar(c,q,bg){
  const cur=q.tiro?.curso||prever(q,punteria(q,q.t));
  c.save();c.scale(c.canvas.width/W,c.canvas.height/H);
  const acercar=q.reducido||!q.tiro?0:limitar(q.tiro.t*.88)*(q.choque?limitar(1.57-q.t+q.impacto):1);
  const zoom=1+.063*acercar;
  c.save();
  c.translate((1-zoom)*163,(1-zoom)*144);c.scale(zoom,zoom);
  c.drawImage(bg,0,0,W,H);
  if(!q.reducido)for(let i=0;i<16;i++){
    const x=(W*2+19+i*47+q.t*(q.a||14))%W,y=48+((i*53+q.t*16)%148);
    el(c,x,y,3.4,1.9,i%2?'#ffd1d9':'#fff1dd',i+q.t*1.9);
  }
  tanuki(c,q);
  el(c,q.x,208,83,4,'#39183f66');
  for(const b of q.piezas)if(!b.roto)pieza(c,b,b===q.foco);
  if(!q.tiro){
    const y=q.foco.y-27-(q.reducido?0:Math.sin(q.t*5)*3);
    tr(c,noche,q.foco.x-12,y-5,q.foco.x+12,y-5,q.foco.x,y+10);
    tr(c,oro,q.foco.x-8,y-3,q.foco.x+8,y-3,q.foco.x,y+6);
  }
  if(!q.choque){
    const b=q.tiro;
    for(let j=1;j<26;j++){
      const t=b?b.t-.012*j:cur.t*j/26;
      if(t<=0)continue;
      const x=pos(cur.v,q.a,t),y=alto(t),r=b?8*(1-j/26):3.3;
      el(c,x,y,r+1.25,r+1.25,b?'#fff5bd7d':'#251747b3');
      el(c,x,y,r,r,b?tintas[q.i]:cur.oro?oro:crema);
    }
    if(!b){
      c.lineWidth=4;c.strokeStyle=cur.oro?'#eeff99':'#fff';c.beginPath();c.arc(cur.x,cur.y,13,0,Math.PI*2);c.stroke();
      for(let j=0;j<4;j++){
        c.save();c.translate(cur.x,cur.y);c.rotate(j*Math.PI*.5);
        rect(c,9,-2,10,4,cur.oro?'#1b6a4b':'#2a2241');c.restore();
      }
    }
    const x=b?.x??x0,y=b?.y??y0;
    el(c,x,y,12,12,noche);el(c,x,y,10,10,tintas[q.i]);
    c.save();c.translate(x,y);c.rotate(b?b.t*10:0);rect(c,-10,-2,20,4,crema);rect(c,-2,-10,4,20,crema);c.restore();
    el(c,x-3,y-4,3,2,'#fff');
  }else embate(c,q);
  c.restore();
  if(!q.tiro){
    const x=26,y=225;
    rect(c,x,y-6,286,13,'#25182e',6);
    rect(c,x+q.banda[0]-245,y-5,q.banda[1]-q.banda[0],10,'#ffe06e',4);
    const a=x+punteria(q,q.t)-245;
    el(c,a,y,10,10,noche);el(c,a,y,7,7,cur.oro?oro:'#fff');
  }
  if(!q.tiro&&q.a)txt(c,q.a<0?'‹‹ Viento':'Viento ››',139,130,18);
  c.restore();return cur;
}
function ejemplo(root){
  const slot=root.querySelector('.fz-mp-clip');
  if(!slot)return;
  slot.classList.remove('wait');
  const can=document.createElement('canvas');can.width=900;can.height=366;
  can.style.cssText='display:block;width:100%;height:auto';
  const pie=document.createElement('b');pie.style.cssText='color:#fff7b9;font:900 clamp(14px,2dvh,19px)/1.1 system-ui';
  slot.style.cssText='display:flex;flex-direction:column;justify-content:center;align-items:center;gap:5%;background:#21163d';
  slot.append(can,pie);
  const quieto=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const fondoDemo=fondo(0),c=can.getContext('2d');
  let q=tablero(0,0,0),antes=0;
  function dibuja(t){
    if(!root.isConnected)return;
    const dt=Math.min((t-antes)/1000,.05);
    antes=t;
    if(q.fin)q=tablero(0,0,0);
    if(quieto)q.t=(q.centro-245)/(286*.37);
    else if(!window.kPause?.paused){
      if(!q.tiro && punteria(q,q.t)>=q.centro)lanzar(q);
      paso(q,dt*(q.tiro?1:.69));
    }
    const h=dibujar(c,q,fondoDemo);
    const tip=q.choque?'¡Derribo en cadena!':q.tiro?'¡Va el disparo!':h.oro?'¡Pulsa ahora!':'Espera la luz dorada';
    if(tip!==pie.textContent)pie.textContent=tip;
    if(!quieto)requestAnimationFrame(dibuja);
  }
  requestAnimationFrame(dibuja);
}
const M={
  n:'El patio de los faroles',e:'庭', noFace:true,noFit:true,noDress:true,
  d:'Descubre el farol de oro y rompe más piezas en tres tiros.',
  how:()=> 'Espera la luz dorada y toca para lanzar.',
  run:partida
};
G.FZ_MINI.patio=M;
G.FZ_COMO['g:patio']=[M.d,'La mira se mueve sola. Pulsa {A} cuando la línea sea dorada.','Las piezas dan 1 punto, los faroles 3 y el de oro 5. Si cae un soporte, cae lo de arriba.'];
const clip=G.FZ_CLIP,previa=G.FZ_PREVIA,pista=G.FZ_PISTA;
G.FZ_CLIP=m=>m===M?'':clip?.(m);
G.FZ_PISTA=m=>m===M?{nivel:1,habilidad:'Puntería',consejo:'Espera el brillo del farol de oro.'}:pista?.(m);
if(previa)G.FZ_PREVIA=Object.assign((m,...args)=>{
  const o=previa(m,...args);
  if(m===M)ejemplo(o);
  return o;
},previa);

const estilo=`
.fpt-cielo{position:absolute;inset:0;z-index:4;pointer-events:none;background:radial-gradient(at 50% 57%,#584371,#241e41 70%,#140f2c);overflow:hidden;color:white}
.fpt-titulo{position:absolute;display:flex;justify-content:center;align-items:center;gap:.78em;top:calc(48px + env(safe-area-inset-top));left:0;right:0;font:900 clamp(14px,2.14vmin,22px)/1.15 system-ui;color:#fff3be}
.fpt-titulo b{background:linear-gradient(#ffc363,#f68c2e);padding:.17em .57em;border-radius:.7em;color:#441a35;box-shadow:0 3px 0 #8f3f3a}
.fpt-pista{position:absolute;box-sizing:border-box;border-radius:clamp(9px,2.8vmin,22px);overflow:hidden;box-shadow:0 0 0 3px var(--c),0 4px 0 3px #1d1737,0 9px 13px #130e2666}
.fpt-pista canvas{display:block;width:100%;height:100%}
.fpt-score,.fpt-cue{position:absolute;top:4%;display:flex;align-items:center;gap:.4em;color:#fff;white-space:nowrap;font:900 var(--tam)/1 system-ui;text-shadow:0 1px #160f38af}
.fpt-score{left:2.3%;max-width:61%;padding:.11em .6em .11em .1em;background:#1d143af2;border-radius:2em;border:2px solid var(--c)}
.fpt-score img{border-radius:50%;width:1.8em;height:1.8em;background:var(--c);object-fit:contain}
.fpt-score span{overflow:hidden;text-overflow:ellipsis;font-size:.83em}
.fpt-score b{color:#ffda67;font-size:1.16em;font-variant-numeric:tabular-nums}
.fpt-cue{right:2.4%;top:6%;background:#261937e8;border:1px solid #ffdfb7;border-radius:1em;padding:.27em .55em}
.fpt-cue[data-oro="1"]{background:#176550;color:#fff3c1;box-shadow:0 0 0 2px #f9ce50}
#fzov .fz-pads.fpt-mando .fz-pad.tap{position:absolute;min-width:0;min-height:0;zoom:1}
#fzov .fpt-mando .fz-pad.tap img:not(.fz-gl){width:60%;height:60%;filter:none}
#fzov .fpt-mando .fz-pad.tap>b{bottom:-.41em;padding:2px .51em;font-size:var(--tam)}
#fzov .fpt-mando .fz-pad.tap[data-oro="1"]{--bc:#13835c;outline:4px solid #fff7ab;outline-offset:2px}
#fzov .fpt-mando .fz-pad.tap[data-hecho="1"]{opacity:.67}
@media(max-height:478px){.fpt-titulo{top:calc(38px + env(safe-area-inset-top));font-size:13px}}
`;
function distribuir(area,salas){
  const n=salas.length,ancho=area.clientWidth,alto=area.clientHeight;
  const titulo=area.querySelector('.fpt-titulo');
  const cabeza=titulo.offsetTop+titulo.offsetHeight+10;
  const hueco=ancho<500?10:15;
  const altoUtil=alto-cabeza-15;
  const valor=k=>Math.min((ancho-hueco*(k+1))/k,(altoUtil-hueco*(Math.ceil(n/k)-1))/Math.ceil(n/k)*W/H);
  const cols=valor(2)>valor(1)?2:1,filas=Math.ceil(n/cols),w=Math.floor(valor(cols)),h=w*H/W;
  const origenX=(ancho-cols*w-(cols-1)*hueco)/2,origenY=cabeza+(altoUtil-filas*h-(filas-1)*hueco)/2;
  const tam=Math.max(11,Math.min(22,w/27));
  salas.forEach(({panel,boton},i)=>{
    const fila=Math.floor(i/cols),sola=(i===n-1&&n%cols===1);
    const x=sola?(ancho-w)/2:origenX+(i%cols)*(w+hueco),y=origenY+fila*(h+hueco);
    Object.assign(panel.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
    panel.style.setProperty('--tam',tam+'px');
    if(boton){
      const d=Math.max(48,Math.min(118,Math.floor(w*.175)));
      Object.assign(boton.style,{left:(x+w-d-12)+'px',top:(y+h-d-15)+'px',bottom:'auto',right:'auto',width:d+'px',height:d+'px'});
      boton.style.setProperty('--tam',Math.min(tam,Math.max(10,d*.18))+'px');
    }
  });
}
function montar(pl,ov,pads){
  const fichas=pl.map((p,i)=>{
    const panel=document.createElement('div');
    panel.className='fpt-pista';panel.style.setProperty('--c',tintas[i]);
    panel.innerHTML='<canvas width="844" height="344"></canvas><div class="fpt-score"><img alt=""><span></span><b>0</b></div><div class="fpt-cue"></div>';
    panel.querySelector('img').src=G.FZK.pjCut?.(p.c.pj)||G.FZK.img(p.c);
    panel.querySelector('span').textContent=p.name;
    ov.append(panel);
    const boton=p.kind==='human'?pads.shift():null;
    const cara=G.FZ_MEDALLON?.(panel.querySelector('img'),p.c.pj,p);
    return {panel,boton,cara,letra:boton?.querySelector('b'),ctx:panel.querySelector('canvas').getContext('2d'),
      cue:panel.querySelector('.fpt-cue'),puntos:panel.querySelector('b'),total:0};
  });
  return fichas;
}
function rotulo(f,q,h){
  const puntos=f.total+q.puntos;
  f.cara?.(q.choque?q.puntos>=5?'triunfo':q.puntos?'alegria':'pena':q.tiro?'susto':h.oro?'atento':'reposo');
  if(f.ultimo!==puntos){f.ultimo=puntos;f.puntos.textContent=puntos;}
  const texto=q.choque?q.puntos?'+'+q.puntos+' pts':'¡Casi!':q.tiro?'En vuelo':h.oro?'¡Ahora!':Math.ceil(turno-q.t)+' s';
  if(texto===f.ant)return;
  f.ant=texto;f.cue.textContent=texto;
  f.cue.dataset.oro=h.oro?'1':'0';
  if(f.boton){
    f.letra.textContent=q.tiro?'¡Listo!':h.oro?'¡Toca!':'Lanza';
    f.boton.dataset.oro=h.oro&&!q.tiro?'1':'0';
    f.boton.dataset.hecho=q.tiro?'1':'0';
  }
}
async function partida(ss){
  const {st,pl}=ss,C=G.FZK,F=G.FZM,n=pl.length,ov=document.getElementById('fzov');
  const sc=st.newScene('#653986','#ffc8a1','#ffcf85');
  st.setScene(sc);
  const antes=st.retoFiesta,caja=document.createElement('div');
  caja.className='fpt-cielo';
  caja.innerHTML='<style>'+estilo+'</style><div class="fpt-titulo"><b>1 / 3</b><span>Apunta al farol de oro</span></div>';
  ov.append(caja);
  st.retoFiesta=caja;
  const quieto=st.ahorro||st.rescate||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||localStorage.kFzCam==='0';
  let enJuego=false,cerrado=false,Q=[],fichas,pendiente;
  const atras=C.pads(pl,'tap',i=>{
    if(!enJuego||window.kPause?.paused||!Q[i]||Q[i].cpu)return;
    if(lanzar(Q[i])){
      C.tone(378,0,.16,'sine',.056,950);K.tacto?.buzz?.('game','down');
    }
  });
  const pads=ov.querySelector('.fz-pads:last-child');
  const limpiar=()=>{
    if(cerrado)return;
    cerrado=true;enJuego=false;st._fzGo=false;
    removeEventListener('resize',ajustar);
    atras();caja.remove();
    if(st.retoFiesta===caja)st.retoFiesta=antes;
    st.cierresMini?.delete(limpiar);
    pendiente?.();
  };
  const ajustar=()=>distribuir(caja,fichas);
  st.cierresMini?.add(limpiar);
  // Salir con el menú en mitad de una demolición también completa la promesa.
  const jugarHasta=fn=>new Promise((resolver,rechazar)=>{
    const terminar=()=>{
      const indice=st.upd.indexOf(cuadro);
      if(indice>=0)st.upd.splice(indice,1);
      pendiente=null;resolver();
    };
    function cuadro(t,dt){
      try{
        if(cerrado||st.dead||!caja.isConnected||fn(dt))terminar();
      }catch(error){rechazar(error);terminar();}
    }
    pendiente=terminar;st.upd.push(cuadro);
  });
  try{
    // Los medallones viven junto a su pista. Conservar la clase y el color
    // de la plaza permite reutilizar la pulsación de fiesta-live y gamepad.
    if(pads){pads.dataset.edges='1';pads.classList.add('fpt-mando');}
    fichas=montar(pl,caja,[...pads?.children||[]]);
    ajustar();addEventListener('resize',ajustar);
    const titulo=caja.querySelector('.fpt-titulo span'),numero=caja.querySelector('.fpt-titulo b');
    let reserva=0;
    for(let r=0;r<3&&!cerrado;r++){
      const bg=fondo(r);
      Q=pl.map((p,i)=>({...tablero(r,i,G.FZ_CPU(p)),reducido:quieto}));
      numero.textContent=(r+1)+' / 3';
      titulo.textContent=['Apunta al farol de oro','Viento de frente','Último tiro · Viento a favor'][r];
      Q.forEach((q,i)=>rotulo(fichas[i],q,dibujar(fichas[i].ctx,q,bg)));
      if(!r){
        const quitarSitios=G.FZ_UBICAR?.(caja,pl,()=>fichas.map(({panel},i)=>({
          x:100*(panel.offsetLeft+panel.offsetWidth*.2)/caja.clientWidth,
          y:100*(panel.offsetTop+panel.offsetHeight*.55)/caja.clientHeight,color:tintas[i]
        })));
        try{await C.countdown();}finally{quitarSitios?.();}
      }
      else{
        let pausa=0;
        await jugarHasta(dt=>(pausa+=dt)>.84);
      }
      if(st.dead||cerrado||!caja.isConnected)break;
      enJuego=st._fzGo=true;
      await jugarHasta(dt=>{
        reserva=Math.max(0,reserva-dt);
        let todos=true;
        for(const q of Q){
          if(q.fin)continue;
          const viejo=q.choque,antes=q.tiro;
          const n=Math.max(1,Math.ceil(dt*90));
          for(let j=0;j<n;j++)paso(q,dt/n);
          if(!antes&&q.tiro&&reserva===0){C.tone(328,0,.14,'sine',.028,690);reserva=.084;}
          const f=fichas[q.i],h=dibujar(f.ctx,q,bg);
          rotulo(f,q,h);
          if(!viejo&&q.choque){
            if(r===2){
              st.toma?.punto?.(q.i,'Último tiro',q.puntos>0?5:2);
              if(Q.every(j=>j.choque))st.toma?.cerrar?.(460);
            }
            if(!q.cpu||reserva===0){
              C.tone(h.oro?165:120,0,.18,'triangle',.112,56);
              K.noise?.(0,.17,.052,370);
              if(h.oro)C.tone(760,.08,.3,'sine',.05,1140);
              reserva=.13;
            }
            if(!q.cpu)K.tacto?.buzz?.('game','click');
          }
          if(!q.fin)todos=false;
        }
        return todos;
      });
      enJuego=st._fzGo=false;
      for(const q of Q)fichas[q.i].total+=q.puntos;
    }
    const orden=F.rankBy(n,i=>fichas[i].total);
    if(cerrado||st.dead)return orden;
    const ganan=F.primeros(orden);
    titulo.textContent=ganan.length>1?'¡Empate!':pl[orden[0]].name+' gana';
    for(const [i,f] of fichas.entries()){
      f.cue.textContent=ganan.includes(i)?'1.º':(1+fichas.filter(v=>v.total>f.total).length)+'.º';
      if(ganan.includes(i))f.panel.style.boxShadow='0 0 0 4px #ffe88d,0 0 27px #ffdb54';
      else f.panel.style.opacity='.75';
    }
    let aplauso=0;
    await jugarHasta(dt=>(aplauso+=dt)>1.32);
    if(st.dead||cerrado)return orden;
    // Volver al escenario 3D del festival para la cámara de los ganadores.
    F.floor(sc,0x9cc257,100);
    st.look(new THREE.Vector3(0,1,0),9,4);st.camP.copy(st.camT);
    if(G.FZ_FX2){
      const b=G.FZ_FX2.B();
      for(let i=-6;i<=6;i++){
        const x=i*1.46;
        b.add('box',x,1.45,-3,.12,3,.12,0x8b3037);
        b.add('box',x,2.9,-3,1.54,.14,.16,0x6d2931);
        b.add('cyl12',x+.67,2.4,-3,.59,.87,.59,i%2?0xffb935:0xf54539);
        for(const y of [1.97,2.86])b.add('cyl12',x+.67,y,-3,.39,.11,.39,0x242036);
        b.add('ico',x,.3,-3,2.2,1.4,1.6,i%2?0x518843:0x3b663b);
      }
      sc.add(b.mesh({cast:false}));
    }
    const reparto=await Promise.all(pl.map(p=>C.makeMon(p.c,1.65)));
    if(st.dead||cerrado)return orden;
    reparto.forEach((m,i)=>{
      m.position.set((i-(n-1)*.5)*1.9,0,ganan.includes(i) ? .55 : 0);
      sc.add(m);C.act(m,ganan.includes(i)?'cheer':'bow',1.34);
    });
    return orden;
  }finally{limpiar();}
}
})(K.games);
