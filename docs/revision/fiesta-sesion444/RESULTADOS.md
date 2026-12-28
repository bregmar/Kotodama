# Fiesta · Prueba conjunta de los seis cambios

28 de diciembre de 2026 · Base v442 · [Guía para repetir la prueba en el iPad](README.md)

![Diez paisajes de papel para la ceremonia final](https://raw.githubusercontent.com/bregmar/Kotodama/7168a6c733dc82538502338350849bf7116ba840/docs/revision/fiesta-ceremonia444/tableros.jpg)

## Dos partidas en Kinkaku-ji

| Simulación en Chromium | Rondas | Turnos | Minijuegos jugados | Ganador | Salida al menú |
|---|---:|---:|---:|---|---|
| Primera | 25 | 100 | 39 | Hakuryū | Sí |
| Con el último ajuste de sonido | 25 | 100 | 38 | Tanuki | Sí |

Los dos recorridos sumaron 49 identificadores distintos de minijuego. En el primero se detectaron tres errores sin gestionar al recibir pistas vacías del RPG en la precarga. Tras el ajuste la segunda partida terminó sin errores registrados. La pausa automática saltó al retirar el mando virtual. Se reanudó la partida y el contexto de audio antes de medir. Las 576 lecturas encontraron el contexto activo y cubrieron las 25 rondas. Eso no demuestra continuidad audible.

La prueba utilizó la lógica de Fiesta con reloj acelerado, CPU en el tablero y dos plazas de jugador en los minijuegos de grupo o equipos, con entradas simuladas de mando y tacto. El ensayo omitió el dibujo WebGL y parte de las actualizaciones del decorado. No mide el coste de dibujar 25 rondas, los fotogramas por segundo del iPad ni la respuesta de un mando físico. Los 78 programas de prueba de Fiesta en Node terminaron sin fallos.

## Del impulso al apoyo

Las imágenes muestran las mismas acciones a 60 pasos de animación por segundo en una escena aislada. Fíjate en la pierna que recoge Yukata, el guante del samurái junto al casco, el gesto de Komaun y la mirada de Tengu.

| Fase | v442 | Con los cambios |
|---|---|---|
| Impulso | ![Antes del impulso](impulso-antes-1180.jpg) | ![Impulso nuevo](impulso-despues-1180.jpg) |
| Apoyo | ![Antes del apoyo](apoyo-antes-1180.jpg) | ![Apoyo nuevo](apoyo-despues-1180.jpg) |

El primer barrido se interrumpió al faltar un modelo en la copia local. Se restauró la carpeta de modelos y se completó el resto. En conjunto se midieron 2.961 poses de 21 modelos, descontando la repetición de Kappa. Se comprobaron por separado siete gestos de Tanuki y 18 movimientos de Hakuryū. En la victoria con el brazo izquierdo, el mayor alargamiento de una arista fue del 8,74 % de la altura en Yukata y del 6,47 % en el samurái. Conviene observar la manga y el guante de perfil en el iPad. Una cifra de tensión no permite descartar todos los pliegues.

## Luz y sonido

| Kinkaku-ji | v442 | Con los cambios |
|---|---|---|
| Escena WebGL | ![Antes](https://raw.githubusercontent.com/bregmar/Kotodama/1efdb4feb127c7f7d022d66a6e6fd71cf9ca0fe7/docs/revision/fiesta-iluminacion444/kinkakuji-antes-1180.jpg) | ![Después](https://raw.githubusercontent.com/bregmar/Kotodama/1efdb4feb127c7f7d022d66a6e6fd71cf9ca0fe7/docs/revision/fiesta-iluminacion444/kinkakuji-despues-1180.jpg) |
| Ceremonia de Neko sin rótulos | ![Antes](https://raw.githubusercontent.com/bregmar/Kotodama/7168a6c733dc82538502338350849bf7116ba840/docs/revision/fiesta-ceremonia444/biombo-antes-1180.jpg) | ![Después](https://raw.githubusercontent.com/bregmar/Kotodama/7168a6c733dc82538502338350849bf7116ba840/docs/revision/fiesta-ceremonia444/biombo-despues-1180.jpg) |

[Escuchar las voces anteriores](https://raw.githubusercontent.com/bregmar/Kotodama/8d35cd9632c49c83a1a44854a94da2b9b7b9b542/docs/revision/fiesta-timbres444/timbre-antes.wav) · [Escuchar las mismas frases con el tratamiento nuevo](https://raw.githubusercontent.com/bregmar/Kotodama/8d35cd9632c49c83a1a44854a94da2b9b7b9b542/docs/revision/fiesta-timbres444/timbre-despues.wav)

## Siguiente prueba

[Las 74 fichas y una pregunta por minijuego](https://github.com/bregmar/Kotodama/blob/ab58a6ae9b1b69a203a29aabb754a6fafc49eeb3/docs/revision/fiesta-familias444/README.md) sirven para contrastar la claridad y la dificultad estimada con lo que ocurre al jugar en familia. No hay valoraciones de personas en estos resultados.
