# Una partida de Fiesta en Apple TV

Compárese el mismo punto de Sensō-ji con el mismo encuadre y la misma semilla. Las capturas proceden de una escena de prueba en WebGL con los guiones exportados. Se necesita un Apple TV para revisar la composición final con Metal.

| Antes del cambio | Última ronda |
| --- | --- |
| ![Sensō-ji de día](antes0.jpg) | ![Noche de los cien faroles](despues0.jpg) |

[Ver la presentación de rivales y la crónica en vídeo](recuerdos.mp4). El vídeo es una muestra sin sonido de 11,6 segundos. Usa jugadores y resultados de ejemplo. La partida real conserva los datos de los sucesos y compone las escenas al final, sin grabar vídeo.

| Se reencuentran dos rivales | Una victoria por centésimas | Cambio de fortuna |
| --- | --- | --- |
| ![Duelo](c0.jpg) | ![Victoria por poco](c1.jpg) | ![Robo](c2.jpg) |

| Shibuya después de una victoria | Shibuya en la última ronda |
| --- | --- |
| ![Ganador](false.jpg) | ![Reparto](true.jpg) |

## Qué buscar al jugar

- El dado atrae la mirada y la mano alta marca el impacto. Las pendientes inclinan el torso. Al perder, Neko mueve la cola, el samurái cierra los ojos y el dragón exhala una brasa. Los rivales que acaban de compañeros se miran antes de juntar las manos.
- La escena de rivalidad necesita dos encuentros recientes de la pareja. Se omite con aliados y papeles secretos. Hay un intervalo de tres rondas entre presentaciones. El botón de continuar sigue al mando indicado.
- En Sensō-ji, los visitantes del entorno aplauden al conseguir un sello. En Nara los ciervos cercanos se aproximan y vuelven a su lugar. En Shibuya la pantalla muestra al ganador o equipo.
- Las mascotas descansan, imitan la inclinación de la cabeza, celebran y consuelan. Pueden saludar a un compañero de casilla. La cinta y el adorno de hojas reconocen logros sin añadir poderes.
- En la segunda mitad, el último con desventaja suficiente puede obtener dos monedas extra en una única casilla azul ordinaria. No se multiplica con el lago, la luz ni Sui y se excluye la carrera de Daruma.
- Las últimas rondas incluyen faroles en Sensō-ji, pétalos en Chūreitō, reflejos de oro en Kinkaku-ji, luz de luna en Ginkaku-ji, luciérnagas en Nara, abanicos en Yasaka, bronce en Kasuga, molinillos en Zōjō-ji, pantallas en Shibuya y telón en Kabuki. Katsuō-ji cambia al obtener el quinto sello. La mezcla cambia de nuevo a mitad del orden de juego. Se mantienen las grabaciones del reparto y la música existente.
- Antes de los premios se muestran hasta cinco recuerdos de la mesa, según lo sucedido. El líder en ese momento puede cambiar al repartir los premios. La crónica y la presentación de rivales admiten omisión y respetan el movimiento reducido.

## Pruebas y límites

La prueba de exportación se ejecuta con bash apple/FiestaNativa/Exportar/revisa.sh desde la raíz. PruebaGuardado/relatos.cjs coteja los 131 perfiles en español e inglés, los 95 guiones de repetición ordinarios y el montaje y liberación de los siete incorporados. Las cuatro familias de encuadres se aplican cuando el juego admite cámara ajustable. En los escenarios con cámara fija se respeta su composición. La velocidad individual sólo cambia en ritmo tranquilo o para los rivales principiantes de Arcade. Las palas y los dos modos de fútbol reciben además ajustes de física o control.

En Chromium, un banco de pruebas adaptado de tools/fiesta-juegos-cpu.py con guiones de tvOS completó 46 juegos de grupo, 16 de equipos, 18 duelos y 15 premios. Las pruebas con arrozales y barriles se repitieron tras incluir geo.js en ese banco. El simulador de Arcade terminó los 36 títulos en nivel inicial. Esta cobertura comprueba la lógica. Quedan por probar la diversión con niños, los mandos físicos, las cámaras en movimiento, las voces en los altavoces del televisor y la cadencia en el dispositivo.

La prueba de las nuevas funciones simula 25 rondas en 11 tableros, 1 100 turnos con serialización del álbum y 66 000 cuadros de lógica. El máximo observado del álbum de prueba fue 314 caracteres. El lote ambiental admite hasta 112 elementos, baja a 24 bajo presión y se oculta en modo de rescate. No hay una segunda cámara de reflejos.

### Comparación aislada de Arcade

Para repetirla, ejecutar en procesos independientes con la misma versión de Node, alternando exportaciones. Se descartan las primeras dos pasadas. Cada ejecución mide 108 partidas. Se indican medianas de tres ejecuciones por versión en el entorno Linux.

    node --expose-gc apple/FiestaNativa/PruebaFluidez/compara-arcade.cjs RUTA_AL_JUEGO_EXPORTADO

| JS de Arcade | Base de #1122 | Esta rama |
| --- | ---: | ---: |
| Cuadros simulados en tres ejecuciones | 536 220 | 536 184 |
| Percentil 95 por paso | 0,012735 ms | 0,012231 ms |
| Percentil 99 por paso | 0,062451 ms | 0,042864 ms |
| Memoria del montón de JS tras la última recolección | 5 671 KiB | 5 574 KiB |

La variación entre procesos es apreciable. En una medición preliminar concurrente el percentil 99 fue peor. Estas cifras excluyen dibujo, sonido, GPU y memoria de texturas. No permiten predecir los FPS en tvOS ni descartar tirones. Para probar la regresión en el televisor, alternar la base y esta rama en el mismo dispositivo con el medidor activo. Comparar entrada, lanzamiento triple, final de ronda, ruleta, repetición, cambio de tablero y entrega de premios. Repetir con una interrupción y reanudación.
