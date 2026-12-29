// node tools/fiesta-sitios457.js
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const K={games:{}};
for(const suf of ['','-pista','-juegos','-mina','-sala']){
  const f='fiesta-arcade'+suf+'.js';
  if(suf==='-mina'&&!fs.existsSync(f))continue;
  new Function('K',fs.readFileSync(f,'utf8'))(K);
}
const R=K.games.FZ_ARCADE;
const sala=fs.readFileSync('fiesta-arcade-sala.js','utf8');
const obtener=new Function('partida','W','H',sala.slice(sala.indexOf('const sitios=()'),sala.indexOf('let quitarSitios;'))+'return sitios()');
let casos=0;
for(const f of R.lista)for(let n=f.min;n<=f.max;n++){
  const a=R.simular(f.id,Array.from({length:n},()=>({kind:'human'})));
  const sitios=obtener(a,R.W,R.H);
  assert.equal(sitios.length,n,f.id);
  for(const [i,z] of sitios.entries()){
    assert(z.x>=12&&z.x<=88&&z.y>=12&&z.y<=88,f.id);
    assert.equal(z.color,a.p[i].color);
    for(const v of sitios.slice(i+1))assert(Math.abs(v.x-z.x)>21||Math.abs(v.y-z.y)>23,f.id);
  }
  if(f.id==='cuatro')assert.deepEqual(sitios.map(s=>s.dir),['abajo','arriba','izquierda','derecha']);
  casos++;
}
console.log(R.lista.length+' juegos con '+casos+' disposiciones de plazas.');
