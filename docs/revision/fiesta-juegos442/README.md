# Fiesta · Los 74 minijuegos de la versión 440

El selector incluye 38 juegos de grupo, 16 duelos, 6 de equipos y 14 premios. Se simuló una partida por cada identificador del registro activo, incluidas las variantes de nombre parecido.

**Diez juegos recibieron un cambio propio.** Otros 46 usan la corrección común de cámara y 18 conservan su funcionamiento. La corrección está disponible en 53 juegos en total, incluidos 7 de los diez. Sólo actúa si hay personajes de jugadores visibles en una toma compatible. Respeta las cámaras fijas de precisión, las divididas y los juegos que la desactivan.

Se ejecutaron **dos vueltas de CPU normal en Chromium** con la aplicación servida localmente. La base partió de `b58d52e2` a 1180 × 820 y la segunda vuelta se hizo a 390 × 844. La tabla usa los resultados de la repetición final de Agua Pura, Mikoshi, Memoria, Lluvia de Luces, Farolito Río Abajo y Lluvia de Mochis. Se repitió también Gomi en ambos tamaños para verificar la etiqueta. Se ejecutaron las reglas y la escena de cada juego hasta su resultado, con reloj simulado, sin esperas de presentación, sonido ni dibujo continuo. Se comprobaron errores, elementos de control y marcadores residuales, y se muestrearon las etiquetas tras la cuenta atrás común. En horizontal se detectaron los avisos de Gomi y Shinkansen que figuran en la tabla. En la segunda vuelta todos cerraron, sin errores ni etiquetas fuera de los límites muestreados.

Una partida no determina el equilibrio y las dos vueltas no aíslan el efecto del tamaño de pantalla. No se verificó manualmente el arte de los 74, ni se midieron FPS, latencia o consumo de GPU en un iPad. Las capturas corresponden al mismo tramo de Lluvia de Luces, con dos segundos en el reloj. Se desactivaron el posprocesado y las sombras dinámicas para ambas series de capturas.

| Lluvia de Luces | Antes | Después |
|---|---|---|
| 1180 × 820 | [Horizontal](antes-linternas-1180.jpg) | [Horizontal](despues-linternas-1180.jpg) |
| 820 × 1180 | [Vertical](antes-linternas-820.jpg) | [Vertical](despues-linternas-820.jpg) |
| 390 × 844 | [Teléfono](antes-linternas-390.jpg) | [Teléfono](despues-linternas-390.jpg) |

## Resultados por juego

Los números en los juegos de grupo y duelos son las plazas en orden de llegada. Un signo igual identifica marcas finales iguales cuando el juego las proporciona. E1 y E2 identifican al equipo ganador. En los premios aparece la fracción de recompensa devuelta, redondeada al porcentaje entero. La columna de revisión recoge el resultado de la base, la modificación específica si la hubo y pruebas manuales que conviene hacer.

## Grupo

| Juego | Base | Móvil | Cambio | Revisión |
|---|---|---|---|---|
| `g:arbol` Trepa-Daruma | 3·4·1·2 | 4·2·1·3 | Cámara | Las ramas dieron cuatro marcas distintas de altura y tiempo. Revisar a mano la lectura de la rama débil. |
| `g:bola` Bola Loca | 3·1·4·2 | 3·1·2·4 | Cámara | La expulsión de jugadores produjo cuatro marcas distintas. Verificar con niños la señal del borde. |
| `g:buda` Un, Dos, ¡Buda! | 4·3·2·1 | 1·4·3·2 | Cámara | Los avances y paradas devolvieron orden de carrera. Falta validar la ventana de reacción humana. |
| `g:caballitos` Galope Loco | 2·4·1·3 | 2·3·4·1 | Cámara | La base registró cuatro tiempos de meta. Probar alternancia y salto con mando físico. |
| `g:campana` Columpio del Gong | 4·3·1·2 | 1·2·4·3 | Cámara | El gong obtuvo 84–81 en cabeza. Probar la coincidencia entre aro y golpe con sonido. |
| `g:carritos` Turbo Carritos | 3·2·1·4 | 3·2·1·4 | Cámara | Se registraron cuatro distancias. No hay muestras del reloj común en esta carrera. |
| `g:cucharon` Agua, Mano, ¡Boca! | 2=4·1=3 | 1·2=4·3 | Cámara | La base devolvió 30–30 y 22–22. Vigilar el reconocimiento del empate en el podio completo. |
| `g:daruma` ¡Infla-ruma! | 4·2·3·1 | 2·1·4·3 | Cámara | El inflado dejó 84, 77, 76 y 70 pulsaciones en la base. Probar resistencia de pulsación infantil. |
| `g:farolhumo` Farol de Humo | 3·1·2=4 | 2=4·3·1 | Cámara | Dos jugadores terminaron juntos en 5. Falta probar en pantalla el gesto de soltar a tiempo. |
| `g:gomi` ¡A Separar la Basura! | 1=3·4·2 | 3·4·1·2 | Propio y cámara | Cinco muestras fuera del área al cambiar de etiqueta, entre ellas «Cáscara de plátano». Se recalcula la etiqueta al aparecer un objeto y se conserva la igualdad de puntos sin desempate aleatorio. |
| `g:hanabi` Cuenta Hanabi | 1=3·4·2 | 1=2=3=4 | Cámara | Dos conteos exactos de la base compartieron el primer lugar. El inicio propio no activa las muestras del reloj común. |
| `g:incienso` Humo de la Suerte | 1·3·4·2 | 3·4·1·2 | Cámara | La nube produjo un máximo de 218 y mínimo de 131. Revisar la lectura de sus bordes. |
| `g:kane` ¡Gooong! | 1=2·3·4 | 2·1=3·4 | Cámara | La coincidencia del aro dejó dos máximos iguales, 975 en la marca interna. |
| `g:kasa` ¿Dónde está Tanuki? | 2·1·4·3 | 3·1·4·2 | Cámara | La mezcla de sombreros resolvió las cuatro posiciones. No hay muestras de cuenta común. |
| `g:kendama` Kendama Hop | 2·3·1=4 | 2=4·1=3 | Cámara | Dos participantes compartieron la marca inferior. Revisar el solapamiento de la guía y la bola en vertical. |
| `g:kusudama` Kusudama Pasa-Pasa | 1·3·2·4 | 2·3·4·1 | Cámara | La mecha y los pases dieron un orden completo. La salida no incluye marcas de puntos. |
| `g:linternas` Lluvia de Luces | 3·2·1·4 | 3·2·4·1 | Propio y cámara | El reloj cortaba caídas aún fuera del alcance. Plaza lacada, guía dorada, reserva de piezas y última oleada equidistante. Capturas en los tres tamaños. |
| `g:matcha` Ceremonia del Matcha | 4·2·1·3 | 4·1·3·2 | Cámara | Calor, agua, cucharadas y batido produjeron cuatro marcas diferentes. Falta una partida táctil con un niño sin ayuda oral. |
| `g:memoria` Farolitos Gemelos | 3·1=2·4 | 2·1=4·3 | Propio y cámara | Dos toques al mismo color compartían apagados independientes. Un pulso por farol conserva el segundo destello y decae con el juego. |
| `g:nubes` Nube Veloz | 1·3·2·4 | 4·1·3·2 | Cámara | Los tres primeros terminaron separados por dos puntos, 30, 29 y 28. |
| `g:ojos` Ojito de Daruma | 4·2·3·1 | 4·2·3·1 | Cámara | El rellenado de la base fue del 45,5 al 92,5. El gesto de arrastre requiere prueba con dedo. |
| `g:omikuji` ¡Gran Suerte! | 2=3·1·4 | 2·1·3=4 | Cámara | Dos participantes compartieron el máximo de 14. Verificar a mano los contrastes entre puertas. |
| `g:onsen` Aguanta en el Onsen | 4·2·3·1 | 2·3·1·4 | Cámara | La base incluyó un cero y un 19,2. Falta probar a Hakuryu en el agua en un iPad. |
| `g:pachinko` Pachinko Neko | 3·2·4·1 | 3·1·2·4 | Cámara | El primer puesto superó al segundo 34–9. Una partida no permite atribuirlo a la suerte o a la habilidad. |
| `g:pesca` ¡Pica, Koi! | 3·2·1=4 | 1·3·2=4 | Propio y cámara | Última captura en plano corto durante la pausa existente. Un empate conserva el plano compartido y ambas capturas. |
| `g:sensu` Abanico Veloz | 2·3·1·4 | 4·3·1=2 | Cámara | Dos marcas de pliegue quedaron separadas por un punto, 55 y 54. |
| `g:shinkansen` ¡Frena el Shinkansen! | 3·1·2·4 | 2·1·3·4 | Propio y cámara | El techo usaba una constante ausente de Three. Al conservar el lado frontal por defecto se evita el aviso sin modificar la frenada. |
| `g:somen` Nagashi Sōmen | 1=3=4·2 | 1·2·3·4 | Sin cambios | La clasificación de comida dejó triple empate en 15. Probar a mano cuánto se entiende el castigo por error. |
| `g:sumo` ¡Hakkeyoi! Gran Sumo | 1=2·3·4 | 4·2·1·3 | Cámara | Hubo empate en la mayor marca interna, 106. Su inicio no activa las muestras de cuenta común. |
| `g:taiko` Don-Don Taiko | 2·3·4·1 | 3·2·1·4 | Propio y cámara | Un toque anterior a la ventana podía marcar un fallo y volver a juzgar la misma nota. Aro de aproximación, filtro de rebote, una evaluación por nota y cierre propio. |
| `g:tako` Cometa en el Viento | 1·2·3·4 | 3·4·1·2 | Cámara | La cometa tuvo cuatro puntuaciones distintas entre 222 y 260. |
| `g:taru` Salta los Barriles | 2·3·1·4 | 3·1·2·4 | Cámara | Las dos mayores marcas de los saltos necesitaron el criterio secundario. Comprobar a mano el último barril. |
| `g:temizu` Agua Pura | 1=2=3=4 | 1=4·2=3 | Propio y cámara | Las cuatro CPU lograron 9 de 9 en la base. Se amplió el error de puntería según paso y dificultad sin tocar el caudal ni la zona humana. |
| `g:toriicielo` Nube Saltarina | 2·1·3·4 | 2·1·3·4 | Cámara | La subida y bajada entre arcos produjo cuatro marcas diferentes. |
| `g:yukidaruma` Muñeco Gigante | 4·2·3·1 | 2·1·3·4 | Cámara | Los muñecos acabaron con tamaños diferentes. Validar la lectura de la nieve recogible. |
| `g:yukigassen` Yukigassen: Guerra de Nieve | 2·1=4·3 | 4·2·3·1 | Cámara | Dos jugadores igualaron 19, detrás de 22. Revisar dónde queda la mira con el pulgar encima. |
| `g:zabuton` ¡Al Cojín! | 2·3·1·4 | 1·3·2·4 | Cámara | Una sola plaza obtuvo la marca de superviviente. Las eliminaciones quedaron ordenadas. |
| `g:zen` Rastrillo Zen | 4·1·2·3 | 1·4·3·2 | Cámara | La cobertura de la base osciló entre 5 y 58. Revisar el contraste de la arena pintada. |

## Equipos

| Juego | Base | Móvil | Cambio | Revisión |
|---|---|---|---|---|
| `e:kanabo` El Gigante del Kanabō | E1 | E2 | Sin cambios | La base devolvió 2–1. No interpretar las cuentas de los dos bandos como puntos idénticos. |
| `e:kemari` Kemari en Pareja | E2 | E2 | Sin cambios | Pase por parejas. La base acabó 46–58 y el ganador coincidió con el mayor total. |
| `e:mamoru` Protege al Daruma | E2 | E2 | Sin cambios | El abanico registró 10 y 40 en la base. Los contadores son impactos y bloqueos. |
| `e:mikoshi` ¡Wasshoi! Carrera de Mikoshi | E1 | E2 | Propio | La barra podía acabar 140–140 con un ganador. El cierre ahora muestra la marca de llegada y la diferencia si ambos cruzan, o la distancia al expirar el tiempo. |
| `e:ninja` Ninjas en el Castillo | E1 | E2 | Sin cambios | La persecución de la base devolvió 1 y 2 con victoria del primer equipo. Importa que llegue un ninja. |
| `e:taue` Arrozal en Equipo | E2 | E2 | Sin cambios | La siembra terminó por una casilla de diferencia, 38–39. |

## Duelos

| Juego | Base | Móvil | Cambio | Revisión |
|---|---|---|---|---|
| `d:avion` Avioncitos de Papel | 2·1 | 1·2 | Cámara | La base cerró 7–5 tras los lanzamientos. Validar a mano la lectura del punto de caída. |
| `d:cuerda` Tira-Tira | 1·2 | 2·1 | Cámara | Tirones y adjudicación de la cinta. La base terminó 1–0. |
| `d:hane` Hane-Hane | 1·2 | 1·2 | Cámara | El peloteo se decidió por un punto, 3–2. Conviene probar el aro con dos mandos. |
| `d:hata` ¡Arriba la Roja! | 1·2 | 2·1 | Cámara | La secuencia de banderas devolvió orden sin puntuaciones adjuntas. Verificar los colores con luz exterior. |
| `d:karuta` Karuta Rayo | 2·1 | 1·2 | Cámara | La elección de cartas resolvió la base 4–1. Falta escuchar la lectura japonesa con el altavoz del iPad. |
| `d:kaze` Molinetes al Viento | 2·1 | 2·1 | Cámara | El duelo de molinetes llegó al veredicto. Falta evaluar cuánto se distingue la dirección del aire. |
| `d:kendo` ¡MEN! | 2·1 | 1·2 | Cámara | La base registró 2–0 tras el aviso de ataque. El ensayo no mide el retraso del sonido. |
| `d:koma` Trompos de Festival | 1·2 | 1·2 | Cámara | Los trompos entregaron 1–0. Su inicio propio queda fuera del muestreo posterior a la cuenta común. |
| `d:mame` ¡Fuera, Oni! | 1·2 | 1=2 | Cámara | Las ventanas de oni produjeron un 20–18. Revisar la asociación de los tres botones en un mando. |
| `d:maneki` ¡El Gato Distinto! | 2·1 | 1·2 | Cámara | La cuadrícula del dibujo único llegó a resultado. Probar con dos manos si las casillas de las esquinas quedan libres. |
| `d:mochi` Pum-Mochi | 1=2 | 1=2 | Cámara | Se alcanzó el empate 8–8. Mantener el reconocimiento de ambos jugadores. |
| `d:oni` Onigokko: ¡Las Traes! | 2·1 | 1·2 | Cámara | Cambio de perseguidor y salida del duelo sin contador persistente. Validar manualmente el relevo de máscara. |
| `d:otoshi` Martillazo | 2·1 | 1·2 | Cámara | La extracción de fichas produjo un vencedor. Comprobar la aguja con brillo de pantalla bajo. |
| `d:sushi` Kaiten Sushi | 1·2 | 1·2 | Cámara | Pedido en orden hasta el resultado. Revisar visualmente las piezas de colores parecidos. |
| `d:tronco` El Tronco del Estanque | 1·2 | 2·1 | Cámara | El recorrido bajo el viento llegó al orden final. Comprobar el retorno a neutro del mando. |
| `d:zen` Diez Segundos Zen | 1·2 | 2·1 | Cámara | Las tres metas terminaron con reloj retirado. Falta valorar el ritmo a oído. |

## Premios

| Juego | Base | Móvil | Cambio | Revisión |
|---|---|---|---|---|
| `s:bandeja` Té sin Derramar | 100 % | 95 % | Sin cambios | La CPU alcanzó el premio completo. Falta evaluar con dedos el momento de soltar. |
| `s:bonsai` Tijeras de Bonsái | 100 % | 100 % | Sin cambios | Premio completo en la poda de la base. Probar el último brote junto a los controles. |
| `s:grulla` Grulla Express | 80 % | 85 % | Sin cambios | Las flechas alcanzaron cuatro quintas partes de la recompensa de referencia. |
| `s:kakigori` Torre Helada | 100 % | 100 % | Sin cambios | La torre alcanzó el máximo de premio. Comprobar los contrastes del último bloque. |
| `s:kingyo` Pesca-Pez | 100 % | 100 % | Sin cambios | La red llegó al premio máximo. Revisar a mano el instante en que cubre al pez. |
| `s:mochimaki` ¡Lluvia de Mochis! | 53 % | 65 % | Propio | Dos caídas podían exigir cruzar cuatro flores en menos de 200 ms. Se separan las llegadas, se limitan los cambios y se indica cuántas veces pulsar. |
| `s:omikuji` Omikuji Relámpago | 86 % | 86 % | Sin cambios | La selección de cajones alcanzó seis séptimos de la escala de premio. Probar los kanji pequeños. |
| `s:shateki` Tiro de Feria | 100 % | 100 % | Sin cambios | La puntería de la base alcanzó el premio completo. Validar el cruce del blanco con mando. |
| `s:shodo` Pincel Maestro | 100 % | 100 % | Sin cambios | El trazo automatizado completó el premio. Falta probar el recorrido con dedo sobre el dibujo. |
| `s:suzu` ¡Suzu-Suzu! | 67 % | 73 % | Sin cambios | La cuerda obtuvo dos tercios de la escala. Hace falta verificar que se distinga cada golpe. |
| `s:takoyaki` Taco-Volteo | 100 % | 100 % | Sin cambios | Los giros alcanzaron el máximo de recompensa. Revisar con niños la pista del color dorado. |
| `s:temizu` Cucharón Travieso | 97 % | 100 % | Sin cambios | La base quedó cerca del máximo, 97 %. Mantener separado el resultado de la modalidad de grupo. |
| `s:toro` Farolito Río Abajo | 42 % | 75 % | Propio | Tras las rocas podían pedirse cuatro pulsaciones en 0,59 s. Ahora se pide un carril al inicio y hasta dos después. Se explican las señales de color y los doce aciertos. |
| `s:yabusame` Flecha Veloz | 46 % | 96 % | Sin cambios | La base quedó por debajo de la mitad del premio. Revisar la transición entre apuntar y soltar en mando físico. |

## Reproducción local

El primer programa usa Playwright y Chromium como la prueba de salida de Fiesta. Se pueden indicar uno o varios identificadores después de `--movil`.

```bash
python3 tools/fiesta-juegos-cpu.py
python3 tools/fiesta-juegos-cpu.py --movil
node tools/fiesta-juegos-encuadre.js
node tools/fiesta-equipos-cierre.js
node tools/fiesta-shinkansen.js
node tools/fiesta-matsuri.js
node tools/fiesta-premio-planos.js
node tools/fiesta-premios-turno.js
```

En la prueba de puntería de Agua Pura a 30 pasos por segundo se completaron los tres vertidos en verde en 2 213, 4 908 y 8 783 de cada 10 000 simulaciones según dificultad. Son resultados de CPU. En el iPad conviene comprobar en especial el aviso de parada, los toques rápidos del taiko, la última linterna y la lectura del tiempo del mikoshi.
