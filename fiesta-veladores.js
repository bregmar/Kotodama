// Escenarios efímeros de feria. El mismo renderizador del tablero dibuja
// la función, con dos luces fijas en esta escena y un único reloj de pausa.
(() => {
'use strict';
const G=K.games, oro=0xffc14b,marfil=0xffefc7,tinta=0x2b1636;
const paletas={
 sensoji:['Koma de las linternas',0xe54c39,0x241a47,'Zuecos de Asakusa'],
 chureito:['Tengu de la cima',0xde4041,0x302b6a,'Pétalos del Fuji'],
 katsuoji:['Daruma de fuego',0xc93632,0x451938,'Cinta de Osaka'],
 kinkakuji:['Ryū del espejo',0x3fb494,0x112952,'Escamas de oro'],
 ginkakuji:['Usagi de plata',0x919dda,0x243265,'Piedra de luna'],
 yasaka:['Raijū del trueno',0x377fd3,0x311c66,'Rayo de Yasaka'],
 nara:['Shika del bosque',0xbb7050,0x17374b,'Hoja de arce'],
 shibuya:['Kitsune de neón',0xff654b,0x321450,'Pase nocturno'],
 kasuga:['Kodama del cedro',0x72bf89,0x103638,'Luz de luciérnaga'],
 zojoji:['Hō del alba',0xe86628,0x451836,'Pluma del alba']
};
const ficha=s=>paletas[G.FZ_BOARDS?.[s.bi]?.id]||['Goro',0xe7563a,0x251a4c,'Brújula'];
const vivos=new WeakMap();
function liberar(sc){
  const cosas=new Set();
  sc.traverse(m=>{if(m.geometry)cosas.add(m.geometry);if(m.material)cosas.add(m.material);});
  cosas.forEach(o=>o.dispose());
}
// Una superficie, sin copiar la pantalla ni crear una segunda cámara.
// Las ondas concéntricas alcanzan el cerco de oro después de cada acierto.
function lago(H){
  const m=new H.ShaderMaterial({
    uniforms:{t:{value:0},latido:{value:0}},
    vertexShader:`varying vec2 punto;
      void main(){
        punto=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec2 punto;
      uniform float t,latido;
      void main(){
        vec2 p=punto;
        float r=length(p);
        float a=sin(p.y*31.+t*2.2+p.x*3.5)+.62*sin(p.x*8.-p.y*19.-t*1.55);
        float veta=sin(r*11.-t*3.+a*.18);
        float seno=cos(p.x*3.21+1.7*a+p.y*1.6);
        float reflejo=smoothstep(.7,1.,seno)*smoothstep(.04,1.,abs(p.x)*.7);
        vec3 col=mix(vec3(.012,.069,.156),vec3(.025,.47,.52),.49+.19*veta+.083*a);
        col+=vec3(1.,.58,.13)*reflejo*.7;
        col+=vec3(.29,.79,.65)*smoothstep(.82,1.,veta)*(.37+latido);
        col*=.34+.66*smoothstep(.25,1.33,r);
        col=mix(col,vec3(1.,.64,.17),smoothstep(3.22,3.27,r));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  });
  const disco=new H.Mesh(new H.CircleGeometry(3.31,64),m);
  disco.scale.y=.88;disco.rotation.x=-Math.PI*.5;
  disco.position.y=.36;
  return disco;
}
function abrir(s,tipo) {
  const st=s.st,H=window.THREE,barra=st.host?.closest('#fzov');
  if(!barra||!H||!G.FZ_FX2||!G.FZ_BOARDS?.[s.bi]||st.render2||st.finTravesia||st.rescate||st.ahorro||localStorage.kFzTeatro==='0')return;
  const [nombre,piel,cielo]=ficha(s),id=G.FZ_BOARDS[s.bi].id;
  const sc=new H.Scene(),cam=new H.PerspectiveCamera(39,1,.05,70),B=G.FZ_FX2.B;
  const calma=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||localStorage.kCine==='0';
  const poner=(b,x=0,y=0,z=0,brillo=0)=>{
    const o=b.mesh({cast:false,m:{roughness:.7,emissive:oro,emissiveIntensity:brillo}});
    o.position.set(x,y,z);sc.add(o);return o;
  };
  let t=0, eco=0,modo=0,estrellas=0,alto=0,fin=false;
  const alas=[],cintas=[],sellos=[],orb=st.orbOn;
  const cerrar=()=>{
    if(fin)return;
    fin=true;vivos.delete(s);
    if(st.render2===pintar)st.render2=null;
    if(st.finFeria===cerrar)delete st.finFeria;
    barra.classList.remove('fz-en-isla');st.orbOn=orb;
    if(tipo==='deseo'&&estrellas&&!st.dead&&!calma&&G._fz()===s&&st.s===s.board){
      const p=s.pl[s.mec.feria.estrella]?.obj?.position;
      if(p)st.burst(p.clone().add(new H.Vector3(0,4.1,0)),['#ffcc4d','#fffbe5','#88edff'],32,{spd:3.6,g:3.7,size:.47,life:1750});
    }
    const j=st.upd.indexOf(paso);if(j!==-1)st.upd.splice(j,1);
    visitante?.cerrar?.();
    liberar(sc);
  };
  const espejo=tipo==='guardian'&&id==='kinkakuji';
  let agua,actor,visitante,lluvia,escudo,chispa,tesoros,ataque=0,inverso=1;
  function paso(_,dt){
    if(!dt||fin)return;
    t+=Math.min(dt,.06);eco=Math.max(0,eco-dt*1.7);
  }
  function pintar(r){
    const a=st.cam.aspect;
    if(cam.aspect!==a){cam.aspect=a;cam.updateProjectionMatrix();}
    const u=calma?0:t,golpe=calma?0:Math.sin(Math.PI*eco);
    const entrada=calma?1:Math.min(1,u/1.1);
    const distancia=Math.max(12.4,9.38/a)+.29*Math.cos(u*.56)+2.4*(1-entrada)**3-(tipo==='guardian'?.55*golpe:0);
    cam.position.set(.18*Math.sin(u*.61),2.6+golpe*.14,distancia);
    const lado=a>=1.5&&innerHeight<=560&&!(tipo==='guardian'&&st.finCuento);
    cam.lookAt(lado?distancia*a*.176:0,lado?2.55:2.32-distancia*(tipo==='guardian'&&st.finCuento ? .032 : .085),0);
    const arco=Math.sin(u*1.67);
    if(visitante){
      if(escudo){
        escudo.rotation.z=inverso*(u*(ataque===2?.56:.17)+golpe*.34);
        escudo.scale.setScalar(ataque===1?.79+.12*arco:ataque===2?1.04+.05*arco:.93);
        escudo.material.emissiveIntensity=(ataque===0?.22:.47)+golpe*.28;
      }
      G.FZ_DESPERTAR.saludar(visitante,id,u,1,modo===3?.53:golpe*.28);
      if(espejo){
        actor.position.set(.104*arco,2.89+.066*arco+.115*golpe,.33-golpe*.36);
        actor.rotation.y=.18*Math.sin(1.13*u+.52)+.082*inverso*golpe;
        agua.material.uniforms.t.value=u;
        agua.material.uniforms.latido.value=golpe;
      }else actor.position.set(0,2.94+arco*.12-(modo===3?.56:0),.28-golpe*.82);
      actor.scale.setScalar(id==='katsuoji'?1.11:1.31);
      alas.forEach((o,i)=>{
        o.position.y=2.37+.12*arco+(modo===1?.35:0)+golpe*.55;
        o.position.z=.8+golpe*.7;o.rotation.z=(i?1:-1)*(.34+.11*arco+golpe*.52);
      });
    }else if(actor){
      actor.rotation.y=.2*Math.sin(u*1.23);actor.position.y=.14+.08*arco+golpe*.18;
    }
    cintas.forEach((o,i)=>{o.rotation.z=.11*Math.cos(i+u*2);o.rotation.y=Math.sin(i+u)*.45;});
    if(lluvia){
      const k=calma?.55:(u*(estrellas?.77:.23))%1;
      lluvia.position.set(2.3-4.6*k,1.7-3.4*k,.8);
    }
    if(chispa){
      if(tipo==='deseo'){
        chispa.visible=!!estrellas;
        const cinta=cintas[s.mec.feria.estrella];
        if(estrellas&&cinta){
          const v=calma?0:eco*eco;
          chispa.position.set(cinta.position.x+v*3.8,cinta.position.y+.32+v*1.91,.77);
          chispa.scale.setScalar(1+.08*arco);
        }
      }else{
        chispa.rotation.z=inverso*(.36*u+golpe*.61);
        chispa.scale.setScalar(.94+.061*arco+golpe*.16);
        chispa.material.emissiveIntensity=.31+.25*golpe;
      }
    }
    if(tesoros){
      tesoros.position.y=.045*Math.sin(2.3*u);
      tesoros.material.emissiveIntensity=.24+.16*arco;
    }
    r.render(sc,cam);
  }
  try{
    sc.background=new H.Color(cielo);sc.fog=new H.Fog(cielo,13,33);
    const luz=new H.DirectionalLight(0xffe2ae,2.08);luz.position.set(-3,4,5);
    sc.add(luz,new H.HemisphereLight(0xfff3e9,0xc287f5,1.85));
    const tarima=B(),luna=B(),prado=B();
    tarima.add('cyl12',0,.06,0,10,.22,8,0x9e3041).add('cyl12',0,.2,0,9.8,.12,7.82,oro)
      .add('cyl12',0,.28,0,9.5,.08,7.6,0x8a3241).add('box',0,-.29,0,46,.21,34,0x182345);
    for(let i=-15;i<=15;i++){
      const x=i*1.6;
      prado.add('cone',x,.6,-7-Math.cos(i)*1.4,3.7,4+Math.cos(i*1.32)*3.4,4,0x352862);
      for(let j=0;j<4;j++)luna.add('ico',x+Math.sin(j*4+i),3+j*2+Math.sin(i*2+j),-9,.08,.09,.08,marfil);
      if(Math.abs(i)<2)continue;
      const y=4.35+Math.sin(i*1.5)*.4;
      tarima.add('box',x,1.9,-3,.13,5.8,.13,0x942743);
      luna.add('sph',x,y,-3,.75,1.02,.76,i%2?0xea4528:oro);
      for(const d of [-1,1])tarima.add('cyl',x,y+.46*d,-3,.49,.14,.49,tinta);
    }
    luna.add('sph',2.8,4.75,-7,4,4,.18,marfil);
    poner(luna,0,0,0,.3);poner(tarima);poner(prado);
    if(tipo==='guardian'){
      visitante=G.FZ_DESPERTAR.espiritu(id,st);
      if(espejo){
        agua=lago(H);
        sc.add(agua);
      }
      actor=visitante.raiz;sc.add(actor);
      const corona=B();
      for(let i=0;i<24;i++){
        const a=i*Math.PI/12,x=Math.sin(a),y=Math.cos(a);
        corona.add('box',x*2.78,2.7+y*2.78,-1.5,.055,i%2?.22:.7,.07,oro,0,0,-a);
      }
      // La corona interior se repliega al cubrir y rebota con el impacto.
      const marcas=B();
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6,x=Math.sin(a),y=Math.cos(a);
        marcas.add('ico',x*2.36,y*2.36,0,.23,.46,.164,j%2?marfil:oro,0,0,-a);
        marcas.add('box',x*2.08,y*2.08,0,.69,.035,.056,oro,0,0,-a);
      }
      chispa=poner(marcas,0,2.7,-1.26,.3);
      escudo=poner(corona,0,2.7,0,.25);
      escudo.geometry.translate(0,-2.7,0);
      if(!espejo)for(const d of [-1,1]){
        const mano=B().add('sph',0,.02,0,1.12,1.13,1.03,piel);
        for(let i=0;i<3;i++)mano.add('sph',-.34+i*.34,.28,.36,.41,.53,.51,piel);
        mano.add('sph',-.41*d,-.01,.43,.46,.65,.42,piel);
        mano.add('cyl',0,-.46,0,1.02,.32,1.02,tinta).add('cyl',0,-.34,0,1.05,.09,1.05,oro)
          .add('cyl',0,-.62,0,.98,.08,.98,oro);
        alas.push(poner(mano,d*2.03,2.4,.8));
      }
    }else if(tipo==='puesto'){
      const puesto=B(),zorro=B();
      for(let i=-5;i<=5;i++){
        puesto.add('box',i*.67,4.51,-.4,.675,.19,3,i%2?0xae3853:marfil,0,.21)
          .add('sph',i*.67,4.11,1,.66,.58,.38,i%2?0xae3853:marfil);
      }
      puesto.add('box',0,1.28,.95,6.7,.31,.93,0x8a3743).add('box',0,.62,.85,6,1.28,.66,0x522c47);
      zorro.add('sph',0,2.77,0,2.22,1.77,1.64,0xcf6233).add('sph',0,1.64,0,1.8,1.67,1.14,0x286d83)
        .add('sph',0,2.42,.65,1.68,.83,.46,marfil).add('sph',0,2.52,.92,.31,.23,.19,tinta)
        .add('cone',0,3.72,0,2.28,.72,1.97,oro);
      for(const d of [-1,1]){
        puesto.add('cyl',3*d,2.4,-.19,.19,4.5,.19,0x92483a);
        zorro.add('cone',d*.82,3.41,0,.76,1.28,.7,0xc9552d,0,0,-.24*d);
        zorro.add('sph',d*.44,2.87,.781,.24,.34,.17,tinta).add('sph',d*.44-.04,2.95,.86,.084,.1,.07,marfil)
          .add('sph',d*.72,2.58,.72,.32,.14,.13,0xf07864).add('sph',d*.78,1.52,1,.52,.38,.56,marfil);
        puesto.add('sph',d*2.04,1.9,.9,1,.89,1,d<0?0x67dec2:0xbd6694)
          .add('cyl',d*2.04,2.3,.9,.71,.19,.74,oro);
      }
      const tesoro=B();
      for(const d of [-1,1]){
        // Cierre trenzado y etiqueta de papel en cada vasija.
        puesto.add('sph',d*2.04,2.1,.9,.925,.092,.943,oro)
          .add('box',d*2.04,1.86,1.42,.32,.47,.054,marfil)
          .add('box',d*2.04,1.86,1.46,.154,.154,.037,0xcd4538,0,0,.785);
        zorro.add('sph',d*.43,3.11,.714,.29,.091,.15,marfil,0,0,d*.19)
          .add('box',d*.205,1.78,.63,.11,.749,.128,oro,0,0,-d*.59);
        for(let j=0;j<3;j++)tesoro.add('cyl12',d*(1.88+j*.16),2.52+.19*Math.sin(j),.92,.28,.085,.28,oro,0,.21,.36*d);
        for(let j=0;j<7;j++)tesoro.add('ico',d*(2+.84*Math.sin(3*j)),2.87+.36*Math.cos(j),.87,.099,.21,.075,marfil);
      }
      tesoros=poner(tesoro,0,0,0,.27);poner(puesto);actor=poner(zorro);
    }else{
      const bambu=B(),rastros=B();
      for(let i=-2;i<=2;i++){
        const x=i*1.26;
        for(let k=0;k<5;k++){
          const y=k*1.02+.91;
          bambu.add('cyl',x,y,-.75,.13,1.03,.13,0x489870).add('cyl',x,y+.45,-.75,.18,.1,.18,0xb5df7e);
          for(const d of [-1,1])bambu.add('sph',x+.29*d,y+.38,-.77,.79,.156,.25,0x75b85c,0,0,.5*d);
        }
      }
      poner(bambu);
      for(let i=0;i<4;i++){
        const b=B().add('box',0,-.78,0,.68,1.52,.08,parseInt(tintas[i].slice(1),16));

        b.add('cyl',0,.14,0,.03,.57,.03,oro);
        const o=poner(b,(i-1.5)*1.22,3.97-(i%2)*.35,.3);o.visible=false;cintas.push(o);
        const luna=B().add('sph',0,-.69,.065,.46,.46,.07,oro).add('sph',.053,-.62,.093,.33,.34,.07,tinta);
        const koi=B().add('sph',0,-.68,.08,.41,.64,.09,marfil).add('cone',0,-1.08,.08,.45,.3,.1,oro).add('sph',-.065,-.53,.14,.11,.1,.05,tinta);
        const ave=B().add('cone',0,-.85,.08,.23,.62,.1,marfil);
        for(const d of [-1,1])ave.add('box',d*.13,-.78,.08,.17,.57,.07,marfil,0,0,-d*.48);
        sellos.push([luna,koi,ave].map(b=>{const m=poner(b);o.add(m);return m;}));
      }
      for(let i=0;i<27;i++){
        const x=i*3.7%14-7,y=1.7+i*5.63%5;
        rastros.add('sph',x,y,0,.12,.14,.13,marfil).add('cone',x+.18,y+.14,0,.078,.49,.076,oro,0,0,-.96);
      }
      const cometa=B().add('ico',0,0,0,.51,.51,.32,marfil);
      for(let j=0;j<5;j++){
        const a=j*2*Math.PI/5;
        cometa.add('cone',.252*Math.sin(a),.252*Math.cos(a),0,.28,.426,.16,oro,0,0,-a);
      }
      for(let j=1;j<=13;j++)cometa.add('ico',j*.125,.068*j+.086*Math.sin(j*.52),-.144,
        .129-.006*j,.139-.006*j,.06,j%2?marfil:oro);
      chispa=poner(cometa,0,0,0,.42);chispa.visible=false;
      lluvia=poner(rastros,0,0,0,.41);
    }
    st.orbOn=false;st.finFeria=cerrar;st.render2=pintar;
    st.upd.push(paso);barra.classList.add('fz-en-isla');
    const show={nombre,cerrar,ataque(k,color,j){
      ataque=k;inverso=j?-1:1;
      escudo?.material.emissive.setHex(color);
    },actualizar(k,n=0){modo=k;visitante?.pulso?.(k);eco=1;estrellas=k===3;
      cintas.forEach((o,i)=>{o.visible=i<n;sellos[i].forEach((m,j)=>m.visible=j===s.mec.feria.firmas[i]);o.scale.setScalar(estrellas&&i===s.mec.feria.estrella?1.26:1);});}};
    vivos.set(s,show);
    return show;
  }catch(e){cerrar();console.warn('Puesto de feria',e);}
}
const tintas=['#ff727b','#58d7ff','#ffd85b','#7be6a2'];
// Un lote para la procesión entera y otro para sus aros. Los faroles
// siguen el punto donde estaba cada persona, no la cámara.
function cortejo(s,f,inicio){
  const H=window.THREE,B=G.FZ_FX2?.B,st=s.st;
  if(!B||!s.board||!s.pts?.length||!H||!st.host||localStorage.kFzTeatro==='0')return;
  const desfile=inicio!==false, suave=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const lote=(b,n)=>{
    const m=b.mesh({cast:false,m:{roughness:.8,emissive:oro,emissiveIntensity:.19}});
    const x=new H.InstancedMesh(m.geometry,m.material,n);
    x.frustumCulled=false;s.board.add(x);return x;
  };
  const eliminar=m=>{s.board.remove(m);m.dispose?.();m.geometry.dispose();m.material.dispose();};
  const q=new H.Object3D();
  const situar=(m,i,x,y,z,k)=>{
    q.position.set(x,y,z);q.scale.setScalar(k);q.updateMatrix();m.setMatrixAt(i,q.matrix);
    m.instanceMatrix.needsUpdate=true;
  };
  let aro,grupo,tiempo=0;
  if(desfile){
    const b=B();
    for(let j=0;j<18;j++){
      const a=j*Math.PI/9;
      b.add('box',Math.sin(a),0,Math.cos(a),.32,j%3?.09:.24,.096,j%3?oro:marfil,0,a,0);
    }
    aro=lote(b,f.luces.length);
    f.luces.forEach((i,j)=>{const p=s.pts[i];situar(aro,j,p.x,p.y+.48,p.z,1.03);});
    if(inicio&&!suave&&!st.ahorro&&!st.rescate){
      const b=B().add('sph',0,0,0,.78,.86,.72,marfil).add('cone',0,-.27,0,.93,.62,.85,0xaf71e4);
      for(const d of [-1,1])b.add('box',.135*d,.05,.34,.073,.172,.08,tinta).add('cone',.22*d,.36,0,.21,.31,.19,oro)
        .add('box',.235*d,-.053,.285,.09,.042,.035,0xff7a7b);
      b.add('box',-.28,-.24,0,.53,.12,.19,0xa1f9da,0,0,.22)
        .add('box',-.62,-.27,0,.21,.081,.11,0xdcfffb,0,0,-.41);
      grupo=lote(b,100);
      for(let i=0;i<100;i++)grupo.setColorAt(i,new H.Color([0xffffff,0xffcabc,0x9cfbea,0xffe3a6,0xdbccff][i%5]));
    }
  }else{
    const b=B().add('sph',0,0,0,1.39,1.75,1.39,marfil);
    for(let j=-3;j<=3;j++){
      const w=1.438*Math.sqrt(1-.047*j*j);
      b.add('cyl12',0,.19*j,0,w,.025,w,0xa9783a);
    }
    for(const d of [-1,1])b.add('cyl',0,.78*d,0,.84,.15,.84,0x4c2641)
      .add('cyl',0,.67*d,0,.97,.064,.97,oro);
    b.add('cyl',0,-.96,0,.052,.24,.052,0x652b39).add('sph',0,-1.16,0,.22,.4,.22,oro);
    for(let j=0;j<5;j++){
      const a=j*1.257;
      b.add('sph',Math.sin(a)*.19,Math.cos(a)*.19,.676,.19,.39,.085,0xfffbce,0,0,-a);
    }
    grupo=lote(b,f.faroles.length);
    f.faroles.forEach((c,i)=>grupo.setColorAt(i,new H.Color([0xff6749,0x60ffd6,oro][c])));
    grupo.material.emissiveIntensity=.37;
  }
  const dur=desfile?5.4:3.4;
  // Un velo de índigo detrás de los indicadores. Ninguna luz extra.
  if(grupo&&!suave)st.host.classList.add('fz-crepusculo');
  const paso=(_,dt)=>{
    tiempo+=dt||0;
    if(aro&&s.round>f.hasta){eliminar(aro);aro=null;}
    if(grupo&&tiempo>dur){
      st.host.classList.remove('fz-crepusculo');eliminar(grupo);grupo=null;
    }
    if(!aro&&!grupo){
      const j=st.upd.indexOf(paso);if(j>=0)st.upd.splice(j,1);return;
    }
    if(!grupo)return;
    const u=tiempo/dur,k=Math.min(1,u*6,(1-u)*6);
    const ori=s.pl[desfile?f.guia:s.cur]?.obj?.position||s.pl[s.ord?.[0]||0].obj.position;
    q.quaternion.copy(st.cam.quaternion);
    for(let i=0;i<grupo.count;i++){
      if(desfile){
        const fila=Math.floor(i/20),x=(f.senda?-1:1)*(1.34*(i%20-10)+u*27-12-fila*.42),z=1.49*(fila-2);
        const ola=Math.sin(x*.47+fila*.67+tiempo);
        const altura=.26*Math.sin(i+tiempo*4)+.47*Math.sin(x*.65+fila)+.72*ola;
        const escala=.78+.17*Math.cos(i*3.63);
        situar(grupo,i,ori.x+x,ori.y+2.7+altura,ori.z+z+.82*ola+.39*Math.sin(x*.6),k*escala);
      }else{
        const p=s.pl[i].obj.position,c=f.faroles[i];
        situar(grupo,i,p.x+(c-1)*u*4+i*.42,p.y+2+u*(suave?1:4),p.z-(i%2)*1.2,k*(c===f.tesoro?1.42:.89));
      }
    }
  };
  paso(0,.01);st.upd.push(paso);
}
G.FZ_NOCHE={abrir,cortejo,ficha,ver:s=>vivos.get(s)};
})();
