# Los diez secretos de Fiesta

Esta guía distingue lo que se puede jugar en Kotodama 3.0, lo que entra en las ramas de revisión de diciembre y las ideas que aún no tienen código. Las normas de las propuestas están abiertas a pruebas. El objetivo es que en cada tablero la familia descubra un lugar o una forma distinta de jugar.

## Los cinco viajes y transformaciones

| Tablero | Cómo encontrarlo | Qué cambia | Estado |
|---|---|---|---|
| Sensō-ji, Asakusa | Busca la travesía en barco por el Sumida. | Una grulla conduce a Miyajima. Visita la isla, busca el goshuin de la grulla y vuelve por el torii del agua. | Viaje existente, `fiesta-miyajima.js`. |
| Shibuya | La ciudad enciende su salón de juegos durante la partida. | El tablero y las fichas se convierten en pixel art y los minijuegos pasan al repertorio Arcade. Conservas objetos, sellos y fichas. También existe el último tren. | Mundo pixelado existente, `fiesta-pixel.js`. Cambios del tren en #972 y de reacciones en #975. |
| Kinkaku-ji, Pabellón Dorado | Entre todos, pasad por azules sin marcar. Hay tres carpas que cambian de sitio y cada jugador encuentra como máximo una por turno. | Al empezar la ronda siguiente a la tercera carpa, la cámara atraviesa el reflejo. Hasta cinco rondas de dados, azules y rojas al doble para todos. Las compras y los pasos extra conservan su coste y su valor. | En revisión en #979. |
| Arakurayama Sengen, monte Fuji | Tras la floración, busca la puerta de Sora. El contador indica cuántas rondas quedan para subir. | Cada persona puede entrar una vez. Las 14 losas se recorren con dados en varios turnos. La puerta dura hasta siete rondas y se reserva la última para volver. Cerrar la entrada no expulsa a los pasajeros. El altar ofrece un sello con cuatro fichas de descuento o un regalo de tres fichas. | En revisión en #980. |
| Ginkaku-ji, Pabellón Plateado | La primera compra del templo retira el color. Mira el gris antes de elegir desvío. | La primera visita a cada zona suma un punto. Al pintar 15 de 23 se propaga el color y gana un sello cada líder con puntos. La siguiente compra vuelve a activar el efecto. Al finalizar la partida, un ciclo incompleto con puntos se premia tras el minijuego final. | En revisión en #981. |

## Cinco propuestas para transformar los otros tableros

### Parque de Nara · A la altura del rocío

Ya se puede llevar galletas al ciervo blanco. En la nueva aventura, al compartir la tercera galleta de la mesa, cae una gota sobre el trébol del árbol milenario. La cámara sigue la gota hasta el suelo y, cuando salpica, todos miden lo mismo que una semilla. La hierba forma arcos, una flor se vuelve parasol y el ciervo pasa tan cerca que se ve la textura de la nariz.

Durante tres rondas se juega en una ruta común entre las raíces. Una hoja a lomos de un escarabajo lleva más lejos. El borde de un estanque permite recoger rocío para llevarlo hasta una campanilla. Cada jugador elige avanzar o reunir gotas. Los pétalos muestran cuánto falta para que el trébol devuelva a todos su tamaño. Al regresar, cada uno conserva la posición de partida y el premio que eligió. Esta sería la siguiente producción por su contraste de escala y la facilidad para orientarse.

### Katsuō-ji · Las siete caras del deseo

El templo ya tiene la torre y el taller de darumas. Al caer la torre por primera vez, el daruma mayor se abre y deja ver un pueblo de madera lacada dentro de otro. Cada vez que alguien pinta un ojo aparece una nueva calle interior. Antes de elegir, se ve qué puerta conduce a un objeto y cuál acerca al templo. Quien cierre la séptima cara hace una reverencia y abre la salida para todos. La ruta normal permanece disponible.

### Namba Yasaka · El teatro dentro del león

El león ya baila y ruge. En un rugido especial, su boca se abre como el telón de un teatro de papel. Las sombras de los jugadores cobran vida al otro lado del papel. Una sombra repite la última tirada de su dueño y pisa una de dos palancas. Antes de tirar se puede cambiar de escenario o dejar que la sombra abra el paso. Una función breve, sin preguntas y con los destinos dibujados sobre la escenografía.

### Kasuga Taisha de noche · El río de las constelaciones

Las linternas y el fantasma ya están en el bosque. Al encender tres faroles distantes, las luciérnagas dejan el suelo y dibujan una constelación que se vuelve puente sobre los cedros. Con la misma tirada puedes seguir arriba por un atajo o descender a devolver luz a un farol apagado a cambio de un objeto. La luna muestra las rondas que faltan para que amanezca. Al cerrarse el puente, quienes viajan por él terminan su recorrido.

### Zōjō-ji · El invierno de las mil bufandas

Ya se puede abrigar a los jizō en la madriguera del conejo. Al colocar el tercer gorro, un hilo rojo se desenrolla por el jardín nevado y conecta las estatuas como una vía de trineo. En cada bifurcación elige frenar para entregar una bufanda o seguir deslizándote hacia una salida señalada. Al final las bufandas forman una carpa gigante sobre la Torre de Tokio y cada entrega enciende una de sus escamas.
