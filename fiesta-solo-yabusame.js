// Kotodama: «Flecha Veloz» (yabusame) rehecho (pedido de Mario, 2026-12-17). Reemplaza a SOLO.yabusame de fiesta-minis3.js.
// Galopas a caballo por la pista (baba) junto a 8 tablas. La línea de puntería sale de tu arco hacia la derecha: toca cuando
// pase por la tabla. La flecha se ve volar (cámara lenta) y la tabla se rompe en pedazos. Diseño original.
(function () {
const G = K.games = K.games || {}, SOLO = G.FZ_SOLO = G.FZ_SOLO || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const plain = (geo, mat, x = 0, y = 0, z = 0) => { const m = new (T().Mesh)(geo, mat); m.position.set(x, y, z); return m; }; // sin sombra (decorado lejano)

// caballo de piezas simples; userData.run(t, v) anima el galope
const horse = () => { const TH = T(), g = new TH.Group(), coat = Mt(0x7a4a2a, { roughness: .7 }), dark = Mt(0x2a1a12, { roughness: .9 }), hoofM = Mt(0x222222);
  const body = mesh(new TH.SphereGeometry(.5, 20, 14), coat, 0, 1.25, 0); body.scale.set(.85, .85, 1.75); g.add(body);
  g.add(mesh(new TH.SphereGeometry(.42, 16, 12), coat, 0, 1.32, -.62)); g.add(mesh(new TH.SphereGeometry(.4, 16, 12), coat, 0, 1.28, .62));
  const neck = new TH.Group(); neck.position.set(0, 1.5, -.75); g.add(neck); const nk = mesh(new TH.CylinderGeometry(.2, .3, .95, 12), coat, 0, .38, -.12); nk.rotation.x = -.55; neck.add(nk);
  const head = new TH.Group(); head.position.set(0, .8, -.42); neck.add(head); const hd = mesh(new TH.BoxGeometry(.3, .32, .62), coat, 0, 0, -.18); hd.rotation.x = .5; head.add(hd);
  head.add(mesh(new TH.BoxGeometry(.26, .24, .2), Mt(0x5a3420), 0, -.2, -.42)); for (const s of [-1, 1]) { const e = mesh(new TH.ConeGeometry(.06, .2, 6), coat, s * .1, .25, .05); head.add(e); head.add(mesh(new TH.SphereGeometry(.045, 8, 6), Mt(0x111111), s * .155, .06, -.12)); }
  head.add(mesh(new TH.BoxGeometry(.06, .06, .5), Mt(0xd8342a), 0, .05, -.15)); // brida roja
  for (let k = 0; k < 6; k++) { const m = mesh(new TH.BoxGeometry(.08, .2, .16), dark, 0, .3 + k * .1, .02 + k * .06); m.rotation.x = -.5; neck.add(m); } // crin
  const tail = new TH.Group(); tail.position.set(0, 1.45, 1.05); g.add(tail); const tl = mesh(new TH.ConeGeometry(.13, .9, 8), dark, 0, -.42, .12); tl.rotation.x = Math.PI - .35; tail.add(tl);
  // silla y adornos (yabusame: silla roja y borlas)
  g.add(mesh(new TH.BoxGeometry(.72, .14, .75), Mt(0xc8202a, { roughness: .5 }), 0, 1.68, .05)); g.add(mesh(new TH.BoxGeometry(.74, .06, .78), Mt(0xd4af37, { metalness: .6, roughness: .3 }), 0, 1.62, .05));
  for (const s of [-1, 1]) { g.add(mesh(new TH.BoxGeometry(.04, .55, .45), Mt(0x1f3b8a), s * .44, 1.35, .05)); for (let k = 0; k < 3; k++) g.add(mesh(new TH.SphereGeometry(.07, 8, 6), Mt(0xe8453c), s * .3, 1.15, -.55 + k * .55)); }
  const upper = g.children.map(p => [p,p.position.y]);
  const legs = []; for (const [x, z, ph] of [[-.24, -.62, 0], [.24, -.62, .5], [-.24, .62, .25], [.24, .62, .75]]) { const hip = new TH.Group(); hip.position.set(x, 1.1, z); g.add(hip);
    hip.add(mesh(new TH.CylinderGeometry(.11, .09, .55, 8), coat, 0, -.27, 0)); const knee = new TH.Group(); knee.position.y = -.55; hip.add(knee); knee.add(mesh(new TH.CylinderGeometry(.075, .07, .48, 8), coat, 0, -.24, 0)); knee.add(mesh(new TH.CylinderGeometry(.09, .1, .1, 8), hoofM, 0, -.5, 0)); legs.push({ hip, knee, ph }); }
  // El cuerpo entero, la silla y las borlas comparten fase. Integrar la
  // frecuencia evita que la animación salte al acelerar o entrar en cámara lenta.
  let phase = 0, last = 0;
  g.userData.run = (t,v) => {
    const s = Math.min(1,v/6);
    phase = (phase+Math.max(0,t-last)*(2.25+.4*s))%1;
    last = t;
    for (const l of legs) {
      const a = (phase+l.ph)*Math.PI*2;
      l.hip.rotation.x = Math.sin(a)*.52*s;
      l.knee.rotation.x = Math.max(0,-Math.cos(a))*.67*s;
    }
    const beat = phase*2*Math.PI;
    const b = (1-Math.cos(beat))*.042*s;
    for (const [part,rest] of upper) part.position.y = rest+b;
    neck.rotation.x = Math.sin(beat)*.095*s;
    tail.rotation.x = .3+Math.sin(beat+1)*.19*s;
    g.userData.bob = b;
  };
  return g; };

// tabla de blanco con anillos (canvas); en 4 pedazos para que se rompa
const boardTex = () => X().canvasTex(256, 256, (g) => { g.fillStyle = '#f2e2bf'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#c9ad7a'; g.lineWidth = 3; for (let y = 10; y < 256; y += 22) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + 6, 170, y - 6, 256, y + 3); g.stroke(); }
  [[100, '#1a1a1a'], [78, '#f8f4ea'], [56, '#d7261e'], [34, '#f8f4ea'], [17, '#ea321c']].forEach(([r, c]) => { g.fillStyle = c; g.beginPath(); g.arc(128, 128, r, 0, 7); g.fill(); }); g.lineWidth = 8; g.strokeStyle = '#6b4423'; g.strokeRect(4, 4, 248, 248); });
const arrowMesh = () => { const TH = T(), g = new TH.Group(); const sh = mesh(new TH.CylinderGeometry(.022, .022, 1.05, 6), Mt(0xd9b77a)); sh.rotation.z = Math.PI / 2; g.add(sh);
  const tip = mesh(new TH.ConeGeometry(.05, .16, 8), Mt(0x9aa3ad, { metalness: .7, roughness: .3 })); tip.rotation.z = -Math.PI / 2; tip.position.x = .6; g.add(tip);
  for (const r of [0, Math.PI / 2]) { const f = mesh(new TH.BoxGeometry(.22, .1, .01), Mt(0xffffff)); f.position.x = -.44; f.rotation.x = r; g.add(f); const f2 = mesh(new TH.BoxGeometry(.06, .1, .012), Mt(0xd8342a)); f2.position.x = -.36; f2.rotation.x = r; g.add(f2); }
  return g; };

// La pista queda despejada hasta x=±3,7. Los tramos se descartan al pasar
// detrás de la cámara. Ni las vallas ni el público necesitan objetos por pieza.
function valley(st, sc, start, end) {
  const TH = T(), C = X(), FX = G.FZ_FX2, total = start-end;
  const enabled = localStorage.kFzYabusame !== '0' && FX && G.FZ_PAIS;
  if (!enabled || !G.FZ_PAIS(st,sc,'dia',{c:[0,-115],r:218,fuji:6,fog:[35,167]})) return false;
  let seed = 19084;
  const roll = () => ((seed = (Math.imul(1664525,seed)+1013904223) >>> 0) / 4294967296);
  const surface = (width, y, map, u, v) => {
    map.wrapS = map.wrapT = TH.RepeatWrapping; map.repeat.set(u,v); map.anisotropy = 4;
    const plane = plain(new TH.PlaneGeometry(width,total), Mt(0xffffff,{map,roughness:1}),0,y,(end+start)/2);
    plane.rotation.x = -Math.PI/2; plane.receiveShadow = true; sc.add(plane);
  };
  const grass = C.canvasTex(512,512,g => {
    g.fillStyle = '#88c851'; g.fillRect(0,0,512,512);
    for (let i=0;i<48;i++) {
      const x = roll()*512, y = roll()*512, r = 20+roll()*60;
      for (const u of [x-512,x,x+512]) for (const v of [y-512,y,y+512]) {
        if (u+r<0 || u-r>512 || v+r<0 || v-r>512) continue;
        const a = g.createRadialGradient(u,v,0,u,v,r);
        a.addColorStop(0,i%2 ? '#429347b0' : '#d8f458a0'); a.addColorStop(1,'#87c44d00');
        g.fillStyle = a; g.fillRect(u-r,v-r,r*2,r*2);
      }
    }
    for (let i=0;i<2400;i++) {
      const x = roll()*512, y = roll()*512;
      g.fillStyle = i%2 ? '#34653245' : '#ebff8780';
      g.beginPath(); g.moveTo(x,y); g.lineTo(x-4,y-6); g.lineTo(x,y-3);
      g.lineTo(x+3,y-9); g.lineTo(x+2,y); g.fill();
    }
  });
  surface(240,0,grass,30,33);
  const dust = C.canvasTex(256,512,g => {
    const grad = g.createLinearGradient(0,0,256,0);
    for (const [u,c] of [[0,'#95643a'],[.08,'#d4995b'],[.28,'#f3c77c'],[.5,'#e9b268'],[.72,'#f4c782'],[.92,'#d4995b'],[1,'#95643a']]) grad.addColorStop(u,c);
    g.fillStyle = grad; g.fillRect(0,0,256,512);
    for (let i=0;i<1350;i++) {
      g.fillStyle = i%2 ? '#96543735' : '#fff1b250';
      g.fillRect(roll()*256,roll()*512,roll()*3+1,roll()*9+1);
    }
    for (const x of [10,242]) {
      g.fillStyle = '#ffe9aebd'; g.fillRect(x,0,4,512);
    }
  });
  surface(3.45,.018,dust,1,40);
  // Estandartes teñidos, con un emblema de tres plumas.
  const banners = ['#bf2a32','#153b70','#0c796c'].map(color => {
    const map = C.canvasTex(96,320,g => {
      g.fillStyle = color; g.fillRect(0,0,96,320);
      g.strokeStyle = '#ffe4a0'; g.lineWidth = 3; g.strokeRect(6,7,84,305);
      g.beginPath(); g.arc(48,84,34,0,Math.PI*2); g.stroke();
      g.fillStyle = '#fff6d9'; g.translate(48,84);
      for (let i=0;i<3;i++) {
        g.beginPath(); g.ellipse(0,-14,7,14,0,0,Math.PI*2); g.fill(); g.rotate(Math.PI*2/3);
      }
      for (let i=0;i<3;i++) {
        g.beginPath(); g.moveTo(-30,119+i*21); g.lineTo(0,100+i*21); g.lineTo(30,119+i*21); g.stroke();
      }
    });
    return Mt(0xffffff,{map,side:TH.DoubleSide,roughness:.85});
  });
  const cloth = new TH.PlaneGeometry(.92,2.95);
  const robes = [0xeb4853,0x3167bc,0xffbd32,0x2ba579,0x9261bc,0xfff4d9];
  const crown = new TH.SphereGeometry(.5,7,5).toNonIndexed();
  // Un solo mapa de oclusión para el circuito. Se pinta al construir la pista.
  const occlusion = C.canvasTex(256,2048,() => {});
  const ink = occlusion.image.getContext('2d');
  const shade = (x,z,rx,rz) => {
    ink.save(); ink.translate((x+16)*8,(z-end)*2048/total);
    ink.scale(rx*8,rz*2048/total);
    const a = ink.createRadialGradient(0,0,0,0,0,1);
    a.addColorStop(0,'#142132ab'); a.addColorStop(.54,'#27333672'); a.addColorStop(1,'#212b3600');
    ink.fillStyle = a; ink.fillRect(-1,-1,2,2); ink.restore();
  };
  const flags = [];
  for (let j=0;j<11;j++) {
    const z = start-j*24, B = FX.B(), plants = FX.B();
    for (const s of [-1,1]) {
      for (const y of [.39,.76]) B.add('box',s*1.82,y,z-12,.085,.105,24,0xbe5029);
      for (let k=0;k<24;k+=3) {
        B.add('box',s*1.82,.49,z-k,.135,.98,.135,0x81371e);
        B.add('box',s*1.82,.98,z-k,.17,.12,.17,0xf5bd58);
      }
    }
    for (let k=0;k<3;k++) {
      const a = z-4-k*8, x = 6.4+roll();
      B.add('cyl6',x,2.16,a,.07,4.32,.07,0x694528);
      B.add('ico',x,4.35,a,.18,.22,.18,0xf4b73b);
      const flag = plain(cloth,banners[(j+k)%3],x,2.7,a-.46);
      flag.rotation.y = 1.29; flags.push(flag); sc.add(flag);
    }
    // Un pequeño graderío por tramo, con espectadores de yukata y toldo a rayas.
    const az = z-11; shade(-5,az,2.7,11);
    B.add('box',-5.24,.17,az,2.8,.34,13.5,0x994230);
    for (const dz of [-6.5,0,6.5]) B.add('box',-4.09,1.24,az+dz,.105,2.48,.105,0x643328);
    for (let i=0;i<18;i++) {
      const a = az+i*.75-6.375, c = i%2 ? 0xfff5d6 : 0xca3338;
      B.add('box',-5.14,2.35,a,3,.105,.75,c,0,0,-.12);
      B.add('box',-3.67,2.41,a,.09,.26,.75,c);
      if (roll()<.23) continue;
      const y = .93+roll()*.23, x = -4.7+roll()*.38;
      B.add('tcyl',x,.64,a,.52,.61,.46,robes[(roll()*6)|0]);
      B.add('ico',x,y,a,.47,.49,.47,0xffcca4);
      B.add('ico',x-.04,y+.14,a,.53,.36,.53,i%3 ? 0x2a2133 : 0x784330);
      B.add('ico',x+.2,y+.02,a+.06,.06,.09,.06,0x251a26);
    }
    // Copas asimétricas con sombra debajo, cielo visible entre grupos.
    for (let i=0;i<7;i++) {
      const side = i%3 ? 1 : -1;
      const x = side*(10+roll()*8), a = z-i*3.6, h = 3.8+roll()*3;
      const pink = (i+j)%4 === 0 || side<0;
      shade(x,a,3,2.45);
      B.add('tcyl',x,h*.29,a,.53,h*.58,.53,0x75462a);
      for (let v=0;v<5;v++) {
        const dx = Math.cos(v*1.61)*1.22, dz = Math.sin(v*1.61)*1.18;
        const size = (v===4 ? .58 : .48)*h;
        const ink = pink ? [0xb9466c,0xea7196,0xf889a9,0xffaac8,0xffd5d8] : [0x165645,0x23815c,0x348e43,0x71af42,0x96ce50];
        plants.add(crown,x+dx,h*(.53+v*.08),a+dz,size,size*.83,size,ink[v]);
      }
      plants.add(crown,side*22,0,a,16,h*1.25,15,side===1 ? 0x659d50 : 0x518c65);
    }
    for (let i=0;i<33;i++) {
      const s = i%2 ? -1 : 1, x = s===1 ? 5.3+roll() : -2.85-roll()*.48, a = z-i*.71;
      const h = .36+roll()*.48;
      shade(x,a,1.32,1.45);
      plants.add(crown,x,.04,a,1.55,h*1.7,1.86,i%3 ? 0x428f39 : 0x73b735);
      for (let q=0;q<3;q++) B.add('ico',x-.3*s,h*.7,a+.26*(q-1),.17,.16,.19,[0xffc243,0xfffdd9,0xff7797][i%3]);
    }
    const group = B.mesh({cast:false,ao:true,ao0:.76});
    // B agrupa triángulos planos. Recuperar las normales suaves del follaje.
    const leaves = plants.mesh({cast:false,m:{flatShading:false,roughness:1}});
    const normals = leaves.geometry.attributes.normal.array, src = crown.attributes.normal.array;
    for (let offset=0;offset<normals.length;offset+=src.length) normals.set(src,offset);
    group.name = 'yabusame-tramo'; sc.add(group,leaves);
  }
  const ground = plain(new TH.PlaneGeometry(32,total),new TH.MeshBasicMaterial({
    map:occlusion,transparent:true,depthWrite:false
  }),0,.009,(end+start)/2);
  ground.rotation.x = -Math.PI/2; sc.add(ground);
  return flags;
}

// Los huesos tienen ejes distintos entre personajes. Trabajar en el espacio
// del caballo, sin cambiar longitudes ni sobrescribir las pistas compartidas.
function seat(mon, rider) {
  const TH = T(), u = mon.userData, previous = u.post, ride = u.ride;
  const links = [], bones = {}, world = new TH.Quaternion(), parent = new TH.Quaternion();
  const turn = new TH.Quaternion(), dir = new TH.Vector3(), from = new TH.Vector3();
  mon.traverse(o => { if (o.isBone) bones[o.name] = o; });
  const pair = (side, name, child, limit, target) => {
    const bone = bones[side+name], end = bones[side+child];
    if (!bone || !end || end.parent !== bone || end.position.lengthSq()<1e-9) return;
    links.push({bone,end,limit,target,base:bone.quaternion.clone(),last:bone.quaternion.clone()});
  };
  // El arquero se abre hacia el blanco. No imponer el esqueleto humano a los voladores.
  if (!u.flyer && bones.LeftUpLeg && bones.RightUpLeg) {
    mon.updateWorldMatrix(true,true);
    const sign = bones.LeftUpLeg.matrixWorld.elements[12] > bones.RightUpLeg.matrixWorld.elements[12] ? 1 : -1;
    for (const side of ['Left','Right']) {
      const s = side==='Left' ? sign : -sign;
      pair(side,'UpLeg','Leg',.76,v => v.set(s*.92,-1,-.83));
      pair(side,'Leg','Foot',.92,v => v.set(s*.36,-1,.27));
      pair(side,'Arm','ForeArm',.78,(v,k) => v.set(s*.55+.34*k,-.55,-.7));
      pair(side,'ForeArm','Hand',.94,(v,k) => v.set(.44+.48*k,-.15,-.65));
    }
  }
  let tension = 0;
  const undo = l => {
    if (l.bone.quaternion.angleTo(l.last) < .0001) l.bone.quaternion.copy(l.base);
  };
  u.ride = true;
  u.post = dt => {
    if (previous) previous(dt);
    rider.getWorldQuaternion(world);
    for (const l of links) {
      const {bone,end,base,last} = l;
      undo(l); base.copy(bone.quaternion);
      bone.parent.getWorldQuaternion(parent).invert();
      l.target(dir,tension).normalize().applyQuaternion(world).applyQuaternion(parent);
      from.copy(end.position).normalize().applyQuaternion(base);
      turn.setFromUnitVectors(from,dir).multiply(base);
      bone.quaternion.rotateTowards(turn,l.limit);
      last.copy(bone.quaternion);
    }
  };
  return {
    aim(k) { tension = k; },
    hands(left,right) {
      if (!bones.LeftHand || !bones.RightHand || u.flyer) return false;
      rider.worldToLocal(bones.LeftHand.getWorldPosition(left));
      rider.worldToLocal(bones.RightHand.getWorldPosition(right));
      return right.x > .13 && right.x < .65 && right.y > 1.8 && right.y < 2.42;
    },
    stop() { links.forEach(undo); u.post = previous; u.ride = ride; }
  };
}

// El centro de la diana mide 17/128 del radio pintado. Interpolación
// por tramos para que cada tiro verde entre en ese disco y los de oro
// lleguen al anillo exterior. La mirilla comparte el cálculo del impacto.
const punteriaYabusame=(s,delta)=>{
  const radio=.45*s+.36, pleno=.2*s+.06, d=Math.abs(delta);
  const centro=.45*s*17/128, margen=.41*s;
  const contacto=d<=pleno ? centro*d/pleno : centro+(margen-centro)*(d-pleno)/(radio-pleno);
  return {dentro:d<=radio, perfecto:d<=pleno, contacto:d<=radio ? Math.sign(delta)*contacto : delta};
};
SOLO.yabusame = { noFace: true, n: 'Flecha Veloz', e: '🏹',
  d: 'Tienes una flecha por tabla. Al acercarte, la mira se vuelve azul. Dispara en dorado o verde. El verde marca el centro. Cada acierto en el centro vale un cuarto de punto extra. Las últimas tablas son más pequeñas.',
  how: () => 'Dorado o verde, dispara',
  run: async (S0, premio = () => {}) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#4fa8ff', '#bfe3ff', '#fff6e0'); st.setScene(sc); sc.fog = new TH.Fog(0xcfe9ff, 60, 210);
    const N = 8, TX = 3.1; // tablas a la derecha de la pista
    const L0 = 14, L1 = -250, LEN = L0 - L1, ZC = (L0 + L1) / 2;
    const postM = Mt(0x6b4423);
    const sceneFlags = valley(st,sc,L0,L1), flags = sceneFlags || [];
    if (!sceneFlags) {
      // suelo grande (la pista entera queda dentro; nada de montañas en el camino)
      const gr = plain(new TH.PlaneGeometry(220, 520), Mt(0x7fbf5a, { roughness: 1 }), 0, 0, -150); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; sc.add(gr);
      const tx = C.canvasTex(64, 512, (g) => { g.fillStyle = '#d9b98a'; g.fillRect(0, 0, 64, 512); for (let k = 0; k < 500; k++) { g.fillStyle = Math.random() < .5 ? '#c9a676' : '#e6cca0'; g.fillRect(Math.random() * 64, Math.random() * 512, 2, 2); } }); tx.wrapS = tx.wrapT = TH.RepeatWrapping; tx.repeat.set(1, 30);
      const track = plain(new TH.PlaneGeometry(3, LEN), new TH.MeshStandardMaterial({ map: tx, roughness: 1 }), 0, .02, ZC); track.rotation.x = -Math.PI / 2; track.receiveShadow = true; sc.add(track);
      // cercas de bambú a los dos lados
      const rail = Mt(0x9c8a4a);
      for (const x of [-1.75, 1.75]) { for (const y of [.45, .85]) sc.add(plain(new TH.BoxGeometry(.06, .06, LEN), rail, x, y, ZC)); for (let z = L0; z > L1; z -= 4) sc.add(plain(new TH.BoxGeometry(.1, 1, .1), postM, x, .5, z)); }
      // público a la izquierda (cuerpos y cabezas de colores) bajo toldos rayados
      const robe = [0xd8342a, 0x2b6cd6, 0xf2a02a, 0x3aa65a, 0x8e44ad, 0xffffff, 0xe84a8a], skin = Mt(0xf3cfa8);
      for (let z = 6; z > L1 + 10; z -= 1.3) for (const row of [0, 1]) { if (Math.random() < .18) continue; const x = -4.4 - row * 1.1 + rnd(-.15, .15), y = row * .35; sc.add(plain(new TH.CylinderGeometry(.18, .26, .7, 8), Mt(robe[(Math.random() * 7) | 0]), x, y + .35, z + rnd(-.2, .2))); sc.add(plain(new TH.SphereGeometry(.16, 10, 8), skin, x, y + .85, z)); }
      for (let z = 4; z > L1 + 10; z -= 12) { const aw = C.canvasTex(64, 64, (g) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#ffffff' : '#d8342a'; g.fillRect(k * 8, 0, 8, 64); } }); const t = plain(new TH.BoxGeometry(2.8, .08, 11.5), new TH.MeshStandardMaterial({ map: aw, roughness: .9 }), -5.1, 2.5, z - 5.8); t.rotation.z = .18; sc.add(t); for (const zz of [z, z - 11.5]) sc.add(plain(new TH.CylinderGeometry(.05, .05, 2.5, 6), postM, -3.8, 1.25, zz)); }
      // banderas nobori, pinos y cerezos a la derecha; montañas lejos a los lados
      const nob = [0xd8342a, 0x1f3b8a, 0xffffff, 0xf2a02a]; for (let z = 2; z > L1; z -= 9) { const x = 6.6 + rnd(0, .6); sc.add(plain(new TH.CylinderGeometry(.04, .04, 4.2, 6), postM, x, 2.1, z)); const f = plain(new TH.PlaneGeometry(.7, 2.6), new TH.MeshStandardMaterial({ color: nob[(z / 9 | 0) & 3 ? Math.abs(z / 9 | 0) % 4 : 0], side: 2, roughness: .8 }), x, 2.7, z - .38); f.rotation.y = Math.PI / 2; flags.push(f); sc.add(f); }
      for (let z = 0; z > L1 - 10; z -= 7) { const p = G.FZ_PARTS.pine(rnd(1.6, 2.4)); p.position.set(rnd(8, 12), 0, z + rnd(-2, 2)); sc.add(p); const t = G.FZ_PARTS.tree(true, rnd(1.4, 2)); t.position.set(rnd(-8, -6.5), 0, z - 3); sc.add(t); }
      for (let k = 0; k < 14; k++) { const h = rnd(18, 34), s = k % 2 ? 1 : -1; const m = plain(new TH.ConeGeometry(rnd(16, 26), h, 8), Mt([0x5a8a6a, 0x6f9a7a, 0x4f7f66][k % 3], { flatShading: true, roughness: 1 }), s * rnd(45, 70), h / 2 - 1, 10 - k * 22); sc.add(m); }
      const fj = plain(new TH.ConeGeometry(55, 42, 24), new TH.MeshStandardMaterial({ color: 0x6f86c8, roughness: 1, fog: false }), 0, 19, -330); sc.add(fj); sc.add(plain(new TH.ConeGeometry(17, 13, 24), new TH.MeshStandardMaterial({ color: 0xffffff, roughness: 1, fog: false }), 0, 34.6, -330));
    }
    for (const z of [L1 + 6]) { const tr = G.FZ_PARTS.torii(2.7, 0xe8453c); tr.position.set(0, 0, z); sc.add(tr); }
    // tablas: separación distinta cada vez y más chicas al final
    const tgs = []; let z = -16;
    // Una textura para todas las dianas. Cada cuadrante lleva sus UV
    // de frente y reverso; los cuatro cantos toman el color de la madera.
    const wood = Mt(0xffffff, { map:boardTex(), roughness:.8 });
    const tiles = Array.from({ length:4 }, (_,q) => {
      const geo = new TH.BoxGeometry(.05,.45,.45);
      const {uv,normal} = geo.attributes;
      for (let i=0;i<uv.count;i++) {
        if (!normal.getX(i)) { uv.setXY(i,.08,.06); continue; }
        const dx = normal.getX(i) > 0 ? q%2 : 1-q%2;
        uv.setXY(i,(uv.getX(i)+dx)/2,(uv.getY(i)+(q<2?1:0))/2);
      }
      return geo;
    });
    for (let k = 0; k < N; k++) { z -= k ? rnd(17, 25) : 0; const s = 1 - k * .045, g = new TH.Group(); g.position.set(TX, 0, z); sc.add(g);
      for (const dz of [-.55, .55]) g.add(mesh(new TH.CylinderGeometry(.05, .06, 2.3, 8), postM, .12, 1.15, dz * s)); g.add(mesh(new TH.BoxGeometry(.08, .08, 1.3 * s), postM, .12, 2.3, 0));
      const parts = [];
      for (let q=0;q<4;q++) {
        const m = mesh(tiles[q],wood); m.scale.set(1,s,s);
        m.position.set(0, 1.75 + (q < 2 ? .225 : -.225) * s, (q % 2 ? -.225 : .225) * s); g.add(m); parts.push(m); }
      const line = plain(new TH.PlaneGeometry(3, .08), new TH.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8 }), -TX, .04, 0); line.rotation.x = -Math.PI / 2; g.add(line); // línea de cal en la pista
      tgs.push({ g, parts, s, z, done: false, line }); }
    const ZEND = tgs[N - 1].z - 22;
    // jinete
    const rider = new TH.Group(); sc.add(rider); const hs = sceneFlags && G.FZ_HORSE ? G.FZ_HORSE(0xd23428,1) : horse();
    if (hs.userData.seatY) hs.scale.setScalar(1.45);
    hs.rotation.y = 0; rider.add(hs); // el caballo mira hacia −z
    if (sceneFlags) {
      const falloff = C.canvasTex(64,64,g => {
        const a = g.createRadialGradient(32,32,0,32,32,32);
        a.addColorStop(0,'#27101ab2'); a.addColorStop(.5,'#2d1b277c'); a.addColorStop(1,'#2d1b2700');
        g.fillStyle = a; g.fillRect(0,0,64,64);
      });
      const contact = plain(new TH.PlaneGeometry(1.8,3.7),new TH.MeshBasicMaterial({
        map:falloff,transparent:true,depthWrite:false
      }),0,.031,0);
      contact.rotation.x = -Math.PI/2; rider.add(contact);
    }
    const mon = await C.makeMon(S0.pl[0].c, 1.05);
    const seatY = mon.userData.flyer ? 1.79 : 1.66;
    mon.position.set(0,seatY,.05); mon.rotation.y = Math.PI; rider.add(mon);
    const posture = seat(mon,rider);
    // Las dos mitades de la cuerda se tensan entre las puntas y el culatín.
    const bow = new TH.Group(); rider.add(bow);
    const arc = mesh(new TH.TorusGeometry(.46,.026,6,24,Math.PI),Mt(0x753119));
    arc.rotation.z = -Math.PI/2; arc.scale.y = .65; bow.add(arc);
    const grip = mesh(new TH.CylinderGeometry(.036,.036,.17,8),Mt(0xe9a837),.293,0,0);
    bow.add(grip);
    const cords = [-1,1].map(s => {
      const line = mesh(new TH.CylinderGeometry(.008,.008,1,4),Mt(0xffefcc));
      line.position.y = .23*s; bow.add(line); return line;
    });
    const aimM = new TH.MeshBasicMaterial({ color:0xffffff, transparent:true, opacity:.55, depthWrite:false, side:TH.DoubleSide });
    const aim = plain(new TH.PlaneGeometry(1,.06),aimM); rider.add(aim);
    const aimTip = plain(new TH.RingGeometry(.12,.18,20),new TH.MeshBasicMaterial({
      color:0xffffff,transparent:true,opacity:.8,side:TH.DoubleSide,depthWrite:false
    }),TX-.1,1.78,-.1);
    aimTip.rotation.y = Math.PI/2; rider.add(aimTip);
    const left = new TH.Vector3(), right = new TH.Vector3(), gripAt = new TH.Vector3();
    const fans = [];
    mon.traverse(o => { if (o.userData.fan?.isObject3D && o.userData.fan.visible) fans.push(o.userData.fan); });
    for (const item of fans) item.visible = false;
    let taut = 0, release = 0;
    const drawBow = (dt,focus) => {
      const lift = (hs.userData.bob || 0) * hs.scale.y;
      release = Math.max(0,release-dt);
      taut += ((release ? 0 : focus)-taut)*(1-Math.exp(-dt*12));
      posture.aim(taut);
      mon.position.y = seatY+lift;
      mon.rotation.y = Math.PI-.22-.44*taut;
      mon.rotation.x = (hs.userData.riderPitch || -.075)-.06*taut;
      // El agarre sigue la muñeca real. Los modelos sin manos reciben un
      // anclaje estable. La línea y la flecha nacen en la misma empuñadura.
      const tracked = posture.hands(left,right);
      if (tracked) {
        gripAt.copy(right); gripAt.x += .046; gripAt.z -= .03;
      } else gripAt.set(.36,2.02+lift+.07*taut,-.1);
      const yaw = tracked ? Math.atan2(left.z-gripAt.z,Math.max(.16,gripAt.x-left.x)) : -.58;
      bow.rotation.y = yaw;
      bow.position.set(gripAt.x-.293*Math.cos(yaw),gripAt.y,gripAt.z+.293*Math.sin(yaw));
      const pull = taut*.19;
      for (let i=0;i<2;i++) {
        const line = cords[i];
        line.position.x = -pull/2; line.scale.y = Math.hypot(.46,pull);
        line.rotation.z = (i ? -1 : 1)*Math.atan2(pull,.46);
      }
      const dx = aimTip.position.x-gripAt.x, dz = aimTip.position.z-gripAt.z;
      const dy = aimTip.position.y-gripAt.y;
      aim.position.lerpVectors(gripAt,aimTip.position,.5);
      aim.scale.x = Math.hypot(dx,dy,dz);
      aim.rotation.set(0,-Math.atan2(dz,dx),Math.atan2(dy,Math.hypot(dx,dz)),'YXZ');
    };
    drawBow(0,0);
    // marcador
    const hud = document.createElement('div');
    hud.className = 'fz-yabu';
    hud.innerHTML = '<style>' +
      '.fz-yabu{position:absolute;top:calc(env(safe-area-inset-top) + 55px);left:50%;transform:translateX(-50%);display:flex;gap:6px;align-items:center;padding:6px 11px;background:linear-gradient(#392f51,#211931);border:2px solid #fff1cd;border-radius:20px;box-shadow:0 3px 0 #381e29a8,0 5px 10px #30192855;color:#fff8d7;font:900 16px system-ui;font-variant-numeric:tabular-nums;white-space:nowrap;z-index:6;pointer-events:none}' +
      '.fz-yabu b{margin-right:5px}.fz-yabu i{display:grid;place-items:center;position:relative;border-radius:50%;width:21px;height:21px;border:2px solid #b7a9c8;background:#271e3a;color:white;box-sizing:border-box;font:900 13px system-ui;line-height:1}' +
      '.fz-yabu .turn{background:radial-gradient(circle,#fd5644 26%,#fffae1 30% 53%,#ec5345 58%);border-color:#fff7dc;box-shadow:0 0 0 2px #ffa72e}' +
      '.fz-yabu .ok{background:#10795e;border-color:#7bf6be}.fz-yabu .bull{background:#ffcf42;border-color:#fff4a2;color:#663418}.fz-yabu .miss{background:#ae3944;border-color:#ffc5be}' +
      '@media(max-width:860px),(max-height:500px){.fz-yabu{gap:4px;font-size:14px;top:calc(env(safe-area-inset-top) + 43px)}.fz-yabu i{width:18px;height:18px}}' +
      '@media(prefers-reduced-motion:no-preference){.fz-yabu>i{transition:background-color .15s,transform .2s}.fz-yabu .turn{transform:scale(1.08)}}' +
      '</style><b>0 / '+N+'</b>';
    const count = hud.querySelector('b');
    const dots = tgs.map(() => hud.appendChild(document.createElement('i')));
    dots[0].className = 'turn';
    document.getElementById('fzov').appendChild(hud);
    const practice = document.querySelector('#fzov .fz-practice');
    if (practice) {
      const key = document.createElement('span');
      key.textContent = 'Antes     ·     Centro     ·     Después';
      key.style.cssText = 'position:absolute;top:100%;left:50%;transform:translateX(-50%);white-space:pre;padding:3px 12px;background:#362042ed;color:#ffefbe;border-radius:10px;font:700 13px system-ui';
      hud.appendChild(key);
    }
    const mark = (k, outcome, delta) => {
      const dot = dots[k];
      dot.className = outcome;
      dot.textContent = outcome === 'bull' ? '◎' : outcome === 'ok' ? '✓' : '×';
      count.textContent = hits+' / '+N;
      if (dots[k+1]) dots[k+1].className = 'turn';
      if (practice && delta != null) {
        const d = dots[k], notch = document.createElement('i');
        d.style.position = 'relative';
        // A la izquierda, demasiado pronto. A la derecha, demasiado tarde.
        const x = 50 - Math.max(-1, Math.min(1, delta / 2.2)) * 46;
        notch.style.cssText = `position:absolute;left:${x}%;top:12%;height:76%;width:3px;transform:translateX(-50%);background:#342039;box-shadow:0 0 0 1px #fff;border-radius:3px`;
        d.appendChild(notch);
      }
    };
    let zr = 6, v = 0, slow = 0, hits = 0, perf = 0, tt = 0, camK = 0;
    const fly = [];
    // La tabla sale de plano al dejarla atrás. Mantén el veredicto
    // en el marcador durante un segundo sin generar texturas de texto.
    let mensaje = '', lectura = 0;
    const pop = txt => { mensaje = txt; lectura = 1; };
    // Una sola flecha, estela y onda por carrera. Se conservan en la
    // escena para que Stage libere también su geometría al terminar.
    const ar = arrowMesh(), tail = plain(new TH.ConeGeometry(.048,1.65,6), new TH.MeshBasicMaterial({
      color:0xffe792,transparent:true,opacity:.78,depthWrite:false
    }));
    tail.rotation.z = Math.PI/2; tail.position.x = -1; ar.add(tail);
    ar.visible = false; sc.add(ar);
    const halo = plain(new TH.RingGeometry(.92,1,32), new TH.MeshBasicMaterial({
      color:0xffca44,transparent:true,opacity:1,depthWrite:false,side:TH.DoubleSide
    }));
    halo.rotation.y = Math.PI/2; halo.visible = false; sc.add(halo);
    let wave = 0, flight = null, anchor = 0, hold = 0;
    const breakBoard = (o, perfect) => {
      for (const [q,m] of o.parts.entries()) {
        // La rotura se resuelve antes de integrar las astillas. Insertarlas
        // en la lista durante filter las dejaba congeladas en el blanco.
        const w = m.getWorldPosition(new TH.Vector3());
        sc.add(m); m.position.copy(w);
        const vel = new TH.Vector3(rnd(1.35,2.7), (q<2?2.8:.25)+rnd(.2,.85), (q%2?-1:1)*rnd(1.3,2.2));
        const spin = new TH.Vector3(rnd(-9,9),rnd(-6,6),rnd(-5,5));
        fly.push({m,vel,spin});
      }
      const c = o.g.position.clone().setY(1.75);
      halo.position.copy(c); halo.position.x -= .12;
      halo.material.color.setHex(perfect ? 0xffcc2d : 0x70f8c3);
      st.grada?.dar(0,perfect?'triunfo':'alegria');
      G.FZ_TRAZO?.(st,c,'corte',perfect?0xffb32b:0x84ffca,perfect?1.3:.83,false,Math.PI*.19);
      wave = reduced ? 0 : .44; slow = Math.max(.34,slow);
      st.burst(c, perfect ? ['#ffec89','#ffaa3a'] : ['#f2e2bf','#c9a676'], reduced ? 4 : 12, {spd:3.7,size:.12,life:360});
    };
    // El mismo intervalo controla la señal de puntería y el impacto. No
    // reservar flechas ni ralentizar la carrera entre tablas o durante la salida.
    // La aureola verde emplea la misma zona central que cuenta
    // el marcador. Dos fallos consecutivos alargan la próxima ocasión.
    let fallos=0;
    // La pareja de flechas se cierra al galope sobre la propia tabla.
    // Permanece fuera de los tablones para no tapar el punto de impacto.
    const marcas=[1,-1].map(signo=>{
      const punta=plain(new TH.ConeGeometry(.113,.26,4),new TH.MeshBasicMaterial({color:0xffee80}));
      punta.rotation.z=signo>0 ? Math.PI : 0;
      punta.visible=false; sc.add(punta); return punta;
    });
    const apuntar = () => tgs.find(o => !o.shot && !o.done && Math.abs(o.z - zr) <= 2.2);
    let ready = false;
    const shoot = () => {
      if (!ready || flight || window.kPause?.paused) return;
      const o = apuntar();
      if (!o) {
        if (lectura <= 0 && tgs.some(q => !q.done)) pop('Espera el oro');
        return;
      }
      o.shot = true;
      const t0z = zr, dz = t0z - o.z, from = grip.getWorldPosition(new TH.Vector3());
      const tiro=punteriaYabusame(o.s,dz);
      const hit=tiro.dentro, pf=tiro.perfecto;
      marcas.forEach(m=>{m.visible=false;});
      C.tone(520, 0, .05, 'triangle', .07, 180);
      K.noise && K.noise(0, .18, .08, 2400);
      release = .22; taut = 0; mon.userData.hitK = .4;
      // Corregir la mira asistida al interior de la tabla. El punto de
      // contacto coincide con la punta de la flecha, no con su centro.
      const end = new TH.Vector3(hit ? TX-.045 : TX+5, hit ? 1.75 : 1.4,
        o.z+tiro.contacto);
      const dx = end.x-from.x, dy = end.y-from.y, depth = end.z-from.z;
      const len = Math.hypot(dx,depth);
      ar.visible = true; tail.visible = !reduced;
      if (hit && o===tgs[N-1]) st.toma?.preparar?.(2100);
      slow = hit ? .67 : .28; anchor = o.z;
      let a = 0;
      flight = dt => {
        a += dt*16/len;
        const k = Math.min(1,a), slope = dy + .18*Math.PI*Math.cos(k*Math.PI);
        ar.rotation.set(0,-Math.atan2(depth,dx),Math.atan2(slope,len),'YXZ');
        ar.position.lerpVectors(from,end,k); ar.position.y += .18*Math.sin(k*Math.PI);
        ar.translateX(-.68);
        if (k < 1) return;
        flight = null; ar.visible = false; o.done = true;
        if (hit) {
          fallos=0; hits++; if (pf) perf++;
          if (o===tgs[N-1]) st.toma?.destacar?.(pf?'¡Al centro!':'¡Al blanco!',hits+' de '+N+' tablas',end,7);
          mark(tgs.indexOf(o), pf ? 'bull' : 'ok', dz);
          C.sfx.hit(); C.tone(pf ? 1046 : 784,0,.25,'triangle',.08);
          if (pf) C.tone(1568,.08,.35,'sine',.06);
          breakBoard(o,pf); pop(pf ? '¡Perfecto!' : '¡Le diste!');
        } else {
          st.grada?.dar(0,'susto');
          fallos++; mark(tgs.indexOf(o),'miss',dz); pop(dz > 0 ? '¡Muy pronto!' : '¡Muy tarde!');
          C.tone(180,0,.2,'sine',.07,120);
        }
      };
    };
    const off = C.pads(S0.pl, 'tap', () => shoot()); const isCpu = S0.pl[0].kind !== 'human';
    // Un único intento por tabla, independiente de los FPS y del azar de las partículas.
    if (isCpu) for (const o of tgs) o.error = G.FZ_K(G.FZ_CPU(S0.pl[0]),'b',rnd(-1.05,1.05));
    const reduced = !sceneFlags || matchMedia('(prefers-reduced-motion: reduce)').matches;
    // vista inicial y cuenta regresiva
    const at = new TH.Vector3();
    const cam = (dt) => {
      // Conserva al jinete y a la tabla a la vez, incluso en un teléfono vertical.
      const P = st.portrait, estrecho = P && st.cam.aspect < .57;
      // Mantener la tabla en cuadro durante la rotura mientras el
      // caballo avanza. Soltar el encuadre antes del siguiente blanco.
      const locked = !reduced && slow > 0;
      hold += ((locked ? 1 : 0)-hold)*(1-Math.exp(-dt*(locked?9:4)));
      const offset = hold*Math.min(4.5, Math.max(0,anchor-zr));
      at.set(P ? 1.65+hold*.21 : 1.4+camK*.8, 1.5+camK*.2, zr-7+camK*7+offset);
      const dist = (13.5 - camK * 8.1) * (estrecho ? 1.14 : P ? .89 : 1);
      st.look(at, dist, (2.6 - camK * .7) * (P ? .9 : 1), (-3.4 + camK * 2.2) * (P ? .45 : 1));
      st.camP.lerp(st.camT, 1 - Math.exp(-dt * 10));
    };
    rider.position.set(0, 0, zr); cam(1); st.camP.copy(st.camT); hs.userData.run(0, 0); await C.countdown(); ready = true;
    await F.runLoop(st, (t, dtR) => {
      slow = Math.max(0, slow - dtR);
      const proxima = tgs.find(o => !o.done && !o.shot && Math.abs(zr - o.z) < 3.6);
      // Al ganar velocidad, adelantar el inicio del enfoque sin alterar
      // la duración del centro ni los umbrales para acertar.
      const entrada=(st.edicion==='s:yabusame') && proxima && tgs.indexOf(proxima)>=4 ? 1.74 : 2.6-Math.min(.4,Math.max(0,v-8.2)*.19);
      const foco = proxima ? Math.min(1, (3.6 - Math.abs(zr - proxima.z)) / entrada) : 0;
      // Entrar y salir con velocidad continua. En la tabla más estrecha
      // se dispone de más de 300 ms para reaccionar a la línea dorada.
      const dt = dtR * (slow > 0 ? .30 : 1 - (fallos>=2 ? .72 : .62) * foco * foco * (3 - 2 * foco));
      // En los dos blancos más pequeños el tiempo en dorado se conserva
      // aunque suba el galope y el tablero sea un tercio más estrecho.
      const paso=proxima && !slow ? dt*(1-(1-proxima.s)*.64*foco*foco) : dt;
      tt+=paso;
      const zoom = reduced ? 0 : slow > 0 ? .69 : .43 * foco;
      camK += (zoom - camK) * (1 - Math.exp(-dtR * (zoom > camK ? 8 : 4)));
      const vmax = 8.2 + Math.min(2.2, hits * .25 + Math.max(0, (6 - zr) / 120)); v += (vmax - v) * Math.min(1,paso*1.5); zr-=v*paso; rider.position.set(0,0,zr); hs.userData.run(tt,v,paso);
      if (Math.random() < dt * 14) st.burst(new TH.Vector3(rnd(-.3, .3), .1, zr + .7), ['#d9b98a', '#c9a676'], 1, { spd: .8, up: .8, g: 3, size: .3, life: 500 });
      const o=apuntar(),tiro=o && punteriaYabusame(o.s,zr-o.z);
      const inW=!!tiro?.dentro, pleno=!!tiro?.perfecto;
      lectura-=dtR;
      premio((hits + perf * .25) / 7, pleno ? '¡Centro!' : inW ? '¡Dispara!' : o ? (zr<o.z?'¡Pasó!':zr-o.z<.45*o.s+.86?'Prepara':'Espera el oro') : flight ? 'En vuelo' : lectura > 0 ? mensaje : 'Al galope', !!inW);
      const tint = pleno ? 0x72ffbd : inW ? 0xffd23a : o ? 0x54ddff : 0xffffff;
      aim.visible = aimTip.visible = !flight && !wave && !!proxima;
      // La asistencia se ve también en la mirilla. La diana nunca
      // anuncia un acierto cuando el anillo aún apunta fuera de la tabla.
      aimTip.position.z=inW ? o.z+tiro.contacto-zr : 0;
      aimTip.position.y=1.75;
      for(let k=0;k<marcas.length;k++){
        const m=marcas[k], q=proxima;
        m.visible=!!q && !flight && !wave && !q.shot && zr>q.z-.45*q.s-.36;
        if(!m.visible) continue;
        const espacio=reduced ? .17 : .13+.36*Math.min(1,Math.abs(zr-q.z)/3.6);
        m.position.set(TX-.13,1.75+(k?-1:1)*(.45*q.s+.12+espacio),q.z);
        m.material.color.setHex(tint);
        // Las marcas se abren en el último tramo para recordar la dirección
        // del galope sin ampliar el intervalo válido.
        const antes=zr>q.z;
        m.scale.setScalar(pleno?1.17:!inW&&!antes?.78:1);
        if (!inW && !antes) m.material.color.setHex(0xf78672);
      }
      drawBow(dtR,foco);
      aimM.color.set(tint); aimM.opacity = inW ? 1 : o ? .88 : .36;
      aimTip.material.color.set(tint); aimTip.scale.setScalar(pleno ? 1.28 : inW ? 1.8 : o ? 1.32 : 1);
      for (const q of tgs) {
        if (!q.done && !q.shot && zr < q.z - 2.2) { q.done = true; fallos++; mark(tgs.indexOf(q),'miss'); pop('Sin disparo'); }
        q.line.material.opacity = q.done ? .25 : .8;
        q.line.material.color.setHex(o === q ? tint : 0xffffff);
      }
      // Elegir el cuadro más cercano a la intención del rival en vez de
      // desplazar todos los disparos al fotograma posterior al cruce.
      if (isCpu && o && zr-o.z <= o.error+.5*v*paso) shoot();
      if (flight) flight(dt);
      wave = Math.max(0,wave-dtR); halo.visible = wave > 0;
      if (wave > 0) {
        const u = wave/.44;
        halo.scale.setScalar(.18+1.13*(1-u*u)); halo.material.opacity = u;
      }
      for (let k=fly.length-1;k>=0;k--) {
        const f = fly[k];
        f.vel.y -= 9.8*dt; f.m.position.addScaledVector(f.vel,dt);
        f.m.rotation.x += f.spin.x*dt; f.m.rotation.y += f.spin.y*dt; f.m.rotation.z += f.spin.z*dt;
        if (f.m.position.y < .05) {
          f.m.position.y = .05; f.m.rotation.set(0,0,Math.PI/2);
          fly.splice(k,1);
        }
      }
      if (!reduced) for (const c of flags) c.rotation.x = Math.sin(t * 3 + c.position.z) * .08;
      cam(dtR); return zr < ZEND && !flight; });
    ready = false; off(); posture.stop();
    for (const item of fans) item.visible = true;
    bow.visible = aimTip.visible = aim.visible = false;
    marcas.forEach(m=>{m.visible=false;});
    await sleep(300);
    const r = Math.min(1, (hits + perf * .25) / 7);
    if (typeof premio !== 'undefined' && premio.cierre) {
      hud.remove();
      return premio.cierre(mon,r,`${hits} de ${N} tablas${perf ? ' · Al centro ' + perf : ''}`,2000);
    }
    // El centro también cuenta para la presentación del premio.
    const nivelFinal = r >= .7 ? 'Premio mayor' : r >= .35 ? 'Premio menor' : 'Sigue practicando';
    act(mon, r >= .35 ? 'cheer' : 'wave', 1.5);
    await C.banner(`<b>${nivelFinal}</b><small>${hits} de ${N} tablas${perf ? ` · ${perf} ¡perfectas!` : ''}</small>`, 1600);
    await sleep(400); hud.remove(); return r; } };
})();
