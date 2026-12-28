# Fiesta · asomarse a los secretos del tablero

Las cuatro visitas utilizan las mismas opciones táctiles y de mando que las preguntas del tablero. Se puede cambiar de destino antes de confirmar, de modo que explorar las dos rutas no obliga a aceptar la primera recompensa. Cada jugador conserva su tirada. Si la ficha llega a una estrella en ese turno, se juega su efecto habitual y se reserva la excursión extra para otra ocasión.

## Pabellón invertido de Kinkaku-ji

Tras las tres primeras llegadas a azul del grupo, las carpas conducen a dos salas bajo el lago. Se puede recorrer el corredor en ambos sentidos antes de elegir. La perla protege a todos de una casilla roja y el cofre reparte dos fichas por persona. Si todos tienen protección, queda disponible el cofre.

| Pantalla | Antes | Después |
|---|---|---|
| iPad horizontal | ![Bajo el lago](espejo-antes-1180.jpg) | ![Galería de la perla](espejo-despues-1180.jpg) |
| iPhone | [Pabellón](espejo-antes-390.jpg) | [Sala de la perla](espejo-despues-390.jpg) |
| iPad vertical | | [El cofre en la otra sala](espejo-segunda-820.jpg) |

## El último tren de Shibuya

En una partida de diez rondas, la estación aparece desde la sexta. El billete muestra una luna o un sol. Hay que llegar al vagón correcto para que todos ganen dos fichas. Mio y Don ayudan a identificar el asiento y permiten cruzar al otro vagón. En el muelle, el grupo puede ayudar a una medusa perdida o encender faroles, según el destino de la partida. Si el billete no coincide, ayudar recupera una ficha para cada jugador. Los dos premios no se suman.

| Pantalla | Antes | Después |
|---|---|---|
| iPad horizontal | ![Vagón central](nocturno-antes-1180.jpg) | ![Conversación con Mio](nocturno-despues-1180.jpg) |
| iPhone | [Tren](nocturno-antes-390.jpg) | [Cambiar de vagón](nocturno-despues-390.jpg) |
| iPad vertical | | [Don en el otro vagón](nocturno-segunda-820.jpg) · [Bahía de las medusas](nocturno-puerto-820.jpg) |

## Avalancha de pétalos del Fuji

Desde la segunda ronda de diez, elige una flor móvil y salta a ella para abrir el paso de la cascada o la pagoda. Si cambias de idea, puedes saltar por la plataforma central hacia la otra flor. Con la confirmación se abre el primer atajo gratuito de dos rondas y después el otro durante dos rondas más. Los pasos funcionan en ambos sentidos y el personaje sigue el balanceo del puente.

| Pantalla | Antes | Después |
|---|---|---|
| iPad horizontal | ![Elección anterior](floracion-antes-1180.jpg) | ![En la flor de la cascada](floracion-despues-1180.jpg) |
| iPhone | [Cima](floracion-antes-390.jpg) | [Salto de flor en flor](floracion-despues-390.jpg) |
| iPad vertical | | [Ruta de la pagoda](floracion-segunda-820.jpg) |

## Mercado flotante de Ginkaku-ji y Kasuga

Desde la ronda cuatro de diez se puede navegar a las barcas de Don y Mio. Las hojas de arce de Ginkaku-ji dan paso a luciérnagas en la versión nocturna de Kasuga. El dado doble cuesta siete fichas y el lento catorce. Visitar los dos puestos y volver sin comprar es gratis. Quienes no conducen la barca reciben la misma oferta al inicio de su siguiente turno. Cada persona puede comprar una vez. La CPU paga el mismo precio y reserva el importe de su próximo sello. Ni una bolsa llena ni un saldo insuficiente bloquean la partida.

| Pantalla | Antes | Después |
|---|---|---|
| iPad horizontal | ![Turno en el estanque](mercado-antes-1180.jpg) | ![Barca del dado doble](mercado-despues-1180.jpg) |
| iPhone | [Tablero](mercado-antes-390.jpg) | [Oferta y saldo](mercado-despues-390.jpg) |
| iPad vertical | | [Las dos barcas](mercado-inicio-820.jpg) |

## Cómo se comprobó

- Capturas de la app en Chromium local con WebGL por software. Antes se usó v451. Después se prepararon los mismos requisitos de ronda con cuatro personajes y se adelantaron las transiciones para comparar los planos de decisión. Las vistas son de 1180 × 820, 390 × 844 y 820 × 1180. Se usaron pulsaciones táctiles simuladas. Las cuatro visitas regresaron al tablero sin errores de consola y con la decisión registrada en el guardado.
- `node tools/fiesta-pasajes.js` recorre 43 visitas y verifica 1.887 cuadros. Incluye cambios de ruta, ofertas por jugador, CPU, compras y salida gratis, guardado, movimiento reducido, cancelación y liberación de recursos.
- También pasaron las pruebas de viajes, sendas, isla, película y despertar en `tools/`. El modo de rescate conserva el menú de elección sin montar un escenario 3D. Para volver a las visitas breves de v451 se puede establecer `localStorage.kFzRutas='0'`.
- Falta medir fluidez, memoria y lectura de controles en Safari físico con un mando Bluetooth. Las pruebas con reloj acelerado no miden fotogramas por segundo ni la duración percibida.
