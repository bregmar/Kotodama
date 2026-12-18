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
