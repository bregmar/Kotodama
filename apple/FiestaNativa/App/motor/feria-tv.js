// La tienda usa el catálogo compartido. El pase de Shibuya nunca entra
// en los sorteos de objetos, pero sí se guarda como cualquier otro artículo.
(()=>{
  'use strict';
  const G=window.K.games, I=G.FZ_ITEMS, ico=G.FZ_ICO;
  const L=(a,b)=>window.KFJ?.en?b:a;
  const arte={
    getaTV:'<g transform="rotate(-27 48 48)"><rect x="21" y="10" width="54" height="80" rx="18" fill="#872e32"/><rect x="21" y="5" width="54" height="78" rx="18" fill="#ffce76"/><path d="M31 23h34M31 36h34M31 49h34M31 62h34" stroke="#d78c43"/><path d="M24 53L48 23 72 53" stroke="#c21e45" stroke-width="12" fill="none"/><path d="M24 51L48 21 72 51" stroke="#ff7584" fill="none"/><circle cx="48" cy="23" r="7" fill="#fff1b8"/></g><path d="M74 4l4 12 12 4-12 4-4 12-4-12-12-4 12-4Z" fill="#fff9b5"/>',
    espejoTV:'<g transform="rotate(23 48 48)"><rect x="40" y="52" width="16" height="40" rx="6" fill="#e14654"/><circle cx="48" cy="36" r="32" fill="#ffbf38"/><circle cx="48" cy="36" r="25" fill="#9eeaf7"/><path d="M29 48l30-30M38 55l29-29" stroke="#f7ffff" stroke-width="5"/><rect x="36" y="25" width="24" height="24" rx="5" fill="#fffad7"/><circle cx="48" cy="37" r="6" fill="#ef365c" stroke="none"/></g>',
    neonTV:'<g transform="rotate(-22 48 48)"><path d="M6 19H90V39Q74 48 90 57V77H6V57Q22 48 6 39Z" fill="#4831bd" stroke="#65ffed" stroke-width="5"/><path d="M65 23V73" stroke="#fff" stroke-dasharray="5 4"/><path d="M37 28l5 13 15 1-11 10 3 14-12-8-13 8 4-14-11-10 15-1Z" stroke="#ffd167" fill="#fff5a0"/></g>'
  };
  const es=k=>Object.hasOwn(arte,k);
  G.FZ_ICO=(k,cls='')=>es(k)?'<svg class="fz-ii '+cls+'" viewBox="0 0 96 96" stroke="#512343" stroke-linejoin="round" stroke-width="3">'+arte[k]+'</svg>':ico(k,cls);
  function registrar(k,cost,n,d){
    Object.defineProperty(I,k,{enumerable:k!=='neonTV',configurable:true,
      value:{cost,soloTienda:true,e:G.FZ_ICO(k,'sm'),get n(){return L(...n)},get d(){return L(...d)}}});
  }
  registrar('getaTV',6,['Geta de salto','Spring sandals'],
    ['Tira un dado y avanza dos casillas extra.','Roll one die and move two extra spaces.']);
  registrar('espejoTV',8,['Dado espejo','Mirror die'],
    ['Elige la cara que salga o la opuesta. Un 1 se puede convertir en 6.','Choose your roll or the opposite face. A 1 can become a 6.']);
  registrar('neonTV',0,['Billete de neón','Neon pass'],
    ['Tras tirar, elige −1, +1 o +2 pasos o conserva tu tirada.','After rolling, choose −1, +1 or +2 steps or keep your roll.']);
  function opciones(k,cara,n,factor){
    if(k==='getaTV')return [n+2];
    if(k==='espejoTV')return [n,n+(7-2*cara)*factor];
    return [n,n+1,n+2,n-1].filter(x=>x>0);
  }
  const pasosTexto=n=>n+' '+(n===1?L('paso','step'):L('pasos','steps'));
  const vivo=S=>G._fz()===S&&!S.st.dead;
  async function pasos(k,cara,n,i,A){
    const {S}=A, factor=G.FZ_PASAJES?.espejo?.(S)?2:1;
    const lista=opciones(k,cara,n,factor);
    let avance=Math.max(...lista);
    if(A.human(i)&&lista.length>1){
      const j=await A.ask('<h3>'+I[k].n+'</h3><p>'+L('Elige cuánto avanzar','Choose how far to move')+'</p>',
        lista.map(pasosTexto),[],'fz-encuentro');
      avance=lista[j]??n;
    }
    if(!vivo(S))return n;
    A.sfx.event();
    await A.banner(G.FZ_ICO(k,'sm')+'<b>'+I[k].n+'</b><small>'+pasosTexto(avance)+'</small>',1150,'gold nb');
    return avance;
  }
  function mirador(S,p,precio){
    const lleno=p.items.length>=3,final=S.round>=S.rounds,billete=!lleno&&!final;
    const motivo=final?L('Última ronda','Last round'):L('Bolsa llena','Bag full');
    const texto=billete?I.neonTV.d:motivo+L('. Tu billete vale 3 monedas extra.','. Your pass is worth 3 extra coins.');
    const cinco=L('+5 monedas','+5 coins'),premio=billete?cinco+' + '+I.neonTV.n:L('+8 monedas','+8 coins');
    return {billete,texto,
      opciones:[L('A 2 pasos del templo','2 steps from the temple')+' · '+cinco,L('Volver','Return')+' · '+premio],
      resultados:[L('Descenso al templo','Down to the temple')+' · '+cinco,premio],
      bloqueos:[false,false],auto:p.f+5>=precio?0:1};
  }
  async function premio(i,A,op,plan){
    const {S}=A,p=S.pl[i];
    if(A.miradorTV)return;
    A.miradorTV=true;
    await A.sleep(400);
    if(!vivo(S))return;
    const pase=op===1&&plan.billete&&p.items.length<3;
    const cantidad=op===1&&!pase?8:5;
    A.focus(i,6,6.5);
    A.act(p.obj,'cheer',1.65);
    const fuente=new window.THREE.Object3D();
    p.obj.getWorldPosition(fuente.position);
    fuente.position.y+=1.9;
    await A.flowF(null,i,cantidad,{src:fuente,cam:false});
    if(!vivo(S))return;
    if(pase){p.items.push('neonTV');A.hud();await A.itemFx(i,'neonTV');}
    if(!vivo(S))return;
    await A.banner('<b>'+plan.resultados[op]+'</b><small>'+(pase?I.neonTV.d:L('Fuegos de Shibuya','Shibuya fireworks'))+'</small>',pase?2450:1650,'gold');
  }
  G.FZ_REGALOS={es,opciones,pasos,mirador,premio};
})();
