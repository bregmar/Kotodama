// Reproduce las dos rutas del pintor. Para una comparación byte a byte se
// puede pasar como argumento una copia del dibujo.js de otra revisión.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const fuente=fs.readFileSync(process.argv[2]||path.join(__dirname,'../App/motor/dibujo.js'),'utf8');
const prueba=Function('assert','crearHuella',`
const THREE={Vector3:class {}, Matrix4:class {}},K={games:{}},LIBERA={mira(){}};
const nGeo=()=>{},nTex=()=>{},aF32=a=>a?.array;
let CUA=0,SUCIO=0;
${fuente.slice(0,fuente.indexOf('// ¿Cabe en la cámara?'))}
const crear=(i,programa)=>{
  const p={id:1,n:8,ut:7,uni:[{n:'t',sl:0,t:'float'},{n:'vec',sl:1,t:'vec3'},
    {n:'m',sl:2,t:'mat3'},{n:'a',sl:5,a:2,t:'float'}],tex:['tex'],atr:[]};
  const m={isShaderMaterial:programa,prog_:p,uniforms:{
    t:{value:0},vec:{value:{x:1,y:2,z:3}},m:{value:{elements:[1,0,0,0,1,0,0,0,1]}},
    a:{value:[1,2]},tex:{value:{image:{_id:i+1,_c:true,_ver:1,_pinta(){}},flipY:true,wrapT:1000,addEventListener(){}}}
  },opacity:1,visible:true,roughness:.6};
  const o={id:i,material:m,matrixWorld:{elements:Array(16).fill(0)},
    geometry:{attributes:{position:{count:3,array:new Float32Array(9)}},drawRange:{start:0,count:3},addEventListener(){}}};
  return {k:i,o,on:true,nu:-1,nt:0};
};
let vistas=0;
for(const datos of [UNI,TUS,LISTA]){
  const parte=datos.subarray;
  datos.subarray=function(...a){vistas++;return parte.apply(this,a)};
}
const grupo=Array.from({length:64},(_,i)=>crear(i,i%3!==0));
const inicial={filas:0,datos:0,bytes:0}, posterior={...inicial};
const cuentas=(q,prev,z)=>{
  for(const [j,k] of ['L','u','t','t2'].entries()){
    if(!z[k]||prev[j]===z[k])continue;
    q[j===0?'filas':'datos']++;q.bytes+=z[k].byteLength;
  }
};
const salida=crearHuella();
for(CUA=1;CUA<=480;CUA++){
  NU=TU;NL=TF;if(CUA%51===0)SUCIO++;
  for(const f of grupo){
    const o=f.o,m=o.material,i=f.k,u=m.uniforms;
    o.matrixWorld.elements[12]=CUA*.125+i;
    u.t.value=i+CUA;u.a.value[0]=-CUA;u.vec.value.y=Math.floor(CUA/19);
    u.m.value.elements[3]=i+.01*CUA;
    if(CUA%17===0)m.opacity=m.opacity===1?.75:1;
    if(CUA%70===0)u.tex.value.wrapT=u.tex.value.wrapT===1000?0:1000;
    if(CUA===160||CUA===320)m.prog_={...m.prog_,id:CUA,n:CUA===160?11:8};
    const z=RENG.get(o)?.[0]||{};
    const prev=[z.L,z.u,z.t,z.t2],prevF=[f.L,f.u,f.t,f.t2];
    const cambia=llena(f,0);
    mete(o,m,GEO.get(o.geometry),0,3,0);
    const g=RENG.get(o)[0];
    const q=CUA===1?inicial:posterior;
    cuentas(q,prevF,f);cuentas(q,prev,g);
    assert.notEqual(f.L.buffer,LISTA.buffer);
    assert.notEqual(f.L,g.L);
    assert.equal(f.L[20],o.matrixWorld.elements[12]);
    assert.equal(LISTA[(NL-1)*PASO+20],o.matrixWorld.elements[12]);
    salida.update(cambia?'1':'0');
    if(!m.isShaderMaterial)continue;
    assert.notEqual(f.u.buffer,UNI.buffer);
    assert.notEqual(f.u,g.u);
    assert.equal(f.u.length,4*(m.prog_.n+1));
    assert.equal(UNI[f.nu*4],u.t.value);
    assert.equal(UNI[LISTA[(NL-1)*PASO+39]*4],u.t.value);
    assert.equal(TUS[f.nu],i+1);
  }
  for(const [buf,inicio,n] of [[LISTA,0,grupo.length*PASO],[LISTA,TF*PASO,grupo.length*PASO],
     [UNI,0,NUF*4],[UNI,TU*4,(NU-TU)*4],[TUS,0,NUF],[TUS,65536,NUF],
     [TUS,TU,NU-TU],[TUS,65536+TU,NU-TU]])salida.update(Float32Array.prototype.subarray.call(buf,inicio,inicio+n));
}
return {inicial,posterior,vistas,huella:salida.digest('hex')};
`);
const datos=prueba(assert,()=>require('node:crypto').createHash('sha256'));
console.log(JSON.stringify(datos));
// Testigo calculado antes de reutilizar memoria, en la rama de entrega.
assert.equal(datos.huella,'f44679d54907494f0270a826a8bd5882ee2a329cf826a987bc36cffdf6fb0719');
if(!process.argv[2]){
  assert.equal(datos.vistas,0);
  assert.equal(datos.posterior.filas,0);
  assert.equal(datos.posterior.datos,42*2*2*3);
}

// El índice no debe retener materiales de las escenas que ya salieron.
if(!process.argv[2]){
  const inicio=fuente.indexOf('const porMaterialTV='),fin=fuente.indexOf('const suelta=',inicio);
  const caso=Function('assert',fuente.slice(inicio,fin)+`
    const firma=m=>m.id;
    const filas=Array.from({length:4000},()=>({})),materiales=Array.from({length:620},(_,id)=>({id}));
    let cambios=0;
    for(let vuelta=0;vuelta<30;vuelta++){
      for(let i=0;i<filas.length;i++){
        const f=filas[i],m=materiales[(i*17+vuelta)%materiales.length];
        if((vuelta+i)%5===0)separaTV(f);
        else {vinculaTV(f,m);vinculaTV(f,m);assert.equal(f.grupoTV.mat,m)}
        cambios++;
      }
      const ids=new Set();
      assert.equal(MATS.length,porMaterialTV.size);
      for(const g of MATS){
        assert.equal(MATS[g.i],g);
        assert.equal(porMaterialTV.get(g.mat),g);
        for(let i=0;i<g.filas.length;i++){
          const f=g.filas[i];
          assert.equal(f.grupoTV,g);assert.equal(f.indiceTV,i);
          assert(!ids.has(f));ids.add(f);
        }
      }
      assert.equal(ids.size,3200);
    }
    for(const f of filas)separaTV(f);
    assert.equal(MATS.length,0);assert.equal(porMaterialTV.size,0);
    return cambios;
  `);
  console.log('Índice de materiales ·',caso(assert),'cambios sin duplicados ni referencias retenidas.');
}

// Una ficha ya descolgada sigue en BAJAS cuando Metal omite el pulso.
// Al volver, también puede reaparecer oculta y con otro material.
if(!process.argv[2]){
 const caso=Function('assert',`
  const LISTA=new Float64Array(40*2400),PASO=40;
  let ALTAS=[],BAJAS=[],VISTAS=[],MOV=[],ESC=null,CUA=1;
  ${fuente.slice(fuente.indexOf('var FILAS='),fuente.indexOf('const visto=o=>'))}
  const raiz=()=>({_pe:null,_fi:null,_vi:true,children:[]});
  const ficha=()=>({...raiz(),isSprite:true,userData:{},material:{opacity:1},matrixWorld:{elements:[1]}});
  const o=ficha(),otra=ficha();
  for(let j=0;j<1000;j++){
    const a=raiz(),b=raiz();a.children=[o];
    o._vi=true;repone(a);
    const vieja=o._fi[0];vinculaTV(vieja,o.material);
    a.children=[];BAJAS.push(o);
    b.children=[otra,o];o._vi=false;
    repone(b);
    assert.equal(vieja.k,-1);
    assert.equal(o._fi.length,0);
    const nueva=otra._fi[0];vinculaTV(nueva,otra.material);
    suelta(vieja);
    assert.equal(FILAS[nueva.k],nueva);
    assert.equal(nueva.k,0);assert.equal(MATS.length,1);
    o._vi=true;ponRama(o,true);vinculaTV(o._fi[0],o.material);
    assert.equal(o._fi[0].k,1);assert.equal(MATS.length,2);
    CUA++;
  }
 `);
 caso(assert);
 console.log('Metal · 1000 cambios de escena con una baja aplazada y reingreso oculto');
}
