// Teatro de papel. Un lienzo opaco reutilizado durante toda la proyección.
// El tiempo de la mesa gobierna también las pausas y el mando.
(function(G){
'use strict';
const PI=Math.PI,oro='#ffda83',crema='#fff4d7',tinta='#191432',L=(es,en)=>window.KFJ?.en?en:es;
const titulos={
 cerca:['¡Por un pelo!','A photo finish'],subida:['¡Qué remontada!','What a comeback!'],
 robo:['Cambio de fortuna','A change of fortune'],dado:['Pasito a pasito…','One tiny step…'],
 zorro:['¡Ese zorro!','That fox!'],lider:['Al cerrar la ronda','At the final bell'],
 reto:['¡Se vuelven a encontrar!','They meet again!'],daruma:['¡Los seis sellos!','All six stamps!']
};
const suave=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)};
function fotos(s){
  if(!s.st.fotosTV)s.st.fotosTV=s.pl.map(p=>{
    const im=new Image();im.src=G.FZK.pjCut(p.c.pj);return im;
  });
  return s.st.fotosTV;
}
function texto(g,t,x,y,n,c=crema,w=810){
  g.fillStyle=c;g.font='900 '+n+'px system-ui, sans-serif';
  g.textAlign='center';g.textBaseline='middle';g.fillText(String(t),x,y,w);
}
function disco(g,x,y,r,c){
  g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=c;g.fill();
}
// Los cambios de plano siguen al acontecimiento registrado. El encuadre
// empieza abierto y al resolver pasa al gesto del propio protagonista.
function pose(tipo,h,k){
  if(k<.16)return null;
  if(tipo==='reto')return k<.62?6+h:10;
  if(tipo==='robo')return h?(k<.51?7:k<.72?8:5):(k<.37?6:k<.7?8:3);
  if(tipo==='cerca')return k<.51?10:k<.65?8:h?(k<.87?11:3):5;
  if(tipo==='dado'||tipo==='zorro')return k<.48?8:k<.73?11:3;
  return k<.36?1:k<.54?8:k<.85?5:2;
}
function fotoCorta(im,id,n){
  const lado=n>5?'dialogo467':'gestos458';
  if(!im[lado]){
    const tira=new Image();
    tira.src='img/fiesta/'+lado+'/'+id+'.webp';
    im[lado]=tira;
  }
  return im[lado];
}
function retrato(s,g,i,x,y,r,ang=0,n=null,zoom=1){
  const p=s.pl[i],im=fotos(s)[i],c=G.FZK.COLS[i];
  g.save();g.translate(x,y);g.rotate(ang);
  disco(g,0,6,r+6,tinta);disco(g,0,0,r+5,oro);
  disco(g,0,0,r+2,tinta);disco(g,0,0,r,c);
  g.beginPath();g.arc(0,0,r,0,2*PI);g.clip();
  const tira=n!=null&&G.FZ_LATIDOS?.reparto[p.c.pj]?fotoCorta(im,p.c.pj,n):null;
  const lado=tira?.naturalHeight;
  if(lado&&tira.complete&&tira.naturalWidth===6*lado){
    const l=r*zoom;
    g.drawImage(tira,(n%6)*lado,0,lado,lado,-l,r-2*l,2*l,2*l);
    g.restore();return;
  }
  const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;
  if(w&&h){
    const escala=2.18*r/Math.max(w,h);
    g.drawImage(im,-w*escala/2,-h*escala*.46,w*escala,h*escala);
  }else texto(g,p.name.slice(0,1),0,0,r);
  g.restore();
}
function fondo(g,k,duelo){
  const f=g.createLinearGradient(0,0,0,540);
  f.addColorStop(0,duelo?'#240c28':'#151538');f.addColorStop(.66,duelo?'#a83147':'#755087');f.addColorStop(1,'#fab872');
  g.fillStyle=f;g.fillRect(0,0,960,540);
  disco(g,480,309,135,duelo?'#ff9f48':'#ffda8e');
  for(let j=0;j<2;j++){
    g.fillStyle=j?'#362555':'#a55671';g.beginPath();g.moveTo(0,525);
    for(let x=-40;x<1050;x+=60){
      const y=337+j*71+42*Math.sin(x*.015+j*2)+22*Math.cos(x*.043);
      g.lineTo(x+k*10*(j+1),y);
    }
    g.lineTo(960,540);g.lineTo(0,540);g.fill();
  }
  // Cinco aleros contra el cielo. Los tejados del primer plano se mueven
  // más deprisa que el horizonte sin invadir las cartelas de los jugadores.
  for(const lado of [-1,1]){
    g.save();g.translate(480+lado*(377+22*k),338);g.scale(lado*.84,.84);
    g.fillStyle='#261736';g.fillRect(-3,-197,6,95);
    for(let i=0;i<5;i++){
      const y=-138+i*52,r=50+i*12;
      g.fillRect(-r*.51,y,r*1.02,63);
      g.beginPath();g.moveTo(-r,y-4);g.quadraticCurveTo(-r*.47,y+5,0,y-37);
      g.quadraticCurveTo(r*.47,y+5,r,y-4);g.lineTo(r*.82,y+9);g.lineTo(-r*.82,y+9);g.fill();
      g.fillStyle=i%2?oro:'#fe9564';
      for(let z=-2;z<=2;z++)g.fillRect(z*r*.18-3,y+13,6,12);
      g.fillStyle='#261736';
    }
    g.restore();
  }
  g.fillStyle=tinta;g.fillRect(0,444,960,96);
  for(let j=0;j<20;j++){
    const x=(j*247+56*k)%960,y=(j*137+120*k)%470;
    g.save();g.translate(x,y);g.rotate(k*3+j);
    g.fillStyle=j%2?oro:'#ff949e';g.fillRect(-5,-2,10,4);g.restore();
  }
  g.fillStyle=oro;for(const y of [16,440])g.fillRect(0,y,960,2);
}
function pintar(s,g,e,k,idx,n){
  const reto=e.tipo==='reto',doble=['cerca','robo','reto'].includes(e.tipo)&&!!s.pl[e.j];
  const a=suave(k/.21),b=suave((k-.38)/.37),vuelo=Math.sin(PI*b);
  g.cuadroCompletoTV?.();fondo(g,k,reto);
  texto(g,reto?L('R I V A L E S','R I V A L S'):L('Ronda ','Round ')+e.r+'   /   '+(idx+1)+' · '+n,480,52,22,oro);
  texto(g,L(...titulos[e.tipo]),480,103,44);
  const actores=doble?[e.i,e.j]:[e.i];
  actores.forEach((i,h)=>{
    const signo=h?1:-1,x=480+(doble?signo*(201+54*(1-a)-(reto?37*b:0)):0);
    const y=269+(1-a)*35-(h?0:e.tipo==='subida'?35*(b-1):9*vuelo);
    const pase=suave((k-.12)/.21),latido=Math.sin(PI*suave((k-.54)/.26));
    const n=pose(e.tipo,h,k);
    const gana=n===5,pena=n===3||n===11;
    const r=103+8*b*Number(reto)+latido*(gana?6:pena?-4:0);
    const ang=doble?-signo*.076*a:.05*Math.sin(k*6);
    retrato(s,g,i,x,y+(pena?5:-4)*latido,r,ang+(pena?signo*.078:0)*b,n,
      1+.084*pase+.052*latido);
    if(gana&&latido>0){
      // Destellos finos fuera del aro, nunca sobre ojos o nombres.
      for(let j=0;j<3;j++){
        const z=(h?1:-1)*(1.10+.47*j),l=r+10+23*latido;
        const px=x+Math.sin(z)*l,py=y-Math.cos(z)*l;
        g.fillStyle=crema;g.fillRect(px-2,py-10*latido,4,20*latido);
        g.fillStyle=oro;g.fillRect(px-8*latido,py-2,16*latido,4);
      }
    }
    g.fillStyle=tinta;g.fillRect(x-136,381,272,45);
    texto(g,s.pl[i].name,x,403,28,crema,248);
  });
  let leyenda='';
  switch(e.tipo){
    case 'cerca':
      leyenda=e.ms?(e.ms/1000).toFixed(3)+' s':L('1.º y 2.º','1st and 2nd');
      for(let h=0;h<2;h++){
        g.fillStyle=tinta;g.fillRect(411,258+h*22,138,15);
        g.fillStyle=h?crema:oro;g.fillRect(413,260+h*22,134*suave(k/.67)*(h?1-Math.min(.92,e.diferencia):1),11);
      }break;
    case 'robo':
      for(let j=0;j<3;j++){
        const u=(k-.17-j*.13)/.44;
        if(u<=0||u>=1)continue;
        const t=suave(u),x=399+162*t,y=258-75*Math.sin(PI*t);
        g.save();g.translate(x,y);g.scale(.68+.32*Math.sin(PI*t),1);
        g.translate(-x,-y);
        disco(g,x,y,18,tinta);disco(g,x,y,15,oro);g.fillStyle='#9d4228';g.fillRect(x-5,y-5,10,10);g.restore();
      }
      leyenda=e.n+L(' monedas',' coins');break;
    case 'reto':texto(g,'VS',480,272,62,tinta);leyenda=L('¡Esta vez sí!','This time!');break;
    case 'lider':leyenda=e.n+L(' sellos  ·  ',' seals  ·  ')+e.f+L(' monedas',' coins');break;
    case 'subida':leyenda='#'+e.antes+'    →    #'+e.lugar;break;
    case 'dado':leyenda=e.n+(e.n===1?L(' paso',' step'):L(' pasos',' steps'));break;
    case 'zorro':leyenda=L('Una travesura de Kitsune','Kitsune strikes again');break;
    case 'daruma':leyenda='6 / 6';break;
  }
  texto(g,leyenda,480,484,30,oro,444);
  const ancho=480*(1-suave(k/.14)+suave((k-.9)/.1));
  if(ancho>0)for(const lado of [1,-1]){
    g.save();g.translate(lado===1?0:960,0);g.scale(lado,1);
    g.fillStyle='#942137';g.fillRect(0,0,ancho,540);
    for(let j=0;j<ancho;j+=35){g.fillStyle='#781731';g.fillRect(j,0,Math.min(14,ancho-j),540)}
    g.fillStyle=oro;g.fillRect(ancho-4,0,4,540);g.restore();
  }
}
async function ver(s,lista){
  const st=s.st,host=st?.host?.parentElement;
  if(!host||!lista.length||st.dead||st.ahorro||st.rescate||st.viajeActivo?.isConnected||G._fzRutaTV||
     localStorage.kFzRelato==='0'||localStorage.kFzCam==='0'||!s.pl.some(p=>p.kind==='human')||
     window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)return false;
  let fin=false,salir,escena=-1,ultimo=-1;
  const corte=new Promise(resolve=>{salir=resolve}),btn=document.createElement('button'),cv=document.createElement('canvas');
  const anterior=st.scoreTV,viaje=st.viajeActivo,reto=lista[0].tipo==='reto',son=G.FZ_FINAL?.snd;
  const cuadro=k=>{
    if(fin||st.dead||G._fz()!==s)return;
    const paso=Math.floor(k*lista.length*42);
    if(paso===ultimo)return;
    ultimo=paso;
    const j=Math.min(lista.length-1,Math.floor(k*lista.length));
    if(j!==escena){
      escena=j;
      if(reto||!j)son?.taiko?.(0,.52);
      else if(lista[j].tipo==='robo')son?.stamp?.();else son?.chime?.();
    }
    pintar(s,cv.getContext('2d'),lista[j],k*lista.length-j,j,lista.length);
  };
  try{
    cv.className='kt-biombo';cv.width=960;cv.height=540;btn.className='kt-saltar';
    btn.textContent=L('Seguir','Continue');btn.onclick=salir;st.corteTV=salir;
    host.appendChild(cv);host.appendChild(btn);G.FZ_LECTURA?.mostrar(btn);
    st.viajeActivo=cv;st.scoreTV=reto?'desafio':'recuerdo';K.MUS?.planoFiesta?.();
    cuadro(0);
    await Promise.race([corte,st.tween((reto?1420:2040)*lista.length,cuadro,t=>t)]);
    return true;
  }catch(e){console.warn('Biombo',e);return false}
  finally{
    fin=true;if(st.corteTV===salir)delete st.corteTV;
    const i=st.tw?.findIndex(w=>w.fn===cuadro);
    if(i>=0)st.tw.splice(i,1)[0].res();
    G.FZ_LECTURA?.soltar(btn);btn.remove();cv.remove();cv.width=cv.height=0;
    if(st.viajeActivo===cv)st.viajeActivo=viaje;
    st.scoreTV=anterior;K.MUS?.planoFiesta?.();
  }
}
G.FZ_BIOMBOS={ver,pintar,retrato,texto,fotos};
})(K.games);
