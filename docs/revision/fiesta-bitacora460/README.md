## Fiesta · Medir las partidas largas desde la pausa

En la partida, abrir **Pausa → Estabilidad → Activar medición**. Empieza en la siguiente partida. Se puede desactivar y borrar con confirmación desde la misma pantalla. El registro es opcional y local.

- `fiesta-mando.js` añade la pantalla para tacto, teclado y mando. Distingue las salidas voluntarias, el marcador final y los intentos sin final registrado. Conserva los últimos 32 intentos sin nombres ni perfiles y anota la fase, las pérdidas de imagen del tablero y el uso del modo ligero.
- `fiesta.js` marca los cambios de fase, la presentación del resultado final y la salida. El medidor funciona sin activar el panel avanzado y sin escribir en cada fotograma.
- `tools/fiesta-bitacora460.js` comprueba el cálculo, la reanudación, los límites, dos sesiones, el borrado y el uso con almacenamiento bloqueado.
- `CODEX-LOG.md` y esta carpeta documentan la entrega.

### Cómo leer el porcentaje

Se divide el número de partidas nuevas que llegaron al marcador final entre las que llegaron y las que quedaron sin final registrado. Solo cuentan la misma duración y versión. Se excluyen las prácticas, las reanudaciones, el intento en curso y las salidas desde el menú. Una pestaña abierta en paralelo o cerrar la app manualmente desde el sistema también puede dejar un intento sin final. El indicador mide la finalización en una sesión y no identifica por sí solo la causa del corte.

### Verificación

Pasaron las pruebas de Node, la pausa en Chromium con mando simulado, la interacción táctil, la vuelta con Escape y la recuperación de imagen en `tools/fiesta-imagen.html`. Las capturas usan la pausa del juego en vistas simuladas con un estado de prueba de Kinkaku-ji. El porcentaje que aparece en «Ejemplo» es ficticio, sirve para mostrar una interrupción en la ronda 13 y otra partida completa. Falta medir en iPhone y iPad físicos.

| Vista | Antes | Después | Ejemplo |
|---|---|---|---|
| 390 × 844 | ![antes en 390](./390-antes.jpg) |  ![despues en 390](./390-despues.jpg) |  ![ejemplo en 390](./390-ejemplo.jpg) |
| 844 × 390 | ![antes en 844](./844-antes.jpg) |  ![despues en 844](./844-despues.jpg) |  ![ejemplo en 844](./844-ejemplo.jpg) |
| 820 × 1180 | ![antes en 820](./820-antes.jpg) |  ![despues en 820](./820-despues.jpg) |  ![ejemplo en 820](./820-ejemplo.jpg) |
| 1180 × 820 | ![antes en 1180](./1180-antes.jpg) |  ![despues en 1180](./1180-despues.jpg) |  ![ejemplo en 1180](./1180-ejemplo.jpg) |
