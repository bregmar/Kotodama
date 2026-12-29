# Fiesta · El goshuin queda por delante

La carpa de Kinkaku-ji saltaba siempre a la misma casilla. Con el tablero en reversa, esa casilla quedaba detrás del templo. La ruta gratuita más corta obligaba a caminar 23 pasos. Con el cambio, el siguiente paso llega al templo y se ofrece la compra normal.

| Kinkaku-ji, ronda 6 de 25 | Antes | Después |
| --- | --- | --- |
| Al bajar de la carpa | ![Sora a la izquierda del templo](antes-lago.jpg) | ![Sora a la derecha del templo](despues-lago.jpg) |
| Ver ruta, horizontal | ![23 pasos hasta el templo](antes-mapa.jpg) | ![Un solo paso hasta el templo](despues-mapa.jpg) |
| Ver ruta, vertical | ![Recorrido largo en móvil](antes-movil.jpg) | ![Llegada directa en móvil](despues-movil.jpg) |

## Qué cambia

El cálculo en `fiesta-scene.js` consulta el sentido previsto para el siguiente turno del viajero. En reversa encuentra el otro acceso recorriendo los enlaces de la ruta principal desde el templo. En partidas sin efectos temporales usa el sentido del tablero. Un cambio de dirección decidido **después** del viaje sigue siendo una jugada válida.

| Tablero | Viaje | Pasos pendientes | Destino normal | Destino en reversa |
| --- | --- | ---: | ---: | ---: |
| Sensō-ji | Barca del río Sumida | 2 | 10 | 14 |
| Chūreito | Teleférico y excursión del Fuji | 1 | 12 | 14 |
| Kinkaku-ji | Carpa dorada | 1 | 22 | 24 |
| Namba Yasaka | Viento del tengu | 1 | 18 | 20 |
| Shibuya | Expreso y azotea | 2 | 45 | 1 |

Los números de destino identifican las casillas internas de cada tablero. El desembarco de la barca cambia de orilla para evitar saltar sobre el templo. Los vuelos de `fiesta-scene2.js`, el tren de `fiesta-shibuya.js` y las excursiones de `fiesta-viajes.js` consultan la misma regla. Se conservan los precios, los premios y los viajes con otros destinos, entre ellos Miyajima.

## Verificación

- `node tools/fiesta-estrella456.js` comprueba las siete llegadas en 42 combinaciones. Verifica el camino gratuito, la distancia, las fichas, los sellos y el historial de la ficha. Incluye partidas sin módulo temporal y una simulación de los dos sentidos previstos. Con `fiesta-reves.js` se ejecutan además 28 casos con los objetos individuales y colectivos. Pasaron los 70 casos al probar ambas ramas juntas.
- `node tools/fiesta-viajes.js` recorre 180 viajes y 608 rutas. Se corrigió la expectativa de llegada al Fuji en reversa.
- `node tools/fiesta-cruce.js` comprueba 450 turnos y 1888 fotogramas de tráfico, las dos direcciones y el expreso.
- Capturas en Chromium con el tablero 3D, la carpa y el mapa del juego a 1180 × 820 y 390 × 844. Se aceleró el vuelo y se fijó la ronda para repetir el caso. La proyección de las siete rutas también se comprobó a 820 × 1180. Falta la comprobación en un iPhone o iPad físico.
