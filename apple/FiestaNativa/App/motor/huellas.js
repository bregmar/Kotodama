// Apple TV. Una moneda por bloque de cinco rondas. El viaje adelanta el cobro.
// Sólo el número de bloque cobrado viaja en la partida guardada.
(()=>{
'use strict';
const G=K.games;
// La ficha y las cuatro placas leen el mismo encargo que abre el turno.
// Las dos primeras frases han de caber junto a la marca de confirmado.
const encargo={
  kabukimaru:['aplauso','al ganar un minijuego','win a minigame','Paso de tinta','Ink steps'],
  raijin: ['seis','al sacar 6','roll a 6','Nube de trueno','Thundercloud'],
  ryu: ['puente','al cruzar un puente','cross a bridge','Cresta de la ola','Wave rider'],
  kappa: ['blue','al caer en azul','land on blue','Nube de lluvia','Rain cloud'],
  tengu: ['cruce','al elegir camino','choose a path','Vuelo del viento','Wind rider'],
  grulla: ['libre','en azul a solas','land alone on blue','Alas de papel','Paper wings'],
  fenix: ['perdida','al perder fichas','lose coins','Vuelo de fuego','Flame flight'],
  buda: ['templo','al visitar el templo','visit a shrine','Pasos de loto','Lotus steps'],
  geisha: ['compra','al comprar un objeto','buy an item','Pasos de cerezo','Cherry blossom steps'],
  kodama: ['desvio','al tomar un desvío','take a detour','Brote del bosque','Forest sprout'],
  monje: ['uno','al sacar 1','roll a 1','Nube dorada','Golden cloud'],
  kitsune: ['portal','al usar un portal','use a portal','Fuego de zorro','Foxfire'],
  neko: ['visita','al caer con un rival','land with a rival','Salto felino','Cat leap'],
  samurai: ['duelo','al jugar un duelo','play a duel','Paso de samurái','Samurai stride'],
  zumian: ['peaje','al pagar un peaje','pay a toll','Pisada de sumo','Sumo stomp'],
  inoshishi: ['largo','al dar 5 pasos o más','take 5 or more steps','Trote de jabalí','Boar trot'],
  komaa: ['adelanta','al pasar a un rival','pass a rival','Galope de león','Lion gallop'],
  komaun: ['red','al caer en rojo','land on red','Paso del guardián','Guardian stride'],
  hakuryu: ['estrella','al pasar una estrella','pass a star','Vuelo celeste','Sky flight']
};
const activo=()=>window.localStorage?.kFzVentajas!=='0';
const texto=id=>activo()&&encargo[id]?'+1 '+encargo[id][window.KFJ?.en?2:1]:'';
const regla=()=>window.KFJ?.en?'One coin per 5 rounds. Get it early or on round 3.':
  'Una ficha cada 5 rondas. Adelántala o cóbrala en la tercera.';
function ficha(id){
  const condicion=texto(id);
  if(!condicion)return null;
  const en=!!window.KFJ?.en;
  const pista=encargo[id][en?2:1];
  return {nombre:encargo[id][en?4:3],condicion:en?pista[0].toUpperCase()+pista.slice(1)+' · +1 coin':'+1 ficha '+pista,limite:en?
    'Once per 5 rounds. If you miss it, the coin arrives in round 3 or on the last round if sooner.':
    'Una ficha por cada 5 rondas. Si no la ganas antes, cobras en la tercera o al final de la partida.'};
}
const turnos=new WeakMap(),puentes=new WeakMap();
function puente(S,a,b){
  let vias=puentes.get(S);
  if(!vias)puentes.set(S,vias=new Map());
  for(const [x,y] of [[a,b],[b,a]]){
    if(!vias.has(x))vias.set(x,new Set());
    vias.get(x).add(y);
  }
}
function esPuente(S,desde,hasta){
  if(puentes.get(S)?.get(S.nodes[desde])?.has(S.nodes[hasta]))return true;
  const m=S.puenteDeTurno?.();
  if(m&&((m.i===desde&&m.j===hasta)||(m.i===hasta&&m.j===desde)))return true;
  return S.mec?.pasajes?.id==='floracion'&&G.FZ_PASAJES?.esPuente(S,desde,hasta);
}
function abrir(S,i){
  turnos.delete(S);
  const p=S.pl[i],id=p.c?.pj,bloque=Math.ceil(S.round/5);
  if(!activo()||!encargo[id]||!(S.round>0&&S.round<=S.rounds)||p.viajeCobrado>=bloque)return;
  const {spent=0,lost=0,short=0}=p.sx;
  turnos.set(S,{i,p,bloque,meta:encargo[id][0],spent,lost,short,pasos:0,listo:false});
}
function evento(S,i,que){
  const t=turnos.get(S);
  if(t?.i!==i)return;
  if(que==='blue')t.azul=true;
  if(t.meta===que)t.listo=true;
}
function dado(S,i,n){
  if(n===1||n===6)evento(S,i,n===6?'seis':'uno');
}
function paso(S,i,desde,hasta,ultimo){
  const p=S.pl[i],id=p.c?.pj,t=turnos.get(S);
  if(t?.i===i){
    t.pasos++;
    if(t.meta==='puente'&&esPuente(S,desde,hasta))t.listo=true;
    const n=S.nodes[hasta];
    if(n.k==='shrine'||hasta===S.shrineAt)evento(S,i,'templo');
    if(n.k==='bev')evento(S,i,'estrella');
    if(!ultimo&&vecino(S,i,hasta))evento(S,i,'adelanta');
  }
  if(id==='raijin'||id==='kappa'||id==='ryu')marcar(S,hasta,id);
}
function vecino(S,i,at){
  return S.pl.some((q,j)=>j!==i&&q.pos===at&&!q.out&&!G.FZ_SORA?.activo(S,j)&&!G.FZ_MIYAJIMA?.activo?.(S,j));
}
function cerrar(S,i,addF){
  const t=turnos.get(S);
  if(!t||t.i!==i)return;
  turnos.delete(S);
  const p=S.pl[i];
  if(p!==t.p||p.viajeCobrado>=t.bloque||S.st?.dead||!activo())return;
  const especial=G.FZ_SORA?.activo(S,i)||G.FZ_MIYAJIMA?.activo?.(S,i)||G.FZ_SECRETOS?.sustituye(S);
  if(!especial&&t.pasos&&!p.out){
    const visita=vecino(S,i,p.pos);
    if(t.meta==='visita'&&visita||t.meta==='libre'&&!visita&&t.azul)t.listo=true;
  }
  if(t.meta==='largo'&&t.pasos>=5||t.meta==='compra'&&p.sx.spent>t.spent||
     t.meta==='perdida'&&p.sx.lost>t.lost||t.meta==='desvio'&&p.sx.short>t.short)t.listo=true;
  // A partir del tercer turno, la reserva iguala cualquier ventaja temporal.
  if(!t.listo&&(S.round-1)%5<2&&S.round!==S.rounds)return;
  // El importe se entrega fuera de las tiradas y del cálculo del espejo.
  p.viajeCobrado=t.bloque;
  const en=window.KFJ?.en;
  addF(i,1,null,t.listo?(en?'Travel':'Viaje'):(en?'Reserve':'Reserva'));
}
// El agua forma una orla con dos frentes de onda. El centro queda libre para el icono.
function agua(T){
  const xyz=[],rgb=[],idx=[],ta=2*Math.PI;
  for(let banda=0;banda<5;banda++){
    const base=xyz.length/3,arco=banda<2?1:.15+.07*(banda-2);
    for(let k=0;k<=56;k++){
      const u=k/56,a=ta*(arco*u+banda*.372);
      const d=.025*Math.cos(a*5)+.029*Math.sin(a*3)+.019*Math.sin(a*7);
      const r=[.7,.91,.78,1.06,.855][banda]+d;
      const ancho=[.24,.135,.06,.035,.04][banda]*(banda<2?1:Math.sin(Math.PI*u));
      for(const borde of [0,1]){
        const radio=r+ancho*borde;
        xyz.push(Math.cos(a)*radio,.012*banda,Math.sin(a)*radio);
        const col=banda>1?[.72,1,1]:borde?[.032,.65,.94]:[.012,.22,.56];
        rgb.push(...col);
      }
      const j=base+2*k;
      if(k)idx.push(j-2,j-1,j,j,j-1,j+1);
    }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx);
  return geo;
}
function carga(T){
  let semilla=239;
  const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296);
  const trozos=[],p=a=>new T.Vector3(Math.cos(a)*.9,.085,Math.sin(a)*.9);
  for(let k=0;k<9;k++){
    const a=k*2*Math.PI/9;
    trozos.push(...G.FZ_RAYO.boltSegs(p(a),p(a+.64),{azar,bp:.24,depth:3,disp:.107}));
  }
  return G.FZ_RAYO.boltGeo(trozos);
}
const dibujos=new WeakMap();
function preparar(S){
  const T=window.THREE,marcas=[],tipos={};
  const lluvia=S.pl.some(p=>['kappa','ryu'].includes(p.c?.pj));
  const trueno=G.FZ_RAYO&&S.pl.some(p=>p.c?.pj==='raijin');
  if(lluvia)tipos.agua=agua(T);
  if(trueno)tipos.rayo=carga(T);
  // Una misma geometría por tipo. Seis plazas en total, sin volver a crear texturas.
  for(let k=0;k<6;k++){
    const q={edad:0};
    for(const [tipo,geo] of Object.entries(tipos)){
      const mat=tipo==='agua'?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false}):
        G.FZ_RAYO.boltMat(0xfffcab,0xff8f19,.092);
      mat.forceSinglePass=true;
      const o=q[tipo]=new T.Mesh(geo,mat);
      o.renderOrder=3;o.visible=false;S.board.add(o);
    }
    marcas.push(q);
  }
  const estado={marcas,indice:0};
  S.st.upd.push((_,dt)=>{
    for(const q of marcas){
      const o=q.obj;if(!o?.visible)continue;
      q.edad+=dt;
      const u=q.edad/q.vida;
      if(u>=1){o.visible=false;continue}
      const brillo=Math.min(1,u*7,2.4*(1-u));
      o.scale.setScalar(q.tam*(.9+.13*Math.min(1,u*4)+Math.sin(10*u)*.023));
      if(o===q.rayo){
        o.material.uniforms.uI.value=brillo*(.79+.18*Math.sin(19*u)+.09*Math.cos(36*u));
      }else{
        o.rotation.y=q.angulo+.28*u;
        o.material.opacity=brillo*(.82-.26*u);
      }
    }
  });
  dibujos.set(S.board,estado);return estado;
}
function marcar(S,at,id){
  const tile=S.tiles?.[at]?.g;
  if(!tile||!S.board||!S.st?.upd||S.st.ahorro||window.localStorage?.kFzPaso==='0'||window.localStorage?.kFzHuellas==='0'||window.localStorage?.kFzMonturas==='0')return;
  const estado=dibujos.get(S.board)||preparar(S),m=estado.marcas;
  const q=m.find(v=>v.at===at&&v.obj?.visible)||m[estado.indice++%m.length];
  if(q.obj)q.obj.visible=false;
  const o=q.obj=id==='raijin'?q.rayo:q.agua;
  if(!o)return;
  q.at=at;q.edad=0;q.tam=S.nodes[at].k==='shrine'?1.5:1;q.angulo=at*1.7;q.vida=id==='kappa'?3.8:id==='ryu'?4.2:3;
  o.position.copy(tile.position);o.position.y+=.365;
  o.rotation.y=q.angulo;o.visible=true;
  if(o===q.agua)o.material.opacity=0;else o.material.uniforms.uI.value=0;
}
function aplauso(S,antes,addF){
  if(!activo())return;
  const bloque=Math.ceil(S.round/5);
  S.pl.forEach((p,i)=>{
    if(p.c?.pj!=='kabukimaru'||p.viajeCobrado>=bloque||!(p.sx.mini1>antes[i]))return;
    p.viajeCobrado=bloque;
    addF(i,1,null,window.KFJ?.en?'Applause':'Aplausos');
  });
}
G.FZ_HUELLAS={aplauso,texto,regla,ficha,encargo,puente,abrir,dado,paso,evento,cerrar};
})();
