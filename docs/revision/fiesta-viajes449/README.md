# Cuatro excursiones de Fiesta

En la estrella se puede conservar la acción del tablero o aceptar la excursión. Cada ficha puede viajar una vez por partida. Para una partida en curso se conservan posiciones, historial e índices de las casillas. En Kasuga y Zōjō-ji las dos nuevas estrellas de cada tablero siguen ofreciendo su ruleta al elegir la ruta habitual, al haber viajado o al desactivar los viajes con `localStorage.kFzViajes='0'`.

| Tablero | Antes | Excursión | Decisión y desenlace |
| --- | --- | --- | --- |
| Katsuō-ji | [Horizontal](daruma-antes-1180.jpg) · [Vertical](daruma-antes-820.jpg) · [Móvil](daruma-antes-390.jpg) | [Horizontal](daruma-despues-1180.jpg) · [Vertical](daruma-despues-820.jpg) · [Móvil](daruma-despues-390.jpg) | [Pintar el ojo del daruma](daruma-final-despues-1180.jpg) con tinta negra para comprar un dado doble por cuatro fichas o con oro para recibir tres fichas. |
| Namba Yasaka | [Horizontal](shishi-antes-1180.jpg) · [Vertical](shishi-antes-820.jpg) · [Móvil](shishi-antes-390.jpg) | [Horizontal](shishi-despues-1180.jpg) · [Vertical](shishi-despues-820.jpg) · [Móvil](shishi-despues-390.jpg) | [Bailar con el león](shishi-final-despues-640.jpg) para avanzar hasta tres pasos o recibir protección contra un remolino. |
| Kasuga | [Horizontal](hotaru-antes-1180.jpg) · [Vertical](hotaru-antes-820.jpg) · [Móvil](hotaru-antes-390.jpg) | [Horizontal](hotaru-despues-1180.jpg) · [Vertical](hotaru-despues-820.jpg) · [Móvil](hotaru-despues-390.jpg) | [Seguir las luciérnagas](hotaru-final-despues-640.jpg) para encender una linterna que frene al fantasma o recibir tres fichas. |
| Zōjō-ji | [Horizontal](yuki-antes-1180.jpg) · [Vertical](yuki-antes-820.jpg) · [Móvil](yuki-antes-390.jpg) | [Horizontal](yuki-despues-1180.jpg) · [Vertical](yuki-despues-820.jpg) · [Móvil](yuki-despues-390.jpg) | [Aceptar el gorro del conejo](yuki-final-despues-640.jpg) y vestir a un jizō por cuatro fichas para recibir tres por ronda o quedarse con tres fichas ahora. |

## Pruebas

* `node tools/fiesta-viajes.js` comprueba 180 casos de viaje y 608 rutas con marea y reversa. Incluye CPU, renuncia, inventario lleno, recursos insuficientes, persistencia, último turno, desactivación y recuerdos.
* En Chromium se recorrió el taller de principio a fin con Neko en ronda 4. Partió con 32 fichas, volvió a la misma casilla con 28, el dado doble y el recuerdo en el álbum. Al salir, `kErrs()` estaba vacío y Three.js registró cero geometrías y texturas. [Invitación](daruma-entrada-despues-1180.jpg) y decisión en [horizontal](daruma-elige-despues-1180.jpg), [vertical](daruma-elige-despues-820.jpg) y [móvil](daruma-elige-despues-390.jpg).
* Las imágenes anteriores muestran las casillas de v447. Las del taller se capturaron en el juego. Los otros tres escenarios se renderizaron por separado en Chromium con el código de la excursión, sus cámaras y el modelo de Neko en reposo, sin menús. En las tomas aisladas de los cuatro escenarios a 640 × 445 se registraron entre 22 y 61 llamadas de dibujo, con el personaje incluido.
* Falta medir la fluidez y consumo en Safari de un iPad físico durante una sesión larga y probar con mando, sonido y cambios de orientación.
