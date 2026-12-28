// node tools/fiesta-equipos-ia.js
// Reproduce los bucles de los cuatro minijuegos con Three, sin DOM, sonido ni GPU.
// Con --trazas se vuelcan las mediciones de nueve semillas (también sobre la
// versión anterior, indicando la raíz de ese árbol después de --trazas).
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const trazas = process.argv[2] === '--trazas';
const raiz = trazas && process.argv[3] || path.join(__dirname,'..');
const leer = nombre => fs.readFileSync(path.join(raiz,nombre+'.js'),'utf8');
global.window = global;
require(path.resolve(raiz,'vendor/three.js'));
const T = THREE, G = {}, K = {games:G}, nada = ()=>{};
const ctx = new Proxy({},{get:()=>()=>({addColorStop:nada})});
const nodo = ()=>({getContext:()=>ctx,style:{},remove:nada,querySelectorAll:()=>[nodo(),nodo()]});
const doc = {createElement:nodo,getElementById:nodo}, win = {THREE:T,matchMedia:()=>({matches:false})};
const azar = Object.create(Math);
let seed;
azar.random = ()=>((seed = Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
for (const n of ['equipos','eq-ninja','eq-kanabo','eq-taue','eq-daruma']) {
  new Function('window','K','document','localStorage','Math',leer('fiesta-'+n))(win,K,doc,{},azar);
}
const src = leer('fiesta');
new Function('G',src.slice(src.indexOf('const LVL = [['),src.indexOf('G.FZK = { localRect')))(G);
const E = G.FZ_EQ;
E.pop = nada;
E.cierre = (st,grupo,ms,terminar)=>{
  const mazo = st.s.getObjectByName('kanabo');
  if (!mazo) return;
  for (let i=0;i<=30;i++) terminar(i*ms/30000);
  const caja = new T.Box3().setFromObject(mazo);
  assert(Math.abs(caja.min.y)<1e-5 && caja.min.x>1.8);
};
E.env = ()=>null;
E.score = ()=>({set:nada,finish:nada,rm:nada});
E.stickPads = ()=>({el:{},btns:{},off:nada,cd:nada,aviso:nada});
G.FZ_DARUMA = ()=>new T.Group();
G.FZK = {img:nada,countdown:nada,turnTo:nada,tone:nada,COLS:['#fa1','#f88','#3fa','#aef'],
  sfx:{fan:nada,coin:nada,jump:nada,bump:nada},makeMon:()=>new T.Group()};
async function partida(nombre,modo,aspecto,nivel,bucle) {
  const st = {
    cam:new T.PerspectiveCamera(45,aspecto,.1,500), camAt:new T.Vector3(), camT:new T.Vector3(), camP:new T.Vector3(),
    glow:null, upd:[], burst:nada, confetti:nada, newScene:()=>new T.Scene(), setScene(s){this.s=s;}
  };
  G.FZM = {clock:()=>({set:nada,rm:nada}),runLoop:bucle};
  const teams = modo==='2v2' ? [[0,1],[2,3]] : modo==='3v1' ? [[0,1,2],[3]] : [[0,1],[2]];
  const pl = teams.flat().map(c=>({name:'J'+c,c,kind:'cpu',lvl:nivel-1}));
  const r = await G.FZ_TEAM[nombre].run({pl,teams,st});
  assert([-1,0,1].includes(r.win) && !st._fzGo);
  assert(!win._njD && !win._kbD && !win._tuD && !win._drD);
  return r;
}
async function comprobar(fps,asp,nivel) {
  const dt = 1/fps;
  // Con la luz quieta ante el pergamino nadie puede atascarse en la recta.
  for (const modo of ['2v1','3v1']) {
    await partida('ninja',modo,asp,nivel,(_,paso)=>{
      const {N,guard} = win._njD;
      guard.cpu = 0;
      guard.z = asp < .9 ? -6.4 : -4.8;
      assert(N.every(p=>p.spd <= (asp<.9 ? 12.6 : 9.4)/7.25 + 1e-8));
      for(let i=1;i<=13*fps;i++) {
        const previo=N.map(p=>p.z);
        const fin=paso(i*dt,dt);
        N.forEach((p,k)=>assert(p.z<=previo[k] && Number.isFinite(p.x)));
        if(fin)return;
      }
      assert.fail('Sin resolución al quedarse el foco sobre la meta');
    });
  }
  // Si el guardia leyera la dirección introducida por el jugador, estos
  // getters lanzarían antes del primer movimiento del jugador.
  await partida('ninja','3v1',asp,nivel,(_,paso)=>{
    const {N,guard}=win._njD;
    assert(guard.spd<=3.65);
    guard.think=0;
    for(const p of N) for(const key of ['ix','iz']) {
      Object.defineProperty(p,key,{
        get:()=>assert.fail('El guardia no puede leer la palanca contraria'),
        set(v){Object.defineProperty(this,key,{value:v,writable:true});},configurable:true
      });
    }
    paso(dt,dt);
  });
  // Al agotarse el tiempo puede haber un expulsado y un salto simultáneos.
  await partida('kanabo','3v1',asp,nivel,(_,paso)=>{
    const {O,P}=win._kbD;
    O.tt=30;
    P[0].y=1; P[0].vy=1;
    P[1].out=true;
    P[1].fly={x:1,y:0,z:0,tx:6,tz:0,t:0,dur:1};
    for(let i=1;i<=Math.ceil(.5*fps);i++)paso(30+i*dt,dt);
    assert(P[1].fly);
    assert.equal(P[0].mon.position.y,0);
    assert.equal(P[0].y,0);
  });
  // Una misma bolsa por la izquierda o por la derecha. Si se invierte el
  // orden de inscripción, el guardián debe conservar la elección.
  for(const orden of [[.62,.12],[.12,.62]]) {
    await partida('mamoru','2v1',asp,nivel,(_,paso)=>{
      const {Gd,bags}=win._drD;
      Gd.cd=2;
      for(const a of orden) bags.push({a,b:new T.Group(),r:2.95,st:'in',react:.01,spin:{x:0,y:0}});
      paso(dt,dt);
      assert.equal(Gd.lock.a,.12);
    });
  }
  await partida('taue','2v2',asp,nivel,(_,paso)=>{
    const {P,own,cnt}=win._tuD;
    assert(P.every(p=>p.spd<=3.1));
    for(let i=1;i<=fps*35;i++){
      const prev=P.map(p=>[p.ix,p.iz]);
      const fin=paso(i*dt,dt);
      P.forEach((p,k)=>{
        assert(Math.hypot(p.ix,p.iz)<=1.00001);
        assert(Math.hypot(p.ix-prev[k][0],p.iz-prev[k][1])<=2*(1-Math.exp(-dt*12))+1e-7);
      });
      if(fin)break;
    }
    for(const equipo of [0,1]) assert.equal(cnt[equipo],own.filter(t=>t===equipo).length);
  });
}
// Tomar una muestra del desplazamiento cada 100 ms. Para evitar contar el
// ruido en reposo, solo se registra una inversión con producto menor a −0,01.
async function medir(nombre,modo,asp,fps,num) {
  seed=num+358;
  const traza=[], hist=[], prev=[];
  let giros=0;
  const r=await partida(nombre,modo,asp,2,(_,paso)=>{
    for(let i=1;i<=fps*60;i++){
      const fin=paso(i/fps,1/fps);
      if(nombre==='taue' && (i-1)%(fps/10)===0) {
        const {P}=win._tuD;
        for(const p of P) {
          const k=p.i;
          if(hist[k]){
            const dx=p.x-hist[k][0], dz=p.z-hist[k][1];
            if(prev[k] && dx*prev[k][0]+dz*prev[k][1]<-.01)giros++;
            prev[k]=[dx,dz];
          }
          hist[k]=[p.x,p.z];
        }
        if(!num && fps===60)traza.push(hist.slice());
      }
      if(fin)return;
    }
    assert.fail('Partida sin cierre');
  });
  return {nombre,modo,asp,fps,num,giros,traza,win:r.win};
}
(async()=>{
  if(process.argv[2]==='--parejas'){
    for (const asp of [1.45,.72]) {
      const contar=async(inicio,n,fps)=>{
        let ganadas=0;
        for(let i=inicio;i<inicio+n;i++){
          if((await medir('ninja','2v1',asp,fps,i)).win===0) ganadas++;
        }
        return ganadas;
      };
      let muestra=0;
      for (const fps of [30,60,120]) muestra+=await contar(0,9,fps);
      console.log(asp,'muestra',muestra,'/27','ajuste',await contar(0,100,60),'/100');
      for (const fps of [30,60,120]) {
        console.log(asp,fps,'Hz, semillas 458 a 507',await contar(100,50,fps),'/50');
      }
    }
    return;
  }
  if(trazas){
    const datos=[];
    for(const nombre of ['taue','ninja','mamoru','kanabo'])
      for(const modo of G.FZ_TEAM[nombre].sz)
        for(const asp of [1.45,.72]) for(const fps of [30,60,120])
          for(let j=0;j<9;j++) datos.push(await medir(nombre,modo,asp,fps,j));
    console.log(JSON.stringify(datos));
    return;
  }
  seed=738;
  for(const fps of [30,60,120]) for(const asp of [1.45,.72]) for(const nivel of [1,2,3]) await comprobar(fps,asp,nivel);
  console.log('126 casos de IA en cuatro juegos, tres dificultades, dos orientaciones y 30, 60 y 120 Hz.');
})().catch(err=>{console.error(err);process.exitCode=1;});
