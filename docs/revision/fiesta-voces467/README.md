# Cómo suena cada jugada

[Escuchar la versión 3.3](antes.wav) · [Escuchar la nueva interpretación](despues.wav)

Cuatro ejemplos a la salida del mezclador del juego, con la misma ganancia de captura. Primero Neko recupera terreno, luego Zumian encadena éxitos, Fénix se sobresalta y Hakuryū pierde su ventaja. Son interjecciones programadas, sin palabras ni grabaciones cargadas. La línea dorada sigue la apertura de la boca y la onda turquesa representa la amplitud.

| Pantalla | Antes | Después |
|---|---|---|
| Tableta | ![Antes](antes-1180.jpg) | ![Después](despues-1180.jpg) |
| Teléfono | ![Antes](antes-390.jpg) | ![Después](despues-390.jpg) |

- Ocho formas de reaccionar en las 18 voces, con distinta acentuación, resonancia y ritmo, y dos interpretaciones por idioma. Una caída tras una racha suena distinta de un tropiezo repetido.
- Una segunda selección entre las voces del propio juego cuando ya están en memoria. Conserva la voz de cada actor y prioriza no interrumpir un diálogo. Mantiene la separación de seis segundos entre exclamaciones de jugada.
- Las frases largas acentúan las sílabas del propio audio. No se añadieron grabaciones de terceros, perfiles de voz, nuevos ficheros de sonido en la aplicación ni solicitudes de red durante la acción.
- Se puede apagar el sonido desde la aplicación. La opción local `kFzTimbre` a `0` conserva las voces básicas.

## Cómo comprobarlo

Desde la raíz, ejecutar `node tools/fiesta-emociones467.js` y abrir la página local `tools/fiesta-emociones467.html` para oír las cuatro reacciones. La opción `?todo` mide 1.008 casos con el motor Web Audio del navegador. La página `tools/fiesta-tomas460.html?todo&jugadas` mide las grabaciones y las jugadas en ambos idiomas. Los WAV de revisión no se cargan al jugar.

Queda la audición en altavoz y con auriculares Bluetooth en iPhone y iPad. Los controles, la puntuación y la versión permanecen iguales.
