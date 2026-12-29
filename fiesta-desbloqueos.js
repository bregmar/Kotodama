// El álbum se calcula al abrirlo, sin otra copia de los logros ni tocar
// pjSeen. Una visita aquí no consume el anuncio al elegir personaje.
(function(G){
'use strict';
const esc=s=>G.FZK.esc(String(s)),secreto=b=>b.secret||b.diff===6;
const insignia='<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#974322" d="M17 36 8 62l13-5 8 6 5-22 6 22 8-7 11 5-11-28Z"/><path fill="#ff856c" d="M17 36 9 58l12-6 6 6 6-18 8 18 7-7 8 5-9-23Z"/><circle cx="32" cy="26" r="23" fill="#d78331" stroke="#ffe8a6" stroke-width="3"/><circle cx="32" cy="25" r="18" fill="#ffcf5d"/><path fill="#814225" d="m32 10 4 10 11 1-8 8 2 10-9-5-9 5 2-10-8-8 11-1Z"/><path fill="#fffde3" d="m32 8 4 10 11 1-8 8 2 10-9-5-9 5 2-10-8-8 11-1Z"/></svg>';
function album(P){
  const I=G.FZ_PJINFO(),F=P.fiesta||{},abiertos=new Set(I.pjOpen(P)),B=G.FZ_BOARDS;
  const mapas=B.map((b,i)=>({b,i,r:G.FZ_RANK?.(i)??i})).sort((x,y)=>x.r-y.r).map(({b,i,r})=>{
    const ok=!!K.tester?.(P)||r<=(F.cleared||0);
    if(!ok&&secreto(b))return {oculto:true};
    return {ok,n:b.n,img:G.FZ_VISTA_MAPA(i),pie:ok?(r?'Ya puedes jugar aquí.':'Disponible desde el inicio.'):
      'Gana o consigue un sello en un tablero de nivel '+r+'.',nivel:r+1};
  });
  const personajes=I.PJ_SECRET.map(([k,n,pista])=>{
    const ok=abiertos.has(k);
    if(!ok&&!pista)return {oculto:true};
    const meta=k==='monje'?7:['buda','kodama'].includes(k)?B.length:1;
    const hechos=k==='monje'?G.FZ_RACHA?.(P):k==='buda'?F.top2?.length:k==='kodama'?F.portal?.length:0;
    return {ok,n,img:G.FZK.pjCut(k),pie:pista||'Ya puedes elegirlo en Fiesta.',meta,valor:ok?meta:Math.min(hechos||0,meta)};
  });
  return [personajes,mapas];
}
function mostrar(P,previo){
  const grupos=album(P),o=document.createElement('div');
  o.className='ar-ov dark fd-album';o.setAttribute('role','dialog');o.setAttribute('aria-label','Desbloqueables');
  o.innerHTML='<section><header>'+insignia+'<div><small></small><h2>Desbloqueables</h2></div><button id="fzbk">Volver</button></header>'+
    '<nav><button>Personajes</button><button>Tableros</button></nav><div class="fd-lista"></div></section>';
  const lista=o.querySelector('.fd-lista'),tabs=[...o.querySelectorAll('nav button')];
  o.querySelector('small').textContent=P.name||'Mi colección';
  function pintar(k){
    tabs.forEach((t,i)=>{
      t.setAttribute('aria-pressed',i===k);
      t.textContent=(i?'Tableros':'Personajes')+'  '+grupos[i].filter(x=>x.ok).length+'/'+grupos[i].length;
    });
    lista.classList.toggle('fd-mapas',!!k);
    lista.innerHTML=grupos[k].map(q=>{
      if(q.oculto)return '<button class="fd-carta fd-oculta" aria-label="???"><b>???</b></button>';
      const etiqueta=q.ok?(k?'Tablero desbloqueado':'Personaje desbloqueado'):'Cómo desbloquearlo';
      return '<button class="fd-carta '+(q.ok?'fd-ok':'')+'"><span class="fd-foto"><img src="'+esc(q.img)+'" alt="">'+
        (q.ok?insignia:'')+'</span><span class="fd-ficha"><strong>'+etiqueta+'</strong><b>'+esc(q.n)+'</b>'+
        (k?'<em>Nivel '+q.nivel+'</em>':'')+'<span>'+esc(q.pie)+'</span>'+
        (q.meta>1?'<span class="fd-avance"><progress max="'+q.meta+'" value="'+q.valor+'"></progress>'+q.valor+' / '+q.meta+'</span>':'')+
        '</span></button>';
    }).join('');
    lista.scrollTop=0;
    for(const b of lista.children){
      const ver=()=>b.scrollIntoView({block:'nearest',behavior:'instant'});
      b.onfocus=ver;b.onclick=()=>{ver();b.focus({preventScroll:true});};
    }
  }
  const volver=()=>{o.remove();previo.inert=false;previo.querySelector('#fz-premios')?.focus();};
  o.querySelector('#fzbk').onclick=volver;
  o.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();volver();}};
  tabs.forEach((t,i)=>t.onclick=()=>pintar(i));
  previo.inert=true;document.body.append(o);pintar(0);tabs[0].focus();
}
function boton(o,P){
  const b=document.createElement('button'),[grupo]=album(P);
  b.id='fz-premios';b.className='btn wide';b.innerHTML=insignia+'<b>Desbloqueables</b><span>'+grupo.filter(x=>x.ok).length+' / '+grupo.length+'</span>';
  b.onclick=()=>mostrar(P,o);o.querySelector('#fzst').before(b);
}
G.FZ_DESBLOQUEOS={boton,album};
})(K.games);
