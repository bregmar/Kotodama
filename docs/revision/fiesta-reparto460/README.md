# Fiesta · Cada personaje reacciona a su manera en el tablero

Neko tantea dos veces con la pata. Kappa compensa el peso del plato y ayuda con la mano libre. Tengu ladea el pico hacia el abanico. Cuando un compañero pierde fichas, el vecino que puede verlo vuelve la mirada hacia él. Quienes llevan espada o abanico conservan el agarre. Al comprar, el personaje examina lo que acaba de conseguir.

## Cambios

- `fiesta-anim.js` añade 18 gestos para recibir fichas, perderlas, comprar y obtener un sello. Combina la postura de espera con el historial de duelos y victorias en pareja. Alterna los gestos por ronda sin consumir números aleatorios.
- `fiesta.js` elige un interlocutor cercano según orientación, altura y afinidad. Las pérdidas pequeñas dejan tiempo a la expresión individual. Las casillas de una ficha alternan festejo y recogida. La voz conserva su propio ritmo.
- `caras.js` coordina cejas y mirada con el movimiento del cuerpo. Una pérdida cierra los dos párpados en los modelos que tienen los ojos abiertos.
- `fiesta-rig.js` alinea las piernas de Tengu con las huellas. Sus plumas y el abanico desviaban el eje del cuerpo hacia un lado.
- `fiesta-hakuryu.js` mueve iris y bigotes de Hakuryū cuando presencia un suceso. `tanuki-host.js` deja que Tanuki dirija los ojos al siguiente punto antes de levantar el farol.
- `fiesta-feria.js`, `fiesta-nara.js` y `fiesta.js` distinguen las compras de las penalizaciones en el puesto de la feria, las galletas de Nara, la tienda y el goshuin. Se conservan precios y saldos.
- `tools/fiesta-reparto460.js` comprueba los gestos y el paso de la expresión a la malla.
- `tools/fiesta-sandalias460.js` mide la separación entre las suelas de Tengu y Samurái en sus propios modelos.
- `tools/fiesta-nidos456.js` verifica que solo se celebre la compra que se ha realizado, incluso al aplicar el descuento del compañero.

## Comparación visual

Capturas de ensayo en Chromium con WebGL. Los modelos y animaciones son los de la partida, aislados por parejas con cámara fija, una secuencia reproducible y reloj a 30 Hz. La lámina conserva el mismo encuadre y el mismo momento de la pérdida en cada pareja en las dos versiones. Se ocultaron el tablero, el marcador y los efectos de monedas para ver la cara y las manos.

### iPad simulado · 1180 × 820

Antes, versión 2.53.

![Antes de la mejora, dos parejas](./ipad-antes.jpg)

Después.

![Tengu y Samurái, Neko y Kodama](./ipad-despues.jpg)

### iPhone simulado · 390 × 844

Antes, versión 2.53.

![Antes de la mejora, dos parejas](./iphone-antes.jpg)

Después.

![Tengu y Neko pierden fichas](./iphone-despues.jpg)

## Verificación

Ejecutar `node tools/fiesta-reparto460.js`. La prueba recorre los 18 perfiles en los dos papeles y tres direcciones, con cuatro sucesos. Comprueba los pesos de los párpados en Tengu, Fénix, Inoshishi, Neko y Kappa a 30, 60 y 120 Hz. También comprueba a Tanuki, las compras y la reducción de movimiento.

Ejecutar `node tools/fiesta-sandalias460.js`. En 75 muestras de la pose de espera y la reacción de cada modelo, el mayor desnivel entre los apoyos de Tengu pasó del 1,76 % de su altura al 0,36 % con el mismo gesto. La prueba toma los 601 vértices de las huellas. La separación lateral mínima fue del 8,8 % de la altura de Tengu y del 11,4 % de la de Samurái.

En una muestra de 205.380 longitudes de arista de la malla de Tengu (12 animaciones, cinco instantes de cada una), 138 superaban a la vez el 50 % de estiramiento y un alargamiento del 1,4 % de la altura del personaje. Con la corrección de las piernas quedan 13, localizadas en el puñetazo, el salto y la caída.

Pasaron además las pruebas de las patas de Neko, recepción, espera, miradas, expresiones, historial, compás, zancada, signos de manga, bigotes, encuentros, rivales y feria nocturna.

En una partida se puede comparar una pérdida en casilla roja con el pago de un objeto, observar a dos compañeros durante un turno largo y volver a tirar antes de que termine la respuesta. La opción de movimiento reducido se respeta. Queda validar los primeros planos y la estabilidad en Safari de iPhone y iPad físicos.
