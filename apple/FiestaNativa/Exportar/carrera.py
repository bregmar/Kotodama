"""Carrera de Katsuō-ji solo en la edición para televisión."""
from pathlib import Path
import sys
D=Path(sys.argv[1])
def cambiar(f,antes,despues):
    p=D/(f+'.js')
    s=p.read_text()
    assert s.count(antes)==1,(f,antes,s.count(antes))
    p.write_text(s.replace(antes,despues))
def v(a,b):
    cambiar('fiesta',a,b)

v('const sello = i => {','const carreraTV=()=>G.FZ_POSTAL.carrera(S);\nconst sello = i => {')
v("S.nodes = L.N; S.shrineAt", """S.nodes = L.N;
  if(S.sinTemplo)S.nodes[L.shrine].k='blue';
  S.shrineAt""")
v('S.board = st.s; st.calm',"""S.sinTemplo=G.FZ_BOARDS[bi].id==='katsuoji'&&!test&&(!res||!!res.mec?.carreraDaruma);
  S.board = st.s; st.calm""")
v('if (res) fzRestore(res);',"""if (res) fzRestore(res);
  else if(S.sinTemplo)G.FZ_POSTAL.iniciar(S);
  G.FZ_POSTAL.ronda(S);
  if(S.sinTemplo&&S.monk)S.monk.visible=false;
  """)
v('const shrineStop = async (i, aPie=false) => {','const shrineStop = async (i, aPie=false) => { if(carreraTV())return;')
v('const p = S.pl[i], ks = Object.keys(G.FZ_ITEMS);',
  "const p = S.pl[i], ks = Object.keys(G.FZ_ITEMS).filter(k=>k!=='sello'||!carreraTV());")
cambiar('fiesta-boards','const reserva = (s,p) => G.FZ_BOARDS','const reserva = (s,p) => G.FZ_POSTAL?.carrera(s) ? 0 : G.FZ_BOARDS')
v("const texto = !reserva ? 'Ya llevas galletas'", "const texto = carreraTV()?'Estampar es gratis':!reserva ? 'Ya llevas galletas'")
v('const hc = test ? 0 : hcOf(Q);',"const hc = test||G.FZ_BOARDS[bi].id==='katsuoji' ? 0 : hcOf(Q);")
v('const prize = (r) =>',"""const carrera=Bk.id==='katsuoji', L=(a,b)=>window.KFJ?.en?b:a;
    if(carrera)rounds=25;
    const prize = (r) =>""")
v('${Q ? `<button class="fz-el-hc','${carrera?"":Q ? `<button class="fz-el-hc')
v('¿Cuántas rondas?</h2>',"""${carrera?L('Carrera del daruma','Daruma race'):'¿Cuántas rondas?'}</h2>""")
v('${ROUNDS.map(([r, t, d, c], k)',"""${carrera?`<div class="kt-meta"><canvas width="360" height="360"></canvas><div><strong>${L('Seis estaciones · Sin límite de rondas','Six stations · No round limit')}</strong><p>${L('Pasa por cada daruma para estampar tu postal.','Pass each daruma to stamp your card.')}</p><p>${L('Gana quien complete el dibujo primero.','Finish your drawing first to win.')}</p></div></div>`:ROUNDS.map(([r, t, d, c], k)""")
v("    $$('[data-r]', ov).forEach", """    if(carrera){
      G.FZ_POSTAL.pintar($('.kt-meta canvas',ov).getContext('2d'),63);
      $('.fz-el-note',ov).textContent=L('Mira el mapa. Algunos atajos se saltan estaciones.','Check the map. Some shortcuts skip stations.');
    }
    $$('[data-r]', ov).forEach""")
v("const hero = () => { const Bk = G.FZ_BOARDS[bi], lk", """const hero = () => {
      $('#go b',ov).textContent=G.FZ_BOARDS[bi].id==='katsuoji'?'Daruma':'Rondas';
      const Bk = G.FZ_BOARDS[bi], lk""")
v('const ctr = S.pts.reduce','if(carreraTV())return G.FZ_POSTAL.tour();\n  const ctr = S.pts.reduce')
v('G.FZ_POSTAL?.estacion(p.pos)','G.FZ_POSTAL?.estacion(p.pos,S)')
v('await G.FZ_POSTAL.pasar(mecA(),i);',"""await G.FZ_POSTAL.pasar(mecA(),i);
      if(G.FZ_POSTAL.fin(S)){
        if(k>1)await num?.userData.off?.();
        G.FZ_JUICE?.forkOff?.();
        return;
      }""")
v('await walk(i, n, num); if (S?.pl[i]!==p) return;', 'await walk(i, n, num); if (S?.pl[i]!==p||G.FZ_POSTAL.fin(S)) return;')
v('S.round <= S.rounds; S.round++) {','carreraTV() || S.round <= S.rounds; S.round++) {\n    G.FZ_POSTAL.ronda(S);')
v('      G.FZ_HUELLAS?.cerrar(S,ord[k],addF);', """      if(G.FZ_POSTAL.fin(S)){S.who=null;return ceremonia()}
      G.FZ_HUELLAS?.cerrar(S,ord[k],addF);""")
v('  try { await awards(); } catch (e)', '  if(!carreraTV())try { await awards(); } catch (e)')
v('goals = nara ? G.FZ_NARA.goals(S, p)', 'goals = carreraTV()?G.FZ_POSTAL.metas(S,i):nara ? G.FZ_NARA.goals(S, p)')
v('precio = sello(i);','precio = carreraTV()?0:sello(i);')
v('let want = L === 2 && guia','let want = (carreraTV()||L === 2) && guia')
v('const goal = nara ?', "const goal = carreraTV()?'Daruma':nara ?")
v("const texto = lleva ? 'Ya llevas galletas'", "const texto = carreraTV()?'Estampar es gratis':lleva ? 'Ya llevas galletas'")
v('if (r) r.innerHTML = S.test ?', "if (r) r.innerHTML = carreraTV()?'Daruma · Ronda '+S.round:S.test ?")
v('Ronda ${R.round} de ${S.rounds}', "Ronda ${R.round}${carreraTV()?' · Daruma':' de '+S.rounds}")
v('`Ronda ${x?.siguiente ?? s.round} de ${s.rounds}`', "G.FZ_POSTAL.carrera(s)?'Daruma · Ronda '+(x?.siguiente??s.round):`Ronda ${x?.siguiente ?? s.round} de ${s.rounds}`")
cambiar('fiesta-mando','const progreso=Math.min(100,Math.max(0,ronda/s.rounds*100));',
        'const progreso=G.FZ_POSTAL.carrera(s)?Math.max(...s.pl.map(p=>p.lan))*100/6:Math.min(100,Math.max(0,ronda/s.rounds*100));')
cambiar('fiesta-mando','Ronda ${ronda} de ${s.rounds}',"Ronda ${ronda}${G.FZ_POSTAL.carrera(s)?' · Daruma':' de '+s.rounds}")
cambiar('fiesta-ronda','`de ${tot}`',"G.FZ_POSTAL.carrera(S)?'Carrera Daruma':`de ${tot}`")
cambiar('fiesta-ronda','Ronda <b>${n}</b> de ${tot}',"Ronda <b>${n}</b>${G.FZ_POSTAL.carrera(S)?' · Daruma':' de '+tot}")
cambiar('fiesta-fx',"""'Ronda '+(s.round+1)+' de '+s.rounds""", """'Ronda '+(s.round+1)+(G.FZ_POSTAL.carrera(s)?' · Daruma':' de '+s.rounds)""")
cambiar('fiesta-mapa','const metas = nara ?', 'const carrera=G.FZ_POSTAL.carrera(s);\n    const metas = carrera?G.FZ_POSTAL.metas(s,i):nara ?')
cambiar('fiesta-mapa','const meta = nara ?', "const meta = carrera?'Daruma':nara ?")
cambiar('fiesta-mapa','const valor = nara ?', 'const valor = carrera?null:nara ?')
# Retirar las caras del último tiro aunque la carrera acabe a medio recorrido.
v("if (S?.pl[i]!==p||G.FZ_POSTAL.fin(S)) return; if (num.userData.dice)",
  "if (S?.pl[i]!==p) return; if (num.userData.dice)")
v('  // La casilla de embarque no es un segundo premio.',"""  if(G.FZ_POSTAL.fin(S)){S.fastCpu=false;return}
  // La casilla de embarque no es un segundo premio.""")
v("const steps3 = (n) => `<div class=\"fz-st3\">${['Jugadores', 'Tablero', 'Rondas']", """const steps3 = (n) => `<div class="fz-st3">${['Jugadores', 'Tablero', n===3&&G.FZ_BOARDS[bi]?.id==='katsuoji'?'Daruma':'Rondas']""")
cambiar('fiesta-boards', "El templo de los miles de darumas de la victoria. Dos caminos que se cruzan y remolinos que te regresan.",
        "Completa antes que nadie seis estampas en tu postal. Sin límite de rondas.")
