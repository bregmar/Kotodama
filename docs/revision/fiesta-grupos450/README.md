# Fiesta · Pesca de Koi, Agua Pura y Farol de Humo en movimiento

- Pesca de Koi reutiliza peces del estanque para el salto y la vuelta al agua. La caña recoge el sedal desde el costado. El primer acierto y el último admiten un plano corto si gana una sola persona.
- Agua Pura marca la zona con dos puntas, agranda el cucharón y muestra el total durante el vertido.
- Farol de Humo cambia el reflejo al soltar, ajusta la precisión de la CPU y deja de emitir humo en segundo plano.
- En las dos pruebas de precisión los puestos se distribuyen en una o dos filas al girar la pantalla.

## Verificación

18 capturas WebGL con modelos del juego. 30.000 intentos de Agua Pura a 30 Hz. Completaron los tres pasos perfectos 2.265, 4.004 y 6.476 de cada 10.000 intentos de CPU según la dificultad. Se comprobaron además las tres modalidades en cada dificultad. Las capturas usan un reloj controlado en Chromium y una ejecución reproducible por escena. La simulación de entradas no mide el rendimiento del dispositivo físico.

| Escena | Antes | Después |
| --- | --- | --- |
| farolhumo · 1180 px | [Antes](farolhumo-antes-1180.jpg) | [Después](farolhumo-despues-1180.jpg) |
| farolhumo · 390 px | [Antes](farolhumo-antes-390.jpg) | [Después](farolhumo-despues-390.jpg) |
| farolhumo · 820 px | [Antes](farolhumo-antes-820.jpg) | [Después](farolhumo-despues-820.jpg) |
| pesca · 1180 px | [Antes](pesca-antes-1180.jpg) | [Después](pesca-despues-1180.jpg) |
| pesca · 390 px | [Antes](pesca-antes-390.jpg) | [Después](pesca-despues-390.jpg) |
| pesca · 820 px | [Antes](pesca-antes-820.jpg) | [Después](pesca-despues-820.jpg) |
| temizu · 1180 px | [Antes](temizu-antes-1180.jpg) | [Después](temizu-despues-1180.jpg) |
| temizu · 390 px | [Antes](temizu-antes-390.jpg) | [Después](temizu-despues-390.jpg) |
| temizu · 820 px | [Antes](temizu-antes-820.jpg) | [Después](temizu-despues-820.jpg) |
