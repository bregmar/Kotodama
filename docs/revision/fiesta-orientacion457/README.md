## Cambios

- `fiesta-edges.js` mantiene las cuatro zonas de juego y ajusta las botoneras al espacio disponible. `gamepad.js` respeta los mismos ejes en las cuatro plazas.
- `fiesta-minis.js`, `fiesta-minis4.js` y `fiesta-minis5.js` mantienen derechas las cámaras de los saltos, la campana y el pintor de reserva. El Daruma principal va en el PR #933.
- `fiesta-minis-grupo.js`, `fiesta-minis-hata.js`, `fiesta-minis-vs.js` y `fiesta-minis-vs2.js` corrigen los números, indicadores de duelo, flechas y gestos de los jugadores de arriba.
- `tools/fiesta-orientacion457.js` cubre los cuatro bordes y detecta inversiones de cámara y de controles.

## Pruebas

En Chromium comprobé los ocho botones de una botonera de cuatro personas a 390 × 844, 844 × 390, 930 × 625 y 1180 × 820. Ninguno quedó tapado y cada botón activó la acción de su plaza. Las capturas aíslan los controles compartidos.

Pendiente validar la comodidad física de las cuatro plazas en iPad. Revisar junto con #933.

## Comparativa

**Antes · distribución de las cuatro botoneras**

![Antes · distribución de las cuatro botoneras](./antes.jpg)

**Después · todos leen en el mismo sentido**

![Después · todos leen en el mismo sentido](./despues.jpg)
