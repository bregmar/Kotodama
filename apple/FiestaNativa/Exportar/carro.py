"""Paradas y recorrido del jinrikisha en la edición de salón."""
from pathlib import Path
import sys
p=Path(sys.argv[1])/'fiesta-mecanica.js'
s=p.read_text()
a=s.index('MEC.defs.sensoji =')
b=s.index('    st.upd.push',a)
s=s[:a]+"""// La ladera sin aplanar y el suelo de paso no siempre coinciden.
// Medir ambas ruedas y los dos pies sobre la superficie terminada.
function paradaTV(S,at){
  const n=S.nodes[at],m=S.nodes[n.nx[0]],ang=Math.atan2(m.x-n.x,m.z-n.z);
  const piso=(x,z)=>S.scn?.ground?.(x,z)??gH(S,x,z);
  let mejor=null;
  for(const signo of [1,-1])for(const lado of [1,-1])for(const d of [2.42,3.05,3.82]){
    const ry=ang+(signo<0?Math.PI:0),u=Math.sin(ry),v=Math.cos(ry);
    const x=n.x+v*lado*d-u*1.12,z=n.z-u*lado*d-v*1.12;
    const partes=[[-.684,0],[.684,0],[-.18,2.375],[.18,2.375],[0,1.2]];
    const alturas=partes.map(([a,b])=>piso(x+a*v+b*u,z-a*u+b*v));
    const lo=Math.min(...alturas),hi=Math.max(...alturas);
    if(lo<(S.scn?.def?.wl??-.5)+.08||hi-lo>.49||partes.some(([a,b])=>!free(S,x+a*v+b*u,z-a*u+b*v,1.47,1.11)))continue;
    const peso=12*(hi-lo)+Math.abs((n.y||0)-alturas[0])+.26*d+.07*(z-n.z)+(signo<0?.12:0);
    if(!mejor||peso<mejor.peso){
      const suelo=(alturas[0]+alturas[1])*.5+.043;
      mejor={peso,ry,p:V3(x,suelo,z),pie:((alturas[2]+alturas[3])*.5-suelo)/.95,
        inclinacion:Math.atan2(alturas[1]-alturas[0],1.368)};
    }
  }
  return mejor;
}
MEC.defs.sensoji = {
  names: { rick: 'Jinrikisha' },
  setup(st,S) {
    const X=S.mecX, sitios=new Map(); X.rk=[];
    const test=at=>{if(!sitios.has(at))sitios.set(at,paradaTV(S,at));return !!sitios.get(at)};
    for(const at of spread(S,2,{gap:8,test})){
      const {p,ry,pie,inclinacion}=sitios.get(at),r=rickshaw();
      markTile(S,at,'rick',0xd7261e,rickTile());
      r.position.copy(p);r.rotation.set(0,ry,inclinacion,'YXZ');r.scale.setScalar(.95);
      r.userData.pl.position.y=pie;r.userData.pl.rotation.z=-inclinacion;
      st.s.add(r);X.rk.push({at,g:r,home:p.clone(),ry,pie,inclinacion});
    }
"""+s[b:]
def cambia(antes,ahora):
    global s
    assert s.count(antes)==1,antes
    s=s.replace(antes,ahora)
cambia("g.rotation.y = lerp(R.ry, ry0, k); U.pl.userData.run(k * 20, 1);",
 """g.rotation.y=R.ry+Math.atan2(Math.sin(ry0-R.ry),Math.cos(ry0-R.ry))*k;
      g.rotation.z=R.inclinacion*(1-k);U.pl.rotation.z=-g.rotation.z;
      U.pl.position.y=R.pie*(1-k);U.pl.userData.run(k*11,1);""")
cambia("await st.tween(380, (q) => { g.position.lerpVectors(a, b, q); g.rotation.y = r0 + dr * Math.min(1, q * 3); ph += .55; U.pl.userData.run(ph, 1); U.W.forEach(w => w.rotation.x -= .32);",
 """const tramo=a.distanceTo(b),tiempo=Math.min(970,Math.max(660,165*tramo));
      let previo=0;
      await st.tween(tiempo, (q) => {
        const avance=tramo*(q-previo);previo=q;
        g.position.lerpVectors(a,b,q);g.rotation.y=r0+dr*ease(Math.min(1,q*1.85));
        ph+=avance*2.65;U.pl.userData.run(ph,1);
        U.W.forEach(w=>w.rotation.x-=avance/(.845*.95));""")
cambia('g.position.copy(R.home); g.rotation.y = R.ry;',
 """g.position.copy(R.home);g.rotation.y=R.ry;g.rotation.z=R.inclinacion;
    U.pl.rotation.z=-R.inclinacion;U.pl.position.y=R.pie;""")
cambia("U.pl.userData.run(0, 0); A.act(o, 'cheer', 1.4);","U.pl.userData.run(0, 0); await A.sleep(430); A.act(o, 'cheer', 1.4);")
# El extremo delantero bajaba en el diseño pero subía en la malla.
cambia("sh.rotation.x = Math.PI / 2 - .2; sh.position.set(x * .45, .82, 1.6);",
       "sh.rotation.x = Math.PI / 2 + .2; sh.position.set(x * .45, .82, 1.6);")
cambia('const {p,ry,pie,inclinacion}=sitios.get(at),r=rickshaw();',"""const {p,ry,pie,inclinacion}=sitios.get(at),r=rickshaw();
      const TH=T(), sombra=new TH.MeshBasicMaterial({color:0x352040,opacity:.27,transparent:true,depthWrite:false,map:st.glow});
      const apoyo=(padre,x,y,w,h)=>{
        const o=new TH.Mesh(new TH.PlaneGeometry(w,h),sombra);
        o.rotation.x=-Math.PI/2;o.position.set(x,y,0);padre.add(o);
      };
      apoyo(r.userData.pl,0,.053,1.56,1.2);
      for(const lado of [-1,1])apoyo(r,.72*lado,-.004,.56,1.59);""")
p.write_text(s)
