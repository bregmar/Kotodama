#include <metal_stdlib>
using namespace metal;
struct Cuadro { float4x4 vp, sombra, domo; float4 ojo, sol, solC, lado, ladoC, cielo, suelo, niebla, aj; }; // aj: tiempo, exposición, niebla cerca, lejos
struct Mar { float4 hondo, bajo, sol, cenit, medio, horizonte; };
struct Vert { packed_float3 p; packed_char4 n; packed_float2 uv; packed_half4 c; packed_half4 e; };
struct Copia { packed_float3 a, b, c, d, t; float z; };
struct Piel { packed_uchar4 h; packed_uchar4 w; };
struct Pose { float4x4 raiz; uint c0, c1; float f; uint q; };
struct Sal { float4 pos [[position]]; float3 w; float3 n; float2 uv; half4 c; half4 e; float4 s; };
static float3x4 hueso(device const half4 *A, uint b) { return float3x4(float4(A[b]), float4(A[b + 1]), float4(A[b + 2])); }
static void piel(thread float3 &p, thread float3 &n, Piel k, constant Pose &P, device const half4 *A) {
  float3x4 m = float3x4(0); for (int i = 0; i < 4; i++) { float w = k.w[i] / 255.; if (w > 0) { uint b = uint(k.h[i]) * 3; float3x4 x = hueso(A, P.c0 + b), y = hueso(A, P.c1 + b); m += (x * (1 - P.f) + y * P.f) * w; } }
  p = float4(p, 1) * m; n = float4(n, 0) * m; p = (P.raiz * float4(p, 1)).xyz; n = (P.raiz * float4(n, 0)).xyz;
}
static void copia(thread float3 &p, thread float3 &n, thread half4 &c, Copia i) {
  float3 a = i.a, b = i.b, d = i.c; n = a * (n.x / max(1e-9, dot(a, a))) + b * (n.y / max(1e-9, dot(b, b))) + d * (n.z / max(1e-9, dot(d, d))); p = a * p.x + b * p.y + d * p.z + float3(i.d); c.rgb *= half3(float3(i.t));
}
constant int modo [[function_constant(0)]]; // 0 fijo, 1 copias, 2 personaje
constant bool conTex [[function_constant(1)]], recorte [[function_constant(2)]], plano [[function_constant(3)]], sinNiebla [[function_constant(4)]], conCopia = modo == 1, conPiel = modo == 2;
vertex Sal vTablero(uint v [[vertex_id]], uint q [[instance_id]], device const Vert *V [[buffer(0)]], constant Cuadro &C [[buffer(1)]], device const Copia *X [[buffer(2), function_constant(conCopia)]], device const Piel *K [[buffer(3), function_constant(conPiel)]], constant Pose &P [[buffer(4), function_constant(conPiel)]], device const half4 *A [[buffer(5), function_constant(conPiel)]]) {
  Vert a = V[v]; float3 p = a.p, n = float3(char3(a.n[0], a.n[1], a.n[2])) / 127.; Sal o; o.c = half4(a.c); if (conCopia) copia(p, n, o.c, X[q]); if (conPiel) piel(p, n, K[v], P, A);
  o.w = p; o.n = n; o.uv = a.uv; o.e = half4(a.e); o.pos = C.vp * float4(p, 1); o.s = C.sombra * float4(p + normalize(n) * .05, 1); return o;
}
vertex float4 vSombra(uint v [[vertex_id]], uint q [[instance_id]], device const Vert *V [[buffer(0)]], constant Cuadro &C [[buffer(1)]], device const Copia *X [[buffer(2), function_constant(conCopia)]], device const Piel *K [[buffer(3), function_constant(conPiel)]], constant Pose &P [[buffer(4), function_constant(conPiel)]], device const half4 *A [[buffer(5), function_constant(conPiel)]]) {
  float3 p = V[v].p, n = 0; half4 c = 0; if (conCopia) copia(p, n, c, X[q]); if (conPiel) piel(p, n, K[v], P, A); return C.sombra * float4(p, 1);
}
static half3 aces(float3 c, float e) { // igual que three.js
  c *= e / .6; c = float3x3(float3(.59719, .076, .0284), float3(.35458, .90834, .13383), float3(.04823, .01566, .83777)) * c;
  c = (c * (c + .0245786) - .000090537) / (c * (.983729 * c + .432951) + .238081);
  return half3(saturate(float3x3(float3(1.60475, -.10208, -.00327), float3(-.53108, 1.10813, -.07276), float3(-.07367, -.00605, 1.07602)) * c));
}
constexpr sampler sSom(filter::linear, compare_func::less, address::clamp_to_edge);
static float luzSol(depth2d<float> fija, depth2d<float> viva, float4 s) { float3 u = s.xyz / s.w; float2 t = float2(u.x * .5 + .5, .5 - u.y * .5); if (any(t < 0) || any(t > 1)) return 1; float z = u.z - .0008; float d = .6 / fija.get_width(), r = 0;
  for (int i = 0; i < 4; i++) r += fija.sample_compare(sSom, t + d * float2(i & 1 ? 1 : -1, i & 2 ? 1 : -1), z); return min(r * .25, viva.sample_compare(sSom, t, z)); }
static half3 cod(half3 c) { return select(1.055h * pow(c, 1 / 2.4h) - .055h, c * 12.92h, c <= .0031308h); }
static float3 conNiebla(float3 c, float3 w, constant Cuadro &C) { float d = distance(w, C.ojo.xyz); return mix(c, C.niebla.rgb, smoothstep(C.aj.z, C.aj.w, d) * C.niebla.w); }
fragment half4 fTablero(Sal i [[stage_in]], bool frente [[front_facing]], constant Cuadro &C [[buffer(1)]], texture2d<half> T [[texture(0), function_constant(conTex)]], sampler S [[sampler(0), function_constant(conTex)]], depth2d<float> SF [[texture(1)]], depth2d<float> SV [[texture(2)]]) {
  half4 b = i.c; half3 e = i.e.rgb; if (conTex) { half4 t = T.sample(S, i.uv); b *= t; } if (recorte && b.a < .45h) discard_fragment(); float3 c = float3(b.rgb);
  if (!plano) { float3 n = normalize(i.n); if (!frente) n = -n; float3 v = normalize(C.ojo.xyz - i.w), l = C.sol.xyz, h = normalize(l + v); float nl = saturate(dot(n, l)), s = nl > 0 ? luzSol(SF, SV, i.s) : 0; float ru = max(.08, float(i.e.a)), g = mix(180., 6., sqrt(ru));
    float3 amb = mix(C.suelo.rgb, C.cielo.rgb, n.y * .5 + .5); float3 luz = amb + C.solC.rgb * nl * s + C.ladoC.rgb * saturate(dot(n, C.lado.xyz));
    c = c * luz + C.solC.rgb * s * nl * pow(saturate(dot(n, h)), g) * (1 - ru) * .35 + C.cielo.rgb * pow(1 - saturate(dot(n, v)), 4.) * .06; }
  c += float3(e); return half4(cod(aces(sinNiebla ? c : conNiebla(c, i.w, C), C.aj.y)), b.a);
}
fragment half4 fMar(Sal i [[stage_in]], constant Cuadro &C [[buffer(1)]], constant Mar &M [[buffer(2)]], depth2d<float> SF [[texture(1)]], depth2d<float> SV [[texture(2)]]) {
  float t = C.aj.x; float2 p = i.w.xz; float2 g = 0; for (int k = 0; k < 5; k++) { float a = k * 1.9 + .4, f = .55 + k * .62; float2 d = float2(cos(a), sin(a)); g += d * cos(dot(p, d) * f + t * (.7 + k * .23) + sin(p.x * .3 + k)) * (.085 / (1 + k * .35)); }
  float3 n = normalize(float3(-g.x, 1, -g.y)), v = normalize(C.ojo.xyz - i.w); float fr = .03 + .97 * pow(1 - saturate(dot(n, v)), 5.); float3 r = reflect(-v, n);
  float3 ci = mix(M.horizonte.rgb, M.medio.rgb, smoothstep(0., .3, r.y)); ci = mix(ci, M.cenit.rgb, smoothstep(.3, .95, r.y));
  float orilla = 1 - smoothstep(18., 34., length(p - float2(2, -2))); float3 c = mix(M.hondo.rgb, M.bajo.rgb, saturate(orilla * .75 + .12 + g.x * 1.1)); float s = luzSol(SF, SV, C.sombra * float4(i.w, 1));
  c = mix(c * (.55 + .45 * s), ci, fr * .8) + C.solC.rgb * pow(saturate(dot(r, C.sol.xyz)), 220.) * 1.4 * s; float esp = smoothstep(.105, .16, g.x + g.y); c += esp * .22 * orilla;
  return half4(cod(aces(conNiebla(c, i.w, C), C.aj.y)), 1);
}
