// Historias del tablero. Solo el estado pequeño de cada cuento viaja con la partida.
(() => {
'use strict';
const G=K.games;
const vivo=s=>!s.st.dead&&G._fz()===s;
const habilitado=()=>{try{return localStorage.kFzCuentos!=='0';}catch(_){return true;}};
const activo=s=>!s.test&&s.mec&&s.pl.length>=2&&s.rounds>=5&&habilitado();
const leve=s=>s.st.ahorro||s.st.rescate||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||localStorage.kCine==='0';
const sonido=()=>G.FZ_FINAL?.snd;
const color=['#ff8569','#5ae2d6','#ffcf58'];
const nombres=['Kohi','Sui','Mugi'];
const ficha=(titulo,nota)=>'<span class="fz-regalo"><b>'+titulo+'</b><small>'+nota+'</small></span>';
const grabar=(s,i,id)=>G.FZ_ALBUM?.descubrir?.(s,i,id);
const situar=(s,x)=>s.pl.map((p,i)=>i).sort((i,j)=>s.pl[i].lan-s.pl[j].lan||s.pl[i].f-s.pl[j].f||i-j).find(i=>x(i))??0;
function agenda(n,bi,feria){
  // No robar el hueco de la rivalidad, la recta final ni el anuncio de los duelos.
  const libres=Array.from({length:n-2},(_,i)=>i+2).filter(i=>!feria?.[i]&&i!==n-2&&i!==n-4);
  const tomar=k=>{
    libres.sort((a,b)=>Math.abs(a-n*k)-Math.abs(b-n*k));
    return libres.shift()||0;
  };
  const musica=bi%2===0;
  const a=tomar(.39),b=tomar(.74);
  return {tambor:musica?a:b,tinta:musica?b:a};
}
const estrella=(x,y,r)=>'<path transform="translate('+x+' '+y+') scale('+r+')" fill="#fff6be" d="M0 -9Q1 -1 7 0Q1 1 0 9Q-1 1 -7 0Q-1 -1 0 -9"/>';
function paisaje(id,arte){
  let luces='',puertas='';
  for(let j=0;j<29;j++)luces+=estrella(15+(j*107)%535,9+(j*53)%129,.14+(j%5)*.095);
  for(const x of [65,490]){
    puertas+='<g transform="translate('+x+' 109)"><path d="M-46 11Q-10 4 0 -20Q19 4 46 11L26 13V69H-26V13Z" fill="#291937"/><path d="M-30 16H30M-32 26H32" stroke="#d44e48" stroke-width="6"/>';
    for(let j=-2;j<=2;j++)puertas+='<rect x="'+(j*10-3)+'" y="31" width="6" height="22" rx="2" fill="#ffad64"/>';
    puertas+='</g>';
  }
  return '<svg class="fc-ilustra" viewBox="0 0 560 226" aria-hidden="true"><defs><linearGradient id="fc-cielo" x2="0" y2="1"><stop stop-color="#13143d"/><stop offset=".57" stop-color="#493577"/><stop offset="1" stop-color="#fe9974"/></linearGradient><linearGradient id="fc-crema" x2=".7" y2="1"><stop stop-color="#fffdf3"/><stop offset=".5" stop-color="#ffedb8"/><stop offset="1" stop-color="#cc7554"/></linearGradient><radialGradient id="fc-sol"><stop stop-color="#fff5be"/><stop offset=".8" stop-color="#ffdb83"/><stop offset="1" stop-color="#ffbb6622"/></radialGradient></defs>'+
    '<rect width="560" height="226" rx="18" fill="url(#fc-cielo)"/>'+luces+
    '<circle cx="280" cy="107" r="105" fill="url(#fc-sol)" opacity=".82"/><path fill="#463065" d="M0 88L89 139L196 79L234 129L325 119L370 72L423 122L560 89V191H0Z"/>'+puertas+
    '<path d="M0 167Q154 126 260 175T560 153V210Q560 226 542 226H18Q0 226 0 210Z" fill="#191539"/><path d="M0 56Q102 88 177 25M383 25Q461 88 560 56" stroke="#120f2b" stroke-width="4" fill="none"/>'+
    [23,62,102,145,415,458,498,537].map((x,i)=>'<g transform="translate('+x+' '+(92-((i<4?i:7-i)**2)*2.8)+')"><path stroke="#302041" stroke-width="3" d="M0 -38V24"/><rect x="-12" y="-17" width="24" height="34" rx="10" fill="'+(i%2?'#f7614f':'#ffbe56')+'"/><path stroke="#592237" stroke-width="4" d="M-8 -17H8M-8 17H8"/><path stroke="#fff7ab" stroke-width="2" d="M-10 -7H10M-11 6H11"/></g>').join('')+
    '<ellipse cx="280" cy="190" rx="115" ry="14" fill="#090826" opacity=".6"/><g class="fc-'+id+'">'+arte+'</g></svg>';
}
// Cada retrato tiene sus propios gradientes. Las tres criaturas pueden
// compartir una lámina de nacimientos sin colisiones de identificadores.
let retratoId=0;
function retrato(k,huevo=false){
  const id='fc-cara-'+(++retratoId),oscuro=['#bd4041','#10708d','#be602b'][k],
    medio=['#ff6b39','#2bc1bb','#f7ab37'][k],claro=['#ffe06f','#c0fff4','#fff58d'][k],
    pelaje='url(#'+id+')',marfil='url(#'+id+'p)',linea=['#772c37','#1b405f','#783637'][k];
  const lados=fn=>[-1,1].map(d=>'<g transform="scale('+d+' 1)">'+fn(d)+'</g>').join('');
  const defs='<defs><radialGradient id="'+id+'" cx=".36" cy=".24" r=".77"><stop stop-color="'+claro+'"/><stop offset=".62" stop-color="'+medio+'"/><stop offset="1" stop-color="'+oscuro+'"/></radialGradient>'+
    '<linearGradient id="'+id+'p" x2=".3" y2="1"><stop stop-color="#fffef5"/><stop offset=".67" stop-color="#fff0c4"/><stop offset="1" stop-color="#efa572"/></linearGradient></defs>';
  const alas=lados(()=>'<path fill="'+marfil+'" stroke="'+linea+'" stroke-width="2.6" d="M47 24Q62 15 78 3Q83 18 72 22Q83 26 68 31Q71 39 51 35Z"/>');
  const orejas=[
    '<path fill="'+pelaje+'" d="M-48 -9Q-56 -42 -31 -54Q-31 -41 -18 -38Q2 -49 -4 -68Q20 -63 24 -42Q34 -41 40 -49Q54 -31 44 -6Z"/><path fill="#fff48e" stroke="none" d="M-14 -30Q7 -39 6 -54Q23 -34 11 -30Z"/>',
    lados(()=>'<circle cx="42" cy="-21" r="17" fill="'+pelaje+'"/><circle cx="42" cy="-21" r="10.5" fill="#844457"/><path fill="#ffaf93" stroke="none" d="M34 -17Q38 -24 49 -22Q47 -11 39 -10Z"/>'),
    '<g class="fc-hojas" stroke="#345447" stroke-width="3"><path fill="#3ea86a" d="M1 -32Q-45 -36 -46 -60Q-6 -70 1 -32Z"/><path fill="#9cda50" d="M0 -31Q3 -67 48 -64Q44 -34 0 -31Z"/><path fill="none" d="M-28 -54L1 -34L30 -55"/></g>'
  ][k];
  const cara=orejas+'<path fill="'+pelaje+'" d="M-56 10C-56 -51 54 -55 56 7C64 68 -60 70 -56 10Z"/>'+
    '<path stroke="none" fill="'+marfil+'" d="M-48 14Q-40 -22 -22 -19Q-4 -17 0 -9Q21 -31 39 -11Q57 17 39 31Q-1 55 -38 31Q-51 25 -48 14Z"/>'+
    (k===1?'<path fill="#27566e" stroke="none" d="M-9 -21Q-1 -13 9 -21Q5 -9 0 -7Z"/>':estrella(0,-25,.81))+
    lados(d=>'<ellipse cx="35" cy="18" rx="9" ry="5.2" stroke="none" fill="#f38b77"/><path stroke="#ffdcc7" stroke-width="1.7" d="M32 17l-1.5 2m5 -2l-1.5 2"/>'+
      '<g class="fc-ojos" stroke="none"><ellipse cx="22" cy="4" rx="8.4" ry="11.3" fill="#281733"/><path fill="'+oscuro+'" d="M16 8Q23 11 28 6Q26 18 16 8Z"/><circle cx="'+(22-2*d)+'" cy="-.4" r="3.5" fill="white"/><circle cx="'+(22+3*d)+'" cy="8" r="1.6" fill="#ffeab3"/></g>')+
    ['<path fill="#7d2b44" d="M-10 13Q0 17 10 13Q8 29 0 29Q-9 29 -10 13Z"/><path stroke="none" fill="#ff8693" d="M-7 22Q0 16 7 22Q0 32 -7 22"/>',
     '<path fill="#302136" d="M-5 9Q0 6 5 9Q1 17 -5 9"/><path stroke-width="2" fill="none" d="M-10 17Q-4 21 0 14Q5 21 10 17M36 11l13 -2M38 14l12 1M-36 11l-13 -2M-38 14l-12 1"/>',
     '<path fill="#ffd26b" stroke-width="2" d="M-9 12Q1 5 9 12Q0 24 -9 12"/><path fill="none" stroke-width="1.6" d="M-6 13Q0 15 6 13"/>'][k]+
    '<path fill="'+oscuro+'" d="M-27 43Q1 49 28 43L20 54L-20 54Z"/><circle fill="#f7c74d" cx="0" cy="52" r="8"/><path d="M-4 54H4M0 54v5" stroke-width="2"/>'+
    lados(()=>'<ellipse cx="33" cy="42" rx="10" ry="12" fill="'+marfil+'" transform="rotate(15 33 42)"/>');
  const cascaron='<path fill="'+marfil+'" d="M-47 14C-47 -17 -24 -56 0 -56C26 -56 45 -17 47 14Q45 58 0 58Q-45 58 -47 14Z"/>'+
    '<path fill="'+pelaje+'" d="M-46 5L-29 17L-15 2L0 16L15 2L29 17L46 5Q47 58 0 58Q-47 58 -46 5Z"/>'+
    '<path stroke="#fff" stroke-width="7" fill="none" d="M-27 -12Q-20 -31 -12 -32"/>'+estrella(0,33,1.45)+estrella(17,-16,1);
  return '<svg viewBox="-83 -72 166 143" aria-hidden="true" class="fc-retrato">'+defs+'<ellipse cx="0" cy="57" rx="48" ry="8" fill="#241336" opacity=".4"/><g class="fc-nido">'+alas+
    '<g stroke="'+linea+'" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">'+(huevo?cascaron:cara)+'</g></g></svg>';
}
// Un acompañante visible por turno. Las piezas rígidas se agrupan por
// material y movimiento, sin crear geometría ni vectores a cada fotograma.
// Referencias fuera del guardado, también si se abandona con la cámara activa.
const montados=new WeakMap();
function montar(s,i=s.cur??s.mec.cuentos?.nido?.i){
  if(!s.mec?.cuentos?.nido)return;
  const st=s.st,e=companero(s,i),B=G.FZ_FX2?.B;
  const cache=montados.get(st)||new Map();
  if(!montados.has(st))montados.set(st,cache);
  cache.actual=i;
  if(!B||!e||!s.board||!st.cam||!s.pl[e.i]?.obj||st.ahorro||st.rescate)return;
  const lazo=e.fase===2&&(e.lazo||!!perfil(s,s.pl[i])?.fiesta?.lazos?.includes(e.tipo));
  if(cache.get(i)?.fase===e.fase&&cache.get(i).lazo===lazo)return;
  cache.get(i)?.fin();
  const H=window.THREE, g=new H.Group(),b=B(),a=B(),o=B(),k=e.tipo,base=[0xff7351,0x49d9ca,0xf8b64d][k],marfil=0xffefc5;
  if(e.fase<2){
    b.add('sph',0,0,0,.85,1.1,.85,marfil).add('tor',0,-.32,0,.78,.78,.32,0xf2953e,0,Math.PI/2);
    for(let j=0;j<6;j++)b.add('sph',.39*Math.cos(j*1.047),-.08,.39*Math.sin(j*1.047),.14,.16,.14,j%2?base:0xe87549);
    if(e.fase===1)b.add('ico',0,.16,.41,.22,.26,.12,base);
  }else{
    b.add('sph',0,.05,0,1.27,1.13,1.12,base).add('sph',0,-.04,.21,1.11,.91,.87,marfil)
     .add('sph',0,-.17,.65,.13,.075,.06,0x642334).add('sph',0,-.22,.637,.078,.063,.043,0xfe7084);
    for(const d of [-1,1]){
      o.add('sph',.209*d,0,.612,.163,.228,.095,0x291831).add('sph',.208*d-.022,.046,.652,.068,.077,.032,0xffffff)
       .add('sph',.22*d,-.055,.652,.032,.034,.022,0xffffce);
      b.add('sph',.35*d,-.129,.535,.147,.084,.089,0xf27a76).add('sph',.184*d,-.43,.18,.29,.17,.39,0xf78a46)
       .add('sph',.346*d,-.349,.39,.224,.27,.207,marfil,0,0,d*-.47);
      if(k===1)b.add('sph',d*.47,.43,0,.32,.34,.22,base).add('sph',d*.47,.43,.08,.22,.24,.17,0xa7624a);
      else if(k===2)b.add('sph',d*.19,.72,0,.58,.21,.22,0x73b853,0,0,d*.54);
      else b.add('cone',d*.25,.54,0,.35,.59,.3,0xff6536,0,0,-d*.28);
    }
    if(k===0)b.add('cone',.02,.66,.01,.42,.75,.32,0xffad34,0,0,-.25).add('ico',0,.4,.46,.117,.17,.1,0xfff572);
    if(k===1)b.add('sph',0,-.113,.65,.135,.083,.08,0x371534);
    if(k===2)b.add('cone',0,-.143,.65,.20,.11,.129,0xf8aa3c,0,1.8);
    if(lazo)for(const d of [-1,1]){
      b.add('ico',.15*d,-.392,.49,.28,.19,.18,0xffc43b,0,0,d*.38)
       .add('box',d*.082,-.53,.465,.088,.21,.034,0xff8e26,0,0,d*.34);
    }
    b.add('sph',0,-.429,.395,.24,.17,.18,0xa53643).add('sph',0,-.458,.466,.139,.146,.158,0xffc847);
  }
  for(const d of [-1,1]){
    for(let j=0;j<3;j++)a.add('sph',d*(.62+j*.056),-.09+.086*j,-.05,.43,.124,.267,0xfff4d7,0,0,d*(.14+j*.24));
  }
  const cuerpo=b.mesh({cast:false}),alas=a.mesh({cast:false}),ojos=e.fase===2?o.mesh({cast:false}):null;
  g.add(cuerpo,alas);if(ojos)g.add(ojos);s.board.add(g);
  const lento=leve(s),p=s.pl[e.i].obj, v=new H.Vector3(),lateral=new H.Vector3();
  let reloj=0,inicio=true,salto=0;
  function paso(_,dt){
    if(st.dead||st.ahorro||st.rescate||!g.parent){fin();return;}
    g.visible=cache.actual===i&&st.s===s.board&&!st.render2&&p.visible&&!s.pl[e.i].out&&!p.userData.ride;
    if(!g.visible){inicio=true;return;}
    reloj+=dt||0;
    salto=Math.max(0,salto-(dt||0)*1.5);
    const gozo=lento?0:Math.sin(salto*Math.PI);
    lateral.set(1,0,0).applyQuaternion(st.cam.quaternion);
    v.copy(p.position).addScaledVector(lateral,-.79);
    v.y+=(p.userData.h||1.4)*.92+.2+gozo*.32+(lento?0:.085*Math.sin(reloj*(3+k*.5)));
    if(inicio||g.position.distanceTo(v)>2.35)g.position.copy(v);
    else g.position.lerp(v,1-Math.exp(-(dt||0)*10));
    inicio=false;
    g.quaternion.copy(st.cam.quaternion);
    g.rotateZ(lento?0:Math.sin(reloj*3.1)*.08);
    g.scale.setScalar(e.fase===2?.54:.43);
    alas.rotation.x=lento?0:Math.sin(reloj*(12-k)+gozo)*.60;
    g.rotateY(lento?0:.155+.125*Math.sin(reloj*2.3)+gozo*.35);
    if(ojos)ojos.scale.y=lento?1:1-.94*Math.max(0,1-Math.abs(reloj%(3.4+.39*k)-2.4)/.11);
  }
  function fin(){
    const j=st.upd.indexOf(paso);if(j>=0)st.upd.splice(j,1);
    s.board.remove(g);
    for(const o of g.children){o.geometry.dispose();o.material.dispose();}
    cache.delete(i);
  }
  st.upd.push(paso);cache.set(i,{fase:e.fase,lazo,fin,salto(){salto=1;}});paso(0,0);
}
function especie(p,e){
  const v=p.sx||{},a=e.base;
  // El cuidado da la ventaja inicial. Dos experiencias distintas aún pueden cambiarla.
  const puntos=[(v.mini1||0)-a[0],(v.evt||0)-a[1]+(v.short||0)-a[2],(v.blue||0)-a[3]];
  puntos[e.comida]+=1.5;
  return puntos.indexOf(Math.max(...puntos));
}
const clase='fz-encuentro fc-cuento';
async function lamina(A,arte,nombre,txt,ms=2260){
  const o=G.FZK.ovl('<div class="modal center fz-ask fzq">'+arte+'<h3>'+nombre+'</h3><p>'+txt+'</p></div>',clase);
  try { await A.sleep(ms); }finally{o.remove();}
}
// Un nido por asiento. La colección nunca viaja en una partida ni se
// consulta desde un mando remoto. Las partidas antiguas conservan su nido.
const camada=c=>c?.nido?[c.nido,...(c.otros||[])]:[];
const sale=s=>Math.min(6,s.rounds-1);
const cupo=s=>s.rounds>=15?2:1;
const talentos=['+1 paso al sacar 1 o 2 con un dado','+1 ficha en azul o pierde 1 menos en roja','1 ficha menos en tienda o sello a precio normal'];
const semilla=['Ganar minijuegos','Eventos y atajos','Caer en azules'];
function perfil(s,p){
  if(s.mec.cuentos?.remota||!p.pid||s.pl.some(q=>q.dev!=null)||!K.fichas||!K.save)return;
  const q=K.state?.profiles?.[p.pid];
  if(q&&q.id===p.pid)return q;
}
function coleccion(q){
  if(!q)return [];
  const f=K.fichas(q);
  // El formato anterior no tenía propietario. En familia nunca adjudicarle
  // a un perfil los hallazgos de otro. Conservar ese registro en el aparato.
  if(Object.keys(K.state.profiles).length===1)try{
    const antes=(+localStorage.kFzNidos||0)&7;
    if(antes){
      f.nidos=[...new Set([...(f.nidos||[]),...[0,1,2].filter(k=>antes&(1<<k))])];
      K.save(q.id);delete localStorage.kFzNidos;
    }
  }catch(_){}
  return [0,1,2].filter(k=>f.nidos?.includes(k));
}
function descubrir(s,p,k){
  const q=perfil(s,p);
  if(q){
    const vistos=coleccion(q);
    if(!vistos.includes(k)){K.fichas(q).nidos=vistos.concat(k);K.save(q.id);}
  }else if(!K.state&&!s.mec.cuentos.remota){
    // Edición sin perfiles, compatible con el registro local original.
    try{localStorage.kFzNidos=String(((+localStorage.kFzNidos||0)|(1<<k))&7);}catch(_){}
  }
}
function fichaNido(k,propio){
  return '<span class="fc-insignia" style="--tono:'+color[k]+'">'+retrato(k,!propio)+
    '<b>'+nombres[k]+'</b><strong>'+(propio?'Equipar':semilla[k])+'</strong><small>'+talentos[k]+'</small></span>';
}
async function nido(A,c){
  const s=A.S;
  if(c.nido||s.round!==1)return;
  c.remota=s.pl.some(p=>p.dev!=null);
  const primero=situar(s,A.human),crias=[];
  for(const i of [primero,...s.pl.map((_,j)=>j).filter(j=>j!==primero)]){
    const p=s.pl[i],v=p.sx||{},jugador=A.human(i);
    const q=jugador&&perfil(s,p),vistos=coleccion(q);
    s.who=i;
    const aviso=vistos.length===3?'Elige a un amigo para esta partida.':'Elige un huevo y ayúdalo con tus acciones. Puede nacer otro amigo.';
    const k=jugador?await A.ask('<h3>'+A.esc(p.name)+' · Tu nido</h3><p>'+aviso+'</p>'+
      '<div class="fc-regla">'+(q?'Colección '+vistos.length+'/3 · ':'')+'Ayuda desde la ronda '+sale(s)+' · '+(cupo(s)===1?'1 sola vez':'2 veces, con 6 rondas de descanso')+'</div>',
      [0,1,2].map(j=>fichaNido(j,vistos.includes(j))).concat('Jugar sin compañía'),[],clase+' fc-elegir'):(s.bi+i)%3;
    if(!vivo(s))return;
    const equipado=vistos.includes(k);
    crias.push({i,comida:k,tipo:k,fase:equipado?2:0,solo:k===3,base:[v.mini1||0,v.evt||0,v.short||0,v.blue||0]});
  }
  c.nido=crias.shift();c.otros=crias;
  montar(s,primero);sonido()?.chime?.();
}
async function nacer(A,c){
  const s=A.S,pendientes=camada(c).filter(e=>!e.solo&&e.fase!==2);
  if(!pendientes.length)return;
  const jugadores=pendientes.filter(e=>A.human(e.i));
  if(s.round>=sale(s)){
    for(const e of pendientes){
      const p=s.pl[e.i];
      e.fase=2;e.tipo=especie(p,e);
      if(!A.human(e.i))continue;
      A.act(p.obj,'cheer',1.6);
      descubrir(s,p,e.tipo);
      grabar(s,e.i,['kohi','sui','mugi'][e.tipo]);
    }
    if(!jugadores.length)return;
    A.focus(jugadores[0].i,5,6);montar(s,jugadores[0].i);
    sonido()?.rise?.(.78);
    const fila=jugadores.map(({i,tipo:k})=>'<div>'+retrato(k)+'<b>'+nombres[k]+' · '+A.esc(s.pl[i].name)+'</b><small>'+talentos[k]+'</small></div>').join('');
    await lamina(A,'<div class="fc-camada">'+fila+'</div>',jugadores.length>1?'¡Han nacido!':'¡Ha nacido '+nombres[jugadores[0].tipo]+'!',
      (cupo(s)===1?'Una sola ayuda':'Dos ayudas separadas por 6 rondas')+' por jugador. Se activa automáticamente.',3300+300*jugadores.length);
    if(vivo(s))sonido()?.chime?.();
  }else if(s.round>=3&&pendientes.some(e=>!e.fase)){
    for(const e of pendientes)e.fase=1;
    if(!jugadores.length)return;
    montar(s,jugadores[0].i);
    await A.banner('<b>¡Se mueve el huevo!</b><small>Se abrirá al empezar la ronda '+sale(s)+'.</small>',1600,'gold nb');
  }
}
const energia=(s,e)=>e.fase===2&&s.round>=sale(s)&&(e.usos||0)<cupo(s)&&(!e.ultima||s.round-e.ultima>=6);
function companero(s,i){
  if(!s?.mec?.cuentos||!activo(s))return;
  const e=camada(s.mec.cuentos).find(e=>e.i===i&&!e.solo);
  if(e&&nombres[e.tipo])return e;
}
// La consulta es pura. Sólo se gasta al confirmar, nunca al abrir la tienda,
// cancelar, previsualizar la ruta o recibir un beneficio mayor de otro origen.
function bono(s,i,accion,importe,usar=false){
  const e=companero(s,i);
  if(!e||!energia(s,e))return;
  const p=s.pl[i],k=e.tipo;
  const aplica=k===0?accion==='dado'&&(importe===1||importe===2):
    k===1?accion==='blue'||(accion==='red'&&!s.fin5?.red&&p.f>=3):
    (accion==='tienda'||(accion==='sello'&&!s.fin5?.cheap))&&importe>=2;
  if(!aplica)return;
  if(usar){
    e.usos=(e.usos||0)+1;e.ultima=s.round;
    montados.get(s.st)?.get(i)?.salto();
    sonido()?.chime?.();
  }
  return {nombre:nombres[k],extra:1};
}
function pistaMascota(s,i){
  const e=companero(s,i);
  if(!e)return '';
  const t=e.fase===2?e.tipo:especie(s.pl[i],e),faltan=cupo(s)-(e.usos||0);
  if(!faltan)return '';
  if(e.ultima&&e.ultima+6>s.rounds)return '';
  const estado=s.round<sale(s)?'Ronda '+sale(s):energia(s,e)?(faltan===1?'1 ayuda':'2 ayudas'):'Vuelve en la ronda '+(e.ultima+6);
  return '<small class="fc-ayuda">'+(e.fase<2?'Huevo · Parece ':'')+nombres[t]+' · '+estado+' · '+talentos[t]+'</small>';
}
function tambor(){
  let tachuelas='';
  for(let n=0;n<28;n++){
    const a=n*Math.PI/14;
    tachuelas+='<circle fill="#632945" r="3.5" cx="'+(280+65*Math.cos(a))+'" cy="'+(112+65*Math.sin(a))+'"/>';
  }
  const n=arguments[0]||0;
  return paisaje('don',(n?floresDeLuz():'')+'<path d="M217 208L334 99M226 99L343 208" stroke="#903740" stroke-width="13" stroke-linecap="round"/>'+
    '<circle cx="280" cy="112" r="90" stroke="#381430" stroke-width="6" fill="#e55849"/><circle cx="280" cy="112" r="77" fill="url(#fc-crema)" stroke="#531737" stroke-width="4"/>'+tachuelas+
    [0,120,240].map(a=>'<path transform="translate(280 112) rotate('+a+')" fill="#79223e" d="M4 -49Q47 -50 48 -4Q32 -33 15 -17C-21 8 -34 -50 4 -49"/>').join('')+
    '<circle cx="280" cy="112" r="10" fill="#ed6842"/>'+[-1,1].map(d=>'<g transform="translate(280 112) scale('+d+' 1)"><g class="fc-bachi"><path d="M80 -34L132 57" stroke="#68273b" stroke-width="19" stroke-linecap="round"/><path d="M80 -34L132 57" stroke="#ffdb8a" stroke-width="12" stroke-linecap="round"/><path d="M117 31L132 57" stroke="#b73740" stroke-width="11" stroke-linecap="round"/></g></g>').join('')+ruedas(n));
}
// Una rueda por plaza. Los trazos cortos conservan el orden de los jugadores
// aunque dos toques lleguen en el mismo cuadro o la vista quede en vertical.
function ruedas(n) {
  return Array.from({length:n},(_,i)=>{
    const lado=n===2 ? (i?-1:1) : [1,-1,-1,1][i];
    const x=280+lado*148,y=n===2 ? 127 : i<2?181:36;
    return '<g class="fc-eco" style="--tinte:'+G.FZK.COLS[i]+'">'+
      '<circle cx="'+x+'" cy="'+y+'" r="19" stroke="#331235" stroke-width="4" fill="#4f2955"/>'+
      '<circle class="fc-sello" cx="'+x+'" cy="'+y+'" r="16" fill="var(--tinte)" stroke="#fff0ac" stroke-width="3"/>'+
      '<text x="'+x+'" y="'+(y+7)+'" text-anchor="middle" fill="#fffde2" font-family="system-ui" stroke-width="4" stroke="#46163f" paint-order="stroke" font-size="21" font-weight="900">'+(i+1)+'</text></g>';
  }).join('');
}
function floresDeLuz(){
  // Pétalos de dos longitudes en una sola capa por músico.
  let rayos='';
  for(let k=0;k<20;k++){
    const base=k%2?11:19,alto=base+(k%2?9:14);
    rayos+='<path transform="rotate('+k*18+')" d="M0 '+base+'q3 4 0 '+(alto-base)+'q-3 -5 0 -'+(alto-base)+'" />';
  }
  return [70,490,121,439].map((x,i)=>'<g transform="translate('+x+' '+(i<2?41:134)+')"><g class="fc-flor" fill="'+['#ffdb77','#7fffea','#ffc1e0','#a7ccff'][i]+'">'+rayos+'</g></g>').join('');
}
function acertar(marca,tiempo,plaza){
  if(Math.abs(tiempo-marca.t)>210||marca.tocados.includes(plaza))return false;
  marca.tocados.push(plaza);
  return true;
}
const patrones=[[0,1,2,3,4,5,6,7],[0,1,2,3.5,4.5,5.5,6.5,7.5],[0,1.5,2.5,3.5,4.5,5.5,7,8]];
const compas=bi=>patrones[bi%3].map(n=>({t:1800+700*n,tocados:[]}));
const nota=(aciertos,total)=>aciertos>=.8*total?2:aciertos>=.45*total?1:0;
// Un reloj para los toques, la animación y el sonido. Ningún pulso se
// reproduce antes de tiempo al pausar o cambiar de aplicación.
async function taiko(A,c){
  const s=A.S,guia=situar(s,A.human),lista=compas(s.bi);
  s.who=guia;
  if(A.human(guia)){
    const k=await A.ask(tambor()+'<h3>El festival de los tambores</h3><p>Toca tu botón al ver «¡Ahora!». Tu número se enciende. Si todos acertáis, el cielo florece. Ocho golpes y un premio común.</p>',
      [ficha('¡A tocar!','Un toque por aro'),ficha('Pasar','Volver al tablero')],[],clase);
    if(k||!vivo(s)){c.paso=true;return;}
  }
  s.who=null;
  const st=s.st,ov=st.host.closest('#fzov'),fondo=document.createElement('div');
  const n=s.pl.length,total=n*lista.length;
  fondo.className='fc-matsuri';fondo.innerHTML='<div class="fc-musica">'+tambor(n)+'<div class="fc-diana"><i></i></div></div><strong>Prepara el tambor</strong><div class="fc-notas">'+lista.map(()=>'<i></i>').join('')+'</div>';
  const nodos=[...fondo.querySelectorAll('.fc-notas i')],indicador=fondo.querySelector('strong'),aro=fondo.querySelector('.fc-diana i');
  const ruedasEco=fondo.querySelectorAll('.fc-eco'),flores=fondo.querySelectorAll('.fc-flor');
  const baquetas=fondo.querySelectorAll('.fc-bachi'), pads=[],titulos=[];
  const cuenta=document.createElement('div');
  cuenta.className='fc-grupo';fondo.prepend(cuenta);
  let plenos=0;
  const marcador=()=>{cuenta.textContent='Equipo  '+aciertos+' / '+total+'  ·  '+plenos+' '+(plenos===1?'pleno':'plenos');};
  let fase=-1,anterior=-1,aciertos=0,cancelar,raf,cerrar;
  const ultimo=s.pl.map(()=>-999);
  const cpu=s.pl.flatMap((p,i)=>A.human(i)?[]:[i]);
  let inicio;
  // Si iOS tarda en presentar un cuadro, la siguiente señal debe seguir
  // siendo visible. Todos los músicos leen el mismo reloj y el mismo límite.
  let ultimaMarca=0;
  function pulso(){
    const ahora=performance.now();
    const diferencia=ahora-inicio-ultimaMarca;
    return ultimaMarca+Math.min(85,diferencia);
  }
  const quieto=leve(s);
  marcador();
  const aviso=(i,texto,estado)=>{
    if(!titulos[i])return;
    if(titulos[i].textContent!==texto)titulos[i].textContent=texto;
    if(pads[i].dataset.compas!==estado)pads[i].dataset.compas=estado;
  };
  function tocar(i){
    const m=lista[fase];
    if(!m||inicio==null||!vivo(s)||window.kPause?.paused||m.tocados.includes(i))return;
    const ahora=pulso();
    if(ahora-ultimo[i]<260)return;
    // Limitar repeticiones sin comerse la ventana central tras un intento temprano.
    if(!acertar(m,ahora,i)){
      ultimo[i]=ahora-130;
      if(ahora<m.t-210)aviso(i,'Espera','antes');
      return;
    }
    ultimo[i]=ahora;
    ruedasEco[i].classList.add('fc-suena');
    aviso(i,'¡Bien!','bien');
    if(m.tocados.length===n){
      plenos++;
      nodos[fase].dataset.fin='pleno';
      if(!quieto)for(const flor of flores)flor.animate?.([{opacity:0,transform:'scale(.2)'},{opacity:1,transform:'scale(1.1)',offset:.45},{opacity:0,transform:'scale(1.42)'}],{duration:560});
    }
    aciertos++; marcador();
    if(m.tocados.length===1&&!quieto){
      for(const palo of baquetas)palo.animate?.([{transform:'rotate(0deg)'},{transform:'rotate(-19deg)',offset:.29},{transform:'rotate(0deg)'}],{duration:215});
    }
    nodos[fase].style.setProperty('--porcentaje',100*m.tocados.length/n+'%');
    if(A.human(i))sonido()?.ka?.();
  }
  const antes=ov.classList.contains('fz-has-top');
  try{
    ov.append(fondo);
    cerrar=G.FZK.pads(s.pl,'tap',tocar);
    const caja=ov.querySelector('.fz-pads:last-child');
    if(caja){
      caja.classList.add('fc-palillos');
      const botones=[...caja.querySelectorAll('.fz-pad')];
      let j=0;
      for(let i=0;i<n;i++)if(A.human(i)){
        const boton=botones[j++];
        if(!boton)continue;
        pads[i]=boton;titulos[i]=boton.querySelector('b');
        if(titulos[i])titulos[i].dataset.n=(i+1)+' · ';
      }
    }
    inicio=performance.now();
    await new Promise(res=>{
      cancelar=st.finCuento=res;
      function tick(){
        if(!vivo(s)||!fondo.isConnected)return res();
        const t=pulso();
        ultimaMarca=t;inicio=performance.now()-t;
        if(fase===-1||t>lista[fase].t+260){
          if(fase>=0){
            const toques=lista[fase].tocados.length;
            nodos[fase].classList.remove('fc-siguiente');
            nodos[fase].dataset.fin=toques===n?'pleno':toques?'eco':'fallo';
          }
          if(++fase===lista.length)return res();
          for(const sello of ruedasEco)sello.classList.remove('fc-suena');
          nodos[fase].classList.add('fc-siguiente');
        }
        const marca=lista[fase],dif=marca.t-t;
        if(dif<=0&&anterior!==fase){
          anterior=fase;sonido()?.taiko?.(0,.66);
          for(const i of cpu)if(Math.random()<[.62,.76,.9][s.pl[i].lvl??1])tocar(i);
        }
        const u=Math.max(0,Math.min(1,dif/480));
        aro.style.transform='scale('+(quieto?1:1+u*.52)+')';aro.style.opacity=dif>580?0:1;
        const listo=Math.abs(dif)<=210;
        fondo.classList.toggle('fc-a-tiempo',listo);
        for(let i=0;i<n;i++)if(!marca.tocados.includes(i))
          aviso(i,listo?'¡Toca!':'Espera',listo?'ya':'antes');
        const texto=(marca.tocados.length===n?'¡Todos juntos!':listo?'¡Ahora!':dif>210?'Espera':'Eco')+' · '+(fase+1)+' / 8';
        if(texto!==indicador.textContent)indicador.textContent=texto;
        raf=requestAnimationFrame(tick);
      }
      tick();
    });
  }finally{
    cancelAnimationFrame(raf);cerrar?.();fondo.remove();
    ov.classList.toggle('fz-has-top',antes);
    if(st.finCuento===cancelar)delete st.finCuento;
  }
  if(!vivo(s))return;
  const puntos=nota(aciertos,total);
  c.festival={aciertos,total,puntos,plenos};
  if(puntos)sonido()?.gong?.(0,.46);
  const pos=s.pl[guia].obj.position;
  A.focus(guia,7,9);
  s.pl.forEach((p,i)=>{if(puntos)A.addF(i,puntos);A.act(p.obj,puntos?'cheer':'bow',2);});
  grabar(s,guia,'tambor');
  if(!quieto)for(let j=0;j<=puntos;j++){
    const arriba=pos.clone();arriba.y+=2.8+j*.36;arriba.x+=[0,-1.5,1.5][j];
    st.burst(arriba,['#ffeda1',color[j],'#fff'],18+j*9,{spd:3,g:3,life:1450,size:.35});
    await A.sleep(230);
    if(!vivo(s))return;
  }
  await A.banner('<b>'+['¡Buen ensayo!','¡Al unísono!','¡El cielo se ilumina!'][puntos]+'</b><small>'+aciertos+' de '+total+' toques'+(puntos?' · +'+puntos+' por persona':' · Nadie pierde fichas')+'</small>',2450,'gold nb');
}
const pigmentos=['Bermellón','Índigo','Oro'];
const claves=['Las puertas del santuario','El cielo de medianoche','El sol sobre el agua'];
const formas=['M-29 -19Q0 -13 29 -19L28 -10H-28ZM-16 -11H-9V22H-16ZM9 -11H16V22H9ZM-25 -4H25V2H-25Z',
 'M-18 -22A28 28 0 1 0 23 14Q-21 24 -18 -22ZM9 -21L13 -10L24 -6L13 -2L9 10L5 -2L-6 -6L5 -10Z',
 'M-19 0A19 19 0 1 1 19 0A19 19 0 1 1 -19 0M-28 24H28V28H-28Z'];
const tintas=['#ed543d','#3c62bd','#ffbd40'];
function pincel(t){
  const activo=k=>t.colores.includes(k);
  const tinta=k=>activo(k)?tintas[k]:'#51475a';
  const lavado=(k,c,b='#ccbda6')=>activo(k)?c:b;
  const sol=lavado(2,'#ffe78e','#dad0c0');
  let bosque='',ondas='',faroles='';
  for(let i=0;i<34;i++){
    const x=i*17,y=139-14*Math.abs(Math.cos(i*.61)),r=7+(i*7%15);
    bosque+='<path fill="'+lavado(1,(i%2?'#252855':'#3c4265'),i%2?'#4d4851':'#635a61')+'" d="M'+(x-r)+' '+y+'l'+r+' '+(-r*2.3)+'l'+r+' '+(r*2.3)+'Z"/>';
    const a=4+(i*117)%511,h=154+(i*23)%68;
    ondas+='<path d="M'+a+' '+h+'h'+(6+(i*19)%38)+'" stroke="'+(i%4===0?sol:'#fff9dd')+'" opacity=".54" stroke-width="2"/>';
    if(i%2===0)faroles+='<g transform="translate('+(i*17+7)+' '+(23+((i*11)%33))+')"><circle r="4" fill="'+tinta(i%3)+'"/><path d="M-4 0h8" stroke="#fff6d7"/></g>';
  }
  const puerta='<g transform="translate(113 115) scale(2.1)"><path fill="'+tinta(0)+'" d="'+formas[0]+'"/><path stroke="#251d38" stroke-width="2" fill="none" d="M-30 -19Q0 -12 30 -19M-16 18h7m18 0h7"/><path stroke="'+sol+'" d="M-15 -7v22m25 -22v22M-26 -13h52"/><path fill="'+tinta(2)+'" d="M-4 -10h8V0H-4Z"/></g>';
  const ficha=t.colores.length<3?'<g transform="translate(480 73) rotate(6)"><rect x="-32" y="-34" width="64" height="68" rx="13" stroke="#fff4d4" stroke-width="3" fill="#352344"/><path d="'+formas[t.reto]+'" fill="#fff4cf"/></g>':'';
  return '<svg class="fc-ilustra" viewBox="0 0 560 226" aria-hidden="true"><defs><linearGradient id="fc-costa" x2="0" y2="1"><stop stop-color="'+lavado(1,'#293970','#7c7179')+'"/><stop offset=".57" stop-color="'+lavado(0,'#fe8e75','#f1e5d4')+'"/><stop offset="1" stop-color="'+lavado(2,'#ffdd87','#fff1d2')+'"/></linearGradient></defs>'+
    '<rect width="560" height="226" rx="17" fill="url(#fc-costa)"/>'+faroles+
    '<circle cx="364" cy="73" r="53" opacity=".22" fill="'+sol+'"/><circle cx="364" cy="73" r="43" fill="'+sol+'"/><circle cx="364" cy="73" r="36" fill="'+lavado(2,'#ffc658','#eadcc5')+'"/>'+
    '<path fill="'+lavado(1,'#6375a1','#999095')+'" d="M0 126L98 66L182 106L268 36L359 118L439 64L560 127V169H0Z"/>'+
    '<path fill="'+lavado(1,'#434981','#6a616b')+'" d="M37 141L269 34L350 112L395 93L516 158H37Z"/>'+
    '<path fill="#fff1d7" d="M187 72L269 34L313 77L272 59L266 83L241 63Z"/>'+bosque+
    '<path fill="'+lavado(1,'#327398','#94878a')+'" d="M0 135Q136 126 317 136T560 129V210Q560 226 544 226H16Q0 226 0 210Z"/>'+
    '<path fill="'+sol+'" opacity=".66" d="M313 141H397L333 153L406 158L324 172L381 180L349 198H395L304 210L324 191L310 175L373 159L316 154Z"/>'+
    ondas+puerta+'<path fill="'+tinta(0)+'" opacity=".6" d="M82 164h13L79 176L91 189L74 205L84 189L72 177ZM132 164h11l-8 16l7 17l-17 13l10 -17l-9 -13Z"/>'+
    ficha+[0,1,2].map(j=>'<g transform="translate('+(351+78*j)+' 177)"><circle r="33" fill="'+tinta(j)+'" stroke="#fff2c3" stroke-width="3"/><path d="'+formas[j]+'" fill="#fff7dc"/></g>').join('')+'</svg>';
}
function brocha(t){
  return '<span class="fc-trazo">'+[0,1,2].map(j=>'<i style="--tinta:'+(t.colores.includes(j)?tintas[j]:'#54445c')+'"><svg viewBox="-34 -34 68 68" aria-hidden="true"><path fill="#fffbe9" d="'+formas[j]+'"/></svg></i>').join('')+'</span>';
}
function colorTablero(s,t){
  const el=s.st.r?.domElement;
  if(!el)return;
  const n=t?.colores?.length;
  const activo=t&&!t.fin&&n<3&&!s.st.ahorro&&!s.st.rescate&&!G.FZ_PIXEL?.activo?.(s);
  el.classList.toggle('fc-tinta',!!activo);
  if(activo)el.style.setProperty('--fc-papel',String([1,.68,.34][n]));
  else el.style.removeProperty('--fc-papel');
}
// Un solo encargo de tablero para todo el grupo. La búsqueda se hace una
// vez por tormenta. Si falta una azul libre, valen dos paradas distintas.
function azulCerca(s){
  let cola=s.pl.filter(p=>!p.out).map(p=>p.pos);
  const vistos=new Set();
  for(let paso=1;paso<=6&&cola.length;paso++){
    const otra=[];
    for(const k of cola){
      const sig=s.rev?s.prv?.[k]:s.nodes?.[k]?.nx;
      for(const j of sig||[]){
        const m=s.nodes[j];
        if(vistos.has(j)||!m||m.cost||m.hub)continue;
        vistos.add(j);
        if(G.FZ_MAPA?.cerrado?.(s,j)??(m.tide&&!s.tideLow))continue;
        if(m.k==='blue'&&!m.mec&&j!==s.shrineAt&&j!==s.hojuAt)return true;
        otra.push(j);
      }
    }
    cola=otra;
  }
  return false;
}
function encargo(s,t){
  // Las partidas antiguas conservan los colores que ya mostraba la lámina.
  if(t.metas)return;
  const libres=[0,1,2].filter(j=>!t.colores.includes(j));
  t.metas=t.colores.length?[...t.colores,...libres]:[t.reto,(t.reto+1)%3,(t.reto+2)%3];
  t.azul=azulCerca(s);
  t.parada=t.colores.length>=2;
}
const tarea=t=>t.azul?'Caigan en una azul':t.origen==null?'Visiten dos casillas distintas':'Lleguen a otra casilla';
function pista(s,i){
  const t=s.mec?.cuentos?.sumi;
  if(!t||t.fin||t.inicio!==s.round||!activo(s))return pistaMascota(s,i);
  encargo(s,t);
  const guia=t.parada?'Parada lograda':tarea(t);
  return '<small class="fc-ayuda">Tinta '+t.colores.length+'/3 · '+guia+' · J'+(t.i+1)+' al primer puesto</small>';
}
const botonesTinta=()=>pigmentos.map((v,j)=>'<i class="fc-punto" style="background:'+tintas[j]+'"></i>'+ficha(v,['Rojo','Azul','Amarillo'][j]));
function recuperar(s,t,k){
  if(t.colores.includes(k))return;
  t.colores.push(k);t.colores.sort();
  colorTablero(s,t);sonido()?.ka?.();
}
async function sumi(A,c){
  const s=A.S,i=situar(s,A.human),t=c.sumi={i,colores:[],inicio:s.round};
  const reto=t.reto=(s.bi+s.round)%3;
  s.who=i;
  encargo(s,t);
  colorTablero(s,t);
  const nombre=A.esc(s.pl[i].name);
  const objetivo=t.azul?'Cualquiera puede caer en una azul.':'Entre todos, visiten dos casillas distintas.';
  const k=A.human(i)?await A.ask(pincel(t)+'<h3>La tormenta de tinta</h3><p>'+nombre+', pinta «'+claves[reto]+'».<br>'+objetivo+'<br>Gana el minijuego o empata en primer lugar.</p>',
    botonesTinta(),[],clase+' fc-pintar'):reto;
  if(!vivo(s))return;
  t.acierto=k===reto;
  if(t.acierto)recuperar(s,t,reto);
  await A.banner(brocha(t)+'<b>'+t.colores.length+' de 3 · '+(t.acierto?'¡'+pigmentos[reto]+'!':'Era '+pigmentos[reto])+ '</b><small>'+objetivo+' Así vuelve el '+pigmentos[t.metas[1]].toLowerCase()+'.</small>',2450,'gold nb');
}
function pintar(s,i,casilla=s.nodes?.[s.pl[i].pos]?.k){
  const t=s.mec?.cuentos?.sumi;
  if(!t||t.fin||t.inicio!==s.round||!activo(s))return;
  encargo(s,t);
  if(t.parada)return;
  if(t.azul){
    if(casilla!=='blue')return;
  }else{
    t.origen??=s.pl[i].pos;
    if(t.origen===s.pl[i].pos)return;
  }
  t.parada=true;
  recuperar(s,t,t.metas[1]);
  return brocha(t)+'<b>'+t.colores.length+' de 3 · '+pigmentos[t.metas[1]]+'</b><small>¡Parada lograda! J'+(t.i+1)+' recupera el '+pigmentos[t.metas[2]].toLowerCase()+' si gana o empata en primer lugar.</small>';
}
// Se recibe el podio ya calculado, sin inferirlo de premios o de estadísticas.
function resultado(s,ganan,tipo){
  const t=s.mec?.cuentos?.sumi;
  if(!t||t.fin||t.inicio!==s.round||t.podio||!activo(s))return;
  if(!Array.isArray(ganan)||!ganan.length||!ganan.every(i=>Number.isInteger(i)&&s.pl[i]))return;
  encargo(s,t);
  t.podio={tipo,primero:ganan.includes(t.i)};
  if(t.podio.primero)recuperar(s,t,t.metas[2]);
}
function atajo(s,p){
  // Ningún salto de peaje, evento, casilla de duelo o sello.
  const camino=[];
  if(p.out||s.nodes[p.pos]?.hub)return camino;
  let k=p.pos;
  for(let paso=0;paso<3;paso++){
    const sig=s.rev?s.prv?.[k]:s.nodes[k]?.nx;
    if(sig?.length!==1)break;
    const m=s.nodes[sig[0]];
    const j=sig[0];
    if(!m||m.cost||m.mec||m.hub||m.k!=='blue'||s.shrineAt===j||s.hojuAt===j||s.marks?.[j])break;
    if((G.FZ_MAPA?.cerrado?.(s,j)??(m.tide&&!s.tideLow))||s.pl?.some(q=>q!==p&&!q.out&&q.pos===j))break;
    if(j===p.pos||camino.includes(j))break;
    camino.push(sig[0]);k=sig[0];
  }
  return camino;
}
async function terminar(A,t){
  const s=A.S;
  if(t.fin)return;
  encargo(s,t);
  const p=s.pl[t.i],nombre=A.esc(p.name);
  const balance=[t.acierto?'Pista acertada':'Faltó la pista',t.parada?'parada lograda':'faltó la parada',
    !t.podio?'sin resultado':t.podio.primero?'primer puesto':'sin primer puesto'].join(' · ')+'.';
  // Cada misión fallida deja una pista nueva. Una elección por color, sin
  // reloj. Responder nunca descuenta sellos, fichas ni los colores ganados.
  const rescate=['Pinta las hojas rojas de un arce.','Pinta el azul del mar profundo.','Pinta la luz amarilla de un farol.'];
  const humano=A.human(t.i);
  if(humano){
    s.who=t.i;
    for(const j of t.metas){
      if(t.colores.includes(j)||t.intentos?.includes(j))continue;
      const k=await A.ask(pincel({...t,reto:j})+'<h3>Otra oportunidad · '+t.colores.length+'/3</h3><p>'+balance+'<br>'+nombre+', '+rescate[j].toLowerCase()+'</p>',botonesTinta(),[],clase+' fc-pintar');
      if(!vivo(s))return;
      (t.intentos||=[]).push(j);
      if(k===j)recuperar(s,t,j);
      else await A.banner(brocha(t)+'<b>Era '+pigmentos[j]+'</b><small>Conservas tus colores.</small>',1120,'gold nb');
      if(!vivo(s))return;
    }
  }
  const total=t.colores.length;
  // Al terminar se retira el filtro para jugar. La lámina guarda sólo los
  // aciertos reales y el álbum exige los tres, también si hubo rescate.
  t.fin=true;colorTablero(s,t);
  if(total===3){grabar(s,t.i,'tinta');sonido()?.chime?.();}
  if(total<2){
    if(total)p.tintaPaso=1;
    await A.banner(brocha(t)+'<b>'+total+' de 3 · '+(total?'Pincel de viaje':'Fin de la tormenta')+'</b><small>'+(total?nombre+' suma 1 al próximo dado normal.':'¡Podrán volver a intentarlo en otra partida!')+'</small>',2100,'gold nb');
    return;
  }
  const pasos=total===3?atajo(s,p):[];
  let opcion=1;
  const avance=total-1;
  if(humano){
    const promesa=pasos.length>=2?'Cruzar ahora':'Pincel de viaje';
    const final=total===3?'¡Vuelve el color!':'¡Dos colores!';
    opcion=await A.ask(pincel(t)+'<h3>'+total+' de 3 · '+final+'</h3><p>'+balance+'<br>'+nombre+', elige una ayuda de un solo uso.</p>',
      [ficha(promesa,pasos.length>=2?'Avanza '+pasos.length+' azules ahora':'+'+avance+' al próximo dado normal'),ficha('Escudo de tinta','No pagas la próxima roja')],[],clase+' fc-pintar');
  }
  if(!vivo(s))return;
  if(opcion===1)p.tintaEscudo=true;
  else if(pasos.length>=2){
    t.trazo=pasos;
    if(A.walk){
      // Los brochazos anticipan las losas. El contador y el historial de
      // retroceso son los del recorrido normal, también al jugar en reversa.
      A.focus(t.i,6,8);
      if(!leve(s))for(const [j,k] of pasos.entries()){
        const punto=s.pts[k].clone();punto.y=A.tileY(k)+.38;
        s.st.burst(punto,[color[j],'#fff2be'],12,{spd:1.24,g:2.4,life:820,size:.21});
        await A.sleep(135);
        if(!vivo(s))return;
      }
      await A.walk(t.i,pasos.length);
    }else await A.teleport(t.i,pasos.at(-1));
  }else p.tintaPaso=avance;
}
function usar(p,t){
  if(!habilitado())return;
  if(t==='red'&&p.tintaEscudo){delete p.tintaEscudo;return {nombre:'El pincel protege el camino'};}
  if(t==='dado'&&p.tintaPaso){const extra=p.tintaPaso;delete p.tintaPaso;return {nombre:'El pincel de viaje',extra};}
}
function restaurar(s){
  if(!activo(s))return;
  if(s.mec.cuentos?.nido)montar(s);
  colorTablero(s,s.mec.cuentos?.sumi);
}
async function ronda(A){
  const s=A.S;
  if(!activo(s)||!vivo(s))return;
  const c=s.mec.cuentos ||= {dias:agenda(s.rounds,s.bi,s.mec.feria?.agenda)};
  if(c.r===s.round)return;
  const {who,fastCpu}=s;s.fastCpu=false;
  try{
    await nido(A,c);if(!vivo(s))return;
    await nacer(A,c);if(!vivo(s))return;
    if(c.sumi&&!c.sumi.fin&&s.round>c.sumi.inicio)await terminar(A,c.sumi);
    if(!vivo(s))return;
    if(c.dias.tambor===s.round)await taiko(A,c);
    // Ginkaku-ji tiene su propia recuperación de color. Las tormentas ya
    // guardadas se cierran arriba, sin perder sus recompensas.
    if(c.dias.tinta===s.round&&vivo(s)&&!G.FZ_COLOR?.tablero(s))await sumi(A,c);
    if(vivo(s)){c.r=s.round;A.hud();}
  }finally{s.who=who;s.fastCpu=fastCpu;}
}
G.FZ_CUENTOS={retrato,ronda,pintar,resultado,restaurar,usar,montar,bono,pista,agenda,especie,atajo,compas,acertar,nota};
})();
