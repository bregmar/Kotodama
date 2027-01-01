"""Transformaciones exclusivas del juego de salón. Fallar si cambia un punto de integración."""
from pathlib import Path
import sys
def v(nombre, *pares):
    f=Path(sys.argv[1])/(nombre+'.js')
    texto=f.read_text()
    for viejo,nuevo in pares:
        assert texto.count(viejo)==1,(nombre,viejo[:70],texto.count(viejo))
        texto=texto.replace(viejo,nuevo)
    f.write_text(texto)

v('fiesta',
  ("fetch('snd/termino.mp3')","fetch(window.KFJ?.en?'snd/final-en.mp3':'snd/final-es.mp3')"),
  ('neko:.56,inoshishi:.64','neko:.31,inoshishi:.64'),
  ('if(jugado)G.FZ_CUENTOS?.resultado',"""if(jugado)await G.FZ_FAMILIA?.mostrar('g',k,S.pl,order);
    if(S!==partida)return;
    if(jugado)G.FZ_CUENTOS?.resultado"""),
  ('if (pl.length===2 && !sinGanador(res))',"""await G.FZ_FAMILIA?.mostrar(pl.length===2?'d':'s',M,pl,res);
    if (S?.st !== S0.st) return res;
    if (pl.length===2 && !sinGanador(res))"""),
  ('win = r && (r.win === 0 || r.win === 1) ? r.win : -1;',"""win = r && (r.win === 0 || r.win === 1) ? r.win : -1;
      await G.FZ_FAMILIA?.mostrar('e',M,S.pl,r,tp.teams);if(S!==partida)return;"""))
v('fiesta-arcade-sala',
  ("      $('.fxa-texto b').textContent=titulo;", """      const marcaTV=!practica&&!opciones.practica&&!opciones.demo&&!opciones.ensayo&&
        G.FZ_FAMILIA?.guardar('a',id,indices.map(i=>S.pl[i]),res);
      $('.fxa-texto b').textContent=marcaTV?.titulo||titulo;"""),
  ("$('.fxa-texto span').textContent=res.ganadores.map", "$('.fxa-texto span').textContent=marcaTV?.detalle||res.ganadores.map"))
# Usar las mallas articuladas, incluido el repliegue al cerrar a mitad de carga.
v('fiesta-despertar',
  ('function espejo(st){',"function espejo(st,pj='ryu'){"),
  ("raiz.name='Ryū del espejo';","raiz.name=pj==='ryu'?'Ryū del espejo':pj;"),
  ("'img/fiesta/pj-cut/ryu-luz.webp'","'img/fiesta/pj-cut/'+pj+'-luz.webp'"),
  ("G._fzPjMon('ryu',2.95)","G._fzPjMon(pj,2.95)"),
  ("if(id==='kinkakuji')return espejo(st);","""const invitado={kinkakuji:'ryu',sensoji:'neko',shibuya:'kitsune',chureito:'tengu',kasuga:'kodama',yasaka:'raijin'}[id];
  if(invitado)return espejo(st,invitado);"""))
# Función de la curva sin derivadas bruscas en el apoyo. La mezcla responde a distancia recorrida.
v('fiesta-zancada',("salto:(id,t)=>activo()&&id==='neko'?.18*Math.sin(t*Math.PI)**2:0", """salto:(id,t)=>{
    if(!activo()||id!=='neko'||t<=0||t>=1)return 0;
    const impulso=Math.max(0,Math.min(1,(t-.12)/.69));
    return .069*Math.sin(impulso*Math.PI)**2+.014*Math.sin(2*t*Math.PI)**2;
  }"""))
v('caras',
  ("'fz:neko':    [16.4,.49,.11,.46,3.32,.43]","'fz:neko':    [13.9,.63,.096,.33,2.87,.35]"),
  ("let velocidad=0, marcha=0;","let velocidad=0, marcha=0, distanciaNeko=0;"),
  ('const meta=cl(empuje+(reposo*fuerza+acento)*(1-.75*marcha),-.89,.89);',"""let pasoNeko=0;
        if(gato){
          distanciaNeko=(distanciaNeko+Math.hypot(delta.x,delta.z)*6.1/talla)%(2*Math.PI);
          pasoNeko=.23*marcha*fuerza*Math.sin(distanciaNeko-.63);
        }
        const meta=cl(empuje+pasoNeko+(reposo*fuerza+acento)*(1-.75*marcha),-.89,.89);"""))
# Ojos de la bendición. Las capas comparten el pivote y la misma orientación.
v('fiesta-dados',
  ('const headM = mk(\'#ffffff\', { vertexColors: true, roughness: .36 })',"""const headM = mk('#ffffff', { vertexColors: true, roughness: .65 })"""),
  ('sg * .1, .17, 1.5, 1, .45, 1.4','sg * .083, .133, 1.485, .88, .48, 1.28'),
  ('    const ey = ad(sph(.1), keep(new TH.MeshBasicMaterial',"""    const orbita=new TH.Group();head.add(orbita);
    orbita.position.set(sg*.461,.192,.603);
    orbita.rotation.y=sg*.91;orbita.rotation.z=-sg*.14;
    const tinta=keep(new TH.MeshBasicMaterial({color:'#291132',transparent:true}));
    const claro=keep(new TH.MeshBasicMaterial({color:'#fff7d9',transparent:true}));
    const ojo=(x,y,z,w,h,d,mat)=>ad(sph(.1),mat,x,y,z,w,h,d,orbita);
    ojo(0,0,0,1.84,1.27,.67,tinta);
    ojo(0,-.008,.015,1.68,1.12,.66,claro);
    const pu=ojo(-sg*.024,-.002,.046,1,1.04,.51,dkM);
    const pk=ojo(-sg*.028,-.004,.067,.73,.89,.43,tinta);
    ojo(-sg*.049,.037,.112,.266,.266,.15,claro);
    ojo(sg*.005,-.055,.102,.12,.12,.088,claro);
    eyes.push(orbita);
    /* antiguo */const ey = ad(sph(.1), keep(new TH.MeshBasicMaterial"""),
  ('eyes.forEach((e, k) => { if (e.isSprite) e.scale.setScalar(.8 + .25 * Math.sin(t * 8 + k) + roar * .5); });',"""const cierre=Math.max(0,1-Math.abs(t-4.88)/.111);
      for(const o of eyes)o.scale.y=1-.94*cierre*cierre+.078*roar;"""))
f=Path(sys.argv[1])/'fiesta-dados.js'
s=f.read_text()
s=s[:s.index('    /* antiguo */')]+'  });\n'+s[s.index('  // cuernos de ciervo',s.index('    /* antiguo */')):]
f.write_text(s)
# Los desempates empaquetan cifras internas. Guardar el valor visible antes de ordenar.
for archivo,orden,campo,formula in [
    ('grupo','orden','pts','P[i].pts * base - Math.round(P[i].spd)'),
    ('somen','order','sc','P[i].sc * base - P[i].got'),
    ('nube','order','pts','((P[i].pts * 100 + P[i].centered) * 100 + P[i].best) * 100 + P[i].gold'),
    ('taru','order','pts','P[i].pts * 10000 + P[i].centers * 100 + P[i].best'),
    ('kendama','order','pts','P[i].pts * 1000 + (P[i].series || 0) * 3 + P[i].lv'),
    ('shinkansen','order','pts','P[i].pts * 100 - Math.round(P[i].err * 100) / 100'),
    ('gong','order','gongs','P[i].gongs * 10 + P[i].pw')]:
    a='const '+orden+' = F.rankBy(n, i => '+formula+');'
    v('fiesta-minis-'+archivo,(a,a+orden+'.marcaTV=P.map(p=>p.'+campo+');'))
# Presentación, locución de premios y efectos de hoja. Mantener los dos
# idiomas de la mascota, sin cambiar el estado de música del jugador.
v('tanuki-host',('const ac = K.ac || (K.ac = new (window.AudioContext || window.webkitAudioContext)());',
"""if(!K.sfx?.on)return;
  const ac=K.ac?.();if(!ac)return;
  if(kind==='out')K.games.FZ_FESTIVAL?.toca('hoja',.76);"""),
  ('const nb = ac.createBuffer(1, ac.sampleRate * .45, ac.sampleRate), d = nb.getChannelData(0);',
   'let nb=R.soplo;if(!nb){nb=R.soplo=ac.createBuffer(1, Math.round(ac.sampleRate * .45), ac.sampleRate);const d=nb.getChannelData(0);'),
  ('Math.pow(1 - i / d.length, 2);','Math.pow(1 - i / d.length, 2);}'))
v('voces',
 ('const url = id.endsWith(\'/travesia-v1\')',"""const url = id.endsWith('/premios-tv')?'snd/premios-'+id.slice(0,2)+'.mp3':
      id.includes('/telon-')?'snd/tanuki-v1/'+id.slice(0,2)+'-'+id.slice(9)+'.mp3':
      id.endsWith('/travesia-v1')"""),
 ('const a=ac(),id=guion.indexOf(clave),idioma=lang();',"""const premio=['rondas','reparto','sinPremio','locutora'].indexOf(clave);
    const a=ac(),id=premio>=0?premio:guion.indexOf(clave),idioma=lang();"""),
 ("const b=await get(idioma+'/travesia-v1');","const b=await get(idioma+(premio<0?'/travesia-v1':premio===3?'/premios-tv':'/telon-'+['premio2','veamos','casi'][premio]));"),
 ("const [desde,duracion]=viajeCortes[idioma==='es'?0:1][id],grulla=id%2;", "const [desde,duracion]=premio>=0?[0,b.duration]:viajeCortes[idioma==='es'?0:1][id],grulla=premio<0&&id%2;"),
 ("const envolventeMapa=clave==='mapa'?", "const envolventeMapa=clave==='mapa'||(premio>=0&&premio<3)?"),
 ("if(clave==='mapa') viaje.anuncio=", "if(envolventeMapa) viaje.anuncio="),
 ("if(pan){pan.pan.value=grulla?", "if(pan){pan.pan.value=premio>=0?0:grulla?"),
 ("preViaje: () =>", """prePremios:async(con)=>{
      if(off())return;
      const l=lang();
      for(const id of ['/telon-premio2',con?'/telon-veamos':'/telon-casi',...(con?['/premios-tv']:[])]){
        if(off()||l!==lang())return;
        const b=await get(l+id);
        if(b&&id!=='/premios-tv')envelope(b);
      }
    },preViaje: () =>"""))
v('musica',("  const TR = {","  const TR = { sorteo:{ls:4.7,d:23},"),
  ('const VOL = { inicio:', 'const VOL = { sorteo:.53, inicio:'),
  ("fetch(DIR + k + '.mp3')","fetch((k==='sorteo'?'snd/':DIR) + k + '.mp3')"))
f=Path(sys.argv[1])/'fiesta.js'
original=next(x for x in f.read_text().splitlines() if 'music.stop(); await host([' in x)
v('fiesta',
 ('const host = async (lines, at) => {',"""const host = async (lines, at) => {
  G.FZ_FESTIVAL?.prepara('hoja');"""),
 ('const bienvenida=first && anunciar;',"""const vozTV=lines[li]?.vozTV;
    const bienvenida=!!(vozTV&&K.VOZ?.travesia)||first&&anunciar;"""),
 ("if(bienvenida)K.VOZ.travesia('mapa',box)","if(bienvenida)K.VOZ.travesia(vozTV||'mapa',box)"),
 ("else { await st.tween(260, (k) => tk.scale.setScalar", "else {G.FZ_FESTIVAL?.toca('hoja',.8); await st.tween(260, (k) => tk.scale.setScalar"),
 (original,"""  const tv=S,en=window.KFJ?.en;
  K.VOZ?.abandonar?.();
  K.VOZ?.prePremios?.(got.length);
  if(music.on)music.zona(null);
  await host([
    {vozTV:'rondas',act:'present',t:en?'Here we go! The rounds are over. Time for the surprise prizes!':'¡Aquí vamos! Se acabaron las rondas. ¡Es hora de los premios sorpresa!'},
    got.length?{vozTV:'reparto',act:'nod',t:en?'Let’s see who gets an extra seal!':'¡Veamos quién se lleva un sello extra!'}:
      {vozTV:'sinPremio',act:'wave',t:en?'Oh, so close! No surprise prizes this time.':'¡Uy, casi! Esta vez no hay premios sorpresa.'}
  ],S.pts[S.shrineAt].clone());
  if(S!==tv||!got.length)return;"""))
v('fiesta-final',
 ('F.awards = async (S, got, apply) => {',"""F.awards = async (S, got, apply) => {
  const fondo=K.MUS?.actual?.(),en=window.KFJ?.en;
  const tocando=S.musicaDeDespedida&&K.MUS?.on&&K.sfx?.on;
  let numero=0;
  if(tocando)K.MUS.zona('sorteo');"""),
 ("U.title('Fiesta Kotodama', 'Premios sorpresa', 'Cada premio vale un sello extra');", """U.title('Kotodama Fiesta', en?'Surprise prizes':'Premios sorpresa',en?'One extra seal per prize':'Un sello extra por premio');
    if(!U.skip)K.VOZ?.travesia?.('locutora',U.el);"""),
 ("U.title('Premio', esc(name), 'El premio es para quien ' + esc(why) + '…'); await U.wait(1300);",
 """const tr=x=>en?(window.KFJ.tr?.(x)||x):x;
      U.title((en?'Prize ':'Premio ')+(++numero)+' / '+got.length,esc(tr(name)),esc(tr(why))+'…'); await U.wait(1550);"""),
 ("await ctx.dim(.22, U.skip ? 50 : 700); SND.roll(2.6);","""await ctx.dim(.22, U.skip ? 50 : 590);
      if(!U.skip){SND.roll(2.3);if(tocando)K.MUS.duck(2640,.45)}"""),
 ("SND.gong(0, .8); U.flash(); U.title(null);","""if(!U.skip){
        SND.gong(0,.55);U.flash();
        G.FZ_OIDO?.evento?.('victoria');
        mons.forEach((m,j)=>{if(i!==j)m.userData.mood?.('wow',.77)});
      } U.title(null);"""),
 ("act(mons[i], 'cheer', 3.2); mons.forEach((m, j) => { if (j !== i) act(m, 'wave', 2.5); });",
 """act(mons[i], 'cheer', 3.2); mons[i].userData.mood?.('smile',2.6);
      mons.forEach((m,j)=>{if(j!==i){
        act(m,j%2?'wave':'cheer',2.5);
        if(!U.skip){const a=m.rotation.y,b=Math.sign(i-j)*.56;
          st.tween(580,e=>{m.rotation.y=a+(b-a)*e},ease)}
      }});"""),
 ("U.lt(kj || '賞', 'Premio sorpresa · ' + esc(name), esc(who.name), `${esc(why)} <span class=\"fzq-seal\">印</span>+1 sello`);",
 """if(!U.skip){
        K.VOZ?.say?.(who.c?.pj,'feliz',{vigente:()=>!!U?.el?.isConnected&&!U.skip});
        for(const lado of [-1,1])st.confetti?.(at.clone().add(new TH.Vector3(lado*1.54,3,.12)),LOW()?12:22);
      }
      U.lt(kj || '賞',(en?'Surprise · ':'Premio sorpresa · ')+esc(tr(name)),esc(who.name),esc(tr(why))+' <span class="fzq-seal">印</span>+1 '+(en?'seal':'sello'));"""),
 ("st.confetti && st.confetti(at.clone().setY(at.y + 3), LOW() ? 40 : 70); await U.wait(1300);","if(!U.skip)SND.ka(); await U.wait(1300);"),
 ("ctx.spots.forEach(s => { s.on = 0; }); await ctx.dim(1, 400); }","""ctx.spots.forEach(s=>{s.on=0});
      const giros=mons.map(m=>m.rotation.y);
      st.tween(U.skip?45:350,e=>mons.forEach((m,j)=>{m.rotation.y=giros[j]*(1-e)}),ease);
      await ctx.dim(1,400); }"""),
 ("finally { if (U) U.done(); }\n};\n\n// ================== GANADOR FINAL", """finally {
    if(U)U.done();K.VOZ?.finViaje?.();
    if(tocando&&K.MUS.actual()==='sorteo'){K.MUS.duck(1,1);K.MUS.zona(fondo)}
  }
};

// ================== GANADOR FINAL"""))
# La farola de Shibuya se funde en la malla de la calle. Separarla del cono
# de cámara al construir el tablero evita recorrer la ciudad en cada tirada.
v('fiesta-shibuya',('!free(x, z, .4) || Math.abs(x - RX) < 3) return;',"""!free(x, z, .4) || Math.abs(x - RX) < 3) return;
    if(N.some(p=>z>p.z-1.2&&z<p.z+10&&Math.abs(x-p.x)<1.3+3.7*Math.max(0,1-(z-p.z)/10)))return;"""))
v('fiesta',
 ('const separacionDado = 1.78;', 'const separacionDado = 2.4;'),
 ('1.18*Math.sin(a):2.06*Math.sin(a)', '1.46*Math.sin(a):2.86*Math.sin(a)'),
 ('return out.set(x+(destino*1.4-x)*fila,.51*fondo*(1-fila),-1.18*fondo*(1-fila));',
 """const arco=Math.sin(Math.PI*paso)**2, k=1-fila;
  // El saliente pasa por detrás, los dos del frente bajan. El de
  // contacto queda siempre en el origen al habilitar el siguiente golpe.
  return out.set(x+(destino*1.62-x)*fila,
    (.235*fondo+arco*(.81*fondo-1.16))*k,-1.24*fondo*k);"""),
 ('centro.y += lento ? 2.48 : 2.22;', 'centro.y += lento ? 2.48 : nd>1?2.62:2.22;'),
 ('const ancho = (nd>1 ? nd===2 ? 2.4 : 2.08 : 0)', 'const ancho = (nd>1 ? 3.12 : 0)'),
 ('const fondo = Math.max(6.6, .65 + ancho', 'const fondo = Math.max(nd>1?9.36:6.6, .65 + ancho'),
 ('new TH.Box3(), lado = 3.28;', 'new TH.Box3(), lado = 3.93;'),
 ('const relativo = new TH.Vector3();\n  let paso=0,fila=0;',"""const relativo = new TH.Vector3();
  let paso=0,fila=0;
  // Dos temporales por tirada, en vez de crear un objeto, tres vectores y
  // dos cuaterniones por cada dado ya golpeado en cada fotograma.
  const miraTV=new TH.Object3D(),ejeTV=new TH.Vector3(),caraTV=new TH.Quaternion();
  const deFrente=(die,n)=>{
    miraTV.position.copy(die.position);miraTV.lookAt(st.cam.position);
    const [x,y,z,a]=DIE_Q[n];
    return miraTV.quaternion.multiply(caraTV.setFromAxisAngle(ejeTV.set(x,y,z),a));
  };"""),
 ('const px=bx+relativo.x+(die.userData.gx||0), py=by+3.6+relativo.y, pz=bz+relativo.z,',"""const activo=d===vals.length;
      const espera=nd===1?0:Math.min(1,-relativo.z/1.82);
      const px=bx+relativo.x+(die.userData.gx||0), py=by+3.6+relativo.y, pz=bz+relativo.z,
        bobTV=reducido?0:Math.sin(t*2.45+d)*.056*(1-fila);
      if(nd>1)die.scale.setScalar(1-.23*espera);
      const"""),
 ('hl.position.set(px, py + ky, pz - .35);',"""hl.position.set(px,py+ky+bobTV,pz-.35);
      hl.visible=nd===1||activo;
      if(nd>1&&!activo)hl.material.opacity=0;"""),
 ('nd === 1 ? 2.96 : 2.72','nd === 1 ? 2.96 : 2.45-.38*espera'),
 ('py + ky + Math.sin(t * 2 + d) * .08, pz','py + ky + bobTV, pz'),
 ('qb.slerp(dieFace(die, die.userData.n), Math.min(1, dt * 9))','qb.slerp(deFrente(die,die.userData.n),1-Math.exp(-dt*12))'),
 ('girarDado(die, dt * (slow ? 1.7 + d * .3 : 9 + d * .6), dt * (slow ? 2.3 - d * .3 : 11 - d * .6)); die.position.set(px, py + ky + Math.sin(t * 3 + d) * .12, pz);',
 """const vel=nd>1?(1-.56*espera)*(reducido?.5:1):1;
      girarDado(die,dt*(slow?1.7:nd===1?9:3.1*vel),dt*(slow?2.3:nd===1?11:6.1*vel));
      die.position.set(px,py+ky+bobTV,pz);"""),
 ('paso=d+miniEase(k*.76);','paso=d+miniEase(k*.55);'),
 ('await st.tween(98,k=>{paso=d+miniEase(.76+.24*k);}', 'await st.tween(254,k=>{paso=d+miniEase(.55+.45*k);}'),
 ('const lectura = nd > 1 ? 650 : 520;', 'const lectura = nd > 1 ? 920 : 520;'))

# Cruce de Shibuya. La calle de las tiendas sigue siendo de sentido único.
ciudad=(Path(sys.argv[1])/'fiesta-shibuya.js').read_text()
v('fiesta-shibuya',
 (ciudad[ciudad.index("  d: 'Una gran ciudad"):ciudad.index("G.FZ_BOARDS.push(BOARD)")],"""  get d(){return window.KFJ?.en?'Cross Tokyo in any direction at the central plaza. Look for the temple among the towers.':'Elige tu rumbo en la plaza central de Tokio. Busca el templo entre las torres.'},
  get rules(){return window.KFJ?.en?['Choose north, south, east or west at the centre','Turn again where each avenue meets the outer street','The starting lanes are one-way. No turning back to the temple.']:['Elige norte, sur, este u oeste en el centro','Vuelve a elegir al salir de cada avenida','Los carriles del inicio son de sentido único. No puedes regresar directo al templo.']},
  get bevTxt(){return window.KFJ?.en?'Take any of the four avenues. At a star, watch for the crowd, the kitten or the express!':'Elige entre cuatro avenidas. En las estrellas te esperan la multitud, el gatito o el expreso.'} };
"""),
 ('function fase(S) {','function fase(S) { if(G.FZ_CALLES?.vias(S,48))return;'),
 ('const sale=k=>(S.rev?S.prv[k]:S.nodes[k].nx).filter(libre);','const sale=(k,desde)=>(G.FZ_CALLES?.salidas(S,k,desde,i)??(S.rev?S.prv[k]:S.nodes[k].nx)).filter(libre);'),
 ('nx=sale(at);','nx=sale(at,via.at(-2)??origen);'),
 ('async function corriente(i,A,estrella=false){','async function corriente(i,A,estrella=false){ if(!estrella&&G.FZ_CALLES)return false;'))
v('fiesta-boards',
 ('if(!senderos[id] ||',"if(id==='shibuya'||!senderos[id] ||"),
 ('tramo(s,b,rem) {','tramo(s,b,rem,desde=s.pl?.[s.cur]?.pos) {'),
 ('const nx=luz?[luz.verde]:s.rev?s.prv[k]:s.nodes[k].nx;', 'const nx=G.FZ_CALLES?.salidas(s,k,pasos.at(-2)??desde)??(luz?[luz.verde]:s.rev?s.prv[k]:s.nodes[k].nx);'),
 ('const pasos=this.tramo(s,b,rem);','const pasos=this.tramo(s,b,rem,s.pl[i].pos);'))
v('fiesta-dado',
 ("const LC = ['#ffd21a', '#3dd6ff', '#ff6bd5'];","const LC = ['#ffd21a', '#3dd6ff', '#ff6bd5', '#65ffc3'];"),
 ('const nx = (s, at) => {','const nx = (s, at,desde,i) => { const ruta=G.FZ_CALLES?.salidas(s,at,desde,i);if(ruta)return ruta;'),
 ('let at = p.pos, d = 0, J0 = null;', 'let anterior, at = p.pos, d = 0, J0 = null;'),
 ('const o = nx(s, at) || [];','const o = nx(s,at,anterior,i) || [];'),
 ('at = o[0]; d++;','anterior=at;at = o[0]; d++;'),
 ('nx(s, J0).forEach','nx(s,J0,anterior,i).forEach'),('LC[k % 3]','LC[k % LC.length]'))
v('fiesta',
 ('const nexts = (at) => {','const nexts = (at,desde,i) => { const ruta=G.FZ_CALLES?.salidas(S,at,desde,i);if(ruta)return ruta;'),
 ('opts = nexts(at).map','opts = nexts(at,undefined,i).map'),
 (': distTo(b, S.shrineAt) }; });',': G.FZ_CALLES?.distancia(S,at,b,S.shrineAt)??distTo(b, S.shrineAt) }; });'),
 ("const LC = ['#8af4c4', '#70dbff', '#cbacff'];","const LC = ['#8af4c4', '#70dbff', '#cbacff','#ffb381'];"),
 ('G.FZ_ECONOMIA.tramo(S,o.b,rem)','G.FZ_ECONOMIA.tramo(S,o.b,rem,at)'),
 ("o.letter = '一二三四五'[k]", "o.letter = G.FZ_CALLES?.letra(S,at,o.b) || '一二三四五'[k]"),
 ('null : nearest(o.land, cash);','null : G.FZ_CALLES?.distancia(S,path.at(-2)??at,o.land,S.shrineAt)??nearest(o.land, cash);'),
 ('if (!n.hub && (n.k === \'jct\' || n.nx.length > 1)) n.nx.forEach','const giros=G.FZ_CALLES?.salidas(S,i,null)??n.nx; if (giros.length>1 || (!n.hub&&n.k===\'jct\')) giros.forEach'))
v('fiesta-mapa',
 ('const salidas = (s, k) => s.rev ? s.prv[k] : s.nodes[k].nx;',"""const salidas=(s,k,desde,i)=>G.FZ_CALLES?.salidas(s,k,desde,i)??(s.rev?s.prv[k]:s.nodes[k].nx);
  const callesTV=(s,k)=>G.FZ_CALLES?.vias(s,k)??salidas(s,k);"""),
 ('for (const b of salidas(s, a)) {','for (const b of salidas(s,a,prev.pasos?(prev.camino.at(-2)??at):undefined,i)) {'),
 ('puntos.forEach((a,k) => salidas(s,k).forEach(j => {',"""puntos.forEach((a,k) => callesTV(s,k).forEach(j => {
        const doble=G.FZ_CALLES?.vias(s,j)?.includes(k);
        if(doble && j<k)return;"""),
 ('v===j && (t ? o.path[t-1] : at)===k','(v===j && (t ? o.path[t-1] : at)===k)||(doble && v===k && (t ? o.path[t-1] : at)===j)'),
 ("d:'M-'+l+' -'+l+", "d:doble?'M-'+l+' 0 L0 -'+l+' L'+l+' 0 L0 '+l+'Z':'M-'+l+' -'+l+"),
 ('salidas(s,sel).includes(k)','salidas(s,sel,camino.at(-2),i).includes(k)'),
 ('[...salidas(s,sel),','[...callesTV(s,sel),'),
 ('luz.verde : salidas(s,sel)[0]','luz.verde : salidas(s,sel,ruta?.camino.at(-2)??(ruta?.pasos?at:undefined),i)[0]'),
 ('for (const salida of salidas(s, at))','for (const salida of salidas(s,at,undefined,i))'),
 ('[[salida,peaje,1]]','[[salida,peaje,1,at]]'),
 ('[k,coste,pasos] of cola','[k,coste,pasos,desde] of cola'),
 ('for (const j of salidas(s,k))','for (const j of salidas(s,k,desde,i))'),
 ('cola.push([j,total,pasos+1]);','cola.push([j,total,pasos+1,k]);'))
v('fiesta-pixel-ciudad',
 ('const salidas=s.rev?s.prv[j]:n.nx;', 'const salidas=G.FZ_CALLES?.vias(s,j)??(s.rev?s.prv[j]:n.nx);'),
 ('const cerrado=n.hub&&vivo?.rojo===fin;',"""const doble=G.FZ_CALLES?.vias(s,fin)?.includes(j);
        if(doble&&fin<j)continue;
        const cerrado=n.hub&&vivo?.rojo===fin;"""),
 ('if(!n.hub){\n          const v=.5+',"""if(!n.hub||doble){
          if(doble)flecha(x+dx*len*.31,y+dy*len*.31,-dx,-dy,blanco,4);
          const v=doble?.69:.5+"""))
v('fiesta',
 ("'fz-low fz-fork');","'fz-low fz-fork'+(opts.length===4?' cuatroTV':''));"),
 ("if (G.FZ_FINAL) return G.FZ_FINAL.awards(S, got, give);","""if (G.FZ_FINAL) {
    const previo=music.enMini;
    if(music.on&&!music.ext)music.enMini=true;
    try{return await G.FZ_FINAL.awards(S,got,give)}
    finally{music.enMini=previo}
  }"""))

# Usar puntos de sustitución locales para no alterar otros minijuegos de la serie.
def tramo(nombre,ini,fin,*pares):
    fuente=(Path(sys.argv[1])/(nombre+'.js')).read_text()
    a=fuente.index(ini)
    base=fuente[a:fuente.index(fin,a)]
    cambio=base
    for antes,despues in pares:
        assert cambio.count(antes)==1,(ini,antes[:70],cambio.count(antes))
        cambio=cambio.replace(antes,despues)
    v(nombre,(base,cambio))

tramo('fiesta-minis4','const tzKit =','// ===================== Humo',
 ('0x3aa0ff, emissive: 0x1450a8','0x5eeaff, emissive: 0x086ccd'),
 ('meter.scale.x=1.15;', 'meter.scale.x=1.42;'),
 ('lad.scale.setScalar(1.25);','lad.scale.setScalar(1.47);'),
 ('const pour = mesh(Gk.unit, k.stream);',"""const ola=mesh(Gk.tor,k.foam);ola.castShadow=false;ola.rotation.x=-Math.PI/2;ola.visible=false;g.add(ola);
  const pour = mesh(Gk.unit, k.stream);"""),
 ('if (pour.visible) { lad.localToWorld', 'ola.visible=pour.visible; if (pour.visible) { lad.localToWorld'),
 ('const L = Math.max(.05, v3.y - .12);',"""const L=Math.max(.05,v3.y-.965);
      const radio=.047+.108*((t*2.7)%1);ola.scale.set(radio,radio,.048);ola.position.set(v3.x,.976,v3.z);"""),
 ('pour.scale.set(.02, L, .02);','pour.scale.set(.046,L,.046);'),
 ('const P = [], kit = tzKit();', """const P = [], kit = tzKit(), en=window.KFJ?.en;"""),
 ('p.wait = 0; p.inZone', 'p.wait = 0; p.giro=0; p.inZone'),
 ("(p.step + 1) + '/3 · ' + s[1]", "(p.step+1)+'/3 · '+(en?'Press to pour':'Pulsa para verter')"),
 ("msg = '¡Derrame! +0'", "msg=en?'Spill! +0':'¡Derrame! +0'"),
 ("msg = '¡Perfecto! +3'", "msg=en?'Perfect! +3':'¡Perfecto! +3'"),
 ("(p.lvl < s[2] ? 'Faltó +' : 'Sobró +')", "(p.lvl<s[2]?(en?'Too little +':'Faltó +'):(en?'Too much +':'Sobró +'))"),
 ('p.wait = .8;', 'p.wait = 1.1;'),
 ("p.pts+' pts · Al verde'","en?'Wait for green':'Espera al verde'"),
 ("p.pts+' pts · Prepara'","en?'Get ready':'Prepárate'"),
 ("pulso(i, 'Vierte',", "pulso(i, en?'Pour':'Vierte',"),
 ('u.tick(t, dt, p.pour);',"""// El chorro, el tubo y el contacto con el agua comparten el umbral.
        p.giro=Math.min(1,Math.max(0,p.giro+dt*(p.pour?2.55:-3.25)));
        const k=p.giro*p.giro*(3-2*p.giro),a=Math.sin(k*Math.PI);
        u.lad.position.set(-.38+.26*k,1.52+.38*k+.095*a+.025*Math.sin(t*3+i),.285-.15*k);
        u.lad.rotation.z=1.08*k+.052*a;
        u.lad.rotation.y=-.29+.21*k;
        u.lad.rotation.x=.08*Math.sin(t*2+i)*(1-k);
        u.tick(t,dt,p.pour);"""),
 ('          u.lad.rotation.z *= Math.pow(.9, dt * 60);\n',''),
 ('else { u.lad.rotation.z *= Math.pow(.9, dt * 60); if (p.cpu', 'else { if (p.cpu'),
 ('if (p.pour) {\n          // Un aviso','if (p.pour) {\n          if(u.lad.rotation.z<=.45)return;\n          // Un aviso'),
 ('const remanso = p.step === 2 && p.inZone;', 'const remanso=p.lvl>=inicio-.05&&p.lvl<=STEPS[p.step][3];'),
 ('u.lad.rotation.z = Math.min(1.1, u.lad.rotation.z + dt * 4);',''),
 ("inside ? '¡Para!' : p.lvl > target[3] ? '¡Corta!' : 'Espera'","inside?(en?'Stop!':'¡Para!'):p.lvl>target[3]?(en?'Stop!':'¡Corta!'):(en?'Wait':'Espera')"),
 (">¡Para!</b>' : 'Te pasaste'", ">'+(en?'Press to stop!':'¡Pulsa para parar!')+'</b>' : (en?'Too much':'Te pasaste')"),
 ('if (Math.random() < dt * 12) st.burst(u.lad.getWorldPosition(new TH.Vector3()).add(new TH.Vector3(0, -.1, 0)),', 'if (Math.random() < dt * 5) st.burst(p.b.localToWorld(new TH.Vector3(-.36,.98,.12)),'),
 ('t >= D || P.every(p => p.done);','t >= D || P.every(p => p.done&&p.wait<=.7);'))
v('fiesta-como',
 ('const lines = (C[key] || auto(M)).slice();',"""const lines = (C[key] || auto(M)).slice();
    const en=window.KFJ?.en;
    if(key==='g:temizu')return en?
      ['Score up to 3 points per pour. You get three pours.','Press {A} once to pour. Watch the blue water rise.','Press {A} again to stop between the arrows. A spill scores zero.']:
      ['Tienes tres intentos. Cada uno vale hasta 3 puntos.','Pulsa {A} una vez para verter. Mira cómo sube el agua.','Pulsa {A} otra vez para parar entre las flechas. Si se derrama, no sumas.'];
    if(key==='d:karuta')return en?
      ['Win four cards first. Match the word at the top.','Press the button below its picture in your colour. One try per card.','After a few seconds two cards fade. Ties score no points.']:
      ['Consigue cuatro cartas. Busca la palabra de arriba.','Pulsa el botón de tu color bajo su dibujo. Solo tienes un intento.','Si tardas, se oscurecen dos cartas. En empate nadie suma.'];"""),
 ("'g:temizu': ['Vierte con {A}', 'Repite en verde']", "'g:temizu': ['Pulsa {A} para verter', 'Pulsa {A} para parar']"),
 ("'d:karuta': ['Escucha la palabra', 'Busca su carta']", "'d:karuta': ['Lee la palabra', 'Busca su carta']"))
duelo=(Path(sys.argv[1])/'fiesta-minis3.js').read_text()
a=duelo.index('      els.forEach(([,el]) => {',duelo.index('DUEL.karuta ='))
b=duelo.index('      let pista = false;',a)
tramo('fiesta-minis3','DUEL.karuta =','// ===================== DUELO 6',
 ("'Tanuki lee una palabra en japonés. Elige la carta correcta en tu esquina antes que tu rival. Si te equivocas, esperas esa ronda. Gana quien junte 4 cartas o tenga más tras 12 rondas.'",
  "window.KFJ?.en?'Match the word to a card. One try per round. Win four cards or lead after twelve.':'Busca la carta que corresponde a la palabra. Un intento por ronda. Gana con cuatro cartas o lidera tras doce rondas.'"),
 ('const reloj = relojDuelo(st), aciertos = [Infinity, Infinity];',
   'const reloj = relojDuelo(st), aciertos = [Infinity, Infinity];\n'+Path(__file__).with_name('karuta-tv.js').read_text()),
 ("tg.set(i, 'Espera'); tg.place();", "desacierto(i,e);tg.set(i,en?'Wait':'Espera');tg.place();"),
 ('await C.countdown();',"""try{
    teclas();for(const ev of eventos)window.addEventListener(ev,teclas);
    await C.countdown();"""),
 ('const mano=repartirKaruta(opts);','const mano=repartirKaruta(opts);repartir(mano,ronda);'),
 ("await C.banner(ronda===1?'Mira tus cartas':'Carta '+ronda+' de 12',ronda===1?1250:830);","await sleep(ronda===1?1420:900);"),
 ("if(!els.length) C.banner(\x60<b class=\"big\">\x24{W[1]}</b><small>\x24{KAR_KANA[W[1]]} · \x24{W[2]}</small>\x60,700,'cd');","mostrar(W);"),
 (duelo[a:b],""),
 ('const invierno = st.edicion===\'d:karuta\';',"""const invierno = st.edicion==='d:karuta';
      const ayuda=invierno?1.8:Math.min(3.25,2.25+Math.max(P[0].pts,P[1].pts)*.3);"""),
 ("return invierno && (p.cpu===1 || p.cpu===2 && ronda===1) ?\n          Math.max(tiempo, 2 + rnd(.32,.57)) : tiempo;",
  "return p.cpu===1||ronda===1?Math.max(tiempo,ayuda+rnd(.32,.57)):Math.max(.95,tiempo);"),
 ('reloj.marcar(t);',"""reloj.marcar(t);
        barra.style.transform='scaleX('+Math.max(0,1-t/6).toFixed(3)+')';"""),
 ("if (!pista && t >= ((st.edicion==='d:karuta') ? 2 : 3.5)) {","if (!pista && t>=ayuda) {"),
 ("pista = true;","pista = true; cartas.forEach(c=>{if(![ans,opts[1][0]].includes(c.dataset.id))c.className='descartada'});"),
 ("invierno && pista ? 1 : 1 + ri(3)","pista ? 1 : 1 + ri(3)"),
 ('return aciertos.some(Number.isFinite) || t >= 6 || lock.every(Boolean);','return t*1000>=Math.min(...aciertos)+40 || t>=6 || lock.every(Boolean);'),
 ('won = primero(...aciertos);',"""won=Math.abs(aciertos[0]-aciertos[1])<=40?-1:primero(...aciertos);
      cartas.forEach(c=>c.className=c.dataset.id===ans?'acierto':'descartada');"""),
 ("'Última carta · Gana quien tenga más'", "en?'Last card · Most cards wins':'Última carta · Gana quien tenga más'"),
 ("'Sin pulsaciones · Fin del duelo'", "en?'No answers · Duel over':'Sin pulsaciones · Fin del duelo'"),
 ("'¡Al mismo tiempo! · Nadie suma' : W[1] + ' · ' + W[2]", "(en?'Tie! No points':'¡Empate! Nadie suma') : W[1]+' · '+glosa(W)"),
 ("box.remove();\n    try { return await cierre('karuta', st, P, 1250, { tags:tg, elevacion:.43 }); }\n    finally { tg.rm(); }", """cinta.hidden=true;box.remove();
    return await cierre('karuta',st,P,1250,{tags:tg,elevacion:.43});
    }finally{for(const ev of eventos)window.removeEventListener(ev,teclas);cinta.remove();box.remove();tg.rm()}"""))

# El borde pintado y la tolerancia de ambos mandos salen del mismo intervalo.
oto=(Path(sys.argv[1])/'fiesta-minis3.js').read_text()
inicio=oto.index('DUEL.otoshi =')
medidor=oto[oto.index('    const box = document.createElement',inicio):oto.index('    // La marca queda en el instante',inicio)]
assert medidor.count('< .085;')==1 and medidor.count('41.5%')==4
v('fiesta-minis3',(medidor,medidor.replace('41.5%','42.5%').replace('58.5%','57.5%').replace('32.35%','30%').replace('67.65%','70%').replace('< .085;', '< .075;')))

# Las joyas de los nuevos destinos también son coleccionables. Se conserva
# la misión de las siete originales, incluso en partidas anteriores a esta versión.
v('fiesta-hoju',
 ('  const byBoard = (bid)',"""  const originales=H.slice();
  const gema=(b,id,k,c,c2,n,h,d)=>H.push({b,id,jp:id,k,c,c2,
    get n(){return n[window.KFJ?.en?1:0]},get h(){return h[window.KFJ?.en?1:0]},get d(){return d[window.KFJ?.en?1:0]}});
  gema('shibuya','ruri','瑠','#4045d1','#64ffff',['Lapislázuli','Lapis lazuli'],
    ['Una estrella cayó sobre el cruce. Cuando el semáforo se puso en verde, la ciudad entera brilló dentro de esta joya.','A star fell on the crossing. When the light turned green, the entire city lit up inside this gem.'],
    ['El azul de las luces de Shibuya después de la lluvia.','The blue of the Shibuya lights after the rain.']);
  gema('kasuga','kohaku','琥','#e98d23','#ffef9d',['Ámbar','Amber'],
    ['Un ciervo llevaba una lucecita entre las astas. Al amanecer la dejó en un farol de piedra.','A deer carried a little light between its antlers. At dawn it left the light in a stone lantern.'],
    ['El resplandor de los faroles de Kasuga.','The warm glow of the lanterns of Kasuga.']);
  gema('zojoji','akane','茜','#b71953','#ffa283',['Carmesí','Crimson'],
    ['Al caer la primera nieve, un jizō se quitó el gorro y encontró dentro un atardecer entero.','At the first snowfall, a Jizō lifted his hat and found a whole sunset inside.'],
    ['El rojo del cielo de invierno sobre Zōjō-ji.','The winter sky over Zōjō-ji at dusk.']);
  gema('kabuki','sumi','墨','#252349','#b5a1fa',['Tinta','Ink'],
    ['Un actor dibujó una ceja de un solo trazo. La última gota quedó en el aire hasta que el público aplaudió.','An actor painted an eyebrow in one stroke. The last drop hung in the air until the audience clapped.'],
    ['El brillo violeta de la tinta bajo los focos.','The violet sheen of ink under stage lights.']);
  const byBoard = (bid)"""),
 ('H.every(x => have.has(x.id))','originales.every(x => have.has(x.id))'),
 ('const orbs = H.map((J, k)', 'const orbs = originales.map((J, k)'))

v('fiesta',
 ('if(S.st)delete S.st.origenDado;', 'if(S.st){delete S.st.origenDado;delete S.st.regaloTV;}'),
 ("? 'cambio' : null; if (!k)", "? 'cambio' : p.items.find(id=>G.FZ_REGALOS.es(id)); if (!k)"),
 ('hud(); p.sx.items++;\n  if(G.FZ_REVES?.es(k)){',"""hud(); p.sx.items++;
  if(G.FZ_REGALOS.es(k)){S.st.regaloTV=k;return 1;}
  if(G.FZ_REVES?.es(k)){"""),
 ('const nd = entreRaices ? 1 : await useItem(i); if (S?.pl[i]!==p) return;',"""const nd = entreRaices ? 1 : await useItem(i); if (S?.pl[i]!==p) return;
  const regaloTurno=entreRaices?null:S.st.regaloTV;delete S.st.regaloTV;"""),
 ('if (S?.pl[i]!==p || !num) return; await walk(i, n, num);',"""if (S?.pl[i]!==p || !num) return;
  if(regaloTurno){
    n=await G.FZ_REGALOS.pasos(regaloTurno,resultado.tirada??resultado.n,n,i,mecA());
    if(S?.pl[i]!==p)return;
    num.userData.set(n);
  }
  await walk(i, n, num);"""),
 ('if (p.f <= f0 && p.items.length <= n0)', 'if (!A.miradorTV && p.f <= f0 && p.items.length <= n0)'))
v('fiesta-viajes',
 ("""  return {texto:'Baja a dos pasos del templo o vuelve a tu casilla con cuatro fichas.',
    opciones:['A 2 pasos del templo','Quedarme · +4'],bloqueos:[false,false],
    resultados:['A dos pasos del templo','Premio de los fuegos · +4 fichas'],auto:saldo>=precio?0:1};""",
    '  return G.FZ_REGALOS.mirador(S,p,precio);'),
 ("if(id==='shibuya'&&op)A.addF(i,4);",''),
 ('const preguntar=(h,t,botones,des,auto)=>false?', 'const preguntar=(h,t,botones,des,auto)=>ciudad&&humano&&h===destino2?'),
 ("else await salida(i,A,id,plan,op);","""else await salida(i,A,id,plan,op);
      if(ciudad&&vivo(S))await G.FZ_REGALOS.premio(i,A,op,plan);"""),
 ('const ms=(b-a)*(viaje.explorar?', 'const ms=(b-a)*(ciudad&&a===.6?(humano?14200:12000):viaje.explorar?'),
 ("rotulo(plan.resultados[op],sello?", "rotulo(plan.resultados[op],ciudad&&window.KFJ?.en?'Going down':sello?"))
v('fiesta-alturas',
 ('      piso=n;', '      const bajando=n<piso;piso=n;'),
 ('c.moveTo(34,63);c.lineTo(59,30);c.lineTo(84,63);','c.moveTo(34,bajando?30:63);c.lineTo(59,bajando?63:30);c.lineTo(84,bajando?30:63);'),
 ('const sube=tramo(0,.35,t),camina=tramo(.357,.566,t),giro=tramo(.489,.606,t);',"""const sube=tramo(0,.35,t),camina=tramo(.357,.566,t)*(1-tramo(.716,.876,t)),giro=tramo(.489,.606,t);"""),
 ('const sal=tramo(.6,.88,t),paga=choice===1;', 'const sal=tramo(.6,.72,t)*(1-tramo(.73,.92,t)),baja=tramo(.879,1,t),paga=choice===1;'),
 ('const y=-19*(1-sube)-.037;', 'const y=-19*(1-sube+baja)-.037;'),
 ('lift(y,sube,1-tramo(.379,.432,t));','lift(y,sube-baja,1-tramo(.379,.432,t)+tramo(.746,.815,t));'),
 ('+3.53*giro-.64*sal;', '+3.53*giro-.64*sal-.38*tramo(.74,.895,t);'),
 ('    fuego(t);\n    reflejo.intensity=',"""    fuego(t);
    const q=tramo(.604,.742,t),pulso=sin(PI*q);
    premio.visible=pulso>.001;
    if(premio.visible){
      premio.position.set(actor.position.x,y+1.22+1.1*pulso,z+.22);
      for(let j=0;j<fichas.length;j++){
        const moneda=fichas[j],fase=(j-2)*.58;
        moneda.position.set(sin(fase)*1.39*pulso,cos(fase)*.87*pulso,-.16);
        moneda.rotation.set(.18*sin(PI*q)+PI/2,q*1.7,q*PI*2+fase);
        moneda.scale.setScalar(Math.min(1,3*pulso));
      }
    }
    reflejo.intensity="""),
 ('const lift=ascensor(a),fuego=hanabi(a),pie=sombra(s,0,0,0,2.4,1.55);',"""const lift=ascensor(a),fuego=hanabi(a),pie=sombra(s,0,0,0,2.4,1.55);
  const premio=poner(s,new T.Group());
  // Disco biselado con agujero cuadrado. La versión ligera de Three de la
  // tele no contiene los constructores de contornos ni de extrusiones.
  const canto=new T.BufferGeometry(),v=[],idx=[];
  for(let j=0;j<32;j++){
    const ang=tau*j/32,x=cos(ang),z=sin(ang),h=.06/Math.max(Math.abs(x),Math.abs(z));
    for(const [r,y] of [[h,-.03],[h,.03],[.21,.03],[.225,.016],[.225,-.016],[.21,-.03]])v.push(x*r,y,z*r);
    const a=j*6,b=(j+1)%32*6;
    for(let u=0;u<6;u++){
      const w=(u+1)%6;
      idx.push(a+u,b+u,a+w,b+u,b+w,a+w);
    }
  }
  canto.setAttribute('position',new T.Float32BufferAttribute(v,3));canto.setIndex(idx);canto.computeVertexNormals();
  const dorado=new T.MeshStandardMaterial({color:0xffc343,roughness:.31,metalness:.44,emissive:0x85410a});
  const fichas=Array.from({length:5},()=>poner(premio,new T.Mesh(canto,dorado)));
  premio.visible=false;"""))

# En Shibuya el rayo al centro no detectaba la mitad de una fachada. Guardar
# el volumen de la tirada en su toma (también al volver del plano general).
v('fiesta',
 ('  centro.y += lento ? 2.48 : nd>1?2.62:2.22;',"""  const ciudadTV=!!(S.sby&&st.despejarCiudad);
  centro.y += ciudadTV?(nd>1?2.76:2.52):lento ? 2.48 : nd>1?2.62:2.22;"""),
 ('Math.max(nd>1?9.36:6.6, .65 + ancho', 'Math.max(ciudadTV?(nd>1?11.05:9.82):nd>1?9.36:6.6, .65 + ancho'),
 ('  st.camT.copy(centro); st.camT.y += 1.3; st.camT.z += fondo;',"""  st.camT.copy(centro); st.camT.y += 1.3; st.camT.z += fondo;
  if(ciudadTV){
    const q=obj.position;
    st._last.tiroTV={x:q.x,y:q.y,z:q.z,multiple:nd>1};
  }"""),
 ('const avance = nd > 1 && st.portrait ? .32 : .68;', 'const avance = plano.vista.tiroTV?.multiple || nd>1&&st.portrait ? .32 : plano.vista.tiroTV ? .22 : .68;'))
v('fiesta-shibuya',
 ('const occlude = (st, OCC) => {',"""// Intersectar la caja con el haz entre la cámara y el volumen de juego.
 // En cada eje las dos caras se mueven linealmente del ojo al extremo.
 // El ancho se estrecha cerca de cámara. Sin proyectar vértices ni crear
 // vectores por imagen. Se incluyen el halo y toda la vuelta de los dados.
 const estorbaTV=(b,c,t)=>{
   let inicio=0,fin=1;
   for(let e=0;e<3;e++){
     const ojo=e===0?c.x:e===1?c.z:c.y;
     const base=e===0?t.x:e===1?t.z:t.y;
     const ancho=t.multiple?4.18:1.86;
     const min=base+(e===0?-ancho:e===1?(t.multiple?-3.66:-1.06):-.26);
     const max=base+(e===0?ancho:e===1?1.15:6.24);
     const izq=(e===2?b[5]??-1:b[2*e])-.14-ojo;
     const der=(e===2?b[4]:b[2*e+1])+.14-ojo;
     const u=min-ojo,v=max-ojo;
     if(u>0)fin=Math.min(fin,der/u);
     else if(u<0)inicio=Math.max(inicio,der/u);
     else if(der<0)return false;
     if(v>0)inicio=Math.max(inicio,izq/v);
     else if(v<0)fin=Math.min(fin,izq/v);
     else if(izq>0)return false;
     if(inicio>fin)return false;
   }
   return true;
 };
const occlude = (st, OCC) => {"""),
 ('      if(ruta){\n        for(const q of ruta)',"""      if(toma?.tiroTV){
        ocultar=estorbaTV(b,c,toma.tiroTV);
      }else if(ruta){
        for(const q of ruta)"""),
 ('ocultar=!dentro&&tapa(b,c,a);','ocultar=!dentro&&tapa(b,c,a,.57);'),
 ('  // caseta de policía junto a la plaza y una parada de taxis',"""  // Evitar fundir la caseta y el arco con el resto de la ciudad. Cada
  // cartel y su luz pertenecen a la misma pieza que los sostiene.
  const piezaTV=(caja,dibujar)=>{
    const previo=CTX,partes=newCtx(),base=SBld(),brillo=FX2.B(),g=new TH.Group();
    CTX=partes;
    try{dibujar(base,brillo);}finally{CTX=previo;}
    if(base.n)g.add(base.mesh({noise:.035}));
    if(brillo.n)g.add(brillo.mesh({mat:glowMat(),cast:false}));
    signMesh(g,partes);
    s.add(g);S.sby.occ.push({g,b:caja});
  };
  piezaTV([-23.15,-19.65,21.4,24.18,3.45],(R,Gw)=>{
  // caseta de policía junto a la plaza y una parada de taxis"""),
 ('  // arco de neón de la calle de tiendas',"""  });
  piezaTV([18.72,22.08,10.4,14.4,5.22],(R,Gw)=>{
  // arco de neón de la calle de tiendas"""),
 ('  // palomas en las plazas','  });\n  // palomas en las plazas'))

# El minijuego de espada y las demás pruebas individuales comparten podio.
# El borde superior del aro es 0,925. La distancia al borde se conserva
# también al aparecer el premio con rebote y al acercarse al ganador.
premioTV=(Path(sys.argv[1])/'fiesta-premio.js').read_text()
v('fiesta-premio',
 ('p.piv.scale.setScalar(Math.max(.001, e * (1 + p.focus * .55)));',"""const escala=Math.max(.001,e*(1+.19*p.focus));
      p.piv.scale.setScalar(escala);"""),
 ('p.piv.position.y = 1.45 + Math.sin(t * 2 + k) * .07 + p.focus * .55 + (p.lift || 0);',
  """p.piv.position.y = 1.145 + (k===0?.61:.77)*escala + Math.sin(t*2+k)*.044 + (p.lift||0);"""),
 ('p.piv.rotation.y += dt * (.7 + p.focus * .7 + p.spin);',
  'p.piv.rotation.y = (k?.35:.12)*Math.sin(1.14*t+2*k)+.08*Math.sin(5*t)*Math.min(1,p.spin);'),
 ('cam.lookAt(camX * .9, 1.2, 0);','cam.lookAt(camX * .9, 1.49, 0);'),
 ('tgZ = CD * .88; tgY = 1.9;', 'tgZ = CD * .973; tgY = 2.09;'),
 ('const w = fitObj(m.obj, 2.0); w.userData.tick = m.tick;', 'const w = fitObj(m.obj, 1.49); w.userData.tick = m.tick;'),
 ('const it = p.piv.children[0]; if (it && it.userData.fit) it.userData.fit(); if (it && it.userData.tick) { try { it.userData.tick(t, dt); } catch (e) { it.userData.tick = null; } }',
  """const it=p.piv.children[0]; if(it?.userData.tick){try{it.userData.tick(t,dt);}catch(e){it.userData.tick=null;}}
      it?.userData.fit?.();"""),
 ('sp.scale.set(1.9, 1.9, 1);','sp.scale.set(1.46,1.46,1);'),
 ('// tres koban (monedas ovaladas de oro)', '// Tres monedas inspiradas en los cinco yenes'),
 ('// cara del koban con 福 grabado (oro)','// Espigas, ondas y dos bordes acuñados. El agujero es geométrico.'),
 (premioTV[premioTV.index("  g.strokeStyle = '#8a5a0a55'"):premioTV.index("// ---------- escena 3D: tres pedestales")],"""  function grabar(c,dy){
    g.strokeStyle=c;g.lineWidth=6;
    for(const radio of [50,113]){
      g.beginPath();g.arc(128,128+dy,radio,0,Math.PI*2);g.stroke();
    }
    for(const lado of [-1,1]){
      g.beginPath();g.moveTo(128,219+dy);
      g.quadraticCurveTo(128+lado*116,144+dy,128+lado*48,58+dy);g.stroke();
      for(let k=0;k<7;k++){
        const a=k*.30-1.04,x=128+lado*82*Math.cos(a),y=128+dy+82*Math.sin(a);
        g.beginPath();g.moveTo(x-lado*11,y+5);g.lineTo(x+lado*10,y-6);g.stroke();
      }
    }
    for(let k=0;k<3;k++){
      g.beginPath();g.moveTo(98,192+dy+8*k);g.lineTo(158,192+dy+8*k);g.stroke();
    }
  }
  grabar('#91530b',3);grabar('#fff0a0',-1);
});

"""),
 ('new TH.CylinderGeometry(.34, .34, .07, 40)',"""new TH.BufferGeometry();
  const pos=[],uv=[],idx=[],n=40;
  const perfil=[[.082,-.024],[.092,-.037],[.105,-.041],[.115,-.034],
    [.242,-.034],[.25,-.041],[.266,-.041],[.278,-.027],
    [.278,.027],[.266,.041],[.25,.041],[.242,.034],
    [.115,.034],[.105,.041],[.092,.037],[.082,.024]];
  for(let j=0;j<perfil.length;j++){
    const [r,z]=perfil[j];
    for(let k=0;k<n;k++){
      const a=2*Math.PI*k/n,x=r*Math.cos(a),y=r*Math.sin(a);
      pos.push(x,y,z);uv.push(.5+x/.556,.5+y/.556);
      const u=j*n+k,v=j*n+(k+1)%n,w=(u+n)%(n*perfil.length),h=(v+n)%(n*perfil.length);
      idx.push(u,v,w,v,h,w);
    }
  }
  geo.setAttribute('position',new TH.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new TH.Float32BufferAttribute(uv,2));
  geo.setIndex(idx);geo.computeVertexNormals()"""),
 ("""  [[-.34, 0, .05, -.35], [.34, 0, .05, .35], [0, .16, -.02, 0]].forEach(([x, y, z, rz]) => { const m = new TH.Mesh(geo, [side, face, face]); m.scale.set(1, 1, 1.45); m.rotation.set(Math.PI / 2, 0, rz); m.position.set(x, y, z); g.add(m); });""",
 """  // Tres piezas con perforación y canto biselado. El central se eleva sin atravesar los laterales.
  for(let j=-1;j<=1;j++){
    const m=new TH.Mesh(geo,face);
    m.position.set(.687*j,0,0);g.add(m);
  }
  g.userData.tick=t=>{
    for(let j=0;j<3;j++){
      const m=g.children[j],lado=j-1;
      m.position.y=(lado?-.12:.16)+.054*Math.sin(2.8*t+j*1.48);
      m.rotation.set(.12*Math.sin(1.8*t+j),-.21*lado+.44*Math.sin(1.78*t+j*.94),-.12*lado+.08*Math.cos(t+j));
    }
  };"""))

# Los guardianes ya llevan alas o manos articuladas. El puesto conserva
# las vasijas y su tendero usa el mismo rig que el zorro del tablero.
v('fiesta-despertar',
 ("function espiritu(id,st) {","function espiritu(id,st,actorTV) {\n  if(actorTV)return espejo(st,actorTV);"),
 ("if(n==='idle'){u.force('idle');return;}","if(!u.force||!u.has){u.act?.(n==='idle'?'idle':n==='pulso'?'hurt':'cheer',.85);return;}\n    if(n==='idle'){u.force('idle');return;}"),
 ("if(n==='fin')u.saludo(true);","if(n==='fin')u.saludo?.(true);"),
 ("else if(n==='hola')u.saludo(false);","else if(n==='hola')u.saludo?.(false);"),
 ('if(typeof document!==\'undefined\'&&document.createElementNS){',"if(typeof document!=='undefined'&&document.createElementNS&&TH.TextureLoader){"))
vel=(Path(sys.argv[1])/'fiesta-veladores.js').read_text()
def escena(x,y):
    i=vel.index(x)
    return vel[i:vel.index(y,i)]
v('fiesta-veladores',
 ("const ficha=s=>paletas", """const anfitrionesTV={
    sensoji:'komaa',chureito:'tengu',katsuoji:'monje',kinkakuji:'ryu',
    ginkakuji:'grulla',yasaka:'raijin',nara:'buda',shibuya:'kitsune',
    kasuga:'kodama',zojoji:'fenix',kabuki:'kabukimaru'
  };
paletas.kabuki=['Kabukimaru',0xff5249,0x261c44,'Abanico'];
paletas.katsuoji[0]='Monje de los daruma';
paletas.ginkakuji[0]='Grulla de plata';
paletas.nara[0]='Buda del bosque';
const ficha=s=>paletas"""),
 ('visitante=G.FZ_DESPERTAR.espiritu(id,st);', "visitante=G.FZ_DESPERTAR.espiritu(id,st,anfitrionesTV[id]||'tanuki');"),
 (escena('      if(!espejo)for(const d of [-1,1]){',"    }else if(tipo==='puesto')"),''),
 (escena("      zorro.add('sph',0,2.77","      for(const d of [-1,1]){"),''),
 ("const puesto=B(),zorro=B();","const puesto=B();"),
 (escena("        zorro.add('cone',d*.82","        puesto.add('sph',d*2.04"),''),
 (escena("        zorro.add('sph',d*.43","        for(let j=0;j<3;j++)tesoro"),''),
 ('poner(puesto);actor=poner(zorro);',"""poner(puesto);
      visitante=G.FZ_DESPERTAR.espiritu('shibuya',st,'kitsune');
      actor=visitante.raiz;sc.add(actor);"""),
 ('if(espejo){\n        actor.position.set',"""if(tipo==='puesto'){
        actor.position.set(0,2.31+.031*arco,-.17);
      }else if(espejo){
        actor.position.set"""),
 ("actor.scale.setScalar(id==='katsuoji'?1.11:1.31);", """actor.scale.setScalar(tipo==='puesto'?.91:espejo?1.31:1.22);
      if(!espejo&&tipo==='guardian'){
        actor.position.y=2.2+.04*arco+.085*golpe;
        actor.rotation.y*=.52;
        actor.rotation.z*=.44;
      }"""),
 ("const alas=[],cintas=[],sellos=[],orb=st.orbOn;", "const cintas=[],sellos=[],orb=st.orbOn;"),
 (escena("      alas.forEach((o,i)=>{","    }else if(actor)"),''),
 ("const lado=a>=1.5&&innerHeight<=560&&!(tipo==='guardian'&&st.finCuento);","const lado=a>=1.5&&(tipo==='guardian'||innerHeight<=560);"),
 ("cam.lookAt(lado?distancia*a*.176:0,lado?2.55:", "cam.lookAt(lado?distancia*a*.137:0,lado?2.26:"))

v('fiesta-arcade-sala',
 ('practica=false,elegido=0','practica=false,elegido=1'),
 ('  const botones=()=>{',Path(__file__).with_name('listos-tv.js').read_text()+'\n  const botones=()=>{'),
 ("    if(practica&&(modo==='juego'||modo==='cuenta'))", "    pintarListosTV();\n    if(practica&&(modo==='juego'||modo==='cuenta'))"),
 ("practica=true;nueva(seed+77);", "listosTV.clear();practica=true;nueva(seed+77);"),
 ("practicar();else cambiar('cuenta');","practicar();else confirmarTV(plazas.find(i=>!listosTV.has(i)));"),
 ("lectores.delete(e.gamepad.index);ocultar();instruccion();", "lectores.delete(e.gamepad.index);ocultar();if(modo==='guia')listosTV.clear();actualizarMandosTV();"),
 ("        if(jefe()!=null&&k!==jefe())return true;", """        if(datos.a&&!old.a&&(elegido===1||jefe()!=null&&k!==jefe())){
          confirmarTV(i);
          return true;
        }
        if(jefe()!=null&&k!==jefe())return true;"""),
 ("addEventListener('gamepadconnected',instruccion)", "addEventListener('gamepadconnected',actualizarMandosTV)"),
 ("removeEventListener('gamepadconnected',instruccion)", "removeEventListener('gamepadconnected',actualizarMandosTV)"),
 ("if(!old)instruccion();","if(!old)actualizarMandosTV();"),
 ("    continuar.textContent=modo==='pausa'?", "    if(modo==='guia'&&cuantos&&!opciones.demo){pintarListosTV();return;}\n    continuar.textContent=modo==='pausa'?"))

v('fiesta-feria',
 ("const turno=farol?'Faroles del río':show?.nombre||'El guardián';","""const ingles=!!window.KFJ?.en;
  const turno=farol?(ingles?'River lights':'Faroles del río'):id==='shibuya'?(ingles?'Neon Kitsune':'Kitsune de neón'):show?.nombre||(ingles?'The guardian':'El guardián');"""),
 ("  const fondo=document.createElement('aside');","""  const gps=Array.from(navigator.getGamepads?.()||[]).filter(Boolean);
  const botones=humanos.map((h,i)=>{
    const gp=gps.find((g,k)=>(G.GP?.playerOf?.(k)??k)===i);
    return h?(i+1)+'P · '+(gp&&G.FZ_GPSVG?.principal?.(gp)||'A'):'';
  }).filter(Boolean).join('   ');
  if(!farol&&A.ask){
    s.who=humanos.indexOf(true);
    const m=ingles?'Work together! Press once each time the arrow crosses the gold zone. You get 3 tries each. Light '+meta+' lights together for 1 coin each. Trailing players get 2.':
      '¡Todos juntos! Pulsa cuando la flecha pase por el centro dorado. Cada uno tiene 3 intentos. Enciendan '+meta+' luces entre todos para ganar 1 moneda cada uno. Quien va detrás gana 2.';
    await A.ask('<h3>'+turno+'</h3><p>'+m+'</p><b>'+botones+'</b>',[ingles?'Ready':'¡Listos!'],[],modo(s));
    if(!vivo(s))return;
  }
  const fondo=document.createElement('aside');"""),
 ("fondo.className='ff-pulso'+","fondo.className='ff-pulso'+(show&&!farol?' kt-luces':'')+"),
 ("'Acierta para ganar hasta 2 fichas':'Juntos · Enciende '+meta+' luces para vencer'", "(ingles?'Earn up to 2 coins':'Gana hasta 2 fichas'):botones+(ingles?' · Goal ':' · Meta ')+meta"),
 ("(meta?'¡Ahora!':'Toca en el centro')","(meta?(ingles?'Now!':'¡Ahora!'):(ingles?'Press in the center':'Pulsa en el centro'))"),
 ("titulo.textContent='Toca al pasar por el centro';", "titulo.textContent=ingles?'Press in the gold zone':'Pulsa en la zona dorada';"),
 ("titulo.textContent=farol?'¡Al cielo!':total+' luces';", "titulo.textContent=farol?(ingles?'To the sky!':'¡Al cielo!'):total+(ingles?' lights':' luces');"),
 ("f.perfecto?'¡Todos a una!':f.victoria?'¡Guardián vencido!':'¡Casi!'", "window.KFJ?.en?(f.perfecto?'Perfect teamwork!':f.victoria?'Guardian defeated!':'So close!'):f.perfecto?'¡Todos a una!':f.victoria?'¡Guardián vencido!':'¡Casi!'"),
 ("juntos+' luces · '+(f.victoria?regalo:'Conserváis vuestras fichas.')","juntos+' / '+r.meta+(window.KFJ?.en?' lights · ':' luces · ')+(f.victoria?regalo:window.KFJ?.en?'You keep your coins.':'Conserváis vuestras fichas.')"))

v('fiesta-arcade-pista',
 ("juego('sendas','Mensajes del monte','Recuerda en qué puerta apareció la gema. Cuando leas «¡Elige!», señala izquierda o derecha.','Sigue','bosque',21,feria);",
  Path(__file__).with_name('sendas-tv.js').read_text()))
v('fiesta-arcade',("'coronas','pulso']);","'coronas','pulso','sendas']);"))
v('fiesta-arcade-sala',
 ("sendas:['Memoriza la puerta','Espera «¡Elige!»']", "sendas:window.KFJ?.en?['Watch the gems','Repeat with the D-pad']:['Mira las gemas','Repite con la cruceta']"),
 ("if(A.id==='sendas'&&v===3)return '¡Qué reflejos!';","if(A.id==='sendas')return window.KFJ?.en?'Sequence complete!':'¡Serie completa!';"))

v('fiesta-pixel',
 ('    if(entra)montar(s);', """    if(entra&&!mid&&!p.anuncio&&F.umbralTV){
      await F.umbralTV(A,p,()=>montar(s));
      if(!vivo(s))return;
      if(st.neo){p.anuncio=true;A.hud();return;}
    }
    if(entra)montar(s);"""),
 )
v('fiesta-pixel-ciudad',
 ("(st.orbOn===false&&!st.free&&!G._fzShot&&!st.neo.vista&&!st.neo.dado)", "(st.orbOn===false&&!st.free&&!G._fzShot&&!st.neo.vista&&!st.neo.dado&&!st.neo.zorro)"),
 ("const todos=(pix.vista||s.who==null&&!pix.festejo)&&!plano;", "const todos=(pix.vista||s.who==null&&!pix.festejo)&&!plano&&!pix.zorro&&!dado;"),
 ("const zoom=dado?1:", "const zoom=dado||pix.zorro?1:"),
 ("if(dado){\n      const a=dado(),y=", """if(pix.zorro&&!plano)F.visitaTV(g,pix.zorro,Math.round(w/2),Math.round(h*.59),t,quieto);
    if(dado?.caras)F.cubosTV(g,dado,w,h,t,quieto);
    else if(dado){
      const a=dado(),y="""),
 ("        letra(x,y,s.marks?.[j]&&n.k==='fox'?'S':signos[n.k]||'?',", """        if(s.marks?.[j])F.pintar(g,s.pl[s.marks[j].i]?.c?.pj,x,y+10,21,'idle',.5,1);
        else if(n.k==='fox')F.pintar(g,'kitsune',x,y+10,23,'idle',quieto?0:t,-1);
        else if(j===s.mecX?.jt)letra(x,y,'◆',13,limon);
        else letra(x,y,signos[n.k]||'?',"""))
v('fiesta-mecanica',
 ('    // el zorro del santuario sale a robar:',"""    if(st.neo&&G.FZ_PIXEL?.roboTV)return G.FZ_PIXEL.roboTV(A,i,FOX_TAKE,false,kon,()=>FOX.refresh(S));
    // el zorro del santuario sale a robar:"""),
 ('const pot = S.mec.zorro; X.keeperBusy = 1;',"""if(st.neo&&G.FZ_PIXEL?.roboTV)return G.FZ_PIXEL.roboTV(A,i,0,true,kon,()=>FOX.refresh(S));
    const pot = S.mec.zorro; X.keeperBusy = 1;"""))
v('fiesta',
 ("  const corona = DZ?.corona?.();", """  const dadosTV=st.neo&&G.FZ_PIXEL?.giroTV?.(nd);
  let lentoTV;
  const corona = DZ?.corona?.();"""),
 ("    if (st._last === plano.vista && !st.free) {", """    if(dadosTV&&!st.free)dadosTV.paso(dt,slow&&lentoTV?.());
    if (st._last === plano.vista && !st.free) {"""),
 ("    if(st.neo)st.neo.dado=()=>dice.map((die,j)=>vals[j]??(slow?face:frontFace(die)));", """    if(dadosTV){
      lentoTV=()=>face;
      dadosTV.turno(d,slow&&face);
      st.neo.dado=dadosTV;
    }"""),
 ('    stopDrum(); if (slow) { clearInterval(ft); }',"""    const visibleTV=dadosTV?.parar();
    stopDrum(); if (slow) { clearInterval(ft); if(visibleTV)face=visibleTV; }"""),
 ('    const front = frontFace(die);', '    const front = visibleTV??frontFace(die);\n    dadosTV?.impacto();'),
 ('    if(DZ&&!dbl)await DZ.clack', '    if(DZ&&!dbl&&!dadosTV)await DZ.clack'),
 ('  if (dbl) { let r = null; try { r = await DZ.dragon', """  if(dadosTV&&DZ?.retirar){
    dice.forEach(die=>DZ.retirar(die));
    if(dbl){await G.FZ_PIXEL.dragonTV(S,i,vals,bonus);if(!S||S.st!==st)return {n:tot,num:null};}
  }else if (dbl) { let r = null; try { r = await DZ.dragon"""),
 ("    const monje=S.monk?.userData.pj;", """    if(st.neo&&G.FZ_PIXEL?.estamparTV){
      await G.FZ_PIXEL.estamparTV(S,i,true,stampSnd);
      if(!vigente())return;
      sfx.fan();hud();
      await banner('<b>Goshuin · '+esc(B.n)+'</b><small>'+esc(p.name)+' · '+p.lan+(window.KFJ?.en?' seals':' sellos')+'</small>',1720,'gold');
      return;
    }
    const monje=S.monk?.userData.pj;"""),
 ("  const hk=new TH.Group(), ocultos=[];", """  if(st.neo&&G.FZ_PIXEL?.estamparTV){
    await sealTex(i);if(!vigente())return;
    await G.FZ_PIXEL.estamparTV(S,i,false,stampSnd);if(!vigente())return;
    const marca=await putSeal(i,at);if(!vigente()||!marca)return;
    marca.tag.visible=true;marca.bob(0);sfx.fan();
    const precio=S.nodes?.[at]?.cost;
    const aviso=window.KFJ?.en?(precio?'You collect the toll of '+precio+'.':'Collect up to 10 coins when others land here.'):
      (precio?'El peaje de '+precio+' es para ti.':'Quien caiga aquí te paga hasta 10 monedas.');
    await banner('<b>'+esc(p.name)+'</b><small>'+aviso+'</small>',2150,'gold');
    return;
  }
  const hk=new TH.Group(), ocultos=[];"""),
 ("if (G.FZ_OBJ && S.pl[i] && S.pl[i].obj)", "if(S.st.neo&&G.FZ_PIXEL?.objetoTV)return G.FZ_PIXEL.objetoTV(S,i,k,IT.n); if (G.FZ_OBJ && S.pl[i] && S.pl[i].obj)"))

def parte(nombre, inicio, fin):
    contenido=(Path(sys.argv[1])/(nombre+'.js')).read_text()
    a=contenido.index(inicio)
    return contenido[a:contenido.index(fin,a)]

taiko='fiesta-cuentos'
v(taiko,
 (parte(taiko,'  if(A.human(guia)){\n    const k=await A.ask(tambor()', '  s.who=null;'),"""  const en=!!window.KFJ?.en,M=(a,b)=>en?b:a;
  const totalTV=s.pl.length*lista.length,uno=Math.ceil(totalTV*.45),dos=Math.ceil(totalTV*.8);
  const gps=Array.from(navigator.getGamepads?.()||[]).filter(Boolean);
  const botones=s.pl.map((p,i)=>{
    if(!A.human(i))return '';
    const gp=gps.find((g,k)=>(G.GP?.playerOf?.(k)??k)===i);
    return (i+1)+'P · '+(gp&&G.FZ_GPSVG?.principal?.(gp)||'A');
  }).filter(Boolean).join('   ');
  if(botones&&A.ask){
    s.who=s.pl.findIndex((p,i)=>A.human(i));
    const instrucciones=M('¡Todos en equipo! El aro se encoge. Cuando llegue al centro y diga «¡Ahora!», pulsa una vez. Hay 8 golpes.',
      'Team up! Watch the ring shrink. Press once when it reaches the drum and says “Now!”. You get 8 beats.');
    const premios=M('Aciertos del equipo · ','Team hits · ')+uno+' = +1   /   '+dos+' = +2 '+
      M('monedas para cada uno. Nadie pierde monedas.','coins each. No coins lost.');
    const titulo=M('El festival del tambor','Drum festival');
    await A.ask('<div class="kt-taiko"><h3>'+titulo+'</h3><p>'+instrucciones+'</p><p><b>'+premios+'</b></p><strong>'+botones+'</strong></div>',
      [M('¡A tocar!','Start drumming')],[],clase);
    if(!vivo(s))return;
  }
"""),
 ("const marcador=()=>{cuenta.textContent='Equipo  '+aciertos+' / '+total+'  ·  '+plenos+' '+(plenos===1?'pleno':'plenos');};",
  """const marcador=()=>{cuenta.textContent=M('Equipo ','Team ')+aciertos+' / '+total+
    '   ·   '+uno+' = +1   /   '+dos+' = +2   ·   '+botones;};"""),
 ("const texto=(marca.tocados.length===n?'¡Todos juntos!':listo?'¡Ahora!':dif>210?'Espera':'Eco')", "const texto=(marca.tocados.length===n?M('¡Todos juntos!','Together!'):listo?M('¡Ahora!','Now!'):dif>210?M('Espera','Wait'):'…')"),
 ("        const t=pulso();\n        ultimaMarca=t;", """        if(window.kPause?.paused||document.hidden){inicio=performance.now()-ultimaMarca;raf=requestAnimationFrame(tick);return;}
        const t=pulso();
        ultimaMarca=t;"""),
 ("  await A.banner('<b>'+['¡Buen ensayo!','¡Al unísono!','¡El cielo se ilumina!'][puntos]+'</b><small>'+aciertos+' de '+total+' toques'+(puntos?' · +'+puntos+' por persona':' · Nadie pierde fichas')+'</small>',2450,'gold nb');",
  """  const titulosTV=en?['Good practice!','In harmony!','The sky lights up!']:['¡Buen ensayo!','¡Al unísono!','¡El cielo se ilumina!'];
  await A.banner('<b>'+titulosTV[puntos]+'</b><small>'+aciertos+' / '+total+M(' golpes',' hits')+
    (puntos?' · +'+puntos+M(' por persona',' each'):M(' · Nadie pierde monedas',' · No coins lost'))+'</small>',2450,'gold nb');"""))
tramo(taiko,'async function taiko(A,c){','const pigmentos=',
 ("aviso(i,'Espera','antes')","aviso(i,M('Espera','Wait'),'antes')"),
 ("aviso(i,listo?'¡Toca!':'Espera',","aviso(i,listo?M('¡Toca!','Hit!'):M('Espera','Wait'),"),
 ("const quieto=leve(s);","const quieto=leve(s);\n  if(st.neo)fondo.classList.add('kt-taiko-pixel');"))
# Kabukimaru tiene su propio sprite pintado, sin fichero de luces s1.
v('fiesta-pixel-3d',("pj!=='tanuki'&&pj!=='hakuryu'","pj!=='tanuki'&&pj!=='hakuryu'&&pj!=='kabukimaru'"))
v('fiesta-pixel-reparto',
 ("samurai:['piel','laca'],monje:", "kabukimaru:['piel','laca'],samurai:['piel','laca'],monje:"),
 ("  if(pj==='monje')r(x-5,y-8,7,1,crema);", """  if(pj==='kabukimaru'){
    for(let k=0;k<7;k++)oval(x+3*k-9,y-10+Math.abs(k-3),4,5,negro);
    oval(x,y,11,9,nieve);r(x-7,y-9,15,2,oro);
    for(const d of [-1,1]){
      linea(x+d*2,y-4,x+d*8,y-7,rojo,2);linea(x+d*9,y+1,x+d*6,y+5,rojo,2);
      r(x+d*9,y-3,2,3,rojo);
    }
  }
  if(pj==='monje')r(x-5,y-8,7,1,crema);"""))

# Las minas conservan el movimiento discreto, el atlas y las partidas con semilla.
mina='fiesta-arcade-mina'
v(mina,
 ('const N=19,H=11,L=16,X=i=>16+(i%N)*L,Y=i=>14+Math.floor(i/N)*L;',
  """const N=15,H=9,L=19,X=i=>27+(i%N)*L,Y=i=>24+Math.floor(i/N)*L;
const tr=(a,b)=>window.KFJ?.en?b:a;"""),
 (parte(mina,"      if(!b||a===9","  // Una sola cola"),"""      // Cada saco descansa sobre tierra excavable. El primer premio de
      // cada rincón está a una pulsación y el oro requiere abrir un paso.
      if(!b||!a||a===7||b===4&&a!==5)hueco(i);
      if((a===3&&b===1)||(a===1&&b===3))celdas[i]=2;
      if((a===2&&(y===1||y===6))||(a===5&&y===3))
        sacos.push({i,y:Y(i),alerta:0});
      else if((a===1&&!b)||(a===0&&b===1)||a===4&&b===2||a===6&&b===1||a===3&&b===3)
        joyas.add(i);
    }
  }
  const guardias=[{},{}];
  guardias.forEach((q,i)=>{colocar(q,4*N+4+i*6);q.cd=0;});
  p.forEach((q,i)=>{colocar(q,bases[i]);q.escudo=2.75;});
"""),
 ('const farol={i:5*N+9,t:9,vivo:false};','const farol={i:4*N+7,t:9,vivo:false};'),
 ('      const d=destino(q);',"""      let d=destino(q);
      // El giro breve hacia un lateral también se admite en el último tramo de excavación.
      if(d!=null&&q.meta!==q.pos&&Math.abs(d-q.meta)!==Math.abs(q.meta-q.pos))q.pedido=d;
      if(q.pos===q.meta&&d==null&&q.pedido!=null&&pasos[q.pos].includes(q.pedido))d=q.pedido;
      if(q.pos===q.meta||d===q.pos)q.pedido=undefined;"""),
 ('mover(q,dt,q.magia>0?6.7:5.4,', 'mover(q,dt,q.magia>0?6.7:q.cpu?4.7:5.2,'),
 ('if(celdas[q.pos]===1){if(luna)q.pico=A.t;',"""if(celdas[q.pos]===1){
        for(const bolsa of sacos)if(!bolsa.abierto&&!bolsa.caida&&bolsa.i+N===q.pos){
          bolsa.minero=q.i;A.son('madera',q,1.24,.7);
        }
        if(luna)q.pico=A.t;"""),
 ('        if(s.alerta<.68)continue;', '        if(s.alerta<.91)continue;'),
 ('1-s.alerta/.68','1-s.alerta/.91'),
 ('if(s.abierto){if(cobrar(x,s.y,4))sacos.splice(j,1);continue;}',"""if(s.abierto){
        // Si saliste a tiempo por un túnel, la moneda rueda hacia ti.
        // Un golpe, una pared o alejarse dejan el oro a quien llegue primero.
        const q=p[s.minero],k=s.iman;
        if(k!=null){
          const u=Math.min(1,(A.t-k)/.34);
          s.mx=x+(q.x-x)*u;s.my=s.y+(q.y-s.y)*u-9*Math.sin(Math.PI*u);
          if(u>=1){puntos(q,4);sacos.splice(j,1);A.son('moneda',q);}
        }else if(cobrar(x,s.y,4))sacos.splice(j,1);
        continue;
      }"""),
 ('      for(const q of p)if(cerca(q,x,s.y))golpe(q);',"""      for(const q of p)if(cerca(q,x,s.y))golpe(q);
      if(s.abierto){
        const q=p[s.minero];
        if(q&&!q.cd&&Math.abs(q.x-x)>10&&Math.abs(q.x-x)<L*2.7&&
            Math.abs(q.y-s.y)<L*1.1&&!celdas[s.i+Math.sign(q.x-x)]){
          s.iman=A.t;s.mx=x;s.my=s.y;
        }
      }"""),
 ('    if(recarga>1&&joyas.size+sacos.length<4)recarga=1;',"""    if(recarga>1&&joyas.size+sacos.length<6)recarga=1;"""),
 ('    let nuevas=0;',"""    // Segunda veta de oro en tierra firme, siempre por parejas.
    if(sacos.length<=2){
      const libre=i=>celdas[i]===1&&celdas[i+N]===1&&!joyas.has(i)&&!joyas.has(i+N)&&
        !bloqueado(i)&&!bloqueado(i+N)&&!p.some(q=>q.meta===i||q.meta===i+N);
      const pares=opciones.filter(i=>i<espejo(i)&&libre(i)&&libre(espejo(i)));
      if(pares.length){
        const izq=pares[dado(pares.length)];
        for(const j of [izq,espejo(izq)])sacos.push({i:j,y:Y(j),alerta:0});
        for(let j=opciones.length-1;j>=0;j--)if(bloqueado(opciones[j])||bloqueado(pareja(opciones[j])))opciones.splice(j,1);
      }
    }
    let nuevas=0;"""),
 ('      const x=X(i)-8,y=Y(i)-8,tono=i*31%7,estrato=Math.floor(i/N/4);',"""      const x=X(i)-9,y=Y(i)-9,tono=i*31%7,estrato=Math.floor(i/N/3);
      // Sombra entre estratos y pequeños fragmentos de mica.
      r(x,y,L,L,galeria.sombra);
      if(celdas[i]===1){
        r(x+1,y+1,L-2,L-2,galeria.lateral);r(x+16,y+7,2,3,galeria.franja[estrato]);
      }else if(!celdas[i])r(x,y,L,L,galeria.cielo);"""),
 ('r(x,y,L,L,suelo);', 'r(x,y,L,L,suelo);r(x,y+17,19,2,galeria.sombra);r(x+17,y+3,2,11,galeria.lateral);'),
 ("if(duo&&i%N===9)", "if(duo&&i%N===7)"),
 ('    vivo(g);',"""    r(0,0,320,14,'#180f2b');r(0,13,320,1,galeria.filo);
    for(const h of [0,308]){
      r(h,14,12,174,galeria.bajo);
      for(let j=0;j<5;j++){
        const y=23+j*36;
        r(h+3,y,6,22,galeria.lateral);r(h+4,y,2,19,galeria.filo);
        r(h+2,y+2,8,3,galeria.sombra);r(h+2,y+17,8,3,galeria.sombra);
      }
    }
    vivo(g);
    // Una leyenda permanente, también en la repetición.
    g.gema(23,7,'#64f8ff',5);texto('+1',39,7,'#88fff5',9);
    texto(tr('Saco','Bag'),88,7,blanco,9);texto('+4',111,7,oro,9);
    const txt=farol.vivo?tr('¡Farol central!','Get lantern!'):p.some(q=>q.magia>0)?tr('Oni azul +3','Blue oni +3'):tr('Esquiva al oni','Dodge red oni');
    texto(txt,217,7,farol.vivo?oro:blanco,9,104);"""),
 ("if(s.abierto)moneda(g,x,y,A.t+s.i);", """if(s.abierto){
        moneda(g,s.mx??x,s.my??y,A.t+s.i);
        if(s.iman==null)texto('+4',x,Math.max(21,y-13),oro,9);
      }"""),
 ("        if(s.alerta&&!s.caida){", """        if(!s.alerta&&!s.caida&&celdas[s.i+N]){
          const a=Y(s.i+N),dy=A.reducido?0:Math.round(Math.sin(A.t*5));
          r(x-6,a-5,13,11,'#291932a4');r(x-6,a+5,13,1,oro);
          g.flecha(x,a+dy,0,1,oro);
        }
        if(s.alerta&&!s.caida){"""),
 ("          texto('!',x,y-12,'#fff07b',14);", """          texto('!',x,Math.max(19,y-12),'#fff07b',14);
          for(const d of [-1,1])if(!bloqueado(s.i+N+d))g.flecha(x+15*d,Y(s.i+N),d,0,blanco);"""),
 ("      g.pj(q,x,y+3,24,q.cd?'perder':q.destello>0?'ganar':'idle',A.t,fuente);", """      const py=Math.max(y,33);
      if(py!==y)r(x-2,y-2,5,py-y,q.color);
      g.pj(q,x,py+4,26,q.cd?'perder':q.destello>0?'ganar':q.meta!==q.pos?'correr':'idle',A.t,fuente);
      {const y=py;
      // Carrocería esmaltada, faro y ruedas con excentricidad según recorrido.
      r(x-9,y+1,19,6,tinta);r(x-8,y+2,17,3,color);
      r(x+6*q.mirar-1,y+3,3,2,blanco);"""),
 ("      if(q.meta!==q.pos&&!q.cd){", """      for(const d of [-1,1]){
        const w=x+d*5;r(w-2,y+5,5,4,'#261c35');r(w-1,y+6,3,2,'#b9874d');
        r(w+(Math.round((q.x+q.y)*.23)%3)-1,y+6,1,1,blanco);
      }
      }
      if(q.meta!==q.pos&&!q.cd){"""),

 ("    texto(['Cava bajo el saco','¡Apártate!','Atrapa la moneda','Esquiva a los oni'][paso],160,24,blanco,16);",
  """    texto(tr(['Cava bajo el saco','¡Sal a un lado!','¡El oro te sigue!','Esquiva al oni rojo'],['Dig under the bag','Step to one side!','Gold follows you!','Dodge the red oni'])[paso],160,24,blanco,16);"""),
 ('else if(t<5)grande(moneda,156,91);',"""else if(t<4.44){const u=Math.min(1,(t-3.7)/.74);grande(moneda,156+(x-156)*u,91-32*Math.sin(Math.PI*u));}"""),
 ("else texto('+4',156,72,oro,20);","else texto('+4',x,54,oro,17);"),
 ("texto('Cristal +1',44,174,'#8efff1',11);texto('Moneda +4',155,174,oro,11);texto('Te aturde',266,174,'#ff9a88',11);","""texto(tr('Gema +1','Gem +1'),44,174,'#8efff1',11);texto(tr('Moneda +4','Coin +4'),155,174,oro,11);texto(tr('Te aturde','Stuns you'),266,174,'#ff9a88',11);"""),
 (parte(mina,"  const pista=id==='veta'?",'\n}\n})(K.games.FZ_ARCADE);'),"""  const intro=tr('Muévete para cavar. Gema +1. Cava en la flecha bajo el saco y sal a un lado para ganar +4. Evita al oni rojo.',
    'Move to dig. Gems score 1. Dig at the arrow under a bag and step aside for 4. Dodge red oni.');
  const pista=id==='veta'?tr(' Suman en pareja.',' Both scores count.'):tr(' Gana quien sume más.',' Most points wins.');
  juego(id,n,intro+pista,tr('Cavar','Dig'),'noche',32,mina,modo);"""))
v('fiesta-arcade-mina',("g.arco(x,y,9,1-s.alerta/.91,", "g.arco(x,y,9,Math.max(0,1-s.alerta/.91),"))

# El diálogo es un control de dos filas, incluso con el texto todavía apareciendo.
# No se aplica al botón independiente de la ceremonia de Nara.
v('gamepad',
 ("(el.matches(SKIP) && !(el.id === 'bk'", "(el.matches(SKIP) && !el.matches('.fz-host .fz-hskip') && !(el.id === 'bk'"),
 ("const move = (dx, dy, pool) => { const all = pool || reachable();", """const move = (dx, dy, pool) => { const all = pool || reachable();
    if (!pool && !window.kPause?.paused) {
      const hablar = all.find(b => b.matches('.fz-host .fz-hb'));
      if (hablar) {
        const sk = all.find(b => b.matches('.fz-hskip') && b.parentElement === hablar.parentElement);
        const destino = sk && (dy < 0 || (!dy && focus === sk)) ? sk : hablar;
        if (destino !== focus) setFocus(destino);
        return;
      }
    }"""))
v('fiesta',
 ("<button class=\"fz-hskip\">${CQ ? 'Saltar' : 'Saltar ⏭'}</button>","""<button class="fz-hskip">${window.KFJ?.en?'↑  Skip':'↑  Saltar'}</button>"""),
 ("if (lines[li]?.stamp) box.insertAdjacentHTML", """if (!window.kPause?.paused && G.GP?.setFocus && navigator.getGamepads?.()?.[0])
      G.GP.setFocus(box.querySelector('.fz-hb'));
    if (lines[li]?.stamp) box.insertAdjacentHTML"""))
v('fiesta-arcade-mina',
 ('      const {x,y,color,borde}=q;',"""      const {y,color,borde}=q;
      let sep=0;
      for(const otro of p)if(otro!==q&&Math.abs(q.x-otro.x)<18&&Math.abs(q.y-otro.y)<14)
        sep+=Math.sign(q.i-otro.i)*(18-Math.abs(q.x-otro.x))*.5;
      const x=Math.max(13,Math.min(307,q.x+sep));"""))
tramo(taiko,'async function taiko(A,c){','const pigmentos=',
 ("if(st.neo)fondo.classList.add('kt-taiko-pixel');","""const pintarTambor=st.neo&&G.FZ_PIXEL?.tamborTV?.(fondo,n);
  if(pintarTambor)fondo.classList.add('kt-taiko-pixel');"""),
 ("ruedasEco[i].classList.add","ruedasEco[i]?.classList.add"),
 ("const listo=Math.abs(dif)<=210;","const listo=Math.abs(dif)<=210;\n        if(pintarTambor)pintarTambor(t,dif,marca.tocados,quieto);"))

# Nunca reutilizar una curva si se ha sustituido el mp3.
import hashlib, json
banco=Path(__file__).with_name('diccion.json')
tomas={}
for clave,(huella,*datos) in json.loads(banco.read_text()).items():
    idioma,resto=clave.split('/',1)
    pista=Path('snd')/('voces4-es' if idioma=='es' else 'voces4')/(resto+'.mp3')
    if pista.exists() and hashlib.sha256(pista.read_bytes()).hexdigest()[:16]==huella:
        tomas[clave]=datos
diccion=Path(__file__).with_name('diccion-tv.js').read_text().replace('__PARTITURAS__',json.dumps(tomas,separators=(',',':')))
v('voces',
 ('  const envelopes = new WeakMap();','  const envelopes = new WeakMap();\n'+diccion),
 ('// Las tres descargas en vuelo','prepararBocaTV(id,b);\n      // Las tres descargas en vuelo'),
 ('const env = envelope(b), offset = env.inicio;',"""const env = envelope(b), offset = env.inicio;
    // Dejar que el mezclador reciba el arranque ANTES de la primera sílaba.
    start=Math.max(start,a.currentTime+.018);"""),
 ('const pos = (v.offset + avance(v, elapsed)) * hz;',"""// Anticipar un cuadro de dibujo y la inercia de la mandíbula.
      const pos = (v.offset + avance(v, Math.min(v.end-v.start,elapsed+.034))) * hz;"""),
 ('if (Number.isFinite(a.outputLatency) && a.outputLatency > 0) return render - a.outputLatency;',
  'const latencia=a.outputLatency; if(Number.isFinite(latencia)&&latencia>0)return render-latencia;'),
 ('const key = lang() + \'/\' + k + \'/\' + e;',"""const key = lang() + '/' + (k==='kabukimaru'?'samurai':k) + '/' + e;"""),
 ("if (k === 'zorro' ? !zorro[e] : !PJS.includes(k) || zorro[e]) return;",
  """if(k==='kabukimaru'){if(e==='visita')e='elige';if(e==='hup')return;}
    else if (k === 'zorro' ? !zorro[e] : !PJS.includes(k) || zorro[e]) return;"""),
 ("    pre: (k) => {","    pre: (k) => {\n      if(k==='kabukimaru')k='samurai';"))
v('caras',
 ('const speed = WT[i] > W[i] ? 40 : 24;', 'const speed = WT[i] > W[i] ? 47 : 52;'),
 ('const apertura = opening*(1-.58*aire)*(1-.26*o)*(1-.21*cierra);',
  'const apertura = Math.min(.92,opening*1.09*(1-.62*aire)*(1-.23*o)*(1-.23*cierra));'))

mando='fiesta-mando'
v(mando,
 ("  const openMap = (fromPause, consulta) => {","""  const openMap = (fromPause,consulta)=>{
    try{return montarMapaTV(fromPause,consulta);}
    catch(error){
      if(mode==='map')recuperarMapaTV(error);
      else console.error(error);
      return false;
    }
  };
  function recuperarMapaTV(error){
    console.error('Cámara del tablero',error);
    try {closeMap();} catch(e) {
      console.error(e);if(S()?.st){S().st.free=null;S().st.planoTV=false;}
      MP.box?.remove();$('#fzov')?.classList.remove('kmd-map-on');
      const done=MP.done;MP.done=null;mode=null;PZ.off();done?.();
    }
  }
  const montarMapaTV = (fromPause, consulta) => {"""),
 ("    if (f3() === 'sr') return [it(stickG(), 'Moverte'), it(okG(), 'Siguiente jugador'),", """    if (f3() === 'sr') return [it(stickG(), 'Moverte'), it(okG(), MP.faros?.length>1?(window.KFJ?.en?'You / landings':'Aquí / destinos'):'Siguiente jugador'),"""),
 ("      $('.kmd-leg', MP.box).innerHTML = legend();","      MP.medidasTV=null;$('.kmd-leg', MP.box).innerHTML = legend();"),
 ("  const tagsHtml = (s) =>",Path(__file__).with_name('camara-tv.js').read_text()+"\n  const tagsHtml = (s) =>"),
 ('    MP.done = opt.done;',"""    MP.done = opt.done;
    MP.jugadorTV=opt.i??s.cur;
    prepararFaros(s,opt);
    $('.kmd-leg',box).innerHTML=legend();"""),
 ('    MP.done?.(); MP.done = null;',"""    MP.faros=null;MP.proy=null;MP.medidasTV=null;MP.save=null;MP.cur=null;MP.glide=null;
    const done=MP.done;MP.done=null;done?.();"""),
 ("    if (!MP.plano) goTo(overview(S()));","""    if (!MP.plano) {
      // No modificar el objetivo que almacena la vista cenital.
      MP.cur={...MP.cur,at:MP.cur.at.clone()};
      goTo(encuadreTV(S()));
    }"""),
 (parte(mando,'    // letreros de cada jugador sobre su ficha','  // dedo: arrastrar'),"""    proyectarTV(s);
  };

"""),
 ("    if (e(OK(gp))) { const s = S(), n = s.pl.length;","""    if(e(OK(gp))){
      if(MP.faros?.length>1)return enfocarTV((MP.indiceTV+1)%MP.faros.length);
      const s = S(), n = s.pl.length;"""),
 ("if (e(2)) focusPl(S().cur || 0);","if(e(2))enfocarTV(0);"),
 ("if (mode === 'map') mapFrame(dt);","""if (mode === 'map') {
      try {mapFrame(dt);}
      catch(error){
        recuperarMapaTV(error);
      }
    }"""),
 ("it(okG(), 'Siguiente jugador'), it(oneG(3)", """it(okG(), MP.faros?.length>1?(window.KFJ?.en?'You / landings':'Aquí / destinos'):'Siguiente jugador'), it(oneG(3)"""),
 ('if (mode === \'map\' && (!MP.plano || !leader || gp === leader))','if (mode === \'map\' && (!leader || gp === leader))'))
v('fiesta-viajes',
 ("=>ciudad&&humano&&h===destino2?", "=>humano&&(id==='floracion'||ciudad&&h===destino2)?"),
 ("ciudad&&window.KFJ?.en?'Going down':sello?", "id==='floracion'?(window.KFJ?.en?'Free shortcut for everyone':'Atajo gratis para todos'):ciudad&&window.KFJ?.en?'Going down':sello?"))
v('fiesta-pasajes',
 ("    // Una sola pasada por cada señal,", """    if(pasaje.id==='floracion'&&A.human(i)){
      const en=!!window.KFJ?.en;
      const nombre=A.esc(S.pl[i].name);
      if(en)pasaje.ficha=['桜','Mount Fuji in bloom','Petals sweep you into the sky',null,'Cherry blossom bridges','Choose which bridge opens first'];
      const aviso=en?'Spring has arrived! You are the first player to move this season. Pick the first free shortcut for everyone.':
        '¡Llegó la primavera! Abres la temporada por ser la primera persona en jugar en ella. Elige el primer atajo gratis para todos.';
      await A.ask('<h3>'+nombre+' · '+(en?'Spring on Mount Fuji':'Primavera en el Fuji')+'</h3><p>'+aviso+'</p>',
        [en?'See the flowers':'Ver las flores'],[],'fz-encuentro fz-viaje-elige');
      if(!valido(S)||S.mec.pasajes)return;
    }
    // Una sola pasada por cada señal,"""),
 ("await A.banner(k<0?'<b>El viento se lleva los pétalos</b>':\n            '<b>'+nombrePuente[k]+'</b><small>Puente de sakura abierto · 2 rondas</small>',1650,'gold nb');",
  """const en=!!window.KFJ?.en,fin=Math.min(S.round+1,S.rounds);
          const lugar=(en?['Waterfall','Pagoda','Lake']:nombrePuente)[k];
          await A.banner(k<0?(en?'<b>The breeze carries the petals away</b>':'<b>El viento se lleva los pétalos</b>'):
            '<b>'+lugar+'</b><small>'+(en?'Free shortcut through round ':'Atajo gratis hasta la ronda ')+fin+'</small>',2400,'gold nb');"""))
v('fiesta-rutas',
 (parte('fiesta-rutas','  async function cima(e){','  async function comprar(e){'),Path(__file__).with_name('fuji-tv.js').read_text()),
 ("""        if(!vivo())return -1;
        return auto;""","""        if(!vivo())return -1;
        if(p.id==='floracion'&&A.human(i))
          return Promise.race([cierre,A.ask('<h3>'+h+'</h3><p>'+t+'</p>',botones,des,'fz-encuentro fz-viaje-elige')]);
        return auto;"""),
 ("    actor.position.set(px,26.012+py+1.37*sin(PI*salto),pz);",
 """    // Preparar, elevar y amortiguar al llegar sin deformar la figura.
    const impulso=sin(PI*salto),apoyo=sin(PI*Math.min(1,salto*5))+.62*sin(PI*Math.max(0,5*salto-4));
    actor.position.set(px,26.012+py+1.42*impulso-.11*apoyo,pz);
    actor.rotation.z=-d*.089*impulso;"""),
 ("    actor.rotation.y=(d*1.96||PI)*sin(PI*salto)+.32*sin(PI*vuelo);",
  """    actor.rotation.y=(d*1.18||.61)*impulso+.32*sin(PI*vuelo);"""),
 ("      c.rotation.y=.18*sin(t*1.43+j);","""      c.rotation.y=.18*sin(t*1.43+j);
      if(j===op){
        c.position.y-=.14*sin(PI*Math.max(0,5*salto-4));
        c.scale.setScalar(1+.14*salto);
      }"""))
v('fiesta',('    o.position.y+=salto;','    G.FZ_HUELLAS?.trazar(S,i,o,o.userData.ride?LIFT:0);\n    o.position.y+=salto;'))
