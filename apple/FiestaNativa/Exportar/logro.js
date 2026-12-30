// El sello del monje es la meta de la Fiesta: al ganarlo, el jugador sube en una columna de luz,
// el gran sello de oro cae sobre el escenario y todos lo celebran. Se puede saltar.
G.FZ_LOGRO=async(i,{act,focus,hud,cpu,quieto})=>{
  const S=G._fz?.(),st=S?.st,p=S?.pl[i],o=p?.obj,TH=window.THREE;if(!o||!TH||localStorage.kCine==='0')return;
  const E=(a,b)=>window.KFJ&&KFJ.en?b:a,B=G.FZ_BOARDS[S.bi],F=G.FZ_FINAL?.snd||{},ov=document.getElementById('fzov');
  const L=x=>Math.max(0,Math.min(1,x)),sale=x=>1-(1-L(x))**3,rebota=x=>{x=L(x);const c=2.2;return 1+(c+1)*(x-1)**3+c*(x-1)**2;};
  const base=o.position.clone(),giro0=o.rotation.y,cosas=[],tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new TH.CanvasTexture(c);t.colorSpace=TH.SRGBColorSpace||'srgb';return t;};
  const pon=m=>{m.frustumCulled=false;st.s.add(m);cosas.push(m);return m;};
  // Rayos que giran detrás del jugador.
  const rayos=pon(new TH.Sprite(new TH.SpriteMaterial({map:tex(256,256,(g,W)=>{const R=W/2;g.fillStyle='#000';g.fillRect(0,0,W,W);g.translate(R,R);for(let k=0;k<16;k++){g.rotate(Math.PI/8);const q=g.createLinearGradient(0,0,0,-R);q.addColorStop(0,'#fff0aa');q.addColorStop(1,'#000');g.fillStyle=q;g.beginPath();g.moveTo(-3,0);g.lineTo(3,0);g.lineTo(k%2?15:24,-R);g.lineTo(k%2?-15:-24,-R);g.fill();}}),transparent:true,depthWrite:false,blending:TH.AdditiveBlending,opacity:0})));
  // Columna de luz y ondas en el suelo.
  const columna=pon(new TH.Mesh(new TH.CylinderGeometry(1.05,1.35,9,28,1,true),new TH.MeshBasicMaterial({map:tex(8,128,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#000');q.addColorStop(.6,'#4a3c18');q.addColorStop(1,'#a89058');g.fillStyle=q;g.fillRect(0,0,w,h);}),transparent:true,depthWrite:false,side:TH.DoubleSide,blending:TH.AdditiveBlending,opacity:0})));
  columna.position.copy(base).setY(base.y+4.5);
  const aros=[0,1,2].map(()=>{const m=pon(new TH.Mesh(new TH.TorusGeometry(1,.07,8,48),new TH.MeshBasicMaterial({color:0xffd75a,transparent:true,depthWrite:false,opacity:0})));m.rotation.x=-Math.PI/2;m.position.copy(base).setY(base.y+.12);return m;});
  // El gran sello: moneda de oro con el nombre del templo en tinta roja.
  const cara=tex(512,512,(g,W)=>{const R=W/2,q=g.createRadialGradient(R*.7,R*.6,10,R,R,R);q.addColorStop(0,'#fffbe9');q.addColorStop(1,'#f4dfae');g.fillStyle=q;g.fillRect(0,0,W,W);g.strokeStyle='#c8202b';g.lineWidth=15;g.beginPath();g.arc(R,R,R*.8,0,7);g.stroke();g.lineWidth=5;g.beginPath();g.arc(R,R,R*.7,0,7);g.stroke();
    const s=[...String(B.kanji||'印')].slice(0,4),n=s.length,z=n<2?290:n<3?165:138;g.fillStyle='#c8202b';g.font='900 '+z+'px "Yuji Syuku","Hiragino Mincho ProN",serif';g.textAlign='center';g.textBaseline='middle';
    s.forEach((c,k)=>g.fillText(c,n<4?R:R+(k<2?1:-1)*z*.52,n<4?R+(k-(n-1)/2)*z*(n===3?.86:1):R+(k%2?.52:-.52)*z));});
  const oro=new TH.MeshStandardMaterial({color:0xffc53a,metalness:.55,roughness:.28,emissive:0x9a5a00,emissiveIntensity:.45}),papel=new TH.MeshBasicMaterial({map:cara});
  const sello=new TH.Group(),canto=new TH.Mesh(new TH.CylinderGeometry(1.32,1.32,.26,44),oro),disco=new TH.Mesh(new TH.CircleGeometry(1.13,44),papel);
  canto.rotation.x=Math.PI/2;disco.position.z=.135;sello.add(canto,disco);sello.visible=false;pon(sello);
  const vecinos=S.pl.filter((q,k)=>k!==i&&q.obj?.visible&&q.obj.position.distanceTo(base)<3.2).map(q=>q.obj);vecinos.forEach(q=>q.visible=false);
  const el=document.createElement('div');el.className='fz-logro';
  const esc=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),max=Math.max(...S.pl.map(q=>q.lan||0)),lider=p.lan>=max,solo=lider&&S.pl.filter(q=>(q.lan||0)===max).length===1;
  const cuenta=S.pl.map((q,k)=>`<li class="${k===i?'yo':''}"><img src="${G._fzImg?.(q.c)||''}" alt=""><b>${q.lan||0}</b></li>`).join('');
  el.innerHTML=`<h1><span>${E('¡Sello','Temple')}</span> <span>${E('del templo!','seal!')}</span></h1><p><b>${esc(p.name)}</b> ${solo?E('va en primer lugar','takes the lead'):lider?E('empata en primer lugar','ties for first place'):p.lan===1?E('tiene su primer sello','has the first seal'):E('ya tiene '+p.lan+' sellos','now has '+p.lan+' seals')}</p><ul>${cuenta}</ul><small>${E('Gana la Fiesta quien junte más sellos','Whoever collects the most seals wins the Fiesta')}</small><button type="button" class="btn fz-cskip">${E('Saltar','Skip')}</button>`;
  let fin=false,salta;const cierre=new Promise(r=>salta=()=>{fin=true;r();});
  el.querySelector('button').onclick=e=>{e.stopPropagation();salta();};
  const vivo=()=>!fin&&!st.dead&&G._fz()===S,antes=st.finGoshuin;
  const paso=(ms,f)=>vivo()?Promise.race([cierre,st.tween(ms*(cpu?.62:1),k=>{if(vivo())f(k);},k=>k)]):null;
  const mira=(d,h,lado=0,y=1.2)=>st.look(base.clone().setY(base.y+y),d,h,lado,true);
  let t=0;const luz=(k,r)=>{t+=.013;rayos.material.rotation=t;rayos.material.opacity=k*.5;rayos.scale.setScalar(r);columna.material.opacity=k*.22;};
  const chispas=(y,n)=>st.burstSimple?.(base.clone().setY(base.y+y),[0xffe27a,0xfff6d0,0xffa63d],n,{spd:4.6,size:.42,life:900,g:5});
  try{
    st.finGoshuin=salta;ov.appendChild(el);
    mira(6.6,2.6);const frente=Math.atan2(st.camT.x-base.x,st.camT.z-base.z);let d=frente-giro0;d=Math.atan2(Math.sin(d),Math.cos(d));
    F.roll?.(1.5);
    // 1. Todo se oscurece y el jugador se vuelve hacia la cámara.
    await paso(650,k=>{el.style.setProperty('--sombra',sale(k));o.rotation.y=giro0+d*sale(k);rayos.position.copy(base).setY(base.y+1.4);luz(k*.4,3+2*k);aros[0].scale.setScalar(.2+1.2*sale(k));aros[0].material.opacity=k;});
    // 2. Sube girando dentro de la luz.
    F.rise?.(1.1);act(o,'cheer',1.4);chispas(.6,quieto?6:16);
    await paso(1250,k=>{const s=k*k*(3-2*k);o.position.y=base.y+1.5*s;if(!quieto)o.rotation.y=frente+Math.PI*4*s;rayos.position.y=base.y+1.4+1.4*s;luz(.4+.6*k,5+3*k);aros.forEach((a,j)=>{const u=(k*2+j/3)%1;a.position.y=base.y+.1+2.6*u;a.scale.setScalar(1.35-.4*u);a.material.opacity=1-u;});});
    if(!vivo())return;
    // 3. Cae el gran sello y todo retumba.
    sello.visible=true;const atras=new TH.Vector3(Math.sin(frente),0,Math.cos(frente)),alto=base.y+2.95;sello.rotation.y=frente;F.whoosh?.();
    const lugar=(y,z)=>sello.position.copy(base).addScaledVector(atras,z).setY(y);
    await paso(330,k=>{const s=k*k;lugar(alto+5*(1-s),-.55);sello.scale.setScalar(2.1-1.3*s);o.rotation.y=frente;luz(1,8);});
    if(!vivo())return;
    F.taiko?.(0,1.1);F.gong?.(0,1);F.stamp?.();F.fanfare?.(.18);K.VOZ?.pl?.(p,'festeja');el.classList.add('golpe');hud?.();
    st.confetti?.(base.clone().setY(base.y+3.4),quieto?24:80);chispas(3.4,quieto?8:26);act(o,'banzai',2.4);
    S.pl.forEach((q,k)=>{if(k!==i&&q.obj?.visible)act(q.obj,'cheer',2);});if(S.monk?.userData.pj)act(S.monk.userData.pj,'cheer',2);
    // 4. Baja, festeja y la cámara da media vuelta lenta con fuegos artificiales.
    let sig=.18;
    await paso(cpu?2600:3900,k=>{
      const baja=L(k*7),bote=k<.35?Math.abs(Math.sin(k*18))*.1*(1-k/.35):0;o.position.y=base.y+1.5*(1-baja*baja);
      lugar(alto+bote+Math.sin(k*9)*.05,-.55);sello.scale.setScalar((.8*rebota(.55+k*6)));sello.rotation.y=frente+(quieto?0:Math.sin(k*7)*.32);
      if(!quieto)mira(7.4-.5*k,1.9,Math.sin((k-.1)*3.1)*1.6,1.95);rayos.position.y=base.y+2.6;luz(1-.35*k,8);
      aros.forEach((a,j)=>{const u=L(k*3.2-j*.22);a.position.y=base.y+.1;a.scale.setScalar(.4+5*sale(u));a.material.opacity=u?1-u:0;});
      if(!quieto&&k>sig&&k<.85){sig+=.17;const a=Math.random()*6.3;st.burstSimple?.(base.clone().add(new TH.Vector3(Math.sin(a)*3,4.2+Math.random()*1.4,Math.cos(a)*3)),[[0xff5a77,0xffd257],[0x55e6ff,0xffffff],[0x9dff8a,0xffe27a]][Math.floor(Math.random()*3)],14,{spd:5,size:.5,life:900,g:3});F.chime?.();}
    });
    await paso(260,k=>{el.style.opacity=1-k;});
  }finally{
    if(st.finGoshuin===salta){if(antes)st.finGoshuin=antes;else delete st.finGoshuin;}
    el.remove();vecinos.forEach(q=>q.visible=true);o.position.copy(base);
    for(const m of cosas){st.s.remove(m);m.traverse?.(x=>{x.geometry?.dispose?.();const q=x.material;if(q){q.map&&q.map!==st.glow&&q.map.dispose();q.dispose();}});}
  }
};
