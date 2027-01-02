  const mapScreen = () => {
    if(test)return startGame();
    try{K.hush&&K.hush();}catch(_){}
    st3&&st3.dispose();st3=null;
    const tr=(a,b)=>window.KFJ?.en?b:a;
    const fichas={
      sensoji:['Sensō-ji',tr('Tokio','Tokyo'),'Asakusa',tr('¡Sube al jinrikisha! El conductor te lleva por Asakusa.','Hop on a rickshaw for a ride through Asakusa.')],
      chureito:[tr('Monte Fuji','Mount Fuji'),'Arakurayama','Chūreitō',tr('Mira la cima del Fuji. El tiempo cambia el valor de las casillas.','Watch the summit. The weather changes the value of spaces.')],
      katsuoji:['Katsuō-ji','Osaka','Minoh',tr('Busca los seis sellos y completa tu daruma antes que nadie.','Find the six stamps and be the first to complete your daruma.')],
      kinkakuji:['Kinkaku-ji',tr('Kioto','Kyoto'),tr('Pabellón Dorado','Golden Pavilion'),tr('Sigue a las carpas doradas. El lago guarda un secreto.','Follow the golden koi. The lake holds a secret.')],
      ginkakuji:['Ginkaku-ji',tr('Kioto','Kyoto'),tr('Pabellón Plateado','Silver Pavilion'),tr('Explora los senderos entre jardines de musgo y arena plateada.','Find your way through moss gardens and silver sand.')],
      yasaka:['Namba Yasaka','Osaka','Namba',tr('Atrévete a pasar bajo la mirada del gran león.','Dare to pass beneath the gaze of the giant lion.')],
      nara:['Nara','Nara','Tōdai-ji',tr('Guarda una galleta para los ciervos que encuentres por el camino.','Save a cracker for the deer you meet along the way.')],
      kasuga:['Kasuga',tr('Nara de noche','Nara at night'),'Kasuga Taisha',tr('Tres mil linternas iluminan el camino al santuario.','Three thousand lanterns light the way to the shrine.')],
      shibuya:['Shibuya',tr('Tokio','Tokyo'),tr('El gran cruce','Scramble Crossing'),tr('Vigila los semáforos para encontrar atajos entre los neones.','Watch the traffic lights to find shortcuts among the neon signs.')],
      zojoji:['Zōjō-ji',tr('Tokio','Tokyo'),tr('Jardín de los jizō','Jizō garden'),tr('Recorre el jardín a los pies de la torre de Tokio.','Explore the garden at the foot of Tokyo Tower.')],
      kabuki:['Kabuki',tr('Tokio','Tokyo'),'Ginza',tr('Se abre el telón. ¡Es tu turno de pisar el escenario!','The curtain rises. Take your place on stage!')]
    };
    const mundos=G.FZ_BOARDS,lista=mundos.map((b,k)=>{
      const cerrado=boardLock(k),sombra=cerrado&&isSec(b);
      const [nombre,lugar,zona,nota]=sombra?['???',tr('Destino secreto','Secret destination'),'','']:
        fichas[b.id]||[b.n,b.city,b.kanji,b.d];
      const foto=sombra?'':cerrado?mapImg(k).replace(/\.webp$/,'.gris.png'):mapImg(k);
      return {nombre,lugar,zona,nota,foto,cerrado,sombra};
    });
    const numero=n=>String(n+1).padStart(2,'0');
    const cuantos=lista.filter(x=>!x.cerrado).length;
    const luna='<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="#34234a"/>'+
      '<circle cx="209" cy="76" r="56" fill="#a28baa"/><path d="M0 90L36 75 96 107 120 94 163 118 223 92 243 100 320 62V180H0Z" fill="#594369"/>'+
      '<path fill="#15162d" d="M0 148L75 128 131 140 174 133 207 127 256 134 320 113V180H0Z M146 56Q215 69 283 56L272 69H156Z M156 77H273V84H156Z M173 65H184L181 138H168Z M244 65H255L260 141H247Z M211 65H219V81H211Z"/>'+
      '<path fill="#fce4ac" d="M74 41L77 51 86 54 77 57 74 68 71 57 62 54 71 51Z M115 20L117 26 124 28 117 30 115 37 113 30 106 28 113 26Z"/></svg>';
    const escena=m=>m.sombra?luna:'<div class="vtFoto" style="background-image:url('+m.foto+')"></div>';
    const sello='<svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="27" fill="#f14b42"/><path d="M5 13Q28 19 51 13L47 19H9Z M11 24H45V28H11Z M17 17H21L20 43H15Z M35 17H39L41 43H36Z M26 18H30V26H26Z" fill="#fff1cb"/></svg>';
    const botones=lista.map((m,k)=>'<button data-b="'+k+'" class="fz-el-th vtCarta '+(k===bi?'on ':'')+(m.cerrado?'vtCerrada':'')+
      '" style="left:'+(k%3*205)+'px;top:'+Math.floor(k/3)*123+'px">'+escena(m)+
      '<strong>'+(m.cerrado?LOCK:numero(k))+'</strong><b>'+esc(m.nombre)+'</b></button>').join('');
    ov.innerHTML='<div class="fz-el vtViaje"><div class="vtMarca">'+sello+'</div><h2>'+tr('Elige el tablero','Choose a board')+
      '</h2><div class="vtPasos">'+tr('Jugadores','Players')+'　 /　 <b>'+tr('Tablero','Board')+'</b>　 /　 '+tr('Partida','Game')+'</div>'+
      '<div class="vtPostal"></div><div class="vtAlbum">'+botones+
      '<div class="vtCuenta"><b>'+cuantos+' / '+lista.length+'</b>'+tr('Abiertos','Unlocked')+'</div></div>'+
      '<button id="bk" class="fz-el-bk">'+CHEV(0)+'</button><button class="fz-el-go" id="go"></button></div>';
    const postal=$('.vtPostal',ov),seguir=$('#go',ov);
    function ver(){
      const m=lista[bi];
      postal.innerHTML='<div class="vtVentana">'+escena(m)+'</div><div class="vtCodigo">'+numero(bi)+'</div>'+
        '<div class="vtPie"><small>'+esc(m.lugar)+(m.zona?'　·　'+esc(m.zona):'')+'</small>'+
        '<h3>'+esc(m.sombra?tr('Por descubrir','Undiscovered'):m.nombre)+'</h3><p>'+
        esc(m.sombra?tr('Sigue viajando por Japón para revelar este destino.','Keep exploring Japan to reveal this destination.'):m.nota)+'</p></div>';
      seguir.disabled=m.cerrado;
      seguir.innerHTML=m.cerrado?LOCK+'<b>'+esc(m.sombra?m.lugar:tr('Completa ','Finish ')+lista[rutaTV.siguiente].nombre)+'</b>':
        '<b>'+(mundos[bi].id==='katsuoji'?tr('Carrera Daruma','Daruma race'):tr('Elegir rondas','Choose rounds'))+'</b>'+CHEV(1);
    }
    ver();
    $('#bk',ov).onclick=()=>{ks('back');wipe(()=>charScreen(),'人');};
    $$('[data-b]',ov).forEach(b=>b.onclick=()=>{
      const k=+b.dataset.b;
      if(k===bi)return;
      bi=k;$$('.fz-el-th',ov).forEach(x=>x.classList.toggle('on',x===b));
      if(boardLock(k))tone(220,0,.12,'triangle',.05,180);else ks('move');
      ver();
    });
    seguir.onclick=()=>{if(!boardLock(bi)){ks('select');wipe(()=>roundScreen(),'回');}};
  };
