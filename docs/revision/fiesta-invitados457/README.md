## Cambios

- fiesta-pixel.js habilita el estante para invitados y respeta a quién le toca elegir.
- fiesta-live.js, fiesta-arcade-sala.js y fiesta-arcade-red.js cambian la fuente de vídeo y asignan controles según la conexión y la plaza del cartucho. El anfitrión conserva el marcador.
- fiesta-pixel.css e index.html permiten usar ambos pulgares en vertical y horizontal.
- tools/fiesta-arcade-invitados.js comprueba el aislamiento entre jugadores, los mensajes atrasados y la desconexión.

## Pruebas

32 cartuchos en Node y dos páginas Chromium con enlace local simulado, con el vídeo desactivado. Cantera de estrellas permitió mover y disparar a la vez. Las capturas muestran el teléfono con la pantalla central aparte.

Queda probar WebRTC en la red familiar, reconexión física y Safari.

## Comparativa

**Antes**

![Antes](./antes.jpg)

**Después**

![Después](./despues.jpg)

**En horizontal**

![En horizontal](./horizontal.jpg)
