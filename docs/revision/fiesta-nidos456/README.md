# Fiesta · Nidos y la tormenta de tinta

## Un compañero por jugador

Cada persona elige al comienzo entre cuidar un huevo, equipar a alguien de su colección o jugar sin compañía. La tarjeta indica qué favorece a cada criatura y qué hará al nacer. Al empezar un turno se muestra la predicción del huevo, la ayuda lista o la ronda en que volverá a estar disponible.

La elección inicial vale 1,5 puntos. Una victoria de minijuego suma un punto para Kohi, un evento o atajo para Sui y una casilla azul para Mugi. Al llegar a la ronda 3 el huevo se mueve. Se abre en la 6, o en la penúltima si la partida es más corta. Los compañeros ya equipados acompañan desde el inicio, pero ayudan a partir de la misma ronda que los demás.

| Compañero | Ayuda automática | Límites |
| --- | --- | --- |
| Kohi | Añade un paso al sacar 1 o 2 con un dado normal | Respeta antes los otros impulsos. No cambia dados comprados, múltiples o lentos. |
| Sui | Ganas 2 en vez de 1 en una azul o pierdes 2 en vez de 3 en una roja | Sin otra protección, premio de desfile o rebaja final de roja. No gasta ayuda si tenías menos de 3 fichas al caer en roja. |
| Mugi | Ahorra una ficha en un artículo o sello ordinario | Sólo al confirmar. Sin orbe especial, tienda itinerante, galletas, sellos secretos ni segunda rebaja del templo. |

Hay **una ayuda por plaza en partidas de 5 a 14 rondas y dos desde 15**, separadas al menos seis rondas. Los dos posibles efectos de una misma criatura comparten el límite. No hay compras de energía ni ventaja acumulativa por completar la colección. La CPU también incuba y tiene los mismos límites. Se conserva el interruptor local `kFzCuentos`.

El perfil conserva las especies en `K.fichas(perfil).nidos` mediante `K.save`. `core2.js` combina los hallazgos de dos dispositivos sin duplicados. El registro local antiguo se migra sólo si hay un único perfil, con varios se deja sin asignar. Al jugar con invitados conectados nadie consulta o modifica colecciones privadas. Los asientos pueden criar compañeros temporales. El autoguardado conserva la elección de esta partida, la etapa y los usos, sin incluir el inventario de la cuenta.

## De la tinta al color

Una ronda libre de la agenda se reserva para la tormenta cuando la duración lo permite. El filtro afecta al tablero, sin desaturar los controles ni el minijuego. Se omite en ahorro, rescate o viaje pixelado.

1. Quien tenga menos sellos y después menos monedas puede pintar la escena. La pista pide uno de tres pigmentos. El primer tono sólo vuelve al acertarlo.
2. Cualquiera puede recuperar el segundo cayendo en una azul. Se comprueba si hay alguna a seis pasos o menos sin peajes ni cierres, respetando el sentido de marcha. Si no, el encargo cambia a visitar entre todos dos casillas distintas. La pista se repite al empezar el turno y al elegir el dado.
3. El tercer pigmento exige que el pintor gane el minijuego de ronda o empate en primer lugar. Cuenta también la victoria en equipo. Saltar un minijuego o abandonarlo no sustituye un resultado real.
4. Al abrir la ronda siguiente aparece una nueva pista por cada pigmento que falte. No hay reloj. El filtro se retira para el juego normal, pero el dibujo y el álbum respetan los aciertos. Se conservan los colores de partidas guardadas por versiones anteriores.

Una ayuda como máximo. Con un color se suma un paso al próximo dado normal. Con dos se puede elegir ese paso o un escudo para la próxima roja. Con los tres se completa el álbum de la tormenta y se elige entre el escudo o un trazo de dos o tres azules libres. Si el camino no es seguro, el trazo se sustituye por dos pasos extra en el siguiente dado normal. Fallar no resta fichas, sellos ni premios anteriores.

## Capturas

Chromium táctil con la escena real de Kinkaku-ji, semilla fija, perfiles ficticios y sin red externa. Se adelantó la agenda para capturar escenas concretas. El juego se detuvo en cada escena y se redimensionó el visor para comparar. Para comprobar las fichas de tinta y sus botones, se usó además la misma partida con el renderizado 3D suspendido en segundo plano. La parada en azul y la clasificación de prueba se pasaron a las funciones de la misión. Las referencias de mando se comprobaron con el registro de destinos del juego.

| Escena y tamaño | Antes | Después |
| --- | --- | --- |
| Colección · 1180 × 820 | ![Antes](nido-antes-1180.jpg) | ![Después](nido-despues-1180.jpg) |
| Colección · 820 × 1180 | ![Antes](nido-antes-820.jpg) | ![Después](nido-despues-820.jpg) |
| Colección · 390 × 844 | ![Antes](nido-antes-390.jpg) | ![Después](nido-despues-390.jpg) |
| Colección · 844 × 390 | ![Antes](nido-antes-844.jpg) | ![Después](nido-despues-844.jpg) |
| Eclosión · 1180 × 820 | ![Antes](nace-antes-1180.jpg) | ![Después](nace-despues-1180.jpg) |
| Eclosión · 390 × 844 | ![Antes](nace-antes-390.jpg) | ![Después](nace-despues-390.jpg) |
| Acompañante en el tablero · 1180 × 820 | ![Antes](tablero-antes-1180.jpg) | ![Después](tablero-despues-1180.jpg) |
| Acompañante en el tablero · 844 × 390 | ![Antes](tablero-antes-844.jpg) | ![Después](tablero-despues-844.jpg) |
| Pista de tinta · 1180 × 820 | ![Antes](sumi-antes-1180.jpg) | ![Después](sumi-despues-1180.jpg) |
| Pista de tinta · 390 × 844 | ![Antes](sumi-antes-390.jpg) | ![Después](sumi-despues-390.jpg) |
| Pista de tinta · 844 × 390 | ![Antes](sumi-antes-844.jpg) | ![Después](sumi-despues-844.jpg) |
| Segunda tinta · 1180 × 820 | ![Antes](dos-antes-1180.jpg) | ![Después](dos-despues-1180.jpg) |
| Premio de tinta · 1180 × 820 | ![Antes](premio-antes-1180.jpg) | ![Después](premio-despues-1180.jpg) |
| Premio de tinta · 390 × 844 | ![Antes](premio-antes-390.jpg) | ![Después](premio-despues-390.jpg) |
| Premio de tinta · 844 × 390 | ![Antes](premio-antes-844.jpg) | ![Después](premio-despues-844.jpg) |

Eclosión conjunta de cuatro jugadores en [iPad](todos-despues-1180.jpg), [iPhone vertical](todos-despues-390.jpg) e [iPhone horizontal](todos-despues-844.jpg).

Otra oportunidad tras no ganar el minijuego en [tableta](rescate-despues-1180.jpg), [móvil vertical](rescate-despues-390.jpg) y [horizontal](rescate-despues-844.jpg).

## Pruebas y alcance

- `node tools/fiesta-nidos456.js` ejecuta 630 combinaciones de tablero, duración y compañero. El ensayo fuerza las oportunidades de ayuda y contabiliza 2.880 activaciones. Prueba además las ocho combinaciones de acierto y fallo de la misión con y sin rescate, el empate, los eventos duplicados y una partida antigua. Comprueba la restauración con el serializador real, separación y combinación de cuentas simuladas, permisos de invitados, confirmación de precios, rescate de memoria y una única mascota visible tras 90 cambios de turno.
- `node tools/fiesta-cuentos455.js` y `node tools/fiesta-trazos455.js` comprueban la agenda, los colores y los caminos utilizables en ambos sentidos.
- Se ejecutaron también las pruebas de dado y mapa, bolsa, guardado y economía. Las pruebas de límite no predicen la probabilidad de victoria en una familia real.
- Quedan por medir Safari en hardware físico, mandos Bluetooth, dos dispositivos con cuentas reales y una partida completa con personas.
