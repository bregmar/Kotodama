'use strict';
const path=require('node:path'),assert=require('node:assert/strict');
global.K={games:{}};global.window=global;global.localStorage={};
for(const f of ['latidos','paseo','pistas'])require(path.resolve(process.argv[2],f+'.js'));
const {FZ_PASEO:p,FZ_LATIDOS:l,FZ_PISTAS:cartas}=K.games;
for(const id of Object.keys(cartas.perfiles))for(const en of [true,false]){
  const par=cartas.ejemplo(id,en);assert(par&&par.length===2&&par.every(x=>x.length&&x.length<55),id);
  assert(!par.join('').includes('DEDO'));
}
assert.equal(Object.keys(cartas.perfiles).length,131);
assert.deepEqual(Object.keys(l.andares).sort(),Object.keys(l.reparto).sort());
for(const pj of Object.keys(l.andares)){
  for(const hz of [20,30,60]){
    const g={userData:{pj}};
    for(let i=0;i<4*hz;i++){
      const marcha=i<hz*2;
      const a=l.cuadro(g,1/hz,false,marcha,marcha?1.3:0,marcha?.32:0,0,false);
      for(const k of ['alto','giro','ladea','cola','pecho','ojos'])assert(Number.isFinite(a[k]),pj+' '+k);
      if(i===hz)assert(a.avance>1);
      if(i===4*hz-1)assert(a.avance<.00001&&Math.abs(a.cola)<.001,pj);
    }
  }
}
const vec=()=>({set(x,y,z){Object.assign(this,{x,y,z})},setScalar(x){this.esc=x}});
const g={position:vec(),scale:vec(),rotation:vec()};
const guia={s:.93,g,u:{uTail:{},uTilt:{},uBow:{},uYaw:{}}};
const st={sikaTV:{guia,H:()=>0},guiaDePaso:{pasos:{}}},s={st,pts:[{x:0,y:0,z:0},{x:0,y:0,z:3}]};
for(let i=0;i<150;i++){
 const cerrar=p.abrir(s,0,[{b:1,blocked:i%2}],1,false),q=st.cruceTV;
 if(i%2)assert.equal(q.meta,undefined);
 else{
  assert.equal(q.meta,1);
  let x,z;
  for(let j=0;j<240;j++){
    q.t=j/60;
    p.guiar(st.sikaTV,q,...s.pts);
    assert(g.position.y>=0&&g.position.y<.24);
    if(j)assert(Math.hypot(g.position.x-x,g.position.z-z)<.05);
    x=g.position.x;z=g.position.z;
  }
  assert(g.visible&&g.scale.x===.93&&z>1.8);
 }
 cerrar();assert(!g.visible&&!st.cruceTV);
}
console.log('Cruces · 150 aperturas, caminos abiertos y bloqueados, 19 andares y 131 guías en ambos idiomas.');
