# Cuatro variantes y un concierto en familia

| Edición | Antes | Después |
|---|---|---|
| Festival de los arces | ![Antes](g-sumo-antes-1180.jpg) | ![Después](g-sumo-despues-1180.jpg) |
| Expreso de nieve | ![Antes](g-shinkansen-antes-390.jpg) | ![Después](g-shinkansen-despues-390.jpg) |
| Galope de luna | ![Antes](g-caballitos-antes-820.jpg) | ![Después](g-caballitos-despues-820.jpg) |
| Corrientes ascendentes | ![Antes](d-avion-antes-1180.jpg) | ![Después](d-avion-despues-1180.jpg) |
| Taiko en iPhone vertical | ![Antes](concierto-antes-390.jpg) | ![Después](concierto-despues-390.jpg) |
| Taiko en iPhone horizontal | ![Antes](concierto-antes-844.jpg) | ![Después](concierto-despues-844.jpg) |
| Taiko en iPad vertical | ![Antes](concierto-antes-820.jpg) | ![Después](concierto-despues-820.jpg) |
| Taiko en iPad horizontal | ![Antes](concierto-antes-1180.jpg) | ![Después](concierto-despues-1180.jpg) |

## Reglas

- En `fiesta-minis-sumo.js`, la corona de hojas marca cuándo aprovechar el arce. Quedarse quieto y soltar la palanca en el centro amortigua un empujón por floración. El anillo turquesa muestra el apoyo. Lanzarse al ataque sigue dando fuerza.
- En `fiesta-minis-shinkansen.js`, tres balizas acompañan cada tren. En la ronda de hielo, una pulsación en el primer verde reserva tres puntos y permite repetir la frenada en el dorado. Si se deja pasar la ocasión se conserva el primer resultado. La CPU también tiene que reaccionar.
- En `fiesta-minis2.js`, el conejo de la luna acompaña la carrera y la luz del farol se refleja en la pista. Tras tropezar hay 3,35 s para encadenar cuatro pasos a ritmo. Se consigue un impulso corto sin recuperar el tiempo perdido ni la serie de saltos.
- En `fiesta-minis-vs.js`, los pétalos muestran la dirección de la espiral y las bandas de la pista muestran el valor de un tiro. Dos vuelos de tres o cinco puntos seguidos dan un punto extra. Se refleja en el marcador y la llamada del último tiro.
- `fiesta-como.js` explica las reglas. En `fiesta-cuentos.js` y `fiesta-cuentos.css`, el taiko confirma cada toque por número y color, mueve las baquetas y muestra el total y los plenos. Los fuegos celebran la coordinación del grupo. El mismo reloj gobierna los toques y el aro. Una demora de dibujo no puede consumir toda una ventana.

## Comprobaciones

- `node tools/fiesta-contraste456.js` verifica los límites de las cuatro reglas y comprueba el apoyo y la frenada a 20, 30, 60 y 120 pasos por segundo.
- `node tools/fiesta-retos455.js` verifica 74 guías, 1.140 saltos, 480 vuelos, 72 trenes y las cuatro ventanas del arce.
- `node tools/fiesta-cuentos455.js` verifica 1.260 calendarios, 40.320 toques y restauración de historias.
- Las capturas proceden de Chromium con cuadros controlados. Se completaron las cuatro variantes en las dimensiones indicadas, sin errores registrados y con retorno de los controles a cero. La prueba del festival intercaló pausa y cuatro tamaños. Con toques simultáneos simulados consiguió 32 aciertos, ocho plenos y dos fichas por jugador. Falta validar rendimiento, sensaciones y el tacto compartido en los dispositivos de la familia.
