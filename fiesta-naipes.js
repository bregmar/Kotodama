// Estampas de la mesa de los recuerdos. Una ilustración por motivo, sin
// fuentes ni imágenes externas. Coordenadas de dibujo de 192 por 256.
(function(G){
'use strict';
const nombres=['Daruma','León de piedra','Pabellón Dorado','Torii del mar','Monte Fuji','Kitsune','Carpa koi','Abanico'];
function cara(id){
  const canvas=document.createElement('canvas');
  canvas.width=384;canvas.height=512;
  const c=canvas.getContext('2d'),pi=Math.PI;
  c.scale(2,2);c.lineJoin='round';c.lineCap='round';
  const tinta='#24152f',marfil='#fff6ce',rojo='#d31e29',oro='#ffcf56';
  function luz(g,cols){cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g;}
  const rampa=(a,b,...cols)=>luz(c.createLinearGradient(0,a,0,b),cols);
  const volumen=(x,y,r,...cols)=>luz(c.createRadialGradient(x,y,0,x,y,r),cols);
  const metal=luz(c.createLinearGradient(11,20,179,242),['#db8228','#fff9b9','#fabb40','#fffdd2','#bd6320','#ffdc6a','#fffac0','#e29a2e']);
  const seda=rampa(25,217,'#fffef0','#fff3d1','#f8c998','#c37257');
  function pinta(p,f,b,w=1){
    if(f){c.fillStyle=f;c.fill(p);}
    if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p);}
  }
  function tr(d,...a){pinta(new Path2D(d),...a);}
  function el(x,y,rx,ry,...a){const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,2*pi);pinta(p,...a);}
  function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h);}
  function marco(k,r){
    const a=192-k,b=256-k;
    return new Path2D('M'+(k+r)+' '+k+'H'+(a-r)+'q'+r+' 0 '+r+' '+r+'V'+(b-r)+'q0 '+r+' '+(-r)+' '+r+'H'+(k+r)+'q'+(-r)+' 0 '+(-r)+' '+(-r)+'V'+(k+r)+'q0 '+(-r)+' '+r+' '+(-r)+'Z');
  }
  function local(x,y,s,ang,fn){c.save();c.translate(x,y);c.scale(s,s);c.rotate(ang);fn();c.restore();}
  function ambos(fn){fn();c.save();c.translate(192,0);c.scale(-1,1);fn();c.restore();}
  function destello(x,y,s){local(x,y,s,0,()=>tr('M0-12Q1 0 8 0Q1 0 0 12Q-1 0-8 0Q-1 0 0-12',marfil));}
  function flor(x,y,s,ang,f,b){
    local(x,y,s,ang,()=>{
      for(let j=0;j<5;j++){
        c.rotate(.4*pi);tr('M0 1C-11-6-6-14-2-13L0-11L2-13C6-14 11-6 0 1',f,b,.7);
        tr('M0 0L-1-7L1-5Z',b);
      }
      el(0,0,3,3,oro,b,.6);
    });
  }
  function sol(x,y,r){
    el(x,y,r*1.7,r*1.7,volumen(x,y,r*1.7,'#fffad9b0','#fff2a800'));
    el(x,y,r,r,rampa(y-r,y+r,'#ffffda','#ffd475'));
    el(x,y,r+4,r+4,null,'#fff0acb0',1.3);
  }
  function nube(x,y,s){
    local(x,y,s,0,()=>{
      tr('M-90 3H-16q8 0 8-4q0-4-8-4H-43q-8 0-8-3q0-3 6-3H18q5 0 5 3q0 3-4 3H9q-5 0-5 3t5 3H54q6 0 6 3t-6 3H-90Z','#fffad8c2');
      tr('M27-11H42M-13 11H20',null,'#ffefaaee',2);
    });
  }
  function cielo(a,b,d){
    rect(0,0,192,256,rampa(12,238,a,b,d));
    for(let i=1;i<35;i++){
      const x=(i*139)%179,y=(i*i*23)%211;
      el(x,y,.65,.65,'#ffebb499');
    }
  }
  function agua(y,a,b){
    rect(0,y,192,256-y,rampa(y,245,a,b));
    for(let i=0;i<53;i++){
      const x=(i*57)%193,z=y+((i*19)%(250-y));
      rect(x,z,4+i%17,i%3===0?1.3:.7,i%2?'#e6fdff62':'#1f317146');
    }
  }
  function ola(x,y,s){
    local(x,y,s,0,()=>{
      tr('M-57 37Q-21 18 0 0Q18-14 35-5Q23-3 18 8Q32 2 37 12Q26 8 19 22L59 34V69H-57Z','#e2fff1');
      tr('M-58 41C-18 21 6-4 20-2Q-5 16 13 24Q22 25 20 15Q55 26 57 47V71H-58Z',rampa(3,53,'#3acada','#1b4991','#202467'));
      tr('M-43 43Q-12 28 3 13Q-6 35 30 29M-33 50Q1 25 20 37',null,'#71e6e7',1.5);
      el(9,-10,2,2,'#fbffeb');el(19,-14,1.2,1.2,'#fbffeb');
    });
  }
  function daruma(){
    cielo('#7b183d','#fe9b4e','#781228');sol(96,105,78);nube(36,60,.72);nube(175,97,.73);
    el(96,222,81,11,'#5f062a88');
    const cuerpo='M96 33C43 33 27 74 20 137C15 187 33 222 74 225Q96 229 118 225C159 222 177 187 172 137C165 74 149 33 96 33Z';
    tr(cuerpo,volumen(66,59,164,'#ff9260','#ff3328','#cb0d24','#650e2a'),tinta,3);
    tr('M39 81Q59 35 107 40Q66 27 39 81','#ff9b59');
    ambos(()=>{
      tr('M24 140Q30 189 58 202L36 165L56 177L40 155Q22 135 30 95',metal,'#901b20',1);
    });
    tr('M49 66Q86 43 96 67Q105 43 143 66Q166 84 152 130Q146 154 96 157Q46 154 40 130Q26 84 49 66Z',seda,'#a02728',2);
    ambos(()=>{
      el(65,105,21,21,'#fffef3',tinta,2);
      el(67,104,12,14,tinta);el(63,99,4,4,'#fff');el(71,111,2,2,'#cea475');
      el(54,128,8,4,'#ef8b6b');
      tr('M42 86Q45 66 64 66Q79 67 94 93Q78 83 61 82L68 78Q55 76 42 86',tinta);
      tr('M96 130Q70 140 60 128Q64 144 88 138L79 144Q92 143 96 137',tinta);
      tr('M78 176L69 160L61 162L56 181L62 174L61 191L68 181L72 197L77 189',metal);
    });
    tr('M86 123Q96 112 106 123M89 146Q96 150 103 146',null,tinta,3);
    el(96,190,27,27,metal,'#a31b1a',2);
    el(96,190,22,22,'#a91a2b',marfil);
    flor(96,190,1.43,.62,oro,'#a0461c');
    destello(43,66,.82);destello(119,175,.94);
  }
  function leon(){
    cielo('#073465','#42b9ad','#ebc550');sol(96,103,71);nube(25,85,.66);
    const piedra=volumen(75,80,135,'#fdedd1','#a9c5cb','#698098','#2f365c'),b='#222342';
    rect(12,205,168,40,rampa(203,238,'#e8ca86','#695371','#2b2148'));
    rect(9,212,174,5,metal);rect(9,221,174,2,'#311b45');
    el(96,155,57,54,piedra,b,3);
    function rizo(x,y,s){
      local(x,y,s,0,()=>{
        el(0,0,18,18,volumen(-6,-10,29,'#deead8','#6c9db3','#333962'),b,2);
        tr('M-14-8Q-4-19 9-12M-12 3C-12-15 13-11 8 2C4 11-8 7-3-1',null,'#e1f1dc',2.5);
        tr('M-11 5C-9 13 7 15 11 3',null,'#444061',2.5);
      });
    }
    ambos(()=>{
      tr('M45 92Q16 53 35 42Q67 48 71 64Z',piedra,b,3);
      tr('M41 74L36 53L56 66','#615572');
      for(const [x,y,s] of [[45,155,.88],[38,135,1],[37,105,1.1],[52,77,1],[67,52,.95]])rizo(x,y,s);
      el(56,189,22,18,volumen(51,179,28,'#edeccf','#859baa','#43466a'),b,2);
      tr('M49 204L49 194M62 204L62 194',null,b,2.4);
      el(48,180,6,2,'#faf1cf');
    });
    tr('M53 83Q91 48 140 81Q166 145 96 153Q29 145 53 83Z',piedra,b,2);
    tr('M72 130Q96 119 120 130L114 146Q96 161 78 146Z',b);
    el(96,144,12,6,'#e57169');
    ambos(()=>{
      el(68,103,15,16,oro,b,3);el(70,104,9,11,b);el(67,99,3,3,'white');
      tr('M46 99C46 77 77 71 89 95Q79 99 67 92Q57 86 46 99Z','#e0e8cc',b,2);
      tr('M67 134L77 148L81 134',marfil,b,1.5);
      el(78,125,19,12,volumen(74,119,25,'#ffeed2','#a5bdc0','#506387'),b,2);
      tr('M41 152Q57 170 96 170V183Q48 180 41 152',rojo,b,2);
    });
    rizo(96,48,1.22);
    tr('M83 63L96 75L109 63',metal,b,2);
    tr('M82 115Q96 108 110 115Q112 122 96 128Q80 122 82 115Z',b);
    el(90,116,4,1.5,'#afbabb');el(96,182,16,16,metal,b,2.5);
    tr('M82 182H110M96 198V188',null,b,3);el(96,190,3,3,b);
    destello(108,173,.78);destello(34,72,.73);
  }
  function bosque(y,color,sombra){
    const fondo=y>160?180:182;
    for(let i=0;i<18;i++){
      const x=12*i,y0=Math.min(fondo-3,y+9*Math.sin(i*1.5)+12*Math.cos(i*.6));
      rect(x-7,y0,14,fondo-y0,sombra);
      el(x,y0,14,10,sombra);
      el(x+2,y0-6,10,8,color);
      el(x+9,y0-5,6,5,color);
      el(x-3,y0-11,4,3,'#fff7b13c');
      el(x+5,y0-9,4,2,'#fff7b126');
    }
  }
  function templo(){
    cielo('#5c1f5d','#fc7658','#fff194');sol(129,76,46);nube(40,58,.93);
    bosque(121,'#e44625','#972442');bosque(145,'#1e6656','#213746');
    agua(182,'#62b89e','#172754');
    function piso(y,s,j){
      local(96,y,s,0,()=>{
        rect(-58,-2,116,39,j===2?'#f1d699':rampa(0,35,'#a5461e','#ffc326','#ffe692'));
        for(let i=-2;i<=2;i++){
          const x=i*21;
          rect(x-8,3,16,22,'#40223c');rect(x-6,4,12,17,j===2?'#ffe298':'#783126');
          rect(x-1,3,2,22,oro);
          for(let k=7;k<=18;k+=5)rect(x-7,k,14,.8,oro);
        }
        for(let i=-6;i<=6;i++)rect(i*10-1,17,2,11,'#ad4512');
        for(const k of [18,22,26])rect(-65,k,130,2,oro);
        rect(-66,28,132,5,'#6c2b30');rect(-69,26,138,3,metal);
        tr('M-82-9Q-49-8-30-34H30Q49-8 82-9Q77 4 0 1Q-77 4-82-9Z',rampa(-34,0,'#443555','#2b2741','#16122a'),tinta,2);
        for(let i=-9;i<=9;i++)tr('M'+i*3+' -31Q'+i*4+' -14 '+i*8+' -5',null,'#796080',1);
        tr('M-82-9Q-68 1 0-3Q68 1 82-9M-30-34H30',null,'#ffda68',3);
        tr('M-82-5Q0 10 82-5',null,'#df7d16',2);
      });
    }
    rect(30,168,132,19,'#341936');
    piso(149,.95,2);piso(109,.87,1);piso(75,.60,0);
    tr('M96 55V41Q82 40 81 28L93 36L98 29L100 36L111 29Q110 43 96 42Z',metal);
    for(let j=0;j<23;j++){
      const k=j*2;rect(42+8*Math.sin(k)+k*.7,190+k,95-k*1.74,1.6,j%3?'#ffcd5e9e':'#4d204e98');
    }
    for(let j=0;j<7;j++)flor(20+j*7,214+j*5,1-j*.055,j,'#e84923','#9c2334');
    destello(143,110,.94);destello(41,153,.8);destello(119,205,.7);
  }
  function torii(){
    cielo('#4a3b8c','#ff9f8b','#ffe792');sol(96,117,52);
    nube(21,99,.7);nube(184,122,.61);
    tr('M0 131L35 121L92 163L151 120L172 122L192 105V200H0','#795d99');
    tr('M0 140Q54 110 83 169L146 135L192 131V196H0','#444479');
    agua(164,'#58cbd5','#1a367c');
    const laca=luz(c.createLinearGradient(47,0,68,0),['#ac1420','#ff6e37','#ff391b','#841936']);
    ambos(()=>{
      tr('M46 62H65L63 195H42Z',laca,tinta,2.6);
      tr('M51 77L46 183',null,'#ffb450',2);
      tr('M33 148H41L38 186H29ZM67 132H75L77 181H67Z','#c6212b',tinta,2);
      tr('M26 148L79 138V146L26 156Z','#ff4a21',tinta,2);
      el(52,196,25,3,null,'#e3fff0',1.8);
      rect(44,201,16,4,'#f48589');rect(41,208,19,2,'#ffb9aa');
      rect(42,181,21,12,tinta);rect(42,181,21,3,metal);
    });
    tr('M21 91H171V104H21Z',rampa(91,104,'#ff7b38','#db2416','#922125'),tinta,3);
    rect(24,94,144,1.6,'#ffd076');
    tr('M63 110Q96 132 129 110',null,'#e68f22',2.5);
    for(let k=-2;k<=2;k++){
      const x=96+k*11,y=121-k*k;
      tr('M'+x+' '+y+'l-2 4l4 2l-3 6',null,'#fff8d7',3.3);
    }
    tr('M24 56Q96 68 168 56V69Q96 81 24 69Z','#e62d17',tinta,2);
    tr('M16 39Q96 57 176 39L170 57Q96 69 22 57Z',rampa(40,58,'#302d51','#0d172e'),tinta,2);
    tr('M19 45Q96 62 173 45',null,'#8b7393',2);
    tr('M25 59Q96 71 167 59',null,'#ffbb50',2);
    rect(86,69,20,31,tinta);rect(88,70,16,28,oro);rect(90,72,12,24,'#212357');
    flor(96,84,.43,0,oro,'#ff6b17');
    ola(18,207,1.13);ola(138,208,1.19);
    destello(74,173,.7);destello(160,64,.73);
  }
  function fuji(){
    cielo('#1c2371','#a398eb','#f99a80');sol(63,92,42);nube(162,72,.89);
    tr('M-41 190Q51 133 81 76L108 75Q138 139 227 182Z',rampa(75,178,'#d7fcff','#7796e8','#29348e'),tinta,2);
    tr('M104 80L149 166L210 178Q130 126 112 77L96 78L97 134L102 109L117 144Z','#30378f');
    tr('M-1 165Q59 117 80 76L110 75L141 120L124 111L136 135L111 106L116 125L103 113L100 137L92 105L77 139L78 119L47 149L67 114Z',rampa(75,140,'#fffcea','#d6eafa','#99d8f8'));
    tr('M79 80Q93 76 110 80L124 102L112 96L104 100L100 87L74 94',marfil);
    nube(41,145,.78);
    bosque(167,'#4b8aa3','#314372');
    agua(180,'#41cef0','#1d3888');ola(51,202,1.8);
    tr('M0 45Q39 52 67 15M25 40L38 61L73 57',null,'#492141',6);
    for(let i=0;i<9;i++)flor(12+i*7,46+17*Math.cos(i*.88),.7+i%3*.23,i,'#ffe0e8','#ea5680');
    for(let i=0;i<5;i++)flor(148+i*8,210+12*Math.cos(i*.99),.95+i%3*.27,i,'#ffdaea','#c83f87');
    destello(130,96,.8);
  }
  function kitsune(){
    cielo('#581960','#ec6fa1','#83378e');sol(96,132,81);nube(183,68,.55);
    for(let i=0;i<6;i++)flor((26+73*i)%169,22+38*i,.83,i,'#ffabc4','#d9306b');
    const blanco=volumen(78,88,117,'#ffffff','#fffde5','#ffd6ad','#e48281');
    tr('M96 83Q76 76 64 78Q42 44 24 31Q15 78 34 117Q16 155 43 164Q60 169 78 198Q96 225 114 198Q132 169 149 164Q176 155 158 117Q177 78 168 31Q150 44 128 78Q116 76 96 83Z',blanco,tinta,3);
    ambos(()=>{
      tr('M32 55Q30 80 41 102L57 87Z',rojo);
      tr('M34 63Q38 89 42 93L49 86Z','#ff9152');
      tr('M43 124Q52 138 81 132Q61 159 43 124',tinta);
      tr('M39 112Q57 90 75 109Q57 105 39 112M38 136Q48 147 63 151Q49 154 38 150M42 156Q57 154 68 158L57 164',rojo);
      tr('M48 122Q60 109 79 119Q63 115 48 122',tinta);
      el(67,121,5,3,'#dd5621');el(67,121,2,4,tinta);
      tr('M31 157L25 193',null,oro,2);flor(29,171,.85,0,rojo,marfil);
      tr('M25 182L32 219L12 217Z',rojo,'#721e4b',2);el(25,185,5,5,metal);
    });
    tr('M96 91L109 110L96 126L83 110Z',rojo);tr('M96 101L101 109L96 116L91 109Z',metal);
    tr('M85 162Q96 157 107 162Q96 177 85 162Z',tinta);
    tr('M83 177Q91 182 96 170Q101 182 109 177',null,tinta,3);
    flor(128,55,1.14,.45,'#fff1d5','#c32955');
    destello(50,84,.83);destello(96,113,.41);
  }
  function koi(){
    cielo('#171441','#046979','#56abbd');
    for(let i=0;i<20;i++){
      const x=22+((i*43)%152),y=38+(i*66)%185,r=2+i%6;
      el(x,y,r,r,'#91fbf63d','#b5fff481');el(x-1,y-1,1,1,'#a1ffff');
    }
    for(let i=0;i<3;i++){
      el(84,124,45+i*27,37+i*18,null,'#59edfb66',1.7);
      el(84,124,48+i*27,40+i*18,null,'#ffffdb49');
    }
    local(87,130,.88,-.20,()=>{
      tr('M18-23Q61-37 73 12Q47 11 31-1M-29-20Q-78-25-69 18Q-34 8-27-2',metal,tinta,2);
      tr('M-15-83C-80-65-35 15 24 37Q61 52 34 89Q59 96 69 62Q78 75 88 70Q81 43 63 25C29 8 70-98-15-83Z',seda,tinta,3);
      tr('M-21-80Q-3-69 9-79Q36-70 16-47Q-13-32-22-51Q-25-67-21-80M14-17Q31-29 45-18Q43-5 50 16Q39 27 17 12Q4 0 14-17M51 43L63 35Q73 62 50 79Z','#f33c19');
      tr('M36 77Q54 52 35 28Q7 11 4-1Q16 30 34 36Q54 50 36 77','#d8876b');
      tr('M55 47L47 82M64 45L78 64M-45-9L-62 1M51-14L68 4',null,'#ffe085',3);
      for(let i=0;i<4;i++)for(let j=0;j<4;j++){
        const x=i*8+j*12-28,y=-23+i*10;
        tr('M'+x+' '+y+'q7 12 13 0',null,'#c07c317d',1.5);
      }
      tr('M-18-73Q-48-94-52-65M11-73Q49-96 45-68',null,'#ffdd69',2);
      for(const x of [-29,28]){
        el(x,-54,9,11,oro,'#6c3631',2);el(x,-54,7,9,tinta);
        el(x-2,-57,2.6,3,'white');
      }
      tr('M-27-35Q-9-25 22-30',null,'#e6894d',2);
    });
    flor(37,185,1.32,.29,'#fff7cb','#f3987e');
    flor(60,203,.66,.75,'#ffbcbc','#d53249');
    destello(134,97,.88);
  }
  function abanico(){
    cielo('#180f48','#5f2476','#261d60');sol(96,129,72);nube(27,85,.9);
    local(96,174,.94,0,()=>{
      for(let k=0;k<=11;k++){
        const a=(k-6)*.208;
        local(0,0,1,a,()=>{
          tr('M0 18V-103',null,tinta,6);tr('M0 18V-103',null,'#e79d42',3);
          tr('M0-55V-105L21.68-102.74L11.36-53.81Z',k%2?'#db2c24':'#ff502c','#a42029',.9);
          tr('M0-55L11.36-53.81M0-104L21.47-101.76',null,metal,4);
          tr('M0-97L20-95M0-61L12.5-59.7',null,marfil,1.5);
          if(k%2)flor(8,-79,.72,a,'#fff3c5','#eab04f');
        });
      }
      local(0,0,1,6*.208,()=>{tr('M0 18V-103',null,tinta,6);tr('M0 18V-103',null,'#e79d42',3);});
      tr('M0 12Q27 37 52 15Q68 4 65 15Q55 33 28 38',null,'#fa4745',4);
      tr('M28 37L12 58L51 55Z','#e73431',oro);
      el(28,37,7,7,metal);
      el(0,5,9,9,metal,tinta,2);el(0,5,4,4,tinta);
    });
    for(let i=0;i<7;i++)flor(33+i*19,54+13*Math.sin(i*1.4),.34+i%3*.12,i,'#ffd3c4','#e89e88');
    destello(104,68,1);destello(162,178,.76);
  }
  function reverso(){
    rect(0,0,192,256,luz(c.createLinearGradient(14,2,165,235),['#160f42','#4d3384','#222061','#35164e']));
    for(let j=0;j<13;j++)for(let i=-1;i<6;i++){
      const x=i*40+20*(j%2),y=j*20+11;
      for(const r of [4,8,12,16,20]){
        const p=new Path2D();p.arc(x,y,r,pi,2*pi);
        pinta(p,null,'#c5b6ff4a',1.25);
      }
    }
    el(96,128,70,70,'#24154c',metal,2);
    local(96,128,1,0,()=>{
      for(let j=0;j<24;j++){
        c.rotate(pi/12);
        tr('M0-66L4-58L0-55L-4-58Z',j%2?'#ffbd50':'#fff0a8');
      }
      el(0,0,51,51,volumen(0,-14,70,'#905ea4','#46286e','#190d3a'),oro,1.8);
      for(let j=0;j<6;j++){
        c.rotate(pi/3);
        tr('M0-47L16-22L5-8L0-16L-5-8L-16-22Z',j%2?'#ffc25f':'#fff4c4');
        tr('M0-42L0-19L-11-23Z',j%2?'#d26b29':'#eeac41');
      }
      el(0,0,10,10,metal);el(0,0,6,6,'#ac304b');el(-2,-2,2,2,'#ffedd5');
    });
    ambos(()=>{
      tr('M20 53Q35 38 66 40L78 28L96 40M20 203Q35 218 66 216L78 228L96 216',null,metal,1.8);
    });
    destello(96,42,1.4);destello(96,214,1.4);
  }
  const borde=marco(0,11);
  c.save();c.clip(borde);
  rect(0,0,192,256,tinta);
  pinta(marco(2,10),metal);pinta(marco(6,8),tinta);
  c.save();c.clip(marco(8,7));
  ([daruma,leon,templo,torii,fuji,kitsune,koi,abanico][id]||reverso)();
  c.restore();
  pinta(marco(9,6),null,metal,1.5);
  pinta(marco(13,7),null,'#ffe795ac',.85);
  ambos(()=>{
    tr('M9 42V9H42Q42 21 28 20Q28 29 20 29Q20 42 9 42M9 214V247H42Q42 235 28 236Q28 227 20 227Q20 214 9 214',metal);
    tr('M11 30V11H30L21 16L18 22ZM11 226V245H30L21 240L18 234Z','#932e42');
    tr('M8 118L14 128L8 138Z',metal,'#9d4a25');
  });
  destello(146,6,.62);destello(48,250,.51);
  c.restore();
  return canvas;
}
G.FZ_NAIPES={cara,nombres};
})(K.games);
