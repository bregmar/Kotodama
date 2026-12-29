## Fiesta · Risas, sorpresas, protestas y voces en la grada

[Escuchar antes](./antes.mp3) · [Escuchar después](./despues.mp3) · [Escuchar al reparto y al público](./reparto.mp3)

En las dos primeras muestras se oye a Neko reír, Tengu sorprenderse y Hakuryū reaccionar a una mala tirada. Siguen Kappa sin tomas en caché, una remontada, Tanuki saludando y el zorro al volver con las manos vacías. Cada versión elige su propia respuesta a las mismas situaciones. En la segunda, la protesta de Hakuryū ocupa 0,88 s frente a los 1,32 s de la frase anterior.

El tercer audio recorre a Kitsune, Komaa, Komaun, Kappa, Tengu, Raijin, Neko, Ryū, Inoshishi, Zumian, Samurái, Geisha, Grulla, Fénix, Kodama, Buda, Monje y Hakuryū. Termina con un récord y un descubrimiento. Los MP3 conservan los niveles de la prueba estéreo sin música, con pausas abreviadas entre ejemplos.

### Qué cambia

- **voces.js** selecciona 54 interjecciones por idioma entre las grabaciones del juego. La elección depende del personaje y de lo sucedido. Las malas tiradas tienen una protesta corta. En los minijuegos se alternan las respuestas y se conserva el descanso mínimo de seis segundos entre reacciones de marcador.
- Si una grabación falta o se acaba de oír, la síntesis usa la respiración y el ritmo del personaje. Komaun ríe con la boca cerrada, Kappa corta la primera sílaba y el monje deja un espacio entre las suyas. Los labios siguen el reloj del sonido. Tanuki distingue preguntas de exclamaciones y cede volumen al narrador. El zorro tiene más respuestas para sus escapadas.
- **fiesta-oido.js** separa la sorpresa de una aparición, la duda previa al aplauso de una remontada y las dos filas que celebran un récord. El álbum puede pedirlas con `G.FZ_OIDO.ovacion(motivo, intensidad)`, usando `especial`, `remontada` o `record`. El canal agrupa avisos repetidos, comparte las palmas de los premios y baja el volumen durante los diálogos.
- Las dos muestras de coro se generan una sola vez por contexto y suman 102,5 KiB de PCM. La segunda fila aprovecha una voz si ya está cargada. No pide descargas al marcar puntos. Con las voces apagadas permanecen las palmas y el aire. El ambiente se puede desactivar con `localStorage.kFzAmbiente='0'`.

### Comparación de sonido y apertura de boca

Capturas del banco de audio en Chromium. La línea dorada sigue la apertura de boca, salvo en la fila del público, donde representa el canal derecho.

| Tamaño simulado | Antes | Después |
|---|---|---|
| iPad horizontal | [1180 × 820](./antes1180.jpg) | [1180 × 820](./despues1180.jpg) |
| iPad vertical | [820 × 1180](./antes820.jpg) | [820 × 1180](./despues820.jpg) |
| iPhone | [390 × 844](./antes390.jpg) | [390 × 844](./despues390.jpg) |

### Verificación

- Desde la raíz, `python3 -m http.server` y `tools/fiesta-risas461.html?todo`. Las 216 combinaciones de 18 personajes, tres emociones, dos idiomas y dos estados de caché produjeron audio y movimiento de labios. El pico digital máximo fue 0,508 sobre 1. La duración máxima fue de 1,13 s con grabación y 0,53 s con síntesis. Sin errores de consola en el banco.
- `node tools/fiesta-risas461.js` comprueba además 288 jugadas, los dos órdenes entre el récord y el premio, silencio, pausa, retirada del tablero y 25 series de tres ovaciones sin crear más muestras. Se actualizó `tools/fiesta-respuesta.js` para las cinco fuentes de una remontada.
- También pasaron las pruebas de voz, interpretación, sincronía y ambiente en `tools/fiesta-{timbres460,ecos,interpretes457,inflexion,diccion,grada,respuesta,rivales,partitura456,encuentro}.js`.

Queda contrastar la mezcla con la música y la latencia Bluetooth en Safari físico durante una partida prolongada. Las 25 series de audio son un ensayo aislado.
