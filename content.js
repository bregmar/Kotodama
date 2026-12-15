// Kotodama: contenido de lecciones.
// Inglés por bandas CEFR (Marco Común Europeo) y japonés por niveles JLPT.
// Palabras: "inglés|español|dibujo"   Oraciones: "inglés|español"
// Japonés: "escritura|kana|romaji|español|dibujo"   Oraciones: "japonés|kana|romaji|español"
window.CONTENT = {
en: {
  name: 'Inglés', flag: 'EN', voice: 'en-US',
  bands: [
  { id: 'PreA1', label: 'Pre-A1', title: 'Primeros pasos', units: [
    { t: 'Colores', m: 'capi', w: ['red|rojo|🔴','blue|azul|🔵','green|verde|🟢','yellow|amarillo|🟡','orange|naranja|🟠','purple|morado|🟣','black|negro|⚫','white|blanco|⚪','pink|rosa|🌸','brown|café|🟤'],
      s: ['The apple is red.|La manzana es roja.','My bag is blue.|Mi mochila es azul.','I like green.|Me gusta el verde.'] },
    { t: 'Números', m: 'capi', w: ['one|uno|1️⃣','two|dos|2️⃣','three|tres|3️⃣','four|cuatro|4️⃣','five|cinco|5️⃣','six|seis|6️⃣','seven|siete|7️⃣','eight|ocho|8️⃣','nine|nueve|9️⃣','ten|diez|🔟'],
      s: ['I have two cats.|Tengo dos gatos.','She is eight.|Ella tiene ocho años.','I see five birds.|Veo cinco pájaros.'] },
    { t: 'Animales', m: 'capi', w: ['dog|perro|🐶','cat|gato|🐱','bird|pájaro|🐦','fish|pez|🐟','horse|caballo|🐴','cow|vaca|🐮','rabbit|conejo|🐰','frog|rana|🐸','bear|oso|🐻','duck|pato|🦆'],
      s: ['The dog is happy.|El perro está feliz.','I have a cat.|Tengo un gato.','The frog is green.|La rana es verde.'] },
    { t: 'Familia', m: 'oka', w: ['mom|mamá|👩','dad|papá|👨','brother|hermano|👦','sister|hermana|👧','baby|bebé|👶','grandma|abuela|👵','grandpa|abuelo|👴','family|familia|👪'],
      s: ['This is my mom.|Esta es mi mamá.','I love my family.|Amo a mi familia.','My brother is tall.|Mi hermano es alto.'] },
    { t: 'Cuerpo', m: 'kitsu', w: ['head|cabeza|🙂','eye|ojo|👁️','ear|oreja|👂','nose|nariz|👃','mouth|boca|👄','hand|mano|✋','foot|pie|🦶','arm|brazo|💪','leg|pierna|🦵','hair|pelo|💇'],
      s: ['Touch your nose.|Toca tu nariz.','I have two hands.|Tengo dos manos.','Open your mouth.|Abre la boca.'] },
    { t: 'Comida', m: 'capi', w: ['apple|manzana|🍎','banana|plátano|🍌','bread|pan|🍞','milk|leche|🥛','water|agua|💧','egg|huevo|🥚','rice|arroz|🍚','cake|pastel|🍰','juice|jugo|🧃','cheese|queso|🧀'],
      s: ['I like apples.|Me gustan las manzanas.','Can I have water, please?|¿Me das agua, por favor?','The cake is yummy.|El pastel está rico.'] },
    { t: 'Escuela', m: 'wombi', w: ['book|libro|📕','pencil|lápiz|✏️','pen|pluma|🖊️','teacher|maestro|🧑‍🏫','desk|escritorio|🪑','bag|mochila|🎒','ruler|regla|📏','school|escuela|🏫'],
      s: ['Open your book.|Abre tu libro.','I have a pencil.|Tengo un lápiz.','My teacher is nice.|Mi maestra es amable.'] }
  ]},
  { id: 'A1', label: 'A1', title: 'Principiante', units: [
    { t: 'Saludos', m: 'kitsu', w: ['hello|hola|👋','goodbye|adiós|🙋','please|por favor|🙏','thank you|gracias|💐','sorry|perdón|😔','good morning|buenos días|🌅','good night|buenas noches|🌙','welcome|bienvenido|🤗'],
      s: ['Hello, how are you?|Hola, ¿cómo estás?','I am fine, thank you.|Estoy bien, gracias.','Nice to meet you.|Mucho gusto.','What is your name?|¿Cómo te llamas?'] },
    { t: 'La casa', m: 'capi', w: ['house|casa|🏠','kitchen|cocina|🍳','bedroom|recámara|🛏️','bathroom|baño|🛁','door|puerta|🚪','window|ventana|🪟','table|mesa|🍽️','chair|silla|🪑','bed|cama|🛌','garden|jardín|🌷'],
      s: ['My house is big.|Mi casa es grande.','The cat is under the table.|El gato está debajo de la mesa.','Close the door, please.|Cierra la puerta, por favor.'] },
    { t: 'Ropa', m: 'capi', w: ['shirt|camisa|👕','pants|pantalones|👖','shoes|zapatos|👟','hat|sombrero|👒','dress|vestido|👗','socks|calcetines|🧦','jacket|chamarra|🧥','glasses|lentes|👓'],
      s: ['I am wearing a red shirt.|Llevo una camisa roja.','Where are my shoes?|¿Dónde están mis zapatos?','Put on your jacket.|Ponte la chamarra.'] },
    { t: 'Días y tiempo', m: 'oka', w: ['Monday|lunes|📅','Friday|viernes|🎉','Sunday|domingo|☀️','today|hoy|📍','tomorrow|mañana|➡️','yesterday|ayer|⬅️','week|semana|🗓️','morning|mañana (horas)|🌤️','night|noche|🌙','hour|hora|⏰'],
      s: ['Today is Monday.|Hoy es lunes.','See you tomorrow.|Nos vemos mañana.','I get up at seven.|Me levanto a las siete.'] },
    { t: 'Verbos básicos', m: 'tanu', w: ['eat|comer|🍽️','drink|beber|🥤','play|jugar|⚽','read|leer|📖','write|escribir|✍️','sleep|dormir|😴','run|correr|🏃','swim|nadar|🏊','sing|cantar|🎤','go|ir|🚶'],
      s: ['I eat breakfast every day.|Desayuno todos los días.','We play in the park.|Jugamos en el parque.','She can swim very well.|Ella sabe nadar muy bien.','Do you like to read?|¿Te gusta leer?'] },
    { t: 'Lugares', m: 'oka', w: ['park|parque|🏞️','store|tienda|🏪','hospital|hospital|🏥','beach|playa|🏖️','city|ciudad|🏙️','station|estación|🚉','restaurant|restaurante|🍜','library|biblioteca|📚'],
      s: ['Let\'s go to the park.|Vamos al parque.','The station is near here.|La estación está cerca de aquí.','I buy food at the store.|Compro comida en la tienda.'] },
    { t: 'Describir', m: 'wombi', w: ['big|grande|🐘','small|pequeño|🐭','happy|feliz|😄','sad|triste|😢','hot|caliente|🔥','cold|frío|🧊','fast|rápido|🚀','slow|lento|🐢','new|nuevo|✨','old|viejo|🏚️'],
      s: ['The elephant is big.|El elefante es grande.','I am happy today.|Hoy estoy feliz.','This soup is hot.|Esta sopa está caliente.'] }
  ]},
  { id: 'A2', label: 'A2', title: 'Básico', units: [
    { t: 'Viajes', m: 'oka', w: ['airport|aeropuerto|✈️','ticket|boleto|🎫','passport|pasaporte|🛂','luggage|equipaje|🧳','hotel|hotel|🏨','map|mapa|🗺️','trip|viaje|🧭','arrive|llegar|🛬','leave|salir|🛫','book|reservar|📝'],
      s: ['I booked a hotel near the beach.|Reservé un hotel cerca de la playa.','What time does the train leave?|¿A qué hora sale el tren?','Can you show me on the map?|¿Me lo muestras en el mapa?'] },
    { t: 'De compras', m: 'capi', w: ['price|precio|🏷️','cheap|barato|🪙','expensive|caro|💎','money|dinero|💵','buy|comprar|🛒','sell|vender|🤝','size|talla|📐','try on|probarse|🪞','receipt|recibo|🧾'],
      s: ['How much is this?|¿Cuánto cuesta esto?','Can I try it on?|¿Me lo puedo probar?','It\'s too expensive for me.|Es demasiado caro para mí.'] },
    { t: 'Salud', m: 'kitsu', w: ['doctor|doctor|🩺','medicine|medicina|💊','headache|dolor de cabeza|🤕','fever|fiebre|🤒','cough|tos|😷','tired|cansado|🥱','healthy|sano|🥗','rest|descansar|🛋️'],
      s: ['I have a headache.|Me duele la cabeza.','You should rest today.|Deberías descansar hoy.','Take this medicine twice a day.|Toma esta medicina dos veces al día.'] },
    { t: 'Pasado: verbos irregulares', m: 'tanu', v: ['be|was/were|been|ser / estar','have|had|had|tener','do|did|done|hacer','go|went|gone|ir','see|saw|seen|ver','eat|ate|eaten|comer','come|came|come|venir','get|got|got|obtener','make|made|made|hacer (crear)','take|took|taken|tomar','give|gave|given|dar','buy|bought|bought|comprar'],
      s: ['I went to the beach last summer.|Fui a la playa el verano pasado.','We ate sushi yesterday.|Ayer comimos sushi.','She bought a new phone.|Ella compró un teléfono nuevo.','Did you see the movie?|¿Viste la película?'] },
    { t: 'Clima', m: 'capi', w: ['sunny|soleado|☀️','rainy|lluvioso|🌧️','cloudy|nublado|☁️','windy|ventoso|🌬️','snow|nieve|❄️','storm|tormenta|⛈️','warm|templado|🌡️','umbrella|paraguas|☂️'],
      s: ['It\'s raining, take an umbrella.|Está lloviendo, lleva paraguas.','Tomorrow will be sunny.|Mañana estará soleado.','It snowed a lot last winter.|Nevó mucho el invierno pasado.'] },
    { t: 'Trabajos', m: 'oka', w: ['nurse|enfermera|👩‍⚕️','farmer|granjero|👨‍🌾','cook|cocinero|🧑‍🍳','pilot|piloto|🧑‍✈️','police officer|policía|👮','engineer|ingeniero|👷','artist|artista|🎨','dentist|dentista|🦷'],
      s: ['My mom is a doctor.|Mi mamá es doctora.','I want to be a pilot.|Quiero ser piloto.','What do you do?|¿A qué te dedicas?'] },
    { t: 'Deportes y tiempo libre', m: 'wombi', w: ['soccer|fútbol|⚽','basketball|básquetbol|🏀','bike|bicicleta|🚲','game|juego|🎮','movie|película|🎬','music|música|🎵','hobby|pasatiempo|🧩','team|equipo|👥','win|ganar|🏆','lose|perder|😣'],
      s: ['We won the game!|¡Ganamos el partido!','I ride my bike on weekends.|Ando en bici los fines de semana.','What is your favorite hobby?|¿Cuál es tu pasatiempo favorito?'] }
  ]},
  { id: 'B1', label: 'B1', title: 'Intermedio', units: [
    { t: 'Emociones', m: 'kitsu', w: ['excited|emocionado|🤩','worried|preocupado|😟','proud|orgulloso|🦁','bored|aburrido|😑','nervous|nervioso|😬','surprised|sorprendido|😮','grateful|agradecido|🙏','angry|enojado|😠','relaxed|relajado|😌','disappointed|decepcionado|😞'],
      s: ['I\'m really proud of you.|Estoy muy orgulloso de ti.','She was nervous before the exam.|Estaba nerviosa antes del examen.','Don\'t worry, everything will be fine.|No te preocupes, todo saldrá bien.'] },
    { t: 'Experiencias', m: 'oka', w: ['ever|alguna vez|❓','never|nunca|🚫','already|ya|✅','yet|todavía|⏳','just|acabar de|⚡','since|desde|📌','for|durante|⌛','abroad|en el extranjero|🌍'],
      s: ['Have you ever been to Japan?|¿Has estado alguna vez en Japón?','I have never eaten natto.|Nunca he comido natto.','We have lived here since 2020.|Vivimos aquí desde 2020.','She has just finished her homework.|Ella acaba de terminar su tarea.'] },
    { t: 'Opiniones', m: 'oka', w: ['I think|creo que|💭','agree|estar de acuerdo|👍','disagree|no estar de acuerdo|👎','opinion|opinión|🗣️','reason|razón|🧠','however|sin embargo|↔️','actually|en realidad|💡','probably|probablemente|🎲'],
      s: ['In my opinion, it\'s a great idea.|En mi opinión, es una gran idea.','I agree with you.|Estoy de acuerdo contigo.','I see your point, however I disagree.|Entiendo tu punto, sin embargo no estoy de acuerdo.'] },
    { t: 'Verbos irregulares II', m: 'tanu', v: ['bring|brought|brought|traer','think|thought|thought|pensar','teach|taught|taught|enseñar','catch|caught|caught|atrapar','feel|felt|felt|sentir','keep|kept|kept|mantener','leave|left|left|dejar / salir','meet|met|met|conocer','pay|paid|paid|pagar','send|sent|sent|enviar','speak|spoke|spoken|hablar','write|wrote|written|escribir','forget|forgot|forgotten|olvidar','choose|chose|chosen|elegir'],
      s: ['I forgot my keys at home.|Olvidé mis llaves en casa.','She taught me how to cook.|Ella me enseñó a cocinar.','Have you written the email?|¿Has escrito el correo?'] },
    { t: 'Medio ambiente', m: 'capi', w: ['environment|medio ambiente|🌎','recycle|reciclar|♻️','pollution|contaminación|🏭','energy|energía|⚡','forest|bosque|🌲','ocean|océano|🌊','plastic|plástico|🧴','climate|clima (global)|🌡️','protect|proteger|🛡️','waste|desperdicio|🗑️'],
      s: ['We should recycle more plastic.|Deberíamos reciclar más plástico.','Pollution is a big problem in cities.|La contaminación es un gran problema en las ciudades.'] },
    { t: 'Phrasal verbs I', m: 'tanu', w: ['wake up|despertarse|⏰','give up|rendirse|🏳️','look for|buscar|🔍','find out|averiguar|🕵️','turn on|encender|💡','turn off|apagar|🔌','pick up|recoger|🫴','get on|subirse|🚌','come back|regresar|↩️','look after|cuidar a|🤱'],
      s: ['Don\'t give up!|¡No te rindas!','Can you pick me up at six?|¿Me recoges a las seis?','I\'m looking for my glasses.|Estoy buscando mis lentes.'] },
    { t: 'Tecnología', m: 'wombi', w: ['device|dispositivo|📱','download|descargar|⬇️','password|contraseña|🔑','screen|pantalla|🖥️','battery|batería|🔋','update|actualizar|🔄','search|buscar|🔎','share|compartir|📤'],
      s: ['My battery is almost dead.|Mi batería está casi muerta.','Don\'t share your password.|No compartas tu contraseña.'] }
  ]},
  { id: 'B2', label: 'B2', title: 'Intermedio alto', units: [
    { t: 'Trabajo y negocios', m: 'oka', w: ['deadline|fecha límite|📆','meeting|reunión|🤝','schedule|agenda|🗓️','achieve|lograr|🎯','improve|mejorar|📈','challenge|reto|🧗','skill|habilidad|🛠️','responsible|responsable|🧑‍💼','negotiate|negociar|💬','goal|meta|🏁'],
      s: ['We need to meet the deadline.|Tenemos que cumplir la fecha límite.','Could we reschedule the meeting?|¿Podríamos cambiar la reunión de fecha?','She is responsible for the project.|Ella es responsable del proyecto.'] },
    { t: 'Conectores', m: 'oka', w: ['although|aunque|🔀','therefore|por lo tanto|➡️','moreover|además|➕','despite|a pesar de|🧱','whereas|mientras que|⚖️','unless|a menos que|❗','meanwhile|mientras tanto|⏱️','consequently|en consecuencia|🔗'],
      s: ['Although it was late, we kept working.|Aunque era tarde, seguimos trabajando.','Despite the rain, the game continued.|A pesar de la lluvia, el partido continuó.','I won\'t go unless you come too.|No iré a menos que tú también vengas.'] },
    { t: 'Phrasal verbs II', m: 'tanu', w: ['carry out|llevar a cabo|📋','come up with|ocurrírsele|💡','put off|posponer|⏸️','run out of|quedarse sin|🫙','look forward to|esperar con ganas|🥳','get along with|llevarse bien con|🤗','bring up|sacar un tema|🗨️','figure out|resolver / entender|🧩','set up|organizar / instalar|🧰','break down|descomponerse|🚗'],
      s: ['We ran out of milk.|Nos quedamos sin leche.','I look forward to seeing you.|Tengo ganas de verte.','She came up with a great idea.|A ella se le ocurrió una gran idea.'] },
    { t: 'Ciencia y salud', m: 'kitsu', w: ['research|investigación|🔬','evidence|evidencia|📊','cure|cura|💉','disease|enfermedad|🦠','survey|encuesta|📝','theory|teoría|📐','experiment|experimento|🧪','discover|descubrir|🔭'],
      s: ['The research shows clear evidence.|La investigación muestra evidencia clara.','Scientists discovered a new species.|Los científicos descubrieron una especie nueva.'] },
    { t: 'Expresiones', m: 'capi', w: ['piece of cake|pan comido|🍰','break the ice|romper el hielo|🧊','under the weather|un poco enfermo|🌧️','on the same page|en sintonía|📄','hit the books|ponerse a estudiar|📚','cost an arm and a leg|costar un ojo de la cara|💸','once in a blue moon|muy de vez en cuando|🌕','call it a day|dar por terminado el día|🏁'],
      s: ['This exam is a piece of cake.|Este examen está pan comido.','I\'m feeling a bit under the weather.|Me siento un poco mal.','Let\'s call it a day.|Terminemos por hoy.'] }
  ]},
  { id: 'C1', label: 'C1', title: 'Avanzado', units: [
    { t: 'Vocabulario académico', m: 'wombi', w: ['assess|evaluar|📏','significant|significativo|❗','approach|enfoque|🧭','framework|marco|🖼️','imply|implicar|🔗','outcome|resultado|🎯','sustainable|sostenible|🌱','undermine|socavar|⛏️','enhance|potenciar|✨','feasible|viable|✅'],
      s: ['The results imply a significant change.|Los resultados implican un cambio significativo.','We need a more sustainable approach.|Necesitamos un enfoque más sostenible.'] },
    { t: 'Colocaciones', m: 'oka', w: ['make a decision|tomar una decisión|⚖️','pay attention|prestar atención|👀','take a risk|arriesgarse|🎲','raise awareness|crear conciencia|📣','meet a need|satisfacer una necesidad|🧩','draw a conclusion|sacar una conclusión|🧠','bear in mind|tener en cuenta|📌','come to terms with|aceptar|🕊️'],
      s: ['Bear in mind that time is limited.|Ten en cuenta que el tiempo es limitado.','It took her years to come to terms with it.|Le tomó años aceptarlo.'] },
    { t: 'Matices', m: 'kitsu', w: ['reluctant|reacio|🙅','eager|ansioso (con ganas)|🙋','subtle|sutil|🪶','blunt|directo / brusco|🔨','thorough|minucioso|🔍','vague|vago / impreciso|🌫️','resilient|resiliente|🌿','meticulous|meticuloso|🧵'],
      s: ['He was reluctant to admit his mistake.|Él se resistía a admitir su error.','She gave a thorough explanation.|Ella dio una explicación minuciosa.'] }
  ]},
  { id: 'C2', label: 'C2', title: 'Maestría', units: [
    { t: 'Registro formal', m: 'oka', w: ['notwithstanding|no obstante|⚖️','hitherto|hasta ahora|⏮️','albeit|aunque (formal)|🪢','henceforth|de ahora en adelante|⏭️','inasmuch as|en la medida en que|📐','whereby|por el cual|🔧'],
      s: ['The plan, albeit ambitious, is feasible.|El plan, aunque ambicioso, es viable.','Henceforth, all reports must be signed.|De ahora en adelante, todos los informes deben firmarse.'] },
    { t: 'Expresiones avanzadas', m: 'capi', w: ['a blessing in disguise|no hay mal que por bien no venga|🎁','to cut corners|hacer algo a medias|✂️','the tip of the iceberg|la punta del iceberg|🧊','to play devil\'s advocate|hacer de abogado del diablo|😈','to read between the lines|leer entre líneas|📜','to have a chip on one\'s shoulder|estar resentido|🪵'],
      s: ['Losing that job was a blessing in disguise.|Perder ese trabajo fue una bendición disfrazada.','Let me play devil\'s advocate for a moment.|Déjame hacer de abogado del diablo un momento.'] }
  ]}
  ]
},
ja: {
  name: 'Japonés', flag: 'JA', voice: 'ja-JP',
  bands: [
  { id: 'Kana', label: 'Kana', title: 'Hiragana y katakana', units: [
    { t: 'Hiragana あ〜そ', m: 'wombi', k: ['あ|a','い|i','う|u','え|e','お|o','か|ka','き|ki','く|ku','け|ke','こ|ko','さ|sa','し|shi','す|su','せ|se','そ|so'] },
    { t: 'Hiragana た〜ほ', m: 'wombi', k: ['た|ta','ち|chi','つ|tsu','て|te','と|to','な|na','に|ni','ぬ|nu','ね|ne','の|no','は|ha','ひ|hi','ふ|fu','へ|he','ほ|ho'] },
    { t: 'Hiragana ま〜ん', m: 'wombi', k: ['ま|ma','み|mi','む|mu','め|me','も|mo','や|ya','ゆ|yu','よ|yo','ら|ra','り|ri','る|ru','れ|re','ろ|ro','わ|wa','を|wo','ん|n'] },
    { t: 'Katakana ア〜ト', m: 'wombi', k: ['ア|a','イ|i','ウ|u','エ|e','オ|o','カ|ka','キ|ki','ク|ku','ケ|ke','コ|ko','サ|sa','シ|shi','ス|su','セ|se','ソ|so','タ|ta','チ|chi','ツ|tsu','テ|te','ト|to'] },
    { t: 'Katakana ナ〜ン', m: 'wombi', k: ['ナ|na','ニ|ni','ヌ|nu','ネ|ne','ノ|no','ハ|ha','ヒ|hi','フ|fu','ヘ|he','ホ|ho','マ|ma','ミ|mi','ム|mu','メ|me','モ|mo','ヤ|ya','ユ|yu','ヨ|yo','ラ|ra','リ|ri','ル|ru','レ|re','ロ|ro','ワ|wa','ン|n'] }
  ]},
  { id: 'N5', label: 'N5', title: 'Principiante', units: [
    { t: 'Saludos', m: 'kitsu', w: ['おはよう|おはよう|ohayou|buenos días|🌅','こんにちは|こんにちは|konnichiwa|hola / buenas tardes|👋','こんばんは|こんばんは|konbanwa|buenas noches (saludo)|🌙','ありがとう|ありがとう|arigatou|gracias|🙏','すみません|すみません|sumimasen|disculpe|🙇','さようなら|さようなら|sayounara|adiós|👋','おやすみ|おやすみ|oyasumi|buenas noches (al dormir)|😴','はじめまして|はじめまして|hajimemashite|mucho gusto|🤝'],
      s: ['はじめまして、マリオです。|はじめまして、まりおです。|hajimemashite, mario desu.|Mucho gusto, soy Mario.','よろしくおねがいします。|よろしくおねがいします。|yoroshiku onegaishimasu.|Encantado, cuento contigo.','ありがとうございます。|ありがとうございます。|arigatou gozaimasu.|Muchas gracias.'] },
    { t: 'Números', m: 'capi', w: ['一|いち|ichi|uno|1️⃣','二|に|ni|dos|2️⃣','三|さん|san|tres|3️⃣','四|よん|yon|cuatro|4️⃣','五|ご|go|cinco|5️⃣','六|ろく|roku|seis|6️⃣','七|なな|nana|siete|7️⃣','八|はち|hachi|ocho|8️⃣','九|きゅう|kyuu|nueve|9️⃣','十|じゅう|juu|diez|🔟','百|ひゃく|hyaku|cien|💯','円|えん|en|yen|💴'],
      s: ['これはいくらですか。|これはいくらですか。|kore wa ikura desu ka.|¿Cuánto cuesta esto?','三百円です。|さんびゃくえんです。|sanbyaku en desu.|Son trescientos yenes.'] },
    { t: 'Familia', m: 'oka', w: ['家族|かぞく|kazoku|familia|👪','父|ちち|chichi|mi papá|👨','母|はは|haha|mi mamá|👩','兄|あに|ani|mi hermano mayor|👦','姉|あね|ane|mi hermana mayor|👧','弟|おとうと|otouto|hermano menor|🧒','妹|いもうと|imouto|hermana menor|👧','子ども|こども|kodomo|niño / hijos|🧒','妻|つま|tsuma|mi esposa|💑','夫|おっと|otto|mi esposo|💑'],
      s: ['私の家族は四人です。|わたしのかぞくはよにんです。|watashi no kazoku wa yonin desu.|Mi familia es de cuatro personas.','子どもが二人います。|こどもがふたりいます。|kodomo ga futari imasu.|Tengo dos hijos.'] },
    { t: 'Comida', m: 'capi', w: ['ご飯|ごはん|gohan|arroz / comida|🍚','水|みず|mizu|agua|💧','お茶|おちゃ|ocha|té|🍵','魚|さかな|sakana|pescado|🐟','肉|にく|niku|carne|🥩','野菜|やさい|yasai|verduras|🥬','卵|たまご|tamago|huevo|🥚','パン|ぱん|pan|pan|🍞','おいしい|おいしい|oishii|rico / delicioso|😋','食べ物|たべもの|tabemono|comida|🍱'],
      s: ['いただきます。|いただきます。|itadakimasu.|Buen provecho (antes de comer).','このラーメンはおいしいです。|このらーめんはおいしいです。|kono raamen wa oishii desu.|Este ramen está delicioso.','お水をください。|おみずをください。|omizu o kudasai.|Agua, por favor.'] },
    { t: 'Verbos ます', m: 'tanu', jv: ['食べる|たべる|taberu|comer|たべます|たべて','飲む|のむ|nomu|beber|のみます|のんで','行く|いく|iku|ir|いきます|いって','来る|くる|kuru|venir|きます|きて','見る|みる|miru|ver|みます|みて','する|する|suru|hacer|します|して','書く|かく|kaku|escribir|かきます|かいて','話す|はなす|hanasu|hablar|はなします|はなして','読む|よむ|yomu|leer|よみます|よんで','買う|かう|kau|comprar|かいます|かって','寝る|ねる|neru|dormir|ねます|ねて','起きる|おきる|okiru|levantarse|おきます|おきて'],
      s: ['毎朝コーヒーを飲みます。|まいあさこーひーをのみます。|maiasa koohii o nomimasu.|Tomo café cada mañana.','明日、東京に行きます。|あした、とうきょうにいきます。|ashita, toukyou ni ikimasu.|Mañana voy a Tokio.','日本語を話します。|にほんごをはなします。|nihongo o hanashimasu.|Hablo japonés.'] },
    { t: 'Lugares', m: 'oka', w: ['駅|えき|eki|estación|🚉','学校|がっこう|gakkou|escuela|🏫','病院|びょういん|byouin|hospital|🏥','店|みせ|mise|tienda|🏪','家|いえ|ie|casa|🏠','会社|かいしゃ|kaisha|empresa|🏢','神社|じんじゃ|jinja|santuario sintoísta|⛩️','お寺|おてら|otera|templo budista|🛕','トイレ|といれ|toire|baño|🚻'],
      s: ['駅はどこですか。|えきはどこですか。|eki wa doko desu ka.|¿Dónde está la estación?','トイレはあそこです。|といれはあそこです。|toire wa asoko desu.|El baño está allá.'] },
    { t: 'Tiempo', m: 'capi', w: ['今日|きょう|kyou|hoy|📍','明日|あした|ashita|mañana|➡️','昨日|きのう|kinou|ayer|⬅️','今|いま|ima|ahora|⏱️','朝|あさ|asa|mañana (horas)|🌅','夜|よる|yoru|noche|🌙','時間|じかん|jikan|tiempo / horas|⏰','毎日|まいにち|mainichi|todos los días|🔁'],
      s: ['今、何時ですか。|いま、なんじですか。|ima, nanji desu ka.|¿Qué hora es?','毎日、日本語を勉強します。|まいにち、にほんごをべんきょうします。|mainichi, nihongo o benkyou shimasu.|Estudio japonés todos los días.'] },
    { t: 'Adjetivos', m: 'wombi', w: ['大きい|おおきい|ookii|grande|🐘','小さい|ちいさい|chiisai|pequeño|🐭','高い|たかい|takai|caro / alto|🗼','安い|やすい|yasui|barato|🪙','暑い|あつい|atsui|caluroso|🔥','寒い|さむい|samui|frío (clima)|🥶','新しい|あたらしい|atarashii|nuevo|✨','古い|ふるい|furui|viejo (cosas)|🏚️','楽しい|たのしい|tanoshii|divertido|🎉','難しい|むずかしい|muzukashii|difícil|🧗'],
      s: ['今日は暑いですね。|きょうはあついですね。|kyou wa atsui desu ne.|Hoy hace calor, ¿verdad?','日本語は楽しいです。|にほんごはたのしいです。|nihongo wa tanoshii desu.|El japonés es divertido.'] }
  ]},
  { id: 'N4', label: 'N4', title: 'Básico', units: [
    { t: 'En el médico', m: 'kitsu', w: ['薬|くすり|kusuri|medicina|💊','熱|ねつ|netsu|fiebre|🤒','頭|あたま|atama|cabeza|🙂','痛い|いたい|itai|duele|🤕','風邪|かぜ|kaze|resfriado|🤧','医者|いしゃ|isha|médico|🩺','元気|げんき|genki|sano / con energía|💪','休む|やすむ|yasumu|descansar|🛋️'],
      s: ['頭が痛いです。|あたまがいたいです。|atama ga itai desu.|Me duele la cabeza.','薬を飲んでください。|くすりをのんでください。|kusuri o nonde kudasai.|Tome la medicina, por favor.'] },
    { t: 'Forma て', m: 'tanu', jv: ['待つ|まつ|matsu|esperar|まちます|まって','使う|つかう|tsukau|usar|つかいます|つかって','作る|つくる|tsukuru|hacer / cocinar|つくります|つくって','持つ|もつ|motsu|tener / cargar|もちます|もって','教える|おしえる|oshieru|enseñar|おしえます|おしえて','覚える|おぼえる|oboeru|memorizar|おぼえます|おぼえて','遊ぶ|あそぶ|asobu|jugar|あそびます|あそんで','泳ぐ|およぐ|oyogu|nadar|およぎます|およいで','帰る|かえる|kaeru|regresar a casa|かえります|かえって','聞く|きく|kiku|escuchar / preguntar|ききます|きいて'],
      s: ['ちょっと待ってください。|ちょっとまってください。|chotto matte kudasai.|Espere un momento, por favor.','ここで写真を撮ってもいいですか。|ここでしゃしんをとってもいいですか。|koko de shashin o tottemo ii desu ka.|¿Puedo tomar fotos aquí?','教えてくれてありがとう。|おしえてくれてありがとう。|oshiete kurete arigatou.|Gracias por enseñarme.'] },
    { t: 'Viaje en Japón', m: 'oka', w: ['電車|でんしゃ|densha|tren|🚃','切符|きっぷ|kippu|boleto|🎫','予約|よやく|yoyaku|reservación|📝','旅行|りょこう|ryokou|viaje|🧳','地図|ちず|chizu|mapa|🗺️','空港|くうこう|kuukou|aeropuerto|✈️','温泉|おんせん|onsen|aguas termales|♨️','乗り換え|のりかえ|norikae|transbordo|🔁'],
      s: ['京都までの切符を一枚ください。|きょうとまでのきっぷをいちまいください。|kyouto made no kippu o ichimai kudasai.|Un boleto a Kioto, por favor.','温泉に行ったことがあります。|おんせんにいったことがあります。|onsen ni itta koto ga arimasu.|He ido a unas aguas termales.'] },
    { t: 'Sentimientos', m: 'kitsu', w: ['嬉しい|うれしい|ureshii|contento|😄','悲しい|かなしい|kanashii|triste|😢','怖い|こわい|kowai|da miedo|😱','寂しい|さびしい|sabishii|solo / nostálgico|🥺','恥ずかしい|はずかしい|hazukashii|vergonzoso|😳','心配|しんぱい|shinpai|preocupación|😟','好き|すき|suki|gustar|❤️','嫌い|きらい|kirai|no gustar|💔'],
      s: ['会えて嬉しいです。|あえてうれしいです。|aete ureshii desu.|Me alegra verte.','心配しないで。|しんぱいしないで。|shinpai shinaide.|No te preocupes.'] }
  ]},
  { id: 'N3', label: 'N3', title: 'Intermedio', units: [
    { t: 'Trabajo', m: 'oka', w: ['会議|かいぎ|kaigi|reunión|🤝','締め切り|しめきり|shimekiri|fecha límite|📆','経験|けいけん|keiken|experiencia|🧗','説明|せつめい|setsumei|explicación|🗣️','準備|じゅんび|junbi|preparación|🧰','相談|そうだん|soudan|consulta|💬','担当|たんとう|tantou|encargado|🧑‍💼','努力|どりょく|doryoku|esfuerzo|💪'],
      s: ['締め切りに間に合いそうです。|しめきりにまにあいそうです。|shimekiri ni maniaisou desu.|Parece que llegaremos a tiempo a la fecha límite.','ちょっと相談してもいいですか。|ちょっとそうだんしてもいいですか。|chotto soudan shitemo ii desu ka.|¿Puedo consultarte algo?'] },
    { t: 'Keigo básico', m: 'kitsu', w: ['いらっしゃる|いらっしゃる|irassharu|estar / venir (honorífico)|🙇','召し上がる|めしあがる|meshiagaru|comer (honorífico)|🍱','おっしゃる|おっしゃる|ossharu|decir (honorífico)|🗣️','伺う|うかがう|ukagau|visitar / preguntar (humilde)|🚪','申す|もうす|mousu|decir / llamarse (humilde)|🙏','拝見する|はいけんする|haiken suru|ver (humilde)|👀'],
      s: ['先生はいらっしゃいますか。|せんせいはいらっしゃいますか。|sensei wa irasshaimasu ka.|¿Está el doctor/profesor?','マリオと申します。|まりおともうします。|mario to moushimasu.|Me llamo Mario (humilde).'] },
    { t: 'Sociedad', m: 'capi', w: ['社会|しゃかい|shakai|sociedad|🏙️','環境|かんきょう|kankyou|medio ambiente|🌎','文化|ぶんか|bunka|cultura|🎎','習慣|しゅうかん|shuukan|costumbre|🔁','意見|いけん|iken|opinión|💭','問題|もんだい|mondai|problema|❓','解決|かいけつ|kaiketsu|solución|✅','増える|ふえる|fueru|aumentar|📈'],
      s: ['日本の文化に興味があります。|にほんのぶんかにきょうみがあります。|nihon no bunka ni kyoumi ga arimasu.|Me interesa la cultura japonesa.'] }
  ]},
  { id: 'N2', label: 'N2', title: 'Intermedio alto', units: [
    { t: 'Noticias', m: 'oka', w: ['政府|せいふ|seifu|gobierno|🏛️','経済|けいざい|keizai|economía|💹','影響|えいきょう|eikyou|influencia|🌊','傾向|けいこう|keikou|tendencia|📊','対策|たいさく|taisaku|medidas|🛡️','状況|じょうきょう|joukyou|situación|🧭','原因|げんいん|gen\'in|causa|🔎','結果|けっか|kekka|resultado|🎯'],
      s: ['少子化の影響は大きい。|しょうしかのえいきょうはおおきい。|shoushika no eikyou wa ookii.|El impacto de la baja natalidad es grande.'] },
    { t: 'Medicina', m: 'kitsu', w: ['手術|しゅじゅつ|shujutsu|cirugía|🏥','診察|しんさつ|shinsatsu|consulta médica|🩺','症状|しょうじょう|shoujou|síntoma|🤒','検査|けんさ|kensa|examen médico|🔬','治療|ちりょう|chiryou|tratamiento|💉','患者|かんじゃ|kanja|paciente|🛏️','腎臓|じんぞう|jinzou|riñón|🫘','膀胱|ぼうこう|boukou|vejiga|💧'],
      s: ['検査の結果を説明します。|けんさのけっかをせつめいします。|kensa no kekka o setsumei shimasu.|Le explico el resultado del examen.','どんな症状がありますか。|どんなしょうじょうがありますか。|donna shoujou ga arimasu ka.|¿Qué síntomas tiene?'] }
  ]},
  { id: 'N1', label: 'N1', title: 'Maestría', units: [
    { t: 'Lenguaje formal', m: 'oka', w: ['顕著|けんちょ|kencho|notable|❗','懸念|けねん|kenen|preocupación|😟','踏まえる|ふまえる|fumaeru|tomar en cuenta|👣','見込み|みこみ|mikomi|perspectiva|🔭','携わる|たずさわる|tazusawaru|participar en|🤲','覆す|くつがえす|kutsugaesu|revertir|🔄'],
      s: ['現状を踏まえて判断する。|げんじょうをふまえてはんだんする。|genjou o fumaete handan suru.|Decidir tomando en cuenta la situación actual.'] }
  ]}
  ]
}
};
