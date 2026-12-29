## Cambios

- `fiesta-arcade-mina.js` añade Pozo de luna para duelo, Vetas gemelas para dos equipos y Ámbar bajo tierra para todos. Carritos, sacos, oni, cristales y monedas con hueco cuadrado y canto animado se dibujan en código.
- `fiesta-arcade-sala.js` y `index.html` cargan el juego y muestran una demostración animada en cuatro pasos con el valor de cada objetivo. La franja roja avisa de la caída antes de que se abra el saco.
- `tools/fiesta-mina457.js` y `tools/fiesta-arcade456.js` comprueban tesoros, aturdimientos y resultados por modalidad.

## Pruebas

261 partidas de CPU en los 35 juegos del arcade y comprobaciones de la caída, la recogida y el premio por equipo. En Chromium probé las tres modalidades de principio a fin con el reloj del navegador y audio de prueba. Las tres cerraron su lienzo al terminar.

Pendiente ajustar la velocidad con niños y medir el rendimiento de Safari con cuatro personas.

## Comparativa

**Antes · el arcade sin las minas**

![Antes · el arcade sin las minas](./antes.jpg)

**Primer diseño de la mina**

![Primer diseño de la mina](./primera.jpg)

**Después · demostración y leyenda**

![Después · demostración y leyenda](./guia.jpg)

**Duelo · Pozo de luna**

![Duelo · Pozo de luna](./pozo.jpg)

**Dos contra dos · Vetas gemelas**

![Dos contra dos · Vetas gemelas](./veta.jpg)

**Todos contra todos · Ámbar bajo tierra**

![Todos contra todos · Ámbar bajo tierra](./ambar.jpg)
