# La travesía de la grulla

En Sensō-ji, elegir el desvío junto al río al este del tablero. Hay que terminar la tirada en la casilla de la barca, la segunda del ramal. La guía de Tanuki da una pista al principio, sin revelar la isla.

* La ruta rápida concede tres fichas y deja al jugador cerca del templo. La nueva barca de madera lleva faroles, cabina y estela. La cámara sigue la proa al tomar las curvas.
* Seguir a la grulla abre un viaje fantástico. El embarcadero de Hiroshima recuerda la Cúpula de Genbaku y el Monumento a la Paz de los Niños. El homenaje no incluye puntos ni premios.
* Al disiparse la bruma aparece la isla de Miyajima. Se puede ir por el santuario de Itsukushima o por Daishō-in. Ambos caminos conducen al altar de la grulla.
* El viaje es gratuito. En el altar se ve el precio normal del sello y el saldo posterior antes de decidir. El sello cuenta una vez por jugador y partida. El regreso atraviesa el torii y conserva la posición y el historial del desvío. Si no compras el sello, puedes volver a explorar.

## Escenas nuevas

![El puerto de Hiroshima](puerto-despues-1180.jpg)
![La llegada a Miyajima](isla-despues-1180.jpg)
![El camino de Daishō-in](santuario-despues-1180.jpg)
![Decisión en el altar](sello-despues-1180.jpg)
![El torii de regreso](portal-despues-1180.jpg)

[Vertical de iPad](isla-despues-820.jpg) · [Vertical de teléfono](isla-despues-390.jpg)

## Revisión

Comparar en el PR los dos barcos en el mismo momento del trayecto rápido. Las imágenes son de Chromium, con reloj de prueba. En la ruta del altar se probaron tanto la compra como la renuncia, sin saldo suficiente y con dos caminos. En el recorrido de cámara se pasó de 31 a 11 fichas, se obtuvo un sello y se volvió a la casilla 30. La prueba del trayecto rápido terminó en la casilla 10 con 34 fichas. Al salir del tablero el contador del renderizador quedó en cero geometrías y texturas.

La isla se construye solo durante el viaje y comparte renderizador y personaje con el tablero. La cámara y la animación respetan la preferencia de movimiento reducido. Se puede omitir el desvío con `localStorage.kFzIsla='0'`. Las voces de la capitana y de la grulla son opcionales y se integran con el PR #842.

Para repetir las pruebas de rutas desde la raíz, ejecutar `node tools/fiesta-isla.js`. Falta revisar en el iPad el cambio de orientación en pleno viaje, comprobar el sonido de la travesía y medir el efecto sobre la memoria en una partida larga.

## El vuelo de Hakuryū

El dragón usa ahora las coordenadas locales de la barca. Al devolver la ficha se restablecen los indicadores de vuelo. Se comprueban también al cancelar. Estas comparaciones muestran el problema encontrado durante la integración de la travesía y la corrección, con las mismas posiciones de cámara.

| Toma | Primer ensayo | Corrección |
|---|---|---|
| Puerto | ![Vuelo fuera de la barca](dragon-puerto-antes.jpg) | ![A bordo](dragon-puerto-despues.jpg) |
| Portal | ![Fuera del plano](dragon-portal-antes.jpg) | ![Regreso a Sensō-ji](dragon-portal-despues.jpg) |

En la prueba conjunta con el PR #842, el motor inició las seis intervenciones del viaje. Se comprobó el guardado después del portal y la limpieza al cerrar. Falta escuchar la mezcla y probar con mando en el dispositivo.
