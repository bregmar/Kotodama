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
// Las rachas se guardan por formato y se actualizan solo al revelar la
// tarjeta. Una práctica, una precarga o salir durante el giro no cuentan.
const rachas=Object.create(null),llave=modo=>'kFjRacha1_'+modo;
function sequia(modo){
  if(rachas[modo]===undefined){
    const v=Number(leer(llave(modo)));
    rachas[modo]=Number.isInteger(v)&&v>=0&&v<=4?v:0;
  }
  return rachas[modo];
}
function confirmar({sale,modo,pendientes}){
  const nuevo=!abiertos().has(sale.id);
  recordar([sale.id]);
  if(!modo||!pendientes)return;
  const n=nuevo?0:Math.min(4,sequia(modo)+1);
  rachas[modo]=n;
  guardar(llave(modo),String(n));
}
function preparar(opciones,anterior,azar=Math.random,modo=opciones[0]?.t){
  const unicos=new Map();
  for(const f of opciones)unicos.set(f.id,f);

  if(!unicos.size)return null;
  const nuevas=[],conocidas=[],todo=abiertos();
  for(const f of unicos.values())(todo.has(f.id)?conocidas:nuevas).push(f);
  const cuantos=Math.min(5,unicos.size);
  // La cuota se acerca todo lo posible a la proporción del catálogo.
  // Con poco historial se llena la fila igualmente. Sin exclusiones por
  // formato, tarjeta anterior ni posición. El ganador se sortea al final.
  const minimo=Math.max(cuantos-conocidas.length,nuevas.length?1:0);
  const objetivo=Math.min(2,cuantos*nuevas.length/unicos.size);
  const cupo=Math.max(minimo,Math.floor(objetivo+azar()));
  const cartas=barajar(nuevas,azar).slice(0,cupo).concat(barajar(conocidas,azar).slice(0,cuantos-cupo));
  barajar(cartas,azar);
  // Un estreno pesa cinco y un juego conocido cuatro. El quinto intento
  // tras cuatro repeticiones se limita a las incógnitas de este formato.
  const pendientes=cupo>0,estreno=pendientes&&sequia(modo)>=4;
  const peso=f=>todo.has(f.id)?(estreno?0:4):5;
  let boleto=Math.floor(azar()*(cupo*5+(cuantos-cupo)*(estreno?0:4)));
  const sale=cartas.find(f=>(boleto-=peso(f))<0);
  return {cartas,sale,nuevo:!todo.has(sale.id),pendientes,modo,estreno};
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
  const texto=si?L('Incluir Arcade','Include Arcade'):L('Arcade al terminar Shibuya','Arcade after Shibuya');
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
G.FZ_SORTEO={preparar,confirmar,fichas,arcade,abiertos,recordar,opcion,ajuste,conectar,habilitado,L};
})(K.games=K.games||{});
