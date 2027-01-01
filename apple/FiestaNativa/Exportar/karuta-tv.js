// Una misma mano de cartas, con la leyenda del mando de cada participante.
// Conservar los cuatro pulsadores originales en su rejilla para el enrutador.
const cinta=document.createElement('div');
cinta.className='kt-karuta';cinta.hidden=true;
cinta.innerHTML='<div class="kk-pregunta"></div><div class="kk-mazo"></div><div class="kk-barra"></div>';
document.getElementById('fzov').appendChild(cinta);
box.style.opacity='0';
const pregunta=cinta.firstElementChild,mazo=cinta.children[1],barra=cinta.lastElementChild;
const en=window.KFJ?.en;
const glosa=w=>en?['cherry blossom','mountain','fish','tea','cat','dog','moon','sun','rice ball','bamboo','shrine gate','dragon','sea','apple'][KARUTA.indexOf(w)]:w[2];
const cartas=Array.from({length:4},()=>{
  const c=document.createElement('div');c.innerHTML='<img alt=""><div></div>';mazo.appendChild(c);return c;
});
const teclas=()=>{
  const pads=Array.from(navigator.getGamepads?.()||[]).filter(Boolean);
  const pl=Object.getPrototypeOf(S0)?.pl||S0.pl;
  cartas.forEach((c,j)=>{
    const pie=c.lastElementChild;
    pie.innerHTML='';
    for(const i of hs){
      const bi=pl.indexOf(S0.pl[i]),gp=pads.find((g,k)=>G.GP?.playerOf(k)===bi);
      const marca=document.createElement('span'),icono=document.createElement('i');
      marca.textContent=(bi+1)+'P';
      marca.style.setProperty('--c',C.COLS[bi]||C.COLS[i]);
      const svg=G.FZ_TEAM?.mikoshi?.teclaDe?.(gp,'LUDR'[j]);
      if(svg)icono.style.backgroundImage='url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)+'")';
      else icono.textContent='←↑↓→'[j];
      marca.appendChild(icono);pie.appendChild(marca);
    }
  });
};
const eventos=['gamepadconnected','gamepaddisconnected','kotodama-pad'];
const repartir=(mano,ronda)=>{
  cinta.hidden=false;pregunta.textContent=(en?'Card ':'Carta ')+ronda+' / 12';
  barra.style.transform='scaleX(1)';
  cartas.forEach((c,j)=>{
    c.className='';c.firstElementChild.src=karUrl(mano[j]);c.dataset.id=mano[j][0];
    for(const m of c.lastElementChild.children)m.classList.remove('fallo');
  });
};
const mostrar=w=>{pregunta.textContent=KAR_KANA[w[1]]+'   '+w[1]+'   ·   '+glosa(w)};
const desacierto=(i,e)=>{
  const j=hs.indexOf(i),c=cartas.find(o=>o.dataset.id===e);
  if(j>=0)c?.lastElementChild.children[j]?.classList.add('fallo');
};
