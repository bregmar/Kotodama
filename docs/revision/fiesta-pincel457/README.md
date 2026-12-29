## Cambios

- `fiesta-minis-ojos.js` permite arrastrar desde cualquier punto de la zona del jugador. El pincel empieza centrado y conserva su posición al levantar el dedo. Dos vistas en paralelo en horizontal y en columna en vertical. Con cuatro se usan cuatro cuadrantes. Todos miran en la misma dirección. Se mantiene la puntería directa con ratón y lápiz.
- `fiesta-como.js` explica el gesto. Una pista lateral muestra dónde se puede empezar.
- `tools/fiesta-pincel-tactil.js` comprueba dirección, escala y vuelta desde los bordes.

## Pruebas

Dieciséis combinaciones de tamaño y orientación. Prueba del Daruma 3D en Chromium con dos punteros táctiles simulados. Con el mismo gesto lateral, ambos pinceles se mueven en el mismo sentido y dejan tinta en su ojo. Volver a apoyar el dedo no desplaza la punta y cancelar el gesto libera el pincel.

Pendiente comprobar la sensibilidad con dos personas en un iPad físico.

## Comparativa

**Antes · ambos gestos caen fuera**

![Antes · ambos gestos caen fuera](./antes.jpg)

**Después · cada punta pinta su ojo**

![Después · cada punta pinta su ojo](./despues.jpg)

**Dos jugadores en vertical**

![Dos jugadores en vertical](./vertical.jpg)

**Cuatro vistas derechas**

![Cuatro vistas derechas](./cuatro.jpg)
