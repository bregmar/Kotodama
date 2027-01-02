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
const ctx={TextDecoder,TextEncoder,URLSearchParams,atob,btoa,navigator:{language:'es'},performance:{},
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
async function main(){
  await prepara();
  vm.runInContext(js,ctx);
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
  for(const h of programas.values())assert(biblioteca.includes('namespace s'+h+' {'),'Falta '+h);
  console.log(bi,[...vistos].join(', '),programas.size,'programas comprobados');
}
main().catch(e=>{console.error(e);process.exitCode=1});
