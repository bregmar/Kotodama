# Fiesta en Apple TV · Equilibrio de tres contra uno

Porcentaje de victorias de la persona que juega sola. La primera columna usa 400 partidas por juego antes de los ajustes. Las tres siguientes usan 600 por juego y nivel con los cuatro jugadores automáticos al mismo nivel. Los bucles de juego corren a 60 pasos por segundo sin sonido ni GPU.

| Juego | Normal anterior | Fácil | Normal | Difícil |
| --- | ---: | ---: | ---: | ---: |
| estatuas | 65,2 % | 49,8 % | 48,5 % | 47,8 % |
| esquinas | 53,2 % | 53,7 % | 53,7 % | 53,7 % |
| temari | 58,5 % | 48,2 % | 50,3 % | 46,5 % |
| guino | 48,5 % | 51,7 % | 51,2 % | 51,2 % |
| ninja | 36,0 % | 46,0 % | 49,8 % | 48,8 % |
| kanabo | 41,0 % | 47,2 % | 51,7 % | 50,8 % |
| mamoru | 44,5 % | 46,5 % | 50,3 % | 50,2 % |

El nivel de la máquina modifica los tiempos de reacción y la puntería. La CPU de Cuatro faroles decide antes de conocer las elecciones de los viajeros. El guiño solo permite a la CPU acusar después del gesto.

En 100 000 pruebas de reglas por juego nuevo, el delantero consiguió el 50,6 % en Fútbol del Cometa y el 51,7 % en El muro del Fuji, el bateador el 50,2 % en Diamante y el oni el 49,95 % en El farol impostor. Se modelan elecciones independientes y sin comunicación en las canchas. La coordinación de personas puede cambiar estas tasas. El farol usa una hipótesis de memoria del 50 % por detective automático. Hay que contrastar estos supuestos con familias.

## Reproducción

Con la carpeta exportada de Apple TV como primer argumento, ejecutar en la raíz del proyecto.

```sh
for nivel in 1 2 3
do
  node tools/fiesta-equilibrio-tv.cjs "$1" 600 "$nivel" estatuas esquinas temari guino mamoru kanabo ninja
done
node tools/fiesta-reparto-tv.cjs "$1"
node tools/fiesta-cometa-tv.js "$1"
node tools/fiesta-diamante-tv.js
node tools/fiesta-farol-tv.cjs
```

La rotación de fin de ronda de tablero guarda cada grupo de tres sorteos. Dos son libres y uno es de equipos, sin equipos consecutivos. El ensayo recorre 10 000 calendarios con tres o cuatro jugadores de 5 a 25 rondas. No incluye los eventos especiales ni la selección independiente de Arcade.
