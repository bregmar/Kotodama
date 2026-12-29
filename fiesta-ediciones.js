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
    const n = quieto ? 0 : st.rescate || st.ahorro ? 4 : st.movil ? 11 : 16;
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

  // Teatrillo de la edición. Reloj local, sin WebGL ni descargas. El mismo
  // control que reproduce la partida permite detener el momento preciso.
  // Cada fila es una secuencia de observar, actuar y comprobar el resultado.
  const guiones = {
    'g:arbol':['Salta a la rama','Otro salto limpio','¡Seguro de caída!'],
    'g:bola':['Busca la burbuja','¡Atrápala!','Actúa antes de 4 s'],
    'g:buda':['Ojos cerrados','La siesta es corta','¡Frena al oír la campana!'],
    'g:caballitos':['Alterna los lados','¡Salta sobre la valla!','¡Dos faroles, más impulso!'],
    'g:campana':['Espera al aro','¡Gong!','El aro cambia de ritmo'],
    'g:carritos':['Acelera en la subida','Salta sobre el barro','Turbo al aterrizar'],
    'g:cucharon':['Busca tu color','Vierte en el azul','¡Se han movido!'],
    'g:daruma':['Infla sin parar','Se abre la válvula','El siguiente vale tres'],
    'g:farolhumo':['Mantén pulsado','Suelta antes del oro','El vapor sigue subiendo'],
    'g:gomi':['Primero el papel','Luego la botella','Tercero seguido vale dos'],
    'g:hanabi':['Ejemplo con el rombo','Mira a ambos lados','Suma solo un rombo'],
    'g:incienso':['Busca el humo','Sigue su giro','¡Acelera con la nube!'],
    'g:kane':['Centra un golpe','Repite el perfecto','Racha de dos +50'],
    'g:kasa':['No pierdas la estrella','Primero giro rápido','Después giro lento'],
    'g:kendama':['Sigue los puntos','Copa grande, rápido','En la punta, despacio'],
    'g:kusudama':['Sigue la mecha','¡Recibe y pasa!','Se abre entre 4 y 7 s'],
    'g:linternas':['Evita la lluvia','Busca el oro','¡Ropa seca y velocidad!'],
    'g:matcha':['El agua va deprisa','Para dentro del verde','Cuchara lenta al centro'],
    'g:memoria':['Primera luz','Segunda luz','Se repite la segunda'],
    'g:nubes':['Atrapa tres rayos','Escudo listo','La tormenta no resta'],
    'g:ojos':['Empieza en el centro','El pincel es ancho','Deja margen al borde'],
    'g:omikuji':['Espera al gato','Primer toque','Aún puedes ganar dos'],
    'g:onsen':['Mira el vapor','Los avisos se acercan','¡Al tercero sal!'],
    'g:pachinko':['Mira los dos oros','Suelta sobre un lado','El centro solo vale uno'],
    'g:pesca':['Primera onda, espera','Otra onda, espera','¡PICA! Pulsa ahora'],
    'g:sensu':['Termina un abanico','Dos veces al mismo lado','Otra pareja de dobleces'],
    'g:shinkansen':['Con hielo frena antes','¡Tres luces, frena!','Si frenaste pronto, repite en oro'],
    'g:somen':['Fideos a la izquierda','Picante a la derecha','Descanso cada cinco'],
    'g:sumo':['Busca el arce','Suelta en el centro para resistir','O empuja al brillar'],
    'g:taiko':['Dos golpes juntos','Espera el siguiente par','Encadena los redobles'],
    'g:tako':['Viento fuerte','Corrige con toques','Cambia de lado'],
    'g:taru':['Mira el tamaño','Salta antes del grande','¡Pasa por encima!'],
    'g:temizu':['Primera mano','Segunda más rápida','Al final despacio'],
    'g:toriicielo':['Cruza tres arcos','El cuarto es de oro','Busca el centro'],
    'g:yukidaruma':['Busca el cristal','Rueda sobre el azul','Vale dos montones'],
    'g:yukigassen':['Espera la bola','Vuela más despacio','¡Agáchate ahora!'],
    'g:zabuton':['Camina con la música','Quedan pocos cojines','¡Busca asiento ya!'],
    'g:zen':['Pinta la arena','Toma velocidad','Llega una casilla más'],
    'd:avion':['Mantén para cargar','Suelta en verde','Dos aciertos de 3 o más dan +1'],
    'd:cuerda':['Tira varias veces','Quedan tres segundos','Cada toque vale dos'],
    'd:hane':['Tres devoluciones','Cuarto vuelo más alto','Espera el aro'],
    'd:hata':['Amaga, espera','Puede amagar dos veces','¡Ahora la roja!'],
    'd:karuta':['Busca el sol','Espera dos segundos','Descarta las apagadas'],
    'd:kaze':['Sigue las flechas','Gira al llegar al final','Haz el camino inverso'],
    'd:kendo':['Levanta la espada','Es un amago, espera','¡MEN! Golpea ya'],
    'd:koma':['Resbalas más','Frena antes del borde','Regresa hacia dentro'],
    'd:mame':['Tras cinco segundos','Busca las dos rojas','¡Dos aciertos!'],
    'd:maneki':['Mira las filas','Suben todas a la vez','Elige al distinto'],
    'd:mochi':['Amasado largo','Otro más corto','Sin manos, ¡golpea!'],
    'd:oni':['Mira al perseguidor','Cada seis segundos','¡Corre más deprisa!'],
    'd:otoshi':['Piso impar, lento','Piso par, rápido','Remate más lento'],
    'd:sushi':['Busca el pedido','La cinta acelera','Pulsa al ver el oro'],
    'd:tronco':['Viento hacia la derecha','Inclínate a la izquierda','Ahora al revés'],
    'd:zen':['Primero cuenta cinco','Luego cuenta nueve','Al final cuenta once'],
    'e:kanabo':['Gigante, apunta y golpea','El próximo cae antes','Corre y salta la onda'],
    'e:kemari':['Tres pases seguidos','El cuarto es dorado','Perfecto vale cuatro'],
    'e:mamoru':['Lanza por los lados','Los sacos vuelan rápido','¡Ráfaga para devolver!'],
    'e:mikoshi':['Por turnos','Encadena cuatro pasos','¡Impulso doble!'],
    'e:ninja':['Ninja, corre con humo','El foco recarga antes','¡Destello vence al humo!'],
    'e:taue':['Busca la poza','Recarga tres veces antes','Planta en campo rival'],
    's:bandeja':['Viento a un lado','Inclina al contrario','Cambia más deprisa'],
    's:bonsai':['Corta brotes verdes','Tres aciertos','El siguiente dura más'],
    's:grulla':['Memoriza el inicio','Luego va más lento','Repite las flechas'],
    's:kakigori':['Centra dos capas','Se enfría el hielo','La siguiente va a mitad'],
    's:kingyo':['Sigue al pez','Se frena cerca de la red','¡Atrapa en el aro!'],
    's:mochimaki':['Ve a la flor','Al final caen más','Vuelve al centro'],
    's:omikuji':['Fíjate en el signo','Últimos tres cajones','Un segundo más'],
    's:shateki':['Sigue la mira','Se frena en el centro','¡Dispara!'],
    's:shodo':['Empieza en rojo','Si sales, vuelve al inicio','Dos repasos por kanji'],
    's:suzu':['Acierta en verde','Tres campanadas','La zona vuelve a crecer'],
    's:takoyaki':['Mira el centro','Gira las doradas','Las esquinas tardan más'],
    's:temizu':['Primer ritual','El segundo es rápido','El tercero más lento'],
    's:toro':['Busca el arco','Tras cinco segundos','¡Sube la corriente!'],
    's:yabusame':['Últimas dianas','Antes va a cámara lenta','¡Dispara en verde!']
  };
  const fondos = {
    sakura:['#5756ab','#f78695','#ffd38f'], arce:['#812e6a','#ff7944','#ffe681'],
    bambu:['#185567','#49b28c','#f4e880'], nieve:['#3e54a3','#74d4ee','#fff1c7'],
    luna:['#1c194d','#3d4ab9','#e896cd'], lluvia:['#273673','#459eda','#b5ffee'],
    brisa:['#0e70ab','#42cac8','#ffe69b']
  };
  const otros={'g:sumo':'arce','g:shinkansen':'nieve','g:caballitos':'luna','d:avion':'brisa'};

  function teatro(id, lienzo) {
    if (!Object.hasOwn(guiones,id) || !lienzo) return;
    const c = lienzo.getContext('2d',{alpha:false});
    if (!c) return;
    const clima = fichas[id]?.clima || otros[id], [alto,bajo,sol] = fondos[clima];
    const tinta='#21183f', oro='#ffce4b', blanco='#fff7dc', azul='#63dfff', rojo='#ff5b54', verde='#60fac3';
    const pi=Math.PI, tau=2*pi, sin=Math.sin;
    const sat=v=>Math.max(0,Math.min(1,v)), curva=v=>sat(v)**2*(3-2*sat(v));
    const cada=(n,f)=>{for(let i=0;i<n;i++) f(i);};
    const fondo=c.createLinearGradient(0,0,0,248);
    fondo.addColorStop(0,alto);fondo.addColorStop(.72,bajo);fondo.addColorStop(1,sol);
    // Coordenadas del teatrillo 640 × 360. Un trazo exterior conserva la silueta en teléfono.
    function pieza(x,y,k,r,f){c.save();c.translate(x,y);c.scale(k,k);c.rotate(r);f();c.restore();}
    function pintar(color,borde,ancho){if(color){c.fillStyle=color;c.fill();}if(ancho){c.strokeStyle=borde;c.lineWidth=ancho;c.stroke();}}
    function caja(x,y,w,h,color,r=6,b=0){c.beginPath();c.roundRect(x,y,w,h,r);pintar(color,tinta,b);}
    function disco(x,y,r,color,h=r,b=0){c.beginPath();c.ellipse(x,y,r,h,0,0,tau);pintar(color,tinta,b);}
    function aro(x,y,r,color=oro,w=7){c.beginPath();c.arc(x,y,r,0,tau);pintar(null,color,w);}
    function trazo(a,color,w=0,b=tinta){
      c.beginPath();c.moveTo(a[0],a[1]);
      for(let j=2;j<a.length;j+=2)c.lineTo(a[j],a[j+1]);
      if(color)c.closePath();pintar(color,b,w);
    }
    const linea=(a,color,w=6)=>trazo(a,null,w,color);
    function letra(s,x,y,k=30,color=blanco){
      c.font='900 '+k+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
      c.lineWidth=6;c.strokeStyle=tinta;c.strokeText(s,x,y,585);c.fillStyle=color;c.fillText(s,x,y,585);
    }
    function chispa(x,y,r=18,color=blanco){trazo([x-r,y,x-r*.24,y-r*.3,x,y-r*1.4,x+r*.24,y-r*.3,x+r,y,x+r*.24,y+r*.3,x,y+r*1.4,x-r*.24,y+r*.3],color);}
    function flecha(x,y,dir=1,color=oro){pieza(x,y,1,dir<0?pi:0,()=>trazo([-28,-9,0,-9,0,-22,28,0,0,22,0,9,-28,9],color,4));}
    function bola(x,y,r,color=oro){disco(x,y,r,color,r,4);disco(x-r*.33,y-r*.38,r*.25,blanco,r*.18);}
    function gato(x,y,k=1,color=blanco,r=0){
      pieza(x,y,k,r,()=>{
        disco(0,26,26,color,28,4);disco(-16,48,13,color,8,4);disco(16,48,13,color,8,4);
        for(const d of [-1,1]){
          trazo([0,-19,d*31,-49,d*39,-3],color,5);
          trazo([d*17,-18,d*30,-37,d*33,-13],'#ff9787');
        }
        disco(0,-4,40,color,33,4);c.fillStyle='#ed8b49';c.beginPath();c.arc(-10,-37,19,0,pi);c.fill();
        for(const d of [-1,1]){disco(d*16,-3,6,tinta,8);disco(d*16-1,-6,2,blanco);disco(d*27,7,6,'#ff9287',4);}
        trazo([-5,3,5,3,0,8],tinta);linea([-8,11,-4,13,0,10,4,13,8,11],tinta,3);
        caja(-22,25,44,8,rojo,4,3);bola(0,33,7);
      });
    }
    function pez(x,y,k=1){pieza(x,y,k,0,()=>{
      trazo([-20,0,-50,-18,-46,0,-50,18],rojo,3);
      disco(0,0,32,blanco,19,4);disco(-9,-3,12,rojo,15);disco(19,-2,4,tinta);
    });}
    function arco(x,y,k,color=rojo){pieza(x,y,k,0,()=>{
      for(const d of [-1,1]){caja(46*d-7,-42,14,105,color,3,4);caja(46*d-9,42,18,21,tinta);}
      caja(-67,-26,134,12,color,3,4);caja(-77,-54,154,14,color,4,4);linea([-83,-62,-40,-56,40,-56,83,-62],tinta,10);caja(-10,-48,20,24,oro,3,4);
    });}
    function tazon(x,y,color,k=1){pieza(x,y,k,0,()=>{
      caja(-23,22,46,12,color,3,4);c.beginPath();c.arc(0,-13,44,0,pi);c.closePath();pintar(color,tinta,4);
      disco(0,-13,44,blanco,8,4);disco(0,-12,35,'#d88938',5);
    });}
    function farol(x,y,k=1,color=oro){pieza(x,y,k,0,()=>{
      caja(-13,-37,26,74,tinta);disco(0,0,26,color,30,4);cada(3,i=>linea([-22,i*13-13,22,i*13-13],'#67274770',3));chispa(0,0,14);
    });}
    function viento(x,y,d){pieza(x,y,1,d<0?pi:0,()=>{linea([-69,-16,2,-16,11,-25,5,-32],blanco);linea([-90,0,12,0],blanco);linea([-48,16,0,16],blanco);flecha(35,0);});}
    function estallido(x,y,t){if(t>0&&t<1)cada(8,i=>{const r=43+55*t;chispa(x+r*sin(i*pi/4),y+r*Math.cos(i*pi/4),15*sin(pi*t),i%2?oro:blanco);});}
    const base=(x,y,w)=>disco(x,y,w,'#170c47a0',9);
    function aguja(m,ancho=66){
      caja(124,221,392,26,tinta,13);caja(130,227,380,14,'#815d87');caja(320-ancho/2,223,ancho,22,verde);
      trazo([m-13,199,m+13,199,m,227],oro,4);
    }
    function diana(x,y,k=1){pieza(x,y,k,0,()=>{disco(0,0,54,blanco,54,4);aro(0,0,38,rojo,12);disco(0,0,18,verde,18,4);});}
    function escena(t){
      c.lineJoin=c.lineCap='round';
      c.fillStyle=fondo;c.fillRect(0,0,640,360);
      disco(523,91,70,sol+'40');disco(523,91,55,sol);
      for(const d of [-1,1]){
        const x=d<0?45:595;
        trazo([x-200,248,x-84,165,x+3,84,x+75,150,x+217,248],alto+'a8');
        trazo([x-40,124,x+3,84,x+42,120,x+19,116,x-7,128,x-16,118],blanco+'96');
        pieza(x,210,.84,0,()=>{cada(3,i=>{
          const w=62-i*12,y=-38*i;
          caja(-w*.56,y-8,w*1.12,43,tinta+'90');
          trazo([-w,y-7,-w*.83,y-4,0,y-34,w*.83,y-4,w,y-7,w*.84,y+6,-w*.84,y+6],tinta+'cf');
        });linea([0,-128,0,-103],tinta,5);});
        cada(6,i=>{
          const a=(t/6+i/6)%1, y=15+a*213, px=x+d*sin(a*tau)*(35+i*8);
          const k=sin(pi*a);
          pieza(px,y,k,clima==='lluvia'?0:a*tau,()=>{
            switch(clima){
              case 'sakura':disco(0,1,6,'#ffe0ee',12);disco(0,-8,2,'#ef8baa');break;
              case 'arce':trazo([0,10,-13,2,-7,2,-9,-6,-3,-3,0,-14,3,-3,10,-6,7,2,13,2],i%2?oro:rojo);break;
              case 'bambu':trazo([0,-17,6,-1,0,13,-5,-2],'#cdff8a');break;
              case 'nieve':cada(3,j=>pieza(0,0,1,pi*j/3,()=>linea([-8,0,8,0],blanco,3)));break;
              case 'lluvia':linea([-4,14,3,-11],azul,4);break;
              case 'brisa':linea([-16,3,7,3,12,-1,8,-6],blanco+'bd',4);break;
              default:chispa(0,0,8,blanco);
            }
          });
        });
      }
      caja(0,246,640,114,'#31183d',0);caja(0,251,640,25,'#8b3946',0);caja(0,246,640,5,oro,0);
      caja(0,265,640,95,tinta,0);
      cada(10,i=>{for(let j=0;j<3;j++)aro(76*i,369,36-8*j,'#ffffff10',3);});
      const paso=Math.min(2,Math.floor(t/2)), u=t/2-paso, a=curva(u*1.28), salto=sin(a*pi), listo=paso===2;
      const z=paso+a, v=t/6, pulso=sin(t*pi*2), par=paso%2?-1:1;
      switch(id){
        case 'g:arbol': {
          cada(3,i=>{caja(126+143*i,225-i*53,102,21,'#804433',8,4);caja(126+143*i,217-i*53,102,17,'#a4e165',7,4);});
          const n=Math.min(z,2);
          gato(177+143*n,175-53*n-(listo?0:salto*54),.72);
          if(listo){aro(465,69,48+pulso*4,verde);chispa(382,110,24,verde);}
          break;
        }
        case 'g:bola': {
          const x=163+123*curva(z-1);gato(x,177,listo?1.3:.88);
          if(!listo){disco(335,137,51,'#9effe777');aro(335,137,51,blanco,5);letra('?',335,134,60,oro);}
          else{flecha(400+42*a,155);letra('4 s',493,84,45,verde);estallido(280,164,a);}
          break;
        }
        case 'g:buda': {
          disco(460,115,75,'#42607f',75,5);cada(2,i=>disco(432+56*i,111,15,listo?blanco:tinta,listo?15:4));
          if(listo) cada(2,i=>disco(426+56*i,110,6,tinta));
          const x=120+104*Math.min(z,2);gato(x,195-(!listo?12*Math.abs(pulso):0),.86);
          if(!listo)letra('Z z',409,42,36);else{letra('¡Alto!',452,211,38,oro);estallido(461,121,a);}
          break;
        }
        case 'g:caballitos': {
          const x=124+390*v,h=sin(pi*sat((v-.26)/.52));
          caja(291,178,58,68,rojo,2,5);caja(282,173,76,16,blanco,4,4);
          // Dos huecos en la correa. Del segundo farol nace la estela de impulso.
          for(let j=0;j<2;j++){
            const x=64+j*53;
            disco(x,48,25,tinta,25,2);
            if(!j||v>=.5)farol(x,49,.54);else aro(x,48,17,blanco,3);
          }
          if(v<.5)farol(321,69,.87);else{
            estallido(321,82,(v-.5)*3.3);
            cada(3,i=>{
              const y=179-h*106+i*14;
              linea([x-134-13*sin(11*v+i),y,x-71,y],i===1?blanco:oro,5);
            });
          }
          base(x,244,65);pieza(x,199-h*105-8*Math.abs(pulso),1,0,()=>{
            trazo([-34,0,-65,-19,-90,-3+pulso*5,-77,-4,-85,6,-54,-4],'#603049',3);
            for(const d of [-1,1]){
              for(const j of [-1,1]){
                const pie=d*(31+j*(16+pulso*11)), y=32-j*4;
                linea([d*25,9,pie,y],j===1?'#673443':'#ba7142',12);
                linea([pie-3,y,pie+4,y],tinta,9);
              }
            }
            disco(0,0,52,'#c7804b',23,4);disco(44,-21,17,'#a15932',33,4);
            trazo([26,1,11,-6,23,-12,13,-18,30,-43,47,-51,35,-26],'#603049',3);
            caja(-31,-17,45,29,rojo,8,4);linea([-25,5,8,5],oro,4);
            trazo([42,-41,40,-63,57,-46],'#a15932',4);
            disco(55,-31,27,'#c7804b',19,4);disco(51,-36,5,tinta);
            disco(73,-25,12,'#ffe2a6',10);disco(76,-26,3,tinta);
            linea([63,-42,62,-18,38,-8,1,-28],tinta,4);
            gato(-9,-37,.54);
          });
          if(!paso)flecha(198,91,pulso>0?1:-1);
          break;
        }
        case 'g:campana':case 'g:kane':case 's:suzu':case 'd:otoshi': {
          const s=id==='s:suzu', golpe=id==='d:otoshi';
          const f=curva(u*(paso===1 && (golpe||id==='g:campana')?2.3:1.28));
          if(golpe){cada(3-paso,i=>caja(245+(i===0?f**6*190:0),159-40*i,150,37,[rojo,azul,oro][(i+paso)%3],8,4));
            pieza(185+56*f,191,1,f*1.5-1.55,()=>{caja(-6,-94,14,98,oro,4,4);caja(-33,-99,65,51,rojo,7,4);});
          } else if(s){bola(320,112,62);aro(320,59,16,oro);disco(320,137,15,tinta);linea([320,137,320,170],tinta,8);}
          else {const y=126+pulso*3;caja(300,y-77,40,33,oro,12,4);caja(265,y-55,110,107,'#449384',45,5);
            caja(256,y+15,128,19,'#2f695d',8,4);caja(263,y-20,114,11,oro,5,3);bola(320,y+25,12);
            aro(320,y-4,123-42*f,f>.95?verde:blanco,6);
          }
          if(golpe || s)aguja(140+180*f,s?(listo?125:70-25*paso):64);
          if(f>.9)estallido(320,122,(u-.62)*2.6);
          if(id==='g:kane'&&listo)letra('+50',469,111,44,oro);
          break;
        }
        case 'g:carritos': {
          trazo([84,244,274,173,274,244],'#ac6635',5);disco(357,240,76,'#733932',14,4);
          const k=curva(z-1),x=100+171*Math.min(1,z)+195*k+42*curva(z-2),y=210-Math.min(1,z)*65-57*sin(pi*k)+65*k;
          pieza(x,y,.85,paso?0:-.3,()=>{gato(0,-41,.7);caja(-51,-14,102,39,rojo,10,4);bola(-34,27,17,tinta);bola(34,27,17,tinta);});
          if(listo)viento(356,176,1);
          break;
        }
        case 'g:cucharon':case 'g:temizu':case 's:temizu':case 'g:matcha': {
          const cambio=id==='g:cucharon',te=id==='g:matcha';
          const f=curva(u*(paso===1&&!te?2.5:1.05)), x=te?320:cambio?320-152*curva(z-2):168+152*paso;
          if(!te) cada(3,i=>{const px=168+i*152+(cambio&&i===0?152*curva(z-2):cambio&&i===1?-152*curva(z-2):0);
            tazon(px,213,cambio?[rojo,azul,oro][i]:i===paso?verde:blanco);});
          if(id==='s:temizu')letra((paso+1)+' / 3',330,42,30,oro);
          if(id==='g:temizu'&&f>.65)letra('¡Para!',320,42,35,verde);
          if(te){tazon(320,209,'#78b852',1.4);caja(182,231,276,15,tinta);caja(338,230,70,16,verde);
            trazo([182+181*Math.min(z,1),227,172+181*Math.min(z,1),208,192+181*Math.min(z,1),208],blanco,3);}
          const polvo=te&&listo;
          const cx=te?320+(polvo?105*(1-a):0):cambio?186+134*curva(z):x-74*(1-f);
          const derrama=te?paso===0:cambio?paso===1:f>.65;
          if(derrama)linea([cx,111,cx,193],azul,12);
          if(polvo&&a>.85) cada(6,i=>disco(300+i*8,124+((t+i*.17)%1)*63,6,'#9ce845'));
          pieza(cx,93,1,derrama?.48:0,()=>{caja(-9,-7,109,14,'#d69754',5,4);tazon(0,0,'#fbb965');disco(0,-13,37,polvo?'#91cf55':azul,10);});
          if(!te)flecha(x-24,60,1,azul);
          break;
        }
        case 'g:daruma':case 'd:cuerda': {
          if(id==='g:daruma'){
            const taps=6+Math.min(4,Math.floor(t*1.32))+(listo?3:0);
            disco(320,157,45+taps*3,rojo,45+taps*3,5);disco(320,133,53,blanco,32,4);
            for(const d of [-1,1]){disco(320+d*19,133,8,tinta);linea([320+d*8,110,320+d*41,98],tinta);}
            letra(taps,320,197,34,oro);caja(463,164,48,75,'#df9736',6,4);
            linea([487,174,487,113+pulso*21],tinta,11);caja(446,104+pulso*21,82,17,paso?oro:rojo,8,4);
            if(listo){letra('+3',180,112,49,oro);estallido(180,106,a);}
          } else {
            gato(145,182,.95,blanco,-.15);gato(500,182,.95,azul,.15);
            linea([160,202,481,202],tinta,24);linea([160,202,481,202],'#d9a752',14);
            const px=366-v*106+pulso*8;caja(px-11,186,22,56,rojo,4,4);
            flecha(px-70,120,-1);letra(!paso?'4 s':!listo?'3 s':'×2',320,66,46,oro);
          }
          break;
        }
        case 'g:farolhumo': {
          const alto=145*Math.min(1,(z+.06)/3);
          caja(240,36,160,211,'#ff846e',61,5);caja(251,55,138,179,'#4d3262',49);
          caja(263,221-alto,114,alto,azul,26);caja(236,71,168,10,oro,4,3);
          flecha(187,220-alto,1,paso?verde:blanco);if(listo)estallido(320,78,a);
          break;
        }
        case 'g:gomi':case 'g:somen': {
          const comida=id==='g:somen',d=paso===1?1:-1;
          tazon(188,214,comida?azul:rojo,1.25);tazon(452,214,comida?rojo:azul,1.25);
          if(comida&&listo){letra('5 / 5',320,110,45,oro);caja(225,145,190,16,tinta);caja(230,149,180*(1-a),8,verde);break;}
          const f=curva(u*1.6-.33),x=320+132*d*f,y=84+96*a;
          flecha(320+d*130,68,d,oro);
          pieza(x,y,1,-.2+pulso*.1,()=>{
            if(comida&&d===1){
              c.beginPath();c.moveTo(-23,35);c.bezierCurveTo(9,-3,-30,-27,-3,-29);
              c.bezierCurveTo(27,-33,29,25,-23,35);pintar(rojo,tinta,4);
              linea([-5,-25,1,-39,12,-42],verde,8);disco(-5,-14,4,blanco,7);
            }
            if(comida&&d===-1) cada(4,i=>linea([-35,-15+i*10,-20,-21+i*10,0,-14+i*10,30,-21+i*10],blanco,6));
            if(!comida&&d===1){caja(-9,-38,18,25,azul,5,4);caja(-18,-19,36,50,azul,9,4);caja(-16,-5,32,16,blanco);}
            if(!comida&&d===-1){caja(-22,-26,44,55,blanco,5,4);cada(3,i=>linea([-13,-11+i*10,13,-11+i*10],'#7882af',4));}
          });
          if(a>.8)letra(listo?'+2':'+1',320,123,35,verde);
          break;
        }
        case 'g:hanabi': {
          cada(1+(paso?1:0),i=>{const x=paso?190+i*260:320;
            if(i)pieza(x,141,1,.8,()=>{linea([-31,0,31,0],rojo,16);linea([0,-31,0,31],rojo,16);});
            else {disco(x,141,47,tinta,47,4);aro(x,141,49,rojo,6);
              trazo([x,106,x+35,141,x,176,x-35,141],blanco);}
            estallido(x,141,u);
          });
          if(listo)letra('+1',190,58,40,verde);break;
        }
        case 'g:incienso':case 'd:oni':case 'g:zabuton':case 'g:zen': {
          const camina=id==='g:incienso', huye=id==='d:oni', cojin=id==='g:zabuton';
          let x=camina?306-146*Math.cos(z*pi*.8):huye?110+200*v+135*curva(z-2):cojin?320-115*(listo?1-a:sin(t*pi*.66)):114+338*v;
          if(camina){cada(5,i=>disco(x-80+i*37,126+16*sin(i+t),44,'#eee8ff88'));flecha(x,55,paso===1?-1:1);}
          if(huye){gato(180+340*v,174,.82,azul);letra(listo?'¡Ya!':'6 s',320,65,34,oro);}
          if(cojin){caja(239,211,162,33,rojo,14,4);aro(320,162,61,verde,5);if(!listo)letra('Música',320,60,36);}
          if(!huye&&!cojin&&!camina) cada(8,i=>caja(96+56*i,202,51,40,96+56*i<x+(paso?54:0)?verde:blanco,6,3));
          gato(x,161+6*pulso,.86);break;
        }
        case 'g:kasa':case 'd:karuta':case 's:omikuji':case 'd:mame':case 'd:maneki': {
          const sombrero=id==='g:kasa',oni=id==='d:mame',cortina=id==='d:maneki',sol=id==='d:karuta';
          const n=sol?4:3;
          if(sol)letra('Sol',320,44,39,oro);
          else if(!sombrero&&!oni&&!cortina){
            caja(151,83,338,150,'#7d3d31',10,6);
            caja(233,23,174,43,'#fcd490',5,4);letra('月',320,45,28,blanco);
            if(listo)letra('+1 s',461,48,37,verde);
          }
          cada(n,i=>{
            const ang=(i+paso+curva(u*(paso===1?2:1)))*tau/3;
            const x=sombrero?320+170*Math.cos(ang):320+(i-(n-1)/2)*117;
            const y=sombrero?158+56*sin(ang):159;
            c.save();if(sol&&paso&&i%2)c.globalAlpha=.33;
            if(sombrero){if(!i&&(!paso||listo))chispa(x,y+22,24,oro);trazo([x-67,y,x,y-43,x+67,y],oro,4);}
            else if(oni||cortina){
              caja(x-56,y-69,112,126,'#501d3f',8,6);
              const malo=i==0||i==2&&paso;
              if(oni){
                disco(x,y,39,malo?rojo:azul,39,4);
                for(const d of [-1,1]){
                  trazo([x+d*10,y-33,x+d*24,y-51,x+d*29,y-29],oro,4);
                  disco(x+d*15,y-4,6,tinta,8);disco(x+d*15-1,y-7,2,blanco);
                  disco(x+d*21,y+11,8,'#fff9',4);
                }
                linea([x-9,y+11,x,y+16,x+9,y+11],tinta,4);
              }else gato(x,y-8,.84,i===1?'#ff7261':blanco);
              if(cortina)caja(x-51,y-67,102,95*(1-Math.min(1,z)),rojo,7,3);
              if(listo&& (oni?malo:i===1))aro(x,y-5,53,verde,6);
            }else if(sol){caja(x-45,y-57,90,111,listo&&i===2?verde:blanco,10,5);
              if(i===2){cada(8,j=>pieza(x,y,1,j*pi/4,()=>linea([0,-33,0,-26],'#f9951e',5)));bola(x,y,19);}
              else if(!i)chispa(x,y,25,rojo);else flecha(x,y,i===1?1:-1,azul);
            }else{
              caja(x-44,y-57,88,111,listo&&i===2?verde:'#ef9756',7,4);
              letra(['日','田','月'][i],x,y-10,44,blanco);bola(x,y+31,9);
            }
            c.restore();
          });
          break;
        }
        case 'g:kendama': {
          const x=paso===1?231:320;
          linea([320,122,320,228],'#6b2a1d',17);linea([231,179,409,179],'#c38944',14);
          tazon(231,179,verde,.9);tazon(409,179,rojo,.62);
          const fin=paso===1?138:104;
          const f=paso?curva(u*(listo?1.1:2.65)):0;
          cada(8,i=>disco(x,45+(fin-45)*i/7,4,blanco));bola(x,45+f*(fin-45),21,rojo);break;
        }
        case 'g:kusudama':case 'g:yukigassen':case 'e:kemari':case 'd:hane': {
          const nieve=id==='g:yukigassen',mecha=id==='g:kusudama', pase=id==='e:kemari';
          gato(134,187,.8);gato(504,187+((nieve&&listo)?a*19:0),.78,azul);
          const f=nieve?v:mecha?sat(z-1):paso===0?a:1-sat((z-1)/1.72);
          const y=nieve?97+43*v:164-(paso===0?66:104)*sin(pi*f);
          const x=177+285*f;
          if(mecha)linea([x,y-12,x+17,y-36],tinta);
          if(!mecha&&!nieve)aro(listo?177:462,164,64-41*a,verde,5);
          if(id==='d:hane')pieza(x,y,1,f-.5,()=>{
            trazo([0,8,-23,-28,0,-19,24,-28],blanco,4);bola(0,10,16,rojo);
          });else bola(x,y,22,nieve?blanco:paso?oro:rojo);
          if(listo)estallido(x,y,a);if(!nieve&&!mecha)letra(!paso?'3':pase&&listo?'+4':'4',320,209,32,oro);
          break;
        }
        case 'g:linternas':case 's:mochimaki':case 'g:yukidaruma':case 'g:nubes': {
          const luz=id==='g:linternas',cristal=id==='g:yukidaruma', rayo=id==='g:nubes';
          const x=rayo?320:luz?176+144*curva(z-1)+108*curva(z-2):
              cristal?147+173*curva(z-1):320+145*sin(pi*sat(z/2));
          if(!luz&&!cristal&&!rayo){
            cada(3,i=>{const px=175+i*145;cada(5,j=>disco(px+19*sin(j*tau/5),225+8*Math.cos(j*tau/5),14,'#ffacbd',8,2));disco(px,225,9,oro,7);});
          }
          if(!cristal)gato(x,183,.8);
          if(rayo){cada(3,i=>trazo([218+82*i,48,164+82*i,99,193+82*i,99,176+82*i,137,232+82*i,81,205+82*i,81],oro,4));
            if(paso)aro(x,187,58,azul);if(listo)estallido(x,179,a);}
          else if(cristal){cada(3,i=>{if(i!==1)disco(156+i*163,231,58,blanco,19,4);});
            bola(x,180,listo?55:42,blanco);gato(x-60,182,.78);
            if(!listo)trazo([320,54,357,96,320,154,283,96],azul,5);else letra('+14',320,82,46,verde);
          }else{cada(3,i=>{if(!luz||i===1){
              if(!luz)bola(174+i*146,46+167*(((v+v*v*2)+i*.29)%1),24,i===1?oro:blanco);
              else if(!listo)farol(320,48+116*curva(z/2));
              else{estallido(320,144,a);letra('+3',320,91,33,verde);}
            }
            else cada(5,j=>linea([155+i*165+j*9,50+108*((v*4+j/5)%1),150+i*165+j*9,62+108*((v*4+j/5)%1)],azul,4));});}
          break;
        }
        case 'g:memoria':case 'g:sensu':case 'd:kaze':case 'e:mikoshi':case 's:grulla':case 'g:taiko': {
          const memoria=id==='g:memoria', marcha=id==='e:mikoshi',ritmo=id==='g:taiko',ida=id==='d:kaze';
          const lista=memoria?[1,0,0]:ida?[-1,1,1,1,-1]:[1,-1,-1,1,1],n=marcha?4:lista.length;
          const grulla=id==='s:grulla';
          let N=Math.min(4,Math.floor(v*5));
          if(memoria)N=paso;
          if(marcha)N=Math.min(3,N);
          if(ritmo)N=Math.min(4,paso*2+(u>.3?1:0));
          if(grulla)N=Math.min(4,Math.floor(paso?3+(t-2)/1.4:t*1.5));
          cada(n,i=>{
            const x=320+(i-(n-1)/2)*97;
            c.save();if(i>N)c.globalAlpha=.52;
            if(memoria){farol(x,124,1,lista[i]?azul:rojo);flecha(x,204,lista[i]?1:-1);}
            else if(ritmo){disco(x,138,36,rojo,36,5);disco(x,138,24,blanco);}
            else flecha(x,134,marcha?(i%2?-1:1):lista[i],i%2&&marcha?azul:oro);
            c.restore();if(i===N)aro(x,memoria?124:136,43+3*pulso,verde,5);
          });
          if(marcha){
            caja(202,58,236,21,'#ed744f',4,4);cada(4,i=>disco(241+53*i,58,10,i===N?oro:tinta));
            letra(listo?'×2':N+1,320,215,34,oro);
          }
          if(grulla)pieza(320,68,.65,0,()=>{
            trazo([-59,-20,-19,26,8,34,42,-21,65,-18,47,-37,8,9],blanco,4);
            trazo([7,34,22,-49,-19,26],rojo,4);
          });
          if(id==='g:sensu')cada(8,i=>pieza(320,93,1,(i-3.5)*.3,()=>trazo([-10,-50,10,-50,0,0],i%2?rojo:blanco,3)));
          if(ida)letra('1   2   3   2   1',320,214,28,blanco);
          break;
        }
        case 'g:ojos':case 's:shodo': {
          const ojo=id==='g:ojos';
          caja(200,29,240,206,ojo?rojo:blanco,29,5);
          if(ojo){disco(320,133,87,blanco,87,5);disco(320,133,18+v*57,tinta);
            const x=320+sin(t*4)*v*64,y=133+Math.cos(t*4)*v*64;
            disco(x,y,19,tinta);linea([x+7,y-6,x+94,y-59],'#884833',16);
          }else{
            linea([244,66,396,66,396,193],'#cdc4cc',13);disco(244,66,14,rojo);disco(396,193,14,'#007e64');
            const k=paso===0?a:paso===1?1-a:a;
            const x=244+152*sat(k*2),y=66+127*sat(k*2-1);
            linea([244,66,x,66,x,y],tinta,13);
            linea([x,y,x+48,y-40],'#a3601c',15);disco(x,y,8,tinta);
            if(paso===1)flecha(324,144,-1);
          }break;
        }
        case 'g:omikuji':case 'd:hata':case 'd:kendo':case 'd:mochi':case 'e:kanabo': {
          const reto=id==='e:kanabo',corte=id==='d:kendo',mazo=id==='d:mochi';
          const x=reto?161:mazo?189:320;
          gato(x,154,1.11,blanco,.07*pulso);
          if(reto||mazo||corte){
            const f=reto&&listo?1:reto&&paso===1?curva(u*2.6):a;
            const y=187;
            if(mazo){tazon(354,214,'#ab6237',1.4);disco(354,189,41,blanco,22,4);
              if(!listo){const mano=435-81*sin(pi*sat(a*(paso?2:1)));
                linea([mano,175,498,151],tinta,32);linea([mano,175,498,151],blanco,25);
                disco(mano,175,27,blanco,20,3);
                aro(350,178,54,rojo,6);}else aro(352,180,53,verde,6);}
            if(reto){disco(320,198,95,rojo+'ba',35);disco(320,198,36,blanco,16);
              if(f>.53||listo){c.beginPath();c.ellipse(320,198,57+(listo?33+114*a:33)*f,25+12*f,0,0,tau);pintar(null,'#ffad34',9);}
              gato(461,174-(listo?87*salto:0),.61,azul);}
            const ang=reto?1.5*f:!listo?(mazo?.1:.73)*(paso?1-a:a):1.58*a;
            pieza(x+42,y,1,ang,()=>{
              linea([0,0,0,-119],'#5b2e31',22);
              if(corte){linea([0,-19,0,-123],blanco,17);linea([-21,-22,21,-22],oro,11);}
              else {caja(-30,-164,60,88,reto?'#6e749a':'#db9959',9,4);caja(-29,-152,58,12,oro);}
            });
            if(corte)letra(listo?'¡MEN!':'Espera',210,70,38,listo?verde:blanco);
            if(listo)estallido(x+151,y,sat((u-.54)*2.5));
          }else if(id==='d:hata'){
            for(const d of [-1,1])pieza(x+d*43,167,1,d*(listo&&d<0?.1:1.8-.45*salto),()=>{
              linea([0,0,0,-126],tinta,7);caja(d<0?-82:0,-126,82,46,d<0?rojo:blanco,5,4);
            });
            if(listo)estallido(221,68,a);
          }else{
            if(!paso){cada(3,i=>disco(263+57*i,143,66,'#7174b0'));letra('Espera',320,141,32);}
            else{caja(398,57,103,125,blanco,8,4);letra('大吉',449,96,41,oro);letra('+2',449,146,37,verde);}
          }break;
        }
        case 'g:onsen': {
          gato(320,155-(listo?71*salto:0),1.04);caja(295,96-(listo?71*salto:0),50,19,blanco,5,3);
          disco(320,214,190,'#dbc8b9',34,4);disco(320,204,164,'#56ccd8',31);
          cada(3,i=>{disco(209+110*i,224,22,i<=paso?oro:tinta,22,4);letra(i+1,209+110*i,225,24);});
          cada(8,i=>{const y=(v*3+i*.41)%1;disco(168+(i%4)*22+(i>3?240:0),199-y*132,12+y*7,'#ffffff84');});
          break;
        }
        case 'g:pachinko': {
          cada(5,i=>{const oro2=i%2;caja(118+82*i,181,76,53,oro2?oro:azul,9,4);letra([3,10,1,10,3][i],156+82*i,208,34);});
          cada(9,i=>disco(i<5?157+i*82:197+(i-5)*82,i<5?79:136,10,blanco,10,3));
          bola(320-83*v+14*sin(t*4),36+144*v,14,rojo);break;
        }
        case 'g:pesca':case 's:kingyo': {
          const koi=id==='g:pesca';
          caja(0,161,640,85,'#145784a8');cada(3,i=>disco(188+154*i,169,78,azul,16));
          if(koi){linea([176,53,307,76,320,147],tinta,5);bola(320,149+(listo?29:0)+13*salto,17,rojo);
            c.beginPath();c.ellipse(320,168,32+78*a,15+13*a,0,0,tau);pintar(null,blanco,4);
            pez(281+43*curva(z-1),209-31*curva(z-2));if(listo)letra('¡PICA!',422,78,34,verde);
          }else{const x=127+236*(1-(1-v)**2);pez(x,158,1.1);linea([406,108,480,45],tinta,14);aro(356,151,62,listo?verde:oro,9);}
          break;
        }
        case 'g:shinkansen': {
          caja(0,195,640,15,tinta);caja(374,207,152,21,oro,4,4);caja(146,207,228,21,azul);
          const d=curva(v)*300+131;
          const hielo=curva(z-1);
          for(let i=0;i<7;i++){
            const x=167+i*28-30*hielo;
            linea([x,222,x+11,211],blanco,3);
          }
          if(paso){
            const x=338+(listo?92*a:0);
            trazo([x-12,194,x+12,194,x,210],listo?oro:verde,3);
            for(let i=0;i<4;i++)disco(d-34-i*21,192-11*Math.abs(sin(t*7+i)),5+i*.8,blanco);
          }
          pieza(d,144,1,0,()=>{caja(-280,-47,328,95,blanco,46,5);caja(-289,-47,254,95,blanco,5);caja(-278,17,315,12,azul);cada(4,i=>caja(-244+66*i,-27,49,30,tinta,6));});
          const luces=paso?3:1+Math.floor(2*u);
          caja(121,28,136,52,tinta,26);
          cada(3,i=>disco(147+42*i,54,15,i>=luces?'#5d557a':luces===3?verde:oro));
          if(paso===1)letra('¡FRENA!',376,58,41,oro);
          if(listo){letra('¡OTRA VEZ!',387,58,34,oro);estallido(435,137,a);}
          break;
        }
        case 'g:sumo': {
          disco(320,200,211,'#e9a36a',52,5);disco(320,193,203,'#c16545',46,5);
          const radio=92+(paso===1?(1-a)*88:paso?0:88);
          disco(320,196,radio,listo?oro:'#ffb149',radio*.25,5);
          disco(320,196,radio-10,listo?'#ba5531':'#953549',radio*.25-4);
          trazo([320,217,254,196,284,196,276,179,309,190,320,175,331,190,362,179,356,196,386,196],listo?oro:rojo);
          pieza(320,205,.87+.06*pulso,0,()=>{
            trazo([0,23,-23,10,-14,8,-25,-4,-10,-1,-12,-17,-4,-10,0,-28,6,-10,13,-16,12,-1,25,-4,15,8,23,10],listo?oro:rojo,2);
          });
          if(paso===1){
            disco(304,67,31,tinta,31,4);aro(304,67,23,verde,3);
            disco(304+17*(1-a),67,11,blanco,11,2);
            cada(2,i=>aro(302,185,42+i*9,verde,4));
          }
          gato(163+143*sat(z),158,.93);gato(403+(listo?125*a:0),158-25*(listo?salto:0),.93,azul,.39*curva(z-2));
          if(listo){flecha(399,120);estallido(374,146,a);}break;
        }
        case 'g:tako':case 's:bandeja':case 'd:tronco':case 'd:koma': {
          const cometa=id==='g:tako', plato=id==='s:bandeja', trompo=id==='d:koma', dir=listo?-1:1;
          const x=320+(trompo?128:60)*sin(z*pi/2);
          if(trompo){disco(320,193,201,blanco,47,5);pieza(x,136,1,.18*pulso,()=>{
            trazo([-51,-7,0,65,51,-7],rojo,4);disco(0,-9,54,oro,21,4);caja(-9,-44,18,36,tinta);
          });flecha(x-81,92,-1);}
          else{viento(320,57,dir);
            if(cometa){caja(262,94,116,148,verde+'77');linea([x,177,320,244],blanco,4);trazo([x,89,x+44,127,x,194,x-44,127],rojo,5);chispa(x,130,21,oro);}
            else pieza(320,196,1,(x-320)*.004,()=>{
              caja(-128,-12,256,40,'#a0492b',16,5);plato?tazon(0,-48,verde):gato(0,-58,.8);
            });
            flecha(320-dir*173,118,-dir,verde);
          }break;
        }
        case 'g:taru': {
          const f=curva(v),x=483-347*f;
          base(x,241,58);gato(279,187-113*sin(pi*sat((v-.25)/.7)),.81);
          pieza(x,200,1,-t,()=>{bola(0,0,44,'#8b492e');linea([-26,-21,26,-21],oro,8);linea([-26,21,26,21],oro,8);});
          break;
        }
        case 'g:toriicielo':case 's:toro': {
          const aire=id==='g:toriicielo';arco(320,143,1+v*.48,aire&&paso?oro:rojo);
          const x=320+155*Math.cos(t*pi/2)*(1-v);
          if(aire){gato(x,144,.56);letra(listo?'+4':paso?'4':'3',320,41,34,oro);}
          else {caja(0,209,640,38,'#2193cdcc');farol(x,176,.8);cada(9,i=>linea([i*76,215+11*sin((paso?8:3)*t+i),i*76+33,215+11*sin((paso?8:3)*t+i)],blanco,4));}
          break;
        }
        case 'd:avion':case 's:shateki':case 's:yabusame': {
          const avion=id==='d:avion',f=avion?curva(z-1):1-(1-v)**3;
          if(avion){
            aguja(151+169*curva(z-1),85);
            const vuelo=curva((z-1.6)/1.35),x=147+356*vuelo,y=150-62*sin(vuelo*pi);
            disco(503,165,60,blanco,20,4);disco(503,165,46,rojo,14);disco(503,165,23,verde,7);
            cada(3,i=>{
              const y=174-23*i;
              linea([243,y,264,y+6,316,y-9,360,y-27,368,y-36],blanco,5);
              trazo([355,y-35,372,y-47,373,y-29],oro,3);
            });
            if(listo){
              const v=curva((vuelo-.7)/.3);
              cada(2,i=>disco(51+36*i,43,14,i&&!v?tinta:oro,14,3));
              if(v>0){letra('+1',136,45,34,oro);estallido(504,143,v);}
            }
            trazo([x+45,y-18,x-29,y+24,x-19,y+6,x-43,y-8],blanco,4);linea([x-19,y+6,x+45,y-18],'#51879f',4);
          }else{diana(378,133,1.5);const x=145+233*f;
            if(id==='s:yabusame'){
              aro(378,133,84,listo?verde:azul,7);
              linea([114,228,142+166*a,228],'#7e392f',8);
              trazo([132+166*a,216,164+166*a,228,132+166*a,240],oro,4);
            }
            aro(x,133,30,tinta,4);
            linea([x-49,133,x+49,133],blanco,4);linea([x,87,x,179],blanco,4);
            if(listo)estallido(x,133,a);}
          break;
        }
        case 'd:zen': {
          aro(320,136,90,tinta,15);c.beginPath();c.arc(320,136,90,-pi/2,-pi/2+tau*u);pintar(null,oro,9);
          letra([5,9,11][paso]+' s',320,136,53);break;
        }
        case 'd:sushi':case 'e:mamoru': {
          const h=id==='d:sushi'; const x=h?510-190*curva(v):167+297*(listo?1-a:curva(z/2));
          if(h){caja(0,152,640,49,tinta,3);aro(320,128,69,listo?oro:blanco,9);pieza(x,133,1,0,()=>{
            disco(0,0,51,blanco,29,4);caja(-51,-42,102,43,rojo,14,4);cada(3,i=>linea([-41+i*23,-7,-19+i*23,-36],blanco,5));});}
          else{gato(121,178,.7);gato(504,168,.91,azul);
            const y=154-69*sin(pi*sat(z/2));bola(x,y,18,oro);
            pieza(448,174,1,listo?-.89*a:.24,()=>{trazo([0,0,-55,-52,-19,-76,33,-72,62,-43],rojo,4);chispa(0,-49,15);});}
          break;
        }
        case 'e:ninja': {
          const x=125+243*curva(z/2);
          caja(368,180,151,56,oro,13,5);caja(382,181,123,54,blanco);
          disco(378,152,121,listo?'#fffedda1':'#efdb6a75',93);aro(378,149,109,listo?blanco:oro,6);
          gato(x,148,.8);cada(4,i=>disco(x-38+i*26,151+16*sin(t+i),29,'#686c89b8'));
          if(listo){estallido(366,147,u);letra('¡Fuera!',357,114,38,oro);}
          break;
        }
        case 'e:taue':case 's:bonsai': {
          const flor=id==='e:taue';
          if(flor){disco(195,197,98,azul,44,4);gato(195+84*curva(z-1),141,.8);if(!listo)letra('×3',195,198,33,verde);}
          cada(4,i=>{const x=(flor?348:140)+i*(flor?62:122);
            linea([x,221,x,158],tinta,9);disco(x-17,183,17,'#32df9e',9,3);disco(x+17,183,17,'#43d38b',9,3);
            if(flor?listo:i>=Math.floor(v*4))disco(x,137,21,verde,24,4);
            if(!flor&&i===Math.floor(v*4))aro(x,137,40+8*sin(pi*v*4),oro,5);
          });break;
        }
        case 's:kakigori': {
          tazon(320,211,azul,1.19);cada(3,i=>{if(i<=paso)caja(241+(paso===i?91*(1-a):0),162-i*43,158,46,[blanco,rojo,azul][i],17,4);});break;
        }
        case 's:takoyaki': {
          caja(160,28,320,215,tinta,21,5);
          cada(12,i=>{const x=207+75*(i%4),y=68+66*Math.floor(i/4),borde=(i%4===0||i%4===3)&&(i<4||i>7);
            bola(x,y,27,borde&&!listo?blanco:oro);
            if(i===(listo?11:paso?6:5))aro(x,y,33+pulso*2,verde,4);});break;
        }
      }
      // Los tres versos se pueden leer incluso con el movimiento reducido.
      caja(236,268,168,6,'#897192',3);
      caja(236,268,paso*84,6,oro,3);
      cada(3,i=>{
        const x=236+i*84;
        disco(x,271,19,i===paso?oro:'#555778',19,4);
        c.font='1000 24px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
        c.fillStyle=i===paso?tinta:blanco;c.fillText(String(i+1),x,272);
      });
      letra(guiones[id][paso],320,316,35);
    }
    escena.pasos=guiones[id];
    return escena;
  }
  G.FZ_EDICIONES = {fichas, vestir, teatro};
})();
