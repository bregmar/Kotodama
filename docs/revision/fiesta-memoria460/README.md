## Fiesta · Menos recursos al terminar el minijuego

- `fiesta-resultados.js` reutiliza el contexto WebGL del tablero en móviles cuando una cortina o un fondo opaco cubre la pantalla. Copia un recorte transparente y restablece el área de dibujo, la luz y las sombras incluso si falla el renderizado. Mantiene la foto de respaldo en modo de ahorro y de rescate.
- `fiesta.js` protege la cámara principal al retirar los retratos. Al cambiar de partida durante una espera, la anterior deja de avanzar o guardar turnos en la siguiente.
- `CODEX-LOG.md` indica el alcance y la verificación pendiente.

### Qué se midió

1. En `tools/fiesta-estudio460.html` se completaron 25 ciclos con dos escenas temporales, un duelo y cuatro retratos por ciclo. En Chromium con WebGL por software, los dos contextos del ensayo anterior pasan a uno. Las cuatro geometrías y cuatro texturas adicionales de las piezas de prueba pasan a cero. Son contadores de Three, sin estimar los MB libres en iOS.
2. `node tools/fiesta-salida460.js` cubre 12 instantes de salida volviendo al menú y abriendo otra sesión. Las 24 comprobaciones pasaron.
3. `node tools/fiesta-maraton460.js 16` ejecuta 160 pares de partidas de 25 rondas en los diez mapas. Cada par compara el mismo recorrido sin cortes y con cinco reinicios. Se ejecuta el bucle de turnos, la elección de rutas de la CPU, el desplazamiento y el guardado de producción. Se sustituyen dados, eventos, minijuegos, premios, audio y gráficos. Coincidieron las 160 parejas tras 800 reanudaciones, 8.000 rondas y 24.000 turnos. Los cortes cubren la ronda 6, la previa de la 12, el podio de la 13, la ronda 16 y el podio final.
4. Las capturas del podio usan cuatro personajes reales en el escenario de prueba y la misma secuencia de poses. Se busca preservar el aspecto, la transparencia y el encuadre.

Esto aún requiere partidas completas en un iPhone y un iPad físicos. Ninguna cifra de esta tabla es una tasa de cierres en iOS.

| Prueba | Antes | Después |
|---|---|---|
| WebGL · 1180 px | ![Antes](./estudio460-1180-antes.jpg) | ![Después](./estudio460-1180-despues.jpg) |
| WebGL · 390 px | ![Antes](./estudio460-390-antes.jpg) | ![Después](./estudio460-390-despues.jpg) |
| Podio · 1180 px | ![Antes](./podio-1180-antes.jpg) | ![Después](./podio-1180-despues.jpg) |
| Podio · 820 px | ![Antes](./podio-820-antes.jpg) | ![Después](./podio-820-despues.jpg) |
| Podio · 390 px | ![Antes](./podio-390-antes.jpg) | ![Después](./podio-390-despues.jpg) |
| Podio · 844 px | ![Antes](./podio-844-antes.jpg) | ![Después](./podio-844-despues.jpg) |
