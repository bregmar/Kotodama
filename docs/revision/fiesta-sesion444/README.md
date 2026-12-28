# Prueba familiar de Fiesta

## En el iPad

1. En la versión que incluya este cambio, abre la app con `?rendimiento=1`. Sin ese parámetro el medidor permanece desactivado.
2. Entra en Kinkaku-ji con el sonido encendido. Elige 25 rondas y juega con una persona al mando y otra en pantalla. A mitad de la partida, desconecta el mando, comprueba que se abre la pausa y elige **Seguir jugando**. Prueba también a reconectarlo.
3. Entre turnos toca el indicador de rendimiento. Usa las flechas para revisar los minijuegos. Deja que cada persona explique qué había que hacer antes de darle pistas. Marca las tres respuestas que acordéis. Vuelve a tocar una respuesta para quitarla. Puedes volver a la partida tocando el indicador.
4. Compara las rondas 1, 10, 16 y 25. Anota si la imagen se detuvo, se cortó el sonido o se perdió una pulsación. Llega al trofeo y vuelve al menú.
5. Pulsa **Guardar CSV de minijuegos** y **Guardar CSV por ronda** antes de pulsar **Finalizar**. Si la app se cerró, abre el medidor y busca el CSV anterior antes de iniciar otra partida.

## Cómo leer el informe

Cada fila representa una vez que se jugó un título. Incluye ronda, número de tablero, versión, identificador del juego, duración, intervalos largos entre fotogramas, errores y pérdidas de contexto gráfico. Las marcas de tacto y mando indican actividad detectada. La de efectos indica que estaban habilitados, sin garantizar que se oyeran. Los tiempos del navegador no miden directamente los fotogramas de la pantalla ni la memoria total del iPad.

| Pregunta | 1 | 2 | 3 |
|---|---|---|---|
| ¿Volveríais a jugar? | No | Quizás | Sí |
| ¿Se entendió? | No | A medias | Sí |
| ¿Qué tal el reto? | Fácil | Justo | Difícil |

Una celda vacía indica que no hubo respuesta. El medidor guarda la copia en el dispositivo, sin nombres, comentarios libres ni identificadores de mando. **Finalizar** borra la copia local. Los ejemplos de las capturas usan respuestas simuladas.

## Comprobación técnica

Ejecuta `node tools/fiesta-medidor.js`. Con el repositorio servido por HTTP, abre `tools/fiesta-cambios.html` en una pestaña aparte. Esta prueba usa un mando virtual, 25 cambios de escena y tres audios vacíos para comprobar las rutas de error.

## Cambios relacionados

- [Expresiones y celebraciones](https://github.com/bregmar/Kotodama/pull/814)
- [Comparativa de voces](https://github.com/bregmar/Kotodama/pull/815)
- [Luz y materiales](https://github.com/bregmar/Kotodama/pull/816)
- [Galería de los diez tableros](https://github.com/bregmar/Kotodama/pull/817)
- [Instrucciones y controles de los 74 minijuegos](https://github.com/bregmar/Kotodama/pull/818)
