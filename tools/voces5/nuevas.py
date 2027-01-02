# Voces 5 de la Fiesta: tomas nuevas por personaje. Cada línea es «inglés | español» (igual que tools/voces4/personajes.py).
# NUEVAS: risa (2), grito (2), tira (3), recupera (2). Todas pensadas para decirse en ~1.1 s o menos.
# KABUKIMARU: personaje 19, (personalidad, [11 momentos en el orden de M de personajes.py]).
# CAMBIOS: reemplazos de líneas de personajes.py. La clave es momento + número de toma contando desde 1
#          ('feliz2' = segunda toma de 'feliz', o sea P[pj][4][M.index('feliz')][1]).
# La etiqueta (laughs) es una marca para el TTS y va igual en los dos idiomas.

NUEVAS = {
 # Kitsune: risita de zorra «kon-kon», presume de lista.
 'kitsune': {
  'risa': ["(laughs) Kon-kon-kon! | (laughs) ¡Kon-kon-kon!", "Hee-hee-hee! Kon! | ¡Ji-ji-ji! ¡Kon!"],
  'grito': ["Konkon! | ¡Konkon!", "Gotcha! | ¡Caíste!"],
  'tira': ["Sneaky roll! | ¡Tiro tramposo!", "Tail flick! Kon! | ¡Colazo! ¡Kon!", "Surprise! | ¡Sorpresa!"],
  'recupera': ["Fooled you! I'm back! | ¡Era broma! ¡Volví!", "Plan B, konkon! | ¡Plan B, konkon!"],
 },
 # Komainu A: todo a gritos, risa de presumido.
 'komaa': {
  'risa': ["Ga-ha-ha-ha! | ¡Ga-ja-ja-ja!", "Ha! Ha! HA! | ¡Ja! ¡Ja! ¡JA!"],
  'grito': ["Raaah! | ¡Raaah!", "Guardian roar! | ¡Rugido guardián!"],
  'tira': ["SUPER roll! | ¡SÚPER tiro!", "Stand back! | ¡Atrás todos!", "Guardian smash! | ¡Golpe guardián!"],
  'recupera': ["I MEANT that! | ¡Así lo PLANEÉ!", "Guardian's back! Raaah! | ¡Volvió el guardián! ¡Raaah!"],
 },
 # Komainu Un: casi no abre la boca; su sílaba es «Un».
 'komaun': {
  'risa': ["Mu-hu-hu. | Mu-ju-ju.", "Heh. ...Un. | Je. ...Un."],
  'grito': ["Un. | Un.", "...Zen. | ...Zen."],
  'tira': ["...Roll. | ...Tiro.", "Un. Go. | Un. Va.", "Calm... tap. | Calma... toque."],
  'recupera': ["...Balance. Back. | ...Equilibrio. Volví.", "Un. Better. | Un. Mejor."],
 },
 # Kappa: «kwa» y pepinos.
 'kappa': {
  'risa': ["Kwa-kwa-kwa! | ¡Kuá-kuá-kuá!", "(laughs) Kwa ha ha! | (laughs) ¡Kuá ja ja!"],
  'grito': ["Kwa-kwa! | ¡Kuá-kuá!", "Cucumber! | ¡Pepinito!"],
  'tira': ["Splish, splash, roll! | ¡Chapu, chapu, tiro!", "Oopsie roll! | ¡Tiro, ups!", "Kwa! Catch! | ¡Kuá! ¡Ahí va!"],
  'recupera': ["Refilled! Kwa! | ¡Agua nueva! ¡Kuá!", "Not so clumsy! | ¡Ya no me tropecé!"],
 },
 # Karasu-tengu: el «Ka-ka-ka» es SU risa (referencia de la familia).
 'tengu': {
  'risa': ["Ka-ka-ka! | ¡Ka-ka-ka!", "Heh... Ka-ka-ka-ka! | Je... ¡Ka-ka-ka-ka!"],
  'grito': ["Ka-kaa! | ¡Ka-kaa!", "Kurama! | ¡Kurama!"],
  'tira': ["Crow strike! | ¡Golpe del cuervo!", "Observe. Ka! | Observen. ¡Ka!", "Wind, obey me! | ¡Viento, obedece!"],
  'recupera': ["Heh. As planned. | Je. Tal cual.", "The crow returns! Ka! | ¡El cuervo regresa! ¡Ka!"],
 },
 # Raijin: «goro-goro» es el ruido del trueno; todo es BUM.
 'raijin': {
  'risa': ["Da-ha-ha-ha! | ¡Da-ja-ja-ja!", "Goro-goro! Ha ha! | ¡Goro-goro! ¡Ja ja!"],
  'grito': ["Ka-BOOM! | ¡Ka-BUM!", "Ba-dum-BOOM! | ¡Ba-dum-BUM!"],
  'tira': ["Drum smash! | ¡Tamborazo!", "Zap it! | ¡Zas, ahí va!", "Boom roll! | ¡Tiro de trueno!"],
  'recupera': ["Recharged! Boom! | ¡Recargado! ¡Bum!", "Thunder's back! | ¡Volvió el trueno!"],
 },
 # Nekomata: risa floja y sarcástica.
 'neko': {
  'risa': ["Nya-ha-ha. | Nya-ja-ja.", "(laughs) Nyeh-heh-heh. | (laughs) Ñe-je-je."],
  'grito': ["Nyaa. | Nyaa.", "Meh-ow. | Miau, pues."],
  'tira': ["Paw tap. Done. | Patita. Listo.", "Ugh. Fine. Roll. | Ay. Bueno. Tiro.", "Lazy swat! | ¡Zarpazo flojo!"],
  'recupera': ["Nine lives, remember? | Siete vidas, ¿recuerdas?", "Landed on my feet. | Caí parada."],
 },
 # Ryūjin: surfero, todo son olas.
 'ryu': {
  'risa': ["Ha-haaa, dude! | ¡Ja-jaaa, amigo!", "Sha-ha-ha! | ¡Sha-ja-ja!"],
  'grito': ["Surf's up! | ¡Hay olas!", "Tubular! | ¡Qué olón!"],
  'tira': ["Catch this wave! | ¡Agarra esta ola!", "Splash roll! | ¡Tiro con splash!", "Drop in, dude! | ¡Al agua, amigo!"],
  'recupera': ["Back on board! | ¡Otra vez surfeando!", "Tide's turning, dude! | ¡Ya cambió la marea!"],
 },
 # Inoshishi: embiste, resopla, no frena.
 'inoshishi': {
  'risa': ["Bu-ha-ha-ha! | ¡Bu-ja-ja-ja!", "Gu-fu-fu! Snort! | ¡Gu-ju-ju! ¡Snort!"],
  'grito': ["CHARGE! | ¡A LA CARGA!", "No brakes! | ¡Sin frenos!"],
  'tira': ["Headbutt roll! | ¡Tiro de cabezazo!", "One, two, BAM! | ¡Uno, dos, PUM!", "Ram it! | ¡Embisto!"],
  'recupera': ["Second charge! | ¡Segunda carga!", "Never give up! Snort! | ¡Nunca me rindo! ¡Snort!"],
 },
 # Zumian: sumo chiquito, panza y comida.
 'zumian': {
  'risa': ["Pu-ha-ha! | ¡Pu-ja-ja!", "Teh-heh-heh! | ¡Te-je-je!"],
  'grito': ["Dosukoi! | ¡Dosukoi!", "Hakkeyoi! | ¡Hakkeyoi!"],
  'tira': ["Belly bump roll! | ¡Tiro de panzazo!", "Hup! Push! | ¡Hup! ¡Empujón!", "Stomp and roll! | ¡Pisotón y tiro!"],
  'recupera': ["Back in the ring! | ¡De vuelta al ring!", "Snack power! Dosukoi! | ¡Poder de botana! ¡Dosukoi!"],
 },
 # Samurái: noble, «Yosh», honor.
 'samurai': {
  'risa': ["Ha ha ha! Yosh! | ¡Ja ja ja! ¡Yosh!", "(laughs) Ah ha ha ha! | (laughs) ¡Ah ja ja ja!"],
  'grito': ["Yosh! | ¡Yosh!", "For honor! | ¡Por el honor!"],
  'tira': ["One clean strike! | ¡Un golpe limpio!", "Steady... hah! | Firme... ¡ja!", "With courage! Roll! | ¡Con valor! ¡Tiro!"],
  'recupera': ["I stand again! | ¡De pie otra vez!", "Fall seven, rise eight! | ¡Caigo y me levanto!"],
 },
 # Maiko: risa tapándose la boca.
 'geisha': {
  'risa': ["Ufufufu! | ¡Ufufufu!", "Ara, ufufu! | ¡Ara, ufufu!"],
  'grito': ["Ara ara! | ¡Ara ara!", "Mou! | ¡Mou!"],
  'tira': ["Fan flick! | ¡Toque de abanico!", "Gracefully... there! | Con gracia... ¡ya!", "Ufufu, my roll. | Ufufu, mi tiro."],
  'recupera': ["Ara! Elegant again! | ¡Ara! ¡Elegante otra vez!", "Ufufu. Never doubted. | Ufufu. Nunca dudé."],
 },
 # Grulla de origami: bajito, «ku-ru-ru» de grulla.
 'grulla': {
  'risa': ["Ku-ru-ru! Hee-hee. | ¡Ku-ru-rú! Ji-ji.", "Tee-hee-hee... | Ji-ji-ji..."],
  'grito': ["Flap, flap! | ¡Aleteo!", "Oh! A wish! | ¡Oh! ¡Un deseo!"],
  'tira': ["Um... here goes! | Em... ¡ahí va!", "Little wing tap! | ¡Toquecito de ala!", "Fly, little dice! | ¡Vuela, dadito!"],
  'recupera': ["Unfolded... and flying! | ¡Desarrugada y volando!", "Oh! I did it! | ¡Oh! ¡Sí pude!"],
 },
 # Fénix: diva, risa cantada.
 'fenix': {
  'risa': ["Ah-ha-ha-haaa! | ¡Ah-ja-ja-jaaa!", "La-ha-ha-haaa! | ¡La-ja-ja-jaaa!"],
  'grito': ["Fabulous! | ¡Fabuloso!", "Sparkle time! | ¡A brillar!"],
  'tira': ["Glitter roll! | ¡Tiro con brillo!", "Watch me shine! | ¡Mírenme brillar!", "Dazzle them, darling! | ¡A deslumbrar, cariño!"],
  'recupera': ["Risen from the ashes! | ¡Renací de las cenizas!", "The diva is back! | ¡Volvió la diva!"],
 },
 # Kodama: eco y traqueteo «kara-kara».
 'kodama': {
  'risa': ["Kara-kara-kara! | ¡Kara-kara-kara!", "Hee-hee! ...hee... | ¡Ji-ji! ...ji..."],
  'grito': ["Yoo-hoo! ...hoo... | ¡Yuju! ...ju...", "Echo! ...echo... | ¡Eco! ...eco..."],
  'tira': ["Roll! ...roll... | ¡Tiro! ...tiro...", "Bonk! ...bonk... | ¡Toc! ...toc...", "Go, go! ...go... | ¡Va, va! ...va..."],
  'recupera': ["I'm back! ...back... | ¡Volví! ...volví...", "Grew again! ...again... | ¡Retoñé! ...toñé..."],
 },
 # Buda niño: risita bajita y sabiduría diminuta.
 'buda': {
  'risa': ["Heh-heh-heh. | Je-je-je.", "(laughs) Hee-hee... peace. | (laughs) Ji-ji... paz."],
  'grito': ["Lotus! | ¡Loto!", "Peace, peace. | Paz, paz."],
  'tira': ["A gentle roll. | Un tirito suave.", "Breathe... tap. | Respiro... toque.", "Little hands, go! | ¡Manitas, va!"],
  'recupera': ["Up again. Hehe. | Arriba otra vez. Jeje.", "Lotus blooms again. | Florece el loto."],
 },
 # Monje: carcajada «jo jo jo».
 'monje': {
  'risa': ["(laughs) Wa-ha-ha-ha! | (laughs) ¡Ja, ja, ja, ja!", "Heh-heh! Oh, my belly! | ¡Je, je! ¡Ay, mi pancita!"],
  'grito': ["Bong, bong! | ¡Bong, bong!", "Ring-a-ding! | ¡Tilín, tilín!"],
  'tira': ["Ring the bell! | ¡Suena la campana!", "Old bones, roll! | ¡Huesitos, a rodar!", "Hup! There! | ¡Hop! ¡Ahí va!"],
  'recupera': ["Still got it! | ¡Todavía puedo!", "Patience pays, young ones. | La paciencia paga, pequeños."],
 },
 # Hakuryū: voz enorme, carcajada lenta del cielo.
 'hakuryu': {
  'risa': ["Ho... ho... ha-ha-ha! | Jo... jo... ¡ja-ja-ja!", "Fu-ha-ha-ha! | ¡Fu-ja-ja-ja!"],
  'grito': ["Skyward! | ¡Al cielo!", "Thunder and rain! | ¡Trueno y lluvia!"],
  'tira': ["Heavens, roll! | ¡Cielos, rueden!", "Let it rain. | Que llueva.", "A dragon's tap. | Toque de dragón."],
  'recupera': ["The clouds part. | Las nubes se abren.", "I rise again. | Me elevo otra vez."],
 },
 # Kabukimaru: actor joven de kabuki, todo es una función; grito de escena «Iyooo!».
 'kabukimaru': {
  'risa': ["(laughs) Wa-ha-ha! | (laughs) ¡Ua-ja-ja!", "Iyooo, ha ha ha! | ¡Ja, ja, ja! ¡Bravo!"],
  'grito': ["Iyooo! | ¡Iyooo!", "Curtain up! | ¡Arriba el telón!"],
  'tira': ["And... action! | Y... ¡acción!", "My big scene! | ¡Mi gran escena!", "Drumroll, please! | ¡Redoble, por favor!"],
  'recupera': ["Plot twist! I'm back! | ¡Giro de trama! ¡Volví!", "Act two begins! | ¡Empieza el segundo acto!"],
 },
 # Tanuki (anfitrión): niño tanuki dulce y travieso, magia de hojas, tamborilea su panza «pon-poko». Habla de los jugadores.
 'tanuki': {
  'risa': ["Pon-poko, hee-hee! | ¡Pon-poko, ji-ji!", "(laughs) Eh-heh-heh! | (laughs) ¡Eje-je-je!"],
  'grito': ["Pon-poko-pon! | ¡Pon-poko-pon!", "Leaf magic! | ¡Magia de hoja!"],
  'tira': ["Roll, roll, roll! | ¡Rueda, rueda!", "Good luck! Pon! | ¡Suerte! ¡Pon!", "Ooh, hit it! | ¡Uy, dale!"],
  'recupera': ["You did it! Pon! | ¡Lo lograste! ¡Pon!", "Yay, you're back! | ¡Bravo, volviste!"],
 },
 # Presentador: maestro de ceremonias del festival, enérgico y cálido, profesional. Habla de los jugadores.
 'presentador': {
  'risa': ["Ha ha ha! Wonderful! | ¡Ja ja ja! ¡Maravilloso!", "Ha ha! Love it! | ¡Ja ja! ¡Me encanta!"],
  'grito': ["Festival time! | ¡Que viva la fiesta!", "Unbelievable! | ¡Increíble!"],
  'tira': ["Roll it! | ¡A tirar!", "Dice up! | ¡Dados arriba!", "Let it fly! | ¡Que ruede!"],
  'recupera': ["What a comeback! | ¡Qué remontada!", "Back in the game! | ¡De vuelta al juego!"],
 },
}

# Orden M = elige, turno, gana, feliz, pierde, enojo, auch, wow, objeto (2), goshuin (2), festeja.
KABUKIMARU = ('Actor joven de kabuki: teatral y pomposo pero tierno, vive para el reflector, todo es una función y posa en «mie»', [
   ["Iyooo! The star takes the stage! | ¡Iyooo! ¡La estrella sale a escena!", "Curtain up! Applause, please! | ¡Arriba el telón! ¡Aplausos, por favor!", "You chose the leading role! | ¡Escogiste al protagonista!"],
   ["My scene! Lights, please! | ¡Mi escena! ¡Luces, por favor!", "Watch this pose... Ha! | Miren esta pose... ¡Ja!", "Act two: my turn! | Segundo acto: ¡me toca!"],
   ["Bravo, me! Encore, encore! | ¡Bravo, yo! ¡Otra, otra!", "A standing ovation! Thank you! | ¡Ovación de pie! ¡Gracias, gracias!", "The grand finale is mine! | ¡El gran final es mío!"],
   ["Bravo! | ¡Bravo!", "Applause! | ¡Aplausos!", "What a scene! | ¡Qué escena!"],
   ["A tragedy in three acts! | ¡Una tragedia en tres actos!", "I forgot my lines... | Se me olvidó el libreto...", "Curtain down... slowly, please. | Bajen el telón... despacito."],
   ["Who stole my spotlight?! | ¿¡Quién me robó el reflector!?", "That was not in the script! | ¡Eso no estaba en el guion!", "Hmph! Bad review! | ¡Hmph! ¡Mala crítica!"],
   ["Ow! My grand sleeves! | ¡Ay! ¡Mis mangotas!", "Agh! Dramatic fall! | ¡Agh! ¡Caída dramática!", "Oof! Cut! | ¡Uf! ¡Corte!"],
   ["What a plot twist! | ¡Qué giro de trama!", "Ooh! Bravo! | ¡Uuh! ¡Bravo!", "Such drama! | ¡Cuánto drama!"],
   ["A prop! Every star needs one! | ¡Utilería! ¡Toda estrella la necesita!", "For my next scene! | ¡Para mi próxima escena!"],
   ["A stamp! My best review yet! | ¡Un sello! ¡Mi mejor crítica!", "Goshuin! Straight to my dressing room! | ¡Goshuin! ¡Directo a mi camerino!"],
   ["Iyooo! Bravo! Bravo! | ¡Iyooo! ¡Bravo! ¡Bravo!", "Victory pose! Hold it... | ¡Pose de victoria! Quietos...", "Bravo! Bravissimo! | ¡Bravo! ¡Bravísimo!"],
])

# Reemplazos (máx. 3 por personaje): líneas genéricas, repetidas entre personajes o con letras que el TTS lee mal.
CAMBIOS = {
 'komaa': {
  'auch2': "OW! Didn't hurt! | ¡AY! ¡No dolió!",
 },
 'komaun': {
  'gana3': "Un. ...I win. Nice. | Un. ...Gané. Qué bien.",
  'enojo3': "Un! ...Not zen. | ¡Un! ...Nada zen.",
  'festeja3': "Mu-hu-hu. Party. | Mu-ju-ju. Fiesta.",
 },
 'kappa': {
  'feliz3': "Kwa! Yum! | ¡Kuá! ¡Ñam!",
 },
 'tengu': {
  'auch2': "Tch! A lucky hit! | ¡Tch! ¡Pura suerte!",
  'wow3': "By my feathers! | ¡Por mis plumas!",
 },
 'raijin': {
  'enojo3': "Stormy mood! | ¡Ando de tormenta!",
  'auch3': "Zap! Ow! | ¡Zas! ¡Ay!",
 },
 'neko': {
  'elige1': "Yaaawn. Fine... I'll play. | Aaaah, qué sueño. Bueno... juego.",
  'enojo1': "Shaa! How rude! | ¡Shaa! ¡Qué grosero!",
  'auch2': "Shaa! Rude! | ¡Shaa! ¡Grosero!",
 },
 'ryu': {
  'auch3': "Salt water! Blegh! | ¡Agua salada! ¡Puaj!",
 },
 'inoshishi': {
  'feliz3': "Full speed! | ¡A toda!",
  'wow1': "Whoa! Hit the brakes! | ¡Uau! ¡Frenos, frenos!",
 },
 'zumian': {
  'auch2': "Ow! Out of the ring! | ¡Ay! ¡Fuera del ring!",
  'wow1': "Whoa! Sumo-sized! | ¡Guau! ¡Tamaño sumo!",
 },
 'samurai': {
  'feliz2': "Honor! | ¡Honor!",
  'auch3': "Ow! My helmet! | ¡Ay! ¡Mi casco!",
  'wow3': "By my sword! | ¡Por mi katana!",
 },
 'geisha': {
  'auch3': "Oh! My sandals! | ¡Ay! ¡Mis sandalias!",
  'wow3': "How splendid! | ¡Qué primor!",
 },
 'grulla': {
  'feliz3': "A tiny breeze. | Una brisita.",
  'pierde3': "Rain on paper... | Lluvia en papel...",
  'wow3': "Like a haiku! | ¡Como un haiku!",
 },
 'fenix': {
  'auch3': "Ow! A feather fell! | ¡Ay! ¡Se me cayó una pluma!",
 },
 'kodama': {
  'enojo3': "Bad echo! ...echo! | ¡Eco malo! ...¡malo!",
 },
 'buda': {
  'feliz3': "Little joy. | Alegría chiquita.",
  'wow3': "Ooh. Like a sunrise. | Uuh. Como un amanecer.",
 },
 'monje': {
  'feliz3': "Tea time! | ¡Hora del té!",
  'festeja3': "Ring the bell! Ho ho! | ¡Toquen la campana! ¡Jo jo!",
 },
 'hakuryu': {
  'feliz3': "Sunny skies. | Cielo despejado.",
  'enojo1': "Thunder! Enough! | ¡Truenos! ¡Basta!",
  'enojo3': "The sky darkens... | El cielo se nubla...",
 },
}

# 2027-01-02, Mario: la risa «jo jo» del Monje sonaba sosa y se parecía a Buda. Monje alegre y ruidoso, sin «jo jo».
CAMBIOS['monje'].update({
    'elige1': "Ah-ha! A wise choice, young one! | ¡Ajá! ¡Sabia elección, pequeño!",
    'elige3': "Tea's ready! Let's go! | ¡El té está listo! ¡Vamos!",
    'turno3': "Let's see... bong! | A ver... ¡bong!",
    'gana1': "Wa-ha-ha! Even old monks win! | ¡Ja, ja, ja! ¡Hasta los monjes viejos ganan!",
    'gana3': "Splendid! Bong, bong! | ¡Espléndido! ¡Bong, bong!",
    'feliz1': "Heh-heh, nice! | ¡Je, je, qué bien!",
    'pierde1': "Oh well... the bell rings for all. | Bueno... la campana suena para todos.",
    'objeto1': "Thank you kindly! | ¡Muchas gracias, qué amable!",
    'goshuin1': "Ah! A fine stamp! | ¡Ah! ¡Qué buen sello!",
    'festeja1': "(laughs) Wa-ha-ha-ha! | (laughs) ¡Ja, ja, ja, ja!",
    'festeja3': "Ring the bell! Bong! | ¡Toquen la campana! ¡Bong!",
})

# 2027-01-02, Mario: «las risas deben ser naturales, no leídas». Las risas escritas (jeje, ja ja, ufufu…)
# pasan a la etiqueta (laughs) del modelo, que ríe de verdad con la voz de cada uno. Tengu conserva su «Ka-ka-ka».
import re as _re
_RISA = _re.compile(r"(?i)(?<![\w-])(?:wa-?|jua|kwa |kuá |nya[- ]?|nyeh[- ]?|ñe[- ]?)?(?:heh|ha|he|ja|je|ji|hi|hee|fu)(?:(?:[- ]|, )?(?:ha|he|ja|je|ji|hi|hee|fu|heh)){1,}(?![\w-])~?|(?<![\w-])u?fufu+(?![\w-])|(?<![\w-])ufu(?:fu)*(?![\w-])")
def risas(k, linea):
    if k == 'tengu': return linea
    def cambia(m):
        t = m.group(0).lower()
        pre = ('¡Kuá! ' if t.startswith('kuá') else 'Kwa! ') if t.startswith(('kwa', 'kuá')) else 'Nya~ ' if t.startswith(('nya', 'nyeh', 'ñe')) else ''
        return pre + '(laughs)'
    t = _RISA.sub(cambia, linea)
    t = _re.sub(r'¡\s*\(laughs\)', '(laughs)', t)
    t = _re.sub(r'\(laughs\)[!.,~]*', '(laughs)', t)
    t = t.replace('¡¡', '¡').replace('¡Kwa!', '¡Kuá!')
    return t
FIRMA = {'kitsune': 'Konkon!|¡Konkon!', 'kappa': 'Kwa!|¡Kuá!', 'zumian': 'Dosukoi!|¡Dosukoi!', 'samurai': 'Yosh!|¡Yosh!',
         'neko': 'Nya.|Nya.', 'kabukimaru': 'Bravo!|¡Bravo!', 'tanuki': 'Pon!|¡Pon!', 'presentador': 'Wonderful!|¡Maravilloso!',
         'raijin': 'Boom!|¡Bum!', 'geisha': 'Ara ara.|Ara ara.', 'monje': 'Oh, my belly!|¡Ay, mi pancita!', 'inoshishi': 'Snort!|¡Snort!'}
for _k, _d in NUEVAS.items():
    if _k == 'tengu': continue
    _f = FIRMA.get(_k)
    _d['risa'] = ['(laughs) | (laughs)',
                  f"(laughs) {_f.split('|')[0]} | (laughs) {_f.split('|')[1]}" if _f else '(laughs) (laughs) | (laughs) (laughs)']

# Mario: «si algún personaje es estridente, que su risa también lo sea».
ESTRIDENTES = {'komaa', 'raijin', 'inoshishi', 'fenix', 'kabukimaru'}
FIRMA.update({'komaa': 'Raaah!|¡Raaah!', 'fenix': 'Fabulous!|¡Fabulosa!'})
for _k in ESTRIDENTES:
    _f = FIRMA[_k]
    NUEVAS[_k]['risa'] = ['(laughs) (laughs) | (laughs) (laughs)', f"(laughs) {_f.split('|')[0]} | (laughs) {_f.split('|')[1]}"]
