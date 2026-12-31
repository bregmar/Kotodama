// node tools/fiesta-jugadas466.js. Casos de contacto y reloj, sin navegador.
'use strict';
const assert=require('node:assert/strict');
global.K={games:{}};
const base=process.argv.includes('--muestra')&&process.argv[3]?require('node:path').resolve(process.argv[3]):require('node:path').resolve(__dirname,'..');
for(const suf of ['', '-juegos','-mina','-pista','-sala'])require(base+'/fiesta-arcade'+suf+'.js');
const R=K.games.FZ_ARCADE,dt=1/60;
// Comparar con node tools/fiesta-jugadas466.js --muestra [ruta a la otra revisión].
if(process.argv.includes('--muestra')){
  const gente=Array.from({length:4},()=>({kind:'cpu',lvl:1}));
  for(const id of ['bancos','estacion','murales']){
    let empates=0,bajos=0;
    const sumas=[0,0,0,0];
    for(let i=0;i<45;i++){
      const a=R.simular(id,gente,12+179*i);
      while(!a.fin)a.avanzar(dt,[]);
      const resultado=R.resultado(a,[0,1,2,3]);
      if(resultado.empate)empates++;
      for(const q of a.p){
        if(q.puntos<=0)bajos++;
        sumas[q.i]+=q.puntos;
      }
    }
    console.log(id,{empates,bajos,medias:sumas.map(x=>(x/45).toFixed(1))});
  }
  return;
}
function sala(id,n=2){
  return R.simular(id,Array.from({length:n},()=>({kind:'human'})),211);
}
function paso(a,t,entrada){
  a.t=t-dt;a.avanzar(dt,[entrada]);
}
// En la esquina cuenta la primera orilla alcanzada. En una igualdad exacta
// el remache devuelve la pelota, sin restar dos vidas ni elegir por índice.
for(const [x,y,i] of [[14,13,1],[13,14,2],[13,13,-1]]){
  const a=sala('cuatro',4),b=a.pelota;
  Object.assign(b,{x,y,v:220,espera:0,vx:-Math.SQRT1_2,vy:-Math.SQRT1_2});
  a.avanzar(dt,[]);
  for(const q of a.p)assert.equal(q.puntos,q.i===i?6:7,'Esquina '+i);
  if(i===-1)assert(b.vx>0&&b.vy>0);
}
// El más cercano gana el color. Dos rivales inmóviles no se turnan
// pintando sesenta veces por segundo ni producen jugadas inexistentes.
for(const orden of [0,1]){
  const a=sala('murales');
  let cambios=0;
  a.jugada=()=>cambios++;
  for(const q of a.p)Object.assign(q,{x:90,y:94});
  a.avanzar(dt,[]);assert.equal(cambios,0);
  a.p[1-orden].x+=5;
  for(let j=0;j<120;j++)a.avanzar(dt,[]);
  assert.equal(cambios,1);assert.equal(a.p[orden].puntos,1);
  a.p[1-orden].x=90;
  a.avanzar(dt,[]);assert.equal(cambios,1);
  a.p[orden].y=95;
  a.avanzar(dt,[]);assert.equal(cambios,2);assert.equal(a.p[1-orden].puntos,1);
}
for(const id of ['paquetes','estanques']){
  // Usar el destino indicado a la CPU para localizar la primera gema.
  const a=sala(id),q=a.p[0];
  for(let j=0;j<120;j++){
    const t=a.ai(q);
    q.x+=1.3*t.x;q.y+=1.3*t.y;
  }
  Object.assign(a.p[1],{x:q.x,y:q.y});
  a.avanzar(dt,[{a:true},{a:true}]);
  assert(a.p.every(p=>!p.carga&&!p.puntos),id+' empate exacto');
  a.p[1].x=10;a.p[1].y=10;
  for(let j=0;j<16;j++)a.avanzar(dt,[{a:true}]);
  assert(q.carga||q.puntos>0,id+' segundo intento sin penalización por empate');
}
// El último puesto mantiene su ventana completa. Evitar el salto a una
// tanda vacía al alcanzar el límite exacto de tiempo.
for(const id of ['cesta','setas','faros','campanas','pulso','fuegos','espejos','bancos','eco','sendas']){
  const a=sala(id),n=a.tandas.length-1;
  assert(Math.abs(a.tandas[n]-a.ficha.segs)<1e-9);
  const q=a.p[0];
  while(!a.fin)a.avanzar(dt,[]);
  assert.equal(q.s,n-1,id);
  if(id==='cesta')assert(q.ya);
}
for(const id of ['sendas','espejos']){
  const a=sala(id);
  const una=a.tandas[1];
  paso(a,.61*una,{y:-1});assert(!a.p[0].ya);
  paso(a,.69*una,{x:1});assert(a.p[0].ya);
}
// Guardar con riesgo y pulsar dos veces en la misma tanda.
for(const [t,n] of [[.62,5],[.77,6]]){
  const a=sala('bancos'),en=(k,f)=>a.tandas[k]+f*(a.tandas[k+1]-a.tandas[k]);
  for(let j=0;j<=2;j++)paso(a,en(1+j,.04),{});
  paso(a,en(3,t),{a:true});
  paso(a,en(3,.82),{});paso(a,en(3,.89),{a:true});
  assert.equal(a.p[0].puntos,n);
}
// Golpear a la vez no es adelantar al rival. En la segunda variante
// sí hay remontada. La cartela se pinta sobre la copia, sin más lienzos.
global.document={createElement(){return {getContext(){return {drawImage(){}};}};}};
for(const simultaneo of [true,false]){
  const a=sala('arco'),r=R.repeticion(a,{});
  a.p[1].puntos=1;
  for(let j=0;j<6;j++){a.t+=.1;r.cuadro();}
  a.sumar(a.p[0],3,50,42);
  if(simultaneo)a.sumar(a.p[1],3,200,42);
  for(let j=0;j<5;j++){a.t+=.1;r.cuadro();}
  assert(r.cerrar());
  const texto=[];
  r.pintar(R.pincel({drawImage(){},fillRect(){},strokeText(){},fillText(s){texto.push(s);}}),.68);
  assert.equal(texto.includes('¡Remontada!'),!simultaneo);
  assert(texto.includes('3'));r.soltar();assert(!a.jugada);
}
console.log('Esquinas, disputas de mural, gemas y perlas, diez finales, dirección, cosecha y remontada correctos.');
