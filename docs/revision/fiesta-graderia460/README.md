# Fiesta · Los jugadores reaccionan mientras compiten

En el dōjō cada participante tiene su cara junto a sus puntos. El personaje se concentra al lanzar, festeja un acierto y se sorprende o se entristece si falla. En la carrera de carpas, el gesto sigue la preparación, el salto, la racha y la meta.

## Cambios

- `fiesta.js`, `fiesta-minis.js` y `games.css` conectan el marcador al reloj de la partida y a su cierre. Los 18 personajes usan retratos existentes de seis poses. Al cambiar de aviso se reutiliza la misma imagen. Se respeta la preferencia de movimiento reducido y se conservan los controles táctiles.
- `fiesta-minis*.js` y `fiesta-patio.js` conectan golpes, aciertos, sustos, pérdidas de puntos, riesgo de caída y avances de premio. Se mantienen las seis modalidades que ya tenían retrato propio. En Daruma se indica el ciclo de bombeo sin revelar el volumen, en los carritos se indican los metros restantes y en Bola Loca se sigue la proximidad al borde.
- `fiesta-equipos.js`, `fiesta-eq-ecos.js`, `fiesta-eq-kanabo.js`, `fiesta-eq-mikoshi.js` y `fiesta-eq-ninja.js` muestran a cada integrante y reconocen aciertos, relevos y eliminaciones. En tres contra uno, solo el corredor alcanzado recibe el gesto de derrota al caer.
- `fiesta-filo.js`, `fiesta-impulso.js`, `fiesta-pulso.js` y `fiesta-shuriken.js` pintan en el lienzo existente. Mantienen el identificador original si la imagen aún no está disponible.
- `fiesta-arcade-sala.js` y `fiesta-arcade.css` conservan el pixel art de los 35 Arcade, prolongan las reacciones y distinguen salto, negación suave y alivio. La parada de palas es breve para que se perciba la siguiente amenaza.
- Los aciertos y errores de jugadores humanos pueden activar la respuesta vocal breve si está instalada. El módulo de voz decide cuándo puede sonar sin interrumpir otra intervención.

## Comparativas

Se usó el mismo instante y la misma semilla para los cuatro jugadores CPU, con la vista del minijuego aislada en Chromium. La referencia anterior es Fiesta 2.53.

| Modalidad | Antes | Después |
|---|---|---|
| Dōjō individual, 390 × 844 | ![Dōjō antes](./shuriken-antes.jpg) | ![Dōjō después](./shuriken-despues.jpg) |
| Dōjō en parejas, 1180 × 820 | ![Parejas antes](./estrellas-antes.jpg) | ![Parejas después](./estrellas-despues.jpg) |
| Carpas al viento, 1180 × 820 | ![Carpas antes](./impulso-antes.jpg) | ![Carpas después](./impulso-despues.jpg) |

## Comprobaciones y límites

- `node tools/fiesta-graderia460.js` verificó el registro de las 83 modalidades convencionales, la exclusión de seis marcadores propios y el ciclo de las 229 plazas de las otras 77 con eventos simulados. Incluye carga del retrato, cambio de contenedor, pausa del reloj, voz humana, movimiento reducido y retirada.
- `fiesta-medallon458.js`, `fiesta-circulos458.js` y `fiesta-arcade-invitados.js` en `tools/` verificaron los 18 retratos, 35 juegos Arcade con 87 combinaciones y 372 240 lecturas de expresión sin diferencias de simulación, e invitados.
- Las pruebas de grupo, duelos, equipos, cierres de premio, Pulso y Filo pasaron. Incluyen 45 duelos, 18 encuentros de equipos, 14 cierres de premio, 1200 partidas de Pulso y 750 secuencias de Filo.
- En Chromium a 390 × 844, durante el desarrollo terminaron los 17 duelos, cuatro juegos de equipos y 16 de grupo con activaciones observadas en todas las plazas. En las pruebas de grupo se usaron sustitutos de los modelos 3D. Se aceleró el reloj, sin reproducir sonido ni renderizar todos los fotogramas.
- La comprobación completa de cada juego en navegador y la partida con audio, mando y tacto en dispositivos físicos siguen pendientes. El simulador incorpora una opción para comprobar gestos, imágenes visibles y retirada, por ejemplo `python3 tools/fiesta-juegos-cpu.py --movil --reacciones d:avion e:kanabo g:arbol s:shateki`.

La integración conserva la versión y el servicio de caché. La entrada de coordinación está en `CODEX-LOG.md`.
