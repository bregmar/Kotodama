# Prueba del modo ligero

Conserva la calidad de partida ante un pico aislado. Después de dos aumentos sostenidos frente al primer tablero, o tres avisos consecutivos del motor, reduce el límite del lienzo a 1,45 millones de píxeles, libera los destinos del posproceso y evita nuevas repeticiones. El muestreo compara el mismo tablero al comenzar las rondas. No interpreta un contador de objetos como memoria libre.

La comparación muestra la pausa con un aumento **simulado** de 64 geometrías, sin rasterizar el tablero. El dato inyectado se mantiene en el contador de prueba incluso después de cerrar. La interfaz sigue activa. `node tools/fiesta-respiro.js` comprueba la transición y el límite de doce muestras sin nombres. `node tools/fiesta-descanso.js` verifica 25 retiradas y premios. Los cierres de iOS siguen pendientes de reproducción física.

| Escena | Antes | Después |
|---|---|---|
| Pausa-1180 | ![Antes](pausa-antes-1180.jpg) | ![Después](pausa-despues-1180.jpg) |
| Pausa-390 | ![Antes](pausa-antes-390.jpg) | ![Después](pausa-despues-390.jpg) |
| Pausa-844 | ![Antes](pausa-antes-844.jpg) | ![Después](pausa-despues-844.jpg) |

## Verificación conjunta de los PR 877 a 883

Dos secuencias de Kinkaku-ji a 25 rondas con cuatro plazas. Ambas terminaron la ceremonia, incluida la vuelta al tablero tras los minijuegos de la sexta y la decimotercera ronda. Se retiró el mando virtual después de cada minijuego mixto y se reanudó la partida tras la pausa automática.

| Minijuegos y duelos | Juegos mixtos | Pulsaciones de mando simulado | Pulsaciones táctiles simuladas | Muestras con AudioContext activo |
|---|---|---|---|---|
| 40 | 25 | 3007 | 1768 | 296 de 296 |
| 33 | 25 | 2336 | 1542 | 247 de 247 |

El primer pase fue sobre las ramas en desarrollo y el segundo sobre el código resultante de integrar las siete propuestas. Son 200 turnos y 73 pruebas dentro de partidas completas en Chromium. Se aceleró el reloj y se omitió la rasterización durante las partidas. La CPU llevó las fichas en el tablero. En los minijuegos de grupo y de equipo, dos plazas recibieron eventos sintéticos de mando y pantalla. Son pruebas de flujo y limpieza, no mediciones de FPS ni de uso de memoria en iOS.

En otra prueba con WebGL se alternaron los escenarios de guardián, Tanabata y tienda con un lienzo de 424 × 290 sin sombras, sin crear un segundo renderizador. El reloj de la cámara se adelantó manualmente. Las mediciones son los contadores de Three tras regresar al tablero.

| Visitas | Geometrías | Texturas | Funciones de actualización |
|---|---|---|---|
| 0 | 526 | 72 | 66 |
| 1 | 526 | 72 | 66 |
| 6 | 526 | 72 | 66 |
| 13 | 527 | 72 | 66 |
| 25 | 527 | 72 | 66 |
| Tras salir | 0 | 0 | — |

El conjunto superó las 120 pruebas de Fiesta con Node. Siguen pendientes los ensayos de Safari real con audio, mando y tacto, y comparar los registros del sistema tras un cierre. Una partida simulada sin fallos no permite descartar que el sistema termine la aplicación.
