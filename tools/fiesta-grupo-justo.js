// node tools/fiesta-grupo-justo.js · Los mismos ayudantes que usa la partida.
'use strict';
const fs = require('node:fs');
const leer = path => fs.readFileSync(require.resolve('../'+path), 'utf8');
const ok = (cond, msg) => { if (!cond) throw new Error(msg); };
const parte = (src, ini, fin) => {
  const x = src.indexOf(ini), y = src.indexOf(fin,x);
  ok(x>=0 && y>x,ini);
  return src.slice(x,y);
};
const f = leer('fiesta.js'), bola = leer('fiesta-minis-bola.js'), minis = leer('fiesta-minis.js');
const bolsa = new Function(parte(f,'const bolsaGrupo =','const miniRound =')+'return bolsaGrupo;')();
const fuentes = new Set(leer('index.html').match(/(?:fiesta-minis[\w-]*|fiesta)\.js/g));
const juegos = new Set();
for (const path of fuentes) for (const m of leer(path).matchAll(/^MINI\.(\w+)\s*=/gm)) juegos.add(m[1]);
const ids = [...juegos];
ok(ids.length>30, 'Registro incompleto');
let x = 4321;
const azar = () => (x = (Math.imul(x,1664525)+1013904223)>>>0)/4294967296;
for (const lista of [ids,ids.slice(0,2),ids.slice(0,1)]) {
  let prev;
  for(let k=0;k<200;k++){
    const vuelta = bolsa(lista,prev,azar);
    ok(new Set(vuelta).size===lista.length && lista.every(id=>vuelta.includes(id)), 'Falta un juego');
    if(lista.length>1) ok(prev!==vuelta.at(-1),'Dos juegos seguidos iguales');
    prev = vuelta[0];
  }
}
// Para tres títulos, las cuatro secuencias válidas deben ser equiprobables.
const resultados = new Map();
for(let i=0;i<3;i++)for(let j=0;j<2;j++)for(let k=0;k<2;k++){
  const r = [(i+.5)/3,(j+.5)/2,(k+.5)/2];
  const clave = bolsa(['a','b','c'],'c',()=>r.shift()).join('');
  resultados.set(clave,(resultados.get(clave)||0)+1);
}
ok(resultados.size===4 && [...resultados.values()].every(n=>n===3),'Sesgo en la bolsa');
const {ordenBola,receptorBola,rankBy,primeros} = new Function(
  bola.split('\n').find(l=>l.startsWith('const BR ='))+'\n'+
  parte(bola,'const ordenBola =','MINI.bola =')+parte(minis,'const rankBy =','const celebrar =')+
  'return {ordenBola,receptorBola,rankBy,primeros};')();
const p = (x, salida=0) => ({alive:!salida,salida,g:{position:{x,z:0}},sc:1});
const burbuja={x:0,z:0,y:1,gy:1};
for (const signo of [-1,1]) {
  const P = [p(signo*.9),p(-signo*.15),p(.01,9999),p(.4,9999)];
  ok(receptorBola(P,burbuja)===1,'Burbuja al más próximo');
  ok(receptorBola([...P].reverse(),burbuja)===2,'El asiento alteró el resultado');
  const o = ordenBola(P,{rankBy});
  ok(o.join()==='1,0,2,3' && o.sc[2]===o.sc[3],'Empate en la caída');
}
const iguales = [p(-.34),p(.34)];
ok(receptorBola(iguales,burbuja)===-1,'Contacto idéntico');
ok(primeros(ordenBola(iguales,{rankBy})).length===2,'Empate en el centro');
ok(primeros(ordenBola([p(.3,5000),p(.6,5000),p(.2,4100)],{rankBy})).length===2,'Últimos en caer');
const repartir = new Function('S','order','rk','pts','hud','G','skip','k',parte(f,'  const mul = S.fin5 && S.fin5.dbl ? 2 : 1; order.forEach','  guardarPodio();'));
for(const rk of [[0,1,2,2],[0,0,0,0],[0,1,1,1],[0,0,2,3]]) {
  const S={pl:rk.map(()=>({f:0,sx:{miniF:0, mini1:0, miniL:0}}))};
  const orden=[0,1,2,3], album=[];
  repartir(S,orden,rk,[9,3,1,0],()=>{},{FZ_ALBUM:{
    reto:(s,k,o)=>album.push(s===S&&k==='bola'&&o===orden),puestos:s=>album.push(s===S)
  }},false,'bola');
  ok(album.length===2&&album.every(Boolean),'El álbum recibe resultado y puestos');
  ok(S.pl.every((p,i)=>p.sx.miniL===Number(rk[i]===rk[3] && rk[3]>0)), 'Corazón valiente');
}
console.log(ids.length,'registros, 600 vueltas, equidad de burbujas y empates correctos');

// El encuadre se comprueba sobre grupos de Three con dimensiones conocidas.
// Los puntos proyectados sirven de guía de cámara y no sustituyen los modelos.
async function comprobarCamara() {
  global.window = global;
  global.K = {games:{}};
  global.matchMedia = ()=>({matches:false});
  global.localStorage = {};
  require('../vendor/three.js');
  require('../fiesta-minis.js');
  const F=K.games.FZM;
  const muestras = [];
  const casos = [
    ['Bola Loca', [[-2,2,2],[2,2,1],[0,2,-3],[3,1,1]], .4],
    ['Nube Veloz', [[-4,.35,2],[-1,.35,2],[1,.35,2],[4,.35,2]], .2],
    ['Tanuki', [[-3.7,0,1.9],[3.7,0,1.9],[-3.9,0,.5],[3.9,0,.5]], .35],
    ['Buda', [[-3,0,-1],[-1,0,-4],[1,.16,-6],[3,0,2]], .26]
  ];
  for (const [juego,pos,elevacion] of casos) for (const aspect of [1180/820,820/1180,390/844]) for(const hz of [30,60,120]) for(const empate of [false,true]) {
    const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45,aspect,.1,180);
    cam.position.set(0,8,Math.max(14,14/aspect));
    const P = pos.map(([x,y,z])=>{
      const g = new THREE.Group(), mon = new THREE.Group();
      mon.userData.h = 1.4; mon.userData.w = 1.2;
      g.position.set(x,y,z); g.add(mon); s.add(g);
      return {mon};
    });
    let gestos=0, avance=0;
    K.games.FZK = {act(){gestos++;}};
    const orden = F.rankBy(4,i=>i===2 || (empate && i===0) ? 2 : 1);
    const st = {s,cam,camAt:new THREE.Vector3(),camP:cam.position.clone(),camT:new THREE.Vector3(),confetti(){},
      async tween(ms,fn){
        for(let i=0;i<=hz;i++){
          fn(0,i/hz); cam.position.copy(this.camP); cam.lookAt(this.camAt); cam.updateMatrixWorld();
          for(const j of F.primeros(orden)){
            const pie = P[j].mon.getWorldPosition(new THREE.Vector3());
            for (const altura of [0,1.8]){
              const q = pie.clone().add(new THREE.Vector3(0,altura,0)).project(cam);
              ok(Math.max(Math.abs(q.x),Math.abs(q.y))<1 && q.z<1, 'Fuera de cuadro en '+juego);
            }
          }
          if(hz===60 && !empate && aspect>1 && (i===0||i===hz)){
            muestras.push([juego,i,P.map(({mon})=>[0,1.65].map(h=>{
              const p=mon.getWorldPosition(new THREE.Vector3());
              p.y+=h; p.project(cam); return [p.x,p.y];
            }))]);
          }
        }
      }
    };
    await F.remate(st,P,orden,1100,{gesto:'propio',elevacion,recoger:k=>{avance=k;}});
    ok(gestos===(empate?2:1) && avance===1,'Gesto y apoyo');
  }
  console.log('72 encuadres de grupo con Three, victorias y empates');
  return muestras;
}
comprobarCamara().catch(e=>{console.error(e);process.exitCode=1;});
