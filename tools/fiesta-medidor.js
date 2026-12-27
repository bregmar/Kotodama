// Emula un reloj de navegador y el almacenamiento local sin leer perfiles.
const assert = require('node:assert/strict');
const vm = require('node:vm'), fs = require('node:fs');
const src = fs.readFileSync(require.resolve('../rendimiento.js'), 'utf8');
function abrir(raw = null, bloqueado = false) {
  const events = {}, nodes = {};
  const at = name => nodes[name] ||= { hidden:true, setAttribute() {} };
  let raf, retirado = false;
  const host = {style:{}, attachShadow:()=>({querySelector:at}), remove(){retirado=true;}};
  const memory = {geometries:24,textures:9};
  const st = {r:{info:{memory},domElement:{}}};
  const s = {st, round:16, pl:[{name:'NOMBRE_PRIVADO'}]};
  const ctx = {
    URLSearchParams, location:{search:'?rendimiento=1'},
    document:{createElement:()=>host,body:{append(){}}},
    localStorage:{
      getItem(){if(bloqueado) throw Error(); return raw;},
      setItem(k,v){if(bloqueado) throw Error(); raw=v;},
      removeItem(){raw=null;}
    },
    K:{VER:424,games:{_fz:()=>s}},
    requestAnimationFrame(fn){raf=fn; return 1;},cancelAnimationFrame(){raf=null;},
    addEventListener(name,fn){events[name]=fn;},
    removeEventListener(name,fn){assert.equal(events[name],fn);delete events[name];}
  };
  ctx.window = ctx;
  vm.runInNewContext(src,ctx);
  return {events,at,s,ctx,memory,step:n=>raf(n),rows:()=>JSON.parse(raw),
    cerrar(){
      at('#cerrar').onclick();
      assert(retirado);
      assert.equal(raw,null);
      assert.equal(raf,null);
      assert.equal(Object.keys(events).length,0);
    }};
}
// Sin activación explícita no se consulta el almacenamiento ni se crea interfaz.
vm.runInNewContext(src,{URLSearchParams,location:{search:''}});
const a = abrir();
a.events.webglcontextlost({target:{}});
assert.equal(a.rows(),null);
a.events.webglcontextlost({target:a.s.st.r.domElement});
assert.equal(a.rows()[0][7],1);
a.step(0);
a.step(1000);
a.memory.geometries = 100;
a.memory.textures = 10;
a.step(2000);
a.memory.geometries = 20;
a.memory.textures = 8;
a.ctx.K.games.FZ_CURM = 'nombre_interno';
a.events.error({message:'texto personal'});
a.step(5000);
const datos = a.rows();
assert.deepEqual(datos[0].slice(6),[1,1,'Minijuego',20,8,16,100,10,424]);
assert(!JSON.stringify(datos).includes('NOMBRE_PRIVADO'));
const b = abrir(JSON.stringify(datos));
assert.equal(b.at('aside').hidden,false);
b.cerrar();
datos[0][8] = '=1+1';
assert(abrir(JSON.stringify(datos)).at('aside').hidden);
assert(abrir('{').at('aside').hidden);
a.ctx.document.hidden=true;
a.events.visibilitychange();
a.ctx.document.hidden=false;
a.events.visibilitychange();
a.step(105000);
a.step(106000);
a.events.pagehide();
assert.equal(a.rows()[0][1],6);
a.s.round='=1+1';
for(let i=0;i<=62*60;i++) a.step(107000+i*1000);
a.events.pagehide();
assert.equal(a.rows().length,60);
assert.equal(a.rows().at(-1)[11],'');
assert.equal(a.rows().at(-1)[0],63);
a.cerrar();
const c = abrir(null,true);
c.step(0);
c.step(5000);
assert.match(c.at('#estado').textContent,/Guarda el CSV/);
assert.equal(c.at('#hz').textContent,'0.2 Hz');
c.cerrar();
console.log('Activación, pérdida de WebGL, pausa, datos mínimos, 62 minutos, retirada y modo sin almacenamiento correctos.');
