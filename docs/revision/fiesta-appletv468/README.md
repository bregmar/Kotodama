# Kotodama Fiesta Japón para Apple TV

[Proyecto de Xcode](Kotodama-Fiesta-Japon.zip) · [Instalación y controles](../../../apple/TV/INSTALAR.md)

El estado de partida era una PWA que se podía duplicar por AirPlay. Este es el primer proyecto tvOS del repositorio. Su identidad y su guardado son independientes. Tiene una ruta de cinco rondas por Shibuya y los 35 minijuegos pixelados. El resto de los tableros y minijuegos 3D requiere otra adaptación.

## Imágenes de la edición para televisión

Los siguientes cuadros proceden del motor del paquete en Node, leídos del mismo búfer RGBA que consume la vista de tvOS. Permiten revisar el arte y los textos. No acreditan una ejecución en dispositivo o simulador.

| Español | English |
| --- | --- |
| ![Portada](inicio.png) | ![Title](home.png) |
| ![Personajes](personajes.png) | ![Arcade](arcade.png) |
| ![Reglas](tour.png) | ![Instructions](guia.png) |
| ![Ruta](ruta.png) | ![Four Shores](cuatro.png) |

## Verificación

- `node tools/prueba-pinceltv.js` reproduce los 35 juegos en las 87 combinaciones de plazas admitidas. El modificador `--todos` activa el dibujo de todos los cuadros.
- `node tools/prueba-fiesta-tv.js` recorre las 35 modalidades desde la interfaz, usa uno a cuatro mandos simulados y comprueba la pausa, la compra, la persistencia y las dos traducciones. Somete la lógica de ruta a 320 partidas de cinco rondas.
- `python3 tools/empaquetar-fiesta-tv.py --comprobar` verifica el ZIP contra las fuentes del proyecto.
- `.github/workflows/fiesta-tvos.yml` solicita la compilación de dispositivo y simulador sin certificados. Quedan por comprobar la instalación firmada, los mandos reales, el sonido, el rendimiento sostenido y el regreso desde suspensión en Apple TV.
