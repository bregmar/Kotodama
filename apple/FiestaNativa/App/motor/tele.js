// Menús de la tele: barra de acciones con los símbolos del mando en uso y detalle del minijuego elegido.
(()=>{ const en=()=>!!(window.KFJ&&KFJ.en), L=(a,b)=>en()?b:a, C={}; let barra=null,det=null,firma='',vista=0;
const ui=()=>{ if(!barra){barra=document.createElement('div');barra.id='tvbar';barra.setAttribute('aria-hidden','true');document.body.appendChild(barra);det=document.createElement('div');det.id='tvdet';document.body.appendChild(det)} };
const dib=(P,f)=>{const k=f+P,V=K.games.FZ_GPSVG;return C[k]||(C[k]='url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent(V.pos(P,f)).replace(/'/g,'%27')+'")')};
// Volver y elegir en su lugar físico: en Nintendo A derecha y B abajo; en PS5 y Xbox, abajo y derecha.
const LUGAR={ns:{0:'R',1:'D',2:'U',3:'L'},sr:{0:'*',1:'B',9:'P'}}, STD={0:'D',1:'R',2:'L',3:'U'};
const TXT={ns:{6:'ZL',7:'ZR',9:'+'},ps:{6:'L2',7:'R2',9:'OPTIONS'},xb:{6:'LT',7:'RT',9:'☰'},gen:{6:'L2',7:'R2',9:'START'}};
const boton=(j,f)=>{const P=(LUGAR[f]||STD)[j];if(P)return "<i style='background-image:"+dib(P,f)+"'></i>";const t=TXT[f]&&TXT[f][j];return t?'<em>'+t+'</em>':''};
const pantalla=()=>{ const q=s=>document.querySelector(s), f=K.games.FZ_GPSVG.actFam(), A=[[0],L('Elegir','Choose')], B=[[1],L('Volver','Back')];
  if(q('.kc-wipe')||q('.fz-mi')) return null; if(q('.kt')) return [[[0],L('Empezar','Start')]]; if(q('.fz-el')) return [A,B];
  if(q('.fz-cs')){ const h=document.querySelectorAll('.fz-cs .human[data-sl]').length>1; return [A,B,...(f==='sr'||!h?[]:[[[6,7],L('Jugador','Player')]]),[[f==='sr'?9:9],L('Siguiente','Next')]] }
  if(q('.fz-testov')) return [[[0],L('Jugar','Play')],B];
  if(q('#fzov')) return null;
  if(q('.tvcon')) return [B]; if(q('.ar-ov,.gs-ov,[role=dialog]')) return [A,B];
  return q('.kfj-menu')?[A]:null };
window.barraTele=()=>{ const t=performance.now(); if(t-vista<160||!K.games.FZ_GPSVG)return; vista=t; ui(); const f=K.games.FZ_GPSVG.actFam(), p=pantalla(), kG=[...navigator.getGamepads()].filter(Boolean).map(g=>(g.kG||'')+'').join('|'), s=p?f+en()+kG+JSON.stringify(p):'';
  if(s!==firma){ firma=s; barra.hidden=!p; if(p)barra.innerHTML=p.map(([J,x])=>'<span>'+J.map(j=>boton(j,f)).join('')+x+'</span>').join('') }
  /* explicaciones largas: letra un poco menor para que entren sin deslizar */ const h=document.querySelector('.fz-mp-how'); if(h&&!h.classList.contains('junto')&&h.scrollHeight-h.clientHeight>4)h.classList.add('junto'); const mo=document.querySelector('.modal.fz-mp:not(.fz-mp-cine)'); if(mo&&!mo.classList.contains('bajo')&&mo.scrollHeight-mo.clientHeight>12)mo.classList.add('bajo');
  const c=document.querySelector('.fz-testov .fz-test-c.gp-focus small'),d=c?(en()&&KFJ.tr?KFJ.tr(c.textContent):c.textContent).replace(/<[^>]*>/g,'').split(/(?<=[.!?])\s/).reduce((a,x)=>(a+' '+x).length<120||!a?a+' '+x:a,'').trim():''; det.hidden=!d; if(det._d!==d){det._d=d;det.textContent=d} };

// En el minijuego: los botones de cada jugador con los símbolos de su mando, cada uno en su lugar físico; el que se pulsa se hunde.
const CAJA={U:[50,0],L:[0,46],R:[100,46],D:[50,92],'*':[50,46],B:[118,46]}; let grupos=null, gf='';
const mandosEnJuego=()=>{ const G=K.games,GP=G.GP,V=G.FZ_GPSVG; if(!grupos){grupos=document.createElement('div');grupos.id='tvmando';grupos.setAttribute('aria-hidden','true');document.body.appendChild(grupos)}
  if(!GP||!G.FZ_CURM||document.querySelector('.fz-mi,#kmdpz,.fzr')){ if(gf){gf='';grupos.hidden=true} return }
  const P=[...navigator.getGamepads()].filter(Boolean), S=G._fz&&G._fz(), L=[];
  P.forEach((gp,k)=>{ let i=null,T=null; try{i=GP.playerOf(k);T=i!=null?GP.targetsOf(i):null}catch(e){} if(!T||!T.controls.length||!T.controls.some(c=>c.classList.contains('ktv-physical')))return;
    const f=GP.famOf(gp), lug=T.pos&&f==='sr'?GP.srCod(T.pos,!!T.stick):T.pos, b=[]; if(T.stick)b.push(['s',T.stick]); if(T.btns.length<=4)T.btns.forEach((x,q)=>{const c=lug?lug[q]:null;if(c)b.push([c,x])}); for(const d in T.arw)if(!b.some(z=>z[1]===T.arw[d]))b.push(['a'+d,T.arw[d]]);
    if(b.length)L.push({f,i,b,c:S&&S.pl&&S.pl[i]&&S.pl[i].col}) });
  const s=L.map(x=>x.f+x.i+x.b.map(z=>z[0]).join('')).join('|'); if(s!==gf){ gf=s; grupos.hidden=!L.length; grupos.innerHTML=L.map(x=>{ const ar=x.b.filter(z=>z[0].length===2).map(z=>z[0][1]).join(''), R=x.b.filter(z=>z[0].length===1&&z[0]!=='s'), pal=x.b.some(z=>z[0]==='s');
      const im=(c,k,z)=>"<i class='"+c+"' data-z='"+k+"' style='"+z+"'></i>", bg=svg=>'background-image:url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg).replace(/'/g,'%27')+'")';
      const izq=pal?im('tvp','s',bg(x.f==='sr'?G.FZ_ARO('UDLR'):V.stickSvg())):ar?im('tvp','a',bg(x.f==='sr'?G.FZ_ARO(ar):V.dpadSvg(ar))):'';
      const solo=R.length===1, der=R.length?'<b class="tvr'+(solo?' tvu':'')+'">'+R.map(z=>{const [l,t]=solo?[0,0]:CAJA[z[0]];return im('tvb',z[0],bg(V.pos(z[0],x.f))+';left:'+l*.52+'px;top:'+t*.52+'px')}).join('')+'</b>':'';
      return '<span>'+(L.length>1?'<em>'+(x.i+1)+'</em>':'')+izq+der+'</span>' }).join('') }
  L.forEach((x,n)=>{ const g=grupos.children[n]; if(!g)return; x.b.forEach(([c,el])=>{ if(c.length>1||c==='s')return; const e=g.querySelector('[data-z="'+c+'"]'), on=el.classList.contains('gp-hit'); if(e&&e._on!==on){e._on=on;e.classList.toggle('baja',on)} if(e&&e._no!==!!el.disabled){e._no=!!el.disabled;e.classList.toggle('apaga',e._no)} }) }) };
let vm=0; window.mandoTele=()=>{const t=performance.now(); if(t-vm<60)return; vm=t; if(K.games&&K.games.FZ_GPSVG)mandosEnJuego()};

// Decisiones del tablero (tienda, rutas, sellos, avisos): al abrirse ya hay un botón resaltado, con el símbolo que lo acepta.
let dlg=null,dsi='',dt=0,dya=true,vd=0,sig=null,sz='';
// Memoria: el motor deja crecer lo que ya nadie usa. Se recoge al volver al menú y, si hay mucho, al acabar un minijuego.
// Un minijuego abandonado a medias deja sus teclas y toques puestos en la ventana, y con ellos la partida entera: al salir se quitan.
const PUESTAS=[],DE_JUEGO=/^(key|pointer|touch|mouse|blur$|error$|unhandledrejection$)/;
{const pon=window.addEventListener;window.addEventListener=(t,f,o)=>{if(f&&DE_JUEGO.test(t)&&document.getElementById('fzov'))PUESTAS.push([t,f]);return pon(t,f,o)};
 // La que el juego quita también sale de la lista: si no, cada minijuego jugado se queda entero en memoria.
 const quita=window.removeEventListener;window.removeEventListener=(t,f,o)=>{for(let i=PUESTAS.length;i--;)if(PUESTAS[i][1]===f&&PUESTAS[i][0]===t)PUESTAS.splice(i,1);return quita(t,f,o)}}
const suelta=G=>{for(const [t,f] of PUESTAS.splice(0))window.removeEventListener(t,f);if(G.FZ_TK)G.FZ_TK._st=null;if(G.FZ_CAMFX)G.FZ_CAMFX.st=null;G.FZ_RITMO?.limpia?.();G.FZ_CURPL=null;VISTA.r=VISTA.s=VISTA.cam=null;repone(new TH.Scene())};
let habia=false,jugaba=false;const recoge=G=>{const f=!!document.getElementById('fzov'),j=!!G.FZ_CURM;if(habia&&!f){suelta(G);setTimeout(()=>nBasura(0),500)}else if(jugaba&&!j&&f)setTimeout(()=>nBasura(700),350);habia=f;jugaba=j};
window.decideTele=()=>{ const t=performance.now(); if(t-vd<90)return; vd=t; const G=K.games,GP=G.GP; recoge(G); if(!GP||!G.FZ_GPSVG||!G.FZ_ARO)return; const f=G.FZ_GPSVG.actFam(); 
  const fz=document.getElementById('fzov'); if(!fz||![...navigator.getGamepads()].some(Boolean)){dlg=null;if(sig)sig.hidden=true;sz='';return}
  const L=document.querySelectorAll('.ar-ov'); let o=L[L.length-1]; if(o&&(o.matches('.fz-mi,.fzr,.fz-cs,.tvcon')||o.querySelector('.fzr-plaza')))o=null; const s=o&&o.querySelector('#yes')?'si':''; if(o!==dlg||s!==dsi){dlg=o;dsi=s;dt=t;dya=!o}
  /* símbolo de aceptar sobre la opción resaltada */ if(!sig){sig=document.createElement('div');sig.id='tvA';sig.hidden=true;sig.setAttribute('aria-hidden','true');document.body.appendChild(sig)}
  const e=o&&GP.focus(), ve=e&&o.contains(e)&&e.isConnected, r=ve?e.getBoundingClientRect():null, z=ve?f+Math.round(r.right)+','+Math.round(r.top):''; if(z!==sz){sz=z;sig.hidden=!ve;if(ve)sig.style.cssText='left:'+(Math.min(1226,r.right-34))+'px;top:'+Math.max(4,r.top-24)+'px;background-image:'+dib((LUGAR[f]||STD)[0],f)}
  if(dya||t-dt<320)return; const a=GP.focus(); if(a&&o.contains(a)&&a.isConnected&&!s){dya=true;return}
  const R=GP.reachable().filter(e=>o.contains(e)&&!e.disabled); if(!R.length){if(t-dt>4000)dya=true;return}
  const b=R.find(e=>e.id==='yes')||(o.matches('.fz-fork,.fz-encuentro')?R[0]:null)||R.find(e=>e.matches('.fz-it:not(.no)'))||R.find(e=>e.matches('.btn:not(.ghost),#ok'))||R[0]; GP.setFocus(b); dya=true };

// Pantalla de carga: la animan las capas del sistema, así que se sigue moviendo aunque el juego esté armando el tablero.
let caja=null; window.CARGANDO=false;
window.cargaTele=(bi,test,pl)=>{ if(caja)caja.remove(); const G=K.games,B=G.FZ_BOARDS[bi]||{},n=esc(B.n||'Kotodama'); caja=document.createElement('div'); caja.id='tvcarga'; caja.setAttribute('role','status');
  const C=pl.slice(0,4).map((p,i)=>{let s='';try{s=p.c&&p.c.pj&&G.FZ_SEL?G.FZ_SEL.bust(p.c.pj):''}catch(e){} return s?"<img src='"+s+"' alt='' style='--d:"+(i*.16)+"s'>":''}).join('');
  caja.innerHTML="<div class='tvf' style='background-image:url("+G.FZ_VISTA_MAPA(bi)+")'></div><div class='tvc'><small>"+L(test?'Preparando el minijuego':'Preparando el tablero',test?'Getting the minigame ready':'Getting the board ready')+"</small><h2>"+n+"</h2><div class='tvs'>"+C+"</div><div class='tvb'><i></i></div></div>"; document.body.appendChild(caja); window.CARGANDO=true; try{nMuestra()}catch(e){} };
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
window.cargaVa=v=>{const i=caja&&caja.querySelector('i');if(i)i.style.width=(v*100).toFixed(0)+'%'};
window.cargaFin=()=>{ if(!caja)return; cargaVa(1); window.CARGANDO=false; const c=caja; caja=null; let n=0; const f=()=>{ if(++n<4)return requestAnimationFrame(f); c.classList.add('fuera'); setTimeout(()=>c.remove(),380) }; requestAnimationFrame(f) };

// «Conecta tu mando»: cuáles sirven y cómo se enlazan. Los dibujos son los mismos botones que usa el juego.
const NOMBRE={sr:['Control remoto','Remote'],ps:['PlayStation','PlayStation'],xb:['Xbox','Xbox'],ns:['Nintendo Switch','Nintendo Switch'],gen:['Mando','Controller']};
const conectados=()=>{ const f=[...navigator.getGamepads()].filter(Boolean).map(g=>K.games.FZ_GPSVG.famOf(g)).filter(x=>x!=='sr'); return f.length?L('Conectado: ','Connected: ')+f.map(x=>NOMBRE[x][en()?1:0]).join(' · '):L('Ahora juegas con el control remoto','You are playing with the remote') };
const rombo=f=>'<b class="tvrombo">'+['U','L','R','D'].map(P=>"<i style='left:"+CAJA[P][0]*.6+"px;top:"+CAJA[P][1]*.6+"px;background-image:"+dib(P,f)+"'></i>").join('')+'</b>';
const pantallaMando=()=>{ const o=document.createElement('div'); o.className='ar-ov tvcon'; o.setAttribute('role','dialog'); const T=[['ps','PlayStation','DualSense · DualShock 4',L('Mantén CREATE (o SHARE) y PS hasta que la luz parpadee','Hold CREATE (or SHARE) and PS until the light flashes')],['xb','Xbox',L('Mando inalámbrico con Bluetooth','Wireless Controller with Bluetooth'),L('Mantén el botón de enlace, junto al cable, hasta que parpadee rápido','Hold the pair button, by the cable, until it flashes fast')],['ns','Nintendo Switch','Pro Controller · Joy-Con',L('Mantén el botón redondo de sincronizar hasta que corran las luces','Hold the round sync button until the lights run')]];
  o.innerHTML='<h2>'+L('Conecta tu mando','Connect your controller')+'</h2><div class="tvcs">'+T.map(([f,n,m,h])=>'<section>'+rombo(f)+'<h3>'+n+'</h3><p class="tvm">'+m+'</p><p>'+h+'</p></section>').join('')+'</div><p class="tvpaso">'+L('Después, en el Apple TV: Ajustes → Controles y dispositivos → Bluetooth, y elige tu mando.','Then, on Apple TV: Settings → Remotes and Devices → Bluetooth, and pick your controller.')+'</p><p class="tvnota">'+L('El Pro Controller de Switch 2 todavía no funciona con el Apple TV.','The Switch 2 Pro Controller does not work with Apple TV yet.')+'</p><div class="tvfin"><span class="tvest"></span><button class="tv-op" id="tvok">'+L('Listo','Done')+'</button></div>';
  document.body.appendChild(o); const v=()=>{const e=o.querySelector('.tvest');if(e)e.textContent=conectados()}; v(); addEventListener('kotodama-pad',v); addEventListener('gamepadconnected',v); o.querySelector('#tvok').onclick=()=>{K.sfx&&K.sfx.back&&K.sfx.back();o.remove();removeEventListener('kotodama-pad',v);removeEventListener('gamepadconnected',v)}; K.games.GP.setFocus(o.querySelector('#tvok')) };
const ponPie=()=>{ const p=document.querySelector('.kfj-pie'); if(!p||p.querySelector('#tvcon'))return; p.innerHTML='<button class="tv-op" id="tvcon">'+L('Conectar un mando','Connect a controller')+'</button>'; p.firstChild.onclick=()=>{K.sfx.select();pantallaMando()} };
document.addEventListener('kfj-menu',ponPie); ponPie();
})();
