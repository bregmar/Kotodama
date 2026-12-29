# Ajuste del modo TV

En la selección de perfiles o en Inicio, pulsa **Modo TV**, **Ajustar imagen** y gira el dispositivo en horizontal.

- **TV 16:9** mantiene el marco panorámico de la versión 3.4.
- **Usar pantalla** aprovecha el ancho y alto que entrega el navegador. En un iPhone de 844 × 390, el marco pasa de 693 × 390 a 844 × 390 cuando el tamaño está al 100 %. La interfaz se redistribuye y el lienzo recibe el tamaño útil.
- Si la tele recorta la imagen, reduce el tamaño hasta ver los cuatro rombos. Cada paso ajusta un punto porcentual, con un máximo del 6 % de margen por lado. Si ves todo el juego, conserva el 100 %.
- **Activar y guardar** conserva el ajuste en este dispositivo. **Restablecer** recupera 16:9 al 100 % en la vista previa. **Cancelar** o el botón de volver salen sin guardar. Al girar a vertical se usa la interfaz normal.
- También funcionan la cruceta, la palanca, el botón habitual de confirmar y el de volver. Con teclado se puede usar Tab, las flechas, Intro, Escape, más y menos.

AirPlay puede añadir franjas para conservar la forma de la pantalla que duplica. Este ajuste modifica el área de juego dentro de esa pantalla. Si la tele sigue recortando los bordes, prueba el ajuste original o 1:1 del televisor y desactiva el zoom.

## Comparativa en Chromium

| Pantalla | Antes | Ahora | Calibración |
| --- | --- | --- | --- |
| iPad horizontal | [1180](antes-1180.jpg) | [1180](despues-1180.jpg) | [Marco](ajustes-1180.jpg) · [Adaptado](pantalla-1180.jpg) |
| iPad vertical | [820](antes-820.jpg) | [820](despues-820.jpg) | [Indicación de giro](ajustes-820.jpg) |
| iPhone horizontal | [844](antes-844.jpg) | [844](despues-844.jpg) | [Marco](ajustes-844.jpg) · [Adaptado](pantalla-844.jpg) |
| iPhone vertical | [390](antes-390.jpg) | [390](despues-390.jpg) | [Indicación de giro](ajustes-390.jpg) |

## Reproducir la comprobación

Desde la raíz del repositorio con Chromium y Playwright para Python disponibles, ejecuta `python3 tools/tv-calibracion.py`. La prueba abre la app local en un perfil temporal, comprueba ambos formatos y seis tamaños de pantalla, recarga la preferencia y recorre las acciones táctiles, de teclado y de mando simulado. La prueba no conecta con servicios externos.

Queda comprobar en el equipo físico qué franjas añade AirPlay, cuánto recorta el televisor y cómo se ve y responde el juego con los mandos familiares.

Para la comparación se ocultó el contenido de las tarjetas de perfil que quedan detrás del menú. La prueba local de la aplicación completa pasó en Chromium sin errores de consola. Las llamadas a servicios externos se aislaron durante la prueba.
