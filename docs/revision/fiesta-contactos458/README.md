## Cambios

- `fiesta-rig.js` centra la cadera de Neko entre los apoyos para que la cola ladeada deje de arrastrar la pata contraria.
- `fiesta-anim.js` reparte el peso entre torso, hombros y codos en espera y en los cambios de ritmo, respetando las manos ocupadas.
- `fiesta-resultados.js` acerca las palmas y los abrazos por la superficie de los modelos y amortigua el encuentro. Hakuryū presenta el hocico.
- `tools/fiesta-patas458.js` comprueba el modelo de Neko en cuatro ángulos.

## Pruebas

Comprobé 583 vértices de las dos plantas de Neko. Ninguno recibe influencia del lado opuesto ni se desplaza al mover solo la otra pata. Pasaron las pruebas de 31 146 aristas, parejas, espera, celebraciones, intérpretes, pausa, zancada y viaje. Capturas de Chromium con WebGL.

Pendiente comparar en Safari físico los encuentros de distinta altura y las transiciones en movimiento.

## Comparativa

**Antes · Patas de Neko**

![Antes · Patas de Neko](./pies-antes.jpg)

**Después · Patas de Neko**

![Después · Patas de Neko](./pies-despues.jpg)

**Antes · Espera**

![Antes · Espera](./antes.jpg)

**Después · Espera**

![Después · Espera](./despues.jpg)

**Antes · Palmas**

![Antes · Palmas](./palmas-antes.jpg)

**Después · Palmas**

![Después · Palmas](./palmas-despues.jpg)

**Antes · Abrazo**

![Antes · Abrazo](./abrazo-antes.jpg)

**Después · Abrazo**

![Después · Abrazo](./abrazo-despues.jpg)
