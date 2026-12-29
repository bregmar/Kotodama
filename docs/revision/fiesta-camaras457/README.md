# Fiesta · sobre el Fuji y en el podio

Capturas de Chromium con WebGL por software y los modelos del juego, frente a `d0207aae`. La excursión recorre la ruta jugable. Para las finales se fija el momento del saludo en el escenario del juego y se proyecta la cámara de la foto. Son ventanas a escala CSS. Falta probar Safari en los dispositivos físicos.

| Vista | Antes | Después |
| --- | --- | --- |
| Sora, 1180 × 820 | ![Sora antes](floracion-vuelo-antes-1180.jpg) | ![Sora después](floracion-vuelo-despues-1180.jpg) |
| Sora, 820 × 1180 | ![Sora antes](floracion-vuelo-antes-820.jpg) | ![Sora después](floracion-vuelo-despues-820.jpg) |
| Sora, 390 × 844 | ![Sora antes](floracion-vuelo-antes-390.jpg) | ![Sora después](floracion-vuelo-despues-390.jpg) |
| Sora, 844 × 390 | ![Sora antes](floracion-vuelo-antes-844.jpg) | ![Sora después](floracion-vuelo-despues-844.jpg) |
| Entrega de puentes | ![Premio antes](floracion-premio-antes-390.jpg) | ![Premio después](floracion-premio-despues-390.jpg) |
| Kinkaku-ji, 1180 × 820 | ![Samurái antes](kinkakuji-antes-1180.jpg) | ![Samurái después](kinkakuji-despues-1180.jpg) |
| Kinkaku-ji, 820 × 1180 | ![Samurái antes](kinkakuji-antes-820.jpg) | ![Samurái después](kinkakuji-despues-820.jpg) |
| Kinkaku-ji, 390 × 844 | ![Samurái antes](kinkakuji-antes-390.jpg) | ![Samurái después](kinkakuji-despues-390.jpg) |
| Kinkaku-ji, 844 × 390 | ![Samurái antes](kinkakuji-antes-844.jpg) | ![Samurái después](kinkakuji-despues-844.jpg) |
| Kinkaku-ji, 940 × 620 | ![Samurái antes](kinkakuji-antes.jpg) | ![Samurái después](kinkakuji-despues.jpg) |
| Shibuya, 940 × 620 | ![Neko antes](shibuya-antes.jpg) | ![Neko después](shibuya-despues.jpg) |
| Zōjō-ji, 940 × 620 | ![Hakuryu antes](zojoji-antes.jpg) | ![Hakuryu después](zojoji-despues.jpg) |
| Zōjō-ji, 390 × 844 | ![Hakuryu antes](zojoji-antes-390.jpg) | ![Hakuryu después](zojoji-despues-390.jpg) |
| Zōjō-ji, 844 × 390 | ![Hakuryu antes](zojoji-antes-844.jpg) | ![Hakuryu después](zojoji-despues-844.jpg) |

Hakuryu tiene un reloj de animación propio. Las posturas corresponden al mismo saludo, con distinta fase de vuelo. El encuadre nuevo permite orientarlo de tres cuartos y volar bajo sin tapar la cara con el rótulo.

## Comprobación

- `node tools/fiesta-camaras457.js` revisa las 64 costuras de la silla y 320 recorridos con cambios de orientación, cuatro cadencias y movimiento reducido.
- `node tools/fiesta-pasajes.js` recorre 127 viajes, incluidas cancelaciones, premios y guardado. `node tools/fiesta-remate456.js` verifica las diez despedidas regionales.
- Para la prueba manual, tomar el vuelo del Fuji y seguir las tres corrientes. Revisar los apoyos al girar y el retorno de las fichas. En la final mirar el saludo, el segundo gesto y el regreso de la cámara a la foto de grupo. Probar también con el dragón y con la reducción de movimiento del sistema.
