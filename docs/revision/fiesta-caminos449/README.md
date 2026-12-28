# Fiesta · Qué gano si voy por aquí

Cada tarjeta distingue dónde caerá el dado, cuánto se paga, qué ofrece el camino y cuánto quedará para el sello. Si hay otra decisión antes de acabar los pasos, la previsión se detiene en ese cruce.

Los recorridos con más pasos pueden ofrecer un viento de dos pasos en el siguiente dado normal, un amuleto contra una casilla roja o un dado doble. Un peaje que no acorta el recorrido da prioridad al dado doble. La bolsa nunca supera los tres artículos. Si faltan huecos se ofrece una protección o impulso disponible. El premio se cobra una vez por ficha y cruce en ese sentido. Queda registrado en el guardado. La CPU usa los mismos precios y límites.

En Kasuga, el camino de las linternas desembocaba después del santuario. El último tramo se ha alineado con la puerta y termina en la casilla del sello. Se conservan los índices del tablero. El precio sigue siendo cinco fichas y se llega en siete pasos desde el cruce.

## Pruebas

- `node tools/fiesta-sendas.js` recorre los diez tableros. Hay 41 decisiones en sentido normal y 39 en reversa, aparte del semáforo central. Se ensayaron 960 combinaciones de dirección, saldo, marea y bolsa. Incluye los once peajes, la cancelación antes de pagar, la confirmación y una elección de la CPU.
- `node tools/fiesta-dado-mapa-test.js` comprueba destinos, pasos y costes.
- Las imágenes aíslan la interfaz real de elección sobre fondo de prueba en Chromium. Se usaron datos de los tableros con cuatro tiradas fijas. Se comprobó además el formato horizontal de 844 × 390. Faltan la valoración con niños y partidas largas en Safari para contrastar el valor de cada premio.

## Capturas

| Prueba | Antes | Después |
| --- | --- | --- |
| Kinkaku-ji · Puente rojo | [Horizontal](puente-antes-1180.jpg) · [Vertical](puente-antes-820.jpg) · [Móvil](puente-antes-390.jpg) | [Horizontal](puente-despues-1180.jpg) · [Vertical](puente-despues-820.jpg) · [Móvil](puente-despues-390.jpg) |
| Kasuga · Linternas | [Horizontal](faroles-antes-1180.jpg) · [Vertical](faroles-antes-820.jpg) · [Móvil](faroles-antes-390.jpg) | [Horizontal](faroles-despues-1180.jpg) · [Vertical](faroles-despues-820.jpg) · [Móvil](faroles-despues-390.jpg) |
| Sensō-ji · Faroles | [Horizontal](viento-antes-1180.jpg) · [Vertical](viento-antes-820.jpg) · [Móvil](viento-antes-390.jpg) | [Horizontal](viento-despues-1180.jpg) · [Vertical](viento-despues-820.jpg) · [Móvil](viento-despues-390.jpg) |
| Katsuō-ji · Terrazas | [Horizontal](senda-antes-1180.jpg) · [Vertical](senda-antes-820.jpg) · [Móvil](senda-antes-390.jpg) | [Horizontal](senda-despues-1180.jpg) · [Vertical](senda-despues-820.jpg) · [Móvil](senda-despues-390.jpg) |
