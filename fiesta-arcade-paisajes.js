// Estampas del salón de Shibuya. El telón se pinta UNA vez, sobre el propio
// fondo del salón. No mantiene atlas, temporizadores ni otra copia por calle.
(function(R){
'use strict';
const {oro,W,H}=R;
R.paisaje=function(g,A){
  const {id,n}=A,{r,linea,luz,disco,c}=g;
  if(A.veta)return; // La mina dibuja su propia sección de tierra excavable.
  const grad=(y,h,...tonos)=>{
    const mezcla=c.createLinearGradient(0,y,0,y+h);
    tonos.forEach((col,i)=>mezcla.addColorStop(i/(tonos.length-1),col));
    r(0,y,W,h,mezcla);
  };
  const moteado=(y,h,t,c,k=1)=>{
    for(let i=0;i<t;i++){
      const x=i*107+i*i*13,a=i*29+i*i*11;
      r(x%319,y+a%h,i%k+1,1,c);
    }
  };
  const cresta=(y,h,k,c,brillo)=>{
    for(let i=0;i<W;i++){
      const a=y-h*(.57+.28*Math.sin(i*.036+k)+.11*Math.cos(i*.101+.1*k)+.04*Math.sin(i*.31));
      r(i,a,1,y-a+1,c);r(i,a,1,1,brillo);
    }
  };
  function luna(x,y,t,c){
    disco(x,y,t*1.65,c+'15');disco(x,y,t*1.27,c+'2b');disco(x,y,t,c);
    r(x-t-12,y+3,t+14,2,'#fff7e976');r(x+1,y-1,t+9,1,'#fff7e982');
  }
  function torre(x,y,n,c,b,l){
    r(x,y-12,1,16,l);r(x-1,y-9,3,1,l);
    for(let i=0;i<n;i++){
      const w=7+i*2;
      r(x-w+3,y,2*w-5,10,c);
      for(let j=4;j<w*2-2;j+=4)r(x-w+j,y+2,2,4,l);
      for(let j=-w;j<=w;j++){
        const d=y-Math.round(5*Math.pow(1-Math.abs(j)/w,2))-(Math.abs(j)===w?2:0);
        r(x+j,d,1,y+2-d,c);r(x+j,d,1,1,b);
      }
      y+=9;
    }
  }
  function pino(x,y,h,verde,claro){
    r(x-1,y-h+4,3,h-4,verde);
    for(let i=0;i<h-3;i++){
      const w=Math.round((i%5===0?.25:.38)*i+1);
      r(x-w,y-h+i,2*w+1,1,verde);r(x-w,y-h+i,1,1,claro);
    }
  }
  function copa(x,y,k,c1,c2,c3){
    const bolas=[[0,0,10],[-8,1,8],[11,2,7],[-5,-4,6],[3,-6,8]];
    for(const [dx,dy,d] of bolas)disco(x+dx*k,y+dy*k,d*k,c1);
    for(const [dx,dy,d] of bolas){
      disco(x+dx*k,y+(dy-2)*k,d*k*.85,c2);
      disco(x+(dx-2)*k,y+(dy-4)*k,d*k*.54,c3);
      r(x+(dx+3)*k,y+(dy-5)*k,2*k,k,c3);
    }
  }
  function tarima(x,y,d){
    r(x-d-4,y-6,2*d+8,5,'#341a3c');r(x-d-3,y-5,2*d+6,2,'#d87a4d');
    for(let j=-d;j<=d;j+=5)r(x+j,y-4,1,3,'#713450');
  }
  function torii(x,y,d,h){
    for(const s of [-d,d]){
      r(x+s-3,y-h,6,h,'#772a44');r(x+s-2,y-h,2,h,'#dd5940');r(x+s-3,y-6,6,6,'#341837');
    }
    r(x-d-6,y-h+8,d*2+12,3,'#c44b40');r(x-d-5,y-h+8,d*2+10,1,'#ff9561');
    r(x-d-10,y-h,d*2+20,5,'#9e3444');r(x-d-9,y-h+1,d*2+18,1,'#fb9060');
    for(let j=-d-11;j<=d+11;j++){
      const u=Math.max(0,Math.abs(j)-d-3);
      r(x+j,y-h-2-Math.floor(u*u*.05),1,4,'#281b39');r(x+j,y-h-2-Math.floor(u*u*.05),1,1,'#efaa5e');
    }
    r(x-3,y-h+3,7,8,'#ffe497');r(x-2,y-h+4,5,6,'#292042');
  }
  function farol(x,y,tipo){
    r(x,y-10,1,16,'#321636');disco(x,y,7,'#ff8c5318');
    r(x-3,y-5,7,11,'#381c30');r(x-4,y-3,9,7,tipo);r(x-3,y-4,7,9,tipo);
    r(x-2,y-3,2,7,'#ffe391');r(x-3,y+1,7,1,'#7d2a4560');
    r(x-1,y+6,3,1,'#f8aa43');
  }
  function bambu(x,y,h,col){
    for(let i=0;i<h-6;i+=11){
      r(x-2,y+i,5,10,col);r(x-2,y+i,1,10,'#b5e26d66');r(x-2,y+i,5,2,'#1c373c');
      for(const s of [-1,1])linea(x,y+i+3,x+6*s,y+i,col,2);
    }
  }
  function mar(y,alto,tono,reflejo){
    grad(y,alto,tono,'#142858');
    for(let i=0;i<92;i++)r((i*37)%W,y+(i*51+i*i)%alto,2+i%12,1,i%3?'#92ddec42':'#fff0c24d');
    for(let i=0;i<alto;i+=2){
      const d=5+i*.22;
      r(242+Math.sin(i*7)*d*.45-d/2,y+i,d+Math.cos(i)*d*.6,1,reflejo);
    }
  }
  function calle(y,h){
    const b=y+h-3;
    if(id==='tunel'){
      grad(y,h,'#160d2e','#382047','#78374d');
      for(let i=0;i<40;i++){
        const x=i*9,t=(i*7)%21;
        r(x,y,8,t,'#211631');r(x+1,y+t,4,t*.38,'#211631');
        if(i%4===0){r(x+2,y+t,2,5,'#905548');r(x+2,y+t,1,2,'#ffc262');}
        r(x,b-t*.36,6,t*.36,'#381d39');
      }
      for(let x=22;x<W;x+=72){
        r(x,y,4,h,'#472338');r(x+1,y,1,h,'#713541');linea(x+3,y+10,x+13,y,'#562841',3);
        farol(x+11,y+14,'#d35630');
      }
    }else if(id==='perlas'){
      grad(y,h,'#59dacf','#186aa4','#1a3166','#341942');
      for(let x=0;x<W+38;x+=44)for(let k=0;k<8;k++)linea(x+k,y,x+k-26,b,'#d6ffff18');
      for(let k=0;k<31;k++){
        const x=k*11,t=k*k%13;
        const col=k%2?'#0a5058':'#82446b';
        disco(x,b,4+t*.28,'#222247');
        linea(x,b,x-1,b-t,col,2);linea(x-1,b-t*.4,x+4,b-t*.78,col,2);
      }
    }else if(id==='bici'){
      grad(y,h,'#35716e','#6c9563','#1b4352');
      for(let x=0;x<W;x+=9)bambu(x,y,h,'#246062');
    }else if(id==='merienda'){
      grad(y,h,'#643558','#ec8360','#e6b758');
      for(let x=0;x<W;x+=40){
        const t=x%80?'#9d2945':'#257779';
        r(x,b-24,39,24,'#472041');r(x+3,b-18,34,14,'#a6513d');r(x+8,b-15,24,8,'#e79058');
        for(let i=0;i<5;i++)r(x+8*i,b-27,7,11,i%2?t:'#e7c478');
        farol(x+3,b-16,'#e84430');
      }
      tarima(160,b,156);
    }else{
      const tren=id==='estacion',kite=id==='cometas',agua=id==='velas';
      const tonos=tren?['#4e71b3','#9ed7e6','#fff0b3']:agua?['#874b86','#fc8771','#ffdf85']:kite?['#5258a4','#c687b2','#fcad76']:['#783871','#df7574','#ffd989'];
      grad(y,h,...tonos);luna(242,y+h*.34,h*.19,'#fff3bb');
      for(let i=0;i<8;i++)r(i*41,y+9+i*i%14,11+i%4*6,2,'#fffdce38');
      cresta(b,h*.5,1,tren?'#5778a2':agua?'#734879':'#853e68',tren?'#fcf5dc':'#ffb67f');
      if(tren){
        for(let i=0;i<26;i++)pino(12*i,b,9+i*3%11,'#234275','#b9e6e6');
        r(0,b-1,W,3,'#dee2eb');
      }else if(agua){
        torii(122,b,10,19);mar(b-8,10,'#9e608c','#ffe68992');
      }else{
        for(let i=0;i<4;i++)torre(42+81*i,b-20+(i%2*8),3,'#43214e','#ac5574','#f5a765');
        cresta(b,h*.24,3,'#38234e','#753661');
        if(!kite)for(let j=0;j<20;j++)r(16*j,b-4,15,5,'#2a213a');
      }
    }
  }
  if(A.p[0].suelo!=null){
    const h=H/n;
    for(let i=0;i<n;i++){
      c.save();c.beginPath();c.rect(0,h*i,W,h);c.clip();calle(h*i,h);c.restore();
    }
    return;
  }
  if(id==='futbol'){
    grad(0,H,'#1c5557','#349077','#1d5e60');
    for(let i=0;i<10;i++)r(i*32,0,16,H,'#08495133');
    moteado(0,H,340,'#abffa333',3);
    for(const x of [3,316]){
      bambu(x,0,65,'#428348');bambu(x,131,66,'#428348');
    }
    return;
  }
  if(id==='cometa'||id==='astros'||id==='eco'){
    const a=id==='astros';
    grad(0,H,a?'#100d2c':'#111137',a?'#5a2757':'#213475',a?'#221539':'#361f66');
    for(let i=0;i<6;i++)for(let x=0;x<320;x++){
      const b=Math.sin(.015*x)*26+Math.cos(x*.073)*2+76-x*.105+5*i;
      r(x,b,1,7+i,a?'#ff856108':'#47ffed09');
    }
    moteado(0,H,310,'#c3dcff80');
    for(let i=1;i<14;i++)luz(73*i%313,i*i*29%183,'#7f97ea',1+(i%3));
    const x=a?66:235,y=a?114:52;
    disco(x,y,34,'#b397ff1f');disco(x,y,31,a?'#f99464':'#92e7ff');
    for(let i=-30;i<=30;i++){
      const d=Math.sqrt(900-i*i);
      r(x-d,y+i,2*d,1,a?i<0?'#b55358':'#82415b':i<0?'#527dd5':'#4649ab');
      r(x-d,y+i,d*(.4+Math.sin(i*.47)*.13),1,a?'#d5694c':'#729ee6');
    }
    if(a)for(let i=0;i<6;i++)disco(x+i*23%36-18,y+i*13%32-16,3+i%5,'#421b3b6e');
    else for(let i=0;i<60;i++)linea(x-53,y+27+i*.1,x+52,y-9+i*.1,'#f8cd9e08');
    if(id==='eco')cresta(H,56,2,'#161441','#543d92');
    return;
  }
  if(id==='murales'){
    grad(0,H,'#20425b','#1b2846','#251941');
    for(let x=0;x<W;x+=20)for(let y=4;y<H;y+=20){
      r(x+1,y,19,19,'#497494');r(x+1,y,19,2,'#8ec7bc');
      for(let i=0;i<3;i++)g.aro(x+10,y+15,i*3+2,'#81a0b7');
    }
    return;
  }
  if(id==='estanques'||id==='cuatro'){
    grad(0,H,'#1e6c89','#133964','#162457');
    moteado(0,H,360,'#5bf3e835',7);
    for(let i=0;i<12;i++){
      const x=i*41%319,y=i*i*29%182;
      if(id==='estanques'){
        disco(x,y,9,'#11545d');disco(x-1,y-1,8,'#217468');
        for(let k=0;k<8;k++)r(x+k,y-k*.5,k*.45,1,'#1b4a68');
        if(i%2===0)copa(x-5,y-5,.31,'#81446a','#cc6591','#ffafa7');
      }else {
        for(const d of [9,15,22])for(let k=0;k<23;k++){
          const a=Math.PI*k/22;r(x+d*Math.cos(a),y-d*Math.sin(a),2,1,'#8bffff35');
        }
      }
    }
    return;
  }
  if(id==='coronas'||id==='paquetes'||id==='bomba'||id==='foco'){
    const noche=id==='foco',rojo=id==='bomba';
    grad(0,H,...noche?['#191842','#254788','#16133a']:rojo?['#55204b','#81364e','#431841']:['#184648','#378066','#123e49']);
    if(rojo)for(let i=0;i<9;i++)for(let y=0;y<H;y+=14)r(36*i,y,35,13,'#ffa06011');
    if(noche)for(let i=0;i<15;i++)linea(150+i*4,0,11+i*12,H,'#95ffff0b',3);
    moteado(0,H,420,'#fff4b12b',3);
    for(let i=0;i<15;i++){
      const x=i*24;
      for(const y of [-4,192]){
        const colores=rojo?['#482340','#7b2944','#c64539']:id==='paquetes'?['#5b3754','#953e61','#dc6280']:noche?['#131838','#232658','#3f4b88']:['#13404a','#1a5b54','#4c9454'];
        copa(x,y,.92,...colores);
        if(rojo&&i%2)farol(x,y<0?9:178,'#dd4937');
      }
    }
    if(id==='coronas'){
      // Emblema del ciervo grabado en el musgo.
      const col='#ffc85b28';
      for(const s of [-1,1]){
        linea(160,118,160+s*24,86,col,4);linea(160+s*24,86,160+s*30,72,col,4);
        linea(160+s*21,91,160+s*38,85,col,3);linea(160+s*14,100,160+s*9,78,col,4);
        linea(160+s*10,105,160+s*29,106,col,3);
      }
    }
    return;
  }
  if(id==='palas'||id==='parejas'||id==='faros'||id==='cesta'){
    const amanecer=id==='parejas'||id==='cesta';
    grad(0,125,...amanecer?['#58267b','#ff676e','#ffc960']:['#231246','#6a3788','#ed796c']);
    luna(241,62,24,'#fff4ae');
    cresta(111,55,3,'#75386d','#ed8a83');
    if(amanecer){
      torre(49,63,5,'#421d4b','#e27169','#e89062');torii(164,117,28,51);
    }else for(let x=0;x<W;x+=14){
      const h=13+((x*37+x*x)%41);
      r(x,110-h,13,h+2,'#301d54');r(x+3,108-h,6,2,'#301d54');
      for(let j=5;j<h;j+=5)r(x+2+(j%2)*4,110-h+j,4,2,j%3?'#cf615f':'#66cace');
    }
    mar(110,78,amanecer?'#bd597d':'#64439a','#ffad7288');
    return;
  }
  // Puestos de feria, con distintas profundidades para no confundir las
  // señales interactivas con las luces de las fachadas.
  if(id==='pulso'||id==='fuegos'){
    grad(0,H,'#141637','#233c7e','#723689');moteado(0,135,210,'#f7ca9b90');
    luna(237,44,17,'#c6ecff');
    if(id==='pulso')torii(159,128,37,73);
    else for(let k=0;k<3;k++)torre(11+149*k,92,5,'#241d50','#523773','#d7825f');
    mar(131,57,'#7649a9','#eca4aaa8');
  }else if(id==='campanas'||id==='espejos'){
    grad(0,H,'#3e245a','#ec755c','#ffe78a');luna(158,81,35,'#ffe47c');
    cresta(H,100,5,'#7e3c5a','#f08e5e');
    if(id==='campanas')for(let i=0;i<=n;i++)torre(i*W/n,95,6,'#432341','#bd6449','#ea9256');
    else{
      torii(160,154,36,93);
      for(let j=0;j<11;j++)copa(j*34,158,1.8,'#59244e','#933054','#da473d');
    }
  }else if(id==='arco'||id==='sendas'){
    const nieve=id==='arco';
    grad(0,H,...nieve?['#424885','#8cbdd1','#e7f4ed']:['#342162','#9d6997','#ffc477']);
    cresta(H,133,0,nieve?'#607dac':'#763b66',nieve?'#d9faff':'#f87667');
    for(let i=0;i<27;i++)pino(i*13,H,40+i*41%40,nieve?'#334d74':'#3f2f59',nieve?'#d2fcff':'#c76364');
    if(nieve)moteado(0,H,340,'#e7fff487',2);
  }else{
    grad(0,H,...id==='bancos'?['#191f53','#66416e','#e9a760']:['#102d4c','#21766a','#88c070']);
    if(id==='torre')for(let i=0;i<37;i++)pino(i*9,H,80+i*17%65,'#143f44','#58934f');
    if(id==='bancos'){
      for(let i=0;i<12;i++)copa(i*30,29+i*i%18,2.4,'#594472','#473863','#302854');
      for(let i=0;i<65;i++)linea(i*5,H,i*5-6,151+i*i%26,'#b47941',3);
    }
    if(id==='setas')for(let i=0;i<18;i++)bambu(i*19,0,H,'#215b56');
  }
  tarima(160,177,160);
};
})(K.games.FZ_ARCADE);
