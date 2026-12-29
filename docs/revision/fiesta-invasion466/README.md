# Shibuya se convierte en Arcade por franjas

Un desfile de zorros de neón abre paso a la ciudad pixelada. Respeta la transición corta, la reanudación y la posición de cada ficha.

Entrada en el primer cuarto de la transición. La captura anterior se hizo con la capa de Arcade aislada sobre un fotograma del juego. La captura nueva se hizo directamente en el tablero de Shibuya. Al terminar, se retira el recorte y quedan las mismas casillas y controles. Se recorrieron 100 ciclos incluyendo ahorro, movimiento reducido, reanudación y efecto desactivado. Para desactivar el barrido, `localStorage.kFzInvasion="0"`.

| Pantalla | Antes | Después |
| --- | --- | --- |
| 1180 × 820 | ![Antes](antes-1180.jpg) | ![Después](despues-1180.jpg) |
| 390 × 844 | ![Antes](antes-390.jpg) | ![Después](despues-390.jpg) |

## Verificación

Entrada, movimiento reducido, reanudación, salida y retirada del recorte del lienzo. Prueba reproducible con `node tools/fiesta-invasion466.js`. Comparación con Kotodama 3.2 en navegador de escritorio. Pendiente la validación en dispositivos físicos.
