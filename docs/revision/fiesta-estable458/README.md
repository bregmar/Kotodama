## Cambios

- `fiesta.js` recoge las piezas temporales del tablero al terminar la ronda, protege las fichas, los dados y los materiales compartidos y vacía las escenas de transición antes de abrir los retratos.
- `fiesta-look.js` libera los destinos de posprocesado que la vista dividida deja de usar en móvil.
- `tools/fiesta-ciclos458.html` reproduce la transición en WebGL. `tools/fiesta-tablero458.js` comprueba reutilización y cierre.

## Pruebas

En Chromium con WebGL por software, 25 ciclos sintéticos con una pieza temporal y dos escenas por ciclo. Los máximos adicionales al abrir el podio pasan de 27 geometrías, 29 texturas y dos escenas pendientes a cero en los tres contadores. Tras el fundido quedan cero texturas adicionales frente a 25. En Node, 50 cambios de padre y 150 liberaciones únicas. También pasaron las pruebas de cadencia, estabilidad, descanso y retirada.

Pendiente comprobar 25 rondas de Kinkaku-ji con sonido, mando y tacto en iPhone y iPad reales. Este ensayo no mide memoria física ni confirma la causa del cierre comunicado.

## Comparativa

**Antes · v456**

![Antes · v456](./antes.jpg)

**Después · mismos 25 ciclos**

![Después · mismos 25 ciclos](./despues.jpg)
