// El Buda anda a ras de la baldosa. Las dos corolas se abren alternadamente
// en el suelo. El oro se levanta detrás de los hombros, dejando libre la cara.
(function(){
const V=K.games.FZ_DESPLAZA;
V.loto=function(personaje,h,calma){
  const estado={avance:0,luz:0,pulso(dt){this.avance=Math.max(0,this.avance-dt)}};
  if(calma)return estado;
  const T=window.THREE,tau=Math.PI*2,raiz=new T.Group();
  raiz.name='Loto';raiz.visible=false;raiz.scale.setScalar(h);
  personaje.add(raiz);
  const tonos=[0xe87533,0xffbd50,0xffed9c,0xfffbea].map(c=>new T.Color(c));
  function dibujo(trazar){
    const pts=[],rgb=[],idx=[];
    function cinta(n,punto){
      const base=pts.length/3;
      for(let j=0;j<=n;j++){
        for(const lado of [-1,1]){
          const [x,y,z,t]=punto(j/n,lado),color=tonos[t];
          pts.push(x,y,z);rgb.push(color.r,color.g,color.b);
        }
        const i=base+2*j;
        if(j)idx.push(i-2,i-1,i,i,i-1,i+1);
      }
    }
    trazar(cinta);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geo.setIndex(idx);
    const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,
      transparent:true,depthWrite:false});
    mat.forceSinglePass=true;
    const m=new T.Mesh(geo,mat);raiz.add(m);return m;
  }
  const flor=dibujo(cinta=>{
    for(let i=0;i<8;i++){
      const ang=tau*i/8,ca=Math.cos(ang),sa=Math.sin(ang);
      for(const s of [-1,1])cinta(12,(u,l)=>{
        const b=Math.sin(Math.PI*u),r=.107+.357*u;
        const x=s*(.082*b*(.68+.72*u)+l*.009*b**.45);
        return [r*ca+x*sa,.015+.035*u**3,r*sa-x*ca,u>.73?3:l===1?1:2];
      });
      cinta(6,(u,l)=>{
        const a=ang+.72*u,r=.365+l*.007*Math.sin(Math.PI*u);
        return [r*Math.cos(a),.022,r*Math.sin(a),2];
      });
    }
  });
  const eco=new T.Mesh(flor.geometry,flor.material.clone());raiz.add(eco);
  eco.rotation.y=Math.PI/8;
  const hebras=dibujo(cinta=>{
    for(const s of [-1,1]){
      for(let i=0;i<2;i++)cinta(32,(u,l)=>{
        const b=Math.sin(u*Math.PI),a=(u-.38)*3.08+.45*i;
        const r=.40+.095*b-.051*i+.012*b*l;
        return [s*r*Math.cos(a),.035+u*(i?.41:.68),-.12-r*Math.sin(a),
          u>.76?3:l===1?1:i?2:0];
      });
      // Hojas de pan de oro. Los extremos agudos giran con el hilo.
      for(let i=0;i<6;i++)cinta(6,(u,l)=>{
        const a=2.39*i+.45*s,w=(1-Math.abs(2*u-1))**2;
        return [s*(.412+.074*Math.sin(a)+.026*w*l),.077+.095*i+.069*u,
          -.085+.199*Math.cos(a),w>.38?3:1];
      });
    }
  });
  let tiempo=0;
  estado.pulso=function(dt,vel,cortar){
    const paso=Math.min(.1,Math.max(0,dt));
    const anda=!cortar && this.avance>0 && vel>.025;
    this.avance=cortar?0:Math.max(0,this.avance-paso);
    this.luz=cortar?0:this.luz+((anda?1:0)-this.luz)*(1-Math.exp(-paso*(anda?12:9)));
    if(this.luz<.008&&!anda){raiz.visible=false;this.luz=0;return}
    raiz.visible=true;
    tiempo=(tiempo+paso*(.87+.09*Math.min(2,vel)))%1000;
    const a=tau*tiempo;
    flor.rotation.y=.13*Math.sin(a);
    flor.scale.setScalar(.94+.045*Math.sin(2*a));
    flor.material.opacity=this.luz*.9;
    const p=tiempo*2%1;
    eco.scale.setScalar(.8+.56*p);eco.material.opacity=this.luz*.47*Math.sin(Math.PI*p)**2;
    hebras.rotation.y=.16*Math.sin(a);hebras.position.y=.028*Math.cos(a);
    hebras.scale.setScalar(.99+.04*Math.cos(a));hebras.material.opacity=.89*this.luz;
  };
  return estado;
};
})();
