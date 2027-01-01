// Perfiles y marcas del salón. El nombre se resuelve al leer la marca, no se guarda duplicado.
(function(G){
'use strict';
const L=(es,en)=>window.KFJ?.en?en:es;
const ids=['j1','j2','j3','j4'];
const nombre=id=>K.state.profiles[id].aliasTV||L('Jugador ','Player ')+(ids.indexOf(id)+1);
const orden=()=>[K.state.current,...ids.filter(id=>id!==K.state.current)];
function activar(id){
  if(!ids.includes(id))return false;
  const previo=K.state.current;
  K.state.current=id;
  if(!K.save(id)){K.state.current=previo;return false}
  return true;
}
function nombrar(id,texto){
  const p=K.state.profiles[id];
  const s=texto.trim().toUpperCase();
  if(!p||!/^[A-ZÑÁÉÍÓÚÜ0-9 ]{1,10}$/.test(s)||ids.some(k=>k!==id&&nombre(k).toUpperCase()===s))return false;
  const viejo=p.aliasTV;
  p.aliasTV=s;p.name=s;
  if(K.save(id))return true;
  p.aliasTV=viejo;p.name=nombre(id);return false;
}
const catalogo=t=>({s:G.FZ_SOLO,d:G.FZ_DUEL,e:G.FZ_TEAM,g:G.FZ_MINI})[t];
const titulo=(t,k)=>t==='a'?G.FZ_ARCADE?.lista.find(m=>m.id===k)?.n:catalogo(t)?.[k]?.n;
const lista=id=>K.state.profiles[id].fiesta?.marcasTV||{};
const formato=m=>m.unidad==='s'?m.v.toFixed(3)+' s':
  m.v+' '+({p:'pts',f:L('abanicos','fans'),c:L('cartas','cards'),por:'%',m:L('fallos','errors')}[m.unidad]||'');
function mejor(clave){
  let v=null,quienes=[];
  for(const id of ids){
    const o=lista(id)[clave];if(!Number.isFinite(o?.v))continue;
    if(!v||(o.menor?o.v<v.v:o.v>v.v)){v=o;quienes=[id]}
    else if(o.v===v.v)quienes.push(id);
  }
  return v&&{...v,quienes};
}
// Separar las marcas de juego de los enteros que solo ordenan empates.
function medir(t,k,x){
  if(!Number.isFinite(x))return null;
  let unidad='p',menor=false;
  if(t==='s'){x=Math.round(x*100);unidad='por'}
  if(t==='d'&&k==='karuta')unidad='c';
  if(t==='g'){
    if(k==='carritos'||k==='caballitos'||k==='buda'){
      x=k==='carritos'?(100000-x)/1000:k==='caballitos'?-x/1000:-x;
      if(x<=0||x>(k==='buda'?50:45))return null;
      unidad='s';menor=true;
    }
    if(k==='abanicosTV')unidad='s';
    if(k==='sensu'){unidad='f';x=Math.floor(x/10)}
    if(k==='hanabi'){x=Math.floor(-x);menor=true;unidad='m'}
    if(k==='memoria')x=Math.floor(x%100);
    if(['temizu','cucharon'].includes(k))x=Math.floor(x/10);
    if(k==='pesca')x=Math.ceil(x/10);
    if(k==='sumo')x=Math.floor(x/100);
    if(k==='arbol')x=Math.ceil(x/10000);
  }
  if(x<0||(!menor&&x===0))return null;
  return {v:Math.round(1000*x)/1000,unidad,menor};
}
function guardar(t,m,pl,r,equipos){
  if(r==null||r.cancelado||!pl?.length||window.CARGANDO||G._fzShot)return null;
  const k=typeof m==='string'?m:Object.keys(catalogo(t)||{}).find(k=>catalogo(t)[k]===m);
  if(!k)return null;
  const datos=new Map(),cambios=[];
  const agregar=(i,x,extra='')=>{
    const p=pl[i];if(p?.kind!=='human'||!ids.includes(p.pid))return;
    const marca=medir(t,k,x);if(!marca)return;
    const clave=t+':'+k+extra;
    if(!datos.has(clave))datos.set(clave,{antes:mejor(clave)});
    const f=K.state.profiles[p.pid].fiesta,tabla=f.marcasTV||(f.marcasTV={}),prev=tabla[clave];
    if(prev&&(marca.menor?marca.v>=prev.v:marca.v<=prev.v))return;
    cambios.push({tabla,clave,prev});tabla[clave]=marca;
  };
  if(t==='s')agregar(0,r);
  else if(t==='a')r.puntos?.forEach((v,i)=>agregar(i,v));
  else if(t==='e'){
    const puntos=r.marcaTV||r.sc||r.puntos;
    if(equipos?.length===2&&puntos?.length===2)for(let j=0;j<2;j++){
      const grupo=equipos[j];
      for(const i of grupo)agregar(i,puntos[j],':'+grupo.length+'v'+equipos[1-j].length);
    }
  }else if(Array.isArray(r)&&r.length===pl.length&&new Set(r).size===pl.length){
    r.forEach((i,pos)=>agregar(i,r.marcaTV?.[i]??r.sc?.[pos]));
  }
  if(!datos.size)return null;
  if(cambios.length&&!K.save(K.state.current)){
    for(const {tabla,clave,prev} of cambios)if(prev)tabla[clave]=prev;else delete tabla[clave];
    return null;
  }
  let aviso;
  for(const [clave,{antes}] of datos){
    const top=mejor(clave);if(!top)continue;
    const nuevo=!antes||antes.v!==top.v;
    if(!aviso||nuevo)aviso={nuevo,titulo:nuevo?L('¡Nuevo récord!','New record!'):L('Récord','Record'),
      detalle:top.quienes.map(nombre).join(' + ')+' · '+formato(top)};
  }
  return aviso;
}
async function mostrar(...args){
  G.FZ_CRONICA_TV?.marca(...args);
  const a=guardar(...args);
  if(!a?.nuevo||!G.FZK?.banner)return;
  G.FZK.sfx.fan();
  await G.FZK.banner('<b>'+a.titulo+'</b><small>'+G.FZK.esc(a.detalle)+'</small>',1750,'cd');
}
function sala(){
  const panel=document.createElement('div');panel.className='kt-familia ar-ov';panel.setAttribute('role','dialog');
  document.body.appendChild(panel);
  const foco=b=>G.GP?.setFocus(b);
  let elegido=K.state.current;
  const salir=()=>{panel.remove();foco(document.getElementById('fjU'))};
  function boton(g,txt,fn){
    const b=document.createElement('button');b.textContent=txt;b.onclick=fn;g.appendChild(b);return b;
  }
  function base(t,volver){
    panel.innerHTML='<h1></h1><div class="kf-cuerpo"></div>';
    panel.firstElementChild.textContent=t;
    boton(panel,L('Volver','Back'),volver).id='bk';return panel.querySelector('.kf-cuerpo');
  }
  function teclado(){
    const g=base(L('Tu nombre','Your name'),()=>principal());
    const visor=document.createElement('strong');g.appendChild(visor);
    let s=K.state.profiles[elegido].aliasTV||'';
    const ver=()=>visor.textContent=s+'＿';ver();
    const teclas=document.createElement('div');teclas.className='kf-teclas';g.appendChild(teclas);
    for(const c of 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZÁÉÍÓÚÜ0123456789 '){
      boton(teclas,c===' '?'␣':c,()=>{if(s.length<10)s+=c;ver()});
    }
    const acciones=document.createElement('div');g.appendChild(acciones);
    boton(acciones,L('Borrar','Delete'),()=>{s=s.slice(0,-1);ver()});
    boton(acciones,L('Guardar','Save'),()=>{
      if(nombrar(elegido,s))principal();
      else visor.textContent=L('Usa otro nombre','Pick a different name');
    });
    foco(teclas.firstElementChild);
  }
  function registros(pag=0){
    const g=base(nombre(elegido)+'  ·  '+L('Mis récords','My records'),()=>principal());
    const keys=Object.keys(lista(elegido)).sort();
    if(!keys.length)g.textContent=L('Termina un minijuego para registrar tu primera marca.','Finish a minigame to set your first score.');
    for(const clave of keys.slice(pag*6,pag*6+6)){
      const [t,k,modo]=clave.split(':'),r=mejor(clave),fila=document.createElement('div');
      fila.className='kf-reg';
      for(const x of [(titulo(t,k)||k)+(modo?' '+modo:''),formato(lista(elegido)[clave]),r.quienes.map(nombre).join(' + ')+' · '+formato(r)]){
        const b=document.createElement('span');b.textContent=window.KFJ?.tr?.(x)||x;fila.appendChild(b);
      }
      g.appendChild(fila);
    }
    let btn;
    if(pag)btn=boton(g,L('Anterior','Previous'),()=>registros(pag-1));
    if((pag+1)*6<keys.length)btn=boton(g,L('Siguiente','Next'),()=>registros(pag+1));
    foco(btn||panel.querySelector('#bk'));
  }
  function principal(){
    const g=base(L('¿Quién juega?','Who’s playing?'),salir);
    const fila=document.createElement('div');g.appendChild(fila);
    for(const id of ids){
      const btn=boton(fila,nombre(id),()=>{elegido=id;principal()});
      if(elegido===id)btn.className='elegido';
    }
    const p=K.state.profiles[elegido],f=p.fiesta||{};
    const ficha=document.createElement('p');g.appendChild(ficha);
    const logros=[...new Set([...(f.personajesTV||[]),...(f.retosTV||[]),...(f.hakuryu?['hakuryu']:[])])];
    ficha.textContent=L('Desbloqueados por ti','Your unlocks')+' · '+(logros.map(k=>G.FZ_PJINFO?.().PJ[k]||k).join(' · ')||'—');
    const nota=document.createElement('p');g.appendChild(nota);
    nota.textContent=(G.FZ_HOJU?L('Esferas','Orbs')+' '+G.FZ_HOJU.owned(p).length+'/'+G.FZ_HOJU.list.length+' · ':'')+L('La familia comparte los mapas y personajes.','Boards and characters are shared by the family.');
    boton(g,L('Nombre','Name'),teclado);
    boton(g,L('Récords','Records'),()=>registros());
    boton(g,L('Usar como 1P','Use as 1P'),()=>{if(activar(elegido)){document.getElementById('fjU').querySelector('b').textContent=L('Jugadores','Players')+' · '+nombre(elegido);salir()}});
    foco(fila.querySelector('.elegido'));
  }
  principal();
}
G.FZ_FAMILIA={sala,activar,nombrar,orden,nombre,guardar,mejor,medir,mostrar};
})(K.games);
