// Se ejecuta con node tools/fiesta-estampas-tv.js, sin aparato ni compras.
const assert=require('node:assert/strict');
global.K={state:{profiles:{j1:{fiesta:{}},j2:{},j3:{},j4:{}}},games:{}};
global.localStorage=new Map();
localStorage.setItem=localStorage.set;
localStorage.getItem=localStorage.get;
const G=K.games;
G.FZ_BOARDS='sensoji chureito katsuoji kinkakuji ginkakuji yasaka nara shibuya kasuga zojoji'.split(' ').map(id=>({id}));
const path=require.resolve('../apple/FiestaNativa/App/motor/coleccion.js');
const iniciar=()=>{delete require.cache[path];require(path);return G.FZ_ESTAMPAS;};
let c=iniciar();
const fin=bi=>({bi,pl:[{kind:'cpu'},{kind:'human',pid:'j3'}]});
assert.equal(c.lista().length,7);
assert.equal(c.terminar({...fin(3),test:{t:'fin'}}),null);
assert.equal(c.terminar({...fin(3),pl:[{kind:'cpu'}]}),null);
assert.equal(c.terminar(fin(71)),null);
assert.equal(c.sellos().size,0);
for(let i=0;i<10;i++){
  assert.equal(c.terminar(fin(i)),G.FZ_BOARDS[i].id);
  c=iniciar();
  assert.equal(c.terminar(fin(i)),null);
  assert.equal(c.lista().length,8+i);
  if(i===3)assert(c.lista().includes('fenix'));
}
K.state.profiles.j1.fiesta.hakuryu=1;
assert.equal(c.lista().length,18);
localStorage.clear();
K.state.profiles.j4.stamps=[{kind:'fiesta',temple:'nara'}];
K.state.profiles.j2.fiesta={top2:[3],r15:1};
assert(c.lista().includes('fenix')&&c.lista().includes('grulla')&&c.lista().includes('buda'));
assert.equal(c.terminar(fin(6)),null);
console.log('Diez tableros, persistencia, cuatro plazas, partidas de prueba y progreso anterior comprobados.');
