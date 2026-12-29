// Historias del tablero. Solo el estado pequeño de cada cuento viaja con la partida.
(() => {
'use strict';
const G=K.games;
const vivo=s=>!s.st.dead&&G._fz()===s;
const habilitado=()=>{try{return localStorage.kFzCuentos!=='0';}catch(_){return true;}};
const activo=s=>!s.test&&s.mec&&s.pl.length>=2&&s.rounds>=5&&habilitado();
const leve=s=>s.st.ahorro||s.st.rescate||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||localStorage.kCine==='0';
const sonido=()=>G.FZ_FINAL?.snd;
const color=['#ff8569','#5ae2d6','#ffcf58'];
const nombres=['Kohi','Sui','Mugi'];
const dones=['Una chispa de fuego','Una nutria de río','Un brote de trigo'];
const ficha=(titulo,nota)=>'<span class="fz-regalo"><b>'+titulo+'</b><small>'+nota+'</small></span>';
const grabar=(s,i,id)=>G.FZ_ALBUM?.descubrir?.(s,i,id);
const situar=(s,x)=>s.pl.map((p,i)=>i).sort((i,j)=>s.pl[i].lan-s.pl[j].lan||s.pl[i].f-s.pl[j].f||i-j).find(i=>x(i))??0;
function agenda(n,bi,feria){
  // No robar el hueco de la rivalidad, la recta final ni el anuncio de los duelos.
  const libres=Array.from({length:n-2},(_,i)=>i+2).filter(i=>!feria?.[i]&&i!==n-2&&i!==n-4);
  const tomar=k=>{
    libres.sort((a,b)=>Math.abs(a-n*k)-Math.abs(b-n*k));
    return libres.shift()||0;
  };
  const musica=bi%2===0;
  const a=tomar(.39),b=tomar(.74);
  return {tambor:musica?a:b,tinta:musica?b:a};
}
const estrella=(x,y,r)=>'<path transform="translate('+x+' '+y+') scale('+r+')" fill="#fff6be" d="M0 -9Q1 -1 7 0Q1 1 0 9Q-1 1 -7 0Q-1 -1 0 -9"/>';
function paisaje(id,arte){
  let luces='',puertas='';
  for(let j=0;j<29;j++)luces+=estrella(15+(j*107)%535,9+(j*53)%129,.14+(j%5)*.095);
  for(const x of [65,490]){
    puertas+='<g transform="translate('+x+' 109)"><path d="M-46 11Q-10 4 0 -20Q19 4 46 11L26 13V69H-26V13Z" fill="#291937"/><path d="M-30 16H30M-32 26H32" stroke="#d44e48" stroke-width="6"/>';
    for(let j=-2;j<=2;j++)puertas+='<rect x="'+(j*10-3)+'" y="31" width="6" height="22" rx="2" fill="#ffad64"/>';
    puertas+='</g>';
  }
  return '<svg class="fc-ilustra" viewBox="0 0 560 226" aria-hidden="true"><defs><linearGradient id="fc-cielo" x2="0" y2="1"><stop stop-color="#13143d"/><stop offset=".57" stop-color="#493577"/><stop offset="1" stop-color="#fe9974"/></linearGradient><linearGradient id="fc-crema" x2=".7" y2="1"><stop stop-color="#fffdf3"/><stop offset=".5" stop-color="#ffedb8"/><stop offset="1" stop-color="#cc7554"/></linearGradient><radialGradient id="fc-sol"><stop stop-color="#fff5be"/><stop offset=".8" stop-color="#ffdb83"/><stop offset="1" stop-color="#ffbb6622"/></radialGradient></defs>'+
    '<rect width="560" height="226" rx="18" fill="url(#fc-cielo)"/>'+luces+
    '<circle cx="280" cy="107" r="105" fill="url(#fc-sol)" opacity=".82"/><path fill="#463065" d="M0 88L89 139L196 79L234 129L325 119L370 72L423 122L560 89V191H0Z"/>'+puertas+
    '<path d="M0 167Q154 126 260 175T560 153V210Q560 226 542 226H18Q0 226 0 210Z" fill="#191539"/><path d="M0 56Q102 88 177 25M383 25Q461 88 560 56" stroke="#120f2b" stroke-width="4" fill="none"/>'+
    [23,62,102,145,415,458,498,537].map((x,i)=>'<g transform="translate('+x+' '+(92-((i<4?i:7-i)**2)*2.8)+')"><path stroke="#302041" stroke-width="3" d="M0 -38V24"/><rect x="-12" y="-17" width="24" height="34" rx="10" fill="'+(i%2?'#f7614f':'#ffbe56')+'"/><path stroke="#592237" stroke-width="4" d="M-8 -17H8M-8 17H8"/><path stroke="#fff7ab" stroke-width="2" d="M-10 -7H10M-11 6H11"/></g>').join('')+
    '<ellipse cx="280" cy="190" rx="115" ry="14" fill="#090826" opacity=".6"/><g class="fc-'+id+'">'+arte+'</g></svg>';
}
function huevo(k,abierto){
  const oreja=k===0?'M217 80Q250 53 245 24L270 43Q303 33 298 9Q351 49 340 79Z':k===1?'M211 82A26 26 0 1 1 253 51H306A26 26 0 1 1 349 82Z':'M280 60Q201 54 207 13Q272 6 280 60Q279 7 347 14Q346 55 280 60Z';
  const cria='<path fill="'+color[k]+'" stroke="#3a1d3c" stroke-width="5" d="'+oreja+'"/><ellipse cx="280" cy="108" rx="78" ry="62" fill="'+color[k]+'" stroke="#442031" stroke-width="5"/>'+
    '<ellipse cx="280" cy="121" rx="65" ry="46" fill="#fff2c7"/>'+[-1,1].map(d=>'<g transform="translate('+(280+32*d)+' 108)"><ellipse rx="10" ry="15" fill="#271734"/><circle cx="-3" cy="-7" r="4" fill="white"/><ellipse cx="'+d*14+'" cy="18" rx="10" ry="5" fill="#ff8f89"/></g>').join('')+'<path d="M268 120Q280 139 292 120Z" fill="#d94c5b" stroke="#52233b" stroke-width="3"/>';
  return paisaje('nido',(abierto?cria:'<path d="M212 122C210 72 251 18 280 18S350 72 348 122Z" fill="url(#fc-crema)" stroke="#602944" stroke-width="5"/><path d="M240 82Q256 50 269 48" stroke="white" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M292 45L273 73L297 68L278 105" fill="none" stroke="#b77248" stroke-width="5"/>')+
    '<path d="M204 117L236 133L257 110L283 137L313 118L326 138L354 117Q358 193 280 195Q211 199 204 117Z" fill="url(#fc-crema)" stroke="#662b41" stroke-width="5"/>'+
    [0,1,2].map(i=>'<circle cx="'+(240+i*40)+'" cy="'+(158+(i%2)*11)+'" r="11" fill="'+color[i]+'" stroke="#fff4cd" stroke-width="3"/>').join('')+estrella(184,90,1.7)+estrella(369,42,1.35));
}
// Una malla de cuerpo y otra de aletas para todo el acompañante.
// Referencias fuera del guardado, también si se abandona con la cámara activa.
const montados=new WeakMap();
function montar(s){
  const st=s.st,e=s.mec.cuentos?.nido,B=G.FZ_FX2?.B;
  if(!B||!e||!s.board||!st.cam||!s.pl[e.i]?.obj||st.ahorro||st.rescate)return;
  if(montados.get(st)?.fase===e.fase)return;
  montados.get(st)?.fin();
  const H=window.THREE, g=new H.Group(),b=B(),a=B(),k=e.tipo,base=[0xff7351,0x49d9ca,0xf8b64d][k],marfil=0xffefc5;
  if(e.fase<2){
    b.add('sph',0,0,0,.85,1.1,.85,marfil).add('tor',0,-.32,0,.78,.78,.32,0xf2953e,0,Math.PI/2);
    for(let j=0;j<6;j++)b.add('sph',.39*Math.cos(j*1.047),-.08,.39*Math.sin(j*1.047),.14,.16,.14,j%2?base:0xe87549);
    if(e.fase===1)b.add('ico',0,.16,.41,.22,.26,.12,base);
  }else{
    b.add('sph',0,.05,0,1.27,1.13,1.12,base).add('sph',0,-.04,.21,1.11,.91,.87,marfil)
     .add('sph',0,-.17,.65,.13,.075,.06,0x642334).add('sph',0,-.22,.637,.078,.063,.043,0xfe7084);
    for(const d of [-1,1]){
      b.add('sph',.216*d,-.02,.61,.135,.212,.089,0x301b34).add('sph',.216*d-.02,.024,.652,.057,.074,.03,0xffffff)
       .add('sph',.34*d,-.14,.54,.145,.07,.07,0xf27a76).add('sph',.184*d,-.43,.18,.29,.17,.39,0xf78a46);
      if(k===1)b.add('sph',d*.47,.43,0,.32,.34,.22,base).add('sph',d*.47,.43,.08,.22,.24,.17,0xa7624a);
      else if(k===2)b.add('sph',d*.19,.72,0,.58,.21,.22,0x73b853,0,0,d*.54);
      else b.add('cone',d*.25,.54,0,.35,.59,.3,0xff6536,0,0,-d*.28);
    }
  }
  for(const d of [-1,1])a.add('sph',d*.59,.02,-.05,.54,.19,.32,0xfff4d7,0,0,d*.39);
  const cuerpo=b.mesh({cast:false}),alas=a.mesh({cast:false});
  g.add(cuerpo,alas);s.board.add(g);
  const lento=leve(s),p=s.pl[e.i].obj, v=new H.Vector3(),lateral=new H.Vector3();
  let reloj=0,inicio=true;
  function paso(_,dt){
    if(st.dead||st.ahorro||st.rescate||!g.parent){fin();return;}
    g.visible=st.s===s.board&&!st.render2&&p.visible&&!s.pl[e.i].out&&!p.userData.ride;
    if(!g.visible){inicio=true;return;}
    reloj+=dt||0;
    lateral.set(1,0,0).applyQuaternion(st.cam.quaternion);
    v.copy(p.position).addScaledVector(lateral,-.79);
    v.y+=(p.userData.h||1.4)*.92+.2+(lento?0:.085*Math.sin(reloj*3.7));
    if(inicio||g.position.distanceTo(v)>2.35)g.position.copy(v);
    else g.position.lerp(v,1-Math.exp(-(dt||0)*10));
    inicio=false;
    g.quaternion.copy(st.cam.quaternion);
    g.rotateZ(lento?0:Math.sin(reloj*3.1)*.08);
    g.scale.setScalar(e.fase===2?.54:.43);
    alas.scale.y=lento?1:1+.53*Math.sin(reloj*10);
  }
  function fin(){
    const i=st.upd.indexOf(paso);if(i>=0)st.upd.splice(i,1);
    s.board.remove(g);
    for(const o of [cuerpo,alas]){o.geometry.dispose();o.material.dispose();}
    montados.delete(st);
  }
  st.upd.push(paso);montados.set(st,{fase:e.fase,fin});paso(0,0);
}
function especie(p,e){
  const v=p.sx||{},a=e.base;
  // El cuidado da la ventaja inicial. Dos experiencias distintas aún pueden cambiarla.
  const puntos=[(v.mini1||0)-a[0],(v.evt||0)-a[1]+(v.short||0)-a[2],(v.blue||0)-a[3]];
  puntos[e.comida]+=1.5;
  return puntos.indexOf(Math.max(...puntos));
}
const clase='fz-encuentro fc-cuento';
async function lamina(A,arte,nombre,txt,ms=2260){
  const o=G.FZK.ovl('<div class="modal center fz-ask fzq">'+arte+'<h3>'+nombre+'</h3><p>'+txt+'</p></div>',clase);
  try { await A.sleep(ms); }finally{o.remove();}
}
async function nido(A,c){
  const s=A.S;
  if(c.nido||s.round!==1)return;
  const i=situar(s,A.human),p=s.pl[i],v=p.sx||{};
  s.who=i;
  let vistos=0;
  if(!s.pl.some(p=>p.dev))try{vistos=+localStorage.kFzNidos&7;}catch(_){}
  const coleccion=vistos?'<small class="fc-coleccion">Descubiertos · '+nombres.filter((_,j)=>vistos&(1<<j)).join(' · ')+'</small>':'';
  const k=A.human(i)?await A.ask(huevo(0,false)+coleccion+'<h3>Un huevo misterioso</h3><p>'+A.esc(p.name)+', ¿cómo lo cuidarás? Tus victorias, aventuras y casillas azules también cuentan.</p>',
    [ficha('Ascuas','Fuego'),ficha('Agua','Río'),ficha('Semillas','Bosque')],[],clase):s.bi%3;
  if(!vivo(s))return;
  c.nido={i,comida:k,tipo:k,fase:0,base:[v.mini1||0,v.evt||0,v.short||0,v.blue||0]};
  montar(s);
  sonido()?.chime?.();
}
async function nacer(A,c){
  const s=A.S,e=c.nido;if(!e||e.fase===2)return;
  const p=s.pl[e.i];
  if(s.round>=Math.min(6,s.rounds-1)){
    e.fase=2;e.tipo=especie(p,e);montar(s);
    const k=e.tipo;
    A.focus(e.i,5,6);A.act(p.obj,'cheer',1.6);sonido()?.rise?.(.78);
    grabar(s,e.i,['kohi','sui','mugi'][k]);
    await lamina(A,huevo(k,true),'¡Ha nacido '+nombres[k]+'!',dones[k]+' acompañará a '+A.esc(p.name)+' hasta el final.');
    if(!vivo(s))return;
    sonido()?.chime?.();
    // Sólo se recuerda la especie en este dispositivo, nunca la identidad familiar.
    if(!s.pl.some(p=>p.dev)&&A.human(e.i)){
      try{localStorage.kFzNidos=String(((+localStorage.kFzNidos||0)|(1<<k))&7);}catch(_){}
    }
  }else if(s.round>=3&&!e.fase){
    e.fase=1;montar(s);
    await A.banner('<b>¡Se mueve el huevo!</b><small>Ya casi sale del cascarón.</small>',1450,'gold nb');
  }
}
function tambor(){
  let tachuelas='';
  for(let n=0;n<28;n++){
    const a=n*Math.PI/14;
    tachuelas+='<circle fill="#632945" r="3.5" cx="'+(280+65*Math.cos(a))+'" cy="'+(112+65*Math.sin(a))+'"/>';
  }
  const n=arguments[0]||0;
  return paisaje('don',(n?floresDeLuz():'')+'<path d="M217 208L334 99M226 99L343 208" stroke="#903740" stroke-width="13" stroke-linecap="round"/>'+
    '<circle cx="280" cy="112" r="90" stroke="#381430" stroke-width="6" fill="#e55849"/><circle cx="280" cy="112" r="77" fill="url(#fc-crema)" stroke="#531737" stroke-width="4"/>'+tachuelas+
    [0,120,240].map(a=>'<path transform="translate(280 112) rotate('+a+')" fill="#79223e" d="M4 -49Q47 -50 48 -4Q32 -33 15 -17C-21 8 -34 -50 4 -49"/>').join('')+
    '<circle cx="280" cy="112" r="10" fill="#ed6842"/>'+[-1,1].map(d=>'<g transform="translate(280 112) scale('+d+' 1)"><g class="fc-bachi"><path d="M80 -34L132 57" stroke="#68273b" stroke-width="19" stroke-linecap="round"/><path d="M80 -34L132 57" stroke="#ffdb8a" stroke-width="12" stroke-linecap="round"/><path d="M117 31L132 57" stroke="#b73740" stroke-width="11" stroke-linecap="round"/></g></g>').join('')+ruedas(n));
}
// Una rueda por plaza. Los trazos cortos conservan el orden de los jugadores
// aunque dos toques lleguen en el mismo cuadro o la vista quede en vertical.
function ruedas(n) {
  return Array.from({length:n},(_,i)=>{
    const lado=n===2 ? (i?-1:1) : [1,-1,-1,1][i];
    const x=280+lado*148,y=n===2 ? 127 : i<2?181:36;
    return '<g class="fc-eco" style="--tinte:'+G.FZK.COLS[i]+'">'+
      '<circle cx="'+x+'" cy="'+y+'" r="19" stroke="#331235" stroke-width="4" fill="#4f2955"/>'+
      '<circle class="fc-sello" cx="'+x+'" cy="'+y+'" r="16" fill="var(--tinte)" stroke="#fff0ac" stroke-width="3"/>'+
      '<text x="'+x+'" y="'+(y+7)+'" text-anchor="middle" fill="#fffde2" font-family="system-ui" stroke-width="4" stroke="#46163f" paint-order="stroke" font-size="21" font-weight="900">'+(i+1)+'</text></g>';
  }).join('');
}
function floresDeLuz(){
  // Pétalos de dos longitudes en una sola capa por músico.
  let rayos='';
  for(let k=0;k<20;k++){
    const base=k%2?11:19,alto=base+(k%2?9:14);
    rayos+='<path transform="rotate('+k*18+')" d="M0 '+base+'q3 4 0 '+(alto-base)+'q-3 -5 0 -'+(alto-base)+'" />';
  }
  return [70,490,121,439].map((x,i)=>'<g transform="translate('+x+' '+(i<2?41:134)+')"><g class="fc-flor" fill="'+['#ffdb77','#7fffea','#ffc1e0','#a7ccff'][i]+'">'+rayos+'</g></g>').join('');
}
function acertar(marca,tiempo,plaza){
  if(Math.abs(tiempo-marca.t)>210||marca.tocados.includes(plaza))return false;
  marca.tocados.push(plaza);
  return true;
}
const patrones=[[0,1,2,3,4,5,6,7],[0,1,2,3.5,4.5,5.5,6.5,7.5],[0,1.5,2.5,3.5,4.5,5.5,7,8]];
const compas=bi=>patrones[bi%3].map(n=>({t:1800+700*n,tocados:[]}));
const nota=(aciertos,total)=>aciertos>=.8*total?2:aciertos>=.45*total?1:0;
// Un reloj para los toques, la animación y el sonido. Ningún pulso se
// reproduce antes de tiempo al pausar o cambiar de aplicación.
async function taiko(A,c){
  const s=A.S,guia=situar(s,A.human),lista=compas(s.bi);
  s.who=guia;
  if(A.human(guia)){
    const k=await A.ask(tambor()+'<h3>El festival de los tambores</h3><p>Toca tu botón al ver «¡Ahora!». Tu número se enciende. Si todos acertáis, el cielo florece. Ocho golpes y un premio común.</p>',
      [ficha('¡A tocar!','Un toque por aro'),ficha('Pasar','Volver al tablero')],[],clase);
    if(k||!vivo(s)){c.paso=true;return;}
  }
  s.who=null;
  const st=s.st,ov=st.host.closest('#fzov'),fondo=document.createElement('div');
  const n=s.pl.length,total=n*lista.length;
  fondo.className='fc-matsuri';fondo.innerHTML='<div class="fc-musica">'+tambor(n)+'<div class="fc-diana"><i></i></div></div><strong>Prepara el tambor</strong><div class="fc-notas">'+lista.map(()=>'<i></i>').join('')+'</div>';
  const nodos=[...fondo.querySelectorAll('.fc-notas i')],indicador=fondo.querySelector('strong'),aro=fondo.querySelector('.fc-diana i');
  const ruedasEco=fondo.querySelectorAll('.fc-eco'),flores=fondo.querySelectorAll('.fc-flor');
  const baquetas=fondo.querySelectorAll('.fc-bachi'), pads=[],titulos=[];
  const cuenta=document.createElement('div');
  cuenta.className='fc-grupo';fondo.prepend(cuenta);
  let plenos=0;
  const marcador=()=>{cuenta.textContent='Equipo  '+aciertos+' / '+total+'  ·  '+plenos+' '+(plenos===1?'pleno':'plenos');};
  let fase=-1,anterior=-1,aciertos=0,cancelar,raf,cerrar;
  const ultimo=s.pl.map(()=>-999);
  const cpu=s.pl.flatMap((p,i)=>A.human(i)?[]:[i]);
  let inicio;
  // Si iOS tarda en presentar un cuadro, la siguiente señal debe seguir
  // siendo visible. Todos los músicos leen el mismo reloj y el mismo límite.
  let ultimaMarca=0;
  function pulso(){
    const ahora=performance.now();
    const diferencia=ahora-inicio-ultimaMarca;
    return ultimaMarca+Math.min(85,diferencia);
  }
  const quieto=leve(s);
  marcador();
  const aviso=(i,texto,estado)=>{
    if(!titulos[i])return;
    if(titulos[i].textContent!==texto)titulos[i].textContent=texto;
    if(pads[i].dataset.compas!==estado)pads[i].dataset.compas=estado;
  };
  function tocar(i){
    const m=lista[fase];
    if(!m||inicio==null||!vivo(s)||window.kPause?.paused||m.tocados.includes(i))return;
    const ahora=pulso();
    if(ahora-ultimo[i]<260)return;
    // Limitar repeticiones sin comerse la ventana central tras un intento temprano.
    if(!acertar(m,ahora,i)){
      ultimo[i]=ahora-130;
      if(ahora<m.t-210)aviso(i,'Espera','antes');
      return;
    }
    ultimo[i]=ahora;
    ruedasEco[i].classList.add('fc-suena');
    aviso(i,'¡Bien!','bien');
    if(m.tocados.length===n){
      plenos++;
      nodos[fase].dataset.fin='pleno';
      if(!quieto)for(const flor of flores)flor.animate?.([{opacity:0,transform:'scale(.2)'},{opacity:1,transform:'scale(1.1)',offset:.45},{opacity:0,transform:'scale(1.42)'}],{duration:560});
    }
    aciertos++; marcador();
    if(m.tocados.length===1&&!quieto){
      for(const palo of baquetas)palo.animate?.([{transform:'rotate(0deg)'},{transform:'rotate(-19deg)',offset:.29},{transform:'rotate(0deg)'}],{duration:215});
    }
    nodos[fase].style.setProperty('--porcentaje',100*m.tocados.length/n+'%');
    if(A.human(i))sonido()?.ka?.();
  }
  const antes=ov.classList.contains('fz-has-top');
  try{
    ov.append(fondo);
    cerrar=G.FZK.pads(s.pl,'tap',tocar);
    const caja=ov.querySelector('.fz-pads:last-child');
    if(caja){
      caja.classList.add('fc-palillos');
      const botones=[...caja.querySelectorAll('.fz-pad')];
      let j=0;
      for(let i=0;i<n;i++)if(A.human(i)){
        const boton=botones[j++];
        if(!boton)continue;
        pads[i]=boton;titulos[i]=boton.querySelector('b');
        if(titulos[i])titulos[i].dataset.n=(i+1)+' · ';
      }
    }
    inicio=performance.now();
    await new Promise(res=>{
      cancelar=st.finCuento=res;
      function tick(){
        if(!vivo(s)||!fondo.isConnected)return res();
        const t=pulso();
        ultimaMarca=t;inicio=performance.now()-t;
        if(fase===-1||t>lista[fase].t+260){
          if(fase>=0){
            const toques=lista[fase].tocados.length;
            nodos[fase].classList.remove('fc-siguiente');
            nodos[fase].dataset.fin=toques===n?'pleno':toques?'eco':'fallo';
          }
          if(++fase===lista.length)return res();
          for(const sello of ruedasEco)sello.classList.remove('fc-suena');
          nodos[fase].classList.add('fc-siguiente');
        }
        const marca=lista[fase],dif=marca.t-t;
        if(dif<=0&&anterior!==fase){
          anterior=fase;sonido()?.taiko?.(0,.66);
          for(const i of cpu)if(Math.random()<[.62,.76,.9][s.pl[i].lvl??1])tocar(i);
        }
        const u=Math.max(0,Math.min(1,dif/480));
        aro.style.transform='scale('+(quieto?1:1+u*.52)+')';aro.style.opacity=dif>580?0:1;
        const listo=Math.abs(dif)<=210;
        fondo.classList.toggle('fc-a-tiempo',listo);
        for(let i=0;i<n;i++)if(!marca.tocados.includes(i))
          aviso(i,listo?'¡Toca!':'Espera',listo?'ya':'antes');
        const texto=(marca.tocados.length===n?'¡Todos juntos!':listo?'¡Ahora!':dif>210?'Espera':'Eco')+' · '+(fase+1)+' / 8';
        if(texto!==indicador.textContent)indicador.textContent=texto;
        raf=requestAnimationFrame(tick);
      }
      tick();
    });
  }finally{
    cancelAnimationFrame(raf);cerrar?.();fondo.remove();
    ov.classList.toggle('fz-has-top',antes);
    if(st.finCuento===cancelar)delete st.finCuento;
  }
  if(!vivo(s))return;
  const puntos=nota(aciertos,total);
  c.festival={aciertos,total,puntos,plenos};
  if(puntos)sonido()?.gong?.(0,.46);
  const pos=s.pl[guia].obj.position;
  A.focus(guia,7,9);
  s.pl.forEach((p,i)=>{if(puntos)A.addF(i,puntos);A.act(p.obj,puntos?'cheer':'bow',2);});
  grabar(s,guia,'tambor');
  if(!quieto)for(let j=0;j<=puntos;j++){
    const arriba=pos.clone();arriba.y+=2.8+j*.36;arriba.x+=[0,-1.5,1.5][j];
    st.burst(arriba,['#ffeda1',color[j],'#fff'],18+j*9,{spd:3,g:3,life:1450,size:.35});
    await A.sleep(230);
    if(!vivo(s))return;
  }
  await A.banner('<b>'+['¡Buen ensayo!','¡Al unísono!','¡El cielo se ilumina!'][puntos]+'</b><small>'+aciertos+' de '+total+' toques'+(puntos?' · +'+puntos+' por persona':' · Nadie pierde fichas')+'</small>',2450,'gold nb');
}
const pigmentos=['Bermellón','Índigo','Oro'];
const claves=['Las puertas del santuario','El cielo de medianoche','El sol sobre el agua'];
const formas=['M-29 -19Q0 -13 29 -19L28 -10H-28ZM-16 -11H-9V22H-16ZM9 -11H16V22H9ZM-25 -4H25V2H-25Z',
 'M-18 -22A28 28 0 1 0 23 14Q-21 24 -18 -22ZM9 -21L13 -10L24 -6L13 -2L9 10L5 -2L-6 -6L5 -10Z',
 'M-19 0A19 19 0 1 1 19 0A19 19 0 1 1 -19 0M-28 24H28V28H-28Z'];
function pincel(t){
  const p=['#e93b31','#304a9a','#d99324'];
  let ramas='';
  for(let j=0;j<20;j++){
    const x=26+j*27,y=146+Math.sin(j*1.7)*10;
    ramas+='<path stroke="#302d3b" stroke-width="2" d="M'+x+' '+y+'l2 -26"/><path fill="#464453" d="M'+(x-10)+' '+(y-7)+'l12 -26l9 26Z"/>';
  }
  return '<svg class="fc-ilustra" viewBox="0 0 560 226" aria-hidden="true"><rect width="560" height="226" rx="16" fill="#ffedcd"/>'+
    '<circle cx="368" cy="65" r="45" fill="'+(t.colores.includes(2)?p[2]:'#a4917e')+'"/><path d="M0 100L111 59L164 84L255 14L337 96L449 58L560 101V193H0Z" fill="#b7a896"/>'+
    '<path d="M32 135L254 13L272 112L305 67L468 180H40Z" fill="'+(t.colores.includes(1)?'#49648d':'#756b65')+'"/><path d="M178 57L255 14L298 56L267 42L261 69L226 42Z" fill="#fff6dd"/>'+ramas+
    '<path d="M0 151Q208 136 346 152T560 144V210H0Z" fill="#d9c8ac"/>'+
    '<g fill="'+(t.colores.includes(0)?p[0]:'#393142')+'" transform="translate(128 108) scale(1.8)"><path d="'+formas[0]+'"/></g>'+
    '<path d="M10 179Q160 149 301 166T549 159M43 203Q94 182 244 188T500 174" stroke="#4b3d3a" stroke-width="4" fill="none"/>'+
    [0,1,2].map(j=>'<g transform="translate('+(341+79*j)+' 167)"><circle r="35" fill="'+(t.colores.includes(j)?p[j]:'#302539')+'" stroke="#fff2c3" stroke-width="4"/><path d="'+formas[j]+'" fill="#fff7dc"/></g>').join('')+'</svg>';
}
function colorTablero(s,t){
  const el=s.st.r?.domElement;
  if(!el)return;
  const n=t?.colores?.length;
  const activo=t&&!t.fin&&n<3&&!leve(s);
  el.classList.toggle('fc-tinta',!!activo);
  if(activo)el.style.setProperty('--fc-papel',String([1,.71,.39][n]));
  else el.style.removeProperty('--fc-papel');
}
// La carta se pinta al cerrar una ronda de juego y se termina tras el
// siguiente reto. El original, sus casillas y sus precios siguen intactos.
async function sumi(A,c){
  const s=A.S,i=situar(s,A.human),t=c.sumi={i,colores:[],inicio:s.round};
  const reto=t.reto=(s.bi+s.round)%3;
  s.who=i;
  colorTablero(s,t);
  const k=A.human(i)?await A.ask(pincel(t)+'<h3>La tormenta de tinta</h3><p>'+A.esc(s.pl[i].name)+', elige el color que falta en «'+claves[reto]+'». El minijuego devolverá el color al mapa.</p>',
    pigmentos.map((v,j)=>ficha(v,['Rojo','Azul','Amarillo'][j])),[],clase):reto;
  if(!vivo(s))return;
  t.colores.push(k);t.acierto=k===reto;
  colorTablero(s,t);
  await A.banner('<b>'+pigmentos[k]+'</b><small>'+(t.acierto?'¡Acertaste! Pinta otra zona al avanzar.':'Guarda este color. Busca '+pigmentos[reto]+'.')+'</small>',1550,'gold nb');
}
function pintar(s,i){
  const t=s.mec?.cuentos?.sumi;
  if(!t||t.fin||t.colores.length!==1||!activo(s))return;
  t.colores.push(t.acierto?(t.colores[0]+1+(s.pl[i].pos%2))%3:t.reto);
  colorTablero(s,t);sonido()?.ka?.();
}
function atajo(s,p){
  // Ningún salto de peaje, evento, casilla de duelo o sello.
  const camino=[];
  if(p.out||s.nodes[p.pos]?.hub)return camino;
  let k=p.pos;
  for(let paso=0;paso<3;paso++){
    const sig=s.rev?s.prv?.[k]:s.nodes[k]?.nx;
    if(sig?.length!==1)break;
    const m=s.nodes[sig[0]];
    const j=sig[0];
    if(!m||m.cost||m.mec||m.hub||m.k!=='blue'||s.shrineAt===j||s.hojuAt===j||s.marks?.[j])break;
    if((G.FZ_MAPA?.cerrado?.(s,j)??(m.tide&&!s.tideLow))||s.pl?.some(q=>q!==p&&!q.out&&q.pos===j))break;
    if(j===p.pos||camino.includes(j))break;
    camino.push(sig[0]);k=sig[0];
  }
  return camino;
}
async function terminar(A,t){
  const s=A.S;
  t.fin=true;t.colores=[0,1,2];colorTablero(s,t);
  const p=s.pl[t.i],pasos=atajo(s,p);
  grabar(s,t.i,'tinta');sonido()?.chime?.();
  const nombre=A.esc(p.name);
  let opcion=1;
  const avance=t.acierto?2:1;
  if(A.human(t.i)){
    s.who=t.i;
    const promesa=pasos.length>=2?'Cruzar el trazo':'Pincel de viaje';
    opcion=await A.ask(pincel(t)+'<h3>¡El color ha vuelto!</h3><p>'+nombre+', el minijuego ha revelado un camino de tinta. Elige tu regalo.</p>',
      [ficha(promesa,pasos.length>=2?pasos.length+' pasos libres':'+'+avance+' al dado normal'),ficha('Guardar el color','Evita una roja')],[],clase);
  }
  if(!vivo(s))return;
  if(opcion===1)p.tintaEscudo=true;
  else if(pasos.length>=2){
    t.trazo=pasos;
    if(A.walk){
      // Los brochazos anticipan las losas. El contador y el historial de
      // retroceso son los del recorrido normal, también al jugar en reversa.
      A.focus(t.i,6,8);
      if(!leve(s))for(const [j,k] of pasos.entries()){
        const punto=s.pts[k].clone();punto.y=A.tileY(k)+.38;
        s.st.burst(punto,[color[j],'#fff2be'],12,{spd:1.24,g:2.4,life:820,size:.21});
        await A.sleep(135);
        if(!vivo(s))return;
      }
      await A.walk(t.i,pasos.length);
    }else await A.teleport(t.i,pasos.at(-1));
  }else p.tintaPaso=avance;
}
function usar(p,t){
  if(!habilitado())return;
  if(t==='red'&&p.tintaEscudo){delete p.tintaEscudo;return {nombre:'El pincel protege el camino'};}
  if(t==='dado'&&p.tintaPaso){const extra=p.tintaPaso;delete p.tintaPaso;return {nombre:'El pincel de viaje',extra};}
}
function restaurar(s){
  if(!activo(s))return;
  if(s.mec.cuentos?.nido)montar(s);
  colorTablero(s,s.mec.cuentos?.sumi);
}
async function ronda(A){
  const s=A.S;
  if(!activo(s)||!vivo(s))return;
  const c=s.mec.cuentos ||= {dias:agenda(s.rounds,s.bi,s.mec.feria?.agenda)};
  if(c.r===s.round)return;
  const {who,fastCpu}=s;s.fastCpu=false;
  try{
    await nido(A,c);if(!vivo(s))return;
    await nacer(A,c);if(!vivo(s))return;
    if(c.sumi&&!c.sumi.fin&&s.round>c.sumi.inicio)await terminar(A,c.sumi);
    if(!vivo(s))return;
    if(c.dias.tambor===s.round)await taiko(A,c);
    if(c.dias.tinta===s.round&&vivo(s))await sumi(A,c);
    if(vivo(s)){c.r=s.round;A.hud();}
  }finally{s.who=who;s.fastCpu=fastCpu;}
}
G.FZ_CUENTOS={ronda,pintar,restaurar,usar,agenda,especie,atajo,compas,acertar,nota};
})();
