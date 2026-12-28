# Fiesta · Mientras los demás juegan

Durante el turno de otro jugador, cada ficha tiene un gesto propio. La mirada anticipa el movimiento de los hombros, el pecho y las manos. Un segundo impulso lo remata. Si el turno se alarga, la siguiente interpretación es más breve y suave. La entrada se escalona según el asiento y el turno para que los jugadores no hagan el gesto al unísono.

El dado, los saludos, las voces, los premios y los viajes conservan la prioridad. Al interrumpir la espera se suelta el gesto con inercia. No se mueve la ficha de su casilla, ni se modifica la duración del turno o el resultado de la partida. Se respetan la preferencia de movimiento reducido y los interruptores existentes `kFzFirmas` y `kFzVida`.

[Ver los gestos de los 18 personajes y Tanuki](espera.mp4) · Vídeo de 22 segundos sin sonido. Se grabaron los modelos del juego en un visor de prueba con cámara fija y un turno simulado. Para Hakuryū se usó el encuadre de turno que recoge su vuelo.

## Comparativas

| Personajes y tamaño | Antes | Después |
|---|---|---|
| Nekomata y Zumian · 1180 × 820 | [Ver](espera-antes-1180.jpg) | [Ver](espera-despues-1180.jpg) |
| Nekomata y Zumian · 820 × 1180 | [Ver](espera-antes-820.jpg) | [Ver](espera-despues-820.jpg) |
| Nekomata y Zumian · 390 × 844 | [Ver](espera-antes-390.jpg) | [Ver](espera-despues-390.jpg) |
| Tanuki y Hakuryū | [Ver](guia-antes-1180.jpg) | [Ver](guia-despues-1180.jpg) |
| Grulla, Fénix, Tengu, Geisha, Monje y Samurái | [Ver](alas-antes-1180.jpg) | [Ver](alas-despues-1180.jpg) |
| Kitsune, Inoshishi, Ryūjin, Kappa y los dos Komainu | [Ver](patas-antes-1180.jpg) | [Ver](patas-despues-1180.jpg) |
| Kodama, Raijin y Buda | [Ver](espiritus-antes-1180.jpg) | [Ver](espiritus-despues-1180.jpg) |

Capturas de los modelos 3D con los controladores del juego en un visor de prueba. Se ha simulado el turno de un rival situado detrás de cada peón, con reloj a 60 Hz, semilla y cámara comunes. Las parejas de imágenes muestran el mismo instante en la base y en esta rama. Se usó Chromium con SwiftShader. Estas vistas aíslan las poses para comparar siluetas y expresiones. Queda pendiente comprobar su lectura a distancia durante una partida en Safari de iPad.

## Qué observar

| Personaje | Actuación |
|---|---|
| Nekomata | Alza la pata como si cazara algo al vuelo y lo intenta otra vez. |
| Zumian | Abre los hombros, baja el mentón y cierra la guardia. |
| Kitsune | Gira hacia una oreja y acecha de lado. |
| Inoshishi | Levanta el hocico y olfatea dos veces. |
| Ryūjin | Toma aire, aguanta y suelta el soplo con la boca abierta. |
| Kappa | Compensa una inclinación con el brazo contrario y recupera el equilibrio. |
| Komainu A | Adelanta una pata y levanta la barbilla. |
| Komainu Un | Repliega los codos y afirma su guardia. |
| Grulla | Mira hacia un ala y después la extiende. |
| Fénix | Despliega las alas dos veces con un segundo impulso más corto. |
| Karasu-tengu | Otea a un lado y al otro desde arriba. |
| Geisha | Inclina la cabeza y mira de reojo mientras mueve el abanico. El eje del mango vuelve a la palma. |
| Monje | Inspira y saluda con una inclinación. Se corrigió el giro excesivo del torso y la cabeza que antes lo dejaba de espaldas en reposo. |
| Samurái | Baja la mirada hacia la empuñadura y vuelve a vigilar. |
| Kodama | Sigue con la mirada el vaivén de una hoja imaginaria. |
| Raijin | Marca un redoble alternando los brazos. |
| Buda | Eleva el rostro y abre las manos sin desplazar la base. |
| Hakuryū | Aspira de lado, alza el hocico y deja caer los bigotes al exhalar. |
| Tanuki, anfitrión | Durante una pausa del diálogo mira su farol y lo ofrece al jugador. La mirada vuelve antes que el sombrero. |

## Implementación y pruebas

- `fiesta.js` conecta la actuación a las fichas del tablero y ajusta el reposo del Monje y el agarre de Geisha.
- `fiesta-anim.js` define las 18 poses, el ritmo y el retorno al reposo. `caras.js` enlaza cejas, párpados y boca en las caras compatibles.
- `fiesta-hakuryu.js` y `tanuki-host.js` usan los controladores específicos del dragón y del anfitrión.
- `node tools/fiesta-testigo.js` comprueba el reparto del tablero, 18 gestos distintos a 30, 60 y 120 Hz, interrupciones y restitución de 153 articulaciones de 17 modelos. Incluye movimiento reducido.
- `node tools/fiesta-compas.js` comprueba que Hakuryū levanta el hocico y conserva la longitud de sus 40 eslabones antes de tirar el dado. `node tools/fiesta-secundarios.js` verifica también la mirada de Tanuki y la rigidez de sus accesorios.
- `tools/fiesta-costuras.html` comprobó 2.961 poses y ambos controladores especiales en Chromium. Para repetir la prueba, ejecutar `python3 -m http.server 8000` en la raíz y abrir esa página en localhost.
