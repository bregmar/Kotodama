# Fiesta · Prueba conjunta de dirección artística

Estas seis capturas muestran los PR #698, #699, #700, #701 y #702 en la misma copia de prueba sobre la versión 2.22. Las comparativas de cada cambio por separado se encuentran en su PR.

|Nekomata en iPad horizontal|Kodama en iPad vertical|
|---|---|
|![Nekomata en el escenario de cerezos](neko-1180.jpg)|![Kodama ante el torii](kodama-820.jpg)|

|Hakuryū en iPhone vertical|Nekomata en iPhone horizontal|
|---|---|
|![Hakuryū en el escenario de agua](hakuryu-390.jpg)|![Selección en horizontal](neko-844.jpg)|

## Cruce de Kinkaku-ji

![Visibilidad de Nekomata bajo el arco del puente](kinkaku-ji.jpg)

## Kasuga de noche

![Kodama y los faroles sin que la puerta se interponga en la cámara](kasuga.jpg)

## Cómo se probó

En Chromium con WebGL por software, sin audio, con perfiles de prueba y avance controlado por pasos. En el selector se comprobó el giro, la apertura de la historia con toque y mando simulado, el desplazamiento del texto con la cruceta y el cierre del escenario. Las dos escenas del tablero se prepararon en la ronda 16 de 25. Tras cerrar cada una, el renderizador marcó cero geometrías y texturas. Falta una partida completa en Safari de iPad y probar mandos físicos.
