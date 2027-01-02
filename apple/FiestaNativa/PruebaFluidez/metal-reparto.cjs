// Ensayo opcional desde la raíz. Con el directorio de juego de revisa.sh,
// incluir el paso de portada.py de revisa.sh para el actor de Kabuki.
// Ejecutar python3 apple/FiestaNativa/Exportar/une.py DIR todo.js y después, desde la raíz,
// node apple/FiestaNativa/PruebaFluidez/metal-reparto.cjs DIR 0 todo.js
// Cambiar el grupo entre 0 y 5. No mide FPS. Verifica materiales reales
// antes de compilar con Xcode. Las imágenes y llamadas nativas se simulan.
'use strict';
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {performance}=require('node:perf_hooks');
const lotes=[
  [0,'neko','zumian','kodama','kappa'],
  [2,'inoshishi','komaa','komaun','tengu'],
  [3,'fenix','grulla','monje','geisha'],
  [4,'tanuki','hakuryu','buda','abuelo'],
  [6,'mono','yukata','shafu','kabukimaru'],
  [7,'samurai','raijin','ryu','kitsune']
];
const dir=path.resolve(process.argv[2]), [bi,...equipo]=lotes[Number(process.argv[3])];
const base=path.resolve(__dirname,'..');
const js=fs.readFileSync(process.argv[4],'utf8');
const firmas=new Set(fs.readFileSync(path.join(base,'App/Traducidos.swift'),'utf8').split('"')[1].split(' '));
const biblioteca=fs.readFileSync(path.join(base,'App/Traducidos.metal'),'utf8');
const programas=new Map(), modelos=new Map(), errores=[];
// Activar las operaciones JS equivalentes. Los sustitutos nativos vacíos
// no convierten los pesos normalizados ni las coordenadas de las colas.
const ctx={SINGEO:true,TextDecoder,TextEncoder,URLSearchParams,atob,btoa,navigator:{language:'es'},performance:{},
  console:{log(){},warn(){},error:e=>errores.push(String(e))}};
for(const m of js.matchAll(/\b(n[A-Z][A-Za-z0-9_]+)\(/g))ctx[m[1]]=()=>0;
function firma(s){
  let h=0xcbf29ce484222325n;
  for(const b of Buffer.from(s))h=BigInt.asUintN(64,(h^BigInt(b))*0x100000001b3n);
  return h.toString(36);
}
Object.assign(ctx,{
 nDi:s=>{if(/^RUTA ROTA|^ERROR /.test(s))errores.push(s);},
 nRect:()=>[0,0,960,540],nReloj:()=>performance.now(),nTabla(){},
 nInicio:i=>i?'{}':'es',nImg:()=>[128,128],nMide:(f,s)=>String(s).length*10,
 nLee:(i,x,y,w,h)=>new ArrayBuffer(w*h*4),nCalc:()=>'',
 nProg(id,s){programas.set(id,firma(s));return true;}
});
vm.createContext(ctx);
async function prepara(){
  const lista=equipo.concat(['ual','ual2','ciervo','daibutsu','tanuki']).join(',');
  const d={arguments:[process.cwd(),dir,path.join(dir,'nav.js'),lista],print(){},
    read:f=>fs.readFileSync(f),writeFile:(n,b)=>{if(n.endsWith('.glb'))modelos.set(path.basename(n),b.buffer);},
    atob,btoa,TextDecoder,TextEncoder,URLSearchParams};
  d.load=f=>vm.runInContext(fs.readFileSync(f,'utf8'),d);
  vm.createContext(d);
  await d.load(path.join(base,'Exportar/modelos.js'));
  // El cargador comprueba instanceof ArrayBuffer en su propio contexto.
  const Bytes=vm.runInContext('Uint8Array',ctx);
  ctx.nArchivo=u=>{
    const b=modelos.get(path.basename(u));
    if(b)return new Bytes(new Uint8Array(b)).buffer;
    if(u==='img/fiesta/caras.json')return new Bytes(fs.readFileSync(u)).buffer;
    return null;
  };
}
// Comprueba los personajes cargados por Fiesta, incluidas las variantes
// articuladas a mano. Quitar el reloj del simulador no modifica los activos.
function examinar(g,id){
  const G=ctx.K.games,u=g.userData;
  if(!G.FZ_LATIDOS.reparto[id])return;
  const tick=u.medirPaso||u.tick;
  assert(tick,id+' sin reloj');
  u.viaje=G.FZ_ANIM.viaje(id);
  u.hold=false;u.post=null;u.gaze=0;
  const flota=!G.FZ_DESPLAZA.pie(id)&&id!=='hakuryu';
  u.ride=flota?new ctx.THREE.Group():null;
  const huesos=[],original=g.position.clone();
  let alas=0,inercia=0,alza=0,cadera=0;
  g.traverse(b=>{
    if(b.name?.startsWith('PlumasTV'))alas++;
    if(b.isBone)huesos.push([b,b.scale.clone()]);
    if(id==='tengu'&&b.skeleton){
      const {skinWeight:w,skinIndex:j}=b.geometry.attributes;
      let izquierda=0,derecha=0;
      for(let k=0;k<w.count;k++){
        if(j.getW(k)<24)continue;
        if(j.getW(k)===24)izquierda++;else derecha++;
        assert(Math.abs(w.getX(k)+w.getY(k)+w.getZ(k)+w.getW(k)-1)<.004);
      }
      assert(izquierda>50&&derecha>50);
    }
  });
  if(id==='tengu')assert.equal(alas,2);
  else if(!['kabukimaru','hakuryu','buda'].includes(id))
    assert.ok(g.getObjectByName('ImpulsoTV_'+id),id+' sin articulación');
  if(id==='neko')assert.ok(g.getObjectByName('Suzu'));

  for(const hz of [20,30,60]){
    for(let i=0;i<hz*3;i++){
      const t=i/hz,v=Math.max(0,Math.min(1,t*4,4*(2-t)));
      if(t<2)u.viaje?.paso(v,t<.25?4*v*(1-v):0,t>1.75?4*v*(1-v):0,.18*Math.sin(4*t));
      if(i===2*hz)u.viaje?.plantar();
      const a=.85+.31*Math.sin(4*t);
      g.rotation.y=a;g.position.x+=v*3*Math.sin(a)/hz;g.position.z+=v*3*Math.cos(a)/hz;
      const x=g.position.x,z=g.position.z;
      tick(1/hz);
      assert.equal(x,g.position.x);assert.equal(z,g.position.z);
      const l=u.latidoTV;
      assert(l,id+' sin pulso');
      inercia=Math.max(inercia,Math.abs(l.pecho));
      alza=Math.max(alza,Math.abs(l.flex));
      cadera=Math.max(cadera,Math.abs(l.cadera));
      assert(Math.abs(l.banco)<.08&&Math.abs(l.pecho)<.26&&Math.abs(l.flex)<.10,id);
      for(const [b,escala] of huesos){
        assert(b.scale.distanceToSquared(escala)<1e-6,id+' escala '+b.name);
        assert(Math.abs(b.quaternion.lengthSq()-1)<.001,id+' giro '+b.name);
      }
    }
  }
  assert(inercia>.004,id+' sin impulso');
  if(id==='tengu'||id==='grulla'||id==='fenix')assert(alza>.04,id+' sin sustentación');
  if(id==='zumian'||id==='inoshishi')assert(cadera>.006,id+' sin transferencia de peso');
  console.log(id,huesos.length,'huesos · pecho, vuelo, cadera',...[inercia,alza,cadera].map(x=>x.toFixed(3)));
  // La altura se recorre sin estirar la malla. El trazo sale de la mano
  // más alta o del hocico del dragón articulado y acaba bajo el dado.
  const die={position:original.clone()};
  die.position.y+=3.6;
  u.ride=null;
  for(const hz of [20,30,60]){
    g.position.copy(original);
    const puno=u.golpe?.(0);
    const prepara=puno?.227:.178;
    const n=Math.ceil(hz*(prepara+.19));
    for(let i=0;i<=n;i++){
      const t=(prepara+.19)*i/n,k=Math.max(0,(t-prepara)/.19);
      if(u.flyer){
        u.punteriaTV=Math.min(1,t/prepara);
        u.ataqueTV=k*(2-k);
      }
      if(puno)u.golpe(t<.227?.3*t/.227:.30+.25*k);
      g.position.y=original.y+(u.flyer?.64*k*(2-k):(2.86-(u.h||1.42))*k*(1.45-.45*k));
      tick(1/hz);
      for(const [b,escala] of huesos){
        assert(b.scale.distanceToSquared(escala)<1e-6,id+' escala al golpear '+b.name);
        assert(Math.abs(b.quaternion.lengthSq()-1)<.001,id+' flexión '+b.name);
      }
    }
    g.updateMatrixWorld(true);
    const p=G.FZ_CRONICA_TV.puno(g,ctx.THREE,die);
    assert(p&&Math.abs(die.position.y-p.y-.54)<.001,id+' sin contacto');
    const dif=p.distanceTo(u.nudillosTV.a);
    assert(dif<1.65,id+' contacto lejano '+dif);
    if(puno)u.golpe();
    delete u.punteriaTV;delete u.ataqueTV;
  }
  g.position.copy(original);
}
// Las curvas de todos los mp3 se prueban en voces5.cjs. Falta comprobar
// que el reloj llegue a cada cara real y mueva su mandíbula, también al
// silenciar la toma. Se usa el mismo reloj que lee performance.now().
function pruebaBoca(g,id) {
  const u=g.userData, K=ctx.K;
  if(!K.games.FZ_LATIDOS.reparto[id])return;
  const tick=u.medirPaso||u.tick, antes=K.VOZ.mouth;
  let consultas=0, nivel=0;
  K.VOZ.mouth=(k,d)=>{
    if(k!==id)return null;
    consultas++;
    if(d)Object.assign(d,{aire:0,acento:0,redondeo:0,cierre:0});
    return nivel;
  };
  const mallas=[];
  g.traverse(o=>{
    const base=o.geometry?.userData.caraM;
    if(base!=null && o.morphTargetInfluences && o.geometry.morphAttributes.position?.[base+7])
      mallas.push([o,base]);
  });
  const valor=i=>Math.max(0,...mallas.map(([o,b])=>o.morphTargetInfluences[b+i]));
  try{
    for(const hz of [20,30,60]){
      const tramo=v=>{
        nivel=v;
        for(let i=0;i<Math.ceil(hz*.24);i++){ctx.AHORA+=1000/hz;tick(1/hz)}
        return [valor(7),valor(6)];
      };
      const [baja,junta]=tramo(0),[sube,libre]=tramo(.94),[fin]=tramo(0);
      assert(consultas>0,id+' sin lectura de voz');
      consultas=0;
      // Dos personajes tienen articulaciones propias en lugar de morphs.
      if(id==='hakuryu'||id==='kabukimaru')continue;
      assert(mallas.length && sube>.4 && sube<=1 && baja<.04 && fin<.04,id+' mandíbula '+[baja,sube,fin]);
      if(['neko','raijin','komaa','zumian'].includes(id))
        assert(junta>.3 && junta<=1 && junta>libre+.15,id+' labios '+[junta,libre]);
    }
    console.log('Voz y silencio',id,'a 20, 30 y 60 Hz');
  }finally{K.VOZ.mouth=antes}
}

async function main(){
  await prepara();
  // Exponer el reloj ya usado por el motor sólo en este ensayo en memoria.
  const medible=js.replace("go('idle', 0, Math.random() * 3);","g.userData.medirPaso=A.tick;go('idle', 0, .125);")
      .replace('    let seen = 0, last = 0, run = false;', '    g.userData.medirPaso=tick;let seen = 0, last = 0, run = false;');
  vm.runInContext(medible,ctx);
  const recorrido=fs.readFileSync(path.join(__dirname,'recorrido.js'),'utf8')
    .replace("['samurai','raijin','ryu','kitsune']",JSON.stringify(equipo))
    .replace('bi = TABLERO','bi = '+bi);
  vm.runInContext(recorrido,ctx);
  for(let f=0;f<360;f++){
    await new Promise(setImmediate);
    ctx.cuadro(1/30);
    if(f>=140&&!ctx.CARGANDO&&programas.size)break;
  }
  assert.deepEqual(errores,[]);
  const vistos=new Set();
  for(const p of ctx.K.games._fz().pl){
    assert(p.obj?.userData.act,'Falta el modelo de '+p.c.pj);
    p.obj.traverse(o=>{
      const m=o.material;
      if(!m||!ctx.VIR.has(m))return;
      for(const w of Object.values(ctx.VIR.get(m))){
        if(!w.prog_)continue;
        const h=firma(w.prog_.src), mezcla=m.blending===2?2:m.transparent?1:0;
        assert(firmas.has(h+'-'+mezcla),p.c.pj+' sin preparar '+h+'-'+mezcla);
        vistos.add(p.c.pj);
      }
    });
  }
  assert.deepEqual(vistos,new Set(equipo));
  for(const p of ctx.K.games._fz().pl)examinar(p.obj,p.c.pj);
  for(const p of ctx.K.games._fz().pl)pruebaBoca(p.obj,p.c.pj);
  for(const h of programas.values())assert(biblioteca.includes('namespace s'+h+' {'),'Falta '+h);
  console.log(bi,[...vistos].join(', '),programas.size,'programas comprobados');
}
main().catch(e=>{console.error(e);process.exitCode=1});
