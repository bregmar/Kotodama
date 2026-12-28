// fiesta-como.js — «Cómo se juega» de cada minijuego, paso a paso y con el botón dibujado (pedido de Mario 2026-12-20:
// «no solo la explicación, sino un texto que explique cómo se juega… presionar A para que empiece a llenarse y A para parar»).
// Cada entrada: [meta (una frase), paso 1, paso 2, …]. Marcas que se cambian por el dibujo del botón:
//   {A} {B} {X} {Y} = botones del control (en la pantalla: 1.º, 2.º, 3.º y 4.º botón)   {P} = palanca
//   {LR} = izquierda / derecha (cruceta, palanca o los botones ◀ ▶ de la pantalla)   {DP} = cruceta (4 flechas)   {DEDO} = con el dedo en la pantalla
(() => {
  const G = K.games = K.games || {};
  const C = G.FZ_COMO = Object.assign({
    // ---------- grupo ----------
    'g:bola': ['Saca a los demás de la cabeza del Gran Buda y sé el último arriba.', 'Muévete con {P}.', 'Pulsa {A} para dar un empujón hacia donde apuntas.', 'Cuidado con la orilla de hielo: ahí resbalas y se va rompiendo.', 'Las burbujas de pregunta te hacen gigante (empujas más) o mini (sales volando).'],
    'g:carritos': ['Llega primero a la meta con tu carrito.', 'Pulsa {A} muy rápido, una y otra vez, para acelerar.', 'Vuela por la rampa. Pulsa al bajar para activar el turbo.'],
    'g:daruma': ['Infla tu daruma más que los demás.', 'Pulsa {A} lo más rápido que puedas hasta que se acabe el tiempo.', 'Al final se revelan uno por uno.'],
    'g:arbol': ['Trepa el árbol más alto que todos.', 'Pulsa {LR} para saltar a la rama de ese lado.', 'Salta al daruma. Tres aciertos te salvan de una caída.'],
    'g:matcha': ['Prepara el mejor té matcha en cuatro pasos.', 'Pulsa {A} 10 veces para calentar el agua a 80°.', 'El agua cae sola. Pulsa {A} en verde para pararla.', 'Pulsa {A} con la cuchara sobre la taza. Acierta dos veces.', 'Bate 12 veces siguiendo la flecha {LR} que se ilumina.'],
    'g:buda': ['Cruza el torii sin que el Buda te vea avanzar.', 'Pulsa {A} varias veces mientras tenga los ojos cerrados.', 'Al oír la campana, pulsa {B} una vez para parar.', 'Quédate quieto hasta que vuelva a cerrar los ojos.'],
    'g:pesca': ['Pesca más koi en cinco rondas.', 'Espera a ver «¡PICA!». El flotador puede moverse antes.', 'Pulsa {A} enseguida. Si te adelantas, pierdes esa ronda.', 'Si reaccionan al mismo tiempo, ambos suman. En el empate final cuenta la rapidez.'],
    'g:taiko': ['Toca al ritmo de los darumas.', 'Pulsa {A} cuando el aro se cierre y el daruma toque el centro.', 'Si lees «Antes», espera un poco más. Si lees «Tarde», adelántate.', 'Encadena cuatro «Casi» o «Perfecto» para que tu próximo perfecto valga más.'],
    'g:caballitos': ['Llega primero. El caballo avanza solo al trote.', 'Alterna {LR} (o L y R) con ritmo para ganar velocidad.', 'Al ver «¡Salta!», pulsa {A}. Cada salto seguido te da más impulso.'],
    'g:linternas': ['Atrapa las linternas que caen.', 'Usa {P} para colocarte sobre su sombra.', 'Las doradas valen tres puntos. Al final caen varias a la vez.', 'Evita las nubes de lluvia. Te harán ir más lento.'],
    'g:memoria': ['Recuerda el orden de los faroles.', 'Espera a que Tanuki acabe la secuencia.', 'Cuando leas «¡Tu turno!», repítela con los botones en la misma posición.', '{Y} arriba, {B} derecha, {A} abajo y {X} izquierda. Cada ronda añade un paso.'],
    'g:sumo': ['Saca a tus rivales en tres rondas. Descansa en el centro para recuperar agarre. Al agotarse el tiempo gana el más centrado.', 'Toca Empuja {A} para ir al rival más cercano. Con {P} puedes apuntar.', 'Para un golpe fuerte, mantén {A} hasta ver «¡Suelta!» y suelta.', 'Si la flecha roja apunta hacia ti, pulsa Esquiva {B}.', 'En el borde, toca {A} al ver «¡Empuja!» para girar y sacar a tu rival.'],
    'g:nubes': ['Atrapa más rayos dorados que nadie.', 'Muévete a los lados con {LR}.', 'Esquiva las tormentas. Tras tres rayos, el bloqueo dura la mitad.'],
    'g:kane': ['Haz sonar la gran campana lo mejor posible en 6 golpes.', 'Mira el círculo de tu color que se va cerrando.', 'Pulsa {A} justo cuando se cierre: ¡PERFECTO!', 'Si pulsas muy pronto, pierdes ese golpe.'],
    'g:temizu': ['Completa el ritual en tres pasos.', 'Primero la mano izquierda, luego la derecha y al final la boca.', 'Pulsa {A} para empezar a llenar el cucharón.', 'Al ver «¡Para!» en verde, vuelve a pulsar {A}. Tienes un intento por paso.'],
    'g:incienso': ['Quédate dentro del humo de la suerte más tiempo que todos.', 'Muévete con {P} y sigue la nube de humo.', 'Pulsa {B} para empujar. Fuera del humo recargas antes.', 'Pulsa {A} para saltar; en el aire, {A} otra vez para caer aplastando.'],
    'g:farolhumo': ['Llena tu farol de humo justo hasta la línea dorada. Son 3 turnos.', 'Mantén {A} para llenar el farol.', 'Suelta {A} un poquito antes de la línea: el humo sigue subiendo.'],
    'g:cucharon': ['Haz más purificaciones que todos en 30 segundos.', 'El cucharón pasa sobre los letreros.', 'Pulsa {A} cuando esté sobre el letrero que brilla.', 'Los letreros cambian de lugar y el cucharón cambia de velocidad.'],
    'g:campana': ['Haz más ¡GONG! que nadie en 30 segundos.', 'Pulsa {A} justo cuando el círculo de tu color se cierre sobre el tronco.', 'Cada buen jalón enciende un farolito; con 4 suena el gong.', 'Si pulsas a destiempo se apaga uno.'],
    'g:ojos': ['Pinta el ojo de tu daruma lo más completo y limpio posible.', 'Pinta con {DEDO} dentro del círculo blanco.', 'Con control: mueve el pincel con {P} y mantén {A} para pintar.', '¡No te salgas de la línea!'],
    'g:omikuji': ['Atrapa la gran suerte 大吉 antes que todos.', 'Cuando salga el papelito 大吉, pulsa {A} rápido.', 'Si sale 凶 (mala suerte), ¡no pulses! Resta.'],
    'g:toriicielo': ['Pasa por dentro de más toriis que nadie.', 'Mantén {A} para subir.', 'Suelta {A} para bajar.', 'El dorado vale 3 puntos. Por el centro vale 4.'],
    'g:sensu': ['Dobla y termina más abanicos que nadie.', 'Sigue la flecha grande. La pequeña anuncia el siguiente doblez.', 'Pulsa {LR} del mismo lado que la flecha.', 'Con 6 dobleces bien, tu abanico se abre.'],
    'g:kendama': ['Atrapa la bola en las copas y suma más puntos.', 'La línea punteada enseña dónde caería la bola.', 'Pulsa {A} al ver «¡Ya!» o cuando la línea llegue a la copa verde.', 'Copa grande 1, copa chica 2 y la punta 3.'],
    'g:hanabi': ['Cuenta los fuegos con tu símbolo.', 'Mira la figura sobre tu personaje. Cuenta solo las explosiones con esa figura.', 'Ignora las aspas. Aunque exploten varios juntos, cada uno cuenta por separado.', 'Ajusta tu respuesta con {LR} y confirma con {A}.'],
    'g:shinkansen': ['Deja el tren justo en la zona dorada de tu vía. Son 3 trenes.', 'Espera a que las tres luces se pongan verdes.', 'Al ver ¡FRENA!, pulsa {A} una vez con la aguja en el dorado.', 'Con lluvia la señal llega antes. El último tren vale doble.'],
    'g:yukidaruma': ['Haz el muñeco de nieve más grande.', 'Rueda tu bola con {P} por los montones de nieve para que crezca.', 'Aléjate de las fogatas: derriten tu bola.'],
    'g:tako': ['Haz volar tu cometa en la corriente dorada.', 'Síguela con {LR}. La flecha te indica hacia dónde corregir.', 'Cada segundo en el viento vale cinco puntos. También cuenta la altura final.'],
    'g:onsen': ['Aguanta en el agua caliente sin que hierva. Son tres rondas.', 'Cuanto más esperes, más puntos sumas.', 'Vigila el vapor. Tras el tercer aviso, pulsa {A} enseguida para salir.'],
    'g:pachinko': ['Consigue más puntos con cinco canicas en 60 segundos.', 'Espera a que el gato pase por encima de la casilla que quieres.', 'Pulsa {A} para soltar la canica. El centro vale diez.', 'Si se acaba el tiempo, las canicas en el aire aún cuentan.'],
    'g:kusudama': ['Evita que la bola de papel se abra en tus manos.', 'Al ver «¡Recibe!», pulsa {A} para preparar el pase.', 'Si se abre mientras la tienes, quedas fuera. Gana el último que siga jugando.'],
    'g:taru': ['Salta más barriles que nadie en 30 segundos.', 'Pulsa {A} al ver «¡Salta!» para caer al otro lado del barril.', 'Bien alto encima del barril es salto perfecto: +2.'],
    'g:somen': ['Separa 30 alimentos cada vez más rápidos.', 'Usa {LR} para elegir una vasija.', 'Izquierda para los fideos. Derecha para el chile y el wasabi.', 'Acierto +1, dorado +2, fallo 2 s de espera. Cuatro aciertos seguidos dan un escudo.'],
    'g:yukigassen': ['Pega más bolas de nieve que nadie.', 'Mantén {B}: tu mira recorre a los rivales.', 'Suelta {B} cuando la mira esté sobre quien quieras.', 'Pulsa {A} para cubrirte. Si paras la bola justo a tiempo, recargas antes.'],
    'g:zen': ['Pinta más arena de tu color que nadie.', 'Muévete con {P}: donde pasas, la arena se pinta de tu color.', 'Puedes pintar encima del color de los demás.'],
    'g:kasa': ['Encuentra a Tanuki más veces que nadie. Son 4 rondas.', 'Mira bajo qué sombrero se esconde y no le quites el ojo.', 'Cuando paren, elige: {X} izquierda, {A} centro, {B} derecha.'],
    'g:gomi': ['Separa bien más basura que nadie en 30 segundos.', 'Si se quema (cáscaras, hojas, papel), pulsa {A}: bote rojo.', 'Si se recicla (botellas, latas, cajas), pulsa {B}: bote azul.', 'Bien +1, mal −1. Los objetos que falles vuelven para repasar.'],
    'g:zabuton': ['Sé el último sentado en un cojín.', 'Mientras suena la música, todos caminan.', 'Cuando la música pare, corre con {P} a un cojín libre.', 'Hay un cojín menos que jugadores.'],
    // ---------- duelos ----------
    'd:kendo': ['Golpea primero. Gana quien llegue a 2.', 'Ignora los amagos. Espera «¡MEN!».', 'Pulsa {A} en cuanto lo veas.', 'Si pulsas antes, pierdes el punto. Si empatan, repiten.'],
    'd:cuerda': ['Jala la cuerda hacia tu lado.', 'Pulsa {A} muchas veces. Cada toque suma un tirón.', 'En 12 segundos, gana quien la acerque más.'],
    'd:mochi': ['Golpea el mochi más veces en 20 segundos.', 'Pulsa {A} en «¡Golpea!» o «¡Centro!». Si ves «¡Otra!», repite.', 'Si el círculo está rojo, ¡no pulses! La mano de Tanuki está dentro.'],
    'd:hane': ['Gana 3 puntos devolviendo el volante.', 'Espera el aro dorado. Al ver «¡Golpea!», pulsa {A} una vez.', 'Si te adelantas o llegas tarde, el punto es del rival.'],
    'd:karuta': ['Junta 4 cartas antes que tu rival.', 'Escucha la palabra y mírala junto a tus cartas.', 'Pulsa el botón de la carta correcta: {A} 1.ª, {B} 2.ª, {X} 3.ª y {Y} 4.ª (o tócala con {DEDO}).'],
    'd:otoshi': ['Saca las 5 piezas del daruma primero.', 'Pulsa {A} en verde. El último golpe dice «¡Remata!».', 'Si fallas dos veces, pierdes una pieza.'],
    'd:avion': ['Acerca tu avión a la diana en tres lanzamientos.', 'Mantén {A} para cargar la fuerza.', 'Suelta {A} en la franja verde. Si te pasas, espera a que vuelva.'],
    'd:mame': ['Saca más oni que tu rival en 20 segundos.', 'Pulsa el botón de la ventana donde sale el oni: {X} izquierda, {A} centro, {B} derecha.', 'Evita la blanca. Tres aciertos seguidos reducen el castigo.'],
    'd:tronco': ['No te caigas del tronco al estanque.', 'Equilíbrate con {LR} contra el viento.', 'La flecha anuncia el viento. Tu botón indica cómo corregir.'],
    'd:sushi': ['Entrega más tablas de sushi en 50 segundos.', 'Busca la pieza resaltada en tu pedido.', 'Pulsa {A} cuando el aro se dore.', 'Un fallo te frena 2 s. Con dos piezas solo pierdes 1,4 s.'],
    'd:koma': ['Saca al otro trompo del plato.', 'Primero pulsa {LR} cuando la barra esté en lo verde para lanzar fuerte.', 'Muévete con {LR} y choca al otro. Si el aro se vuelve naranja, regresa al centro.'],
    'd:hata': ['Llega a 10 puntos primero.', 'Si Tanuki sube la bandera ROJA, pulsa {A} (o izquierda).', 'Si sube la BLANCA, pulsa {B} (o derecha).', 'Si solo amaga y pulsas, pierdes un punto.'],
    'd:kaze': ['Haz girar tus 5 molinetes primero.', 'Sigue la flecha de tu zona.', 'Desliza {DEDO} en esa dirección. Si fallas, espera y reintenta.'],
    'd:zen': ['Acércate más al número de la ronda. Son 3 rondas.', 'El reloj se oculta tras el 3. La meta sigue en tu botón.', 'Cuenta y pulsa {A} en la meta. Si ambos aciertan por 0,05 s o menos, los dos suman.'],
    'd:oni': ['Aguanta más tiempo sin que te atrapen.', 'Corre con {P} por el jardín.', 'Con máscara, persigue. Sin ella, esquiva de lado para ganar velocidad.'],
    'd:maneki': ['Junta 5 aciertos antes que tu rival.', 'Encuentra al distinto en 11 s. Las cortinas se abren al final.', 'Tócalo con {DEDO}. Si tocas uno igual, tu cuadro se apaga un momento.'],
    // ---------- premios (uno solo) ----------
    's:shateki': ['Tumba todos los premios que puedas en 20 segundos.', 'Pulsa {A} al apuntar a un premio. Si aciertas en el centro, recargas antes.'],
    's:kingyo': ['Atrapa peces en 40 segundos. Tienes seis intentos.', 'Los puntos marcan el camino de la red.', 'Espera la señal «¡Atrapa!» y pulsa {A}.'],
    's:takoyaki': ['Voltea las bolitas doradas en 20 segundos.', 'La luz espera más sobre las doradas.', 'Pulsa {A} cuando ilumine una dorada. Crudas no sirven y quemadas restan.'],
    's:kakigori': ['Apila capas de hielo durante 45 segundos.', 'Dos capas exactas frenan la siguiente.', 'Pulsa {A} para soltar el hielo sobre la torre. Lo que sobresale se pierde.'],
    's:yabusame': ['Rompe las ocho tablas. Tienes una flecha por tabla.', 'Pulsa {A} en dorado o verde. El verde marca el centro.', 'Apunta al centro para ganar un cuarto de punto extra.'],
    's:suzu': ['Haz sonar el cascabel muchas veces en 20 segundos.', 'Pulsa {A} cuando la aguja esté en lo verde.', 'Suena con 3 aciertos. El aro dorado te salva de un fallo.'],
    's:temizu': ['Haz el ritual 3 veces: mano izquierda, mano derecha y boca.', 'Pulsa {A} cuando el cucharón esté sobre el agua para llenarlo.', 'Pulsa {A} al pasar por el destino. El aro anticipa el siguiente.'],
    's:mochimaki': ['Atrapa muchos mochis en 25 segundos.', 'Cambia de flor con {LR}. Si lees «Derecha ×2», pulsa dos veces.', 'Las monedas doradas valen doble. Esquiva las castañas con espinas marcadas con una cruz roja.'],
    's:omikuji': ['Abre el cajón correcto 8 veces.', 'Busca el kanji del palito. Al final se ilumina su fila.', 'Toca el cajón con ese número (con control: muévete con {DP} y pulsa {A}).'],
    's:toro': ['Pasa por debajo de muchos toriis.', 'Guía tu farolito con {LR}. Sigue las ondas doradas hasta el arco.', 'Las ondas turquesa te guían entre las rocas. Con doce arcos llenas la barra.'],
    's:grulla': ['Dobla muchas grullas de papel.', 'Recuerda las flechas. Al final verás una pista.', 'Repítelas en el mismo orden con {DP}.'],
    's:bonsai': ['Corta los brotes locos en 22 segundos.', 'Toca con {DEDO} los brotes verdes.', 'Evita las flores. Tres verdes te dan más tiempo.'],
    's:shodo': ['Escribe cinco kanji con el pincel.', 'Empieza en el punto rojo y sigue la guía gris con {DEDO}.', 'Termina en verde y levanta el dedo. Si te pierdes, repite.'],
    's:bandeja': ['Lleva el té sin derramarlo.', 'Mantén {LR} para enderezar la bandeja.', 'Que la burbuja se quede en lo verde. El cobre indica hacia dónde irá.'],
  }, G.FZ_COMO || {});

  const keyOf = (M) => { for (const [t, R] of [['g', G.FZ_MINI], ['e', G.FZ_TEAM], ['d', G.FZ_DUEL], ['s', G.FZ_SOLO]]) { const k = R && Object.keys(R).find(q => R[q] === M); if (k) return t + ':' + k; } return ''; };
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // dibujo de cada marca (usa los dibujos de gamepad-ayuda.js; si no está, una pastilla de texto)
  const svgUrl = (s) => `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(s).replace(/'/g, '%27')}")`;
  const CACHE = {};
  const ico = (cls, key, f, alt) => { let u = CACHE[key]; if (!u) { try { u = CACHE[key] = svgUrl(f()); } catch (e) { u = ''; } } return u ? `<span class="fzm-g ${cls}" role="img" aria-label="${alt}" style='background-image:${u}'></span>` : `<b class="fzm-t">${alt}</b>`; };
  const DEDO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3bd"/><stop offset=".5" stop-color="#e4ab3c"/><stop offset="1" stop-color="#7c4c0f"/></linearGradient></defs><circle cx="30" cy="30" r="27" fill="#2a1506"/><circle cx="30" cy="29" r="26" fill="url(#g)"/><circle cx="30" cy="29" r="20" fill="#fffaf0"/><path d="M25 40V19a3.4 3.4 0 0 1 6.8 0v11l7 1.6c2.4.6 3.8 2.8 3.3 5.2L40.6 44H27.5z" fill="#fff" stroke="#3a2410" stroke-width="2.4" stroke-linejoin="round"/><circle cx="28.4" cy="14" r="6" fill="none" stroke="#e4ab3c" stroke-width="2" opacity=".8"/></svg>`;
  const LET = ['A', 'B', 'X', 'Y'];
  // {A}{B}{X}{Y} = 1.º, 2.º, 3.º y 4.º botón de G.FZ_GPMODEL(M).b; se dibuja el botón del control que está en el MISMO LUGAR que ese botón
  // en pantalla (gamepad-ayuda G.FZ_GPPOS: izquierda = Y, centro/abajo = B, derecha = A, arriba = X en Switch). Sin botones en la tabla = lugar estándar.
  const STD = ['D', 'R', 'L', 'U'];
  const glyph = (t, M) => { const S = G.FZ_GPSVG, f = G.FZ_GPFAM && G.FZ_GPFAM();
    if (!f && M && M === G.FZ_SOLO?.yabusame && t === 'A') return glyph('DEDO', M);
    if (!f && M && M === G.FZ_MINI?.caballitos) {
      if (t === 'A') return '<svg class="fzm-g" viewBox="0 0 32 32" role="img" aria-label="salto central"><circle cx="16" cy="16" r="15" fill="#007455" stroke="#eaffae" stroke-width="2"/><path d="M8 23Q8 10 23 10M17 6L23 10L18 16" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      if (t === 'LR') return '<b class="fzm-t fzm-alterna" aria-label="izquierda y derecha"><i></i><i></i></b>';
    }
    const j = LET.indexOf(t); if (j >= 0) { if (!S) return `<b class="fzm-t">${t}</b>`; let P = null; try { const L = M && G.FZ_GPPOS ? G.FZ_GPPOS(M) : null; P = L && L.length ? L[j] || null : G.FZ_GPMODEL && (G.FZ_GPMODEL(M) || {}).p4 ? STD[j] : '*'; /* sin botones propios (cuadro amarillo): el principal */ } catch (e) { }
      const positions = { U: 'arriba', D: 'abajo', L: 'izquierda', R: 'derecha', '*': 'tu botón' };
      if (!f) {
        const center = P === 'D' && ['d:mame','g:kasa'].includes(keyOf(M));
        const label = center ? 'centro' : positions[P] || t;
        return `<b class="fzm-t">${label}</b>`;
      }
      const order = f === 'ns' ? ['R','D','U','L'] : STD;
      const index = P === '*' ? 0 : P ? order.indexOf(P) : j;
      const label = f === 'ps' ? ['cruz','círculo','cuadrado','triángulo'][index]
        : f === 'gen' ? positions[order[index]] : LET[index];
      return S.pos && P ? ico('fzm-b', 'p' + f + P, () => S.pos(P, f), label) : ico('fzm-b', 'b' + f + j, () => S.one(j, f), label); }
    if (t === 'P') return S ? ico('fzm-s', 'st', S.stickSvg, 'palanca') : '<b class="fzm-t">palanca</b>';
    if (t === 'LR') return S ? ico('fzm-s', 'lr', () => S.dpadSvg('LR'), 'izquierda o derecha') : '<b class="fzm-t">◀ ▶</b>';
    if (t === 'DP') return S ? ico('fzm-s', 'dp', () => S.dpadSvg('UDLR'), 'cruceta') : '<b class="fzm-t">cruceta</b>';
    if (t === 'DEDO') return ico('fzm-s', 'dedo', () => DEDO, 'el dedo');
    return esc(t); };
  const fill = (s, M) => esc(s).replace(/\{(A|B|X|Y|P|LR|DP|DEDO)\}/g, (_, t) => glyph(t, M));
  // El bando 1 juega solo. El 0 puede tener dos o tres compañeros.
  // Las metas son comunes al equipo, pero cada tarjeta enseña la acción de un jugador.
  G.FZ_COMO_BANDOS = (M, tp) => {
    if (!tp || tp.teams[1].length !== 1) return null;
    const n = tp.teams[0].length;
    const card = (side, role, goal, move, button, action) => {
      const key = (G.FZ_GPFAM?.() ? glyph('A', M) : '') + `<b class="fz-bando-btn">${button}</b>`;
      return { side, role, html: `<strong>${goal}</strong>
        <div>${glyph('P', M)}<span>${move}</span></div>
        <div>${key}<span>${action}</span></div>` };
    };
    switch (keyOf(M)) {
      case 'e:kanabo': return [
        card(1, 'Gigante', 'Saca a todos de la plaza en 30 s.',
          'Apunta a donde van a correr.', 'GOLPE', 'Fija la mira roja. ¡Cae el mazo!'),
        card(0, 'Corredores', 'Si uno aguanta 30 s, gana el equipo.',
          'Sal del centro blanco. Ahí saltar no sirve.', 'SALTO', 'Salta la onda para ganar velocidad.')
      ];
      case 'e:mamoru': return [
        card(1, 'Guardián', 'Protege al daruma durante 30 s.',
          'Gira el abanico. Con el centro dorado recargas.', 'RÁFAGA', 'Devuelve las bolsas de ese lado.'),
        card(0, 'Lanzadores', `Entre todos, acierten ${n === 3 ? 15 : 10} veces en 30 s.`,
          'Avanza a la izquierda o a la derecha.', 'LANZAR', 'Tira por el lado sin abanico.')
      ];
      case 'e:ninja': return M.capturaUnica ? [
        card(1, 'Guardia', 'Defiende el pergamino durante 15 s.',
          'Mantén la luz sobre un ninja.', 'DESTELLO', 'Elimina a todos en la luz, aun con humo.'),
        card(0, 'Ninjas', 'Si uno llega al pergamino, ganan.',
          'Esquiva la luz. Las flechas te aceleran.', 'HUMO', 'Te oculta, salvo en un destello.')
      ] : [
        card(1, 'Guardia', 'Protege los pergaminos durante 35 s.',
          'Devuélvelos al inicio con la luz.', 'DESTELLO', 'Agranda el círculo de luz.'),
        card(0, 'Ninjas', `Consigan ${n} pergaminos entre todos.`,
          'Llega al pergamino sin entrar en la luz.', 'HUMO', 'Escóndete en el humo para pasar.')
      ];
      default: return null;
    }
  };
  // si falta la entrada: frases del propio minijuego (M.how) para no dejarlo vacío
  const auto = (M) => { let h = ''; try { h = String(M.how(0, [{ kind: 'human' }, { kind: 'human' }]) || ''); } catch (e) { } h = h.replace(/<[^>]*>/g, ''); const ps = h.split(/\s*·\s*/).map(x => x.trim()).filter(Boolean).map(x => x[0].toUpperCase() + x.slice(1) + '.'); return [String(M.d || '').replace(/<[^>]*>/g, '').split(/(?<=[.!?])\s/)[0] || M.n, ...ps]; };
  // Solo enseñamos el modo de mando si el minijuego ha instalado sus controles.
  const padSteps = {
    's:bonsai': ['Elige un brote verde con {DP} o {P}.', 'Pulsa {A} para cortarlo. Tres verdes te dan más tiempo. Evita las flores.'],
    's:shodo': ['El pincel parte del punto rojo. Avanza hasta el verde.', 'Mantén {A} y sigue la guía con {P} o {DP}. Suelta el botón al terminar cada trazo.'],
    'g:ojos': ['Apunta con {P} y mantén {A} para pintar.', 'Rellena el círculo blanco sin salirte de la línea.']
  };
  const instructions = M => {
    const key = keyOf(M), lines = C[key] || auto(M);
    if (padSteps[key] && G.FZ_GPFAM?.() && G.FZ_GPMAP?.[key]?.b?.length) return [lines[0], ...padSteps[key]];
    if (key === 's:yabusame' && !G.FZ_GPFAM?.()) return [
      lines[0], 'Espera en azul. En dorado o verde toca tu botón {A}. El verde marca el centro.', lines[2]
    ];
    if (key === 'g:caballitos' && !G.FZ_GPFAM?.()) return [
      lines[0], 'Alterna las dos flechas {LR} al ritmo del galope para acelerar.', 'Al ver «¡Salta!», toca el botón del centro {A}. Encadena saltos para acelerar.'
    ];
    if (key === 'g:ojos') return [lines[0], lines[1], lines[3]];
    return lines;
  };
  // Los controles de la demostración salen de las mismas marcas que los pasos.
  G.FZ_COMO_CONTROLES = M => {
    const lines = instructions(M);
    const tokens = [...new Set(lines.join(' ').match(/\{(?:A|B|X|Y|P|LR|DP|DEDO)\}/g))];
    const pad = G.FZ_GPFAM && G.FZ_GPFAM();
    const touchOnly = tokens.length === 1 && tokens[0] === '{DEDO}';
    const label = touchOnly ? 'Solo táctil' : pad && G.GP?.familyName ? G.GP.familyName[pad] : 'Pantalla';
    const keys = tokens.filter(t => t !== '{DEDO}' || touchOnly || !pad);
    return `<b>${esc(label)}</b>${keys.map(t => fill(t, M)).join('')}`;
  };
  G.FZ_COMO_KEY = keyOf;
  const somen = M => {
    const photo = (file, alt = '') => `<img src="img/fiesta/somen/${file}.webp" alt="${alt}">`;
    const dish = (way, title, bowl, foods, names) => `
      <div class="som-card">
        <b>${way}</b>
        <div>${photo(bowl, title)}<span>${foods.map(k => photo(k)).join('')}</span></div>
        <strong>${names}</strong>
      </div>`;
    return `<div class="som-guide">
      <div>Usa ${glyph('LR', M)} o toca una flecha antes de que caiga la comida.</div>
      <div class="som-dishes">
        ${dish('Izquierda', 'Vasija azul', 'azul', ['men','oro'], 'Fideos blancos y dorados')}
        ${dish('Derecha', 'Vasija roja', 'roja', ['chile','wasabi'], 'Chile y wasabi')}
      </div>
      <div class="som-gains"><span><b>+1</b> Acierto</span><span><b>+2</b> Dorado</span><span><b>2 s</b> Aturdido al fallar</span></div>
      <div>30 piezas. Cuatro aciertos seguidos te salvan de un aturdimiento.</div>
    </div>`;
  };
  G.FZ_COMO_HTML = (M) => {
    if (M && M === G.FZ_MINI?.somen) return somen(M);
    const [meta, ...pasos] = instructions(M);
    // Si los símbolos ya llevan su lugar escrito, no duplicar «izquierda izquierda».
    const step = p => fill(G.FZ_GPFAM && G.FZ_GPFAM() ? p : p.replace(/\{[ABXY]\} (?=izquierda|derecha|arriba|abajo|centro)/g, ''), M);
    return `<div class="fzm-meta"><i>Meta</i><span>${fill(meta, M)}</span></div><ol class="fzm-steps">${pasos.map((p, n) => `<li><b class="fzm-n">${n + 1}</b><span>${step(p)}</span></li>`).join('')}</ol>`; };
  // Rodajes de la versión 427, a 24 fotogramas/s. El cambio de ritmo
  // está en la película, la simulación de la partida no se modifica.
  const ejemplos = {
    'g:caballitos': [
      [0, 1, 'ritmo', 'Alterna', 'LR'],
      [88, 2, 'espera', 'Prepárate'],
      [108, 2, 'accion', '¡Salta!', 'A'],
      [118, 2, 'vuelo', 'Sobre la valla'],
      [139, 2, 'premio', '¡Impulso!']
    ],
    's:yabusame': [
      [0, 1, 'ritmo', 'Busca la tabla'],
      [74, 1, 'espera', 'Oro o verde'],
      [96, 1, 'accion', '¡Dispara!', 'A'],
      [110, 2, 'vuelo', 'Flecha en vuelo'],
      [144, 2, 'premio', '¡Centro! +1,25']
    ]
  };
  G.FZ_CLIP = M => {
    const k = keyOf(M);
    if (!k) return '';
    const v2 = k === 'g:matcha' || ejemplos[k];
    return 'img/fiesta/clips/' + k.replace(':','-') + (v2 ? '-v2' : '') + '.mp4';
  };
  // Se vuelve a montar al cambiar de mando, sin tocar el vídeo ni el foco.
  G.FZ_ENSAYO = M => {
    const tomas = ejemplos[keyOf(M)];
    if (!tomas || M.clip) return null;
    return tomas.map(([cuadro,paso,estado,texto,tecla]) => ({
      inicio:cuadro / 24, paso, estado,
      html: (tecla ? glyph(tecla,M) : '') + '<span>' + texto + '</span>'
    }));
  };
})();

// El mismo juego conserva su clave de controles y renueva solo la grabación.
(() => {
  const G = K.games, clip = G.FZ_CLIP;
  G.FZ_CLIP = M => M && M === G.FZ_TEAM?.kanabo ? 'img/fiesta/clips/e-kanabo-v2.mp4' : clip(M);
})();
