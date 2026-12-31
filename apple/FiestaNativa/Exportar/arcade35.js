// Grabados de Shibuya. La decoración usa exclusivamente el lienzo de fondo.
// Cada prueba comparte la paleta del salón y conserva su propio motivo.
(function(R){
'use strict';
const {W,H,oro,blanco,aqua,tinta,coral,circulo}=R;
const anterior=R.paisaje;
R.paisaje=(g,A)=>{
  anterior(g,A);
  const {id,n}=A,{r,linea,disco,aro}=g;
  if(A.veta||id==='cometa'||id==='astros')return;
  let semilla=173;
  const azar=n=>{semilla=semilla*48271%2147483647;return Math.floor(n*semilla/2147483647);};
  function sakura(x,y,violeta=false){
    const c=violeta?['#251d51','#5d3b88','#8662aa','#dba7dc']:['#451f46','#a53762','#ef697c','#ffc7a0'];
    for(let i=0;i<7;i++){
      const u=x+azar(22)-11,v=y+azar(12)-6,d=4+azar(8);
      r(u-d,v,d*2,5,c[0]);r(u-d,v-3,d*2,6,c[1]);r(u-d+1,v-5,d*2-3,4,c[2]);
      for(let j=0;j<4;j++)r(u+azar(d*2)-d,v-6+azar(5),1+azar(4),2,c[3]);
    }
  }
  function cintas(y,d,color){
    for(let i=0;i<32;i++){
      const x=azar(W),v=y+azar(d);
      r(x,v,2+azar(11),1,color);r(x-2,v+1,3,1,color);
    }
  }
  function hoja(x,y,col){
    r(x-2,y,5,1,col);r(x-1,y-1,3,3,col);r(x-2,y-2,1,2,col);r(x+2,y-2,1,2,col);r(x,y-3,1,3,col);
  }
  function bruma(y,h,col){
    const f=g.c.createLinearGradient(0,y,0,y+h);
    f.addColorStop(0,col+'00');f.addColorStop(1,col+'ac');r(0,y,W,h,f);
  }
  function pez(x,y,sg,c){
    for(let i=-7;i<=7;i++){
      const d=Math.floor(Math.sqrt(50-i*i)*.55);
      r(x+sg*i,y-d,1,2*d+1,i===3||i===-1||i===-2?c:'#f4dfc190');
    }
    r(x-10*sg,y-2,4*sg,4,c);r(x-11*sg,y-4,2*sg,8,c);r(x+4*sg,y-1,1,1,tinta);
  }
  function puesto(x,y,d,c){
    r(x-d,y,d*2,13,'#312044');r(x-d+2,y+4,d*2-4,6,'#7e364c');
    for(let j=-d+3;j<d-3;j+=5)r(x+j,y+5,3,4,'#ee9065');
    for(let j=-d;j<d;j+=4){
      r(x+j,y-3,4,6,j%8?c:'#f4bb89');r(x+j,y-1,4,2,'#5e204533');
    }
    r(x-d-2,y-4,d*2+4,2,tinta);r(x-d,y-5,d*2,1,oro);
  }
  function pinar(x,y,h){
    r(x,y-h,2,h,'#312643');
    for(let i=0;i<4;i++){
      const d=i*2+4,v=y-h+4*i;
      r(x-d,v,d*2,5,'#143448');r(x-d+1,v-1,d*2-2,2,'#317069');r(x-d+2,v-2,d*2-5,1,'#7ab183');
    }
  }
  function farol(x,y,c){
    r(x-4,y-5,9,11,'#421739');r(x-3,y-4,7,9,c);r(x-1,y-4,2,8,'#ffcf71');
    r(x-2,y-6,5,2,tinta);r(x-2,y+4,5,2,tinta);r(x,y+6,1,2,oro);
  }
  // Calles. La misma vista para cada participante, sin pistas de la siguiente
  // barrera ni reflejos brillantes en la altura del carril principal.
  if(A.p[0].suelo!=null){
    const h=H/n;
    for(let k=0;k<n;k++){
      const y=k*h,b=y+h-8;
      g.c.save();g.c.beginPath();g.c.rect(0,y,W,h);g.c.clip();
      semilla=77;
      switch(id){
        case 'tejas':
          bruma(y,h-12,'#e95e61');
          for(let i=0;i<4;i++){
            const x=i*92+9;
            r(x,b-22,3,21,'#401841');linea(x,b-21,x+12,b-26,'#401841',2);
            sakura(x+6,b-20);r(x+16,b-17,1,7,tinta);farol(x+16,b-11,'#ed4447');
          }
          cintas(y+3,h*.4,'#ffde9d73');break;
        case 'tunel':
          for(let i=0;i<14;i++){
            const x=i*25,d=6+azar(11);
            for(let j=0;j<d;j++){
              const a=Math.floor((d-j)*.4);
              r(x-a,y+j,2*a+1,1,'#451938');r(x-a,y+j,a+1,1,j<5?'#743033':'#b85830');
              if(j>d-5)r(x-a,y+j,1,1,'#f9ab51');
            }
          }
          for(let i=0;i<34;i++)r(azar(320),y+azar(h),1,1,'#ffa63198');break;
        case 'cometas':
          bruma(y,h*.86,'#cd6082');
          for(const x of [25,139,240]){
            const a=y+7+azar(9);
            r(x-16,a,38,1,'#ffce9d9e');r(x-7,a-2,17,2,'#ffe1ba8c');
            r(x+6,a+3,21,1,'#ffc48aa9');r(x+7,b-27,1,27,'#532451');
            for(let j=0;j<3;j++)pez(x-3,b-25+j*7,1,['#cf4657','#2565aa','#19a28d'][j]);
          }break;
        case 'perlas':
          bruma(y+3,h-3,'#191a54');
          for(let x=5;x<W;x+=18){
            const v=4+azar(9),c=azar(2)?'#b94570':'#395891';
            r(x,b+7-v,3,v,c);r(x-5,b+1,9,2,c);r(x-5,b-3,2,5,c);r(x+4,b-1,2,4,c);
            r(x,b+7-v,2,1,'#ff9a9d');
          }
          for(let i=0;i<28;i++)r(azar(W),y+2+azar(5),4+azar(12),1,'#a5feff84');break;
        case 'estacion':
          for(let i=0;i<8;i++){
            const x=i*41,a=b-10-azar(7);
            r(x,a,21,b-a,'#344476');r(x+3,a+3,3,4,'#ffb265');r(x+8,a+3,3,4,'#ffe191');
            r(x-2,a-2,25,3,'#abcde4');r(x+4,a-6,13,4,'#d0dfec');
            r(x+13,a-9,3,5,'#61567a');r(x+14,a-12,5,2,'#a3cdeabb');
          }break;
        case 'velas':
          for(const x of [66,217]){
            r(x,b-27,7,24,'#dd7557');r(x,b-18,7,6,'#fff1cd');r(x-1,b-29,9,4,'#432242');
            r(x+1,b-28,5,2,'#fff592');r(x-5,b-5,18,3,'#462f53');
            for(let j=0;j<4;j++)r(x+azar(4),b-1+j*2,4,1,'#fdb776');
          }
          cintas(b-4,9,'#ffd39b77');break;
        case 'bici':
          for(let i=0;i<13;i++){
            const x=i*25;
            r(x,y,18,4,'#201940');r(x+2,y+1,10,1,i%2?'#65f8fc':'#ff59a6');
            r(x+4,b+4,17,2,i%2?'#7c429e':'#2681a8');
          }break;
        case 'merienda':
          for(let i=0;i<6;i++){
            const x=i*56;puesto(x,b-12,20,'#c03f4b');
            r(x+21,y,1,12,tinta);farol(x+21,y+13,'#df3949');
          }break;
      }
      g.c.restore();
    }
    return;
  }
  switch(id){
    case 'palas':
      for(let i=0;i<6;i++){
        const x=i*53+7,h=13+azar(45);
        r(x,110-h,16,h,'#202553');r(x-1,110-h,18,1,'#65b6f2');r(x+7,96-h,1,14,'#af75c2');
        for(let j=0;j<h-5;j+=5)r(x+2,114-h+j,11,1,j%2?'#b845ae':'#456ed3');
      }
      cintas(112,68,'#72c6ff85');break;
    case 'parejas':
      sakura(18,67);sakura(302,67);
      for(let i=0;i<22;i++)hoja(azar(W),114+azar(66),'#fba88e9e');
      cintas(117,45,'#ffd5966f');break;
    case 'cuatro':
      for(const x of [30,290]){
        for(let j=0;j<6;j++)pez(x+azar(18)-9,j*32+17,j%2?1:-1,j%2?'#d74344':'#eda353');
      }
      for(let i=0;i<22;i++)cintasOla(azar(W),azar(H));
      break;
    case 'murales':
      for(let j=0;j<9;j++)for(let i=0;i<16;i++){
        const x=i*20,y=j*20+4;
        r(x+1,y,18,18,(i+j)%2?'#283d706a':'#1b273c5a');r(x+1,y,18,1,'#bde6ff4f');
      }break;
    case 'coronas':
      for(let i=0;i<13;i++){pinar(i*29,21+azar(15),34);sakura(i*31,182);}
      for(const x of [14,301])ciervo(x,98);
      for(let j=0;j<36;j++)hoja(azar(W),azar(H),'#99ce8443');
      bruma(138,52,'#152f4a');break;
    case 'bomba':
      for(let j=0;j<8;j++){
        const x=16+j*42;
        for(const y of [11,177]){disco(x,y,11,'#ffb44c22');farol(x,y,j%2?'#ef333c':'#f5a238');}
      }
      for(const x of [23,297])for(const y of [53,133]){
        aro(x,y,13,'#ffaf634f',2);aro(x,y,9,'#ffaf634f');hoja(x,y,'#ffaf634f');
      }break;
    case 'paquetes':
      for(let i=0;i<9;i++)sakura(14+i*37,i%2?183:4);
      for(let i=0;i<60;i++)hoja(azar(W),azar(H),'#ec8e9948');break;
    case 'foco':
      for(const x of [5,316])for(let i=0;i<6;i++)sakura(x,34*i,true);
      cintas(141,43,'#76cfe951');
      for(let i=0;i<34;i++)r(azar(W),azar(84),1,1,'#f6c9a090');break;
    case 'estanques':
      for(let i=0;i<19;i++)cintasOla(azar(W),azar(H));
      for(let i=0;i<13;i++){
        const x=i*27,y=azar(2)?6:179;
        disco(x,y,7,'#124752');disco(x,y-1,6,'#228365');r(x-4,y-5,6,1,'#78c873');
        if(i%2)hoja(x,y-2,'#fa91a4');
      }break;
    case 'futbol':
      for(let i=0;i<44;i++){
        const x=i*8;
        for(const y of [1,180]){
          const c=['#2b7275','#ffc68d','#ab4c53','#327a9b'][azar(4)];
          r(x,y,6,7,'#192c48');r(x+1,y+1,4,4,'#cc9680');r(x,y+4,6,3,c);r(x,y,6,2,c);
        }
      }
      for(const y of [8,178])r(2,y,316,1,'#adf1cb93');
      for(let i=0;i<60;i++)r(azar(W),10+azar(168),3,1,'#bef59726');
      break;
    case 'pulso':break; // Este escenario vive en las franjas de percusión.
    default:
      // Escenarios de festival. El espacio central queda libre para leer la señal.
      for(let j=0;j<=n;j++){
        const x=Math.round(W*j/n);
        switch(id){
          case 'cesta': r(x,0,1,106,'#462c5c');farol(x,105,'#ff533d');sakura(x,178,true);break;
          case 'torre': pinar(x,167,59);pinar(x-9,188,38);break;
          case 'arco': sakura(x,128,true);r(x-1,108,3,76,'#322040');r(x-7,111,15,3,'#f4edfa');break;
          case 'setas': sakura(x,153);pinar(x,177,30);break;
          case 'faros': r(x,0,2,70,'#21153f');farol(x,72,'#973254');cintas(143,43,'#fda0684d');break;
          case 'campanas': r(x-2,12,4,166,'#63303e');farol(x,50,'#fb944b');farol(x,98,'#dd523e');break;
          case 'fuegos': for(let k=0;k<3;k++)cohete(x,36+k*64,16+k*4,k%2?'#ff8cb6a8':'#ffc7779a');break;
          case 'espejos': sakura(x,128);farol(x,85,'#fc6540');break;
          case 'bancos': for(let k=0;k<13;k++)linea(x+k-6,187,x+k-14,138+azar(24),'#e49b48',2);break;
          case 'eco': for(let k=0;k<5;k++)cintasOla(x,36+k*28);break;
          case 'sendas': pinar(x,152,54);farol(x,127,'#e84c38');break;
        }
      }
      if(id==='setas')for(let i=0;i<24;i++)hoja(azar(W),azar(H),'#88ef8f74');
      if(id==='eco')bruma(106,82,'#39167b');
      if(id==='sendas')cintas(27,60,'#fab88f6b');
      if(id==='cesta')cintas(112,57,'#ffbb7364');
  }
  function cohete(x,y,d,c){
    for(let i=0;i<16;i++){
      const a=circulo*i/16,u=Math.cos(a),v=Math.sin(a);
      linea(x+u*d*.42,y+v*d*.42,x+u*d*.84,y+v*d*.84,c);
      r(x+u*d,y+v*d,2,2,c);
    }
  }
  function cintasOla(x,y){
    for(let i=-7;i<=7;i++)r(x+i,y+Math.round(.06*i*i),1,1,'#75e4f247');
  }
  function ciervo(x,y){
    r(x-6,y-5,13,13,'#a46049');r(x-8,y-3,17,6,'#ac6944');r(x-5,y+2,11,7,'#f7c998');
    r(x-2,y+3,5,3,'#391f36');
    for(const s of [-1,1]){
      r(x+s*4-1,y-1,2,3,tinta);linea(x+4*s,y-4,x+10*s,y-9,'#ac6944',3);
      linea(x+s*3,y-5,x+s*6,y-16,'#eeb077',2);linea(x+s*5,y-9,x+s*10,y-12,'#eeb077');
    }
  }
};
})(K.games.FZ_ARCADE);
