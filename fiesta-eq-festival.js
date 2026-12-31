// Una sola pantalla. El rol secreto no se incluye en la previa ni en las repeticiones.
(() => {
'use strict';
const G=K.games,A=G.FZ_MASCARAS,{modos,nombres,textos,roles,pistas,trad}=A;
function jugar(S,k){
  const modo=modos.indexOf(k),st=S.st,anterior=st.retoFiesta;
  if(!S.teams?.[1]?.length||!S.teams[0].length)return Promise.resolve({win:-1,sc:[0,0]});
  const s=A.iniciar(k,S.pl,S.teams);
  const panel=document.createElement('div'),cv=document.createElement('canvas');
  panel.style.cssText='position:absolute;inset:0;z-index:3;pointer-events:none;background:#171532;overflow:hidden';
  cv.style.cssText='display:block;position:absolute';
  panel.appendChild(cv);
  let decorado,pads,acum=0,acabado=false,cerrado=false,ultima=-1,eco=-2;
  const humanos=s.humanos.length;
  const ajustar=()=>{
    const w=innerWidth,h=innerHeight,movil=Math.min(w,h)<510,alto=h>w;
    const tv=!!window.KFJ_TV;
    const hueco=tv?82:movil?92:124;
    const inicio=tv?56:humanos>=2?hueco+36:Math.min(60,h*.12);
    const pie=humanos?hueco:8, lado=!tv&&humanos>2?(alto?64:112):0;
    const W=Math.max(180,w-2*lado),H=Math.max(160,h-inicio-pie);
    const r=Math.min(2,Math.sqrt((st.rescate||st.ahorro?440000:1030000)/(W*H)));
    const altura=Math.max(.52,Math.min(1.8,H/W));
    const a=Math.min(W,H/altura);
    cv.width=Math.round(a*r);cv.height=Math.round(a*altura*r);
    cv.style.width=a+'px';cv.style.height=a*altura+'px';
    cv.style.left=(w-a)*.5+'px';cv.style.top=inicio+(H-a*altura)*.5+'px';
    decorado?.soltar();decorado=A.teatro(cv,S.pl,modo);
    decorado.dibuja(s);
  };
  return new Promise((resolve,reject)=>{
    function oculta(){
      if(s.ver){
        s.ver=false;
        s.reloj=8;
        decorado?.dibuja(s);
      }
      for(const p of s.ps){p.dx=0;p.accion=false;}
    }
    function retirar(){
      const j=st.upd.indexOf(actualizar);
      if(j>=0)st.upd.splice(j,1);
      st._fzGo=false;
      pads?.off();pads=null;
      removeEventListener('resize',ajustar);
      removeEventListener('blur',oculta);
      document.removeEventListener('visibilitychange',oculta);
    }
    function cerrar(){
      if(cerrado)return;
      cerrado=true;retirar();st.cierresMini?.delete(cerrar);
      if(st.retoFiesta===panel)st.retoFiesta=anterior;
      panel.remove();decorado?.soltar();cv.width=0;
      if(!acabado)resolve({win:-1,sc:[0,0]});
    }
    function error(e){acabado=true;cerrar();reject(e);}
    function actualizar(_,dt){
      try{
        if(cerrado||st.dead||!cv.isConnected){cerrar();return;}
        if(document.hidden||window.kPause?.paused){oculta();return;}
        acum+=Math.min(.12,Math.max(0,dt));
        const fase=s.fase;
        while(acum>=A.paso&&!s.fin){A.avanzar(s);acum-=A.paso;}
        if(s.fase!==fase){
          if(s.fase==='jugar'){
            st._fzGo=true;
            G.FZK.sfx?.go?.();
          }
          if(s.fase==='final'){st._fzGo=false;st.toma?.cerrar?.(250);}
        }
        if(pads)for(const i of s.humanos){
          const p=s.ps[i];
          const etiqueta=s.fase==='papel'?(s.humanos[s.turno]===i?'Ver':'Espera'):
            s.fase!=='jugar'?'Espera':p.fuera?'Sueño':modo===3?'Elegir':p.listo?'Listo':
            modo===1?'Elegir':p.cd?'Espera':modo===0?(i===s.oni?'Mirar':'Correr'):(i===s.oni?'Lanzar':'Saltar');
          if(p.etiqueta!==etiqueta){p.etiqueta=etiqueta;pads.aviso(i,etiqueta==='Espera'?'espera':'ya',trad(etiqueta));}
        }
        if(s.t-ultima>=(st.ahorro?1/30:1/60)-.001||s.fin||s.fase!==fase){
          ultima=s.t;decorado.dibuja(s);
        }
        if(s.fin){
          acabado=true;retirar();resolve(A.resultado(s));
          if(!st.cierresMini)cerrar();
        }
      }catch(e){error(e);}
    }
    try{
      st.cierresMini?.add(cerrar);
      document.getElementById('fzov').appendChild(panel);st.retoFiesta=panel;
      if(modo===3){st.toma?.soltar?.();st.toma=null;}
      ajustar();
      const pausa=()=>document.hidden||window.kPause?.paused;
      if(humanos)pads=G.FZ_EQ.stickPads(S.pl,
        (i,x,y)=>{if(!pausa())A.orientar(s,i,x,y);},
        (i,b)=>{
          if(pausa()){oculta();return;}
          A.accion(s,i,b);
          if(modo===3&&(s.fase==='papel'||s.fase==='ocultar'))decorado.dibuja(s);
        },trad('Espera'));
      if(pads)for(const b of Object.values(pads.btns)){
        b.addEventListener('pointerdown',e=>{try{b.setPointerCapture(e.pointerId);}catch(_){}});
      }
      s.evento=(i,bien,fin)=>{
        st.grada?.dar?.(i,bien?fin?'triunfo':'alegria':'susto');
        st.toma?.punto?.(i,nombres[modo],fin?6:3);
        if(s.t-eco>.14||fin){
          eco=s.t;
          G.FZK.tone?.(fin?698:bien?523:262,0,.13,'sine',.068,bien?880:196);
          if(fin)G.FZK.sfx?.fan?.();
        }
      };
      addEventListener('resize',ajustar);addEventListener('blur',oculta);
      document.addEventListener('visibilitychange',oculta);
      st.upd.push(actualizar);actualizar(0,0);
    }catch(e){error(e);}
  });
}
function ejemplo(o,k){
  const caja=o.querySelector('.fz-mp-clip');if(!caja)return;
  const c=document.createElement('canvas');c.width=720;c.height=405;
  c.style.cssText='display:block;position:absolute;inset:0;width:100%;height:100%;object-fit:contain';
  c.setAttribute('aria-label',trad(nombres[modos.indexOf(k)]));
  caja.replaceChildren(c);caja.classList.remove('wait');
  const pl=['neko','kitsune','kappa','kodama'].map((pj,i)=>({name:['Sora','Rei','Kai','Hana'][i],kind:'cpu',lvl:1,c:{pj}}));
  const escena=A.teatro(c,pl,modos.indexOf(k));
  let semilla=319;
  function montar(){
    const s=A.iniciar(k,pl,[[0,1,2],[3]],()=>((semilla=Math.imul(semilla,1664525)+1013904223>>>0)/4294967296));
    s.reloj=.1;return s;
  }
  let s=montar(),antes=0,acum=0;
  const quieto=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function ver(t){
    if(!c.isConnected){escena.soltar();return;}
    if(!quieto)requestAnimationFrame(ver);
    if(!quieto&&(t-antes<42||document.hidden||window.kPause?.paused))return;
    acum+=quieto?2.2:Math.min(.1,(t-antes)/1000);antes=t;
    if(s.fin||s.t>7.2)s=montar();
    while(acum>=A.paso){A.avanzar(s);acum-=A.paso;}
    escena.dibuja(s);
  }
  requestAnimationFrame(ver);
}
const clip=G.FZ_CLIP,previa=G.FZ_PREVIA,pista=G.FZ_PISTA;
for(const [m,k] of modos.entries()){
  const id='e:'+k;
  G.FZ_TEAM[k]={
    n:nombres[m],e:['山','灯','鞠','月'][m],sz:['3v1','2v1'],noFace:true,noFit:true,noDress:true,ownEnd:true,
    secreto:m===3,festival:m,d:textos[m][0]+' '+textos[m][1],
    how:(i,pl,S)=>m===3?'Elige con la palanca · Confirma en secreto':
      S?.teams?.[1]?.includes(i)?A.instrucciones[m][1][4]:A.instrucciones[m][0][4],
    run:S=>jugar(S,k)
  };
  if(G.FZ_COMO)G.FZ_COMO[id]=textos[m];
  if(G.FZ_GPMAP)G.FZ_GPMAP[id]={s:m===0?'':'Elige con la palanca',b:[roles[m]]};
}
// En el vídeo antiguo las parejas solo pulsaban un botón. Mostrar
// ahora dos relevos completos, con los mismos glifos de la partida.
function muestraRelevo(o,pl){
  const zona=o.querySelector('.fz-mp-clip');
  if(!zona)return;
  const orden=G._fz?.()?.teams?.flat()||[0,1,2,3];
  const fila=['neko','kitsune','kodama','kappa'].map((k,i)=>pl?.[orden[i]]?.c?.pj||k);
  const boton=['Y','X','B','A'];
  const escena=document.createElement('div');escena.className='fq-muestra';
  for(const [i,k] of fila.entries()){
    const a=document.createElement('div'),img=document.createElement('img');
    img.src=G.FZK.pjCut(k);a.appendChild(img);a.appendChild(document.createElement('b'));
    escena.appendChild(a);
  }
  zona.replaceChildren(escena);zona.classList.remove('wait');
  let previo=-1;
  function turno(t){
    if(!escena.isConnected)return;
    const j=Math.floor(t/940);
    if(j!==previo){
      previo=j;
      const mandos=[];
      Array.from(navigator.getGamepads?.()||[]).filter(Boolean).forEach((gp,n)=>{
        const i=G.GP?.playerOf(n);if(i!=null)mandos[i]=gp;
      });
      Array.from(escena.children).forEach((a,i)=>{
        const k=j+(i>=2?1:0);
        a.classList.toggle('activo',i%2===k%2);
        const b=a.querySelector('b'),svg=G.FZ_TEAM.mikoshi.teclaDe(mandos[orden[i]],'ULRD'[k%4]);
        if(svg)b.innerHTML=svg;else b.textContent=boton[k%4];
      });
    }
    if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(turno);
  }
  requestAnimationFrame(turno);
}
if(G.FZ_GPMAP)G.FZ_GPMAP['e:mikoshi']={b:['Izquierda','Arriba','Derecha','Abajo']};
const nuestro=M=>M&&modos[M.festival]&&G.FZ_TEAM[modos[M.festival]]===M;
G.FZ_CLIP=M=>nuestro(M)||M===G.FZ_TEAM.mikoshi?'':clip?.(M);
G.FZ_PISTA=M=>nuestro(M)?{nivel:2,habilidad:['Reflejos','Estrategia','Esquiva','Atención'][M.festival],consejo:pistas[M.festival]}:pista?.(M);
if(previa)G.FZ_PREVIA=Object.assign(function(M,pl,tag,x){
  const o=previa(M,pl,tag,M.secreto?{...x,tp:null}:x);
  if(M===G.FZ_TEAM.mikoshi)muestraRelevo(o,pl);
  if(nuestro(M))ejemplo(o,modos[M.festival]);
  return o;
},previa);
})();
