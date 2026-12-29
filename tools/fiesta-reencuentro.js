// Las remontadas se quedan en la partida. Los vínculos locales no incluyen nombres.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const storage={},G={FZK:{PJ:{neko:1,ryu:1,monje:1}}};
for(const f of ['fiesta-album.js','fiesta-zancada.js']){
 let src=fs.readFileSync(f,'utf8');
 if(f.includes('zancada'))src=src.split('// Segundo tiempo de la remontada')[0]+'})();';
 new Function('K','localStorage',src)({games:G},storage);
}
const partida=()=>({round:1,rounds:25,mec:{},pl:['neko','ryu','monje'].map(pj=>({c:{pj},kind:'human',name:'PRIVADO',lan:0,f:10}))});
for(let j=0;j<8;j++){
 const s=partida(),a=G.FZ_ALBUM,c=G.FZ_CARACTER;
 a.lazos(s);a.puestos(s);
 for(let k=0;k<3;k++){
   c.anotar(s,[0],[1],'duelo');
   c.anotar(s,[2,0],[1],'equipo');s.round++;
 }
 c.anotar(s,[1],[2],'duelo');
 assert.equal(s.album.revancha.i,1);assert.equal(s.album.alianza.n,3);
 a.lazos(s,true);
 assert(!storage.kFzLazos1.includes('PRIVADO'));
 assert.equal(JSON.parse(storage.kFzLazos1)['monje-neko'][1],Math.min(12,(j+1)*3));
 for(const rec of a.lista(s))assert(rec.elenco.length>0);
}
console.log('Ocho partidas, tope de doce, memoria de pareja y remontada correctos.');
