// node tools/fiesta-maraton460.js [semillas por mapa]
// Partidas emparejadas con reglas de recorrido y guardado de producción.
// Se sustituyen los dados, encuentros, premios, gráficos, sonido y esperas.
'use strict';
const fs=require('node:fs'), assert=require('node:assert/strict'), vm=require('node:vm');
const archivo=f=>fs.readFileSync(__dirname+'/../'+f,'utf8'), src=archivo('fiesta.js');
global.window=global;
global.document={addEventListener(){},createElement:()=>({getContext:()=>null})};
global.localStorage={};
global.K={games:{}};
require('../vendor/three.js');
for(const f of ['boards','scene','scene2','nara','shibuya','mecanica','noche','jizo','mapa']) require('../fiesta-'+f+'.js');
const base=K.games;
const vacio=()=>{}, vueltas=25, corte=Symbol('salida'), veces=Number(process.argv[2]||10);
const tramo=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert(i>=0&&j>i,a);return src.slice(i,j)};
const linea=a=>tramo(a,'\n');
const boot=new vm.Script(archivo('core.js')+'\n;'+archivo('guardado.js'));
const arranque=new Function('env',`
const {K,G,aleatorio,cuenta,interrumpir}=env;
let S;
const hud=()=>{},placeAll=hud,focus=hud,sleep=hud,act=hud,banner=hud,host=hud,
  boardTour=hud,hcIntro=hud,whoFirst=hud,surprise=hud,stepFx=hud,naA=hud;
const sfx={coin:hud},float=hud;const human=()=>false, cpuLv=i=>(env.semilla+i)%3, ri=n=>Math.floor(aleatorio()*n);
const payToll=(i,n,c)=>{S.pl[i].f-=c};
const hopTo=(i,j)=>{if(!S.nodes[j])throw Error('Destino inexistente '+j)};
const shrineStop=i=>{const p=S.pl[i];if(p.f>=sello(i)){p.f-=sello(i);p.s++}};
const finalStretch=()=>{S.fin5={red:true,cheap:true}};
const elegirPremios=()=>S.pl.map(p=>p.s*100+p.f);
const turnOf=async i=>{
  const p=S.pl[i]; S.who=i;
  if(interrumpir('turno',S,i))throw env.corte;
  cuenta.turnos.push([S.round,i]);S.rev=(S.round+env.semilla)%7===0;
  await walk(i,1+ri(10),{userData:{}});
  p.f=Math.max(0,p.f+(S.nodes[p.pos].k==='red'?-3:2));
};
const miniRound=()=>{
  if(interrumpir('mini',S))throw env.corte;
  S.pl[ri(S.pl.length)].f+=8; cuenta.minis++; guardarPodio();
};
const ceremonia=()=>{cuenta.final++;return {pl:S.pl,fin:S.premiosFin,cuenta}};
${tramo('const sello = i =>','// El plano pregunta')}
${linea('const feedB = ')}
${tramo('const nexts = (at)','const distTo =')+linea('const distTo = ')}
${tramo('const puenteCerrado =','  const LC =')}}
${tramo('const walk = async (i, n, num)','const useItem =')}
${tramo('const guardarPodio =','const awards =')}
${linea('const fzSave =')}
${tramo('const fzPlain =','G.FZ_RESUME =')}
${tramo('const play = async ()','const ceremonia =')}
K.partidas.reg('fz',{snap:fzSnap,over:()=>false});
return (s,r)=>{S=s;if(r)fzRestore(r.data);K.partidas.inicio('fz',s,r);return play()};
`);
async function partida(bi,semilla,fallos){
  const disco=new Map(),plazas=2+semilla%3,cuenta={turnos:[],minis:0,final:0};
  let t=1,x=bi*93+semilla,rec=null,cortes=0;
  const aleatorio=()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296);
  const localStorage={getItem:k=>disco.get(k)??null,setItem:(k,v)=>disco.set(k,String(v)),removeItem:k=>disco.delete(k)};
  function interrumpir(fase,s,i){
    if(!fallos)return false;
    const [tipo,r,j]=[['turno',6,1],['mini',12],['podio',13],['turno',16,0],['podio',25]][cortes]||[];
    return fase===tipo&&r===s.round&&j===i;
  }
  for(;;){
    const win={addEventListener:vacio,document:{addEventListener:vacio,body:{}},localStorage,Date:{now:()=>++t},console};
    win.window=win;boot.runInNewContext(win);
    const K=win.K,P=K.partidas;K.cur=()=>({id:'pruebas'});
    const G={...base,FZ_MECA:null,FZ_TIDE:vacio,FZ_NARA:{...base.FZ_NARA,stall:vacio},
      FZ_SEMAFORO:base.FZ_SEMAFORO&&{...base.FZ_SEMAFORO,avisar:vacio}};
    const jugar=arranque({K,G,aleatorio,cuenta,semilla,corte,interrumpir});
    if(cortes){rec=P.get('pruebas','fz','auto');assert(P.interrumpida(rec));}
    const {N,start,shrine}=G.FZ_LAYOUT[bi](),prv=N.map(()=>[]);
    N.forEach((n,i)=>n.nx.forEach(j=>prv[j].push(i)));
    const pl=rec?rec.data.pl:Array.from({length:plazas},(_,i)=>({i,pos:start,items:[],s:0,f:5+semilla,hist:[],sx:{steps:0,short:0}}));
    const s={bi,rounds:vueltas,pl,st:{},nodes:N,startAt:start,shrineAt:shrine,prv,
      ord:pl.map((_,i)=>(semilla+i)%plazas),pts:N.map(()=>({clone:vacio})),marks:{}};
    const guardar=P.auto;
    P.auto=(g,s,o)=>{
      assert(guardar(g,s,o),'Error al escribir');
      if((o.siguiente||o.ph==='podio')&&interrumpir('podio',s))throw corte;
    };
    try{
      const resultado=await jugar(s,rec);
      assert.equal(cortes,fallos?5:0);assert.equal(cuenta.minis,vueltas);assert.equal(cuenta.final,1);
      assert.equal(new Set(cuenta.turnos.map(String)).size,vueltas*plazas);
      assert.equal(cuenta.turnos.length,vueltas*plazas);
      return resultado;
    }catch(e){if(e!==corte)throw e; cortes++;}
  }
}
(async()=>{
  let total=0,turnos=0;
  for(const [bi,b] of base.FZ_BOARDS.entries()){
    for(let k=1;k<=veces;k++){
      const referencia=await partida(bi,k,false),reanudada=await partida(bi,k,true);
      assert.deepEqual(JSON.parse(JSON.stringify(reanudada)),JSON.parse(JSON.stringify(referencia)),b.id+' '+k);
      total+=2;turnos+=2*referencia.cuenta.turnos.length;
    }
    console.log(b.id,veces*2,'partidas',veces*5,'reanudaciones');
  }
  console.log({partidas:total,rondas:total*vueltas,turnos,reanudaciones:total/2*5});
})().catch(e=>{console.error(e);process.exitCode=1});
