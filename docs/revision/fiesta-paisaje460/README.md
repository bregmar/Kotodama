## Fiesta · Regreso al tablero

En Kinkaku-ji el pabellón dorado asoma entre cedros. En Shibuya se encienden los rótulos. En Zōjō-ji la torre sobresale del paisaje de nieve. Cada tablero tiene su propio horizonte al regresar de un minijuego.

- `fiesta-fx.js` pinta los diez paisajes sobre el cielo existente. El agua que refleja el cielo recibe esos detalles. Se conserva la resolución de 1024 × 512. El dibujo se hace al crear el tablero, sin trabajo en cada fotograma.
- `cine.js` y `cine.css` muestran una postal del tablero al volver del minijuego, con la próxima ronda o la gran final. Copian una franja de un lienzo 2D de la partida. La escena cambia a los mismos 540 ms. Con movimiento reducido, modo de rescate o sin cielo pintado se conserva la transición anterior.
- `tools/fiesta-paisaje460.html` compara los diez horizontes y reproduce la transición con `muestra(indice)`. `CODEX-LOG.md` recoge la mejora.

### Verificación

Chromium local, sin errores de página. El banco aísla el pintor del cielo y la transición del juego. La primera fila muestra una franja de las diez texturas. Las otras capturas corresponden al mismo instante del fundido, a 495 ms. Queda validar el movimiento con Safari en dispositivo.

| Prueba | Antes | Después |
|---|---|---|
| Diez horizontes | ![Antes](./horizontes-antes.jpg) | ![Después](./horizontes-despues.jpg) |
| Kinkaku-ji · 1180 px | ![Antes](./vuelta-1180-antes.jpg) | ![Después](./vuelta-1180-despues.jpg) |
| Arakurayama · 820 px | ![Antes](./vuelta-820-antes.jpg) | ![Después](./vuelta-820-despues.jpg) |
| Shibuya · 390 px | ![Antes](./vuelta-390-antes.jpg) | ![Después](./vuelta-390-despues.jpg) |
| Zōjō-ji · 844 px | ![Antes](./vuelta-844-antes.jpg) | ![Después](./vuelta-844-despues.jpg) |
