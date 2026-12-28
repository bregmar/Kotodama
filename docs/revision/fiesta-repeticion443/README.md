# Fiesta · De la elección al podio

Comparativas de las ocho ramas sobre la versión 2.37. Las imágenes son de Chromium. Cada sección incluye enlaces a las capturas originales.

[Ver el detalle de los 74 minijuegos](https://github.com/bregmar/Kotodama/blob/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/README.md) · [Oír las voces anteriores](https://raw.githubusercontent.com/bregmar/Kotodama/3687f71dcfa9773917966d338d7030aeb76b9889/docs/revision/fiesta-orquesta443/aire-antes.wav) · [Oír las voces nuevas](https://raw.githubusercontent.com/bregmar/Kotodama/3687f71dcfa9773917966d338d7030aeb76b9889/docs/revision/fiesta-orquesta443/aire-despues.wav)

## Integración para Claude

Combinar los PR de [rendimiento](https://github.com/bregmar/Kotodama/pull/805), [sonido](https://github.com/bregmar/Kotodama/pull/806), [apoyos](https://github.com/bregmar/Kotodama/pull/807), [reacciones](https://github.com/bregmar/Kotodama/pull/808), [podio](https://github.com/bregmar/Kotodama/pull/809), [paisajes](https://github.com/bregmar/Kotodama/pull/810), [reglas](https://github.com/bregmar/Kotodama/pull/811) y esta rama de presentaciones. Las escenas y los adelantamientos envían sus señales al nuevo sonido.

En la rama de rendimiento se completó la prueba de lógica de 25 rondas con cuatro jugadores de CPU. Fueron 100 turnos y 34 minijuegos, incluidos duelos y premios. Al anunciarse la victoria de Kodama, el contador del renderizador estaba a cero en geometrías y texturas. Con las ocho ramas integradas en local se ejecutaron los 75 archivos de prueba de Fiesta en Node sin fallos.

Queda probar en el iPad físico una partida de 25 rondas, la temperatura tras varios minijuegos, los cambios de mando a pantalla táctil y el final con movimiento reducido. Los ensayos de laboratorio aceleran el reloj y sólo dibujan algunos cuadros. Una partida por juego tampoco determina el equilibrio con niños y adultos.

## Un adelantamiento visto por los cuatro personajes

Escena controlada con Neko, Kitsune, Kappa y Kodama. Quien espera reacciona después del rival.

| Antes | Después |
|---|---|
| ![Antes](https://raw.githubusercontent.com/bregmar/Kotodama/84317992e4be2e17b849c3de95b02ddb0dfab113/docs/revision/fiesta-rivales443/gesto-antes-1180.jpg) | ![Después](https://raw.githubusercontent.com/bregmar/Kotodama/84317992e4be2e17b849c3de95b02ddb0dfab113/docs/revision/fiesta-rivales443/gesto-despues-1180.jpg) |

1180 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/84317992e4be2e17b849c3de95b02ddb0dfab113/docs/revision/fiesta-rivales443/gesto-antes-1180.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/84317992e4be2e17b849c3de95b02ddb0dfab113/docs/revision/fiesta-rivales443/gesto-despues-1180.jpg) / 820 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/84317992e4be2e17b849c3de95b02ddb0dfab113/docs/revision/fiesta-rivales443/gesto-antes-820.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/84317992e4be2e17b849c3de95b02ddb0dfab113/docs/revision/fiesta-rivales443/gesto-despues-820.jpg) / 390 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/84317992e4be2e17b849c3de95b02ddb0dfab113/docs/revision/fiesta-rivales443/gesto-antes-390.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/84317992e4be2e17b849c3de95b02ddb0dfab113/docs/revision/fiesta-rivales443/gesto-despues-390.jpg)

## Apoyo sobre una pendiente

La rampa aísla el contacto vertical con el suelo. La distancia media de penetración bajó de 0,01136 a 0,00130 unidades en el ensayo con 21 modelos.

| Antes | Después |
|---|---|
| ![Antes](https://raw.githubusercontent.com/bregmar/Kotodama/763de6fbcc83f527a969ab5cbaac42dc28e168be/docs/revision/fiesta-apoyo443/pisada-antes-1180.jpg) | ![Después](https://raw.githubusercontent.com/bregmar/Kotodama/763de6fbcc83f527a969ab5cbaac42dc28e168be/docs/revision/fiesta-apoyo443/pisada-despues-1180.jpg) |

1180 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/763de6fbcc83f527a969ab5cbaac42dc28e168be/docs/revision/fiesta-apoyo443/pisada-antes-1180.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/763de6fbcc83f527a969ab5cbaac42dc28e168be/docs/revision/fiesta-apoyo443/pisada-despues-1180.jpg) / 820 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/763de6fbcc83f527a969ab5cbaac42dc28e168be/docs/revision/fiesta-apoyo443/pisada-antes-820.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/763de6fbcc83f527a969ab5cbaac42dc28e168be/docs/revision/fiesta-apoyo443/pisada-despues-820.jpg) / 390 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/763de6fbcc83f527a969ab5cbaac42dc28e168be/docs/revision/fiesta-apoyo443/pisada-antes-390.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/763de6fbcc83f527a969ab5cbaac42dc28e168be/docs/revision/fiesta-apoyo443/pisada-despues-390.jpg)

## Chūreitō y el viento del Fuji

Las carpas de tela pasan detrás de la pagoda. La posición de la cámara se fijó para comparar el paisaje.

| Antes | Después |
|---|---|
| ![Antes](https://raw.githubusercontent.com/bregmar/Kotodama/9f90bf53590a2db7201ed9dd74ed5fa901712602/docs/revision/fiesta-estaciones443/fuji-antes-1180.jpg) | ![Después](https://raw.githubusercontent.com/bregmar/Kotodama/9f90bf53590a2db7201ed9dd74ed5fa901712602/docs/revision/fiesta-estaciones443/fuji-despues-1180.jpg) |

1180 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/9f90bf53590a2db7201ed9dd74ed5fa901712602/docs/revision/fiesta-estaciones443/fuji-antes-1180.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/9f90bf53590a2db7201ed9dd74ed5fa901712602/docs/revision/fiesta-estaciones443/fuji-despues-1180.jpg) / 820 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/9f90bf53590a2db7201ed9dd74ed5fa901712602/docs/revision/fiesta-estaciones443/fuji-antes-820.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/9f90bf53590a2db7201ed9dd74ed5fa901712602/docs/revision/fiesta-estaciones443/fuji-despues-820.jpg) / 390 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/9f90bf53590a2db7201ed9dd74ed5fa901712602/docs/revision/fiesta-estaciones443/fuji-antes-390.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/9f90bf53590a2db7201ed9dd74ed5fa901712602/docs/revision/fiesta-estaciones443/fuji-despues-390.jpg)

## El pabellón de Kinkaku-ji

Los fénix y la bruma entran y se retiran sin añadir luces.

| Antes | Después |
|---|---|
| ![Antes](https://raw.githubusercontent.com/bregmar/Kotodama/9f90bf53590a2db7201ed9dd74ed5fa901712602/docs/revision/fiesta-estaciones443/oro-antes-1180.jpg) | ![Después](https://raw.githubusercontent.com/bregmar/Kotodama/9f90bf53590a2db7201ed9dd74ed5fa901712602/docs/revision/fiesta-estaciones443/oro-despues-1180.jpg) |

1180 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/9f90bf53590a2db7201ed9dd74ed5fa901712602/docs/revision/fiesta-estaciones443/oro-antes-1180.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/9f90bf53590a2db7201ed9dd74ed5fa901712602/docs/revision/fiesta-estaciones443/oro-despues-1180.jpg) / 820 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/9f90bf53590a2db7201ed9dd74ed5fa901712602/docs/revision/fiesta-estaciones443/oro-antes-820.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/9f90bf53590a2db7201ed9dd74ed5fa901712602/docs/revision/fiesta-estaciones443/oro-despues-820.jpg) / 390 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/9f90bf53590a2db7201ed9dd74ed5fa901712602/docs/revision/fiesta-estaciones443/oro-antes-390.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/9f90bf53590a2db7201ed9dd74ed5fa901712602/docs/revision/fiesta-estaciones443/oro-despues-390.jpg)

## Arrozal en equipo

Las flores indican cuándo vuelve a estar disponible la acción especial.

| Antes | Después |
|---|---|
| ![Antes](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/taue-antes-1180.jpg) | ![Después](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/taue-despues-1180.jpg) |

1180 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/taue-antes-1180.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/taue-despues-1180.jpg) / 820 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/taue-antes-820.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/taue-despues-820.jpg) / 390 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/taue-antes-390.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/taue-despues-390.jpg)

## Pesca-Pez

El recorrido de la red y su alcance se leen sobre el agua.

| Antes | Después |
|---|---|
| ![Antes](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/kingyo-antes-1180.jpg) | ![Después](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/kingyo-despues-1180.jpg) |

1180 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/kingyo-antes-1180.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/kingyo-despues-1180.jpg) / 820 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/kingyo-antes-820.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/kingyo-despues-820.jpg) / 390 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/kingyo-antes-390.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/kingyo-despues-390.jpg)

## Ninjas en el castillo

Los carriles de viento dan una pista al equipo que intenta cruzar.

| Antes | Después |
|---|---|
| ![Antes](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/ninja-antes-1180.jpg) | ![Después](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/ninja-despues-1180.jpg) |

1180 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/ninja-antes-1180.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/ninja-despues-1180.jpg) / 820 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/ninja-antes-820.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/ninja-despues-820.jpg) / 390 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/ninja-antes-390.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/5e5d440de439c5595f362bf16aa8cc4d57202c4b/docs/revision/fiesta-retos443/ninja-despues-390.jpg)

## Presentación de Lluvia de Luces

La demostración sin vídeo permite revisar la alternativa disponible sin conexión. En pantallas estrechas la meta se conserva en las instrucciones.

| Antes | Después |
|---|---|
| ![Antes](./cartel-antes-1180.jpg) | ![Después](./cartel-despues-1180.jpg) |

1180 px [antes](./cartel-antes-1180.jpg) · [después](./cartel-despues-1180.jpg) / 820 px [antes](./cartel-antes-820.jpg) · [después](./cartel-despues-820.jpg) / 390 px [antes](./cartel-antes-390.jpg) · [después](./cartel-despues-390.jpg)

## La última jugada

Dos partidas independientes, capturadas durante el anuncio de fin en Chromium. Las posiciones de las fichas pueden variar. Se usó un reloj de prueba y se omitieron las sombras dinámicas y el posprocesado. En la toma horizontal se redujo la resolución interna durante la repetición.

| Antes | Después |
|---|---|
| ![Antes](./repeticion-antes-1180.jpg) | ![Después](./repeticion-despues-1180.jpg) |

1180 px [antes](./repeticion-antes-1180.jpg) · [después](./repeticion-despues-1180.jpg) / 820 px [antes](./repeticion-antes-820.jpg) · [después](./repeticion-despues-820.jpg) / 390 px [antes](./repeticion-antes-390.jpg) · [después](./repeticion-despues-390.jpg)

## El campeón en su medalla

Composición aislada con la capa final real, un recorte del personaje y un fondo de prueba. Se incluyen las dos orientaciones de iPhone.

| Antes | Después |
|---|---|
| ![Antes](https://raw.githubusercontent.com/bregmar/Kotodama/9d439a57e8af1fe67c5f45990153a9b002d9ec89/docs/revision/fiesta-trofeo443/medalla-antes-844.jpg) | ![Después](https://raw.githubusercontent.com/bregmar/Kotodama/9d439a57e8af1fe67c5f45990153a9b002d9ec89/docs/revision/fiesta-trofeo443/medalla-despues-844.jpg) |

1180 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/9d439a57e8af1fe67c5f45990153a9b002d9ec89/docs/revision/fiesta-trofeo443/medalla-antes-1180.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/9d439a57e8af1fe67c5f45990153a9b002d9ec89/docs/revision/fiesta-trofeo443/medalla-despues-1180.jpg) / 820 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/9d439a57e8af1fe67c5f45990153a9b002d9ec89/docs/revision/fiesta-trofeo443/medalla-antes-820.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/9d439a57e8af1fe67c5f45990153a9b002d9ec89/docs/revision/fiesta-trofeo443/medalla-despues-820.jpg) / 390 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/9d439a57e8af1fe67c5f45990153a9b002d9ec89/docs/revision/fiesta-trofeo443/medalla-antes-390.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/9d439a57e8af1fe67c5f45990153a9b002d9ec89/docs/revision/fiesta-trofeo443/medalla-despues-390.jpg) / 844 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/9d439a57e8af1fe67c5f45990153a9b002d9ec89/docs/revision/fiesta-trofeo443/medalla-antes-844.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/9d439a57e8af1fe67c5f45990153a9b002d9ec89/docs/revision/fiesta-trofeo443/medalla-despues-844.jpg)

## Pregunta y respuesta

Cada pareja se escucha aislada. Las formas de onda muestran las entradas y las pausas entre las dos voces.

| Antes | Después |
|---|---|
| ![Antes](https://raw.githubusercontent.com/bregmar/Kotodama/3687f71dcfa9773917966d338d7030aeb76b9889/docs/revision/fiesta-orquesta443/aire-antes-1180.jpg) | ![Después](https://raw.githubusercontent.com/bregmar/Kotodama/3687f71dcfa9773917966d338d7030aeb76b9889/docs/revision/fiesta-orquesta443/aire-despues-1180.jpg) |

1180 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/3687f71dcfa9773917966d338d7030aeb76b9889/docs/revision/fiesta-orquesta443/aire-antes-1180.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/3687f71dcfa9773917966d338d7030aeb76b9889/docs/revision/fiesta-orquesta443/aire-despues-1180.jpg) / 820 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/3687f71dcfa9773917966d338d7030aeb76b9889/docs/revision/fiesta-orquesta443/aire-antes-820.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/3687f71dcfa9773917966d338d7030aeb76b9889/docs/revision/fiesta-orquesta443/aire-despues-820.jpg) / 390 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/3687f71dcfa9773917966d338d7030aeb76b9889/docs/revision/fiesta-orquesta443/aire-antes-390.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/3687f71dcfa9773917966d338d7030aeb76b9889/docs/revision/fiesta-orquesta443/aire-despues-390.jpg)

## Detalle gráfico bajo carga

La gráfica representa el ancho del búfer de efectos con tiempos simulados. Falta medir los fotogramas por segundo en un dispositivo real.

| Antes | Después |
|---|---|
| ![Antes](https://raw.githubusercontent.com/bregmar/Kotodama/dfc8d75db7391870cd6153cf9fc2375cfb4a4eb0/docs/revision/fiesta-fluidez443/margen-antes-1180.jpg) | ![Después](https://raw.githubusercontent.com/bregmar/Kotodama/dfc8d75db7391870cd6153cf9fc2375cfb4a4eb0/docs/revision/fiesta-fluidez443/margen-despues-1180.jpg) |

1180 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/dfc8d75db7391870cd6153cf9fc2375cfb4a4eb0/docs/revision/fiesta-fluidez443/margen-antes-1180.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/dfc8d75db7391870cd6153cf9fc2375cfb4a4eb0/docs/revision/fiesta-fluidez443/margen-despues-1180.jpg) / 820 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/dfc8d75db7391870cd6153cf9fc2375cfb4a4eb0/docs/revision/fiesta-fluidez443/margen-antes-820.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/dfc8d75db7391870cd6153cf9fc2375cfb4a4eb0/docs/revision/fiesta-fluidez443/margen-despues-820.jpg) / 390 px [antes](https://raw.githubusercontent.com/bregmar/Kotodama/dfc8d75db7391870cd6153cf9fc2375cfb4a4eb0/docs/revision/fiesta-fluidez443/margen-antes-390.jpg) · [después](https://raw.githubusercontent.com/bregmar/Kotodama/dfc8d75db7391870cd6153cf9fc2375cfb4a4eb0/docs/revision/fiesta-fluidez443/margen-despues-390.jpg)
