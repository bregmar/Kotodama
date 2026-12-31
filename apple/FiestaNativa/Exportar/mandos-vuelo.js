// La preferencia se aplica a una sola plaza, también en la práctica.
// El mando Siri conserva el modo de un botón.
const navesTV=id==='cometa'||id==='astros',sencillo=new Set();
function piloto(gp,k){
  const j=G.GP?.playerOf?.(k);
  return j!=null?indices.indexOf(j):plazas[k];
}
function ajustarVuelo(gp,i,datos){
  const clasico=G.GP.famOf(gp)!=='sr'&&!sencillo.has(i);
  datos.clasico=clasico;
  datos.motor=clasico&&tecla(gp,2);
  datos.a=tecla(gp,0);
  if(clasico)datos.y=0;
}
function etiquetasVuelo(){
  const L=(es,eng)=>en()?eng:es;
  for(const c of tarjetas)if(c.vuelo)c.vuelo.hidden=true;
  if(modo!=='guia'&&modo!=='pausa')return;
  const siglas={ns:'R',ps:'R1',xb:'RB',gen:'R1'};
  [...navigator.getGamepads()].filter(Boolean).forEach((gp,k)=>{
    const i=piloto(gp,k),el=tarjetas[i]?.vuelo;
    if(!el)return;
    const f=G.GP.famOf(gp),facil=f==='sr'||sencillo.has(i);
    const teclaDe=j=>f==='gen'?(j===0?L('Inf.','Low'):L('Izq.','Left')):
      G.FZ_GPSVG.principal({id:gp.id,kG:[gp.kG?.[j]??j]});
    const tipo=facil?L('Mover','Move'):teclaDe(2)+L(' Motor',' Gas');
    const otro=f==='sr'?'':'  '+siglas[f]+(facil?L(' Clásico',' Classic'):L(' Fácil',' Easy'));
    el.textContent=tipo+' · '+teclaDe(0)+L(' Tiro',' Fire')+otro;
    el.hidden=false;
  });
}
