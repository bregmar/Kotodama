# Fiesta · La tortuga del dado lento

## Cambios

- En `fiesta-objetos.js` la tortuga lleva un caparazón de jade con tres coronas de placas biseladas, borde dorado y cojín para el dado. El hocico, la frente y las mejillas forman una sola superficie.
- Los dos ojos parpadean a la vez. El cuello acompaña cada paso. Al detenerse, la tortuga mira hacia la cámara e inclina la cabeza. El encuadre deja espacio al texto explicativo.
- Cada diagonal de patas se apoya mientras la otra avanza. La marcha conserva los 2,6 segundos y el orden del 1 al 6. El dado sigue al caparazón durante la entrada y el movimiento.
- `tools/fiesta-tortuga463.js` comprueba el modelo de la vitrina, las caras del dado, los apoyos, el número de recursos y su liberación.

## Capturas antes y después

Cinemática del objeto en Chromium con WebGL. La prueba avanza el reloj de la escena y omite la voz y los efectos de sonido.

### Marcha horizontal · 1180 × 820

![Marcha anterior en horizontal](./ipad-paso-antes.jpg)
![Marcha de la tortuga en horizontal](./ipad-paso-despues.jpg)

### Saludo horizontal · 1180 × 820

![Saludo anterior en horizontal](./ipad-dado-antes.jpg)
![Saludo y cartel en horizontal](./ipad-dado-despues.jpg)

### Marcha vertical · 390 × 844

![Marcha anterior en vertical](./iphone-paso-antes.jpg)
![Marcha de la tortuga en vertical](./iphone-paso-despues.jpg)

### Saludo vertical · 390 × 844

![Saludo anterior en vertical](./iphone-dado-antes.jpg)
![Saludo y cartel en vertical](./iphone-dado-despues.jpg)

### Control adicional en teléfono horizontal · 844 × 390

![Rótulo compacto y salto en la franja superior](./corto-dado-despues.jpg)

## Comprobación

- `node tools/fiesta-tortuga463.js` verifica el apoyo de las patas y la secuencia de seis caras en 549 cuadros de marcha a 30, 60 y 120 Hz. En 25 montajes se liberaron los 26 recursos observados cada vez.
- Con el mismo dado de control, el modelo pasa de 17 a 13 mallas y de 259 904 a 234 468 bytes de atributos, índices y textura RGBA de la tortuga. La estimación excluye la memoria del resto de la escena y del controlador gráfico.
- En Chromium, al terminar quedan los mismos contadores del renderizador que en la versión anterior y se retiran todos los actualizadores de la cinemática.
- Pendiente comprobar con iPhone e iPad físicos la suavidad del giro, la lectura del número y la respuesta del botón para saltar la presentación.
