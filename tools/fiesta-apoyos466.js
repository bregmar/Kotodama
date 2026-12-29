// node tools/fiesta-apoyos466.js · Interrumpir el relevo a mitad de la venia.
// Misma cadena de cadera, pierna y manos usada en la prueba de zancada.
const fs=require('node:fs'),assert=require('node:assert/strict');
global.window=global;global.localStorage={};global.matchMedia=()=>({matches:false});
global.K={games:{}};
require('../vendor/three.js');
require('../fiesta-anim.js');
require('../fiesta-zancada.js');
const T=THREE,G=K.games;
const src=fs.readFileSync(require.resolve('./fiesta-zancada.js'),'utf8');
const montar=new Function('T','zancada','assert',src.slice(src.indexOf('function montar'),src.indexOf('const ids='))+';return montar;')(T,G.FZ_ZANCADA,assert);
const ids='neko kitsune inoshishi komaa komaun kappa ryu grulla fenix tengu kodama raijin zumian geisha samurai monje buda'.split(' ');
let deriva=0,series=0;
for(const id of ids)for(const hz of [30,60,120])for(const lado of [1,-1]){
  const {g,actos,paso,pies,huesos,pv}=montar(id,lado>0?0:-Math.PI/2);
  const vecino=new T.Group();
  vecino.position.set(lado*1.1,0,0);
  const r=G.FZ_ANIM.relevo(id,g,vecino);
  const porte=G.FZ_ANIM.porte(pv.children[0],id,actos);
  const plantas=pies.map(p=>p.getWorldPosition(new T.Vector3()));
  const origen=new T.Quaternion(),q=new T.Quaternion(),v=new T.Vector3();
  const dt=1/hz,activos=[actos.idle];
  actos.idle.w=1;
  for(const fin of [1,.4]){
    let venia=0, carga=0, ultimo=0;
    for(let i=0;i<=2*hz;i++){
      paso.undo();porte.undo();
      for(const [b,p,r] of huesos){
        assert(b.position.equals(p),b.name);
        assert(b.quaternion.equals(r),id+' no soltó '+b.name);
      }
      const gesto=i*dt<=fin?r(i*dt,.3*lado):null;
      const apoyo=paso.tick(dt,activos,0,0,gesto);
      porte.tick(dt,activos,false,gesto,apoyo);
      paso.cruzar();
      if(gesto){
        assert(Number.isFinite(gesto.palmaTurno+gesto.carga+gesto.flexion));
        assert(Math.abs(gesto.palmaTurno)<=1);
        if(/^(geisha|samurai|raijin|tengu|monje|grulla|fenix)$/.test(id))
          assert.equal(gesto.palmaTurno,0);
      }
      if(i===2*hz)assert.equal(apoyo,null,id);
      const peso=apoyo?.carga||0;
      if(i===Math.floor(hz*fin)+1&&fin<1)assert(Math.abs(peso)>0&&Math.abs(peso)<Math.abs(ultimo),id);
      ultimo=peso;carga=Math.max(carga,peso*lado);
      for(const [b,p,r] of huesos){
        assert(b.position.equals(p)&&Math.abs(b.quaternion.length()-1)<1e-5,b.name);
        if(/Hand|Toe/.test(b.name))assert(b.quaternion.equals(r));
        if(b.name==='Spine')venia=Math.max(venia,b.quaternion.angleTo(r));
      }
      for(const [j,pie] of pies.entries()){
        pie.getWorldPosition(v);
        deriva=Math.max(deriva,Math.hypot(v.x-plantas[j].x,v.z-plantas[j].z));
        assert(pie.getWorldQuaternion(q).angleTo(origen)<1e-6,id+' gira la suela');
      }
    }
    assert(carga>.35&&venia>.002,id+' omite el apoyo');
    series++;
  }
}
assert(deriva<.002);
console.log(series+' secuencias, 17 cuerpos, 2 lados, 3 frecuencias, saludo e interrupción. Deslizamiento máximo '+deriva.toFixed(6)+' para una altura de 1,4.');

// Con la misma semilla y la misma mirada, cambiar el pie que carga debe
// invertir el contrapeso de la cola. Al acabar, ambas recuperan el reposo.
const fuente=fs.readFileSync(require.resolve('../caras.js'),'utf8');
const motor={THREE};
new Function('window','localStorage',fuente.replace('const animarPuntas =','const animarPuntas = window.puntas ='))(motor,{});
const pesos=new Float32Array(16);
for(const id of ['neko','kitsune','komaa','komaun','grulla','ryu'])for(const hz of [30,60,120]){
  const lados=[1,-1].map(lado=>{
    const actor=new T.Group(),otro=new T.Group();
    otro.position.x=lado;
    const saluda=G.FZ_ANIM.relevo(id,actor,otro);
    const puntas=motor.puntas('fz:'+id,3);
    return t=>{
      const r=t<1?saluda(t,lado*.3):null;
      const gesto=puntas(1/hz,'idle',r,null,0,null,0,0,null,pesos);
      assert(Number.isFinite(gesto.impulso+gesto.quietud));
      return gesto.impulso;
    };
  });
  let pico=0,delta=0;
  for(let j=0;j<hz*2;j++){
    delta=Math.abs(lados[0](j/hz)-lados[1](j/hz));
    pico=Math.max(delta,pico);
  }
  assert(pico>.33&&delta<.0001,id);
}
console.log('Seis colas con contrapeso según la mano guía. Respuesta y reposo correctos.');
