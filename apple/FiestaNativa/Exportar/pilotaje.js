// La demo, la CPU y los pilotos de mando obedecen la misma física. Las
// decisiones de la CPU se actualizan al ritmo de reacción de cada nivel.
const centro={x:160,y:94};
const desvio=(q,o)=>{const a=Math.atan2(o.y-q.y,o.x-q.x)-q.ang;return Math.atan2(Math.sin(a),Math.cos(a));};
A.ai=q=>{
  const o=objetivo(q),d=o?dist(q,o):Infinity;
  const borde=q.x<23||q.x>W-23||q.y<19||q.y>H-19;
  const busca=estrella.viva&&!q.triple&&dist(q,estrella)<86;
  if(azar()<.07)q.orbita=-q.orbita;
  const esquivar=d<(rocas?35:31);
  let rumbo;
  if(esquivar)rumbo=desvio(q,o)+q.orbita*1.83;
  else if(busca)rumbo=desvio(q,estrella);
  else if(borde||!o)rumbo=desvio(q,centro);
  else rumbo=desvio(q,o);
  if(Math.abs(rumbo)>Math.PI)rumbo-=Math.sign(rumbo)*circulo;
  // Una ventana corta para buscar mejor posición si está quieto entre rocas.
  const reubicar=rocas&&Math.hypot(q.vx,q.vy)<4&&azar()<.31;
  const a=!!o&&Math.abs(desvio(q,o))<.22&&azar()<.46+.15*q.nivel;
  return {clasico:true,x:L(rumbo/.83,-1,1),motor:Math.abs(rumbo)<.59&&(busca||borde||esquivar||reubicar||d>62),a};
};
function pilotar(q,dt){
  q.clasico=!!(q.cpu||q.tecla.clasico);
  q.motor=q.clasico?!!q.tecla.motor:!!(q.dx||q.dy);
  if(q.clasico){
    // El giro es independiente del empuje. Al cortar gas queda inercia,
    // sin invertir la marcha y sin que el eje vertical acelere la nave.
    q.ang+=q.dx*4.05*dt;
  }else if(q.motor){
    // En fácil basta con señalar el rumbo. La nave se orienta a la misma
    // velocidad que en clásico, sin saltar al objetivo más próximo.
    const error=Math.atan2(q.dy,q.dx)-q.ang;
    q.ang+=L(Math.atan2(Math.sin(error),Math.cos(error)),-4.05*dt,4.05*dt);
  }
  const impulso=q.clasico?(q.motor?88:0):88*Math.min(1,Math.hypot(q.dx,q.dy));
  const k=1-Math.exp(-(q.motor?3.6:2.85)*dt);
  q.vx+=(Math.cos(q.ang)*impulso-q.vx)*k;
  q.vy+=(Math.sin(q.ang)*impulso-q.vy)*k;
  q.x=L(q.x+q.vx*dt,9,W-9);q.y=L(q.y+q.vy*dt,9,H-9);
  if(q.x===9||q.x===W-9)q.vx=0;
  if(q.y===9||q.y===H-9)q.vy=0;
}
// Pequeña tolerancia angular solo para un blanco que ya esté delante.
// El morro no se corrige, y sin blanco se puede disparar igualmente.
function apuntar(q,o){
  const error=o?desvio(q,o):0;
  q.enMira=!!o&&Math.abs(error)<(!q.clasico&&q.motor ? .22 : .135);
  return q.ang+(q.enMira?error*.65:0);
}
