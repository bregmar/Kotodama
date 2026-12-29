# Pruebas del vuelo de Sora

## Reglas y guardado

La floración del Fuji abre un único portal compartido durante siete rondas como máximo. La última ronda queda reservada al regreso. Cada plaza admite un viaje, aunque cambie de mando o dirección. Quien declina puede volver a intentarlo al pasar en una ronda posterior. El portal desaparece cuando vence el plazo o no quedan plazas por embarcar. Los que ya subieron conservan su recorrido.

El dado del turno avanza sobre 14 losas. Al entrar de paso, el jugador conserva los pasos sin gastar. Si llega justo al portal, empieza en el embarcadero y tira arriba en su próximo turno. Ni una tirada triple permite regresar en el mismo turno de entrada. Los pasos sobrantes de esa tirada se guardan para el siguiente vuelo. La dirección del recorrido es fija y no consume una reversa pendiente en tierra. Si queda alguien arriba en la última ronda, se anuncia cuántos pasos aporta el viento después del dado para llegar antes del podio.

El premio corresponde a la losa de llegada. Las fichas y los objetos no se acumulan al atravesar losas intermedias. Se pueden recibir hasta dos objetos, siempre que haya sitio y una oportunidad posterior de utilizarlos en el Fuji. Al regresar se puede comprar el goshuin por cuatro fichas menos que el sello del templo, o guardar el saldo y recibir tres fichas. El precio tiene en cuenta la recta final. El cobro no suma al contador de fichas perdidas por mala suerte.

## Pruebas reproducibles desde la raíz

| Comando | Qué comprueba |
| --- | --- |
| `node tools/fiesta-sora463.js` | 504 circuitos con las seis caras del dado, siete fechas de entrada, partidas con y sin saldo, control del precio y compras. También recorre el bucle de avance real en 16 cruces con y sin reversa. Comprueba que repetir una llamada o recuperar el estado no vuelve a cobrar ni premiar. |
| `node tools/fiesta-pasajes.js` | Elección de puente y embarque sin acertijos, con escena normal y en modo de ahorro. Restauración de peones, recursos y atajos. |
| `node tools/fiesta-camaras457.js` | 64 uniones de la montura y 320 recorridos de cámara. |
| `node tools/fiesta-maraton460.js` | Regresión del calendario en 10 tableros. 200 partidas simuladas de 25 rondas, 15 000 turnos y 500 reanudaciones. Este ensayo usa resultados simulados de minijuegos y no mide memoria de vídeo. |
| `node tools/fiesta-salida460.js` | 24 casos de salida y cambio de partida. |
| `node tools/fiesta-reves456.js`, `node tools/fiesta-guardado.js`, `node tools/fiesta-cruce.js`, `node tools/fiesta-rumbo.js` | Reversa, guardado, salidas alternativas, peajes y opciones de ruta. |

## Prueba del control táctil

En Chromium a 390 × 844 se abrió el Fuji con un jugador humano y un rival automático. Se preparó el estado de floración, se lanzó el turno real con un toque y se comprobó que el dado y el personaje pertenecían a la escena del cielo. El botón del mapa de tierra dejó de estar disponible durante el lanzamiento. Tras volver al Fuji, el rival entró por el portal y tiró su propio dado. Para comprobar la compra se restauró el estado serializado del viaje y se colocó al humano en la losa 13. Tras tocar el dado, el botón de compra mostró el precio y el saldo final. El pago añadió un sello y el turno volvió al tablero.

Se usó un reloj controlado, sin audio, sombras ni posprocesado y con renderizado de fotogramas seleccionados. Falta contrastar la transición, la legibilidad y el mando Bluetooth en dispositivos físicos. Estas simulaciones no certifican la frecuencia de imagen ni el consumo de memoria de Safari.

## Verificación de la limpieza de la escena

En el primer pase, la lista de funciones que el motor ejecuta en cada fotograma creció de 56 a 57, 58 y 59 al cerrar las tres visitas. Se evitó iniciar la decoración automática de minijuegos al construir la escena de Sora, que ya tiene su propio paisaje.

Al repetir la secuencia con la corrección, el conteo fue 56 al abrir el portal, 57 después del premio de una ficha, 56 tras la tirada del rival y 56 al comprar el sello. Al cabo de 1,8 segundos seguían quedando 56 funciones, ninguna escena pendiente de retirar y ningún efecto activo. El jugador gastó 21 de sus 36 fichas y obtuvo un único sello. No aparecieron errores de consola. El rival seguía en las nubes. Esta comprobación mide la lista de actualización del motor durante tres visitas, sin extrapolarla al consumo de memoria de una partida entera.
