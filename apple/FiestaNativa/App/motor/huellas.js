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
// Huellas sobre la rasante real, antes del salto de Neko o de elevar la montura.
// Un lote de instancias por trazo, geometrías fijas y una sola estela por tablero.
const firmas={
 kappa:['agua',0x184772,0x489cce,0xadffff],ryu:['agua',0x064f92,0x30b2be,0xe5ffff],
 raijin:['surco',0x572082,0xffbe28,0xfffba9],fenix:['pluma',0xc62e31,0xff9a16,0xfff2ba],
 grulla:['papel',0x47247c,0xd981c2,0xfff7cf],tengu:['pluma',0x273483,0x7aadff,0xcaffff],
 kitsune:['llama',0x2953ae,0x3fe6df,0xfcfff0],neko:['pata',0x663e66,0xff9493,0xffdeb6],
 geisha:['flor',0x942463,0xff779f,0xfff0ea],kodama:['hoja',0x316932,0x8bdf40,0xfeffc9],
 kabukimaru:['tinta',0x291828,0xc42635,0xffd469],monje:['loto',0xb55715,0xffb327,0xfff7b2],
 buda:['loto',0xbd5171,0xff9084,0xffedac],samurai:['corte',0x143594,0x68baff,0xffffff],
 zumian:['onda',0x382962,0xa19acc,0xffffcc],inoshishi:['pezuña',0x723955,0xd97a3b,0xffdb8a],
 komaa:['pata',0x9e3514,0xff9725,0xffed9e],komaun:['pata',0x184277,0x5daddf,0xc6fff2],
 hakuryu:['escama',0x4168ab,0xc4f5ff,0xffe589]
};
const rastros=new WeakMap();
// Un pincel continuo de tres filos. Una sola llamada de dibujo, sin instancias
// de motas, listas de partículas ni recompilar materiales al cambiar de actor.
// La distancia da la forma al trazo y la edad gobierna el secado.
function iniciarRastro(s,T){
  const N=40,W=7,V=3*W*N,grupo=new T.Group(),geo=new T.BufferGeometry();
  const p=new T.Float32BufferAttribute(new Float32Array(V*3),3),c=new T.Float32BufferAttribute(new Float32Array(V*4),4),ix=[];
  for(let b=0;b<3;b++)for(let i=1;i<N;i++)for(let j=1;j<W;j++){
    const k=(b*N+i)*W+j;
    ix.push(k-W-1,k-W,k-1,k-1,k-W,k);
  }
  geo.setAttribute('position',p);geo.setAttribute('color',c);geo.setIndex(ix);
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false});
  mat.forceSinglePass=true;
  const m=new T.Mesh(geo,mat);m.name='Sumi · seda';m.frustumCulled=false;m.visible=false;
  grupo.add(m);s.board.add(grupo);
  const aire=s.st.soploTV={tabla:s.board,x:0,y:0,z:0,t:0,f:0,vuela:false};
  const tonos={};
  for(const id in firmas)tonos[id]=firmas[id].slice(1).map(v=>new T.Color(v));
  const puntos=Array.from({length:N},()=>({x:0,y:0,z:0,t:0,d:0,h:0,f:0}));
  const curva=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  let cabeza=0,n=0,t=0,id='',usadas=0,agua,rayo,vuela,dura,ancho,paso;
  function corta(){n=0;aire.t=0;m.visible=false;}
  s.st.upd.push((_,dt)=>{
    if(!n)return;
    if(s.st.s!==s.board||s.st.ahorro||s.st.neo||s.st.rescate||G.FZ_CURM){corta();return;}
    t+=dt;aire.t=Math.max(0,aire.t-dt*3.45);
    const punta=puntos[cabeza],pa=p.array,ca=c.array;
    while(n&&t-puntos[(cabeza+N+1-n)%N].t>=dura)n--;
    if(!n){corta();return;}
    if(n<2){m.visible=false;return;}
    const pal=tonos[id],fuego=id==='fenix'||id==='kitsune',largo=punta.d-puntos[(cabeza+N+1-n)%N].d;
    const nace=curva(largo/.52),espejo=id==='komaun'||id==='geisha'?-1:1;
    for(let i=0;i<n;i++){
      const j=(cabeza+N-i)%N,q=puntos[j],a=i?puntos[(j+1)%N]:q,b=i+1<n?puntos[(j+N-1)%N]:q;
      const edad=t-q.t,u=edad/dura,d=punta.d-q.d;
      const dx=a.x-b.x,dz=a.z-b.z,inv=1/Math.max(.001,Math.hypot(dx,dz));
      const nx=dz*inv,nz=-dx*inv;
      const tail=curva((n-1-i)/Math.min(9,n-1)),abrir=curva(d/.85);
      const k=nace*tail*(1-curva((u-.045)/.955)),vig=1-curva(d/2.85);
      const pulso=q.d*paso-t*(rayo?9:agua?1.8:3.2),seno=Math.sin(pulso),cos=Math.cos(pulso);
      const r=ancho*(.35+.65*abrir)*(agua?1+u*.34:.76+.24*vig)*(.24+.76*tail);
      const altura=q.y+.036+(agua?0:q.h*(1-curva(edad/.76))*vig);
      const cresta=vuela?(.52+.23*q.f)*Math.sin(Math.PI*curva(d/5.7))*(1-u):0;
      for(let f=0;f<3;f++){
        const lado=f===0?0:f===1?espejo:-espejo;
        const giro=lado*(fuego?1.34:1),trenza=lado===0?0:(.68+.32*seno)*lado;
        const offset=agua?lado*(.47+.57*abrir+.09*seno):
          rayo?.59*lado+.36*Math.sin(q.d*17+f*5)*Math.cos(t*14+f):
          vuela?giro*(.15+.86*cos):trenza+.24*seno;
        const medio=altura+cresta*(1+.61*seno*giro)+f*.016+
          (agua?Math.abs(lado)*.047*(1+cos):rayo?.18*Math.abs(cos):.056*(1+seno*lado));
        const radio=r*(f===0?1:agua?.26:rayo?.31:.23+.065*cos);
        const rot=vuela?.82*seno+.59*lado:agua?.19*lado:.37*cos;
        const horizontal=radio*Math.cos(rot),vertical=radio*Math.sin(rot);
        const fade=k*(f===0?(agua?.64:.51):agua?.88*(1-curva(edad/1.52)):.95);
        for(let w=0;w<W;w++){
          const v=(w-3)/3,h=Math.abs(v),x=offset*r+horizontal*v;
          const index=(f*N+i)*W+w,P=index*3,C=index*4;
          pa[P]=q.x+x*nx;pa[P+1]=medio+vertical*v+radio*(1-v*v)*(agua?.036:.19);pa[P+2]=q.z+x*nz;
          const color=pal[f?(h<.34?2:1):h>.65?0:rayo&&h===0?2:1];
          ca[C]=color.r;ca[C+1]=color.g;ca[C+2]=color.b;ca[C+3]=fade*(1-h*h)*(h>.65?.34:1);
        }
      }
    }
    // Los extremos no usados terminan en el mismo vértice. No se une
    // el último punto visible con la posición antigua de otro jugador.
    if(n<usadas||!m.visible)for(let f=0;f<3;f++){
      const ini=(f*N+n)*W,fin=(f+1)*N*W;
      for(let i=ini;i<fin;i++){p.setXYZ(i,p.getX(ini-1),p.getY(ini-1),p.getZ(ini-1));ca[i*4+3]=0;}
    }
    usadas=n;p.needsUpdate=c.needsUpdate=true;m.visible=true;
  });
  return (pj,x,y,z,ang,h,vida)=>{
    const q=puntos[cabeza],d=Math.hypot(x-q.x,z-q.z);
    if(n&&(pj!==id||d>1.85||Math.abs(y-q.y)>.86||t-q.t>.26))corta();
    if(n&&d<.002)return;
    if(!n){
      id=pj;agua=firmas[id][0]==='agua';rayo=id==='raijin';
      vuela=['fenix','tengu','grulla','kitsune','hakuryu','kodama'].includes(id);
      dura=agua?4.5:rayo?.94:vuela?1.36:1.15;
      ancho=agua?.59:rayo?.35:vuela?.43:id==='zumian'?.44:.29;
      paso=agua?3.5:id==='grulla'?1.45:id==='tengu'?2.34:2.85;
    }
    const dist=n?q.d+d:0;
    if(n<2||dist-puntos[(cabeza+N-1)%N].d>(agua?.31:.19)){
      cabeza=(cabeza+1)%N;n=Math.min(n+1,N);
    }
    const b=puntos[cabeza];
    aire.x=b.x=x;aire.y=b.y=y;aire.z=b.z=z;
    b.t=t;b.d=dist;b.h=Math.min(.86,Math.max(0,h*.64+(vuela?.28:0)));
    b.f=aire.f=vida?.brisa||0;aire.t=1;aire.vuela=!!h||id==='hakuryu';
  };
}
function prepararViaje(s){
  if(!s.board||!s.st||!window.THREE||rastros.has(s.board))return;
  if(localStorage.kFzHuellas==='0'||localStorage.kFzMonturas==='0'||localStorage.kFzPaso==='0'||localStorage.kFzCam==='0'||
     window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches){rastros.set(s.board,false);return;}
  rastros.set(s.board,iniciarRastro(s,window.THREE));
}
function trazar(s,i,o,altura){
  if(!s.board||s.st.s!==s.board||s.st.ahorro||s.st.rescate||s.st.neo||o.userData.viajeCalmo)return;
  const id=s.pl[i]?.c?.pj;if(!firmas[id])return;
  prepararViaje(s);
  const fn=rastros.get(s.board);
  if(!fn)return;
  const v=o.position;
  fn(id,v.x,v.y-altura,v.z,o.rotation.y,altura,o.userData.latidoTV);
}

G.FZ_HUELLAS={prepararViaje,trazar,aplauso,texto,regla,ficha,encargo,puente,abrir,dado,paso,evento,cerrar};
})();
