// Escultura de los nueve vehículos del tablero de tvOS. Dos o tres lotes de
// triángulos por viaje. Sólo sus transformaciones cambian durante el recorrido.
(function(){
const V=K.games.FZ_DESPLAZA, tau=2*Math.PI;
V.soporte=function(id,h,quieto){
  if(!V.perfiles[id]||V.pie(id)||id==='hakuryu'||localStorage.kFzMonturas==='0'||localStorage.kFzPaso==='0')return null;
  const [tipo,sombra,medio,luz,vel]=V.perfiles[id],T=window.THREE,g=new T.Group();
  const cs=[sombra,medio,luz,0xfff8ed].map(c=>new T.Color(c));
  g.userData.mats=[];
  // Superficie paramétrica por franjas. Los colores se interpolan en espacio lineal.
  function lote(trazar){
    const pt=[],rgb=[],tri=[];
    function red(n,m,fn){
      const base=pt.length/3;
      for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
        const [x,y,z,t]=fn(i/n,j/m),f=Math.min(3,Math.max(0,t)),b=f|0;
        const a=cs[b],c=cs[Math.min(3,b+1)],p=f-b;
        pt.push(x*h,y*h,z*h);rgb.push(a.r+(c.r-a.r)*p,a.g+(c.g-a.g)*p,a.b+(c.b-a.b)*p);
        if(i&&j){const k=base+j*(n+1)+i;tri.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
      }
    }
    trazar(red);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pt,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(tri);
    const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true});
    mat.forceSinglePass=true;
    const o=new T.Mesh(geo,mat);g.add(o);g.userData.mats.push(mat);return o;
  }
  // Gota afinada en sus dos extremos, facetada por dentro y clara en el lomo.
  const gota=(red,x,y,z,r,alto,dx,dz,color)=>red(6,6,(u,v)=>{
    const a=tau*u,b=r*Math.sin(v*Math.PI)**.78;
    return [x+dx*v+b*Math.cos(a),y+alto*v,z+dz*v+b*Math.sin(a),color+.75*v+.18*Math.sin(a)];
  });
  function brillo(segs,centro,halo,radio){
    const {boltGeo,boltMat}=K.games.FZ_RAYO;
    const mat=boltMat(centro,halo,radio);
    // El selector se compone sobre transparencia. La intensidad real
    // equivale al alfa del destello, sin un rectángulo negro en el contorno.
    mat.fragmentShader=mat.fragmentShader.replace('vB * uI, 1.', 'vB * uI, min(1., (core + glow)*vB*uI*1.9)');
    mat.forceSinglePass=true;
    const o=new T.Mesh(boltGeo(segs),mat);
    g.userData.mats.push(mat);g.add(o);return o;
  }
  let anima;
  if(tipo==='fuego'||tipo==='zorro'){
    const azul=tipo==='zorro';
    cs[0].setHex(azul?0x453090:0xa51545);cs[1].setHex(azul?0x159bbf:0xff4a24);
    cs[2].setHex(azul?0x85fff1:0xffbf24);
    // Lenguas de sección oval. La cresta vira a marfil. Los dos lados
    // se recogen debajo de las patas y se abren al remontar la estela.
    const llama=(red,s,d,larga)=>{
      red(9,17,(u,v)=>{
        const a=tau*u,b=Math.sin(Math.PI*v)**.63,w=(.17-.05*d)*b*(1.22-.65*v);
        const x=.02+.30*d+v*(.70-.45*d)+.097*v*Math.sin(8*v+d*3);
        const y=-.14-.124*d+.07*Math.cos(5*v+d)+(.48-.16*d)*v**3;
        const hacia=.31-v*(.75+.31*d+(larga?.32:0));
        return [s*(x+w*Math.cos(a)),y+w*.83*Math.sin(a),hacia+w*.68*Math.cos(a),
          .75+1.43*v+.81*Math.sin(a)+.17*Math.cos(a)-d*.31];
      });
    };
    lote(red=>{for(const s of [-1,1])for(const d of [0,.48,1])llama(red,s,d,azul)});
    const velos=[];
    for(const s of [-1,1])for(let j=0;j<3;j++){
      let ant;
      for(let i=0;i<=18;i++){
        const t=i/18,r=.14+j*.068+.54*t+.11*Math.sin(t*7+j*.79);
        const p=new T.Vector3(s*r*h,(-.08-.07*j+.29*t*t-.073*Math.sin(5*t))*h,(.18-(.89+.24*j)*t)*h);
        if(i)velos.push([ant,p,1.35-.88*t,.18+.66*Math.sin(Math.PI*t)]);
        ant=p;
      }
    }
    const luces=brillo(velos,azul?0xb4ffff:0xffed91,azul?0x11dbee:0xff5010,.106*h);
    const brasa=lote(red=>{
      for(const s of [-1,1]){
        for(let i=0;i<3;i++)gota(red,s*(.42+.13*i),-.16+.066*i,-.64-.14*i,.055,.18+.09*i,s*.049,-.16,1.45);
        red(4,15,(u,v)=>{
          const a=tau*u,r=.025*Math.sin(Math.PI*v);
          return [s*(.35+.49*v+r*Math.cos(a)),.04-.16*Math.sin(v*3.1)+r*Math.sin(a),.15-v*.96,2.75];
        });
      }
    });
    anima=a=>{
      luces.material.uniforms.uI.value=.66+.19*Math.cos(5*a);
      luces.scale.z=1+.11*Math.cos(4*a);luces.rotation.z=.075*Math.sin(5*a);
      brasa.position.y=.058*h*Math.sin(a*5);brasa.rotation.z=.082*Math.sin(4*a);brasa.scale.z=1+.12*Math.cos(4*a)};
  }else if(tipo==='ola'){
    // Rompiente cerrada. Las secciones curvadas de la espalda se reúnen
    // bajo el labio y los costados se afinan hasta cerrar ambas puntas.
    const agua=lote(red=>{
      red(38,32,(u,v)=>{
        const x=2*u-1,a=tau*v,b=Math.sin(u*Math.PI)**.48;
        const y=Math.sin(a),z=Math.cos(a),punta=Math.max(0,y)**3;
        const cresta=.055*Math.sin(x*11)+.038*Math.sin(19*x+.73);
        const r=.413+.044*Math.sin(x*9+1.8*y);
        return [x*.927,-.44+b*(y*r+.13*y+cresta*punta)+.024*x,
          -.09-.19*x*x+b*(z*(r+.13)+.31*punta-.12*y),
          .37+.94*y+.29*z+.65*punta+.12*Math.sin(a*7+x*16)];
      });
    });
    // Dos ondas viajan por la superficie en el propio sombreador. Una
    // franja de luz fina se rompe a medida que cambia el ángulo de vista.
    const mat=new T.ShaderMaterial({
      uniforms:{uT:{value:0},uH:{value:h},uI:{value:1}},side:T.DoubleSide,transparent:true,
      vertexShader:`varying vec3 vP;uniform float uT,uH;
        void main(){
          vec3 p=position/uH;
          float k=smoothstep(-.86,-.24,p.y);
          float ola=sin(10.*p.x+4.*p.z-uT)+.5*sin(15.*p.z+7.*p.x-uT*1.47);
          p.y+=.026*k*ola;
          p.z+=.034*k*sin(9.*p.x-1.3*uT+4.*p.y);
          vP=p;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p*uH,1.);
        }`,
      fragmentShader:`varying vec3 vP;uniform float uT,uI;
        void main(){
          vec3 p=vP;
          float k=smoothstep(-.91,.035,p.y);
          float q=p.y+.042*sin(10.*p.x+6.*p.z-uT)+.017*sin(23.*p.x+uT);
          float surco=sin(37.*q+5.*p.z-uT*1.9+1.2*cos(7.*p.x+uT));
          float faro=sin(19.*p.x+9.*p.z+12.*p.y+uT);
          float espuma=smoothstep(-.132,-.032,q+.043*faro);
          vec3 agua=mix(vec3(.028,.218,.58),vec3(.063,.83,.87),k*k);
          agua+=vec3(.064,.123,.17)*(.5+.5*faro)*k;
          agua+=vec3(.36,.59,.65)*smoothstep(.67,1.,surco)*(.46+.44*faro)*k;
          gl_FragColor=vec4(mix(agua,vec3(.96,.998,1.),espuma),uI*(.73+.25*k));
        }`
    });
    mat.forceSinglePass=true;
    agua.material.dispose();agua.material=mat;g.userData.mats[0]=mat;
    const espuma=lote(red=>{
      for(let i=0;i<18;i++){
        const x=i/17*2-1,b=Math.sin(i/17*Math.PI)**.48;
        const y=-.47+b*(.56+.05*Math.sin(11*x)+.03*Math.sin(19*x));
        gota(red,x*.905,y-.099,.118-.26*x*x,.059,.138+.034*Math.sin(14*x),.018,.169,2.25);
      }
    });
    const sal=lote(red=>{
      for(const s of [-1,1])for(let i=0;i<7;i++){
        const t=i/6;
        gota(red,s*(.49+.44*t),-.033-.27*t+.138*Math.sin(5*t),.092-.365*t+.123*Math.cos(4*i),
             .021+.014*t,.094+.029*Math.sin(9*t),s*.049,.056,1.86);
      }
    });
    anima=a=>{
      mat.uniforms.uT.value=3.15*a;
      espuma.position.z=h*.061*Math.sin(3.3*a);espuma.position.y=h*.029*Math.cos(3.3*a);
      const t=a*1.39%1;sal.position.y=h*(.65*t*(1-t)-.13*t);
      sal.position.z=h*(.31*t-.06);sal.material.opacity=Math.sin(Math.PI*t)**.58;
      sal.scale.x=1+.13*t;
    };
  }else if(['nube','lluvia','trueno'].includes(tipo)){
    const trueno=tipo==='trueno',lluvia=tipo==='lluvia';
    if(!trueno)cs[2].setHex(lluvia?0x65eaff:0xffc350);
    lote(red=>{
      red(56,16,(u,v)=>{
        const a=tau*u,b=v*Math.PI,curva=.079*Math.cos(7*a)+.04*Math.sin(4*a);
        const r=Math.sin(b)*(.727+curva);
        return [r*Math.sin(a),-.171+.241*Math.cos(b)+curva*.88*Math.sin(b),.81*r*Math.cos(a),
          .69+.58*Math.cos(b)+.18*Math.sin(a)+.84*curva];
      });
      // Volutas dibujadas sobre la orilla y no esferas superpuestas.
      for(let i=0;i<7;i++) red(20,2,(u,v)=>{
        const a=tau*i/7+.37*(u-.5),q=6*u,r=.81-.19*u+.016*v;
        return [Math.cos(a)*r,-.218+.081*Math.sin(q)+.025*v,.82*r*Math.sin(a),1.35+.31*v];
      });
    });
    if(trueno){
      let semilla=511;
      const azar=()=>((semilla=Math.imul(semilla,1664525)+1013904223>>>0)/4294967296);
      const descarga=j=>{
        const ramas=[];
        for(const lado of [-1,1]){
          const a=new T.Vector3(.42*lado*h,-.184*h,(j?.138:-.14)*h);
          const b=new T.Vector3((.4+azar()*.21)*lado*h,-.83*h,(j?-.07:.15)*h);
          ramas.push(...K.games.FZ_RAYO.boltSegs(a,b,{depth:4,bp:.43,disp:.116*h,azar}));
        }
        return brillo(ramas,0xffefa4,0xff870a,.095*h);
      };
      const arco=descarga(0),eco=descarga(1);
      eco.material.uniforms.uI.value=.29;
      anima=a=>{
        const pulso=.5+.5*Math.sin(14.3*a+.8*Math.sin(8*a));
        arco.material.uniforms.uI.value=.085+.77*pulso*pulso;
        eco.material.uniforms.uI.value=.13+.61*(1-pulso);
        arco.rotation.y=.35*Math.sin(a*3.1);eco.rotation.y=-.52*Math.sin(a*2.1);
        arco.scale.y=.92+.08*pulso;eco.scale.y=1.08-.16*pulso;
      };
    }else if(lluvia){
      // Chorros desfasados. Cada grupo toca el suelo cuando nace su onda.
      const grupos=[];
      for(let j=0;j<3;j++){
        const fase=j*.322;
        const agua=lote(red=>{for(let i=0;i<6;i++){
          const a=i*1.047+fase,r=.42+.15*Math.sin(i*2.4+j*2);
          gota(red,r*Math.cos(a),-.44,.84*r*Math.sin(a),.018+.005*(i%3),.115+.034*(i%3),.021,.003,2.13);
        }});
        const ondas=lote(red=>{
          for(let i=0;i<6;i++){
            const a=i*1.047+fase,r=.42+.15*Math.sin(i*2.4+j*2);
            red(19,1,(u,v)=>{
              const d=.111+.023*v;
              return [r*Math.cos(a)+Math.cos(tau*u)*d,-.007,.84*r*Math.sin(a)+Math.sin(tau*u)*d,2.48+.32*v];
            });
          }
        });
        grupos.push({agua,ondas,fase});
      }
      anima=a=>{
        for(const z of grupos){
          const u=(a*1.76+z.fase)%1,v=Math.min(1,u/.63);
          z.agua.visible=u<.65;
          z.agua.position.y=h*.034-(1.15-.382*h)*v*v;
          z.agua.material.opacity=.98*Math.min(1,v*6,(1-v)*8);
          const t=(u+.4)%1;
          z.ondas.visible=t<.49;
          z.ondas.position.y=-1.15-.0244*h;
          z.ondas.scale.set(.95+.32*t,1,.95+.32*t);
          z.ondas.material.opacity=.91*Math.max(0,1-t*2.06);
        }
      };
    }else{
      const hilo=lote(red=>{
        for(let i=0;i<2;i++)red(48,3,(u,v)=>{
          const a=tau*u,r=.765+.082*i+.022*Math.sin(3*a);
          return [r*Math.cos(a),-.168-.14*i+.035*v+.079*Math.sin(2*a),.8*r*Math.sin(a),v>.6?3:2];
        });
      });
      anima=a=>{hilo.rotation.y=.43*Math.sin(2*a);hilo.position.y=.032*h*Math.sin(3*a)};
    }
  }else if(tipo==='brote'){
    const n=6;
    function corona(segunda){
      return lote(red=>{for(let i=0;i<n;i++)red(10,13,(u,v)=>{
        const x=u*2-1,a=tau*(i+(segunda?.5:0))/n,r=(segunda?.81:.59)*v;
        const w=x*.28*Math.sin(v*Math.PI)**.79;
        const punta=.3*v**2-.038*v**5*(1-Math.abs(x));
        return [Math.sin(a)*r+Math.cos(a)*w,-.051-.16*Math.sin(v*Math.PI)+.064*x*x+punta-(segunda?.107:0),
          Math.cos(a)*r-Math.sin(a)*w,.21+1.6*v+.37*(1-Math.abs(x))+(v>.9?.52:0)];
      })});
    }
    corona(true);const centro=corona(false);
    const polen=lote(red=>{for(let i=0;i<8;i++){
      const a=tau*i/8;gota(red,.62*Math.cos(a),-.042,.62*Math.sin(a),.024,.103,.052*Math.cos(a),.052*Math.sin(a),2.09);
    }});
    anima=a=>{centro.rotation.y=.17*Math.sin(a*2);polen.rotation.y=.66*a;polen.position.y=.05*h*Math.cos(4*a)};
  }else{
    const papel=tipo==='papel';
    if(!papel)cs[1].setHex(0xa994ed);
    // Viento en espiral para Tengu, plumas plegadas con raquis para Grulla.
    function abanico(exterior){
      return lote(red=>{
        if(papel){
          for(const s of [-1,1])for(let i=0;i<4;i++)red(4,6,(u,v)=>{
            const l=u*2-1,b=.136*Math.sin(Math.PI*v)**.67;
            return [s*(.003+.066*i+v*(.78-.16*i)+l*b),-.113+.27*v*v-.087*i+.052*(1-Math.abs(l))+(exterior?-.081:0),
              .16-v*(.45+.26*i)+l*b+.066*i*(1-v),exterior?.16+v:.88+v+.54*(1-Math.abs(l))];
          });
        }else for(let i=0;i<3;i++)red(40,4,(u,v)=>{
          const a=tau*(u*.79+i/3),b=Math.sin(u*Math.PI),r=(exterior?.57:.42)+.206*u;
          return [r*Math.cos(a),-.51+.5*u+.13*b*v-(exterior?.079:0),r*Math.sin(a),.2+v*.99+u*.79];
        });
      });
    }
    const base=abanico(true),ala=abanico(false);
    const aire=[];
    for(let j=0;j<4;j++){
      let previo;
      for(let i=0;i<=20;i++){
        const t=i/20,a=4.9*t+j*1.57,r=.42+.29*t;
        const p=papel ? new T.Vector3((j%2?1:-1)*(.026+.73*t)*h,
          (-.085+.16*t*t-.11*(j>>1))*h,(.17-t*(.64+.43*(j>>1)))*h):
          new T.Vector3(Math.cos(a)*r*h,(-.49+.53*t)*h,Math.sin(a)*r*h);
        if(i)aire.push([previo,p,.46+.44*Math.sin(t*Math.PI),.06+.49*Math.sin(t*Math.PI)]);
        previo=p;
      }
    }
    const luz=brillo(aire,papel?0xfffbca:0xd6f5ff,papel?0xff813a:0x8665ff,.079*h);
    anima=papel?a=>{ala.rotation.x=.097*Math.sin(3*a);ala.position.y=.032*h*Math.cos(3*a)}:
      a=>{luz.rotation.y=.98*a;ala.rotation.y=1.12*a;base.rotation.y=.64*a;ala.position.y=.036*h*Math.cos(3*a)};
  }
  for(const [i,m] of g.userData.mats.entries())if(!m.uniforms){
    const tenue=tipo==='viento'||tipo==='papel'||tipo==='fuego'||tipo==='zorro';
    if(tenue||tipo==='lluvia'&&i>0){
      m.depthWrite=false;
      m.opacidadViaje=m.opacity=tenue?(i===0?.39:.66):.87;
    }
  }
  if(!quieto)g.userData.animar=t=>anima(t*vel);
  return g;
};
})();

// Los que viajan sin vehículo llevan el efecto en la misma raíz del personaje.
(function(){
const V=K.games.FZ_DESPLAZA;
V.rastro=function(g,id,h,quieto){
  if(quieto||localStorage.kFzMonturas==='0'||localStorage.kFzPaso==='0')return;
  const dragon=id==='hakuryu',sakura=id==='geisha';
  if(!dragon&&!sakura)return;
  const T=window.THREE,xyz=[],rgb=[],ix=[],tau=Math.PI*2;
  if(sakura){
    // Una sola malla para el sendero. Guardar los puntos en el espacio del
    // tablero y devolverlos al espacio local al dibujar, incluso al cambiar
    // de pendiente y girar. Ningún pétalo gira alrededor de la jugadora.
    const flores=[],base=[],fondo=new T.Color(0xff658f),crema=new T.Color(0xfff6db);
    const cant=24,plantas=6;
    for(let i=0;i<cant;i++){
      flores.push({x:0,y:0,z:0,vida:2,s:1,c:0});
      const b=base.length/3;
      for(let j=0;j<=plantas;j++){
        const t=j/plantas;
        for(const lado of [-1,0,1]){
          base.push(lado*.047*Math.sin(Math.PI*t)**.66,.018*t*t+.009*Math.abs(lado),.139*(t-.47)-.021*(1-Math.abs(lado))*t**5);
          const color=fondo.clone().lerp(crema,.08+.85*t-.035*lado+.063*(i%3));
          rgb.push(color.r,color.g,color.b);
          if(j&&lado!==-1){const k=b+3*j+lado+1;ix.push(k-4,k-3,k,k-4,k,k-1)}
        }
      }
    }
    const geo=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(new Float32Array(base.length),3);
    geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(ix);
    const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.9,depthWrite:false});
    mat.forceSinglePass=true;
    const flor=new T.Mesh(geo,mat);flor.name='Estela-geisha';flor.visible=false;flor.frustumCulled=false;g.add(flor);
    let n=0,x=0,z=0,vivas=0;
    const inv=new T.Matrix4(),p=new T.Vector3();
    return {avance:0,pulso(dt,_,off){
      if(!vivas&&!this.avance)return;
      const paso=Math.min(.1,Math.max(0,dt)),a=g.position;
      const salto=vivas&&Math.hypot(x-a.x,z-a.z)>h*1.5;
      if(off||salto){
        this.avance=vivas=0;flor.visible=false;pos.array.fill(0);
        for(const f of flores)f.vida=2;
        return;
      }
      if(this.avance>0&&(!vivas||Math.hypot(x-a.x,z-a.z)>h*.151)){
        x=a.x;z=a.z;
        for(let j=0;j<2;j++){
          const f=flores[n%cant],ang=n*2.39996,radio=h*(.095+.21*(.5+.5*Math.sin(7.82*n)));
          f.x=x+radio*Math.cos(ang);f.y=a.y+h*(.015+.008*Math.cos(n));f.z=z+radio*Math.sin(ang);
          f.c=Math.cos(ang+.7);f.s=Math.sin(ang+.7);f.vida=0;n++;
        }
      }
      this.avance=Math.max(0,this.avance-paso);
      g.updateMatrix();inv.copy(g.matrix).invert();
      vivas=0;
      for(let i=0;i<cant;i++){
        const f=flores[i],ini=i*9*(plantas+1),fin=ini+9*(plantas+1);
        if(f.vida>=1)continue;
        const t=f.vida=Math.min(1,f.vida+paso/.94);
        if(t>=1){pos.array.fill(0,ini,fin);continue}
        vivas++;
        const k=Math.min(1,t*7,(1-t)*2.2),r=h*k*k*(3-2*k);
        const cae=Math.max(0,1-t*3);
        for(let j=ini;j<fin;j+=3){
          const dx=base[j],dz=base[j+2];
          p.set(f.x+r*(dx*f.c+dz*f.s),f.y+r*base[j+1]+h*.093*cae*cae,f.z+r*(dz*f.c-dx*f.s)).applyMatrix4(inv);
          pos.array[j]=p.x;pos.array[j+1]=p.y;pos.array[j+2]=p.z;
        }
      }
      flor.visible=vivas>0;pos.needsUpdate=true;
    }};
  }
  const tonos=[0x3c8eda,0x8bfcff,0xfff4b5].map(c=>new T.Color(c));
  function banda(n,fn){
    const base=xyz.length/3;
    for(let j=0;j<=n;j++){
      for(const lado of [-1,1]){
        const [x,y,z,c]=fn(j/n,lado),t=tonos[c];
        xyz.push(x,y,z);rgb.push(t.r,t.g,t.b);
      }
      if(j){const a=base+2*j;ix.push(a-2,a-1,a,a,a-1,a+1)}
    }
  }
  if(dragon){
    for(let j=0;j<3;j++){
      banda(36,(u,l)=>{
        const a=j*tau/3+u*3.56,r=(.151+.144*u)*h,b=Math.sin(u*Math.PI);
        return [r*Math.cos(a),r*Math.sin(a)+h*l*.045*b,-h*u*.64,l===1?2:u>.57?1:0];
      });
      for(let k=0;k<3;k++)banda(4,(u,l)=>{
        const a=j*tau/3+k*.65,r=(.19+.05*k)*h,w=(1-Math.abs(2*u-1))**2;
        return [r*Math.cos(a)+l*h*w*.054,r*Math.sin(a)+.14*h*(u-.5),-.22*h*k,u===.5?2:1];
      });
    }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(ix);
  const m=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false});
  if(dragon)m.blending=T.AdditiveBlending;
  m.forceSinglePass=true;
  const capas=[];
  for(let i=0;i<(dragon?3:2);i++){
    const o=new T.Mesh(geo,i?m.clone():m);
    o.visible=false;o.name='Estela-'+id;g.add(o);capas.push(o);
  }
  const rumbo=new T.Vector3(),eje=new T.Vector3(0,0,-1);
  let reloj=0,peso=0;
  return {avance:0,pulso(dt,tramos,off){
    const d=Math.max(0,Math.min(.1,dt));
    peso=off?0:peso+((this.avance>0?1:0)-peso)*(1-Math.exp(-d*(this.avance>0?13:8)));
    this.avance=off?0:Math.max(0,this.avance-d);
    if(peso<.006&&!capas[0].visible)return;
    reloj=(reloj+d)%1000;
    for(let j=0;j<capas.length;j++){
      const o=capas[j];o.visible=peso>=.006;
      if(!o.visible)continue;
      if(dragon){
        if(!tramos){o.visible=false;continue}
        const k=Math.floor((tramos.length-1)*(.57+j*.19));
        o.position.copy(tramos[k]);
        rumbo.subVectors(tramos[k],tramos[k-1]).normalize();
        o.quaternion.setFromUnitVectors(eje,rumbo);
        o.rotateZ(2.64*reloj+1.83*j);
        o.material.opacity=peso*(.68+.12*j);
      }
    }
  }};
};
})();
