# Fiesta · Los seis minijuegos por equipos

Las parejas y los equipos de tres necesitan identificar al jugador y entender qué hacer en mitad de una acción. Las comparativas reproducen el mismo cambio de orientación durante una partida. En las tomas anteriores se perdían jugadores y zonas de juego, sobre todo al pasar de horizontal a móvil.

## Qué cambia

- **Arrozal** · `fiesta-eq-taue.js`. Reflejos y espigas distinguen las parcelas. El marco dorado indica el área recuperable, se recorta al borde y da paso a un anillo al salpicar.
- **Kemari** · `fiesta-eq-kemari.js`. El balón lleva la cinta de su pareja. Las puntas indican quién recibe. La señal se vuelve dorada al preparar el cuarto pase y el aro de precisión coincide con la diana al llegar el balón.
- **Mikoshi** · `fiesta-eq-mikoshi.js`. Las calles llevan cintas, marcas cada diez metros y destellos de impulso. El encuadre acompaña la carrera desde un costado o desde atrás. Este archivo también contiene el cálculo de cámara de los cinco patios y el distintivo numerado sobre el jugador.
- **Protege al Daruma** · `fiesta-eq-daruma.js`. El guardián asoma desde una tarima. Antes, las líneas laterales apuntaban en sentido contrario a la trayectoria. Las flechas corregidas terminan en el abanico o en el objetivo. La ráfaga conserva su dirección al moverse el guardián. Cada lanzador reutiliza dos bolsas que se liberan junto con la escena.
- **Gigante del Kanabō** · `fiesta-eq-kanabo.js`. El mazo sale por el hombro, las 54 púas comparten una única malla de instancias y la mira desaparece al golpear. Un sello y una onda de tinta marcan el impacto bajo los pies. Ambos se retiran antes de volver a apuntar.
- **Ninjas en el Castillo** · `fiesta-eq-ninja.js`. Las corrientes señalan la ruta rápida. El foco de luz tiene dientes radiales y una alerta de alcance. El aro cambia según la oportunidad de impulso o el peligro del destello, que atraviesa el humo.

## Capturas durante la partida

### 1180 × 820

| Juego | Antes | Después |
| --- | --- | --- |
| Arrozal | ![Antes, Arrozal, 1180](taue-antes-1180.jpg) | ![Después, Arrozal, 1180](taue-despues-1180.jpg) |
| Kemari | ![Antes, Kemari, 1180](kemari-antes-1180.jpg) | ![Después, Kemari, 1180](kemari-despues-1180.jpg) |
| Mikoshi | ![Antes, Mikoshi, 1180](mikoshi-antes-1180.jpg) | ![Después, Mikoshi, 1180](mikoshi-despues-1180.jpg) |
| Daruma | ![Antes, Daruma, 1180](mamoru-antes-1180.jpg) | ![Después, Daruma, 1180](mamoru-despues-1180.jpg) |
| Kanabō | ![Antes, Kanabō, 1180](kanabo-antes-1180.jpg) | ![Después, Kanabō, 1180](kanabo-despues-1180.jpg) |
| Ninjas | ![Antes, Ninjas, 1180](ninja-antes-1180.jpg) | ![Después, Ninjas, 1180](ninja-despues-1180.jpg) |

### 820 × 1180

| Juego | Antes | Después |
| --- | --- | --- |
| Arrozal | ![Antes, Arrozal, 820](taue-antes-820.jpg) | ![Después, Arrozal, 820](taue-despues-820.jpg) |
| Kemari | ![Antes, Kemari, 820](kemari-antes-820.jpg) | ![Después, Kemari, 820](kemari-despues-820.jpg) |
| Mikoshi | ![Antes, Mikoshi, 820](mikoshi-antes-820.jpg) | ![Después, Mikoshi, 820](mikoshi-despues-820.jpg) |
| Daruma | ![Antes, Daruma, 820](mamoru-antes-820.jpg) | ![Después, Daruma, 820](mamoru-despues-820.jpg) |
| Kanabō | ![Antes, Kanabō, 820](kanabo-antes-820.jpg) | ![Después, Kanabō, 820](kanabo-despues-820.jpg) |
| Ninjas | ![Antes, Ninjas, 820](ninja-antes-820.jpg) | ![Después, Ninjas, 820](ninja-despues-820.jpg) |

### 390 × 844

| Juego | Antes | Después |
| --- | --- | --- |
| Arrozal | ![Antes, Arrozal, 390](taue-antes-390.jpg) | ![Después, Arrozal, 390](taue-despues-390.jpg) |
| Kemari | ![Antes, Kemari, 390](kemari-antes-390.jpg) | ![Después, Kemari, 390](kemari-despues-390.jpg) |
| Mikoshi | ![Antes, Mikoshi, 390](mikoshi-antes-390.jpg) | ![Después, Mikoshi, 390](mikoshi-despues-390.jpg) |
| Daruma | ![Antes, Daruma, 390](mamoru-antes-390.jpg) | ![Después, Daruma, 390](mamoru-despues-390.jpg) |
| Kanabō | ![Antes, Kanabō, 390](kanabo-antes-390.jpg) | ![Después, Kanabō, 390](kanabo-despues-390.jpg) |
| Ninjas | ![Antes, Ninjas, 390](ninja-antes-390.jpg) | ![Después, Ninjas, 390](ninja-despues-390.jpg) |

### Detalle del impacto

El mazo deja un sello efímero dentro de la zona marcada y una onda que se desvanece antes de la siguiente embestida.

![Golpe de Kanabō](kanabo-impacto-despues.jpg)

## Verificación

Se ejecutaron los juegos con el motor de Fiesta, los modelos del proyecto y WebGL de Chromium local. Un jugador tenía el control táctil disponible y los otros tres eran de CPU. Se cambió el tamaño de la ventana sin reiniciar el minijuego. El reloj se avanzó por pasos, con sonido y cuenta atrás desactivados. Las decisiones de la CPU y los resultados pueden variar entre tomas. No es una medición de rendimiento ni una partida familiar en iPad.

- `node tools/fiesta-equipos-turnos.js` comprobó 147 parcelas, el límite del destello y 21 devoluciones.
- `node tools/fiesta-equipos-cierre.js` completó 18 partidas simuladas con nueve combinaciones de juego y tamaño de equipo.
- `node tools/fiesta-equipos-ia.js` validó 126 casos de CPU con tres dificultades, dos orientaciones y 30, 60 y 120 Hz.
- Una prueba local adicional con el mismo entorno de simulación comprobó la posición proyectada de los jugadores al inicio, con 270 cambios de encuadre. En Daruma se verificó la dirección de las flechas hacia el centro en 30.338 mediciones y se comprobó en 9.421 observaciones que las bolsas visibles pertenecían a la reserva del lanzador, incluso durante los rebotes.

Quedan por comprobar en familia la lectura con varias manos a la vez y la estabilidad en Safari durante partidas completas en el dispositivo físico.
