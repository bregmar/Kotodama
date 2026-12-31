// Fiesta · mapa de casillas. La consulta nunca avanza el turno ni gasta fichas.
(() => {
  const G = K.games = K.games || {};
  const salidas = (s, k) => s.rev ? s.prv[k] : s.nodes[k].nx;
  const precio = (s, k, i) => s.rev || (i!=null && s.marks?.[k]?.i===i) ? 0 : s.nodes[k].cost || 0;
  // La marca de marea está en la entrada normal. En reversa la barrera
  // pasa al extremo opuesto y deja salir a quien ya estaba en el puente.
  const cerrado = (s, k) => {
    if (G.FZ_SEMAFORO?.rojo(s,k)) return true;
    if (s.tideLow) return false;
    if (!s.rev) return !!s.nodes[k].tide;
    const nx = s.nodes[k].nx;
    if (nx.length !== 1 || s.prv[nx[0]].length < 2) return false;
    let j = k;
    for (let n = 0; n < s.nodes.length; n++) {
      if (s.nodes[j].tide) return true;
      if (s.prv[j].length !== 1 || s.nodes[s.prv[j][0]].nx.length !== 1) break;
      j = s.prv[j][0];
    }
    return false;
  };
  const pasos = n => n === 1 ? '1 paso' : n + ' pasos';
  const fichas = n => n === 1 ? '1 ficha' : n + ' fichas';
  // Por capas, a igualdad de pasos gana el trayecto más barato. Si una vuelta
  // más larga ahorra fichas, también puede abrir el segundo peaje.
  function rutas(s, i, at, baratas = []) {
    const inicio = { pasos: 0, coste: 0, camino: [] }, dinero = s.pl[i].f;
    const lista = s.nodes.map(() => null);
    lista[at] = baratas[at] = inicio;
    const cola = [[at, inicio]];
    for (const [a, prev] of cola) {
      for (const b of salidas(s, a)) {
        const coste = prev.coste + precio(s, b, i);
        if (cerrado(s, b) || coste > dinero || coste >= (baratas[b]?.coste ?? Infinity)) continue;
        const ruta = { pasos: prev.pasos + 1, coste, camino: [...prev.camino, b] };
        baratas[b] = ruta;
        if (!lista[b] || lista[b].pasos >= ruta.pasos) lista[b] = ruta;
        cola.push([b, ruta]);
      }
    }
    return lista;
  }

  // Proyectar los centros en la cámara de juego, reservando las bandas reales
  // de la interfaz. No se amplía una foto ni se crea otro contexto de WebGL.
  function encuadre(s, W, H, arriba, abajo, lateral = 0) {
    const { Vector3 } = window.THREE, { cam } = s.st;
    const puntos = s.pts.map((v, k) => v.clone().setY((s.tiles?.[k]?.g.position.y ?? v.y) + .3));
    const f = H / (2 * Math.tan(cam.fov * Math.PI / 360)), tilt = 1.365;
    const giro = H - arriba - abajo > W * 1.08 ? Math.PI / 2 : 0;
    const x = new Vector3(Math.cos(giro), 0, -Math.sin(giro));
    const z = new Vector3(Math.sin(giro)*Math.cos(tilt), Math.sin(tilt), Math.cos(giro)*Math.cos(tilt));
    const y = new Vector3().crossVectors(z, x);
    const data = puntos.map(v => [x.dot(v), y.dot(v), z.dot(v)]);
    const borde = Math.min(40, W*.074, H*.072);
    const mx = W/2 - borde - lateral, a = arriba + borde - H/2, b = H/2 - abajo - borde;
    let lo = Math.max(...data.map(v => v[2])) + 5, hi = cam.far - 20, cx, cy;
    for (let j = 0; j < 16; ++j) {
      const d = (lo + hi)/2;
      let iz = -Infinity, de = Infinity, sup = -Infinity, inf = Infinity;
      for (const [u,v,w] of data) {
        const h = (d-w)/f;
        iz = Math.max(iz, u - mx*h); de = Math.min(de, u + mx*h);
        sup = Math.max(sup, v + a*h); inf = Math.min(inf, v + b*h);
      }
      if (iz <= de && sup <= inf) { hi = d; cx = (iz+de)/2; cy = (sup+inf)/2; }
      else lo = d;
    }
    if (cx == null) return null;
    const at = x.multiplyScalar(cx).addScaledVector(y, cy);
    const coords = data.map(([u,v,w]) => ({ x: W/2 + (u-cx)*f/(hi-w), y: H/2 - (v-cy)*f/(hi-w) }));
    return { camara: { at, dist: hi, tilt, yaw: giro }, coords };
  }

  const ns = 'http://www.w3.org/2000/svg';
  const svg = (parent, tag, attrs) => {
    const el = document.createElementNS(ns,tag);
    for (const key in attrs) el.setAttribute(key, attrs[key]);
    parent.appendChild(el);
    return el;
  };
  const tinta = '#161837', libre = '#8af4c4', pago = '#ffca51', bloqueo = '#ff7e91';
  const clase = { blue:'Casilla azul', red:'Casilla roja', jct:'Cruce', evt:'Evento', vs:'Duelo',
    item:'Artículo', start:'Salida', shop:'Tienda', senbei:'Galletas', fox:'Zorro', rev:'Remolino',
    prz:'Premio', flip:'Reversa', bev:'Especial', shrine:'Templo' };

  // Los dos extremos de la búsqueda. Para el puesto de Nara puede salir
  // ganando un destino diferente en cada recorrido.
  function propuestas(metas, rapidas, baratas) {
    const elegir = (lista, cmp) => metas.map(k => lista[k]).filter(Boolean).sort(cmp)[0];
    const corta = elegir(rapidas, (a,b) => a.pasos-b.pasos || a.coste-b.coste);
    const ahorro = elegir(baratas, (a,b) => a.coste-b.coste || a.pasos-b.pasos);
    if (!corta?.pasos) return [];
    return ahorro.coste < corta.coste ? [corta, ahorro] : [corta];
  }

  // Insignias del destino. El borde oscuro sigue siendo legible sobre el oro.
  function insignia(el, meta) {
    const sello = svg(el,'svg',{viewBox:'0 0 48 48',width:44,height:44,'aria-hidden':true,
      stroke:'#321e3c','stroke-width':2.2,'stroke-linejoin':'round','stroke-linecap':'round'});
    const trazo = (d,fill='none',stroke='#321e3c') => svg(sello,'path',{d,fill,stroke});
    if (meta === 'Galletas') {
      for (const [cx, cy] of [[19,19],[29,29]]) {
        svg(sello,'circle',{cx,cy,r:14,fill:'#d67539'});
        svg(sello,'circle',{cx,cy:cy-2,r:13,fill:'#ffc759'});
        trazo('M'+(cx-9)+' '+(cy-6)+'q2 -4 7 -5','none','#fff2b2');
        trazo('M'+(cx-6)+' '+(cy-1)+'l2 1m6 -5l-1 2m4 6l-2 1','none','#973d22');
      }
    } else if (meta === 'Venado') {
      trazo('M19 19 Q7 10 14 4 M12 11 L6 8 M29 19 Q41 10 34 4 M36 11 L42 8');
      trazo('M13 25 Q4 25 3 15 Q10 13 16 18 Q24 13 32 18 Q38 13 45 15 Q44 25 35 25 Q39 42 24 43 Q9 42 13 25Z','#ee9951');
      svg(sello,'ellipse',{cx:24,cy:36,rx:9,ry:6,stroke:'none',fill:'#fff1c1'});
      trazo('M17 27v2 M31 27v2 M22 34h4l-2 2Z','#321e3c');
      trazo('M21 21h.5 M27 21h.5','none','#fff4cf');
    } else {
      trazo('M12 11H18L16 42H9ZM30 11H36L39 42H32Z','#fa5541');
      trazo('M6 18H42V23H6ZM3 5Q24 10 45 5L42 12Q24 16 6 12Z','#ed3f38');
      trazo('M3 5Q24 10 45 5L44 8Q24 13 4 8Z','#345166');
      trazo('M20 12h8v12h-8Z','#ffca4f');
      trazo('M9 38h7v4H9ZM32 38h7v4h-7Z','#453358');
    }
  }

  // El dado termina donde se acaba la tirada, incluso al pedir una guía
  // que pasa por otro cruce. Sólo cuenta los peajes del tramo marcado.
  function alcance(s, opt, ruta) {
    if (!ruta || !opt.rem || !ruta.pasos) return null;
    const n = Math.min(opt.rem, ruta.pasos);
    const tramo = ruta.camino.slice(0, n);
    return {
      parada: tramo[n - 1], quedan: opt.rem - n, despues: ruta.pasos - n,
      coste: tramo.reduce((total, k) => total + precio(s,k,opt.i??s.cur??0), 0)
    };
  }

  function marcarDado(lineas, resto, anillo, puntos, ver, turno) {
    const corte = turno?.despues ? ver.length - turno.despues : ver.length;
    const trazo = tramo => tramo.map(k=>puntos[k].x+','+puntos[k].y).join(' ');
    const ahora = trazo(ver.slice(0,corte));
    const luego = turno?.despues ? trazo(ver.slice(corte-1)) : '';
    for (const linea of lineas) linea.setAttribute('points', ahora);
    for (const linea of resto) linea.setAttribute('points', luego);
    const q = turno && !turno.quedan && puntos[turno.parada];
    anillo.setAttribute('display', q ? 'inline' : 'none');
    if (q) anillo.setAttribute('transform','translate('+q.x+' '+q.y+')');
  }

  function marcaGrafica(capa, dibujo, radio) {
    const resto = [tinta, '#fffbe2'].map((stroke,i) => svg(capa,'polyline',{
      fill:'none', stroke, 'stroke-dasharray':'5 9', 'stroke-width':i ? 3 : 7
    }));
    const anillo = svg(dibujo,'g',{'pointer-events':'none'});
    const r = radio+4.5;
    svg(anillo,'circle',{r,fill:'none',stroke:tinta,'stroke-width':7});
    svg(anillo,'circle',{r,fill:'none',stroke:'#ffdb45','stroke-width':4});
    // Un rombo lateral distingue la parada del cursor blanco incluso sin color.
    const escala = Math.min(1, radio/17);
    svg(anillo,'path',{d:'M-7 0L0 -7L7 0L0 7Z',transform:'translate('+r+' 0) scale('+escala+')',fill:'#ffdb45',stroke:tinta,'stroke-width':2});
    return {resto,anillo};
  }

  function crear(s, box, opt, volver, libreCam, pista) {
    const i = opt.i ?? s.cur ?? 0, p = s.pl[i], at = opt.at ?? p.pos;
    const baratas = [], datos = rutas(s, i, at, baratas), cruce = opt.opts || [];
    const luz = G.FZ_SEMAFORO?.fase(s);
    const nara = G.FZ_BOARDS[s.bi].feed && G.FZ_NARA;
    const metas = nara ? nara.goals(s, p) : [s.shrineAt];
    const meta = nara ? (p.senbei ? 'Venado' : 'Galletas') : 'Templo';
    const opciones = propuestas(metas, datos, baratas);
    const valor = nara ? (p.senbei ? 0 : nara.price) : G.FZ_PRECIO_SELLO?.(s,i);
    let guia = -1, marca;
    const ov = document.createElement('section');
    ov.className = 'fm-plano';
    ov.setAttribute('aria-label','Mapa de casillas');
    box.appendChild(ov);
    ov.innerHTML = `<header><button class="fm-volver">Volver</button><div class="fm-titulo"><strong></strong><span></span></div><button class="fm-libre">Cámara</button></header>
      <svg class="fm-grafo" aria-hidden="true"></svg>
      <footer><div class="fm-bandeja"><section class="fm-lectura" aria-live="polite"><span class="fm-insignia"></span><div><b></b><small></small></div><strong></strong></section><div class="fm-rutas"></div></div>
        <div class="fm-guia"><span>Gratis</span><span>Peaje</span><span>Cerrado</span><b></b></div></footer>`;
    const $ = sel => ov.querySelector(sel);
    const dibujo = $('.fm-grafo'), cab = $('header'), pie = $('footer');
    $('.fm-titulo strong').textContent = G.FZ_BOARDS[s.bi].n;
    $('.fm-titulo span').textContent = (opt.rem ? 'Te quedan ' + pasos(opt.rem) + '  ·  ' : '') + fichas(p.f) + (s.rev ? '  ·  Reversa' : '');
    $('.fm-volver').onclick = volver;
    $('.fm-libre').onclick = libreCam;
    let sel = at, puntos, radio, camara, tam, sendero, cursor, puntosSvg, foco, familia;
    let ruta = datos[at], falta = 0, direccion = 0, repetir = 0;
    const nodos = s.nodes;
    const color = k => !datos[k] ? bloqueo : datos[k].coste ? pago : libre;
    const nombre = k => {
      if (metas.includes(k)) return meta;
      if (s.marks?.[k] && nodos[k].k==='fox')return s.marks[k].i===i?'Tu sello':'Casilla sellada';
      if (s.mec?.gold?.includes(k)) return 'Casilla dorada';
      if (nodos[k].k === 'mec') return G.FZ_MECA?.name?.(s,k) || 'Especial';
      if(nodos[k].k==='bev')return G.FZ_VIAJES?.pista(s,i)||'Especial';
      if(nodos[k].exclusiva)return 'Puesto del sendero';
      return clase[nodos[k].k] || 'Casilla';
    };
    // La guía es una vista previa. No modifica la ficha, el dado ni la elección.
    const botones = opciones.map((r, j) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'fm-ruta';
      b.innerHTML = '<em></em><span><b></b><small></small></span>';
      b.querySelector('b').textContent = opciones.length === 1 ? 'Ver ruta' : j ? 'Ahorrar' : 'Más corta';
      b.querySelector('small').textContent = pasos(r.pasos) + ' · ' + (r.coste ? 'Peaje ' + r.coste : 'Gratis');
      b.setAttribute('aria-label', meta + '. ' + b.querySelector('b').textContent + ', ' + b.querySelector('small').textContent);
      $('.fm-rutas').appendChild(b);
      b.onclick = () => guiar(j);
      return b;
    });
    const ilustracion = $('.fm-insignia');
    insignia(ilustracion, meta);
    function guiar(j) {
      const r = opciones[j];
      if (!r) return;
      if (guia === j) return ir(at);
      guia = j; ruta = r; falta = 0;
      sel = r.camino[r.camino.length-1];
      info();
    }
    function indicar(turno) {
      const on = guia >= 0;
      ov.classList.toggle('fm-siguiendo', on);
      botones.forEach((b,j) => b.setAttribute('aria-pressed', String(j === guia)));
      $('.fm-lectura small').classList.remove('fm-falta');
      if (!on) return;
      const rama = cruce.find(o => o.b === ruta.camino[0]);
      const quedan = p.f - ruta.coste;
      const objeto = nara ? meta : 'Sello';
      const alcanza = quedan >= valor;
      const ayuda = valor == null ? 'Quedan ' + fichas(quedan)
        : !valor ? 'Lleva tus galletas' : objeto + ' ' + valor + ' · ' +
          (alcanza ? 'Te alcanza' : (valor-quedan === 1 ? 'Falta 1' : 'Faltan ' + (valor-quedan)));
      $('.fm-lectura b').textContent = (rama ? 'Ruta ' + rama.letter + ' · ' : '') + meta + ' en ' + pasos(ruta.pasos);
      $('.fm-lectura small').textContent = turno?.despues
        ? 'Dado · ' + nombre(turno.parada) + ' · ' + (turno.coste ? 'Pagas ' + turno.coste : 'Gratis')
        : turno?.quedan ? 'Pasas y sigues ' + pasos(turno.quedan) + ' · ' + ayuda
        : turno ? 'Caes aquí · ' + ayuda : ayuda;
      $('.fm-lectura small').classList.toggle('fm-falta', !alcanza && !turno?.despues);
      const coste = $('.fm-lectura strong');
      coste.textContent = ruta.coste ? (turno?.despues ? 'Total ' : 'Peaje ') + ruta.coste : 'Gratis';
      coste.style.setProperty('--fm-color', ruta.coste ? pago : libre);
      $('.fm-guia b').textContent = turno?.despues ? ayuda : rama ? rama.letter + ' · ' + (rama.senda?.nombre || rama.title) : 'Con tus fichas de ahora';
    }
    const info = () => {
      const importe = ruta?.coste ?? precio(s,sel,i), marcado = s.marks?.[sel];
      const final = cruce.filter(r => r.land === sel && (!ruta || r.path.every((k,j) => ruta.camino[j]===k)));
      const comunes = cruce.filter(r => r.land === sel);
      const turno = alcance(s, opt, ruta);
      const comparar = sel === at && cruce.length || comunes.length > 1;
      const tarifas = (sel === at ? cruce : comunes).map(o => o.letter + ' · ' +
        (o.blocked ? (o.b===luz?.rojo ? 'Rojo' : cerrado(s,o.b) ? 'Marea' : (o.cost-p.f===1 ? 'Falta 1' : 'Faltan '+(o.cost-p.f))) : o.cost ? 'Peaje ' + o.cost : 'Gratis')).join('   /   ');
      const quien = s.pl.filter((q,j) => j !== i && q.pos === sel && !q.out).map(q=>q.name).join(', ');
      const faltan = falta || (!ruta && importe > p.f ? importe - p.f : 0);
      const estado = sel!==at && sel===luz?.rojo ? 'Semáforo rojo' : sel===luz?.verde && ruta ? 'Verde' : sel!==at && cerrado(s,sel) ? 'Marea alta' : faltan ? (faltan===1 ? 'Falta ' : 'Faltan ') + fichas(faltan) : !ruta ? 'Ruta cerrada'
        : importe ? (turno?.despues ? 'Total ' : 'Peaje ') + fichas(importe) : 'Sin peaje';
      const linea = sel === luz?.origen ? 'Verde al '+luz.rumbo : sel === at && cruce.length ? 'Explora antes de elegir' : final.length ? final.map(o => 'Ruta ' + o.letter).join(' / ') + ' · ' + final[0].title
        : (sel === at ? 'Estás aquí' : nombre(sel));
      $('.fm-lectura b').textContent = linea;
      $('.fm-lectura small').textContent = comparar ? tarifas : [
        turno?.despues ? 'Dado · ' + nombre(turno.parada) :
        turno?.quedan ? 'Sigues ' + pasos(turno.quedan) :
        turno ? 'Caes aquí' : ruta ? pasos(ruta.pasos) : 'No puedes pasar',
        marcado ? (marcado.i===i?'Tu sello':'Cobra '+s.pl[marcado.i].name) : quien,
        turno?.despues ? 'Luego ' + pasos(turno.despues) : ruta && importe ? 'Quedan ' + fichas(p.f - importe) : ''
      ].filter(Boolean).join(' · ');
      $('.fm-lectura strong').textContent = sel===at && cruce.length ? pasos(opt.rem) : estado;
      $('.fm-lectura strong').style.setProperty('--fm-color', !ruta ? bloqueo : importe ? pago : libre);
      const beneficio = cruce.find(o=>o.b===sel&&!o.blocked)?.senda;
      $('.fm-guia b').textContent = beneficio ? (beneficio.don==='doble'?'Ganas un dado doble':beneficio.texto||beneficio.detalle) :
        familia ? 'Palanca o cruceta' : 'Toca una casilla';
      indicar(turno);
      if (!puntos) return;
      // En el tramo elegido, la cifra cuenta ese recorrido aunque haya un atajo.
      const ver = [at, ...(ruta?.camino || [])];
      for (const {k,t,normal,fin} of cifras) {
        const paso = ver.indexOf(k);
        const valor = String(paso>0 && (!fin || guia>=0) ? paso : normal);
        if (t.textContent !== valor) t.textContent = valor;
      }
      marcarDado(sendero,marca.resto,marca.anillo,puntos,ver,turno);
      puntosSvg.forEach((grupo,k) => grupo.classList.toggle('fm-en-ruta', guia>=0 && ver.includes(k)));
      if (foco) foco.classList.remove('fm-elegida');
      foco = puntosSvg[sel]; foco.classList.add('fm-elegida');
      cursor.setAttribute('transform','translate('+puntos[sel].x+' '+puntos[sel].y+')');
    };

    const cifras = [];
    function pintar() {
      cifras.length=0;
      dibujo.replaceChildren();
      const fondo = svg(dibujo,'g',{class:'fm-via','stroke-linecap':'round'});
      const vias = svg(dibujo,'g',{class:'fm-via'}), flechas = svg(dibujo,'g',{class:'fm-via'});
      const capa = svg(dibujo,'g',{'pointer-events':'none','stroke-linecap':'round','stroke-linejoin':'round'});
      sendero = ['borde','cinta','luz'].map(clase=>svg(capa,'polyline',{fill:'none',class:'fm-'+clase}));
      let min = Infinity;
      const separacion = puntos.map(() => Infinity);
      puntos.forEach((a,k) => {
        for (let j=0;j<k;j++) {
          const d=Math.hypot(puntos[j].x-a.x,puntos[j].y-a.y);
          min = Math.min(min,d);
          separacion[k] = Math.min(separacion[k],d);
          separacion[j] = Math.min(separacion[j],d);
        }
      });
      radio = Math.min(18,Math.max(7,min*.44));
      const grosor = Math.min(9,radio*.63);
      puntos.forEach((a,k) => salidas(s,k).forEach(j => {
        const b = puntos[j], dx=b.x-a.x, dy=b.y-a.y, d=Math.hypot(dx,dy);
        const r = cruce.find(o=>o.path.some((v,t)=>v===j && (t ? o.path[t-1] : at)===k));
        const col = r ? r.col : color(j);
        const attrs = {x1:a.x,y1:a.y,x2:b.x,y2:b.y};
        svg(fondo,'line',{...attrs,stroke:tinta,'stroke-width':grosor+4});
        svg(vias,'line',{...attrs,stroke:col,'stroke-width':grosor});
        if (d < 2*radio + 6) return;
        const l = Math.min(6,(d-2*radio)*.43);
        svg(flechas,'path',{transform:'translate('+((a.x+b.x)/2)+' '+((a.y+b.y)/2)+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')',
          d:'M-'+l+' -'+l+' L'+l+' 0 L-'+l+' '+l+'Z',fill:tinta});
      }));
      const guias=svg(dibujo,'g',{'pointer-events':'none'});
      puntosSvg = puntos.map(({x,y},k) => {
        const inicio = k===at, fin = cruce.filter(o=>o.land===k);
        const tramo = cruce.find(o=>o.path.includes(k)), destino = metas.includes(k);
        const col = inicio ? '#fff' : tramo ? tramo.col : color(k);
        const grupo = svg(dibujo,'g',{transform:'translate('+x+' '+y+')','data-casilla':k});
        const rr = Math.min(separacion[k]*.46, inicio || fin.length ? radio*1.12 : radio);
        svg(grupo,'circle',{r:rr,fill:col,stroke:tinta,'stroke-width':2});
        const txt = inicio ? 'Tú' : fin.length ? fin.map(r=>r.letter).join('·') : tramo ? tramo.path.indexOf(k)+1 : datos[k]?.pasos ?? '×';
        const t = svg(grupo,'text',{y:rr*.36,'font-size':Math.min(rr*1.23,rr*1.56/String(txt).length*1.52)});
        t.textContent=String(txt);
        if (fin.length) grupo.classList.add('fm-caida');
        if (!inicio) cifras.push({k,t,normal:txt,fin:!!fin.length});
        if (destino || (precio(s,k,i) && k !== at) || cerrado(s,k) || k===luz?.verde) {
          const sign = destino ? meta : k===luz?.verde ? 'Verde' : k===luz?.rojo ? 'Alto' : cerrado(s,k) ? 'Cerrado' : 'Peaje '+precio(s,k,i);
          etiqueta(guias,grupo,k,sign,destino ? '#ffe3a5' : k===luz?.verde ? libre : k===luz?.rojo ? bloqueo : color(k));
        }
        return grupo;
      });
      cursor = svg(dibujo,'g',{'pointer-events':'none'});
      svg(cursor,'circle',{r:radio+4.5,stroke:tinta,'stroke-width':6,fill:'none'});
      svg(cursor,'circle',{r:radio+4.5,stroke:'#fff','stroke-width':3,fill:'none'});
      svg(cursor,'path',{d:'M-9 -14 H9 L0 -2 Z', transform:'translate(0 -'+(radio+5)+')',fill:'#fff',stroke:tinta,'stroke-width':2});
      marca = marcaGrafica(capa,dibujo,radio);
      info();
    }
    // Los rótulos se apartan de todas las casillas, incluidas las otras ramas.
    let etiquetas = [], margen = 0;
    function etiqueta(guias,grupo,k,sign,col) {
      const a=puntos[k], w=sign.length*4.4+8, h=14;
      const xmin=margen+w+4, xmax=ov.clientWidth-xmin;
      const ymin=(margen ? 0 : cab.offsetHeight)+h+3;
      const ymax=ov.clientHeight-(margen ? 0 : pie.offsetHeight)-h-3;
      let mejor=Infinity, x=0, y=0;
      // Si la salida está contra el borde, buscar también a ambos lados
      // de la perpendicular. No superponer un cartel a una cifra.
      const probar = (ax,ay) => {
        if (ax<xmin || ax>xmax || ay<ymin || ay>ymax) return;
        const coste=(ax-a.x)**2+(ay-a.y)**2;
        if (coste>=mejor) return;
        for(const q of puntos) if(Math.abs(ax-q.x)<w+radio*1.12+4 && Math.abs(ay-q.y)<h+radio*1.12+4) return;
        for(const q of etiquetas) if(Math.abs(ax-q.x)<w+q.w+4 && Math.abs(ay-q.y)<2*h+4) return;
        mejor=coste; x=ax-a.x; y=ay-a.y;
      };
      for (let j=0;j<16;j++) {
        const ang=j*Math.PI/8;
        probar(a.x+Math.sin(ang)*(w+radio+10),a.y-Math.cos(ang)*(h+radio+10));
      }
      if (!Number.isFinite(mejor)) {
        for (let u=xmin;u<=xmax;u+=7) for (let v=ymin;v<=ymax;v+=7) probar(u,v);
        if (!Number.isFinite(mejor)) return;
      }
      etiquetas.push({x:a.x+x,y:a.y+y,w});
      svg(guias,'line',{x1:a.x,y1:a.y,x2:a.x+x,y2:a.y+y,stroke:tinta,'stroke-width':2});
      svg(grupo,'rect',{x:x-w,y:y-h,width:w*2,height:h*2,rx:9,fill:col,stroke:tinta,'stroke-width':2});
      svg(grupo,'text',{x,y:y+5,'font-size':14}).textContent=sign;
    }

    function actualizar() {
      const fam = G.FZ_GPFAM?.() || '';
      if (fam!==familia) {
        familia=fam;
        $('.fm-volver').innerHTML=pista(1)+'Volver';
        $('.fm-libre').innerHTML=pista(3)+'Cámara';
        const gatillos = fam==='ps' ? ['L1','R1'] : fam==='xb' ? ['LB','RB'] : ['L','R'];
        botones.forEach((b,j) => b.querySelector('em').textContent = fam ? gatillos[j] : '');
        info();
      }
      const w=box.clientWidth, h=box.clientHeight, t=cab.offsetHeight, b=pie.offsetHeight;
      const key=[w,h,t,b].join('/');
      if (key!==tam && w && h) {
        margen = t===h && h && cab.offsetWidth<w*.35 ? Math.max(cab.offsetLeft+cab.offsetWidth,w-pie.offsetLeft) : 0;
        const ajuste=encuadre(s,w,h,margen?0:t,margen?0:b,margen);
        if (!ajuste) return null;
        tam=key; puntos=ajuste.coords; camara=ajuste.camara; etiquetas=[];
        pintar();
      }
      return camara;
    }

    function ir(k, local=false) {
      if (local && k===sel) return;
      guia = -1; falta = 0;
      const oferta = !local && cruce.filter(o => o.path.includes(k))
        .sort((a,b)=>Number(a.blocked)-Number(b.blocked) || a.cost-b.cost)[0];
      const camino=ruta ? [at,...ruta.camino] : [];
      // Explorar un desvío cuenta su peaje, aunque otra ruta llegue al
      // mismo cruce. Retroceder deshace ese tramo. Tocar calcula desde cero.
      const previo=camino.lastIndexOf(k);
      if (oferta) {
        const tramo=oferta.path.slice(0,oferta.path.indexOf(k)+1);
        ruta=oferta.blocked ? null : {pasos:tramo.length,camino:tramo,coste:oferta.cost};
      } else if (local && previo>=0) {
        const tramo=camino.slice(1,previo+1);
        ruta={pasos:previo,camino:tramo,coste:tramo.reduce((n,j)=>n+precio(s,j,i),0)};
      } else if (local && ruta && salidas(s,sel).includes(k) && !cerrado(s,k)) {
        const coste=ruta.coste+precio(s,k,i);
        falta=Math.max(0,coste-p.f);
        ruta=falta ? null : {pasos:ruta.pasos+1,camino:[...ruta.camino,k],coste};
      } else ruta=datos[k];
      sel=k; info();
    }

    function mover(x,y) {
      if (!puntos) return;
      const a=puntos[sel];
      let mejor=.28, dest=sel;
      // Solo vecinos unidos de verdad, incluso al cruzar sobre un puente.
      for (const k of [...salidas(s,sel),...(s.rev?nodos[sel].nx:s.prv[sel])]) {
        const dx=puntos[k].x-a.x, dy=puntos[k].y-a.y;
        const score=(dx*x+dy*y)/Math.hypot(dx,dy);
        if (score>mejor) { mejor=score;dest=k; }
      }
      ir(dest,true);
    }
    function pad(gp, edge, ahora) {
      const B=gp.buttons, A=gp.axes;
      const pulsado=k=>B[k]?.pressed||B[k]?.value>.5;
      const x=pulsado(14)?-1:pulsado(15)?1:A[0]||0, y=pulsado(12)?-1:pulsado(13)?1:A[1]||0;
      const d=Math.hypot(x,y), ang=d>.55 ? 1+(Math.round(Math.atan2(y,x)*4/Math.PI)+8)%8 : 0;
      if (ang && (ang!==direccion || ahora>=repetir)) {
        mover(x/d,y/d); repetir=ahora+(ang===direccion?195:380);
      }
      direccion=ang;
      if (edge(4)) return guiar(0);
      if (edge(5)) return guiar(1);
      if (edge(0)) { const sig=sel===luz?.origen ? luz.verde : salidas(s,sel)[0]; if (sig!=null) ir(sig,true); }
      if (edge(2)) ir(at);
    }
    dibujo.addEventListener('pointerdown', e=>{
      if (!puntos) return;
      const marcado=e.target.closest('[data-casilla]');

      const rect=dibujo.getBoundingClientRect();
      let mejor=Math.max(24,radio*1.6), dest=sel;
      puntos.forEach(({x,y},k)=>{
        const d=Math.hypot(e.clientX-rect.left-x,e.clientY-rect.top-y);
        if (d<mejor) {mejor=d;dest=k;}
      });
      ir(marcado && mejor > radio ? +marcado.dataset.casilla : dest);
    });
    function tecla(e) {
      if (ov.hidden) return;
      const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
      if (d) mover(...d);
      else if (e.key==='1' || e.key==='2') { if (!e.repeat) guiar(+e.key-1); }
      else if (e.key==='Escape') volver();
      else return;
      e.preventDefault();e.stopImmediatePropagation();
    }
    addEventListener('keydown',tecla,true);
    return {actualizar,pad,mostrar(on){ov.hidden=!on;direccion=0;tam=null;},salir(){removeEventListener('keydown',tecla,true);}};
  }
  // Una ruta por salida. Reservar la compra antes de explorar el grafo.
  // El cruce de origen no es un atajo para recomendar una vuelta completa.
  function consejo(s, i, at, metas, reserva) {
    const presupuesto = s.pl[i].f - reserva;
    if (presupuesto < 0 || !metas.length) return null;
    let mejor = null, empate = false;
    for (const salida of salidas(s, at)) {
      const peaje = precio(s, salida, i);
      if (peaje > presupuesto || cerrado(s, salida)) continue;
      const visto = new Map([[at,0],[salida,peaje]]);
      const cola = [[salida,peaje,1]];
      for (const [k,coste,pasos] of cola) {
        if (mejor && pasos > mejor.pasos) break;
        if (metas.includes(k)) {
          if (!mejor || pasos < mejor.pasos || coste < mejor.coste) {
            mejor = { salida, pasos, coste };
            empate = false;
          } else if (salida !== mejor.salida && coste === mejor.coste) empate = true;
          continue;
        }
        for (const j of salidas(s,k)) {
          const total = coste + precio(s,j,i);
          if (total > presupuesto || total >= (visto.get(j) ?? Infinity) || cerrado(s,j)) continue;
          visto.set(j,total);
          cola.push([j,total,pasos+1]);
        }
      }
    }
    return empate ? null : mejor;
  }
  G.FZ_MAPA={crear,rutas,cerrado,consejo};
})();
