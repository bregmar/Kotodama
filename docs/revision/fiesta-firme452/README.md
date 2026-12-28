# Resultados de Fiesta en móviles

El panel cubre la escena mientras salen los retratos. El escenario de prueba contiene 18 mallas, el tablero de Kinkaku-ji y cuatro participantes. Se ha detenido el bucle para observar el cambio de escena con el mismo encuadre. Son medidas de recursos de WebGL en Chromium con renderizado por software. No miden la memoria física del teléfono.

|Ancho|Antes|Después|
|---|---|---|
|1180|![Antes](podio-antes-1180.jpg)|![Después](podio-despues-1180.jpg)|
|820|![Antes](podio-antes-820.jpg)|![Después](podio-despues-820.jpg)|
|390|![Antes](podio-antes-390.jpg)|![Después](podio-despues-390.jpg)|

En esta escena las texturas activas bajaron de 7 a 0 durante el panel. El contador de geometrías pasó de 452 a 441. Al salir del juego ambos contadores volvieron a cero. La prueba de regresión se ejecuta con `node tools/fiesta-descanso.js`.

Queda repetir 25 rondas en Safari de iPhone e iPad, especialmente la vuelta al tablero en las rondas 6 y 13. Revisar sonido, mando, tacto, restauración y terminaciones por el sistema operativo.
