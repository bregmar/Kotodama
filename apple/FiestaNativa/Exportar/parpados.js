// El ojo sonriente ya está modelado. Se abre desde esa curva, sin pintar
// la piel. La línea del modelo es la pestaña superior y reaparece al cerrar.
function monjeTV(g,pj,j,u){
  const oro=pj==='buda',v=1-u;
  if(v<=.045)return;
  g.save();
  g.globalAlpha*=Math.min(1,v*3.8);
  if(j)g.scale(-1,1);
  if(!oro&&j)g.scale(.72,1);
  g.translate(oro?0:-.04,oro?-.25:-.07);
  const r=oro?.77:.88;
  g.beginPath();g.moveTo(-r,0);
  g.bezierCurveTo(-.52,-.18-.39*v,.43,-.55-.32*v,r,.29);
  g.bezierCurveTo(.43,1.53*v-.55,-.52,1.28*v-.18,-r,0);
  g.closePath();pinta(g,oro?'#f8cb7e':'#ffe7ca',oro?'#643006':'#512535',.08);
  g.clip();
  const ir=g.createLinearGradient(0,-.1,0,.72);
  ir.addColorStop(0,'#20131e');ir.addColorStop(.55,'#49242a');ir.addColorStop(1,oro?'#e69026':'#9c5542');
  oval(g,.09,.12,.57,.71,ir,'#2e1823',.08);
  oval(g,.09,.07,.37,.50,'#1c1220');
  oval(g,j?.27:-.095,-.015,.124,.154,'#fff9ea');
  oval(g,j?-.10:.29,.42,.067,.061,'#ffc980');
  g.restore();
}
// Sombra del párpado y borde de la mejilla en ambas mitades de la cara.
// Los tonos vienen de los retratos cuadrados de Fiesta, con luz lateral.
const tonosTV={
  neko:['e8d3b8','e6ba93','393339','51484b'], kappa:['acda7a','98c570','89b674','7eac71'],
  kitsune:['eee0ce','ebd8c4','bbb3b9','c8bebf'], kodama:['f0dcc1','e3c0aa','c4b7b2','cfb8af'],
  ryu:['b2d59c','a9d296','92b799','89ae8e'], komaa:['dfe3c6','e7ebcf','c1c8b2','cfd3c2'],
  komaun:['e9d6c8','ead1bd','b3adb3','c5b9b8'], tengu:['eaddd0','c4b3ae','9e9da9','a4a3b5'],
  inoshishi:['a25a3a','b76b4b','915443','884f40'], zumian:['ffb281','ffa36d','f3ac82','eeb290'],
  raijin:['bedce0','b6d0d9','8eabc4','90a8c2'], geisha:['ffd4af','ffb492','e2c3ae','e9ad9c'],
  fenix:['f57054','fb634c','ef704c','eb5d4f'], grulla:['decaba','cabcb8','b7b0b4','b3acb5'],
  tanuki:['302425','3e2c2a','302325','34272b'], samurai:['ffd2ac','ffa382','f2c8ae','ecae9b'],
  hakuryu:['ffe6ae','fff2d1','ffecbe','f3e6d0']
};
function parpadoTV(g,pj,j,u){
  if(pj==='buda'||pj==='monje'){monjeTV(g,pj,j,u);return}
  if(!u)return;
  const tonos=tonosTV[pj]||tonosTV.kodama;
  const osc=pj==='tanuki'||pj==='neko'&&j||pj==='inoshishi';
  const color='#'+tonos[j*2],borde='#'+tonos[j*2+1];
  const pluma=pj==='geisha'||pj==='fenix'||pj==='samurai';
  const radio=pluma?1.52:1.43;
  if(pj==='kodama')g.scale(.98,1.03);
  if(pj==='inoshishi')g.scale(.95,1.03);
  if(pluma)g.scale(1.10,1.06);
  const piel=g.createRadialGradient(0,0,0,0,0,radio);
  piel.addColorStop(0,color);piel.addColorStop(.64,color);piel.addColorStop(.764,borde);
  piel.addColorStop(1,borde+'00');
  // Ambos pliegues convergen sobre la misma curva, con extremos finos.
  const y=.12-(1-u)*1.56,inf=.12+(1-u)*1.60,arco=.32*u;
  const inclina=j?-.065:.065;
  g.rotate(inclina);
  g.beginPath();g.moveTo(-1.6,-1.6);g.lineTo(-1.6,y+.33);
  g.quadraticCurveTo(0,y-.33-2*arco,1.6,y+.33);g.lineTo(1.6,-1.6);
  g.moveTo(-1.6,1.6);g.lineTo(-1.6,inf+.25);
  g.quadraticCurveTo(0,inf-.33-2*arco,1.6,inf+.25);g.lineTo(1.6,1.6);
  pinta(g,piel);
  g.globalAlpha*=Math.min(1,u*2);
  const t=.87,alza=arco-.11;
  g.beginPath();g.moveTo(-t,y+.09);
  g.bezierCurveTo(-.49,y-alza-.35,.42,y-alza-.36,t,y+.09);
  g.bezierCurveTo(.31,y-alza-.05,-.29,y-alza-.05,-t,y+.09);
  pinta(g,osc?'#1a101e':'#332031',osc?'#e4a05a':null,.045);
  if(pluma){
    const l=j?1:-1;
    g.beginPath();g.moveTo(l*.45,y-.14);g.quadraticCurveTo(l*.84,y+.02,l*1.02,y-.16);
    g.quadraticCurveTo(l*.91,y+.17,l*.63,y+.03);pinta(g,'#332031');
  }
}
function ritmoTV(t,d){
  if(t<=0||t>=d)return 0;
  const v=Math.min(1,t/.060,(d-t)/.100);
  return v*v*(3-2*v);
}
