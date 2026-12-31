// Página inicial de la tele: sus sonidos, y la entrada de 1.4 s que se ve una sola vez y se salta con cualquier botón.
(()=>{ const R={},DUR=1400; let hasta=0,antes=null;
const calla=()=>!window.K||!K.sfx||K.sfx.on===false;
const lee=k=>R[k]||(R[k]=fetch('snd/inicio/'+k+'.mp3').then(r=>r.arrayBuffer()).then(b=>K.ac().decodeAudioData(b)).catch(()=>{delete R[k]}));
window.sonInicio=(k,v=.7)=>{ if(calla()||!K.ac||!K.ac())return; const t=performance.now(); lee(k).then(b=>{ if(!b||calla()||k!=='entrada'&&performance.now()-t>400)return; const a=K.ac(),s=a.createBufferSource(),g=a.createGain(); s.buffer=b; g.gain.value=v; s.connect(g).connect(a.destination); s.start() }) };
// Al pasar de un botón a otro; ni al aparecer el menú ni en las demás pantallas.
window.sonFoco=el=>{ const p=antes; antes=el; if(p&&p!==el&&p.isConnected&&el.closest('.kfj-menu')&&p.closest('.kfj-menu')&&performance.now()>hasta)sonInicio('mover',.45) };
const fin=()=>{ hasta=0; for(const q of ['.kin','.kfj-menu']){const e=document.querySelector(q);if(e)e.classList.add('ya')} };
let vuelve=false;
window.entradaTele=otra=>{ const m=document.querySelector('.kfj-menu'),b=document.getElementById('fjJ'); if(!m)return; if(vuelve&&otra){vuelve=false;fin();modosTele();sonInicio('volver');return} vuelve=false; if(b&&K.games.GP)setTimeout(()=>{if(b.isConnected&&!document.querySelector('.kfj-menu .gp-focus,.modos'))K.games.GP.setFocus(b)},0);
  if(otra){fin();return} hasta=performance.now()+DUR; sonInicio('entrada',.8); setTimeout(()=>{fin();for(const k of ['mover','elegir','volver','empezar'])if(!calla()&&K.ac&&K.ac())lee(k)},DUR+100) };
// Durante la entrada, el primer botón solo la termina.
document.addEventListener('click',e=>{ if(performance.now()<hasta&&e.target&&e.target.closest&&e.target.closest('.kfj-menu')){e.stopImmediatePropagation();e.preventDefault();fin()} },true);
document.addEventListener('kfj-menu',()=>{antes=null});
// Al volver de otra pantalla, el foco queda en el botón por el que se salió.
let era=null,ultimo='fjJ';
window.frenteTele=()=>{ if(vuelve&&document.getElementById('fzov'))vuelve=false; if(!document.querySelector('.kfj-menu')){era=false;return} const si=enInicio()&&!document.querySelector('.gs-ov,.kc-wipe'); if(si){ const f=document.querySelector('.kfj-menu .gp-focus'); if(!f&&K.games.GP){const b=document.getElementById(ultimo)||document.getElementById('fjJ');if(b){antes=null;K.games.GP.setFocus(b)}}else if(f)ultimo=f.id||ultimo; if(era===false&&performance.now()>hasta)sonInicio('volver') } era=si };

// «¿Qué quieren jugar?»: tres círculos y cuántos juegan. Todo se crea una vez; el foco solo mueve y agranda.
const E=(a,b)=>window.KFJ&&KFJ.en?b:a, MANDO='<svg viewBox="0 0 60 40"><path class="mc" d="M16 5h28c8 0 13 9 14 21 1 9-8 12-13 5l-4-5H19l-4 5C10 38 1 35 2 26 3 14 8 5 16 5z"/><path class="ml" d="M17 11v10M12 16h10" stroke-width="4" stroke-linecap="round"/><circle class="md" cx="41" cy="12.500" r="2.800"/><circle class="md" cx="46" cy="18" r="2.800"/></svg>';
let modo=1,fila=0,num=1; const tenia={};
window.modosTele=()=>{ document.querySelector('.modos')?.remove(); const o=document.createElement('div'); o.className='modos'; o.setAttribute('role','dialog'); fila=0; num=plazasTele();
  o.innerHTML='<h1>'+E('¿Qué quieren jugar?','What do you want to play?')+'</h1>'+[['minijuegos',E('Minijuegos','Minigames')],['clasico',E('Juego clásico','Classic game')],['arcade','Arcade']].map(([k,n],i)=>'<button class="mo mo'+i+'" data-mo="'+i+'"><img src="img/inicio/modo-'+k+'.jpg" alt=""><b>'+n+'</b></button>').join('')+'<h2>'+E('¿Cuántos juegan?','How many players?')+'</h2><div class="mjs">'+[1,2,3,4].map(n=>'<button class="mn" data-mn="'+n+'">'+MANDO+'<b>'+n+'</b></button>').join('')+'</div>';
  document.body.appendChild(o); for(const k in tenia)delete tenia[k];
  o.querySelectorAll('.mo').forEach(b=>b.onclick=()=>elige(+b.dataset.mo)); o.querySelectorAll('.mn').forEach(b=>b.onclick=()=>{num=+b.dataset.mn;plazasTele(num);sonInicio('elegir');pone()}); pone() };
const pone=()=>{ const o=document.querySelector('.modos'); if(!o)return; const son=plazasTele(); o.querySelectorAll('.mo').forEach((b,i)=>{b.classList.toggle('on',i===modo);b.classList.toggle('foco',!fila&&i===modo)}); o.querySelectorAll('.mn').forEach((b,i)=>{b.classList.toggle('on',i+1===son);b.classList.toggle('foco',!!fila&&i+1===num)}) };
const elige=i=>{ const o=document.querySelector('.modos'); if(!o)return; modo=i; sonInicio(i===1?'empezar':'elegir'); vuelve=true; window.modoArcade=i===2; ABRE=performance.now(); o.remove(); const G=K.games; i===1?G.fiestaJugar(K.cur()):G.fiestaTest(K.cur()) };
const cierra=()=>{ const o=document.querySelector('.modos'); if(o){o.remove();modo=1} };
const mueve=(x,y)=>{ const a=fila+'-'+modo+'-'+num; if(y>0&&!fila){fila=1;num=plazasTele()}else if(y<0&&fila)fila=0;else if(x){if(fila)num=Math.max(1,Math.min(4,num+x));else modo=Math.max(0,Math.min(2,modo+x))} if(a!==fila+'-'+modo+'-'+num){sonInicio('mover',.45);pone()} };
// El mando manda aquí mientras esta pantalla está al frente. Lo que ya venía pulsado al abrirse no cuenta.
const gancho=K.games.GP_HOOK; K.games.GP_HOOK=(gp,k)=>{ const o=document.querySelector('.modos'); if(!o||document.querySelector('.tvcon,.gs-ov'))return gancho?gancho(gp,k):false;
  const B=gp.buttons,ax=gp.axes[0]||0,ay=gp.axes[1]||0,p=j=>!!(B[j]&&B[j].pressed),m=(p(0)?1:0)|(p(1)?2:0)|(p(12)||ay<-.6?4:0)|(p(13)||ay>.6?8:0)|(p(14)||ax<-.6?16:0)|(p(15)||ax>.6?32:0),a=tenia[k],n=a===undefined?0:m&~a; tenia[k]=m;
  if(n&1){const b=o.querySelector('.foco');b&&b.click()}else if(n&2)cierra();else if(n&4)mueve(0,-1);else if(n&8)mueve(0,1);else if(n&16)mueve(-1,0);else if(n&32)mueve(1,0); return true };
addEventListener('kotodama-pad',()=>{if(document.querySelector('.modos')){if(!fila)num=plazasTele();pone()}});

// Fotos de la lista del Arcade: cada juego se dibuja a sí mismo, uno por cuadro, tras unos segundos de demostración.
window.fotosArcade=L=>{ const R=K.games.FZ_ARCADE,C=[...L.querySelectorAll('canvas[data-arc]')],J=['zumian','inoshishi','samurai','kitsune'].map(pj=>({c:{pj},name:'',kind:'cpu',lvl:1})); const una=()=>{ const c=C.shift(); if(!c)return; if(!c.isConnected)return; try{ const f=R.lista.find(x=>x.id===c.dataset.arc),A=R.simular(f.id,J.slice(0,f.max),777),g=R.pincel(c.getContext('2d',{alpha:false})); for(let i=0;i<75;i++)A.avanzar(1/30,[]); R.fondo(g,f.clima); R.paisaje&&R.paisaje(g,A); A.dibujar(g) }catch(e){console.error(e)} requestAnimationFrame(una) }; requestAnimationFrame(una) };
})();
