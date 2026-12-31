// Minijuegos de la casa. Claves con categoría para que dos títulos con el
// mismo identificador no desbloqueen el uno al otro. No se guardan perfiles.
(function(G){
'use strict';
const clave='kFjDescubiertos1', preferencia='kFjMezclarArcade';
const L=(es,en)=>window.KFJ?.en?en:es;
const leer=k=>{try{return localStorage.getItem(k);}catch(_){return null;}};
const lista=k=>{try{const x=JSON.parse(leer(k));return Array.isArray(x)?x:[];}catch(_){return [];}};
function guardar(k,v){try{localStorage.setItem(k,v);}catch(_){/* La colección sigue disponible en memoria. */}}
function habilitado(){return !!G.FZ_ESTAMPAS?.sellos().has('shibuya');}
const valida=id=>typeof id==='string'&&/^[gedsa]:[\w-]+$/.test(id);
let familia;
function abiertos(){
  if(!familia){
    familia=new Set(lista(clave).filter(valida));
  }
  return familia;
}
function recordar(ids){
  const todo=abiertos(),antes=todo.size;
  for(const id of ids)if(valida(id))todo.add(id);
  if(antes!==todo.size)guardar(clave,JSON.stringify([...todo]));
}
function barajar(v,azar){
  for(let i=v.length-1;i>0;i--){
    const j=Math.floor(azar()*(i+1)),a=v[i];v[i]=v[j];v[j]=a;
  }
  return v;
}
// Separar la composición del sorteo. Las tarjetas misteriosas tienen
// exactamente el mismo peso que las visibles. Solo la elegida se abre.
function preparar(opciones,anterior,azar=Math.random){
  const unicos=new Map();
  for(const f of opciones)unicos.set(f.id,f);
  if(unicos.size>=5)unicos.delete(anterior);
  if(!unicos.size)return null;
  const nuevas=[],conocidas=[],todo=abiertos();
  for(const f of unicos.values())(todo.has(f.id)?conocidas:nuevas).push(f);
  const cuantos=Math.min(5,unicos.size);
  const cupo=Math.max(cuantos-conocidas.length,Math.min(nuevas.length,1+(azar()<.5?1:0)));
  const cartas=barajar(nuevas,azar).slice(0,cupo).concat(barajar(conocidas,azar).slice(0,cuantos-cupo));
  // Si se mezclan formatos, reservar un hueco arcade cuando sea compatible
  // con el cupo. No cambia el azar del ganador ni se añaden duplicados.
  const arcade=f=>f.t==='a';
  if(!cartas.some(arcade)){
    for(const lote of [nuevas,conocidas]){
      const extra=lote.find(arcade),j=cartas.findIndex(f=>lote.includes(f));
      if(extra&&j>=0){cartas[j]=extra;break;}
    }
  }
  barajar(cartas,azar);
  const sale=cartas[Math.floor(azar()*cartas.length)];
  return {cartas,sale,nuevo:!todo.has(sale.id)};
}
const fichas=(t,registro,ids)=>ids.map(k=>({id:t+':'+k,t,k,M:registro[k]}));
function arcade(s,modo,n){
  if(!s.mezclaTV||s.test||!G.FZ_ARCADE?.jugar||s.pl.some(p=>p.dev&&typeof p.dev!=='string'))return [];
  return G.FZ_ARCADE.lista.filter(m=>m.modo===modo&&n>=m.min&&n<=m.max)
    .map(M=>({id:'a:'+M.id,t:'a',k:M.id,M}));
}
function opcion(){
  return habilitado()&&leer(preferencia)==='1';
}
function ajuste(){
  const si=habilitado();
  const texto=si?L('Incluir juegos de Arcade','Include arcade games'):L('Completa Shibuya para mezclar Arcade','Finish Shibuya to mix in Arcade');
  return '<button id="fz-mezcla"'+(si?'':' disabled')+' aria-pressed="'+opcion()+'"><b>'+texto+'</b><span></span></button>';
}
function conectar(b,sonar){
  const pinta=()=>{
    const si=b.getAttribute('aria-pressed')==='true';
    b.classList.toggle('activo',si);
    b.querySelector('span').textContent=b.disabled?'?':si?L('Sí','On'):L('No','Off');
  };
  pinta();
  if(!b.disabled)b.onclick=()=>{
    const si=b.getAttribute('aria-pressed')!=='true';
    guardar(preferencia,si?'1':'0');b.setAttribute('aria-pressed',String(si));pinta();sonar();
  };
}
G.FZ_SORTEO={preparar,fichas,arcade,abiertos,recordar,opcion,ajuste,conectar,habilitado,L};
})(K.games=K.games||{});
