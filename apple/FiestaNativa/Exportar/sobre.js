// Reparto privado. El aviso nunca dibuja la identidad y todos los papeles
// tienen el mismo reverso, duración y sonido, incluso al volver de pausa.
function sobreTV(g,s,carga,cara,w,h,quieto){
  const p=s.ps[s.humanos[s.turno]],nombre=(window.KFJ?.en?'P':'J')+(p.i+1)+'  ·  '+p.nombre;
  const d=Math.min(w,h),x=w*.5,y=h*.49;
  const pedir=s.fase==='ojos',ver=s.ver&&s.fase==='papel',cerrado=s.fase==='ocultar';
  const L=(a,b)=>window.KFJ?.en?b:a;
  const t=quieto?1:Math.min(1,(s.t-s.cambio)*3.4),u=1-(1-t)**3;
  const ancho=Math.min(w*.81,d*1.24),alto=d*.61;
  const ci=(i,j,r,c)=>oval(g,i,j,r,r,c);
  rect(g,0,0,w,h,0,'#130d2cb3');
  const titulo=cerrado?L('Papel guardado','Card hidden'):pedir?
    L('Todos cierren los ojos menos','Everyone close your eyes except'):L('Solo puede mirar','Only this player may look');
  texto(g,titulo,x,h*.087,d*.061,blanco,w*.88);
  g.save();g.translate(x,y+d*.027*(1-u));
  const iz=-ancho/2,top=-alto/2;
  rect(g,iz,top+d*.016,ancho,alto,d*.047,'#120e2c');
  rect(g,iz,top,ancho,alto,d*.047,banda(g,top,alto,'#ffefc4','#ffb34f','#a04538'),oro,d*.005);
  rect(g,iz+.012*d,top+.012*d,ancho-d*.024,alto-d*.024,d*.038,banda(g,top,alto,'#372957','#21204e','#171637'),tinta,d*.004);
  for(const l of [-1,1])for(const k of [-1,1]){
    g.save();g.scale(l,k);g.translate(ancho/2-d*.097,alto/2-d*.09);
    for(let a=0;a<5;a++){
      g.rotate(tau/5);
      oval(g,0,-.026*d,.013*d,.023*d,'#e4797399');
    }
    ci(0,0,d*.010,oro);g.restore();
  }
  texto(g,nombre,0,-d*.219,d*.058,oro,ancho-d*.37);
  const cy=-.01*d;
  if(ver){
    const malo=p.i===s.oni;
    ci(0,cy,d*.144,'#ffce8521');ci(0,cy,d*.135,'#ffc4704d');
    if(malo)g.drawImage(cara,-d*.119,cy-d*.117,d*.238,d*.235);
    else{
      linterna(g,0,cy-d*.022,d*.067,'#ed4348');
      estrella(g,d*.088,-d*.087,d*.016,oro);
    }
    texto(g,malo?L('Eres el oni','You are the oni'):L('Eres detective','You are a detective'),0,d*.198,d*.063,blanco,ancho-d*.27);
  }else if(cerrado){
    // Sobre cerrado antes de que levanten la vista.
    rect(g,-.18*d,-.098*d,.36*d,.20*d,.014*d,'#e49354',oro,3);
    forma(g,[-.18*d,-.096*d,.18*d,-.096*d,0,.045*d],'#ffe5a4','#b45045',2);
    ci(0,.02*d,.044*d,'#ae2945');estrella(g,0,.02*d,.026*d,oro);
    texto(g,L('Papel oculto','Role hidden'),0,d*.197,d*.054,blanco,ancho-.27*d);
  }else{
    const r=d*.129;
    oval(g,0,cy,r*1.08,r*1.08,color[p.i],oro,d*.005);
    g.save();g.beginPath();g.arc(0,cy,r,0,tau);g.clip();
    if(carga[p.i]?.naturalWidth)rostro(g,carga[p.i],p.pj,0,cy,r,0,0,0);
    else texto(g,String(p.i+1),0,cy,r,blanco);
    g.restore();
    for(const k of [-1,1]){
      g.save();g.translate(k*ancho*.276,cy);
      g.beginPath();g.moveTo(-.064*d,-.02*d);g.quadraticCurveTo(0,.041*d,.064*d,-.02*d);
      pinta(g,null,oro,d*.009);
      for(const a of [-1,0,1])forma(g,[a*d*.035,d*.005,a*d*.046,d*.025],null,oro,d*.006);
      g.restore();
    }
    texto(g,pedir?L('Prepárate','Get ready'):L('Mantén para ver tu papel','Hold to see your role'),0,d*.20,d*.055,blanco,ancho-.255*d);
  }
  g.restore();
  if(!cerrado){
    const seg=Math.max(1,Math.ceil(s.reloj));
    const aviso=pedir?L('En ','In ')+seg+' s':ver?L('Suelta para ocultarlo','Release to hide it'):L('Los demás siguen con los ojos cerrados','Everyone else keeps their eyes closed');
    const nota=ver?(p.i===s.oni?L('Señala a quién dormir y confirma para guiñar.','Point at your target and confirm to wink.'):L('Señala al que guiña y confirma. Solo tienes un voto.','Point at the winker and confirm. You get one vote.')):aviso;
    texto(g,nota,x,h*.868,d*.045,blanco,w*.90);
    if(ver)texto(g,aviso+'  ·  '+seg+' s',x,h*.942,d*.036,oro,w*.86);
    else if(!pedir)texto(g,seg+' s',x,h*.938,d*.042,oro);
  }else texto(g,L('Ya pueden abrir los ojos','Everyone can open their eyes'),x,h*.88,d*.05,oro,w*.86);
}
