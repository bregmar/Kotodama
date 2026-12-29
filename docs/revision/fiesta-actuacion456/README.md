# Fiesta · El saludo cambia con la historia de la pareja

Tras ganar junto a quien antes era rival, el saludo empieza con una mirada de sorpresa y termina en complicidad. Al volver a competir contra un aliado hay una pequeña provocación. Si alguien necesita ánimo, el apoyo tiene prioridad. Cada personaje conserva su propio fraseo.

En equipo, la mirada acompaña la aproximación de las manos. El gesto de la muñeca rota sobre el eje del antebrazo antes de calcular el contacto. Se toman muestras de la piel de la mano. Hakuryū usa el hocico. Las prendas tienen nuevos bordados y acompañan los cambios de orientación y altura, con la inercia limitada en movimiento reducido.

## Voz

[Escuchar antes](gestos-antes.mp3) · [Escuchar después](gestos-despues.mp3)

Montaje del sintetizador del juego. Neko, Zumian, Kodama y Hakuryū en los dos idiomas. La alianza repetida da paso al reencuentro y a la revancha. Siguen el alivio y el apoyo. Son voces originales sin palabras.

## Pruebas

En la raíz, ejecutar `node tools/fiesta-palmas456.js` y `node tools/fiesta-parejas.js`. La primera hizo 31 066 mediciones de aristas junto a las palmas del reparto en ambos sentidos de giro. El ensayo de 17 modelos comprueba la restitución de la pose y acota la variación de longitud al 15 % frente a la posición sin rotación. Se midió un máximo de 13,08 %. En Zumian la muñeca no controla esos vértices. Quedan sin torsión los agarres con accesorios y las anatomías sensibles, incluido el monje. La segunda prueba hizo 89 comprobaciones de torsión, con máximo de 7,15 grados, además de verificar el contacto compartido, las interrupciones y los empates.

También se probaron 936 gestos de voz con `node tools/fiesta-ecos.js` y los guiones de encuentro, cómplices, dicción, telar453, taller452, carácter, reencuentro, frente, memoria-caras, inflexión, visita y zancada.

## Comparativa

Chromium, reloj de animación controlado y escenas de prueba con los modelos reales. Las capturas de manos se tomaron durante el ajuste, antes de acotar todavía más los giros de muñeca por anatomía. Queda comprobar tacto, altavoces, estabilidad y fluidez en Safari en dispositivo físico.

### Vestuario

| Vista | Antes | Después |
|---|---|
| 1180 × 820 | ![Antes](viajes-antes-1180.jpg) | ![Después](viajes-despues-1180.jpg) |
| 390 × 844 | ![Antes](viajes-antes-390.jpg) | ![Después](viajes-despues-390.jpg) |
| 820 × 1180 | ![Antes](viajes-antes-820.jpg) | ![Después](viajes-despues-820.jpg) |

### Reencuentro

| Vista | Antes | Después |
|---|---|
| 1180 × 820 | ![Antes](alianza-antes-1180.jpg) | ![Después](alianza-despues-1180.jpg) |
| 390 × 844 | ![Antes](alianza-antes-390.jpg) | ![Después](alianza-despues-390.jpg) |

### Revancha

| Vista | Antes | Después |
|---|---|
| 1180 × 820 | ![Antes](rivalidad-antes-1180.jpg) | ![Después](rivalidad-despues-1180.jpg) |
| 390 × 844 | ![Antes](rivalidad-antes-390.jpg) | ![Después](rivalidad-despues-390.jpg) |

### Neko y Kitsune

| Vista | Antes | Después |
|---|---|
| 1180 × 820 | ![Antes](abrazo-antes-1180.jpg) | ![Después](abrazo-despues-1180.jpg) |
| 390 × 844 | ![Antes](abrazo-antes-390.jpg) | ![Después](abrazo-despues-390.jpg) |
| 1180 × 820 · contacto | ![Antes](abrazo-choque-antes-1180.jpg) | ![Después](abrazo-choque-despues-1180.jpg) |

### Kodama, Hakuryū y Neko

| Vista | Antes | Después |
|---|---|
| 1180 × 820 | ![Antes](equipo-antes-1180.jpg) | ![Después](equipo-despues-1180.jpg) |
| 390 × 844 | ![Antes](equipo-antes-390.jpg) | ![Después](equipo-despues-390.jpg) |
| 1180 × 820 · contacto | ![Antes](equipo-choque-antes-1180.jpg) | ![Después](equipo-choque-despues-1180.jpg) |

### Neko, Kitsune y Kappa

| Vista | Antes | Después |
|---|---|
| 1180 × 820 | ![Antes](trio-antes-1180.jpg) | ![Después](trio-despues-1180.jpg) |
| 390 × 844 | ![Antes](trio-antes-390.jpg) | ![Después](trio-despues-390.jpg) |
| 1180 × 820 · contacto | ![Antes](trio-choque-antes-1180.jpg) | ![Después](trio-choque-despues-1180.jpg) |

### Samurái, Hakuryū y Geisha

| Vista | Antes | Después |
|---|---|
| 1180 × 820 | ![Antes](torii-antes-1180.jpg) | ![Después](torii-despues-1180.jpg) |

## Lo que cuentan las orejas y la cola

Al celebrar, Neko y Kitsune levantan las orejas, relajan una antes que la otra y a veces dan un segundo respingo. Si pierden monedas, la sorpresa da paso a las orejas bajas y se calma la cola. Un testigo reacciona con menos intensidad. La dirección de la mirada, el reconocimiento entre jugadores, el dado y la espera también influyen. Se conserva la posición de las raíces de las orejas y la longitud de las extremidades.

Neko tiene cuatro bigotes nuevos en una malla de 72 vértices ligada al hueso de la cabeza. Al sonreír, oír una voz o perder, las puntas cambian de curvatura. Hakuryū mueve a distinto tiempo los bigotes largos y transmite un segundo impulso a la cola, conservando el largo de sus 40 eslabones. En el anfitrión Tanuki, la cola da la réplica al saludo, el baile, el tropiezo y la conversación.

Las capturas usan los modelos reales en un escenario de prueba de Chromium con WebGL y el reloj controlado. Se aisló la actuación para comparar el mismo gesto sin mover el cuerpo. La versión anterior corresponde a la primera revisión de este PR.

| Momento | Antes | Después |
| --- | --- | --- |
| Victoria | ![Antes](feliz-antes-1180.jpg) | ![Después](feliz-despues-1180.jpg) |
| Pérdida | ![Antes](pena-antes-1180.jpg) | ![Después](pena-despues-1180.jpg) |
| Perfil | ![Antes](colas-antes-1180.jpg) | ![Después](colas-despues-1180.jpg) |
| Victoria en vertical | [Antes](feliz-antes-390.jpg) | [Después](feliz-despues-390.jpg) |
| Pérdida en vertical | [Antes](pena-antes-390.jpg) | [Después](pena-despues-390.jpg) |

- En `caras.js`, doce ritmos distintos para orejas, colas, plumas, brotes, moño, penacho y mangas. `fiesta-anim.js` comparte el tiempo de cada recompensa y conserva la amplitud de las orejas durante la marcha. `fiesta-hakuryu.js` y `tanuki-host.js` usan sus articulaciones originales.
- `node tools/fiesta-vibrisas456.js` comprueba los doce perfiles a 30, 60 y 120 Hz, la respuesta si se entra en plano con la recompensa ya iniciada, los dos signos de la reacción, los testigos y las raíces de los bigotes. Pasaron también las pruebas de recepción, compás, actuación, inercia de las colas, memoria de caras, encuentro, reposo, palmas, taller y telar.
- Queda verificar la legibilidad en televisores, las texturas en Safari y el coste en un dispositivo físico. La malla de los bigotes añade una llamada de dibujo por Neko en la escena de prueba. El dispositivo en modo de movimiento reducido mantiene las poses anteriores.
