// Álbum familiar de Apple TV. Sólo una fiesta de tablero terminada deja una estampa.
// Las claves de guardado son los identificadores estables, no el orden del menú.
(()=>{
const G=K.games,L=(es,en)=>window.KFJ?.en?en:es,tr=x=>window.KFJ?.tr?.(x)||x;
const iniciales=['samurai','inoshishi','zumian','kitsune'];
const rutas={
  kabuki:['kabukimaru','El actor de la melena blanca','The white-maned actor'],
  sensoji:['grulla','Las grullas de la paz del viaje a Hiroshima','Paper cranes on the Hiroshima voyage'],
  chureito:['raijin','El trueno que despierta al Fuji','Thunder over Mount Fuji'],
  katsuoji:['monje','El guardián de los daruma','Keeper of the daruma'],
  kinkakuji:['fenix','El ave que corona el Pabellón Dorado','The bird atop the Golden Pavilion'],
  ginkakuji:['geisha','Las artes de Kioto','The arts of Kyoto'],
  yasaka:['komaa','La gran boca del león','The open mouth of the great lion'],
  nara:['buda','La sonrisa del Gran Buda','The smile of the Great Buddha'],
  kasuga:['kodama','Una voz entre los cedros','A voice among the cedars'],
  zojoji:['komaun','La guardia silenciosa de los jizō','The silent watch of the Jizō'],
  shibuya:['neko','Las dos colas del cruce de neón','Two tails at the neon crossing']
};
// Se comprueban al terminar el tablero. Los contadores pertenecen a
// una persona, nunca se suman los de la CPU ni los de varios mandos.
const retos={
  kappa:['Cae en 5 casillas azules en una misma partida.','Land on 5 blue spaces in one game.',
    p=>p.sx?.blue>=5],
  tengu:['Gana 3 minijuegos en una misma partida.','Win 3 minigames in one game.',
    p=>p.sx?.mini1>=3],
  ryu:['Completa 3 tableros distintos.','Finish 3 different boards.',
    (p,mapas)=>mapas.size>=3]
};
const piezasTV=[...iniciales,...Object.values(rutas).map(x=>x[0]),...Object.keys(retos),'hakuryu'];
// Textos propios de la edición de salón. Cada entrada cabe en la tarjeta de
// la tele sin desplazamiento, incluso al elegir inglés o el tamaño de letra grande.
const historias={
  kabukimaru:['Cuando se apagaron los faroles, el pequeño tramoyista marcó el compás con las sandalias. A oscuras, toda la compañía siguió sus pasos. Al encenderse la luz, Kabukimaru estaba en el centro del escenario. Fue su primer aplauso.','When the lanterns went out, the little stagehand tapped a beat with his sandals. In the dark, the whole troupe followed his footsteps. When the lights came on, Kabukimaru was centre stage. His very first applause.'],
  kitsune:['Al amanecer, Kitsune lleva cartas al santuario de Inari. Una vez encontró un sobre sin nombre. Desde entonces viaja en busca de quien dibujó un zorro en lugar de firmar.','At dawn Kitsune carries letters to Inari’s shrine. One envelope had no name. Ever since, Kitsune has been looking for the person who signed it with a little fox.'],
  kappa:['Kappa guarda agua en el plato de su cabeza. Cuando ve una flor marchita se inclina para saludarla. De tanto hacer reverencias, ha plantado un jardín entero.','Kappa carries water in the dish on his head. To water a thirsty flower, he bows. After so many greetings, a whole garden has grown.'],
  tengu:['En el monte Kurama, el pequeño tengu aprendió a dirigir el viento con su abanico. Aún practica el soplo más difícil de todos. Dar la vuelta a una sola página.','On Mount Kurama, little Tengu learned to steer the wind with his fan. He still practises the hardest trick of all. Turning a single page.'],
  ryu:['Ryūjin, señor del mar, guarda en una concha la risa de su primera ola. Cuando el camino se queda sin agua, la abre un poquito y sigue adelante.','Ryūjin, lord of the sea, keeps the laughter of his first wave in a shell. When the water runs out, he opens it just a little and rides on.'],
  samurai:['Antes de su primera guardia, el samurái prometió que nadie cruzaría el puente a solas. Aquella noche acompañó a una anciana, tres viajeros y una luciérnaga.','Before his first watch, the samurai promised that nobody would cross the bridge alone. That night he escorted an old woman, three travellers and a firefly.'],
  inoshishi:['El jabalí del zodiaco corría siempre en línea recta. Aprendió a doblar las esquinas el día que un cachorro de ciervo decidió seguir sus huellas hasta casa.','The boar of the zodiac used to run straight ahead. He learned to turn corners the day a little deer decided to follow his tracks home.'],
  zumian:['Zumian era el luchador de sumo más pequeño del barrio. Descubrió su fuerza al levantar la rueda de una carreta para dejar pasar una fila de hormigas.','Zumian was the smallest sumo wrestler in town. He discovered his strength when he lifted a cartwheel to let a line of ants pass.'],
  raijin:['Raijin ensayaba sus truenos junto a la puerta de Sensō-ji. Un niño asustado le pidió que tocara más bajito. Así nació el primer redoble de lluvia.','Raijin practised his thunder beside the gate at Sensō-ji. A frightened child asked him to play a little softer. That was the first drumroll of rain.'],
  grulla:['En Hiroshima, una niña dejó una grulla de papel junto al río. Al alba, el papel desplegó las alas. Desde entonces acompaña a los barcos que cruzan hasta Miyajima.','In Hiroshima a girl left a paper crane by the river. At dawn it spread its wings. Ever since, it has guided boats across to Miyajima.'],
  monje:['El monje de Katsuō-ji pintó un ojo en su daruma y pidió un deseo. Hoy, al verte llegar a la meta, ha pintado el otro. Deseaba encontrar compañía para el viaje.','The monk of Katsuō-ji painted one eye on a daruma and made a wish. As you crossed the finish line he painted the other. He had wished for a travelling companion.'],
  fenix:['Desde lo alto del Pabellón Dorado, el pequeño fénix saludaba a su reflejo en el lago. Una mañana el reflejo agitó las alas primero. El fénix bajó a investigar.','From the roof of the Golden Pavilion, little Phoenix greeted his reflection in the lake. One morning, the reflection flapped first. He flew down to investigate.'],
  geisha:['Esta aprendiz de Kioto ensaya su danza al caer la tarde. Aprendió el último paso observando cómo la luna cruzaba la arena blanca del Pabellón Plateado.','This apprentice from Kyoto rehearses her dance at dusk. She learned the last step by watching the moon cross the pale sand at the Silver Pavilion.'],
  komaa:['A abre la boca para decir el primer sonido. Frente al gran león de Namba Yasaka gritó tan fuerte que su eco todavía le responde desde Osaka.','A opens his mouth to make the first sound. He called so loudly to the great lion at Namba Yasaka that his echo still answers him from Osaka.'],
  buda:['En Nara, un ciervo se durmió sobre las sandalias del pequeño Buda. Para no despertarlo, el niño hizo florecer un loto y salió de paseo sobre sus pétalos.','In Nara a deer fell asleep on little Buddha’s sandals. Rather than wake it, he made a lotus bloom and went for a ride on its petals.'],
  kodama:['Entre los cedros de Kasuga, Kodama devuelve cada saludo con un eco. Cuando encienden las linternas, guarda el último para quien regresa tarde a casa.','Among the cedars of Kasuga, Kodama echoes every greeting. When the lanterns are lit, one last hello is saved for whoever comes home late.'],
  komaun:['Un cierra la boca para guardar el último sonido. Mientras vigila el jardín de los jizō, oye hasta los pasos de A al otro lado de Japón.','Un closes his mouth to keep the last sound safe. On watch in the Jizō garden he can hear A’s footsteps all the way across Japan.'],
  neko:['En Shibuya, Neko quería ir por dos calles a la vez. Le creció una segunda cola, pero las dos siguen apuntando hacia la misma tienda de pescado.','In Shibuya, Neko wanted to follow two streets at once. A second tail grew, but both tails still point towards the same fish shop.'],
  hakuryu:['Hakuryū borda los ríos del cielo con un hilo de niebla. Cuando las esferas se reunieron, reconoció en ellas el camino de vuelta a casa.','Hakuryū stitches rivers across the sky with a thread of mist. When the orbs came together, he recognised the way home.']
};
const lugares={
  kabuki:L('Gran Teatro Kabuki','Grand Kabuki Theatre'),
  sensoji:'Sensō-ji',chureito:'Chūreitō · Fuji',katsuoji:'Katsuō-ji',
  kinkakuji:'Kinkaku-ji',ginkakuji:'Ginkaku-ji',yasaka:'Namba Yasaka',
  nara:'Nara',kasuga:'Kasuga Taisha',zojoji:'Zōjō-ji',shibuya:'Shibuya'
};
const clave='kFjEstampas1',carpeta='img/fiesta/coleccion-tv/';
const perfiles=()=>Object.values(K.state?.profiles||{});
const sellos=()=>{
  const ids=new Set();
  try{const s=JSON.parse(localStorage.getItem(clave)||'[]');if(Array.isArray(s))for(const k of s)if(rutas[k])ids.add(k);}catch(_){}
  // En las primeras pruebas la única constancia individual de un tablero
  // completo era el sello de campeón o el registro de los dos primeros.
  for(const p of perfiles()){
    for(const s of p.stamps||[])if(s?.kind==='fiesta'&&rutas[s.temple])ids.add(s.temple);
    for(const i of p.fiesta?.top2||[]){const k=G.FZ_BOARDS[i]?.id;if(rutas[k])ids.add(k);}
  }
  return ids;
};
// Campaña familiar. La medalla procede de la ceremonia, no de una
// visita, del perfil elegido ni del rango histórico de dificultad.
function ruta(){
  const vistos=sellos(),todos=G.FZ_BOARDS;
  const falta=todos.findIndex(b=>!vistos.has(b.id));
  const siguiente=falta<0?todos.length-1:falta;
  return {siguiente,abierto:i=>!!todos[i]&&(i<=siguiente||vistos.has(todos[i].id))};
}
const lista=()=>{
  const mapas=sellos();
  const disponibles=new Set(iniciales);
  for(const id of mapas)disponibles.add(rutas[id][0]);
  for(const p of perfiles()){
    const f=p.fiesta||{};
    if(f.hakuryu)disponibles.add('hakuryu');
    for(const k of Object.keys(retos))if(f.retosTV?.includes(k))disponibles.add(k);
    for(const k of f.pjSeen||[])if(k!=='kabukimaru'&&piezasTV.includes(k))disponibles.add(k);
  }
  if(mapas.size>=3)disponibles.add('ryu');
  return piezasTV.filter(k=>disponibles.has(k));
};
// El momento de la revelación es posterior al podio. Se evalúa antes
// de actualizar top2 para distinguir el estreno de una repetición.
function terminar(S){
  if(!S||S.test)return null;
  const personas=S.pl.filter(p=>p.kind==='human'&&K.state.profiles[p.pid]);
  const id=G.FZ_BOARDS[S.bi]?.id,datos=rutas[id];
  if(!personas.length||!datos)return null;
  const paginas=sellos(),tenia=new Set(lista()),nuevos=[];
  if(!paginas.has(id)){
    paginas.add(id);
    localStorage.setItem(clave,JSON.stringify([...paginas]));
    if(!tenia.has(datos[0]))nuevos.push(datos);
  }
  for(const p of personas){
    const perfil=K.state.profiles[p.pid],f=perfil.fiesta||(perfil.fiesta={});
    f.mundosTV=[...new Set([...(f.mundosTV||[]),id])];
    f.personajesTV=[...new Set([...(f.personajesTV||[]),datos[0]])];
    for(const [k,[es,en,cumple]] of Object.entries(retos)){
      if(!cumple(p,paginas))continue;
      if(k!=='ryu'||f.mundosTV.length>=3)f.retosTV=[...new Set([...(f.retosTV||[]),k])];
      if(!tenia.has(k)){nuevos.push([k,es,en]);tenia.add(k)}
    }
  }
  // final() persiste los cambios juntos con el vestuario de cada plaza.
  return nuevos.length?nuevos:null;
}
const foco=el=>G.GP?.setFocus(el);
const foto=k=>'img/fiesta/pj-cut/'+k+'-luz.webp';
const nombre=k=>tr(G.FZ_PJINFO().PJ[k]);
// En la cuadrícula caben los nombres cortos. Al enfocar se lee el título completo.
const nombreCorto=k=>({grulla:L('Grulla','Crane'),tengu:'Tengu',hakuryu:'Hakuryū',
  fenix:L('Fénix','Phoenix'),monje:L('Monje','Monk'),buda:L('Buda','Buddha'),
  komaa:'A',komaun:'Un',neko:'Neko'})[k]||nombre(k);
const tinta=k=>carpeta+k+'-tinta.webp';
const vinculo=r=>L(r[1],r[2]);
function sala(mapas){
  if(document.querySelector('.estampas'))return;
  const ficha=G.FZ_PJINFO(),todas=G.FZ_BOARDS,hechas=sellos(),libres=new Set(lista());
  const piezas=mapas?todas.map(b=>b.id):piezasTV;
  const marca=mapas?hechas.size:libres.size;
  const panel=document.createElement('div');panel.className='estampas';panel.setAttribute('role','dialog');
  const cabecera=mapas?L('Mapas','Maps'):L('Personajes','Characters');
  const fotos=piezas.map((n,i)=>{
    const abierta=mapas?hechas.has(n):libres.has(n);
    const url=mapas?G.FZ_VISTA_MAPA(i):abierta?G.FZ_SEL.bust(n):n==='hakuryu'?'':tinta(n);
    const cols=mapas?2:6;
    return '<button class="estFicha'+(abierta?' propia':'')+'" style="left:'+((i%cols)*(mapas?326:109))+'px;top:'+Math.floor(i/cols)*(mapas?75:111)+'px">'+
      (url?'<img alt="" src="'+url+'">':'<strong>?</strong>')+'<b></b></button>';
  });
  panel.innerHTML='<h1>'+cabecera+'</h1><strong class="estCuenta">'+marca+' / '+piezas.length+'</strong>'+
    '<div class="estRej'+(mapas?' sitios':'')+'">'+fotos.join('')+'</div>'+
    '<div class="estHoja"><img alt=""><small></small><h2></h2><p></p><div class="estViaje" hidden><b></b><strong></strong><div></div></div></div>'+
    '<button id="bk">'+L('Volver','Back')+'</button>';
  document.body.appendChild(panel);
  const tarjetas=Array.from(panel.querySelectorAll('.estFicha')),hoja=panel.querySelector('.estHoja');
  const viaje=hoja.querySelector('.estViaje');
  const ver=i=>{
    const n=piezas[i],b=mapas?todas[i]:todas.find(m=>rutas[m.id]?.[0]===n);
    const abierta=mapas?hechas.has(n):libres.has(n),ultra=!abierta&&n==='hakuryu';
    // Mostrar la ventaja antes de desbloquearlo, sin dar pistas del dragón.
    const don=!mapas&&!ultra&&G.FZ_HUELLAS?.ficha(n);
    hoja.classList.toggle('conDon',!!don);
    viaje.hidden=!don;
    viaje.querySelector('b').textContent=don?don.nombre:'';
    viaje.querySelector('strong').textContent=don?don.condicion:'';
    viaje.querySelector('div').textContent=don?don.limite:'';
    const im=hoja.querySelector('img');
    im.hidden=ultra;
    if(!ultra)im.src=mapas?G.FZ_VISTA_MAPA(i):abierta?foto(n):tinta(n);
    hoja.querySelector('small').textContent=mapas?tr(b.city):ultra?'???':abierta?ficha.PJ_STORY[n]?.[0]||'':L('Por descubrir','To discover');
    hoja.querySelector('h2').textContent=mapas?lugares[b.id]:abierta?nombre(n):'???';
    const r=b&&rutas[b.id];
    hoja.querySelector('p').textContent=mapas?[vinculo(r),abierta?L('· Completado · ','· Completed · ')+nombre(r[0]):L('· Termina una partida para descubrir al personaje.','· Finish a game to discover the character.')].filter(Boolean).join('  '):
      abierta?L(...historias[n]):ultra?'???':retos[n]?L(...retos[n]):L('Termina una partida en ','Finish a game at ')+lugares[b.id]+'. '+vinculo(r)+'.';
  };
  tarjetas.forEach((e,i)=>{
    const n=piezas[i];
    e.querySelector('b').textContent=mapas?lugares[n]:libres.has(n)?nombreCorto(n):'???';
    e._verEstampa=()=>ver(i);e.onclick=()=>{foco(e);ver(i);};
  });
  const cerrar=()=>{panel.remove();window.sonInicio?.('volver');foco(document.getElementById(mapas?'fjM':'fjH'));};
  panel.querySelector('#bk').onclick=cerrar;
  ver(0);foco(tarjetas[0]);
}
const revelar=async (nuevos,musica=true)=>{
  for(const premio of nuevos)if(await muestraPremio(premio,musica)===false)break;
};
const muestraPremio=(premio,musica)=>new Promise(res=>{
  const k=premio[0],p=document.createElement('div');
  p.setAttribute('role','dialog');p.className='estampas estPremio';
  p.innerHTML='<img class="estFondo" src="img/tele/telon.webp" alt="">'+
    '<div class="estSol"><img class="estSombra" src="'+tinta(k)+'" alt="">'+
    '<div class="estLuz"><img src="'+carpeta+k+'.webp" alt=""></div></div>'+
    '<img class="estRayos" src="img/tele/destello.webp" alt="">'+
    '<h1></h1><h2></h2><p></p><button id="ok">'+L('Continuar','Continue')+'</button>';
  document.body.appendChild(p);
  const sol=p.querySelector('.estSol'),sombra=p.querySelector('.estSombra');
  const luz=p.querySelector('.estLuz'),tira=luz.querySelector('img'),ok=p.querySelector('#ok');
  const rayos=p.querySelector('.estRayos'),tit=p.querySelector('h1');
  const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
  tit.textContent=L('¿Quién se une a la fiesta?','Who’s joining the party?');
  const t0=performance.now(),audio=G.FZ_FESTIVAL;
  const intro=musica&&K.MUS?.on&&audio?.toca('estreno',.85);
  if(intro)K.MUS.duck(3010,.20);
  const limita=x=>Math.max(0,Math.min(1,x)),suave=x=>x*x*(3-2*x);
  let sonado=false,espera,salio=false,voz=false,fin=false;
  function salir(valor){
    if(fin)return;fin=true;clearTimeout(espera);
    if(intro){intro();K.MUS.duck(1,1)}
    if(voz)K.VOZ?.callar?.();
    p.remove();res(valor);
  }
  function cuadro(){
    if(!p.isConnected)return salir(false);
    const ms=quieto?3000:performance.now()-t0;
    const u=suave(limita((ms-736)/350)),y=Math.round(320*(1-u));
    if(!salio&&ms>100){salio=true;if(!intro)G.FZ_FINAL?.snd?.taiko(0,.46)}
    if(ms<1250||!sonado){
      luz.style.top=y+'px';tira.style.top=-y+'px';
      sombra.style.opacity=String(1-u);
    }
    const t=limita((ms-965)/680),latido=Math.sin(Math.PI*t)*(1-t);
    if(t<1||!sonado||sol._fin!==true){
      sol.style.transform='scale('+(quieto?1.16:.88+.21*suave(limita(ms/645))-.09*suave(limita((ms-640)/290))+.16*suave(t)+.4*latido).toFixed(3)+')';
      sol._fin=t===1;
    }
    const destello=limita((ms-872)/1120);
    if(destello<1||!rayos._fin){
      rayos.style.opacity=quieto?'0':String(Math.min(1,destello*4,2*(1-destello)));
      rayos.style.transform='scale('+( .58+.46*suave(destello)).toFixed(3)+')';
      rayos._fin=destello===1;
    }
    const f=Math.min(15,Math.max(0,Math.floor((ms-961)/90)));
    if(f!==tira._f){tira._f=f;tira.style.left=(-320*f)+'px'}
    if(ms>=975&&!sonado){
      sonado=true;tit.textContent=L('¡Nuevo personaje desbloqueado!','New character unlocked!');
      p.querySelector('h2').textContent=nombre(k);p.querySelector('p').textContent=vinculo(premio);
      if(!intro)G.FZK?.sfx?.fan?.();
    }
    if(ms>=1720&&!voz){voz=true;K.VOZ?.say?.(k,'elige',{cut:true,vigente:()=>p.isConnected})}
    if(f<15)espera=setTimeout(cuadro,ms<1950?33:75);
  }
  ok.onclick=()=>salir();cuadro();foco(ok);
});
G.FZ_ESTAMPAS={ruta,lista,sellos,sala,terminar,revelar};
})();
