# Partida familiar y seguimiento de la economía

## Uso en el iPad

Abrir la aplicación con `?rendimiento=1` antes del fragmento de la dirección. El medidor es voluntario y funciona localmente. Sin ese parámetro queda inactivo. En una partida de 25 rondas, probar mando, tacto y sonido. En las rondas 1, 10, 16 y 25 mirar el contador y confirmar que se puede pausar y seguir. Guardar los informes antes de pulsar Finalizar, que borra la copia local.

* En cada minijuego valorar si se entendió, si se querría repetir y si fue fácil, justo o difícil. Los juegos con observaciones aparecen por nombre. Un juego sin valoración no se considera aprobado.
* El CSV de fichas y sellos conserva la última lectura de tablero de cada ronda por jugador, sin nombres. J1 a J4 corresponden al orden de los jugadores. Los premios y gastos son acumulados. Las fichas de saldo incluyen otros ingresos y pérdidas. El CSV de minijuegos permite revisar qué se jugó.
* Comparar varias partidas, rotando quién usa mando o tacto, y anotar si el ganador se decidió con suficiente margen. Revisar por separado cuánto se recibió en minijuegos, qué se compró y qué quedó en el bolsillo. Vigilar si los peajes castigan repetidamente al mismo jugador.

## Ensayo de referencia

Kinkaku-ji, cuatro jugadores automatizados, semilla 746, base 2.41. En Chromium con reloj acelerado se alcanzó el podio en 25 rondas, 100 turnos y 34 partidas de minijuegos. La prueba usó sonido, entradas simuladas y renderizado reducido. El contexto de audio estuvo activo en las 25 rondas. La prueba registró 25 ciclos con mando y tacto simulados y ningún error de la página.

| Jugador | Premios acumulados de minijuegos | Victorias | Sellos totales | Fichas finales |
|---|---:|---:|---:|---:|
| J1 | 49 | 5 | 3 | 40 |
| J2 | 49 | 6 | 3 | 15 |
| J3 | 102 | 10 | 3 | 27 |
| J4 | 139 | 15 | 3 | 48 |

Se pueden compartir victorias. El primer puesto por premios ganó el desempate por saldo. El segundo por premios terminó con menos fichas que J1. Esta muestra no justifica por sí sola cambiar los precios. Las capturas reproducen esos saldos en el panel, sin inventar respuestas familiares. Las tasas del reloj de esta muestra del panel no representan rendimiento de juego.

La estabilidad, el consumo de memoria y la claridad durante una partida con una familia requieren prueba física en Safari.
