# Fiesta en Kinkaku-ji · Control de partidas largas

Pruebas de desarrollo del 27 de diciembre de 2026. Dos recorridos en Chromium para Linux con cuatro participantes automáticos, cada uno de 25 rondas y 100 turnos. Los dos llegaron al ganador y salieron del tablero sin errores de consola ni excepciones de página. Los totales de minijuegos incluyen duelos y premios.

## Alcance de las pruebas

- La primera columna de juegos corresponde al ensayo de integración en curso de los cinco frentes. Se ejecutaron 36 minijuegos con movimiento reducido, el audio apagado y sin dibujar los fotogramas de WebGL. Después hubo ajustes en el audio y la altura de la tarima de los premios y una corrección independiente de la visibilidad del puente. Se verificaron por separado.
- La segunda columna corresponde al control de la versión 2.27 con 36 minijuegos. Se dibujaron muestras WebGL por software en los cambios de escena y al comenzar cada ronda con sombras y posprocesado apagados. El contador de Three se leyó al inicio de la ronda antes del siguiente dibujo. Tras cerrar, el renderizador principal indicó cero geometrías y cero texturas.
- Se aceleró el reloj, se pulsaron las confirmaciones de las pantallas y se omitieron descargas de medios no disponibles en la copia de pruebas. Las columnas de recursos indican cantidades de objetos y no bytes. Los valores tempranos reflejan también la carga inicial. No se midieron los FPS de un iPad ni se determinó la causa de un cierre de Safari.

## Registro por ronda

| Ronda | Integración | Control WebGL | Geometrías | Texturas |
| --- | --- | --- | ---: | ---: |
| 1 | `avion`, `tronco`, `cucharon` | `otoshi`, `kusudama` | 524 | 72 |
| 2 | `maneki`, `hane`, `suzu`, `pachinko` | `cuerda`, `kemari` | 544 | 79 |
| 3 | `taiko` | `taue` | 590 | 83 |
| 4 | `grulla`, `kasa` | `zen` | 601 | 86 |
| 5 | `taru` | `kanabo` | 600 | 86 |
| 6 | `ninja` | `mikoshi` | 602 | 87 |
| 7 | `kemari` | `yukidaruma` | 605 | 89 |
| 8 | `mamoru` | `temizu` | 608 | 88 |
| 9 | `mikoshi` | `somen` | 610 | 89 |
| 10 | `taue` | `taue` | 607 | 90 |
| 11 | `toro`, `kaze`, `bola` | `toriicielo` | 607 | 90 |
| 12 | `zen`, `yukigassen` | `shodo`, `ninja` | 609 | 89 |
| 13 | `memoria` | `caballitos` | 610 | 90 |
| 14 | `mikoshi` | `memoria` | 604 | 90 |
| 15 | `otoshi`, `zen` | `kemari` | 604 | 91 |
| 16 | `hanabi` | `taue` | 604 | 90 |
| 17 | `kanabo` | `hane`, `tronco`, `shinkansen` | 610 | 90 |
| 18 | `caballitos` | `kendo`, `mikoshi` | 608 | 90 |
| 19 | `sensu` | `linternas` | 610 | 90 |
| 20 | `toriicielo` | `taue` | 610 | 90 |
| 21 | `gomi` | `temizu`, `kemari` | 610 | 90 |
| 22 | `kane` | `bonsai`, `hanabi` | 610 | 90 |
| 23 | `mamoru` | `mochimaki`, `mikoshi` | 604 | 89 |
| 24 | `mame`, `temizu` | `zen`, `mamoru` | 610 | 89 |
| 25 | `carritos` | `kakigori`, `pesca` | 607 | 90 |

## Comprobación en el iPad

1. Tras integrar la mejora, abre en Safari [Kotodama con el medidor local](https://bregmar.github.io/Kotodama/?rendimiento=1). El botón de frecuencia abre y oculta la vista. Ocúltala mientras juegas.
2. Juega en Kinkaku-ji con cuatro participantes y 25 rondas. Comprueba la compra y el uso del dado con el dedo. En otra ronda, bloquea la pantalla y vuelve al juego con el mando.
3. Tras la ronda 16 y al terminar guarda el CSV por ronda. El número en Hz mide los intervalos del navegador. Un pico durante una transición no equivale al rendimiento de toda una ronda.
4. Si la app se cierra, abre el enlace en el mismo dispositivo y navegador antes de comenzar otra partida. Pulsa «Partida anterior» para descargar el último registro disponible. Una pestaña privada o un contenedor de almacenamiento distinto podrían no tener la copia.
5. «Finalizar» detiene la medición y borra la copia local del medidor. El informe no contiene nombres ni identificadores de perfiles y no se envía automáticamente.
