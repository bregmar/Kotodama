# El patio de los faroles

Nuevo minijuego de grupo de dos a cuatro plazas. El juego, los dibujos y su animación se generan en fiesta-patio.js. index.html registra el módulo antes de fiesta-cuentos.js.

## Catálogo

| Vista | Antes | Después |
| --- | --- | --- |
| Móvil | ![Antes](antes-390.jpg) | ![Después](despues-390.jpg) |
| Tableta | ![Antes](antes-1180.jpg) | ![Después](despues-1180.jpg) |

## Cómo se juega

Cada persona tiene tres lanzamientos, incluso si se agota el tiempo para pulsar. Pulsa cuando la trayectoria pase por el farol de oro. La trayectoria usa la misma gravedad y el mismo viento que el disparo. Apunta también a los apoyos de madera para que caigan las piezas de arriba. Una pieza vale un punto, un farol rojo tres y el dorado cinco. La segunda y la tercera ronda cambian la dirección del viento y la construcción.

[Guía en móvil](guia-movil.jpg) · [Guía en tableta](guia-ipad.jpg)

| Participantes | Salida | Vuelo | Impacto |
| --- | --- | --- | --- |
| 2 | [Patio](salida-2.jpg) | [Primer tiro](vuelo-1.jpg) | [Primera torre](golpe-1.jpg) |
| 3 | [Patio](salida-3.jpg) | [Segundo tiro](vuelo-2.jpg) | [Segunda torre](golpe-2.jpg) |
| 4 | [Patio](salida-4.jpg) | [Último tiro](vuelo-3.jpg) | [Última torre](golpe-3.jpg) |

Las imágenes de vuelo e impacto se tomaron con cuatro plazas. [390 px](primer-tiro-390.jpg) · [844 px](primer-tiro-844.jpg) · [820 px](primer-tiro-820.jpg) · [1180 px](primer-tiro-1180.jpg).

## Comprobaciones

- `node tools/fiesta-patio456.js` comprobó 6903 tiros y 480 partidas. Las CPU en orden de dificultad promediaron 22,9, 28,6 y 36,9 puntos en esta simulación.
- Chromium local ejecutó la guía y las tres tandas completas con dos, tres y cuatro plazas. Los disparos sincronizados del ensayo acabaron en empate en los tres casos y se retiró la capa de juego sin errores. Se reutiliza el sistema de botones táctiles y mando de Fiesta.
- Pendiente de prueba de tacto simultáneo y mandos físicos en Safari con varias personas.
