# Cuatro ediciones de temporada y nuevas decisiones de ruta

Cada reto sortea su primera edición con un 50 % de probabilidad. Si se repite en la misma partida, se alterna con la otra. El historial se guarda en la partida. La práctica y la competición usan la misma edición. La ficha y el consejo cambian con ella. El vídeo existente sigue enseñando los controles básicos de la edición clásica.

## Capturas comparables

Chromium con SwiftShader, tres tamaños de ventana y reloj acelerado. Antes corresponde a `144cfcf59`. Después muestra la edición especial. En Avioncitos se redimensionó la ventana durante la carga para comprobar que las barras y el encuadre siguen a la pantalla.

| Escena | iPad 1180 × 820 | iPad 820 × 1180 | iPhone 390 × 844 |
|---|---|---|---|
| Galope de luna | [Antes](g-caballitos-antes-1180.jpg) · [Después](g-caballitos-despues-1180.jpg) | [Antes](g-caballitos-antes-820.jpg) · [Después](g-caballitos-despues-820.jpg) | [Antes](g-caballitos-antes-390.jpg) · [Después](g-caballitos-despues-390.jpg) |
| Corrientes ascendentes | [Antes](d-avion-antes-1180.jpg) · [Después](d-avion-despues-1180.jpg) | [Antes](d-avion-antes-820.jpg) · [Después](d-avion-despues-820.jpg) | [Antes](d-avion-antes-390.jpg) · [Después](d-avion-despues-390.jpg) |
| Expreso de nieve | [Antes](g-shinkansen-antes-1180.jpg) · [Después](g-shinkansen-despues-1180.jpg) | [Antes](g-shinkansen-antes-820.jpg) · [Después](g-shinkansen-despues-820.jpg) | [Antes](g-shinkansen-antes-390.jpg) · [Después](g-shinkansen-despues-390.jpg) |
| Festival de los arces | [Antes](g-sumo-antes-1180.jpg) · [Después](g-sumo-despues-1180.jpg) | [Antes](g-sumo-antes-820.jpg) · [Después](g-sumo-despues-820.jpg) | [Antes](g-sumo-antes-390.jpg) · [Después](g-sumo-despues-390.jpg) |
| Instrucciones del festival | [Antes](previa-antes-1180.jpg) · [Después](previa-despues-1180.jpg) | [Antes](previa-antes-820.jpg) · [Después](previa-despues-820.jpg) | [Antes](previa-antes-390.jpg) · [Después](previa-despues-390.jpg) |
| Pase de remontada | [Antes](pase-antes-1180.jpg) · [Después](pase-despues-1180.jpg) | [Antes](pase-antes-820.jpg) · [Después](pase-despues-820.jpg) | [Antes](pase-antes-390.jpg) · [Después](pase-despues-390.jpg) |

## Qué cambia al jugar

- **Avioncitos.** El viento varía en cada vuelo. Las dos espirales, el arco de vuelo, la marca del suelo y las franjas de puntuación usan la misma fuerza que el aterrizaje. El marcador indica intento y puntos bajo cada barra y deja libre la diana.
- **Caballitos.** El camino se ilumina con faroles. Superar una valla da el impulso habitual. Pasar lo bastante alto para atrapar el farol dorado eleva el límite de velocidad durante 1,3 segundos.
- **Shinkansen.** El paisaje se cubre de nieve. Cada tren tiene su propia velocidad y adherencia. El hielo del segundo alarga la distancia de frenado, desplaza la señal y mantiene el tiempo de reacción. El último vale doble.
- **Sumo.** El arce central se enciende por intervalos. Empujar desde el disco dorado suma un 18 % de fuerza, también a la CPU. Se apaga en los últimos cinco segundos para el desempate.
- **Pase de remontada.** Está disponible una vez para quien haya ganado al menos un minijuego y tenga menos sellos que el líder. Se ofrece al pasar la mitad de la partida o a dos rondas del final. Dos dados cuestan cuatro fichas con descuento y se mantiene la tirada gratis. En los repartos normales se puede gastar un excedente en tres dados por 17 fichas. Se reserva el precio del objetivo. Si ya hay un dado especial en la bolsa se omite la oferta.
- **Recta final.** Entre las posibles sorpresas, quien vaya último puede elegir entre dos pasos extra con el próximo dado normal y protegerse de una casilla roja. Sustituye al robo de fichas al rival más rico.

## Comprobaciones

En Chromium se probaron las cuatro ediciones con tres niveles de CPU y pulsaciones sintéticas de mando y pantalla. Las doce partidas terminaron sin excepciones registradas ni controles superpuestos al salir. El ensayo valida que el juego avanza y se puede terminar. Las pulsaciones se generan automáticamente, así que todavía hace falta valorar la diversión y la dificultad con familias.

Para reproducir las variantes desde la consola de desarrollo, antes de abrir la ficha de un minijuego guardar `localStorage.kFzVariantes = '1'`. Para las clásicas, usar `'0'`. Al terminar, ejecutar `localStorage.removeItem('kFzVariantes')`.

- `node tools/fiesta-retos452.js` comprueba la rotación, las instrucciones y las reglas de las cuatro ediciones. Simula la aguja y el frenado con pasos de 20, 30, 60 y 120 Hz.
- `node tools/fiesta-reparto.js` verifica las compras, la reserva, el cambio de saldo al confirmar, los amuletos y el turno de quien elige.
- `node tools/fiesta-economia.js --variantes` compara las dos reglas de reparto con 500 partidas por tablero y duración, cuatro jugadores y las mismas semillas. Las siguientes tasas se calculan sobre 20 000 saldos finales por duración y reglamento.

| Rondas | Sin sello antes | Sin sello después | Con 40 fichas o más antes | Con 40 fichas o más después |
|---|---:|---:|---:|---:|
| 10 | 19,335 % | 14,265 % | 21,300 % | 15,635 % |
| 15 | 2,200 % | 1,500 % | 20,995 % | 19,305 % |
| 25 | 0,065 % | 0,030 % | 19,240 % | 15,030 % |

El modelo supone que siempre se acepta la oferta y se utiliza el triple si el templo está a más de ocho pasos o si se juega en Nara. Incluye rutas, tienda, tiradas, premios de minijuegos, sorteos y sellos. Omite duelos, poderes, uso de artículos comprados y eventos especiales, incluidos los amuletos y otras sorpresas de esta entrega. Queda comprobar el equilibrio con familias y en dispositivos físicos. El navegador simula las entradas y tiene el audio desactivado. Estas capturas no miden los FPS de Safari.
