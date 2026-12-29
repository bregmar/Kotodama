// Ginkaku-ji · La marea de plata. La máscara sigue el suelo del tablero, por
// debajo de la interfaz. No toca materiales compartidos, luces ni postproceso.
(function () {
'use strict';
const G = K.games, sesiones = new WeakMap(), tau = 2 * Math.PI;
const tonos = ['#ff7696', '#65bcff', '#ffda54', '#68e4a0'];
const joyas = ['#b2fff0', '#fff3a6', '#ffe1e5', '#abdfff'];
const suave = t => (t = Math.min(1,Math.max(0,t)), t*t*(3-2*t));
const estado = S => S.mec?.color;
function campanas(tipo, n) {
  const tono = G.FZK?.tone;
  if (!tono) return;
  const paso = [880, 1175, 988, 1319, 1568][n%5];
  const notas = tipo==='abrir' ? [1760, 1319, 1175, 880, 587] :
    tipo==='cerrar' ? [784, 1175, 1568, 1976, 2350] : [paso, paso*1.5];
  for (let j=0;j<notas.length;j++) {
    const t=j*(tipo==='pintar'?.073:.127);
    tono(notas[j], t, .52, 'sine', .043);
    tono(notas[j]*2.013, t, .26, 'sine', .012);
  }
}
function lienzo(w=1,h=w) {
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  return c.getContext('2d');
}
// Sello de acuarela con un borde difuminado. Prepararlo una vez por ciclo.
function mancha() {
  const c=lienzo(128),g=c.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'#000');g.addColorStop(.58,'#000');
  g.addColorStop(.79,'#000a');g.addColorStop(1,'#0000');
  c.fillStyle=g;c.fillRect(0,0,128,128);
  return c.canvas;
}
function marcador(S) {
  const c=estado(S), el=document.createElement('div');
  el.className='fz-tintes';
  el.style.cssText='pointer-events:none;position:absolute;left:50%;transform:translateX(-50%);'+
    'top:calc(env(safe-area-inset-top) + clamp(53px, 155px - (100vw - 700px)*2, 155px));'+
    'width:max-content;display:flex;gap:7px;align-items:center;box-shadow:0 3px 9px #14274455;'+
    'color:#fdfcff;background:linear-gradient(130deg,#142444f2,#2f2347ee);border:1.5px solid #ffe7ad;'+
    'border-radius:22px;padding:4px 11px;font-size:clamp(12px,1.1vw,15px);font-weight:900;line-height:1.2';
  const titulo=document.createElement('span');
  titulo.style.cssText='color:#ffe9b3;padding-right:3px';
  el.appendChild(titulo);
  const fichas=S.pl.map((p,i)=>{
    const item=document.createElement('span');
    item.style.cssText='display:flex;align-items:center;gap:3px';
    const gota=document.createElement('span');
    gota.style.cssText='width:.73em;height:.73em;transform:rotate(-45deg);border-radius:50% 0 50% 50%;'+
      'box-shadow:inset 1px 1px 2px #fff9;background:'+tonos[i];
    const puntos=document.createElement('span');
    item.append(gota,puntos);el.append(item);
    return puntos;
  });
  const pintar=()=>{
    titulo.textContent=c.hechas<c.meta?'Color '+c.hechas+'/'+c.meta:'¡Jardín completo!';
    fichas.forEach((f,i)=>{
      f.textContent=c.puntos[i]||0;
      f.setAttribute('aria-label',S.pl[i].name+' '+f.textContent);
    });
  };
  pintar();
  return {el,pintar};
}
function brillo(ctx,x,y,r,col) {
  ctx.fillStyle=col;
  ctx.beginPath();ctx.moveTo(x,y-r);
  ctx.quadraticCurveTo(x+r*.1,y-r*.12,x+r*.76,y);
  ctx.quadraticCurveTo(x+r*.1,y+r*.12,x,y+r);
  ctx.quadraticCurveTo(x-r*.1,y+r*.12,x-r*.76,y);
  ctx.quadraticCurveTo(x-r*.1,y-r*.12,x,y-r);
  ctx.fill();
}
// Luna de plata y estela de los cometas. El frente de luz se disuelve al
// tocar las esquinas. Durante una pisada solo aparece en la zona alcanzada.
function halo(ctx,x,y,r,k,grande,ahorro) {
  if(k<=0||k>=1||r<=0)return;
  const a=Math.sin(k*Math.PI)**.62;
  const s=Math.min(ctx.canvas.width,ctx.canvas.height)/(grande?420:580);
  ctx.save();
  ctx.globalAlpha=a;
  ctx.translate(x,y);
  ctx.rotate(k*.74);
  const grad=ctx.createRadialGradient(0,0,r*.55,0,0,r*1.14);
  grad.addColorStop(0,'#fff0');grad.addColorStop(.57,'#b3fcff37');
  grad.addColorStop(.77,'#fff7ca9a');grad.addColorStop(1,'#acebff00');
  ctx.fillStyle=grad;ctx.fillRect(-r*1.15,-r*1.15,r*2.3,r*2.3);
  for(let j=0;j<3;j++){
    ctx.lineWidth=(j===0?2.2:1)*s;
    ctx.beginPath();ctx.ellipse(0,0,r*(1+j*.046),r*(1-j*.05),j*2.27,0,tau);
    ctx.strokeStyle=j===0?'#fff9d8':'#b5f3ffab';ctx.stroke();
  }
  const n=grande?(ahorro?26:50):(ahorro?9:15);
  for(let j=0;j<n;j++) {
    const ang=j*2.4+k*.35,dist=r*(.73+.38*Math.sin(j*1.59+k));
    const px=dist*Math.cos(ang),py=dist*Math.sin(ang),size=s*(3+8*Math.sin(j*4.4+k*6)**2);
    if(j%4===0){
      ctx.strokeStyle=joyas[j%3];ctx.lineWidth=1.25*s;
      ctx.beginPath();ctx.arc(0,0,dist,ang-.2,ang);ctx.stroke();
    }
    brillo(ctx,px,py,size,joyas[j%4]);
    brillo(ctx,px,py,size*.5,'#fff');
  }
  if(grande) {
    const d=s*(27+7*Math.sin(k*Math.PI));
    ctx.rotate(-1.02);
    ctx.beginPath();ctx.arc(0,0,d,0,tau);
    ctx.fillStyle='#fff5c4';ctx.fill();
    ctx.globalCompositeOperation='destination-out';
    ctx.beginPath();ctx.arc(d*.39,-d*.15,d*.91,0,tau);ctx.fillStyle='#000';ctx.fill();
    ctx.globalCompositeOperation='source-over';brillo(ctx,d*.54,0,d*.53,'#ffed97');
  }
  ctx.restore();
}
function crear(S) {
  const {board, st}=S, c=estado(S), reducido=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const tinta=lienzo(), luz=lienzo(), marca=marcador(S), pincel=mancha();
  const css='position:absolute;pointer-events:none;inset:0;width:100%;height:100%';
  // Saturación de un gris = cero. Dejar ver el tablero original por las
  // zonas transparentes evita una segunda escena o una lectura de la GPU.
  tinta.canvas.style.cssText=css+';mix-blend-mode:saturation';
  luz.canvas.style.cssText=css;
  st.host.append(tinta.canvas,luz.canvas,marca.el);
  const v=new THREE.Vector3(), previa=board.onAfterRender, anterior=new Float32Array(16);
  const u={c,marca,reducido,efecto:null,sucio:true};
  const cv=st.r.domElement;
  let w,h,W,H,zoom,aspecto,ahorro,visible=true;
  function dimension() {
    if (w===cv.width&&h===cv.height&&zoom===st.cam.zoom&&aspecto===st.cam.aspect&&ahorro===st.ahorro) return;
    ahorro=st.ahorro;w=cv.width; h=cv.height;zoom=st.cam.zoom;aspecto=st.cam.aspect;
    const escala=Math.min(1,(st.ahorro?600:1100)/Math.max(1,w,h));
    W=luz.canvas.width=Math.max(1,Math.round(w*escala));
    H=luz.canvas.height=Math.max(1,Math.round(h*escala));
    tinta.canvas.width=Math.ceil(W*.33);tinta.canvas.height=Math.ceil(H*.33);
    tinta.setTransform(tinta.canvas.width/W,0,0,tinta.canvas.height/H,0,0);
    u.sucio=true;
  }
  function proyectar(p,y) {
    v.set(p.x,y,p.z).applyMatrix4(st.cam.matrixWorldInverse);
    if(v.z>=-.25)return false;
    const escala=H*st.cam.projectionMatrix.elements[5]*.5/-v.z;
    v.applyMatrix4(st.cam.projectionMatrix);
    v.set((v.x+1)*W*.5,(1-v.y)*H*.5,escala);
    return true;
  }
  function dibujar() {
    dimension();
    const e=u.efecto,plano=st.cam.matrixWorld.elements;
    if(!e&&!u.sucio&&!anterior.some((n,j)=>Math.abs(n-plano[j])>.00001))return;
    anterior.set(plano);u.sucio=false;
    tinta.clearRect(0,0,W,H);luz.clearRect(0,0,W,H);
    tinta.globalCompositeOperation='source-over';
    tinta.fillStyle='#888';tinta.globalAlpha=1;
    if(e?.tipo==='abrir'){
      const r=Math.hypot(W,H)*.66*suave(e.k);
      if(reducido){tinta.globalAlpha=e.k;tinta.fillRect(0,0,W,H);return;}
      const g=tinta.createRadialGradient(W/2,H/2,r*.8,W/2,H/2,r+1);
      g.addColorStop(0,'#888');g.addColorStop(1,'#8880');tinta.fillStyle=g;
      tinta.fillRect(0,0,W,H);
      halo(luz,W/2,H/2,r*.9,e.k,true,st.ahorro);
      return;
    }
    tinta.fillRect(0,0,W,H);
    tinta.globalCompositeOperation='destination-out';
    const inclina=Math.max(.4,Math.abs(plano[9]));
    // También sellar el lugar real de cada casilla del tramo, incluso en
    // curvas. La pincelada abarca el suelo y la altura de las fichas.
    for(let a=0;a<S.nodes.length;a++) {
      const j=c.indice[a],z=c.zonas[j],p=S.nodes[a];
      if(!z?.pintada||!proyectar(p,1.1))continue;
      const nueva=e?.indices?.includes(j);
      const escala=nueva?suave(e.k):1;
      const rx=v.z*(z.radio*.82)*escala, ry=rx*(.34+inclina*.75);
      if(rx<.1||v.x<-rx||v.x>W+rx||v.y<-ry||v.y>H+ry)continue;
      tinta.drawImage(pincel,v.x-rx,v.y-ry,2*rx,2*ry);
    }
    if(e?.tipo==='pintar'&&!reducido) {
      for(const j of e.indices) {
        const z=c.zonas[j],p=e.indices.length===1?S.nodes[S.pl[e.i].pos]:z;
        if(!z||!proyectar(p||z,.85))continue;
        const r=Math.min(v.z*z.radio,Math.min(W,H)*.46)*(.1+e.k*.87);
        halo(luz,v.x,v.y,r,e.k,false,st.ahorro);
      }
    }
    if(e?.tipo==='cerrar'){
      const r=Math.hypot(W,H)*.68*suave(e.k);
      if(reducido){tinta.globalAlpha=e.k;tinta.fillRect(0,0,W,H);return;}
      if(r>0)tinta.drawImage(pincel,W/2-r*1.4,H/2-r*1.4,r*2.8,r*2.8);
      halo(luz,W/2,H/2,r,e.k,true,st.ahorro);
    }
  }
  function ver() {
    const mostrar=st.s===board&&!G.FZ_CURM&&!st.render2&&!st.dead;
    if(mostrar===visible)return;
    visible=mostrar;u.sucio=true;
    for(const el of [tinta.canvas,luz.canvas,marca.el])el.style.visibility=mostrar?'':'hidden';
  }
  // Three llama después de actualizar las matrices, también con ahorro.
  function cuadro(r,s,cam) {
    previa?.call(this,r,s,cam);
    if(visible&&cam===st.cam){
      // Un lienzo descartado por Safari no debe impedir el render 3D.
      try {dibujar();} catch(err){soltar(st);console.warn('Marea de plata',err);}
    }
  }
  board.onAfterRender=cuadro;
  st.upd.push(ver);
  u.soltar=()=>{
    if(board.onAfterRender===cuadro)board.onAfterRender=previa;
    const j=st.upd.indexOf(ver);if(j>=0)st.upd.splice(j,1);
    for(const el of [tinta.canvas,luz.canvas,pincel]){el.remove();el.width=el.height=1;}
    marca.el.remove();
  };
  sesiones.set(st,u);
  ver();
  return u;
}
function soltar(st) {
  sesiones.get(st)?.soltar();
  sesiones.delete(st);
}
function restaurar(S) {
  const {st}=S,c=estado(S);
  if(!c?.activo||st.dead){soltar(st);return;}
  let u=sesiones.get(st);
  if(u?.c!==c){soltar(st);u=crear(S);}
  u.sucio=true;u.marca.pintar();
  return u;
}
async function animar(S,i,tipo,indices) {
  const {st}=S,u=tipo==='cerrar'?sesiones.get(st):restaurar(S);
  if(!u||st.dead)return;
  const e=u.efecto={tipo,i,indices,k:0};
  try {
    campanas(tipo,u.c.hechas);
    const ms=tipo==='abrir'?1520:tipo==='cerrar'?1080:indices.length>1?535:340;
    await st.tween(u.reducido?Math.min(230,ms):ms,(_,k)=>{e.k=k;});
  } finally {
    if(u.efecto===e){
      u.efecto=null;u.sucio=true;
      if(tipo==='cerrar'&&sesiones.get(st)===u)soltar(st);
    }
  }
}
G.FZ_PIGMENTO={
  abrir:(A,i)=>animar(A.S,i,'abrir'),
  pintar:(A,i,indices)=>animar(A.S,i,'pintar',indices),
  cerrar:(A,i)=>animar(A.S,i,'cerrar'),
  restaurar,soltar
};
})();
