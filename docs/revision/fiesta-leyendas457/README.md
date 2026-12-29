## Cambios

- `fiesta-leyendas.js`, `fiesta.js` y `fiesta-gente.js` incorporan el jardín de las cuatro estaciones en Ginkaku-ji, la noche de los yōkai en Yasaka y el valle de papel en Katsuō-ji. La pasarela se aparta del camino, conecta dos casillas en ambos sentidos y respeta peajes, templos y mareas.
- `fiesta-estampas.js`, `fiesta-estampas.css` y `fiesta-leyendas.css` ilustran la travesía cooperativa sobre el dragón de Zōjō-ji y la isla de Sensō-ji. Son ilustraciones animadas originales, con relieve, brillos y movimiento reducido opcional.
- `fiesta-cuentos.js` y `core2.js` incorporan el lazo dorado. Hay que memorizar cuatro o cinco tesoros, con una repetición y margen para un fallo. En una partida local queda en la colección del perfil. Los invitados no modifican perfiles ajenos.
- `index.html` carga los módulos y `tools/fiesta-leyendas457.js` comprueba las reglas.

## Pruebas

130 calendarios y 2275 rondas simuladas. Verifiqué restauración sin duplicar atajos, posición del viajero en ambos sentidos y conservación de los encuentros anteriores. En Chromium comprobé un acierto tras repetir, un fallo recuperable, dos fallos y salida voluntaria. Capturas del tablero 3D real y de las ilustraciones con el panel de prueba.

Pendiente probar el tiempo de memorización con niños y los encuentros en Safari con mandos físicos.

## Comparativa

**Antes · Ginkaku-ji sin pasarela**

![Antes · Ginkaku-ji sin pasarela](./jardin-antes.jpg)

**Después · ciruelos**

![Después · ciruelos](./jardin-primavera.jpg)

**Invierno**

![Invierno](./jardin-nieve.jpg)

**Antes · boceto del dragón**

![Antes · boceto del dragón](./dragon-inicial.jpg)

**Después · dragón de las tormentas**

![Después · dragón de las tormentas](./dragon.jpg)

**Antes · encontrar un dibujo repetido**

![Antes · encontrar un dibujo repetido](./isla-inicial.jpg)

**Después · isla de las mascotas**

![Después · isla de las mascotas](./isla.jpg)

**El sendero de la marea**

![El sendero de la marea](./sendero.jpg)

**Vista vertical**

![Vista vertical](./sendero390.jpg)

**Vista horizontal**

![Vista horizontal](./sendero844.jpg)

**Noche de los yōkai**

![Noche de los yōkai](./mascaras.jpg)

**Valle de papel**

![Valle de papel](./origami.jpg)
