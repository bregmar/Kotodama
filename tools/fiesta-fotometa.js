// node tools/fiesta-fotometa.js · cronómetro y seguimiento sin WebGL.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const js=fs.readFileSync(require.resolve('../fiesta.js'),'utf8').split('MINI.carritos =')[1];
const tramo=(a,b)=>js.slice(js.indexOf(a),js.indexOf(b,js.indexOf(a)));
function ensayar(tiempos,apagado=false,preferencias={},sinCine=false){
  const vec=()=>({set(x,y,z){this.x=x;this.y=y;this.z=z},copy(v){this.set(v.x,v.y,v.z)}});
  const P=tiempos.map((done,i)=>({done,z:139-i,g:{position:vec(),rotation:{}},mon:{userData:{}},huella:{position:{},scale:vec()},wheels:[],flame:{}}));
  const st={cam:{fov:45,aspect:390/844},camAt:vec(),camP:vec(),camT:vec()};
  const arch={visible:true}, ov={appendChild(){}}, laneX=i=>2.6*(i-(P.length-1)/2);
  const ctx={P,st,arch,document:{createElement:()=>({style:{},remove(){}}),getElementById:()=>ov},laneX,
    localStorage:preferencias,window:{KCINE:{off:()=>sinCine}},matchMedia:()=>({matches:apagado}),bell(){},setTimeout(){},end:false};
  const carrera=vm.runInNewContext(tramo('const repetir =','const tap =')+
    `if(repetir) for(const t of [9.56,9.88,10.01]){
      const datos=P.flatMap((p,i)=>[140+(t-(p.done??11))*10,.23,laneX(i),.12,.27]);
      cinta.push({t,datos});
    }`+
    tramo('const lista = resultado(), ganador','setTimeout(() => {')+
    '({lista,foto,mostrarFoto})',ctx);
  const sc=[...carrera.lista.sc];
  if(!carrera.foto){assert.equal(arch.visible,true);return {sc};}
  const {foto,mostrarFoto}=carrera;
  const inicial=st.camP.x;
  mostrarFoto(.4);
  assert.notEqual(st.camP.x,inicial);
  assert.equal(P[0].g.position.y,.23);
  assert.equal(P[0].g.rotation.x,.12);
  assert.equal(P[0].mon.userData.lean,.27);
  mostrarFoto(1.2);
  assert.equal(P[foto.ganador].g.position.z,-140);
  assert.equal(arch.visible,!foto.cerrada);
  assert.deepEqual([...carrera.lista.sc],sc);
  return {sc,texto:foto.placa.textContent};
}
assert.equal(ensayar([10.15,10,null,null]).texto,'Por 150 ms');
assert.equal(ensayar([10,10.001]).texto,'Por 1 ms');
assert.equal(ensayar([10,10.0004,10.0002]).texto,'Empate exacto');
assert.match(ensayar([10,10.151]).texto,/Repetición/);
assert.match(ensayar([10,null]).texto,/Repetición/);
assert.equal(ensayar([null,null]).texto,undefined);
assert.deepEqual(ensayar([10.11,10]).sc,ensayar([10.11,10],true).sc);
for(const clave of ['kFzCam','kFzRepetir','kFzRepeticion']){
  const resultado=ensayar([10.11,10],false,{[clave]:'0'});
  assert.equal(resultado.texto,undefined);
  assert.deepEqual(resultado.sc,ensayar([10.11,10]).sc);
}
assert.equal(ensayar([10.11,10],false,{},true).texto,undefined);
console.log('Foto de meta · 1 y 150 ms, triple empate, límite, abandonos, postura, cámara y accesibilidad');
