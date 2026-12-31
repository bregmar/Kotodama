// Horno: resultados de cuentas largas del código original, calculados en la Mac y guardados en horno/<nombre>-<huella>.bin.
// La huella resume los datos de entrada y la versión de los guiones: si algo cambia, no hay archivo y se calcula como siempre.
// Las medidas entran con cuatro decimales: el último dígito de un seno no es igual en todos los procesadores ni motores, y con él la cuenta guardada no se encontraba.
var HORNO=(()=>{ const T=[Float32Array,Uint8Array,Uint16Array,Uint32Array,Int16Array,Int32Array,Float64Array,Uint8ClampedArray,Int8Array],V=typeof HORNOV==='string'?HORNOV:'';
  const huella=x=>{const s=V+(typeof x==='string'?x:JSON.stringify(x,(k,v)=>typeof v==='number'?Math.round(v*1e4)/1e4:v));let a=5381,b=52711;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a,33)^c;b=Math.imul(b,31)+c|0}return (a>>>0).toString(36)+(b>>>0).toString(36)};
  const abre=u=>{const h=new Int32Array(u,0,2),n=h[1];if(h[0]!==0x484f524e)return null;const c=new Int32Array(u,8,n*3),r=[];for(let i=0;i<n;i++)r.push(new T[c[i*3]](u,c[i*3+2],c[i*3+1]));return r};
  const guarda=L=>{let o=8+L.length*12;const c=[];for(const a of L){o=o+15&~15;c.push(T.findIndex(k=>a.constructor===k),a.length,o);o+=a.byteLength}const u=new ArrayBuffer(o);new Int32Array(u,0,2).set([0x484f524e,L.length]);new Int32Array(u,8,c.length).set(c);L.forEach((a,i)=>new Uint8Array(u,c[i*3+2],a.byteLength).set(new Uint8Array(a.buffer,a.byteOffset,a.byteLength)));return u};
  const HECHO=new Map(), h=(nombre,datos,f)=>{ const k=nombre+'-'+huella(datos)+'.bin'; if(typeof nHorno!=='function')return f(); /* el mismo personaje puede armarse varias veces: lo que no venía hecho se calcula una sola vez */ const ya=!h.graba&&HECHO.get(k);if(ya)return abre(ya.slice(0)); if(!h.graba){const b=nHorno(k);if(b){const r=abre(b);if(r){h.usados++;return r}}} const t=nReloj(),r=f(); h.faltan.push(k+' '+(nReloj()-t).toFixed(0)+' ms'); if(!h.graba&&r&&r.every(a=>ArrayBuffer.isView(a)&&T.includes(a.constructor))){if(HECHO.size>60)HECHO.clear();HECHO.set(k,guarda(r))} if(h.graba&&r)nHornea(k,new Uint8Array(guarda(r))); return r };
  h.usados=0; h.faltan=[]; h.graba=false; h.base=null; h.n=0;
  h.tablero=(id)=>{h.base=id;h.n=0}; h.fin=()=>{h.base=null};
  // Solo dentro del armado de un tablero; en los minijuegos se calcula como siempre.
  h.pieza=(nombre,datos,f)=>h.base?h(nombre+'-'+h.base+'-'+(h.n++),datos,f):f();
  return h })();
