# El guardián del espejo de Kinkaku-ji

El dragón emerge entre las carpas, cruza delante del pabellón y se sumerge antes de completar el giro. La partida sigue aunque el modelo no llegue a tiempo.

Escena del espejo renderizada en Chromium al 35 % del plano acuático con el pabellón del juego. La escala uniforme, la posición y el encuadre se adaptan al formato vertical. El actor se retira por separado para conservar las texturas compartidas con las fichas. Se probaron 40 entradas con 20 cargas tardías y la recuperación de las dos geometrías iniciales del pabellón al salir. Para desactivar al guardián, `localStorage.kFzGuardian="0"`.

| Pantalla | Antes | Después |
| --- | --- | --- |
| 1180 × 820 | ![Antes](antes-1180.jpg) | ![Después](despues-1180.jpg) |
| 390 × 844 | ![Antes](antes-390.jpg) | ![Después](despues-390.jpg) |

## Verificación

Pruebas del espejo, entrada tardía del modelo y liberación de geometría en WebGL. Prueba reproducible con `node tools/fiesta-guardian466.js`. Comparación con Kotodama 3.2 en navegador de escritorio. Pendiente la validación en dispositivos físicos.
