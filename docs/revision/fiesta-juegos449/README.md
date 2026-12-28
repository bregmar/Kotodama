# Fiesta · Cinco pruebas de pulso, reflejos y movimiento

Revisión jugable de cinco títulos del catálogo. Las reglas y las ayudas se ajustan juntas en `fiesta-como.js` y en cada minijuego. Se conservan los mandos y controles táctiles de Fiesta.

## Qué cambia

| Juego y archivo | Problema observado | Cambio |
| --- | --- | --- |
| Kaiten Sushi · `fiesta-minis-vs.js` | La cinta arrancaba vacía y se tardaba en distinguir el siguiente ingrediente. | El primer pedido ya viene en camino al empezar. El aro naranja anticipa la pieza y el dorado indica cuándo atraparla. La comanda muestra nombre y posición. El ritmo aumenta a lo largo de 32 segundos. Los platos vuelven a usarse. |
| ¡Al Cojín! · `fiesta-minis-grupo2.js` | Sin sonido costaba saber cuándo salir. En la final un cojín al azar podía quedar junto a un jugador. | Una señal visible da la salida. Una flecha apunta al cojín libre más próximo, cambia si se ocupa y solo ayuda a corregir un poco la dirección cuando la palanca ya apunta hacia él. Cada rival tarda un tiempo diferente en salir. El último cojín se coloca en el centro y se llega con un salto breve. |
| ¡Gooong! · `fiesta-minis4.js` | En una partida de dificultad alta los cuatro rivales acertaron seis golpes perfectos cada uno. Había un reloj de 40 segundos que seguía contando al terminar los golpes. | Seis luces muestran los intentos de cada jugador. El oro marca el perfecto. Hay un aviso breve antes del impacto, más espacio en la cámara vertical y mayor variación del tiempo de respuesta de los rivales. |
| Nube Veloz · `fiesta-minis-nubes.js` | Con la misma semilla, la CPU repetía las puntuaciones en los tres niveles. El escudo era difícil de leer. | Todos reciben la misma secuencia, con espacio entre tormentas. Los rivales miran a distinta distancia y cambian un carril por decisión. Tres rayos activan el escudo visible que acorta el bloqueo. Se reutilizan rayos y tormentas. |
| Muñeco Gigante · `fiesta-minis6.js` | La CPU jugaba igual en las tres dificultades. Una fracción invisible del tamaño podía decidir el puesto. | Cuatro de los 22 montones llevan un cristal azul. Suman 14 frente a 7 y tardan más en volver. Reaparecen con el reloj de la partida y buscan espacio libre lejos del fuego. Cada nivel valora de forma diferente el cristal y el riesgo de las hogueras. Se clasifica por el número visible. |

## Cómo comprobarlo

Las capturas proceden de Chromium con WebGL, los modelos del juego, una plaza humana y las demás de CPU, con reloj controlado y audio desactivado. Las dimensiones son de la ventana de prueba. En Muñeco Gigante la segunda captura muestra el momento en que dos rivales recogen un cristal. En Nube, la vista horizontal precede al último ajuste del tiempo de reacción de la CPU.

### Kaiten Sushi

| Antes · 1180 × 820 | Después · 1180 × 820 |
| --- | --- |
| ![Kaiten Sushi antes](sushi-antes-1180.jpg) | ![Kaiten Sushi después](sushi-despues-1180.jpg) |
| [820 × 1180 antes](sushi-antes-820.jpg) | [820 × 1180 después](sushi-despues-820.jpg) |
| [390 × 844 antes](sushi-antes-390.jpg) | [390 × 844 después](sushi-despues-390.jpg) |

### ¡Al Cojín!

| Antes · 1180 × 820 | Después · 1180 × 820 |
| --- | --- |
| ![¡Al Cojín! antes](zabuton-antes-1180.jpg) | ![¡Al Cojín! después](zabuton-despues-1180.jpg) |
| [820 × 1180 antes](zabuton-antes-820.jpg) | [820 × 1180 después](zabuton-despues-820.jpg) |
| [390 × 844 antes](zabuton-antes-390.jpg) | [390 × 844 después](zabuton-despues-390.jpg) |

### ¡Gooong!

| Antes · 1180 × 820 | Después · 1180 × 820 |
| --- | --- |
| ![¡Gooong! antes](kane-antes-1180.jpg) | ![¡Gooong! después](kane-despues-1180.jpg) |
| [820 × 1180 antes](kane-antes-820.jpg) | [820 × 1180 después](kane-despues-820.jpg) |
| [390 × 844 antes](kane-antes-390.jpg) | [390 × 844 después](kane-despues-390.jpg) |

### Nube Veloz

| Antes · 1180 × 820 | Después · 1180 × 820 |
| --- | --- |
| ![Nube Veloz antes](nubes-antes-1180.jpg) | ![Nube Veloz después](nubes-despues-1180.jpg) |
| [820 × 1180 antes](nubes-antes-820.jpg) | [820 × 1180 después](nubes-despues-820.jpg) |
| [390 × 844 antes](nubes-antes-390.jpg) | [390 × 844 después](nubes-despues-390.jpg) |

### Muñeco Gigante

| Antes · 1180 × 820 | Después · 1180 × 820 |
| --- | --- |
| ![Muñeco Gigante antes](yukidaruma-antes-1180.jpg) | ![Muñeco Gigante después](yukidaruma-despues-1180.jpg) |
| [820 × 1180 antes](yukidaruma-antes-820.jpg) | [820 × 1180 después](yukidaruma-despues-820.jpg) |
| [390 × 844 antes](yukidaruma-antes-390.jpg) | [390 × 844 después](yukidaruma-despues-390.jpg) |

## Pruebas de regresión

- `node tools/fiesta-feria.js` ejecuta las funciones de los juegos. Cubre cambio de cojín, palanca en reposo, evasión de tormentas, 600 tandas de objetos para cuatro jugadores, rutas de nieve, redondeo de puestos y 120 extracciones de platos. En 20 000 golpes por nivel, el porcentaje de perfectos de la CPU fue del 33,5 %, 45,7 % y 63,5 %.
- También se ejecutaron los programas de `tools/` llamados `fiesta-ritmo-duelos.js`, `fiesta-puestos.js`, `fiesta-grupo446.js`, `fiesta-grupo-justo.js`, `fiesta-duelos-planos.js` y `fiesta-duelos-limites.js`.
- La primera pasada en Chromium terminó 15 partidas simuladas, una por juego y nivel, sin excepciones ni marcadores fuera de pantalla en las muestras a 390 × 844. En la semilla de prueba, el tiempo simulado de Sushi con su cierre pasó de 64,5–67,1 s a 42 s. La campana en difícil pasó de cuatro marcadores de 975 a 975, 720, 660 y 585. Son observaciones de esa semilla. Después se ajustaron los reflejos de Nube y la reaparición y el contraste de la nieve.

### Prueba familiar pendiente

En iPad físico, jugar con mando y tacto a la vez, girar el dispositivo a mitad de partida, comprobar si un niño reconoce la señal de salida con el volumen bajo y confirmar si la dificultad fácil le permite competir. Escuchar el aviso de campana con música y revisar que se pueda anticipar el golpe sin tapar a los otros jugadores. Estas pruebas siguen pendientes y son necesarias para valorar la diversión y el rendimiento sostenido.
