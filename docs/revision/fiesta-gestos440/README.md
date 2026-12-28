# Fiesta · Encuentros en el camino

Las imágenes comparan los mismos modelos de Fiesta con v439 y con esta rama, en Chromium con WebGL. Se aisló la animación del tablero para que se vean las manos, el apoyo y las expresiones. Los dos paneles y los fondos son del banco de pruebas. La cámara, la semilla y el instante de captura se mantuvieron en ambos casos.

| Escena | Tamaño | Antes | Después |
| --- | --- | --- | --- |
| Llegada | 1180 × 820 | [Antes](antes-encuentro-1180.jpg) | [Después](despues-encuentro-1180.jpg) |
| Llegada | 820 × 1180 | [Antes](antes-encuentro-820.jpg) | [Después](despues-encuentro-820.jpg) |
| Llegada | 390 × 844 | [Antes](antes-encuentro-390.jpg) | [Después](despues-encuentro-390.jpg) |
| Cruce | 1180 × 820 | [Antes](antes-cruce-1180.jpg) | [Después](despues-cruce-1180.jpg) |
| Cruce | 820 × 1180 | [Antes](antes-cruce-820.jpg) | [Después](despues-cruce-820.jpg) |
| Cruce | 390 × 844 | [Antes](antes-cruce-390.jpg) | [Después](despues-cruce-390.jpg) |

En el panel superior Nekomata recorre el camino a pie con `pjStep`. La llegada se capturó 22 cuadros después del giro hacia Kitsune, y el cruce al 80 % del tiempo de la casilla. En v439 podía ocurrir un golpe y una caída al compartir casilla, que es lo que sucedió con esta semilla. En el inferior Kodama y Samurái reaccionan a una intervención de voz simulada, primero de turno y después de sorpresa.

Para comprobar los tiempos y la prioridad de las acciones, ejecutar `node tools/fiesta-encuentro.js`. Las pruebas de viaje, relevo, recepción de premios y zancada están en la misma carpeta. El reloj simulado no mide la fluidez del iPad físico. Queda verificar el sonido y la experiencia con mando en el aparato.
