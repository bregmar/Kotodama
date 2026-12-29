# Carpas al viento

Nuevo minijuego regular de grupo para dos, tres o cuatro personas. Cada uno conduce un koinobori, la carpa de tela que se iza en Japón en mayo. Mantener el botón al bajar acumula velocidad. Soltar en la cinta dorada abre las aletas y permite planear. Al acertar en blanco se encadenan hasta cinco impulsos. Frenar cuesta arriba tiene un límite para que sea posible recuperarse.

| Pantalla | Búsqueda antes | Búsqueda después | Ejemplo animado | Carrera | Cuatro controles |
| --- | --- | --- | --- | --- | --- |
| Tableta horizontal | [Antes](antes-1180.jpg) | [Después](despues-1180.jpg) | [Ver](guia-1180.jpg) | [Ver](juego-1180.jpg) | [Ver](cuatro-1180.jpg) |
| Tableta vertical | | | [Ver](guia-820.jpg) | [Ver](juego-820.jpg) | [Ver](cuatro-820.jpg) |
| Teléfono vertical | [Antes](antes-390.jpg) | [Después](despues-390.jpg) | [Ver](guia-390.jpg) | [Ver](juego-390.jpg) | [Ver](cuatro-390.jpg) |
| Teléfono horizontal | | | [Ver](guia-844.jpg) | [Ver](juego-844.jpg) | [Ver](cuatro-844.jpg) |

![El Fuji en la carrera de carpas](juego-1180.jpg)

## Funcionamiento

- `fiesta-impulso.js` dibuja las carpas, colinas, cerezos, pagodas y Fuji. La previa usa la simulación del juego y funciona sin descargar vídeo.
- Un botón por plaza, compatible con los controles de Fiesta, tacto y teclado. Las CPU usan la misma aceleración, salto y frenada que las personas. La dificultad ajusta su precisión.
- Hay once colinas y un máximo de 34 segundos. Tras la primera llegada quedan cuatro segundos. El [resultado](meta.jpg) ordena a quienes cruzaron por centésimas y a los demás por metros. Los empates y fichas se resuelven en Fiesta.
- `index.html` da de alta el minijuego en la ruleta habitual y la lista de pruebas.

## Verificación

`node tools/fiesta-impulso456.js` cubre igualdad de tiempos en las tres cantidades de plazas, estrategia, marca máxima y 120 carreras de CPU. Con 160 participantes por nivel se observó una media de 28,9 s, 25,6 s y 19,6 s respectivamente, contabilizando 34 s para quien no cruzó. La conducción precisa completó el recorrido en 18,12 s.

La prueba de Chromium local usó el selector, la guía y la partida con datos de prueba y barra superior simplificada, entrada de teclado y eventos de pulsar y soltar. Se verificó la retirada de controles y lienzo. Falta jugar en familia con sonido y mando Bluetooth en el iPad físico.

Comprobación conjunta del 29 de diciembre. Se usa el mismo reloj de actualización del tablero para la partida. Las ocho modalidades nuevas terminaron de forma consecutiva en el simulador de Chromium móvil, sin errores ni indicadores residuales.
