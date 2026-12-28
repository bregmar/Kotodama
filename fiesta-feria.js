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
function ramas(tiras=[],alumbra=-1) {
  let hojas='',papel='';
  for(let j=0;j<4;j++){
    const x=100+j*106,y=42+(j%2)*16;
    hojas+=`<path d="M${x} ${y}q-28 -38 -67 -26q26 21 67 26q40 -36 64 -21q-35 18 -64 21" fill="#42b998" stroke="#1a746d" stroke-width="3"/>`;
    if(tiras[j]!=null)papel+=`<g class="feria-papel" style="animation-delay:-${j*.71}s"><path stroke="#ffeec2" d="M${x} ${y}v22"/>
      <g transform="translate(${x} ${y+20}) rotate(${j%2?8:-6})"><rect x="-22" width="44" height="103" rx="3" fill="${tintas[j]}" stroke="${alumbra===j?'#fffcba':'#fff8'}" stroke-width="${alumbra===j?6:2}"/>
      <circle cy="8" r="3" fill="#483c55"/><path d="M-14 18H14M-14 88H14" stroke="#fff9"/>
      <text y="67" text-anchor="middle" fill="#2c2042" font-size="34" font-weight="900">${['福','守','友'][tiras[j]]}</text></g></g>`;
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
async function guardian(A,f) {
  const s=A.S, n=s.pl.length, total=n*2-1;
  const show=G.FZ_NOCHE?.ver(s), nombre=show?.nombre||'Goro';
  let vida=total;
  const peligro=Math.random()<.5?0:1;
  const orden=s.ord?.length===n?s.ord:s.pl.map((_,i)=>i);
  for(let k=0;k<2&&vida;k++){
    const golpe=k===peligro, acciones=[];
    show?.actualizar(golpe?1:0);
    for(const i of orden) {
      const cubierto=acciones.includes(1), pendientes=n-acciones.length;
      const pista=golpe?(cubierto?'Escudo listo. ¡Todos al ataque!':'¡Embestida! Hace falta un escudo o recupera 2.'):'¡Está cansado! Es momento de atacar.';
      const op=await elegir(A,i,demonio(vida,Number(golpe),total),'Contra '+nombre+' · '+(k+1)+'/2',
        pista+(show?'<meter min="0" max="'+total+'" value="'+vida+'"></meter>':' Le quedan ')+vida+' de fuerza.',
        [ficha('Golpe','Resta 1'),ficha('Escudo',cubierto?'Ya está cubierto':'Protege al grupo')],
        golpe&&!cubierto&&pendientes===1?1:0);
      if(!vivo(s))return;
      acciones.push(op);
      show?.actualizar(op?1:2);
      A.act(s.pl[i].obj,op?'bow':'fist',.85);
    }
    vida=Math.min(total,asalto(vida,acciones,golpe));
    show?.actualizar(vida?2:3);
    G.FZ_FINAL?.snd?.taiko?.(0,.73);
    if(!k&&vida)await revelar(A,demonio(vida,Number(!golpe),total),
      golpe&&!acciones.includes(1)?nombre+' recuperó fuerzas':'¡Juntos sumamos!',
      'Le quedan '+vida+' de fuerza. '+(!golpe?'En la próxima, que alguien proteja.':'Ahora descansa. ¡A por él!'));
    if(!vivo(s))return;
  }
  f.victoria=vida===0;
  const lider=Math.max(...s.pl.map(p=>p.lan||0));
  if(f.victoria) s.pl.forEach((p,j)=>{A.addF(j,p.lan<lider?2:1);A.act(p.obj,'cheer',2);});
  await revelar(A,demonio(vida,0,total),f.victoria?'¡Guardianes del festival!':nombre+' se despide',
    f.victoria?'Una ficha por persona. Si tienes menos sellos que el líder, ganas dos.':'Esta vez resistió. Nadie pierde fichas.');
}
const deseos=['Que lluevan fichas','Que me protejan','Que gane mi grupo'];
async function deseo(A,f) {
  const s=A.S, tiras=[], dedicatorias=['en el cielo','junto al río','con mis amigos'];
  f.firmas=[];
  for(let i=0;i<s.pl.length;i++){
    const k=await elegir(A,i,ramas(tiras),'Tanabata · Escribe un deseo',
      'Elige qué escribir en tu cinta. Una estrella cumplirá un deseo.',
      [ficha('Fortuna','3 fichas para mí'),ficha('Refugio','Evitar una roja'),ficha('Amistad','1 ficha para todos')],
      s.pl[i].f<12?0:Math.random()<.5?1:2);
    if(!vivo(s))return;
    tiras.push(k);
    G.FZ_NOCHE?.ver(s)?.actualizar(2,tiras.length);
    const sello=G.FZ_NOCHE?await elegir(A,i,ramas(tiras),'Tu cinta · '+deseos[k],
      'Elige el dibujo con el que firmarás tu deseo.',
      [ficha('Luna','En el cielo'),ficha('Carpa','Junto al río'),ficha('Grullas','Con amigos')],i%3):0;
    if(!vivo(s))return;
    f.firmas.push(sello);
    G.FZ_NOCHE?.ver(s)?.actualizar(2,tiras.length);
  }
  const j=Math.floor(Math.random()*tiras.length), k=tiras[j];
  f.cintas=tiras; f.estrella=j;
  G.FZ_NOCHE?.ver(s)?.actualizar(3,tiras.length);
  if(!k)A.addF(j,3);
  else if(k===1)s.pl[j].deseoFeria=true;
  else s.pl.forEach((p,i)=>A.addF(i,1));
  A.act(s.pl[j].obj,'cheer',2);
  G.FZ_FINAL?.snd?.chime?.(.04);
  await revelar(A,ramas(tiras,j),'La estrella de '+A.esc(s.pl[j].name),
    '«'+deseos[k]+', '+dedicatorias[f.firmas[j]]+'». '+['Gana 3 fichas.','La próxima roja no le quita fichas.','Todos ganan una ficha.'][k]);
}
async function puesto(A,f) {
  const s=A.S, i=mercado(s);
  if(i==null)return;
  const p=s.pl[i];
  const opciones=[ficha('Guardar','No gastar'),ficha('Sandalias','+2 con 1, 2 o 3'),ficha('Capa','Evita rojo o zorro')];
  const local=G.FZ_NOCHE?.ficha(s)[3], precio=2+(s.round+s.bi)%2;
  if(local&&p.f>=precio)opciones.push(ficha(local,precio+' fichas · +1 paso'));
  const k=await elegir(A,i,buhonero(),'El bazar de Kogane',
    'Tienes '+p.f+' fichas. Capa o sandalias por 2. Dura una ronda. Los pasos extra solo con dado normal.',
    opciones,p.f>=2+(G.FZ_ECONOMIA?.reserva(s,p)??4)?1:0);
  if(!vivo(s)||!k||p.f<2)return;
  if(k===3&&p.f<precio)return;
  A.addF(i,k===3?-precio:-2);
  p.feria={r:s.round,k};
  await revelar(A,buhonero(),A.esc(p.name)+' elige '+(k===1?'las sandalias':k===3?local:'la capa'),
    k===3?'Avanzas un paso más con cualquier tirada normal.':k===1?'Si saca 1, 2 o 3 con el dado normal, avanza 2 pasos más.':'Esta ronda queda a salvo del zorro o de una roja.');
}
function usar(s,p,t,n) {
  if(!activo())return;
  if(t==='red'&&p.deseoFeria&&!(p.feria?.r===s.round&&p.feria.k===2)){
    delete p.deseoFeria;
    return {nombre:'El deseo de Tanabata'};
  }
  const f=p.feria;
  if(!f||f.r!==s.round)return;
  if(t==='dado'&&f.k===3){delete p.feria;return {nombre:G.FZ_NOCHE?.ficha(s)[3]||'Reliquia',extra:1};}
  if(t==='dado'&&f.k===1&&n<=3){delete p.feria;return {nombre:'Sandalias de Kogane',extra:2};}
  if(f.k===2&&(t==='red'||t==='fox')){delete p.feria;return {nombre:'Capa de Kogane'};}
}
function insignia(s,p) {
  if(!activo())return '';
  const f=p.feria?.r===s.round?p.feria.k:0;
  return !f&&!p.deseoFeria?'':'<s class="fz-don" title="'+(f===1?'Sandalias':f===2?'Capa':f===3?'Reliquia':'Deseo de Tanabata')+'"><svg viewBox="0 0 32 32"><path fill="currentColor" d="'+(f===1?'M1 12H12V1H20V12H31V20H20V31H12V20H1Z':'M16 1L29 6V15Q29 25 16 31Q3 25 3 15V6Z')+'"/></svg></s>';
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
async function desfile(A,f){
  const s=A.S;
  const aptas=s.nodes.flatMap((v,i)=>v.k==='blue'||v.k==='red'?[i]:[]);
  if(!aptas.length)return;
  const offset=Math.floor(Math.random()*aptas.length),n=Math.min(6,aptas.length);
  f.luces=Array.from({length:n},(_,i)=>aptas[(offset+Math.floor(i*aptas.length/n))%aptas.length]);
  f.hasta=s.round+1;
  G.FZ_NOCHE.cortejo(s,f,true);
  await A.banner('<b>El desfile de los cien espíritus</b><small>Dos rondas bajo los aros de oro. El rojo protege y el azul vale dos.</small>',3450,'gold nb');
}
function premio(s,p,t){
  const f=s.mec?.feria;
  return activo()&&f?.hasta>=s.round&&f.luces?.includes(p.pos)&&s.nodes[p.pos]?.k===t;
}
async function faroles(A,f){
  const s=A.S, color=['de coral','de jade','de ámbar'];
  f.faroles=[];
  for(let i=0;i<s.pl.length;i++){
    const j=await elegir(A,i,ramas(f.faroles),'Festival de los faroles','¿Dónde se esconde el tesoro? Elige tu luz y déjala volar.',
      [ficha('Coral','Al oeste'),ficha('Jade','Al norte'),ficha('Ámbar','Al este')],Math.floor(Math.random()*3));
    if(!vivo(s))return;
    f.faroles.push(j);
    A.act(s.pl[i].obj,'cheer',1);
  }
  const tesoro=Math.floor(Math.random()*3);
  f.tesoro=tesoro;
  const ganan=[];
  f.faroles.forEach((j,i)=>{if(j===tesoro){ganan.push(A.esc(s.pl[i].name));A.addF(i,2);}});
  G.FZ_NOCHE.cortejo(s,f,false);
  G.FZ_FINAL?.snd?.chime?.(.05);
  await A.banner('<b>El tesoro '+color[tesoro]+'</b><small>'+(ganan.length?ganan.join(' · ')+' · +2 fichas':'Nadie acertó esta noche')+'</small>',3200,'gold nb');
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
G.FZ_FERIA={noches,premio,restaurar,agenda,asalto,mercado,ronda,usar,insignia};
})();
