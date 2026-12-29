// Tres encuentros de la ronda. Sólo viajan datos simples en S.mec.
(() => {
'use strict';
const G=K.games, vivo=s=>!s.st.dead && G._fz()===s;
const activo=()=>{try{return localStorage.kFzFeria!=='0';}catch(_){return true;}};
const tintas=['#ff727b','#58d7ff','#ffd85b','#7be6a2'];
const ferias=['guardian','deseo','puesto'];
function agenda(n,semilla) {
  if(n<3)return {};
  const huecos=n>=8?[Math.round(.25*n),Math.round(.54*n),Math.round(.8*n)]:n>=5?[2,n-1]:[2];
  const lista=ferias.slice();
  if(semilla%2)lista.reverse();
  return Object.fromEntries(huecos.map((r,i)=>[r,lista[(i+Math.floor(semilla/2))%3]]));
}
function mercado(s) {
  return s.pl.map((p,i)=>i).sort((a,b)=>s.pl[a].lan-s.pl[b].lan || s.pl[a].f-s.pl[b].f ||
    (a+s.round)%s.pl.length-(b+s.round)%s.pl.length).find(i=>s.pl[i].f>=2);
}
// Las estampas se componen con trazados propios. No crean un lienzo WebGL adicional.
const estrella=(x,y,t)=>'<path transform="translate('+x+' '+y+') scale('+t+')" fill="#fff8bf" d="M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10"/>';
function telon(tipo,centro) {
  const cielo=tipo==='guardian'?'#c4485a':tipo==='puesto'?'#cc674e':'#347cc1';
  return `<svg class="feria-art" viewBox="0 0 520 200" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="ff-cielo" x2="0" y2="1"><stop stop-color="#101334"/><stop offset=".86" stop-color="${cielo}"/><stop offset="1" stop-color="#ffc07a"/></linearGradient>
    <linearGradient id="ff-oro" x2="0" y2="1"><stop stop-color="#fff7ba"/><stop offset=".45" stop-color="#ffb637"/><stop offset="1" stop-color="#b54c27"/></linearGradient></defs>
    <rect width="520" height="200" rx="20" fill="url(#ff-cielo)"/>
    <circle cx="258" cy="91" r="83" fill="#fff7c5" opacity=".23"/><circle cx="258" cy="91" r="72" fill="#ffeab7"/>
    ${Array.from({length:43},(_,i)=>estrella((i*157)%514,7+i*47%116,i%7===1?.68:.2)).join('')}
    <path d="M0 110Q30 90 120 125L210 155L324 138Q438 77 520 103V200H0" fill="#362454" opacity=".7"/>
    <path d="M0 159Q104 117 220 185Q362 169 520 130V200H0" fill="#141936"/>
    ${centro}</svg>`;
}
function demonio(vida,turno,signo) {
  const mitad=lado=>`<g transform="translate(260 0) scale(${lado} 1)" stroke="#381831" stroke-width="4" stroke-linejoin="round">
    <path fill="#311f47" d="M-5 40Q45 0 89 46L128 41L97 76L124 96L99 108L114 139L84 127L70 171L0 159"/>
    <path fill="url(#ff-oro)" d="M36 48Q74 40 76 6Q99 46 72 71L42 68Z"/>
    <path fill="#eb5041" d="M-4 52Q35 26 81 68L86 104L66 145L62 173L0 182"/>
    <path fill="#ff9771" stroke="none" d="M3 54L47 49L9 76Z"/>
    <path fill="#432039" d="M13 99L24 81L81 72L60 86Q66 118 26 112Z"/>
    <path fill="#ffdf63" stroke="none" d="M22 99L62 87Q57 114 22 99Z"/>
    <circle cx="41" cy="96" r="6" fill="#41142e" stroke="none"/>
    <path d="M13 94L26 75L71 67" stroke="#fff0b0" stroke-width="7" fill="none"/>
    <path fill="none" d="M26 126L59 120M28 135L55 133" stroke="#a53536"/>
    <path fill="#391d3e" d="M0 143L45 134L30 159L0 168"/>
    <path fill="ivory" d="M27 155L43 122L47 145Z"/>
    <g transform="translate(152 0)"><path d="M-21 178Q-47 119 -32 86Q0 62 32 91L38 179Z" fill="#663655"/>
    <path d="M-38 149L41 145L42 185L-34 191Z" fill="url(#ff-oro)"/>
    <path fill="#df4940" d="M-42 130Q-73 111 -39 89Q-37 74 -18 76Q-4 63 14 77Q33 74 37 96L28 130Z"/><path fill="none" d="M-19 79L-20 104M14 78L10 103M-40 91Q-3 98 -11 117L-38 119"/></g></g>`;
  return telon('guardian',`<g class="feria-oni">${mitad(-1)}${mitad(1)}
    <path fill="#ffcb4f" stroke="#6c2140" stroke-width="3" d="M260 37L277 58L260 80L243 58Z"/>
    <path fill="#ae3336" d="M260 93L279 123L260 127L241 123Z"/></g>
    <g transform="translate(260 183)">${Array.from({length:signo},(_,j)=>`<rect x="${(j-signo/2)*34+1}" y="-8" width="32" height="14" rx="6" stroke="#fff1ac" stroke-width="2" fill="${j<vida?'#fc5b4c':'#312345'}"/>`).join('')}</g>
    <g transform="translate(${turno===0?49:471} 50)"><circle r="23" fill="#ffcd54" stroke="white" stroke-width="4"/><path d="M0 -16V5M0 10V15" stroke="#7f2629" stroke-width="7"/></g>`);
}
const pictos=[
 'M14 -26A29 29 0 1 0 27 14A25 25 0 0 1 14 -26',
 'M-12 0Q4 -30 32 0Q4 30 -12 0L-31 14L-31 -14ZM15 0a4 4 0 1 1 0 .1Z',
 'M-32 -25L-4 -4L16 -32L12 -4L31 -14L23 4L1 21L-26 8L-6 8Z',
 'M-32 14H32L16 24H-15ZM0 -32V9H-28Q-23 -17 0 -32M4 -24Q22 -13 25 9H4Z',
 'M0 -31L8 -10L30 -9L13 5L19 27L0 14L-19 27L-13 5L-30 -9L-8 -10Z',
 'M-31 -25Q-5 -23 0 -3Q5 -23 31 -25Q38 -1 17 4Q34 12 16 26Q5 27 0 9Q-5 27 -16 26Q-34 12 -17 4Q-38 -1 -31 -25'
];
function ramas(tiras=[],alumbra=-1,firmas=[]) {
  let hojas='',papel='';
  for(let j=0;j<4;j++){
    const x=100+j*106,y=42+(j%2)*16;
    hojas+=`<path d="M${x} ${y}q-28 -38 -67 -26q26 21 67 26q40 -36 64 -21q-35 18 -64 21" fill="#42b998" stroke="#1a746d" stroke-width="3"/>`;
    if(tiras[j]!=null)papel+=`<g class="feria-papel" style="animation-delay:-${j*.71}s"><path stroke="#ffeec2" d="M${x} ${y}v22"/>
      <g transform="translate(${x} ${y+20}) rotate(${j%2?8:-6})"><rect x="-22" width="44" height="103" rx="3" fill="${tintas[j]}" stroke="${alumbra===j?'#fffcba':'#fff8'}" stroke-width="${alumbra===j?6:2}"/>
      <circle cy="8" r="3" fill="#483c55"/><path d="M-14 18H14M-14 88H14" stroke="#fff9"/>
      <text y="57" text-anchor="middle" fill="#2c2042" font-size="34" font-weight="900">${['福','守','友','風'][tiras[j]]}</text>
      ${firmas[j]==null?'':'<path transform="translate(0 74) scale(.36)" fill="#38233d" d="'+pictos[firmas[j]]+'"/>'}</g></g>`;
  }
  return telon('deseo',`<path d="M-12 178Q42 3 207 52T534 36" stroke="#76d588" stroke-width="12" fill="none"/>${hojas}${papel}`+
    (alumbra<0?'':Array.from({length:11},(_,i)=>`<path class="feria-lluvia" style="animation-delay:-${i*.13}s" d="M${i*59} 3l-66 74" stroke="#fff7c5" stroke-width="3"/>`).join('')));
}
function buhonero() {
  return telon('puesto',`<path d="M77 197V44H443V197" fill="#49213a" stroke="#ab4939" stroke-width="15"/>
  <path d="M25 63L93 9H427L495 63Z" fill="#255567" stroke="#112344" stroke-width="6"/>
  ${Array.from({length:9},(_,i)=>`<path d="M${26+52*i} 60l${i<4?10:i>4?-10:0} -12h50l4 12v12q-26 18 -54 0Z" fill="${i%2?'#fff2bf':'#ec5350'}"/>`).join('')}
  <g class="feria-oni" stroke="#462241" stroke-width="4"><path d="M189 186Q221 111 255 138Q298 111 332 186" fill="#39848e"/>
  <path d="M200 129L185 65L231 88Q260 76 289 88L335 65L320 129Q302 167 260 163Q218 167 200 129Z" fill="#ff973f"/>
  <path d="M200 131Q211 91 260 143Q313 91 320 131Q284 178 260 172Q224 178 200 131Z" fill="#fff6d9" stroke="none"/>
  <path d="M217 132q10 -17 22 0M281 132q10 -17 22 0" stroke-width="6" fill="none"/>
  <path fill="#332035" d="M250 141h20q-10 20 -20 0"/>
  <path fill="#2a4269" d="M177 97Q199 59 260 44Q321 59 343 97Z"/>
  <circle cx="260" cy="77" r="12" fill="url(#ff-oro)"/></g>
  ${[104,416].map(x=>`<g transform="translate(${x} 122)"><ellipse rx="28" ry="39" fill="#ff7642" stroke="#ffcd74" stroke-width="4"/><path d="M-12 -41H12M-12 41H12" stroke="#321f37" stroke-width="10"/><text y="13" font-size="32" font-weight="bold" text-anchor="middle" fill="#fffddb">市</text></g>`).join('')}
  <path d="M47 186H473" stroke="#a74d37" stroke-width="21"/><path d="M46 178H474" stroke="#ffd271" stroke-width="6"/>`);
}
const ficha=(nombre,nota)=>'<span class="fz-regalo"><b>'+nombre+'</b><small>'+nota+'</small></span>';
const papel=(art,titulo,texto,pie)=>art+'<small class="feria-pie">'+pie+'</small><h3>'+titulo+'</h3><p>'+texto+'</p>';
const modo=s=>'fz-encuentro fz-feria'+(G.FZ_NOCHE?.ver(s)?' fz-teatro':'');
async function elegir(A,i,art,titulo,texto,botones,cpu) {
  const {S:s}=A;
  if(!A.human(i))return cpu;
  s.who=i;
  const pie='<span style="color:'+tintas[i]+'">'+A.esc(s.pl[i].name)+'</span> · Ronda '+s.round;
  const resultado=await A.ask(papel(art,titulo,texto,pie),botones,[],modo(s));
  if(vivo(s)) A.sfx.hit?.();
  return resultado;
}
async function revelar(A,art,titulo,texto) {
  const s=A.S;
  s.who=null;
  const o=G.FZK.ovl('<div class="modal center fz-ask fzq">'+papel(art,titulo,texto,'Fiesta Kotodama')+'</div>',modo(s));
  try {
    A.sfx.event?.();
    await A.sleep(2350);
  } finally {o.remove();}
}
// Cada asalto admite un solo escudo eficaz. Alternar con la fuerza del
// equipo permite ganar. El golpe del oni devuelve dos puntos si nadie cubre.
function asalto(vida,ataques,embiste) {
  const proteccion=ataques.includes(1);
  const golpes=ataques.filter(a=>a===0).length;
  return Math.max(0,vida-golpes+(embiste&&!proteccion?2:0));
}
// La segunda oleada contesta a la primera. El orden corresponde a los
// asientos del turno, sin revelar el resultado de ninguna tirada futura.
const escuelas={
  sensoji:['Las dos campanas','Eco del portal','Campana', '2000','0002',0xefa249],
  chureito:['Tifón de pétalos','Vuelo en picado','Abanico','1010','0202',0xff91be],
  katsuoji:['Siete caídas','Salto del Daruma','Pincel','0200','1000',0xf56053],
  kinkakuji:['Ola del espejo','Reflejo del lago','Espejo','2010','0102',0x6decdf],
  ginkakuji:['Eclipse de plata','Luna creciente','Luna','0202','2020',0xb2b9ff],
  yasaka:['Cadena de rayos','Doble trueno','Tambor','0120','2100',0xc798ff],
  nara:['Estampida','Bosque dormido','Flauta','1100','0020',0xaee873],
  shibuya:['Cruce de neón','Último convoy','Señal','1020','2010',0x44e4ff],
  kasuga:['Luces del cedro','Senda de brasas','Farol','2200','0011',0xf2a955],
  zojoji:['Viento del alba','Sol naciente','Pluma','0210','0021',0xffcf61]
};
function oleada(id,n,k,voltear){
  const e=escuelas[id]||escuelas.sensoji;
  const orden=Array.from(e[3+k],Number);
  // En partidas de dos o tres se conserva al menos un contragolpe.
  const notas=orden.slice(0,n);
  if(!notas.some(Boolean))notas[n-1]=orden.find(Boolean);
  if(!notas.includes(0))notas[n-1]=0;
  if(voltear)notas.reverse();
  return {nombre:e[k],util:e[2],notas,color:e[5]};
}
function resolver(notas,elecciones){
  let puntos=0,serie=0,max=0;
  for(let j=0;j<notas.length;j++){
    if(notas[j]===elecciones[j]){
      serie++;max=Math.max(max,serie);
      // La campana rompe la coraza. El escudo refleja un solo impacto.
      puntos+=notas[j]===2?2:1;
    }else serie=0;
  }
  return {puntos,max};
}
// La luz recorre el arco entre dos topes. Un toque en la zona ancha
// enciende el farol. El centro dorado concede un segundo punto.
function medir(arco,ancho){
  const d=Math.abs(arco-.5);
  return d<=ancho*.42?2:d<=ancho?1:0;
}
function rondaLuz(id,n,farol){
  const notas=oleada(id,n,0,false).notas;
  const pulsos=farol?2:3;
  return Array.from({length:pulsos},(_,j)=>{
    const k=notas[j%n];
    return {ms:(farol?1970:1690)-85*j+100*k,ancho:.207-.017*j,signo:k};
  });
}
// El gesto y la luz comparten reloj, incluso si Safari ralentiza la pestaña.
// La única entrada es el botón de cada participante. Nadie espera a otro.
async function encender(A,farol){
  const s=A.S,n=s.pl.length,id=G.FZ_BOARDS?.[s.bi]?.id,st=s.st;
  const show=G.FZ_NOCHE?.ver(s), plan=rondaLuz(id,n,farol);
  const humanos=s.pl.map((p,i)=>A.human(i)), puntos=s.pl.map(()=>0);
  const eleccion=s.pl.map(()=>[]),meta=Math.ceil(plan.length*n*.64);
  const turno=farol?'Faroles del río':show?.nombre||'El guardián';
  const ov=st.host?.closest('#fzov');
  if(humanos.some(Boolean)&&typeof document!=='undefined'&&(!ov||!G.FZK?.pads))return;
  if(!humanos.some(Boolean)||!ov||!G.FZK?.pads){
    // Partidas automáticas y reproducciones de reglas sin escenario.
    return {puntos:puntos.fill(plan.length),meta,perfecto:true,racha:n};
  }
  const sencillo=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const fondo=document.createElement('aside');
  fondo.className='ff-pulso'+(show?'':' ff-papel')+(farol?' ff-rio':'');
  const art=farol?telon('deseo',[-1,0,1].map((d,j)=>
    '<g transform="translate('+(260+126*d)+' '+(104-Math.abs(d)*22)+')">'+
    '<path d="M0 -120V57" stroke="#ffe28c" stroke-width="3"/><ellipse rx="48" ry="57" fill="'+['#d84b49','#008485','#ed9225'][j]+'" stroke="#ffde76" stroke-width="5"/>'+
    '<path d="M-26 -54H26M-26 54H26" stroke="#441e3a" stroke-width="12"/><path d="'+pictos[(j+s.round)%6]+'" fill="#fff4b2"/></g>').join('')):demonio(meta,0,meta);
  fondo.innerHTML=(show?'':art)+'<div class="ff-tiro"><h3>'+turno+'</h3><div class="ff-metas"></div>'+
    '<div class="ff-pista"><i></i><em></em><b></b></div><strong></strong>'+
    '<small>'+(farol?'Acierta para ganar hasta 2 fichas':'Juntos · Enciende '+meta+' luces para vencer')+'</small></div>';
  const ficha=fondo.querySelector('.ff-tiro'),pista=fondo.querySelector('.ff-pista');
  const flecha=pista.querySelector('b'),titulo=ficha.querySelector('strong'),fila=ficha.querySelector('.ff-metas');
  let tiempo=0,previo=performance.now(),etapa=-1,inicio=1750,cerrado=false,raf=0,salir,limpiar,racha=0,total=0;
  const pads=[],hum=ov.classList.contains('fz-has-top');
  const marca=()=>{fila.innerHTML=farol?puntos.map((v,i)=>'<span style="--t:'+tintas[i]+'">J'+(i+1)+' · '+Math.min(2,v)+'</span>').join(''):
    Array.from({length:meta},(_,i)=>'<i class="'+(i<total?'ff-si':'')+'"></i>').join('')};
  const aviso=(i,t,estado)=>{
    const pad=pads[i];if(!pad)return;
    pad.dataset.luz=estado;
    const b=pad.querySelector('b');if(b)b.textContent=t;
  };
  let ultimo=-1000;
  function tocar(i,instante){
    const p=plan[etapa];
    if(!p||!vivo(s)||cerrado||window.kPause?.paused||document.hidden||tiempo<inicio||tiempo>inicio+p.ms||eleccion[i][etapa]!=null)return;
    const v=medir(humanos[i]?(tiempo-inicio)/p.ms:instante,p.ancho);
    eleccion[i][etapa]=v;
    // Un crítico anima el impacto, sin dar al solista dos votos en el equipo.
    puntos[i]+=farol?v:Math.min(v,1);
    total+=Math.min(1,v);
    aviso(i,v===2?'¡Centro!':v?'¡Bien!':'Casi',v?'bien':'tarde');
    if(v){
      if(humanos[i]&&tiempo-ultimo>100){
        ultimo=tiempo;G.FZ_FINAL?.snd?.taiko?.(0,.42);
        if(!sencillo)ficha.animate?.([{transform:'translateY(0)'},{transform:'translateY(-5px)'},{transform:'translateY(0)'}],{duration:232});
      }
      show?.actualizar(2);
    }
    marca();
  }
  function paso(){
    if(!vivo(s)||!fondo.isConnected)return salir();
    const ahora=performance.now();
    if(!document.hidden&&!window.kPause?.paused)tiempo+=Math.min(66,Math.max(0,ahora-previo));
    previo=ahora;
    if(etapa===-1&&tiempo>=inicio)etapa=0;
    const p=plan[etapa];
    if(p&&tiempo>=inicio){
      if(!p.abierto){
        p.abierto=true;
        show?.ataque?.(p.signo,(escuelas[id]||escuelas.sensoji)[5],etapa%2);
        pista.style.setProperty('--oro',p.ancho*100+'%');
        pista.classList.remove('ff-cierra');
        humanos.forEach((h,i)=>{if(h)aviso(i,'Espera','espera')});
      }
      const u=Math.max(0,Math.min(1,(tiempo-inicio)/p.ms));
      const meta=medir(u,p.ancho)>0;
      flecha.style.left=(etapa%2?1-u:u)*100+'%';
      pista.classList.toggle('ff-ya',meta);
      const linea=(meta?'¡Ahora!':'Toca en el centro')+' · '+(etapa+1)+' / '+plan.length;
      if(titulo.textContent!==linea)titulo.textContent=linea;
      if(meta&&!p.sonido){p.sonido=true;G.FZ_FINAL?.snd?.chime?.(.04);}
      humanos.forEach((h,i)=>{
        if(eleccion[i][etapa]!=null)return;
        if(h){if(meta&&pads[i]?.dataset.luz!=='listo')aviso(i,'¡Toca!','listo');}
        else if(u>=p.cpu[i])tocar(i,p.cpu[i]);
      });
      if(u===1){
        let juntos=0;
        for(let i=0;i<n;i++){
          if(eleccion[i][etapa])juntos++;
          else if(eleccion[i][etapa]==null)aviso(i,'Se pasó','tarde');
        }
        racha=Math.max(racha,juntos);
        etapa++;inicio=tiempo+330;
        pista.classList.add('ff-cierra');
        if(etapa===plan.length){cerrado=true;titulo.textContent=farol?'¡Al cielo!':total+' luces';}
      }
    }else if(cerrado&&tiempo>=inicio)return salir();
    raf=requestAnimationFrame(paso);
  }
  // El rendimiento y el número de cuadros nunca cambian la suerte de la CPU.
  for(const p of plan)p.cpu=s.pl.map((q,i)=>{
    const nivel=Math.min(2,Math.max(0,Math.round(q.lvl??1)));
    const f=((s.round*17+s.bi*11+i*31+plan.indexOf(p)*43)%101)/101;
    return .5+(f-.5)*[.58,.44,.385][nivel];
  });
  try{
    s.who=null;
    ov.appendChild(fondo);marca();titulo.textContent='Toca al pasar por el centro';
    limpiar=G.FZK.pads(s.pl,'tap',tocar);
    const controles=ov.querySelector('.fz-pads:last-child');
    if(controles){controles.dataset.edges='1';controles.classList.add('ff-manos');}
    const lista=controles?.querySelectorAll('.fz-pad')||[];
    let j=0;
    humanos.forEach((h,i)=>{if(h){pads[i]=lista[j++];aviso(i,'Prepárate','espera')}});
    previo=performance.now();
    await new Promise(res=>{salir=st.finCuento=res;paso();});
  }finally{
    cancelAnimationFrame(raf);limpiar?.();fondo.remove();
    ov.classList.toggle('fz-has-top',hum);
    if(st.finCuento===salir)delete st.finCuento;
  }
  if(!cerrado||!vivo(s))return;
  return {puntos,meta,perfecto:total===plan.length*n,racha};
}
async function guardian(A,f){
  const s=A.S,r=await encender(A,false);
  if(!r||!vivo(s))return;
  const juntos=r.puntos.reduce((x,y)=>x+y,0);
  f.victoria=juntos>=r.meta;f.perfecto=r.perfecto;f.cadena=r.racha;
  const max=Math.max(...s.pl.map(p=>p.lan||0));
  const premios=s.pl.map(p=>f.victoria?(p.lan<max?2:1):0);
  G.FZ_NOCHE?.ver(s)?.actualizar(f.victoria?3:1);
  s.pl.forEach((p,j)=>{
    if(premios[j])A.addF(j,premios[j]);
    A.act(p.obj,premios[j]?'cheer':'bow',1.65);
  });
  const maxHumano=Math.max(...r.puntos.filter((_,i)=>A.human(i)));
  const protagonista=r.puntos.findIndex((v,j)=>A.human(j)&&v===maxHumano);
  if(protagonista>=0)K.VOZ?.jugada?.(s.pl[protagonista].c?.pj,f.victoria);
  const regalo=premios.map((v,i)=>A.esc(s.pl[i].name)+' +'+v).join(' · ');
  await revelar(A,demonio(0,0,r.meta),f.perfecto?'¡Todos a una!':f.victoria?'¡Guardián vencido!':'¡Casi!',
    juntos+' luces · '+(f.victoria?regalo:'Conserváis vuestras fichas.'));
}
const deseos=['Que lluevan fichas','Que me protejan','Que gane mi grupo','Que me lleve el viento'];
const cuentos=[
 ['Luna de la abundancia','Carpa de oro','Mil grullas de fortuna'],
 ['Escudo de luna','Guardiana del río','Las alas del refugio'],
 ['Una luna para todos','El río que nos une','La bandada de amigos'],
 ['Brisa de luna','Viento de la ribera','Vuelo en compañía']
];
async function deseo(A,f) {
  const s=A.S, tiras=[], dedicatorias=['en el cielo','junto al río','con mis amigos'];
  f.firmas=[];
  for(let i=0;i<s.pl.length;i++){
    const k=await elegir(A,i,ramas(tiras,-1,f.firmas),'Tanabata · Escribe un deseo',
      'Elige qué escribir en tu cinta. Una estrella cumplirá un deseo.',
      [ficha('Fortuna','3 fichas para mí'),ficha('Refugio','Evitar una roja'),ficha('Amistad','1 ficha para todos'),ficha('Viento','+2 al dado normal')],
      s.pl[i].f<12?0:s.pl[i].deseoFeria?2:1+Math.floor(Math.random()*3));
    if(!vivo(s)||!Number.isInteger(k)||!deseos[k])return;
    tiras.push(k);
    // Cada personaje firma su cinta en el mismo gesto de pedir el deseo.
    const sello=Array.from(s.pl[i].c?.pj||String(i)).reduce((n,c)=>n+c.charCodeAt(0),k)%3;
    f.firmas.push(sello);
    G.FZ_NOCHE?.ver(s)?.actualizar(2,tiras.length);
  }
  const j=Math.floor(Math.random()*tiras.length), k=tiras[j];
  f.cintas=tiras; f.estrella=j;f.brilla=s.round+1;
  G.FZ_NOCHE?.ver(s)?.actualizar(3,tiras.length);
  if(!k)A.addF(j,3);
  else if(k===1)s.pl[j].deseoFeria=true;
  else if(k===3)s.pl[j].vientoFeria=true;
  else s.pl.forEach((p,i)=>A.addF(i,1));
  A.act(s.pl[j].obj,'cheer',2);
  G.FZ_FINAL?.snd?.chime?.(.04);
  await revelar(A,ramas(tiras,j,f.firmas),cuentos[k][f.firmas[j]],
    A.esc(s.pl[j].name)+' · «'+deseos[k]+', '+dedicatorias[f.firmas[j]]+'». '+['Gana 3 fichas.','La próxima roja no le quita fichas.','Todos ganan una ficha.','Suma 2 pasos al próximo dado normal sin otro premio de la feria.'][k]);
}
// Las diez piezas se consumen una sola vez. Las del dado sólo responden
// al dado libre, nunca alteran la tirada de un dado comprado o lento.
const reliquias={
  sensoji:['Suma 1 paso',n=>1],
  chureito:['Con 1 o 2, vuela hasta 5',n=>n<=2?5-n:0],
  katsuoji:['Con un 1 avanza 6',n=>n===1?5:0],
  kinkakuji:['Con 1, 2 o 3, duplica',n=>n<=3?n:0],
  ginkakuji:['Dado par, suma 2',n=>n%2?0:2],
  yasaka:['Con 5 o 6, suma 3',n=>n>=5?3:0],
  nara:['Dado impar, suma 2',n=>n%2?2:0],
  shibuya:['Si sale menos de 4, avanza 4',n=>Math.max(0,4-n)],
  kasuga:['Con 2 o 4, suma 3',n=>n===2||n===4?3:0],
  zojoji:['Con 3 o 6, suma 4',n=>n%3?0:4]
};
const pieza=s=>reliquias[G.FZ_BOARDS?.[s.bi]?.id]||reliquias.sensoji;
async function puesto(A,f) {
  const s=A.S, i=mercado(s);
  if(i==null)return;
  const p=s.pl[i];
  const reserva=G.FZ_ECONOMIA?.reserva(s,p)??4;
  const saldo=coste=>'Quedan '+(p.f-coste)+(p.f>=reserva&&p.f-coste<reserva?' · faltarán '+(reserva-p.f+coste):'');
  const opciones=[ficha('Guardar','Conservas '+p.f),ficha('Sandalias · 2','+2 con 1, 2 o 3 · '+saldo(2)),ficha('Capa · 2','Evita rojo o zorro · '+saldo(2))];
  const local=G.FZ_NOCHE?.ficha(s)[3];
  // Si va detrás en sellos, el primer visitante puede comprar la reliquia
  // por una ficha menos. Nunca se regala ni se mantiene tras la ronda.
  const descuento=+(p.lan<Math.max(...s.pl.map(q=>q.lan||0)));
  const precio=2+(s.round+s.bi)%2-descuento;
  if(local&&p.f>=precio)opciones.push(ficha(local,precio+(precio===1?' ficha · ':' fichas · ')+pieza(s)[0]+' · '+saldo(precio)));
  const k=await elegir(A,i,buhonero(),'El bazar de Kogane',
    'Tienes '+p.f+' fichas. Guarda '+reserva+' para tu meta. Solo esta ronda.'+(descuento&&opciones.length===4?' Reliquia rebajada una ficha.':''),
    opciones,p.f<2+reserva?0:
      opciones.length===4&&p.f-precio>=reserva&&[1,2,3,4,5,6].reduce((n,t)=>n+pieza(s)[1](t),0)>6?3:
      p.f>=reserva+5&&p.lan===Math.max(...s.pl.map(q=>q.lan))?2:1);
  if(!vivo(s)||!Number.isInteger(k)||k<=0||k>=opciones.length||p.f<(k===3?precio:2))return;
  if(p.feria?.r===s.round)return;
  A.addF(i,k===3?-precio:-2,'objeto');
  p.feria={r:s.round,k};
  await revelar(A,buhonero(),A.esc(p.name)+' elige '+(k===1?'las sandalias':k===3?local:'la capa'),
    k===3?pieza(s)[0]+' con el dado normal.':k===1?'Si saca 1, 2 o 3 con el dado normal, avanza 2 pasos más.':'Esta ronda queda a salvo del zorro o de una roja.');
}
function usar(s,p,t,n) {
  if(!activo())return;
  if(t==='red'&&p.deseoFeria&&!(p.feria?.r===s.round&&p.feria.k===2)){
    delete p.deseoFeria;
    return {nombre:'El deseo de Tanabata'};
  }
  const f=p.feria?.r===s.round?p.feria.k:0;
  if(t==='dado'&&f===3){
    delete p.feria;
    const extra=pieza(s)[1](n);
    if(extra)return {nombre:G.FZ_NOCHE?.ficha(s)[3]||'Reliquia',extra};
  }
  if(t==='dado'&&f===1&&n<=3){delete p.feria;return {nombre:'Sandalias de Kogane',extra:2};}
  if(t==='dado'&&p.vientoFeria){delete p.vientoFeria;return {nombre:'Viento de Tanabata',extra:2};}
  if(f===2&&(t==='red'||t==='fox')){delete p.feria;return {nombre:'Capa de Kogane'};}
}
function insignia(s,p) {
  if(!activo())return '';
  const f=p.feria?.r===s.round?p.feria.k:0;
  const dia=s.mec?.feria;
  if(p.vientoFeria&&!f)return '<s class="fz-don ff-estrella" title="Viento de Tanabata · +2 al dado normal"><svg viewBox="0 0 32 32"><path stroke="currentColor" fill="none" stroke-width="4" stroke-linecap="round" d="M4 12H17a4 4 0 1 0-4-4M7 18H25a4 4 0 1 0-4-4M4 24H15q5 0 3 5"/></svg></s>';
  const estrella=dia?.brilla>=s.round&&s.pl[dia.estrella]===p
    ? '<s class="fz-don ff-estrella" title="'+cuentos[dia.cintas[dia.estrella]][dia.firmas[dia.estrella]]+'"><svg viewBox="0 0 32 32"><path fill="currentColor" d="M16 0L20 11L32 12L23 20L26 32L16 25L6 32L9 20L0 12L12 11Z"/></svg></s>':'';
  return estrella+(!f&&!p.deseoFeria?'':'<s class="fz-don" title="'+(f===1?'Sandalias':f===2?'Capa':f===3?pieza(s)[0]:'Deseo de Tanabata')+'"><svg viewBox="0 0 32 32"><path fill="currentColor" d="'+(f===1?'M1 12H12V1H20V12H31V20H20V31H12V20H1Z':'M16 1L29 6V15Q29 25 16 31Q3 25 3 15V6Z')+'"/></svg></s>');
}
// Los dos actos de la noche se intercalan sin desplazar otra cita.
function noches(n,dias) {
  if(n<8)return;
  for(const [k,x] of [['desfile',.36],['faroles',.67]]){
    if(Object.values(dias).includes(k))continue;
    const libre=Array.from({length:n-2},(_,i)=>i+2).filter(i=>!dias[i]);
    libre.sort((a,b)=>Math.abs(a-x*n)-Math.abs(b-x*n));
    if(libre.length)dias[libre[0]]=k;
  }
}
// Luces de papel a distintas profundidades. La guía lleva el abanico de oro.
function comitiva(){
  return telon('deseo',`<circle cx="389" cy="61" r="42" fill="#fff0b7"/>
    <path d="M-10 63Q124 209 240 114T530 128" fill="none" stroke="#ffb047" stroke-width="12" opacity=".48"/>
    <path d="M-10 63Q124 209 240 114T530 128" fill="none" stroke="#fff7ad" stroke-width="3"/>
    ${Array.from({length:15},(_,j)=>estrella(j*37,108+Math.sin(j*.49)*41,.54+j%3*.14)).join('')}
    ${[0,6,1,5,2,4,3].map(j=>`<g transform="translate(${41+73*j} ${93+Math.sin(j)*27}) scale(${j===3?1.22:.64+j%3*.1})">
    <g class="feria-oni" style="animation-delay:-${j*.28}s">
    <path d="M-24 8C-68 35 -10 57 -67 61Q-10 75 13 26Z" fill="#c1f6f2"/>
    <path d="M-35 -3L-40 -46L-15 -29Q0 -36 15 -29L40 -46L35 -3Q38 34 0 32Q-38 34 -35 -3" fill="${['#fff3d5','#98faf1','#ffd8d5'][j%3]}" stroke="#41294c" stroke-width="3"/>
    <path d="M-10 -30L0 -16L10 -30M-35 -10L-23 0L-35 -3M35 -10L23 0L35 -3" fill="#e45345"/>
    <path d="M-20 4q6 -13 12 0M8 4q6 -13 12 0M-5 10q5 6 10 0" stroke="#312543" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M-23 24Q3 36 24 21L20 34Q5 42 -20 33" fill="#e84345"/>
    <circle cy="35" r="7" fill="url(#ff-oro)"/>
    ${j===3?'<path d="M28 54L3 22Q34 -1 55 30Z" fill="url(#ff-oro)" stroke="#ad482f" stroke-width="3"/><circle cx="29" cy="24" r="8" fill="#dd353d"/>':''}
    </g></g>`).join('')}`);
}
async function desfile(A,f){
  const s=A.S;
  const aptas=s.nodes.flatMap((v,i)=>v.k==='blue'||v.k==='red'?[i]:[]);
  if(!aptas.length)return;
  // La persona con menos sellos dirige la procesión a una rama cercana.
  const guia=s.pl.map((_,i)=>i).sort((i,j)=>s.pl[i].lan-s.pl[j].lan||s.pl[i].f-s.pl[j].f)[0];
  const actual=s.pl[guia].pos,distancia=new Map([[actual,0]]);
  // La misma búsqueda del mapa descarta semáforos rojos, mareas y
  // acumulaciones de peajes que la persona guía no podría pagar.
  const conGrafo=s.nodes.every(v=>Array.isArray(v.nx))&&(!s.rev||s.prv);
  const rutas=conGrafo&&G.FZ_MAPA?.rutas?.(s,guia,actual);
  if(rutas)rutas.forEach((r,j)=>{if(r)distancia.set(j,r.pasos);});
  else{
    const pasos=[actual];
    for(const a of pasos)for(const j of (s.rev?s.prv?.[a]:s.nodes[a]?.nx)||[]){
      if(!distancia.has(j)){distancia.set(j,distancia.get(a)+1);pasos.push(j);}
    }
  }
  const cercanas=t=>aptas.filter(i=>s.nodes[i].k===t&&i!==actual&&distancia.has(i))
    .sort((i,j)=>distancia.get(i)-distancia.get(j));
  const azul=cercanas('blue'),rojo=cercanas('red');
  // En un tablero sin grafo (ensayos antiguos) se conservan los aros
  // globales. Con conexiones reales se excluyen los tramos inaccesibles.
  const accesibles=s.nodes[actual]?.nx||s.prv?.[actual]?azul.concat(rojo):aptas;
  if(!accesibles.length)return;
  const cerca=lista=>{
    const j=lista[0],n=distancia.get(j),precio=rutas?.[j]?.coste;
    return (n===1?'A 1 paso':'A '+n+' pasos')+(precio?' · Peaje '+precio:' · Gratis');
  };
  let preferidas=[];
  if(azul.length&&rojo.length){
    const k=await elegir(A,guia,comitiva(),'Guía a los cien espíritus',
      'Dos rondas con aros de oro. Pasos y coste hasta el primero desde aquí.',
      [ficha('Ruta dorada',cerca(azul)+' · Azul vale 2'),ficha('Ruta segura',cerca(rojo)+' · Rojo protege')],s.pl[guia].f>=10?1:0);
    if(!vivo(s))return;
    preferidas=(k?rojo:azul).slice(0,4);
    f.guia=guia;f.senda=k;
  }
  const offset=Math.floor(Math.random()*accesibles.length),n=Math.min(6,accesibles.length);
  f.luces=Array.from({length:n},(_,i)=>accesibles[(offset+Math.floor(i*accesibles.length/n))%accesibles.length]);
  f.luces=[...new Set(preferidas.concat(f.luces))].slice(0,n);
  f.hasta=s.round+1;
  G.FZ_NOCHE.cortejo(s,f,true);
  await A.banner('<b>El desfile de los cien espíritus</b><small>Dos rondas bajo los aros de oro. El rojo protege y el azul vale dos.</small>',3450,'gold nb');
}
function premio(s,p,t){
  const f=s.mec?.feria;
  return activo()&&f?.hasta>=s.round&&f.luces?.includes(p.pos)&&s.nodes[p.pos]?.k===t;
}
async function faroles(A,f){
  const s=A.S,r=await encender(A,true);
  if(!r||!vivo(s))return;
  // El farol pertenece a quien lo lanzó. El premio depende del pulso.
  f.tesoro=2;
  f.faroles=r.puntos.map(v=>Math.min(2,v));
  f.faroles.forEach((v,i)=>{
    if(v)A.addF(i,v);
    A.act(s.pl[i].obj,v?'cheer':'bow',1.6);
  });
  G.FZ_NOCHE?.cortejo(s,f,false);
  if(f.faroles.some(Boolean))G.FZ_FINAL?.snd?.chime?.(.05);
  await A.banner('<b>Faroles del río</b><small>'+f.faroles.map((v,i)=>A.esc(s.pl[i].name)+' +'+v).join(' · ')+'</small>',1940,'gold nb');
}
function restaurar(s){
  const f=s.mec?.feria;
  if(activo()&&f?.hasta>=s.round)G.FZ_NOCHE?.cortejo(s,f,null);
}
async function ronda(A) {
  const s=A.S;
  if(!activo()||s.test||!s.mec||s.pl.length<2||!vivo(s))return;
  const f=s.mec.feria ||= {agenda:agenda(s.rounds,Math.floor(Math.random()*6))};
  if(G.FZ_NOCHE)noches(s.rounds,f.agenda);
  const k=f.agenda[s.round];
  if(!k||f.hecho===s.round)return;
  const quien=s.who,rapido=s.fastCpu;
  s.fastCpu=false;
  const show=ferias.includes(k)&&G.FZ_NOCHE?.abrir(s,k);
  try {
    await ({guardian,deseo,puesto,desfile,faroles})[k](A,f);
    if(vivo(s)){f.hecho=s.round;A.hud();}
  } finally {if(show)show.cerrar();s.who=quien;s.fastCpu=rapido;}
}
G.FZ_FERIA={medir,rondaLuz,oleada,resolver,pieza,noches,premio,restaurar,agenda,asalto,mercado,ronda,usar,insignia};
})();
