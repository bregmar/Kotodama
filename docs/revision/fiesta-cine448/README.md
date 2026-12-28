# Nuestra película

Al cerrar la entrega de premios, Fiesta recuerda quién remontó, quién decidió la llegada más ajustada y qué jugadores encontraron una ruta escondida. Un viaje compartido reúne a los exploradores en una escena. Cada uno conserva su propia ronda de descubrimiento en el álbum. Los equipos de tres y los empates de hasta cuatro incluyen a todos los protagonistas.

**Siguiente** avanza de escena y **Ver resultados** termina el pase. Se puede repetir con **Ver película** desde el álbum. El pase automático respeta la omisión de la entrega y el ajuste de movimiento reducido. Para desactivar la película de forma independiente se puede usar `localStorage.kFzPelicula='0'`.

## Comparativas

La misma final de prueba, con resultados preparados y personajes 3D del juego, en Chromium. Las capturas anteriores muestran la pantalla de resultados a la que se llegaba directamente. Las nuevas muestran dos planos del pase que la precede.

| Vista | Antes | Remontada | Meta |
| --- | --- | --- | --- |
| 1180 × 820 | [Resultados](pelicula-antes-1180.jpg) | [Primer plano](pelicula-despues-1180.jpg) | [Llegada](meta-despues-1180.jpg) |
| 820 × 1180 | [Resultados](pelicula-antes-820.jpg) | [Primer plano](pelicula-despues-820.jpg) | [Llegada](meta-despues-820.jpg) |
| 390 × 844 | [Resultados](pelicula-antes-390.jpg) | [Primer plano](pelicula-despues-390.jpg) | [Llegada](meta-despues-390.jpg) |

## Una carrera jugada

En Turbo Carritos, con pulsaciones automatizadas, Neko ganó a Samurái por 87 ms. La película conservó la misma diferencia y reprodujo el paso por la meta.

![Llegada de Turbo Carritos](carrera-1180.jpg)

Para comprobar la captura con renderizado por software se desactivó en el ensayo de la carrera el límite de coste de copia. El juego conserva ese límite. Una copia de más de 10 ms, dos de más de 3 ms, un giro durante la toma o la presión gráfica cancelan la captura. En esos casos aparece el primer plano del podio.

## Alcance de las pruebas

- `node tools/fiesta-pelicula.js` ejecuta 25 ciclos simulados de selección, guardado, restauración y liberación. Incluye viajes, empates, equipos, llegadas, cambios de orientación, accesibilidad y carga.
- También se ejecutaron las pruebas de álbum, toma, foto de meta e isla. En Chromium se comprobó el cierre automático, la repetición, el tacto y el avance y la salida con mando simulado. Al salir, el renderizador de la carrera informó de cero geometrías y cero texturas.
- Los clips usan el lienzo del juego. Se conservan en memoria hasta tres tiras y una candidata de 12 cuadros de hasta 43 000 píxeles cada uno. El límite teórico es 7,88 MiB de píxeles RGBA para esas cuatro tiras. El guardado del álbum solo contiene índices y datos de eventos. Al reanudar, los recuerdos anteriores se presentan con los personajes en directo.
- Quedan por medir en un iPad físico la frecuencia de captura y la memoria total de la app durante una partida larga en Safari con mando Bluetooth.
