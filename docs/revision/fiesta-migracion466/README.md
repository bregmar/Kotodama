# La migración de Sora sobre el Fuji

Dos ballenas cruzan el cielo al atardecer. Comparten geometría con Sora y mueven las aletas, la cola y los ojos a distinto ritmo.

Capturas de Chromium en las losas 4 y 9 del paso del Fuji. Los viajeros comparten la piel y la geometría de Sora. El vuelo varía con la posición de la ficha. En ahorro se omite la pareja y se conserva el recorrido. Comprobación de retorno con la ficha en su posición original y cero retiros pendientes. Para comparar sin la pareja, `localStorage.kFzMigracion="0"`.

| Pantalla | Antes | Después |
| --- | --- | --- |
| 1180 × 820 | ![Antes](antes-1180.jpg) | ![Después](despues-1180.jpg) |
| 390 × 844 | ![Antes](antes-390.jpg) | ![Después](despues-390.jpg) |

## Verificación

Ruta de 14 losas, regreso al tablero, modo ligero y recursos compartidos. Prueba reproducible con `node tools/fiesta-migracion466.js`. Comparación con Kotodama 3.2 en navegador de escritorio. Pendiente la validación en dispositivos físicos.
