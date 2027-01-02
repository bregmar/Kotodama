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
function iniciarRastro(s,T){
  const g=new T.Group(),mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.84,depthWrite:false});
  mat.forceSinglePass=true;g.name='Viaje · reflejos';s.board.add(g);
  const obj=new T.Object3D(),total=36;
  let cabeza=0,ultimo=null,desde=0,px=0,pz=0,dormido=true;
  const tipos=new Map(),lotes=[];
  const slots=Array.from({length:total},()=>({vida:0}));
  function lote(nombre,arte,alpha=.84){
    const pos=[],col=[],idx=[];
    function banda(n,p){
      const base=pos.length/3;
      for(let j=0;j<=n;j++)for(let l=0;l<2;l++){
        const [x,z,c,y=0]=p(j/n,l);
        pos.push(x,y,z);col.push(c.r,c.g,c.b);
        if(l&&j){const k=base+2*j;idx.push(k-2,k-1,k,k,k-1,k+1);}
      }
    }
    arte(banda);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(idx);
    const m=mat.clone();m.forceSinglePass=true;m.opacity=alpha;
    const mesh=new T.InstancedMesh(geo,m,total);
    mesh.count=0;mesh.name='Huella · '+nombre;mesh.frustumCulled=false;mesh.visible=false;
    mesh.renderOrder=lotes.length+6;
    g.add(mesh);lotes.push(mesh);return mesh;
  }
  function crear(id){
    if(tipos.has(id))return;
    const [tipo,a,b,c]=firmas[id],f=new T.Color(a),m=new T.Color(b),l=new T.Color(c);
    const pi=Math.PI,sen=Math.sin,cos=Math.cos;
    const trazo=lote(id,r=>{
      // Arco irisado, hoja con nervadura o pincelada afilada a mano.
      function hoja(x,z,ang,w,h,tinta=m,punta=l,pliegue=0){
        for(const signo of [-1,1])r(8,(u,v)=>{
          const ancho=w*sen(pi*u)**.83,b=ancho*v*signo+pliegue*u*u,d=h*u;
          return [x+b*cos(ang)+d*sen(ang),z+d*cos(ang)-b*sen(ang),
            tinta.clone().lerp(punta,(v?.23:.57)*u+.22*(signo>0)),.014*sen(pi*u)*(1-v)];
        });
      }
      function arco(rad,a,b,ancho,color){
        r(16,(u,v)=>{const k=a+u*b,d=rad+v*ancho*sen(pi*u)**.55;
          return [cos(k)*d,sen(k)*d,color.clone().lerp(l,u),.008];});
      }
      if(tipo==='agua'){
        // Dos bordes irregulares y un reflejo más frío en el lado opuesto al sol.
        const borde=t=>.79+.091*sen(3*t+.5)+.08*cos(5*t)+.044*sen(9*t);
        for(let k=0;k<3;k++)r(40,(u,v)=>{
          const t=u*pi*2,d=borde(t)*[0,.64,.89,1][k+v];
          const color=f.clone().lerp(m,.24+.48*(d+.4*sen(t)));
          if(k+v===3)color.lerp(l,.14+.19*Math.max(0,cos(4*t)));
          return [cos(t)*d,sen(t)*d*.79,color];
        });
        for(let j=0;j<4;j++)r(9,(u,v)=>{
          const t=u-.5;
          return [t*(.49-.055*j)+.13-.12*j,.16-.115*j+.05*u+v*.041*sen(u*pi),j===1?l:m,.007];
        });
      }else if(tipo==='pata'||tipo==='pezuña'){
        const dedos=tipo==='pata'?4:2;
        for(let j=0;j<dedos;j++){
          const k=(j-(dedos-1)*.5);
          hoja(.18*k,.12-.06*k*k,k*.32,dedos===2?.145:.094,dedos===2?.66:.28,m,l);
        }
        if(dedos===4)for(const j of [-1,1])hoja(.086*j,-.38,-j*.29,.185,.47,f,m);
      }else if(tipo==='loto'||tipo==='flor'){
        for(let j=0;j<5;j++)hoja(0,0,2*pi*j/5,.19,.52,m,l);
        arco(.1,0,pi*2,.05,l);
      }else if(tipo==='papel'||tipo==='escama'){
        for(const j of [-1,1])hoja(0,-.35,j*.72,.17,.73,m,j>0?l:f);
        hoja(0,-.5,0,.074,.83,f,l);
      }else if(tipo==='onda'){
        for(let k=0;k<3;k++)arco(.36+k*.14,k*2,4.7,.095,k?m:l);
      }else if(tipo==='surco'){
        for(const j of [-1,1])for(let k=0;k<6;k++)r(1,(u,v)=>{
          const dx=t=>.31+.116*sen(t*4.1)+.112*cos(t*1.7);
          return [j*(dx(k+u)+.063*v),.91-(k+u)*.3,v?m:l];
        });
      }else{
        const pluma=tipo==='pluma',w=tipo==='corte'?.043:.166;
        for(let k=0;k<(tipo==='hoja'?1:3);k++)
          hoja(.14*k,-.65+.17*k,.17*k,w,1.22-.29*k,k===2?l:m,k===1?f:l,pluma?-.41:-.25);
        if(pluma)for(let j=1;j<=4;j++)hoja(-.026*j,-.42+.16*j,-.98,.05,.39,m,l);
      }
    },tipo==='agua'?.36:.87);
    const luz=lote('eco '+id,r=>{
      if(tipo==='agua'){
        for(let j=0;j<3;j++)r(13,(u,v)=>{
          const t=(j*.67+.59*u)*pi,d=.64+.083*v*sen(pi*u);
          return [cos(t)*d,sen(t)*d,l.clone().lerp(m,u*.63),.018];
        });
      }
      for(let k=0;k<2;k++)r(4,(u,v)=>{
        const x=(u-.5)*(k?.37:.29),z=(v-.5)*.087*(1-Math.abs(u-.5)*2);
        return [.42+(k?x:z),.1+(k?z:x),l,.028];});
    },.94);
    tipos.set(id,{tipo,trazo,luz,id,
      viento:tipo==='hoja'||tipo==='flor'||tipo==='papel'||tipo==='pluma',
      fuerza:G.FZ_LATIDOS?.andares?.[id]?.[4]||.6});
  }
  for(const p of s.pl){const id=p.c?.pj;if(firmas[id])crear(id);}
  mat.dispose();
  function poner(mesh,x,y,z,r,ang,h){
    obj.position.set(x,y,z);obj.rotation.set(0,ang,0);obj.scale.set(r,r,r*h);obj.updateMatrix();
    mesh.setMatrixAt(mesh.count++,obj.matrix);
  }
  s.st.upd.push((_,dt)=>{
    if(dormido)return;
    const oculto=s.st.ahorro||s.st.rescate||s.st.neo||s.st.s!==s.board;
    for(const m of lotes)m.count=0;
    dormido=true;desde+=dt;
    for(const q of slots){
      if(q.vida<=0)continue;
      q.vida-=dt;
      if(q.vida<=0||oculto)continue;
      dormido=false;
      const u=1-q.vida/q.dur,w=q.art.tipo==='agua',a=q.ang;
      const tam=q.tam*Math.min(1,.34+u*10,q.vida*(w?1.21:3.1));
      const y=q.y+.016*(q.n%3);
      const art=q.art,rayo=art.id==='raijin',viento=art.viento,lado=q.n%2?1:-1;
      // El agua permanece en el suelo. Hojas y plumas giran en una corriente
      // lateral que se apaga antes de desaparecer. No se crean emisores.
      const ala=viento?Math.sin(Math.PI*u):0;
      const deriva=ala*lado*art.fuerza*.44;
      const x=q.x+deriva*q.cos,z=q.z-deriva*q.sen;
      const pulso=w?.88+.17*(1-Math.exp(-8*u)):1;
      poner(art.trazo,x,y+ala*.21,z,tam*pulso,a+lado*ala*.88,w?1.22-.16*u:1);
      const t=rayo?Math.min(1,u*2.8):w?(u*3)%1:u;
      if(t<.98){
        const largo=rayo?.26*(1+Math.sin(41*t)):w?0:art.fuerza*t*.36;
        const eco=w?.11+1.17*t:rayo?.44+.41*Math.cos(26*t):.29+.61*Math.sin(Math.PI*t);
        poner(art.luz,x+q.cos*lado*largo,y+.023+(w?0:t*(viento?.74:.39)),z-q.sen*lado*largo,
          tam*eco*Math.min(1,(1-t)*6),a+lado*t*(w?.38:2.1),w?.9:1);
      }
    }
    for(const mesh of lotes){mesh.visible=mesh.count>0;if(mesh.visible)mesh.instanceMatrix.needsUpdate=true;}
    if(oculto||dormido){ultimo=null;for(const q of slots)q.vida=0;}
  });
  return (id,x,y,z,ang)=>{
    const art=tipos.get(id);if(!art)return;
    const w=art.tipo==='agua',d=Math.hypot(x-px,z-pz);
    if(ultimo===id&&desde<.21&&d<(w?.63:1.01))return;
    dormido=false;ultimo=id;desde=0;px=x;pz=z;
    const q=slots[cabeza++%total],n=cabeza,lado=n%2?1:-1;
    const dx=w?.14:.19;
    q.art=art;q.n=n;q.tam=w?.73+.12*Math.sin(n*2.4):id==='zumian'?.81:.58;
    q.x=x+lado*dx*Math.cos(ang);q.z=z-lado*dx*Math.sin(ang);q.y=y+.023;
    q.sen=Math.sin(ang);q.cos=Math.cos(ang);q.ang=ang+(w?.73*Math.sin(n*2.45):lado*.21);
    q.vida=q.dur=w?4.5:id==='raijin'?2.4:1.73;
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
  fn(id,v.x,v.y-altura,v.z,o.rotation.y);
}

G.FZ_HUELLAS={prepararViaje,trazar,aplauso,texto,regla,ficha,encargo,puente,abrir,dado,paso,evento,cerrar};
})();
