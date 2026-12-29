// node tools/fiesta-duelos467.js
// La física y los resultados completos se prueban con fiesta-juegos-cpu.py.
// Aquí se comprueba el presupuesto real de malla y la retirada del efecto.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const leer = nombre => fs.readFileSync(require.resolve('../fiesta-'+nombre+'.js'),'utf8');
global.window = global;
global.K = {games:{}};
require('../vendor/three.js');
let reducido = false;
global.matchMedia = () => ({matches:reducido});
const fuente = leer('minis3');
const inicio = fuente.indexOf('const trazos =');
const fin = fuente.indexOf('// En duelos de reacción',inicio);
assert(inicio>0 && fin>inicio);
new Function('G','T',fuente.slice(inicio,fin))(K.games,()=>THREE);
const trazo=K.games.FZ_TRAZO;
const escena=()=>({s:new THREE.Scene(),upd:[],cam:new THREE.PerspectiveCamera()});
const centro=new THREE.Vector3(1,.3,-2);
const casos={
  'd:kendo':['minis3','corte'], 'd:cuerda':['minis3','abanico'],
  'd:karuta':['minis3','flor'], 'd:otoshi':['minis3','abanico'],
  'd:avion':['minis-vs','viento'], 'd:mame':['minis-vs','flor'],
  'd:tronco':['minis-vs','onda'], 'd:sushi':['minis-vs','flor'],
  'd:koma':['minis-vs','corte'], 'd:kaze':['minis-vs2','viento'],
  'd:zen':['minis-vs2','onda'], 'd:oni':['minis-vs2','abanico'],
  'd:maneki':['minis-vs2','flor'], 'd:mochi':['minis-mochi','onda'],
  'd:hane':['minis-hane','abanico'], 'd:hata':['minis-hata','abanico'],
  's:shateki':['minis3','diana'], 's:kingyo':['minis3','onda'],
  's:takoyaki':['minis3','flor'], 's:kakigori':['minis3','hielo'],
  's:yabusame':['solo-yabusame','corte'], 's:toro':['minis-premio','onda'],
  's:grulla':['minis-premio','abanico'], 'e:taue':['eq-taue','flor'],
  'e:kanabo':['eq-kanabo','viento'], 'e:kemari':['eq-kemari','flor'],
  'e:mikoshi':['eq-mikoshi','abanico'], 'e:mamoru':['eq-daruma','corte'],
  'e:ninja':['eq-ninja','diana']
};
const lados={corte:8,abanico:9,flor:5,viento:12,hielo:6,diana:10,onda:24};
for(const [id,[nombre,motivo]] of Object.entries(casos)){
  const fuente=leer(nombre);
  const inicio=fuente.indexOf(({d:'DUEL',e:'TEAM',s:'SOLO'})[id[0]]+'.'+id.slice(2)+' =');
  assert(inicio>=0,id);
  const cuerpo=fuente.slice(inicio).split(/\n(?:DUEL|TEAM|SOLO)\./)[0];
  assert(cuerpo.split('\n').some(l=>l.includes('FZ_TRAZO') && l.includes("'"+motivo+"'")),id);
  for(const fps of [20,60,120]){
    const st=escena();
    st.cam.rotation.set(.61,-.25,.72);
    for(const plano of [false,true]){
      for(let n=0;n<10;n++)trazo(st,centro,motivo,0x664411,.94,plano,n);
      assert.equal(st.s.children.length,1,id);
      assert.equal(st.upd.length,1,id);
      const m=st.s.children[0],geo=m.geometry;
      st.upd[0](0,1/fps);
      const conta=geo.drawRange.count;
      assert.equal(conta,lados[motivo]*4*6,id);
      assert(conta<=geo.attributes.position.count,id);
      for(let i=0;i<conta;i++){
        const v=new THREE.Vector3().fromBufferAttribute(geo.attributes.position,i);
        assert(v.distanceTo(centro)<1.6,id);
        if(plano) assert(Math.abs(v.y-centro.y)<1e-5,id);
      }
      for(let i=1;i<fps;i++)st.upd[0](i/fps,1/fps);
      assert(!m.visible,id);
      assert.equal(geo.drawRange.count,0,id);
    }
    reducido=true;
    const quieto=escena();
    trazo(quieto,centro,motivo,0xeee123,1);
    assert.equal(quieto.upd.length+quieto.s.children.length,0,id);
    reducido=false;
  }
}
// Las otras dos escenas ya tienen un bucle propio. Ejecutamos sus ramas
// reales de dibujo, sin solicitar WebGL ni reemplazar la física del juego.
const ecos=leer('eq-ecos');
const cuadro=new Function('mesas','j',
  ecos.slice(ecos.indexOf('const PI='),ecos.indexOf('const barajar='))+
  ecos.slice(ecos.indexOf('function cuadro(t,dt,calmo)'),ecos.indexOf('return {sc,cam,mesas'))+
  ';return cuadro;');
const grupo=()=>new THREE.Group();
const cartas=[0,1,2,3].map(k=>({
  k,x:k,y:0,base:grupo(),suelo:grupo(),brillo:{material:{color:new THREE.Color()}}
}));
const jugadores=[0,1].map(i=>({i,n:i,pad:grupo(),sh:grupo(),mano:grupo(),x:i}));
const mesa={listas:new Set(),pista:[],acierto:true};
const estado={pl:[{foco:2,k:2},{foco:1,k:1}],mesas:[mesa],fase:'mostrar',t:.39};
const animar=cuadro([{cartas,jugadores}],estado);
animar(.39,.016,false);
assert(cartas[2].base.rotation.z>0 && cartas[1].base.rotation.z<0);
assert.equal(cartas[0].base.rotation.z,0);
assert.equal(cartas[1].brillo.material.color.getHexString(),'ffdb64');
mesa.acierto=false;
animar(.39,.016,false);
assert.notEqual(cartas[1].brillo.material.color.getHex(),cartas[2].brillo.material.color.getHex());
animar(.39,.016,true);
assert(cartas.every(c=>c.base.rotation.z===0));
estado.fase='volver';
animar(.39,.016,false);
assert(cartas.every(c=>!c.brillo.visible));

const estrellas=leer('shuriken');
const gemas=new Function('s','forma','raya','caja','calma',
  'const tinta="fondo",crema="acierto",oro="oro",limitar=v=>Math.max(0,Math.min(1,v));'+
  estrellas.slice(estrellas.indexOf('for(let e=0;e<2;e++){',estrellas.indexOf('// Dos gemas')),estrellas.indexOf('if(!demo&&vertical&&extra>48)')).trim().slice(0,-1));
const dojo={equipos:[[0,2],[1,3]],pl:Array.from({length:4},()=>({tiro:null})),eco:[false,false]};
const probar=(aciertos,bonos,calma=false)=>{
  let total=0,encendidas=0,lineas=0;
  gemas(dojo,(color,...pos)=>{
    assert(pos.every(Number.isFinite));
    total++;
    if(color==='acierto')encendidas++;
  },()=>lineas++,()=>{},calma);
  assert.equal(total,8);
  assert.equal(encendidas,aciertos);
  assert.equal(lineas,bonos);
};
probar(0,0);
dojo.pl[2].tiro={t:.12,impacto:false,valor:3};
probar(0,0);
dojo.pl[2].tiro.impacto=true;
probar(1,0);
dojo.pl[0].tiro={t:.28,impacto:true,valor:1};
dojo.pl[1].tiro={t:.26,impacto:true,valor:0};
dojo.eco[0]=true;
probar(2,1);
probar(2,1,true);
assert.equal(Object.keys(casos).length+2,31);
console.log('29 escenas con trazos a 20, 60 y 120 Hz. Movimiento reducido, retirada, gestos de Ecos y parejas de Estrellas.');
