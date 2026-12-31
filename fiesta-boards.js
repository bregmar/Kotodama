// Kotodama: los 5 tableros de la Fiesta Kotodama (templos de Japón), con caminos que se dividen, tienda, atajos y decoración 3D
(function () {
// Este es el primer módulo de Fiesta tras vendor/three.js. El paquete reducido
// omite RepeatWrapping (1000 en Three.js), que el renderizador traduce a gl.REPEAT.
if (window.THREE && window.THREE.RepeatWrapping == null) window.THREE.RepeatWrapping = 1000;
const G = K.games = K.games || {}; const T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a);
// templos: imagen real en img/fiesta/{id}.webp si existe; si no, una ilustración dibujada
G.FZ_BOARDS = [
  { id: 'sensoji', n: 'Templo Sensō-ji', city: 'Tokio · Asakusa', kanji: '浅草寺', dato: 'El templo más antiguo de Tokio. En el año 628, dos hermanos pescadores sacaron del río Sumida una estatuita de Kannon en su red, y aquí le hicieron su templo. El farol rojo de la puerta del Trueno pesa unos 700 kilos.', diff: 1, sky: ['#7cc8ff', '#cdeeff', '#fff1d8'], ground: 0xd9c9a8, accent: 0xd7261e,
    d: 'Camino sencillo alrededor de la puerta del Trueno. Una tienda y pocas casillas rojas.', rules: ['Tienda en la calle Nakamise'] },
  { id: 'chureito', n: 'Santuario Arakurayama Sengen', city: 'Kawaguchiko · Monte Fuji', kanji: '浅間神社', dato: 'La pagoda Chureito tiene cinco pisos y se llega subiendo casi 400 escalones. Desde arriba se ve el monte Fuji detrás de la pagoda: es una de las fotos más famosas de Japón, sobre todo con los cerezos en flor.', diff: 2, sky: ['#5fb3ff', '#d6efff', '#ffe9f2'], ground: 0x8fd16a, accent: 0xe8453c,
    d: 'Junto al lago, con el Fuji al fondo. Aparece el primer atajo por la escalera de la pagoda.', rules: ['Atajo por la escalera (cuesta 5 fichas)', 'Cruces con flechas'] },
  { id: 'katsuoji', n: 'Templo Katsuō-ji', city: 'Osaka · Minoh', kanji: '勝尾寺', dato: 'Su nombre quiere decir «templo de la victoria». Quien pide un deseo le pinta un ojo a un daruma; cuando el deseo se cumple, le pinta el otro y lo regresa al templo. Por eso hay miles de darumas por todas partes.', diff: 3, sky: ['#ff9a6b', '#ffd2a8', '#fff0dc'], ground: 0xb5c98a, accent: 0xd7261e,
    d: 'El templo de los miles de darumas de la victoria. Dos caminos que se cruzan y remolinos que te regresan.', rules: ['Dos cruces con flechas', 'Remolinos 🌀 que te hacen retroceder', 'Dos tiendas'] },
  { id: 'kinkakuji', n: 'Templo Kinkaku-ji', city: 'Kioto · Pabellón Dorado', kanji: '金閣寺', dato: 'Los dos pisos de arriba están cubiertos de hoja de oro de verdad y en el techo brilla un fénix dorado. Lo construyó un shogun en 1397; se quemó en 1950 y lo volvieron a hacer idéntico en 1955.', diff: 4, sky: ['#6fb8ff', '#d6efff', '#fff3d6'], ground: 0x6aa84f, accent: 0xd4a017,
    d: 'El pabellón de oro sobre el estanque. Los zorros guardianes cobran peaje y hacen travesuras.', rules: ['Peajes de zorro en los atajos', 'Casillas de zorro 🦊 que roban fichas', 'Más casillas rojas'] },
  { id: 'ginkakuji', n: 'Templo Ginkaku-ji', city: 'Kioto · Pabellón Plateado', kanji: '銀閣寺', dato: 'Se llama «Pabellón de Plata», pero nunca lo cubrieron de plata. Lo construyó el nieto del shogun del Pabellón de Oro. En su jardín hay un cono de arena blanca llamado «la plataforma frente a la luna».', diff: 5, sky: ['#8fb5d9', '#dfe9f2', '#f3efe6'], ground: 0x5f8f4a, accent: 0x9aa3ad,
    d: 'El favorito de la familia: jardín de arena y musgo. El agua del estanque sube y baja cada ronda y abre o cierra el puente de piedras.', rules: ['Puente de piedras: solo se cruza con el agua baja', 'Peajes, remolinos y zorros', 'Muchas casillas rojas'],
    tide: ['🪨 El agua bajó: el puente de piedras está abierto', '💧 El agua subió: el puente de piedras está cerrado'] },
  { id: 'yasaka', n: 'Santuario Namba Yasaka', city: 'Osaka · el gran león', kanji: '難波八阪神社', dato: 'Su gran cabeza de león mide 12 metros de alto y tiene la boca muy abierta: dicen que se traga la mala suerte. Por eso vienen a pedir suerte los estudiantes antes de sus exámenes.', diff: 6, sky: ['#6a8fd6', '#c9d9f2', '#ffe9cf'], ground: 0x6f8f5a, accent: 0x7f9488,
    d: 'El más difícil: un camino de montaña que sube y sube hasta la gran cabeza de león en la cima. El sello es el más caro.', rules: ['El templo está en la cima: el camino sube por la montaña', 'Peajes, remolinos, zorros y muchas casillas rojas', 'El sello cuesta 45 fichas'], nophoto: true }
];
G.FZ_BOARDS.forEach(B => { if (!B.nophoto) B.photo = 'fotos/' + B.id + '.webp'; });
G.FZ_POSTALES = [
  { id: 'byodoin', kanji: '平等院', n: 'Templo Byōdō-in', city: 'Uji · Kioto', photo: 'fotos/byodoin.webp' },
  { id: 'nijo', kanji: '二条城', n: 'Castillo Nijō', city: 'Kioto', photo: 'fotos/nijo.webp' },
  { id: 'kokyo', kanji: '皇居', n: 'Palacio Imperial', city: 'Tokio', photo: 'fotos/kokyo.webp' },
  { id: 'meiji', kanji: '明治神宮', n: 'Santuario Meiji Jingū', city: 'Tokio', photo: 'fotos/meiji.webp' }
];
// Una única tarifa para el templo, la guía del cruce y el presupuesto de Tanuki.
// La duración importa más que la posición del mapa en el menú.
const tarifas = { sensoji:20, chureito:25, katsuoji:30, kinkakuji:35, ginkakuji:40,
  yasaka:45, shibuya:30, kasuga:25, zojoji:25 };
const precio = s => {
  const b = G.FZ_BOARDS[s.bi];
  if (b?.feed && G.FZ_NARA) return G.FZ_NARA.price;
  if (s.rounds <= 15 && ['shibuya','kasuga','zojoji'].includes(b?.id)) return 20 - (s.fin5?.cheap ? 5 : 0);
  const limite = s.rounds <= 10 ? 25 : s.rounds <= 15 ? 30 : 45;
  return Math.min(tarifas[b?.id] || 20, limite) - (s.fin5?.cheap ? 5 : 0);
};
const reserva = (s,p) => G.FZ_BOARDS[s.bi]?.feed && p.senbei ? 0 : precio(s);
// Puestos de camino. Cada pareja de nombres sigue el orden de las salidas
// de un cruce del plano. El regalo va por el trayecto menos ventajoso, no
// por su letra. Cuando cambia el sentido se comparan de nuevo los caminos.
const senderos = {
  sensoji:  {1:['Faroles','Nakamise'],17:['Pórtico','Puestos']},
  chureito: {3:['Lago','Escalera'],18:['Cerezos','Pinar'],23:['Orilla','Mirador']},
  katsuoji: {3:['Terrazas','Bosque'],7:['Cedros','Montaña'],17:['Arces','Estanque'],25:['Darumas','Puente']},
  kinkakuji:{5:['Jardín','Puente rojo'],10:['Arboleda','Estanque'],15:['Bosque','Cascada'],25:['Arces','Orilla'],29:['Pabellón','Mirador']},
  ginkakuji:{3:['Jardín','Arena'],8:['Paseo','Piedras'],11:['Ladera','Musgo'],17:['Pinar','Costa'],24:['Orilla','Cima'],28:['Sendero','Cascada']},
  yasaka:   {2:['Ladera','Puerta'],5:['Paseo','Torii'],7:['Colina','Terraza'],9:['Cuesta','Faroles'],11:['Jardín','Mirador'],14:['Cima','Bajada'],20:['Ladera','Atajo'],23:['Bosque','Puente']},
  nara:     {2:['Parque','Pradera'],7:['Paseo','Galletas'],21:['Sendero','Puente'],33:['Venados','Estanque']},
  shibuya:  {6:['Avenida','Callejón'],27:['Barrio','Estación'],39:['Templo','Cruce'],48:['Sur','Este']},
  kasuga:   {3:['Bosque','Linternas'],8:['Paseo','Prado'],32:['Faroles','Cedros']},
  zojoji:   {0:['Paseo','Atajo'],13:['Templo','Jardín'],32:['Entrada','Bosque']}
};
const donesRuta = {
  impulso: ['Viento', '+2 al próximo dado normal'],
  abrigo: ['Amuleto', 'Te salva de una roja'],
  doble: ['Dado doble', 'A tu bolsa']
};
// No se altera la numeración de las casillas ni se añaden pasos invisibles.
// Mirar una ruta o cancelar un peaje nunca cobra el regalo.
G.FZ_SENDAS = {
  comparar(s,i,at,opts,goals,rem=1) {
    const p=s.pl[i], id=G.FZ_BOARDS[s.bi]?.id;
    if(!senderos[id] || !s.round || opts.length<2 || s.nodes[at].hub) return;
    const normales=senderos[id][at];
    const salidas=k=>s.rev?s.prv[k]:s.nodes[k].nx;
    for (const [j,o] of opts.entries()) {
      const cola=[o.b], vistos=new Set([at,o.b]);
      let pasos=1, limite=1;
      // Comparar la distancia al destino de HOY, incluidas galletas y
      // venados. Ignorar por separado el saldo, que ya explica la tarjeta.
      for(let q=0;q<cola.length;q++){
        const k=cola[q];
        if(q===limite){pasos++;limite=cola.length;}
        if(goals.includes(k)){o.distancia=pasos;break;}
        for(const b of salidas(k)) if(!vistos.has(b)&&!G.FZ_MAPA?.cerrado?.(s,b)){
          vistos.add(b);cola.push(b);
        }
      }
      const tramo=[o.b];
      while(tramo.length<s.nodes.length){
        const k=tramo[tramo.length-1];
        if(goals.includes(k)||salidas(k).length!==1)break;
        const b=salidas(k)[0], entradas=s.rev?s.nodes[b].nx:s.prv[b];
        if(entradas.length>1||tramo.includes(b))break;
        tramo.push(b);
      }
      const solo=s.nodes.some(n=>n.exclusiva)&&tramo.findIndex(k=>s.nodes[k].exclusiva)+1;
      const foco=tramo.find(k=>['shrine','senbei','shop','bev','item','prz','vs','mec'].includes(s.nodes[k].k));
      const lugar={shrine:id==='nara'?'Venado':'Templo',senbei:'Galletas',shop:'Tienda',bev:'Estrella',item:'Artículo',prz:'Premio',vs:'Duelo',mec:'Especial'};
      const alto=G.FZ_PASAJES?.esPuente(s,at,o.b);
      o.senda={nombre:alto?'Cerezos en flor':!s.rev&&normales?.[j]||'Ruta '+String.fromCharCode(65+j), detalle:''};
      if(solo&&s.round<s.rounds)o.senda.solo='Portal del monje a '+solo+(solo===1?' paso':' pasos');
      if(foco!=null){
        const n=1+tramo.indexOf(foco);
        const tipo=s.nodes[foco].k;
        // Premios, duelos y estrellas solo se activan al caer exactamente.
        if(n>=rem||['shop','shrine','senbei'].includes(tipo)){
          o.senda.detalle=lugar[tipo]+(n<rem?' al pasar':n===rem?' al caer':' a '+n+' pasos');
        }
      }
    }
    const coste=o=>s.rev?0:o.m.cost||0;
    const d=o=>o.distancia??s.nodes.length;
    // Un peaje sin atajo ofrece un dado. Con viaje igual de largo,
    // escoger entre el recorrido de siempre y protección en el desvío.
    const orden=opts.slice().sort((a,b)=>d(a)-d(b)||coste(a)-coste(b));
    const corto=orden[0],largo=orden[orden.length-1];
    for(const o of orden.slice(1,-1))if(!o.senda.detalle)o.senda.detalle="Camino alternativo";
    const dif=d(largo)-d(corto);
    if(dif>0&&largo.distancia!=null)corto.senda.detalle=dif+(dif===1?' paso menos':' pasos menos');
    if(!corto.senda.detalle)corto.senda.detalle=dif>0?'Camino más corto':'Sin desvío';
    if(!largo.senda.detalle) largo.senda.detalle=dif>0?'Rodeo':'Alternativa';
    // Un recuerdo por cruce y por jugador. No duplicar al volver, ni
    // al recargar. En reversa el cruce es otro y no se cobra peaje.
    const clave=(s.rev?'v':'i')+at;
    if(largo.blocked || p.rutasVistas?.[clave])return;
    const ofrece=(coste(largo)>0||dif>=7)?'doble':dif>=2?'impulso':'abrigo';
    const puede=k=>k==='doble' ? p.items.length<3 : !p[k+'Ruta'];
    const don=[ofrece,'abrigo','impulso'].find(puede);
    if(!don)return;
    Object.assign(largo.senda,{clave,don,texto:donesRuta[don][1]});
  },
  cobrar(p,ruta) {
    const {clave,don}=ruta||{};
    if(!don||!donesRuta[don]||p.rutasVistas?.[clave]) return;
    if(don==='doble'){
      if(p.items.length>=3)return;
      p.items.push('dado2');
    }else{
      if(p[don+'Ruta'])return;
      p[don+'Ruta']=true;
    }
    (p.rutasVistas||(p.rutasVistas={}))[clave]=1;
    return donesRuta[don][0];
  },
  usar(p,t) {
    if(t==='dado'&&p.impulsoRuta){delete p.impulsoRuta;return {nombre:'Viento del sendero',extra:2};}
    if(t==='red'&&p.abrigoRuta){delete p.abrigoRuta;return {nombre:'Amuleto del sendero'};}
  },
  ficha(p) {
    const pin=(texto,dibujo)=>'<s class="fz-don" title="'+texto+'"><svg viewBox="0 0 32 32" fill="#ffe482">'+dibujo+'</svg></s>';
    return (p.impulsoRuta?pin('Próximo dado normal +2','<path d="m1 7 8 9-8 9h10l8-9-8-9zm13 0 8 9-8 9h10l8-9-8-9z"/>'):'')+
      (p.abrigoRuta?pin('Protección contra una roja','<path d="M16 2 29 7Q29 23 16 30 3 23 3 7Z"/><path fill="#a33155" d="m7 15 4-3 4 5 7-8 3 3-10 12Z"/>'):'');
  }
};
G.FZ_ECONOMIA = {
  precio, reserva,
  // Una victoria de grupo vale 9. Incluso el premio mayor del azar
  // individual queda por debajo, salvo si se encadena un multiplicador.
  ruleta: Object.freeze({lluvia:4,gran:8,fiesta:2,postal:3}),
  // Tanuki reparte un dado extra antes de tirar. La entrega cuesta dos
  // fichas más que en la tienda. Se reserva el objetivo, incluso en Nara.
  reparto(s,p) {
    if (!s || s.test || !p || p.out || !(s.round>=5) || s.round%4!==1 ||
        s.rounds<=10 || p.items.some(k=>k==='dado2'||k==='dado3'||k==='sello')) return null;
    const coste=G.FZ_ITEMS.dado2.cost+2, guardar=precio(s);
    if (p.f < Math.max(40, guardar+coste)) return null;
    return {coste, guardar, quedan:p.f-coste};
  },
  // Tramos largos. El último tren y la senda del ciervo aceptan una
  // entrega opcional adicional tras ganar. Se conserva el dinero del
  // próximo objetivo incluso si ya se llevan galletas. Nada se cobra solo.
  enlace(s,p){
    const id=G.FZ_BOARDS[s.bi]?.id;
    if(!['nara','shibuya'].includes(id)||!p.sx?.mini1||p.enlaceUsado||
       s.round!==s.rounds-3||p.f<Math.max(37,precio(s)+G.FZ_ITEMS.dado2.cost))return;
    return id==='nara'?'Senda del ciervo':'Tren de enlace';
  },
  // Dos ventanas intermedias en los circuitos largos. Cada pedido usa
  // la pantalla de dados habitual, sin cobros al pasar ni diálogos extra.
  parada(s,p){
    if(s.rounds<15||!p.sx?.mini1||p.f<40||s.pl.length<2)return;
    const id=G.FZ_BOARDS[s.bi]?.id;
    if(id!=='nara'&&id!=='shibuya')return;
    if(s.round!==Math.round(s.rounds*.44)&&s.round!==Math.round(s.rounds*.76))return;
    // No convertir una ventaja de sellos en más tiradas. Si están
    // empatados se ofrece el doble. El triple ayuda a recuperar distancia.
    const maxRival=Math.max(...s.pl.filter(q=>q!==p).map(q=>q.lan));
    if(!(p.lan<=maxRival))return;
    const guardar=precio(s);
    const lista=[];
    for(const nd of p.lan<maxRival?[2,3]:[2]){
      const coste=G.FZ_ITEMS['dado'+nd].cost+2;
      if(p.f-coste>=guardar)lista.push({nd,coste,guardar,quedan:p.f-coste});
    }
    return lista;
  },
  // El pase de remontada cuesta cuatro fichas. Solo se ofrece en dos
  // turnos y se consume una vez, al confirmar. Haber ganado un minijuego
  // y seguir por detrás en sellos importa más que ser último por una ficha.
  dados(s,p) {
    if(!s || !p || p.out || s.test || p.items.some(id=>['dado2','dado3','sello'].includes(id))) return [];
    const envio=this.reparto(s,p), guardar=precio(s);
    const fecha=s.round===Math.floor(s.rounds/2)+1 || s.round===s.rounds-2;
    // Una victoria abre una oportunidad extra al final de las partidas
    // largas, solo con dos sellos de diferencia. El pase sigue siendo único.
    const ultima=s.rounds>=15 && s.round===s.rounds-1 &&
      s.pl.some(q=>q.lan>=p.lan+2) && !p.enlaceUsado;
    const vuelta=s.rounds>=10 && (fecha||ultima) && !p.paseUsado && p.sx?.mini1>0 &&
      s.pl.some(q=>q.lan>p.lan) && p.f>=guardar+4;
    const lista=[];
    if(vuelta) lista.push({nd:2,coste:4,quedan:p.f-4,guardar,pase:true,ultima});
    else if(envio) lista.push({...envio,nd:2});
    // Ahorro para un portal o carrera hasta el templo. El triple paga
    // también la entrega y nunca deja sin fichas para el objetivo.
    const coste=G.FZ_ITEMS.dado3.cost+2;
    if(envio && p.f>=Math.max(50,guardar+coste)) lista.push({nd:3,coste,quedan:p.f-coste,guardar});
    const nombre=!lista.length&&this.enlace(s,p);
    if(nombre){
      const doble=G.FZ_ITEMS.dado2.cost,triple=G.FZ_ITEMS.dado3.cost;
      lista.push({nd:2,coste:doble,quedan:p.f-doble,guardar,enlace:nombre});
      if(p.f>=guardar+triple)lista.push({nd:3,coste:triple,quedan:p.f-triple,guardar,enlace:nombre});
    }
    return lista.length?lista:this.parada(s,p)||lista;
  },
  // Una ayuda nunca paga más de lo que falta para la próxima compra.
  ayuda(s,i,tope) {
    const p = s.pl[i];
    return Math.max(0,Math.min(tope,reserva(s,p)-p.f));
  },
  // Solo mirar casillas visibles antes de la siguiente decisión.
  tramo(s,b,rem) {
    const pasos=[b];
    while(pasos.length<rem){
      const k=pasos[pasos.length-1], luz=s.nodes[k].hub && G.FZ_SEMAFORO?.fase(s);
      const nx=luz?[luz.verde]:s.rev?s.prv[k]:s.nodes[k].nx;
      if(nx.length!==1) break;
      pasos.push(nx[0]);
    }
    return pasos;
  },
  riesgo(s,i,b,rem) {
    const pasos=this.tramo(s,b,rem);
    if(pasos.length!==rem) return 0;
    const k=pasos[rem-1], mark=s.marks?.[k];
    if(mark && mark.i!==i) return 5;
    if(s.mec?.gold?.includes(k)) return -1;
    return ({red:2,item:-1,prz:-1})[s.nodes[k].k]||0;
  },
  // La CPU guarda el precio de la próxima compra, incluso si ya lleva
  // un paquete para el venado. El recibo humano sí cuenta el paquete actual.
  disponible: (s,p) => Math.max(0, p.f - precio(s)),
  // El templo de Shibuya está al final de la vuelta. Solo al iniciar, nunca al cargar.
  expreso(s) {
    if (G.FZ_BOARDS[s.bi]?.id !== 'shibuya' || s.rounds > 10) return false;
    for (const p of s.pl) {
      // La ventaja inicial trae dos artículos. Conservar su portal y mejorar el dado.
      if (p.hc === 1 && p.items.includes('dado2')) p.items[p.items.indexOf('dado2')] = 'dado3';
      else if (p.items.length < 3) p.items.push('dado3');
      if (p.items.length < 3) p.items.push('dado3');
    }
    return true;
  }
};
G.FZ_ITEMS = {
  dado2: { n: 'Dado doble', e: '🎲🎲', d: 'Golpeas dos dados', cost: 8 },
  dado3: { n: 'Dado triple', e: '🎲🎲🎲', d: 'Golpeas tres dados', cost: 15 },
  azar: { n: 'Portal sorpresa', e: '🌀', d: 'Te lleva a un lugar al azar', cost: 6 },
  cambio: { n: 'Portal de cambio', e: '🔁', d: 'Cambias de lugar con otro jugador al azar', cost: 10 },
  lento: { n: 'Dado lento', e: '🐢', d: 'El dado cambia en orden y despacio: saltas en el número que quieras', cost: 18 },
  hanko: { n: 'Sello de goshuin', e: '㊞', d: 'Reemplaza otro sello. Cobras hasta 10 fichas al caer o la tarifa del atajo al pasar. El zorro no cobra y tú pasas gratis.', cost: 12 },
  sello: { n: 'Portal del monje', e: '⛩️', d: 'Te lleva directo al templo del goshuin', cost: 25 }
};
// ícono 3D de videojuego de cada artículo (img/fiesta/items/{k}.webp); si no carga, queda el emoji
G.FZ_ICO = (k, cls = '') => { const it = G.FZ_ITEMS[k]; if (!it) return ''; return `<img class="fz-ii ${cls}" src="img/fiesta/items/${k}.webp" alt="${it.e}" draggable="false" onerror="this.replaceWith(document.createTextNode(this.alt))">`; };
// ---------- grafo del tablero ----------
// nodos: { x, z, k, nx:[ids], cost? }  k: blue red evt shop item jct rev fox shrine start sea
const graph = () => { const N = []; const add = (x, z, k = 'blue') => { N.push({ x, z, k, nx: [] }); return N.length - 1; };
  const link = (a, b) => { N[a].nx.push(b); };
  const loop = (n, f, kinds) => { const ids = []; for (let i = 0; i < n; i++) { const [x, z] = f(i / n * Math.PI * 2); ids.push(add(x, z, kinds ? kinds(i) : 'blue')); } ids.forEach((id, i) => link(id, ids[(i + 1) % n])); return ids; };
  const path = (a, b, n, bend = 0, kinds) => { const A = N[a], B = N[b], mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2, dx = B.x - A.x, dz = B.z - A.z, L = Math.hypot(dx, dz) || 1, px = -dz / L, pz = dx / L; let prev = a; const ids = [];
    for (let i = 1; i <= n; i++) { const t = i / (n + 1), qx = A.x + dx * t + px * bend * Math.sin(t * Math.PI), qz = A.z + dz * t + pz * bend * Math.sin(t * Math.PI); const id = add(qx, qz, kinds ? kinds(i - 1) : 'blue'); link(prev, id); prev = id; ids.push(id); }
    link(prev, b); return ids; };
  return { N, add, link, loop, path }; };
const pat = (s) => (i) => ({ b: 'blue', r: 'red', e: 'evt', s: 'shop', i: 'item', v: 'rev', f: 'fox' })[s[i % s.length]];
G.FZ_LAYOUT = [
  // 1: un solo circuito
  () => { const g = graph(); const L = g.loop(24, (a) => [Math.cos(a) * 13 * 1.25, Math.sin(a) * 10 + Math.sin(a * 2) * 1.5], pat('bbebbrbbisbbebbbrbbebbib'));
    g.N[L[0]].k = 'start'; g.N[L[12]].k = 'shrine'; g.N[L[6]].k = 'shop'; return { N: g.N, start: L[0], shrine: L[12] }; },
  // 2: circuito + atajo con costo
  () => { const g = graph(); const L = g.loop(26, (a) => [Math.cos(a) * 14 * 1.2, Math.sin(a) * 10.5], pat('bbebrbbibbsbbebbrbbebbibrb'));
    g.N[L[0]].k = 'start'; g.N[L[16]].k = 'shrine'; g.N[L[4]].k = 'jct'; const sc = g.path(L[4], L[12], 4, -3, pat('ibeb')); g.N[sc[0]].cost = 5; g.N[L[10]].k = 'shop'; return { N: g.N, start: L[0], shrine: L[16] }; },
  // 3: dos cruces y remolinos
  () => { const g = graph(); const L = g.loop(28, (a) => [Math.cos(a) * 15 * 1.15, Math.sin(a) * 11 + Math.cos(a * 3) * 1.2], pat('bbrbebvbbsbbrbebbibvbbebrbbi'));
    g.N[L[0]].k = 'start'; g.N[L[18]].k = 'shrine'; g.N[L[3]].k = 'jct'; g.N[L[17]].k = 'jct';
    g.path(L[3], L[11], 4, -4, pat('evib')); g.path(L[17], L[25], 3, 4, pat('bsr')); return { N: g.N, start: L[0], shrine: L[18] }; },
  // 4: torii, peajes de zorro, zorros
  () => { const g = graph(); const L = g.loop(30, (a) => [Math.cos(a) * 15.5 * 1.15, Math.sin(a) * 11.5 + Math.sin(a * 3) * 1.4], pat('bbfbrebbsbrbbefbbibrbbebfbbrbi'));
    g.N[L[0]].k = 'start'; g.N[L[20]].k = 'shrine'; g.N[L[5]].k = 'jct'; g.N[L[14]].k = 'jct'; g.N[L[24]].k = 'jct';
    const a = g.path(L[5], L[12], 3, -4, pat('ebi')); g.N[a[0]].cost = 6; const b = g.path(L[14], L[21], 3, -3.5, pat('ifb')); g.N[b[0]].cost = 8; g.path(L[24], L[2], 4, 3, pat('rvbs'));
    return { N: g.N, start: L[0], shrine: L[20] }; },
  // 5: isla con camino del mar (marea)
  () => { const g = graph(); const L = g.loop(32, (a) => [Math.cos(a) * 16 * 1.15, Math.sin(a) * 12 + Math.cos(a * 2) * 1.6], pat('brbfebrvbsbrbbefrbibrbbevbfbrbib'));
    g.N[L[0]].k = 'start'; g.N[L[22]].k = 'shrine'; g.N[L[6]].k = 'jct'; g.N[L[15]].k = 'jct'; g.N[L[27]].k = 'jct';
    const sea = g.path(L[6], L[20], 5, -9, pat('ebibe')); sea.forEach(i => g.N[i].sea = 1); g.N[sea[0]].tide = 1;
    const b = g.path(L[15], L[23], 3, -3, pat('fib')); g.N[b[0]].cost = 8; g.path(L[27], L[3], 4, 4, pat('rvsb'));
    return { N: g.N, start: L[0], shrine: L[22] }; },
  // 6: montaña en espiral hasta la cabeza de león (las casillas suben)
  () => { const g = graph(); const L = g.loop(34, (a) => [Math.cos(a) * 16.5 * 1.15, Math.sin(a) * 12.5 + Math.sin(a * 2) * 1.2], pat('brbrfbervbsbrbfbrebivbrbfbrsbrevbi'));
    g.N[L[0]].k = 'start'; g.N[L[21]].k = 'shrine'; g.N[L[5]].k = 'jct'; g.N[L[13]].k = 'jct'; g.N[L[26]].k = 'jct';
    const a = g.path(L[5], L[11], 3, -4, pat('evf')); g.N[a[0]].cost = 8; const b = g.path(L[13], L[19], 3, -3.5, pat('ifr')); g.N[b[0]].cost = 12; g.path(L[26], L[32], 3, 3, pat('rvb'));
    const sh = g.N[L[21]], sa = Math.atan2(sh.z, sh.x); g.N.forEach(n => { let d = Math.abs(Math.atan2(n.z, n.x) - sa); if (d > Math.PI) d = 2 * Math.PI - d; n.y = 7 * Math.pow(1 - d / Math.PI, 1.4); });
    return { N: g.N, start: L[0], shrine: L[21] }; }
];

// ---------- piezas de decoración ----------
const M = (c, o = {}) => new (T().MeshStandardMaterial)(Object.assign({ color: c, roughness: .6 }, o));
const shadowAll = (g) => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
const roof = (w, d, h, col) => { const TH = T(), g = new TH.Group(); const r = new TH.Mesh(new TH.ConeGeometry(Math.max(w, d) * .78, h, 4, 1), M(col, { roughness: .5 })); r.rotation.y = Math.PI / 4; r.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); r.position.y = h / 2; g.add(r);
  const eave = new TH.Mesh(new TH.BoxGeometry(w * 1.12, .12, d * 1.12), M(col)); g.add(eave); return g; };
const pagoda = (lv, body = 0xc8202a, rf = 0x3b3b44, s = 1) => { const TH = T(), g = new TH.Group(); let y = 0;
  for (let i = 0; i < lv; i++) { const w = (2.2 - i * .22) * s; const b = new TH.Mesh(new TH.BoxGeometry(w * .7, 1 * s, w * .7), M(body)); b.position.y = y + .5 * s; g.add(b); const r = roof(w * 1.25, w * 1.25, .55 * s, rf); r.position.y = y + 1.05 * s; g.add(r); y += 1.3 * s; }
  const sp = new TH.Mesh(new TH.CylinderGeometry(.05 * s, .08 * s, 2 * s, 8), M(0xd4af37, { metalness: .7, roughness: .3 })); sp.position.y = y + .9 * s; g.add(sp); return shadowAll(g); };
const hall = (w, d, body = 0xc8202a, rf = 0x2e3a3a) => { const TH = T(), g = new TH.Group(); const base = new TH.Mesh(new TH.BoxGeometry(w + .6, .4, d + .6), M(0xb8b0a0)); base.position.y = .2; g.add(base);
  for (let i = 0; i < 6; i++) { const c = new TH.Mesh(new TH.CylinderGeometry(.13, .13, 2, 10), M(body)); c.position.set(-w / 2 + i * w / 5, 1.4, d / 2); g.add(c); }
  const wall = new TH.Mesh(new TH.BoxGeometry(w * .95, 2, d * .8), M(0xf3e9d2)); wall.position.y = 1.4; g.add(wall); const r = roof(w * 1.3, d * 1.4, 1.4, rf); r.position.y = 2.45; g.add(r); return shadowAll(g); };
const torii = (s = 1, col = 0xe8453c) => { const TH = T(), g = new TH.Group(); [-1, 1].forEach(x => { const c = new TH.Mesh(new TH.CylinderGeometry(.14 * s, .17 * s, 2.6 * s, 12), M(col)); c.position.set(x * 1.05 * s, 1.3 * s, 0); g.add(c); });
  const b1 = new TH.Mesh(new TH.BoxGeometry(3 * s, .22 * s, .3 * s), M(0x222222)); b1.position.y = 2.7 * s; g.add(b1); const b2 = new TH.Mesh(new TH.BoxGeometry(2.6 * s, .16 * s, .22 * s), M(col)); b2.position.y = 2.2 * s; g.add(b2); return shadowAll(g); };
const chochin = (s = 1) => { const TH = T(), g = new TH.Group(); const b = new TH.Mesh(new TH.SphereGeometry(.6 * s, 20, 16), M(0xd7261e, { emissive: 0x7a0a00, emissiveIntensity: .4 })); b.scale.y = 1.25; g.add(b);
  [-.72, .72].forEach(y => { const c = new TH.Mesh(new TH.CylinderGeometry(.35 * s, .35 * s, .14 * s, 16), M(0x222222)); c.position.y = y * s; g.add(c); }); return shadowAll(g); };
const tree = (sakura = false, s = 1) => { const TH = T(), g = new TH.Group(); const tr = new TH.Mesh(new TH.CylinderGeometry(.14 * s, .22 * s, 1.3 * s, 8), M(0x7a4a26)); tr.position.y = .65 * s; g.add(tr);
  const cols = sakura ? [0xffb7d0, 0xffc8dc, 0xff9cc0] : [0x3fae4a, 0x58c35a, 0x2e9a5a]; for (let k = 0; k < 4; k++) { const c = new TH.Mesh(new TH.IcosahedronGeometry((.8 - k * .1) * s, 1), M(cols[k % 3], { flatShading: true, roughness: .8 })); c.position.set(rnd(-.35, .35) * s, (1.4 + k * .35) * s, rnd(-.35, .35) * s); g.add(c); } return shadowAll(g); };
const pine = (s = 1) => { const TH = T(), g = new TH.Group(); const tr = new TH.Mesh(new TH.CylinderGeometry(.12 * s, .18 * s, 1 * s, 8), M(0x6b4423)); tr.position.y = .5 * s; g.add(tr); for (let k = 0; k < 3; k++) { const c = new TH.Mesh(new TH.ConeGeometry((1.1 - k * .28) * s, 1.3 * s, 8), M(0x2f7d4a, { flatShading: true })); c.position.y = (1.3 + k * .6) * s; g.add(c); } return shadowAll(g); };
const fox = (s = 1) => { const TH = T(), g = new TH.Group(); const st = new TH.Mesh(new TH.BoxGeometry(.8 * s, .5 * s, .8 * s), M(0x9a9a9a)); st.position.y = .25 * s; g.add(st);
  const b = new TH.Mesh(new TH.SphereGeometry(.35 * s, 16, 12), M(0xf4f1ea)); b.scale.set(1, 1.4, 1); b.position.y = .9 * s; g.add(b); const h = new TH.Mesh(new TH.SphereGeometry(.24 * s, 16, 12), M(0xf4f1ea)); h.position.set(0, 1.45 * s, .08 * s); g.add(h);
  [-1, 1].forEach(x => { const e = new TH.Mesh(new TH.ConeGeometry(.08 * s, .25 * s, 6), M(0xf4f1ea)); e.position.set(x * .13 * s, 1.68 * s, .02 * s); g.add(e); }); const bib = new TH.Mesh(new TH.ConeGeometry(.3 * s, .3 * s, 12, 1, true), M(0xd7261e)); bib.position.y = 1.18 * s; bib.rotation.x = Math.PI; g.add(bib); return shadowAll(g); };
const fuji = () => { const TH = T(), g = new TH.Group(); const m = new TH.Mesh(new TH.ConeGeometry(28, 18, 48, 4, true), M(0x5a6e9a, { roughness: .9 })); m.position.y = 9; g.add(m); const sn = new TH.Mesh(new TH.ConeGeometry(9.5, 6, 48), M(0xffffff, { roughness: .7 })); sn.position.y = 15.2; g.add(sn); return g; };
const city = (n, neon) => { const TH = T(), g = new TH.Group(); for (let k = 0; k < n; k++) { const h = rnd(4, 16), b = new TH.Mesh(new TH.BoxGeometry(rnd(2, 4), h, rnd(2, 4)), M(neon ? 0x4a4a66 : 0xb9c2cc, neon ? { emissive: [0xff4d9a, 0x3dd6ff, 0xffd45a][k % 3], emissiveIntensity: .12 } : {})); b.position.set(rnd(-40, 40), h / 2, rnd(-6, 6)); g.add(b); } return g; };
const lanternStone = (s = 1) => { const TH = T(), g = new TH.Group(); const p = new TH.Mesh(new TH.CylinderGeometry(.12 * s, .18 * s, 1 * s, 8), M(0x9c978c)); p.position.y = .5 * s; g.add(p); const box = new TH.Mesh(new TH.BoxGeometry(.5 * s, .4 * s, .5 * s), M(0xb3ad9f, { emissive: 0xffb347, emissiveIntensity: .5 })); box.position.y = 1.15 * s; g.add(box); const r = new TH.Mesh(new TH.ConeGeometry(.5 * s, .35 * s, 4), M(0x8a857a)); r.rotation.y = Math.PI / 4; r.position.y = 1.5 * s; g.add(r); return shadowAll(g); };
// monje budista: túnica negra (koromo), kesa dorada, cabeza rapada, con pincel y libro de sellos
G.FZ_MONK = () => { const TH = T(), g = new TH.Group(); const skin = M(0xf2c9a0, { roughness: .7 });
  const robe = new TH.Mesh(new TH.CylinderGeometry(.42, .75, 1.7, 20), M(0x1d1d24, { roughness: .8 })); robe.position.y = .85; g.add(robe);
  const kesa = new TH.Mesh(new TH.CylinderGeometry(.47, .62, .9, 20, 1, true, -.3, 3.6), M(0xb8862b, { roughness: .6, side: 2 })); kesa.position.y = 1.05; kesa.rotation.y = .4; g.add(kesa);
  const sash = new TH.Mesh(new TH.TorusGeometry(.5, .05, 6, 24, Math.PI), M(0xd4af37, { metalness: .4 })); sash.position.set(0, 1.35, .05); sash.rotation.set(.3, 0, -.8); g.add(sash);
  const head = new TH.Mesh(new TH.SphereGeometry(.32, 24, 18), skin); head.position.y = 1.98; g.add(head); g.userData.head = head;
  [-1, 1].forEach(x => { const e = new TH.Mesh(new TH.SphereGeometry(.07, 8, 6), skin); e.position.set(x * .31, 1.96, 0); e.scale.set(.6, 1, 1); g.add(e);
    const eye = new TH.Mesh(new TH.BoxGeometry(.09, .015, .02), M(0x222222)); eye.position.set(x * .11, 2.02, .29); g.add(eye); });
  const arms = new TH.Group(); arms.position.y = 1.45; g.add(arms); g.userData.arms = arms;
  [-1, 1].forEach(x => { const a = new TH.Mesh(new TH.CylinderGeometry(.13, .18, .8, 10), M(0x1d1d24)); a.position.set(x * .38, -.15, .28); a.rotation.x = -1.1; arms.add(a); const hnd = new TH.Mesh(new TH.SphereGeometry(.09, 10, 8), skin); hnd.position.set(x * .3, -.32, .62); arms.add(hnd); });
  const brush = new TH.Group(); const bh = new TH.Mesh(new TH.CylinderGeometry(.025, .025, .45, 8), M(0x6b4423)); brush.add(bh); const tip = new TH.Mesh(new TH.ConeGeometry(.04, .1, 8), M(0x111111)); tip.position.y = -.27; tip.rotation.x = Math.PI; brush.add(tip); brush.position.set(.3, -.2, .66); arms.add(brush); g.userData.brush = brush;
  const beads = new TH.Mesh(new TH.TorusGeometry(.28, .03, 6, 24), M(0x4a2a12)); beads.position.set(0, 1.4, .38); beads.rotation.x = 1.2; g.add(beads);
  return shadowAll(g); };
const daruma = (s = 1, col = 0xd7261e) => { const TH = T(), g = new TH.Group(); const b = new TH.Mesh(new TH.SphereGeometry(.5 * s, 20, 16), M(col, { roughness: .35 })); b.scale.y = 1.1; b.position.y = .55 * s; g.add(b);
  const face = new TH.Mesh(new TH.CircleGeometry(.3 * s, 20), M(0xfff3e0)); face.position.set(0, .68 * s, .47 * s); g.add(face);
  [-1, 1].forEach(x => { const e = new TH.Mesh(new TH.CircleGeometry(.07 * s, 12), M(0x111111)); e.position.set(x * .12 * s, .72 * s, .48 * s); g.add(e); });
  const gold = new TH.Mesh(new TH.TorusGeometry(.2 * s, .03 * s, 6, 16, Math.PI), M(0xd4af37, { metalness: .5 })); gold.position.set(0, .4 * s, .45 * s); gold.rotation.z = Math.PI; g.add(gold); return shadowAll(g); };
G.FZ_DARUMA = daruma; G.FZ_PARTS = { torii, pine, tree, fox, lanternStone, hall, pagoda, roof, daruma };
const pavilion = (gold) => { const TH = T(), g = new TH.Group(); const mat = gold ? M(0xf0c230, { metalness: .3, roughness: .3, emissive: 0x7a5200, emissiveIntensity: .45 }) : M(0x4a3a2c, { roughness: .8 });
  const f1 = new TH.Mesh(new TH.BoxGeometry(4, 1.6, 3), gold ? M(0xf3efe2) : M(0xe9e4d6)); f1.position.y = .8; g.add(f1);
  const r1 = roof(4.8, 3.8, .7, gold ? 0x3a2f22 : 0x3a3a3a); r1.position.y = 1.6; g.add(r1);
  const f2 = new TH.Mesh(new TH.BoxGeometry(3.2, 1.3, 2.4), mat); f2.position.y = 2.6; g.add(f2);
  const r2 = roof(4.2, 3.4, .7, gold ? 0x3a2f22 : 0x3a3a3a); r2.position.y = 3.25; g.add(r2);
  if (gold) { const f3 = new TH.Mesh(new TH.BoxGeometry(2.2, 1.1, 1.8), mat); f3.position.y = 4.4; g.add(f3); const r3 = roof(3, 2.6, .9, 0x3a2f22); r3.position.y = 4.95; g.add(r3); const bird = new TH.Mesh(new TH.ConeGeometry(.18, .5, 6), mat); bird.position.y = 6.05; g.add(bird); }
  else { const silver = new TH.Mesh(new TH.BoxGeometry(3.25, .12, 2.45), M(0xd9dee6, { metalness: .3, roughness: .3 })); silver.position.y = 3.2; g.add(silver); const tip = new TH.Mesh(new TH.ConeGeometry(.16, .5, 6), M(0xd9dee6, { metalness: .3 })); tip.position.y = 4.15; g.add(tip); }
  return shadowAll(g); };
const lionHead = () => { const TH = T(), g = new TH.Group(), stone = M(0x8fa396, { roughness: .85, flatShading: true }), gold = M(0xd4a24a, { metalness: .4, roughness: .35 });
  const head = new TH.Mesh(new TH.SphereGeometry(4, 24, 18), stone); head.scale.set(1.25, 1, .9); head.position.y = 4.6; g.add(head);
  for (let k = 0; k < 9; k++) { const c = new TH.Mesh(new TH.TorusGeometry(.9, .35, 8, 16), stone); const a = -1.1 + k * .28; c.position.set(Math.sin(a) * 4.6, 7.3 + Math.cos(a * 1.5) * .9, -.5); c.rotation.y = a; g.add(c); }
  [-1, 1].forEach(x => { const eb = new TH.Mesh(new TH.SphereGeometry(1, 18, 14), M(0xf3f0e8)); eb.scale.set(1.1, .8, .5); eb.position.set(x * 1.8, 5.6, 3.1); g.add(eb); const ir = new TH.Mesh(new TH.SphereGeometry(.62, 16, 12), gold); ir.scale.z = .5; ir.position.set(x * 1.8, 5.6, 3.45); g.add(ir); const pu = new TH.Mesh(new TH.SphereGeometry(.3, 12, 8), M(0x111111)); pu.position.set(x * 1.8, 5.6, 3.72); g.add(pu); g.userData['eye' + x] = pu;
    const brow = new TH.Mesh(new TH.TorusGeometry(1.1, .3, 8, 16, Math.PI), stone); brow.position.set(x * 1.8, 6.1, 3); brow.rotation.z = x * .15; g.add(brow); });
  const nose = new TH.Mesh(new TH.SphereGeometry(1, 16, 12), stone); nose.scale.set(1.3, .8, .9); nose.position.set(0, 4.4, 3.4); g.add(nose);
  const mouth = new TH.Mesh(new TH.BoxGeometry(5.6, 2.6, 2), M(0x1d1712)); mouth.position.set(0, 2.1, 2.6); g.add(mouth);
  const jaw = new TH.Mesh(new TH.BoxGeometry(6.4, .9, 3.4), stone); jaw.position.set(0, .45, 2.4); g.add(jaw); const lip = new TH.Mesh(new TH.BoxGeometry(6.2, .6, 1), stone); lip.position.set(0, 3.6, 3.3); g.add(lip);
  for (let k = 0; k < 8; k++) { const x = -2.6 + k * .74; const tt = new TH.Mesh(new TH.BoxGeometry(.5, .45, .3), M(0xf3f0e8)); tt.position.set(x, 3.15, 3.5); g.add(tt); }
  [-1, 1].forEach(x => { const f = new TH.Mesh(new TH.ConeGeometry(.32, 1.1, 8), gold); f.rotation.x = Math.PI; f.position.set(x * 2.4, 2.8, 3.6); g.add(f); const f2 = new TH.Mesh(new TH.ConeGeometry(.3, .9, 8), gold); f2.position.set(x * 2.6, 1.3, 3.6); g.add(f2); });
  const stage = new TH.Mesh(new TH.BoxGeometry(4.6, .2, 1.6), M(0xc8202a)); stage.position.set(0, 1, 2.8); g.add(stage); for (let k = 0; k < 6; k++) { const ch = chochin(.28); ch.position.set(-2 + k * .8, 3, 2.9); g.add(ch); }
  return shadowAll(g); };
// templo final de cada tablero (estructura 3D estilizada)
const TEMPLE = {
  sensoji: () => { const g = new (T().Group)(); const h = hall(5, 3.4, 0xc8202a, 0x2e3a3a); g.add(h); const gate = new (T().Group)(); const gb = hall(3.4, 1.6, 0xc8202a, 0x2e3a3a); gate.add(gb); const ch = chochin(1.3); ch.position.set(0, 1.4, 1.2); gate.add(ch); gate.position.set(-6.5, 0, 1.5); gate.rotation.y = .5; g.add(gate); const p = pagoda(5, 0xc8202a, 0x2e3a3a, .9); p.position.set(6, 0, -1); g.add(p); return g; },
  chureito: () => { const g = new (T().Group)(); const p = pagoda(5, 0xe8453c, 0x34343c, 1.05); g.add(p); for (let i = 0; i < 4; i++) { const t = tree(true, 1.2); t.position.set(rnd(-4, 4), 0, rnd(1.5, 3.5)); g.add(t); } return g; },
  katsuoji: () => { const g = new (T().Group)(); const gate = hall(4.2, 2.2, 0xd7261e, 0x3b3b44); g.add(gate); const p = pagoda(3, 0xd7261e, 0x3b3b44, .9); p.position.set(-5.5, 0, -1); g.add(p);
    for (let k = 0; k < 14; k++) { const d = daruma(rnd(.5, .9)); d.position.set(rnd(-5, 5), 0, rnd(2.2, 4)); d.rotation.y = rnd(-.4, .4); g.add(d); } return g; },
  kinkakuji: () => { const TH = T(), g = new TH.Group(); const pond = new TH.Mesh(new TH.CircleGeometry(6.5, 40), M(0x3c8fbf, { roughness: .1, metalness: .3 })); pond.rotation.x = -Math.PI / 2; pond.position.set(0, .03, -1); pond.scale.x = 1.4; g.add(pond);
    const pv = pavilion(true); pv.position.set(0, 0, -2.5); g.add(pv); const refl = pavilion(true); refl.scale.y = -1; refl.position.set(0, .02, -2.5); refl.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .35; } }); g.add(refl);
    for (let k = 0; k < 4; k++) { const pi = pine(rnd(.8, 1.1)); pi.position.set(rnd(-7, 7), 0, rnd(-6, -4)); g.add(pi); } return g; },
  yasaka: () => { const g = new (T().Group)(); const h = lionHead(); h.scale.setScalar(.85); g.add(h); [-1, 1].forEach(x => { const l = lanternStone(1.4); l.position.set(x * 5, 0, 3.5); g.add(l); }); return g; },
  ginkakuji: () => { const TH = T(), g = new TH.Group(); const pv = pavilion(false); pv.position.set(-2.5, 0, -1.5); g.add(pv);
    const sand = new TH.Mesh(new TH.BoxGeometry(6, .12, 4), M(0xece6d6, { roughness: 1 })); sand.position.set(3, .06, 0); g.add(sand);
    for (let k = 0; k < 6; k++) { const ln = new TH.Mesh(new TH.BoxGeometry(6, .02, .06), M(0xd2c9b2)); ln.position.set(3, .13, -1.6 + k * .6); g.add(ln); }
    const cone = new TH.Mesh(new TH.CylinderGeometry(.9, 1.5, 1.2, 24), M(0xf3efe2, { roughness: 1 })); cone.position.set(4.2, .7, .4); g.add(cone);
    const moss = new TH.Mesh(new TH.CircleGeometry(3, 24), M(0x4f7d32, { roughness: 1 })); moss.rotation.x = -Math.PI / 2; moss.position.set(-3, .04, 2); g.add(moss); return g; }

};
// decoración de cada tablero
G.FZ_DECOR = (bi, st, S) => {
  const TH = T(), s = st.s, B = G.FZ_BOARDS[bi], N = S.nodes, near = (x, z, d = 2.3) => N.some(n => Math.hypot(n.x - x, n.z - z) < d);
  const shrine = N[S.shrineAt], tg = (TEMPLE[B.id] || (() => new TH.Group()))(); const ang = Math.atan2(shrine.x, shrine.z); const sy = shrine.y || 0; tg.position.set(shrine.x * 1.38, sy, shrine.z * 1.38); tg.rotation.y = ang + Math.PI; s.add(tg); S.templeObj = tg; if (sy > .5) { const pl = new TH.Mesh(new TH.CylinderGeometry(7, 9, sy + 1, 24), M(0x8a7a5a, { flatShading: true })); pl.position.set(shrine.x * 1.25, (sy - 1) / 2, shrine.z * 1.25); pl.receiveShadow = true; s.add(pl); }
  const monk = G.FZ_MONK(); monk.position.set(shrine.x * 1.17, sy, shrine.z * 1.17); monk.rotation.y = ang + Math.PI; s.add(monk); S.monk = monk; st.upd.push((t) => { monk.userData.head.rotation.x = Math.sin(t * 1.2) * .05; });
  const XS = G.FZ_SCENE && G.FZ_SCENE[B.id]; if (XS && XS.decor) {
    const result = XS.decor(st, S, B);
    try { G.FZ_PAIS?.borders?.(st, S, B.id); } catch (e) { console.warn('jardines', e); }
    return result;
  }
  const place = (obj, n, r0, r1, avoid = 2.3) => { for (let k = 0, tries = 0; k < n && tries < n * 20; tries++) { const a = rnd(0, 6.28), r = rnd(r0, r1), x = Math.cos(a) * r * 1.2, z = Math.sin(a) * r * .85; if (near(x, z, avoid) || Math.hypot(x - tg.position.x, z - tg.position.z) < 6) continue; const o = obj(); o.position.set(x, 0, z); o.rotation.y = rnd(0, 6.28); s.add(o); k++; } };
  if (B.id === 'sensoji' || B.id === 'chureito' || B.id === 'ginkakuji') { const occ = []; N.forEach((n, i) => { if (i % 4 || n.k === 'shrine' || Math.hypot(n.x - shrine.x, n.z - shrine.z) < 7) return; const m = N[n.nx[0]]; if (!m) return; const dx = m.x - n.x, dz = m.z - n.z, L = Math.hypot(dx, dz) || 1; [-1, 1].forEach(sd => { const t2 = tree(true, rnd(.95, 1.15)); t2.position.set(n.x - dz / L * 2.5 * sd, 0, n.z + dx / L * 2.5 * sd); t2.rotation.z = sd * .12; s.add(t2); occ.push(t2); }); });
    const v = new TH.Vector3(); st.upd.push(() => { const c = st.cam.position, a = st.camAt, ab = v.copy(a).sub(c), L2 = ab.lengthSq(); occ.forEach(o => { const q = o.position, k = Math.max(0, Math.min(1, ((q.x - c.x) * ab.x + (q.y + 2 - c.y) * ab.y + (q.z - c.z) * ab.z) / L2)); const px = c.x + ab.x * k - q.x, py = c.y + ab.y * k - q.y - 2, pz = c.z + ab.z * k - q.z; o.visible = !(k < .92 && px * px + py * py + pz * pz < 6.5) && c.distanceTo(q) > 3.5; }); }); }
  if (B.id === 'sensoji' || B.id === 'ginkakuji') { const f = fuji(); f.scale.setScalar(.7); f.position.set(-35, -1, -95); s.add(f); }
  if (B.id === 'sensoji') { place(() => tree(false, rnd(.9, 1.3)), 16, 17, 22); place(() => tree(true, 1), 8, 2, 8); place(() => lanternStone(1), 10, 3, 9);
    for (let k = 0; k < 8; k++) { const stall = new TH.Group(); const b = new TH.Mesh(new TH.BoxGeometry(1.6, 1.4, 1.2), M(0xf3e9d2)); b.position.y = .7; stall.add(b); const r = roof(1.9, 1.5, .5, 0xc8202a); r.position.y = 1.45; stall.add(r); shadowAll(stall); stall.position.set(-6 + (k % 4) * 2.2, 0, k < 4 ? -2.6 : 2.6); s.add(stall); }
    const c = city(26, false); c.position.z = -45; s.add(c); const tower = new TH.Mesh(new TH.CylinderGeometry(.3, 1.6, 40, 8), M(0xd8e4ee, { metalness: .4 })); tower.position.set(30, 20, -55); s.add(tower); }
  if (B.id === 'chureito') { const f = fuji(); f.position.set(0, -1, -70); s.add(f); const lake = new TH.Mesh(new TH.CircleGeometry(20, 40), M(0x3fa7d6, { roughness: .15, metalness: .2 })); lake.rotation.x = -Math.PI / 2; lake.position.set(0, -.45, -30); lake.scale.y = .5; s.add(lake);
    place(() => tree(true, rnd(1, 1.5)), 22, 16, 22); place(() => tree(true, 1), 6, 2, 7); place(() => pine(rnd(.9, 1.3)), 10, 17, 23); }
  if (B.id === 'katsuoji') { place(() => tree(false, rnd(.9, 1.3)), 16, 17, 22); place(() => daruma(rnd(.6, 1.1)), 26, 3, 14, 1.6); place(() => lanternStone(1.1), 8, 3, 10);
    const hill = new TH.Mesh(new TH.SphereGeometry(40, 32, 16), M(0xb55a2a, { roughness: 1 })); hill.position.set(0, -26, -70); s.add(hill); const hill2 = new TH.Mesh(new TH.SphereGeometry(30, 24, 12), M(0xd98a3a, { roughness: 1 })); hill2.position.set(-40, -18, -55); s.add(hill2); }
  if (B.id === 'kinkakuji') { place(() => pine(rnd(1, 1.6)), 28, 16, 24); place(() => fox(1), 4, 3, 9); place(() => lanternStone(1), 8, 3, 10); place(() => tree(false, 1), 6, 2, 8);
    const hill = new TH.Mesh(new TH.SphereGeometry(40, 32, 16), M(0x3e7d3a, { roughness: 1 })); hill.position.set(0, -24, -70); s.add(hill); }
  if (B.id === 'yasaka') { place(() => pine(rnd(1, 1.5)), 26, 17, 24); place(() => lanternStone(1), 8, 3, 9); const sh = shrine, mtn = new TH.Mesh(new TH.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0x7a8f5e, { flatShading: true })); mtn.scale.set(15, (sh.y || 0) * .75, 13); mtn.position.set(sh.x * 1.05, -.05, sh.z * 1.05); mtn.receiveShadow = true; s.add(mtn); const c = city(36, false); c.position.z = -48; s.add(c); }
  if (B.id === 'ginkakuji') { place(() => pine(rnd(1, 1.5)), 22, 16, 23); place(() => lanternStone(1), 10, 3, 9); place(() => tree(false, rnd(.8, 1.1)), 8, 2, 9);
    const mt = new TH.Mesh(new TH.ConeGeometry(32, 20, 32), M(0x4f7d4a, { flatShading: true })); mt.position.set(-20, 7, -70); s.add(mt);
    for (let k = 0; k < 7; k++) { const bam = new TH.Mesh(new TH.CylinderGeometry(.08, .08, 5, 6), M(0x7fae4a)); bam.position.set(22 + rnd(-3, 3), 2.5, -14 + rnd(-3, 3)); s.add(bam); } }
};

// Tanuki, el anfitrión de la fiesta (diseño propio inspirado en la figura tradicional: sombrero de paja, botella y linterna)
G.FZ_TANUKI = () => { const TH = T(), g = new TH.Group(), fur = M(0x8a5a32, { roughness: .8 }), dark = M(0x3a2618, { roughness: .8 }), cream = M(0xf3e2c0, { roughness: .7 });
  const body = new TH.Mesh(new TH.SphereGeometry(.85, 28, 20), fur); body.scale.set(1, 1.05, .95); body.position.y = .95; g.add(body);
  const belly = new TH.Mesh(new TH.SphereGeometry(.62, 24, 18), cream); belly.scale.set(1, 1.05, .7); belly.position.set(0, .85, .42); g.add(belly);
  [-1, 1].forEach(x => { const f = new TH.Mesh(new TH.SphereGeometry(.24, 14, 10), dark); f.scale.set(1, .55, 1.4); f.position.set(x * .38, .12, .25); g.add(f); });
  const head = new TH.Group(); head.position.y = 2.05; g.add(head); g.userData.head = head;
  const hd = new TH.Mesh(new TH.SphereGeometry(.58, 26, 20), fur); hd.scale.set(1.08, .95, 1); head.add(hd);
  const muzzle = new TH.Mesh(new TH.SphereGeometry(.3, 18, 12), cream); muzzle.scale.set(1.2, .8, 1); muzzle.position.set(0, -.12, .45); head.add(muzzle);
  const nose = new TH.Mesh(new TH.SphereGeometry(.09, 12, 8), M(0x1a1010, { roughness: .3 })); nose.position.set(0, -.04, .74); head.add(nose);
  [-1, 1].forEach(x => { const mask = new TH.Mesh(new TH.SphereGeometry(.2, 14, 10), dark); mask.scale.set(1.25, .8, .5); mask.position.set(x * .23, .06, .46); head.add(mask);
    const eye = new TH.Mesh(new TH.SphereGeometry(.075, 12, 8), M(0x111111, { roughness: .2 })); eye.position.set(x * .21, .08, .55); head.add(eye);
    const sh = new TH.Mesh(new TH.SphereGeometry(.025, 6, 4), M(0xffffff, { emissive: 0xffffff })); sh.position.set(x * .21 + .03, .11, .62); head.add(sh);
    const ear = new TH.Mesh(new TH.SphereGeometry(.16, 12, 8), dark); ear.scale.set(1, 1.1, .6); ear.position.set(x * .4, .44, 0); head.add(ear); });
  const smile = new TH.Mesh(new TH.TorusGeometry(.09, .018, 6, 16, Math.PI), M(0x1a1010)); smile.rotation.z = Math.PI; smile.position.set(0, -.2, .7); head.add(smile);
  // sombrero de paja
  const hat = new TH.Group(); hat.position.y = .45; hat.rotation.z = -.12; head.add(hat); const straw = M(0xd9b45a, { roughness: .9, flatShading: true });
  const brim = new TH.Mesh(new TH.ConeGeometry(1.05, .38, 24, 1, true), M(0xd9b45a, { roughness: .9, side: 2, flatShading: true })); hat.add(brim); const top = new TH.Mesh(new TH.ConeGeometry(.45, .4, 16), straw); top.position.y = .2; hat.add(top);
  const band = new TH.Mesh(new TH.TorusGeometry(.42, .04, 6, 20), M(0x2b6cd6)); band.rotation.x = Math.PI / 2; band.position.y = .08; hat.add(band);
  // brazos: izquierdo con botella, derecho saluda
  const armL = new TH.Group(); armL.position.set(-.75, 1.35, .1); g.add(armL); const aL = new TH.Mesh(new TH.CylinderGeometry(.13, .16, .65, 10), fur); aL.position.y = -.3; aL.rotation.z = .35; armL.add(aL);
  const bottle = new TH.Group(); bottle.position.set(-.25, -.65, .15); armL.add(bottle); const bb = new TH.Mesh(new TH.SphereGeometry(.22, 14, 10), M(0xf3efe2, { roughness: .4 })); bb.scale.y = 1.2; bottle.add(bb); const bn = new TH.Mesh(new TH.CylinderGeometry(.06, .1, .25, 10), M(0xf3efe2)); bn.position.y = .3; bottle.add(bn);
  const lab = new TH.Mesh(new TH.BoxGeometry(.2, .2, .02), M(0xc8102e)); lab.position.set(0, 0, .22); bottle.add(lab);
  const armR = new TH.Group(); armR.position.set(.75, 1.35, .1); g.add(armR); g.userData.armR = armR; const aR = new TH.Mesh(new TH.CylinderGeometry(.13, .16, .65, 10), fur); aR.position.y = -.3; aR.rotation.z = -.35; armR.add(aR);
  const lan = chochin(.32); lan.position.set(.25, -.85, .1); armR.add(lan);
  const tail = new TH.Group(); tail.position.set(0, .5, -.75); g.add(tail); for (let k = 0; k < 4; k++) { const t = new TH.Mesh(new TH.SphereGeometry(.3 - k * .03, 12, 8), k % 2 ? dark : fur); t.position.set(0, k * .12, -k * .2); tail.add(t); } g.userData.tail = tail;
  return shadowAll(g); };

// pétalos de cerezo (u hojas de arce en otoño) que caen y giran con el viento
G.FZ_PETALS = (st, B) => { const TH = T(), autumn = B.id === 'katsuoji' || B.id === 'kinkakuji', N = 160, cols = autumn ? [0xe8532a, 0xf09a2a, 0xd7261e, 0xffc21a] : [0xffc4d6, 0xffb0c8, 0xffe0ea, 0xff9ab8];
  const geo = new TH.PlaneGeometry(.22, .16), ms = cols.map(c => new TH.MeshBasicMaterial({ color: c, side: 2, transparent: true, opacity: .92 })), arr = [];
  for (let k = 0; k < N; k++) { const m = new TH.Mesh(geo, ms[k % ms.length]); m.position.set(rnd(-26, 26), rnd(0, 16), rnd(-22, 22)); st.s.add(m); arr.push({ m, v: rnd(.5, 1.1), w: rnd(0, 6), s: rnd(1.5, 3) }); }
  st.upd.push((t, dt) => { if (!arr[0].m.parent) return; arr.forEach(p => { const m = p.m; m.position.y -= p.v * dt; m.position.x += (Math.sin(t * .7 + p.w) * .6 + .5) * dt; m.position.z += Math.cos(t * .5 + p.w) * .3 * dt; m.rotation.x += p.s * dt; m.rotation.z += p.s * .7 * dt; if (m.position.y < 0) { m.position.y = rnd(12, 16); m.position.x = rnd(-26, 26); m.position.z = rnd(-22, 22); } }); }); };
// casillas del mar con marea (tablero 5)
G.FZ_TIDE = (S, low) => { S.nodes.forEach((n, i) => { if (!n.sea || !S.tiles[i]) return; S.tiles[i].g.position.y = low ? 0 : -.9; S.tiles[i].g.visible = true; }); };
})();
