# Fiesta · Conversaciones, celebraciones de equipo y taller de viaje

Neko inicia el saludo con la mirada y mueve primero una oreja. Zumian responde con los hombros. En un diálogo, la postura se apoya en los acentos de lo que se está oyendo. La respuesta de quien escucha llega algo más tarde y cada personaje tiene su propio ritmo.

En el podio, dos personajes con manos se acercan dentro de la misma escena. El gesto se alinea con la superficie animada de las palmas en tres ejes. La profundidad de la cámara decide qué partes de los brazos quedan ocultas. La pose y la escena se restauran al terminar o al interrumpir el saludo. Hakuryū saluda con el hocico. Tanto él como los tríos conservan el encuadre individual con contacto proyectado.

Al terminar una partida, cada jugador que haya conseguido un sello recibe el tejido del tablero. Hay diez estampas nuevas. Las primeras cinco opciones del perfil, incluida la apariencia original, conservan su posición. El taller muestra cómo conseguir cada prenda y permite recorrer la colección con el mando. El manto de Hakuryū acompaña la curva del cuerpo y se oculta mientras lleva la toalla del baño.

## Comparativas

Las vistas se prepararon en la escena de prueba de Fiesta con Chromium y WebGL. Se cargaron los modelos locales y el código de la base v452 o el de esta rama. El fondo del muestrario permite comparar las siluetas. Las pantallas de resultados usan el podio del juego, una victoria por equipos simulada y un reloj controlado. Se pausó el saludo hacia los 995 ms, con una segunda captura del contacto hacia los 620 ms. El taller usa un perfil de prueba con ocho opciones disponibles en la nueva colección.

| Escena | Pantalla en píxeles CSS | v452 | Esta rama | Contacto |
|---|---|---|---|---|
| Neko y Kitsune | 1180 × 820 | [Antes](abrazo-antes-1180.jpg) | [Después](abrazo-despues-1180.jpg) | [Ver](abrazo-choque-1180.jpg) |
| Neko y Kitsune | 390 × 844 | [Antes](abrazo-antes-390.jpg) | [Después](abrazo-despues-390.jpg) |  |
| Fénix y Tengu | 1180 × 820 | [Antes](alas-antes-1180.jpg) | [Después](alas-despues-1180.jpg) | [Ver](alas-choque-1180.jpg) |
| Kappa y Zumian | 1180 × 820 | [Antes](kappa-antes-1180.jpg) | [Después](kappa-despues-1180.jpg) | [Ver](kappa-choque-1180.jpg) |
| Ryū y Hakuryū | 1180 × 820 | [Antes](palma-antes-1180.jpg) | [Después](palma-despues-1180.jpg) |  |
| Ryū y Hakuryū | 390 × 844 | [Antes](palma-antes-390.jpg) | [Después](palma-despues-390.jpg) |  |
| Kasa, sakura, daruma y carpas | 1180 × 820 | [Antes](viajes-antes-1180.jpg) | [Después](viajes-despues-1180.jpg) |  |
| Kasa, sakura, daruma y carpas | 390 × 844 | [Antes](viajes-antes-390.jpg) | [Después](viajes-despues-390.jpg) |  |
| Kasa, sakura, daruma y carpas | 820 × 1180 | [Antes](viajes-antes-820.jpg) | [Después](viajes-despues-820.jpg) |  |
| Hakuryū y Tanuki | 1180 × 820 | [Antes](vuelo-antes-1180.jpg) | [Después](vuelo-despues-1180.jpg) |  |
| Hakuryū y Tanuki | 390 × 844 | [Antes](vuelo-antes-390.jpg) | [Después](vuelo-despues-390.jpg) |  |
| Taller de Kioto | 1180 × 820 | [Antes](menu-antes-1180.jpg) | [Después](menu-despues-1180.jpg) |  |
| Taller de Kioto | 390 × 844 | [Antes](menu-antes-390.jpg) | [Después](menu-despues-390.jpg) |  |
| Taller de Kioto | 844 × 390 | [Antes](menu-antes-844.jpg) | [Después](menu-despues-844.jpg) |  |

## Voz

[Escuchar la versión de partida](voz-antes.mp3) · [Escuchar los nuevos gestos](voz-despues.mp3)

El montaje recoge las salidas del sintetizador de Fiesta. Primero se oye la configuración española, luego la inglesa. En cada bloque se escuchan Neko, Zumian, Kodama y Hakuryū, cada uno con saludo, pregunta, alivio y risa. Se muestran vocalizaciones breves. Las frases habladas usan las tomas existentes del proyecto, con inflexión y resonancia ajustadas a cada toma. No se añadieron grabaciones al juego.

## Pruebas

Ejecutar desde la raíz, con Node y, para el taller, Python, Playwright y Chromium.

```sh
for prueba in ecos diccion telar453 taller452 parejas complices encuentro inflexion visita frente
do
  node "tools/fiesta-$prueba.js" || exit 1
done
python3 tools/fiesta-taller-mando.py
```

- Se comprobaron 504 variantes sintetizadas distintas, la salida de las voces, el movimiento reducido, los acentos y las pausas a 30, 60 y 120 Hz.
- En una comprobación local adicional se decodificaron a mono a 44,1 kHz las tomas de turno, selección y victoria (primera variante de cada una, 18 voces, español e inglés). El análisis produjo energía finita y entre uno y cuatro acentos en las 108 tomas. Falta valorar la interpretación de oído.
- Las pruebas de modelos cubren 19 anatomías y las 14 prendas. Las de resultados comprueban la restauración del tablero, la interrupción de la toma y la reutilización del estudio.
- El taller se recorrió en los cuatro tamaños, saltando filas bloqueadas, llegando al último traje, equipándolo y regresando. Se usaron los métodos de navegación del juego.
- Pendientes de prueba física en Safari quedan la respuesta del mando Bluetooth, la sincronía percibida con auriculares y el rendimiento en partidas largas. Las capturas cubren las parejas indicadas. Las pruebas automáticas no sustituyen una revisión visual de todas las combinaciones.
