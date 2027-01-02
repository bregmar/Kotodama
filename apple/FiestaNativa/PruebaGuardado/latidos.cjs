// Ejecutar con el directorio de juego de tvOS exportado. Se usan los mismos
// elementos, temporizadores, eventos y objetos Image de la aplicación.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const leer=f=>fs.readFileSync(path.join(process.argv[2],f+'.js'),'utf8');
const h=vm.createContext({TextDecoder,TextEncoder,URL,URLSearchParams,nDi(){},nImg:()=>[1152,192]});
const usa=s=>vm.runInContext(s,h);
for(const f of ['libera','nav','dom'])usa(leer(f));
usa(`var K={games:{GP:{playerOf:k=>k,famOf:g=>g.fam},FZK:{COLS:['red','blue']},FZ_GPSVG:{pos:()=>'<svg/>'}},
  sfx:{tap(){},select(){}}}, kPause={paused:false};
LIBERA.mira=()=>{};
document.body.innerHTML='<div id="fzov"><div class="fz-top"><div id="fzround"></div></div></div>';
`);
usa(leer('latidos'));
usa(leer('apuesta'));
const G=h.K.games, vida=G.FZ_LATIDOS;
function reloj(t){
  const fin=h.AHORA+t;
  while(h.TMO.length){
    h.TMO.sort((a,b)=>a.t-b.t);
    if(h.TMO[0].t>fin)break;
    const a=h.TMO.shift();
    h.AHORA=a.t;a.f(...a.a);
  }
  h.AHORA=fin;
}
let mandos;
function abrir(fams=['ns','ps'],fichas=30,opciones={}){
  mandos=fams.map((fam,index)=>({fam,id:fam,index,buttons:Array.from({length:18},()=>({pressed:false}))}));
  h.navigator.getGamepads=()=>mandos;
  return G.FZ_APUESTA({duo:[0,1],humano:()=>true,col:i=>['red','blue'][i],fichas:()=>fichas,nombre:i=>'H'+i,cara:()=>'',...opciones});
}
function tocar(i,b,presion=true){
  mandos[i].buttons[b].pressed=presion;
  G.GP_SEL(mandos[i],i,h.AHORA);
}
async function duelos(){
  const res=async(p,a,b)=>{assert.deepEqual(Array.from(await p),[a,b]);assert(!h.document.querySelector('.ap-ov'))};
  let p=abrir();
  assert.equal(h.document.querySelectorAll('.ap-opciones .ap-v').length,8);
  const espera=()=>{
    assert(h.document.querySelector('.ap-monedas'));
    assert(!h.document.querySelector('.ap-tiempo'));
    assert.equal(h.document.querySelectorAll('.ap-c.ya').length,0);
  };
  // Nadie responde durante un minuto. Ambos siguen pudiendo elegir.
  reloj(60000);espera();
  tocar(0,0,false);tocar(1,0,false);tocar(0,0);tocar(1,0);
  reloj(950);await res(p,15,20);
  p=abrir();tocar(0,0);tocar(1,2,false);reloj(600);
  tocar(0,0);tocar(1,2);reloj(60000);
  assert.equal(h.document.querySelectorAll('.ap-c.ya').length,1);
  tocar(0,0,false);tocar(0,3);reloj(950);await res(p,5,5);
  p=abrir();tocar(0,0,false);tocar(1,2,false);
  h.kPause.paused=true;reloj(13000);tocar(0,0);h.kPause.paused=false;
  reloj(600);tocar(0,0);tocar(1,0);reloj(12300);
  tocar(0,0,false);tocar(0,2);reloj(950);await res(p,10,20);
  for(const [fam,valores] of [['ns',[15,20,10,5]],['xb',[20,15,5,10]],['ps',[20,15,5,10]],['sr',[10,20,5,15]]]){
    for(let n=0;n<4;n++){
      p=abrir([fam]);
      const b=(fam==='sr'?12:0)+n;
      tocar(0,b,false);reloj(505);tocar(0,b);reloj(600);tocar(0,b);
      tocar(0,b,false);tocar(0,b);reloj(950);
      await res(p,valores[n],valores[n]);
    }
  }
  p=abrir(['ns']);tocar(0,3,false);reloj(700);tocar(0,3);reloj(65000);
  assert.equal(h.document.querySelectorAll('.ap-c.ya').length,1);
  tocar(0,3,false);tocar(0,2);reloj(950);await res(p,5,10);
  p=abrir(['ns','ps'],4);await res(p,0,0);
  p=abrir(['ns'],30,{fichas:j=>j?4:50});await res(p,0,0);
  // El saldo justo permite elegir 5. Intentar una opción gris no confirma.
  p=abrir(['ns','ps'],5);tocar(0,0,false);tocar(1,2,false);
  reloj(12000);tocar(0,0);reloj(13000);espera();
  tocar(0,0,false);tocar(0,3);tocar(1,2);reloj(950);await res(p,5,5);
  // La CPU ya escogió. Se conserva su elección aunque el humano pierda
  // la conexión y vuelva con el botón pulsado.
  p=abrir(['ns'],30,{humano:j=>!j,compu:async()=>10});
  reloj(2000);await new Promise(setImmediate);
  const mando=mandos.pop();reloj(45000);
  assert.equal(h.document.querySelector('.c0 .ap-e').textContent,'Conecta un mando');
  mandos.push(mando);tocar(0,1);reloj(1000);
  assert.equal(h.document.querySelectorAll('.ap-c.ya').length,1);
  tocar(0,1,false);tocar(0,1);reloj(950);await res(p,20,10);
  p=abrir();h.document.querySelector('.ap-ov').remove();reloj(600);
  assert.equal(await p,null);assert.equal(h.TMO.length,0);
  // La misma interfaz en Rivalidad legendaria conserva el límite de signos.
  p=abrir(['ns','ps'],0,{signos:['a','b','c'].map(n=>({n,svg:''}))});
  assert(h.document.querySelector('.ap-tiempo'));
  reloj(13000);const signos=await p;
  assert.equal(signos.length,2);assert(signos.every(n=>[1,2,3].includes(n)));
  assert.equal(h.TMO.length,0);
  const fuente=leer('fiesta');
  assert(fuente.includes('stake = Math.min(b1, b2, p.f, q.f)'));
  assert(fuente.includes('if (stake) { await sleep(600); await flowF(l, w, stake); }'));
  console.log('Duelos TV · espera sin límite, reconexión, pausa, falta de fichas, signos y las 16 combinaciones de mando compartido.');
}
async function flujo() {
 const fuente=leer('fiesta');
 // Ejecutar la casilla de la exportación. Sustituir sólo presentación,
 // transferencia y resultado para poder repetir todos los casos.
 usa(`const G=K.games; G.FZ_DUEL={juego:{}};
   var S,log,partida,trans;
   const img=()=>"ok",esc=String,COLS=["red","blue"],ask=async()=>0,
     human=j=>S.pl[j].humano,banner=async x=>log.push(x),
     focus=()=>{},act=()=>{},hud=()=>{},sleep=async()=>{},
     flowF=async(a,b,c)=>{S.pl[a].f-=c; S.pl[b].f+=c;trans++},
     cpuLv=()=>1,ri=()=>0,pickSub=()=>G.FZ_DUEL.juego,playSub=async()=>partida;
   ${fuente.slice(fuente.indexOf('const empateDuelo ='),fuente.indexOf('const playSub ='))}
   ${fuente.slice(fuente.indexOf('const vsSpace ='),fuente.indexOf('const PRZ ='))}
   this.duelo=vsSpace;`);
 let cuenta=0;
 for (let cpu of [false,true])for (let a of [-1,0,1,2,3])for(let b of (cpu?[-1]:[-1,0,1,2,3]))for (let ord of [[1,0],[0,1],Object.assign([0,1],{sc:[3,3]}),[]])for (let ingles of [true,false]){
   h.S={pl:[{name:"A",humano:true,f:30},{name:"B",humano:!cpu,f:28}]};h.log=[];h.trans=0;h.partida=ord;h.KFJ={en:ingles};
   mandos=(cpu?['ns']:['ns','ps']).map((fam,index)=>({fam,id:fam,index,buttons:Array.from({length:18},()=>({pressed:false}))}));
   h.navigator.getGamepads=()=>mandos;
   const p=h.duelo(0);
   await new Promise(r=>setImmediate(r));
   tocar(0,0,false);if(!cpu)tocar(1,0,false);
   reloj(650);
   if(a>=0)tocar(0,a);if(!cpu&&b>=0)tocar(1,b);
   reloj(1600);await new Promise(r=>setImmediate(r));reloj(36000);
   if(a<0||(!cpu&&b<0)){
     assert(h.document.querySelector('.ap-monedas'));
     assert.equal(h.trans,0);
     if(a<0)tocar(0,3);
     if(!cpu&&b<0)tocar(1,3);
     reloj(1050);
   }
   await p;
   const ap=Math.min(a<0?5:[15,20,10,5][a],cpu?5:b<0?10:[20,15,5,10][b]);
   assert.equal(h.trans,ap&&!ord.sc&&ord.length?1:0);
   assert(!h.log.some(v=>v.includes(ingles?'Friendly duel':'Duelo amistoso')));
   const esperado=h.trans?ap*(ord[0]? -1:1):0;
   assert.equal(h.S.pl[0].f,30+esperado);assert.equal(h.S.pl[1].f,28-esperado);
   assert.equal(h.TMO.length,0);assert.equal(h.document.querySelectorAll('.ap-ov').length,0);cuenta++;
 }
 for(const ingles of [true,false]){
   h.KFJ={en:ingles}; h.trans=0; h.log=[];h.partida=[1,0];
   h.S={pl:[{name:"A",humano:true,f:30},{name:"B",humano:false,f:4}]};
   await h.duelo(0);
   assert(h.log.some(v=>v.includes(ingles?'5 coins':'5 fichas')));
   assert.equal(h.trans,0);
   assert.equal(h.S.pl[0].f,30);assert.equal(h.S.pl[1].f,4);
   assert(!h.document.querySelector('.ap-ov'));
 }
 console.log('Casilla VS, panel, respuesta, resolución y saldo final en ES/EN:',cuenta,'casos correctos.');
}
async function gestos(){
  const actores=Object.keys(vida.reparto);
  assert.equal(actores.length,19);
  let cuadros=0;
  for(const pj of actores)for(const hz of [15,30,60]){
    const actor={userData:{pj}};
    const tick=(paso=false,vy=0)=>vida.cuadro(actor,1/hz,!paso,paso,1,4,vy,false);
    for(const gesto of ['pena','triunfo','susto','escucha','pierde']){
      vida.decir(actor,gesto);
      let cierre=0,brillo=0;
      for(let i=0;i<3*hz;i++){
        const a=tick();
        assert(Math.abs(a.giro)<.5&&Math.abs(a.alto)<.4&&Math.abs(a.ladea)<.3);
        assert([a.oreja,a.cola,a.codo,a.palma,a.ojos,a.pupila,a.pecho].every(Number.isFinite));
        cierre=Math.max(cierre,a.cerrar);brillo=Math.max(brillo,a.brillo);cuadros++;
      }
      assert.equal(cierre,gesto==='pena'||gesto==='pierde'?1:0);
      assert.equal(brillo,gesto==='triunfo'?1:0);
    }
    tick(true,-2.3);assert(tick().apoyo>0);
    assert.equal(actor.userData.latidoTV.animo,0);
  }
  h.localStorage.kFzVida='0';assert.equal(vida.cuadro({userData:{pj:'neko'}},.01),null);h.localStorage.kFzVida='1';
  // El navegador de la tele ofrece decode en cada imagen, no en el prototipo.
  assert.equal(h.Image.prototype.decode,undefined);
  const minis=leer('fiesta-minis');
  usa(minis.slice(0,minis.indexOf('G.FZ_GRADERIA='))+'window.probarPlano=primerPlano;})();');
  for(const pj of actores){
    const st={upd:[],cierresMini:new Set()},pl=[{c:{pj},name:pj},{c:{pj:'neko'},name:'Neko'}];
    const sala=h.probarPlano(st,pl);
    await Promise.resolve();await Promise.resolve();
    sala.acento(0,'pena');
    for(let i=0;i<32;i++)st.upd[0](0,1/60);
    const fotos=h.document.querySelectorAll('.fz-reaccion');
    assert.equal(fotos[0].dataset.corte,'cierra',pj);
    assert.equal(fotos[1].dataset.corte,'izquierda');
    const rev=h.kCambio();
    fotos[1].dataset.corte='izquierda';
    assert.equal(h.kCambio(),rev);
    delete fotos[1].dataset.corte;
    assert(h.kCambio()>rev);
    for(const f of st.cierresMini)f();
    assert.equal(h.document.querySelectorAll('.fz-reaccion').length,0);
  }
  console.log('Actores TV · 19 perfiles, '+cuadros+' cuadros a 15, 30 y 60 Hz, cierre y miradas en los 19 retratos, sin restos al salir.');
}
// El resorte que acompaña la cara se ejecuta después de tick y fuera de
// su ámbito. Probar el código exportado también sin una postura anterior.
function probarDetalle(){
  const h=vm.createContext({console,TextEncoder,TextDecoder,URL,localStorage:{},K:{games:{}},matchMedia:()=>({matches:false})});
  const ejecutar=s=>vm.runInContext(s,h);
  ejecutar('var window=this,self=this;');
  for(const f of ['three','fiesta-anim','latidos'])ejecutar(leer(f));
  const G=h.K.games;
  const T=h.THREE, ficha=new T.Group(), pivote=new T.Group(), m=new T.Group();
  ficha.add(pivote);pivote.add(m);ficha.userData.pj='neko';
  const detalles=['earL','earR','cola','plumas','mangas','brote','bigoteL','bigoteR'];
  m.morphTargetDictionary=Object.fromEntries(detalles.map((n,i)=>['cara_'+n,i]));
  m.morphTargetInfluences=detalles.map(()=>0);
  const pose=G.FZ_ANIM.porte(m,'neko',{});
  pose.seguir(1/60);
  assert(m.morphTargetInfluences.every(v=>v===0));
  G.FZ_LATIDOS.decir(ficha,'triunfo');
  const vistos=new Set();
  for(let i=0;i<120;i++){
    G.FZ_LATIDOS.cuadro(ficha,1/60,true,false,0,0,0,false);
    m.morphTargetInfluences.fill(0);
    pose.seguir(1/60);
    m.morphTargetInfluences.forEach((v,j)=>{
      assert(Number.isFinite(v)&&Math.abs(v)<=1);
      if(Math.abs(v)>.001)vistos.add(detalles[j]);
    });
  }
  for(const canal of detalles.slice(0,5))assert(vistos.has(canal),canal);
  console.log('Movimiento secundario · orejas, cola, plumas y mangas con y sin gesto previo.');
}
let terminado=false;
duelos().then(gestos).then(flujo).then(probarDetalle).then(()=>terminado=true).catch(e=>{console.error(e);process.exitCode=1});
process.on('beforeExit',()=>{if(!terminado&&!process.exitCode)throw Error('Una elección quedó pendiente')});
