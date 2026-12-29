// Escenas vivas de los minijuegos: materiales de three.js (estándar, básico, sprite y puntos) en Metal.
#include <metal_stdlib>
using namespace metal;
struct Cuadro { float4x4 vp, sombra, domo; float4 ojo, sol, solC, lado, ladoC, cielo, suelo, niebla, aj; };
struct Trozo { float4x4 m; float4 c, e, uv, k; uint f, a, b, d; }; // k: rugosidad, metal, tamaño/giro, corte
struct Foco { float4 p, c; };
struct Va { float4 pos [[position]]; float tam [[point_size]]; float3 w, n; float2 uv; float4 c; };
constant int tipoE [[function_constant(10)]]; constant bool texE [[function_constant(11)]], corteE [[function_constant(12)]], basicoE [[function_constant(13)]], conInst [[function_constant(14)]]; constant bool esPunto = tipoE == 2, conUV = texE && !esPunto;
static float2 mapa(float2 u, constant Trozo &T) { u = u * T.uv.xy + T.uv.zw; if (T.f & 4096) u.y = 1 - u.y; return u; }
static float4x4 de(device const packed_float4 *I, uint q) { return float4x4(float4(I[q * 4]), float4(I[q * 4 + 1]), float4(I[q * 4 + 2]), float4(I[q * 4 + 3])); }
vertex Va vEscena(uint v [[vertex_id]], uint q [[instance_id]], device const packed_float3 *P [[buffer(0)]], constant Cuadro &C [[buffer(1)]], constant Trozo &T [[buffer(2)]], device const packed_float3 *N [[buffer(3)]], device const packed_float2 *U [[buffer(4)]], device const packed_float4 *Co [[buffer(5)]], device const packed_float4 *I [[buffer(6), function_constant(conInst)]], device const packed_float4 *IC [[buffer(7), function_constant(conInst)]]) {
  float4x4 m = T.m; Va o; o.c = T.c; if (conInst) { m = m * de(I, q); o.c *= float4(IC[q]); } if (T.f & 512) o.c *= float4(Co[v]); float4 w = m * float4(float3(P[v]), 1); float3x3 r = float3x3(m[0].xyz, m[1].xyz, m[2].xyz); float3 n = N[v];
  n = r[0] * (n.x / max(1e-9, length_squared(r[0]))) + r[1] * (n.y / max(1e-9, length_squared(r[1]))) + r[2] * (n.z / max(1e-9, length_squared(r[2]))); o.w = w.xyz; o.n = n; o.uv = mapa(U[v], T); o.pos = C.vp * w; o.tam = esPunto ? clamp(T.k.z * C.aj.x / o.pos.w, 1., 256.) : 1; return o; }
vertex Va vCartel(uint v [[vertex_id]], constant Cuadro &C [[buffer(1)]], constant Trozo &T [[buffer(2)]]) { // sprite: siempre de frente
  float2 e[6] = { {0,0},{1,0},{1,1},{0,0},{1,1},{0,1} }; float2 u = e[v], ce = T.k.xy; float2 s = float2(length(T.m[0].xyz), length(T.m[1].xyz)), p = (u - ce) * s; float a = T.k.z; p = float2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a));
  float3 x = C.lado.xyz, y = C.ladoC.xyz, w = T.m[3].xyz + x * p.x + y * p.y; Va o; o.w = w; o.n = float3(0, 1, 0); o.uv = mapa(u, T); o.c = T.c; o.tam = 1; o.pos = C.vp * float4(w, 1); return o; }
vertex float4 vEscenaSombra(uint v [[vertex_id]], uint q [[instance_id]], device const packed_float3 *P [[buffer(0)]], constant Cuadro &C [[buffer(1)]], constant Trozo &T [[buffer(2)]], device const packed_float4 *I [[buffer(6), function_constant(conInst)]]) { float4x4 m = T.m; if (conInst) m = m * de(I, q); return C.sombra * m * float4(float3(P[v]), 1); }
static float3 cod(float3 c);
static float3 acesE(float3 c, float e) { c *= e / .6; c = float3x3(float3(.59719, .076, .0284), float3(.35458, .90834, .13383), float3(.04823, .01566, .83777)) * c; c = (c * (c + .0245786) - .000090537) / (c * (.983729 * c + .432951) + .238081); return saturate(float3x3(float3(1.60475, -.10208, -.00327), float3(-.53108, 1.10813, -.07276), float3(-.07367, -.00605, 1.07602)) * c); }
constexpr sampler sSE(filter::linear, compare_func::less, address::clamp_to_edge);
static float solE(depth2d<float> D, constant Cuadro &C, float3 w, float3 n) { float4 s = C.sombra * float4(w + n * .04, 1); float2 t = float2(s.x * .5 + .5, .5 - s.y * .5); if (any(t < 0) || any(t > 1) || s.z > 1) return 1; float d = .9 / D.get_width(), r = 0; for (int i = 0; i < 4; i++) r += D.sample_compare(sSE, t + d * float2(i & 1 ? 1 : -1, i & 2 ? 1 : -1), s.z - .0012); return r * .25; }
static float ggx(float nh, float nv, float nl, float r) { float a = r * r, a2 = a * a, d = nh * nh * (a2 - 1) + 1, D = a2 / (M_PI_F * d * d), v = nl * sqrt(nv * nv * (1 - a2) + a2) + nv * sqrt(nl * nl * (1 - a2) + a2); return D * .5 / max(v, 1e-4); } // el mismo brillo que three.js
fragment float4 fEscena(Va i [[stage_in]], bool frente [[front_facing]], float2 pc [[point_coord, function_constant(esPunto)]], constant Cuadro &C [[buffer(1)]], constant Trozo &T [[buffer(2)]], constant Foco &F [[buffer(3)]], texture2d<float> M [[texture(0), function_constant(texE)]], sampler S [[sampler(0), function_constant(texE)]], depth2d<float> D [[texture(1)]]) {
  float4 b = i.c; if (texE) { float4 t; if (esPunto) t = M.sample(S, pc); else t = M.sample(S, i.uv); if (t.a > 0) t.rgb /= t.a; b *= t; } if (corteE && b.a < .5) discard_fragment(); float3 c = b.rgb;
  if (!basicoE) { float3 n = normalize(i.n); if (!frente) n = -n; float3 v = normalize(C.ojo.xyz - i.w); float me = T.k.y, ru = max(.0525, T.k.x); float3 al = c * (1 - me), f0 = mix(float3(.04), c, me); float nv = max(1e-4, saturate(dot(n, v)));
    float3 amb = mix(C.suelo.rgb, C.cielo.rgb, n.y * .5 + .5); c = al * amb / M_PI_F; { float3 l = C.sol.xyz; float nl = saturate(dot(n, l)); if (nl > 0) { float3 h = normalize(l + v), fr = f0 + (1 - f0) * pow(1 - saturate(dot(v, h)), 5.); c += (al / M_PI_F + fr * ggx(saturate(dot(n, h)), nv, nl, ru)) * C.solC.rgb * nl * solE(D, C, i.w, n); } }
    if (F.c.w > 0) { float3 d = F.p.xyz - i.w; float q = length(d); float3 l = d / q; float at = pow(saturate(1 - pow(q / F.p.w, 4.)), 2.) / max(q * q, .01); c += al / M_PI_F * F.c.rgb * saturate(dot(n, l)) * at; } c += T.e.rgb; }
  c = cod(acesE(c, C.aj.y)); if (!(T.f & 1024) && C.niebla.w > 0) { float d = dot(C.ojo.xyz - i.w, cross(C.lado.xyz, C.ladoC.xyz)); c = mix(c, C.niebla.rgb, smoothstep(C.aj.z, C.aj.w, d)); } return float4(c, b.a); }
static float3 cod(float3 c) { return select(1.055 * pow(c, 1 / 2.4) - .055, c * 12.92, c <= .0031308); } // la web mezcla niebla y transparencias ya en sRGB
struct Fo { float4 pos [[position]]; float2 u; };
vertex Fo vFondo(uint v [[vertex_id]]) { float2 p = float2(v == 1 ? 3 : -1, v == 2 ? 3 : -1); Fo o; o.pos = float4(p, 1, 1); o.u = float2(p.x * .5 + .5, .5 - p.y * .5); return o; }
fragment float4 fFondo(Fo i [[stage_in]], constant Cuadro &C [[buffer(1)]], texture2d<float> M [[texture(0)]]) { constexpr sampler s(filter::linear); return float4(cod(M.sample(s, i.u).rgb), 1); }
