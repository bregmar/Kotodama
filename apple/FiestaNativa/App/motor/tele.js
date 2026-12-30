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
  if(q('.ar-ov,.gs-ov,[role=dialog]')) return [A,B];
  return q('.kfj-menu')?[A]:null };
window.barraTele=()=>{ const t=performance.now(); if(t-vista<160||!K.games.FZ_GPSVG)return; vista=t; ui(); const f=K.games.FZ_GPSVG.actFam(), p=pantalla(), kG=[...navigator.getGamepads()].filter(Boolean).map(g=>(g.kG||'')+'').join('|'), s=p?f+en()+kG+JSON.stringify(p):'';
  if(s!==firma){ firma=s; barra.hidden=!p; if(p)barra.innerHTML=p.map(([J,x])=>'<span>'+J.map(j=>boton(j,f)).join('')+x+'</span>').join('') }
  const c=document.querySelector('.fz-testov .fz-test-c.gp-focus small'),d=c?c.textContent.replace(/<[^>]*>/g,'').split(/(?<=[.!?])\s/).reduce((a,x)=>(a+' '+x).length<120||!a?a+' '+x:a,'').trim():''; det.hidden=!d; if(det._d!==d){det._d=d;det.textContent=d} };
})();
