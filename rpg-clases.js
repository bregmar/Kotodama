// Kotodama RPG en pixel art: clases y poderes de cada héroe (pedido de Mario 2026-12-20).
// Reglas: equipo de 3; cada héroe es de una clase clásica; aprende 6 poderes subiendo de nivel y puede lograr
// 4 poderes definitivos (los mejores del juego). Lleva solo 4 a la vez en los botones (X arriba, Y izquierda,
// A derecha, B abajo). Ningún poder se repite entre héroes.
// Campos: k = m (cuerpo a cuerpo) | r (a distancia) | heal | buff | summon (definitivo con cinemática)
//         p = fuerza; area = one | row | lane | all; lv = nivel en que se aprende (1, 2, 5, 10, 16, 24; ver rpg-balance.js); definitivos: def = mazmorra especial donde se logra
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
      tajo: P('Tajo', 'm', 1, 'one', 'slash', 1, 'Corte básico'), iai: P('Corte Iai', 'm', 1.35, 'one', 'iai', 2, 'Desenvaina veloz, crítico fácil'),
      cruz: P('Cruz de Acero', 'm', .75, 'one', 'cross', 5, 'Dos cortes en cruz'), hojaviento: P('Hoja de Viento', 'r', .8, 'row', 'windblade', 10, 'Onda cortante a una fila'),
      contra: P('Postura Seigan', 'buff', 0, 'self', 'stance', 16, 'Responde cada golpe con un corte'), luna: P('Media Luna', 'm', 1.1, 'row', 'arc', 24, 'Barre toda la fila'),
      tenken: D('Espada del Cielo', 2.6, 'all', 'skysword', 'Santuario de Kaito, piso 1', 'Una espada inmensa cae del cielo'),
      sakuraken: D('Mil Pétalos', 2.2, 'all', 'petals', 'Santuario de Kaito, piso 2', 'Mil cortes entre pétalos'),
      ryuken: D('Corte del Dragón', 2.8, 'one', 'dragonslash', 'Santuario de Kaito, piso 3', 'Un dragón de acero atraviesa a uno'),
      kotonoha: D('Kotonoha', 2.4, 'all', 'words', 'Santuario de Kaito, piso 4', 'Su nombre se vuelve espada de luz') } },
    zumian: { clase: 'guardian', pw: {
      empuje: P('Empujón de Sumo', 'm', 1.1, 'one', 'push', 1, 'Empuja y puede aturdir'), shiko: P('Shiko', 'buff', 0, 'self', 'stomp', 2, '¡Atácame a mí! Más defensa'),
      sal: P('Puñado de Sal', 'buff', 0, 'all', 'salt', 5, 'Escudo de sal para todos'), dohyo: P('Pisotón del Dohyō', 'r', .6, 'all', 'quake', 10, 'Terremoto pequeño a todos'),
      abrazo: P('Abrazo de Oso', 'm', 1.3, 'one', 'grab', 16, 'Atrapa y aprieta'), muro: P('Muro de Carne', 'buff', 0, 'all', 'wall', 24, 'Recibe por todos un turno'),
      yokozuna: D('Yokozuna Celestial', 2.3, 'all', 'giantstomp', 'Santuario de Zumian, piso 1', 'Un Zumian gigante pisa desde el cielo'),
      montana: D('Montaña que Avanza', 2.1, 'row', 'mountain', 'Santuario de Zumian, piso 2', 'Empuja una montaña sobre la fila'),
      sumoten: D('Abrazo de las Estrellas', 2.5, 'one', 'starhug', 'Santuario de Zumian, piso 3', 'Lanza al enemigo a la luna'),
      diamante: D('Cuerpo de Diamante', 0, 'all', 'diamond', 'Santuario de Zumian, piso 4', 'Nadie del equipo recibe daño 2 turnos') } },
    ino: { clase: 'lanza', pw: {
      embestida: P('Embestida', 'm', 1.1, 'one', 'charge', 1, 'Carga con la lanza'), yari: P('Lanza Yari', 'm', 1, 'lane', 'spear', 2, 'Atraviesa una columna'),
      choto: P('Choto-mōshin', 'm', .9, 'row', 'rush', 5, 'Corre sin frenar por la fila'), colmillo: P('Colmillo', 'm', 1.45, 'one', 'fang', 10, 'Golpe fuerte de colmillo'),
      remolino: P('Remolino de Lanza', 'm', .7, 'all', 'spin', 16, 'Gira la lanza contra todos'), barro: P('Revolcón', 'buff', 0, 'self', 'mud', 24, 'Barro que cura y protege'),
      inoyama: D('Jabalí de la Montaña', 2.4, 'all', 'giantboar', 'Santuario de Ino, piso 1', 'Un jabalí gigante arrasa el campo'),
      tonbo: D('Corte de Libélula', 2.6, 'lane', 'dragonfly', 'Santuario de Ino, piso 2', 'La lanza corta hasta el viento'),
      tierra: D('Lanza de la Tierra', 2.2, 'all', 'earthspikes', 'Santuario de Ino, piso 3', 'Lanzas de piedra salen del suelo'),
      inomusha: D('Guerrero Jabalí', 2.7, 'one', 'boarwarrior', 'Santuario de Ino, piso 4', 'Se vuelve un guerrero de leyenda') } },
    tengu: { clase: 'monje', pw: {
      pluma: P('Pluma Navaja', 'r', .9, 'one', 'feather', 1, 'Plumas afiladas'), kurama: P('Viento de Kurama', 'r', .6, 'row', 'gust', 2, 'Empuja y quita velocidad'),
      torbellino: P('Torbellino', 'r', .7, 'all', 'tornado', 5, 'Remolino a todos'), nariz: P('Orgullo Tengu', 'buff', 0, 'self', 'pride', 10, 'Más velocidad y ataque'),
      shakujo: P('Golpe de Shakujō', 'm', 1.2, 'one', 'staff', 16, 'Golpe con el bastón de anillos'), alas: P('Alas Negras', 'buff', 0, 'all', 'wings', 24, 'El equipo esquiva más'),
      tormenta: D('Tormenta del Tengu', 2.3, 'all', 'storm', 'Santuario de Kurogane, piso 1', 'Un huracán negro barre el campo'),
      cuervos: D('Mil Cuervos', 2.1, 'all', 'crows', 'Santuario de Kurogane, piso 2', 'Una nube de cuervos'),
      cielo: D('Caída del Cielo', 2.6, 'one', 'skydive', 'Santuario de Kurogane, piso 3', 'Baja desde las nubes como rayo'),
      daitengu: D('Gran Tengu', 2.4, 'all', 'daitengu', 'Santuario de Kurogane, piso 4', 'Aparece el rey de los tengu') } },
    kappa: { clase: 'sanador', pw: {
      chorro: P('Chorro', 'r', .9, 'one', 'water', 1, 'Agua a presión'), cura: P('Agua del Río', 'heal', 1.2, 'one', 'heal', 2, 'Cura a uno'),
      ola: P('Ola', 'r', .6, 'row', 'wave', 5, 'Ola a una fila'), lluvia: P('Lluvia Suave', 'heal', .7, 'all', 'rain', 10, 'Cura a todos'),
      pepino: P('Pepino Fresco', 'buff', 0, 'one', 'cucumber', 16, 'Quita estados malos'), plato: P('Plato de Agua', 'buff', 0, 'self', 'dish', 24, 'Recupera fuerza cada turno'),
      granola: D('Gran Río', 2, 'all', 'river', 'Santuario de Kawatarō, piso 1', 'Un río entero cruza el campo'),
      manantial: D('Manantial Eterno', 1.8, 'all', 'spring', 'Santuario de Kawatarō, piso 2', 'Cura y revive a todos'),
      kawa: D('Rey del Río', 2.3, 'one', 'riverking', 'Santuario de Kawatarō, piso 3', 'El espíritu del río atrapa a uno'),
      nieblaagua: D('Niebla Sanadora', 1.5, 'all', 'healmist', 'Santuario de Kawatarō, piso 4', 'Cura mucho durante 3 turnos') } },
    kitsune: { clase: 'mago', pw: {
      kitsunebi: P('Kitsunebi', 'r', 1, 'one', 'foxfire', 1, 'Fuego de zorro'), espejismo: P('Espejismo', 'buff', 0, 'self', 'mirage', 2, 'Copias que engañan'),
      farolillos: P('Farolillos', 'r', .65, 'row', 'lanterns', 5, 'Fuego a una fila'), hoja: P('Hoja Mágica', 'buff', 0, 'one', 'leaf', 10, 'Disfraza a un aliado'),
      llama: P('Llama Azul', 'r', 1.4, 'one', 'bluefire', 16, 'Fuego frío muy fuerte'), nuevecolas: P('Nueve Colas', 'r', .75, 'all', 'tails', 24, 'Nueve llamas a todos'),
      kyubi: D('Kyūbi', 2.5, 'all', 'kyubi', 'Santuario de Hoshi, piso 1', 'El zorro de nueve colas despierta'),
      boda: D('Boda del Zorro', 2, 'all', 'foxwedding', 'Santuario de Hoshi, piso 2', 'Desfile de zorros con fuego'),
      luna: D('Luna de Zorro', 2.6, 'one', 'foxmoon', 'Santuario de Hoshi, piso 3', 'La luna llena quema a uno'),
      inari: D('Mil Torii', 2.3, 'all', 'torii', 'Santuario de Hoshi, piso 4', 'Mil torii rojos atrapan a los malos') } },
    geisha: { clase: 'danza', pw: {
      abanico: P('Abanico', 'r', .9, 'one', 'fan', 1, 'Abanico que corta'), sakura: P('Danza Sakura', 'buff', 0, 'all', 'sakura', 2, 'Más ataque al equipo'),
      kanzashi: P('Kanzashi', 'r', 1.2, 'one', 'pin', 5, 'Horquilla lanzada'), sombrilla: P('Sombrilla', 'buff', 0, 'one', 'parasol', 10, 'Protege a un aliado'),
      shamisen: P('Shamisen', 'r', .55, 'all', 'music', 16, 'Música que adormece'), maiko: P('Paso de Maiko', 'buff', 0, 'all', 'step', 24, 'Más velocidad al equipo'),
      danzacerezo: D('Danza del Cerezo', 2, 'all', 'cherrydance', 'Santuario de Kiyo, piso 1', 'Un árbol de cerezo gigante florece'),
      kabuki: D('Telón de Kabuki', 2.2, 'all', 'kabuki', 'Santuario de Kiyo, piso 2', 'Un escenario cae sobre los malos'),
      luna: D('Danza de la Luna', 2.4, 'one', 'moondance', 'Santuario de Kiyo, piso 3', 'Baila sobre la luna'),
      hanami: D('Hanami', 0, 'all', 'hanami', 'Santuario de Kiyo, piso 4', 'El equipo se cura y se hace fuerte') } },
    neko: { clase: 'ninja', pw: {
      garra: P('Garra', 'm', 1, 'one', 'claw', 1, 'Arañazo rápido'), sombra: P('Paso de Sombra', 'm', 1.1, 'one', 'shadowstep', 2, 'Ataca a la fila de atrás'),
      kunai: P('Kunai', 'r', .8, 'one', 'kunai', 5, 'Cuchillo arrojado'), robo: P('Robo', 'm', .6, 'one', 'steal', 10, 'Roba un objeto'),
      milgarras: P('Mil Garras', 'm', .35, 'one', 'claws', 16, 'Cinco arañazos'), humo: P('Bomba de Humo', 'buff', 0, 'all', 'smoke', 24, 'El equipo esquiva'),
      nekomata: D('Nekomata', 2.4, 'all', 'nekomata', 'Santuario de Tama, piso 1', 'La gata de dos colas despierta'),
      luna: D('Kunai de Luna Nueva', 2.6, 'one', 'newmoon', 'Santuario de Tama, piso 2', 'Un golpe que no se ve'),
      clones: D('Cien Gatos', 2.1, 'all', 'cats', 'Santuario de Tama, piso 3', 'Cien gatos ninja atacan'),
      maneki: D('Maneki Dorado', 1.9, 'all', 'maneki', 'Santuario de Tama, piso 4', 'Un gato de oro saluda y aplasta') } },
    raijin: { clase: 'trueno', pw: {
      rayo: P('Rayo', 'r', 1, 'one', 'bolt', 1, 'Un rayo'), trueno: P('Trueno', 'r', .6, 'row', 'thunder', 2, 'Trueno a una fila'),
      taiko: P('Ritmo Taiko', 'buff', 0, 'all', 'drum', 5, 'El equipo actúa antes'), chispas: P('Chispas', 'r', .4, 'all', 'sparks', 10, 'Puede paralizar'),
      nube: P('Nube Negra', 'r', 1.3, 'lane', 'cloud', 16, 'Rayos en una columna'), furia: P('Furia del Cielo', 'buff', 0, 'self', 'fury', 24, 'Más magia'),
      raijintaiko: D('Tambores del Rey Trueno', 2.5, 'all', 'drums', 'Santuario de Raijin, piso 1', 'Ocho tambores en el cielo'),
      fujin: D('Viento y Trueno', 2.2, 'all', 'fujin', 'Santuario de Raijin, piso 2', 'Llama a su hermano Fūjin'),
      lanza: D('Lanza de Rayo', 2.7, 'one', 'boltspear', 'Santuario de Raijin, piso 3', 'Un rayo gigante atraviesa a uno'),
      tormenta: D('Tormenta Eterna', 2.3, 'all', 'eternal', 'Santuario de Raijin, piso 4', 'Truenos durante 3 turnos') } },
    ryu: { clase: 'invocador', pw: {
      marea: P('Marea', 'r', .7, 'row', 'tide', 1, 'La marea sube'), perla: P('Perla', 'r', 1.1, 'one', 'pearl', 2, 'Perla brillante'),
      tortuga: P('Llamar Tortuga', 'buff', 0, 'all', 'turtle', 5, 'Escudo de caparazón'), escamas: P('Escamas', 'buff', 0, 'self', 'scales', 10, 'Más defensa'),
      remolino: P('Remolino Marino', 'r', .9, 'lane', 'whirlpool', 16, 'Remolino en una columna'), koi: P('Koi Dorado', 'heal', 1, 'one', 'koi', 24, 'Cura con un pez dorado'),
      ryugu: D('Palacio Ryūgū', 2.2, 'all', 'palace', 'Santuario de Ryūjin, piso 1', 'El palacio del dragón sube del mar'),
      tsunami: D('Tsunami', 2.5, 'all', 'tsunami', 'Santuario de Ryūjin, piso 2', 'Una ola gigante'),
      dragon: D('Dragón Azul', 2.7, 'one', 'bluedragon', 'Santuario de Ryūjin, piso 3', 'Se vuelve dragón y muerde'),
      tamatebako: D('Tamatebako', 2, 'all', 'box', 'Santuario de Ryūjin, piso 4', 'La caja secreta envejece a los malos') } },
    kodama: { clase: 'sanador', pw: {
      savia: P('Savia', 'heal', 1, 'one', 'sap', 1, 'Cura con savia'), eco: P('Eco', 'r', .8, 'one', 'echo', 2, 'Repite el último golpe'),
      raices: P('Raíces', 'r', .6, 'row', 'roots', 5, 'Atrapan los pies'), semilla: P('Semilla', 'buff', 0, 'one', 'seed', 10, 'Cura un poco cada turno'),
      musgo: P('Cama de Musgo', 'heal', .6, 'all', 'moss', 16, 'Cura a todos'), cascabel: P('Cascabel', 'buff', 0, 'all', 'bell', 24, 'Quita miedo y silencio'),
      bosque: D('Bosque Antiguo', 1.8, 'all', 'forest', 'Santuario de Kodama, piso 1', 'Crece un bosque y cura a todos'),
      kodamas: D('Mil Kodamas', 2, 'all', 'spirits', 'Santuario de Kodama, piso 2', 'Mil espíritus giran la cabeza'),
      cedro: D('Cedro Milenario', 2.5, 'one', 'cedar', 'Santuario de Kodama, piso 3', 'Un cedro cae sobre uno'),
      primavera: D('Primavera', 0, 'all', 'spring2', 'Santuario de Kodama, piso 4', 'Revive a todos con flores') } },
    komaa: { clase: 'guardian', pw: {
      rugido: P('Rugido A', 'buff', 0, 'self', 'roar', 1, '¡Atácame a mí!'), zarpa: P('Zarpa de Piedra', 'm', 1.1, 'one', 'stonepaw', 2, 'Golpe de piedra'),
      bola: P('Bola Sagrada', 'r', .9, 'one', 'ball', 5, 'Lanza su bola de piedra'), guardia: P('Guardia del Templo', 'buff', 0, 'one', 'guard', 10, 'Protege a un aliado'),
      salto: P('Salto de León', 'm', 1.3, 'one', 'leap', 16, 'Salta sobre uno'), melena: P('Melena de Fuego', 'r', .6, 'row', 'mane', 24, 'Fuego de la melena'),
      aun: D('A-Un', 2.4, 'all', 'aun', 'Santuario de A, piso 1', 'Los dos leones rugen juntos'),
      templo: D('Puerta del Templo', 0, 'all', 'gate', 'Santuario de A, piso 2', 'Una puerta sagrada protege al equipo'),
      leon: D('León de Oro', 2.6, 'one', 'goldlion', 'Santuario de A, piso 3', 'Se vuelve oro y salta'),
      shisa: D('Danza del León', 2.1, 'all', 'liondance', 'Santuario de A, piso 4', 'La danza del león espanta a todos') } },
    komaun: { clase: 'guardian', pw: {
      escudo: P('Escudo Un', 'buff', 0, 'all', 'shield', 1, 'Escudo para el equipo'), mordida: P('Mordida Cerrada', 'm', 1.1, 'one', 'bite', 2, 'Muerde sin soltar'),
      silencio: P('Boca Cerrada', 'r', .5, 'one', 'hush', 5, 'Quita poderes a uno'), piedra: P('Piel de Piedra', 'buff', 0, 'self', 'stoneskin', 10, 'Mucha defensa'),
      embate: P('Embate', 'm', 1.2, 'row', 'bash', 16, 'Golpe a una fila'), vigilia: P('Vigilia', 'buff', 0, 'self', 'watch', 24, 'Contraataca siempre'),
      unun: D('Último Aliento', 2.2, 'all', 'lastbreath', 'Santuario de Un, piso 1', 'El fin de todas las cosas: Un'),
      muralla: D('Muralla de Piedra', 0, 'all', 'stonewall', 'Santuario de Un, piso 2', 'Muro que para 2 golpes'),
      terremoto: D('Pisada de León', 2.3, 'all', 'lionquake', 'Santuario de Un, piso 3', 'La tierra se parte'),
      noche: D('León de Medianoche', 2.6, 'one', 'nightlion', 'Santuario de Un, piso 4', 'Un león de sombra muerde a uno') } },
    fenix: { clase: 'sacerdote', pw: {
      alas: P('Alas de Fuego', 'r', .9, 'one', 'firewing', 1, 'Fuego de alas'), renacer: P('Renacer', 'heal', .4, 'one', 'revive', 2, 'Revive a un caído'),
      ceniza: P('Ceniza Tibia', 'heal', .7, 'all', 'ash', 5, 'Cura a todos un poco'), sol: P('Rayo de Sol', 'r', 1.2, 'one', 'sunray', 10, 'Luz que quema'),
      plumas: P('Lluvia de Plumas', 'r', .55, 'all', 'plumes', 16, 'Plumas de fuego a todos'), llama: P('Llama Interior', 'buff', 0, 'all', 'inner', 24, 'El equipo se levanta solo una vez'),
      hoo: D('Vuelo del Hōō', 2.4, 'all', 'phoenix', 'Santuario de Hōō, piso 1', 'El fénix cruza el cielo'),
      amanecer: D('Amanecer', 0, 'all', 'dawn', 'Santuario de Hōō, piso 2', 'Revive y cura a todos'),
      sol2: D('Sol de Mediodía', 2.6, 'one', 'noon', 'Santuario de Hōō, piso 3', 'Un sol cae sobre uno'),
      eterno: D('Fuego Eterno', 2.2, 'all', 'eternalfire', 'Santuario de Hōō, piso 4', 'Quema durante 3 turnos') } }
  };
  // 4 botones: X arriba, Y izquierda, A derecha, B abajo (como el control)
  const BOTONES = ['X', 'Y', 'A', 'B'];
  window.KRPGX = { CLASES, ARMA_DEF, HEROES, BOTONES };
})();
