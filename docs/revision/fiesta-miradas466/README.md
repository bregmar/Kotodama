# Miradas y retratos del tablero

Prueba de componente en Chromium con el marcador del juego, las tiras de expresiones y el CSS del tablero. Fondo neutro para aislar el contorno y recortes de los extremos superior e inferior, a doble densidad. Escenario controlado de cuatro jugadores, con dos avisos simultáneos para comparar reacción y respuesta en la misma imagen.

| Situación | Antes | Después |
| --- | --- | --- |
| Premio y compañero, 390 × 844 | ![Antes](sello-antes-390.jpg) | ![Después](sello-despues-390.jpg) |
| Pérdida y testigo, 390 × 844 | ![Antes](hud-antes-390.jpg) | ![Después](hud-despues-390.jpg) |
| Premio y compañero, 1180 × 820 | ![Antes](sello-antes-1180.jpg) | ![Después](sello-despues-1180.jpg) |
| Pérdida y testigo, 1180 × 820 | ![Antes](hud-antes-1180.jpg) | ![Después](hud-despues-1180.jpg) |

Ejecutar `node tools/fiesta-miradas466.js` desde la raíz para comprobar el retraso del interlocutor, la prioridad de premios, el cierre de la escena y los pesos de la cara a 30, 60 y 120 Hz. El ensayo de 25 rondas reproduce señales de partida. Falta contrastar la lectura y la fluidez en un iPad físico.
