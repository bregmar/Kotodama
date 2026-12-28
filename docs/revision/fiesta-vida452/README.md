# Fiesta · Cuando dos rivales vuelven a encontrarse

[Escuchar las voces de Neko, Zumian, Kodama y Hakuryū](gestos.mp3). Cada personaje hace cuatro intervenciones, primero reta, después se concentra, anima a otro jugador y se ríe. La muestra contiene las interjecciones que genera el juego antes de mezclar con el ambiente.

| Escena | Antes | Después |
| --- | --- | --- |
| Las manos se encuentran | [iPad horizontal](palmas-antes-1180.jpg) | [iPad horizontal](palmas-despues-1180.jpg) |
| Abrazo de Neko y Kitsune | [iPad horizontal](abrazo-antes-1180.jpg) | [iPad horizontal](abrazo-despues-1180.jpg) |
| Abrazo de Neko y Kitsune | [iPad vertical](abrazo-antes-820.jpg) | [iPad vertical](abrazo-despues-820.jpg) |
| Abrazo de Neko y Kitsune | [iPhone](abrazo-antes-390.jpg) | [iPhone](abrazo-despues-390.jpg) |
| Gesto antes de volver a los retratos | [iPad horizontal](cierre-antes-1180.jpg) | [iPad horizontal](cierre-despues-1180.jpg) |
| Neko lleva tres victorias seguidas frente a Kitsune | [iPad horizontal](rival-antes-1180.jpg) | [iPad horizontal](rival-despues-1180.jpg) |
| Mismo duelo | [iPad vertical](rival-antes-820.jpg) | [iPad vertical](rival-despues-820.jpg) |
| Mismo duelo | [iPhone](rival-antes-390.jpg) | [iPhone](rival-despues-390.jpg) |

## Comportamiento

- En `fiesta.js` y `fiesta-zancada.js` cada asiento recuerda las rachas, los encuentros entre rivales y las victorias compartidas. Las rachas llegan hasta cuatro y los contadores de pareja hasta 25. El guardado existente conserva los números sin incluir nombres ni objetos 3D. Las partidas anteriores empiezan sin historial. La memoria de los resultados no altera las reglas ni los premios.
- Un cruce cuenta cuando hay ganador en duelo o cuando primero y segundo quedan definidos sin empate en un minijuego de grupo. Después de dos cruces se buscan al esperar el turno y se responden antes del siguiente duelo. Dos triunfos en equipo permiten reconocer al compañero con una inclinación al coincidir en el tablero.
- `fiesta-anim.js`, `caras.js` y `fiesta-hakuryu.js` distinguen orgullo tras ganar y concentración tras perder, incluso en espera. Los interlocutores reaccionan en dos tiempos a una frase, con sorpresa o preocupación y después una respuesta. Se conserva la prioridad de los labios que siguen a la voz. Hakuryū expresa la intención con el arco del cuello y los bigotes.
- `fiesta-resultados.js` coordina la réplica de cada rival, la posición de las palmas, el apoyo de los hombros y la separación después de celebrar. Los modelos se acercan mediante proyección en el estudio de retratos. Los huesos solo giran. En parejas compatibles hay un abrazo lateral y un nudo de luz. Las siluetas admitidas son Neko, Kitsune, Kappa, Kodama, Komaa, Komaun, Inoshishi, Zumian, Monje y Buda. Las otras combinaciones mantienen distancia para proteger cuernos, armas, alas y colas. Hakuryū ofrece el hocico.
- `fiesta-oido.js` y `voces.js` escogen y sintetizan las interjecciones con apertura, soplo y vibrato propios para los 18 personajes. Se conserva un máximo de 36 muestras mono a 16 kHz. Las frases existentes de turno y visita tienen acentos distintos según la racha, con la misma duración. La muestra MP3 es solo de revisión y el juego funciona sin descargarla.

## Verificación

Con `python3 -m http.server 8000`, en `tools/fiesta-parejas.html` elegir «Dos aliados». En `tools/fiesta-frente.html` elegir «Neko y Kitsune tras tres duelos». Las dos páginas de ensayo aíslan la imagen. Para oír las réplicas durante el juego, hacen falta las voces activas y dos enfrentamientos previos con el mismo rival.

Las capturas de las escenas reales se hicieron en Chromium con WebGL por software, reloj y azar controlados, a 1180 × 820, 820 × 1180 y 390 × 844. La consola quedó sin errores en las dos escenas. Se revisaron diez emparejamientos que cubren los 18 personajes. Quedan por probar el sonido en altavoces del dispositivo, el rendimiento en Safari físico y el resto de combinaciones, incluidas las que lleven accesorios.

Pruebas reproducibles con Node desde la raíz del proyecto

```sh
for prueba in caracter ecos inflexion diccion mezcla parejas frente actuacion rivales complices encuentro testigo memoria-caras espera saldo zancada
do
  node "tools/fiesta-$prueba.js" || exit 1
done
```

Se comprueban 144 interjecciones distintas, los labios y la prioridad de voz, el cambio de racha, la serialización, 25 secuencias de presentación, la restauración del esqueleto, la cancelación y el movimiento reducido. Las simulaciones a 30, 60 y 120 Hz verifican la animación con varios pasos de tiempo. Falta medir la frecuencia real en el dispositivo.
