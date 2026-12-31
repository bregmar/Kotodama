"""Colección familiar y reglas de selección exclusivas del salón de tvOS."""
from pathlib import Path
import sys

D=Path(sys.argv[1])
def fuente(nombre):
    return Path(__file__).with_name(nombre+'.js').read_text()
def editar(nombre,*pares):
    p=D/(nombre+'.js')
    s=p.read_text()
    for viejo,nuevo in pares:
        if s.count(viejo)!=1:
            raise ValueError((p.name,viejo[:100],s.count(viejo)))
        s=s.replace(viejo,nuevo)
    p.write_text(s)
def tramo(nombre,desde,hasta):
    s=(D/(nombre+'.js')).read_text()
    a=s.index(desde)
    return s[a:s.index(hasta,a)]

# La portada ya ha añadido las fichas de Arcade a testReg. Mantener sus
# controles y jugadores CPU de relleno sin duplicar la selección.
editar('fiesta',
    ('const G = K.games = K.games || {}; const AR =',fuente('sorteo')+'\nconst G = K.games = K.games || {}; const AR ='),
    ("const TTYPE = { g:", "const TTYPE = { a:['','Arcade','Shibuya'], g:"),
    ("const miniList = () => ['g', 'e', 'd', 's']", "const miniList = () => ['g', 'e', 'd', 's', 'a']"),
    (tramo('fiesta','  const arc = !!window.modoArcade','  let ft ='),"""  const totalTV=miniList(), key=x=>x.t+':'+x.k;
  const L=totalTV.filter(x=>sorteoTV.abiertos().has(key(x)));
  const decir=sorteoTV.L;
"""),
    (" if (arc) ft = 'all';",""),
    ("modal fz-test${arc ? ' solo-arcade' : ''}", "modal fz-test"),
    ("${arc ? 'Arcade' : 'Minijuegos'}</h2>", "${decir('Minijuegos','Minigames')} · ${L.length} / ${totalTV.length}</h2>"),
    ('  const choose = x => {\n    if (x) try', '''  const choose = x => {
    if(x&&!sorteoTV.abiertos().has(key(x)))return;
    if (x) try'''),
    ("    list.innerHTML = xs.length ? xs.map(x => {", """    const faltan=totalTV.filter(x=>ft==='all'||ft===x.t).length-xs.length;
    list.innerHTML = xs.length ? xs.map(x => {"""),
    ("""    }).join('') : '<div class="fz-empty">No hay coincidencias.<button>Mostrar todos</button></div>';""",
    """    }).join('') : '';
    if(faltan&&!q){
      const bloque=document.createElement('div');bloque.className='kt-por-ver';
      const pista=ft==='a'?decir('Juega en Shibuya o incluye Arcade en las rondas tras completar ese mapa.','Play in Shibuya or mix Arcade into rounds after finishing that board.'):
        ft==='d'?decir('Descubre duelos en las casillas de duelo.','Find duels on duel spaces.'):
        ft==='s'?decir('Prueba las casillas de premio.','Try landing on a prize space.'):
        decir('Juega en un tablero. Cuando la ruleta se detenga, podrás repetir aquí el juego elegido.','Play a board. When the reel stops you can replay the chosen game here.');
      bloque.innerHTML='<b>???  ·  '+faltan+' '+decir('por descubrir','to discover')+'</b>'+pista;
      list.append(bloque);
    }"""),
    ("    if (!xs.length) $('button', list).onclick = () => { input.value = ''; $('[data-ft=\"all\"]', o).click(); };",""),
    ('<div class="fz-el-bot"><p class="fz-el-note">','${sorteoTV.ajuste()}<div class="fz-el-bot"><p class="fz-el-note">'),
    ("    if(carrera){\n      G.FZ_POSTAL.pintar", """    sorteoTV.conectar($('#fz-mezcla',ov),()=>ks('move'));
    if(carrera){
      G.FZ_POSTAL.pintar"""),
    ('  S = { st, bi, pl: players.map', '  S = { st, bi, mezclaTV:!test && (res?!!res.mezclaTV:sorteoTV.opcion()), ultimaTV:res?.ultimaTV, pl: players.map'),
    ('  bag: s.bag || null, lastMini:', '  mezclaTV:!!s.mezclaTV, ultimaTV:s.ultimaTV, bag: s.bag || null, lastMini:'),
    ('  let estampa;\n  try { estampa=',"""  const estrenoTV=!S.test&&G.FZ_BOARDS[S.bi].id==='shibuya'&&!sorteoTV.habilitado();
  let estampa;
  try { estampa="""),
    ('  const gs = lines.filter(l => l.st);',"""  if(estrenoTV&&sorteoTV.habilitado()){
    await banner(sorteoTV.L('<b>¡Arcade desbloqueado!</b><small>Actívalo al elegir las rondas de cualquier tablero.</small>',
      '<b>Arcade unlocked!</b><small>Mix in arcade games when choosing rounds on any board.</small>'),3200,'nb gold');
    if(S!==partida)return;
  }
  const gs = lines.filter(l => l.st);"""))

# Conservar el descanso de diez rondas y el reparto de modos de equipos.
# El formato se fija antes de formar las tarjetas, nunca el ganador.
editar('fiesta-equipos',
    ("      const k = pickKey(S,m);", """      if(G.FZ_SORTEO){
        const X=G.FZ_SORTEO;
        const libres=keysFor(m).filter(k=>!S.tcuando?.[k]||S.round-S.tcuando[k]>=10);
        const entradas=X.fichas('e',TEAM,libres);
        if(m==='2v2')entradas.push(...X.arcade(S,'equipos',4));
        const lote=X.preparar(entradas,S.ultimaTV);
        if(!lote)continue;
        const k=lote.sale.k;
        if(lote.sale.t==='e'){
          (S.tcuando||={})[k]=S.round;
          if(S.tbag[m])S.tbag[m]=S.tbag[m].filter(v=>v!==k);
        }
        S.lastMode=m;
        return Object.assign({mode:m,k,lote},split(S,m));
      }
      const k = pickKey(S,m);"""))
# En otros tableros se comparte el reparto de premios y el cierre del salón
# pero no se crea una visita al mundo secreto ni se cambia el mapa.
editar('fiesta-pixel',
    (tramo('fiesta-pixel','async function elegir(A,indices,duelo){','function puestos('),"""async function elegir(A,indices,duelo){
  return G.FZ_SORTEO.girarArcade(A.S,opciones(A.S,duelo));
}
"""),
    ('async function partida(A,E,duelo){','async function partida(A,E,duelo,mixto,parejas){'),
    ('  if(!disponibles(s,!!duelo).length)return;', '  if(!mixto&&!disponibles(s,!!duelo).length)return;'),
    ('  if(!duelo&&s.mec.pixel.cobrado===s.round)return true;',"""  const estado=mixto?(s.salonTV ||= {visitas:[],semilla:s.seed||0}):s.mec.pixel;
  if(!duelo&&estado.cobrado===s.round)return true;"""),
    ('    m=await elegir(A,indices,!!duelo);','    m=mixto||await elegir(A,indices,!!duelo);'),
    ("  if(m.modo==='equipos'){\n    const b=(s.round+s.mec.pixel.semilla)%3+1;", """  if(parejas)indices.splice(0,indices.length,...parejas[0],...parejas[1]);
  else if(m.modo==='equipos'){
    const b=(s.round+estado.semilla)%3+1;"""),
    ('  const registro=s.mec.pixel.visitas;', '  const registro=estado.visitas;'),
    ('  s.mec.pixel.cobrado=s.round;', '  estado.cobrado=s.round;'),
    ('  }else G.FZ_ALBUM?.reto(s,m.id,Object.assign([...orden],{sc}));',"""  }else {
    G.FZ_ALBUM?.reto(s,m.id,Object.assign([...orden],{sc}));
    if(mixto&&s.album?.ajustada?.id===m.id&&s.album.ajustada.r===s.round)s.album.ajustada.arcade=true;
  }"""))
editar('fiesta',
    ('const miniTime = async',fuente('revelacion')+'\nsorteoTV.girarArcade=girarArcadeTV;\nconst miniTime = async'),
    ('const minijuegoPixel = duelo =>','const minijuegoPixel = (duelo,mixto,parejas) =>'),
    ('repartirEmpates,music,guardarPodio},duelo);','repartirEmpates,music,guardarPodio},duelo,mixto,parejas);'),
    ('if (tp) return teamRound(tp);','''if (tp){
    if(tp.lote?.sale.t==='a'){
      await giroTV(tp.lote);
      if(S!==partida)return;
      return minijuegoPixel(null,tp.lote.sale.M,tp.teams);
    }
    return teamRound(tp);
  }'''),
    (tramo('fiesta','  if (S.bag?.length && !MINI','  if (S !== partida) return;\n  const skip = await miniIntro(M, S.pl,'),"""  let k=S.forceMini;
  if(!k&&!S.test){
    const opciones=sorteoTV.fichas('g',MINI,Object.keys(MINI).filter(k=>MINI[k]?.run));
    opciones.push(...sorteoTV.arcade(S,'todos',S.pl.length));
    const lote=sorteoTV.preparar(opciones,S.ultimaTV);
    if(!lote)return;
    await giroTV(lote);
    if(S!==partida)return;
    if(lote.sale.t==='a')return minijuegoPixel(null,lote.sale.M);
    k=lote.sale.k;
  }
  if(!k)k=bolsaGrupo(Object.keys(MINI),S.lastMini).pop();
  const M=MINI[k];S.lastMini=k;
"""),
    ('await miniTime(tp.k, M, G.FZ_TEAM);','if(tp.lote)await giroTV(tp.lote);else await miniTime(tp.k, M, G.FZ_TEAM);'),
    ('  const salida = await miniIntro(M, pl,',"""  if(!S.test&&!S.forceSub){
    const duelo=pl.length===2,registro=duelo?G.FZ_DUEL:G.FZ_SOLO;
    const opciones=sorteoTV.fichas(duelo?'d':'s',registro,Object.keys(registro).filter(k=>registro[k]?.run));
    if(duelo)opciones.push(...sorteoTV.arcade(S,'duelo',2));
    const lote=sorteoTV.preparar(opciones,S.ultimaTV);
    if(lote){
      await giroTV(lote);
      if(S?.st!==S0.st)return duelo?[]:0;
      if(lote.sale.t==='a')return (await minijuegoPixel(pl.map(p=>S.pl.indexOf(p)),lote.sale.M))||[];
      M=lote.sale.M;
    }
  }
  const salida = await miniIntro(M, pl,"""),
    (tramo('fiesta','const pickSub = (REG, key)','const vsSpace ='),"""const pickSub = REG => REG[S.forceSub] || REG[Object.keys(REG)[0]];
"""),
    ("G._fzMiniTime = (k) => miniTime(k, MINI[k]);","""G._fzMiniTime = k => giroTV(sorteoTV.preparar(
    sorteoTV.fichas('g',MINI,Object.keys(MINI)),null),true);"""))
editar('gamepad',
    ("'.fz-el-th, .fz-el-rc, [data-hc], [data-vl]'","'.fz-el-th, .fz-el-rc, [data-hc], [data-vl], #fz-mezcla'"),
    ('    if (!rounds.length) return;',"""    const mezcla=group('#fz-mezcla')[0];
    if(!rounds.length){
      if(mezcla&&go)select(focus===go?mezcla:go);
      return;
    }"""),
    ('    if (go) lines.push([go]);','    if (go) lines.push(mezcla?[mezcla,go]:[go]);'))

# El salón permite pasar de una prueba individual a otra para cuatro.
# Se conserva la mesa cuando sirve y se abre selección si faltan jugadores.
editar('fiesta',
    ('const testM = (x) => x && testReg(x.t)[x.k];', '''const testM = (x) => x && testReg(x.t)[x.k];
const plazasTV = x => x.t==='e' ? (testM(x).sz?.includes('2v1')?3:4) :
  x.t==='a' ? testM(x).min : x.t==='s'?1:2;'''),
    ("if (test && test.t === 'a') while (pl.length < testM(test).min)", "if (test) while (pl.length < plazasTV(test))"),
    ("if (!nx) { leave(); return; } S.test = nx;", '''if (!nx) { leave(); return; }
      if(S.pl.length<plazasTV(nx)){
        const P=K.cur();leave();fiestaMain(P,null,nx);return;
      }
      S.test = nx;'''))
