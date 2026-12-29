# Dinámica emocional en las voces del reparto

Regula la intensidad de las vocales según personaje, frase y emoción en las tomas originales. Respeta las consonantes y los tiempos de los labios.

Banco de audio `tools/fiesta-tomas460.html` en Chromium, con las mismas cuatro tomas originales en ambas versiones. La gráfica muestra el nivel de la señal. Se pueden escuchar las versiones desde el banco de cada rama. Para probar la curva se usaron además 19 perfiles de fraseo con cinco emociones, aire, pausas y cortes. No se generaron nuevas grabaciones ni se cambió la duración de las voces. Para desactivar la modulación, `localStorage.kFzDiccion="0"`.

| Pantalla | Antes | Después |
| --- | --- | --- |
| 1180 × 820 | ![Antes](antes-1180.jpg) | ![Después](despues-1180.jpg) |
| 390 × 844 | ![Antes](antes-390.jpg) | ![Después](despues-390.jpg) |

## Verificación

Banco de 4 tomas reales en Chromium, pruebas de dicción, corte de voz y timbre. Prueba reproducible con `node tools/fiesta-dinamica466.js`. Comparación con Kotodama 3.2 en navegador de escritorio. Pendiente la validación en dispositivos físicos.
