// Sonidos del salón de Shibuya: un solo archivo con todos los efectos, hechos por
// tools/arcade-audio/hacer.py. Cada efecto es un tramo de ese archivo, así que tocarlo
// cuesta dos nodos de audio y nada de cálculo por cuadro.
(function(R){
'use strict';
const RUTA='snd/arcade-v1/efectos.mp3';
// nombre: [segundo de inicio desde el pulso de referencia, duración]
const MAPA={punto:[0.1518,0.26], perfecto:[0.4818,0.6], racha:[1.1518,0.77], mal:[1.9918,0.26],
  salto:[2.3218,0.17], saltazo:[2.5618,0.23], cae:[2.8618,0.09], paso:[3.0218,0.12],
  laser:[3.2118,0.15], explota:[3.4318,0.5], rompe:[4.0018,0.26], pala:[4.3318,0.1],
  pared:[4.5018,0.08], gol:[4.6518,0.79], golpe:[5.5118,0.22], mazo:[5.8018,0.36],
  taiko:[6.2318,0.34], agua:[6.6418,0.34], burbuja:[7.0518,0.13], cava:[7.2518,0.1],
  saco:[7.4218,0.55], moneda:[8.0418,0.57], madera:[8.6818,0.09], derrumbe:[8.8418,0.6],
  flecha:[9.5118,0.22], rayo:[9.8018,0.8], freno:[10.6718,0.36], anden:[11.1018,0.76],
  viento:[11.9318,0.3], recoge:[12.3018,0.19], pasa:[12.5618,0.2], campana:[12.8318,1.1],
  tic:[14.0018,0.05], cuenta:[14.1218,0.16], ya:[14.3518,0.42], fin:[14.8418,1.4],
  listo:[16.3118,0.18], premio:[16.5618,0.95], victoria:[17.5818,1.71], empate:[19.3618,0.72]};
let bufer=null,pide=null,inicio=0;
const ultimo=Object.create(null);
let vivos=0;
// Los momentos grandes suenan siempre, aunque el salón esté lleno de ruido.
const mayores=new Set(['fin','victoria','empate','premio','gol','ya','cuenta','campana','explota']);
const ac=()=>window.K?.ac?.();
function prepara(){
  const a=ac();
  if(bufer||pide||!a||!window.fetch)return;
  pide=fetch(RUTA).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer();})
    .then(b=>new Promise((si,no)=>{const p=a.decodeAudioData(b,si,no);p?.catch?.(no);}))
    .then(b=>{
      // Cada lector de MP3 añade un silencio distinto al principio: se busca el pulso.
      const d=b.getChannelData(0),n=Math.min(d.length,b.sampleRate*.24);
      let i=0;while(i<n&&Math.abs(d[i])<.3)i++;
      inicio=(i<n?i/b.sampleRate:.1);bufer=b;
    }).catch(e=>{pide=null;console.warn('sonidos del salón',e);});
}
// Los juegos de la tele aún piden algunos sonidos por frecuencia.
const porTono=f=>f<200?'taiko':f<280?'golpe':f<345?'pasa':f<400?'laser':f<460?'salto':
  f<560?'pala':f<700?'punto':f<900?'golpe':'recoge';
function toca(k,vol=1,tono=1){
  if(typeof k==='number')k=porTono(k);
  const m=MAPA[k],a=ac();
  if(!m||!bufer||!a||a.state!=='running'||K.sfx?.on===false)return false;
  const t=a.currentTime;
  // El mismo sonido no se apila en el mismo instante aunque acierten los cuatro.
  if(t-(ultimo[k]??-9)<.045||vivos>=(mayores.has(k)?20:12))return false;
  ultimo[k]=t;
  const s=a.createBufferSource(),g=a.createGain();
  s.buffer=bufer;s.playbackRate.value=tono;g.gain.value=.55*vol;
  s.connect(g).connect(a.destination);
  vivos++;s.onended=()=>{vivos--;try{g.disconnect();}catch(_){}};
  s.start(t,inicio+m[0],m[1]+.02);
  return true;
}
R.son={prepara,toca,mapa:MAPA};
// Qué suena en cada juego al acertar, al clavarlo y al fallar. Sin voz propia, el común.
R.voces={
  pozo:['recoge','moneda','mal'],veta:['recoge','moneda','mal'],ambar:['recoge','moneda','mal'],
  cometa:['explota','explota','mal'],astros:['rompe','explota','golpe'],
  foco:['pasa','perfecto','mal'],
  bomba:['punto','perfecto','explota'],paquetes:['moneda','premio','mal'],
  estanques:['agua','premio','mal'],futbol:['gol','gol','mal'],
  tejas:['punto','perfecto','golpe'],tunel:['punto','perfecto','golpe'],merienda:['recoge','perfecto','golpe'],
  cometas:['viento','perfecto','golpe'],perlas:['burbuja','moneda','mal'],
  estacion:['anden','anden','mal'],velas:['agua','viento','golpe'],bici:['pasa','pasa','golpe'],
  cesta:['recoge','moneda','mal'],torre:['madera','perfecto','derrumbe'],arco:['flecha','flecha','flecha'],
  setas:['mazo','mazo','golpe'],faros:['recoge','moneda','mal'],campanas:['campana','campana','golpe'],
  pulso:['taiko','taiko','cae'],fuegos:['explota','explota','mal'],espejos:['pasa','pasa','mal'],
  bancos:['moneda','premio','rayo'],eco:['burbuja','perfecto','mal'],sendas:['madera','moneda','mal']
};
// Un tema por ambiente (snd/musica/arcade-*.mp3, mismo guion).
const temas={
  'arcade-mina':'pozo veta ambar tunel','arcade-espacio':'cometa astros palas eco parejas cuatro',
  'arcade-carrera':'tejas cometas estacion velas bici merienda futbol',
  'arcade-patio':'murales coronas bomba paquetes foco estanques perlas cesta setas'
};
R.tema=id=>Object.keys(temas).find(k=>temas[k].split(' ').includes(id))||'arcade-feria';
})(K.games.FZ_ARCADE);
