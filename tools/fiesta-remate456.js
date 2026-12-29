'use strict';
// node tools/fiesta-remate456.js
const fs=require('node:fs'),assert=require('node:assert/strict');
const texto=fs.readFileSync('fiesta-final.js','utf8');
global.window=global;
require('../vendor/three.js');
const T=THREE,local={},G={FZ_PIXEL:{pintar(){}}};
const mundo=new Function('T','localStorage','G','tex','amuleto',
  texto.slice(texto.indexOf('const cortinas ='),texto.indexOf('// Partituras propias'))+
  texto.slice(texto.indexOf('const gala='),texto.indexOf('F.winner = async'))+
  'return {remate,gala,testigo};')(()=>T,local,G,()=>new T.CanvasTexture({}),()=>null);
const ids=Object.keys(mundo.gala),formas=new Set();
assert.equal(ids.length,10);
for(const id of ids){
  const tabla=[];
  for(const l of [-1,1])for(let t=0;t<4;t+=1/30){
    const p=mundo.testigo(id,l,t);assert(p.every(x=>Math.abs(x)<=.51));tabla.push(p);
  }
  formas.add(JSON.stringify(tabla));
  for(const calma of [true,false])for(const recordar of [false,true]){
    const U={skip:false},pil={m:{uniforms:{uC:{value:new T.Color()}}}};
    const s={mec:recordar?{pixel:{visitas:['cuatro']}}:{}},wp=new T.Vector3(0,2.29,.4),wm={userData:{}};
    const ctx={st:{cam:{aspect:.46}},sc:new T.Group(),upd:f=>ctx.dibujar=f,
      pods:[{children:[null,{material:{}}]}],
      spots:Array.from({length:3},()=>({at:wp.clone(),L:{color:new T.Color()}}))};
    const probar=()=>mundo.remate(s,ctx,id,U,wp,wm,pil,calma);
    for(const k of ['rescate','ahorro']){ctx.st[k]=true;assert(!probar());delete ctx.st[k];}
    U.skip=true;assert(!probar());U.skip=false;
    local.kFzRemate='0';assert(!probar());delete local.kFzRemate;
    assert.equal(ctx.sc.children.length,0);
    const a=probar();
    assert.equal(a.recuerdo,recordar&&id==='shibuya');
    assert.equal(ctx.sc.children.length,2);
    assert.equal(ctx.sc.children[0].material.map,ctx.sc.children[1].material.map);
    for(let j=0;j<138;j++){
      ctx.dibujar(j/30,1/30);
      if(j===65)for(const m of ctx.sc.children){
        assert(m.visible&&Math.abs(m.position.x)>.79&&m.position.z<wp.z);
      }
    }
    assert.equal(wm.userData.gaze,0);
    assert(ctx.sc.children.every(m=>!m.visible));
    assert(ctx.spots.every(f=>f.on>0&&f.on<.5));
  }
}
assert.equal(formas.size,10);
console.log('10 diseños, 40 cierres, mirada y recogida, acceso al Arcade y modos de ahorro correctos.');
