# Cinco secretos de Fiesta · Guía para Claude

## Qué está instalado

La entrega [#983](https://github.com/bregmar/Kotodama/pull/983) publicó la versión 3.1, caché v461, y conserva los commits de #970 a #982. Se comprobó en GitHub Pages el contenido de ocho archivos, entre ellos `index.html`, `fiesta.js`, `sw.js` y `version.json`. Los cambios del lago y de Sora ya llegaron mediante #983 aunque #979 y #980 sigan abiertos contra una rama intermedia. No volver a aplicarlos.

El [primer plan de diez secretos](../fiesta-integracion463/SECRETOS.md) documenta los cinco tableros con viajes ya disponibles. Sensō-ji lleva a Miyajima, Shibuya se convierte en arcade, Kinkaku-ji cruza el lago, el Fuji abre el circuito de Sora y Ginkaku-ji recupera el color. La tabla siguiente sustituye el apartado de propuestas de ese plan.

## Cinco aventuras nuevas, sin cambio de versión

Son escenas interactivas dibujadas en capas de dos dimensiones. Cada una se juega una sola vez por partida. El tablero 3D se conserva en memoria y deja de dibujarse mientras lo cubre la ilustración. Las otras actividades y el minijuego de cada ronda siguen en su sitio. Tanuki da una pista en la presentación.

| Tablero | Activación | Decisión |
|---|---|---|
| [Nara](../fiesta-nara464/) | Tras la tercera entrega de galletas entre todos | Montar en escarabajo o recoger rocío. El grupo vuelve a las mismas casillas. |
| [Yasaka](../fiesta-yasaka464/) | Con el segundo rugido | Usar la sombra de la última tirada o girar el teatro antes de tirar. Se hereda la disposición de las palancas. |
| [Katsuō-ji](../fiesta-katsuoji464/) | Tras el primer derrumbe de la torre | Elegir cofre, impulso o camino normal. La séptima cara despide a la aldea. |
| [Kasuga](../fiesta-kasuga464/) | Tras encender tres faroles distintos | Sumar pasos o ganar un dado. Si no cabe o ya no queda turno, recibir fichas. |
| [Zōjō-ji](../fiesta-zojoji464/) | Tras abrigar a tres jizō distintos | Entregar bufandas o aprovechar el impulso. Cada entrega se ve en la carpa de la final. |

La comprobación se hace al abrir la ronda, después de los acontecimientos del tablero. Si un umbral se consigue durante el último turno ya no hay ronda para abrir el viaje. Si quedan una o dos, se adapta la duración. Las rutas con impulso respetan los cruces y peajes y usan la misma caminata que una tirada normal. Nara guarda los objetos y la reversa para el regreso.

## Orden de revisión

Los PR se apoyan uno en otro. Revisar #984, #985, #986, #987 y después la rama `codex/fiesta-zojoji464`. Esta última contiene la serie completa. Conservar los commits si se integran en conjunto. No aplicar de nuevo las ramas individuales. La caché y la publicación siguen pendientes de la próxima entrega. La portada del RPG queda fuera.

- En `fiesta-secretos.js`, el turno y la ronda validan que la sesión siga viva. Los datos en `mec.secretos` viajan en el guardado de Fiesta. Al cerrar una escena se entrega el control al tablero y se libera el lienzo.
- Para aislar regresiones, `localStorage.kFzSecretos='0'` desactiva estos cinco viajes al iniciar una partida de prueba. Borrar sólo esa opción para volver a activarlos. No hace falta borrar el progreso.
- Pasaron los 206 guiones de la serie `tools/fiesta-*.js` en la revisión combinada, sin fallos en la ejecución final.
- Ejecutar `node tools/fiesta-secretos.js 21` y los cinco guiones `tools/fiesta-secreto-*.js`. Las 420 partidas de 25 rondas compararon 31.500 turnos con y sin 2.320 recuperaciones del estado. Se usaron dados y decisiones controlados, con las funciones de guardado y el fragmento de tirada del juego. El mayor registro adicional de viaje observado fue de 291 bytes en JSON. Esa cifra no mide memoria gráfica.
- En una prueba separada, `node tools/fiesta-maraton460.js 16` recorrió los diez tableros en 320 partidas con 800 reanudaciones. Esta simulación sustituye los gráficos, el audio y los encuentros.
- En Chromium se inspeccionaron las cinco elecciones en 320×568, 390×844, 667×375, 844×390, 1024×768, 1180×820 y 780×1040. Se verificaron entrada táctil emulada, giro del teatro con mando virtual, pausa, visibilidad al abrir el mapa y salida durante una decisión. Las comparativas de cada tablero incluyen el tablero base y el secreto activado con estados preparados.

## Prueba pendiente en dispositivos

En Safari y en la app instalada, jugar con sonido, mandos y tacto. Probar una partida de 25 rondas, mandar la app al fondo durante una elección, volver después de un minijuego y revisar la medición de estabilidad. Repetir con un invitado y el modo de ahorro. Comprobar que la entrega de premios y el avance de turno no se duplican. Las simulaciones no miden la memoria de Safari, los cierres del sistema ni la latencia de Bluetooth.
