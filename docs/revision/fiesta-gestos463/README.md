# Fiesta · reacciones durante la partida

El retrato pequeño sigue al marcador. En la cabecera se ve el gesto que acaba de provocar una jugada, aunque el marcador cambie de texto o quede fuera del encuadre. El jugador humano tiene preferencia para el primer plano. En pantallas estrechas la ronda vuelve a verse al regresar al tablero. El marcador y los controles tienen prioridad sobre los bocadillos.

## Cambios

- `fiesta-minis.js` y `games.css` añaden gestos sostenidos, miradas, inclinaciones y exclamaciones de los 18 personajes. Los aciertos tras una racha adversa producen una reacción de remontada. La cabecera conserva también los contadores de Carritos, Bola y Globos.
- `fiesta.js` enlaza la expresión con el modelo 3D de quien juega sin abrir otro renderizador ni repetir la voz. `fiesta-minis-shinkansen.js` identifica al conductor en cada frenada.
- `fiesta-arcade-sala.js` y `fiesta-arcade.css` mantienen el estilo de píxeles. Prolongan aciertos y fallos, dan a cada personaje un ritmo de recuperación y reservan una respuesta rápida para las palas.
- `tools/fiesta-graderia460.js` recorre los 83 registros con y sin cabecera. Verifica 253 plazas, incluidas las de los seis títulos con marcador propio, con señales simuladas. Comprueba el relevo entre poses, el orden de los asientos, la racha que recibe la voz y la retirada de los retratos al salir.

## Comparación

Imágenes de Chromium con cuatro jugadores automáticos, ahorro activado y reloj de prueba. Se usa el juego de lienzo con el montaje local de `tools/fiesta-juegos-cpu.py`, una cabecera de prueba con las dimensiones y los botones de partida y el mismo instante en ambas versiones. No miden rendimiento en iPad.

| Juego y tamaño | Antes | Después |
| --- | --- | --- |
| Shuriken · 390 × 844 | ![Antes](shuriken-390-antes.jpg) | ![Después](shuriken-390-despues.jpg) |
| Shuriken · 1180 × 820 | ![Antes](shuriken-1180-antes.jpg) | ![Después](shuriken-1180-despues.jpg) |
| Impulso · 390 × 844 | ![Antes](impulso-390-antes.jpg) | ![Después](impulso-390-despues.jpg) |
| Impulso · 1180 × 820 | ![Antes](impulso-1180-antes.jpg) | ![Después](impulso-1180-despues.jpg) |

## Pruebas

```sh
node tools/fiesta-graderia460.js
node tools/fiesta-medallon458.js
node tools/fiesta-gestos461.js
node tools/fiesta-caracter.js
node tools/fiesta-toma.js
node tools/fiesta-arcade458.js
node tools/fiesta-arcade462.js
```

Se pueden desactivar los primeros planos con `localStorage.kFzPlano='0'` antes de entrar al minijuego. El ajuste de movimiento reducido conserva el cambio de expresión sin los rebotes. Falta contrastar la legibilidad con la familia y comprobar el rendimiento en un dispositivo físico.

## También en el tablero

La tarjeta de cada jugador tenía una foto fija. Al recibir una o dos fichas o perder tres, la expresión del modelo dependía del reposo del peón y de una ventana de 1,07 segundos. En el Templo de Oro también se descubrió que la regla global de la animación del sello de la portada dejaba invisible el contador de sellos del marcador.

- En `fiesta.js` ahora el dado normal y bajo mantienen sonrisa o decepción al comenzar a andar. Un personaje que siga en movimiento al recibir fichas puede completar la reacción facial sin esperar a detenerse. También se registran las transferencias, el turno, las compras, los sellos y el regreso del podio. Se respetan los gestos de Hakuryū.
- En `fiesta-minis.js` y `games.css`, los primeros planos sustituyen las fotos fijas una vez descargadas las seis poses de cada jugador. Las recompensas y pérdidas duran entre 2,08 y 2,72 segundos de juego. El vecino responde con una breve demora. Se aprovechan el reloj y las cuatro esquinas existentes. Los sellos vuelven a verse y el puesto se dibuja por encima del retrato. El viaje de Shibuya sigue usando su dibujo de píxeles.
- `tools/fiesta-rostros-mesa463.js` simula 25 rondas de señales por personaje a 30, 60 y 120 Hz, con y sin movimiento reducido. Son 108 comprobaciones de secuencias, prioridades y liberación. Se ejecuta con `node tools/fiesta-rostros-mesa463.js`.

### Cuatro esquinas en Kinkaku-ji

La comparación usa el tablero real de Chromium con la cámara fija de la herramienta de capturas. Las imágenes comprueban las cuatro tarjetas al ganar dos fichas Sora y perder tres Hana. El encuadre del tablero no permite juzgar el gesto del modelo en estas capturas.

| Tamaño | Antes | Después |
| --- | --- | --- |
| 390 × 844 | ![Antes](premio-antes-390.jpg) | ![Después](premio-despues-390.jpg) |
| 1180 × 820 | ![Antes](premio-antes-1180.jpg) | ![Después](premio-despues-1180.jpg) |
