'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
global.window=global;
global.K={games:{FZ_TEAM:{}}};
require(path.resolve(process.argv[2]||'apple/FiestaNativa/App/motor','cometa.js'));
const {iniciar}=K.games.FZ_COMETA;
let semilla=31;
const rng=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/2**32);
for(let i=0;i<4;i++){
  const t=[[0,1,2,3].filter(x=>x!==i),[i]];
  for(const mural of [false,true]){
    const k=iniciar(t,()=>false,rng,mural);
    for(let n=0;n<5800;n++)if(k.tick(1/60))break;
    assert.notEqual(k.win,null);
    if(mural){
      const j=iniciar(t,()=>false,rng,mural);
      for(const m of j.orden){assert(j.elegir(m,1));assert(!j.elegir(m,0))}
      for(let n=0;n<360;n++)j.tick(1/60);
      assert.equal(j.win,1);assert.equal(j.tiro,1);
    }
  }
  for(const zona of [0,1,2,3])for(const gana of [true,false]){
    const j=iniciar(t,()=>false,rng);
    assert.equal(j.zonas,4);
    while(j.win===null){
      assert(j.tiro<=6);
      if(j.fase==='elegir'){
        assert(!j.elegir(i,4));assert(j.elegir(i,zona));assert(!j.elegir(i,0));
        for(const m of j.tres)assert(j.elegir(m,gana?(zona+1)%4:zona));
      }
      j.tick(1.3);
    }
    assert.equal(j.tiro,gana?3:4);assert.equal(j.fuera.size,0);
    assert.equal(j.win,Number(gana));assert.equal(j.goles,gana?3:0);
    assert.equal(j.paradas,gana?0:4);assert.equal(j.tocados.length,gana?0:3);
  }
}
for(const modo of ['penales','independientes','separados','juntos']){
  let victorias=0;
  for(let n=0;n<100000;n++){
    const j=iniciar([[0,2,3],[1]],i=>i===1||modo==='independientes'||modo==='penales',rng,modo!=='penales');
    let vueltas=0;
    while(j.win===null){
      assert(++vueltas<=31);
      if(j.fase==='elegir'&&modo!=='independientes'&&modo!=='penales'){
        const k=Math.floor(rng()*3);let p=0;
        for(const i of j.tres)if(!j.fuera.has(i))j.elegir(i,(k+(modo==='juntos'?0:p++))%3);
      }
      j.tick(1.3);
    }
    victorias+=j.win;
  }
  console.log(modo,victorias+'/100000 para el delantero');
  if(modo==='penales')assert(Math.abs(victorias/1e5-.5009653797314968)<.006);
  if(modo==='independientes')assert(Math.abs(victorias/1e5-(1-(2/3)**4)**3)<.006);
}
// La CPU decide al abrir, no ve la elección humana. Si alguien no responde,
// a los cinco segundos se sortea exclusivamente su zona.
for(const mural of [true,false]){
  const turnos=[.01,.52,.99];
  const k=iniciar([[1,2,3],[0]],i=>i===1||i===3,()=>turnos.shift(),mural);
  const centra=mural?1:2;
  assert.equal(k.eleccion[1],0);assert.equal(k.eleccion[3],centra);
  assert(k.elegir(0,centra));
  k.tick(4.9);assert.equal(k.eleccion[2],undefined);
  k.tick(.1);assert.deepEqual(k.eleccion,[centra,0,k.zonas-1,centra]);
  assert(!k.elegir(2,0));assert.equal(turnos.length,0);
}
// Los nudos exteriores siguen sujetos al marco. No hay actualizaciones de
// posición o color mientras se esperan los remates o se ataja la pelota.
require('../vendor/three.js');
const escena=new THREE.Scene();
const mover=K.games.FZ_COMETA.porteria(escena,THREE);
const pos=escena.children[0].geometry.attributes.position,base=pos.array.slice();
for(const x of [-3.9375,-1.3125,1.3125,3.9375]){
  const version=pos.version;
  for(let i=0;i<300;i++)mover(x,0);
  assert.equal(pos.version,version);
  assert(mover(x,.144)>.7);
  let pico=0,distancia=0;
  for(let k=0;k<pos.count;k++){
    const d=base[3*k+2]-pos.getZ(k);
    assert(Number.isFinite(d));
    if(Math.abs(pos.getX(k))>=5.69||pos.getY(k)<.02||pos.getY(k)>3.34)assert.equal(d,0);
    if(d>pico){pico=d;distancia=Math.abs(pos.getX(k)-x)}
  }
  assert(pico>.74&&distancia<.26);
  mover(x,1);assert.deepEqual(pos.array,base);
}
console.log('Cuatro zonas con red elástica. Marco fijo y reposo sin actualizar la malla.');
