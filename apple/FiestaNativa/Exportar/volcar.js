// Se inyecta en el juego web, en la Mac. Guarda el tablero ya armado (mallas, copias, texturas, personajes y sus animaciones) para la app nativa.
(() => {
  const TH = window.THREE, V = { mejor: null, mix: new Map() }; window.VOLCAR = V;
  const R0 = TH.WebGLRenderer;
  TH.WebGLRenderer = function (o) { const r = new R0(o), ren = r.render; r.render = function (s, c) { if (s && s.isScene && s.children.length > 8 && (!V.mejor || V.mejor.s === s || s.children.length >= V.mejor.s.children.length)) V.mejor = { s, c, r }; if (!V.alto) return ren.apply(this, arguments); }; return r; };
  Object.assign(TH.WebGLRenderer, R0); TH.WebGLRenderer.prototype = R0.prototype;
  const ca = TH.AnimationMixer.prototype.clipAction;
  TH.AnimationMixer.prototype.clipAction = function (clip, root) { const c = typeof clip === 'string' ? null : clip, k = root || this.getRoot(); if (c) { if (!V.mix.has(k)) V.mix.set(k, new Map()); V.mix.get(k).set(c.name, c); } return ca.apply(this, arguments); };
  const visible = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  V.contar = () => { let m = 0, i = 0, k = 0; V.mejor && V.mejor.s.traverse(o => { if (o.isMesh) m++; if (o.isInstancedMesh) i += o.count; if (o.isSkinnedMesh) k++; }); return { mallas: m, copias: i, con_esqueleto: k, mixers: V.mix.size }; };
  V.volcar = async () => {
    V.alto = true; const { s, c, r } = V.mejor; s.updateMatrixWorld(true); c.updateMatrixWorld(true);
    const partes = []; let pos = 0; const mete = (ta) => { const u = new Uint8Array(ta.buffer, ta.byteOffset, ta.byteLength), o = pos; partes.push(u); pos += u.length; const p = (4 - pos % 4) % 4; if (p) { partes.push(new Uint8Array(p)); pos += p; } return [o, u.length]; };
    const geos = [], gi = new Map(), mats = [], mi = new Map(), texs = [], ti = new Map(), dib = [], esq = [], omit = {};
    const attr = (a, n) => { const o = new Float32Array(a.count * n); const g = [(i) => a.getX(i), (i) => a.getY(i), (i) => a.getZ(i), (i) => a.itemSize > 3 ? a.getW(i) : 1]; for (let i = 0; i < a.count; i++) for (let k = 0; k < n; k++) o[i * n + k] = k < a.itemSize ? g[k](i) : (k === 3 ? 1 : 0); return o; };
    const geo = (g) => { if (gi.has(g)) return gi.get(g); const A = g.attributes, e = { n: A.position.count, p: mete(attr(A.position, 3)) }; if (A.normal) e.no = mete(attr(A.normal, 3)); if (A.uv) e.uv = mete(attr(A.uv, 2)); if (A.color) e.c = mete(attr(A.color, 4)); if (A.skinIndex) { e.si = mete(attr(A.skinIndex, 4)); e.sw = mete(attr(A.skinWeight, 4)); }
      e.i = mete(g.index ? Uint32Array.from(g.index.array) : Uint32Array.from({ length: e.n }, (_, i) => i)); e.gr = g.groups.map(x => [x.start, x.count, x.materialIndex]); e.dr = [g.drawRange.start, isFinite(g.drawRange.count) ? g.drawRange.count : -1]; e.at = Object.keys(A); geos.push(e); gi.set(g, geos.length - 1); return geos.length - 1; };
    const tex = async (t) => { if (!t || !t.image) return -1; if (ti.has(t)) return ti.get(t); const im = t.image; let b = null, W = im.width || im.videoWidth, H = im.height || im.videoHeight;
      try { const k = Math.min(1, 2048 / Math.max(W, H)), cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(W * k)); cv.height = Math.max(1, Math.round(H * k)); const x = cv.getContext('2d');
        if (im.data) { const d = new ImageData(W, H), n = im.data.length / (W * H), f = im.data instanceof Float32Array ? 255 : 1; for (let i = 0; i < W * H; i++) for (let q = 0; q < 4; q++) d.data[i * 4 + q] = q < n ? im.data[i * n + q] * f : q === 3 ? 255 : im.data[i * n] * f; const c2 = document.createElement('canvas'); c2.width = W; c2.height = H; c2.getContext('2d').putImageData(d, 0, 0); x.drawImage(c2, 0, 0, cv.width, cv.height); } else x.drawImage(im, 0, 0, cv.width, cv.height);
        b = new Uint8Array(await (await new Promise(z => cv.toBlob(z, 'image/png'))).arrayBuffer()); W = cv.width; H = cv.height; } catch (e) { omit['textura ' + e.message.slice(0, 60)] = 1; }
      const e = { d: b ? mete(b) : null, w: W, h: H, fy: !!t.flipY, ws: t.wrapS, wt: t.wrapT, rp: t.repeat.toArray(), of: t.offset.toArray(), srgb: t.colorSpace === 'srgb' }; texs.push(e); ti.set(t, texs.length - 1); return texs.length - 1; };
    const col = (x) => x ? [x.r, x.g, x.b] : null;
    const mat = async (m) => { if (mi.has(m)) return mi.get(m); const e = { t: m.type, n: m.name, c: col(m.color) || [1, 1, 1], o: m.opacity, tr: m.transparent, sd: m.side, at: m.alphaTest, em: col(m.emissive), ei: m.emissiveIntensity, ro: m.roughness, me: m.metalness, bl: m.blending, dw: m.depthWrite, vc: !!m.vertexColors, fog: m.fog !== false, prop: Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') && String(m.onBeforeCompile).length > 30, map: await tex(m.map), emap: await tex(m.emissiveMap), amap: await tex(m.alphaMap) };
      if (m.uniforms) { e.u = {}; for (const k in m.uniforms) { const v = m.uniforms[k].value; e.u[k] = v && v.isColor ? col(v) : v && v.isTexture ? { tex: await tex(v) } : typeof v === 'number' ? v : v && v.toArray ? v.toArray() : null; } e.vs = m.vertexShader.slice(0, 3000); e.fs = m.fragmentShader.slice(0, 4000); }
      mats.push(e); mi.set(m, mats.length - 1); return mats.length - 1; };
    const lista = []; s.traverse(o => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && visible(o)) lista.push(o); });
    for (const o of lista) {
      if (!o.isMesh) { const k = o.isSprite ? 'sprite' : o.isPoints ? 'puntos' : 'línea'; omit[k] = (omit[k] || 0) + 1; continue; }
      const ms = Array.isArray(o.material) ? o.material : [o.material], M = []; for (const m of ms) M.push(await mat(m));
      const d = { n: o.name, pn: o.parent && o.parent.name, g: geo(o.geometry), m: M, w: o.matrixWorld.toArray(), cs: o.castShadow, rs: o.receiveShadow, ro: o.renderOrder };
      if (o.isInstancedMesh) { d.ni = o.count; d.im = mete(new Float32Array(o.instanceMatrix.array.slice(0, o.count * 16))); if (o.instanceColor) d.ic = mete(new Float32Array(o.instanceColor.array.slice(0, o.count * 3))); }
      if (o.isSkinnedMesh) { let raiz = o; while (raiz && !V.mix.has(raiz)) raiz = raiz.parent; d.k = esq.length; esq.push({ o, raiz }); }
      dib.push(d);
    }
    // animaciones: se hornea la paleta de huesos cuadro por cuadro, relativa a la raíz del personaje
    const E = [];
    for (const { o, raiz } of esq) { const K = o.skeleton, e = { huesos: K.bones.length, raiz: raiz ? raiz.matrixWorld.toArray() : o.matrixWorld.toArray(), rn: raiz && raiz.name, clips: [] }, base = raiz || o, inv = new TH.Matrix4(), a = new TH.Matrix4();
      const foto = (F, f) => { base.updateMatrixWorld(true); inv.copy(base.matrixWorld).invert(); K.bones.forEach((b, i) => { a.multiplyMatrices(inv, b.matrixWorld).multiply(K.boneInverses[i]).multiply(o.bindMatrix); const m = a.elements, q = (f * K.bones.length + i) * 12; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) F[q + r * 4 + c] = m[c * 4 + r]; }); };
      { const F = new Float32Array(K.bones.length * 12); foto(F, 0); e.clips.push({ n: '_pose', dur: 0, nf: 1, d: mete(F) }); }
      if (raiz) { const mx = new TH.AnimationMixer(raiz); for (const [n, clip] of [...V.mix.get(raiz)]) { mx.stopAllAction(); ca.call(mx, clip).reset().play(); const nf = Math.max(2, Math.min(150, Math.round(clip.duration * 30))), F = new Float32Array(nf * K.bones.length * 12); for (let f = 0; f < nf; f++) { mx.setTime(clip.duration * f / nf); foto(F, f); } e.clips.push({ n, dur: clip.duration, nf, d: mete(F) }); } mx.stopAllAction(); }
      E.push(e); }
    const luces = []; s.traverse(o => { if (o.isLight && visible(o)) luces.push({ t: o.type, c: col(o.color), g: col(o.groundColor), i: o.intensity, p: new TH.Vector3().setFromMatrixPosition(o.matrixWorld).toArray(), q: o.target && new TH.Vector3().setFromMatrixPosition(o.target.matrixWorld).toArray(), d: o.distance }); });
    const Z = K.games._fz && K.games._fz(); const cas = Z ? { inicio: Z.startAt, n: Z.nodes.map(n => ({ x: n.x, y: n.y || 0, z: n.z, k: n.k, mec: n.mec || '', ev: n.ev || '', nx: n.nx })) } : null;
    const cab = { casillas: cas, geos, mats, texs, dib, esq: E, luces, omit, niebla: s.fog ? { c: col(s.fog.color), near: s.fog.near, far: s.fog.far, dens: s.fog.density } : null, fondo: await tex(s.background && s.background.isTexture ? s.background : null), cam: { w: c.matrixWorld.toArray(), fov: c.fov }, exp: r.toneMappingExposure, tm: r.toneMapping };
    await fetch('/volcado?bin', { method: 'POST', body: new Blob(partes) }); await fetch('/volcado?json', { method: 'POST', body: JSON.stringify(cab) }); V.alto = false; return 'ok';
  };
  const log = (x) => fetch('/ktv', { method: 'POST', body: x }).catch(() => { });
  addEventListener('error', e => log('error ' + e.message)); let t = 0;
  const id = setInterval(async () => { t += 2; const n = V.contar(); log(t + ' s ' + JSON.stringify(n) + ' ' + (document.querySelector('.fz-cv') ? 'tablero' : 'menú')); if (/Soy Tanuki|Saltar/.test(document.body.innerText) && !V.listo) { V.listo = t; } if (V.listo && t >= V.listo + 8) { clearInterval(id); try { log('FIN ' + await V.volcar()); } catch (e) { log('FIN error ' + (e.stack || e)); } } }, 2000);
})();
