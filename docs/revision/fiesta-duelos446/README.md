# Fiesta · 15 duelos, tres juegos de equipo y tres de grupo

## Duelos

| Juego | Qué cambia al jugar | Archivo |
|---|---|---|
| ¡Arriba la Roja! | Seis puntos o ventaja en la ronda catorce, con última señal sin amagos y desempate. La pista del botón acompaña la orden real durante toda la partida. Si ambos siguen a cero tras tres rondas, Tanuki deja de amagar hasta que alguien puntúe. | fiesta-minis-hata.js |
| ¡El Gato Distinto! | Tres aciertos o ventaja tras seis búsquedas, con desempate sin cortinas. La CPU espera a que la cortina descubra el dibujo. Una elección equivocada queda atenuada y repetirla ya no provoca otro bloqueo. | fiesta-minis-vs2.js |
| ¡Fuera, Oni! | Un aro anticipa el giro de la máscara. Se alarga la exposición y se ignora el disparo de canto sin consumir la recarga. | fiesta-minis-vs.js |
| ¡MEN! | La apertura de guardia enciende el destello dorado de ambos cascos. En el choque se comparan los milisegundos de reacción o la salida anticipada. | fiesta-minis3.js |
| Avioncitos de Papel | Una guía recorre cada pista a la distancia exacta de la carga. Cambia a verde dentro del blanco y se aparta al despegar. | fiesta-minis-vs.js |
| Diez Segundos Zen | Tres pulsos enseñan la cadencia antes de ocultar el reloj. La CPU registra su instante de decisión, sin redondear al fotograma siguiente. | fiesta-minis-vs2.js |
| El Tronco del Estanque | Se distinguen el viento normal y las ráfagas fuertes. La fuerza crece durante 120 ms y se disipa durante 180 ms en ambos troncos. | fiesta-minis-vs.js |
| Hanetsuki | El aro avisa del contacto y admite adelantar la devolución hasta 60 ms. La pelota espera a llegar a la pala antes de rebotar. | fiesta-minis-hane.js |
| Kaiten Sushi | El aro anticipa el plato correcto. Mientras el pedido siga igual sale al menos una pieza útil por cada tres platos nuevos. | fiesta-minis-vs.js |
| Karuta Rayo | Palabra en kana, lectura y traducción visibles junto a las cartas. Ambos atriles tienen la misma distribución de las cuatro opciones. | fiesta-minis3.js |
| Martillazo | La pieza activa se ilumina. Tras un fallo el indicador recorre más despacio el tramo verde y permite recuperar el ritmo. | fiesta-minis3.js |
| Molinetes al Viento | Un trazo diagonal indeciso no penaliza. También se aceptan gestos cortos al levantar el dedo y se genera una sola estela por gesto. | fiesta-minis-vs2.js |
| Onigokko | Girar transversalmente cerca del oni da un impulso de 280 ms con polvo en los pies. Se recarga en 1,1 s para evitar encadenarlo sin pausa. | fiesta-minis-vs2.js |
| Pum-Mochi | Se ignora el doble toque accidental al recoger el mazo si la mano está fuera. El segundo golpe distingue rebote, preparación y contacto por color. | fiesta-minis-mochi.js |
| Tira-Tira | Se comparan los tirones y el desplazamiento en tiempo real. La cinta reacciona al esfuerzo, la soga se recoge al final y los pies permanecen apoyados. | fiesta-minis3.js |

## Equipos y grupo

| Juego | Qué cambia al jugar | Archivo |
|---|---|---|
| ¡Wasshoi! | Cada cuatro pasos consecutivos a compás hay un pequeño impulso sin superar el límite de velocidad. Equivocarse corta la racha de ambos equipos por igual. | fiesta-eq-mikoshi.js |
| Arrozal en Equipo | Se distinguen siembra y recuperación. En cada salto se ven por separado la ganancia y la pérdida rival. En grados superiores la CPU valora ese intercambio al planear saltos. | fiesta-eq-taue.js |
| Kemari en Pareja | El pase de oro describe un globo más alto y dura 130 ms más. Se conserva la misma ventana para el triple perfecto. | fiesta-eq-kemari.js |
| ¡A Separar la Basura! | Tandas compartidas de 16 objetos diferentes, ocho por cubo, sin triples del mismo lado. Al repasar un error, el cubo correcto abre la tapa. | fiesta-minis-grupo2.js |
| ¡Gooong! | Dos pulsos de luz anticipan el encuentro de los aros. El color distingue anticipación, precisión y retraso. El tiempo de la CPU se procesa antes del cierre del golpe. | fiesta-minis4.js |
| Salta los Barriles | Las llegadas quedan separadas al menos 950 ms para poder aterrizar. Dos flechas marcan la zona de impulso y cambian de color al saltar. Se eleva la cámara para despejar el carril superior. | fiesta-minis-taru.js |

Las pistas de `fiesta-como.js` explican el impulso de equipo, el aro de giro, el color de la pista de vuelo y los demás avisos de juego.

## Comparación en Chromium

Capturas de la partida con un jugador local, rivales automáticos y reloj controlado. Se usó el mismo tamaño, semilla e instante de la acción en cada pareja.

| Pantalla | Antes | Después |
|---|---|---|
| Tira-Tira · 1180 × 820 | [Ver](cuerda-antes-1180.jpg) | [Ver](cuerda-despues-1180.jpg) |
| Karuta · 820 × 1180 | [Ver](karuta-antes-820.jpg) | [Ver](karuta-despues-820.jpg) |
| Tira-Tira · 390 × 844 | [Ver](cuerda-antes-390.jpg) | [Ver](cuerda-despues-390.jpg) |
| Salta los Barriles · 390 × 844 | [Ver](taru-antes-390.jpg) | [Ver](taru-despues-390.jpg) |

## Verificación

- `node tools/fiesta-ritmo-duelos.js` comprueba 500 tandas de reciclaje y barriles, 18 000 platos y gestos cortos, ambiguos, duplicados y de otro dedo.
- Pasaron `node --check`, `git diff --check` y las pruebas de `tools/` llamadas `fiesta-circuito.js`, `fiesta-duelos.js`, `fiesta-duelos-limites.js`, `fiesta-equipos-turnos.js`, `fiesta-retos.js`, `fiesta-familias.js` y `fiesta-juegos-encuadre.js`.
- En Chromium a 390 × 844 los 21 juegos terminaron con CPU de nivel 1, semilla 121117 y reloj acelerado. No hubo errores de consola, excepciones, marcadores detectados fuera de pantalla ni controles residuales en el cierre. La simulación desactiva audio y dibujo continuo, así que no mide fluidez.
- Quedan por valorar con una familia en iPad físico la dificultad, la comodidad de los gestos y el rendimiento sostenido.
