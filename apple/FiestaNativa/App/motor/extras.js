// Piezas sueltas del navegador que usa el juego: medir trazos SVG, azar, texto a bytes y soporte de CSS.
(()=>{ const w=globalThis, P=Object.getPrototypeOf(document.createElement('div')), TR=new Map();
  // Trazo a puntos: rectas exactas, curvas y arcos en 48 tramos.
  const puntos=d=>{ let r=TR.get(d);if(r)return r; const T=String(d).match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi)||[],L=[];let i=0,c='',x=0,y=0,x0=0,y0=0,px=0,py=0,s=0,largo=0,ant='';const n=()=>+T[i++];
    const a=(X,Y)=>{s=Math.hypot(X-x,Y-y);largo+=s;x=X;y=Y;L.push([largo,x,y])},cub=(x1,y1,x2,y2,X,Y)=>{const A=x,B=y;for(let k=1;k<=48;k++){const t=k/48,u=1-t;a(u*u*u*A+3*u*u*t*x1+3*u*t*t*x2+t*t*t*X,u*u*u*B+3*u*u*t*y1+3*u*t*t*y2+t*t*t*Y)}},cua=(x1,y1,X,Y)=>cub(x+2/3*(x1-x),y+2/3*(y1-y),X+2/3*(x1-X),Y+2/3*(y1-Y),X,Y);
    const arco=(rx,ry,f,G,S,X,Y)=>{rx=Math.abs(rx);ry=Math.abs(ry);if(!rx||!ry||X===x&&Y===y)return a(X,Y);f*=Math.PI/180;const co=Math.cos(f),si=Math.sin(f),dx=(x-X)/2,dy=(y-Y)/2,u=co*dx+si*dy,v=-si*dx+co*dy,l=u*u/rx/rx+v*v/ry/ry;if(l>1){rx*=Math.sqrt(l);ry*=Math.sqrt(l)}const q=(G===S?-1:1)*Math.sqrt(Math.max(0,(rx*rx*ry*ry-rx*rx*v*v-ry*ry*u*u)/(rx*rx*v*v+ry*ry*u*u))),cx=q*rx*v/ry,cy=-q*ry*u/rx,ox=co*cx-si*cy+(x+X)/2,oy=si*cx+co*cy+(y+Y)/2,t0=Math.atan2((v-cy)/ry,(u-cx)/rx);let dt=Math.atan2((-v-cy)/ry,(-u-cx)/rx)-t0;if(S&&dt<0)dt+=2*Math.PI;if(!S&&dt>0)dt-=2*Math.PI;for(let k=1;k<=48;k++){const t=t0+dt*k/48;a(ox+rx*Math.cos(t)*co-ry*Math.sin(t)*si,oy+rx*Math.cos(t)*si+ry*Math.sin(t)*co)}};
    while(i<T.length){if(/[a-z]/i.test(T[i]))c=T[i++];else if(c==='M')c='L';else if(c==='m')c='l';const k=c.toUpperCase(),e=c!==k,bx=e?x:0,by=e?y:0,i0=i;
      if(k==='M'){x=bx+n();y=by+n();x0=x;y0=y;L.push([largo,x,y])}else if(k==='L')a(bx+n(),by+n());else if(k==='H')a(bx+n(),y);else if(k==='V')a(x,by+n());else if(k==='Z')a(x0,y0);
      else if(k==='C'){const v=[n(),n(),n(),n(),n(),n()].map((q,j)=>q+(j&1?by:bx));px=v[2];py=v[3];cub(...v)}else if(k==='S'){const x1=/[CS]/i.test(ant)?2*x-px:x,y1=/[CS]/i.test(ant)?2*y-py:y,v=[n(),n(),n(),n()].map((q,j)=>q+(j&1?by:bx));px=v[0];py=v[1];cub(x1,y1,...v)}
      else if(k==='Q'){const v=[n(),n(),n(),n()].map((q,j)=>q+(j&1?by:bx));px=v[0];py=v[1];cua(...v)}else if(k==='T'){px=/[QT]/i.test(ant)?2*x-px:x;py=/[QT]/i.test(ant)?2*y-py:y;cua(px,py,bx+n(),by+n())}
      else if(k==='A'){const v=[n(),n(),n(),n(),n(),n(),n()];arco(v[0],v[1],v[2],v[3],v[4],v[5]+bx,v[6]+by)}else break; ant=c;if(i===i0&&k!=='Z')break}
    if(!L.length)L.push([0,0,0]);if(TR.size>200)TR.clear();TR.set(d,L);return L };
  P.getTotalLength=function(){return puntos(this.getAttribute('d')||'').at(-1)[0]};
  P.getPointAtLength=function(q){const L=puntos(this.getAttribute('d')||'');q=Math.max(0,Math.min(+q||0,L.at(-1)[0]));let k=L.findIndex(p=>p[0]>=q);if(k<1)return {x:L[0][1],y:L[0][2]};const A=L[k-1],B=L[k],t=(q-A[0])/((B[0]-A[0])||1);return {x:A[1]+(B[1]-A[1])*t,y:A[2]+(B[2]-A[2])*t}};
  P.scrollBy=function(x,y){if(x&&typeof x==='object'){y=x.top||0;x=x.left||0}this.scrollTop+=y||0;this.scrollLeft+=x||0};
  if(!document.scrollingElement)document.scrollingElement=document.documentElement;
  if(!w.crypto)w.crypto={getRandomValues:a=>{const m=2**(8*a.BYTES_PER_ELEMENT);for(let i=0;i<a.length;i++)a[i]=Math.floor(Math.random()*m);return a},randomUUID:()=>'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g,()=>(Math.random()*16|0).toString(16))};
  if(!w.TextEncoder)w.TextEncoder=class{encode(s){return Uint8Array.from(unescape(encodeURIComponent(String(s))),c=>c.charCodeAt(0))}};
  if(!w.CSS)w.CSS={supports:()=>true,escape:s=>String(s).replace(/[^\w\u0080-\uffff-]/g,'\\$&').replace(/^(\d)/,'\\3$1 ')};
  if(!w.FontFace)w.FontFace=class{constructor(f){this.family=f;this.status='loaded';this.loaded=Promise.resolve(this)}load(){return this.loaded}};
  if(!w.File)w.File=class{constructor(p,n,o={}){this.name=n;this.type=o.type||'';this.size=0}};
})();
