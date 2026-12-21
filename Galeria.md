# Kotodama · Hoshimura y el viaje de Kaito

**Vista previa del RPG** · 21 de diciembre de 2026. Estas capturas son de una partida de prueba con los 14 cambios juntos. Fiesta v409 ya está [publicada](https://bregmar.github.io/Kotodama/). La campaña sigue en revisión.

[Ver a Kaito en movimiento](https://raw.githubusercontent.com/bregmar/Kotodama/e94ead8107d46afe804815b3317a7f919e3288a8/kaito.mp4) · [Zumian e Ino](https://raw.githubusercontent.com/bregmar/Kotodama/7372211a5768c1d27e206b61ca70f754082cc46c/muestra.gif) · [Los otros once héroes](https://raw.githubusercontent.com/bregmar/Kotodama/5062dfc8a2204e53c975c560acb45684a408634d/aliento.gif)

[En la fragua](https://raw.githubusercontent.com/bregmar/Kotodama/62818069ac0886573e4e0130a0be658643b59051/forjab.gif) · [Enemigos](https://raw.githubusercontent.com/bregmar/Kotodama/20a7e8be8ed6f9dd7c2ffe608e0fc994629de84f/respirarb.gif) · [Jefes I](https://raw.githubusercontent.com/bregmar/Kotodama/aa30a389877cc8c6f1c4dde3191421f3bb5caf0c/despues-0.gif) · [Jefes II](https://raw.githubusercontent.com/bregmar/Kotodama/aa30a389877cc8c6f1c4dde3191421f3bb5caf0c/despues-1.gif)

## La aldea de las linternas

![Entrada a Hoshimura](ciudad.jpg)

![Mercado](mercado.jpg)

## El encargo de la señora Ume

![Habla con Ume en el mercado](ume.jpg)

![Acepta el encargo y decide si quieres seguirlo](aceptar.jpg)

La estrella dorada marca la historia. El rombo turquesa marca el encargo que elijas.

![Tetsu en la fragua](rumbo.jpg)

![Diario de viaje](diario.jpg)

![Entrega de los dango](premio.jpg)

## Detrás de las casas

Gira con L1 o R1 para mirar por los lados y buscar entradas ocultas.

![La otra cara de Hoshimura](giro.jpg)

## Combate y pausa

Usa izquierda y derecha para elegir entre los héroes que todavía pueden actuar en la ronda. Arriba y abajo cambian el objetivo.

![Elige personaje y objetivo](pelea.jpg)

![Golpe a tiempo](aro.jpg)

Pulsa +, Start u Options, o toca Pausa. Guardar partida crea una copia en este dispositivo para el perfil activo. Cargar guardado está en la portada del RPG. Durante un ataque se recupera el principio del turno. En las charlas de la aldea se recuperan la posición y las recompensas que ya ganaste.

![Pausa y guardado](pausa.jpg)

## Nota de integración para Claude

Partir de main v409, publicado en [#576](https://github.com/bregmar/Kotodama/pull/576). Mantener el RPG en revisión hasta que Mario decida publicarlo. Las imágenes de esta rama son para revisar y no deben incluirse en la app.

1. Integrar [#575](https://github.com/bregmar/Kotodama/pull/575) antes de [#580](https://github.com/bregmar/Kotodama/pull/580). Conservar la ascendencia de estas dos ramas. Los PR [#583](https://github.com/bregmar/Kotodama/pull/583), [#584](https://github.com/bregmar/Kotodama/pull/584), [#585](https://github.com/bregmar/Kotodama/pull/585), [#588](https://github.com/bregmar/Kotodama/pull/588) parten de la pausa y deben aplicarse después.

2. Integrar [#570](https://github.com/bregmar/Kotodama/pull/570), [#577](https://github.com/bregmar/Kotodama/pull/577), [#578](https://github.com/bregmar/Kotodama/pull/578), [#579](https://github.com/bregmar/Kotodama/pull/579), [#581](https://github.com/bregmar/Kotodama/pull/581), [#582](https://github.com/bregmar/Kotodama/pull/582), [#586](https://github.com/bregmar/Kotodama/pull/586), [#587](https://github.com/bregmar/Kotodama/pull/587). En Hoshimura mantener las ubicaciones finales de los aldeanos de #586. Haru debe estar en (632, 781), Ume en (490, 782) y Tetsu en (286, 892).

3. Conservar en CODEX-LOG.md todas las entradas por número de PR. No sobrescribir un registro con otro. El ensamblaje local de 21 archivos se pudo hacer sin conflictos de código. [Huellas de los archivos probados](integrado.sha256).

4. Antes de publicar probar en iPad instalado con mando físico, suspensión y recarga sin red. Repetir el encargo de Ume, entregar una sola vez, elegir y desmarcar un encargo en el diario, girar la cámara, alternar héroe, pausar en el aro y cargar el turno. Comparar el rendimiento antes y después.

Estas pruebas usaron Chromium, un perfil y mando simulados. La recompensa fue de 50 ryō una sola vez. El audio cambió de la música de Hoshimura a la de combate y se mantuvo al pausar.

### Versiones revisadas

- [#570](https://github.com/bregmar/Kotodama/pull/570) Mantener el volumen de las casas al girar con L1 y R1 (`96ee4a66`)

- [#575](https://github.com/bregmar/Kotodama/pull/575) Elige quién ataca y a quién apuntar con la cruceta (`3b4c946d`)

- [#577](https://github.com/bregmar/Kotodama/pull/577) Zumian e Ino cobran vida con sumo, armadura y lanza redibujados (`6394f096`)

- [#578](https://github.com/bregmar/Kotodama/pull/578) Respiración, gestos y siluetas de los 35 villanos de camino (`5acc93f0`)

- [#579](https://github.com/bregmar/Kotodama/pull/579) Kaito, armadura escarlata y respiración en el mapa y en combate (`903d321f`)

- [#580](https://github.com/bregmar/Kotodama/pull/580) Pausa con el mando y guarda en cualquier turno, escena o recorrido (`2fade3ea`)

- [#581](https://github.com/bregmar/Kotodama/pull/581) Respiración, vestuario y retratos de los once héroes del equipo (`9793a2e8`)

- [#582](https://github.com/bregmar/Kotodama/pull/582) Respiración, miradas y gestos propios de los 22 jefes (`b9a89091`)

- [#583](https://github.com/bregmar/Kotodama/pull/583) Salir de la conversación con Ume y elegir si seguir el encargo (`5358d8ad`)

- [#584](https://github.com/bregmar/Kotodama/pull/584) Diario de viaje con encargos, secretos y ruta turquesa (`8782ba4a`)

- [#585](https://github.com/bregmar/Kotodama/pull/585) Separa las filas de combate y reencuadra los retratos de Kaito, Zumian e Ino (`9341f775`)

- [#586](https://github.com/bregmar/Kotodama/pull/586) Redibuja 24 aldeanos y despeja el camino para hablar con ellos (`54a5da5f`)

- [#587](https://github.com/bregmar/Kotodama/pull/587) Hoshimura entre arces centenarios, azules de río y luz de faroles (`af70db9e`)

- [#588](https://github.com/bregmar/Kotodama/pull/588) Brújula turquesa para encargos, objetos recogibles y desafíos de misión (`d8c7abf3`)
