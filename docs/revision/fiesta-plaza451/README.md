# Fiesta · Veintiséis juegos de grupo

Cada fila describe una decisión o una señal que se puede comprobar en una partida. Se mantienen los identificadores de los juegos, la economía del tablero y el formato de guardado.

| Juego | Cambio | Qué probar |
|---|---|---|
| Trepa-Daruma | Tres saltos seguros activan un destello. Después de caer, la ficha se apoya en el lado que sí tiene rama. | Equivocarse dos veces. La primera caída usa la protección y la segunda hace perder altura. |
| Un, Dos, ¡Buda! | Un aro bajo los pies indica cuánta prisa hay por frenar. El gesto de alivio confirma la parada. | Frenar al empezar el aviso y volver a correr al cerrarse los ojos. |
| Galope Loco | Cuatro cambios de pie acompasados producen un aviso sonoro y visual. La recta final muestra la distancia a meta. | Alternar, tropezar y retomar el compás sin ocultar la señal de salto. |
| Turbo Carritos | El primer toque en descenso fija el turbo. Esperar a la señal cerca del suelo da un impulso mayor. | Comparar pulsar en la subida, en la bajada y justo antes de aterrizar. |
| Agua, Mano, ¡Boca! | El cucharón anuncia la aproximación, indica el lado y espera a que las tablillas se asienten. La CPU toma una decisión por pasada. | Tocar mientras se intercambian letreros y confirmar que ese toque no penaliza. |
| ¡Infla-ruma! | El paño responde a cada bombeo. El manómetro marca la presión y la válvula se abre cada diez pulsaciones. | Comparar las reacciones y la duración de las revelaciones con empate en cabeza. |
| ¡A Separar la Basura! | En el repaso hay 450 ms extra, color y dirección. Se reutilizan los objetos que ya terminaron su caída. | Fallar a propósito y comprobar el destino antes de que se cierre la tapa. |
| Cuenta Hanabi | Las tres primeras salvas son individuales. Después se separan las alturas y se evita repetir un color simultáneamente. | Contar en vertical, con un máximo de dos fuegos por salva, y en horizontal con tres. |
| Humo de la Suerte | El humo frena antes de invertir el sentido. Salir de la corriente muestra el rumbo de regreso. | Seguir un cambio de viento y comprobar el aro y la reacción al volver a entrar. |
| ¿Dónde está Tanuki? | Cuatro series de 4, 6, 8 y 10 cruces sin deshacer de inmediato la misma pareja. La última revelación puede salir en la repetición. | Observar que la cámara no da la respuesta hasta que se cierran las apuestas. |
| Kendama Hop | El aro del botón indica la cercanía de la pelota a la copa y avisa cuándo lanzar. Dos fallos consecutivos ralentizan el péndulo un 22 % hasta acertar. La salida conserva su trayectoria para una misma fase. | Fallar dos veces, encestar y comprobar la recuperación del ritmo. |
| Kusudama Pasa-Pasa | Tres puntas anticipan el sentido del próximo pase. Cambian a naranja en los últimos dos segundos y desaparecen en vuelo. | Observar al siguiente receptor al cambiar de manos. |
| Lluvia de Luces | Un aro de color se cierra en el punto de caída durante los últimos 820 ms de aproximación. | Seguir simultáneamente dos clases de objetos. |
| Farolitos Gemelos | Al fallar se enciende el farol esperado. El juego filtra la duplicación de la misma entrada durante 92 ms. | Comparar la repetición de un botón con dos botones diferentes seguidos. |
| Ojito de Daruma | Un indicador aproxima el relleno según la zona recorrida por el pincel. El resultado sigue midiendo los píxeles pintados y el desborde. | Repasar el mismo trazo y luego pintar una parte nueva del ojo. |
| ¡Gran Suerte! | Se enseñan ambas señales al inicio y las nueve restantes se sortean sin reposición. Hay una reacción por resistir la tentación de pulsar. | Contar ocho gatos y cuatro nubes en las doce rondas. |
| Aguanta en el Onsen | La expresión marca el avance del vapor y se distingue una salida a menos de 450 ms de hervir. | Salir pronto y luego apurar el tercer aviso. |
| Pachinko Neko | El hueco bajo la canica se ilumina en el tramo final. Los rebotes contra los clavos ahora dependen del contacto. | Observar un cambio de hueco al rozar el último clavo. |
| Abanico Veloz | El último pliegue tiene señal dorada. Se indica el giro tras un error y se reutilizan seis posiciones para colgar las piezas. | Equivocarse cerca del cierre, acabar el abanico y completar más de seis. |
| Nagashi Sōmen | El alimento se desvía gradualmente hacia la vasija elegida. Una señal recuerda elegir mientras queda tiempo. | Cambiar de lado antes de la marca y después probar la primera elección tardía. |
| Don-Don Taiko | Se protege la segunda nota de un golpe doble frente a un toque prematuro. Un golpe perfecto en múltiplos de cuatro devuelve un eco. | Adelantarse justo después de acertar y volver a tocar en el pulso correcto. |
| Cometa en el Viento | El carrete se estabiliza en el centro de la corriente. El brillo acompaña la entrada y el marcador evita escrituras repetidas. | Entrar con inercia y soltar para mantenerse en la corriente. |
| Salta los Barriles | El salto se evalúa entre ambos bordes del barril y se calcula la altura máxima en ese intervalo. Se reutilizan los barriles. | Probar un salto centrado y dos roces en extremos opuestos. |
| Nube Saltarina | La ayuda anticipa la distancia de frenado al soltar. Las estelas conservan hasta cuarenta posiciones por jugador. | Soltar cerca de una puerta alta y anticipar la bajada a la siguiente. |
| Guerra de Nieve | El reloj cierra las entradas y espera a los proyectiles en vuelo. Un acierto sobre el final puede aparecer en la repetición. | Soltar antes del límite. No se permiten nuevos disparos ni nuevas defensas tras el cierre. |
| Rastrillo Zen | El primer puesto se señala solo si hay líder único. Un remolino de arena acompaña el cambio con un intervalo mínimo entre avisos. | Empatar, adelantar y recuperar la ventaja. |

## Comprobación

Desde la raíz se pueden ejecutar estas pruebas sin dependencias externas.

```sh
for caso in plaza451 circuito puestos retos grupo446
do
  node "tools/fiesta-$caso.js" || exit 1
done
```

Las pruebas específicas incluyen la trayectoria del salto a 15, 30, 60 y 120 Hz, entradas durante la recarga, disparos después del final, cobertura de tinta, fuegos por salva, turbo y apoyo al perder una rama.

En Chromium se completaron 78 rondas de estos juegos con tres niveles de CPU. La simulación de reglas usa un reloj controlado, personajes simplificados y sonido desactivado. En un ensayo integrado aparte en Kinkaku-ji se completaron 25 rondas con sonido y entradas simuladas. Se omitió el dibujo continuo para acelerar los turnos. Queda por verificar el rendimiento de Safari, el tacto y el mando físicos y la dificultad con jugadores reales.

## Galería de juego

Capturas directas de Chromium. Cada pareja compara el mismo tamaño de pantalla y momento de referencia en la partida. El reloj avanza por pasos y se dibuja el fotograma de muestra con WebGL. En las reglas de precisión y velocidad el cambio puede apreciarse solo en movimiento.

|Juego|Antes|Después|
|---|---|---|
|Trepa-Daruma|[Ver](g-arbol-antes-1180.jpg)|[Ver](g-arbol-despues-1180.jpg)|
|Un, Dos, ¡Buda!|[Ver](g-buda-antes-390.jpg)|[Ver](g-buda-despues-390.jpg)|
|Galope Loco|[Ver](g-caballitos-antes-820.jpg)|[Ver](g-caballitos-despues-820.jpg)|
|Turbo Carritos|[Ver](g-carritos-antes-1180.jpg)|[Ver](g-carritos-despues-1180.jpg)|
|Agua, Mano, ¡Boca!|[Ver](g-cucharon-antes-390.jpg)|[Ver](g-cucharon-despues-390.jpg)|
|¡Infla-ruma!|[Ver](g-daruma-antes-820.jpg)|[Ver](g-daruma-despues-820.jpg)|
|¡A Separar la Basura!|[Ver](g-gomi-antes-1180.jpg)|[Ver](g-gomi-despues-1180.jpg)|
|Cuenta Hanabi|[Ver](g-hanabi-antes-390.jpg)|[Ver](g-hanabi-despues-390.jpg)|
|Humo de la Suerte|[Ver](g-incienso-antes-820.jpg)|[Ver](g-incienso-despues-820.jpg)|
|¿Dónde está Tanuki?|[Ver](g-kasa-antes-1180.jpg)|[Ver](g-kasa-despues-1180.jpg)|
|Kendama Hop|[Ver](g-kendama-antes-390.jpg)|[Ver](g-kendama-despues-390.jpg)|
|Kusudama Pasa-Pasa|[Ver](g-kusudama-antes-820.jpg)|[Ver](g-kusudama-despues-820.jpg)|
|Lluvia de Luces|[Ver](g-linternas-antes-1180.jpg)|[Ver](g-linternas-despues-1180.jpg)|
|Farolitos Gemelos|[Ver](g-memoria-antes-390.jpg)|[Ver](g-memoria-despues-390.jpg)|
|Ojito de Daruma|[Ver](g-ojos-antes-820.jpg)|[Ver](g-ojos-despues-820.jpg)|
|¡Gran Suerte!|[Ver](g-omikuji-antes-1180.jpg)|[Ver](g-omikuji-despues-1180.jpg)|
|Aguanta en el Onsen|[Ver](g-onsen-antes-390.jpg)|[Ver](g-onsen-despues-390.jpg)|
|Pachinko Neko|[Ver](g-pachinko-antes-820.jpg)|[Ver](g-pachinko-despues-820.jpg)|
|Abanico Veloz|[Ver](g-sensu-antes-1180.jpg)|[Ver](g-sensu-despues-1180.jpg)|
|Nagashi Sōmen|[Ver](g-somen-antes-390.jpg)|[Ver](g-somen-despues-390.jpg)|
|Don-Don Taiko|[Ver](g-taiko-antes-820.jpg)|[Ver](g-taiko-despues-820.jpg)|
|Cometa en el Viento|[Ver](g-tako-antes-1180.jpg)|[Ver](g-tako-despues-1180.jpg)|
|Salta los Barriles|[Ver](g-taru-antes-390.jpg)|[Ver](g-taru-despues-390.jpg)|
|Nube Saltarina|[Ver](g-toriicielo-antes-820.jpg)|[Ver](g-toriicielo-despues-820.jpg)|
|Yukigassen: Guerra de Nieve|[Ver](g-yukigassen-antes-1180.jpg)|[Ver](g-yukigassen-despues-1180.jpg)|
|Rastrillo Zen|[Ver](g-zen-antes-390.jpg)|[Ver](g-zen-despues-390.jpg)|
