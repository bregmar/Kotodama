// Competición de las rutas. Solo las puntuaciones y el pago viajan en mec.
(()=>{
'use strict';
const G=K.games, L=(a,b)=>window.KFJ?.en?b:a;
const vivo=S=>!S.st?.dead&&(!G._fz||G._fz()===S);
const titulos={
  katsuoji:['El ojo del deseo','Eye of the wish'],taller:['El ojo de oro','Golden eye'],
  nara:['Rocío en la hoja','Dew on a leaf'],kasuga:['Luz en el farol','Lantern light'],
  yasaka:['El eco del taiko','Drum echo'],zojoji:['El copo de nieve','Snowflake'],
  sensoji:['La pluma de la grulla','Crane feather'],chureito:['Salto de Sora','Sora’s leap'],
  kinkakuji:['La carpa del espejo','Mirror koi']
};
const colores={nara:'#74f2b6',kasuga:'#78f4ef',yasaka:'#ff9e83',zojoji:'#a2deff',kinkakuji:'#ffc84d',chureito:'#a6eaff'};
const ojo=id=>id==='katsuoji'||id==='taller';
const sello=(S,id)=>((S.mec.torneos??={})[id]??={
  puntos:S.pl.map(()=>0),veces:S.pl.map(()=>0),ronda:S.pl.map(()=>0)
});
const nombres=(S,j)=>String(S.pl[j].name||'J'+(j+1)).slice(0,14);
const reto=(id,k,r)=>{
  // Incluir el punto de retorno y el sentido de entrada en la trayectoria.
  const t=Math.max(0,Math.min(1,k)),d=r%2?-1:1;
  if(id==='taller'||id==='kasuga')return Math.cos(t*Math.PI*2.4)*d;
  if(id==='nara'||id==='sensoji')return Math.cos(Math.PI*t*1.8)*d;
  if(id==='yasaka')return d*(1-Math.abs(2-(t*4)));
  if(id==='zojoji')return (1-2*t)*d;
  if(id==='chureito')return d*(2*Math.sin(Math.PI*t)-1);
  return d*Math.cos(Math.PI*t*2);
};
const puntos=x=>Math.abs(x)<=.115?3:Math.abs(x)<=.30?2:Math.abs(x)<=.55?1:0;
function anotar(S,i,id,v,total){
  const o=sello(S,id);
  if(o.cerrado||o.ronda[i]===S.round||o.veces[i]>=total)return;
  o.ronda[i]=S.round;o.veces[i]++;o.puntos[i]+=v;
  const acaba=o.veces.every(n=>n===total);
  const max=Math.max(...o.puntos);
  const mejores=o.puntos.map((p,j)=>p===max&&max?j:-1).filter(j=>j>=0);
  if(acaba)o.cerrado=true;
  return {acaba,mejores,max,o};
}
function pintar(cv,id,r){
  const g=cv.getContext('2d'),color=colores[id]||'#ffc757';
  const oval=(x,y,w,h,c)=>{g.beginPath();g.ellipse(x,y,w,h,0,0,2*Math.PI);g.fillStyle=c;g.fill()};
  const trazo=(x,y,l,w,c)=>{g.fillStyle=c;g.fillRect(x,y,l,w)};
  const oro='#ffe599',tinta='#291735',papel='#fff5cd';
  if(ojo(id)){
    g.save();g.translate(130,-19);g.scale(.9,.9);
    G.FZ_POSTAL.pintar(g,31);
    g.restore();
    oval(252,117,16,19,tinta);oval(247,111,5,5,'#fff');
  }else{
    g.save();g.translate(294,99);
    if(id==='nara'||id==='sensoji'){
      g.rotate(-.26);
      g.beginPath();g.moveTo(-87,10);g.bezierCurveTo(-65,-66,50,-45,87,-16);
      g.quadraticCurveTo(8,70,-87,10);g.fillStyle=id==='nara'?'#40b581':papel;g.fill();
      trazo(-97,1,158,5,oro);
      for(let k=0;k<4;k++){g.save();g.translate(-45+k*23,0);g.rotate(-.72);trazo(0,0,36-k*3,4,tinta);g.restore()}
    }else if(id==='kinkakuji'||id==='chureito'){
      for(const side of [-1,1]){
        g.save();g.scale(1,side);g.beginPath();g.moveTo(-55,0);g.quadraticCurveTo(-84,-3,-93,-40);
        g.quadraticCurveTo(-56,-39,-46,0);g.fillStyle=color;g.fill();g.restore();
      }
      oval(5,0,65,34,color);oval(16,11,49,20,papel);oval(41,-5,6,6,tinta);
      for(let k=0;k<3;k++)oval(-30+k*21,-18,9,10,id==='kinkakuji'?'#eb553b':'#5fa3ea');
    }else if(id==='zojoji'){
      for(let k=0;k<6;k++){
        g.rotate(Math.PI/3);trazo(-4,-65,8,64,color);
        for(const s of [-1,1]){g.save();g.translate(0,-39);g.rotate(s*.76);trazo(-3,-24,6,27,papel);g.restore()}
      }
    }else{
      oval(0,0,63,61,'#af2844');
      if(id==='kasuga'){
        for(let j=-3;j<=3;j++)trazo(-59+2*j*j,j*14,118-4*j*j,4,oro);
        for(const y of [-67,56])trazo(-30,y,60,12,'#f7b85d');
      }else{
        oval(0,0,56,55,papel);
        for(let k=0;k<14;k++){g.rotate(Math.PI/7);oval(0,48,3,3,tinta)}
      }
    }
    g.restore();
  }
  // Bandas de puntería de idéntica anchura en el dibujo y en la evaluación.
  const cx=ojo(id)?332:294;
  trazo(cx-221,181,442,22,tinta);
  for(const [w,c] of [[216,'#794969'],[118.8,'#c96e5a'],[64.8,'#64d7bf'],[24.84,oro]])trazo(cx-w,185,w*2,14,c);
  for(const s of [-1,1])trazo(cx+s*25-2,178,4,28,'#fff');
  oval(cx,117,22,22,papel);oval(cx,117,17,17,tinta);oval(cx,117,12,12,color);
  oval(cx,117,5,5,'#fff');
}
async function jugar(A,i,id,r,modo){
  const {S}=A,st=S.st;
  if(!vivo(S)||!st.tween||!document.body)return null;
  const h=A.human(i),j=String(nombres(S,i)),c=colores[id]||'#ffe082';
  const caja=document.createElement('div');
  caja.className='ar-ov kt-reto';
  caja.innerHTML='<div class="kt-juego"><small></small><b></b><div class="kt-tiro"><canvas width="588" height="212"></canvas><i></i></div><button class="ktv-main"></button><strong></strong></div>';
  const [sub,titulo,t,boton,pie]=caja.firstChild.children;
  const [cv,m]=t.children;
  sub.textContent=j+'   ·   '+L(...titulos[id]);
  titulo.textContent=ojo(id)?L('Pinta cuando el pincel toque el centro','Paint when the brush hits the centre'):
    L('Pulsa al pasar por el centro','Press as you cross the centre');
  pie.textContent=modo;
  pintar(cv,id,r);
  const y=ojo(id)?332:294;
  m.style.left=(y/588*100)+'%';
  if(ojo(id))m.classList.add('kt-pincel');
  if(h)boton.innerHTML=(G.FZ_JUICE?.key?.()||'')+'<span>'+ (ojo(id)?L('Pintar','Paint'):L('Atrapar','Catch'))+'</span>';
  else boton.textContent='CPU';
  boton.disabled=!h;
  const demora=st.ahorro ? .32 : .29;
  const anterior=st.cerrarReto;
  let fin,cerrado=false,pulsado=false,x,v=0;
  let acabo;
  const toque=new Promise(ok=>acabo=ok);
  const cancelada=new Promise(ok=>fin=ok);
  const salir=()=>{cerrado=true;caja.remove();fin()};
  st.cerrarReto=salir;
  const cpu=Math.random(),objetivo=cpu<.13?0:cpu<.39?1:cpu<.79?2:3;
  function fijar(){
    if(cerrado||pulsado||!vivo(S)||window.kPause?.paused||x==null)return;
    v=puntos(x);pulsado=true;
    boton.disabled=true;boton.textContent=v===3?L('¡Perfecto!','Perfect!'):v?L('¡Bien!','Nice!'):L('Casi','Nearly');
    m.style.backgroundColor=v?c:'#ff958e';
    pie.textContent='+'+v+' '+L(v===1?'punto':'puntos',v===1?'point':'points');
    acabo();
    if(v)A.sfx?.coin?.();
  }
  if(h)boton.onclick=fijar;
  const dibujar=(u)=>{
    const valor=reto(id,u,r);
    m.style.transform='translateX('+Math.round(valor*216)+'px)';
    return valor;
  };
  dibujar(0);document.body.appendChild(caja);
  try{
    await Promise.race([cancelada,toque,st.tween(h?3400:1570,k=>{
      if(cerrado||pulsado||!vivo(S)||k<demora)return;
      const u=(k-demora)/(1-demora),antes=x;
      x=dibujar(u);
      if(!h&&(puntos(x)>=objetivo&&(objetivo>0||u>=.08)||antes!=null&&antes*x<=0))fijar();
    },k=>k)]);
    if(cerrado||!vivo(S))return null;
    if(!pulsado){boton.disabled=true;boton.textContent=L('Tiempo','Time');pie.textContent=L('Sin puntos','No points')}
    await Promise.race([cancelada,A.sleep(670)]);
    return !cerrado&&vivo(S)?v:null;
  }finally{salir();if(st.cerrarReto===salir)st.cerrarReto=anterior}
}
// En las excursiones voluntarias todos pueden competir contra la marca de
// dos puntos. No se premia al primero en llegar ni se exige visitar la zona.
async function visita(A,i,id){
  const {S}=A;
  if(!S.mec||S.test||!vivo(S))return;
  const o=sello(S,id);
  if(o.veces[i])return;
  const v=await jugar(A,i,id,i,L('Dos puntos o más · Ganas 2 fichas','Two points or more · Win 2 coins'));
  if(v==null||!vivo(S))return;
  const res=anotar(S,i,id,v,1);
  if(!res)return;
  if(v>=2){A.addF(i,2);A.hud()}
}
// Todos disputan una manga por etapa. El pago se hace una sola vez, al
// terminar la última actuación, y el empate reparte una bolsa de cuatro.
async function etapa(A,i,id,r,total){
  const {S}=A;
  if(!S.mec||S.test||!vivo(S))return;
  const o=sello(S,id);
  if(o.cerrado||o.ronda[i]===S.round)return;
  const texto=L('Mejor suma · Hasta 4 fichas','Highest total · Up to 4 coins');
  const v=await jugar(A,i,id,r,L('Intento ','Try ')+(r+1)+'/'+total+'   ·   '+texto);
  if(v==null||!vivo(S))return;
  const res=anotar(S,i,id,v,total);
  if(!res)return;
  const {acaba,mejores}=res;
  let premio=0;
  if(acaba&&mejores.length){
    premio=Math.floor(4/mejores.length);
    for(const j of mejores)A.addF(j,premio);
    A.hud();
  }
  const panel=document.createElement('div');
  panel.className='ar-ov kt-reto';
  panel.innerHTML='<div class="kt-juego kt-marca"><small></small><b></b><div></div></div>';
  const [small,b,lista]=panel.firstChild.children;
  small.textContent=L(...titulos[id])+'  ·  '+(r+1)+'/'+total;
  b.textContent=acaba?(premio?(mejores.length>1?L('Empate','Tie'):L('Victoria','Victory'))+'   ·   +'+premio+L(' fichas',' coins'):L('Sin aciertos','No hits')):texto;
  for(const [j,p] of S.pl.entries()){
    const fila=document.createElement('span');fila.innerHTML='<b></b><strong></strong>';
    fila.firstChild.textContent=nombres(S,j);
    fila.lastChild.textContent=o.puntos[j]+' / '+(3*o.veces[j]);
    if(mejores.includes(j))fila.classList.add('kt-primero');
    lista.appendChild(fila);
  }
  document.body.appendChild(panel);
  let terminar;
  const cerrado=new Promise(ok=>terminar=ok);
  const cerrar=()=>{panel.remove();terminar()};
  S.st.cerrarMarca=cerrar;
  try{await Promise.race([cerrado,A.sleep(acaba?2400:1260)])}
  finally{cerrar();if(S.st.cerrarMarca===cerrar)delete S.st.cerrarMarca}
  return v;
}
G.FZ_RETOS={etapa,visita,anotar,puntos,reto};
})();
