// Gran tambor del río: canción propia (snd/tambor-v1/festival.mp3, 120 golpes por minuto exactos)
// y círculos que llegan al tambor al ritmo de la música. El reloj del juego sigue al de la canción.
const FESTIVAL=(()=>{
  let buf=null,pide=null,src=null,vol=null,t0=0,off=0,ritmo=1,visto=0,quieto=0;
  const ac=()=>window.K?.ac?.(),puede=()=>K.sfx?.on!==false&&K.MUS?.on!==false;
  const para=()=>{if(!src)return;const a=ac(),s=src;src=null;try{vol.gain.setTargetAtTime(0,a.currentTime,.05);s.stop(a.currentTime+.3);}catch(e){}K.MUS?.duck?.(200,.001);};
  const pos=()=>off+(ac().currentTime-t0)*ritmo-.02;
  return {
    prepara(){
      const a=ac();if(buf||pide||!a)return;
      pide=fetch('snd/tambor-v1/festival.mp3').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer();})
        .then(b=>new Promise((si,no)=>a.decodeAudioData(b,si,no)?.catch?.(no))).then(b=>{buf=b;}).catch(e=>{console.warn('tambor',e);});
    },
    // Devuelve el segundo de la canción que se oye, o null si no suena y manda el reloj normal.
    sigue(sonar,t,r){
      const a=ac();
      if(!sonar||!buf||!a||a.state!=='running'||!puede()||t>buf.duration-.1){para();return null;}
      if(src&&(ritmo!==r||Math.abs(pos()-t)>.5))para();
      if(!src){
        src=a.createBufferSource();vol=a.createGain();src.buffer=buf;src.playbackRate.value=ritmo=r;vol.gain.value=.8;
        src.connect(vol).connect(a.destination);off=t;t0=a.currentTime;src.start(t0,off);K.MUS?.duck?.(45000,.001);visto=-1;quieto=0;
      }
      // Si el reloj de audio se detiene, el juego no se queda esperándolo.
      const p=pos();
      if(p===visto){if(++quieto>20)return null;}else{quieto=0;visto=p;}
      return p;
    },para
  };
})();
R.festival=id=>id==='pulso'?FESTIVAL:null;
function tamborRio(A){
  const {p,rango,azar}=A,n=p.length,E=(a,b)=>window.KFJ&&KFJ.en?b:a;
  // Cada compás dura 2 s y tiene 8 pasos: x golpe, o golpe dorado, = redoble.
  const partitura=['x...x...','x...x...','x...x.x.','x.x.o...','x.x.x.x.','x.xxx...','x.x.xxx.','====.o..',
    'x..x..x.','x..x..o.','xxx.xxx.','x.xxx.o.','x.xxx.xx','xxx.x.o.','=======.','x.x..o..'];
  const notas=[],redobles=[];
  partitura.forEach((c,b)=>{
    const v=b<4?84:b<8?98:b<12?112:124;
    for(let k=0;k<8;k++){
      const t=2.018+b*2+k*.25;
      if(c[k]==='x'||c[k]==='o')notas.push({t,v,oro:c[k]==='o'});
      if(c[k]==='='&&c[k-1]!=='='){let z=k;while(c[z+1]==='=')z++;redobles.push({t,v,fin:t+(z-k)*.25+.12});}
    }
  });
  A.notas=notas;
  const alto=Math.min(56,(H-10)/n),y0=(H-alto*n)/2,X=74;
  const fila=q=>y0+alto*(q.i+.5);
  p.forEach(q=>{q.x=26;q.y=fila(q)+10;q.hecho=new Int8Array(notas.length);q.sig=0;q.racha=0;q.mejor=0;q.golpe=-9;q.juicio='';q.dicho=-9;q.auto=-9;});
  A.ai=q=>{
    q.auto=A.t;
    if(!q.plan)q.plan=notas.map(o=>azar()<[.26,.14,.06][q.nivel]?null:o.t+(rango(-1,1)+rango(-1,1))*[.085,.065,.045][q.nivel]);
    return {};
  };
  const redoble=()=>redobles.find(o=>A.t>=o.t-.05&&A.t<=o.fin);
  const decir=(q,s,col)=>{q.juicio=s;q.tono=col;q.dicho=A.t;};
  function golpear(q){
    if(q.cd)return;
    q.golpe=A.t;A.son('taiko',q);
    const y=fila(q);let k=-1,d=.171;
    for(let i=q.sig;i<notas.length&&notas[i].t<A.t+d;i++){const e=Math.abs(notas[i].t-A.t);if(!q.hecho[i]&&e<d){d=e;k=i;}}
    if(k<0){
      const r=redoble();
      if(r&&A.t-(q.ultimo??-9)>.09){q.ultimo=A.t;decir(q,E('¡Redoble!','Drum roll!'),oro);A.sumar(q,1,X+16,y-6,X,y);}
      else if(!r){q.racha=0;q.cd=.32; // Golpear sin ton ni son no ayuda.
        decir(q,E('Espera','Wait'),'#b9b4d8');}
      return;
    }
    const o=notas[k],v=d<=.06?3:d<=.115?2:1;
    q.hecho[k]=1;q.racha=v>1?q.racha+1:0;q.mejor=Math.max(q.mejor,q.racha);
    decir(q,v===3?E('¡Perfecto!','Perfect!'):v===2?E('¡Bien!','Good!'):A.t<o.t?E('Antes','Early'):E('Tarde','Late'),v===3?oro:v===2?aqua:blanco);
    A.efecto(X,y,v===3?oro:q.color,v===3?'luz':'onda',v===3?27:18);
    A.sumar(q,v*(o.oro?2:1)+(q.racha&&q.racha%10===0?3:0),X+20,y-8,X,y);
    if(q.racha&&q.racha%10===0){decir(q,E('¡Racha de ','Streak ')+q.racha+'!',oro);A.chispas(X,y,oro,16);}
  }
  A.paso=()=>{
    for(const q of p){
      if(A.t-q.auto<.7&&q.plan){
        for(let i=q.sig;i<notas.length&&notas[i].t<A.t+.3;i++)if(q.plan[i]!=null&&!q.hecho[i]&&A.t>=q.plan[i]){q.plan[i]=null;golpear(q);break;}
        const r=redoble();
        if(r&&A.t>r.t&&A.t-(q.ultimo??-9)>[.3,.24,.19][q.nivel])golpear(q);
      }else if(q.pulso)golpear(q);
      while(q.sig<notas.length&&(q.hecho[q.sig]||notas[q.sig].t<A.t-.171)){
        if(!q.hecho[q.sig]){q.racha=0;decir(q,E('¡Se fue!','Missed!'),coral);}
        q.sig++;
      }
      q.atento=q.sig<notas.length&&Math.abs(notas[q.sig].t-A.t)<.3||!!redoble();
    }
  };
  A.pintar=g=>{
    const {r,disco,aro,luz,texto,linea}=g,t=A.t,late=A.reducido?0:Math.max(0,1-((t-.018)%.5)/.22);
    for(const q of p){
      const y=fila(q),h=alto-5,R1=Math.min(17,h*.36),ya=t-q.golpe;
      r(3,y-h/2,W-6,h,tinta);r(5,y-h/2+2,W-10,h-4,'#2a2359');r(5,y-h/2+2,44,h-4,q.borde);r(49,y-h/2+2,2,h-4,q.color);
      r(51,y-1,W-58,2,'#fff8de2e');
      const cab=o=>X+(o.t-t)*o.v;
      for(const o of redobles){
        const a=Math.max(X,cab(o)),b=Math.min(W-6,X+(o.fin-t)*o.v);
        if(b<=a)continue;
        r(a,y-9,b-a,18,tinta);r(a,y-7,b-a,14,oro);r(a,y-7,b-a,4,'#fff3b0');for(let x=a+4;x<b-3;x+=9)r(x,y-1,4,3,'#c2561d');
      }
      // El tambor late con la música y se hunde al golpearlo.
      const k=ya<.12?-2:Math.round(late*2);
      disco(X,y,R1+5+k,tinta);disco(X,y,R1+4+k,'#a8322c');disco(X,y,R1+k,'#fff1cf');aro(X,y,R1-3+k,'#d8a35a',2);
      if(ya<.16)disco(X,y,R1+k,q.color+'99');
      aro(X,y,R1+6,redoble()?oro:blanco,2);
      for(let i=notas.length-1;i>=q.sig;i--){
        const o=notas[i],x=cab(o);
        if(q.hecho[i]||x>W+16||x<X-20)continue;
        const R2=o.oro?R1+1:R1-3;
        disco(x,y,R2+2,tinta);disco(x,y,R2+1,blanco);disco(x,y,R2-1,o.oro?oro:coral);disco(x-R2*.3,y-R2*.35,Math.max(1,R2*.25),'#fff8');
        if(o.oro)luz(x,y,blanco,4);
      }
      const u=t-q.dicho;
      if(q.juicio&&u<.5)texto(q.juicio,X+60,y-h/2+10-Math.min(3,u*18),q.tono,11);
      if(q.racha>=4)texto('x'+q.racha,W-20,y-h/2+9,oro,10);
      g.pj(q,27,y+Math.min(16,h/2-3),Math.min(26,h-14),ya<.18?'correr':u<.5&&q.tono===coral?'perder':q.racha>=10?'ganar':'idle',t);
      linea(37,y+2,ya<.12?X-8:X-20,ya<.12?y:y-12,'#ffe0a6',2);
    }
  };
}
