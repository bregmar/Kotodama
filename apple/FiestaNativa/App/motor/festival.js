// Audio breve del escenario. Se prepara durante la escena anterior. Nunca disparar
// un sonido tarde si el jugador ya continuó o el archivo no ha llegado a tiempo.
(function(G){
const pistas=new Map(),pendientes=new Set();
function prepara(k){
  if(pistas.has(k)||pendientes.has(k)||!K.sfx?.on||!K.ac?.())return;
  pendientes.add(k);
  const a=K.ac();
  fetch('snd/'+k+'.mp3').then(r=>{if(!r.ok)throw Error(k);return r.arrayBuffer()})
    .then(b=>a.decodeAudioData(b)).then(buf=>{if(buf)pistas.set(k,buf)})
    .catch(()=>{}).finally(()=>pendientes.delete(k));
}
function toca(k,vol=1){
  const b=pistas.get(k);
  if(!b||!K.sfx?.on||document.hidden||window.kPause?.paused)return;
  const a=K.ac?.();if(!a||a.state!=='running')return;
  const n=a.createBufferSource(),g=a.createGain();
  n.buffer=b;g.gain.value=vol;n.connect(g).connect(a.destination);
  n.onended=()=>{n.disconnect();g.disconnect()};
  n.start();
  return ()=>{g.gain.setTargetAtTime(0,a.currentTime,.025);try{n.stop(a.currentTime+.12)}catch(_){}};
}
G.FZ_FESTIVAL={prepara,toca};
})(K.games);
