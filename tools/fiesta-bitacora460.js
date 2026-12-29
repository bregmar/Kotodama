// node tools/fiesta-bitacora460.js
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const texto=fs.readFileSync(require.resolve('../fiesta-mando.js'),'utf8');
const disco=new Map();
let bloqueado=false;
const localStorage={
  getItem(k){if(bloqueado)throw Error('acceso');return disco.get(k);},
  setItem(k,v){if(bloqueado)throw Error('lleno');disco.set(k,v);},
  removeItem(k){disco.delete(k);}
};
const G={FZ_BOARDS:[{n:'Tablero'}]},K={VER:457};
const src=texto.slice(texto.indexOf('  const clavePrueba='),texto.indexOf('  let informe=false'));
const abrir=()=>vm.runInNewContext(src+';({leerPrueba,comenzar,anotar,cambiarPrueba,resumenPrueba,informePrueba})',
 {K,G,crypto:require('node:crypto').webcrypto,localStorage,esc:String});
const nueva=()=>({st:{},bi:0,round:1,rounds:25,pl:[{name:'Privado',pid:42}]});
let c=abrir(),s=nueva();
c.comenzar(s);c.anotar(s,1);
assert.equal(disco.size,0);
c.cambiarPrueba();c.comenzar({...s,test:'práctica'});assert.equal(c.leerPrueba().length,0);
for(let i=0;i<10;i++){
 s=nueva();c.comenzar(s);
 const n=i===4?13:25;
 for(let r=1;r<=n;r++){
  s.round=r;
  for(const f of [1,2,3,4,5])c.anotar(s,f);
 }
 if(i===4){
  s.st.ahorro=true;c.anotar(s,null,0,true);
  assert.equal(c.resumenPrueba(c.leerPrueba(),457,25).n,4);
  c=abrir(); // cierre sin despedida, registro incompleto
  assert.match(c.informePrueba(s),/13\/25/);
  assert.match(c.informePrueba(s),/Pérdidas de imagen 1/);
  continue;
 }
 c.anotar(s,6,1);c.anotar(s,null,2);
}
const vieja=s;
s=nueva();c.comenzar(s);c.anotar(vieja,null,2);
assert.equal(c.leerPrueba().at(-1)[4],0);
c.anotar(s,null,2);
c.comenzar(s,true);c.anotar(s,6,1);
c.comenzar({...s,rounds:10});c.anotar(s,6,1);
assert.deepEqual({...c.resumenPrueba(c.leerPrueba(),457,25)},{acabadas:9,incompletas:1,salidas:1,n:10,porcentaje:90});
assert.equal(c.resumenPrueba(c.leerPrueba(),458,25).porcentaje,null);
assert(!JSON.stringify(c.leerPrueba()).includes('Privado'));
for(let i=0;i<45;i++)c.comenzar(nueva());
assert.equal(c.leerPrueba().length,32);
c.cambiarPrueba();assert.equal(disco.size,0);
bloqueado=true;c.comenzar(s);c.anotar(s,3);assert.match(c.informePrueba(s),/No se pudo/);
console.log('Pausa · Activación, versiones, rondas, interrupciones, salidas, contexto, límites y borrado verificados.');
