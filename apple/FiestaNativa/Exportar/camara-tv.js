// Se preparan una sola vez sin avanzar el dado. Si falta elegir otra
// dirección, la marca indica el próximo cruce y los pasos restantes.
function prepararFaros(s,opt){
  const i=opt.i??s.cur??0,origen=opt.at??s.pl[i].pos;
  const lista=[{k:origen,t:window.KFJ?.en?'You':'Aquí',tipo:'aqui'}];
  const en=!!window.KFJ?.en;
  for(const o of opt.opts||[]){
    if(o.blocked||!opt.rem||!o.path?.length||!s.pts[o.land])continue;
    const pasos=opt.rem-o.path.length,letra=String(o.letter||lista.length);
    const txt=letra+' · '+(pasos>0?(en?'Fork':'Cruce')+' +'+pasos:(en?'Land':'Caes'))+
      (o.cost?' · −'+o.cost:'');
    const anterior=lista.find(x=>x.k===o.land);
    if(anterior)anterior.t+=' / '+(o.cost?letra+' −'+o.cost:letra);
    else lista.push({k:o.land,t:txt,tipo:pasos>0?'cruce':'fin'});
  }
  MP.indiceTV=-1;
  MP.faros=lista.map(f=>{
    const el=document.createElement('div');
    el.className='kt-faro kt-'+f.tipo;
    const b=document.createElement('b');b.textContent=f.t;
    el.appendChild(b);MP.box.appendChild(el);
    const pos=s.pts[f.k].clone();
    pos.y=(s.tiles?.[f.k]?.g?.position?.y??pos.y)+.36;
    return {...f,el,pos};
  });
  MP.proy=new (T().Vector3)();
  MP.medidasTV=null;
}
// Una pasada como máximo por etiqueta ya colocada. Coordenadas enteras
// para que (y - altura) no vuelva a colisionar por redondeo binario.
function huecoTV(put,x,y,w,h){
  y=Math.round(y);h=Math.ceil(h);
  for(let n=0;n<put.length;n++){
    let nuevo=y;
    for(const q of put){
      if(Math.abs(x-q.x)<(w+q.w)*.5+4&&y>q.y-q.h&&y-h<q.y)
        nuevo=Math.min(nuevo,q.y-q.h);
    }
    if(nuevo===y)break;
    y=nuevo;
  }
  put.push({x,y,w,h});
  return y;
}
function proyectarTV(s){
  if(!MP.box||!MP.faros)return;
  const cam=s.st.cam, r=s.st.r.domElement.getBoundingClientRect(), b=MP.box.getBoundingClientRect();
  const put=[],v=MP.proy,alto=b.height||innerHeight,ancho=b.width||innerWidth;
  // nTam en tvOS puede recalcular toda la distribución. Leer antes de
  // escribir y reutilizar los tamaños durante el giro y el zoom.
  if(!MP.medidasTV||MP.medidasTV.ancho!==ancho||MP.medidasTV.alto!==alto){
    const m=MP.medidasTV={ancho,alto,cajas:new Map()};
    const pie=MP.box.querySelector('.kmd-leg');
    m.reserva=(pie?.offsetHeight||84)+24;
    for(const {el} of MP.faros)m.cajas.set(el,{w:Math.max(68,el.firstChild.offsetWidth||110),h:38});
    for(const el of MP.tags)m.cajas.set(el,{w:el.offsetWidth||106,h:(el.offsetHeight||34)+6});
  }
  cam.updateMatrixWorld();
  function proyecta(el,pos,h,f){
    if(!pos){el.style.opacity='0';return;}
    v.copy(pos);v.y+=h;v.project(cam);
    if(!Number.isFinite(v.x+v.y+v.z)||v.z< -1||v.z>=1||Math.abs(v.x)>1||Math.abs(v.y)>1){
      el.style.opacity='0';return;
    }
    const x=Math.round(r.left-b.left+(1+v.x)*r.width/2),y=Math.round(r.top-b.top+(1-v.y)*r.height/2);
    const {w,h:hh}=MP.medidasTV.cajas.get(el);
    const xx=Math.max(w/2+6,Math.min(ancho-w/2-6,x));
    const base=Math.max(hh+64,Math.min(alto-MP.medidasTV.reserva,y-(f?(f.tipo==='aqui'?92:61):0)));
    const yy=huecoTV(put,xx,base,w,hh);
    if(yy<hh+59&&!f){el.style.opacity='0';return;}
    el.style.opacity='1';
    el.style.left=(f?x:xx)+'px';el.style.top=(f?y:yy)+'px';
    if(f){
      const t=el.firstChild;
      t.style.left=(xx-x)+'px';t.style.bottom=(y-Math.max(yy,hh+59))+'px';
      el.classList.toggle('kt-mira',MP.faros[MP.indiceTV]===f);
    }
  }
  for(const f of MP.faros)proyecta(f.el,f.pos,0,f);
  for(const el of MP.tags){
    const j=+el.dataset.i,p=s.pl[j];
    if(!p?.obj||j===(MP.jugadorTV??s.cur)){el.style.opacity='0';continue;}
    el.classList.toggle('sel',j===MP.sel);
    proyecta(el,p.obj.position,(p.obj.userData.h||1.3)*1.1+.6);
  }
}
function enfocarTV(j){
  const f=MP.faros[j];
  if(!f)return;
  MP.sel=-1;MP.indiceTV=j;
  goTo({at:f.pos,yaw:MP.cur.yaw,dist:Math.max(9,Math.min(14,MP.cur.dist)),tilt:1.02});
  snd('nav');
}
// Encuadra el conjunto de decisiones. El límite de alejamiento sigue siendo
// el del tablero completo. Reservar arriba el título y abajo la guía del mando.
function encuadreTV(s){
  const vista=overview(s),faros=MP.faros;
  MP.indiceTV=-1;
  if(!faros||faros.length<2)return vista;
  const a=vista.at,c=s.st.cam;
  a.copy(faros[0].pos);
  const b=a.clone();
  for(const {pos} of faros){a.min(pos);b.max(pos);}
  a.lerp(b,.5);
  vista.tilt=1.12;
  const u=Math.sin(vista.yaw),v=Math.cos(vista.yaw);
  const al=Math.sin(vista.tilt),fr=Math.cos(vista.tilt);
  const h=Math.tan(c.fov*Math.PI/360),w=h*c.aspect;
  let d=13;
  for(const {pos} of faros){
    const x=pos.x-a.x,y=pos.y-a.y,z=pos.z-a.z;
    const lado=v*x-u*z,fondo=u*x+v*z,alto=fr*y-al*fondo;
    const cerca=y*al+fr*fondo;
    d=Math.max(d,cerca+(Math.abs(lado)+1.2)/(.77*w),
      cerca+(Math.abs(alto)+.65)/((alto>0?.47:.61)*h));
  }
  vista.dist=d;
  return vista;
}
