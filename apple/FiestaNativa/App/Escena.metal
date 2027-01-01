// Escenas vivas de los minijuegos: materiales de three.js (estándar, básico, sprite y puntos) en Metal.
#include <metal_stdlib>
using namespace metal;
struct Cuadro { float4x4 vp, sombra, domo; float4 ojo, sol, solC, lado, ladoC, cielo, suelo, niebla, aj; };
struct Trozo { float4x4 m; float4 c, e, uv, k; uint f, a, b, d; }; // k: rugosidad, metal, tamaño/giro, corte
struct Foco { float4 p, c; };
struct Va { float4 pos [[position]]; float tam [[point_size]]; float3 w, n; float2 uv; float4 c; };
constant int tipoE [[function_constant(10)]]; constant bool texE [[function_constant(11)]], corteE [[function_constant(12)]], basicoE [[function_constant(13)]], conInst [[function_constant(14)]], reflejoE [[function_constant(15)]]; constant bool esPunto = tipoE == 2, conUV = texE && !esPunto;
static float2 mapa(float2 u, constant Trozo &T) { u = u * T.uv.xy + T.uv.zw; if (T.f & 4096) u.y = 1 - u.y; return u; }
static float4x4 de(device const packed_float4 *I, uint q) { return float4x4(float4(I[q * 4]), float4(I[q * 4 + 1]), float4(I[q * 4 + 2]), float4(I[q * 4 + 3])); }
vertex Va vEscena(uint v [[vertex_id]], uint q [[instance_id]], device const packed_float3 *P [[buffer(0)]], constant Cuadro &C [[buffer(1)]], constant Trozo &T [[buffer(2)]], device const packed_float3 *N [[buffer(3)]], device const packed_float2 *U [[buffer(4)]], device const packed_float4 *Co [[buffer(5)]], device const packed_float4 *I [[buffer(6), function_constant(conInst)]], device const packed_float4 *IC [[buffer(7), function_constant(conInst)]]) {
  float4x4 m = T.m; Va o; o.c = T.c; if (conInst) { m = m * de(I, q); o.c *= float4(IC[q]); } if (T.f & 512) o.c *= float4(Co[v]); float4 w = m * float4(float3(P[v]), 1); float3x3 r = float3x3(m[0].xyz, m[1].xyz, m[2].xyz); float3 n = N[v];
  n = r[0] * (n.x / max(1e-9, length_squared(r[0]))) + r[1] * (n.y / max(1e-9, length_squared(r[1]))) + r[2] * (n.z / max(1e-9, length_squared(r[2]))); o.w = w.xyz; o.n = n; o.uv = mapa(U[v], T); o.pos = C.vp * w; o.tam = esPunto ? clamp(T.k.z * C.aj.x / o.pos.w, 1., 256.) : 1; return o; }
vertex Va vCartel(uint v [[vertex_id]], constant Cuadro &C [[buffer(1)]], constant Trozo &T [[buffer(2)]]) { // sprite: siempre de frente
  float2 e[6] = { {0,0},{1,0},{1,1},{0,0},{1,1},{0,1} }; float2 u = e[v], ce = T.k.xy; float2 s = float2(length(T.m[0].xyz), length(T.m[1].xyz)), p = (u - ce) * s; float a = T.k.z; p = float2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a));
  float3 x = C.lado.xyz, y = C.ladoC.xyz, w = T.m[3].xyz + x * p.x + y * p.y; Va o; o.w = w; o.n = float3(0, 1, 0); o.uv = mapa(u, T); o.c = T.c; o.tam = 1; o.pos = C.vp * float4(w, 1); return o; }
vertex float4 vEscenaSombra(uint v [[vertex_id]], uint q [[instance_id]], device const packed_float3 *P [[buffer(0)]], constant Cuadro &C [[buffer(1)]], constant Trozo &T [[buffer(2)]], device const packed_float4 *I [[buffer(6), function_constant(conInst)]]) { float4x4 m = T.m; if (conInst) m = m * de(I, q); return C.sombra * m * float4(float3(P[v]), 1); }
vertex float4 vSombraPiel(uint v [[vertex_id]], device const packed_float3 *P [[buffer(0)]], constant Cuadro &C [[buffer(1)]], constant Trozo &T [[buffer(2)]], device const float4x4 *B [[buffer(20)]], device const packed_float4 *I [[buffer(23)]], device const packed_float4 *W [[buffer(24)]], constant uint &n [[buffer(25)]]) { // personaje original: huesos del cuadro
  int4 k = int4(float4(I[v]) + .5); float4 w = W[v], p = B[n] * float4(float3(P[v]), 1); p = B[k.x] * p * w.x + B[k.y] * p * w.y + B[k.z] * p * w.z + B[k.w] * p * w.w; return C.sombra * T.m * (B[n + 1] * p); }
static float3 cod(float3 c);
static float3 acesE(float3 c, float e) { c *= e / .6; c = float3x3(float3(.59719, .076, .0284), float3(.35458, .90834, .13383), float3(.04823, .01566, .83777)) * c; c = (c * (c + .0245786) - .000090537) / (c * (.983729 * c + .432951) + .238081); return saturate(float3x3(float3(1.60475, -.10208, -.00327), float3(-.53108, 1.10813, -.07276), float3(-.07367, -.00605, 1.07602)) * c); }
constexpr sampler sSE(filter::linear, compare_func::less, address::clamp_to_edge);
static float solE(depth2d<float> D, constant Cuadro &C, float3 w, float3 n) { float4 s = C.sombra * float4(w + n * .04, 1); float2 t = float2(s.x * .5 + .5, .5 - s.y * .5); if (any(t < 0) || any(t > 1) || s.z > 1) return 1; float d = .9 / D.get_width(), r = 0; for (int i = 0; i < 4; i++) r += D.sample_compare(sSE, t + d * float2(i & 1 ? 1 : -1, i & 2 ? 1 : -1), s.z - .0012); return r * .25; }
static float ggx(float nh, float nv, float nl, float r) { float a = r * r, a2 = a * a, d = nh * nh * (a2 - 1) + 1, D = a2 / (M_PI_F * d * d), v = nl * sqrt(nv * nv * (1 - a2) + a2) + nv * sqrt(nl * nl * (1 - a2) + a2); return D * .5 / max(v, 1e-4); } // el mismo brillo que three.js
static float2 equi(float3 d) { return float2(atan2(d.z, d.x) / (2 * M_PI_F) + .5, .5 - asin(clamp(d.y, -1., 1.)) / M_PI_F); }
fragment float4 fEscena(Va i [[stage_in]], bool frente [[front_facing]], float2 pc [[point_coord, function_constant(esPunto)]], constant Cuadro &C [[buffer(1)]], constant Trozo &T [[buffer(2)]], constant Foco &F [[buffer(3)]], texture2d<float> M [[texture(0), function_constant(texE)]], sampler S [[sampler(0), function_constant(texE)]], depth2d<float> D [[texture(1)]], texture2d<float> MM [[texture(2), function_constant(reflejoE)]], texture2d<float> EN [[texture(3), function_constant(reflejoE)]]) {
  float4 b = i.c; if (texE) { float4 t; if (esPunto) t = M.sample(S, pc); else t = M.sample(S, i.uv); if (t.a > 0) t.rgb /= t.a; b *= t; } if (corteE && b.a < .5) discard_fragment(); float3 c = b.rgb;
  if (!basicoE) { float3 n = normalize(i.n); if (!frente) n = -n; float3 v = normalize(C.ojo.xyz - i.w); float me = T.k.y, fe = 0; if (reflejoE) { constexpr sampler se(filter::linear, mip_filter::linear, address::repeat); fe = floor(me / 10) / 100; me -= floor(me / 10) * 10; me *= MM.sample(se, i.uv).b; } float ru = max(.0525, T.k.x); float3 al = c * (1 - me), f0 = mix(float3(.04), c, me); float nv = max(1e-4, saturate(dot(n, v)));
    float3 amb = mix(C.suelo.rgb, C.cielo.rgb, n.y * .5 + .5); c = al * amb / M_PI_F;
    if (reflejoE && fe > 0) { constexpr sampler se(filter::linear, mip_filter::linear, s_address::repeat, t_address::clamp_to_edge); float3 r = reflect(-v, n);  // reflejo de estudio
      float4 q = ru * float4(-1, -.0275, -.572, .022) + float4(1, .0425, 1.04, -.04); float a4 = min(q.x * q.x, exp2(-9.28 * nv)) * q.x + q.y; float2 ab = float2(-1.04, 1.04) * a4 + q.zw; c += fe * (EN.sample(se, equi(r), level(ru * 7)).rgb * (f0 * ab.x + ab.y) + al * EN.sample(se, equi(n), level(6)).rgb); }
    { float3 l = C.sol.xyz; float nl = saturate(dot(n, l)); if (nl > 0) { float3 h = normalize(l + v), fr = f0 + (1 - f0) * pow(1 - saturate(dot(v, h)), 5.); c += (al / M_PI_F + fr * ggx(saturate(dot(n, h)), nv, nl, ru)) * C.solC.rgb * nl * solE(D, C, i.w, n); } }
    if (F.c.w > 0) { float3 d = F.p.xyz - i.w; float q = length(d); float3 l = d / q; float at = pow(saturate(1 - pow(q / F.p.w, 4.)), 2.) / max(q * q, .01); c += al / M_PI_F * F.c.rgb * saturate(dot(n, l)) * at; } c += T.e.rgb; }
  if (!(T.f & 1024) && C.niebla.w > 0) { float d = dot(C.ojo.xyz - i.w, cross(C.lado.xyz, C.ladoC.xyz)); c = mix(c, C.niebla.rgb, smoothstep(C.aj.z, C.aj.w, d)); } return float4(c, b.a); }
static float3 cod(float3 c) { return select(1.055 * pow(c, 1 / 2.4) - .055, c * 12.92, c <= .0031308); } // la web mezcla niebla y transparencias ya en sRGB
struct Fo { float4 pos [[position]]; float2 u; };
vertex Fo vFondo(uint v [[vertex_id]]) { float2 p = float2(v == 1 ? 3 : -1, v == 2 ? 3 : -1); Fo o; o.pos = float4(p, 1, 1); o.u = float2(p.x * .5 + .5, .5 - p.y * .5); return o; }
fragment float4 fFondo(Fo i [[stage_in]], constant Cuadro &C [[buffer(1)]], texture2d<float> M [[texture(0)]]) { constexpr sampler s(filter::linear); return float4(M.sample(s, i.u).rgb, 1); }
// ---------- acabado: resplandor, saturación, tinte y viñeta de fiesta-look.js ----------
struct Aca { float4 u; float2 d, r; };
// Cuadrícula común para las escenas auxiliares. La interfaz se compone después.
inline float2 texelTV(float2 uv, float2 rejilla) {
  if (rejilla.y < 1) return uv;
  return (floor(uv * rejilla) + .5) / rejilla;
}
inline float3 gamaTV(float3 color, float2 rejilla) {
  if (rejilla.y < 1) return color;
  return floor(saturate(color) * 31.0 + .5) / 31.0;
}
fragment float4 fBrillo(Fo i [[stage_in]], texture2d<float> M [[texture(0)]], constant Aca &A [[buffer(0)]]) { constexpr sampler s(filter::linear); float3 c = M.sample(s, i.u).rgb; float l = mix(dot(c, float3(.2126, .7152, .0722)), max(c.r, max(c.g, c.b)), .42); return float4(min(c, 40.) * smoothstep(.9, 1.5, l), 1); }
fragment float4 fBorra(Fo i [[stage_in]], texture2d<float> M [[texture(0)]], constant Aca &A [[buffer(0)]]) { constexpr sampler s(filter::linear); float2 d = A.d; float3 c = M.sample(s, i.u).rgb * .227; c += (M.sample(s, i.u + d * 1.385).rgb + M.sample(s, i.u - d * 1.385).rgb) * .316; c += (M.sample(s, i.u + d * 3.231).rgb + M.sample(s, i.u - d * 3.231).rgb) * .070; return float4(c, 1); }
fragment float4 fAcabado(Fo i [[stage_in]], texture2d<float> M [[texture(0)]], texture2d<float> B [[texture(1)]], constant Aca &A [[buffer(0)]]) { constexpr sampler s(filter::linear); float2 celda = texelTV(i.u, A.r); float4 m = M.sample(s, celda); float3 br = B.sample(s, celda).rgb * A.u.x, c = m.rgb + br; float l = dot(c, float3(.2126, .7152, .0722)); c = max(float3(0), mix(float3(l), c, mix(1.02, A.u.y, smoothstep(.015, .25, l)))); c *= mix(float3(1.02, 1, .973), float3(1, 1.025, 1.06), A.u.w); float2 d = i.u - .5; c *= 1 - dot(d, d) * A.u.z; return float4(gamaTV(cod(acesE(c, 1.05)), A.r), saturate(m.a)); }

// Igual que el paso final de fiesta-look.js: halo del tablero, fondo suave según la profundidad, bruma del valle y sol entre las copas.
struct Aire { float4 g, foco, b, bruma, claro, sol, rango, uso; float4x4 cam; float4 pr, loto; };
struct FoA { float4 pos [[position]]; float2 u; float3 rayo; float2 haz; };
vertex FoA vAire(uint v [[vertex_id]], constant Aire &A [[buffer(1)]]) { float2 p = float2(v == 1 ? 3 : -1, v == 2 ? 3 : -1); FoA o; o.pos = float4(p, 1, 1); o.u = float2(p.x * .5 + .5, .5 - p.y * .5);
  float3 r = float3((p.x + A.pr.z) * A.pr.x, (p.y + A.pr.w) * A.pr.y, -1); o.rayo = A.cam[0].xyz * r.x + A.cam[1].xyz * r.y + A.cam[2].xyz * r.z; float3 q = A.cam[3].xyz + o.rayo * (A.foco.y + 2.25); float2 s = q.xz - q.y * A.sol.xy + float2(A.b.z * .15, A.b.z * .066); o.haz = float2(s.x - .19 * s.y, s.y) * float2(.092, .016); return o; }
fragment float4 fHalo(Fo i [[stage_in]], texture2d<float> M [[texture(0)]], constant Aca &A [[buffer(0)]]) { constexpr sampler s(filter::linear); float2 d = A.d; float3 c = M.sample(s, i.u).rgb * .104224; const float K[4] = {1.475984, 3.444153, 5.412774, 7.382089}, W[4] = {.192622, .140526, .079658, .035082}; for (int k = 0; k < 4; k++) c += (M.sample(s, i.u + d * K[k]).rgb + M.sample(s, i.u - d * K[k]).rgb) * W[k]; return float4(c, 1); }
fragment float4 fLejos(Fo i [[stage_in]], texture2d<float> M [[texture(0)]], depth2d<float> D [[texture(1)]], constant Aca &A [[buffer(0)]], constant Aire &R [[buffer(1)]]) { constexpr sampler s(filter::linear), n(filter::nearest); const float W[4] = {.270, .217, .112, .036}; float4 r = 0; for (int k = -3; k <= 3; k++) { float2 p = i.u + A.d * float(k); r += float4(min(M.sample(s, p).rgb, 60.), 1) * smoothstep(R.rango.x, R.rango.y, D.sample(n, p)) * W[abs(k)]; } return r; }
fragment float4 fLejosV(Fo i [[stage_in]], texture2d<float> M [[texture(0)]], constant Aca &A [[buffer(0)]]) { constexpr sampler s(filter::linear); float2 d = A.d; return M.sample(s, i.u) * .228 + (M.sample(s, i.u + d * 1.385) + M.sample(s, i.u - d * 1.385)) * .316 + (M.sample(s, i.u + d * 3.231) + M.sample(s, i.u - d * 3.231)) * .070; }
fragment float4 fAire(FoA i [[stage_in]], texture2d<float> M [[texture(0)]], texture2d<float> B [[texture(1)]], depth2d<float> D [[texture(2)]], texture2d<float> F [[texture(3)]], texture2d<float> T [[texture(4)]], constant Aire &A [[buffer(1)]], constant Aca &Q [[buffer(0)]]) { constexpr sampler s(filter::linear), n(filter::nearest), rep(filter::linear, address::repeat);
  // Onda de calor sólo en la corona exterior. Mantener intactos los rasgos,
  // el calzado y la interfaz. Reutiliza la muestra de la escena y el reloj del dosel.
  float2 uv = i.u;
  if (A.loto.w > 0 && A.loto.z > 0) {
    float2 escala = float2(A.pr.x / A.pr.y, 1);
    float2 p = (uv - A.loto.xy) * escala / A.loto.z;
    if (all(abs(p) < float2(.86))) {
      float r = length(p);
      float onda = smoothstep(.48, .59, r) * (1 - smoothstep(.61, .86, r));
      float fase = 32 * r - A.b.z * 15 + 1.9 * p.x;
      float k = min(.018 * A.loto.z, .0022) * onda * A.loto.w;
      uv += k * (p * sin(fase) + float2(.38 * cos(fase + p.y * 11), 0)) / escala;
    }
  }
  uv = texelTV(uv, Q.r);
  float4 m = M.sample(s, uv); float3 c = m.rgb; float dof = A.foco.x, foco = A.foco.y, noche = Q.u.w, cerca = A.b.x, medidaU = length(i.u - .5);
  if (dof > 0) { float z = A.foco.z * A.foco.w / (A.foco.w - D.sample(n, i.u) * (A.foco.w - A.foco.z));
    if (cerca > 0) { float mar = max(.85, foco * .22), k = smoothstep(mar, mar + foco * mix(2., .92, cerca), z - foco); float4 f = F.sample(s, i.u); c = mix(c, f.rgb / max(f.a, .001), smoothstep(.025, .23, f.a) * k * cerca * dof); }
    if (A.bruma.a > 0) { float3 R = i.rayo, O = A.cam[3].xyz; float fondo = smoothstep(1.12, 2.74, z / max(foco, .1)) * (1 - smoothstep(56., 112., z)); float2 sol = A.sol.xy;
      if (A.b.w > 0 && z < 80) { float3 w = O + R * z; float2 p = w.xz + float2(A.b.z, .37 * A.b.z); float o = sin(dot(p, float2(.22, .10))) + .62 * cos(dot(p, float2(.13, -.31))) + .31 * sin(dot(p, float2(.52, .33))); c *= 1 - A.b.w * smoothstep(-.15, 1.28, o) * (1 - smoothstep(7., 18., w.y)) * (1 - smoothstep(38., 80., z)) * float3(1, .77, .39); }
      float lad = A.sol.z * A.claro.a, y = O.y + R.y * z, valle = 1 - smoothstep(1.6, 8.2, y), contra = smoothstep(-.40, .89, dot(R.xz, sol)), medio = smoothstep(.22, 2.8, z - foco) * (1 - smoothstep(4.4, 12., z - foco)); c *= 1 - lad * medio * float3(.29, .18, .065);
      float3 neb = mix(A.bruma.rgb, A.claro.rgb, lad * .36 * contra); float est = lad * fondo * smoothstep(1.45, 5.3, y); c *= mix(float3(1), mix(float3(.84, .95, 1.11), float3(.69, .86, 1.14), noche), est * (1 - .48 * contra)); c = mix(c, neb, fondo * A.bruma.a * (.45 + lad * (valle * .46 + contra * .17 - .36)));
      if (A.claro.a > 0 && z < 52) { float3 w = O + R * z; float lejos = smoothstep(.5, 10., z - foco), aire = A.claro.a * (1 - smoothstep(26., 52., z)), suelo = (1 - smoothstep(3., 11., w.y)) * (1 - smoothstep(.5, 6., z - foco)); float2 p = (w.xz - w.y * sol + float2(A.b.z * .15, A.b.z * .066)) * .083; float claro = T.sample(rep, float2(p.x, 1 - p.y)).r, paso = suelo * max(lejos, smoothstep(.07, .53, medidaU) * .85);
        c *= 1 + aire * paso * (claro * .86 * A.claro.rgb - float3(.26, .18, .085)); c += A.claro.rgb * aire * claro * paso * .085; float velo = smoothstep(.9, 5.4, z - foco) * aire * (1 - .62 * est), haz = T.sample(rep, float2(i.haz.x, 1 - i.haz.y)).r, luz = haz * (.65 + haz * .35);
        float banda = smoothstep(.19, .64, claro * .63 + haz * .37), lateral = smoothstep(-.45, .73, dot(R.xz, sol)), clave = aire * A.sol.w * (.4 + .6 * lateral), campo = suelo * smoothstep(.06, .44, medidaU); c *= mix(float3(1), mix(float3(.54, .68, .87), float3(.59, .63, .91), noche), clave * campo * (1 - banda)); c += clave * campo * banda * (.27 * c + .073) * A.claro.rgb;
        float linde = medio * (1 - smoothstep(3., 10., y)); c += clave * linde * (.055 + .17 * banda) * mix(A.claro.rgb, A.bruma.rgb, .18) * (1 - clamp(c, 0., 1.)); c *= mix(float3(1), mix(float3(.71, .84, 1.03), float3(.82, .88, 1), noche), velo * (1 - luz)); c = mix(c, A.bruma.rgb, lejos * aire * (.037 - .017 * est)); c += A.claro.rgb * velo * luz * mix(.23, .085, noche) * smoothstep(.30, .87, 1 - i.u.y); } } }
  float3 halo = B.sample(s, i.u).rgb; c += halo * A.uso.x;
  if (A.b.y > 0) { float br = smoothstep(.24, .59, medidaU), oro = smoothstep(.18, .62, c.r - c.b); float3 lago = c * float3(.74, .93, 1.17) + float3(.025, .019, .064); lago = mix(lago, c * float3(1.21, 1.03, .96), oro); lago += halo * (.11 + .27 * br); lago = mix(lago, float3(.20, .42, .85), br * .19); c = mix(c, lago, A.b.y); }
  float l = dot(c, float3(.2126, .7152, .0722)); c = max(float3(0), mix(float3(l), c, mix(1.02, A.uso.y, smoothstep(.015, .25, l)))); c *= mix(float3(1.02, 1, .973), float3(1, 1.025, 1.06), noche); c *= 1 - medidaU * medidaU * A.uso.z; return float4(gamaTV(cod(acesE(c, 1.05)), Q.r), saturate(m.a)); }
