// Estampas recortadas del festival. Los símbolos tienen siluetas distintas
// para poder resolver las dos pruebas sin distinguir el color.
(function(G){
'use strict';
const serie=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const grupo=(x,y,s,c)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+c+'</g>';
const hojas=['#fbbdb9','#81d598','#f5804f','#cee8f5','#c5acec','#68d7de','#f2b781','#5ee4cf'];
const ojo='<ellipse fill="#281937" rx="5" ry="7"/><circle cx="-2" cy="-3" r="2" fill="white"/>';
const brillo='<path d="M0-9 2-2 8 0 2 2 0 9-2 2-8 0-2-2Z" fill="#fff6b6"/>';
// Cada estampa tiene su espacio de nombres para no mezclar los degradados
// cuando salen dos viajeros en la misma partida.
let grabado=0;
const grad=(id,colores,centro)=> {
  const modo=centro?'radialGradient':'linearGradient';
  return '<'+modo+' id="fe-'+id+'" '+(centro?'cx="'+centro[0]+'" cy="'+centro[1]+'" r="'+centro[2]+'"':'x2="0" y2="1"')+'>'+
    colores.split(' ').map((c,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+c+'"/>').join('')+'</'+modo+'>';
};
const pieza=(id,x,y,escala=1,ang=0)=>'<use href="#fe-'+id+'" transform="translate('+x+' '+y+') rotate('+ang+') scale('+escala+')"/>';
const paño=(fondo,contenido)=>'<defs>'+fondo+'</defs>'+contenido;
const estrellas=serie(31,i=>grupo((i*187)%520,(i*i*71)%155,.12+(i%4)*.08,brillo));
const oro=grad('oro','fffdee ffed83 ffb542 c35e2f f9b044');
const niebla='<path d="M-79 1Q-77-14-59-10Q-51-28-36-18C-23-56 19-43 24-22Q50-33 56-11Q75-14 81 2Q59 9 27 6L36 10Q-35 14-79 1Z" fill="url(#fe-nube)"/><path d="M-59-9Q-55-25-38-16C-24-54 18-38 23-18Q47-30 56-10Q45-23 16-12C12-37-28-39-32-11Q-49-21-59-9Z" fill="#fffada" opacity=".82"/>';
function medallon(k){
  const glifos=[
    '<path fill="url(#fe-mar)" d="M-21 12C-10 11-14-15 4-16Q20-18 19-2L15-5Q7-6 6 1Q5 12 19 9Q6 23-21 12Z"/><path fill="#fffefe" d="M-10 1Q-1-25 15-10L19-2Q15-7 12-4Q11-9 6-6Q1-10-10 1"/><path fill="#47f3f8" d="M-9 11L0-3Q-4 9 10 12Z"/>',
    '<path fill="url(#fe-luna)" d="M8-17A18 18 0 1 0 17 9Q-9 9 8-17Z"/>'+grupo(11,-3,.65,brillo),
    '<path stroke="#ffad34" stroke-width="3" stroke-linecap="round" d="M-18 0h4M14 0h4M0-18v4M0 14v4M-13-13l3 3M10 10l3 3M-13 13l3-3M10-10l3-3"/><circle r="11" fill="url(#fe-sol)"/><path fill="#ffeb94" d="M-8 0Q-6-9 2-8Q-4-6-8 0"/>'
  ];
  return '<ellipse rx="31" ry="31" cy="3" fill="#180c34"/><circle r="31" fill="url(#fe-oro)" stroke="#67385a" stroke-width="1.5"/><circle r="27" fill="#78344b"/><circle r="25.5" fill="'+(k===null?'#28234f':'url(#fe-nacar)')+'"/>'+
    (k===null?'<text text-anchor="middle" y="13" font-size="38" font-weight="1000" fill="#fff9cc">?</text>':glifos[k])+grupo(-20,-22,.77,brillo);
}
// La melena y las cejas prolongan el arco de los cuernos. El hocico
// está en tres cuartos para que se lean ambos ojos en la pantalla pequeña.
function cabeza(){
  const iris='<g class="fe-ojo"><ellipse rx="10.4" ry="14.6" fill="#153552"/><ellipse cy="1.7" rx="9.6" ry="12.7" fill="url(#fe-iris)"/><ellipse cy="-2" rx="7.7" ry="10.6" fill="#140e33"/><ellipse cx="-3" cy="-6" rx="3.8" ry="4.4" fill="white"/><circle cx="4" cy="3" r="1.7" fill="#ffffdc"/></g>';
  return `
    <path d="M-42 40Q-88 42-104 77Q-101 56-88 45Q-117 54-147 30Q-112 41-101 25Q-133 20-150 1Q-117 14-100 1Q-133-14-126-46Q-100-18-72-24Q-97-39-85-67Q-72-40-34-42Q-52-63-26-76Q-28-54-7-51Q33-62 49-21L59 23Z" fill="url(#fe-crin)" stroke="#27355c" stroke-width="3"/>
    <path d="M-143 31Q-105 51-84 23Q-118 34-144 8Q-116 19-90 1Q-127-19-125-43Q-108-12-57-23Q-90-42-84-65Q-78-45-39-47Q-55-64-27-77Q-31-50-5-54Q37-64 51-18C17-49-17-32-30-11Q-89-9-93 38Q-119 51-143 31Z" fill="url(#fe-espuma)"/>
    <path d="M-113-31Q-100-16-68-15Q-95-11-113-31M-72-48Q-54-36-33-37Q-58-26-72-48" fill="#e8fff9"/>
    <path d="M-21-20C-37-59-77-44-91-85Q-85-85-76-76L-60-66Q-62-84-49-94Q-51-67-32-58L-29-73Q-22-73-18-56L-2-33ZM19-38Q47-60 50-92Q59-92 58-66L76-78Q77-62 55-50L35-23Z" fill="url(#fe-oro)" stroke="#573b59" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M-48-88Q-51-69-37-58L-46-63Q-55-75-48-88M50-87Q54-62 33-41Q49-64 50-87" fill="#fff8ac"/>
    <path d="M-42-17Q-85-40-99-31Q-80 2-46 1M41-28Q61-44 73-39Q71-14 43-6" fill="#2bc9ca" stroke="#133158" stroke-width="3"/>
    <path d="M-86-27Q-75-14-45-8Q-61-29-86-27M46-22L65-34Q57-17 48-14" fill="#ef9273"/>
    <path d="M-56 10C-53-49 4-53 26-43Q49-39 54-7L58 9Q50 60 16 62Q-20 69-48 38Z" fill="url(#fe-jade)" stroke="#153558" stroke-width="3"/>
    <path d="M-52 5Q-46-25-28-32Q-4-46 29-39Q-32-39-43 4M-32 15Q-19 8-13 13Q-14 21-32 15" fill="#c1ffe2"/>
    <path d="M-60 2Q-74 8-92-6Q-88 20-65 20Q-84 31-104 24Q-89 50-54 43L-68 61Q-34 64-23 39L-31 79Q-15 78-1 61L1 81Q29 80 39 58L58 61L55 7Q28-4 14 18C-8 26-25-4-47 10Z" fill="url(#fe-espuma)" stroke="#196689" stroke-width="2"/>
    <path d="M-85 32Q-54 27-45 21Q-51 35-85 32M-58 51Q-39 48-29 34Q-36 57-58 51M-21 45Q-20 56-26 66L-11 56" fill="#fffff0"/>
    <path d="M-43-13Q-24-28-5-2C-14 16-37 15-43-13ZM32-5Q40-27 49-20Q56-4 44 5Z" fill="#f6fff1"/>
    ${grupo(-19,-4,1,iris)}${grupo(42,-8,'0.81 .88',iris)}
    <path d="M-6-15Q-43-41-62-28Q-33-56-5-26L0-20ZM28-18Q44-49 60-38Q47-39 36-16Z" fill="url(#fe-espuma)" stroke="#174c6b" stroke-width="2"/>
    <path d="M-19 25Q-18 50 18 57Q64 61 72 25Z" fill="url(#fe-nacar)" stroke="#4b2653" stroke-width="2.4"/>
    <path d="M-20 21Q-3 64 51 44Q64 40 69 26Z" fill="#652048"/>
    <path d="M1 44Q24 33 46 45Q21 55 1 44" fill="#fe818b"/>
    <path d="M-8 28Q-7 39 0 42L2 31M50 29L52 41Q60 36 61 27" fill="#fffff7"/>
    <path d="M-12 23C-11 13 4 10 8 1Q17-8 29 1Q36 8 46 5Q71-5 78 12Q86 37 52 34Q27 41-2 29Q-21 23-27 16Z" stroke="#563358" stroke-width="2.3" fill="url(#fe-nacar)"/>
    <path d="M17 4Q23 0 33 9Q52 5 63 6Q81 8 73 22Q76 12 60 12L31 15Z" fill="#fffff6"/>
    <path fill="#954451" d="M29 20Q26 8 15 15Q14 21 29 20M62 18Q67 6 72 12Q74 16 62 18"/>
    <path fill="#ee8082" opacity=".8" d="M-46 15q7-5 17 3q-2 7-17 2Z"/>
    <path d="M-42 18L-40 16M-37 19L-35 17M-31 19L-30 18" fill="none" stroke="#ffd8ae" stroke-width="1.6" stroke-linecap="round"/>
    <g class="fe-bigote" fill="none" stroke-linecap="round"><path d="M47 24C99 55 109 3 80-21Q65-36 89-41M13 23C-21 9-26 56-76 70Q-110 79-132 58" stroke="#6f425d" stroke-width="5"/>
    <path d="M47 24C99 55 109 3 80-21Q65-36 89-41M13 23C-21 9-26 56-76 70Q-110 79-132 58" stroke="#ffdf74" stroke-width="3"/></g>
    <path d="M7-34L14-46L21-36L15-25Z" fill="#ffde76" stroke="#593663" stroke-width="1.4"/>${grupo(11,-40,.63,brillo)}`;
}
function dragon(s,{v}){
  const q=s.pl[s.who??0],img=/^[a-z0-9_-]+$/i.test(q?.c?.pj||'')&&G.FZK?.pjCut?.(q.c.pj);
  const defs=oro+grad('tormenta','1a1944 4848b5 a594f2 f6b4b3')+grad('espuma','fffbdc b8fff4 71dce5 2b86bb')+grad('crin','4fa9f0 3041a1 25184d')+
    grad('mar','88ffe3 27bfcb 0b6798 0a2d68')+grad('nube','fffaff c4beff 746fc6')+grad('nacar','ffffef fff4c7 e9ae7d')+grad('luna','c782ff 612479')+
    grad('sol','ffd22d fd7115 da3133')+grad('jade','c8ffbe 57f6dc 0aaaad 174e92',[.42,.23,.74])+grad('iris','0e2a61 155686 6efcff')+
    grad('halo','fff6df f9cdfe 8e9fff',[.4,.44,.58])+'<g id="fe-nubarron">'+niebla+'</g>';
  const cielo=`<path fill="url(#fe-tormenta)" d="M0 0h520v200H0Z"/>${estrellas}
    <circle cx="410" cy="73" r="126" fill="#9795ff" opacity=".28"/><circle cx="410" cy="73" r="107" fill="url(#fe-halo)"/>
    <path d="M0 189L75 130 119 148 203 92 306 169 403 143 520 161V200H0Z" fill="#5142a0"/>
    <path d="M100 158L203 92 248 125 210 110 227 129 198 110 180 126 192 107Z" fill="#faceff"/>
    <path d="M0 120Q98 103 126 92M96 108L195 84M1 104L62 94M474 78L519 69M488 98L518 95" stroke="#ffeeeb" opacity=".42" fill="none" stroke-width="1.5"/>
    <path class="fe-relampago" fill="#fffede" d="M16 0 3 71 29 54 17 119 42 92 2 161 25 107 6 132 18 69 0 79 4 0ZM493 0 482 39 514 24 496 112 522 12 492 27 507 0Z"/>
    ${pieza('nubarron',77,162,1.19)}${pieza('nubarron',284,129,1.2)}${pieza('nubarron',464,159,1.5)}
    <g fill="none" stroke="#fff8ba" stroke-width="2"><path d="M44 28Q90 124 177 31T313 60" opacity=".23"/><path d="M48 38H263" stroke-dasharray="4 4"/></g>
    ${[0,1,2].map(i=>pieza('nubarron',77+i*91,74,1.02)+grupo(77+i*91,41,1,i===1?medallon(null):medallon((v+1+i/2)%3))).join('')}`;
  const cuerpo=`<path d="M66 162L51 149Q67 144 75 149L65 132Q83 130 88 137L80 116Q94 115 101 124L97 105Q112 108 116 117L115 101Q129 102 135 115L137 99Q152 101 155 116L159 101L195 130L119 133Z" stroke="#593657" stroke-width="1.7" fill="url(#fe-oro)"/>
    <path d="M68 159L60 152 70 154M80 146L74 136 86 140M93 134L86 120 100 126M105 124L102 110 113 121M119 120L119 106 131 118M137 116L141 104 151 115" fill="#fbd266"/>
    <path d="M-14 183Q5 152 27 158L6 136Q44 145 59 167Q117 96 178 119C230 136 271 178 345 102L420 136Q352 219 282 215C212 219 183 129 123 155Q72 195 54 181Z" fill="url(#fe-mar)" stroke="#10274e" stroke-width="3"/>
    <path d="M59 168Q113 100 179 122C260 153 248 162 336 108Q273 181 166 132Q116 112 59 168" fill="#a2ffdf"/>
    <path d="M69 177C172 69 188 240 326 164L374 151Q316 274 180 167Q128 141 69 177Z" fill="url(#fe-nacar)" stroke="#17496b" stroke-width="2"/>
    <path d="M111 149Q110 154 112 157M126 145Q125 151 128 154M143 145L143 154M158 148L157 156M173 153L171 161M190 159L184 169M206 168L197 177M223 176L214 189M240 183L233 199M258 187Q252 199 255 209M277 186L274 212M297 179Q303 200 301 211M318 168Q325 186 334 199" fill="none" stroke="#bf8768" stroke-width="1.5" opacity=".79"/>
    <g fill="none" stroke="#9dffe1" stroke-width="1.9" stroke-linecap="round">
      ${serie(8,i=>grupo(92+i*10,148-18*Math.sin(i*.32+.31),.65+i*.022,'<path d="M-4 0Q1 7 6-1"/>'))}
      ${serie(6,i=>grupo(266+i*12,163-Math.sin(i*.23)*16,.84+i*.022,'<path d="M-7 0Q1 8 6-1"/>'))}
      ${serie(5,i=>grupo(272+i*12,172-Math.sin(i*.26)*16,.84+i*.022,'<path d="M-7 0Q1 8 6-1" opacity=".51"/>'))}
    </g>
    ${grupo(216,112,1,'<path d="M-42 5Q3 25 43 14L32 52Q6 81-44 30Z" fill="#b22249" stroke="#4a315c" stroke-width="3"/><path d="M-42 10Q-5 30 40 21L30 49Q6 74-41 28Z" fill="#ff754b" stroke="#ffda72" stroke-width="3"/><path d="M-2 36L3 31 8 36 3 41Z" fill="#fff2b1"/>')}
    ${img?'<image href="'+img+'" x="170" y="77" width="90" height="86" preserveAspectRatio="xMidYMax meet"/>':''}
    <path d="M173 124Q164 125 174 146Q214 172 247 166Q263 165 265 134Q256 142 251 149Q217 151 189 139Z" fill="#a22845" stroke="#5a2a4e" stroke-width="2"/>
    <path d="M173 124Q201 149 254 149L264 135M246 150Q290 136 333 126" class="fe-riendas" fill="none" stroke="#ffdc70" stroke-linecap="round" stroke-width="3"/>
    <path d="M181 138L181 144M190 142L190 148M198 146L198 152M233 153L233 159M241 153L241 159M250 151L250 157" stroke="#ffb769" stroke-width="3" stroke-linecap="round"/>
    <circle cx="215" cy="154" r="10" fill="url(#fe-oro)" stroke="#81334f" stroke-width="2"/>
    <path d="M209 154L215 148 221 154 215 161Z" fill="#5b1552"/>${grupo(210,147,.56,brillo)}
    ${grupo(409,97,.92,cabeza())}`;
  return paño(defs,cielo+'<g class="fe-vuelo">'+cuerpo+'</g><g class="fe-nubes">'+pieza('nubarron',-15,200,1.76)+pieza('nubarron',112,221,1.19)+pieza('nubarron',489,222,1.67)+'</g>');
}
function islote(){
  const defs=oro+grad('isla','2172d7 48cbf4 88ecf5 fff9d0 ffb988')+grad('ola','1483b8 25c9d2 66edd0 20afc1')+
    grad('nube','fffffb fff3d7 fbbeb7')+grad('roca','416979 31516b 253059')+grad('arena','fff7c1 ffe1a5 f59e66')+
    grad('verde','d9f550 5ad557 169875 07506b')+grad('rama','2fb872 1e7e64 0e3957')+grad('hibisco','fff4b8 ff9571 fe4167 bd305c',[.54,.35,.7])+
    grad('sol','fffaff fff6be ffd686',[.57,.25,.83])+
    '<g id="fe-nubeIsla">'+niebla+'</g>'+
    '<g id="fe-flor">'+serie(5,i=>'<path transform="rotate('+72*i+')" d="M0 1Q-10-1-10-10C-13-15-5-23-1-19Q4-24 10-15Q11-7 0 1" fill="url(#fe-hibisco)" stroke="#b52a5b" stroke-width=".7"/>')+'<circle r="5.3" fill="#fff17a"/><circle r="3.2" fill="#f18a25"/></g>'+
    '<path id="fe-hoja" d="M0 0Q-18-12-14-74Q13-49 10-35L2-42 12-30Q14-16 0 0" fill="url(#fe-rama)" stroke="#074861" stroke-width="1"/>'+
    '<g id="fe-pino"><path d="M-27 2Q-36-15-20-11Q-26-22-10-18Q-5-32 6-23Q19-28 20-15Q36-12 28 3Q17 16-27 2Z" fill="url(#fe-verde)"/><path d="M-27-7Q-19-15-9-11Q-14-21-3-22Q3-25 10-21Q1-20-4-15Q8-14 19-6Q-3-12-12-6L-14-9Z" fill="#e2f89f"/></g>'+
    '<g id="fe-ave"><path d="M-12-4Q-6-9 0-2Q3-10 16-8Q5-6 1 2Q-7-5-12-4" fill="#344273"/></g>';
  const cielo=`<path d="M0 0h520v113H0Z" fill="url(#fe-isla)"/>
    <circle cx="350" cy="57" r="61" fill="#d6ffff" opacity=".21"/><circle cx="350" cy="57" r="48" fill="#ffe4ad" opacity=".25"/><circle cx="350" cy="57" r="40" fill="url(#fe-sol)"/>
    <g class="fe-nubes">${pieza('nubeIsla',33,57,1.53)}${pieza('nubeIsla',187,58,.88)}${pieza('nubeIsla',424,66,.83)}${pieza('nubeIsla',535,64,1.84)}</g>
    <path d="M0 79L60 59 71 65 135 53 187 80 221 70 246 80 296 86L344 72 390 68 431 81 520 33V120H0" fill="#61b1c2"/>
    <g opacity=".44" fill="#ffffd6"><path d="M308 34L385 19 355 38 389 31 328 46Z"/><path d="M23 26Q91 7 120 21L90 15 83 20 60 19Z"/></g>
    <path d="M0 87L66 69 108 77 128 75 139 68 150 72 157 65 188 79 198 80 240 76 254 88 290 86 304 94 342 79 365 86 400 89V102H0Z" fill="#71cfcc" opacity=".75"/>
    <path d="M0 90L38 47 52 72 94 55 110 78 138 70 196 93 212 89 290 101 328 89 355 95 424 78 520 69V110H0" fill="#3b8d9b"/>
    <path d="M0 104C33 95 77 92 129 99L167 105H0Z" fill="#1e5c79"/>
    <g class="fe-aves">${pieza('ave',137,30,.77,-10)}${pieza('ave',154,39,.52,18)}${pieza('ave',170,25,.38,-15)}</g>
    <path d="M0 102H520V200H0Z" fill="url(#fe-ola)"/>
    <path d="M175 102Q231 104 284 103L392 102Q352 108 305 105L315 111 261 104 251 107 245 103 119 106Z" fill="#135f89" opacity=".4"/>
    <path fill="#fff0a1" opacity=".73" d="M292 103Q341 100 386 103L352 106 385 109 342 112 373 118 329 119 344 113 313 112 336 108 296 108 329 105Z"/>
    <g class="fe-reflejo" fill="#fff9cc">${serie(22,i=>'<ellipse rx="'+(3+i%6*2.5)+'" ry="'+(.5+.29*(i%3))+'" cx="'+(349+Math.sin(i*4.97)*24)+'" cy="'+(113+i*3.8)+'"/>')}</g>
    ${serie(35,i=>'<path d="M'+(i*77%531)+' '+(108+i*i*29%92)+'q15 -2 37 0q-18 1 -37 0Z" fill="#'+(i%3?'c5fff1':'0a97aa')+'" opacity=".69"/>')}`;
  const orillas=`
    <path d="M12 100L25 77 106 80 120 95 167 108 110 111 40 110Z" fill="url(#fe-roca)"/>
    ${serie(7,i=>pieza('pino',i*22-1,80+13*Math.sin(i*1.1+2),.48+i%3*.2))}
    <path d="M0 113L117 117 87 124 48 143 0 154Z" fill="#13789f" opacity=".6"/>
    <path d="M0 62L73 67 90 78 95 100 115 106 124 117 79 114 15 151H0Z" fill="url(#fe-roca)"/>
    <path d="M47 65L83 68 92 83 95 99 83 95 81 111 72 73 67 94 54 97Z" fill="#938786"/>
    <path d="M0 76Q48 93 90 78L86 92 67 95 25 91 3 114Z" fill="#176962"/>
    ${serie(5,i=>pieza('pino',i*19+1,61+14*Math.sin(i*.7+3),.67+i%3*.18))}
    <path d="M36 57Q46 79 48 100L51 110Q51 119 71 121L33 123Q39 113 35 93L27 62Z" fill="#6ae5ff"/>
    <path d="M29 64L35 71Q43 93 43 104L42 112 39 102 37 113Q36 89 29 64M42 65Q49 89 51 105L50 112 46 98Z" fill="#caffff"/>
    <path d="M30 120Q22 110 36 115Q47 105 52 115Q65 109 68 118L78 120 53 123Z" fill="#e7ffff"/>
    <path d="M380 120L396 113 407 95 411 103 426 84 486 44 520 42V149Z" fill="url(#fe-roca)"/>
    <path d="M411 106L422 93 424 107 435 98 450 66 458 110 473 68 471 115 483 88 492 136Z" fill="#706582"/>
    ${serie(7,i=>pieza('pino',427+i*17,95-i*9+5*Math.sin(i*4),.64+i%3*.26))}
    <path d="M458 78L466 48Q494 33 481 13L498 6 494 31 480 40 470 61 470 87Z" fill="#624258"/>
    ${pieza('pino',486,35,1.54)}${pieza('pino',465,45,.78)}${pieza('pino',518,9,1.23)}
    ${serie(4,i=>pieza('pino',111+i*15,94-4*Math.sin(i*4),.49))}
    ${serie(5,i=>pieza('pino',432+i*22,112-i*4,.51+i%3*.22))}
    ${pieza('pino',76,61,1.11)}${pieza('pino',6,53,1.75)}
    <path d="M0 144L29 143Q43 138 59 143L34 147 42 150 16 148 23 155 0 159ZM73 122L82 118 128 118 103 124 116 127 85 127Z" fill="#158b9f" opacity=".42"/>
    <path d="M16 124Q57 119 88 124Q53 122 43 125L83 127Q58 131 16 124Z" fill="#c4fffd" opacity=".76"/>
    <path d="M411 120Q488 129 516 152L520 122Z" fill="#2d657c" opacity=".57"/>
    <path d="M389 122Q456 117 493 137L520 124V200H363L372 180 465 158Z" fill="url(#fe-arena)"/>
    <path d="M380 119Q556 131 444 158T353 203" fill="none" stroke="#fffee7" stroke-width="6"/>`;
  const puerta=`<g transform="translate(414 119)">
    <path d="M-24 0L-20-58H-13L-17 0M14 0L12-58H19L22 0M-32-49H32V-44H-32ZM-38-59Q-4-51 39-59L36-53Q0-47-36-53Z" fill="#db3834" stroke="#782445" stroke-width="1"/>
    <path d="M-24-2L-20-53H-18L-21-2M14-3L12-52H14L17-3M-30-48H31V-47H-30M-37-56Q0-50 38-56Q15-49-37-56" fill="#ffb453"/>
    <path d="M-44-66Q0-57 44-66L40-59Q0-52-40-59ZM-25-10H-16V0H-25ZM13-10H23V0H13Z" fill="#272954"/>
    <path d="M-14-42Q0-34 14-42" fill="none" stroke="#ffdf73" stroke-width="2"/>
    <path d="M-8-39L-11-34-8-33-10-29M4-37L1-34 5-32 2-28M10-39L8-35 12-34 10-30" stroke="#fff7de" stroke-width="1.7" fill="none"/>
    <rect x="-4" y="-53" width="8" height="12" fill="#743147" stroke="#ffd067"/><path fill="#f1c172" d="M0-50L2-47 0-44-2-47Z"/>
    <path d="M-36 1L-14-1 10 1 28-1 39 0 19 3-20 2Z" fill="#fff6cf"/>
    </g>`;
  const barco=`<g class="fe-barca"><path d="M99 134L159 130 151 139 114 141Z" fill="#442958"/><path d="M103 135L155 132" stroke="#ffc073" stroke-width="2"/>
    <path d="M131 133V88" stroke="#573452" stroke-width="2.2"/>
    <path d="M134 95L153 90 136 87Z" fill="#e2344f"/>
    <path d="M128 98L128 128Q116 125 102 130Q117 116 128 98M134 104Q145 117 148 126L134 128Z" fill="#fffadd"/>
    <path d="M102 130Q120 118 128 98L128 128Q116 125 102 130M134 107L144 126 134 128" fill="#ffd39a"/>
    <path d="M102 143L159 139 151 144 145 149 157 151 136 153 145 155 125 155 134 150 110 149 141 145Z" fill="#007c9b" opacity=".49"/>
    <path d="M103 141L125 140 159 139 146 143H121Z" fill="#bcfcf2"/></g>`;
  const playa=`<path d="M85 202Q92 181 174 173Q194 146 254 146Q307 142 329 171Q415 181 432 205Z" fill="url(#fe-arena)" stroke="#fffdda" stroke-width="4"/>
    ${serie(21,i=>'<ellipse rx="'+(2+i%3)+'" ry="1" cx="'+(161+i*97%194)+'" cy="'+(181+i*i*35%22)+'" fill="'+(i%2?'#e1aa72':'#ffffd1')+'"/>')}
    <path d="M171 184Q194 159 222 162Q202 164 187 174Q206 167 221 169Q198 169 171 184M323 166Q340 168 345 183Q330 176 323 166Z" fill="#ffeec2"/>
    <path d="M144 160Q158 166 162 166L173 155 170 162 179 164 171 168 166 179 162 172 151 176 157 167" fill="#65c842" stroke="#248660" stroke-width="1"/>
    <path d="M150 185Q166 159 143 152Q163 152 170 159Q177 146 191 151Q172 157 182 172M345 178Q355 156 387 157Q359 161 367 169" fill="#29c3b3"/>
    <path d="M158 182Q168 170 155 158L173 168 166 181" fill="#8dfdec"/>
    ${serie(13,i=>grupo(105+i*81%300,124+i*69%62,.22+(i%4)*.13,brillo))}
    ${[-1,1].map(d=>grupo(d<0?491:21,208,d+' 1',serie(8,i=>pieza('hoja',i*9,-2,.76+(i%4)*.17,i*11-18))+
      pieza('flor',79,-33,.78,12)+pieza('flor',32,-42,1.22,-15)+pieza('flor',55,-10,.7,-9))).join('')}
    ${pieza('flor',157,185,.5)}${pieza('flor',173,173,.41)}${pieza('flor',361,174,.47)}${pieza('flor',374,181,.3)}
    ${serie(6,i=>pieza('hoja',6*i,0,'1.13 -1',i*12-61))}
    ${pieza('flor',21,10,.8,8)}`;
  return paño(defs,cielo+orillas+puerta+barco+playa);
}
function papel(s,d){
  const p=s.pl[s.who||0]?.c?.pj||'neko';
  const orejas=/kappa|ryu|hakuryu|samurai/.test(p)?'M-29-15-45-47-11-26 0-57 12-24 44-48 31-8Z':'M-34-13-34-51-8-26 23-54 31-8Z';
  return '<path fill="#ed8470" d="M0 130 100 15 221 136 324 26 465 164 520 77V208H0Z"/><path fill="#ffe2ac" d="M0 130 100 15 84 100 221 136 324 26 315 102 465 164 520 77V208H0Z"/>'+
    serie(7,i=>grupo(i*80,130+16*Math.sin(i*2),.7+(i%3)*.2,'<path fill="#206e73" d="M-38 17 0-68 32 0 19-3 44 22Z"/><path fill="#6bc99b" d="M-38 17 0-68 0-6 42 22Z"/>'))+
    '<g class="fl-pliegue"><path fill="#ffefc9" d="M-10 193 180 114 335 164 517 93 556 145 304 200 190 148 100 208Z"/><path fill="#ffa758" d="M180 114 304 200 190 148ZM335 164 470 155 517 93Z"/></g>'+
    grupo(236,109,.99,'<path d="M-24 16 17 11 42 69-30 61Z" fill="#d63943"/><path d="'+orejas+'" fill="#542e52"/><path fill="#fff0cb" d="M-39-9-13-30 19-28 41-1 18 30-21 30Z"/><path fill="#edb67c" d="M-39-9 0 12-21 30ZM41-1 0 12 18 30Z"/><path fill="#ffdd8e" d="M-13-30 0 12 19-28Z"/>'+grupo(-15,1,1,ojo)+grupo(15,1,1,ojo)+'<path fill="#44213f" d="M-6 10H6L0 16Z"/>')+
    grupo(449,123,1.5,'<path d="M0-23 15-3 0 20-15-3Z" fill="#85ffc9"/><path fill="#239b9d" d="M0-23 15-3 0 20Z"/>');
}
function noche(){
  return '<circle cx="275" cy="74" r="55" fill="#ffecac"/><path fill="#231937" d="M0 162Q198 93 520 172V208H0Z"/>'+
    serie(9,i=>grupo(13+i*63,20+21*Math.sin(i*.4),.84,'<path stroke="#33173b" stroke-width="4" d="M0-50V0"/><rect x="-11" width="22" height="36" rx="10" fill="#ff6949"/><rect x="-7" y="6" width="14" height="22" rx="6" fill="#ffca62"/>'))+
    '<g class="fl-aire">'+grupo(152,92,1.1,'<path d="M0 8V64L-24 72" stroke="#e99049" stroke-width="14" fill="none"/><path fill="#fa5440" d="M-82 18 0-62 82 18Z"/><path fill="#ae2861" d="M-40 18 0-62 36 18Z"/><circle r="18" fill="#fffade"/>'+grupo(0,0,1.8,ojo)+'<path d="M-38 22Q26 13 16 48Q4 65-4 27Z" fill="#fd8292"/>')+
    grupo(362,101,.97,'<path fill="#fff0c5" d="M-61-62-14-34Q0-39 15-34L61-62 51 9 0 64-51 9Z"/><path d="M-49-44-27-25-43-16ZM49-44 27-25 43-16Z" fill="#ec5637"/>'+[-1,1].map(d=>grupo(0,0,d===1?1:'-1 1','<path d="M9 2 45-14 31 12Z" fill="#be3c49"/><path d="M13 5 35 0 33 8Z" fill="#472040"/>')).join('')+'<path fill="#331532" d="M-10 21H10L0 30Z"/>')+'</g>';
}
G.FZ_ESTAMPA_RELATO=(t,s,d={})=>{
  const prefijo='fe'+(++grabado)+'-';
  const tono=hojas[t],isla=t===7;
  const centro=t===4?noche():t===5?dragon(s,d):t===6?papel(s,d):isla?islote():'';
  const fondo=t===5||isla?'':serie(21,i=>grupo((i*213)%520,(i*37)%170,.35+(i%4)*.17,brillo));
  return '<div class="fl-arte'+(isla?' fe-isla':'')+'" style="--fl:'+tono+'"><svg viewBox="0 0 520 200" aria-hidden="true">'+
    fondo+centro.replace(/(#|id=")fe-/g,'$1'+prefijo)+
    '</svg>'+(isla?G.FZ_CUENTOS.retrato(d.e.tipo):'')+'</div>';
};
})(K.games);
