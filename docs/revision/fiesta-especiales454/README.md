# Fiesta · Cómo se juega cada edición especial

Las 74 ediciones especiales abren con una animación de seis segundos que explica la regla nueva en tres pasos. En Kanabō se ven el golpe lento, el rápido y el salto por encima de la onda. En Sōmen se distinguen los dos cuencos y la pausa tras cinco piezas. En el avión se ve cómo cambia el alcance al soltar en verde.

Se puede pulsar **Ver clásico** para ver el vídeo normal de la partida y **Ver regla** para volver a la ilustración. Se conservan pausa, reinicio, velocidad media, ampliación y práctica. Si se ha activado la reducción de movimiento, la ilustración empieza en pausa.

## Galería de las 74 reglas

Cada lámina contiene un instante de cada edición. Las figuras son ilustraciones didácticas originales, dibujadas en código. Las capturas de la galería están fuera de la carga de la aplicación.

[Inicio](guiones-1.jpg) · [Acción](guiones-2.jpg) · [Desenlace](guiones-3.jpg)

## Antes y después

Chromium local en cuatro tamaños de pantalla con emulación táctil. La columna de la izquierda usa la previa anterior con el vídeo cargado. La de la derecha muestra el ejemplo detenido en un paso de la regla. El reparto de los bandos puede variar entre ejecuciones.

| Juego y ventana en píxeles CSS | Antes | Después |
| --- | --- | --- |
| Galope Loco · 1180 × 820 | [Vídeo](g-caballitos-antes-1180.jpg) | [Saltar y alcanzar el farol](g-caballitos-despues-1180.jpg) |
| Nagashi Sōmen · 820 × 1180 | [Vídeo](g-somen-antes-820.jpg) | [Clasificar el picante](g-somen-despues-820.jpg) |
| Kanabō · 844 × 390 | [Vídeo](e-kanabo-antes-844.jpg) | [Segundo golpe y dos bandos](e-kanabo-despues-844.jpg) |
| Kendo · 390 × 844 | [Vídeo](d-kendo-antes-390.jpg) | [Señal de ataque](d-kendo-despues-390.jpg) |
| Ninja · 1180 × 820 | [Vídeo](e-ninja-antes-1180.jpg) | [Destello contra humo](e-ninja-despues-1180.jpg) |
| Matcha · 1180 × 820 | [Vídeo](g-matcha-antes-1180.jpg) | [Cuchara sobre la taza](g-matcha-despues-1180.jpg) |
| Takoyaki · 390 × 844 | [Vídeo](s-takoyaki-antes-390.jpg) | [Girar al dorar](s-takoyaki-despues-390.jpg) |
| Avión · 820 × 1180 | [Vídeo](d-avion-antes-820.jpg) | [Aterrizaje con corriente](d-avion-despues-820.jpg) |

## Equilibrio

- En Daruma la válvula se activa cada diez **pulsaciones reales**. La carga dura hasta el siguiente toque, aunque pasen más de 260 ms. El premio triple ya no adelanta el ciclo. La clasificación especial distingue puntos de toques.
- En Karuta la CPU fácil deja mirar las dos cartas destacadas. La normal también lo hace en la primera mano. La CPU que falla después de la pista elige la otra carta iluminada.
- En Sōmen los tiempos mínimos de lectura de la CPU son 440, 340 y 250 ms reales. El aturdimiento precede a ese tiempo.
- En Salvas gemelas la CPU cuenta al estallar cada fuego. Ya no recibe el total de respuestas para deducir su apuesta. Con 5.000 secuencias por nivel de 12 señales propias y 44 ajenas, el error absoluto medio fue de 1,55, 1,15 y 0,67. Acertó el total exacto en el 19,30 %, 27,90 % y 46,86 % de esas simulaciones.
- Solo en las variantes que exigen pulsar repetidamente, baja la cadencia base de la CPU. Cada nivel conserva su orden y las ayudas siguen disponibles.

| Pulsaciones de referencia por segundo real | Fácil | Normal | Difícil |
| --- | --- | --- | --- |
| Soplo del dragón | 4,65 → 3,53 | 5,96 → 4,89 | 6,85 → 6,44 |
| Tirón doble | 3,81 → 3,12 | 4,88 → 4,39 | 5,61 → 5,39 |
| Camino de lluvia | 4,56 → 4,15 | 5,84 → 5,49 | 6,72 → 6,58 |

Cálculo a partir del centro del intervalo de cada juego y el ritmo 0,8. En la cuerda el esfuerzo también varía a lo largo de la partida. Estas cifras son parámetros del rival automático. Las preferencias de dificultad de cada familia se deben validar jugando.

## Archivos y comprobaciones

- `fiesta-ediciones.js` incluye el dibujo de las reglas. `fiesta-previa.js` y `fiesta-previa.css` integran el selector, el reloj y el encuadre. La ilustración utiliza un solo lienzo de 640 × 360 y hasta 30 cuadros por segundo. El vídeo se solicita cuando se elige. Se libera al volver. Salir de la previa cancela la animación y vacía el lienzo.
- `fiesta-como.js`, `fiesta-minis.js` y `fiesta-resultados.js` explican y cuentan la válvula. `fiesta-ritmo.js` ajusta las cadencias. `fiesta-minis3.js`, `fiesta-minis-hanabi.js` y `fiesta-minis-somen.js` implementan los cambios de Karuta, Hanabi y Sōmen.
- `node tools/fiesta-teatro454.js` recorre 13.320 cuadros y comprueba los 74 guiones, las coordenadas, los ciclos de carga, las marcas, los tiempos de reacción y los tres niveles de CPU. También pasaron las pruebas de ediciones, familias, grupo, duelos, toma, retos, ritmo de duelos y marcas de grupo.
- Chromium abrió y retiró las 74 previas, con 74 cuadros finales distintos y ningún lienzo activo al cerrar. Se comprobaron tacto simulado, botón del mando simulado con pulsación sostenida y liberación, ½× entre modos, reducción de movimiento y modo clásico. Las 18 partidas con CPU de las seis variantes ajustadas terminaron en los tres niveles, sin errores de aplicación. Para acelerar estas pruebas se simuló el reloj, se sustituyeron los modelos y se omitió la rasterización 3D conservando las llamadas de estallido de Hanabi.
- Queda probar en Safari físico, con un mando Bluetooth y con niños. Las capturas de navegador no miden rendimiento físico, diversión ni comprensión.
