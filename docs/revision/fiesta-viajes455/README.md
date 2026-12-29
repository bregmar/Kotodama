# Fiesta · Dos destinos secretos y cuatro viajes ampliados

![Sora lleva a Neko sobre las nubes del Fuji](floracion-vuelo-1180.jpg)

**Chūreitō.** En una partida de diez rondas, el Fuji florece desde la segunda. Elige el primer puente y pulsa **Subir a la ballena**. Sigue tres corrientes sobre las siete losas de Sora. Hay seis secuencias posibles. Tres aciertos dan a todos dos pasos más en el próximo dado normal. Puedes aterrizar antes y, si quedan suficientes rondas, elegir qué puente se abrirá después. También puedes abrir el paso directamente, sin volar.

![Mikan presenta los comercios de Mochi y Tama en Shibuya](nocturno-barrio-1180.jpg)

**Shibuya.** Desde la sexta ronda de diez, elige un vagón del último tren y pulsa **Seguir al gato**. Las huellas de Mikan conducen al barrio de los faroles. Resuelve los encargos de la confitería de Mochi y el telar de Tama en el orden que prefieras. Un acierto rescata una ficha por persona si el billete estaba equivocado. Con los dos aciertos puedes conservar las fichas o canjearlas por viento o protección para todos.

**Kinkaku-ji.** Reunid tres carpas pisando casillas azules. Visita una sala, elige **El acertijo**, recorre los sellos al revés y pide el **Tercer sello**. La bendición del lago protege a los líderes de una casilla roja y da viento al resto. Puedes elegir viento para todos. Fallar el último sello conserva el viento conseguido.

**Ginkaku-ji y Kasuga.** Desde la cuarta ronda de diez, visita el amuleto del mercado flotante. Pulsa **Ganar descuento** y resuelve la adivinanza. La rebaja de una ficha se mantiene para los demás jugadores cuando llegue su turno. Comprar sigue siendo opcional y los poderes iguales no se acumulan.

## Comparación con la versión 453

Las imágenes anteriores muestran el mismo punto de decisión en la versión publicada. Las escenas nuevas se muestran aparte.

| Parada | Horizontal 1180 × 820 | Vertical 820 × 1180 | Vertical 390 × 844 | Horizontal 844 × 390 |
| --- | --- | --- | --- | --- |
| Cima del Fuji | [Antes](floracion-antes-1180.jpg) · [Después](floracion-despues-1180.jpg) | [Antes](floracion-antes-820.jpg) · [Después](floracion-despues-820.jpg) | [Antes](floracion-antes-390.jpg) · [Después](floracion-despues-390.jpg) | [Antes](floracion-antes-844.jpg) · [Después](floracion-despues-844.jpg) |
| Último tren | [Antes](nocturno-antes-1180.jpg) · [Después](nocturno-despues-1180.jpg) | [Antes](nocturno-antes-820.jpg) · [Después](nocturno-despues-820.jpg) | [Antes](nocturno-antes-390.jpg) · [Después](nocturno-despues-390.jpg) | [Antes](nocturno-antes-844.jpg) · [Después](nocturno-despues-844.jpg) |
| Pabellón invertido | [Antes](espejo-antes-1180.jpg) · [Después](espejo-despues-1180.jpg) | [Antes](espejo-antes-820.jpg) · [Después](espejo-despues-820.jpg) | [Antes](espejo-antes-390.jpg) · [Después](espejo-despues-390.jpg) | [Antes](espejo-antes-844.jpg) · [Después](espejo-despues-844.jpg) |
| Mercado flotante | [Antes](mercado-antes-1180.jpg) · [Después](mercado-despues-1180.jpg) | [Antes](mercado-antes-820.jpg) · [Después](mercado-despues-820.jpg) | [Antes](mercado-antes-390.jpg) · [Después](mercado-despues-390.jpg) | [Antes](mercado-antes-844.jpg) · [Después](mercado-despues-844.jpg) |

## Momentos nuevos

| Parada | Horizontal 1180 × 820 | Vertical 820 × 1180 | Vertical 390 × 844 | Horizontal 844 × 390 |
| --- | --- | --- | --- | --- |
| La primera corriente | [Ver](floracion-vuelo-1180.jpg) | [Ver](floracion-vuelo-820.jpg) | [Ver](floracion-vuelo-390.jpg) | [Ver](floracion-vuelo-844.jpg) |
| El siguiente puente | [Ver](floracion-premio-1180.jpg) | [Ver](floracion-premio-820.jpg) | [Ver](floracion-premio-390.jpg) | [Ver](floracion-premio-844.jpg) |
| El barrio de los gatos | [Ver](nocturno-barrio-1180.jpg) | [Ver](nocturno-barrio-820.jpg) | [Ver](nocturno-barrio-390.jpg) | [Ver](nocturno-barrio-844.jpg) |
| Los dulces de Mochi | [Ver](nocturno-pastel-1180.jpg) | [Ver](nocturno-pastel-820.jpg) | [Ver](nocturno-pastel-390.jpg) | [Ver](nocturno-pastel-844.jpg) |
| El regalo de Mikan | [Ver](nocturno-ceremonia-1180.jpg) | [Ver](nocturno-ceremonia-820.jpg) | [Ver](nocturno-ceremonia-390.jpg) | [Ver](nocturno-ceremonia-844.jpg) |

| El tercer sello | La adivinanza del mercado |
| --- | --- |
| ![Tercer sello](espejo-corona-390.jpg) | ![Adivinanza del mercado](mercado-regateo-390.jpg) |

## Alcance y pruebas

- `fiesta-horizonte.js` contiene la geometría original de Sora, sus aletas y cola articuladas, el circuito, los tres gatos, los comercios y sus animaciones. `index.html` carga el módulo. Los viajes reutilizan la cámara, el personaje, la iluminación y el renderizador existentes.
- `fiesta-rutas.js` gestiona las decisiones, la cámara, las pistas y la versión ligera. `fiesta-pasajes.js` y `fiesta-viajes.js` confirman los premios, guardan el recorrido y avisan al álbum. El ajuste local `kFzHorizonte=0` permite conservar las elecciones anteriores.
- `node tools/fiesta-pasajes.js` comprueba 120 viajes con 9.044 cuadros simulados, incluidos trayectos abreviados, cancelación, compras y saldos, poderes, guardado, puentes antiguos, reversibilidad y liberación de recursos. Una segunda ejecución con el catálogo del álbum de la rama de leyendas comprobó también las entradas de la ballena y el barrio.
- Capturas en Chromium con WebGL, tacto emulado, control del reloj, Neko y tres rivales CPU, diez rondas configuradas y semilla de viaje 0. Se forzó la ronda de la visita y se comprobó que el mando pueda enfocar las opciones activas. Los cuadros de estas pruebas no miden el rendimiento en un dispositivo.
- Queda probar la mezcla de sonido, el mando Bluetooth, la fluidez y el consumo de memoria en Safari de iPhone y iPad reales.
