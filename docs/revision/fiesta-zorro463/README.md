# Fiesta · El zorro vuelve a su santuario

El zorro asoma por la espiral al pie del torii, ladea el hatillo y las fichas que robó suben una a una hasta la joya. Cada llegada hace vibrar la joya y suena un golpe suave de marimba. Al final, el zorro saluda y la cámara muestra el bote. Si vuelve con las manos vacías saluda directamente.

## Cambios

- `fiesta-mecanica.js` incorpora la descarga del hatillo, el torii de laca con emblema del zorro, una tarima, una joya de perfil continuo y el encuadre adaptado a la pantalla. Si falta el guardián al abrirse la madriguera se usa el mismo zorro que acaba de entrar en el portal.
- El cobro sigue en la casilla. El regreso representa la cantidad recibida y conserva las voces de entrada y del robo. Usa el reloj del juego, reutiliza las fichas y elimina la estela en ahorro o movimiento reducido.
- `tools/fiesta-zorro463.js` comprueba saldo, llegada de cada ficha, cámara, voz, recursos y salida durante la entrega.

## Antes y después en Kinkaku-ji

Capturas con Chromium y WebGL. La prueba inicia la secuencia desde una casilla de zorro, prepara una entrega de tres fichas y omite los rótulos de diálogo. El bote pasa de tres a seis.

### Horizontal · 1180 × 820

![Antes de la entrega](./ipad-retorno-antes.jpg)
![El zorro sale por el torii](./ipad-retorno-despues.jpg)
![Las tres fichas del hatillo](./ipad-deposito-despues.jpg)
![Total del bote](./ipad-total-despues.jpg)

### Vertical · 390 × 844

![Antes en vertical](./iphone-retorno-antes.jpg)
![Entrega en vertical](./iphone-deposito-despues.jpg)
![Total en vertical](./iphone-total-despues.jpg)

## Pruebas

`node tools/fiesta-zorro463.js` simula 44 robos en diez tableros, con saldos de 0, 1, 2 y 7 fichas, carga lenta, ahorro, movimiento reducido y salida a mitad de la animación. Pendiente comprobar la mezcla de sonido y la fluidez en Safari con dispositivos físicos.
