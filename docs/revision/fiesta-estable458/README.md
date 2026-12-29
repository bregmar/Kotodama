## Cambios

- `fiesta.js` recoge las piezas temporales del tablero al terminar la ronda, protege las fichas, los dados y los materiales compartidos y vacía las escenas de transición antes de abrir los retratos.
- `fiesta-look.js` libera los destinos de posprocesado que la vista dividida deja de usar en móvil.
- `tools/fiesta-ciclos458.html` reproduce la transición en WebGL. `tools/fiesta-tablero458.js` comprueba reutilización y cierre.

## Pruebas

En Chromium con WebGL por software, 25 ciclos sintéticos con una pieza temporal y dos escenas por ciclo. Los máximos adicionales al abrir el podio pasan de 27 geometrías, 29 texturas y dos escenas pendientes a cero en los tres contadores. Tras el fundido quedan cero texturas adicionales frente a 25. En Node, 50 cambios de padre y 150 liberaciones únicas. También pasaron las pruebas de cadencia, estabilidad, descanso y retirada.

En dos simulaciones aceleradas de Kinkaku-ji con cuatro participantes se completaron 25 rondas, 100 turnos y 32 minijuegos por partida, sin excepciones. La segunda registró 1 527 pulsaciones procedentes del mando simulado y 1 642 táctiles, con 15 pausas por desconexión y recuperación. Web Audio estuvo activo en las 161 muestras. La primera pasada no registró controles al ocultar la página. Se repitió manteniendo la visibilidad. En ambas se omitió el dibujo 3D continuo y se redujeron las actualizaciones decorativas. Las cifras de WebGL proceden exclusivamente del ensayo separado de ciclos.

Pendiente comprobar 25 rondas de Kinkaku-ji con sonido, mando y tacto en iPhone y iPad reales. Este ensayo no mide memoria física ni confirma la causa del cierre comunicado.

## Comparativa

**Antes · v456**

![Antes · v456](./antes.jpg)

**Después · mismos 25 ciclos**

![Después · mismos 25 ciclos](./despues.jpg)
