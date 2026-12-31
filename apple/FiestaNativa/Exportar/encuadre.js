// Mismo tablero, mismos personajes y mismas cámaras en la web y en la app: encuadre(k) fija la toma k y devuelve cuántas hay.
var ENCUADRES=[[0,5,9,1.2],[6,6,10,1.2],[14,7,11,1.4],[-1,26,34,0]];
function encuadre(k){ const S=(window.K||K).games._fz(),st=S.st,[n,y,z,h]=ENCUADRES[k]; const quita=()=>{document.querySelectorAll('#fzov > *').forEach(e=>{if(!e.classList.contains('fz-stage'))e.style.display='none'});document.querySelectorAll('.ar-ov,.kt,.kc-wipe,.fz-ban').forEach(e=>e.style.display='none')}; quita(); if(!encuadre.id)encuadre.id=setInterval(quita,100);
  if(n>=0)S.pl.forEach((p,i)=>{const q=S.nodes[n+i]||S.nodes[n];p.pos=n+i;p.obj.position.set(q.x,.3+(q.y||0),q.z)});
  const q=n>=0?S.nodes[n+1]:{x:0,y:0,z:0}; st.free=()=>{st.camP.set(q.x,(q.y||0)+y,q.z+z);st.camAt.set(q.x,(q.y||0)+h,q.z)}; return ENCUADRES.length }
