# Arcade de Shibuya | La jugada se entiende antes del resultado

Base de comparación `82cf9a40f`, publicación 3.3. El [informe de la ronda anterior](../fiesta-juegos466/README.md) distinguía el montaje común de 35 cartuchos y los ajustes específicos de 17. Esta revisión cubre los otros 18 y vuelve a intervenir en esos 17. Torre y Arco sí compartían código de feria en la versión anterior, aunque la nueva distribución de tandas solo regía para los otros diez puestos.

## Qué cambió en los 18 pendientes

| Cartucho | Qué se ve y qué decide la partida |
| --- | --- |
| Rayo del puerto · `palas` | El aviso calcula el punto de llegada tras el rebote en la pared y dibuja la segunda trayectoria. El espigón y las chispas de la banda sitúan la jugada en el puerto. |
| Pareja relámpago · `parejas` | En la unión defiende la pala más cercana. Si ambas coinciden, los dos impulsos se combinan. El cambio de defensor deja una señal dorada. |
| Escuadrón luciérnaga · `cometa` | Sin rival vulnerable se conserva la carga. Dos luces de popa marcan el rearme y los laterales rojos delatan el impacto recibido. |
| Cantera de estrellas · `astros` | Cada roca de repuesto enciende una alarma de 420 ms antes de poder herir o puntuar. Los fragmentos que cruzan el borde tienen testigo de dirección. |
| El claro de la luna · `foco` | Una creciente recorre el lago bajo el puente. La estela ahora se ve más allá del círculo. Cada jugador enciende una marca propia al entrar. La ruta permite recuperarse tras perder el ritmo. |
| Balón de bambú · `futbol` | El cuerpo acompaña la patada, la red se tensa en la portería correcta y el saque devuelve la disponibilidad de tiro a ambos. |
| Pozo de luna · `pozo` | La flecha roja delata la próxima casilla del oni cercano. El minero puede preparar un giro corto al aproximarse al cruce. |
| Vetas gemelas · `veta` | Una chispa sigue cada entrega hasta el compañero que comparte el premio. Se conserva un único cobro por equipo. |
| Ámbar bajo tierra · `ambar` | El borde dorado distingue los brotes nuevos. Se prefieren parejas en extremos opuestos y rota la esquina libre en partidas de tres. |
| Azoteas de Kioto · `tejas` | La pila alta avisa de que hay que mantener el salto. La sombra y la estela separan el momento de despegue de la altura conseguida. |
| Gruta de ámbar · `tunel` | El cartel distingue cuándo saltar o pasar. Bajo el techo el corredor se agacha. Puentes y cristales dan profundidad a la galería. |
| Ronda de cometas · `cometas` | La guía muestra la franja exacta de tres puntos. La velocidad vertical y la aceleración se adaptan a la altura de cada calle. |
| Perlas de Ise · `perlas` | Valvas y peces entre los haces de luz. Una horquilla indica el alcance de la recogida y una flecha señala dónde se escapó la perla. |
| Regata del estrecho · `velas` | El viento hincha la vela, el casco levanta espuma y la barra marca el tiempo de reparación si se fuerza demasiado. |
| Tres carriles · `bici` | El doble exige pasar realmente por el centro libre. Las gemas anticipan el premio y se puede invertir el sentido sin esperar la repetición de la palanca. |
| Arroz en ruta · `merienda` | Cambia la secuencia de platos en cada partida con la misma bandeja para todos. Siempre hay arroz entre dos peligros. Las cruces anuncian el salto. |
| La torre de cedro · `torre` | El ancho de apoyo decide tanto el aviso como el premio. Se ve la altura acumulada, las vigas de la torre anterior al derrumbarse y cuándo se puede soltar otra vez. |
| Arco del santuario · `arco` | El vuelo conserva la diana hasta terminar la recarga. Se lee de qué lado cayó la flecha. Se limita la amplitud de barrido para que el duelo no duplique la velocidad de la mira. |

## Segunda pasada sobre los 17

| Cartucho | Intervención |
| --- | --- |
| Cuatro orillas · `cuatro` | Un indicador avisa de la orilla amenazada junto al remache. Su color depende de la cobertura real de la pala. |
| Mural de las mareas · `murales` | Cada jugador deja su propio motivo, flor, bambú, sol o monte. El retrato anticipa una disputa de baldosa. |
| El tesoro del ciervo · `coronas` | El aro se vacía al acabarse la protección. Una estela une al antiguo y al nuevo dueño de la gema. |
| Paquete de truenos · `bomba` | Una flecha guía el pase hacia el rival más cercano. El relevo posterior al trueno también muestra la protección. |
| Correo del bosque · `paquetes` | El reparto separa las gemas de las casas y entre sí. Una flecha guía el regreso para cobrar. |
| Pesca con red · `estanques` | La red se cierra sobre la posición de la perla capturada aunque el premio ya se haya repuesto en otro punto. |
| Paradas del valle · `estacion` | La huella del andén se conserva al frenar. La señal distingue soltar, mantener y detenerse en el centro. |
| Cestas flotantes · `cesta` | Se ve el premio de precisión o el escape por el costado. Fallar reinicia la serie y cambia el gesto sin inventar una penalización. |
| Sombreros rojos · `setas` | Los extremos del mazo delimitan el alcance y la barra de oro se agota al cerrar el premio rápido. |
| Vigías del puerto · `faros` | El oro solo aparece al abrir una oportunidad válida. La cruz conserva el aviso de esperar. |
| Fuerza de bronce · `campanas` | La carga avisa si ya no queda tiempo físico para alcanzar la franja de puntos. |
| Gran tambor del río · `pulso` | El golpe guarda su fase para distinguir un toque temprano de uno tardío. El parche devuelve una onda al acertar. |
| Código del cielo · `fuegos` | Un error conserva la elección roja y enmarca la opción correcta en oro. |
| El espejo del zorro · `espejos` | La flecha reflejada aparece después de la decisión, sin revelar la respuesta antes de jugar. |
| La cosecha y el rayo · `bancos` | El cofre anticipa la cantidad exacta que se cobraría, incluidos los dos extras por lote y el punto por riesgo. |
| Dos ecos · `eco` | La respuesta explica si el toque llegó pronto o tarde en lugar de seguir pidiendo un segundo intento imposible. |
| Mensajes del monte · `sendas` | Un marcador señala la puerta elegida y un brillo indica dónde estaba la gema al equivocarse. |

## Archivos y consumo

- `fiesta-arcade-juegos.js` contiene palas, naves y patio. `fiesta-arcade-mina.js` comparte la búsqueda entre guardianes y mineros con tres arreglos fijos de 209 celdas.
- `fiesta-arcade-pista.js` reúne carreras y feria. `fiesta-arcade-paisajes.js` pinta la nueva escenografía una sola vez al entrar en el salón.
- `fiesta-arcade-sala.js` mantiene los mismos lienzos. Combina anticipación, recuperación y respiración, con una sola solicitud de voz al empezar el gesto y la racha anterior como contexto. El modo de movimiento reducido conserva los avisos de juego.
- `tools/fiesta-arcade467.js` verifica casos de colisión, equidad de controles y partidas programadas. `tools/fiesta-arcade467.py` reproduce la prueba de sala y las comparativas en Chromium con Playwright.

## Pantallas

Capturas del salón local con semilla 331. La primera plaza recibe pulsaciones programadas y las demás juegan con CPU de nivel 1. La comparación conserva el reloj y la entrada. Los cambios de física y de reparto pueden cambiar las posiciones y los marcadores. Los tamaños son lógicos. Falta probar la sensación de juego en familia y el rendimiento de Safari con mandos y tacto físicos.

| Prueba | 3.3 | Revisión |
| --- | --- | --- |
| `foco` · 1180 px | ![Antes](foco-1180-antes.jpg) | ![Después](foco-1180-despues.jpg) |
| `foco` · 390 px | ![Antes](foco-390-antes.jpg) | ![Después](foco-390-despues.jpg) |
| `tunel` · 1180 px | ![Antes](tunel-1180-antes.jpg) | ![Después](tunel-1180-despues.jpg) |
| `tunel` · 390 px | ![Antes](tunel-390-antes.jpg) | ![Después](tunel-390-despues.jpg) |
| `cometas` · 1180 px | ![Antes](cometas-1180-antes.jpg) | ![Después](cometas-1180-despues.jpg) |
| `cometas` · 390 px | ![Antes](cometas-390-antes.jpg) | ![Después](cometas-390-despues.jpg) |
| `veta` · 1180 px | ![Antes](veta-1180-antes.jpg) | ![Después](veta-1180-despues.jpg) |
| `veta` · 390 px | ![Antes](veta-390-antes.jpg) | ![Después](veta-390-despues.jpg) |
| `arco` · 1180 px | ![Antes](arco-1180-antes.jpg) | ![Después](arco-1180-despues.jpg) |
| `arco` · 390 px | ![Antes](arco-390-antes.jpg) | ![Después](arco-390-despues.jpg) |

## Comprobaciones

| Prueba | Cobertura |
| --- | --- |
| `node tools/fiesta-arcade467.js` | 70 partidas con entradas de mando programadas, comparadas con movimiento reducido. Pruebas dirigidas de la costura de las palas, alertas de rocas, balón disputado, minas, altura de calles, giro en bicicleta, distribución del arroz y recargas. |
| `node tools/fiesta-arcade456.js` | 261 rondas con CPU de tres niveles. Se prueban las tres dificultades y todos los cupos. |
| `node tools/fiesta-arcade458.js` | 87 distribuciones de plazas, comparadas con dibujo, sin dibujo y con movimiento reducido. |
| `node tools/fiesta-arcade462.js` | 87 distribuciones de plazas con reproducción y sin ella. Se comparan la semilla y el resultado en ambas modalidades. |
| `node tools/fiesta-circulos458.js` | 372.240 lecturas en 87 distribuciones. El rostro se concentra enseguida si vuelve la pelota tras una parada. En los demás modos un aviso breve permanece visible 240 ms. |
| `node tools/fiesta-arcade-invitados.js` | Reordenación, desconexiones, entradas cortas y caducadas. |
| `node tools/fiesta-mina457.js` y `node tools/fiesta-jugadas466.js` | Entradas en las tres minas, aturdimiento, premio por equipo, disputas, finales de tanda y remontadas. |

Para reproducir las comparaciones visuales desde otra copia de 3.3 se puede ejecutar `python3 tools/fiesta-arcade467.py --base ../revision-anterior --capturas /tmp/cartuchos`. El guion carga los archivos de cada copia en una página local aislada, reemplaza la voz por un contador y comprueba la consola. Las comparaciones conservadas aquí corresponden a cinco de los diecisiete cartuchos capturados en Chromium a 1180 × 820 y 390 × 844. En una pasada de sala de los 35 cartuchos, también a 820 × 1180, todos mostraron al menos un retrato atento al jugar y se verificó que el cierre no dejara bucles de animación ni ventanas abiertas. Tras corregir la simetría se volvieron a capturar las dos vistas de Vetas gemelas.


## Muestra de equilibrio

Con `node tools/fiesta-arcade467.js --muestra` se juega cada cartucho con todas sus plazas ocupadas por la CPU de nivel medio, en 16 semillas. Se usaron las mismas semillas y configuración para 560 partidas en 3.3 y otras 560 en esta revisión. Hubo 124 y 132 empates respectivamente. Los promedios son puntos del marcador de cada cartucho. No cambian la conversión a monedas en Fiesta.

| Cartucho | Puntos medios por plaza en 3.3 | Tras los cambios | Empates antes y después |
| --- | --- | --- | --- |
| `cometa` | 43.6 · 43.5 · 46.3 · 41.6 | 46.4 · 41.4 · 45.3 · 41.6 | 3 y 3 |
| `astros` | 22.9 · 22.3 · 23.1 · 23.8 | 22.8 · 21.7 · 22.4 · 21.8 | 0 y 1 |
| `coronas` | 10.3 · 10.0 · 11.3 · 10.4 | 10.3 · 10.0 · 11.4 · 10.4 | 3 y 4 |
| `paquetes` | 36.8 · 37.9 · 36.4 · 35.1 | 29.4 · 30.6 · 30.8 · 30.4 | 3 y 6 |
| `foco` | 5.1 · 6.4 · 4.9 · 8.1 | 20.8 · 21.6 · 18.9 · 23.6 | 3 y 0 |
| `estanques` | 19.9 · 21.0 · 21.3 · 22.2 | 20.7 · 21.3 · 19.6 · 20.7 | 1 y 3 |
| `pozo` | 31.2 · 33.3 | 31.5 · 31.6 | 0 y 1 |
| `veta` | 31.8 · 31.8 · 33.9 · 33.9 | 31.2 · 31.2 · 33.8 · 33.8 | 0 y 1 |
| `ambar` | 14.1 · 18.4 · 13.2 · 21.9 | 15.9 · 15.0 · 17.3 · 18.6 | 1 y 1 |
| `tejas` | 19.6 · 18.9 · 18.5 · 16.6 | 19.6 · 19.3 · 19.3 · 17.2 | 1 y 3 |
| `cometas` | 37.6 · 38.0 · 38.0 · 35.3 | 41.5 · 41.3 · 44.3 · 39.6 | 4 y 5 |
| `perlas` | 20.6 · 18.7 · 19.2 · 20.0 | 28.6 · 28.4 · 29.1 · 28.8 | 5 y 4 |
| `bici` | 33.4 · 31.5 · 31.6 · 32.1 | 33.4 · 31.8 · 31.9 · 31.7 | 6 y 6 |
| `merienda` | 26.9 · 27.1 · 26.5 · 27.0 | 30.3 · 32.8 · 31.8 · 30.8 | 5 y 4 |
| `torre` | 25.6 · 24.8 · 26.2 · 25.2 | 26.3 · 26.5 · 27.3 · 27.6 | 4 y 5 |
| `arco` | 57.0 · 59.1 · 60.4 · 58.6 | 58.4 · 57.1 · 59.0 · 53.0 | 2 y 2 |

La tabla recoge las medias que cambiaron. En Pozo de luna, rotar la posición de salida acercó las medias de las dos plazas en esta muestra. En Vetas gemelas la muestra corta se amplió con otras 96 partidas. En el claro de la luna se puede seguir el círculo más tiempo. En Correo del bosque resulta más difícil cobrar entregas seguidas sin salir de casa. Estos datos describen partidas automatizadas. No miden la comprensión o la diversión de los niños.

## Vetas gemelas, prueba de simetría

El terreno inicial es simétrico. La patrulla de los oni, el orden de búsqueda al empatar dos salidas y la reposición de cristales no lo eran. En la prueba de espejo falló primero el destino del guardián del paso 87. Ahora ambos equipos buscan rutas en el mismo orden relativo a su salida. Si los dos oni patrullan sin rastro en el mismo paso comparten sorteo. Se resuelven ambos destinos antes de aplicar contactos. Los cristales nuevos aparecen a la misma altura en las dos mitades. Si no quedan pares bajo tierra, pueden aparecer en túneles despejados sin caer sobre un jugador.

- `node tools/fiesta-vetas467.js` verifica 12 partidas con el mismo calendario para los dos equipos. Coincidieron las 4.314 parejas de decisiones de la CPU, el terreno, las rutas de los oni, los aturdimientos y el tanteo, reflejando las coordenadas horizontales.
- `node tools/fiesta-vetas467.js --muestra` añade 96 partidas independientes con su reloj habitual. La primera revisión promedió 31,4 y 33,9 puntos por equipo. Al corregir la simetría se obtuvieron 32,8 y 32,4. Las victorias pasaron de 39 y 55 con dos empates a 51 y 40 con cinco empates. La prueba comprueba las reglas y no fuerza empates ni resultados.
