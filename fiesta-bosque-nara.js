// Nara · Al ras del trébol. La escena conserva la luz y la cámara del tablero.
// Las hojas, pétalos, briznas y estambres son superficies distintas reunidas
// por material. No hay texturas externas salvo el ciervo del propio parque.
(() => {
'use strict';
const G=K.games;
const {sin,cos,PI}=Math, tau=2*PI;
const sat=x=>Math.max(0,Math.min(1,x));
const suave=x=>sat(x)**2*(3-2*sat(x));
const mezclar=(a,b,t)=>a+(b-a)*t;

// Coordenadas locales del ciervo ya normalizado por FZ_CIERVO.load. La cabeza
// está girada de origen. Las bisagras derecha e izquierda son asimétricas.
const gesto=`
uniform vec4 gestoNara;
uniform vec4 orejasNara;
varying vec3 sitioNara;
mat3 naraX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
mat3 naraY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 naraZ(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
mat3 giroCuello(vec3 p){
  float w=smoothstep(.365,.515,p.y)*(1.-smoothstep(.19,.32,p.x)*(1.-smoothstep(.58,.73,p.y)));
  return naraY(w*gestoNara.x)*naraX(w*gestoNara.y)*naraZ(w*gestoNara.z);
}
mat3 giroOrejas(vec3 p){
  float iz=smoothstep(.265,.362,-p.x)*smoothstep(.69,.85,p.y);
  float de=smoothstep(.122,.24,p.x)*smoothstep(.676,.832,p.y);
  return naraZ(iz*orejasNara.x+de*orejasNara.y)*naraX(iz*orejasNara.z+de*orejasNara.w);
}
`;
const pelaje=`
uniform vec4 gestoNara;
varying vec3 sitioNara;
float granoNara(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));
  q+=dot(q,q.yzx+19.19);
  return fract((q.x+q.y)*q.z);
}
`;
function ciervo(T,datos,indice){
  const giro={value:[0,0,0,0]},orejas={value:[0,0,0,0]};
  const m=new T.MeshStandardMaterial({map:datos.map,roughness:.88});
  m.customProgramCacheKey=()=> 'nara-guardian-rocio-2';
  m.onBeforeCompile=sh=>{
    sh.uniforms.gestoNara=giro;
    sh.uniforms.orejasNara=orejas;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+gesto)
      .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
      objectNormal=giroCuello(position)*giroOrejas(position)*objectNormal;`)
      .replace('#include <begin_vertex>',`
      sitioNara=position;
      vec3 bisagra=position.x<-.10?vec3(-.267,.766,-.056):vec3(.145,.771,.057);
      vec3 cuello=vec3(-.04,.435,.015);
      vec3 mov=giroOrejas(position)*(position-bisagra)+bisagra;
      vec3 transformed=giroCuello(position)*(mov-cuello)+cuello;
      `);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+pelaje)
      .replace('#include <map_fragment>',`
      // Un nivel de textura más suave al fondo, sin un segundo render.
      #ifdef USE_MAP
        float distanciaN=smoothstep(12.,20.,length(vViewPosition));
        diffuseColor*=texture2D(map,vMapUv,distanciaN*.94);
      #endif
      vec3 qN=sitioNara;
      bool izN=qN.x<-.126;
      vec3 dN=qN-(izN?vec3(-.248,.607,.183):vec3(.011,.607,.247));
      vec2 ladoN=izN?vec2(.69,.724):vec2(.976,-.218);
      vec2 ojoN=vec2(dot(dN.xz,ladoN),dN.y)/vec2(.063,.059);
      float cercaN=1.-smoothstep(.049,.066,abs(dot(dN.xz,vec2(-ladoN.y,ladoN.x))));
      float margenN=1.-smoothstep(.91,1.19,length(ojoN));
      float mascaraN=margenN*cercaN;
      float joyaN=mascaraN*(1.-smoothstep(.045,.19,diffuseColor.r));
      float pestanaN=.13*ojoN.x*ojoN.x-.1;
      float cierreN=1.-smoothstep(-.08,.06,abs(ojoN.y-pestanaN)-(1.-gestoNara.w)*1.55);
      vec3 mielN=vec3(.98,.738,.545)*(.87+.045*ojoN.y);
      float trazoN=(1.-smoothstep(.025,.111,abs(ojoN.y-pestanaN)))*(1.-smoothstep(.67,.92,abs(ojoN.x)));
      float parpadoN=mascaraN*(1.-cierreN);
      diffuseColor.rgb=mix(diffuseColor.rgb,mielN,parpadoN);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.033,.012,.011),trazoN*mascaraN*gestoNara.w);
      float fibraN=0.;
      #ifdef USE_MAP
        fibraN=granoNara(floor(vMapUv*vec2(900.,1550.)))-.5;
      #endif
      diffuseColor.rgb*=1.+fibraN*.13*(1.-joyaN);
      `)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor=mix(roughnessFactor,.2,joyaN*cierreN);`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      float pelusaN=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.5);
      totalEmissiveRadiance+=diffuseColor.rgb*(.14+.45*pelusaN);
      float luzN=1.-smoothstep(.065,.142,length(ojoN-vec2(-.175,.3)));
      totalEmissiveRadiance+=vec3(1.8,1.6,1.4)*mascaraN*luzN*cierreN;
      `)
      .replace('#include <opaque_fragment>',`
      // La pestaña original sobresale del ojo. Al cerrar usamos luz de
      // pelaje en toda la zona, sin heredar el relieve oscuro de la pestaña.
      vec3 luzPielN=vec3(1.08,.846,.663)*(.90+.1*ojoN.y);
      vec3 lineaN=mix(luzPielN,vec3(.056,.021,.014),trazoN);
      outgoingLight=mix(outgoingLight,lineaN,mascaraN*smoothstep(.76,.98,gestoNara.w));
      #include <opaque_fragment>`);
  };
  const objeto=new T.Mesh(datos.geo,m);
  objeto.name='Ciervo del trébol';
  const x=indice?6.65:-6.1, escala=indice?6.95:7.11;
  objeto.position.set(x,indice?-2.0:-2.16,indice?-8.45:-7.66);
  objeto.rotation.y=indice?-.09:.54;
  objeto.scale.setScalar(escala);
  return {objeto,mirar(t,hacia,manada){
    if(manada){
      // La hierba alta oculta los apoyos. El hombro asciende al impulsar
      // la zancada y el cuello compensa, con retraso en las orejas.
      const u=suave((t-.22*indice)/5.75);
      const paso=sin(PI*u);
      const fase=u*10*PI+indice*.8;
      const centro=indice===2?-.6:indice?5.45:-6.1;
      objeto.position.x=centro+6.5*(u-.5);
      objeto.position.z=-7.4+.42*paso-(indice===2?1.25:0);
      objeto.position.y=(indice===2?-1.47:-2.16)+paso*.16*cos(fase);
      objeto.rotation.y=.36+.83*paso-.41*indice*(1-paso);
      const tam=indice===2?5.15:escala;
      objeto.scale.setScalar(tam);
      giro.value[0]=.39*Math.sin(.82*t+indice)-.24*paso;
      giro.value[1]=.18+.18*cos(1.17*t+indice)+paso*.08*sin(fase-.35);
      giro.value[2]=.13*cos(fase*.5)+.05*sin(t);
      giro.value[3]=suave((cos(t*1.67+indice*2.65)-.975)/.021);
      orejas.value[0]=.16*sin(fase-.69)*paso+.06*sin(1.83*t);
      orejas.value[1]=-.13*sin(fase-.94)*paso+.09*cos(t);
      orejas.value[2]=.14*cos(fase-.52)*paso;
      orejas.value[3]=.14*cos(fase-.93)*paso;
      objeto.scale.y*=1+.008*sin(2.15*t);
      return;
    }
    const h=t+indice*2.71;
    const baja=suave((cos(h*1.12)-.24)/.74);
    const resopla=sin(h*12.2)*suave((cos(h*1.12)-.72)/.22);
    const escucha=suave((cos(h*2.18)-.74)/.26);
    const parpado=suave((cos(h*(indice?1.71:1.43)+1.26)-.983)/.012);
    giro.value[0]=Math.atan2(hacia-x,9.6)*.34+sin(h*.93)*.065;
    giro.value[1]=-.055+.37*baja+.024*resopla+.018*sin(h*3.1);
    giro.value[2]=.115*sin(.96*h)+sin(h*2.5)*.036;
    giro.value[3]=parpado;
    orejas.value[0]=-.045*sin(3.1*h)+.25*escucha;
    orejas.value[1]=.035*sin(3.1*h+.5)-.2*suave((cos(h*2.18-.55)-.81)/.18);
    orejas.value[2]=.12*sin(1.97*h)+.24*escucha;
    orejas.value[3]=.12*sin(1.97*h+.35);
    objeto.scale.y=escala*(1+.008*sin(h*2.15));
  }};
}

function nara({s,T,pts,ligero,st,piso}){
  let vivo=true, semilla=87312;
  const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296);
  const reloj={value:0}, brisa={value:0}, ciervos=[];
  // Sombra de hojas y briznas cortas sobre la pradera ya existente. La
  // posición en metros mantiene el detalle estable al desplazar la cámara.
  if(piso?.material?.isMeshStandardMaterial){
    const m=piso.material;
    m.customProgramCacheKey=()=>ligero?'nara-tapiz-1':'nara-tapiz-2';
    m.onBeforeCompile=sh=>{
      sh.uniforms.horaN=reloj;
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 hierbaN;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\nhierbaN=vec2(position.x,-position.y);');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
        varying vec2 hierbaN;
        uniform float horaN;
        float semillaN(vec2 p){
          vec3 q=fract(p.xyx*vec3(.1121,.1271,.1631));
          q+=dot(q,q.zxy+23.567);
          return fract((q.x+q.y)*q.z);
        }
        float manchaN(vec2 p){
          vec2 a=floor(p),w=smoothstep(vec2(0.),vec2(1.),fract(p));
          return mix(mix(semillaN(a),semillaN(a+vec2(1,0)),w.x),
            mix(semillaN(a+vec2(0,1)),semillaN(a+vec2(1)),w.x),w.y);
        }`)
        .replace('#include <color_fragment>',`#include <color_fragment>
        vec2 pN=hierbaN;
        float claroN=manchaN(pN*1.52);
        float zonaN=manchaN(pN*.52+vec2(0.,sin(horaN*.64)*.08));
        vec3 cespedN=mix(vec3(.084,.365,.101),vec3(.405,.725,.073),claroN*.36+zonaN*.75);
        float motaN=.87+.13*semillaN(floor(pN*vec2(19.,29.)));
        ${ligero?'':`
        vec2 talloN=pN*vec2(15.,7.3);
        float manojosN=semillaN(floor(talloN));
        vec2 xyN=fract(talloN)-.5;
        float tallosN=(1.-smoothstep(.045,.24,abs(xyN.x+xyN.y*(manojosN-.5))))*
          (1.-smoothstep(.11,.48,abs(xyN.y)));
        motaN+=.18*tallosN*manojosN;
        `}
        float sombraN=1.-smoothstep(.16,.49,zonaN+.17*claroN);
        cespedN*=vec3(1.-sombraN*.49,1.-sombraN*.26,1.-sombraN*.13);
        float praderaN=1.-smoothstep(3.9,14.,-pN.y);
        diffuseColor.rgb=mix(vec3(.08,.254,.134),cespedN*.91*motaN,praderaN);`);
    };
  }
  const grupo=new T.Group();grupo.name='Nara · La raíz del árbol milenario';s.add(grupo);
  // Se prestan la textura y la geometría que ya viven en el tablero.
  // Cada mirada tiene material propio y nunca entra en la lista del parque.
  const lista=G.FZ_CIERVO?.list?.find(d=>d.m?.parent&&d.g?.parent);
  const manada=!!pts?.huellas;
  function pareja(datos){
    if(!datos?.geo||!vivo||st?.dead||(st?.s&&st.s!==s))return;
    for(let j=0;j<(manada&&!ligero?3:2);j++){
      const actor=ciervo(T,datos,j);
      ciervos.push(actor);grupo.add(actor.objeto);
    }
  }
  if(lista)pareja({geo:lista.m.geometry,map:lista.m.material.map});
  else G.FZ_CIERVO?.load?.()?.then(pareja).catch(()=>{});

  const colores=new Map();
  const rgb=h=>{
    if(!colores.has(h))colores.set(h,new T.Color(h));
    return colores.get(h);
  };
  const pt=[], co=[], uv=[], ind=[];
  const v=(x,y,z,c,d,a,l=1,u=0,w=0)=>{
    const A=rgb(c),B=rgb(d);
    pt.push(x,y,z);co.push(mezclar(A.r,B.r,a)*l,mezclar(A.g,B.g,a)*l,mezclar(A.b,B.b,a)*l);
    uv.push(u,w);
  };
  const rejilla=(largo,ancho,funcion)=>{
    const k=pt.length/3;
    for(let a=0;a<=largo;a++){
      for(let b=0;b<=ancho;b++){
        funcion(a/largo,b/ancho);
        if(a<largo&&b<ancho){
          const n=k+a*(ancho+1)+b,m=n+ancho+1;
          ind.push(n,n+1,m,m,n+1,m+1);
        }
      }
    }
  };
  function unir(nombre,material){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pt,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(co,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(ind.slice());geo.computeVertexNormals();geo.computeBoundingSphere();
    const objeto=new T.Mesh(geo,material);objeto.name=nombre;
    objeto.receiveShadow=true;grupo.add(objeto);
    pt.length=co.length=uv.length=ind.length=0;
    return objeto;
  }
  function material(tipo){
    const m=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:10,specular:0x151414});
    m.customProgramCacheKey=()=> 'nara-rocio-'+tipo;
    m.onBeforeCompile=sh=>{
      sh.uniforms.horaN= reloj;
      sh.uniforms.brisaN= brisa;
      const movil=tipo==='flora';
      const uniforme='\nuniform float horaN,brisaN; varying vec3 mundoN; varying vec2 vetaN;\n';
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>'+uniforme)
        .replace('#include <begin_vertex>',`#include <begin_vertex>
        mundoN=position; vetaN=uv;
        ${movil?`float pesoN=max(0.,position.y);
        transformed.x+=pesoN*(.022+.016*brisaN)*sin(1.41*horaN+position.x*.44+position.z*.64);
        transformed.z+=pesoN*.018*cos(1.48*horaN+position.z*.45);`:''}`);
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>'+uniforme)
        .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        float moteadoN=sin(2.75*mundoN.z+.5*sin(mundoN.x*4.2))*cos(mundoN.x*1.9+sin(mundoN.y*3.1));
        float solN=.88+.12*moteadoN;
        ${movil?`
        float nervN=abs(vetaN.y-.5);
        float centro=1.-smoothstep(.002,.012,nervN);
        float venas=1.-smoothstep(.001,.032,abs(fract((vetaN.x-.57*nervN)*7.)-.5));
        float luzN=(.18*centro+.085*venas)*smoothstep(.03,.16,vetaN.x);
        solN+=luzN;
        totalEmissiveRadiance+=diffuseColor.rgb*(.17+.1*max(0.,normal.y)+luzN);
        `:`totalEmissiveRadiance+=diffuseColor.rgb*.17;`}
        ${tipo==='fondo'?`float distanciaN=smoothstep(8.,16.,-mundoN.z);
        diffuseColor.rgb*=.88;
        totalEmissiveRadiance+=vec3(.065,.16,.065)*distanciaN;`:''}
        diffuseColor.rgb*=solN;`);
    };
    return m;
  }
  function hoja(x,y,z,a,h,l,b,c,d,curva=.25){
    const ux=cos(a),uz=sin(a);
    rejilla(ligero?5:8,4,(t,j)=>{
      const nerv=1-2*j;
      const w=b*nerv*Math.pow(Math.max(0,sin(PI*t)),.7)*(.82+.18*cos(2*t));
      const dy=curva*4*t*(1-t)+h*t-.18*Math.abs(w)+.05*b*sin(t*PI*3)*nerv;
      v(x+l*t*ux-w*uz,y+dy,z+l*t*uz+w*ux,c,d,t,.94+.22*(1-Math.abs(nerv)),t,j);
    });
  }
  function tubo(x,y,z,h,radio,dx,dz,curva,c,d){
    rejilla(6,7,(t,j)=>{
      const a=tau*j,r=radio*(1-.37*t);
      v(x+dx*t+curva*sin(PI*t)+r*cos(a),y+h*t,z+dz*t+r*sin(a),c,d,t,1.13-.14*sin(a));
    });
  }
  function campana(x,z,h,r,signo){
    const y=h*.07;
    tubo(x,0,z,h,r*.091,-.94*signo*r,.1,.15*signo*r,0x154c32,0x96d847);
    hoja(x,y+h*.31,z,signo<0?0:PI,h*.22,r*1.7,r*.46,0x155734,0xc6ef59,.3);
    hoja(x,y+h*.52,z,signo<0?PI:0,h*.12,r*1.45,r*.42,0x247339,0xb4ef4f,.35);
    const cx=x-signo*r*.94,cz=z+.1;
    const c=signo<0?0xfc517d:0x8870fc,d=signo<0?0xffefbc:0xf9c7ff;
    // Seis pétalos estriados forman una campanilla translúcida.
    rejilla(9,36,(t,j)=>{
      const a=j*tau,pico=.5+.5*cos(6*a),rad=r*(.11+.71*Math.pow(t,.58)+.36*t**6*pico);
      v(cx+rad*cos(a),h-r*t*(1.26+.22*t**6*pico),cz+rad*sin(a)+t*.36*r,c,d,t**3,.81+.28*pico+.15*t,t,j);
    });
    for(let k=0;k<6;k++){
      const a=k*tau/6;
      hoja(cx,h-.03,cz,a,-.38*r,.55*r,.18*r,0x276439,0x8eca37,.035);
      const dx=r*.29*cos(a),dz=r*.29*sin(a);
      tubo(cx+dx,h-r*1.67,cz+dz+.32*r,r*.87,.027*r,-.19*dx,-.12*dz,0,0xffb92e,0xffdf64);
      tubo(cx+dx,h-r*1.73,cz+dz+.32*r,r*.18,.07*r,0,0,0,0xe7892e,0xffef8b);
    }
  }
  const gotas=[];
  function trebol(x,z,h,a){
    const cx=x+.27*sin(a),cz=z+.25*cos(a);
    tubo(x,0,z,h,.055,cx-x,cz-z,.24*sin(a),0x13543c,0x9fd83d);
    for(let k=0;k<3;k++){
      const ang=a+k*tau/3,l=h*.49;
      if(k!==2){
        const t=.64,R=l*t*.86;
        gotas.push([cx+cos(ang)*R,h+R*.41+.12*l*sin(PI*t),cz+sin(ang)*R,k===0?.122:.087]);
      }
      rejilla(7,6,(t,j)=>{
        const ac=2*j-1, w=l*.59*ac*Math.pow(sin(PI*t*.87),.69);
        const r=l*t*(.86+.14*sin(Math.abs(ac)*PI));
        const franja=1-suave(7*Math.abs(t-.53-Math.abs(ac)*.23));
        v(cx+cos(ang)*r-w*sin(ang),h+r*.41-.24*w*w+.12*l*sin(PI*t),cz+sin(ang)*r+w*cos(ang),
          0x19843c,0xc9f861,sat(.1+.50*t+.37*franja),1,t,j);
      });
    }
  }
  function hierba(x,z,r,k){
    for(let a=0;a<k;a++){
      const t=tau*azar(),h=r*(.52+.65*azar()),l=.21+r*.32*azar(),b=.085+.054*h;
      const color=a%3===0?0xbfec35:a%3===1?0x79cf38:0x36b460;
      rejilla(3,1,(u,j)=>{
        const w=(j-.5)*b*(1-u*u),largo=l*(u+.38*u*u);
        v(x+largo*cos(t)-w*sin(t),h*u,z+largo*sin(t)+w*cos(t),0x317438,color,u,.92+.18*j);
      });
    }
  }
  function margarita(x,z,h,r,rosa){
    const dx=.18*h*sin(x+z);
    tubo(x,0,z,h,.03,dx,.06,0,0x1f773a,0xaad029);
    const cx=x+dx,cz=z+.06;
    for(let k=0;k<9;k++){
      const a=k*tau/9;
      rejilla(4,2,(t,j)=>{
        const w=(j-.5)*r*.58*sin(PI*t*.89);
        const X=t*r*cos(a)-w*sin(a),Z=t*r*sin(a)+w*cos(a);
        const Y=r*.21*t*t+.46*w*w;
        v(cx+X,h+Y-Z*.52,cz+Z+Y*.52,rosa?0xb60e4b:0xff981e,rosa?0xff82b4:0xfffee4,suave(t*1.5-.16),1,t,j);
      });
    }
    rejilla(3,9,(t,j)=>{
      const X=r*.275*t*cos(tau*j),Z=r*.275*t*sin(tau*j);
      v(cx+X,h+r*.15*(1-t*t)-.52*Z,cz+Z+.05,0xfffa7b,0xfe9025,t,1.19);
    });
  }
  // Una cortina lejana de cedros. Los bordes se funden con la niebla
  // de la escena sin un pase de postproceso ni un blanco de render extra.
  const distancia=new T.ShaderMaterial({
    side:T.DoubleSide,
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;
    float bokeh(vec2 p){
      vec2 id=floor(p),q=fract(p)-.5;
      float f=fract(sin(dot(id,vec2(7.97,53.31)))*1234.37);
      q+=vec2(.26,.35)*sin(vec2(28.,11.)*f);
      return (1.-smoothstep(.04,.4,length(q)))*f;
    }
    void main(){
      float x=v.x*34.,y=v.y;
      vec3 niebla=mix(vec3(.22,.39,.19),vec3(.75,.95,.59),smoothstep(.05,.51,y));
      float troncos=smoothstep(.62,1.,sin(3.7*x+y+sin(3.8*x))*.5+.5);
      float sombra=sin(x*1.2-y)*.5+sin(x*4.-y*4.)*.3+sin(x*8.)*.2;
      niebla*=.94+.1*sombra-.16*troncos;
      niebla+=vec3(.11,.15,.065)*(bokeh(vec2(x*2.,y*16.))+bokeh(vec2(x*3.4,y*24.)));
      gl_FragColor=vec4(niebla,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  });
  rejilla(1,1,(t,j)=>v(j*92-46,t*24-1,-19,0xffffff,0xffffff,0,1,j,t));
  unir('Umbría de los cedros',distancia);
  // Hojas de las matas gigantes del fondo en arcos, detrás de las orejas.
  for(let j=0;j<52;j++){
    const x=azar()*54-27,z=-11-azar()*5;
    const h=6.3+azar()*7;
    tubo(x,-.2,z,h,.12+azar()*.56,sin(j)*2.8,1.2,.56,0x43784c,0x6b9b53);
  }
  for(let k=0;k<64;k++){
    const x=azar()*49-24.5,z=-10.6-azar()*5;
    const b=azar()*1.1+.6;
    hoja(x,0,z,k*1.7,azar()*5+2,1.5,b,0x338953,0x94d557,1.4);
  }
  unir('Cedros y helechos',material('fondo'));
  semilla=87108;
  for(let k=0;k<73;k++){
    const x=azar()*35-17.5,z=-4.15-azar()*2.3;
    const ang=(k%2?PI:0)+sin(k*5)*.44;
    const h=(.6+azar()*2.4)*(Math.abs(Math.abs(x)-6)<3?.3:1);
    const l=1+azar()*.92,w=.55+azar()*.57;
    hoja(x,-.02,z,ang,h,l,w,0x195637,k%2===0?0x71d837:0xa7e73c,.33);
    if(k%5===0)gotas.push([x+l*.67*cos(ang),h*.67+.28,z+l*.67*sin(ang),.115]);
  }
  for(const [x,z,h,r,l] of [[-12.9,-4,4.8,1.08,-1],[-1.95,-5,4.48,.93,1],[1.63,-4.45,3.61,.9,-1],[11.4,-4,5,1.1,1]]){
    campana(x,z,h,r,l);
  }
  for(let i=0;i<10;i++){
    const x=-14.4+i*3.2;
    trebol(x,-3.3-.74*azar(),(1.27+azar()*.95)*(Math.abs(Math.abs(x)-6)<2.5?.52:1),i);
  }
  for(let i=0;i<(ligero?90:156);i++){
    const x=azar()*32-16,z=-3.05-azar()*1.3;
    hierba(x,z,.39+azar()*.62,5);
    if(i%6===1)margarita(x,z+.11,.63+azar()*.62,.23+azar()*.24,i%12===1);
  }
  for(let i=0;i<(ligero?25:53);i++){
    const x=azar()*29-14.5,z=1.6*cos(x*.58)+(i%2?1:-1)*(1.6+.49*azar());
    const alto=.2+azar()*.16;
    if(!pts?.some(p=>(p.x-x)**2+(p.z-z)**2<1.62))hierba(x,z,alto,4);
  }
  unir('Campanillas, tréboles y jardín',material('flora'));
  // La ribera se aparta de las trece casillas y deja sitio para el
  // personaje, aun en las dos curvas que se acercan a la cámara.
  const orilla=x=>3.43+.49*cos(.58*x)+.26*sin(2.11*x)-.15*cos(1.66*x);
  for(let k=0;k<(ligero?90:140);k++){
    const x=azar()*30-15,z=orilla(x)-.13;
    hierba(x,z,.18+azar()*.24,4);
  }
  for(let j=0;j<27;j++){
    const x=j*1.12-14.4, z=orilla(x)-.07;
    for(let k=0;k<4;k++){
      hoja(x,0,z,k*1.72+azar()*.4,.08+azar()*.14,.24+azar()*.34,.18,
        0x155336,0x98dc39,.1);
    }
    if(j%3===2)margarita(x-.15,z,.33,.21,j%2===0);
  }
  unir('Musgo de la orilla',material('flora'));

  // Las ondas forman pequeños reflejos quebrados que se desplazan entre
  // las hojas. El agua es opaca para que no se vea el plano del tablero.
  const agua=new T.MeshPhongMaterial({side:T.DoubleSide,color:0xffffff,specular:0x83fbff,shininess:78});
  agua.customProgramCacheKey=()=> 'nara-estanque-1';
  agua.onBeforeCompile=sh=>{
    sh.uniforms.relojNara=reloj;
    const comun='\nvarying vec2 aguaNara; varying float costaNara; uniform float relojNara;\n';
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>'+comun)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
      aguaNara=position.xz;
      costaNara=uv.x;
      transformed.y+=.012*sin(relojNara*1.9+position.x*2.7+position.z*4.5);
      `);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>'+comun)
      .replace('#include <color_fragment>',`#include <color_fragment>
      float X=aguaNara.x,Z=aguaNara.y,h=relojNara;
      vec2 marea=vec2(X+.16*sin(Z*5.+h),Z+.08*sin(X*4.-h));
      float a=sin(3.8*marea.x+sin(marea.y*3.-h*.8)+h*.42);
      float b=sin(6.*marea.y+sin(marea.x*4.+h*.38));
      float rizo=sin(marea.y*25.+a*2.+h*2.)*.6+sin(marea.y*38.+b+h*1.3)*.4;
      float rayo=smoothstep(.69,.91,rizo)*smoothstep(.54,.91,a);
      float reflejo=.5+.5*cos(1.5*marea.x+sin(marea.x*2.48)+.82*rizo);
      float red=smoothstep(.92,.999,abs(sin(1.6*a-1.1*b)));
      float margen=1.-smoothstep(0.,.036,costaNara);
      vec3 agua=mix(vec3(.013,.25,.26),vec3(.015,.324,.61),smoothstep(.04,.36,costaNara));
      agua+=vec3(.029,.16,.14)*reflejo+vec3(.021,.043,.034)*red;
      diffuseColor.rgb=mix(agua,vec3(.015,.19,.16),margen);
      diffuseColor.rgb+=vec3(.10,.35,.22)*(1.-smoothstep(.002,.009,abs(costaNara-.032-.005*a)));
      diffuseColor.rgb+=vec3(.84,1.,.98)*rayo;`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      totalEmissiveRadiance+=diffuseColor.rgb*.24;`);
  };
  rejilla(14,140,(t,j)=>{
    const x=j*32-16,z=orilla(x);
    v(x,.056,z+(9-z)*t,0x125697,0x35c9a8,t,1,t,j);
  });
  unir('Estanque de los reflejos',agua);

  // Nenúfares abombados, con una escotadura y dos coronas de pétalos
  // rizados. El centro de cada flor se orienta hacia la luz.
  function loto(x,y,z,r){
    for(let i=0;i<15;i++){
      const a=tau*i/8+.14,interior=i>=8;
      rejilla(5,4,(t,j)=>{
        const b=(j-.5)*(.87-.27*t)*r*sin(PI*t)**.76;
        const l=r*t*(interior?.58:1);
        const h=t*t*r*(interior?.87:.39)+b*b*.46;
        v(x+l*cos(a)+b*sin(a),y+h,z+l*sin(a)-b*cos(a),
          0xfff0cb,interior?0xff729c:0xe82b72,t,1.21-.18*t,t,j);
      });
    }
    for(let i=0;i<6;i++)tubo(x+r*.11*sin(i),y,z+r*.11*cos(i),.37*r,.024,0,0,0,0xfc9117,0xffed4a);
  }
  const juncos=[];
  for(let i=0;i<16;i++){
    const x=-14+1.88*i,r=.39+.31*azar();
    const z=Math.max(orilla(x)+r+.13,4.18+.63*sin(i*5.41));
    rejilla(4,26,(t,j)=>{
      const a=(j-.5)*(tau-.28)+.72;
      const h=.093+.045*t**4+.02*t*cos(a*4);
      v(x+t*r*cos(a),h,z+t*r*.86*sin(a),0x157256,0x8bc742,t,
        1+.16*cos(a*18),t,j);
    });
    if(i%3===2)loto(x,.1,z,r*.82);
    juncos.push([x,.06,z,r*1.14,r*.98,.33]);
    if(i%2===1){
      for(let a=0;a<3;a++)hoja(x,.045,z+.18,a*1.48,.29+azar()*.17,.54,.08,
        0x155c36,0xa8dd49,.14);
    }
  }
  unir('Nenúfares y flores de loto',material('base'));

  // Pequeñas setas pintadas en dos bandas de color a los lados de la
  // ruta, con láminas bajo el sombrero. Las piedras nunca son esferas.
  function seta(x,z,h){
    const y=h*.57;
    rejilla(3,10,(u,j)=>{
      const r=(.14+.035*cos(tau*u))*h;
      v(x+r*cos(tau*j)-.058*h*sin(u*PI),y*u,z+r*sin(tau*j),
        0xfff1be,0xaf613e,u*u,1.12);
    });
    rejilla(4,24,(u,j)=>{
      const a=tau*j,r=.48*h*u;
      v(x+r*cos(a),y-.12*r,z+r*sin(a),0x9d512e,0xffdeb2,u,
        1+.21*cos(12*a));
    });
    rejilla(6,16,(u,j)=>{
      const a=tau*j,r=.48*h*u,mancha=sin(9*a)*sin(12*u);
      v(x+r*cos(a),y+h*(.43-.49*u*u)-r*.14*cos(a),z+r*sin(a),
        0xff6840,0x9f2949,u*u,.94+mancha*.11);
    });
    for(let k=0;k<6;k++){
      const t=.29+(k%2)*.3,a=k*2.07;
      rejilla(1,6,(u,j)=>{
        const X=t*cos(a)+.091*cos(tau*j)*u,Z=t*sin(a)+.091*sin(tau*j)*u;
        v(x+X*h*.48,y+h*(.449-.49*(X*X+Z*Z))-.066*h*X,z+Z*h*.48,0xffeaba,0xffc388,u);
      });
    }
  }
  for(const x of [-11.35,-4.36,-.25,3.46,9.2,13.5]){
    const h=.77+.37*sin(2*x);
    seta(x,-2.72,h);
    seta(x+.52*h,-2.54,.53*h);
    if(x<0)seta(x-.47*h,-2.41,.32*h);
  }
  if(manada){
    // Huellas hendidas con borde de arcilla. No se superponen a las losas.
    for(let j=0;j<13;j++){
      const x=-11+j*1.78,z=-2.16+.31*sin(x*.63);
      for(const lado of [-1,1]){
        rejilla(4,10,(u,w)=>{
          const a=tau*w,ancho=.13*(.81-.31*cos(a));
          const xx=.29*cos(a)*u,zz=ancho*sin(a)*u+lado*(.14-.21*xx);
          v(x+xx,.018+.022*u*u,z+zz,0x4a3222,0xd8a055,u*u);
        });
      }
    }
  }
  unir('Setas del musgo',material('base'));

  // Ocultación suave bajo los tallos y a lo largo de todo el jardín.
  function sombra(x,y,z,w,h,opacidad){
    rejilla(1,1,(a,b)=>v(x+(a-.5)*w*2,y,z+(b-.5)*h*2,
      0xffffff,0xffffff,0,opacidad,a,b));
  }
  for(const j of juncos)sombra(...j);
  for(const p of pts||[])sombra(p.x,.01,p.z,1.06,1.06,.40);
  for(let k=0;k<23;k++){
    const x=1.51*k-16;
    sombra(x,.013,-3.98+.14*cos(x*2),2.09,1.83,.235);
    sombra(x,.012,orilla(x)-.37,1.18,.54,.23);
  }
  for(const x of [-11.35,-4.36,-.25,3.46,9.2,13.5])sombra(x,.015,-2.56,1.06,.53,.37);
  const sombraM=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,vertexColors:true,
    vertexShader:`varying vec2 v; varying float a;
    void main(){v=uv;a=color.r;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v; varying float a;
    void main(){vec2 p=2.*v-1.;gl_FragColor=vec4(.059,.165,.102,a*(1.-smoothstep(.0,1.,dot(p,p))));}`
  });
  unir('Sombras de ribera',sombraM);
  if(!ligero) {
    // Gotas lenticulares adheridas a las hojas. El filete marino del
    // contorno y dos reflejos giran suavemente con la vista.
    const cristal=new T.MeshPhongMaterial({color:0x69e5d8,shininess:79,specular:0xffffff,side:T.DoubleSide});
    cristal.customProgramCacheKey=()=> 'nara-cristal-1';
    cristal.onBeforeCompile=sh=>{
      sh.uniforms.horaN=reloj;sh.uniforms.brisaN=brisa;
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float horaN,brisaN;')
        .replace('#include <begin_vertex>',`#include <begin_vertex>
        float pesoN=max(0.,position.y);
        transformed.x+=pesoN*(.022+.016*brisaN)*sin(1.41*horaN+position.x*.44+position.z*.64);
        transformed.z+=pesoN*.018*cos(1.48*horaN+position.z*.45);`);
      sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        float bordeN=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
        float puntoN=smoothstep(.95,.99,dot(normal,normalize(vec3(-.35,.32,.82))));
        totalEmissiveRadiance+=vec3(.42,.63,.76)*bordeN+vec3(1.8)*puntoN;`);
    };
    for(const [x,y,z,r] of gotas){
      rejilla(4,10,(t,j)=>{
        const radio=r*Math.pow(t,.77);
        v(x+radio*cos(tau*j),y+r*(.68-t*t*.82),z+radio*.85*sin(tau*j),0,0,0);
      });
    }
    unir('Cristales de rocío',cristal);
    // Polen en forma de destellos de cuatro puntas, con respiración
    // escalonada. Una sola malla sin partículas ni objetos por fotograma.
    for(let j=0;j<80;j++){
      const x=azar()*30-15,y=azar()*4.2+.4,z=-3.23-azar()*3;
      const r=.035+azar()*.081;
      rejilla(1,8,(t,j)=>{
        const a=tau*j,rad=t*r*(Math.abs(sin(a*2))>.1?.19:1);
        v(x+rad*cos(a),y+rad*sin(a),z,0xffeb71,0xfffeed,t,1,t,j);
      });
    }
    const polen=new T.ShaderMaterial({
      uniforms:{hora:reloj},transparent:true,depthWrite:false,side:T.DoubleSide,
      vertexShader:`uniform float hora; varying float fuerza;
      void main(){
        vec3 p=position;
        float offset=position.z*6.;
        float intensidad=.5+.5*cos(offset+hora*2.4);
        fuerza=smoothstep(.44,.98,intensidad)*(1.-.86*uv.x);
        p.x+=.35*sin(hora*.81+offset);
        p.y+=.28*cos(hora*.67+offset);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
      fragmentShader:`varying float fuerza;
      void main(){gl_FragColor=vec4(1.,.972,.707,fuerza);}`
    });
    unir('Polen',polen);
  }
  let cruce=0;
  return {animar(t,progreso,op,c,enRuta=true){
    if(!vivo)return;
    reloj.value=t;brisa.value=op===1?1:0;
    if(!enRuta)cruce=t;
    for(const actor of ciervos)actor.mirar(manada?t-cruce:t,mezclar(-11,11,progreso),manada);
  },cerrar(){vivo=false;ciervos.length=0;}};
}
nara.sendero=(pts,c)=>{
  if(c.r!==1||c.total<3||typeof localStorage!=='undefined'&&localStorage.kFzManada==='0')return;
  // Ambos caminos nacen en 3–5 y coinciden en 7–9. El destino que se
  // guarda siempre coincide al reanudar o entrar en la tercera etapa.
  pts.huellas=true;
  pts[6].z+=1.42;
  pts[6].x+=.14;
};
(G.FZ_BOSQUES ||= {}).nara=nara;
})();
