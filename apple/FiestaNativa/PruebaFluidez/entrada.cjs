// Usa el pintor de producción con reloj artificial y el esqueleto de Tanuki.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const d=path.resolve(process.argv[2]),leer=f=>fs.readFileSync(path.join(d,f+'.js'),'utf8');
global.window=global;global.K={games:{}};global.localStorage={};
const ctx=new Proxy({}, {get:(o,k)=>o[k]??(()=>ctx)});
global.document={createElement:()=>({getContext:()=>ctx})};
global.matchMedia=()=>({matches:false});
require(path.join(d,'three.js'));
require(path.join(d,'tanuki-host.js'));
const src=leer('dibujo');
let ms=0,cuentas=0,prog=0;
const a={THREE,LIBERA:{mira(){}},aF32:a=>a?.array,nReloj:()=>ms,nDi:console.log,
  nGeo:()=>{ms+=3;cuentas++},nTex:()=>{ms++;},nProg:()=>{ms+=4;prog++;return true}};
const preparar=new Function(...Object.keys(a),leer('glsl')+'\n'+leer('estandar')+'\n'+
  src.slice(0,src.indexOf('// ¿Cabe en la cámara?'))+
  src.slice(src.indexOf('async function prepararEntradaTV'),src.indexOf('// Mientras se abre un tablero'))+
  '\nreturn prepararEntradaTV;')(...Object.values(a));
const T=THREE,S={st:{},board:new T.Scene()};
const guia=new T.Group(),body=new T.Group(),m=new T.Mesh(new T.SphereGeometry(1,12,12),new T.MeshStandardMaterial({map:new T.CanvasTexture({}),normalMap:new T.CanvasTexture({})}));
guia.add(body);body.add(m);
assert(K.games.FZ_TKRIG.rig(guia,m,body,2.1,[]));
const color=new T.MeshBasicMaterial();
for(let i=0;i<40;i++)S.board.add(new T.Mesh(new T.BoxGeometry(),color));
S.board.add(S.board.children[0].clone());
let turnos=0,actual=S;
K.games._fz=()=>actual;
(async()=>{
  {
    let tiempo=0,fallo=true,total=0,pasos=0;
    const tren=new Function(...Object.keys(a),src.slice(0,src.indexOf('// ¿Cabe en la cámara?'))+
      '\nreturn texturasTrenTV;')(...Object.values({...a,nReloj:()=>tiempo,nTex:id=>{
        tiempo+=1;total++;return !(fallo&&id===3);
      }}));
    const sc=new T.Scene(),st={s:sc},listas=[];
    for(let i=1;i<=12;i++){
      const im={_id:i,_pinta(){},_ver:1};
      const t=new T.CanvasTexture(im);
      listas.push(im);
      sc.add(new T.Mesh(new T.PlaneGeometry(),[new T.MeshBasicMaterial({map:t}),new T.MeshBasicMaterial({map:t})]));
    }
    await tren(sc,st,()=>{pasos++});
    assert.equal(total,12);assert.equal(pasos,3);
    fallo=false;
    await tren(sc,st,()=>assert.fail('sólo una textura pendiente'));
    assert.equal(total,13);
    await tren(sc,st,()=>assert.fail('las versiones estables se conservan'));
    assert.equal(total,13);
    for(const i of listas)i._ver++;
    await tren(sc,st,()=>{st.dead=true});
    assert.equal(total,16);
    console.log('Shinkansen · 12 mapas compartidos en cuatro tandas, reintento y salida durante la preparación');
  }
  global.CARGANDO=true;
  await preparar(S,guia,()=>{turnos++});
  assert(turnos>=12&&turnos<20);
  assert.equal(cuentas,41);assert.equal(prog,1);assert.equal(guia.parent,null);
  await preparar(S,guia,()=>{turnos++});
  assert.equal(cuentas,41);assert.equal(prog,1);
  for(let i=0;i<40;i++)S.board.add(new T.Mesh(new T.BoxGeometry(),color));
  await preparar(S,guia,()=>{actual=null});
  assert.equal(cuentas,44);
  const cara=new T.Group(),pieza=new T.Mesh(new T.PlaneGeometry(),color);
  pieza.visible=false;pieza.userData.cara=1;
  const resto=new T.Mesh(new T.PlaneGeometry(),color);resto.visible=false;
  cara.add(pieza,resto);
  const mesa={pl:[{obj:cara}],board:new T.Scene(),st:{}};
  mesa.board.add(cara);actual=mesa;
  await preparar(mesa,null,()=>{});
  assert.equal(cuentas,45);assert.equal(pieza.visible,false);
  pieza.visible=true;
  await preparar(mesa,null,()=>{});
  assert.equal(cuentas,45);
  console.log('Entrada · caché de materiales, corte por tiempo y salida durante el tren');
})().catch(e=>{console.error(e);process.exitCode=1});

// La prueba de GPU se hace fuera de la pantalla. No consumir el primer
// gesto, ni esperar indefinidamente al cambiar de tablero o fallar Metal.
(async()=>{
  const fragmento=src.slice(src.indexOf('async function estrenaTableroTV'),src.indexOf('// Mientras se abre un tablero'));
  const ensayo=new Function('TH','window','G','nReloj','nDi','nEnsayoMetal','pintar',`
    let NL,NU,NH,NT,NHL,TF=2400,TU=14000,HUL=[0],ensayandoTV=false;
    ${fragmento}
    function tomaDe(...a){if(!ensayandoTV)throw Error('animación al preparar');NT++;pintar(...a)}
    return {lanza:estrenaTableroTV, estado:()=>[ensayandoTV,NT,NHL]};
  `);
  for(const modo of ['normal','sinGPU','salir','lento','error']){
    let t=0,v=0,consultas=0,pinturas=0;
    const st={s:new T.Scene(),moldeDado:{th:{}},cam:new T.PerspectiveCamera(45,16/9,.1,400),camP:new T.Vector3(0,12,14),
      camAt:new T.Vector3(),r:{_k:4,_foto:true}};
    const partida={st,board:st.s};
    let marcadores=0,retirados=0;
    const dados={
      make(th,stage){assert.equal(stage,st);assert.equal(th,st.moldeDado.th);return new T.Group()},
      retirar(d){assert.equal(d.parent,st.s);st.s.remove(d);retirados++}
    };
    const interfaz=ensayo(T,{CARGANDO:true,nEnsayoMetal:()=>{}},{_fz:()=>partida,FZ_DADOS:dados},()=>t,()=>{},k=>{
      if(k===0)return modo!=='sinGPU';
      assert.equal(k,-1);consultas++;
      return modo==='lento'||consultas<3;
    },(r,s,c)=>{
      assert.equal(r,st.r);assert.equal(s,st.s);assert.notEqual(c,st.cam);assert.equal(s.children.length,1);pinturas++;
      r._k=0;r._foto=false;
      if(modo==='error')throw Error('fallo simulado');
    });
    const paso=async x=>{assert(x>=.998&&x<=1);t+=20;if(modo==='salir'&&++v===2)st.dead=true};
    if(modo==='error')await assert.rejects(interfaz.lanza(partida,paso),/fallo simulado/);
    else await interfaz.lanza(partida,paso,()=>{assert.equal(consultas,0);marcadores++});
    assert.equal(marcadores,modo==='error'?0:1);
    assert.equal(retirados,1);assert.equal(st.s.children.length,0);
    assert.equal(consultas,modo==='normal'?3:modo==='lento'?325:0);
    assert.equal(pinturas,1);assert.deepEqual(interfaz.estado(),[false,0,0]);
    assert.deepEqual(st.r,{_k:4,_foto:true});assert.equal(st.cam.position.length(),0);
  }
  console.log('Ensayo de Metal · final, rechazo, salida, límite de espera y restauración');
})().catch(e=>{console.error(e);process.exitCode=1});

// El rayo cambia su trazo. Un bloque corto o sustituido no puede dejar
// al programa leyendo la memoria del atributo anterior.
{
  const registro=[],cache=new WeakMap();
  let aceptar=true;
  const enlaza=new Function('ATR','ver','f32','nAtr',
    src.slice(src.indexOf('const atributos='),src.indexOf('const piel='))+'return atributos;')(
    cache,a=>a.version,a=>a.array,(g,p,k,v,c)=>{registro.push([g,p,k,v?.length||0,c]);return aceptar});
  const prog={id:7,atr:[['rayo',3]]},nodo={id:52},a={position:{count:4}};
  const malla={attributes:a};
  const dato=()=>({itemSize:3,count:4,version:0,array:new Float32Array(12)});
  const pinta=()=>enlaza(prog,malla,nodo);
  a.rayo=dato();
  for(let i=0;i<12000;i++)pinta();
  assert.deepEqual(registro,[[52,7,0,12,3]]);
  a.rayo=dato();pinta();
  a.position.count=5;pinta();pinta();
  a.position.count=4;pinta();
  delete a.rayo;pinta();pinta();
  a.rayo=dato();aceptar=false;pinta();aceptar=true;pinta();pinta();
  a.rayo.version++;pinta();
  assert.deepEqual(registro.map(x=>x[3]),[12,12,0,12,0,12,12,12]);
  console.log('Kasuga · 12000 lecturas, reemplazo, crecimiento, borrado, reintento y versión');
}
