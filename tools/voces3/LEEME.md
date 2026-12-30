# Voces 2 de la Fiesta (estilo party game)

- `personajes.py`: descripción de la voz de cada personaje y sus frases por momento (3 tomas; objeto y goshuin 2).
- `disenar.py`: crea la voz de cada personaje con `fal-ai/minimax/voice-design` y guarda `voces.json`.
  Las voces diseñadas caducan en minimax si no se usan en ~7 días: si caducan, volver a diseñarlas (sonarán algo distinto).
- `generar.py`: dice cada frase con `fal-ai/minimax/speech-2.6-hd` (emoción por momento), revisa la toma con `fal-ai/wizper`
  (hasta 3 tomas) y masteriza con ffmpeg (recorte de silencio, compresor, loudnorm -15; kodama con eco, hakuryu con sala).
- Salida: `snd/voces2/<pj>/<momento><n>.mp3`. Si se rehacen todas, usar carpeta nueva (voces3) y cambiar DIR en voces.js.
