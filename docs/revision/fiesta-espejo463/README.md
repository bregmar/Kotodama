# Ryū del espejo

El espíritu de Kinkaku-ji usa la malla, el esqueleto, los materiales de escamas y la cara del Ryūjin del juego. El giro del agua mueve el pedestal y deja quietas las articulaciones. Un golpe de equipo solo produce una respuesta. Si el modelo tarda, falla o entra el ahorro, la silueta ilustrada de ese mismo personaje sustituye al modelo.

| Vista | Antes | Después |
| --- | --- | --- |
| Tableta | ![Antes](antes-ipad.jpg) | ![Ahora](despues-ipad.jpg) |
| Teléfono | ![Antes](antes-iphone.jpg) | ![Ahora](despues-iphone.jpg) |
| Reacción y movimiento | ![Horizontal](ryu-nuevo-horizontal.jpg) | ![Onda](ryu-nuevo-ola.jpg) |

Se comparó el mismo escenario de tres pulsos con el PR #973 instalado. Las capturas se tomaron en Chromium con WebGL y reloj de pruebas. Se probaron 25 ciclos de carga y retirada con `node tools/fiesta-espejo463.js` y los diez mapas con `node tools/fiesta-despertar.js`. Queda verificar en dispositivo físico, en especial entrando con Ryūjin ya en el tablero.
