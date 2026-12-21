# Kotodama 2.3 · Revisión de los siete frentes sobre v407

Base d7790f3, publicada en [#479](https://github.com/bregmar/Kotodama/pull/479). Este documento acompaña los PR abiertos y no modifica la publicación.

## Para Claude

Conservar las entradas nuevas de CODEX-LOG.md de todas las ramas. El registro debe combinarse por entrada, incluso cuando dos ramas añaden texto al mismo final del archivo. No integrar las ramas auxiliares de capturas. Respetar las dependencias [#481](https://github.com/bregmar/Kotodama/pull/481) antes de [#496](https://github.com/bregmar/Kotodama/pull/496), [#482](https://github.com/bregmar/Kotodama/pull/482) antes de [#487](https://github.com/bregmar/Kotodama/pull/487) y este antes de [#499](https://github.com/bregmar/Kotodama/pull/499) y [#484](https://github.com/bregmar/Kotodama/pull/484) antes de [#491](https://github.com/bregmar/Kotodama/pull/491). Revisar especialmente fiesta.js, fiesta-look.js, fiesta-minis-vs.js, gamepad.js e index.html. Mantener tanto fiesta-oido.js como rendimiento.js en el orden de carga.

## Qué cambió y qué falta

1. **Fiesta**. [#484](https://github.com/bregmar/Kotodama/pull/484) revisa atmósfera, iluminación de nubes, ráfagas, profundidad y espuma en diez tableros. [#491](https://github.com/bregmar/Kotodama/pull/491) añade reacciones de mariposas y libélulas. [#498](https://github.com/bregmar/Kotodama/pull/498) corrige el estiramiento del portal con giro y escala uniforme. Hubo 12 926 muestras en doce combinaciones de viajeros, movimiento reducido y frecuencias. Revisar las demás transiciones y el coste del sombreado. Quedan por evaluar nubes volumétricas y reflejos más complejos en hardware real.
2. **Personajes**. [#493](https://github.com/bregmar/Kotodama/pull/493) añade textura de pelo, gestos de Neko, Kitsune, Inoshishi, Samurái, Hakuryū y Tanuki, y tres saludos en el tablero. Tanuki sigue como anfitrión. Se ensayaron 1 734 pasos por modo en la vitrina. Pendientes el duelo completo de sushi, miradas y cambios de pose de todo el reparto con mando.
3. **Minijuegos**. [#481](https://github.com/bregmar/Kotodama/pull/481) mejora el reloj y los cinco segundos finales. [#488](https://github.com/bregmar/Kotodama/pull/488) controla la demostración con pausa, repetición y media velocidad. Abrieron y cerraron 74 clips, incluidos 38 de grupo, 16 duelos, 14 individuales y seis de equipo. [#492](https://github.com/bregmar/Kotodama/pull/492) corrige apuestas y celebraciones al empatar en duelos. [#495](https://github.com/bregmar/Kotodama/pull/495) añade la repetición real de Carritos, orden de llegada dentro de cada fotograma y dorsales. [#496](https://github.com/bregmar/Kotodama/pull/496) iguala la salida de tres juegos y el ritmo de la CPU al trepar. Queda jugar íntegramente los 74 y revisar en cada uno la IA, suspense por diferencia de puntos, impacto, cámara, marcador, repetición y celebración.
4. **RPG**. [#482](https://github.com/bregmar/Kotodama/pull/482) añade fase de jefe a media vida y anticipación del objetivo. [#487](https://github.com/bregmar/Kotodama/pull/487) muestra la siguiente técnica de los 14 héroes y corrige el límite de nivel. [#490](https://github.com/bregmar/Kotodama/pull/490) corrige los halos al girar, con comprobación de una gruta y un cofre. [#497](https://github.com/bregmar/Kotodama/pull/497) añade Kamaitachi, Biwa-bokuboku y Bake-zōri a seis zonas. [#499](https://github.com/bregmar/Kotodama/pull/499) anima el primer plano de las 84 técnicas normales con tres poses y conserva los 750 ms y la opción de desactivar cinemáticas. Pendientes el equilibrio de cada jefe, las transformaciones individuales, la lectura de cada técnica y los secretos de cada mapa en ambas direcciones.
5. **Arena**. [#486](https://github.com/bregmar/Kotodama/pull/486) añade siete sellos, preparación, recuperación, esquiva y encuadre de remate. Se probaron 376 respuestas y 56 remates con dos modelos. Revisar todas las siluetas en ambos lados, especialmente alas, cuernos, colas y combates con efectos simultáneos.
6. **Sonido y controles**. [#483](https://github.com/bregmar/Kotodama/pull/483) incorpora siete superficies, acentos por tablero y cambios musicales finales. [#489](https://github.com/bregmar/Kotodama/pull/489) muestra el botón activo en Inicio y da respuesta al navegar. [#494](https://github.com/bregmar/Kotodama/pull/494) ajusta la boca a la latencia de salida disponible. Se probaron cuatro familias de mando simuladas y dos voces de Neko. Faltan todos los submenús sin tocar la pantalla, la mezcla ambiental continua y comparar el sonido en altavoces y Bluetooth con varios personajes.
7. **Rendimiento**. [#480](https://github.com/bregmar/Kotodama/pull/480) agrupa el confeti y retira efectos de la escena de origen. En el ensayo aislado pasaron de 61 a 2 llamadas de dibujo y de 84 a cero objetos caducados. [#485](https://github.com/bregmar/Kotodama/pull/485) permite descargar un CSV local. La prueba de 61 minutos simulados valida el instrumento. La sesión física de una hora sigue pendiente.

## Comparación temporal de ramas

Se combinaron los 32 archivos de ejecución de los 20 PR ([#480](https://github.com/bregmar/Kotodama/pull/480) a [#499](https://github.com/bregmar/Kotodama/pull/499)) en una copia de prueba sin conflictos de código. Los 27 archivos JavaScript pasaron node --check. No se modificaron main, sw.js ni version.json. Sin errores en consola ni en kErrs durante el arranque. Se abrió Inicio en Chromium en 1180 × 820, 820 × 1180 y 390 × 844. En los tres tamaños la carrera de cuatro pilotos con entradas controladas dio el mismo orden y 10,902 s para el ganador.

Con Neko en la casilla inicial y cámara de marcha a 900 × 580 se midieron estas llamadas de dibujo, incluidas las pasadas de posproceso. Los recuentos dependen del encuadre y no miden la duración del fotograma.

| Tablero | v407 | Propuesta |
|---|---:|---:|
| Sensō-ji | 313 | 288 |
| Kinkaku-ji | 373 | 364 |
| Yasaka | 259 | 256 |

En 120 cambios de escena con confeti y destellos, 13 controles devolvieron cinco geometrías, once texturas y seis programas gráficos. Al finalizar quedaron cero lienzos. Se usó el motor real con geometría simplificada a 192 × 128. Falta medir la memoria total en partidas completas.

## Prueba de aceptación en iPad

1. Abrir la versión integrada con `?rendimiento=1` en Safari. Con cuatro jugadores, alternar tablero, minijuegos, resultados y retorno durante 60 minutos visibles. Repetir los primeros recorridos de Sensō-ji al final para comparar la misma carga. Probar rotación, suspensión y reanudación.
2. Pulsar el indicador y elegir **Guardar CSV** antes de finalizar. Comparar la frecuencia, P95, pausas de más de 50 ms, errores y pérdidas de contexto. Comparar geometrías y texturas en la misma vista. El panel mide la cadencia del navegador. Contrastar los 60 FPS y el presupuesto de 16,67 ms con el perfilador del dispositivo.
3. Con el panel desactivado, cambiar entre controles Nintendo, Xbox, PS5 y genérico durante la partida. Recorrer menús, abrir y cerrar instrucciones, seleccionar, jugar, pausar y volver con cada mando. Revisar que los iconos coincidan al desconectar y reconectar. Repetir las llegadas empatadas y los portales con dos viajeros.
4. En RPG, alternar L1/R1 alrededor de entradas ocultas y combatir al alcanzar el 50 % de vida de un jefe. En Arena revisar el encuadre de los remates y la restauración de la pose al volver. Verificar audio y boca en ambos idiomas.
