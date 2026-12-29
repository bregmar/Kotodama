# Apoyo y contacto en Fiesta

Neko ofrece la pata y Kitsune contesta al recibir el turno. Se aprecia el contrapeso en la cola, la flexión de las patas y el giro del pecho. La mano se recoge al acercarse. En la celebración de equipo, los aliados que pueden abrazarse se dan además una palmada en la espalda, uno después del otro.

| Relevo | Antes | Después |
| --- | --- | --- |
| Móvil | ![Antes](gesto-antes-390.jpg) | ![Después](gesto-despues-390.jpg) |
| Tableta | ![Antes](gesto-antes-1180.jpg) | ![Después](gesto-despues-1180.jpg) |

Capturas del visor de prueba en Chromium. Misma semilla, modelos y controlador de turno del juego, con cámara fija y luz de estudio para comparar siluetas. Fotograma 30 de 63, vistas de 390 × 844 y 1180 × 820 con el lienzo 3D aislado. Las capturas corresponden al saludo a distancia. La celebración de equipo se comprueba por separado con las parejas de modelos reales.

## Pruebas desde la raíz

- `node tools/fiesta-apoyos466.js` mide el desplazamiento del tobillo y la recuperación de cada giro tras una interrupción. Comprueba también el contrapeso de las colas.
- `node tools/fiesta-manos462.js --parejas` recorre los 136 dúos de 17 modelos, incluidos 45 abrazos. Mide la separación real de vértices en dos instantes del choque de manos y la restauración del esqueleto en siete instantes por pareja.
- `node tools/fiesta-zancada.js` y `node tools/fiesta-colas.js` comprueban el apoyo en pendiente, la respuesta al girar y la continuidad de las colas.

Pendiente la prueba táctil y con mando en dispositivos físicos.
