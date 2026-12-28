const assert=require('node:assert/strict'),fs=require('node:fs');
const localStorage={},G={FZK:{PJ:{neko:1,ryu:1,kappa:1},pjCut:k=>k,ovl:()=>({remove(){}})}};
for(const fichero of ['fiesta-album.js','fiesta-zancada.js']){
 const src=fs.readFileSync(fichero,'utf8');
 const fin=src.indexOf('// Segundo tiempo de la remontada');
 new Function('K','localStorage',fin<0?src:src.slice(0,fin)+'})();')({games:G},localStorage);
}
const partida=(ids=['neko','ryu','kappa'])=>({rounds:12,round:9,mec:{},st:{},pl:ids.map(pj=>({name:'Privado',c:{pj},kind:'human'}))});
const {lazos,leyenda}=G.FZ_ALBUM;
(async()=>{
const p=partida();
lazos(p);
for(let n=0;n<2;n++){
 G.FZ_CARACTER.anotar(p,[0,2],[1],'equipo');
 G.FZ_CARACTER.anotar(p,[1],[0],'duelo');
}
lazos(p,true);assert(!localStorage.kFzLazos1.includes('Privado'));
for(let a=0;a<3;a++)for(let b=0;b<3;b++){
 const S=partida(['ryu','kappa','neko']);G._fz=()=>S;
 lazos(S);
 assert.equal(S.mec.caracter[2].parejas[1],2);
 assert.equal(S.mec.caracter[0].cruces[2],2);
 let i=0;
 const A={S,ask:()=>[a,b][i++],esc:x=>x,human:()=>true,act(){},sleep(){}};
 await leyenda(A);await leyenda(A);
 assert.equal(i,2);
 assert.equal(S.mec.leyenda.ganador,a===b?null:(a+1)%3===b?0:2);
}
const S=partida();S.pl[0].dev={};lazos(S);assert(!S.mec.caracter);
console.log('9 cruces de signos, asientos intercambiados, amistad y rivalidad entre partidas, exclusión de invitados');
})().catch(e=>{console.error(e);process.exitCode=1;});
