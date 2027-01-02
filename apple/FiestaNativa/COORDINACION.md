# Apple TV: estado y reparto entre Claude y Codex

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

## 2027-01-02 · Apple TV · Voces propias y boca de cada toma

Rama `claude/project-thread-l3n4dn`, sobre #1127. Solo tvOS; la web sigue con snd/voces4. snd/voces5 y voces5-es: risa, grito propio, tirada y remontada de los 18, Kabukimaru con voz y 31 tomas propias (ya no usa la de Samurái), Tanuki y presentador, y 34 frases sosas sustituidas. El «Ka-ka-ka» de Tengu se conserva. Exportar/voces-tv.py (después de salon.py en juego.sh) cambia la carpeta, conecta los momentos nuevos y quita las velocidades fijas de los diálogos. Exportar/diccion5.py mide la boca de las 1 556 tomas sobre el mp3 final. Detalle y cobertura en tools/voces5/LEEME.md. Pasaron revisa.sh con PruebaGuardado/voces5.cjs y salon-tv.cjs sobre voces5. Falta oír en el Apple TV físico la latencia de boca, el volumen y el ritmo, y decidir dónde habla el presentador con sus tomas nuevas. Tanuki ya usa las suyas en el premio (fiesta-premio.js exportado). Zumian regrabado más grave y caricaturesco (2-ene). Mario (2-ene 03:45 Panamá): dejarlo listo para entrar en el próximo envío a TestFlight cuando se publique lo de Codex.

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


Actualizado el 2026-12-31 (integración web v491, último envío confirmado 10 de TestFlight). Quien cambie algo de la tele pone al día este archivo en el mismo PR. Cómo funciona la app por dentro: [LEEME.md](LEEME.md). Reglas generales: [AGENTS.md](../../AGENTS.md).

## Entrega de Apple TV · PR #1086

Mario pidió a Codex el envío a TestFlight. No duplicar el envío. Comprobar en Actions el último estado del grupo y la compilación asociada a la entrega. Probar una partida guardada, una carrera nueva, la entrada en Kasuga y el primer recorrido de Raijin y Ryū.

Integra #1078 a #1085. En las partidas nuevas de Katsuō-ji gana la primera postal completa. Las partidas antiguas conservan sus reglas. Los diez planos muestran puestos y jugadores. La preparación de dados, tarjetas y dos efectos se adelanta o se comparte, y se conserva la imagen anterior si Metal se satura. Pasaron 228 guiones, horno 64cfaa9e50, guardado local, mallas, 81 torneos, 84 rutas y dos lotes de lógica de 46 minijuegos y 35 arcade. Pendientes el ensayo en simulador de tvOS y la comprobación en el aparato. La web conserva su versión.

## Entrega #1075

Mario pidió a Codex integrar y enviar la versión de la tele. No lanzar otro envío en paralelo. Comprobar Hermes, TestFlight y Grupo en Actions para conocer el resultado. Esta tanda amplía #1060 con #1061 a #1074. El catálogo suma 92 pruebas, 11 opciones de tres contra uno, 5 de dos contra dos y 7 de dos contra uno, además de las 35 arcade. El reparto de las rondas prioriza todos contra todos.

La comprobación local dio 226 guiones y horno `64cfaa9e50`. Para las pruebas en casa, mirar las caras del guiño, los faroles en los extremos y la mezcla de mandos en las dos canchas. Las cifras de equilibrio de CPU no predicen cómo votan las personas. Las capturas son de ensayos del código exportado en WebGL y Canvas. Falta medir tiempos y fotogramas en hardware.

## Integración #1060

Mario pidió a Codex integrar y enviar esta tanda de Apple TV. Incluye #1042 a #1058 y las novedades de la web hasta v489. No iniciar un segundo envío de esta tanda. Comprobar el último estado en los flujos de Hermes, TestFlight y Grupo antes de publicar de nuevo. El número de la app lo asigna el flujo de envío, no la versión web. Se mantiene Hermes.

### PR #1061 · Shibuya · Ocho direcciones y Pozo de luna

En fiesta-pixel-3d.js se iluminan 21 personajes de la cabina sobre el tablero de fiesta-pixel-ciudad.js y solo en Pozo de luna del salón. El módulo lee una hoja compacta por actor desde img/fiesta/pixel3d. Exportar/juego.sh las copia para tvOS. Tanuki y Hakuryū conservan el dibujo anterior. La trama, los choques y la puntuación no cambian. Pasaron las pruebas de los 35 arcade, ocho direcciones, liberación de hojas, capturas y 222 guiones del exportador, horno 64cfaa9e50. Comprobar la fluidez del farol en la tele. Pendiente el visto bueno de Mario antes de extenderlo.

### PR #1062 · Apple TV · Dos canchas y una sola decisión por tiro

Fútbol del Cometa da el gol solo en una zona sin defensa. El muro del Fuji conserva la eliminación. Aviso de juego limpio en ambos idiomas. Probé las cuatro posiciones del delantero, mandos mezclados, tiempos de espera y 400 000 partidas de lógica. La exportación pasó con 222 guiones. Falta observarlo en una tele con cuatro mandos.

### PR #1063 · Apple TV · Final de práctica de Fiesta y Shibuya

El cartel de fin de práctica se mantiene 1,55 segundos y devuelve el control sin premio. En Shibuya deja Jugar seleccionado y limpia el tanteo del ensayo. Probé el botón en 35 arcades exportados, reloj agotado, volver y cierre interrumpido. Exportación correcta con 223 guiones. Queda probar los mandos físicos.

### PR #1064 · Apple TV · Remate y arco del cometa

Espiral, estallido y cono curvo con núcleo luminoso y cuatro bandas helicoidales siguiendo el disparo. El modo de movimiento reducido conserva la cámara anterior. Grabación local WebGL de una parada y un gol con comprobación de limpieza al cerrar. Exportación con 223 guiones. Falta verificar el ritmo en el dispositivo.

### PR #1065 · Apple TV · Diamante del atardecer

Un bateador contra tres jardineros, un botón y un aro de tiempo. Un golpe temprano va a la izquierda y uno tardío a la derecha. En 100 000 partidas automatizadas el bateador ganó 50 030 veces. Reparto y vestuario de 91 minijuegos comprobados. Exportación de 224 guiones correcta. Falta comprobar la dificultad en familia.

### PR #1066 · Apple TV · Red abierta, parada y elecciones secretas

La portería se teje con huecos y se hunde al marcar. El defensor recibe el rebote y en el muro del Fuji se ven las estrellas al quedar eliminado. En la fase secreta cada zona lleva los mandos presentes. El código de gamepad omite el estado de pulsación individual y el reloj cambia de color al final. Comprobé los cuatro extremos del tiro y que la red en reposo no sube geometría. Falta tele física.

### PR #1067 · Apple TV · Ampliar los jardines y correr para atrapar la pelota

Diamante amplía el campo y deja 1,67 a 1,99 s para correr. Hakuryū tiene el mismo alcance que los demás. Verifiqué 36 combinaciones a 30, 60 y 120 Hz, cuatro mandos simulados y una captura de Hakuryū. El bateador ganó 50 202 de 100 000 simulaciones. Exportación correcta de 224 guiones. Falta probar el ritmo en familia.

### PR #1068 · Apple TV · Dar tiempo para elegir sin revelar la respuesta

Añadí cuenta atrás a Jan-ken-pon, Rivalidad legendaria y apuestas. Reubiqué los segundos del guiño y Cuatro faroles. Los retos rápidos de Sendas, Espejos y Fuegos muestran décimas. Los mandos ocultan la dirección mientras se vota. Probé la pausa, el vencimiento sin gasto, la elección compartida y el retiro de controles. Exportación de 224 guiones correcta. Falta comprobar en el aparato.

### PR #1069 · Apple TV · El farol impostor

Agregué el juego de memoria 3 contra 1. Un farol cambia al apagarse las luces, dos votos acertados suman para el trío. Corregí el dibujo del botón sobre cada zona también para fútbol y muro. Verifiqué los cuatro puestos, vencimiento, 50 123 victorias del oni en 100 000 simulaciones y mandos mixtos. Exportación correcta de 225 guiones. El repaso de TV pasa a 92 juegos en dos lotes de 46 y 35 arcades. Falta jugar en familia.

### PR #1070 · Apple TV · Dar tiempo para cerrar los ojos y repartir papeles privados

Cada persona recibe un aviso de cuatro segundos con su nombre y cara. El papel solo se ve al mantener su botón. Al soltar se cierra el sobre y se avisa cuándo mirar de nuevo. Al último detective le quedan 1,75 segundos para acusar. Redibujé flechas y faroles y aclaré ambas reglas. Verifiqué 15 combinaciones, límite de lectura y acusación final. Exportación correcta de 225 guiones. Falta validar los tiempos con niños.

### PR #1071 · Apple TV · Mayoría de todos contra todos y equilibrio 3 contra 1

Reparto por grupos de tres con restauración y dos libres. Ajustes de la CPU y menos consultas de geometría nativa en controles por color. En 12 600 simulaciones de los siete clásicos el jugador solitario obtuvo entre 46,0 % y 53,7 % según juego y nivel. Probé 10 000 calendarios y revisa.sh terminó con 225 guiones. Falta comparar con familias.

### PR #1072 · Apple TV · La postal de los seis sellos de Katsuō-ji

Antes no había postal. Ahora cuesta seis fichas y seis estaciones distintas dibujan un daruma y dan un goshuin al completar la hoja. La captura reúne las seis fases del juego. Pasaron doce rutas, dos sentidos, dos vueltas y restauraciones. Queda probarlo en televisor.

### PR #1073 · Apple TV · El guiño secreto en las cuatro esquinas

Ajusté los párpados de los 19 retratos, el recorte de Kodama y la apertura de los dos monjes. El guiño dura 290 ms, sin pista de cabeza ni de reloj. El duelo final pide reflejos. Pasaron 15 combinaciones, 100 desfases a 30 y 60 Hz y 1800 partidas CPU. La imagen prueba-antigua reproduce el retrato heredado. Falta medir percepción en familia.

### PR #1074 · Apple TV · Faroles que se mezclan con el dibujo impreso

Cuatro retos de memoria con siete colores y siete dibujos. El oni elige qué cambia o se conserva. Las pruebas cubren los nueve cambios de lugar, 100 000 partidas y 18 000 comprobaciones de superficie a 30 y 60 Hz. Capturas WebGL con las fases del juego. Falta probar en familia en Apple TV.

### PR #1075 · Apple TV · Integrar los juegos de equipo, Shibuya y Katsuō-ji · v491

Integra #1061 a #1074 con el detalle de archivos y pruebas de cada mejora más abajo. Actualicé version.json y sw.js a v491, la coordinación de Apple TV y el vídeo de la red. Pasaron revisa.sh, 226 guiones, los dos lotes sintéticos de 46, la lógica de 35 arcade, mandos, reparto, postales, guiños, Shibuya y las pruebas de los cuatro juegos 3 contra 1. Faltan el simulador con Hermes, el envío a TestFlight y la prueba física.

### PR #1076 · Apple TV · Evitar tirones en las ruletas y proteger las mallas de tamaño variable

El motor de televisión conserva el tablero durante la tira de minijuegos, actualiza por separado color y matrices y comprueba el tamaño de cada búfer antes de copiar. Se evitan hasta dos recolecciones forzadas seguidas si queda margen y la memoria apenas crece. Se mantiene la limpieza al salir. En el ensayo del motor, las solicitudes de fondo pasaron de 60 a 0 de 60 y volvieron a 60 de 60 al salir. Comprobé 100 aperturas, 90.000 cuadros de reloj, 250.000 bajas de recursos y 600 partidas de lógica con 1.500 reanudaciones. La exportación dio BIEN con 226 guiones. Se añade al Mac la prueba de 12.000 cambios de tamaño. Las capturas muestran contadores, no imágenes del televisor. Publicación coordinada v492. Pendiente medir la cadencia real con mandos en Apple TV.

### PR #1077 · Apple TV · Devolver el control si se interrumpe una apuesta

La apuesta y los signos terminan si desaparece el panel o se sustituye. Se cancelan los temporizadores y la CPU pendiente. Se descartan las pulsaciones de una ventana anterior y no se decide una apuesta cancelada. El ensayo fallaba antes con la respuesta pendiente. Pasaron 75 interrupciones, una salida antes de que elija la CPU, la pausa, la votación y el mando compartido. Exportación BIEN, 226 guiones. Las capturas muestran el resultado de la prueba. Se integra en la misma entrega que #1076 y queda pendiente la prueba con mandos físicos.

### PR #1078 · Apple TV · Aligerar la entrada de la Ruleta del Destino y medir la espera de Metal

El simulador atribuyó a la espera por un turno de Metal 539 y 577 ms de los peores cuadros de la Ruleta del Destino. Con tres envíos pendientes se conserva la última imagen sin bloquear la lectura del mando. Las ranuras de mallas sólo avanzan si se envía el cuadro, el motor reintenta el fondo y los intervalos repetidos descuentan de la fluidez. Pasó la exportación de 226 guiones y el ensayo local de reintentos. Se agregan comprobaciones Swift de saturación, protección de las tres imágenes anteriores y recuperación. Pendientes las mediciones posteriores y la prueba en el dispositivo.

Después del envío 11.1, el simulador midió una espera gráfica máxima de 293 y 534 ms. La ruleta ya puede usar la imagen existente del tablero mientras entra. Se conserva el primer dibujo, la salida, las fotos y el redimensionado. El registro distingue una espera por el turno de GPU de una espera por la superficie de pantalla. En el ensayo a 60 Hz, las solicitudes de fondo en tres tramos de 60 cuadros pasaron de 60/24/60 a 0/0/60. Pasaron la exportación de 226 guiones y 39 bloques de 23 personajes. Las capturas corresponden a los contadores del motor. Pendientes la comparación en simulador y el aparato físico. Esta revisión es posterior a TestFlight 11.1.

### PR #1079 · Apple TV · Evitar escrituras repetidas en la ruleta de minijuegos

La tira mantiene el ganador, la selección de hasta once alternativas, todas las tarjetas y el tiempo original. Se omiten las escrituras de escala y opacidad cuando el valor ya coincide. En 80 ensayos de 24 a 120 Hz con 1, 4, 16 y 43 juegos, los 3.432 cuadros tuvieron los mismos estilos y bajaron de 121.792 a 27.848 escrituras. Se comprobaron sonidos del giro, pausas, movimiento reducido y cambio de tamaño. Exportación BIEN con 226 guiones. Las capturas son de los contadores. Pendiente medir FPS. Rama separada de la 11.1.

### PR #1080 · Apple TV · Preparar el dado y compartir aros y flechas de cada recorrido

Durante la carga se preparan el molde y las seis texturas en tandas de dos. El brillo y la orientación siguen siendo independientes. En diez tableros simulados con 1.000 tiradas y 6.000 pasos, los aros bajaron de 6.000 a 10 y los dibujos de flecha de 1.000 a 10. Las 60 caras se crean antes del turno. Comprobé su orden, el cierre a mitad de preparación, el respaldo y las liberaciones. Exportación BIEN con 226 guiones. Las capturas muestran contadores, queda medir el coste de carga y los cuadros en tvOS. Separado de la 11.1.

### PR #1081 · Apple TV · Carrera por las seis estampas de Katsuō-ji

En las partidas nuevas, las seis paradas físicas 2, 7, 11, 16, 21 y 25 aceptan cualquier orden y no cuestan fichas. Se retiran el goshuin, su portal y el tope de rondas. La tinta aparece al contacto con el sello. El sexto guarda el podio y gana de inmediato, sin premios capaces de cambiar al ganador. Las partidas anteriores conservan las reglas anteriores. Probados 84 recorridos dirigidos sin saldo, guardado de tinta, duplicados, ronda 101 y 226 guiones. Capturas de la postal con el código exportado en Chromium. Faltan una carrera física y la prueba de mandos.

### PR #1082 · Apple TV · Torneos de precisión en los mundos secretos

Sobre #1081. Nara, Yasaka, Katsuō-ji, Kasuga y Zōjō-ji puntúan cada etapa. En la aldea, acertar despierta ojos del paisaje y el séptimo ya no cancela los intentos de los demás. El espejo del lago tiene una manga al entrar. Miyajima, Sora y el taller de la estrella ofrecen un reto opcional de marca personal por dos fichas. Siguen los torneos arcade de Shibuya y el jardín de color. Ensayados 81 torneos simulados, empates, reanudación, salida y pausa. Pasaron 227 guiones. La captura anterior muestra la vista de la aldea compacta y las nuevas muestran las capas de puntería y puntuación aisladas en Chromium. Falta probar el mando y el ritmo en la tele.

### PR #1083 · Apple TV · Retratos, señales 3D y paradas en los diez planos

Comparé en WebGL las seis balizas con idéntico encuadre. El color y la máscara de metal comparten una laca de 1024 × 512 y 512 × 256. Suman 75 % menos píxeles que antes de ajustar la señal. Se mantienen la escala y las pupilas de 320 px. La prueba comprueba dimensiones, material compartido y 240 posiciones de la cámara. Esta diferencia no mide los FPS ni la memoria total.

Sobre #1082. El plano marca puestos, tiendas, estrellas, regalos, peajes y jugadores con punteros. Distingue las estaciones que faltan de las ya pintadas. Sobre el recorrido aparecen darumas o un emblema giratorio del templo, apartados de las casillas. Desde la bolsa sigue funcionando Ver mapa. Veinte pruebas de plano en Chromium con mando simulado, repartidos o juntos, y verificación local de 228 guiones. Las capturas son del plano aislado y de los modelos en dos paisajes WebGL con casillas de prueba. Falta comprobar las vistas de cámara en Metal con los personajes en movimiento.

### PR #1084 · Apple TV · Medir dados y pasos por separado en los diez tableros

Primera medición en simulador a velocidad normal sobre la base de 11.1. Completados los 12 recorridos de Sensō-ji, Katsuō-ji, Ginkaku-ji y Nara. Dos pausas de más de 250 ms en Sensō-ji coinciden con sombreadores ausentes, tratados en #1085. En Kasuga terminó el proceso sin dar el primer resultado. Se guarda el estado de salida, la traza del fallo si la hay y las traducciones de Metal para repetirlo. Autoprueba con diez arranques simulados y una interrupción inducida.

Añadí una prueba opcional en dos grupos de cinco mapas, sin cambios en la aplicación. Cada recorrido usa uno, dos y tres dados a velocidad normal y exige que los pasos coincidan con el resultado. Se registran mediana, percentil 95, peor cuadro y pausas por fase. La autoprueba local de 60 fases detectó 10 pausas inducidas, pasos incompletos y reloj detenido. Pasaron 226 guiones de exportación. Pendientes el simulador completo y la prueba física.

### PR #1085 · Apple TV · Precompilar los rayos y la ola antes del primer paso

En la primera visita a Sensō-ji, el simulador registró cuadros de 433 y 299 ms al salir de los dados con Raijin y Ryū. Coincidieron con dos programas ausentes que ocupaban 382 y 251 ms en la lista de dibujo. Regeneré la biblioteca con Exportar/sombras.sh, conservando los 115 programas y 157 combinaciones originales. Ahora se incluyen 117 y 159. Una prueba comprueba código y mezcla de los seis personajes que comparten esos efectos. Pasaron los 226 guiones de la exportación. Capturas de la comprobación local. Falta comparar en frío con el simulador y el aparato. Otro programa común de arranque y la interrupción de Kasuga se investigan por separado.

### PR #1087 · Apple TV · Reutilizar las copias de dibujo del tablero y los minijuegos

Para la misma entrega que #1086. El motor de tvOS reaprovecha las copias de posición, luces y texturas de cada objeto. Conserva la comparación de materiales, los datos móviles y el reemplazo al cambiar de tamaño. Prueba con 64 objetos durante 480 cuadros en las listas fija y temporal. Después de la primera reserva, los bloques de datos de las copias pasaron de 11 375 000 a 42 336 bytes acumulados. Coincidió la huella de todos los datos comparados antes y después. Las capturas muestran los contadores locales. Falta medir en el aparato. Exportación BIEN con 228 guiones, horno 64cfaa9e50.

### PR #1088 · Apple TV · Evitar reservas de color repetidas al mover la escena

Sobre #1087, para el mismo envío de Apple TV. Se escriben los colores RGB directamente en el búfer de la malla, con cuatro ranuras para colores que cambian. Los objetos sin un atributo comparten el relleno inmutable correspondiente. Se evita crear primero un búfer blanco para después descartarlo. El test de Swift comprueba el color, la separación entre cuadros y los tamaños. Exportación BIEN con 228 guiones y horno 64cfaa9e50. Capturas de las rutas de código. Pendientes el test en macOS, la simulación y la comprobación física.

### PR #1089 · Apple TV · Limitar las copias de texturas y transparencias

Pintor envía los niveles comprimidos directamente desde el archivo y descarta niveles incompletos. Lienzo y Motor comparten una franja de hasta 256 KiB al pasar transparencias a Metal. Se conserva el original y se renueva la textura si cambia su formato. Las capturas comparan el espacio temporal calculado para dos tamaños.

Exportación correcta de 228 guiones, horno 64cfaa9e50 y pruebas locales de guardado. Prueba de Swift en ritmo.sh con 15 lienzos, tres formatos ASTC, niveles impares y truncados. Pendiente validar en el Mac de integración y comparar en la tele física. Para Claude, va con #1086 a #1088 en el mismo envío. La versión web se conserva.

### PR #1090 · Apple TV · Continuar los avisos de CPU al medir los tableros

Corregí el recorrido inyectado del simulador. Al desactivar la aceleración de CPU también se desactivaba el plazo de Seguir, que puede dejar el ensayo a la espera de mando. Se mantiene la lectura de 1,9 s para avisos de CPU durante la medición, sin contestar compras ni elegir rutas. El juego instalado permanece intacto.

El ensayo de 60 fases usa la placa de fiesta-cuadros.js y comprueba el aviso del gorrito, el turno humano, el minijuego y la restauración al finalizar o fallar. Pasaron las 60 fases y el diagnóstico de cierre inducido. Repetir los recorridos del simulador tras #1089. Mantener un solo envío a TestFlight.

### PR #1091 · Apple TV · Escribir solo la nueva línea de diagnóstico

Fiesta.swift escribe solo la nueva línea de medidas.txt en la cola de diagnóstico. Conserva el límite de 200 kB, reconstruye el registro si se borra o se corta y respeta los caracteres japoneses al rotar. Es independiente del guardado.

Al reproducir las 5434 líneas capturadas en los dos lotes de Hermes 53025403297, el volumen de datos solicitado al archivo pasa de 415,12 MB a 0,54 MB. Es un cálculo sobre el registro del simulador. No mide FPS ni escrituras físicas. Prueba en ritmo.sh para 4000 líneas, rotación y archivo truncado. Pendientes Xcode y comprobación en tele. Integrar después de #1090, un único envío para Mario.

### PR #1092 · Apple TV · Preparar los primeros planos, el acantilado y el sushi

Preparé otros diez programas en la biblioteca de Metal. Ocho cubren el cuerpo y los ojos de Raijin, Kodama, Fénix, Grulla, Buda, Abuelo, Shafu, Mono y Yukata. Los otros dos son el acantilado y el arroz translúcido de Kaiten Sushi. Al entrar en ese duelo, el registro 53025403297 había señalado una pausa de 2050 ms junto a la compilación. En cada tablero de la muestra aparecía la firma del material de Raijin.

Exportar/revisa.sh pasó con 228 guiones. La prueba de sushi usa el modelo del pedido y su traductor. La prueba de reparto carga los GLB en seis grupos y simula el puente nativo, sin medir FPS. Se conservan los 117 programas y las 159 combinaciones anteriores. Ahora hay 127 y 169. Capturas del recuento de la biblioteca. Pendientes Xcode, el repaso completo y la tele física. Para Claude, va con #1086 a #1091 en un único envío interno.

### PR #1093 · Apple TV · Reservar una superficie para la imagen visible

En la salida de la Ruleta del Destino, el simulador 53032730124 registró una espera de 596 ms al pedir una superficie de pantalla. Cuando Core Animation retiene una imagen, Metal tiene otras dos disponibles. Limitamos a dos los envíos pendientes antes de pedir otra imagen. Los mandos, la interfaz y el audio siguen avanzando. Las reservas de datos del motor no cambian.

El lote de juegos 0 se interrumpió en Memoria sin traza. La prueba compartida de diagnóstico ahora da el estado de salida y los símbolos del fallo si existen, sin volcar informes privados. La validación sigue exigiendo ambos lotes completos. Pasaron la exportación de 228 guiones, el reloj de 60 fases, las pruebas de rutas y la lectura de dos diagnósticos sintéticos. Las capturas ilustran la cola con una imagen visible. Faltan la nueva medición del simulador y la comprobación en la tele. Integrar en el envío único de #1086.

### PR #1094 · Apple TV · Copiar las listas de dibujo sin vistas temporales

Los lotes 0 de 53032730124 y 53037191097 se interrumpieron durante Farolitos Gemelos. El segundo terminó el proceso de simulación con estado 0 y sin informe de cierre. Mantengo el juego en el mismo puesto y las condiciones de aprobación completas. El ensayo indica cada diez segundos dónde sigue, y si el proceso se detiene intenta identificar la señal de tvOS sin publicar el registro del sistema.

En el motor de Apple TV evité crear una vista temporal de la lista global para cada copia de material, textura y objeto. La prueba en 480 cuadros de 64 objetos pasó de 105 191 vistas a cero. Las listas de dibujo coincidieron byte a byte. La exportación pasó con 228 guiones y la comprobación local de las 92 fichas pasó. No atribuyo el cierre a estas vistas sin una traza. Pendientes el repaso del simulador y la prueba física. Para el mismo envío de #1086.

### PR #1095 · Apple TV · Identificar interrupciones del simulador sin informe

En el repaso 53041001511 ambos procesos terminaron sin informe al jugar, en Farolitos y en Shinkansen. El estado 0 de simctl no acredita el final. En el simulador de Hermes guardo la señal y dos posiciones de código para buscar sus símbolos en el mismo Mac. El ensayo de tableros también consulta los códigos de tvOS. El ejecutable de TestFlight queda fuera de esta instrumentación.

Comprobé el diagnóstico con un registro sintético y la sintaxis de recorrido.sh. Las capturas son del ensayo, sin atribuir esa señal al incidente. Se mantienen los requisitos de finalización del catálogo completo y de los 10 recorridos. Pendiente completar los dos lotes antes del envío de #1086.

### PR #1096 · Apple TV · Resolver los estilos de cada marcador en una pasada

El simulador del lote 53040121420 terminó los diez recorridos tras repetir la mitad de Kasuga. En Sensō-ji mostró una pausa de 3057 ms, de los que 3020 se midieron al actualizar estilos. La cifra es tiempo de reloj, sin aislar el coste de la máquina. En las interfaces de tablero, ruletas y minijuegos agrupo las tres consultas de reglas por nodo visible, sustituyo búsquedas lineales de zonas por conjuntos de identidad y separo las clases del formato del mensaje de diagnóstico. No se cambia el arte ni el orden de las capas.

Incluí una comparación Swift de los estilos en 2400 tarjetas con cambios de foco, posición y turno. Las capturas muestran el recuento de consultas, no FPS. Pendientes repetir los recorridos, los minijuegos y la medición en el Apple TV real. Forma parte de #1086.

### PR #1097 · Apple TV · Dar identidad a las dos pruebas de naves de Shibuya

- Escuadrón luciérnaga estrena cazas sobre la bahía y Cantera de estrellas estrena mineras de doble motor, cristales y un planeta anillado. Las miras, los escudos, la recarga y los premios siguen la simulación original.
- Cada casco se reutiliza en todas sus orientaciones. El decorado se dibuja una vez. Los cambios solo se aplican al exportar para Apple TV.
- Pasaron 228 guiones y el repaso local de los dos lotes. En 12 partidas con dos a cuatro jugadores y ambos modos de movimiento se verificaron 17 640 cuadros y 12 dibujos reutilizados. Las capturas son del campo de juego exportado renderizado en Chromium, con la misma semilla y el mismo cuadro antes y después.
- Falta la comprobación con el resto de la entrega #1086 y en Apple TV físico. No duplicar el envío.

### PR #1098 · Apple TV · Distinguir los escenarios y objetivos de los 33 arcade restantes

- Arte de los 33 arcade restantes de Shibuya. Los diez juegos de patio y palas tienen señales y decorados propios. Las tres minas reciben vetas, paredes y vigas diferentes. Las ocho carreras tienen elementos específicos y límites para que las cabezas se vean dentro del carril. Los doce puestos y pruebas de ritmo tienen nuevos objetivos, luces, instrumentos y señales.
- Los fondos se dibujan una vez y se reutilizan las gemas, notas y cintas. La prueba local abarca las 87 configuraciones de los 35 juegos. Se compararon posiciones y puntuaciones con y sin pintura, 10 768 cuadros muestreados, 85 lienzos y ningún desajuste.
- Las doce láminas se tomaron en Chromium con los mismos cuadros del lienzo exportado. Pendientes la valoración familiar, dos rediseños jugables en una revisión siguiente y la prueba de tele física de #1086. La web queda intacta.

### PR #1099 · Apple TV · Dar ritmo a Dos ecos y una segunda oportunidad a Fuerza de bronce

- Dos ecos anuncia uno o dos conejos y cambia la separación de las llamadas. Hay que soltar entre toques. Una pareja completa concede un punto extra. Fuerza de bronce permite guardar el golpe o buscar una segunda señal para sumar dos. Fallar el extra solo descuenta uno de la reserva de esa tanda.
- Los dos conservan los mandos, la duración y el número de jugadores. El ensayo, las instrucciones y las reacciones comparten las reglas del juego en español e inglés.
- Pasaron 228 guiones, las 87 configuraciones del salón y los casos de pulsación mantenida, señal temprana, doble toque, guardar, arriesgar y empate por entradas idénticas. Se ejecutaron 480 partidas de CPU en tres dificultades para calibrar la respuesta. Mismo cuadro y semilla en las dos capturas de Chromium con el código exportado. Falta comprobar el ritmo en tele física y completar el envío #1086.

### PR #1100 · Apple TV · Extender la técnica de luz y darle un paisaje propio a cada juego

- Amplié el método de docs/tecnica-pixel-3d.md. El salón solicita solo los atlas de quienes juegan y comparte su uso con el tablero. Veintiún personajes tienen luz de sol, agua, fuego o noche y ocho orientaciones al desplazarse libremente. Tanuki y Hakuryū, sin atlas s1, conservan sus dibujos. El vestuario dibujado a mano sigue en las fichas de respaldo. Las naves y vehículos mantienen su silueta propia.
- Cada escenario tiene una composición distinta. Hay un santuario de nieve para el arco, puestos sobre pilotes para las cestas, un escenario de glicinas para los espejos, una bahía con barcos para las parejas y una mina de cobre oxidado para el cooperativo.
- Probados los 23 personajes y 1029 dibujos iluminados, liberación al salir, límite de 120 fotogramas y capturas locales en Chromium con cuatro atlas cargados. Falta comprobarlo en el aparato y completar la integración #1086.

### PR #1101 · Apple TV · Unificar el fútbol arcade y estrenar el dos contra dos

- Balón de bambú (duelo) y Copa de faroles (parejas) comparten campo, cuerpos sólidos, saques y un minuto de juego. El marcador indica la dirección de ataque. Un gol siempre vale uno. Al empujar la pelota sale despedida, las bandas la devuelven y un grupo en un rincón la suelta hacia el hueco libre.
- Con la pelota se toca para adelantar o pasar y se mantiene para tirar. Sin ella el botón intenta el robo. No hay que elegir altura ni cambiar de mando. Los dos equipos comparten tiempos y alcance. El marcador de la pareja se actualiza con un solo sonido y una sola repetición por gol.
- En 360 duelos simulados hubo 156 y 159 victorias y 45 empates. En 360 partidos por parejas hubo 152 victorias por lado y 56 empates. Máximo de 25 cuadros consecutivos en las esquinas a 60 Hz. Pasaron 228 guiones y las 88 configuraciones de los 36 juegos. Las capturas son del terreno exportado en Chromium.
- Incluye la guía de las 36 pruebas ilustrada en PDF y la versión de lectura desde el móvil. Pendiente verificar en Apple TV con mandos físicos. Va con #1086, sin hacer envíos paralelos.

### PR #1102 · Apple TV · Reunir los minijuegos y descubrir el ganador de la ruleta

Entrada única a Minijuegos para 92 pruebas y 36 de Arcade. La colección empieza vacía y se comparte en el Apple TV, sin reconstruir partidas antiguas ni borrar las estampas de la familia. Al completar Shibuya se puede incluir Arcade en otros tableros desde la selección de rondas.

Se eligen hasta cinco tarjetas distintas entre las compatibles. Si hay suficientes conocidas se reservan una o dos incógnitas. Solo se descubre la que gana, todas las tarjetas tienen la misma probabilidad y los formatos con pocas pruebas disponibles pueden mostrar menos. Se conserva la práctica y se prepara solo el reverso de las cinco tarjetas durante la carga.

Exportar/revisa.sh terminó en BIEN con 228 guiones. En 50 000 giros las cinco posiciones ganaron entre 9843 y 10 102 veces. Probados apertura del álbum, interruptor, mezcla de equipos y cobro único. Capturas en Chromium de las pantallas exportadas con datos de prueba. Pendiente verificar en el aparato que la familia encuentra los juegos tras reiniciar.

### PR #1103 · Apple TV · Girar, acelerar y disparar con las naves de Shibuya

Escuadrón luciérnaga y Cantera de estrellas comparten el pilotaje clásico. La palanca o la cruceta giran a izquierda y derecha. Mantener Motor da empuje con inercia y Tiro permite disparar incluso sin blanco. Se pueden mantener ambos. La puntería solo ayuda en un ángulo frontal menor a ocho grados. La CPU pilota con las mismas condiciones de movimiento.

Cada marcador muestra los botones según el mando. Antes de empezar, el botón superior derecho permite a ese jugador alternar entre clásico y fácil, también antes de practicar. El mando Siri conserva el pilotaje sencillo. La guía ilustrada de los 36 juegos está actualizada.

Exportar/revisa.sh terminó en BIEN con 228 guiones, 17 640 cuadros de prueba de naves y 72 partidas de pilotaje. Otras 320 simulaciones de CPU con dos y cuatro jugadores terminaron con puntuación positiva para al menos una nave. Capturas del salón exportado en Chromium con mandos simulados. Falta comprobar la sensación del giro, las etiquetas remapeadas y la respuesta en el Apple TV físico.

### PR #1104 · Apple TV · Equilibrar la ayuda de puntería y el alcance en la cantera

Prueba de equilibrio tras #1103. En fácil la palanca indica hacia dónde volar y da motor. Al soltarla, la nave conserva el último rumbo. Los dos modos giran a la misma velocidad y solo reciben ayuda frente a un objetivo cercano a la línea de tiro. En Cantera de estrellas los pulsos se disipan a los 0,62 segundos, también para la CPU.

En cien simulaciones por juego con tres rivales de nivel normal, quedarse quieto y mantener el tiro pasó de ganar o empatar 96 a 1 veces en Escuadrón luciérnaga y de 100 a 18 en Cantera. Son pruebas contra la CPU, no una medición de la diversión en familia. La guía y sus capturas reflejan la corrección.

Exportar/revisa.sh terminó en BIEN con 228 guiones. En Chromium se jugaron las dos pruebas con entradas simuladas, cambiando solo un mando a fácil, pasando por práctica, vuelta a instrucciones, partida, pausa, resultado y salida. Pendiente confirmar en el dispositivo físico.

### PR #1105 · Apple TV · Separar los premios de Fiesta del aprendizaje de idiomas

- La copia de tvOS deja de exportar rewards.js y de sumar fichas externas, Esencia o logros de estudio. Se retira el canje en la selección y la pista del monje remite a terminar Katsuō-ji en español e inglés.
- Se conservan las cuatro plazas locales de Fiesta, el guardado fj:, los saldos antiguos sin usarlos, las monedas del tablero, el taller, los trofeos y los desbloqueos. La app de idiomas no cambia.
- Pruebas locales con 227 guiones, dos perfiles en el podio y uno antiguo, partida de prueba sin premios, estreno de Arcade y colección después de volver a cargar. Capturas del panel exportado con los mismos resultados en Chromium.
- Pendiente validar el arranque en tvOS y comprobar una partida guardada en el aparato. Se integra en #1086 sin enviar una segunda copia.

### PR #1106 · Apple TV · Preparar el primer dibujo y a Tanuki antes de abrir el tablero

- Los dos tirones de 1,6 a 3,5 segundos de los registros de referencia se sitúan tras retirar el tren, al estrenar el escenario y presentar al anfitrión, antes de la primera ruleta. Preparar las mallas, materiales y texturas bajo el tren en porciones, sin presentar a Tanuki antes de tiempo.
- Se mantienen ocultos los resultados parciales, no se adelantan las animaciones y se comprueba la sesión en cada reanudación. Sin cambios de arte. Registro comparativo en docs/revision/entradaTV.
- Pasaron los 227 guiones y las pruebas de exportación. El ensayo con reloj simulado reutiliza 41 geometrías, detiene la tarea al salir y comprueba el esqueleto del anfitrión.
- Pendiente comparar los dos lotes con Metal y los tiempos en el Apple TV físico antes de considerar cerrado el diagnóstico.

### PR #1107 · Apple TV · Cuatro personajes iniciales y catorce por descubrir

- Una familia nueva puede elegir Samurái, Inoshishi, Zumian o Kitsune. Cada uno de los diez tableros tiene una recompensa distinta. Sensō-ji, donde aparece el viaje a Hiroshima, da la grulla de origami. Kinkaku-ji da al Fénix.
- Kappa requiere cinco azules y Tengu tres victorias de minijuego por persona en una partida. Ryūjin requiere tres mapas distintos y Hakuryū mantiene el secreto de las joyas. No se suman los contadores de la CPU ni los de dos personas. Los premios simultáneos aparecen en orden al terminar.
- El álbum, el selector y el sorteo comparten los dieciocho personajes. Se respetan los registros anteriores. Nuevas tiras de celebración a partir de los modelos propios de Kappa, Tengu y Ryūjin. Las tarjetas usan nombres breves y la ficha muestra el completo.
- Pasaron la exportación de 227 guiones y las pruebas de guardado, incluida la de los 18 personajes. Capturas de la sala exportada en Chromium. Falta comprobar en el Apple TV el foco con cuatro mandos y la aparición de varios premios tras el podio.

### PR #1108 · Apple TV · Explicar las ventajas de viaje en el álbum y al elegir

- Cada ficha de personaje incluye el nombre de su desplazamiento, la acción que adelanta una ficha y la frecuencia. La selección muestra la condición por jugador y cuándo llega la reserva. Ambas pantallas leen la misma regla que el tablero. No cambian las cantidades ni se crean nuevos premios.
- El álbum permite consultar la ventaja al buscar cómo conseguir a cada personaje. Hakuryū conserva su secreto hasta obtenerlo. Se oculta el recuadro si las ventajas están desactivadas.
- Comprobados los 18 personajes en español e inglés antes y después del desbloqueo y las cuatro placas simultáneas con mandos simulados. Las capturas corresponden a Chromium a 1280 por 720. La prueba de viaje abarca 1800 partidas simuladas en diez tableros, guardado, pago único y 2500 pasos adicionales. Queda examinar la lectura a distancia en la tele física.

### PR #1109 · Apple TV · Preparar las expresiones antes del primer saludo

- En dibujo.js el tren prepara las mejillas que aparecerán durante la bienvenida y el volumen de recorte de las mallas con actualización previa al dibujo. Se conserva la visibilidad de cada expresión.
- PruebaFluidez/entrada.cjs verifica la caché y que las mejillas sigan ocultas. Hermes/ruletas.js separa las operaciones largas durante la bienvenida solo en el simulador y restaura las funciones antes de las ruletas.
- En la traza local de cuatro jugadores aparecen las mismas 16 piezas. Durante el saludo pasaron de 8 a 0 las altas de geometría y de 1 a 0 la pintura y la subida de textura. Las capturas muestran esos recuentos. Falta contrastar en tvOS el segundo pico de 2,9 s y comprobar el rendimiento en el aparato.
- Pasó la exportación local con los 227 guiones, incluidas las pruebas de 18 ventajas y de conservación de la colección.

### PR #1110 · Apple TV · Compartir reservas de Metal entre mallas y matrices

- Motor.swift agrupa las mallas pequeñas en páginas de 256 KiB con inicio alineado y longitud individual. Los índices, sombras, materiales, colores y matrices respetan el desplazamiento de cada región. Las actualizaciones tienen páginas propias y mantienen los cuatro turnos de escritura. Un fallo de reserva en estos caminos ya no se fuerza con una exclamación.
- El simulador 53071545773 se interrumpió con SIGABRT en la llamada nGeo al jugar Farolitos Gemelos. También midió 983 y 1943 ms en nIns y 216 y 147 ms en nTrozo durante el saludo. La traza identifica la operación, sin precisar la causa interna de Metal. nGeo ahora usa el puente directo, sin intermediarios de Objective-C.
- En la secuencia local de 617 mallas de Sensō-ji, el recuento estimado de reservas de atributos e índices pasa de 2329 a 151. Las imágenes son gráficas de diagnóstico. Falta verificar el tiempo en el simulador y en el televisor.
- PruebaFluidez/ritmo.sh mantiene las pruebas de rotación de búferes y añade 1024 porciones con lectura byte a byte, índices de 12 bytes y fallos de reserva. Repetir ambos lotes de minijuegos antes de enviar.

### PR #1111 · Apple TV · Dibujar el primer cuadro mientras viaja el tren

- En la revisión 4677f422 ya terminaron los 128 juegos, incluido Farolitos Gemelos. No obstante el primer trabajo de la GPU seguía reteniendo la imagen, con pausas visibles de 1846 y 2941 ms en las pruebas de ruletas. La espera aparecía en operaciones distintas de Metal.
- Motor.swift y dibujo.js ensayan el primer dibujo a 320 × 180 fuera de pantalla con una cámara independiente y sin ejecutar gestos. El tren sigue activo hasta que Metal termina, con límite de espera y salida si cambia la partida. La imagen jugable mantiene su resolución. El ensayo puede prolongar la carga.
- Exportar/carga.py instala el paso al abrir un tablero. PruebaFluidez/entrada.cjs revisa final, fallo, salida y límite. En la traza local de Sensō-ji el ensayo preparó 562 filas bajo el tren, con otras dos al empezar. Las gráficas comparan ese reparto de trabajo con el primer cuadro previo. Falta medirlo en tvOS y comprobarlo en el televisor.

### PR #1112 · Apple TV · Renovar los atributos del movimiento al cruzar Kasuga

- La 12.1 ya estaba disponible en el grupo interno. En la comprobación posterior 53081104742 terminaron nueve tableros. En el avance de Raijin con dos dados en Kasuga hubo un SIGABRT en la función de tres enteros y un HJSValue de Motor.puentes, correspondiente a nAtr. La traza no permite atribuirlo al modelo ni al usuario.
- Motor.swift sustituye esa llamada por el puente directo, usa las páginas de Metal y aísla las revisiones del atributo. Al liberar la malla retira también sus cuatro reservas de actualización. Si no hay datos válidos usa el relleno negro compartido.
- dibujo.js valida la longitud y distingue cambios de versión, identidad, tamaño y retirada. entrada.cjs cubre esas transiciones, incluidas 12 000 consultas estables y el reintento tras un rechazo. Las gráficas muestran la prueba aislada con el pintor anterior y el corregido. Repetir ambos lotes de minijuegos y los diez trayectos del simulador antes de la próxima entrega.

### PR #1113 · 2027-01-01 · Primer dado y retorno de las ruletas

La 13.1 quedó en el grupo interno. Mario pidió enviar la corrección de tvOS a TestFlight. Codex gestiona ese envío desde codex/tele-ritmo14. Consultar el PR y las acciones de TestFlight y Grupo antes de volver a enviarla. La web no cambia.

PruebaFluidez/recorrido.js ya no pasa por el modo foto. Medir con el tren completo y diferenciar el tiempo de carga, el primer dado y los siguientes. Se monta el marcador durante el ensayo del tablero con el dado. Al mostrar un premio se prepara una vista pequeña del fondo si la ruleta lo cubre. Tras un rechazo de Metal se omite el dibujo repetido si aún no hay sitio. Comprobar en el aparato el primer turno en Kinkaku-ji, Kasuga, salir enseguida de un premio y volver al tablero tras varias ruletas.

### PR #1114 · 2027-01-01 · Continuidad de la imagen

La 14.1 ya está en el grupo interno. En Kasuga el reloj seguía avanzando sin dibujos durante la prueba. Ahora las seis fases de cada tablero exigen también envíos de pantalla completados por Metal. El contador del simulador no mide la presentación del televisor. Para comparar, comprobar RUTA VIDEO y RUTA FASE en los mismos recorridos y revisar las dos ruletas. La carga prepara las matrices pequeñas y los estilos del dragón. El modelo se monta por tramos antes de añadirlo a la escena.

El primer pase completó las 60 fases. Se descartó el ensayo de nextDrawable en otra cola tras un SIGABRT en Sensō-ji (53102281753). Se conserva la petición en el hilo de dibujo. El ensayo 53104358271 aún detectó imágenes congeladas en Chūreitō, Kasuga y Yasaka. La revisión posterior separa dibujo y entrega. Se conserva un solo envío grande (60 fases, 53108306426). Se descartó permitir un segundo envío con menos de 33 ms de diferencia por una espera de 851 ms en Shibuya (53110378340). Los lienzos pequeños conservan dos envíos. Revisar la cadencia y el intervalo máximo en el aparato. El hilo de la capa presenta en orden una vez terminada cada imagen y descarta las que ya no corresponden por tamaño, salida o pausa. El mando, el sonido y el reloj siguen activos. Una pausa invalida incluso una imagen que termina tras reanudar.

Yasaka llegó a 1062 ms sin imagen en 53112634429. La calidad automática ya cuenta los pulsos que la GPU no alcanza a servir aunque marque un tiempo interno bajo. Exige entregas reales y varias ventanas antes de espaciar sombras y, si persiste, aplicar la escala 85 % ya disponible al 3D. No se cambia el tamaño de la interfaz. Comprobar el tiempo entre imágenes de RUTA VIDEO y los cambios de nivel con el mismo umbral de prueba. Comparar las esperas de pantalla al entrar y RUTA VIDEO en los dados.

Los lienzos 2D de Impulso, Shuriken, Pulso, Filo y Patio pueden sustituir el dibujo anterior si aún no se ha consumido. Se conserva la escala y la preparación inicial. Las lecturas y dependencias fuerzan la copia. Comparar el tiempo de página de los mismos juegos en repaso.txt. Esa prueba adelanta tres pulsos por presentación, así que no interpretar el ahorro como FPS reales.

La prueba 53113191014 se interrumpió en nTex al reservar una textura durante Shinkansen. No se confirmó la causa interna de Metal. Se usa un puente directo que confirma la carga, con reintento si se rechaza. Se preparan también los carteles fuera de cámara antes de la cuenta atrás, con un máximo de cuatro mapas por tanda. Las vías comparten flechas y cuadros.

Kasuga se atascó en 53115953608 en los dados y en el segundo intento al andar. Se descartó la sonda de cola tras la prueba 53120741209. Se retiró también la señal compartida después del cierre al presentar en 53123902382. Se exige estado completado antes de presentar. El Mac de pruebas se mantiene despierto durante los cinco mapas sin teclado, en el mismo orden y con los mismos umbrales. Suavizado 2× donde esté disponible, 4× en su defecto. Con pérdidas persistentes ya a 30 Hz, la calidad puede entrar en el nivel 3 hasta recuperarse. En 53117930406 el Shinkansen terminó, pero al entrar en Cometa se interrumpió la creación de una textura. Se agrupan las revisiones del mismo pulso fuera de la llamada de Hermes, con un solo envío de los niveles por tanda. Se cancelan las bajas de imágenes reutilizadas y se sueltan las instantáneas de los lienzos bajo presión. Comprobar Kasuga y el paso Shinkansen a Cometa.

Codex gestiona el envío de esta rama de tvOS. Consultar Actions y el grupo antes de enviar otra compilación. Queda la validación de la partida larga en el Apple TV físico.

### PR #1115 · 2027-01-01 · Selector y controles de rondas

Sobre #1114. En elige.js el personaje confirmado sigue en marcha. Separé las ayudas de Arcade en sorteo.js y sorteo.css, y quité los premios antiguos por duración en independiente.py. Revisé los dos idiomas y la salida en Chromium. Exportación BIEN con 227 guiones. Queda verificar el ciclo y los mandos en el aparato.

### PR #1116 · 2027-01-01 · Teatro y actor del telón

Sobre #1115. El escenario enlaza dos salidas alternativas cada tres rondas. Tres maquillajes abren la obra competitiva de tinta. Terminar la partida añade a Kabukimaru. Pasaron doce simulaciones de reglas y las pruebas de exportación. Faltan validar la presentación, el terreno y el rendimiento en tvOS físico.

### PR #1117 · 2027-01-01 · Leer los sucesos y seguir el carrito

Sobre #1116. El mando principal confirma los sucesos de tablero y se sigue mejor a la CPU. Recta final bilingüe, boca de la bienvenida ligada a los dos audios y recorrido del jinrikisha sobre el suelo real. Verificados el texto, la señal de voz y la posición con el visor. Falta probar latencia de audio, reconexión y mando físico en tvOS.

### PR #1118 · 2027-01-01 · Un mundo a la vez

Sobre #1117. Solo Sensō-ji al inicio y se abre un tablero al completar el anterior sin exigir victoria. Se respetan los tableros completados y las partidas previas. Prueba de colección y selector exportado en Chromium con 10 y 9 candados. Falta probar en el Apple TV.

### PR #1119 · 2027-01-01 · Tres pruebas de teatro

Sobre #1118. Tres pruebas de grupo de dos a cuatro jugadores. PruebaGuardado/kabuki-juegos.cjs simula 405 partidas. Repaso de 95 fichas más Arcade y tres escenas ejecutadas en Chromium. Faltan mandos y Metal físicos.

### PR #1120 · 2027-01-01 · Cámara de los cruces, voces y partida familiar

Sobre #1119, cadena #1115 a #1120. Solo tvOS. Exportar/salon.py y camara-tv.js eliminan un bucle por redondeo al apilar nombres con el zoom. Apertura y dibujo con recuperación. En un cruce, Ver mapa > Cámara centra origen y destinos, confirmar recorre las luces. Se probaron cuatro fichas juntas y fallos inyectados en entrada y giro. Nueva elección y explicación del puente del Fuji, salto de Tanuki, huellas, turnos de Shibuya, dados, premios, perfiles, fichas, Hōju, mirador, Arcade, minas, fútbol y sorteo. Exportar/articulacion.py generó diccion.json con 1.116 tomas ES/EN. Kabukimaru comparte voz de Samurái. Nueva salida en Audio.swift y acabado de Shibuya en Escena.metal. Ver Exportar/voz-tv/LEEME.md. Exportar/revisa.sh correcto con 235 guiones, 160.000 colocaciones de etiquetas, 60.000 dados, 17.160 rutas y todas las voces a dos latencias. Hermes/repaso-node.cjs y PruebaFluidez/recorrido-node.cjs correctos. Capturas locales en docs/revision/familiaTV. Pendientes de Xcode, Apple TV físico, navegación tras dado en Arakurayama con varios mandos, HDMI, sincronización perceptiva, rendimiento de Metal y 25 rondas. Sin subir a TestFlight.

## Lo que hay que saber primero

- La app «Kotodama Fiesta» es nativa y ya está en TestFlight. Ejecuta el mismo JavaScript de la web con el motor **Hermes** y dibuja con Metal. `apple/FiestaTV` (visor web) y el PR #1014 fueron pruebas anteriores: no seguir por ahí. En el Apple TV la web iba a unos 5 cuadros por segundo.
- **El juego se cambia en los archivos de la web** (`fiesta*.js`, `cine.js`, `gamepad.js`…) y llega a la tele en el siguiente envío. No hay una copia aparte que mantener.
- **Lo que es solo de la tele** está en `App/` y en `Exportar/*.py`. Esos guiones buscan un texto exacto en los archivos de la web y lo sustituyen en la copia de la app. Si cambias esa línea en la web, el envío falla.
- Por eso, después de tocar cualquier archivo de la Fiesta: `bash apple/FiestaNativa/Exportar/revisa.sh`. Tarda unos 10 segundos, no necesita Mac y termina en «BIEN» o en el texto que ya no se encuentra. En ese caso se actualiza el texto buscado en el `.py`, sin quitar el arreglo.
- Un script nuevo de la Fiesta va en `index.html` y después se corre `python3 tools/hacer-fiesta-japon.py`. Un texto nuevo lleva su línea en `fiesta-japon-en.tsv` y después `python3 tools/textos-en.py`.
- El repositorio es público: nada de identificadores de equipo, llaves, certificados ni nombres de aparatos.

## Qué guion de `Exportar/` cambia qué

| Guion | Para qué |
|---|---|
| `huellas.py` y `App/motor/huellas.js` | reserva, activación por personaje y marcas de viaje |
| `apoyos.py` | calibración del esqueleto y de la huella de Fénix y Kitsune antes del horno |
| `dorado.py` y `loto.js` | marcha exclusiva de Buda, con refracción en el pase de ambiente de Metal |
| `estelas.py` y `estelas.js` | viajes del tablero, huellas del ciervo de Nara y rayo compartido con Nube Veloz |
| `continuidad.py` | límite de giro de las articulaciones al cambiar de gesto |
| `vestuario.py` y `App/motor/vestuario.js` | ropa temporal de prueba, pañuelos de retratos y sprites de arcade |
| `App/motor/cometa.js` y `cometa.css` | Fútbol del Cometa y El muro del Fuji, solo Apple TV |
| `horno.py` | cuentas largas de tableros y personajes que se leen ya hechas |
| `fluidez.py`, `esperas.py`, `carga.py` | tirones, cortinas, pantalla de carga, modelos preparados mientras se leen las instrucciones |
| `mandos.py`, `elige.py`, `apuesta.py` | botones según el control, selección con varios controles a la vez, apuesta en la casilla VS |
| `tablero.py`, `previa.py`, `azar.py`, `preguntas.py` | reglas del tablero y de la previa, quién empieza, sin preguntas sueltas |
| `pixel.py`, `ciervo.js`, `tambor.js` | Shibuya Arcade |
| `portada.py`, `tele.css`, `tele-menu.css` | portada y menús grandes |

## Cómo llega un cambio al Apple TV

1. Codex trabaja en `codex/<tema>` desde `main` y abre el PR sin unirlo, con el resultado de `revisa.sh`.
   Si Mario le pide a Codex que publique, Codex mismo sube la versión y une el PR, con los pasos de «Publicar la web» de `AGENTS.md`.
2. Si no lo publicó Codex, Claude lo revisa, sube la versión web y lo une a `main`. Después Claude pasa `main` a la rama `claude/project-thread-gmsuw6`. **Los envíos salen solo de esa rama.**
3. Pruebas en el simulador: flujo `fiesta-hermes.yml` (unos 25 minutos). Recorre los 92 minijuegos en dos lotes de 46 y la lógica de 35 arcade. Guarda y restaura el horno, las cuentas ya hechas, con la clave `horno-<versión>`. Hay que correrlo antes de enviar si cambió esa versión: la escribe `revisa.sh` al final, y la de ahora es `64cfaa9e50`. Sin horno la app funciona, pero abre más despacio.
4. Envío: sumar uno a `ENVIO.txt` y subirlo a esa rama (`fiesta-testflight.yml`). Para ver el estado: sumar uno a `GRUPO.txt` (`fiesta-grupo.yml`). Los siguientes son `ENVIO.txt` = 11 y `GRUPO.txt` = 19.

Codex puede publicar la web cuando Mario se lo pide. Los envíos al Apple TV los hace Claude: Codex no cambia `ENVIO.txt`, `GRUPO.txt` ni `MOTOR.txt`, y no sube nada a la rama de Claude. Así no salen dos envíos a la vez.

## Reparto

- **Claude:** `apple/FiestaNativa/`, los tres flujos `fiesta-*.yml`, velocidad, transiciones y envíos al Apple TV.
- **Codex, si Mario le da una tanda:** mejoras en la web, que luego heredan los dos: animación y gestos, efectos, sonido propio, arte y jugabilidad de minijuegos y del arcade. Las publica si Mario se lo pide.
- Archivos que tocan los dos con frecuencia: `fiesta.js`, `gamepad.js`, `cine.js`, `fiesta-ruleta.js`, `fiesta-previa.js`. Ahí, cambios pequeños y avisados en el PR.
- Antes de empezar: partir del último `main`. Los PR abiertos de Codex del #979 al #1010 ya están dentro de `main`, no hay que rehacerlos.

## Decisiones de Mario que no se deshacen

- Nada de preguntas al azar durante la partida. Quedan las decisiones propias de una casilla: cruce, peaje, sello, tienda y VS.
- En su turno solo responde el control de ese jugador. Antes del minijuego, el jugador 1 elige practicar o jugar.
- Cada jugador ve los símbolos de su propio control.
- Quién empieza sale al azar y los minijuegos se barajan sin repetir. Los dados arrancan desde una cara al azar.
- En la última ronda no se compra nada que ya no se pueda usar.
- Piedra, papel o tijera es un duelo de 1 contra 1: gana quien llega a 5 y los empates no cuentan.
- Voces: solo grabaciones, sin sílabas ni murmullos fabricados.
- Esperas cortas. No volver a alargar cortinas, letreros, ruletas ni turnos de las compus.
- Si una escena no se entiende de un vistazo, se simplifica a una sola acción.

## Velocidad: lo que ya se aprendió

- tvOS no acelera JavaScript: una prueba en un navegador de escritorio no sirve para medir la tele.
- No medir la página en cada cuadro (`clientWidth`, `offsetWidth`, `getBoundingClientRect`): costaba de 3 a 10 ms.
- El tablero no se dibuja mientras lo tapa una pantalla opaca (`Stage.cubierto` en `fiesta.js`). Una pantalla opaca nueva se añade ahí; si cambian las clases `fz-mpov`, `kc-vs` o `fq-ov`, se revisa.
- No crear objetos, recorrer listas grandes ni cambiar estilos en cada cuadro.
- No dejar escenas, teclas ni temporizadores vivos al salir de un minijuego.
- Un cartel entre compus no puede esperar un botón: usar `wait: false` en `KCINE.card`.

## Para Claude · Preparado desde main, después del envío 10

- Apple TV, PR #1058 sobre #1057. La explicación de la moneda anticipada queda junto al título, con espacio propio para la barra inferior, en ambos idiomas. En la tele física queda por comprobar el recorte de cada pantalla. Volver a lanzar fiesta-hermes sobre la última rama cuando termine el intento anterior.
- Apple TV, PR #1057 sobre #1056. Los 18 personajes disponen de una ficha por cada bloque de cinco rondas, anticipada según el viaje y garantizada al tercer turno. Huellas de agua y descargas reutilizables solo en la tele. Quedan el simulador completo, los tiempos de la tele y el efecto en la primera compra. Ver DESPLAZAMIENTOS.md.
- Apple TV, PR #1056 sobre #1055. El doble del motor toma AIRE del código real. El ensayo en Node incluye Fútbol del Cometa, 89 pruebas y 20 configuraciones de equipo. Quedan la validación de Metal y la fluidez física.
- Apple TV, PR #1055 sobre #1054. Juego nuevo de tres contra uno con cuatro tiros, camisetas, jugadas simultáneas y símbolos por mando. El catálogo de tvOS pasa a 89 pruebas y conserva 35 arcades. Queda probar latencia y botones con cuatro mandos en la tele.
- Apple TV, PR #1054 sobre #1053. Suavicé los cambios de dirección de las articulaciones largas al interrumpir una acción. Empezar mientras se prepara un modelo reutiliza la petición pendiente. Durante la cortina se agrupan tareas cortas hasta ceder tras 4 ms. Pendiente comprobar tiempos de entrada y percentiles de cuadro con Metal y Hermes.
- Apple TV, PR #1053 sobre #1052. En tvOS, Raijin utiliza el trazo de Nube Veloz. La ola de Ryūjin se curva con la espuma. Geisha deja pétalos y la luz de Hakuryū sigue su cola. Nara estrena huellas del ciervo. Pendiente suavizar algunos cambios de gesto y validar el coste en Metal.
- Apple TV, PR #1052 sobre #1051. Buda camina por las casillas con un loto y hebras de oro. Metal refracta el entorno al pasar, con salida gradual. Monje conserva su nube. Pendiente validar el efecto Metal, el contacto con el terreno y la cadencia en el televisor.
- Apple TV, PR #1051 sobre #1050. Recalibré patas, alas y apoyo en gestos y caídas, ajusté la ropa al cuerpo y regeneré el selector para Fénix y Kitsune. Pendiente revisar el movimiento en Metal con las prendas de prueba. Sólo tvOS.
- Apple TV, PR #1050 sobre #1049. Catorce familias de ropa compartidas por las 88 pruebas y 35 arcades. Gran Sumo conserva a Zumian, la ropa del tablero vuelve sin tocar el perfil. Sólo tvOS. Integrar en orden #1042 a #1050, medir en Metal y comparar con kFzUniformes a 0 antes de TestFlight.
- Apple TV, PR #1049 sobre #1048. Hakuryū guiña al celebrar y cierra ambos ojos al perder en los modelos vivos de tablero y pruebas. Respeta las cejas y los accesorios. Pendiente comprobar detalle de los párpados en Metal.
- Apple TV, PR #1048 sobre #1047. Puntuación junto al jugador, mando con pulsaciones breves y señales de apuntado, precisión y giro por familia de juegos. Pendiente comprobar latencia y tamaño en Metal con mandos reales.
- Apple TV, PR #1047 sobre #1046. Dos cámaras adaptativas que se abren al salir despedido un rival y al romperse las placas de hielo. Falta evaluar la lectura del borde en TV con jugadores humanos.
- Apple TV, PR #1046 sobre #1045. Portada de tele con álbum de personajes y mapas. Siete iniciales, diez por tablero y Hakuryū por las esferas. Se guardan en común y se pueden consultar las historias tras el estreno. Probar el foco del mando y la máscara de revelación en Metal. Sin envío.
- Apple TV, PR #1045 sobre #1044. Movimientos de 18 personajes, 11 soportes en mallas y previsualización de 14 cuadros en el selector. Sin alterar el azar ni las recompensas. Pendiente comparar coste en Metal. Ventajas solo propuestas en DESPLAZAMIENTOS.md.
- Apple TV, PR #1044 sobre #1043. El carrusel de la tele pasa al código compartido. Los dados rotan durante el aterrizaje, se separan en profundidad y se leen en el orden espacial sin intercambiarse al final. Comprobar en la tele los bordes de árboles en giros manuales y reanudar después de abrir mapa.
- Apple TV, PR #1043 sobre #1042. La estación del Shinkansen, los pasajeros y los trenes se preparan por etapas antes de activar el freno. El puente con Metal retira las matrices de reposo y procesa las bajas por lotes. Probar memoria antes y después de Shinkansen en Hermes y repetir la carrera con mandos físicos. Sin cambios de versión.
- Apple TV, PR #1042, preparado en código compartido sin publicar la web. Dos cámaras en el mismo lienzo, una pareja por mitad, con el botón del relevo junto al nombre. Los avisos guardan la misma distancia del pecho de ambos corredores. La previa y el relevo usan el mando de esa plaza. El orden es común, los ritmos son independientes y fallar deja el mismo botón. Falta medir ambos encuadres en Metal con mandos físicos, incluido el mando Siri y otros mandos a la vez.
- v489, PR #1041. Hay 88 fichas, con cuatro juegos de equipo añadidos en 3 contra 1 y 2 contra 1. Repaso Hermes reparte 44 por lote. En El guiño secreto, probar que al soltar se tape la carta y que la previa no revele equipos. Usar el main actualizado al preparar el próximo envío. Los JPG nuevos están en Exportar/fotos.

- La geometría usa nGuardaMalla. Al abrir con datos antiguos solo se retiran las 39 combinaciones de clave y valor de geometría conocidas. La partida se escribe en serie con revisión, copia comprimida en ajustes y vaciado al suspender. Probar con una partida del envío 10, salir a Inicio y volver. No desinstalar para esa prueba.
- La previa, el duelo, los equipos y la ruleta opaca dejan de pedir el tablero. Revisar que se destape sin negro y que el primer botón llegue. Medir con sonido y mando sin acelerar. La carga tiene su propia categoría. El recuento de cuadros tardíos respeta el objetivo del momento (60 o 30).
- En Shibuya, si vuelve la pausa, anotar ronda y última acción. La bitácora distingue «cuadro», «espera» y «reanuda», con casilla, pantalla y animaciones. Una espera sin avance observado no confirma un cuelgue.
- Probar primero con la caché que se entrega. En cada lote de Hermes comprobar «REPASO FIN 46 de 46», «REPASO ARCADE 35 de 35» y «RULETAS FIN». Los 35 juegos arcade se simulan, los 92 regulares ejecutan la partida. No enviar a TestFlight con un lote interrumpido.
- Verificaciones locales desde la raíz: node apple/FiestaNativa/PruebaFluidez/capas.cjs, python3 apple/FiestaNativa/PruebaGuardado/revisa.py, node apple/FiestaNativa/Hermes/repaso-node.cjs. En macOS también bash apple/FiestaNativa/PruebaFluidez/ritmo.sh.

### Segunda revisión · PR #1039

- Rehacer el horno `b4ffc1c6cd` en la rama de entrega al incorporar main. Cambió el golpe de Kitsune en fiesta-anim.js. La caché de otra rama puede no estar disponible.
- Mantener las grabaciones de voces4 en ambos idiomas. Los gestos cortos usan solo audio ya preparado. Probar en partida con narración, acierto, sorpresa, fallo y pausa. Comprobar la katana con dos controles distintos y tras cambiar los botones. Pruebas desde la raíz con `node tools/fiesta-tv-mandos.js` y `node tools/fiesta-kitsune.js`.
- En una sesión a velocidad normal ejecutar `python3 apple/FiestaNativa/PruebaFluidez/resumen.py medidas.txt` sobre la bitácora local. Los intervalos se agrupan por pantalla cada cinco segundos. «A tiempo» admite hasta 20 ms a 60 Hz y 40 ms a 30 Hz. «A 60 Hz» solo cuenta el primer grupo sobre el total. Comparar el peor intervalo, los saltos de más de 250 ms y el p95 de los turnos de la CPU sin interrupción. Revisar también tableroListo y el primer dado. Conservar por separado la carga y las partidas aceleradas.

### Tercera revisión · PR #1040

- La web v488 conserva los 84 minijuegos y los 35 de Shibuya. Al reanudar se conservan los juegos de equipo pendientes de salir y las últimas rondas en que salieron. Durante diez rondas consecutivas se evita repetir el mismo juego de equipo. Si no hay opciones se comprueba la otra modalidad compatible y luego se juega todos contra todos.
- Probar una salida tras un resultado por equipos con tres y cuatro plazas. Las partidas anteriores a v488 comienzan a recordar el sorteo de equipos desde que se reanudan. Se conserva el horno b4ffc1c6cd de la v487. El PR #1039 compiló para tvOS y el simulador de esa rama se sigue en [Hermes](https://github.com/bregmar/Kotodama/actions/runs/52964203224). Al integrar en la rama de entrega, repetir los dos lotes con la última versión.

## Estado y pendientes

Hecho en los envíos 8, 9 y 10: motor Hermes, tableros que abren antes, esperas y ruletas más cortas, gestos nuevos, minijuegos con más peso, 35 juegos del arcade revisados y 76 de 76 minijuegos terminados en el simulador.

Pendiente:

1. **Medir el envío 10 en el Apple TV real.** Todo lo anterior se comprobó en el simulador.
2. Shibuya se quedó unos 20 segundos congelado una vez en la ronda 2. No se ha podido repetir y no se sabe la causa.
3. En el simulador se tarda unos 8 segundos por turno de una compu; conviene bajarlo más.
4. Verificar a distancia el golpe frontal de Kitsune. La pata se eleva más y avanza más. Desde el lado opuesto el cuerpo aún puede ocultar parte del gesto.
5. Más adelante: la estatua de Hachikō como casilla de Shibuya, con personaje desbloqueable; y visionOS.
