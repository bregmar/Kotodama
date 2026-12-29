const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync('fiesta-minis-ojos.js','utf8');
const paso=new Function(src.slice(src.indexOf('function deslizar('),src.indexOf('MINI.ojos ='))+'return deslizar;')();
for(const [w,h] of [[195,422],[590,410],[422,195],[310,120]])for(const invertido of [true,false]){
  const mover=(p,x,y)=>paso(p,x,y,w,h,invertido,160,128);
  const a=mover([160,160],15,12);
  assert((a[0]<160)===invertido&&(a[1]<160)===invertido);
  assert.deepEqual(mover(a,-15,-12),[160,160]);
  const b=mover(a,900,0);
  assert(b[0]>=0&&b[0]<320);
  assert.notEqual(mover(b,-1,0)[0],b[0]);
  assert.deepEqual(mover(a,0,0),a);
}
console.log('Ocho vistas · sentido del pincel, borde, regreso y reposo.');
