# Fiesta · Cuando el compañero responde

En una espera larga, el personaje alterna su gesto habitual, una mirada a otro lado de la mesa y una respiración. En las conversaciones, quien escucha sigue un instante la boca de quien habla y después vuelve a buscarle los ojos. La pausa, el dado y las recompensas conservan prioridad.

Al ganar en equipo, las parejas que pueden abrazarse conservan ese gesto. Las figuras con pico, alas, armas, cuernos o abanicos sostienen la palma o el ala y se devuelven una reverencia con 65 ms de diferencia. Hakuryū ofrece el hocico. Una flor se abre entre los dos puntos proyectados. Las poses se restituyen al terminar cada toma. Son contactos compuestos para la cámara de resultados.

## Comparativa con v451

Las fotos de vestuario se hicieron en una escena de prueba con los modelos de la partida. En las dos últimas escenas se usó el podio de resultados del juego a los 995 ms. Se repitieron el grupo, la semilla, la cámara y el instante de la animación. Chromium con WebGL y tacto emulado.

| Escena | Antes | Después |
| --- | --- | --- |
| Taller · 1180 × 820 | ![Taller anterior](sastre-antes-1180.jpg) | ![Cuatro prendas](sastre-despues-1180.jpg) |
| Taller · 820 × 1180 | [Antes](sastre-antes-820.jpg) | [Después](sastre-despues-820.jpg) |
| Taller · 390 × 844 | [Antes](sastre-antes-390.jpg) | [Después](sastre-despues-390.jpg) |
| Hakuryū y Tanuki · 1180 × 820 | ![Sin accesorios](vuelo-antes-1180.jpg) | ![Sakura y armadura](vuelo-despues-1180.jpg) |
| Hakuryū y Tanuki · 390 × 844 | [Antes](vuelo-antes-390.jpg) | [Después](vuelo-despues-390.jpg) |
| Ryūjin y Hakuryū · 1180 × 820 | ![Se separan](palma-antes-1180.jpg) | ![Palma y hocico](palma-despues-1180.jpg) |
| Ryūjin y Hakuryū · 390 × 844 | [Antes](palma-antes-390.jpg) | [Después](palma-despues-390.jpg) |
| Fénix y Tengu · 1180 × 820 | ![Saludo anterior](alas-antes-1180.jpg) | ![Reverencia](alas-despues-1180.jpg) |

[Escuchar los gestos originales](gestos.mp3). Se oyen Neko, Zumian, Kodama y Hakuryū, en ese orden. Cada uno saluda, pregunta, responde con alivio y ríe. La muestra se exportó del sintetizador del juego, se codificó en MP3 para la revisión y queda fuera de la aplicación.

## Cambios y pruebas

- `caras.js`, `fiesta-anim.js`, `fiesta-zancada.js` y `fiesta-resultados.js` coordinan miradas, pausas y contacto.
- `voces.js` y `fiesta-oido.js` añaden tres interjecciones sin palabras. Cambian el flujo de aire, la duración de cada vocal y su timbre. La apertura, el redondeo y el cierre siguen el reloj del audio. Hay 18 voces, siete gestos y dos intenciones por gesto. La caché sigue limitada a 36 muestras.
- `fiesta-ropero.js`, `fiesta.js`, `fiesta-hakuryu.js` y `tanuki-host.js` incorporan dos telas originales, con 343 vértices por prenda y movimiento del bajo en el mismo ciclo del personaje. El reparto usa 17 cortes de cintura y uno más para Tanuki. Este último saluda con la prenda del primer jugador humano que lleve una. Hakuryū lleva la insignia del conjunto sobre la cabeza y la retira con la toalla del onsen. Los desbloqueos se mantienen.
- `tools/fiesta-telar453.js`, `tools/fiesta-taller452.js` y `tools/fiesta-ecos.js` comprueban el número de prendas, anclajes, prioridades, movimiento reducido, pausas largas y 252 variantes sintetizadas. `tools/fiesta-parejas.js` verifica el desfase de las reverencias y la restitución de los huesos. Las pruebas de anclaje usan geometría simplificada. También se revisaron visualmente ambos conjuntos de cintura sobre los modelos reales para ajustar el patrón.

Para repetir las pruebas automáticas desde la raíz, con Node y sin instalar dependencias adicionales, ejecutar

```sh
for prueba in telar453 taller452 secundarios caracter ecos inflexion diccion mezcla parejas frente actuacion rivales complices encuentro testigo memoria-caras espera saldo zancada
do
  node "tools/fiesta-$prueba.js" || exit 1
done
```

Falta comprobar en Safari de iPhone e iPad la latencia con auriculares, los contactos en todas las combinaciones de jugadores y los pliegues durante las poses más extremas. Estas capturas no miden el rendimiento de una partida de 25 rondas.
