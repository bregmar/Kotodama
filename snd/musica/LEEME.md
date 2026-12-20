# Música de Kotodama

Música original hecha para Kotodama con **ElevenLabs Eleven Music** (modelo `fal-ai/elevenlabs/music`, vía fal), 18-dic-2026.
ElevenLabs indica que Eleven Music está aprobado para uso comercial, incluidos los videojuegos
(https://elevenlabs.io/music-api · https://elevenlabs.io/eleven-music-model-specific-terms).
Todo instrumental; no imita ninguna canción ni juego existente.

| Archivo | Zona |
|---|---|
| inicio.mp3 | Menús (Inicio, Camino, Goshuin, Ranking, portadas) |
| sensoji / chureito / katsuoji / kinkakuji / ginkakuji / nara / yasaka .mp3 | Tablero de la Fiesta con ese nombre |
| minijuego.mp3 | Minijuegos de grupo y de premio |
| duelo.mp3 | Duelos 1 contra 1 |
| j-gana / j-pierde / j-final .mp3 | Jingles: ganar minijuego, premio fallado, campeón de la Fiesta |

Máster: recorte de silencios, loudnorm −17 LUFS (temas) y −14 LUFS (jingles), MP3 112/128 kbps.
La vuelta se encadena en musica.js con un cruce de 2.5 s (campo `ls` = segundo donde empieza la vuelta).
Si se cambia un tema, cambiar también el nombre del archivo: la caché `kotodama-media` no se borra sola.

## RPG en pixel art (20-dic-2026)

Temas `rpg-*.mp3` y jingles `j-rpg-*.mp3`, mismo modelo y misma licencia, estilo RPG japonés clásico de 16 bits
con instrumentos japoneses (koto, shakuhachi, shamisen, taiko). Los toca `rpg-musica.js` (K.rpgMus).

| Archivo | Dónde suena |
|---|---|
| rpg-mapa.mp3 | Mapa del mundo, lejos de los lugares |
| rpg-hoshimura / bosque / kurama / rio / inari / gion / asakusa / ryugu / zojoji / aokigahara / fuji .mp3 | Cerca de ese lugar o dentro de esa ciudad |
| rpg-cielo.mp3 | Escalera de las Estrellas (final) |
| rpg-mazmorra / rpg-santuario .mp3 | Mazmorras y santuarios de héroe |
| rpg-pelea / rpg-jefe / rpg-jefe-final .mp3 | Pelea normal, jefe, el Silencio |
| rpg-triste / rpg-misterio .mp3 | Escenas de la historia |
| rpg-creditos.mp3 | Créditos (suena una vez) |
| j-rpg-victoria / derrota / nivel / don .mp3 | Ganar, perder, subir de nivel, nuevo don |
