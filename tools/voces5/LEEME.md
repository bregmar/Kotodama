# Voces de la tele (snd/voces5 y snd/voces5-es)

Solo para Kotodama Fiesta Japón en Apple TV. La web sigue con `snd/voces4`.

## Qué hay

- `nuevas.py`: por personaje, **risa** (2), **grito** propio (2), frases al **tirar** el dado (3) y de **remontada** (2), en inglés y español adaptados (no traducidos palabra por palabra). Incluye a los 18 de siempre, **Kabukimaru** (con sus 31 tomas propias: ya no presta la voz de Samurái), **Tanuki** y el **presentador**. `CAMBIOS` sustituye 34 frases sosas o parecidas entre personajes. El «Ka-ka-ka» de Tengu se conserva tal cual y es su risa.
- `generar.py`: copia `voces4` a `voces5` y graba solo lo nuevo o cambiado. Revisa cada toma con wizper y repite hasta 3 veces si no se entiende o si una reacción no cabe. Máster sin cambios de velocidad (sin atempo); si no cabe, se repite la toma con la voz un poco más ágil.
- Voces: las de `tools/voces4/personajes.py`; Kabukimaru `Elegant_Man` (+2 semitonos, registro amplio de actor); Tanuki `cute_boy` (+2, la de `snd/tanuki-v1`); presentador `Young_Knight` (la del anuncio de rondas).

## Ajustes del 2 de enero (Mario)

- **Risas de verdad:** toda risa escrita (jeje, ja ja, ufufu…) pasa a la etiqueta `(laughs)` del modelo, que ríe con la voz de cada uno (`risas()` en `nuevas.py`). Los estridentes (Komainu A, Raijin, Inoshishi, Fénix, Kabukimaru) ríen a todo pulmón. Tengu conserva su «Ka-ka-ka». `generar.py --risas` regraba solo las tomas que ríen.
- **Hakuryū** vuelve a su voz diseñada de «villano celestial» (la de voces3) y se regrabó entero.
- **Monje** abuelo alegre y ruidoso, sin el «jo jo» que sonaba soso y se parecía a Buda; se regrabó entero.
- **Zumian** gordito más grave y caricaturesco, como el video de referencia de Mario: voz de sistema Patient_Man, tono +1, velocidad 1.05 y entonación «surprised» salvo al perder o enojarse; se regrabó entero.

## Boca

`apple/FiestaNativa/Exportar/diccion5.py` mide cada mp3 final con la misma función de `articulacion.py` (20 ms, mandíbula, aire y redondeo) y escribe `diccion5.json` con la huella sha256 de cada archivo. `Exportar/voces-tv.py` lo inyecta en el `voces.js` exportado: una toma cuyo mp3 cambió sin volver a medir se queda sin datos. Durante la partida no se analiza audio de estas tomas.

Al cambiar una toma: `python3 tools/voces5/generar.py [--es] pj` y luego `python3 apple/FiestaNativa/Exportar/diccion5.py`.

## Dónde suena cada momento en la tele

| Momento | Cuándo |
|---|---|
| elige1-3 | al confirmar el personaje |
| visita (feliz/wow + grito1) | al pasar por un personaje en la selección |
| turno1-3 + grito1-2 | al empezar su turno (se alternan) |
| tira1-3 | al golpear el dado (antes era un «hup» corto) |
| festeja1-3 + risa1-2 | al festejar |
| gana, pierde, auch, wow, objeto, goshuin, enojo | como antes |
| risa, grito | reacciones en minijuegos (acierto y proeza) |
| recupera1-2 | remontada en un minijuego (acierto tras ir perdiendo) |

El sorteo no repite la toma anterior del mismo personaje cuando hay otra disponible.

**Tanuki en el premio:** sus tomas nuevas se alternan con las de `snd/tanuki-v1` sin repetir la anterior: al abrir el premio (grito1-2), al revelar el resultado (tira2-3) y al ganar (recupera1, risa1-2). En esa pantalla Tanuki es un dibujo con su animación de hablar de siempre; la boca precalculada queda lista para cuando hable en 3D.

**Sin momento todavía:** las 9 tomas del presentador ya están grabadas y con boca. Falta decidir dónde entran.

## Cobertura

| Personaje | EN | ES | Tomas con boca | Frases cambiadas |
|---|---|---|---|---|
| kitsune | 40 | 40 | 80 | |
| komaa | 40 | 40 | 80 | auch2 |
| komaun | 40 | 40 | 80 | gana3, enojo3, festeja3 |
| kappa | 40 | 40 | 80 | feliz3 |
| tengu | 40 | 40 | 80 | auch2, wow3 |
| raijin | 40 | 40 | 80 | enojo3, auch3 |
| neko | 40 | 40 | 80 | elige1, enojo1, auch2 |
| ryu | 40 | 40 | 80 | auch3 |
| inoshishi | 40 | 40 | 80 | feliz3, wow1 |
| zumian | 40 | 40 | 80 | auch2, wow1 |
| samurai | 40 | 40 | 80 | feliz2, auch3, wow3 |
| geisha | 40 | 40 | 80 | auch3, wow3 |
| grulla | 40 | 40 | 80 | feliz3, pierde3, wow3 |
| fenix | 40 | 40 | 80 | auch3 |
| kodama | 40 | 40 | 80 | enojo3 |
| buda | 40 | 40 | 80 | feliz3, wow3 |
| monje | 40 | 40 | 80 | feliz3, festeja3 |
| hakuryu | 40 | 40 | 80 | feliz3, enojo1, enojo3 |
| kabukimaru | 40 | 40 | 80 | todas nuevas |
| tanuki | 9 | 9 | 18 | todas nuevas |
| presentador | 9 | 9 | 18 | todas nuevas |

Total: 1 556 tomas, todas con boca precalculada.

## Derechos

Grabado el 2 de enero de 2027 con fal.ai, modelo `fal-ai/minimax/speech-2.8-hd`, marcado «Commercial use» en su ficha de fal. Voces de sistema de MiniMax y voces diseñadas en fal (`tools/voces2/voces.json`). Textos propios, sin imitar personajes ni frases de otros juegos. wizper solo se usa para revisar; no entra en el juego. Antes de vender conviene archivar las condiciones vigentes de fal y MiniMax.
