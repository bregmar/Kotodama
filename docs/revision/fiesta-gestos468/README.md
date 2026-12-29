# Fiesta · Compartir una casilla

## Qué cambia

- En `fiesta.js` la ficha que llega ocupa el lugar libre más próximo a su trayectoria. Los demás se apartan durante el último paso, antes de que apoye el pie. Se evalúan como máximo seis distribuciones al llegar. La posición de juego, el orden de turno y los premios siguen siendo los mismos. Los dos interlocutores abren el cuerpo hacia cámara y mantienen la mirada en la pareja.
- En `fiesta-zancada.js` se reutiliza el recuerdo del duelo, alianza o mala racha. La ficha que llega reconoce a la otra. La segunda responde un instante después. La pausa original de 900 ms incluye ambas intervenciones.
- En `caras.js` se coordinan párpados, pupilas, sonrisa y orejas con la venia. El abrazo tiene cierre bilateral de ojos y los bigotes de Neko se recogen al apoyar la mejilla.
- En `fiesta-hakuryu.js` el dragón sigue la recepción con el hocico y participa en la celebración de equipo con la mirada, mandíbula y vibrisas.

## Capturas en Kinkaku-ji

Neko se une a Kitsune. En el grupo de cuatro también están Tengu y Fénix. Se fijaron partida, cámara automática y reloj de la misma llegada a la casilla 21 desde la 49. Se capturó el lienzo de Three.js en Chromium con los modelos del juego, sombras dinámicas desactivadas y sin la interfaz HTML. Las dos resoluciones son de navegador.

| Momento | Antes en a59e03d45 | Después |
|---|---|---|
| Recibimiento de dos | ![Neko de espaldas](saludo2-antes-1180.jpg) | ![Ambos se miran](saludo2-despues-1180.jpg) |
| Llegada de cuatro | ![Superposición en el último paso](paso4-antes-1180.jpg) | ![Cada ficha tiene su sitio](paso4-despues-1180.jpg) |
| Saludo del grupo | ![Cuatro fichas en el saludo](saludo4-antes-1180.jpg) | ![Respuesta de las otras tres fichas](saludo4-despues-1180.jpg) |
| Dos en vertical | [Antes](saludo2-antes-390.jpg) | [Después](saludo2-despues-390.jpg) |
| Cuatro en vertical | [Llegada](paso4-antes-390.jpg) · [Saludo](saludo4-antes-390.jpg) | [Llegada](paso4-despues-390.jpg) · [Saludo](saludo4-despues-390.jpg) |

## Contacto en la celebración por parejas

Tomas del panel de resultados a los 970 ms de la animación. En el abrazo, el bigote de Neko ya no cruza el ojo de Kitsune. Con Hakuryū, el dragón acompaña el movimiento de la pata con el hocico. Las dos escenas usan los personajes del juego en el estudio de resultados, con el reloj controlado.

| Pareja | Antes | Después |
|---|---|---|
| Neko y Kitsune | ![El bigote invade el rostro de Kitsune](neko-kitsune-antes-97.jpg) | ![Neko recoge los bigotes al apoyar la mejilla](neko-kitsune-despues-97.jpg) |
| Neko y Hakuryū | ![Gesto anterior del dragón](neko-hakuryu-antes-97.jpg) | ![Respuesta del dragón](neko-hakuryu-despues-97.jpg) |

## Verificación

- `node tools/fiesta-cita468.js` reproduce 864 llegadas por 16 direcciones, con dos, tres y cuatro ocupantes, a 30, 60 y 120 Hz, en dos velocidades. La separación horizontal mínima entre centros fue de 0,853 durante el movimiento y 1,103 al final. El ensayo también distingue 18 perfiles en seis situaciones sociales y verifica la interrupción del saludo.
- `node tools/fiesta-manos462.js --parejas` revisa 34 palmas, 136 parejas y 45 abrazos con sus modelos. La separación máxima medida entre palmas fue de 0,02182. Los contadores de aristas, excesos y brazos quedaron en cero.
- También se comprobaron las pruebas de encuentros, conversaciones, miradas, poses, manos, trayectorias, cámara, vuelo y movimiento reducido. La carga del tablero actualizado y las tomas terminaron sin errores de consola.

Las mediciones de centros y palmas no descartan cada cruce posible de ropa, plumas o colas. Quedan por comprobar el rendimiento y la percepción de los gestos en iPhone, iPad y televisor físicos.
