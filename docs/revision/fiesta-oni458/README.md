## Cambios

- `fiesta-minis-vs.js` abre los paneles por completo al principio, intercala aperturas parciales tras seis segundos y deja ver media cara en parte de la recta final. Las ventanas se cierran por delante de las máscaras.
- Los dos jugadores reciben la misma secuencia. La CPU también espera a que se vea la cara y reconoce más despacio las apariciones parciales.
- `fiesta-como.js` explica qué color buscar. `tools/fiesta-oni458.js` comprueba los paneles y el criterio para aceptar un tiro. `tools/fiesta-duelos.js` comprueba también que un tiro lanzado antes de tiempo no puntúa cuando se abre la ventana.

## Pruebas

En Chromium se completó el duelo en 1180 × 820 con 329 mediciones, sin desbordes, errores ni mandos residuales. Se verificaron apertura, giro, amuleto y las tres máscaras.

Pendiente comparar con la familia la dificultad de la última tanda en iPad y en iPhone.

## Comparativa

**Antes · Las ventanas al final del duelo**

![Antes · Las ventanas al final del duelo](./oni-antes.jpg)

**Después · Oni azul y Otafuku parcialmente ocultos**

![Después · Oni azul y Otafuku parcialmente ocultos](./oni-despues.jpg)
