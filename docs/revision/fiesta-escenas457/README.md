# Fiesta · jardines, estanques y tejados

Comparativa de materiales en Chromium con WebGL por software, misma semilla y encuadre, frente a `d0207aae`. Las láminas aíslan mallas reales del juego para ver los cambios de cerca. El edificio y la superficie de agua se han reunido en una escena de prueba. Los tamaños corresponden a ventanas del navegador. Sigue pendiente comprobarlos con Safari en dispositivos físicos.

| Material | Antes | Después |
| --- | --- | --- |
| Kinkaku-ji, casillas y macizo en el tablero | ![Antes del rocío](kinkakuji-antes-960.jpg) | ![Después del rocío](kinkakuji-despues-960.jpg) |
| Diez jardines en una misma luz | ![Jardines antes](jardines-antes-1180.jpg) | ![Jardines después](jardines-despues-1180.jpg) |
| Cerámica y agua, 1180 × 820 | ![Tejas antes](tejas-antes-1180.jpg) | ![Tejas después](tejas-despues-1180.jpg) |
| Cerámica y agua, 390 × 844 | ![Tejas vertical antes](tejas-antes-390.jpg) | ![Tejas vertical después](tejas-despues-390.jpg) |

La vista del tablero en 960 × 600 confronta la espiga central y el césped bajo las hojas con el mismo encuadre. En ambos casos el render de la escena con las sombras dinámicas apagadas registró 134 llamadas y 735 817 triángulos. Este recuento no mide la duración de cada fotograma.

La primera fila de plantas reúne Sensō-ji, Chūreitō, Katsuo-ji, Kinkaku-ji y Ginkaku-ji. La segunda muestra Yasaka, Nara, Shibuya, Kasuga y Zōjō-ji.

## Cómo revisar

- Acercarse a un macizo y volver a la vista general. La luz de las gotas y las estrías debe apagarse con la distancia. Las raíces junto al camino tienen una penumbra con núcleo. En Shibuya la jardinera elevada queda fuera del cálculo de contacto en el césped.
- Girar frente al alero y revisar que las tejas continúan en cada esquina. Al mirar el agua, la segunda ola devuelve color al retirarse y conserva el pabellón reflejado.
- Para comparar por separado, guardar `'0'` en las claves de localStorage `kFzRocio`, `kFzCeramica` o `kFzAgua` y recargar. La última desactiva el sistema de reflejos completo. Eliminar las claves al terminar.

`node tools/fiesta-floracion.js` comprueba las diez paletas, movimiento reducido, el límite de 54 posiciones, las dos densidades y las uniones del tejado. La geometría conserva de 96 a 130 triángulos por macizo en el modo compacto y de 142 a 193 en el completo. Esta mejora reutiliza los materiales, atributos y la textura de contacto. No introduce texturas adicionales, más luces ni pases de renderizado.
