"""Pilotaje de dos botones en los dos juegos de naves de tvOS."""
from pathlib import Path
import sys

D = Path(sys.argv[1])
def fuente(nombre):
    return Path(__file__).with_name(nombre + '.js').read_text()
def cambia(s,antes,despues):
    if s.count(antes) != 1:
        raise ValueError('Revisar el pilotaje de tvOS en ' + antes[:68])
    return s.replace(antes,despues)

p = D/'fiesta-arcade-juegos.js'
s = p.read_text()
a = s.index('function naves(A){')
b = s.index("juego('cometa',",a)
j = s[a:b]
j = cambia(j,'q.x=i%2?276:44;', 'q.ang=i%2?Math.PI:0;q.x=i%2?276:44;')
j = j[:j.index('  A.ai=q=>')] + fuente('pilotaje') + j[j.index('  A.paso=dt=>'):]
j = j[:j.index('      // La nave patina')] + '      pilotar(q,dt);\n' + j[j.index('      q.escudo-=dt;'):]
j = cambia(j,'''      q.enMira=!!o;
      if(o)q.ang=Math.atan2(o.y-q.y,o.x-q.x);''','      const direccion=apuntar(q,o);')
j = cambia(j,'if(o&&q.pulsado&&!q.cd)', 'if(q.pulsado&&!q.cd)')
j = cambia(j,'const a=(q.ang||0)+k*.2;', 'const a=direccion+k*.2;')
# En la cantera, impedir que una ráfaga fija barra de lado a lado la
# fila de asteroides. Esto también rige para las naves de la CPU.
j = cambia(j,'tiros.push({dueno:q,', 'tiros.push({vida:rocas ? .62 : 2,dueno:q,')
j = cambia(j,'if(b.x<0||b.y<0||b.x>W||b.y>H)', 'if((b.vida-=dt)<=0||b.x<0||b.y<0||b.x>W||b.y>H)')
s = s[:a] + j + s[b:]
s = cambia(s,"'Mantén para disparar. Tu nave apunta sola. Cada impacto vale dos puntos. La estrella te da disparo triple.'",
    "window.KFJ?.en?'Hit +2. A star gives triple shots for six seconds.':'Impacto +2. La estrella da tiro triple durante seis segundos.'")
s = cambia(s,"'Mantén para disparar. Cada roca vale uno y el cometa dorado cinco. Si una roca te toca, pierdes un punto.'",
    "window.KFJ?.en?'Move closer. Rock +1, gold comet +5. Crash −1.':'Acércate. Roca +1, cometa dorado +5, choque −1.'")
p.write_text(s)

p = D/'fiesta-arcade-sala.js'
s = p.read_text()
s = cambia(s,"cometa:['Dispara al más cercano','Impacto +2']", "cometa:['Apunta y dispara','Impacto +2']")
s = cambia(s,'  const tarjetas=partida.p.map(q=>{',fuente('mandos-vuelo')+'\n  const tarjetas=partida.p.map(q=>{')
s = cambia(s,"    retratos(tarjeta,partida,q,'cuenta',null,reducido);","""    if(navesTV&&!q.cpu){
      const ayuda=tarjeta.vuelo=document.createElement('div');
      ayuda.className='kt-piloto';ayuda.hidden=true;d.append(ayuda);
    }
    retratos(tarjeta,partida,q,'cuenta',null,reducido);""")
s = cambia(s,"    $('.fxa-texto b').textContent=acc+' · '+ficha.boton;", """    if(navesTV){
      etiquetasVuelo();
      const facil=tarjetas.every((c,i)=>!c.vuelo||c.vuelo.hidden||sencillo.has(i))||
        [...navigator.getGamepads()].filter(Boolean).every(g=>G.GP.famOf(g)==='sr');
      $('.fxa-texto b').textContent=facil?(en()?'Steer toward the target and hold fire.':'Señala el objetivo y mantén tiro.'):
        (en()?'Steer left or right. Hold gas to fly.':'Gira con la palanca. Mantén motor para avanzar.');
    }else $('.fxa-texto b').textContent=acc+' · '+ficha.boton;""")
s = cambia(s,'{a:false,x:0,y:0,toque:false}', '{a:false,x:0,y:0,toque:false,motor:false,clasico:false}')
s = cambia(s,'''    const old=lectores.get(gp.index);
    lectores.set(gp.index,{a:datos.a,plus,volver,cambio,x:Math.sign(datos.x)});
    const asignado=G.GP?.playerOf?.(k);
    const i=asignado!=null?indices.indexOf(asignado):plazas[k];''','''    const old=lectores.get(gp.index),i=piloto(gp,k),alternar=navesTV&&tecla(gp,5);
    if(navesTV)ajustarVuelo(gp,i,datos);
    lectores.set(gp.index,{a:datos.a,plus,volver,cambio,alternar,x:Math.sign(datos.x)});
    if(navesTV&&modo==='guia'){
      if(!old)instruccion();
      if(old&&alternar&&!old.alternar&&i>=0&&tarjetas[i]?.vuelo&&G.GP.famOf(gp)!=='sr'){
        if(sencillo.has(i))sencillo.delete(i);else sencillo.add(i);
        instruccion();window.sonInicio?.('mover',.45);return true;
      }
    }''')
s = cambia(s,'      red?.leer(i,input[i]);', '''      if(navesTV){e.motor=!!b.motor;e.clasico=!!b.clasico;}
      red?.leer(i,input[i]);''')
p.write_text(s)
