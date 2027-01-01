// El césped, público y líneas son un único telón por partido. Las dos
// iluminaciones dejan libres las mismas zonas de juego y de marcador.
(function(R){
'use strict';
const previo=R.paisaje;
R.paisaje=(g,A)=>{
  const noche=A.id==='dupla';
  if(!noche&&A.id!=='futbol')return previo(g,A);
  const {r,disco,aro,linea,luz}=g;
  const lineas=noche?'#a2edda':'#e5fab2',sombra=noche?'#142649':'#15394a';
  r(0,0,320,188,sombra);
  for(let i=0;i<12;i++){
    const x=10+i*25;
    r(x,28,25,154,noche?i%2?'#1b6478':'#1b6d7d':i%2?'#388e69':'#3c9c74');
    r(x,29,25,10,'#11154329');r(x,177,25,5,'#b2f9e625');
    for(let j=0;j<20;j++){
      const a=x+((i+j*9)%24),b=35+(i*51+j*11)%140;
      r(a,b,2,1,'#ecffdf24');r(a+1,b-1,1,1,'#16395235');
    }
  }
  r(14,28,292,1,lineas);r(14,181,292,1,lineas);
  r(159,29,2,152,'#b2ecccaf');aro(160,105,26,lineas);aro(160,105,24,'#dafbca45');
  disco(160,105,2,lineas);
  for(let i=0;i<2;i++){
    const x=i?305:15,s=i?-1:1,rojo=i?'#32dfff':'#ff536b';
    r(x,28,1,154,lineas);r(i?258:15,54,47,1,lineas);r(i?258:15,156,47,1,lineas);
    r(x+47*s,54,1,102,lineas);disco(x+s*35,105,2,lineas);
    for(let j=-2;j<2;j++)linea(x+s*(59-3*j*j),105+j*11,x+s*(59-3*(j+1)*(j+1)),105+(j+1)*11,lineas);
    r(i?306:1,70,13,69,'#0a1433');r(i?306:1,76,13,57,rojo+'32');
    for(const y of [70,138]){
      r(i?305:1,y-1,14,3,rojo);r(i?305:1,y-1,14,1,'#fffee9');
      luz(x,y,rojo,9);
    }
    for(const y of [29,179]){
      r(x+(i?-56:0),y,56,2,rojo);
      for(const a of [79,103,127]){
        for(const u of [-1,1])linea(x+s*a,y+1,x+s*(a+4),y+1+u*2,rojo);
      }
    }
  }
  // Grada de bambú, guirnaldas y faroles con casquillos de laca.
  for(let x=0;x<320;x+=8){
    const j=x/8,h=7+j*9%5;
    r(x,22-h,7,h,['#693665','#2a3862','#44375f','#194065'][j%4]);
    r(x+1,14-h,5,7,['#d48974','#d78e4a','#7cb3b9','#bf8073','#ebc976'][j%5]);
    r(x,14-h,7,2,j%2?'#25213a':'#5a3034');
    r(x+2,17-h,1,1,sombra);r(x+5,17-h,1,1,sombra);
    r(x+2,21-h,4,2,j%3?'#f1ae71':'#ffedcb');
  }
  for(const y of [21,183]){
    r(0,y,320,5,'#35203d');r(0,y,320,1,'#f1bb73');
    for(let j=0;j<32;j++)r(j*10+1,y+1,8,2,j<16?'#c44757':'#3287b0');
  }
  for(let x=8;x<320;x+=24){
    const y=7+Math.round(3*Math.sin(x*.09));
    r(x,0,1,y,'#ff9e58');luz(x,y,'#ff8941',11);
    r(x-2,y-6,5,14,'#3b1733');r(x-4,y-4,9,10,'#e84243');
    r(x-3,y-4,7,9,'#ff9537');r(x-2,y-3,4,7,'#ffec99');r(x-4,y,9,1,'#dc5346');
  }
  r(98,0,124,20,'#161332');r(101,20,118,2,'#f7cb80');
  for(const x of [101,185]){
    r(x,2,34,16,x===101?'#a52e51':'#156d97');
    for(const j of [0,1,2]){
      const d=x===101?1:-1,m=x===101?126:193;
      linea(m+j*d,8,m+d*(j+3),11,'#fff2b9');linea(m+j*d,14,m+d*(j+3),11,'#fff2b9');
    }
    r(x,2,34,2,x===101?'#ff7881':'#4fedff');
  }
};
})(K.games.FZ_ARCADE);
