# Fiesta · Dos ejemplos a caballo

Grabaciones locales del lienzo WebGL de Kotodama en la revisión a4755b7, con el reparto, las monturas y los escenarios del juego. Las partidas se ejecutaron en Chromium con reloj controlado a 60 Hz, sin posprocesado, sombras dinámicas ni sonido. El vídeo conserva el campo de juego, mientras que la interfaz de la previa dibuja la señal del mando o del control táctil. Cada MP4 tiene una pista de vídeo H.264 a 640 × 360, 24 cuadros/s, con el índice al principio. No se descargan vídeos ni audios externos.

|Película en img/fiesta/clips|Objeto Git|Cuadros|Entrada en la partida|
|---|---|---:|---|
|g-caballitos-v2.mp4|f13b7463880326febae2fda347370ef4042f3ca6|178|Neko alterna las flechas cada 13 pasos y pulsa salto a 1,76 m de la primera valla.|
|s-yabusame-v2.mp4|fa729d74d75e029389c0c74672f0df6cd81759d1|161|Neko suelta una flecha al pasar por el centro de la primera tabla.|

La captura toma dos o tres pasos por cuadro durante la aproximación y un paso por cuadro alrededor del salto o el disparo. Los avisos se sincronizan con los cuadros del vídeo, contados desde cero.

- Galope Loco prepara en 88, habilita el salto en 108, despega en 118 y recibe impulso en 139.
- Flecha Veloz muestra azul en 74, oro en 96, dispara en 110 y parte la tabla en 144.

Las capturas g y s comparan los dos ejemplos en los cuadros 112 y 102 de los vídeos nuevos, respectivamente, con los mismos tiempos de reproducción de la versión anterior. Se probaron la pausa, el reinicio, la cámara lenta, la ampliación, el cambio de mando simulado y la salida por Practicar.

Este registro identifica el proceso de captura. La acreditación de los modelos y demás recursos visibles en los vídeos sigue pendiente en el inventario comercial.
