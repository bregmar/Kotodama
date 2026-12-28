# Fiesta · decisiones de la CPU en cuatro juegos de equipo

## Cómo se midió

Desde la raíz, `node tools/fiesta-equipos-ia.js` ejecuta 126 casos con tres niveles de dificultad, dos orientaciones y pasos de 30, 60 y 120 Hz. Usa los bucles de los cuatro juegos y el Three de Kotodama. El escenario de prueba sustituye el reloj, los modelos, la interfaz y el audio. Falta validar en iPad real el rendimiento, la comodidad de los controles y la dificultad percibida por la familia.

La opción `--trazas` escribe en la salida estándar los datos de las partidas completas. Acepta como segundo argumento la ruta de otra copia del juego. Comparamos el mismo guion con la base publicada v437 (`000dd778`) y la revisión. Para cada combinación de juego, equipos y orientación se simularon nueve semillas (358 a 366) en tres frecuencias. Son 378 partidas por versión. Usamos nivel normal para los dos bandos. La misma semilla de partida puede dar secuencias diferentes una vez que cambia una decisión.

## Arrozal en Equipo

Las imágenes recogen las posiciones reales de los cuatro jugadores durante los últimos 12 segundos de la primera partida de cada formato a 60 Hz. Cada línea representa una trayectoria. Los puntos numerados marcan los finales y se separan si las etiquetas coinciden.

Contamos una inversión brusca cuando el producto escalar de dos desplazamientos consecutivos, medidos cada 100 ms en unidades del tablero, fue inferior a −0,01. El umbral descarta los pequeños cambios en reposo. La media cubre los 35 segundos de los cuatro jugadores en cada una de las 27 partidas de cada orientación.

| Casillas | Antes | Después |
| --- | ---: | ---: |
| 11 × 7 | 174,6 | 2,2 |
| 7 × 10 | 188,7 | 1,5 |

## Duelos entre equipo y solitario

Victorias del equipo atacante en 27 simulaciones por columna. En Kanabō se cuenta al equipo de corredores. Es una muestra de control para detectar ventajas y bloqueos. El porcentaje de victorias con jugadores reales puede variar.

| Juego | Horizontal antes | Horizontal después | Vertical antes | Vertical después |
| --- | ---: | ---: | ---: | ---: |
| Ninja 2 contra 1 | 2 | 12 | 5 | 10 |
| Ninja 3 contra 1 | 10 | 15 | 19 | 14 |
| Daruma 2 contra 1 | 19 | 15 | 15 | 15 |
| Daruma 3 contra 1 | 9 | 13 | 9 | 13 |
| Kanabō 2 contra 1 | 17 | 15 | 17 | 17 |
| Kanabō 3 contra 1 | 12 | 12 | 16 | 16 |

Para comprobar el resultado de Ninjas jugamos con las semillas 358 a 457 en dificultad normal a 60 Hz. El trío ganó 52 partidas en horizontal y 51 en vertical. Con el primer ajuste del guardia, la pareja ganó 35 en horizontal y 44 en vertical. Tras moderar su desplazamiento solo para dos atacantes, la pareja ganó 53 y 48 respectivamente. El guardia humano conserva la velocidad manual.

### Comprobación con otras partidas

Con las semillas 458 a 507 se comprueba la misma pareja a distintas frecuencias. Se reutiliza cada semilla a las tres frecuencias. El equipo conserva cierta ventaja en esta serie.

| Victorias de la pareja en 50 partidas | 30 Hz | 60 Hz | 120 Hz |
| --- | ---: | ---: | ---: |
| Horizontal | 30 | 30 | 32 |
| Vertical | 28 | 28 | 29 |

Se puede repetir con `node tools/fiesta-equipos-ia.js --parejas`. Falta contrastar ambos roles con personas y mandos físicos.
