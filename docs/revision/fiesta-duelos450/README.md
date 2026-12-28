# Fiesta · Cinco duelos de precisión y reacción

## Comparación

Las imágenes muestran el juego en Chromium con un jugador local y un rival de nivel medio. Las tomas se hicieron en orientación horizontal, vertical de tableta y vertical de teléfono. En cada serie se cambió el tamaño de la misma ventana durante el duelo. Los instantes de captura pueden variar unas décimas de segundo por la carga de los modelos y los cambios de tamaño.

### Onigokko

La CPU elige entre 16 direcciones, anticipa la carrera según su nivel y busca una salida entre la valla y los faroles. Quien persigue usa el mismo radio de captura. Cada personaje lleva un aro y la segunda carrera compara el tiempo con la primera.

| Vista | Antes | Después |
| --- | --- | --- |
| 1180 × 820 | ![Onigokko antes](oni-antes-1180.jpg) | ![Onigokko después](oni-despues-1180.jpg) |
| 820 × 1180 | ![Onigokko antes](oni-antes-820.jpg) | ![Onigokko después](oni-despues-820.jpg) |
| 390 × 844 | ![Onigokko antes](oni-antes-390.jpg) | ![Onigokko después](oni-despues-390.jpg) |

### Diez Segundos Zen

Las tres primeras campanadas duran segundos de reloj. La velocidad de la simulación ya no alarga el intervalo. La meta y la ronda quedan visibles. La CPU espera a la revelación para mostrar su respuesta.

| Vista | Antes | Después |
| --- | --- | --- |
| 1180 × 820 | ![Diez Segundos Zen antes](zen-antes-1180.jpg) | ![Diez Segundos Zen después](zen-despues-1180.jpg) |
| 820 × 1180 | ![Diez Segundos Zen antes](zen-antes-820.jpg) | ![Diez Segundos Zen después](zen-despues-820.jpg) |
| 390 × 844 | ![Diez Segundos Zen antes](zen-antes-390.jpg) | ![Diez Segundos Zen después](zen-despues-390.jpg) |

### Daruma Otoshi

El primer golpe sale desde el extremo del medidor. La pieza iluminada, la marca verde delimitada y el aviso de toque coinciden. Hay una señal de preparación, una de precisión y otra de pérdida de pieza. La CPU elige un intento por pasada como máximo según su nivel.

| Vista | Antes | Después |
| --- | --- | --- |
| 1180 × 820 | ![Daruma Otoshi antes](otoshi-antes-1180.jpg) | ![Daruma Otoshi después](otoshi-despues-1180.jpg) |
| 820 × 1180 | ![Daruma Otoshi antes](otoshi-antes-820.jpg) | ![Daruma Otoshi después](otoshi-despues-820.jpg) |
| 390 × 844 | ![Daruma Otoshi antes](otoshi-antes-390.jpg) | ![Daruma Otoshi después](otoshi-despues-390.jpg) |

### Tsunahiki

Cada tirón sigue contando uno. La CPU dosifica el esfuerzo desde la salida hasta el esprint final, sin consultar la ventaja del jugador. El marcador señala quién va delante y la cámara acompaña la cinta durante los cambios de ventaja.

| Vista | Antes | Después |
| --- | --- | --- |
| 1180 × 820 | ![Tsunahiki antes](cuerda-antes-1180.jpg) | ![Tsunahiki después](cuerda-despues-1180.jpg) |
| 820 × 1180 | ![Tsunahiki antes](cuerda-antes-820.jpg) | ![Tsunahiki después](cuerda-despues-820.jpg) |
| 390 × 844 | ![Tsunahiki antes](cuerda-antes-390.jpg) | ![Tsunahiki después](cuerda-despues-390.jpg) |

### El Tronco del Estanque

El viento aumenta su fuerza a lo largo del duelo. El indicador junto a cada personaje separa el sentido del viento de la dirección de la corrección. Los dos jugadores tienen el mismo límite de impulso. Recuperar el equilibrio al borde de la caída produce una reacción breve.

| Vista | Antes | Después |
| --- | --- | --- |
| 1180 × 820 | ![El Tronco del Estanque antes](tronco-antes-1180.jpg) | ![El Tronco del Estanque después](tronco-despues-1180.jpg) |
| 820 × 1180 | ![El Tronco del Estanque antes](tronco-antes-820.jpg) | ![El Tronco del Estanque después](tronco-despues-820.jpg) |
| 390 × 844 | ![El Tronco del Estanque antes](tronco-antes-390.jpg) | ![El Tronco del Estanque después](tronco-despues-390.jpg) |

## Cambios en el código

- `fiesta-minis-vs2.js` contiene la persecución y el reloj del jardín.
- `fiesta-minis3.js` contiene el pulso de la soga, el mazo y sus encuadres.
- `fiesta-minis-vs.js` incorpora el nuevo contrapeso del estanque. También libera los controles de duelo si se interrumpe la partida antes del resultado.
- `tools/fiesta-duelos450.js` comprueba el reloj, la cadencia de la CPU, el límite de impulso, las rutas de escape y la liberación de controles.

## Pruebas

```sh
node tools/fiesta-duelos450.js
node tools/fiesta-duelos.js
node tools/fiesta-duelos-limites.js
node tools/fiesta-duelos-planos.js
node tools/fiesta-memoria-cierre.js
```

Se probaron las reglas con pasos simulados de 20, 30, 60 y 120 Hz. Las pruebas existentes verifican 45 escenarios de control y desempate, además de 180 encuadres. En la serie de capturas se usaron modelos 3D y entradas simuladas. En la serie de CPU se aceleró el reloj y se omitió el renderizado de cada cuadro. Las pruebas usaron sonido desactivado y omitieron la cuenta inicial.

Quedan por validar en iPhone y iPad físicos la respuesta táctil y con mando, el sonido y la dificultad en partidas familiares. Estas pruebas no miden el rendimiento en Safari.
