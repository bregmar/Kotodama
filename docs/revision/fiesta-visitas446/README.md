# Encuentros del camino

Desde la tercera ronda, una vez revelado el recuerdo de las tres primeras casillas azules entre todos, cada viajero recibe una visita en su próxima azul libre. La última ronda se reserva para el desenlace. Las fichas con dueño, las casillas doradas y las especiales conservan sus propias reglas.

| Tablero | Quién aparece | Qué ofrece |
|---|---|---|
| Sensō-ji | Nekomata | Paso veloz o Camuflaje |
| Chureitō | Tengu | Buen viento o Dos a dos |
| Katsuo-ji | Kasa-obake | Salto largo o Refugio |
| Kinkaku-ji | Ryūjin | Gran ola o Buen viento |
| Ginkaku-ji | Conejo de la luna | Dos a dos o Refugio |
| Yasaka | Raijū | Dos a dos o Salto largo |
| Nara | Ciervo blanco | Paso veloz o Refugio |
| Shibuya | Kitsune | Salto largo o Camuflaje |
| Kasuga | Kodama | Buen viento o Refugio |
| Zōjō-ji | Hōō | Paso veloz o Gran ola |

Los amuletos de movimiento actúan una vez sobre el siguiente dado normal. El dado lento, el doble y el triple dejan la ayuda para después. Con seis caras equiprobables, las ayudas suman entre 1,5 y 2 pasos de media. El resultado del dado permanece visible y el contador incorpora el total. Camuflaje evita un robo. Refugio protege contra la primera roja o el primer robo. La ayuda aparece junto a la bolsa, se guarda al reanudar y no ocupa espacio en la tienda.

El guardián reutiliza los dibujos 3D del tablero. Se retiran las dos mallas y la función de animación al cerrar. Se respeta la preferencia de movimiento reducido. Para desactivar los nuevos encuentros se puede fijar `localStorage.kFzVisitas='0'` antes de la partida.

## Prueba

Ejecutar `node tools/fiesta-visitas.js` y `node tools/fiesta-despertar.js`. Para repetir las capturas, jugar en Nara y caer en una casilla azul tras descubrir el recuerdo. Comprobar los dos botones, el amuleto en la ficha y el siguiente dado normal o la siguiente penalización. Las fotos de Chromium muestran un encuadre controlado en la ronda 4.
