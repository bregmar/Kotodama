# Fiesta en Kotodama 3.2

Guía de los diez secretos para jugar en familia. La versión 3.2 usa la caché v462. El historial de desarrollo incluye dibujos de prueba de versiones anteriores. Las imágenes de la derecha en las cuatro comparativas de esta guía muestran la revisión 3D.

[Cinco excursiones](../fiesta-zonas465/README.md) · [Miyajima](../fiesta-isla465/README.md) · [Sora](../fiesta-nubes465/README.md) · [Los tres tableros transformados](../fiesta-sendas465/README.md)

![A la altura del rocío en Nara](../fiesta-zonas465/nara-1180-despues-1180.jpg)

## Para descubrir en familia

| Tablero | Cómo empieza | En qué fijarse |
|---|---|---|
| Parque de Nara | Entre todos, entregad galletas a los ciervos tres veces. | Saltar por las hojas da una ventaja inmediata. Recoger rocío mejora el premio de la flor final. |
| Namba Yasaka | Esperad a oír el rugido en dos rondas distintas. | Mirad el eco del dado anterior. Girar el teatro cambia cuál es el camino rápido. |
| Katsuō-ji | Esperad a que se derrumbe la torre por primera vez. | Contad los ojos que faltan para despertar a los siete darumas. |
| Kasuga | Encended tres linternas distintas. | Los faroles recogidos en el puente aumentan el valor de soltarlos en la última etapa. |
| Zōjō-ji | Poned un gorrito a tres jizō distintos. | Entregar una bufanda da impulso. Mirad las escamas que va ganando la carpa. |
| Sensō-ji | Embarcad hacia Miyajima. | Itsukushima da tres fichas. Daishō-in rebaja el precio del sello hasta cinco fichas. La salida atraviesa el torii. |
| Arakurayama Sengen | Tras la floración, buscad el portal que lleva a Sora. | Hay catorce losas. La puerta admite visitantes hasta siete rondas. Quienes ya han entrado pueden seguir. El correo permite cambiar un regalo por fichas. |
| Kinkaku-ji | Encontrad las tres carpas escondidas en las casillas azules. | Durante el reflejo se duplican los dados y el efecto de azules y rojas. Buscad abanicos de oro. |
| Ginkaku-ji | Comprad el primer sello del templo. | Elegid zonas que sigan grises para devolver el color. Buscad los lirios del jardín. |
| Shibuya | La ciudad cambia a modo Arcade durante la partida. | Buscad los pases de neón mientras el tablero está pixelado. |

Las cinco primeras excursiones se abren al empezar una ronda. Hay doce casillas y dos decisiones posibles por etapa. Si solo quedan dos rondas se acorta el recorrido. Si solo queda una, se usa la visita breve. Alcanzar el requisito durante la última ronda no añade otra ronda. Miyajima también agrupa etapas si falta tiempo.

En los tres últimos tableros, cada persona puede visitar dos paradas diferentes en rondas distintas para ganar tres fichas una vez por transformación. Se conserva el camino original y las paradas evitan los peajes y los sellos de otros jugadores.

## Comparación con las dos versiones anteriores

La medida cuenta cuántos de estos diez secretos pueden ocupar varios turnos, con suficiente tiempo para activarlos. No mide el porcentaje de partidas en que aparecen, los fotogramas por segundo ni una valoración artística.

| Versión | Secretos que pueden durar varios turnos | Cobertura | Guiones de prueba de Fiesta |
|---|---|---:|---:|
| [3.0](https://github.com/bregmar/Kotodama/pull/969) | Shibuya | 1 de 10 | 189 |
| [3.1](https://github.com/bregmar/Kotodama/pull/983) | También Kinkaku-ji, Ginkaku-ji y Sora | 4 de 10 | 200 |
| 3.2 | También Miyajima y las cinco excursiones | 10 de 10 | 215 |

## Para Claude y la próxima prueba en dispositivo

La entrega incluye en orden los PR #984 a #992. No volver a integrarlos individualmente. Las correcciones del lago y de Sora de #979 y #980 ya estaban en 3.1. La portada antigua del RPG queda fuera.

En Chromium local se instaló la versión 3.1, se actualizó a 3.2 y se esperó a que se activara el nuevo controlador antes de desconectar la red. Se recuperaron los 299 archivos JS y CSS y el documento de entrada con la versión 462. Se conservaron un dato de prueba de almacenamiento local y un recurso de prueba en la caché multimedia. Esto no valida la descarga previa de toda la biblioteca de modelos y sonidos.

Para comprobar en Safari y en la app instalada, usar una partida de prueba con sonido, mando y tacto. Anotar modelo de dispositivo, tablero y ronda.

1. Entrar en Nara, alternar orientación y salir al minijuego. Comprobar que los ciervos y la ficha vuelven sin duplicarse.
2. Reanudar con dos personas en fases distintas en Miyajima y alternar turnos entre tierra y nubes en el Fuji.
3. Guardar con una parada recogida en el reflejo. Verificar al volver que una segunda visita en la misma ronda no paga, y que en la siguiente una parada distinta paga una sola vez.
4. Completar 25 rondas con medición en el Templo de Oro y repetir en Nara. Comparar memoria, fluidez y tiempo entre el resultado de un minijuego y el tablero, especialmente en las rondas 6, 13, 16 y 25.
