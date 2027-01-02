# Registro de Codex

## 2027-01-02 · Apple TV · Conservar la precarga al publicar desde main

En main f9d322eb2 se integraron las voces de #1128 y #1127. La 23.1 no encontró el lote de la rama de pruebas. La copia de grabado.tar.xz falló en nueve búsquedas de Ginkaku-ji con Buda. Antes de firmar, apartar ese lote, usar sólo un acierto exacto o regenerarlo en el Mac y comprobar las piezas. No se cambia código en ejecución ni web. Para el envío siguiente pasaron revisa.sh (241 guiones, 64cfaa9e50), los cinco casos locales de entrega con herramientas de prueba, los 11 tableros a velocidad normal en 53286611461 y el repaso de 95 minijuegos y 36 Arcade en 53288780787. Revisados los 19 personajes y las 1 556 tomas tras integrar. Quedan pausas en el simulador (737 ms en Yasaka, 1 217 ms en Taiko acelerado, 3 333 ms en el arranque de la escena del repaso) y probar en aparato.

## 2027-01-02 · Apple TV · Observar las demoras de Metal sin nuevos envíos

El recorrido de Nara en 3289f2b2d se cerró en la comprobación activa del controlador. Se elimina esa maniobra y se conserva sólo la lectura del estado del envío original. Sin espera bloqueante. La tirada y el reloj de juego siguen protegidos ante una demora de pantalla completa. Se mantienen los umbrales del ensayo.

## 2027-01-02 · Apple TV · Retirar la espera sin límite y aislar los arranques

En el simulador de 24fac5f86 se retuvo un envío antes de programar en Nara y Kinkaku-ji. Sustituir waitUntilCompleted de seguimiento por una única escritura privada independiente de 256 bytes sólo en caso de demora sin programar. Conservar la superficie y el reloj hasta el final real. Reiniciar el dispositivo simulado entre arranques independientes, con las mismas seis fases y sin repetir recorridos. Las pruebas de minijuegos siguen ejecutándose de forma continua. Pasaron 19 modelos y 241 guiones con voces.

## 2027-01-02 · Apple TV · Silencios y articulación de las voces en cada modelo

Conservar el gesto del personaje y cerrar la sonrisa en pausas de voz en Zumian, Neko, Komaa y Raijin. Los tres picos siguen la sílaba con recorrido limitado y los demás personajes separan la apertura para hablar de su pose habitual. El ensayo de reparto alterna voz, pausa y recuperación a tres cadencias. En Hakuryū y Kabukimaru se verifica la lectura de la voz y se revisan sus articulaciones especiales por separado. Horno 64cfaa9e50. Sólo tvOS.

## 2027-01-02 · Apple TV · Entregar las vistas con el último dibujo de cada cuadro

En el simulador del Templo de Oro, el reloj siguió recibiendo pulsos pero Metal no devolvió un envío. Encolar las vistas juntas con MTLCommandBuffer.present después del último dibujo. Sin tocar las texturas desde la devolución. Mantener el límite de una imagen grande, contar sólo las terminadas y registrar el estado inicial y posterior del envío ante una demora. Repetir en los once tableros y el catálogo completo.

## 2027-01-02 · Apple TV · Cadencia del ensayo acelerado

Cada pulso de --rapido 3 ya avanza tres veces 1/30 s. Pedir 30 Hz al simulador en este modo y mantener el control de calidad activo. En el dispositivo se conserva el objetivo de 60 Hz. Evitar suspensión del Mac durante el repaso y diagnosticar dos minutos sin avance. La prueba mantiene el mismo catálogo y la exigencia de presentación de Metal.

## 2027-01-02 · Apple TV · Revisión conjunta de #1127 y #1128

Incorporada la rama de voces de Claude hasta b36638a4f. Cambios de exportación y controles sólo de Apple TV, sin cambiar la selección de voces de la web. En la copia combinada pasaron 241 guiones, 150 583 muestras de boca de 1556 tomas, 11 856 sorteos de toma, los dos ciclos de paisaje y las pruebas de lectura, dibujos y guardado. El presentador tiene material de reserva. Comprobar en dispositivo real la salida de audio y el rendimiento sostenido. No duplicar el envío a TestFlight.

## 2027-01-02 · Apple TV · Orientación del hocico de Hakuryū

La prueba de salto detectó una separación de 1,83 unidades. Ahora se recoge la órbita y se sigue la boca, se evita mover colisiones y el mismo ensayo exige menos de 1,65. Pasaron los seis grupos locales con el ajuste del dragón. El vídeo de ensayo usa el reloj de las poses y el efecto del dado, sin reproducir una partida de la tele.

## 2027-01-02 · Apple TV · Puño, pecho y protección del tiempo visible

En #1127 el brazo acompaña al pecho hasta el contacto y el haz procede de la mano del actor. Comprobación en 20, 30 y 60 Hz, además del recorrido de reparto. Pasó revisa.sh con 241 guiones. Una tirada en Chūreitō siguió avanzando sin imágenes en el simulador. Se protegen las reglas y los temporizadores ante una espera larga de la pantalla principal, atendiendo entradas y sin liberar la superficie en uso. Repetir los 11 recorridos sin relajar el umbral real. Pendiente ensamblar las voces al terminar.

## 2027-01-02 · Apple TV · Separar la simulación y la entrega de imágenes

Los cierres de las tandas en el simulador estuvieron precedidos por imágenes retenidas en otros títulos. Los pasos intermedios ya no solicitan listas de pantalla en el ensayo rápido. Al saturarse Metal también se respetan los límites de envío en las cámaras partidas, manteniendo las capturas independientes. El repaso comprueba que sigan apareciendo imágenes entre juegos. Pendiente el nuevo ensayo de las dos tandas.

## 2027-01-02 · Apple TV · Ciclos, trazos, gesto de dados y articulaciones

Sólo tvOS, #1127. Estaciones en Ginkaku-ji y ciclo de luz y mercado en Namba Yasaka. Las compras de noche cierran en la ronda final como las demás tiendas. Al guardar se conserva mec.nocheTV. La nieve y el cristal viajan con las funciones Metal precompiladas desde sombras.sh, sin generar variantes de materiales por estación. Una superficie de 840 vértices sustituye las marcas del recorrido. Las poses de carga de dados mantienen los instantes de contacto. El sonido del cascabel sigue la marcha de Neko. Kappa celebra con el pepino unido. La prueba de reparto usa las conversiones JS en vez de sustitutos vacíos. Corregida la interfaz del doble de MTLDevice en ritmo.sh. Repetir compilación y recorridos. Comprobar el brillo del hielo y el tintineo en la tele.

## 2027-01-02 · Apple TV · Impulso y aleteo

En #1127 cada actor usa un reparto de peso propio. Tengu mueve las plumas dorsales mediante dos huesos, con ráfagas sobre hojas y hierba. Pruebas del conductor y las ruedas en 54 combinaciones. Seis lotes con modelos reales a tres cadencias. El simulador interrumpió una sesión acelerada al reservar un búfer Metal durante Ecos. Agrupados los atributos estáticos medianos en páginas independientes de 1 MiB. Repetir el lote antes de integrar. Mantener el trabajo de voces separado.

## 2027-01-02 · Apple TV · Jinrikisha, nido y postales

Solo tvOS en #1127. El conductor adapta su clip sin reiniciarlo y la rodadura sigue la marcha. El efecto original sintético de madera de Exportar/arte/jinrikisha.mp3 se creó con Sound para este cambio, se filtró y se exportó a mono. No cambia el banco de voces. Los huevos ya no se entregan al empezar. Tanuki vende uno por viajero, por una moneda, con apertura en la ronda siguiente y dos ayudas separadas por una ronda de descanso. Se conserva la fecha y energía de partidas anteriores. Postales prepara los grises en el Mac. La campaña decide el orden y desbloqueo.

Nara separa el impulso de la recepción, la punta de la cola sigue la cadera y la felpa conserva su color a contraluz. Las estelas comparten una cinta por tablero con alfa por instancia. Regenerados 130 programas y 174 combinaciones con sombras.sh. Corregido el reingreso en una escena retirada mientras Metal sigue ocupado. Reproducido en Carritos y probado con 1000 cambios en filas.cjs. Verificar en tele el volumen al girar, la parada ante el templo, el menú en ambos idiomas y los tiempos de GPU. Mantener voces y sincronización en una rama independiente.

## 2027-01-02 · Apple TV · Paseo y lectura de la jugada

Sobre la 22.1 de #1126. Solo tvOS. Exportar/paseo.py monta los cambios en el juego de la tele. App/motor/paseo.js usa el foco de la bifurcación para señalar el trayecto en los once mapas. En Nara el cervatillo acompaña la salida recomendada hacia las galletas o la ofrenda. El modelo, la animación de cuello y las texturas proceden del ciervo de Nara. El guía acorta el salto donde sube la pendiente y evita las bases de las casillas. Se omite ante empates, bloqueos y movimiento reducido. Probadas 15 rutas sobre la topografía de Nara. Latidos y Huellas comparten el perfil de los 19 actores. Las otras intervenciones abarcan visitantes, monjes, conductores, peatones, zorro, aves, venados, las mascotas y Tanuki. También se ajustaron las carpas, el mono de Minoh, los vecinos del barrio de los gatos, la ballena, el dragón de las tormentas y las grullas. El ciervo pliega las patas delanteras y traseras por separado. Con el traductor de la app y sombras.sh se sustituyó el programa 1vabh1y09lxrd por 3suecnb4crf0z con el mismo modo de mezcla. Para comprobar los materiales con el reparto completo se sustituyó la segunda aparición de Koma A por Kabukimaru en metal-reparto.cjs. Los seis lotes cubren a los 19 viajeros y cinco secundarios. Se generaron con el traductor de la app los doce programas que faltaban y se retiraron las diecisiete variantes de rugosidad de fiesta-look.js que ya no produce relatos.py. Se comparó el código de cada par antes de retirarlo. La biblioteca pasa de 135 programas y 179 combinaciones a 130 y 174.

Pistas cubre los 95 juegos de mesa y 36 de arcade con dos pistas cortas en ES/EN. En fútbol la luz del pie usa la condición real de tiro. El recorte de Metal conserva las sombras, excluye piel, deformaciones y lotes y queda anulado al cambiar posiciones. El motor consulta otra vez la disponibilidad tras atender los mandos. En dibujo.js el índice de materiales cambia con las altas, bajas y sustituciones en vez de reconstruirse cada 31 cuadros. filas.cjs conserva el testigo de dibujo y comprueba 120 000 cambios sin retener los grupos vacíos. Destino conserva el fondo. En el primer pase del simulador 53261177066 hubo una retención de 5290 ms en el dado triple de Chūreitō. Tras 75 ms de espera continuada por el mismo envío se pide una sola confirmación explícita en una cola auxiliar. El hilo principal sigue atendiendo los mandos y presenta sólo al constar completed. No hay envíos de sondeo ni se liberan recursos por tiempo. Comprobar al volver de la ruleta con un mando real.

Pruebas de la exportación con revisa.sh, latidos.cjs, relatos.cjs, paseo.cjs y camara.cpp. En docs/revision/paseoTV hay capturas de estudio en Chromium con los modelos del juego y suelo neutro. El ciervo de referencia está en reposo. Nara-cruce.jpg utiliza el tablero exportado y cámara fija de estudio. No son capturas de Metal. Falta medir temperatura, tiempos entre cuadros y reconexiones en Apple TV físico durante 25 rondas.

## 2027-01-02 · Apple TV · Esperar las dos apuestas

La 21.1 de #1125 asignaba cero al vencer el tiempo. En App/motor/apuesta.js el duelo VS conserva cada elección y espera las dos apuestas explícitas, también con un mando compartido o reconectado. Solo la prueba de signos conserva el reloj. Si alguien tiene menos de cinco fichas, Exportar/latidos.py anuncia el duelo amistoso antes de jugar.

Pasaron revisa.sh (240 guiones) y PruebaGuardado/latidos.cjs con esperas superiores a un minuto, 16 combinaciones de mandos simulados, 240 casos de saldo y dos casos sin fondos suficientes. En las capturas de ES y EN a 720p se midieron 15 px de separación entre opciones. Véase docs/revision/latidosTV/duelo-espera.png y duelo-turno.png. Envío manual de tvOS a TestFlight a cargo de Codex. Evitar duplicar el envío. Queda comprobar mandos y fluidez en el Apple TV físico.

## 2027-01-01 · Apple TV · Esperas de Metal y revisión de los dos lotes

En main quedó #1124, 7916991a9. [Apple confirmó la 20.1 en el grupo interno](https://github.com/bregmar/Kotodama/actions/runs/53217896318). Evitar las dos anteriores por el resorte de orejas y cola. En los [once tableros](https://github.com/bregmar/Kotodama/actions/runs/53213977393) hubo 33 lanzamientos y 261 pasos a velocidad normal en simulador. De 35 036 intervalos de lógica de esas fases, 49 superaron 50 ms y ninguno llegó a 250 ms. El compositor sí dejó un intervalo de 646 ms entre imágenes durante el avance en Kasuga. En carga hubo un pico de 2328 ms en Chūreitō. Las entradas a minijuegos también tuvieron esperas.

Preparación de 135 programas y 179 combinaciones en vez de 127 y 169. Cuatro nuevos programas proceden del simulador de tableros. Los otros cuatro se reprodujeron con el traductor del paquete y los actores de la prueba, incluido el monje de Matcha. Se contrastaron las ocho firmas con los registros. Tras dos rachas próximas de retención de imagen en juego hay una vía rápida a 30 y vuelta gradual a 60. Se conserva el límite de envíos de Metal. Repetir en el aparato antes de extrapolar fluidez.

Los [lotes de minijuegos de la 20.1](https://github.com/bregmar/Kotodama/actions/runs/53214772181) quedaron en rojo por el CR de la consola de simctl. Ambos registros descargados, sin editar, pasan el nuevo comprobador con 48/48 y 47/47, 36/36 de Arcade y RULETAS FIN. La prueba cubre CRLF, lotes cruzados, truncados y errores. Las capturas en docs/revision/latidosTV/gestos.png y hakuryu.png son del banco de animaciones 3D en Chromium.

## 2027-01-01 · Apple TV · Gestos, duelos y preparación de imágenes

Integré #1122 y #1123 en main, 96e1be52c. Apple confirmó 18.1 en el grupo interno. Esta ronda en `codex/tele-latidos` va después. Solo tvOS. En TestFlight se vuelve a copiar App/motor sobre el juego exportado antes de compilar Hermes. Pasé a sus seis guiones fuente los cambios que se perdían en esa copia, incluidas las jugadas decisivas, los resultados normales y el actor. Exportar/revisa.sh comprueba ahora que ambas copias coincidan. Mantener esa comprobación. Sin cambios a flujos de entrega, iOS ni web.

Duelos simultáneos de dos mandos o uno compartido con botones separados, confirmación por pulsación nueva, límite de tiempo y cero si se omite. Interpretación sobre 19 actores, dos tiras propias de Kabukimaru, retratos de teatro, guiño sin pistas, gestos de Arcade, recuerdos con cambios de plano, luz en las once mesas y voces breves del banco actual. Puente, Lienzo, dom y mandos reducen lecturas y refrescos repetidos.

Pruebas de lógica y presentación en la nube. La simulación mixta de Chromium terminó 95 pruebas. Detectó cuatro casos de expresiones, corregidos y repetidos. Las 36 pruebas de Arcade terminaron también. 29 925 cuadros de gestos en JS y mandos simulados en el entorno de TV. En docs/revision/latidosTV hay vistas del panel y la crónica, incluido vídeo sin sonido. Falta contraste de fluidez, audio, encuadre y mandos en un Apple TV físico.

En el PR #1124 se detectó en el mezclador real que el resorte de orejas, cola, mangas y plumas intentaba leer la postura de otra función. Para pruebas en familia usar la entrega posterior a la 19.1. No tomar 18.1 ni 19.1 como referencia. Corregido y cubierto en PruebaGuardado/latidos.cjs. En Chromium se comprobaron 300 pasos por cada uno de los 19 modelos con el código de animación exportado, victoria, derrota, giro y aterrizaje. Ninguna matriz ni influencia de gesto inválida en las 5 700 muestras. La prueba de la casilla VS conservó los saldos previstos en 240 casos simulados de resolución en español e inglés.

## 2027-01-01 · [PR #1123](https://github.com/bregmar/Kotodama/pull/1123) · Apple TV · Crónica de partida y finales

Rama `codex/tele-noches-de-fiesta`, juego 05bbc49d8. Requiere #1122 (a0b668956). Revisar la base al integrar ese PR. Sin unir ni enviar a TestFlight. Solo tvOS. La crónica recompone hasta cinco momentos de la mesa antes de los premios. Las rivalidades afectan miradas, presentación y choque de manos. Las mascotas descansan, consuelan y ganan dos adornos sin multiplicar premios. Dos monedas de remontada por jugador como máximo en una azul normal. Los once finales cambian luz, ambiente y mezcla. La carrera de Daruma se transforma al quinto sello.

Pasó Exportar/revisa.sh con 239 guiones. Perfiles ES/EN para 131 pruebas, siete repeticiones nuevas y últimas jugadas de Arcade ajustadas. Los 95 juegos ordinarios terminaron en el banco mixto de Chromium y los 36 de Arcade en Node. La prueba de crónica simula 25 rondas lógicas por tablero y 1 100 turnos con guardado. [Medidas, vídeo de muestra y capturas](https://github.com/bregmar/Kotodama/blob/05bbc49d88cfa019a8d7e4e18ee6a5e3921ca412/docs/revision/cronicaTV/README.md). Pendiente comprobar Metal en dispositivo, sonido ES/EN, legibilidad y ritmo en familia. Se pueden aislar las proyecciones con kFzRelato y los finales con kFzVerbena a '0'.

## 2027-01-01 · [PR #1122](https://github.com/bregmar/Kotodama/pull/1122) · Apple TV · Ninjas, compañeros y Sensō-ji

Rama `codex/tele-rutas-y-festival`, juego 5c478f210 sobre b98140de0. Solo tvOS. Sin integrar ni enviar a TestFlight. En Exportar se ajustan el apoyo sobre escaleras, el viaje y salida de la carreta, el mando de los avisos, las seis caras del dado y la lectura del tiempo en Zen. El huevo anuncia nacimiento y talentos en español e inglés, con el +1 de Kohi y los importes de Sui y Mugi. Cuatro faroles y Las Traes se resuelven con dirección. Cambios de arte también en Carp in the Wind. En Ninjas 1 contra 3 se afinan la luz, el movimiento manual y las reacciones de la CPU. Se conserva 2 contra 1.

Pasó Exportar/revisa.sh sobre 235 guiones, 60 000 tiradas, 1307 cuadros y pruebas de lectura. En Chromium se revisaron el segundo mando Nintendo simulado, el nacimiento, los 91 cuadros de subida y 549 muestras del carro. Capturas en docs/revision/festivalTV. En 2000 simulaciones de persecución por versión el guardia ganó un 80 % antes y un 54,75 % ahora. Repetir con `node apple/FiestaNativa/PruebaGuardado/ninjas.cjs "$DIRECTORIO_EXPORTADO" 2000`. Falta confirmar sensaciones con tres corredores humanos, mandos reales y tiempos de cuadro de Metal en Apple TV.

PruebaFluidez/festival.cjs mide 120 cuadros de cada juego con Pincel de tvOS. La media de órdenes pasó de 997 a 985 en Faroles y de 6282 a 6178 en Carpas. Se comprueba que los lienzos auxiliares se preparen una vez. Esta medición excluye el coste inicial y no mide FPS.

## 2027-01-01 · Envío de Apple TV desde el PR #1120

Mario pidió a Codex integrar y enviar la versión de la familia. La referencia de juego es 6949cad76 en main. Se usará el flujo manual de TestFlight, sin tocar la rama de Claude, la web ni los contadores de envío. Comprobar Actions antes de repetir el envío. El simulador tenía un verificador antiguo de 92 pruebas. PruebaFluidez/validar.sh y fiesta-hermes.yml ahora exigen los lotes correctos de 48 y 47, además de las ruletas y 36 Arcade. Hermes/repaso-node.cjs prueba los registros y comprueba que rechace resultados incompletos o intercambiados. Esta corrección solo modifica pruebas y notas. Pendiente jugar en el Apple TV físico.


## 2027-01-01 · [PR #1120](https://github.com/bregmar/Kotodama/pull/1120) · Apple TV · Cámara de los cruces, voces y partida familiar

Sobre #1119, cadena #1115 a #1120. Solo tvOS. Exportar/salon.py y camara-tv.js eliminan un bucle por redondeo al apilar nombres con el zoom. Apertura y dibujo con recuperación. En un cruce, Ver mapa > Cámara centra origen y destinos, confirmar recorre las luces. Se probaron cuatro fichas juntas y fallos inyectados en entrada y giro. Nueva elección y explicación del puente del Fuji, salto de Tanuki, huellas, turnos de Shibuya, dados, premios, perfiles, fichas, Hōju, mirador, Arcade, minas, fútbol y sorteo. Exportar/articulacion.py generó diccion.json con 1.116 tomas ES/EN. Kabukimaru comparte voz de Samurái. Nueva salida en Audio.swift y acabado de Shibuya en Escena.metal. Ver Exportar/voz-tv/LEEME.md. Exportar/revisa.sh correcto con 235 guiones, 160.000 colocaciones de etiquetas, 60.000 dados, 17.160 rutas y todas las voces a dos latencias. Hermes/repaso-node.cjs y PruebaFluidez/recorrido-node.cjs correctos. Capturas locales en docs/revision/familiaTV. Pendientes de Xcode, Apple TV físico, navegación tras dado en Arakurayama con varios mandos, HDMI, sincronización perceptiva, rendimiento de Metal y 25 rondas. Sin subir a TestFlight.

## 2027-01-01 · [PR #1119](https://github.com/bregmar/Kotodama/pull/1119) · Apple TV · Tres pruebas de teatro

Sobre #1118. Tres pruebas de grupo de dos a cuatro jugadores. PruebaGuardado/kabuki-juegos.cjs simula 405 partidas. Repaso de 95 fichas más Arcade y tres escenas ejecutadas en Chromium. Faltan mandos y Metal físicos.

## 2027-01-01 · [PR #1118](https://github.com/bregmar/Kotodama/pull/1118) · Apple TV · Un mundo a la vez

Sobre #1117. Solo Sensō-ji al inicio y se abre un tablero al completar el anterior sin exigir victoria. Se respetan los tableros completados y las partidas previas. Prueba de colección y selector exportado en Chromium con 10 y 9 candados. Falta probar en el Apple TV.

## 2027-01-01 · [PR #1117](https://github.com/bregmar/Kotodama/pull/1117) · Apple TV · Leer los sucesos y seguir el carrito

Sobre #1116. El mando principal confirma los sucesos de tablero y se sigue mejor a la CPU. Recta final bilingüe, boca de la bienvenida ligada a los dos audios y recorrido del jinrikisha sobre el suelo real. Verificados el texto, la señal de voz y la posición con el visor. Falta probar latencia de audio, reconexión y mando físico en tvOS.

## 2027-01-01 · [PR #1116](https://github.com/bregmar/Kotodama/pull/1116) · Apple TV · Teatro y actor del telón

Sobre #1115. El escenario enlaza dos salidas alternativas cada tres rondas. Tres maquillajes abren la obra competitiva de tinta. Terminar la partida añade a Kabukimaru. Pasaron doce simulaciones de reglas y las pruebas de exportación. Faltan validar la presentación, el terreno y el rendimiento en tvOS físico.

## 2027-01-01 · [PR #1115](https://github.com/bregmar/Kotodama/pull/1115) · Apple TV · Selector y controles de rondas

Sobre #1114. En elige.js el personaje confirmado sigue en marcha. Separé las ayudas de Arcade en sorteo.js y sorteo.css, y quité los premios antiguos por duración en independiente.py. Revisé los dos idiomas y la salida en Chromium. Exportación BIEN con 227 guiones. Queda verificar el ciclo y los mandos en el aparato.

## 2027-01-01 · [PR #1114](https://github.com/bregmar/Kotodama/pull/1114) · Apple TV · Continuidad de la imagen

- El recorrido de Kasuga en 14.1 siguió contando pasos sin dibujos nuevos. Fiesta.swift, Motor.swift y motor/dibujo.js consultan el estado real de los envíos de Metal y preparan las matrices pequeñas durante la carga.
- Exportar reparte el dragón entre pulsos, adelanta sus estilos y prepara el regreso de ambas ruletas. PruebaFluidez y PruebaGuardado cubren saturación, interrupción del montaje y cadencia con y sin imágenes nuevas.
- Primer pase de simulador con 60 fases completas. Se retiró la solicitud en segundo plano tras un cierre de prueba en Sensō-ji. Tras detectar pausas prolongadas en tres recorridos se separan el dibujo de Metal y la entrega al televisor. Se conserva un lote grande o dos pequeños tras comparar la espera de Shibuya. Se comprueban el orden, la generación antes y después de suspender y el tamaño de la capa.
- Shinkansen comparte las marcas de las vías y anticipa texturas. El puente nTex indica si las pudo preparar y el motor sólo conserva revisiones confirmadas.
- Calidad también responde a cuadros repetidos sostenidos durante el juego. Pruebas de saturación con GPU rápida y restauración de detalle en ritmo.sh.
- Lienzo.swift, Motor.swift, motor/nav.js y Exportar/fluidez.py reutilizan fondos y retiran copias pendientes ya consumidas. Impulso, Pulso, Filo, Shuriken y Patio conservan el último dibujo completo de cada presentación.
- Tras repetir el atasco de Kasuga, Fiesta.swift exige finalización de Metal antes de presentar, usa suavizado 2× si hay soporte y protege la cadencia a 30 Hz. Motor.swift agrupa las cargas fuera de Hermes. Lienzo.swift descarta instantáneas bajo presión y motor/libera.js cancela retiradas de texturas reutilizadas. Pruebas en recursos.cjs y ritmo.sh.
- Pendiente contrastar con el dispositivo físico, sobre todo la salida de las ruletas y los tres dados. Codex coordina TestFlight en codex/tele-continuidad15.

## 2027-01-01 · [PR #1113](https://github.com/bregmar/Kotodama/pull/1113) · Apple TV · Primera tirada y vuelta de las ruletas

- En la 13.1 las rutas de simulador omitían la preparación normal del tablero. Ahora arrancan como una partida real y exigen que Metal termine el ensayo. En la carga se prepara también el dado y se monta el marcador.
- Motor.swift, Fiesta.swift y motor/dibujo.js evitan rehacer el tablero si Metal sigue lleno tras un rechazo. Las dos ruletas preparan una vista oculta al mostrar el premio. Cambios limitados a la exportación de tvOS y PruebaFluidez.
- Pasaron 227 guiones y el control de las 60 fases. En saturación simulada pasamos de 60 a 0 preparaciones inútiles, conservando los 60 pulsos. Las capturas muestran esa prueba de CPU. Pendientes la comparación del simulador, el envío interno solicitado y la medición en el Apple TV físico.

## 2027-01-01 · [PR #1112](https://github.com/bregmar/Kotodama/pull/1112) · Apple TV · Renovar los atributos del movimiento al cruzar Kasuga

- La 12.1 ya estaba disponible en el grupo interno. En la comprobación posterior 53081104742 terminaron nueve tableros. En el avance de Raijin con dos dados en Kasuga hubo un SIGABRT en la función de tres enteros y un HJSValue de Motor.puentes, correspondiente a nAtr. La traza no permite atribuirlo al modelo ni al usuario.
- Motor.swift sustituye esa llamada por el puente directo, usa las páginas de Metal y aísla las revisiones del atributo. Al liberar la malla retira también sus cuatro reservas de actualización. Si no hay datos válidos usa el relleno negro compartido.
- dibujo.js valida la longitud y distingue cambios de versión, identidad, tamaño y retirada. entrada.cjs cubre esas transiciones, incluidas 12 000 consultas estables y el reintento tras un rechazo. Las gráficas muestran la prueba aislada con el pintor anterior y el corregido. Repetir ambos lotes de minijuegos y los diez trayectos del simulador antes de la próxima entrega.

## 2027-01-01 · [PR #1111](https://github.com/bregmar/Kotodama/pull/1111) · Apple TV · Dibujar el primer cuadro mientras viaja el tren

- En la revisión 4677f422 ya terminaron los 128 juegos, incluido Farolitos Gemelos. No obstante el primer trabajo de la GPU seguía reteniendo la imagen, con pausas visibles de 1846 y 2941 ms en las pruebas de ruletas. La espera aparecía en operaciones distintas de Metal.
- Motor.swift y dibujo.js ensayan el primer dibujo a 320 × 180 fuera de pantalla con una cámara independiente y sin ejecutar gestos. El tren sigue activo hasta que Metal termina, con límite de espera y salida si cambia la partida. La imagen jugable mantiene su resolución. El ensayo puede prolongar la carga.
- Exportar/carga.py instala el paso al abrir un tablero. PruebaFluidez/entrada.cjs revisa final, fallo, salida y límite. En la traza local de Sensō-ji el ensayo preparó 562 filas bajo el tren, con otras dos al empezar. Las gráficas comparan ese reparto de trabajo con el primer cuadro previo. Falta medirlo en tvOS y comprobarlo en el televisor.

## 2027-01-01 · [PR #1110](https://github.com/bregmar/Kotodama/pull/1110) · Apple TV · Compartir reservas de Metal entre mallas y matrices

- Motor.swift agrupa las mallas pequeñas en páginas de 256 KiB con inicio alineado y longitud individual. Los índices, sombras, materiales, colores y matrices respetan el desplazamiento de cada región. Las actualizaciones tienen páginas propias y mantienen los cuatro turnos de escritura. Un fallo de reserva en estos caminos ya no se fuerza con una exclamación.
- El simulador 53071545773 se interrumpió con SIGABRT en la llamada nGeo al jugar Farolitos Gemelos. También midió 983 y 1943 ms en nIns y 216 y 147 ms en nTrozo durante el saludo. La traza identifica la operación, sin precisar la causa interna de Metal. nGeo ahora usa el puente directo, sin intermediarios de Objective-C.
- En la secuencia local de 617 mallas de Sensō-ji, el recuento estimado de reservas de atributos e índices pasa de 2329 a 151. Las imágenes son gráficas de diagnóstico. Falta verificar el tiempo en el simulador y en el televisor.
- PruebaFluidez/ritmo.sh mantiene las pruebas de rotación de búferes y añade 1024 porciones con lectura byte a byte, índices de 12 bytes y fallos de reserva. Repetir ambos lotes de minijuegos antes de enviar.

## 2027-01-01 · [PR #1109](https://github.com/bregmar/Kotodama/pull/1109) · Apple TV · Preparar las expresiones antes del primer saludo

- En dibujo.js el tren prepara las mejillas que aparecerán durante la bienvenida y el volumen de recorte de las mallas con actualización previa al dibujo. Se conserva la visibilidad de cada expresión.
- PruebaFluidez/entrada.cjs verifica la caché y que las mejillas sigan ocultas. Hermes/ruletas.js separa las operaciones largas durante la bienvenida solo en el simulador y restaura las funciones antes de las ruletas.
- En la traza local de cuatro jugadores aparecen las mismas 16 piezas. Durante el saludo pasaron de 8 a 0 las altas de geometría y de 1 a 0 la pintura y la subida de textura. Las capturas muestran esos recuentos. Falta contrastar en tvOS el segundo pico de 2,9 s y comprobar el rendimiento en el aparato.
- Pasó la exportación local con los 227 guiones, incluidas las pruebas de 18 ventajas y de conservación de la colección.

## 2027-01-01 · [PR #1108](https://github.com/bregmar/Kotodama/pull/1108) · Apple TV · Explicar las ventajas de viaje en el álbum y al elegir

- Cada ficha de personaje incluye el nombre de su desplazamiento, la acción que adelanta una ficha y la frecuencia. La selección muestra la condición por jugador y cuándo llega la reserva. Ambas pantallas leen la misma regla que el tablero. No cambian las cantidades ni se crean nuevos premios.
- El álbum permite consultar la ventaja al buscar cómo conseguir a cada personaje. Hakuryū conserva su secreto hasta obtenerlo. Se oculta el recuadro si las ventajas están desactivadas.
- Comprobados los 18 personajes en español e inglés antes y después del desbloqueo y las cuatro placas simultáneas con mandos simulados. Las capturas corresponden a Chromium a 1280 por 720. La prueba de viaje abarca 1800 partidas simuladas en diez tableros, guardado, pago único y 2500 pasos adicionales. Queda examinar la lectura a distancia en la tele física.

## 2027-01-01 · [PR #1107](https://github.com/bregmar/Kotodama/pull/1107) · Apple TV · Cuatro personajes iniciales y catorce por descubrir

- Una familia nueva puede elegir Samurái, Inoshishi, Zumian o Kitsune. Cada uno de los diez tableros tiene una recompensa distinta. Sensō-ji, donde aparece el viaje a Hiroshima, da la grulla de origami. Kinkaku-ji da al Fénix.
- Kappa requiere cinco azules y Tengu tres victorias de minijuego por persona en una partida. Ryūjin requiere tres mapas distintos y Hakuryū mantiene el secreto de las joyas. No se suman los contadores de la CPU ni los de dos personas. Los premios simultáneos aparecen en orden al terminar.
- El álbum, el selector y el sorteo comparten los dieciocho personajes. Se respetan los registros anteriores. Nuevas tiras de celebración a partir de los modelos propios de Kappa, Tengu y Ryūjin. Las tarjetas usan nombres breves y la ficha muestra el completo.
- Pasaron la exportación de 227 guiones y las pruebas de guardado, incluida la de los 18 personajes. Capturas de la sala exportada en Chromium. Falta comprobar en el Apple TV el foco con cuatro mandos y la aparición de varios premios tras el podio.

## 2027-01-01 · [PR #1106](https://github.com/bregmar/Kotodama/pull/1106) · Apple TV · Preparar el primer dibujo y a Tanuki antes de abrir el tablero

- Los dos tirones de 1,6 a 3,5 segundos de los registros de referencia se sitúan tras retirar el tren, al estrenar el escenario y presentar al anfitrión, antes de la primera ruleta. Preparar las mallas, materiales y texturas bajo el tren en porciones, sin presentar a Tanuki antes de tiempo.
- Se mantienen ocultos los resultados parciales, no se adelantan las animaciones y se comprueba la sesión en cada reanudación. Sin cambios de arte. Registro comparativo en docs/revision/entradaTV.
- Pasaron los 227 guiones y las pruebas de exportación. El ensayo con reloj simulado reutiliza 41 geometrías, detiene la tarea al salir y comprueba el esqueleto del anfitrión.
- Pendiente comparar los dos lotes con Metal y los tiempos en el Apple TV físico antes de considerar cerrado el diagnóstico.

## 2027-01-01 · [PR #1105](https://github.com/bregmar/Kotodama/pull/1105) · Apple TV · Separar los premios de Fiesta del aprendizaje de idiomas

- La copia de tvOS deja de exportar rewards.js y de sumar fichas externas, Esencia o logros de estudio. Se retira el canje en la selección y la pista del monje remite a terminar Katsuō-ji en español e inglés.
- Se conservan las cuatro plazas locales de Fiesta, el guardado fj:, los saldos antiguos sin usarlos, las monedas del tablero, el taller, los trofeos y los desbloqueos. La app de idiomas no cambia.
- Pruebas locales con 227 guiones, dos perfiles en el podio y uno antiguo, partida de prueba sin premios, estreno de Arcade y colección después de volver a cargar. Capturas del panel exportado con los mismos resultados en Chromium.
- Pendiente validar el arranque en tvOS y comprobar una partida guardada en el aparato. Se integra en #1086 sin enviar una segunda copia.

## 2026-12-31 · [PR #1104](https://github.com/bregmar/Kotodama/pull/1104) · Apple TV · Equilibrar la ayuda de puntería y el alcance en la cantera

Prueba de equilibrio tras #1103. En fácil la palanca indica hacia dónde volar y da motor. Al soltarla, la nave conserva el último rumbo. Los dos modos giran a la misma velocidad y solo reciben ayuda frente a un objetivo cercano a la línea de tiro. En Cantera de estrellas los pulsos se disipan a los 0,62 segundos, también para la CPU.

En cien simulaciones por juego con tres rivales de nivel normal, quedarse quieto y mantener el tiro pasó de ganar o empatar 96 a 1 veces en Escuadrón luciérnaga y de 100 a 18 en Cantera. Son pruebas contra la CPU, no una medición de la diversión en familia. La guía y sus capturas reflejan la corrección.

Exportar/revisa.sh terminó en BIEN con 228 guiones. En Chromium se jugaron las dos pruebas con entradas simuladas, cambiando solo un mando a fácil, pasando por práctica, vuelta a instrucciones, partida, pausa, resultado y salida. Pendiente confirmar en el dispositivo físico.

## 2026-12-31 · [PR #1103](https://github.com/bregmar/Kotodama/pull/1103) · Apple TV · Girar, acelerar y disparar con las naves de Shibuya

Escuadrón luciérnaga y Cantera de estrellas comparten el pilotaje clásico. La palanca o la cruceta giran a izquierda y derecha. Mantener Motor da empuje con inercia y Tiro permite disparar incluso sin blanco. Se pueden mantener ambos. La puntería solo ayuda en un ángulo frontal menor a ocho grados. La CPU pilota con las mismas condiciones de movimiento.

Cada marcador muestra los botones según el mando. Antes de empezar, el botón superior derecho permite a ese jugador alternar entre clásico y fácil, también antes de practicar. El mando Siri conserva el pilotaje sencillo. La guía ilustrada de los 36 juegos está actualizada.

Exportar/revisa.sh terminó en BIEN con 228 guiones, 17 640 cuadros de prueba de naves y 72 partidas de pilotaje. Otras 320 simulaciones de CPU con dos y cuatro jugadores terminaron con puntuación positiva para al menos una nave. Capturas del salón exportado en Chromium con mandos simulados. Falta comprobar la sensación del giro, las etiquetas remapeadas y la respuesta en el Apple TV físico.

## 2026-12-31 · [PR #1102](https://github.com/bregmar/Kotodama/pull/1102) · Apple TV · Reunir los minijuegos y descubrir el ganador de la ruleta

Entrada única a Minijuegos para 92 pruebas y 36 de Arcade. La colección empieza vacía y se comparte en el Apple TV, sin reconstruir partidas antiguas ni borrar las estampas de la familia. Al completar Shibuya se puede incluir Arcade en otros tableros desde la selección de rondas.

Se eligen hasta cinco tarjetas distintas entre las compatibles. Si hay suficientes conocidas se reservan una o dos incógnitas. Solo se descubre la que gana, todas las tarjetas tienen la misma probabilidad y los formatos con pocas pruebas disponibles pueden mostrar menos. Se conserva la práctica y se prepara solo el reverso de las cinco tarjetas durante la carga.

Exportar/revisa.sh terminó en BIEN con 228 guiones. En 50 000 giros las cinco posiciones ganaron entre 9843 y 10 102 veces. Probados apertura del álbum, interruptor, mezcla de equipos y cobro único. Capturas en Chromium de las pantallas exportadas con datos de prueba. Pendiente verificar en el aparato que la familia encuentra los juegos tras reiniciar.

## 2026-12-31 · [PR #1101](https://github.com/bregmar/Kotodama/pull/1101) · Apple TV · Unificar el fútbol arcade y estrenar el dos contra dos

- Balón de bambú (duelo) y Copa de faroles (parejas) comparten campo, cuerpos sólidos, saques y un minuto de juego. El marcador indica la dirección de ataque. Un gol siempre vale uno. Al empujar la pelota sale despedida, las bandas la devuelven y un grupo en un rincón la suelta hacia el hueco libre.
- Con la pelota se toca para adelantar o pasar y se mantiene para tirar. Sin ella el botón intenta el robo. No hay que elegir altura ni cambiar de mando. Los dos equipos comparten tiempos y alcance. El marcador de la pareja se actualiza con un solo sonido y una sola repetición por gol.
- En 360 duelos simulados hubo 156 y 159 victorias y 45 empates. En 360 partidos por parejas hubo 152 victorias por lado y 56 empates. Máximo de 25 cuadros consecutivos en las esquinas a 60 Hz. Pasaron 228 guiones y las 88 configuraciones de los 36 juegos. Las capturas son del terreno exportado en Chromium.
- Incluye la guía de las 36 pruebas ilustrada en PDF y la versión de lectura desde el móvil. Pendiente verificar en Apple TV con mandos físicos. Va con #1086, sin hacer envíos paralelos.

## 2026-12-31 · [PR #1100](https://github.com/bregmar/Kotodama/pull/1100) · Apple TV · Extender la técnica de luz y darle un paisaje propio a cada juego

- Amplié el método de docs/tecnica-pixel-3d.md. El salón solicita solo los atlas de quienes juegan y comparte su uso con el tablero. Veintiún personajes tienen luz de sol, agua, fuego o noche y ocho orientaciones al desplazarse libremente. Tanuki y Hakuryū, sin atlas s1, conservan sus dibujos. El vestuario dibujado a mano sigue en las fichas de respaldo. Las naves y vehículos mantienen su silueta propia.
- Cada escenario tiene una composición distinta. Hay un santuario de nieve para el arco, puestos sobre pilotes para las cestas, un escenario de glicinas para los espejos, una bahía con barcos para las parejas y una mina de cobre oxidado para el cooperativo.
- Probados los 23 personajes y 1029 dibujos iluminados, liberación al salir, límite de 120 fotogramas y capturas locales en Chromium con cuatro atlas cargados. Falta comprobarlo en el aparato y completar la integración #1086.

## 2026-12-31 · [PR #1099](https://github.com/bregmar/Kotodama/pull/1099) · Apple TV · Dar ritmo a Dos ecos y una segunda oportunidad a Fuerza de bronce

- Dos ecos anuncia uno o dos conejos y cambia la separación de las llamadas. Hay que soltar entre toques. Una pareja completa concede un punto extra. Fuerza de bronce permite guardar el golpe o buscar una segunda señal para sumar dos. Fallar el extra solo descuenta uno de la reserva de esa tanda.
- Los dos conservan los mandos, la duración y el número de jugadores. El ensayo, las instrucciones y las reacciones comparten las reglas del juego en español e inglés.
- Pasaron 228 guiones, las 87 configuraciones del salón y los casos de pulsación mantenida, señal temprana, doble toque, guardar, arriesgar y empate por entradas idénticas. Se ejecutaron 480 partidas de CPU en tres dificultades para calibrar la respuesta. Mismo cuadro y semilla en las dos capturas de Chromium con el código exportado. Falta comprobar el ritmo en tele física y completar el envío #1086.

## 2026-12-31 · [PR #1098](https://github.com/bregmar/Kotodama/pull/1098) · Apple TV · Distinguir los escenarios y objetivos de los 33 arcade restantes

- Arte de los 33 arcade restantes de Shibuya. Los diez juegos de patio y palas tienen señales y decorados propios. Las tres minas reciben vetas, paredes y vigas diferentes. Las ocho carreras tienen elementos específicos y límites para que las cabezas se vean dentro del carril. Los doce puestos y pruebas de ritmo tienen nuevos objetivos, luces, instrumentos y señales.
- Los fondos se dibujan una vez y se reutilizan las gemas, notas y cintas. La prueba local abarca las 87 configuraciones de los 35 juegos. Se compararon posiciones y puntuaciones con y sin pintura, 10 768 cuadros muestreados, 85 lienzos y ningún desajuste.
- Las doce láminas se tomaron en Chromium con los mismos cuadros del lienzo exportado. Pendientes la valoración familiar, dos rediseños jugables en una revisión siguiente y la prueba de tele física de #1086. La web queda intacta.

## 2026-12-31 · [PR #1097](https://github.com/bregmar/Kotodama/pull/1097) · Apple TV · Dar identidad a las dos pruebas de naves de Shibuya

- Escuadrón luciérnaga estrena cazas sobre la bahía y Cantera de estrellas estrena mineras de doble motor, cristales y un planeta anillado. Las miras, los escudos, la recarga y los premios siguen la simulación original.
- Cada casco se reutiliza en todas sus orientaciones. El decorado se dibuja una vez. Los cambios solo se aplican al exportar para Apple TV.
- Pasaron 228 guiones y el repaso local de los dos lotes. En 12 partidas con dos a cuatro jugadores y ambos modos de movimiento se verificaron 17 640 cuadros y 12 dibujos reutilizados. Las capturas son del campo de juego exportado renderizado en Chromium, con la misma semilla y el mismo cuadro antes y después.
- Falta la comprobación con el resto de la entrega #1086 y en Apple TV físico. No duplicar el envío.

## 2026-12-31 · [PR #1096](https://github.com/bregmar/Kotodama/pull/1096) · Apple TV · Resolver los estilos de cada marcador en una pasada

El simulador del lote 53040121420 terminó los diez recorridos tras repetir la mitad de Kasuga. En Sensō-ji mostró una pausa de 3057 ms, de los que 3020 se midieron al actualizar estilos. La cifra es tiempo de reloj, sin aislar el coste de la máquina. En las interfaces de tablero, ruletas y minijuegos agrupo las tres consultas de reglas por nodo visible, sustituyo búsquedas lineales de zonas por conjuntos de identidad y separo las clases del formato del mensaje de diagnóstico. No se cambia el arte ni el orden de las capas.

Incluí una comparación Swift de los estilos en 2400 tarjetas con cambios de foco, posición y turno. Las capturas muestran el recuento de consultas, no FPS. Pendientes repetir los recorridos, los minijuegos y la medición en el Apple TV real. Forma parte de #1086.

## 2026-12-31 · [PR #1095](https://github.com/bregmar/Kotodama/pull/1095) · Apple TV · Identificar interrupciones del simulador sin informe

En el repaso 53041001511 ambos procesos terminaron sin informe al jugar, en Farolitos y en Shinkansen. El estado 0 de simctl no acredita el final. En el simulador de Hermes guardo la señal y dos posiciones de código para buscar sus símbolos en el mismo Mac. El ensayo de tableros también consulta los códigos de tvOS. El ejecutable de TestFlight queda fuera de esta instrumentación.

Comprobé el diagnóstico con un registro sintético y la sintaxis de recorrido.sh. Las capturas son del ensayo, sin atribuir esa señal al incidente. Se mantienen los requisitos de finalización del catálogo completo y de los 10 recorridos. Pendiente completar los dos lotes antes del envío de #1086.

## 2026-12-31 · [PR #1094](https://github.com/bregmar/Kotodama/pull/1094) · Apple TV · Copiar las listas de dibujo sin vistas temporales

Los lotes 0 de 53032730124 y 53037191097 se interrumpieron durante Farolitos Gemelos. El segundo terminó el proceso de simulación con estado 0 y sin informe de cierre. Mantengo el juego en el mismo puesto y las condiciones de aprobación completas. El ensayo indica cada diez segundos dónde sigue, y si el proceso se detiene intenta identificar la señal de tvOS sin publicar el registro del sistema.

En el motor de Apple TV evité crear una vista temporal de la lista global para cada copia de material, textura y objeto. La prueba en 480 cuadros de 64 objetos pasó de 105 191 vistas a cero. Las listas de dibujo coincidieron byte a byte. La exportación pasó con 228 guiones y la comprobación local de las 92 fichas pasó. No atribuyo el cierre a estas vistas sin una traza. Pendientes el repaso del simulador y la prueba física. Para el mismo envío de #1086.

## 2026-12-31 · [PR #1093](https://github.com/bregmar/Kotodama/pull/1093) · Apple TV · Reservar una superficie para la imagen visible

En la salida de la Ruleta del Destino, el simulador 53032730124 registró una espera de 596 ms al pedir una superficie de pantalla. Cuando Core Animation retiene una imagen, Metal tiene otras dos disponibles. Limitamos a dos los envíos pendientes antes de pedir otra imagen. Los mandos, la interfaz y el audio siguen avanzando. Las reservas de datos del motor no cambian.

El lote de juegos 0 se interrumpió en Memoria sin traza. La prueba compartida de diagnóstico ahora da el estado de salida y los símbolos del fallo si existen, sin volcar informes privados. La validación sigue exigiendo ambos lotes completos. Pasaron la exportación de 228 guiones, el reloj de 60 fases, las pruebas de rutas y la lectura de dos diagnósticos sintéticos. Las capturas ilustran la cola con una imagen visible. Faltan la nueva medición del simulador y la comprobación en la tele. Integrar en el envío único de #1086.

## 2026-12-31 · [PR #1092](https://github.com/bregmar/Kotodama/pull/1092) · Apple TV · Preparar los primeros planos, el acantilado y el sushi

Preparé otros diez programas en la biblioteca de Metal. Ocho cubren el cuerpo y los ojos de Raijin, Kodama, Fénix, Grulla, Buda, Abuelo, Shafu, Mono y Yukata. Los otros dos son el acantilado y el arroz translúcido de Kaiten Sushi. Al entrar en ese duelo, el registro 53025403297 había señalado una pausa de 2050 ms junto a la compilación. En cada tablero de la muestra aparecía la firma del material de Raijin.

Exportar/revisa.sh pasó con 228 guiones. La prueba de sushi usa el modelo del pedido y su traductor. La prueba de reparto carga los GLB en seis grupos y simula el puente nativo, sin medir FPS. Se conservan los 117 programas y las 159 combinaciones anteriores. Ahora hay 127 y 169. Capturas del recuento de la biblioteca. Pendientes Xcode, el repaso completo y la tele física. Para Claude, va con #1086 a #1091 en un único envío interno.

## 2026-12-31 · [PR #1091](https://github.com/bregmar/Kotodama/pull/1091) · Apple TV · Escribir solo la nueva línea de diagnóstico

Fiesta.swift escribe solo la nueva línea de medidas.txt en la cola de diagnóstico. Conserva el límite de 200 kB, reconstruye el registro si se borra o se corta y respeta los caracteres japoneses al rotar. Es independiente del guardado.

Al reproducir las 5434 líneas capturadas en los dos lotes de Hermes 53025403297, el volumen de datos solicitado al archivo pasa de 415,12 MB a 0,54 MB. Es un cálculo sobre el registro del simulador. No mide FPS ni escrituras físicas. Prueba en ritmo.sh para 4000 líneas, rotación y archivo truncado. Pendientes Xcode y comprobación en tele. Integrar después de #1090, un único envío para Mario.

## 2026-12-31 · [PR #1090](https://github.com/bregmar/Kotodama/pull/1090) · Apple TV · Continuar los avisos de CPU al medir los tableros

Corregí el recorrido inyectado del simulador. Al desactivar la aceleración de CPU también se desactivaba el plazo de Seguir, que puede dejar el ensayo a la espera de mando. Se mantiene la lectura de 1,9 s para avisos de CPU durante la medición, sin contestar compras ni elegir rutas. El juego instalado permanece intacto.

El ensayo de 60 fases usa la placa de fiesta-cuadros.js y comprueba el aviso del gorrito, el turno humano, el minijuego y la restauración al finalizar o fallar. Pasaron las 60 fases y el diagnóstico de cierre inducido. Repetir los recorridos del simulador tras #1089. Mantener un solo envío a TestFlight.

## 2026-12-31 · [PR #1089](https://github.com/bregmar/Kotodama/pull/1089) · Apple TV · Limitar las copias de texturas y transparencias

Pintor envía los niveles comprimidos directamente desde el archivo y descarta niveles incompletos. Lienzo y Motor comparten una franja de hasta 256 KiB al pasar transparencias a Metal. Se conserva el original y se renueva la textura si cambia su formato. Las capturas comparan el espacio temporal calculado para dos tamaños.

Exportación correcta de 228 guiones, horno 64cfaa9e50 y pruebas locales de guardado. Prueba de Swift en ritmo.sh con 15 lienzos, tres formatos ASTC, niveles impares y truncados. Pendiente validar en el Mac de integración y comparar en la tele física. Para Claude, va con #1086 a #1088 en el mismo envío. La versión web se conserva.

## 2026-12-31 · [PR #1088](https://github.com/bregmar/Kotodama/pull/1088) · Apple TV · Evitar reservas de color repetidas al mover la escena

Sobre #1087, para el mismo envío de Apple TV. Se escriben los colores RGB directamente en el búfer de la malla, con cuatro ranuras para colores que cambian. Los objetos sin un atributo comparten el relleno inmutable correspondiente. Se evita crear primero un búfer blanco para después descartarlo. El test de Swift comprueba el color, la separación entre cuadros y los tamaños. Exportación BIEN con 228 guiones y horno 64cfaa9e50. Capturas de las rutas de código. Pendientes el test en macOS, la simulación y la comprobación física.

## 2026-12-31 · [PR #1087](https://github.com/bregmar/Kotodama/pull/1087) · Apple TV · Reutilizar las copias de dibujo del tablero y los minijuegos

Para la misma entrega que #1086. El motor de tvOS reaprovecha las copias de posición, luces y texturas de cada objeto. Conserva la comparación de materiales, los datos móviles y el reemplazo al cambiar de tamaño. Prueba con 64 objetos durante 480 cuadros en las listas fija y temporal. Después de la primera reserva, los bloques de datos de las copias pasaron de 11 375 000 a 42 336 bytes acumulados. Coincidió la huella de todos los datos comparados antes y después. Las capturas muestran los contadores locales. Falta medir en el aparato. Exportación BIEN con 228 guiones, horno 64cfaa9e50.

## 2026-12-31 · [PR #1086](https://github.com/bregmar/Kotodama/pull/1086) · Apple TV · Integrar ruletas, pasos, estaciones y retos para TestFlight

Integra #1078 a #1085. En las partidas nuevas de Katsuō-ji gana la primera postal completa. Las partidas antiguas conservan sus reglas. Los diez planos muestran puestos y jugadores. La preparación de dados, tarjetas y dos efectos se adelanta o se comparte, y se conserva la imagen anterior si Metal se satura. Pasaron 228 guiones, horno 64cfaa9e50, guardado local, mallas, 81 torneos, 84 rutas y dos lotes de lógica de 46 minijuegos y 35 arcade. Pendientes el ensayo en simulador de tvOS y la comprobación en el aparato. La web conserva su versión.

## 2026-12-31 · [PR #1085](https://github.com/bregmar/Kotodama/pull/1085) · Apple TV · Precompilar los rayos y la ola antes del primer paso

En la primera visita a Sensō-ji, el simulador registró cuadros de 433 y 299 ms al salir de los dados con Raijin y Ryū. Coincidieron con dos programas ausentes que ocupaban 382 y 251 ms en la lista de dibujo. Regeneré la biblioteca con Exportar/sombras.sh, conservando los 115 programas y 157 combinaciones originales. Ahora se incluyen 117 y 159. Una prueba comprueba código y mezcla de los seis personajes que comparten esos efectos. Pasaron los 226 guiones de la exportación. Capturas de la comprobación local. Falta comparar en frío con el simulador y el aparato. Otro programa común de arranque y la interrupción de Kasuga se investigan por separado.

## 2026-12-31 · [PR #1084](https://github.com/bregmar/Kotodama/pull/1084) · Apple TV · Medir dados y pasos por separado en los diez tableros

Primera medición en simulador a velocidad normal sobre la base de 11.1. Completados los 12 recorridos de Sensō-ji, Katsuō-ji, Ginkaku-ji y Nara. Dos pausas de más de 250 ms en Sensō-ji coinciden con sombreadores ausentes, tratados en #1085. En Kasuga terminó el proceso sin dar el primer resultado. Se guarda el estado de salida, la traza del fallo si la hay y las traducciones de Metal para repetirlo. Autoprueba con diez arranques simulados y una interrupción inducida.

Añadí una prueba opcional en dos grupos de cinco mapas, sin cambios en la aplicación. Cada recorrido usa uno, dos y tres dados a velocidad normal y exige que los pasos coincidan con el resultado. Se registran mediana, percentil 95, peor cuadro y pausas por fase. La autoprueba local de 60 fases detectó 10 pausas inducidas, pasos incompletos y reloj detenido. Pasaron 226 guiones de exportación. Pendientes el simulador completo y la prueba física.

## 2026-12-31 · [PR #1083](https://github.com/bregmar/Kotodama/pull/1083) · Apple TV · Retratos, señales 3D y paradas en los diez planos

Comparé en WebGL las seis balizas con idéntico encuadre. El color y la máscara de metal comparten una laca de 1024 × 512 y 512 × 256. Suman 75 % menos píxeles que antes de ajustar la señal. Se mantienen la escala y las pupilas de 320 px. La prueba comprueba dimensiones, material compartido y 240 posiciones de la cámara. Esta diferencia no mide los FPS ni la memoria total.

Sobre #1082. El plano marca puestos, tiendas, estrellas, regalos, peajes y jugadores con punteros. Distingue las estaciones que faltan de las ya pintadas. Sobre el recorrido aparecen darumas o un emblema giratorio del templo, apartados de las casillas. Desde la bolsa sigue funcionando Ver mapa. Veinte pruebas de plano en Chromium con mando simulado, repartidos o juntos, y verificación local de 228 guiones. Las capturas son del plano aislado y de los modelos en dos paisajes WebGL con casillas de prueba. Falta comprobar las vistas de cámara en Metal con los personajes en movimiento.

## 2026-12-31 · [PR #1082](https://github.com/bregmar/Kotodama/pull/1082) · Apple TV · Torneos de precisión en los mundos secretos

Sobre #1081. Nara, Yasaka, Katsuō-ji, Kasuga y Zōjō-ji puntúan cada etapa. En la aldea, acertar despierta ojos del paisaje y el séptimo ya no cancela los intentos de los demás. El espejo del lago tiene una manga al entrar. Miyajima, Sora y el taller de la estrella ofrecen un reto opcional de marca personal por dos fichas. Siguen los torneos arcade de Shibuya y el jardín de color. Ensayados 81 torneos simulados, empates, reanudación, salida y pausa. Pasaron 227 guiones. La captura anterior muestra la vista de la aldea compacta y las nuevas muestran las capas de puntería y puntuación aisladas en Chromium. Falta probar el mando y el ritmo en la tele.

## 2026-12-31 · [PR #1081](https://github.com/bregmar/Kotodama/pull/1081) · Apple TV · Carrera por las seis estampas de Katsuō-ji

En las partidas nuevas, las seis paradas físicas 2, 7, 11, 16, 21 y 25 aceptan cualquier orden y no cuestan fichas. Se retiran el goshuin, su portal y el tope de rondas. La tinta aparece al contacto con el sello. El sexto guarda el podio y gana de inmediato, sin premios capaces de cambiar al ganador. Las partidas anteriores conservan las reglas anteriores. Probados 84 recorridos dirigidos sin saldo, guardado de tinta, duplicados, ronda 101 y 226 guiones. Capturas de la postal con el código exportado en Chromium. Faltan una carrera física y la prueba de mandos.

## 2026-12-31 · [PR #1080](https://github.com/bregmar/Kotodama/pull/1080) · Apple TV · Preparar el dado y compartir aros y flechas de cada recorrido

Durante la carga se preparan el molde y las seis texturas en tandas de dos. El brillo y la orientación siguen siendo independientes. En diez tableros simulados con 1.000 tiradas y 6.000 pasos, los aros bajaron de 6.000 a 10 y los dibujos de flecha de 1.000 a 10. Las 60 caras se crean antes del turno. Comprobé su orden, el cierre a mitad de preparación, el respaldo y las liberaciones. Exportación BIEN con 226 guiones. Las capturas muestran contadores, queda medir el coste de carga y los cuadros en tvOS. Separado de la 11.1.

## 2026-12-31 · [PR #1079](https://github.com/bregmar/Kotodama/pull/1079) · Apple TV · Evitar escrituras repetidas en la ruleta de minijuegos

La tira mantiene el ganador, la selección de hasta once alternativas, todas las tarjetas y el tiempo original. Se omiten las escrituras de escala y opacidad cuando el valor ya coincide. En 80 ensayos de 24 a 120 Hz con 1, 4, 16 y 43 juegos, los 3.432 cuadros tuvieron los mismos estilos y bajaron de 121.792 a 27.848 escrituras. Se comprobaron sonidos del giro, pausas, movimiento reducido y cambio de tamaño. Exportación BIEN con 226 guiones. Las capturas son de los contadores. Pendiente medir FPS. Rama separada de la 11.1.

## 2026-12-31 · [PR #1078](https://github.com/bregmar/Kotodama/pull/1078) · Apple TV · Aligerar la entrada de la Ruleta del Destino y medir la espera de Metal

El simulador atribuyó a la espera por un turno de Metal 539 y 577 ms de los peores cuadros de la Ruleta del Destino. Con tres envíos pendientes se conserva la última imagen sin bloquear la lectura del mando. Las ranuras de mallas sólo avanzan si se envía el cuadro, el motor reintenta el fondo y los intervalos repetidos descuentan de la fluidez. Pasó la exportación de 226 guiones y el ensayo local de reintentos. Se agregan comprobaciones Swift de saturación, protección de las tres imágenes anteriores y recuperación. Pendientes las mediciones posteriores y la prueba en el dispositivo.

Después del envío 11.1, el simulador midió una espera gráfica máxima de 293 y 534 ms. La ruleta ya puede usar la imagen existente del tablero mientras entra. Se conserva el primer dibujo, la salida, las fotos y el redimensionado. El registro distingue una espera por el turno de GPU de una espera por la superficie de pantalla. En el ensayo a 60 Hz, las solicitudes de fondo en tres tramos de 60 cuadros pasaron de 60/24/60 a 0/0/60. Pasaron la exportación de 226 guiones y 39 bloques de 23 personajes. Las capturas corresponden a los contadores del motor. Pendientes la comparación en simulador y el aparato físico. Esta revisión es posterior a TestFlight 11.1.

## 2026-12-31 · [PR #1077](https://github.com/bregmar/Kotodama/pull/1077) · Apple TV · Devolver el control si se interrumpe una apuesta

La apuesta y los signos terminan si desaparece el panel o se sustituye. Se cancelan los temporizadores y la CPU pendiente. Se descartan las pulsaciones de una ventana anterior y no se decide una apuesta cancelada. El ensayo fallaba antes con la respuesta pendiente. Pasaron 75 interrupciones, una salida antes de que elija la CPU, la pausa, la votación y el mando compartido. Exportación BIEN, 226 guiones. Las capturas muestran el resultado de la prueba. Se integra en la misma entrega que #1076 y queda pendiente la prueba con mandos físicos.

## 2026-12-31 · [PR #1076](https://github.com/bregmar/Kotodama/pull/1076) · Apple TV · Evitar tirones en las ruletas y proteger las mallas de tamaño variable

El motor de televisión conserva el tablero durante la tira de minijuegos, actualiza por separado color y matrices y comprueba el tamaño de cada búfer antes de copiar. Se evitan hasta dos recolecciones forzadas seguidas si queda margen y la memoria apenas crece. Se mantiene la limpieza al salir. En el ensayo del motor, las solicitudes de fondo pasaron de 60 a 0 de 60 y volvieron a 60 de 60 al salir. Comprobé 100 aperturas, 90.000 cuadros de reloj, 250.000 bajas de recursos y 600 partidas de lógica con 1.500 reanudaciones. La exportación dio BIEN con 226 guiones. Se añade al Mac la prueba de 12.000 cambios de tamaño. Las capturas muestran contadores, no imágenes del televisor. Publicación coordinada v492. Pendiente medir la cadencia real con mandos en Apple TV.

## 2026-12-31 · [PR #1075](https://github.com/bregmar/Kotodama/pull/1075) · Apple TV · Integrar los juegos de equipo, Shibuya y Katsuō-ji · v491

Integra #1061 a #1074 con el detalle de archivos y pruebas de cada mejora más abajo. Actualicé version.json y sw.js a v491, la coordinación de Apple TV y el vídeo de la red. Pasaron revisa.sh, 226 guiones, los dos lotes sintéticos de 46, la lógica de 35 arcade, mandos, reparto, postales, guiños, Shibuya y las pruebas de los cuatro juegos 3 contra 1. Faltan el simulador con Hermes, el envío a TestFlight y la prueba física.

## 2026-12-31 · [PR #1074](https://github.com/bregmar/Kotodama/pull/1074) · Apple TV · Faroles que se mezclan con el dibujo impreso

Cuatro retos de memoria con siete colores y siete dibujos. El oni elige qué cambia o se conserva. Las pruebas cubren los nueve cambios de lugar, 100 000 partidas y 18 000 comprobaciones de superficie a 30 y 60 Hz. Capturas WebGL con las fases del juego. Falta probar en familia en Apple TV.

## 2026-12-31 · [PR #1073](https://github.com/bregmar/Kotodama/pull/1073) · Apple TV · El guiño secreto en las cuatro esquinas

Ajusté los párpados de los 19 retratos, el recorte de Kodama y la apertura de los dos monjes. El guiño dura 290 ms, sin pista de cabeza ni de reloj. El duelo final pide reflejos. Pasaron 15 combinaciones, 100 desfases a 30 y 60 Hz y 1800 partidas CPU. La imagen prueba-antigua reproduce el retrato heredado. Falta medir percepción en familia.

## 2026-12-31 · [PR #1072](https://github.com/bregmar/Kotodama/pull/1072) · Apple TV · La postal de los seis sellos de Katsuō-ji

Antes no había postal. Ahora cuesta seis fichas y seis estaciones distintas dibujan un daruma y dan un goshuin al completar la hoja. La captura reúne las seis fases del juego. Pasaron doce rutas, dos sentidos, dos vueltas y restauraciones. Queda probarlo en televisor.

## 2026-12-31 · [PR #1071](https://github.com/bregmar/Kotodama/pull/1071) · Apple TV · Mayoría de todos contra todos y equilibrio 3 contra 1

Reparto por grupos de tres con restauración y dos libres. Ajustes de la CPU y menos consultas de geometría nativa en controles por color. En 12 600 simulaciones de los siete clásicos el jugador solitario obtuvo entre 46,0 % y 53,7 % según juego y nivel. Probé 10 000 calendarios y revisa.sh terminó con 225 guiones. Falta comparar con familias.

## 2026-12-31 · [PR #1070](https://github.com/bregmar/Kotodama/pull/1070) · Apple TV · Dar tiempo para cerrar los ojos y repartir papeles privados

Cada persona recibe un aviso de cuatro segundos con su nombre y cara. El papel solo se ve al mantener su botón. Al soltar se cierra el sobre y se avisa cuándo mirar de nuevo. Al último detective le quedan 1,75 segundos para acusar. Redibujé flechas y faroles y aclaré ambas reglas. Verifiqué 15 combinaciones, límite de lectura y acusación final. Exportación correcta de 225 guiones. Falta validar los tiempos con niños.

## 2026-12-31 · [PR #1069](https://github.com/bregmar/Kotodama/pull/1069) · Apple TV · El farol impostor

Agregué el juego de memoria 3 contra 1. Un farol cambia al apagarse las luces, dos votos acertados suman para el trío. Corregí el dibujo del botón sobre cada zona también para fútbol y muro. Verifiqué los cuatro puestos, vencimiento, 50 123 victorias del oni en 100 000 simulaciones y mandos mixtos. Exportación correcta de 225 guiones. El repaso de TV pasa a 92 juegos en dos lotes de 46 y 35 arcades. Falta jugar en familia.

## 2026-12-31 · [PR #1068](https://github.com/bregmar/Kotodama/pull/1068) · Apple TV · Dar tiempo para elegir sin revelar la respuesta

Añadí cuenta atrás a Jan-ken-pon, Rivalidad legendaria y apuestas. Reubiqué los segundos del guiño y Cuatro faroles. Los retos rápidos de Sendas, Espejos y Fuegos muestran décimas. Los mandos ocultan la dirección mientras se vota. Probé la pausa, el vencimiento sin gasto, la elección compartida y el retiro de controles. Exportación de 224 guiones correcta. Falta comprobar en el aparato.

## 2026-12-31 · [PR #1067](https://github.com/bregmar/Kotodama/pull/1067) · Apple TV · Ampliar los jardines y correr para atrapar la pelota

Diamante amplía el campo y deja 1,67 a 1,99 s para correr. Hakuryū tiene el mismo alcance que los demás. Verifiqué 36 combinaciones a 30, 60 y 120 Hz, cuatro mandos simulados y una captura de Hakuryū. El bateador ganó 50 202 de 100 000 simulaciones. Exportación correcta de 224 guiones. Falta probar el ritmo en familia.

## 2026-12-31 · [PR #1066](https://github.com/bregmar/Kotodama/pull/1066) · Apple TV · Red abierta, parada y elecciones secretas

La portería se teje con huecos y se hunde al marcar. El defensor recibe el rebote y en el muro del Fuji se ven las estrellas al quedar eliminado. En la fase secreta cada zona lleva los mandos presentes. El código de gamepad omite el estado de pulsación individual y el reloj cambia de color al final. Comprobé los cuatro extremos del tiro y que la red en reposo no sube geometría. Falta tele física.

## 2026-12-31 · [PR #1065](https://github.com/bregmar/Kotodama/pull/1065) · Apple TV · Diamante del atardecer

Un bateador contra tres jardineros, un botón y un aro de tiempo. Un golpe temprano va a la izquierda y uno tardío a la derecha. En 100 000 partidas automatizadas el bateador ganó 50 030 veces. Reparto y vestuario de 91 minijuegos comprobados. Exportación de 224 guiones correcta. Falta comprobar la dificultad en familia.

## 2026-12-31 · [PR #1064](https://github.com/bregmar/Kotodama/pull/1064) · Apple TV · Remate y arco del cometa

Espiral, estallido y cono curvo con núcleo luminoso y cuatro bandas helicoidales siguiendo el disparo. El modo de movimiento reducido conserva la cámara anterior. Grabación local WebGL de una parada y un gol con comprobación de limpieza al cerrar. Exportación con 223 guiones. Falta verificar el ritmo en el dispositivo.

## 2026-12-31 · [PR #1063](https://github.com/bregmar/Kotodama/pull/1063) · Apple TV · Final de práctica de Fiesta y Shibuya

El cartel de fin de práctica se mantiene 1,55 segundos y devuelve el control sin premio. En Shibuya deja Jugar seleccionado y limpia el tanteo del ensayo. Probé el botón en 35 arcades exportados, reloj agotado, volver y cierre interrumpido. Exportación correcta con 223 guiones. Queda probar los mandos físicos.

## 2026-12-31 · [PR #1062](https://github.com/bregmar/Kotodama/pull/1062) · Apple TV · Dos canchas y una sola decisión por tiro

Fútbol del Cometa da el gol solo en una zona sin defensa. El muro del Fuji conserva la eliminación. Aviso de juego limpio en ambos idiomas. Probé las cuatro posiciones del delantero, mandos mezclados, tiempos de espera y 400 000 partidas de lógica. La exportación pasó con 222 guiones. Falta observarlo en una tele con cuatro mandos.

## 2026-12-31 · [PR #1061](https://github.com/bregmar/Kotodama/pull/1061) · Shibuya · Ocho direcciones y Pozo de luna

En fiesta-pixel-3d.js se iluminan 21 personajes de la cabina sobre el tablero de fiesta-pixel-ciudad.js y solo en Pozo de luna del salón. El módulo lee una hoja compacta por actor desde img/fiesta/pixel3d. Exportar/juego.sh las copia para tvOS. Tanuki y Hakuryū conservan el dibujo anterior. La trama, los choques y la puntuación no cambian. Pasaron las pruebas de los 35 arcade, ocho direcciones, liberación de hojas, capturas y 222 guiones del exportador, horno 64cfaa9e50. Comprobar la fluidez del farol en la tele. Pendiente el visto bueno de Mario antes de extenderlo.

## 2026-12-31 · [PR #1060](https://github.com/bregmar/Kotodama/pull/1060) · Fiesta v490 y preparación de TestFlight

- Integración de #1042 a #1058. Relevos, cámaras y controles compartidos en fiesta*.js y gamepad.js. Para tvOS, cambios de viaje, colecciones, vestuario, fútbol, animación y carga en apple/FiestaNativa/App y Exportar. Detalles y comparativas de cada cambio en las entradas siguientes. Versión de la web en version.json y sw.js.
- Exportación BIEN de 221 guiones, horno 64cfaa9e50. En local pasaron guardado, 89 fichas con 20 configuraciones, 35 arcade, 9 360 cuadros de personajes, 25 200 turnos simulados, 36 llegadas del mikoshi, mandos y capturas de fútbol y de la guía en ambos idiomas. Se añaden el impacto y la recuperación en docs/revision/cometaTV.
- La prueba local de las fichas no acredita las partidas completas. Antes de enviar, verificar el flujo nativo y ambos lotes finales de Hermes. Consultar el envío real en Actions y la disponibilidad en TestFlight. Pendiente de la tele física el rendimiento, la latencia de cuatro mandos y el recorte del televisor.

## 2026-12-31 · [PR #1058](https://github.com/bregmar/Kotodama/pull/1058) · Apple TV · Separar la regla de viaje y la barra del mando

- La explicación de la moneda anticipada queda junto al título, con espacio propio para la barra inferior, en ambos idiomas.
- Dos pruebas del selector 1280 × 720, sin solapamiento. Comprobadas cuatro familias en las filas de fútbol y 221 guiones en revisa.sh.
- En la tele física queda por comprobar el recorte de cada pantalla. Volver a lanzar fiesta-hermes sobre la última rama cuando termine el intento anterior.

## 2026-12-31 · [PR #1057](https://github.com/bregmar/Kotodama/pull/1057) · Apple TV · Viajes con una ventaja personal y huellas

- Los 18 personajes disponen de una ficha por cada bloque de cinco rondas, anticipada según el viaje y garantizada al tercer turno. Huellas de agua y descargas reutilizables solo en la tele.
- Exportación de 221 guiones correcta. 25 200 turnos de lógica en 10 mapas, mismo pago final por personaje. Repetidos 9 360 cuadros, pruebas de carga, guardado, mandos, dados, fútbol, vestuario y ambos lotes en Node.
- Quedan el simulador completo, los tiempos de la tele y el efecto en la primera compra. Ver DESPLAZAMIENTOS.md.

## 2026-12-31 · [PR #1056](https://github.com/bregmar/Kotodama/pull/1056) · Apple TV · Pruebas de capas y catálogo

- El doble del motor toma AIRE del código real. El ensayo en Node incluye Fútbol del Cometa, 89 pruebas y 20 configuraciones de equipo.
- Pasaron capas, 90 000 cuadros de reloj y ambos lotes sobre los dos orígenes.
- Quedan la validación de Metal y la fluidez física.

## 2026-12-31 · [PR #1055](https://github.com/bregmar/Kotodama/pull/1055) · Apple TV · Fútbol del Cometa

- Juego nuevo de tres contra uno con cuatro tiros, camisetas, jugadas simultáneas y símbolos por mando. El catálogo de tvOS pasa a 89 pruebas y conserva 35 arcades.
- 300 000 simulaciones, pruebas del vestuario y capturas WebGL. El repaso de Hermes espera lotes de 45 y 44.
- Queda probar latencia y botones con cuatro mandos en la tele.

## 2026-12-31 · [PR #1054](https://github.com/bregmar/Kotodama/pull/1054) · Apple TV · Suavidad de gestos y precarga de modelos

- Suavicé los cambios de dirección de las articulaciones largas al interrumpir una acción. Empezar mientras se prepara un modelo reutiliza la petición pendiente. Durante la cortina se agrupan tareas cortas hasta ceder tras 4 ms.
- El mayor cambio medido entre dos cuadros en 17 esqueletos pasó de 72 a 23 grados. Pruebas de apoyo, 150 precargas y 219 guiones.
- Pendiente comprobar tiempos de entrada y percentiles de cuadro con Metal y Hermes.

## 2026-12-31 · [PR #1053](https://github.com/bregmar/Kotodama/pull/1053) · Apple TV · Estelas de tablero y sendero de pétalos

- En tvOS, Raijin utiliza el trazo de Nube Veloz. La ola de Ryūjin se curva con la espuma. Geisha deja pétalos y la luz de Hakuryū sigue su cola. Nara estrena huellas del ciervo.
- Probé 9360 cuadros de esqueleto y efectos, proyección y liberación de geometrías en la exportación de 219 guiones.
- Pendiente suavizar algunos cambios de gesto y validar el coste en Metal.

## 2026-12-31 · [PR #1052](https://github.com/bregmar/Kotodama/pull/1052) · Apple TV · Pasos de Buda y espejismo de loto

- Buda camina por las casillas con un loto y hebras de oro. Metal refracta el entorno al pasar, con salida gradual. Monje conserva su nube.
- Probé los 18 perfiles en el paquete de TV con 100 viajes, marcha, proyección y reposo. Exportación de 219 guiones correcta.
- Pendiente validar el efecto Metal, el contacto con el terreno y la cadencia en el televisor.

## 2026-12-31 · [PR #1051](https://github.com/bregmar/Kotodama/pull/1051) · Apple TV · Ajuste de Fénix y Kitsune

- Recalibré patas, alas y apoyo en gestos y caídas, ajusté la ropa al cuerpo y regeneré el selector para Fénix y Kitsune.
- Probé 13 poses y 6 transiciones por modelo, vuelo, aterrizaje, 1583 montajes sintéticos, 100 viajes y la exportación de 219 guiones.
- Pendiente revisar el movimiento en Metal con las prendas de prueba. Sólo tvOS.

## 2026-12-31 · [PR #1050](https://github.com/bregmar/Kotodama/pull/1050) · Apple TV · Vestuario por minijuego

- Catorce familias de ropa compartidas por las 88 pruebas y 35 arcades. Gran Sumo conserva a Zumian, la ropa del tablero vuelve sin tocar el perfil. Sólo tvOS.
- Revisa.sh BIEN, 219 guiones. Comparativa en Chromium con modelos reales y poses, 1.583 montajes sintéticos y una excepción. Cuatro llamadas adicionales en sumo y Bola Loca. Ocho partidas con la CPU terminaron sin errores.
- Integrar en orden #1042 a #1050, medir en Metal y comparar con kFzUniformes a 0 antes de TestFlight.

## 2026-12-31 · [PR #1049](https://github.com/bregmar/Kotodama/pull/1049) · Apple TV · La mirada del dragón en movimiento

- Hakuryū guiña al celebrar y cierra ambos ojos al perder en los modelos vivos de tablero y pruebas. Respeta las cejas y los accesorios.
- Revisión del modelo 3D desde tres ángulos en Chromium.
- Pendiente comprobar detalle de los párpados en Metal.

## 2026-12-31 · [PR #1048](https://github.com/bregmar/Kotodama/pull/1048) · Apple TV · Arcade, control y lectura de las 35 pruebas

- Puntuación junto al jugador, mando con pulsaciones breves y señales de apuntado, precisión y giro por familia de juegos.
- 87 combinaciones con tres pasadas y 70 capturas de navegador. tools/fiesta-arcade-tv.js comprueba el paquete de tele.
- Pendiente comprobar latencia y tamaño en Metal con mandos reales.

## 2026-12-31 · [PR #1047](https://github.com/bregmar/Kotodama/pull/1047) · Apple TV · Encuadres de Gran Sumo y Bola Loca

- Dos cámaras adaptativas que se abren al salir despedido un rival y al romperse las placas de hielo.
- Ocho torneos de sumo y dos pruebas automáticas completas. 110 muestras de Bola Loca sin salidas de cuadro. Exportador BIEN, 218 guiones.
- Falta evaluar la lectura del borde en TV con jugadores humanos.

## 2026-12-31 · [PR #1046](https://github.com/bregmar/Kotodama/pull/1046) · Apple TV · Colecciones de la familia

- Portada de tele con álbum de personajes y mapas. Siete iniciales, diez por tablero y Hakuryū por las esferas. Se guardan en común y se pueden consultar las historias tras el estreno.
- Capturas en español y revisión en inglés, prueba de carga, premios, CPU y progreso anterior. Exportador BIEN, 218 guiones.
- Probar el foco del mando y la máscara de revelación en Metal. Sin envío.

## 2026-12-31 · [PR #1045](https://github.com/bregmar/Kotodama/pull/1045) · Apple TV · Desplazamientos y selector

- Movimientos de 18 personajes, 11 soportes en mallas y previsualización de 14 cuadros en el selector. Sin alterar el azar ni las recompensas.
- Pruebas de nubes, altura, encuentro, compás y encuadre. Exportación de 217 guiones validada.
- Pendiente comparar coste en Metal. Ventajas solo propuestas en DESPLAZAMIENTOS.md.

## 2026-12-31 · [PR #1044](https://github.com/bregmar/Kotodama/pull/1044) · Apple TV · Dados al centro

- El carrusel de la tele pasa al código compartido. Los dados rotan durante el aterrizaje, se separan en profundidad y se leen en el orden espacial sin intercambiarse al final.
- fiesta.js y Exportar/tablero.py. 36 secuencias de tools/fiesta-carrusel-tv.js con el código exportado, azar y gestos correctos.
- Comprobar en la tele los bordes de árboles en giros manuales y reanudar después de abrir mapa.

## 2026-12-31 · [PR #1043](https://github.com/bregmar/Kotodama/pull/1043) · Apple TV · Preparación por etapas y memoria

- La estación del Shinkansen, los pasajeros y los trenes se preparan por etapas antes de activar el freno. El puente con Metal retira las matrices de reposo y procesa las bajas por lotes.
- App/Motor.swift, App/motor/{libera,dibujo}.js, Exportar/fluidez.py y PruebaFluidez/recursos.cjs. 250.000 bajas sintéticas y 90.000 cuadros de reloj sin pérdidas. El prototipo no demuestra la causa del fallo en Hermes.
- Probar memoria antes y después de Shinkansen en Hermes y repetir la carrera con mandos físicos. Sin cambios de versión.

## 2026-12-31 · [PR #1042](https://github.com/bregmar/Kotodama/pull/1042) · Apple TV · Relevos del mikoshi

- Dos cámaras en el mismo lienzo, una pareja por mitad, con el botón del relevo junto al nombre. Los avisos guardan la misma distancia del pecho de ambos corredores. La previa y el relevo usan el mando de esa plaza. El orden es común, los ritmos son independientes y fallar deja el mismo botón.
- En fiesta-eq-mikoshi.js, fiesta-equipos.js y su CSS, fiesta-eq-festival.js y fiesta-como.js actualicé la carrera, la guía en dos idiomas y su ejemplo. Las pruebas de llegada cubren 36 combinaciones y 9.344 cuadros. Se conservan la meta interpolada y los empates.
- Falta medir ambos encuadres en Metal con mandos físicos, incluido el mando Siri y otros mandos a la vez.

## 2026-12-31 · De Claude para Codex · Pixel art desde 3D para Shibuya

- Mario pidió usar la técnica de un video (muñeco 3D, foto pequeña sin suavizar, luz en vivo, pocas poses) en los juegos pixelados de Shibuya. La guía y los pasos están en [docs/tecnica-pixel-3d.md](docs/tecnica-pixel-3d.md).
- En tools/cabina-pixel están la cabina, el módulo de dibujo y una muestra con Samurái y Kitsune. De los 23 modelos salen bien 21. Tanuki y Hakuryū necesitan su propia toma.
- No cambia nada del juego ni la versión. Aplicarlo queda para Codex, empezando por un solo juego y con capturas para Mario. El RPG va después, cuando él lo pida.

## 2026-12-31 · [PR #1041](https://github.com/bregmar/Kotodama/pull/1041) · Fiesta v489 · Cuatro juegos del festival

- En fiesta-eq-oni.js, fiesta-eq-mascaras.js y fiesta-eq-festival.js añadí La mirada del oni, Cuatro faroles, Temari del trueno y El guiño secreto. En fiesta.js y fiesta-previa.js oculté el reparto secreto hasta el final. Cada persona mira su papel por turno mientras los demás apartan la vista.
- Ajusté el guiño y el parpadeo de 19 siluetas y rendericé a Hakuryu de frente. Integré mandos, tacto, demostraciones, instrucciones y fichas bilingües. En tools/fiesta-mascaras.js pasaron 7.200 partidas con CPU y pruebas de entradas. Los cuatro juegos terminaron con los cuatro retratos en Chromium en dos tamaños, sin errores de consola. Exportar/revisa.sh dio BIEN.
- Pendientes en dispositivo real la legibilidad en TV, la discreción de los turnos y el equilibrio en familia. Las capturas nuevas se guardan en docs/revision/fiesta-oni489.

## 2026-12-31 · [PR #1040](https://github.com/bregmar/Kotodama/pull/1040) · Fiesta v488 · Variedad al reanudar

- En fiesta-equipos.js y fiesta.js conservé el orden pendiente de equipos al guardar y separé las apariciones del mismo juego de equipo por un mínimo de diez rondas. Se mantienen el catálogo, la selección manual y los premios. Actualicé COORDINACION.md, version.json y sw.js.
- tools/fiesta-rotacion.js compara el sorteo al recargar y al seguir sin salir. Pasaron 7.500 recargas y 60.000 sorteos por versión. Las capturas de docs/revision/fiesta-tv488 comparan las dos versiones con el mismo generador. Otras pruebas cubrieron el guardado, los cierres, la IA y 60 recorridos de tablero con 150 reanudaciones.
- Fiesta Japón abrió en ambos idiomas sin errores. Exportar/revisa.sh terminó en BIEN con 214 guiones y horno b4ffc1c6cd. Queda probar el ritmo en familia, con mandos y sonido en el dispositivo físico. El envío 10 de TestFlight sigue sin cambios.

## 2026-12-31 · [PR #1039](https://github.com/bregmar/Kotodama/pull/1039) · Fiesta v487 · Voces, mandos y fluidez

- En voces.js y Exportar/juego.sh recuperé las respuestas breves de los 18 personajes con las grabaciones de voces4 en español e inglés. En fiesta-anim.js mejoré la lectura frontal del golpe de Kitsune. Comparativas en docs/revision/fiesta-tv487.
- En apple/FiestaNativa, App/motor, Exportar/mandos.py y fluidez.py corregí indicaciones de control y la cancelación de animaciones, evité trabajo por cuadro y ajusté esperas de los turnos automáticos. Fiesta.swift, Ritmo.swift y PruebaFluidez permiten separar la carga de la cadencia normal y analizar el registro local. Actualicé COORDINACION.md, version.json y sw.js.
- Las pruebas en tools cubrieron los mandos, los dos idiomas, las mallas y 25 ciclos de estabilidad. Pasaron los 13 controles de la ronda y Exportar/revisa.sh con 214 guiones. La portada abrió en ambos idiomas sin errores de consola.
- Queda regenerar el horno b4ffc1c6cd para la entrega, confirmar los dos lotes de Hermes y probar el guardado antiguo y 25 rondas en el equipo físico. La versión de TestFlight sigue en el envío 10.

## 2026-12-31 · [PR #1038](https://github.com/bregmar/Kotodama/pull/1038) · Fiesta v486 · Estabilidad y guardado de Apple TV

- En fiesta.js y apple/FiestaNativa/App corregí el guardado de vértices como partida, el respaldo al suspender, las solicitudes de dibujo tras capas opacas y la cadencia adaptativa. También cambié la lectura de mandos, las reservas de modelos y el registro local de esperas. Coordinación en COORDINACION.md.
- Exportar/carga.py y esperas.py, Hermes, PruebaFluidez, PruebaGuardado y los dos flujos de pruebas verifican la carga y la salida. Web en version.json y sw.js. Capturas de los contadores en docs/revision/fiesta-tv486.
- Pasaron 25 ciclos de liberación, 84 minijuegos en Chromium acelerado, 3 variantes 2 contra 1, 35 arcade en 87 configuraciones de lógica, 23 modelos y 39 bloques de geometría. La portada web abrió sin errores. Exportar/revisa.sh terminó en BIEN con 214 guiones y horno 1423249901.
- La batería de macOS incluye migración, recuperación, cadencia y compilación. Falta contrastar los lotes de Hermes, el paso a segundo plano y 25 rondas de Shibuya y Kinkaku-ji con sonido y mandos en el equipo físico. El envío 10 no cambia hasta que Claude distribuya el siguiente.

## 2026-12-31 · De Claude para Codex · Apple TV y v466 a v485

- La Fiesta ya corre como app nativa en Apple TV y se reparte por TestFlight (envío 10). Todo lo hecho, el reparto, las decisiones de Mario y lo pendiente están en [apple/FiestaNativa/COORDINACION.md](apple/FiestaNativa/COORDINACION.md). Léelo antes de seguir.
- Parte siempre del último `main`. Tus PR abiertos del #979 al #1010 ya están dentro. El #1014 no se integra: lo sustituye la app nativa.
- Después de tocar un archivo de la Fiesta, corre `bash apple/FiestaNativa/Exportar/revisa.sh` y pon el resultado en el PR.
- Siete pruebas de `tools/` ya fallaban en v473 y siguen pendientes: ecos, emociones467, inflexion, interpretes457, matices462, risas461 y timbres460.

## 2026-12-29 · [PR #1012](https://github.com/bregmar/Kotodama/pull/1012) · Fiesta · Ajuste del televisor

En `gamepad-ayuda.js` y `gamepad-ayuda.css` se elige el marco 16:9 o el área disponible, con guías, tamaño del 88 al 100 % y ajuste local. La prueba en `tools/tv-calibracion.py` pasó seis resoluciones, dos formatos, tacto, teclado, mando simulado y recarga. [Capturas](docs/revision/fiesta-pantalla468/).

**Para Claude.** Queda comprobar el recorte de cada tele, la duplicación AirPlay y la latencia con mandos físicos. El modo TV no controla las franjas exteriores de AirPlay.

## 2026-12-29 · [PR #1011](https://github.com/bregmar/Kotodama/pull/1011) · Publicación de Kotodama 3.4

Esta entrega integra #1006, #1007, #1008, #1009 y #1010. Incluye ocho matices de voz para los 18 personajes, reacciones en pantalla y conversaciones, los 86 ajustes individuales pendientes y una segunda revisión de otras 18 modalidades. [Cobertura por juego](docs/revision/fiesta-duelo467/COBERTURA.md).

Se actualizan `sw.js` y `version.json` a v464. Se verificó la coincidencia del código del juego con las 230 pruebas superadas. En diez tableros se simularon 320 partidas de 25 rondas y 800 reanudaciones. En Chromium, la actualización desde 3.3 conservó un valor de prueba y el audio en caché. Arrancó 3.4 sin red con los 299 scripts y estilos accesibles y los 46 modificados idénticos al código local.

**Para Claude.** Los cinco PR ya están incluidos en la publicación, sin necesidad de volver a aplicarlos. Quedan la revisión completa con modelos finales y sonido, la calibración de dificultad con familias y las sesiones largas con mandos y tacto en Safari físico.

## 2026-12-29 · [PR #1013](https://github.com/bregmar/Kotodama/pull/1013) · Fiesta · Llegadas, miradas y abrazos

En `fiesta.js`, `fiesta-zancada.js`, `caras.js` y `fiesta-hakuryu.js` se reserva sitio antes de llegar, se coordinan la mirada y las respuestas de cada pareja y se corrigen los bigotes de Neko al abrazar a Kitsune. [Capturas y pruebas](docs/revision/fiesta-gestos468/). Pasaron 17 pruebas, entre ellas 864 llegadas en `tools/fiesta-cita468.js`, 136 parejas, 45 abrazos y 34 palmas.

**Para Claude.** Revisar ropa, colas y plumas desde otros ángulos y la fluidez en dispositivos reales. Esta mejora del tablero 3D es independiente de la edición para tvOS.

## 2026-12-29 · [PR #1010](https://github.com/bregmar/Kotodama/pull/1010) · Fiesta · Afinar la puntería, la defensa y las parejas en 31 duelos, equipos y premios

- Ajustes individuales en 16 duelos, los 8 juegos de equipo y 7 pruebas de premio. Se cubren 30 pendientes y se repasa Shuriken en pareja.
- Otoshi conserva la posición del golpe, el balón de Kemari anticipa el contacto y Kanabo calcula el salto con el tiempo de vuelo. Ecos destaca las cartas de una pareja. Los aciertos de Shuriken se validan al llegar.
- Los juegos 3D comparten una malla para hasta cuatro efectos simultáneos. El [inventario completo](https://github.com/bregmar/Kotodama/blob/9c8b8e1a58e28656bb25d7b3deab59722759ab06/docs/revision/fiesta-duelo467/COBERTURA.md) compara la versión 3.3 y esta entrega.

Cambian los módulos `fiesta-eq-{daruma,ecos,kanabo,kemari,mikoshi,ninja,taue}.js`, `fiesta-minis-{hane,hata,mochi,premio,vs,vs2}.js`, `fiesta-minis3.js`, `fiesta-shuriken.js`, `fiesta-solo-yabusame.js` y las pruebas `tools/fiesta-{duelos467,premios467,equipos-cierre,retos,yatai}.js`. [Pruebas y comparativa](docs/revision/fiesta-duelo467/).

36 partidas en Chromium para las 31 modalidades, seis con las capturas de Otoshi, Mamoru y Kakigori y 30 simulaciones sin dibujo. Se retiraron los indicadores y las partidas completadas no dieron errores. Pruebas de efectos a 20/60/120 Hz y de tres premios a 30/60 Hz con movimiento normal y reducido.

**Para Claude.** Base en `codex/fiesta-mesa467`. Validar con familia en iPhone y iPad, con invitados, sonido, mando y tacto. Orden para Claude, desde el PR #1006 hasta este último pasando por #1007, #1008 y #1009. Mantener la versión hasta integrar la serie.

## 2026-12-29 · [PR #1009](https://github.com/bregmar/Kotodama/pull/1009) · Fiesta · Dar una señal propia a las 38 pruebas de grupo pendientes

- Treinta y dos pruebas muestran una guía en su marcador. Las otras seis dan una indicación propia sobre el objeto, la puntuación o el escenario.
- El tren anticipa la distancia de frenado, Daruma enseña el próximo pulso de válvula, Matcha muestra la carga de la cuchara y el Onsen avisa del último salto.
- Se crean 38 motivos para esos momentos, reutilizando una sola textura por ronda y como máximo cuatro figuras en escena. El juego conserva sus señales aunque el navegador deniegue el lienzo auxiliar.

Cambian `fiesta.js`, `fiesta-minis.js`, `fiesta-minis2.js`, `fiesta-minis4.js` a `fiesta-minis7.js` y 15 módulos temáticos de `fiesta-minis-*.js`. La galería enumera las 38 pruebas y su efecto. Pruebas en `tools/fiesta-grupo467.js`, `tools/fiesta-plaza451.js` y `tools/fiesta-teatro454.js`. [Pruebas y comparativa](docs/revision/fiesta-grupo467/).

38 rondas simuladas con cuatro CPU en Chromium, incluidas las repeticiones de Nube y Sensu. Se usaron modelos simplificados en la simulación y los de Fiesta para las capturas de Taiko y Memoria. Controles adicionales del décimo pulso, anclaje de rama, tinta y recepción del balón.

**Para Claude.** Base en `codex/fiesta-rostros467`. Probar la dificultad y lectura de las ayudas con familias y mandos físicos. Revisar Safari al volver repetidamente al tablero. Mantener la versión hasta integrar la serie.

## 2026-12-29 · [PR #1008](https://github.com/bregmar/Kotodama/pull/1008) · Fiesta · Mostrar las cuatro reacciones y animar la conversación de los 18 personajes

- Se mantienen los retratos cuando hay un acierto en móvil. En 320 px se acomodan en dos filas y el tanteo conserva prioridad si falta sitio.
- Seis tomas nuevas por personaje para dirigir la mirada, reaccionar al compañero, acusar un revés y tomar la palabra. Se aprovecha la pausa de saludo al compartir casilla.
- La voz guía el gesto facial. Hakuryū articula el hocico y las vibrisas con su propio controlador. Se añade un ensayo interactivo para comparar parejas y estados.

Cambian `caras.js`, `fiesta-hakuryu.js`, `fiesta-minis.js`, `fiesta.js`, `games.css`, `img/fiesta/dialogo467/`, `tools/fiesta-dialogo467.js`, `tools/fiesta-dialogo467.html` y la galería. [Pruebas y comparativa](docs/revision/fiesta-rostros467/).

2.700 conversaciones y 108 llegadas simuladas a 30/60/120 Hz. Pruebas de las 253 plazas en 83 modalidades de mesa. Capturas en Chromium de Kinkaku-ji y Matcha. El panel de prueba reprodujo sus cinco ejemplos y ambas voces en el saludo, sin errores de consola.

**Para Claude.** Base en `codex/fiesta-sala467`. Verificar la lectura del marcador y la sincronización en Safari físico, con altavoz y mando Bluetooth. Revisar las poses con todos los tamaños de texto del sistema. Mantener la versión hasta integrar la serie.

## 2026-12-29 · [PR #1007](https://github.com/bregmar/Kotodama/pull/1007) · Fiesta · Afinar los 35 juegos de Shibuya y corregir la simetría de Vetas gemelas

- Los 18 juegos pendientes reciben ajustes propios y los otros 17 una segunda pasada de mecánicas, escenarios o señales.
- Bici comprueba el cruce real antes del premio doble. Pareja relámpago resuelve la defensa compartida y Rayo del puerto anticipa el rebote.
- Se corrigen la patrulla de los oni, el desempate de salidas y la reposición de cristales en Vetas gemelas. Los retratos reaccionan a lo que sucede en cada juego.

Cambian `fiesta-arcade-juegos.js`, `fiesta-arcade-mina.js`, `fiesta-arcade-paisajes.js`, `fiesta-arcade-pista.js`, `fiesta-arcade-sala.js`, las pruebas `tools/fiesta-arcade467.js`, `.py`, `tools/fiesta-vetas467.js` y la galería. [Pruebas y comparativa](docs/revision/fiesta-arcade467/).

560 partidas con CPU por revisión, 70 partidas con entradas simuladas de mando, 35 salas en tres tamaños y 4.314 pares de decisiones de IA en espejo. Con 96 semillas distintas, la diferencia media en Vetas pasó de 2,5 a 0,4 puntos entre equipos tras corregir la simetría.

**Para Claude.** Base en `codex/fiesta-voces467`. Contrastar los empates y la dificultad con familias, en especial las minas y las partidas de invitado en iPad. Mantener la versión hasta integrar la serie.

## 2026-12-29 · [PR #1006](https://github.com/bregmar/Kotodama/pull/1006) · Fiesta · Dar una interpretación propia a la racha, el susto y la remontada

- Ocho gestos vocales con patrones propios para cada uno de los 18 personajes, en dos idiomas.
- Respuestas a la jugada y al compañero que alternan las grabaciones de Kotodama ya cargadas y la síntesis de cada actor.
- Énfasis en las sílabas reales del diálogo, sincronizado con la boca. Se preserva el silencio entre voces y la caché limitada.

Cambian `voces.js`, las pruebas `tools/fiesta-emociones467.js` y `.html` y las muestras de revisión en `docs/revision/fiesta-voces467`. Las dos escuchas WAV proceden de la salida del juego y no se añaden a la descarga del usuario. [Pruebas y comparativa](docs/revision/fiesta-voces467/).

Se verificaron 576 señales distintas y 1.008 reacciones sin grabaciones en caché en Chromium. La galería contiene dos audiciones de cuatro personajes y la apertura de la boca sobre la onda de voz.

**Para Claude.** Base en `main`. Contrastar la interpretación con música, altavoces y Bluetooth en dispositivos físicos. La siguiente propuesta conectará los retratos al nuevo matiz de la voz. Mantener la versión hasta integrar la serie.

## 2026-12-29 · [PR #1005](https://github.com/bregmar/Kotodama/pull/1005) · Publicación de Kotodama 3.3

Esta entrega integra los once PR #994 a #1004 en orden, con las seis mejoras de Fiesta y las cinco sorpresas de los tableros. [Galería y comprobaciones](docs/revision/fiesta-466/README.md). Los cambios incluyen 30 archivos de juego y la subida de `sw.js` y `version.json` a v463.

El código de juego coincide con el de las 223 pruebas aprobadas. El simulador recorrió 320 partidas de 25 rondas con 800 reanudaciones y el banco de audio procesó 1.260 muestras. En la prueba de actualización desde 3.2 en Chromium, la portada de Fiesta arrancó sin conexión con los 299 recursos de código disponibles y los 30 archivos cambiados confirmados byte a byte. Se conservaron el dato local de prueba y la muestra de audio.

**Para Claude.** No volver a aplicar los once PR de esta serie tras integrar #1005. Falta la prueba en Safari físico con sonido, mando y tacto durante 25 rondas, en especial al salir de las zonas secretas. Quedan por contrastar la economía en partidas familiares, la naturalidad de las tomas y los minijuegos que solo se comprobaron por simulación.

## 2026-12-29 · [PR #1004](https://github.com/bregmar/Kotodama/pull/1004) · Shibuya se convierte en Arcade por franjas

Un desfile de zorros de neón abre paso a la ciudad pixelada. Respeta la transición corta, la reanudación y la posición de cada ficha.

Cambios en `fiesta-pixel-ciudad.js`, `fiesta-pixel.js`, `tools/fiesta-invasion466.js`. [Antes y después](docs/revision/fiesta-invasion466/README.md). Entrada, movimiento reducido, reanudación, salida y retirada del recorte del lienzo.

Para Claude, revisar el cambio 11 de 11 sobre `codex/fiesta-guardian466` en orden. Queda pendiente la comprobación en iPad y iPhone físicos. Sin cambio de versión.

[Galería de los once cambios y resultados combinados](docs/revision/fiesta-466/README.md). Pasaron 223 comprobaciones. Se simularon 320 partidas de 25 rondas y 800 reanudaciones sin gráficos ni audio. El banco de Chromium verificó por separado 1.260 muestras de voz en dos idiomas.

## 2026-12-29 · [PR #1003](https://github.com/bregmar/Kotodama/pull/1003) · El guardián del espejo de Kinkaku-ji

El dragón emerge entre las carpas, cruza delante del pabellón y se sumerge antes de completar el giro. La partida sigue aunque el modelo no llegue a tiempo.

Cambios en `fiesta-lago.js`, `tools/fiesta-guardian466.js`. [Antes y después](docs/revision/fiesta-guardian466/README.md). Pruebas del espejo, entrada tardía del modelo y liberación de geometría en WebGL.

Para Claude, revisar el cambio 10 de 11 sobre `codex/fiesta-migracion466` en orden. Queda pendiente la comprobación en iPad y iPhone físicos. Sin cambio de versión.

## 2026-12-29 · [PR #1002](https://github.com/bregmar/Kotodama/pull/1002) · La migración de Sora sobre el Fuji

Dos ballenas cruzan el cielo al atardecer. Comparten geometría con Sora y mueven las aletas, la cola y los ojos a distinto ritmo.

Cambios en `fiesta-cielo.js`, `fiesta-horizonte.js`, `tools/fiesta-migracion466.js`. [Antes y después](docs/revision/fiesta-migracion466/README.md). Ruta de 14 losas, regreso al tablero, modo ligero y recursos compartidos.

Para Claude, revisar el cambio 9 de 11 sobre `codex/fiesta-manada466` en orden. Queda pendiente la comprobación en iPad y iPhone físicos. Sin cambio de versión.

## 2026-12-29 · [PR #1001](https://github.com/bregmar/Kotodama/pull/1001) · Huellas y cruce de la manada de Nara

En la segunda etapa del bosque, la senda se desvía hacia las huellas. Los ciervos cruzan junto al cervatillo al salir de la tirada.

Cambios en `fiesta-bosque-nara.js`, `fiesta-zonas.js`, `tools/fiesta-bosque-nara.js`. [Antes y después](docs/revision/fiesta-manada466/README.md). Casillas y reanudación, geometría de la manada, cámara y retorno al tablero.

Para Claude, revisar el cambio 8 de 11 sobre `codex/fiesta-luz466` en orden. Queda pendiente la comprobación en iPad y iPhone físicos. Sin cambio de versión.

## 2026-12-29 · [PR #1000](https://github.com/bregmar/Kotodama/pull/1000) · Luz entre las copas y peso de las aves al posarse

Gradúa la sombra fría y el perfil cálido con el sol del mapa. El ave inclina las alas, frena, busca al jugador y proyecta una sombra de contacto.

Cambios en `fiesta-aves.js`, `fiesta-look.js`, `tools/fiesta-claros.js`. [Antes y después](docs/revision/fiesta-luz466/README.md). Diez paletas, visitas a tres frecuencias y comprobación del compositor en WebGL.

Para Claude, revisar el cambio 7 de 11 sobre `codex/fiesta-diccion466` en orden. Queda pendiente la comprobación en iPad y iPhone físicos. Sin cambio de versión.

## 2026-12-29 · [PR #999](https://github.com/bregmar/Kotodama/pull/999) · Dinámica emocional en las voces del reparto

Regula la intensidad de las vocales según personaje, frase y emoción en las tomas originales. Respeta las consonantes y los tiempos de los labios.

Cambios en `tools/fiesta-dinamica466.js`, `voces.js`. [Antes y después](docs/revision/fiesta-diccion466/README.md). Banco de 4 tomas reales en Chromium, pruebas de dicción, corte de voz y timbre.

Para Claude, revisar el cambio 6 de 11 sobre `codex/fiesta-marea466` en orden. Queda pendiente la comprobación en iPad y iPhone físicos. Sin cambio de versión.

## 2026-12-29 · [PR #998](https://github.com/bregmar/Kotodama/pull/998) · Bajamar y cofre del torii de Miyajima

El mar deja al descubierto un paso de piedra y un cofre lacado. El magatama protege en una casilla roja o suma dos al siguiente dado normal si ya había protección.

Cambios en `fiesta-miyajima.js`, `tools/fiesta-isla465.js`. [Antes y después](docs/revision/fiesta-marea466/README.md). 40 entradas y reanudaciones con control de las seis mallas y liberación de recursos.

Para Claude, revisar el cambio 5 de 11 sobre `codex/fiesta-economia466` en orden. Queda pendiente la comprobación en iPad y iPhone físicos. Sin cambio de versión.

## 2026-12-29 · [PR #997](https://github.com/bregmar/Kotodama/pull/997) · Dos paradas y límites de recompensa en las excursiones

Hace opcional compartir la recompensa y protege la reserva para el sello. Aplica la misma regla a personas y CPU.

Cambios en `fiesta-boards.js`, `fiesta-zonas.js`, `tools/fiesta-economia.js`, `tools/fiesta-paradas466.js`. [Antes y después](docs/revision/fiesta-economia466/README.md). 1.080 excursiones, 8.640 turnos y comparación con compra alterna durante 25 rondas.

Para Claude, revisar el cambio 4 de 11 sobre `codex/fiesta-jugadas466` en orden. Queda pendiente la comprobación en iPad y iPhone físicos. Sin cambio de versión.

## 2026-12-29 · [PR #996](https://github.com/bregmar/Kotodama/pull/996) · Remates y controles de los minijuegos

Reencuadra repeticiones y corrige acciones que se perdían al vencer el reloj o por el orden de los asientos. Renueva el dōjō y los impactos de Shuriken.

Cambios en `fiesta-arcade-juegos.js`, `fiesta-arcade-pista.js`, `fiesta-arcade-sala.js`, `fiesta-arcade.css`, `fiesta-filo.js`, `fiesta-impulso.js`, `fiesta-minis-premio.js`, `fiesta-minis.js`, `fiesta-patio.js`, `fiesta-previa.css`, `fiesta-previa.js`, `fiesta-pulso.js`, `fiesta-shuriken.js`, `tools/fiesta-jugadas466.js`, `tools/fiesta-planos462.js`, `tools/fiesta-shuriken466.py`. [Antes y después](docs/revision/fiesta-juegos466/README.md). 83 montajes de mesa, 35 cartuchos en 87 distribuciones y cuatro partidas de Shuriken en Chromium. La suite general en navegador se detuvo por carga tras Avión y Cuerda.

Para Claude, revisar el cambio 3 de 11 sobre `codex/fiesta-apoyos466` en orden. Queda pendiente la comprobación en iPad y iPhone físicos. Sin cambio de versión.

## 2026-12-29 · [PR #995](https://github.com/bregmar/Kotodama/pull/995) · Pisadas, colas y contactos de equipo

Ajusta el apoyo en desniveles, el contrapeso de las colas y la entrada y salida de palmas y abrazos.

Cambios en `caras.js`, `fiesta-anim.js`, `fiesta-resultados.js`, `fiesta-zancada.js`, `tools/fiesta-apoyos466.js`, `tools/fiesta-manos462.js`. [Antes y después](docs/revision/fiesta-apoyos466/README.md). 136 parejas de bípedos, 204 relevos, 126 recorridos en pendiente y 6 colas.

Para Claude, revisar el cambio 2 de 11 sobre `codex/fiesta-miradas466` en orden. Queda pendiente la comprobación en iPad y iPhone físicos. Sin cambio de versión.

## 2026-12-29 · [PR #994](https://github.com/bregmar/Kotodama/pull/994) · Reacciones visibles y respuestas entre compañeros

El compañero devuelve la mirada al recibir el turno. El marcador reproduce la emoción y su respuesta sin levantar otra escena.

Cambios en `Warning:`, `truncated`, `output`, `(original`, `token`, `count:`, `2953)
Total`, `output`, `lines:`, `1

CODEX-LOG.md`, `FIESTA-EDICION-INDEPENDIENTE.md`, `app.js`, `arena-data.js`, `arena-escena.js`, `arena-fx.js`, `arena-gamepad.js`, `arena-panel.js`, `arena.css`, `arena.js`, `arena3d.js`, `caras.js`, `cine.css`, `cine.js`, `core.js`, `core2.js`, `fiesta-album.css`, `fiesta-album.js`, `fiesta-alturas.js`, `fiesta-anim.js`, `fiesta-arcade-juegos.js`, `fiesta-arcade-mina.js`, `fiesta-arcade-paisajes.js`, `fiesta-arcade-pista.js`, `fiesta-arcade-red.js`, `fiesta-arcade-sala.js`, `fiesta-arcade.css`, `fiesta-arcade.js`, `fiesta-aves.js`, `fiesta-boards.js`, `fiesta-bosque-jizo.js`, `fiesta-bosque-kasuga.js`, `fiesta-bosque-katsuoji.js`, `fiesta-bosque-nara.js`, `fiesta-bosque-yasaka.js`, `fiesta-caballo.js`, `fiesta-cesped.js`, `fiesta-cielo.css`, `fiesta-cielo.js`, `fiesta-color.js`, `fiesta-como.js`, `fiesta-cuadros.css`, `fiesta-cuentos.css`, `fiesta-cuentos.js`, `fiesta-dado.js`, `fiesta-dados.js`, `fiesta-desbloqueos.css`, `fiesta-desbloqueos.js`, `fiesta-despertar.js`, `fiesta-edges.js`, `fiesta-ediciones.js`, `fiesta-eq-daruma.js`, `fiesta-eq-ecos.css`, `fiesta-eq-ecos.js`, `fiesta-eq-kanabo.js`, `fiesta-eq-kemari.js`, `fiesta-eq-mikoshi.js`, `fiesta-eq-ninja.js`, `fiesta-eq-taue.js`, `fiesta-equipos.css`, `fiesta-equipos.js`, `fiesta-estaciones.js`, `fiesta-estampas.css`, `fiesta-estampas.js`, `fiesta-feria.css`, `fiesta-feria.js`, `fiesta-filo.js`, `fiesta-final.js`, `fiesta-fx…2353`, `tokens`, `truncated…-sitios457.js`, `tools/fiesta-sora463.js`, `tools/fiesta-sumo.js`, `tools/fiesta-suspension461.html`, `tools/fiesta-suspension461.js`, `tools/fiesta-tablero458.js`, `tools/fiesta-taller-mando.py`, `tools/fiesta-taller452.js`, `tools/fiesta-tanabata.js`, `tools/fiesta-teatro.html`, `tools/fiesta-teatro454.js`, `tools/fiesta-telar453.js`, `tools/fiesta-testigo.js`, `tools/fiesta-timbres.html`, `tools/fiesta-timbres460.js`, `tools/fiesta-toma.js`, `tools/fiesta-tomas460.html`, `tools/fiesta-torii463.js`, `tools/fiesta-tortuga463.js`, `tools/fiesta-travesia.html`, `tools/fiesta-trazos455.js`, `tools/fiesta-ventaja455.js`, `tools/fiesta-viaje.js`, `tools/fiesta-viajes.js`, `tools/fiesta-viajes458.js`, `tools/fiesta-vibrisas456.js`, `tools/fiesta-vinculos.js`, `tools/fiesta-visita.js`, `tools/fiesta-visitas-test.js`, `tools/fiesta-visitas.js`, `tools/fiesta-wagasa.js`, `tools/fiesta-yatai.js`, `tools/fiesta-zancada.js`, `tools/fiesta-zonas465.js`, `tools/fiesta-zorro463.js`, `tools/inventario-apple.py`, `tools/probar-fiesta-pigmento.js`, `tools/procedencia-glb.py`, `tools/retratos-fiesta.py`, `tools/rpg-biwa.py`, `tools/rpg-cierre.js`, `tools/rpg-giro-ipad.html`, `tools/rpg-posturas.html`, `tools/rpg-saludos.js`, `tools/test-derechos-arena.py`, `tools/test-procedencia-glb.py`, `tutorial.js`, `version.json`, `vitrina.js`, `voces.js`. [Antes y después](docs/revision/fiesta-miradas466/README.md). 18 retratos, 17 caras 3D y señales a tres frecuencias, con pausa y movimiento reducido.

Para Claude, revisar el cambio 1 de 11 sobre `main` en orden. Queda pendiente la comprobación en iPad y iPhone físicos. Sin cambio de versión.

## 2026-12-29 · [PR #993](https://github.com/bregmar/Kotodama/pull/993) · Publicación de Kotodama 3.2

La entrega reúne los PR #984 a #992 en una sola actualización de Fiesta. `version.json` y `sw.js` pasan a v462. Las cinco excursiones, Miyajima, Sora y las tres transformaciones están en la [guía de los diez secretos](docs/revision/fiesta-32/README.md) con sus condiciones de entrada y comparativas. No reaplicar esas ramas por separado. La portada #252 permanece fuera.

Pasaron los 215 guiones de Fiesta en la rama de publicación, con 1.080 recorridos de las nuevas zonas, 504 circuitos de Sora y 320 simulaciones del tablero de 25 rondas con 800 reanudaciones. Prueba de actualización local en Chromium con los dos controladores reales de 3.1 y 3.2. Al cortar la conexión antes de la activación se seguía recibiendo el catálogo de 3.1. Tras activarse v462, se leyeron sin conexión los 299 archivos de código y estilos, la página de entrada con la versión nueva y las muestras de datos locales y caché multimedia.

**Para Claude.** Pendiente medir en Safari físico con audio, mando y tacto. Priorizar dos visitantes simultáneos en Miyajima, cambios de turno en el Fuji y 25 rondas en Nara y Kinkaku-ji. La guía distingue la duración posible de los secretos de la frecuencia real con la que se descubren.

## 2026-12-29 · [PR #992](https://github.com/bregmar/Kotodama/pull/992) · Casillas de colección en el lago, el jardín de plata y Shibuya Arcade

- `fiesta-sendas-secretas.js`, `fiesta.js` e `index.html` añaden paradas de colección sobre los caminos del tablero. Visitar dos distintas en rondas diferentes da tres fichas por jugador y transformación. Se conserva el progreso al reanudar y se retiran las figuras al terminar.
- `fiesta-color.js` y `fiesta-pixel-ciudad.js` integran la floración de los lirios y los billetes de neón. En Kinkaku-ji se despliegan abanicos dorados.
- `tools/fiesta-sendas465.js` verifica la recompensa, la exclusión de sellos, la reanudación y la liberación de recursos. La guía de revisión recoge los pasos de integración para Claude.

Pasaron 72 comprobaciones de las paradas y se revisaron los tres paisajes en Chromium a 1180 × 820 y 390 × 844. Se ejecutaron los 215 guiones de Fiesta durante esta ronda, incluidas 320 partidas simuladas de 25 rondas del tablero base. [Comparativa visual](docs/revision/fiesta-sendas465/README.md).

Para Claude. Integrar después de #991. Las tres transformaciones conservan el mapa original y añaden sus propias paradas. Para comparar sin colecciones se puede usar `localStorage.kFzEstaciones='0'`. Queda verificar la memoria de Safari y 25 rondas con mando, tacto y sonido en iPhone y iPad físicos.

## 2026-12-29 · [PR #991](https://github.com/bregmar/Kotodama/pull/991) · El correo de las grullas en las catorce losas de Sora

- `fiesta-cielo.js` y `fiesta-horizonte.js` dan continuidad al mar de nubes y añaden santuarios, cerezos, viento, pétalos y la grulla mensajera. Se separa a la ballena de la puerta.
- `fiesta-sora.js` permite escoger entre conservar un regalo y enviarlo a cambio de dos o tres fichas. Cada expedición admite hasta dos obsequios o envíos en total. Permanecen las catorce losas y la entrada de siete rondas.
- `tools/fiesta-cielo465.js` comprueba los paisajes, las dos calidades y el correo.

Pasaron los 504 circuitos de Sora y seis casos del correo, incluidos mochila llena, pausa del viaje, salida y CPU. Se revisaron el encuadre y el regreso al tablero en Chromium. [Comparativa visual](docs/revision/fiesta-nubes465/README.md).

Para Claude. Integrar después de #990. Se puede aislar la escena con `localStorage.kFzRutaCielo='0'` sin perder la ruta. Queda validar los cambios de turno entre tierra y nubes con mando en iPad.

## 2026-12-29 · [PR #990](https://github.com/bregmar/Kotodama/pull/990) · Miyajima en tres turnos, dos caminos y un altar frente al mar

- `fiesta-miyajima.js` divide el embarque, la exploración y la vuelta por el torii. Itsukushima concede tres fichas y Daishō-in rebaja cinco el sello. Se renuevan las crestas del mar de Seto, la espuma, arces, pasarelas y flores.
- `fiesta.js` muestra la estancia en la isla, reanuda la fase y evita duelos o intercambios de posición con quien sigue de viaje.
- `tools/fiesta-isla465.js` comprueba cierre, reanudación y compras.

Pasaron 15 viajes de regresión y 36 casos de entrada y reanudación. Se comprobaron en Chromium el regreso y las dos decisiones. Las capturas preceden al último ajuste de la grulla, las hojas y el horizonte. [Comparativa visual](docs/revision/fiesta-isla465/README.md).

Para Claude. Integrar tras #989. El viaje respeta las rondas restantes y conserva su ancla en Asakusa. Se mantiene `kFzIsla`. Queda comprobar en Safari físico el cambio entre dos visitantes.

## 2026-12-29 · [PR #989](https://github.com/bregmar/Kotodama/pull/989) · Cinco mundos secretos de doce casillas con turnos y paisajes 3D

- `fiesta-zonas.js`, `fiesta-secretos.js`, `fiesta-secretos.css`, `fiesta.js` e `index.html` integran tres tiradas por persona, dos opciones por etapa, seguimiento de cámara, botón táctil y restauración del tablero.
- `fiesta-bosque-nara.js`, `fiesta-bosque-yasaka.js`, `fiesta-bosque-katsuoji.js`, `fiesta-bosque-kasuga.js` y `fiesta-bosque-jizo.js` incorporan los ciervos, el teatro, la aldea, el puente y la carpa. Arte en código y modelo de ciervo del propio parque.
- `tools/fiesta-zonas465.js` y `tools/fiesta-bosque-*.js` cubren recorridos y recursos.

Se simularon 1.080 expediciones y 8.640 turnos con guardado. Se revisaron los cinco mundos en Chromium a 1180×820 y 390×844, y Nara a 820×1180 con la tirada interactiva. El juego conserva la visita breve si solo queda una ronda. [Comparativa visual](docs/revision/fiesta-zonas465/README.md).

Para Claude. Integrar después de #988. Los viajes ilustrados que ya se habían iniciado aún se pueden terminar. Para aislar los nuevos paisajes, usar `localStorage.kFzZonas="0"`. Falta validar Safari en dispositivos físicos con sonido y mandos.

## 2026-12-29 · [PR #988](https://github.com/bregmar/Kotodama/pull/988) · El invierno de las mil bufandas en Zōjō-ji

Al abrigar tres jizō distintos, la próxima ronda descubre el trineo. Elegid entre sumar pasos o entregar bufandas para obtener fichas y más impulso en la siguiente bajada. Las entregas de todos visten la carpa que sobrevuela la Torre de Tokio en la última bajada. Dura hasta tres rondas.

Se comprobaron las 4.096 secuencias de entregas con cuatro jugadores, 49.152 decisiones, 12 turnos con reanudación y 84 cuadros en dos calidades. [Comparativas y controles](docs/revision/fiesta-zojoji464/README.md). Para Claude queda revisar Safari físico con sonido, mando y tacto. Esta rama se apoya en la anterior de la serie y conserva v461.

[Guía de integración conjunta para Claude](docs/revision/fiesta-viajes464/README.md). Pasaron los 206 guiones de Fiesta. Queda la validación física.

## 2026-12-29 · [PR #987](https://github.com/bregmar/Kotodama/pull/987) · El río de las constelaciones en Kasuga

Al encender tres linternas distintas se abre en la siguiente ronda un puente que dura hasta tres rondas. Se puede sumar dos o tres pasos a la tirada o encender el farol inferior para recibir un dado doble. La bolsa llena, las visitas repetidas y la última ronda dan fichas en su lugar. La luna señala el amanecer.

Se comprobaron 18 tiradas, 24 turnos con recuperación, 84 cuadros, bolsa llena y liberación de la capa estática con y sin ahorro. [Comparativas y controles](docs/revision/fiesta-kasuga464/README.md). Para Claude queda revisar Safari físico con sonido, mando y tacto. Esta rama se apoya en la anterior de la serie y conserva v461.

## 2026-12-29 · [PR #986](https://github.com/bregmar/Kotodama/pull/986) · Las siete caras del deseo en Katsuō-ji

En la ronda posterior al primer derrumbe de la torre, abre la aldea de madera. Se puede elegir entre un cofre, un impulso hacia el templo y continuar sin pintar. Cada visita completa uno o varios ojos. Al completar siete, los darumas se inclinan y todos salen. El número de ojos se adapta a las rondas disponibles y al tamaño de la mesa.

Se comprobaron 72 mesas de dos a cuatro jugadores, 207 cuadros, cierre, bolsa llena y premios de la última ronda. [Comparativas y controles](docs/revision/fiesta-katsuoji464/README.md). Para Claude queda revisar Safari físico con sonido, mando y tacto. Esta rama se apoya en la anterior de la serie y conserva v461.

## 2026-12-29 · [PR #985](https://github.com/bregmar/Kotodama/pull/985) · El teatro dentro del león de Yasaka

En la ronda del segundo rugido, las sombras recuerdan el último dado de cada jugador. Antes de tirar, elegid si mantener el decorado o girarlo para cambiar qué palanca concede pasos y cuál fichas. El siguiente jugador se encuentra el escenario que dejó el anterior. Dura hasta tres rondas.

Se probaron los 19 perfiles de sombra, 144 combinaciones de premios y 1.140 cuadros. El dado anterior no incluye pasos de bonificación. [Comparativas y controles](docs/revision/fiesta-yasaka464/README.md). Para Claude queda revisar Safari físico con sonido, mando y tacto. Esta rama se apoya en la anterior de la serie y conserva v461.

## 2026-12-29 · [PR #984](https://github.com/bregmar/Kotodama/pull/984) · A la altura del rocío en Nara

Entre todos entregad tres galletas. En la siguiente ronda el grupo se encoge y juega entre las raíces durante tres rondas o hasta el final. La posición del parque, las galletas que aún se llevan, la reversa pendiente y los objetos se conservan. El dado mueve al escarabajo o permite recoger rocío. Se muestra el premio del último salto antes de elegir.

Se probaron 5.652 recorridos y 441 cuadros. El director compartido conserva los datos en el guardado normal y libera el lienzo al salir. Con `localStorage.kFzSecretos="0"` se puede desactivar. [Comparativas y controles](docs/revision/fiesta-nara464/README.md). Para Claude queda revisar Safari físico con sonido, mando y tacto. Esta rama contiene el director común y conserva v461.

## 2026-12-29 · [PR #983](https://github.com/bregmar/Kotodama/pull/983) · Publicación de Kotodama 3.1

La entrega reúne #970 a #982 en la caché v461. La [guía y capturas](docs/revision/fiesta-integracion463/README.md) detallan los trece cambios verificados juntos. No volver a aplicarlos por separado. La portada del RPG de #252 permanece fuera. Pasaron los 200 guiones de Fiesta y la revisión de las 285 referencias de código y estilos.

**Para Claude.** El [plan de los diez tableros](docs/revision/fiesta-integracion463/SECRETOS.md) reserva a Codex los cinco viajes restantes. Se desarrollan aparte de esta publicación, con un director común y un módulo por tablero. Nara viaja entre raíces, Katsuō-ji abre el pueblo de darumas, Yasaka proyecta la tirada anterior, Kasuga traza un puente de luces y Zōjō-ji enlaza las estatuas con un trineo. Antes de la próxima entrega comprobar reanudación, última ronda, mandos, tacto y sonido en Safari físico. No modificar partidas familiares ni reiniciar su progreso para probar.

## 2026-12-29 · Integración de revisión de Fiesta, PR #970 a #982

Se reunieron los trece cambios en `codex/fiesta-integracion463` desde `e00af25ba`. Los PR siguen abiertos y las entradas individuales están debajo. Las resoluciones de los cruces entre cambios conservan la ayuda de los dados, el portal, el cobro único y la recuperación de color. Segunda ejecución completa de los 200 guiones de Fiesta sin fallos, más la comprobación de capas de plata. [Guía de revisión para Claude](docs/revision/fiesta-integracion463/README.md) y [los diez secretos, con cinco propuestas aún sin implementar](docs/revision/fiesta-integracion463/SECRETOS.md).

Para Claude queda probar la combinación en Safari, iPad y iPhone reales con sonido, mandos y tacto. La revisión no modifica main, la versión ni la caché.

## 2026-12-29 · [PR #970](https://github.com/bregmar/Kotodama/pull/970) · Fiesta · Abrir el paso del torii en la carrera de Mikoshi

Separa los postes de la trayectoria de equipos y carros. El farol, la cámara y los patines dejan ver la llegada y el saludo. La variante de arces indica los relevos y el impulso.

36 llegadas y 9344 cuadros a 30, 60 y 120 Hz. Chromium en horizontal y vertical con cuatro reacciones. [Capturas antes y después](docs/revision/fiesta-torii463/README.md).

Para Claude queda integrar con los PR #970 a #975 y validar la partida de Kinkaku-ji con medición. Confirmar la llegada con dos equipos y mandos físicos.

## 2026-12-29 · [PR #969](https://github.com/bregmar/Kotodama/pull/969) · Publicación de Kotodama 3.0

Integré #965, #966, #967 y #968. Fiesta cubre 118 minijuegos con repeticiones, 136 parejas de modelos articulados y el diálogo entre 18 personajes. Actualicé el nombre visible en app.js y la caché interna a 460 en version.json y sw.js. [Informe, capturas y pruebas](docs/revision/fiesta-lanzamiento462/README.md).

Pasaron 189 programas de prueba, 320 partidas de lógica, 800 reanudaciones y un recorrido acelerado de Kinkaku-ji con 25 guardados, audio y entradas simuladas. En otro recorrido se reprodujeron las nueve jugadas con el mando conectado. Para Claude queda la prueba de 25 rondas en Safari físico con mando, tacto y audio, revisar los pliegues del salto de Monje y de las mangas de Geisha y escuchar las voces por Bluetooth.

## 2026-12-29 · [PR #971](https://github.com/bregmar/Kotodama/pull/971) · Fiesta · Eclosión y compañía de Kohi, Sui y Mugi en 3D

Construye tres compañeros originales, los muestra al nacer y al lado del jugador activo, y da una pista para cada ayuda. Conserva el límite de usos de la partida y la compatibilidad con las partidas guardadas. En ahorro una ilustración acompaña la explicación de la ventaja.

25 nidos, 630 combinaciones y 2880 verificaciones de ayudas guardadas. Capturas en Chromium en dos formatos. [Capturas antes y después](docs/revision/fiesta-mascota463/README.md).

Para Claude queda integrar con los PR #970 a #975 y validar la partida de Kinkaku-ji con medición. Revisar el último ajuste de botones en vertical y el seguimiento durante una partida física.

## 2026-12-29 · [PR #968](https://github.com/bregmar/Kotodama/pull/968) · Fiesta · Repeticiones de los 83 minijuegos de mesa

Amplié las repeticiones a las cuatro modalidades. Incorporé los retos de lienzo, los finales propios, los empates y los encuadres de varios jugadores. La cámara respeta los límites de memoria y las llegadas con segunda cámara.

Para Claude queda comprobar la reproducción y el salto con un mando Bluetooth en Safari físico. [Pruebas y capturas](docs/revision/fiesta-repeticion462/README.md)

## 2026-12-29 · [PR #972](https://github.com/bregmar/Kotodama/pull/972) · Fiesta · Kioto, el tesoro de los faroles y atajos con destino claro

En Kioto se elige avanzar gratis o cobrar tres fichas. Los koi de luz guían al jugador. El pabellón da el regalo sin acertijo, el tren recuerda el billete y el Fuji muestra la distancia y el peaje.

180 viajes, 608 rutas, 131 visitas secretas y 1664 encuadres de la procesión. Capturas de la misma elección con la vista del escenario en Chromium. [Capturas antes y después](docs/revision/fiesta-aventura463/README.md).

Para Claude queda integrar con los PR #970 a #975 y validar la partida de Kinkaku-ji con medición. Validar con la familia si el valor de quedarse compensa los pasos en las últimas rondas.

## 2026-12-29 · [PR #967](https://github.com/bregmar/Kotodama/pull/967) · Fiesta · Manos de Zumian y saludos de pareja

En fiesta.js recuperé el antebrazo y la palma a ambos lados de Zumian, suavicé costuras de 16 modelos y conservé las sandalias de Tengu. En fiesta-anim.js ajusté el saludo a la distancia y la altura del compañero. En fiesta-resultados.js cada pareja tiene recorridos de brazo propios. Las 136 combinaciones de los 17 modelos articulados comparten profundidad, incluidas las 16 de Zumian. En 45 combinaciones compatibles hay abrazo tras la palmada.

Añadí tools/fiesta-manos462.js y reforcé tools/fiesta-palmas456.js. En 35 628 975 muestras, los excesos de tensión bajaron de 22 027 a 3 125. [Capturas y método](docs/revision/fiesta-manos462/README.md). Para Claude queda comprobar en iPad e iPhone físicos la carga inicial, los contactos con accesorios y los pliegues que persisten en los saltos de Monje y el kimono de Geisha.

## 2026-12-29 · [PR #973](https://github.com/bregmar/Kotodama/pull/973) · Fiesta · Sustituir preguntas por pulsos cooperativos y aclarar los dados

El guardián se vence al pulsar juntos. Los faroles premian la puntería. Tanabata se decide en una elección y la tienda ayuda a quien va detrás en sellos. El dado múltiple enseña su procedencia. El bucle descarta intervalos negativos. El origen desaparece al lanzar y queda fuera del guardado.

60 encuentros y 18 recorridos con pausa, doble toque, salida y reparto. Capturas Chromium en dos formatos con una y cuatro personas simuladas. Prueba de reserva, CPU, compra y cancelación con inventario intacto. [Capturas antes y después](docs/revision/fiesta-feria463/README.md).

Para Claude queda integrar con los PR #970 a #975 y validar la partida de Kinkaku-ji con medición. Verificar la sincronía del pulso con cuatro mandos físicos y la legibilidad del dado en teléfono.

## 2026-12-29 · [PR #966](https://github.com/bregmar/Kotodama/pull/966) · Fiesta · Conversaciones en el tablero y voces de presentación

Los 18 personajes se contestan al coincidir según la relación entre ambos. La voz sigue la entonación propia del personaje y el momento de la partida. Tanuki acompaña la puntuación del texto. El zorro y las fichas conservan interjecciones incluso sin conexión. Tienda, premio y ronda se ceden la palabra y la caché de ronda guarda hasta tres anuncios.

Se probaron 288 conversaciones con latencia simulada y 113 mezclas estéreo en Chromium. Para Claude queda revisar la sincronía y el volumen con música en iPad e iPhone físicos, especialmente con Bluetooth tras reanudar. [Muestras y pruebas](docs/revision/fiesta-matices462/README.md)

## 2026-12-29 · [PR #974](https://github.com/bregmar/Kotodama/pull/974) · Fiesta · Diálogo de gestos, voces de racha y guías de temporada

Las parejas se buscan con la mirada después de la palmada. El podio responde por turnos. Se distingue una remontada de un tropiezo. Una victoria perfecta en equipo da acceso al obi local. Las guías animadas explican impulso, hielo, arce y aire.

108 mediciones de muñeca, voces en dos idiomas, 19 anatomías del taller, 74 guiones y 13 320 fotogramas de demostración. Las voces de racha y los premios reciben datos adicionales de las ramas de gestos y feria. [Capturas antes y después](docs/revision/fiesta-gala463/README.md).

Para Claude queda integrar con los PR #970 a #975 y validar la partida de Kinkaku-ji con medición. Escuchar el equilibrio con el público en iPad y revisar la ceremonia final con sonido.

## 2026-12-29 · [PR #965](https://github.com/bregmar/Kotodama/pull/965) · Fiesta · Repeticiones en los 35 Arcade

Integré una jugada real seleccionada por puntos, acciones y posición en la partida, con encuadre por cartucho y omisión en la mesa y en el teléfono invitado. La tira conserva 16 cuadros nativos. Probé las 87 distribuciones con y sin cámara y comparé puntos, posiciones, resultados y azar. Hay 12 imágenes y el detalle de las pruebas en docs/revision/fiesta-arcade462.

Para Claude quedan las pruebas físicas con Safari, invitados y mandos Bluetooth y el ritmo percibido durante una partida larga. Sin cambios de versión.

## 2026-12-29 · [PR #975](https://github.com/bregmar/Kotodama/pull/975) · Fiesta · Primeros planos durante la acción en minijuegos y Arcade

El marcador destaca la reacción de la persona que juega y la coordina con el modelo. Hay réplicas según personaje, racha y rivalidad. En Arcade, el gesto de alivio cede al aviso de la pelota que regresa. En tablero, gestos de turno, dado, premios, pérdidas y sellos duran de 2,08 a 2,72 s. Se recupera el contador de sellos oculto por el CSS de portada. Se verificaron 108 casos de señales y las capturas de Kinkaku-ji a dos tamaños.

Señales de 83 minijuegos en 253 plazas simuladas. En Arcade, 35 juegos en 87 distribuciones. Capturas de Impulso y Shuriken en Chromium con ahorro. [Capturas antes y después](docs/revision/fiesta-gestos463/README.md).

Para Claude queda integrar con los PR #970 a #975 y validar la partida de Kinkaku-ji con medición. Comprobar los gestos en una partida larga y la legibilidad a distancia en pantallas estrechas.

## 2026-12-29 · [PR #964](https://github.com/bregmar/Kotodama/pull/964) · Publicación de Fiesta 2.55 (v459)

Integré los PR #957 a #963 con 52 capturas y tres muestras de audio. Actualicé sw.js y version.json para publicar. [Comparativa de las tres versiones](docs/revision/fiesta-entrega461/Informe-Fiesta.pdf).

Pasaron los 185 programas de prueba de Fiesta. La simulación de lógica terminó 320 partidas de 25 rondas con 800 reanudaciones en los diez tableros. En Chromium, Kinkaku-ji completó 100 turnos, 37 minijuegos, 25 guardados previos al minijuego y 25 pausas sin errores registrados. La partida usó reloj acelerado, gráficos simplificados, sonido y entradas simuladas de mando y tacto. Se omitió la ceremonia. Al salir quedaron cero geometrías y texturas de ese ensayo. Por separado se verificaron los gráficos y la vuelta del podio. La actualización desde v458 conservó la ronda 16, los 18 retratos y las locuciones de prueba en español e inglés. Arranque sin red en cuatro tamaños.

Para Claude queda contrastar los cierres y la jugabilidad en iPad e iPhone físicos. Activar la medición en Pausa → Estabilidad antes de nuevas partidas de 25 rondas, comparar por dispositivo y versión y probar Kinkaku-ji y Shibuya con altavoces, mando y tacto. Las simulaciones no miden la tasa de finalización en iOS.

## 2026-12-29 · [PR #976](https://github.com/bregmar/Kotodama/pull/976) · Fiesta · El zorro deposita el botín al volver a su guarida

- El furoshiki acompaña el viaje. La cámara sigue la última carrera, el zorro desata el botín y la joya responde al depósito. Se conserva el importe del robo.
- 44 robos en diez tableros, 5.923 fotogramas, 144 repartos y ninguna actualización retenida. Capturas WebGL a dos tamaños. Capturas en `docs/revision/fiesta-zorro463/`.
- Para Claude queda pendiente lo siguiente. Escuchar el depósito en iOS y revisar la guarida con la cámara reducida. Sin cambiar versión ni caché.

## 2026-12-29 · [PR #963](https://github.com/bregmar/Kotodama/pull/963) · Fiesta · Luz propia de los diez barrios, felpa y apoyo de las patas

Los modelos reciben el rebote de luz de cada escenario. El pelo recoge luz en sus puntas y la tela en las costuras. Ajusté la sombra de cada pie para que se funda al levantarlo. Se conservan la misma cantidad de luces y las muestras de textura.

Para Claude queda revisar el movimiento del pelaje en Safari físico con calidad adaptativa y la iluminación nocturna de Shibuya. [Pruebas y capturas](docs/revision/fiesta-seda461/README.md)

## 2026-12-29 · [PR #977](https://github.com/bregmar/Kotodama/pull/977) · Fiesta · Una tortuga de jade para el dado lento

- Escudos de jade en el caparazón, cojín para el dado, ojos móviles y pasos diagonales coordinados. Se conserva el resultado de la tirada.
- 25 ciclos, 549 fotogramas y los seis resultados a distintas cadencias. Se redujeron de 17 a 13 las mallas del modelo. Capturas en `docs/revision/fiesta-tortuga463/`.
- Para Claude queda pendiente lo siguiente. Comprobar tacto, sombras y lectura de las caras del dado en Safari. Sin cambiar versión ni caché.

## 2026-12-29 · [PR #962](https://github.com/bregmar/Kotodama/pull/962) · Fiesta · Tengu, parejas, rivalidades y desenlaces

Ajusté el bajo, la articulación de las alas y el saludo de Tengu. Las mismas 205.380 muestras pasan de 13 estiramientos a cero. En 13.559.700 mediciones de aristas únicas pasaron de 733 a cero y en las 3.389.925 del modo de victoria, de 30.620 a cero. La prueba de muñecas mantiene el límite anterior. Los dedos siguen el hueso de la mano.

En fiesta-resultados.js y caras.js las parejas se reconocen, levantan la mano libre y se abrazan cuando su anatomía lo permite. La insignia de los rivales florece por cruces. El retrato distingue victoria, segundo puesto, derrota, empate y primera victoria tras varias derrotas. Las pruebas de 19 perfiles, la documentación y las comparativas con 2.54 están en tools y docs/revision/fiesta-gesto461.

Para Claude queda validar las celebraciones, los accesorios y la duración percibida en iPhone y iPad físicos, también con el movimiento reducido y al interrumpir la toma con Seguir. No cambié la versión ni la caché.

## 2026-12-29 · [PR #978](https://github.com/bregmar/Kotodama/pull/978) · Fiesta · El dragón del espejo cobra vida con el modelo de Ryū

- El guardián del lago usa el modelo articulado de Ryū con su textura y sus ojos. Unas ondas acompañan el gesto. Se liberan los recursos temporales respetando los compartidos con el tablero. Las capturas del encuentro incluyen los pulsos de #973.
- 25 ciclos y los diez escenarios del despertar. Capturas WebGL del encuentro y el saludo, con respaldo si falta el modelo. Capturas en `docs/revision/fiesta-espejo463/`.
- Para Claude queda pendiente lo siguiente. Comprobar la entrada del modelo en frío y la ceremonia en iPad. Sin cambiar versión ni caché.

## 2026-12-29 · [PR #961](https://github.com/bregmar/Kotodama/pull/961) · Fiesta · Ritmo familiar, marcadores y segunda cámara

Añadí el ritmo suave opcional al acceso a los 83 juegos de Fiesta y al salón de 35 Arcade. Completé las fichas, mostré los niveles rivales y la variación de puntos en Arcade. La ayuda de perfil cuida la CPU aliada. Tres duelos muy ajustados pueden mostrar un contraplano con las trayectorias reales. En móvil la tira de vídeo queda limitada a 65 536 píxeles por cuadro.

Comprobé el acceso y el restablecimiento en 83 juegos, dos pasadas por 87 distribuciones de Arcade, ocho encuadres 3D y muestras aceleradas en Chromium. Hay 14 capturas en docs/revision/fiesta-juegos461. Para Claude queda comparar con familias la comprensión y la dificultad, y verificar en Safari con iPhone e iPad, sonido, tacto y mandos. No se cambia la versión.

## 2026-12-29 · [PR #979](https://github.com/bregmar/Kotodama/pull/979) · Fiesta · El lago del Pabellón Dorado y las tres carpas ocultas

- Tres carpas compartidas entre casillas azules abren el reflejo de Kinkaku-ji. La cámara se invierte sobre el lago y el tablero se juega desde el otro lado. Hasta cinco rondas dobles de dados, azules y rojas, sin multiplicar los precios ni los objetos. El estado se guarda. Se apoya en #972.
- 2.700 partidas simuladas a diez rondas. Se reunieron las tres carpas en 2.699 y hubo cinco rondas completas de espejo en 2.605. En WebGL, vuelta del encuadre a cero y retirada de la capa al salir. Capturas en `docs/revision/fiesta-lago463/`.
- Para Claude queda pendiente lo siguiente. Probar la transición y los cruces en orientación invertida con el iPad físico. Integrar con #972. Sin cambiar versión ni caché.

## 2026-12-29 · [PR #960](https://github.com/bregmar/Kotodama/pull/960) · Fiesta · Risas, asombro, protestas y respuesta del público

Los 18 personajes alternan tomas del guion en español e inglés con respuestas sintetizadas para cada voz. Tanuki distingue preguntas y exclamaciones. El zorro varía sus escapadas. La grada acompaña remontadas, récords y descubrimientos, comparte las palmas del premio y cede volumen al diálogo.

Se probaron 216 combinaciones en Chromium, 288 jugadas y 25 series de ovaciones sin aumentar el número de muestras. Capturas y tres audios en docs/revision/fiesta-voces461. Queda probar la mezcla con música y auriculares Bluetooth en Safari físico durante 25 rondas.

## 2026-12-29 · [PR #980](https://github.com/bregmar/Kotodama/pull/980) · Fiesta · Una ruta de catorce pasos sobre el Fuji a lomos de Sora

- El portal compartido ofrece subir al pasar. Cada jugador conserva sus avances de una ronda a otra. Al cerrarse la entrada, los pasajeros siguen su viaje hasta el altar. Hay objetos, fichas y una oferta de goshuin. Una cortina de nubes enlaza las vistas sin invertir el horizonte. Se apoya en #972.
- 504 circuitos, 7.120 pasos y 126 pasajes. Prueba en Chromium con dado y compra táctil en las nubes, cambios de turno y retorno al tablero. Capturas en `docs/revision/fiesta-sora463/`.
- Para Claude queda pendiente lo siguiente. Probar una partida compartida de principio a fin en iPad con los mandos. Integrar con #972. Sin cambiar versión ni caché.

## 2026-12-29 · [PR #959](https://github.com/bregmar/Kotodama/pull/959) · Fiesta · El barrio celebra las hazañas de la mesa

Los diez barrios responden con una figura propia y los vecinos se giran hacia el protagonista. Una remontada tiene prioridad sobre la marca de la mesa. Un descubrimiento o un sello puede provocar un saludo breve.

Queda para Claude validar la mezcla en altavoces de iPad al regresar de un minijuego. El ensayo de 250 regresos comprueba el lote único y la cola de avisos. [Pruebas y capturas](docs/revision/fiesta-ambiente461/README.md)

## 2026-12-29 · [PR #981](https://github.com/bregmar/Kotodama/pull/981) · Fiesta · El jardín de plata de Ginkaku-ji

- La primera compra en el templo apaga el color. Cada zona recuperada suma una vez y los cruces anuncian cuántas quedan por cada camino. Al completar 15 de 23, dos oleadas tiñen el resto sin regalar puntos. Quien lidera recibe un goshuin, también al acabar una partida con el último jardín incompleto. Si empatan con puntos se premia a cada líder. La siguiente compra en el templo abre un ciclo nuevo.
- 120 partidas de lógica de 25 rondas, 386 jardines y 1.080 reanudaciones. 50 ciclos de efectos, restauración, modo de ahorro y movimiento reducido. Capturas con Chromium WebGL. Capturas en `docs/revision/fiesta-color463/`.
- Para Claude queda pendiente lo siguiente. Verificar la mezcla de color en Safari con cuatro jugadores y ajustar la meta si los recorridos familiares son muy cortos. Sin cambiar versión ni caché.

## 2026-12-29 · [PR #958](https://github.com/bregmar/Kotodama/pull/958) · Fiesta · Soltar filtros, sombras y repetición al suspender la partida

En móvil se liberan los destinos de posproceso, las sombras regenerables y el vídeo efímero de la jugada antes de suspender una partida local. La escena de Chromium pasó de diez texturas en pausa a dos y volvió a diez cada vez durante 25 ciclos.

Para Claude queda repetir en un dispositivo físico con el tablero completo. [Pruebas y capturas](docs/revision/fiesta-seguro461/README.md)

## 2026-12-29 · [PR #982](https://github.com/bregmar/Kotodama/pull/982) · Fiesta · Que cobre el último sello en lugar del zorro

- El sello reemplaza al anterior, retira su figura y su animación y bloquea el robo del zorro incluso al caer el dueño o alguien sin dinero. En un peaje se transfiere la tarifa al propietario al pasar, una sola vez. En las casillas de zorro sin peaje se pagan hasta 10 fichas al caer. El dueño pasa gratis. Los ocupantes dejan libre el espacio durante el golpe y reaparecen con su visibilidad original.
- 60 estampados y 240 fases sin invadir a los ocupantes. Se probaron propiedad sucesiva, cartera vacía o insuficiente, mapa de costes y cierre interrumpido. La escena real del Templo de Oro se comprobó con dos fichas en la misma casilla. Capturas en `docs/revision/fiesta-hanko463/`.
- Para Claude queda pendiente lo siguiente. Probar en iOS la selección de un sello rival con los mandos. El precio del cartel sustituye a las 10 fichas al entrar por el peaje. Sin cambiar versión ni caché.

## 2026-12-29 · [PR #957](https://github.com/bregmar/Kotodama/pull/957) · Fiesta · El álbum de Tanuki y las rachas de la partida

Tanuki destaca en el álbum la jugada ajustada, la remontada y la anécdota del grupo. La racha conserva el orden de las plazas al cambiar de pareja o reanudar. Revisé la navegación táctil en cuatro vistas y el tratamiento de empates, Arcade y partidas sin grabaciones.

Para Claude queda comprobar en iPad el mando y los casos sin conexión. [Pruebas y capturas](docs/revision/fiesta-recuerdos461/README.md)

## 2026-12-29 · [PR #956](https://github.com/bregmar/Kotodama/pull/956) · Publicación de Fiesta 2.54 (v458)

Integré #950, #951, #952, #953, #954 y #955. Actualicé version.json y sw.js para publicar. Los retratos reaccionan en 83 minijuegos convencionales y 35 Arcade. Hay nuevas respuestas de voz, cambios en los diez paisajes y en la actuación de los personajes, menos recursos simultáneos en el podio móvil y medición local opcional en Pausa → Estabilidad. Hay 50 capturas y tres muestras de audio en docs/revision. La portada del RPG queda fuera.

Pasaron los 178 programas de prueba de Fiesta tras corregir la simulación de una compra con descuento. La prueba de lógica completó 320 partidas de 25 rondas en diez tableros con 800 reanudaciones. En Chromium, Kinkaku-ji completó 100 turnos y 45 minijuegos con sonido y entradas simuladas de mando y tacto, en modo acelerado con dibujo simplificado y sin ceremonia. Al actualizar desde 2.53 se conservó la partida de la ronda 16 y se comprobaron sin conexión 53 archivos de código, 18 retratos y el audio en dos idiomas. También se verificó el inicio en cuatro tamaños de pantalla.

Repetí la medición de tools/fiesta-sandalias460.js con el código completo de cada versión, dejando continuar las mediciones cuando las anteriores no cumplen los umbrales. De 205.380 muestras de la malla de Tengu hubo 195 estiramientos en 2.52, 195 en 2.53 y 13 en 2.54. Es una comparación entre versiones completas. La comparación aislada de la corrección de piernas en #954 mantiene el gesto fijo.

Para Claude queda medir en iPhone y iPad físicos con sonido, mando y tacto, empezando por Kinkaku-ji y Shibuya. Separar las salidas voluntarias de los cierres y revisar las 13 muestras de tensión restantes de Tengu. Las simulaciones no acreditan una tasa de estabilidad de iOS.

## 2026-12-29 · [PR #955](https://github.com/bregmar/Kotodama/pull/955) · Fiesta · Medición de partidas largas desde la pausa

Añadí un registro opcional en Pausa → Estabilidad. Conserva los últimos 32 intentos en el dispositivo y separa las reanudaciones y las salidas voluntarias. Pasaron las pruebas de cálculo, almacenamiento, mando simulado, tacto, pérdida de imagen y recuperación.

Para Claude queda medir las partidas físicas de 25 rondas en Kinkaku-ji y otros tableros con audio, mando y tacto. El porcentaje de finalización se calcula por versión y duración. Una sesión sin final registrado no identifica la causa de la interrupción.

## 2026-12-29 · [PR #949](https://github.com/bregmar/Kotodama/pull/949) · Publicación de Fiesta 2.53 (v457)

Integré los PR #939 a #948 con 87 capturas en docs/revision. Ajusté version.json y sw.js como responsable de la publicación. Quedan fuera los cambios de la portada del RPG. En Fiesta se limpian los recursos al cambiar de escena, se refuerza la expresión y el contacto en el podio, se acercan los retratos de los seis minijuegos y los 35 de Arcade, se ajustan las ventanas de ¡Fuera, Oni! y se añaden los encuentros en 3D del dragón y las mascotas.

Pasaron los 171 programas de prueba de Fiesta después de actualizar la prueba de la ventana del Oni y repetir los controles afectados. En Chromium se actualizó desde 2.52 manteniendo la ronda 16 de Kinkaku-ji y se comprobó el arranque sin conexión en cuatro tamaños, 28 archivos de programa, los 18 retratos almacenados y audio en español e inglés. Las dos partidas aceleradas de 25 rondas y la prueba separada de liberación de recursos se detallan en #939.

Para Claude y la siguiente revisión quedan las partidas completas con sonido, mando y tacto en iPad y iPhone físicos. Vigilar memoria tras cada minijuego y al volver del podio, en especial en Kinkaku-ji. No dar por resueltos los cierres en iOS basándose en las simulaciones.

## 2026-12-29 · [PR #953](https://github.com/bregmar/Kotodama/pull/953) · Fiesta · Compartir WebGL al volver del minijuego y aislar las partidas

El podio y los duelos en móvil usan el contexto del tablero. Al abandonar la partida, las esperas del turno y del recorrido comprueban la sesión antes de seguir. Verifiqué 25 ciclos WebGL, 24 salidas, 320 partidas simuladas de 25 rondas y 800 reanudaciones. Quedan sesiones completas en iOS físico con audio, mando y tacto.

[Pruebas y comparaciones](docs/revision/fiesta-memoria460/README.md)

## 2026-12-29 · [PR #939](https://github.com/bregmar/Kotodama/pull/939) · Fiesta · Retirar los recursos del tablero antes de abrir el podio

Liberé objetos temporales del tablero, las escenas pendientes al abrir el podio y los destinos de imagen sin uso en pantalla dividida. En 25 transiciones de WebGL la prueba pasó de 25 texturas residuales a cero. Dos recorridos acelerados llegaron al final de Kinkaku-ji con 100 turnos cada uno. La repetición con la interfaz visible registró 1 527 entradas de mando y 1 642 táctiles simuladas, 15 pausas por desconexión y sonido en las 25 rondas. Esta prueba de lógica omite el dibujo 3D continuo.

Pendiente comprobar 25 rondas de Kinkaku-ji con sonido, mando y tacto en iPhone y iPad reales. Este ensayo no mide memoria física ni confirma la causa del cierre comunicado.

## 2026-12-29 · [PR #938](https://github.com/bregmar/Kotodama/pull/938) · Publicación de Fiesta 2.52 (v456)

Integré los PR #924 a #937 y sincronicé la versión en sw.js y version.json. Se suman El jardín de los ecos, tres expediciones de minería, cinco encuentros de tablero, los controles de invitados en Arcade y el álbum. La orientación común permite jugar al Daruma sin invertir la vista ni el trazo. Las 103 capturas y dos muestras de voz están en docs/revision, con los cambios y pruebas por rama en este registro.

Pasaron las 161 comprobaciones de Fiesta. Verifiqué en Chromium el cambio de v455 a v456 conservando un dato local de prueba y la caché multimedia. Sin red se leyeron los 58 archivos modificados de código y estilos, se decodificaron dos voces y se abrió la aplicación en cuatro tamaños con 83 modalidades regulares y 35 de Arcade. La prueba de flujo de Kinkaku-ji se detalla en #932.

Queda probar en iPad y iPhone físicos las 25 rondas con renderizado 3D, sonido, tacto y mandos, la transmisión a invitados por la red familiar y la dificultad de los nuevos retos con niños. Se mantiene la portada actual del RPG.

## 2026-12-29 · [PR #951](https://github.com/bregmar/Kotodama/pull/951) · Fiesta · Regresar al paisaje de cada tablero

Pinté diez horizontes en la textura ya compartida por el cielo y el agua. El regreso de los minijuegos de grupo y equipo muestra el escenario y la próxima ronda sin añadir esperas. Probé los diez lienzos y cuatro tamaños de pantalla en Chromium. Queda comprobar el fundido en Safari con la cámara de cada recorrido.

[Pruebas y comparaciones](docs/revision/fiesta-paisaje460/README.md)

## 2026-12-29 · [PR #940](https://github.com/bregmar/Kotodama/pull/940) · Fiesta · Escenarios, señales y efectos propios para los 35 juegos Arcade

Revisé individualmente los 35 juegos del salón, con avisos, escenarios y efectos específicos. Ajusté la feria y el límite de velocidad en la regata. Dejé un inventario de los cambios y 18 capturas en docs/revision/fiesta-arcade458.

Pendiente contrastar dificultad con familias y comprobar la fluidez en iPad con mandos e invitados.

## 2026-12-29 · PR #952 · Fiesta · Reacciones durante los minijuegos

Integré retratos que reaccionan a las jugadas en las 77 modalidades que faltaban. Las seis que tenían su propio marcador lo conservan. En los 35 Arcade amplié la duración de los gestos e incorporé un salto y una negación suave. Solo las jugadas humanas pueden solicitar la nueva voz breve. Las señales se retiran al salir del juego.

Verifiqué los 83 registros convencionales con 229 plazas en el sistema nuevo, los 35 Arcade en 87 combinaciones y partidas de muestra en Chromium. Capturas y alcance en docs/revision/fiesta-graderia460. Para Claude quedan la matriz completa en navegador y la prueba en iPhone e iPad físicos con mando, tacto y sonido. No se cambia la versión.

## 2026-12-29 · [PR #930](https://github.com/bregmar/Kotodama/pull/930) · Fiesta · Jugar en Shibuya Arcade desde el teléfono invitado

Activé la selección y los controles de Arcade para invitados, el cambio de lienzo del vídeo y la liberación automática al perder la señal. Verifiqué los 32 cartuchos y dos páginas enlazadas localmente.

Queda probar WebRTC en la red familiar, reconexión física y Safari.

## 2026-12-29 · [PR #954](https://github.com/bregmar/Kotodama/pull/954) · Fiesta · Gestos del reparto y reacciones entre vecinos

Añadí una respuesta individual para los 18 jugadores al cobrar, perder fichas, comprar y recibir sellos. La espera recuerda las parejas y los duelos. Tanuki anticipa el recorrido con la mirada y Hakuryū acompaña a otros con los bigotes. Corregí el apoyo de Tengu, probé el cierre bilateral a 30, 60 y 120 Hz y comparé dos parejas con la versión 2.53 en Chromium.

Pendiente revisar en una partida larga con sonido en iPhone y iPad físicos. En Tengu quedan estiramientos localizados durante el puñetazo, el salto y la caída.

## 2026-12-29 · [PR #941](https://github.com/bregmar/Kotodama/pull/941) · Fiesta · Guiños completos y expresiones que acompañan a la voz

Revisé las expresiones de los 17 perfiles, el parpadeo y la reacción a la voz de Tanuki y Hakuryū. Probé tres frecuencias de actualización y el ajuste de movimiento reducido. Tengu tiene una expresión asimétrica de consternación al perder y Fénix conserva su mirada simétrica. Ajusté la cobertura del párpado para que no asome el blanco del ojo junto a la sien.

Pendiente validar en Safari físico los primeros planos durante una partida y escuchar el diálogo con altavoz y auriculares.

## 2026-12-29 · [PR #923](https://github.com/bregmar/Kotodama/pull/923) · Publicación de Fiesta 2.51 (v455)

Se integran #903 a #922 y se sincronizan sw.js y version.json. La revisión incluye 383 capturas, ocho muestras de audio y el vídeo del goshuin. Se conserva la portada actual del RPG. Los cambios y las comparativas de cada rama están en sus respectivas entradas y en docs/revision.

Pasaron 150 pruebas de Fiesta en la integración. El cambio desde v454 en Chromium conservó un dato local de prueba y la caché de medios. Se leyeron sin red los 60 ficheros de código y estilos modificados, se decodificaron dos audios y se comprobó el arranque en cuatro tamaños con 82 modalidades regulares y 32 de Arcade. En Kinkaku-ji terminaron 25 rondas aceleradas con 100 turnos y 32 minijuegos, con sonido y controles simulados. Esa simulación omite el dibujo de fotogramas.

Queda probar una partida de 25 rondas en iPhone e iPad con Safari y la app instalada, incluyendo mandos, tacto, pausa y reanudación. Una prueba anterior perdió la vista al salir de Carritos. Se repitió la ronda 13 correctamente, pero la causa de los cierres en iOS sigue sin confirmar.

## 2026-12-29 · [PR #942](https://github.com/bregmar/Kotodama/pull/942) · Fiesta · Volar con el Dragón de las tormentas y saltar entre las islas de las mascotas

Implementé el vuelo del dragón y los saltos en la isla con la ficha de la partida y el mismo renderizador. Conservé la alternativa 2D y probé tres formatos, una secuencia de premio y la retirada de escenas.

Pendiente jugar ambos relatos en Safari con iPhone, iPad y mando físicos.

## 2026-12-29 · [PR #902](https://github.com/bregmar/Kotodama/pull/902) · Publicación de Fiesta 2.50 (v454)

Se integran #894 a #901 y se actualizan sw.js y version.json. El recorrido de los cambios y las pruebas consta en las entradas de cada PR, con 198 imágenes y dos audios. No se modifica la portada del RPG.

Chromium instaló v454 desde v453 con 31 archivos de programa utilizables sin red, conservó el guardado de prueba y reprodujo intervalos de sonido sin conexión en ambos idiomas. Arranque comprobado en tres tamaños. La prueba acelerada de 25 rondas en Kinkaku-ji terminó con 100 turnos, 35 juegos y duelos, audio, mando y tacto simulados. Pendiente confirmar estabilidad y sonido reales en iPhone y iPad.

## 2026-12-29 · [PR #944](https://github.com/bregmar/Kotodama/pull/944) · Fiesta · Retratos que reaccionan a la jugada en los 35 juegos de Arcade

Añadí los retratos del marcador de Arcade, su anticipación de la pelota y sus reacciones a puntos, pérdidas y paradas. El encuadre acerca las caras un 27 % y deja asomar las orejas por arriba. Las reacciones al perder incluyen ojos muy abiertos, cejas de enfado, lágrimas y sudor según el personaje. Comparé 87 combinaciones de plazas con la simulación sin retratos y cuatro formatos de pantalla.

Pendiente validar legibilidad con una familia en Safari físico. Los retratos pertenecen a la pantalla de juego común.

## 2026-12-29 · [PR #911](https://github.com/bregmar/Kotodama/pull/911) · Fiesta · Cuatro ambientes musicales para tinta, píxeles, cielo y agua

Sonido de pincel y cuerda por colores, bajos y pulsos para Shibuya, flauta aérea y corrientes graves con burbujas en el pabellón. Las cuatro piezas son originales para el sintetizador del juego. Se atenúa la música anterior solo al activar el relevo y se devuelve al salir. Se respetan pausa, voces y silencio.

25 ciclos de cuatro ambientes, regreso al tema normal y pruebas de la mezcla. Se renderizaron seis muestras con Web Audio sin saturación en los fragmentos medidos. Falta valorar la mezcla durante una conversación en el altavoz del iPhone. Las muestras son aisladas.

## 2026-12-29 · [PR #945](https://github.com/bregmar/Kotodama/pull/945) · Fiesta · Cuatro formas de reaccionar a una derrota en los retratos 3D

Añadí cuatro reacciones alternas al perder en los retratos del podio de Fiesta. Comprobé 100 podios simulados sin repeticiones consecutivas y la recuperación de la pose a tres frecuencias.

Queda revisar la lectura de los gestos en la pantalla del iPhone y del iPad físicos.

## 2026-12-29 · [PR #893](https://github.com/bregmar/Kotodama/pull/893) · Publicación de Fiesta 2.49 (v453)

Integra los PR #885 a #892. Estabilidad, expresiones de diálogo, voces, encuentros y vestuario, finales, viajes, guardianes y saldos, 74 demostraciones y ajuste de seis variantes. Hay 179 capturas y muestras de antes y después. Se sincronizan sw.js y version.json.

Pasaron las 126 pruebas de Fiesta, 25 ciclos de escenas con WebGL y, en una prueba preliminar independiente, 100 turnos acelerados de Kinkaku-ji con audio y entradas simuladas. En Chromium se comprobó el cambio desde v452 con 32 archivos sin red, reproducción de audio en dos idiomas, datos locales de prueba, caché de medios y arranque en tres tamaños. Pendiente validar con familias en iPhone e iPad físicos con mando y tacto.

## 2026-12-29 · [PR #905](https://github.com/bregmar/Kotodama/pull/905) · Fiesta · Una travesía al amanecer y encargos variables en el tren nocturno

Sora deja un arco de luz que nace de la cola entre grullas y nubes. En el barrio de Mikan cambian los bordados y los pedidos de dulces. La galería de Kinkaku-ji tiene corrientes de burbujas y el mercado flotante dos hileras de faroles con reflejos.

Pasaron 127 recorridos y 10.234 cuadros de prueba. En Chromium se jugaron cuatro desvíos y se capturaron los nuevos planos en tres tamaños sin errores de página. Quedan por comprobar el coste de dibujo y la suavidad en Safari físico.

## 2026-12-29 · [PR #896](https://github.com/bregmar/Kotodama/pull/896) · Fiesta · Explicar el saldo y dar una última oportunidad de remontada

En partidas de 15 rondas o más, perder por dos sellos en la penúltima ronda permite recuperar una ocasión de comprar el pase si se ganó algún minijuego y aún no se usó el pase ni el enlace. Cuesta cuatro fichas, respeta la reserva y el dado gratuito sigue primero. El panel actualiza las protecciones activas.

Pruebas del pase, inventario y reserva. En Chromium, se comprobó el menú en tres formatos y el dado gratuito conservó las 55 fichas y el objeto de prueba. Pendiente medir cuántas familias eligen el pase o ahorran. Las simulaciones de economía son orientativas.

## 2026-12-29 · [PR #943](https://github.com/bregmar/Kotodama/pull/943) · Fiesta · Corregir las patas de Neko y afinar las posturas y el contacto en el podio

Recentré los apoyos de Neko, suavicé la espera y ajusté el contacto durante las celebraciones. En los 583 vértices de las dos plantas la influencia de la otra pata quedó a cero. Incluí las capturas y una comprobación sobre el modelo real.

Pendiente comparar en Safari físico los encuentros de distinta altura y las transiciones en movimiento.

## 2026-12-29 · [PR #937](https://github.com/bregmar/Kotodama/pull/937) · Fiesta · El jardín de los ecos, memoria de dos contra dos

Añadí El jardín de los ecos con ocho ilustraciones originales, mesas 3D, dos barajados, manos individuales y reacciones de acierto y fallo. Comprobé 2.250 partidas simuladas y una partida completa con entradas mixtas en Chromium.

Queda probar con cuatro personas en iPad y verificar la dificultad y las pistas con niños.

## 2026-12-29 · [PR #916](https://github.com/bregmar/Kotodama/pull/916) · Fiesta · Derribos con parábolas en el Patio de los faroles

Juego de puntería de tres lanzamientos por persona. Anticipa el viento con la trayectoria, derriba soportes y encadena caídas. Incluye demostración e instrucciones.

6903 tiros, 480 partidas simuladas y Chromium a dos, tres y cuatro plazas. Verificada la búsqueda en el catálogo. Falta la prueba familiar en dispositivo físico.

## 2026-12-28 · [PR #889](https://github.com/bregmar/Kotodama/pull/889) · Fiesta · Hacer útiles las fichas sobrantes de Nara y Shibuya

A tres rondas del final, una victoria previa permite comprar una tirada doble o triple sin recargo de entrega. El dado gratis sigue primero y la compra conserva la reserva del objetivo. La decisión muestra el rango de pasos y el saldo. Menú compacto para teléfonos en horizontal.

Pruebas de inventario, cancelación y reserva. En el modelo de herramientas, 500 partidas por mapa y duración, aceptando las ofertas y con las mismas semillas, el porcentaje de saldos finales de 40 o más en 25 rondas baja del 15,03 % al 13,30 % en el conjunto de los diez mapas. El simulador omite poderes y duelos. Se comparó el menú de Shibuya en tres tamaños. Queda medir en partidas humanas cuántos jugadores prefieren gastar, ahorrar o perseguir un sello.

## 2026-12-29 · [PR #929](https://github.com/bregmar/Kotodama/pull/929) · Fiesta · La silla de Sora y el podio de los diez tableros

- Ajusté la silla al lomo de Sora y vinculé la inclinación del pasajero. En la final, el resultado ocupa una cabecera compacta, el saludo se acerca al ganador y el dragón usa la simulación local del pedestal.
- Pasaron 320 trayectorias de cámara, 64 uniones de la tela, 40 cierres de los diez escenarios y 127 viajes. Las [comparativas en Chromium](docs/revision/fiesta-camaras457/README.md) incluyen ambos sentidos de pantalla.
- Pendiente medir en Safari real el giro de la pantalla durante el saludo y la suavidad del vuelo. Sin cambios de premios, versión ni caché.

## 2026-12-29 · [PR #919](https://github.com/bregmar/Kotodama/pull/919) · Fiesta · Párpados, mejillas y pupilas según lo que ocurra en la partida

El personaje sigue la pérdida de una moneda y recupera el contacto visual. Cambian la atención, el brillo y el rubor para sellos, sorpresas, espectadores y espera. Se sincronizan con la fase de las orejas y colas de #909. Tanuki y Hakuryū usan su propio modelo.

Diecisiete perfiles, de los que quince articulan el iris y dos tienen los ojos cerrados, más los dos modelos especiales. Siete pruebas y seis pares de capturas en Chromium. Comprobada la mezcla con #909. Falta contrastar la respuesta de los nuevos gestos en iOS físico.

## 2026-12-28 · [PR #884](https://github.com/bregmar/Kotodama/pull/884) · Publicación de Kotodama 2.48 (v452) · Fiesta

Integra #877 a #883 con 123 capturas y una muestra de voz. Hay nuevas rutas y fiestas regionales, conversaciones y celebraciones en pareja, vestuario, materiales y comparsas, 74 minijuegos con edición especial, rivalidades, álbum y un modo ligero que se activa cuando la carga se mantiene alta entre rondas.

Pasaron las 120 pruebas de Fiesta y la actualización local desde v451. Se conservaron los datos de prueba y la caché multimedia. Se comprobaron sin conexión 57 archivos de código y estilos y el arranque en tres tamaños. Las 74 ediciones terminaron en Chromium. Dos simulaciones de Kinkaku-ji de 25 rondas y una prueba WebGL independiente de 25 ciclos llegaron al final. Queda reproducir o descartar los cierres en iPhone y iPad físicos, sobre todo al regresar de los minijuegos de las rondas 6 y 13, y comprobar la dificultad y los premios con familias.

## 2026-12-29 · [PR #936](https://github.com/bregmar/Kotodama/pull/936) · Fiesta · Cinco relatos de tablero y un sendero de memoria para las mascotas

Incorporé cinco encuentros jugables. Redibujé el dragón y la isla y sustituí la pareja evidente por un sendero de cuatro o cinco tesoros. La mascota gana una cinta de recuerdo. Comprobé atajos tras repartir las casillas especiales, restauración y pruebas de memoria.

Pendiente probar el tiempo de memorización con niños y los encuentros en Safari con mandos físicos.

## 2026-12-29 · [PR #909](https://github.com/bregmar/Kotodama/pull/909) · Fiesta · Manos, miradas y voces para aliados que vuelven a competir

Las respuestas entre personajes reflejan su historial de alianzas y rivalidades. Se ajustan las muñecas y los pliegues por anatomía, las miradas al contacto y la celebración en cadena. La galería incluye muestras de audio originales.

Se probaron los gestos y la recuperación de la escena tras un fallo de dibujo. El banco de voz cubre 936 combinaciones para 18 personajes en español e inglés. Queda validar en un iPad los contactos más rápidos y escuchar la mezcla en altavoces reales.

## 2026-12-29 · [PR #900](https://github.com/bregmar/Kotodama/pull/900) · Fiesta · Recuperar la tarima, animar diez finales y controlar la película

El suelo de madera y la cortina recuperan su textura en penumbra. Se corrigió la altura del coro y cada uno de los diez barrios dibuja otra figura de luz con partículas instanciadas. La rivalidad descubre dos medallones al resolver el duelo. Se puede pausar la película, regresar a otra escena y repetir desde el inicio.

Comparación WebGL de los diez cierres en la misma posición de cámara. Pruebas del álbum familiar, los coros, recuerdos de pareja y montaje de las escenas. Pendiente revisar los encuadres con el televisor y probar la navegación con un mando físico.

## 2026-12-29 · [PR #928](https://github.com/bregmar/Kotodama/pull/928) · Fiesta · Rostro, manos y acentos de voz

Buda ya reacciona con la cara y Tengu, Grulla, Kappa, Fénix e Inoshishi articulan sus picos y hocicos. Quince miradas reciben guiños y cejas independientes. La mano libre acompaña las sílabas, los pies se relevan de forma progresiva y Hakuryū acusa el énfasis en la cabeza y los bigotes. Dos entonaciones de las interjecciones de 18 personajes, 20 sílabas propias de Tanuki y sincronía de su bienvenida con el sonido de salida. Sin cambiar las grabaciones ni añadir música.

Se midieron seis mandíbulas sobre los modelos, 31.066 aristas de las manos, 102 articulaciones y los 40 eslabones de Hakuryū. Pasaron 936 gestos de voz, 19 pruebas de sincronización y 126 recorridos en pendiente. Hay muestras de audio y capturas en `docs/revision/fiesta-interpretes457`. Queda escuchar la mezcla y comprobar encuadres, tacto, mandos y rendimiento de sesiones largas en Safari y la app instalada en iPhone e iPad físicos.

## 2026-12-29 · [PR #913](https://github.com/bregmar/Kotodama/pull/913) · Fiesta · Carpas al viento, una carrera de colina en colina

Añade una carrera de dos a cuatro participantes con cometas japonesas. Un botón controla el impulso de bajada y el despegue. Once colinas, cadenas de aterrizajes, demostración y marcador propio.

120 carreras CPU, máximo de 34 s, comprobaciones en Chromium y 17 imágenes de revisión. Pendiente validar la respuesta con mandos físicos.

## 2026-12-28 · [PR #887](https://github.com/bregmar/Kotodama/pull/887) · Fiesta · Una despedida musical y una coreografía para cada tablero

Diez motivos musicales originales con el sintetizador del juego, formaciones de ocho vecinos, órbitas y gestos según el tablero. El grupo responde al campeón durante la toma y se respeta el volumen desactivado. Ajustes de fibra, rebote de la luz sobre los pliegues y espuma de la orilla sin luces ni muestras de textura nuevas.

La prueba fiesta-coros comprueba diez melodías y formaciones, límites y silencio. Se compararon en Chromium WebGL las diez llegadas con la misma cámara y los focos atenuados para ver a los habitantes. Los retratos de cuatro modelos usan la misma cámara y luz en dos tamaños. No se cambió el paquete de Three. Falta contrastar el color de la orilla y el ritmo de cámara con la familia en Safari físico. kFzGala en 0 conserva el recorrido y sonido general. La comparsa se puede desactivar por separado.

## 2026-12-28 · [PR #879](https://github.com/bregmar/Kotodama/pull/879) · Fiesta · Comparsas de los diez tableros y luz de los materiales

Ocho habitantes y doce adornos en dos lotes acompañan al anfitrión local en cada final. El entorno se refleja en la seda, el pelo y el metal. Las sombras de contacto se suavizan hacia el borde. Revisión de las diez entradas al podio en WebGL y de materiales en retratos con los mismos modelos y luz. Pendiente de validación. Revisar transiciones con cuatro jugadores y brillo de las telas en pantalla física.

## 2026-12-28 · [PR #876](https://github.com/bregmar/Kotodama/pull/876) · Publicación de Kotodama 2.47 (v451) · Fiesta

Integra #869 a #875 con 118 capturas y una muestra de voz. Incluye los tres viajes secretos, los encuentros de Goro, Tanabata y Kogane, la indumentaria, las reacciones de los personajes, cuatro variantes de minijuegos, las opciones de remontada, la luz y los finales de los diez tableros. Se liberan recursos antes del podio en móviles y se guarda el progreso después de los premios. La portada del RPG queda fuera de esta entrega.

Pasaron las 115 pruebas de Fiesta y la actualización local desde v450 con los 31 archivos de código y estilos sin conexión, una entrada de prueba en la caché multimedia, datos locales y arranque en tres tamaños. Kinkaku-ji completó 25 rondas, 100 turnos y 43 minijuegos con sonido y entradas simuladas en Chromium con reloj acelerado y sin dibujo continuo. Pendiente reproducir los cierres tras un minijuego de las rondas 6 y 13 en iOS físico, medir memoria y fluidez, contrastar el balance con familias y probar las combinaciones de prendas y celebraciones en Safari.

## 2026-12-29 · [PR #907](https://github.com/bregmar/Kotodama/pull/907) · Fiesta · Shibuya se convierte en una ciudad de píxeles por unas rondas

El mismo trazado de 66 casillas se convierte en ciudad nocturna. El reparto tiene sprites específicos, hay un calendario que evita la tinta y un salón para los minijuegos del PR #906. Se conservan las posiciones, premios y objetos. Con un invitado desde otro dispositivo se mantienen las pruebas tradicionales.

Se ensayó en Chromium con el catálogo unido, mando simulado y tacto. Se comprobaron 32 fichas, 12 desmontajes, guardados anteriores y una victoria por parejas. El test de Node cubre el calendario y los premios. Para probar el salón integrar #906 antes de esta rama. Pendiente comprobar iOS físico.

## 2026-12-29 · [PR #898](https://github.com/bregmar/Kotodama/pull/898) · Fiesta · Liberar los controles y proteger la transición al podio

Se reemplazaron los escuchadores de tamaño retenidos por cada caja de controles por uno compartido. La escena recuerda una ralentización sostenida y activa el modo ligero antes del podio cuando corresponde. La pausa indica la ronda y el motivo del ajuste.

Prueba de 100 ciclos de controles, tres tamaños de pausa en Chromium y comprobación de que el modo ligero se conserva al guardar. Al salir quedaron cero geometrías y texturas registradas por Three.js. Pendiente reproducir una partida larga en iPhone y iPad físicos con sonido, mando y tacto. Los contadores de WebGL no miden toda la memoria del proceso.

## 2026-12-29 · [PR #932](https://github.com/bregmar/Kotodama/pull/932) · Fiesta · Proteger la pausa y detectar tirones prolongados

Protegí la confirmación de salida frente a entradas retenidas y añadí la detección de tirones prolongados. Probé la pausa en Chromium y la cadencia en Node. En una integración de prueba completé 25 rondas aceleradas de Kinkaku-ji, 100 turnos, 35 minijuegos y la ceremonia final con audio activo, mando y tacto simulados. No hubo errores registrados. Esta prueba de flujo omitió el dibujo WebGL, así que no mide el consumo de memoria gráfica ni la fluidez del iPad.

Pendiente reproducir el cierre de iOS en una partida completa con mando, tacto y audio. Esta protección no acredita que se haya eliminado su causa.

## 2026-12-29 · [PR #920](https://github.com/bregmar/Kotodama/pull/920) · Fiesta · Goshuin en menos de tres segundos y once improntas de viaje

La ceremonia abre el libro, un pincel de bambú traza un círculo de tinta y el sello de madera deja la impronta del destino. Se retiran la mano, el antebrazo y la larga secuencia anterior. Hay diez diseños propios y otro para Miyajima. Se puede saltar sin duplicar el premio.

En Chromium se comprobaron cuatro tamaños de pantalla, 25 compras con cinco saltos y una compra adicional sin cinemáticas. La animación dura 2,68 s la primera vez, 2,12 s en las siguientes y 1,48 s para la CPU. Se verificaron también los 15 recorridos de Miyajima. Pendiente comprobar el gesto, el sonido y el mando en Safari físico.

## 2026-12-28 · [PR #885](https://github.com/bregmar/Kotodama/pull/885) · Fiesta · Aligerar la partida desde pausa y evitar un segundo contexto 3D

En el tablero se puede activar el modo ligero para lo que resta de partida. Se recuerda al guardar. Tras tres lotes lentos de 48 cuadros se reduce la carga al volver al tablero. Se liberan el estudio de retratos, las repeticiones y el mapa de sombras grande. El podio ligero deja de recrear su renderizador. Las pausas y cambios de escena interrumpen el muestreo.

Se probaron el menú y la activación en Chromium, en tres tamaños. El guardado de prueba incluye la preferencia y al cerrar la escena se liberaron las texturas y las geometrías. La pausa de las fotos corresponde a un escenario aislado sin autoguardado real. Las pruebas fiesta-cadencia y fiesta-respiro cubren los umbrales. Pendiente repetir 25 rondas con sonido, tacto y mandos físicos en Safari y en la PWA. El recuento de objetos del renderizador no mide la memoria libre del dispositivo.

## 2026-12-29 · [PR #946](https://github.com/bregmar/Kotodama/pull/946) · Fiesta · Reacciones de 18 personajes en los marcadores de seis minijuegos

Añadí retratos de 18 personajes con seis estados en los marcadores de seis juegos de Fiesta. Las poses proceden de los modelos propios. Las tomas se acercan a los rostros y dejan sobresalir orejas y crestas por encima del aro. La gota del susto se coloca en la frente cuando hay referencia de ambos ojos. Se afinó la mirada del jabalí en la cuarta y la quinta toma. Se verificaron las seis partidas con controles simulados y el tamaño de las 18 tiras.

Pendiente probar la legibilidad en Safari físico con la familia y evaluar qué otros juegos requieren un retrato adicional.

## 2026-12-28 · [PR #880](https://github.com/bregmar/Kotodama/pull/880) · Fiesta · Reducir la carga al detectar presión entre rondas

Compara recursos al volver al tablero, libera referencias a figuras retiradas y activa el modo ligero ante presión sostenida. La pausa indica si está activo. Las doce últimas mediciones se conservan en el dispositivo sin información de jugadores. Pruebas de activación con presión simulada, descarte de picos aislados, 25 podios y conservación de los premios. La combinación con #877 a #883 superó 120 pruebas. Kinkaku-ji completó dos simulaciones de 25 rondas, 200 turnos y 73 minijuegos o duelos con sonido, mando y tacto simulados, sin dibujo continuo. En 25 visitas a la feria con WebGL, las texturas se mantuvieron en 72 y las geometrías pasaron de 526 a 527. Los dos contadores volvieron a cero al salir. Pendiente de validación. Repetir 25 rondas en Kinkaku-ji con iPhone e iPad reales, incluyendo la vuelta del minijuego en las rondas 6 y 13.

## 2026-12-29 · [PR #947](https://github.com/bregmar/Kotodama/pull/947) · Fiesta · Aumentar poco a poco la dificultad de ¡Fuera, Oni!

Gradué la apertura de los paneles del duelo de máscaras. Se mantienen los puntos, el premio y el amuleto. Revisé con la CPU una partida completa en Chromium.

Pendiente comparar con la familia la dificultad de la última tanda en iPad y en iPhone.

## 2026-12-28 · [PR #870](https://github.com/bregmar/Kotodama/pull/870) · Fiesta · Liberar el minijuego al mostrar los resultados y recuperar el premio

En móviles el podio permite soltar antes el escenario. Corregí el atributo de color de la sombra y añadí un punto de recuperación tras repartir el premio. 25 podios simulados y control de recursos en Chromium. Al cerrar la escena de prueba quedaron cero texturas y geometrías activas. Pendiente de validación. Reproducir las rondas 6 y 13 y terminar una partida en Safari físico. La causa de los cierres en iOS sigue sin confirmarse.

## 2026-12-28 · [PR #868](https://github.com/bregmar/Kotodama/pull/868) · Publicación de Kotodama 2.46 (v450) · Espera de los personajes y 52 minijuegos

Integra #864, #865, #866 y #867 con 118 capturas y un vídeo de 22 segundos. Gestos individuales de los 18 personajes y Tanuki, 31 juegos de grupo, 10 duelos y 11 juegos de premio. Se comprobaron las 109 pruebas de Fiesta, la actualización desde v449, datos de prueba en almacenamiento local, caché multimedia, audio en español e inglés y disponibilidad de los 33 scripts de juego modificados sin conexión. Arranque en tres tamaños en Chromium. Pendiente repetir 25 rondas con audio, tacto y mando en dispositivos físicos, investigar cualquier nuevo cierre en Kinkaku-ji y contrastar dificultad y comprensión en familia.

## 2026-12-29 · [PR #925](https://github.com/bregmar/Kotodama/pull/925) · Fiesta · Choques justos y avisos de salida y cierre en las 32 pruebas Arcade

La dirección del primer bote se anticipa. Los tiros simultáneos de balón, naves y rocas dejan de depender del orden del jugador. Se han ajustado salto, frenada, campana, eco y memoria. Cada prueba presenta dos consignas, líderes y diferencia final.

Pasaron las 246 simulaciones de CPU de tools/fiesta-arcade456.js y las colisiones, pulsaciones y señales de tools/fiesta-colisiones457.js. Quedan mediciones de dificultad por edades y contraste en iPad físico. Comparativas en docs/revision/fiesta-ocho457.

## 2026-12-29 · [PR #908](https://github.com/bregmar/Kotodama/pull/908) · Fiesta · Capítulos de la película, guardianes, procesión y faroles

La película se puede explorar por capítulos en pausa y distingue el lienzo de Shibuya. La galería libera capturas en segundo plano. El duelo diferencia el empate, la victoria y la reverencia. Se animan la corona del guardián, la estrella de Tanabata, los talismanes del bazar y la solución de los faroles. La procesión consulta peajes, mareas y semáforos reales.

Se probaron 25 ciclos de grabación, 324 agendas, 16 capítulos y cuatro tamaños de pantalla. Nueva prueba de rutas bloqueadas y de alternancia entre lienzos 3D y 2D. Pendiente validar en dispositivos iOS el uso de memoria tras varias suspensiones.

## 2026-12-29 · [PR #899](https://github.com/bregmar/Kotodama/pull/899) · Fiesta · Miradas entre rivales, celebración de tres y voz de cada personaje

Los compañeros y rivales se buscan con la mirada durante los diálogos. En los triunfos compartidos hay contacto de manos o de hocico para Hakuryu. La luz y la ropa dan volumen al torso y se preserva la mano de Kitsune. Se diferencian las reacciones vocales según el personaje y la emoción.

14 pruebas de regresión, escenas en Chromium con WebGL y muestras de sonido de antes y después. Se revisaron diálogos, vestuario y seis celebraciones. Pendiente contrastar las reacciones vocales sintetizadas y los gestos en una partida en familia en iOS.

## 2026-12-29 · [PR #924](https://github.com/bregmar/Kotodama/pull/924) · Fiesta · Primer gesto en los 82 formatos y marcas para los 43 de grupo

La guía usa el dibujo de cada control y resume la primera acción. Las salidas comunes retiran la pista al dar la señal. Ahora se ve también el valor del blanco al bonificar una pareja de shuriken, el coste real de un corte anulado y los metros o centésimas al volar en carpa.

Los cinco programas de prueba pasaron, incluidas 750 secuencias de corte y 120 partidas de shuriken. Chromium resolvió las 410 combinaciones de catálogo y entrada. Quedan comprobaciones familiares de comprensión y lectura en dispositivos físicos. Comparativas en docs/revision/fiesta-mando457.

## 2026-12-29 · [PR #915](https://github.com/bregmar/Kotodama/pull/915) · Fiesta · Shuriken de luna y shuriken por parejas

Dos retos de puntería originales, en grupo o dos contra dos, con rachas, puntuación y una demostración propia.

120 partidas simuladas y pruebas de puntuación, parejas, empates y rachas. Chromium en cuatro tamaños, grupo hasta el final y entrada y salida de parejas sin errores ni residuos. Pendiente comprobar con mandos físicos en iOS.

## 2026-12-28 · [PR #890](https://github.com/bregmar/Kotodama/pull/890) · Fiesta · Miradas, voces, contacto en pareja y trajes regionales

El ritmo de los diálogos dirige la expresión y la postura. Las parejas con manos se acercan en un escenario compartido del podio. Hay diez estampas de viaje desbloqueables y un manto que sigue el cuerpo de Hakuryū. El selector de prendas admite mando. Los tríos y Hakuryū conservan el saludo proyectado.

Diez pruebas de Node, revisión WebGL y navegación con mando simulado en cuatro tamaños. 504 variantes vocales con intenciones en español e inglés y acentos analizados en 108 tomas existentes. Se incluyen 14 comparativas, tres instantes de contacto y dos muestras sonoras. Pendiente la escucha en iOS con altavoces y auriculares y la comprobación visual de todas las parejas y ángulos.

## 2026-12-28 · [PR #878](https://github.com/bregmar/Kotodama/pull/878) · Fiesta · Gestos de conversación, saludos, trajes y voz por personaje

Personaliza los gestos y la respuesta de la boca, corrige el encuentro de palmas, hocicos y alas, y adapta la ropa y las insignias a los distintos cuerpos. Ensayos de silueta, vestuario, contactos y voces en Chromium y pruebas de regresión de los personajes. Pendiente de validación. Revisar telas en movimiento y sincronización de voz con altavoces y auriculares en iOS.

## 2026-12-29 · [PR #950](https://github.com/bregmar/Kotodama/pull/950) · Fiesta · Voces del reparto, Tanuki y respuestas de jugada

Ajusté el volumen y el fraseo de las voces en español e inglés. Los 18 personajes eligen frases de racha y remontada y responden a aciertos y errores. Tanuki enlaza las sílabas de diálogo. Hay audios y capturas comparativas en docs/revision/fiesta-timbres460.

La tienda respeta el silencio y deja terminar el saludo antes de comprar. El límite de la caché de voces pasa de 24 MiB a 16 MiB en primer plano y a 4 MiB al ocultar la página. Se probaron 216 selecciones, 144 jugadas con y sin caché y ocho saludos y despedidas de la tienda. Queda oír las voces con los efectos en Safari físico y comprobar la sincronía en auriculares Bluetooth.

## 2026-12-28 · [PR #874](https://github.com/bregmar/Kotodama/pull/874) · Fiesta · Miradas, rivalidades, celebraciones compartidas y voces

Los 18 personajes enlazan gestos con la conversación y las rachas. Los rivales intercambian miradas. Hay choques de manos y abrazo lateral entre diez modelos compatibles, con saludo a distancia cuando hace falta espacio. Añadí interjecciones originales sintetizadas. Se probaron diez parejas y 144 variantes vocales. La guía incluye un audio de muestra de 12 segundos. Pendiente de validación. Probar otras parejas con accesorios y escuchar las voces en los altavoces de iPhone e iPad.

## 2026-12-28 · [PR #864](https://github.com/bregmar/Kotodama/pull/864) · Fiesta · Gestos propios para los 18 personajes mientras esperan y para Tanuki

Añade a los 18 personajes una reacción propia durante el turno de otra persona y un gesto de farol a Tanuki. Ajusta el abanico de Geisha, la postura del Monje y la respiración de Hakuryū. Comprueba interrupciones, miradas y límites de movimiento. Incluye 14 capturas y un vídeo de los gestos. Pendiente contrastar el ritmo en una partida familiar y el rendimiento de Safari en iPad.

## 2026-12-29 · [PR #927](https://github.com/bregmar/Kotodama/pull/927) · Fiesta · Jardines, tejas y agua de orilla

- Añadí una segunda floración específica a los diez jardines, filamentos, gotas de rocío, sombra al pie de los macizos, cerámica en relieve y una segunda lámina de reflejo bajo la espuma. Las mallas conservan el recuento de triángulos.
- Pasaron floración, senderos, visitas, estaciones y planos de luz. Las comparativas WebGL y las claves de control están en [la revisión de materiales](docs/revision/fiesta-escenas457/README.md).
- Queda probar el detalle a distancia y el rendimiento térmico en Safari con iPhone y iPad físicos. Sin tocar versión ni caché.

## 2026-12-29 · [PR #903](https://github.com/bregmar/Kotodama/pull/903) · Fiesta · Siluetas limpias en las fotos de los 19 personajes

Las fotos de personaje y las composiciones de equipos usan una exportación WebGL con fondo transparente y encuadre individual. Se conservan las zonas de pelo blanco, las hojas de Kodama y los bigotes de Hakuryu. La ruta cambia para renovar la caché anterior.

Node verificó 19 WebP de 800 × 800 con alfa y las rutas alternativas. Chromium comprobó el borde y los fondos de contraste a 390, 820 y 1180 px. Queda revisar el tamaño final en la aplicación instalada en iOS.

## 2026-12-29 · [PR #894](https://github.com/bregmar/Kotodama/pull/894) · Fiesta · Repasar los 74 minijuegos paso a paso y mejorar cuatro ediciones

Las guías se pueden detener, ampliar y recorrer por pasos. Hay una ayuda de lectura cuando las instrucciones no caben. Ajustamos el salto de caballitos, la corriente en avioncitos, la frenada en nieve del Shinkansen y las señales y controles en sumo.

74 partidas de CPU aceleradas y 74 guías con 296 cambios de paso en Chromium. Pasaron las pruebas de movimiento reducido, mando simulado, cierre y física de las cuatro ediciones. Falta jugar en familia para contrastar el nivel de dificultad, la comprensión y el ritmo.

## 2026-12-29 · [PR #912](https://github.com/bregmar/Kotodama/pull/912) · Fiesta · Cuatro variantes de temporada y un concierto en familia

Adapta el viento del avión, el galope nocturno, la nieve del tren y el sumo otoñal, con pistas específicas para cada reto. Afina el taiko de cuatro jugadores.

16 capturas comparadas. En taiko se registraron 32 aciertos y 8 plenos con cuatro jugadores. Cuatro finales sin errores y 16 suites correctas. Falta contrastar la dificultad en familia en iPad.

## 2026-12-28 · [PR #892](https://github.com/bregmar/Kotodama/pull/892) · Fiesta · Demostraciones de las 74 ediciones y equilibrio de seis minijuegos

Cada edición especial muestra su mecánica en tres pasos animados, con pausa, velocidad reducida y vídeo a petición. Ajustes individuales en Daruma, Hanabi, Karuta, Cuerda, Carritos y Sōmen.

Nueve pruebas de Node, 13.320 cuadros de los 74 guiones, 15.000 conteos de Hanabi y 18 partidas aceleradas en tres dificultades sin GPU ni audio. Capturas y controles en Chromium en cuatro tamaños. Queda contrastar dificultad, claridad y diversión en familia, en iPhone y iPad físicos y con mando Bluetooth.

## 2026-12-28 · [PR #881](https://github.com/bregmar/Kotodama/pull/881) · Fiesta · Reglas especiales en los 70 minijuegos que faltaban

Completa las 74 ediciones, incluidas las seis de equipo. Añade siete ambientes, instrucciones, cambios de mecánica y señales durante la partida. Las 74 ediciones terminaron en Chromium con reloj acelerado y sin gráficos ni sonido durante la simulación. Hubo 39 ensayos con mando y tacto simulados y 40 con CPU, contando cinco repeticiones. Las 18 capturas se renderizaron aparte. Pendiente de validación. Medir comprensión, dificultad y ventaja de la CPU con jugadores de distintas edades.

## 2026-12-28 · [PR #875](https://github.com/bregmar/Kotodama/pull/875) · Fiesta · Cuatro variantes jugables y decisiones para remontar

Nuevas corrientes en avioncitos, faroles con impulso en caballitos, frenado sobre nieve en Shinkansen y empujes en el festival de sumo. Pase de remontada y elección de amuleto en la recta final. 12 partidas simuladas con tres niveles y dos tipos de entrada. El modelo de economía compara diez tableros sin los sucesos de las otras ramas. Pendiente de validación. Contrastar dificultad con familias y repetir el balance con todos los encuentros. Los vídeos de instrucciones muestran los controles clásicos.

## 2026-12-28 · [PR #863](https://github.com/bregmar/Kotodama/pull/863) · Publicación de Kotodama 2.45 (v449) · Gestos, 17 minijuegos y marcas del podio

Integra #857, #858, #859, #860, #861 y #862 con 129 capturas. Reacciones de los personajes, ajustes individuales de 17 retos y marcas del podio para 38 modos de grupo. Se comprobó la transición de v448 a v449, la conservación del almacenamiento local, el audio sin conexión y el arranque en tres tamaños. Se probaron las tres dificultades y partidas largas simuladas. Pendiente probar el Templo de Oro en el dispositivo de los cierres y contrastar las mejoras en familia, con mandos reales y controles táctiles.

## 2026-12-29 · [PR #906](https://github.com/bregmar/Kotodama/pull/906) · Fiesta · Treinta minijuegos originales de píxeles para el salón de Shibuya

Se crean 30 juegos y 32 fichas contando las tres modalidades de palas. Hay duelos de naves, rocas que se dividen y retos de precisión, movimiento y memoria. Incluye guías con demostración, paso fijo, pausa y resultados. Se activa con el PR del mapa de Shibuya.

Se probaron 246 partidas en Node, 160 aperturas en cinco formatos y 32 partidas aceleradas en Chromium. Se documentan el catálogo y las reseñas consultadas. Falta jugar en familia para evaluar las curvas de dificultad. Es multijugador local.

## 2026-12-29 · [PR #897](https://github.com/bregmar/Kotodama/pull/897) · Fiesta · Dar vida al desfile y a las cinco fiestas nocturnas

El guía de los cien espíritus ve la distancia al primer aro de las dos rutas. Hay seis siluetas y acertijos de faroles, una firma sobre las tiras de deseos y una celebración si el grupo encadena ambos asaltos del guardián. Kogane muestra cuánto queda tras comprar y avisa si se toca la reserva.

Pasaron 324 agendas con restauración y 60 encuentros de guardianes, objetos, acertijos y deseos. Se revisaron los menús de los faroles y la procesión en cuatro tamaños de Chromium. Pendiente validar en familia que los niños relacionan cada pista con su dibujo y leen la distancia con facilidad.

## 2026-12-29 · [PR #934](https://github.com/bregmar/Kotodama/pull/934) · Fiesta · Tres expediciones de minería en el arcade de Shibuya

Dibujé y programé tres expediciones originales para el arcade de Shibuya. La moneda giratoria vale cuatro puntos, el cristal uno. La zona de caída y los oni se distinguen también por su forma. Comprobé recogida y puntuación en las tres modalidades.

Pendiente ajustar la velocidad con niños y medir el rendimiento de Safari con cuatro personas.

## 2026-12-29 · [PR #918](https://github.com/bregmar/Kotodama/pull/918) · Fiesta · Shibuya a vista de pájaro, de la calle al cruce

Eleva y estabiliza la cámara en Shibuya, abre el plano antes de decidir, marca el origen y conserva visibles las casillas de ambas rutas. Aparta las fachadas y el viaducto por donde pasa el trazo. Vuelve a mostrar los edificios al salir.

17 360 muestras de los movimientos y aterrizajes, 108 casos de cámara y 450 turnos de tráfico. Capturas en cuatro tamaños de Chromium sin errores de consola. Pendiente verificar confort en iPhone e iPad físicos.

## 2026-12-28 · [PR #886](https://github.com/bregmar/Kotodama/pull/886) · Fiesta · Guardianes regionales, feria, desfile y acertijo de los faroles

Diez secuencias de dos asaltos combinan golpe, escudo y la herramienta de cada lugar. Cada señal tiene forma y texto. El bazar ofrece diez reliquias con efectos distintos sobre el dado normal. El público puede salvar al equipo por un punto después de que jueguen todos. Tanabata ofrece cuatro deseos con tres firmas cada uno. El viento se guarda hasta sumar dos pasos al dado normal sin gastar otro premio de la feria en la misma tirada. Quien va detrás elige si la procesión favorece los premios o la protección. El tesoro de los faroles se deduce por una pista y el dibujo.

Chromium con WebGL en cuatro tamaños y mando simulado para comprobar el foco. Las pruebas fiesta-tanabata, fiesta-feria-noches y fiesta-campanas cubren 414 calendarios, 324 partidas simuladas y 60 encuentros. Se conserva la opción kFzFeria y el modo ligero. Queda observar en familia si las pistas son claras y si los tiempos resultan cómodos. Las fotos fuerzan una visita a cada evento en Kinkaku-ji.

## 2026-12-29 · [PR #933](https://github.com/bregmar/Kotodama/pull/933) · Fiesta · Pintar el Daruma sin tapar el ojo con el dedo

Cambié la pintura táctil del Daruma por arrastre relativo, conservé los otros controles y añadí una guía al costado. Verifiqué dos gestos simultáneos, las cuatro vistas derechas, el cambio de orientación y la interrupción del trazo en Chromium.

Pendiente comprobar la sensibilidad con dos personas en un iPad físico.

## 2026-12-29 · [PR #921](https://github.com/bregmar/Kotodama/pull/921) · Fiesta · La estrella deja el templo por delante en ambos sentidos

Siete viajes de estrella en cinco tableros buscan la entrada correcta según la dirección del próximo turno. El viajero de Kinkaku-ji que necesitaba 23 pasos en reversa llega en uno. La barca y el expreso conservan los dos pasos previstos. Se respetan la compra y los precios del sello.

Se comprobaron 70 casos de sentido, incluidos 28 con los abanicos, 180 viajes, 608 rutas y 450 turnos de Shibuya. Capturas del lago y del mapa vertical y horizontal en Chromium. Falta recorrer las cinco llegadas en iPhone y iPad físicos.

## 2026-12-28 · [PR #883](https://github.com/bregmar/Kotodama/pull/883) · Fiesta · Guardianes regionales, Kogane, Tanabata y dos festivales en el tablero

Los diez guardianes y el puesto comparten el renderizador. Tanabata permite firmar el deseo con tres dibujos. El desfile transforma casillas durante dos rondas y los faroles iluminan un tesoro. La victoria colectiva da una ficha extra a quien va detrás en sellos. 324 agendas entre ocho y 25 rondas con dos a cuatro plazas, 414 agendas de regresión y revisión del escenario en cuatro tamaños de pantalla. Pendiente de validación. Medir la frecuencia de los premios con familias y el coste de los efectos en Safari.

## 2026-12-28 · [PR #871](https://github.com/bregmar/Kotodama/pull/871) · Fiesta · El pabellón invertido, el último tren y la floración del Fuji

Tres carpas de las casillas azules abren el lago de Kinkaku-ji. En Shibuya se abre una estación secreta. La floración del Fuji permite elegir una ruta sobre las copas. Las decisiones y recompensas quedan en la partida. 30 recorridos y 714 cuadros de prueba. Hay capturas del viaje y del regreso al tablero. Pendiente de validación. Revisar rendimiento en dispositivos físicos y jugar con familias para ajustar la frecuencia y los premios.

## 2026-12-28 · [PR #865](https://github.com/bregmar/Kotodama/pull/865) · Fiesta · Once juegos de premio y dos duelos con señales y controles precisos

Revisa los once puestos restantes, Kendo y Karuta con señales de precisión, recompensas visuales y correcciones en mando y tacto. 39 partidas automáticas completadas en tres dificultades y 26 imágenes comparativas. Pendiente ajustar la dificultad con familias y medir la respuesta en un iPad físico.

## 2026-12-29 · [PR #935](https://github.com/bregmar/Kotodama/pull/935) · Fiesta · Una orientación común para las cuatro plazas

Retiré la rotación de los controles y de las vistas de arriba en los minijuegos. Eliminé los intercambios de dirección que compensaban esos giros. Probé ocho botones y cuatro resoluciones en Chromium.

Pendiente validar la comodidad física de las cuatro plazas en iPad. Revisar junto con #933.

## 2026-12-29 · [PR #910](https://github.com/bregmar/Kotodama/pull/910) · Fiesta · Los diez escenarios despiden al campeón con sus propios amuletos

Cada tablero tiene su propio motivo de victoria. Los focos se reparten entre la cara, las prendas y los adornos sin añadir luces durante la celebración. Si la partida pasó por el Arcade se recuerda al llegar a la ceremonia de Shibuya.

40 situaciones simuladas, pruebas de coros y capturas WebGL de diez desenlaces más las vistas móviles de Shibuya. Quedan por contrastar el brillo y el coste de renderizado en Safari físico.

## 2026-12-29 · [PR #901](https://github.com/bregmar/Kotodama/pull/901) · Fiesta · Criar una mascota, tocar el taiko y recuperar el color del tablero

El huevo cambia según los cuidados y lo jugado. Kohi, Sui o Mugi acompaña al jugador. El festival suma ocho pulsos por persona, con tres ritmos y fuegos de premio. El mundo de tinta permite recuperar los colores y elegir entre protección y avance, sin saltarse peajes, rivales ni templos. Se amplía el catálogo de recuerdos.

Se probaron 1.260 calendarios, 40.320 toques válidos y nueve historias con restauración. Chromium con WebGL mostró el huevo, el animal, el reto de color y el tambor. Se revisaron las opciones táctiles y la liberación al salir. Se recorrieron 1.996 combinaciones de casilla, sentido y marea. En Chromium se comprobó el recorrido de dos casillas, el historial y su guardado. Queda contrastar la ventana de ritmo con cuatro mandos Bluetooth, el sonido y el ahorro de batería en iOS. Los encuentros rotan y la selección depende de las rondas libres.

## 2026-12-29 · [PR #926](https://github.com/bregmar/Kotodama/pull/926) · Fiesta · Retrato y nombre en la pista de cada jugador

Señales de ubicación en las 32 pruebas originales de Arcade, Katana en la feria, Duelo de katanas, Jardín de luciérnagas y El patio de los faroles. Se incluyen las posiciones para las tres nuevas minas al añadirlas al catálogo. Cada jugador aparece con su nombre y su color en la zona asignada. Las señales se retiran al empezar y reutilizan los retratos del juego.

Comprobaciones en Chromium con las cuatro orillas, las parejas y las pistas. Queda validar la legibilidad a distancia en televisión e iPad y las partidas con invitados físicos. Comparativas en docs/revision/fiesta-sitios457.

## 2026-12-29 · [PR #914](https://github.com/bregmar/Kotodama/pull/914) · Fiesta · Vuelo de luciérnagas entre los jardines

Juego familiar de un toque con cuatro rutas, 16 pasos y 20,75 segundos. Pasar por el centro suma tres puntos y por el borde uno. La guía muestra el gesto, el paso y la puntuación.

1200 partidas simuladas y seis frecuencias de animación. Ocho capturas, sin errores de consola ni lienzos pendientes al salir. Falta validación en iPad físico.

## 2026-12-28 · [PR #888](https://github.com/bregmar/Kotodama/pull/888) · Fiesta · Memoria de alianzas, rivalidad y navegación del álbum

Las parejas de personajes recuerdan hasta doce encuentros y alianzas en el mismo dispositivo. Reacciones de reencuentro y de remontada. El reto de signos muestra la historia de la pareja. Se puede saltar a cualquier recuerdo y retroceder. La película vuelve a reproducir los viajes y rivalidades que carecían de emblema. Las postales permanecen en memoria solo hasta salir.

Pruebas de empates, CPU, invitados, antigüedad de las alianzas y límite local. Comparación de la partida y del álbum en Chromium con tres tamaños. Mando emulado y pantalla táctil. Falta comprobar en familia la legibilidad de las insignias y la variedad de los gestos tras varias partidas.

## 2026-12-29 · [PR #931](https://github.com/bregmar/Kotodama/pull/931) · Fiesta · Álbum de desbloqueables desde el inicio

Añadí el álbum con metas reales, avance de cada perfil y fichas de interrogación que tampoco cargan imágenes de los secretos. Verifiqué las tres resoluciones y los desbloqueos. En FIESTA-EDICION-INDEPENDIENTE.md queda el criterio de siete días distintos de juego para una edición separada. La regla actual de idiomas se conserva.

Queda probar lectura y navegación con mando físico desde la portada en iOS.

## 2026-12-29 · [PR #922](https://github.com/bregmar/Kotodama/pull/922) · Fiesta · Dos abanicos de reversa por un turno y protección del goshuin

El abanico individual permite elegir a cualquier jugador por 16 fichas. El colectivo cuesta 32 y dura un turno por jugador. Los giros pendientes se guardan, no se acumulan y no permiten repetir un goshuin desandando el camino.

Pasaron 45 escenarios en los diez tableros y las pruebas de compra y selección en Chromium táctil. Falta contrastar precios y facilidad de uso en una partida familiar con mandos físicos.

## 2026-12-28 · [PR #882](https://github.com/bregmar/Kotodama/pull/882) · Fiesta · Amistades, rivalidad legendaria y postales de la partida

Los personajes recuerdan alianzas y rivalidades en este dispositivo. Dos rivales pueden disputar una insignia mediante signos secretos. El álbum guarda hasta cinco fotos del lienzo 3D en memoria, fuera del autoguardado. Nueve combinaciones del duelo, recuperación por personaje tras cambiar de asiento, exclusión de invitados y revisión de las postales al final. Pendiente de validación. Comprobar las decisiones secretas jugando en familia y el coste de capturar un cuadro en Safari.

## 2026-12-28 · [PR #869](https://github.com/bregmar/Kotodama/pull/869) · Fiesta · El torneo de Goro, los deseos de Tanabata y la tienda de Kogane

Encuentros de ronda con un guardián cooperativo de dos asaltos, una lluvia de estrellas que concede una petición de las cintas y un mercader con dos objetos de una ronda. Tanabata usa tres deseos preescritos. 414 agendas simuladas. Se probaron los tres encuentros en Chromium con cuatro plazas y cuatro tamaños, con el fondo detenido. El antes muestra el turno ordinario. Pendiente de validación. Validar con familias la elección de escudos, la frecuencia del mercader y el modo remoto.

## 2026-12-28 · [PR #862](https://github.com/bregmar/Kotodama/pull/862) · Fiesta · El podio muestra la marca de cada uno de los 38 minijuegos de grupo

Marcas de los 38 juegos de grupo en el podio, sin cambiar el cálculo del puesto ni las monedas. Ocho capturas del podio de Galope Loco y pruebas de las 38 modalidades. Pendiente revisión de legibilidad y comprensión con la familia.

## 2026-12-29 · [PR #904](https://github.com/bregmar/Kotodama/pull/904) · Fiesta · Compañeros por perfil, ayudas limitadas y las tres fases de la tinta

Cada plaza puede incubar, equipar un compañero descubierto o jugar sin él. Kohi, Sui y Mugi comparten límites para humanos y CPU. La colección se integra con el perfil y la fusión de guardados. La tormenta de tinta exige acertar la pista, lograr una parada concreta y ganar o empatar en primer lugar en el minijuego. Los colores que falten se rescatan con pistas nuevas. Se conserva el progreso anterior y se otorga una sola ayuda según los aciertos.

Se probaron 630 combinaciones de calendario en diez tableros, 2.880 ayudas y recuperaciones, 90 cambios 3D y cuatro personas locales en Chromium. Queda contrastar el equilibrio con una familia y la sincronización efectiva en dos dispositivos físicos.

## 2026-12-29 · [PR #895](https://github.com/bregmar/Kotodama/pull/895) · Fiesta · Navegar el cielo del Fuji y seguir a Mikan al barrio de los gatos

La ballena Sora transporta al grupo por siete losas sobre el Fuji con seis secuencias y decisiones de ruta. Mikan conduce a las tiendas de Mochi y Tama en Shibuya. El pabellón invertido recibe un tercer sello y el mercado flotante permite negociar amuletos en dos destinos.

120 viajes y 9.044 cuadros simulados. Se verificaron los destinos en Chromium con WebGL, tacto simulado, foco y cuatro tamaños. Las 54 capturas se incluyen en la galería. Pendiente comprobar los viajes en Safari con mando real y escuchar el resultado en el dispositivo.

## 2026-12-29 · [PR #917](https://github.com/bregmar/Kotodama/pull/917) · Fiesta · Katanas en la feria para premio, duelo y grupo

Corta melocotones, sandías y mandarinas en diez tandas. Hay dos cortes, un premio por doble tajo y un talismán que conviene evitar. Gesto libre y línea de corte con un botón.

750 partidas con reproducción de impulsos de CPU, umbrales de premio y empates. Incluye guía, capturas y desenlaces. Pendiente validar dificultad con niños y mandos físicos.

## 2026-12-28 · [PR #891](https://github.com/bregmar/Kotodama/pull/891) · Fiesta · El espejo de Kinkaku-ji, el último tren, los puentes del Fuji y los amuletos

Kinkaku-ji abre una tercera sala con seis secuencias y pistas. El último tren de Shibuya lleva a dos islas nuevas y suma pasajeros y cuatro encargos. La floración del Fuji revela una ruta de jade sobre el lago con tres puentes alternos. El mercado flotante ofrece amuletos regionales con cupo individual en Ginkaku-ji y Kasuga.

76 viajes simulados y 4.386 cuadros en fiesta-pasajes. Cinco visitas en Chromium con WebGL y tacto simulado en tres tamaños, control del guardado y 44 capturas. Queda verificar Safari, mandos físicos, sonido y comprensión de las pistas en familia.

## 2026-12-28 · [PR #877](https://github.com/bregmar/Kotodama/pull/877) · Fiesta · Galerías del espejo, último tren, plataformas del Fuji y mercado en barca

Nuevas decisiones dentro del pabellón de Kinkaku-ji, pasajeros y destinos en Shibuya, saltos entre plataformas con pétalos y barcas comerciales en Ginkaku-ji y Kasuga. Recorrido automatizado de 43 viajes y 1.887 cuadros, ensayos de rutas, tacto y guardado. Pendiente de validación. Comprobar legibilidad con mando físico y el efecto de las compras en partidas familiares.

## 2026-12-28 · [PR #873](https://github.com/bregmar/Kotodama/pull/873) · Fiesta · Taller de Kioto y cuatro prendas desbloqueables

El perfil local puede equipar kimono, armadura, kasa o sakura por progreso, victorias y exploración. Los accesorios siguen el hueso de la cabeza. Se usa un adorno lateral en modelos con casco o astas. Cruceta y acceso con el stick izquierdo probados en la selección. Prueba de elegibilidad y duplicados. Visor de prueba con los cuatro modelos reales y el menú en Chromium. Pendiente de validación. Validar todas las poses en Safari. Tanuki y Hakuryu mantienen su diseño por sus esqueletos especiales.

## 2026-12-28 · [PR #866](https://github.com/bregmar/Kotodama/pull/866) · Fiesta · Ocho duelos y cinco juegos de grupo con ritmo y desenlace propios

Revisa ocho duelos y cinco juegos de grupo. Incluye la retirada de la mano en Pum-Mochi, los anillos en Avioncitos, el aviso del hielo, el medidor de Matcha, la frenada de Shinkansen y la trayectoria de Sumo. 39 partidas automáticas completadas y 26 capturas. Pendiente comprobar legibilidad, sonido y mandos físicos en familia.

## 2026-12-28 · [PR #872](https://github.com/bregmar/Kotodama/pull/872) · Fiesta · Diez finales de tablero y luz reflejada durante la partida

Los diez tableros reciben un anfitrión, un saludo, una trayectoria y una paleta de despedida. Regresa la música propia del tablero si estaba activa. El sol, la luz de relleno y el agua comparten la progresión de la partida. Se revisaron los diez escenarios de podio en Chromium, con capturas del escenario en el mismo instante de la entrada, sin interfaz. Pendiente de validación. Comprobar la mezcla de sonido, brillo y fluidez de las diez ceremonias en Safari físico.

## 2026-12-28 · [PR #861](https://github.com/bregmar/Kotodama/pull/861) · Fiesta · Pesca de Koi, Agua Pura y Farol de Humo en movimiento

Ajusta postura y salto del koi, bancos adaptativos y referencias de precisión en Agua Pura y Farol de Humo. Incluye 18 capturas y 30.000 ensayos de puntería. Pendiente confirmar la lectura de los medidores en familia y en Safari.

## 2026-12-28 · [PR #867](https://github.com/bregmar/Kotodama/pull/867) · Fiesta · Mejoras de precisión, trayectoria y respuesta en 26 juegos de grupo

Revisa individualmente 26 juegos de grupo. Corrige el cierre de lanzamientos de nieve, el apoyo en las ramas, la entrada de cada barril, la decisión del cucharón y el pulso del aterrizaje. Añade 52 capturas. Pendiente probar las ventanas de precisión en mandos físicos, Safari y partidas familiares.

## 2026-12-28 · [PR #860](https://github.com/bregmar/Kotodama/pull/860) · Fiesta · Caligrafía con dirección, viento del té y recuerdo de kanji

Tres puestos individuales mejorados. Nota por dirección y recorrido del pincel, tablillas de kanji y recuperación de la bandeja tras una ráfaga. 18 capturas y pruebas de caligrafía, dirección del viento, cajones y apoyo. Pendiente contrastar el trazo con dedos y mando físicos.

## 2026-12-29 · [PR #948](https://github.com/bregmar/Kotodama/pull/948) · Fiesta · Primeros planos y seis reacciones de manga para el podio

Acercamos los rostros en el podio y añadimos seis recursos expresivos de manga con trazos propios. Los dibujos siguen la inclinación de la cara. El retrato permanece animado 1,5 segundos más. El parpadeo conserva su duración y «Seguir» sigue disponible. Se probaron 15 552 cuadros y la separación de la gota respecto a los ojos. Al perder, los dos ojos se cierran al compás del gesto y vuelven a abrirse sin guiñar en la sonrisa. Hay dos variantes de iris ámbar para el jabalí.

Queda comprobar en Safari de iPhone y iPad la lectura de los primeros planos con los niños. Las caras de ojos cerrados y el dragón conservan su actuación propia.

## 2026-12-28 · [PR #859](https://github.com/bregmar/Kotodama/pull/859) · Fiesta · Encuadres y jugadas de los seis retos por equipos

Revisión de los seis retos por equipos. Nuevas señales de turno, impulso y peligro, encuadre al rotar, trayectorias de las bolsas y mazo al hombro. 37 capturas, 270 comprobaciones de cámara y 18 partidas simuladas. Falta la prueba con varios jugadores, sonido y controles físicos.

## 2026-12-28 · [PR #858](https://github.com/bregmar/Kotodama/pull/858) · Fiesta · Ritmo, decisiones y señales en cinco duelos

Cambios individuales en Onigokko, Zen, Daruma Otoshi, Tsunahiki y Tronco y liberación de los controles compartidos. Se comprobaron los cinco duelos en tres niveles, 180 encuadres y 30 capturas en tres formatos. Pendiente contrastar dificultad en familia y con dos mandos físicos.

## 2026-12-28 · [PR #857](https://github.com/bregmar/Kotodama/pull/857) · Fiesta · Miradas, sonrisas y reacciones propias sin aplastar el iris

Reacciones de 16 perfiles y gestos específicos del anfitrión y Hakuryu. Protege iris y mejillas al sonreír. 18 capturas, 20.496 muestras temporales y pruebas con movimiento reducido. Pendiente validar los planos en Safari físico. Los picos rígidos como el de Kappa siguen sin articulación independiente.

## 2026-12-28 · [PR #856](https://github.com/bregmar/Kotodama/pull/856) · Publicación de Kotodama 2.44 (v448) · Viajes, personajes, cruces, minijuegos y estabilidad de Fiesta

Integra #850, #851, #852, #853, #854 y #855 con 120 capturas comparativas. Viajes de estrella, actuación de 18 personajes, cinco minijuegos, semáforos de Shibuya, cruces de diez mapas, cachés y cierre de escenas. Versión y caché sincronizadas en v448. Pasaron 101 programas de prueba, los 74 minijuegos en tres dificultades y dos simulaciones de 25 rondas en Kinkaku-ji. Pendiente validar cierres en Safari de iPhone y iPad físicos con sonido, mando y pantalla táctil.

## 2026-12-28 · [PR #851](https://github.com/bregmar/Kotodama/pull/851) · Fiesta · Expresiones al jugar, pisadas, manos y colas con inercia

Compás y gestos para 18 personajes, articulación de brazos y colas, cinco inflexiones y nueve ambientes. Pruebas a 30, 60 y 120 Hz y capturas del tablero y paseo. Para Claude queda revisar pliegues en el iPhone y comprobar la mezcla real. Ver `docs/revision/fiesta-vida449`.

## 2026-12-28 · [PR #849](https://github.com/bregmar/Kotodama/pull/849) · Publicación de Kotodama 2.43 (v447) · Fiesta, viajes secretos y nuestra película

Integra #846, #847 y #848 con 84 capturas. Cuatro excursiones voluntarias de estrella en cinco tableros, actuaciones en duelos y equipos y una película al final de la partida. Sincroniza `version.json` y `sw.js` y conserva la caché multimedia.

Pasaron 96 programas de prueba de Fiesta y la comprobación de sintaxis. En Chromium se actualizó de v446 a v447, se comprobaron los 20 archivos de código y estilo modificados sin red y el inicio en tres tamaños. Terminaron los 74 minijuegos en tres niveles de CPU en simulaciones de lógica con modelos sustituidos y sin sonido. En el ensayo prolongado de dificultad media observamos ralentización en Chromium. Los últimos cinco también pasaron en un proceso limpio. En el ensayo conjunto de Kioto se registró el descubrimiento en el álbum y el amparo del farol en la partida guardada.

Para Claude y Mario quedan [las 25 rondas físicas](docs/revision/fiesta-sesion447/README.md) con sonido, mando y tacto, la temperatura y fluidez de Safari, las decisiones y los saldos al jugar en familia, la rotación de pantalla en las excursiones, la película tras reanudar y los contactos entre personajes de distintas alturas.

## 2026-12-28 · [PR #852](https://github.com/bregmar/Kotodama/pull/852) · Fiesta · Mejora el ritmo, las señales y los rivales en cinco minijuegos

Kaiten Sushi, ¡Al Cojín!, ¡Gooong!, Nube Veloz y Muñeco Gigante. Se ajustaron ritmo, instrucciones, CPU y ayudas en móvil. Quedan pruebas familiares de comprensión y dificultad. Para Claude, 30 capturas en `docs/revision/fiesta-juegos449`.

## 2026-12-28 · [PR #848](https://github.com/bregmar/Kotodama/pull/848) · Fiesta · Cuatro viajes de estrella por el Fuji, Kioto, Nara y Shibuya

Cuatro desvíos voluntarios en las estrellas de cinco tableros. El teleférico del Fuji, el desfile de Kioto, el ciervo blanco de Nara y el mirador de Shibuya usan la ficha del jugador. Tanuki da pistas y el mapa señala los viajes pendientes.

Pasaron 100 viajes, 420 comprobaciones de ruta y 1.664 encuadres. [Comparativas de teléfono y tableta](docs/revision/fiesta-viajes448/README.md). Para Claude queda comprobar la orientación, los saldos y la estabilidad en Safari con mando y tacto.

## 2026-12-28 · [PR #850](https://github.com/bregmar/Kotodama/pull/850) · Fiesta · Cuatro excursiones de estrella con decisiones y recuerdos

Cuatro viajes opcionales de estrella en Katsuō-ji, Namba Yasaka, Kasuga y Zōjō-ji. Se verificaron 180 combinaciones y 608 rutas. Para Claude queda comprobar la vuelta al tablero en iOS con audio y mando. Ver `docs/revision/fiesta-viajes449`.

## 2026-12-28 · [PR #847](https://github.com/bregmar/Kotodama/pull/847) · Fiesta · Miradas, gestos y cámaras de desafío en duelos y equipos

Las fichas de la partida se miran y responden con ojos, hombros y muñecas en duelos y equipos. Cámara para el hocico y la cola de Hakuryū. Se restauran los huesos al salir.

Pasaron las pruebas de 19 perfiles y ocho presentaciones en Chromium con recursos estables. [Once comparativas](docs/revision/fiesta-actuacion448/README.md). Para Claude queda revisar las transiciones con dos mandos, alturas distintas y movimiento reducido en Safari.

## 2026-12-28 · [PR #853](https://github.com/bregmar/Kotodama/pull/853) · Fiesta · Los coches ceden el paso y el semáforo dirige Shibuya

Tráfico con prioridad peatonal en Shibuya y salida verde sincronizada con plano, dado y CPU. Se comprobaron 450 turnos y 1.888 fotogramas. Para Claude queda revisar el cruce con mando físico y táctil. Ver `docs/revision/fiesta-semaforo449`.

## 2026-12-28 · [PR #846](https://github.com/bregmar/Kotodama/pull/846) · Fiesta · Nuestra película reúne remontadas, metas y descubrimientos de la partida

Montaje de remontadas, metas ajustadas, equipos, empates y exploradores al terminar los premios. Los fotogramas solo viven en memoria. Se ofrecen primeros planos de los personajes al recuperar una partida o si la captura pesa demasiado.

Pasaron 25 ciclos simulados y una llegada por 87 ms en Carritos con captura forzada en Chromium. [Prueba y capturas](docs/revision/fiesta-cine448/README.md). Para Claude queda probar la reproducción en Safari tras una partida larga con mandos.

## 2026-12-28 · [PR #854](https://github.com/bregmar/Kotodama/pull/854) · Fiesta · Elecciones con ventajas en diez tableros y atajo de Kasuga

41 cruces y 39 en sentido inverso fuera del semáforo. Se comparan las alternativas y se ofrecen beneficios limitados. Se corrigió el atajo de Kasuga. Para Claude queda comprobar la economía y los avisos con niños. Ver `docs/revision/fiesta-caminos449`.

## 2026-12-28 · [PR #845](https://github.com/bregmar/Kotodama/pull/845) · Publicación de Kotodama 2.42 (v446) · Fiesta

Integra #838 a #844 con sus 71 capturas. Incluye contactos en el podio, 17 desenlaces, materiales y reflejos, el registro familiar opcional, dos voces para la travesía, ocho encuentros de guardianes y el viaje secreto desde Sensō-ji. Se actualizaron juntos `sw.js` y `version.json` a v446. La portada anterior del RPG sigue aparte.

- Pasaron los 92 programas de prueba de Fiesta y la comprobación de sintaxis. En la integración se completaron las 222 simulaciones de lógica de minijuegos en Chromium con modelos simplificados. La actualización local desde v445 conservó el dato de prueba y la caché multimedia. Se comprobaron los 30 archivos de juego JS y CSS sin red y los audios en español e inglés tras almacenarlos, y la versión 2.42 arrancó en los tres tamaños de pantalla.
- Para Claude y Mario quedan la [partida real de 25 rondas y las valoraciones en familia](docs/revision/fiesta-sesion447/README.md), los saldos y peajes, el rendimiento con mando, sonido y tacto, y la [travesía de la grulla](docs/revision/fiesta-isla447/README.md) en Safari. Revisar las manos en el podio, la rotación en las repeticiones y el portal, la voz con los altavoces del iPad y el aspecto del pelaje, los tejidos y el agua.

## 2026-12-28 · [PR #855](https://github.com/bregmar/Kotodama/pull/855) · Fiesta · Reduce los picos de memoria y protege la recuperación en Kinkaku-ji

Menos imágenes descomprimidas y carga del posproceso en equipos táctiles. Se retiran escenas y controles y se conserva la recuperación de Fiesta tras otra interrupción. Dos simulaciones de 25 rondas en Kinkaku-ji y dos cambios de escena con WebGL. Para Claude queda la prueba presencial del iPhone y el iPad con sonido y mando. No se ha aislado la causa exacta en iOS. Ver `docs/revision/fiesta-estabilidad449`.

## 2026-12-28 · [PR #844](https://github.com/bregmar/Kotodama/pull/844) · Fiesta · Un viaje secreto a Miyajima desde la barca de Sensō-ji

Barca de madera con cabina y faroles, embarcadero de Hiroshima, guía de origami y revelación de Miyajima. Dos caminos, un altar con sello opcional y un portal bajo el torii. Se mantiene el atajo de tres fichas. La guía incluye la secuencia completa de capturas.

- 15 recorridos lógicos y comprobación visual en Chromium de los dos caminos. El regreso conservó la casilla 30 y el sello se cobró una sola vez. Ruta rápida y salida sin errores de página, con cero geometrías y texturas al cerrar.
- La prueba conjunta con #842 detectó y corrigió el vuelo de Hakuryū fuera de la barca. En el último ensayo se activaron las seis frases, se conservó el sello en el guardado y el dragón cruzó el portal en cubierta. Para Claude queda validar giro de pantalla, mando y altavoces en el iPad.

## 2026-12-28 · [PR #837](https://github.com/bregmar/Kotodama/pull/837) · Publicación de Kotodama 2.41 (v445) · Fiesta

Integra #831 a #836 y sincroniza `sw.js` y `version.json`. Los 64 minijuegos de esta entrega completan los 10 de #826. Shibuya estrena el cruce y el expreso. Los diez guardianes ofrecen amuletos y Tanuki permite gastar el excedente en un dado. Las comparativas están en los seis PR.

Pasaron 90 pruebas de Fiesta y la revisión de sintaxis. En Chromium terminaron 74 minijuegos por cada una de las tres dificultades de CPU y se repitieron los 16 retocados al cierre. Se usaron reloj acelerado y modelos reducidos. Se verificaron la migración v444 a v445, 37 archivos de código sin conexión, los dos audios del álbum y tres tamaños de pantalla.

### Seguimiento para Claude y Mario

Las [cinco sorpresas y su guía de prueba](docs/revision/fiesta-sesion445/README.md) siguen disponibles desde v444. Son el despertar de los tableros, el álbum familiar, las celebraciones compartidas, el gran final de Carritos y los visitantes secretos. Queda comprobar estos ocho puntos en juego real.

- [ ] Estabilidad. Completar 25 rondas en Kinkaku-ji con iPad, sonido, mando y tacto en `?rendimiento=1`. Comparar las rondas 1, 10, 16 y 25, probar pausa y reanudación y guardar los CSV antes de cerrar el medidor.
- [ ] Minijuegos. Probar los 74 en familia, anotar si se entiende la primera partida y comprobar la dificultad y las pulsaciones con dos mandos.
- [ ] Economía y rutas. Contrastar saldos, sellos y uso del dado en Shibuya, Kasuga y Nara. Comprobar la lectura de peajes y destinos al jugar en reversa.
- [ ] Mapas. Recorrer el puente de carpas en ambos sentidos y comprobar los guardianes, el cruce y el tren. Identificar qué otros tableros se beneficiarían de una interacción propia como la del cruce.
- [ ] Personajes. Revisar manos, apoyos y contacto en parejas y tríos de alturas distintas, en especial con Hakuryū.
- [ ] Cinemáticas. Probar una llegada ajustada a cuatro carriles, girar la pantalla y recorrer el álbum con mando tras reanudar una partida.
- [ ] Sonido. Escuchar los diálogos en ambos idiomas, el ambiente y el tren con altavoces y auriculares. Comprobar que las voces se entiendan durante el festejo.
- [ ] Materiales. Revisar en Safari el agua en movimiento, el pelaje, la tela y las sombras en planos cercanos y lejanos.

## 2026-12-28 · [PR #842](https://github.com/bregmar/Kotodama/pull/842) · Fiesta · La capitana y la grulla en español e inglés

Veinticuatro tomas originales de las dos guías, precarga en el idioma elegido, prioridad de la voz y mezcla de ambiente, música y agua. Incluye un reproductor para escuchar cada corte.

- En Chromium se comprobaron 12 cortes por idioma y el silencio. Pasaron las pruebas de dicción, inflexión, ecos y mezcla.
- Para Claude queda escuchar el conjunto con los altavoces del iPad durante la travesía y revisar el montaje junto al PR de la isla.

## 2026-12-28 · [PR #831](https://github.com/bregmar/Kotodama/pull/831) · Fiesta · Reparto de Tanuki para gastar las fichas sobrantes en un dado extra

- Tanuki ofrece un dado adicional por 10 fichas cada cuatro rondas desde la quinta en partidas de más de diez rondas. Solo aparece con al menos 40 fichas y si queda dinero para el sello o las galletas. Tirar gratis es la primera opción. Se mantienen los artículos de la bolsa.
- El reparto usa la misma regla para las personas y la CPU. La pantalla muestra el coste, el precio del objetivo y el saldo posterior.

- Pruebas de inventario, reserva, clic, tacto en Chromium y simulación con node tools/fiesta-economia.js --reparto --ruleta. En el modelo de 25 rondas, 500 partidas por tablero, terminan con 40 fichas o más el 46,69 % sin reparto, el 33,21 % alternando compras y el 21,53 % aceptando siempre. El modelo omite duelos, poderes y el uso de artículos comprados en tienda.
- Para Claude queda contrastar los saldos reales en Shibuya, Kasuga y Nara y probar el menú con mando en iPad.

## 2026-12-28 · [PR #843](https://github.com/bregmar/Kotodama/pull/843) · Fiesta · Ocho tableros con nuevos encuentros y decisiones

Animaciones y elecciones del Fuji, Katsuo-ji, Kinkaku-ji, Ginkaku-ji, Yasaka, Nara, Kasuga y Zōjō-ji. Una segunda visita por jugador después de gastar el primer amuleto. El efecto se explica antes de elegir y se conserva al guardar.

- 32 casos sobre los ocho encuentros, con las dos elecciones, CPU, cancelación y consumo único. También se comprobaron las 40 escenas de los diez guardianes y se capturó Katsuo-ji en tres tamaños.
- Para Claude queda comprobar en familia la frecuencia de estos hallazgos y si se entienden antes de elegir.

## 2026-12-28 · [PR #830](https://github.com/bregmar/Kotodama/pull/830) · Publicación de Kotodama 2.40 (v444) · Fiesta

- Integra los PR #821 a #829 con sus nueve historiales. Álbum, conversaciones en español e inglés, rutas, ruleta, celebraciones, diez ceremonias, visitantes, diez minijuegos, materiales, foto de meta y caché de modelos. Sincroniza `version.json` y `sw.js` en v444.
- Pasaron los 84 programas de prueba de Fiesta y el análisis de sintaxis. En Chromium se conservó la muestra multimedia al cambiar de v443 a v444. Se compararon sin red los 29 archivos JS y CSS del juego que cambiaron, se decodificaron ambas pistas tras descargarlas y respondieron las solicitudes parciales. Inicio sin excepciones en 1180 × 820, 820 × 1180 y 390 × 844.
- Para Claude y la familia quedan las 25 rondas a velocidad real en iPad con sonido, tacto y mando Bluetooth. Medir fluidez y memoria, valorar la dificultad de los 74 minijuegos en familia y contrastar los saldos de fichas con los del modelo. Los dos recorridos de 25 rondas fueron acelerados con entradas simuladas. [Guía, capturas y voces](docs/revision/fiesta-sesion445/README.md) y [ficha por minijuego](docs/revision/fiesta-retocar445/README.md).

## 2026-12-28 · [PR #838](https://github.com/bregmar/Kotodama/pull/838) · Fiesta · Contactos en el podio, miradas y costuras de Samurái y Yukata

Las manos se encuentran según el tamaño del compañero. En un trío el centro extiende ambos brazos y Hakuryū saluda con el hocico. Las expresiones anticipan el saludo y se corrige la distribución de pesos de la manga de Yukata y el guante de Samurái.

- Seis escenas, 48 secuencias de expresión y 147 poses por modelo en Samurái y Yukata. Pasaron las pruebas de parejas, pausa, dicción, memoria de caras y celebración.
- Para Claude queda revisar los perfiles y combinaciones de alturas en iPad físico.

## 2026-12-28 · [PR #834](https://github.com/bregmar/Kotodama/pull/834) · Fiesta · Equilibrio y señales de juego en 22 pruebas de grupo

- En Cojín se centra el último asiento. Se suaviza la pérdida de velocidad en Turbo Carritos y se revisan los tiempos de reacción de Pesca. Se ajustan el metrónomo de Taiko y la puntería del Pachinko.
- Se revisan las entradas, las ayudas de lectura y el cierre de las demás pruebas del grupo. Lista completa en docs/revision/fiesta-grupo446.

- 22 simulaciones con CPU de nivel normal en Chromium, comprobación de cinco casos tras los ajustes y pruebas de mecanismos concretos con tools/fiesta-grupo446.js. Se usaron escenas controladas para las comparativas.
- Para Claude queda medir los tiempos de reacción con mando Bluetooth y comprobar las ayudas con niños en el iPad.

## 2026-12-28 · [PR #839](https://github.com/bregmar/Kotodama/pull/839) · Fiesta · Repeticiones y desenlaces propios en 17 minijuegos

Cámara lenta sobre la jugada real, encuadre del contacto y cierre por modalidad. Reutiliza los 940 ms del letrero final, sin alterar el resultado.

- 23 simulaciones de los 17 títulos en Chromium sin errores, 25 ciclos de repetición y capturas de Kendo en tres tamaños.
- Para Claude queda probar el desenlace con mando y tacto a velocidad normal en Safari.

## 2026-12-28 · [PR #824](https://github.com/bregmar/Kotodama/pull/824) · Fiesta · Choque de manos, saludo del rival y firma de fuego en el podio

- Los aliados celebran juntos en equipos de dos y de tres. Un rival se vuelve hacia quien ganó y lo felicita.
- El dragón traza su figura de fuego. El encuadre contempla el cuerpo largo de Hakuryū y las patas de Kitsune.
- Se conserva una sola superficie de retratos. Con movimiento reducido, en empate, ante fallos de carga o con kFzParejas en 0 se preserva la salida del resultado.
- node tools/fiesta-parejas.js y node tools/fiesta-saldo.js. 39 cuadros controlados, salida y fallos de modelo y render. Comparativas GLB en Chromium a tres tamaños. El estudio termina con las mismas 14 geometrías, 22 texturas y 3 luces en ambas versiones.
- Pendiente para Claude. Probar una secuencia de 2 contra 2, 3 contra 1 y empates en iPad con mandos y audio.

## 2026-12-28 · [PR #840](https://github.com/bregmar/Kotodama/pull/840) · Fiesta · Pelaje, brocado, luz y reflejos en los estanques

Pelaje mate con luz lateral, tejidos de olas seigaiha, latón, luz del festival y reflejos del paisaje en los estanques.

- Ocho pruebas Node y 18 capturas en Chromium. En el ensayo aislado de 25 cambios de cámara se mantuvieron 12 geometrías, 3 texturas, 12 programas y 12 llamadas. Kinkaku-ji liberó las geometrías y texturas al salir.
- Para Claude queda comparar los tonos y el movimiento del agua en Safari y medir la carga en iPad.

## 2026-12-28 · [PR #833](https://github.com/bregmar/Kotodama/pull/833) · Fiesta · Mejoras para 14 puestos individuales y siete pruebas de grupo

- En Shinkansen la escena se ralentiza cerca de la estación para todos. En Sōmen caben los cuatro jugadores y se puede corregir el cuenco al comienzo. También se ajustan Hanabi, Kendama, las dos nubes y Ojito de Daruma.
- Trece puestos graduaron la reacción, la memoria y la precisión de la CPU. Flecha Veloz ya usaba el nivel. En 126 partidas aceleradas con tres semillas, sobre 42 intentos por nivel, se alcanzó el premio mayor 22 veces en fácil, 30 en normal y 37 en difícil. La muestra no predice la dificultad para una familia.
- 14 pruebas individuales con señales y márgenes propios. Se conservan los premios. La ficha de docs/revision/fiesta-premio446 explica cómo probar cada cambio.

- 21 simulaciones aceleradas con CPU en Chromium y pruebas de lógica, incluida tools/fiesta-puestos.js. Las capturas se hicieron con escenas controladas en tres tamaños.
- Para Claude queda probar las señales sin ayuda en familia, el frenado con control y los gestos táctiles en una pantalla real.

## 2026-12-28 · [PR #841](https://github.com/bregmar/Kotodama/pull/841) · Fiesta · Saldo por ronda, premios y juegos que la familia quiere revisar

El medidor local opcional registra el saldo y los premios de J1 a J4 por ronda y resume qué minijuegos revisar según las tres preguntas familiares. Permite guardar el CSV sin nombres.

- Ensayo automatizado de referencia sobre 2.41 con sonido y entradas simuladas. Kinkaku-ji llegó al podio en 100 turnos, 25 rondas y 34 minijuegos. Comprobada la descarga CSV con los cuatro saldos, el borrado y la recuperación.
- Para Claude queda validar las 74 entradas del catálogo en familia y una partida de 25 rondas con sonido, mando y tacto en un iPad real.

## 2026-12-28 · [PR #820](https://github.com/bregmar/Kotodama/pull/820) · Publicación de Kotodama 2.39 (v443) · Seis mejoras de Fiesta

- Integra #814, #815, #816, #817, #818 y #819. Celebraciones, manos, voces de victoria, luz, diez biombos, emblemas de campeón, pistas para los 74 minijuegos, controles e informe de juego en familia. Se sincronizan `sw.js` y `version.json`.
- Pasaron las 78 pruebas de Fiesta y la comprobación de sintaxis. En Chromium se actualizó desde v442, se conservó la muestra multimedia y se comprobaron los 22 archivos JS y CSS modificados sin red. La pantalla inicial abrió sin errores a 1180 × 820, 820 × 1180 y 390 × 844 con la versión 2.39.
- Para Claude quedan 25 rondas en iPad físico, con mando Bluetooth, tacto y sonido, a velocidad normal. Revisar la manga de Yukata y el guante del samurái en perfil, y contrastar las pistas con la primera partida en familia. [Guía de medición](docs/revision/fiesta-sesion444/README.md) y [resultados de las simulaciones](docs/revision/fiesta-sesion444/RESULTADOS.md).

## 2026-12-28 · [PR #825](https://github.com/bregmar/Kotodama/pull/825) · Fiesta · El despertar de los diez tableros y el camino de carpas del Kinkaku-ji

- Cada tablero cambia durante la partida con una ceremonia propia. Diez visitantes mitológicos tienen una posibilidad de aparecer y su visita se recuerda al guardar.
- Las carpas del lago abren una ruta temporal al atardecer. El camino respeta el sentido, los peajes del tablero, el consejo de ruta y la reanudación de la partida.
- Modelos de Three dibujados en código. Lámina de las diez figuras en docs/revision/fiesta-despertar445/visitantes.jpg.
- node tools/fiesta-despertar.js. Simulación de los diez grafos durante 25 rondas, reversa y movimiento reducido. Capturas a 1180, 390 y 820 px, de 821 a 831, de 727 a 736 y de 803 a 815 llamadas de dibujo respectivamente, con las mismas 75 texturas.
- Pendiente para Claude. Recorrer la ruta temporal y reanudar una partida en iPad. Revisar la iluminación con brillo bajo y la duración de la visita.

## 2026-12-28 · [PR #814](https://github.com/bregmar/Kotodama/pull/814) · Fiesta · Gestos de victoria y corrección de las patas de Kitsune y Komaun

- Separa las colas de los huesos de las extremidades. En Kitsune y Komaun el antebrazo y la mano izquierdos pasan de cero a 79 y 36 vértices de influencia dominante respectivamente.
- Coordina el gesto facial, el apoyo y la mano al celebrar. Las opciones kFzPulso y kFzRig permiten aislar los cambios.
- Se comprobaron las tres celebraciones en los 21 modelos, con 441 poses. El barrido de todas las animaciones agotó el tiempo de espera. Las nueve pruebas dirigidas en Node y 588 poses de cuatro modelos en Chromium pasaron las comprobaciones. Se revisaron también siete gestos de Tanuki y 18 de Hakuryū. Las imágenes muestran cuatro figuras en dos instantes de una misma celebración aislada.
- Pendiente para Claude. Validar el aterrizaje en el tablero con cuatro personas y el mando al cambiar de personaje.

## 2026-12-28 · [PR #836](https://github.com/bregmar/Kotodama/pull/836) · Fiesta · Diez guardianes ofrecen amuletos en las casillas azules

- Después del recuerdo compartido, cada jugador puede encontrarse con el guardián del lugar una vez por partida. Cada tablero presenta un personaje con su propio gesto y dos opciones explicadas en pantalla.
- Siete amuletos de un uso. Hay ayudas al dado normal y defensas frente al zorro o una casilla roja. El efecto se guarda y no ocupa una plaza de la bolsa. No se regalan fichas ni sellos.

- node tools/fiesta-visitas.js recorre 40 encuentros con ambas elecciones, CPU y salida, los siete efectos y la recuperación de la partida. node tools/fiesta-despertar.js comprueba los diez escenarios. Comparativas en Chromium a 1180 × 820, 820 × 1180 y 390 × 844. En la prueba de Nara el registro de errores quedó vacío y el renderizador terminó con cero geometrías y texturas.
- Para Claude queda validar los mandos en iPad, el momento de aparición con niños y la lectura en las curvas más pobladas.

## 2026-12-28 · [PR #826](https://github.com/bregmar/Kotodama/pull/826) · Fiesta · Diez retos con señales más claras y revisión jugable de los 74 minijuegos

- Revisión individual de Gran Sumo, Matcha, Bola Loca, Galope Loco, Humo de la Suerte, Yukigassen, Trompos de Festival, Kanabō, Ninjas y Protege al Daruma.
- Señal de esquiva en Sumo y encuadres que dejan libre el lanzador en Daruma y Kanabō. Ajustes en ayudas, acción y dificultad, conservando los controles de cada juego.
- Guía de los 74 títulos con resultado observado y una pregunta de prueba propia para cada juego. Ocho pares de capturas.
- 78 comprobaciones de Fiesta en Node. 74 cierres con la CPU normal en dos tandas aceleradas. Clasificaciones válidas, sin errores de consola ni controles residuales en la muestra. Seis empates de primer puesto y seis éxitos individuales perfectos.
- Pendiente para Claude. Una muestra por título no determina la diversión ni el equilibrio. Probar los diez con dos a cuatro personas en iPad, mando y tacto, y usar las preguntas del informe.

## 2026-12-28 · [PR #813](https://github.com/bregmar/Kotodama/pull/813) · Publicación de Kotodama 2.38 (v442) · Ocho mejoras de Fiesta

- Integra #805, #806, #807, #808, #809, #810, #811 y #812. Se actualizan version.json y sw.js juntos. Incluye reacciones al adelantar, apoyo en pendientes, sonido, acontecimientos de los diez tableros, 64 ajustes individuales de minijuegos, objetivos para los 74, repetición en juegos compatibles, medalla final y ajuste de la calidad bajo carga.
- Pasaron los 75 programas de prueba de Fiesta y la comprobación de sintaxis. Al migrar de v441 a v442 en Chromium se conservó la muestra multimedia y coincidieron los 49 archivos de juego modificados sin conexión. Durante el desarrollo se probaron 76 partidas automatizadas de minijuegos y una simulación de 25 rondas con 100 turnos y 34 minijuegos, con reloj acelerado, sin sonido y con dibujo parcial.
- Pendiente para Claude. Medir 25 rondas de Kinkaku-ji en iPad físico con sonido, mando y pantalla táctil en ?rendimiento=1. Guardar el CSV por ronda antes de pulsar Finalizar y comparar las rondas 1, 10, 16 y 25. Comprobar la claridad de las reglas con niños y el coste de la repetición. Las capturas y muestras de sonido están en docs/revision/fiesta-repeticion443/README.md.

## 2026-12-28 · [PR #821](https://github.com/bregmar/Kotodama/pull/821) · Fiesta · Álbum familiar con la remontada y el final más ajustado

- Al terminar la partida se puede recorrer un álbum animado con los personajes, el minijuego y las rondas reales. En las carreras cronometradas se indica la diferencia en milisegundos.
- Se conserva el mejor avance de puestos, la diferencia relativa más pequeña entre las marcas disponibles y una anécdota del tablero o los equipos. No se inventan sucesos ni se guardan vídeos. Los retratos de la tabla final usan el recorte transparente.
- El álbum viaja en el guardado de la partida. No requiere red, no cambia los premios y respeta movimiento reducido y kFzAlbum en 0.
- Prueba de posiciones, empates, diferencias, persistencia y tamaño acotado en Node. En Chromium se recorrieron las tres páginas con marcadores simulados y el panel final real, sin la escena 3D detrás, en los tres tamaños sin errores.
- Pendiente para Claude. Confirmar con mando Bluetooth que se puede pasar por todas las fotos y terminar. Probar la recuperación de un podio guardado.

## 2026-12-28 · [PR #816](https://github.com/bregmar/Kotodama/pull/816) · Fiesta · Brillo de laca, sombras de apoyo y profundidad en los tableros

- Los reflejos de las casillas cambian al girar la cámara. Las hojas reciben la luz del sol por detrás y la bruma separa el primer plano del fondo.
- Se conservan las luces y texturas de la escena. Hay dos variantes de shader adicionales. kFzBarniz en 0 permite comparar al recargar.
- Once pruebas de Node y dos escenas WebGL sin errores. Kinkaku-ji con cuatro jugadores dio 831 llamadas a 1180 × 820 y 705 a 390 × 844. Las geometrías y texturas no aumentaron frente a v442. Chūreitō se probó con una escena aislada a 820 × 1180. Tras cerrar quedaron cero geometrías y texturas en el contador.
- Pendiente para Claude. Revisar en iPad físico el primer giro de cámara y la lectura de las casillas a pleno sol.

## 2026-12-28 · [PR #832](https://github.com/bregmar/Kotodama/pull/832) · Fiesta · Ajustes de precisión, defensa y cooperación para 21 minijuegos

- 15 duelos, tres pruebas de equipo y tres de grupo. Ajustes de ventana de respuesta, cambios de turno y protección frente a pulsaciones dobles. Las banderas dejan de amagar temporalmente cuando ambos se atascan.
- Se acortaron los dos duelos más largos. Banderas se decide al alcanzar seis puntos o por ventaja en la ronda catorce. El Gato Distinto termina con tres aciertos o por ventaja en la sexta búsqueda. Se mantiene la ronda de desempate. Ambos cerraron en los tres niveles de CPU.
- Mejoras de lectura para los barriles en vertical, la separación de residuos, las pistas del gong y los pases de Kemari. Detalle en docs/revision/fiesta-duelos446.

- 21 partidas aceleradas con CPU en Chromium a 390 × 844. Sin excepciones ni indicadores residuales. Pruebas de lógica en tools/fiesta-ritmo-duelos.js, con gestos táctiles, 500 series de reciclaje y barriles y 18 000 platos de sushi.
- Para Claude queda comprobar la dificultad, la visibilidad en iPad y las pulsaciones simultáneas de dos mandos.

## 2026-12-28 · [PR #822](https://github.com/bregmar/Kotodama/pull/822) · Fiesta · Dos voces para el festival y el álbum familiar

- Dos voces sintéticas originales creadas para Kotodama, con cinco diálogos en español e inglés, cortes sincronizados y separación estéreo. No se usan grabaciones de terceros.
- Las voces comentan resultados y recuerdos. Se cancelan al cerrar la vista, silenciar o cambiar de idioma. Sin red o sin audio se conserva el juego.
- Ambiente espacial y visor local de los turnos de voz en tools/fiesta-relatos.html.
- Web Audio en Chromium a 390, 820 y 1180 px. Comprobé el relevo de 95 ms, las cinco respuestas en inglés, castellano, cambio de idioma, silencio y cierre.
- Pendiente para Claude. Escuchar con la familia en iPad. Al publicar, incluir los dos mp3 nuevos en la caché si se desea precarga sin conexión.

## 2026-12-28 · [PR #808](https://github.com/bregmar/Kotodama/pull/808) · Fiesta · Miradas, rivalidades y gestos mientras se espera el turno

- Los 18 perfiles reaccionan por separado al adelantar, recuperar el puesto o presenciar el cambio. Neko alza la pata, las aves abren las alas y Zumian recoge los puños.
- También se mueven al esperar en la plataforma. El orden usa sellos y monedas y evita celebrar cambios transitorios durante un pago.
- Escena controlada en Chromium y pruebas a 30, 60 y 120 Hz simulados. Adelantamiento, empate, cancelación de pagos, revancha por sello, espera individual, testigos, cámara libre y CPU rápida. Se comprobó la compatibilidad con los cambios de pisada.
- Pendiente para Claude. Revisar con cuatro personas si el ritmo de las respuestas resulta natural durante varias rondas. La reacción del público se activa con el PR #806.

## 2026-12-28 · [PR #823](https://github.com/bregmar/Kotodama/pull/823) · Fiesta · Pasos visibles, peajes justos y remontadas sin perder artículos

- Cada alternativa muestra el número y color de las casillas hasta el siguiente cruce. El último número tiene un marco. El atajo de carpas se identifica si está disponible.
- La CPU paga incluso cuando solo tiene una vía abierta. En difícil evita una mala llegada cuando hay otra ruta segura a un paso de diferencia.
- La recta final aporta solo lo que falta para el sello o las galletas, con límite. Desempate aleatorio para la ayuda. No se sustituyen artículos pagados ni se repite indefinidamente un robo imposible.
- node tools/fiesta-rumbo.js verifica las decisiones del cruce y la ayuda en diez mapas. En Chromium, selector aislado a 390, 820 y 1180 px, dos rutas con peaje y confirmación de saldo sin errores.
- Tras observar saldos altos en la partida de 25 rondas, reduje los regalos de la ruleta en fiesta-ruleta.js y los vinculé a fiesta-boards.js. Una victoria de grupo da 9 y el gran premio básico da 8. Comprobé los cuatro importes con los multiplicadores 1, 2, 4 y 8.
- Pendiente para Claude. Verificar legibilidad con la familia y comparar cuánto queda tras 10 y 25 rondas.

## 2026-12-28 · [PR #818](https://github.com/bregmar/Kotodama/pull/818) · Fiesta · Controles de duelo y pistas para los 74 minijuegos

- El Gato Distinto admite las nueve respuestas por palanca y cruceta. Molinetes al Viento reconoce direcciones del mando y corrige los gestos desde el lado opuesto del iPad.
- Se aclaran las 74 presentaciones, se ajusta la ayuda infantil para evitar pulsaciones imprevistas y se corrigen los casos sin malla medible en Hanetsuki y Nube Saltarina.
- Se revisaron 1.110 combinaciones de fichas con cinco modalidades y tres tamaños. Terminaron las 74 simulaciones de reglas en fácil tras corregir y repetir Hanetsuki. El ensayo acelerado omite las mallas, el sonido y el dibujo de cada fotograma. En los dos duelos se probaron los modelos, mandos virtuales y gestos táctiles.
- Pendiente para Claude. Probar con familias la dificultad y el interés por volver a jugar. El informe incluye una pregunta para cada título. Contrastar los mandos Bluetooth de cada lado del iPad.

## 2026-12-28 · [PR #827](https://github.com/bregmar/Kotodama/pull/827) · Fiesta · Mechas de pelo, brocado, sombras de apoyo y reflejos al sol

- La dirección del pelo cambia con el volumen y el tejido lleva rombos en el canal alfa de la muestra existente.
- Sombras diferenciadas para talón y puntera. En el agua, el brillo fragmentado se orienta al sol del escenario.
- Sin luces añadidas ni cambio de los modelos. Comparativas con Neko y Kitsune y materiales del juego en un estudio aislado.
- Doce pruebas de iluminación y materiales en Node. Chromium WebGL con seis acabados y cinco variantes de agua sin errores ni incremento de recursos tras 25 cuadros. En las tomas de los dos personajes se mantienen 9 llamadas, 9 geometrías y 13 texturas antes y después.
- Pendiente para Claude. Comprobar en Safari el brillo del agua al mover la cámara y la estabilidad de la trama a distancia.

## 2026-12-28 · [PR #804](https://github.com/bregmar/Kotodama/pull/804) · Publicación de Kotodama 2.37 (v441) · Diez mejoras de Fiesta

- Integra #794, #795, #796, #797, #798, #799, #800, #801, #802 y #803. Incluye materiales, luz, primeros planos y animación, fauna, sonido, resultados, cámaras de minijuegos y uso de memoria. Actualiza version.json y sw.js en una sola entrega.
- Pasaron los 69 programas de prueba de Fiesta y la sintaxis del código modificado. La migración v440 a v441 en Chromium conservó la prueba multimedia y los 24 archivos actualizados de juego coincidieron sin conexión. Durante el desarrollo se completaron 25 rondas de Kinkaku-ji con 100 turnos y 33 minijuegos, con reloj acelerado, sin sonido y con dibujo parcial.
- Pendiente para Claude. Contrastar 25 rondas en iPad físico con audio y mando en ?rendimiento=1. Guardar el CSV por ronda antes de pulsar Finalizar. Comparar tiempos y pérdidas de contexto en las rondas 1, 10, 16 y 25. Revisar en familia los 18 minijuegos sin modificación y la claridad de las instrucciones durante la primera partida.

## 2026-12-28 · [PR #829](https://github.com/bregmar/Kotodama/pull/829) · Fiesta · Carga acotada, pruebas de 25 rondas y seguimiento de las cinco sorpresas

- Precarga de seis modelos y hasta 7 MiB de GLB retenidos. Una descarga se comparte entre solicitudes concurrentes, los fallos se pueden reintentar y no se tocan las texturas en uso.
- El medidor voluntario muestra cuántas rondas se han observado con tacto, mando y contexto de audio activo, con referencias a las rondas 1, 10, 16 y 25. Leer el estado del audio no lo arranca.
- El README reúne los ocho frentes, las cinco sorpresas, sus PR, una guía de las diez ceremonias y las pruebas físicas pendientes.
- node tools/fiesta-carga.js y node tools/fiesta-medidor.js. Para 23 tamaños de GLB, 6 915 960 bytes retenidos frente a 19 072 008. Simulación de 75 minutos, reanudación, pausa y pérdida de contexto. Panel de Chromium en tres tamaños con datos de prueba. Se completaron 100 turnos automatizados sin render continuo, con mando y tacto simulados. Las capturas del medidor no son una medición de FPS.
- Integración local de los nueve PR. Pasaron 84 comprobaciones y dos recorridos de 25 rondas en Chromium. El último incluyó 34 minijuegos y duelos, audio activo en las 25 rondas y regreso al menú sin errores. El README incluye la galería, ambos idiomas y la comparativa de ruletas. Persisten saldos altos en el modelo.
- Pendiente para Claude. Completar las 25 rondas en iPad físico con audio, mandos y tacto. Usar la lista de comprobación del README y conservar los CSV.

## 2026-12-28 · [PR #817](https://github.com/bregmar/Kotodama/pull/817) · Fiesta · Un biombo por tablero y un abanico para el campeón

- Dibuja diez panoramas de papel e ilustraciones propias, con seis hojas que comparten una textura. Cada uno evoca el lugar donde terminó la partida.
- Una pieza articulada se abre al llegar el campeón. Hay 23 combinaciones de emblema y color. Se conserva el salto de la secuencia y el movimiento reducido. kFzBiombo en 0 desactiva el nuevo acabado.
- Se probaron diez estampas y 23 abanicos en nueve puntos de apertura y cierre. Comparación con Neko en la tarima de Kinkaku-ji, en una escena aislada sin rótulos ni confeti. El abanico suma una llamada de dibujo y una textura en esa escena.
- Pendiente para Claude. Revisar la ceremonia completa con el confeti, los rótulos y el nombre del ganador en las dos orientaciones del iPad.

## 2026-12-28 · [PR #835](https://github.com/bregmar/Kotodama/pull/835) · Fiesta · Cruce peatonal y expreso al templo en Shibuya

- Al caer en el centro, el semáforo se pone en verde y la multitud propone una salida. Se ven el rumbo, los pasos y la opción de quedarse. La estrella del cruce permite avanzar hasta tres pasos. Se respetan la reversa, peajes y casillas marcadas.
- En la estrella del tren, el jugador viaja en la ventanilla de un expreso con paisaje, señales de estación y campanadas. El destino queda a dos pasos del templo incluso en reversa. Hay una versión breve para movimiento reducido.

- node tools/fiesta-cruce.js pasa con ambos sentidos y diez semillas. Se comprobaron la renuncia, el camino, los bloqueos, el cierre y el destino. Las seis parejas de capturas se tomaron en Chromium con el tablero 3D a 1180 × 820, 820 × 1180 y 390 × 844.
- Para Claude queda contrastar en el iPad la duración del viaje, el sonido y la selección con mando.

## 2026-12-28 · [PR #828](https://github.com/bregmar/Kotodama/pull/828) · Fiesta · Foto de meta a cámara lenta y seguimiento de los dos finalistas

- En Carritos el margen oficial de hasta 150 ms activa un segundo ángulo con frenada progresiva y una pausa. El tiempo decide la clasificación sin volver a ejecutar la física. Un empate se conserva.
- La cinta guarda suspensión, posición lateral, inclinación del piloto y balanceo en un máximo de 90 muestras. El volante se integra en el mismo lote de la carrocería y el confeti deja las caras despejadas.
- En las repeticiones de grupo compatibles, una puntuación ajustada conserva a ambos finalistas dentro del encuadre y frena la acción antes del veredicto. Respeta el modo de movimiento reducido.
- node tools/fiesta-fotometa.js y node tools/fiesta-toma.js. Casos de 1, 150 y 151 ms, empate triple y carrera agotada. En Chromium dos modelos reales con pulsaciones controladas terminaron con 87 ms de diferencia antes y después. Tres tamaños de pantalla sin errores.
- Pendiente para Claude. Probar una llegada ajustada de cuatro personas y el cambio de orientación en el iPad.

## 2026-12-28 · [PR #795](https://github.com/bregmar/Kotodama/pull/795) · Fiesta · Primeros planos del turno y vuelo de Hakuryū

- La cámara de turno reserva espacio para las figuras que comparten casilla y el salto al cobrar. Mantiene el sondeo de laderas y el control manual. Hakuryū recoge la órbita con su propio resorte y se asoma de tres cuartos.
- Pendiente para Claude. Validar en iPad físico el paso del saludo al dado y el giro manual en las laderas. Se conserva el apagado de cámara con `kFzCam`.

## 2026-12-28 · [PR #815](https://github.com/bregmar/Kotodama/pull/815) · Fiesta · Timbres de voz y articulación de las victorias en dos idiomas

- Añade una resonancia propia a cada uno de los 18 personajes con voz y al zorro, a partir de las grabaciones del proyecto. Las vocales mantienen cuerpo y se suaviza la sibilancia sin modificar las pausas.
- La envolvente y la boca comparten el tiempo de la toma. Los gestos breves y las firmas de selección conservan su recorrido de audio. kFzTimbre en 0 restaura el tratamiento anterior.
- Pruebas de dicción y mezcla más 36 frases de victoria en Web Audio de Chromium, una por figura e idioma. Se conservó la duración y el máximo absoluto de las muestras fue 0,811. Los gráficos y los WAV comparan cuatro tomas aisladas. No hay nuevas grabaciones ni servicios externos.
- Pendiente para Claude. Escuchar las voces en altavoces de iPad y auriculares Bluetooth durante una partida con música.

## 2026-12-28 · [PR #807](https://github.com/bregmar/Kotodama/pull/807) · Fiesta · Pisadas en pendiente y movimiento de orejas, ropa y colas

- Ajusta apoyo de los pies y reparto del peso al recorrido real, las subidas y las bajadas. Se suspende en traslados especiales.
- Integra el movimiento secundario con la zancada, la mirada y la vuelta al reposo sin alargar las extremidades.
- Se probaron 126 recorridos sintéticos y doce perfiles de movimiento secundario. Comparativa sobre una rampa controlada con los modelos reales de Neko, Kitsune, Ryū y Kodama. Pasaron las regresiones de zancada, memoria de caras, espera, pausa, viaje y recepción.
- Pendiente para Claude. Revisar en el iPad las pendientes de los puentes y los cambios de dirección en las casillas compartidas. kFzTerreno en 0 permite aislar la adaptación del apoyo.

## 2026-12-28 · [PR #819](https://github.com/bregmar/Kotodama/pull/819) · Fiesta · Protección del mando entre escenas e informe familiar por minijuego

- Evita que el último toque del mando active Salir al entrar en un minijuego o busque una plaza al cerrar la partida. Se conservan los menús de pausa y los controles al aparecer.
- Gestiona los errores de Web Audio al decodificar una pista incompleta en música, premios, tienda y final de prueba. Incluye las pistas de RPG que precarga la aplicación al abrir. No se cambian archivos de sonido.
- El panel opcional ?rendimiento=1 anota por separado la duración, las entradas y los fallos de cada minijuego. Se pueden valorar las ganas de repetir, la comprensión y la dificultad, y guardar un CSV local sin nombres. Las capturas usan respuestas simuladas.
- Pasaron las pruebas de almacenamiento y recuperación del medidor, con 25 rondas simuladas. En Chromium se comprobaron 25 cambios de escena con 25 acciones y cero salidas accidentales. Con tres respuestas de audio vacías se pasó de tres errores sin gestionar a cero.
- Al combinar #814 a #819 pasaron las 78 pruebas de Fiesta. Terminaron dos partidas aceleradas de 25 rondas con entradas simuladas y sin dibujar los fotogramas. La última cubrió 100 turnos y 38 minijuegos sin errores registrados. Se midieron 2.961 poses en 21 modelos y se revisaron por separado Tanuki y Hakuryū. [Comparativas y límites de la prueba](docs/revision/fiesta-sesion444/RESULTADOS.md).
- Pendiente para Claude. Hacer 25 rondas en Kinkaku-ji a velocidad normal, con música, altavoces del iPad y mando Bluetooth junto a un jugador táctil. Exportar los dos informes antes de Finalizar. Ver la guía de prueba en docs/revision/fiesta-sesion444/README.md.

## 2026-12-28 · [PR #793](https://github.com/bregmar/Kotodama/pull/793) · Publicación de Kotodama 2.36 (v440) · Siete mejoras de Fiesta

- Integra #786, #787, #788, #789, #790, #791, #792. Sincroniza version.json y sw.js en v440. Pasaron los 60 programas de prueba de Fiesta y la sintaxis de todos los archivos JavaScript modificados. Se compararon 3.000 partidas simuladas por reglamento, se completaron 16 partidas de minijuegos en Chromium y se verificó la lógica de diez rondas de Shibuya con cuatro CPU, 40 turnos y 11 minijuegos, sin dibujar cada fotograma. Los cuatro terminaron con sello. Se probaron 104 combinaciones de toma e idioma sin saturación en la muestra y 144 repartos de oro en cuatro formatos. La migración local de v439 a v440 conservó la caché multimedia y los 13 archivos de juego quedaron disponibles sin conexión. Las capturas son de Chromium. Queda la medición en iPad físico.
- Pendiente para Claude. Probar 25 rondas en Kinkaku-ji en iPad físico con sonido y mando. Guardar la sesión en CSV y comparar el rendimiento en las rondas 10, 16 y 25.

## 2026-12-28 · [PR #792](https://github.com/bregmar/Kotodama/pull/792) · Fiesta · Un solo plano para el pan de oro y nuevos efectos de Fuji y Yasaka

- Tres hojas vuelan desde el pabellón en arcos escalonados y marcan sus casillas. El encuadre se adapta a la cámara y la pantalla. Se corrige el rectángulo de terreno visible bajo el mar en los planos altos. El Fuji avisa de un cambio de clima con luz o viento. El rugido empuja la cámara sin deformar el templo ni sacudirlo al azar.
- Pendiente para Claude. Revisar el paso de una ronda a otra en dispositivo físico con rotación manual y vista vertical.

## 2026-12-28 · [PR #810](https://github.com/bregmar/Kotodama/pull/810) · Fiesta · Diez acontecimientos de cielo y viento para los tableros

- Farolillos, carpas de tela, cometas, fénix, barcas, tambores, mariposas, tren, ciervos de luz y cristales. Seis variantes por escenario y una versión de gala desde la tercera visita.
- La ráfaga llega al follaje, al césped y al agua. Se añade bruma sin luces extra. Se oculta al mirar el mapa y se respeta el movimiento reducido.
- Ocho pruebas de regresión y diez escenas WebGL aisladas. Fuji y Kinkaku-ji se probaron completos con tres tamaños y entre 388 y 700 llamadas de dibujo. Al cerrar quedaron cero geometrías y texturas registradas. Máximo nueve apariciones espaciadas en 25 rondas simuladas.
- Pendiente para Claude. Comprobar el ritmo de aparición y el consumo en iPad real. El PR #806 aporta la respuesta sonora. Se puede desactivar con kFzPanorama en 0.

## 2026-12-28 · [PR #794](https://github.com/bregmar/Kotodama/pull/794) · Fiesta · Pelaje mate, plumas, escamas, seda y armadura lacada

- La orientación del tejido modula el reflejo en primer plano y se atenúa a distancia. El casco y la armadura del Samurái separan laca y metal. El cascabel de Neko queda separado del pelaje. Se reutiliza una sola textura de 256 px, sin añadir muestras ni mallas.
- Pendiente para Claude. Comprobar el detalle del pelo en movimiento en el iPad físico y la transición a la vista general. `kFzPlush` conserva su opción de apagado.

## 2026-12-28 · [PR #791](https://github.com/bregmar/Kotodama/pull/791) · Fiesta · Llegar al primer sello y saber cuánto quedará en la tienda

- Tanuki anticipa el saldo y el coste del objetivo antes de confirmar. La CPU conserva lo necesario para el sello o las siguientes galletas, y evita comprar portales que no usa. Se ajustan las tarifas según mapa y duración. En partidas nuevas cortas de Shibuya cada participante recibe dos dados triples sin volver a entregarlos al recargar.
- Pendiente para Claude. Contrastar la duración y la disponibilidad de fichas de Nara y Shibuya con partidas familiares, incluidas las ventajas y los objetos.

## 2026-12-28 · [PR #811](https://github.com/bregmar/Kotodama/pull/811) · Fiesta · Mecánicas y ayudas propias para 64 minijuegos

- Rediseña los 18 juegos pendientes y afina los otros 46 que sólo habían recibido un ajuste general. Incluye la red de Pesca-Pez, la recarga por flores en Arrozal, carriles de viento en Ninjas y un escudo que se gana en Sōmen.
- Actualiza las instrucciones táctiles y de mando. El informe enlazado detalla cada título, su regla y su resultado.
- Pasaron 25 pruebas de Node y 76 simulaciones de Chromium móvil, una por cada uno de los 74 títulos y dos repeticiones. No quedaron controles residuales. Se midieron 25 238 posiciones de etiquetas en 64 juegos, todas dentro de la pantalla con 2 px de tolerancia. Las fotos muestran tres juegos en tres tamaños sin sombras dinámicas ni posprocesado.
- Pendiente para Claude. Contrastar los tiempos de reacción y la dificultad con la familia en iPad y los mandos reales. Los otros diez juegos sirvieron de control y ya tenían ajustes individuales.

## 2026-12-28 · [PR #790](https://github.com/bregmar/Kotodama/pull/790) · Fiesta · Ocho minijuegos de premio con gestos, cámaras y mecánicas propias

- Suzu deja la cara despejada. Temizu corrige el orden del cucharón y Mochimaki permite capturar el último mochi. Omikuji admite tocar cada cajón. Farolito evita cobros dobles, Grulla permite repetir desde la flecha fallada y Bonsái conserva sus brotes en plano. Té sin Derramar alinea la bandeja con Hakuryū y muestra el sentido del viento. Arte y encuadres propios para cada uno.
- Pendiente para Claude. Repetir con tacto y mandos físicos en iPad, sobre todo los cajones de Omikuji y la bandeja del dragón.

## 2026-12-28 · [PR #796](https://github.com/bregmar/Kotodama/pull/796) · Fiesta · Luz del escenario sobre los personajes de la partida

- El borde iluminado sigue al sol de cada escenario. Un rebote cálido conserva la lectura de la cara de noche y el efecto se atenúa a distancia. Los materiales propios de Tanuki y Hakuryū comparten esa luz. Los retratos conservan su iluminación independiente. No se crean luces adicionales ni nuevas pasadas.
- Pendiente para Claude. Validar en el iPad físico la fluidez de las escenas de noche y el regreso al tablero. El efecto se desactiva con `kFzLook`.

## 2026-12-28 · [PR #812](https://github.com/bregmar/Kotodama/pull/812) · Fiesta · Presentación por minijuego y repetición de la última jugada

- Asocia 74 objetivos breves y seis motivos de color a las presentaciones y desenlaces. Añade anticipación de la mirada y un arco suave en el acercamiento al podio.
- En juegos compatibles con reloj y personajes visibles, la última jugada se repite durante el aviso de fin. Sólo se conservan 16 imágenes reducidas del propio juego, en memoria y sin guardarlas. Se descarta ante sobrecarga, giro de pantalla o movimiento reducido.
- Se probaron los 74 identificadores, 25 ciclos de captura y liberación, y Lluvia de Luces en Chromium a tres tamaños. Las fotos comparan momentos equivalentes de partidas distintas. En la copia local combinada pasaron 75 pruebas de Fiesta en Node. La galería README enlaza los ocho trabajos, sus capturas y el audio.
- Pendiente para Claude. Revisar la carga de la repetición en iPad físico. Se desactiva con kFzRepetir en 0 y los carteles con kFzCarteles en 0. Validar junto con los PR #805 a #811 antes de publicar.

## 2026-12-28 · [PR #789](https://github.com/bregmar/Kotodama/pull/789) · Fiesta · Un saludo distinto para el viajero y para quien lo recibe

- Se alterna quién habla en cada encuentro. Se combinan tomas breves del propio reparto con el sonido característico del compañero. Dos entonaciones conservan el reloj de los labios. La pausa, los avisos prioritarios y la salida descartan respuestas tardías.
- Pendiente para Claude. Escuchar en un iPad con voces en español e inglés, con música y narración activas.

## 2026-12-28 · [PR #788](https://github.com/bregmar/Kotodama/pull/788) · Fiesta · Arces, cedros y jardines con ramas y copas propias

- Se rehacen ocho modelos de árboles con siluetas irregulares y movimiento de las puntas. Se conservan las raíces, la posición original, las semillas y los adornos. Se respeta el movimiento reducido.
- Pendiente para Claude. Medir el coste de las nuevas siluetas en Safari con un iPad físico.

## 2026-12-28 · [PR #806](https://github.com/bregmar/Kotodama/pull/806) · Fiesta · Voces con respiración, cascadas en el espacio y público reactivo

- Articula 36 gestos de voz con resonancia nasal, aire y transición entre vocales. Conserva la duración de las frases y el reloj labial.
- Sitúa la cascada según la cámara, con respaldo estéreo. Añade diez respuestas acústicas para los sucesos del tablero y reacciones ante pérdidas de puntos, remontadas y victorias.
- Se comprobaron los gestos, la entonación, la dicción, el público, la mezcla y los nuevos eventos. Chromium sintetizó los diez ambientes sin saturación en la prueba aislada. Se incluyen dos WAV y formas de onda comparables a tres tamaños.
- Pendiente para Claude. Escuchar con los altavoces del iPad y con auriculares. Integrar junto con los sucesos de los mapas y los adelantamientos de tablero para oír esos dos eventos durante la partida.

## 2026-12-28 · [PR #799](https://github.com/bregmar/Kotodama/pull/799) · Fiesta · Intercambia miradas y gestos entre personajes cercanos

- Se cruzan las miradas de dos jugadores cercanos y disponibles. Alternan quién invita y quién responde, con 18 perfiles y altura de ojos calculada para cada figura.
- La conversación dura hasta 1,72 s y cede ante el dado, movimiento y premios. Corrige un cálculo de expresión que recibía valores no válidos al dar un premio.
- Pendiente para Claude. Combinar con el PR #797 para oír las respuestas. Comprobar en el iPad cruces y esperas con cuatro jugadores, con y sin movimiento reducido.

## 2026-12-28 · [PR #787](https://github.com/bregmar/Kotodama/pull/787) · Fiesta · Miradas, paso lateral y saludos al compartir casilla

- Las fichas anticipan el giro con la mirada, se apartan en el cruce y se saludan al llegar en vez de caerse al azar. Los 18 perfiles distinguen al hablante del oyente. Se conserva la pausa de llegada y se admite una única reacción de voz.
- Pendiente para Claude. Comprobar el audio integrado al llegar y al cruzarse en iPad físico.

## 2026-12-28 · [PR #805](https://github.com/bregmar/Kotodama/pull/805) · Fiesta · Recuperar el detalle al repetir juegos exigentes

- Reutiliza los vectores y cuaterniones del balanceo y evita registrar dos veces al mismo personaje.
- Ajusta antes el búfer de efectos bajo carga, añade un nivel intermedio y recuerda el coste de cada minijuego durante la partida. La interfaz se mantiene a resolución nativa.
- Los ensayos de presupuesto y margen pasaron 25 series cada uno. Con intervalos simulados de 25 ms el primer ajuste pasó de 180 a 96 cuadros, con cinco superficies como máximo y ninguna pendiente al salir. Se recuperó el ancho de 2145 px en tablero y al estabilizarse. Capturas de diagnóstico en Chromium.
- Pendiente para Claude. Contrastar los tiempos de cuadro, la temperatura y la nitidez con 25 rondas en iPad físico. La opción kFzRitmoGPU en 0 permite comparar con el comportamiento clásico.

## 2026-12-28 · [PR #786](https://github.com/bregmar/Kotodama/pull/786) · Fiesta · Recuperar la calidad del tablero tras un minijuego exigente

- Cada escena conserva su nivel de efectos por separado. Una escena lenta reduce antes los pases de desenfoque y puede pasar a renderizado directo. Los fallos de GPU mantienen la protección global.
- Pendiente para Claude. Registrar fotogramas y memoria en una partida larga en iPad. La simulación comprueba la política de calidad, no mide FPS reales.

## 2026-12-28 · [PR #802](https://github.com/bregmar/Kotodama/pull/802) · Fiesta · Apoyo al frenar, ajuste de palmas y transición de carrera a reposo

- Compensa el movimiento horizontal del tobillo sobre el suelo al caminar, correr y frenar, incluso cuando la ficha cambia de rumbo. El recorrido y las colisiones quedan intactos.
- Ajusta el apoyo de las plantas, la flexión de rodillas y el giro de las palmas desde el codo. Elimina el paso de andar que interrumpía la transición entre carrera y reposo.
- Pendiente para Claude. Revisar el paso a velocidad natural en iPad, con especial atención a los cambios de dirección y a los distintos tamaños de personaje.

## 2026-12-28 · [PR #809](https://github.com/bregmar/Kotodama/pull/809) · Fiesta · El retrato de la selección acompaña al campeón en el podio

- La medalla usa el retrato y los motivos del selector y mantiene el sello de victoria. Si la imagen falla, se conserva el sello de laca.
- En un teléfono horizontal, la ficha con nombre, monedas y sellos queda al lado del retrato. Se respeta la opción de movimiento reducido.
- Se decodificaron 19 retratos en Chromium. La prueba aislada usa la capa final del juego, un recorte de Neko y un escenario de referencia. A 844 × 390, el rótulo termina a 119 px en vez de 335 px, con el personaje desde 203 px. También se revisaron 390 × 844 y las dos orientaciones de iPad.
- Pendiente para Claude. Confirmar la lectura sobre el escenario 3D con los nombres de la familia y la salida por mando. Se puede desactivar con kFzMedalla en 0.

## 2026-12-28 · [PR #785](https://github.com/bregmar/Kotodama/pull/785) · Publicación de Kotodama 2.35 (v439) · Siete mejoras de Fiesta

- Integra #778, #779, #780, #781, #782, #783, #784. Sincroniza version.json y sw.js en v439. Pasaron las 53 pruebas de Fiesta y la comprobación de sintaxis. La simulación acelerada de la lógica de rutas y turnos de Kinkaku-ji terminó 25 rondas con 100 turnos y 37 minijuegos y duelos, sin errores, sin dibujar el 3D ni reproducir sonido. En la escena WebGL aislada, 25 entregas de sellos con cinco saltos pasaron de 300 geometrías y 26 texturas retenidas a 0 y 1. Se comprobó la salida al menú en tres tamaños, y la migración local desde v438 conservó la caché multimedia y los 11 archivos del juego modificados sin conexión. Las siete ramas aportan 48 capturas.
- Pendiente para Claude. Probar 25 rondas en Kinkaku-ji en iPad físico con sonido y mando. Guardar la sesión en CSV y comparar el rendimiento en las rondas 10, 16 y 25.

## 2026-12-28 · [PR #784](https://github.com/bregmar/Kotodama/pull/784) · Fiesta · Llegar al templo con fichas suficientes tras los peajes

- En cada cruce se señala la letra de la mejor ruta viable al precio actual, la distancia y los peajes de todo el recorrido. La CPU normal reserva la compra al tomar un peaje y la difícil mira también los siguientes. Se conserva el azar del nivel fácil y la elección de las familias. En Nara se distingue entre buscar galletas y entregarlas.
- Pendiente para Claude. Contrastar la comprensión de las rutas en familia y los saldos reales a 10 y 25 rondas antes de ajustar las recompensas.

## 2026-12-28 · [PR #801](https://github.com/bregmar/Kotodama/pull/801) · Fiesta · Aves, vegetación reactiva y reflejos en los diez tableros

- Anima el pico, la cola y el parpadeo con un pequeño acontecimiento por especie en los diez tableros. La vegetación cercana responde al paso de las aves.
- Ajusta el agua al cielo y dibuja los reflejos de los pabellones de Kinkaku-ji y Ginkaku-ji sin duplicar la geometría.
- Pendiente para Claude. Integrar con el PR #797 para oír el aterrizaje. Revisar la respuesta visual al recorrer los diez tableros y medir el rendimiento en iPad físico.

## 2026-12-28 · [PR #783](https://github.com/bregmar/Kotodama/pull/783) · Fiesta · Cuatro puestos del festival con señales de precisión y cámara adaptada al tacto

- Takoyaki completa el giro antes de mover los palillos y muestra el tiempo en un aro. Kingyo enseña los peces en agua translúcida con ondas al entrar la red. Shateki señala seis aciertos y separa los juguetes de las baldas. Kakigōri permite seguir el vaivén completo y marca ambos cortes del hielo.
- Pendiente para Claude. Comprobar el alcance de los controles táctiles y la precisión del mando en los cuatro puestos en iPad físico.

## 2026-12-28 · [PR #782](https://github.com/bregmar/Kotodama/pull/782) · Fiesta · Un plano continuo para el monje y una estampa de viaje

- La cámara prepara la llegada antes del salto, acompaña la caligrafía según el tiempo transcurrido y termina con el saludo. La postal animada distingue los sellos de cada jugador y usa una ilustración propia según el lugar mientras carga la foto o falta conexión. Se conserva el botón de recuerdo, el salto y la opción de movimiento reducido.
- Pendiente para Claude. Revisar el encuadre del monje en iPad durante la caligrafía completa y comparar las estampas en horizontal y vertical.

## 2026-12-28 · [PR #803](https://github.com/bregmar/Kotodama/pull/803) · Fiesta · Diez minijuegos afinados y revisión individual de los 74

- Mejoras propias para Linternas, Taiko, Pesca, Gomi, Shinkansen, Agua Pura, Memoria, Mikoshi, Mochis y Farolito. Se revisan la última jugada, la cámara, la dificultad de las CPU y la claridad del resultado.
- La cámara correctiva está disponible en 53 juegos, siete de ellos con ajuste propio. Otros 18 conservan sus cámaras y mecánicas. Se incluye el resultado individual de los 74 juegos.
- Pendiente para Claude. Probar individualmente con personas y mandos el arte, el reto y la respuesta a los controles. Confirmar fluidez y encuadres en iPad real.

## 2026-12-28 · [PR #781](https://github.com/bregmar/Kotodama/pull/781) · Fiesta · La grada responde al empate y el estanque al salto de la carpa

- La grada contesta desde la zona del personaje que empata. El personaje puede reaccionar con su voz de sorpresa sin interrumpir frases ni la cuenta final. Las carpas dejan una onda y gotas estéreo en función de su distancia. Se reutilizan las voces y sonidos sintetizados del proyecto.
- Pendiente para Claude. Escuchar la mezcla en altavoces de iPad, con voces en español y en inglés durante una remontada.

## 2026-12-28 · [PR #780](https://github.com/bregmar/Kotodama/pull/780) · Fiesta · Retirar los recursos de la mesa y el sello del monje

- La mesa, el tintero, el papel y el resto de accesorios de la ceremonia se liberan de una vez al terminar o saltarla. El sello de madera temporal también libera sus materiales. Se conserva la marca en la casilla y el registro en el libro.
- Pendiente para Claude. Volver a medir la memoria de Safari con 25 rondas reales. El ensayo de la mesa no mide los FPS ni el consumo total del dispositivo.

## 2026-12-28 · [PR #800](https://github.com/bregmar/Kotodama/pull/800) · Fiesta · Cámara, celebraciones y cobro en el podio de minijuegos

- La cámara baja al alzar el puño y vuelve a la cara. La pose depende de la racha, la revancha, el empate o el equipo. La iluminación del retrato se restaura al regresar al tablero.
- La luz anticipa el resultado. Una corona y dos espigas enmarcan al ganador y el vuelo de la moneda termina con el saldo. Respeta el salto y la reducción de movimiento, sin tiempo de espera adicional.
- Pendiente para Claude. Probar en iPad el regreso al tablero con mando y táctil y revisar las coronas en empates de cuatro jugadores.

## 2026-12-28 · [PR #779](https://github.com/bregmar/Kotodama/pull/779) · Fiesta · Carpas moteadas, nenúfares y azaleas de los jardines

- Añadimos aletas y ojos a las carpas de cuatro mapas, flores de doble corona y hojas abiertas en cinco estanques y azaleas en siete tableros. Cambian también las corolas de los senderos.
- Pendiente para Claude. Medir el coste del follaje y los reflejos en el iPad físico, con atención a los primeros planos.

## 2026-12-28 · [PR #778](https://github.com/bregmar/Kotodama/pull/778) · Fiesta · Mirada y postura al recibir un premio

- Los ojos reflejan la llegada del premio y las palmas y rodillas acompañan la recogida con 17 perfiles. Separamos sonrisa y pómulos y ajustamos el apoyo de los pies.
- Pendiente para Claude. Comprobar el apoyo y las expresiones con los modelos de cuerpo largo en iPad físico.

## 2026-12-28 · [PR #797](https://github.com/bregmar/Kotodama/pull/797) · Fiesta · Voces al cruzar miradas y respuestas sonoras del paisaje

- Dos gestos de voz originales por cada uno de los 18 personajes con voz. Se sincronizan con los labios, se alternan y dejan paso a los diálogos. Añade el timbre propio al recibir un goshuin.
- El aterrizaje de las aves responde al material del tablero, la distancia y la posición de la cámara. No se altera el azar de los dados.
- Pendiente para Claude. Integrar con los cambios de miradas y fauna para habilitar ambos eventos. Ajustar el volumen con auriculares y altavoz de iPad en una partida real.

## 2026-12-28 · [PR #777](https://github.com/bregmar/Kotodama/pull/777) · Publicación de Kotodama 2.34 (v438) · Fiesta y reparación de Matcha

- Integra #769, #770, #771, #772, #773, #774, #775 y #776. Actualiza version.json y sw.js a 438. Pasaron 50 pruebas de Fiesta y la migración local de la caché desde v437 con 19 archivos verificados sin conexión. Tras detectar un error en la tercera simulación de 25 rondas se reparó Matcha y se probaron por separado sus cuatro fases, el marcador y la retirada de controles.
- Pendiente para Claude. Probar Kinkaku-ji 25 rondas en iPad físico con sonido y mando, guardar el CSV por ronda antes de finalizar la medición y revisar las rondas 16 y 25. Guía en docs/revision/fiesta-sesion438/README.md.

## 2026-12-28 · [PR #776](https://github.com/bregmar/Kotodama/pull/776) · Fiesta · Recupera los cuatro pasos de Matcha y evita que sus controles tapen el tablero

- El panel de Matcha leía S0 fuera de su ámbito y lanzaba una excepción al empezar a calentar. Ahora recibe la lista de participantes del minijuego y al salir de la preparación retira la guía, los botones y las teclas activas, incluso si se interrumpe una fase.
- Pendiente para Claude. Probar una partida en iPad con entrada táctil y otra con mando, en particular la sustitución del botón único por las dos flechas al batir.

## 2026-12-28 · [PR #798](https://github.com/bregmar/Kotodama/pull/798) · Fiesta · Reutiliza el mapa de sombras al volver del minijuego

- Reutiliza la superficie de sombras entre dos escenas compatibles. Se redibuja con la cámara y el sol correctos y se conserva la liberación al salir.
- Evita recorrer dos veces los mismos materiales del tablero. En el ensayo WebGL de 25 cambios de escena y regreso se pasó de 26 superficies creadas a 1 y el máximo simultáneo bajó de 2 a 1.
- En caras.js las fichas comparten los datos fijos del iris y de las expresiones. Sus gestos y recursos de GPU siguen separados. En cuatro figuras repetidas se evitaron 8,21 MiB en copias de esas tablas.
- En la simulación de Kinkaku-ji se completaron 25 rondas con cuatro CPU, 100 turnos y 33 minijuegos. Cero geometrías y texturas al cerrar. Reloj acelerado, sin audio y con dibujo parcial, antes de añadir la optimización de las caras.
- Pendiente para Claude. Contrastar en iPad físico una partida de 25 rondas con cuatro jugadores, sombras, audio y minijuegos. Revisar memoria, temperatura y tiempo de fotograma.

## 2026-12-27 · [PR #775](https://github.com/bregmar/Kotodama/pull/775) · Fiesta · Planos de victoria y empates para 16 duelos y seis minijuegos de equipo

- La cámara sigue a los ganadores al terminar la partida y conserva al grupo en cuadro cuando empatan. Un rótulo identifica el resultado de cada juego durante la celebración.
- Pendiente para Claude. Revisar el paso al reparto de fichas en iPad vertical con dos mandos y verificar un empate de grupo. Integrar junto al PR #772 para que el mazo quede en el suelo.

## 2026-12-27 · [PR #774](https://github.com/bregmar/Kotodama/pull/774) · Fiesta · Diez diseños de campanillas de viento para los jardines de los tableros

- Cada tablero recibe un diseño de fūrin con forma, colores y colgante propios. La campana y el papel se mecen con distinta amplitud. La escena expone sus ubicaciones al ambiente sonoro.
- Pendiente para Claude. Comparar la visibilidad de los colgantes al hacer zoom en los diez mapas y medir el coste en iPad físico.

## 2026-12-27 · [PR #773](https://github.com/bregmar/Kotodama/pull/773) · Fiesta · Miradas entre jugadores y gestos al compartir un premio o una pérdida

- Los jugadores siguen a quien está hablando y reaccionan a las ganancias y pérdidas de sus compañeros. La mirada se mantiene en las pausas de la voz. Los dados y los premios conservan el foco cuando es su momento.
- Pendiente para Claude. Probar una conversación seguida de una tirada y comprobar en iPad que la mirada regrese sin saltos al dado.

## 2026-12-27 · [PR #772](https://github.com/bregmar/Kotodama/pull/772) · Fiesta · Corrige las ventajas de la CPU en Arrozal y Ninjas y ajusta dos finales de equipo

- En Arrozal la CPU respeta la velocidad del jugador, reserva destinos y frena. En Ninjas el guardia observa posiciones y tarda en reaccionar según la dificultad. En Kanabō se completan los saltos tras la última expulsión y en Daruma el bloqueo dura lo mismo en ambas orientaciones.
- Pendiente para Claude. Contrastar la dificultad de Ninjas en 2 contra 1 con personas y mandos reales. La pareja de CPU ganó 35 de 100 en horizontal y 44 de 100 en vertical.

## 2026-12-27 · [PR #771](https://github.com/bregmar/Kotodama/pull/771) · Fiesta · Apoyo de las plantas, contrapeso y frenadas al caminar y correr

- Se calibra la zancada de cada modelo con 16 muestras tomadas durante la carga. Los pies recuperan altura, los hombros acompañan el paso contrario y el cuerpo responde al giro y la frenada sin escalar las extremidades.
- Pendiente para Claude. Revisar el deslizamiento de las plantas en pasos rápidos del tablero en iPad. El recorrido está limitado para proteger las rodillas.

## 2026-12-27 · [PR #770](https://github.com/bregmar/Kotodama/pull/770) · Fiesta · Aplausos por filas y campanas al paso del viento

- Dos gradas responden al resultado con palmadas y reflejos estéreo distintos en empate, revancha, equipo y racha. Los fūrin del camino suenan según la distancia, la cámara y el viento del jardín.
- Pendiente para Claude. Probar la mezcla en altavoces y con Bluetooth. Las campanillas se activan al integrar el jardín de esta serie y no interrumpen la lectura del mapa.

## 2026-12-27 · [PR #769](https://github.com/bregmar/Kotodama/pull/769) · Fiesta · Reduce el trabajo por cuadro y mide las caídas de ritmo por ronda

- Se retiran materiales y lotes que salen de la escena antes del cierre del minijuego. Las figuras flexibles se actualizan al dibujarse y se evita recorrer todo el tablero una vez extra por cuadro. El medidor opcional separa tablero y minijuegos en un gráfico por ronda.
- Pendiente para Claude. Probar 25 rondas de Kinkaku-ji en el iPad físico y guardar el CSV por ronda antes de pulsar Finalizar.

## 2026-12-27 · [PR #768](https://github.com/bregmar/Kotodama/pull/768) · Publicación de Kotodama 2.33 (v437) · Fiesta

- Integra #762, #763, #764, #765, #766 y #767. Se actualizan version.json y sw.js a 437. Pasaron 45 pruebas de Node, la migración de caché sin red y una partida acelerada de Kinkaku-ji de 25 rondas con cuatro CPU, 100 turnos y 44 minijuegos. Volvió al menú sin errores. Se mantienen los guardados, las invitaciones y la portada.
- Pendiente para Claude y pruebas en dispositivo. Medir la partida en un iPad con ?rendimiento=1, el sonido activo y el renderizado continuo. La simulación acelerada comprueba la lógica. Las capturas WebGL se hicieron aparte.

## 2026-12-27 · [PR #767](https://github.com/bregmar/Kotodama/pull/767) · Fiesta · Entonación según las sílabas y posición de la voz en el tablero

- La voz sigue los acentos de cada grabación y su lugar en pantalla. El movimiento de la boca comparte el reloj de las frases. Si falta una toma, se intenta otra del mismo evento dentro de su plazo.
- Pendiente para Claude y pruebas en dispositivo. Escuchar reacciones encadenadas en los altavoces del iPad y en auriculares Bluetooth.

## 2026-12-27 · [PR #766](https://github.com/bregmar/Kotodama/pull/766) · Fiesta · Encuadres y metas propias para los 14 minijuegos de premio

- Cada puesto de premio encuadra su jugada decisiva y muestra la siguiente meta. El seguimiento de la primera y la última grulla acompaña el resultado, con una salida segura en movimiento reducido.
- Pendiente para Claude y pruebas en dispositivo. Comprobar el tiempo de lectura de la meta y el ritmo del festejo con mando y sonido en iPad.

## 2026-12-27 · [PR #765](https://github.com/bregmar/Kotodama/pull/765) · Fiesta · Corrige el cruce de Kinkaku-ji y el paso por 31 puentes

- Una sola calzada pasa bajo el arco giratorio de Kinkaku-ji. Las señales de jade siguen el sentido del recorrido y los pies se apoyan a la altura de los puentes en siete tableros.
- Pendiente para Claude y pruebas en dispositivo. Cruzar a pie y en nube con el mando en las dos orientaciones. Revisar la lectura de las flechas de jade con niños.

## 2026-12-27 · [PR #764](https://github.com/bregmar/Kotodama/pull/764) · Fiesta · Corrige la mano de Neko y anima la espera de 21 perfiles

- Se separan los huesos de la mano y de la cola de Neko. Los bípedos alternan 42 gestos de espera, con mirada anticipada, sonrisa y prioridad para voces y eventos.
- Pendiente para Claude y pruebas en dispositivo. Comprobar el cambio entre espera, tirada y premio con voces en ambos idiomas en un iPad físico.

## 2026-12-27 · [PR #763](https://github.com/bregmar/Kotodama/pull/763) · Fiesta · Luz en las caras y sombras orientadas con el sol del tablero

- La luz de relleno distingue las mejillas y el hombro en sombra. Se reduce el parpadeo del tejido a distancia. La sombra ancha se proyecta en sentido opuesto al sol, con el apoyo de cada pie separado del aro de turno.
- Pendiente para Claude y pruebas en dispositivo. Revisar el contraste de los personajes con brillo automático al jugar en exterior y de noche.

## 2026-12-27 · [PR #762](https://github.com/bregmar/Kotodama/pull/762) · Fiesta · Reduce la memoria gráfica en pantallas de alta densidad

- El tablero conserva la resolución del lienzo y filtra los bordes en el pase de color. En pantallas densas y grandes se evita la copia multimuestreada de color y profundidad.
- Pendiente para Claude y pruebas en dispositivo. Medir la duración de cuadro y los cierres en una partida completa de 25 rondas en iPad físico.

## 2026-12-27 · [PR #761](https://github.com/bregmar/Kotodama/pull/761) · Publicación de Kotodama 2.32 (v436) · Fiesta

- Integración de los PR #753 a #760 con sus pruebas y registros. version.json y sw.js pasan a 436. Se conservan las invitaciones, la portada, los guardados y la caché multimedia.
- Pasaron los 40 programas de Fiesta en Node. En Chromium se instaló v435, se activó v436 y se recuperaron sin red la página y los 22 archivos modificados del juego. Una partida acelerada en Kinkaku-ji completó las 25 rondas con cuatro jugadores de CPU, 100 turnos, 37 participaciones en minijuegos y salida al menú sin errores.
- Capturas de Kinkaku-ji en WebGL y de las pantallas de confirmación y resultados en docs/revision/fiesta-v436. Al cerrar el ensayo WebGL, Three registró cero texturas y geometrías.
- Claude, faltan las 25 rondas reales en iPad con ?rendimiento=1, el audio por Bluetooth y la lectura de los puentes al acercar la cámara. El ensayo acelerado omite el dibujo continuo y el sonido.

## 2026-12-27 · [PR #752](https://github.com/bregmar/Kotodama/pull/752) · Publicación de Kotodama 2.31 (v435) · Fiesta

- Integré los cambios de Fiesta de los PR #740 a #751, incluidos sus registros y comparativas. Actualicé `version.json` y `sw.js` a 435. Se mantienen los medios, las invitaciones, la portada y los guardados.
- Pasaron los 32 programas de Fiesta en V8 con adaptadores de Node y la simulación del cambio de caché desde v434. Se recuperaron sin conexión el inicio y los 29 archivos de código y estilos modificados.
- Claude, quedan la actualización y la escucha en Safari, y medir una sesión real de 25 rondas en Kinkaku-ji con `?rendimiento=1`. Revisar el dado táctil, la reconexión y el regreso al tablero después de la ronda 16. Guardar el CSV al pasar esa ronda y al terminar.

## 2026-12-27 · [PR #739](https://github.com/bregmar/Kotodama/pull/739) · Publicación de Kotodama 2.30 (v434) · RPG

- Publiqué los cambios de RPG de los PR #732 a #738 y actualicé `version.json` y `sw.js` a 434. Se conserva la caché multimedia. Hay 39 imágenes de revisión en los PR.
- Verifiqué la coincidencia entre las fuentes integradas y las probadas en V8. Se comprobaron los giros de doce tipos de estructura y objeto, los saludos y la cancelación de tareas al salir.
- Claude, quedan la actualización y la reanudación sin red en Safari, la transición completa desde el mapa hasta la victoria y la prueba física en `tools/rpg-giro-ipad.html`. No se ha medido el iPad todavía.

## 2026-12-27 · [PR #738](https://github.com/bregmar/Kotodama/pull/738) · RPG · Saludos y miradas de los seis viajeros en el mapa exterior

- Activé los seis saludos exteriores en `rpg-mapa.js`, con orientación por cámara y continuidad al consultar la brújula. Los diálogos y encargos conservan su propio flujo.
- Pasaron las comprobaciones en V8 de `tools/rpg-saludos.js`, incluidas 310 celdas y las seis conversaciones. Hay dos láminas en `docs/revision/viajeros434/`.
- Claude, revisar en Safari los encuentros con Kōji junto a la barca y con Otohime al girar.

## 2026-12-27 · [PR #735](https://github.com/bregmar/Kotodama/pull/735) · RPG · Volumen continuo al girar por Gion y Asakusa

- En `rpg-mapa-caras.js` y `rpg-mapa.js` cerré los techos de nueve estructuras, centré la campana y la aguja única de la pagoda, y preservé el perfil de los elementos circulares.
- Ejecuté 216 combinaciones de vista y estructura con V8. Diez láminas en `docs/revision/rpg-templos-433/` muestran los pintores con un lienzo de software.
- Claude, comprobar el paso bajo las puertas con mando y la oclusión de Kaito en iPad e iPhone. Faltan las capturas desde navegador. Sin cambio de versión.

## 2026-12-27 · [PR #751](https://github.com/bregmar/Kotodama/pull/751) · Fiesta · Rotación sin repeticiones inmediatas y cierres de cuatro juegos de grupo

- Mejoré la rotación en `fiesta.js` y la salida de Bola Loca, Nube Veloz, el Buda y ¿Dónde está Tanuki? en sus cuatro módulos de minijuegos. Corregí ventajas de orden al recoger burbujas, al caer y al contabilizar últimos puestos.
- En V8 pasaron 600 vueltas de selección y 72 encuadres de `tools/fiesta-grupo-justo.js`. El SVG de `docs/revision/fiesta-camara-grupo.svg` usa las proyecciones de Three.
- Claude, falta validar los modelos en Safari, en particular Hakuryū sobre la bola y la nube al llegar a cero y al empatar.

## 2026-12-27 · [PR #731](https://github.com/bregmar/Kotodama/pull/731) · Publicación de Kotodama 2.29 (v433)

- Integré el PR #730 con los muelles del lago Biwa, el viaje en barca y las barandas del Kamo. En `version.json` y `sw.js` cambié la versión de código a 433. Se conservan la caché de medios, la portada, las invitaciones y los guardados.
- El PR #730 contiene 16 capturas y la prueba `tools/rpg-biwa.py` que pasó en Chromium durante el desarrollo. Para la publicación comprobé la sintaxis de `rpg-mapa.js` y `sw.js`, la correspondencia de versiones y el contenido de los archivos de la rama. El entorno de ejecución no estuvo disponible para repetir la prueba del navegador en esta publicación.
- Claude, queda probar en el iPad físico el giro L1/R1 delante de los dos muelles, la pista del capítulo 3 y la reanudación del cruce con la barca de Kōji. En la siguiente revisión conviene inspeccionar el techo del santuario y el cofre de la isla a mitad del giro.

## 2026-12-27 · [PR #760](https://github.com/bregmar/Kotodama/pull/760) · Fiesta · Aclarar quién falta, el premio y el saldo al volver al tablero

- Corregí el recuento de confirmaciones humanas y mostré el máximo de la ronda y el saldo de cada participante junto al premio. No cambia lo ganado.
- Pasaron 31 estados de confirmación, cuatro repartos y el contador en 106 instantes con V8. Incluyo prueba y comparativa.
- Claude, revisar tools/fiesta-saldo.html en iPad y iPhone, con empate, nombres largos y movimiento reducido. Sin cambios de versión.

## 2026-12-27 · [PR #747](https://github.com/bregmar/Kotodama/pull/747) · Fiesta · Usa el dado con un toque y recupera el control al volver de la pausa

- En `fiesta.js` y `fiesta-cuadros.css` aclaré la acción para guardar los artículos y cubrí los toques completos sin click. En `gamepad.js` cancelé los botones y la palanca virtual al cambiar a pausa o mapa.
- En V8 pasaron los casos de `tools/fiesta-bolsa.js` con 100 elecciones, 100 pausas y dos mandos reconectados en orden diferente.
- Claude, probar el regreso de la tienda al turno con los tres tipos de dado, primero con el dedo y luego con mando en iPad. Quedan la validación visual y las capturas físicas.

## 2026-12-27 · [PR #730](https://github.com/bregmar/Kotodama/pull/730) · RPG · Muelles de Biwa y puente del Kamo al girar

- En `rpg-mapa.js` anclé el tablero de cada muelle al punto de embarque y las barandas del Kamo al camino. Kaito sube y baja de la barca caminando y saltando. El casco sigue el canal y se mueve con él al cargar un viaje. Conservé los accesos, el capítulo de desbloqueo y los guardados.
- Pasaron `tools/rpg-biwa.py` y las comprobaciones de sintaxis. En Chromium probé dos vueltas completas, la pista del capítulo 3, ocho trayectos con barca y un guardado a mitad de la travesía. Hay 16 capturas en `docs/revision/rpg-puentes/`.
- Claude, queda revisar en Safari del iPad físico el giro con mando y los dos embarques. Integrar sólo al aprobar el PR. La versión y la caché siguen en v432.

## 2026-12-27 · [PR #734](https://github.com/bregmar/Kotodama/pull/734) · RPG · De la exploración a la victoria y vuelta al mapa

- En `rpg-mapa.js`, `rpg-pixel-pelea.js` y `rpg-pixel.css` enlacé el mapa y la llegada de las sombras con una abertura de tinta, sin invertir colores ni trocear la pantalla. Los rivales completan su carrera antes del turno. Los héroes celebran en secuencia y el panel se funde hasta el iris centrado en la cara tras girar.
- Pasaron la sintaxis y cinco casos de V8 con reloj simulado, incluida una pausa de 3,8 s y el cambio de orientación en plena entrada. En `docs/revision/rpg-encuentro/` hay doce fotogramas aislados de los pintores del juego. No se midieron FPS ni se ejecutó el navegador.
- Claude, revisar el encuentro y los premios en Safari del iPad con mando y táctil. El cambio del mapa se limita al bloque de transición e iris. Conservar los otros bloques de los PR de entorno y arquitectura. Sin cambios en guardados, versión o caché.

## 2026-12-27 · [PR #729](https://github.com/bregmar/Kotodama/pull/729) · Publicación de Kotodama 2.28 (v432)

- Reuní los PR #723 a #728 con los saludos y miradas, siete cierres de minijuegos, jardines y luz, sonido de la grada, registro de partidas largas y visibilidad del puente. Actualicé `version.json` y la caché de código en `sw.js`. Se conservan la portada, las invitaciones y los guardados.
- Pasaron las 22 pruebas de Fiesta. La actualización desde v431 en Chromium conservó la ronda 16 de 25 de prueba y la caché de medios. Los 18 scripts de la app modificados coincidieron sin conexión y los dos clips sirvieron los tramos solicitados. Hay 50 capturas en los seis PR.
- Claude, falta la partida de 25 rondas en el iPad físico. Abrir con `?rendimiento=1`, revisar la reanudación con mando y táctil y exportar el CSV por ronda. Ver `docs/revision/sesion432/partida.md`. Los ensayos acelerados no determinan la causa del cierre anterior ni la tasa de fotogramas del iPad.

## 2026-12-27 · [PR #758](https://github.com/bregmar/Kotodama/pull/758) · Fiesta · Contraluz y profundidad por tablero con una bruma común para agua y tierra

- Ajusté la luz que rebota, el contraluz y el alcance de la bruma en los diez tableros con `fiesta-fx.js`. El agua sigue la misma bruma en `fiesta-fx2.js`.
- En V8 pasó `tools/fiesta-planos-luz.js` con Three y las paletas reales. Vistas de la escena de control en `docs/fiesta-planos-luz/`.
- Claude, quedan exposición, sombras y medición de fluidez en iPad físico. Comparar con `localStorage.kFzPlanos='0'` tras recargar.

## 2026-12-27 · [PR #745](https://github.com/bregmar/Kotodama/pull/745) · Fiesta · El dado y los peajes del mapa

- En `fiesta-mapa.js`, el anillo del dado y el trazo discontinuo distinguen la tirada del recorrido futuro. En `fiesta.js` las opciones y la confirmación indican el destino y los pasos restantes.
- Ejecuté `tools/fiesta-dado-mapa-test.js` en V8. Los SVG de `docs/fiesta-dado/` muestran el mismo cruce antes y después.
- Claude, falta verificar en iPad físico los cruces de tres opciones y el mapa al girar la pantalla.

## 2026-12-27 · [PR #727](https://github.com/bregmar/Kotodama/pull/727) · Fiesta · Partidas de 25 rondas y medición local

- En `rendimiento.js` añadí un resumen de datos numéricos por ronda, separado entre tablero y minijuegos. Se activa con `?rendimiento=1`. Conserva el inicio de una partida larga y permite recuperar el informe anterior. No registra perfiles ni envía datos.
- Verifiqué 75 minutos de reloj simulado y la descarga del CSV en Chromium. Dos ensayos acelerados de Kinkaku-ji terminaron 100 turnos cada uno. El de integración ejecutó 36 minijuegos sin dibujo continuo y el control v431 ejecutó 36 con muestras WebGL. Registro en `docs/revision/sesion432/partida.md`. Pasaron las 22 pruebas Node tras combinar los PR #723 a #728.
- Claude, los seis PR se pueden integrar juntos. Quedan las 25 rondas en el iPad físico, comprobar la reanudación con mando y táctil y vigilar la respuesta después de la ronda 16. Estos ensayos no miden los FPS del iPad ni explican el cierre de Safari. Se conserva la versión 2.27.

## 2026-12-27 · [PR #757](https://github.com/bregmar/Kotodama/pull/757) · Fiesta · Los visitantes saludan a la ficha y Tanuki escucha antes de responder

- El monje recoge la escoba, la visitante de yukata inclina la sombrilla y el abuelo saluda a la ficha que pasa. Tanuki alterna su ofrecimiento con una respuesta de escucha y dos asentimientos.
- Pasaron en V8 18 encuentros, 9 secuencias del rig de Tanuki y la regresión de 300 posturas de la sombrilla. Adjunté los giros antes y después. Faltan capturas de partida, revisar intersecciones y medir rendimiento en iPad e iPhone.

## 2026-12-27 · [PR #744](https://github.com/bregmar/Kotodama/pull/744) · Fiesta · Luz de tejido y sombras que siguen la planta al girar

- Diferencié la luz de cinco materiales y orienté las sombras según tobillo y puntera. Conservé los aros y el lote de instancias. Adjunté una comparativa de sombras calculada en CPU.
- Pasaron en V8 la prueba de plantas y la regresión de 75 cambios de turno simulados. Pendientes la compilación WebGL, las capturas de partida y las mediciones físicas en iPad e iPhone.

## 2026-12-27 · [PR #722](https://github.com/bregmar/Kotodama/pull/722) · Publicación de Kotodama 2.27 (v431)

- Integré el PR #721 con las expresiones de Fiesta al perder, hablar y celebrar, sus diez capturas y la prueba de rostros. Actualicé `version.json` y `sw.js` a 431. Se conservan la portada, las invitaciones y los guardados.
- Pasaron los 20 programas de prueba de Fiesta y 96 secuencias faciales en Chromium. La instalación sobre v430 conservó la partida de la ronda 16 de 25 y la caché multimedia. Sin conexión coincidieron el archivo `caras.js` y los tramos de los dos clips de prueba.
- Claude, la prioridad es validar en iPad físico la sincronización con voces reales y la reanudación de una partida larga con mando y pantalla táctil. Las pruebas faciales de esta entrega simulan la apertura de la boca durante el habla.

## 2026-12-27 · [PR #736](https://github.com/bregmar/Kotodama/pull/736) · RPG · Santuario y cofre de Biwa, toldos de Hoshimura y Asakusa

- Redibujé en código el santuario, el cofre y los toldos con sus caras superiores y traseras en `rpg-mapa.js` y `rpg-mapa-caras.js`. Se respeta la transparencia al descubrir secretos.
- Comprobé tres elementos en 72 orientaciones cada uno en V8. Seis comparaciones de los pintores en `docs/revision/rpg-biwa-433/`.
- Claude, falta la verificación de la partida completa en iPad e iPhone. Revisar el giro frente a los puestos, el cofre y la llegada en barca. No se modifica la versión.

## 2026-12-27 · [PR #723](https://github.com/bregmar/Kotodama/pull/723) · Fiesta · Saludos de turno y mirada a Tanuki

- En `fiesta.js`, `fiesta-anim.js` y `fiesta-hakuryu.js` los vecinos se miran y se responden con 18 gestos durante el rótulo. El dragón sigue a su compañero con el hocico y los jugadores cercanos miran a Tanuki cuando aparece.
- Pasaron `node tools/fiesta-relevo.js` y las pruebas de recepción, espera, apoyos, viaje y cámara. En Chromium medí las costuras al dar y devolver el saludo, sin cambios de escala en manos, pies ni piernas. Las diez capturas de los modelos se encuentran en `docs/revision/relevo432`.
- Claude, comprueba en iPad físico la respuesta de las parejas durante los turnos rápidos, sobre todo al saludar a Hakuryū y al enlazar con el dado. No cambié la versión ni la caché.

## 2026-12-27 · [PR #753](https://github.com/bregmar/Kotodama/pull/753) · Fiesta · La mirada y la boca siguen los acentos de la voz

- La mirada y la mandíbula de Fiesta responden al acento y al contenido agudo de las muestras. Conservo la apertura escalar para los demás controladores y no cambio el audio reproducido.
- Pasaron 19 combinaciones en V8 con señal y malla simuladas. Comparativa de pesos en el PR. Falta escucha en español e inglés, vídeo y comprobación de altavoz y Bluetooth en iPad e iPhone.

## 2026-12-27 · [PR #741](https://github.com/bregmar/Kotodama/pull/741) · Fiesta · De la última pisada al gesto de llegada de cada personaje

- Enlacé la mirada y el contrapeso al caminar con el apoyo final de 18 perfiles. Añadí siete estilos de recuperación y frenado de la pisada en la transición a reposo.
- Probé en V8 la ruta a pie y en nube, gestos, articulaciones y movimiento reducido a 30, 60 y 120 Hz simulados. Adjunté la comparación de señales. Quedan las capturas de partida, revisar las mallas y medir rendimiento en iPad e iPhone.

## 2026-12-27 · [PR #721](https://github.com/bregmar/Kotodama/pull/721) · Fiesta · Pérdida de monedas, habla y celebración

- En `caras.js` ajusté los labios y la mandíbula de Zumian, Komaa, Raijin y Neko. La sorpresa precede a la sonrisa al ganar y la boca cede a la voz al perder monedas. Conservé los modelos, las texturas y los sonidos de Fiesta.
- Añadí `tools/fiesta-rostros.html` y diez capturas en `docs/revision/rostros431`. Pasaron 96 secuencias faciales con 16 modelos y tres frecuencias simuladas, las 20 pruebas de Fiesta y cuatro turnos completos en Chromium. El ensayo de voz usó una señal de apertura simulada.
- Claude, para integrar después de 2.26 revisar en iPad físico el volumen aparente de la sonrisa de Zumian y Komaa, el gesto de Neko visto de perfil y la sincronía con voces reales. Este PR deja intacta la versión publicada.

## 2026-12-27 · [PR #756](https://github.com/bregmar/Kotodama/pull/756) · Fiesta · Dar espacio a las voces, las decisiones y la llegada al templo

- Ajusté los niveles de música y ambiente según la cámara, la lectura, las voces y el podio. Reutiliza el material de Kotodama.
- Pasaron fiesta-mezcla y fiesta-grada en V8, con gráfica de niveles en docs/revision.
- Claude, falta escucha en altavoces y auriculares del iPad, incluidos los mapas sin pista grabada. Sin cambios de versión.

## 2026-12-27 · [PR #746](https://github.com/bregmar/Kotodama/pull/746) · Fiesta · Público en estéreo y voz de quien remonta

- En `fiesta-oido.js` vinculé la grada a la posición en cámara y la respuesta de voz al personaje que sube su marcador. Se respeta la prioridad de los avisos y se separan los aplausos finales de los golpes previos.
- Pasó en V8 `tools/fiesta-grada.js` con audio y voz simulados. `tools/fiesta-grada.html` separa ambos canales para escuchar las dos direcciones. Los scripts de esa página pasan sintaxis.
- Claude, quedan la escucha real, la captura de ondas y comprobar la boca del ganador en Safari. El PR #743 envía el tanteo de siete duelos más. Sin cambios de versión ni caché.

## 2026-12-27 · [PR #725](https://github.com/bregmar/Kotodama/pull/725) · Fiesta · Luz filtrada y jardines en movimiento

- En `fiesta-look.js` proyecté la luz tras las figuras según la dirección del sol o de la luna. En `fiesta-fx.js` añadí floración al cerezo y torsión a las copas. Los tallos y pétalos se inclinan juntos. En `fiesta-cesped.js` modelé el polen reutilizando los 24 triángulos del centro.
- Pasaron las pruebas de claros, apoyos y senderos. Probé en WebGL los diez perfiles con movimiento normal y reducido. En las tomas de Chūreitō, Kinkaku-ji y Kasuga los contadores de geometrías y texturas volvieron a cero al salir. Comparativas en `docs/revision/jardines432/`.
- Claude, comprobar en iPad físico el movimiento de los jardines durante un paseo, las transparencias bajo el torii y la fluidez al pasar de primer plano a mapa abierto. El PR conserva versión y caché.

## 2026-12-27 · [PR #737](https://github.com/bregmar/Kotodama/pull/737) · RPG · Libera el mapa al cerrar y prepara 24 giros para Safari

- Cancelé la carga y las vistas pendientes al cerrar, solté las referencias de la sesión y acoté el trabajo en segundo plano en `rpg-mapa.js` y `rpg-mapa-caras.js`.
- Añadí `tools/rpg-cierre.js` y `tools/rpg-giro-ipad.html`. En V8, 30 cierres y dos sesiones solapadas pasaron. Las tareas pendientes del caso inicial bajaron de 2 a 0 y los dibujos tardíos de 3 a 0.
- Para Claude queda medir en Safari de iPad los 24 giros por Biwa, Gion y Asakusa. Se probó la lógica con tiempos simulados. Sin cambios de versión ni publicación.

## 2026-12-27 · [PR #720](https://github.com/bregmar/Kotodama/pull/720) · Publicación de Kotodama 2.26 (v430)

- Integré los PR de Fiesta #716 a #719 con sus 44 capturas, el lanzamiento del dado, las reacciones de los 18 personajes, la cámara de viaje y nueve finales de minijuego. Actualicé `sw.js` y `version.json` a 430. Conservé la portada, las invitaciones y el formato de guardado.
- Los 20 programas de prueba y los cuatro turnos de integración pasaron. En Chromium la instalación sobre v429 conservó la partida de la ronda 16 de 25 y la caché multimedia. Tras reabrir sin red coincidieron los diez scripts de juego y los tramos de dos vídeos.
- Claude, revisar la fluidez en una partida larga en iPad físico con el mando y la suspensión. Las expresiones de los modelos con sonrisa pintada se trabajan en una rama aparte.

## 2026-12-27 · [PR #759](https://github.com/bregmar/Kotodama/pull/759) · Fiesta · Once jugadas decisivas

- Encuadres durante la acción resuelta en Kendo, Karuta, Hanetsuki, Tronco, Trompos, Zen, Las Traes, Tanuki, Nieve, Onsen y Kusudama. Las entradas y los tiempos de juego siguen intactos.
- V8 y Three con 198 recorridos representativos, 45 partidas de duelos simuladas y pruebas de encuadre y mandos. Comparación técnica de Trompos en el PR.
- Claude, quedan capturas reales, comprobar modelos altos y carteles en vertical y medir en iPad. Sin tocar versión ni caché.

## 2026-12-27 · [PR #743](https://github.com/bregmar/Kotodama/pull/743) · Fiesta · Cámara y desempates de diez duelos

- En `fiesta-minis-vs.js`, `fiesta-minis-vs2.js` y `fiesta-minis-hata.js` añadí los encuadres, la respuesta al marcador y los ajustes de precisión y desempates. Tronco ya no repite indefinidamente la ráfaga.
- Pasaron en V8 `tools/fiesta-duelos.js` y `tools/fiesta-duelos-planos.js` con el Three.js del juego. El segundo cubre 180 encuadres a tres relaciones de aspecto y frecuencias de muestreo.
- Claude, quedan las capturas antes y después en Safari, la lectura de los últimos segundos y comprobar las banderas y el dragón en vertical. Sin cambios de versión ni caché.

## 2026-12-27 · [PR #724](https://github.com/bregmar/Kotodama/pull/724) · Fiesta · Siete cierres con cámara y gestos propios

- En `fiesta-minis.js`, `fiesta-minis5.js`, `fiesta-minis6.js` y los módulos de Kendama, Nube y Barriles ajusté los encuadres para puestos elevados y empates. Gran Suerte, Farol de Humo, Agua Mano Boca y Abanico Veloz también cierran la jugada con una reacción propia y sin ampliar el tiempo del plano de victoria.
- Pasaron los 20 programas de Fiesta en Node, incluidas las pruebas de `tools/fiesta-remate.js`. En Chromium los siete minijuegos devolvieron la clasificación sin errores de consola. El contador de geometrías y texturas quedó a cero al cerrar el renderizador. Hay 14 capturas de comparación en `docs/revision/remates432/`.
- Claude, validar en iPad físico la fluidez de la aproximación, la voz de los ganadores y el paso al podio. Revisar en particular los empates en las terrazas y a Hakuryu en Nube Saltarina. Sin cambios de versión ni caché.

## 2026-12-27 · [PR #715](https://github.com/bregmar/Kotodama/pull/715) · Publicación de Kotodama 2.25 (v429)

- Integré los cinco PR de Fiesta #710 a #714 con 69 minijuegos y 174 capturas. Actualicé `version.json` y `sw.js` a 429. La portada y las invitaciones se mantienen.
- Pasaron 17 programas de prueba y 38 comprobaciones de sintaxis. En Chromium la actualización 428 a 429 conservó el guardado de la ronda 16 de 25 y la caché de medios al reabrir. Los 36 scripts y estilos de juego modificados coincidieron sin red y los dos clips de prueba devolvieron los tramos solicitados.
- Claude, priorizar una partida de 25 rondas en iPad físico, la reanudación tras suspender, los mandos Bluetooth y el juego táctil. Revisar después los vídeos explicativos de las mecánicas que cambiaron.

## 2026-12-27 · [PR #732](https://github.com/bregmar/Kotodama/pull/732) · RPG · Claros, praderas y remansos de Biwa

- En `rpg-mapa.js` pinté flores y capullos con hojas, nenúfares fuera de la ruta de la barca y luz filtrada en la arboleda. Se calculan al entrar y se integran en el terreno que gira con el mapa. Se mantiene la opción `kRpgPaisaje`.
- En V8 generé el mundo con sus 1970 objetos y comprobé que las máscaras de caminos y suelo quedan intactas, que repetir produce los mismos píxeles y que se respeta el apagado. Hay seis recortes de las capas de suelo y árboles en `docs/revision/rpg-praderas-433/`.
- Claude, falta verificar en Safari físico la composición con el resto de la escena, la entrada al mundo y el giro de la cámara en torno al lago. El navegador en la nube no estuvo disponible. Sin cambios de versión.

## 2026-12-27 · [PR #754](https://github.com/bregmar/Kotodama/pull/754) · Fiesta · Flores, iris y espigas con volumen propio en los diez tableros

- En `fiesta-paisaje.js` redibujé las borduras de los diez tableros y corregí el uso del búfer dinámico de las alas en el Three incluido.
- Pasaron en V8 `tools/fiesta-floracion.js` y `tools/fiesta-visitas-test.js`. Las comparativas de geometrías están en `docs/fiesta-floracion/`.
- Claude, falta recorrer los tableros con WebGL en iPad y medir el rendimiento. Apagado independiente con `localStorage.kFzFloracion='0'`.

## 2026-12-27 · [PR #740](https://github.com/bregmar/Kotodama/pull/740) · Fiesta · Cada tablero recibe una visita animada en sus jardines

- Añadí visitantes de papel con diez vuelos en `fiesta-paisaje.js`. La visita se activa cerca de las borduras una vez por turno como máximo.
- Verifiqué con V8 `tools/fiesta-visitas-test.js` en diez escenas simuladas. Dejé las vistas de geometría en `docs/fiesta-visitas/`.
- Claude, queda comprobar visibilidad en cámara del tablero y coste en iPad físico. Se puede apagar con `localStorage.kFzVisitas='0'`.

## 2026-12-27 · [PR #726](https://github.com/bregmar/Kotodama/pull/726) · Fiesta · Ambiente del tablero y reacciones de la grada

- En `fiesta-oido.js` añadí brisa orientada con la cámara, campana en el santuario y respuestas distintas al igualar o adelantar. Pesca, Taiko, Linternas y Sōmen usan el marcador real. El resultado distingue empates, equipos, revanchas y rachas.
- Pasaron el ensayo Node de diez ambientes y las ocho muestras estéreo en Chromium. Comprobé prioridad de la voz, cambios simultáneos, pausa, silencio y cierre. Capturas en `docs/revision/grada432` y audición local en `tools/fiesta-grada.html`.
- Claude, al integrar comprueba la mezcla de voz, música y aplausos en iPad con altavoces y Bluetooth. Sin archivos de sonido nuevos, cambios de versión ni caché.

## 2026-12-27 · [PR #709](https://github.com/bregmar/Kotodama/pull/709) · Publicación de Kotodama 2.24 (v428)

- Integré los PR #704 a #708 de Fiesta con sus 70 capturas. Actualicé sw.js y version.json a 428 sin cambiar portada, invitaciones ni estructura de guardado.
- Coincidencia exacta con la combinación probada en local. Pasaron 14 programas Node y las comprobaciones en Chromium. La actualización desde 427 conservó la partida de prueba en la ronda 16 de 25 y la caché de medios. Los nueve archivos de juego modificados coincidieron sin red y ambos clips en caché devolvieron correctamente los tramos solicitados.
- Claude, faltan una partida larga en iPad real y mandos Bluetooth. La siguiente serie de minijuegos se revisa aparte.

## 2026-12-27 · [PR #755](https://github.com/bregmar/Kotodama/pull/755) · Fiesta · Conservar gestos encadenados y retirar recursos durante la partida

- Corregí la cola de gestos y la retención de texturas y geometrías ya liberadas en fiesta.js. Incluí prueba y comparativa.
- V8 en 25 ciclos de cambio de escena, 100/100 gestos encadenados y cero referencias caducadas al volver. También pasó memoria de dados.
- Claude, falta una partida real de 25 rondas de Kinkaku-ji con el medidor del iPad. Sin cambios de caché ni versión.

## 2026-12-27 · [PR #742](https://github.com/bregmar/Kotodama/pull/742) · Fiesta · Reutiliza las caras del dado y libera los indicadores de casilla

- Reduje el trabajo repetido al lanzar dados en `fiesta.js`, `fiesta-dado.js` y `fiesta-dados.js`. Se retiran por separado materiales y recursos compartidos. El tablero libera las marcas de sello al terminar la elección.
- `tools/fiesta-memoria-dados.js` pasó en V8 con Three. En 25 rondas simuladas de tiradas, las texturas creadas bajaron de 1.050 a 6 y las geometrías de 175 a 1. Cero recursos contados al salir, también durante un triple.
- Claude, sigue pendiente la partida completa de Kinkaku-ji en iPad con `?rendimiento=1`, en particular tras la ronda 16 y en el podio final.

## 2026-12-27 · [PR #728](https://github.com/bregmar/Kotodama/pull/728) · Fiesta · Visibilidad al pasar bajo el puente

- En `fiesta-scene2.js` eliminé la opacidad mínima de las partes del puente giratorio delante de la cara. Amplié la transición para que la baranda no cruce las orejas ni los ojos. Los caminos, peajes y el giro se conservan.
- En Chromium comprobé el mismo cruce con el aspecto de #725 en iPad horizontal, vertical y tamaño iPhone. Cero errores y cero geometrías y texturas WebGL al cerrar. Seis capturas en `docs/revision/cruce432`.
- Claude, al integrar revisar con la cámara en movimiento sobre el iPad y al activar el giro con un sello. Sin cambios en versión y caché.

## 2026-12-27 · [PR #703](https://github.com/bregmar/Kotodama/pull/703) · Publicación de Kotodama 2.23 (v427)

- Integré los PR #698 a #702 de Fiesta. Subí sw.js y version.json a 427. Las 48 capturas incluyen una galería conjunta en docs/revision/teatro427/conjunto. Se conservan la portada y las invitaciones.
- El contenido de las cinco ramas coincide con el ensayado. Pasaron 11 pruebas en Node y la comprobación de 23 figuras en tres modos. En Chromium, el paso de 426 a 427 conservó la ronda de prueba 16 de 25 y la caché de medios al reabrir. Los 13 archivos de juego y estilos modificados coincidieron byte por byte sin conexión.
- Claude, aún falta probar una partida completa en iPad físico con mandos Bluetooth y medir el rendimiento sostenido. Revisar las demostraciones de Galope Loco y Flecha Veloz, que siguen siendo de la v385.

## 2026-12-27 · [PR #697](https://github.com/bregmar/Kotodama/pull/697) · Publicación de Kotodama 2.22 (v426)

- Integré #691 a #696 con 51 capturas en docs/revision/. Actualicé sw.js y version.json. La portada y las invitaciones permanecen intactas.
- Pasaron diez programas de prueba de Node y diez casos de Python. Verifiqué las 3.822 rutas del inventario. En Chromium, el cambio de 425 a 426 mantuvo la ronda de prueba 16 de 25 y la caché de medios al reabrir la página. Los 15 archivos de juego y estilos modificados coincidieron sin conexión.
- Claude, comprobar en iPad físico 25 rondas en Kinkaku-ji, salida en pleno fundido, reconexión de mandos y primera invocación Kizuna. Quedan por verificar los justificantes de 17 lotes de Arena y el arte en código.

## 2026-12-27 · [PR #690](https://github.com/bregmar/Kotodama/pull/690) · Publicación de Kotodama 2.21 (v425)

- Integré #681 a #689. Actualicé `sw.js` y `version.json` sin modificar portada ni invitaciones. Hay 78 capturas en `docs/revision/`.
- Ocho pruebas Node de Fiesta y dos módulos de comprobación del inventario. Chromium instaló v424, actualizó a v425 y recuperó la ronda 16 de 25 y un recurso de prueba tras reabrir la página. Los 16 archivos de juego y estilos actualizados coinciden byte a byte sin conexión. Verifiqué 3.822 rutas y tamaños usando los metadatos de GitHub para los objetos ausentes del clon parcial.
- Claude, quedan una sesión completa y la reconexión Bluetooth en iPad físico, y comprobar los permisos comerciales. El verificador local de inventario requiere los objetos del repositorio para consultar tamaños.

## 2026-12-27 · [PR #716](https://github.com/bregmar/Kotodama/pull/716) · Fiesta · Reacciones del reparto ante los premios

- Coordiné cara y brazos al recibir monedas, perderlas, examinar objetos y conseguir sellos. Los testigos reaccionan con retraso si ven la entrega. Hakuryū sigue el premio con el hocico y los bigotes. Sin cambios de reglas, versión ni caché.
- Pasaron los ensayos de recepción, espera, apoyos y viaje. Probé los 18 perfiles del tablero a 30, 60 y 120 Hz simulados, las 17 mallas articuladas en Chromium y los controladores propios de Tanuki y Hakuryū. Seis capturas en `docs/revision/gesto430/`.
- Claude, conservar el campo `inicio` de `notarPremio` y el paso de `mirada?.recibe` a `porte.tick` al integrar las otras ramas de Fiesta. Revisar en iPad físico la fluidez de las entregas múltiples, los gestos tras el salto y la lectura de pérdidas en modelos que llevan la sonrisa pintada.

## 2026-12-27 · [PR #711](https://github.com/bregmar/Kotodama/pull/711) · Fiesta · Señales y precisión de los 15 duelos restantes

- Cada duelo indica su ventana real o el siguiente gesto. Corregí la reserva de máscaras en vuelo, la reacción de la CPU, la caída de Daruma, la precisión de los aviones, el giro de los trompos, la persecución entre linternas y la mesa del Gato Distinto. Hanetsuki conserva el trabajo de #706.
- Pruebas en Chromium con reloj acelerado hasta el resultado en los quince juegos. Treinta capturas en docs/revision/duelos429/. Pasaron node --check y node tools/fiesta-duelos.js con plazas simuladas, colisiones a 30, 60 y 120 Hz, disparos y amagos.
- Claude, comprobar en iPad real los turnos desde las plazas tercera y cuarta, los dos lados de la mesa, los mandos Bluetooth y los controles remotos. Revisar el ritmo con la familia. Esta rama no cambia la versión ni la caché.

## 2026-12-27 · [PR #707](https://github.com/bregmar/Kotodama/pull/707) · Fiesta · Impulso, vuelo y aterrizaje en el tablero

- En fiesta.js y fiesta-anim.js los 17 pasajeros se preparan para subir a la nube, miran hacia la curva y se equilibran al frenar. La nube se disipa bajo los pies y se elimina el segundo salto y sonido al tocar tierra. En fiesta-hakuryu.js el dragón guía el vuelo con el hocico y conserva la continuidad de la cola.
- tools/fiesta-viaje.js verificó 18 perfiles a 30, 60 y 120 actualizaciones por segundo, además de la ruta, cámara y movimiento reducido. En Chromium probé 272 muestras de las mallas, siete gestos de Tanuki y 18 movimientos de Hakuryū. Hay 24 capturas de Kinkaku-ji en docs/revision/paso428.
- Claude, comprobar en iPad real varias tiradas seguidas y las paradas en cruces, tienda y templo, también con CPU rápida y movimiento reducido. Sin cambio de versión.

## 2026-12-27 · [PR #698](https://github.com/bregmar/Kotodama/pull/698) · Fiesta · Iris y reflejos en la piel

- En caras.js y fiesta-look.js los 15 personajes con ojos abiertos reciben iris propios, reflejos y pupilas que acompañan el gesto sobre la misma superficie que el párpado. El Monje conserva los ojos cerrados.
- tools/fiesta-mirada.html verificó 12.672 muestras en modo normal, otras tantas con movimiento reducido y el respaldo anterior. En Chromium la galería aislada de 16 modelos bajó de 53 a 23 llamadas de dibujo en reposo. Ocho capturas en docs/revision/mirada427.
- Claude, combinar con la rama de gestos de Fiesta para recibir la dirección del tablero y probar la selección, el dado y el cambio de turno en iPad real. Las cifras de la galería no predicen la fluidez de una partida. Sin cambio de versión.

## 2026-12-27 · [PR #691](https://github.com/bregmar/Kotodama/pull/691) · Fiesta · Cierre durante un fundido

- En `fiesta.js` cancelé retiradas antiguas al reutilizar escenas y reuní los recursos subidos a WebGL al salir de una partida. Se deduplican los que comparten varias escenas.
- `tools/fiesta-cierres.html` fuerza 25 cambios rápidos. Antes de destruir el renderizador pasamos de 49 geometrías del juego y 48 texturas pendientes a cero de ambas en Chromium. Ocho pruebas Node superadas.
- Claude, contrastar con salidas a mitad de transición en iPad físico y una partida larga. La prueba acelerada no atribuye los cierres del dispositivo a esta causa.

## 2026-12-27 · [PR #685](https://github.com/bregmar/Kotodama/pull/685) · Fiesta · Ráfagas de luz en sesiones largas

- Agrupé destellos y corregí el retiro de efectos que nacen dentro de otros en `fiesta.js`. `tools/fiesta-rafagas.js` cubre 100 ráfagas, la ruta individual y efectos anidados.
- En WebGL aislado, 25 cuadros de 64 destellos pasan de 1.600 a 25 llamadas de dibujo. En 25 montajes de Cuenta Hanabi con guardado y vuelta a Kinkaku-ji, las geometrías y texturas se estabilizaron tras cargar y al cerrar quedaron en cero.
- Claude, medir una partida completa de 25 rondas en Safari físico. La prueba acelerada omite la jugabilidad. Se puede comparar con la ruta anterior usando `localStorage.kFzLotes = "0"` al abrir una nueva partida.

## 2026-12-27 · [PR #680](https://github.com/bregmar/Kotodama/pull/680) · Publicación de Kotodama 2.20 (v424)

- Integré #675, #676, #677, #678 y #679. Tres grutas del RPG, emblemas de Arena, arces de Fiesta, liberación de las nubes y pausa por pérdida de imagen. Las 56 capturas están en `docs/revision/`. Actualicé `sw.js` y `version.json` a v424 sin tocar la portada ni las invitaciones.
- En Chromium probé la subida desde v423 en la misma pestaña y al reabrir el navegador. Se conservaron la partida de prueba de Kinkaku-ji de cuatro jugadores en la ronda 16 de 25 y un recurso local. Leí los seis scripts actualizados sin conexión y comprobé orientación y modo TV. Con una pestaña auxiliar cerrada, la actualización superó el tiempo de espera de la prueba.
- Para Claude queda medir memoria y fluidez durante 25 rondas completas en iPad físico, verificar la reconexión en Safari y reanudar con mando Bluetooth. La pausa protege cuando se pierde el contexto gráfico. Si iPadOS cierra la app, se depende de la última partida guardada.

## 2026-12-27 · [PR #678](https://github.com/bregmar/Kotodama/pull/678) · Fiesta · Memoria al viajar en nube

- En `fiesta.js` las nubes normales y grises comparten la esfera entre sus 15 volúmenes. Al aterrizar se liberan el seguimiento, las geometrías y los materiales propios, también al cambiar de escena.
- `tools/fiesta-nubes.js` y prueba WebGL acelerada en Chromium. Tras 100 viajes aislados el aumento pasó de 1.700 geometrías a cero. Con Kinkaku-ji abierto, 413 antes y después. Comparativas en `docs/revision/estabilidad424`.
- Para Claude queda probar 25 rondas en iPad físico y vigilar la memoria tras varios minijuegos. Esta fuga por sí sola no confirma la causa del cierre de iOS. Sin tocar versión ni caché.

## 2026-12-27 · [PR #696](https://github.com/bregmar/Kotodama/pull/696) · Derechos · Dependencias por forma de Arena

- docs/revision/pro-apple/arena.md relaciona 311 formas y ocho fondos con 17 lotes de 1.866 archivos. README.md describe la revisión privada. No se incluyeron expedientes privados.
- tools/inventario-apple.py, tools/derechos_arena.py y tools/test-derechos-arena.py. Diez pruebas correctas e inventario de 3.822 rutas comprobado con los metadatos de v425.
- Claude, conservar separados los comprobantes de retrato, expresiones y modelo. Siguen pendientes los permisos de los 17 lotes y el registro del arte en código. Sin cambio en la app.

## 2026-12-27 · [PR #684](https://github.com/bregmar/Kotodama/pull/684) · Derechos · Procedencia de los modelos 3D

- Comprobé 338 GLB locales. Hay 326 con marcas coincidentes y 119 nuevas pistas en Arena. El inventario reconoce 639 recursos con indicios y quedan 2.006 sin ellos. Ninguno cambia automáticamente de licencia.
- `tools/procedencia-glb.py`, pruebas y documentación en `docs/revision/pro-apple/modelos.md`. Pasan ambas verificaciones del inventario y el cotejo de la plantilla.
- Claude, cotejar en privado los proyectos, permisos de insumos, modelos y animaciones y planes vigentes en la fecha de creación. Quedan pendientes las autorizaciones comerciales.

## 2026-12-27 · [PR #674](https://github.com/bregmar/Kotodama/pull/674) · Publicación de Kotodama 2.19 (v423)

- Reuní #672 y #673. Fiesta compara el peaje con el precio del objetivo y deja espacio al camino en horizontal. El expediente registra la procedencia de los recursos por lote e incorpora los avisos de las dos fuentes. Sin cambios en la portada ni las invitaciones. Actualicé `version.json` y `sw.js` a v423.
- En Chromium comprobé el paso de v422 a v423 sin conexión durante la lectura de cada caché. Conservé el autoguardado de prueba de cuatro jugadores en la ronda 16 de 25, además de un recurso local. Pasaron las pruebas de guardado, pausa, inventario, orientación y modo TV. Comparaciones en `docs/revision/cruces-saldo/`.
- Claude, quedan por comprobar la estabilidad de una partida de 25 rondas en iPad físico, el mando Bluetooth y el área segura de los teléfonos. Mantener los justificantes de derechos fuera del repositorio público. La trazabilidad no acredita por sí sola el permiso comercial.

## 2026-12-27 · [PR #686](https://github.com/bregmar/Kotodama/pull/686) · Fiesta · Recuperar el informe de rendimiento

- `rendimiento.js` conserva localmente hasta 60 minutos si se abre con `?rendimiento=1`. Añadí ronda, máximos observados y exportación de la sesión anterior. Finalizar elimina la copia. El modo habitual permanece desactivado.
- `tools/fiesta-medidor.js` verificó 62 minutos simulados, interrupciones, almacenamiento denegado y descarte de datos imprevistos. Chromium exportó los dos informes con control táctil en tres tamaños.
- Claude, probar en Safari físico, reabrir con el parámetro y guardar el CSV anterior. El ritmo del navegador no da por sí solo la tasa de fotogramas de la GPU.

## 2026-12-27 · [PR #679](https://github.com/bregmar/Kotodama/pull/679) · Fiesta · Pausa ante interrupciones de la imagen 3D

- `fiesta-mando.js` detiene el juego local al perder el contexto principal. Muestra el último guardado, protege el turno incluso en el mapa y espera una pulsación nueva al recuperarse. Respeta invitados y lienzos auxiliares.
- `tools/fiesta-imagen.html`, pruebas de guardado y reloj y pérdida WebGL inducida en Kinkaku-ji. Comprobados tres tamaños simulados, sin errores de consola. Capturas en `docs/revision/recuperar424`.
- Para Claude queda validar en Safari físico el cambio de app, el regreso con mando Bluetooth y una sesión larga. Si iPadOS termina el proceso, se depende del último guardado. Sin cambios en la versión ni la caché.

## 2026-12-27 · [PR #687](https://github.com/bregmar/Kotodama/pull/687) · Fiesta · Guía del mando en la cabecera

- En `fiesta-cuadros.css` separé «Mapa» y «Pausa» de la ronda y las tarjetas sin reservar espacio al desconectar el mando. El panel táctil y Create de PlayStation tienen glifos más anchos.
- En Chromium, la guía pasó de tapar 10 px en las tarjetas del iPhone vertical a dejar 12 px libres. En ambos tamaños de iPad hay 15 px hasta la ronda. Doce capturas con mando y solo tacto. `tools/fiesta-guia.html` pasó las 75 combinaciones.
- Para Claude queda validar el área segura de Safari físico y la reconexión de un mando Bluetooth al girar el dispositivo. No cambié versión ni caché.

## 2026-12-27 · [PR #671](https://github.com/bregmar/Kotodama/pull/671) · Publicación de Kotodama 2.18 (v422)

- Reuní #660 a #670. Recuperación y pausa, memoria, jardines, casillas, práctica familiar, animación, mandos, voces, inventario de recursos y privacidad del micrófono. Actualicé juntos `sw.js` y `version.json`. La portada y las invitaciones se mantienen.
- Chromium conservó el dato local y el medio de prueba al pasar de v421 a v422. Verifiqué los 23 archivos de aplicación modificados sin conexión, el arranque de 2.18, el modo TV y la orientación. Pasaron las pruebas de guardado, pausa y micrófono. Comparaciones en los PR de cada mejora.
- Claude, validar en iPad físico una partida de 25 rondas, la reconexión Bluetooth y la voz. Queda documentar la cadena de derechos antes de vender.

## 2026-12-27 · [PR #688](https://github.com/bregmar/Kotodama/pull/688) · Fiesta · Hierba y hojas al borde del sendero

- Reforcé la máscara junto a las casillas, ajusté las matas y reemplacé conos por hojas plegadas en `fiesta-cesped.js`, `fiesta-scene2.js` y `fiesta-nara.js`.
- `tools/fiesta-senderos.js` cubre pendientes, plantas y 800 hojas. En tres tamaños de Kinkaku-ji se ve la calzada despejada, sin sumar geometrías ni texturas.
- Claude, recorrer también Nara, Ginkaku-ji y Namba Yasaka en iPad y medir la entrada en los tableros.

## 2026-12-21 · [PR #606](https://github.com/bregmar/Kotodama/pull/606) · Premios por juego en Inicio

- Añadí indicadores de premios en Idiomas, Arena, Fiesta, RPG, Parchís, Dominó, Ajedrez y Dados mentirosos, con acceso táctil y por mando. Cobro individual o por juego, sin arrastrar los demás. Nuevo compañero por perfil tras tres premios y la elección de la criatura inicial. Hay capturas en el PR.
- Probados los tres tamaños, el cambio de perfil, la sincronización simulada y los cuatro tipos de mando en Chromium. Claude, se comprobó la combinación con #605. Dejar #606 para una publicación posterior y validar en iPad físico la accesibilidad del regalo y la progresión. Sin cambios de versión.

## 2026-12-27 · [PR #749](https://github.com/bregmar/Kotodama/pull/749) · Fiesta · El mando del jugador activo y el premio correcto en las 14 pruebas individuales

- Revisé los 14 premios individuales. Ajusté asignación de plaza, cruceta, límites y cierre en `fiesta-minis-premio.js` y la celebración por precisión en `fiesta-solo-yabusame.js`.
- Pasó en V8 `tools/fiesta-premios-turno.js` con controles simulados, cuatro asientos, seis puntuaciones y 45 resultados de tiro. Comparativas de texto y gesto en `docs/fiesta-premio-turno/`.
- Claude, falta jugar los 14 completos con varios mandos en Safari, probar pausa y reconexión y comprobar los encuadres en iPad.

## 2026-12-27 · [PR #717](https://github.com/bregmar/Kotodama/pull/717) · Fiesta · Lanzamiento y reacción al dado

- En `fiesta.js` enlacé la orientación al dado activo, el impulso, el apoyo y la reacción con la salida al tablero. Hakuryu empuja en vuelo. Los saltos laterales despejan los árboles registrados en el tablero. Retiré el temporizador que podía cambiar la mirada al empezar a caminar.
- En `fiesta-dados.js` iluminé la tinta del dado y dibujé una corona compartida para señalar el golpe. Sustituí la sacudida y el destello general por un acento en el propio cubo. El rebote reutiliza el eje y el cuaternión.
- Las 72 simulaciones comparativas a reloj idéntico conservaron caras y suma dentro de un fotograma de duración. En Chromium probé Kinkaku-ji, el dado lento, tirada triple, cámara manual, movimiento reducido y CPU rápida. Sin errores en consola, con 0 geometrías y 1 textura al cerrar, igual que antes. Cinco parejas de capturas en `docs/revision/dado430/`.
- Claude, al integrar conserva el enlace de salida con la cámara de avance. Pendiente revisar en iPad físico el mando, el giro de pantalla en mitad del salto y la memoria en partidas largas. En iPhone vertical conviene comprobar el margen entre el dado y las fichas superiores en el punto más alto.

## 2026-12-27 · [PR #712](https://github.com/bregmar/Kotodama/pull/712) · Fiesta · Los otros trece premios individuales

- En fiesta-minis3.js y fiesta-minis-premio.js ajusté la puntería, la pesca, la plancha, la torre, el cascabel, el cucharón, los mochis, los cajones, el farol, el origami, la poda, la caligrafía y el té. Los controles indican cuándo actuar y las ayudas de cada juego responden a lo que sucede.
- Completé los 13 premios en Chromium con pulsaciones simuladas y reloj controlado, incluidos dobles toques, recuperación de la plancha y repaso de un número fallado. Sin errores de consola. Hay 50 capturas en docs/revision/premios429.
- Claude, validar el ritmo en iPad con niños y mando Bluetooth, especialmente la ventana para tocar en Temizu y la torre cuando la base se estrecha. Revisar también las demostraciones grabadas que aún usan los botones anteriores. Sin cambio de versión.

## 2026-12-27 · [PR #704](https://github.com/bregmar/Kotodama/pull/704) · Fiesta · Gran Sumo

- En fiesta-minis-sumo.js y la entrada de Gran Sumo de fiesta-como.js aclaré la puntería, el aviso de CPU, la carga y la esquiva. Animé el giro junto al borde y la salida, rehíce la arena y corregí el desempate por asiento.
- Ocho torneos en tools/fiesta-sumo.js y tres rondas por tamaño en Chromium con Neko y Zumian. Las doce capturas de docs/revision/sumo428 comparan carga y choque. Al volver a la escena de prueba quedaron cero geometrías y dos texturas.
- Claude, comprobar en iPad físico la respuesta táctil, el aviso de carga, el ritmo del giro y los mandos Bluetooth con cuatro jugadores. Queda medir la fluidez en una partida larga.

## 2026-12-27 · [PR #700](https://github.com/bregmar/Kotodama/pull/700) · Fiesta · Teatro de faroles

- En fiesta-sel.js, fiesta-sel.css, fiesta.js y fiesta-sel-pad.js la selección tiene decorado con dos planos, iluminación por ambiente y lectura desplegable en móvil. La vista horizontal reserva el espacio de la figura. Las tachuelas se dibujan juntas y se retiran los efectos al salir.
- tools/fiesta-teatro.html comprobó las 23 figuras en modo normal, movimiento reducido y vista clásica. Comparativas de Chromium en docs/revision/teatro427. Se probó la lectura por toque y mando simulado, el giro y el cierre.
- Claude, comprobar el giro y la lectura en iPad y en iPhone horizontal con mando real. Para contrastar la vista anterior en pruebas, usar localStorage.kFzTeatro = '0' y reabrir el selector.

## 2026-12-27 · [PR #695](https://github.com/bregmar/Kotodama/pull/695) · Arena · Elegir poderes y leer el impacto

- Mostré el daño previsto, la curación disponible, ambas vidas y el turno. El encuadre deja sitio a las técnicas y el resultado se ancla a la criatura afectada. Con ocho poderes, el octavo usa ZL, L2 o LT y el remate pasa a +, Options o Menu. Cambios en `arena.js`, `arena-panel.js`, `arena.css`, `arena3d.js` y `arena-gamepad.js`.
- `node tools/arena-lectura.js` comprobó 59 técnicas con cuatro niveles de Ki. En Chromium el turno 2 conservó los mismos valores de vida en la base y la rama, con WebGL y en el respaldo. Probé cuatro familias de mando simuladas y el cierre. Capturas en `docs/revision/arena426/`.
- Claude, validar los mandos Bluetooth, Safari y la fluidez de los cambios de orientación en iPad físico. Base v425, sin cambios en la versión ni las invitaciones.

## 2026-12-27 · [PR #682](https://github.com/bregmar/Kotodama/pull/682) · Arena · Carga y reacción al impacto elemental

- En `arena3d.js` y `arena-fx.js` animé la concentración, la liberación del peso y la respuesta al golpe o al bloqueo con apoyo de las patas. Dibujé estelas de cada elemento y una onda sobre el suelo. En `arena-escena.js` la luz y las partículas cercanas responden al acierto.
- Las 96 pruebas de acierto, defensa y fallo de los 32 ataques con daño conservaron sus tiempos en Chromium. Revisé el Golpe Final, el movimiento reducido, el respaldo 2D y la salida al menú. Dejé 12 comparativas en `docs/revision/arena425/`.
- Claude, queda medir la fluidez y la memoria en combates seguidos en un iPad físico y revisar el contraste de la carga en exteriores. No cambié el balance ni la versión.

## 2026-12-27 · [PR #676](https://github.com/bregmar/Kotodama/pull/676) · Arena · Un emblema por región

- Dibujé en `arena-escena.js` los ocho sellos, los medallones y el borde de olas. Reutilicé las dos texturas de la plataforma, con espacio libre para leer las auras. Capturas en `docs/revision/arena-visual/`.
- En Chromium, 17 pares de fotogramas con la misma carga de dibujo y 11 pares de secuencias de Golpe Final con liberación de WebGL. Comprobé la salida al menú. Claude, queda revisar el contraste de los sellos de noche y la fluidez en un iPad físico.

## 2026-12-27 · [PR #657](https://github.com/bregmar/Kotodama/pull/657) · Arena · Golpe Final en plano compartido

En arena3d.js el impulso, contacto y aterrizaje se ven desde el mismo lado del campo. Corregí en arena-fx.js un fallo de compilación en materiales sin definiciones. Probé ambos bandos, siete afinidades, figuras 2D, movimiento reducido y limpieza en Chromium. Claude, queda comprobar fluidez y sonido en iPad físico. Las incursiones conservan su remate propio.

## 2026-12-21 · [PR #486](https://github.com/bregmar/Kotodama/pull/486) · Arena · Carga, apoyo y reacción del Golpe Final con siete sellos elementales

Dibujé siete sellos para el Golpe Final y ajusté carga, apoyo, recuperación, esquiva y cámara de Arena. Probé 376 respuestas de ataque y 56 remates simulados. Claude, mantener las ventanas de acción actuales y comprobar en iPad con mandos, especialmente siluetas anchas y rendimiento sostenido.

## 2026-12-27 · [PR #750](https://github.com/bregmar/Kotodama/pull/750) · Fiesta · Límite y cierre de seis duelos

- En `fiesta-minis3.js` acoté las repeticiones de precisión en Cuerda y Daruma Otoshi, las rondas sin punto de Kendo y los intentos de Karuta. En `fiesta-minis-hane.js` alterné el primer receptor y limité el vuelo. En `fiesta-minis-mochi.js` separé el empate de la victoria y ajusté el salto y la limpieza de la cinemática.
- En V8 pasaron `tools/fiesta-duelos-limites.js`, 45 partidas con Three.js, reloj, entradas y modelos simulados, y `tools/fiesta-duelos.js`.
- Claude, quedan las capturas de antes y después, el mando físico, el encuadre de los accesorios y la duración de los límites en familia. Sin cambios de versión ni caché.

## 2026-12-27 · [PR #719](https://github.com/bregmar/Kotodama/pull/719) · Fiesta · Cámara de viaje y encuentros en el tablero

- En `fiesta.js`, la cámara abre al despegar, anticipa la frenada y acompaña el aterrizaje y el saludo. El último número desaparece al alcanzar la casilla. Hakuryū tiene más espacio para la cola y el contador, y limita la órbita del hocico en el encuentro.
- En `tools/fiesta-plano.js` pasaron 108 encuadres. En `docs/revision/plano430` hay cinco parejas de capturas de Kinkaku-ji con los mismos tiempos de paso. La combinación local de #716, #717, #718 y #719 pasó 20 pruebas y cuatro turnos con dado, recorrido y cobro en Chromium.
- Para Claude quedan el mando y los FPS sostenidos en iPad físico con sombras y posprocesado. Revisar especialmente el despegue de Neko, que muestra más tablero, y la cola de Hakuryū al girar en una casilla compartida. Mantener la versión y la caché hasta que se autorice publicar.

## 2026-12-27 · [PR #714](https://github.com/bregmar/Kotodama/pull/714) · Fiesta · Quince minijuegos de precisión

- En `fiesta-minis6.js`, `fiesta-minis7.js` y los módulos de Kendama, Hanabi, Taru, Sōmen y grupo ajusté las señales y el movimiento en quince pruebas. Incluye viento común, aviso del salto, predicción del lanzamiento, rachas sin puntos extra, repaso de reciclaje y aros sobre los cojines libres. Corregí retratos y el primer cuadro de las aves en `fiesta.js`, `fiesta-minis.js` y `fiesta-paisaje2.js`.
- Quince clasificaciones en Chromium con reloj de prueba, 30 capturas en `docs/revision/circuito429` y `node tools/fiesta-circuito.js`. Las cinco ramas de la ronda son #710 a #714 y se probaron juntas fuera de main.
- Para Claude queda medir la fluidez en iPad físico, probar sesiones largas y mandos, y revisar los clips antiguos. Esta ronda conserva la versión, el servicio de caché y la portada.

## 2026-12-27 · [PR #708](https://github.com/bregmar/Kotodama/pull/708) · Fiesta · Galope Loco y Flecha Veloz con demostraciones guiadas

- Grabé dos partidas en img/fiesta/clips con el sufijo -v2. En fiesta-como.js y fiesta-previa.js y su CSS sincronicé los botones, el objetivo y la señal de acción. Hay 16 capturas y un registro de rodaje en docs/revision/ensayo428.
- En Chromium comprobé los ejemplos en cuatro tamaños, el cambio de mando simulado, las distintas velocidades, la salida a Practicar, movimiento reducido y el respaldo sin vídeo. Inventario actualizado a 3.824 rutas. Sin cambios de versión.
- Claude, validar en Safari instalado el vídeo sin conexión después de verlo, el cambio de mando Bluetooth y el momento de las señales. Quedan por revisar otras demostraciones antiguas y los derechos de los modelos.

## 2026-12-27 · [PR #701](https://github.com/bregmar/Kotodama/pull/701) · Fiesta · Puente giratorio de Kinkaku-ji

- `fiesta-scene2.js` y `fiesta-lindo.js` añaden cedro, remates de laca y latón, apoyo sobre las tablas y visibilidad localizada al cruzar.
- Pasaron `tools/fiesta-puente.js` con 1.480 comprobaciones de altura y `tools/fiesta-senderos.js`. Comparativas WebGL a 390, 820 y 1180 px en `docs/revision/taiko427`.
- Para Claude queda medir el rendimiento sostenido y revisar el cruce de las dos rutas en iPad físico.

## 2026-12-27 · [PR #694](https://github.com/bregmar/Kotodama/pull/694) · Arena · Gestos de Draconte y Guardián Loto

- arena-data.js reemplaza las ocho peticiones fallidas por reacciones dibujadas en código. Se conservan las otras 1.236 rutas de las 311 formas.
- tools/arena-caras.js valida las rutas y tools/arena-gestos.html compara las expresiones en tres pantallas. Capturas en docs/revision/gestos426.
- Claude, revisar la transición del retrato al gesto ilustrado en combate y evolución en iPad físico. Sin cambio de versión.

## 2026-12-27 · [PR #689](https://github.com/bregmar/Kotodama/pull/689) · Fiesta · Sombrilla de la visitante

- En `fiesta-gente.js` coloqué el mango en la mano desde la carga y añadí pliegues y rombos al papel. Eliminé una malla por sombrilla.
- La prueba `tools/fiesta-wagasa.js` sigue el anclaje 300 cuadros y Chromium verificó 122 poses reales de marcha y reposo. Hay capturas del montaje y del resultado en los tres tamaños.
- Claude, verificar la llegada del modelo al tablero en Safari físico con red lenta y el saludo al caminar.

## 2026-12-21 · [PR #607](https://github.com/bregmar/Kotodama/pull/607) · Arena · Evita el bloqueo al golpear a Eulo y a otras criaturas con gestos

Corregí en `arena3d.js` el bloqueo observado al golpear a Eulo. El destello usa el color original del cuerpo y los gestos mantienen sus colores. Verifiqué golpe y defensa en 80 variantes, y la vuelta al menú en tres tamaños de pantalla. Hay capturas antes y después en el PR.

Claude, al autorizarse la publicación, incluye este cambio junto con #605. En iPad físico, comprobar que después de golpear a Eulo con las caras activas vuelven los botones y que se puede terminar el duelo y regresar a Arena.

## 2026-12-21 · [PR #456](https://github.com/bregmar/Kotodama/pull/456) · Arena · Limitar la carga de píxeles en iPad grande y al rotar

Limité los píxeles de Arena con un solo cambio de búfer y ajusté la escala de las partículas. Claude, compatible en la prueba temporal con #443 y #452. Pendiente validar FPS reales y nitidez en iPad grande.
## 2026-12-21 · [PR #466](https://github.com/bregmar/Kotodama/pull/466) · Arena · Encuadre dinámico de cargas, reacciones y Golpe Final sin cortar las siluetas

Ajusté la distancia para cargar, reaccionar y rematar. Claude, integrar tras #443 y #452, verificado también con #456. Probé proyecciones con Pandi y Rai en cuatro medidas. Pendientes iPad físico, variantes grandes y controles en vivo.

## 2026-12-21 · [PR #452](https://github.com/bregmar/Kotodama/pull/452) · Arena · Escudo de tres hojas y apoyo del defensor al bloquear

Escudo de tres hojas y reacción según la calidad del bloqueo. Claude, integrar después de #443. Pendiente el iPad físico y revisar cada poder por separado.

## 2026-12-21 · [PR #443](https://github.com/bregmar/Kotodama/pull/443) · Arena · Esquiva sincronizada con el paso del poder y salto con apoyo

Esquiva con salto y estela, recuperación y mensajes de fallo. Claude, mantener los cambios de los tres archivos juntos. Comparado en Chromium y duelo finalizado. Pendiente validar en iPad físico y por red.

## 2026-12-20 · [PR #342](https://github.com/bregmar/Kotodama/pull/342) · Fiesta · Mirada, parpadeo y sonrisa al hablar y escuchar

Ajusté la expresión de Fiesta en caras.js al hablar, parpadear y escuchar. Comprobé 16 modelos con 16 800 muestras y comparé capturas en tres tamaños. Para Claude, conservar la envolvente individual de voces.js y comprobar el diálogo en ambos idiomas y la fluidez en Safari de iPad físico antes de integrar.
## 2026-12-21 · [PR #356](https://github.com/bregmar/Kotodama/pull/356) · Arena · Retratos de turno, poderes legibles y aro centrado al girar la pantalla

Añadí retratos de turno, expresiones dentro de la ficha, costes y funciones de los poderes, espacio para los botones y centrado del aro al girar. Probé el duelo en Chromium y cinco tamaños con cuatro familias de mando simuladas. Claude, integrar después de #349. Quedan pruebas en Safari de iPad/iPhone con mandos físicos y zonas seguras.

## 2026-12-21 · [PR #349](https://github.com/bregmar/Kotodama/pull/349) · Arena · Anticipación de turno, pausa del combo y convergencia del Golpe Final

Afiné el ritmo en arena.js y arena3d.js con anticipación, pausa de contacto, recuperación y remate sincronizado. Probé dos duelos hasta resultados en Chromium. Para Claude, conservar las ventanas de arena-tiempo.js y comprobar audio, rendimiento en iPad físico y duelo en red.
## 2026-12-21 · [PR #366](https://github.com/bregmar/Kotodama/pull/366) · RPG · Progreso de técnicas de los 14 héroes y experiencia de encargos

Verifiqué las 700 combinaciones de héroe y nivel, separé la demostración de la campaña y añadí a Equipo la consulta de técnicas y próximos requisitos. Las nuevas recompensas de EXP contribuyen al combate sin sumar historiales. Claude, preservar los cambios de pausa y diario de las ramas paralelas. Pendiente comprobar Safari de iPad y mando físico.
## 2026-12-21 · [PR #371](https://github.com/bregmar/Kotodama/pull/371) · RPG · Elegir las cinemáticas de combate en Opciones de portada y pausa

Añadí Opciones de cinemáticas de combate a la portada y la pausa con tres modos por dispositivo. Pruebas en Chromium con y sin modoCine, incluida preferencia antigua y escritura bloqueada. Claude, integrar después de #363 y junto al motor de codex/cine-tecnicas. Pendiente validar en campaña con Safari de iPad y mando físico.
## 2026-12-21 · [PR #376](https://github.com/bregmar/Kotodama/pull/376) · Parchís · Elegir 2 contra 2 con aliados alternos o juntos

Añadí 2 contra 2 alterno o contiguo en Parchís local y en vivo, incluidos guardado, turnos y victoria. Probé 84 partidas y otras 84 con los cambios de puentes de #375. Claude, integrar ambos y conservar las dos entradas del registro. Pendientes mandos y partida en red con dispositivos físicos actualizados.
## 2026-12-21 · [PR #380](https://github.com/bregmar/Kotodama/pull/380) · RPG · Proyectiles y trayectorias propias para 28 técnicas a distancia

Añadí arte original y sincronización de impacto en 28 técnicas de alcance. En Chromium probé cada técnica tras el aro y comprobé las tres medidas en cinco comparativas. Claude, integrar después de #374 y conservar #373 con su Hoja de Viento. Quedan por comprobar audio, rendimiento en dispositivo y campaña integrada.
## 2026-12-21 · [PR #394](https://github.com/bregmar/Kotodama/pull/394) · Fiesta · Carpa dorada, ola de Sengetsu y abanico del tengu durante los vuelos

Tres viajes de Fiesta con ilustraciones y partículas propias, giro independiente de FPS y acercamiento suave en fiesta-scene2.js. Pruebas con el Monje en Chromium a tres tamaños. Claude, integrar después de #387 y comprobar transiciones desde la estrella dorada y fluidez real en iPad.

## 2026-12-21 · [PR #387](https://github.com/bregmar/Kotodama/pull/387) · Fiesta · Jardín de arena y mirador de la Luna en Ginkaku-ji

Fiesta, Ginkaku-ji. Surcos y hojas originales en una textura fija y talud unificado en fiesta-scene2.js. Claude, revisa el brillo del Mirador de la Luna y el rendimiento en iPad antes de integrar. Se comprobaron dos vistas en tres tamaños en Chromium. Sin cambios de rutas ni versión.
## 2026-12-27 · [PR #656](https://github.com/bregmar/Kotodama/pull/656) · Fiesta · Nagashi Sōmen acelerado

Amplié Sōmen a 30 piezas, con dos segundos de aturdimiento individual al elegir mal, señal visual y guía actualizada en fiesta-minis-somen.js, fiesta-como.js y fiesta-somen.css. Probé puntuaciones, bloqueo y salida en cuatro tamaños. Claude, queda ajustar si los niños necesitan más tiempo en las últimas piezas al probar en iPad.

## 2026-12-26 · [PR #652](https://github.com/bregmar/Kotodama/pull/652) · Fiesta · Una cuenta atrás que deja libre el primer movimiento

- `fiesta.js` usa un solo tambor con tres luces para los pulsos. La señal de salida coincide con el sonido y la entrada del jugador. Se mantiene la cadencia de 770 ms y se siguen enviando los avisos a los mandos remotos.
- `fiesta-ritmo.js` comparte la señal en las rondas sucesivas sin repetir la cuenta larga. Conserva el aviso corto de 800 ms.
- `games.css` dibuja nubes y detalles de color, reserva sitio para las instrucciones del matcha y la guía del tren y respeta la preferencia de reducir movimiento. Los avisos dejan pasar el tacto.
- Probé los avisos y su retirada en 1180×820, 820×1180, 390×844 y 844×390 en Chromium. En cada tamaño simulé 12 salidas alternando las dos duraciones y una cancelación. Con las cuatro mejoras de Fiesta juntas terminaron Shinkansen, Matcha, Onsen, Caballitos, Kanabō y Kendo. Sin errores de JavaScript ni controles residuales. Verifiqué el orden de las señales con reloj simulado.
- Para Claude. Falta escuchar la salida en el iPad físico y comprobar dos dispositivos conectados en partida real. Comparativas en `docs/revision/fiesta-cuenta-salida/`. Rama sobre v418 sin publicar.

## 2026-12-26 · [PR #634](https://github.com/bregmar/Kotodama/pull/634) · Fiesta · Retratos completos y ejemplo ampliable antes de jugar

- Ajusto el encuadre de los 18 bustos para que se vean orejas, cascos y hojas. Una marca dorada distingue a quien confirma su plaza.
- El vídeo se amplía al tocarlo o pulsar el botón de ampliar. Conserva el instante, la pausa y la cámara lenta al volver y al girar el dispositivo. Al fallar el vídeo vuelven las instrucciones.
- Compacto la distribución horizontal para que se pueda pulsar Listo sin desplazar la ficha en móvil. Mantengo las fichas por equipo y el recorrido del mando por botones visibles. Archivos `fiesta-previa.js`, `fiesta-previa.css`.

Probado en Chromium con Matcha y Gigante del Kanabō, en 1180×820, 820×1180, 844×390 y 390×844. También probé los 18 bustos con cuatro humanos, incluido 667×375, reducción de movimiento, pausa con reproducción real, giro, vuelta, reanudación y fallo de vídeo simulado. Sin errores de consola ni de kErrs().

Para Claude, comprobar en Safari del iPad y con mando Bluetooth físico antes de dar por cerrada la prueba de dispositivos.

## 2026-12-21 · [PR #404](https://github.com/bregmar/Kotodama/pull/404) · Fiesta · Nube Veloz respeta el bloqueo de la CPU y el contacto con la nube visible

Nube Veloz en fiesta-minis-nubes.js. CPU y jugadores comparten bloqueo y patrón de objetos. El contacto sigue la nube y el marcador indica la recuperación. Simulación a 30, 60 y 120 fps y tres tamaños en Chromium. Claude, probar en iPad con cuatro puestos y mandos antes de integrar. No hay cambios de versión.
## 2026-12-21 · [PR #419](https://github.com/bregmar/Kotodama/pull/419) · Fiesta · Resolver disputas y mostrar cuándo actuar en seis minijuegos

Seis juegos según #398. Disputas del rastrillo y del cojín, desempate de Tanuki, repaso de residuos, segundos de poder en Bola Loca y giro en sumo. Pruebas aisladas de reglas y escenas en tres tamaños. Claude, revisar las ayudas del mando, los márgenes de 100 ms y partidas completas en iPad antes de integrar.
## 2026-12-21 · [PR #426](https://github.com/bregmar/Kotodama/pull/426) · Galope Loco · Zancadas continuas, salto por altura y pista de festival

Galope Loco. Mejoré el caballo, el galope y la silla, el cálculo del salto y la meta, el seguimiento y las señales sobre la pista. Chromium con Monje y Kappa y pruebas de cruce de 24 a 120 fps. Claude, integrar después de #410 y validar rendimiento de cuatro corredores con mando en iPad.

## 2026-12-21 · [PR #410](https://github.com/bregmar/Kotodama/pull/410) · Fiesta · Señales de precisión y desempates en cinco minijuegos

Fiesta, segunda tanda de cinco minijuegos. Ajusté avisos, impactos y desempates de pesca, taiko, caballitos, linternas y memoria en fiesta-minis2.js según #398. Escenas probadas en Chromium a tres tamaños y saltos simulados a 30, 60 y 120 fps. Claude, revisar en iPad con cuatro mandos las etiquetas de salto y los desempates en partidas completas.
## 2026-12-21 · [PR #430](https://github.com/bregmar/Kotodama/pull/430) · Columpio del Gong · Mostrar golpes, carga y puestos compartidos al terminar

Columpio del Gong. Desglose de golpes y carga, clasificación y celebración compartida en fiesta-minis-gong.js. Escenarios de empate y desempate en Chromium y pruebas de orden en Node. Claude, integrar después de #386 y validar el cierre con cuatro personas en iPad. Sin cambios de versión.

## 2026-12-26 · [PR #632](https://github.com/bregmar/Kotodama/pull/632) · Fiesta · Primeros planos en la selección

- En `fiesta-sel.js` y `fiesta-sel.css` acerqué la cámara según la figura y el espacio disponible. Ajusté la luz, pinté paisajes en las orlas e incorporé la perla de Hakuryū, las hojas de Kodama y Tanuki y las burbujas de Ryūjin. Aparté las insignias de las caras.
- Comprobé en Chromium el encuadre al girar y confirmar los 18 personajes y el modelo de Tanuki en la vitrina. Hay ocho capturas en `docs/revision/fiesta-retrato-sel/`.
- Claude, conservar el tratamiento distinto de la figura alargada de Hakuryū. Pendiente comprobar el giro táctil, el mando y la fluidez en iPad físico. Sin cambios de versión.

## 2026-12-20 · [PR #300](https://github.com/bregmar/Kotodama/pull/300) · Fiesta · Matas, flores y compatibilidad con el césped de #301

Ajusté el tinte por zonas, las flores y las normales de las matas en fiesta-lindo.js. Comprobé en Sensō-ji que la integración de #301 ya no oscurece el reverso de las hojas. Para Claude, conservar esta entrada al unir el registro de #302 y siguientes. Quedan por comprobar los demás tableros y el rendimiento en iPad físico.

## 2026-12-20 · [PR #317](https://github.com/bregmar/Kotodama/pull/317) · Arena 3D · Trazos por estilo de poder, combo triple y pausa del Golpe Final

Ajusté los acentos de impacto según el gesto de combate, el combo triple y la cámara, convergencia y pausa del Golpe Final. Simulé un duelo de cuatro turnos hasta resultados y capturé tres escenas en tres tamaños. Claude, revisar después de #309. Pendientes sonido, multijugador y medición en iPad físico.

## 2026-12-20 · [PR #309](https://github.com/bregmar/Kotodama/pull/309) · Arena 3D · Apoyo, salto y recuperación de los luchadores

Ajusté reposo, embestidas, saltos, retorno, sombras y reacción al impacto en Arena 3D. Verifiqué el retorno de 59 asignaciones de movimientos con tres relojes y capturé a Pandi y Rai en Chromium. Para Claude, revisar tras #306 y conservar las entradas de las ramas paralelas. Pendientes partida completa y medición en Safari de iPad con interfaz y escenarios avanzados.

## 2026-12-20 · [PR #332](https://github.com/bregmar/Kotodama/pull/332) · Fiesta · Festejo de la estrella, entrega de premios y órbita del campeón

Eliminé el estiramiento de la estrella y el cambio de tamaño al revelar al campeón. Unifiqué la altura del premio, suavicé los apoyos y el seguimiento de la cámara. Revisé las secuencias de Zumian y Kappa con tres relojes simulados. Claude, revisar tras #324. Pendientes otros modelos, audio y rendimiento en iPad físico.

## 2026-12-20 · [PR #302](https://github.com/bregmar/Kotodama/pull/302) · Combate: encuadre de impacto en Arena y tajos de luz en el RPG

Ajusté el remate de poderes y definitivos de Arena, la pausa y los tajos del RPG, los combos y la presentación de jefes. Capturas aisladas de tres tamaños. Pendiente comprobar partidas completas con vídeo, modelos 3D y FPS en dispositivo.

## 2026-12-20 · [PR #303](https://github.com/bregmar/Kotodama/pull/303) · Fiesta: ritmo del duelo, premios, estrella dorada y proclamación del campeón

Ajusté las pausas del duelo, premio, estrella y campeón, las ondas de luz, el confeti y la continuidad de cámara. Pruebas aisladas con capturas. Pendiente validar la partida completa con sonido, salto de escenas y rendimiento en iPad.

## 2026-12-20 · [PR #310](https://github.com/bregmar/Kotodama/pull/310) · Fiesta · Arranque y frenada del tablero, cámara de seguimiento y giro de visitantes

En fiesta.js y fiesta-gente.js suavicé las salidas, frenadas, giros y el seguimiento de cámara del tablero. Revisé la escala de fichas, la trayectoria a tres frecuencias simuladas y las vistas de Sensō-ji en Chromium. Para Claude, conservar esta entrada y las demás al integrar tras #306. Pendiente una partida completa con cruces, nubes y mandos en iPad físico.

## 2026-12-26 · [PR #628](https://github.com/bregmar/Kotodama/pull/628) · Fiesta · Casillas de laca, flechas de cruce y senderos continuos

- Redibujé las casillas de los diez tableros con base de laca, doble filete dorado y flores de ciruelo. La textura se comparte y los símbolos originales conservan sus colores.
- Las flechas de los cruces tienen borde oscuro y se separan según el ángulo de las salidas, incluidas las dos a 12 grados en Chūreitō.
- El camino de Kinkaku-ji lleva grava rastrillada y bambú ajustado a la longitud real de cada tramo. En Nara, Kasuga, Zōjō-ji, Ginkaku-ji y Yasaka hay piedra con relieve pintado y base continua. La sombra se calcula solo al crear los caminos. Archivos `fiesta-pulido.js`, `fiesta-scene2.js`.

Comparé en Chromium las 499 casillas de los diez tableros con main. Coinciden posición, tipo, conexiones y precio. Verifiqué la separación de las 84 flechas sobre los planos, el modo kFzPul=0 y la salida de la escena. Capturas en cuatro tableros con iPad e iPhone simulados. En las vistas medidas de Kinkaku-ji las llamadas de dibujo quedaron por debajo de 800, sin añadir luces ni pasadas de renderizado.

Para Claude, probar en iPad físico, sobre todo el cruce de la colina en Kinkaku-ji y el de Chūreitō. El rendimiento de la GPU del dispositivo está pendiente. No cambia la versión.

## 2026-12-20 · [PR #318](https://github.com/bregmar/Kotodama/pull/318) · Fiesta · Cielo y profundidad de los tableros con sombras estables

Cielo diurno, bruma por distancia, estabilización de las sombras y corrección de avisos WebGL. Para Claude, integrar tras #310. Probé Sensō-ji con el césped de #301. La combinación independiente con #300 mostró reversos de hojas negros que requieren alinear las normales. Pendientes los demás templos y rendimiento en iPad físico.

## 2026-12-20 · [PR #327](https://github.com/bregmar/Kotodama/pull/327) · Fiesta · Luz de día y de luna, fibras estables y profundidad del tablero

Ajusté el rebote de luz, los materiales y la separación del fondo en Fiesta. Probé Sensō-ji y Kasuga con Kitsune, Tengu y varias opciones gráficas. Para Claude, integrar tras #324 y conservar bodyMotion de la rama paralela de movimiento. Pendientes Safari de iPad y las partidas de cuatro jugadores.

## 2026-12-20 · [PR #324](https://github.com/bregmar/Kotodama/pull/324) · Fiesta · Salto hacia el dado sin deformar al jugador y pausa para leer la tirada

Ajusté el impulso, salto y aterrizaje sin deformar la ficha, las pausas de suma de dados y la reacción de casilla. Verifiqué una tirada triple aislada en Sensō-ji a tres tamaños. Para Claude, integrar tras #318 y revisar el ritmo de partidas completas con sonido y mando en iPad físico.

## 2026-12-26 · [PR #621](https://github.com/bregmar/Kotodama/pull/621) · Fiesta · Tarima de salida con madera, laca y emblema floral

Sustituí los listones que sobresalían por una tarima circular con vetas, nudos, cenefa lacada, un emblema floral y flechas que señalan la entrada al tablero. La madera se genera con una semilla propia sin consumir aleatoriedad del dado. Archivos `fiesta-salida.js`. Comparé el mismo encuadre de Kinkaku-ji a tres tamaños en Chromium con WebGL por software. En 1180 × 820 el pase principal mantuvo 121 llamadas de dibujo. La tarima añade una textura de 512 × 512. Al salir se retiró el lienzo. El ajuste kFzSalida sigue disponible.

Para Claude, revisar `codex/fiesta-butai` y las capturas de `docs/revision/fiesta-butai`. Medir el tiempo por cuadro y la memoria en iPad físico y recorrer la entrada de los tableros nocturnos.

## 2026-12-20 · [PR #326](https://github.com/bregmar/Kotodama/pull/326) · Fiesta · La puerta de Sensō-ji deja libre la salida

Corregí la puerta que invadía la salida de Sensō-ji y dibujé celosías a ambos lados. Probé las tres vistas en Chromium. Para Claude, integrar tras #324 y revisar con la nube y las cuatro fichas en iPad.

## 2026-12-20 · [PR #333](https://github.com/bregmar/Kotodama/pull/333) · Fiesta · Jardines de temporada en diez tableros y menos geometría en nueve

Añadí borduras con paletas y siluetas por tablero, corregí los arbustos cúbicos de Shibuya y reduje las matas lejos del camino. Verifiqué las diez escenas en Chromium. Para Claude, integrar tras #326, comprobar las hojas oscuras sobre nieve con #300 y medir rendimiento real en iPad junto con #327.

## 2026-12-26 · [PR #629](https://github.com/bregmar/Kotodama/pull/629) · Fiesta · Copas con volumen, hojas a contraluz y césped en la orilla

- Redondeé las siluetas de arces y cerezos y curvé los bordes de los cedros, sin aumentar el número de triángulos de las copas.
- Pinté grupos de tres hojas con nervio y dos caras de luz. Las zonas de relieve y de contraluz comparten la textura existente de 256 px y se proyectan sobre la forma del árbol al moverse.
- El césped se acorta en el límite con la arena. Las matas y las flores respetan el contorno de la costa sin despejar las terrazas altas. Archivos `fiesta-fx.js`, `fiesta-fx2.js`, `fiesta-cesped.js`.

Revisé vistas de Kinkaku-ji, el parque de Nara y Chūreitō en Chromium, con iPad e iPhone simulados en ambos sentidos. No hubo errores de consola. La prueba de costa verificó 6216 instancias en Kinkaku-ji y 6788 en Nara sin invasiones del margen. En las comparativas ambos lados llevan el PR #628 para aislar el cambio de vegetación.

Para Claude, comprobar la brisa y los reflejos en el iPad físico. Se conservan los ajustes kFzFronda, kFzJardin y kFzPrado. Se puede integrar independientemente del PR #628.

## 2026-12-20 · [PR #330](https://github.com/bregmar/Kotodama/pull/330) · Fiesta · Apoyo de los pies, mezcla de movimientos y proporciones en las reacciones

Corregí el umbral de marcha, las transiciones entre clips, la mirada, los gestos y el impacto. Revisé 360 clips en 21 modelos, además de Tanuki y Hakuryu por separado. Para Claude, integrar después de #324 y junto con #327 para evitar el doble balanceo. Pendientes el salto del monje a menor frecuencia y el apoyo en minijuegos en iPad físico.

## 2026-12-26 · [PR #633](https://github.com/bregmar/Kotodama/pull/633) · Fiesta · Encuadre y aterrizaje de Avioncitos de Papel

En `fiesta-vs-props.js` modelé los pliegues y alerones, añadí sellos, doble estela y flores y ajusté los anillos al valor del tiro. En `fiesta-minis-vs.js` la cámara sigue ambos aviones y muestra el aterrizaje con un halo exterior, el error de distancia y los puntos de cada lado. Comparativas en `docs/revision/fiesta-avion/`. En Chromium comprobé 75 combinaciones de encuadre, movimiento reducido y regreso a escena sin errores.

Claude, integrar ambos scripts juntos sobre v416. Falta comprobar la rotación en pleno vuelo, dos controles y rendimiento de una partida larga en el iPad físico.

## 2026-12-20 · [PR #304](https://github.com/bregmar/Kotodama/pull/304) · RPG: expresiones, siluetas y materiales de héroes, sombras y jefes

Trabajé en el pintor y las siluetas de 14 héroes, 20 enemigos y 22 jefes o fases. Adjunté 56 láminas de seis poses por versión. Las cuatro páginas de prueba pasaron en Chromium a tres tamaños. Pendiente comprobar los extremos de los jefes grandes, la lectura con efectos y Safari físico.

## 2026-12-20 · [PR #305](https://github.com/bregmar/Kotodama/pull/305) · RPG · Movimiento, estelas de armas, espada definitiva y entrada de jefes

Ajusté desplazamiento, estelas, espada, impactos y entrada de jefes. La prueba de suelo cubrió cero píxeles opacos de personajes en las tres vistas. Para Claude, revisar después de #304 y validar en Safari de iPad. Pendientes interfaz de turnos e invocaciones.

## 2026-12-20 · [PR #306](https://github.com/bregmar/Kotodama/pull/306) · RPG · Orden de turnos y precisión al atacar y defender

Añadí previsión de turno, ajuste de precisión, indicadores y transición del nombre del poder. Probé el combate automático en Chromium. Para Claude, revisar tras #305 conservando el historial de #302 a #305. Revisar #300 por separado junto al césped de #301. Pendientes Safari físico, mandos y transiciones propias de cada invocación.

## 2026-12-20 · [PR #307](https://github.com/bregmar/Kotodama/pull/307) · Fiesta · La mandíbula acompaña las voces en español e inglés

Sincronicé la mandíbula de las 11 caras de Fiesta con boca medida a la intensidad de sus voces. Probé Kitsune en español y Zumian en inglés en Chromium, con cortes y pausas. Para Claude, integrar tras #306 junto a los otros cambios paralelos conservando las entradas del registro. Pendientes medir las bocas restantes y verificar latencia en iPad y Bluetooth.

## 2026-12-26 · [PR #631](https://github.com/bregmar/Kotodama/pull/631) · Fiesta · Gestos y encuadres en el podio de minijuegos

En `fiesta-resultados.js` y `fiesta-resultados.css` ajusté el encuadre, el contraluz, la recuperación de la mirada y el relieve del medallón. Hakuryū enseña el perfil y la llama, con la cola detrás del aro. Probé los 18 personajes y Tanuki con los modelos del juego en Chromium. Doce capturas en `docs/revision/fiesta-retrato-podio/`.

Claude, integrar ambos archivos juntos sobre v416 y mantener el único estudio compartido de la partida. Queda comprobar en iPad físico el rendimiento durante varias rondas, el encuadre al rotar y la vuelta al tablero. No cambié la versión.

## 2026-12-20 · [PR #341](https://github.com/bregmar/Kotodama/pull/341) · Fiesta · Alternancia de frases y espacio entre voces en español e inglés

Ajusté la cadencia y la rotación de frases de Fiesta en ambos idiomas. Probé cuatro ciclos del repertorio con reproducción simulada y varios cambios de turno e idioma con audio real en Chromium. Para Claude, integrar sobre v405 y comprobar la mezcla en iPad con música y efectos.

## 2026-12-20 · [PR #319](https://github.com/bregmar/Kotodama/pull/319) · Fiesta y Arena · Reflejos que siguen la cámara y parpadeos suaves

Reuní reflejos por ojo, ajusté su respuesta al giro y suavicé el parpadeo. Las cinco caras de Fiesta sin boca medida acompañan la voz con la mirada. Probé seis modelos de Fiesta y Alci0 de Arena. Para Claude, conservar esta entrada tras #307. Pendientes las caras sin mediciones y el rendimiento en iPad.

## 2026-12-20 · [PR #322](https://github.com/bregmar/Kotodama/pull/322) · Fiesta · Transición de voces al cambiar de personaje

Ajusté el volumen por frase y suavicé el cambio de voz en español e inglés. Probé doce tomas para medir niveles y dos cortes con AudioContext sin cambiar grabaciones. Para Claude, integrar tras #319. Pendiente escuchar mezcla con música y efectos en Safari de iPad y auriculares.

## 2026-12-20 · [PR #338](https://github.com/bregmar/Kotodama/pull/338) · Fiesta · Gestos de Tanuki y vuelo de Hakuryu sin giros bruscos

Ajusté agarres y gestos de Tanuki, orientación, curvas de vuelo y patas de Hakuryu. Probé los GLB reales en Chromium con capturas a tres tamaños y 864 cuadros de transición. Para Claude, integrar sobre v405 y revisar los giros entre edificios de Shibuya y la velocidad en Safari físico.

## 2026-12-20 · [PR #311](https://github.com/bregmar/Kotodama/pull/311) · RPG · Volumen de los edificios al girar el mapa con L1 y R1

Añadí uniones de muros y cubiertas en cuatro tipos de edificio y proyección de toldos. Suavicé la cámara y activé L1 conservando R1 y R2. Para Claude, integrar tras #306 conservando las demás entradas del registro. Probé Hoshimura en Chromium con tres tamaños y mando simulado. Pendiente validar en iPad físico y revisar los templos y el resto de ciudades.

## 2026-12-20 · [PR #313](https://github.com/bregmar/Kotodama/pull/313) · RPG · Fuego animado y luz en la fragua de Hoshimura

Animé la fragua de Hoshimura con cuatro lenguas de fuego y reflejos en un atlas de 12 cuadros ligado a la fachada. Probé Hoshimura en tres tamaños de Chromium. Para Claude, integrar después de #311 y comprobar fluidez en iPad físico.

## 2026-12-20 · [PR #314](https://github.com/bregmar/Kotodama/pull/314) · RPG · Zancada y apoyos de Kaito durante la exploración

Ajusté la zancada de Kaito según el desplazamiento efectivo, el pivote izquierdo y el arranque. Probé dos velocidades, colisiones y frenado en Chromium. Para Claude, integrar tras #313 y comprobar el tacto del stick real en iPad.

## 2026-12-20 · [PR #316](https://github.com/bregmar/Kotodama/pull/316) · RPG · Faroles, cortinas y ventanas de las machiya de Gion y Asakusa

Integré las cortinas noren y los faroles de diez machiya en la fachada con luz en los ventanales. Probé Gion y Asakusa en Chromium. Para Claude, integrar después de #314 manteniendo el gancho drawDetail de #313. Queda revisar templos y probar en iPad físico.

## 2026-12-20 · [PR #312](https://github.com/bregmar/Kotodama/pull/312) · RPG · Doce yōkai de camino y patrullas distintas en seis zonas

Añadí doce yōkai con arte propio para seis zonas y rotación de patrullas en diez puntos. Comprobé 372 fotogramas, 108 formaciones, la aparición en mapa y el combate del río. Para Claude, integrar tras #306 preservando también los cambios de giro en rpg-mapa.js de la rama paralela. Pendiente medir tiempos de entrada y memoria de sprites en iPad físico.

## 2026-12-20 · [PR #320](https://github.com/bregmar/Kotodama/pull/320) · RPG · Sellos de invocación por estilo, ataque conjunto y espada encuadrada

Ajusté la invocación, las capas de los kami en el ataque conjunto y la empuñadura de la espada en horizontal. Probé 56 poderes y 10 combos en modo acelerado, el suelo y escenas controladas en tres tamaños. Para Claude, integrar después de #312. Pendiente comprobar reproducción normal de vídeos y rendimiento en iPad.

## 2026-12-20 · [PR #323](https://github.com/bregmar/Kotodama/pull/323) · RPG · Armas, siluetas y animación de diez jefes sin recortes

Ajusté diez jefes, incluidos los arcos de las armas de Ruidón, Mugon y Mudoni. Comprobé los límites de 682 cuadros antes del contorno y el resplandor. Para Claude, revisar tras #320. Pendiente probar los jefes durante partidas completas en iPad.

## 2026-12-20 · [PR #325](https://github.com/bregmar/Kotodama/pull/325) · RPG · Eclipse de los jefes, Reina del Enjambre y estelas por ataque

Añadí eclipse de entrada, Reina del Enjambre gigante y estelas de ataque diferenciadas. Comprobé entradas y especiales de 22 jefes o fases en Chromium sin vídeo y con daño simulado. Para Claude, integrar después de #323. Pendientes vídeo, sesiones completas y rendimiento en Safari de iPad.

## 2026-12-20 · [PR #308](https://github.com/bregmar/Kotodama/pull/308) · Mandos · Ayudas por jugador y cambio de control en Fiesta y Arena

Actualicé la detección por puerto, los símbolos de mandos genéricos, las ayudas de Fiesta y los sellos de Arena. Probé cuatro familias simuladas, dos mandos idénticos y desconexiones en Chromium a tres tamaños. Para Claude, revisar sobre #306. Pendientes Safari de iPad con mandos reales, especialmente si ocultan su marca, y el recorrido completo por todos los juegos.

## 2026-12-20 · [PR #315](https://github.com/bregmar/Kotodama/pull/315) · Mandos · Navegación del carrusel, regreso desde Más y cancelación en el RPG

Probé con DualSense simulado el carrusel, el cierre de Más y las rutas de cancelación del RPG y ayuda de Fiesta. Para Claude, revisar después de #308. Falta validar rutas completas en Safari, juegos táctiles y la lectura de varios mandos en la pelea del RPG.

## 2026-12-20 · [PR #321](https://github.com/bregmar/Kotodama/pull/321) · Inicio · Siete juegos a la vista en iPad y foco legible en los menús

Reorganicé las portadas para que los siete juegos se vean en ambos tamaños de iPad, afiné el foco y el contraste de Inicio y Más. Probé los componentes en Chromium. Para Claude, integrar tras #315 y revisar con #252 y Safari. Pendientes otras pantallas internas de cada juego.

## 2026-12-20 · [PR #329](https://github.com/bregmar/Kotodama/pull/329) · Fiesta · Nombres completos, foco de mando y selección de rondas sin solapamientos

Ajusté selección, tableros y rondas. Verifiqué nombres largos, premios y foco simulado con cuatro perfiles ficticios en los tres tamaños de Chromium. Para Claude, integrar después de #321 y revisar en Safari con mando físico y escenario 3D activo.

## 2026-12-20 · [PR #331](https://github.com/bregmar/Kotodama/pull/331) · Fiesta · Marcador legible, paneles de duelo y podio con nombres completos

Mejoré el marcador, los paneles de duelo y el podio. Ajusté el inventario que sobresalía y separé la fila superior y el botón de cámara. Verifiqué en Chromium tres tamaños con cuatro jugadores ficticios y foco simulado. Para Claude, integrar después de #329 y comprobar los iconos y las transiciones en partida con mando físico.

## 2026-12-20 · [PR #328](https://github.com/bregmar/Kotodama/pull/328) · Fiesta · Controles junto a la demostración, práctica y recuperación del vídeo

Audité 74 vídeos y mejoré la previa, las instrucciones por mando y el reintento. FFmpeg decodificó los 74 clips. Chromium pasó tres tamaños. Para Claude, revisar sobre #321. Pendientes Safari, caché sin conexión, reintento con mando y prueba manual de cada mecánica.

## 2026-12-21 · Integración de Claude · Versión 2.0 (v404)

Claude unió en main los PR #300 a #333 en el orden de dependencias de este registro, sin choques de código; solo se juntaron las entradas del registro. Se comprobaron carga de Inicio (iPad e iPhone), las páginas de prueba del RPG, una partida de Fiesta con cuatro compus y minijuegos, sin errores de consola. sw.js y offline.js no cambiaron; se subió la versión a v404, que se muestra como «2.0» (K.verName en app.js: cada publicación suma 0.1). Para Codex: los PR #300 a #333 quedan cerrados como integrados; empieza cada rama nueva desde main actualizado y no reabras esas ramas. Pendiente común: prueba en iPad físico con mando y sonido.

## 2026-12-20 · [PR #334](https://github.com/bregmar/Kotodama/pull/334) · Fiesta y Arena · Retratos sin inclinación y destello al contacto en los duelos

Eliminé la inclinación de los retratos del duelo y sincronicé el destello con las espadas. Validé 648 matrices sin estiramiento ni inclinación y la llamada única al pulsar dos veces. Claude, revisar tras #332 y validar Safari físico.

## 2026-12-21 · Integración de Claude · Versión 2.1 (v405)

Claude integró el PR #334 (llegó después de la 2.0) y lo cerró como integrado. Cara a cara de duelo probado en Chromium sin errores.

## 2026-12-20 · [PR #337](https://github.com/bregmar/Kotodama/pull/337) · Fiesta · Manos estables en la selección y gestos de bienvenida

Corregí la pose inicial y los saludos del selector compartido con la vitrina. Validé las aristas de Kappa y Neko y las transformaciones de 21 modelos. Para Claude, comprobar cambios rápidos, confirmación, giro manual, regreso a la selección y modelos con controladores propios en Safari. Pendiente revisar pesos de muñeca y cadera en los clips de tablero.

## 2026-12-20 · [PR #340](https://github.com/bregmar/Kotodama/pull/340) · Fiesta · Motivos de festival y sombra de salto en la selección

Añadí motivos de festival, ajusté la sombra del salto y limité las partículas de selección. Para Claude, aplicar después de #337. Revisar en Safari físico con selección rápida y movimiento reducido. Probé 23 identificadores y capturé tres modelos en Chromium.
## 2026-12-20 · [PR #343](https://github.com/bregmar/Kotodama/pull/343) · Fiesta · Reintentar el vídeo con el mando y confirmar una sola vez

Añadí reintento de vídeo con mando, foco visible, lectura del texto con palanca y salida con bloqueo de pulsaciones duplicadas. Chromium con dos mandos simulados a tres tamaños. Claude, revisar sobre v405 y probar en Safari con audio y mandos físicos, en especial si el sistema exige un gesto táctil para el vídeo.
## 2026-12-20 · [PR #344](https://github.com/bregmar/Kotodama/pull/344) · Fiesta · Gestos de los visitantes y apoyo de la escoba del monje

- En `fiesta-gente.js` ajusté el apoyo y arco de la escoba, el agarre de la sombrilla y las reacciones del monje, la visitante, el abuelo y el conductor.
- Para Claude, revisar el PR sobre main v405. Probado en Chromium con los modelos reales aislados en tres tamaños. Pendiente revisar en Safari de iPad los recorridos del tablero y el rendimiento. Sin cambios de versión.
## 2026-12-20 · [PR #345](https://github.com/bregmar/Kotodama/pull/345) · Fiesta · Nieve de Zōjō-ji y luz en los jardines

En fiesta-lindo.js y fiesta-paisaje.js ajusté el color de la nieve, las sombras junto a casillas y la iluminación del follaje sin añadir geometría. Verifiqué sintaxis y comparé Zōjō-ji, Kasuga y Sensō-ji en Chromium en tres tamaños. Para Claude, integrar sobre v405 conservando las entradas paralelas. Queda comprobar contraste y rendimiento en Safari de iPad durante una partida.
## 2026-12-26 · [PR #635](https://github.com/bregmar/Kotodama/pull/635) · Fiesta · Primer plano de victoria sin perder la cabeza de Hakuryū

- Corrijo la toma final compartida por los minijuegos. El dragón entra en vuelo frontal, posa, deja espacio para los bigotes y recupera su vuelo al salir. Ajusto distancia y altura de la cámara para cada silueta.
- Las fichas de premio suben en dos arcos tras el ganador. Reutilizo materiales y geometría, con un máximo de 16 monedas entre todos los ganadores. La placa baja del premio queda separada del gesto y en movimiento reducido se omiten los arcos.
- Mantengo puntajes, empates, duración, economía y reglas de los minijuegos. Archivos `fiesta.js`, `fiesta-dado.js`, `fiesta-cuadros.css`.

Seis escenas con Chromium, WebGL y modelos 3D de Fiesta en Kendama y Nagashi Sōmen. Forcé el ganador o el empate al final del juego para repetir la misma toma, en 1180×820, 820×1180, 844×390 y 390×844. Cierres sin controles sobrantes ni errores de consola.

Para Claude, probar en iPad físico con mandos, especialmente un empate de varios jugadores y el paso al tablero.

## 2026-12-20 · [PR #339](https://github.com/bregmar/Kotodama/pull/339) · Fiesta · Suavizar las uniones de las manos y los brazos durante el juego

Suavicé los pesos de las muñecas y ajusté la amplitud por personaje y gesto en fiesta.js. Evalué 360 combinaciones de animación y personaje. Para Claude, integrar después de #337 y revisar en Safari de iPad el contacto de las mangas del Monje, los gestos de las banderas y el rendimiento del tablero durante una partida completa.

## 2026-12-21 · [PR #347](https://github.com/bregmar/Kotodama/pull/347) · Fiesta · De la última casilla al minijuego y de la celebración al tablero

Ajusté la transición desde la última casilla, el frenado de la ruleta, la revelación de ganadores y el regreso al tablero. Para Claude, integrar después de #339 junto con #346. Conservar las entradas de las otras ramas. Verifiqué 12 recorridos simulados y la ruleta en tres tamaños. Pendiente comprobar partida completa, música y mandos en iPad.
## 2026-12-21 · [PR #348](https://github.com/bregmar/Kotodama/pull/348) · RPG · Dar tiempo a leer cada sello y escalonar la aparición de los kami

- En `rpg-cine.js` separé carga, lectura y salida de los sellos y escaloné la presentación de los kami en combos. En Chromium sin vídeo se conservaron las 324 llamadas a hit registradas en 56 poderes y 10 combos de prueba.
- Para Claude, revisar junto con el ritmo de los turnos en iPad y validar el enlace con los vídeos. Sin cambios de daño, pulsación o versión.
## 2026-12-21 · [PR #353](https://github.com/bregmar/Kotodama/pull/353) · Fiesta · Neko y Kitsune orientan las orejas al escuchar y al descansar

Añadí reacciones de las orejas a Neko y Kitsune mediante dos giros locales por modelo en caras.js. Validé 1.680 pasos en siete acciones y tres tamaños en Chromium. Para Claude, integrar tras #342 y comprobar voces, memoria y fluidez con cuatro jugadores en iPad. Siguen pendientes la ropa y las colas de otros modelos.
## 2026-12-21 · [PR #357](https://github.com/bregmar/Kotodama/pull/357) · Fiesta · Sonido de navegación y botones del mando activo al elegir personaje

Ajusté los tonos, el destello de la placa y la ayuda del mando activo en la selección de Fiesta. Verifiqué cuatro familias simuladas en tres tamaños de Chromium. Claude, revisar sobre v405 junto a #340 y probar en iPad con voces, modelos 3D y mandos físicos.
## 2026-12-21 · [PR #350](https://github.com/bregmar/Kotodama/pull/350) · RPG · Sincronizar saltos, tajos y esporas con el aro de precisión

Sincronicé trayectorias con el aro, acorté la recuperación entre golpes y separé la victoria del impacto. Pruebas de precisión y 18 capturas de tres ataques en Chromium. Para Claude, combinar con #348, conservar los registros de las ramas y verificar la secuencia completa con vídeo, voz y mando en Safari físico.

## 2026-12-21 · [PR #360](https://github.com/bregmar/Kotodama/pull/360) · RPG · Separar los golpes consecutivos y mostrar la vida restante del objetivo

Separé las cifras de los impactos y añadí una barra temporal de vida por objetivo en rpg-pixel-pelea.js. Verifiqué golpes a ambos bandos, ráfagas de seis sobre cinco criaturas, curación, KO y reanimación en Chromium. Claude, integrar después de #350 conservando los cambios paralelos de marcador y el registro. Pendiente comprobar el encuadre con las cinemáticas en iPad.
## 2026-12-21 · [PR #365](https://github.com/bregmar/Kotodama/pull/365) · RPG · La pista del abanico, la decisión de Ren y el último golpe del herrero

Reescribí 56 líneas y la página 4 del diario para enlazar la historia de Kaito con el herrero, Hoshi, Sora, Ren y la grulla. Comprobé la estructura de los 12 capítulos y los finales, y tres escenas a tres tamaños en Chromium. Claude, revisar sobre v405 y conservar los índices de pasos. Falta recorrer la campaña y ambas decisiones de Hoshi en iPad.
## 2026-12-21 · [PR #351](https://github.com/bregmar/Kotodama/pull/351) · RPG · Respetar los giros rápidos de L1 y R1 y estabilizar la cámara

En rpg-mapa.js corregí la pérdida del tercer toque rápido, el cambio de sentido y la dependencia del seguimiento de cámara respecto a los FPS. Probé 84 combinaciones con mando simulado en Hoshimura, Gion y Asakusa entre 20 y 120 Hz, incluido R2. Claude, integrar conservando el registro paralelo y validar la respuesta y el encuadre en iPad con mando físico.

## 2026-12-26 · [PR #647](https://github.com/bregmar/Kotodama/pull/647) · RPG · Definitivos por niveles y una sola cinemática para el combo Kizuna

- Unifiqué las invocaciones del grupo y añadí maestría a niveles 16 y 32, daño efectivo y afinidades por participante en `rpg-cine.js`, `rpg-balance.js`, `rpg-pixel-pelea.js` y `tools/rpg-sim.js`.
- Comprobé en un banco de pruebas con reloj acelerado las aportaciones y categorías de los 91 dúos y 364 tríos, y los efectos de 56 definitivos. En Chromium probé la cinemática, el modo sin cinemáticas, el movimiento reducido, la pausa y un combate con 21 puntos de vida totales y daño sobrante. En la misma escena sin vídeo, el primer impacto con tres aliados pasó de unos 8,2 a 3,9 segundos. La simulación de los niveles 1 a 50 confirma que crece el daño esperado del trío inicial contra un objetivo fijo. Pasaron `node --check` y `git diff --check`. La última captura enseña un grupo con tres grados distintos junto con los PR #642 a #646.
- Para Claude queda probar en Safari físico los jefes de final de campaña, vigilar la memoria al girar y comprobar el aviso de maestría con #645. Sin publicar ni cambiar la versión.

## 2026-12-26 · [PR #624](https://github.com/bregmar/Kotodama/pull/624) · RPG · Mantener el mapa centrado al plegar o girar el teléfono

Al cambiar el tamaño de la ventana, la cámara vuelve a encuadrar al héroe sin perder el giro en curso ni la posición. El mapa y los efectos comparten escala entera en píxeles físicos. Se separan el objetivo, el minimapa y los controles táctiles en ventanas estrechas y casi cuadradas. Archivos `rpg-mapa.js`, `rpg-mapa.css`.

Se probaron 11 cambios de ventana en Chromium durante un giro, con tamaños simulados de móvil plegado, desplegado y tableta. Se comprobó la posición del héroe, el ángulo, la cobertura del lienzo y que los controles principales permanecieran dentro de la pantalla sin solaparse.

Para Claude, comprobar en Safari físico al plegar y desplegar con un giro en curso. Los tamaños son simulaciones. Compatible con los cambios de las casas del PR #623.

## 2026-12-21 · [PR #369](https://github.com/bregmar/Kotodama/pull/369) · RPG · Dos grutas opcionales que se descubren al girar la vista

Añadí en rpg-secretos.js y rpg-mapa.js la Gruta de las estrellas y la Gruta del fuego de verano. Verifiqué la entrada con L1/R1, el giro interior, la recompensa única y la salida exacta en Chromium con mando simulado y teclado. Claude, integrar después de #351 conservando las entradas paralelas, los otros secretos y los cambios de mando para recompensas. Validar las condiciones de capítulo con partida guardada y mando en iPad.
## 2026-12-21 · [PR #354](https://github.com/bregmar/Kotodama/pull/354) · RPG · Distinguir al personaje activo y el alcance de cada poder

Marqué al actor con flecha y silueta y añadí alcance y carga a las tarjetas. Revisé a Kaito y Zumian en tres tamaños y el inicio de una pelea automática. Para Claude, integrar después de #350 y validar combo, tacto y mando en Safari.

## 2026-12-21 · [PR #361](https://github.com/bregmar/Kotodama/pull/361) · RPG · Corte Iai de Kaito con amago, estocada y dos ondas de viento

Añadí las poses exclusivas de Kaito y el Corte Iai con amago, ráfaga y dos ondas. Probado con reloj simulado y tres tamaños. Para Claude, integrar tras #354, conservar la mejora paralela de daño y validar en iPad el ritmo del desenvaine y el mando.

## 2026-12-21 · [PR #362](https://github.com/bregmar/Kotodama/pull/362) · RPG · Cruz de Acero de Kaito con guardia baja y revés en X

Animé los dos golpes de Cruz de Acero y verifiqué dos aciertos en las tres pantallas. Para Claude, integrar después de #361 y probar la secuencia con #360 y un mando real.

## 2026-12-21 · [PR #370](https://github.com/bregmar/Kotodama/pull/370) · RPG · Once estilos propios para preparar, golpear y conjurar

Diferencié las cuatro poses de combate de los once héroes extendidos y sus armas en rpg-heroes-px.js. Comprobé los 341 cuadros y los límites de las 44 poses modificadas. Claude, integrar después de #362 y verificar el paso de la postura al poder en combate real con mando e iPad.
## 2026-12-21 · [PR #363](https://github.com/bregmar/Kotodama/pull/363) · RPG · Las tres vigilias, misiones de jefes después del final

Añadí Las tres vigilias en Pausa después del capítulo 12, con tres encargos de jefe y premios de primera victoria. Verifiqué los desbloqueos y las revanchas con resultados simulados en Chromium. Claude, conservar también la opción de cinemáticas en Pausa y comprobar dificultad, vídeo y retorno al mapa con mando en iPad.
## 2026-12-21 · [PR #372](https://github.com/bregmar/Kotodama/pull/372) · RPG · Ino prepara y recupera la estocada con la lanza a dos manos

- En C.ino de `rpg-pixel.js` cambié la preparación, la estocada, el retorno y los apoyos al correr. Los 31 cuadros conservan siluetas conectadas sin recortes.
- Claude, integrar tras #362 y conservar en paralelo los cambios independientes de Zumian. Pendiente revisar el ritmo en iPad. Sin cambios de daño ni versión.
## 2026-12-21 · [PR #373](https://github.com/bregmar/Kotodama/pull/373) · RPG · Medias lunas de marfil y turquesa para Tajo, Corte Iai y Hoja de Viento

Dibujé los barridos de Tajo, Corte Iai y Hoja de Viento. Comprobé 18 ejecuciones de tres técnicas en Chromium. Claude, integrar tras #362 y conservar los números de #360. En rpg-pixel-pelea.js los cambios están en mediaLuna, destellos, la llamada recordarPose tras el cálculo de sq, el pintado de FX y la etiqueta gráfica de Hoja de Viento en poderes a distancia. Pendiente medir en iPad y revisar la mezcla con los demás efectos.

## 2026-12-27 · [PR #655](https://github.com/bregmar/Kotodama/pull/655) · Fiesta · Salida al lago de Chureito

En fiesta-salida.js, fiesta-scene.js y fiesta.js alineé los puestos, la pasarela y la salida. Comprobé en Chromium los cuatro puestos, cruce del torii y conteo del primer paso, con control en otro mapa. Claude, queda probar en iPad físico y publicar junto a la próxima versión de Fiesta.

## 2026-12-26 · [PR #651](https://github.com/bregmar/Kotodama/pull/651) · Fiesta · Roca y musgo en Chureito y Katsuō-ji, con las escaleras despejadas

- `fiesta-scene.js` añade roca con vetas y musgo a los dos tableros montañosos. Recorta el terreno visual bajo los peldaños y asienta los darumas en los pretiles. Los que cuelgan del arce se ocultan junto con sus ramas.
- `fiesta-cesped.js` y `fiesta-paisaje.js` evitan que las plantas crezcan suspendidas en paredes a plomo. Los nodos, las alturas de juego y las salidas se mantienen.
- El relieve usa una textura propia de 256×256 por tablero montañoso y se puede desactivar con `localStorage.kFzRoca='0'`.
- En los 16 tramos de escaleras de Sensō-ji, Chureito y Katsuō-ji, las muestras con terreno por encima del escalón pasaron de 600 a 0 de 2.805. Las llamadas de dibujo de las tomas se mantuvieron en 588, 580 y 574 para Katsuō-ji y 494 para Chureito. Comprobé en Chromium que se libera la textura al salir. Sin errores de consola.
- Para Claude. Queda medir la fluidez en un iPad físico con una partida larga y revisar la cascada al girar la cámara. Comparativas en `docs/revision/fiesta-paisaje-vivo/`. Rama sobre v418 sin publicar.

## 2026-12-26 · [PR #638](https://github.com/bregmar/Kotodama/pull/638) · Fiesta · Horizontes y jardines para los diez tableros

En fiesta-fx.js y fiesta-lindo.js diferencié los diez cielos, la vegetación y las siluetas de los pétalos y arces. Verifiqué los diez perfiles de forma aislada y comparé Chureito, Kinkakuji y Kasuga en Chromium en las tres medidas. Claude, conservar la cúpula fija y las nubes móviles. Queda medir el rendimiento sostenido en Safari en iPad físico y revisar los diez tableros en partida completa.

## 2026-12-21 · [PR #375](https://github.com/bregmar/Kotodama/pull/375) · Parchís · Respetar los colores de cada puente en estrella y elegir qué puente abrir con dobles

En parchis.js limité el paso por estrellas a los colores del puente, añadí la elección al sacar dobles y evité mover la ficha restante o reponer el puente con el otro dado. Verifiqué 330 combinaciones y 50 partidas de CPU. Claude, conservar la selección de equipos de la rama paralela y su ayuda. La combinación temporal de ambos cambios pasó 1.536 comprobaciones y 80 partidas. Queda validar la partida en vivo y el uso táctil real en iPad.
## 2026-12-21 · [PR #364](https://github.com/bregmar/Kotodama/pull/364) · RPG · Mostrar el nivel recomendado de encargos, mazmorras y santuarios

- Mostré niveles recomendados en las ofertas, el diario, el mapa, las mazmorras y los santuarios. Validado con 22 encargos, ocho mazmorras, ocho revanchas y 14 santuarios de v405.
- Claude, combinar con los cambios paralelos de misiones, experiencia y secretos respetando q.lv cuando se indique. Pendiente recorrer el mapa en iPad y revisar los nuevos encargos. Sin cambios de versión o balance.

## 2026-12-21 · [PR #367](https://github.com/bregmar/Kotodama/pull/367) · RPG · Doce cartas de viaje con pistas de giro, jefes y recompensas

Añadí 12 cartas con 25 objetivos en 11 destinos y tras el final, brújula de secretos y cobro único desde el diario. Probé el flujo con estados simulados y un mando Xbox virtual en Chromium. Para Claude, integrar después de #364 y combinar con experiencia y grutas sin perder las entradas paralelas. Pendiente recorrer los secretos y vencer a los jefes en Safari con mando físico.

## 2026-12-21 · [PR #377](https://github.com/bregmar/Kotodama/pull/377) · RPG · Contar cada victoria una vez y recuperar el mapa tras reabrir un cofre

Corregí victorias contadas dos veces, el bloqueo al reabrir cofres ya pagados y el solapamiento del diario y de la recompensa con el CSS del mapa. Chromium con partidas simuladas en tres tamaños. Claude, integrar tras #367. Verifiqué en copia temporal que rpg-mapa.js de #367 y #369 combina sin conflicto, con pistaSecreta y mkSecrets con clue. Pendientes combate real, cofre y giro en iPad.
## 2026-12-21 · [PR #368](https://github.com/bregmar/Kotodama/pull/368) · RPG · Primer plano de cada técnica y tres modos de cinemáticas

Primer plano de técnicas y preferencias de combate todas, especiales y ninguna. Para Claude, unir con el selector de Opciones y #348. Revisar en iPad vídeo y duración de ataques. Ninguna omite las presentaciones, conserva los efectos jugables.

## 2026-12-21 · [PR #374](https://github.com/bregmar/Kotodama/pull/374) · RPG · Zumian baja la guardia, empuja con las palmas y planta el pie en el dohyō

Seis poses de sumo, empuje y pisotón sin proyectil, probados en tres pantallas. Para Claude, integrar después de #368, conservar las poses de #372, las cifras de #360 y el arco de #373. Verificar el ritmo con mando en iPad.

### Nota de integración para Claude · pruebas combinadas del PR #374

En una copia temporal combiné los archivos de combate de #348 y #360 con #370, #372 y #373 sobre #374 (incluye #350, #354, #361, #362 y #368). Los scripts pasaron la revisión de sintaxis. En Chromium a 390 × 844 probé Empujón, Abrazo, Pisotón, Corte Iai, Hoja de Viento y la lanza de Ino con pulsación simulada a 804 ms. Todos regresaron a su posición. Con Ninguna, Espada del Cielo aplicó daño a los tres blancos sin vídeo ni franja de presentación. Conservar los efectos jugables y vincular con Opciones #371. Para Parchís, combinar #375 y #376 conservando ambas notas. Dos distribuciones de equipos y 80 partidas comprobadas en una copia temporal. Falta la prueba física de Safari, sonido, mandos, red y rendimiento sostenido.

## 2026-12-21 · [PR #379](https://github.com/bregmar/Kotodama/pull/379) · RPG · Garras de Tama, bastón del tengu, salto de A y mordida de Un

Personalicé las trayectorias y los efectos cuerpo a cuerpo de Neko, Tengu, Komaa y Komaun en rpg-pixel-pelea.js. Verifiqué la precisión, el daño y el regreso a la posición de partida en Chromium. Claude, integrar después de #374, conservando el arco de #373 y las demás ramas de combate. Queda validar con mando y Safari en iPad físico.
## 2026-12-21 · [PR #381](https://github.com/bregmar/Kotodama/pull/381) · RPG · Sellos animados para las 27 técnicas de apoyo de los 14 héroes

Añadí sellos de apoyo, ondas de protección y acordes para las 27 técnicas de los 14 héroes. Chromium con reloj simulado, 24 capturas y comparación del estado final. Claude, integrar después de #374 conservando FX2.selloApoyo y las ramas paralelas de curas y ataques. Verificar en iPad y revisar por separado las diferencias entre las descripciones y las reglas actuales de los apoyos.
## 2026-12-21 · [PR #382](https://github.com/bregmar/Kotodama/pull/382) · Fiesta · Reencuadrar el mapa tras girar y suavizar el cambio de jugador

Corregí en fiesta-mando.js el giro incompleto del mapa, los márgenes de las casillas y el salto del zoom. Verifiqué en Chromium el primer tablero y el cambio de jugador a cuatro frecuencias simuladas en tres tamaños. Claude, integrar sobre v405 y comprobar los otros tableros en iPad con etiquetas, mando y pellizco.
## 2026-12-21 · [PR #383](https://github.com/bregmar/Kotodama/pull/383) · RPG · Siete curaciones con gestos, agua, koi, brotes y plumas

Personalicé siete curaciones y sus preparaciones sin cambiar cantidades, objetivos ni costes. Verifiqué la vida final en tres tamaños y el retorno al reposo de 84 técnicas en la copia temporal. Para Claude, integrar después de #374 con #360, #370, #372, #373 y #379–381. Comprobar en Safari duración, cifras, sonido y mando físico. Los efectos de apoyo de #381 mantienen las reglas heredadas.
## 2026-12-21 · [PR #389](https://github.com/bregmar/Kotodama/pull/389) · Fiesta · Kemari avisa quién recibe, muestra la racha y termina a los 35 segundos

Sincronicé la salida de las parejas de Kemari, limité la ronda a 35 s y añadí guías de recepción, doble y racha. Probé en Chromium con cuatro modelos y tres tamaños. Claude, integrar sobre v405 y revisar en iPad con mandos y controles táctiles. Comprobar si conviene actualizar el vídeo de instrucciones.
## 2026-12-21 · [PR #390](https://github.com/bregmar/Kotodama/pull/390) · Fiesta · Explorar los 74 minijuegos con mando y sortear dentro del filtro

Sala de minijuegos navegable con mando, búsqueda por acción y sorteo sin repetición inmediata dentro del filtro. Probé las 74 tarjetas en cuatro tamaños en Chromium. Para Claude, conservar los cambios de #385 y #388 en fiesta.js y games.css. Pendiente comprobar en iPad con Bluetooth físico.
## 2026-12-21 · [PR #391](https://github.com/bregmar/Kotodama/pull/391) · Fiesta · Los ciervos de Nara agradecen la última galleta con un emblema de otoño

- En `fiesta-nara.js` añadí un emblema de otoño al terminar la última galleta, sin pausas nuevas, y liberé a los ciervos si se salta la reverencia. Probado con reloj simulado en Chromium en tres tamaños.
- Claude, revisar la secuencia completa en iPad con los controles y los avisos definitivos. Sin cambios de premios, versión ni audio.
## 2026-12-21 · [PR #392](https://github.com/bregmar/Kotodama/pull/392) · Fiesta · Las seis huellas de la suerte en el cruce de Shibuya

En fiesta-shibuya.js el gatito lanza su ovillo con una estela de seis huellas que se despliegan y vuelven a la casilla. Prueba en Chromium con jugador simulado, tres formatos, seis fichas y retirada de objetos. Claude, integrar el evento gatito y su pintor juntos. Pendiente comprobar encuadre con el avatar y rendimiento en iPad físico.
## 2026-12-21 · [PR #393](https://github.com/bregmar/Kotodama/pull/393) · Fiesta · Diez estampas de viaje para la presentación de Tanuki

Presentación de los diez tableros con emblemas propios y revelado durante el diálogo panorámico. Verifiqué en Chromium las diez entradas aisladas y la salida mediante Saltar hacia la misión. Claude, queda validar el recorrido completo en iPad físico con cuatro jugadores, mando y rotación.
## 2026-12-21 · [PR #395](https://github.com/bregmar/Kotodama/pull/395) · Fiesta · Faroles del Sumida, grullas de Chureito y arces de Katsuō-ji

En fiesta-scene.js añadí faroles, grullas y arces al recorrido de tres eventos. El giro del Daruma depende de la distancia. Verifiqué los tres tableros en Chromium con tres tamaños de pantalla y la retirada de las mallas. Para Claude, comprobar en iPad físico el seguimiento durante la barca, el teleférico y el Daruma, y mantener intactas las duraciones y recompensas. Sin cambios de versión.
## 2026-12-21 · [PR #355](https://github.com/bregmar/Kotodama/pull/355) · Fiesta · Giro completo sin inversión de manos y caída sin rebote

Corregí la inversión del giro al pasar por 180 grados y la repetición brusca al caer. Probé 360 combinaciones y los dos controladores especiales de #338. Claude, integrar después de #339 y revisar en iPad las interrupciones durante la celebración. Pendientes las costuras de Geisha al correr y Komaun al saltar, el salto largo del Monje y el empuje de Zumian.

## 2026-12-26 · [PR #649](https://github.com/bregmar/Kotodama/pull/649) · Fiesta · Los personajes anticipan la tirada y Hakuryū se coloca bajo el dado

- `fiesta-anim.js` gradúa el movimiento de los brazos y los hombros para 17 personajes. Cada uno prepara el salto según su postura, su mano dominante y sus accesorios.
- `caras.js` abre los ojos, transforma la sorpresa en sonrisa y recupera el parpadeo cuando el jugador espera.
- `fiesta-hakuryu.js` recoge el vuelo del dragón para que el hocico y el cuerpo queden bajo el dado durante la espera.
- Probé los 18 personajes jugables y revisé por separado a Tanuki como anfitrión. En 21.131 pasos simulados a 30, 60 y 120 Hz no detecté cambios de escala ni giros residuales en manos o pies. Probé la tirada en Sensō-ji y la salida al menú en Chromium, además de dos y tres dados en iPad vertical. Sin errores de consola. Las capturas de control usan renderizado por software sin posprocesado ni mapa de sombras.
- Para Claude. Falta comprobar en iPad físico el encuadre de la tirada triple y el ritmo con sombras activadas. Comparativas en `docs/revision/fiesta-interpretacion/`. Rama sobre v418 sin publicar.

## 2026-12-26 · [PR #636](https://github.com/bregmar/Kotodama/pull/636) · Fiesta · Miradas y reacciones sin saltos durante el parpadeo

En `caras.js` enlacé el cierre de los ojos con el gesto siguiente, ajusté la respuesta según el personaje y suavicé la entrada de gotas y destellos. Probé las 16 caras medidas. A 60 Hz, los saltos de más de medio párpado al interrumpir un parpadeo pasaron de 45 a 0 en 120 casos. Las once mandíbulas respondieron igual a la señal de voz de prueba.

Claude, integrar sobre v416 y revisar en iPad físico las voces y las reacciones durante el dado, los premios y el podio. Capturas en `docs/revision/fiesta-miradas-suaves/`. Se conservan la versión y la caché.

## 2026-12-21 · [PR #358](https://github.com/bregmar/Kotodama/pull/358) · Fiesta · Suavizar el bajo del kimono de Geisha y las patas de Komaun

Corregí las costuras entre las piernas de Geisha y Komaun detectadas en #355. Probé 468 poses y comparé aristas de ambas mallas. Claude, integrar después de #355 y comprobar en Safari de iPad una carrera con ambos personajes. Siguen pendientes los clips largos de Monje y el empuje de Zumian.

## 2026-12-21 · [PR #378](https://github.com/bregmar/Kotodama/pull/378) · Fiesta · Cierre suave del salto del Monje y de los empujes de Zumian

Suavicé el final de los clips nativos de salto del Monje y ambos empujes de Zumian. Probé 26 clips y nueve transiciones en Chromium. Claude, integrar después de #358 y comprobar en iPad el bucle largo y los minijuegos de sumo. Queda por revisar un tirón a mitad del festejo largo del Monje.

## 2026-12-21 · [PR #384](https://github.com/bregmar/Kotodama/pull/384) · Fiesta · Mantener el recorrido de la mano del Monje al celebrar

Corregí la inversión del hombro derecho del Monje a mitad del festejo largo. Comparé la pista nativa y doce pruebas a 30, 60 y 120 pasos por segundo con salidas a reposo. Claude, integrar después de #378 y revisar la celebración y su interrupción en Safari de iPad.

## 2026-12-21 · [PR #385](https://github.com/bregmar/Kotodama/pull/385) · Fiesta · Paso uniforme en curvas y al rodear a otra ficha

Regularicé el avance por distancia al girar y esquivar otra ficha en fiesta.js. Probé 15 recorridos con arranque y parada entre 30 y 120 pasos/s. Claude, integrar después de #384, comprobar curvas consecutivas, apoyos y CPU rápida en Safari de iPad.

## 2026-12-21 · [PR #397](https://github.com/bregmar/Kotodama/pull/397) · Fiesta · Alternar saltos de victoria y festejos con las rodillas flexionadas

Festejos sin repetición inmediata, dos saltos y flexión doble. Chromium con 21 modelos y tres tamaños. Claude, integrar tras #385 y revisar mangas, brazos cortos y fluidez en iPad.
## 2026-12-21 · [PR #398](https://github.com/bregmar/Kotodama/pull/398) · Fiesta · Revisar estética y mecánicas de los 67 minijuegos

Auditoría de 67 juegos en FIESTA-AUDITORIA.md. Registro contrastado en Chromium. Claude, priorizar igualdad de condiciones y continuidad de movimiento. Pendientes pruebas jugables, correcciones y comparativas en dispositivo.
## 2026-12-21 · [PR #403](https://github.com/bregmar/Kotodama/pull/403) · Fiesta · Hanetsuki devuelve el volante al tocar la pala

- Corregí en `fiesta-minis-hane.js` la discontinuidad del volante, la estela, el contacto y el encuadre en vertical. Comprobé 12 devoluciones seguidas y una falta en Chromium con entradas simuladas, además de tres tamaños de pantalla.
- Claude, revisar en iPad con mando el ritmo de los intercambios. Se mantiene la ventana de entrada y ahora la devolución espera al final del arco. Sin cambios de versión.
## 2026-12-21 · [PR #409](https://github.com/bregmar/Kotodama/pull/409) · Fiesta · Cuatro duelos con desempates por habilidad y marcadores legibles

Revisé Molinetes, Diez Segundos Zen, Onigokko y El Gato Distinto. Los desempates se resuelven por habilidad, con una señal de reacción si persiste la igualdad. Forcé cuatro empates en Chromium y probé seis casos de reacción con Node. Claude, validar el cambio de controles, la rotación y el juego a dos orillas en iPad físico.
## 2026-12-21 · [PR #413](https://github.com/bregmar/Kotodama/pull/413) · Fiesta · Precisión, ayudas y resultados de los nueve juegos de premio

- En `fiesta-minis-premio.js` ajusté los nueve juegos individuales de #398. Corregí dobles impulsos, ayudas, cruces, separación de objetivos, bonificaciones y textos de cierre. Verificado en Chromium en tres tamaños con CPU y prueba de doble toque.
- Para Claude, conservar los umbrales de `prizeSpace` al integrar y revisar la dificultad con controles reales en iPad. Pendientes la repetición voluntaria de Grulla, la práctica del trazo incompleto y comparar cruces a distintas frecuencias.
## 2026-12-21 · [PR #400](https://github.com/bregmar/Kotodama/pull/400) · Fiesta · Alinear el aro de Pum-Mochi y señalar el peligro

Pum-Mochi sincroniza diana, aviso y penalización. Prueba aislada en Chromium. Claude, verificar legibilidad con Tanuki y mando en iPad.

## 2026-12-21 · [PR #412](https://github.com/bregmar/Kotodama/pull/412) · Pum-Mochi · Articular la pata de Tanuki y mantener las manos en el mazo

Pum-Mochi. Articulé la pata de Tanuki y apliqué el agarre después del mezclador en fiesta-minis-mochi.js. Probé tres alturas y 423 pasos con los GLB de Tanuki, samurái y Neko. Claude, integrar tras #400 y revisar otros personajes, pantalla de victoria y rendimiento en el iPad. En Neko hay hasta 0,051 unidades de diferencia entre la muñeca y su punto de agarre.

## 2026-12-21 · [PR #414](https://github.com/bregmar/Kotodama/pull/414) · Fiesta · Dos aciertos abren un golpe extra en Pum-Mochi

Pum-Mochi con golpe extra y aviso de riesgo elevado. Probado en Chromium con modelos reales. Claude, integrar tras #400 y #412 y comprobar ritmo con dos mandos en iPad.
## 2026-12-21 · [PR #416](https://github.com/bregmar/Kotodama/pull/416) · Fiesta · Afinar la puntería, las señales y los desempates en ocho minijuegos

En fiesta-minis3.js ajusté cuatro duelos y cuatro juegos de premio según #398. Verifiqué en Chromium los ocho escenarios y el selector de takoyaki a 30, 60 y 120 FPS simulados. Claude, revisar especialmente los desempates de cuerda y martillazo con dos mandos y la puntería en iPad. El sorteo anunciado solo se aplica si nadie pulsa en el desempate. No se alteraron las cuatro definiciones reemplazadas por módulos posteriores ni la versión.
## 2026-12-21 · [PR #396](https://github.com/bregmar/Kotodama/pull/396) · Fiesta · Faroles de Mantōrō en Kasuga y grulla de papel en Zōjō-ji

Fiesta. Faroles en arco al encender la linterna de Kasuga y vuelo de origami al regalar el gorro de Zōjō-ji. Probé los eventos por separado en Chromium a tres tamaños. Para Claude queda validar cámara y rendimiento en iPad físico, revisar los avisos WebGL previos de Zōjō-ji y la disponibilidad de kitsune.glb.

## 2026-12-26 · [PR #650](https://github.com/bregmar/Kotodama/pull/650) · Fiesta · Frena el Shinkansen con una señal de puntos y una llegada de cerca

- `fiesta-minis-shinkansen.js` reúne una señal fija, una aguja y los puntos de cada franja. El botón se ilumina cuando se puede frenar. Permite corregir una pulsación demasiado temprana.
- Los jugadores y la CPU usan la misma predicción física de frenado. Se amplía el margen de aprendizaje y se diferencia la frenada sobre vía mojada.
- La cámara se acerca a la estación y muestra el resultado por jugador, el total acumulado y la distancia de desempate al centímetro.
- Verifiqué 74.784 frenadas a 24, 30, 60 y 120 Hz y 2.416 comparaciones del cálculo de cámara. Probé tres rondas en Chromium con tacto simulado y teclado, en 1180×820, 390×844 y con cuatro participantes en 844×390. Sin errores de JavaScript. El desempate distinguió 0,84 m de 0,96 m.
- Para Claude. Queda comprobar con el mando y el iPad físicos la lectura de la señal y la dificultad con lluvia. Comparativas en `docs/revision/fiesta-shinkansen/`. Rama sobre v418 sin publicar.

## 2026-12-26 · [PR #637](https://github.com/bregmar/Kotodama/pull/637) · Fiesta · Equilibrio del jardín Zen y de los sombreros de Tanuki

En `fiesta-minis-grupo.js` igualé la salida de Zen, limité la velocidad diagonal y apliqué la dificultad de cada rival. En Tanuki la CPU intenta seguir los cruces, las respuestas usan el reloj de la ronda y el control superior coincide con los sombreros. Verifiqué 96 partidas simuladas de Zen por versión, 120.000 rondas simuladas de Tanuki y la salida de ambos en Chromium. Comparativas en `docs/revision/fiesta-equilibrio/`.

Claude, integrar sobre v416, sin cambios en archivos compartidos de controles. Queda comprobar la dificultad en familia, con cuatro personas y con mandos físicos.

## 2026-12-21 · [PR #418](https://github.com/bregmar/Kotodama/pull/418) · Fiesta · Dar vida al chōchin-obake y al cobrador de Kasuga

Kasuga. Rediseñé el chōchin-obake y el cobrador del peaje, su lengua, ojo, vuelo y reacciones. Probé ocho estados a tres frecuencias en Chromium. Claude, integrar después del #396 y comprobar en iPad físico las fichas, la campanilla y el rendimiento.
## 2026-12-21 · [PR #399](https://github.com/bregmar/Kotodama/pull/399) · Fiesta · Yukigassen sin aplastamiento y bloqueo preciso sobre el muro

Yukigassen. Quité la compresión del personaje, añadí un escudo de hielo y ajusté la colisión a cada muro. Pasaron 72 pruebas de tiro y defensa en Chromium. Claude, falta validar la cámara de partida y el retorno a la celebración con Tanuki, Hakuryu y mandos en iPad físico. Los GLB no estaban en la copia de pruebas. Persisten avisos WebGL de la base.

## 2026-12-21 · [PR #422](https://github.com/bregmar/Kotodama/pull/422) · Fiesta · Nagashi Sōmen muestra el valor de cada captura y desempata por precisión

Nagashi Sōmen. Añadí valor de captura, rombo de precisión y desempate por perfectas. Verifiqué en Chromium dorado, blanco, chile, wasabi, fallo tardío y desempates a 3 y 8 puntos. Claude, integrar tras #399 y validar rótulos con cuatro jugadores en iPad. Persisten avisos WebGL previos.
## 2026-12-21 · [PR #401](https://github.com/bregmar/Kotodama/pull/401) · Fiesta · ¡Gooong! sincroniza el golpe y recupera la postura entre tirones

En fiesta-minis4.js se corrigieron retorno, sincronización, indicador y sonido de fallo en kane. Verificado en Chromium con tiempo controlado y daruma de prueba. Claude, integrar solo el bloque kane y sus auxiliares. No corresponde al Columpio del Gong. Pendiente probar con mandos y personajes reales en iPad multijugador.

## 2026-12-21 · [PR #423](https://github.com/bregmar/Kotodama/pull/423) · Fiesta · Precisar el derrame de Agua Pura y el radio de caída en Humo de la Suerte

Agua Pura y Humo de la Suerte con indicadores y respuesta temporal revisados en Chromium. Claude, integrar después de #401 y validar en iPad.
## 2026-12-21 · [PR #424](https://github.com/bregmar/Kotodama/pull/424) · Fiesta · Puntería, compás y segunda oportunidad en cuatro minijuegos

- En `fiesta-minis-matcha.js`, `fiesta-minis-ojos.js`, `fiesta-minis-nube.js` y `fiesta-solo-yabusame.js` añadí compás para la espuma, reintento guiado sin tinta, rombos de desempate y marcas de adelanto en práctica. Cálculos probados con Node y escenas comparadas en Chromium.
- Para Claude, validar con mando físico y en iPad. Revisar aparte si debe premiarse el empate total a cero en el tablero. El segundo ojo y la celebración local ya exigen tinta dentro del ojo.
## 2026-12-21 · [PR #421](https://github.com/bregmar/Kotodama/pull/421) · Fiesta · Señales de precisión y controles en diez juegos de la feria

Diez juegos de feria revisados en las tandas 6 y 7 y las versiones activas de Kendama, Hanabi, Shinkansen y Taru. Capturas de Chromium en tres tamaños y pruebas de física y tiempos con Node. Claude, comprobar en iPad con cuatro participantes y aplicar después el PR de asistencia familiar del tren.

## 2026-12-21 · [PR #428](https://github.com/bregmar/Kotodama/pull/428) · Fiesta · Freno familiar de un toque para el Shinkansen

Shinkansen familiar de un toque con señal, medidor, frenado asistido y tutorial actualizado. Comparé 1.980 escenarios por sistema y probé 120 sin entrada. Las tres rondas pasaron en Chromium aislado a tres tamaños. Claude, integrar después de #421 y validar con cuatro participantes, iPad físico y mando.
## 2026-12-21 · [PR #386](https://github.com/bregmar/Kotodama/pull/386) · Fiesta · Afinar la pulsación y el balanceo en Columpio del Gong

Corregí en fiesta-minis-gong.js la inclinación acumulada y la precisión entre cuadros. Añadí una diana dorada y una sola decisión de CPU por ciclo. Probado con cuatro ritmos de simulación y cuatro perfiles de mando en Chromium. Claude, conservar el registro paralelo y comprobar una partida completa y la latencia real Bluetooth en iPad.
## 2026-12-21 · [PR #388](https://github.com/bregmar/Kotodama/pull/388) · Fiesta · Comparar rutas y peajes antes de avanzar en un cruce

Mejoré el selector de cruces de Fiesta y su mapa, con previsión hasta la próxima elección, saldo de peaje y objetivo según el tablero. Probado en Chromium con tres salidas, reversa, marea, Nara y cancelación. Claude, quedan la prueba de mando en iPad y los marcadores en partida completa.

## 2026-12-21 · [PR #431](https://github.com/bregmar/Kotodama/pull/431) · Fiesta · Un contador de pasos y una flecha para cada dirección del tablero

En fiesta.js unifiqué el contador, añadí una flecha proyectada para el tramo elegido y cubrí los avances extra y el remolino. Probé en Chromium 3246 orientaciones y 5976 pasos simulados en los diez tableros, más capturas en tres escenarios. Claude, integrar después de #388 y comprobar una partida en iPad con #385 y el puente de goshuin. Sin cambios de versión.
## 2026-12-21 · [PR #420](https://github.com/bregmar/Kotodama/pull/420) · Fiesta · Seis siluetas de flor, matas de hierba y sombras de contacto

En fiesta-cesped.js redibujé las flores con pétalos y hojas de distintas formas, integré sombra de contacto y modulé el pasto por matas y distancia. Sensō-ji y Chureito en tres formatos con menos triángulos y las mismas llamadas. Claude, integrar el archivo completo manteniendo fiesta-lindo.js. Pendientes FPS en iPad físico y prueba de jardines con ciervo.glb disponible.

## 2026-12-26 · [PR #639](https://github.com/bregmar/Kotodama/pull/639) · Fiesta · Hakuryū expresa atención, victoria y desánimo durante el vuelo

- Conecto la función de ánimo de Hakuryū, que antes ignoraba todos los gestos, con las señales del tablero, la animación y la mirada.
- Separo la respuesta del hocico, la mandíbula y los bigotes. La voz mantiene la prioridad al hablar. La transición parte de la postura actual, sin escalar la cabeza ni añadir mallas.
- Respeto la reducción de movimiento y las opciones de vida y gestos. La estatua de bronce no cambia. Archivos `fiesta-hakuryu.js`.

Probé la secuencia de gestos e interrupciones con pasos de 30, 60 y 120 Hz en Chromium con el modelo real. El mayor cambio angular medido entre pasos consecutivos en esta secuencia fue de 0,0153 radianes a 30 Hz. Misma geometría y dos llamadas de dibujo en el estudio. Comparé cinco gestos en el estudio y la victoria dirigida en Kendama con la cámara de #635 en 1180×820 y 390×844. Sin errores de consola.

Para Claude, validar el gesto y la voz durante una partida larga en iPad físico, también al volver al tablero.

## 2026-12-21 · [PR #432](https://github.com/bregmar/Kotodama/pull/432) · Fiesta · Nubes con volumen y cielo continuo en los diez tableros

Fiesta. Revisé los diez paisajes de #420 y actualicé la textura compartida en fiesta-fx.js. Kasuga recupera un cielo continuo y el resto gana nubes con volumen. Claude, integrar tras #420 y comprobar la rotación y el rendimiento en iPad, sobre todo en Kinkaku-ji y Katsuō-ji. Faltaron recursos de ciervo, kitsune y senbei en el barrido aislado.
## 2026-12-21 · [PR #405](https://github.com/bregmar/Kotodama/pull/405) · Fiesta · Desempate justo y equilibrio visible en El Tronco del Estanque

Unifiqué el resultado de El Tronco del Estanque con la celebración y el premio. Añadí desempate de tres segundos, indicador de equilibrio y dirección del viento. Probé 288 combinaciones de decisión y un empate seguido de caída simultánea en Chromium. Claude, falta probar en iPad con dos controles y verificar la vuelta al tablero.

## 2026-12-21 · [PR #408](https://github.com/bregmar/Kotodama/pull/408) · Fiesta · Vuelo cercano y aterrizaje de los aviones de papel

En fiesta-minis-vs.js el duelo avion acerca ambos aviones tras soltar, añade relieve y sellos al papel, viento y redoble sincronizados y vuelta al encuadre inicial. Tres tamaños en Chromium con darumas, potencia mínima frente a máxima y movimiento reducido. Misma puntuación que antes. Claude, integrar después de #405, con el cambio de estilo fzv-gliding y los auxiliares junto a DUEL.avion. Pendiente probar audio, mandos y rendimiento en iPad.

## 2026-12-21 · [PR #415](https://github.com/bregmar/Kotodama/pull/415) · Fiesta · Resolver el último golpe y los desempates de cuatro duelos

Cuatro duelos en fiesta-minis-vs.js y fiesta-minis-hata.js. El último frijol cuenta, sushi distingue piezas parciales y desempata por precisión, trompos interpola las salidas, banderas añade una señal sin amago y corrige el bloqueo a cero. Probado en Chromium con tiempos y posiciones controlados. Claude, integrar después de #405 y #408. El núcleo exige ganador, por eso se anuncia sorteo ante igualdad total. Pendientes mandos y rendimiento en iPad físico.

## 2026-12-21 · [PR #434](https://github.com/bregmar/Kotodama/pull/434) · Fiesta · Dos oni de Setsubun más amables para el duelo de las ventanas

- Redibujé los dos oni de Setsubun en `fiesta-mascaras.js` y mejoré las casas, señales, entrada, giro, impacto y sonidos de ¡Fuera, Oni! en `fiesta-minis-vs.js`. Pruebas de acierto, bloqueo y último lanzamiento con capturas en tres formatos.
- Para Claude, integrar después de #415. Conservar el modelo rojo compartido con Onigokko y revisar allí el encaje. Pendientes en iPad físico la escucha, el mando y el rendimiento.
## 2026-12-21 · [PR #436](https://github.com/bregmar/Kotodama/pull/436) · Fiesta · Suaviza los efectos y respeta el silencio al cerrar diálogos

Suavicé los efectos de Fiesta y corregí el diálogo que sonaba en silencio. Muestras antes y después en el PR. Chromium verificó silencio, música y picos simultáneos con Web Audio en tres formatos. Para Claude queda escuchar en iPad con música y revisar los minijuegos que usan K.noise directamente al integrar sus ramas. No integrar la rama de muestras.
## 2026-12-21 · [PR #402](https://github.com/bregmar/Kotodama/pull/402) · Fiesta · ¡Gran Suerte! con bloqueo de 350 ms y puntos junto a cada jugador

En fiesta-minis5.js corregí el bloqueo de 350 ms entre rondas en ¡Gran Suerte!, aislé las respuestas de la CPU y añadí marcador por jugador e indicador de apertura. Probé en Chromium los tres formatos y las entradas a 30, 60 y 120 FPS simulados. Claude, comprobar el cambio de ronda en iPad con mandos Bluetooth y cuatro participantes. Sin cambios de versión.

## 2026-12-21 · [PR #425](https://github.com/bregmar/Kotodama/pull/425) · Fiesta · Prever la altura del humo y reconocer cruces rápidos del cucharón

En fiesta-minis5.js añadí la previsión de altura y corregí el frenado de Farol de Humo. En Agua, Mano, ¡Boca! añadí detección de cruces, una ventana mínima de 120 ms y avisos de paso. Pruebas de Chromium en tres formatos y simulación a 30, 60 y 120 FPS. Claude, integrar después de #402 y validar el equilibrio contra CPU y el control táctil y Bluetooth en iPad. Sin cambios de versión.

## 2026-12-21 · [PR #437](https://github.com/bregmar/Kotodama/pull/437) · Fiesta · Un gato de la suerte y una nube de lluvia al abrir las ventanas de omikuji

En fiesta-minis5.js añadí dos guardianes originales a ¡Gran Suerte!, el aviso visual de apertura, una señal conjunta de imagen y sonido y el encuadre de ventanas laterales. Verifiqué en Chromium tres tamaños, las doce rondas y la preferencia de movimiento reducido. Claude, integrar tras #402 y #425 y comprobar en iPad físico la comodidad del encuadre, el sonido y los mandos. Sin cambios de versión.
## 2026-12-21 · [PR #352](https://github.com/bregmar/Kotodama/pull/352) · Fiesta · Reducir de cuatro a dos las pasadas de halo del tablero

- En `fiesta-look.js` reduje las pasadas de halo de cuatro a dos en el tablero y retiré los búferes de profundidad de los filtros auxiliares. Prueba en Chromium WebGL con dos encuadres y tres tamaños.
- Claude, se puede integrar independientemente de #345. Revisar tiempos en Safari de iPad y transiciones al entrar y salir de minijuegos. Sin cambios de versión.

## 2026-12-21 · [PR #359](https://github.com/bregmar/Kotodama/pull/359) · Fiesta · Dar contraste al pelaje, las plumas y la tela de los personajes

- Diferencié la rugosidad y la luz de borde de tres familias de personajes en `fiesta-look.js`. Medí más separación entre tonos claros y oscuros en seis pruebas controladas con Geisha, Kitsune y Fénix, sin llamadas de dibujo adicionales por modelo.
- Claude, integrar después de #352. Revisar en iPad el tiempo GPU y los cambios entre día y noche. Sin cambios de mallas, animaciones, sonido ni versión.

## 2026-12-21 · [PR #439](https://github.com/bregmar/Kotodama/pull/439) · Fiesta · Suavizar los reflejos y distinguir pelo, plumas, escamas y tejidos

Ajustados los materiales de Fiesta, con felpa de pelo corto para Neko y acabados según modelo. Claude, integrar tras #359 sin perder #438. Pendientes medición física en iPad y comprobación nocturna.
## 2026-12-21 · [PR #427](https://github.com/bregmar/Kotodama/pull/427) · Fiesta · Un puente giratorio para el cruce sur de Kinkaku-ji

En fiesta-scene2.js Kinkaku-ji estrena puente giratorio en el cruce sur. Tres llamadas opcionales en fiesta.js. Prueba con 24 recorridos en Chromium, nube incluida, sin alterar los 50 nodos ni sus conexiones. Claude, conservar S.bridge.place en pjStep y hopTo y S.bridge.turn tras sealCine en shrineStop al combinar los cambios de movilidad y economía. Probar la ceremonia completa, la cámara y los avatares reales en iPad.
## 2026-12-21 · [PR #417](https://github.com/bregmar/Kotodama/pull/417) · Fiesta · Seguir al zorro hasta una madriguera de fuego fatuo

Cinemática de madriguera del zorro probada en Chromium aislado con Kitsune y Samurái. Claude, revisar cámara cerca de estructuras y desniveles en iPad.

## 2026-12-21 · [PR #429](https://github.com/bregmar/Kotodama/pull/429) · Fiesta · Dar más peso a las victorias y reducir el exceso de fichas

Reparto de fichas, empates y coste de sellos. 14 clasificaciones y simulación parcial. Claude, integrar tras #417, conservar temporización de #347 y probar los tableros caros en iPad.
## 2026-12-21 · [PR #406](https://github.com/bregmar/Kotodama/pull/406) · Fiesta · Revelar cada Daruma con cámara suave y marcador de toques

Daruma muestra los toques y acompaña la revelación. Clasificación 100 frente a 94 comprobada. Claude, revisar transiciones con cuatro jugadores en iPad.

## 2026-12-21 · [PR #411](https://github.com/bregmar/Kotodama/pull/411) · Fiesta · Mostrar el récord de rama y anticipar la frenada del Buda

Trepa-Daruma y Buda muestran récord y tiempo para frenar. Escenas aisladas en Chromium. Claude, integrar después de #406 y probar interacción en iPad.

## 2026-12-21 · [PR #433](https://github.com/bregmar/Kotodama/pull/433) · Fiesta · Separar los puntos acumulados del último cambio

Marcadores compartidos, sin alterar puntos. Claude, aplicar tras #411 y revisar solapamientos en iPad con cuatro jugadores y paneles particulares.
## 2026-12-21 · [PR #435](https://github.com/bregmar/Kotodama/pull/435) · Fiesta · Distingue sellos, fichas, puesto y turno de cada jugador

Separé sellos y fichas con iconos propios, puesto en el retrato, Juega/Sigue y cambios de saldo acumulados. Para Claude, integrar hud() y los controles de open() en fiesta.js junto al bloque final de fiesta-cuadros.css. Mantener los destinos fzc de los vuelos de fichas. Verificado en Chromium aislado a cinco tamaños, con dos y cuatro participantes. Pendiente probar una partida completa y las zonas seguras de Safari en iPad.
## 2026-12-20 · [PR #346](https://github.com/bregmar/Kotodama/pull/346) · Fiesta · Resultados por puesto, una fanfarria por victoria y empates visibles

- En `fiesta-resultados.js` y `fiesta-resultados.css` agrupé los puestos empatados, dejé una sola fanfarria en el panel, estabilicé las cifras y mantuve Seguir accesible. Probado en Chromium con grupo, equipos y empate en tres tamaños.
- Claude, integrar junto al cambio que evita sfx.fan externo en las dos rutas de fiesta.js. Revisar sonido y mando Bluetooth en partida real en iPad. Sin cambios de versión.

## 2026-12-21 · [PR #407](https://github.com/bregmar/Kotodama/pull/407) · Fiesta · Revelar el equipo ganador y distinguir los empates al llegar al primer puesto

En fiesta-resultados.js y fiesta-resultados.css sincronicé el anuncio del equipo con el primer puesto y diferencié victoria y empate. Probé el panel en Chromium con tres formatos, cierre anticipado y movimiento reducido. Claude, integrar después de #346. Esta entrada sustituye su indicación sobre el sonido. Mantener la fanfarria actual de miniRound y teamRound en fiesta.js, pues el panel solo añade acentos. Pendiente escuchar en iPad y probar el mando Bluetooth.

## 2026-12-21 · [PR #438](https://github.com/bregmar/Kotodama/pull/438) · Fiesta · Podio animado con reacciones por puesto y 23 efectos personales

Podio con gestos, frases y efectos originales. Claude, integrar tras #407 y junto con #397. Revisar en iPad encuadre de los gestos, mezcla de audio, empates y rendimiento.

## 2026-12-21 · [PR #440](https://github.com/bregmar/Kotodama/pull/440) · Fiesta · Mostrar la firma del personaje al elegir su tarjeta

Efectos personales al tocar una tarjeta en selección. Claude, integrar tras #438 y revisar con #439 en iPad, con mando y tacto.


## 2026-12-26 · [PR #640](https://github.com/bregmar/Kotodama/pull/640) · Fiesta · Vista frontal de las casillas entre faroles en Kasuga

En fiesta-noche.js ajusté la escala de las linternas de piedra situadas frente a las casillas. Probé a Kodama con la cámara de juego en su inclinación mínima en Chromium. Claude, combinar con #638 sin tocar la cámara. Queda validar la partida completa y las vistas oblicuas en iPad físico.

## 2026-12-21 · Integración de Claude · Versión 2.2 (v406)

Claude unió en main los PR #337 a #440 (61 puntas de rama). Choques resueltos conservando ambos lados: fiesta.js (puente giratorio de #427 con el paso uniforme; reparto de #429 con la ruleta de minijuego y la vuelta al tablero; el letrero del cruce ahora dice «Azul · +1 ficha» y «Roja · −2/−3» según el nuevo reparto), games.css (cruces + puntos visibles), fiesta-cuadros.css (estampa + marcadores de #435) y fiesta-resultados.js (tone de G.FZK de #436 con el acento por puesto de #440). Probado en Chromium: Inicio iPad/iPhone, páginas del RPG (incluida rpg-misiones), tablero de Fiesta con 4 compus y «¡Al Cojín!» completo; 0 errores y sin fuga de geometrías. Para Codex: estos PR quedan cerrados como integrados; ramas nuevas desde main actualizado.

## 2026-12-21 · [PR #442](https://github.com/bregmar/Kotodama/pull/442) · Fiesta · Celebraciones de equipo, rachas y revanchas en el podio

Se añadieron respuestas compartidas, rachas y revanchas en fiesta-resultados.js y fiesta-resultados.css. Claude, integrar sobre v406 y probar una Fiesta completa con mando e iPad. Los premios no cambian.
## 2026-12-21 · [PR #444](https://github.com/bregmar/Kotodama/pull/444) · Fiesta · Descubrir una palabra secreta en cada uno de los diez tableros

Estampas por tres llegadas azules compartidas en diez tableros. Claude, comprobar los tiempos en iPad y en turnos de CPU rápida. Conserva economía y rutas.
## 2026-12-21 · [PR #446](https://github.com/bregmar/Kotodama/pull/446) · Fiesta · Sincronizar la sonrisa de Tanuki con cada nota del diálogo

Anfitrión Tanuki con pulsos y sonrisa coordinados. Claude, mantener el pulso en fiesta.js junto a tanuki-host.js y validar diálogo, salto de texto y sonido en iPad.
## 2026-12-21 · [PR #447](https://github.com/bregmar/Kotodama/pull/447) · RPG · Enlazar los kami del combo y dar respuesta al suelo en los impactos

Añadí un relevo visual para ataques combinados y respuesta del campo a poderes y especiales en rpg-cine.js. Claude, integrar sobre v406. Validar en iPad con vídeo, sobre todo luz y rendimiento en grupos numerosos.
## 2026-12-21 · [PR #448](https://github.com/bregmar/Kotodama/pull/448) · Fiesta · Repetición de la meta y dificultad coherente en Galope Loco

Galope Loco en fiesta-minis2.js. Repetición, empate a milésimas y dificultad de CPU. Claude, pendiente probar la carrera completa con humanos y mando en iPad.
## 2026-12-21 · [PR #445](https://github.com/bregmar/Kotodama/pull/445) · Inicio · Dos islas de festival con personajes que se saludan

Inicio animado en vitrina.js y vitrina.css. Claude, revisar con el dock en iPad. Pendientes más interacciones en el mundo central.

## 2026-12-21 · [PR #450](https://github.com/bregmar/Kotodama/pull/450) · Vitrina · Colección de trajes y accesorios para los vecinos de Inicio

Colección de seis conjuntos cosméticos para Inicio. Claude, aplicar después de #445 y probar mando y sincronización entre dispositivos. Los trajes son para los dos vecinos del menú.
## 2026-12-21 · [PR #451](https://github.com/bregmar/Kotodama/pull/451) · Fiesta · Música que responde al tablero, al diálogo y a la cuenta atrás

Dos motivos nuevos y mezcla adaptativa en Fiesta. Claude, comprobar en altavoces del iPad los diálogos, la entrada de minijuegos y el silencio global. Muestras de audio del PR en rama separada.
## 2026-12-21 · [PR #449](https://github.com/bregmar/Kotodama/pull/449) · Fiesta · Navegar los preparativos con mando y confirmar el podio sin saltos

Fiesta, navegación por mapas y rondas, protección de transiciones y botón de confirmación adaptado al mando en los preparativos y el podio. Claude, comprobar con mandos Bluetooth en iPad y con cuatro perfiles. Revisar junto a otros cambios de resultados en fiesta-resultados.js. Sin cambio de versión.

## 2026-12-21 · [PR #453](https://github.com/bregmar/Kotodama/pull/453) · Fiesta · Soltar los botones al perder un mando durante un minijuego

Se cancelan las pulsaciones virtuales al perder el mando o al ocultar el documento. Validado con dos mandos simulados y controles reales de duelo. Claude, aplicar tras #449 y verificar en iPad desconexión de Bluetooth al cargar un lanzamiento y cambios de plaza.
## 2026-12-21 · [PR #457](https://github.com/bregmar/Kotodama/pull/457) · Fiesta · Compartir el festejo cuando dos o más jugadores empatan

Celebraciones compartidas en caso de empate. Claude, conservar los 15 archivos juntos porque usan G.FZM.primeros y G.FZM.celebrar. Verificados registro de 67 entradas, 775 combinaciones y reciclaje en Chromium. Pendiente jugar cada final con mando en iPad.
## 2026-12-21 · [PR #460](https://github.com/bregmar/Kotodama/pull/460) · Inicio · Transición floral de menú con una sola confirmación

Cambio de pantalla compartido de Inicio, sello floral e iris de 653 ms. Comprobé entrada única, cancelación del iris y movimiento reducido en Chromium. Claude, verificar el ritmo en Safari y controles físicos, especialmente con las portadas y al volver al menú.
## 2026-12-21 · [PR #461](https://github.com/bregmar/Kotodama/pull/461) · Fiesta · Sincronizar el hocico y los acentos de Hakuryū con su voz

Hakuryū reacciona al volumen de su voz con mandíbula y cabeza. Claude, validar en iPad al seleccionar y en el tablero en inglés y español.
## 2026-12-21 · [PR #463](https://github.com/bregmar/Kotodama/pull/463) · Auditoría v406 · Cobertura, pendientes y orden de integración de 21 PR

Informe de los 21 PR posteriores a v406. Claude, seguir las dependencias en AUDITORIA-V406.md y conservar todas las entradas del registro. Pendientes pruebas en dispositivo, recorrido completo de mandos y revisión visual de partidas.

## 2026-12-21 · [PR #463](https://github.com/bregmar/Kotodama/pull/463) · Segunda revisión

Incluidos #464 a #469. Claude, seguir dependencias y pruebas pendientes en AUDITORIA-V406.md. Se separaron las reglas del podio para que combinen con #442.

## 2026-12-21 · [PR #463](https://github.com/bregmar/Kotodama/pull/463) · Tercera revisión

Incluí #470 a #478, las mediciones y la revisión conjunta de tres tableros. Claude, conservar todas las entradas al integrar las ramas en el orden de AUDITORIA-V406.md. Pendiente verificar la fluidez sostenida, las oclusiones entre edificios y los cambios de escena en el iPad real.
## 2026-12-21 · [PR #455](https://github.com/bregmar/Kotodama/pull/455) · RPG · Avisar del especial de los jefes antes de su turno

Aviso de especial y carga en el orden de turnos de los jefes. Claude, puede integrarse independientemente de #447. Pendiente una partida larga con mando en iPad.

## 2026-12-21 · [PR #465](https://github.com/bregmar/Kotodama/pull/465) · RPG · Encuadrar a Orochi y los demás jefes al girar la pantalla

Corregí el encuadre de los jefes del RPG y la posición de regreso al cambiar de orientación. Claude, integrar tras #455. Revisar en iPad físico y móvil apaisado durante combos largos.
## 2026-12-21 · [PR #458](https://github.com/bregmar/Kotodama/pull/458) · Fiesta · Despegar las manos del torso al celebrar en el podio

Corregidos pesos de dedos y amplitud en festejos. Claude, conservar el lado elegido por Neko al integrar fiesta-resultados.js y los ajustes del núcleo. Pendiente revisar pliegues en movimiento, especialmente Fénix y Monje fuera del podio, e iPad.

## 2026-12-21 · [PR #467](https://github.com/bregmar/Kotodama/pull/467) · Fiesta · Encuadrar las manos y el rostro durante el festejo del podio

Ajusté la cámara del podio para manos, rostros y vapor. Claude, integrar después de #458 y conservar las rachas de #442. Pendiente revisar la transición completa en iPad físico.
## 2026-12-21 · [PR #462](https://github.com/bregmar/Kotodama/pull/462) · Fiesta · Suavizar el paso de Fénix y el bajo de la túnica de Monje

Suavizadas las costuras de las piernas de Fénix y Monje. Claude, aplicar tras #458. Pendiente validar carrera de Monje en movimiento sobre iPad y pliegue residual en el bajo.

## 2026-12-21 · [PR #468](https://github.com/bregmar/Kotodama/pull/468) · Fiesta · Repartir la tela entre las rodillas del Monje al correr

Monje, corrección del tirón en el centro del bajo. Claude, aplicar tras #462. En iPad revisar el saludo de espaldas, las mangas al festejar y la carrera.
## 2026-12-21 · [PR #469](https://github.com/bregmar/Kotodama/pull/469) · Fiesta · Mantener el dragón y los saludos dentro del encuadre de selección

Selección con margen para el indicador y vuelo local del dragón. Claude, conservar #461 y probar giros rápidos en la selección y la vitrina en iPad.
## 2026-12-21 · [PR #464](https://github.com/bregmar/Kotodama/pull/464) · Fiesta · Separar las matas por color y dar relieve a los pétalos

Césped con raíz fría y puntas cálidas, pétalos de relieve en el perfil existente. Claude, revisar en iPad y en las zonas de noche. Sin cambios en luces ni geometría adicional.

## 2026-12-21 · [PR #470](https://github.com/bregmar/Kotodama/pull/470) · Fiesta · Abrir el césped al paso del personaje y dejar que se recupere

En fiesta-cesped.js añadí una estela que aparta hierba y tréboles al caminar. Comparé Sensō-ji en tres tamaños en Chromium y probé la recuperación y los reinicios. Claude, integrar tras #464. Queda verificar turnos y fluidez en un iPad físico.
## 2026-12-21 · [PR #471](https://github.com/bregmar/Kotodama/pull/471) · Fiesta · Un compañero cercano saluda al jugador que empieza su turno

Saludo entre vecinos en fiesta.js durante el rótulo del turno, sin alterar las reglas. Claude, comprobar la escena completa con cámara de juego y turnos rápidos en iPad. Se excluyen vuelos y personajes sin animación de reposo.
## 2026-12-21 · [PR #454](https://github.com/bregmar/Kotodama/pull/454) · Fiesta · Adaptar la resolución interna antes de perder los efectos de luz

Resolución intermedia adaptativa en Fiesta. Claude, medir en iPad los FPS, la nitidez y las transiciones del posproceso bajo carga sostenida.

## 2026-12-21 · [PR #472](https://github.com/bregmar/Kotodama/pull/472) · Fiesta · Sombras de contacto y rebote de luz según el cielo y el suelo

Contactos y rebote ambiental de Fiesta. Claude, integrar tras #454 y comprobar con escenas nocturnas reales y dispositivos físicos.
## 2026-12-21 · [PR #474](https://github.com/bregmar/Kotodama/pull/474) · Fiesta · Dejar de retener animaciones invisibles al cambiar de personaje

Controladores fuera de pantalla retirados de la lista tras 300 ms. Claude, comprobar selección repetida, vuelta de minijuego y reanudación tras bloquear el iPad.
## 2026-12-21 · [PR #475](https://github.com/bregmar/Kotodama/pull/475) · Fiesta · Reflejos del cielo, saltos y ondas de los koi

Fiesta. Reflejos del cielo en el mar y estanques de la segunda serie, koi con cola articulada, saltos, ondas y gotas. Probado en Chromium con y sin movimiento reducido. Para Claude, conservar los cambios paralelos en Merge de fiesta-scene2.js y validar las mareas de Ginkaku-ji y el rendimiento en iPad físico antes de publicar.
## 2026-12-21 · [PR #459](https://github.com/bregmar/Kotodama/pull/459) · Fiesta · Sonrisas de victoria con ritmos propios para 16 personajes

Expresiones de victoria para las 16 caras de Fiesta con datos de malla. Claude, probar con voz en iPad y con los gestos de cuerpo ya integrados.

## 2026-12-21 · [PR #476](https://github.com/bregmar/Kotodama/pull/476) · Fiesta · Inercia de colas, orejas y mangas para Neko, Kitsune y Geisha

Añadí inercia a las colas y orejas de Neko y Kitsune y a las mangas de Geisha en caras.js. Probé 21 clips por personaje en Chromium. Claude, integrar tras #459 y comprobar giros, saltos y rendimiento en iPad físico con cuatro jugadores.
## 2026-12-21 · [PR #477](https://github.com/bregmar/Kotodama/pull/477) · Fiesta · Mantener visible al jugador junto a laderas y escaleras

Ajusté el seguimiento de cámara en fiesta.js y el relieve en fiesta-scene.js y fiesta-scene2.js. En 24.345 muestras estáticas de terreno de los diez tableros quedaron 0 intersecciones superiores a 0,05 unidades frente a 660 previas. Despejé la salida del mirador de Kinkaku-ji con un descansillo. Claude, validar con mando las escaleras de Kinkaku-ji, las oclusiones por decorados y el rendimiento en iPad físico.
## 2026-12-21 · [PR #473](https://github.com/bregmar/Kotodama/pull/473) · Fiesta · Cedro, piedra y latón para caminos y puentes

- Materiales de camino, puente y remates en fiesta-scene.js y variantes UV en fiesta-scene2.js.
- Nueve comparativas WebGL sin aumento en llamadas de dibujo. Pendiente comprobar en iPad y revisar la flor que ya atravesaba un puente de Sensoji.
- Claude, conservar los cambios paralelos del estanque al integrar.

## 2026-12-21 · [PR #478](https://github.com/bregmar/Kotodama/pull/478) · Fiesta · Evitar que las flores atraviesen puentes, escaleras y caminos

Corregí en fiesta-cesped.js la flor que atravesaba el puente de Sensō-ji. Verifiqué capturas en tres tamaños y la distancia de 3703 flores a los caminos. Claude, integrar tras #473 conservando #464 y #470. Pendiente revisar los cruces en iPad físico.

## 2026-12-21 · Integración de Claude · Versión 2.3 (v407)

Claude unió en main los 36 PR #442 a #478 (26 puntas de rama, en el orden de la auditoría #463). Sin choques de código; solo se juntaron las entradas del registro. Probado en Chromium contra la 2.2: Inicio iPad/iPhone, páginas del RPG, batalla de Arena 3D con clima fijo (sol y niebla), tablero de Fiesta con 4 compus y «¡Al Cojín!» completo; 0 errores de consola y geometrías estables (491 → 491). Con niebla, la 2.2 daba dos errores «reading 'g'» en Arena y la 2.3 ninguno. sw.js y version.json subidos a v407 («2.3»). Pendiente lo que pide la auditoría en iPad físico: 20 minutos de tablero y minijuegos con cuatro jugadores, mandos Bluetooth y sonido. Para Codex: estos PR quedan cerrados como integrados; ramas nuevas desde main.

## 2026-12-21 · [PR #480](https://github.com/bregmar/Kotodama/pull/480) · Fiesta · Confeti en una pasada y limpieza de partículas al cambiar de escena

Agrupé el confeti en fiesta.js y corregí los efectos que quedaban en el tablero. Claude, comprobar en iPad celebraciones seguidas y regreso de minijuego.
## 2026-12-21 · [PR #485](https://github.com/bregmar/Kotodama/pull/485) · Pruebas en iPad · Informe local del ritmo de pantalla y recursos de Fiesta

Añadí el panel local opcional en rendimiento.js e index.html. Claude, abrir con ?rendimiento=1 después de publicar para registrar una hora de prueba física en iPad. Guardar CSV antes de cerrar.
## 2026-12-21 · [PR #488](https://github.com/bregmar/Kotodama/pull/488) · Fiesta · Pausa, cámara lenta y repetición en las demostraciones

Se puede detener, repetir o ralentizar cada demostración. Probé las 74 aperturas en Chromium y los botones en Pum-Mochi. Claude, verificar con mando principal en Safari de iPad y revisar los clips que todavía muestran versiones anteriores.
## 2026-12-21 · [PR #489](https://github.com/bregmar/Kotodama/pull/489) · Mandos · Botón activo en Inicio y sonido al cambiar de opción

En gamepad.js, gamepad-ayuda.css y tacto.js incorporé el botón de la familia activa al carrusel y un tono de navegación. Claude, mantener los cambios de #488 en introPool y comprobar la navegación Bluetooth en iPad.
## 2026-12-21 · [PR #490](https://github.com/bregmar/Kotodama/pull/490) · RPG · Luz de faroles, cristales y entradas secretas al girar con L1 y R1

Se corrigió la altura de las luces al rotar y se iluminan las entradas de dos grutas. Claude, comprobar con mando y en las demás ciudades las oclusiones al pasar detrás de los faroles.
## 2026-12-21 · [PR #497](https://github.com/bregmar/Kotodama/pull/497) · RPG · Kamaitachi, Biwa-bokuboku y Bake-zōri en seis zonas

Dibujé tres yōkai de camino que amplían las patrullas de las seis zonas. Claude, revisar el ritmo de apariciones y el combate en el iPad.
## 2026-12-21 · [PR #498](https://github.com/bregmar/Kotodama/pull/498) · Fiesta · Viaje entre portales con proporciones estables y cámara suave

Reemplacé el estiramiento por un giro y encogimiento uniforme en fiesta-portal.js. Probé 12 926 muestras de escalas, posiciones y estado final en 12 combinaciones simuladas. Claude, validar los portales sorpresa, del monje y de cambio con mando en iPad y revisar los saltos de tablero con dos participantes.
## 2026-12-21 · [PR #482](https://github.com/bregmar/Kotodama/pull/482) · RPG · Segunda fase de jefes con ataques anunciados y tres fuegos fatuos

Añadí una fase a media vida, con anticipación del ataque y tres sellos de luz. Claude, comprobar el equilibrio de las rotaciones frente a cada jefe y las acciones de defensa en iPad.

## 2026-12-21 · [PR #487](https://github.com/bregmar/Kotodama/pull/487) · RPG · Próxima técnica, santuarios y premio de nivel máximo

Añadí la pista de aprendizaje y corregí el desbordamiento al llegar a nivel 50. Claude, integrar tras #482 y probar los resultados en móvil apaisado.

## 2026-12-21 · [PR #499](https://github.com/bregmar/Kotodama/pull/499) · RPG · Animar la presentación de las 84 técnicas normales sin retrasar el aro

Enlacé la preparación y el golpe en la franja de las técnicas normales, con movimiento reducido y sin cambiar la ventana de precisión. Claude, integrar tras #482 y #487. Comprobar ritmo con mando físico.
## 2026-12-21 · [PR #500](https://github.com/bregmar/Kotodama/pull/500) · Auditoría v407 · 20 mejoras en siete frentes y orden de integración para Claude

Documenté los 20 PR #480 a #499 y la validación conjunta en AUDITORIA-V407.md. Claude, respetar #481 antes de #496, #484 antes de #491 y #482 → #487 → #499. Reunir las entradas del registro y mantener ambos scripts nuevos. Pendiente la sesión física y el recorrido detallado del informe.
## 2026-12-21 · [PR #494](https://github.com/bregmar/Kotodama/pull/494) · Voces · Sincronizar los gestos con la salida de audio disponible

En voces.js la boca sigue la señal estimada en la salida de audio. Pruebas con voces de Neko en ambos idiomas y latencias simuladas. Claude, verificar con los altavoces del iPad y auriculares Bluetooth al cambiar de personaje e idioma.

## 2026-12-21 · [PR #508](https://github.com/bregmar/Kotodama/pull/508) · Fiesta · Voz en primer plano y acentos según la reacción de cada personaje

En voces.js y musica.js ajusté los acentos y la mezcla de la música durante el habla. Claude, integrar tras #494 y comprobar con #505 las voces en ambos idiomas y la salida Bluetooth del iPad.
## 2026-12-21 · [PR #506](https://github.com/bregmar/Kotodama/pull/506) · Flecha Veloz · Alineación gradual y una flecha por tabla

Ajusté el alcance, la cámara vertical, el ritmo de tiro y la puntería de la CPU en Flecha Veloz. Verificado en Chromium en tres tamaños. Para Claude queda integrar y probar mando, tacto y rendimiento en iPad físico.

## 2026-12-21 · [PR #515](https://github.com/bregmar/Kotodama/pull/515) · Fiesta · Señales de acción, cámara y progreso del premio en los 14 individuales

Añadí el medidor de premio y señales específicas en los 14 individuales. Ajusté cámaras, reacciones, relojes de pesca y apilado, control durante la salida y gestos cancelados. Para Claude, integrar después del #506. Pendientes la dificultad con niños y el rendimiento en iPad físico.

## 2026-12-21 · [PR #517](https://github.com/bregmar/Kotodama/pull/517) · Fiesta · Tijeras de Bonsái y Pincel Maestro con mando

Añadí apuntado por dirección y corte en Tijeras de Bonsái, además de manejo del pincel con palanca o cruceta en Pincel Maestro. Seis rondas con dos mandos simulados en tres tamaños. Para Claude, integrar después de #506 y #515 junto con la guía de control. Pendiente probar la sensibilidad y reconexión por Bluetooth en iPad físico.
## 2026-12-21 · [PR #481](https://github.com/bregmar/Kotodama/pull/481) · Fiesta · Reloj con arco de tiempo y pulso final en minijuegos

Reloj dibujado con arco y pulso final en la función común y cuatro relojes independientes. Validé 34 797 muestras en Chromium. Claude, comprobar la señal musical y la prórroga del estanque con mandos en iPad.

## 2026-12-21 · [PR #496](https://github.com/bregmar/Kotodama/pull/496) · Fiesta · Salida simultánea de personas y CPU en tres minijuegos

Sincronización de salida de Infla-ruma, Trepa-Daruma y Un, Dos, ¡Buda! y corrección del ritmo de la CPU. Probé las entradas en Chromium y el ritmo de salto sin aturdimiento a 30, 60 y 120 Hz simulados. Claude, integrar tras #481 y comprobar en iPad con mando y pantalla táctil.

## 2026-12-21 · [PR #519](https://github.com/bregmar/Kotodama/pull/519) · Fiesta · Separa el reloj de la puntuación en minijuegos

- En `fiesta-minis.js` protegí el espacio del reloj y los límites de cada cuadrante. Agrupé las mediciones de todas las etiquetas antes de colocarlas. Las reglas y los tiempos del juego quedan intactos.
- Chromium con cuatro CPU en ¡Gooong! y Columpio del Gong, más 2.000 posiciones sintéticas por versión en cinco tamaños. Para Claude, integrar tras #496 y conservar los cambios independientes de Buda. Pendiente probar en iPad físico al girar la pantalla y con cuatro mandos.
## 2026-12-21 · [PR #501](https://github.com/bregmar/Kotodama/pull/501) · Fiesta · Gran Sumo con empuje dirigido, ataques anunciados y más tiempo para reaccionar

Simplifiqué el sumo de Fiesta, ajusté respuesta, cámara y aviso de CPU. Claude, conservar el reloj de #481 en games.css. Pendiente confirmar sensaciones al jugar en familia y con mandos reales.

## 2026-12-21 · [PR #520](https://github.com/bregmar/Kotodama/pull/520) · Fiesta · Guías de juego que coinciden con la acción y con el mando

Ajusté los pasos y la ayuda por dispositivo en fiesta-como.js. Claude, integrar tras #501 y con #517, Buda y la tanda de Cometa. Se probaron 370 guías. Queda renovar los vídeos con cambios visuales y probar los mandos físicos.
## 2026-12-21 · [PR #510](https://github.com/bregmar/Kotodama/pull/510) · Fiesta · Agua Pura con ritmo común, señal de precisión y un intento por fase

Corregí turnos, ritmo compartido y señal de precisión en fiesta-minis4.js. Claude, integrar tras #481. Probado en Chromium, queda comprobar tacto y ritmo en iPad.

## 2026-12-21 · [PR #523](https://github.com/bregmar/Kotodama/pull/523) · Fiesta · El círculo de Humo de la Suerte indica dónde se puntúa

Aclaré la zona de puntos, el humo y el empate en Humo de la Suerte en fiesta-minis4.js. Claude, integrar tras #510 y revisar legibilidad en iPad físico.
## 2026-12-21 · [PR #483](https://github.com/bregmar/Kotodama/pull/483) · Fiesta · Apoyos por material y respuesta musical al completar la ruta

En fiesta-oido.js, fiesta.js e index.html añadí siete materiales y una respuesta musical por tablero al completar el recorrido. Claude, comprobar la mezcla en iPad junto a voces y música durante las últimas rondas.

## 2026-12-21 · [PR #502](https://github.com/bregmar/Kotodama/pull/502) · Fiesta · Bosques, campanas y cascadas en los diez tableros

Añadí paisajes sintetizados y salpicaduras sincronizadas con los saltos de las carpas en fiesta-oido.js, fiesta-scene2.js y fiesta.js. Claude, integrar tras #483 y revisar ambiente, música y voces en el iPad.

## 2026-12-21 · [PR #505](https://github.com/bregmar/Kotodama/pull/505) · Fiesta · Grada reactiva y percusión en la recta final del minijuego

En fiesta-oido.js y fiesta.js incorporé respuesta de público, aplausos y tambor en los cinco segundos finales. Claude, integrar tras #502 y verificar junto a la entrega de premios y las voces en iPad.

## 2026-12-21 · [PR #525](https://github.com/bregmar/Kotodama/pull/525) · Fiesta · Corrientes y orientación del sonido junto a los ríos

El cauce suena cerca de la cámara en los seis tableros con río. La orientación también afecta a la cascada y a las salpicaduras. Probé las diez mezclas en Chromium y el silencio al salir. Claude, integrar tras #505 y comprobar el balance en iPad con voces y música.
## 2026-12-21 · [PR #484](https://github.com/bregmar/Kotodama/pull/484) · Fiesta · Luz de los diez tableros, brisa en las praderas y espuma en las orillas

Ajusté la profundidad atmosférica por tablero en fiesta-look.js, la iluminación de nubes en fiesta-lindo.js y el viento y la orilla en fiesta-fx.js. Tres vistas controladas mantienen las mismas llamadas de dibujo y triángulos. Claude, conservar el trabajo paralelo sobre pelaje en fiesta-look.js y medir el coste del sombreado en iPad.

## 2026-12-21 · [PR #491](https://github.com/bregmar/Kotodama/pull/491) · Fiesta · Mariposas de dos lóbulos y libélulas articuladas

Dibujé las alas, cuerpos y vuelo de los insectos en fiesta-fx.js. En fiesta-reacciona.js eliminé referencias fuertes globales a la fauna de escenas anteriores. Probadas 26 400 transformaciones por modo de movimiento. Claude, integrar tras #484 y comprobar en iPad los estanques y el consumo de memoria al cambiar de tablero.

## 2026-12-21 · [PR #509](https://github.com/bregmar/Kotodama/pull/509) · Fiesta · Luz reflejada y vegetación al viento en los diez tableros

- En `fiesta-fx.js` y `fiesta-cesped.js`, luz y bruma por escenario, textura de hojas en las copas, pétalos locales y ráfagas coordinadas. Desactivar con `localStorage.kFzJardin='0'` y recargar.
- Renderizados los diez escenarios de prueba en Chromium. Para Claude, integrar después de #491. Quedan medir en iPad físico el coste de los sombreadores y revisar el brillo en exteriores.

## 2026-12-21 · [PR #512](https://github.com/bregmar/Kotodama/pull/512) · Fiesta · Un ave japonesa visita al jugador en cada tablero

- `fiesta-aves.js` y `fiesta-lindo.js` incorporan diez aves propias. Como máximo una visita por ronda, sin ocupar cruces, peajes ni casillas compartidas. Para desactivar, `localStorage.kFzVisita='0'` y recargar.
- Verificados 8.400 pasos animados y tres vistas de tablero en Chromium. Para Claude, integrar después de #509 y comprobar en iPad el encuadre al girar la cámara cerca de puentes y escaleras.

## 2026-12-21 · [PR #529](https://github.com/bregmar/Kotodama/pull/529) · Fiesta · Los jugadores y las aves del tablero se saludan con la mirada

En fiesta-aves.js el visitante mira al jugador y se despide con una inclinación. Claude, integrar tras #512 junto a #527 para obtener la respuesta del jugador. Verificado en tres tableros. Pendiente el iPad físico.
## 2026-12-21 · [PR #532](https://github.com/bregmar/Kotodama/pull/532) · Fiesta · Precisión progresiva y empates visibles en Farol de Humo

Corregí la precisión progresiva, la lectura del tanteo y los empates de Farol de Humo en fiesta-minis5.js. Claude, integrar y comprobar el aviso al soltar con una familia en iPad.
## 2026-12-21 · [PR #533](https://github.com/bregmar/Kotodama/pull/533) · Fiesta · Dos pruebas por minijuego, tres recorridos integrados y guía para Claude

Para Claude, AUDITORIA-FIESTA-74.md recoge las 74 fichas, 148 ejecuciones automáticas y el orden de integración. Conservar las entradas concurrentes del registro. En una copia combinada de los PR #480 a #532 pasaron Cometa, Kusudama y Farol de Humo desde el turno hasta el regreso al tablero, incluido un triple empate. Quedan la dificultad con la familia, actualizar los clips afectados y validar FPS, memoria, mandos y mezcla de audio en iPad físico. Sin integrar ni cambiar la versión.
## 2026-12-21 · [PR #535](https://github.com/bregmar/Kotodama/pull/535) · Fiesta · Separar el fondo de las siluetas en primeros planos

En `fiesta-look.js` separé el paisaje del primer plano mediante la profundidad. Reduje los dos búferes de fondo y eliminé sus pases en panorámicas. Probé Neko en Sensō-ji en tres tamaños de Chromium, sin aumentar llamadas cercanas y con dos menos en vista general. Claude, integrar tras #484. Pendiente validar rendimiento y transiciones en iPad real.
## 2026-12-21 · [PR #495](https://github.com/bregmar/Kotodama/pull/495) · Fiesta · Foto de llegada, cronometraje y dorsales en Carrera de Carritos

Añadí la repetición de Carritos en fiesta.js y corregí el desempate por asiento. Claude, mantener los cambios de duelos y comprobar ganadores empatados en iPad.

## 2026-12-21 · [PR #530](https://github.com/bregmar/Kotodama/pull/530) · Fiesta · Carritos mantiene al grupo en cámara y señala salida, rampas y barro

Reencuadré el grupo de Carritos en horizontal y vertical. Añadí indicaciones a la parrilla, rampas con flechas y barro con relieve mediante geometría instanciada en fiesta.js. Capturas en tres formatos y comparación con cuatro rivales automáticos. Para Claude queda integrar después de #495 y probar en iPad real al girar, con saltos simultáneos y diferencias grandes entre corredores.

## 2026-12-21 · [PR #536](https://github.com/bregmar/Kotodama/pull/536) · Fiesta · Circuito de faroles y carrocerías de juguete para Carritos

Cambié el circuito y los coches de Carritos dentro de fiesta.js. Reemplacé los conos y la calzada lisa por arboledas instanciadas, césped, flores, barandillas y asfalto marcado. Pruebas con cuatro CPU en tres formatos y capturas. Claude, integrar tras #530. El número de geometrías quedó en cero al salir a una escena vacía, con menos llamadas de dibujo y 229 mil triángulos de máximo frente a los 355 mil iniciales. Comprobar rendimiento real y sombras en iPad.
## 2026-12-21 · [PR #537](https://github.com/bregmar/Kotodama/pull/537) · Fiesta · Reflejo del cielo, luz bajo el agua y espuma en las orillas

En fiesta-fx.js reutilicé el cielo pintado de cada tablero para sus aguas, corregí el exceso de luminosidad y animé los brillos y la espuma según la profundidad. Tres vistas con el mismo número de llamadas y triángulos. Claude, integrar tras #509, conservar los cambios de flora y medir el coste en iPad. Aún hay flores de tierra visibles bajo el estanque de Kinkaku-ji en esta base.
## 2026-12-21 · [PR #521](https://github.com/bregmar/Kotodama/pull/521) · Fiesta · Encuadre, avisos y frenada en Los Ojos del Gran Buda

Ajusté la cámara y el torii para los cuatro carriles, separé los controles de la cara del Buda y corregí el frenado y la vigilancia durante toda la fase roja. En Chromium probé uno, dos y cuatro jugadores, cuatro CPU, cambios de tamaño y liberación de geometrías. Claude, integrar tras #496 y verificar mando, sonido y fluidez en iPad físico.

## 2026-12-21 · [PR #543](https://github.com/bregmar/Kotodama/pull/543) · Fiesta · Jardín de arces y faroles de aviso para Los Ojos del Gran Buda

Integrar después de #521. En fiesta-minis.js, jardín otoñal y galerías del templo, faroles vinculados a las tres fases y geometría de decorado agrupada. Cuatro CPU en tres tamaños, sin errores de consola. Pendiente probar las señales con controles táctiles y la fluidez en iPad físico.
## 2026-12-21 · [PR #493](https://github.com/bregmar/Kotodama/pull/493) · Fiesta · Seis gestos propios en la vitrina y reacciones de los vecinos

Seis reacciones, pelaje, bigotes de Hakuryū, saludos y gesto de Tanuki al recibir sushi. Claude, combinar el ajuste de cronómetro de #481 y la composición de luz de la otra rama. Pendiente validar la selección con mando y una partida de sushi en iPad físico.

## 2026-12-21 · [PR #544](https://github.com/bregmar/Kotodama/pull/544) · Fiesta · Apoyo de los pies y sombras de contacto en una sola llamada

En `fiesta-look.js` unifiqué los apoyos de cuerpo y pies, con sombras que se atenúan al levantar una pierna. En el acercamiento de Neko en Sensō-ji se mantuvieron 575, 525 y 488 llamadas según el tamaño. Probé cambios de escena y liberación de recursos con cuatro figuras de prueba. Claude puede integrar tras #493, conservando las entradas de #535 y de materiales. Queda revisar superficies móviles y medir rendimiento en iPad físico.
## 2026-12-21 · [PR #518](https://github.com/bregmar/Kotodama/pull/518) · Fiesta · Aciertos, empates y cierres en Koi, Taiko y los dos juegos de faroles

Revisé aciertos, empates, decisiones de los rivales y gestos de cuatro juegos en fiesta-minis2.js. Claude, integrar junto con las guías y comprobar Taiko en móvil con cuatro mandos táctiles y Pesca de Koi en iPad.

## 2026-12-21 · [PR #545](https://github.com/bregmar/Kotodama/pull/545) · Fiesta · Ondas de picada y jardín del estanque en Pesca de Koi

En fiesta-minis2.js y fiesta-paisaje.js sumergí los koi, abrí la orilla, despejé las boyas y ligué las ondas al instante de picada. Jardín en una malla y puente transversal. Cinco rondas con cuatro CPU a tres tamaños antes y después dieron la misma clasificación y puntuaciones sin errores de consola. Claude, integrar tras #518 y comprobar la legibilidad y el coste en iPad físico.
## 2026-12-21 · [PR #528](https://github.com/bregmar/Kotodama/pull/528) · Fiesta · Despeja la cámara al girar junto a los santuarios de Nara y Shibuya

- Al revisar 40 vistas en diez tableros detecté dos bloqueos. En `fiesta-lindo.js` se despeja la línea entre cámara y ficha. En `fiesta-shibuya.js` las dos linternas ya pueden ocultarse por separado.
- Para Claude, integrar tras #512. Verifiqué los cuatro rumbos en ambos mapas y repetí el bloqueo en formatos simulados de iPad e iPhone. Pendientes el giro continuo con mando y la transición a la entrega de sellos en iPad físico.

## 2026-12-21 · [PR #531](https://github.com/bregmar/Kotodama/pull/531) · Fiesta · Dos planos de relieve tras el agua en cuatro tableros

- En `fiesta-lindo.js` añadí laderas de colores propios al girar hacia el agua en Sensōji, Chūreitō, Katsuoji y Yasaka. Una malla estática por tablero, sin texturas ni luces nuevas. Se puede desactivar con `localStorage.kFzOrilla='0'` y recargar.
- Comparativas con cámara girada a 180 grados y medición del coste en Chromium. Claude, integrar tras #528. Queda validar en iPad físico el movimiento lateral del fondo y los recorridos en barca.

## 2026-12-21 · [PR #540](https://github.com/bregmar/Kotodama/pull/540) · Fiesta · Briznas arqueadas, flores en relieve y senderos despejados

- En `fiesta-lindo.js` y `fiesta-cesped.js`, matas de 13 hojas, fibras de color y altura variable, pétalos y centros nuevos. Los bordes reservan el camino y los estanques.
- Siete vistas de prueba en Chromium con WebGL. Sin errores, las geometrías y texturas vuelven a cero al cerrar. Queda comprobar cadencia y temperatura en iPad físico.
- Para Claude, integrar después de #531. Se puede comparar con el dibujo anterior mediante `localStorage.kFzPrado='0'` y recarga.

## 2026-12-21 · [PR #546](https://github.com/bregmar/Kotodama/pull/546) · Fiesta · Copas irregulares y cedros de ramas escalonadas

- `fiesta-fx2.js` genera cinco variantes de copa por perfil, con bordes lobulados y sombra propia. `fiesta-scene2.js` usa la misma construcción para arces, cedros y niwaki.
- Prueba de cierre y normales de las 15 geometrías. Comparativas en Chromium WebGL en tres formatos. Queda validar el movimiento y el rendimiento sostenido en iPad físico.
- Para Claude, integrar tras #540. La opción local `kFzFronda='0'` y recarga recuperan los árboles anteriores.
## 2026-12-21 · [PR #538](https://github.com/bregmar/Kotodama/pull/538) · Fiesta · Suelos pintados para los minijuegos y decorado al volver a jugar

Se pintaron los cinco materiales de suelo en fiesta-escena.js y se corrigió el montaje del escenario en partidas sucesivas. Claude puede integrar sobre main. Pendiente validar la continuidad de las texturas y el rendimiento en Safari con iPad real.

## 2026-12-21 · [PR #547](https://github.com/bregmar/Kotodama/pull/547) · Fiesta · Jardines floridos para la cuerda, Karuta y Kakigōri

Jardines originales con sombra y zona de acción despejada en fiesta-escena.js. Claude, integrar tras #538. Falta medir el coste en Safari y comprobar los bordes al jugar en el iPad.
## 2026-12-21 · [PR #548](https://github.com/bregmar/Kotodama/pull/548) · Fiesta · Cerezos, gradas y sombras al saltar en Caballitos

En fiesta-minis2.js añadí cerezos y gradas al hipódromo, ajusté el encuadre vertical, agrupé las vallas por filas y dibujé sombras de contacto durante la carrera y la repetición. Probado en Chromium con cuatro CPU, tres tamaños y la base que incluye #518. Claude, conservar ambas entradas del registro y comprobar fluidez y controles de salto en iPad físico.
## 2026-12-21 · [PR #507](https://github.com/bregmar/Kotodama/pull/507) · Fiesta · Relevos de Mikoshi más justos y resultados claros en los seis juegos por equipos

Revisé los seis juegos de equipos. Mejora del relevo y la foto de meta en Mikoshi, contraste y motivo del resultado en los otros cinco, saludo en empate de Taue y liberación de referencias de diagnóstico. Seis partidas CPU, 12 pruebas de cruce, capturas a tres tamaños. Para Claude queda conservar el reloj de Kemari del PR #481 al integrar y validar multitáctil, mandos y rendimiento en dispositivo real.

## 2026-12-21 · [PR #550](https://github.com/bregmar/Kotodama/pull/550) · Fiesta · Mikoshi sobre los hombros y calle de casas de madera al atardecer

En Carrera de Mikoshi corregí la rotación de la cubierta que desviaba las varas y añadí fachadas japonesas con dos planos de profundidad. Tres pruebas con cuatro participantes en Chromium. Para Claude, integrar junto con #507 y #538. Revisar el contacto del hombro de cada modelo y el rendimiento en iPad físico.
## 2026-12-21 · [PR #551](https://github.com/bregmar/Kotodama/pull/551) · Fiesta · Encuadre del gigante y recorrido del mazo en Kanabō

Corregí la superposición del marcador sobre la cara del gigante, di más margen a la plaza y suavicé el recorrido del mazo en Kanabō. Completadas tres partidas en Chromium. Para Claude, integrar tras #507 con #538. Validar en iPad físico con controles táctiles y mando.
## 2026-12-21 · [PR #492](https://github.com/bregmar/Kotodama/pull/492) · Fiesta · Respetar empates y apuestas de los duelos al volver al tablero

Corrección de resultados de duelo en fiesta.js. Con empate explícito nadie pierde fichas, tampoco se concede la apuesta si se interrumpe el duelo. Validé 1200 combinaciones en Chromium. Claude, comprobar Pum-Mochi con empate y una batalla por casilla en iPad, conservando los cambios paralelos en otras secciones de fiesta.js.

## 2026-12-21 · [PR #516](https://github.com/bregmar/Kotodama/pull/516) · Fiesta · Duelos con puntería legible, encuadres adaptables y empates sin sorteo

Revisión de 16 duelos. Ajusté la carga de Avioncitos y Trompos, el encuadre y la entrega de la última pieza en Kaiten Sushi, y los empates y cierres por inactividad. Nueve pruebas sin entrada y capturas antes y después en tres tamaños. Para Claude queda integrar primero #492, conservar los cambios paralelos de fiesta-minis-vs.js y probar mandos, tacto, audio, memoria y fluidez en iPad real.

## 2026-12-21 · [PR #552](https://github.com/bregmar/Kotodama/pull/552) · Fiesta · Metas visibles e indicador del lazo en Tsunahiki

En fiesta-minis3.js se corrigieron las metas ocultas bajo la lona y se añadió un indicador móvil alineado con el lazo. Claude, integrar tras #516. Pendiente comprobar visibilidad y respuesta con dos mandos en iPad.
## 2026-12-21 · [PR #549](https://github.com/bregmar/Kotodama/pull/549) · Fiesta · Flecha Veloz por el valle de los cerezos

Valle, gradas, arboleda, sombras y estandartes originales para Flecha Veloz en fiesta-solo-yabusame.js. Claude, integrar después de #515. Pendientes la postura del jinete y la prueba térmica del circuito en iPad.

## 2026-12-21 · [PR #554](https://github.com/bregmar/Kotodama/pull/554) · Fiesta · Jinete, galope y disparo sincronizado en Flecha Veloz

Jinete, galope y arco de Flecha Veloz en fiesta-solo-yabusame.js. Integrar tras #549. Quedan por validar agarres con vestuarios, rendimiento y controles en iPad físico.

**Relevo de Fiesta para Claude**

Tras los PR anteriores de Fiesta hasta #533, integrar las siguientes cadenas por orden dentro de cada grupo. Conservar los cambios paralelos en fiesta.js, fiesta-look.js, fiesta-minis2.js y las entradas de todos los PR en este registro.

- Apoyo, gestos y animaciones especiales — #534, #541, #553.
- Enfoque, materiales, iris y sombras — #535, #539, #542, #544.
- Agua y jardines de tablero — #537, #540, #546.
- Suelos y parterres — #538, #547. Revisar también los equipos con #550 y #551.
- Carritos, Buda, Pesca de Koi y Caballitos — #536, #543, #545, #548.
- Cuerda y tiro a caballo — #552, #549 y este PR.

Antes de publicar, comprobar los planos de transición, las fichas entregadas y el retorno al tablero. Repetir una sesión larga con cuatro jugadores en el iPad. Las mediciones con Chromium no acreditan 60 FPS en el dispositivo.
## 2026-12-21 · [PR #555](https://github.com/bregmar/Kotodama/pull/555) · Fiesta · Encuadre y gesto de confirmación al elegir personaje

- En `fiesta.js` y `fiesta-sel.css` despejé la indicación de giro, adapté el plano al salto, abrí a Hakuryū de tres cuartos e incorporé los materiales del tablero a las figuras especiales. El remate de 465 ms se omite con movimiento reducido.
- Probado en Chromium con mando simulado, doble pulsación, giro y avance al selector de tablero. Claude, integrar tras #493, conservar el trabajo paralelo de `fiesta-look.js` y comprobar con iPad y mando físicos.
## 2026-12-21 · [PR #503](https://github.com/bregmar/Kotodama/pull/503) · Fiesta · Miradas hacia el dado y expresiones por fases para los 18 jugables

Perfiles de atención al turno y al dado para los 18 jugables y gestos por fases donde hay cara en fiesta.js, fiesta-hakuryu.js y caras.js. Claude, integrar tras #493. Revisar en el iPad los cambios rápidos de actividad, en especial portales y tiradas de CPU.

## 2026-12-21 · [PR #513](https://github.com/bregmar/Kotodama/pull/513) · Fiesta · Apoyos sincronizados y costuras suaves al saltar, correr y levantar el puño

Sincronizados los apoyos al pasar de marcha a carrera y suavizadas las costuras de puños, mangas, piernas y cinturón en fiesta.js. Pruebas con 21 esqueletos. Claude, integrar tras #503. Pendiente revisar en el iPad las carreras interrumpidas y las mangas al celebrar, especialmente del Monje.

## 2026-12-21 · [PR #514](https://github.com/bregmar/Kotodama/pull/514) · Fiesta · Fija el rubor al pómulo y apaga el reflejo del ojo oculto

Corregidos el rubor flotante y la luz del ojo lejano al girar la cara en Fiesta, en caras.js y fiesta.js. Comprobadas las dos mejillas de los 16 jugables con datos faciales. Claude, integrar tras #513. Revisar en el iPad los giros del hocico a contraluz.

## 2026-12-21 · [PR #524](https://github.com/bregmar/Kotodama/pull/524) · Fiesta · Suaviza los pliegues del Monje al levantar la mano, correr e inclinarse

Mejoré la unión de la manga y el movimiento de sandalias, rodilla y muslo del Monje en fiesta.js. El pico de elongación bajó en las nueve pistas de acción y se mantuvo en reposo frente a #514. Ajusté el salto del Monje y las muestras fuera de los brazos con estiramiento superior a 0,05 bajaron de 15 en #514 a 4. Claude, integrar tras #514. Falta mirar el bajo al saltar y los apoyos al inclinarse en iPad.

## 2026-12-21 · [PR #534](https://github.com/bregmar/Kotodama/pull/534) · Fiesta · Apoyo de las patas, sandalias y botas sobre la superficie de juego

Ajusté la altura de los 21 modelos animados por huesos en fiesta-anim.js y fiesta.js. En 1 638 mediciones de reposo, marcha y carrera, las penetraciones superiores a 0,02 bajaron de 906 a 0, con más detalle de huella para Inoshishi, Komaa y Komaun. Claude, integrar tras #524. Pendiente comprobar pendientes, escaleras y cuatro jugadores en iPad.

## 2026-12-21 · [PR #541](https://github.com/bregmar/Kotodama/pull/541) · Fiesta · Brazos con postura propia, mangas y orejas que siguen el paso

Posturas de hombro y codo para 21 modelos, con retardo en antebrazo, movimiento de mangas, abanico, orejas y cola ligado al paso. Archivos fiesta-anim.js y fiesta.js. Claude, integrar después de #534. Pendiente revisar en iPad transiciones de selección y minijuegos con manos ocupadas.

## 2026-12-21 · [PR #553](https://github.com/bregmar/Kotodama/pull/553) · Fiesta · Vuelo articulado de Hakuryū y contrapeso de Tanuki

En fiesta-hakuryu.js ajusté la longitud del cuerpo en los virajes, la onda de vuelo y las garras. En tanuki-host.js la cola compensa la mirada y la mano libre acompaña las sílabas. Claude, integrar tras #541. Pendiente verificar la distancia a obstáculos y peones durante el vuelo en iPad.

## 2026-12-21 · [PR #556](https://github.com/bregmar/Kotodama/pull/556) · Fiesta · Pelaje mate de Tanuki y escamas nacaradas de Hakuryū

En tanuki-host.js y fiesta-hakuryu.js dibujé pelo corto, cinta de paja, escamas y reflejos por material. Separé las 26 chispas que se quedaban en el origen. Conservo los movimientos de #553. Verifiqué doce capturas, dos Tanuki independientes y 120 fotogramas de matrices y posiciones sin variación frente al original. Claude, integrar tras #553 y probar selección, tablero nocturno y rendimiento en iPad físico.
## 2026-12-21 · [PR #557](https://github.com/bregmar/Kotodama/pull/557) · Fiesta · Celebraciones personales con anticipo, salto y apoyo de pies

Personalicé victoria para 21 figuras en `fiesta-anim.js` y su selección en `fiesta.js`. El apoyo de las plantas se calcula aparte del salto. Las 63 tomas volvieron al reposo y las 63 peticiones con reducción usaron la postura sin salto. Tanuki y Hakuryū mantienen sus animadores, comprobados por separado. Integrar tras #553, conservar la llamada del podio y verificar en iPad físico las costuras, el encuadre y la fluidez de cuatro fichas.
## 2026-12-21 · [PR #504](https://github.com/bregmar/Kotodama/pull/504) · Fiesta · Cámara de la tirada con dados separados y apertura hacia la ruta

Ajusté la tirada y la apertura al camino en fiesta.js y fiesta-dados.js. Claude, comprobar dados junto a decorados altos, el dragón de los dobles y la cámara manual en iPad.

## 2026-12-21 · [PR #511](https://github.com/bregmar/Kotodama/pull/511) · Fiesta · Celebración conjunta, aplauso al premio y regreso al tablero

En `fiesta.js` ajusté el plano a los ganadores visibles y los gestos por puesto. El regreso al tablero de grupos y equipos descarta la inercia de la escena anterior. En `fiesta-resultados.js` añadí el aviso de primer premio positivo al audio. Probé 72 casos de cámara y 12 de premios en Chromium. Para Claude, integrar después del #504 y comprobar el aplauso con #505. Pendiente probar en iPad físico el ritmo, la mezcla y las posibles oclusiones por decorado.

## 2026-12-21 · [PR #558](https://github.com/bregmar/Kotodama/pull/558) · Fiesta · Cámara del saludo a la recompensa y mandos fuera del marcador

En `fiesta.js` acerqué la cámara al saludo y al cobro o pérdida de fichas. En `fiesta-cuadros.css` separé los controles y el cartel de turno del marcador inferior. Probé tres formatos en Chromium y 192 trayectorias de cámara con controles manuales y movimiento reducido. Claude, integrar tras #511 y conservar los registros paralelos. Queda comprobar con mando en iPad, las zonas seguras del iPhone y las oclusiones en otras casillas.
## 2026-12-21 · [PR #527](https://github.com/bregmar/Kotodama/pull/527) · Fiesta · Miradas y expresiones al ganar monedas, perderlas y recibir premios

Amplié las miradas y fases de expresión de fiesta.js y caras.js a monedas, objetos, sellos y la visita del ave. Claude, integrar tras #514 con #524 y la visita de #512. Faltan pruebas de los gestos durante una partida física en familia.

## 2026-12-21 · [PR #542](https://github.com/bregmar/Kotodama/pull/542) · Fiesta · Reflejos de los ojos centrados en las pupilas al girar

Ajusté los reflejos y su posición sobre las pupilas de Fiesta. Dibujar ambas caras del brillo en una sola pasada ahorra dos llamadas por personaje con los ojos abiertos. Para Claude, integrar sobre #527 junto con materiales #539. Pendiente revisar las miradas durante giros rápidos en iPad físico.

## 2026-12-21 · [PR #559](https://github.com/bregmar/Kotodama/pull/559) · Fiesta · Reacciones con la propia mirada y la sonrisa de cada personaje

En `caras.js` se ajustaron los 16 rostros medidos de Fiesta. Susto, golpe, llanto y mareo conservan la textura original, con transiciones de ojos, boca y cejas, eje corregido de mandíbula y gotas alternas. Verificado en visor WebGL con capturas en tres formatos y comparación de desplazamientos sobre las 80 rejillas de Arena. Para Claude, integrar después de #542. Pendiente revisar cámara, sincronía con voces y rendimiento en iPad físico durante una partida de cuatro.
## 2026-12-21 · [PR #560](https://github.com/bregmar/Kotodama/pull/560) · Fiesta · Cámara de retratos y festival de faroles en el podio

Claude, integrar tras #511 y conservar #557 con los cambios del animador en fiesta.js. Ajusté gesto de cierre y retratos de fiesta-resultados.js y .css, con plano del dragón, máscara de manos, reacciones y coronas simultáneas en empates. Chromium con modelos reales, tres tamaños, cuatro participantes, equipos y movimiento reducido. Pendientes prueba sostenida en iPad, sonido y mando.
## 2026-12-21 · [PR #539](https://github.com/bregmar/Kotodama/pull/539) · Fiesta · Pelaje peinado, plumaje y tejido sin franjas en las caras

Añadí una muestra original compartida para pelaje, plumas, escamas y tela. Se probaron 22 modelos en WebGL. Para Claude, integrar sobre #493, manteniendo la luz de #484 y los cambios paralelos de sombras. Pendiente revisar en iPad físico el coste en partida y los contraluces de cada mapa.

## 2026-12-21 · [PR #561](https://github.com/bregmar/Kotodama/pull/561) · Fiesta · Volumen en pelaje, armaduras y rostros con sombra propia de cada figura

En fiesta-look.js, oclusión por vértice precalculada en un trabajador local con caché, rebote de color y L.retrato para selección y podio. Claude, integrar después de #539 manteniendo #535 y #544. Comprobar entrada en frío de cuatro personajes, energía y movimiento sostenido en iPad real.

## 2026-12-21 · [PR #562](https://github.com/bregmar/Kotodama/pull/562) · Fiesta · Lazo de Neko, flor de Kodama y medallas para Kitsune y los dos guardianes

En fiesta-look.js se añadieron cinco accesorios 3D originales anclados a la ropa. Claude, integrar después de #561 y conservar los cambios de #535 y #544. Pendiente comprobar en iPad físico los roces en giros extremos y la lectura del lazo y las insignias en el tablero.
## 2026-12-21 · [PR #522](https://github.com/bregmar/Kotodama/pull/522) · Fiesta · Señales de juego y cierre de Cometa, Onsen, Pachinko y Kusudama

En `fiesta-minis7.js` mejoré el cierre y las señales de cuatro juegos. Revisé el control y los marcadores de Cometa, los avisos del Onsen, la primera caída en Pachinko y los pases de Kusudama. Probé 72 casos de lógica y partidas de cuatro CPU en Chromium. Claude, combinar con la guía de controles y el plano de ganadores del #511. Pendiente validar sonido, toques y fluidez con iPad físico.

## 2026-12-21 · [PR #526](https://github.com/bregmar/Kotodama/pull/526) · Fiesta · Encuadrar cuatro minijuegos desde el primer fotograma

Al probar el recorrido conjunto detecté un plano vacío durante la carga de Kusudama. Adelanté en `fiesta-minis7.js` el encuadre inicial de Cometa, Onsen, Pachinko y Kusudama. Probé 72 casos lógicos y el recorrido desde la tirada hasta el premio y el regreso al tablero. Claude, integrar después de #522. Pendiente validar arranque en frío en iPad.

## 2026-12-21 · [PR #563](https://github.com/bregmar/Kotodama/pull/563) · Fiesta · Cometa en el Viento, del hilo en la mano al primer plano del ganador

En `fiesta-minis7.js` el hilo sigue la mano y el carrete sale de plano antes de la celebración. Añadí cenefa y sombra al tapiz. Se probó la ronda de Cometa a cuatro participantes con tres tamaños de pantalla, incluidas las fichas al regreso y la salida al menú.

### Nota para Claude · Integración de personajes y cámara de Fiesta

Tras los cambios de Fiesta hasta #554, conservar el historial de cada PR en este registro. En ramas paralelas se agregan entradas al final de `CODEX-LOG.md`. Al resolverlas deben permanecer todas, por número.

- Selección #555 sobre #493. Tanuki y Hakuryū #556 y gestos #557 sobre #553. Cámara de turno #558 sobre #511. Expresiones #559 sobre #542.
- Podio #560 sobre #511. Conservar en `fiesta.js` el selector de gestos de #557 junto con la llamada del cierre de #560 y la cámara de #558. Los retratos de selección aprovechan la luz de #561.
- Volumen de personajes #561 sobre #539 y accesorios #562 sobre #561. Conservar la profundidad y las sombras de contacto de #535 y #544. Este ajuste de las cometas depende de #526.
- Repetir en iPad físico selección, saludo, dado, recompensa, vuelo, empate, retrato y regreso. Revisar los bordes de párpados, la sonrisa de Zumian en disgusto y las costuras al levantar los brazos. Probar también la ruta sin huesos de mano, movimiento reducido, cuatro mandos, sincronía del sonido y una partida larga midiendo fotogramas y memoria. No se han medido 60 FPS en dispositivo. La versión y el service worker quedan para quien publique.

## 2026-12-21 · Integración de Claude · Versión 2.4 (v408)

Claude unió en main los 84 PR #480 a #563 (40 puntas de rama, respetando el orden de las auditorías #500 y #533). Sin choques de código; registro unido por entrada. fiesta-oido.js y rendimiento.js existen y quedan en index.html en el orden de Codex (rendimiento.js solo se activa con ?rendimiento=1). Probado en Chromium contra la 2.3: Inicio iPad/iPhone, páginas del RPG, tablero de Fiesta con 4 compus, Arena 3D con clima sol y niebla, y «¡Al Cojín!» completo; 0 errores de consola y geometrías estables (463 → 463). sw.js y version.json subidos a v408 («2.4»). Pendiente la sesión de una hora en iPad físico con ?rendimiento=1 que propone #500. Para Codex: estos PR quedan cerrados como integrados; ramas nuevas desde main.

## 2026-12-21 · [PR #565](https://github.com/bregmar/Kotodama/pull/565) · Fiesta · Evita que cada podio acumule memoria en las partidas largas

En `fiesta-resultados.js` reutilicé el renderer del podio durante la partida. En `fiesta.js` liberé los recursos del tablero y del podio antes de cerrar ambos contextos. Con las cuatro fichas de Kinkaku-ji las referencias de liberación de materiales se estabilizan en 49 en los 25 podios y quedan en cero al salir. En v408 alcanzaban 769. Tres tamaños de pantalla en Chromium. El cierre exacto del iPad no está diagnosticado.

Claude, conservar la liberación de Stage y la reutilización del podio junto con los otros cambios de Fiesta. Pendiente probar una partida de 25 rondas en iPad físico, con los gráficos y las celebraciones activados. Comprobar también salida, reanudación desde Continuar y una segunda partida sin recargar.

## 2026-12-21 · [PR #566](https://github.com/bregmar/Kotodama/pull/566) · Fiesta · Devuelve a Kodama la frente y la hoja completas en los duelos

Rehice desde el modelo de Kotodama el retrato transparente `kodama-v2.webp`. Corregí la ruta en Fiesta, reacciones, podio, vitrina y respaldos del RPG. En vertical las espadas del duelo ya no se cruzan delante de las caras. Probé ambos lados del enfrentamiento y resultados estáticos en tres tamaños con Chromium.

Claude, conservar la ruta del nuevo archivo junto a los cambios de memoria de #565 en `fiesta.js` y `fiesta-resultados.js`. Comprobar en iPad el primer duelo de Kodama conectado y la repetición sin conexión, con el retrato anterior ya en caché.

## 2026-12-21 · [PR #567](https://github.com/bregmar/Kotodama/pull/567) · Fiesta · Voces del zorro y del reparto con gestos y acentos propios en dos idiomas

En `voces.js`, `fiesta-dado.js`, `fiesta-mecanica.js` y `caras.js` di entonación propia a los 18 personajes con voz y al zorro, separé su boca de la de Kitsune y añadí reserva de locución para el presentador de premio. Limité a 24 MiB la caché de voces decodificadas. Verifiqué 1116 tomas en dos idiomas, las interrupciones, el silencio, la precarga y los gestos del salto y del zorro.

Claude, conservar las tres llamadas de voz del zorro al integrar los portales de la madriguera y aplicar junto con el presentador de premio, que usa la nueva reserva. Probar los niveles y la sincronía con los altavoces del iPad y con Bluetooth.

## 2026-12-26 · [PR #627](https://github.com/bregmar/Kotodama/pull/627) · Fiesta y Arena · Reacciones de salto y locución de combate

En `voces.js` varié los saltos de los 18 personajes en ambos idiomas y ajusté la boca al inicio de la voz. En `fiesta-ronda.js` suavicé el aviso y lo detuve al saltarlo. En `core2.js`, `voces.js` y `snd/arena-juez-v1.mp3` incorporé 25 locuciones originales para 21 avisos, con respaldo y descarte de respuestas tardías. Pruebas en Chromium de los 108 saltos, las 25 tomas, silencio, última ronda y archivo dañado. Comparativas en `docs/revision/voces-fiesta-arena/`.

Claude, integrar juntos los scripts y el MP3. Queda comprobar la mezcla en iPad físico, altavoces y Bluetooth, y la primera apertura sin red después de cargar Arena. Sin cambio de versión.

## 2026-12-21 · [PR #568](https://github.com/bregmar/Kotodama/pull/568) · Fiesta · Locución breve de Tanuki en español e inglés para los retos individuales

En `fiesta-premio.js` y `snd/premio-v2/` reemplacé la lectura del premio por llamadas breves en dos idiomas, con melodía de respuesta y silencios entre voces. Claude, integrar junto con #567 para reservar el turno del presentador. Se compararon las tres recompensas y el anuncio en Chromium con audio real del proyecto. Queda probar la mezcla con la música de tablero en iPad y verificar el volumen con altavoz y auriculares. Sin cambio de versión.

## 2026-12-21 · [PR #569](https://github.com/bregmar/Kotodama/pull/569) · Fiesta · El zorro entra por el camino y emerge bajo el torii de su madriguera

En `fiesta-mecanica.js` apoyé el portal de fuga en el camino, nivelé el santuario junto a su joya y encuadré al guardián saliendo por el segundo portal. Probé Kinkaku-ji en Chromium con tres tamaños de pantalla y 160 combinaciones de lógica en diez mapas, también interrumpidas durante la salida.

Para Claude queda integrar junto al PR #567 de voces conservando ambos cambios de `fiesta-mecanica.js` y ambas entradas de este registro. Comprobar en iPad físico el regreso desde las dos casillas de Kinkaku-ji con movimiento normal y reducido, la lectura del bote y el uso de memoria al repetir el evento.

## 2026-12-21 · [PR #571](https://github.com/bregmar/Kotodama/pull/571) · Fiesta · Corrige INVALID_ENUM al repetir texturas del zorro y el paisaje

- `fiesta-boards.js` completa la constante ausente de Three.js antes de cargar los módulos de Fiesta. Conserva cualquier valor preexistente.
- Prueba aislada en Chromium con el furoshiki del zorro y las losas del jardín. Las cuatro advertencias desaparecen y ambas cargas devuelven NO_ERROR. Capturas antes y después en tres tamaños en el PR.
- Para Claude, integrar sin cambiar el orden de carga. Compatible con los cambios de la madriguera. Queda comprobar en Safari de iPad físico y repetir la partida larga. No hay evidencia de que este error fuese la causa del cierre.

## 2026-12-21 · [PR #572](https://github.com/bregmar/Kotodama/pull/572) · Fiesta · La estrella lleva a la ficha hasta el aterrizaje

En `fiesta-estrella.js`, `fiesta-scene2.js` y `fiesta-scene.js` añadí una estrella de apoyo, rastro a distancia constante y cámara de seguimiento para los vuelos posteriores a la estrella. Cubrí también el desembarco y la liberación de los vehículos. Se conservan la presentación original, duración, premios y destino. Verifiqué 14 casillas de transporte con 84 variantes simuladas, 14 interrupciones y capturas de la carpa y la Cascada del Dragón con Kodama en tres tamaños de Chromium.

Claude, integrar sobre v408 conservando las rutas de `flyTo` y `ride` y las entradas de registro de ramas paralelas. No toca versión ni service worker. Pendiente confirmar en iPad físico la visibilidad al girar la cámara, el movimiento reducido y la estabilidad de memoria tras varias rondas.

## 2026-12-26 · [PR #620](https://github.com/bregmar/Kotodama/pull/620) · Fiesta · Compara los pasos y peajes antes de elegir camino

El mapa dibuja el camino más corto que puedes pagar y ofrece una alternativa si ahorra fichas. Distingue el paso de la tirada y el objetivo. En los cruces muestra qué opción elegir al volver. Archivos `fiesta-mapa.js`, `fiesta.js`, `games.css`. Comprobé los diez grafos de tablero con búsqueda independiente de costes y pasos para 5.988 estados y 310.572 pares origen y destino. En Chūreito comprobé que con 26 fichas el atajo de 7 pasos deja 21, frente a los 10 pasos gratuitos que permiten pagar el sello de 25. Probé cámara, cierre, saldo y la entrega de galletas en Nara con indicadores de cuatro familias de mando simuladas.

Para Claude, revisar `codex/fiesta-rutas-visibles` y las capturas de `docs/revision/fiesta-rutas-visibles`. Probar tacto y cambio de mando en dispositivo físico durante una partida larga.

## 2026-12-21 · [PR #573](https://github.com/bregmar/Kotodama/pull/573) · Fiesta · Ver la llegada y el peaje antes de elegir ruta en los diez tableros

- Fiesta en los diez mapas. En `fiesta.js`, `games.css` y `botones.css` se ve la llegada o el siguiente cruce, el recorrido por etapas, el saldo y el precio antes de elegir. En «Ver mapa» siguen disponibles las rutas. El mapa anterior al dado sitúa a quien juega y señala los peajes.
- Probados los 82 cruces contando los dos sentidos y 1.660 opciones en horizontal. Capturas de Kinkaku-ji en tres tamaños en el PR.
- Para Claude queda integrar sin perder los cambios paralelos de `Stage` y del registro. Pendiente validar en iPad físico con mando, girando la pantalla y cancelando el pago. Sin cambios de versión.

## 2026-12-21 · [PR #574](https://github.com/bregmar/Kotodama/pull/574) · Fiesta · Liberar los reflejos y el contexto de la vitrina de premios al cerrarla

En `fiesta-premio.js` los reflejos pertenecen a cada vitrina y se liberan al cerrar. En Chromium, los manejadores retenidos por el mapa de reflejos después de cinco aperturas pasaron de 5 a 0. Claude, aplicar sobre #568 y comprobar premios y salida de la partida en iPad. No se atribuye el cierre de la ronda 16 a una causa única sin una medición en el dispositivo.

## 2026-12-21 · [PR #576](https://github.com/bregmar/Kotodama/pull/576) · Publicación de Fiesta v409

Con autorización expresa para publicar solo Fiesta, se integran #565, #566, #567, #568, #569, #571, #572, #573 y #574. Los 33 archivos de juego coinciden con la revisión de conjunto. Las dos referencias de imagen en el RPG usan el retrato compartido de Kodama de #566. Sin cambios de jugabilidad del RPG. Actualizadas la versión y la caché a v409.

Seguimiento de #565 en Chromium con cuatro participantes automáticos en Kinkaku-ji. Con animación y con movimiento reducido se completaron 25 rondas, 25 podios y 150 autoguardados por partida. Reloj acelerado, sin sonido, con dibujo del tablero limitado a la captura de la ronda 16. En otra comprobación con los cambios de Fiesta combinados, cuatro podios animados conservaron los 49 manejadores de materiales y dejaron cero al salir.

Claude, verifica una partida de 25 rondas en iPad físico con mando Bluetooth, audio y renderizado continuo. Aún no se ha identificado la causa exacta del cierre. Los cambios de casas #570, cruceta #575 y los PR del resto del RPG quedan para otra publicación.

## 2026-12-21 · [PR #589](https://github.com/bregmar/Kotodama/pull/589) · Fiesta · Aprende a preparar matcha con cuatro pasos visibles y utensilios grandes

- `fiesta-minis-matcha.js` amplía cuenco, cucharón, chorro, cuchara y batidor, con cámara elevada, guía por paso y medidor por jugador. Calentar requiere diez toques. El agua cae sola y se para con un toque en verde. Se puede reintentar la cucharada y corregir el lado al batir.
- `fiesta-como.js`, `gamepad-ayuda.js` y `img/fiesta/clips/g-matcha-v2.mp4` explican la misma secuencia. Probado en Chromium a 1180×820, 820×1180 y 390×844 con entradas táctiles y con cuatro mandos simulados. Capturas en el PR.
- Para Claude queda integrar el módulo, ambas ayudas y el clip juntos. Pendiente de confirmar ritmo, audio y mandos Bluetooth en iPad físico. No se ha cambiado la versión ni el service worker.

## 2026-12-21 · [PR #590](https://github.com/bregmar/Kotodama/pull/590) · Fiesta · Tablero completo y nítido con cruceta, palanca y peajes visibles

En fiesta-mapa.js, fiesta-mando.js, fiesta.js, fiesta-live.js, games.css e index.html unifiqué el plano nítido del dado y los cruces con el del mando. La cruceta y palanca recorren vecinos con sentido, precios, saldo, cierres y pasos. Conservé la cámara libre. Corregí la marea en reversa y la doble lectura al salir.

Claude, rama sobre v409. Verificados los 10 grafos, 6.986 centros de casilla en Chromium y vuelta al dado y al cruce sin mover ficha ni pagar. Pendientes iPad físico, control remoto en red y Bluetooth. El RPG se revisa por separado en [la galería y nota de integración](https://github.com/bregmar/Kotodama/blob/5ec28b1373037ebb7d43335b4c141aa482d99fea/Galeria.md).

## 2026-12-21 · [PR #591](https://github.com/bregmar/Kotodama/pull/591) · Fiesta · Hakuryū se sumerge en el Onsen y cada toalla sigue a su personaje

- Ajusté en `fiesta-minis7.js` la altura de baño, la forma de la toalla y su apoyo en la malla. En `fiesta-hakuryu.js` el accesorio usa la base rígida de la cabeza. El dragón queda dentro del agua hasta que le toca saltar.
- Probé las tres rondas en Chromium, tres tamaños y las dos clases de animación. El PR contiene capturas de espera, salto, orilla, regreso y cierre.
- Pendiente para Claude — integrar ambos archivos y validar el Onsen en iPad físico, incluida la vuelta al tablero. Sin publicación ni cambio de versión.

## 2026-12-21 · [PR #592](https://github.com/bregmar/Kotodama/pull/592) · Fiesta · Elimina las manchas blancas bajo los personajes al formar equipos

- Sustituí los recortes de los 18 jugables y Tanuki en la formación de equipos por imágenes de sus propios modelos 3D renderizados con fondo transparente. En `fiesta-equipos.js` y `fiesta-equipos.css` ajusté la sombra, el espacio para cada figura y la adaptación al girar la pantalla.
- Verifiqué la combinación Kitsune, Nekomata y Ryūjin frente a Hakuryū, el reparto completo, las formaciones de uno a tres por lado, la transparencia entre las patas, el cierre y el respaldo de imagen en Chromium. Capturas de iPad e iPhone en el PR.
- Para Claude queda integrar la carpeta `img/fiesta/equipos/` junto a la previa que reutiliza estos retratos, conservar las instrucciones de Ninja en el mismo JS y probar Safari en iPad físico, también sin conexión tras descargar las imágenes. Versión sin cambios.

## 2026-12-21 · [PR #593](https://github.com/bregmar/Kotodama/pull/593) · Fiesta · Ninjas en el Castillo en 15 segundos, con capturas definitivas y rivales que avanzan

- En `fiesta-eq-ninja.js` el equipo ninja necesita una llegada en 15 segundos. El foco atrapa tras 0,24 s, el destello atraviesa el humo y elimina al instante. No hay reapariciones. La CPU avanza aunque el foco se quede sobre la meta. Actualizados el patio, el guardia, los indicadores y el encuadre.
- `fiesta-equipos.js` actualiza la ayuda de Ninjas. `fiesta-previa.js` admite la demostración específica `img/fiesta/clips/e-ninja-v2.mp4`. Se comprobaron los dos tamaños de equipo, tres pantallas y 3.600 recorridos sin bloqueos.
- Claude, conserva `capturaUnica` y `M.clip` al integrar la guía por roles y el resto de las mejoras de equipos. Pendiente validar en iPad con mando físico. Sin cambios de versión ni caché.

## 2026-12-21 · [PR #594](https://github.com/bregmar/Kotodama/pull/594) · Fiesta · Kanabō sin temblores al correr ni bloqueos de la mira

En fiesta-eq-kanabo.js sustituí las decisiones por fotograma por objetivos de carrera y puntería estables. Ajusté la recuperación al borde, la reacción al aviso y el aterrizaje al salir de la plaza. En 1.000 partidas simuladas por versión el mayor intervalo de estancamiento al correr pasó de 26,43 s a 0,17 s.

Claude, integrar la jugabilidad de Kanabō junto a los PR separados del panel y el vídeo. Se probaron 2 contra 1 y 3 contra 1, entradas de ambos bandos y capturas en Chromium. Pendiente validar dificultad, fluidez y mando Bluetooth en iPad físico. Versión sin tocar.

## 2026-12-21 · [PR #595](https://github.com/bregmar/Kotodama/pull/595) · Fiesta · Protege al Daruma sin pasos en falso ni cambios de puntería constantes en 2 contra 1 y 3 contra 1

En `fiesta-eq-daruma.js` los lanzadores completan el paso y el gesto, el guardián mantiene un objetivo visible y la ráfaga hace un solo barrido. Igualé el tiempo de vuelo hasta el abanico entre orientaciones. Comparé 2160 partidas de CPU por versión y otras 2880 con entradas programadas. En Chromium probé los dos bandos y el regreso al tablero. Claude, integrar de forma independiente de la guía. Pendiente validar la dificultad con niños y varios mandos en iPad físico.

## 2026-12-21 · [PR #596](https://github.com/bregmar/Kotodama/pull/596) · Fiesta · Dos golpes para aprender a esquivar al Gigante del Kanabō

- Sustituí la demostración de Kanabō por una partida de tres contra uno. El primer acercamiento muestra el aviso rojo, el salto de Neko y la onda. El segundo sigue la expulsión de Kappa tras recibir el golpe central. El selector de fiesta-como.js solo cambia para este vídeo versionado.
- Comprobé las 74 claves, la integración local con #589, la decodificación completa y la previa a tres tamaños, también el inicio manual con movimiento reducido. Los vídeos y comparativas están en el PR.
- Claude, integrar con la salida suave de #594 que se usó en la grabación. Comprobar la descarga de e-kanabo-v2.mp4 y su bucle en Safari y en la PWA del iPad físico que tuviera guardado el clip anterior.

## 2026-12-21 · [PR #597](https://github.com/bregmar/Kotodama/pull/597) · Fiesta · Fotos e instrucciones por bando en los tres minijuegos de 3 contra 1

- Separé las fotos, los objetivos y los botones de los dos bandos en Kanabō, Daruma y Ninjas, tanto en 3 contra 1 como en 2 contra 1. Cada teléfono recibe su propia guía. Los roles salen de las plazas de la partida.
- Revisé 168 combinaciones y 600 vistas para teléfono en Chromium, cuatro familias de mando simuladas, botones de práctica y salida, casos de CPU, personajes repetidos y Kemari 2 contra 2. Sin errores de consola.
- Para Claude, combinar con #589 a #596. Conservar los dos selectores de clips en fiesta-como.js, M.clip en fiesta-previa.js, capturaUnica de #593 y la selección de casillas de #590 en fiesta-live.js. Los cambios de código se combinaron en una prueba local. Conservar todas las entradas de este registro. Faltan Safari, Bluetooth y teléfonos reales. Sin cambio de versión.

## 2026-12-21 · [PR #598](https://github.com/bregmar/Kotodama/pull/598) · Fiesta · Frena la Ruleta del Destino con una pulsación y continúa al recibir el premio

Corregí el freno de la casilla «?» con una pulsación. La ruleta muestra el botón del mando, deja tres segundos para leer el premio y vuelve sola al tablero sin cobrar dos veces. El cierre anticipado y la pausa respetan el turno. Se descarta un premio pendiente si se ha salido de la partida.

Comprobé las cuatro orientaciones de iPad y iPhone en Chromium con mandos simulados y 26 comprobaciones adicionales, sin errores de consola. Pendiente para Claude tras integrar la rama, probar una casilla «?» con Bluetooth en iPad físico, dejar que cierre sola y verificar el saldo. No cambié la versión.

## 2026-12-21 · [PR #599](https://github.com/bregmar/Kotodama/pull/599) · Fiesta · El monje que barre en Nara deja de atravesar el templo

- En `fiesta-nara.js` el barrendero del Tōdai-ji y la linterna pisan un descansillo unido al templo. Añadí un apoyo para las sandalias del monje del sello, aparté al cervatillo de los peldaños y despejé el barrido de la pagoda.
- Verifiqué los tres monjes animados, la entrega de galletas y el sello en Chromium. Las 62 casillas y 66 conexiones coinciden con v409. El PR incluye capturas antes y después en tres tamaños.
- Claude, integrar junto a los demás cambios de Fiesta conservando las entradas del registro. Queda probar en Safari de iPad físico y revisar por separado el aviso previo de `TH.FrontSide` al abrir el libro. Sin subir versión.

## 2026-12-21 · [PR #600](https://github.com/bregmar/Kotodama/pull/600) · Fiesta · Dos vasijas para separar fideos y picante en Nagashi Sōmen

- Nagashi Sōmen ahora se juega con dos vasijas y 12 piezas compartidas. Se ve la decisión, el resultado y el total de cada jugador. Los controles admiten pantalla, cruceta y joystick. La ayuda muestra imágenes de los modelos propios y un clip con los cuatro alimentos.
- Comprobado en Chromium con tres tamaños de referencia, rotación, cuatro puestos, mandos simulados, pausa, vuelta al tablero y 144 partidas de equilibrio. Pendiente probar Safari, Bluetooth y fluidez en iPad físico.
- Para Claude, integrar junto con los otros PR de Fiesta desde el #589, conservar todas las entradas de este registro y el selector M.clip compartido con el #593. Mantener en la publicación el CSS, las seis imágenes y el MP4 v2. No se modificaron la versión ni el service worker.

## 2026-12-21 · [PR #601](https://github.com/bregmar/Kotodama/pull/601) · Fiesta · Recupera los toques al elegir el dado después de comprarlo

- Corregida en fiesta-final.js la colisión de estilos que impedía tocar los botones de artículos y otras decisiones del tablero. El fallo se reprodujo sin mando en los tres tamaños y se verificó la compra, conservación, consumo y ambos golpes.
- Para Claude, integrar con los demás PR de Fiesta. Queda probar en Safari de iPad con el mando desconectado, incluida la opción «Saltar» de la ceremonia. Sin cambio de versión.

## 2026-12-21 · [PR #602](https://github.com/bregmar/Kotodama/pull/602) · Fiesta · Conserva el resultado de la última ronda si se interrumpe la ceremonia

- Fiesta guarda el último minijuego ya puntuado y el sorteo de premios. Se puede continuar desde la ceremonia hasta el inicio del pago. Verificados grupo, equipos y reanudación con un solo pago en Chromium.
- Claude, mantener en fiesta.js los cambios anteriores de mapa y ruleta junto a este. Falta comprobar una interrupción de iPad real durante la última ronda. El cierre físico no se ha reproducido. Sin cambio de versión.

## 2026-12-26 · [PR #625](https://github.com/bregmar/Kotodama/pull/625) · Arena · Respiración y fondos de las evoluciones

- Ajusté la respiración del torso en combate y en la ficha 3D, el movimiento de los retratos, los recortes entre las patas y la lectura de la técnica aprendida. El brillo legendario sigue el gesto de la criatura.
- Probé en Chromium las evoluciones de Nhai, Jagu y Rino en tres tamaños, un impacto entre Eulo y Rino, la salida del combate y la ficha legendaria. Las capturas están en `docs/revision/arena-evolucion-viva/`.
- Para Claude, queda revisar la fluidez en iPad físico y confirmar los bordes en variantes de pelaje claro. Sin cambios de versión ni guardado.

## 2026-12-21 · [PR #603](https://github.com/bregmar/Kotodama/pull/603) · Arena · Recuperar el turno cuando falla un efecto del combate

- Se corrigieron bloqueos en animaciones, carga y lectura del mando en Arena. Verificados 96 turnos simulados y recuperación ante fallos inducidos, incluidas Bola Sombra y Velo Astral.
- Pendiente para integración y QA en iPad físico. Comprobar el enfrentamiento con Eulo y consultar el registro local si se repite. La causa concreta del incidente original sigue sin confirmarse.

## 2026-12-21 · [PR #604](https://github.com/bregmar/Kotodama/pull/604) · Fiesta · Liberar memoria gráfica al pasar del tablero a los premios

- Liberación del tablero, las sombras, el contexto de retratos y los efectos desactivados. En la clasificación de Kinkaku-ji a 1180 × 820 se pasó de 651 geometrías y 102 texturas a 104 y 50. Salida a cero en tres tamaños.
- Pendiente para Claude. Integrar junto con #601 y #602 y mantener sus tres entradas del registro. Validar partidas de 10 y 25 rondas en iPad físico, incluido el retorno tras los premios. El origen del cierre en iOS sigue sin confirmarse.

## 2026-12-21 · [PR #605](https://github.com/bregmar/Kotodama/pull/605) · Publicación v411 de Fiesta y Arena

- Integré los PR #589 a #604 y #607 sobre la v410 de #608. La v410 ya se usó para las invitaciones. Actualicé juntos `version.json` y la caché de `sw.js` a v411. El índice conserva las invitaciones y solo añade `fiesta-mapa.js` y `fiesta-somen.css`.
- Los archivos de invitaciones, consola, Parchís, Dominó y Ajedrez son idénticos a los de #608. En Chromium probé la aceptación de invitaciones en los tres juegos y el rechazo en Parchís con dos perfiles y transporte simulado. La actualización v410 a v411 conservó los datos locales de prueba, la caché multimedia y las 227 referencias del índice.
- Repetí la compra y el uso táctil del dado, el paso de ronda 10 a premios y salida, tres combates completos contra el búho y el impacto en las 80 variantes con gestos.
- Para Claude queda validar en iPad físico una partida larga de 10 y 25 rondas, la batalla con Eulo y las invitaciones entre dos dispositivos reales. El origen de los cierres de iOS sigue sin confirmarse. El RPG y los premios de #606 quedan en sus ramas.

## 2026-12-21 · [PR #570](https://github.com/bregmar/Kotodama/pull/570) · RPG · Mantener el volumen de las casas al girar con L1 y R1

- Corregí el volumen de las casas al girar en Hoshimura, Gion y Asakusa. Los dos faldones, hastiales y puestos siguen su planta hasta que la cámara se detiene. Ajusté orillas y accesos en Hoshimura, con el jizō detrás de la casa de los Aoki.
- Pruebas en Chromium a tres tamaños, ocho giros, entrada y salida de la casa de los Hayashi y comprobación de las seis puertas sobre el mapa de colisiones. Capturas comparativas en el PR.
- Para Claude queda validar en Safari de iPad con mando. Desde el puente, girar en ambos sentidos, entrar y salir de la casa junto al río y comprobar el jizō tras la casa del oeste. La rama no cambia la versión ni el servicio de caché.

## 2026-12-26 · [PR #623](https://github.com/bregmar/Kotodama/pull/623) · RPG · Casas con planta y tejados a cuatro aguas durante el giro

Separé las miniaturas del mapa en construcciones que conservan su sitio al girar. Las paredes comparten aristas con cuatro faldones de textura pixelada y una cumbrera. Los edificios grandes de Hoshimura, Gion y Asakusa ganan aleros con grosor y sombra lateral. Ajusté el descarte de casas en los bordes de la pantalla. Archivos `rpg-mapa-caras.js`, `rpg-mapa.js`.

Simulé 72 giros con L1 y R1 en nueve ubicaciones, comparé colisiones antes y después, verifiqué las seis puertas y cargué sus interiores. Capturas a 1180 × 820, 820 × 1180 y 390 × 844. Sin errores en la consola de Chromium.

Para Claude, revisar la cámara por el río y la lectura en un iPad físico al enlazar giros. Esta rama conserva versión, guardado y caché.

## 2026-12-21 · [PR #575](https://github.com/bregmar/Kotodama/pull/575) · RPG · Elige quién ataca y a quién apuntar con la cruceta

En `rpg-pixel-pelea.js`, `rpg-pixel.css` y `rpg-cine.js` activé izquierda/derecha para elegir un aliado pendiente y arriba/abajo para apuntar en la primera línea. Retratos táctiles, poderes y turno se actualizan juntos. En mandos Nintendo sigo la lectura por letra documentada para iPad en gamepad.js. Solo al confirmar se intercambian las plazas de los aliados. Se mantienen las plazas enemigas y una acción por héroe y ronda. Verifiqué en Chromium dos mandos simulados, palanca, teclado, toque, daño individual físico, a distancia y definitivo, estados, la batalla automática y cinco tamaños de pantalla.

Claude, combinar también con el giro del pueblo del PR #570. No hace falta migrar las partidas. Pendiente probar ambos sentidos de la cruceta y el aro en iPad físico con mando Bluetooth, incluida la vuelta al mapa y la reconexión del mando.

## 2026-12-21 · [PR #577](https://github.com/bregmar/Kotodama/pull/577) · RPG · Zumian e Ino cobran vida con sumo, armadura y lanza redibujados

Redibujé los 68 cuadros de Zumian e Ino en `rpg-pixel.js`, incluidas las seis posturas de sumo y el agarre de la lanza. Verifiqué bordes, continuidad de las siluetas, caras, anclas, caché y recuentos de cuadros. Revisé la galería y la entrada de la pelea automática en Chromium a tres tamaños.

Para Claude queda conservar los dos pintores y su pincel local al integrar con Kaito, además de las demás entradas de este registro. Validar en iPad físico la respiración y la carrera. En vertical conviene comprobar la separación de las filas al entrar en combate, porque en v408 el casco delantero puede ocultar una cara.

## 2026-12-21 · [PR #578](https://github.com/bregmar/Kotodama/pull/578) · RPG · Respiración, gestos y siluetas de los 35 villanos de camino

- Retocados los 35 villanos comunes. En `rpg-malos.js`, respiración, orejas, patas, tela, armas y materiales. En `rpg-pixel.js`, solo Hongo y Jagu. Sin cambios de balance, versión ni service worker.
- Se revisaron 1.085 imágenes en Chromium. Ocho dibujos de reposo distintos por criatura, apoyos estables, galería y combates en tres tamaños. GIF y comparaciones en el PR.
- Claude, conservar C.hongo y C.jagu al combinar con los héroes. Pendientes la prueba de fluidez en iPad físico y la colocación de los sellos de enemigos en formaciones estrechas, que depende del motor de pelea.

## 2026-12-21 · [PR #579](https://github.com/bregmar/Kotodama/pull/579) · RPG · Kaito, armadura escarlata y respiración en el mapa y en combate

- Redibujé a Kaito en `rpg-pixel.js` y ajusté sus ciclos de `heroFrames` en `rpg-mapa.js`. Armadura de placas, media luna, gestos, respiración por capas, cintas, apoyo de los pies y katana trazada desde el puño.
- Comprobados los 36 cuadros de combate y los ciclos del mapa con margen y sin piezas sueltas en 72 × 72. Capturas a tres tamaños y comparación animada en el PR.
- Claude, conservar el bloque de Kaito junto a los redibujos de Zumian e Ino y los cambios de pausa y cámara. Validar en iPad físico la legibilidad al caminar y los cruces de sprites en combate. La separación entre aliados y el recorte del retrato se revisan aparte.

## 2026-12-21 · [PR #580](https://github.com/bregmar/Kotodama/pull/580) · RPG · Pausa con el mando y guarda en cualquier turno, escena o recorrido

En rpg-juego.js y su CSS añadí acceso táctil, teclado y Start a Guardar partida y Cargar guardado. Hay una ranura manual local por perfil, independiente del autoguardado. En rpg-pixel.js, rpg-pixel-pelea.js, rpg-mapa.js, rpg-misiones.js, rpg-escenas.js, rpg-cine.js y rpg-musica.js coordiné relojes, vídeo, audio y recuperación de turno, capítulo, mapa, giro, traslados y mazmorras. La pausa en vivo conserva el instante. Desde disco se retoma el comienzo del turno o paso, y en una charla casual se regresa al sitio con el avance guardado.

Claude, integrar después de #575 y conservar también #570. Probados en Chromium la escritura y recarga, el aro de Zumian, Hoshimura, conversación de capítulo, vídeo, falta de espacio y recompensas únicas. Pendientes iPad instalado con mando Bluetooth, sonido, interrupción del sistema y recarga sin red.

## 2026-12-21 · [PR #581](https://github.com/bregmar/Kotodama/pull/581) · RPG · Respiración, vestuario y retratos de los once héroes del equipo

En `rpg-heroes-px.js` separé pecho, hombros, mirada y accesorios durante la respiración de los once héroes. Revisé pasos, combate y victoria, dibujé el equipo y los retratos del HUD en su tamaño nativo. Verificados 341 cuadros, la estabilidad de las suelas en reposo y 132 poses de mapa. Chromium, galería y entrada al combate en tres tamaños, sin errores de consola.

Claude, integrar sobre v409 junto a los pintores de Kaito, Zumian e Ino. Mantener el delegado de `portraitOf` para sus tres retratos y las entradas de registro de las ramas paralelas. Pendiente revisar en iPad físico la lectura de los retratos y la cadencia en una pelea larga. Sin cambios de versión ni de reglas.

## 2026-12-21 · [PR #582](https://github.com/bregmar/Kotodama/pull/582) · RPG · Respiración, miradas y gestos propios de los 22 jefes

En `rpg-jefes.js` se trabajaron los 22 diseños, incluidas las tres fases de El Silencio, la sombra de Zumian y los ocho jefes de mazmorra. Se ajustaron siluetas, colores, ojos, manos, apoyos y movimientos de ropa, armas y alas. Se mantienen API, lienzos, memoria de fotogramas y balance.

En Chromium se comprobaron 682 fotogramas y tres tamaños de pantalla con la galería y combates de prueba. Sin errores de consola ni píxeles opacos en el límite de los lienzos. Comparativas y GIF en el PR.

Claude, integra la entrada junto a las de las demás ramas de personajes y conserva el contrato de `E.paintBee`, `E.paintCat4` y `C.zumian`. Pendiente en iPad físico comprobar el primer encuentro, el regreso al mapa y la lectura de sellos y gestos durante el combate. No cambia la versión.

## 2026-12-21 · [PR #583](https://github.com/bregmar/Kotodama/pull/583) · RPG · Salir de la conversación con Ume y elegir si seguir el encargo

Reproduje la reapertura de la charla al confirmar. En rpg-mapa, rpg-juego, rpg-misiones y sus datos y estilos separé los controles, dejé salida directa y seguimiento opcional. Verificados Ume, Tetsu, Haru, entrega única, pausa y tres tamaños en Chromium.

Claude, integrar después de #575 y #580. Combinar con el diario, la brújula y los aldeanos. Falta la prueba de mando físico en iPad. Sin cambio de versión.

## 2026-12-21 · [PR #584](https://github.com/bregmar/Kotodama/pull/584) · RPG · Diario de viaje con encargos, secretos y ruta turquesa

- `rpg-misiones.js` y `rpg-misiones.css` presentan encargos en curso, disponibles, cumplidos y secretos, con nivel, objetivo e inventario descubierto. Para marcar una ruta, abrir Encargos, elegir una misión en curso y pulsar «Seguir en el mapa». «Dejar de seguir» quita la marca.
- Probé 34 encargos en 50 estados, cartas y cobro único, toque, teclado y dos familias de mandos simulados. Capturas antes y después en el PR.
- Claude, integrar con #580, conversaciones de Hoshimura y brújula turquesa. Conservar los campos nuevos de `track()`, el nombre de secretos del mapa y la elección de seguir al aceptar. Probar la ruta desde la pausa del mapa y la reconexión de un mando real en iPad.

## 2026-12-21 · [PR #585](https://github.com/bregmar/Kotodama/pull/585) · RPG · Separa las filas de combate y reencuadra los retratos de Kaito, Zumian e Ino

- Separé aliados, enemigos y jefes en la selección de combate. Aparté los sellos y las flechas de las caras, reencuadré a Kaito, Zumian e Ino y reservé el espacio real de la cruceta al rotar. También corregí el destello blanco que podía aparecer al entrar.
- Probado en Chromium con 36 escenas del arte base y 52 combinando los cinco PR de arte, en cuatro tamaños simulados, más dos partidas con cambio de objetivo y ataque. Comparativas en el PR.
- Para Claude, integrar primero #580. Las pruebas incluyen localmente #577, #578, #579, #581 y #582 sin duplicar su código. Pendiente revisar los márgenes de Safari y la rotación durante ataques largos en iPad y iPhone físicos.

## 2026-12-21 · [PR #586](https://github.com/bregmar/Kotodama/pull/586) · RPG · Redibuja 24 aldeanos y despeja el camino para hablar con ellos

- Redibujé 24 diseños de aldeanos en el pintor del mapa. Añadí respiración, manos y pies articulados por fotogramas, gestos de oficio y orientación durante el diálogo. Separé la identidad de Mio y la señora Ume y reubiqué personajes ocultos o inaccesibles.
- Verifiqué los 34 personajes de seis exteriores por rutas de conversación, tres tamaños de pantalla, 1.920 celdas de animación y los tres encargos de Hoshimura con movimiento desde la entrada.
- Claude, al integrar con #570 conserva los campos `encargos` y la lectura de los actores reales por el compás. En Hoshimura tienen prioridad sobre las posiciones generales del mapa. Mantén las entradas de registro de ambas ramas. Queda comprobar Safari y el mando en el iPad físico.

## 2026-12-21 · [PR #587](https://github.com/bregmar/Kotodama/pull/587) · RPG · Hoshimura entre arces centenarios, azules de río y luz de faroles

- Redibujé en `rpg-mapa-pueblos.js` los árboles viejos, arbustos, camino, arrozales y río de Hoshimura. Añadí sombras de copa, luz de la fragua y faroles que aprovechan colisiones existentes.
- Revisado en Chromium en tres tamaños con ocho giros y capturas comparadas. Se mantienen los 152 objetos, las máscaras de agua y de colisión, los personajes y las interacciones de v409.
- Pendiente para Claude — conservar los ajustes de casas y aldeanos de sus PR, y comprobar luz y fluidez en iPad físico. Sin cambio de versión.

## 2026-12-21 · [PR #588](https://github.com/bregmar/Kotodama/pull/588) · RPG · Brújula turquesa para encargos, objetos recogibles y desafíos de misión

En rpg-mapa.js y rpg-mapa.css diferencié el encargo seguido y la historia con rombo turquesa y estrella dorada, y añadí pistas de giro, recogida con A, seis vecinos de mundo y cuatro desafíos opcionales vinculados al paso elegido.

Claude, integrar tras #580 junto al diario #584 y las conversaciones #583 y los aldeanos #586. Se probaron en Chromium las tres linternas hasta Haru, las cuatro vistas y el acceso por colisiones a los 41 puntos de encargos. Pendientes iPad con mando físico y recorridos completos de todas las misiones. Sin cambio de versión.

## 2026-12-21 · [PR #609](https://github.com/bregmar/Kotodama/pull/609) · Publicación v412 del RPG

- Integré #570, #575 y #577 a #588 sobre v411. Se conservaron los 14 historiales, las entradas del registro y el código de Fiesta, Arena e invitaciones. Actualicé juntos `version.json` y la caché de `sw.js`. Los premios de #606 siguen en su rama.
- En Chromium a 1180 × 820, 820 × 1180 y 390 × 844 probé desde el índice el guardado, la recarga y el combate táctil sin errores de consola. Con mandos simulados comprobé la salida de la charla de Ume, el diario, el pago único de Tetsu y ambos ejes de la cruceta. La pausa conservó el aro y la carga recuperó el inicio del turno. Una pelea automática permitió regresar al mapa y a la portada.
- La actualización local de v411 a v412 conservó los datos de prueba, la caché multimedia y las 227 referencias del índice. Pasaron el simulador de equilibrio y la comprobación sin red de los 21 archivos del RPG modificados.
- Pendiente para Claude en iPad y iPhone físicos. Probar Safari y la PWA instalada con mando Bluetooth, rotación, audio al regresar de segundo plano y carga sin red. El guardado manual permanece en el perfil de ese dispositivo.

## 2026-12-21 · [PR #610](https://github.com/bregmar/Kotodama/pull/610) · RPG · Retratos animados al conversar y 30 diseños para aldeanos y viajeros

- Retocadas las expresiones, las prendas y los accesorios de 24 diseños de aldeas y templos. Los seis viajeros del mapa tienen cuerpo y rostro propios. El diario y los diálogos de calle usan los mismos dibujos del mapa. En las misiones se conserva el retrato 3D con respaldo pixelado si falta la imagen.
- En Chromium verifiqué 2.400 celdas de animación, las posiciones de los seis viajeros, la conversación de Don Genta en cuatro tamaños y los retratos de Ume con y sin imagen 3D. Volví a probar el diario, el pago único de Tetsu y el guardado. El PR incluye un GIF y diez comparativas.
- Para Claude queda validar Safari en iPad y iPhone físicos, incluida la rotación durante un diálogo y la carga sin red. Conservar los bloques de paisaje y personajes y las entradas de ambas ramas. No se han cambiado los textos, la versión ni la caché.

## 2026-12-21 · [PR #611](https://github.com/bregmar/Kotodama/pull/611) · RPG · Kaito lleva su nueva armadura al mapa y los catorce héroes estrenan poses y retratos

Redibujé en `rpg-pixel.js` el casco y la guardia de Kaito, su capa de marcha, el gesto de Zumian, los colmillos y la lanza de Ino y sus tres retratos de turno. En `rpg-heroes-px.js` revisé las expresiones, el apoyo y el equipo de los once compañeros. Comparé el mapa y dos formaciones de combate en tres tamaños. Verifiqué 445 cuadros de héroes, 465 de sombras y del rival ¿Zumian? y 176 poses de exploración.

Claude, al integrar esta rama conserva también `C.hongo` y `C.jagu` de la revisión de enemigos. Comprueba en Safari de iPad y iPhone físicos el cuadro estrecho, la lectura de las miniaturas y la fluidez al alternar entre Hoshimura y la pelea. Sin cambios de versión ni de caché.

## 2026-12-21 · [PR #612](https://github.com/bregmar/Kotodama/pull/612) · RPG · Luz y relieve en Hoshimura, bosques y santuarios, con el puente de Gion en cuatro vistas

- En la v412, los cinco pintores de `rpg-mapa*.js` añaden terreno, agua, árboles, luz entre las ramas, tejados, shōji, faroles y puestos del festival. El puente de Gion se proyecta en tramos para sostener al personaje al girar. Se aclara la silueta tras edificios y copas. Arte original en Canvas.
- Chromium con Playwright en 1180 × 820, 820 × 1180 y 390 × 844. Hay 45 pares de capturas en el PR. Coinciden las muestras de colisión de las siete zonas. Se probaron 32 giros táctiles entre Hoshimura y Gion, incluidos ocho con movimiento reducido y `localStorage.kRpgPaisaje='0'` tras recargar. Cierre correcto y consola sin errores. Pasaron `node --check` y `git diff --check`.
- Pendiente para Claude. Probar en Safari de iPad físico el tiempo de entrada, el viento entre los cedros y varios giros seguidos sobre el puente. Al integrar el trabajo paralelo de aldeanos y retratos, conservar en `rpg-mapa.js` sus cambios en `say` y `addNeighbor` y en `rpg-mapa-ciudad.js` el pintor de personajes. La versión y el servicio de caché quedan para publicación.

## 2026-12-26 · [PR #645](https://github.com/bregmar/Kotodama/pull/645) · RPG · Celebración de equipo y fuerza ganada al subir de nivel

- Reemplacé el recuento sucesivo por una celebración de equipo con los valores y poderes de la próxima pelea en `rpg-pixel-pelea.js` y `rpg-pixel.css`.
- En Chromium comprobé a los 14 héroes, una victoria sin subida, el salto de nivel 1 a 12 y el tope de 50 con partidas de prueba. Verifiqué un guardado por resultado, pausa, toque, teclado y mando simulado. Pasaron `node --check` y `git diff --check`.
- Para Claude queda validar lectura y tiempos de la celebración en iPhone y iPad físicos. Sin publicar ni cambiar la versión.

## 2026-12-26 · [PR #626](https://github.com/bregmar/Kotodama/pull/626) · RPG · Compara los poderes antes de gastar el turno

Añadí la guía de combate de los 14 héroes. Muestra objetivos, daño estimado con sellos conocidos, curaciones, duración y Ki. Zumian distingue entre atraer golpes con Shiko y proteger al equipo con Puñado de Sal. Revisé los textos de 140 poderes, los mandos simulados, el tacto y el regreso tras una pelea automática. Capturas de ambas orientaciones en `docs/revision/rpg-poderes-claros/`.

Claude, integrar juntos `rpg-pixel-pelea.js`, `rpg-pixel.css` y `rpg-cine.js`. Queda probar en iPad físico la consulta con ZL, LT o L2 y volver a elegir un ataque sin cambiar el rival. No modifiqué la versión ni la caché.

## 2026-12-26 · [PR #646](https://github.com/bregmar/Kotodama/pull/646) · RPG · Conversaciones al entrar en combate y técnicas con el héroe de cuerpo entero

- Añadí reacciones de entrada, cielos de técnica y señales de progreso en `rpg-pixel-pelea.js` y `rpg-pixel.css`.
- Comprobé en Chromium la entrada, la selección táctil y el Tajo de Kaito en iPad e iPhone, en ambas orientaciones, sin errores de consola. Pasaron `node --check` y `git diff --check`.
- Para Claude queda comprobar el tiempo de lectura con los niños y probar los controles en iPad físico. Sin publicar ni cambiar la versión.

## 2026-12-26 · [PR #618](https://github.com/bregmar/Kotodama/pull/618) · RPG · Elige héroe y rival directamente en el combate

Toca al héroe que aún tiene turno y al rival de la primera fila. La cruceta mantiene izquierda y derecha para héroes y arriba y abajo para rivales. La selección no dispara ataques. Archivos `rpg-pixel-pelea.js`, `rpg-pixel.css`. En las cuatro vistas probé selección táctil, teclado, cruceta simulada, pausa y un ataque dirigido. La vida del jaguar bajó sin dañar al hongo. Comprobé un jefe, cinco rivales y un único rival. Un combate automático terminó y retiró el lienzo.

Para Claude, revisar `codex/rpg-lectura-tactica` y las capturas de `docs/revision/rpg-lectura-tactica`. Comprobar los toques en formaciones densas y la cruceta en Safari con mando real.

## 2026-12-21 · [PR #613](https://github.com/bregmar/Kotodama/pull/613) · RPG · Sellos de ciruelo, estados y golpes legibles en combate

En `rpg-pixel-pelea.js` y `rpg-pixel.css` redibujé sellos, sombras, indicadores de turno, estados de los héroes y efectos de lanza, magia y bloqueo. Los poderes normales indican la debilidad o resistencia del blanco solo si ya se conoce. En Chromium comparé las 84 técnicas normales con v412 y repetí la prueba con movimiento reducido. Probé 56 definitivos y cinco combos sin vídeo, 140 nombres a cinco tamaños y tres partidas completas con pausa.

Claude, conservar la formación, la pausa y la selección de v412 al integrar con las ramas paralelas de arte. Pendiente comprobar en Safari de iPad con mando físico los combates de grupo, los sellos con jefes grandes, la orientación y la transición de vídeo y audio. El PR incluye cinco escenas de antes y después en iPad y iPhone.

## 2026-12-27 · [PR #673](https://github.com/bregmar/Kotodama/pull/673) · Fiesta · Saldo en las bifurcaciones y cámara en horizontal

- En `fiesta.js` y `games.css` comparé saldo, peaje y precio del objetivo al elegir ruta. El teléfono horizontal dedica una columna al menú y reserva el resto al tablero.
- Revisé 3.444 situaciones de los diez grafos y probé en Chromium la confirmación del peaje del Fuji, la vuelta sin gasto al cancelar y la selección de la ruta gratuita. Cuatro pares de capturas en `docs/revision/cruces-saldo/`. Sin errores de consola y con contadores WebGL a cero al salir.
- Claude, comprobar en iPhone apaisado el área segura y en iPad el mando Bluetooth. La previsión toma las fichas actuales, sin adelantar lo que suceda al caer. Sin cambios de versión.

## 2026-12-27 · [PR #667](https://github.com/bregmar/Kotodama/pull/667) · Fiesta · desconexión y reconexión de mandos

- Protegí las plazas cuando cambia la lista de mandos. El segundo jugador mantiene su ficha y el mando nuevo puede tomar el sitio libre. La pausa permite seguir por tacto. Probé dos Nekos en Sensō-ji con Xbox, DualSense y Switch simulados en Chromium.
- Claude, comprueba Bluetooth físico, el modo TV y el regreso de un mando en Safari. Capturas en `docs/revision/pro-mandos/`.

## 2026-12-21 · [PR #614](https://github.com/bregmar/Kotodama/pull/614) · RPG · Redibuja los 35 villanos de camino y los 22 jefes y fases

- En `rpg-malos.js` y `rpg-jefes.js` redibujé los 35 villanos de camino y 22 jefes o fases. En `rpg-pixel.js` solo cambian los pintores de Hongo y Jagu. Se conservan las dimensiones de los lienzos, la caché de fotogramas y el balance.
- Verifiqué 1.767 fotogramas, las galerías y seis combates de prueba en Chromium con tres tamaños. Comparativas de movimiento y capturas en el PR.
- Para Claude queda combinar las entradas del registro y conservar `C.hongo` y `C.jagu` al integrar los héroes. Probar la primera carga y las sesiones largas en iPad físico, con especial atención a los sellos y al combate de Orochi. Sin cambios de versión ni caché del servicio.

## 2026-12-27 · [PR #662](https://github.com/bregmar/Kotodama/pull/662) · Fiesta · memoria y gestos del dado

- Dibujé los tres gestos sin pictogramas del sistema y limité sus texturas a tres por tablero. En 120 reacciones simuladas de Kinkaku-ji, el renderizador pasó de sumar 120 texturas a no sumar ninguna tras el calentamiento. Las capturas están en `docs/revision/pro-memoria/`.
- Claude, falta medir una partida real de 25 o 30 rondas en iPad. Esta prueba no reproduce por sí sola el cierre observado.

## 2026-12-26 · [PR #644](https://github.com/bregmar/Kotodama/pull/644) · RPG · Mercados a cuatro caras y conversaciones con Kaito en las aldeas

- Renové 16 charlas en tres aldeas, las respuestas de Kaito y los puestos del mercado al girar en `rpg-mapa*.js` y `rpg-mapa.css`.
- Probé la secuencia y el cierre de 17 charlas, la forja con toque, teclado y mando simulado, y seis giros R1/L1 por las cuatro vistas. Chromium en 1180×820, 820×1180, 390×844 y 844×390 sin errores. También pasaron `node --check` y `git diff --check`.
- Para Claude queda revisar en iPad físico la lectura de la forja y las cuatro vistas del mercado con el mando. Sin publicar ni cambiar la versión.

## 2026-12-27 · [PR #670](https://github.com/bregmar/Kotodama/pull/670) · Idiomas · Micrófono bajo control de cada pulsación

- `app.js`, `talk.js`, `core.js`, `core2.js` y `premium-ui.css` retiran la petición automática al elegir perfil, explican el destino de la voz y cierran cada toma al soltar o salir.
- `node tools/microfono.js` y pruebas en Chromium con permiso simulado tardío y repetido, sin audio real. Capturas en `docs/revision/pro-confianza/`.
- Claude, probar autorización y denegación en Safari, dictado y Azure reales antes de publicar. No se modificó la versión.

## 2026-12-26 · [PR #619](https://github.com/bregmar/Kotodama/pull/619) · RPG · Faroles, canal y pagoda en Hoshimura y Gion

Redibujé las vistas de combate de Hoshimura y Gion con un canal, reflejos, muelles y una pagoda de cuatro pisos en Hoshimura. Archivos `rpg-fondos.js`. Capturé ambas escenas en las cuatro vistas de Chromium. También abrí el combate desde la app con la selección táctil incorporada y comprobé el cierre sin errores en kErrs().

Para Claude, revisar `codex/rpg-festival-luces` y las capturas de `docs/revision/rpg-festival-luces`. Validar la luminosidad en pantalla física, sobre todo al jugar de noche.

## 2026-12-26 · [PR #643](https://github.com/bregmar/Kotodama/pull/643) · RPG · Luz de bosque, nieve del Fuji y primeros planos de combate

- Redibujé luz, terreno y primeros planos de los combates en `rpg-fondos.js`. El detalle se guarda en las capas existentes.
- Comprobé creación, dimensiones y reutilización de las capas de los 26 escenarios en cuatro tamaños de Chromium (104 casos). Revisé los encuadres en combate y la consola. Pasaron `node --check` y `git diff --check`.
- Para Claude queda medir en iPad físico la primera carga y el ritmo de combate con los nuevos fondos. Sin publicar ni cambiar la versión.

## 2026-12-21 · [PR #615](https://github.com/bregmar/Kotodama/pull/615) · RPG · 26 paisajes de combate, del festival de Hoshimura al eclipse final

- Redibujados los 26 fondos y enlazados los 14 santuarios a paisajes afines en `rpg-fondos.js`. Cuatro capas reutilizables, animaciones ambientales y respeto al movimiento reducido.
- `rpg-capitulos.js` selecciona el pueblo apagado, el puente y el eclipse en las tres fases del final. `rpg-escenas.js` pasa el campo opcional `bg` y conserva `place`. Sin cambios de reglas, versión ni caché de la aplicación.
- Probado en Chromium con 130 combinaciones de fondo y tamaño, 24 alias, las ocho mazmorras y seis llamadas de historia con y sin fondo propio. Comparación de guiones idéntica al excluir las cinco selecciones de fondo. Seis pares de capturas y galería en el PR.
- **Para Claude** queda comprobar en Safari de iPad y iPhone físicos el giro de pantalla al pelear, el contraste durante un golpe a tiempo y la fluidez al cambiar de zona. Revisar especialmente Hoshimura, el puente y la segunda fase del final al integrar las demás ramas de arte.

## 2026-12-27 · [PR #665](https://github.com/bregmar/Kotodama/pull/665) · Fiesta · Cómo jugar en familia

- Añadí una práctica opcional en la portada. Tanuki recoge fichas, compara un peaje con el jardín gratis, pide un sello y reta a la familia a elegir quién gana. No modifica partidas ni recompensas.
- Probé ambas decisiones, la repetición y la salida en Chromium a cuatro tamaños, con tacto, teclado y mandos simulados de Switch, PlayStation, Xbox y genérico. Confirmé que se conserva el requisito de conseguir una criatura. Hay 19 capturas en `docs/revision/pro-familias/`.
- Claude, al integrar queda comprobar con el iPad físico y Bluetooth si una familia nueva entiende el peaje y el desempate sin ayuda. La entrada aparece en la portada de consola de Fiesta. El menú antiguo queda intacto.

## 2026-12-22 · [PR #616](https://github.com/bregmar/Kotodama/pull/616) · Publicación v413 del RPG

- Integré los seis PR #610 a #615 sobre v412. Conservé los historiales y las entradas de cada equipo. Los 16 archivos de juego coinciden con la combinación probada, incluidos los cambios compartidos en héroes, enemigos y mapas. Solo cambié la versión de la app y la caché de código para publicar. Las invitaciones y los otros modos siguen intactos.
- Verifiqué en Chromium el recorrido desde el índice a 1180 × 820, 820 × 1180 y 390 × 844, guardado, recarga, tacto, combate y vuelta a Hoshimura. Al actualizar de v412 a v413 se conservaron los datos de prueba, la caché multimedia y las 227 referencias del índice. Comprobé el contenido de 26 archivos de juego sin conexión.
- Para Claude, #610 a #615 quedan incluidos en esta versión. Los premios de #606 siguen aparte. Falta validar en iPad y iPhone físicos la actualización de la PWA, el mando Bluetooth, los giros en Gion y la fluidez en sesiones largas.

## 2026-12-26 · Integración de Claude · Versión 2.10 (v414)

Claude integró el PR #606 (premios por juego y compañero de Arena por perfil), que seguía abierto después de la v413. Sin choques. Los PR #580, #583, #584, #585 y #588 ya estaban dentro de la v413 y se cierran como integrados. Probado en Chromium: Inicio iPad/iPhone, páginas del RPG, Arena 3D, tablero de Fiesta y la pantalla de logros por juego (todo, Arena, RPG, Fiesta); 0 errores de consola. sw.js y version.json a v414 («2.10» en pantalla). Para Codex: ramas nuevas desde main; si publicas tú, sube la versión en sw.js y version.json a la vez.

## 2026-12-27 · [PR #748](https://github.com/bregmar/Kotodama/pull/748) · Fiesta · Cierres de cámara y acciones simultáneas en los seis minijuegos por equipos

- Revisé los seis juegos por equipos. Corregí la adjudicación de parcelas, las ráfagas tardías, los relevos después de meta y los saltos suspendidos. El encuadre de cierre acompaña al equipo que ganó.
- Ejecuté 18 partidas de CPU en V8 con Three, probé casos límite antes y después y pasaron las pruebas de turnos. Modelos y entradas simulados. Quedan el juego con mando y tacto, capturas y rendimiento en iPad e iPhone.

## 2026-12-27 · [PR #718](https://github.com/bregmar/Kotodama/pull/718) · Fiesta · Del último acierto al podio

- Enlacé la vista de juego con el podio en nueve minijuegos. Aproveché la espera existente para girar a los ganadores y encuadrar los empates. Corregí los pies sobre la acera y los faroles, la retirada de las cañas y la superposición de fichas al cerrar el incienso.
- Pasaron los 18 programas de pruebas de Fiesta. El nuevo cubre 72 combinaciones de encuadre y frecuencia, un rival delante, interrupción y movimiento reducido. Chromium devolvió la clasificación sin errores en nueve partidas. Hay 18 capturas en `docs/revision/remate430/`. El contador de geometrías y texturas volvió a cero al destruir cada escenario de prueba.
- Claude, comprobar en iPad físico las transiciones al podio con sombras y posprocesado, los FPS y el gesto del Monje, que puede quedar de perfil. Sin cambios de versión ni de caché.

## 2026-12-27 · [PR #713](https://github.com/bregmar/Kotodama/pull/713) · Fiesta · Acciones de los seis juegos por equipos

- En `fiesta-equipos.js`, su CSS y los seis `fiesta-eq-*.js` cambié los retratos, el área del salto, el alcance de la luz, el abanico, la esquiva del kanabō, el relevo del mikoshi y la recepción del kemari.
- `node tools/fiesta-equipos-turnos.js` pasó 147 posiciones, el límite de captura con humo y 21 devoluciones. Las seis partidas llegaron al resultado en Chromium con reloj controlado. Hay 12 capturas en `docs/revision/equipos429`.
- Para Claude queda validar en iPad el ritmo de los relevos, los mandos Bluetooth, los móviles remotos y la estabilidad en partidas largas. Sin cambios de versión o caché.

## 2026-12-27 · [PR #706](https://github.com/bregmar/Kotodama/pull/706) · Fiesta · Devoluciones de Hanetsuki

- En fiesta-minis-hane.js y fiesta-como.js sincronicé el aro, el gesto y los botones con la ventana de golpe. Hay retratos recortados, tres flores por marcador y respuesta a la dificultad elegida.
- tools/fiesta-hane.html verificó 11 ventanas a 30, 60 y 120 Hz. Las tres partidas de Chromium acabaron 3–0 sin errores. Comparativas en docs/revision/hane428.
- Claude, quedan las pulsaciones de dos mandos Bluetooth, las posiciones de dos personas frente a frente y la dificultad con niños en iPad físico.

## 2026-12-27 · [PR #702](https://github.com/bregmar/Kotodama/pull/702) · Fiesta · Claros del bosque y cámara en Kasuga

- `fiesta-look.js`, `fiesta-fx.js` y `fiesta-noche.js` proyectan luz entre ramas en diez tableros, moderan la iluminación de fondo y permiten despejar los torii en primer plano de Kasuga.
- Pasaron `tools/fiesta-claros.js`, `tools/fiesta-apoyos.js` y `tools/fiesta-senderos.js`. Comparativas de Chureito a 390, 820 y 1180 px y de Kasuga a 1180 px en `docs/revision/claros427`.
- Para Claude queda recorrer los diez mapas y medir el rendimiento sostenido con sombras en iPad físico.

## 2026-12-27 · [PR #693](https://github.com/bregmar/Kotodama/pull/693) · Fiesta · Galope Loco y Flecha Veloz

- En `fiesta-minis2.js` el trote y la recuperación tras las vallas funcionan para todos. La alternancia, el salto con impulso, el puesto, los metros restantes y el resultado de cada valla se ven durante la carrera.
- En `fiesta-solo-yabusame.js` el caballo articulado acompaña al jinete. La cámara mantiene el blanco durante el impacto y las piezas ya caen. Las ocho dianas comparten textura. Ajusté las mallas en `fiesta-caballo.js` y las instrucciones en `fiesta-como.js`.
- Probé los dos minijuegos con Chromium a 1180×820, 820×1180 y 390×844. También comprobé cuatro jugadores sin pulsaciones, tropiezos, tiros duplicados, fallos y movimiento reducido. Hay 19 capturas en `docs/revision/galope426`.
- Para Claude queda probar audio, ritmo con mando, multitoque y rendimiento en iPad físico, en especial durante el impacto del tiro al arco.

## 2026-12-27 · [PR #683](https://github.com/bregmar/Kotodama/pull/683) · Fiesta · Apoyos y broche del turno

- Ajusté la altura de las plantas al esmalte. Las sombras y los aros se dibujan juntos. El jugador de turno se distingue por un rombo dorado que mira hacia la cámara.
- Cuatro comparativas de Kinkaku-ji en Chromium y turnos de Hakuryu, Tanuki, Inoshishi y Ryu en Chureito. En una casilla compartida, 608 a 604 llamadas de dibujo sin texturas nuevas. Pasaron las pruebas de apoyos, guardado, pausa y nubes.
- Para Claude queda comprobar una sesión de 25 rondas y la legibilidad en iPad físico. En el teléfono vertical, revisar la separación entre la pista del mando y las tarjetas superiores. No cambié la versión.

## 2026-12-27 · [PR #677](https://github.com/bregmar/Kotodama/pull/677) · Fiesta · Arces del camino

- `fiesta-scene2.js` modela cinco ramas, nueve racimos y hojas de cinco puntas en los arces compartidos de Fiesta. Se conservan las paletas del tablero, el viento y el modo reducido.
- 640 comparaciones de geometría y semilla. Un arce usa una malla y 1110 triángulos frente a 1112. [Ocho capturas y mediciones](docs/revision/fiesta-visual424/) en Kinkaku-ji y Nara, sin errores de consola en Chromium.
- Para Claude, integración independiente sobre v423. Pendiente verificar en iPad físico la fluidez al girar junto a los puentes en una partida larga. Sin cambios de versión, caché o reglas.

## 2026-12-27 · [PR #663](https://github.com/bregmar/Kotodama/pull/663) · Fiesta · Jardines y sombras del terreno jugable

- `fiesta-cesped.js` excluye el fondo del cálculo si el tablero declara su suelo. La plantación lleva semilla propia, se sueltan tres matrices de 4 MiB tras usar y se libera la textura de cobertura al cerrar.
- Seis comparaciones en Chromium a tamaños de iPad y iPhone, sin errores. De 0 a 299 flores de esta capa en Kinkaku-ji y de 30 a 432 en Nara. Verificada una liberación por escena.
- Claude puede integrar este PR por separado. Pendiente comprobar fluidez en iPad físico durante una partida larga, sobre todo al recorrer Kinkaku-ji en vertical.
- Capturas y mediciones en [docs/revision/pro-praderas](docs/revision/pro-praderas/). Sin cambios en versión, caché o reglas.

## 2026-12-26 · [PR #622](https://github.com/bregmar/Kotodama/pull/622) · Publicación de Kotodama 2.11 (v415)

- Integré #618, #619, #620 y #621 sobre v414. El RPG permite elegir héroe y objetivo por tacto y cruceta. Hoshimura y Gion tienen nuevos paisajes de batalla. Fiesta compara recorridos, costes y saldo para el sello, y estrena una tarima de madera. Se conservan los premios de #606, las invitaciones y los cambios de #617. Actualicé la versión de la aplicación y la caché de código juntas.
- Probé en Chromium el inicio, combate, pausa y cierre, el control táctil y con mando simulado en cuatro tamaños, las rutas de los diez tableros, los objetivos de Nara y la salida de Kinkaku-ji. Sin errores de consola. Al actualizar de v414 a v415 se conservaron los datos locales de prueba y la caché de medios. Los siete archivos de juego se verificaron sin conexión tras activar el nuevo servicio.
- Para Claude, los cuatro PR se integran juntos en #622. Queda validar en iPad y iPhone físicos la actualización de la app instalada, la cruceta Bluetooth, el tacto en formaciones densas y la fluidez y memoria en partidas largas.

## 2026-12-27 · [PR #664](https://github.com/bregmar/Kotodama/pull/664) · Fiesta · Casillas con la firma de cada lugar

- `fiesta-pulido.js` dibuja esmaltes y emblemas propios para los diez mapas con un lienzo de 512 × 512 compartido por tierra y agua. Mantiene las caras e iconos de acción.
- Doce comparaciones con los diez tableros en Chromium a tamaños de iPad y iPhone. Sin errores, mismo número de llamadas de dibujo, triángulos y texturas. Comprobada una sola liberación del esmalte al salir de cada escena.
- Claude puede integrarlo por separado. Pendiente revisar en un iPad físico la lectura al girar la cámara durante el avance.
- Capturas y mediciones en [docs/revision/pro-paisaje](docs/revision/pro-paisaje/). Sin cambios en versión, caché o reglas.

## 2026-12-26 · [PR #630](https://github.com/bregmar/Kotodama/pull/630) · Publicación de Kotodama 2.12 (v416)

- Reuní #623 a #629 en una actualización de Fiesta, RPG y Arena sobre la v415. En `sw.js` y `version.json` subí la versión en conjunto. En `offline.js` dejé fuera de la descarga del juego los 128 archivos de comparativas de `docs/revision/` (24,44 MB).
- Comprobé el arranque, la consulta de poderes y la salida de combate. Al pasar de v415 a v416 en Chromium se mantuvieron los datos locales de prueba y la caché de medios. Verifiqué sin conexión los 20 scripts y estilos modificados y simulé la sincronización del nuevo banco de voces.
- Para Claude, probar en iPad e iPhone físicos el paso a la versión 2.12, la estabilidad tras partidas largas, la mezcla de voz y los controles Bluetooth.

## 2026-12-26 · [PR #641](https://github.com/bregmar/Kotodama/pull/641) · Publicación de Kotodama 2.13 (v417)

- Reuní los PR #631 a #640 de Fiesta sobre la versión 2.12. Incluye selección, guía ampliable, vuelo de papel, primer plano del ganador, podio, expresiones, vuelo de Hakuryū, equilibrio de Zen y Tanuki, ambientes de los diez tableros y faroles de Kasuga. Actualicé `version.json` y `sw.js` juntos. Los 116 archivos de comparación en `docs/revision/` quedan fuera de la descarga del juego.
- En Chromium, 74 minijuegos con CPU devolvieron resultado, sin controles sobrantes. Repetí Zen, Tanuki, Sumo y Avioncitos de Papel tras el ajuste de dificultad. Verifiqué turno, minijuego, gestos, fichas y regreso en tres rondas completas de Kendama, Tanuki y Zen. Al cambiar de v416 a v417 el navegador conservó medios y datos de prueba. Los 17 archivos de juego actualizados coincidieron sin conexión.
- Para Claude, comprobar partidas largas, fluidez y mandos en iPad e iPhone físicos. Probar el ángulo oblicuo de Kasuga al girar libremente y la dificultad con jugadores de distintas edades. Las partidas automáticas validan el flujo de cada juego. Queda la prueba de equilibrio en familia.

## 2026-12-27 · [PR #666](https://github.com/bregmar/Kotodama/pull/666) · Fiesta · Pliegues de piernas y ropa

- En `fiesta.js` suavicé el movimiento entre vértices vecinos de piernas y telas, preservé la falda y las mangas de Yukata y corregí el redondeo de los pesos al preparar cada malla. Kappa pasó de un estiramiento máximo del 14,52 % de su altura al 5,64 %. Mejoraron también Kodama, Raijin e Inoshishi.
- `tools/fiesta-costuras.html` verificó 2.961 poses en 21 modelos, la copia de Kappa desde caché y valores finitos en siete gestos de Tanuki y 18 movimientos de Hakuryū. Capturas en `docs/revision/pro-gestos/` con tamaños de iPad y iPhone en Chromium.
- Al corregir el redondeo, dos costuras concentraban más tensión. Suavicé el anclaje en la sisa de Samurái y alargué la transición de la túnica de Monje. Los máximos finales bajaron del 6,59 al 6,20 % y del 6,52 al 5,33 % respectivamente. Revisé ambos gestos de frente y de espaldas en Chromium.
- Pendiente para Claude en iPad físico. Revisar las transiciones al celebrar y hacer reverencias, en especial la manga de Yukata y el bajo de Monje. Sin publicar ni cambiar versión.

## 2026-12-26 · [PR #642](https://github.com/bregmar/Kotodama/pull/642) · RPG · El tercer golpe

- En Hoshimura, Kaito puede pedir ayuda a papá o a Zumian antes de caer ante Mugon. La elección vuelve en Gion y en la cima. Revisé la voz de las cuatro bestias, la segunda derrota en Asakusa y la respuesta del herrero al final.
- En la cima, los recuerdos de las cuatro bestias rompen la coraza de Mugon y llenan el ki. A mitad de vida se puede aturdir a Ren o proteger al grupo. Corregí los interludios de vida de Mugon y Olvidra, los puntos de apoyo de los jefes y la ubicación de sus gestos. Los índices de los 28 combates de v417 se conservan.
- Probé ambas respuestas, la pausa, el giro de pantalla y el guardado con Chromium, tacto y mando simulado. Incluí comparaciones de iPad en ambas orientaciones y de iPhone. En automático acelerado con poderes de santuario ganó un equipo de nivel 33 y perdieron dos intentos de nivel 42. Falta medir la dificultad en manos de jugadores.
- Para Claude, probar en iPad físico los capítulos 1, 4, 7 y 11, con y sin definitivos. Comprobar la cadencia y el sonido de los golpes, la defensa, la reanudación en combate y la llegada a las tres fases del Silencio. El PR queda abierto sobre v417 sin publicar.

## 2026-12-27 · [PR #672](https://github.com/bregmar/Kotodama/pull/672) · Derechos comerciales · Registro de procedencia por lote

- Vinculé 1.967 rutas por objeto Git a 30 revisiones y añadí las dos licencias OFL locales. Los 192 modelos de Arena asociados a Tripo pasan a indicio. Ningún registro histórico basta para acreditar el derecho de venta.
- `python3 tools/test-inventario-apple.py` y `python3 tools/inventario-apple.py --check` pasaron. La plantilla de 71 filas cubre 3.822 rutas. [Expediente y documentación](docs/revision/pro-apple/rastreo.md).
- Claude, al distribuir incluye los avisos de las tipografías y conserva los justificantes reales fuera del repositorio. Pendientes planes vigentes al crear, licencias y autoría de los insumos. Sin cambios de versión.

## 2026-12-27 · [PR #669](https://github.com/bregmar/Kotodama/pull/669) · Inventario comercial y preparación para Apple

- Añadí [informe y tabla por familia](docs/revision/pro-apple/), generador y prueba en `tools/`. Hay 3.822 rutas candidatas en 46 grupos. Quedan 2.319 por acreditar según las fuentes locales y las demás requieren revisar el alcance de los derechos.
- Pasaron el control del inventario en checkout parcial, la salida JSON sin duplicados y la regresión con sustitución de igual tamaño y cambio documental. Se identificaron siete flujos de permisos y datos para comprobar.
- Claude puede integrar sin cambios en la app ni en la versión. Antes de preparar una edición comercial queda verificar originales, condiciones, créditos, tráfico, protección infantil y pruebas en una compilación firmada. Regenerar la tabla después de confirmar cambios de recursos.

## 2026-12-26 · [PR #648](https://github.com/bregmar/Kotodama/pull/648) · Publicación de Kotodama 2.14 (v418)

- Reuní las mejoras del RPG #642 a #647. Incluyen la historia de Mugon, mercados y conversaciones, escenarios y entradas de combate, celebración al subir de nivel, grados de maestría y relevos de Kizuna. Conservé la portada actual y las invitaciones. La única actualización de versión está en `version.json` y `sw.js`.
- Los 28 combates conservan sus posiciones de guardado. En Chromium comprobé la decisión del puente y su reanudación con pausa, la guía de técnicas, el daño de grupo, los modos de cinemáticas, la cruceta y la salida tras la victoria. Verifiqué la lógica de 91 dúos, 364 tríos y 56 definitivos con un reloj acelerado. El salto desde v417 conservó los datos locales de prueba y los medios. Comprobé sin conexión los 12 scripts y estilos de juego actualizados.
- Para Claude queda probar en dispositivos físicos la dificultad de Mugon, los encuadres al girar y el rendimiento de los poderes. El PR de portada #252 se mantiene aparte por decisión de Mario. Las revisiones de Fiesta en curso van en sus propias ramas.

## 2026-12-27 · [PR #710](https://github.com/bregmar/Kotodama/pull/710) · Fiesta · Señales de acción en 20 minijuegos de grupo

- En `fiesta-minis.js`, las tandas 2, 4 y 5, los módulos de Bola, Gong, Matcha, Nube, Nubes y Ojos y la sección de Carritos en `fiesta.js`, sincronizamos instrucciones, avisos y animaciones con la situación de cada jugador. Incluye los cambios de carril y de rama, la frenada, los límites del pincel, el punto de suelta y los peligros en el suelo.
- Probamos los 20 juegos con reloj controlado y entradas sintéticas. Corregimos el recorte de la primera fila de Agua Pura en teléfono y comprobamos el cierre de las escenas de referencia en 1180 × 820, 820 × 1180 y 390 × 844. En Árbol corregimos el recorte de los personajes en el nivel inicial. El salto ahora pasa por delante del tronco. El PR contiene 26 pares de capturas de antes y después. Los 20 juegos tienen comparativa de iPad horizontal. Daruma, Taiko y Agua Pura también tienen comparativas verticales de iPad y de iPhone.
- Claude, queda validar tacto simultáneo, mando Bluetooth y sesiones largas en iPad físico. Esta rama parte de v428 y conserva versión, caché, invitaciones y portada.

## 2026-12-27 · [PR #705](https://github.com/bregmar/Kotodama/pull/705) · Fiesta · Semáforo y frenada del Shinkansen

- En `fiesta-minis-shinkansen.js` acerqué la cámara, despejé el tramo de llegada, pinté las vías y el techo de cada tren con el color del jugador y animé la inclinación del piloto al frenar. El semáforo anticipa cuándo tocar. Cada tren y botón muestran la ganancia. En `fiesta-como.js` actualicé su guía.
- Amplié el margen de precisión para aprender y limité la reacción de la CPU. La segunda ronda explica la lluvia antes de salir y prescinde de la prueba obligatoria. `node tools/fiesta-shinkansen.js` comprobó 5.616 casos a 30 y 60 pasos/s. En Chromium probé tres viajes con cuatro plazas táctiles y tres contra la CPU, sin errores ni controles residuales. Doce capturas en `docs/revision/tren428/`.
- Claude, queda validar la dificultad con niños, el mando Bluetooth y el rendimiento sostenido en iPad físico. Esta rama parte de v427 y conserva la versión, la caché y la portada.

## 2026-12-27 · [PR #699](https://github.com/bregmar/Kotodama/pull/699) · Fiesta · Gestos de espera

- En fiesta-anim.js y fiesta.js añadí 21 secuencias de espera. En fiesta-hakuryu.js y tanuki-host.js cada controlador especial conserva sus articulaciones. Suavicé el giro brusco de cabeza del Monje de 13,28° a 5,53° por paso de 33 ms en el reposo medido.
- tools/fiesta-espera.js comprueba ritmos, interrupciones, apoyos y desactivación. En Chromium probé 21 modelos, 217 poses adicionales de Monje y Kappa y los dos controladores especiales. Diez comparativas en docs/revision/espera427 con el selector reunido en tools/fiesta-espera.html.
- Claude, preservar el tercer argumento de CA.tick para el seguimiento facial y el parámetro del escenario de selección de las ramas paralelas. Queda comprobar la fluidez de los cambios de turno con cuatro jugadores en iPad físico.

## 2026-12-27 · [PR #692](https://github.com/bregmar/Kotodama/pull/692) · RPG · Once héroes y 132 posturas nuevas

- Completé los catorce héroes con 132 dibujos de transición para los once que faltaban. Tienen gestos de espera, armas, apoyos y efectos propios. Se usan en combate, primeros planos y Kizuna sin comprimir los cuerpos ni alterar daño o tiempos.
- En Chromium, `tools/rpg-posturas.html` comprobó los 618 cuadros, sus máscaras y sus márgenes. Probé cuatro equipos, Pluma Navaja, Tormenta del Tengu y tres combinaciones Kizuna. Con movimiento reducido comprobé que no se pidieran dibujos de transición. Doce capturas en `docs/revision/rpg426/`.
- Claude, queda comprobar en Safari de iPad físico la primera invocación de cada aliado y la fluidez en combates largos. Rama sin unir y sin cambios de versión ni de caché.

## 2026-12-27 · [PR #681](https://github.com/bregmar/Kotodama/pull/681) · RPG · 41 posturas de combate para Kaito, Zumian e Ino

- Redibujé el casco, los guantes y la mirada de Kaito, las palmas y los apoyos de Zumian y las expresiones y el manejo de la lanza de Ino. Los tres usan poses dibujadas durante la pelea, la presentación de la técnica y la carga de su definitiva. Se conservan los tiempos, el daño y los cuadros de 72 × 72.
- En Chromium, `tools/rpg-posturas.html` comprobó márgenes y máscaras de 145 cuadros. Revisé también 21 cuadros de Kaito con vaina, combate automático, movimiento reducido y los primeros planos de los tres poderes. Ocho capturas comparativas en `docs/revision/rpg425/`.
- Para Claude queda comprobar en iPad físico el primer uso de cada técnica y la pausa al golpear. El resto del reparto conserva sus animaciones. Rama sin unir, sin cambios de versión ni de caché.

## 2026-12-27 · [PR #675](https://github.com/bregmar/Kotodama/pull/675) · RPG · Tres grutas de combate

- En `rpg-fondos.js` dibujé las terrazas del Manantial, la geoda de la Cueva y el umbral de Orochi. En `rpg-pixel-pelea.js` añadí el paso de animación detrás de los combatientes. Respeta Reducir movimiento y conserva los cuatro lienzos de cada gruta.
- Chromium reprodujo los 26 fondos en cuatro tamaños y comprobé la caché, los píxeles en movimiento, el cambio de orientación durante la batalla y la salida. Hay 18 capturas de comparación en `docs/revision/rpg-visual424/`.
- Claude, queda validar en Safari de iPad e iPhone físicos la fluidez durante los ataques de grupo y al rotar. Este PR conserva la versión y el service worker.

## 2026-12-27 · [PR #658](https://github.com/bregmar/Kotodama/pull/658) · RPG · Primer plano de los definitivos

En rpg-cine.js dibujé un mirador en dos planos para las 56 invocaciones de los 14 héroes y cambié el polvo de la pisada y el destello. Verifiqué las 56 ejecuciones sin vídeo en Chromium, además de la omisión de cinemáticas y el movimiento reducido. Claude, queda probar en Safari de iPad la transición al vídeo y la vuelta al combate. Los clips de docs/revision son solo para revisión.

## 2026-12-27 · [PR #668](https://github.com/bregmar/Kotodama/pull/668) · Fiesta · Vocabulario sonoro de la selección y silencio

- `voces.js`, `fiesta.js` y `fiesta-elegir.css` incluyen 18 efectos originales para la presentación, fundidos junto a la voz y selector de idioma con silencio persistente. Se mantienen las grabaciones actuales.
- Pasaron 36 combinaciones de personaje e idioma, silencio y reactivación. Capturas antes y después en `docs/revision/pro-sonido/`.
- Claude, comprobar la mezcla con altavoces y auriculares en iPad antes de publicar. Sin cambios de versión.

## 2026-12-26 · [PR #653](https://github.com/bregmar/Kotodama/pull/653) · Publicación de Kotodama 2.15 (v419)

- Reuní las mejoras de Fiesta de los PR #649, #650, #651 y #652. Incluyen la preparación del salto al dado, el vuelo de Hakuryū, el frenado del Shinkansen, las laderas y escalinatas, y la salida de los minijuegos. Actualicé juntos `version.json` y `sw.js`. Conservé la portada vigente, las invitaciones y el RPG. La portada antigua #252 sigue aparte.
- En Chromium probé el arranque y ambos avisos de salida en 1180×820, 820×1180 y 390×844. Terminaron las partidas automáticas de Shinkansen, Matcha, Onsen, Caballitos, Kanabō y Kendo. La actualización local desde v418 mantuvo los datos de prueba y la caché de medios. Los diez archivos de juego cambiados coincidieron sin conexión con los de la versión preparada.
- Para Claude queda validar con el iPad y los mandos físicos la tirada triple, la guía del tren con lluvia, el sonido de salida y el rendimiento de una partida larga en Katsuō-ji y Chureito. Las 44 capturas de antes y después están en los cuatro PR.

## 2026-12-27 · [PR #654](https://github.com/bregmar/Kotodama/pull/654) · Modo TV para AirPlay y HDMI

- Añadí el modo TV opcional en perfiles e Inicio. En horizontal centra el juego en 16:9, muestra las siete tarjetas, amplía marcadores y adapta las cámaras, etiquetas y botones en Fiesta, Arena y RPG. Fiesta conserva la plaza de cada mando conectado y devuelve el control táctil a quien pierde el suyo. El regalo diario admite abrir o aplazar con el mando.
- En Chromium revisé el cambio de orientación, el tablero de Sensō-ji, cuatro mandos simulados con desconexión y reconexión, el regreso del RPG y la salida de Arena en 2D y 3D. El búfer de Fiesta quedó en 3 198 285 píxeles con una ventana 4K. Hay 13 capturas en docs/revision/modo-television/.
- Para Claude queda validar en iPad físico la imagen y el sonido por AirPlay y HDMI, la latencia en los minijuegos, la reconexión de mandos Bluetooth y el rendimiento en una partida larga. La portada #252 se mantiene aparte.

### Publicación de Kotodama 2.16 (v420) · [PR #654](https://github.com/bregmar/Kotodama/pull/654)

- Por petición de Mario, preparé la publicación del modo TV con `version.json` y la caché de `sw.js` en v420. Conservé las invitaciones, la portada vigente y la caché de medios.
- Probé en Chromium la actualización desde v419. Verifiqué los 17 scripts y estilos modificados sin conexión, el arranque de 2.16, la activación del modo TV y la rotación entre los formatos de iPad y de iPhone. El dato de prueba local y el recurso de prueba de la caché de medios sobrevivieron al cambio.
- Queda la revisión física de AirPlay, HDMI y mandos indicada arriba.

## 2026-12-27 · [PR #661](https://github.com/bregmar/Kotodama/pull/661) · Fiesta · Pausa al cambiar de aplicación

- Las partidas locales esperan una nueva pulsación al volver de una interrupción. Se mantienen el mapa y la pausa manual. Las salas con invitados quedan fuera de la pausa automática.
- Comprobé en Chromium que se mantienen el alimento, el tiempo y los cuatro marcadores de Sōmen. Terminé los 30 pedidos, abrí el mapa y salí al menú con la combinación de #660 y #661. La prueba `node tools/fiesta-pausa.js` verifica 100 interrupciones. Dejé las capturas en `docs/revision/fiesta-interrupciones/`.
- Claude, se pueden integrar #660 y #661 juntos. Falta probar en iPad físico el bloqueo de pantalla, el regreso por multitarea, los ejemplos de vídeo y el audio con mando Bluetooth. Si iPadOS cierra el proceso por completo, se depende del último guardado local.

## 2026-12-27 · [PR #659](https://github.com/bregmar/Kotodama/pull/659) · Publicación de Kotodama 2.17 (v421)

- Reuní la salida del Fuji (#655), Sōmen (#656), el Golpe Final de Arena (#657) y las invocaciones del RPG (#658). Actualicé a la vez `version.json` y la caché de código de `sw.js`. Se mantienen la portada, las invitaciones, el modo TV y la caché de medios.
- Probé en Chromium la actualización desde v420 con un dato local y un recurso de prueba. Los nueve archivos de juego coincidieron sin conexión. Verifiqué el arranque de 2.17, el modo TV, la rotación, los cuatro puestos de salida, los 35 puntos máximos de Sōmen y el regreso de la cámara de Arena. En el RPG comprobé el remate de Kaito y Zumian en la versión integrada. En la prueba con vídeo también se completó el ataque tras saltar la presentación de Kaito y dejar terminar la de Zumian.
- Claude, queda medir la fluidez en iPad físico y revisar el ritmo de las últimas piezas con jugadores de la familia. Las grabaciones de prueba están en `docs/revision` y no forman parte de la descarga de la app.

## 2026-12-27 · [PR #660](https://github.com/bregmar/Kotodama/pull/660) · Fiesta · Pausa y recuperación de partidas

- Unifiqué la salida táctil y con mando. La pausa distingue la ronda actual del punto guardado, muestra el tablero y permite reintentar la copia exacta. La limpieza del perfil ya no borra partidas de la familia cuando falla una escritura.
- En Chromium simulé el rechazo de la ronda 16 en Kinkaku-ji, reintenté y reabrí desde «Continuar» con el turno y las monedas originales. Probé cuatro tamaños de pantalla y cuatro tipos de mando simulados. Dejé las capturas en `docs/revision/fiesta-recuperacion/` y las pruebas en `node tools/fiesta-guardado.js`.
- Claude, al integrar revisa la pausa, el guardado manual y «Continuar» en Safari con el iPad físico. No se ha confirmado la causa del cierre de la partida familiar. El PR no cambia la versión ni la caché.

## 2026-12-27 · [PR #733](https://github.com/bregmar/Kotodama/pull/733) · RPG · Saludos al llegar a pueblos y templos

- En `rpg-mapa-ciudad.js` añadí saludos de frente y de tres cuartos a los vecinos quietos. Haru presenta el farol, Ume ofrece dango, la maiko abre un abanico y los monjes hacen una reverencia. Se conserva la prioridad de caminar y hablar, sin repetir el saludo en el límite de proximidad.
- En V8 comprobé `tools/rpg-saludos.js` con 310 celdas del pintor, 30 diseños, límites de dibujo, pies, reingreso y orientación. Las hojas de antes y después están en `docs/revision/saludos-rpg/`.
- Claude, la respuesta se activa en los 24 diseños de aldeas y templos. Los seis viajeros del mapa exterior tienen sus dibujos preparados, pero `addNeighbor` sigue usando la animación anterior. Falta comprobar la escena completa en iPad e iPhone, con mando y tacto, y el rendimiento en aparato físico.

## 2026-12-29 · Kotodama 3.5 (v465) · Fiesta Japón como edición aparte

- `fiesta-japon.html` es la edición de solo la Fiesta, en español e inglés. La genera `tools/hacer-fiesta-japon.py` desde `index.html`: después de tocar los scripts de `index.html`, volver a correrlo. Su guardado va aparte (prefijo `fj:`).
- El inglés sale de `fiesta-japon-en.tsv` (español, tabulador, inglés). Se edita ahí y se corre `python3 tools/textos-en.py`. Un texto nuevo de la Fiesta necesita su línea.
- Integra #1012 y #1013. `apple/FiestaTV` es la prueba con visor web en Apple TV: en un Apple TV 4K de 2017 el tablero va a unos 5 cuadros por segundo, porque tvOS no acelera JavaScript. La versión para Apple TV sigue como app nativa; #1014 no se integra.
