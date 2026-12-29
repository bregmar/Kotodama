// El segundo paisaje de cada tablero. No hay texturas externas, luces nuevas ni
// temporizadores sueltos. Cada pieza pertenece al escenario que la creó.
(function () {
'use strict';
const G = K.games, T = () => window.THREE, B = () => G.FZ_FX2.B();
const pi = Math.PI, oro = 0xffbe45, marfil = 0xfff6ce, laca = 0xab231f, tinta = 0x311e38;
const mezcla = (a, b, k) => a + (b - a) * k;
const suave = (a, b, x) => {
  const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const pieza = (b, brillo = .14) => b.mesh({cast: false, m: {
  emissive: 0xffab55, emissiveIntensity: brillo, roughness: .58
}});
// En las caras y las escamas conservamos las normales suaves de los
// elipsoides. El resto de la misma malla conserva aristas de papel doblado.
function figura() {
  const b=B(), esferas=[];
  return {
    seg(...args) { b.seg(...args); return this; },
    add(tipo,...args) {
      if(tipo==='sph')esferas.push(args);
      else b.add(tipo,...args);
      return this;
    },
    mesh(opt) {
      if(!esferas.length)return b.mesh(opt);
      const TH=T(), molde=new TH.SphereGeometry(.5,12,9).toNonIndexed();
      for(const args of esferas)b.add(molde,...args);
      const m=b.mesh(opt), n=m.geometry.attributes.normal, origen=molde.attributes.normal;
      const o=new TH.Object3D(), v=new TH.Vector3(), inv=new TH.Matrix4();
      let j=n.count-esferas.length*origen.count;
      for(const [,,,sx,sy,sz,,ry=0,rx=0,rz=0] of esferas) {
        o.rotation.set(rx,ry,rz,'YXZ');
        o.scale.set(sx,sy,sz);
        o.updateMatrix();
        inv.copy(o.matrix).invert().transpose();
        for(let i=0;i<origen.count;i++) {
          v.fromBufferAttribute(origen,i).transformDirection(inv);
          n.setXYZ(j++,v.x,v.y,v.z);
        }
      }
      m.material.flatShading=false;
      return m;
    }
  };
}
// Un escenario, una paleta de luz, una leyenda. Las leyendas son encuentros
// ficticios inspirados en el folclore japonés, sin recompensas de economía.
const fiestas = {
  sensoji:   ['El desfile de las linternas', 'El gato de las dos colas', 'Nekomata guarda una llama en cada pata.', 0xffb496, 0xfd6b4e, 0x853a79],
  chureito:  ['La primavera del Fuji', 'El guardián de la montaña', 'El abanico de Tengu despierta los cerezos.', 0xffdeeb, 0xff86be, 0x7174c8],
  katsuoji:  ['La danza de los darumas', 'Un paraguas con un solo ojo', 'Kasa-obake salta entre los deseos.', 0xffc681, 0xff512e, 0xb4433d],
  kinkakuji: ['El paso de las carpas', 'El dragón de la marea', 'Ryūjin devuelve una perla al lago.', 0xffae73, 0xffb232, 0x303682],
  ginkakuji: ['El espejo de luna', 'El conejo de la luna', 'Tsuki no Usagi prepara mochi entre las nubes.', 0xb1d7ff, 0xaefbff, 0x454499],
  yasaka:    ['El baile de los abanicos', 'El trueno de verano', 'Raijū viaja de tambor en tambor.', 0xffc4aa, 0xff8a40, 0x703fd3],
  nara:      ['El arco de glicinas', 'El mensajero de los dioses', 'Un ciervo blanco inclina la cabeza.', 0xffdfac, 0xd79cff, 0x527f87],
  shibuya:   ['La constelación de neón', 'La última luz de la ciudad', 'Kitsune cruza entre letreros con sus tres colas.', 0xbfbaff, 0x51fafd, 0x7034d4],
  kasuga:    ['El sendero de las luciérnagas', 'La voz del bosque', 'Un kodama responde desde los cedros.', 0xffdfa1, 0xe2ff78, 0x1a8e92],
  zojoji:    ['El viento de los molinillos', 'El ave del amanecer', 'Hōō dibuja el sol con sus alas.', 0xffb497, 0xffdd71, 0xb25596]
};

function farol(b, x, y, z, r, c) {
  b.add('sph', x,y,z, r,r*1.21,r,c);
  for (const d of [-1,1]) {
    b.add('cyl', x,y+d*.56*r,z, r*.68,r*.13,r*.68,tinta);
    b.add('cyl', x,y+d*.44*r,z, r*.76,r*.07,r*.76,oro);
  }
  b.add('cyl6', x,y-.79*r,z, .12*r,.36*r,.12*r,laca);
  b.add('ico', x,y-.67*r,z, .2*r,.19*r,.2*r,oro);
}
function flor(b,x,y,z,r,c,n=5) {
  for (let i=0;i<n;i++) {
    const a = pi*2*i/n;
    b.add('ico', x+Math.sin(a)*r*.27,y+Math.cos(a)*r*.27,z, .45*r,.65*r,.25*r,c,0,0,-a);
  }
  b.add('cyl6', x,y,z+r*.1, r*.28,r*.18,r*.28,oro,0,pi/2);
}
function daruma(b,x,y,r) {
  b.add('sph',x,y,0,r,r,r,0xed3a26);
  b.add('sph',x,y+r*.07,r*.26,.81*r,.61*r,.55*r,marfil);
  for(const d of [-1,1]) {
    b.add('cyl6',x+d*r*.155,y+r*.085,r*.51,.125*r,.055*r,.125*r,tinta,0,pi/2);
    b.add('box',x+d*r*.16,y+r*.19,r*.5,.2*r,.051*r,.05*r,tinta,0,0,d*.24);
    b.add('box',x+d*r*.11,y-r*.072,r*.51,.21*r,.048*r,.05*r,tinta,0,0,-d*.31);
    b.add('box',x+d*r*.16,y-r*.31,r*.355,.054*r,.14*r,.056*r,oro,0,0,-d*.25);
  }
}
function abanico(b,x,y,r,base,c) {
  for(let i=-4;i<=4;i++) {
    const a=base+i*.218;
    const p=(t)=>[x+t*r*Math.sin(a),y+t*r*Math.cos(a),i*.013];
    b.add('box', ...p(.69),r*.226,r*.635,.09,i%2?marfil:c,0,0,-a);
    b.add('box', ...p(.975),r*.226,r*.075,.12,oro,0,0,-a);
    b.seg(p(0),p(.57),.05,.045,0xbc6333);
  }
}
// Dos mallas combinadas por escena. El movimiento relativo es distinto en
// cada tablero y durante el saludo se abre un hueco central para el espíritu.
function altar(id,c) {
  const base=B(), rueda=B(), TH=T(), raiz=new TH.Group();
  let mover;
  switch (id) {
    case 'sensoji':
      for (let i=-3;i<=3;i++) {
        const x=i*.87,y=1.25+x*x*.129;
        if(i<3)base.seg([x,y,0],[x+.87,1.25+(x+.87)**2*.129,0],.034,.034,tinta);
        farol(rueda,x,y-.57,0,i===0?1.14:.7,i%2?marfil:c);
      }
      mover=(g,t)=>{g.rotation.x=.16*Math.sin(t*1.9); g.rotation.z=.05*Math.sin(t);};
      break;
    case 'chureito':
    case 'nara': {
      const wisteria=id==='nara';
      for(const d of [-1,1]) {
        const ramas=[[1.95,-1.24],[2.35,.26],[1.81,1.18],[.74,1.74],[.06,1.84]];
        for(let i=1;i<ramas.length;i++) {
          const [x,y]=ramas[i], [a,b]=ramas[i-1];
          base.seg([a*d,b,0],[x*d,y,0],.27-.036*i,.22-.036*i,wisteria?0x76403b:0x5b263a);
          base.seg([x*d,y,0],[(x+.45)*d,y+.49,0],.103,.038,0x76403b);
          flor(base,(x+.42)*d,y+.48,0,.71,i%2?c:marfil);
          if(wisteria) for(let j=0;j<5;j++) {
            const r=.39-.048*j;
            rueda.add('ico',x*d,y-.18-.23*j,.1,r,r*1.35,r,j<3?0xa575ee:0xf8bbff);
            rueda.add('ico',(x+.32)*d,y+.1-.2*j,.17,r,r*1.15,r,j<3?0xb283fa:0xebd5ff);
          } else {
            flor(rueda,x*d,y,.22,.72,c);
            flor(rueda,(x+.36)*d,y-.14,.28,.45,0xffdeed);
          }
        }
      }
      mover=(g,t)=>{g.rotation.x=.12*Math.sin(t);g.position.x=.09*Math.sin(t*1.71);};
      break;
    }
    case 'katsuoji':
      for(let i=-2;i<=2;i++) {
        const x=i*1.05,y=-.6+.2*i*i;
        base.add('cyl',x,y-.65,0,1.08,.16,1.08,tinta).add('cyl',x,y-.55,0,1,.06,1,oro);
        daruma(rueda,x,y,i===0?1.36:1);
      }
      mover=(g,t)=>{g.rotation.z=.109*Math.sin(t*3);g.position.y=.24*Math.sin(t*3)**2;};
      break;
    case 'kinkakuji':
    case 'ginkakuji': {
      const solar=id==='kinkakuji';
      if(solar) base.add('tor',0,.48,-.53,2.79,2.79,.73,c);
      for(let i=-9;i<=9;i++) {
        const a=i*(solar ? .316:.245);
        const x=Math.sin(a)*1.86,y=.48-Math.cos(a)*1.86;
        if(solar) base.add('box',x,y,-.53,.1,.35,.13,oro,0,0,a);
        else base.add('ico',x,y,-.45,.55+.3*Math.cos(a),.76,.43,c,0,0,a);
      }
      for(const d of [-1,1])for(let i=0;i<5;i++) {
        rueda.add('sph',d*(.49+i*.47),-1.24+.22*Math.sin(i),.2-i*.08,1.28,.34,.52,solar?marfil:i%2?0xb39cfe:marfil,0,0,d*.22);
        rueda.add('sph',d*(.6+i*.44),-1.51,.1,1.15,.16,.4,solar?oro:c);
      }
      mover=(g,t)=>{g.position.x=.16*Math.cos(t);g.rotation.z=.05*Math.sin(t*1.46);};
      break;
    }
    case 'yasaka':
      for(const d of [-1,1]) {
        base.add('cyl12',d*1.76,-.49,0,1.27,.88,1.27,laca,0,pi/2);
        base.add('cyl12',d*1.76,-.49,.49,1.19,.13,1.19,marfil,0,pi/2);
        flor(base,d*1.76,-.49,.58,.8,c);
        abanico(rueda,d*1.24,0,1.76,d*.38,c);
      }
      mover=(g,t)=>{g.rotation.y=.35*Math.cos(t*1.72);g.position.y=.13*Math.sin(t*3);};
      break;
    case 'shibuya':
      for(let i=0;i<8;i++) {
        const a=i*pi/4;
        base.add('box',Math.sin(a)*1.91,Math.cos(a)*1.91,-.31,1.6,.13,.14,i%2?0xff4a9f:c,0,0,-a);
        rueda.add('ico',Math.sin(a)*2.33,Math.cos(a)*2.33,0,.25,i%2 ? .54:1.17,.24,i%2?c:0xc877fc,0,0,-a);
      }
      mover=(g,t)=>{g.rotation.z=t*.46;};
      break;
    case 'kasuga':
      for(const d of [-1,1])for(let i=0;i<3;i++) {
        const x=d*(1.28+i*.59),y=.31+i*.57;
        base.add('cyl6',x,y-1.05,0,.14,2.1,.14,0x334444);
        base.add('box',x,y,0,.44,.74,.44,c);
        base.add('cone4',x,y+.53,0,1.02,.43,1.02,0x245356,pi/4);
        base.add('box',x,y-.43,0,.59,.12,.59,tinta);
        for(const h of [-.21,.21])base.add('box',x+h,y,.22,.053,.74,.055,tinta);
        rueda.add('ico',x,y-.48,.77,.16,.22,.18,marfil);
        rueda.add('ico',x+.33,y+.6,.49,.1,.15,.1,oro);
      }
      mover=(g,t)=>{g.position.y=.41*Math.sin(t*1.7);g.position.x=.29*Math.cos(t);};
      break;
    case 'zojoji':
      base.add('cyl',0,-1,-.29,.14,3,.14,tinta);
      for(let i=0;i<8;i++) {
        const a=i*pi/4;
        rueda.add('cone4',1.11*Math.sin(a),1.11*Math.cos(a),0,1.48,2.16,.46,[c,0xff5853,marfil,0x39ddd8][i%4],.24,0,pi-a);
      }
      rueda.add('sph',0,0,.2,.49,.49,.48,oro);
      mover=(g,t)=>{g.rotation.z=-t*1.42;};
      break;
  }
  const movil=pieza(rueda);
  raiz.add(pieza(base),movil);
  return {raiz,animar(t){mover(movil,t);}};
}

// Ryū del espejo usa la misma piel, párpados y articulaciones que Ryūjin.
// Se anima en su propio pivote. El oleaje y la inclinación del altar no
// deben disparar el ciclo de carrera ni cambiar la escala de las manos.
function espejo(st){
  const TH=T(),raiz=new TH.Group(),cara=new TH.Group(),v={raiz,cara};
  raiz.name='Ryū del espejo';raiz.add(cara);
  const calma=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||window.localStorage?.kCine==='0';
  // Silueta del propio modelo mientras carga, también si no hay red. En
  // rescate se conserva solo esta imagen sin descomprimir otro esqueleto.
  let reserva,fin=false,ultimo=-10,salida=-10,pose='idle',reloj=0;
  if(typeof document!=='undefined'&&document.createElementNS){
    const foto=new TH.TextureLoader().load('img/fiesta/pj-cut/ryu-luz.webp');
    foto.colorSpace='srgb';
    reserva=new TH.Mesh(new TH.PlaneGeometry(2.24,2.94),
      new TH.MeshBasicMaterial({map:foto,transparent:true,depthWrite:false,alphaTest:.025}));
    cara.add(reserva);
  }
  function quitarFoto(){
    if(!reserva)return;
    reserva.removeFromParent();reserva.material.map.dispose();reserva.geometry.dispose();
    reserva.material.dispose();reserva=null;
  }
  v.cerrar=()=>{
    if(fin)return;
    fin=true;quitarFoto();
    if(v.modelo)G._fzRetirarActor?.(st,v.modelo);
    v.modelo=null;
  };
  function interpretar(n){
    const u=v.modelo?.userData;
    if(!u || pose===n)return;
    pose=n;
    if(n==='idle'){u.force('idle');return;}
    if(n==='fin')u.saludo(true);
    else if(n==='hola')u.saludo(false);
    if(calma)return;
    const gesto=n==='fin'?'cheer':n==='pulso'?'hurt':'wave';
    if(u.has(gesto))u.force(gesto,n==='pulso'?.91:.85);
  }
  v.pulso=(modo)=>{
    if(modo===3){salida=reloj;interpretar('fin');}
    // Una única respuesta aunque los cuatro acierten casi a la vez.
    if(modo===2 && reloj-ultimo>.66){ultimo=reloj;interpretar('pulso');}
  };
  v.animar=(t,saludo)=>{
    reloj=t;
    const u=v.modelo?.userData;
    if(!u)return;
    if(pose==='pulso'&&t-ultimo>.52||pose==='fin'&&t-salida>1.67||pose==='hola'&&t>1.6)interpretar('idle');
    u.gaze=calma?0:-Math.min(.94,saludo*1.25)+.1*Math.sin(1.93*t);
    cara.rotation.x=calma?0:.31*saludo;
    cara.rotation.z=calma?0:.025*Math.sin(1.24*t);
  };
  if(st&&!st.rescate&&!st.ahorro&&G._fzPjMon){
    v.listo=G._fzPjMon('ryu',2.95).then(obj=>{
      if(!obj)return;
      if(fin||st.dead||!raiz.parent){G._fzRetirarActor?.(st,obj);return;}
      obj.userData.aparta=true;
      obj.userData.escaparate=true;
      obj.position.y=-1.47;
      G.FZ_LOOK?.dress(obj,false);
      cara.add(obj);v.modelo=obj;quitarFoto();
      if(salida>=0)interpretar('fin');
      else if(reloj<1.35)interpretar('hola');
    }).catch(e=>window.kLogErr?.(e,'espejo'));
  }
  return v;
}

// Los visitantes tienen cuerpo y cabeza separados para poder hacer la
// reverencia sin deformar la silueta. Solo creamos el del tablero sorteado.
function espiritu(id,st) {
  if(id==='kinkakuji')return espejo(st);
  const TH=T(), raiz=new TH.Group(), cabeza=figura(), cuerpo=figura();
  const [pelo,marca] = {
    sensoji:[0x41345d,0xff6653],chureito:[0xe24830,0x313768],
    katsuoji:[0xfb8135,0xf95355],kinkakuji:[0x57ddbd,0x1b789d],
    ginkakuji:[0xfff5ef,0xfb98b7],yasaka:[0x5dbcea,0xffbf22],
    nara:[0xffe8c9,0x96512b],shibuya:[0xff992b,0xf13c30],
    kasuga:[0xc3f8cc,0x39975d],zojoji:[0xf6532a,0xffbf20]
  }[id];
  const ojo=(x,y,z,r)=>{
    cabeza.add('sph',x,y,z,r*.91,r*1.17,r*.69,0x221a3a);
    cabeza.add('sph',x-r*.12,y+r*.21,z+r*.3,r*.31,r*.31,r*.25,0xffffff);
  };
  if(id==='katsuoji') {
    cabeza.add('cone',0,.24,0,2.15,1.34,2.15,pelo);
    cabeza.add('cyl',0,-.37,0,2.16,.16,2.16,laca);
    cabeza.add('sph',0,.9,0,.23,.22,.22,oro);
    cabeza.add('sph',0,.02,.88,.81,.81,.36,marfil);
    ojo(0,.02,1.05,.46);
    cabeza.add('sph',.18,-.58,.71,.4,.58,.23,marca,0,0,.37);
    cuerpo.add('tcyl',0,-.75,0,.26,1.02,.24,0xb57b43);
    cuerpo.add('box',0,-1.27,.1,.48,.21,.73,tinta);
    cuerpo.add('box',0,-1.13,.1,.5,.14,.75,laca);
  } else {
    const ave=id==='zojoji', gato=id==='sensoji', bosque=id==='kasuga', conejo=id==='ginkakuji';
    const zorro=id==='shibuya', rayo=id==='yasaka', ciervo=id==='nara', tengu=id==='chureito';
    cabeza.add('sph',0,.04,0,1.68,1.46,1.46,pelo);
    cuerpo.add('sph',0,-.71,0,1.25,1.45,1.21,pelo);
    cuerpo.add('sph',0,-.82,.32,.91,.99,.73,marfil);
    cuerpo.add('tor',0,-.4,0,1.11,1.09,1.1,laca,0,pi/2);
    cuerpo.add('sph',0,-.5,.74,.31,.31,.28,oro);
    cuerpo.add('box',0,-.54,.88,.21,.038,.042,tinta);
    if (!ave && !tengu && !bosque) {
      cabeza.add('sph',0,-.21,.53,.91,.58,.61,marfil);
      cabeza.add('sph',0,-.13,.84,.22,.15,.13,tinta);
      cabeza.add('sph',0,-.3,.84,.15,.13,.09,0xc22b39);
    }
    for(const d of [-1,1]) {
      ojo(d*.37,.071,.636,bosque && d===1 ? .38:.296);
      cabeza.add('sph',d*.57,-.114,.525,.27,.129,.12,0xff8e8c);
      cuerpo.add('sph',d*.36,-1.26,.32,.47,.39,.59,ciervo?tinta:marfil);
      cuerpo.add('sph',d*.61,-.69,.46,.41,.61,.53,pelo,0,0,d*.47);
      if (gato||zorro||rayo) {
        cabeza.add('cone',d*.574,.61,0,.79,.99,.65,pelo,0,0,-d*.39);
        cabeza.add('cone',d*.604,.691,.157,.415,.55,.36,marca,0,0,-d*.39);
        cabeza.add('box',d*.35,.326,.57,.21,.066,.074,marca,0,0,d*.36);
      }
      if(gato) {
        cuerpo.add('sph',d*.86,-.48,.68,.26,.39,.25,oro);
        cuerpo.add('cone',d*.91,-.21,.68,.23,.45,.23,0xff5325,0,0,-d*.32);
      }
      if(gato||zorro) {
        cuerpo.add('sph',d*.92,-.48,-.39,.73,1.78,.67,pelo,0,0,-d*.67);
        cuerpo.add('cone',d*1.53,.29,-.38,.51,.61,.53,marfil,0,0,-d*.67);
        cabeza.seg([d*.53,-.18,.62],[d*1.03,-.13,.61],.036,.019,marca);
      }
      if(conejo||ciervo) {
        const x=d*(conejo ? .42:.86), y=conejo?1:.44, h=conejo?1.48:.89, r=conejo ? .24:1.02;
        cabeza.add('sph',x,y,0,.49,h,.38,pelo,0,0,-d*r);
        cabeza.add('sph',x,y,.078,.33,h*.86,.31,0xffacb8,0,0,-d*r);
      }
      if(ciervo) {
        const color=marca;
        cabeza.seg([d*.41,.5,-.07],[d*.58,1.31,-.12],.18,.121,color);
        cabeza.seg([d*.5,.86,-.12],[d*.89,1.17,-.13],.119,.085,color);
        cabeza.seg([d*.89,1.17,-.13],[d*.91,1.41,-.17],.085,.041,color);
        cabeza.add('sph',d*.58,1.31,-.12,.15,.15,.15,oro);
      }
      if(tengu||ave)for(let i=0;i<5;i++) {
        const a=.74+i*.25;
        cuerpo.add('sph',d*(.43+Math.sin(a)*.84),-.49+Math.cos(a)*.84,-.27, .44, 2.23-i*.23,.25,
          i%2?(ave?0xff9326:0x573b73):marca,0,0,-d*a);
      }
      if(rayo)for(let i=0;i<3;i++) cuerpo.add('cone4',d*(.78+i*.27),-.58+i*.32,-.22,.47,.95,.32,marca,0,0,-d*(i===1?1.89:.46));
    }
    if(tengu) {
      cabeza.add('cyl6',0,.751,0,.59,.317,.57,tinta);
      cabeza.add('sph',0,-.1,.92,.35,.34,.99,0xab2426);
      cabeza.add('box',0,-.36,.64,.33,.065,.122,marfil);
      abanico(cuerpo,-.66,-.67,.72,-.98,0x53b41f);
    }
    if(ave) {
      cabeza.add('cone',0,-.163,.789,.41,.58,.46,oro,0,1.74);
      for(let i=-1;i<=1;i++)cabeza.add('sph',i*.26,.875,0,.26,.73,.31,oro,0,0,-i*.53);
    }
    if(zorro) {
      cuerpo.add('sph',-.94,-.04,-.61,.59,2.21,.51,pelo,0,0,.36);
      cuerpo.add('cone',-1.34,1,-.61,.378,.59,.32,marfil,0,0,.36);
    }
    if(bosque) {
      cabeza.add('sph',0,-.26,.681,.19,.22,.09,tinta);
      cabeza.seg([0,.69,0],[.12,1.07,.01],.099,.079,marca);
      cabeza.add('sph',.34,1.11,0,.92,.28,.52,0x5cbd40,0,0,.51);
      flor(cabeza,-.36,.87,.15,.56,marfil);
    }
    if(conejo) {
      cuerpo.add('cyl',-.71,-.72,.81,.13,1.19,.13,0xc17b4a,0,0,.22);
      cuerpo.add('cyl',-.84,-.26,.82,.29,.82,.29,0xdb9854,0,0,1.79);
    }
  }
  const cara=pieza(cabeza,.045);
  raiz.add(pieza(cuerpo,.045),cara);
  return {raiz,cara};
}

// Una carpa tiene una cola articulada y aletas de dos colores. Las otras
// comparten tanto la geometría como el material, incluso en la estela.
function carpa() {
  const TH=T(), raiz=new TH.Group(), b=figura(), cola=figura();
  b.add('sph',0,0,.08,1.18,1.19,2.59,0xffac21)
    .add('sph',0,-.16,.11,1.09,.96,2.43,0xffed9d)
    .add('sph',0,.22,.87,.77,.59,.83,0xfc5023)
    .add('sph',0,.11,-.95,.63,.68,.93,0xfc7f13)
    .add('sph',0,.53,-.29,.125,.64,1.24,0xf86620,0,.24)
    .add('sph',0,.612,-.29,.119,.56,1.11,oro,0,.24)
    .add('tor',0,-.129,1.333,.28,.205,.24,0xff8133,0,.24)
    .add('sph',0,-.129,1.328,.266,.19,.09,0x72321e);
  for(const d of [-1,1]) {
    b.add('sph',d*.438,.1,.846,.258,.281,.241,marfil)
      .add('sph',d*.483,.107,.904,.194,.228,.178,tinta)
      .add('sph',d*.526,.168,.955,.073,.083,.072,0xffffff)
      .add('sph',d*.72,-.136,-.136,.568,.137,1.11,0xf76c26,d*.76,0,d*.22)
      .add('sph',d*.81,-.1,-.22,.44,.111,1.05,0xffdf52,d*.76,0,d*.22);
    b.seg([d*.164,-.136,1.243],[d*.43,-.326,1.39],.054,.026,oro);
    b.seg([d*.43,-.326,1.39],[d*.55,-.267,1.4],.036,.016,oro);
    for(let i=0;i<4;i++) {
      const z=.43-i*.34, x=.53-z*z*.15;
      b.add('ico',d*x,.252,z,.146,.327,.456,i%2?0xffd434:0xfc7021);
      b.add('ico',d*x*.76,.415,z-.166,.197,.237,.356,0xffe683);
    }
    cola.add('sph',0,d*.27,-.473,.21,.52,1.35,0xf77521,0,d*.584);
    cola.add('sph',0,d*.41,-.611,.18,.43,1.13,0xffd73f,0,d*.65);
    cola.add('sph',0,d*.67,-.894,.14,.232,.52,marfil,0,d*.63);
  }
  const aleta=pieza(cola,.21);
  aleta.position.set(0,.124,-1.175);
  raiz.add(pieza(b,.17),aleta);
  return raiz;
}
function pasoCarpas(S) {
  const TH=T(), inicio=S.nodes.findIndex(n=>n.br==='arch' && n.x<0), fin=S.shrineAt;
  if (inicio<0 || !S.prv?.[fin] || S.nodes[inicio].nx.includes(fin)) return;
  const a=S.pts[inicio], b=S.pts[fin], dx=b.x-a.x, dz=b.z-a.z, L=Math.hypot(dx,dz);
  const raiz=new TH.Group(), puente=B(), guias=[B(),B()], peces=[], tramos=26, borde=1.02/L;
  raiz.position.set(a.x,0,a.z);
  raiz.rotation.y=Math.atan2(dx,dz);
  const altura=(q)=>mezcla(a.y,b.y,q)+.3+2.36*Math.sin(pi*suave(0,1,q));
  const z=i=>borde+(1-2*borde)*i/tramos;
  for(let i=0;i<tramos;i++) {
    const p=z(i), q=z(i+1), y=altura(p), Y=altura(q);
    const centro=L*(p+q)*.5, h=(y+Y)*.5, largo=Math.hypot(L*(q-p),Y-y)+.012;
    const pitch=-Math.atan2(Y-y,L*(q-p));
    puente.add('box',0,h-.134,centro,1.99,.19,largo,0xaf4222,0,pitch)
      .add('box',0,h-.048,centro,1.94,.094,largo-.022,i%2?0xf39b32:0xffc64b,0,pitch);
    for(const d of [-1,1]) {
      puente.add('box',d*.76,h+.008,centro,.074,.042,largo,marfil,0,pitch);
      puente.seg([d*.949,y+.25,p*L],[d*.949,Y+.25,q*L],.09,.08,0xffcd5e);
      if(i%5===2) {
        // Las flechas también se invierten durante el remolino.
        for(let j=0;j<2;j++) {
          const yaw=(j?1:-1)*d*.83;
          guias[j].add('box',d*.155,h+.031,centro,.148,.049,.486,0xcd5128,yaw,pitch);
          guias[j].add('box',d*.155,h+.059,centro,.081,.049,.437,marfil,yaw,pitch);
        }
      }
      if(i%2===0 || i===tramos-1) {
        const t=i===tramos-1?q:p, H=altura(t);
        puente.add('cyl6',d*.942,H+.14,t*L,.122,.68,.122,laca);
        puente.add('ico',d*.942,H+.492,t*L,.2,.231,.2,marfil);
      }
    }
  }
  const senda=pieza(puente,.072), flechas=guias.map(b=>pieza(b,.051));
  senda.add(...flechas);
  raiz.add(senda);
  const koi=carpa(), aro=new TH.Object3D(), ondas=new TH.InstancedMesh(new TH.RingGeometry(.89,1,24),
    new TH.MeshBasicMaterial({color:0xffefac,transparent:true,opacity:.83,depthWrite:false,side:TH.DoubleSide}),2);
  ondas.frustumCulled=false;
  aro.rotation.x=-pi*.5;
  peces.push(koi,koi.clone());
  raiz.add(ondas,...peces);
  raiz.visible=false;
  S.board.add(raiz);
  // La elección se hace en una casilla existente, antes del desvío.
  // Al cerrarse el puente nunca hay una ficha en una casilla suprimida.
  const cambiar=(vecinos,otro,activo)=>{
    const i=vecinos.indexOf(otro);
    if(activo && i===-1) vecinos.push(otro);
    if(!activo && i!==-1) vecinos.splice(i,1);
  };
  const cerca=(S.occ||[]).filter(o=>{
    const {x,z}=o.position, q=((x-a.x)*dx+(z-a.z)*dz)/(L*L);
    return q>.11 && q<.93 && Math.hypot(x-a.x-dx*q,z-a.z-dz*q)<1.85;
  });
  const acceso=S.prv[S.prv[inicio][0]]?.[0];
  const paso={
    inicio,fin,tarifa:S.nodes[acceso]?.cost || 0,activo:false,retorno:false,
    poner(activo) {
      cambiar(S.nodes[inicio].nx,fin,activo);
      cambiar(S.prv[fin],inicio,activo);
      paso.activo=activo;
      paso.retorno=false;
      raiz.visible=activo;
    },
    animar(t,alzar) {
      raiz.visible=(paso.activo || paso.retorno) && alzar>0;
      if(!raiz.visible)return;
      for(const o of cerca)o.visible=false; // El oclusor del tablero los repone al retirarse.
      flechas[0].visible=!S.rev;
      flechas[1].visible=!!S.rev;
      senda.scale.z=.06+alzar*.94;
      senda.position.y=(alzar-1)*2.8;
      for(let i=0;i<2;i++) {
        const pez=peces[i], d=i?1:-1, f=t*.86+i*1.73;
        const lateral=d*(2.43+.41*Math.sin(f*1.43));
        // Saltan a los lados del arco. Ninguna silueta cruza la franja de juego.
        const h=Math.sin(f)*.5+.5, salto=suave(.03,1,h), q=.312+.102*Math.cos(f);
        const s=i ? .937:1.067;
        pez.position.set(lateral,-.481+salto*3.68,q*L);
        pez.rotation.set(-.78*Math.cos(f),pi+d*(.92+.25*Math.sin(f)),.13*Math.sin(f),'YXZ');
        pez.children[1].rotation.y=.48*Math.sin(f*6.15);
        pez.scale.setScalar(s);
        aro.position.set(lateral,-.241,q*L);
        aro.scale.set(1.1+.52*h,.74+.34*h,1);
        aro.updateMatrix();
        ondas.setMatrixAt(i,aro.matrix);
      }
      ondas.instanceMatrix.needsUpdate=true;
    }
  };
  const anterior=S.bridge;
  S.bridge={
    turn:anterior?.turn || (()=>{}),
    place(from,to,k,pos,lift=0) {
      const origen=to===fin?a:to===inicio?b:null;
      if(!origen || Math.hypot(from.x-origen.x,from.z-origen.z)>1.5)
        return anterior?.place(from,to,k,pos,lift);
      // Un remolino puede desandar el historial incluso después de la
      // última ronda del paso. Solo se presta la malla durante ese viaje.
      paso.retorno=!paso.activo && k>0 && k<1;
      raiz.visible=paso.activo || paso.retorno;
      const q=to===fin?k:1-k, w=suave(0,.93,L*Math.min(k,1-k));
      pos.x=mezcla(pos.x,a.x+dx*q,w);
      pos.z=mezcla(pos.z,a.z+dz*q,w);
      pos.y=mezcla(pos.y,altura(q)+lift,w);
      // La ficha ha recorrido un tramo cinco veces más largo de lo
      // habitual. Acortar solo la tangente de salida evita que la curva de
      // la casilla siguiente la lance de vuelta al agua o contra el templo.
      const prev=S._wPrev;
      if(k===1 && prev && Math.hypot(prev.x-from.x,prev.z-from.z)<.01) {
        const destino=to===fin?b:a;
        prev.x=mezcla(destino.x,from.x,3.4/L);
        prev.z=mezcla(destino.z,from.z,3.4/L);
      }
    }
  };
  return paso;
}

// Interpolamos partiendo del color de cada material, sin sumar tinte de
// ronda en ronda. La dirección del sol y el atlas de sombras no cambian.
function luz(st,S,[,,,sol,brillo,noche]) {
  const TH=T(), canales=new Map();
  function canal(valor,color,k) {
    if(valor?.isColor && !canales.has(valor)) canales.set(valor,[valor.clone(),new TH.Color(color),k]);
  }
  canal(st.soles?.get(S.board)?.color,sol,.87);
  S.board.traverse(o=>{
    const m=o.material;
    if(o.geometry?.parameters?.radius===320)canal(m?.color,sol,.81);
    const u=m?.uniforms;
    if(!u?.uDeep || !u?.uShallow)return;
    canal(u.uShallow.value,noche,.42);
    canal(u.uDeep.value,noche,.69);
    canal(u.uSky?.value,noche,.45);
    canal(u.uLuz?.value,brillo,.88);
    canal(u.uCenit?.value,noche,.91);
    canal(u.uMedio?.value,sol,.48);
    canal(u.uHorizonte?.value,brillo,.81);
  });
  return k=>canales.forEach(([origen,fin,f],valor)=>valor.copy(origen).lerp(fin,f*k));
}

// Una sola llamada para las pequeñas ofrendas que recorren las orillas del
// camino. Se apartan de las fichas y nunca tapan el emblema de la casilla.
function ofrendas(S,id,c) {
  const TH=T(), b=B(), punto=new TH.Object3D(), pts=S.pts, n=pts.length;
  if(id==='sensoji' || id==='kasuga') {
    b.add('cyl6',0,0,0,.24,.34,.24,c);
    for(const d of [-1,1])b.add('cyl6',0,d*.18,0,.246,.059,.246,tinta);
    b.add('ico',0,-.29,0,.089,.24,.091,oro);
  } else if(id==='chureito' || id==='nara')flor(b,0,0,0,.43,c);
  else if(id==='kinkakuji' || id==='ginkakuji') {
    b.add('ico',0,0,0,.25,.36,.17,c).add('ico',0,0,0,.438,.109,.179,marfil);
  } else if(id==='shibuya') {
    b.add('box',0,0,0,.287,.287,.087,c,0,0,pi/4).add('box',0,0,.05,.15,.15,.046,0xfe67d5,0,0,pi/4);
  } else {
    b.add('ico',0,0,0,.292,.307,.269,c);
    for(const d of [-1,1])b.add('ico',d*.12,.08,0,.14,.197,.04,oro,0,0,-d*.72);
  }
  const m=new TH.InstancedMesh(b.geometry(),new TH.MeshBasicMaterial({vertexColors:true}),n);
  m.frustumCulled=false;
  m.instanceMatrix.setUsage(TH.DynamicDrawUsage ?? 35048);
  const posiciones=pts.map((p,i)=>{
    const a=pts[S.nodes[i].nx[0]] || pts[(i+1)%n];
    const r=Math.atan2(a.z-p.z,a.x-p.x)+pi*.5;
    return [p.x+1.53*Math.cos(r),p.z+1.53*Math.sin(r)];
  });
  function animar(t,crecer) {
    const viajero=S.pl[S.cur]?.obj?.position;
    for(let i=0;i<n;i++) {
      const [x,z]=posiciones[i], f=t*1.58+i*1.89;
      const cerca=viajero?1-suave(1.46,3.7,Math.hypot(viajero.x-x,viajero.z-z)):0;
      punto.position.set(x+.123*Math.sin(f),pts[i].y+.87+.17*Math.sin(f)+cerca*.38,z+.13*Math.cos(f));
      punto.rotation.set(.09*Math.sin(f),.42*Math.sin(f*.74),.17*Math.cos(f));
      punto.scale.setScalar(crecer*(.87+.12*Math.sin(f)+.32*cerca));
      punto.updateMatrix();
      m.setMatrixAt(i,punto.matrix);
    }
    m.instanceMatrix.needsUpdate=true;
  }
  return {m,animar};
}

// Gesto del encuentro y movimiento de reposo. Se mueve el conjunto,
// salvo la reverencia articulada en el cuello. Nunca se estira el modelo.
function saludar(v,id,t,r,saludo) {
  const {raiz,cara}=v;
  const ondeo=Math.sin(t*1.31), paso=Math.cos(t*2.07);
  let x=0, y=.39+.13*Math.sin(t*1.77), giro=.22*ondeo, apoyo=0, cabeza=.074*Math.sin(t*1.13);
  switch(id) {
    case 'sensoji': apoyo=-.091*ondeo; cabeza+=.107*ondeo; break;
    case 'chureito': x=.12*paso; giro+=.23*paso; break;
    case 'katsuoji': y+=.84+.32*Math.abs(paso); apoyo=.17*ondeo; break;
    case 'kinkakuji': x=.27*ondeo; y+=.13*Math.cos(t*1.31); giro+=.27*paso; break;
    case 'ginkakuji': y+=.32*Math.max(0,Math.cos(t*2.93))**2; break;
    case 'yasaka': apoyo=.083*Math.sin(t*3.5); x+=.12*Math.cos(t*3.5); break;
    case 'nara': saludo*=1.27; cabeza+=.09*paso; break;
    case 'shibuya': giro+=.27*Math.sin(t*2.69); apoyo=.071*paso; break;
    case 'kasuga': cabeza+=.18*Math.sin(t*2.12); break;
    case 'zojoji': y+=.193*Math.sin(t*2.18); apoyo=-.105*paso; break;
  }
  raiz.position.set(x,y-.65*(1-r),1.29);
  raiz.rotation.y=giro;
  raiz.rotation.z=apoyo;
  if(v.animar){v.animar(t,saludo);return;}
  cara.rotation.x=.071*paso+saludo;
  cara.rotation.z=cabeza;
}

const partidas=new WeakMap();
function estado(S) {
  // El azar pertenece a la partida, no a cada carga de la aplicación.
  return S.mec.rito || (S.mec.rito={semilla:S.seed??0,despierto:false,secreto:false});
}
function instalar(st,S) {
  const id=G.FZ_BOARDS[S.bi]?.id, tema=fiestas[id];
  if(!tema || window.localStorage?.kFzDespertar==='0' || S.test || partidas.has(S)) return;
  const TH=T(), luzDelDia=luz(st,S,tema), centro=S.pts[S.shrineAt??S.startAt].clone();
  centro.y+=4.22;
  centro.z+=.96;
  const raiz=new TH.Group(), templo=altar(id,tema[4]), luces=ofrendas(S,id,tema[4]);
  raiz.name='Despertar · '+id;
  raiz.position.copy(centro);
  raiz.add(templo.raiz);
  raiz.visible=luces.m.visible=false;
  S.board.add(raiz,luces.m);
  const paso=id==='kinkakuji'?pasoCarpas(S):null;
  const primera=Math.max(2,Math.round(S.rounds*.44)), ultima=Math.min(S.rounds-1,primera+Math.max(1,Math.round(S.rounds*.28)-1));
  const calmo=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const x={tema,centro,primera,ultima,paso,calmo,luzDelDia,apertura:0,revelacion:0,tiempo:0,luz:0,escala:.64};
  partidas.set(S,x);
  estado(S);
  function pintar() {
    const k=x.apertura, t=calmo ? .89:x.tiempo, r=x.revelacion;
    luces.m.visible=k>.001;
    raiz.visible=luces.m.visible && (!paso || r>0);
    if(k>0) {
      // La figura ocupa el encuadre durante la ceremonia y queda pequeña
      // sobre el acceso al santuario durante los turnos siguientes.
      raiz.scale.setScalar(k*x.escala*(id==='kinkakuji' ? .74:.91));
      raiz.position.y=centro.y+.118*Math.sin(t*1.28)-(1-k)*1.4;
      templo.animar(t);
      luces.animar(t,k);
      if(r>0) {
        if(!x.espiritu) {
          x.espiritu=espiritu(id,st);
          raiz.add(x.espiritu.raiz);
        }
        const v=x.espiritu;
        v.raiz.visible=true;
        v.raiz.scale.setScalar(r);
        const p=S.pl[S.cur]?.obj?.position;
        const visita=p && !calmo && !x.ritual ? 1-suave(1.6,4.3,Math.hypot(p.x-centro.x,p.z-centro.z)) : 0;
        saludar(v,id,t,r,(x.saludo||0)+visita*.29);
      } else if(x.espiritu)x.espiritu.raiz.visible=false;
    }
    paso?.animar(t,paso.retorno?1:k);
  }
  x.pintar=pintar;
  st.upd.push((_,dt)=>{
    if(st.dead || st.s!==S.board || G.FZ_CURM || (!x.apertura && !paso?.retorno))return;
    x.tiempo+=Math.min(.065,dt);
    if(!calmo)x.escala=mezcla(x.escala,x.ritual?1:.64,Math.min(1,dt*5));
    // El oclusor nativo reevalúa los árboles en cada fotograma.
    if(calmo || x.tiempo-(x.ultimo||0)<.033) {
      paso?.animar(calmo ? .89:x.tiempo,paso.retorno?1:x.apertura);
      return;
    }
    x.ultimo=x.tiempo;
    pintar();
  });
}

function actualizar(S) {
  const x=partidas.get(S);
  if (!x) return;
  const e=estado(S), encendido=S.round>=x.primera;
  x.paso?.poner(encendido && S.round<=x.ultima);
  x.apertura=encendido?1:0;
  x.revelacion=encendido && e.secreto?1:0;
  const amanecer=.28*suave(1,x.primera,S.round);
  const noche=1-.22*suave(x.ultima,S.rounds,S.round);
  x.luz=encendido?noche:amanecer;
  x.luzDelDia(x.luz);
  x.pintar();
}

async function ceremonia(A,x,mito) {
  const S=A.S, st=S.st, lago=x.paso && !mito, [nombre,visita,cuento]=x.tema;
  const calmo=x.calmo || window.localStorage?.kFzCam==='0', libre=st.orbOn;
  const foco=lago?S.pts[x.paso.inicio].clone().lerp(S.pts[x.paso.fin],.47).setY(2.4):x.centro.clone();
  const luzInicial=x.luz;
  if(mito)foco.z+=1;
  const campana=G.FZ_MECA?.util?.bell;
  try {
    st.orbOn=false;
    x.ritual=true;
    if(!calmo) {
      const ancho=st.portrait ? Math.max(1,.75/(st.cam?.aspect||1)) : 1;
      if(lago)st.look(foco,16.7,15,5);
      else st.look(foco,(mito?7.35:9)*ancho,mito?1.48:2.8,.59);
      await A.sleep(480);
    }
    if(st.dead)return;
    campana?.(mito?740:554,0,.84,.055);
    campana?.(mito?987:831,.36,1.04,.041);
    if(!calmo) {
      await st.tween(mito?1380:1560,(_,t)=>{
        if(mito) {
          x.revelacion=suave(.02,.51,t);
          x.saludo=.51*Math.sin(pi*suave(.47,.95,t));
        } else {
          x.apertura=suave(0,.94,t);
          x.luzDelDia(mezcla(luzInicial,1,x.apertura));
        }
      });
      if(st.dead)return;
      st.burst(foco,[marfil,x.tema[4],oro],16,{spd:2.66,size:.39,life:940});
    }
    actualizar(S);
    const titulo=mito?visita:nombre;
    let detalle=mito?cuento:'';
    if(lago) {
      const peaje=x.paso.tarifa;
      const desde=S.rev?'Del templo al arco, gratis':'Del arco al templo, gratis';
      const acceso=!S.rev && peaje?'Puente rojo · entrada '+peaje+' fichas<br>':'';
      detalle=acceso+desde+' en 1 paso · hasta la ronda '+x.ultima;
    }
    await A.banner('<b>'+titulo+'</b>'+(detalle?'<small>'+detalle+'</small>':''),lago?3190:mito?2470:1620,'gold nb');
  } finally {
    st.orbOn=libre;
    x.ritual=false;
    x.saludo=0;
    if(!st.dead)actualizar(S);
  }
}
async function ronda(A) {
  const S=A.S, x=partidas.get(S);
  if(!x || S.st.dead)return;
  const e=estado(S);
  const entrada=S.round===x.primera && !e.despierto;
  const visita=e.semilla<2 && S.round===x.primera+1+e.semilla && !e.secreto;
  const cierre=x.paso?.activo && S.round>x.ultima;
  if(entrada) {
    e.despierto=true;
    x.paso?.poner(true);
    x.apertura=0;
    x.pintar();
    await ceremonia(A,x,false);
  } else {
    actualizar(S);
    if(visita) {
      e.secreto=true;
      await ceremonia(A,x,true);
    } else if(cierre) {
      await A.banner('<b>Las carpas se sumergen</b><small>El puente rojo sigue abierto</small>',1730,'gold nb');
    }
  }
}

// Un saludo jugable al pie de la ficha. Los amuletos viajan en mec,
// separados del inventario y del monedero, también al reanudar.
const pactos={
  sensoji:   ['Nekomata','¿Seguimos las luces o cuidamos la bolsa?', 'paso','zorro'],
  chureito:  ['Tengu','¡Viento de montaña! ¿Cómo te empujo?', 'brisa','par'],
  katsuoji:  ['Kasa-obake','¡Hop! ¿Un salto o bajo mi paraguas?', 'impar','abrigo'],
  kinkakuji: ['Ryūjin','Te presto la fuerza de la corriente.', 'ola','brisa'],
  ginkakuji: ['Conejo de la luna','¿Saltamos o nos escondemos en la luna?', 'par','abrigo'],
  yasaka:    ['Raijū','¡El trueno retumba! Elige tu ritmo.', 'par','impar'],
  nara:      ['Ciervo blanco','¿Corremos o te guío por un camino seguro?', 'paso','abrigo'],
  shibuya:   ['Kitsune','¿Un atajo de neón o un disfraz de zorro?', 'impar','zorro'],
  kasuga:    ['Kodama','Las luciérnagas pueden guiarte o protegerte.', 'brisa','abrigo'],
  zojoji:    ['Hōō','¿Volamos con mis alas o con el viento?', 'paso','ola']
};
const dones={
  paso:['Paso veloz','Avanza 2 pasos extra',()=>2],
  brisa:['Buen viento','Si sale 1, 2 o 3, avanza 5',n=>n<=3?5-n:0],
  par:['Dos a dos','Con 2, 4 o 6 suma 3 pasos',n=>n%2?0:3],
  impar:['Salto largo','Con 1, 3 o 5 suma 3 pasos',n=>n%2?3:0],
  ola:['Gran ola','Con 1 o 2 suma 5 pasos',n=>n<=2?5:0],
  zorro:['Camuflaje','Evita un robo del zorro',null,['fox']],
  abrigo:['Refugio','Te salva de una roja o del zorro',null,['red','fox']]
};
const vigente=S=>!S.st.dead && (!G._fz || G._fz()===S);
const iconoDon=k=>dones[k]?.[2] ?
  '<path d="M4 12h14l-5-5 4-4 11 13-11 13-4-4 5-5H4z"/>' :
  '<path d="M16 2Q23 6 28 6V16Q27 25 16 30Q5 25 4 16V6Q9 6 16 2Z"/><path fill="#204767" d="m8 15 3-3 4 4 6-6 3 3-9 9z"/>';
const simbolo=k=>'<svg aria-hidden="true" fill="currentColor" viewBox="0 0 32 32">'+iconoDon(k)+'</svg>';
function ficha(S,i){
  const k=S.mec?.visitas?.[i], d=dones[k];
  return d?'<s class="fz-don" title="'+d[0]+' · '+d[1]+'">'+simbolo(k)+'</s>':'';
}
function usar(S,i,t,n){
  if(t==='red' && S.pl?.[i]?.abrigoRuta){
    const amparo=G.FZ_SENDAS?.usar(S.pl[i],t);
    if(amparo)return amparo;
  }
  const r=S?.mec?.visitas, k=r?.[i], d=dones[k];
  if(!d || !vigente(S))return;
  const tirada=t==='dado' && d[2] && n>=1 && n<=6;
  if(!tirada && !d[3]?.includes(t))return;
  r[i]='usado';
  return {nombre:d[0],extra:tirada?d[2](n):0};
}
// Una segunda visita tras usar el amuleto. La elección modifica una sola
// tirada normal o una penalización. No cambia bifurcaciones ni da dinero.
const secretos={
  chureito:['La cometa del Fuji','¿La elevas o esperas el viento?', 'cima','racha'],
  katsuoji:['Los darumas gemelos','Uno adora los números pares y otro los impares.', 'par','impar'],
  kinkakuji:['El salto de la carpa','¿Remontas el agua o sigues la corriente?', 'remonte','ola'],
  ginkakuji:['Dos lunas en la arena','¿Dibujas una media luna o una luna llena?', 'media','luna'],
  yasaka:['El eco de la montaña','¿Respondes al rugido o te escondes?', 'rugido','zorro'],
  nara:['La familia de cervatillos','¿Acompañas al pequeño o corres con la manada?', 'corto','par'],
  kasuga:['El bosque de luciérnagas','¿Sigues las luces o proteges la llama?', 'racha','abrigo'],
  zojoji:['El viento de los molinillos','¿Giras despacio o con una ráfaga?', 'paso','viento']
};
Object.assign(dones,{
  cima:['Vuelo alto','Con 4, 5 o 6 suma 3 pasos',n=>n>=4?3:0],
  racha:['Brisa suave','Con 1, 2 o 3 suma 3 pasos',n=>n<=3?3:0],
  remonte:['A contracorriente','Con 1 o 2 avanza 6',n=>n<=2?6-n:0],
  media:['Media luna','Con 1, 2 o 3 duplica el dado',n=>n<=3?n:0],
  luna:['Luna llena','Con 5 o 6 suma 4 pasos',n=>n>=5?4:0],
  rugido:['Rugir','Con 3 o 6 suma 4 pasos',n=>n%3===0?4:0],
  corto:['Paso de cervatillo','Con 1 a 4 suma 2 pasos',n=>n<=4?2:0],
  viento:['Ráfaga','Con 2 o 5 suma 5 pasos',n=>n===2||n===5?5:0]
});
function aparicion(id){
  const H=T(),g=new H.Group(),rama=new H.Group();
  g.add(rama);

  const rueda=B();
  for(let j=0;j<12;j++){
    const a=j*pi/6;
    rueda.add('ico',Math.sin(a)*1.28,Math.cos(a)*1.28,0,.084,.19,.088,j%2?oro:marfil,0,0,-a);
  }
  const halo=pieza(rueda,.55);g.add(halo);
  const lados=[];
  for(const d of [-1,1]){
    const b=B();
    if(id==='kinkakuji'){
      const o=carpa();o.scale.setScalar(.52);
      o.rotation.y=-d*1.1;rama.add(o);lados.push(o);continue;
    }
    if(id==='chureito'){
      for(let j=0;j<4;j++)b.add('box',0,-.73-j*.19,.03,.085,.225,.045,j%2?oro:laca,0,0,j%2?.28:-.28);
      b.add('box',0,0,0,.91,.91,.07,d<0?0xee574e:0x28b3ee,0,0,pi/4);
      b.add('box',0,0,.06,.67,.67,.05,marfil,0,0,pi/4);
      flor(b,0,0,.14,.64,d<0?0xc23941:0x227abb);
    }else if(id==='katsuoji')daruma(b,0,0,1.25);
    else if(id==='ginkakuji'){
      b.add('sph',0,0,0,1.25,1.25,.28,0xffde74);
      if(d<0)b.add('sph',.24,.1,.17,1.12,1.12,.22,0x343364);
      else for(let j=0;j<3;j++)b.add('ico1',-.23+Math.sin(j*2)*.19,.3-j*.31,.15,.22,.22,.055,0xf2b449);
    }else if(id==='yasaka'){
      abanico(b,0,-.5,.99,.09*d,d<0?0xd42742:0x3281dd);
      b.add('cyl6',0,-.48,.1,.18,.14,.18,oro,0,pi/2);
    }else if(id==='nara'){
      const te=0xbf6a39;
      b.add('sph',0,0,0,1,1.09,.91,te);
      b.add('sph',0,-.21,.34,.76,.52,.34,marfil);
      b.add('sph',0,-.1,.53,.18,.13,.11,tinta);
      for(const h of [-1,1]){
        b.add('sph',h*.23,.07,.41,.15,.2,.09,tinta);
        b.add('sph',h*.25,.115,.47,.056,.059,.03,marfil);
        b.add('sph',h*.48,.39,0,.21,.52,.17,te,0,0,-.85*h);
        b.add('sph',h*.12,.32,.35,.09,.09,.06,marfil);
        if(d>0){
          b.seg([h*.19,.43,0],[h*.39,.89,0],.062,.061,oro);
          b.seg([h*.29,.68,0],[h*.14,.78,0],.062,.061,oro);
        }
      }
    }else if(id==='kasuga'){
      farol(b,0,0,0,.82,d<0?0xff941b:0x7edbd4);
      for(let j=0;j<8;j++){
        b.add('ico1',Math.sin(j)*.68,Math.cos(j)*.74,.21,.12,.12,.12,0xecff7d);
      }
    }else{
      for(let j=0;j<4;j++){
        const a=j*pi/2,r=.33;
        b.add('box',r*Math.cos(a),r*Math.sin(a),0,.54,.36,.08,[0xfa5b49,0x35bcd7,oro,0x7fd162][j],.31,.07,a+.52);
        b.add('box',r*Math.cos(a),r*Math.sin(a),.08,.34,.14,.05,marfil,0,0,a+.52);
      }
      b.add('sph',0,0,.17,.27,.27,.2,oro);
    }
    const o=pieza(b,id==='kasuga'?.58:.19);lados.push(o);rama.add(o);
  }
  const levantar=(t,elige)=>{
    halo.rotation.z=t*.56;
    lados.forEach((o,j)=>{
      const h=j?1:-1,u=t*3+j*pi,k=elige<0?0:j===elige?1:-1;
      o.position.set(h*(.79-.25*Math.max(0,k)),.22*Math.sin(u)+k*.32,.38*k);
      o.rotation.z=id==='zojoji'?h*t*(j?6:2):id==='katsuoji'?Math.sin(u)*.42:id==='nara'?.19*Math.sin(u*1.31):.12*Math.cos(u);
      if(id==='kinkakuji'){o.position.y+=.48*Math.sin(u);o.rotation.x=-.42*Math.cos(u);}
      if(id==='yasaka')o.rotation.y=.74*Math.sin(u*1.45);
      if(id==='ginkakuji')o.position.y=.42*Math.sin(u*.75);
      if(id==='kasuga')o.rotation.y=t*h;
      if(id==='chureito')o.position.x+=Math.sin(t*.8)*.29;
    });
  };
  return {g,levantar};
}
async function volver(A,i){
  const S=A.S,id=G.FZ_BOARDS[S.bi]?.id,leyenda=secretos[id],p=S.pl[i],m=S.mec,n=S.nodes[p.pos];
  if(!leyenda||!p.obj||m?.visitas?.[i]!=='usado'||m?.leyenda?.[i]||S.round<Math.max(4,Math.ceil(S.rounds*.48))||
    S.round>=S.rounds-1||S.test||!vigente(S)||n.k!=='blue'||n.mec||n.hub||S.marks?.[p.pos]||m.gold?.includes(p.pos)||
    window.localStorage?.kFzVisitas==='0'||window.localStorage?.kFzDespertar==='0')return;
  const st=S.st,libre=st.orbOn,calma=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||window.localStorage?.kFzCam==='0';
  const {g,levantar}=aparicion(id),[titulo,pregunta,...premios]=leyenda;
  const loc=p.obj.position.clone(), alto=(p.obj.userData.h||1.5)+1.28;
  const destino=loc.clone();destino.y+=alto;
  g.position.copy(destino);
  const foco=loc.clone();foco.y+=alto*.47;
  let t=0,k=calma?1:.01,op=-1;
  const mover=(_,dt)=>{if(!calma)t+=Math.min(dt,.06);g.scale.setScalar(k);levantar(t,op);};
  try{
    mover(0,0);S.board.add(g);st.upd.push(mover);
    if(!calma){
      st.orbOn=false;st.look(foco,st.portrait?Math.max(7,4.15/st.cam.aspect):7.5,2.64,0,true);
      await st.tween(845,(_,v)=>{k=suave(0,.74,v);});
    }
    if(!vigente(S))return;
    const humano=A.human(i);
    if(humano)K.VOZ?.travesia?.('asoma',st.host);
    const opcion=valor=>{
      const [nombre,detalle,dado]=dones[valor];
      return '<span class="fz-regalo">'+simbolo(valor)+'<b>'+nombre+'</b><small>'+detalle+'</small><em>'+(dado?'Próximo dado normal':'Una sola vez')+'</em></span>';
    };
    op=humano?await A.ask('<h3>'+titulo+'</h3><p>'+pregunta+'</p>',premios.map(opcion),[],'fz-encuentro fz-leyenda'):
      ((m.rito?.semilla||0)+i+S.round)%2;
    if(!vigente(S)||!premios[op])return;
    const elegido=premios[op];
    (m.leyenda||(m.leyenda={}))[i]=elegido;
    m.visitas[i]=elegido;A.hud();
    G.FZ_MECA?.util?.bell?.(op?932:622,0,.48,.048);
    if(!humano)await A.banner('<b>'+titulo+'</b><small>'+dones[elegido][1]+'</small>',1440,'gold nb');
    if(!calma&&vigente(S))await st.tween(790,(_,v)=>{
      k=1-suave(.44,1,v);
      g.position.lerpVectors(destino,loc,suave(.49,1,v));
      g.rotation.y=pi*2*suave(.43,1,v);
    });
  }finally{
    const j=st.upd.indexOf(mover);
    if(j>=0)st.upd.splice(j,1);
    g.removeFromParent();g.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
    st.orbOn=libre;
    if(!calma&&vigente(S))A.focus(i);
  }
}

async function encuentro(A,i){
  const S=A.S, m=S.mec, p=S.pl[i], n=S.nodes[p.pos], st=S.st;
  const id=G.FZ_BOARDS[S.bi]?.id, pacto=pactos[id];
  if(m?.visitas?.[i]==='usado')return volver(A,i);
  if(!pacto || !m || S.test || !vigente(S) || window.localStorage?.kFzVisitas==='0' ||
      window.localStorage?.kFzDespertar==='0' || S.round<3 || S.round>=S.rounds ||
      m.visitas?.[i] || n.mec || n.hub || n.k!=='blue' || S.marks?.[p.pos] ||
      m.gold?.includes(p.pos) || !p.obj || !S.board || st.s!==S.board)return;
  const [nombre,frase,...opciones]=pacto;
  const TH=T(), v=espiritu(id,st), grupo=new TH.Group(), libre=st.orbOn;
  const calma=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || window.localStorage?.kFzCam==='0';
  const lugar=p.obj.position.clone();
  let lado=lugar.x>0?-1:1;
  const distancia=d=>Math.min(Infinity,...S.pl.filter(q=>q!==p && q.obj?.visible)
    .map(q=>Math.hypot(q.obj.position.x-lugar.x-1.85*d,q.obj.position.z-lugar.z)));
  if(distancia(lado)<1.35 && distancia(-lado)>distancia(lado))lado=-lado;
  // El espíritu flota junto a la casilla, mirando al jugador. No se mueve la ficha.
  const destino=lugar.clone();
  destino.x+=lado*1.85; destino.y+=1.18; destino.z+=.12;
  const centro=lugar.clone().lerp(destino,.5);
  centro.y-=st.portrait ? .05 : .31;
  grupo.name='Visita · '+id;
  grupo.add(v.raiz);
  grupo.rotation.y=-lado*.32;
  let tiempo=0, entrada=calma?1:0, saludo=0;
  const dibujar=(_,dt)=>{
    tiempo+=calma?0:Math.min(dt,.07);
    saludar(v,id,tiempo,entrada,saludo);
    v.raiz.position.z=0;
    grupo.position.copy(destino);
    grupo.position.y+=.48*Math.sin(pi*entrada);
    grupo.position.x+=lado*.64*(1-entrada);
    grupo.scale.setScalar(.69*entrada);
  };
  const campana=G.FZ_MECA?.util?.bell;
  const boton=k=>{
    const [titulo,texto,tirada]=dones[k];
    return '<span class="fz-regalo">'+simbolo(k)+'<b>'+titulo+'</b><small>'+texto+'</small><em>'+
      (tirada?'Próximo dado normal':'Una sola vez')+'</em></span>';
  };
  try{
    S.board.add(grupo);
    dibujar(0,0);
    st.upd.push(dibujar);
    campana?.(523,0,.37,.032);
    campana?.(784,.12,.45,.026);
    if(!calma){
      st.orbOn=false;
      st.look(centro,st.portrait?Math.max(6,3.55/st.cam.aspect):5.85,3.18,0,true);
      await st.tween(780,(_,k)=>{
        entrada=suave(0,.57,k);
        saludo=.49*Math.sin(pi*suave(.45,1,k));
      });
      if(!vigente(S))return;
      st.burst(destino,[fiestas[id][4],oro,marfil],9,{spd:1.43,size:.19,life:570});
    }
    const humano=A.human(i);
    const eleccion=humano ? await A.ask('<h3>'+nombre+'</h3><p>'+frase+'</p>',
      opciones.map(boton),[],'fz-encuentro') :
      (S.rounds-S.round<=2 && !dones[opciones[1]][2] ? 0 : ((m.rito?.semilla??S.seed??0)+i+S.round)%2);
    if(!vigente(S) || !opciones[eleccion])return;
    const k=opciones[eleccion];
    (m.visitas || (m.visitas={}))[i]=k;
    A.hud();
    campana?.(988,0,.46,.028);
    if(!humano)await A.banner('<b>'+nombre+' · '+dones[k][0]+'</b><small>'+dones[k][1]+'</small>',1370,'gold nb');
    if(vigente(S) && !calma)await st.tween(470,(_,k)=>{
      saludo=.45*Math.sin(pi*suave(0,.66,k));
      entrada=1-suave(.35,1,k);
    });
  }finally{
    const j=st.upd.indexOf(dibujar);
    if(j>=0)st.upd.splice(j,1);
    grupo.removeFromParent();
    if(v.cerrar)v.cerrar();
    else v.raiz.children.forEach(o=>{o.geometry.dispose();o.material.dispose();});
    st.orbOn=libre;
    if(!calma && vigente(S))A.focus(i);
  }
}


G.FZ_DESPERTAR={
  encuentro, usar, ficha, carpa,
  setup:instalar, refresh:actualizar, round:ronda,
  espiritu, saludar,
  esPaso(S,a,b) {
    const p=partidas.get(S)?.paso;
    return !!(p?.activo && ((p.inicio===a && p.fin===b) || (p.inicio===b && p.fin===a)));
  }
};
})();
