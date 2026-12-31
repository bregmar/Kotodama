// Verifica el inventario de Fiesta sin abrir altavoces ni pedir red.
'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const vistas=new Map();
module.exports=function archivo(idioma,toma){
  assert(['es','en'].includes(idioma));
  const url='snd/voces4'+(idioma==='es'?'-es':'')+'/'+toma+'.mp3';
  const b=fs.readFileSync(path.resolve(__dirname,'..',url));
  // Saltar la etiqueta ID3 para que cambiar solo el título no cuente como otra voz.
  let inicio=0;
  if(b.toString('ascii',0,3)==='ID3'){
    inicio=10+b.subarray(6,10).reduce((n,x)=>n*128+(x&127),0);
    if(b[5]&16)inicio+=10;
  }
  assert(b.length>inicio+256 && b[inicio]===255 && (b[inicio+1]&0xe6)===0xe2,
    'Falta una cabecera MP3 válida en '+url);
  const huella=createHash('sha256').update(b.subarray(inicio)).digest('hex');
  const anterior=vistas.get(huella);
  assert(!anterior||anterior===url,'Grabaciones idénticas en '+url+' y '+anterior);
  vistas.set(huella,url);
  return url;
};
