const fs=require('fs'),vm=require('vm'),assert=require('assert');
const read=f=>fs.readFileSync(process.argv[2]+'/'+f+'.js','utf8');
const ctx=vm.createContext({imp:console.log,nDi(){},nImg(){return [80,80]},TextDecoder,TextEncoder,URL,URLSearchParams,assert,console});
const usar=t=>vm.runInContext(t,ctx);
for(const f of ['libera','nav','dom'])usar(read(f));
usar(`var pl=[0,1,2,3].map(i=>({c:{pj:'neko'},kind:'human',name:'P'+i})),mesa={pl,st:{cierresMini:new Set()}};
var colores=['#d11','#16e','#fc1','#192'];
var K={games:{FZK:{COLS:colores,pjCut:k=>'img/'+k+'.webp'},_fz:()=>mesa,_fzCOLS:colores,FZ_TEAM:{},FZ_CPU:()=>0}};
var G=K.games;
var ov=document.createElement('div');ov.id='fzov';document.body.appendChild(ov);
var pads=['DualSense','Pro Controller','Siri Remote','Xbox'].map((id,index)=>({id,index,buttons:[],axes:[]}));
navigator.getGamepads=()=>pads;
`);
for(const f of ['gamepad','gamepad-ayuda','apuesta'])usar(read(f));
usar(`
var kPause={paused:false,raf:requestAnimationFrame},promesa;
const partida=(signos)=>{
  promesa=G.FZ_APUESTA({duo:[0,1],humano:()=>true,signos,col:()=>"#ffd231",fichas:()=>20,cara:()=>'',nombre:i=>pl[i].name});
};
function avanza(n){
  while(n-->0){
    AHORA+=100;
    const lista=TMO.filter(x=>x.t<=AHORA);
    TMO=TMO.filter(x=>x.t>AHORA);
    for(const x of lista)x.f(...x.a);
  }
}
const reloj=()=>document.querySelector('.ap-tiempo').textContent;
partida();assert.equal(reloj(),'12 s');avanza(30);assert.equal(reloj(),'9 s');
kPause.paused=true;avanza(70);assert.equal(reloj(),'9 s');kPause.paused=false;
avanza(60);assert.equal(reloj(),'3 s');assert(document.querySelector('.ap-prisa'));
avanza(40);assert.equal(ov.children.length,0);
`);
(async()=>{
  assert.equal((await ctx.promesa).join(','),'0,0');
  usar(`pads.length=1;partida([1,2,3].map(n=>({n,svg:''})));assert.equal(reloj(),'18 s');
  document.querySelector('.c0 .ap-R').onclick();
  avanza(190);assert.equal(ov.children.length,0);`);
  const [a,b]=await ctx.promesa;
  assert.equal(a,3);assert([1,2,3].includes(b));
  // La navegación puede quitar el diálogo antes de votar o durante los 900 ms de cierre.
  async function cancelada(p) {
    const r=await Promise.race([p,new Promise(r=>setImmediate(()=>r('pendiente')))]);
    assert.equal(r,null,'la apuesta interrumpida debe devolver el control');
  }
  usar(`var permanentes=TMO.length`); // El sondeo de mandos sigue activo.
  for(let i=0;i<25;i++){
    usar(`partida();avanza(7);document.querySelector('.ap-ov').remove();avanza(1)`);
    await cancelada(ctx.promesa);
    usar(`partida();avanza(6);G.FZ_APUESTA.prueba();ov.innerHTML='';avanza(12)`);
    await cancelada(ctx.promesa);
    usar(`partida();var vieja=promesa, botonViejo=document.querySelector('.c0 .ap-L');partida();
      botonViejo.onclick();avanza(195)`);
    await cancelada(ctx.vieja);
    assert.equal((await ctx.promesa).join(','),'0,0');
    usar(`assert.equal(ov.children.length,0);assert.equal(TMO.length,permanentes)`);
  }
  usar(`var intentos=0;
    promesa=G.FZ_APUESTA({duo:[0,1],humano:()=>false,compu:async()=>{intentos++;return 5},
      col:()=>"#e64",fichas:()=>20,cara:()=>'',nombre:()=>''});
    ov.remove();avanza(24);assert.equal(intentos,0);`);
  await cancelada(ctx.promesa);
  usar(`partida()`);await cancelada(ctx.promesa);
  console.log('BIEN · 75 interrupciones, una CPU cancelada y cierre de partida sin dejar respuestas pendientes.');
  console.log('BIEN · Pausa, dos mandos, mando compartido, voto y apuesta sin gasto al agotarse.');
})().catch(e=>{console.error(e);process.exitCode=1});
