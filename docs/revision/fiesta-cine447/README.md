# Fiesta · El instante de la jugada

La cámara vuelve al contacto real, lo ralentiza y deja ver el remate. Un destello señala el punto en el escenario. La placa muestra la medida del juego, por ejemplo, el tiempo de reacción, la racha o la distancia al centro de la estación. La repetición ocupa los 940 ms del letrero de fin de partida y conserva el resultado oficial.

| Modalidad | Qué se destaca |
|---|---|
| Grupo | Salida del círculo en Sumo, Daruma más grande, último koi, golpe de Taiko, vapor del Onsen, decisión del maestro de Matcha y frenada final del Shinkansen. |
| Equipos | Golpe de Kanabō, pase perfecto o dorado de Kemari y tiempo de llegada de Mikoshi. |
| Duelo | Golpe de Kendo, último tirón de la cuerda, caída del volante de Hanetsuki y aterrizaje de los avioncitos. |
| Premio | Último torii del río, octava tabla de Yabusame y vuelo de la última grulla. |

## Kendo con Kodama y Neko

Capturas de partidas automatizadas en Chromium con WebGL por software. Se fijó el reloj y se redujo la resolución interna para fotografiar el golpe y el letrero. Las partidas pueden tener resultados diferentes. Estas vistas comprueban el encuadre y la lectura. Queda medir fluidez, consumo y respuesta en un iPad físico con Safari.

| Pantalla | Antes | Después |
|---|---|---|
| 390 × 844 | ![Letrero en teléfono](kendo-antes-390.jpg) | ![Golpe en teléfono](kendo-despues-390.jpg) |
| 1180 × 820 | ![Letrero en horizontal](kendo-antes-1180.jpg) | ![Golpe en horizontal](kendo-despues-1180.jpg) |
| 820 × 1180 | ![Letrero en vertical](kendo-antes-820.jpg) | ![Golpe en vertical](kendo-despues-820.jpg) |

## Comprobaciones

- En Chromium se completaron 23 simulaciones con entrada de la CPU, reloj controlado, sonido desactivado y render simplificado. Se activó la jugada en los 17 títulos. Yabusame y Grulla se probaron con fallo y acierto final. Se volvió a comprobar Matcha tras trasladar la marca al veredicto para conservar la duración original de la cata.
- Ejecutar `node tools/fiesta-toma.js` para verificar la reproducción con fotogramas numerados, la inmovilización del contacto tras la primera marca, los empates, el descarte por giro o pausa y la liberación de lienzos durante 25 ciclos.
- Se usa la misma tira en memoria de hasta 16 cuadros de 94 000 píxeles. Si el dispositivo se sobrecarga o la captura resulta costosa se omite el montaje. También se respetan las opciones de repetición y movimiento reducido.
