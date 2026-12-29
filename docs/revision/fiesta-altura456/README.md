# Fiesta · Shibuya a vista de pájaro, de la calle al cruce

Eleva y estabiliza la cámara en Shibuya, abre el plano antes de decidir, marca el origen y conserva visibles las casillas de ambas rutas. Aparta las fachadas y el viaducto por donde pasa el trazo. Vuelve a mostrar los edificios al salir.

17 360 muestras de los movimientos y aterrizajes, 108 casos de cámara y 450 turnos de tráfico. Capturas en cuatro tamaños de Chromium sin errores de consola. Pendiente verificar confort en iPhone e iPad físicos.

En la ruta automática el jugador conserva la dirección de la marcha sin que la vista rote al girar en una calle. El plano sube a unos 78 grados para elegir. Se respetan la órbita manual, el modo de movimiento reducido y el mapa libre. La comparativa de los cruces usa el mismo dado de cuatro pasos en la estación, la avenida norte y la calle de comercios. Las letras identifican los puntos de llegada. Si queda otra bifurcación, se señala hasta dónde se puede predecir el recorrido.

Pruebas reproducibles con `node tools/fiesta-altura456.js`, `node tools/fiesta-plano.js` y `node tools/fiesta-cruce.js`.

## Comparación con Kotodama 2.50

| Escena | Antes | Después |
| --- | --- | --- |
| calle 1180 | ![calle 1180 antes](calle-antes-1180.jpg) | ![calle 1180 después](calle-despues-1180.jpg) |
| calle 390 | ![calle 390 antes](calle-antes-390.jpg) | ![calle 390 después](calle-despues-390.jpg) |
| calle 820 | ![calle 820 antes](calle-antes-820.jpg) | ![calle 820 después](calle-despues-820.jpg) |
| calle 844 | ![calle 844 antes](calle-antes-844.jpg) | ![calle 844 después](calle-despues-844.jpg) |
| cruce 1180 | ![cruce 1180 antes](cruce-antes-1180.jpg) | ![cruce 1180 después](cruce-despues-1180.jpg) |
| cruce 390 | ![cruce 390 antes](cruce-antes-390.jpg) | ![cruce 390 después](cruce-despues-390.jpg) |
| cruce 820 | ![cruce 820 antes](cruce-antes-820.jpg) | ![cruce 820 después](cruce-despues-820.jpg) |
| cruce 844 | ![cruce 844 antes](cruce-antes-844.jpg) | ![cruce 844 después](cruce-despues-844.jpg) |
