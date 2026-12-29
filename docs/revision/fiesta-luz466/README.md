# Luz entre las copas y peso de las aves al posarse

Gradúa la sombra fría y el perfil cálido con el sol del mapa. El ave inclina las alas, frena, busca al jugador y proyecta una sombra de contacto.

Escena controlada en Chromium con el modelo de Neko, el pabellón y la visita del martín pescador, utilizando el compositor y las sombras de Fiesta. El encuadre de prueba aísla el aterrizaje. La luz rasante comparte el pase del dosel y se retira al reducir la resolución. Para comparar en el juego, `localStorage.kFzRasante="0"`.

| Pantalla | Antes | Después |
| --- | --- | --- |
| 1180 × 820 | ![Antes](antes-1180.jpg) | ![Después](despues-1180.jpg) |
| 390 × 844 | ![Antes](antes-390.jpg) | ![Después](despues-390.jpg) |

## Verificación

Diez paletas, visitas a tres frecuencias y comprobación del compositor en WebGL. Prueba reproducible con `node tools/fiesta-claros.js`. Comparación con Kotodama 3.2 en navegador de escritorio. Pendiente la validación en dispositivos físicos.
