# Shuriken de luna y Shuriken en pareja

Dos modalidades de una competición de puntería en un dōjō. Cada jugador tiene una estrella de entrenamiento por pasada para acertar en un abanico móvil. Nadie pierde el tiro porque alguien se adelante.

- **Grupo**. De dos a cuatro personas. Un punto en el borde y tres en el centro. Tres centros consecutivos añaden dos puntos.
- **Dos contra dos**. Si los dos aliados aciertan al mismo abanico, cada uno suma un punto adicional. La pareja ve su marcador conjunto, además de las puntuaciones individuales.
- **Ritmo**. Hay catorce pasadas en tres velocidades. Los abanicos dorados en la quinta, décima y última valen doble. Los empates se envían al reparto normal de Fiesta.
- **Control**. Un botón en pantalla por persona o un botón frontal del mando. La demostración se ejecuta con la misma simulación que la partida. El momento de pulsar define el resultado y la animación muestra el tiro.

| Pantalla | Búsqueda antes | Búsqueda después | Demostración | Grupo | Parejas |
| --- | --- | --- | --- | --- | --- |
| 1180 × 820 | [Antes](antes-1180.jpg) | [Después](despues-1180.jpg) | [Ver](guia-1180.jpg) | [Ver](juego-1180.jpg) | [Ver](cuatro-1180.jpg) |
| 820 × 1180 | | | [Ver](guia-820.jpg) | [Ver](juego-820.jpg) | [Ver](cuatro-820.jpg) |
| 390 × 844 | [Antes](antes-390.jpg) | [Después](despues-390.jpg) | [Ver](guia-390.jpg) | [Ver](juego-390.jpg) | [Ver](cuatro-390.jpg) |
| 844 × 390 | | | [Ver](guia-844.jpg) | [Ver](juego-844.jpg) | [Ver](cuatro-844.jpg) |

![El dōjō al anochecer](juego-1180.jpg)

## Pruebas

- `fiesta-shuriken.js` aporta el juego y el dibujo, `index.html` registra el archivo. Las texturas de fondo y abanicos se dibujan una vez. Al salir se liberan las tres y el lienzo visible.
- `node tools/fiesta-shuriken456.js` comprueba las dos modalidades, el tiro único, los empates, las rachas, los turnos simultáneos y alternos de aliados y la puntuación máxima. En 120 partidas simuladas de cuatro CPU se obtuvieron medias de 15,7, 24,7 y 36,8 puntos según dificultad.
- Chromium local con plazas de prueba, barra superior simplificada y sonido desactivado. Se comprueban el selector, la guía, el [final del grupo](meta.jpg), la entrada en parejas y el cierre. Pendiente jugar en iPad real con mandos Bluetooth.

Comprobación conjunta del 29 de diciembre. Se usa el mismo reloj de actualización del tablero para la partida. Las ocho modalidades nuevas terminaron de forma consecutiva en el simulador de Chromium móvil, sin errores ni indicadores residuales.
