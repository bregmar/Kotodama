## Cambios

- fiesta-mando.js espera a que el mando vuelva a reposo al abrir la pausa, confirmar una salida o cambiar de mando. El tacto sigue disponible.
- fiesta.js conserva el aviso de cuatro tirones consecutivos hasta un límite seguro para bajar la carga gráfica.
- tools/fiesta-cadencia.js verifica pausas, tirones y liberación de recursos.

## Pruebas

Simulación de cadencia y prueba aislada en Chromium con un mando virtual inclinado al abrir la confirmación de salida. Ronda 13 de 25 como escenario de prueba.

Pendiente reproducir el cierre de iOS en una partida completa con mando, tacto y audio. Esta protección no acredita que se haya eliminado su causa.

## Comparativa

**Antes**

![Antes](./antes.jpg)

**Después**

![Después](./despues.jpg)
