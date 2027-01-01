// Ejecuta la ceremonia exportada contra el almacenamiento real con prefijo de Fiesta.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const d=path.resolve(process.argv[2]),leer=f=>fs.readFileSync(path.join(d,f),'utf8');
assert(!leer('guiones.txt').split('\n').includes('rewards'));
const juego=leer('fiesta.js'),core=leer('core.js'),otro=leer('core2.js');
assert.doesNotMatch(juego+core+otro,/fichaGain|FICHA_ESS|essGain|G\.reward\b|K\.LOGROS|\bxch\b|Esencia|fichas de fiesta|7 días seguidos|K\.push\b|K\.plan\b/);
assert.match(juego,/Termina una partida en Katsuō-ji/);
assert.match(leer('fiesta-japon-en.js'),/Finish a game at Katsuō-ji/);
const memoria=new Map([['kotodama_v1','curso'],['fj:partida','en curso']]);
global.window=global;
global.localStorage={getItem:k=>memoria.get(k)??null,setItem:(k,v)=>memoria.set(k,v)};
global.location={search:'?tv'};
global.document={documentElement:{classList:{add(){},toggle(){}}},write(){}};
require(path.join(d,'fiesta-japon-ini.js'));
assert(KFJ.aislado);
const prohibido=()=>assert.fail('Se intentó pagar una recompensa externa');
const G={FZ_BOARDS:[{id:'shibuya',n:'Shibuya'},{id:'katsuoji',n:'Katsuō-ji'}],
  FZ_FINAL:{winner:async()=>{},end(){}},reward:prohibido,FZ_PJINFO:()=>({PJ:{}})};
global.K={games:G,fichaGain:prohibido,essGain:prohibido,LOGROS:{bump:prohibido}};
new Function(core.slice(core.indexOf("const KEY="),core.indexOf('// ---------- sello goshuin')))();
require(path.join(d,'coleccion.js'));
require(path.join(d,'fiesta-ropero.js'));
const fn=juego.slice(juego.indexOf('const final = async () =>'),juego.indexOf('// al terminar la partida: cerrar'));
let pantalla,avisos=[],salidas=0;
const S={rounds:25,bi:0,pl:['j1','j2'].map((pid,i)=>({kind:'human',pid,name:pid,lan:2-i,f:25+i,c:{}}))};
const contexto={S,G,K,music:{stop(){}},cutImg:()=>'',esc:x=>x,banner:h=>avisos.push(h),toMenu:()=>salidas++,
  ovl:h=>{pantalla=h;return{classList:{remove(){}},remove(){}};},$:()=>({set onclick(f){f();}}),
  sorteoTV:{L:x=>x,habilitado:()=>G.FZ_ESTAMPAS.sellos().has('shibuya')}};
G.FZ_ESTAMPAS.revelar=async()=>{};
const final=new Function(...Object.keys(contexto),fn+'\nreturn final;')(...Object.values(contexto));
(async()=>{
  K.load();
  assert.deepEqual(K.order(),['j1','j2','j3','j4']);
  for(const q of Object.values(K.state.profiles)){
    for(const k of ['xp','coins','streak','daily','week','ess'])assert(!(k in q));
    assert.deepEqual(q.fiesta,{});
  }
  S.test=true;
  await final();
  assert(!G.FZ_ESTAMPAS.sellos().size);
  assert(!memoria.has('fj:kotodama_v1'));
  S.test=false;
  const antiguo={xp:20,ess:35,coins:45,stamps:[{kind:'curso'}],fiesta:{f:12,tot:77,indumentaria:2}};
  localStorage.setItem('kotodama_v1',JSON.stringify({profiles:{j1:antiguo}}));
  K.load();
  await final();
  assert.match(pantalla,/Goshuin de campeón/);
  assert.match(pantalla,/Taller/);
  assert.match(pantalla,/25<\/div>/);
  assert.match(avisos[0],/Arcade desbloqueado/);
  K.load();
  assert(G.FZ_ESTAMPAS.lista().includes('neko'));
  assert(!G.FZ_ESTAMPAS.lista().includes('monje'));
  S.bi=1;
  await final();
  K.load();
  assert(G.FZ_ESTAMPAS.lista().includes('monje'));
  assert.equal(avisos.length,1);
  assert.equal(salidas,3);
  const p=K.cur();
  assert.equal(p.fiesta.wins,2);
  assert.deepEqual(p.fiesta.top2,[0,1]);
  for(const k of ['xp','ess','coins','stamps'])assert.deepEqual(p[k],antiguo[k]);
  for(const k of ['f','tot','indumentaria'])assert.equal(p.fiesta[k],antiguo.fiesta[k]);
  assert.equal(K.state.profiles.j2.fiesta.f,undefined);
  assert.equal(K.state.profiles.j2.fiesta.wins,undefined);
  assert.equal(memoria.get('kotodama_v1'),'curso');
  assert.equal(memoria.get('fj:partida'),'en curso');
  console.log('Fiesta independiente: prueba, dos plazas, guardado anterior, trajes, colección y Arcade');
})().catch(e=>{console.error(e);process.exitCode=1;});
