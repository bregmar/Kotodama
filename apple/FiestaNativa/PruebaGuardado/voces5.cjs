'use strict';
// Voces de la tele (snd/voces5, tools/voces5, Exportar/voces-tv.py).
// node apple/FiestaNativa/PruebaGuardado/voces5.cjs <carpeta del juego exportado>
// Comprueba cobertura por personaje e idioma, boca precalculada de cada toma sobre el reloj
// de reproducción (dos latencias), silencios, cierre al terminar, pausa e interrupción,
// cambio de idioma y que no suene dos veces seguidas la misma toma si hay alternativas.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),vm=require('node:vm');
global.window=global;global.K={games:{}};global.localStorage={};
global.performance=global.performance||{now:()=>Date.now()};
const dir=path.resolve(process.argv[2]),raiz=path.join(__dirname,'../../..');
let voz=fs.readFileSync(path.join(dir,'voces.js'),'utf8');
assert(voz.includes("snd/voces5/"),'voces-tv.py no se aplicó');
voz=voz.replace('  const say = (k, e, o = {}) => {',
 'globalThis.voz5={tomasTV,prepararBocaTV,envelopes,choose,last,TV5,BANCO5,callar,hablar(v){labios=[v]},hay:()=>labios.length};const say = (k, e, o = {}) => {');
vm.runInThisContext(voz);
const V=global.voz5,PJS=[...K.VOZ.PJS,'kabukimaru'],EV=K.VOZ.EV,NV={objeto:2,goshuin:2};
const EXTRA=['tanuki','presentador'];
let tomas=0,poses=0,silencios=0;
const cobertura=[];
for(const idioma of ['es','en']){
  const base=path.join(raiz,'snd','voces5'+(idioma==='es'?'-es':''));
  for(const pj of [...PJS,...EXTRA]){
    const pide=[...Object.values(V.TV5).flat()];
    if(PJS.includes(pj))for(const e of EV)for(let n=1;n<=(NV[e]||3);n++)pide.push(e+n);
    for(const t of pide)assert(fs.existsSync(path.join(base,pj,t+'.mp3')),idioma+'/'+pj+'/'+t+' falta');
    const mp3=fs.readdirSync(path.join(base,pj)).filter(f=>f.endsWith('.mp3'));
    assert(!fs.readdirSync(path.join(base,pj)).some(f=>f.endsWith('.hecho')),pj+': quedan marcas .hecho');
    cobertura.push(idioma+' '+pj+' '+mp3.length);
    for(const f of mp3){
      const k=idioma+'/'+pj+'/'+f.slice(0,-4),fila=V.tomasTV[k];
      assert(fila,k+' sin boca precalculada (correr Exportar/diccion5.py)');
      const b={duration:fila[0]/1000};
      V.prepararBocaTV(k,b);
      const env=V.envelopes.get(b);assert(env&&env.fin>env.inicio,k);
      const a={state:'running',currentTime:0,outputLatency:tomas%2?.021:.147};
      const len=env.fin-env.inicio,dic={};
      V.hablar({k:pj,a,start:2,offset:env.inicio,env,end:2+len,paso:len,puntos:[0,len],valores:[1,1]});
      a.currentTime=2+a.outputLatency-.01;assert.equal(K.VOZ.mouth(pj),null,k+' abre antes de sonar');
      let pico=0,cerrada=0;
      for(let n=0;n<len;n+=.0167){
        a.currentTime=2+a.outputLatency+n;
        const q=K.VOZ.mouth(pj,dic)??0;
        assert(Number.isFinite(q)&&q>=0&&q<=1,k);pico=Math.max(pico,q);poses++;
        if(q<.06&&n>.15*len&&n<.85*len)cerrada++;
      }
      assert(pico>.12,k+' la boca no abre');
      if(cerrada)silencios++;
      a.currentTime=2+a.outputLatency+len+.01;assert.equal(K.VOZ.mouth(pj),null,k+' no cierra al terminar');
      // Interrumpir: saltar o cambiar de escena (K.VOZ.abandonar) cierra la boca al instante.
      V.hablar({k:pj,a,start:2,offset:env.inicio,env,end:2+len,paso:len,puntos:[0,len],valores:[1,1]});
      a.currentTime=2+a.outputLatency+len/2;K.VOZ.abandonar();assert.equal(V.hay(),0,k+' abandonar');assert.equal(K.VOZ.mouth(pj),null,k+' boca tras saltar');
      // Pausa: el contexto suspendido no mueve la boca.
      V.hablar({k:pj,a,start:2,offset:env.inicio,env,end:2+len,paso:len,puntos:[0,len],valores:[1,1]});
      a.state='suspended';assert(!(K.VOZ.mouth(pj)>0),k+' se mueve en pausa');
      a.state='running';tomas++;
    }
  }
}
// Sin repetir dos tomas iguales seguidas cuando hay alternativas, en los dos idiomas.
let sorteos=0;
for(const idioma of ['es','en']){
  localStorage.kVozLang=idioma;
  for(const pj of PJS)for(const e of [...EV,'hup','visita']){
    let antes=null;
    for(let n=0;n<24;n++){
      const r=V.choose(pj,e,new Set());assert(r,pj+' '+e);
      assert(r.id.startsWith(idioma+'/'),r.id);
      if(antes)assert.notEqual(r.id,antes,idioma+' '+pj+' '+e+' repite '+r.id);
      r.bag.left=r.bag.left.filter(i=>i!==r.take);r.bag.last=r.take;V.last[pj]={e,t:n,id:r.id};
      antes=r.id;sorteos++;
    }
  }
}
// La tirada usa las frases del dado y el turno alterna con el grito propio.
localStorage.kVozLang='es';
const vistas=new Set();for(let n=0;n<30;n++){const r=V.choose('tengu','hup',new Set());vistas.add(r.id);r.bag.last=r.take;r.bag.left=r.bag.left.filter(i=>i!==r.take);}
assert.deepEqual([...vistas].sort(),['es/tengu/tira1','es/tengu/tira2','es/tengu/tira3']);
// Tanuki en el premio: cada toma nueva que pide existe en los dos idiomas.
const premio=fs.readFileSync(path.join(dir,'fiesta-premio.js'),'utf8');
const pedidas=[...new Set([...premio.matchAll(/tv\('([a-z]+\d)'\)/g)].map(m=>m[1]))];
assert(pedidas.length>=6,'Tanuki sin tomas nuevas en el premio');
for(const t of pedidas)for(const c of ['voces5','voces5-es'])assert(fs.existsSync(path.join(raiz,'snd',c,'tanuki',t+'.mp3')),c+'/tanuki/'+t);
console.log(tomas,'tomas ES/EN con boca ·',poses,'muestras ·',silencios,'con pausas internas en que la boca se cierra ·',sorteos,'sorteos sin repetir');
