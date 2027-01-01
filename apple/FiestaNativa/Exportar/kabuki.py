"""Enlaces exclusivos de tvOS con el motor común y el álbum familiar."""
import pathlib
import sys

raiz = pathlib.Path(sys.argv[1])

def aplicar(archivo, cambios):
    ruta = raiz / archivo
    texto = ruta.read_text()
    for origen, destino in cambios.items():
        if texto.count(origen) != 1:
            raise ValueError(f'Enlace de Kabuki en {archivo} sin localizar: {origen}')
        texto = texto.replace(origen, destino)
    ruta.write_text(texto)

aplicar('fiesta.js', {
    "PJ.samurai = 'Samurái';": "PJ.samurai = 'Samurái'; PJ.kabukimaru='Kabukimaru';",
    "const PJ_STORY = {": """const PJ_STORY = {
  kabukimaru:['舞','Kabukimaru aprendió a contar los pasos entre bastidores. Un día se apagaron las luces y guio a los actores con el ritmo de sus sandalias.'],""",
    "const SILUETAS = new Set('neko": "const SILUETAS = new Set('kabukimaru neko",
    "const pjLoad = k => {": "const pjLoad = k => { if(k==='kabukimaru')return Promise.resolve(null);",
    "if (!k || k === 'hakuryu' || PJ_LISTOS.has(k))": "if (!k || k === 'hakuryu' || k==='kabukimaru' || PJ_LISTOS.has(k))",
    "const pjMon = async (k, h) => {": """const pjMon = async (k, h) => {
  if(k==='kabukimaru'){
    const o=G.FZ_KABUKI.actor(h),A={seen:0,tick:o.userData.tick};
    o.reloj.onBeforeRender=()=>{A.seen=performance.now();if(!MIX.has(A))mixOn(A)};
    return o;
  }""",
    'if (!G.FZ_TRAZADO?.aplicar(S)) repartoAnterior();':"if (G.FZ_BOARDS[S.bi].id!=='kabuki'&&!G.FZ_TRAZADO?.aplicar(S)) repartoAnterior();",
    'const postal=G.FZ_POSTAL?.progreso(S,i);':'const postal=G.FZ_POSTAL?.progreso(S,i)||G.FZ_KABUKI?.estado(S,i);',
    '    await miniRound();\n    if(S!==actual)return;':"""    const marcasTV=S.pl.map(p=>p.sx.mini1);
    await miniRound();
    if(S!==actual)return;
    G.FZ_HUELLAS?.aplauso(S,marcasTV,addF);
    if(S.mec?.teatro){
      await G.FZ_KABUKI.cierre(mecA(),marcasTV);
      if(S!==actual)return;
    }"""
})
aplicar('fiesta-sel.js',{"const BUSTO = new Set('buda":"const BUSTO = new Set('kabukimaru buda"})
aplicar('fiesta-eq-mascaras.js',{
    "const ojos={":"const ojos={\n  kabukimaru:[79.5,80,120.5,80,9.8,11,105,'#fff4db','#e4c5ae'],",
    "const tonosTV={":"const tonosTV={\n  kabukimaru:['fff4db','e4c5ae','fff4db','e4c5ae'],"
})
aplicar('fiesta.js',{
    'const cambio=addF(i, doble*(F5.red||sui ? -2 : -3));':"""const coste=doble*(F5.red||sui ? 2 : 3);
      const oro=G.FZ_KABUKI?.proteger(S,i,Math.min(p.f,coste))||0;
      const cambio=addF(i,oro-coste);
      if(oro)await banner('<b>'+ (window.KFJ?.en?'Gold paint · Protected!':'Maquillaje dorado · ¡A salvo!')+'</b>',1060,'gold');"""
})
aplicar('fiesta.js',{
    'G.FZ_PETALS && G.FZ_PETALS(st, B);':"if(B.id!=='kabuki')G.FZ_PETALS && G.FZ_PETALS(st, B);"
})
