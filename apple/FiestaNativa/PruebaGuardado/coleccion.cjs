// Usa el selector que llega a la tele, no una segunda lista de personajes.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const d=path.resolve(process.argv[2]),m=new Map();
global.window=global;
global.localStorage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};
const rutas={sensoji:'grulla',chureito:'raijin',katsuoji:'monje',kinkakuji:'fenix',
  ginkakuji:'geisha',yasaka:'komaa',nara:'buda',kasuga:'kodama',zojoji:'komaun',shibuya:'neko',kabuki:'kabukimaru'};
const G={FZ_BOARDS:Object.keys(rutas).map(id=>({id}))};
global.K={games:G,state:{profiles:{j1:{fiesta:{}},j2:{}}}};
const f=fs.readFileSync(path.join(d,'fiesta.js'),'utf8');
const selector=new Function('G',f.slice(f.indexOf('const PJ = { kitsune:'),f.indexOf('\n',f.indexOf('const pjOpen=')))+
  '\nreturn {PJ,PJ_READY,pjOpen}')(G);
require(path.join(d,'coleccion.js'));
const {lista,terminar,ruta}=G.FZ_ESTAMPAS;
const abiertas=()=>G.FZ_BOARDS.map((_,i)=>ruta().abierto(i));
assert.deepEqual(abiertas(),G.FZ_BOARDS.map((_,i)=>i===0));
const base=['samurai','inoshishi','zumian','kitsune'];
assert.deepEqual(selector.PJ_READY,base);
const humana=(pid,blue,mini1)=>({kind:'human',pid,sx:{blue,mini1}});
const cpu={kind:'cpu',sx:{blue:8,mini1:7}};
const pl=[humana('j1',4,2),humana('j2',1,1),cpu];
for(const s of [{pl,bi:0,test:{}},{pl:[cpu],bi:1},{pl,bi:11},{pl:[humana('j5',5,3)],bi:3}]){
  assert.equal(terminar(s),null);
}
assert.deepEqual(selector.pjOpen(),base);
for(const [bi,k] of Object.values(rutas).entries()){
  assert.equal(ruta().siguiente,bi);
  assert.equal(ruta().abierto(bi),true);
  assert.equal(ruta().abierto(bi+1),false);
  const premios=terminar({pl,bi}).map(p=>p[0]);
  assert.deepEqual(premios,bi===2?[k,'ryu']:[k]);
  assert.equal(terminar({pl,bi}),null);
  assert.equal(lista().length,5+bi+(bi>=2?1:0));
  assert.deepEqual(selector.pjOpen(),lista());
}
assert.deepEqual(terminar({pl:[humana('j1',5,2),humana('j2',1,3)],bi:3}).map(p=>p[0]),['kappa','tengu']);
const {j1,j2}=K.state.profiles;
assert.deepEqual(j1.fiesta.retosTV,['ryu','kappa']);
// Los dos jugaron los tres primeros mapas. Cada uno conserva su propio logro.
assert.deepEqual(j2.fiesta.retosTV,['ryu','tengu']);
assert.equal(j1.fiesta.mundosTV.length,11);
assert.equal(j2.fiesta.personajesTV.length,11);
assert(!lista().includes('hakuryu'));
j2.fiesta.hakuryu=1;
assert.deepEqual(lista().sort(),Object.keys(selector.PJ).sort());
assert.equal(lista().length,19);
m.clear();
K.state.profiles={j1:{stamps:[{kind:'fiesta',temple:'kinkakuji'}],fiesta:{top2:[0],pjSeen:['neko','fantasma']}}};
assert.deepEqual(lista().sort(),[...base,'grulla','fenix','neko'].sort());
assert.equal(ruta().siguiente,1);
assert.equal(ruta().abierto(2),false);
assert.equal(ruta().abierto(3),true);
assert.equal(ruta().abierto(4),false);
console.log('Álbum TV · 4 iniciales, 11 tableros, 3 logros y un secreto. Se conservan los descubrimientos de la familia.');
require(path.join(d,'huellas.js'));
const H=G.FZ_HUELLAS;
assert.deepEqual(Object.keys(H.encargo).sort(),Object.keys(selector.PJ).sort());
for(const en of [false,true]){
  global.KFJ={en};
  const tipos=new Set();
  for(const id of Object.keys(selector.PJ)){
    const detalle=H.ficha(id);
    assert.ok(detalle.condicion.includes(en?'+1 coin':'+1 ficha'));
    assert.ok(detalle.condicion.toLowerCase().includes(H.texto(id).slice(3).toLowerCase()));
    assert.ok(detalle.limite.includes('5'));
    tipos.add(detalle.nombre);
  }
  assert.equal(tipos.size,19);
  assert.ok(H.regla().includes('5'));
}
localStorage.kFzVentajas='0';
assert.equal(H.ficha('samurai'),null);
assert.equal(H.texto('samurai'),'');
console.log('Ventajas de viaje · 19 condiciones ES/EN, ayuda al elegir y modo sin ventajas.');
