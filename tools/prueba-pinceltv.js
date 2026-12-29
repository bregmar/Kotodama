// node tools/prueba-pinceltv.js
// Para dibujar cada fotograma de las 87 combinaciones, añade --todos.
'use strict';
const fs = require('node:fs'), path = require('node:path');
const vm = require('node:vm'), assert = require('node:assert/strict');
global.K = {games:{}};
for (const archivo of ['apple/TV/Motor/PincelTV.js', 'fiesta-pixel-reparto.js', 'fiesta-arcade.js',
  'fiesta-arcade-juegos.js','fiesta-arcade-mina.js','fiesta-arcade-pista.js','fiesta-arcade-paisajes.js']) {
  vm.runInThisContext(fs.readFileSync(path.join(__dirname,'..',archivo),'utf8'),{filename:archivo});
}
const {crear, iniciarCuadro} = PincelTV;
const {FZ_ARCADE:R, FZ_PIXEL:F} = K.games;
const {W,H} = R;
const a = crear(9,5), ctx = a.getContext('2d');
ctx.fillStyle = '#14283c';
ctx.fillRect(0,0,9,5);
assert.deepEqual(Array.from(new Uint8Array(a.pixels.buffer,0,4)), [20,40,60,255]);
ctx.save();
ctx.beginPath();
ctx.rect(1,1,5,3);
ctx.clip();
ctx.fillStyle = '#ff000080';
ctx.fillRect(9,5,-9,-5);
ctx.save();
ctx.translate(2,2);
ctx.scale(2,2);
ctx.fillStyle = '#abc';
ctx.fillRect(0,0,1,1);
ctx.restore();
ctx.restore();
assert.equal(a.pixels[0],0xff3c2814);
assert.equal(a.pixels[10],0xff1e148a);
assert.equal(a.pixels[20],0xffccbbaa);
assert.equal(a.pixels[9*4+3],a.pixels[0]);
assert.equal(ctx.fillStyle,'#14283c');
const b = crear(9,5), otro = b.getContext('2d');
otro.translate(9,0);
otro.scale(-1,1);
otro.drawImage(a,0,0);
for(let y=0; y<5; y++) for(let x=0; x<9; x++) {
  assert.equal(b.pixels[y*9+x],a.pixels[y*9+8-x]);
}
b.width = 0;
assert.equal(b.pixels.byteLength,0);

// El sombreado de carril debe reproducir hasta el último píxel móvil.
const fondo = crear(W,H), telon = R.pincel(fondo.getContext('2d'));
R.fondo(telon,'puerto');
assert.notEqual(fondo.pixels[40], fondo.pixels[W*40+40]);
const copia = crear(W,H), referencia = crear(W,H);
for (let paso = 0; paso < 10; paso++) {
  iniciarCuadro(copia,fondo);
  referencia.pixels.set(fondo.pixels);
  for (const cv of [copia,referencia]) {
    const g = R.pincel(cv.getContext('2d'));
    g.r(paso*16,60,23,19,'#ffc');
    g.r(0,0,W,H,'#40506291');
    g.r(0,10,W,H-20,'#fff4');
    g.texto('¡Atención, tú!',140,25,R.oro,12);
    F.pintar(g.c,'tengu',138+paso*5,125,48,'correr',paso/8,-1);
    assert.equal(g.c.pila.length,0);
  }
  assert.deepEqual(copia.pixels,referencia.pixels);
}
// El recuadro 16:9 debe conservar la última fila de píxeles y el centro.
const tv = crear(448,252);
for (let t = 0; t < 2; t++) {
  iniciarCuadro(copia,fondo);
  copia.pixels[0] = 0xffec8510 + t;
  tv.ctx.drawImage(copia,64,32);
  for (let y = 0; y < H; y++) {
    const inicio = (32+y)*448+64;
    assert.deepEqual(tv.pixels.subarray(inicio,inicio+W),copia.pixels.subarray(y*W,(y+1)*W));
    assert.equal(tv.pixels[inicio-1],0);
    assert.equal(tv.pixels[inicio+W],0);
  }
}
const personajes = ['neko','tengu','hakuryu','zumian'];
const intervalo = process.argv.includes('--todos') ? 1 : 90;
let partidas=0, cuadros=0;
assert.equal(R.lista.length,35);
for (const ficha of R.lista) {
  for (let n=ficha.min; n<=ficha.max; n++) {
    const juego = R.simular(ficha.id,Array.from({length:n},(_,i)=>({kind:'cpu',pj:personajes[i]})),11534);
    R.fondo(telon,ficha.clima);
    R.paisaje(telon,juego);
    const pantalla = crear(W,H), g = R.pincel(pantalla.getContext('2d'));
    let paso=0;
    while (!juego.fin) {
      juego.avanzar(1/60,[]);
      assert(++paso <= ficha.segs*60+1, ficha.id);
      if ((paso-1)%intervalo && !juego.fin) continue;
      iniciarCuadro(pantalla,fondo);
      juego.dibujar(g);
      assert.equal(g.c.pila.length,0,ficha.id);
      if (paso===1) {
        assert.notDeepEqual(pantalla.pixels,fondo.pixels,ficha.id);
        assert(pantalla.pixels.every(pixel=>(pixel>>>24)===255),ficha.id);
      }
      cuadros++;
    }
    F.limpiar();
    partidas++;
  }
}
assert.equal(partidas,87);
console.log(R.lista.length,'juegos,',partidas,'partidas,',cuadros,'fotogramas renderizados en Node');
