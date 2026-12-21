// Fiesta · mapa de casillas. La consulta nunca avanza el turno ni gasta fichas.
(() => {
  const G = K.games = K.games || {};
  const salidas = (s, k) => s.rev ? s.prv[k] : s.nodes[k].nx;
  const precio = (s, k) => s.rev ? 0 : s.nodes[k].cost || 0;
  // La marca de marea está en la entrada normal. En reversa la barrera
  // pasa al extremo opuesto y deja salir a quien ya estaba en el puente.
  const cerrado = (s, k) => {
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
  function rutas(s, i, at) {
    const inicio = { pasos: 0, coste: 0, camino: [] }, dinero = s.pl[i].f;
    const lista = s.nodes.map(() => null), minimo = s.nodes.map(() => Infinity);
    lista[at] = inicio; minimo[at] = 0;
    const cola = [[at, inicio]];
    for (const [a, prev] of cola) {
      for (const b of salidas(s, a)) {
        const coste = prev.coste + precio(s, b);
        if (cerrado(s, b) || coste > dinero || coste >= minimo[b]) continue;
        minimo[b] = coste;
        const ruta = { pasos: prev.pasos + 1, coste, camino: [...prev.camino, b] };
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

  function crear(s, box, opt, volver, libreCam, pista) {
    const i = opt.i ?? s.cur ?? 0, p = s.pl[i], at = opt.at ?? p.pos;
    const datos = rutas(s, i, at), cruce = opt.opts || [];
    const nara = G.FZ_BOARDS[s.bi].feed && G.FZ_NARA;
    const metas = nara ? nara.goals(s, p) : [s.shrineAt];
    const meta = nara ? (p.senbei ? 'Venado' : 'Galletas') : 'Templo';
    const ov = document.createElement('section');
    ov.className = 'fm-plano';
    ov.setAttribute('aria-label','Mapa de casillas');
    box.appendChild(ov);
    ov.innerHTML = `<header><button class="fm-volver">Volver</button><div class="fm-titulo"><strong></strong><span></span></div><button class="fm-libre">Cámara</button></header>
      <svg class="fm-grafo" aria-hidden="true"></svg>
      <footer><section class="fm-lectura" aria-live="polite"><div><b></b><small></small></div><strong></strong></section>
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
      if (s.mec?.gold?.includes(k)) return 'Casilla dorada';
      if (nodos[k].k === 'mec') return G.FZ_MECA?.name?.(s,k) || 'Especial';
      return clase[nodos[k].k] || 'Casilla';
    };
    const info = () => {
      const importe = ruta?.coste ?? precio(s,sel), marcado = s.marks?.[sel];
      const final = cruce.filter(r => r.land === sel && (!ruta || r.path.every((k,j) => ruta.camino[j]===k)));
      const comunes = cruce.filter(r => r.land === sel);
      const comparar = sel === at && cruce.length || comunes.length > 1;
      const tarifas = (sel === at ? cruce : comunes).map(o => o.letter + ' · ' +
        (o.blocked ? 'Cerrado' : o.cost ? 'Peaje ' + o.cost : 'Gratis')).join('   /   ');
      const quien = s.pl.filter((q,j) => j !== i && q.pos === sel && !q.out).map(q=>q.name).join(', ');
      const estado = cerrado(s,sel) ? 'Marea alta' : falta ? 'Faltan ' + fichas(falta) : !ruta ? (importe > p.f ? 'Faltan ' + fichas(importe - p.f) : 'Ruta cerrada')
        : importe ? 'Peaje ' + fichas(importe) : 'Sin peaje';
      const linea = sel === at && cruce.length ? 'Elige al volver' : final.length ? final.map(o => 'Ruta ' + o.letter).join(' / ') + ' · ' + final[0].title
        : (sel === at ? 'Estás aquí' : nombre(sel));
      $('.fm-lectura b').textContent = linea;
      $('.fm-lectura small').textContent = comparar ? tarifas : [
        ruta ? pasos(ruta.pasos) : 'No puedes pasar',
        marcado && marcado.i !== i ? 'Sello rival' : quien,
        ruta && importe ? 'Quedan ' + fichas(p.f - importe) : ''
      ].filter(Boolean).join(' · ');
      $('.fm-lectura strong').textContent = sel===at && cruce.length ? pasos(opt.rem) : estado;
      $('.fm-lectura strong').style.setProperty('--fm-color', !ruta ? bloqueo : importe ? pago : libre);
      if (!puntos) return;
      // En el tramo elegido, la cifra cuenta ese recorrido aunque haya un atajo.
      const ver = [at, ...(ruta?.camino || [])];
      for (const {k,t,normal} of cifras) {
        const paso = ver.indexOf(k);
        const valor = String(paso>0 ? paso : normal);
        if (t.textContent !== valor) t.textContent = valor;
      }
      sendero.setAttribute('points',ver.map(k=>puntos[k].x+','+puntos[k].y).join(' '));
      if (foco) foco.classList.remove('fm-elegida');
      foco = puntosSvg[sel]; foco.classList.add('fm-elegida');
      cursor.setAttribute('transform','translate('+puntos[sel].x+' '+puntos[sel].y+')');
    };

    const cifras = [];
    function pintar() {
      cifras.length=0;
      dibujo.replaceChildren();
      const fondo = svg(dibujo,'g',{'stroke-linecap':'round'});
      const vias = svg(dibujo,'g',{}), flechas = svg(dibujo,'g',{});
      sendero = svg(dibujo,'polyline',{fill:'none',stroke:'#fff', 'stroke-width':4, 'stroke-linecap':'round','stroke-linejoin':'round'});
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
        const col = r && !r.blocked ? r.col : color(j);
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
        const col = inicio ? '#fff' : tramo && !tramo.blocked ? tramo.col : color(k);
        const grupo = svg(dibujo,'g',{transform:'translate('+x+' '+y+')','data-casilla':k});
        const rr = Math.min(separacion[k]*.46, inicio || fin.length ? radio*1.12 : radio);
        svg(grupo,'circle',{r:rr,fill:col,stroke:tinta,'stroke-width':2});
        const txt = inicio ? 'Tú' : fin.length ? fin.map(r=>r.letter).join('·') : tramo ? tramo.path.indexOf(k)+1 : datos[k]?.pasos ?? '×';
        const t = svg(grupo,'text',{y:rr*.36,'font-size':Math.min(rr*1.23,rr*1.56/String(txt).length*1.52)});
        t.textContent=String(txt);
        if (!inicio && !fin.length) cifras.push({k,t,normal:txt});
        if (destino || (precio(s,k) && k !== at) || cerrado(s,k)) {
          const sign = destino ? meta : cerrado(s,k) ? 'Cerrado' : 'Peaje '+precio(s,k);
          etiqueta(guias,grupo,k,sign,destino ? '#ffe3a5' : color(k));
        }
        return grupo;
      });
      cursor = svg(dibujo,'g',{'pointer-events':'none'});
      svg(cursor,'circle',{r:radio+4.5,stroke:tinta,'stroke-width':6,fill:'none'});
      svg(cursor,'circle',{r:radio+4.5,stroke:'#fff','stroke-width':3,fill:'none'});
      svg(cursor,'path',{d:'M-9 -14 H9 L0 -2 Z', transform:'translate(0 -'+(radio+5)+')',fill:'#fff',stroke:tinta,'stroke-width':2});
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
        $('.fm-guia b').textContent=fam?'Palanca o cruceta':'Toca una casilla';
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
      falta = 0;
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
        ruta={pasos:previo,camino:tramo,coste:tramo.reduce((n,j)=>n+precio(s,j),0)};
      } else if (local && ruta && salidas(s,sel).includes(k) && !cerrado(s,k)) {
        const coste=ruta.coste+precio(s,k);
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
      if (edge(0)) { const sig=salidas(s,sel)[0]; if (sig!=null) ir(sig,true); }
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
      else if (e.key==='Escape') volver();
      else return;
      e.preventDefault();e.stopImmediatePropagation();
    }
    addEventListener('keydown',tecla,true);
    return {actualizar,pad,mostrar(on){ov.hidden=!on;direccion=0;tam=null;},salir(){removeEventListener('keydown',tecla,true);}};
  }
  G.FZ_MAPA={crear,rutas,cerrado};
})();
