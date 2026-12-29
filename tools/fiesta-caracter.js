// node tools/fiesta-caracter.js
// Rachas por asiento, gestos en la espera y respuesta a una frase real.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
global.K={games:{}};
global.localStorage={};
global.matchMedia=()=>({matches:false});
require('../vendor/three.js');
require('../fiesta-anim.js');
require('../fiesta-zancada.js');
const G=K.games, {anotar,leer,frecuencia}=G.FZ_CARACTER;
const pj='neko kitsune kappa komaa komaun inoshishi raijin kodama ryu grulla fenix tengu samurai zumian geisha monje buda hakuryu'.split(' ');
const s={mec:{barca:1},st:{},pl:Array.from({length:4},()=>({obj:new THREE.Group()})),cur:0,who:0,round:1};
for(const [ganan,pierden] of [[[],[]],[[0],[]],[[0],[0]],[[0],[6]],[[0,1],[1,2]]])anotar(s,ganan,pierden,'duelo');
assert.deepEqual(s.mec,{barca:1});
s.mec.caracter=[null,{},{},{}];
anotar(s,[0,1],[2,3],'grupo');
anotar(s,[1],[0,2,3],'grupo',[0,2]);
assert.equal(frecuencia(s,1,0),0);
assert.equal(frecuencia(s,1,2),0);
anotar(s,[0],[1,2,3],'grupo',[2]);
anotar(s,[0],[2],'duelo');
assert.equal(leer(s,0).saldo,2);
assert.equal(leer(s,1).saldo,-1);
assert.equal(leer(s,2).saldo,-4);
s.mec=JSON.parse(JSON.stringify(s.mec));
assert.equal(frecuencia(s,0,2),2);
assert.equal(frecuencia(s,2,0),2);
for(let n=0;n<25;n++)anotar(s,[0,1],[2,3],'equipo');
assert.equal(leer(s,0).parejas[1],25);
assert.equal(leer(s,1).parejas[0],25);
assert.equal(frecuencia(s,0,1),0);
assert.equal(leer(s,1).saldo,4);
assert.equal(leer(s,2).saldo,-4);
assert(JSON.stringify(s.mec).length<512);
anotar(s,[2],[1],'duelo');
assert.equal(leer(s,2).saldo,1);
assert.equal(leer(s,1).saldo,-1);
const a=s.pl[0].obj,b=s.pl[1].obj;
new THREE.Group().add(a,b);
b.position.set(.74,0,1);
for(const id of pj){
  const r=G.FZ_ENCUENTRO(a,id);
  const escucha=(evento,tiempo)=>{
    const linea={evento,k:id};
    assert(!r.frase(linea,b,100,.49,false));
    return r.frase(linea,b,220+tiempo,.49,false);
  };
  const gana={...escucha('goshuin',210)}, pierde=escucha('pierde',210);
  assert(gana.atencion>pierde.atencion && pierde.consuelo>0 && gana.vistaY>0 && pierde.vistaY<0,id);
  assert(escucha('gana',550).risa>0,id);
  for(const hz of [30,60,120]) {
    const medir=saldo=>{
      leer(s,1).saldo=saldo;
      const tick=G.FZ_ANIM.testigo(id);
      let alto=0, ceja=0;
      for(let i=0;i<hz*3;i++){
        const p=tick(1/hz,s,b,true);
        if(!p)continue;
        assert(Object.values(p).every(Number.isFinite),id);
        assert(Math.abs(p.alto)<.24 && Math.abs(p.pecho)<.107 && Math.abs(p.lado)<.23,id);
        alto+=p.alto;ceja+=p.ceja;
      }
      return [alto,ceja];
    };
    assert.notDeepEqual(medir(3),medir(-3),id);
  }
}
console.log('18 personajes, respuestas positivas y negativas, 3 frecuencias de animación, 25 victorias compartidas, empates, cambios de racha y continuación.');
// El último encuentro desempata dos recuerdos coexistentes. Debe sobrevivir
// al autoguardado y no anunciar una revancha a quien necesita ánimos.
const pareja={pl:s.pl,mec:{},round:3};
const voz=(i,j)=>G.FZ_CARACTER.matiz(pareja,i,j);
anotar(pareja,[0],[3],'duelo');
anotar(pareja,[0,3],[1,2],'equipo');
assert.equal(voz(0,3),'reunion');assert.equal(voz(3,0),'reunion');
anotar(pareja,[3],[0],'duelo');
pareja.mec=JSON.parse(JSON.stringify(pareja.mec));
assert.equal(voz(0,3),'revancha');assert.equal(voz(3,0),'revancha');
anotar(pareja,[3],[0],'duelo');
assert.equal(voz(3,0),'apoyo');assert.equal(voz(0,3),'firme');
anotar(pareja,[0,3],[1,2],'equipo');
assert.equal(voz(0,3),'reunion');
assert(!voz(0,0));assert(!voz(0,4));
