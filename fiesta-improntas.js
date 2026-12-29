// Improntas de viaje de Fiesta. Dibujos originales en dos tintas de bermellón.
// La superficie interior queda transparente para que asomen las fibras del libro.
(() => {
'use strict';
const G=K.games;
const pigmento='#b82919',laca='#d6331b';
const p=(d,c=pigmento)=>'<path fill-rule="evenodd" fill="'+c+'" d="'+d+'"/>';
const r=(d,w=3,c=pigmento)=>'<path fill="none" stroke="'+c+'" stroke-width="'+w+'" d="'+d+'"/>';
const o=(x,y,a,b=a,c=pigmento)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'"/>';
const repetir=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const girar=(a,d,x=80,y=80)=>'<g transform="rotate('+a+' '+x+' '+y+')">'+d+'</g>';
const espejo=d=>d+'<g transform="translate(160) scale(-1 1)">'+d+'</g>';
const poner=(x,y,k,d)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+d+'</g>';
const texto=(t,x,y,k,c=pigmento)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-weight="900" font-size="'+k+'" fill="'+c+'">'+t+'</text>';
const arce=(x,y,k,a)=>poner(x,y,k,girar(a,p('M0 16 -1 6 -12 9 -7 3 -17 -2 -6 -3 -11 -13 -3 -8 0 -20 3 -8 11 -13 6 -3 17 -2 7 3 12 9 1 6 1 16Z',laca),0,0));
const flor=(x,y,k)=>poner(x,y,k,repetir(5,i=>girar(i*72,p('M0 -2Q-8 -7 -4 -13L0 -10 4 -13Q8 -7 0 -2Z',laca),0,0))+o(0,0,2));
const nubes=(x,y,k)=>poner(x,y,k,p('M-23 0Q-14 -1 -13 -3Q-10 -9 -5 -6Q2 -18 8 -7Q13 -7 13 -3Q27 -2 27 0ZM-9 3H18Q13 6 -9 5Z',laca));
const olas=(x,y,k)=>poner(x,y,k,r('M-42 0Q-32 5 -22 0T-2 0T18 0T38 0M-30 6Q-20 11 -10 6T10 6T30 6',2.6,laca));
// Una orla diferente por lugar. El segundo trazo queda descentrado como al estampar.
function marco(tipo){
  const poligono=(n,R,r,ang=0)=>{
    const px=v=>Math.round(v*10)/10;
    return 'M'+Array.from({length:n},(_,i)=>{
      const a=(i+ang)*Math.PI*2/n,d=i%2?r:R;
      return px(80+Math.sin(a)*d)+' '+px(80-Math.cos(a)*d);
    }).join('L')+'Z';
  };
  const a=[
    'M80 7C124 7 153 41 153 80S120 153 80 153S7 123 7 80S37 7 80 7Z',
    'M80 6Q115 6 121 22Q149 24 150 52L150 106Q149 135 121 138Q114 154 80 154Q46 154 39 138Q11 135 10 106V52Q11 24 39 22Q45 6 80 6Z',
    'M80 6Q133 7 148 67Q168 151 80 151Q-8 151 12 67Q27 7 80 6Z',
    poligono(8,77,77,.5),
    'M80 6Q103 4 115 18Q152 21 149 58Q160 80 149 102Q152 139 115 142Q103 156 80 154Q57 156 45 142Q8 139 11 102Q0 80 11 58Q8 21 45 18Q57 4 80 6Z',
    'M30 10H130Q151 9 150 29V131Q151 151 130 150H30Q10 151 10 131V29Q10 9 30 10Z',
    poligono(24,74,69),
    poligono(12,74,74,.5),
    'M80 6Q102 6 110 17Q146 9 145 51Q162 78 145 109Q146 151 110 143Q102 154 80 154Q58 154 50 143Q14 151 15 109Q-2 78 15 51Q14 9 50 17Q58 6 80 6Z',
    'M80 7L143 27Q149 29 149 38V122Q149 131 143 133L80 153L17 133Q11 131 11 122V38Q11 29 17 27Z',
    'M80 8Q117 9 132 23L150 46V114L132 137Q117 151 80 152Q43 151 28 137L10 114V46L28 23Q43 9 80 8Z'
  ][tipo];
  const doble=r(a,5.3)+poner(6.4,6.8,.92,r(a,2.4,laca));
  // Pequeños bordes secos, sin filtros de mapa de bits ni máscaras con id compartido.
  const fibra='<path d="'+a+'" fill="none" stroke="'+laca+'" stroke-dasharray="7 13 19 5 1 7 5 11 1 4" stroke-width="1.2"/>';
  return doble+poner(-2,-2,1.025,fibra);
}
const dibujos={
  // La gran linterna del Kaminarimon, con pliegues y borlas.
  sensoji:()=>espejo(p('M38 43Q22 52 28 79Q32 94 50 97L57 92Q36 89 34 75Q26 57 46 43Z',laca)+
    r('M32 53L43 51M29 61L41 60M30 69L40 69M32 78L42 79M36 86L46 86',2.4,laca)+o(40,37,3))+
    p('M60 26H100V34L93 36H67L60 34ZM59 91H101L96 99H84L80 104L76 99H64Z')+
    p('M56 37Q37 52 47 78L56 89H104Q131 63 104 37ZM65 39H95V87H65Z')+
    espejo(r('M51 45L62 45M47 53H62M45 61H62M46 69H62M49 77H62M55 84H62',2,laca))+
    texto('雷',80,61,24)+texto('門',80,84,23),
  // La ladera del Fuji se pierde tras los cinco aleros de Chūreito.
  chureito:()=>o(59,42,14,14,laca)+nubes(95,43,.75)+
    p('M20 81Q42 73 60 53H74Q81 64 91 69L87 74L70 62L72 70L63 65L47 77L56 64L41 77L21 85ZM25 90L50 82L63 73L75 84L88 86V92Q49 88 25 96Z')+
    r('M104 27V43',3)+o(104,31,3)+
    repetir(5,i=>poner(104,42+i*11,.72+i*.08,p('M0 -4Q-10 6 -27 5Q-23 12 -13 10V13H13V10Q22 12 27 5Q9 6 0 -4ZM-8 8H-5V12H-8ZM5 8H8V12H5Z')))+
    flor(46,100,.63)+flor(64,97,.45),
  // Daruma de la victoria con barba de tortuga y cejas de grulla.
  katsuoji:()=>p('M25 98Q19 81 34 58Q39 20 80 20Q121 20 126 58Q141 81 135 98Q80 113 25 98ZM40 62Q39 32 80 31Q121 32 120 62Q119 87 80 86Q41 87 40 62ZM60 84V104H100V84Z')+
    espejo(p('M43 55Q43 37 72 39L76 48Q64 42 58 47L72 48Q57 49 43 55ZM43 63Q55 72 73 64Q60 77 41 66ZM63 78L73 70L80 72L76 75L68 84ZM30 74L47 94L34 92ZM46 84L56 100L54 82Z',laca)+o(61,57,7))+
    texto('勝',80,104,21),
  // El fénix y los tres pisos se duplican en el agua.
  kinkakuji:()=>p('M81 32Q58 30 61 18L71 24L68 18Q77 21 80 27Q88 20 97 19L89 26L98 24Q94 31 81 32Z')+
    repetir(3,j=>poner(80,37+17*j,.63+j*.17,p('M-17 -4H17Q34 8 55 4Q52 11 38 12H-38Q-52 11 -55 4Q-38 8 -17 -4Z')+
      r('M-35 13V22H35V13M-24 14V21M-6 14V21M6 14V21M24 14V21M-41 18H41',3)))+
    olas(80,97,1.18)+nubes(40,46,.51)+nubes(116,39,.43),
  // La luna se eleva sobre el kōgetsudai, entre surcos de arena.
  ginkakuji:()=>o(101,42,19,19,laca)+
    p('M31 46Q40 46 52 34Q61 44 75 45L68 51H37ZM28 57Q36 58 40 54H65L72 58H76L71 63H32Z')+
    r('M40 50V57M46 50V56M56 50V56M64 50V57M36 63V77M44 63V76M50 63V76M61 63V72M68 63V67',3.2)+
    nubes(52,31,.41)+p('M54 92L75 64L106 64L130 91Q92 99 54 92ZM67 88L78 70L91 70L76 88ZM79 89L95 70L100 70L85 89Z')+
    r('M27 80Q28 75 54 76M31 87Q33 82 53 82M34 92Q42 89 48 89M41 96Q68 104 121 99M51 103Q69 108 114 105',2.5)+
    nubes(117,58,.56),
  // Facciones del león de Namba. Los huecos del gesto son el propio papel.
  yasaka:()=>espejo(p('M80 27Q55 14 40 30Q27 40 42 50Q57 54 58 40Q52 33 45 40Q47 27 60 35L80 50ZM25 24L23 63L38 54Q24 41 34 34ZM79 53L42 44L38 58Q62 49 73 66ZM51 68Q30 72 32 88Q24 82 22 63Q26 58 36 59ZM50 73Q32 80 45 96L52 103L52 88L63 93L68 101L80 92V78L67 84ZM52 79L65 85L58 90Z')+
    o(58,61,7)+o(69,72,6,4)+r('M42 60Q48 73 62 69',3)+flor(32,99,.57))+
    p('M70 68L80 61L90 68L80 80ZM62 100Q80 88 98 100L80 106Z',laca),
  // Tōdai-ji, ciervo que escucha bajo los arces.
  nara:()=>espejo(r('M75 57Q61 51 56 30M58 38Q48 39 42 28M64 46Q49 49 39 41M57 34L61 23',4)+
    p('M58 70Q36 69 34 52Q49 51 61 59ZM42 56L56 66L54 60Z')+arce(36,81,.65,-22))+
    p('M56 62Q62 50 80 50Q98 50 104 62Q105 72 94 80L91 92Q80 111 69 92L66 80Q55 72 56 62ZM61 64Q61 74 73 75Q73 65 61 64ZM99 64Q99 74 87 75Q87 65 99 64ZM70 89Q72 99 80 99Q88 99 90 89Q80 83 70 89Z')+
    o(80,90,5,3)+flor(80,34,.63),
  // Hachikō espera junto a los paneles iluminados y al cruce en diagonal.
  shibuya:()=>espejo(p('M24 73V54L31 50V39H41V77H24ZM27 63H38V66H27ZM27 70H38V73H27ZM44 69V32H50V26H55V47L50 67Z',laca)+
    r('M28 82L54 75M33 90L57 81M41 97L61 87M52 102L65 92',4))+
    p('M59 100L67 73Q54 65 56 50L57 27L72 41Q80 38 88 41L104 27V50Q106 66 93 73L101 100L81 104ZM62 40L63 49L68 45ZM98 40L97 49L92 45ZM62 56Q65 50 71 53L75 61Q67 62 62 56ZM98 56Q95 50 89 53L85 61Q93 62 98 56ZM67 65Q80 55 93 65L80 76ZM71 79L80 100L89 79L80 86Z')+
    o(80,65,5,3)+flor(80,26,.55),
  // Linterna de bronce del Kasuga Taisha y racimos de glicina.
  kasuga:()=>espejo(r('M43 30Q46 51 32 75',2.6)+
    repetir(5,i=>poner(43-i*2.3,40+i*10,1-i*.11,o(-6,-2,4,7,laca)+o(4,3,4,7,laca)))+o(32,91,3,5))+
    r('M80 21V34',4)+o(80,35,6)+p('M79 33Q65 49 42 49Q49 57 61 57L57 86H52L54 92L71 94L80 104L89 94L106 92L108 86H103L99 57Q111 57 118 49Q95 49 79 33ZM69 58H91L94 84H66Z')+
    flor(80,72,.78),
  // Torre de Tokio entre dos jizō con babero.
  zojoji:()=>r('M80 24V41M72 41H88M74 52H86M67 63H93',3.4)+
    espejo(r('M77 41Q75 71 60 99M63 64H80M64 95Q71 84 80 85M69 81L80 72L72 63',3.7)+
    p('M26 98Q25 81 34 73Q22 64 30 49Q38 37 50 44Q66 56 53 72Q60 78 57 98ZM31 58Q33 48 44 48Q52 49 53 59Q51 69 42 69Q33 69 31 58ZM33 74H51L42 84Z',laca)+
    r('M35 58L39 59M45 59L49 58',2.1))+o(80,32,4),
  // Ōtorii de Itsukushima con las patas auxiliares bajo la marea.
  miyajima:()=>o(99,36,15,15,laca)+nubes(58,34,.73)+
    p('M24 40Q80 52 136 40L132 48Q80 58 28 48ZM35 52H125L121 58H39ZM32 64H128L124 69H36Z')+p('M75 54H85V70H75Z')+
    espejo(p('M52 54H61L58 93H46ZM43 75H49L43 88H38ZM64 75H68L73 90H67Z'))+
    olas(80,95,1.26)
};
const nombres={sensoji:'浅草寺',chureito:'浅間神社',katsuoji:'勝尾寺',kinkakuji:'金閣寺',ginkakuji:'銀閣寺',yasaka:'難波八阪神社',nara:'東大寺',shibuya:'渋谷',kasuga:'春日大社',zojoji:'増上寺',miyajima:'厳島神社'};
const claves=Object.keys(nombres),cache=new Map();
G.FZ_IMPRONTA=B=>{
  const clave=typeof B==='string'?B:B?.id;
  const id=claves.includes(clave)?clave:claves.find(k=>nombres[k]===B?.kanji);
  if(!id)return '';
  if(cache.has(id))return cache.get(id);
  const t=nombres[id],letra=t.length===6?17:t.length===4?21:24;
  const angular=id==='nara'||id==='kinkakuji';
  const adorno=t.length<=3?espejo(flor(t.length===2?42:angular?38:35,angular?116:121,angular?.41:.51)):'';
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="100%" height="100%" lang="ja" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round" style="font-family:YuMincho,\'Hiragino Mincho ProN\',\'Noto Serif CJK JP\',serif">'+
    marco(claves.indexOf(id))+dibujos[id]()+adorno+texto(t,80,121+letra*.37,letra)+'</svg>';
  cache.set(id,svg);return svg;
};
})();
