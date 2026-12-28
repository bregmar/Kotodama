# Fiesta · Cambios de juego por título

La revisión partió de `e5ea60ef` (v441). Se modificaron las reglas, el control o la información durante la partida en **64 juegos**. Los otros diez, que ya tenían un cambio individual en la revisión anterior, entran en las pruebas de regresión. Las reglas nuevas se aplican también a los rivales de la CPU cuando les corresponde.

## Comparativas

Se fijó el mismo instante en ambas ramas para una plaza humana sin pulsaciones y hasta tres rivales de la CPU. Las capturas de Chromium usan el renderizado de la escena en ese instante con sombras dinámicas y posprocesado desactivados. La partida puede evolucionar de manera diferente por los propios cambios.

| Juego y ventana | Antes | Después |
|---|---|---|
| Arrozal · 1180 × 820 | [Referencia](taue-antes-1180.jpg) | [Flores de recarga](taue-despues-1180.jpg) |
| Arrozal · 820 × 1180 | [Referencia](taue-antes-820.jpg) | [Flores de recarga](taue-despues-820.jpg) |
| Arrozal · 390 × 844 | [Referencia](taue-antes-390.jpg) | [Flores de recarga](taue-despues-390.jpg) |
| Pesca-Pez · 1180 × 820 | [Referencia](kingyo-antes-1180.jpg) | [Esmalte y recorrido de la red](kingyo-despues-1180.jpg) |
| Pesca-Pez · 820 × 1180 | [Referencia](kingyo-antes-820.jpg) | [Esmalte y recorrido de la red](kingyo-despues-820.jpg) |
| Pesca-Pez · 390 × 844 | [Referencia](kingyo-antes-390.jpg) | [Esmalte y recorrido de la red](kingyo-despues-390.jpg) |
| Ninjas · 1180 × 820 | [Referencia](ninja-antes-1180.jpg) | [Carriles de viento](ninja-despues-1180.jpg) |
| Ninjas · 820 × 1180 | [Referencia](ninja-antes-820.jpg) | [Carriles de viento](ninja-despues-820.jpg) |
| Ninjas · 390 × 844 | [Referencia](ninja-antes-390.jpg) | [Carriles de viento](ninja-despues-390.jpg) |

## Lectura de las tablas

Los enlaces de código abren el archivo del minijuego. Las instrucciones de pantalla se actualizan en [fiesta-como.js](../../../fiesta-como.js) y [fiesta-equipos.js](../../../fiesta-equipos.js). La columna móvil identifica el orden de las plazas para grupo y duelo. En equipos muestra los dos marcadores, que pueden medir objetivos diferentes. En premios muestra el porcentaje de la escala de recompensa, redondeado. Se indica empate cuando varias plazas comparten la mejor puntuación registrada.

## 18 juegos que quedaban pendientes

| Juego | Qué cambia | Móvil |
|---|---|---|
| `g:somen` Nagashi Sōmen · [Código](../../../fiesta-minis-somen.js) | Cuatro aciertos seguidos dan un escudo turquesa. El siguiente error consume el escudo y suma cero. Sin protección se mantienen los 2 s de aturdimiento. | 1 · 4 · 3 · 2 |
| `e:kanabo` El Gigante del Kanabō · [Código](../../../fiesta-eq-kanabo.js) | Una cruz marca el radio central del golpe, donde hay que correr. Saltar la onda exterior justo a tiempo da un impulso de escape que decae en 0,85 s. | 0–3 |
| `e:kemari` Kemari en Pareja · [Código](../../../fiesta-eq-kemari.js) | Cada cuarto pase de la racha tiene un aro dorado. Un toque perfecto en ese pase vale tres puntos. Dejar caer la pelota corta la cadena. | 48–44 |
| `e:mamoru` Protege al Daruma · [Código](../../../fiesta-eq-daruma.js) | El centro del abanico lleva una marca dorada. Un bloqueo pasivo en esa franja devuelve 0,65 s de recarga de la ráfaga. | 15–28 |
| `e:ninja` Ninjas en el Castillo · [Código](../../../fiesta-eq-ninja.js) | Dos carriles turquesa aceleran un 22 % la carrera hacia el pergamino. El lateral permite sortear la luz. Retroceder o desplazarse de lado conserva la velocidad normal. | 1–2 |
| `e:taue` Arrozal en Equipo · [Código](../../../fiesta-eq-taue.js) | Cuatro flores en espejo recargan Salpicar al doble de velocidad mientras se pisa su círculo. El botón distingue la recarga y la nueva superficie que se puede plantar. | 27–43 |
| `s:bandeja` Té sin Derramar · [Código](../../../fiesta-minis-premio.js) | Una marca de cobre anticipa 240 ms de deriva. El mando corrige más despacio al regresar al centro desde la zona segura. | 70 % |
| `s:bonsai` Tijeras de Bonsái · [Código](../../../fiesta-minis-premio.js) | Tras cortar tres brotes sin dañar flores, el siguiente brote verde recibe un aro adicional y dura 0,8 s más. | 100 % |
| `s:grulla` Grulla Express · [Código](../../../fiesta-minis-premio.js) | En los dos últimos segundos aparece una única pista del siguiente pliegue. El botón se limpia al responder o al agotarse el tiempo. | 75 % |
| `s:kakigori` Torre Helada · [Código](../../../fiesta-minis3.js) | Una franja de hielo marca el ajuste fino. Tras dos capas exactas, la siguiente se mueve al 69 % de su velocidad. | 100 % |
| `s:kingyo` Pesca-Pez · [Código](../../../fiesta-minis3.js) | Borde de cerámica con flores y ondas, cinco puntos anticipan el paso de la red y el giro se frena junto a los peces. Se mantiene el radio de captura. | 100 % |
| `s:omikuji` Omikuji Relámpago · [Código](../../../fiesta-minis-premio.js) | Cuando quedan 1,55 s se ilumina la fila del cajón. Se conserva la elección entre tres. La CPU decide antes del cierre. | 86 % |
| `s:shateki` Tiro de Feria · [Código](../../../fiesta-minis3.js) | La mira anticipa el siguiente estante. Una corona marca la zona central. Acertar ahí reduce la recarga de 300 a 180 ms. | 100 % |
| `s:shodo` Pincel Maestro · [Código](../../../fiesta-minis-premio.js) | Rojo para empezar y verde para terminar cada trazo. Una pincelada incompleta por signo se puede repetir sin borrar las anteriores ni parar el reloj. | 100 % |
| `s:suzu` ¡Suzu-Suzu! · [Código](../../../fiesta-minis-premio.js) | Acertar en el extremo del balanceo enciende el aro de ámbar. Se consume para evitar perder un toque en el siguiente fallo. | 87 % |
| `s:takoyaki` Taco-Volteo · [Código](../../../fiesta-minis3.js) | La luz espera más en una pieza dorada y acelera en las otras. El aro de la siguiente estima el punto de cocción que tendrá al llegar. | 100 % |
| `s:temizu` Cucharón Travieso · [Código](../../../fiesta-minis-premio.js) | El aro celeste anticipa la siguiente estación. Tras equivocarse, el cucharón vuelve a pasar más despacio junto al destino correcto. | 86 % |
| `s:yabusame` Flecha Veloz · [Código](../../../fiesta-solo-yabusame.js) | Verde para el centro que ya puntuaba un cuarto extra. Tras dos tablas perdidas se ralentiza más la aproximación hasta volver a acertar. | 96 % |

## 30 juegos de grupo con cambios individuales

| Juego | Qué cambia | Móvil |
|---|---|---|
| `g:arbol` Trepa-Daruma · [Código](../../../fiesta-minis.js) | Tres saltos limpios aseguran la rama. El siguiente error consume la protección, acorta el mareo y conserva la altura. | 3 · 2 · 4 · 1 |
| `g:bola` Bola Loca · [Código](../../../fiesta-minis-bola.js) | Contravirar hacia la cima mientras la bola se desliza hacia el borde aumenta el agarre. La dirección se calcula en el espacio del tablero. | 1 · 2 · 3 · 4 |
| `g:buda` Un, Dos, ¡Buda! · [Código](../../../fiesta-minis.js) | En el aviso amarillo se puede detener la carrera con una sola pulsación. El freno sigue siendo progresivo antes del aviso. | 4 · 3 · 2 · 1 |
| `g:caballitos` Galope Loco · [Código](../../../fiesta-minis2.js) | Encadenar vallas limpias añade impulso hasta la tercera y muestra la serie. Tropezar la reinicia. | 2 · 4 · 3 · 1 |
| `g:campana` Columpio del Gong · [Código](../../../fiesta-minis-gong.js) | La velocidad del péndulo depende del número de campanadas para que la misma progresión dé el mismo ritmo. El golpe perfecto indica carga doble. | 1 · 4 · 2 · 3 |
| `g:carritos` Turbo Carritos · [Código](../../../fiesta.js) | Acelerar al bajar de la rampa prepara un turbo que se libera al aterrizar. El velocímetro distingue salto, carga y salida. | 3 · 2 · 1 · 4 |
| `g:cucharon` Agua, Mano, ¡Boca! · [Código](../../../fiesta-minis5.js) | Aparece «Casi» solo al aproximarse al letrero correcto. Pasar de largo conserva la espera y la orden de verter se reserva para la zona válida. | 3 · 1 · 4 · 2 |
| `g:daruma` ¡Infla-ruma! · [Código](../../../fiesta-minis.js) | Una descarga de aire, tono ascendente e indicador de presión celebran cada diez bombeos sin falsear la cuenta. | 2 · 4 · 3 · 1 |
| `g:farolhumo` Farol de Humo · [Código](../../../fiesta-minis5.js) | La predicción de deriva avisa cuando falta poco para soltar. El veredicto distingue quedarse corto de sobrepasar la marca. | 2 · 1 · 3 · 4 |
| `g:hanabi` Cuenta Hanabi · [Código](../../../fiesta-minis-hanabi.js) | Una desviación de uno o dos fuegos indica si faltaron o sobraron. Dos errores a la misma distancia tienen el mismo valor con la misma ayuda. | Empate |
| `g:incienso` Humo de la Suerte · [Código](../../../fiesta-minis4.js) | Fuera de la nube el empujón recarga un 30 % más rápido para facilitar la vuelta. El rótulo distingue recuperar la carga y ganar puntos. | 3 · 1 · 4 · 2 |
| `g:kane` ¡Gooong! · [Código](../../../fiesta-minis4.js) | Los seis arcos del tronco se sortean una sola vez y se comparten entre calles. Se señala el instante exacto dentro de la ventana válida. | Empate |
| `g:kasa` ¿Dónde está Tanuki? · [Código](../../../fiesta-minis-grupo.js) | El cruce largo de sombreros y el último intercambio tienen más tiempo de lectura. El sombrero correcto sigue oculto. | 3 · 2 · 4 · 1 |
| `g:kendama` Kendama Hop · [Código](../../../fiesta-minis-kendama.js) | Rozar el borde hace retroceder una copa. Perder la bola por completo vuelve al principio. | 2 · 4 · 3 · 1 |
| `g:kusudama` Kusudama Pasa-Pasa · [Código](../../../fiesta-minis7.js) | Una recepción anticipada confirma la cadena en el botón y produce un destello al llegar la bola. Se respeta la reducción de movimiento. | 2 · 3 · 4 · 1 |
| `g:matcha` Ceremonia del Matcha · [Código](../../../fiesta-minis-matcha.js) | El chorro se afina y da un 50 % más de tiempo para parar en verde. La fase conserva la duración total y anticipa la entrada en la zona. | 4 · 1 · 3 · 2 |
| `g:nubes` Nube Veloz · [Código](../../../fiesta-minis-nubes.js) | Tres rayos consecutivos reducen el siguiente bloqueo de tormenta a medio segundo. Las chispas turquesa señalan que la protección está cargada. | 2 · 3 · 4 · 1 |
| `g:ojos` Ojito de Daruma · [Código](../../../fiesta-minis-ojos.js) | Al pintar con el mando se ralentiza el pincel en el contorno del iris. Desplazarlo sin pintar conserva el recorrido rápido. | 4 · 3 · 2 · 1 |
| `g:omikuji` ¡Gran Suerte! · [Código](../../../fiesta-minis5.js) | El primer acierto abre 70 ms de puntuación doble compartida. La lectura en orden de los mandos deja de decidir por sí sola quién gana el segundo punto. | 2 · 1 · 4 · 3 |
| `g:onsen` Aguanta en el Onsen · [Código](../../../fiesta-minis7.js) | Al último aviso térmico, el marcador del bañista muestra la orden de salir junto con los puntos que cobraría en ese instante. | 2 · 3 · 4 · 1 |
| `g:pachinko` Pachinko Neko · [Código](../../../fiesta-minis7.js) | La última bola pasa más despacio por el centro para afinar la suelta. El reloj sigue corriendo. | 3 · 1 · 2 · 4 |
| `g:sensu` Abanico Veloz · [Código](../../../fiesta-minis6.js) | Al doblar al revés se indica la dirección de la corrección y se reduce el bloqueo en el sexto pliegue. | 4 · 3 · 2 · 1 |
| `g:sumo` ¡Hakkeyoi! Gran Sumo · [Código](../../../fiesta-minis-sumo.js) | Volver al centro y plantar los pies recupera el agarre más rápido. Los desplazamientos rápidos y la esquiva conservan su coste. | 1 · 3 · 2 · 4 |
| `g:tako` Cometa en el Viento · [Código](../../../fiesta-minis7.js) | Tras una salida breve, el impulso de la cometa decae progresivamente. Se señala la ráfaga mantenida desde los tres segundos. | 3 · 2 · 4 · 1 |
| `g:taru` Salta los Barriles · [Código](../../../fiesta-minis-taru.js) | Tras dos saltos se permite reservar el siguiente hasta 140 ms antes de caer. La predicción de contacto incluye la gravedad. | 4 · 2 · 3 · 1 |
| `g:toriicielo` Nube Saltarina · [Código](../../../fiesta-minis-nube.js) | El centro de un torii dorado vale 4 en lugar de 3 y tiene confirmación propia. Una puerta normal mantiene su valor. | 2 · 1 · 3 · 4 |
| `g:yukidaruma` Muñeco Gigante · [Código](../../../fiesta-minis6.js) | Una fogata tiene un máximo de pérdida de 23 unidades del marcador por contacto. Conserva el riesgo sin deshacer una bola grande de golpe. | 2 · 3 · 1 · 4 |
| `g:yukigassen` Yukigassen: Guerra de Nieve · [Código](../../../fiesta-minis-somen.js) | Bloquear en los primeros 180 ms libera la recarga de lanzamiento y adelanta la siguiente defensa. La réplica tiene su propio destello. | 4 · 2 · 3 · 1 |
| `g:zabuton` ¡Al Cojín! · [Código](../../../fiesta-minis-grupo2.js) | Si pasan dos segundos sin sentarse, se indica la dirección del cojín libre más próximo. Se recalcula al ocuparlo otro jugador. | 1 · 3 · 2 · 4 |
| `g:zen` Rastrillo Zen · [Código](../../../fiesta-minis-grupo.js) | El rastrillo frena más rápido al soltar y el alcance de la punta disminuye al girar despacio, para poder pintar una esquina. | 4 · 3 · 2 · 1 |

## 16 duelos con cambios individuales

| Juego | Qué cambia | Móvil |
|---|---|---|
| `d:avion` Avioncitos de Papel · [Código](../../../fiesta-minis-vs.js) | La barra de potencia vuelve más despacio al pasar por la diana en el recorrido de bajada y avisa de esa segunda ocasión. | 1 · 2 |
| `d:cuerda` Tira-Tira · [Código](../../../fiesta-minis3.js) | El tono y el tamaño de la marca central siguen la tensión de la cuerda. El botón anuncia los últimos tres segundos. | 2 · 1 |
| `d:hane` Hane-Hane · [Código](../../../fiesta-minis-hane.js) | Cada ocho devoluciones el volante ofrece un vuelo más largo antes de volver a acelerar. Se conserva la ventana mínima de respuesta. | 1 · 2 |
| `d:hata` ¡Arriba la Roja! · [Código](../../../fiesta-minis-hata.js) | Tras un amago hay tiempo para distinguir la orden real. El mando muestra el color requerido al levantarse la bandera. | 2 · 1 |
| `d:karuta` Karuta Rayo · [Código](../../../fiesta-minis3.js) | Si a los 3,5 s todavía se busca la carta, se atenúan dos alternativas iguales para ambos jugadores. La respuesta sigue requiriendo elegir. | 2 · 1 |
| `d:kaze` Molinetes al Viento · [Código](../../../fiesta-minis-vs2.js) | Una secuencia ya avanzada conserva algo de giro al equivocarse. El bloqueo tras dos direcciones correctas baja de 700 a 420 ms. | 2 · 1 |
| `d:kendo` ¡MEN! · [Código](../../../fiesta-minis3.js) | Se indican los milisegundos de reacción. Tras un empate se repite la señal sin amago. Se sigue distinguiendo una ventaja de 1 ms. | 2 · 1 |
| `d:koma` Trompos de Festival · [Código](../../../fiesta-minis-vs.js) | El trompo que va saliendo puede frenar en el exterior si se gira en sentido contrario a la deriva. | 1 · 2 |
| `d:mame` ¡Fuera, Oni! · [Código](../../../fiesta-minis-vs.js) | Tres aciertos seguidos en los oni dan un amuleto. Una máscara blanca lo consume para reducir la pérdida de dos puntos a uno. | 1 · 2 |
| `d:maneki` ¡El Gato Distinto! · [Código](../../../fiesta-minis-vs2.js) | Las cortinas de las rondas avanzadas se abren progresivamente durante los últimos tres segundos. El reloj anuncia la apertura. | 1 · 2 |
| `d:mochi` Pum-Mochi · [Código](../../../fiesta-minis-mochi.js) | Un golpe centrado acorta la recuperación del mazo. La orden de apartarse de la mano sigue teniendo prioridad sobre el golpe extra. | Empate |
| `d:oni` Onigokko: ¡Las Traes! · [Código](../../../fiesta-minis-vs2.js) | Un recorte lateral ante el perseguidor cercano permite esquivar con un breve aumento de velocidad. Huir en línea recta conserva la velocidad normal. | 2 · 1 |
| `d:otoshi` Martillazo · [Código](../../../fiesta-minis3.js) | La aguja de la última pieza se frena dentro de la zona válida. «¡Remata!» marca la oportunidad de cerrar el duelo. | 1 · 2 |
| `d:sushi` Kaiten Sushi · [Código](../../../fiesta-minis-vs.js) | Tras colocar dos piezas, un error solo bloquea 1,4 s. El aviso de penalización usa la duración aplicada. | 1 · 2 |
| `d:tronco` El Tronco del Estanque · [Código](../../../fiesta-minis-vs.js) | Corregir la inclinación hacia la vertical entre ráfagas asienta los pies y amortigua el rebote del tronco. | 2 · 1 |
| `d:zen` Diez Segundos Zen · [Código](../../../fiesta-minis-vs2.js) | Cuando ambos detienen el reloj a 5 centésimas o menos de la meta, los dos suman. Sigue registrándose el error acumulado. | 2 · 1 |

## Otros diez títulos de control

| Juego | Móvil |
|---|---|
| `g:gomi` ¡A Separar la Basura! | 3 · 4 · 1 · 2 |
| `g:linternas` Lluvia de Luces | 3 · 2 · 1 · 4 |
| `g:memoria` Farolitos Gemelos | 4 · 2 · 1 · 3 |
| `g:pesca` ¡Pica, Koi! | 1 · 3 · 2 · 4 |
| `g:shinkansen` ¡Frena el Shinkansen! | 2 · 1 · 3 · 4 |
| `g:taiko` Don-Don Taiko | 2 · 3 · 4 · 1 |
| `g:temizu` Agua Pura | 2 · 1 · 3 · 4 |
| `e:mikoshi` ¡Wasshoi! Carrera de Mikoshi | 138–140 |
| `s:mochimaki` ¡Lluvia de Mochis! | 29 % |
| `s:toro` Farolito Río Abajo | 83 % |

## Repetir las pruebas

Se ejecutó `python3 tools/fiesta-juegos-cpu.py --movil` por grupos de identificadores en Chromium a 390 × 844. El reloj avanza en pasos de 40 ms, con el sonido y el renderizado continuo desactivados. Se comprueba que cada partida devuelva un resultado, que no se registren excepciones y que se retiren los controles. En los juegos con arranque común se miden cada seis pasos las etiquetas visibles de puntuación, reloj y premio.

**Cerraron los 74 juegos** con un resultado y sin excepciones ni controles residuales. Se repitieron Bola Loca y Nagashi Sōmen después de su ajuste final. La tabla usa su última ejecución. En 64 juegos se comprobaron 25 238 posiciones de etiquetas. Todas quedaron dentro de la pantalla con una tolerancia de dos píxeles. Los 10 juegos restantes no produjeron muestras de esa clase.

La prueba de una partida por título sirve para detectar bloqueos. Quedan por evaluar el equilibrio con familias, la latencia táctil, los mandos físicos y el rendimiento en iPad.

Para comprobar las reglas y los encuadres sin abrir un navegador se ejecutaron también estas 25 pruebas de Node.

```bash
for id in circuito duelos-limites duelos-planos duelos equipos-cierre equipos-ia equipos-turnos \
          espera grupo-justo inflexion instante juegos-encuadre matcha matsuri muestras nubes \
          premio-planos premios-turno remate remates-grupo shinkansen sumo wagasa yatai retos
do
  node "tools/fiesta-$id.js" || exit 1
done
```
