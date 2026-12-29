# Fiesta · La jugada del partido en los 35 Arcade de Shibuya

## Qué cambia

- En `fiesta-arcade.js`, `fiesta-arcade-juegos.js` y `fiesta-arcade-pista.js`, el motor señala el lugar del contacto. Sigue la pelota al parar, las astillas de la roca al romperla y la diana al clavar la flecha. También detecta las baldosas de Mural, las monedas de las minas y las devoluciones sin puntos.
- En `fiesta-arcade-sala.js`, la sala del tablero conserva una única jugada. Valora la toma de la delantera, el tanteo ajustado, la intervención humana, los puntos y el momento. Si nadie consigue un tanto, puede mostrar el último tramo. El marcador vuelve a los tantos de cada cuadro y, al terminar, recupera el resultado real.
- Los 35 cartuchos tienen un título y encuadre propios. Seis efectos de píxeles originales acompañan el contacto. La repetición abre el plano, se acerca a la jugada y hace una pausa breve. Dura entre 1,66 y 1,92 segundos. En las carreras se atenúan las calles vecinas y en las pruebas de feria se destaca el puesto correcto.
- En `fiesta-arcade.css`, el retrato del protagonista acompaña el gesto con el mismo lienzo de la galería. En `fiesta-arcade-red.js` los participantes invitados ven la señal en el vídeo de la mesa y pueden omitir la toma. Un mensaje atrasado no puede confirmar también el resultado.
- Para saltar la repetición se puede tocar **Omitir** o el vídeo, pulsar un botón frontal del mando, Intro, Espacio o Escape. Pausar la toma libera sus imágenes y permite seguir al resultado. Se omite en prácticas y demos, si solo hay CPU, con movimiento reducido, cinemáticas o cámara desactivadas, `kFzRepetir` o `kFzRepeticion` a cero, otras grabaciones activas o bajo presión de memoria.

## Presupuesto y pruebas

La sala guarda hasta 16 cuadros de 320 × 188 en un solo lienzo temporal. El límite bruto de color RGBA es 3,67 MiB, aparte de la memoria interna del navegador. Si falla la reserva o las copias salen caras, el juego pasa directamente al resultado. Se reutiliza el bucle de presentación y se reproduce el vídeo sin volver a ejecutar controles, sonido, física o premios.

- `node tools/fiesta-arcade462.js` compara las 87 distribuciones de plazas de los 35 cartuchos, con y sin captura. Verifica que puntos, posiciones, orden y siguiente número aleatorio coincidan. Comprueba la reserva máxima, la reproducción cronológica, el descarte, la salida sin puntos y la omisión remota.
- `python3 tools/fiesta-arcade462.py --base ../entrega461 --capturas /tmp/cartuchos` compara seis juegos a cuatro tamaños. Usa Chromium, reloj acelerado y entradas simuladas. Comprueba omisión con toque, mando y teclado, final natural, pausa, ahorro, gesto reducido y cancelación. La opción `--completos` recorre las 87 distribuciones con dibujo simplificado.
- Pendiente para Claude y Mario comprobar en dispositivos físicos la nitidez en movimiento, los mandos Bluetooth, la transmisión a invitados y la estabilidad de Safari en una partida larga.

## Antes y después

Las columnas comparan el instante posterior al cierre de controles. La versión 2.55 mostraba directamente el resultado. Ahora se intercala la jugada antes de volver a ese resultado.

### Ámbar bajo tierra · iPhone vertical

Antes | Después
--- | ---
![Antes](./ambar-390-antes.jpg) | ![Después](./ambar-390-despues.jpg)

### Pareja relámpago · iPad vertical

Antes | Después
--- | ---
![Antes](./parejas-820-antes.jpg) | ![Después](./parejas-820-despues.jpg)

### Arco del santuario · iPad apaisado

Antes | Después
--- | ---
![Antes](./arco-1180-antes.jpg) | ![Después](./arco-1180-despues.jpg)

### Cantera de estrellas · iPad apaisado

Antes | Después
--- | ---
![Antes](./astros-1180-antes.jpg) | ![Después](./astros-1180-despues.jpg)

### Azoteas de Kioto · iPhone vertical

Antes | Después
--- | ---
![Antes](./tejas-390-antes.jpg) | ![Después](./tejas-390-despues.jpg)

### Gran tambor del río · iPhone apaisado

Antes | Después
--- | ---
![Antes](./pulso-844-antes.jpg) | ![Después](./pulso-844-despues.jpg)
