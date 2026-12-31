'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
global.K={games:{}};global.window=global;
const dir=path.resolve(process.argv[2]);
for(const f of ['fiesta-arcade','fiesta-arcade-juegos'])require(path.join(dir,f+'.js'));
const R=K.games.FZ_ARCADE;
const avanzar=(a,n,b={})=>{
  for(let i=0;i<n;i++)a.avanzar(1/60,[{clasico:true,...b},{clasico:true}]);
};
for(const id of ['cometa','astros']){
  const nueva=()=>R.simular(id,[{},{}],41);
  const a=nueva(),q=a.p[0],x=q.x,y=q.y;
  avanzar(a,15,{x:1});assert(q.ang>1&&q.ang<1.04);
  avanzar(a,15,{x:-1});assert(Math.abs(q.ang)<1e-6);
  avanzar(a,4,{y:1});assert.equal(q.x,x);assert.equal(q.y,y);
  avanzar(a,1,{motor:true});const v=q.vx;
  avanzar(a,20,{motor:true});assert(v>0&&q.vx>v&&q.vx<88&&q.x>x);
  assert.equal(a.tiros.length,0);
  const velocidad=q.vx,antes=q.x;
  avanzar(a,10);assert(q.vx<velocidad&&q.vx>0&&q.x>antes);
  const b=nueva();avanzar(b,1,{a:true});
  assert.equal(b.tiros.length,1);assert.equal(b.p[0].x,x);
  assert.equal(b.tiros[0].vy,0);assert(b.tiros[0].vx>0);
  avanzar(b,19,{motor:true,x:1,a:true});assert(b.tiros.length>=2);
  assert(b.p[0].x>x&&b.p[0].y>y);assert(b.tiros[1].vy>100);
  const c=nueva();avanzar(c,63,{clasico:false,x:0,y:-1,a:true});
  assert(c.p[0].y<y);assert(c.tiros.length>0);
  const d=nueva();d.p[0].ang=Math.PI;
  avanzar(d,65,{a:true});assert.equal(d.p[0].ang,Math.PI);
  assert(!d.p[0].enMira);assert(d.tiros.every(t=>t.vx<0));
  const e=nueva();e.p[0].ang=Math.PI;
  avanzar(e,64,{clasico:false,a:true});
  assert.equal(e.p[0].ang,Math.PI);assert(!e.p[0].enMira);
  avanzar(e,1,{clasico:false,x:1});assert(Math.abs(e.p[0].ang-Math.PI)<.068);
  const f=nueva();f.p[0].y=91;f.piedras.splice(0);
  avanzar(f,1,{a:true});avanzar(f,40);
  assert.equal(f.tiros.length,id==='astros'?0:1);
  for(const n of [2,3,4])for(let semilla=0;semilla<12;semilla++){
    const a=R.simular(id,Array.from({length:n},(_,i)=>({kind:'cpu',lvl:i%3})),semilla);
    const activos=new Set();
    for(let f=0;!a.fin&&f<2000;f++){
      a.avanzar(1/60,[]);
      for(const j of a.p){
        assert(Number.isFinite(j.ang)&&j.x>=9&&j.x<=311&&j.y>=9&&j.y<=179);
        if(j.motor)activos.add(j.i);
      }
    }
    assert(a.fin);assert.equal(activos.size,n);assert(a.p.some(j=>j.puntos>0));
  }
}
// Probar entrada y botones reales del archivo que irá en la app, no una copia.
const sala=fs.readFileSync(path.join(dir,'fiesta-arcade-sala.js'),'utf8');
const bloque=(a,b)=>sala.slice(sala.indexOf(a),sala.indexOf(b,sala.indexOf(a)));
const piloto=new Function('G','id',bloque('const eje=x','function controlTactil')+
  bloque('const navesTV=','function etiquetasVuelo')+
  'return [g=>{const e=entrada(g);ajustarVuelo(g,0,e);return e},sencillo]')({GP:{famOf:g=>g.id}},'astros');
const pad={id:'xb',buttons:[],axes:[1,-1]};
pad.buttons[2]={pressed:true};
assert.deepEqual(piloto[0](pad),{x:1,y:0,a:false,motor:true,clasico:true});
pad.buttons[0]={value:.8};assert(piloto[0](pad).a&&piloto[0](pad).motor);
pad.id='sr';assert(!piloto[0](pad).clasico);assert.equal(piloto[0](pad).y,-1);
pad.id='ps';piloto[1].add(0);assert(!piloto[0](pad).motor&&piloto[0](pad).a);
console.log('Pilotaje · giro, inercia, mando, tiro simultáneo, ayuda y 72 partidas de 2 a 4 jugadores correctas');
