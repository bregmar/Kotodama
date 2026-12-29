# Fiesta · Siluetas limpias en las fotos de los 19 personajes

Las fotos de personaje y las composiciones de equipos usan una exportación WebGL con fondo transparente y encuadre individual. Se conservan las zonas de pelo blanco, las hojas de Kodama y los bigotes de Hakuryu. La ruta cambia para renovar la caché anterior.

Node verificó 19 WebP de 800 × 800 con alfa y las rutas alternativas. Chromium comprobó el borde y los fondos de contraste a 390, 820 y 1180 px. Queda revisar el tamaño final en la aplicación instalada en iOS.

La galería usa los recortes reales sobre dos fondos de equipo. Se puede repetir la prueba de rutas con `node tools/fiesta-siluetas456.js`. La herramienta de exportación es opcional y no se carga durante la partida.

## Comparación con Kotodama 2.50

| Escena | Antes | Después |
| --- | --- | --- |
| elenco 1180 | ![elenco 1180 antes](elenco-antes-1180.jpg) | ![elenco 1180 después](elenco-despues-1180.jpg) |
| elenco 390 | ![elenco 390 antes](elenco-antes-390.jpg) | ![elenco 390 después](elenco-despues-390.jpg) |
| elenco 820 | ![elenco 820 antes](elenco-antes-820.jpg) | ![elenco 820 después](elenco-despues-820.jpg) |

## Anuncio de tres contra uno

Ensayo de la presentación de equipos sin el estudio WebGL, con las fotografías de respaldo y sin depender de una pose de los actores. El equipo de tres usa las mismas siluetas y Hakuryu gira hacia sus contrincantes.

| Anchura | Antes | Después |
| --- | --- | --- |
| 844 | ![Antes](equipos-antes-844.jpg) | ![Después](equipos-despues-844.jpg) |
| 390 | ![Antes](equipos-antes-390.jpg) | ![Después](equipos-despues-390.jpg) |
| 1180 | ![Antes](equipos-antes-1180.jpg) | ![Después](equipos-despues-1180.jpg) |
| 820 | ![Antes](equipos-antes-820.jpg) | ![Después](equipos-despues-820.jpg) |
