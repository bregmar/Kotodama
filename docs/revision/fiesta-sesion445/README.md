# Fiesta · Ocho frentes y cinco sorpresas

Revisión del 28 de diciembre de 2026, sobre la versión 2.39 (v443). Los enlaces de esta tabla llevan al código, las pruebas y las capturas de cada cambio. El documento acompaña a la rama de estabilidad. La comparación con un juego de consola requiere una evaluación visual y jugable de la familia.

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
| 8. Estabilidad | Este PR · Límite de 7 MiB de modelos comprimidos, precarga de seis retratos y diagnóstico voluntario. | El ensayo sobre los tamaños de los 23 archivos retuvo 6 915 960 bytes frente a 19 072 008. Mide esta caché, no la memoria total de Safari. Falta completar el protocolo físico. |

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

## Prueba física pendiente

Una vez integrados los cambios, abrir la versión de prueba con `?rendimiento=1`. El indicador se activa solo a petición. Los datos permanecen en el dispositivo. El recuento de rondas indica cuántas se observaron, no cuántas se jugaron antes de reanudar. Audio activo significa que los efectos estaban habilitados y el contexto de audio estaba en marcha. La lectura no activa el audio por su cuenta.

- [ ] Empezar en Kinkaku-ji con 25 rondas. Anotar modelo de iPad, sistema, orientación y versión. Usar un mando y un puesto táctil con sonido.
- [ ] Comprobar el contador en las rondas 1, 10, 16 y 25. El tacto debe corresponder a un contacto real y el mando a pulsaciones o movimientos detectados.
- [ ] Pausar, girar el dispositivo, desconectar el mando y continuar. Probar la ruta de carpas y reanudar un guardado. Medir una partida completa separada si se interrumpe el registro.
- [ ] Comparar la memoria de geometrías y texturas al volver al mismo tablero en rondas sucesivas. Anotar tirones, pérdidas de contexto, errores y si el juego se cierra.
- [ ] Ver el álbum y volver al menú. Guardar los CSV de rondas y minijuegos antes de cerrar el medidor, que borra el historial local. Revisar el informe anterior si Safari tuvo que recargar.
- [ ] En familia, valorar claridad, dificultad y diversión con la ficha de cada minijuego. Un final automático solo acredita que la prueba terminó.

Los intervalos de animación del navegador orientan sobre la fluidez. Para confirmar la presentación real de fotogramas y el consumo de memoria del proceso hace falta medir en el dispositivo.
