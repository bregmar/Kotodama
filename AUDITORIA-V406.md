# Kotodama 2.2 · Revisión de calidad después de la v406

Base e186111, PR [#441](https://github.com/bregmar/Kotodama/pull/441) integrado. La primera revisión evaluó los 21 PR posteriores, del [#442](https://github.com/bregmar/Kotodama/pull/442) al [#462](https://github.com/bregmar/Kotodama/pull/462). Están pendientes de integración y prueba en dispositivo. El criterio visual incluye silueta limpia, materiales reconocibles, encuadre, iluminación y continuidad del movimiento. La revisión de escenas aisladas no permite certificar paridad con un juego comercial completo.

## Tercera revisión de Fiesta

### Integración para Claude

- #470 tras #464. La hierba y los tréboles se apartan al paso y recuperan su forma en 1,1 s. En dos vistas verticales se mantuvieron las llamadas de dibujo. En horizontal subieron de 181 a 182.
- #471. Al inicio del turno los vecinos libres se miran y saludan sin alargar el turno. Revisar también con movimiento reducido.
- #472 tras #454. Sombras de contacto según anchura y altura, luz del cielo y rebote del suelo. Neko, Geisha y Kitsune mantienen 21 llamadas de dibujo y 240 658 triángulos en la escena aislada.
- #473. Madera, latón y piedra en los escenarios. Comparar Sensō-ji, Chūreito y Katsuo-ji.
- #474. Se liberan antes las referencias a animadores ocultos. Tras 200 cambios simulados entre ocho modelos, a los 400 ms de ocultarlos quedaron cero en la lista frente a ocho antes. Al reaparecer Neko se reactivó uno.
- #475. Saltos de carpas, reflejos y ondas. Se probaron 5 000 actualizaciones por modo. Cada salpicadura activa añade una llamada y 248 triángulos.
- #476 tras #459. Inercia de orejas, colas y mangas en Neko, Kitsune y Geisha. Se comprobaron 378 muestras en 63 clips. Revisar visualmente las transiciones rápidas y los giros.
- #477. Seguimiento de cámara, pendientes y escaleras. De 660 intersecciones estimadas con terreno de más de 0,05 unidades a cero sobre 24 345 muestras en diez tableros. El cálculo no incluye edificios ni toda la decoración. En la revisión visual se detectó además que la escalera del mirador de Kinkaku-ji ocultaba los pies de Neko. Se desplazó el descansillo y se comprobó que el personaje queda visible tras aparecer las casillas.
- #478 tras #473. Ninguna de las 3 703 flores de la capa revisada invadió el camino en una generación de los diez tableros.

### Alcance de la comprobación

Combinación temporal de 36 PR de código y esta auditoría. Los 43 archivos de código y estilos se combinaron sin conflictos y los 37 JavaScript pasaron la comprobación de sintaxis. Al integrar, reunir las entradas de CODEX-LOG.md. Las capturas del PR comparan la base con la combinación temporal en Chromium a 900 × 580, con Neko en la casilla 0, cámara de marcha horizontal y sin interfaz. No reproducen una partida completa.

En 120 cambios entre escenas de prueba con geometría simplificada a 192 × 128, los 13 controles mantuvieron cuatro geometrías, diez texturas y seis programas gráficos. Al cerrar quedaron cero lienzos. Estas cifras no miden toda la memoria del proceso. En iPad, repetir el ciclo tablero, minijuego, resultados y regreso con cuatro jugadores durante 20 minutos. Medir tiempos de fotograma, comprobar si empeoran al calentarse y revisar las uniones entre caminos y escaleras en ambos sentidos.

En las capturas tras aparecer las casillas, las llamadas de dibujo pasaron de 313 a 313 en Sensō-ji, de 381 a 380 en Kinkaku-ji y de 257 a 257 en Yasaka. Estas vistas rondan entre 0,88 y 1,28 millones de triángulos por fotograma contando todas las pasadas. Priorizar Sensō-ji para la prueba de carga en iPad.

## Segunda revisión de pliegues y encuadres

A los 21 PR iniciales se añaden seis de corrección. El total es de 27 PR de código y este informe. La combinación temporal de los cambios en 40 archivos de código y estilos pasó sin conflictos tras separar la regla del medallón de los pétalos. Los 34 archivos JavaScript pasaron la comprobación de sintaxis. Unificar por separado las entradas de CODEX-LOG.md.

| PR | Resultado | Revisión pendiente |
|---|---|---|
| [#464](https://github.com/bregmar/Kotodama/pull/464) | Césped con contraste por altura y relieve de pétalos. Sin añadir llamadas de dibujo en las tres vistas de Sensō-ji probadas. | Escenas nocturnas y movimiento del follaje. |
| [#465](https://github.com/bregmar/Kotodama/pull/465) tras [#455](https://github.com/bregmar/Kotodama/pull/455) | Los 22 jefes caben en reposo en siete resoluciones. Orochi recupera la posición al rotar. | Invocaciones en movimiento. |
| [#466](https://github.com/bregmar/Kotodama/pull/466) tras [#452](https://github.com/bregmar/Kotodama/pull/452) | Cámara adaptada a las dimensiones de los combatientes. 940 comprobaciones de proyección y 16 remates. | Revisar las demás siluetas y los efectos más extensos. |
| [#467](https://github.com/bregmar/Kotodama/pull/467) tras [#458](https://github.com/bregmar/Kotodama/pull/458) | Mano de Neko y astas de Hakuryū dentro del podio. Comprobado un fotograma de victoria de cada modelo. | Ver el gesto completo, especialmente en empate. |
| [#468](https://github.com/bregmar/Kotodama/pull/468) tras [#462](https://github.com/bregmar/Kotodama/pull/462) | El pico de extensión del Monje al correr bajó de 0,104 a 0,035 con el muestreo original. En la prueba densa, las muestras sobre 0,05 bajaron de 664 a 9 en carrera. | El saludo conserva más tensión moderada aunque bajó el máximo. Revisar mangas y sandalias. |
| [#469](https://github.com/bregmar/Kotodama/pull/469) | Al girar a Hakuryū en la selección, la proyección lateral máxima en un panel de 280 × 395 pasó de 2,15 a 0,91, donde 1 es el borde. | Revisar giro con mando físico y transición desde la vitrina. |

## Registro de la primera revisión

## Orden de integración para Claude

- Aplicar [#443](https://github.com/bregmar/Kotodama/pull/443) antes de [#452](https://github.com/bregmar/Kotodama/pull/452), [#445](https://github.com/bregmar/Kotodama/pull/445) antes de [#450](https://github.com/bregmar/Kotodama/pull/450), [#449](https://github.com/bregmar/Kotodama/pull/449) antes de [#453](https://github.com/bregmar/Kotodama/pull/453) y [#458](https://github.com/bregmar/Kotodama/pull/458) antes de [#462](https://github.com/bregmar/Kotodama/pull/462). En cada cadena se puede integrar la punta si incluye los cambios anteriores.
- Conservar todas las entradas de CODEX-LOG.md. En una copia temporal se combinaron los cambios de código por orden de PR usando la base declarada de cada rama. Se pudieron combinar los cambios coincidentes en fiesta.js, fiesta-resultados.js y arena3d.js. Los 33 JS de los 39 archivos modificados fuera del registro pasaron node --check. Esto no cubre una partida integrada.
- Los 21 PR incluyen registro y evidencia visual o de audio. Ninguno toca sw.js ni version.json.

## Qué está probado y qué queda

| Área | Evidencia | Pendiente para cerrar |
|---|---|---|
| Mallas | [#458](https://github.com/bregmar/Kotodama/pull/458) y [#462](https://github.com/bregmar/Kotodama/pull/462). Se muestrearon 21 esqueletos y se corrigieron dedos y costuras. El estiramiento máximo muestreado del salto de Fénix bajó de 0,194 a 0,035. | Monje conserva un pliegue en carrera. Revisar con cámara lateral y frontal. |
| Rendimiento | [#454](https://github.com/bregmar/Kotodama/pull/454) y [#456](https://github.com/bregmar/Kotodama/pull/456). El posproceso de Fiesta responde a carga simulada y recupera resolución. Arena baja de 4.282.880 a 3.198.168 píxeles en 1366 × 1024 con densidad 2. | Medir tiempos por cuadro en iPad tras 20 minutos, con cuatro jugadores, y comparar nitidez. |
| 67 minijuegos | [#457](https://github.com/bregmar/Kotodama/pull/457). Registro de 37 grupales, 16 duelos y 14 individuales. Pruebas de 775 combinaciones de puntuación. | Faltan partidas completas de cada uno y comparar dificultad con niños y CPU. |
| Personalidad | [#459](https://github.com/bregmar/Kotodama/pull/459). Se compararon 16 caras con ritmos de sonrisa distintos. [#458](https://github.com/bregmar/Kotodama/pull/458) ajusta los brazos durante el festejo. | En el podio el brazo puede perderse en el borde. Revisar todas las siluetas con sombreros y colas. |
| Mapas y secretos | [#444](https://github.com/bregmar/Kotodama/pull/444). Una estampa y una palabra de descubrimiento por cada uno de los diez tableros, con contador compartido. | Verificar la frecuencia en partida real. Falta una revisión visual completa de los diez mapas. |
| RPG y jefes | [#455](https://github.com/bregmar/Kotodama/pull/455). Anticipación de carga y especial en doce turnos controlados, incluidos aturdimiento y KO. | Revisar lectura durante los ataques más largos y contra varios rivales. |
| Voz y boca | [#446](https://github.com/bregmar/Kotodama/pull/446) y [#461](https://github.com/bregmar/Kotodama/pull/461). Tanuki anfitrión sigue los acentos y Hakuryū la envolvente de audio. | Comprobar ambos idiomas en altavoz. El anfitrión y el Tanuki jugable usan sistemas distintos. |
| Transiciones | [#460](https://github.com/bregmar/Kotodama/pull/460). Iris de Inicio con protección contra activaciones dobles, cancelación y movimiento reducido. | Probar Safari y cambios rápidos entre juegos. |
| Mandos | [#449](https://github.com/bregmar/Kotodama/pull/449) y [#453](https://github.com/bregmar/Kotodama/pull/453). Cuatro familias simuladas, dos mandos simultáneos y liberación tras desconexión. | Probar Bluetooth, iconos mixtos y recorrer toda la app sin tocar la pantalla. |
| Música | [#451](https://github.com/bregmar/Kotodama/pull/451). Dos motivos originales y mezcla dinámica en Fiesta, con muestras de audio. | Escuchar con voces y efectos simultáneos en iPad. |
| Repeticiones | [#448](https://github.com/bregmar/Kotodama/pull/448). Galope Loco repite la llegada desde otro ángulo. | Medir la pausa con personas y evaluar qué otros finales justifican repetición. |
| Rivalidades | [#442](https://github.com/bregmar/Kotodama/pull/442). Rachas, revanchas y celebración compartida. | Revisar varios turnos consecutivos con empates de equipo. |
| Ataques combinados | [#447](https://github.com/bregmar/Kotodama/pull/447). Relevo visual de aliados. Las simulaciones de 56 definitivos, 10 combos y 19 especiales conservaron los 381 impactos. | Validar cinemáticas y sonido en batalla larga. |
| Enemigos y entorno | [#447](https://github.com/bregmar/Kotodama/pull/447) y [#455](https://github.com/bregmar/Kotodama/pull/455). Respuestas elementales y aviso de la acción del jefe. | Ampliar comportamientos tácticos y comprobar lectura con varios efectos. |
| Arena | [#443](https://github.com/bregmar/Kotodama/pull/443) y [#452](https://github.com/bregmar/Kotodama/pull/452). Fallos sin explosión sobre el defensor y escudos diferenciados. Se verificó la lógica de 47 movimientos en tres casos cada uno. | Faltan el duelo en red y la revisión visual de cada poder. |
| Mundo central | [#445](https://github.com/bregmar/Kotodama/pull/445). Dos islas de festival con vecinos animados, probadas en tres formatos. | La interacción es ambiental. Queda ampliar la plaza y revisar la navegación con el menú completo. |
| Coleccionables | [#450](https://github.com/bregmar/Kotodama/pull/450). Seis conjuntos para los dos vecinos de Inicio por niveles de trofeo. Se comprobó selección y desbloqueo de los seis. | Sincronizar perfiles entre dispositivos y ampliar el vestuario a personajes jugables. |

## Primera sesión de prueba en iPad

1. Entrar con mando, cambiar de perfil e idioma y elegir un traje. Reabrir la app y comprobar la selección.
2. Iniciar Fiesta con dos mandos y dos CPU. Rotar el dispositivo, desconectar un mando con un botón pulsado y volver a conectarlo.
3. Revisar los gestos de voz, el paso del Monje, la estampa, la repetición de la carrera y un empate. Confirmar que la puntuación coincide con los premios.
4. En Arena comparar fallo, defensa normal y defensa perfecta. En RPG probar un jefe y un combo con y sin cinemáticas. Revisar giro con L1 y R1.
5. Anotar modelo, versión de iPadOS, duración, escena, jugador y tiempo por cuadro. Si algo falla, guardar el tramo anterior y posterior al fallo.
