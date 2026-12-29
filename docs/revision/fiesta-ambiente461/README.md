## El barrio celebra las hazañas de la mesa

- En `fiesta-reacciona.js` se reserva un solo grupo de hasta doce adornos. Al volver de un minijuego se ve durante 2,35 segundos. Cada tablero tiene su figura y su movimiento, desde los peces de Kinkaku-ji hasta el tren de Shibuya. La celebración se omite con ahorro gráfico o movimiento reducido.
- En `fiesta-gente.js` los visitantes y monjes cercanos se vuelven hacia quien mereció el aplauso. El saludo se propaga por distancia. En `fiesta.js` la entrega de un sello llama al mismo sistema.
- Los avisos del cuaderno #957 y las voces de las gradas se conectan si están disponibles. Los premios, la ruta y el azar de la partida quedan intactos.

## Cómo probar

Ejecutar `node tools/fiesta-coro461.js` para simular 25 regresos en cada uno de los diez tableros. Ganar dos rondas seguidas en Kinkaku-ji y volver del podio. Probar también reducir movimiento.

Las capturas aíslan los adornos en el mismo encuadre de prueba WebGL con los modelos del juego.

| 2.54 | Con la ovación |
|---|---|
| ![Antes](./1280-antes.jpg) | ![Después](./1280-despues.jpg) |
| ![iPhone antes](./390-antes.jpg) | ![iPhone después](./390-despues.jpg) |
| ![iPad antes](./1180-antes.jpg) | ![iPad después](./1180-despues.jpg) |
