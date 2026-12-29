## Cambios

- `fiesta-minis-ojos.js` permite arrastrar desde cualquier punto de la zona del jugador. El pincel empieza centrado y conserva su posición al levantar el dedo. Cada jugador tiene su propio contacto, también en la mitad girada. Se mantiene la puntería directa con ratón y lápiz.
- `fiesta-como.js` explica el gesto. Una pista lateral muestra dónde se puede empezar.
- `tools/fiesta-pincel-tactil.js` comprueba dirección, escala y vuelta desde los bordes.

## Pruebas

Ocho combinaciones de tamaño y orientación. Prueba del Daruma 3D en Chromium con dos punteros táctiles simulados. Con el mismo gesto lateral, ambos pasan del 0 % al 15 % de relleno. Volver a apoyar el dedo no desplaza la punta y cancelar el gesto libera el pincel.

Pendiente comprobar la sensibilidad con dos personas en un iPad físico.

## Comparativa

**Antes · ambos gestos caen fuera**

![Antes · ambos gestos caen fuera](./antes.jpg)

**Después · cada punta pinta su ojo**

![Después · cada punta pinta su ojo](./despues.jpg)
