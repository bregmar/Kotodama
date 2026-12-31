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
const pos=[[.18,.50],[.50,.205],[.82,.50],[.50,.81]];
function teatro(cv,pl,m){
  const g=cv.getContext('2d'),base=lienzo(cv.width,cv.height),cara=lienzo(160,156);
  const w=cv.width,h=cv.height,d=Math.min(h,w),v=w<h;
  const tam=Math.min(h/1.46,w/1.25),fs=d*.043;
  const carga=pl.map((q,i)=>{
    const foto=new Image(),k=q.c?.pj||['neko','kappa','kitsune','kodama'][i];
    foto.src=G.FZK?.pjCut?.(k)||'img/fiesta/pj-cut/'+k+'.webp';return foto;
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
  function actor(p,x,y,H,oni=false,dir=0){
    const img=carga[p.i],c=color[p.i],r=H*.34;
    oval(g,x,y+2,r*1.12,r*.26,'#23112e88');
    oval(g,x,y,r,r*.24,c,blanco,2);
    const b=p.aire?Math.sin(p.aire/.54*pi)*H*.82:0;
    const a=p.accion&&m===0&&!p.aturdido;
    const salto=a?Math.abs(Math.sin(reloj*13))*H*.068:0;
    g.save();g.translate(x,y-b-salto);
    if(p.aturdido)g.rotate(Math.sin(reloj*30)*.14);
    else g.rotate(a?Math.sin(reloj*13)*.065:dir*.05);
    if(img.naturalWidth){
      const W=H*img.naturalWidth/img.naturalHeight;
      g.drawImage(img,-W/2,-H,W,H);
    }else oval(g,0,-H*.56,r,r,c,tinta,4);
    if(oni)g.drawImage(cara,-H*.49,-H*1.12,H*.98,H*.96);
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
      const H=d*.2;
      actor(rey,x,y,H,gira);
      if(!gira){
        oval(g,x,y-H*.65,H*.345,H*.34,'#40304c',oro,3);
        estrella(g,x,y-H*.65,H*.16,oro);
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
      actor(rey,x,Y,d*.165,true);
      const adelante=rey.x-.5;
      for(let j=0;j<6;j++)oval(g,x+w*adelante*j*.032,Y+j*h*.024,3,3,oro);
      for(const b of s.bolas){
        const X=w*(.5+(b.x-.5)*.94),y=h*(.194+b.y*.765);
        for(let i=4;i>0;i--)oval(g,X-i*w*b.vx*.014,y-i*h*.009,d*.007, d*.007,'#ffe5b28a');
        bola(g,X,y,d*.041,b.giro);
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
      const radio=d*(v?.094:.112);
      for(let i=0;i<4;i++){
        const x=w/2+(pos[i][0]-.5)*escalaX*1.22,y=centro+(pos[i][1]-.5)*escalaY;
        const p=guino?s.ps.find(q=>lugar(q.i,s.ps.length)===i):null;
        if(guino&&!p)continue;
        const golpe=!guino&&destapa&&rey.eleccion===i;
        const tono=guino?color[p.i]:[cielo,oro,rojo,'#c196ff'][i];
        const ang=(i-2)*pi/2,dx=Math.cos(ang),dy=Math.sin(ang);
        forma(g,[w/2,centro,x,y],null,'#ffd68a84',4);
        g.save();g.translate(x,y);g.rotate(ang);
        forma(g,[-radio-10,0,-radio-27,-10,-radio-27,10],tono);g.restore();
        if(guino){
          const k=p.i,esta=s.t-s.guino,guiña=juego&&k===s.oni&&esta>=0&&esta<.43;
          const dormido=p.fuera,par=juego&&s.t-s.cambio>=p.parpadeo&&s.t-s.cambio<p.parpadeo+.155;
          oval(g,x,y,radio,radio,dormido?'#282340':banda(g,y-radio,2*radio,oro,'#ffc47c'),tinta,5);
          oval(g,x,y,radio*.92,radio*.92,dormido?'#514764':'#fff5d6',tono,4);
          for(const lado of [-1,1]){
            const X=x+radio*.38*lado;
            if(par&&!guiña||guiña&&lado===1||dormido){
              g.beginPath();g.moveTo(X-radio*.217,y);g.quadraticCurveTo(X,y-radio*.19,X+radio*.217,y);
              pinta(g,null,tinta,radio*.075);
            }else{
              oval(g,X,y-radio*.056,radio*.16,radio*.254,tinta);
              oval(g,X-radio*.044,y-radio*.148,radio*.061,radio*.071,'white');
            }
            oval(g,x+radio*.61*lado,y+radio*.186,radio*.152,radio*.083,'#ff9690');
          }
          g.beginPath();g.moveTo(x-radio*.18,y+radio*.285);g.quadraticCurveTo(x,y+radio*.46,x+radio*.18,y+radio*.285);
          pinta(g,null,tinta,radio*.049);
          if(dormido)texto(g,'Z',x+radio*.85,y-radio*.73,fs,cielo);
          if(fin&&k===s.oni)g.drawImage(cara,x-radio*1.21,y-radio*1.28,radio*2.42,radio*2.36);
          pie(p,x,y+radio*.98,w*.236);
        }else{
          oval(g,x,y,radio,radio,golpe?'#b7283f':'#161e49',tono,golpe?7:3);
          linterna(g,x,y-radio*.14,radio*.52,tono);
          const casa=destapa?s.ps.filter(q=>q!==rey&&q.eleccion===i):[];
          for(const [j,q] of casa.entries())actor(q,x+(j-(casa.length-1)/2)*radio*.85,y+radio*.94,radio*1.23);
        }
      }
      if(!guino)actor(rey,w/2,centro+d*.093,d*.19,true);
      else if(juego)texto(g,String(cuenta),w/2,centro,fs*1.28,oro);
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
    etiqueta(nota,w*.5,h*.947,oro,fs*.686,w*.88);
    if(!tarjeta){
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
