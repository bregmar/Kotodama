const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync('fiesta-final.js','utf8');
const notas=[],K={sfx:{on:true},MUS:{on:true}};
const {cuadros,formacion,saludoMusical}=new Function('AC','K','osc',src.slice(src.indexOf('const cuadros='),src.indexOf('// Compañía de barrio.'))+'return {cuadros,formacion,saludoMusical}')( ()=>true,K,(...args)=>notas.push(args));
const pasos=new Set(),temas=new Set();
for(const id in cuadros){
  notas.length=0;saludoMusical(id);
  assert(notas.length>=12&&notas.length<=24);
  assert(notas.every(([f,t,d,tipo,v])=>f>0&&f<3000&&v<.1&&d>0&&t+d<4));
  temas.add(JSON.stringify(notas));
  const grupo=[];
  for(let t=0;t<4;t+=1/30)for(let j=0;j<8;j++){
    const p=formacion(id,j,t);
    assert(Math.abs(p.x)>3.6&&p.y>0&&p.y<2&&p.z<0);
    grupo.push(p);
  }
  pasos.add(JSON.stringify(grupo));
}
assert.equal(pasos.size,10);assert.equal(temas.size,10);
notas.length=0;K.MUS.on=false;saludoMusical('shibuya');
K.MUS.on=true;K.sfx.on=false;saludoMusical('nara');assert.equal(notas.length,0);
console.log('Diez coros y motivos diferentes. Silencio y límites de formación correctos.');
