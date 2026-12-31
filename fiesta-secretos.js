// Viajes de tablero. Sólo los datos en mec.secretos forman parte de la partida.
// No se conserva la escena entre decisiones. Los turnos se siguen guardando
// en el límite de siempre, antes de tirar y tras resolver la casilla.
(() => {
'use strict';
const G=K.games;
const mapa=S=>G.FZ_BOARDS?.[S?.bi]?.id;
const vivo=S=>!S.st?.dead&&(!G._fz||G._fz()===S);
const ocupados=new WeakSet(),escenas=new WeakMap();
function ficha(S){
  if(!S||S.test||!S.mec)return;
  try{if(localStorage.kFzSecretos==='0'||localStorage.kFzMec==='0')return;}catch{}
  return G.FZ_SECRETOS_MAPAS?.[mapa(S)];
}
function datos(S){
  return S.mec.secretos||={eventos:[],prev:[],hecho:[]};
}
function evento(S,id,valor){
  if(mapa(S)!==id||!ficha(S))return;
  const b=datos(S);
  if(!b.desde&&!b.eventos.includes(valor)&&b.eventos.length<4)b.eventos.push(valor);
}
function activo(S){
  const f=ficha(S),b=S?.mec?.secretos;
  return f&&b?.desde&&!b.cerrado&&S.round>=b.desde&&S.round<b.desde+b.total?f:null;
}
function contexto(S,i,n){
  const b=datos(S),r=S.round-b.desde,total=b.total;
  const ultimo=r===total-1&&S.pl.every((p,j)=>j===i||b.hecho[j]===S.round);
  return {S,i,p:S.pl[i],d:b.d,n,r,total,ultimo,prev:b.prev[i]||1};
}
function recordar(S,i,n){
  if(ficha(S)?.antes&&n>0)datos(S).prev[i]=n;
}
function iniciar(S){
  const f=ficha(S);
  if(!f||!vivo(S)||S.mec.secretos?.desde||!f.activar(S)||S.round>S.rounds)return;
  const b=datos(S);
  b.d=f.iniciar(S);
  b.total=Math.min(f.duracion,S.rounds-S.round+1);
  b.desde=S.round;
  return f;
}
const colores=['#ef4269','#488aff','#ecaa17','#2baf86'];
function medallon(g,img,j,x,y,r){
  if(!(r>.5))return;
  g.save();g.translate(x,y);
  g.beginPath();g.arc(0,0,r,0,2*Math.PI);
  g.fillStyle=colores[j%4];g.fill();g.strokeStyle='#2b1539';g.lineWidth=r*.16;g.stroke();
  g.strokeStyle='#fff4c6';g.lineWidth=r*.085;g.stroke();
  g.clip();
  if(img?.naturalWidth){
    g.drawImage(img,-r*1.36,-r*1.03,r*2.72,r*2.72);
  }else{
    g.fillStyle='#fff';g.font='900 '+r+'px sans-serif';g.textAlign='center';g.fillText('J'+(j+1),0,r*.34);
  }
  g.restore();
}
const nombres={nara:'Nara',yasaka:'Namba Yasaka',katsuoji:'Katsuō-ji',kasuga:'Kasuga Taisha',zojoji:'Zōjō-ji'};
const timbres={nara:760,yasaka:320,katsuoji:485,kasuga:970,zojoji:620};
function sonido(S,fase){
  const f=timbres[mapa(S)]||500;
  G.FZK?.tone?.(f,0,.24,'sine',.072,f*(fase==='entrada'?1.65:1.22));
  if(fase!=='elegir')G.FZK?.tone?.(1.97*f,.105,.32,'sine',.032,f*1.96);
}
// Un solo lienzo por decisión. No se abre un contexto WebGL adicional.
// El reloj de la escena se congela en pausa y al llevar la app al fondo.
function teatro(c,f){
  if(typeof document==='undefined'||!document.body)return;
  const {S,i,p}=c, id=mapa(S), st=S.st;
  const raiz=document.createElement('section');
  raiz.className='ar-ov fzs-viaje';
  raiz.setAttribute('role','dialog');
  raiz.setAttribute('aria-label',f.titulo);
  raiz.style.setProperty('--tinta',f.color);
  raiz.innerHTML='<div class="fzs-libro"><div class="fzs-arte"><canvas aria-hidden="true"></canvas></div>'+
    '<div class="fzs-guia"><div class="fzs-ruta"><span></span><i></i></div>'+
    '<div class="fzs-frase" aria-live="polite"><h2></h2><p></p></div><div class="fzs-acciones"></div></div></div>';
  const el=k=>raiz.querySelector(k),canvas=el('canvas'),g=canvas.getContext('2d');
  const quieto=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||localStorage.kFzCam==='0';
  const ligero=st.ahorro||st.rescate||quieto, k=ligero ? .65 : 1;
  canvas.width=960*k;canvas.height=540*k;
  if(!g)el('.fzs-arte').hidden=true;
  const retratos=S.pl.map(q=>{
    if(!q.c||!G.FZK?.img)return null;
    const img=new Image();
    img.src=G.FZK.img(q.c);
    return img;
  });
  const v={...c,retrato:(x,y,r,j=i)=>medallon(g,retratos[j],j,x,y,r)};
  let af=0,terminar,dibujo=!!g,t=0;
  document.body.appendChild(raiz);
  st.viajeActivo=raiz;
  escenas.set(S,cerrar);
  function cerrar(){
    if(escenas.get(S)!==cerrar)return;
    escenas.delete(S);
    terminar?.(-1);
    cancelAnimationFrame(af);
    raiz.remove();
    try{f.soltar?.(canvas);}catch(e){console.warn('Liberar viaje',e);}
    canvas.width=canvas.height=1;
    if(st.viajeActivo===raiz)delete st.viajeActivo;
  }
  function ver(fase,info,ms,op=-1,plan=null){
    return new Promise(res=>{
      const entrada=fase==='entrada', elegir=fase==='elegir', botones=el('.fzs-acciones');
      Object.assign(v,{fase,op,plan,resultado:fase==='resolver'?info:null});
      raiz.dataset.fase=fase;
      el('.fzs-ruta span').textContent=entrada?nombres[id]+' · Secreto':p.name+(c.n?' · Dado '+c.n:'');
      el('.fzs-ruta i').textContent=entrada?c.total+(c.total===1?' ronda':' rondas'):(c.r+1)+' / '+c.total;
      el('h2').textContent=info.titulo;
      el('p').textContent=info.texto;
      botones.replaceChildren();
      const inicio=performance.now();
      let prev=inicio,pintado=-100,trans=0,hecho=false;
      const fin=x=>{
        if(hecho)return;
        hecho=true;terminar=null;
        cancelAnimationFrame(af);
        res(x);
      };
      terminar=fin;
      if(elegir)info.opciones.forEach((opcion,j)=>{
        const b=document.createElement('button');
        b.type='button';b.disabled=ms>0;
        b.innerHTML='<b></b><small></small>';
        b.firstChild.textContent=opcion.nombre;
        b.lastChild.textContent=opcion.detalle;
        if(ms&&j===info.auto)b.classList.add('fzs-cpu');
        b.onclick=()=>{if(!b.disabled&&trans>=100&&!window.kPause?.paused)fin(j);};
        botones.append(b);
      });
      try{sonido(S,fase);}catch{}
      const cuadro=ahora=>{
        if(!vivo(S)||!raiz.isConnected)return fin(-1);
        const dt=Math.max(0,Math.min(100,ahora-prev));prev=ahora;
        if(!window.kPause?.paused&&!document.hidden){
          trans+=dt;t+=dt*.001;
          if(dibujo&&trans-pintado>=(ligero?65:32)){
            pintado=trans;
            v.t=quieto?1:t;v.u=quieto?1:Math.min(1,trans/(ms?ms*.78:940));
            g.save();
            try{g.scale(k,k);f.pintar(g,v);}
            catch(e){dibujo=false;console.warn('Viaje de Fiesta',id,e);}
            finally{g.restore();}
          }
          if(ms&&trans>=ms)return fin(elegir?info.auto:0);
        }
        af=requestAnimationFrame(cuadro);
      };
      cuadro(inicio);
    });
  }
  return {ver,cerrar};
}
async function ronda({S}){
  let escena;
  try{
    const f=iniciar(S);
    if(!f||!vivo(S)||G.FZ_ZONAS?.iniciar(S))return;
    const c=contexto(S,S.ord?.[0]??0,0);
    escena=teatro(c,f);
    await escena?.ver('entrada',{titulo:f.titulo,texto:f.entrada||f.pista},3200);
  }catch(e){console.warn('Apertura del viaje',e);}
  finally{escena?.cerrar();}
}
async function turno(A,i,n,antes=false){
  const {S}=A,f=activo(S);
  if(!f||!!f.antes!==antes||ocupados.has(S)||escenas.has(S)||!vivo(S))return;
  const b=datos(S);
  if(b.hecho[i]===S.round)return;
  ocupados.add(S);
  let escena,efecto;
  try{
    const c=contexto(S,i,n),plan=f.plan(c),humano=A.human(i);
    escena=teatro(c,f);
    // El viaje se ve y da su premio, pero elige solo: ya no pregunta en cada turno.
    const op=escena?await escena.ver('elegir',plan,humano?1500:1080,-1,plan):plan.auto;
    if(!vivo(S)||!plan.opciones[op])return;
    const resultado=f.resolver(c,op);
    if(!resultado)return;
    b.hecho[i]=S.round;
    if(resultado.cerrar)b.cerrado=true;
    efecto={sustituye:!!f.sustituye,pasos:Math.min(3,Math.max(0,resultado.pasos|0))};
    if(resultado.objeto){
      if(c.p.items.length<3&&G.FZ_ITEMS?.[resultado.objeto])c.p.items.push(resultado.objeto);
      else {resultado.fichas=2;resultado.texto='Recibes 2 fichas en su lugar.';}
    }
    if(resultado.fichas>0)A.addF(i,resultado.fichas);
    A.hud();
    await escena?.ver('resolver',resultado,c.ultimo||resultado.cerrar?2350:humano?1840:1210,op,plan);
  }catch(e){console.warn('Turno del viaje',e);}
  finally{escena?.cerrar();ocupados.delete(S);}
  return efecto;
}
G.FZ_SECRETOS={ronda,evento,recordar,turno,cerrar:S=>escenas.get(S)?.(),sustituye:S=>!!activo(S)?.sustituye||!!G.FZ_ZONAS?.activo(S),pista:S=>ficha(S)?.pista};
})();
