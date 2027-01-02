// Dibujo: el código original arma y mueve su escena de three.js; aquí se convierte en una lista que Metal pinta.
THREE.RepeatWrapping=1000; THREE.MirroredRepeatWrapping=1002; THREE.ClampToEdgeWrapping=1001; THREE.PCFShadowMap=1;
var TH=THREE, PASO=40, LISTA=new Float32Array(PASO*9000), LUZ=new Float32Array(64), PT=80, TOMAS=new Float32Array(PT*32), NT=0, NL=0, G=K.games, VISTA={s:null,cam:null,r:null};
// ---------- lista de dibujo ----------
const GEO=new WeakMap(),TEX=new WeakMap(),INS=new WeakMap(); let gid=0,iid=0,avisos={}; const v3=new TH.Vector3();
const f32=aF32; // geo.js
const ver=a=>a.version??a.data?.version??0;
const geo=g=>{const A=g.attributes,p=A.position,vv=ver(p)+(A.normal?ver(A.normal)*3:0)+(A.color?ver(A.color)*7:0)+(A.uv?ver(A.uv)*13:0)+(g.index?g.index.version*31:0);let e=GEO.get(g);if(e&&e.v===vv)return e;if(!e){const id=++gid;e={id};GEO.set(g,e);LIBERA.mira(g,0,id);const f=()=>{g.removeEventListener('dispose',f);if(GEO.get(g)?.id!==id)return;GEO.delete(g);ATR.delete(g);PIEL.delete(g);LIBERA.fin(g,0,id)};g.addEventListener('dispose',f)}e.v=vv;e.n=g.index?g.index.count:p.count;if(e.np===p.count&&e.pa===A.normal&&e.ua===A.uv&&e.ca===A.color&&e.ix===g.index){const c=(a,k,w)=>{const v=ver(a);if(e[k]!==v){e[k]=v;nTrozo(e.id,w,f32(a),a.itemSize)}};c(p,'vp',0);if(A.normal)c(A.normal,'vn',1);if(A.uv)c(A.uv,'vu',2);if(A.color)c(A.color,'vc',3);const vi=g.index?g.index.version:0;if(e.vi===vi)return e}e.np=p.count;e.pa=A.normal;e.ua=A.uv;e.ca=A.color;e.ix=g.index;e.vp=ver(p);e.vn=A.normal?ver(A.normal):0;e.vu=A.uv?ver(A.uv):0;e.vc=A.color?ver(A.color):0;e.vi=g.index?g.index.version:0;nGeo(e.id,p.count,f32(p),f32(A.normal),f32(A.uv),f32(A.color),A.color?A.color.itemSize:0,g.index?(g.index.array instanceof Uint32Array?g.index.array:new Uint32Array(g.index.array)):null);return e};
// Bruma, rayos entre las copas y fondo suave: los valores que el juego puso en su paso final de este cuadro.
var AIRE=new Float32Array(36);
// La posición se toma tras el movimiento y el ajuste de cámara de este mismo cuadro.
// Usar coordenadas del mundo también al cruzar puentes y tableros girados.
const centroLoto=new TH.Vector3();
const refraccion=(S,cam)=>{
  AIRE[35]=0;
  if(!S?.pl || G.FZ_CURM || S.st.ahorro)return;
  for(let i=0;i<S.pl.length;i++){
    const o=S.pl[i].obj,d=o?.userData;
    if(!d?.loto?.luz || d.ride || !o.visible || !o.parent || S.pl[i].out)continue;
    const m=o.matrixWorld.elements;
    const h=d.h*Math.hypot(m[4],m[5],m[6]);
    centroLoto.set(m[12],m[13]+h*.47,m[14]).applyMatrix4(cam.matrixWorldInverse);
    if(!(centroLoto.z < -cam.near))continue;
    const radio=Math.min(.28,-.5*h*cam.projectionMatrix.elements[5]/centroLoto.z);
    if(!(radio>.015))continue;
    centroLoto.applyMatrix4(cam.projectionMatrix);
    AIRE[32]=.5+.5*centroLoto.x;AIRE[33]=.5-.5*centroLoto.y;
    AIRE[34]=radio;AIRE[35]=d.loto.luz;
    return;
  }
};
const aire=()=>{ AIRE[0]=0; const U=PANTALLA.comp; if(!U||PANTALLA.cn!==CUA)return; const v=k=>U[k]?U[k].value:0; AIRE[1]=1; AIRE[2]=PANTALLA.halo||0; AIRE[3]=v('tDosel')?tex(v('tDosel')):0; AIRE[0]=1; const f=v('uFoc'),s=v('uSol'),b=v('uBruma'),c=v('uClaro'),r=PANTALLA.rango; AIRE[4]=v('uDof');AIRE[5]=f.x;AIRE[6]=f.y;AIRE[7]=f.z;AIRE[8]=v('uCerca');AIRE[9]=v('uEspejo');AIRE[10]=v('uFase');AIRE[11]=v('uSombra');for(let i=0;i<4;i++){AIRE[12+i]=b[i];AIRE[16+i]=c[i]}AIRE[20]=s.x;AIRE[21]=s.y;AIRE[22]=v('uLadera');AIRE[23]=v('uRasante');AIRE[24]=r?r.x:0;AIRE[25]=r?r.y:1;AIRE[26]=v('uBloom');AIRE[27]=v('uSat');AIRE[28]=v('uVig') };
const tex=t=>{const im=t&&t.image;if(!im||!im._id||!im._pinta)return 0;im._pinta();const c=TEX.get(im);if(c!==im._ver){if(nTex(im._id,t.colorSpace==='srgb'?1:0)===false)return 0;LIBERA.reutiliza?.(im._id);TEX.set(im,im._ver)}if(!TDES.has(t)){TDES.add(t);t.addEventListener('dispose',()=>{if(!TEX.has(im))return;TEX.delete(im);SUCIO++;IDOS.add(im._id);LIBERA.ya(2,im._id)})}return im._id};
// Preparar mapas visibles y fuera de cámara antes de mover el tren.
// No crear una segunda versión si la cortina ya preparó el mismo lienzo.
async function texturasTrenTV(sc,st,paso){
  const vistas=new Set(), cola=[];
  sc.traverse(o=>{
    if(!o.material)return;
    for(const m of Array.isArray(o.material)?o.material:[o.material]){
      const t=m?.map, im=t?.image;
      if(!t?.isTexture||!im?._id||!im._pinta||im._gl||vistas.has(im))continue;
      vistas.add(im);
      if(TEX.get(im)!==im._ver)cola.push(t);
    }
  });
  let comienzo=nReloj(), lote=0;
  for(let i=0;i<cola.length;i++){
    if(st.dead||st.s!==sc)return;
    tex(cola[i]);
    if(i+1<cola.length&&(++lote>=4||nReloj()-comienzo>=3)){
      await paso();
      lote=0;comienzo=nReloj();
    }
  }
}
const IDOS=new Set(); // imágenes desechadas desde el último cuadro de la escena
const PROG=new Map(),UNI=new Float32Array(4*65536),TUS=new Float32Array(131072),HUE=new Float32Array(16*4096),ATR=new WeakMap(),TDES=new WeakSet(),VIR=new WeakMap(),PIEL=new WeakMap();let NU=0,NH=0,OBJ=null;
const propio=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const parchado=(m,o)=>m.isMeshStandardMaterial&&!m.envMap&&(propio(m,'onBeforeCompile')||o.isSkinnedMesh||m.normalMap||m.bumpMap||m.roughnessMap||m.emissiveMap||m.alphaMap);
const virtual=(m,o)=>{let z=VIR.get(m);if(!z)VIR.set(m,z={});const k=(o.isInstancedMesh?1:0)+(o.isSkinnedMesh?2:0)+(o.geometry.attributes.color?4:0)+(o.morphTargetInfluences?8*o.morphTargetInfluences.length:0);let v=z[k];if(!v){v=z[k]=ESTANDAR(m,o);Object.assign(v.uniforms,{recibe_:{get value(){return OBJ.receiveShadow}},bindMatrix:{get value(){return OBJ.bindMatrix}},bindMatrixInverse:{get value(){return OBJ.bindMatrixInverse}},morphTargetInfluences:{get value(){return OBJ.morphTargetInfluences}}})}return v};
const programa=m=>{const k=m.vertexShader+'\u0001'+m.fragmentShader+'\u0001'+JSON.stringify(m.defines||0)+(m.fog?1:0);let p=PROG.get(k);if(p===undefined){try{p=GLSL(m);p.id=PROG.size+1;p.id=nProg(p.id,p.src,p.tex.length,p.atr.length)?p.id:0;if(!p.id)p=null}catch(e){nDi('traductor '+e);p=null}PROG.set(k,p)}return p};
const uniformesTodo=(p,m)=>{const b=NU,U=UNI;let o=b*4;if(b+p.n+2>65536)return 0;
  for(const u of p.uni){const x=m.uniforms[u.n],v=x&&x.value,q=o+u.sl*4;if(u.a&&!(v&&v.elements)){if(v)ponLista(q,u,v)}else pon1(q,v)}
  p.tex.forEach((t,k)=>{const x=m.uniforms[t]&&m.uniforms[t].value;U[(b+p.ut+k)*4]=x&&x.flipY?1:0;TUS[b+k]=x?tex(x):0;TUS[b+k+65536]=x?(x.wrapS===1000?1:0)+(x.wrapT===1000?2:0)+(x.flipY?4:0):0});NU+=Math.max(p.n,p.tex.length)+1;return b};
// Una lista de valores (mat4[], vec4[], float[]): se copia entera, también en el camino corto.
const ponLista=(q,u,v)=>{const U=UNI,n=u.a;if(/^mat/.test(u.t)){const c=+u.t[3];for(let k=0;k<n&&k<v.length;k++)pon1(q+k*4*c,v[k]);return}if(typeof v[0]==='number'){const w=u.t==='float'?1:+u.t[3];for(let k=0;k<n;k++)for(let i=0;i<w;i++){const x=v[k*w+i];if(x!==undefined)U[q+k*4+i]=x}return}for(let k=0;k<n;k++)pon1(q+k*4,v[k])};
// Cada 8 cuadros se comparan todos; entre medias se copian de golpe y se tocan solo los que se mueven.
const pon1=(q,v)=>{const U=UNI;if(v==null)return;if(typeof v==='number')U[q]=v;else if(typeof v==='boolean')U[q]=v?1:0;else if(v.isColor){U[q]=v.r;U[q+1]=v.g;U[q+2]=v.b}else if(v.elements){const n=v.elements.length===9?3:4,e=v.elements;for(let c=0;c<n;c++)for(let r=0;r<n;r++)U[q+c*4+r]=e[c*n+r]}else if(v.x!==undefined){U[q]=v.x;U[q+1]=v.y;if(v.z!==undefined)U[q+2]=v.z;if(v.w!==undefined)U[q+3]=v.w}else if(v.length)for(let i=0;i<4&&i<v.length;i++)U[q+i]=v[i]};
// Cada renglón tiene una copia propia. No retener vistas del espacio de
// trabajo, que se rellena de nuevo en cada toma y también en las fotos.
const copiaTV=(previa,origen,inicio,n)=>{
  if(!previa||previa.length!==n)return origen.slice(inicio,inicio+n);
  // Estas listas son Float32 y las copias nunca comparten el origen.
  // No crear una vista de la lista global por objeto y por material.
  for(let j=0;j<n;j++)previa[j]=origen[inicio+j];
  return previa;
};
const uniformes=(p,m,z)=>{ if(!z)return uniformesTodo(p,m); const largo=Math.max(p.n,p.tex.length)+1; if(z.u&&z.up===p&&z.um===m&&CUA<z.uf&&z.us===SUCIO&&NU+largo+2<=65536){ const b=NU;UNI.set(z.u,b*4);TUS.set(z.t,b);TUS.set(z.t2,b+65536);const V=z.uv;for(let i=0;i<V.length;i++){const u=V[i],x=m.uniforms[u.n];if(x){if(u.a)ponLista(b*4+u.sl*4,u,x.value);else pon1(b*4+u.sl*4,x.value)}}for(let k=0;k<z.tv.length;k++){const x=m.uniforms[p.tex[z.tv[k]]]?.value;if(x)TUS[b+z.tv[k]]=tex(x)}NU+=largo;return b}
  const b=uniformesTodo(p,m); if(!b&&NU!==largo)return b; const offset=b*4;
  if(z.u&&z.up===p&&z.um===m){
    // Comparar antes de escribir. Las entradas ya móviles no vuelven a ser
    // estáticas. Conservar su orden original, incluso al añadir una nueva.
    const V=z.uv;let nuevos=false;
    for(let i=0;i<p.uni.length;i++){
      const u=p.uni[i];
      if(V.includes(u))continue;
      const o=u.sl*4;
      const fin=o+(u.a?u.a*4*(/^mat/.test(u.t)?+u.t[3]:1):u.t==='mat4'?16:u.t==='mat3'?12:4);
      for(let j=o;j<fin&&j<z.u.length;j++){
        if(UNI[offset+j]!==z.u[j]){
          V.push(u);nuevos=true;
          break;
        }
      }
    }
    if(nuevos&&V.length>1)V.sort((a,b)=>a.sl-b.sl);
    z.uf=z.siempre?0:CUA+8;
  }else{
    z.uv=[];z.tv=[];z.uf=0;z.siempre=false;
    for(let k=0;k<p.tex.length;k++){
      const x=m.uniforms[p.tex[k]]?.value;
      if(x&&x.image&&(x.image._c||x.isRenderTargetTexture))z.tv.push(k);
    }
  }
  z.us=SUCIO;z.up=p;z.um=m;
  z.u=copiaTV(z.u,UNI,offset,largo*4);
  z.t=copiaTV(z.t,TUS,b,largo);
  z.t2=copiaTV(z.t2,TUS,b+65536,largo);
  return b;
};
const atributos=(p,g,e)=>{
  if(!p.atr.length)return;
  let z=ATR.get(g);
  if(!z)ATR.set(g,z={});
  for(let k=0;k<p.atr.length;k++){
    const [nombre,ancho]=p.atr[k],a=g.attributes[nombre];
    const q=p.id+'-'+k,anterior=z[q];
    if(!a&&!anterior)continue;
    const version=a?ver(a):0,n=g.attributes.position.count;
    if(anterior&&anterior.a===a&&anterior.version===version&&anterior.n===n)continue;
    // El programa de Metal lee por vértice, no por instancia. Al cambiar
    // el tamaño hay que volver a validar, incluso con la misma versión.
    const datos=a&&a.itemSize===ancho&&a.count>=n?f32(a):null;
    const cargado=nAtr(e.id,p.id,k,datos,ancho);
    if(!datos||cargado!==false)z[q]={a,version,n};
    else delete z[q];
  }
};
const piel=(g,e,o)=>{if(PIEL.get(g))return;PIEL.set(g,1);const A=g.attributes,M=o.morphTargetInfluences&&g.morphAttributes.position||[];nPiel(e.id,A.position.count,f32(A.skinIndex),f32(A.skinWeight),M.map(f32))};
const HUL=new Float32Array(4*512);
let NHL=0,sid=0;const INV=new WeakMap();
const huesos=o=>{const s=o.skeleton,n=s.bones.length;if(s.cuadro_===AHORA&&s.obj_===o&&s.toma_===CUA)return s.lugar_;s.cuadro_=AHORA;s.obj_=o;s.toma_=CUA;const l=s.lugar_=NH;if(NH+n+2>4096||NHL>=511)return 0;const B=s.bones,I=s.boneInverses;let v=INV.get(s);if(!v||v.n!==n){const id=v?v.id:++sid,F=new Float32Array(n*16);for(let i=0;i<n;i++)F.set(I[i].elements,i*16);nInversas(id,F);if(!v)LIBERA.mira(s,4,id);INV.set(s,v={id,n})}
  for(let i=0;i<n;i++)HUE.set(B[i].matrixWorld.elements,(l+i)*16);HUE.set(o.bindMatrix.elements,(l+n)*16);HUE.set(o.bindMatrixInverse.elements,(l+n+1)*16);NHL++;HUL[NHL*4]=l;HUL[NHL*4+1]=n;HUL[NHL*4+2]=v.id;HUL[0]=NHL;NH+=n+2;return l};
// El viento suele mover las matrices sin cambiar el color. Los destellos
// hacen lo contrario. Versiones independientes también cubren el cambio de
// atributo por otro nuevo que empiece por la misma versión.
const copiasDe=o=>{
  let z=INS.get(o);
  if(!z){
    const id=++iid;
    z={id};INS.set(o,z);LIBERA.mira(o,1,id);
    const fin=()=>{
      o.removeEventListener('dispose',fin);
      if(INS.get(o)?.id===id){INS.delete(o);LIBERA.fin(o,1,id)}
    };
    o.addEventListener('dispose',fin);
  }
  const m=o.instanceMatrix,c=o.instanceColor,n=o.count;
  const matrices=z.n!==n||z.m!==m||z.mv!==m.version;
  const colores=z.n!==n||z.c!==c||c&&z.cv!==c.version;
  if(matrices||colores){
    nIns(z.id,n,matrices?m.array:null,colores&&c?c.array:null,!c&&!!z.c?1:0,typeof window!=='undefined'&&window.CARGANDO?1:0,c?.itemSize===4?4:3);
    z.n=n;z.m=m;z.mv=m.version;z.c=c;z.cv=c?c.version:-1;
  }
  return z.id;
};
// Al revisar un objeto, los 16 valores de posición se actualizan aparte.
// La plaza de los uniformes es estable solo en la lista fija.
const cambioFilaTV=(fila,b,fija)=>{
  const v=fila.L;
  let cambia=!v;
  if(v)for(let i=0;i<PASO;i++){
    if(i>=8&&i<24)continue;
    if(LISTA[b+i]!==v[i]&&(fija||i!==39)&&!(i===24&&fila.p)){cambia=true;break}
  }
  fila.L=copiaTV(v,LISTA,b,PASO);
  return cambia;
};
// Camino corto: si nada de su material cambió en la última revisión, se copia su renglón y solo se pone la matriz.
 const RENG=new WeakMap();
const mete=(o,m,e,ini,n,tipo)=>{ if(NL>=9000||!m||m.visible===false||n<=0)return; let z=RENG.get(o);if(z===undefined){z=[];RENG.set(o,z)} let g=null;for(let i=0;i<z.length;i++)if(z[i].m===m&&z[i].ini===ini){g=z[i];break}
  if(g===null){g={m,ini,n,e,L:null,f:0,p:null,w:null,u:null,uf:0,uv:null,tv:null};if(z.length>12)z.length=0;z.push(g)}
  const b=NL*PASO; if(g.L!==null&&CUA<g.f&&g.n===n&&g.e===e&&g.s===SUCIO){ LISTA.set(g.L,b);LISTA.set(o.matrixWorld.elements,b+8);NL++; if(g.c)tex(g.c); if(o.isInstancedMesh){LISTA[b+7]=copiasDe(o);LISTA[b+37]=o.count} if(g.p){OBJ=o;const un=uniformes(g.p,g.w,g);atributos(g.p,o.geometry,e);LISTA[b+39]=un;if(o.isSkinnedMesh)LISTA[b+24]=huesos(o)}else if(g.x){const a=NU;NU+=2;TUS[a]=g.x[0];TUS[a+1]=g.x[1];LISTA[b+39]=a} return }
  const a0=NL; meteTodo(o,m,e,ini,n,tipo,g); if(NL===a0)return; const c=cambioFilaTV(g,b,false); g.n=n;g.e=e;g.s=SUCIO;g.c=m.map&&m.map.image&&m.map.image._c?m.map:null; if(tipo!==0||c)g.f=CUA+1;else g.f=CUA+6+(o.id&3) };
const meteTodo=(o,m,e,ini,n,tipo,g)=>{ let prog=0; g.p=null;g.x=null; let vacio_=0,un=0;if(m.isShaderMaterial||tipo===0&&parchado(m,o)){const w=m.isShaderMaterial?m:virtual(m,o),p=w.prog_===undefined?(w.prog_=programa(w)):w.prog_;OBJ=o;if(p){prog=p.id;g.p=p;g.w=w;un=uniformes(p,w,g);if(e)atributos(p,o.geometry,e)}else if(m.isShaderMaterial||o.isSkinnedMesh)return} const L=LISTA,b=NL*PASO,q=m.map?tex(m.map):0,c=m.color,em=m.emissive,k=m.emissiveIntensity||0,w=o.matrixWorld.elements; NL++;
  let f=0;if(m.transparent)f|=1;if(m.blending===2)f|=2;if(m.side===2)f|=4;if(m.side===1)f|=8;if(!m.isMeshStandardMaterial&&!m.isMeshPhongMaterial)f|=16;if(!m.depthWrite)f|=32;if(!m.depthTest)f|=64;if(o.castShadow)f|=128;if(o.receiveShadow)f|=256;if(m.vertexColors)f|=512;if(m.fog===false)f|=1024;if(m.alphaTest>0)f|=2048;if(m.map&&m.map.flipY)f|=4096;if(m.map&&m.map.wrapS===1000)f|=8192;if(m.map&&m.map.wrapT===1000)f|=16384;if(o.frustumCulled===false||o.morphTargetInfluences||o.isSkinnedMesh)f|=32768;
  L[b]=e?e.id:0;L[b+1]=ini;L[b+2]=n;L[b+3]=tipo;L[b+4]=q;L[b+5]=f;L[b+6]=m.roughness==null?1:m.roughness;L[b+7]=0;for(let i=0;i<16;i++)L[b+8+i]=w[i];L[b+24]=c?c.r:1;L[b+25]=c?c.g:1;L[b+26]=c?c.b:1;L[b+27]=m.opacity;L[b+28]=em?em.r*k:0;L[b+29]=em?em.g*k:0;L[b+30]=em?em.b*k:0;L[b+31]=m.metalness||0;const t=m.map;if(t){L[b+32]=t.repeat.x;L[b+33]=t.repeat.y;L[b+34]=t.offset.x;L[b+35]=t.offset.y}else{L[b+32]=L[b+33]=1;L[b+34]=L[b+35]=0}L[b+36]=o.renderOrder||0;L[b+37]=1;L[b+38]=m.size||0;L[b+39]=un;if(prog){L[b+6]=prog;L[b+4]=0;L[b+38]=-9;if(o.isSkinnedMesh){piel(o.geometry,e,o);L[b+24]=huesos(o);L[b+25]=o.skeleton.bones.length;L[b+26]=o.morphTargetInfluences?1:0}else L[b+25]=0}else if(m.envMap||m.metalnessMap){const a=NU;NU+=2;TUS[a]=m.metalnessMap?tex(m.metalnessMap):0;TUS[a+1]=m.envMap?tex(m.envMap):0;g.x=[TUS[a],TUS[a+1]];L[b+38]=-8;L[b+39]=a;L[b+31]=(m.metalness||0)+(m.envMap?10*Math.round(100*(m.envMapIntensity==null?1:m.envMapIntensity)):0)}
  if(o.isInstancedMesh){L[b+7]=copiasDe(o);L[b+37]=o.count} };
const junta=o=>{ if(!o.visible)return; if(o.isMesh&&!o.userData.noDibujar){if(propio(o,'onBeforeRender'))antes(o);const g=o.geometry;if(g&&g.attributes.position){const e=geo(g),dr=g.drawRange,m=o.material;if(Array.isArray(m)){for(const q of g.groups)mete(o,m[q.materialIndex],e,q.start,q.count,0)}else mete(o,m,e,dr.start,Math.min(e.n-dr.start,dr.count),0)}}
  else if(o.isSprite){const n0=NL;mete(o,o.material,null,0,6,1);if(NL===n0){for(const x of o.children)junta(x);return}const b=(NL-1)*PASO;LISTA[b+38]=o.material.rotation||0;if(!o.material.isShaderMaterial)LISTA[b+6]=o.center.x,LISTA[b+31]=o.center.y}
  else if(o.isPoints){const e=geo(o.geometry);mete(o,o.material,e,0,o.geometry.attributes.position.count,2)}else if(o.isLine&&o.geometry.attributes.position){const e=geo(o.geometry),d=o.geometry.drawRange;mete(o,o.material,e,d.start,Math.min(e.n-d.start,d.count),o.isLineSegments?5:4)}
  const h=o.children;for(let i=0;i<h.length;i++)junta(h[i]) };
// ---------- lista permanente de la escena que se ve ----------
// Cada malla de la escena principal tiene su renglón fijo. Por cuadro solo se tocan: lo que se movió, lo que cambia de color o de trazo, y una octava parte de repaso.
var FILAS=[],LIBRES=[],NF=0,NUF=0,CAL=[]; const TF=2400,TU=14000;
// El índice vive lo que la escena. Cada baja rellena el hueco con la última
// fila del mismo material. No recorrer todas las mallas en mitad del paseo.
const porMaterialTV=new Map(), MATS=[];
const separaTV=f=>{
  const grupo=f.grupoTV;
  if(!grupo)return;
  // Una referencia huérfana no debe extraer la última fila de otra escena.
  if(MATS[grupo.i]!==grupo||grupo.filas[f.indiceTV]!==f){
    f.grupoTV=null;f.indiceTV=-1;return;
  }
  const filas=grupo.filas,ultima=filas.pop();
  if(ultima!==f){filas[f.indiceTV]=ultima;ultima.indiceTV=f.indiceTV}
  f.grupoTV=null;f.indiceTV=-1;
  if(filas.length)return;
  porMaterialTV.delete(grupo.mat);
  const cola=MATS.pop();
  if(cola!==grupo){MATS[grupo.i]=cola;cola.i=grupo.i}
};
const vinculaTV=(f,m)=>{
  if(f.grupoTV&&f.grupoTV.mat===m&&MATS[f.grupoTV.i]===f.grupoTV)return;
  separaTV(f);
  if(!m)return;
  let g=porMaterialTV.get(m);
  if(!g){
    g={mat:m,i:MATS.length,filas:[],valor:firma(m)};
    porMaterialTV.set(m,g);MATS.push(g);
  }
  f.grupoTV=g;f.indiceTV=g.filas.length;g.filas.push(f);
};
const suelta=f=>{if(!f||f.k<0||FILAS[f.k]!==f)return;separaTV(f);LISTA[f.k*PASO+37]=0;FILAS[f.k]=null;LIBRES.push(f.k);f.k=-1};
const quitaRama=o=>{o._pe=null;if(o._fi!==null){for(const f of o._fi)suelta(f);o._fi=null}const h=o.children;for(let i=0;i<h.length;i++)if(h[i]._pe!==null)quitaRama(h[i])};
const sitio=()=>LIBRES.length?LIBRES.pop():NF<TF?NF++:-1;
const ponRama=(o,ve)=>{ o._pe=ESC; ve=ve&&o._vi; o._ve=ve; if(o._fi===null&&(o.isMesh&&!o.userData.noDibujar||o.isSprite||o.isPoints||o.isLine))o._fi=[]; if(o._fi!==null)enlista(o); const h=o.children;for(let i=0;i<h.length;i++)ponRama(h[i],ve) };
const enlista=o=>{ const m=o.material,g=o.geometry; if(!o._ve||!m||(o.isMesh||o.isLine)&&!(g&&g.attributes.position)){for(const f of o._fi){LISTA[f.k*PASO+37]=0;f.on=false;separaTV(f)}return}
  const n=Array.isArray(m)?g.groups.length:1; while(o._fi.length>n)suelta(o._fi.pop()); while(o._fi.length<n){const k=sitio();if(k<0){ESC=null;return}const f={k,o,on:false,nu:-1,nt:0,cal:0,rep:0};FILAS[k]=f;o._fi.push(f)}
  for(const f of o._fi){f.on=true;f.rep=0;calienta(f,3)} };
const calienta=(f,n)=>{if(f.cal<CUA)CAL.push(f);if(f.cal<CUA+n)f.cal=CUA+n};
// Llena un renglón entero y dice si algo cambió desde la vez pasada.
const llena=(f,i)=>{ const o=f.o,g=o.geometry,l=f.k*PASO; let m=o.material,e=null,ini=0,n=0,tipo=0; if(Array.isArray(m)){const q=g.groups[i];if(!q){separaTV(f);LISTA[l+37]=0;return false}m=m[q.materialIndex];e=geo(g);ini=q.start;n=q.count}else if(o.isSprite){n=6;tipo=1}else{e=geo(g);if(o.isPoints){tipo=2;n=g.attributes.position.count}else{if(o.isLine)tipo=o.isLineSegments?5:4;const d=g.drawRange;ini=d.start;n=Math.min(e.n-ini,d.count)}}
  vinculaTV(f,m);
  if(!m||m.visible===false||!(n>0)){LISTA[l+37]=0;f.L=null;return true}
  const nl=NL,nu=NU,ve=e?e.v:0; NL=f.k; NU=f.nu>=0?f.nu:NUF; f.uf=0; const u0=NU; meteTodo(o,m,e,ini,n,tipo,f); const us=NU-u0; NL=nl;
  if(us>0){if(f.nu<0){f.nu=u0;f.nt=us;NUF=u0+us}else if(us>f.nt){NU=nu;f.nu=-1;f.nt=0;if(NUF+us>TU-600){ESC=null;return true}return llena(f,i)}} NU=nu; if(NUF>TU-600)ESC=null;
  if(tipo===1&&!m.isShaderMaterial){LISTA[l+38]=m.rotation||0;LISTA[l+6]=o.center.x;LISTA[l+31]=o.center.y}else if(tipo===1)LISTA[l+38]=m.rotation||0;
  f.c=m.map&&m.map.image&&m.map.image._c?m.map:null; const c=cambioFilaTV(f,l,true)||f.ve!==ve;
  f.ve=ve;
  return c;
};
// Lo que siempre se mira en cada cuadro: copias, huesos, trazos vivos, lienzos y uniformes que se mueven.
const vivo=f=>f.o.isInstancedMesh||f.o.isSkinnedMesh||f.c||f.uv&&f.uv.length&&f.p||f.tv&&f.tv.length&&f.p||f.siempre||propio(f.o,'onBeforeRender');
// Si se omite un cuadro por saturación, una rama retirada puede estar en
// BAJAS y fuera del árbol cuando cambia la escena (p. ej. Carritos).
// Recoger también esas filas antes de reutilizar sus índices y uniformes.
const repone=s=>{
  if(repone.v)quitaRama(repone.v);
  for(const f of FILAS)if(f){
    const o=f.o;
    if(o._fi&&o._fi.includes(f)){o._fi=null;o._pe=null}
    f.grupoTV=null;f.k=-1;
  }
  repone.v=s; FILAS=[];LIBRES=[];NF=0;NUF=0;CAL=[];ALTAS=[];BAJAS=[];VISTAS=[];MOV=[];MATS.length=0;porMaterialTV.clear();VIV=[];PSU=-1;ESC=s; ponRama(s,true); for(const f of FILAS)if(f&&f.on){const e=f.o.matrixWorld.elements;LISTA.set(e,f.k*PASO+8)} };
let VIV=[],PSU=-1; const firma=m=>{const c=m.color,e=m.emissive,t=m.map;let v=m.opacity*1.13+(m.visible?0:91);if(c)v+=c.r*3.31+c.g*7.73+c.b*13.17;if(e)v+=(e.r*17.3+e.g*23.9+e.b*31.7)*(m.emissiveIntensity||0);if(t)v+=t.id*101+t.offset.x*41.3+t.offset.y*47.9+t.repeat.x*53.1;return v};
const visto=o=>{while(o){if(!o._vi)return false;if(o===ESC)return true;o=o.parent}return false};
const aplica=(f,b)=>{ const o=f.o; if(f.c)tex(f.c); if(o.isInstancedMesh){LISTA[b+7]=copiasDe(o);LISTA[b+37]=o.count} if(f.p){OBJ=o;const U=f.nu*4,V=f.uv,w=f.w;for(let i=0;i<V.length;i++){const x=w.uniforms[V[i].n];if(x&&x.value!=null){if(V[i].a)ponLista(U+V[i].sl*4,V[i],x.value);else pon1(U+V[i].sl*4,x.value)}}for(let i=0;i<f.tv.length;i++){const x=w.uniforms[f.p.tex[f.tv[i]]]?.value;if(x)TUS[f.nu+f.tv[i]]=tex(x)}if(o.isSkinnedMesh)LISTA[b+24]=huesos(o)} };
const usaIdos=f=>{if(IDOS.has(LISTA[f.k*PASO+4])||f.x&&(IDOS.has(f.x[0])||IDOS.has(f.x[1])))return true;if(f.p&&f.nu>=0)for(let k=0;k<f.p.tex.length;k++)if(IDOS.has(TUS[f.nu+k]))return true;return false};
const permanente=s=>{ if(ESC!==s){if(repone.mal===s)return;if(ESC===null&&repone.v===s){repone.mal=s;nDi('escena sin lugar en la lista fija: '+NF+' renglones, '+NUF+' uniformes');return}repone(s)}
  if(BAJAS.length){const B=BAJAS;BAJAS=[];for(const o of B)if(o._pe!==null&&!visible_(o))quitaRama(o)} if(ALTAS.length){const A=ALTAS;ALTAS=[];for(const o of A)if(o.parent&&visible_(o))ponRama(o,o.parent===null?true:visto(o.parent)),mueve(o)} if(VISTAS.length){const V=VISTAS;VISTAS=[];for(const o of V)if(o._pe===ESC&&visible_(o))ponRama(o,o.parent===null||visto(o.parent)),mueve(o)}
  if(MOV.length){const M=MOV;MOV=[];for(let i=0;i<M.length;i++){const o=M[i];if(o._fi!==null&&o._pe===ESC)for(const f of o._fi)LISTA.set(o.matrixWorld.elements,f.k*PASO+8)}}
  // renglones calientes: enteros
  if(CAL.length){const C=CAL;CAL=[];for(const f of C){if(f.k<0||!f.on||FILAS[f.k]!==f)continue;rehace(f);if(f.cal>CUA)CAL.push(f)}}
  // materiales: una firma corta por cuadro avisa si uno empezó a cambiar
  for(let i=CUA&1;i<MATS.length;i+=2){
    const grupo=MATS[i],v=firma(grupo.mat);
    if(v===grupo.valor)continue;
    grupo.valor=v;
    for(const f of grupo.filas)if(f.on)calienta(f,2)
  }
  // las que siempre se miran van en su propia lista; de las demás, un turno de repaso
  const F=FILAS,n=NF,toca=f=>(f.p?(f.k+CUA&15):(f.k+CUA&63))===0;
  // imagen desechada: solo se rehacen ya los renglones que la usan (rehacerlos todos paraba 0,1-0,2 s al salir una ventana); los demás, en su turno
  if(PSU!==SUCIO){const todas=PSU<0;PSU=SUCIO;for(let k=0;k<n;k++){const f=F[k];if(f&&f.on&&f.su!==SUCIO&&f.cal<CUA&&(todas||usaIdos(f)))rehace(f)}IDOS.clear()}
  {const V=VIV;let j=0;for(let i=0;i<V.length;i++){const f=V[i];if(f.k<0||F[f.k]!==f||!f.vv&&!f.siempre){f.env=false;continue}V[j++]=f;if(!f.on||f.cal>=CUA)continue;if(f.siempre)rehace(f);else if(!toca(f)){if(f.obr)antes(f.o);aplica(f,f.k*PASO)}}V.length=j}
  for(let k=(8-(CUA&7))&7;k<n;k+=8){const f=F[k];if(f&&f.on&&f.cal<CUA&&!f.siempre&&toca(f))rehace(f)} };
// ¿Cabe en la cámara? Como el navegador, solo se animan los personajes que se ven.
const MP=new TH.Matrix4(),MI=new TH.Matrix4(),VF=new TH.Vector3(),PLA=new Float64Array(24); let FRC=-1;
const cabe=o=>{ if(FRC!==CUA){FRC=CUA;const c=VISTA.cam;MI.copy(c.matrixWorld).invert();MP.multiplyMatrices(c.projectionMatrix,MI);const e=MP.elements;for(let q=0;q<6;q++){const r=q>>1,g=q&1?-1:1;let a=e[3]+g*e[r],b=e[7]+g*e[4+r],d=e[11]+g*e[8+r],w=e[15]+g*e[12+r];const l=Math.hypot(a,b,d)||1;PLA[q*4]=a/l;PLA[q*4+1]=b/l;PLA[q*4+2]=d/l;PLA[q*4+3]=w/l}}
  if(o.frustumCulled===false&&!o.isSkinnedMesh)return true; const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere(); const m=o.matrixWorld.elements,z=Math.max(Math.hypot(m[0],m[1],m[2]),Math.hypot(m[4],m[5],m[6]),Math.hypot(m[8],m[9],m[10])); VF.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld); const R=g.boundingSphere.radius*z*(o.isSkinnedMesh?1.5:1)+(o.isSkinnedMesh?.6:0);
  for(let q=0;q<24;q+=4)if(PLA[q]*VF.x+PLA[q+1]*VF.y+PLA[q+2]*VF.z+PLA[q+3]<-R)return false; return true };
let ensayandoTV=false;
const antes=o=>{if(ensayandoTV||!cabe(o))return;try{o.onBeforeRender(VISTA.r,VISTA.s,VISTA.cam,o.geometry,o.material,null)}catch(e){if(!avisos[e])avisos[e]=nDi('antes de dibujar '+e)||1}};
const rehace=f=>{ const i=f.o._fi?f.o._fi.indexOf(f):-1;if(i<0)return;f.obr=propio(f.o,'onBeforeRender');if(f.obr)antes(f.o);f.su=SUCIO;if(f.o._fi.length!==(Array.isArray(f.o.material)?f.o.geometry.groups.length:1)){enlista(f.o);return} const c=llena(f,i);f.vv=vivo(f);if((f.vv||f.siempre)&&!f.env&&f.k>=0){f.env=true;VIV.push(f)}if(c)calienta(f,f.rep++<2?2:12) };
const visible_=o=>{while(o){if(o===ESC)return true;o=o.parent}return false};
const mueve=o=>{if(o._fi!==null)MOV.push(o);const h=o.children;for(let i=0;i<h.length;i++)mueve(h[i])};
// Un cuadro: relojes, animaciones y la escena que el juego mandó a su pantalla.
var MOVIDO=0; /* Tras un tirón el juego sigue donde estaba: un cuadro nunca adelanta más de 0,1 s, así un giro o una animación no se salta (ruleta, 2026-12-30). Cargando sí corre el tiempo real. */
function pulso(dt){
  const n=AHORA+Math.min(dt,window.CARGANDO?3:.1)*1000;
  // Sin crear listas ni conjuntos cada cuadro. Conservar orden y el límite
  // de tres tandas para que un temporizador de 0 ms no acapare el juego.
  for(let q=0;q<3&&SIGUIENTE_TV<=n;q++){
    let vivos=0;SIGUIENTE_TV=Infinity;
    for(let i=0;i<TMO.length;i++){
      const x=TMO[i];
      if(x.t<=n)LISTOS_TV.push(x);
      else {TMO[vivos++]=x;if(x.t<SIGUIENTE_TV)SIGUIENTE_TV=x.t}
    }
    TMO.length=vivos;
    if(LISTOS_TV.length>1)LISTOS_TV.sort((a,b)=>a.t-b.t||a.id-b.id);
    for(let i=0;i<LISTOS_TV.length;i++){
      const x=LISTOS_TV[i];if(!x.f)continue;
      AHORA=Math.max(AHORA,x.t);
      try{x.f(...x.a)}catch(e){console.error(e)}
    }
    LISTOS_TV.length=0;
  }
  AHORA=n;
  if(RAF.length){const r=RAF;RAF=[];for(const f of r)try{f(AHORA)}catch(e){console.error(e)}}
}
// Con la cortina puesta (TAPADO), una escena nueva se prepara poco a poco: mallas, dibujos y sombreados, unos 12 ms por cuadro. Hacerlo todo en el primero paraba la imagen medio segundo.
const TIBIO=new WeakSet(),TIBIAS=new WeakMap(); var ENTIBIA=0;
const tibia=s=>{ if(!window.TAPADO||TIBIO.has(s))return false; let z=TIBIAS.get(s);if(!z)TIBIAS.set(s,z={ya:new WeakSet(),cua:-1}); ENTIBIA=CUA; if(z.cua===CUA)return true; z.cua=CUA; const t0=nReloj(); let falta=false;
  const da=(x,f)=>{if(!x||falta||z.ya.has(x))return;if(nReloj()-t0>7){falta=true;return}z.ya.add(x);try{f(x)}catch(e){}}, dibujo=t=>{if(t&&t.isTexture)da(t,tex)};
  const anda=o=>{ if(falta||!o.visible)return; const g=o.geometry,M=o.material; if(M&&(o.isMesh||o.isSprite||o.isPoints||o.isLine)){ if(g&&!o.isSprite&&g.attributes.position)da(g,geo);
      for(const m of Array.isArray(M)?M:[M]){if(!m||m.visible===false)continue;dibujo(m.map);dibujo(m.envMap);dibujo(m.metalnessMap); if(m.isShaderMaterial||!o.isSprite&&!o.isPoints&&!o.isLine&&parchado(m,o))da(o,()=>{
        const previa=OBJ;
        try {
          OBJ=o;
          const w=m.isShaderMaterial?m:virtual(m,o);
          if(w.prog_===undefined)w.prog_=programa(w);
          if(w.prog_&&g&&g.attributes.position){
            const e=geo(g);
            if(e){atributos(w.prog_,g,e);if(o.isSkinnedMesh)piel(g,e,o)}
          }
        }finally{OBJ=previa}
      }); if(falta)return; const w=m.isShaderMaterial?m:VIR.has(m)&&g?Object.values(VIR.get(m))[0]:null; if(w)for(const k in w.uniforms){if(/^(recibe_|bindMatrix|bindMatrixInverse|morphTargetInfluences)$/.test(k))continue;const u=w.uniforms[k];if(u)dibujo(u.value)}} }
    const h=o.children;for(let i=0;i<h.length&&!falta;i++)anda(h[i]) };
  dibujo(s.background);anda(s); if(falta)return true; TIBIO.add(s);ENTIBIA=0;return false };
// Una toma: una escena vista por una cámara en un lienzo (entero o un recorte). Se anota al momento, porque el juego cambia la escena entre una y otra.
function tomaDe(r,s,cam,vp,limpia,per){ if(limpia&&!vp){for(let k=0;k<NT;k++)if(TOMAS[k*PT+66]===r.domElement._i)TOMAS[k*PT+65]=0} if(NT>=32)return; const k=NT*PT; let ini=NL,cuantos=0; VISTA.r=r;VISTA.s=s;VISTA.cam=cam; const m0=nReloj();s.updateMatrixWorld();if(!cam.parent)cam.updateMatrixWorld();const m1=nReloj();MED[1]+=m1-m0; if(tibia(s))return; if(per)permanente(s); if(per&&ESC===s){ini=0;cuantos=NF}else{junta(s);cuantos=NL-ini} const coste=nReloj()-m1; MED[2]+=coste;
  if(coste>100)nDi('entrada dibujo ms='+Math.round(coste)+' pantalla='+MED[3]+' fijas='+NF+' programas='+PROG.size);

  LUZ.set(VISTA.cam.matrixWorld.elements,0);LUZ[16]=VISTA.cam.fov;LUZ[17]=s.background&&s.background.isTexture?tex(s.background):0;if(s.fog&&s.fog.color){LUZ[18]=s.fog.color.r;LUZ[19]=s.fog.color.g;LUZ[20]=s.fog.color.b;LUZ[21]=s.fog.near;LUZ[22]=s.fog.far}else LUZ[22]=0;LUZ.fill(0,24,60);{const r=VISTA.r,b=s.background;if(b&&b.isColor)LUZ.set([b.r,b.g,b.b,1],56);else if(!b&&r&&r._cc)LUZ.set([...r._cc,r._ca],56)}// Reservado en el bloque de luz. El modo viaja con cada toma, sin afectar a las fotos de la colección.
  LUZ[61]=G._fz?.()?.st?.neo ? 1 : 0;
  LUZ[60]=NH;LUZ[63]=NU;LUZ[62]=G.FZ_LOOK&&G.FZ_LOOK.night?G.FZ_LOOK.night.value||0:0;let np=0;{let z=s._lz;if(!z||CUA-z.n>=10){z=s._lz={n:CUA,L:[]};s.traverse(o=>{if(o.isLight)z.L.push(o)})}}s._lz.L.forEach(o=>{if(!o.visible)return;const i=o.intensity,c=o.color;if(o.isHemisphereLight){const g=o.groundColor;LUZ.set([c.r*i,c.g*i,c.b*i,0,g.r*i,g.g*i,g.b*i],24)}else if(o.isAmbientLight){for(const k of [24,28]){LUZ[k]+=c.r*i;LUZ[k+1]+=c.g*i;LUZ[k+2]+=c.b*i}}else if(o.isDirectionalLight&&!LUZ[35]){v3.copy(o.position).sub(o.target.position).normalize();LUZ.set([v3.x,v3.y,v3.z,1,c.r*i,c.g*i,c.b*i,0,o.target.position.x,o.target.position.y,o.target.position.z],32)}else if(o.isPointLight&&np<1){np++;v3.setFromMatrixPosition(o.matrixWorld);LUZ.set([v3.x,v3.y,v3.z,o.distance||50,c.r*i,c.g*i,c.b*i],44)}});LUZ[27]=s.userData?.estacionesTV||0;const P=cam.projectionMatrix.elements; LUZ[16]=2*Math.atan(1/P[5])*180/Math.PI;LUZ[52]=P[5]/P[0];LUZ[53]=P[8];LUZ[54]=P[9]; TOMAS.set(LUZ,k);TOMAS[k+71]=0;TOMAS[k+64]=ini;TOMAS[k+65]=cuantos;TOMAS[k+66]=r.domElement._i;TOMAS.set(vp||[0,0,1,1],k+67);r._k=NT;r._foto=false;NT++ }
// Las mallas y los materiales del tablero se estrenaban en dos cuadros
// jugables. Prepararlos bajo el tren, sin avanzar la partida ni escribir
// en la lista de dibujo o en los uniformes que aún usa Metal.
async function prepararEntradaTV(S, guia, paso){
  const st=S.st;
  if(!window.CARGANDO||!st||!S.board)return;
  const pendientes=[S.board];
  // El rubor se activa por parejas al saludar. No recorrer todas las
  // ramas ocultas del tablero ni activar expresiones antes de la bienvenida.
  for(const p of S.pl||[])p.obj?.traverse(o=>{
    if(o.isMesh&&!o.visible&&o.userData.cara)pendientes.push(o);
  });
  if(guia)pendientes.push(guia);
  const visitados=new Set(),mapas=new Set();
  let t=nReloj(),peor=0,veces=0,ms=0,caro='',etapa='',ultimo=0;
  const vigente=()=>window.CARGANDO&&!st.dead&&G._fz()===S;
  const textura=x=>{
    if(!x||!x.isTexture||mapas.has(x))return;
    mapas.add(x);
    tex(x);
  };
  const tramo=nombre=>{
    const ahora=nReloj(),d=ahora-ultimo;
    if(d>peor){peor=d;caro=etapa+'/'+nombre}
    ultimo=ahora;
  };
  textura(S.board.background);
  while(pendientes.length&&vigente()){
    const o=pendientes.pop();
    if((!o.visible&&!(o.isMesh&&o.userData.cara))||visitados.has(o))continue;
    visitados.add(o);
    if(o===guia)etapa='guia';
    if(o===S.board)etapa='mapa';
    const hijos=o.children;
    for(let i=hijos.length-1;i>=0;i--)pendientes.push(hijos[i]);
    if(!o.material||o.userData?.noDibujar||!(o.isMesh||o.isSprite||o.isPoints||o.isLine))continue;
    const g=o.geometry;
    ultimo=nReloj();
    const e=g?.attributes?.position&&!o.isSprite?geo(g):null;
    if(e&&propio(o,'onBeforeRender')&&!g.boundingSphere&&
       (o.frustumCulled!==false||o.isSkinnedMesh))g.computeBoundingSphere();
    if(o.isInstancedMesh)copiasDe(o);
    tramo('malla');
    for(const m of Array.isArray(o.material)?o.material:[o.material]){
      if(!m||m.visible===false)continue;
      textura(m.map);textura(m.envMap);textura(m.metalnessMap);
      tramo('mapa');
      if(!m.isShaderMaterial&&!(o.isMesh&&e&&parchado(m,o)))continue;
      const previa=OBJ;
      try{
        OBJ=o;
        const w=m.isShaderMaterial?m:virtual(m,o);
        tramo('material');
        if(w.prog_===undefined)w.prog_=programa(w);
        const p=w.prog_;
        tramo('programa');
        if(!p)continue;
        for(const k of p.tex)textura(w.uniforms[k]?.value);
        tramo('textura');
        if(e){
          atributos(p,g,e);
          if(o.isSkinnedMesh)piel(g,e,o);
        }
        tramo('piel');
      }finally{OBJ=previa}
    }
    if(ultimo-t>=9&&pendientes.length){
      ms+=ultimo-t;
      await paso(.97+.028*(++veces/(veces+24)));
      t=nReloj();
    }
  }
  if(vigente())nDi('entrada recursos ms='+Math.round(ms+nReloj()-t)+' pasos='+(veces+1)+
    ' max='+Math.round(peor)+' '+caro+' nodos='+visitados.size+' texturas='+mapas.size);
}
// El primer dibujo real de Metal se hace detrás del tren. No ejecutar
// las animaciones de los actores ni mover la cámara que usará la partida.
async function estrenaTableroTV(S,paso,marcadores){
  const st=S.st;
  const vigente=()=>window.CARGANDO&&!st.dead&&G._fz()===S;
  if(typeof window.nEnsayoMetal!=='function'||!vigente()||!st.cam||!st.r||st.s!==S.board)return;
  await paso(.998);
  if(!vigente())return;
  const cam=new TH.PerspectiveCamera(st.cam.fov,st.cam.aspect,.1,400);
  cam.position.copy(st.camP);
  cam.lookAt(st.camAt);
  const inicio=nReloj();
  let espera=ensayaVistaTV(st,cam,true);
  // Montar la interfaz mientras Metal procesa el ensayo, no en el primer
  // cuadro visible. hud reutiliza las tarjetas de esta misma partida.
  if(marcadores&&vigente())marcadores();
  if(!espera)return;
  let vueltas=0;
  while(vigente()&&vueltas<480&&nReloj()-inicio<6500){
    await paso(.998+.002*(++vueltas/(vueltas+45)));
    if(!vigente())return;
    if(!nEnsayoMetal(-1)){espera=false;break}
  }
  nDi('ensayo tablero ms='+Math.round(nReloj()-inicio)+' pasos='+vueltas+' limite='+(espera?1:0));
}
// Una sola vista pequeña sin presentar. No adelanta el juego ni elige
// números. Las seis caras comparten el molde que usará la primera tirada.
function ensayaVistaTV(st,cam,conDado){
  const k=st.r._k,foto=st.r._foto,D=G.FZ_DADOS;
  let dado;
  ensayandoTV=true;
  try{
    NL=TF;NU=TU;NH=0;NT=0;NHL=0;HUL[0]=0;
    if(conDado&&st.moldeDado&&D?.make&&D.retirar){
      dado=D.make(st.moldeDado.th,st);
      dado.position.copy(st.camAt);
      st.s.add(dado);
    }
    tomaDe(st.r,st.s,cam,null,true,true);
    return NT>0&&nEnsayoMetal(0);
  }finally{
    ensayandoTV=false;st.r._k=k;st.r._foto=foto;
    NT=0;NHL=0;HUL[0]=0;
    if(dado)D.retirar(dado);
  }
}
// La tarjeta sigue cubriendo el tablero durante la lectura. Aprovechar
// un único pulso después de montarla, sin esperar a Metal ni frenar el giro.
function retornoRuletaTV(S,st,ahora){
  const pendiente=st.retornoTV;
  if(ahora<pendiente.desde)return;
  st.retornoTV=null;
  if(!pendiente.capa.isConnected||st.dead||st.s!==S.board||!st.cam||!st.r?._tvFondo||
     st.render2||st.free||st.filmando||st.postal||NT||G.FZ_CURM||window.kPausaGL||
     typeof window.nEnsayoMetal!=='function'||localStorage.kFzTapado==='0'||
     !st.cubierto?.(ahora)||nEnsayoMetal(-1))return;
  // Destino ya conserva el tablero inmóvil bajo su capa translúcida.
  // La de minijuegos es opaca y sólo necesita un ensayo fuera de pantalla.
  if(pendiente.capa.classList.contains('ru-ov'))return;
  try{ensayaVistaTV(st,st.cam,false)}catch(e){console.warn('Retorno de ruleta',e)}
}
// Mientras se abre un tablero, el tren avanza por pasos sin adelantar el reloj de la partida.
// Lo que gasta cada parte (ms) y en qué pantalla se está: 0 menú, 1 tablero, 2 caminando, 3 ruleta de minijuegos, 4 Ruleta del Destino, 5 minijuego, 6 ventana.
var MED=new Float32Array(8),MEDN=0,ANDA=0; const PQ=new Float64Array(2),pantallaDe=S=>{ if(!S||!S.st)return 0; const d=document; if(d.querySelector('.fz-mtime,.kt-azar'))return 3; if(d.querySelector('.ru-ov'))return 4; if(G.FZ_CURM||S.st.render2)return 5; if(d.querySelector('.ar-ov,.gs-ov'))return 6; const o=S.pl[S.cur]&&S.pl[S.cur].obj;if(o){const p=o.position;if(Math.abs(p.x-PQ[0])+Math.abs(p.z-PQ[1])>.05)ANDA=AHORA;PQ[0]=p.x;PQ[1]=p.z} return AHORA-ANDA<300?2:1 };
var CARGA=null,QUIETO=0; function pasoCarga(v){ if(!window.cargaTele||!window.CARGANDO)return Promise.resolve(); const t=nReloj();
  if(pasoCarga.t>=window.kAbreTV&&t-pasoCarga.t>=90)nDi('entrada fase='+pasoCarga.v+' ms='+Math.round(t-pasoCarga.t));
  pasoCarga.t=t;pasoCarga.v=v.toFixed(3);
  cargaVa(v); return new Promise(r=>{CARGA=r}) }
// Registro para la pausa: el cuadro más largo de la partida y el rato más largo sin que nada avance, con su pantalla y su ronda. No cuenta la carga, la pausa, el segundo plano ni cuando se espera a una persona. Solo se guarda en este aparato.
var VIG={s:null,t:0,d:0,k:'',p:0,a:null,b:null,viva:false}; const VIGN=[['Menú','Menu'],['Tablero','Board'],['Caminando','Moving'],['Ruleta de minijuegos','Minigame wheel'],['Ruleta del Destino','Destiny wheel'],['Minijuego','Minigame'],['Ventana','Dialog']];
const vigGuarda=()=>{try{localStorage.kFzPausas=JSON.stringify([VIG.a,VIG.b])}catch(e){}};
// Solo identificadores del juego. No incluir nombres ni textos de los usuarios.
const vigDato=(S,ms)=>({ms:Math.round(ms),p:VIG.p,r:S.round,j:G.FZ_CURM&&G.FZ_CURM.n||''});
function vigNota(tipo,S,dato){
  if(!dato||!window.nDi)return;
  const jugador=S.pl[S.cur];
  nDi('pausa '+tipo+' ms='+dato.ms+' pantalla='+dato.p+'>'+MED[3]+' ronda='+dato.r+
      ' turno='+S.cur+' casilla='+(jugador&&jugador.pos)+' animaciones='+(S.st.tw||[]).length+
      ' cortina='+(window.TAPADO?1:0)+' previa='+(S.st.tapa?1:0));
}
function vigila(S){ const n=nReloj(); if(!S||!S.st||S.st.dead){if(VIG.viva)vigGuarda();VIG.s=null;VIG.viva=false;VIG.t=0;return} if(VIG.s!==S){VIG.s=S;VIG.viva=false;VIG.a=VIG.b=null;VIG.t=0;VIG.d=n;VIG.k=''}
  if(window.kOculta||window.kPause&&kPause.paused){if(VIG.t)window.kCorteTV=(window.kCorteTV||0)+1;VIG.t=0;VIG.d=n;return}
  if(VIG.t){const g=n-VIG.t;if(g>250&&g<120000&&g>(VIG.a?VIG.a.ms:0)){VIG.a=vigDato(S,g);vigNota('cuadro',S,VIG.a);vigGuarda()}} VIG.t=n;VIG.p=MED[3]; if(CUA%10)return;
  const d=document,k=[S.round,S.cur,VIG.p,G.FZ_CURM?1:0,S.st.s===S.board?1:0,d.querySelectorAll('.kc-wipe,.fz-ban,.fz-rd,.fzr-ov').length,S.pl.map(p=>p.pos+','+p.f+','+p.lan).join(';')].join('|');
  if(k!==VIG.k||VIG.p===2||VIG.p===6||VIG.p===5&&S.st._fzGo||d.querySelector('.fz-roll,.fz-hitbox,.fz-host,.fxa')){if(VIG.viva){VIG.viva=false;vigNota('reanuda',S,VIG.b);vigGuarda()}VIG.k=k;VIG.d=n;return}
  if(n-VIG.d>Math.max(5000,VIG.b?VIG.b.ms:0)){if(!VIG.viva){VIG.b=vigDato(S,n-VIG.d);VIG.viva=true;vigNota('espera',S,VIG.b);vigGuarda()}else VIG.b.ms=Math.round(n-VIG.d)} }
window.pausaLarga=en=>{ let v=[VIG.a,VIG.b],antes=false; if(!v[0]&&!v[1]){try{v=JSON.parse(localStorage.kFzPausas||'[]');antes=true}catch(e){v=[]}} const q=en?1:0,f=(x,t)=>x?t+' '+(x.ms<1000?x.ms+' ms':(x.ms/1000).toFixed(1)+' s')+' · '+(x.j||VIGN[x.p][q])+' · '+(en?'round ':'ronda ')+x.r:'';
  const l=[f(v[0],en?'Longest freeze':'Pausa más larga'),f(v[1],en?'Longest wait':'Espera más larga')].filter(Boolean).join('   |   '); return l&&antes?(en?'Last game · ':'Partida anterior · ')+l:l };
function cuadro(dt){ MED[5]=0;MED[0]=MED[1]=MED[2]=0; if(window.CARGANDO){CUA++;MED[3]=7;MEDN=0;VIG.t=0;VIG.d=nReloj();const r=CARGA;CARGA=null;if(r){QUIETO=0;r();return 0} if(++QUIETO<90){const g=RAF;RAF=[];pulso(dt);RAF=g.concat(RAF);return 0}} LIBERA.cuadro(); if(ENTIBIA&&CUA-ENTIBIA>2)ENTIBIA=0; const S0=G._fz&&G._fz();PANTALLA.st=S0&&S0.st||null;
  // Si no quedaba turno de Metal, la toma anterior no se presentó.
  // Reintentar la vista actual incluso si acaba de entrar otra ruleta.
  const reintentaTV=MED[4]===1;
  // Mantener el aviso al adelantar lógica entre dos presentaciones.
  if(!MED[7])MED[4]=0;
  NL=TF;NU=TU;NH=0;NT=0;NHL=0;HUL[0]=0;CUA++; if(MOV.length>4000)MOV=[]; for(const r of PANTALLA.vivas){r._dio=false;r._k=-1} {const p0=nReloj();pulso(dt);MED[0]=nReloj()-p0-MED[1]-MED[2]} const S=G._fz&&G._fz(),st=S&&S.st; if(MED[0]>100&&window.nDi)nDi('entrada reglas ms='+Math.round(MED[0])+' pantalla='+MED[3]); if(--MEDN<=0){MEDN=6;MED[3]=pantallaDe(S)} vigila(S); PANTALLA.st=st||null; const anticipaTV=st?.retornoTV&&retornoRuletaTV(S,st,AHORA); /* el salón de arcade tapa toda la pantalla: detrás no hace falta dibujar */ if(st&&!st.dead&&!(st.retoFiesta&&st.retoFiesta.className==='fxa')&&!st.render2&&st.s&&st.cam&&st.r&&(st.r._dio||st.r._k<0&&st.r.domElement.isConnected&&!window.kPausaGL&&(anticipaTV||reintentaTV||!(st.cubierto&&st.cubierto(AHORA))))){
    if(MED[7]&&!st.filmando&&!st.postal&&!window.TAPADO)return NT;
    // Incluso en el primer cuadro de saturación, consultar justo después de los mandos y el reloj.
    // Si sigue lleno, no rehacer las matrices y la lista de un tablero que
    // aún no puede presentarse. Conservar el reintento, incluso bajo la ruleta.
    if(NT===0&&st.r._tvFondo&&!st.free&&!st.filmando&&
       !st.postal&&!window.TAPADO&&MED[6]===1&&!(typeof nDisponible==='function'&&nDisponible())){
      MED[5]=1;
      return 0;
    }
    const k=NT;tomaDe(st.r,st.s,st.cam,null,true,true);aire();if(AIRE[0])refraccion(S,st.cam);if(NT>k){TOMAS[k*PT+71]=AIRE[0];st.r._tvFondo=true}} return NT }
// Foto de un lienzo 3D que el juego copia a uno 2D.
function fotoDe(r){ const c=r.domElement; if(r._k===undefined||r._k<0||r._foto||!window.nFoto)return; if(!c._id)return; r._foto=true; adelanta(c._viejo||c); nFoto(r._k,c._id,c.width,c.height); c._ver++; const k=r._k*PT; if(r._k===NT-1&&!c.isConnected){NT--;NL=TOMAS[k+64];r._k=-1} }
