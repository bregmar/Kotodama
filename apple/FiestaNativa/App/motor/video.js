// <video> para la app: mismas propiedades y avisos que en el navegador; la imagen la pone AVPlayer.
var CINTAS=new Set();
function cintaDe(e){ const st={src:'',cur:0,dur:NaN,listo:false,paso:-1,ritmo:1,espera:[],para:true,err:null};
  const avisa=t=>e.dispatchEvent(new Event(t)), suelta=(ok)=>{const L=st.espera;st.espera=[];for(const [si,no] of L)ok?si():no(new Error('video'))};
  const cierra=()=>{if(CINTAS.delete(e))nCintaAbre(e._i,'',false,true);st.listo=false;st.cur=0;st.dur=NaN;st.para=true;suelta(false)};
  const abre=()=>{const u=e.getAttribute('src')||'';if(!u){cierra();st.src='';return}if(st.src===u&&CINTAS.has(e))return;cierra();st.src=u;st.err=null;if(nCintaAbre(e._i,u,e.hasAttribute('loop'),e.muted!==false))CINTAS.add(e);else{st.err={code:4};console.log('sin video '+u);Promise.resolve().then(()=>avisa('error'))}};
  Object.defineProperties(e,{src:{get:()=>e.getAttribute('src')||'',set:x=>{e.setAttribute('src',String(x));st.src='';abre()}},currentTime:{get:()=>st.cur,set:x=>{st.cur=+x||0;nCinta(e._i,'va',st.cur)}},duration:{get:()=>st.dur},paused:{get:()=>st.para},error:{get:()=>st.err},readyState:{get:()=>st.listo?4:0},videoWidth:{get:()=>640},videoHeight:{get:()=>360},playbackRate:{get:()=>st.ritmo,set:x=>{st.ritmo=+x||1;nCinta(e._i,'ritmo',st.ritmo)}}});
  e.muted=true; e.load=()=>{st.src='';abre()}; e.pause=()=>{if(st.para)return;st.para=true;nCinta(e._i,'para',0);suelta(false);avisa('pause')};
  e.play=()=>{abre();if(st.err||!CINTAS.has(e))return Promise.reject(new Error('video'));const antes=st.para;st.para=false;st.listo=false;nCinta(e._i,'ritmo',st.ritmo);nCinta(e._i,'anda',0);if(antes)avisa('play');return new Promise((si,no)=>st.espera.push([si,no]))};
  e._mira=()=>{const q=nCintaEstado(e._i);if(!q.length)return;if(q[3]&&!st.err){st.err={code:3};suelta(false);avisa('error');return}st.dur=q[1]||NaN;if(q[2]&&!st.listo&&!st.para){st.listo=true;suelta(true);avisa('playing')}if(Math.abs(q[0]-st.paso)>.1){st.paso=st.cur=q[0];avisa('timeupdate')}else st.cur=q[0]};
  return e }
function cintas(){ for(const e of [...CINTAS]){ if(e.isConnected){e._suelto=0;e._mira()}else if((e._suelto=(e._suelto||0)+1)>120){e.removeAttribute('src');e.load()} } }
