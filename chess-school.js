// Kotodama: Escuela de ajedrez (mismo formato que las lecciones de idioma; goshuin al sacar 3★ en las 3 lecciones de una unidad).
// Amarillo = la jugada que se explica. Las preguntas de jugada se comprueban con el motor (ver /home/user/test/school.js).
(() => {
  const AC = K.academy; if (!AC) return;
  const dg = (o) => () => (K.games && K.games.chDiag ? K.games.chDiag(o) : '');
  const I = (say, o) => ({ k: 'info', say, fig: o ? dg(o) : null });
  const Q = (say, o, opts, ok, why, x) => Object.assign({ k: 'mc', say, fig: o ? dg(o) : null, opts, ok, why }, x || {});
  // pregunta de jugada: las opciones son jugadas en notación (se validan con el motor)
  const M = (say, o, opts, ok, why, x) => Object.assign(Q(say, o, opts, ok, why, x), { pos: o, mv: true });
  const ST = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  AC.courses.ajz = { id: 'ajz', name: 'Escuela de ajedrez', icon: '♞', color: '#6b4a2b', masc: 'ryu', back: (P) => K.games.chessMenu(P),
    intro: '¡Hola! Soy Ryu. Aquí aprendes ajedrez como los grandes maestros: las piezas, aperturas famosas, táctica y finales. Cada lección da Esencia ✨ y cada unidad con 3 estrellas, un goshuin.',
    units: [
      { t: 'Las piezas', k: '駒', lessons: [
        { t: 'Rey y torre', steps: [
          I('El tablero tiene 64 casillas. Las columnas van de la <b>a</b> a la <b>h</b> y las filas del <b>1</b> al <b>8</b>. Las blancas siempre empiezan.', { fen: ST }),
          I('Las jugadas se escriben con la letra de la pieza y la casilla a donde va: <b>R</b> rey, <b>D</b> dama, <b>T</b> torre, <b>A</b> alfil, <b>C</b> caballo; el peón no lleva letra. <b>x</b> = come, <b>+</b> = jaque, <b>#</b> = jaque mate, <b>O-O</b> = enroque.', { fen: ST, arrows: [['g1', 'f3']] }),
          I('El <b>rey</b> camina una casilla en cualquier dirección. Es la pieza más importante: si lo atrapan, se acaba la partida.', { fen: '8/8/8/8/3K4/8/8/8 w - - 0 1', dots: 'd4' }),
          I('La <b>torre</b> corre en línea recta, hacia arriba, abajo y a los lados, todas las casillas que quiera mientras no haya nadie en medio.', { fen: '8/8/8/8/3R4/8/8/8 w - - 0 1', dots: 'd4' }),
          Q('¿Cuánto vale una torre, más o menos?', { fen: '8/8/8/8/3R4/8/8/8 w - - 0 1' }, ['5 peones', '1 peón', '9 peones'], 0, 'Valores para comparar: peón 1, caballo 3, alfil 3, torre 5, dama 9. El rey no se cambia por nada.'),
          M('La torre blanca puede comerse algo. ¿Qué jugada lo hace?', { fen: '4k3/8/8/1n1R4/8/8/8/4K3 w - - 0 1' }, ['Rxb5', 'Rd8+', 'Rd1'], 0, 'La torre va en línea recta por la fila 5 y se come al caballo en b5. «x» quiere decir «come».')
        ] },
        { t: 'Alfil y dama', steps: [
          I('El <b>alfil</b> se mueve en diagonal, todas las casillas que quiera. Un alfil siempre se queda en casillas de su mismo color.', { fen: '8/8/8/8/3B4/8/8/8 w - - 0 1', dots: 'd4' }),
          I('La <b>dama</b> (reina) junta la torre y el alfil: recto y en diagonal. Es la pieza más poderosa (vale 9).', { fen: '8/8/8/8/3Q4/8/8/8 w - - 0 1', dots: 'd4' }),
          Q('Un alfil empieza en una casilla clara. ¿Puede llegar alguna vez a una casilla oscura?', { fen: '8/8/8/8/8/8/8/5B2 w - - 0 1', dots: 'f1' }, ['No, nunca', 'Sí, cuando quiera', 'Solo si come'], 0, 'Moverse en diagonal siempre conserva el color de la casilla.'),
          M('¿Con qué jugada la dama blanca se come la torre negra sin peligro?', { fen: '4k3/8/6r1/8/8/3Q4/8/4K3 w - - 0 1' }, ['Qxg6+', 'Qd8+', 'Qa6'], 0, 'De d3 a g6 hay una diagonal libre: la dama come la torre y además da jaque.')
        ] },
        { t: 'Caballo y peón', steps: [
          I('El <b>caballo</b> salta en forma de «L»: dos casillas en una dirección y una de lado. Es la única pieza que puede brincar sobre otras.', { fen: '8/8/8/8/3N4/8/8/8 w - - 0 1', dots: 'd4' }),
          I('El <b>peón</b> avanza recto una casilla (dos en su primera jugada), pero <b>come en diagonal</b>, una casilla hacia adelante.', { fen: '8/8/8/3p1p2/4P3/8/P7/8 w - - 0 1', dots: 'e4', hl: ['a2'] }),
          Q('¿Cuántas casillas puede ir un caballo que está en una esquina (a1)?', { fen: '8/8/8/8/8/8/8/N7 w - - 0 1', dots: 'a1' }, ['2', '4', '8'], 0, 'Desde la esquina solo tiene b3 y c2. ¡Caballo en la orilla, caballo sin brillo!'),
          M('¿Qué jugada del peón come una pieza?', { fen: '4k3/8/8/3n4/4P3/8/8/4K3 w - - 0 1' }, ['exd5', 'e5', 'Ke2'], 0, 'El peón come en diagonal: de e4 a d5, donde está el caballo.')
        ] }
      ] },
      { t: 'Reglas especiales', k: '則', lessons: [
        { t: 'Jaque y jaque mate', steps: [
          I('Cuando atacas al rey es <b>jaque</b>. El otro jugador tiene que salvarlo: moverlo, tapar el ataque o comerse a quien ataca.', { fen: '4k3/8/8/8/8/8/8/4R1K1 b - - 0 1', red: ['e8'] }),
          I('Si el rey no tiene ninguna forma de salvarse es <b>jaque mate</b> y la partida termina. Aquí la torre da mate en la última fila: los peones encierran a su propio rey.', { fen: '3R2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1', red: ['g8'], hl: ['d8'] }),
          M('Da jaque mate en una jugada.', { fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1' }, ['Rd8#', 'Rd7', 'h4'], 0, 'La torre llega a la fila 8 y el rey negro no puede escapar: sus peones le tapan la salida.', { mate: true }),
          Q('El rey negro está en jaque. ¿Qué NO se vale?', { fen: '4k3/8/8/8/8/8/8/4R1K1 b - - 0 1', red: ['e8'] }, ['Ignorar el jaque y mover otra pieza', 'Mover el rey a d7', 'Mover el rey a f8'], 0, 'Siempre hay que salir del jaque. Nunca se deja al rey atacado.')
        ] },
        { t: 'El enroque', steps: [
          I('El <b>enroque</b> mueve dos piezas a la vez: el rey va dos casillas hacia la torre y la torre salta al otro lado. Así el rey queda protegido en la esquina.', { fen: 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1', arrows: [['e1', 'g1'], ['h1', 'f1']] }),
          I('Enroque corto (O-O) es hacia la torre de h; enroque largo (O-O-O), hacia la torre de a.', { fen: 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1', arrows: [['e1', 'c1'], ['a1', 'd1']] }),
          Q('¿Cuándo NO puedes enrocar?', { fen: 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1' }, ['Si el rey ya se movió o está en jaque', 'Si es tu primera jugada', 'Si la dama sigue en su casilla'], 0, 'No se vale si el rey o esa torre ya se movieron, si hay piezas en medio, si estás en jaque o si el rey pasaría por una casilla atacada.'),
          M('Pon a salvo a tu rey con el enroque corto.', { moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5' }, ['O-O', 'Ke2', 'Rg1'], 0, '¡Bien! Con O-O el rey se va a g1 y la torre a f1.')
        ] },
        { t: 'Coronar, al paso y ahogado', steps: [
          I('Si un peón llega hasta la última fila se <b>corona</b>: se convierte en dama, torre, alfil o caballo. Casi siempre conviene la dama.', { fen: '8/4P3/8/8/8/2k5/8/4K3 w - - 0 1', arrows: [['e7', 'e8']] }),
          I('<b>Al paso</b>: si un peón avanza dos casillas y queda junto a un peón rival, ese peón lo puede comer como si hubiera avanzado solo una. Solo se vale justo en la jugada siguiente.', { moves: 'e4 a6 e5 d5', arrows: [['e5', 'd6']] }),
          M('Come al paso.', { moves: 'e4 a6 e5 d5' }, ['exd6', 'e6', 'd4'], 0, 'El peón de e5 come en d6 y el peón negro de d5 desaparece.'),
          Q('Es turno de las negras: el rey no está en jaque, pero no tiene ninguna jugada legal. ¿Qué pasa?', { fen: '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1' }, ['Es tablas (rey ahogado)', 'Ganan las blancas', 'Las negras pasan el turno'], 0, '¡Cuidado al ganar! Si el rival no está en jaque y no puede mover, es empate. Deja siempre una salida… o da mate.')
        ] }
      ] },
      { t: 'Principios de apertura', k: '始', lessons: [
        { t: 'Controla el centro', steps: [
          I('Las 4 casillas del centro (d4, e4, d5, e5) son las más valiosas. Las piezas en el centro tienen más fuerza.', { fen: ST, hl: ['d4', 'e4', 'd5', 'e5'] }),
          I('Por eso casi todos los maestros empiezan con <b>1.e4</b> o <b>1.d4</b>: un peón al centro que además abre camino a la dama y al alfil.', { moves: 'e4' }),
          Q('¿Cuál es una buena primera jugada?', { fen: ST }, ['e4', 'h4', 'a3'], 0, 'e4 ocupa el centro y libera dos piezas. Las jugadas de orilla casi no ayudan.'),
          M('Las negras jugaron e5. Ataca su peón y desarrolla una pieza a la vez.', { moves: 'e4 e5' }, ['Nf3', 'Qh5', 'a4'], 0, 'Nf3 desarrolla el caballo hacia el centro y ataca el peón de e5. Es la jugada más popular de la historia.')
        ] },
        { t: 'Desarrolla tus piezas', steps: [
          I('<b>Desarrollar</b> es sacar los caballos y alfiles de su casilla inicial para que participen. Regla de oro: caballos antes que alfiles, y no muevas la misma pieza dos veces sin motivo.', { moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5' }),
          I('No saques la dama muy pronto: el rival la ataca con piezas pequeñas y gana tiempo mientras tú la mueves de un lado a otro.', { moves: 'e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6' }),
          M('¿Qué jugada desarrolla una pieza nueva?', { moves: 'e4 e5 Nf3 Nc6' }, ['Bb5', 'Nh4', 'h3'], 0, 'Bb5 saca el alfil y presiona al caballo que defiende e5. Así empieza la Apertura Española.'),
          Q('¿Qué es lo mejor en las primeras jugadas?', null, ['Centro, desarrollo y enrocar', 'Sacar la dama a atacar', 'Mover solo peones de la orilla'], 0, 'Así juegan los grandes maestros: primero se preparan, luego atacan.')
        ] },
        { t: 'Rey seguro', steps: [
          I('Enrocar pronto protege al rey y conecta las torres. La mayoría de los maestros enroca antes de la jugada 10.', { moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 O-O' }),
          I('El punto <b>f7</b> (f2 para blancas) solo lo defiende el rey al principio. Muchos ataques rápidos van contra ese punto.', { moves: 'e4 e5 Bc4 Nc6 Qh5', hl: ['f7'], last: false, arrows: [['h5', 'f7'], ['c4', 'f7']] }),
          M('Las blancas amenazan mate en f7. ¿Cuál defensa es buena?', { moves: 'e4 e5 Bc4 Nc6 Qh5' }, ['g6', 'Nf6', 'a6'], 0, 'g6 ataca a la dama y tapa la diagonal. Cuidado: Nf6?? permite Qxf7#, el famoso «mate del pastor».'),
          M('Termina la partida: hay mate en una.', { moves: 'e4 e5 Bc4 Nc6 Qh5 Nf6' }, ['Qxf7#', 'Qxe5+', 'Bxf7+'], 0, 'Es el mate del pastor. Ahora ya sabes defenderte de él.', { mate: true })
        ] }
      ] },
      { t: 'Aperturas de grandes maestros', k: '定', lessons: [
        { t: 'Italiana y Española', steps: [
          I('<b>Apertura Italiana</b> (siglo XVI, Greco): 1.e4 e5 2.Nf3 Nc6 3.Bc4. El alfil mira directo al punto débil f7.', { moves: 'e4 e5 Nf3 Nc6 Bc4' }),
          I('<b>Apertura Española o Ruy López</b> (por el sacerdote español Ruy López, 1561): 3.Bb5. La favorita de Fischer, Kasparov y Carlsen.', { moves: 'e4 e5 Nf3 Nc6 Bb5' }),
          M('Juega la tercera jugada de la Italiana.', { moves: 'e4 e5 Nf3 Nc6' }, ['Bc4', 'Bb5', 'd4'], 0, 'Bc4: el alfil italiano apunta a f7.'),
          M('En la Española las negras suelen preguntar al alfil con…', { moves: 'e4 e5 Nf3 Nc6 Bb5' }, ['a6', 'Qh4', 'Nd4'], 0, '3…a6 es la Variante Morphy: el peón ataca al alfil y las blancas suelen retirarlo a a4.')
        ] },
        { t: 'Siciliana y Francesa', steps: [
          I('<b>Defensa Siciliana</b>: 1.e4 c5. Las negras pelean por d4 desde un lado. Es la defensa más combativa; la usaban Fischer y Kasparov.', { moves: 'e4 c5' }),
          I('<b>Defensa Francesa</b>: 1.e4 e6 y luego 2…d5. Muy sólida, como una muralla. La jugaba Botvinnik, campeón del mundo.', { moves: 'e4 e6 d4 d5' }),
          M('Responde a 1.e4 con la Siciliana.', { moves: 'e4' }, ['c5', 'e6', 'c6'], 0, '1…c5 es la Siciliana. 1…e6 es la Francesa y 1…c6 la Caro-Kann.'),
          M('En la Siciliana abierta, las blancas abren el centro con…', { moves: 'e4 c5 Nf3 d6' }, ['d4', 'Bc4', 'h4'], 0, '3.d4 cxd4 4.Nxd4: así es la Siciliana Abierta.')
        ] },
        { t: 'Gambito de Dama y Caro-Kann', steps: [
          I('<b>Gambito de Dama</b>: 1.d4 d5 2.c4. Las blancas ofrecen un peón para dominar el centro. Lo hizo famoso la serie «Gambito de dama».', { moves: 'd4 d5 c4' }),
          I('<b>Defensa Caro-Kann</b>: 1.e4 c6 y 2…d5. Firme y segura; la usaron Capablanca y Karpov.', { moves: 'e4 c6 d4 d5' }),
          M('Ofrece el Gambito de Dama.', { moves: 'd4 d5' }, ['c4', 'e4', 'Nc3'], 0, '2.c4 ofrece el peón para quitar el peón negro del centro.'),
          Q('En el Gambito de Dama Rehusado las negras no comen y juegan…', { moves: 'd4 d5 c4 e6' }, ['e6, defendiendo d5', 'dxc4, comiendo', 'h5'], 0, '2…e6 sostiene el peón de d5 y prepara sacar el alfil de f8.')
        ] }
      ] },
      { t: 'Táctica del medio juego', k: '戦', lessons: [
        { t: 'La horquilla', steps: [
          I('Una <b>horquilla</b> es atacar dos piezas a la vez. El rival solo puede salvar una. Los caballos son expertos en horquillas.', { fen: 'r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1', arrows: [['d5', 'c7']] }),
          M('Encuentra la horquilla de caballo al rey y la torre.', { fen: 'r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1' }, ['Nc7+', 'Nf6+', 'Nb6'], 0, 'Nc7+ da jaque al rey y ataca la torre de a8. Después del jaque, el caballo se la come.'),
          M('Horquilla de peón: ataca las dos piezas.', { fen: '4k3/8/8/2b1n3/8/2PP4/8/4K3 w - - 0 1' }, ['d4', 'Kd2', 'Ke2'], 0, 'd4 ataca al alfil y al caballo a la vez, y el peón de c3 lo protege. ¡Un peón gana una pieza!'),
          M('La dama también hace horquillas. Gana la torre.', { fen: '6k1/8/8/r7/8/8/8/3QK3 w - - 0 1' }, ['Qd5+', 'Qd8+', 'Qa4'], 0, 'Qd5+ da jaque al rey y ataca la torre de a5. El rey se quita y la dama se come la torre.')
        ] },
        { t: 'Clavada y ensartada', steps: [
          I('Una <b>clavada</b>: una pieza no se puede mover porque detrás está algo más valioso. Si es el rey, ¡ni siquiera es legal moverla!', { moves: 'e4 e5 Nf3 Nc6 Bc4 d6 Nc3 Bg4', arrows: [['g4', 'd1']] }),
          I('Una <b>ensartada</b> es al revés: atacas una pieza valiosa y, cuando se quita, te comes la que estaba detrás.', { fen: '8/1q6/8/8/4k3/8/4B1P1/6K1 w - - 0 1', arrows: [['e2', 'f3'], ['f3', 'b7']] }),
          M('Ensarta al rey para ganar la dama.', { fen: '8/1q6/8/8/4k3/8/4B1P1/6K1 w - - 0 1' }, ['Bf3+', 'Bd3+', 'Kf2'], 0, 'Bf3+ (protegido por el peón de g2): el rey tiene que quitarse de la diagonal y el alfil se come la dama de b7.'),
          Q('En una clavada contra el rey, la pieza clavada…', null, ['No se puede mover', 'Se puede mover libremente', 'Vale el doble'], 0, 'Moverla dejaría al rey en jaque, y eso nunca es legal.')
        ] },
        { t: 'Mate del pasillo', steps: [
          I('El <b>mate del pasillo</b>: el rey enrocado queda encerrado por sus propios peones y una torre o dama le da mate en la última fila.', { fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', arrows: [['d1', 'd8']] }),
          M('Mate en una jugada.', { fen: '3r2k1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1' }, ['Re8+', 'Rxd8#', 'h3'], 1, 'Rxd8#: la torre come en la última fila y el rey no tiene salida porque sus peones lo encierran.', { mate: true }),
          M('Las negras amenazan mate en tu fila 1. ¿Cómo das «aire» a tu rey?', { fen: '3r2k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1' }, ['h3', 'f3', 'Kf1'], 0, 'h3 abre una «ventanita» en h2 para el rey. Los maestros lo hacen a tiempo.'),
          Q('¿Cómo evitas el mate del pasillo?', null, ['Abriendo una salida al rey (h3 o g3)', 'Poniendo todos los peones en la fila 2', 'Sacando la dama'], 0, 'Un hueco para el rey vale oro.')
        ] }
      ] },
      { t: 'Finales', k: '終', lessons: [
        { t: 'Mate con dama', steps: [
          I('Con rey y dama contra rey se gana siempre: empuja al rey rival a la orilla con la dama (a salto de caballo) y acerca tu rey.', { fen: '8/8/8/3k4/8/8/2Q5/4K3 w - - 0 1' }),
          I('Cuando el rey rival está en la orilla, tu rey se acerca y la dama da el mate apoyada por él.', { fen: 'k7/8/1K6/8/8/8/8/6Q1 w - - 0 1' }),
          M('Mate en una.', { fen: 'k7/8/1K6/8/8/8/8/6Q1 w - - 0 1' }, ['Qg8#', 'Qa1+', 'Qg7'], 0, 'Qg8#: la dama controla la fila 8 y tu rey cubre a7 y b7.', { mate: true }),
          M('¡Cuidado con el ahogado! ¿Qué jugada deja al rey negro SIN jugadas (tablas)?', { fen: 'k7/8/1K6/8/8/8/8/2Q5 w - - 0 1' }, ['Qc7', 'Qc8#', 'Qc4'], 0, 'Qc7 no da jaque y el rey negro ya no puede mover: ¡ahogado, tablas! En cambio Qc8 sería mate. Siempre revisa que el rival tenga jugada o que sea mate.')
        ] },
        { t: 'Mate con torre', steps: [
          I('Con rey y torre también se gana: la torre corta al rey en «cajas» cada vez más pequeñas y tu rey se pone enfrente (oposición) para el mate.', { fen: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1' }),
          M('Mate en una.', { fen: '4k3/8/4K3/8/8/8/8/R7 w - - 0 1' }, ['Ra8#', 'Ra7', 'Kd6'], 0, 'Ra8#: los reyes están frente a frente y la torre da mate en la orilla.', { mate: true }),
          Q('En el mate con torre, ¿a dónde hay que llevar al rey rival?', null, ['A una orilla del tablero', 'Al centro', 'A tu esquina'], 0, 'En la orilla tiene menos casillas para escapar.')
        ] },
        { t: 'Rey y peón: la oposición', steps: [
          I('En los finales el rey se vuelve un atacante. <b>Oposición</b>: los reyes frente a frente con una casilla en medio. Quien NO tiene que mover tiene ventaja.', { fen: '4k3/8/4K3/4P3/8/8/8/8 b - - 0 1', hl: ['e8', 'e6'], last: false }),
          M('Las blancas quieren coronar. ¿Qué jugada gana?', { fen: '4k3/8/8/4K3/4P3/8/8/8 w - - 0 1' }, ['Ke6', 'Kd4', 'Kf4'], 0, 'Ke6: el rey se planta delante de su peón y toma la oposición. Así el peón llegará a coronar. Retroceder deja que el rey negro se acerque.'),
          Q('Regla del cuadrado: si el rey rival entra al cuadrado del peón…', null, ['Lo alcanza', 'No lo alcanza nunca', 'Es mate'], 0, 'Dibuja un cuadrado desde el peón hasta la orilla; si el rey entra en él, llega a tiempo.')
        ] }
      ] },
      { t: 'Partidas inmortales', k: '名', lessons: [
        { t: 'El mate de Legal (1750)', steps: [
          I('Kermur de Legal, maestro francés del siglo XVIII, entregó su dama para dar mate con piezas pequeñas.', { moves: 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6' }),
          I('¡Sorpresa! Nxe5 deja la dama colgando… pero si las negras la comen, viene un mate.', { moves: 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1' }),
          M('Las negras comieron la dama. Da jaque con el alfil.', { moves: 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1' }, ['Bxf7+', 'Kxd1', 'Nxf7'], 0, 'Bxf7+ obliga al rey a ir a e7…'),
          M('Termina como Legal: mate en una.', { moves: 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7' }, ['Nd5#', 'Kxd1', 'Nc4'], 0, 'Nd5#. ¡Tres piezas menores contra el rey! A eso se le llama el mate de Legal.', { mate: true })
        ] },
        { t: 'Morphy en la Ópera (1858)', steps: [
          I('Paul Morphy jugó en un palco de la ópera de París contra el Duque de Brunswick y el Conde Isouard. Es la partida más famosa para aprender desarrollo.', { moves: 'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5' }),
          I('Morphy sacrificó piezas para abrir líneas hacia el rey. Mira la posición antes del final.', { moves: 'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7' }),
          M('Morphy entregó la dama… ¿con qué jugada?', { moves: 'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7' }, ['Qb8+', 'Qa4', 'Rxd7'], 0, '¡Qb8+! Si el caballo come la dama…'),
          M('…la torre da el mate final.', { moves: 'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8' }, ['Rd8#', 'Bh4', 'Rd2'], 0, 'Rd8#. Morphy desarrolló todas sus piezas y atacó: esa es la lección.', { mate: true })
        ] },
        { t: 'Lo que enseñan los campeones', steps: [
          I('<b>Capablanca</b> (Cuba): «Para mejorar, estudia los finales». <b>Fischer</b> (EE. UU.) llevó la Española a otro nivel. <b>Kasparov</b> atacaba con la Siciliana. <b>Carlsen</b> gana finales que parecen tablas.', { fen: ST }),
          Q('Según Capablanca, ¿qué conviene estudiar para mejorar?', null, ['Los finales', 'Solo trampas de apertura', 'Nada, solo jugar rápido'], 0, 'En los finales se aprende cuánto vale cada pieza y cómo usar al rey.'),
          Q('¿Qué apertura lleva el nombre de un sacerdote español?', null, ['La Española (Ruy López)', 'La Siciliana', 'La Francesa'], 0, 'Ruy López de Segura escribió un libro de ajedrez en 1561.'),
          Q('¿Quién jugó la famosa partida de la Ópera?', null, ['Paul Morphy', 'Magnus Carlsen', 'Bobby Fischer'], 0, 'Morphy, en París, en 1858.')
        ] }
      ] }
    ] };
  // notación en español: K→R, Q→D, R→T, B→A, N→C (el motor sigue usando la inglesa en pos/validación)
  const ES = { K: 'R', Q: 'D', R: 'T', B: 'A', N: 'C' }, re = /\b([KQRBN])(?=[a-h]?[1-8]?x?[a-h][1-8])/g, tr = (t) => typeof t === 'string' ? t.replace(re, (a, p) => ES[p]).replace(/=([QRBN])/g, (a, p) => '=' + ES[p]) : t;
  AC.courses.ajz.units.forEach(u => u.lessons.forEach(l => l.steps.forEach(st => { st.say = tr(st.say); st.why = tr(st.why); if (st.opts) st.opts = st.opts.map(tr); })));
})();
