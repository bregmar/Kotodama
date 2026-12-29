# Fiesta · Jardín de luciérnagas

En Minijuegos, elige Grupo y busca «luciérnagas». Dos a cuatro participantes vuelan entre glicinas en un santuario nocturno. Cada pulsación eleva a la luciérnaga. Al esperar, baja. El centro de la cara debe pasar entre los extremos dorados. Cruzar vale un punto y acertar en la campanilla vale tres en total. Un tropiezo corta la racha, sin eliminar al jugador. Gana la suma de los 16 pasos. Un empate conserva la misma puntuación.

- Cuatro trazados compartidos. Tras los dos segundos de entrada, los pasos se acercan cada 1,5 s, luego 1,25 s y al final cada segundo. El último se cruza a los 20,75 s.
- Demostración local animada con la física de la partida. Admite pausa y empieza detenida si se ha pedido reducir el movimiento.
- Una pulsación por impulso con el botón de cada participante o el mando asociado. La cara de cada luciérnaga cambia al fallar o acertar. El brillo de la cola se enciende al batir las alas.
- La CPU usa el mismo impulso, tiempo de espera y colisiones. Cambian la reacción y la precisión, con la ayuda infantil de Fiesta.
- El motor reutiliza jardín y ramas. La presentación normal superpone un lienzo 2D y evita dibujar otro mundo detrás. La sala con emisión usa el fondo de la escena para que la captura del lienzo compartido incluya el juego. Al salir se liberan mandos, lienzos y actualizaciones.

## Comparativa

El juego es nuevo. Las dos capturas del buscador muestran el catálogo de esta rama sin y con la entrada habilitada. El recuento excluye otros PR.

| Antes | Después |
|---|---|
| ![Sin la entrada](catalogo-antes.jpg) | ![Con el juego en Grupo](catalogo-despues.jpg) |

![Demostración y reglas](previa.jpg)

![Juego a cuatro en horizontal](tablet.jpg)

| iPhone | iPad |
|---|---|
| ![390 × 844](movil.jpg) | ![820 × 1180](vertical.jpg) |

![844 × 390](horizontal.jpg)

![Desenlace](final.jpg)

## Verificación

`node tools/fiesta-pulso456.js` comprueba la entrada, la compatibilidad con las demás demostraciones, los límites de puntuación y recuperación, las cuatro rutas, seis frecuencias entre 30 y 144 Hz y doce combinaciones de tamaño y número de participantes. En 400 partidas por dificultad, las medias de la CPU fueron 16,37, 20,11 y 29,94 puntos de 48 posibles.

Capturas de Chromium en el catálogo y la previa de la aplicación. Para la partida se aisló el motor con reloj controlado, participantes de prueba, pulsaciones simuladas y sonido desactivado. Se asignaron distintas precisiones automáticas a tres de las cuatro plazas táctiles para comparar trayectorias. Pendientes de validación en dispositivos físicos el equilibrio en familia, los mandos Bluetooth, el audio, la emisión y la fluidez en Safari.
