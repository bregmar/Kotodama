// El título y las instrucciones ES proceden de los cartuchos compartidos.
// La tercera columna de cada juego es la pista de control del salón.
var IdiomasTV = (() => {
  'use strict';
  const en = {
    palas:['Harbor Rally','Guard your end. Each goal costs one point. Bounce shots off the side walls as the ball speeds up.','Slide'],
    parejas:['Lightning Pairs','Cover your half of the goal. Your partner guards the other half. A goal costs the team one point.','Slide'],
    cuatro:['Four Shores','Guard your edge. Use the tip of your paddle to aim. Keep more points than your rivals.','Slide'],
    cometa:['Firefly Squadron','Hold to fire at the nearest unshielded rival. Each hit earns two points.','Fire'],
    astros:['Star Quarry','Hold to shoot. Each rock or shard earns one point. Dodge fragments and red warnings.','Fire'],
    murales:['Tidal Tiles','Step on a tile to paint it. Closest to the center wins a tie. Keep the most tiles.','Move'],
    coronas:['The Deer’s Jewel','Tag the carrier to steal the gem. Score one point every half second you hold it.','Chase'],
    bomba:['Thunder Drum','Tag a rival to pass the drum. Wait for the blue ring to fade. Lose one point if the timer runs out on you.','Pass'],
    paquetes:['Forest Post','Pick up a gem and return to your matching base. Each delivery earns three points.','Deliver'],
    foco:['Moon Clearing','Follow the sparks. Light your petal inside the moon. Earn one point every half second, even when sharing.','Move'],
    estanques:['Pearl Catch','Find a pearl. Cast when your ring turns gold. A miss slows the next cast.','Cast'],
    futbol:['Bamboo Ball','Dribble to the other goal. When your ring appears, aim up or down and shoot. Change your aim next time.','Shoot'],
    pozo:['Moon Mine','Dig below the sack and move away. Coin +4, crystal +1. A red arrow warns of the oni.','Dig'],
    veta:['Twin Veins','Dig below a sack, then step aside. Coin +4, crystal +1. Points are shared with your teammate.','Dig'],
    ambar:['Buried Amber','Dig under a sack and step away. Coin +4, crystal +1. Watch for gold frames when the meter fills.','Dig'],
    tejas:['Kyoto Rooftops','Jump just before a barrel reaches you. Hold for a higher jump over a stack of two.','Jump'],
    tunel:['Amber Grotto','Jump over barrels. Stay low under the red ceiling. Release between jumps.','Jump'],
    cometas:['Kite Parade','Hold to climb, release to dive. Fly through the gap. The center earns three points.','Climb'],
    perlas:['Pearls of Ise','Hold to dive. Release to rise. Gold pearls earn three points.','Dive'],
    estacion:['Valley Express','Brake when the arrow enters the station. Hold until you stop, release to go. Center +3.','Brake'],
    velas:['Strait Regatta','Hold to speed up. Release before red. Cross at high speed for up to three points.','Speed up'],
    bici:['Three Lanes','Move up or down to dodge barriers. Collect gems in the center lane to double your points.','Change lanes'],
    merienda:['Rice Run','Run over the rice bites. Jump only the red crosses or lose two points.','Jump'],
    cesta:['Floating Baskets','Slide under the gems. Gold earns three points, white one. Catch in the center for a bonus.','Move'],
    torre:['Cedar Tower','Drop the beam on your tower. Align it to keep its width. Rebuild after a fall.','Drop'],
    arco:['Shrine Archery','Fire as the sight crosses the golden center of the target to earn three points.','Fire'],
    setas:['Red Caps','Move your hammer to the blue sprout. Hit when the mushroom opens. Speed earns more.','Hit'],
    faros:['Harbor Watch','Tap only for the gem in the lantern. Wait for a cross or an unlit lantern. Speed earns more.','Light'],
    campanas:['Bronze Bells','Hold to charge. Release in the golden center. One try per round.','Charge'],
    pulso:['River Drum','Tap once when the gold ring matches the drum. A perfect beat earns three points.','Tap'],
    fuegos:['Sky Code','Choose the matching light. Left for I, up for II, right for III. Center the stick between signals.','Choose'],
    espejos:['Fox Mirror','Move opposite the arrow. Center your stick before the next signal.','Reverse'],
    bancos:['Harvest Lightning','Bank before the red warning ends. Three or more gems earn +2. The gold zone gives +1.','Bank'],
    eco:['Two Echoes','Wait through the first red bounce. Tap at the start of the second bounce when YOU appears.','Tap'],
    sendas:['Mountain Messages','Remember which gate hid the gem. When PICK appears, move left or right.','Choose']
  };
  const tips = {
    'Salta':'Jump','Pasa':'Go','Mantén':'Hold','Suelta':'Release','¡Centro!':'Center!','Parada':'Stop',
    '¡Frena!':'Brake!','Repara':'Repair','¡Suelta!':'Let go!','¡Bien!':'Nice!','¡Firme!':'Steady!',
    'Reconstruye':'Rebuild','¡Doble!':'Double!','Alinea':'Align','Se escapó':'Missed','¡Diana!':'Bullseye!',
    'Izquierda':'Left','Derecha':'Right','Otra vez':'Retry','¡Golpea!':'Hit!','Apunta':'Aim','¡Ahora!':'Now!',
    'No pulses':'Wait','Espera':'Wait','Sin tiempo':'Time up','Pasaste':'Too far','Carga':'Charge',
    '¡Ya!':'Now!','¡Al ritmo!':'On beat!','Pronto':'Early','Tarde':'Late','¡Eco!':'Echo!',
    'Muy pronto':'Too soon','Muy tarde':'Too late','Mira':'Watch','¡Tú!':'You!','Siguiente':'Next',
    '¡Ahora +1!':'Now +1!','¡Rayo!':'Bolt!','Cosecha':'Harvest','¡Guarda!':'Bank!',
    'Recuerda':'Remember','Centra':'Center','¡Elige!':'Pick!','Al revés':'Reverse','¡Rayo +1!':'Bolt +1!',
    '¡Perfecto!':'Perfect!','¡Gol!':'Goal!','Cava bajo el saco':'Dig below the sack','¡Apártate!':'Step aside!',
    'Atrapa la moneda':'Catch the coin','Esquiva a los oni':'Dodge the oni','Cristal +1':'Crystal +1',
    'Moneda +4':'Coin +4','Te aturde':'Stuns you'
  };
  function aviso(s) {
    if(typeof s!=='string') return s;
    return tips[s] || s.replace(/^J([1-4])$/,'P$1').replace(/^Cobras /,'Bank +').replace(/^Perdiste /,'Lost ');
  }
  const palanca = new Set('pozo veta ambar palas parejas cuatro murales foco coronas paquetes bomba bici cesta espejos fuegos sendas'.split(' '));
  const ambos = new Set('cometa astros futbol estanques setas'.split(' '));
  function ficha(f,ingles){
    const [nombre,descripcion,accion]=ingles?en[f.id]:[f.n,f.d,f.boton];
    const mover=ingles?'Stick':'Palanca', pulsar=ingles?'Action':'Botón';
    const control=palanca.has(f.id)?mover:ambos.has(f.id)?mover+' + '+pulsar:pulsar;
    return {id:f.id,nombre,descripcion,control:control+'   ·   '+accion,modo:f.modo,min:f.min,max:f.max};
  }
  return {ficha,aviso};
})();
