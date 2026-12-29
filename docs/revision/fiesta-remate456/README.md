# Diez amuletos para el campeón

La ceremonia se adapta al tablero en `fiesta-final.js`. Los tres focos que convergían en la frente del campeón se reparten entre el rostro y dos reflejos de color detrás del personaje. El barniz del podio refleja menos luz y el personaje mira hacia el par de amuletos al abrirse el abanico. Luego vuelve a mirar al frente y, si su esqueleto lo admite, interpreta su segundo festejo. Se mantienen los tiempos, las melodías y el reparto de premios.

| Tablero | Motivo | Antes | Después |
| --- | --- | --- | --- |
| Sensō-ji | Faroles de la puerta | [Ver](sensoji-antes.jpg) | [Ver](sensoji-despues.jpg) |
| Chūreitō | Cerezos al viento | [Ver](chureito-antes.jpg) | [Ver](chureito-despues.jpg) |
| Katsuo-ji | Daruma que saltan | [Ver](katsuoji-antes.jpg) | [Ver](katsuoji-despues.jpg) |
| Kinkaku-ji | Carpas sobre el agua | [Ver](kinkakuji-antes.jpg) | [Ver](kinkakuji-despues.jpg) |
| Ginkaku-ji | Luna de plata | [Ver](ginkakuji-antes.jpg) | [Ver](ginkakuji-despues.jpg) |
| Yasaka | Relámpagos | [Ver](yasaka-antes.jpg) | [Ver](yasaka-despues.jpg) |
| Nara | Ciervos que saludan | [Ver](nara-antes.jpg) | [Ver](nara-despues.jpg) |
| Shibuya | Zorros o el personaje del Arcade si visitó el salón | [Ver](shibuya-antes.jpg) | [Ver](shibuya-despues.jpg) |
| Kasuga | Linternas suspendidas | [Ver](kasuga-antes.jpg) | [Ver](kasuga-despues.jpg) |
| Zōjō-ji | Torre al amanecer | [Ver](zojoji-antes.jpg) | [Ver](zojoji-despues.jpg) |

## Shibuya con el salón visitado

| Pantalla | Antes | Después |
| --- | --- | --- |
| 1180 × 820 | [Ver](shibuya-antes-1180.jpg) | [Ver](shibuya-despues-1180.jpg) |
| 820 × 1180 | [Ver](shibuya-antes-820.jpg) | [Ver](shibuya-despues-820.jpg) |
| 390 × 844 | [Ver](shibuya-antes-390.jpg) | [Ver](shibuya-despues-390.jpg) |

Los dos amuletos comparten una textura dibujada de 256 × 256 y el reloj de la escena. Se omiten en ahorro, rescate, al saltar o con `localStorage.kFzRemate='0'`. El ajuste de movimiento reducido los mantiene quietos.

## Verificación

- `node tools/fiesta-remate456.js` recorre los diez escenarios en 40 combinaciones de movimiento y visita al salón, comprueba el encuadre vertical, la liberación de la mirada y los modos ligeros.
- `node tools/fiesta-coros.js` comprueba los motivos y el silencio de cada tablero.
- Comparaciones en Chromium local con la misma escena 3D del campeón, el personaje y la cámara del juego a tiempo controlado, sin rótulos ni audio. La visita de Shibuya se simuló con el reparto del cambio complementario. Queda la comprobación en dispositivo físico.
