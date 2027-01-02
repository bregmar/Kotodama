// Interpretación para tvOS. No interviene en el sorteo ni desplaza la raíz.
// Cada ficha usa su reloj de animación, incluso al entrar y salir de una pausa.
(function(G){
'use strict';
// Gesto, cadencia, amplitud, mano, tiempo hasta volver a mirar al compañero,
// energía de los apéndices y dos interjecciones breves en inglés.
const reparto={
 neko:       ['curioso',1.16,1.15, 1,3.7,1.38,'Meow!','Mrr!'],
 kitsune:    ['pillo',1.08,1.06,-1,4.5,1.18,'Aha!','Oops!'],
 zumian:     ['firme',.86,1.08,1,5.2,.58,'Heave!','Oof!'],
 samurai:    ['venia',.94,.87,-1,5.7,.61,'Ha!','Again!'],
 inoshishi:  ['firme',1.18,1.14,-1,3.9,.84,'Oink!','Oh!'],
 monje:      ['venia',.77,.83,1,6.2,.61,'Good!','Hmm…'],
 buda:       ['sereno',.73,.88,-1,6.8,.66,'Ho ho!','Oh!'],
 geisha:     ['venia',.88,.91,1,5.3,.98,'Ta-da!','Oh my!'],
 tengu:      ['pillo',1.14,1.12,1,4.1,1.17,'Caw!','Almost!'],
 kappa:      ['curioso',.96,1.04,-1,4.8,.84,'Splash!','Plop!'],
 komaa:      ['firme',1.05,1.03,1,4.4,1.12,'Woof!','Grr!'],
 komaun:     ['sereno',.92,.97,1,5.6,1.06,'Yes!','Phew!'],
 ryu:        ['vuelo',.97,1.07,1,4.9,1.22,'Roar!','Whoa!'],
 hakuryu:    ['vuelo',.78,.92,-1,6.1,.98,'Soar!','Oh!'],
 fenix:      ['vuelo',1.11,1.14,-1,4.6,1.37,'Shine!','Aw!'],
 grulla:     ['vuelo',.85,.83,1,5.9,1.16,'There!','Oh!'],
 raijin:     ['firme',1.24,1.15,1,3.6,1.39,'Zap!','Pfft!'],
 kodama:     ['curioso',1.13,1.18,-1,3.4,1.27,'Echo!','Eep!'],
 kabukimaru: ['teatro',.98,1.2,-1,4.3,1.03,'Bravo!','Alas!']
};
const curva=u=>u<0?0:u>1?1:u*u*(3-2*u);
const pulso=(v,a,b,c,d)=>curva((v-a)/(b-a))*curva((d-v)/(d-c));
const lim=(x,r)=>x< -r?-r:x>r?r:x;

// Frecuencia por distancia, apoyo, contrapeso, suspensión y eco de la estela.
// La posición de las patas sigue perteneciendo al clip del esqueleto.
const andares={
 neko:[7.15,.021,.035,.29,.67], kitsune:[6.9,.039,.052,.4,.79],
 zumian:[4.2,.08,.06,.17,.99], samurai:[5.3,.045,.021,.24,.57],
 inoshishi:[7.1,.065,.04,.26,.92], monje:[4.4,.019,.014,.69,.29],
 buda:[3.5,.016,.019,.84,.23], geisha:[6.3,.027,.031,.31,.65],
 tengu:[6.2,.051,.067,.74,.82], kappa:[4.7,.044,.059,.56,.61],
 komaa:[6.8,.072,.046,.35,.83], komaun:[5.4,.056,.044,.4,.71],
 ryu:[3.3,.045,.082,.91,.89], hakuryu:[3.1,.061,.071,.95,.74],
 fenix:[4.6,.042,.065,.86,.78], grulla:[3.8,.038,.055,.89,.64],
 raijin:[4.9,.066,.061,.62,.94], kodama:[6.6,.053,.047,.65,.63],
 kabukimaru:[5.7,.064,.06,.36,.87]
};
// Salida, marcha, inclinación lateral, frecuencia angular del vuelo,
// recorrido de un semialeteo, altura relativa y fuerza del aire al pasar.
// La cadera se apoya en el pie que carga el peso, no en un segundo reloj.
const estilo={
 neko:       [.119,-.024,.031, 0,0,0,.39],
 kitsune:    [.163,.012,.038, 5.45,0,.028,.57],
 zumian:     [.185,-.063,.079,0,0,0,.97],
 samurai:    [.158,-.019,.024,0,0,0,.47],
 inoshishi:  [.181,-.038,.061,0,0,0,.81],
 monje:      [.069,-.015,.022,3.57,0,.017,.29],
 buda:       [.085,-.026,.049,0,0,0,.34],
 geisha:     [.082,-.017,.032,0,0,0,.52],
 tengu:      [.157,.041,.061,10.85,.37,.085,1],
 kappa:      [.135,-.042,.063,5.23,0,.021,.83],
 komaa:      [.163,-.024,.041,0,0,0,.71],
 komaun:     [.127,-.031,.046,0,0,0,.54],
 ryu:        [.138,.021,.05,4.42,0,.027,.95],
 hakuryu:    [.093,.017,.044,3.83,0,.045,.77],
 fenix:      [.142,.039,.047,8.22,.33,.065,.93],
 grulla:     [.117,.016,.051,6.84,.39,.073,.82],
 raijin:     [.179,-.014,.052,6.01,0,.024,.98],
 kodama:     [.124,-.051,.058,7.14,0,.042,.49],
 kabukimaru: [.188,-.054,.056,0,0,0,.64]
};
function crear(g){
  const u=g.userData,p=reparto[u.pj];
  if(!p||localStorage.kFzLatidos==='0'||localStorage.kFzVida==='0'||
     window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)return null;
  return {p,muelle:0,onda:0,saludo:0,sonAnterior:0,toqueAnterior:0,recepcion:0,estilo:estilo[u.pj],banco:0,cadera:0,colaAire:0,paleteo:0,aleteo:0,vuelo:0,brisa:0,flex:0,
    marcha:andares[u.pj],fase:0,avance:0,empuje:0,t:0,edad:0,animo:0,lado:p[3],ciclo:0,ultimo:null,orden:0,
    proxima:p[4]*.41,curio:0,ojos:0,pupila:0,cerrar:0,
    alto:0,giro:0,ladea:0,codo:0,palma:0,pecho:0,oreja:0,cola:0,raiz:0,punta:0,
    impulso:0,vertical:0,apoyo:0,viraje:0,acento:0,brillo:0};
}
function obtener(g){
  const u=g.userData;
  if(u.latidoTV===undefined)u.latidoTV=crear(g);
  return u.latidoTV;
}
// Usar la referencia del actor real, nunca el orden en pantalla. Una sola
// réplica corta, que no roba el protagonismo a un gesto de mayor prioridad.
function decir(g,que,lado=0){
  if(!g?.userData)return;
  const a=obtener(g);
  if(!a)return;
  const eco=que==='eco'||que==='escucha';
  if((eco&&a.animo&&a.edad<1.42)||(a.ultimo===que&&a.edad<.48))return;
  a.orden++;a.edad=eco?-.16/a.p[1]:0;a.ultimo=que;
  a.lado=lado?Math.sign(lado):a.p[3]*(a.orden%3===0?-1:1);
  a.animo=eco?3:que==='pena'||que==='pierde'||que==='corto'?-1:
    que==='susto'||que==='reto'||que==='prepara'?2:1;
  a.acento=que==='triunfo'||que==='pleno'||que==='sello'||que==='remonta'?1:.73;
  a.proxima=a.t+a.p[4];a.curio=0;
}
function vecino(s,i,j,evento){
  const a=s.pl[i]?.obj,b=s.pl[j]?.obj;
  if(!a||!b||a===b||s.st?.neo||s.st?.free||s.st?.s!==s.board)return;
  const x=b.position.x-a.position.x,z=b.position.z-a.position.z;
  const cos=Math.cos(a.rotation.y),sen=Math.sin(a.rotation.y);
  decir(a,evento,x*cos-z*sen||i-j);
  decir(b,'eco',z*Math.sin(b.rotation.y)-x*Math.cos(b.rotation.y)||j-i);
}
function cuadro(g,dt,libre,paso,velocidad,viraje,vy,impedido){
  const a=obtener(g);
  if(!a||!(dt>0))return a;
  dt=Math.min(.075,dt);a.t+=dt;
  const p=a.p,modo=p[0],cad=p[1],fuerza=p[2],mano=p[3],intervalo=p[4],eco=p[5];
  const u=g.userData,animo=a.animo;
  const reserva=impedido||u.post||(u.ride&&!u.viajeActivo)||u.aparta||u.frenteFiesta||u.pasajeroTV!=null;
  // Los aterrizajes son una reacción a la velocidad vertical observada.
  // Un portal, una carreta o la reubicación de una ficha no son un impacto.
  const cae=!u.ride&&!reserva&&a.vertical< -1.08&&vy>-.26&&Math.abs(vy)<.84;
  if(cae)a.impulso=Math.max(a.impulso,Math.min(1,-a.vertical*.28));
  a.vertical=!u.ride&&!reserva&&Math.abs(vy)<10?vy:0;
  a.impulso=reserva?0:a.impulso*Math.exp(-dt*10);
  a.apoyo+=(a.impulso-a.apoyo)*(1-Math.exp(-dt*25));
  const k=1-Math.exp(-dt*15),v=1-Math.exp(-dt*10);
  a.viraje+=((!reserva&&paso?lim(viraje,4.2)*Math.min(1,velocidad):0)-a.viraje)*k;
  const [frecuencia,peso,balance,flota,rebote]=a.marcha;
  const va=!reserva&&paso?Math.min(1.65,Math.max(0,velocidad)):0;
  // Ataque, transferencia y frenada. Sin leer el reloj general ni tocar la raíz.
  a.avance+=(va-a.avance)*(1-Math.exp(-dt*(va>a.avance?13:8)));
  a.empuje+=((va-a.avance)-a.empuje)*k;
  a.fase=(a.fase+dt*frecuencia*a.avance)%(2*Math.PI);
  const marcha=Math.min(1,a.avance);
  const lateral=marcha*Math.sin(a.fase);
  const e=a.estilo,viaje=u.viajeActivo;
  const flotar=!reserva && (u.ride||u.flyer) && !u.viajeCalmo && e[3]>0;
  const aireActivo=flotar?marcha:0;
  if(aireActivo||a.vuelo>.001){
    a.paleteo=(a.paleteo+dt*e[3]*(.85+.15*marcha))%(2*Math.PI);
  }else a.paleteo=0;
  // Primero recoge, luego empuja hacia abajo. El cuerpo sube con retraso,
  // mientras el golpe de aire alcanza las hojas un instante después.
  a.vuelo+=(aireActivo-a.vuelo)*(1-Math.exp(-dt*(aireActivo>a.vuelo?15:12)));
  // Abrir para frenar, recoger al quedar en reposo. La recepción
  // modifica el tronco y el apoyo, sin hundir la malla en el tablero.
  const frenada=flotar?curva((a.vuelo-.065)/.33)*curva(-a.empuje*3.7):0;
  a.recepcion+=(frenada-a.recepcion)*(1-Math.exp(-dt*(frenada>a.recepcion?19:10)));
  const faseAla=a.paleteo,ancho=a.vuelo*e[4];
  const baja=ancho?Math.sin(faseAla):0;
  const batida=faseAla+.17*Math.sin(faseAla);
  a.aleteo=ancho*(Math.cos(batida)-.12*Math.sin(2*batida))+.21*e[4]*a.recepcion;
  a.flex=a.vuelo*e[5]*(.87*Math.sin(faseAla-1.13)-.13*Math.sin(2*faseAla-.45))-.025*a.recepcion;
  a.colaAire+=((ancho?Math.max(0,baja)*a.vuelo:0)-a.colaAire)*k;
  a.brisa=e[6]*(ancho?.24*marcha+.76*a.colaAire:marcha*(.52+.48*Math.abs(lateral)));
  const bascula=viaje?.arranqueTV||0;
  const emp=lim(.86*a.empuje+.45*bascula,1);
  // Mantener el centro dentro de la base de apoyo. Una pose especial
  // conserva su propio contacto, también al entrar en una carreta.
  const cargaPie=lim(u.apoyoTV||0,1);
  a.cadera+=((reserva||flotar?0:e[2]*marcha*cargaPie)-a.cadera)*k;
  a.banco+=((reserva?0:flotar?e[2]*.56*a.vuelo*Math.sin(faseAla-.64):-.66*a.cadera)-a.banco)*v;
  const inclinacion=reserva?0:e[0]*emp+e[1]*marcha+.28*a.flex+.105*a.recepcion;
  const carga=marcha*((1-flota)*Math.sin(2*a.fase)+flota*Math.sin(a.fase-.58));
  const arrastre=marcha*Math.sin(a.fase-1.16);
  const aire=libre&&!animo?Math.sin(a.t*2.43*cad+mano):0;
  if(animo)a.edad+=dt*cad;
  if(!reserva&&libre&&!animo&&a.t>=a.proxima){
    a.curio=a.t;a.ciclo++;a.lado=mano*(a.ciclo%2?-1:1);
    a.proxima=a.t+intervalo*(1+.19*Math.sin(a.ciclo*2.4+cad));
  }
  const natural=a.curio?a.t-a.curio:9;
  if(natural>1.3||!libre||animo)a.curio=0;
  const miro=a.curio?pulso(natural,0,.21,.54,1.14):0;
  const t=a.edad,mal=animo===-1,bien=animo===1;
  const activo=animo&&t>=0&&!reserva;
  const fase=activo?pulso(t,0,.14,.24,.48):0;
  const gesto=activo?pulso(t,.1,.42,.82,1.55)*a.acento*fuerza:0;
  const fin=activo?pulso(t,.68,.87,1.03,1.57):0;
  const firme=modo==='firme',venia=modo==='venia'||modo==='sereno';
  const ladeo=modo==='curioso'||modo==='pillo',ala=modo==='vuelo';
  const niega=mal&&!venia&&a.orden%3!==0?Math.sin((t-.3)*12.4)*gesto:0;
  const brinco=bien&&!venia?Math.sin((t-.26)*(firme?8:12))*gesto:0;
  const suelto=animo===3 ? .68 : 1;
  const giro=a.lado*((ladeo?.208:.13)*miro+(modo==='teatro'?.22:.113)*gesto*suelto-.074*fin)+.119*niega;
  const alto=(mal?-.148:animo===2?.038:venia?-.16:.118)*gesto+.042*brinco+
    (mal?.044:-.036)*fase+(venia?.067:.032)*fin+.042*miro;
  const inclina=a.lado*((ladeo?.123:.042)*miro+(firme?.035:ala?.102:.082)*gesto)+.024*niega;
  const impulso=activo?pulso(t,.01,.095,.51,1.11):0;
  // Las pupilas preceden al cuello. El cierre se aplica a ambos ojos.
  a.ojos+=((reserva?0:a.lado*(.073*impulso+.064*miro)+.008*a.viraje)-a.ojos)*(1-Math.exp(-dt*33));
  a.pupila+=((reserva?0:.043*fase+(mal?-.061:.044)*gesto)-a.pupila)*k;
  a.cerrar=activo&&mal?pulso(t,.22,.34,venia?.77:.55,venia?.95:.7):0;
  a.brillo=activo&&bien?pulso(t,.1,.23,.61,.96):0;
  a.alto+=((reserva?0:alto+.35*inclinacion-.082*a.apoyo+peso*(.57*carga-a.empuje)+.012*aire)-a.alto)*k;
  a.giro+=((reserva?0:giro+.019*a.viraje-balance*lateral*.53)-a.giro)*k;
  a.ladea+=((reserva?0:inclina-.46*a.banco-.012*a.viraje+balance*(.53*arrastre-.25*lateral))-a.ladea)*v;
  a.pecho+=((reserva?0:.10*a.apoyo+inclinacion+peso*(.39*a.empuje+.34*carga)-.009*aire+gesto*(mal?.063:venia?.083:-.039)-brinco*.02)-a.pecho)*v;
  const manoLibre=libre&&!reserva&&animo!==3;
  a.palma+=((manoLibre?(bien?-.15:mal?.052:-.066)*gesto+.032*fase+.012*aire:0)-a.palma)*v;
  a.codo+=((manoLibre?(bien?.23:mal?.069:.103)*gesto+.024*brinco+.018*aire:0)-a.codo)*(1-Math.exp(-dt*9));
  a.oreja+=((reserva?0:eco*((mal?-.26:.19)*gesto+.19*miro-.128*brinco+rebote*(.147*carga-.09*a.empuje)))-a.oreja)*k;
  // La base acompaña el giro de la cadera. La punta sigue por inercia.
  const tCola=a.t*cad+mano,curiosidad=libre&&!animo&&!paso?
    .17*Math.sin(7*tCola)*Math.max(0,Math.sin(1.45*tCola))**6:0;
  const objetivo=reserva?0:eco*(.37*brinco+.24*niega-.106*a.viraje+.14*miro+
    rebote*(.36*arrastre-.135*a.empuje+.067*aire)+curiosidad);
  a.raiz+=(objetivo-a.raiz)*(1-Math.exp(-dt*14));
  a.punta+=(a.raiz-a.punta)*(1-Math.exp(-dt*(reserva?12:6)));
  a.cola=.32*a.raiz+.68*a.punta;
  a.saludo=activo&&bien?pulso(t,.06,.33,.8,1.21):0;
  const ondula=.2*Math.sin(2.6*tCola)+.6*marcha*Math.sin(a.fase-1.1)+.56*a.punta-.08*a.viraje;
  a.onda+=((reserva?0:lim(ondula,1))-a.onda)*v;
  a.muelle+=((reserva?0:lim(.62*arrastre+.32*a.empuje+.43*brinco-.48*a.recepcion+
      .22*a.onda+.45*a.colaAire+.17*a.apoyo,1))-a.muelle)*k;
  if(t>1.65)a.animo=0;
  return a;
}
function frase(f,n){
  if(!window.KFJ?.en)return;
  const p=reparto[f.pj];
  return n==='susto'?'Whoa!':n==='pena'?(f.saldo<=-2?'Again!':p?.[7]||'Oh!'):
    f.saldo<=-2?'I’m back!':n==='triunfo'?(f.desafia?'Gotcha!':'Yes!'):p?.[6]||'Yes!';
}
// Preparar únicamente los cuatro participantes en la cola de imágenes de tvOS.
function cargar(pl){
  if(typeof window.nAdelanta!=='function'||localStorage.kFzVida==='0')return;
  const rutas=[];
  for(const p of pl){
    const id=p.c?.pj;
    if(!reparto[id])continue;
    rutas.push('img/fiesta/gestos458/'+id+'.webp','img/fiesta/dialogo467/'+id+'.webp');
  }
  if(rutas.length)window.nAdelanta(rutas);
}
// Las plumas de Tengu están en el dorso, separadas de los dos abanicos.
// Dos huesos hijos de la columna. Los pesos se miden una vez en reposo.
// Las posiciones duplicadas de una costura reciben la misma influencia.
let plumas;
function alas(m){
  const T=window.THREE,o=m.getObjectByProperty('isSkinnedMesh',true);
  if(!o||!m.userData.rigFixed&&!m.userData.noCut)return;
  const s=o.skeleton,raiz=s.bones.findIndex(b=>b.name==='Spine');
  const {position:p,skinIndex:si,skinWeight:sw}=o.geometry.attributes;
  if(raiz<0||p.count!==19841||!sw||!si||s.bones.length!==24)return;
  const articulaciones=[],n=s.bones.length;
  for(let j=0;j<2;j++){
    const signo=j?1:-1,b=new s.bones[raiz].constructor();
    b.name='PlumasTV'+j;
    const reposo=new T.Matrix4().makeTranslation(.145*signo,-.271,-.341);
    const local=s.boneInverses[raiz].clone().multiply(reposo);
    local.decompose(b.position,b.quaternion,b.scale);
    s.bones[raiz].add(b);
    s.bones.push(b);s.boneInverses.push(reposo.clone().invert());
    articulaciones.push({b,signo,q:b.quaternion.clone()});
  }
  // Rehacer el búfer antes de la primera actualización de piel.
  s.boneMatrices=new Float32Array(s.bones.length*16);
  if(!plumas){
    const filas=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),d=Math.abs(x),y=p.getY(i),z=p.getZ(i);
      if(d<.102||z>-.224||y<-.51||y>-.059)continue;
      const w=curva((d-.102)/.197)*curva((-z-.224)/.122)*
        curva((y+.51)/.124)*curva((-.059-y)/.083);
      if(w>.003)filas.push(i,x>0?1:0,w);
    }
    plumas=Float32Array.from(filas);
  }
  for(let j=0;j<plumas.length;j+=3){
    const i=plumas[j],ala=n+plumas[j+1],w=plumas[j+2];
    pesar(si,sw,i,ala,w);
  }
  si.needsUpdate=sw.needsUpdate=true;
  const giro=new T.Quaternion(),eje=new T.Vector3(0,0,1),barrido=new T.Vector3(0,1,0);
  return a=>{
    for(const u of articulaciones){
      u.b.quaternion.copy(u.q);
      if(!a||a.vuelo<.001)continue;
      u.b.quaternion.multiply(giro.setFromAxisAngle(eje,u.signo*a.aleteo))
        .multiply(giro.setFromAxisAngle(barrido,u.signo*.16*a.vuelo*Math.sin(a.paleteo))).normalize();
    }
  };
}
// Pivotes medidos en los GLB ya corregidos. Las máscaras se calculan una
// vez por modelo, en reposo. La malla y la pose originales siguen siendo
// la referencia en todas las mezclas, incluso al cambiar de clip.
const apoyos={
 neko:[17071,'Hips',-.29,-.58,-.19,.19,.12],
 kitsune:[17146,'Hips',.06,-.55,-.21,.15,.104],
 ryu:[17650,'Hips',-.09,-.62,-.24,.16,.095],
 raijin:[17497,'Hips',0,-.65,-.22,.135,.086],
 komaa:[18140,'Hips',0,-.59,-.23,.17,.125],
 komaun:[17467,'Hips',.21,-.58,-.25,.15,.116],
 grulla:[18202,'Hips',0,-.56,-.27,.152,.095],
 fenix:[18025,'Hips',.24,-.41,-.26,.142,.111],
 kappa:[17237,'Head',-.04,.80,0,.19,.093],
 kodama:[16831,'Head',.04,.71,0,.204,.108],
 geisha:[42276,'Head',0,.66,0,.064,.056],
 zumian:[17295,'Head',0,.79,0,.094,.07],
 samurai:[43867,'Head',0,.61,.20,.044,.026],
 inoshishi:[12100,'Head',0,.78,0,.13,.11],
 monje:[40414,'Head',0,.84,0,.067,.03]
};
const zonas=new Map();
function articulacion(m,id){
  const datos=apoyos[id],T=window.THREE;
  if(!datos)return;
  const o=m.getObjectByProperty('isSkinnedMesh',true);
  if(!o)return;
  const s=o.skeleton,[cantidad,padre,x,y,z,radio,altura]=datos;
  const a=s.bones.findIndex(b=>b.name===padre);
  const {position:p,skinIndex:si,skinWeight:sw}=o.geometry.attributes;
  if(a<0||!si||!sw||p.count!==cantidad||s.bones.length!==24)return;
  const cola=padre==='Hips';
  let zona=zonas.get(id);
  if(!zona){
    const indices=[];
    for(let i=0;i<cantidad;i++){
      const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);
      let w=0;
      if(cola){
        if(Y>-.02||Y<-.88)continue;
        const u=curva((-Z-.32)/.18)*curva((Y+.88)/.16);
        if(id==='neko')w=curva((-X-.32)/.16)*curva((-Z-.065)/.16)*curva((-.22-Y)/.14);
        else if(id==='fenix')w=curva((-Z-.25)/.13)*curva((X-.17)/.31)*curva((-.04-Y)/.12);
        else if(id==='komaun')w=u*curva((X-.13)/.22);
        else if(id==='grulla')w=u*curva((-.42-Y)/.13);
        else w=u*curva((-.12-Y)/.21);
      }else{
        if(Y<y)continue;
        w=curva((Y-y)/.118);
        if(id==='geisha')w*=curva((-Z-.28)/.14);
        if(id==='samurai')w*=curva((Z-.22)/.12);
        if(id==='inoshishi')w*=curva((Math.abs(X)-.24)/.15);
      }
      if(w>.02)indices.push(i,w);
    }
    zona=Float32Array.from(indices);zonas.set(id,zona);
  }
  if(!zona.length)return;
  const b=new s.bones[a].constructor(),n=s.bones.length;
  b.name='ImpulsoTV_'+id;
  const base=new T.Matrix4().makeTranslation(x,y,z);
  s.boneInverses[a].clone().multiply(base).decompose(b.position,b.quaternion,b.scale);
  s.bones[a].add(b);s.bones.push(b);s.boneInverses.push(base.clone().invert());
  s.boneMatrices=new Float32Array(s.bones.length*16);
  // Conservar el resto del peso sobre los tres huesos originales de mayor
  // influencia. Al cuantizar a 8 bits repartir también el último bit.
  for(let j=0;j<zona.length;j+=2)pesar(si,sw,zona[j],n,zona[j+1]);
  si.needsUpdate=sw.needsUpdate=true;
  const inicio=b.quaternion.clone(),r=new T.Quaternion(),v=new T.Vector3(0,cola?1:0,cola?0:1),h=new T.Vector3(1,0,0);
  return e=>{
    b.quaternion.copy(inicio);
    if(!e)return;
    const balance=cola?e.onda:e.muelle*.76+.4*e.oreja;
    b.quaternion.multiply(r.setFromAxisAngle(v,radio*balance))
      .multiply(r.setFromAxisAngle(h,altura*(e.muelle+.45*e.saludo))).normalize();
  };
}
function pesar(si,sw,i,ala,w){
  const a=sw.getX(i),b=sw.getY(i),c=sw.getZ(i);
  const k=(1-w)/(a+b+c||1);
  si.setW(i,ala);sw.setXYZW(i,k*a,k*b,k*c,w);
  if(sw.normalized&&sw.array instanceof Uint8Array&&!sw.isInterleavedBufferAttribute){
    const v=sw.array,h=4*i,resta=255-v[h]-v[h+1]-v[h+2]-v[h+3];
    const max=v[h]>v[h+1]?h:h+1,z=v[max]>v[h+2]?max:h+2;
    v[v[z]>v[h+3]?z:h+3]+=resta;
  }
}
// El cascabel es una pieza rígida con el punto de giro en la anilla.
// Su sonido solo sigue los pasos del jugador activo, salvo el breve
// redoble de su celebración. No se dispara al posar en menús ni al pausar.
function joya(g,a,viaja){
  const u=g.userData,ancla=u.insigniaTV;
  if(!ancla)return;
  const gato=u.pj==='neko',v=viaja&&a?Math.min(1,a.avance):0;
  const toque=a&&gato?a.saludo*Math.sin((a.edad-.19)*17):0;
  ancla.rotation.z=a?(gato?.34:.16)*a.muelle+toque*.47:0;
  ancla.rotation.x=a?(gato?.19:.07)*Math.abs(a.muelle):0;
  if(!a||!gato)return;
  const paso=Math.sin(a.fase-.45);
  const sonar=v>.36&&paso>.78&&a.sonAnterior<=.78;
  const premio=a.saludo>.34&&toque>.28&&a.toqueAnterior<=.28;
  a.sonAnterior=paso;a.toqueAnterior=toque;
  if((sonar||premio)&&a.t-(a.tintin||-1)>.27&&G.FZK?.ac?.()){
    a.tintin=a.t;
    const f=premio?2087:1973+26*Math.sin(a.t*4.6),amp=premio?.029:.012;
    G.FZK.tone(f,0,.193,'sine',amp,f*.99);
    G.FZK.tone(f*1.437,.007,.132,'sine',amp*.56);
  }
}
G.FZ_LATIDOS={articulacion,joya,reparto,andares,estilo,alas,decir,cuadro,vecino,frase,cargar};
})(K.games);
