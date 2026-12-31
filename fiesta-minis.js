// Kotodama: minijuegos de la Fiesta Kotodama (tanda 1: ideas de Mario). Diseño original.
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const M = (c, o = {}) => new (T().MeshStandardMaterial)(Object.assign({ color: c, roughness: .6 }, o));
const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new (T().Mesh)(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
// bucle por cuadro hasta que f devuelva true
const runLoop = (st, f) => new Promise(res => { let tt = 0; const g = (t, dt) => { tt += dt; let d = false; try { d = f(tt, dt, t); } catch (e) { console.error(e); d = true; } if (d) { const k = st.upd.indexOf(g); if (k >= 0) st.upd.splice(k, 1); res(); } }; st.upd.push(g); });
const drum = (ms) => { const a = X().ac(); if (!a || !K.noise) return; const n = Math.floor(ms / 55); for (let k = 0; k < n; k++) K.noise(k * .055, .05, .05 + .1 * k / n, 300); X().tone(90, ms / 1000, .5, 'sine', .3, 50); };
const chime = (v = .1) => { X().tone(1568, 0, 1.2, 'sine', v); X().tone(2093, .02, 1, 'sine', v * .6); };
// reloj en pantalla
const clock = secs => {
  const el = document.createElement('div');
  el.className = 'fz-clock fz-dial';
  el.setAttribute('role', 'timer');
  el.innerHTML = '<svg aria-hidden="true" viewBox="0 0 32 32"><circle cx="16" cy="16" r="12"/><circle cx="16" cy="16" r="12" pathLength="100" transform="rotate(-90 16 16)"/><path d="M16 9v7l5 3"/></svg><b></b>';
  const arc = el.querySelector('circle + circle'), number = el.querySelector('b');
  let last, fraction;
  // Misma fuente de tiempo que la partida. Al pausar no continúa por su cuenta.
  const set = t => {
    const left = Math.max(0, secs - t), r = Math.ceil(left);
    const pct = Math.min(100, Math.ceil(100 * left / secs));
    if (pct !== fraction) {
      fraction = pct;
      arc.setAttribute('stroke-dasharray', pct + ' 100');
    }
    if (last === r) return;
    last = r;
    G._fz?.()?.st?.toma?.reloj?.(r);
    number.textContent = r;
    el.setAttribute('aria-label', r === 1 ? '1 segundo' : r + ' segundos');
    el.classList.toggle('hurry', r <= 5);
    el.classList.toggle('par', r % 2 === 0);
  };
  set(0);
  document.getElementById('fzov').appendChild(el);
  return { set, rm: () => el.remove() };
};
// Seis fotos de los modelos de Fiesta en una sola tira transparente.
// El ancho de cada cuadro es 1/6 del natural. Recortar sobre el <img>
// existente conserva tanto el espacio del marcador como la zona de toque.
const tiras=new Set('neko kitsune kappa ryu hakuryu komaa komaun tengu inoshishi zumian raijin geisha fenix grulla monje buda samurai kodama'.split(' '));
const estadosCara={reposo:0,atento:1,alegria:2,pena:3,susto:4,triunfo:5};
const rachaMini=p=>{
  const s=G._fz?.(),i=s?.pl?.indexOf(p)??-1;
  return i>=0?G.FZ_CARACTER?.leer?.(s,i)?.saldo||0:0;
};
// La segunda tira utiliza las mismas mallas desde seis ángulos/gestos.
// Se decodifica una vez por actor de la mesa. Al faltar la tira o salir,
// siempre queda el retrato clásico. No hay un segundo renderizador 3D.
const tomasCortas=new Map();
function prepararToma(aro,pj,quieto){
  if(quieto||!tiras.has(pj)||window.localStorage?.kFzTomas==='0'||
     typeof Image==='undefined'||typeof Image.prototype.decode!=='function')return;
  let tira=tomasCortas.get(pj);
  if(!tira){
    const img=new Image();
    img.src='img/fiesta/dialogo467/'+pj+'.webp';
    tira={img,lista:false};
    tomasCortas.set(pj,tira);
    img.decode().then(()=>{tira.lista=img.naturalHeight>0&&img.naturalWidth===6*img.naturalHeight;},
      ()=>{if(tomasCortas.get(pj)===tira)tomasCortas.delete(pj);});
    if(tomasCortas.size>4)tomasCortas.delete(tomasCortas.keys().next().value);
  }
  aro.style.setProperty('--hoja','url("img/fiesta/dialogo467/'+pj+'.webp")');
  return tira;
}
function tomaCorta(f,n){
  if(!f?.tiraCorta?.lista)return;
  const a=f.aro||f.ficha;
  if(f.corte===n)return;
  f.corte=n;
  if(n==null)delete a.dataset.corte;
  else a.dataset.corte=n;
}
G.FZ_MEDALLON=(img,pj,jugador)=>{
  if(!img||!tiras.has(pj)||window.localStorage?.kFzVida==='0')return;
  const quieto=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const tira=new Image();
  let actual='',lista=false;
  const poner=gesto=>{
    if(gesto===actual)return;
    const anterior=actual;
    actual=gesto;
    if(jugador)G._fz?.()?.st?.primerPlano?.propio(jugador,gesto);
    if (jugador?.kind==='human' && (gesto==='pena'||gesto==='alegria'||gesto==='triunfo'||gesto==='susto'))
      K.VOZ?.jugada?.(pj,gesto!=='pena'&&gesto!=='susto',rachaMini(jugador),gesto);
    if(!lista)return;
    img.style.objectPosition=((estadosCara[gesto]||0)*20)+'% 50%';
    if(!quieto&&anterior&&gesto!=='reposo'&&gesto!=='atento'){
      const pena=gesto==='pena',lado=pj==='neko'||pj==='kappa'||pj==='tengu'?-1:1;
      img.animate?.([{rotate:'0deg',scale:'1'},{rotate:(pena?-4:3)*lado+'deg',scale:pena?'.96':'1.07',offset:.38},
        {rotate:'0deg',scale:'1'}],{duration:340,easing:'ease-out'});
    }
  };
  tira.onload=()=>{
    if(!tira.naturalHeight||tira.naturalWidth!==tira.naturalHeight*6)return;
    img.style.objectFit='cover';
    // La mitad inferior remata en círculo. Arriba quedan libres orejas,
    // hojas y cuernos, sin agrandar el espacio reservado a la puntuación.
    img.style.borderRadius='17% 17% 50% 50% / 14% 14% 44% 44%';
    img.style.background='radial-gradient(circle closest-side at 50% 56%,var(--col,var(--c,#62508b)) 88%,#fff2c8 92% 97%,transparent 100%)';
    img.style.transformOrigin='50% 85%';
    img.style.transform='scale(1.10)';
    img.style.pointerEvents='none';
    img.style.objectPosition=((estadosCara[actual]||0)*20)+'% 50%';
    img.src=tira.src;lista=true;
  };
  tira.src='img/fiesta/gestos458/'+pj+'.webp';
  return poner;
};

// La puntuación sigue junto al objeto. Aquí se ve la reacción incluso cuando
// cambia ese rótulo, se oculta el modelo o se juega en pantalla dividida.
// Cada personaje tiene una entrada, una inclinación y una recuperación.
const firmasPlano={
  neko:[-7,12,1.03],kitsune:[5,10,.94],kappa:[-4,8,1.12],ryu:[6,11,.95],
  hakuryu:[-5,6,1.23],komaa:[7,9,.92],komaun:[-6,9,1.05],tengu:[-8,7,1.08],
  inoshishi:[4,7,.92],zumian:[-3,6,1.13],raijin:[6,13,.85],geisha:[-5,5,1.18],
  fenix:[8,13,.95],grulla:[-4,11,1.17],monje:[3,5,1.24],buda:[-3,4,1.29],
  samurai:[4,7,.97],kodama:[-7,12,1.14]
};
// Una frase por impulso, siempre breve. Están escritas para el bocadillo
// de juego. El marcador conserva fuera de él el nombre y la puntuación.
const exclamaciones={
  neko:['¡Miau!','¡Mrr!'],kitsune:['¡Ajá!','¡Uy!'],kappa:['¡Plis!','¡Plaf!'],
  ryu:['¡Roa!','¡Jop!'],hakuryu:['¡Vuela!','¡Ay!'],komaa:['¡Guau!','¡Grr!'],
  komaun:['¡Eso!','¡Uf!'],tengu:['¡Craa!','¡Casi!'],inoshishi:['¡Oinc!','¡Oh!'],
  zumian:['¡Dosu!','¡Uff!'],raijin:['¡Zum!','¡Puf!'],geisha:['¡Olé!','¡Vaya!'],
  fenix:['¡Brillo!','¡Ay!'],grulla:['¡Así!','¡Uy!'],monje:['¡Bien!','Mmm…'],
  buda:['¡Jo, jo!','¡Oh!'],samurai:['¡Ha!','¡Aún!'],kodama:['¡Eco!','¡Eep!']
};
// Una interpretación por asiento, también cuando la cámara está lejos o
// la ficha aún está saltando. Sólo cambia la pose al cruzar un acento.
// El retrato original sigue en primer lugar para el viaje Arcade de Shibuya.
G.FZ_ROSTROS_MESA=(s,caja)=>{
  const st=s.st;
  st.rostrosMesa?.soltar();
  if(window.localStorage?.kFzVida==='0'||window.localStorage?.kFzPlano==='0')return;
  const quieto=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const elenco=s.pl.map((p,i)=>{
    const pj=p.c?.pj;
    if(!tiras.has(pj))return;
    const carta=caja.children[i],aro=document.createElement('span'),foto=document.createElement('img');
    const [giro,salto,ritmo]=firmasPlano[pj];
    aro.className='fz-busto';
    aro.setAttribute('aria-hidden','true');
    aro.style.setProperty('--lado',giro+'deg');
    aro.style.setProperty('--vuelta',(-giro*.6)+'deg');
    aro.style.setProperty('--alto',(-salto)+'%');
    aro.style.setProperty('--ritmo',Math.round(860*ritmo)+'ms');
    foto.alt='';foto.draggable=false;
    foto.onload=()=>{
      if(foto.naturalHeight&&foto.naturalWidth===foto.naturalHeight*6)
        carta.classList.add('fz-con-rostro');
    };
    foto.src='img/fiesta/gestos458/'+pj+'.webp';
    aro.append(foto);
    carta.append(aro);
    const f={carta,aro,foto,pj,ritmo,tiraCorta:prepararToma(aro,pj,quieto),resto:0,pendiente:0,proximo:1.85+i*.43+ritmo,pose:''};
    pose(f,'reposo');
    return f;
  });
  if(!elenco.some(Boolean))return;
  let reloj=0;
  // Los interlocutores se miran, después toman la palabra por turnos.
  // El altavoz manda si hay voz. En silencio conservan la misma conversación.
  let dialogo;
  function soltarDialogo(){
    if(!dialogo)return;
    for(const f of [dialogo.a,dialogo.b]){
      tomaCorta(f,null);
      delete f.aro.dataset.habla;
    }
    dialogo=null;
  }
  function dialogar(dt){
    const d=dialogo;
    d.t+=dt;
    if(d.t>1.68||window.kPause?.paused||st.free)return soltarDialogo();
    const linea=K.VOZ?.intervencion?.();
    const voz=(linea?.evento==='gesto'||linea?.evento==='visita') && (linea.k===d.a.pj||linea.k===d.b.pj);
    const replica=voz?linea.k===d.b.pj:d.t>=d.relevo;
    const activo=replica?d.b:d.a,oyente=replica?d.a:d.b;
    const impulso=voz?K.VOZ.inflexionFrase?.(linea)||0:0;
    const inicio=replica?d.relevo:.055;
    const abre=voz?impulso>.23:d.t>=inicio&&d.t<inicio+.34;
    if(abre)d.hasta=d.t+.10;
    const toma=d.t<d.hasta||abre;
    if(d.actual!==activo||d.pulso!==toma){
      d.actual=activo;d.pulso=toma;
      delete oyente.aro.dataset.habla;
      if(toma)activo.aro.dataset.habla='si';
      else delete activo.aro.dataset.habla;
    }
    // En la réplica el primero acusa recibo y ambos vuelven a su pose.
    const cierre=d.t>1.22&&!voz;
    tomaCorta(oyente,cierre?null:replica&&d.t>.91?'alivio':oyente===d.a?d.miraA:d.miraB);
    tomaCorta(activo,cierre?null:toma?(d.reto?'esfuerzo':replica?'alivio':'asombro'):
      activo===d.a?d.miraA:d.miraB);
  }
  function pose(f,n){
    if(f.pose===n)return;
    f.pose=n;
    f.carta.dataset.actitud=n;
    f.foto.style.objectPosition=estadosCara[n]*20+'% 50%';
  }
  // Cuando están lejos, la respuesta se lee en los mismos retratos.
  // El gesto y su eco comparten el reloj de la mesa. Sin temporizadores,
  // otro lienzo o escrituras de estilos mientras la expresión no cambia.
  function mirar(i,j){
    const f=elenco[i];
    if(quieto||!elenco[j]||i===j)return;
    const dx=(j%2)-(i%2),dy=(j>>1)-(i>>1);
    f.aro.style.setProperty('--hacia',dx*4+'%');
    f.aro.style.setProperty('--altura',dy*3+'%');
    f.aro.style.setProperty('--inclinacion',(dx*(dy||1)*4)+'deg');
    f.aro.dataset.busca='si';
  }
  function soltarMirada(f){
    if(f.aro.dataset.busca)delete f.aro.dataset.busca;
  }
  function conversar(i,j,tipo){
    if(quieto||G.FZ_CURM||st.s!==s.board||st.neo||st.panelPodio||st.dead||s.fastCpu||
        st.free||window.kPause?.paused||i===j)return;
    const a=elenco[i],b=elenco[j];
    if(!a||!b)return;
    // Una llegada puede coincidir con los últimos décimos del anuncio
    // de avance. No debe borrar un premio ni la reacción a un revés.
    const llegada=tipo==='llegada';
    if(a.resto&&!(llegada&&a.tipo==='avanza')||b.resto||a.pendiente||b.pendiente)return;
    if(llegada&&a.tipo==='avanza')a.tipo=null;
    const reto=tipo==='desafio'||tipo==='revancha',apoyo=tipo==='apoyo'||tipo==='firme';
    // Una llamada y una respuesta, jamás una derrota o un premio ficticios.
    a.resto=1.76;a.cambio=1.38;a.segunda='atento';a.principal=reto?'atento':'alegria';
    a.proximo=b.proximo=reloj+4.5;
    a.vistazo=b.vistazo=0;
    pose(a,'atento');
    b.pendiente=.19*b.ritmo;
    b.eco=apoyo||reto?'atento':'alegria';
    b.respuesta=apoyo||reto?'alegria':'atento';
    mirar(i,j);mirar(j,i);
    soltarDialogo();
    const derecha=(i%2===(j%2))?i<j:i%2===0;
    dialogo={a,b,t:0,hasta:0,relevo:llegada?.43:.59,reto,miraA:derecha?'derecha':'izquierda',miraB:derecha?'izquierda':'derecha'};
    dialogar(0);
  }
  function marcar(i,tipo,vecino=-1){
    const f=elenco[i];
    if(!f||st.dead||st.s!==s.board||G.FZ_CURM||st.neo)return;
    const saldo=rachaMini(s.pl[i]),mala=tipo==='pierde'||tipo==='corto';
    const turno=tipo==='turno',listo=tipo==='prepara';
    if(turno&&f.resto>1&&f.tipo==='victoria')return;
    const grande=tipo==='sello'||tipo==='pleno'||tipo==='victoria'||tipo==='gana'&&saldo<=-2;
    const atento=listo||turno&&saldo<=-2;
    // La tirada corta decepciona, la compra del sello no es una pérdida.
    const principal=mala?'pena':atento?'atento':grande?'triunfo':'alegria';
    const duracion=listo?1.24:turno?1.66:grande?2.72:mala?2.36:2.08;
    if(f.tipo===tipo&&f.resto>duracion-.65)return;
    if(dialogo&&(f===dialogo.a||f===dialogo.b))soltarDialogo();
    tomaCorta(f,null);
    f.tipo=tipo;f.resto=duracion;f.pendiente=0;f.vistazo=0;
    f.respuesta=null;soltarMirada(f);
    if(!quieto&&(grande||mala||tipo==='gana'||tipo==='objeto'))f.aro.dataset.primer='si';
    else delete f.aro.dataset.primer;
    f.segunda=quieto||atento?'':grande?'alegria':mala?'atento':'';
    f.principal=principal;
    // Breve asombro antes de bajar la cabeza. Un buen lanzamiento o un
    // sello comienza con los ojos abiertos y acaba en una sonrisa.
    const entrada=!quieto&&mala;
    pose(f,entrada?'susto':principal);
    f.cambio=entrada?duracion-.35:0;
    f.proximo=reloj+duracion+f.ritmo*2;
    // Durante la tirada se ocultan los demás modelos para no tapar el
    // dado. Desde su esquina, quien juega a continuación puede responder.
    if(vecino<0 && (tipo==='pleno'||tipo==='corto')){
      const orden=s.ord?.length===elenco.length?s.ord:null;
      vecino=orden?orden[(orden.indexOf(i)+1)%orden.length]:(i+1)%elenco.length;
    }
    const otro=elenco[vecino];
    if(!otro||otro===f||otro.resto>0||quieto)return;
    if(turno||tipo==='gana'||tipo==='sello')mirar(i,vecino);
    mirar(vecino,i);
    otro.pendiente=.21*otro.ritmo;
    otro.respuesta=null;
    otro.vistazo=0;
    otro.proximo=reloj+3.2;
    otro.eco=mala?'susto':grande?'alegria':'atento';
  }
  function retratoTick(t,dt){
    if(G.FZ_CURM||st.s!==s.board||st.neo||st.panelPodio||st.dead)return soltarDialogo();
    reloj+=dt;
    if(dialogo)dialogar(dt);
    for(const f of elenco){
      if(!f)continue;
      if(f.resto>0){
        f.resto=Math.max(0,f.resto-dt);
        if(f.tipo&&!quieto){
          const baja=f.tipo==='corto'||f.tipo==='pierde';
          const sube=f.tipo==='pleno'||f.tipo==='sello'||f.tipo==='victoria';
          tomaCorta(f,baja&&f.resto<=1.58&&f.resto>1.12?'cierra':
            sube&&f.resto<=.89&&f.resto>.36?'alivio':f.tipo==='prepara'&&f.resto>.80?'esfuerzo':null);
        }
        if(!f.resto){
          pose(f,'reposo');f.tipo=null;soltarMirada(f);
          delete f.aro.dataset.primer;
        }
        else if(f.resto<=.55&&f.segunda)pose(f,f.segunda);
        else if(f.cambio&&f.resto<=f.cambio){pose(f,f.principal);f.cambio=0;}
      }else if(f.pendiente){
        f.pendiente=Math.max(0,f.pendiente-dt);
        if(!f.pendiente){
          pose(f,f.eco);f.resto=1.24;f.cambio=0;
          f.segunda=f.respuesta||'atento';f.respuesta=null;
        }
      }else if(!quieto&&reloj>=f.proximo){
        f.proximo=reloj+f.ritmo*5.1;
        f.vistazo=reloj+.43;
        pose(f,'atento');
      }else if(f.vistazo&&reloj>=f.vistazo){f.vistazo=0;pose(f,'reposo');}
    }
  }
  function soltar(){
    if(st.rostrosMesa!==api)return;
    soltarDialogo();
    const k=st.upd.indexOf(retratoTick);
    if(k>=0)st.upd.splice(k,1);
    for(const f of elenco)if(f){
      f.foto.onload=null;
      f.aro.remove();f.carta.classList.remove('fz-con-rostro');
      delete f.carta.dataset.actitud;
    }
    delete st.rostrosMesa;
  }
  const api=st.rostrosMesa={marcar,conversar,soltar};
  st.upd.push(retratoTick);
};

const primerPlano=(st,pl)=>{
  const mesa=G._fz?.(),cabecera=document.getElementById('fzov')?.querySelector('.fz-top');
  if(!cabecera||!pl.some(p=>tiras.has(p.c?.pj))||window.localStorage?.kFzPlano==='0')return;
  const quieto=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const fila=document.createElement('div'),asientos=pl.map(p=>mesa?.pl?.indexOf(p)??-1);
  fila.className='fz-plano';
  const dueto=pl.length===2;
  const globo=document.createElement('span');
  globo.className='fz-globo';globo.setAttribute('aria-hidden','true');
  const lema=document.createElement('span'),nombre=document.createElement('span');
  globo.append(nombre,lema);
  function hacer(p,i){
    const pj=p.c?.pj,asiento=asientos[i];
    const ficha=document.createElement('span');
    const plaza=asiento>=0?asiento:i;
    const id=document.createElement('small');
    id.textContent='J'+(plaza+1);
    ficha.style.setProperty('--jugador',X().COLS[plaza]);
    const img=document.createElement('img');
    const [giro,salto,ritmo]=firmasPlano[pj]||[4,8,1];
    const saldo=rachaMini(p);
    const rival=dueto?asientos[1-i]:asientos.find(j=>j!==asiento&&G.FZ_CARACTER?.frecuencia?.(mesa,asiento,j)>=2);
    const matiz=rival>=0?G.FZ_CARACTER?.matiz?.(mesa,asiento,rival):null;
    const desafia=matiz==='revancha'||matiz==='desafio';
    ficha.style.setProperty('--lado',giro+'deg');
    ficha.style.setProperty('--vuelta',(-giro*.6)+'deg');
    ficha.style.setProperty('--alto',(-salto-(saldo>=2?2:0))+'%');
    ficha.style.setProperty('--ritmo',Math.round(790*ritmo)+'ms');
    ficha.className='fz-reaccion';
    const inicial=desafia||saldo<=-2?'atento':saldo>=2||matiz==='alianza'?'alegria':'reposo';
    const f={p,pj,img,ficha,plaza,tiraCorta:prepararToma(ficha,pj,quieto),desafia,humano:p.kind==='human',base:'reposo',tiempo:0,espera:0,saldo,
      fase:'',inicial,proximo:1.4+ritmo+i*.37,ritmo};
    if(tiras.has(pj)){
      img.alt='';
      img.onerror=()=>{img.onerror=null;img.className='fz-repuesto';img.src=X().pjCut(pj);};
      img.src='img/fiesta/gestos458/'+pj+'.webp';
      ficha.append(img);
    }
    ficha.append(id);fila.append(ficha);
    return f;
  }
  const fichas=pl.map(hacer);
  fila.append(globo);
  function comentar(f,n){
    const [festejo,fallo]=exclamaciones[f.pj]||['¡Sí!','¡Ay!'];
    const frase=n==='susto'?'¡¿Eh?!':n==='pena'?(f.saldo<=-2?'¡Otra!':fallo):
      f.saldo<=-2?'¡Volví!':n==='triunfo'?(f.desafia?'¡Toma!':'¡Genial!'):festejo;
    nombre.textContent=f.p.name||'J'+(f.plaza+1);
    lema.textContent=frase;
    globo.style.setProperty('--jugador',X().COLS[f.plaza]);
    fila.classList.add('hablando');
  }
  let reloj=0,foco,siguiente=0;
  function enfocar(f){
    if(!f||f===foco)return;
    if(foco)foco.ficha.classList.remove('actua');
    foco=f;
    f.ficha.classList.add('actua');
  }
  function posar(f,n){
    if(n===f.fase)return;
    f.fase=n;
    f.img.style.objectPosition=estadosCara[n]*20+'% 50%';
    f.ficha.dataset.pose=n;
  }
  for(const f of fichas)posar(f,f.inicial);
  enfocar(fichas.find(f=>f.humano)||fichas[0]);
  const enlace=cabecera.querySelector('#fzround');
  cabecera.insertBefore(fila,enlace||cabecera.lastElementChild);
  function acento(i,n,puntual=false){
    const f=fichas[i];
    if(!f||!Object.hasOwn(estadosCara,n))return;
    if(f.secundario&&n!=='reposo'){f.secundario=0;tomaCorta(f,null);}
    if(n==='atento'||n==='reposo'){
      if(puntual){
        if(!f.tiempo&&n==='atento'){f.vistazo=0;posar(f,n);f.tiempo=.68;f.pasado=0;}
        return;
      }
      f.base=n;
      if(!f.tiempo&&reloj>.85)posar(f,n);
      return;
    }
    // No encadenar una sacudida por cada fotograma de una barra creciente.
    if(f.espera>0 && (f.ultimo===n || f.espera>.54&&n!=='triunfo'))return;
    f.ultimo=n;f.espera=.83;
    f.secundario=0;f.pasado=0;
    tomaCorta(f,null);
    if(!quieto){
      // El compañero más cercano mira la acción. El rival no celebra
      // un punto ajeno. Ninguna reacción interrumpe la de su propia jugada.
      const otro=fichas[i%2===0?i+1:i-1];
      if(otro&&!otro.tiempo&&otro.base==='reposo'){
        otro.secundario=.86;
        otro.ladoMirada=i%2===0?'izquierda':'derecha';
      }
    }
    f.tiempo=n==='triunfo'?2.04:n==='susto'?1.40:1.89;
    const gesto=n==='alegria'&&f.saldo<=-2?'triunfo':n;
    const u=f.actor?.userData;
    if(u){
      const cambio=u.expresionMini||(f.pj==='hakuryu'?u.mood:null);
      cambio?.(gesto==='pena'?'sad':gesto==='susto'?'wow':gesto==='triunfo'?'win':'happy',f.tiempo*.85);
    }
    if(foco===f||reloj>=siguiente||f.humano&&!foco.humano){
      enfocar(f);siguiente=reloj+(f.humano?1.46:1.08);
      comentar(f,gesto);
    }
    // Un segundo acierto sostenido conserva su sonrisa sin reiniciar la
    // animación. Al recuperar puntos tras varias derrotas brillan los ojos.
    posar(f,gesto);
    if(!puntual)f.base='reposo';
  }
  function tick(_,dt){
    reloj+=dt;
    for(const f of fichas){
      if(f.espera>0)f.espera=Math.max(0,f.espera-dt);
      if(f.tiempo>0){
        if(!quieto){
          f.pasado+=dt;
          const t=f.pasado;
          let corte=null;
          if(f.fase==='pena'&&t>.45&&t<1.03)corte='cierra';
          if(f.fase==='susto'&&t>.48&&t<1.12)corte='asombro';
          if(f.fase==='alegria'&&t>.65&&t<1.27)corte='alivio';
          if(f.fase==='triunfo'&&t<.20)corte='asombro';
          tomaCorta(f,corte);
        }
        const antes=f.tiempo;
        f.tiempo=Math.max(0,f.tiempo-dt);
        if(!quieto&&antes>.47&&f.tiempo<=.47){
          if(f.fase==='triunfo')posar(f,'alegria');
          if(f.fase==='pena'&&f.saldo<=-2)posar(f,'atento');
        }
        if(!f.tiempo){
          tomaCorta(f,null);
          if(foco===f)fila.classList.remove('hablando');
          posar(f,f.base);
        }
      }else if(f.secundario){
        f.secundario=Math.max(0,f.secundario-dt);
        tomaCorta(f,f.secundario&&f.secundario<.70&&f.base==='reposo'?f.ladoMirada:null);
      }else if(reloj>.85){
        // Un vistazo breve, a distinto ritmo, si el juego está en calma.
        if(!quieto && reloj>=f.proximo){
          f.proximo=reloj+4.3*f.ritmo;
          f.vistazo=reloj+.46;
        }
        posar(f,reloj<f.vistazo?(f.base==='atento'?'reposo':'atento'):f.base);
      }
    }
  }
  const api={acento,
    marcar(i,texto){
      const f=fichas[i];
      if(!f)return;
      if(!f.dato){
        f.dato=document.createElement('span'); f.dato.className='fz-cifra';
        fila.classList.add('con-cifras');f.ficha.append(f.dato);
      }
      if(f.dato.textContent!==texto)f.dato.textContent=texto;
    },
    modelo(actor){
      const f=fichas.find(a=>a.p.c===actor.userData.pc);
      if(f)f.actor=actor;
    },
    propio(p,n){
      const i=pl.indexOf(p);
      acento(i,n);
    }};
  st.primerPlano=api;
  st.upd.push(tick);
  st.cierresMini.add(()=>{
    fila.remove();
    if(st.primerPlano===api)delete st.primerPlano;
    for(const f of fichas){f.actor=null;f.img.onerror=null;}
  });
  return api;
};

// Una ficha por plaza y partida. Las señales proceden de la lógica del
// minijuego. Ningún retrato lee el marcador, consume azar ni controla el reloj.
G.FZ_GRADERIA=(st,juego,pl)=>{
  if (!pl?.length || window.localStorage?.kFzVida==='0') return;
  const clave=lista=>Object.keys(lista||{}).find(id=>lista[id]===juego);
  const grupo=clave(MINI), duelo=clave(G.FZ_DUEL), equipo=clave(G.FZ_TEAM), solo=clave(G.FZ_SOLO);
  if(!grupo&&!duelo&&!equipo&&!solo)return;
  const toma=primerPlano(st,pl);
  // Estos seis ya tienen retrato propio. Arcade usa su atlas de píxeles.
  if (['patio','sumo','shinkansen','yukigassen','kendama','somen'].includes(grupo)) return;
  const etiqueta=(grupo&&!['bola','carritos','daruma','caballitos','ojos','matcha'].includes(grupo))||
    (duelo&&!['avion','cuerda','hane','otoshi'].includes(duelo));
  const quieto=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const mesa=G._fz?.()?.pl;
  const fichas=pl.map((p,i)=>{
    const plaza=mesa?.indexOf(p);
    return {jugador:p,pj:p.c?.pj,color:X().COLS[plaza>=0?plaza:i],humano:p.kind==='human',
      gesto:'reposo',base:'reposo',queda:0,pulso:0};
  });
  let fila;
  function mostrar(f,gesto) {
    if (f.gesto===gesto) return;
    f.gesto=gesto;
    if(!quieto && gesto!=='reposo' && gesto!=='atento') f.pulso=.36;
    f.cambiar?.(gesto);
    if (f.humano && (gesto==='triunfo'||gesto==='alegria'||gesto==='pena'||gesto==='susto'))
      K.VOZ?.jugada?.(f.pj,gesto!=='pena'&&gesto!=='susto',rachaMini(f.jugador),gesto);
  }
  // Separar el estado sostenido (p. ej. esperar el golpe) de un acierto
  // puntual. Al terminar el acento vuelve al estado más reciente.
  function fase(i,gesto) {
    const f=fichas[i];
    if (!f||f.base===gesto) return;
    f.base=gesto;
    toma?.acento(i,gesto);
    if (!f.queda) mostrar(f,gesto);
  }
  function dar(i,gesto) {
    const f=fichas[i];
    if (!f || (f.queda && gesto==='atento')) return;
    toma?.acento(i,gesto,true);
    st.toma?.acento?.(gesto,i);
    f.queda=gesto==='triunfo'?1.38:gesto==='atento'?.54:1.04;
    mostrar(f,gesto);
  }
  const tick=(_,dt)=>{
    for (const f of fichas) {
      if (f.pulso) f.pulso=Math.max(0,f.pulso-dt);
      if (!f.queda) continue;
      f.queda=Math.max(0,f.queda-dt);
      if (!f.queda) mostrar(f,f.base);
    }
  };
  function colocar(i,el,existente) {
    const f=fichas[i];
    if (!f||!tiras.has(f.pj)) return;
    if (!f.foto) {
      const foto=existente||document.createElement('img');
      if (!existente) {
        foto.className='fz-mini-cara'; foto.alt=''; foto.src=X().pjCut(f.pj);
      }
      foto.style.setProperty('--col',f.color);
      f.cambiar=G.FZ_MEDALLON(foto,f.pj);
      f.foto=foto;
      f.cambiar?.(f.gesto);
    }
    // Un rótulo que sustituye su HTML reutiliza la misma imagen.
    if (el && f.foto.parentNode!==el) el.prepend(f.foto);
  }
  function pintar(ctx,i,x,y,d,color,gesto) {
    const f=fichas[i];
    if (!f||!tiras.has(f.pj)) return false;
    fase(i,gesto);
    if (!f.tira) {
      f.tira=new Image();
      f.tira.src='img/fiesta/gestos458/'+f.pj+'.webp';
    }
    const lado=f.tira.naturalHeight;
    if (!f.tira.complete||!lado||f.tira.naturalWidth!==6*lado) return false;
    const r=d*.435;
    ctx.save(); ctx.translate(x,y);
    if (f.pulso) {
      const impulso=Math.sin(Math.PI*f.pulso/.36);
      ctx.rotate((f.gesto==='pena'?-.085:.064)*impulso);
      ctx.translate(0,d*(f.gesto==='pena'?.024:-.036)*impulso);
    }
    ctx.beginPath(); ctx.arc(0,d*.05,r,0,Math.PI*2);
    ctx.fillStyle=color; ctx.fill(); ctx.strokeStyle='#fff1c5'; ctx.lineWidth=d*.048; ctx.stroke();
    // El cuello termina en el borde del aro. Orejas, cuernos y
    // penachos pueden sobresalir sin cortar la silueta superior.
    ctx.beginPath();ctx.arc(0,d*.05,r,0,Math.PI);
    ctx.lineTo(-d*.5,-d*.5);ctx.lineTo(d*.5,-d*.5);ctx.closePath();ctx.clip();
    ctx.drawImage(f.tira,lado*estadosCara[f.gesto],0,lado,lado,-d/2,-d/2,d,d);
    ctx.restore();
    return true;
  }
  function marca(i,texto) {
    if(toma)return toma.marcar(i,texto);
    if (!fila) {
      fila=document.createElement('div');
      fila.className='fz-grada';
      document.getElementById('fzov').append(fila);
      fichas.forEach((f,k)=>{
        const hueco=document.createElement('span');
        hueco.style.setProperty('--c',f.color);
        f.marca=document.createElement('b');
        hueco.append(f.marca); fila.append(hueco); colocar(k,hueco);
      });
    }
    const b=fichas[i].marca;
    if (b.textContent!==texto) b.textContent=texto;
  }
  const api={colocar,dar,fase,pintar,marca,etiqueta};
  st.grada=G.FZ_GESTOS=api;
  st.upd.push(tick);
  st.cierresMini.add(()=>{
    fila?.remove();
    if(st.grada===api) delete st.grada;
    if(G.FZ_GESTOS===api) delete G.FZ_GESTOS;
  });
};

// marcador por jugador (etiqueta HTML flotante sobre un objeto 3D)
const tags = (st, objs, cls = '') => { const box = document.createElement('div'); box.className = 'fz-tags'; document.getElementById('fzov').appendChild(box);
  const els = objs.map((o, i) => { const e = document.createElement('div'); e.className = 'fz-tag ' + cls; e.style.setProperty('--c', X().COLS[i]); box.appendChild(e); return e; });
  const v = new (T().Vector3)(), v2 = new (T().Vector3)();
  // Los porcentajes, tiempos, alturas y conteos de turnos no son puntos.
  const juego = G.FZ_CURM;
  const tipo = juego && Object.keys(MINI).find(k => MINI[k] === juego);
  const duelo = juego && Object.keys(G.FZ_DUEL || {}).find(k => G.FZ_DUEL[k] === juego);
  const acumula = ['pesca', 'taiko', 'memoria', 'linternas', 'sumo', 'gomi', 'somen', 'yukigassen', 'bola', 'kasa', 'omikuji', 'kane', 'nubes', 'shinkansen', 'sensu', 'incienso', 'cucharon', 'farolhumo', 'kendama', 'onsen', 'pachinko', 'taru'].includes(tipo)
    || ['mochi', 'mame', 'sushi', 'hata', 'karuta', 'hane', 'maneki', 'avion', 'kendo', 'kaze', 'otoshi'].includes(duelo);
  const anterior = [], puntos = [], avisos = [], tallas = [], largos = [];
  // El mismo retrato se recoloca cuando un mensaje sustituye los puntos.
  const caras=[];
  const cara=(i,p,estado)=>{
    const e=els[i],pj=p?.c?.pj;
    if(!e.firstChild||!pj||!G.FZ_MEDALLON)return;
    let ficha=caras[i];
    if(!ficha){
      const foto=document.createElement('img');
      foto.className='fz-mini-cara';foto.alt='';
      foto.src=X().pjCut(pj);
      const mostrar=G.FZ_MEDALLON(foto,pj,p);
      ficha=caras[i]={foto,mostrar};
    }
    if(!ficha.mostrar)return;
    if(ficha.foto.parentNode!==e)e.prepend(ficha.foto);
    ficha.mostrar(estado);
  };
  const set = (i, html) => {
    if (anterior[i] === html && html != null) return;
    anterior[i] = html;
    // Un número que cambia con las mismas cifras ocupa lo mismo.
    const letras = String(html ?? '').replace(/<[^>]*>/g, '').length;
    if (letras !== largos[i]) { largos[i] = letras; tallas[i] = null; }
    const el = els[i];
    el.innerHTML = html;
    if (html!=='' && html!=null && st.grada?.etiqueta && !el.classList.contains('fz-tkj')) st.grada.colocar(i,el);
    if (!acumula || cls === 'big') return;
    const texto = el.textContent.trim();
    const total = texto.match(/^[^0-9+−-]*(\d{1,5})(?:\s*(?:pts?|puntos?))?$/i);
    const principal = (duelo === 'mochi' || tipo === 'taiko') && el.querySelector('b');
    const valor = principal ? Number(principal.textContent) : total ? Number(total[1]) : NaN;
    if (!Number.isFinite(valor)) {
      el.classList.remove('fz-total');
      if (avisos[i]) avisos[i].remove();
      return;
    }
    el.classList.add('fz-total');
    const cambio = valor - (puntos[i] ?? valor);
    puntos[i] = valor;
    if (cambio) {
      // La cámara usa la misma diferencia que ve el jugador. No inferir
      // una victoria a partir de la reacción de su medallón.
      st.toma?.punto?.(i,(cambio>0?'+':'−')+Math.abs(cambio)+'  (total '+valor+')',cambio>0?5:3);
      if (avisos[i]) avisos[i].remove();
      const extra = document.createElement('span');
      extra.className = 'fz-suma' + (cambio < 0 ? ' baja' : '');
      extra.textContent = (cambio > 0 ? '+' : '−') + Math.abs(cambio);
      avisos[i] = extra;
      el.appendChild(extra);
      extra.addEventListener('animationend', () => extra.remove(), { once: true });
    }
  };
  // Algunos juegos rellenan la puntuación antes de la cuenta atrás.
  // Hasta que llegue la primera cámara todos tendrían la misma posición.
  // Mantenerlos fuera del flujo hasta que la primera cámara esté lista.
  box.style.display = 'none';
  const pie = cls.includes('fz-tfoot'), medio = /fz-tmid|fz-tkj/.test(cls);
  // Prioridades si no cabe el marcador: respetar reloj y barra antes
  // de elegir la posición con menos área sobre las siluetas.
  const pesoReloj = 1e7, pesoBarra = 1e6, pesoPad = 2e6;
  // El botón táctil se dibuja por encima de los puntos. Reservar su rectángulo
  // sin medir todos los botones en cada fotograma (también en una TV emparejada).
  let controles, anchoPads, altoPads, zonas = [];
  // Preguntar medidas obliga a rehacer la página, y las etiquetas la cambian en
  // cada cuadro: eran de 3 a 10 ms por cuadro en casi todos los minijuegos.
  // Se vuelve a medir cada 12 cuadros, y al momento si cambia la ventana o el texto.
  let medidas = null, edad = 0;
  const place = (cam, vp) => {
    if (box.style.display === 'none') { box.style.display = ''; medidas = null; }
    const rect = X().localRect;
    if (!medidas || ++edad >= 12 || Date.now() - medidas.t > 250 || medidas.w !== innerWidth || medidas.h !== innerHeight) {
      // Medir primero, pintar al final. El reloj cambia con la orientación,
      // el área segura y algunas pruebas que lo colocan en el centro.
      const frame = K.tv?.frame() || null;
      const dial = rect(box.parentElement?.querySelector('.fz-clock'), frame);
      medidas = { t: Date.now(), w: innerWidth, h: innerHeight, frame, r: rect(st.r.domElement, frame), reloj: dial?.width ? dial : null };
      medidas.cabecera = medidas.reloj && rect(box.parentElement.querySelector('.fz-top'), frame);
      edad = 0; tallas.length = 0;
    }
    const { frame, r, reloj, cabecera } = medidas;
    const ancho = frame?.width || innerWidth, alto = frame?.height || innerHeight, activos = [];
    const pads = box.parentElement?.querySelector('.fz-pads');
    if (pads !== controles || anchoPads !== ancho || altoPads !== alto) {
      controles = pads; anchoPads = ancho; altoPads = alto;
      zonas = pads ? [...pads.children].filter(el => el.matches('.fz-spad,.fz-pad,.fz-pad2,.fz-pad4'))
        .map(el => rect(el,frame)).filter(r => r?.width && r.height) : [];
    }
    objs.forEach((o, i) => {
      const e = els[i];
      if (!o || !e.firstChild) { tallas[i] = null; return; }
      const talla = tallas[i] || (tallas[i] = [e.offsetWidth || 1, e.offsetHeight || 22]);
      const c = Array.isArray(cam) ? cam[i] : (cam || st.cam);
      const [u, v0, w, h] = vp ? vp[i] : [0, 0, 1, 1];
      const x0 = r.left + u * r.width, y0 = r.top + (1 - v0 - h) * r.height;
      const dx = w * r.width, dy = h * r.height;
      o.getWorldPosition(v);
      v2.copy(v);
      v.y += o.userData.tagY || 2.4;
      v.project(c);
      const x = x0 + (1 + v.x) * dx / 2, y = y0 + (1 - v.y) * dy / 2;
      const izq = vp ? Math.max(0, x0 + 3) : 0, der = vp ? Math.min(ancho, x0 + dx - 3) : ancho;
      const arriba = vp ? Math.max(0, y0 + 5) : 0, abajo = vp ? Math.min(alto, y0 + dy - 6) : alto;
      // En cuadrantes estrechos, un combo largo debe caber en su propia vista.
      const natural = talla[0];
      const escala = vp ? Math.min(1, Math.max(1, der - izq - 6) / natural) : 1;
      const hw = natural * escala / 2 + 3, altura = talla[1] * escala;
      const ajuste = pie ? altura + 8 : medio ? altura / 2 : 0;
      let cuerpo = null;
      if (!pie && !medio && (o.userData.tagY == null || o.userData.tagY > .5)) {
        const pies = y0 + (1 - v2.project(c).y) * dy / 2;
        if (pies > y) cuerpo = { x, top: y, bot: pies, hw: Math.max(13, (pies - y) * .3) };
      }
      activos.push({ e, x, y: y + ajuste, hw, altura, ajuste, escala, cuerpo, izq, der, arriba, abajo });
    });

    // Coordenadas de la base del letrero en píxeles de pantalla. Las vistas
    // divididas se resuelven por separado, incluso si el orden no coincide
    // con el de los jugadores. En vista común tienen prioridad los de delante.
    if (!vp) activos.sort((a, b) => b.y - a.y);
    activos.forEach((a, i) => {
      const { e, hw, altura, cuerpo, izq, der, arriba, abajo } = a;
      const x = Math.max(izq + hw, Math.min(der - hw, a.x));
      const y = Math.max(arriba + altura, Math.min(abajo, a.y));
      let mejor = Infinity;
      const probar = (cx, cy) => {
        if (mejor === 0 || cx - hw < izq - .01 || cx + hw > der + .01 || cy - altura < arriba - .01 || cy > abajo) return;
        // Apilar por encima de los marcadores ya colocados, antes de comprobar el reloj.
        if (!vp) for (let k = 0; k < i; k++) {
          const q = activos[k];
          if (Math.abs(q.cx - cx) < hw + q.hw && cy > q.cy - q.altura - 4 && cy - altura < q.cy + 4)
            cy = q.cy - q.altura - 4;
        }
        if (cy - altura < arriba - .01) return;
        let coste = 0;
        if (reloj && cx - hw < reloj.right + 5 && cx + hw > reloj.left - 5 &&
            cy > reloj.top - 7 && cy - altura < reloj.bottom + 7) coste += pesoReloj;
        if (cabecera && cy - altura < cabecera.bottom + 3) coste += pesoBarra;
        for (const z of zonas) {
          if (cx - hw < z.right + 4 && cx + hw > z.left - 4 &&
              cy > z.top - 6 && cy - altura < z.bottom + 6) coste += pesoPad;
        }
        for (const otro of activos) {
          const b = otro.cuerpo;
          if (!b || (vp && otro !== a)) continue;
          const ox = Math.min(cx + hw, b.x + b.hw + 4) - Math.max(cx - hw, b.x - b.hw - 4);
          const oy = Math.min(cy, b.bot + 6) - Math.max(cy - altura, b.top);
          if (ox > 0 && oy > 0) coste += ox * oy;
        }
        if (coste < mejor) { mejor = coste; a.cx = cx; a.cy = cy; }
      };
      probar(x, y);
      if (mejor >= pesoReloj && reloj) {
        probar(reloj.right + hw + 5, y);
        probar(reloj.left - hw - 5, y);
        probar(x, reloj.top - 7);
        probar(x, reloj.bottom + 7 + altura);
      }
      if (mejor >= pesoPad) for (const z of zonas) {
        if (x - hw >= z.right + 4 || x + hw <= z.left - 4) continue;
        probar(x,z.top - 6); probar(x,z.bottom + 6 + altura);
        probar(z.right + hw + 4,y); probar(z.left - hw - 4,y);
      }
      if (mejor >= pesoBarra && cabecera) probar(x, cabecera.bottom + 3 + altura);
      if (mejor > 0 && cuerpo) {
        const medioY = (cuerpo.top + cuerpo.bot + altura) / 2;
        probar(x, cuerpo.bot + 6 + altura);
        probar(cuerpo.x + cuerpo.hw + hw + 4, medioY);
        probar(cuerpo.x - cuerpo.hw - hw - 4, medioY);
      }
      a.cx ??= x; a.cy ??= y;
      const l = a.cx + 'px', t = (a.cy - a.ajuste) + 'px';
      if (vp && a.escala !== e._escala) {
        e._escala = a.escala;
        e.style.transformOrigin = 'center bottom';
        e.style.transform = a.escala < 1 ? 'translate(-50%,-100%) scale(' + a.escala + ')' : '';
      }
      if (e.style.left !== l) e.style.left = l;
      if (e.style.top !== t) e.style.top = t;
    });
  };
  // Ventana de acción anclada a la etiqueta. El pequeño testigo
  // siempre se mueve dentro de la pista, incluso con zoom o pantalla partida.
  // Reutilizar la pista cuando se reemplaza el HTML de puntos o de avisos.
  const pistas=[];
  const guia=(i,k,desde=0,hasta=1,alerta=false)=>{
    const el=els[i];
    let pista=pistas[i];
    if (!el?.firstChild || !Number.isFinite(k) || !Number.isFinite(desde) || !Number.isFinite(hasta)){
      if(pista?.parentNode)pista.remove();
      return;
    }
    if (!pista){
      pista=pistas[i]=document.createElement('i');
      pista.setAttribute('aria-hidden','true');
      pista.style.cssText='position:absolute;pointer-events:none;left:13%;right:13%;bottom:-4px;height:6px;border:1px solid #fffde7;box-shadow:0 1px 2px #1a12296b;border-radius:6px';
      const aguja=document.createElement('i');
      aguja.style.cssText='display:block;position:absolute;width:4px;top:-2px;bottom:-2px;transform:translateX(-50%);border-radius:2px;background:#fffbcb;box-shadow:0 0 0 1px #342046';
      pista.appendChild(aguja);
    }
    if(pista.parentNode!==el)el.appendChild(pista);
    const cua=n=>Math.round(40*Math.max(0,Math.min(1,n)))*2.5;
    const x=cua(k),a=cua(desde),b=cua(hasta);
    const tramo=a*202+b*2+Number(alerta);
    if(pista.tramo!==tramo){
      pista.tramo=tramo;
      const tono=alerta?'#ff6775':'#07bb92';
      pista.style.background='linear-gradient(to right,#29204b '+a+'%,'+tono+' '+a+'% '+b+'%,#29204b '+b+'%)';
    }
    if(pista.paso!==x){
      pista.paso=x;pista.firstChild.style.left=x+'%';
    }
  };
  return { set, place, cara, guia, foto:i=>els[i]?.querySelector('img'), fade: k => { box.style.opacity = 1 - k; }, rm: () => box.remove() };
};
// controles de dos botones (izquierda / derecha) por jugador en su esquina
const pads2 = (players, onInput, labels = ['◀', '▶']) => {
  const C = X(), box = document.createElement('div'); box.className = 'fz-pads'; const hs = players.map((p, i) => i).filter(i => players[i].kind === 'human');
  const cs = [['l', 'b'], ['r', 'b'], ['l', 't'], ['r', 't']];
  hs.forEach((i, k) => { const [x, y] = cs[k]; const el = document.createElement('div'); el.className = `fz-pad2 ${x} ${y}`; el.style.setProperty('--c', C.COLS[i]);
    el.innerHTML = `<button data-s="0">${labels[0]}</button><img src="${players[i].c?.pj && C.pjCut ? C.pjCut(players[i].c.pj) : (C.img || C.AR().img)(players[i].c)}" alt=""><button data-s="1">${labels[1]}</button>`; box.appendChild(el);
    el.querySelectorAll('button').forEach(b => b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); onInput(i, +b.dataset.s); })); });
  const kd = (e) => { if (e.repeat) return; const m = { ArrowLeft: [0, 0], ArrowRight: [0, 1], a: [1, 0], d: [1, 1] }[e.key]; if (m && hs[m[0]] != null) onInput(hs[m[0]], m[1]); };
  addEventListener('keydown', kd); document.getElementById('fzov').appendChild(box); return () => { box.remove(); removeEventListener('keydown', kd); };
};
// rankBy guarda los puntajes (order.sc) para que la Fiesta sepa si hubo empate
const rankBy = (n, score) => { const sc = [...Array(n).keys()].map(i => score(i)), o = [...Array(n).keys()].sort((a, b) => sc[b] - sc[a]); o.sc = o.map(i => sc[i]); return o; };
// order.sc sigue el orden de llegada, no el de las plazas del tablero.
// Los juegos de eliminación que no informan puntos sí tienen un único finalista.
const primeros = order => order.sc ? order.filter((i,k) => order.sc[k] === order.sc[0]) : order.slice(0,1);
const celebrar = (st, P, order, accion, altura, obj = p => p.mon) => {
  const oro = primeros(order);
  for (const i of oro) {
    const p = P[i], pos = obj(p).getWorldPosition(new (T().Vector3)());
    pos.y += altura;
    if (accion === 'propio') {
      // En el podio se usará el brazo contrario. Antes, la pose breve del
      // personaje, sin iniciar una vuelta que el cambio de plano cortaría.
      const u = p.mon.userData, pose = u.festejo?.(0);
      const propia = pose && u.has?.(pose);
      if (propia && u.pc?.pj) K.VOZ?.act?.(u.pc.pj, 'cheer', p.mon);
      X().act(p.mon, propia ? pose : 'cheer', 1.28);
    } else X().act(p.mon, accion, 3);
    st.confetti(pos, Math.floor(60 / oro.length));
  }
  return oro;
};
// La jugada ya se resolvió. En el tiempo de lectura del marcador pasamos de
// la vista de juego a un plano medio. El primer plano queda para el podio.
const remate = async (st, P, order, ms, { tags, recoger, destinos, espacio = 0, altura = 1.65, gesto = 'cheer', elevacion = .32, festejo = true, toma } = {}) => {
  if (st.dead) return order;
  st.toma?.cerrar?.();
  if (!festejo) { recoger?.(1); await sleep(ms); return order; }
  const oro = primeros(order);
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (quieto || localStorage.kFzCam === '0' || st.render2 || st.free) {
    recoger?.(1);
    if (quieto) oro.forEach(i => P[i].mon.userData.mood?.('smile', ms / 1000));
    else celebrar(st, P, order, gesto, altura);
    await sleep(ms);
    return order;
  }
  const TH = T(), escena = st.s, inicio = st.cam.position.clone(), mira = st.camAt.clone();
  const centro = new TH.Vector3(), escala = new TH.Vector3();
  // Mesas, nubes y terrazas comparten posición local entre jugadores.
  // Medir una sola vez en el espacio del escenario, igual que el confeti.
  const plazas = P.map(({ mon }, i) => destinos?.[i] || mon.getWorldPosition(new TH.Vector3()));
  const lugar = i => plazas[i];
  const grupo = oro.map(i => {
    const m = P[i].mon, u = m.userData, pos = lugar(i).clone();
    m.getWorldScale(escala);
    const h = (u.h || 1.4) * Math.abs(escala.y);
    const radio = Math.max(h * .6, (u.w || h) * Math.max(Math.abs(escala.x), Math.abs(escala.z)) * .65);
    pos.y += h * (u.flyer ? .96 : .63);
    centro.add(pos);
    return { pos, h, radio };
  });
  centro.divideScalar(grupo.length);
  // Mantener el eje de juego y abrir el plano si dos ganadores quedan
  // alineados en profundidad. Ajustar ambos márgenes al formato actual.
  const a = Math.atan2(inicio.x - centro.x, inicio.z - centro.z);
  const eje = Math.max(-.42, Math.min(.42, a));
  let angulo = eje;
  // Si alguien termina delante del ganador, buscar un hueco entre sus
  // compañeros. Se evalúa solo al cerrar y sin apartar ninguna ficha.
  if (grupo.length === 1) {
    let mejor = -Infinity;
    const h = grupo[0].h;
    for (let paso = -7; paso <= 7; paso++) {
      const giro = eje + paso * Math.PI / 14, x = Math.sin(giro), z = Math.cos(giro);
      let margen = 1;
      for (let i = 0; i < P.length; i++) {
        if (i === oro[0]) continue;
        const p = lugar(i), dx = p.x - centro.x, dz = p.z - centro.z;
        const cerca = dx*x + dz*z;
        if (cerca <= 0) continue;
        const lado = Math.abs(dx*z - dz*x);
        // Un compañero en el carril inferior no tapa a quien va arriba.
        // Comparar la línea de visión con su altura real, también en vuelo.
        const u = P[i].mon.userData;
        const y = p.y + (u.h || h) * (u.flyer ? .96 : .63);
        const altura = centro.y + cerca * Math.tan(elevacion) - y;
        margen = Math.min(margen, Math.hypot(lado / (.88*h), altura / (1.55*h)));
      }
      const nota = margen - .035 * Math.abs(paso);
      if (nota > mejor) { mejor = nota; angulo = giro; }
    }
  }
  const frente = new TH.Vector3(Math.sin(angulo), 0, Math.cos(angulo));
  const lado = new TH.Vector3(frente.z, 0, -frente.x);
  // En un puesto individual, incluir también el objeto de la jugada.
  if (grupo.length === 1) centro.addScaledVector(lado, espacio * grupo[0].h);
  const alto = grupo.length > 1 ? Math.max(.5, elevacion) : elevacion;
  const tan = Math.tan(st.cam.fov * Math.PI / 360);
  let distancia = 0;
  for (const { pos, h, radio } of grupo) {
    const v = pos.sub(centro), z = v.dot(frente);
    const ancho = (Math.abs(v.dot(lado)) + radio) / (.82 * tan * st.cam.aspect);
    const vertical = (Math.abs(v.y) + h + Math.abs(z) * Math.sin(alto)) / (.83 * tan);
    // Una nube o terraza alta también queda más cerca de la cámara.
    const cerca = z * Math.cos(alto) + v.y * Math.sin(alto);
    distancia = Math.max(distancia, cerca + radio + Math.max(ancho, vertical, h * 3.1));
  }
  const fin = centro.clone().addScaledVector(frente, distancia * Math.cos(alto));
  fin.y += distancia * Math.sin(alto);
  const giros = P.map(({ mon }, i) => {
    const gana = oro.includes(i), objetivo = gana ? fin : centro;
    const p = lugar(i), eje = objetivo.clone().sub(p);
    eje.y = 0;
    if (mon.parent && mon.parent !== escena) eje.applyQuaternion(mon.parent.getWorldQuaternion(new TH.Quaternion()).invert());
    const yaw = Math.atan2(eje.x, eje.z);
    const desde = mon.rotation.y, d = yaw - desde - (gana && mon.userData.flyer ? .24 : 0);
    const giro = Math.atan2(Math.sin(d), Math.cos(d));
    return { mon, desde, giro: gana ? giro : Math.max(-.95, Math.min(.95, giro)), gana };
  });
  const suave = t => t <= 0 ? 0 : t >= 1 ? 1 : t*t*t*(10 + t*(-15 + 6*t));
  // El ajuste automático durante el juego incluye a todos los participantes.
  // Partimos de la posición que dejó en pantalla para no saltar al desactivarlo.
  const ajuste = st.post, origen = Math.max(.1, inicio.distanceTo(mira));
  st.post = null;
  let presentado = false;
  try {
    await st.tween(ms, (_, t) => {
      if (st.dead || st.s !== escena) return;
      // Compensar la perspectiva. Interpolar metros de forma lineal acelera
      // el tamaño aparente de la cara justo antes de detenerse.
      const u = toma ? suave((t-toma.desde)/(toma.hasta-toma.desde)) : suave((t-.31)/.69);
      const k = u * origen / (u * origen + (1 - u) * distancia);
      st.camP.lerpVectors(inicio, fin, k);
      if (toma) {
        // Arco tangente al último plano. Velocidad nula en ambos extremos
        // y el mismo encuadre final aunque se cambie de lado al ganar.
        const ola=4*u*(1-u);
        st.camP.addScaledVector(lado,toma.giro*ola*grupo[0].h);
        st.camP.y+=ola*.09*grupo[0].h;
      }
      st.camT.copy(st.camP);
      st.camAt.lerpVectors(mira, centro, k);
      if (recoger && !presentado) recoger(suave(t / .4));
      if (tags && !presentado && t > .29) tags.fade(suave((t - .29) / .13));
      for (const g of giros) {
        const fase = g.gana ? (t - .04) / .57 : (t - .19) / .59;
        g.mon.rotation.y = g.desde + g.giro * suave(fase);
      }
      if (!presentado && t >= .42) {
        presentado = true;
        celebrar(st, P, order, gesto, altura);
        for (const i of oro) P[i].mon.userData.mood?.('smile', 1.25);
      }
    });
  } finally {
    if (!st.dead && st.s === escena && !st.post) st.post = ajuste;
  }
  return order;
};
// Una segunda cámara del escenario real. Hasta 30 poses por pieza sin
// copiar lienzos ni ejecutar controles, aciertos, sonidos o premios.
const contraplano=(st,piezas)=>{
  const cam=st.cam, escena=st.s;
  const disponible=()=>!st.dead && !st.ahorro && !st.rescate && !st.free && !st.render2 &&
    st.s===escena && st.cam===cam && !st.lk?.bajoPresion?.() && !document.hidden &&
    !window.kPause?.paused && !window.KCINE?.off?.() && localStorage.kFzRepetir!=='0' &&
    localStorage.kFzRepeticion!=='0' && localStorage.kFzCam!=='0' &&
    !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if(!cam||!st.toma||!disponible())return;
  const TH=T(), n=30, salto=1+10*piezas.length, memoria=new Float32Array(n*salto);
  const guardar=(datos,k)=>{
    for(const o of piezas){
      o.position.toArray(datos,k);o.quaternion.toArray(datos,k+3);o.scale.toArray(datos,k+7);
      k+=10;
    }
  };
  let total=0, ultimo=-Infinity;
  function tomar(t){
    if(t-ultimo<.027)return;
    ultimo=t;
    const k=total++%n*salto;
    memoria[k]=t;guardar(memoria,k+1);
  }
  async function ver(titulo,{giro=.68,elevacion=.52,margen=1.2,ms=1120,tags}={}){
    if(total<7||st.toma?.activa===false||!disponible())return false;
    const final=new Float32Array(salto),original=cam.position.clone(),rotacion=cam.quaternion.clone();
    const centro=new TH.Vector3(),direccion=new TH.Vector3(),aux=new TH.Vector3(),q=new TH.Quaternion();
    const primero=Math.max(0,total-n), hora=i=>memoria[i%n*salto],inicio=hora(primero);
    const duracion=hora(total-1)-inicio;
    if(duracion<.19||duracion>1.8)return false;
    guardar(final,0);
    let paso=primero, fase=0, parar=false;
    const panel=document.createElement('div'), aviso=document.createElement('b');
    panel.className='fz-otra-toma';panel.textContent='Repetición';aviso.textContent=titulo;
    panel.appendChild(aviso);
    const anterior=st.post;
    const colocar=()=>{
      if(parar||st.s!==escena||st.cam!==cam)return;
      const ang=giro*(1.1-.22*fase),cos=Math.cos(elevacion);
      direccion.set(Math.sin(ang)*cos,Math.sin(elevacion),Math.cos(ang)*cos);
      centro.set(0,0,0);
      for(const p of piezas)centro.add(p.position);
      centro.divideScalar(piezas.length);
      // La esfera que contiene ambas piezas cabe también al girar el móvil.
      let radio=margen;
      for(const p of piezas)radio=Math.max(radio,p.position.distanceTo(centro)+margen);
      const angulo=Math.atan(Math.tan(cam.fov*Math.PI/360)*Math.min(1,cam.aspect)*.83);
      cam.position.copy(centro).addScaledVector(direccion,radio*(1.1-.1*fase)/Math.sin(angulo));
      cam.lookAt(centro);cam.updateMatrixWorld();
    };
    try {
      document.getElementById('fzov').appendChild(panel);
      tags?.fade?.(1);st.post=colocar;
      // Basta un ángulo del lance. Dejar libre el atlas de la vista normal.
      st.toma?.soltar?.();
      await st.tween(ms,k=>{
        if(parar||!disponible()){parar=true;return;}
        fase=k;
        const t=inicio+duracion*(1-(1-k)**1.62);
        while(paso<total-2&&hora(paso+1)<t)paso++;
        const a=(t-hora(paso))/(hora(paso+1)-hora(paso));
        let x=paso%n*salto+1,y=(paso+1)%n*salto+1;
        for(const o of piezas){
          o.position.fromArray(memoria,x).lerp(aux.fromArray(memoria,y),a);
          o.quaternion.fromArray(memoria,x+3).slerp(q.fromArray(memoria,y+3),a);
          o.scale.fromArray(memoria,x+7).lerp(aux.fromArray(memoria,y+7),a);
          x+=10;y+=10;
        }
      },k=>k);
    }finally{
      panel.remove();
      for(let i=0;i<piezas.length;i++){
        const p=piezas[i],k=i*10;
        p.position.fromArray(final,k);p.quaternion.fromArray(final,k+3);p.scale.fromArray(final,k+7);
      }
      if(st.post===colocar){
        const misma=st.s===escena&&st.cam===cam&&!st.dead;
        st.post=misma?anterior:null;
        if(misma){
          cam.position.copy(original);cam.quaternion.copy(rotacion);cam.updateMatrixWorld();
          tags?.fade?.(0);
        }
      }
    }
    return true;
  }
  return {tomar,ver};
};

// Un plano de acción solo durante una jugada cerrada. No crea su propio
// reloj de juego. La promesa sigue siendo la del golpe, la caída o la
// revelación. El ajuste del escenario se evalúa primero en cada cuadro.
const instante = async (st, ms, {
  foco, hasta = foco, ancho = 1.55, alto = 1.45, elevacion = .32,
  giro = 0, pico = .42, salida = .58, distancia = .6, tags, cuando = true
}, accion) => {
  const cam = st.cam;
  if (!cuando || !cam || st.free || st.render2 || st.dead || localStorage.kFzCam === '0' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.KCINE?.off?.()) {
    return accion(false);
  }
  const escena = st.s, previo = st.post, inicio = performance.now();
  const base = cam.position.clone(), rot = cam.quaternion.clone();
  const centro = foco.clone(), objetivo = foco.clone(), fin = foco.clone();
  const curva = x => x <= 0 ? 0 : x >= 1 ? 1 : x*x*x*(10+x*(-15+6*x));
  let aplicado = false;
  const plano = dt => {
    previo?.call(st, dt);
    if (st.dead || st.s !== escena || st.cam !== cam) return;
    base.copy(cam.position); rot.copy(cam.quaternion);
    aplicado = true;
    const t = Math.min(1, (performance.now()-inicio)/ms);
    // El radio se limita con ambos bordes. En vertical se acerca menos,
    // pero conserva el recorrido del golpe y la altura del personaje.
    const tan = Math.tan(cam.fov*Math.PI/360);
    const origen = base.distanceTo(st.camAt);
    const margen = Math.max(alto, ancho / cam.aspect) / (tan*.82);
    if (origen < .01) return;
    // Evitar un alejamiento brusco si el encuadre de grupo ya ocupa
    // todo el ancho del teléfono. En un impacto breve, desplazar menos.
    const u = curva(t/pico)*curva((1-t)/(1-salida))*(1-curva((margen/origen-1)/.22));
    tags?.fade?.(curva(u*1.4));
    if (!u) return;
    const recorrido = curva(t);
    centro.lerpVectors(foco, hasta, recorrido);
    if (ms < 1000) centro.lerp(st.camAt, (1000-ms)/1000);
    const d = Math.max(margen, origen*distancia);
    const eje = Math.atan2(base.x-st.camAt.x, base.z-st.camAt.z);
    const a = eje + giro*(.55+.9*recorrido);
    fin.set(Math.sin(a)*Math.cos(elevacion), Math.sin(elevacion), Math.cos(a)*Math.cos(elevacion));
    fin.multiplyScalar(d).add(centro);
    // Interpolar el tamaño aparente en vez de recorrer metros constantes.
    const k = u*origen / (u*origen + (1-u)*d);
    cam.position.lerpVectors(base,fin,k);
    cam.lookAt(objetivo.lerpVectors(st.camAt,centro,k));
    cam.updateMatrixWorld();
  };
  st.post = plano;
  try {
    return await accion(true);
  } finally {
    if (st.post === plano) {
      const misma = !st.dead && st.s === escena && st.cam === cam;
      st.post = misma ? previo : null;
      if (misma) {
        if (aplicado) {
          cam.position.copy(base); cam.quaternion.copy(rot); cam.updateMatrixWorld();
        }
        tags?.fade?.(0);
        tags?.place?.();
      }
    }
  }
};
const floor = (sc, col = 0xe9d3a6, size = 60) => { const f = mesh(new (T().PlaneGeometry)(size, size), (G.FZ_DRESS && G.FZ_DRESS.floorMat(col, size)) || M(col, { roughness: .9 }), 0, 0, 0); f.rotation.x = -Math.PI / 2; sc.add(f); return f; };
const laneX = (i, n, w) => (i - (n - 1) / 2) * w;
const grid2 = (st, n) => st.portrait && n > 2; // 2 filas en pantalla vertical
const slot = (st, i, n, w, d = 3.6) => grid2(st, n) ? [((i % 2) - .5) * w, Math.floor(i / 2) * d - d / 2] : [laneX(i, n, w), 0];
const camFor = (st, n, w, base) => { const cols = grid2(st, n) ? 2 : n; const a = (st.cam && st.cam.aspect) || 1.4, tf = Math.tan(((st.cam && st.cam.fov) || 45) * Math.PI / 360) * a; // que quepan todos completos, también el de la orilla
  return Object.assign({ d: Math.max(base + cols * w * .55, ((cols - 1) * w / 2 + 1.7) / tf + 1.2), h: 2.6 + cols * .5 }); };
// convierte una criatura en piedra (los zorros del Buda)
const toStone = (obj) => obj.traverse(o => { if (o.isMesh && o.material) { const m = o.material.clone(); if (m.color) m.color.set(0x9a9890); m.map = null; if (m.emissive) m.emissive.set(0); m.roughness = 1; m.metalness = 0; m.needsUpdate = true; o.material = m; } });

// ===================== 1) Infla el Daruma =====================
MINI.daruma = { n: 'Infla el Daruma', e: '🔴', d: 'Toca tu botón lo más rápido que puedas para inflar tu daruma. Al final se revelan uno por uno… ¡con redoble!', how: () => '👆 Toca rápido',
  run: async (S0) => {
    const C = X(), TH = T(), st = S0.st, sc = st.newScene('#ffb36b', '#ffe2c2', '#fff6e8'); st.setScene(sc); const n = S0.pl.length, W = 3.4;
    const PA = G.FZ_PAIS && G.FZ_PAIS(st, sc, 'dorada', { hanabi: true, lanterns: true, land: [{ k: 'pagoda', a: -40, r: 75 }, { k: 'castillo', a: 36, r: 100 }] });
    floor(sc, 0xcfa46a); const FX2 = G.FZ_FX2;
    if (FX2) { // calle de festival: puestos de colores, salón al fondo y cuerda de farolitos (antes una pared roja)
      const hall = FX2.hall({ w: 7, d: 4, h: 2 }); hall.position.set(0, 0, -13); hall.scale.setScalar(1.3); sc.add(hall);
      [-12.6, -9, -5.4, 5.4, 9, 12.6].forEach((x, k) => { const sl = FX2.stall([0xe0392b, 0x2b8ad6, 0xf0a020, 0x3aa65a, 0xd94f9a, 0xe0392b][k]); sl.scale.setScalar(1.6); sl.position.set(x, 0, -6.5 - Math.abs(x) * .08); sl.rotation.y = -x * .02; sc.add(sl); });
      const rope = mesh(new TH.CylinderGeometry(.03, .03, 28, 5), M(0x3a2a1e), 0, 8.15, -4.4); rope.rotation.z = Math.PI / 2; sc.add(rope); [-14, 14].forEach(x => sc.add(mesh(new TH.CylinderGeometry(.12, .14, 8.4, 8), M(0x6b4a2e), x, 4.2, -4.4))); }
    else { const back = mesh(new TH.BoxGeometry(30, 10, .5), M(0x8a2b1f), 0, 5, -5); sc.add(back); }
    for (let k = 0; k < 9; k++) { const ch = C.emojiSprite('🏮', 1.4); ch.position.set(-12 + k * 3, 7.5, -4.4); sc.add(ch); }
    const P = [];
    // Diez segmentos de latón. El público puede comparar cámaras de aire
    // aun con el paño puesto, sin adelantar la cifra exacta ni el podio.
    const laton = new TH.MeshBasicMaterial({ color: 0xffdc77, side: TH.DoubleSide });
    for (let i = 0; i < n; i++) { const [x, z] = slot(st, i, n, W), g = new TH.Group(); g.position.set(x, 0, z); sc.add(g);
      const pc = C.COLS[i].replace('#', '0x') * 1, prem = localStorage.kFzPrem !== '0';
      if (prem) { // tarima de laca negra con orilla dorada y cojín del color del jugador (antes un cilindro blanco)
        g.add(mesh(new TH.CylinderGeometry(1.18, 1.28, .34, 40), M(0x1a1412, { roughness: .25, metalness: .2 }), 0, .17, 0));
        [.34, .02].forEach(y => { const r = mesh(new TH.TorusGeometry(y > .1 ? 1.18 : 1.28, .035, 8, 56), M(0xd8a93a, { metalness: .9, roughness: .25 }), 0, y, 0); r.rotation.x = Math.PI / 2; g.add(r); });
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, ft = mesh(new TH.SphereGeometry(.12, 12, 8), M(0xd8a93a, { metalness: .9, roughness: .25 }), Math.cos(a) * 1.12, .05, Math.sin(a) * 1.12); ft.scale.y = .6; g.add(ft); }
        const cu = mesh(new TH.BoxGeometry(1.7, .2, 1.7, 6, 1, 6), M(pc, { roughness: .8 }), 0, .44, 0); const pa = cu.geometry.attributes.position; for (let k = 0; k < pa.count; k++) { const x = pa.getX(k), z = pa.getZ(k), y = pa.getY(k); if (y > 0) pa.setY(k, y + .08 * (1 - (x * x + z * z) / 1.5)); } cu.geometry.computeVertexNormals(); g.add(cu);
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, ts = mesh(new TH.ConeGeometry(.07, .22, 8), M(0xe8c050, { metalness: .5, roughness: .4 }), Math.cos(a) * 1.2, .44, Math.sin(a) * 1.2); ts.rotation.z = Math.PI; g.add(ts); } }
      else { const ped = mesh(new TH.CylinderGeometry(1, 1.15, .5, 24), M(0xfff3e0), 0, .25, 0); g.add(ped); const rim = mesh(new TH.TorusGeometry(1.05, .06, 8, 32), M(pc), 0, .5, 0); rim.rotation.x = Math.PI / 2; g.add(rim); }
      const dcol = [0xd7261e, 0x2b6cd6, 0xe0a800, 0x2f9e57][i]; let dar;
      if (prem && G.FZ_DARUMA3D) { dar = new TH.Group(); const d3 = G.FZ_DARUMA3D({ col: dcol, s: .84, eyes: 1, lite: true }); dar.add(d3); } else dar = G.FZ_DARUMA(1.6, dcol);
      dar.position.y = .5; dar.scale.set(.35, .12, .35); g.add(dar);
      // furoshiki (paño atado) del color del jugador con dibujo asanoha; se levanta al revelar
      let cmat = M(0xf7f1e3, { roughness: 1 });
      if (prem) { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d'); x.fillStyle = C.COLS[i]; x.fillRect(0, 0, 256, 256); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 2.2;
        for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) { const cx = c * 64 + (r % 2) * 32, cy = r * 56; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * 32, cy + Math.sin(a) * 32); x.stroke(); } x.beginPath(); for (let k = 0; k <= 6; k++) { const a = k * Math.PI / 3; x[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * 32, cy + Math.sin(a) * 32); } x.stroke(); }
        const tx = new TH.CanvasTexture(cv); tx.wrapS = tx.wrapT = TH.RepeatWrapping; tx.repeat.set(2, 1); cmat = M(0xffffff, { map: tx, roughness: .85 }); }
      const cloth = mesh(new TH.SphereGeometry(1.2, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), cmat, 0, .5, 0); cloth.scale.y = .35; g.add(cloth);
      if (prem) { const kn = new TH.Group(); kn.position.y = 1.2; cloth.add(kn); const km = cmat; [-1, 1].forEach(sd => { const ear = mesh(new TH.SphereGeometry(.3, 14, 10), km, sd * .3, .1, 0); ear.scale.set(1.1, .55, .45); ear.rotation.z = sd * -.5; kn.add(ear); }); kn.add(mesh(new TH.SphereGeometry(.16, 12, 8), km, 0, 0, 0)); kn.scale.y = 2.6; }
      const pump = new TH.Group(); pump.position.set(.95, .5, 1.1); g.add(pump); const rod = new TH.Group(); rod.position.y = 1.1;
      if (prem) { // bomba de latón con base de pie, manómetro y manija de madera
        const brass = M(0xc9973a, { metalness: .85, roughness: .3 }), wd = M(0x7a4a26, { roughness: .55 });
        pump.add(mesh(new TH.BoxGeometry(.7, .06, .24), M(0x2a2a2e, { metalness: .5, roughness: .4 }), 0, .03, 0));
        pump.add(mesh(new TH.CylinderGeometry(.15, .17, 1.1, 20), brass, 0, .6, 0)); [.12, 1.12].forEach(y => pump.add(mesh(new TH.CylinderGeometry(.19, .19, .07, 20), brass, 0, y, 0)));
        const gauge = mesh(new TH.CylinderGeometry(.13, .13, .05, 24), M(0xf8f3e6, { roughness: .4 }), 0, .45, .18); gauge.rotation.x = Math.PI / 2; pump.add(gauge); const gr = mesh(new TH.TorusGeometry(.13, .025, 6, 24), brass, 0, .45, .2); pump.add(gr); const nd = mesh(new TH.BoxGeometry(.02, .1, .01), M(0xd02020), 0, .48, .21); nd.rotation.z = .6; pump.add(nd);
        rod.add(mesh(new TH.CylinderGeometry(.035, .035, .6, 10), M(0xdddddd, { metalness: .9, roughness: .2 }), 0, .3, 0)); const hd = mesh(new TH.CylinderGeometry(.07, .07, .7, 14), wd, 0, .62, 0); hd.rotation.z = Math.PI / 2; rod.add(hd); [-1, 1].forEach(sd => rod.add(mesh(new TH.CylinderGeometry(.08, .08, .05, 14), brass, sd * .36, .62, 0).rotateZ(Math.PI / 2)));
        const hose = mesh(new TH.TorusGeometry(.42, .035, 8, 24, Math.PI), M(0x1d1d22, { roughness: .6 }), -.45, .1, -.25); hose.rotation.set(Math.PI / 2, 0, .4); pump.add(hose); }
      else { pump.add(mesh(new TH.CylinderGeometry(.16, .2, 1.1, 12), M(0x3d4a5c, { metalness: .3 }), 0, .55, 0)); rod.add(mesh(new TH.CylinderGeometry(.04, .04, .6, 8), M(0xbbbbbb, { metalness: .6 }), 0, .3, 0)); rod.add(mesh(new TH.BoxGeometry(.6, .1, .1), M(0x222222), 0, .6, 0)); }
      pump.add(rod);
      const manometro = new TH.Mesh(new TH.RingGeometry(1.31, 1.46, 90), laton);
      // La aguja interior avanza por décimas hasta abrir la válvula.
      const ciclo=new TH.Mesh(new TH.RingGeometry(1.12,1.24,60),new TH.MeshBasicMaterial({color:0x32dfd7,side:TH.DoubleSide}));
      ciclo.geometry.setDrawRange(0,0);
      manometro.add(ciclo);
      manometro.rotation.x = -Math.PI / 2;
      manometro.rotation.z = -Math.PI * .95;
      manometro.position.y = .045;
      manometro.geometry.setDrawRange(0, 0);
      g.add(manometro);
      const mon = await C.makeMon(S0.pl[i].c, 1.25); mon.position.set(.95, 0, 1.75); mon.rotation.y = Math.PI; g.add(mon);
      P.push({ g, dar, cloth, rod, pump, manometro, mon, taps: 0, acc: 0, cpu: G.FZ_CPU(S0.pl[i]), rate: G.FZ_K(G.FZ_CPU(S0.pl[i]), 'f', rnd(6.3, 8.6)) }); }
    if (grid2(st, n)) G.FZ_TERRACE(sc, G.FZ_TERRACE.back(P.map(p => p.g)), { yb: 2.2 }); const cv = camFor(st, n, W, 3.2); const view0 = () => grid2(st, n) ? st.look(new TH.Vector3(0, 2.3, .2), cv.d, cv.h + 2.6) : PA ? st.look(new TH.Vector3(0, 1.9, 0), cv.d + .6, cv.h * .5) : st.look(new TH.Vector3(0, 1, 0), cv.d, cv.h); view0(); st.camP.copy(st.camT);
    const tap = (i) => { const p = P[i]; if (p.lock) return;
      // La carga no expira. Contar el bono como dos pulsaciones más
      // provocaba que la siguiente válvula llegara antes para la CPU.
      p.pulsaciones = (p.pulsaciones || 0) + 1;
      p.taps += p.cargada ? 3 : 1;
      if(p.cargada || p.pulsaciones%10===0) st.grada?.dar(i,p.cargada?'triunfo':'alegria');
      if (p.cargada) { p.cargada = false; p.valvula = 0; }
      // Una bocanada por pulsación. La aguja y la lona conservan el
      // volumen entre ciclos, incluso cuando el último queda a medias.
      p.aire = Math.min(1, (p.aire || 0) + .48);
      p.manometro.geometry.setDrawRange(0, Math.round(Math.min(1,p.taps/100)*90)*6);
      const aguja=p.manometro.children[0], paso=(p.pulsaciones-1)%10+1;
      aguja.geometry.setDrawRange(0,paso*36);
      aguja.material.color.setHex(paso===10 ? 0xfff4a2 : paso>=8 ? 0xff963e : 0x32dfd7);
      // Una descarga por cada cámara de aire. Los toques siguen contando uno a uno.
      if (p.pulsaciones % 10 === 0) {
        p.cargada = st.edicion==='g:daruma';
        p.valvula = .26;
        // La válvula suelta aire al décimo toque y se abre más con el bono triple.
        G.FZ_HUELLA?.(st,i,p.pump,'M-12 4Q-6-13 0-15Q6-13 12 4Q0 18-12 4Z','#35dede',6,p.cargada ? 1.6 : 1.18,.88);
        p.mon.userData.mood?.(p.taps>=50?'wow':'smile', .65);
        C.tone(480 + Math.min(460, p.taps * 5), 0, .12, 'sine', .04);
        st.burst(p.pump.getWorldPosition(new TH.Vector3()), ['#f9db73','#fff4cb'], 6, { spd: 1.3, size: .17 });
      }
      p.rod.position.y = .75; p.mon.userData.hitK = .5; p.mon.userData.lean = .25;  if (Math.random() < .4) C.tone(220 + rnd(0, 60), 0, .08, 'triangle', .03, 140); };
    let activo = false;
    // El último fotograma solo cuenta hasta el límite. La tolerancia evita perder un toque por redondeo.
    const off = C.pads(S0.pl, 'tap', i => activo && tap(i)), pulso = G.FZ_COMPAS(S0.pl);
    await C.countdown(); activo = true; const D = 10, ck = clock(D); // ritmo: antes 8
    await runLoop(st, (t, dt) => { ck.set(t); P.forEach((p, i) => { if (p.cpu) { p.acc += Math.min(dt, Math.max(0, D - t + dt)) * p.rate; while (p.acc + 1e-9 >= 1) { p.acc -= 1; tap(i); } }
        // Cada diez bombeos se cierra un ciclo. No se revela el tamaño de los demás.
        const ciclo = p.pulsaciones ? (p.pulsaciones - 1) % 10 + 1 : 0;
        if(st.grada && p.ciclo!==ciclo){
          p.ciclo=ciclo;
          st.grada.marca(i,ciclo+'/10');
          st.grada.fase(i,ciclo>7?'atento':'reposo');
        }
        p.valvula = Math.max(0, (p.valvula || 0) - dt);
        pulso(i, p.cargada ? '¡Aire! ×3 · ' + p.taps : p.valvula ? '¡Aire! ' + p.taps : p.taps ? 'Toca · ' + p.taps : '¡Infla!', p.cargada || p.valvula ? 'acierto' : 'toca', ciclo / 10);
        p.rod.position.y += (1.1 - p.rod.position.y) * (1 - Math.exp(-dt * 16));
        p.manometro.scale.setScalar(1 + p.valvula * .18);
        p.aire = (p.aire || 0)*Math.exp(-8*dt);
        const volumen = Math.min(1,p.taps/72);
        const ancho = 1 + .045*p.aire + .08*volumen;
        p.cloth.scale.set(ancho, .35+.4*volumen+.075*p.aire, ancho);
        p.cloth.rotation.z = (.5 - i % 2) * .24 * (1.1 - p.rod.position.y);
        p.mon.userData.lean *= Math.pow(.02, dt); p.cloth.rotation.y += dt * p.taps * .01; }); return t >= D; });
    P.forEach(p => { p.lock = true; p.manometro.visible = false; }); off(); ck.rm(); await C.banner('¡Alto! Veamos los darumas…', 1300);
    const order = rankBy(n, i => P[i].taps), tg = tags(st, P.map(p => p.dar), 'big');
    if (st.edicion==='g:daruma') order.valvula = true;
    // La talla se limita para que el daruma quepa en cámara. La puntuación no.
    const resultado = (toques, pct) =>
      `<span style="display:grid;text-align:center;line-height:1.12;font-variant-numeric:tabular-nums;color:#291d41">` +
      `<b style="font-size:.86em">${toques}</b><span style="font-size:.55em">${st.edicion==='g:daruma' ? (toques===1?'punto':'puntos') : (toques===1?'toque':'toques')}</span>` +
      `<span style="margin-top:3px;border-radius:1em;background:#30234b;color:#ffe6a6;font-size:.55em;padding:2px 5px">${pct}%</span></span>`;
    const suave = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // La mirada viaja con la cámara, también al pasar de un extremo al otro.
    const viajar = (ms, destino) => {
      const desde = st.camP.clone(), foco = st.camAt.clone();
      destino();
      const hasta = st.camT.clone(), meta = st.camAt.clone();
      return st.tween(ms, k => {
        st.camAt.lerpVectors(foco, meta, k);
        st.camP.lerpVectors(desde, hasta, k);
        st.camT.copy(st.camP);
      });
    };
    for (const i of order.slice().reverse()) {
      const p = P[i], pct = Math.round(Math.min(130, p.taps / 72 * 100));
      const final = .35 + pct * .009;
      const foco = p.g.position.clone().setY(1.45);
      if (!suave) await viajar(550, () => st.look(foco, 5.3, 1.9, -.95));
      p.cloth.material.transparent = true;
      await st.tween(400, k => {
        p.pump.position.y = .5 - .4 * k;
        p.rod.position.y = 1.1 - .6 * k;
        p.cloth.position.y = .5 + (suave ? 0 : k * 4);
        p.cloth.material.opacity = 1 - k;
      });
      p.cloth.visible = false;
      const inicio = st.camP.clone();
      const duracion = p.taps && p.taps===order.sc[0] ? 1500 : 940;
      drum(duracion);
      let anterior = -1;
      if (i===order[0] && p.taps>P[order[1]]?.taps) st.toma?.preparar?.(1800);
      await st.tween(duracion, k => {
        const aire = suave ? k : k + .038 * Math.sin(6 * Math.PI * k) * Math.sin(Math.PI * k);
        const s = .35 + (final - .35) * aire;
        p.dar.scale.set(s, .12 + (s - .12) * aire, s);
        p.dar.rotation.z = suave ? 0 : .045 * Math.sin(8 * Math.PI * k) * Math.sin(Math.PI * k);
        if (!suave) {
          st.camAt.y = 1.45 + .55 * k;
          st.camP.set(inicio.x + .65 * k, inicio.y - .15 * k, inicio.z + .95 * k);
          st.camT.copy(st.camP);
        }
        p.dar.userData.tagY = .85 + 1.5 * p.dar.scale.y;
        const numero = Math.round(pct * k);
        if (numero !== anterior) tg.set(i, numero + '%');
        anterior = numero;
        tg.place();
      });
      tg.set(i, resultado(p.taps, pct));
      tg.place();
      C.sfx.hit();
      const centro = p.g.position.clone().setY(.5 + final);
      if (i===order[0] && p.taps>P[order[1]]?.taps)
        st.toma?.destacar?.('¡Daruma!',p.taps+(st.edicion==='g:daruma'?' puntos · ':' toques · ')+pct+' %', centro,6);
      st.burst(centro, [C.COLS[i], '#fff', '#ffd45a'], suave ? 6 : 24, { spd: 4 });
      p.mon.userData.hitK = 1;
      if (pct >= 100) {
        C.sfx.fan();
        if (!suave) st.confetti(centro.clone().setY(3), 38);
      }
      await sleep(700);
      tg.set(i, '');
    }
    if (!suave) await viajar(550, view0);
    P.forEach((p, i) => tg.set(i, resultado(p.taps, Math.round(Math.min(130, p.taps / 72 * 100)))));
    tg.place();
    await sleep(1200); tg.rm(); return order;
  } };

// ===================== 2) El árbol de los darumas =====================
// nubes, pajaritos y hojas 3D (antes emojis) para el fondo de El Árbol
const deco3d = (kind, sz) => { const TH = T(), g = new TH.Group();
  if (kind === 0) { const m = M(0xffffff, { roughness: 1, emissive: 0xdde8ff, emissiveIntensity: .35 }); [[0, 0, .32], [.3, .06, .26], [-.3, .04, .24], [.12, .2, .22], [-.14, .16, .2]].forEach(([x, y, r]) => g.add(mesh(new TH.SphereGeometry(r, 12, 8), m, x * sz, y * sz, 0))); g.children.forEach(o => o.scale.set(sz, sz * .8, sz * .6)); }
  else if (kind === 1) { const m = M(0x3a3f55, { roughness: .8 }); const w1 = mesh(new TH.BoxGeometry(.34, .03, .1), m, -.15, .05, 0); w1.rotation.z = .45; const w2 = mesh(new TH.BoxGeometry(.34, .03, .1), m, .15, .05, 0); w2.rotation.z = -.45; g.add(w1, w2, mesh(new TH.SphereGeometry(.06, 8, 6), m, 0, 0, 0)); g.scale.setScalar(sz * .9); g.userData.bird = 1; }
  else { const m = M(0x6ccf5a, { roughness: .7, side: 2 }); const l = mesh(new TH.SphereGeometry(.12, 10, 6), m); l.scale.set(1, .15, .55); l.rotation.set(.6, .3, .8); g.add(l); g.scale.setScalar(sz * .9); }
  return g; };
MINI.arbol = { n: 'El Árbol de los Darumas', e: '🌳', d: 'Trepa el árbol saltando a la rama de la izquierda o de la derecha. ¡Solo aguantan las ramas que tienen daruma! Si te equivocas, la rama se rompe y caes mareado. Gana quien llegue más alto.', how: () => '◀ ▶ Elige el lado',
  run: async (S0) => {
    const C = X(), TH = T(), st = S0.st, sc = st.newScene('#4fb3ff', '#bfe6ff', '#eaffe0'); st.setScene(sc); sc.userData.sun.castShadow = false; const n = S0.pl.length, GAP = 30, H = 1.5, LV = 120, D = 30 /* ritmo: antes 40 */;
    G.FZ_PAIS && G.FZ_PAIS(st, sc, 'dia', { c: [(S0.pl.length - 1) * 15, -10], birds: true, r: 230, land: [{ k: 'pagoda', a: -30, r: 90 }, { k: 'castillo', a: 30, r: 120 }] });
    // El tronco y la cuerda llegan a .89 del centro. Pasar por delante
    // al cambiar de lado y al volver al suelo, sin mover las ramas.
    const lateral = 1.15;
    const frente = x => .35 + 1.3 * (1 - Math.pow(Math.min(1, Math.abs(x) / lateral), 3));
    const safe = [0]; for (let k = 1; k <= LV; k++) safe.push(ri(2)); // 0 = izquierda, 1 = derecha (igual para todos)
    floor(sc, 0x6cc24a, 200); const P = [], vps = [];
    const leaf = M(0x3fae4a, { flatShading: true }), bark = M(0x7a4a26, { roughness: .9 }), brM = M(0x8a5a2b), prem = localStorage.kFzPrem !== '0' && G.FZ_FX2;
    // árbol sagrado (goshinboku) premium: corteza pintada con relieve, ramas que se adelgazan con copas niwaki, shimenawa con shide y darumas de laca
    let barkT = null, brG = null, brMat = null;
    if (prem) { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512; const x = cv.getContext('2d'); x.fillStyle = '#6a4127'; x.fillRect(0, 0, 256, 512);
      for (let k = 0; k < 60; k++) { const gx = rnd(0, 256), w = rnd(3, 9); x.strokeStyle = `rgba(${rnd(20, 45) | 0},${rnd(10, 25) | 0},8,${rnd(.35, .7)})`; x.lineWidth = w; x.beginPath(); x.moveTo(gx, 0); for (let y = 0; y <= 512; y += 32) x.lineTo(gx + Math.sin(y * .02 + k) * 6 + rnd(-2, 2), y); x.stroke(); }
      for (let k = 0; k < 140; k++) { x.fillStyle = `rgba(${rnd(130, 175) | 0},${rnd(90, 120) | 0},${rnd(55, 75) | 0},${rnd(.15, .35)})`; x.fillRect(rnd(0, 256), rnd(0, 512), rnd(2, 7), rnd(6, 26)); }
      for (let k = 0; k < 18; k++) { x.fillStyle = `rgba(${rnd(70, 110) | 0},${rnd(120, 150) | 0},50,.35)`; x.beginPath(); x.ellipse(rnd(0, 256), rnd(0, 512), rnd(6, 16), rnd(4, 10), 0, 0, 7); x.fill(); }
      barkT = new TH.CanvasTexture(cv); barkT.wrapS = barkT.wrapT = TH.RepeatWrapping; barkT.repeat.set(2, LV * H / 6);
      const B = G.FZ_FX2.B(), sh = (c, k) => { const q = new TH.Color(c); q.offsetHSL(0, 0, k); return q.getHex(); }, bc = 0x5a3820;
      B.seg([0, 0, 0], [1.6, .2, 0], .17, .1, bc).seg([1.5, .19, 0], [2.3, .34, 0], .1, 0, bc).seg([1.1, .15, 0], [1.6, .5, -.3], .05, 0, bc).seg([1.3, .17, 0], [1.75, .08, .35], .05, 0, bc);
      [[2.1, .42, 0, .95], [1.75, .58, -.35, .7], [2.5, .5, .05, .7], [1.85, .3, .4, .6], [2.2, .66, -.15, .6]].forEach(([px, py, pz, r], k) => B.add('ico1', px, py, pz, r * 1.15, r * .55, r * 1.0, sh([0x2f7d3a, 0x3a9442, 0x2a6e35, 0x45a24c][k % 4], rnd(-.03, .04)), k));
      brG = B.geometry({ noise: .07 }); brMat = new TH.MeshStandardMaterial({ vertexColors: true, roughness: .8, flatShading: true }); }
    for (let i = 0; i < n; i++) { const cx = i * GAP, g = new TH.Group(); g.position.x = cx; sc.add(g);
      if (prem) { const tr = mesh(new TH.CylinderGeometry(.5, .72, LV * H + 4, 20, 1), M(0xffffff, { map: barkT, bumpMap: barkT, bumpScale: .06, roughness: .95 }), 0, (LV * H + 4) / 2, 0); g.add(tr);
        for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + .3, rg = new TH.Group(); rg.rotation.y = -a; g.add(rg); const rt = mesh(new TH.ConeGeometry(.26, 1.3, 9), M(0x5a3820, { map: barkT, roughness: .95 }), .78, .16, 0); rt.rotation.z = -(Math.PI / 2 - .32); rg.add(rt); }
        const rope = mesh(new TH.TorusGeometry(.78, .11, 10, 40), M(0xe3cf8a, { roughness: .9 }), 0, 1.0, 0); rope.rotation.x = Math.PI / 2; g.add(rope); const rope2 = mesh(new TH.TorusGeometry(.78, .06, 8, 40), M(0xcbb36a, { roughness: .9 }), 0, 1.0, 0); rope2.rotation.set(Math.PI / 2, 0, .3); rope2.scale.z = 2.2; g.add(rope2);
        for (let k = 0; k < 4; k++) { const a = -Math.PI / 2 + (k - 1.5) * .55, sd = new TH.Group(); sd.position.set(Math.cos(a) * .84, .9, -Math.sin(a) * .84); sd.rotation.y = a + Math.PI / 2; g.add(sd); for (let j = 0; j < 3; j++) { const pp = mesh(new TH.BoxGeometry(.16, .16, .01), M(0xfdfbf4, { roughness: .7 }), (j % 2 ? .06 : -.06), -.12 - j * .15, 0); sd.add(pp); } } }
      else g.add(mesh(new TH.CylinderGeometry(.45, .6, LV * H + 4, 12), bark, 0, (LV * H + 4) / 2, 0));
      const br = []; for (let k = 1; k <= LV; k++) { const row = []; for (const s of [0, 1]) { const b = new TH.Group(); b.position.set(s ? .4 : -.4, k * H, 0);
          if (prem) { const bm = new TH.Mesh(brG, brMat); bm.castShadow = false; bm.receiveShadow = true; bm.position.x = s ? -.3 : .3; if (!s) bm.scale.x = -1; bm.scale.z = .85 + (k * 1.7 % 1) * .3; b.add(bm); }
          else { const arm = mesh(new TH.BoxGeometry(1.7, .2, .45), brM, s ? .85 : -.85, 0, 0); b.add(arm); const lf = mesh(new TH.IcosahedronGeometry(.45, 0), leaf, s ? 1.7 : -1.7, .1, 0); b.add(lf);
            if (safe[k] === s) { const d = G.FZ_DARUMA(.55); d.position.set(s ? 1.15 : -1.15, .1, 0); b.add(d); } }
          g.add(b); row.push(b); } br.push(row); }
      if (prem && G.FZ_DARUMA3D) { const pool = []; for (let j = 0; j < 8; j++) { const d = G.FZ_DARUMA3D({ col: [0xc8161d, 0xc8161d, 0xd8a020, 0xc8161d][j % 4], s: .3, eyes: 2, lite: true }); d.visible = false; g.add(d); pool.push(d); } g.userData.dpool = pool; }
      for (let k = 0; k < 14; k++) { const c = deco3d(k % 3, rnd(1.5, 3)); c.position.set(rnd(-8, 8), rnd(4, LV * H), rnd(-10, -4)); g.add(c); }
      const mon = await C.makeMon(S0.pl[i].c, 1.1); mon.position.set(0, 0, frente(0)); g.add(mon);
      const cam = new TH.PerspectiveCamera(50, 1, .1, 300); vps.push(cam);
      P.push({ g, br, mon, cam, lv: 0, side: 0, busy: 0, stun: 0, y: 0, t: 0, cpu: G.FZ_CPU(S0.pl[i]), rate: G.FZ_K(G.FZ_CPU(S0.pl[i]), 'f', rnd(2.8, 4)), acc: 0, best: 0, bestT: 0 }); }
    const size = new TH.Vector2(); const cols = n <= 2 ? 1 : 2, rows = n <= 1 ? 1 : 2;
    const CELLS = n === 1 ? [[0, 0]] : n <= 2 ? [[1, 0], [0, 0]] : [[1, 0], [0, 1], [1, 1], [0, 0]], cell = [], used = []; S0.pl.forEach((q, i) => { if (q.kind === 'human') { const k = used.length; cell[i] = CELLS[k]; used.push(k); } });
    S0.pl.forEach((q, i) => { if (cell[i]) return; const k = n <= 1 ? 0 : CELLS.findIndex((c, j) => !used.includes(j)); used.push(k); cell[i] = n <= 1 ? [0, 0] : CELLS[k]; });
    const VP = P.map((p, i) => { const [r0, c] = cell[i]; return [c / cols, 1 - (r0 + 1) / rows, 1 / cols, 1 / rows]; });
    st.vpFor = (c) => { const i = S0.pl.findIndex(q => q.c === c); if (i < 0 || !P[i]) return null; const [vx, vy, vw, vh] = VP[i]; return { x: vx, y: 1 - vy - vh, w: vw, h: vh, cam: P[i].cam }; }; const lines = document.createElement('div'); lines.className = 'fz-split'; lines.style.setProperty('--cols', cols); lines.style.setProperty('--rows', rows); lines.innerHTML = P.map((p, i) => `<div style="--c:${C.COLS[i]};grid-row:${cell[i][0] + 1};grid-column:${cell[i][1] + 1}"></div>`).join(''); document.getElementById('fzov').appendChild(lines);
    st.render2 = (r) => { r.getSize(size); r.setScissorTest(true); const au = r.shadowMap.autoUpdate; P.forEach((p, i) => { r.shadowMap.autoUpdate = au && !i; /* la sombra se calcula una vez por cuadro, no en cada vista */ const [vx, vy, vw, vh] = VP[i], x = vx * size.x, y = vy * size.y, w = vw * size.x, h = vh * size.y; r.setViewport(x, y, w, h); r.setScissor(x, y, w, h); p.cam.aspect = w / h; p.cam.fov = w / h < .8 ? 62 : 50; p.cam.updateProjectionMatrix(); r.render(sc, p.cam); }); r.shadowMap.autoUpdate = au; r.setScissorTest(false); r.setViewport(0, 0, size.x, size.y); };
    const marcaRama = p => {
      const pausa = p.stun > 0 ? (p.salvo ? '¡Firme! ' : 'Pausa · ') : p.ancla ? 'Seguro · ' : p.limpios ? p.limpios + ((st.edicion==='g:arbol') ? '/2 · ' : '/3 · ') : '';
      const record = p.lv < p.best ? ` · Máx. ${p.best}` : '';
      return `<b>${pausa}${p.lv}</b><span style="color:#593978">${record}</span>`;
    };
    const tg = tags(st, P.map(p => p.mon), 'sm'); const hop = (i, s) => { const p = P[i];
      if (p.stun > 0 || p.lv >= LV) return;
      // Un solo salto reservado durante la caída. Un fallo borra la reserva.
      if (p.busy > 0) {
        if (p.busy <= .07 && p.reserva == null) p.reserva = s;
        return;
      }
      p.reserva = null; const nl = p.lv + 1, b = p.br[nl - 1][s];
      if (safe[nl] === s) {
        // Dos o tres saltos limpios afianzan al trepador en la rama actual.
        p.limpios = (p.limpios || 0) + 1;
        st.grada?.dar(i,p.limpios===((st.edicion==='g:arbol')?2:3)?'triunfo':'alegria');
        if (p.limpios === ((st.edicion==='g:arbol') ? 2 : 3)) {
          p.ancla = true; p.mon.userData.mood?.('smile', .52);
          // Las hojas brotan de la rama de destino al ganar el anclaje.
          G.FZ_HUELLA?.(st,i,b,'M-13 8Q-12-10 8-13L12-14Q13 6-6 10L5-5Z','#85cd49',5,1.78,.25,s ? .4 : -.4);
          st.burst(p.mon.getWorldPosition(new TH.Vector3()), ['#fffadd','#ffbe45'],8,{spd:1.25,life:380,size:.18});
          if (!p.cpu) C.tone(960,0,.16,'sine',.045);
        }
        p.lv = nl; p.side = s; p.busy = .13; C.sfx.hop(); p.mon.userData.hitK = .4; if (p.lv > p.best) { p.best = p.lv; p.bestT = p.t; } }
      else {
        p.limpios = 0; p.salvo = p.ancla; st.grada?.dar(i,p.salvo?'susto':'pena'); p.mon.userData.mood?.(p.salvo?'wow':'sad',.6); p.ancla = false;
        p.busy = .5; p.stun = p.salvo ? .52 : 1; C.sfx.bump(); C.tone(500, .05, .5, 'triangle', .05, 120); const b0 = b; b0.userData.fall = 1; if (!p.salvo) { p.lv = Math.max(0,p.lv-1); p.side = safe[p.lv]; } p.mon.userData.hitK = 1; st.burst(p.g.position.clone().add(new TH.Vector3(s ? 1 : -1, nl * H, 0)), ['#8a5a2b', '#3fae4a'], 14, { spd: 3 }); } };
    let activo = false;
    const off = pads2(S0.pl, (i, s) => activo && hop(i, s));
    await C.countdown(); activo = true; const ck = clock(D);
    await runLoop(st, (t, dt) => { ck.set(t);
      P.forEach((p, i) => { p.t = t; p.busy -= dt;
        if (p.busy <= 0 && p.reserva != null) hop(i, p.reserva);
        p.stun = Math.max(0, p.stun - dt);
        const giro = (p.side ? -.5 : .5) + .7 * Math.sin(p.stun * 3 * Math.PI) * p.stun;
        p.mon.rotation.y += (giro - p.mon.rotation.y) * (1 - Math.exp(-dt * 14));
        p.mon.rotation.z = .14 * Math.sin(p.stun * 4 * Math.PI) * p.stun;
        if (p.cpu && p.stun <= 0) { p.acc += dt * p.rate; if (p.acc + 1e-9 >= 1) { p.acc -= 1; const s = Math.random() < G.FZ_P(p.cpu, .86) ? safe[p.lv + 1] : 1 - safe[p.lv + 1]; hop(i, s); } }
        const ty = p.lv * H + .1, tx = p.lv ? (p.side ? lateral : -lateral) : 0;
        const avance = 1 - Math.exp(-dt * (p.stun>0?12:21));
        const x = p.mon.position.x + (tx - p.mon.position.x) * avance;
        p.y += (ty - p.y) * avance;
        const salto = p.stun <= 0 && p.busy > 0 ? .3 * Math.sin(Math.min(1, p.busy / .13) * Math.PI) : 0;
        p.mon.position.set(x, p.y + salto, frente(x));
        p.br.forEach(row => row.forEach(b => { if (b.userData.fall) { b.userData.fall += dt; b.position.y -= dt * 9 * b.userData.fall; b.rotation.z += dt * 3; if (b.position.y < -5) { b.visible = false; b.userData.fall = 0; } } }));
        if (p.g.userData.dpool) { const L0 = Math.max(1, p.lv - 2); p.g.userData.dpool.forEach((d, j) => { const k = L0 + j; if (k > LV) { d.visible = false; return; } const sd = safe[k]; d.visible = true; const siguiente = k === p.lv + 1 ? .5 + .5 * Math.sin(t * 6) : 0;
          d.position.set(sd ? 1.5 : -1.5, k * H + .26 + .14 * siguiente, .05); d.rotation.y = sd ? -.35 : .35; }); }
        // Acompañar el salto de rama sin trasladar la cámara de golpe.
        p.desfase = (p.desfase || 0) + ((p.side ? .6 : -.6) - (p.desfase || 0)) * (1 - Math.exp(-dt * 9));
        p.cam.position.set(p.g.position.x + p.desfase, p.y + 2.4, 8.5); p.cam.lookAt(p.g.position.x, p.y + 2.3, 0); const marca = marcaRama(p);
        if (marca !== p.ultimaMarca) { tg.set(i, marca); p.ultimaMarca = marca; } });
      P.forEach((p,i)=>{
        const firmeza=p.ancla ? 1 : (p.limpios||0)/(st.edicion==='g:arbol' ? 2 : 3);
        tg.guia?.(i,p.stun>0 ? 1-p.stun/(p.salvo ? .52 : 1) : firmeza,0,1,p.stun>0);
      });
      tg.place(P.map(p => p.cam), VP); return t >= D || P.every(p => p.lv >= LV); });
    off(); ck.rm();
    P.forEach((p, i) => {
      const empate = p.best > 0 && P.some(q => q !== p && q.best === p.best);
      tg.set(i, `<b>Máx. ${p.best}</b>${empate ? ' · ' + p.bestT.toFixed(2).replace('.', ',') + ' s' : ''}`);
    });
    tg.place(P.map(p => p.cam), VP);
    const order = rankBy(n, i => P[i].best * 10000 - Math.round(P[i].bestT * 100));
    const empate = primeros(order).length > 1;
    if (empate) { celebrar(st, P, order, 'cheer', 2); C.sfx.fan(); }
    await sleep(empate ? 2000 : 1100);
    tg.rm(); lines.remove(); st.render2 = null; st.vpFor = null;
    if (empate) return order;
    const top = P[order[0]]; st.camAt.copy(top.mon.getWorldPosition(new TH.Vector3())); st.camP.copy(st.camAt).add(new TH.Vector3(0, 1.5, 7)); st.camT.copy(st.camP); st.confetti(st.camAt.clone().setY(st.camAt.y + 2), 60); C.sfx.fan(); await sleep(1500);
    return order;
  } };

// ===================== 3) Ceremonia del matcha =====================
// salón de té abierto: tokonoma al centro, shoji corridos a los lados y jardín con estanque, arces, linterna de piedra y cerca de bambú
const teaGarden = (sc, DR) => { const TH = T(), FX2 = G.FZ_FX2, wood = M(0x5a3c24, { roughness: .7 }), dark = M(0x3a281a, { roughness: .7 });
  const wall = (w, x) => { const m = mesh(new TH.BoxGeometry(w, 7, .3), DR ? DR.shoji(w, 7) : M(0xf4ead2), x, 3.5, -4); sc.add(m); };
  wall(4.8, 0); wall(3, -13.5); wall(3, 13.5); // tokonoma con el pergamino y las orillas
  [-2.45, 2.45, -12, 12, -7.2, 7.2].forEach(x => sc.add(mesh(new TH.BoxGeometry(.24, 7, .36), wood, x, 3.5, -3.9)));
  [-1, 1].forEach(sd => { const ram = mesh(new TH.BoxGeometry(9.6, 1.5, .22), DR ? DR.shoji(9.6, 1.5) : M(0xf4ead2), sd * 7.2, 6.25, -4); sc.add(ram); sc.add(mesh(new TH.BoxGeometry(9.8, .22, .4), dark, sd * 7.2, 5.45, -3.95));
    // shoji corridos (apilados en la orilla) y engawa de madera afuera
    for (let k = 0; k < 2; k++) sc.add(mesh(new TH.BoxGeometry(1.5, 5.3, .08), DR ? DR.shoji(1.5, 5.3) : M(0xf4ead2), sd * (11.1 - k * .12), 2.7, -4.12 - k * .1)); });
  sc.add(mesh(new TH.BoxGeometry(30, .22, 2.2), M(0x8a6440, { roughness: .55 }), 0, .1, -5.2)); for (let k = -14; k <= 14; k += .5) sc.add(mesh(new TH.BoxGeometry(.03, .23, 2.2), dark, k, .1, -5.2));
  // musgo, estanque con orilla de piedras, arces, pinos, linterna y cerca de bambú
  const moss = mesh(new TH.PlaneGeometry(80, 60), (G.FZ_DRESS && G.FZ_DRESS.floorMat(0x5f9a48, 80)) || M(0x5f9a48), 0, -.02, -36.4); moss.rotation.x = -Math.PI / 2; sc.add(moss);
  const pond = mesh(new TH.CircleGeometry(4.2, 40), M(0x2a5a6a, { roughness: .05, metalness: .6, emissive: 0x0a2a3a, emissiveIntensity: .5 }), 2.5, .03, -11); pond.rotation.x = -Math.PI / 2; pond.scale.set(1.6, 1, 1); sc.add(pond);
  for (let k = 0; k < 22; k++) { const a = k / 22 * Math.PI * 2, r = mesh(new TH.IcosahedronGeometry(rnd(.28, .5), 0), M(0x8f8a80, { flatShading: true }), 2.5 + Math.cos(a) * 4.3 * 1.6, .12, -11 + Math.sin(a) * 4.3); r.scale.y = .6; sc.add(r); }
  [[-1.5, -11.4], [0, -9.6]].forEach(([x, z]) => { const l = mesh(new TH.CircleGeometry(.45, 12), M(0x3f8a3a), 2.5 + x, .05, z); l.rotation.x = -Math.PI / 2; sc.add(l); const f = mesh(new TH.SphereGeometry(.14, 8, 6), M(0xffb6d0, { emissive: 0x401020 }), 2.5 + x + .15, .12, z); sc.add(f); });
  const add = (o, x, z, s) => { o.position.set(x, 0, z); o.scale.setScalar(s); sc.add(o); return o; };
  add(FX2.maple(), -6.5, -9, 1.9); add(FX2.maple(), 9.5, -14, 2.2); add(FX2.maple([0xffa21f, 0xe8611c, 0xd8331e]), -12, -15, 2.4); add(FX2.pine(), -2.5, -16, 2); add(FX2.pine(), 13, -8.5, 1.6);
  add(FX2.bush(0x3f8a3a), -4, -7, 1.2); add(FX2.bush(0x4a9a3e), 7.5, -7.5, 1.1); add(FX2.rocks(), -8.5, -6.8, 1.4); add(G.FZ_PARTS.lanternStone(1.5), -2.2, -8, 1);
  const fence = FX2.B(); for (let x = -26; x <= 26; x += .32) fence.add('cyl', x, .9, -20, .14, 1.8, .14, 0x8a9a4a); [.5, 1.4].forEach(y => fence.add('box', 0, y, -19.9, 52, .07, .07, 0x5a4a2a)); sc.add(fence.mesh({ noise: .08 })); };
MINI.matcha = { n: 'Ceremonia del Matcha', e: '🍵', d: 'Cuatro pasos: calienta el agua, viértela hasta la línea, echa dos cucharadas de matcha y bátelo muy rápido. El maestro del té prueba cada taza y elige al ganador.', how: (i, pl) => '👆 Toca · ◀ ▶ para batir',
  run: async (S0) => {
    const C = X(), TH = T(), st = S0.st, sc = st.newScene('#d9ecc8', '#f3f7e6', '#fffaf0'); st.setScene(sc); const n = S0.pl.length, W = 3.6;
    const DR = G.FZ_DRESS, fl = floor(sc, 0xc9b78a); if (DR) { fl.material = DR.tatami(60, 60); } const PA = G.FZ_PAIS && G.FZ_PAIS(st, sc, 'dorada', { birds: true, r: 170, land: [{ k: 'pagoda', a: 30, r: 60 }] });
    if (PA && G.FZ_FX2) teaGarden(sc, DR); // el salón se abre a un jardín japonés con estanque, arces y el Fuji al fondo
    else { const wall = mesh(new TH.BoxGeometry(30, 7, .3), DR ? DR.shoji(30, 7) : M(0xf4ead2), 0, 3.5, -4); sc.add(wall); for (let k = -4; k <= 4; k++) sc.add(mesh(new TH.BoxGeometry(.15, 7, .35), M(0x6b4a2a), k * 3.2, 3.5, -3.9)); }
    const scroll = mesh(new TH.PlaneGeometry(1.2, 3), new TH.MeshStandardMaterial({ map: C.canvasTex(120, 300, (g) => { g.fillStyle = '#f8f1e0'; g.fillRect(0, 0, 120, 300); g.fillStyle = '#222'; g.font = 'bold 70px serif'; g.textAlign = 'center'; ['一', '期', '一', '会'].forEach((c, k) => g.fillText(c, 60, 70 + k * 68)); }) }), 0, 4, -3.8); sc.add(scroll);
    const P = [];
    for (let i = 0; i < n; i++) { const [x, z] = slot(st, i, n, W, 3.8), g = new TH.Group(); g.position.set(x, 0, z); sc.add(g);
      const mat = mesh(new TH.BoxGeometry(3.1, .08, 2.6), M(0xb9c47a, { roughness: 1 }), 0, .04, 0); g.add(mat); const edge = mesh(new TH.BoxGeometry(3.15, .09, .12), M(C.COLS[i].replace('#', '0x') * 1), 0, .05, 1.25); g.add(edge);
      const fire = new TH.Group(); fire.position.set(-.9, 0, -.4); g.add(fire); fire.add(mesh(new TH.CylinderGeometry(.42, .38, .45, 16), M(0x6b4a2a), 0, .3, 0));
      const flame = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xff7a1a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); flame.position.y = .6; flame.scale.setScalar(.3); fire.add(flame);
      const kettle = new TH.Group(); kettle.position.set(0, .75, 0); fire.add(kettle); const kb = mesh(new TH.SphereGeometry(.38, 18, 14), M(0x2b2b2e, { metalness: .4, roughness: .4 })); kb.scale.y = .8; kettle.add(kb); const sp = mesh(new TH.CylinderGeometry(.05, .08, .45, 8), M(0x2b2b2e), .38, .05, 0); sp.rotation.z = -1.1; kettle.add(sp); kettle.add(mesh(new TH.TorusGeometry(.25, .03, 6, 16, Math.PI), M(0x2b2b2e), 0, .25, 0));
      const steam = []; for (let k = 0; k < 4; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); s.scale.setScalar(.4); s.position.set(.5, .3, 0); kettle.add(s); steam.push(s); }
      const bowl = new TH.Group(); bowl.position.set(.55, 0, .25); g.add(bowl); bowl.add(mesh(new TH.CylinderGeometry(.55, .32, .5, 24, 1, true), M(0x3b2a20, { side: 2, roughness: .5 }), 0, .3, 0)); bowl.add(mesh(new TH.CylinderGeometry(.32, .32, .04, 24), M(0x3b2a20), 0, .07, 0));
      const tea = mesh(new TH.CylinderGeometry(.5, .5, .02, 24), M(0x8fd06a, { roughness: .3, transparent: true, opacity: 0 }), 0, .1, 0); bowl.add(tea); const foam = mesh(new TH.CylinderGeometry(.5, .5, .03, 24), M(0xc8f09a, { roughness: .9, transparent: true, opacity: 0 }), 0, .12, 0); bowl.add(foam);
      const line = mesh(new TH.TorusGeometry(.47, .012, 4, 32), new TH.MeshBasicMaterial({ color: 0xffffff }), 0, .38, 0); line.rotation.x = Math.PI / 2; bowl.add(line);
      const whisk = new TH.Group(); whisk.position.set(0, .9, 0); bowl.add(whisk); const wc = mesh(new TH.ConeGeometry(.16, .45, 12, 1, true), M(0xe8d9a8, { side: 2 }), 0, -.15, 0); wc.rotation.x = Math.PI; whisk.add(wc); whisk.add(mesh(new TH.CylinderGeometry(.04, .04, .4, 8), M(0xe8d9a8), 0, .25, 0)); whisk.visible = false;
      const spoon = new TH.Group(); spoon.position.set(.55, 1.1, .25); spoon.visible = false; g.add(spoon); spoon.add(mesh(new TH.BoxGeometry(.9, .03, .08), M(0xd9b77a), 0, 0, 0)); const heap = mesh(new TH.SphereGeometry(.08, 8, 6), M(0x7fc24a), -.42, .04, 0); spoon.add(heap);
      const gauge = new TH.Group(); gauge.position.set(-1.45, 0, -.4); g.add(gauge); gauge.add(mesh(new TH.BoxGeometry(.22, 1.6, .1), M(0xffffff), 0, .9, 0)); const gz = mesh(new TH.BoxGeometry(.26, .26, .12), M(0x3cc47c, { emissive: 0x1a6a3a }), 0, .1 + 1.5 * .8, 0); gauge.add(gz);
      const fill = mesh(new TH.BoxGeometry(.16, 1, .12), M(0xff4d4d, { emissive: 0x7a1010 }), 0, .1, .01); fill.scale.y = .01; fill.position.y = .1; gauge.add(fill); gauge.visible = false;
      const mon = await C.makeMon(S0.pl[i].c, 1.2); mon.position.set(0, 0, 1.6); mon.rotation.y = Math.PI; g.add(mon);
      P.push({ g, flame, kettle, steam, bowl, tea, foam, whisk, spoon, heap, gauge, fill, mon, sc: [0, 0, 0, 0], cpu: G.FZ_CPU(S0.pl[i]), heat: 0, water: 0, stop: false, scoops: 0, tries: 0, strokes: 0, last: -1, acc: 0 }); }
    const judge = G.FZ_MONK(); judge.position.set(0, 0, grid2(st, n) ? -4.6 : -2.6); sc.add(judge);
    if (grid2(st, n)) G.FZ_TERRACE(sc, G.FZ_TERRACE.back(P.map(p => p.g)), { yb: 2 }); const cvm = camFor(st, n, W, 2.6); const view = () => grid2(st, n) ? st.look(new TH.Vector3(0, 1.8, .4), cvm.d, cvm.h + 2.8) : st.look(new TH.Vector3(0, .6, .3), cvm.d, cvm.h + .6); view(); st.camP.copy(st.camT);
    let phase = 0; const tg = tags(st, P.map(p => p.bowl), 'sm'); P.forEach(p => p.bowl.userData.tagY = 1.6);
    const input = (i, s) => { const p = P[i];
      if (phase === 1) { p.heat = Math.min(1.15, p.heat + .045); p.flame.scale.setScalar(.5 + p.heat * .6); p.mon.userData.hitK = .3; }
      else if (phase === 2 && !p.stop) { p.stop = true; C.sfx.hit(); }
      else if (phase === 3 && p.tries < 2 && !p.cool) { p.tries++; p.cool = .35; const off = Math.abs(p.spoon.position.x - .55); const good = off < .28; if (good) { p.scoops++; C.sfx.coin(1); } else C.sfx.lose(); st.burst(p.g.position.clone().add(new TH.Vector3(p.spoon.position.x - .42, .7, .25)), good ? ['#7fc24a', '#c8f09a'] : ['#7fc24a'], 16, { spd: 1.5, size: .25, g: 3 }); p.sc[2] = p.scoops * 50; }
      else if (phase === 4 && s != null && s !== p.last) { p.last = s; p.strokes++; p.whisk.position.x = s ? .18 : -.18; p.whisk.rotation.z = s ? -.3 : .3; p.mon.userData.hitK = .3; if (Math.random() < .25) K.noise && C.ac() && K.noise(0, .05, .06, 3000); } };
    const offT = C.pads(S0.pl, 'tap', (i) => input(i)); let offL = null;
    // 1. calentar el agua
    P.forEach(p => p.gauge.visible = true); await C.banner('🔥 <b>1. Calienta el agua</b><small>Toca para avivar el fuego y para la aguja en la zona verde</small>', 2000); await C.countdown(); phase = 1; let ck = clock(6);
    await runLoop(st, (t, dt) => { ck.set(t); P.forEach((p, i) => { if (p.cpu) { p.acc += dt * (p.heat < .74 ? 8 : p.heat < .8 ? 2.5 : 0); while (p.acc > 1) { p.acc -= 1; input(i); } } p.heat = Math.max(0, p.heat - dt * .12); p.fill.scale.y = Math.max(.01, p.heat * 1.5); p.fill.position.y = .1 + p.heat * .75; p.flame.scale.setScalar(Math.max(.3, p.flame.scale.x * Math.pow(.4, dt))); p.steam.forEach((s, k) => { const q = (t * .8 + k / 4) % 1; s.position.set(.5 + q * .2, .3 + q * 1.2, 0); s.material.opacity = p.heat * .6 * (1 - q); }); tg.set(i, Math.round(p.heat * 100) + '°'); }); tg.place(); return t >= 6; });
    ck.rm(); phase = 0; P.forEach(p => { p.sc[0] = Math.max(0, Math.round(100 - Math.abs(p.heat - .8) * 400)); }); P.forEach((p, i) => tg.set(i, `🔥 ${p.sc[0]}`)); await sleep(1200); P.forEach(p => p.gauge.visible = false);
    // 2. verter el agua
    await C.banner('💧 <b>2. Vierte el agua</b><small>Toca para dejar de verter justo en la línea blanca</small>', 2000); await C.countdown(); phase = 2; const stopAt = P.map(() => rnd(.66, .78));
    await runLoop(st, (t, dt) => { P.forEach((p, i) => { if (!p.stop) { p.water = Math.min(1.2, p.water + dt * (.18 + p.water * .5)); if (p.cpu && p.water >= stopAt[i]) input(i); } p.kettle.rotation.z = p.stop ? p.kettle.rotation.z * .9 : Math.min(.9, p.kettle.rotation.z + dt * 3); p.kettle.position.set(p.stop ? 0 : Math.min(.9, p.kettle.position.x + dt * 3), .75, 0);
        p.tea.material.opacity = Math.min(1, p.water * 3); p.tea.material.color.set(0xbfe3f5); p.tea.position.y = .1 + p.water * .38; p.tea.scale.setScalar(.6 + p.water * .45); if (!p.stop && Math.random() < .5) st.burst(p.g.position.clone().add(new TH.Vector3(.4, 1.1, .25)), '#bfe3f5', 1, { spd: .5, size: .15, life: 300, g: 9 }); tg.set(i, Math.round(p.water / .7 * 100) + '%'); }); tg.place(); return P.every(p => p.stop) || t > 7; });
    phase = 0; P.forEach(p => { p.stop = true; p.sc[1] = Math.max(0, Math.round(100 - Math.abs(p.water - .7) * 350)); }); P.forEach((p, i) => tg.set(i, `💧 ${p.sc[1]}`)); await sleep(1200);
    // 3. dos cucharadas
    P.forEach(p => { p.spoon.visible = true; p.heap.visible = true; }); await C.banner('🥄 <b>3. Dos cucharadas de matcha</b><small>Toca cuando la cuchara esté sobre la taza. ¡Solo tienes 2 intentos!</small>', 2200); await C.countdown(); phase = 3; const sp = P.map(() => rnd(2.2, 3.2)), ph = P.map(() => rnd(0, 6));
    await runLoop(st, (t, dt) => { P.forEach((p, i) => { p.cool = Math.max(0, (p.cool || 0) - dt); p.spoon.position.x = .55 + Math.sin(t * sp[i] + ph[i]) * 1.1; p.heap.visible = p.cool <= 0 && p.tries < 2;
        if (p.cpu && p.tries < 2 && !p.cool && Math.abs(p.spoon.position.x - .55) < (Math.random() < G.FZ_P(p.cpu, .03) ? 1 : .18)) input(i); p.tea.material.color.lerp(new TH.Color(p.scoops ? 0x7fc24a : 0xbfe3f5), dt * 3); tg.set(i, '🥄'.repeat(p.scoops) + '·'.repeat(2 - p.tries)); }); tg.place(); return P.every(p => p.tries >= 2) || t > 9; });
    phase = 0; P.forEach(p => { p.spoon.visible = false; }); await sleep(600);
    // 4. batir
    offT(); offL = pads2(S0.pl, (i, s) => input(i, s), ['◀', '▶']); P.forEach(p => p.whisk.visible = true);
    await C.banner('🍵 <b>4. ¡Bate el matcha!</b><small>Alterna los dos botones lo más rápido que puedas</small>', 2000); await C.countdown(); phase = 4; ck = clock(7);
    await runLoop(st, (t, dt) => { ck.set(t); P.forEach((p, i) => { if (p.cpu) { p.acc += dt * rnd(8, 12); while (p.acc > 1) { p.acc -= 1; input(i, 1 - Math.max(0, p.last)); } } p.whisk.position.x *= Math.pow(.05, dt); p.whisk.rotation.z *= Math.pow(.05, dt); const f = Math.min(1, p.strokes / 80); p.foam.material.opacity = f; p.foam.position.y = .38 + f * .05; p.foam.scale.setScalar(.95 + f * .15); tg.set(i, `🫧 ${Math.round(f * 100)}`); }); tg.place(); return t >= 7; });
    ck.rm(); offL(); phase = 0; P.forEach(p => { p.sc[3] = Math.min(100, Math.round(p.strokes / 80 * 100)); p.whisk.visible = false; });
    // el maestro prueba
    tg.rm(); await C.banner('🧓 El maestro del té prueba cada taza…', 1500); const tot = P.map(p => p.sc[0] * .2 + p.sc[1] * .2 + p.sc[2] * .25 + p.sc[3] * .35);
    for (let i = 0; i < n; i++) { const p = P[i], to = p.g.position.clone().add(new TH.Vector3(.55, 0, -.8)); const from = judge.position.clone(); await st.tween(600, (k) => judge.position.lerpVectors(from, to, k)); st.look(to.clone().setY(to.y + 1.2), 4.2, 2);
      judge.lookAt(p.g.position.x + .55, 0, .25); await st.tween(700, (k) => { judge.rotation.x = Math.sin(k * Math.PI) * .3; }); const stars = Math.max(1, Math.round(tot[i] / 20)); const s = C.emojiSprite('⭐'.repeat(stars).slice(0, 10), 1.6); s.scale.set(3, .9, 1); s.position.copy(to).setY(to.y + 2.6); sc.add(s); drum(500); await sleep(500); C.sfx.hit(); if (stars >= 4) C.sfx.fan(); p.mon.userData.hitK = 1; await sleep(700); }
    view(); await sleep(900); return rankBy(n, i => tot[i]);
  } };

// ===================== 4) Los ojos del Buda =====================
// Gran Buda (Daibutsu) de Tōdai-ji en 3D: img/fiesta/daibutsu.glb (malla hecha a partir de fotos; manos como el real)
let DBB = null;
const daibutsu = async (TH, H = 12.5) => { try { if (!TH.GLTFLoader) return null; DBB = DBB || fetch('img/fiesta/daibutsu.glb').then(r => r.ok ? r.arrayBuffer() : null).catch(() => null); const b = await DBB; if (!b) return null;
  const L = new TH.GLTFLoader(); if (TH.MeshoptDecoder) L.setMeshoptDecoder(TH.MeshoptDecoder); const gl = await new Promise((res, rej) => L.parse(b.slice(0), '', res, rej)); const m = gl.scene; m.updateMatrixWorld(true);
  const pts = [], v = new TH.Vector3(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9;
  m.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; const mt = o.material; if (mt) { mt.metalness = .45; mt.roughness = .42; if (mt.color) mt.color.multiplyScalar(1.15); }
    const p = o.geometry.attributes.position; for (let k = 0; k < p.count; k++) { v.set(p.getX(k), p.getY(k), p.getZ(k)).applyMatrix4(o.matrixWorld); pts.push(v.x, v.y, v.z); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); z0 = Math.min(z0, v.z); } });
  // ojos medidos sobre el modelo (tools/buda-ojos.html): la cara no está centrada en la caja (las manos la corren), por eso cada ojo tiene su x
  const h = y1 - y0, sc = H / h, eyeY = y1 - .173 * h, xc = (x0 + x1) / 2, EX = [-.042, .0565];
  const eyeZ = (ex, r = .008) => { let z = -1e9; for (let k = 0; k < pts.length; k += 3) { const ddx = pts[k] - ex, ddy = pts[k + 1] - eyeY; if (ddx * ddx + ddy * ddy < r * r * h * h) z = Math.max(z, pts[k + 2]); } return z; };
  const g = new TH.Group(); m.position.set(-xc, -y0, 0); g.add(m); g.scale.setScalar(sc);
  // cada ojo gira con la curva de la cara (el lado de afuera se va hacia atrás) y sus puntas bajan un poco hacia la nariz
  const eye = EX.map(f => { const ex = xc + f * h; return new TH.Vector3(f * h, eyeY - y0, eyeZ(ex) + .003 * h); });
  const eyeRy = EX.map(f => { const ex = xc + f * h, d = .022 * h; return Math.max(-.6, Math.min(.6, Math.atan((eyeZ(ex - d) - eyeZ(ex + d)) / (2 * d)))); });
  return { g, sc, eye, eyeRy, eyeRz: [-.05, .05], eyeW: .05 * h, back: z0, top: h }; } catch (e) { console.warn('daibutsu', e); return null; } };
MINI.buda = { get noDress() { return localStorage.kFzPrem !== '0' && !!G.FZ_FX2; }, n: 'Los Ojos del Gran Buda', e: '🦊', d: 'Este es el Gran Buda (Daibutsu) del templo Tōdai-ji, en Nara, Japón, ¡donde fuimos en familia! Es de bronce, mide casi 15 metros sentado y está ahí desde el año 752, dentro del Daibutsuden, uno de los edificios de madera más grandes del mundo, junto al parque de los venados. Su mano derecha levantada dice «no tengas miedo» y la izquierda, con la palma hacia arriba, ofrece ayuda. Camina al torii mientras el Buda tiene los ojos cerrados y toca varias veces el botón de frenar para detenerte a tiempo. Antes de abrirlos suena la campana… a veces con calma y a veces muy rápido. Si te mueves cuando abre los ojos, ¡los zorros guardianes te vuelven piedra un momento y te regresan unos pasos! Gana quien llegue primero al torii.', how: () => 'Pulsa Avanza para caminar · Dos toques en Frena para parar',
  run: async (S0) => {
    const C = X(), TH = T(), st = S0.st, sc = st.newScene('#ffb27a', '#ffd9b8', '#fff2e2'); st.setScene(sc); const n = S0.pl.length, W = 2.4, GOAL = 46;
    G.FZ_PAIS && G.FZ_PAIS(st, sc, 'dorada', { c: [0, -40], birds: true, r: 210, land: [{ k: 'pagoda', a: -24, r: 70 }] });
    floor(sc, 0x6f9a4a, 160); const path = mesh(new TH.PlaneGeometry(n * W + 1, GOAL + 14), (G.FZ_DRESS && G.FZ_DRESS.floorMat(0xa8a49a, 40)) || M(0xbfb4a0, { roughness: 1 }), 0, .01, -GOAL / 2 + 2); path.rotation.x = -Math.PI / 2; sc.add(path);
    const premB = localStorage.kFzPrem !== '0';
    if (premB) { // sandō de losas de piedra (ishidatami) con juntas de musgo y orillas de grava blanca
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 1024; const x = cv.getContext('2d'); x.fillStyle = '#56603e'; x.fillRect(0, 0, 512, 1024); let y = 0;
      while (y < 1024) { const h = rnd(70, 120); let xx = -rnd(0, 80); while (xx < 512) { const w = rnd(90, 170), v = rnd(150, 190) | 0; x.fillStyle = `rgb(${v},${v - 6},${v - 18})`; x.beginPath(); x.roundRect ? x.roundRect(xx + 4, y + 4, w - 8, h - 8, 10) : x.rect(xx + 4, y + 4, w - 8, h - 8); x.fill();
          for (let k = 0; k < 14; k++) { x.fillStyle = `rgba(${rnd(60, 110) | 0},${rnd(60, 100) | 0},${rnd(50, 80) | 0},${rnd(.06, .16)})`; x.beginPath(); x.arc(xx + rnd(8, w - 8), y + rnd(8, h - 8), rnd(3, 14), 0, 7); x.fill(); } xx += w; } y += h; }
      const tx = new TH.CanvasTexture(cv); tx.wrapS = tx.wrapT = TH.RepeatWrapping ?? 1000; tx.repeat.set(Math.max(1, (n * W + 1) / 5), (GOAL + 14) / 10); path.material = M(0xffffff, { map: tx, bumpMap: tx, bumpScale: .04, roughness: .9 });
      const gcv = document.createElement('canvas'); gcv.width = gcv.height = 256; const gx = gcv.getContext('2d'); gx.fillStyle = '#d9d4c6'; gx.fillRect(0, 0, 256, 256); for (let k = 0; k < 2600; k++) { const v = rnd(170, 245) | 0; gx.fillStyle = `rgb(${v},${v - 4},${v - 12})`; gx.beginPath(); gx.arc(rnd(0, 256), rnd(0, 256), rnd(1, 3), 0, 7); gx.fill(); }
      const gt = new TH.CanvasTexture(gcv); gt.wrapS = gt.wrapT = TH.RepeatWrapping ?? 1000; gt.repeat.set(1, (GOAL + 14) / 2);
      [-1, 1].forEach(sd => { const gr = mesh(new TH.PlaneGeometry(2, GOAL + 14), M(0xffffff, { map: gt, bumpMap: gt, bumpScale: .03, roughness: 1 }), sd * (n * W / 2 + 1.5), .012, -GOAL / 2 + 2); gr.rotation.x = -Math.PI / 2; sc.add(gr);
        const cb = mesh(new TH.BoxGeometry(.18, .14, GOAL + 14), M(0x7d7a72, { roughness: .95 }), sd * (n * W / 2 + .55), .07, -GOAL / 2 + 2); sc.add(cb); }); }
    // El sandō de otoño usa los mismos avisos que el indicador del Buda.
    // Dos materiales compartidos cambian de color sin crear luces en la escena.
    let senal, reflejo;
    if (premB && G.FZ_FX2) {
      const FX = G.FZ_FX2, jardin = FX.B(), templo = FX.B();
      const serie = (geo, material, cantidad, ajustar) => {
        const m = new TH.InstancedMesh(geo, material, cantidad);
        const o = new TH.Object3D();
        for (let i=0; i<cantidad; i++) {
          ajustar(o,i); o.updateMatrix(); m.setMatrixAt(i,o.matrix);
        }
        sc.add(m);
        if (sc.userData.kUp) sc.userData.kUp.add(m);
      };
      const linterna = FX.B();
      const gris = 0x948b83, sombra = 0x4b4450, cobre = 0xb58a58;
      linterna.add('tcyl',0,.12,0,1,.24,1,sombra)
        .add('cyl',0,.28,0,.68,.09,.68,gris)
        .add('tcyl',0,.82,0,.33,1.15,.33,gris)
        .add('cyl',0,.52,0,.42,.075,.42,cobre)
        .add('cyl',0,1.27,0,.41,.11,.41,sombra)
        .add('tcyl',0,1.38,0,.76,.16,.76,gris)
        .add('cyl',0,1.46,0,.67,.038,.67,cobre);
      for (const x of [-.225,.225]) for (const z of [-.225,.225])
        linterna.add('box',x,1.7,z,.078,.5,.078,sombra);
      linterna.add('cyl',0,1.94,0,1.13,.08,1.13,sombra)
        .add('cone',0,2.14,0,1.22,.39,1.22,gris)
        .add('cyl',0,2.29,0,.34,.1,.34,sombra)
        .add('sph',0,2.42,0,.22,.26,.22,cobre);
      const punto = (o,i,h) => o.position.set((i%2 ? 1 : -1)*(n*W/2+1.48), h, 1-Math.floor(i/2)*5.6);
      serie(linterna.geometry(), M(0xffffff,{vertexColors:true}),18,(o,i) => punto(o,i,0));
      senal = new TH.MeshBasicMaterial({color:0xffe6a8});
      serie(new TH.BoxGeometry(.45,.44,.45),senal,18,(o,i) => punto(o,i,1.7));
      const luz = C.canvasTex(64,64,g => {
        const f = g.createRadialGradient(32,32,2,32,32,32);
        f.addColorStop(0,'#fff'); f.addColorStop(1,'#ffffff00');
        g.fillStyle = f; g.fillRect(0,0,64,64);
      });
      reflejo = new TH.MeshBasicMaterial({map:luz,transparent:true,depthWrite:false,opacity:.55});
      serie(new TH.PlaneGeometry(1.7,1.7),reflejo,18,(o,i) => punto(o,i,1.7).z += .32);
      const contacto = new TH.MeshBasicMaterial({color:0x361434,map:luz,transparent:true,depthWrite:false,opacity:.56});
      serie(new TH.PlaneGeometry(2.8,2.4),contacto,18,(o,i) => { punto(o,i,.022); o.rotation.x=-Math.PI/2; });
      for (const lado of [-1,1]) {
        // Los corredores laterales enmarcan la estatua y dejan vista libre al torii.
        const x0 = 18.6*lado, z0 = -GOAL-15;
        templo.add('box',x0,.74,z0,17,1.48,8,0x615065)
          .add('box',x0,3.45,z0-1,16.5,4.1,1.4,0xf7d595);
        for (let j=-4; j<=4; j++) {
          const x = x0+1.9*j;
          templo.add('cyl',x,3.55,z0+2,.46,4.5,.46,0xb02b1d)
            .add('box',x,5.48,z0+2,.91,.42,.81,0xf59836);
        }
        templo.add('box',x0,5.72,z0+2,17.2,.26,1.4,0x64273a);
        FX.roof(templo,x0,5.86,z0,18.3,10,2.2,{ col:0x24334e,t1:.75,lift:.78,tile:.35 });
        // Arces de varios pisos y pequeñas islas de musgo a ambos lados.
        for (let j=0; j<15; j++) {
          const x = lado*(n*W/2+5.4+2.9*(j%2)), z = 4-3.72*j;
          const h = 3.1+1.2*Math.cos(j*1.6+lado)+1.15*(j%2);
          const pal = [[0x9d2931,0xde3426,0xff7238],[0xb44625,0xf57c1d,0xffc739],
            [0x244535,0x357350,0x78a744]][(j+lado+3)%3];
          jardin.seg([x,0,z],[x+.34*lado,h,z],.28,.2,0x58302d);
          for (let k=0; k<6; k++) {
            const a = k*2.4+j, r = k===5 ? 0 : 1.33;
            const px=x+r*Math.cos(a), pz=z+r*Math.sin(a), py=h-.5+.39*k;
            jardin.seg([x+.2*lado,h*.46,z],[px,py,pz],.125,.07,0x65382e);
            jardin.add('sph',px,py,pz,3.28,1.54,3,pal[Math.floor(k/2)],a)
              .add('ico',px+.35,py+.54,pz,2.2,.74,1.98,pal[2],a);
          }
          jardin.add('ico',x,.05,z,4.8,1.08,4.35,0x4b742e);
        }
        for (let j=0; j<60; j++) {
          const x=lado*(n*W/2+2.88), z = 4-j;
          jardin.add('ico',x,.16,z,1.28,.46+.45*Math.cos(j*.71)**2,1.6,j%2 ? 0x698c36 : 0x9ca43b);
          if (j%5 === 0) jardin.add('ico',x+lado*.55,.33,z,1.4,1.4,1.43,0x726670);
          for(let k=0; k<3; k++) jardin.add('ico',x-lado*(.95+.88*Math.sin(j*3+k)**2),.028,z+.3*k,.19,.05,.12,
            [0xffbf29,0xe54b24,0xb93121][k],j+k);
        }
      }
      const galerias = templo.mesh({cast:false});
      galerias.scale.y = 1.46;
      sc.add(galerias,jardin.mesh({ao:true,ao0:.84,cast:false,m:{emissive:0x291125}}));
    } else {
      for (let k = 0; k < 18; k++) {
        const farol = G.FZ_PARTS.lanternStone(1);
        farol.position.set((k % 2 ? 1 : -1) * (n * W / 2 + 1.4), 0, -k * 3);
        sc.add(farol);
      }
    }
    // Las columnas flanquean incluso los carriles exteriores.
    const gate = G.FZ_PARTS.torii(2.1, 0xe03a2a), hw = n * W / 2 + .3;
    const ancho = hw / Math.abs(gate.children[0].position.x);
    gate.children.forEach(o => {
      if (o.position.x) o.position.x = Math.sign(o.position.x) * hw;
      else o.scale.x = ancho;
    });
    gate.position.set(0, 0, -GOAL); sc.add(gate); const fin = mesh(new TH.PlaneGeometry(n * W, .5), new TH.MeshBasicMaterial({ color: 0xffd45a }), 0, .02, -GOAL); fin.rotation.x = -Math.PI / 2; sc.add(fin);
    if (localStorage.kFzPrem !== '0') { // meta: umbral de piedra con filo dorado y shimenawa con shide entre los pilares del torii
      fin.visible = false; const sw = n * W + 1.2; sc.add(mesh(new TH.BoxGeometry(sw, .16, .7), M(0x8d8a84, { roughness: .95 }), 0, .08, -GOAL)); [-.36, .36].forEach(dz => sc.add(mesh(new TH.BoxGeometry(sw, .05, .05), M(0xd8a93a, { metalness: .85, roughness: .3, emissive: 0x5a3a00, emissiveIntensity: .4 }), 0, .17, -GOAL + dz)));
      const ry = 3.35, rope = mesh(new TH.CylinderGeometry(.13, .13, hw * 2, 12), M(0xe3cf8a, { roughness: .9 }), 0, ry, -GOAL); rope.rotation.z = Math.PI / 2; sc.add(rope);
      const tw = mesh(new TH.CylinderGeometry(.07, .07, hw * 2, 8), M(0xcbb36a, { roughness: .9 }), 0, ry + .06, -GOAL + .05); tw.rotation.z = Math.PI / 2; sc.add(tw);
      for (let k = 0; k < 5; k++) { const x = (k - 2) * hw * .42, sd = new TH.Group(); sd.position.set(x, ry - .12, -GOAL + .08); sc.add(sd); for (let j = 0; j < 4; j++) sd.add(mesh(new TH.BoxGeometry(.2, .2, .01), M(0xfdfbf4, { roughness: .7 }), j % 2 ? .08 : -.08, -j * .19, 0)); } }
    // el Buda gigante
    const bud = new TH.Group(); bud.position.set(0, 0, -GOAL - 14); sc.add(bud); const bronze = M(0x8a7a4a, { metalness: .5, roughness: .45 });
    const base = mesh(new TH.CylinderGeometry(6, 6.5, 1.5, 32), M(0x9c978c), 0, .75, 0); bud.add(base); const lotus = mesh(new TH.CylinderGeometry(5, 5.5, 1.2, 16), M(0xb08a5a, { flatShading: true }), 0, 2, 0); bud.add(lotus);
    const body = mesh(new TH.SphereGeometry(4, 28, 20), bronze, 0, 5.8, 0); body.scale.set(1.15, 1.05, .8); bud.add(body); const legs = mesh(new TH.SphereGeometry(4.2, 24, 12), bronze, 0, 3.2, .8); legs.scale.set(1.3, .45, .9); bud.add(legs);
    const head = new TH.Group(); head.position.set(0, 11, .3); bud.add(head); head.add(mesh(new TH.SphereGeometry(2.3, 28, 20), bronze)); for (let k = 0; k < 26; k++) { const a = rnd(0, 6.28), b = rnd(.1, 1.1); head.add(mesh(new TH.SphereGeometry(.32, 8, 6), bronze, Math.cos(a) * Math.sin(b) * 2.2, Math.cos(b) * 2.2, Math.sin(a) * Math.sin(b) * 2.2)); }
    head.add(mesh(new TH.SphereGeometry(.9, 14, 10), bronze, 0, 2.3, 0)); [-1, 1].forEach(x => { const e = mesh(new TH.SphereGeometry(.45, 10, 8), bronze, x * 2.3, -.4, 0); e.scale.set(.5, 2, .8); head.add(e); });
    const eyeTex = (open) => C.canvasTex(256, 96, (g) => { g.clearRect(0, 0, 256, 96); if (open) { g.fillStyle = '#fff8dc'; g.beginPath(); g.ellipse(128, 48, 110, 36, 0, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(128, 48, 26, 0, 7); g.fill(); g.fillStyle = '#ffd45a'; g.beginPath(); g.arc(120, 40, 8, 0, 7); g.fill(); } else { g.strokeStyle = '#2b2414'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.arc(128, 10, 100, .55, Math.PI - .55); g.stroke(); } });
    const tClosed = eyeTex(false), tOpen = eyeTex(true), eyes = [-1, 1].map(x => { const e = new TH.Mesh(new TH.PlaneGeometry(1.1, .42), new TH.MeshBasicMaterial({ map: tClosed, transparent: true })); e.position.set(x * .8, .25, 2.22); head.add(e); return e; });
    const urna = mesh(new TH.SphereGeometry(.12, 8, 6), M(0xffd45a, { emissive: 0xffaa00, emissiveIntensity: .3 }), 0, .9, 2.2); head.add(urna);
    const glow = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffd45a, transparent: true, opacity: 0, depthWrite: false, blending: TH.AdditiveBlending })); glow.scale.setScalar(9); glow.position.set(0, 11, 3); bud.add(glow);
    const DB = await daibutsu(TH, 17); if (DB) { [lotus, body, legs, head].forEach(o => o.visible = false); base.scale.set(1.3, 1, 1.3); DB.g.position.y = 1.5; bud.add(DB.g);
      // Recuperar los rasgos del bronce a contraluz, sin luces adicionales.
      if (premB) DB.g.traverse(o => {
        if (o.isMesh && o.material?.emissive) {
          o.material.emissive.set(0x3b2218); o.material.emissiveIntensity = .6;
          o.material.metalness = .32; o.material.roughness = .53;
        }
      });
      eyes.forEach((e, k) => { e.geometry = new TH.PlaneGeometry(DB.eyeW, DB.eyeW * .4); e.position.copy(DB.eye[k]); e.rotation.set(0, DB.eyeRy[k], DB.eyeRz[k]); e.material.polygonOffset = true; e.material.polygonOffsetFactor = -2; e.visible = false; DB.g.children[0].parent.add(e); });
      const eH = 1.5 + DB.eye[0].y * DB.sc; glow.position.set(0, eH, DB.eye[0].z * DB.sc + 1); urna.visible = false;
      // halo dorado (kōhai) con budas pequeños, como el del Daibutsuden
      const gold = M(0xd9a93a, { metalness: .55, roughness: .35, emissive: 0x5a3a00, emissiveIntensity: .35 }), hz = DB.back * DB.sc - .6, hc = eH + .6, halo = new TH.Group(); halo.position.set(0, hc, hz); halo.scale.setScalar(DB.sc * DB.top / 12.5); bud.add(halo);
      const disc = new TH.Mesh(new TH.CircleGeometry(5.4, 48), M(0xb88a2a, { metalness: .5, roughness: .45, emissive: 0x3a2400, emissiveIntensity: .3 })); halo.add(disc);
      [[2.6, .16], [4.1, .14], [5.4, .3], [7.6, .22]].forEach(([r, t]) => { const tr = new TH.Mesh(new TH.TorusGeometry(r, t, 8, 72), gold); tr.position.z = .08; halo.add(tr); });
      for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2, ry = new TH.Mesh(new TH.BoxGeometry(.13, 2.3, .12), gold); ry.position.set(Math.sin(a) * 6.5, Math.cos(a) * 6.5, .05); ry.rotation.z = -a; halo.add(ry);
        const fl = new TH.Mesh(new TH.ConeGeometry(.32, 1, 6), gold); fl.position.set(Math.sin(a + .11) * 8.1, Math.cos(a + .11) * 8.1, .05); fl.rotation.z = -a - .11; halo.add(fl); }
      for (let k = 0; k < 16; k++) { const a = (k + .5) / 16 * Math.PI * 2, kb = new TH.Group(); kb.position.set(Math.sin(a) * 6.5, Math.cos(a) * 6.5, .35); halo.add(kb);
        const lo = new TH.Mesh(new TH.CylinderGeometry(.42, .3, .2, 12), gold); lo.rotation.x = Math.PI / 2; kb.add(lo); const bo = new TH.Mesh(new TH.SphereGeometry(.34, 12, 10), gold); bo.scale.set(1, 1.05, .6); bo.position.set(0, .22, .12); kb.add(bo);
        const hd = new TH.Mesh(new TH.SphereGeometry(.17, 10, 8), gold); hd.position.set(0, .62, .14); kb.add(hd); const ar = new TH.Mesh(new TH.TorusGeometry(.38, .04, 6, 20), gold); ar.position.set(0, .5, .05); kb.add(ar); }
      const pil = M(0x8a2a1a, { roughness: .8 }); [-1, 1].forEach(x => { const c = new TH.Mesh(new TH.CylinderGeometry(.8, .85, 20, 20), pil); c.scale.set(1.3, 1.3, 1.3); c.position.set(x * 13, 13, hz + 1); c.castShadow = true; bud.add(c); }); }
    const foxes = [-1, 1].map(x => { const f = G.FZ_PARTS.fox(2.2); f.position.set(x * 7.5, 0, -GOAL + 2); f.rotation.y = x * .4; sc.add(f); const eg = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0x55c8ff, transparent: true, opacity: 0, depthWrite: false, blending: TH.AdditiveBlending })); eg.scale.setScalar(2.2); eg.position.set(0, 3, .4); f.add(eg); return { f, eg }; });
    const P = [];
    for (let i = 0; i < n; i++) {
      const mon = await C.makeMon(S0.pl[i].c, 1.42), cpu = G.FZ_CPU(S0.pl[i]);
      mon.position.set(laneX(i, n, W), 0, 2);
      mon.rotation.y = Math.PI;
      mon.userData.noFace = true; // al parar se sigue mirando al Buda
      mon.userData.tagY = 1.68;
      sc.add(mon);
      const aro = new TH.Mesh(new TH.RingGeometry(.54, .69, 36), new TH.MeshBasicMaterial({ color: C.COLS[i], transparent: true, depthWrite: false, opacity: .84 }));
      aro.rotation.x = -Math.PI / 2;
      aro.position.set(mon.position.x, .04, 2);
      sc.add(aro);
      P.push({ mon, aro, z: 2, v: 0, done: null, cpu, acc: 0, stone: 0, brk: 0,
        ritmo: G.FZ_K(cpu, 'f', rnd(3.6, 4.45)), react: G.FZ_K(cpu, 'b', rnd(.3, .52)) });
    }
    // El corredor más cercano fija el borde inferior. Reservar una franja para los
    // mandos y abrir el encuadre en vertical sin inclinar la cámara al frenar.
    const foco = new TH.Vector3();
    let fondo = 2, estrecho;
    function encuadre(dt) {
      const movil = innerWidth < 630;
      if (estrecho !== movil) {
        estrecho = movil;
        eyeBox.style.left = movil ? '50%' : 'auto';
        eyeBox.style.right = movil ? 'auto' : 'calc(env(safe-area-inset-right) + 14px)';
        eyeBox.style.top = movil ? 'calc(env(safe-area-inset-top) + 158px)' : 'calc(env(safe-area-inset-top) + 66px)';
        eyeBox.style.transform = movil ? 'translateX(-50%)' : 'none';
      }
      let ultimo = -GOAL;
      for (const p of P) ultimo = Math.max(ultimo, p.z);
      fondo += (ultimo - fondo) * (1 - Math.exp(-dt * 8));
      const f = Math.tan(st.cam.fov * Math.PI / 360);
      const lado = innerWidth >= 630 && innerWidth < 960 && innerHeight <= 740 ? 10.9 : 9.8;
      const d = Math.max(lado, (n * W * .5 + .65) / (f * st.cam.aspect));
      const margen = Math.max(.235, Math.min(.35, (Math.min(innerWidth, innerHeight) <= 500 ? 127 : 158) / innerHeight));
      const ang = Math.atan(.32) - Math.atan((1 - 2 * margen) * f);
      const alto = d * Math.tan(ang);
      foco.set(0, d * .32 - alto, Math.max(fondo, ultimo - .25));
      st.look(foco, d / (st.portrait ? 1.3 : 1), alto / (st.portrait ? 1.25 : 1));
      st.camP.copy(st.camT); // el seguimiento anterior ya interpola según dt
    }
    const tap = i => {
      const p = P[i];
      if (p.stone > 0 || p.done != null) return;
      p.v = Math.min(7.5, p.v + 1.35);
    };
    // Dos pulsaciones bastan incluso a máxima velocidad.
    const brake = i => {
      const p = P[i];
      if (p.stone > 0 || p.done != null || !p.v) return;
      const v0 = p.v;
      // En el aviso dorado basta un pisotón. Fuera de él se puede dosificar el freno.
      p.v *= state === 'warn' || (state === 'closed' && dur - stT <= .135) ? 0 : .25;
      if (p.v < .5) p.v = 0;
      p.brk = .32;
      C.tone(260 + v0 * 30, 0, .07, 'triangle', .06);
      if (v0 > 1.2) st.burst(p.mon.position.clone().setY(.2), ['#d9c9a8', '#ffffff'], 8, { spd: 1.5 });
    };
    let state = 'closed', stT = 0, dur = rnd(2.6, 3.5), warnD = 1.35, ronda = 0;
    const eyeBox = document.createElement('div');
    document.getElementById('fzov').appendChild(eyeBox);
    eyeBox.style.cssText = 'overflow:hidden;animation:none;white-space:nowrap;font:900 clamp(15px,2vw,20px)/1 system-ui;padding:4px 14px 6px 10px;gap:6px;border:2px solid #ffe497;box-shadow:0 2px 0 1px #271634,0 4px 9px #11062366';
    const aviso = document.createElement('span'), barra = document.createElement('i'), icono = document.createElement('span');
    barra.style.cssText = 'position:absolute;bottom:0;left:0;width:100%;height:5px;background:#fff39c;transform-origin:left';
    eyeBox.append(icono, aviso, barra);
    const indicar = fase => {
      eyeBox.className = 'fz-eyes ' + fase;
      const alerta = fase === 'warn', alto = fase === 'open';
      if (senal) {
        senal.color.set(alto ? 0xff2242 : alerta ? 0xff9520 : 0x32e9ae);
        reflejo.color.copy(senal.color);
        reflejo.opacity = alerta ? .58 : alto ? .46 : .25;
      }
      eyeBox.style.background = alerta ? 'linear-gradient(#b74907,#77280b)' : alto ? 'linear-gradient(#bf2350,#74102a)' : 'linear-gradient(#138270,#054b48)';
      icono.innerHTML = '<svg style="display:block;width:1.28em;height:1.28em" viewBox="0 0 24 24" stroke="#fff9d7" fill="none" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        (alto ? '<path d="M2 12Q12 -2 22 12Q12 26 2 12Z"/><circle cx="12" cy="12" r="2.4"/>' : alerta ? '<path d="M4 13a8 8 0 0 1 16 0v1l2 3H2l2-3ZM12 3v2M10 20h4"/>' : '<path d="M2 9Q12 20 22 9M4 11l-2 3m10 1v3m8-7 2 3"/>') + '</svg>';
      aviso.textContent = alerta ? '¡Frena!' : alto ? '¡Quieto!' : '¡Avanza!';
      barra.hidden = !alerta;
      barra.style.transform = 'scaleX(1)';
    };
    encuadre(0);
    indicar('closed');
    const setEyes = o => {
      eyes.forEach(e => { e.material.map = o ? tOpen : tClosed; e.scale.setScalar(o ? (DB ? 1.15 : 1.5) : 1); if (DB) e.visible = o; });
      indicar(o ? 'open' : 'closed');
    };
    let activo = false;
    const off = pads2(S0.pl, (i, s) => activo && (s ? tap(i) : brake(i)), ['Frena', 'Avanza']);
    // El segundo control se gira 180° en fiesta-edges. Dejar un hueco
    // entre sus botones para ver los ojos del Buda durante el aviso.
    const estilo = document.createElement('style');
    estilo.textContent = `
      #fzov .fz-pad2.fz-buda {width:max-content;gap:clamp(10px,3vw,26px);padding:9px clamp(9px,2vw,14px) 14px;justify-content:center}
      #fzov .fz-pad2.fz-buda img {border-radius:50%;box-shadow:0 0 0 3px var(--c)}
      #fzov .fz-pad2.fz-buda button {font-size:clamp(15px,2vw,19px);letter-spacing:-.04em;width:clamp(72px,16vw,88px);height:clamp(72px,16vw,88px)}
      @media (min-width:630px) {
        #fzov .fz-e-t .fz-pad2.fz-buda {background:none;box-shadow:none;border-color:transparent;gap:clamp(136px,18vw,220px)}
        #fzov .fz-e-t .fz-pad2.fz-buda img {position:absolute;left:-30px;top:44px;z-index:2}
      }`;
    eyeBox.appendChild(estilo);
    const teclas = [...document.querySelectorAll('#fzov .fz-pads .fz-pad2')];
    const botones = S0.pl.map(p => p.kind === 'human' ? teclas.shift() : null);
    botones.forEach(el => {
      if (!el) return;
      el.classList.add('fz-buda');
      el.querySelectorAll('button').forEach((btn, i) => btn.style.setProperty('--bc', i ? '#078170' : '#bf380e'));
    });
    await C.countdown();
    activo = true;
    const D = 50, ck = clock(D), ids = tags(st, P.map(p => p.mon), 'sm');
    let llegaron = 0;
    await runLoop(st, (t, dt) => {
      ck.set(t);
      stT += dt;
      if (state === 'closed' && stT >= dur) {
        state = 'warn'; stT = 0;
        warnD = ronda++ === 0 ? 1.35 : rnd(.95, 1.25);
        indicar('warn');
        chime(.12);
        foxes.forEach(f => f.eg.material.opacity = .4);
        for (const p of P) { p.bk = 0; p.reaccion = p.react * rnd(.85, 1.45); }
      } else if (state === 'warn') {
        const restante = Math.max(0, 1 - stT / warnD);
        barra.style.transform = `scaleX(${restante})`;
        glow.material.opacity = .5 - .3 * restante;
        if (stT >= warnD) {
          state = 'open'; stT = 0;
          setEyes(true); glow.material.opacity = .7;
          C.tone(110, 0, 1.2, 'sine', .15); C.tone(165, 0, 1, 'sine', .07);
          foxes.forEach(f => f.eg.material.opacity = 1);
        }
      } else if (state === 'open' && stT >= 1.55) {
        state = 'closed'; stT = 0; dur = (st.edicion==='g:buda') ? (ronda%2 ? 1.3 : 4) : rnd(2, 3.6);
        setEyes(false); glow.material.opacity = 0;
        foxes.forEach(f => f.eg.material.opacity = 0);
        C.tone(590, 0, .1, 'sine', .06); C.tone(885, .08, .18, 'sine', .05);
      }
      P.forEach((p, i) => {
        if (p.done != null) return;
        if (p.stone > 0) {
          p.stone -= dt;
          if (p.stone <= 0 && p.stoned) unStone(i);
          return;
        }
        if (p.cpu) {
          if (state === 'closed' || (state === 'warn' && stT < p.reaccion)) {
            p.acc += dt * p.ritmo;
            if (p.acc >= 1) { p.acc--; tap(i); }
          } else if (p.v) {
            p.bk += dt;
            if (p.bk >= .21) { p.bk -= .21; brake(i); }
          }
        }
        // La vigilancia dura toda la fase roja, también al arrancar tarde.
        if (state === 'open' && p.v > .5) { catchP(i); return; }
        // Las pisadas cesan al frenar. El aro se cierra en la cuenta atrás,
        // y marca el instante en que es seguro volver a ponerse en marcha.
        if (state==='warn' && p.v<=.5 && !p.firme) {
          p.firme = true; p.mon.userData.mood?.('smile',.42);
          if (!p.cpu) C.tone(860,0,.09,'sine',.035);
        }
        if (state==='closed') p.firme=false;
        p.v *= Math.pow(.3, dt);
        if (p.v < .05 || state === 'open') p.v = 0;
        p.z = Math.max(-GOAL, p.z - p.v * dt);
        const suelo = .16 * Math.max(0, 1 - (p.z + GOAL) / .7);
        p.mon.position.set(laneX(i, n, W), suelo, p.z);
        // El aro se contrae al frenar. A velocidad cero confirma el apoyo.
        const radio = 1 + Math.min(.32, p.v * .045);
        const tension = state==='warn' ? Math.max(0,1-stT/warnD) : 0;
        p.aro.scale.setScalar(radio + (p.v>.5 ? .34*tension : 0));
        p.aro.position.set(p.mon.position.x, suelo + .04, p.z);
        p.mon.userData.lean = p.brk > 0 ? -.14 * p.brk / .32 : Math.min(.18, p.v * .03);
        p.brk = Math.max(0, p.brk - dt);
        if (p.z <= -GOAL) {
          p.done = t;
          p.v = p.mon.userData.lean = 0;
          p.mon.userData.noFace = false;
          p.puesto = 1 + P.filter(q => q.done != null && q.done < t).length;
          llegaron++;
          C.sfx.fan();
          st.confetti(p.mon.position.clone().setY(2), 40);
        }
      });
      encuadre(dt);
      P.forEach((p, i) => {
        const peligro = state === 'warn' && p.v > .5;
        // La flor de loto confirma el frenado antes de abrirse los ojos.
        if (p.enPeligro && !peligro && state==='warn' && !p.stoned) G.FZ_HUELLA?.(st,i,p.mon,'M-15 6Q-10-1-12-9L-3-4L0-14L3-4L12-9Q10-1 15 6Q0 14-15 6Z','#39d1b8',4,2.18,.32,0);
        p.enPeligro = peligro;
        const indicacion = p.done != null ? p.puesto + '.º' : p.stone > 0 ? '−' + p.perdida :
          peligro ? '¡Frena!' : state === 'warn' ? '¡A salvo!' :
          state === 'open' ? 'Quieto' : Math.ceil(GOAL+p.z) + ' m';
        ids.guia?.(i,state==='warn' && p.done==null ? stT/warnD : null,0,1,peligro);
        if (p.indicacion === indicacion) return;
        p.indicacion = indicacion; ids.set(i, indicacion);
        st.grada?.fase(i,p.done!=null?'triunfo':p.stone>0?'pena':peligro?'susto':state==='warn'?'alegria':'atento');
        if (botones[i]) botones[i].querySelectorAll('button').forEach((btn, j) => {
          const activo = p.done == null && p.stone <= 0 && (j ? state === 'closed' : peligro);
          btn.style.outline = activo ? '4px solid #ffed8d' : '';
        });
      });
      ids.place();
      return t >= D || llegaron === n;
    });
    function catchP(i) {
      const p = P[i];
      p.perdida = Math.min(5, Math.ceil(2 - p.z));
      p.stone = 1.4; p.stoned = true; p.v = p.brk = p.mon.userData.lean = 0;
      C.sfx.bump();
      const fx = foxes[i % 2].f.position.clone().setY(3), to = p.mon.position.clone().setY(1);
      const b = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0x55c8ff, transparent: true, depthWrite: false, blending: TH.AdditiveBlending }));
      b.scale.setScalar(1.4); sc.add(b);
      st.tween(380, k => b.position.lerpVectors(fx, to, k).setY(3 - 2 * k + Math.sin(k * Math.PI) * 3)).then(() => {
        sc.remove(b); b.material.dispose();
        if (!activo || !p.stoned) return;
        p.mon.traverse(o => { if (o.isMesh && o.material) o.userData.mat0 = o.material; });
        toStone(p.mon); p.mon.userData.amp = 0;
        st.burst(to, ['#55c8ff', '#ffffff'], 20, { spd: 4 });
        C.tone(300, 0, .4, 'triangle', .07, 80);
      });
    }
    function restaurar(p) {
      p.stoned = false;
      p.mon.traverse(o => {
        if (!o.isMesh || !o.userData.mat0) return;
        o.material.dispose();
        o.material = o.userData.mat0; o.userData.mat0 = null;
      });
      p.mon.userData.amp = 1;
    }
    function unStone(i) {
      const p = P[i], z0 = p.z, z1 = Math.min(2, z0 + 5);
      restaurar(p);
      p.stone = .45;
      st.burst(p.mon.position.clone().setY(1), ['#d8d4c8', '#ffffff'], 16, { spd: 3 });
      C.tone(520, 0, .2, 'triangle', .06, 260);
      st.tween(420, k => {
        p.z = z0 + (z1 - z0) * k;
        p.mon.position.z = p.aro.position.z = p.z;
        p.mon.position.y = Math.sin(k * Math.PI) * .62;
      });
    }
    activo = false;
    off(); ck.rm(); ids.rm(); eyeBox.remove();
    P.forEach(p => { if (p.stoned) restaurar(p); p.mon.userData.noFace = false; });
    const orden = rankBy(n, i => P[i].done != null ? -P[i].done : -D - 1 - Math.max(0, P[i].z + GOAL));
    const inclinacion = P.map(p => p.mon.userData.lean || 0);
    return remate(st,P,orden,1100,{ gesto:'propio', elevacion:.26,
      festejo:llegaron>0, recoger(k) {
        P.forEach((p,i) => { p.mon.userData.lean = inclinacion[i]*(1-k); });
      }
    });
  } };
// Compás de acción para los controles de un toque. Los intervalos son del
// juego, sin temporizadores paralelos. Cada control desaparece con sus pads.
G.FZ_COMPAS = jugadores => {
  const pads = [...document.querySelectorAll('#fzov .fz-pads .fz-pad.tap')];
  const tonos = { espera: '#a4e7ff', toca: '#ffdb58', acierto: '#72ffd4', aviso: '#ffac92' };
  let k = 0;
  const controles = jugadores.map(p => {
    if (p.kind !== 'human') return;
    const el = pads[k++], titulo = el && el.querySelector(':scope > b');
    if (!titulo || titulo.childElementCount) return;
    const foto = el.querySelector(':scope > img:not(.fz-gl)');
    if (foto && p.c.pj && G.FZK.pjCut) {
      const original = foto.src;
      foto.onerror = () => { foto.onerror = null; foto.src = original; };
      foto.src = G.FZK.pjCut(p.c.pj);
      foto.style.objectFit = 'contain';
    }
    el.insertAdjacentHTML('afterbegin', `<svg aria-hidden="true" viewBox="0 0 100 100" style="position:absolute;inset:2%;width:96%;height:96%;pointer-events:none" fill="none">
      <circle cx="50" cy="50" r="43" stroke="#180f35" opacity=".65" stroke-width="8"/>
      <circle cx="50" cy="50" r="43" stroke="var(--compas)" stroke-width="5" stroke-linecap="round" transform="rotate(-90 50 50)" pathLength="100" stroke-dasharray="0 101"/></svg>`);
    titulo.style.cssText += ';background:#211c41;color:white;border:2px solid var(--compas,#fff);padding:3px 9px;letter-spacing:0;z-index:1';
    return { el, titulo, arco: el.firstElementChild.lastElementChild };
  });
  return (i, texto, tono, avance) => {
    const c = controles[i];
    if (!c) return;
    const paso = Math.round(Math.max(0, Math.min(1, avance)) * 40);
    if (c.paso !== paso) { c.paso = paso; c.arco.setAttribute('stroke-dasharray', (paso * 2.5) + ' 101'); }
    if (c.tono !== tono) { c.tono = tono; c.el.style.setProperty('--compas', tonos[tono]); }
    if (c.texto !== texto) { c.texto = texto; c.titulo.textContent = texto; }
  };
};
// Dos bancos escalonados al girar la pantalla. Cada puesto conserva el
// mismo índice, estado y controles. La terraza se reutiliza en cada giro.
const bancos = (st, sc, P, ancho, fondo, colocar) => {
  const TH = T(), base = new TH.Group(), centro = new TH.Vector3();
  let aspecto = 0, creada = false;
  const alto = 2.05;
  const encuadrar = () => {
    const a = st.cam.aspect;
    if (a === aspecto) return;
    aspecto = a;
    const doble = grid2(st, P.length);
    if (doble && !creada) {
      const fila = [-1,1].map(signo => ({ position: new TH.Vector3(signo*ancho/2,0,-fondo/2+.44) }));
      G.FZ_TERRACE(base, fila, { yb: alto, pad: ancho*.54, depth: fondo-.36, lamps:false });
      sc.add(base);
      creada = true;
    }
    base.visible = doble;
    P.forEach((p,i) => {
      const [x,z] = slot(st,i,P.length,ancho,fondo);
      colocar(p,x,doble && i<2 ? alto+.08 : 0,z);
    });
    const cols = doble ? 2 : P.length;
    const lim = Math.tan(st.cam.fov*Math.PI/360)*a;
    const distancia = Math.max(doble ? 9 : 8.3, (cols*ancho*.505)/lim + (doble ? fondo/2+1 : .8));
    const altura = doble ? .49 : .31;
    st.look(centro.set(0,doble ? 2.32 : 1.38,.5),distancia/(st.portrait?1.3:1),distancia*altura/(st.portrait?1.25:1));
    st.camP.copy(st.camT);
  };
  encuadrar();
  st.upd.push(encuadrar);
  return () => {
    const i = st.upd.indexOf(encuadrar);
    if (i>=0) st.upd.splice(i,1);
  };
};

// Grabados de jugada en el propio escenario. Se dibuja una sola matriz
// por prueba. La corona queda abierta para que se siga viendo el objeto
// que la activó. No hay texto ni colores de equipo que memorizar.
const grabado = (TH, trazo, esmalte, hojas) => {
  const papel=document.createElement('canvas');
  papel.width=papel.height=192;
  const c=papel.getContext('2d');
  if (!c) return null;
  c.translate(96,96);
  c.lineCap=c.lineJoin='round';
  const sello=new Path2D(trazo);
  const pincel=(ancho,color)=>{c.lineWidth=ancho;c.strokeStyle=color;c.stroke();};
  const pan=c.createLinearGradient(0,-15,0,14);
  pan.addColorStop(0,'#fffde3');pan.addColorStop(.44,'#ffdf8d');pan.addColorStop(.5,esmalte);pan.addColorStop(1,esmalte);
  for(let j=0;j<hojas;j++){
    const paso=2*Math.PI/hojas;
    c.save();
    c.rotate(j*paso);
    // Dos surcos, uno de tinta y otro de oro, con un arco por motivo.
    const a=-Math.PI/2;
    c.beginPath();
    c.arc(0,0,53,a-paso*.39,a+paso*.39);
    pincel(6,'#391844be');pincel(3,'#fff3ac');
    c.beginPath();c.arc(0,0,81,a+paso*.38,a+paso*.62);
    pincel(3,'#fff9cf');
    c.translate(0,-73);
    c.fillStyle=pan;c.fill(sello);
    c.lineWidth=5;c.strokeStyle='#381435';c.stroke(sello);
    c.lineWidth=2;c.strokeStyle='#fff9d8';c.stroke(sello);
    c.restore();
  }
  const tex=new TH.CanvasTexture(papel);
  tex.colorSpace=TH.SRGBColorSpace||'srgb';
  return tex;
};
// Una sola corona por plaza. Un evento nuevo reutiliza la suya. No se
// añaden temporizadores y el mismo barrido de la escena retira el material.
G.FZ_HUELLA = (st,i,obj,trazo,esmalte,hojas,tam,alto=0,giro=.24) => {
  const TH=T(), escena=st.s;
  if(st.dead || !escena?.isScene || st.keep?.has(escena) || !st.upd || typeof Path2D!=='function')return;
  if(!Number.isInteger(i) || i<0 || i>3 || !(obj?.isObject3D || obj?.isVector3))return;
  let matriz=escena.userData.huella;
  if(!matriz){
    const quieto=!!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const aros=[], mapa=grabado(TH,trazo,esmalte,hojas);
    // Safari puede negar un lienzo por presión de memoria. El aviso de
    // juego sigue intacto, sin reintentos de reserva en esta escena.
    matriz=escena.userData.huella={aros,mapa};
    if (!mapa) return;
    st.upd.push((_,dt)=>{
      for(const aro of aros){
        if(!aro?.visible)continue;
        const u=Math.min(1,aro.userData.t+=dt/(quieto ? .55 : .68));
        if(u>=1){aro.visible=false;continue;}
        const avance=1-(1-u)**3;
        aro.material.opacity=.95*Math.min(1,u*10,(1-u)*2.25);
        if(!quieto){
          aro.material.rotation=avance*aro.userData.giro;
          aro.scale.setScalar(aro.userData.tam*(.52+avance*.48));
        }
      }
    });
  }
  if(!matriz.mapa) return;
  let aro=matriz.aros[i];
  if(!aro){
    aro=new TH.Sprite(new TH.SpriteMaterial({map:matriz.mapa,transparent:true,depthWrite:false,fog:false}));
    escena.add(aro);matriz.aros[i]=aro;
  }
  if(obj.isObject3D)obj.getWorldPosition(aro.position);
  else aro.position.copy(obj);
  aro.position.y+=alto;
  aro.userData.t=0;aro.userData.tam=tam;aro.userData.giro=giro;
  aro.scale.setScalar(tam);aro.visible=true;
  aro.material.rotation=0;aro.material.opacity=0;
};
G.FZM = { contraplano, bancos, runLoop, clock, tags, pads2, rankBy, primeros, celebrar, remate, instante, floor, laneX, slot, camFor, grid2, drum, chime, mesh, M, toStone, rnd, ri, sleep };
})();
