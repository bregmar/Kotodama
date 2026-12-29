# Fiesta · Una mirada antes del choque

En la partida, dos antiguos compañeros recuerdan sus victorias. Neko se inclina y Kitsune le devuelve la sonrisa. Tras cuatro duelos entre los mismos dos personajes cambia la escena. Ambos inclinan la cabeza antes de volver a buscarse con la mirada. En el podio, el tercero ofrece las dos manos y Hakuryū saluda con la punta del hocico.

## Qué se ve en la comparación

El punto de partida es la versión 453. Las dos columnas usan los mismos modelos, cámara de ensayo o pantalla de resultados, orden de entrada y reloj controlado. Las imágenes proceden de Chromium con WebGL por software. No se registraron errores de página ni de consola en las capturas. Los tamaños reproducen los de iPad y iPhone.

| Escena | Tamaño | Antes | Después | Instante del contacto |
| --- | --- | --- | --- | --- |
| Kodama, Neko y Hakuryū | 1180 × 820 | [Antes](equipo-antes-1180.jpg) | [Después](equipo-despues-1180.jpg) | [Choque](equipo-choque-1180.jpg) |
| Kodama, Neko y Hakuryū | 390 × 844 | [Antes](equipo-antes-390.jpg) | [Después](equipo-despues-390.jpg) |  |
| Kappa, Kitsune y Neko | 1180 × 820 | [Antes](trio-antes-1180.jpg) | [Después](trio-despues-1180.jpg) | [Choque](trio-choque-1180.jpg) |
| Kappa, Kitsune y Neko | 390 × 844 | [Antes](trio-antes-390.jpg) | [Después](trio-despues-390.jpg) |  |
| Ryū y Hakuryū | 1180 × 820 | [Antes](palma-antes-1180.jpg) | [Después](palma-despues-1180.jpg) | [Choque](palma-choque-1180.jpg) |
| Ryū y Hakuryū | 390 × 844 | [Antes](palma-antes-390.jpg) | [Después](palma-despues-390.jpg) |  |
| Geisha, Samurái y Hakuryū | 1180 × 820 | [Antes](torii-antes-1180.jpg) | [Después](torii-despues-1180.jpg) |  |
| Fénix, Grulla y Tengu | 1180 × 820 | [Antes](alas-antes-1180.jpg) | [Después](alas-despues-1180.jpg) |  |
| Samurái, Raijin y Ryū | 1180 × 820 | [Antes](rojo-antes-1180.jpg) | [Después](rojo-despues-1180.jpg) |  |
| Dos victorias en equipo | 1180 × 820 | [Antes](alianza-antes-1180.jpg) | [Después](alianza-despues-1180.jpg) |  |
| Dos victorias en equipo | 390 × 844 | [Antes](alianza-antes-390.jpg) | [Después](alianza-despues-390.jpg) |  |
| Cinco duelos | 1180 × 820 | [Antes](rivalidad-antes-1180.jpg) | [Después](rivalidad-despues-1180.jpg) |  |
| Cinco duelos | 390 × 844 | [Antes](rivalidad-antes-390.jpg) | [Después](rivalidad-despues-390.jpg) |  |
| Detalle de las prendas | 1180 × 820 | [Antes](viajes-antes-1180.jpg) | [Después](viajes-despues-1180.jpg) |  |
| Detalle de las prendas | 820 × 1180 | [Antes](viajes-antes-820.jpg) | [Después](viajes-despues-820.jpg) |  |
| Detalle de las prendas | 390 × 844 | [Antes](viajes-antes-390.jpg) | [Después](viajes-despues-390.jpg) |  |

- Las seis celebraciones usan el panel de resultados de Fiesta, con ganadores prefijados. Se capturaron la toma conjunta a 620 ms y la reverencia a 995 ms. La versión anterior componía el trío y el dragón mediante tomas separadas. Ahora comparten cámara y profundidad cuando la malla aporta los puntos de contacto.
- Los diálogos y las prendas son acercamientos de estudio en `tools/fiesta-frente.html`. Se reprodujo el evento de turno con Neko como hablante, en dos historiales controlados y sin reproducir una frase grabada. Se ve el cambio de mirada a los 315 ms del desafío y la respuesta a los 495 ms entre aliados.
- En la prueba con cuatro prendas, ambas versiones usaron 11 llamadas de dibujo y 127 506 triángulos. El borde de la tela gira al andar y el cinturón mantiene el anclaje. Las dos normales de cada costura coinciden. El corte frontal de Kitsune deja fuera los dedos que comparten pesos con el torso.

## Voces

[Escuchar los gestos de partida](voz-antes.mp3) · [Escuchar los nuevos gestos](voz-despues.mp3)

Primero se escucha el perfil de español, después el de inglés. En cada bloque aparecen Neko, Zumian, Kodama y Hakuryū en ese orden. Se recogió la señal mono de 16 kHz del sintetizador de Fiesta y se añadió silencio entre las muestras. Estos MP3 solo se usan para revisar el sonido.

| Orden | Antes | Después |
| --- | --- | --- |
| 1 | Saludo | Dos victorias compartidas |
| 2 | Duelo | Desafío entre rivales frecuentes |
| 3 | Alivio | Recuperación tras una racha de derrotas |
| 4 | Aliento | Apoyo al compañero que ha perdido varias veces |

Las interjecciones son originales y sin palabras. Se conserva el banco hablado del juego. La boca y los movimientos de respuesta siguen los acentos de la señal con su latencia de salida.

## Código y pruebas

- `fiesta-resultados.js` y `fiesta-hakuryu.js` comparten las posiciones animadas de las manos y del hocico. Las figuras regresan a su matriz y pose del tablero tras dibujar. El estudio se reutiliza y mantiene el modo de movimiento reducido.
- `fiesta-zancada.js`, `caras.js` y `fiesta-oido.js` usan los encuentros anteriores de cada pareja para elegir la respuesta. Se mantienen las prioridades de voz y la pausa entre llamadas.
- `voces.js` incorpora cuatro formas de voz, con cambios en la glotis, aire y articulación. Mantiene el tope de 36 muestras en caché.
- `fiesta-ropero.js` incorpora ocho pliegues, armadura con otra caída, cordón trenzado, flor de ciruelo, ribete y pespunte. El estampado se genera una vez por diseño.

Para repetir desde la raíz se usa Node.

```sh
for prueba in parejas encuentro complices ecos diccion telar453 taller452 caracter reencuentro frente memoria-caras inflexion visita zancada
do
  node "tools/fiesta-$prueba.js" || exit 1
done
```

Las pruebas ampliadas en `tools/fiesta-parejas.js`, `tools/fiesta-encuentro.js`, `tools/fiesta-ecos.js` y `tools/fiesta-telar453.js` comprueban los contactos con geometría de prueba, los gestos entre personajes a distinta altura, la señal y las costuras. El límite de separación en las pruebas de trío y dragón es 0,009 veces la altura de referencia, incluidos cuatro instantes distintos y un fallo de dibujo simulado. Los ensayos de voz distinguen 792 combinaciones entre personajes, intenciones, idiomas y respuestas.

Se comprobó también el apoyo de los pies en 255 secuencias de premio. El desplazamiento horizontal máximo de tobillo en esa simulación fue de 0,00023 unidades para una altura de 1,4.

Quedan por revisar en equipos físicos la estabilidad de Safari, el resultado con altavoces y auriculares y la fluidez con el tablero completo. Los casos mostrados no cubren todas las combinaciones posibles de aliados, vestuario y poses.
