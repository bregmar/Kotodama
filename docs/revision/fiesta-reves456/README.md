# Los abanicos de Tanuki

La tienda ofrece dos abanicos. El azul cuesta 16 fichas y cambia el sentido de una persona durante un turno. El rojo cuesta 32 y lo hace para todos durante un turno de cada jugador. El precio normal admite el descuento de una ficha de Mugi cuando está disponible.

- Al elegirte giras ahora. Para los demás el cambio espera a su tirada y se conserva al guardar. El abanico en la ficha y el aviso de turno lo recuerdan.
- Si cancelas conservas el objeto. No se acumulan dos giros sobre la misma persona. Si ya no hay oportunidad de usar un abanico se retira de la tienda.
- El efecto se deshace al finalizar el turno. Una casilla de cambio de sentido permanente sigue cambiando el tablero.
- Volver por el lado del que acabas de salir con un abanico no da otro goshuin. También se comprueba el cruce de vuelta al recuperar el sentido inicial. El control se activa cuando se obtiene el sello y permite una visita nueva tras completar el recorrido. El portal del monje funciona como viaje independiente.
- Los abanicos se compran. Quedan fuera de los regalos aleatorios, las ruletas y las casillas de artículo.

## Galería

Capturas en Chromium táctil con la tienda y la bolsa en una escena aislada, con cuatro jugadores de prueba y un saldo inicial de 55 fichas. La vista del personaje para la elección individual usa los retratos de la rama de partida.

| Pantalla | Tienda anterior | Nueva tienda | Confirmación | Elegir jugador |
| --- | --- | --- | --- | --- |
| Teléfono vertical | [Antes](tienda-antes-390.jpg) | [Después](tienda-despues-390.jpg) | [Rojo](total-despues-390.jpg) | [Azul](elegir-despues-390.jpg) |
| Teléfono horizontal | [Antes](tienda-antes-844.jpg) | [Después](tienda-despues-844.jpg) | [Rojo](total-despues-844.jpg) | [Azul](elegir-despues-844.jpg) |
| Tableta horizontal | [Antes](tienda-antes-1180.jpg) | [Después](tienda-despues-1180.jpg) | [Rojo](total-despues-1180.jpg) | [Azul](elegir-despues-1180.jpg) |

## Pruebas

`node tools/fiesta-reves456.js` comprueba los dos sentidos, los turnos pendientes, el guardado de la ficha, el recorrido por los dos lados de los diez templos, las ramas paralelas y la disponibilidad en la última ronda. También se probó la compra por tacto de la reversa colectiva, con un saldo final de 23 fichas, y la elección de un rival con el abanico individual.

El PR [#921](https://github.com/bregmar/Kotodama/pull/921) calcula las llegadas de estrella con el sentido del próximo turno. El PR [#920](https://github.com/bregmar/Kotodama/pull/920) sustituye la ceremonia de sellado. Estos cambios se pueden integrar juntos. Falta ajustar los precios tras jugar en familia con mandos reales.
