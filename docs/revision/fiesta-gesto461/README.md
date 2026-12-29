# Fiesta · Manos, rivalidades y reacciones del podio

Un encuentro tiene memoria. Tras dos cruces, antes del duelo florece una insignia con los colores de los dos personajes. Se enciende un pétalo por cruce hasta completar cinco. Si ya ganaron como compañeros, el segundo recibe al primero con una sonrisa. Al ganar de nuevo juntos, uno propone el gesto y el otro responde.

## Cambios

- `fiesta-resultados.js` mide las manos en el espacio de la escena. Las dos figuras alzan las palmas, chocan y luego se acercan por los hombros. La muñeca libre acompaña el salto y vuelve a abrirse en el abrazo. Si el tocado, arma o anatomía lo impiden, se conserva la venia con la mano apoyada o el saludo de hocico de Hakuryū. Dos cordones de colores siguen el gesto detrás de la pareja.
- `caras.js` y `fiesta-resultados.js` sincronizan la mirada y el cabeceo con los turnos de hablar. El retrato sigue actuando tras bajar el brazo. En empate los jugadores se miran, en derrota vuelven a levantar el ánimo y en remontada toman aire al relajarse el gesto. Un abanico dibujado por pliegues acompaña el segundo movimiento. Se conserva el tiempo extra de 1,5 s y se puede seguir sin esperar.
- La remontada usa la primera victoria de ese asiento después de dos o más derrotas. Se reconoce en la ronda actual con la memoria que ya guarda Fiesta. Se respetan los empates, los premios, los sorteos y la opción de movimiento reducido.
- `fiesta.js` redistribuye el peso del bajo de Tengu en el empeine correspondiente y suaviza la unión con las sandalias al preparar el modelo. La celebración usa límites diferentes en la manga del abanico y en el hombro izquierdo. Se conserva el salto. Los modelos tienen un hueso por mano. Se orientan codo, antebrazo y muñeca manteniendo los dedos juntos.

## Comparativa

Son láminas de control con fotogramas del renderizador del juego sobre un fondo común. Se usó Chromium con WebGL por software, reloj de prueba y la misma secuencia en la base 2.54 y en esta rama. Las medidas corresponden a ventanas simuladas. Se ensayaron por separado el duelo, la palmada a los 600 ms, el abrazo al segundo y los dos retratos.

### iPad horizontal · 1180 × 820

Antes

![El duelo, la palmada, el abrazo y la recuperación en 2.54](./ipad-antes.jpg)

Después

![Insignia de rivalidad, choque de manos, abrazo y remontada](./ipad-despues.jpg)

### iPhone vertical · 390 × 844

| Antes | Después |
| --- | --- |
| ![Cuatro tomas en la base](./iphone-antes.jpg) | ![Cuatro tomas de esta rama](./iphone-despues.jpg) |

### Tengu en carrera, salto y dos celebraciones

![Tengu antes del ajuste](./ipad-tengu-antes.jpg)

![Tengu después del ajuste](./ipad-tengu-despues.jpg)

| Antes | Después |
| --- | --- |
| ![Tengu en iPhone antes](./iphone-tengu-antes.jpg) | ![Tengu en iPhone después](./iphone-tengu-despues.jpg) |

## Verificación

- `node tools/fiesta-sandalias460.js` compara las mismas 205.380 muestras sobre los 12 clips de Tengu. Pasó de 13 estiramientos en 2.54 a cero. Se mantuvieron los dos criterios simultáneos, más del 1,4 % de la altura y más de 1,5 veces la longitud original. Además se recorrieron todas las aristas únicas de al menos 0,6 % de la altura en 25 instantes por clip. En 13.559.700 controles hubo 733 casos en 2.54 y cero en la rama. Se repitieron las tres celebraciones con el rango propio de victoria. En 3.389.925 controles hubo 30.620 casos en 2.54 y cero en la rama. El alargamiento máximo pasó de 0,04644 a 0,01373. Al comparar con 2.54 se ejecutó la misma prueba con el código previo, dejando continuar las mediciones tras cada incumplimiento. La distancia mínima entre las plantas fue del 8,7 % de la altura y el desnivel máximo del 0,33 %.
- `node tools/fiesta-gestos461.js` recorre 137.598 cuadros de movimiento de los 19 perfiles de presentación. Comprueba ambos lados, cinco desenlaces a 30, 60 y 120 Hz, tres historiales de rivalidad y la detección de remontadas con nombres repetidos.
- `node tools/fiesta-parejas.js` distingue el contacto de manos del abrazo posterior, prueba la salida durante la toma y confirma que se recuperan las matrices de los huesos, la mirada y el estado del actor. `node tools/fiesta-frente.js` cubre 25 pares de entradas y cuatro formas de interrumpirlas.
- `node tools/fiesta-palmas456.js` mantiene 31.938 comprobaciones de la malla de las manos que disponen de muestra. En la prueba de parejas se midieron 107 giros de muñeca con máximo de 7,15 grados.

Queda probar la lectura en iPhone y iPad físicos con mando, tacto y sonido. Las medidas de aristas corresponden a los instantes ensayados. No miden la tasa de cuadros ni certifican todas las combinaciones de ropa, cámara y personajes.
