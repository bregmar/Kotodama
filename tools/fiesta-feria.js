// Desde la raíz, node tools/fiesta-feria.js. Usa las funciones reales de Fiesta.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
function cargar(nombre, inicio, fin, funciones, deps={}) {
  const js = fs.readFileSync('fiesta-minis'+nombre+'.js','utf8');
  const i=js.indexOf(inicio), j=js.indexOf(fin,i);
  assert.ok(i>=0 && j>i, inicio);
  return vm.runInNewContext(js.slice(i,j)+'\n;({'+funciones+'})',deps);
}

// Cojín. Cambiar la pista si llega otro antes, sin arrastrar a quien suelta la palanca.
const {asientoLibre,orientarCojin,esperaAsiento}=cargar('-grupo2','const asientoLibre =','MINI.zabuton =','asientoLibre,orientarCojin,esperaAsiento');
const p={x:0,z:0,ix:1,iz:0}, a={x:.6,z:.15,by:-1}, b={x:0,z:-2,by:-1};
const meta=asientoLibre(p,[a,b]);
assert.equal(meta.c,a);
assert.ok(orientarCojin(p,meta).z>0);
assert.equal(orientarCojin({...p,ix:0},meta).x,0);
assert.equal(orientarCojin({...p,ix:-1},meta).x,-1);
a.by=1;
assert.equal(asientoLibre(p,[a,b]).c,b);
b.by=0;
assert.equal(asientoLibre(p,[a,b]),null);

// Nube. No zigzaguear hacia rayos que están detrás de una tormenta.
const {carrilSeguro,reaccionNube}=cargar('-nubes','const carrilSeguro =','MINI.nubes =','carrilSeguro,reaccionNube');
const obj=(lane,z,bad,i=0)=>({lane,bad,i,on:true,o:{position:{z}}});
const nubes=[obj(2,-4,false),obj(1,0,true),obj(0,.2,true,1)];
assert.equal(carrilSeguro(nubes,0,0,8),0);
assert.equal(carrilSeguro(nubes,0,1,8),1);
assert.equal(carrilSeguro(nubes,0,2,8),0);
nubes[1].on=false;
assert.equal(carrilSeguro(nubes,0,0,8),1);
assert.equal(carrilSeguro(nubes,0,0,5),0);
for(const fn of [reaccionNube,esperaAsiento]) for(const k of [0,.5,1]) {
  assert.ok(fn(1,k)>fn(2,k) && fn(2,k)>fn(3,k) && fn(3,k)>.1);
}

// La secuencia es común. El reciclaje nunca presta la misma pieza a dos pilotos.
const recursos={creados:0}, P=Array.from({length:4},(_,i)=>({cx:i*3.4}));
const fabricar=()=>{
  recursos.creados++;
  return {
    position:{set(x,y,z){this.x=x;this.y=y;this.z=z;}},
    userData:{z:{},fl:{material:{}},c:{material:{color:{setScalar(){}}}}}
  };
};
let fuente=107;
const dado=()=>((fuente=Math.imul(1664525,fuente)+1013904223>>>0)/4294967296);
const {spawn,objs,drop}=cargar('-nubes','const objs = [],reserva=','for (let z = -6','spawn,objs,drop',{
  P,Math:{random:dado,abs:Math.abs},rnd:(a,b)=>a+(b-a)*dado(),ri:n=>Math.floor(dado()*n),
  sc:{add(){}},mkStorm:fabricar,mkBolt:fabricar
});
let prev=null,serie=0;
for(let i=0;i<600;i++){
  spawn(-6);
  const muestra=objs[0];
  assert.equal(objs.length,P.length);
  assert.equal(new Set(objs.map(s=>s.o)).size,P.length);
  assert.ok(objs.every(s=>s.o.visible && s.on && s.bad===muestra.bad && s.lane===muestra.lane));
  assert.ok(!prev?.bad || !muestra.bad);
  serie=muestra.lane===prev?.lane?serie+1:1;
  assert.ok(serie<=2);
  prev=muestra;
  for(const x of objs){
    drop(x);drop(x);
    assert.ok(!x.on && !x.o.visible);
  }
  objs.length=0;
}
assert.equal(recursos.creados,P.length*2);

// Muñeco. Sólo hay premio por el tamaño que se ve, sin decimales ocultos.
const {rumboNieve,tamanoNieve}=cargar('6','const rumboNieve =','MINI.yukidaruma =','rumboNieve,tamanoNieve');
const monton=(x,hielo)=>({visible:true,userData:{hielo},position:{x,z:0}});
const nieve=[monton(1,false),monton(-1.25,true)];
const jugar=(cpu,fuentes=nieve,fuego=[])=>{
  const jugador={cpu,r:.7,g:{position:{x:0,z:0}}};
  rumboNieve(jugador,fuentes,fuego,0);return jugador;
};
assert.ok(jugar(1).ix>0 && jugar(3).ix<0);
assert.ok(jugar(3,[nieve[0]],[monton(.5)]).ix<0);
nieve[1].userData.go=true;
assert.ok(jugar(3).ix>0);
assert.equal(tamanoNieve(.754),tamanoNieve(.75));
assert.equal(tamanoNieve(.89)-tamanoNieve(.75),14);

// Campana. Aciertos perfectos sin que hasta el nivel fácil consiga rachas perfectas.
let semilla=209;
const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296);
const gauss=cargar('4','const gauss =','\n','gauss',{Math:{random:azar}}).gauss;
const {KJ}=cargar('4','const KJ =','\n','KJ');
const {reaccionGong,judge}=cargar('4','const reaccionGong =','// resolver el golpe','reaccionGong,judge',{gauss,KJ,rnd:(a,b)=>a+(b-a)*azar()});
const aciertos=[1,2,3].map(n=>{
  let count=0;
  for(let j=0;j<20000;j++) if(judge(reaccionGong(n))===0) count++;
  return count/20000;
});
assert.ok(aciertos[0]>.20 && aciertos[0]+.07<aciertos[1] && aciertos[1]+.07<aciertos[2] && aciertos[2]<.75);

// Sushi. Reciclar plato, restablecer la pieza y evitar dobles devoluciones.
let creados=0;
const {servir,recoger}=cargar('-vs','const vajilla =','const ords =','servir,recoger',{
  NETA:Array.from({length:6}),sc:{remove(){}},
  mkPlate(v){creados++;return {userData:{v},rotation:{},scale:{setScalar(){}},children:[{},{},{}]};}
});
const chef={plates:[]};
for(let k=0;k<120;k++){
  const plato=servir(k%6);
  assert.ok(!plato.userData.taken && plato.children[2].visible);
  assert.equal(plato.rotation.z,0);
  chef.plates.push(plato);chef.seen=plato;
  plato.userData.taken=true;plato.children[2].visible=false;plato.rotation.z=6;
  recoger(chef,plato);recoger(chef,plato);
  assert.equal(chef.seen,null);
  assert.equal(chef.plates.length,0);
}
assert.equal(creados,6);
assert.notEqual(servir(0),servir(0));
console.log('Cinco minijuegos correctos. Perfectos de campana por nivel',aciertos);
