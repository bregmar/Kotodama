// Fiesta · Variantes que conservan los mandos y el reparto de premios.
// El selector se guarda en la partida. La práctica usa la misma edición.
(() => {
  'use strict';
  const G = K.games = K.games || {};
  const datos = {
    'g:arbol': ["Nido de bambú", "bambu", "Dos saltos limpios dan un seguro de caída.", "Si ves Seguro puedes probar un salto arriesgado."],
    'g:bola': ["Burbuja fugaz", "brisa", "Aparecen más burbujas, pero su poder dura solo cuatro segundos.", "Después de atrapar una burbuja, actúa enseguida."],
    'g:buda': ["El despertar", "luna", "El Buda alterna siestas largas y parpadeos cortos.", "Tras un descanso largo, corre un poco y prepara el freno."],
    'g:campana': ["Eco del valle", "luna", "Tras cada gong cambia el ritmo entre rápido y lento.", "Después de un gong espera a ver cómo se mueve el aro."],
    'g:carritos': ["Camino de lluvia", "lluvia", "El barro está al pie de las rampas. Sáltalo con velocidad.", "Acelera antes de cada rampa. El turbo al aterrizar ayuda a salir del barro."],
    'g:cucharon': ["Fuente traviesa", "brisa", "Los letreros cambian de sitio desde el primer acierto.", "Espera a que se pose el letrero de tu color."],
    'g:daruma': ["Soplo del dragón", "arce", "La válvula dorada multiplica por tres el siguiente toque.", "No pares cuando aparezca ¡Aire! El siguiente toque vale tres."],
    'g:farolhumo': ["Vapor de invierno", "nieve", "El humo sigue subiendo más tiempo al soltar.", "Deja más espacio a la línea dorada antes de soltar."],
    'g:gomi': ["Limpieza del río", "bambu", "Cada tercer acierto seguido vale dos puntos.", "Conserva la racha. Si una pieza regresa, la tapa te guía."],
    'g:hanabi': ["Salvas gemelas", "luna", "Tras los tres primeros fuegos, salen en parejas.", "Busca tu figura en los dos lados. Solo una por pareja puede ser tuya."],
    'g:incienso': ["Vendaval", "brisa", "El humo cambia antes de dirección y acelera en la segunda mitad.", "Ve un paso por delante de la nube."],
    'g:kane': ["Seis ecos", "sakura", "Cada perfecto seguido duplica el premio de racha.", "Acierta el centro dos veces seguidas para ganar 50 puntos extra."],
    'g:kasa': ["Sombreros a contratiempo", "sakura", "El sombrero acelera un giro y frena el siguiente.", "Mira la trayectoria y no el ritmo. Los giros cortos pueden engañarte."],
    'g:kendama': ["Copa de otoño", "arce", "El péndulo va más rápido en la copa grande y más lento en la punta.", "Usa los puntos de caída. El ritmo cambia al cambiar de copa."],
    'g:kusudama': ["Mecha corta", "arce", "La bola se abre antes, entre cuatro y siete segundos.", "Prepárate al recibirla. No dejes el pase para la última chispa."],
    'g:linternas': ["Lluvia de oro", "lluvia", "Caen el doble de faroles dorados, pero también más nubes de lluvia.", "Un farol dorado seca la ropa y te devuelve la velocidad."],
    'g:matcha': ["Té del deshielo", "nieve", "El agua corre más rápido. La cuchara se mueve más despacio.", "Vigila la línea del agua. Para el polvo espera al centro de la taza."],
    'g:memoria': ["Parejas de luciérnagas", "luna", "Cada tercer destello repite el anterior.", "Agrupa los destellos de tres en tres. Toca dos veces el último color."],
    'g:nubes': ["Coraza de hielo", "nieve", "Con tres rayos, la próxima tormenta tampoco quita puntos.", "Busca los tres rayos antes de arriesgarte a cruzar una tormenta."],
    'g:ojos': ["Pincel de bambú", "bambu", "La punta ancha cubre más ojo y exige cuidado en el borde.", "Empieza por el centro y sigue la señal de margen."],
    'g:omikuji': ["Suerte compartida", "sakura", "El premio doble sigue abierto un cuarto de segundo tras el primer acierto.", "Tienes tiempo para mirar al gato. Evita adivinar antes de que salga."],
    'g:onsen': ["Fuente polar", "nieve", "El agua tarda en calentar y hierve antes en cada ronda.", "Escucha los tres avisos. En el último baño van más juntos."],
    'g:pachinko': ["Dos lunas", "luna", "Hay dos huecos de diez puntos, uno a cada lado del centro.", "Busca las dos ranuras doradas. El hueco central solo vale un punto."],
    'g:pesca': ["Estanque de lluvia", "lluvia", "Cada koi amaga dos veces antes de picar.", "Las dos primeras ondas engañan. Espera el letrero de picada."],
    'g:sensu': ["Pliegues de seda", "sakura", "Después del primer abanico, dobla dos veces seguidas hacia el mismo lado.", "Lee las flechas por parejas. La siguiente pareja puede repetir el mismo lado."],
    'g:somen': ["Rápidos de verano", "brisa", "Cada cinco piezas llega una pausa para respirar. En cada tanda vuelve a acelerar.", "Aprovecha la pausa para volver al centro. Tienes tiempo de corregir antes del rombo."],
    'g:taiko': ["Pulso de verano", "arce", "El tambor cambia de patrón. Los redobles llegan por parejas.", "Cuenta dos golpes y espera. Al final encadena tres redobles."],
    'g:tako': ["Viento cruzado", "brisa", "La ráfaga empuja con más fuerza y cambia de lado más despacio.", "Corrige con toques cortos antes de llegar al borde de la franja."],
    'g:taru': ["Barriles de cosecha", "arce", "Hay más barriles grandes y menos parejas pequeñas.", "Con los grandes, despega un poco antes para pasar por encima."],
    'g:temizu': ["Tres manantiales", "lluvia", "El agua va más deprisa en la segunda fuente y más lenta en la última.", "En la segunda mano, prepara el toque antes de ver el verde."],
    'g:toriicielo': ["La cuarta puerta", "sakura", "Uno de cada cuatro arcos es dorado.", "Tras tres arcos, prepárate para variar la altura y busca el oro."],
    'g:yukidaruma': ["Jardín de cristal", "nieve", "Ahora hay un cristal de hielo por cada tres montones de nieve.", "Busca el azul. Dos cristales valen lo mismo que cuatro montones."],
    'g:yukigassen': ["Nieve flotante", "nieve", "Las bolas tardan más en llegar. Puedes esquivarlas más tarde.", "Espera un instante antes de agacharte para que la bola pase por encima."],
    'g:zabuton': ["Última nota", "luna", "La música dura menos a medida que quedan menos cojines.", "El último descanso es muy corto. Anticipa el camino hasta el centro."],
    'g:zen': ["Rastrillo largo", "bambu", "El rastrillo llega más lejos cuando corres.", "Toma velocidad antes de girar para barrer también la casilla de delante."],
    'd:cuerda': ["Tirón de medianoche", "luna", "Cada toque vale dos tirones en los últimos tres segundos.", "Reserva energía para cuando aparezca el aviso de tirón doble."],
    'd:hane': ["Pluma viajera", "brisa", "Cada cuarto intercambio levanta el volante y da más tiempo para golpear.", "Espera el aro. Aunque tomes ritmo, cada cuarto vuelo es más largo."],
    'd:hata': ["Banderas traviesas", "sakura", "Desde la tercera ronda hay más amagos y algunos vienen de dos en dos.", "Los pies de Tanuki pueden moverse. Espera la bandera y su destello."],
    'd:karuta': ["Cartas de invierno", "nieve", "La nieve apaga dos cartas falsas al cabo de dos segundos.", "Si dudas, espera a que solo queden dos cartas brillantes."],
    'd:kaze': ["Viento de regreso", "brisa", "Las flechas giran y vuelven por el mismo camino.", "Haz primero la ida. Vuelve en orden inverso hasta la flecha inicial."],
    'd:kendo': ["Espada del arce", "arce", "Cada intercambio con punto en juego incluye un amago.", "Si el rival levanta la espada, sigue esperando la señal de ataque."],
    'd:koma': ["Estanque helado", "nieve", "Los trompos resbalan más y el plato atrae menos al centro.", "Corrige antes de alcanzar el borde. El contragiro cuesta energía."],
    'd:mame': ["Ventanas gemelas", "arce", "Pasados cinco segundos aparecen más parejas de máscaras.", "Revisa ambas ventanas antes de lanzar. Las dos pueden dar puntos."],
    'd:maneki': ["Cortinas de lluvia", "lluvia", "Las cortinas suben y bajan al mismo compás.", "Cuando empiece la lluvia mira las filas juntas. Al final se despejan."],
    'd:mochi': ["Manos de invierno", "nieve", "Tanuki alterna un amasado largo con otro corto.", "El aro se cierra a dos velocidades. Espera a que retire las manos."],
    'd:oni': ["Caza de luciérnagas", "luna", "El perseguidor acelera cada seis segundos y vuelve a su paso normal.", "Aprovecha la ráfaga para acortar por dentro de los árboles."],
    'd:otoshi': ["Golpe de bambú", "bambu", "Los pisos pares son rápidos y los impares más lentos.", "Lee el verde de cada pieza. El último piso vuelve a darte tiempo."],
    'd:sushi': ["Hora punta", "arce", "La cinta trae los pedidos más rápido.", "Mira el plato siguiente mientras el actual cruza el aro dorado."],
    'd:tronco': ["Ráfagas del valle", "brisa", "El viento alterna de lado en cada ráfaga.", "La primera flecha anuncia el lado inicial. Luego cambia al contrario."],
    'd:zen': ["Reloj de luna", "luna", "Cuenta cinco, nueve y once segundos en los tres desafíos.", "Recuerda la meta de esta ronda y sigue contando al mismo paso."],
    'e:kanabo': ["Mazo de los truenos", "lluvia", "El gigante alterna golpe lento y golpe rápido.", "Mira la onda. El segundo golpe cae antes."],
    'e:kemari': ["Balón de primavera", "sakura", "Cada pase dorado perfecto vale cuatro puntos.", "La cuarta devolución de la racha se ilumina. Espera al centro del aro."],
    'e:mamoru': ["Vendaval de ofrendas", "brisa", "Los sacos viajan más rápido y el abanico se recarga antes.", "Ataca por los lados. Si defiendes, devuelve varias bolsas a la vez."],
    'e:mikoshi': ["Marcha de los arces", "arce", "Cuatro pasos seguidos dan el doble de impulso.", "La velocidad extra llega al cuarto paso solo si alternan sin equivocarse."],
    'e:ninja': ["Castillo de luna", "luna", "Destello y humo se recargan más rápido.", "Vigila tu aro. El humo no protege del destello."],
    'e:taue': ["Flor de loto", "bambu", "La flor de agua recarga la siembra tres veces más rápido.", "Alterna entre las pozas y los campos del rival."],
    's:bandeja': ["Pasarela del viento", "brisa", "Las ráfagas se alternan y llegan más seguidas.", "Cuando cese el viento prepara el pulgar contrario."],
    's:bonsai': ["Jardín de lluvia", "lluvia", "Tras tres cortes verdes, el siguiente brote dura más de lo normal.", "Busca el brote que está a punto de cerrar su aro."],
    's:grulla': ["Alas de ciruelo", "sakura", "La segunda mitad de cada serie se muestra más despacio.", "Aprende el inicio de la serie y luego mira cómo termina."],
    's:kakigori': ["Nieve de seda", "nieve", "El hielo frío avanza a la mitad de velocidad.", "Dos capas exactas te dan tiempo para ajustar la siguiente."],
    's:kingyo': ["Remanso de abril", "sakura", "Los peces nadan más despacio al acercarse a la red.", "Pulsa al cruzar el aro. Vigila también los peces del fondo."],
    's:mochimaki': ["Pétalos de arroz", "sakura", "Al final caen tandas rápidas de mochis.", "Vuelve al centro tras cada tanda para cubrir los dos lados."],
    's:omikuji': ["Oráculo de invierno", "nieve", "Los últimos tres cajones te dan un segundo más.", "Usa ese segundo para comparar los signos más parecidos."],
    's:shateki': ["Puntería lunar", "luna", "El tiempo casi se para en el centro del premio.", "Espera a que la mira se frene antes de disparar."],
    's:shodo': ["Tinta de bambú", "bambu", "Cada kanji permite repasar dos trazos difíciles.", "Si se borra una línea, vuelve al punto rojo para repetirla."],
    's:suzu': ["Eco del bosque", "bambu", "La zona verde vuelve a crecer cada tres campanadas.", "Después de la tercera campanada toma aire y vuelve a seguir la aguja."],
    's:takoyaki': ["Asador de media luna", "luna", "Las cuatro esquinas de la plancha se calientan más despacio.", "Busca primero las del centro y luego las esquinas."],
    's:temizu': ["Rito del arce", "arce", "El segundo ritual es el más rápido. El último vuelve a la calma.", "Tras lavarte la boca prepárate para el cambio de ritmo."],
    's:toro': ["Canal del deshielo", "nieve", "La corriente acelera después de los primeros cinco segundos.", "Mira la próxima puerta mientras atraviesas la anterior."],
    's:yabusame': ["Arquero del ocaso", "arce", "Las últimas dianas entran antes en cámara lenta.", "Sigue el borde azul y dispara al ponerse verde."]
  };

  // Luz de recorte, cielo, luz del sol y una silueta vectorial original.
  // Una hoja de primer plano ocupa unos 20 px. Sin texturas ni luces extra.
  const paleta = {
    sakura: ['#ffc1da','#e478ac','#ffdaac',
      '<path d="M3 19Q0 8 11 2l1 5 5-4Q24 16 3 19" fill="#ffe1ee"/><path d="M3 19Q7 16 16 10L12 17z" fill="#ff719d"/>'],
    arce: ['#ffce75','#c6775b','#ffaf62',
      '<path fill="#ff812d" d="M10 20l-3-4-6-1 4-3-4-5 7 2 2-8 3 7 6-4-1 7 5-1-6 6-4 1z"/><path d="M9 23l4-13m-2 6-5-5m6 4 6-5" stroke="#ffeb88" stroke-width="1.3" fill="none"/>'],
    bambu: ['#ccffad','#2c8a70','#fff183',
      '<path fill="#aee44c" d="M1 20Q8 1 23 4 13 17 1 20"/><path fill="#faffac" d="M1 20Q13 6 23 4Q12 4 1 20"/>'],
    nieve: ['#cbfaff','#77b2df','#b1dafa',
      '<g stroke="#efffff" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M3 7l18 10M3 17l18-10"/></g><circle cx="12" cy="12" r="4" fill="white"/>'],
    luna: ['#ffde90','#343688','#ffc478',
      '<circle cx="12" cy="12" r="11" fill="#ffae41" opacity=".28"/><circle cx="12" cy="12" r="6" fill="#ffdf54" opacity=".55"/><circle cx="12" cy="12" r="3" fill="#ffffcc"/>'],
    lluvia: ['#abf5ff','#4775b7','#b8d7ff',
      '<path d="M9 23Q4 23 17 0Q12 22 9 23" fill="#e4faff"/><path d="M14 21l6-14-4 12z" fill="white"/>'],
    brisa: ['#a2ffea','#2896a7','#fff7bc',
      '<path fill="#e5fff3" d="M0 17Q18 6 20 11Q21 15 17 13Q24 13 22 10Q18 4 0 17M3 19l16-5Q9 14 3 19"/>']
  };
  const fichas = {};
  for (const [id, [nombre, clima, regla, pista]] of Object.entries(datos)) {
    fichas[id] = { nombre, clima, regla, pista, luz:paleta[clima][0] };
  }

  function vestir(st, tablero, M) {
    const ficha = fichas[st.edicion];
    if (!ficha || ficha !== G.FZ_ESTACION?.actual(M) || !st.host) return;
    const { clima } = ficha, [luz,cielo,sol,forma] = paleta[clima];
    const velada = clima === 'luna', lluvia = clima === 'lluvia', viento = clima === 'brisa';
    const capa = document.createElement('div');
    capa.className = 'fz-clima';
    capa.setAttribute('aria-hidden','true');
    capa.style.cssText = 'position:absolute;inset:0;overflow:hidden;pointer-events:none;' +
      'background:radial-gradient(ellipse at 15% 0%,' + luz + '44,transparent 48%),' +
      'linear-gradient(' + cielo + (velada ? 'b8' : '74') + ',transparent 38%),' +
      'radial-gradient(ellipse at 50% 43%,transparent 53%,' + cielo + '59)';
    let hojas = '';
    const quieto = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const n = quieto ? 0 : st.rescate ? 4 : st.movil ? 11 : 16;
    for (let i=0; i<n; i++) {
      // El centro de la pantalla queda libre para blancos y señales.
      const lado = i%2 ? 79 : 1;
      const x = lado + (i*7)%18;
      const ladoPx = (lluvia ? 12 : viento ? 29 : 11) + i*5%13;
      const anim = velada ? 'flotar' : lluvia ? 'llover' : viento ? 'soplar' : 'caer';
      const tiempo = (lluvia ? .95 : viento ? 2.8 : velada ? 7 : 4.2) * (1 + i%5/8);
      hojas += '<svg viewBox="0 0 24 24" width="'+ladoPx+'" height="'+ladoPx+'" style="position:absolute;left:'+
        x+'%;top:0;opacity:'+(i%4*.13+.38)+';animation:fz-ed-'+anim+' '+tiempo+'s linear -'+
        ((i*53+8)%97/97*tiempo)+'s infinite">'+forma+'</svg>';
    }
    capa.innerHTML = '<style>' +
      '@keyframes fz-ed-caer{from{transform:translate(2vw,-5vh) rotate(15deg)}50%{transform:translate(-3vw,48vh) rotate(170deg)}to{transform:translate(1vw,105vh) rotate(290deg)}}' +
      '@keyframes fz-ed-flotar{0%{transform:translate(0,96vh);opacity:0}34%{transform:translate(3vw,68vh)}59%{opacity:1}100%{transform:translate(-2vw,6vh);opacity:0}}' +
      '@keyframes fz-ed-llover{from{transform:translate(3vw,-6vh)}to{transform:translate(-4vw,104vh)}}' +
      '@keyframes fz-ed-soplar{0%{transform:translate(-8vw,84vh);opacity:0}50%{opacity:.72}100%{transform:translate(5vw,12vh);opacity:0}}' +
      '</style>' + hojas;
    st.host.appendChild(capa);
    st.cierresMini.add(()=>capa.remove());

    // El minijuego construye la escena después de minOn. Teñirla una sola
    // vez sin alterar el tablero, el color de los materiales ni sus sombras.
    const luzEscena = () => {
      const sc = st.s;
      if (!sc || sc === tablero) return;
      const matizar = (color,tono,k) => {
        if (color?.isColor) color.lerp(color.clone().set(tono),k);
      };
      matizar(sc.fog?.color,cielo,.38);
      matizar(st.soles?.get(sc)?.color,sol,.38);
      matizar(sc.children.find(h=>h.isHemisphereLight)?.color,cielo,velada ? .49 : .21);
      const j = st.upd.indexOf(luzEscena);
      if (j>=0) st.upd.splice(j,1);
    };
    st.upd.push(luzEscena);
  }
  G.FZ_EDICIONES = {fichas, vestir};
})();
