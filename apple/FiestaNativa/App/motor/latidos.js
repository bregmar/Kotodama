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
function crear(g){
  const u=g.userData,p=reparto[u.pj];
  if(!p||localStorage.kFzLatidos==='0'||localStorage.kFzVida==='0'||
     window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)return null;
  return {p,marcha:andares[u.pj],fase:0,avance:0,empuje:0,t:0,edad:0,animo:0,lado:p[3],ciclo:0,ultimo:null,orden:0,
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
  a.alto+=((reserva?0:alto-.082*a.apoyo+peso*(.57*carga-a.empuje)+.012*aire)-a.alto)*k;
  a.giro+=((reserva?0:giro+.019*a.viraje-balance*lateral*.53)-a.giro)*k;
  a.ladea+=((reserva?0:inclina-.012*a.viraje+balance*(.53*arrastre-.25*lateral))-a.ladea)*v;
  a.pecho+=((reserva?0:.10*a.apoyo+peso*(a.empuje+.41*carga)-.009*aire+gesto*(mal?.063:venia?.083:-.039)-brinco*.02)-a.pecho)*v;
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
G.FZ_LATIDOS={reparto,andares,decir,cuadro,vecino,frase,cargar};
})(K.games);
