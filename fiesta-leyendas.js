// Cinco relatos de tablero. Sólo datos en mec.relatos. Una sola capa
// de ambiente durante la ronda y un turno de decisión por persona como máximo.
(function(G){
'use strict';
const nombres=['Flor de ciruelo','Estanque de verano','Arces de cobre','Jardín de nieve','Noche de los yōkai','Dragón de las tormentas','El valle de papel','La isla de las mascotas'];
const paletas=['#ffaaca','#4fdabc','#ff984e','#abe6ff','#b09afa','#78dffa','#ff8960','#ffc05b'];
const eventos={ginkakuji:'jardin',yasaka:'yokai',katsuoji:'papel',zojoji:'dragon',sensoji:'isla'};
const vivo=s=>s===G._fz()&&!s.st.dead;
const estacion=s=>Math.min(3,Math.floor((s.round-1)*4/s.rounds));
const disponibles=s=>[s.mec.cuentos?.nido,...(s.mec.cuentos?.otros||[])].filter(e=>e&&!e.solo&&e.fase===2&&s.pl[e.i]);
function fecha(s,isla){
  const f=s.mec.feria?.agenda||{},c=s.mec.cuentos?.dias||{},n=s.rounds;
  const meta=Math.round(n*(isla?.76:.54)),dias=[];
  for(let r=isla?Math.min(6,n-1):2;r<n;r++)dias.push(r);
  const peso=r=>Math.abs(meta-r)+(f[r]?n:0)+(c.tinta===r||c.tambor===r?2*n:0);
  return dias.sort((a,b)=>peso(a)-peso(b))[0];
}
// El pliegue y los senderos sólo saltan una ficha sencilla. No se puede
// esquivar un peaje, una bifurcación, la marea ni un templo.
function atajos(s){
  const simple=i=>{
    const n=s.nodes[i];
    return n&&['blue','red'].includes(n.k)&&!n.cost&&!n.tide&&!n.sea&&!n.hub&&i!==s.startAt&&i!==s.shrineAt;
  };
  const lista=[];
  for(const [i,n] of s.nodes.entries()){
    // Los extremos pueden dar premios o abrir duelos. Sólo se salta la casilla central.
    if(n.nx.length!==1||n.hub||n.sea||n.cost||n.tide||i===s.shrineAt||i===s.startAt)continue;
    const j=n.nx[0],v=s.nodes[j];
    if(!simple(j)||v.nx.length!==1||s.prv[j]?.length!==1)continue;
    const k=v.nx[0],m=s.nodes[k];
    if(!m||i===k||m.cost||m.tide||m.sea||s.prv[k]?.length!==1||m.hub||m.k==='shrine')continue;
    const d=Math.hypot(n.x-m.x,n.z-m.z);
    if(d>9.6||d<3||Math.abs((n.y||0)-(m.y||0))>.85)continue;
    lista.push([i,k]);
  }
  return lista;
}
const capas=new WeakMap();
function limpiar(s){
  const capa=capas.get(s);
  if(!capa)return;
  capa.fin();capas.delete(s);
}
function enlazar(s,par){
  if(!par)return ()=>{};
  const [a,b]=par,n=s.nodes[a],m=s.prv[b];
  if(!n||!m||n.nx.includes(b)||m.includes(a))return ()=>{};
  n.nx.push(b);m.push(a);
  return ()=>{
    for(const [v,k] of [[n.nx,b],[m,a]]){
      const i=v.indexOf(k);if(i>=0)v.splice(i,1);
    }
  };
}
// Separar la pasarela del camino corriente. El viajero y los tablones
// usan la misma curva en ambos sentidos, también si revive la partida.
function curva(s,par){
  const [a,b]=par.map(i=>s.nodes[i]),m=s.nodes[a.nx[0]];
  const x=b.x-a.x,z=b.z-a.z,l=Math.hypot(x,z);
  const lado=(m.x-a.x)*z-(m.z-a.z)*x>0?-1:1;
  const ancho=Math.min(1.85,l*.26)*lado;
  const giro=k=>ancho*Math.sin(k*Math.PI)**2;
  const alto=k=>.54*Math.sin(k*Math.PI)**2;
  return {giro,alto,dx:z/l,dz:-x/l};
}
function trayecto(s,desde,hasta){
  const f=s.mec?.relatos,par=f?.par;
  if(!par||f.r!==s.round||!(desde===par[0]&&hasta===par[1]||desde===par[1]&&hasta===par[0]))return null;
  const c=curva(s,par);
  const paso=(a,b,k,v)=>{
    v.lerpVectors(a,b,k);
    v.x+=c.giro(k)*c.dx;v.z+=c.giro(k)*c.dz;
  };
  paso.altura=c.alto;
  return paso;
}
function ambiente(s,tipo,par){
  const {st,board}=s, H=window.THREE, B=G.FZ_FX2?.B;
  const soltar=enlazar(s,par),ocultos=[];
  let pasarela,efecto;
  if(tipo===4)board?.traverse?.(g=>{if(g.userData?.vecino&&g.visible){ocultos.push(g);g.visible=false;}});
  if(par&&B&&H&&s.pts){
    const [a,b]=par.map(i=>s.pts[i]),g=B(),color=parseInt(paletas[tipo].slice(1),16);
    const l=Math.hypot(a.x-b.x,a.z-b.z);
    const c=curva(s,par),n=17;
    for(let j=1;j<n-1;j++){
      const u=(j+.5)/n,x=c.giro(u),h=.274+c.alto(u);
      const dx=c.giro((j+1)/n)-c.giro(j/n),dy=c.alto((j+1)/n)-c.alto(j/n);
      const ry=Math.atan2(dx,l/n),ancho=Math.hypot(dx,l/n);
      g.add('box',x,h,l*u,1.28,.095,ancho*1.025,j%2?color:0xffe3a1,ry,-Math.atan2(dy,ancho));
      for(const d of [-1,1]){
        const px=x+d*.62*Math.cos(ry),pz=l*u-d*.62*Math.sin(ry);
        g.add('box',px,h+.04,pz,.084,.115,ancho*1.12,0xc94c40,ry);
        if(j%3===2){
          g.add('cyl',px,h+.19,pz,.115,.36,.115,0x832949);
          g.add('ico1',px,h+.41,pz,.19,.21,.19,0xffcd4e);
        }
      }
    }
    pasarela=g.mesh({cast:false});
    pasarela.position.copy(a);pasarela.rotation.order='YXZ';
    pasarela.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
    pasarela.rotation.x=-Math.atan2(b.y-a.y,l);board.add(pasarela);
  }
  if(st.host){
    efecto=document.createElement('div');efecto.className='fl-clima fl-e'+tipo;
    efecto.style.setProperty('--fl',paletas[tipo]);
    efecto.innerHTML='<b>'+nombres[tipo]+'</b>'+Array.from({length:st.ahorro?0:15},(_,i)=>
      '<i style="left:'+((13+i*37)%100)+'%;animation-delay:-'+(i*.72)+'s;animation-duration:'+(6+i%6)+'s"></i>').join('');
    st.host.append(efecto);
  }
  const pintar=()=>{
    if(!efecto)return;
    const off=st.s!==board||st.render2||G.FZ_CURM||st.retoFiesta||st.panelPodio||st.orbOn===false||st.free;
    if(efecto.hidden!==!!off)efecto.hidden=!!off;
  };
  st.upd?.push(pintar);pintar();
  capas.set(s,{fin(){
    soltar();efecto?.remove();ocultos.forEach(g=>g.visible=true);
    const j=st.upd?.indexOf(pintar)??-1;if(j>=0)st.upd.splice(j,1);
    if(pasarela){board.remove(pasarela);pasarela.geometry?.dispose();pasarela.material?.dispose?.();}
  }});
}
function premio(s,p,t){
  const f=s.mec?.relatos;
  if(!f||f.r!==s.round||!f.regla||f.cobros?.includes(s.pl.indexOf(p)))return;
  if(t!==f.regla)return;
  (f.cobros ||= []).push(s.pl.indexOf(p));
  return f.tipo===4?'Los yōkai te protegen':'La nieve te protege';
}
async function consulta(A,i,tipo,frase,opciones,auto,detalle={}){
  const s=A.S;
  if(!A.human(i))return auto;
  s.who=i;
  const cuadro=G.FZ_ESTAMPA_RELATO?.(tipo,s,detalle)||'';
  const html=cuadro+'<h3>'+nombres[tipo]+'</h3><p><b>'+A.esc(s.pl[i].name)+'</b> · '+frase+'</p>';
  return A.ask(html,opciones,[],'fl-leyenda');
}
function cerca(s,candidatos,i){
  const pos=s.pl[i].pos;
  let k=pos;
  for(let n=0;n<s.nodes.length;n++){
    const par=candidatos.find(a=>a[s.rev?1:0]===k);
    if(par)return par;
    k=(s.rev?s.prv[k]:s.nodes[k]?.nx)?.[0];
    if(k==null)break;
  }
  return candidatos[0];
}
async function jornada(A,t,f,i){
  const s=A.S,lista=atajos(s),par=lista[(Math.floor(lista.length*t/4)+(s.mec.rito?.semilla||0))%lista.length];
  f.tipo=t;f.par=par;f.regla=t===3?'red':t===1?'blue':null;
  ambiente(s,t,par);
  if(t===f.anterior)return;
  f.anterior=t;
  const efecto=['Los ciruelos marcan el camino corto.','La primera azul da una ficha extra.','Los arces abren otro sendero.','La nieve protege tu primera roja.'][t];
  await A.banner('<b>'+nombres[t]+'</b><small>'+(par?efecto:'El jardín cambia de estación.')+'</small>',1820,'gold nb');
}
// Una sola representación para las cuatro pistas, botones y respuestas.
// La forma también distingue los tesoros si se juega sin color ni sonido.
const tesoros=['Concha','Estrella','Perla','Coral'];
const dibujos=[
  '<path fill="#fb7278" stroke="#ab354f" stroke-width="2" d="M14 41Q-3 25 5 17Q4 8 15 9Q23 0 32 9Q42 7 43 18Q51 26 34 41Z"/><path d="M21 37L9 17M24 36V9M27 37L39 17M12 40H36" stroke="#ffe0ba" fill="none" stroke-width="4"/>',
  '<path d="M24 2 31 16 47 19 35 30 38 46 24 39 9 46 12 30 1 19 17 16Z" fill="#ffac2b" stroke="#c35e27" stroke-width="2"/><path d="M24 5V26L6 20L18 18ZM25 26L42 20L33 30L36 42Z" fill="#ffdf6a"/><circle cx="20" cy="21" r="3" fill="#fff5be"/>',
  '<circle cx="24" cy="24" r="21" fill="#514eaf"/><circle cx="24" cy="22" r="18.8" fill="#a397fa"/><circle cx="22" cy="19" r="15" fill="#a9dcff"/><circle cx="17" cy="15" r="7" fill="white"/><path d="M24 38Q36 37 38 28" fill="none" stroke="#fff4fc" stroke-width="3"/>',
  '<path d="M22 42Q26 20 20 5M23 33Q8 31 6 19M12 29V13M24 24Q37 23 37 7M32 22L43 17M23 38Q39 39 41 30" fill="none" stroke="#079389" stroke-width="6" stroke-linecap="round"/><path d="M7 43Q29 33 41 43Z" fill="#83ecb9"/>'
];
const joya=k=>'<svg viewBox="-5 -5 58 58" aria-hidden="true">'+dibujos[k]+'</svg>';
function secuencia(s,e){
  let semilla=(((s.mec.rito?.semilla??s.seed??0)>>>0)+s.round*29+e.i*113+e.tipo*727)>>>0;
  const azar=n=>Math.floor(((semilla=Math.imul(semilla,1664525)+1013904223>>>0)/4294967296)*n);
  const camino=[azar(4)];
  const largo=(s.rounds>=15||e.lazo)?5:4;
  while(camino.length<largo)camino.push((camino.at(-1)+1+azar(3))%4);
  if(new Set(camino).size<3)camino[2]=(camino[0]+(camino[1]===(camino[0]+1)%4?2:1))%4;
  return camino;
}
async function recordar(A,e){
  const s=A.S,i=e.i;
  if(!A.human(i))return true;
  s.who=i;
  const vista=G.FZ_MAREAS?.abrir(s,i,e);
  try{return await sendero(A,e,vista);}finally{vista?.cerrar();}
}
async function sendero(A,e,vista){
  const s=A.S,i=e.i,camino=secuencia(s,e);
  const inicio=vista?await G.FZ_MAREAS.inicio(A,vista,i,camino.length):await consulta(A,i,7,'Mira qué tesoros se iluminan y repite los '+camino.length+' en orden. Tu compañero puede ganar un lazo dorado.',['Ver el camino','Pasar'],0,{e});
  if(!vivo(s)||inicio!==0)return false;
  const imagen=vista?'':G.FZ_ESTAMPA_RELATO(7,s,{e});
  const botones=tesoros.map((v,k)=>'<button class="btn" type="button" data-t="'+k+'">'+joya(k)+'<span>'+v+'</span></button>').join('');
  const clase=vista?'fl-marco':'center fz-ask';
  const o=G.FZK.ovl('<div class="modal '+clase+' fl-rastro">'+imagen+'<section><h3>El sendero de la marea</h3><p aria-live="polite"></p><div class="fl-huellas">'+camino.map((_,k)=>'<i>'+(k+1)+'</i>').join('')+'</div><div class="fl-joyas">'+botones+'</div><div class="fl-pie"><button class="btn fl-otra">Ver otra vez</button><button class="btn fl-salir">Pasar</button></div></section></div>',vista?'fl-oceano fl-sendero':'fl-leyenda fl-prueba');
  const caja=o.querySelector('.fl-rastro'),frase=caja.querySelector('p'),huellas=[...caja.querySelectorAll('.fl-huellas i')],bs=[...caja.querySelectorAll('[data-t]')];
  const otra=caja.querySelector('.fl-otra'),salir=caja.querySelector('.fl-salir');
  let fase='mirar',paso=0,errores=0,repite=true,acabar;
  const fin=new Promise(r=>acabar=r);
  const cancelar=()=>{fase='fin';acabar(false);};
  vista?.cierre.then(cancelar);
  vista?.tocar(o,bs);
  const pausa=async ms=>{
    await A.sleep(ms);
    while(vivo(s)&&window.kPause?.paused&&fase!=='fin')await A.sleep(100);
    return vivo(s)&&fase!=='fin';
  };
  const listo=v=>{
    bs.forEach(b=>b.disabled=!v);
    otra.disabled=!v||!repite;
    otra.hidden=!repite;
  };
  const sonar=k=>G.FZK.tone?.([390,620,795,514][k],0,.15,'sine',.051);
  async function mirar(){
    fase='mirar';listo(false);paso=0;
    huellas.forEach((h,j)=>{h.className='';h.textContent=j+1;});
    frase.textContent='Mira el orden de los tesoros';
    if(!await pausa(480))return;
    for(const [j,k] of camino.entries()){
      const b=bs[k];b.classList.add('fl-luz');sonar(k);vista?.pulso(k,'mira');
      frase.textContent=(j+1)+' de '+camino.length+' · '+tesoros[k];
      huellas[j].className='fl-activa';
      if(!await pausa(730))return;
      b.classList.remove('fl-luz');huellas[j].className='';
      if(!await pausa(145))return;
    }
    fase='jugar';listo(true);
    frase.textContent=String(s.pl[i].name)+', repite el camino';
    huellas[0].className='fl-activa';
  }
  function lanzar(){mirar().catch(cancelar);}
  otra.onclick=()=>{if(fase==='jugar'&&repite){repite=false;lanzar();}};
  salir.onclick=cancelar;
  bs.forEach((b,k)=>b.onclick=async()=>{
    if(fase!=='jugar'||window.kPause?.paused)return;
    fase='respuesta';
    if(k!==camino[paso]){
      errores++;b.classList.add('fl-error');vista?.pulso(k,'error');
      frase.textContent=errores===1?'Una ola borró tu huella. ¡Prueba otra vez!':'Era '+tesoros[camino[paso]].toLowerCase()+'. ¡Ya casi!';
      if(!await pausa(700))return;
      b.classList.remove('fl-error');
      if(errores===2){cancelar();return;}
    }else{
      sonar(k);b.classList.add('fl-luz');
      const h=huellas[paso++];h.innerHTML=joya(k);h.className='fl-bien';
      vista?.pulso(k,paso===camino.length?'premio':'bien');
      if(paso===camino.length){
        frase.textContent='¡Camino completo!';A.sfx?.coin?.();
        if(await pausa(vista?1030:610)){fase='fin';acabar(true);}
        return;
      }
      huellas[paso].className='fl-activa';
      frase.textContent='¡Bien! ¿Cuál sigue?';
      if(!await pausa(vista?436:150))return;
      b.classList.remove('fl-luz');
    }
    fase='jugar';
  });
  const vigilar=()=>{if(!vivo(s)||!o.isConnected)cancelar();};
  s.st.upd.push(vigilar);
  const observar=new MutationObserver(vigilar);
  observar.observe(o.parentNode,{childList:true});
  try{lanzar();return await fin;}
  finally{
    observar.disconnect();
    const j=s.st.upd.indexOf(vigilar);if(j>=0)s.st.upd.splice(j,1);
    o.remove();
  }
}

async function reto(A,f,tipo,i){
  const s=A.S;
  f.tipo=tipo;
  if(tipo===4){
    const k=await consulta(A,i,tipo,'Los vecinos se han escondido. Elige un favor para todos durante esta ronda.',['Kasa · Primera roja gratis','Kitsune · Primera azul +1'],s.pl[i].f<4?0:1);
    if(!vivo(s))return;
    f.regla=k?'blue':'red';
    ambiente(s,tipo);
    await A.banner('<b>'+nombres[tipo]+'</b><small>'+(k?'Primera azul +1':'Primera roja sin pérdida')+' para todos</small>',1650,'gold nb');
  }else if(tipo===6){
    const lista=atajos(s),par=cerca(s,lista,i),otros=lista.filter(b=>b!==par);
    const otro=otros[Math.floor(otros.length/2)];
    const opciones=par?['Cerca de ti · Ahorras un paso']:['Vuela a la gruta'];
    if(otro)opciones.push('En la otra orilla · Ahorras un paso');
    const k=await consulta(A,i,tipo,'Pliega la hoja. El nuevo camino lleva a una gruta con un cristal para cada visitante.',opciones,0,{par,otro});
    if(!vivo(s))return;
    f.par=k&&otro?otro:par;
    if(f.par)ambiente(s,tipo,f.par);
    else {A.addF(i,1);await A.banner('<b>Gruta de papel</b><small>Un cristal · +1 ficha</small>',1350,'gold nb');}
  }else if(tipo===5){
    let aciertos=0;
    const senales=['Ola','Luna','Sol'];
    for(let j=0;j<s.pl.length;j++){
      const u=(i+j)%s.pl.length,v=(s.round+u*2+(s.mec.rito?.semilla||0))%3;
      const vuelo=A.human(u)?await G.FZ_MAREAS?.dragon(A,u,v,aciertos,Math.ceil(s.pl.length*.6),senales):null;
      const k=vuelo??await consulta(A,u,tipo,'Viaja sobre el dragón. Busca el símbolo que falta entre las dos nubes. '+aciertos+' de '+Math.ceil(s.pl.length*.6)+' para calmarlo.',senales,(s.round+u)%5?v:(v+1)%3,{v,j});
      if(!vivo(s))return;
      if(k===v){aciertos++;A.sfx?.coin?.();}
    }
    const exito=aciertos>=Math.ceil(s.pl.length*.6);
    if(exito)s.pl.forEach((_,j)=>A.addF(j,1));
    await A.banner('<b>'+(exito?'El cielo se despeja':'Escampa la tormenta')+'</b><small>'+aciertos+' aciertos'+(exito?' · +1 ficha para cada uno':'')+'</small>',1850,'gold nb');
  }else{
    for(const e of disponibles(s)){
      const premio=await recordar(A,e);
      if(!vivo(s))return;
      if(premio){
        e.lazo=true;
        const p=s.pl[e.i],q=K.state?.profiles?.[p.pid];
        if(q&&q.id===p.pid&&A.human(e.i)&&!s.mec.cuentos.remota&&!s.pl.some(q=>q.dev!=null)&&K.fichas&&K.save){
          const ficha=K.fichas(q);ficha.lazos=[...new Set([...(ficha.lazos||[]),e.tipo])];K.save(q.id);
        }
        G.FZ_CUENTOS.montar(s,e.i);
        if(A.human(e.i))await A.banner('<b>¡Lazo de la isla!</b><small>Tu compañero ya lo lleva puesto</small>',1460,'gold nb');
      }
      if(!vivo(s))return;
    }
  }
}
async function ronda(A,mid){
  const s=A.S;
  if(!s.mec||s.test||s.rounds<5||s.pl.length<2||localStorage.kFzLeyendas==='0')return;
  // Pedido de Mario (2026-12-30): nada de preguntas al azar a mitad de la
  // partida. Solo quedan las estaciones del jardín, que no preguntan.
  const id=eventos[G.FZ_BOARDS[s.bi]?.id];
  if(id!=='jardin')return;
  const f=s.mec.relatos ||= {dia:fecha(s,id==='isla')};
  if(f.r===s.round){
    if(!capas.has(s)&&(f.par||f.tipo===4||f.tipo!=null&&f.tipo<4))ambiente(s,f.tipo,f.par);
    return;
  }
  limpiar(s);
  Object.assign(f,{r:s.round,par:null,regla:null,cobros:[],tipo:null});
  if(mid)return;
  const i=s.pl.findIndex(q=>q.kind==='human'),guia=i<0?0:i;
  const {who,fastCpu}=s;
  try{
    s.fastCpu=false;
    if(id==='jardin')await jornada(A,estacion(s),f,guia);
    else if(s.round===f.dia)await reto(A,f,{yokai:4,dragon:5,papel:6,isla:7}[id],guia);
    if(vivo(s))A.hud();
  }finally{s.who=who;s.fastCpu=fastCpu;}
}
async function cruzar(A,i,desde,hasta){
  const s=A.S,f=s.mec?.relatos;
  if(f?.tipo!==6||f.r!==s.round||!f.par||f.cobros.includes(i))return;
  const [a,b]=f.par;
  if(!(a===desde&&b===hasta||a===hasta&&b===desde))return;
  f.cobros.push(i);A.addF(i,1);A.hud();
  await A.banner('<b>Gruta de papel</b><small>Encontraste un cristal · +1 ficha</small>',1220,'gold nb');
}
G.FZ_LEYENDAS={ronda,premio,cruzar,limpiar,atajos,estacion,fecha,enlazar,trayecto,secuencia};
})(K.games);
