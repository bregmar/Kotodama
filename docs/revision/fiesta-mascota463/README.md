# Fiesta · Los compañeros del nido

Kohi, Sui y Mugi salen de un cascarón en un paisaje al atardecer. En cada turno el compañero del jugador activo flota a su lado. Sigue la marcha, cambia de hombro para dejar sitio y celebra al conceder la ayuda. El descanso limita la ventaja, mientras que el compañero sigue presente hasta el final.

| Kohi | Sui | Mugi |
| --- | --- | --- |
| ![Kohi](./modelo-620-0.jpg) | ![Sui](./modelo-620-1.jpg) | ![Mugi](./modelo-620-2.jpg) |
| Añade un paso si sale un 1 o un 2 con un solo dado. | Da una ficha más en azul o evita perder una en roja normal si se tienen tres. | Descuenta una ficha en tienda o sello sin rebaja cuando cuesta dos o más. |

## Qué cambia

- `fiesta-cuentos.js` construye cada mascota con geometría original, color por vértice y piezas articuladas. Cabeza, ojos, patitas, alas y cola responden al movimiento. La eclosión usa el mismo renderizador del tablero y se retira al terminar o salir. El turno mantiene una sola mascota visible, con hasta diez mallas y sin luces nuevas.
- `fiesta-cuentos.css` distribuye hasta cuatro nacimientos y sus instrucciones según el tamaño de pantalla. Las ayudas indican la ronda de activación, los usos o el descanso.
- `tools/fiesta-mascota463.js` comprueba los modelos, la cámara, la colocación, la ayuda y la limpieza de recursos.

Se mantienen las partidas guardadas y los precios. La primera ayuda está disponible desde la ronda 6, o desde la penúltima si llega antes. En partidas de 15 rondas o más se permite una segunda ayuda tras seis rondas de descanso. En modo ahorro o rescate la ficha sigue explicando la ventaja sin montar la escena 3D. La opción de movimiento reducido conserva la presentación con pose fija.

## Comparación en Kinkaku-ji

| Momento | Antes | Después |
| --- | --- | --- |
| Elegir · 1180 × 820 | ![Nido anterior](./huevo-antes-1180.jpg) | ![Nido y ayudas](./huevo-despues-1180.jpg) |
| Ronda 6 · 1180 × 820 | ![Nacimiento anterior](./nace-antes-1180.jpg) | ![Kohi sale del huevo](./nace-despues-1180.jpg) |
| Turno · 1180 × 820 | ![Tablero anterior](./turno-antes-1180.jpg) | ![Turno con compañía](./turno-despues-1180.jpg) |
| Elegir · 390 × 844 | ![Nido anterior en vertical](./huevo-antes-390.jpg) | ![Nido y ayudas en vertical](./huevo-despues-390.jpg) |
| Ronda 6 · 390 × 844 | ![Nacimiento anterior en vertical](./nace-antes-390.jpg) | ![Kohi en vertical](./nace-despues-390.jpg) |
| Turno · 390 × 844 | ![Tablero anterior en vertical](./turno-antes-390.jpg) | ![Turno con compañía en vertical](./turno-despues-390.jpg) |

Capturas en Chromium con WebGL, partida de 25 rondas iniciada en modo de captura, semilla fija, audio desactivado y avance controlado hasta la eclosión. Las capturas de nacimiento preceden al último ajuste de posición de los botones de la barra superior. El avance de tiempo de la prueba puede exagerar el parpadeo de la rana de fondo en la captura anterior. Queda pendiente la validación de una partida completa con estos cambios en iPad.

## Detalle de la eclosión

Estas tomas y los retratos de arriba usan el módulo de la eclosión en una escena de prueba WebGL aislada.

| Cascarón | Cuatro participantes |
| --- | --- |
| ![Cascarón](./modelo-390-2.jpg) | ![Cuatro participantes](./modelo-390-0.jpg) |

![Cuatro participantes en horizontal](./modelo-844-1.jpg)

## Pruebas locales

- `node --check fiesta-cuentos.js`
- `node tools/fiesta-mascota463.js` recorre 25 nidos con dos, tres y cuatro jugadores. Verifica el relevo, 30, 60 y 120 pasos simulados por segundo, saltos de posición, salida anticipada, cierre doble y ahorro.
- `node tools/fiesta-nidos456.js` verifica 630 combinaciones y 2880 ayudas tras guardar, además de perfiles, migración y conexión remota.
- `node tools/fiesta-cuentos455.js` y `node tools/fiesta-trazos455.js` comprueban calendarios, restauración y rutas.

Para reproducirlo en el dispositivo, elegir un huevo en la primera ronda del Templo de Oro y llegar a la sexta. Comprobar que el nacimiento identifica al dueño y la ayuda. Mover al jugador, mirar el mapa, volver al tablero, activar la ayuda y comprobar el aviso del descanso. Cerrar y reanudar para comprobar que el uso sigue gastado.
