# Fiesta · Cuando Neko saluda, Kappa contesta

Al coincidir en una casilla se escucha al visitante y, tras una respiración de 68 ms, al compañero. La conversación cabe en el gesto que ya hacía la pareja. El juego alterna quién comienza. La historia entre ambos decide si hay un reencuentro, una revancha, una muestra de ánimo o un saludo casual.

[Escuchar antes](./antes.mp3) · [Escuchar después](./despues.mp3) · [Nueve parejas con los 18 personajes](./reparto.mp3)

En las dos primeras muestras se oye a Neko con Kappa, Fénix con Samurái, Hakuryū con Kodama, Tanuki mientras avanza el texto y el zorro con el botín. La tercera intercala español e inglés. El audio procede del motor de Fiesta con sus tomas y sus propias interjecciones sintetizadas. Se acortó el silencio entre ejemplos y se conservó el volumen de cada uno. La prueba aísla las voces de la música y del tablero.

## Cambios

- `voces.js` adapta la dicción de cada personaje al ánimo y a la situación en la partida. Varían la entrada de las consonantes, los acentos y el final de cada frase. La boca sigue el tiempo efectivo de las sílabas, incluida la latencia de salida. Tanuki distingue preguntas, exclamaciones y pausas. El zorro tiene su propia respuesta incluso si no se ha podido cargar su toma.
- Las conversaciones aprovechan primero las tomas cortas en memoria. Si faltan o son demasiado largas, se sintetizan interjecciones con el timbre de cada personaje. El azar de las voces es independiente de los dados y los premios. Se reutilizan las grabaciones del proyecto. No se añadieron bibliotecas ni grabaciones externas.
- `fiesta-tienda.js`, `fiesta-premio.js` y `fiesta-ronda.js` coordinan el turno de palabra con los personajes. Una locución anterior que llega tarde ya no puede interrumpir la nueva. Se ajustó el volumen del anuncio de ronda y se limitó su caché a tres avisos decodificados. El presentador, Tanuki, los comentaristas y los guías de la travesía tienen 14 curvas de entonación que conservan la duración de las frases.
- `fiesta-oido.js` retira voces y respuestas pendientes al salir del tablero.

## Comparación

Capturas del banco de escucha en Chromium con el motor de la versión 2.55 y el nuevo. La onda turquesa representa el audio. Las líneas dorada y rosa siguen la apertura de cada boca. El valor a la derecha es el pico de la señal digital.

| Formato simulado | Antes | Después |
| --- | --- | --- |
| iPad horizontal, 1180 × 820 | [Ver](./antes1180.jpg) | [Ver](./despues1180.jpg) |
| iPad vertical, 820 × 1180 | [Ver](./antes820.jpg) | [Ver](./despues820.jpg) |
| iPhone, 390 × 844 | [Ver](./antes390.jpg) | [Ver](./despues390.jpg) |

## Comprobaciones

- `node tools/fiesta-matices462.js` simula 288 conversaciones en español e inglés sin red, con 112 ms de retardo de salida. Las dos voces respetaron su turno. La conversación más larga de ese ensayo duró 862 ms. Se verificaron además las 14 curvas de locución, las interrupciones y la caché del anuncio durante 25 rondas simuladas, con un máximo de tres tomas y cero al ocultar la página.
- Con `python3 -m http.server`, abrir `tools/fiesta-matices462.html?todo` y pulsar **Escuchar la secuencia**. La prueba con `OfflineAudioContext` a 24 kHz produjo 113 mezclas estéreo entre ejemplos, conversaciones con y sin caché y reacciones sin conexión. El mayor pico aislado fue de −7,5 dBFS.
- Se verificaron también dicción, visita, turnos de palabra, pausa, recuperación, efectos de la grada y expresiones.

Para Claude queda escuchar una partida larga en iPad y iPhone físicos con altavoces y auriculares Bluetooth. Conviene comprobar el cambio rápido entre tienda, minijuego y ronda, la comodidad del volumen con música y la sincronía tras suspender Safari. La síntesis de respaldo ofrece interjecciones y no recita frases completas.
