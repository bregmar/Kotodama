// Cruce de medianoche. Un tablero corto para la sala de televisión.
// Se guarda al comienzo de cada turno y antes de cada minijuego.
// La misma semilla conserva el dado, la oferta y el juego al retomar.
var RutaTV = (() => {
  'use strict';
  const casillas = ['inicio','azul','azul','roja','regalo','azul','atajo','azul',
    'templo','azul','roja','azul','regalo','atajo','roja','azul',
    'templo','azul','regalo','roja','azul','atajo','azul','azul'];
  const largo=casillas.length;
  const azar=s=>((s.semilla=(Math.imul(1664525,s.semilla)+1013904223)>>>0)/4294967296);
  function nueva(personajes,humanos,semilla){
    return {version:1,personajes:personajes.slice(),humanos,semilla:semilla>>>0,ronda:1,turno:0,
      fase:'dado',juego:'',historial:[],p:personajes.map(()=>({pos:0,monedas:7,sellos:0})),
      pasos:0,extra:0};
  }
  function valida(s,actores,catalogo){
    const num=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
    return !!s&&s.version===1&&num(s.semilla,4294967295)&&num(s.ronda,5)&&s.ronda>0&&
      num(s.humanos,4)&&s.humanos>0&&num(s.turno,3)&&num(s.pasos,6)&&Number.isInteger(s.extra)&&s.extra>=-2&&s.extra<=3&&
      Array.isArray(s.historial)&&s.historial.length<=5&&s.historial.every(id=>catalogo.includes(id))&&
      Array.isArray(s.personajes)&&s.personajes.length===4&&new Set(s.personajes).size===4&&
      s.personajes.every(id=>actores.includes(id))&&Array.isArray(s.p)&&s.p.length===4&&
      s.p.every(q=>q&&num(q.pos,largo-1)&&num(q.monedas,200)&&num(q.sellos,16))&&
      (['dado','templo','atajo','paso','cobro'].includes(s.fase)||s.fase==='juego'&&catalogo.includes(s.juego));
  }
  function tirar(s){
    if(s.fase!=='dado')return;
    s.pasos=1+Math.floor(azar(s)*6);
    s.fase='paso';
  }
  function avanzar(s){
    if(s.fase!=='paso')return;
    const q=s.p[s.turno];
    if(s.pasos>0){
      q.pos=(q.pos+1)%largo;
      s.pasos--;
      if(casillas[q.pos]==='templo'&&q.monedas>=10){s.fase='templo';return;}
      if(s.pasos>0)return;
    }
    const tipo=casillas[q.pos];
    s.fase=tipo==='atajo'?'atajo':'cobro';
    s.extra=tipo==='azul'?2:tipo==='roja'?-Math.min(2,q.monedas):tipo==='regalo'?3:0;
    q.monedas+=s.extra;
  }
  function elegir(s,si){
    const q=s.p[s.turno];
    if(s.fase==='templo'){
      if(si&&q.monedas>=10){q.monedas-=10;q.sellos++;}
      s.fase=s.pasos?'paso':'cobro';
      s.extra=0;
    }else if(s.fase==='atajo'){
      if(si){s.pasos=3;s.fase='paso';}
      else {s.extra=2;q.monedas+=2;s.fase='cobro';}
    }
  }
  function siguiente(s,catalogo){
    if(s.fase!=='cobro')return;
    s.extra=0;
    if(s.turno<3){s.turno++;s.fase='dado';return;}
    const opciones=catalogo.filter(id=>!s.historial.includes(id));
    s.juego=opciones[Math.floor(azar(s)*opciones.length)];
    s.historial.push(s.juego);s.fase='juego';
  }
  function premio(s,puntos){
    if(s.fase!=='juego')return;
    const pagos=puntos.map(p=>[6,3,2,1][puntos.filter(x=>x>p).length]);
    pagos.forEach((v,i)=>s.p[i].monedas+=v);
    s.turno=0;
    if(s.ronda===5)s.fase='final';
    else {s.fase='dado';s.ronda++;}
    return pagos;
  }
  function lideres(s){
    const total=s.p.map(q=>q.sellos*1000+q.monedas);
    return total.flatMap((v,i)=>v===Math.max(...total)?[i]:[]);
  }
  return {casillas,nueva,valida,tirar,avanzar,elegir,siguiente,premio,lideres};
})();
