# Prueba del modo ligero

Conserva la calidad de partida ante un pico aislado. Después de dos aumentos sostenidos frente al primer tablero, o tres avisos consecutivos del motor, reduce el límite del lienzo a 1,45 millones de píxeles, libera los destinos del posproceso y evita nuevas repeticiones. El muestreo compara el mismo tablero al comenzar las rondas. No interpreta un contador de objetos como memoria libre.

La comparación muestra la pausa con un aumento **simulado** de 64 geometrías, sin rasterizar el tablero. El dato inyectado se mantiene en el contador de prueba incluso después de cerrar. La interfaz sigue activa. `node tools/fiesta-respiro.js` comprueba la transición y el límite de doce muestras sin nombres. `node tools/fiesta-descanso.js` verifica 25 retiradas y premios. Los cierres de iOS siguen pendientes de reproducción física.

| Escena | Antes | Después |
|---|---|---|
| Pausa-1180 | ![Antes](pausa-antes-1180.jpg) | ![Después](pausa-despues-1180.jpg) |
| Pausa-390 | ![Antes](pausa-antes-390.jpg) | ![Después](pausa-despues-390.jpg) |
| Pausa-844 | ![Antes](pausa-antes-844.jpg) | ![Después](pausa-despues-844.jpg) |
