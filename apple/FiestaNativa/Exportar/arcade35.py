"""Arte del arcade. Sólo cambia los pintores de la copia exportada a tvOS."""
from pathlib import Path
import sys

raiz = Path(sys.argv[1])
def archivo(sufijo):
    return raiz / ('fiesta-arcade-' + sufijo + '.js')

def sustituir(antes, despues):
    global s
    if s.count(antes) != 1:
        raise SystemExit('Revisar pintor de arcade para TV en ' + str(f) + ' junto a ' + antes[:68])
    s = s.replace(antes, despues)

def tras(marca, dibujo):
    sustituir(marca, marca + '\n' + dibujo)

f = archivo('paisajes')
f.write_text(f.read_text() + '\n' + Path(__file__).with_suffix('.js').read_text())

f = archivo('juegos')
s = f.read_text()
# Rayo del puerto, Pareja relámpago y Cuatro orillas.
sustituir("'#0a0b2bd9'", "'#0a0b2b84'")
tras('g.r(x,y,q.vertical?2:a,q.vertical?h:2,blanco);', """
      // Muescas simétricas hacia el centro de golpeo y cantos de latón.
      for(const s of [-1,1]){
        const u=q.pos+s*(largo/2-7);
        if(q.vertical){r(x+1,u,4,2,oro);r(x+1,u-s*3,2,2,blanco);}
        else{r(u,y+1,2,4,oro);r(u-s*3,y+1,2,2,blanco);}
      }""")
sustituir('    g.bola(b.x,b.y,4,oro);',"""    g.disco(b.x,b.y,7,'#ffdb5b36');
    g.bola(b.x,b.y,4,oro);
    r(b.x-2,b.y+1,5,1,'#ff8330');r(b.x-1,b.y-2,2,3,blanco);
    if(!A.reducido&&b.v>205)g.luz(b.x-2,b.y-1,blanco,2);""")
# Patio compartido.
tras("r(x+8,y+7,3,3,'#fff4bd94');","""          // El esmalte se hornea al secar la casilla.
          r(x+1,y+14,17,2,'#3a0d3c38');r(x+2,y+2,2,2,'#fff8deaa');
          for(const j of [2,14])r(x+j,y+16,3,1,'#ffefd86a');
          if(v===0)for(const a of [4,12])for(const b of [3,11])r(x+a,y+b,3,3,c);
          if(v===1){r(x+3,y+3,3,2,c);r(x+12,y+6,3,2,c);}
          if(v===2){r(x+8,y+2,3,2,c);r(x+3,y+7,2,3,c);r(x+14,y+7,2,3,c);}
          if(v===3){r(x+8,y+4,3,2,blanco);r(x+5,y+11,9,1,'#fffbd68a');}""")
tras('g.gema(gema.x,y,col,libre?9:7);luz(gema.x-3,y-4,blanco,2);',"""    // La cornamenta identifica al portador incluso con los cuatro juntos.
    const nivel=Math.max(9,y);
    for(const lado of [-1,1]){
      const x=gema.x+lado*7;
      g.linea(x,nivel+2,x+lado*5,nivel-5,tinta,3);
      g.linea(x,nivel+2,x+lado*5,nivel-5,oro,2);
      r(x+lado*2,nivel-8,2,6,oro);r(x+lado*2,nivel-8,2,2,blanco);
    }""")
tras("aro(x,y,8,'#ffbe58');","""        for(let i=0;i<8;i++){
          const a=i*circulo/8;
          r(x-1+7*Math.cos(a),y-1+7*Math.sin(a),2,2,oro);
        }
        disco(x,y,6,'#5c153c');""")
tras("r(x-15,y-9,31,2,q.color);r(x-17,y-11,3,3,oro);r(x+15,y-11,3,3,oro);","""      for(const j of [-13,13]){
        r(x+j-2,y-6,5,11,tinta);r(x+j-1,y-4,3,7,'#ff7539');r(x+j,y-4,1,6,blanco);
      }
      r(x-8,y+9,17,2,oro);r(x-12,y+11,25,1,q.borde);""")
tras("aro(foco.x,foco.y,29,oro,2);","""      for(let i=0;i<6;i++){
        const a=i*circulo/6+t*.45;
        const u=Math.cos(a),v=Math.sin(a);
        r(foco.x+u*23-1,foco.y+v*23-1,3,3,'#fffbd6b8');
        r(foco.x+u*20,foco.y+v*20,2,2,oro);
      }""")
tras("r(b.x+4*s,y-2,2,2,tinta);texto('+3',b.x,y-13,oro,9);","""          r(b.x+4*s,y-2,1,1,blanco);r(b.x-3*s,y-4,5*s,1,blanco);
          r(b.x-s,y+3,4*s,2,'#f57337');r(b.x-4*s,y-1,3*s,2,'#e45031');
          r(b.x-9*s,y+c,3*s,1,blanco);""")
tras("r(x,58,s*8,72,q.color+'9e');r(x,58,s*3,72,q.color);","""        for(const j of [2,5,8])r(x+s*j,59,1,71,'#edffe7a0');""")
tras('g.bola(b.x,b.y,7,blanco);',"""      r(b.x-5,b.y+3,11,2,'#a7b4da');r(b.x-3,b.y+5,7,2,'#7386b8');""")
f.write_text(s)

# Tres minas. En la capa persistente, sólo las paredes expuestas y sus vecinos.
f = archivo('mina')
s = f.read_text()
tras('r(x,y,L,L,suelo);',"""        if(luna){
          const z=x+2+tono;
          r(z,y+2,4,8,'#6bc0ec48');r(z+2,y+4,5,6,'#263c8180');
          linea(z,y+10,z+6,y+4,'#7ac1e083');r(z+3,y+10,3,2,'#87d2ed88');
        }else if(duo){
          for(let j=0;j<3;j++){
            const a=y+j*5;r(x,a,16,1,'#36193455');r(x+((j*6+i)%15),a,1,4,'#581f3c4a');
          }
          r(x+1,y+11,13,2,coloresEquipo[i%N<9?0:1]+'47');
        }else{
          const z=x+4+tono;
          r(z-2,y+4,5,7,'#dc6431');r(z-1,y+3,3,5,'#f08b36');
          r(z-1,y+4,1,3,'#ffe696');r(z+2,y+9,2,2,'#ffbd55');
        }""")
tras("r(x+3,y+4,9,7,'#8f84ac');linea(x+2,y+9,x+10,y+2,'#c0b7d6');r(x+11,y+11,3,2,'#493762');","""        for(const j of [2,12]){r(x+j,y+2,2,2,'#ede8db');r(x+j,y+12,2,2,'#362941');}
        r(x+4,y+7,8,2,'#493762');r(x+7,y+4,2,8,'#493762');""")
tras("r(x+7,y+4,2,4,blanco);","""          r(x+5,y+10,7,1,'#9e613f');r(x+8,y+11,1,3,col);
          r(x+2,y+14,12,1,col+'52');""")
f.write_text(s)

# Ocho carreras con señales específicas para cada carril.
f = archivo('pista')
s = f.read_text()
tras("r(x-32,y+1,30,2,q.color);r(x-31,y+4,27,1,'#887193');","""    r(x-31,y-8,22,1,'#99d9fb');r(x-13,y-6,1,7,'#83a7c8');
    for(const k of [-28,-22,-9]){
      r(x+k,y+5,5,2,tinta);r(x+k+1,y+5,3,1,'#b9cfdb');
    }
    r(x-7,y-3,2,1,blanco);""")
tras("r(x-28,suelo-19,56,5,tinta);r(x-27,suelo-19,54,2,coral);","""          for(const j of [-26,24]){
            r(x+j,suelo-14,3,17,'#48264a');r(x+j,suelo-13,1,14,'#ffc07c');
            r(x+j-1,suelo-13,5,3,'#fffbbf');
          }""")
tras("r(x-2,y-3,2,2,blanco);r(x+2,y-3,2,2,blanco);","""    r(x-5,y-2,2,3,coral);r(x+4,y-2,2,3,coral);
    r(x-2,y+2,5,1,blanco);r(x,y+3,1,2,oro);
    for(const s of [-1,1])linea(x+s*3,y-4,x+s*6,y-2,blanco);""")
tras("r(x-7,cy+3,3,2,oro);r(x+5,cy+3,3,2,oro);","""          for(const d of [-5,-1,3]){r(x+d,cy-2,2,3,tinta);r(x+d+1,cy-3,2,2,tinta);}
          r(x-7,cy-5,3,2,oro);r(x+5,cy-5,3,2,oro);""")
tras("g.bola(x,cy,d,o.escaso?oro:'#c4f2ff');","""          r(x-2,cy-2,3,2,blanco);r(x-1,cy+2,4,1,o.escaso?'#ff9037':'#72bfff');
          for(const s of [-1,1]){
            linea(x+2*s,cy+6,x+6*s,cy+2,'#ffb8be');
            r(x+5*s,cy+1,1,2,blanco);
          }""")
tras("r(x-4,suelo,9,4,'#cd3d53');r(x-3,suelo,7,1,blanco);","""          r(x-5,suelo+3,11,1,tinta);r(x-7,suelo+5,14,1,'#a5f6ffbb');""")
tras("r(u-8,v+4,16,1,tinta);r(u,v-20,1,19,blanco);","""        r(u-10,v+2,19,1,oro);r(u+1,v-21,7,3,q.color);r(u+1,v-21,4,1,blanco);
        for(const k of [-6,0,6])r(u+k,v+1,2,2,tinta);""")
tras("r(x-10,suelo-23,21,8,'#b3254d');r(x-10,suelo-17,21,2,coral);","""          for(const s of [-1,1]){
            r(x+7*s,suelo-24,2,8,oro);r(x+7*s,suelo-22,1,3,blanco);
            r(x+4*s,suelo-29,1,5,'#ffbe65');
          }""")
tras("r(x-2,y-5,3,1,'#d6ac91');r(x+3,y-2,2,1,'#d6ac91');","""      r(x-3,y-3,1,2,tinta);r(x+3,y-3,1,2,tinta);
      r(x-5,y,2,1,coral);r(x+4,y,2,1,coral);r(x,y+1,1,2,'#53af84');""")
tras("r(x-6,y-5,13,11,tinta);r(x-5,y-4,11,9,alto?'#ac5025':'#a22f33');","""    r(x-3,y-6,7,2,'#eb8a4f');r(x-3,y+5,7,1,'#632047');
    r(x-5,y-2,2,5,'#fa8f4e');r(x+3,y-2,3,5,'#692143');""")

# Puestos. El dibujo no anticipa la respuesta, sólo acompaña el instante
# en que se revela cada objetivo o la acción que ya se ha confirmado.
tras("r(x-14,5,28,16,tinta);r(x-12,6,24,1,q.color);","""      for(const d of [-1,1]){
        r(x+14*d,8,d*6,10,q.borde);r(x+14*d,8,d*6,2,q.color);
        r(x+15*d,11,d*2,6,oro);r(x+18*d,12,d*2,3,tinta);
      }""")
tras("r(k+4,y+5,d*.35,1,'#fff4cc46');","""    if(d>=14){
      r(k+4,y+8,d-8,2,'#542139');r(k+2,y+9,d-4,1,'#ffc383');
      for(let j=k+7;j+2<k+d-5;j+=6){r(j,y+3,3,4,'#722739');r(j,y+3,2,3,'#ffeb98');}
    }""")
tras("g.gema(v,y,col,6);","""      linea(v-4,y,v,y+5,'#f76e49');linea(v,y+5,v+4,y,col);
      r(v-3,y-3,5,1,'#ffffff');r(v-1,y-6,2,3,blanco);""")
tras("for(let k=-2;k<=2;k++)linea(z+k*5,y+1,z+k*4,y+10,oro);","""    for(let j=0;j<3;j++)for(let k=-2;k<=1;k++)
      r(z+k*4+(j%2)*2,y+3+j*3,3,1,'#ffe9a3');""")
tras("r(v-12,77,26,2,'#30426a');","""    // Flecos de papel y marcas de orientación del blanco.
    for(const s of [-1,1]){
      r(v+9*s,62,2,10,'#ffc776');r(v+9*s,67,2,6,'#ffe8df');
      r(v+s*11-1,47,3,2,blanco);r(v-1,47+s*11,2,3,blanco);
    }
    r(v-5,35,9,1,'#ffb191');""")
tras("const k=tiro?(A.reducido?1:Math.min(1,t/.15)):0;","""    r(x-4,113,9,3,'#c94a37');r(x-3,113,7,1,oro);
    for(const s of [-1,1])r(x+12*s,118,2,4,oro);""")
tras("disco(v-5,y-6,3,blanco);disco(v+6,y-5,2,blanco);r(v-12,y+1,25,2,tinta);","""      r(v-2,y-11,5,2,'#ffd894');r(v-7,y-10,4,1,'#ff9d73');
      r(v-5,y+8,3,1,coral);r(v+4,y+8,3,1,coral);r(v-1,y+9,3,1,tinta);""")
tras("for(const d of [-11,10])r(z+d,y+2,3,12,oro);","""    r(z-7,y+3,13,1,'#ffffff87');r(z-5,y+12,10,1,tinta);
    g.gema(z,y+7,oro,4);""")
tras("r(x-11,90+y0,23,5,tinta);r(x-9,91+y0,19,2,oro);r(x-1,95+y0,3,5,'#ed523f');","""    for(const s of [-1,1]){
      r(x+15*s,55+y0,2,21,'#530c2555');r(x+14*s,60+y0,1,12,'#fffabe80');
      r(x+8*s,38+y0,3,3,blanco);r(x+9*s,91+y0,1,7,oro);
    }
    r(x-7,89+y0,15,1,'#ffdf95');""")
tras("r(x+a-8,38,17,3,'#674033');r(x+a-8,38,17,1,oro);r(x+a-3,29,2,6,blanco);","""    for(let j=-4;j<6;j+=3)r(x+a+j,34,2,2,'#8d4f38');
    r(x+a-5,30,11,1,oro);r(x+a-1,41,3,3,'#fe9c53');
    if(t<.36&&q.serie&&!A.reducido)for(const s of [-1,1]){
      const u=x+a+s*(11+t*37);
      r(u,31,1,8,oro);r(u+s*2,33,1,4,blanco);
    }""")
tras("g.bola(x,y,7,v);","""    // El eco que se puede tocar tiene orejas abiertas y luz turquesa.
    for(const s of [-1,1]){
      r(x+s*3-1,y-10,3,5,tinta);r(x+s*3,y-9,1,4,v);
      r(x+s*3-1,y-1,2,3,tinta);r(x+s*4-1,y+2,2,1,blanco);
    }
    if(f>=.45&&f<=.64){r(x-12,103,25,2,aqua);g.luz(x+14,100,blanco,2);}""")
tras("r(x-22,81,45,19,'#532538');r(x-20,82,41,15,'#b96034');","""    for(const s of [-1,1]){
      r(x+18*s,80,3,19,oro);r(x+18*s,82,1,16,blanco);
      r(x+14*s,82,2,16,'#753936');
      r(x+12*s,99,8*s,2,'#2d1732');
    }""")
tras("r(z+d*12,68,-d*a,2,'#793447');r(z+d*12,48,-d*a,2,'#793447');","""        r(z+d*12,84,-d*a,2,'#662344');
        if(a>=7){
          for(const k of [52,71]){
            r(z+d*10,k,-d*6,12,'#84283d');
            r(z+d*9,k+1,-d*4,9,'#e6603c');
            r(z+d*8,k+3,-d*2,4,'#fbae56');
          }
        }
        r(z+d*13,44,1,44,'#fcb56a');""")
sustituir("g.bola(x,50,16,tonos[d+1]);g.texto(numeros[d+1],x,50,blanco,12);","""g.bola(x,50,16,tonos[d+1]);
      for(let j=0;j<8;j++){
        const a=j*circulo/8,l=q.ya&&q.serie&&!A.reducido?17+L(t,0,.28)*24:17;
        r(x+Math.cos(a)*l-1,49+Math.sin(a)*l,2,2,oro);
      }
      disco(x,50,11,tinta);g.texto(numeros[d+1],x,50,blanco,12);""")
tras("disco(x,43,17,tinta);disco(x,43,15,'#f36d38');","""      for(const s of [-1,1]){
        linea(x+s*13,28,x+s*8,33,'#ffb08b',2);
        r(x+s*10,34,4*s,3,'#af344b');
      }
      r(x-1,28,3,7,'#fff1c9');r(x-3,30,7,2,'#fff1c9');""")
tras("r(x-2,48,5,3,tinta);","""      linea(x-3,53,x,51,tinta);linea(x,51,x+3,53,tinta);
      r(x-1,48,2,1,blanco);""")
# Un pergamino de ritmo por calle y fichas de percusión con caras.
sustituir("      r(51,y-1,W-58,2,'#fff8de2e');","""      R.sello(g,'pergaminoTV'+n,183,y,264,Math.floor(h-4),(g,u,v)=>{
        const {r}=g;
        for(let i=-130;i<130;i+=14){
          for(const s of [-1,1]){
            r(u+i,v+s*(v-3),8,1,'#9363a8');
            r(u+i+3,v+s*(v-6),3,2,'#604188');
          }
        }
        r(u-132,v-1,261,2,'#fff8de44');
      });""")
sustituir("        disco(x,y,R2+2,tinta);disco(x,y,R2+1,blanco);disco(x,y,R2-1,o.oro?oro:coral);disco(x-R2*.3,y-R2*.35,Math.max(1,R2*.25),'#fff8');","""        R.sello(g,'notaTV'+n+(o.oro?'oro':'roja'),x,y,44,44,(g,x,y)=>{
          const {r,disco}=g;
          disco(x,y,R2+2,tinta);disco(x,y,R2+1,blanco);disco(x,y,R2-1,o.oro?oro:coral);
          for(const s of [-1,1]){
            r(x+s*4-1,y-3,2,4,tinta);r(x+s*6-1,y+1,3,1,blanco);
          }
          r(x-2,y+3,5,1,tinta);r(x-1,y-7,3,2,blanco);
        });""")
f.write_text(s)

# Un salto o una inmersión junto al borde no debe decapitar al personaje
# de la calle de arriba. Se mantiene la marca de contacto en la altura real.
sustituir('        g.pj(q,u,pies,agacha?alto1*.6:pistas?24:alto1+2,pose,t);',"""        const tam=agacha?alto1*.6:pistas?20:buceo?Math.min(alto1,20):alto1+2;
        const apoyo=L(pies,z+Math.ceil(tam*1.07),z+h-5);
        g.pj(q,u,apoyo,tam,pose,t);
        if(v<apoyo-tam*.55&&buceo)r(u+9,v,3,1,aqua);""")
sustituir('          const cy=pies-1;', '          const cy=apoyo-1;')
# El taiko vive en un carril, sin la marca flotante de la vista cenital.
sustituir("g.pj(q,27,y+Math.min(16,h/2-3),Math.min(26,h-14)", "g.pj(q,27,y+Math.min(16,h/2-5),Math.min(26,h-18)")
f.write_text(s)

f=raiz / 'fiesta-arcade.js'
s=f.read_text()
a=s.index('  function gema(x,y,col=oro,t=5){')
b=s.index('  function bola(',a)
# Las gemas se muestran en un conjunto cerrado de colores y tamaños.
s=s[:a]+"""  function gema(x,y,col=oro,t=5){
    sello({c,r},'joyaTV'+t+col,x,y,2*t+4,2*t+4,(g,x,y)=>{
      const {r}=g;
      for(let i=-t;i<=t;i++){
        const a=i<0?Math.round(t+i*.6):t-i;
        r(x-a-1,y+i,a*2+3,1,tinta);
        r(x-a,y+i,a*2+1,1,col);
        if(i>0)r(x-a,y+i,a*2+1,1,'#5416526b');
        r(x,y+i,a+1,1,i<0?'#fff7cd85':'#47185966');
        if(i<0)r(x-a,y+i,Math.max(1,a>>1),1,'#ffffffa4');
      }
      r(x-t+1,y,2*t-1,1,'#fff9b69c');
      r(x-Math.ceil(t*.55),y-Math.ceil(t*.54),2,2,blanco);
      r(x,y+1,1,Math.max(1,t-2),'#fff9bd80');
    });
  }
"""+s[b:]
# Reutilizar la misma referencia al pincel y el pintor por gema.
sustituir('  return {c,r,linea,disco,aro,texto,gema,bola,pj,luz,flecha,arco,get quieto(){return pj.quieto;},set quieto(v){pj.quieto=v;}};', '''  const pincelActual={c,r,linea,disco,aro,texto,gema,bola,pj,luz,flecha,arco,get quieto(){return pj.quieto;},set quieto(v){pj.quieto=v;}};
  return pincelActual;''')
sustituir("sello({c,r},'joyaTV'", "sello(pincelActual,'joyaTV'")
f.write_text(s)
