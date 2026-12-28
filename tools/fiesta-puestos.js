// node tools/fiesta-puestos.js
// Ejecuta las funciones de los puestos con los estados límite del mismo turno.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const bloque = (archivo,desde,hasta,retorno,contexto={})=>{
  const texto=fs.readFileSync(require.resolve('../fiesta-minis'+(archivo==='3'?'3':'-'+archivo)+'.js'),'utf8');
  const a=texto.indexOf(desde), b=texto.indexOf(hasta,a);
  assert(a>=0 && b>a,archivo+' '+desde);
  return vm.runInNewContext(texto.slice(a,b)+'\n'+retorno,contexto);
};

// Un plato por jugador. El rombo solo bloquea rectificaciones.
for(const tarde of [false,true]){
  const p={mon:{userData:{}},side:-1,stun:0,tag:{dataset:{}},result:{}};
  const juego={accepting:true,P:[p],cerrado:tarde,window:{kPause:{}},C:{tone(){}}};
  const elegir=bloque('somen','const choose = (i, side)','const ritmo =','choose',juego);
  juego.window.kPause.paused=true; elegir(0,1); assert.equal(p.side,-1);
  juego.window.kPause.paused=false; p.stun=.1; elegir(0,1); assert.equal(p.side,-1);
  p.stun=0; elegir(0,0); assert.equal(p.side,0);
  elegir(0,1); elegir(0,0);
  assert.equal(p.side,tarde?0:1);
  juego.accepting=false; elegir(0,1); assert.equal(p.side,tarde?0:1);
}

const mover=bloque('nubes','const move = (p, dir)','const off = F.pads2','move',{playing:true});
const nube={lane:1,stun:.3};
assert(!mover(nube,1) && !nube.proximo);
nube.stun=.1;
mover(nube,-1); mover(nube,1); assert.equal(nube.proximo,1);
nube.stun=0; assert(mover(nube,nube.proximo)); assert.equal(nube.lane,2);
assert(!mover(nube,1));

const brotes=[
  {t:1,life:3.3},{t:.9,life:2.5},{t:2.2,life:2.5,flower:true},
  {t:2.4,life:2.5,dead:true},{t:.1,life:1}
];
const verde=bloque('premio','const urgente =','const cursor = dt','urgente',{items:brotes});
assert.equal(verde(),brotes[1]);
brotes[1].dead=true;assert.equal(verde(),brotes[0]);

for(const largo of [.001,.03,.05,.45]){
  const pts=[[.4,.2],[.4+largo,.2]];
  assert.equal(bloque('premio','const trazo=()=>pts','const mv = e','trazo()',{pts}),largo>.035);
}

// Una estación omitida se recupera solo una vez. El recorrido nunca se atasca.
for(const hz of [30,60,120]){
  const ctx={st:{},path:0,laps:1,spd:.72,volver:false,repetir:false,want:1,taken:-1,ok:1,repetido:-1};
  ctx.at=u=>[0,0,u>.745 && u<1.21?1:-1];
  ctx.near=()=>ctx.at(ctx.path)[2];
  const avanzar=bloque('premio','const avanzar = dt => {','const off = X().pads','avanzar',ctx);
  let vueltas=0;
  for(let i=0;i<3*hz;i++){
    const antes=ctx.volver;
    ctx.path=avanzar(1/hz);
    if(!antes && ctx.volver) vueltas++;
  }
  assert.equal(vueltas,1); assert(ctx.path>1.6);
}

// La probabilidad acumulada de intentar una acción no depende del refresco.
{
  const azar = Object.create(Math);
  const niveles = [1,2,3];
  let medida;
  azar.random = () => medida;
  const crear = bloque('3','const pulsoPuesto =','const soloTap =','pulsoPuesto',
    {G:{},cpu:p=>p.nivel,Math:azar});
  assert.equal(crear({pl:[{kind:"human"}],nivel:1}),null);
  const rivales=niveles.map(nivel=>crear({pl:[{kind:"cpu"}],nivel}));
  for(const [i,rival] of rivales.entries()) {
    assert.ok(rival.acierto(.9)<=1 && rival.acierto(.1)>=0);
    if (i>0) {
      assert.ok(rival.acierto(.75)>rivales[i-1].acierto(.75));
      assert.ok(rival.error<rivales[i-1].error);
    }
    for(const hz of [30,60,120]) {
      const p=1-Math.exp(-3*rival.ritmo/hz);
      medida=p-1e-6; assert.ok(rival.intenta(1/hz,3));
      medida=p+1e-6; assert.ok(!rival.intenta(1/hz,3));
      assert.ok(Math.abs(1-(1-p)**hz-(1-Math.exp(-3*rival.ritmo)))<1e-10);
    }
  }
}
console.log('Puestos · CPU, Sōmen, Nube Veloz, Bonsái, Pincel y Cucharón a 30, 60 y 120 Hz correctos.');
