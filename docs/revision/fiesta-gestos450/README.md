# Fiesta · Cómo responde cada personaje

Las imágenes proceden de los modelos 3D reales del juego. Están aislados en un visor con fondo liso para distinguir la forma de los párpados, la dirección de la mirada y la inclinación de la cabeza. Se mantuvieron cámara, luz, semilla y reloj virtual a 60 Hz entre la base `23f641142` y el cambio. El visor utiliza la animación del juego, fotogramas de prueba y una única escena en Chromium con SwiftShader. Las dimensiones reproducen las pantallas indicadas. Falta la comprobación en Safari y en iPad físico.

| Escena y pantalla | Antes | Después |
| --- | --- | --- |
| Neko gana y Kitsune sonríe · 1180×820 | [Ver](fiesta-antes-1180.jpg) | [Ver](fiesta-despues-1180.jpg) |
| Neko y Kitsune · 820×1180 | [Ver](fiesta-antes-820.jpg) | [Ver](fiesta-despues-820.jpg) |
| Neko y Kitsune · 390×844 | [Ver](fiesta-antes-390.jpg) | [Ver](fiesta-despues-390.jpg) |
| Tanuki pregunta y Hakuryu se sorprende · 1180×820 | [Ver](anfitrion-antes-1180.jpg) | [Ver](anfitrion-despues-1180.jpg) |
| Tanuki y Hakuryu · 820×1180 | [Ver](anfitrion-antes-820.jpg) | [Ver](anfitrion-despues-820.jpg) |
| Tanuki y Hakuryu · 390×844 | [Ver](anfitrion-antes-390.jpg) | [Ver](anfitrion-despues-390.jpg) |
| Samurái se concentra y Kappa mira al suelo · 1180×820 | [Ver](animo-antes-1180.jpg) | [Ver](animo-despues-1180.jpg) |
| Komaa, Komaun, Zumian, Geisha, Kodama y Ryu · 1180×820 | [Ver](prueba-antes-1180.jpg) | [Ver](prueba-despues-1180.jpg) |
| Raijin, Tengu, Fénix, Grulla, Inoshishi y Monje · 1180×820 | [Ver](prueba2-antes-1180.jpg) | [Ver](prueba2-despues-1180.jpg) |

## Qué mirar

* En `caras.js` se distinguen 16 interpretaciones. Los ojos se adelantan, la barbilla acompaña y el movimiento secundario se asienta. Neko alza la cara con rapidez, Komaun tarda más en levantar la mirada y Monje inclina la cabeza con los ojos cerrados. Las mejillas de los personajes ya no aplastan tanto el párpado al sonreír. El iris recoge luz cálida al reír, un reflejo húmedo al lamentarse y una sombra al concentrarse.
* En `fiesta-anim.js` los codos siguen el gesto durante el reposo. Los objetos sujetos mantienen su agarre. El dado, las poses especiales, el encuentro con otro jugador y los viajes conservan prioridad. Buda tiene la cara esculpida y expresa gratitud con una reverencia. Se verificó su gesto por código. Se respetan las bocas fijas, como el pico de Kappa.
* En `tanuki-host.js` el iris sigue al interlocutor y la pregunta termina en una pequeña sonrisa. La pronunciación tiene preferencia sobre el gesto. En `fiesta-hakuryu.js` los bigotes, la mandíbula y la curva del cuello responden con ritmos distintos a sorpresa, alegría, decepción y atención.
* La actuación adicional respeta la preferencia de movimiento reducido. Puede apagarse con `localStorage.kFzFirmas='0'` y una recarga.

## Verificación

* `node tools/fiesta-actuacion.js` cubre 20.496 muestras y 12 estados a 30, 60 y 120 Hz. La diferencia máxima por eje de cabeza entre frecuencias en los instantes comparados fue de 0,0252 radianes. Cada reacción se interrumpe para comprobar el enlace con la siguiente, la orientación hacia ambos lados y el regreso a reposo.
* `node tools/fiesta-compas.js` comprueba 102 articulaciones sobre 17 modelos, la restauración de la pose, el agarre, las matrices y el iris de Tanuki y la longitud de los 40 tramos de Hakuryu al encadenar sorpresa y tristeza en vuelo.
* `tools/fiesta-mirada.html`, servido desde la raíz, comprueba 16 modelos, dos copias independientes de Neko y 12.672 muestras en cada modo, con mirada activa y con movimiento reducido. También se ejecutaron las pruebas de memoria facial, dicción, encuentros, zancada, colas, relevos, parejas, cómplices, frente y ecos.
* Se comparó `renderer.info` con el mismo orden de escenas. Tanuki y Hakuryu usaron 3 llamadas de dibujo, 3 geometrías y 7 texturas. Neko y Kitsune usaron 11 llamadas, 9 geometrías y 15 texturas. Los recuentos fueron idénticos en las cinco escenas antes y después. Al desmontar la prueba quedaron cero geometrías y cuatro texturas contabilizadas en ambos casos. Las estadísticas incluyen recursos de escenas anteriores y no equivalen a una medición de tiempo de GPU o de memoria del sistema.
