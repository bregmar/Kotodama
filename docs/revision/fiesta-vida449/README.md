# Fiesta · La mirada antes del salto

Neko en Chureito, esperando el botón de golpe. La mirada abandona el dado un instante y vuelve al cubo. Las orejas, la boca, los hombros y el peso acompañan ese gesto. La pose se mezcla con el salto en cuanto llega la pulsación.

| Pantalla | Antes | Después |
| --- | --- | --- |
| iPad horizontal | [1180 × 820](neko-antes-1180.jpg) | [1180 × 820](neko-despues-1180.jpg) |
| iPad vertical | [820 × 1180](neko-antes-820.jpg) | [820 × 1180](neko-despues-820.jpg) |
| iPhone | [390 × 844](neko-antes-390.jpg) | [390 × 844](neko-despues-390.jpg) |

Capturas de la partida en Chromium con WebGL por software y reloj de animación controlado. Cada captura muestra un instante de la espera. La cara visible del dado puede variar. No son mediciones de velocidad ni capturas de dispositivos físicos.

En ambas pruebas del dado Chromium registró 455 geometrías y 91 texturas durante el plano, y cero de ambas al abandonar el tablero. La consulta de errores devolvió una lista vacía. Se deshabilitó la reproducción de audio durante las capturas.

## Miradas, manos y colas al correr

| Ensayo en el visor de actores | Antes | Después |
| --- | --- | --- |
| Kitsune y Neko en el mismo instante de la carrera | [1180 × 820](paseo-antes.jpg) | [1180 × 820](paseo-despues.jpg) |

El visor usa los actores de la partida sobre fondo liso para inspeccionar las siluetas. La mirada se anticipa al giro. El codo llega después del hombro y al frenar se recoge el antebrazo. Neko, Kitsune, Komaa, Komaun, Ryu y las plumas de Grulla tienen distinta respuesta en recta, curva y reposo.

## Qué comprobar al jugar

1. Esperar dos segundos con un dado normal. Comparar el ladeo de Kodama con la flexión de Zumian y el vaivén de Hakuryu. Saltar a mitad del gesto, abrir el mapa y volver. En el dado lento la atención permanece en el cubo.
2. Revisar una llegada a una casilla ocupada. Los brazos se recogen según la separación, las rodillas amortiguan el saludo y la segunda ficha responde. Mirar a Tanuki al terminar una pregunta mientras lleva sus accesorios.
3. Escuchar la breve invitación antes de tirar. Solo puede sonar una vez por tirada. Respeta el descanso entre intervenciones, los controles de sonido y la pausa. Cinco inflexiones vocales sintetizadas comparten las voces de los personajes y el límite de 36 muestras.
4. Comparar las poleas del Fuji, el papel del desfile de Kioto, las pezuñas de Nara, los estallidos del mirador de Shibuya y la estela del barco de Miyajima. Con los cuatro viajes nuevos se añaden el pincel de Daruma, el parche de la danza del león, las gotas del remanso y las pisadas en la nieve. Los acentos dejan espacio a la lectura y a la voz del guía.

## Verificación

- `node tools/fiesta-compas.js` recorre 18 perfiles a 30, 60 y 120 Hz. Comprueba 102 articulaciones de los 17 modelos con huesos en sus coordenadas originales, la interrupción del gesto, la restitución del agarre, las matrices de Tanuki y los 40 segmentos de vuelo de la malla de Hakuryu. También contrasta los nueve ambientes al hablar y al elegir.
- `node tools/fiesta-ecos.js` mide 36 murmullos y cinco inflexiones de invitación. Comprueba pico, prioridad de voz, movimiento de boca y descanso.
- `node tools/fiesta-colas.js` compara el arrastre en movimiento con una figura quieta y comprueba que al detenerse vuelve a la misma oscilación de reposo. En los seis GLB mide el desplazamiento relativo de extremos vecinos en el canal de cola o plumas. Se contaron 908 lados de triángulo por encima de 0,30 antes y ninguno después. Cada lado se cuenta por triángulo, sin deduplicar aristas compartidas. Se trata de una prueba geométrica aislada del canal, sin componer las deformaciones de otras animaciones.
- Regresiones de encuentro, compañeros, relevo, zancada, parejas, entrada por equipos, dicción, mezcla, apoyo en las casillas, mapa al tirar y liberación de dados y caras.
- Falta contrastar el movimiento, la mezcla con los altavoces de iPad y una sesión larga de 25 rondas en el dispositivo físico. Las comprobaciones geométricas miden los huesos y las matrices, sin evaluar cada pliegue de la superficie.
