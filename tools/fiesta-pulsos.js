// Los dos modos comparten un único reloj de partida. Verificarlo con los
// controles reales simulados en el borde del código de presentación.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
async function probar(n,rio,falla,cancelar=false){
  let reloj=100,entrada,limpios=0,raf=0;
  const frames=new Map(),activo=new Set(),atributos=new Set(),pause={paused:false};
  const clase={add:k=>atributos.add(k),contains:k=>atributos.has(k),remove:k=>atributos.delete(k),toggle(k,v){v?this.add(k):this.remove(k)}};
  const nodo=()=>({classList:clase,dataset:{},style:{setProperty(){}},querySelector:nodo,remove(){activo.delete(this);this.isConnected=false;}});
  const caja={...nodo(),appendChild(x){activo.add(x);x.isConnected=true;},querySelector:()=>({...nodo(),querySelectorAll:()=>Array.from({length:n},nodo)})};
  const doc={hidden:false,createElement:nodo},st={host:{closest:()=>caja}};
  const s={st,round:4,rounds:25,bi:0,pl:Array.from({length:n},(_,i)=>({f:9,name:'J'+i,lan:i?2:1})),
    mec:{feria:{agenda:{4:rio?'faroles':'guardian'}}}};
  const G={_fz:()=>s,FZ_BOARDS:[{id:'kinkakuji'}],FZK:{ovl:nodo,pads(pl,t,f){entrada=f;return ()=>limpios++;}}};
  const env={K:{games:G},localStorage:{},window:{kPause:pause},document:doc,performance:{now:()=>reloj},
    requestAnimationFrame:f=>{frames.set(++raf,f);return raf;},cancelAnimationFrame:id=>frames.delete(id)};
  new Function(...Object.keys(env),fs.readFileSync('fiesta-feria.js','utf8'))(...Object.values(env));
  const A={S:s,human:()=>true,sfx:{},act(){},esc:x=>x,hud(){},sleep(){},banner(){},addF(i,x){s.pl[i].f+=x;}};
  const F=G.FZ_FERIA,prom=F.ronda(A);
  const paso=(dt=50)=>{reloj+=dt;assert.equal(frames.size,1);const fn=[...frames.values()][0];frames.clear();fn();};
  const andar=ms=>{for(;ms>0;ms-=50)paso(Math.min(50,ms));};
  entrada(0);
  pause.paused=true;andar(2300);entrada(0);pause.paused=false;
  doc.hidden=true;andar(7000);doc.hidden=false;
  if(cancelar){st.dead=true;st.finCuento();}
  else{
    andar(1750);
    for(const p of F.rondaLuz('kinkakuji',n,rio)){
      const parte=Math.floor(p.ms/2);
      if(falla)for(let i=0;i<n;i++)entrada(i);
      andar(parte);
      for(let i=0;i<n;i++){entrada(i);entrada(i);}
      andar(p.ms-parte);andar(330);
    }
  }
  if(!cancelar&&frames.size)paso();
  if(!cancelar)assert.equal(frames.size,0);
  await prom;
  assert.equal(limpios,1);assert.equal(frames.size+activo.size,0);assert(!st.finCuento);
  const f=s.mec.feria;
  if(!cancelar&&!rio){assert.equal(f.perfecto,!falla);assert.equal(f.victoria,!falla);}
  if(!cancelar){await F.ronda(A);assert.equal(limpios,1);}
  s.pl.forEach((p,i)=>assert.equal(p.f,cancelar||falla?9:rio||!i?11:10));
}
(async()=>{
  for(const n of [2,3,4])for(const rio of [true,false]){
    await probar(n,rio,false);await probar(n,rio,true);await probar(n,rio,false,true);
  }
  console.log('18 recorridos con pulsos, doble toque, pausa, pestaña oculta, salida y reparto único.');
})().catch(e=>{console.error(e);process.exitCode=1;});
