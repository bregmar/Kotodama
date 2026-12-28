# Fiesta · salida y rendimiento en partidas largas

## Comprobaciones repetibles

Desde la raíz del proyecto se pueden ejecutar las siguientes pruebas. No modifican la versión ni el guardado del dispositivo.

| Comando | Qué comprueba |
| --- | --- |
| `node tools/fiesta-retirada.js` | 25 ciclos de retirada de objetos. Conserva los materiales compartidos y limita la actualización de cada figura flexible a una vez por cuadro. |
| `node tools/fiesta-medidor.js` | Pausa, pérdida de WebGL, guardado local y dos partidas sucesivas. Usa un reloj y muestras simulados. |
| `python3 tools/fiesta-salida.py` | Con Playwright y Chromium, abre la pantalla final de una partida de 25 rondas con un perfil activo, pulsa Terminar y comprueba el regreso al menú en tres tamaños. Usa una sesión temporal por tamaño en la máquina local, con el audio apagado. Omite la ceremonia y simula la escena 3D. |

## Nota de integración para Claude

El ensayo combinado parte de #769 a #775. Las ramas de sonido y paisaje comparten las posiciones de los fūrin. Los finales de equipo combinan la cámara de #775 con los movimientos corregidos en #772. Conservar ambos cambios de Arrozal. El módulo de zancada necesita su referencia en `index.html`. En una instalación nueva debe estar disponible también sin conexión.

## Validación en un iPad

1. Abrir la versión a probar con `?rendimiento=1`. Anotar modelo de iPad, versión de iPadOS, orientación y si se ejecuta en Safari o desde la pantalla de inicio.
2. Jugar en Kinkaku-ji durante 25 rondas con cuatro participantes. Incluir a Kodama, Tanuki y Hakuryū. Alternar tablero, consulta del mapa y minijuegos. Revisar la respuesta al cerrar la tienda y recuperar el juego tras una pausa.
3. En las rondas 10, 16 y 25, abrir el medidor. Comparar el tablero y los minijuegos por separado. Anotar en qué escena se produjo cualquier caída perceptible.
4. Al terminar el podio, pulsar **Terminar** en el juego. Comprobar que aparece el menú de Fiesta y responde a una segunda pulsación. Abrir el medidor y elegir **Guardar CSV por ronda** antes de pulsar **Finalizar** en el medidor. Ese último botón borra la copia local. Si hubo un cierre, abrir el medidor al volver y recuperar la sesión anterior antes de empezar otra partida.
5. Contrastar la frecuencia del tablero con la de cada minijuego, los intervalos mayores de 50 ms, los errores y las pérdidas de WebGL. Comparar geometrías y texturas al volver al mismo tablero. Un crecimiento continuo tras varias vueltas requiere revisión.

El medidor registra la frecuencia de los callbacks del navegador. La tasa real de presentación de la GPU, el uso total de memoria y los cierres por presión de memoria se deben contrastar en el dispositivo. Las capturas del panel de este PR ilustran una serie de datos sintéticos.
