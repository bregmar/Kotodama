// Kotodama RPG en pixel art: clases y poderes de cada héroe (pedido de Mario 2026-12-20).
// Reglas: equipo de 3; cada héroe es de una clase clásica; aprende 6 poderes subiendo de nivel y puede lograr
// 4 poderes definitivos (los mejores del juego). Lleva solo 4 a la vez en los botones (X arriba, Y izquierda,
// A derecha, B abajo). Ningún poder se repite entre héroes.
// Campos: k = m (cuerpo a cuerpo) | r (a distancia) | heal | buff | summon (definitivo con cinemática)
//         p = fuerza; area = one | row | lane | all; lv = nivel en que se aprende (definitivos: def = cómo se logra)
(function () {
  const CLASES = {
    espada: { n: 'Espadachín', arma: 'Katana', rol: 'Golpes rápidos y críticos', col: '#e0485a' },
    guardian: { n: 'Guardián', arma: 'Puños y escudo', rol: 'Recibe los golpes y protege', col: '#3f78e0' },
    lanza: { n: 'Lancero', arma: 'Yari', rol: 'Atraviesa filas y columnas', col: '#e08a3a' },
    monje: { n: 'Monje del viento', arma: 'Shakujō', rol: 'Velocidad y viento, quita turnos', col: '#5a6a9a' },
    sanador: { n: 'Sanador', arma: 'Cuenco de agua', rol: 'Cura y limpia', col: '#3fae6a' },
    mago: { n: 'Hechicero', arma: 'Varita de zorro', rol: 'Magia fuerte a distancia', col: '#ff8a3d' },
    danza: { n: 'Bailarina', arma: 'Abanicos', rol: 'Da fuerza al equipo y confunde', col: '#e0488a' },
    ninja: { n: 'Ninja', arma: 'Kunai', rol: 'Ataca la fila de atrás', col: '#8a5cc8' },
    trueno: { n: 'Mago del trueno', arma: 'Tambor taiko', rol: 'Rayos a todos', col: '#f2b51e' },
    invocador: { n: 'Invocador', arma: 'Perla del mar', rol: 'Llama a espíritus del agua', col: '#1f8fd8' },
    sacerdote: { n: 'Sacerdote del fuego', arma: 'Pluma de fénix', rol: 'Revive y quema', col: '#ff5a2a' }
  };
  // armas definitivas (una por clase)
  const ARMA_DEF = { espada: 'Kusanagi, la Espada del Cielo', guardian: 'Mawashi de Diamante', lanza: 'Tonbokiri, la lanza que corta libélulas', monje: 'Shakujō de las Nubes', sanador: 'Cuenco del Río Eterno', mago: 'Joya de las Nueve Colas', danza: 'Abanicos de Cerezo Eterno', ninja: 'Kunai de Luna Nueva', trueno: 'Taiko del Rey Trueno', invocador: 'Perla Ryūgū', sacerdote: 'Pluma del Sol' };
  const P = (n, k, p, area, fx, lv, desc) => ({ n, k, p, area, fx, lv, desc });
  const D = (n, p, area, fx, def, desc) => ({ n, k: 'summon', p, area, fx, def, desc, ult: 1 });
  const HEROES = {
    kaito: { clase: 'espada', pw: {
      tajo: P('Tajo', 'm', 1, 'one', 'slash', 1, 'Corte básico'), iai: P('Corte Iai', 'm', 1.35, 'one', 'iai', 1, 'Desenvaina veloz, crítico fácil'),
      cruz: P('Cruz de Acero', 'm', .75, 'one', 'cross', 5, 'Dos cortes en cruz'), hojaviento: P('Hoja de Viento', 'r', .8, 'row', 'windblade', 9, 'Onda cortante a una fila'),
      contra: P('Postura Seigan', 'buff', 0, 'self', 'stance', 13, 'Responde cada golpe con un corte'), luna: P('Media Luna', 'm', 1.1, 'row', 'arc', 17, 'Barre toda la fila'),
      tenken: D('Espada del Cielo', 2.6, 'all', 'skysword', 'Templo de la cima (historia)', 'Una espada inmensa cae del cielo'),
      sakuraken: D('Mil Pétalos', 2.2, 'all', 'petals', 'Mazmorra del cerezo', 'Mil cortes entre pétalos'),
      ryuken: D('Corte del Dragón', 2.8, 'one', 'dragonslash', 'Nivel 40', 'Un dragón de acero atraviesa a uno'),
      kotonoha: D('Kotonoha', 2.4, 'all', 'words', 'Capítulo final', 'Su nombre se vuelve espada de luz') } },
    zumian: { clase: 'guardian', pw: {
      empuje: P('Empujón de Sumo', 'm', 1.1, 'one', 'push', 1, 'Empuja y puede aturdir'), shiko: P('Shiko', 'buff', 0, 'self', 'stomp', 1, '¡Atácame a mí! Más defensa'),
      sal: P('Puñado de Sal', 'buff', 0, 'all', 'salt', 6, 'Escudo de sal para todos'), dohyo: P('Pisotón del Dohyō', 'r', .6, 'all', 'quake', 10, 'Terremoto pequeño a todos'),
      abrazo: P('Abrazo de Oso', 'm', 1.3, 'one', 'grab', 14, 'Atrapa y aprieta'), muro: P('Muro de Carne', 'buff', 0, 'all', 'wall', 18, 'Recibe por todos un turno'),
      yokozuna: D('Yokozuna Celestial', 2.3, 'all', 'giantstomp', 'Torneo de la capital', 'Un Zumian gigante pisa desde el cielo'),
      montana: D('Montaña que Avanza', 2.1, 'row', 'mountain', 'Mazmorra de la roca', 'Empuja una montaña sobre la fila'),
      sumoten: D('Abrazo de las Estrellas', 2.5, 'one', 'starhug', 'Nivel 40', 'Lanza al enemigo a la luna'),
      diamante: D('Cuerpo de Diamante', 0, 'all', 'diamond', 'Capítulo final', 'Nadie del equipo recibe daño 2 turnos') } },
    ino: { clase: 'lanza', pw: {
      embestida: P('Embestida', 'm', 1.1, 'one', 'charge', 1, 'Carga con la lanza'), yari: P('Lanza Yari', 'm', 1, 'lane', 'spear', 1, 'Atraviesa una columna'),
      choto: P('Choto-mōshin', 'm', .9, 'row', 'rush', 6, 'Corre sin frenar por la fila'), colmillo: P('Colmillo', 'm', 1.45, 'one', 'fang', 11, 'Golpe fuerte de colmillo'),
      remolino: P('Remolino de Lanza', 'm', .7, 'all', 'spin', 15, 'Gira la lanza contra todos'), barro: P('Revolcón', 'buff', 0, 'self', 'mud', 19, 'Barro que cura y protege'),
      inoyama: D('Jabalí de la Montaña', 2.4, 'all', 'giantboar', 'Bosque de cedros (historia)', 'Un jabalí gigante arrasa el campo'),
      tonbo: D('Corte de Libélula', 2.6, 'lane', 'dragonfly', 'Mazmorra del río', 'La lanza corta hasta el viento'),
      tierra: D('Lanza de la Tierra', 2.2, 'all', 'earthspikes', 'Nivel 40', 'Lanzas de piedra salen del suelo'),
      inomusha: D('Guerrero Jabalí', 2.7, 'one', 'boarwarrior', 'Capítulo final', 'Se vuelve un guerrero de leyenda') } },
    tengu: { clase: 'monje', pw: {
      pluma: P('Pluma Navaja', 'r', .9, 'one', 'feather', 1, 'Plumas afiladas'), kurama: P('Viento de Kurama', 'r', .6, 'row', 'gust', 1, 'Empuja y quita velocidad'),
      torbellino: P('Torbellino', 'r', .7, 'all', 'tornado', 8, 'Remolino a todos'), nariz: P('Orgullo Tengu', 'buff', 0, 'self', 'pride', 12, 'Más velocidad y ataque'),
      shakujo: P('Golpe de Shakujō', 'm', 1.2, 'one', 'staff', 15, 'Golpe con el bastón de anillos'), alas: P('Alas Negras', 'buff', 0, 'all', 'wings', 18, 'El equipo esquiva más'),
      tormenta: D('Tormenta del Tengu', 2.3, 'all', 'storm', 'Monte Kurama', 'Un huracán negro barre el campo'),
      cuervos: D('Mil Cuervos', 2.1, 'all', 'crows', 'Mazmorra de los cuervos', 'Una nube de cuervos'),
      cielo: D('Caída del Cielo', 2.6, 'one', 'skydive', 'Nivel 40', 'Baja desde las nubes como rayo'),
      daitengu: D('Gran Tengu', 2.4, 'all', 'daitengu', 'Capítulo final', 'Aparece el rey de los tengu') } },
    kappa: { clase: 'sanador', pw: {
      chorro: P('Chorro', 'r', .9, 'one', 'water', 1, 'Agua a presión'), cura: P('Agua del Río', 'heal', 1.2, 'one', 'heal', 1, 'Cura a uno'),
      ola: P('Ola', 'r', .6, 'row', 'wave', 7, 'Ola a una fila'), lluvia: P('Lluvia Suave', 'heal', .7, 'all', 'rain', 11, 'Cura a todos'),
      pepino: P('Pepino Fresco', 'buff', 0, 'one', 'cucumber', 14, 'Quita estados malos'), plato: P('Plato de Agua', 'buff', 0, 'self', 'dish', 18, 'Recupera fuerza cada turno'),
      granola: D('Gran Río', 2, 'all', 'river', 'Puente del río (historia)', 'Un río entero cruza el campo'),
      manantial: D('Manantial Eterno', 1.8, 'all', 'spring', 'Mazmorra del manantial', 'Cura y revive a todos'),
      kawa: D('Rey del Río', 2.3, 'one', 'riverking', 'Nivel 40', 'El espíritu del río atrapa a uno'),
      nieblaagua: D('Niebla Sanadora', 1.5, 'all', 'healmist', 'Capítulo final', 'Cura mucho durante 3 turnos') } },
    kitsune: { clase: 'mago', pw: {
      kitsunebi: P('Kitsunebi', 'r', 1, 'one', 'foxfire', 1, 'Fuego de zorro'), espejismo: P('Espejismo', 'buff', 0, 'self', 'mirage', 1, 'Copias que engañan'),
      farolillos: P('Farolillos', 'r', .65, 'row', 'lanterns', 8, 'Fuego a una fila'), hoja: P('Hoja Mágica', 'buff', 0, 'one', 'leaf', 12, 'Disfraza a un aliado'),
      llama: P('Llama Azul', 'r', 1.4, 'one', 'bluefire', 15, 'Fuego frío muy fuerte'), nuevecolas: P('Nueve Colas', 'r', .75, 'all', 'tails', 19, 'Nueve llamas a todos'),
      kyubi: D('Kyūbi', 2.5, 'all', 'kyubi', 'Santuario Inari', 'El zorro de nueve colas despierta'),
      boda: D('Boda del Zorro', 2, 'all', 'foxwedding', 'Mazmorra de la lluvia con sol', 'Desfile de zorros con fuego'),
      luna: D('Luna de Zorro', 2.6, 'one', 'foxmoon', 'Nivel 40', 'La luna llena quema a uno'),
      inari: D('Mil Torii', 2.3, 'all', 'torii', 'Capítulo final', 'Mil torii rojos atrapan a los malos') } },
    geisha: { clase: 'danza', pw: {
      abanico: P('Abanico', 'r', .9, 'one', 'fan', 1, 'Abanico que corta'), sakura: P('Danza Sakura', 'buff', 0, 'all', 'sakura', 1, 'Más ataque al equipo'),
      kanzashi: P('Kanzashi', 'r', 1.2, 'one', 'pin', 9, 'Horquilla lanzada'), sombrilla: P('Sombrilla', 'buff', 0, 'one', 'parasol', 12, 'Protege a un aliado'),
      shamisen: P('Shamisen', 'r', .55, 'all', 'music', 15, 'Música que adormece'), maiko: P('Paso de Maiko', 'buff', 0, 'all', 'step', 18, 'Más velocidad al equipo'),
      danzacerezo: D('Danza del Cerezo', 2, 'all', 'cherrydance', 'Festival de Gion', 'Un árbol de cerezo gigante florece'),
      kabuki: D('Telón de Kabuki', 2.2, 'all', 'kabuki', 'Teatro abandonado', 'Un escenario cae sobre los malos'),
      luna: D('Danza de la Luna', 2.4, 'one', 'moondance', 'Nivel 40', 'Baila sobre la luna'),
      hanami: D('Hanami', 0, 'all', 'hanami', 'Capítulo final', 'El equipo se cura y se hace fuerte') } },
    neko: { clase: 'ninja', pw: {
      garra: P('Garra', 'm', 1, 'one', 'claw', 1, 'Arañazo rápido'), sombra: P('Paso de Sombra', 'm', 1.1, 'one', 'shadowstep', 1, 'Ataca a la fila de atrás'),
      kunai: P('Kunai', 'r', .8, 'one', 'kunai', 7, 'Cuchillo arrojado'), robo: P('Robo', 'm', .6, 'one', 'steal', 11, 'Roba un objeto'),
      milgarras: P('Mil Garras', 'm', .35, 'one', 'claws', 15, 'Cinco arañazos'), humo: P('Bomba de Humo', 'buff', 0, 'all', 'smoke', 18, 'El equipo esquiva'),
      nekomata: D('Nekomata', 2.4, 'all', 'nekomata', 'Callejón de los gatos', 'La gata de dos colas despierta'),
      luna: D('Kunai de Luna Nueva', 2.6, 'one', 'newmoon', 'Mazmorra sin luz', 'Un golpe que no se ve'),
      clones: D('Cien Gatos', 2.1, 'all', 'cats', 'Nivel 40', 'Cien gatos ninja atacan'),
      maneki: D('Maneki Dorado', 1.9, 'all', 'maneki', 'Capítulo final', 'Un gato de oro saluda y aplasta') } },
    raijin: { clase: 'trueno', pw: {
      rayo: P('Rayo', 'r', 1, 'one', 'bolt', 1, 'Un rayo'), trueno: P('Trueno', 'r', .6, 'row', 'thunder', 1, 'Trueno a una fila'),
      taiko: P('Ritmo Taiko', 'buff', 0, 'all', 'drum', 8, 'El equipo actúa antes'), chispas: P('Chispas', 'r', .4, 'all', 'sparks', 12, 'Puede paralizar'),
      nube: P('Nube Negra', 'r', 1.3, 'lane', 'cloud', 15, 'Rayos en una columna'), furia: P('Furia del Cielo', 'buff', 0, 'self', 'fury', 19, 'Más magia'),
      raijintaiko: D('Tambores del Rey Trueno', 2.5, 'all', 'drums', 'Monte del trueno', 'Ocho tambores en el cielo'),
      fujin: D('Viento y Trueno', 2.2, 'all', 'fujin', 'Mazmorra de Fūjin', 'Llama a su hermano Fūjin'),
      lanza: D('Lanza de Rayo', 2.7, 'one', 'boltspear', 'Nivel 40', 'Un rayo gigante atraviesa a uno'),
      tormenta: D('Tormenta Eterna', 2.3, 'all', 'eternal', 'Capítulo final', 'Truenos durante 3 turnos') } },
    ryu: { clase: 'invocador', pw: {
      marea: P('Marea', 'r', .7, 'row', 'tide', 1, 'La marea sube'), perla: P('Perla', 'r', 1.1, 'one', 'pearl', 1, 'Perla brillante'),
      tortuga: P('Llamar Tortuga', 'buff', 0, 'all', 'turtle', 9, 'Escudo de caparazón'), escamas: P('Escamas', 'buff', 0, 'self', 'scales', 12, 'Más defensa'),
      remolino: P('Remolino Marino', 'r', .9, 'lane', 'whirlpool', 16, 'Remolino en una columna'), koi: P('Koi Dorado', 'heal', 1, 'one', 'koi', 19, 'Cura con un pez dorado'),
      ryugu: D('Palacio Ryūgū', 2.2, 'all', 'palace', 'Fondo del mar', 'El palacio del dragón sube del mar'),
      tsunami: D('Tsunami', 2.5, 'all', 'tsunami', 'Mazmorra de la marea', 'Una ola gigante'),
      dragon: D('Dragón Azul', 2.7, 'one', 'bluedragon', 'Nivel 40', 'Se vuelve dragón y muerde'),
      tamatebako: D('Tamatebako', 2, 'all', 'box', 'Capítulo final', 'La caja secreta envejece a los malos') } },
    kodama: { clase: 'sanador', pw: {
      savia: P('Savia', 'heal', 1, 'one', 'sap', 1, 'Cura con savia'), eco: P('Eco', 'r', .8, 'one', 'echo', 1, 'Repite el último golpe'),
      raices: P('Raíces', 'r', .6, 'row', 'roots', 8, 'Atrapan los pies'), semilla: P('Semilla', 'buff', 0, 'one', 'seed', 12, 'Cura un poco cada turno'),
      musgo: P('Cama de Musgo', 'heal', .6, 'all', 'moss', 15, 'Cura a todos'), cascabel: P('Cascabel', 'buff', 0, 'all', 'bell', 19, 'Quita miedo y silencio'),
      bosque: D('Bosque Antiguo', 1.8, 'all', 'forest', 'Bosque de Yakushima', 'Crece un bosque y cura a todos'),
      kodamas: D('Mil Kodamas', 2, 'all', 'spirits', 'Mazmorra del cedro', 'Mil espíritus giran la cabeza'),
      cedro: D('Cedro Milenario', 2.5, 'one', 'cedar', 'Nivel 40', 'Un cedro cae sobre uno'),
      primavera: D('Primavera', 0, 'all', 'spring2', 'Capítulo final', 'Revive a todos con flores') } },
    komaa: { clase: 'guardian', pw: {
      rugido: P('Rugido A', 'buff', 0, 'self', 'roar', 1, '¡Atácame a mí!'), zarpa: P('Zarpa de Piedra', 'm', 1.1, 'one', 'stonepaw', 1, 'Golpe de piedra'),
      bola: P('Bola Sagrada', 'r', .9, 'one', 'ball', 8, 'Lanza su bola de piedra'), guardia: P('Guardia del Templo', 'buff', 0, 'one', 'guard', 13, 'Protege a un aliado'),
      salto: P('Salto de León', 'm', 1.3, 'one', 'leap', 16, 'Salta sobre uno'), melena: P('Melena de Fuego', 'r', .6, 'row', 'mane', 19, 'Fuego de la melena'),
      aun: D('A-Un', 2.4, 'all', 'aun', 'Juntar a A y Un', 'Los dos leones rugen juntos'),
      templo: D('Puerta del Templo', 0, 'all', 'gate', 'Templo de piedra', 'Una puerta sagrada protege al equipo'),
      leon: D('León de Oro', 2.6, 'one', 'goldlion', 'Nivel 40', 'Se vuelve oro y salta'),
      shisa: D('Danza del León', 2.1, 'all', 'liondance', 'Capítulo final', 'La danza del león espanta a todos') } },
    komaun: { clase: 'guardian', pw: {
      escudo: P('Escudo Un', 'buff', 0, 'all', 'shield', 1, 'Escudo para el equipo'), mordida: P('Mordida Cerrada', 'm', 1.1, 'one', 'bite', 1, 'Muerde sin soltar'),
      silencio: P('Boca Cerrada', 'r', .5, 'one', 'hush', 8, 'Quita poderes a uno'), piedra: P('Piel de Piedra', 'buff', 0, 'self', 'stoneskin', 12, 'Mucha defensa'),
      embate: P('Embate', 'm', 1.2, 'row', 'bash', 16, 'Golpe a una fila'), vigilia: P('Vigilia', 'buff', 0, 'self', 'watch', 19, 'Contraataca siempre'),
      unun: D('Último Aliento', 2.2, 'all', 'lastbreath', 'Juntar a A y Un', 'El fin de todas las cosas: Un'),
      muralla: D('Muralla de Piedra', 0, 'all', 'stonewall', 'Castillo de piedra', 'Muro que para 2 golpes'),
      terremoto: D('Pisada de León', 2.3, 'all', 'lionquake', 'Nivel 40', 'La tierra se parte'),
      noche: D('León de Medianoche', 2.6, 'one', 'nightlion', 'Capítulo final', 'Un león de sombra muerde a uno') } },
    fenix: { clase: 'sacerdote', pw: {
      alas: P('Alas de Fuego', 'r', .9, 'one', 'firewing', 1, 'Fuego de alas'), renacer: P('Renacer', 'heal', .4, 'one', 'revive', 1, 'Revive a un caído'),
      ceniza: P('Ceniza Tibia', 'heal', .7, 'all', 'ash', 8, 'Cura a todos un poco'), sol: P('Rayo de Sol', 'r', 1.2, 'one', 'sunray', 12, 'Luz que quema'),
      plumas: P('Lluvia de Plumas', 'r', .55, 'all', 'plumes', 15, 'Plumas de fuego a todos'), llama: P('Llama Interior', 'buff', 0, 'all', 'inner', 19, 'El equipo se levanta solo una vez'),
      hoo: D('Vuelo del Hōō', 2.4, 'all', 'phoenix', 'Templo del fénix', 'El fénix cruza el cielo'),
      amanecer: D('Amanecer', 0, 'all', 'dawn', 'Mazmorra de la noche', 'Revive y cura a todos'),
      sol2: D('Sol de Mediodía', 2.6, 'one', 'noon', 'Nivel 40', 'Un sol cae sobre uno'),
      eterno: D('Fuego Eterno', 2.2, 'all', 'eternalfire', 'Capítulo final', 'Quema durante 3 turnos') } }
  };
  // 4 botones: X arriba, Y izquierda, A derecha, B abajo (como el control)
  const BOTONES = ['X', 'Y', 'A', 'B'];
  window.KRPGX = { CLASES, ARMA_DEF, HEROES, BOTONES };
})();
