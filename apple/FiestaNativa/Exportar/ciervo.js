// El tesoro del ciervo: la gema nace en el pedestal del centro. Quien la lleva suma solo;
// los demás embisten con el botón para tirársela, y la gema vuelve al centro.
function ciervo(A){
  const {p,rango,sonar}=A,n=p.length,C={x:160,y:94},E=(a,b)=>window.KFJ&&KFJ.en?b:a;
  const gema={x:C.x,y:C.y,dueno:-1,vuelo:0,dx:0,dy:0,espera:1.2};
  let guia=-1,aviso=-9;
  p.forEach((q,i)=>{q.x=i%2?282:38;q.y=n<3?94:i<2?40:150;q.mirar=i%2?-1:1;q.tiempo=q.escudo=q.mareo=q.carrera=0;q.vx=q.vy=0;});
  A.gema=gema;
  const doble=()=>A.t>A.ficha.segs-8;
  const suelta=(de,a)=>{
    guia=-1;gema.dueno=-1;gema.dx=de.x;gema.dy=de.y;gema.vuelo=.55;gema.espera=0;aviso=A.t;
    de.mareo=.85;de.tiempo=0;A.efecto(de.x,de.y,oro,'corte',30);A.chispas(de.x,de.y,oro,14);A.son('mazo',de);
    a.logro=A.t;
  };
  A.ai=q=>{
    if(q.i===guia){
      // Huir del más próximo y rodear el centro, sin quedarse en una esquina.
      const e=cerca(q,p.filter(b=>b!==q)),d=dist(q,e);
      const x=(q.x-e.x)/(d||1)*60+(C.x-q.x)*.55-(q.y-C.y)*.3,y=(q.y-e.y)/(d||1)*60+(C.y-q.y)*.7+(q.x-C.x)*.3;
      const m=Math.hypot(x,y)||1;return {x:x/m,y:y/m,a:d<31&&!q.pulsado};
    }
    const o=guia<0?gema:p[guia],d=dist(q,o);
    return {...ir(q,o.x+rango(-6,6),o.y+rango(-6,6)),a:guia>=0&&d<44&&!q.pulsado&&A.azar()<.4+.2*q.nivel};
  };
  A.paso=dt=>{
    gema.espera=Math.max(0,gema.espera-dt);
    if(gema.vuelo>0){
      gema.vuelo=Math.max(0,gema.vuelo-dt);const u=1-gema.vuelo/.55;
      gema.x=gema.dx+(C.x-gema.dx)*u;gema.y=gema.dy+(C.y-gema.dy)*u;
    }
    for(const q of p){
      q.escudo=Math.max(0,q.escudo-dt);q.mareo=Math.max(0,q.mareo-dt);
      if(q.pulso&&!q.cd&&!q.mareo){
        const m=Math.hypot(q.dx,q.dy);
        q.vx=m>.1?q.dx/m:q.mirar;q.vy=m>.1?q.dy/m:0;q.carrera=.2;q.cd=1.05;q.salio=A.t;
        A.efecto(q.x,q.y+5,q.color,'hojas',13);A.son('viento',q);
      }
      if(q.mareo)continue;
      if(q.carrera>0){
        q.carrera=Math.max(0,q.carrera-dt);
        q.x=L(q.x+q.vx*245*dt,10,W-10);q.y=L(q.y+q.vy*245*dt,16,H-10);
      }else mover(q,dt,q.i===guia?72:90,12);
    }
    // Embestidas: al portador le tiran la gema; a cualquier otro lo apartan un instante.
    // Se deciden sobre el mismo instante y en orden sorteado, para que ninguna plaza tenga ventaja.
    const lanzados=p.filter(q=>q.carrera>0),desde=lanzados.length>1?A.dado(lanzados.length):0;
    lanzados.map((_,k)=>lanzados[(k+desde)%lanzados.length]).forEach(q=>{
      const o=cerca(q,p.filter(o=>o!==q&&!(o.escudo>0)&&!o.mareo&&dist(q,o)<=17));
      if(!o||q.mareo)return;
      q.carrera=0;
      if(o.i===guia)suelta(o,q);
      else if(!lanzados.includes(o)){o.mareo=.32;o.x=L(o.x+q.vx*13,10,W-10);o.y=L(o.y+q.vy*13,16,H-10);A.efecto(o.x,o.y,blanco,'onda',15);A.son('golpe',q);}
    });
    if(guia<0&&!gema.vuelo&&!gema.espera){
      const L2=p.filter(q=>!q.mareo&&dist(q,gema)<14).sort((a,b)=>dist(a,gema)-dist(b,gema));
      // En un empate exacto nadie la toma hasta que uno se adelanta.
      if(L2.length&&!(L2[1]&&Math.abs(dist(L2[0],gema)-dist(L2[1],gema))<1e-6)){
        const q=L2[0];guia=gema.dueno=q.i;q.escudo=.8;q.tiempo=0;A.efecto(q.x,q.y,oro,'luz',30);A.son('recoge',q);
      }
    }
    if(guia>=0){
      const q=p[guia];gema.x=q.x;gema.y=q.y;q.tiempo+=dt;
      if(q.tiempo+1e-7>=.5){q.tiempo=Math.max(0,q.tiempo-.5);A.sumar(q,doble()?2:1);}
    }
    for(const q of p)q.atento=q.i===guia||!q.cd&&dist(q,gema)<40;
  };
  A.pintar=g=>{
    const {r,disco,aro,luz,texto,flecha,arco}=g,t=A.reducido?0:A.t,libre=guia<0,col=doble()?coral:oro;
    disco(C.x,C.y+7,19,'#0d2c2e88');disco(C.x,C.y+5,17,tinta);disco(C.x,C.y+4,16,'#7d8f86');disco(C.x,C.y+2,14,'#b9c7b2');aro(C.x,C.y+2,12,'#5f7468');
    if(libre){
      // Haz de luz: se ve desde cualquier esquina dónde está la gema.
      for(let k=0;k<5;k++)r(gema.x-9+k*2,0,19-k*4,gema.y,'#ffe98a1c');
      aro(gema.x,gema.y,17+2*Math.sin(t*7),oro,2);
    }
    const orden=p.slice().sort((a,b)=>(a.i===guia)-(b.i===guia)||a.y-b.y);
    for(const q of orden){
      const lleva=q.i===guia;
      if(lleva){disco(q.x,q.y+3,17,'#ffe98a55');aro(q.x,q.y+3,17,col,2);arco(q.x,q.y+3,20,q.tiempo*2,blanco);if(q.escudo>0)aro(q.x,q.y+3,22,aqua,2);}
      else{
        const d=dist(q,gema);
        if(!q.mareo&&d>30)flecha(q.x+17*(gema.x-q.x)/d,q.y+2+17*(gema.y-q.y)/d,(gema.x-q.x)/d,(gema.y-q.y)/d,oro);
        if(q.cd>0)arco(q.x,q.y+3,12,1-q.cd/1.05,q.color);else if(!libre&&d<44)aro(q.x,q.y+3,13,blanco,2);
      }
      if(q.carrera>0&&!A.reducido)for(let k=1;k<4;k++)disco(q.x-q.vx*9*k,q.y+2-q.vy*9*k,5-k,q.color+'99');
      g.pj(q,q.x,q.y+10,21,q.mareo?'perder':A.t-(q.logro??-9)<.5?'ganar':q.dx||q.dy||q.carrera?'correr':'idle',t);
      if(q.mareo>.35)for(let k=0;k<3;k++)luz(q.x+Math.cos(t*8+k*2.1)*9,q.y-15+Math.sin(t*8+k*2.1)*3,oro,2);
    }
    const y=libre?gema.y-(gema.vuelo?34*Math.sin(Math.PI*gema.vuelo/.55):2+2*Math.sin(t*5)):Math.max(9,gema.y-23);
    g.gema(gema.x,y,col,libre?9:7);luz(gema.x-3,y-4,blanco,2);
    // Una sola frase corta dice qué toca hacer ahora.
    if(libre&&!gema.vuelo)texto(E('¡A por la gema!','Get the gem!'),160,64,blanco,12);
    else if(libre&&A.t-aviso<.55)texto(E('¡La soltó!','Dropped it!'),160,36,oro,13);
    if(doble())texto(E('¡Vale doble!','Double points!'),160,20,coral,13);
  };
}
