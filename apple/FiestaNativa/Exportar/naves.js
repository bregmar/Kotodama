// Shibuya orbital. El telón se hornea al entrar, con su propia secuencia
// reproducible para que ni las estrellas ni el decorado cambien la partida.
R.fondoNaves=function(g,A){
  const mina=A.id==='astros', {c,r,disco}=g;
  let semilla=734;
  const azar=n=>{semilla=semilla*16807%2147483647;return Math.floor(n*semilla/2147483647);};
  function degradado(y,h,...col){
    const d=c.createLinearGradient(0,y,0,y+h);
    col.forEach((t,k)=>d.addColorStop(k/(col.length-1),t));
    r(0,y,W,h,d);
  }
  if(mina)degradado(0,H,'#10122e','#22133e','#492653','#9f495c','#eba063');
  else degradado(0,H,'#070e2b','#132057','#4d3a88','#dc607e','#331955');
  // Nebulosas, en planos con bordes escalonados.
  const color=mina?'#ec6285':'#6276dc';
  for(let i=0;i<245;i++){
    const x=azar(W),y=(mina?x*.31:105-x*.42)+azar(34)-20+8*Math.sin(x*.05);
    const t=1+azar(10);
    r(x-t,y,t*3,1+azar(5),color+'0f');
    r(x,y-1,t,1,color+'17');
  }
  for(let i=0;i<275;i++){
    const x=azar(W),y=azar(146);
    if(i%36===0){r(x-2,y,5,1,'#aac8ff50');r(x,y-2,1,5,'#bda7ff66');}
    r(x,y,1,1,i%36===0?'#eeddea':i%6?'#c5c8ff55':'#ffba9677');
  }
  function astro(x,y,t,col){
    for(let j=4;j>0;j--)disco(x,y,t+j*4,col[1]+'0c');
    for(let j=-t;j<t;j++){
      const a=Math.floor(Math.sqrt(t*t-j*j)),i=Math.floor((j+t)*(col.length-1)/(2*t));
      r(x-a,y+j,a*2+1,1,col[i]);r(x-a,y+j,1,1,col[0]);
      if(a>8&&azar(3)===0)r(x-a+azar(a),y+j,azar(a)+1,1,col[i+1]);
    }
  }
  if(!mina){
    astro(247,44,29,['#ffe3ae','#ffd0a0','#ffb198','#f79395','#e47b94','#be5790']);
    for(const [x,y,t] of [[233,30,4],[230,37,2],[241,35,2],[261,49,7],[255,55,3],[267,41,3]])
      disco(x,y,t,'#ab46852c');
    for(let k=0;k<12;k++){
      const x=166+azar(147),y=51+azar(33),ancho=8+azar(52);
      r(x,y,ancho,2,'#483778');r(x+5,y-1,ancho/2,1,'#bc6094');
      r(x-4,y+2,ancho*.6,1,'#54397f');
    }
    // Monte, nieve y siluetas a distintas distancias sobre la bahía.
    for(let x=126;x<W;x++){
      const d=Math.abs(x-208),h=80+Math.max(0,d-7)*.61+Math.sin(.14*x)*1.2+azar(2);
      r(x,h,1,168-h,'#503a80');
      if(d<32)r(x,h,1,Math.max(1,13-d*.42+Math.sin(.74*x)*3+azar(4)),'#a462a3');
    }
    function barrio(y,max,base,borde,luz){
      for(let x=-2;x<W;){
        const w=5+azar(10),h=6+azar(max),a=y-h;
        r(x,a,w,h,base);r(x,a,w,1,borde);r(x+w-3,a,2,h,borde+'44');
        if(w>9){r(x+2,a-2,4,2,base);r(x+2,a-5,1,4,base);}
        for(let j=a+3;j<y;j+=4)if(azar(3))r(x+1+azar(2),j,1+azar(w-3),1,azar(3)?luz:'#df658877');
        x+=w+azar(3);
      }
    }
    barrio(150,40,'#342961','#95528a','#a687d5aa');
    const x=48;
    r(x,65,1,41,'#fe9677');r(x-1,69,3,3,'#d35c6e');r(x-1,77,3,15,'#f7a06e');
    for(let y=85;y<=149;y++){
      const k=y-85,d=1+Math.floor(k*.07+k*k*.0027);
      r(x-d,y,2*d+1,1,'#862f5e');
      r(x-d,y,2,1,'#e45965');r(x+d,y,1,1,'#ffa875');
      if(k%8===1)r(x-d,y,2*d+1,1,'#fa8768');
      const v=Math.round(Math.abs(k%8-4)*d/4);
      r(x-v,y,1,1,'#ffab77');r(x+v,y,1,1,'#ef8465');
    }
    for(const [y,d] of [[91,3],[112,7],[139,11]]){
      r(x-d,y,2*d+1,5,'#8b3c68');r(x-d-1,y,2*d+3,1,'#ffc086');
      r(x-d,y+2,2*d+1,1,'#ef877c');
    }
    barrio(165,27,'#141c48','#614387','#6988e1b0');
    degradado(165,23,'#40285c','#191e47','#101334');
    for(let i=0;i<128;i++){
      const x=azar(W),y=165+azar(23);
      r(x,y,1+azar(10),1,Math.abs(x-46)<12?'#f8826d77':x>221&&x<270?'#cf60ab6b':'#557ed94a');
    }
  }else{
    const anillo=s=>{
      for(let j=-70;j<=70;j++){
        const k=.86*Math.sqrt(1-j*j/4900);
        const y=44-.29*j+s*11*k;
        r(67+j,y,1,2,'#6e74b5');r(67+j,y+3,1,1,'#ac86b2');r(67+j,y+6,1,1,'#df849844');
      }
    };
    anillo(-1);
    astro(67,44,31,['#a8ddea','#64a1c9','#457abb','#3d5091','#333771','#262053','#27204b']);
    anillo(1);
    // Amanecer curvo y mar de nubes en el borde de la cantera.
    for(let x=0;x<W;x++){
      const h=Math.round(145+(x-194)*(x-194)*.00136);
      r(x,h-6,1,6,'#f9a66841');r(x,h-2,1,2,'#f68e60');r(x,h,1,2,'#ffd087');
      r(x,h+2,1,H-h,'#aa4d62');r(x,h+5+azar(2),1,H-h,'#773755');
      r(x,h+11+Math.sin(x*.15)*2+azar(3),1,H-h,'#44244c');
      r(x,h+23+Math.sin(x*.1)*4+azar(5),1,H-h,'#1d183b');
    }
    for(let j=0;j<90;j++){
      const x=azar(W),y=147+azar(40)+(x-194)*(x-194)*.00136;
      r(x,y,2+azar(13),1,'#ee80684f');
    }
    // Los islotes lejanos son mates, sin el filón brillante de las dianas.
    for(const [x,y,d] of [[267,26,14],[283,39,4],[244,19,2],[31,134,9],[43,130,3],[206,72,4],[182,80,2]]){
      for(let j=-d;j<=d;j++){
        const a=Math.round((d-Math.abs(j)*.68)*.78+azar(2));
        r(x+j,y-a,1,a*2+1,'#2e2148');r(x+j,y+a-1,1,2,'#8e425c');
      }
    }
  }
};

// Polígonos escalonados sobre una cuadrícula de medio punto. Se rasterizan
// una vez por casco y piloto, nunca por ángulo ni por fotograma.
function piezasNave(g,x,y){
  return (color,v,lado=1)=>{
    let min=v[1],max=v[1];
    for(let i=3;i<v.length;i+=2){min=Math.min(min,v[i]);max=Math.max(max,v[i]);}
    for(let j=min;j<max;j++){
      const cortes=[];
      for(let i=0,k=v.length-2;i<v.length;k=i,i+=2){
        const a=v[i+1],b=v[k+1];
        if((a>j)!==(b>j))cortes.push(Math.round(lado*(v[i]+(v[k]-v[i])*(j+.5-a)/(b-a))));
      }
      cortes.sort((a,b)=>a-b);
      for(let k=0;k<cortes.length;k+=2)if(cortes[k+1]>cortes[k])g.r(x+cortes[k],y+j,cortes[k+1]-cortes[k],1,color);
    }
  };
}
function cascoNave(g,x,y,q,mina){
  const plano=piezasNave(g,x,y),oro='#ffa547',sombra='#13112f',acero='#747eae',plata='#c2d9ff',luz='#fffce7';
  for(const s of [-1,1]){
    const ala=(c,v)=>plano(c,v,s);
    if(mina){
      // Dos góndolas blindadas, pinzas abiertas y toberas de latón.
      ala(sombra,[0,-4,5,-5,8,-11,10,-11,11,-15,14,-15,14,-9,18,-5,18,7,14,10,14,15,6,15,6,12,0,11]);
      ala(acero,[4,-1,11,-11,13,-12,13,-8,16,-4,16,6,12,10,12,14,7,14,6,8,1,6]);
      ala(q.borde,[6,-2,12,-8,16,-4,16,5,13,9,6,9]);
      ala(q.color,[7,-2,12,-8,16,-4,16,2,13,5,7,4]);
      ala(luz,[8,-3,12,-8,15,-5,12,-6,8,-1]);
      ala(oro,[8,-2,15,-2,15,0,8,0]);
      ala(sombra,[8,3,14,3,14,5,8,5]);
      ala(plata,[7,6,14,6,12,8,7,8]);
      ala(sombra,[7,10,13,10,13,12,7,12]);
      ala(oro,[7,12,13,12,13,14,7,14]);
    }else{
      // Alas en flecha con borde de ataque nacarado y aletas partidas.
      ala(sombra,[0,-9,5,-6,13,1,16,0,19,14,17,15,10,12,10,16,4,16,3,11,0,12]);
      ala(q.borde,[3,-6,16,4,17,13,6,8,4,10]);
      ala(q.color,[4,-5,14,3,16,9,5,5]);
      ala(s===-1?luz:plata,[5,-5,14,3,16,2,17,8,14,5,6,-1]);
      ala(plata,[11,6,17,10,17,12,11,9]);
      ala(sombra,[5,-4,9,1,11,9,9,14,5,14]);
      ala(acero,[5,-2,8,1,9,11,5,11]);
      ala(q.color,[5,-2,8,1,8,8,5,7]);
      ala(luz,[6,1,7,2,7,6,6,5]);
      ala(oro,[5,12,9,12,9,14,5,14]);
    }
  }
  plano(sombra,mina?[-3,-16,3,-16,8,-6,8,9,4,14,-4,14,-8,9,-8,-6]:[0,-20,4,-13,6,-5,6,10,3,14,-3,14,-6,10,-6,-5,-4,-13]);
  plano(q.borde,mina?[-2,-15,2,-15,7,-5,7,8,3,12,-3,12,-7,8,-7,-5]:[0,-17,5,-4,5,9,2,12,-2,12,-5,9,-5,-4]);
  plano(q.color,mina?[-2,-15,2,-15,6,-5,5,8,-2,11,-6,7,-6,-5]:[0,-17,4,-5,4,6,0,11,-4,8,-5,-3]);
  plano(luz,[-4,-5,0,mina?-15:-17,-1,-7,-4,-2]);
  plano(luz,[-4,5,-1,7,3,6,0,9,-3,8]);
  plano(sombra,[-4,-5,-1,-9,2,-9,4,-5,4,2,2,5,-2,5,-4,2]);
  plano('#2467b7',[-3,-4,-1,-7,2,-7,3,-3,3,2,0,3,-3,1]);
  plano('#51edff',[-3,-4,-1,-7,1,-7,3,-4,0,-2,-2,1,-3,-1]);
  g.r(x-2,y-5,2,3,luz);g.r(x-1,y-6,2,1,luz);
}
function mineralNave(g,x,y,t){
  const p=piezasNave(g,x,y),k=t/12;
  function cara(c,v){p(c,v.map(i=>Math.round(i*k)));}
  cara('#150f2b',[-24,-7,-13,-21,5,-25,20,-16,26,3,15,21,-4,25,-20,16,-26,5]);
  cara('#613e76',[-21,-7,-11,-19,5,-22,18,-14,23,2,13,18,-4,22,-18,14,-23,4]);
  cara('#a96690',[-22,4,-19,-7,-10,-18,5,-22,18,-13,9,3,-4,14,-15,12]);
  cara('#dda498',[-21,-5,-11,-18,5,-22,14,-16,2,-10,-8,-11,-13,-1]);
  cara('#ffe3b2',[-19,-8,-11,-18,4,-22,-9,-14]);
  cara('#422956',[-16,-1,-9,-9,1,-9,9,-17,12,-5,19,-1,12,6,8,15,-5,14,-9,6]);
  cara('#774676',[-18,3,-11,4,-9,9,-16,10]);
  cara('#da8290',[13,10,22,-1,18,8,10,17]);
  cara('#ff7643',[-13,-1,-4,-5,6,-15,8,-4,16,0,7,4,4,13,-2,5,-8,4]);
  cara('#ffda63',[-10,-1,-3,-3,6,-15,3,-3,13,0,4,2,3,10,-2,3]);
  cara('#fff8c0',[-4,0,1,-6,4,-1,1,4]);
  if(t>4)cara('#ffe098',[-6,9,4,11,11,20,3,15]);
}
function pintaNaves(g,A,estrella){
  const {c,r,linea}=g,mina=A.id==='astros',t=A.t,quieto=A.reducido;
  if(!quieto)for(let i=0;i<14;i++)r(W-((71*i+t*(4+3*(i%3)))%W),i*i*43%H,1+i%3,1,'#a2cff487');
  if(estrella.viva){
    const x=estrella.x,y=estrella.y+(quieto?0:Math.sin(t*4)*1.5);
    g.disco(x,y,12,'#ffb23833');
    R.sello(g,'tripleTV',x,y,24,24,(g,x,y)=>{
      const p=piezasNave(g,x,y);
      for(const [k,col] of [[1.25,tinta],[1,'#ff9227'],[.78,'#ffdf51']])
        p(col,[0,-9,3,-3,9,-3,5,2,6,8,0,5,-6,8,-5,2,-9,-3,-3,-3].map(a=>Math.round(a*k)));
      g.luz(x-1,y-1,blanco,3);
    });
  }
  for(const b of A.piedras){
    const {x,y}=b;
    if(b.oro){
      if(!quieto)for(let i=1;i<=3;i++)linea(x-b.vx*.02,y+i*2-4,x-b.vx*(i===2?.34:.23),y-b.vy*.22+i*3-6,'#ff99497a',2);
      g.disco(x,y,8,tinta);g.disco(x,y,7,'#ff8027');g.aro(x,y,6,'#ffec82');g.disco(x-1,y-1,4,'#ffd446');
      g.luz(x-2,y-2,blanco,3);g.texto('+5',L(x,8,W-8),y-15,oro,10);
      continue;
    }
    if(t<b.activa){
      g.aro(x,y,12,coral);g.arco(x,y,12,1-(b.activa-t)/.42,oro);g.texto('!',x,y,blanco,11);
      continue;
    }
    if(x<0||y<0||x>W||y>H){
      const u=L(x,5,W-5),v=L(y,5,H-5);
      g.flecha(u,v,Math.sign(u-x),Math.sign(v-y),coral);
    }
    if(!quieto)for(let i=1;i<=3;i++)r(x-b.vx*.1*i+2*(i%2),y-b.vy*.1*i,4-i,4-i,'#ff8f5266');
    c.save();c.translate(Math.round(x*2)/2,Math.round(y*2)/2);
    if(!quieto)c.rotate(Math.round((t*.32+b.vx)*32)/32);
    c.scale(.5,.5);
    R.sello(g,'mineralTV'+b.t,0,0,52,52,(g,x,y)=>mineralNave(g,x,y,b.t));
    c.restore();
  }
  for(const b of A.tiros){
    const {x,y,vx,vy,dueno:q}=b;
    // El pulso se deshace al agotar su alcance en la cantera.
    if(mina&&b.vida<.1){
      const h=1-b.vida*10;
      for(const s of [-1,1])r(x-1+s*vy*.014*h,y-1-s*vx*.014*h,2,2,q.color);
      r(x-.5,y-.5,1,1,blanco);continue;
    }
    linea(x-1,y-1,x-vx*.052,y-vy*.052,q.color+'66',2);
    linea(x-1,y-1,x-1-vx*.026,y-1-vy*.026,q.color,2);
    r(x-1.5,y-1.5,3,3,q.color);r(x-1,y-1,2,2,blanco);
  }
  for(const q of A.p){
    const {x,y,color}=q;
    if(q.escudo>0){
      g.disco(x,y,12,'#92e7ff29');g.aro(x,y,12,'#90eaffbb');
      g.arco(x,y,12,Math.min(1,q.escudo/(mina?1.6:1.3)),blanco);
    }
    if(q.triple>0)g.arco(x,y,15,q.triple/6,oro);
    if(!mina&&t-q.impacto<.34)for(const s of [-1,1]){
      const u=quieto?14:12+14*(t-q.impacto);
      linea(x+s*u,y-4,x+s*u,y+4,coral,2);
    }
    c.save();c.translate(Math.round(x*2)/2,Math.round(y*2)/2);
    c.rotate(Math.PI/2+(q.ang||0));
    const largo=quieto?4:Math.round(3+Math.sin(t*31+q.i)+(q.motor?6:0));
    for(const s of [-1,1]){
      const d=s*(mina?5:3.5);
      r(d-1.5,6,3,largo,color+'83');r(d-1,6,2,largo-1,color);r(d-.5,6,1,largo*.65,blanco);
      if(q.enMira){r(s*3-1,-14,2,1,color);r(s*2-.5,-15,1,1,blanco);}
    }
    if(q.enMira&&!q.cd)r(-.5,-16,1,1,oro);
    if(t-q.ignicion<.06&&!quieto)g.luz(0,-11,oro,3);
    c.scale(.5,.5);
    R.sello(g,'cascoTV'+A.id+q.i,0,0,40,40,(g,x,y)=>cascoNave(g,x,y,q,mina));
    for(const s of [-1,1])r(s*2-1,10,2,2,!q.enMira?tinta:q.cd>(s<0 ? .14 : 0)?q.borde:oro);
    c.restore();
  }
}
