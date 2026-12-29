const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync('fiesta-minis-ojos.js','utf8');
const {paso,reparto}=new Function(src.slice(src.indexOf('function reparto('),src.indexOf('MINI.ojos ='))+'return {paso:deslizar,reparto};')();
assert(!/rotateZ\(Math.PI\)|rotate\(180deg\)|p\.flip/.test(src));
for(const [ancho,alto] of [[390,844],[844,390],[1180,820],[820,1180]])for(const n of [1,2,3,4]){
  const {cols,rows}=reparto(n,ancho,alto);
  assert.equal(cols,n===1||n===2&&ancho<alto?1:2);
  assert.equal(rows,n>2||n===2&&ancho<alto?2:1);
  const w=ancho/cols,h=alto/rows;
  const mover=(p,x,y)=>paso(p,x,y,w,h,160,128);
  const a=mover([160,160],15,12);
  assert(a[0]>160&&a[1]>160);
  assert.deepEqual(mover(a,-15,-12),[160,160]);
  const b=mover(a,900,0);
  assert(b[0]>=0&&b[0]<320);
  assert.notEqual(mover(b,-1,0)[0],b[0]);
  assert.deepEqual(mover(a,0,0),a);
}
console.log('16 repartos · vistas derechas, sentido del pincel, borde, regreso y reposo.');
