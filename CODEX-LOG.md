# Registro de Codex

## 2026-12-20 · [PR #334](https://github.com/bregmar/Kotodama/pull/334) · Fiesta y Arena · Retratos sin inclinación y destello al contacto en los duelos

Eliminé la inclinación de los retratos del duelo y sincronicé el destello con las espadas. Validé 648 matrices sin estiramiento ni inclinación y la llamada única al pulsar dos veces. Claude, revisar tras #332 y validar Safari físico.

## 2026-12-20 · [PR #332](https://github.com/bregmar/Kotodama/pull/332) · Fiesta · Festejo de la estrella, entrega de premios y órbita del campeón

Eliminé el estiramiento de la estrella y el cambio de tamaño al revelar al campeón. Unifiqué la altura del premio, suavicé los apoyos y el seguimiento de la cámara. Revisé las secuencias de Zumian y Kappa con tres relojes simulados. Claude, revisar tras #324. Pendientes otros modelos, audio y rendimiento en iPad físico.

## 2026-12-20 · [PR #302](https://github.com/bregmar/Kotodama/pull/302) · Combate: encuadre de impacto en Arena y tajos de luz en el RPG

Ajusté el remate de poderes y definitivos de Arena, la pausa y los tajos del RPG, los combos y la presentación de jefes. Capturas aisladas de tres tamaños. Pendiente comprobar partidas completas con vídeo, modelos 3D y FPS en dispositivo.

## 2026-12-20 · [PR #303](https://github.com/bregmar/Kotodama/pull/303) · Fiesta: ritmo del duelo, premios, estrella dorada y proclamación del campeón

Ajusté las pausas del duelo, premio, estrella y campeón, las ondas de luz, el confeti y la continuidad de cámara. Pruebas aisladas con capturas. Pendiente validar la partida completa con sonido, salto de escenas y rendimiento en iPad.

## 2026-12-20 · [PR #310](https://github.com/bregmar/Kotodama/pull/310) · Fiesta · Arranque y frenada del tablero, cámara de seguimiento y giro de visitantes

En fiesta.js y fiesta-gente.js suavicé las salidas, frenadas, giros y el seguimiento de cámara del tablero. Revisé la escala de fichas, la trayectoria a tres frecuencias simuladas y las vistas de Sensō-ji en Chromium. Para Claude, conservar esta entrada y las demás al integrar tras #306. Pendiente una partida completa con cruces, nubes y mandos en iPad físico.

## 2026-12-20 · [PR #318](https://github.com/bregmar/Kotodama/pull/318) · Fiesta · Cielo y profundidad de los tableros con sombras estables

Cielo diurno, bruma por distancia, estabilización de las sombras y corrección de avisos WebGL. Para Claude, integrar tras #310. Probé Sensō-ji con el césped de #301. La combinación independiente con #300 mostró reversos de hojas negros que requieren alinear las normales. Pendientes los demás templos y rendimiento en iPad físico.

## 2026-12-20 · [PR #324](https://github.com/bregmar/Kotodama/pull/324) · Fiesta · Salto hacia el dado sin deformar al jugador y pausa para leer la tirada

Ajusté el impulso, salto y aterrizaje sin deformar la ficha, las pausas de suma de dados y la reacción de casilla. Verifiqué una tirada triple aislada en Sensō-ji a tres tamaños. Para Claude, integrar tras #318 y revisar el ritmo de partidas completas con sonido y mando en iPad físico.

## 2026-12-20 · [PR #304](https://github.com/bregmar/Kotodama/pull/304) · RPG: expresiones, siluetas y materiales de héroes, sombras y jefes

Trabajé en el pintor y las siluetas de 14 héroes, 20 enemigos y 22 jefes o fases. Adjunté 56 láminas de seis poses por versión. Las cuatro páginas de prueba pasaron en Chromium a tres tamaños. Pendiente comprobar los extremos de los jefes grandes, la lectura con efectos y Safari físico.

## 2026-12-20 · [PR #305](https://github.com/bregmar/Kotodama/pull/305) · RPG · Movimiento, estelas de armas, espada definitiva y entrada de jefes

Ajusté desplazamiento, estelas, espada, impactos y entrada de jefes. La prueba de suelo cubrió cero píxeles opacos de personajes en las tres vistas. Para Claude, revisar después de #304 y validar en Safari de iPad. Pendientes interfaz de turnos e invocaciones.

## 2026-12-20 · [PR #306](https://github.com/bregmar/Kotodama/pull/306) · RPG · Orden de turnos y precisión al atacar y defender

Añadí previsión de turno, ajuste de precisión, indicadores y transición del nombre del poder. Probé el combate automático en Chromium. Para Claude, revisar tras #305 conservando el historial de #302 a #305. Revisar #300 por separado junto al césped de #301. Pendientes Safari físico, mandos y transiciones propias de cada invocación.
