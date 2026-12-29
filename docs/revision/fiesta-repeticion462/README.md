# Fiesta · La última jugada, de la mesa de mochi al vuelo de las carpas

- `fiesta-previa.js` y `fiesta-previa.css` asignan un título y una trayectoria a cada uno de los 43 juegos de grupo, 8 de equipo, 17 duelos y 15 premios. La cámara sigue al actor o mantiene el conjunto cuando hay varios carriles. La velocidad cambia al llegar al contacto. Se reutilizan como máximo 16 cuadros locales de 65 536 píxeles cada uno en móvil.
- `fiesta.js`, `fiesta-minis.js` y `fiesta-minis2.js` incluyen los finales propios y los empates, conservan las segundas cámaras existentes y permiten saltar con botón frontal del mando, teclado o toque. La repetición queda fuera en práctica, con movimiento reducido, cámara desactivada, partidas solo CPU y bajo presión. Se cancela al pausar, salir o girar la pantalla.
- `fiesta-eq-ecos.js`, `fiesta-minis-hanabi.js`, `fiesta-minis-mochi.js`, `fiesta-minis-premio.js`, `fiesta-minis-vs.js`, `fiesta-minis-vs2.js` y `fiesta-minis5.js` marcan el giro de cartas, la explosión, la retirada del mazo, el cierre de premio, caídas, capturas y paneles de tinta. El montaje conserva imágenes de la partida, sin repetir reglas, entradas, premios ni azar.

## Cómo comprobarlo

Ejecutar `node tools/fiesta-toma.js`, `node tools/fiesta-fotometa.js` y `node tools/fiesta-planos462.js`. Recorrer los registros reales verifica 83 rótulos, omisión, duración, descarte y memoria con imágenes simuladas. Probar también `python3 tools/fiesta-juegos-cpu.py --movil d:oni e:ecos g:impulso s:shodo` para comprobar cierres. En una partida local de Carpas al viento, dejar que entre la repetición y probar un toque. Con movimiento reducido se conserva el anuncio habitual.

## Carpas al viento

Misma semilla, llegada de cuatro participantes, cámara real de la prueba en Chromium y reloj acelerado. El banco usa corredores automáticos y activa una plaza humana para el montaje.

| Pantalla | Antes | Después |
| --- | --- | --- |
| 390 × 844 | ![Antes en vertical](./390-antes.jpg) | ![Después en vertical](./390-despues.jpg) |
| 1180 × 820 | ![Antes en horizontal](./1180-antes.jpg) | ![Después en horizontal](./1180-despues.jpg) |

Pendiente medir la nitidez y el coste de transferir imágenes del lienzo de WebGL en Safari físico.
