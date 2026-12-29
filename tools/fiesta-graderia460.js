// node tools/fiesta-graderia460.js
// Contratos del catálogo real y del reloj de retratos. La partida completa
// en Chromium se prueba con tools/fiesta-juegos-cpu.py --reacciones.
'use strict';
const assert=require('node:assert/strict');
const leer=f=>require('node:fs').readFileSync(f,'utf8');
global.K={games:{FZK:{COLS:['#e88','#6ac','#feb','#6ec'],pjCut:id=>id+'.webp'}}};
global.window=global;
global.localStorage={};
global.document={hidden:false,getElementById(){return null},head:{appendChild(){},append(){}},createElement(){return {}}};
const G=K.games,registros={g:'FZ_MINI',e:'FZ_TEAM',d:'FZ_DUEL',s:'FZ_SOLO'};
for(const f of Object.values(registros))G[f]={};
const principal=leer('fiesta.js');
const coche=principal.slice(principal.indexOf('MINI.carritos ='),principal.indexOf('const testReg ='));
new Function('MINI',coche)(G.FZ_MINI);
for(const [,file] of leer('index.html').matchAll(/<script src="(fiesta-(?:minis[^"]*|eq-[^"]*|equipos|solo-yabusame|patio|shuriken|filo|pulso|impulso))\.js"/g)){
  require('../'+file+'.js');
}
const voces=[];
K.VOZ={jugada:(pj,ok)=>voces.push(pj+(ok?'+':'-'))};
let quieto=false,animaciones=0;
global.matchMedia=()=>({matches:quieto});
class Foto{
  constructor(){this.style={setProperty(){}};this.complete=true;this.naturalHeight=128;this.naturalWidth=768;}
  set src(valor){this.url=valor;this.onload?.();}
  get src(){return this.url;}
  animate(){animaciones++;}
}
global.Image=Foto;
document.createElement=()=>new Foto();
function hueco(){
  return {prepend(foto){this.foto=foto;foto.parentNode=this;}};
}
const tradicionales=['patio','sumo','shinkansen','yukigassen','kendama','somen'];
const lienzo=['g:impulso','g:shuriken','e:estrellas','g:pulso','g:filo','s:filo','d:filo'];
const propio=['g:daruma','g:bola','g:carritos','g:caballitos','g:matcha','g:ojos','d:avion','d:hane','d:cuerda','d:otoshi'];
const todos=[];
let total=0,plazas=0;
const reparto=['neko','fenix','tengu','kappa'];
for(const [tipo,registro] of Object.entries(registros)){
  const lista=G[registro];
  assert.equal(Object.keys(lista).length,{g:43,e:8,d:17,s:15}[tipo]);
  for(const [id,juego] of Object.entries(lista)){
    const clave=tipo+':'+id;
    assert.equal(typeof juego.run,'function',clave);
    total++;
    const st={cierresMini:new Set(),upd:[]};
    const pl=reparto.slice(0,tipo==='s'?1:tipo==='d'?2:4).map((pj,i)=>({kind:i?'cpu':'human',c:{pj}}));
    quieto=total%2===0;
    animaciones=voces.length=0;
    G.FZ_GRADERIA(st,juego,pl);
    if(tipo==='g'&&tradicionales.includes(id)){
      assert.equal(st.grada,undefined,'evitar doble marcador en '+clave);
      continue;
    }
    if(!lienzo.includes(clave)&&!propio.includes(clave)&&tipo!=='e'&&tipo!=='s')
      assert(st.grada.etiqueta,clave);
    const api=st.grada;
    assert.equal(api,G.FZ_GESTOS);
    assert.equal(st.upd.length,1);
    for(const [i,p] of pl.entries()){
      plazas++;
      const caja=hueco();
      api.colocar(i,caja);
      const imagen=caja.foto;
      assert(imagen.src.endsWith('/'+p.c.pj+'.webp'));
      const otra=hueco();
      api.colocar(i,otra);assert.equal(otra.foto,imagen);
      api.fase(i,'atento');assert.equal(imagen.style.objectPosition,'20% 50%');
      api.dar(i,'pena');api.fase(i,'reposo');api.dar(i,'atento');
      st.upd[0](0,0);
      assert.equal(imagen.style.objectPosition,'60% 50%');
      st.upd[0](0,1.1);
      assert.equal(imagen.style.objectPosition,'0% 50%');
      api.dar(i,'triunfo');api.dar(i,'triunfo');
      assert.equal(imagen.style.objectPosition,'100% 50%');
    }
    assert.deepEqual(voces,['neko-','neko+'],clave);
    assert.equal(animaciones,quieto?0:pl.length*2);
    if(lienzo.includes(clave)){
      let cuadro=-1,guardado=0;
      const ctx=new Proxy({save(){guardado++;},restore(){guardado--;},drawImage(_,x){cuadro=x/128;}},{get:(o,k)=>o[k]||(()=>{})});
      st.upd[0](0,1.5);
      assert(api.pintar(ctx,0,26,24,32,'#aaa','susto'));
      assert.equal(cuadro,4);
      assert.equal(guardado,0);
    }
    assert.equal(st.cierresMini.size,1);
    for(const cerrar of st.cierresMini)cerrar();
    assert(!G.FZ_GESTOS&&!st.grada);
    todos.push(clave);
  }
}
localStorage.kFzVida='0';
const st={cierresMini:new Set(),upd:[]};
G.FZ_GRADERIA(st,G.FZ_MINI.daruma,[{kind:'human',c:{pj:'neko'}}]);
assert(!st.grada&&!st.upd.length);
console.log(total+' juegos registrados. '+todos.length+' con marcador integrado, '+tradicionales.length+' propios, '+plazas+' plazas verificadas. Reloj, voz humana, movimiento reducido y liberación correctos.');

// Segundo pase con la cabecera real simulada. Los seis juegos con marcador
// propio siguen enviando reacciones aunque no instalen st.grada.
delete localStorage.kFzVida;
class Elemento extends Foto{
  constructor(){
    super();
    this.dataset={};this.children=[];this.classList=new Set();
    this.classList.remove=k=>this.classList.delete(k);
  }
  querySelector(){return null;}
  setAttribute(){}
  append(...nodos){this.children.push(...nodos);}
  insertBefore(nodo){this.append(nodo);nodo.padre=this;}
  remove(){this.padre.children.splice(this.padre.children.indexOf(this),1);}
}
const barra=new Elemento();
document.createElement=()=>new Elemento();
document.getElementById=id=>id==='fzov'?{querySelector:()=>barra}:null;
require('../fiesta-zancada.js');
const personajes='neko kitsune kappa ryu hakuryu komaa komaun tengu inoshishi zumian raijin geisha fenix grulla monje buda samurai kodama'.split(' ');
let eventos=0;
K.VOZ.jugada=(pj,ok,saldo)=>voces.push([pj,ok,saldo]);
for(const [tipo,registro] of Object.entries(registros)){
  for(const [id,juego] of Object.entries(G[registro])){
    const st={upd:[],cierresMini:new Set(),ahorro:true};
    const n=tipo==='s'?1:tipo==='d'?2:4;
    const pl=Array.from({length:n},(_,i)=>({
      kind:i?'cpu':'human',name:'Jugadora '+i,c:{pj:personajes[(i+eventos)%personajes.length]}
    }));
    const mesa={st,pl:[...pl].reverse(),mec:{caracter:pl.map((_,i)=>({saldo:i===n-1?-2:2}))}};
    G._fz=()=>mesa;
    quieto=eventos%2>0;
    G.FZ_GRADERIA(st,juego,pl);
    assert.equal(barra.children.length,1,id);
    const fila=barra.children[0], primero=fila.children[0];
    assert.equal(primero.dataset.pose,'atento');
    assert.equal(primero.children[1].textContent,'J'+n);
    const reloj=dt=>st.upd.forEach(f=>f(0,dt));
    const registrar=[];
    const emitir=pl.map((p,i)=>{
      const dragon=p.c.pj==='hakuryu';
      const modelo={userData:{pc:p.c,[dragon?'mood':'expresionMini']:(m,t)=>registrar.push([i,m,t])}};
      st.primerPlano.modelo(modelo);
      return st.grada?n=>st.grada.dar(i,n):G.FZ_MEDALLON(new Foto(),p.c.pj,p);
    });
    voces.length=0;
    for(const [i,cambiar] of emitir.entries()){
      cambiar('pena');cambiar('pena');
      assert.equal(fila.children[i].dataset.pose,'pena');
      assert.equal(registrar[i][1],'sad');
      eventos++;
    }
    assert.equal(registrar.length,n);
    assert.deepEqual(voces,[[pl[0].c.pj,false,-2]]);
    reloj(0);
    reloj(1.03);
    assert.equal(primero.dataset.pose,'pena');
    emitir[0]('alegria');
    assert.equal(primero.dataset.pose,'triunfo');
    assert.equal(registrar[n][1],'win');
    assert.equal(fila.children[n].children[1].textContent,'¡Volví!');
    assert.equal(fila.children[n].children[0].textContent,pl[0].name);
    assert.deepEqual(voces.at(-1),[pl[0].c.pj,true,-2]);
    reloj(2.1);
    assert.equal(primero.dataset.pose,'reposo');
    assert(!fila.classList.has('hablando'));
    if(st.grada){
      st.grada.marca(0,'9/10');st.grada.marca(0,'10/10');
      assert.equal(primero.children.length,3);assert.equal(primero.children[2].textContent,'10/10');
      st.grada.dar(0,'atento');reloj(.8);
      assert.equal(primero.dataset.pose,'reposo');
    }
    for(const cerrar of st.cierresMini)cerrar();
    assert(!st.primerPlano&&!st.grada&&!G.FZ_GESTOS);
    assert(!barra.children.length);
  }
}
localStorage.kFzPlano='0';
G.FZ_GRADERIA(st,G.FZ_MINI.daruma,[{kind:'human',c:{pj:'neko'}}]);
assert(st.grada&&!st.primerPlano);
for(const cerrar of st.cierresMini)cerrar();
console.log(eventos+' plazas con primer plano. Ahorro, gesto 3D, voz sin duplicar, remontada, marcadores y liberación correctos.');
