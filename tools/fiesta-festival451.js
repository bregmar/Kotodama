// node tools/fiesta-festival451.js
// Ejecutar las reglas del juego sin añadir exportaciones al navegador.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const cargar = (archivo,desde,hasta,reglas,ambiente={}) => {
  const f = fs.readFileSync(require.resolve('../fiesta-minis-'+archivo+'.js'),'utf8');
  const a = f.indexOf(desde), b = f.indexOf(hasta,a);
  assert(a >= 0 && b > a,archivo+' · '+desde);
  return vm.runInNewContext(f.slice(a,b)+'\n({'+reglas+'})',ambiente);
};

// Cada blanco de papel se alcanza en ambos sentidos y el centro es jugable a 30 Hz.
{
  const {rumboPapel,valorPapel,cargaPapel} = cargar('vs','const rumboPapel','const paperScore',
    'rumboPapel,valorPapel,cargaPapel');
  assert.deepEqual([0,.3,.7,1.1,1.6].map(valorPapel),[5,3,2,1,0]);
  for (let r=0; r<3; r++) for (const semilla of [0,.5,1]) {
    const meta = rumboPapel(r,semilla);
    if (r) assert(meta > rumboPapel(r-1,1));
    for (const hz of [30,60,120]) {
      const p = {ph:0,pow:0};
      const centro = [0,0];
      for (let k=0;k<5*hz;k++) {
        cargaPapel(p,1/hz,meta);
        assert(p.pow>=0 && p.pow<=1);
        if (valorPapel(Math.abs(meta-p.pow)*16)===5) centro[+(p.ph>1)]++;
      }
      assert(centro.every(k=>k/hz>=.16));
    }
  }
}

// En las tres trayectorias de Hanetsuki se devuelve en el mismo punto.
{
  const {arcoVolante} = cargar('hane','const arcoVolante','DUEL.hane','arcoVolante');
  for (let r=0;r<=24;r++) {
    assert.equal(arcoVolante(r,0),0);
    assert(Math.abs(arcoVolante(r,1))<1e-8);
  }
  assert(arcoVolante(4,.5)<arcoVolante(1,.5) && arcoVolante(8,.5)>arcoVolante(1,.5));
}
// Banderas. Un cuadro de diferencia a 30 Hz da igualdad en cualquier orden.
{
  const {comparteBandera} = cargar('hata','const comparteBandera','DUEL.hata','comparteBandera');
  for (const signo of [-1,1]) {
    assert(comparteBandera(30,30+signo/30));
    assert(!comparteBandera(30,30+signo*.05));
  }
}
// El repertorio de molinetes tiene un giro de cuatro rumbos y una repetición explícita.
{
  const {figurasViento} = cargar('vs2','const figurasViento','DUEL.kaze','figurasViento');
  for (let n=0;n<8;n++) {
    let i=0;
    const secuencia = figurasViento(()=>i++ ? n%2 : Math.floor(n/2)/4);
    assert.deepEqual(Array.from(secuencia,r=>r.length),[3,4,4,5,5]);
    assert(secuencia.flat().every(d=>d>=0 && d<4));
    assert.equal(secuencia[2][0],secuencia[2][1]);
    assert.equal(new Set(secuencia[3]).size,4);
  }
}
// Trompos. Distinguir el regreso del riesgo de caída. No quitar giro en reposo.
{
  const {riesgoTrompo,choqueTrompo} = cargar('vs','const riesgoTrompo','DUEL.koma','riesgoTrompo,choqueTrompo');
  const a={x:1.9,z:0,vx:1,vz:0,spin:.8}, b={spin:.5};
  assert(riesgoTrompo(a,2.6)); a.vx=-1; assert(!riesgoTrompo(a,2.6));
  choqueTrompo(a,b,0); assert.equal(a.spin,.8); assert.equal(b.spin,.5);
  choqueTrompo(a,b,3); assert(.8-a.spin < .5-b.spin);
}
// Máscaras. El amuleto protege un punto y la pérdida nunca deja deuda.
{
  const {pierdeOni,avisoRacha} = cargar('vs','const pierdeOni','const hit =','pierdeOni,avisoRacha');
  assert.equal(pierdeOni({pts:0,limpias:1}),0);
  assert.equal(pierdeOni({pts:4,limpias:2}),2);
  assert.equal(pierdeOni({pts:4,limpias:3}),1);
  assert.match(avisoRacha({pts:4,limpias:3}),/Amuleto/);
}
// La pista de Maneki responde al rasgo que cambió incluso en desempate.
{
  const {detalleManeki} = cargar('vs2','const detalleManeki','DUEL.maneki','detalleManeki');
  assert.equal(detalleManeki({paw:0},{paw:-1}),'la pata');
  assert.equal(detalleManeki({paw:0,eye:0},{paw:0,eye:1}),'los ojos');
}
// Mano todavía visible protege a Tanuki. El amago acaba antes del acierto.
{
  const {riesgo,carreraMazo,margenMochi} = cargar('mochi','const riesgo =','const diametroMeta',
    'riesgo,carreraMazo,margenMochi');
  assert(riesgo({ph:'ring',hin:0,hv:.4}));
  assert(!riesgo({ph:'ring',hin:0,hv:.1}));
  assert(carreraMazo(1,true)<.4 && carreraMazo(1,false)===1);
  for (const t of [0,.5,1]) {
    const rd=(1.05-.4*t)*.85, win=.17-.05*t;
    assert(margenMochi(rd,win,1)<=rd-win-.139);
  }
}
// Bola. No perseguir premios del próximo desprendimiento ni empujar rivales caídos.
{
  const {planBola} = cargar('bola','const planBola','MINI.bola =','planBola');
  const ficha=(x,alive)=>({g:{position:{x,z:0}},alive});
  const p=ficha(3,true), rival=ficha(1,true), P=[p,ficha(3.5,false),rival];
  const segura={x:1,z:0,y:1,gy:1}, exterior={...segura,x:5.1};
  const plan=planBola(p,P,[exterior,segura],5.2);
  assert.equal(plan.rival,rival); assert.equal(plan.premio,segura);
  p.pw='big'; assert.equal(planBola(p,P,[segura],7).premio,null);
}
// Campana. Al acabar solo se resuelven los golpes ya armados.
{
  const {desfaseGong,cerrarGong} = cargar('gong','const desfaseGong','MINI.campana','desfaseGong,cerrarGong');
  const p={armed:true,skill:.8,win:.6};
  assert(!cerrarGong(30,30,[p])); p.armed=false; assert(cerrarGong(30,30,[p]));
  const t=[.1,.7,.9].map(v=>Math.abs(desfaseGong(p,v,.72)));
  assert(t[0]<.38*p.win && t[1]>.38*p.win && t[1]<p.win && t[2]>p.win);
}
// Cuenco. Un cruce por pasada, pendiente suave y seis pétalos para doce movimientos.
{
  const {cucharaMatcha} = cargar('matcha','const cucharaMatcha','const sakuraMatcha','cucharaMatcha',{PI:Math.PI});
  for(let vuelta=0;vuelta<4;vuelta++) {
    const posicion = u=>cucharaMatcha((vuelta+u)*1.65,.76);
    assert.equal(posicion(.5).pasada,vuelta);
    assert(Math.abs(posicion(.5).dx)<1e-8);
    assert(posicion(.05).dx*posicion(.95).dx<0);
  }
}
// La marca del tren es la misma a baja frecuencia y justo al abrir el freno.
{
  const {esperaFreno,cruzarMarca,marcaFreno,scores,OPEN,CLOSE} =
    cargar('shinkansen','const OPEN =','const cab =','esperaFreno,cruzarMarca,marcaFreno,scores,OPEN,CLOSE');
  assert(esperaFreno(OPEN-.04) && !esperaFreno(OPEN-.1));
  assert.deepEqual([-CLOSE,0,CLOSE].map(marcaFreno),[0,50,100]);
  for (const hz of [20,30,60,120]) {
    const t=.25+1/hz, p={x:t*30-30,v:30};
    assert(cruzarMarca(p,{t},.25,15,.27)); assert.equal(scores(p.target),5);
    assert.equal(p.needle,.25);
    assert(!cruzarMarca(p,{t},.24,15,.27));
  }
}
// Sumo. Con palanca en reposo esquivar hacia el lado libre o el centro.
{
  const {huecoSumo,ventajaSumo} = cargar('sumo','const huecoSumo','MINI.sumo =','huecoSumo,ventajaSumo',{R:4.2});
  const ficha=(x,z)=>({mon:{position:{x,z}},alive:true});
  const p=ficha(0,0), q=ficha(0,1.5), tercero=ficha(-1.85,0), P=[p,q,tercero];
  assert(huecoSumo(p,q,P)[0]>0); p.alive=false; assert.equal(ventajaSumo(P),1.5);
  const borde=ficha(3.9,0);
  assert(huecoSumo(borde,p,[borde,p])[0]<0);
}
console.log('Festival · Reglas de ocho duelos y cinco juegos de grupo correctas.');
