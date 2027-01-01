// Navegador mínimo: lo justo para que los minijuegos originales corran dentro de la app.
var window=globalThis, self=globalThis, RAF=[], TMO=[], AHORA=0, tid=0, FALTA={};
if(typeof URLSearchParams==='undefined')URLSearchParams=class{constructor(s){this.m=new Map(String(s||'').replace(/^\?/,'').split('&').filter(Boolean).map(x=>x.split('=').map(decodeURIComponent)))}get(k){return this.m.get(k)??null}has(k){return this.m.has(k)}set(k,v){this.m.set(k,v)}delete(k){this.m.delete(k)}toString(){return [...this.m].map(x=>x.join('=')).join('&')}};
window.addEventListener=window.removeEventListener=()=>{}; window.devicePixelRatio=1; window.innerWidth=1920; window.innerHeight=1080;
performance={now:()=>AHORA}; requestAnimationFrame=f=>{RAF.push(f);return ++tid}; cancelAnimationFrame=()=>{};
var LISTOS_TV=[], SIGUIENTE_TV=Infinity;
setTimeout=(f,ms=0,...a)=>{
  const t=AHORA+Math.max(0,Number(ms)||0);
  TMO.push({t,f,a,id:++tid});
  if(t<SIGUIENTE_TV)SIGUIENTE_TV=t;
  return tid;
};
clearTimeout=i=>{
  // Un temporizador puede cancelar otro con la misma fecha de ejecución.
  for(let k=0;k<LISTOS_TV.length;k++)if(LISTOS_TV[k].id===i){LISTOS_TV[k].f=null;return}
  for(let k=0;k<TMO.length;k++)if(TMO[k].id===i){TMO.splice(k,1);return}
};
setInterval=()=>++tid; clearInterval=()=>{};
localStorage=new Proxy({},{get:(o,k)=>k==='getItem'?q=>o[q]??null:k==='setItem'?(q,v)=>{o[q]=v}:o[k]}); matchMedia=()=>({matches:false,addEventListener(){}}); navigator={userAgent:'tv',maxTouchPoints:0,language:'es'}; location={search:'',href:'',hash:'',pathname:''};
screen={width:1920,height:1080,orientation:{type:'landscape-primary',addEventListener(){}}};
// Lienzo 2D: anota las órdenes y la app las pinta de una vez con CoreGraphics
var LID=0, COD={fillRect:1,strokeRect:2,clearRect:3,beginPath:4,moveTo:5,lineTo:6,arc:7,ellipse:8,quadraticCurveTo:9,bezierCurveTo:10,closePath:11,rect:12,roundRect:13,fill:14,stroke:15,clip:16,save:17,restore:18,translate:19,rotate:20,scale:21,transform:22,setTransform:23,fillText:24,strokeText:25,setLineDash:26,drawImage:27,arcTo:28,resetTransform:29};
var EST={fillStyle:40,strokeStyle:41,lineWidth:42,globalAlpha:43,font:44,textAlign:45,textBaseline:46,lineCap:47,lineJoin:48,globalCompositeOperation:49,shadowColor:50,shadowBlur:51,shadowOffsetX:52,shadowOffsetY:53,miterLimit:54,filter:55,imageSmoothingEnabled:56};
// Las órdenes viajan en un solo bloque de números: los textos y colores, por su número en una tabla (1e15+n); lo demás, aparte (2e15+n).
let MF=new Float64Array(4096);const MT=new Map();
const ANCHOS=new Map(),midoTexto=(k,f,s)=>{let w=ANCHOS.get(k);if(w===undefined){if(ANCHOS.size>2000)ANCHOS.clear();ANCHOS.set(k,w=nMide(f,s))}return w};
const manda=(id,o)=>{const n=o.length;if(n>MF.length)MF=new Float64Array(n*2);if(MT.size>9000){MT.clear();nTexto(-1,'')}let X;for(let i=0;i<n;i++){const v=o[i];if(typeof v==='number')MF[i]=v;else if(typeof v==='string'){let k=MT.get(v);if(k===undefined){k=MT.size;MT.set(v,k);nTexto(k,v)}MF[i]=1e15+k}else if(v&&typeof v==='object'){(X=X||[]).push(v);MF[i]=2e15+X.length-1}else MF[i]=v?1:0}nPinta(id,MF,n,X)};
// Los dibujos esperan en cola: antes de que un lienzo cambie, se pintan los que ya lo habían copiado.
const adelanta=e=>{const D=e._dep;if(D&&D.size){e._dep=null;for(const c of D)c._pinta()}},cumplida=(e,o)=>{if(o.usa)for(const x of o.usa){const D=(x._viejo||x)._dep;D&&D.delete(e)}};
class Pincel { constructor(c){this.canvas=c;this.o=[];this.v={fillStyle:'#000',strokeStyle:'#000',lineWidth:1,globalAlpha:1,font:'10px sans-serif',textAlign:'start',textBaseline:'alphabetic',lineCap:'butt',lineJoin:'miter',globalCompositeOperation:'source-over',shadowColor:'#0000',shadowBlur:0,shadowOffsetX:0,shadowOffsetY:0,miterLimit:10,filter:'none',imageSmoothingEnabled:true};this.p=[]}
  // Si hay una lectura, una copia o un cambio de tamaño, _pinta entrega
  // primero la versión que se observó. No saltar instrucciones parciales.
  cuadroCompletoTV(){
    const cv=this.canvas, base=cv._viejo||cv, o=this.o;
    if(base._dep?.size)adelanta(base);
    if(this.o!==o || this.p.length)return;
    if(o.inicioTV!==undefined&&o.anchoTV===cv.width&&o.altoTV===cv.height){
      if(o.usa){
        for(let i=o.usosTV;i<o.usa.length;i++){
          const imagen=o.usa[i];
          (imagen._viejo||imagen)._dep?.delete(cv);
        }
        o.usa.length=o.usosTV;
        for(const imagen of o.usa){
          const original=imagen._viejo||imagen;
          (original._dep||(original._dep=new Set())).add(cv);
        }
      }
      o.length=o.inicioTV;
      this.v={...o.estiloTV};
    }else{
      o.inicioTV=o.length;o.usosTV=o.usa?.length||0;
      o.anchoTV=cv.width;o.altoTV=cv.height;o.estiloTV={...this.v};
    }
  }
  createLinearGradient(...a){return {g:[0,...a],s:[],addColorStop(t,c){this.s.push([t,c])}}} createRadialGradient(...a){return {g:[1,...a],s:[],addColorStop(t,c){this.s.push([t,c])}}} createConicGradient(...a){return {g:[2,...a],s:[],addColorStop(t,c){this.s.push([t,c])}}}
  createPattern(im){im._pinta&&im._pinta();return {im:im._id||0,de:im}} measureText(t){return {width:midoTexto(this.v.font+'\n'+t,this.v.font,String(t)),actualBoundingBoxAscent:8,actualBoundingBoxDescent:2}}
  getImageData(x,y,w,h){this.canvas._pinta();return {data:new Uint8ClampedArray(nLee(this.canvas._id,x,y,w,h)),width:w,height:h}} createImageData(w,h){return {data:new Uint8ClampedArray(4*w*h),width:w,height:h}} putImageData(d,x,y){this.canvas._pinta();nPon(this.canvas._id,d.data,x,y,d.width,d.height);this.canvas._ver++} getLineDash(){return []} isPointInPath(){return false} }
for(const k in COD)Pincel.prototype[k]=function(...a){ if(k==='save')this.p.push({...this.v});else if(k==='restore'&&this.p.length)this.v=this.p.pop(); if(k==='drawImage'){if(!a[0]||!a[0]._id)return;a[0]._pinta&&a[0]._pinta();const q=a[0]._viejo||a[0];if(q._c||a[0]._gl)(q._dep||(q._dep=new Set())).add(this.canvas);(this.o.usa||(this.o.usa=[])).push(a[0]);a[0]=a[0]._id}if(k==='roundRect'&&Array.isArray(a[4]))a[4]=a[4][0];if(k==='setLineDash')a=a[0];while(a.length&&a[a.length-1]===undefined)a.pop();if(k==='fill'&&typeof a[0]!=='string')a=[]; this.o.push(COD[k],a.length,...a) };
// Trazos guardados: se anotan como órdenes sueltas y se repiten al pintar
Path2D=class{constructor(d){this.l=[];if(d instanceof Path2D)this.l=d.l.slice();else if(d)this._svg(String(d))}addPath(p){this.l.push(...p.l)}
  _svg(d){const T=d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/g)||[];let i=0,c='',x=0,y=0,sx=0,sy=0,px=0,py=0;const n=()=>+T[i++];while(i<T.length){if(/[a-zA-Z]/.test(T[i]))c=T[i++];const r=c===c.toLowerCase(),C=c.toUpperCase(),X=()=>n()+(r?x:0),Y=()=>n()+(r?y:0);if(C==='M'){x=X();y=Y();sx=x;sy=y;this.moveTo(x,y);c=r?'l':'L'}else if(C==='L'){const a=X(),b=Y();this.lineTo(x=a,y=b)}else if(C==='H'){x=X();this.lineTo(x,y)}else if(C==='V'){y=Y();this.lineTo(x,y)}else if(C==='C'||C==='S'){let a,b;if(C==='C'){a=X();b=Y()}else{a=2*x-px;b=2*y-py}const e=X(),f=Y(),g=X(),h=Y();this.bezierCurveTo(a,b,e,f,g,h);px=e;py=f;x=g;y=h;continue}else if(C==='Q'||C==='T'){let a,b;if(C==='Q'){a=X();b=Y()}else{a=2*x-px;b=2*y-py}const g=X(),h=Y();this.quadraticCurveTo(a,b,g,h);px=a;py=b;x=g;y=h;continue}else if(C==='A'){let rx=Math.abs(n()),ry=Math.abs(n());const fi=n()*Math.PI/180,la=n(),sw=n(),a=X(),b=Y(),co=Math.cos(fi),si=Math.sin(fi),u=co*(x-a)/2+si*(y-b)/2,v=-si*(x-a)/2+co*(y-b)/2,L=u*u/rx/rx+v*v/ry/ry;if(L>1){rx*=Math.sqrt(L);ry*=Math.sqrt(L)}const q=(la===sw?-1:1)*Math.sqrt(Math.max(0,(rx*rx*ry*ry-rx*rx*v*v-ry*ry*u*u)/(rx*rx*v*v+ry*ry*u*u)||0)),cu=q*rx*v/ry,cv=-q*ry*u/rx,a0=Math.atan2((v-cv)/ry,(u-cu)/rx);let da=Math.atan2((-v-cv)/ry,(-u-cu)/rx)-a0;if(sw&&da<0)da+=2*Math.PI;if(!sw&&da>0)da-=2*Math.PI;this.ellipse(co*cu-si*cv+(x+a)/2,si*cu+co*cv+(y+b)/2,rx,ry,fi,a0,a0+da,!sw);x=a;y=b}else if(C==='Z'){this.closePath();x=sx;y=sy}else break;px=x;py=y}}};
for(const k of ['moveTo','lineTo','arc','ellipse','quadraticCurveTo','bezierCurveTo','closePath','rect','roundRect','arcTo'])Path2D.prototype[k]=function(...a){this.l.push([k,a])};
for(const k of ['fill','stroke','clip']){const f=Pincel.prototype[k];Pincel.prototype[k]=function(p,...a){if(p instanceof Path2D){this.beginPath();for(const [m,b] of p.l)this[m](...b);return f.call(this,...a)}return f.call(this,p,...a)}}
for(const k in EST)Object.defineProperty(Pincel.prototype,k,{get(){return this.v[k]},set(x){this.v[k]=x;if(x&&x.g)this.o.push(EST[k],3,'g',x.g,x.s);else if(x&&x.im!==undefined)this.o.push(EST[k],2,'p',x.im);else this.o.push(EST[k],1,x)}});
var HTML={},nodo=t=>{const e={tagName:t,nodeName:String(t).toUpperCase(),get parentElement(){return this._p||(this._p=nodo('div'))},get parentNode(){return this.parentElement},style:{setProperty(){},removeProperty(){}},dataset:{},children:[],isConnected:true,offsetWidth:100,offsetHeight:40,clientWidth:1920,clientHeight:1080,classList:{add(){},remove(){},toggle(){},contains:()=>false},appendChild(c){this.children.push(c);return c},append(){},prepend(){},insertBefore(c){return c},remove(){},addEventListener(){},removeEventListener(){},setAttribute(){},getAttribute:()=>null,removeAttribute(){},querySelector:()=>nodo('i'),querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:100,height:40,right:100,bottom:40}),closest:()=>null,animate:()=>({finished:Promise.resolve(),cancel(){},play(){}}),focus(){},cloneNode:()=>nodo(t),toDataURL:()=>''};let h='';Object.defineProperty(e,'innerHTML',{get:()=>h,set:v=>{h=v}});
  if(t==='canvas'){let w=300,al=150;e._id=++LID;e._ver=0;LIBERA.mira(e,3,e._id);Object.defineProperty(e,'width',{get:()=>w,set:v=>{w=v|0;e._listo=false}});Object.defineProperty(e,'height',{get:()=>al,set:v=>{al=v|0;e._listo=false}});e.getContext=k=>/2d/.test(k)?e._c||(e._c=new Pincel(e)):null;e._pinta=()=>{if(e._dep&&(!e._listo||e._c&&e._c.o.length))adelanta(e);if(!e._listo){nLienzo(e._id,w,al);e._listo=true}if(e._c&&e._c.o.length){const o=e._c.o;manda(e._id,o);e._c.o=[];e._ver++;cumplida(e._c.canvas,o)}}}else if(t==='img'){const E={};e.addEventListener=(n,f)=>{(E[n]=E[n]||[]).push(f)};e.removeEventListener=(n,f)=>{E[n]=(E[n]||[]).filter(x=>x!==f)};let r='';Object.defineProperty(e,'src',{get:()=>r,set:v=>{r=v;const m=nImg(++LID,String(v));if(m&&m[0]){e._id=LID;e._ver=1;LIBERA.mira(e,3,e._id);e._pinta=()=>{};e.width=e.naturalWidth=m[0];e.height=e.naturalHeight=m[1];e.complete=true}Promise.resolve().then(()=>{const ev={type:e._id?'load':'error',target:e};e['on'+ev.type]&&e['on'+ev.type](ev);(E[ev.type]||[]).slice().forEach(f=>f.call(e,ev))})}});e.decode=()=>Promise.resolve()}else{e.width=300;e.height=150} return e};
document={createElement:nodo,createElementNS:(n,t)=>nodo(t),getElementById:()=>nodo('div'),querySelector:()=>nodo('div'),querySelectorAll:()=>[],addEventListener(){},removeEventListener(){},body:nodo('body'),head:nodo('head'),documentElement:nodo('html'),hidden:false,fonts:{ready:Promise.resolve(),load:()=>Promise.resolve()},createTextNode:()=>nodo('#')};
Image=function(){return nodo('img')}; const _di=n=>(...a)=>nDi(n+a.map(x=>x&&x.stack?x+' '+x.stack.split('\n').slice(0,3).join(' < '):typeof x==='object'?JSON.stringify(x):x).join(' ')); console={log(){},warn(){},error:_di('ERROR '),info(){},debug(){}};
fetch=u=>{u=String(u).split('?')[0];const a=nArchivo(u);if(!a)return Promise.resolve({ok:false,status:404});const t=()=>new TextDecoder().decode(new Uint8Array(a));return Promise.resolve({ok:true,status:200,headers:{get:()=>null},arrayBuffer:()=>Promise.resolve(a),text:()=>Promise.resolve(t()),json:()=>Promise.resolve(JSON.parse(t()))})};
if(typeof AbortController==='undefined')AbortController=class{constructor(){this.signal={aborted:false,addEventListener(){},removeEventListener(){}}}abort(){this.signal.aborted=true}};if(typeof AbortSignal==='undefined')AbortSignal=class{};if(typeof queueMicrotask==='undefined')queueMicrotask=f=>{Promise.resolve().then(f)};if(typeof ProgressEvent==='undefined')ProgressEvent=class{constructor(t,o){this.type=t;Object.assign(this,o)}};if(typeof Headers==='undefined')Headers=class{constructor(o){Object.assign(this,o)}get(){return null}};if(typeof Request==='undefined')Request=class{constructor(u){this.url=u}toString(){return this.url}};if(typeof URL==='undefined')URL=class{constructor(u){this.href=u}static createObjectURL(){return ''}static revokeObjectURL(){}};
if(typeof TextDecoder==='undefined')TextDecoder=class{decode(b){const u=b instanceof Uint8Array?b:new Uint8Array(b.buffer||b,b.byteOffset||0,b.byteLength);let s='';for(let i=0;i<u.length;i+=4096)s+=String.fromCharCode.apply(null,u.subarray(i,i+4096));try{return decodeURIComponent(escape(s))}catch(e){return s}}}; structuredClone=x=>JSON.parse(JSON.stringify(x));
// El sombreado de pliegues usa un Worker en la web; aquí corre en el mismo hilo (y casi siempre viene ya cocido).
if(!URL.createObjectURL){URL.createObjectURL=()=>'blob:';URL.revokeObjectURL=()=>{}}if(typeof Blob==='undefined')Blob=class{};
if(!window.Worker)window.Worker=class{postMessage(d){Promise.resolve().then(()=>{const r=K.games.FZ_LOOK._huecos(d);this.onmessage&&this.onmessage({data:[d.key,r]})})}terminate(){}};if(typeof Worker==='undefined')Worker=window.Worker;
window.CanvasRenderingContext2D=Pincel;
