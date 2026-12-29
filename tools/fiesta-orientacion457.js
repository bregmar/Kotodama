// Comprobar las cuatro orillas con los mismos controles en horizontal y vertical.
const assert=require('node:assert/strict'),fs=require('node:fs');
const leer=f=>fs.readFileSync(f,'utf8');
const src=leer('fiesta-edges.js');
const G={};
const lugar=new Function('K','innerWidth','innerHeight',src.slice(src.indexOf('const G ='),src.indexOf('// Una sola escucha'))+'return place;');
for(const [w,h] of [[1180,820],[820,1180],[844,390],[390,844]]){
  const poner=lugar({games:G},w,h);
  const orillas=new Set();
  for(let i=0;i<4;i++){
    const edge=G.FZ_EDGE(i,4),style={};orillas.add(edge);
    poner({dataset:{edge},style,firstElementChild:{offsetWidth:236,offsetHeight:114}});
    assert.equal(G.FZ_ROT[edge],0);
    assert(!/rotate|scale\(-/.test(style.transform));
    assert(style.left||style.right);assert(style.top||style.bottom);
  }
  assert.equal(orillas.size,4);
}
for(const f of ['fiesta-minis.js','fiesta-minis4.js','fiesta-minis5.js','fiesta-minis-vs.js','fiesta-minis-vs2.js','fiesta-minis-grupo.js','fiesta-minis-hata.js','gamepad.js']){
  assert(!/p\.cam\.rotateZ\(Math.PI\)|closest\('\.fz-e-t'\)|\.fz-has-top[^{}\n]*\{[^}]*rotate\(180deg\)/.test(leer(f)),f);
}
console.log('Cuatro orillas y cuatro pantallas, sin inversiones de cámara, botones ni dirección.');
