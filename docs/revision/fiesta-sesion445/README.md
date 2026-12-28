# Fiesta · Ocho frentes y cinco sorpresas

Revisión del 28 de diciembre de 2026, sobre la versión 2.39 (v443). Los enlaces de esta tabla llevan al código, las pruebas y las capturas de cada cambio. El documento acompaña a la rama de estabilidad. La comparación con un juego de consola requiere una evaluación visual y jugable de la familia.

[Ver la galería y escuchar los dos idiomas](#recorrido-en-imágenes) · [Pruebas de integración](#resultados-de-la-integración) · [Guía para el iPad](#prueba-física-pendiente)

## Para integrar

Mantener juntas las dos partes que se complementan en cada caso. El álbum solicita los relatos si están presentes. El cruce nombra el paso temporal cuando el tablero lo abre. El código conserva las alternativas sin voz, sin repetición y con movimiento reducido. Revisar la caché de los dos MP3 nuevos antes de distribuir la versión sin conexión.

| Frente | Implementación | Comprobación y siguiente prueba |
|---|---|---|
| 1. Personajes | [#824](https://github.com/bregmar/Kotodama/pull/824) · Los aliados se miran y acercan las manos. Un rival saluda y los dragones trazan fuego. | Probar dos contra dos y tres contra uno. Revisar el contacto en combinaciones de alturas distintas, en especial Hakuryū. |
| 2. Mapas vivos | [#825](https://github.com/bregmar/Kotodama/pull/825) · Luz cambiante, ceremonias y diez visitantes. | Se simularon los diez grafos durante 25 rondas. Recorrer el puente rojo a pie y en reversa en el dispositivo. |
| 3. Minijuegos | [#826](https://github.com/bregmar/Kotodama/pull/826) · Diez cambios individuales y revisión técnica de otros 64. | [Detalle y pregunta para cada título](https://github.com/bregmar/Kotodama/blob/codex/fiesta-retocar-445/docs/revision/fiesta-retocar445/README.md). La CPU terminó los 74. Falta jugar en familia. |
| 4. Cinemáticas | [#828](https://github.com/bregmar/Kotodama/pull/828) · Segunda cámara en Carritos y seguimiento de dos finalistas en las repeticiones de grupo compatibles. | La secuencia controlada dio 87 ms con ambas versiones. Probar cuatro carriles y cambio de orientación. |
| 5. Sonido | [#822](https://github.com/bregmar/Kotodama/pull/822) · Dos voces originales, cinco conversaciones por idioma y ambiente espacial. | En el álbum se verificaron tres páginas con dos frases cada una, y el corte al cerrar. Escuchar los altavoces del iPad y probar con auriculares en español e inglés. |
| 6. Jugabilidad | [#823](https://github.com/bregmar/Kotodama/pull/823) · Pasos numerados, peajes también para la CPU, ayudas limitadas, ruleta y reserva para la siguiente compra. | Gran premio básico de 8 fichas, victoria de grupo de 9. Comparar los saldos de varias partidas antes de cerrar el balance. |
| 7. Materiales | [#827](https://github.com/bregmar/Kotodama/pull/827) · Pelaje, tela, reflejos solares y sombras bajo los pies. | Las tomas de agua y personajes conservaron las mismas 9 llamadas, 9 geometrías y 13 texturas. Revisar la trama de cerca y de lejos en Safari. |
| 8. Estabilidad | [#829](https://github.com/bregmar/Kotodama/pull/829) · Límite de 7 MiB de modelos comprimidos, precarga de seis retratos y diagnóstico voluntario. | El ensayo sobre los tamaños de los 23 archivos retuvo 6 915 960 bytes frente a 19 072 008. Mide esta caché, no la memoria total de Safari. Falta completar el protocolo físico. |

## Las cinco sorpresas y dónde encontrarlas

1. **Despertar de los tableros** · [#825](https://github.com/bregmar/Kotodama/pull/825). En una partida de 25 rondas, visitar Kinkaku-ji a partir de la ronda 11. Entrar al puente rojo cuesta 6 fichas. Durante las rondas 11 a 17, las carpas abren el paso al templo, que consume una casilla sin otro peaje. El sello conserva su propio precio.
2. **Álbum familiar** · [#821](https://github.com/bregmar/Kotodama/pull/821). Al terminar, pulsar «Siguiente recuerdo». Según los sucesos de la partida aparecen la remontada, el final más ajustado y una anécdota animada de los participantes. Son escenas recreadas a partir de las reglas, sin grabar vídeo ni subir imágenes.
3. **Celebraciones compartidas** · [#824](https://github.com/bregmar/Kotodama/pull/824). Ganar en pareja o trío, repetir con un rival y después con el dragón. Los empates tienen una respuesta distinta.
4. **Gran final** · [#828](https://github.com/bregmar/Kotodama/pull/828). En Carritos, dos llegadas con hasta 150 ms de diferencia activan el contraplano. La cámara se frena y revela el margen. Al empatar al milisegundo se comparte el resultado. Se omite la repetición con movimiento reducido.
5. **Secretos japoneses** · [#825](https://github.com/bregmar/Kotodama/pull/825). Cada partida tiene dos semillas favorables de diez. En una partida de 25 rondas la visita puede aparecer en la 12 o en la 13. Guardar y reanudar conserva la visita. Para revisarlas todas sin depender del azar ejecutar `node tools/fiesta-despertar.js` y consultar la [lámina de figuras](https://github.com/bregmar/Kotodama/blob/codex/fiesta-despertar-445/docs/revision/fiesta-despertar445/visitantes.jpg).

| Tablero | Ceremonia | Visitante |
|---|---|---|
| Sensō-ji | Desfile de las linternas | Nekomata |
| Chūreitō | Primavera del Fuji | Tengu |
| Katsuo-ji | Danza de los darumas | Kasa-obake |
| Kinkaku-ji | Paso de las carpas | Ryūjin |
| Ginkaku-ji | Espejo de luna | Conejo de la luna |
| Yasaka | Baile de los abanicos | Raijū |
| Nara | Arco de glicinas | Ciervo blanco |
| Shibuya | Constelación de neón | Kitsune |
| Kasuga | Sendero de las luciérnagas | Kodama |
| Zōjō-ji | Viento de los molinillos | Hōō |

## Resultados de la integración

Se combinaron los nueve PR en una copia local. Pasaron las 84 comprobaciones de Fiesta en Node. En Chromium, la prueba de Kinkaku-ji llegó al ganador y volvió al menú sin errores de consola en dos recorridos de 25 rondas con 100 turnos cada uno.

| Recorrido | Minijuegos y duelos | Saldos de los cuatro jugadores |
|---|---|---|
| Antes del ajuste final de ruleta | 43 | 23, 27, 46 y 114 |
| Con el ajuste final | 34 | 32, 72, 23 y 63 |

En el segundo recorrido ganó Hakuryū. El medidor registró las 25 rondas con entradas simuladas de mando y tacto, y Web Audio estuvo activo en las 783 observaciones. La caché terminó con siete modelos y 5 738 312 bytes, sin descargas pendientes. Se aceleró el reloj y se desactivó el renderizado continuo durante los recorridos. Quedan por medir los FPS, el uso total de memoria y el calentamiento en un iPad físico.

### Economía de las partidas

Los dos recorridos tienen sucesos distintos. Para aislar el cambio de premios se usó `node tools/fiesta-economia.js --ruleta` con las mismas semillas para ambas reglas, 500 partidas por tablero y duración. La simulación usa cuatro jugadores equivalentes y omite duelos, habilidades y movimientos especiales.

| Rondas | Regalo medio por jugador, antes y después | Saldo medio, antes y después | Jugadores sin sello, antes y después |
|---|---|---|---|
| 10 | 3,06 a 1,89 | 30,75 a 29,94 | 18,57 % a 19,09 % |
| 15 | 4,74 a 2,94 | 36,12 a 34,94 | 4,18 % a 4,33 % |
| 25 | 7,88 a 4,88 | 42,84 a 41,17 | 0,14 % a 0,15 % |

A 25 rondas la ruleta entrega un 38 % menos de fichas de media. Aún termina con 40 fichas o más el 46,57 % de los jugadores del modelo. Antes era el 48,94 %. Conviene observar qué compras hacen las familias y si quien empieza perdiendo consigue el primer sello en partidas cortas antes de reducir más los premios.

## Prueba física pendiente

Una vez integrados los cambios, abrir la versión de prueba con `?rendimiento=1`. El indicador se activa solo a petición. Los datos permanecen en el dispositivo. El recuento de rondas indica cuántas se observaron, no cuántas se jugaron antes de reanudar. Audio activo significa que los efectos estaban habilitados y el contexto de audio estaba en marcha. La lectura no activa el audio por su cuenta.

- [ ] Empezar en Kinkaku-ji con 25 rondas. Anotar modelo de iPad, sistema, orientación y versión. Usar un mando y un puesto táctil con sonido.
- [ ] Comprobar el contador en las rondas 1, 10, 16 y 25. El tacto debe corresponder a un contacto real y el mando a pulsaciones o movimientos detectados.
- [ ] Pausar, girar el dispositivo, desconectar el mando y continuar. Probar la ruta de carpas y reanudar un guardado. Medir una partida completa separada si se interrumpe el registro.
- [ ] Comparar la memoria de geometrías y texturas al volver al mismo tablero en rondas sucesivas. Anotar tirones, pérdidas de contexto, errores y si el juego se cierra.
- [ ] Ver el álbum y volver al menú. Guardar los CSV de rondas y minijuegos antes de cerrar el medidor, que borra el historial local. Revisar el informe anterior si Safari tuvo que recargar.
- [ ] En familia, valorar claridad, dificultad y diversión con la ficha de cada minijuego. Un final automático solo acredita que la prueba terminó.

Los intervalos de animación del navegador orientan sobre la fluidez. Para confirmar la presentación real de fotogramas y el consumo de memoria del proceso hace falta medir en el dispositivo.

## Recorrido en imágenes

Las tomas proceden de Chromium en tres tamaños de pantalla. Algunas usan una escena de estudio para aislar los materiales, la luz o la interfaz. Las capturas de una partida en iPad físico se incorporarán tras la prueba familiar.

[Escuchar los cortes en español](https://raw.githubusercontent.com/bregmar/Kotodama/2fa3218423f809ef9d6b65ac0dedb3b1655d1f33/snd/relatos-v1/es.mp3) · [Escuchar los cortes en inglés](https://raw.githubusercontent.com/bregmar/Kotodama/2fa3218423f809ef9d6b65ac0dedb3b1655d1f33/snd/relatos-v1/en.mp3)

Los archivos contienen las tomas originales de ambas voces. El juego reproduce el diálogo correspondiente con el ritmo y la separación estéreo de la escena.

### Al atardecer · Kinkaku-ji

[Ver el antes](https://raw.githubusercontent.com/bregmar/Kotodama/77a4c1ebbe02e16093067978cc8ae6d1f953ca8f/docs/revision/fiesta-despertar445/carpas-antes-390.jpg) · [Abrir la captura completa](https://raw.githubusercontent.com/bregmar/Kotodama/77a4c1ebbe02e16093067978cc8ae6d1f953ca8f/docs/revision/fiesta-despertar445/carpas-despues-390.jpg) · [PR #825](https://github.com/bregmar/Kotodama/pull/825)

![Al atardecer · Kinkaku-ji](https://raw.githubusercontent.com/bregmar/Kotodama/77a4c1ebbe02e16093067978cc8ae6d1f953ca8f/docs/revision/fiesta-despertar445/carpas-despues-390.jpg)

### Victoria en pareja

[Ver el antes](https://raw.githubusercontent.com/bregmar/Kotodama/93de99614bbc9f771a73ab7638bd3842f3686067/docs/revision/fiesta-parejas445/pareja-antes-1180.jpg) · [Abrir la captura completa](https://raw.githubusercontent.com/bregmar/Kotodama/93de99614bbc9f771a73ab7638bd3842f3686067/docs/revision/fiesta-parejas445/pareja-despues-1180.jpg) · [PR #824](https://github.com/bregmar/Kotodama/pull/824)

![Victoria en pareja](https://raw.githubusercontent.com/bregmar/Kotodama/93de99614bbc9f771a73ab7638bd3842f3686067/docs/revision/fiesta-parejas445/pareja-despues-1180.jpg)

### La estrella de fuego de Hakuryū

[Ver el antes](https://raw.githubusercontent.com/bregmar/Kotodama/93de99614bbc9f771a73ab7638bd3842f3686067/docs/revision/fiesta-parejas445/dragon-antes-1180.jpg) · [Abrir la captura completa](https://raw.githubusercontent.com/bregmar/Kotodama/93de99614bbc9f771a73ab7638bd3842f3686067/docs/revision/fiesta-parejas445/dragon-despues-1180.jpg) · [PR #824](https://github.com/bregmar/Kotodama/pull/824)

![La estrella de fuego de Hakuryū](https://raw.githubusercontent.com/bregmar/Kotodama/93de99614bbc9f771a73ab7638bd3842f3686067/docs/revision/fiesta-parejas445/dragon-despues-1180.jpg)

### Foto de meta · Neko y Kitsune

[Ver el antes](https://raw.githubusercontent.com/bregmar/Kotodama/4d5a6f90b56ab8b449603fc45c73d54a9cb2bb98/docs/revision/fiesta-llegada445/meta-antes-1180.jpg) · [Abrir la captura completa](https://raw.githubusercontent.com/bregmar/Kotodama/4d5a6f90b56ab8b449603fc45c73d54a9cb2bb98/docs/revision/fiesta-llegada445/meta-despues-1180.jpg) · [PR #828](https://github.com/bregmar/Kotodama/pull/828)

![Foto de meta · Neko y Kitsune](https://raw.githubusercontent.com/bregmar/Kotodama/4d5a6f90b56ab8b449603fc45c73d54a9cb2bb98/docs/revision/fiesta-llegada445/meta-despues-1180.jpg)

### La remontada del cuarto al primer puesto

[Ver el antes](https://raw.githubusercontent.com/bregmar/Kotodama/31c11eeb4b62114775040c05a18c212b5802c53f/docs/revision/fiesta-album445/album-antes-1180.jpg) · [Abrir la captura completa](https://raw.githubusercontent.com/bregmar/Kotodama/31c11eeb4b62114775040c05a18c212b5802c53f/docs/revision/fiesta-album445/album-despues-1180.jpg) · [PR #821](https://github.com/bregmar/Kotodama/pull/821)

![La remontada del cuarto al primer puesto](https://raw.githubusercontent.com/bregmar/Kotodama/31c11eeb4b62114775040c05a18c212b5802c53f/docs/revision/fiesta-album445/album-despues-1180.jpg)

### Gran Sumo · el aviso de esquiva

[Ver el antes](https://raw.githubusercontent.com/bregmar/Kotodama/27e099cd912220a4ed37bf0f3a195fa0f972ae86/docs/revision/fiesta-retocar445/sumo-antes-1180.jpg) · [Abrir la captura completa](https://raw.githubusercontent.com/bregmar/Kotodama/27e099cd912220a4ed37bf0f3a195fa0f972ae86/docs/revision/fiesta-retocar445/sumo-despues-1180.jpg) · [PR #826](https://github.com/bregmar/Kotodama/pull/826)

![Gran Sumo · el aviso de esquiva](https://raw.githubusercontent.com/bregmar/Kotodama/27e099cd912220a4ed37bf0f3a195fa0f972ae86/docs/revision/fiesta-retocar445/sumo-despues-1180.jpg)

### Matcha · la cucharada

[Ver el antes](https://raw.githubusercontent.com/bregmar/Kotodama/27e099cd912220a4ed37bf0f3a195fa0f972ae86/docs/revision/fiesta-retocar445/matcha-antes-390.jpg) · [Abrir la captura completa](https://raw.githubusercontent.com/bregmar/Kotodama/27e099cd912220a4ed37bf0f3a195fa0f972ae86/docs/revision/fiesta-retocar445/matcha-despues-390.jpg) · [PR #826](https://github.com/bregmar/Kotodama/pull/826)

![Matcha · la cucharada](https://raw.githubusercontent.com/bregmar/Kotodama/27e099cd912220a4ed37bf0f3a195fa0f972ae86/docs/revision/fiesta-retocar445/matcha-despues-390.jpg)

### La ruleta y las fichas

[Ver el antes](https://raw.githubusercontent.com/bregmar/Kotodama/4fc41e81508952fe33a9584ea21bc5a9015ee783/docs/revision/fiesta-rumbo445/premios-antes-390.jpg) · [Abrir la captura completa](https://raw.githubusercontent.com/bregmar/Kotodama/4fc41e81508952fe33a9584ea21bc5a9015ee783/docs/revision/fiesta-rumbo445/premios-despues-390.jpg) · [PR #823](https://github.com/bregmar/Kotodama/pull/823)

![La ruleta y las fichas](https://raw.githubusercontent.com/bregmar/Kotodama/4fc41e81508952fe33a9584ea21bc5a9015ee783/docs/revision/fiesta-rumbo445/premios-despues-390.jpg)

### Estudio de materiales

[Ver el antes](https://raw.githubusercontent.com/bregmar/Kotodama/27fea5d43e2e4f1ddb2c2e40da90b758041445ef/docs/revision/fiesta-textura445/tejido-antes-1180.jpg) · [Abrir la captura completa](https://raw.githubusercontent.com/bregmar/Kotodama/27fea5d43e2e4f1ddb2c2e40da90b758041445ef/docs/revision/fiesta-textura445/tejido-despues-1180.jpg) · [PR #827](https://github.com/bregmar/Kotodama/pull/827)

![Estudio de materiales](https://raw.githubusercontent.com/bregmar/Kotodama/27fea5d43e2e4f1ddb2c2e40da90b758041445ef/docs/revision/fiesta-textura445/tejido-despues-1180.jpg)

### Estudio de las diez figuras

![Estudio de las diez figuras](https://raw.githubusercontent.com/bregmar/Kotodama/77a4c1ebbe02e16093067978cc8ae6d1f953ca8f/docs/revision/fiesta-despertar445/visitantes.jpg)
