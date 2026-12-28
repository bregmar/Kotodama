# Fiesta · Recibir un sello

Los cuatro paneles muestran modelos del juego en Chromium con WebGL. Se aisló la animación para comparar el mismo instante, iluminación, cámara y semilla en la versión anterior (`ef15f9e1`) y en esta rama. La cuadrícula pertenece al banco de pruebas, no al juego.

Se cargaron Kitsune, Kodama, Raijin y Nekomata con `_fzPjMon` y `FZ_LOOK.dress`. Tras 28 cuadros de reposo a 60 Hz cada personaje recibió un sello a través de `notarPremio`. Los paneles de cada imagen usan el mismo reloj y las reacciones reales del tablero.

| Momento | Antes | Después |
| --- | --- | --- |
| Reconocimiento a 350 ms, 1180 × 820 | [Antes](sello-antes-1180.jpg) | [Después](sello-despues-1180.jpg) |
| Reconocimiento a 350 ms, 820 × 1180 | [Antes](sello-antes-820.jpg) | [Después](sello-despues-820.jpg) |
| Reconocimiento a 350 ms, 390 × 844 | [Antes](sello-antes-390.jpg) | [Después](sello-despues-390.jpg) |
| Recogida a 1117 ms, 1180 × 820 | [Antes](recogida-antes-1180.jpg) | [Después](recogida-despues-1180.jpg) |

En la recogida se puede comparar la línea inferior de los ojos, los círculos de las mejillas y cómo se acercan las patas al cuerpo. Para reproducir las comprobaciones de postura y movimiento usa `node tools/fiesta-zancada.js` y `node tools/fiesta-recibir.js`. Las pruebas de rostro se sirven desde `tools/fiesta-mirada.html` y `tools/fiesta-rostros.html`.

Los tamaños de pantalla y el reloj de animación son simulados. Falta medir el rendimiento en un iPad físico.
