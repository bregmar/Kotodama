# Fiesta · Arces junto al camino

El árbol se construye una vez por aparición en el tablero. Cada copa reúne nueve racimos y veintisiete hojas recortadas. Las hojas comparten el viento, la iluminación y la oclusión del árbol. No hay texturas externas, objetos de escena por hoja ni trabajo nuevo en el bucle de animación.

## Comprobación en partida

Comparación de `84bc2270` con esta rama usando Chromium y WebGL por software, servidor HTTP local y un montaje de prueba de Fiesta. Se abrieron el Templo Kinkaku-ji y el Parque de Nara con Kodama, Neko, Kappa y Kitsune. En el primer turno se situó a Kodama en la casilla de índice 5, con cámara `orbit(0, .91, -.28)`, semilla de prueba 12 y el mismo reloj simulado. El montaje deja avanzar la simulación y dibuja el fotograma que se quiere medir. Las imágenes son capturas del juego.

| Tablero y pantalla | Antes | Después |
|---|---|---|
| Kinkaku-ji 1180×820 | ![Antes](antes-kinkakuji-1180x820.jpg) | ![Después](despues-kinkakuji-1180x820.jpg) |
| Kinkaku-ji 820×1180 | ![Antes](antes-kinkakuji-820x1180.jpg) | ![Después](despues-kinkakuji-820x1180.jpg) |
| Kinkaku-ji 390×844 | ![Antes](antes-kinkakuji-390x844.jpg) | ![Después](despues-kinkakuji-390x844.jpg) |
| Nara 1180×820 | ![Antes](antes-nara-1180x820.jpg) | ![Después](despues-nara-1180x820.jpg) |

## Coste del fotograma completo

| Toma | Llamadas | Triángulos | Geometrías | Texturas |
|---|---:|---:|---:|---:|
| Kinkaku-ji en iPad horizontal | 856 → 856|2092436 → 2092254|582 → 582|78 → 78 |
| Kinkaku-ji en iPad vertical | 811 → 798|2066942 → 2066162|578 → 578|75 → 75 |
| Kinkaku-ji en iPhone | 734 → 729|2047606 → 2048270|571 → 570|73 → 73 |
| Nara en iPad horizontal | 432 → 432|2383770 → 2383870|443 → 443|68 → 68 |

Los contadores son de `renderer.info`. Incluyen las decoraciones aleatorias de cada escena. En las ocho ejecuciones se abrió y cerró el tablero sin errores de consola. La textura del césped recibió un único evento de liberación por salida.

## Comprobación de la malla

Se contrastó `FZ_S2.maple(1, paleta)` con la versión original mediante Three.js del repositorio. Se usaron 64 semillas (múltiplos de 13579), cinco variantes de color y los dos estados de `kFzFronda`. Las 640 comparaciones conservaron el siguiente valor del generador del tablero y un único objeto de malla. Todos los vértices, colores y normales son finitos. Los arces activos tienen 1110 triángulos frente a 1112. Con `localStorage.kFzFronda = '0'` y tras recargar, posiciones y colores coinciden con la versión anterior.

Queda comprobar en un iPad físico el giro cerca de las ramas durante una partida larga. Estos contadores permiten comparar la carga de escena. La frecuencia de fotogramas requiere una medición en el dispositivo.
