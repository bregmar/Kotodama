## Segundo plano en Fiesta

- `fiesta.js` recupera memoria de la repetición, los filtros de cámara, las listas de renderizado y las sombras de actualización automática. Conserva las escenas, el contexto, el tamaño del lienzo y los datos de partida.
- `fiesta-mando.js` activa la limpieza tras pausar una partida local al ocultar la app. Si llegan dos avisos de suspensión seguidos se atienden una vez. Se respetan los invitados y la pausa hasta recibir una nueva pulsación.
- `tools/fiesta-suspension461.js`, `tools/fiesta-suspension461.html` y `tools/fiesta-imagen.html` prueban el ciclo, las referencias compartidas, la restauración y el mando. Pasaron también las pruebas de descanso, giros, cadencia, estabilidad, relevo de sombras, tablero y cierre.
- En Chromium con WebGL y la misma escena pequeña, 25 regresos sin acumular texturas. En segundo plano se mantienen 2 de las 10 texturas del ensayo. Cero al salir. Falta comprobar la presión de memoria en iOS real.

| Formato del informe | Antes | Después |
|---|---|---|
| iPad | ![Antes](./1180-antes.jpg) | ![Después](./1180-despues.jpg) |
| iPhone | ![Antes](./390-antes.jpg) | ![Después](./390-despues.jpg) |
