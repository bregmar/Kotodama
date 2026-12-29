# Shibuya Arcade

En el cruce de Shibuya las luces se apagan y el tablero entero se convierte en una ciudad de píxeles durante varias rondas. Un cartel anuncia la duración y el contador muestra el avance. En la partida de 25 rondas de estas pruebas se entra en la 13 y se vuelve en la 19. La tinta tiene su propia ronda.

| Pantalla | Antes | De noche | Vista general | Salón |
| --- | --- | --- | --- | --- |
| Tableta horizontal | [1180 × 820](antes-1180.jpg) | [Cruce](despues-1180.jpg) | [Tablero](completo-1180.jpg) | [Juegos](salon-1180.jpg) |
| Tableta vertical | [820 × 1180](antes-820.jpg) | [Cruce](despues-820.jpg) | [Tablero](completo-820.jpg) | [Juegos](salon-820.jpg) |
| Teléfono vertical | [390 × 844](antes-390.jpg) | [Cruce](despues-390.jpg) | [Tablero](completo-390.jpg) | [Juegos](salon-390.jpg) |
| Teléfono horizontal | [844 × 390](antes-844.jpg) | [Cruce](despues-844.jpg) | [Tablero](completo-844.jpg) | [Juegos](salon-844.jpg) |

![Los cuatro jugadores en la ciudad de noche](completo-1180.jpg)

## Reparto y escenario

- `fiesta-pixel-reparto.js` dibuja los 18 personajes jugables y cinco adicionales en cuadrículas de 48 × 48. Hay poses de espera, carrera, salto, victoria y derrota. Se conservan como máximo 92 cuadros.
- `fiesta-pixel-ciudad.js` ilustra la ciudad, el tren, los faroles y los reflejos. Sigue las casillas, el sentido, los peajes, los semáforos, los pasos y los dados reales de la partida. Comparte la proyección de la vista de rutas. Las secuencias especiales que toman la cámara 3D pueden seguir usando el escenario original.
- `fiesta-pixel.js`, `fiesta-pixel.css`, `fiesta.js` e `index.html` controlan el calendario, las transiciones, los retratos, la selección y los premios. El guardado conserva las fechas, la semilla, las visitas y el último pago. Los cuadros de dibujo se liberan al salir.

![Reparto dibujado en código](reparto.png)

## Minijuegos y premios

El salón usa el catálogo de `FZ_ARCADE`, integrado en un cambio complementario. La prueba conjunta cargó 32 entradas. Los cartuchos se filtran por plazas y modalidad, con sugerencias diferentes en cada ronda y una página cada cuatro opciones. Los duelos mantienen las apuestas y los equipos rotan de compañero. El salón solo está disponible durante este viaje. Con invitados remotos o sin el módulo del salón se mantienen los minijuegos habituales.

![Demostración de Pareja relámpago](parejas-844.jpg)
![Resultado de una partida dos contra dos](resultados-844.jpg)

## Verificación

- `node tools/fiesta-mundo-pixel.js` contrasta el reparto con el del juego y cubre duraciones de 5 a 40 rondas, aislamiento de otros mapas y de la tinta, restauración, premio doble, empate, duelo, equipos y protección de pago repetido.
- En Chromium local, con las mismas posiciones en el cruce antes y después, se abrió el salón por tacto y se completó Pareja relámpago. Un mando simulado confirmó la salida. El equipo ganador recibió siete fichas por persona. Se recuperó el control del tablero.
- En modo de ahorro se ensayó la salida, se abrió una partida sin datos previos del barrio y se hicieron 12 montajes y desmontajes. Se mantuvo un solo lienzo adicional al entrar y se redujo su ancho a cero al retirarlo. Sin errores registrados.
- Las capturas usan tamaños emulados y pasos controlados de cámara, con audio desactivado. Quedan por validar Safari, mandos físicos y presión de memoria del sistema operativo en equipos reales.
