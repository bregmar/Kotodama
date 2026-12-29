// Namba Yasaka · El teatro dentro del león.
// Taller geométrico local de los dos escenarios de Kansai. Se unen las
// superficies del mismo acabado, sin crear un Mesh por tablilla o pincelada.
(() => {
'use strict';
const G=K.games;
const {PI,sin,cos,pow,abs}=Math,tau=PI*2;
const mezclar=(a,b,t)=>a+(b-a)*t;
const curva=(a,b,c,t)=>mezclar(mezclar(a,b,t),mezclar(b,c,t),t);
function taller(T,ligero){
  const pigmentos=new Map();
  function lote(){
    let pos=[],col=[],ids=[];
    function piel(nx,ny,color,punto){
      const base=pos.length/3;
      for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
        const u=i/nx,v=j/ny,q=punto(u,v);
        const c=typeof color==='function'?color(u,v):color;
        if(!pigmentos.has(c))pigmentos.set(c,new T.Color(c));
        const {r,g,b}=pigmentos.get(c),k=q[3]??1;
        pos.push(q[0],q[1],q[2]);col.push(r*k,g*k,b*k);
        if(i<nx&&j<ny){
          const a=base+j*(nx+1)+i;
          ids.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1);
        }
      }
    }
    function plano(a,b,c,d,color){
      piel(1,1,color,(u,v)=>v?(u?c:d):(u?b:a));
    }
    function caja(x,y,z,w,h,p,c){
      const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+p/2,a=z-p/2;
      plano([l,b,f],[r,b,f],[r,t,f],[l,t,f],c);
      plano([l,t,f],[r,t,f],[r,t,a],[l,t,a],c);
      plano([r,b,f],[r,b,a],[r,t,a],[r,t,f],c);
      plano([l,b,a],[l,b,f],[l,t,f],[l,t,a],c);
      plano([l,b,a],[r,b,a],[r,b,f],[l,b,f],c);
      plano([r,b,a],[l,b,a],[l,t,a],[r,t,a],c);
    }
    function torno(x,y,z,perfil,c,n=ligero?10:16){
      for(let j=1;j<perfil.length;j++){
        const [h0,r0]=perfil[j-1],[h1,r1]=perfil[j];
        piel(n,1,perfil[j][2]||c,(u,v)=>{
          const r=v?r1:r0;
          return [x+r*sin(u*tau),y+(v?h1:h0),z+r*cos(u*tau)];
        });
      }
    }
    // Cincel de sección elíptica, inclinado respecto a la fachada.
    function relieve(x,y,z,w,h,p,c,a=0,n=ligero?12:20){
      const s=sin(a),e=cos(a);
      if(ligero)n=Math.max(5,Math.round(n*.71));
      piel(n,n>>1,c,(u,v)=>{
        const j=PI*(v-.5),A=w*cos(j)*sin(u*tau),B=h*sin(j);
        return [x+A*e-B*s,y+B*e+A*s,z+p*cos(j)*cos(u*tau)];
      });
    }
    // Perfiles en relieve. Se orientan con la tangente de la curva para que
    // el filo, el cordón y la ceja terminen en punta o en sección plana.
    function trazo(a,b,c,w,color,m=ligero?4:7,n=ligero?3:5){
      piel(m,n,color,(u,v)=>{
        const dx=mezclar(b[0]-a[0],c[0]-b[0],u),dy=mezclar(b[1]-a[1],c[1]-b[1],u);
        const r=typeof w==='function'?w(u):w;
        const k=r*cos(tau*v)/(Math.hypot(dx,dy)||1);
        return [curva(a[0],b[0],c[0],u)-dy*k,curva(a[1],b[1],c[1],u)+dx*k,curva(a[2],b[2],c[2],u)+r*sin(tau*v)];
      });
    }
    function tramo(a,b,w,c,n=6){
      trazo(a,[mezclar(a[0],b[0],.5),mezclar(a[1],b[1],.5),mezclar(a[2],b[2],.5)],b,w,c,1,n);
    }
    function montar(grupo,tipo='laca'){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
      geo.setIndex(ids);geo.computeVertexNormals();geo.computeBoundingSphere();
      const mat=tipo==='luz'?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):
        new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
          shininess:tipo==='laca'?36:9,specular:tipo==='laca'?0x443127:0x120e1b});
      const m=new T.Mesh(geo,mat);
      grupo.add(m);
      pos=[];col=[];ids=[];
      return m;
    }
    return {piel,plano,caja,torno,relieve,trazo,tramo,montar};
  }
  function grupo(padre,x=0,y=0,z=0){
    const b=new T.Group();padre.add(b);b.position.set(x,y,z);return b;
  }
  // El farol se pliega con las varillas. Su iluminación es pintura emisiva,
  // nunca una fuente de luz por objeto.
  function farol(padre,x,y,z,k,color=0xf14425){
    const o=grupo(padre,x,y,z),g=lote(),papel=lote();
    o.scale.setScalar(k);
    g.tramo([0,.09,0],[0,-.24,0],.029,0x672725);
    const n=ligero?7:11;
    papel.piel(ligero?10:14,n*2,(u,v)=>v<.16||v>.84?color:0xffab53,(u,v)=>{
      const r=.24+.17*sin(PI*v)+.017*cos(tau*n*v);
      return [r*sin(tau*u),-1.31+v*1.09,r*cos(tau*u),.69+.62*sin(PI*v)];
    });
    for(const a of [-1.35,-.25])g.torno(0,a,0,[[-.04,.29],[.08,.29],[.09,.26,0xffc24c]],0x40162d);
    g.tramo([0,-1.34,0],[0,-1.73,0],.04,0xe7a143);
    g.torno(0,-1.73,0,[[-.27,.073],[.08,.04]],0xeb3421,7);
    // Mon floral estilizado sobre el papel de arroz.
    for(let j=0;j<5;j++){
      const a=j*tau/5;
      papel.relieve(.127*cos(a),-.78+.127*sin(a),.42,.114,.052,.028,0xb22229,a,6);
    }
    g.montar(o);papel.montar(o,'luz');return o;
  }
  // En las laderas más profundas, una franja de crepúsculo evita que
  // aparezca una costura oscura al interpolar hacia la textura del cielo.
  function montes(g,color1,color2,cielo){
    g.piel(1,4,(u,v)=>cielo[Math.round(v*4)],(u,v)=>[
      u*118-59,-1+v*26,-32.5]);
    for(let j=0;j<2;j++){
      g.piel(72,2,j?color2:color1,(u,v)=>{
        const x=u*94-47,z=-29+j*10+cos(u*14)*1.4;
        const h=7+2.5*cos(x*.23+j*3)+1.35*sin(x*.68)+.5*sin(u*103)-j*2;
        return [x,-1+v*h,z,.68+.51*v];
      });
    }
  }
  // Copias rígidas de pétalos de papel con una sola actualización de
  // matrices. Stage se encarga de liberar las tres geometrías y materiales.
  function confeti(padre,color,xMax,zMin,count){
    const n=ligero?Math.ceil(count*.35):count;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute([-.066,0,0,0,-.125,0,.066,0,0,0,.108,.032,0,.005,.042],3));
    geo.setIndex([0,1,4,1,2,4,2,3,4,3,0,4]);
    const m=new T.InstancedMesh(geo,new T.MeshBasicMaterial({color,side:T.DoubleSide}),n);
    const o=new T.Object3D();m.frustumCulled=false;padre.add(m);
    return t=>{
      for(let j=0;j<n;j++){
        const a=j*72.67+t*(.61+(j%5)*.097);
        o.position.set(-xMax+(j*8.311)%(xMax*2)+sin(a)*.9,7.1-((j*2.107+.39*t*(1+(j%3)*.33))%7),zMin+(j*2.67)%4);
        o.rotation.set(a,a+j*.3,a*.41);
        o.scale.setScalar(.53+(j%5)*.18);o.updateMatrix();m.setMatrixAt(j,o.matrix);
      }
      m.instanceMatrix.needsUpdate=true;
    };
  }
  // Suelo de madera pulida. Los dibujos de veta e incrustaciones quedan por
  // debajo del camino del director. El agua se ve desde el primer plano bajo.
  function pasarela(raiz,verde){
    const madera=lote(),agua=lote(),oro=lote(),flor=lote();
    const paleta=verde?[0x924027,0xa14b30,0x8e3e29,0x9a4025]:[0x99432d,0x8e3330,0x9e392d,0x872730];
    const miel=0xffc751,laton=0xcf8128;
    for(let j=0;j<44;j++){
      const x=(j-21.5)*.77;
      const c=paleta[(j*3)%4];
      madera.piel(3,7,c,(u,v)=>{
        const sombra=1-.48*abs(v-.5);
        return [x+.756*(u-.5),.009,6.95*v-3.33,sombra+.05*sin(31*u+j)];
      });
      // Vetas de un mismo ciprés. La semilla no toca la partida.
      for(let i=0;i<(ligero?1:4);i++){
        const a=.36*sin(j*26.96+i*57.3),b=-2.71+4.48*(.5+.5*cos(i*4.32+j*.34));
        madera.piel(1,5,c,(u,v)=>[
          x+a*.8+.01*sin(v*5+j)+(u-.5)*.028*sin(PI*v),.012,b+v*1.41,i%2?.58:.95]);
      }
      for(const z of [-2.95,3.02]){
        madera.plano([x+.128,.015,z-.052],[x,.015,z-.132],[x-.128,.015,z-.052],[x,.015,z+.038],laton);
        if(!ligero)madera.plano([x+.073,.018,z-.052],[x,.018,z-.094],[x-.073,.018,z-.052],[x,.018,z-.002],miel);
      }
    }
    for(const z of [-2.83,-3.18,2.83,3.08,3.47]){
      madera.caja(0,.011,z,34,.011,.039,abs(z)===2.83?miel:laton);
    }
    madera.caja(0,.13,3.72,34,.26,.26,0x541527);
    madera.caja(0,.19,3.865,34,.037,.027,laton);
    // Ondas y reflejos de los faroles en el estanque bajo el puente.
    agua.piel(56,12,verde?0x12565e:0x2e3c71,(u,v)=>[
      u*36-18,.018,3.76+v*4.1,.62+.5*v+.15*sin(u*22+v*18)+.22*cos(u*65)]);
    for(let i=0;i<135;i++){
      const x=-15+(i*7.109)%30,z=3.89+i*6.83%3.73;
      const r=.066+(i%6)*.068;
      agua.plano([x-r,.023,z],[x,.023,z-.014],[x+r,.023,z],[x,.023,z+.019],verde?0x247f75:0x516390);
    }
    for(let i=-6;i<=6;i++){
      const x=2.82*i+.46;
      for(let k=0;k<11;k++){
        const a=x+.26*cos(k*9+i),z=3.89+k*.114,r=.39*(1-k*.073)*(.81+.36*sin(k*3.9));
        oro.plano([a-r,.029,z],[a,.029,z-.03],[a+r,.029,z],[a,.029,z+.038],k%2?0xf78030:0xffd66e);
      }
    }
    // Hojas de nenúfar con muesca característica y una flor de loto.
    for(let j=-6;j<=6;j++){
      const x=2.48*j-.31,z=4.73+.33*cos(j*17.3);
      for(let k=0;k<3;k++){
        const h=k===0?0:.57*cos(4.1*j+k),r=k===0?.53:.35;
        flor.piel(11,2,k%2?0x2e9658:0x45ac75,(u,v)=>{
          const a=tau*u*.917+j*1.26+k;
          return [x+h+r*sin(a)*v,.046+.051*v+.023*k,z+h*.58+r*cos(a)*v,.76+.31*cos(a)];
        });
      }
      if((j+6)%2===0){
        for(let k=0;k<9;k++){
          const a=k*tau/9;
          flor.piel(3,4,k%2?0xff7984:0xffc199,(u,v)=>{
            const w=.106*(u*2-1)*sin(PI*v),r=.39*v;
            return [x+r*cos(a)-w*sin(a),.124+.175*v*v-.06*sin(u*PI),z+r*sin(a)+w*cos(a),.54+.68*v];
          });
        }
        flor.torno(x,.135,z,[[0,.081],[.07,.109],[.09,0]],miel,8);
      }
    }
    madera.montar(raiz,'seda');agua.montar(raiz,'luz');flor.montar(raiz,'seda');
    const reflejos=oro.montar(raiz,'luz');
    return t=>{reflejos.position.x=.086*sin(t*1.3);reflejos.scale.z=1+.009*sin(t*1.93);};
  }
  return {grupo,lote,farol,montes,confeti,pasarela};
}
G.FZ_BOSQUES_TALLER=taller;
(G.FZ_BOSQUES||={}).yasaka=({s,T,ligero})=>{
  const {grupo,lote,farol,montes,confeti,pasarela}=taller(T,ligero);
  const raiz=grupo(s);raiz.name='Yasaka · Teatro de las sombras';
  const fondo=lote(),casa=lote(),luz=lote(),cara=lote();
  const oro=0xffbd42,miel=0xffe28b,jade=0x008878,azul=0x003b49,tinta=0x15152d;
  const sombra=0x3d1829,rojo=0xce2632,blanco=0xfff5c7;
  montes(fondo,0xba6c82,0x74456c,[0xf8965c,0xff9259,0xe86265,0x7d436d,0x30244d]);
  // Escalinata de ciprés, tarima y escenario. La fachada deja libre el
  // camino incluso en el punto donde pasa más cerca de la boca.
  casa.caja(0,.13,-6.4,24,.39,5.9,sombra);
  for(let j=0;j<5;j++){
    casa.caja(0,.25+j*.115,-4.05-j*.254,11.35-j*.16,.19,.94,0xa73424);
    casa.caja(0,.355+j*.115,-3.65-j*.254,11.35-j*.16,.041,.144,oro);
  }
  casa.caja(0,.67,-6.6,12,.34,3.2,rojo);
  casa.caja(0,.84,-6.6,12,.09,3.2,oro);
  // Papel retroiluminado. Las escenas de montañas, torii y pagoda llevan
  // profundidad real delante de la pantalla en que se proyectan los actores.
  luz.piel(24,12,(u,v)=>v<.22?0xff9650:v<.74?0xffd983:0xffa165,
    (u,v)=>[12.4*u-6.2,.86+v*4.24,-7.71-.31*sin(PI*u),.65+.53*sin(PI*u)]);
  for(let j=0;j<46;j++)luz.caja(-6+j*.27,2.95,-7.69-.31*sin(PI*j/45),.01,4,.01,0xe79e62);
  luz.relieve(.92,2.98,-7.52,1.52,1.52,.028,blanco,0,32);
  for(let j=0;j<2;j++)luz.piel(35,1,j?0xb04950:0xd67553,(u,v)=>{
    const x=12*u-6;
    return [x,.84+v*(1.25+.48*sin(1.4*x+3*j)+.21*sin(x*4)-.53*j),-7.41+.19*j];
  });
  for(let j=0;j<4;j++){
    const y=1.18+j*.51,w=1.15-j*.16,x=3.6;
    luz.caja(x,y,-7.02,w, .47,.08,0x732445);
    luz.piel(8,1,0x642141,(u,v)=>[x+(2*u-1)*(w-.56*v),y+.22+.24*v+.11*cos(u*tau),-6.93]);
    for(let i=-1;i<=1;i++)luz.caja(x+i*.22,y,-6.93,.103,.18,.02,0xffc16d);
  }
  luz.caja(3.6,3.4,-6.97,.06,1.5,.07,0x642141);
  for(const h of [-1,1]){
    luz.caja(-3.77+h*.63,1.9,-7,.14,2.1,.19,0x752042);
    luz.caja(-3.77+h*.63,1.55,-7,.24,.44,.2,0x642141);
  }
  luz.caja(-3.77,2.65,-6.98,1.91,.11,.28,0x752042);
  luz.trazo([-4.98,3.13,-7],[-3.77,2.87,-7],[-2.56,3.13,-7],.104,0x642141);
  const lamparas=[],ojos=[],cortinas=[];
  for(const h of [-1,1]){
    // Los paneles laterales siguen la curvatura del santuario. Kumiko
    // de madera oscura, listones dorados y cortinas onduladas.
    for(let j=0;j<4;j++){
      const x=h*(9.8+j*2.75),z=-7.4+j*.54;
      casa.caja(x,2.45,z,2.78,4.7,.36,0x4e1931);
      luz.caja(x,2.35,z+.23,2.3,3.63,.05,j%2?0xed632f:0xff8d43);
      for(let k=-3;k<=3;k++)casa.caja(x+k*.32,2.35,z+.29,.06,3.73,.1,sombra);
      for(let k=0;k<4;k++)casa.caja(x,.55+1.19*k,z+.32,2.52,.085,.14,sombra);
      casa.caja(x-h*1.28,2.57,z+.39,.23,4.96,.54,rojo);
      casa.caja(x,4.27,z+.25,2.82,.33,.8,rojo);
      casa.caja(x,4.48,z+.29,2.82,.08,.86,oro);
      casa.caja(x,4.67,z,2.91,.31,1.76,azul);
      casa.caja(x,4.84,z,2.94,.08,1.79,oro);
      casa.caja(x,5.02,z-.4,2.83,.36,1.78,jade);
      if(j===0||j===2)lamparas.push(farol(raiz,x,4.38,z+1,1.04));
    }
    casa.caja(h*6.2,2.42,-6,1.2,4.61,2.63,rojo);
    casa.caja(h*6.2,4.52,-6.05,1.34,.28,2.77,oro);
    casa.caja(h*6.2,.48,-6.05,1.42,.3,2.77,oro);
    const paño=lote();
    paño.piel(34,7,(u,v)=>v<.13?0xffb04d:rojo,(u,v)=>[
      h*(-u*(1.16+.28*cos(PI*2*v)+v*.69)),
      3.94*v+.38*u*u+.12*cos(u*7*PI),.121*cos(u*9*PI),.6+.41*sin(u*9*PI)]);
    const cortina=paño.montar(raiz,'seda');cortinas.push(cortina);
    cortina.position.set(h*5.83,.94,-5.83);
    lamparas.push(farol(raiz,h*5.64,4.48,-4.08,1.18));
    // Caída de la melena, tallada en rizos de lacas de dos colores.
    for(let j=0;j<4;j++){
      const x=h*(6.75+.56*sin(j*1.1)),y=1.02+j*1.26,z=-4.54;
      cara.relieve(x,y,z,1.13,1.16,.63,j%2?0x088f77:jade,h*.342);
      const a=h*(j%2?.46:-.77);
      cara.piel(22,4,oro,(u,v)=>{
        const b=tau*v,t=u*PI*2.25+a,r=.81*(1-u)+.14+.051*cos(b);
        return [x+h*r*cos(t),y+r*sin(t),z+.64+.05*sin(b)-.24*(1-u)];
      });
    }
    // Arcos exteriores, cuernos, listón dentado y caninos curvados.
    cara.trazo([h*5.8,5.7,-5.96],[h*8.64,5.71,-4.5],[h*8.77,7.35,-4.91],u=>1.1*(1-u)+.02,oro,11,8);
    cara.trazo([h*.1,4.62,-5.34],[h*2.76,4.65,-4.1],[h*6.78,4.07,-5.24],.56,rojo);
    cara.trazo([h*.1,4.25,-5.13],[h*2.76,4.28,-3.96],[h*6.78,3.7,-5.08],.12,oro);
    cara.trazo([h*4.17,4.35,-4.69],[h*4.11,3.7,-4.52],[h*3.48,3.38,-4.48],u=>.44*(1-u),blanco,9,9);
    cara.trazo([h*1.09,4.54,-4.93],[h*1.11,4.25,-4.77],[h*.87,3.95,-4.66],u=>.27*(1-u),blanco,6,8);
    // Ojo de ámbar y borde de jade.
    const ojo=grupo(raiz,h*2.83,5.75,-4.95);ojos.push(ojo);
    ojo.rotation.z=h*.198;
    const iris=lote();
    iris.relieve(0,0,.16,1.93,.99,.45,azul);
    iris.relieve(0,0,.29,1.79,.91,.43,oro);
    iris.relieve(0,0,.405,1.62,.77,.4,blanco);
    iris.montar(ojo);
    const pupila=lote();
    pupila.relieve(0,0,.844,.67,.67,.16,0xe36e21);
    pupila.relieve(0,0,.899,.50,.59,.18,0x220e29);
    pupila.relieve(-.14,.21,1.09,.144,.144,.04,0xffffff,0,10);
    pupila.relieve(.23,-.19,1.088,.073,.068,.024,0xffffbd,0,7);
    pupila.montar(ojo,'luz');
    cara.trazo([h*1,6.47,-4.74],[h*4.18,7.69,-4.73],[h*6.7,6.58,-4.87],
      u=>.48-.47*u*u,0x53d29a,13,9);
    cara.trazo([h*.99,6.46,-4.27],[h*4.18,7.68,-4.42],[h*6.7,6.58,-4.79],
      u=>.085*(1-u),miel);
  }
  cara.relieve(0,5.82,-6.1,7.62,1.72,1.29,jade,0,32);
  cara.relieve(0,4.99,-4.48,1.53,.85,.68,azul);
  for(const h of [-1,1]){
    cara.relieve(h*.62,4.97,-3.98,.79,.59,.39,0x127768,h*.17);
    cara.relieve(h*.66,4.88,-3.61,.42,.19,.073,0x042937,h*.25);
  }
  cara.relieve(0,6.79,-4.86,.61,.65,.25,oro);
  cara.relieve(0,6.79,-4.64,.48,.53,.125,rojo);
  for(let i=0;i<5;i++){
    const a=i*tau/5;
    cara.relieve(.19*cos(a),6.79+.19*sin(a),-4.495,.17,.091,.05,miel,a,8);
  }
  // Barandillas lacadas junto al paseo y ménsulas de madera, sin salirse
  // del margen del camino. Se repiten al fondo tras los guardianes.
  for(const z of [-3.13,3.57]){
    const y=z<0?.62:.34;
    casa.caja(0,y,z,36,.12,.18,rojo);casa.caja(0,y+.071,z,36,.043,.17,oro);
    for(let j=-9;j<=9;j++){
      const x=j*2;
      casa.caja(x,y*.52,z,.145,y*1.45,.16,sombra);
      casa.caja(x,y+.14,z,.181,.142,.21,oro);
    }
  }
  // Títere de junquillo: las siluetas de la cabeza cambian según el
  // personaje. Los pies y manos rotan sobre su propio punto de unión.
  const actor=grupo(raiz,0,.95,-5.51),cuerpo=lote(),cabeza=grupo(actor,0,1.3);
  cuerpo.relieve(0,.68,0,.36,.44,.06,tinta);cuerpo.relieve(0,0,0,.4,.047,.063,tinta);
  cuerpo.montar(actor,'luz');
  const testa=lote();testa.relieve(0,0,0,.56,.5,.08,tinta);
  testa.relieve(.05,0,.085,.059,.075,.022,blanco,0,8);
  testa.relieve(.36,0,.085,.059,.075,.022,blanco,0,8);testa.montar(cabeza,'luz');
  const rasgos={};
  for(const especie of ['ave','orejas','planta','humano','dragon']){
    const a=lote();
    if(especie==='ave'){
      a.trazo([.4,-.09,0],[.68,-.06,0],[.87,-.2,0],u=>.12*(1-u),tinta);
      a.trazo([-.18,.37,0],[-.31,.67,0],[-.7,.76,0],u=>.14*(1-u),tinta);
    }else if(especie==='planta'){
      a.tramo([0,.4,0],[-.09,.75,0],.048,tinta);
      a.relieve(-.31,.75,0,.32,.13,.04,tinta,-.41,9);a.relieve(.12,.79,0,.29,.14,.04,tinta,.54,9);
    }else for(const h of [-1,1]){
      if(especie==='orejas')a.plano([h*.06,.36,0],[h*.5,.14,0],[h*.54,.71,0],[h*.33,.57,0],tinta);
      if(especie==='humano')a.relieve(h*.18,.48,0,.18,.15,.071,tinta,0,10);
      if(especie==='dragon'){
        a.tramo([h*.23,.26,0],[h*.36,.73,0],.069,tinta);
        a.tramo([h*.31,.51,0],[h*.53,.66,0],.054,tinta);
      }
    }
    rasgos[especie]=a.montar(cabeza,'luz');
  }
  const miembros=[];
  for(const h of [-1,1]){
    for(let j=0;j<2;j++){
      const a=lote(),x=j?.26:.14;
      a.tramo([0,0,0],[h*j*.23,-.33,0],.101,tinta);
      a.relieve(h*j*.23,-.33,0,.15,.108,.069,tinta,0,8);
      const b=a.montar(actor,'luz');b.position.set(h*x,j?.82:.46,0);
      miembros.push(b);
    }
  }
  fondo.montar(raiz,'luz').material.fog=false;casa.montar(raiz,'seda');cara.montar(raiz);
  const luzTeatro=luz.montar(raiz,'luz');
  const estanque=pasarela(raiz,true);
  const viento=confeti(raiz,0xffce71,15,-4.93,43);
  function animar(t,progreso,op,c){
    const pj=c?.p?.c?.pj||c?.S?.pl[c.i]?.c?.pj||'neko';
    const especie=/^(grulla|fenix|tengu|kappa)$/.test(pj)?'ave':/^(ryu|hakuryu)$/.test(pj)?'dragon':
      pj==='kodama'?'planta':/^(samurai|geisha|monje|zumian|buda|raijin)$/.test(pj)?'humano':'orejas';
    for(const k in rasgos)rasgos[k].visible=k===especie;
    const dir=(c?.prev||1)%2?-1:1;
    const balance=sin(t*1.5);
    actor.position.x=dir*(1+sin(t*.72))*.85+dir*progreso;
    actor.scale.x=dir;
    cabeza.rotation.z=.11*balance;
    miembros.forEach((m,i)=>m.rotation.z=.44*sin(t*6+(i>1?PI:0)+(i%2?PI:0)));
    ojos.forEach((o,j)=>{
      o.scale.y=.14+.86*Math.min(1,abs((t+.34)%5.2-1.8)*9);
      o.children[1].position.x=actor.position.x*.075-(j?.16:-.16);
    });
    cortinas.forEach((p,j)=>p.scale.x=1+.074*sin(t*2+j)+(op===1?.65*sin(PI*progreso):0));
    lamparas.forEach((a,j)=>a.rotation.z=.075*sin(t*1.76+j));
    luzTeatro.scale.x=c?.d?.giro?-1:1;
    viento(t);estanque(t);
  }
  animar(0,0,-1);
  return {animar,cerrar(){}};
};
})();
