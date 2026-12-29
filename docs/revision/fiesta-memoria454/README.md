# Fiesta · Aligerar la partida desde pausa y evitar un segundo contexto 3D

En el tablero se puede activar el modo ligero para lo que resta de partida. Se recuerda al guardar. Tras tres lotes lentos de 48 cuadros se reduce la carga al volver al tablero. Se liberan el estudio de retratos, las repeticiones y el mapa de sombras grande. El podio ligero deja de recrear su renderizador. Las pausas y cambios de escena interrumpen el muestreo.

Se probaron el menú y la activación en Chromium, en tres tamaños. El guardado de prueba incluye la preferencia y al cerrar la escena se liberaron las texturas y las geometrías. La pausa de las fotos corresponde a un escenario aislado sin autoguardado real. Las pruebas fiesta-cadencia y fiesta-respiro cubren los umbrales.

Pendiente repetir 25 rondas con sonido, tacto y mandos físicos en Safari y en la PWA. El recuento de objetos del renderizador no mide la memoria libre del dispositivo.

## Comparativa con 2.48

| Escena | Antes | Después |
|---|---|---|
| pausa-1180 | ![Antes](pausa-antes-1180.jpg) | ![Después](pausa-despues-1180.jpg) |
| pausa-390 | ![Antes](pausa-antes-390.jpg) | ![Después](pausa-despues-390.jpg) |
| pausa-844 | ![Antes](pausa-antes-844.jpg) | ![Después](pausa-despues-844.jpg) |
