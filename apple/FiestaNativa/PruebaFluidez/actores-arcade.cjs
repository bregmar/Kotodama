// Leer los mismos atlas que se incluyen en la aplicación, sin conexión.
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
global.K={games:{}};global.window=global;
global.fetch=async ruta=>{
  const b=fs.readFileSync(ruta);
  return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
};
let fotos=0,creados=0;
global.document={createElement(){
  creados++;
  return {getContext:()=>({createImageData:(a,b)=>({data:new Uint8ClampedArray(a*b*4)}),
    putImageData({data}){assert(data.some(x=>x));}})};
}};
const c={save(){},restore(){},translate(){},scale(){},drawImage(){fotos++}};
for(const f of ['reparto','3d'])require(path.resolve(process.argv[2],'fiesta-pixel-'+f+'.js'));
const {luz3:l,reparto}=K.games.FZ_PIXEL;
async function probar(){
  const grupo=reparto.map(pj=>({pj,arcadeTV:'futbol',mirar:1}));
  for(let i=0;i<grupo.length;i+=4){
    const actores=grupo.slice(i,i+4),inst=l.abrir(actores);
    assert((await inst.lista).every(Boolean));
    const tablero=l.abrir(actores);await tablero.lista;
    for(const q of actores){
      const compatible=!['tanuki','hakuryu','kabukimaru'].includes(q.pj);
      for(let j=0;j<8;j++){
        q.dx=Math.sin(j*Math.PI/4);q.dy=Math.cos(j*Math.PI/4);
        for(const pose of ['idle','correr','saltar','ganar','perder','atento']){
          assert.equal(!!l.arcade(c,q,40,44,22,pose,j,false),compatible);
          assert(l.guardados<=120);
        }
      }
      assert.equal(!!l.retrato(c,q,'idle',0),compatible);
    }
    inst.soltar();assert(l.actores>0);tablero.soltar();assert.equal(l.guardados,0);assert.equal(l.actores,0);
  }
  assert.equal(fotos,21*49);
  console.log('Reparto de arcade ·',reparto.length,'personajes,',fotos,'dibujos con luz,',creados,'lienzos en seis grupos');
}
probar().catch(e=>{console.error(e);process.exitCode=1});
