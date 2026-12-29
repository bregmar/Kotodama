// Goshuinchō de viaje. Un solo reloj dibuja el trazo, el contacto del sello
// y la aparición del libro. La fecha es la que queda guardada en la partida.
(() => {
'use strict';
const G=K.games;
const suave=x=>x*x*(3-2*x);
const entre=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
const flor=(x,y,r)=>'<g transform="translate('+x+' '+y+') scale('+r+')">'+
 Array.from({length:5},(_,i)=>'<path transform="rotate('+i*72+')" d="M0 0 Q-15 -9 -5 -20L0 -17L5 -20Q15 -9 0 0" fill="#c45245"/>').join('')+
 '<circle cy="-1" r="4" fill="#ffe390"/></g>';
const columna=(txt,x,ini,largo,max,tinta)=>{
  const letras=Array.from(txt),paso=Math.min(max,largo/letras.length);
  return letras.map((letra,j)=>'<text x="'+x+'" y="'+(ini+(j+.86)*paso)+'" font-size="'+paso*.94+'" fill="'+tinta+'">'+letra+'</text>').join('');
};
function pagina(B,fecha,esc,marca,num){
  // El pincel traza un círculo abierto junto al nombre, no una animación
  // que intente imitar el orden de escritura de unos kanji mediante una fuente.
  const kanji=esc(B.kanji),d=esc(fecha);
  return `<svg class="fz-sumi-hoja" viewBox="0 0 620 588" aria-hidden="true" lang="ja" xmlns="http://www.w3.org/2000/svg">
   <defs>
    <linearGradient id="fg-papel"><stop stop-color="#d4b98b"/><stop offset=".07" stop-color="#f9e9c4"/><stop offset=".64" stop-color="#fff9e7"/><stop offset="1" stop-color="#f8e3bc"/></linearGradient>
    <linearGradient id="fg-laca" x2=".86" y2=".4"><stop stop-color="#4a1623"/><stop offset=".34" stop-color="#bd4533"/><stop offset=".45" stop-color="#eb7456"/><stop offset=".63" stop-color="#a42a24"/><stop offset="1" stop-color="#471220"/></linearGradient>
    <linearGradient id="fg-bambu"><stop stop-color="#321525"/><stop offset=".23" stop-color="#cf7c48"/><stop offset=".4" stop-color="#ffe19a"/><stop offset=".72" stop-color="#c68847"/><stop offset="1" stop-color="#49222b"/></linearGradient>
    <pattern id="fg-tejido" width="26" height="17" patternUnits="userSpaceOnUse"><path d="M0 0L13 8L26 0M0 9L13 17L26 9" fill="none" stroke="#ffd581" opacity=".25"/></pattern>
    <pattern id="fg-ondas" width="54" height="28" patternUnits="userSpaceOnUse"><path d="M0 28A27 27 0 0 1 54 28 M8 28A19 19 0 0 1 46 28 M16 28A11 11 0 0 1 38 28 M-27 13A27 27 0 0 1 27 13A27 27 0 0 1 81 13" fill="none" stroke="#c98247" stroke-width="2"/></pattern>
   </defs>
   <rect x="85" y="42" width="464" height="512" fill="#1b102a" opacity=".65" rx="18"/>
   <rect x="80" y="31" width="463" height="510" fill="#242946" stroke="#dca15c" stroke-width="5" rx="16"/>
   <rect x="83" y="34" width="457" height="504" fill="url(#fg-tejido)" rx="14"/>
   <path d="M107 519H518V62L533 54V516L522 526H107Z" fill="#c58c56" stroke="#ffdca1" stroke-width="3"/>
   <rect x="111" y="46" width="411" height="467" rx="4" fill="url(#fg-papel)"/>
   <path d="M111 49V509" stroke="#352139" stroke-width="6"/>
   ${[91,126,438,474].map(y=>'<path d="M79 '+y+'q23 -8 41 0" stroke="#ffe4a1" stroke-width="6" fill="none"/>').join('')}
   <path d="M116 414Q218 482 339 426T522 381V513H116Z" fill="url(#fg-ondas)" opacity=".24"/>
   <path d="M143 173L176 147L180 121L206 101M175 149L202 142L220 125M181 121L173 91" stroke="#784535" stroke-width="5" fill="none"/>
   ${flor(173,94,.75)}${flor(203,102,.9)}${flor(218,124,.56)}${flor(190,141,.44)}
   <rect x="131" y="65" width="372" height="428" fill="none" stroke="#c48a4a" stroke-width="2"/>
   <g text-anchor="middle" font-family="Yuji Syuku,Hiragino Mincho ProN,YuMincho,Noto Serif CJK JP,serif" font-weight="900">
    ${columna('奉拝',465,92,89,36,'#422939')}
    ${columna(d,151,206,259,19,'#57382e')}
    ${columna(kanji,310,114+(321-Math.min(86*kanji.length,321))/2,321,86,'#261d29')}
   </g>
   <text x="471" y="474" text-anchor="end" font-size="16" font-weight="800" fill="#784832">第 ${num} 印</text>
   <g class="fg-circulo" fill="none" stroke="#322333" stroke-linecap="round">
     <path d="M254 423 C128 355 195 65 349 120 C475 164 490 371 360 427" pathLength="1" stroke-width="13"/>
     <path d="M248 428 C114 351 195 52 350 112 C485 166 501 385 356 433" pathLength="1" stroke-width="3"/>
   </g>
   <g transform="translate(419 368) rotate(-8)">
    <g class="fg-sello"><svg x="-76" y="-76" width="152" height="152" viewBox="0 0 160 160">${marca}</svg></g>
    <g class="fg-tampon">
     <rect x="-70" y="-57" width="143" height="141" rx="14" fill="#74191b" opacity=".25"/>
     <rect x="-69" y="-68" width="138" height="138" rx="10" fill="url(#fg-laca)" stroke="#571329" stroke-width="5"/>
     <rect x="-61" y="-63" width="122" height="121" rx="6" stroke="#efbe65" fill="none" stroke-width="3"/>
     <circle cy="-4" r="48" fill="#69202b" stroke="#ecb85c" stroke-width="4"/>
     <path d="M-43 -8L-32 -63Q-30 -81 0 -81T32 -63L43 -8Q24 22 -16 15Q-38 10 -43 -8" fill="url(#fg-laca)"/>
     <ellipse cy="-61" rx="35" ry="24" fill="#671320" stroke="#ffd184" stroke-width="4"/>
     <g transform="translate(0 -59) scale(1 .72)">${flor(0,0,1.12)}</g>
    </g>
   </g>
   <g class="fg-fude">
    <path d="M0 0Q-23 -28 -12 -65H11Q18 -28 0 0" fill="#241b27"/>
    <path d="M-12 -65H11Q16 -43 9 -31Q-3 -46 -13 -33Z" fill="#f1dfc5"/>
    <rect x="-15" y="-323" width="30" height="266" rx="10" fill="url(#fg-bambu)" stroke="#582934" stroke-width="2"/>
    <path d="M-15 -95H15V-55H-15Z" fill="#26192a"/>
    <path d="M-15 -90H15M-15 -62H15M-15 -101H15" stroke="#ecbc59" stroke-width="4"/>
   </g>
  </svg>`;
}
G.FZ_GOSHUIN=async({ov,st,B,fecha,esc,marca,num,cpu,quieto})=>{
  if(quieto||localStorage.kCine==='0'||localStorage.kFzGoshuin==='0'||!marca)return;
  const el=document.createElement('div');
  el.className='fz-sumi-ceremonia';
  el.innerHTML=pagina(B,fecha,esc,marca,num)+'<button type="button" class="btn fz-cskip">Saltar</button>';
  const tinta=el.querySelector('.fg-circulo'),lineas=tinta.querySelectorAll('path');
  const arco=lineas[0];
  let largo;
  const hoja=el.querySelector('.fz-sumi-hoja');
  const fude=el.querySelector('.fg-fude'),sello=el.querySelector('.fg-sello'),tampon=el.querySelector('.fg-tampon');
  const snd=G.FZ_PINCEL?.snd;
  let cerrado=false,salir,escribe=false,golpe=false;
  const cierre=new Promise(r=>salir=r);
  const acabar=()=>{cerrado=true;salir();};
  const skip=el.querySelector('button');
  skip.onclick=e=>{e.stopPropagation();acabar();};
  function cuadro(t){
    if(cerrado)return;
    const trazo=suave(entre(t,.13,.54)),cae=suave(entre(t,.55,.695)),sube=suave(entre(t,.715,.87));
    el.style.opacity=Math.min(suave(entre(t,0,.105)),1-suave(entre(t,.955,1)));
    const entrada=1-suave(entre(t,0,.24)),pulso=1-suave(Math.min(1,Math.abs(t-.698)*10));
    hoja.style.transform='rotate('+(-4-3*entrada)+'deg) scale('+(1-.065*entrada-.012*pulso)+')';
    for(const p of lineas)p.setAttribute('stroke-dasharray',trazo+' 2');
    arco.setAttribute('stroke-width',String(8+6*Math.sin(trazo*Math.PI)));
    tinta.setAttribute('opacity',trazo?String(.82-.37*suave(entre(t,.56,.78))):'0');
    fude.setAttribute('opacity',Math.min(entre(t,.035,.13),1-entre(t,.54,.607)));
    const pt=arco.getPointAtLength(largo*trazo);
    fude.setAttribute('transform','translate('+pt.x+' '+(pt.y-42*(1-entre(t,.04,.13)))+') rotate('+(30+15*trazo)+')');
    if(!escribe&&t>=.13){escribe=true;snd?.brushOn();}
    if(escribe&&!golpe)snd?.brush(t<.54 ? .52 : 0);
    if(!golpe&&t>=.695){golpe=true;snd?.brushOff();snd?.stamp();}
    sello.setAttribute('opacity',t>=.695?'1':'0');
    tampon.setAttribute('opacity',Math.min(entre(t,.54,.61),1-entre(t,.77,.87)));
    const y=-156*(1-cae)-120*sube,z=1+.4*(1-cae)+.22*sube;
    tampon.setAttribute('transform','translate('+(46*(1-cae)+86*sube)+' '+y+') scale('+z+')');
  }
  st.finGoshuin=acabar;
  try{
    ov.appendChild(el);largo=arco.getTotalLength();cuadro(0);snd?.page();
    await Promise.race([st.tween(cpu?1480:num>1?2120:2680,cuadro,t=>t),cierre]);
  }finally{
    cerrado=true;snd?.brushOff();el.remove();
    if(st.finGoshuin===acabar)delete st.finGoshuin;
  }
};
})();
