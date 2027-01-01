# Arranque de Sensō-ji en el simulador de Apple TV

[Registro de referencia](https://github.com/bregmar/Kotodama/actions/runs/53059836800) para 8be14392. Los cuatro jugadores y la velocidad son los de Hermes/ruletas.js. Tiempo en milisegundos de la llamada completa a Motor.avanza.

| Lote | Primer dibujo tras tableroListo | Entrada del anfitrión |
| --- | ---: | ---: |
| h0 | 1822 | 2637 |
| h1 | 1632 | 3478 |

Ambos episodios preceden a RULETA 0, con el jugador en la salida. Medir también desde la apertura hasta la primera escena y hasta el primer dado. No contar una reducción del peor cuadro como un ahorro equivalente en la carga total.

En la nueva prueba, buscar en ruletas.txt las líneas «entrada fase», «entrada recursos», «entrada reglas», «entrada dibujo», «tableroListo» y «pausa cuadro». Comparar solo los dos lotes a velocidad normal. El repaso de minijuegos avanza a velocidad triple.

La prueba local entrada.cjs usa un reloj artificial para comprobar que el trabajo cede el turno y que la segunda visita no vuelve a subir recursos. Sus milisegundos no son una medición del dispositivo.
