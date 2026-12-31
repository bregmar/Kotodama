// El dōjō de los abanicos. Una pasada, una estrella por plaza. La ventana
// de acierto se evalúa al pulsar y no depende de la duración del dibujo.
(() => {
'use strict';
const G=K.games,tau=Math.PI*2,total=14,fijo=1/120;
const tintas=['#ff586f','#52caff','#ffd458','#5ff7be'],sombra=['#bd1a46','#264aa9','#c3651e','#107565'];
const tinta='#180f36',crema='#fff9da',oro='#ffc751';
const limitar=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const curva=u=>u*u*(3-2*u);
const duracion=n=>n<4?1.97:n<10?1.73:1.53;
const premio=n=>n===4||n===9||n===13;
function iniciar(pl,equipos=null,semilla=23){
  return {ronda:0,t:0,hora:0,impactos:[],equipos,fin:false,eco:[false,false],
    pl:pl.map((q,i)=>({i,nombre:q.name,nivel:G.FZ_CPU?.(q)??(q.kind==='cpu'?1+(q.lvl??1):0),
      grupo:equipos?.findIndex(ids=>ids.includes(i))??-1,
      semilla:(semilla+Math.imul(i+1,83077))>>>0,puntos:0,lanzo:false,tiro:null,
      rotulo:'',nota:0,racha:0,preparado:-1,soltar:0}))};
}
function info(s){
  const u=s.t/duracion(s.ronda),doble=premio(s.ronda);
  // Cada pasada arranca desde un lateral diferente. La velocidad cambia,
  // pero la trayectoria nunca invierte el sentido dentro de la diana.
  const centro=[.5,.45,.55,.47,.52,.56,.46][s.ronda%7];
  const dist=(u-centro)*462*(s.ronda%2?-1:1);
  const x=320+dist,y=165+Math.sin(dist*.017)*14;
  const d=Math.abs(dist),valor=d<=25?3:d<=67?1:0;
  return {u,x,y,d,centro,valor,doble};
}
function lanzar(s,p,sonar){
  if(s.fin||p.lanzo)return;
  const q=info(s),valor=q.valor*(q.doble?2:1);
  p.lanzo=true;
  p.tiro={x:q.x,y:q.y,valor,t:0,central:q.valor===3};
  sonar?.(p,'tirar');
}
function resolver(s,p,sonar){
  const f=p.tiro;
  f.impacto=true;
  p.puntos+=f.valor;
  p.racha=f.central?p.racha+1:0;
  p.rotulo=f.valor?'+'+f.valor:'Fuera';
  p.nota=.88;
  if(p.racha===3){
    p.puntos+=2;p.racha=0;p.rotulo+='  +2';
  }
  if(s.equipos&&f.valor&&p.grupo>=0){
    const ids=s.equipos[p.grupo];
    if(ids.length===2&&!s.eco[p.grupo]&&ids.every(i=>s.pl[i].tiro?.impacto&&s.pl[i].tiro.valor)){
      s.eco[p.grupo]=true;
      for(const i of ids){
        const aliado=s.pl[i];aliado.puntos++;aliado.nota=.84;
        aliado.rotulo+=' · Dúo +1';
      }
    }
  }
  sonar?.(p,f.valor?'bien':'fuera');
}
function avanzar(s,sonar){
  if(s.fin)return;
  s.hora+=fijo;s.t+=fijo;
  const vista=info(s);
  for(const p of s.pl){
    p.nota=Math.max(0,p.nota-fijo);
    if(p.nivel&&!p.lanzo){
      if(p.preparado!==s.ronda){
        p.preparado=s.ronda;
        const azar=()=>((p.semilla=(Math.imul(p.semilla,1664525)+1013904223)>>>0)/4294967296);
        const error=[.28,.18,.103][p.nivel-1];
        p.soltar=vista.centro+(azar()*2-1)*error;
      }
      if(vista.u>=p.soltar)lanzar(s,p,sonar);
    }
    if(p.tiro){
      p.tiro.t+=fijo;
      if(!p.tiro.impacto&&p.tiro.t>=.185)resolver(s,p,sonar);
    }
  }
  if(s.t<duracion(s.ronda))return;
  for(const p of s.pl){
    if(p.tiro&&!p.tiro.impacto)resolver(s,p,sonar);
  }
  // Mantener visibles los dos impactos hasta liquidar el último tiro.
  for(const p of s.pl){
    if(!p.lanzo)p.racha=0;
    p.tiro=null;p.lanzo=false;
  }
  if(s.ronda+1===total){s.fin=true;return;}
  s.t-=duracion(s.ronda);s.ronda++;s.eco.fill(false);
}
function resultado(s){
  if(s.equipos){
    const puntos=s.equipos.map(ids=>ids.reduce((v,i)=>v+s.pl[i].puntos,0));
    return {win:puntos[0]===puntos[1]?-1:puntos[0]>puntos[1]?0:1,puntos};
  }
  const o=s.pl.map(p=>p.i).sort((i,j)=>s.pl[j].puntos-s.pl[i].puntos);
  o.sc=o.map(i=>s.pl[i].puntos);
  return o;
}
function pincel(g){
  const oval=(x,y,a,b,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,tau);g.fill();};
  const forma=(c,...pts)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill();};
  const raya=(c,n,...pts)=>{g.strokeStyle=c;g.lineWidth=n;g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.stroke();};
  const texto=(t,x,y,k,c=crema,alinear='center',ancho=420)=>{
    g.font='900 '+k+'px "Baloo 2", system-ui,sans-serif';g.textAlign=alinear;g.textBaseline='middle';
    g.lineJoin='round';g.lineWidth=k*.17;g.strokeStyle=tinta;g.strokeText(t,x,y,ancho);
    g.fillStyle=c;g.fillText(t,x,y,ancho);
  };
  const caja=(x,y,w,h,r,c)=>{
    g.fillStyle=c;g.beginPath();
    g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);
    g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.fill();
  };
  return {oval,forma,raya,texto,caja};
}
// Fondo fijo y dos tipos de abanico. Los tres se rasterizan una vez.
function lienzo(w,h){
  const c=document.createElement('canvas');
  c.width=w*2;c.height=h*2;
  const g=c.getContext('2d');g.scale(2,2);
  return {c,g,...pincel(g)};
}
function dojo(){
  const {c,g,oval,raya,forma,caja}=lienzo(640,360);
  const luz=g.createLinearGradient(0,0,0,310);
  luz.addColorStop(0,'#271357');luz.addColorStop(.6,'#6f558c');luz.addColorStop(.92,'#ffab86');
  g.fillStyle=luz;g.fillRect(0,0,640,360);
  for(let k=0;k<110;k++)oval(k*117%640,17+k*37%137,.9,.87,'#ffe7e0ac');
  for(const r of [65,56,46,39])oval(431,103,r,r,r===39?'#ffedb9':'#ffddb925');
  // La luna del puerto ilumina el alero y su reflejo sobre el canal.
  oval(443,95,29,27,'#ffe0ad');
  for(let j=0;j<3;j++){
    const v=62+j*22;
    raya('#ffd3c772',1.2,270,v,350,v,359,v-5,406,v-5);
    raya('#ffefc982',1.7,401,v+8,487,v+8);
  }
  for(let i=0;i<9;i++)oval(30+i*83,133+i*43%65,73,5,'#fb8ca65a');
  for(let j=0;j<3;j++){
    g.beginPath();g.moveTo(0,360);
    for(let i=0;i<=660;i+=11)g.lineTo(i,175+34*j+10*Math.sin(i*.032+j)+17*Math.cos(i*.057+j));
    g.lineTo(640,360);g.closePath();g.fillStyle=['#584578','#403168','#28214d'][j];g.fill();
  }
  // Pagoda a contraluz. El perfil de cada tejado sigue la curvatura
  // de las tejas, con un único filo iluminado al oeste.
  g.save();g.translate(394,97);
  raya('#381c49',2,0,-29,0,127);
  for(let k=0;k<5;k++)raya('#f49652',1.6,-3-k*.5,-21+k*4,3+k*.5,-21+k*4);
  for(let j=3;j>=0;j--){
    const v=j*24,w=22+6*j;
    caja(-w*.65,v+9,w*1.3,30,0,'#341a44');
    for(let i=-2;i<=2;i++)caja(i*w*.24-2,v+19,4,8,0,i%2?'#c0605c':'#ffbe68');
    forma('#241538',0,v-5,w*.65,v+7,w,v+6,w-5,v+13,w*.5,v+17,-w*.5,v+17,-w+5,v+13,-w,v+6,-w*.65,v+7);
    raya('#ffbd6e',1.6,-w,v+5,-w*.68,v+7,0,v-5,w*.68,v+7,w,v+5);
    raya('#c95649',2,-w+5,v+12,0,v+15,w-5,v+12);
  }
  g.restore();
  caja(0,214,640,70,0,'#301d51');
  for(let j=0;j<56;j++){
    const x=37*j%426+105,y=216+23*j%53;
    raya(Math.abs(x-397)<39?'#ffb25abb':'#9364a694',1+j%2,x,y,x+6+j%16,y);
  }
  // Jardín de arces y celosías que enmarcan la zona de lanzamiento.
  for(let d=0;d<2;d++){
    g.save();if(d){g.translate(640,0);g.scale(-1,1);}
    raya('#211538',12,60,287,116,181,131,149,185,109);
    raya('#211538',6,118,176,97,132,53,100);
    for(let k=0;k<28;k++){
      const x=31+k*43%160,y=115+33*Math.sin(k*5.6);
      for(let j=0;j<3;j++)oval(x,y+j*6,25,9,['#f9776c','#c6345f','#781c52'][j]);
    }
    for(let k=0;k<86;k++){
      const x=42+k*61%169,y=124+32*Math.sin(k*2.36)+k%22;
      g.save();g.translate(x,y);g.rotate(k*2.4);
      forma(['#5d1244','#d4314e','#fa664f','#ffa761'][k%4],0,3,-7,1,-4,-1,-7,-7,-1,-5,0,-10,3,-4,8,-6,5,-1,8,1,1,4);
      raya('#ffbd764f',1,0,6,0,-4);g.restore();
    }
    caja(0,0,63,306,1,'#331732');caja(0,48,48,226,1,'#ffaf7a');
    for(let k=0;k<9;k++)raya('#823537',4,0,57+k*25,54,57+k*25);
    for(let k=0;k<3;k++)raya('#642038',5,8+k*20,39,8+k*20,266);
    caja(48,0,25,312,2,'#6e1f38');caja(51,0,6,297,2,'#ef6337');
    for(const y of [43,57,258,279])caja(45,y,32,8,1,oro);
    for(let k=0;k<3;k++){
      g.save();g.translate(81+k*62,88-17*(k%2));g.scale(k===0?1:.68,k===0?1:.68);
      raya(tinta,3,0,-96,0,47);oval(0,0,34,47,'#fb97442a');
      oval(0,0,24,32,'#cf2149');oval(0,0,18,32,'#ff663b');oval(0,-3,13,24,'#ffbd5a');
      for(let j=-3;j<=3;j++)raya('#9a2a3c99',1,-20,j*7,20,j*7);
      for(const v of [-1,1])caja(-13,v*31-3,26,6,2,tinta);
      for(let j=0;j<5;j++){
        g.save();g.rotate(j*tau/5);forma('#981138',0,0,-4,-7,-1,-12,0,-9,2,-12,5,-7);g.restore();
      }
      oval(0,0,3,3,crema);
      forma(oro,-6,38,6,38,9,54,-9,54);
      for(let i=-1;i<=1;i++)raya('#dd7436',1.3,i*4,42,i*5,53);
      g.restore();
    }
    g.restore();
  }
  for(let j=0;j<4;j++){
    const y=251+12*j;
    raya(tinta,7,0,y,640,y);raya('#a82045',4,0,y-1,640,y-1);
  }
  for(let j=0;j<=16;j++){
    caja(j*40-5,244,10,59,2,'#531737');oval(j*40,244,6,5,oro);
  }
  caja(0,284,640,76,0,'#412039');
  for(let j=0;j<17;j++){
    const x=j*40-20;
    forma('#804046',x,285,x+38,285,x+38+(x-300)*.42,360,x+(x-300)*.42,360);
  }
  for(let y=292;y<360;y+=13)raya('#5d2434',2,0,y,640,y);
  for(let j=0;j<56;j++){
    const x=83+j*57%460,y=290+j*23%70;
    raya('#f58a556b',1.2,x,y,x+5+j%16,y);
  }
  caja(0,0,640,45,1,tinta);raya('#bb3340',8,0,40,640,40);raya(oro,2,0,44,640,44);
  return c;
}
function abanico(doble){
  const {c,g,oval,raya,forma}=lienzo(208,174);
  g.translate(104,143);g.lineCap='round';
  for(let j=-6;j<=6;j++){
    const d=j*.165;
    g.save();g.rotate(d);
    const col=j%2?doble?'#d47714':'#cb1748':doble?'#ffce47':'#ff4668';
    forma(tinta,0,10,-12,-115,0,-124,12,-115);
    forma(col,0,4,-10,-114,0,-121,10,-114);
    forma(doble?'#ffefa2':'#ffb78a',-1,0,0,-120,9,-113);
    raya('#60214a',3,0,9,0,-112);raya(oro,1.7,1,-23,1,-112);
    g.restore();
  }
  oval(0,0,9,9,tinta);oval(0,0,6,6,oro);
  for(let j=0;j<4;j++)oval(0,-56,[54,50,38,27][j],[54,50,38,27][j],[tinta,crema,'#d5304b',oro][j]);
  for(let i=0;i<5;i++){
    g.save();g.translate(0,-56);g.rotate(i*tau/5);
    forma('#fff6ce',0,0,-8,-14,-7,-21,0,-16,7,-21,8,-14);g.restore();
  }
  oval(0,-56,7,7,tinta);oval(0,-56,4,4,oro);
  for(let j=0;j<24;j++){
    g.save();g.translate(0,-56);g.rotate(j*tau/24);
    forma('#8f133b',0,-47,-2,-41,2,-41);
    raya('#fff9bf',1,0,-34,0,-31);g.restore();
  }
  return c;
}
function estrella(g,x,y,angulo,k,col){
  const {oval,forma}=pincel(g);
  g.save();g.translate(x,y);g.rotate(angulo);g.scale(k,k);
  for(let j=0;j<4;j++){
    g.rotate(Math.PI/2);
    forma(tinta,-10,0,-11,-12,2,-34,3,-13,15,-6,10,4);
    forma('#9bb1dc',-8,0,-9,-12,0,-26,1,-12,13,-5,9,3);
    forma('#fff9eb',-1,-3,0,-26,2,-11,13,-5);
  }
  oval(0,0,9,9,tinta);oval(0,0,7,7,col);oval(0,0,3,3,tinta);g.restore();
}
function escena(cv,demo=false,ligero=false){
  const g=cv.getContext('2d',{alpha:false}),fondo=dojo(),objetivos=[abanico(false),abanico(true)];
  const {texto,oval,caja,forma,raya}=pincel(g);
  const calma=ligero||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  // Preguntar el tamaño rehace la página: basta uno de cada ocho cuadros.
  let turno=0,w=0,h=0;
  function ver(s,cuenta=0){
    if(!w||!h||!(++turno%8)){w=cv.clientWidth;h=cv.clientHeight;}
    if(!w||!h)return;
    const k=Math.min(devicePixelRatio||1,ligero?1:1.7,1540/w,1540/h);
    const W=Math.round(w*k),H=Math.round(h*k);
    if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}
    g.setTransform(k,0,0,k,0,0);
    const q=info(s),n=s.pl.length,vertical=w/h<1.06;
    const banda=demo?0:vertical?Math.min(74,h*.148):Math.min(51,h*.19);
    const alto=h-banda*(vertical?2:1);
    const escala=Math.min(w/(vertical?562:604),alto/344),bloque=w/escala;
    const cx=w/2,cy=demo?h*.5:alto*.5+(vertical?banda:0);
    g.fillStyle=tinta;g.fillRect(0,0,w,h);
    g.save();g.translate(cx,cy);g.scale(escala,escala);g.translate(-320,-180);
    const extra=alto/escala>360?(alto/escala-360)*.5:0;
    // El círculo de la luna y los faroles no se deforman al girar el móvil.
    // Los paneles de celosía amplían el dōjō por los lados o por los extremos.
    if(bloque>640){
      const margen=(bloque-640)*.5;
      for(const d of [-1,1]){
        g.save();g.translate(320+d*320,0);g.scale(d,1);
        for(let x=0;x<margen;x+=106){
          g.drawImage(fondo,0,0,106,720,x,0,53,360);
          g.drawImage(fondo,1174,0,106,720,x+53,0,53,360);
        }
        g.restore();
      }
    }
    if(extra>0)for(const d of [-1,1]){
      g.save();g.translate(320,180+d*180);g.scale(1,d);
      for(let i=0;i<extra;i+=27){
        raya('#392045',17,-320,i+9,320,i+9);
        raya('#7b2846',2,-320,i+3,320,i+3);
      }
      for(let j=0;j<2;j++){
        if(j)g.scale(-1,1);
        for(let i=0;i<extra;i+=42){
          const r=i%84===0?11:7;
          forma('#902752',216,i,216+r,i+18,216,i+36,216-r,i+18);
          oval(216,i+18,4,4,oro);
        }
      }
      g.restore();
    }
    g.drawImage(fondo,0,0,640,360);
    if(!calma)for(let j=0;j<22;j++){
      const x=(67*j+s.hora*18)%640,z=(j*43+s.hora*33)%271+46;
      oval(x,z,4,1.9,'#ffd17cad',s.hora+j);
    }
    const valido=q.valor>0&&cuenta<=0&&!s.fin;
    const color=q.valor===3?oro:'#75fff2';
    // La abertura coincide con la ventana y=centro de la diana.
    caja(253,51,134,225,15,valido?'#ffdb6f27':'#13063555');
    for(const d of [-1,1]){
      raya('#ffe2a18a',2,320+67*d,65,320+67*d,258);
      raya(color,4,320+50*d,68,320+66*d,68,320+66*d,92);
      raya(color,4,320+50*d,250,320+66*d,250,320+66*d,226);
    }
    g.save();g.translate(q.x,q.y);g.rotate(Math.sin(q.d*.03)*.045);
    g.drawImage(objetivos[+q.doble],-104,-87,208,174);g.restore();
    const y=165;
    for(let j=0;j<4;j++){
      g.save();g.translate(320,y);g.rotate(j*Math.PI/2);
      forma(tinta,-14,-48,0,-29,14,-48);
      forma(valido?color:crema,-9,-46,0,-34,9,-46);g.restore();
    }
    g.beginPath();g.arc(320,y,42,0,tau);g.strokeStyle=tinta;g.lineWidth=6;g.stroke();
    g.strokeStyle=valido?color:crema;g.lineWidth=3;g.stroke();
    const equipos=s.equipos?resultado(s).puntos:null;
    const decir=s.fin?'¡Fin!':cuenta>0?Math.ceil(cuenta):
      valido?q.valor===3?'¡Centro!':'¡Lanza!':q.u>q.centro?'Siguiente':'Espera';
    texto(decir,320,21,29,valido?color:crema);
    if(cuenta>0){
      caja(128,212,384,34,14,tinta);
      texto('Lanza al ver el abanico en el aro',320,229,22,oro);
    }
    texto(q.doble?'Oro ×2':'Abanico',88,20,24,oro);
    texto((s.ronda+1)+' / '+total,542,20,23);
    if(equipos){
      caja(210,261,220,31,13,tinta);
      texto('Rojo '+equipos[0],266,276,20,'#ff9d9b');
      texto('Azul '+equipos[1],374,276,20,'#7de2ff');
      // Dos gemas por equipo. Se encienden sólo al llegar el proyectil
      // y se enlazan al validar la bonificación compartida.
      for(let e=0;e<2;e++){
        const ids=s.equipos[e],x=e?465:175;
        const duo=s.eco[e],tintaEquipo=e?'#89deff':'#ff9d94';
        if(ids.length!==2)continue;
        caja(x-30,261,60,31,13,tinta);
        if(duo)raya(oro,4,x-13,276,x+13,276);
        for(let k=0;k<2;k++){
          const p=s.pl[ids[k]],f=p.tiro,a=x+(k?13:-13);
          const listo=f?.impacto&&f.valor;
          const r=duo&&f&&!calma?10+2*Math.sin(limitar((f.t-.185)*4)*Math.PI):10;
          forma(duo?oro:tintaEquipo,a-r,276,a,276-r,a+r,276,a,276+r);
          forma(listo?crema:tinta,a-6,276,a,270,a+6,276,a,282);
        }
      }
    }
    if(!demo&&vertical&&extra>48){
      texto('Dōjō de los abanicos',320,-extra*.5,30,crema);
      texto(s.equipos?'Acierto en pareja  +2':'Tres centros seguidos  +2',320,360+extra*.5,29,oro);
    }
    s.pl.forEach((p,i)=>{
      const x=320+(i-(n-1)/2)*(520/n),z=321,col=tintas[i];
      if(!p.lanzo){
        oval(x,z+17,31,6,'#230e3990');
        estrella(g,x,z,calma?0:s.hora*2,.88,col);
      }else if(p.tiro.t<.52){
        // El punto de entrada se fija al soltar. La estrella sigue a la
        // varilla del abanico durante y después del vuelo, sin saltos.
        const f=p.tiro,dx=f.valor?q.x+(320-f.x)*.54+(i-(n-1)/2)*11:320;
        const dy=f.valor?q.y+(i%2?5:-5):165;
        const k=limitar(f.t/.185);
        if(!f.impacto){
          const a=x+(dx-x)*k,b=z+(dy-z)*k-42*Math.sin(Math.PI*k);
          if(!calma){
            const j=Math.max(0,k-.26),y0=z+(dy-z)*j-42*Math.sin(Math.PI*j);
            const x0=x+(dx-x)*j;
            forma(col+'88',a-8,b,a+8,b,x0,y0);
            raya(crema,2,a,b,x0,y0);
          }
          estrella(g,a,b,k*8,.91-.38*k,col);
        }else{
          const t=limitar((f.t-.185)/.335),yy=f.valor?dy:dy-t*54;
          g.save();g.globalAlpha=1-t*t;
          if(!calma&&f.valor){
            const v=t*(2-t),radio=22+v*(f.central?75:41);
            g.lineWidth=2.5*(1-t);
            for(let k=0;k<3;k++){
              const a=tau*k/3+v*1.4+i*.39;
              g.beginPath();g.arc(dx,yy,radio,a,a+1.36);g.strokeStyle=crema;g.stroke();
              g.beginPath();g.arc(dx,yy,radio+4,a+.36,a+1.44);g.strokeStyle=col;g.stroke();
            }
          }
          estrella(g,dx,yy,8+(f.valor?0:t*7),.53,col);
          if(f.valor&&!calma){
            g.translate(dx,yy);g.rotate(i*.46+t*.36);
            for(let j=0;j<8;j++){
              const d=22+t*(f.central?51:32),l=(1-t)*(j%2?11:21);
              forma(j%2?col:oro,d,-3,d+l,0,d,3,d+3,0);
              raya(crema,1.6,d,0,d+l*.7,0);
              g.rotate(tau/8);
            }
          }
          g.restore();
        }
      }
      if(!demo){
        const t=p.nota>0?p.rotulo:'J'+(i+1);
        texto(t,x,z+3,p.nota>0?27:19,p.nota>0?oro:col,'center',504/n);
      }else if(p.nota>0)texto(p.rotulo,320,z,32,oro);
    });
    g.restore();
    if(demo)return;
    const columnas=vertical?Math.min(2,n):n;
    const ganador=s.fin?resultado(s):null;
    const res=s.fin&&!equipos?ganador.sc[0]:null;
    s.pl.forEach((p,i)=>{
      const fila=Math.floor(i/columnas);
      const ancho=w/(vertical&&n===3&&fila?1:columnas),x=i%columnas*ancho;
      const y=vertical&&!fila?0:h-banda;
      const z=Math.min(19,banda*.43,ancho*.15),col=tintas[i];
      const gana=s.fin&&(equipos?(ganador.win===-1||ganador.win===p.grupo):res===p.puntos);
      caja(x+2,y+1,ancho-4,banda-2,Math.min(14,banda*.27),gana?oro:col);
      caja(x+5,y+4,ancho-10,banda-8,Math.min(12,banda*.21),p.nota>0?sombra[i]:'#251840');
      const equipo=p.grupo<0?'':p.grupo?'Azul':'Rojo';
      const empate=gana&&(equipos?ganador.win===-1:ganador.sc[0]===ganador.sc[1]);
      const nombre=gana?empate?'¡Empate!':'¡Victoria!':'J'+(i+1)+' '+p.nombre;
      const gesto=gana&&!empate?'triunfo':p.nota>0?(p.rotulo==='Fuera'?'pena':p.tiro?.central?'triunfo':'alegria'):p.tiro?'atento':'reposo';
      const diam=Math.min(ancho*.21,banda*.82);
      const margen=G.FZ_GESTOS?.pintar(g,i,x+8+diam*.5,y+banda*.5,diam,col,gesto)?diam:0;
      texto(nombre,x+9+margen,y+banda*(vertical?.36:.5),z,gana?oro:col,'left',ancho*.55-margen);
      texto(p.puntos,x+ancho-11,y+banda*.5,z*1.38,crema,'right',ancho*.3);
      if(vertical)texto(equipo||'Racha '+p.racha+'/3',x+9+margen,y+banda*.73,z*.78,p.grupo===1?'#71e5ff':p.grupo===0?'#ffb3ac':crema,'left',ancho*.62-margen);
      if(!vertical&&equipo)texto(equipo,x+ancho*.68,y+banda*.5,z*.84,p.grupo?'#74daff':'#ffb3ac','center',ancho*.19);
    });
  }
  return {ver,fin(){cv.width=fondo.width=objetivos[0].width=objetivos[1].width=0;}};
}
function demostracion(o,parejas){
  const zona=o.querySelector('.fz-mp-clip');if(!zona)return;
  const cv=document.createElement('canvas');
  cv.style='position:absolute;inset:0;width:100%;height:100%';
  cv.setAttribute('aria-label','Ejemplo de tiro a la diana cuando se cruza con la mira');
  zona.replaceChildren(cv);zona.classList.remove('wait');
  const dibujo=escena(cv,true),pl=Array.from({length:parejas?2:1},()=>({kind:'human'}));
  let s=iniciar(pl,parejas?[[0,1],[]]:null),antes=0,acum=0;
  function bucle(t){
    if(!cv.isConnected){dibujo.fin();return;}
    if(!document.hidden&&t-antes>=37){
      acum+=Math.min(.1,(t-antes)*.0007);antes=t;
      if(s.ronda>=5)s=iniciar(pl,parejas?[[0,1],[]]:null);
      while(acum>=fijo){
        const q=info(s);
        for(const p of s.pl)if(!p.lanzo&&q.u>=q.centro-.01+p.i*.045)lanzar(s,p);
        avanzar(s);acum-=fijo;
      }
      dibujo.ver(s);
    }
    requestAnimationFrame(bucle);
  }
  requestAnimationFrame(bucle);
}
function juego(S,parejas){
  return new Promise((resolve,reject)=>{
    const st=S.st,ov=document.getElementById('fzov'),previo=st.retoFiesta;
    const pantalla=document.createElement('div'),cv=document.createElement('canvas');
    const s=iniciar(S.pl,parejas?S.teams:null,Math.floor(Math.random()*4294967296));
    const humanos=s.pl.filter(p=>!p.nivel),n=humanos.length;
    const dibujo=escena(cv,false,st.rescate||st.ahorro);
    const botones=document.createElement('div');botones.className='fz-pads';
    const teclas=['Space','Enter','KeyA','KeyL'];
    let acum=0,cuenta=2.6,fin=false,cerrado=false;
    pantalla.className='fi-dojo';
    pantalla.style.cssText='position:absolute;inset:0;z-index:3;pointer-events:none;background:radial-gradient(ellipse at center,#5e2866,#21133c 70%);display:flex';
    cv.style.cssText='width:100%;height:100%;min-width:0;min-height:0;border-radius:12px';
    function ajustar(){
      const movil=Math.min(innerWidth,innerHeight)<501;
      pantalla.style.padding='calc(env(safe-area-inset-top) + '+(n>1?movil?92:122:56)+'px) '+(n>2?movil?56:72:5)+'px calc(env(safe-area-inset-bottom) + '+(n?movil?57:74:7)+'px)';
    }
    ajustar();pantalla.append(cv);ov.appendChild(pantalla);st.retoFiesta=pantalla;
    const sonar=(p,k)=>{
      if(s.ronda===total-1&&k!=='tirar'){
        st.toma?.punto?.(p.i,p.rotulo,p.tiro.central?6:p.tiro.valor?4:1);
        if(s.pl.every(j=>j.tiro?.impacto))st.toma?.cerrar?.(310);
      }
      if(p.nivel&&(n||p.i))return;
      if(k==='tirar')G.FZK.fxNoise?.(0,.075,.042,2200);
      else G.FZK.tone?.(k==='bien'?770:245,0,.11,'sine',.045,k==='bien'?1080:188);
    };
    const disparar=p=>{if(p&&cuenta<=0&&!window.kPause?.paused&&!document.hidden)lanzar(s,p,sonar);};
    for(const p of humanos){
      const el=document.createElement('div'),b=document.createElement('button');
      el.style.cssText='width:max-content;pointer-events:auto;--c:'+G.FZK.COLS[p.i];
      b.style.cssText='background:'+sombra[p.i]+';padding:11px 18px;color:white;font:900 18px system-ui;border:3px solid #ffe69f;border-radius:22px;box-shadow:0 4px #281438;text-shadow:0 1px #24183e;touch-action:none';
      b.textContent='J'+(p.i+1)+' · Lanza';b.dataset.s='0';b.dataset.notacto='';
      b.onpointerdown=e=>{e.preventDefault();disparar(p);};
      el.appendChild(b);botones.appendChild(el);
    }
    if(n)ov.appendChild(botones);
    const teclado=e=>{if(!e.repeat)disparar(humanos[teclas.indexOf(e.code)]);};
    addEventListener('keydown',teclado);addEventListener('resize',ajustar);
    function cerrar(){
      if(cerrado)return;
      cerrado=true;st.cierresMini?.delete(cerrar);
      retirar();dibujo.fin();botones.remove();pantalla.remove();
      removeEventListener('keydown',teclado);removeEventListener('resize',ajustar);
      if(st.retoFiesta===pantalla)st.retoFiesta=previo;
      if(!fin)resolve(resultado(s));
    }
    st.cierresMini?.add(cerrar);
    // Misma línea temporal que el tablero y los demás minijuegos.
    // La previa del menú conserva su animación autónoma.
    function retirar(){
      const i=st.upd.indexOf(bucle);
      if(i!==-1)st.upd.splice(i,1);
    }
    function bucle(_,dt){
      try{
        if(cerrado||!cv.isConnected||st.dead){cerrar();return;}
        if(window.kPause?.paused||document.hidden){return;}

        if(cuenta>0){
          cuenta-=dt;
          if(cuenta<=0){dt=-cuenta;G.FZK.sfx?.go?.();}
        }
        if(cuenta<=0){
          acum+=dt;
          while(acum>=fijo&&!s.fin){avanzar(s,sonar);acum-=fijo;}
        }
        dibujo.ver(s,cuenta);
        if(s.fin){
          retirar();
          fin=true;botones.remove();removeEventListener('keydown',teclado);
          resolve(resultado(s));if(!st.cierresMini)cerrar();return;
        }
      }catch(e){fin=true;cerrar();reject(e);}
    }
    st.upd.push(bucle);
    bucle(0,0);
  });
}
const crear=pareja=>({
  n:pareja?'Shuriken en pareja':'Shuriken de luna',e:'扇',noFit:true,noDress:true,noFace:true,ownEnd:true,
  ...(pareja?{sz:['2v2']}:{}),
  d:pareja?'Acierten ambos en el mismo abanico para sumar dos puntos extra.':'Consigue más puntos acertando en los abanicos. Un tiro por pasada.',
  how:()=> 'Pulsa al cruzar la mira · El centro vale tres',
  run:s=>juego(s,pareja)
});
const individual=G.FZ_MINI.shuriken=crear(false),equipo=G.FZ_TEAM.estrellas=crear(true);
for(const [m,id] of [[individual,'g:shuriken'],[equipo,'e:estrellas']]){
  if(G.FZ_COMO)G.FZ_COMO[id]=[
    m.d,'Pulsa {A} cuando la mira se ilumine. Hay 14 abanicos.',
    'Borde 1 punto, centro 3. Los dorados valen doble.',
    'Tres centros seguidos dan 2 puntos extra.',
    ...(m===equipo?['Si ambos aciertan en la misma pasada, cada uno gana 1 punto más.']:[])
  ];
  if(G.FZ_GPMAP)G.FZ_GPMAP[id]={b:['Lanza al cruzar la mira']};
}
const nuestro=m=>m===individual||m===equipo,pista=G.FZ_PISTA,clip=G.FZ_CLIP,previa=G.FZ_PREVIA;
G.FZ_CLIP=m=>nuestro(m)?'':clip?.(m);
G.FZ_PISTA=m=>nuestro(m)?{nivel:1,habilidad:'Puntería',consejo:'El centro se ilumina en dorado.'}:pista?.(m);
if(previa)G.FZ_PREVIA=Object.assign(function(m,...args){
  const o=previa(m,...args);
  if(nuestro(m))demostracion(o,m===equipo);
  return o;
},previa);
})();
