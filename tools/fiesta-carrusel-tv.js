// Ejecuta el tramo de juego que recibe Hermes, incluida la espera de cada tirada.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
global.window=global;require('../vendor/three.js');
const src=fs.readFileSync(process.argv[2]||require.resolve('../fiesta.js'),'utf8');
const V=THREE.Vector3;
async function tira(nd,hz,calma,premio){
  const dados=[],saltos=[],vals=[];
  const o=new THREE.Group();o.position.set(2,.3,3);o.userData.h=1.45;
  let t=0;
  const st={glow:null,s:new THREE.Scene(),cam:new THREE.PerspectiveCamera(42,16/9,.1,80),camAt:new V(),camP:new V(),camT:new V(),upd:[],
    look(c){this._last={};this.camAt.copy(c)},burst(){},
    async tween(ms,f,e=x=>x){
      const n=Math.ceil(hz*ms/1000);
      for(let j=1;j<=n;j++){
        t+=ms/n/1000;f(e(j/n),j/n);
        for(const fn of this.upd)fn(t,ms/n/1000);
        assert.equal(o.position.x,2);assert.equal(o.position.z,3);
        if(dados.length>1&&ms===310)for(let i=0;i<nd;i++)for(let j=i+1;j<nd;j++)
          assert(dados[i].position.distanceTo(dados[j].position)>1.7);
      }
    }};
  const sleep=ms=>st.tween(ms,()=>{});
  const nada=()=>{};
  const D={theme:()=>({glow:0xffcc00}),make(){const d=new THREE.Group();dados.push(d);return d;},kickOff:nada,
    impact(d){assert(Math.abs(d.position.x-2)<1e-6);assert(Math.abs(d.position.z-3)<1e-6);saltos.push(dados.indexOf(d));},
    async clack(ds){for(let j=1;j<nd;j++)assert(ds[j].position.x>ds[j-1].position.x);},burst:nada,dragon:async({bonus})=>assert.equal(bonus,nd===3?10:5)};
  const G={FZ_DADOS:D,FZ_JUICE:{waitHit:()=>sleep(800),drum:()=>nada,voice:nada,dust:nada,shatter:nada,reveal:n=>vals.push(n)}};
  const c=vm.createContext({S:{pl:[{obj:o}],round:4,st},T:()=>THREE,G,localStorage:{},DIE_COL:{},COLS:['red'],dieFontLoad:nada,
    miniEase:x=>x*x*x*(10+x*(-15+6*x)),calmMini:()=>calma,angTo:(a,b)=>b,ri:()=>1,human:()=>true,sleep,act:nada,
    sfx:{land:nada},dieFace:d=>d.quaternion,frontFace:d=>premio?4:dados.indexOf(d)+1,
    enlaceCamara:async(s,ms,f)=>{s.cam.position.copy(s.camT);f(1)}});
  const prueba=src.slice(src.indexOf('const separacionDado ='),src.indexOf('const rollDice ='))+
    src.slice(src.indexOf('let GIRO_DADO'),src.indexOf('  const num = stepBadge(i, tot, at0)'))+'return tot;};rollDice0(0,'+nd+')';
  const total=await vm.runInContext(prueba,c);
  assert.deepEqual(saltos,Array.from({length:nd},(_,i)=>i));
  assert.equal(total,premio?nd*4:nd*(nd+1)/2);assert.equal(vals.length,nd);
  assert.equal(st.upd.length,0);assert.equal(o.position.y,.3);
}
(async()=>{for(const n of [1,2,3])for(const hz of [30,60,120])for(const calma of [false,true])for(const iguales of [false,true])await tira(n,hz,calma,iguales);
console.log('36 tiradas. Centro, separación, total, bonus, movimiento reducido y retirada de la órbita correctos.');})().catch(e=>{console.error(e);process.exitCode=1});
