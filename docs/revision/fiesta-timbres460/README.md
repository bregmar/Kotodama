## Fiesta · La voz de cada personaje durante la partida

[Escuchar la versión anterior](./antes.mp3) · [Escuchar la nueva mezcla](./despues.mp3) · [Escuchar las interjecciones del reparto](./jugadas.mp3)

En los dos primeros audios suenan las mismas cuatro tomas en español. Neko gana, Buda recibe un golpe, Tengu pierde y Hakuryū toma la palabra. Cierra Tanuki con la misma secuencia de sílabas de diálogo. La comparación usa la salida del juego sin música. No se normalizó el volumen de los MP3 al exportar.

El tercer audio alterna aciertos y errores de Kitsune, Komaa, Komaun, Kappa, Tengu, Raijin, Neko, Ryū, Inoshishi, Zumian, Samurái, Geisha, Grulla, Fénix, Kodama, Buda, Monje y Hakuryū. En la partida se escucha una sola de estas reacciones cada seis segundos como máximo.

### Cambios en voces.js

- El reparto elige entre las tomas del guion en español e inglés según quién lleva ventaja, quién remonta y quién acumula derrotas. El orden de sellos y monedas distingue un empate de una ventaja. Se conserva la rotación de frases.
- Cada intérprete, incluido el zorro del santuario, tiene una cadencia propia. El acento se sitúa en las vocales de cada grabación. La resonancia acompaña al habla y la mandíbula conserva el mismo reloj de salida. Se suavizan los cambios bruscos de altura y las eses.
- El nivel se ajusta por toma para que una queja corta no tape al siguiente personaje. Las pausas y la dinámica interna se conservan.
- Tanuki enlaza sus sílabas con un ataque nasal y una salida de aire. Se reutilizan las veinte vocalizaciones originales de síntesis con su nueva articulación.
- El marcador de minijuegos puede llamar a `K.VOZ.jugada(pj,acierto)`. Se usa una toma breve disponible en memoria o una de dos interjecciones originales sintetizadas por cada personaje. Se comprueba el silencio, la pausa y si hay alguien hablando. La reacción no pide archivos, no consume azar del juego y no genera una cola. El enlace con los marcadores va en la rama de reacciones.
- Se reutiliza el banco de Fiesta en `snd/voces2` y `snd/voces2-es`. No se añadieron voces externas ni se modificaron los medios del juego. El ajuste de timbre se puede apagar con `localStorage.kFzTimbre='0'`. Las voces siguen teniendo su propio interruptor.

### Pruebas

`node tools/fiesta-timbres460.js` comprueba 216 selecciones y 144 jugadas con y sin caché. Pasaron las pruebas de inflexión, dicción, encuentros y las veinte articulaciones de Tanuki.

`tools/fiesta-tomas460.html` permite oír cuatro muestras y comparar su amplitud, velocidad y nivel. Añadir `?todo&jugadas` procesa el banco en Chromium mediante Web Audio sin abrir el altavoz. La prueba usa un reloj de inicio controlado y un contexto mono de 24 kHz. Cada nivel es la raíz cuadrática media de las ventanas de 25 ms que superan el 5 % de la más intensa. Es una medida de amplitud, distinta de una valoración perceptiva.

Pendiente escuchar con la música y efectos en Safari, tanto por los altavoces de un iPhone y un iPad como con auriculares Bluetooth.

### Capturas de la prueba de audio

| Formato | Antes | Después |
|---|---|---|
| iPad horizontal | ![Antes en iPad](./antes1180.jpg) | ![Después en iPad](./despues1180.jpg) |
| iPad vertical | ![Antes en iPad vertical](./antes820.jpg) | ![Después en iPad vertical](./despues820.jpg) |
| iPhone vertical | ![Antes en iPhone](./antes390.jpg) | ![Después en iPhone](./despues390.jpg) |
