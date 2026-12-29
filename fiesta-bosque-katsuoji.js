// Katsuō-ji · La calle de los siete deseos. Arquitectura de aleros curvos,
// celosías doradas y muñecos de papel maché pintados a mano sobre su relieve.
(() => {
'use strict';
const G=K.games;
const {PI,sin,cos,abs,sqrt}=Math,tau=2*PI;
const interp=(a,b,u)=>a+(b-a)*u;
(G.FZ_BOSQUES||={}).katsuoji=({s,T,ligero})=>{
  const {grupo,lote,farol,montes,confeti,pasarela}=G.FZ_BOSQUES_TALLER(T,ligero);
  const raiz=grupo(s);raiz.name='Katsuō-ji · Siete deseos de laca';
  const tinta=0x221332,laton=0xffb239,miel=0xffdb7a,marfil=0xffedb8,rojo=0xdc3024;
  const vino=0x661737,madera=0x8b352c,azul=0x143957;
  const pueblo=lote(),cielo=lote(),luz=lote(),barrio=lote(),faroles=[],caras=[];
  montes(cielo,0x725184,0x3b3b67,[0xff926d,0xf0987b,0xcc627f,0x794577,0x413961]);
  // Luna color de melocotón y jirones de nubes al estilo de los biombos.
  cielo.relieve(6.73,5.42,-17.74,3.5,3.5,.04,0xffde82,0,32);
  for(let j=0;j<8;j++){
    const x=-19+j*5.3, y=5.74+1.26*sin(j*2.6),z=-17+j*.04;
    cielo.tramo([x-2.7,y,z],[x+1.9,y,z],.055,0xffbd9d);
    cielo.tramo([x-.7,y+.23,z],[x+3.3,y+.23,z],.065,0xffc293);
  }
  // Alas, faldones y dos remates ikaruga. La cara frontal se curva hasta
  // las esquinas y las tejas de los lados descienden hasta el mismo borde.
  function techo(x,y,z,w,p,h,grande){
    const w0=w*.42,p0=p*.12,n=grande?12:6;
    function punto(i,u,v){
      const a=u*2-1;
      const alero=h*(v*v+.27*a*a*(1-v));
      const q=interp(w,w0,v),f=interp(p,p0,v);
      return [x+(i%2===0?a:i===1?1:-1)*q,y+alero,
        z+(i%2?a:i===0?1:-1)*f,.71+.4*v+.14*cos(u*n*tau)];
    }
    for(let i=0;i<4;i++){
      const borde=(u,v)=>punto(i,u,v);
      pueblo.piel(n,3,grande?0x21526a:0x294768,borde);
      pueblo.piel(n,2,(u,v)=>v>.5?miel:0x9b392b,(u,v)=>{
        const q=borde(u,0);q[1]-=(1-v)*.23;return q;
      });
      if(i===0||grande&&i!==2){
        for(let j=0;j<=n;j++){
          const q=(u,v)=>{
            const p=borde(j/n,u);
            const a=.033*cos(v*tau);p[1]+=.026*sin(v*tau);
            if(i%2)p[2]+=a;else p[0]+=a;
            return p;
          };
          if(!ligero)pueblo.piel(2,3,j%4?0x407074:laton,q);
        }
      }
    }
    pueblo.caja(x,y+h,z,2*w0+.21,.11,2*p0+.12,tinta);
    pueblo.caja(x,y+h+.066,z,2*w0+.24,.038,2*p0+.1,laton);
    for(const s of [-1,1]){
      pueblo.trazo([x+s*w0,y+h,z+.02],[x+s*(w0+.29),y+h,z+.02],[x+s*(w0+.29),y+h+.26,z+.02],u=>.083*(1-u),laton);
      if(grande){
        pueblo.torno(x+s*(w-.12),y+h*.23,z+p-.04,[[-.68,.143],[-.62,.136],[-.44,.093],[-.38,.043]],laton,8);
        pueblo.tramo([x+s*(w-.12),y+h*.23-.2,z+p-.04],[x+s*(w-.12),y+h*.23-.81,z+p-.04],.021,vino);
      }
    }
  }
  function salon(x,y,z,w,p,h,principal){
    const col=principal?rojo:0x912333;
    const n=principal?6:4;
    pueblo.caja(x,y+h*.5,z,w*2,h,2*p,col);
    pueblo.caja(x,y+h-.15,z,w*2+.28,.28,p*2+.27,vino);
    pueblo.caja(x,y+.03,z,w*2+.4,.16,p*2+.41,madera);
    luz.caja(x,y+h*.5,z+p+.01,w*1.93,h*.72,.05,principal?0xffba47:0xff9054);
    for(let j=0;j<=n;j++){
      const X=x+w*(j/n*2-1);
      pueblo.caja(X,y+h*.46,z+p+.092,.15,h*.94,.16,col);
      pueblo.caja(X,y+h*.79,z+p+.13,.19,.107,.18,laton);
      pueblo.caja(X,y+h*.15,z+p+.1,.18,.113,.18,laton);
      if(j>0)for(let k=1;k<=3;k+=ligero?3:1)pueblo.caja(X-k*w/(2*n),y+h*.49,z+p+.055,.029,h*.74,.045,madera);
      if(principal)pueblo.caja(X,y+h-.17,z+p+.13,.3,.15,.32,laton);
    }
    for(let j=0;j<3;j++)pueblo.caja(x,y+h*(.19+j*.297),z+p+.068,w*2,j===1?.057:.083,.063,col);
    pueblo.caja(x,y+.16,z+p+.29,w*2+.12,.09,.12,laton);
    pueblo.caja(x,y+h-.067,z+p+.12,w*2+.36,.073,.22,miel);
    if(principal){
      pueblo.caja(x,y+h*.43,z+p+.15,1.06,h*.81,.18,tinta);
      pueblo.caja(x,y+h*.43,z+p+.26,.94,h*.71,.06,vino);
      for(let j=0;j<5;j++){
        const a=j*tau/5;
        luz.relieve(x+.172*cos(a),y+h*.46+.172*sin(a),z+p+.323,.139,.08,.024,miel,a,8);
      }
    }
  }
  // La pagoda tiene pasarela propia. Los tejados comparten pendiente,
  // pero cada planta es más estrecha que la inmediatamente inferior.
  for(let j=0;j<3;j++){
    const w=2.87-.54*j,y=1.49+j*1.48,p=1.68-j*.29;
    salon(0,y,-10,w,p,1.55,true);
    techo(0,y+1.57,-10,w+1.23,p+.83,.85,true);
  }
  pueblo.torno(0,6.73,-10,[[0,.18],[.17,.16],[.27,.054],[1.72,.019]],laton,10);
  for(let j=0;j<8;j++)pueblo.torno(0,7.02+j*.125,-10,[[0,.24-j*.014],[.055,.19-j*.014]],miel,10);
  for(const h of [-1,1]){
    for(let j=0;j<4;j++){
      const x=h*(4.73+j*4.53),y=.7+.62*cos(j*PI),z=-11.3+1.2*j,w=2.18;
      salon(x,.22,z,w,1.53,2.5+y,false);
      techo(x,2.72+y,z,w+.73,1.96,.91,false);
      const k=1.68-.28*(j%2);
      salon(x,3.39+y,z-.39,k,1.34,1.44,false);
      techo(x,4.83+y,z-.39,k+.52,1.71,.76,false);
      if(j<3)faroles.push(farol(raiz,x,2.92+y,z+1.94,.84));
      // Toldos superpuestos, con el mon floral en la caída de cada paño.
      for(let u=-1;u<=1;u++){
        const X=x+u*.89,Y=2.13+y,Z=z+1.87;
        const sano=j%2?0x094466:0x991e36;
        pueblo.caja(X,Y,Z,.84,.93,.081,sano);
        pueblo.caja(X,Y-.376,Z+.05,.84,.044,.022,laton);
        for(let k=0;k<5;k++){
          const a=k*tau/5;
          luz.relieve(X+.135*cos(a),Y+.114*sin(a),Z+.05,.094,.056,.019,miel,a,6);
        }
      }
    }
    // Izquierda y derecha de la avenida. Puente de laca sobre la calle
    // interior, con vigas recortadas y barandilla que sigue el arco.
    for(let tramo=0;tramo<2;tramo++){
      const x=h*(6.2+6.95*tramo),z=-5.64-.4*tramo;
      const arco=(u,v)=>[x+(u-.5)*7.33,1.83+1.1*sin(u*PI)+v*.25,z];
      pueblo.piel(22,1,rojo,arco);
      pueblo.piel(22,1,laton,(u,v)=>{const q=arco(u,.86);q[1]+=v*.058;q[2]+=.04;return q;});
      pueblo.piel(22,1,rojo,(u,v)=>{const q=arco(u,1);q[1]+=.43+v*.098;return q;});
      for(let j=0;j<12;j++){
        const [x1,y1,z1]=arco(j/11,1);
        pueblo.caja(x1,y1+.28,z1,.08,.65,.12,vino);
        pueblo.caja(x1,y1+.62,z1,.1,.13,.12,laton);
      }
    }
    faroles.push(farol(raiz,h*2.27,4.17,-7.96,.86));
  }
  // Pedestales octogonales y suelo de laca bajo los darumas.
  barrio.caja(0,.17,-5.38,37,.41,3.13,vino);
  barrio.caja(0,.4,-5.38,37,.076,3.13,laton);
  barrio.caja(0,.465,-5.38,37,.08,3.14,madera);
  for(let j=0;j<7;j++){
    const x=3.44*(j-3),z=-4.89-.43*cos((j-3)*1.92);
    barrio.torno(x,.48,z,[[0,1.15],[.093,1.23],[.166,1.23,laton],[.26,1.12,0xca3125],[.28,1.13,laton]],0x401733,10);
    const actor=grupo(raiz,x,.74,z);
    const b=lote(),ojo=lote(),iris=lote();
    const base=[0xb92238,0x158683,0xdc3122,0xf7a21d,0xd83854,0x35468c,0xcd3328][j];
    const laca=[0x7b1530,0x064854,0x9e172e,0x9a3419,0x90224b,0x23286a,0xa11720][j];
    // El perfil asimétrico le da el peso bajo del okiagari koboshi.
    const radio=u=>.29*(1-u)+.848*powRadio(u);
    function powRadio(u){return Math.pow(Math.max(0,sin(u*PI)),.39)*(1.14-u*.33);}
    b.piel(ligero?16:26,ligero?9:14,(u,v)=>v<.16?laca:base,(u,v)=>{
      const r=radio(v);return [r*sin(u*tau),v*2.21,r*cos(u*tau),.63+.44*v];
    });

    // Máscara crema con doble filete. Los ojos no flotan: los relieves se
    // apoyan en la curvatura del mismo papel, hasta el borde exterior.
    const relieve=(x,y)=>1.166-.35*x*x-.29*(y-1.26)**2;
    for(const [k,color,offset] of [[1.02,tinta,-.028],[.96,0xffb74a,-.016],[.9,marfil,0]]){
      b.piel(ligero?14:24,4,color,(u,v)=>{
        const x=k*v*.958*sin(u*tau),y=1.35+k*v*.725*cos(u*tau);
        return [x,y,relieve(x,y)+offset,.94+.1*cos(u*tau)];
      });
    }
    for(const h of [-1,1]){
      const X=h*.354,Y=1.42;
      const Z=relieve(X,Y);
      // Cejas y bigotes curvados en pinceladas afiladas.
      b.trazo([h*.06,1.62,1.15],[h*.34,1.98,1.06],[h*.694,1.65,.952],u=>.027+.047*sin(PI*u),tinta);
      b.trazo([h*.08,1.63,1.16],[h*.31,1.88,1.08],[h*.47,1.775,1.015],u=>.047*(1-u),tinta);
      b.trazo([h*.01,.965,1.15],[h*.22,1.164,1.203],[h*.515,1.02,1.076],u=>.058*(1-u),tinta);
      b.trazo([h*.095,.99,1.153],[h*.5,.852,1.116],[h*.78,1.19,.938],u=>.097*sin(PI*u),tinta);
      b.trazo([h*.059,.763,1.121],[h*.14,.74,1.11],[h*.275,.868,1.11],u=>.047*(1-u),tinta);
      ojo.relieve(X,Y,Z,.294,.279,.064,tinta,0,10);
      ojo.relieve(X,Y,Z+.018,.265,.253,.068,0xfff9de,0,10);
      const pincel=h===1?iris:ojo;
      pincel.relieve(X-h*.052,Y-.016,Z+.078,.129,.163,.055,tinta,0,12);
      pincel.relieve(X-h*.052-.019,Y+.043,Z+.126,.042,.044,.014,0xffffff,0,6);
      for(let n=0;n<2;n++){
        const a=.31+n*.16;
        b.trazo([h*a,.285,.939-.071*n],[h*(a+.17),.442,.939-.071*n],[h*(a+.18),.598,.963-.131*n],
          u=>.044*(1-u*.61),miel,4);
      }
    }
    for(let j=0;j<5;j++){
      const a=tau*j/5+.26;
      b.relieve(.144*cos(a),.457+.126*sin(a),1.047,.138,.069,.038,miel,a,8);
    }
    b.montar(actor);ojo.montar(actor,'luz');const pupila=iris.montar(actor,'luz');
    caras.push({actor,pupila});
  }
  // Pasarela con ofrendas. Deja libre tanto cada losa como la curva de su
  // enlace. El plano más cercano se conserva bajo los tobillos del jugador.
  for(const z of [-3.36,3.64]){
    const y=z<0?.39:.23;
    pueblo.caja(0,y,z,37,.12,.18,rojo);
    pueblo.caja(0,y+.072,z,37,.04,.18,laton);
    for(let j=-9;j<=9;j++){
      const x=j*2;
      pueblo.caja(x,y*.55,z,.16,y+.22,.18,madera);
      pueblo.caja(x,y+.18,z,.18,.092,.21,laton);
    }
  }
  cielo.montar(raiz,'luz').material.fog=false;luz.montar(raiz,'luz');pueblo.montar(raiz,'seda');barrio.montar(raiz);
  const estanque=pasarela(raiz,false);
  const viento=confeti(raiz,0xff9244,15,-5.45,54);
  function animar(t,progreso,op,c){
    const ojos=c?.d?.caras||0;
    const saludo=ojos>=7?.08+.27*(1+cos(PI+progreso*tau)):0;
    for(let j=0;j<7;j++){
      const {actor,pupila}=caras[j];
      pupila.visible=j<ojos;
      actor.rotation.z=sin(1.53*t+j*1.3)*(j===ojos?.084:.026);
      actor.rotation.x=saludo;actor.position.y=.74+sin(saludo)*.57;
    }
    faroles.forEach((o,j)=>o.rotation.z=sin(t*1.76+j)*.052);
    viento(t);estanque(t);
  }
  animar(0,0,-1);
  return {animar,cerrar(){}};
};
})();
