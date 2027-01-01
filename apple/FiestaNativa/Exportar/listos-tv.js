// Los índices pertenecen al grupo efectivo (también en duelo y con equipos reordenados).
const listosTV=new Set();
function mandosTV(){
  const mandos=new Map();
  Array.from(navigator.getGamepads?.()||[]).filter(Boolean).forEach((gp,k)=>{
    const i=piloto(gp,k);
    if(plazas.includes(i))mandos.set(i,gp);
  });
  return mandos;
}
function pintarListosTV(){
  if(modo!=='guia'||!cuantos||opciones.demo)return;
  const mandos=mandosTV();
  for(const [i,tarjeta] of tarjetas.entries()){
    const auto=!plazas.includes(i),hecho=listosTV.has(i);
    let b=tarjeta.preparado;
    if(!b){
      b=tarjeta.preparado=document.createElement('button');
      b.type='button';b.className='kt-listo';
      b.onclick=()=>confirmarTV(i);
      tarjeta.el.appendChild(b);
    }
    const gp=mandos.get(i);
    const tecla=gp&&G.FZ_GPSVG?.principal?.(gp)||'A';
    b.disabled=auto||hecho;
    b.dataset.listo=auto?'cpu':hecho?'si':'no';
    b.textContent=auto?'CPU':(hecho?'✓ ':tecla+' · ')+(en()?'Ready':'Listo');
    b.setAttribute('aria-label',grupo[i].name+' · '+b.textContent);
  }
  continuar.textContent=(en()?'Ready ':'Listos ')+listosTV.size+'/'+cuantos;
}
function confirmarTV(i){
  if(fin||modo!=='guia'||document.hidden||window.kPause?.paused)return;
  if(!cuantos||opciones.demo){cambiar('cuenta');return;}
  if(!plazas.includes(i)||listosTV.has(i))return;
  listosTV.add(i);
  if(listosTV.size===cuantos)cambiar('cuenta');
  else {pintarListosTV();suena('cuenta',.6,1+listosTV.size*.08);}
}
function actualizarMandosTV(){
  instruccion();
  pintarListosTV();
}
