#include "Geo.h"
#include <cmath>
#include <cstdint>
void geo_mueve(float *p, int n, const double *e) { for (int i = 0; i < n; i++, p += 3) { const double x = p[0], y = p[1], z = p[2], w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]);
  p[0] = (float)((e[0] * x + e[4] * y + e[8] * z + e[12]) * w); p[1] = (float)((e[1] * x + e[5] * y + e[9] * z + e[13]) * w); p[2] = (float)((e[2] * x + e[6] * y + e[10] * z + e[14]) * w); } }
static inline void unitario(double &x, double &y, double &z) { double l = std::sqrt(x * x + y * y + z * z); if (l == 0 || l != l) l = 1; l = 1 / l; x *= l; y *= l; z *= l; }
void geo_normales_m(float *p, int n, const double *e) { for (int i = 0; i < n; i++, p += 3) { const double a = p[0], b = p[1], c = p[2]; double x = e[0] * a + e[3] * b + e[6] * c, y = e[1] * a + e[4] * b + e[7] * c, z = e[2] * a + e[5] * b + e[8] * c; unitario(x, y, z); p[0] = (float)x; p[1] = (float)y; p[2] = (float)z; } }
void geo_caja(const float *p, int n, double *s) { s[0] = s[1] = s[2] = INFINITY; s[3] = s[4] = s[5] = -INFINITY; for (int i = 0; i < n; i++, p += 3) for (int k = 0; k < 3; k++) { const double v = p[k]; if (v < s[k]) s[k] = v; if (v > s[k + 3]) s[k + 3] = v; } }
double geo_radio(const float *p, int n, const double *c) { double r = 0; for (int i = 0; i < n; i++, p += 3) { const double x = c[0] - p[0], y = c[1] - p[1], z = c[2] - p[2], d = x * x + y * y + z * z; if (d > r) r = d; } return std::sqrt(r); }
void geo_normales(const float *p, float *q, int n, const void *idx, int k, int ancho) { const uint16_t *i2 = (const uint16_t *)idx; const uint32_t *i4 = (const uint32_t *)idx; const int m = idx ? k : n; for (int i = 0; i < n * 3; i++) q[i] = 0;
  for (int i = 0; i + 2 < m; i += 3) { int v[3]; for (int j = 0; j < 3; j++) { v[j] = idx ? (ancho == 2 ? i2[i + j] : (int)i4[i + j]) : i + j; if (v[j] >= n) return; }
    const float *a = p + v[0] * 3, *b = p + v[1] * 3, *c = p + v[2] * 3; const double ax = (double)c[0] - b[0], ay = (double)c[1] - b[1], az = (double)c[2] - b[2], bx = (double)a[0] - b[0], by = (double)a[1] - b[1], bz = (double)a[2] - b[2];
    const double f[3] = { ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx }; if (idx) { double t[3][3]; for (int j = 0; j < 3; j++) for (int h = 0; h < 3; h++) t[j][h] = q[v[j] * 3 + h] + f[h]; for (int j = 0; j < 3; j++) for (int h = 0; h < 3; h++) q[v[j] * 3 + h] = (float)t[j][h]; } else for (int j = 0; j < 3; j++) for (int h = 0; h < 3; h++) q[v[j] * 3 + h] = (float)f[h]; }
  for (int i = 0; i < n; i++, q += 3) { double x = q[0], y = q[1], z = q[2]; unitario(x, y, z); q[0] = (float)x; q[1] = (float)y; q[2] = (float)z; } }
static inline void por(const double *e, const double *v, double *o) { const double w = 1 / (e[3] * v[0] + e[7] * v[1] + e[11] * v[2] + e[15]); for (int k = 0; k < 3; k++) o[k] = (e[k] * v[0] + e[4 + k] * v[1] + e[8 + k] * v[2] + e[12 + k]) * w; }
void geo_caja_piel(const float *p, int n, const float *si, const float *sw, const double *b, int nb, const double *m, const double *mi, double *s) { s[0] = s[1] = s[2] = INFINITY; s[3] = s[4] = s[5] = -INFINITY;
  for (int i = 0; i < n; i++, p += 3, si += 4, sw += 4) { double v[4], a[3] = { 0, 0, 0 }, r[3]; const double x = p[0], y = p[1], z = p[2]; for (int k = 0; k < 4; k++) v[k] = m[k] * x + m[4 + k] * y + m[8 + k] * z + m[12 + k];
    for (int j = 0; j < 4; j++) { const double w = sw[j]; const int h = (int)si[j]; if (w == 0 || h < 0 || h >= nb) continue; const double *e = b + h * 16; for (int k = 0; k < 3; k++) a[k] += (e[k] * v[0] + e[4 + k] * v[1] + e[8 + k] * v[2] + e[12 + k] * v[3]) * w; }
    por(mi, a, r); for (int k = 0; k < 3; k++) { if (r[k] < s[k]) s[k] = r[k]; if (r[k] > s[k + 3]) s[k + 3] = r[k]; } } }
int geo_ancho(int t) { return t < 2 ? 1 : t < 4 ? 2 : 4; }
template <class T> static void pasa(const T *a, int paso, int k, int n, double d, float *o) { for (int i = 0; i < n; i++, a += paso) for (int j = 0; j < k; j++) { const double v = a[j]; *o++ = (float)(d ? std::fmax(v / d, -1.) : v); } }
template <class T> static void suma1(T *a, int paso, int n, double d) { for (int i = 0; i < n; i++, a += paso) { double v[4], s = 0; for (int j = 0; j < 4; j++) { v[j] = a[j] / d; s += v[j]; } const double r = 1. / s;
  for (int j = 0; j < 4; j++) a[j] = (T)(s > 0 ? std::floor(v[j] * r * d + .5) : j ? 0 : d); } }
void geo_pesos(void *a, int t, int paso, int de, int n) { if (t == 1) suma1((uint8_t *)a + de, paso, n, 255.); else if (t == 3) suma1((uint16_t *)a + de, paso, n, 65535.); }
template <class T> static void vuelve(T *a, int paso, int n, double d, const float *in) { for (int i = 0; i < n; i++, a += paso, in += 3) for (int j = 0; j < 3; j++) a[j] = (T)(int64_t)(d ? std::floor((double)in[j] * d + .5) : (double)in[j]); }
void geo_guarda(void *s, int t, int paso, int de, int n, int norm, const float *in) { switch (t) { case 0: vuelve((int8_t *)s + de, paso, n, norm ? 127. : 0, in); break; case 1: vuelve((uint8_t *)s + de, paso, n, norm ? 255. : 0, in); break; case 2: vuelve((int16_t *)s + de, paso, n, norm ? 32767. : 0, in); break;
  case 3: vuelve((uint16_t *)s + de, paso, n, norm ? 65535. : 0, in); break; case 6: { float *a = (float *)s + de; for (int i = 0; i < n; i++, a += paso, in += 3) { a[0] = in[0]; a[1] = in[1]; a[2] = in[2]; } } } }
void geo_flotantes(const void *s, int t, int paso, int de, int k, int n, int norm, float *o) { switch (t) { case 0: pasa((const int8_t *)s + de, paso, k, n, norm ? 127. : 0, o); break; case 1: pasa((const uint8_t *)s + de, paso, k, n, norm ? 255. : 0, o); break; case 2: pasa((const int16_t *)s + de, paso, k, n, norm ? 32767. : 0, o); break;
  case 3: pasa((const uint16_t *)s + de, paso, k, n, norm ? 65535. : 0, o); break; case 4: pasa((const int32_t *)s + de, paso, k, n, norm ? 2147483647. : 0, o); break; case 5: pasa((const uint32_t *)s + de, paso, k, n, norm ? 4294967295. : 0, o); break; default: pasa((const float *)s + de, paso, k, n, 0, o); } }
#include <unordered_map>
#include <vector>
#include <algorithm>
void geo_pule(const float *P, int n, double cs, float *out) { std::vector<float> fn(n * 3);
  for (int i = 0; i + 2 < n; i += 3) { const float *a = P + i * 3; const double ax = a[0], ay = a[1], az = a[2], ux = a[3] - ax, uy = a[4] - ay, uz = a[5] - az, vx = a[6] - ax, vy = a[7] - ay, vz = a[8] - az;
    double x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, L = std::sqrt(x * x + y * y + z * z); if (!(L > 0)) L = 1; x /= L; y /= L; z /= L; for (int k = 0; k < 3; k++) { fn[(i + k) * 3] = (float)x; fn[(i + k) * 3 + 1] = (float)y; fn[(i + k) * 3 + 2] = (float)z; } }
  struct K { int64_t x, y, z; bool operator==(const K &o) const { return x == o.x && y == o.y && z == o.z; } }; struct H { size_t operator()(const K &k) const { return (size_t)(k.x * 73856093LL ^ k.y * 19349663LL ^ k.z * 83492791LL); } };
  auto q = [](float v) { return (int64_t)std::floor((double)v * 2000 + .5); }; std::unordered_map<K, int, H> m; m.reserve(n); std::vector<int> pri, sig(n, -1), ult; 
  for (int i = 0; i < n; i++) { const K k{ q(P[i * 3]), q(P[i * 3 + 1]), q(P[i * 3 + 2]) }; auto r = m.try_emplace(k, (int)pri.size()); if (r.second) { pri.push_back(i); ult.push_back(i); } else { int &u = ult[r.first->second]; sig[u] = i; u = i; } }
  for (int h : pri) for (int i = h; i >= 0; i = sig[i]) { double x = 0, y = 0, z = 0; const double ax = fn[i * 3], ay = fn[i * 3 + 1], az = fn[i * 3 + 2]; for (int j = h; j >= 0; j = sig[j]) { const double bx = fn[j * 3], by = fn[j * 3 + 1], bz = fn[j * 3 + 2]; if (ax * bx + ay * by + az * bz >= cs) { x += bx; y += by; z += bz; } }
    double L = std::sqrt(x * x + y * y + z * z); if (!(L > 0)) L = 1; out[i * 3] = (float)(x / L); out[i * 3 + 1] = (float)(y / L); out[i * 3 + 2] = (float)(z / L); } }
void cesped_lee(const uint8_t *G, const uint8_t *O, int n, double y0, double r, float *cov, float *ao, float *gy) { for (int i = 0; i < n; i++) { const uint8_t *g = G + i * 4, *o = O + i * 4; const bool ng = g[0] == 255 && g[1] == 255, no = o[0] == 255 && o[1] == 255;
  const double a = y0 + (g[0] + g[1] / 255.0) / 255 * r; gy[i] = ng ? -1e4f : (float)a; if (ng || no) continue; const double d = y0 + (o[0] + o[1] / 255.0) / 255 * r - a; if (d < .32) cov[i] = 1; if (d < 1.4) ao[i] = 1; } }
void cesped_senderos(const double *e, int ne, int N, double paso, double x0, double z0, const float *gy, float *via, float *ao) {
  auto desde = [&](double n) { return std::max(0, (int)std::ceil((n - 1.35) / paso)); }; auto hasta = [&](double n) { return std::min(N - 1, (int)std::floor((n + 1.35) / paso)); };
  for (int k = 0; k < ne; k++, e += 6) { const double ax = e[0], ay = e[1], az = e[2], bx = e[3], by = e[4], bz = e[5], dx = bx - ax, dz = bz - az; double q = dx * dx + dz * dz; const double inv = 1 / (q ? q : 1); const int izq = desde(std::min(ax, bx) - x0), der = hasta(std::max(ax, bx) - x0), fin = hasta(std::max(az, bz) - z0);
    for (int v = desde(std::min(az, bz) - z0); v <= fin; v++) { const double z = z0 + paso * v - az; for (int u = izq; u <= der; u++) { const int i = v * N + u; const double x = x0 + paso * u - ax, t = std::max(0., std::min(1., (x * dx + z * dz) * inv)); if (std::fabs(gy[i] - (ay + t * (by - ay))) > .36) continue;
      const double px = x - t * dx, pz = z - t * dz, r2 = std::min({ px * px + pz * pz - .84 * .84, x * x + z * z - 1.12 * 1.12, (x - dx) * (x - dx) + (z - dz) * (z - dz) - 1.12 * 1.12 }); if (r2 <= 0) via[i] = ao[i] = 1; else if (r2 < .32) via[i] = (float)std::max((double)via[i], .32 - r2); } } } }
void cesped_borra(float *A, int N, int R) { std::vector<float> tmp(N * N); const double w = 2 * R + 1; std::vector<double> ac(N); for (int p = 0; p < 2; p++) {
  for (int y = 0; y < N; y++) { double acc = 0; const float *a = A + y * N; float *t = tmp.data() + y * N; for (int x = -R; x < N + R; x++) { if (x + R < N) acc += a[x + R]; if (x - R - 1 >= 0) acc -= a[x - R - 1]; if (x >= 0 && x < N) t[x] = (float)(acc / w); } }
  std::fill(ac.begin(), ac.end(), 0); for (int y = -R; y < N + R; y++) { const float *m = y + R < N ? tmp.data() + (y + R) * N : nullptr, *s = y - R - 1 >= 0 ? tmp.data() + (y - R - 1) * N : nullptr; float *o = y >= 0 && y < N ? A + y * N : nullptr; for (int x = 0; x < N; x++) { if (m) ac[x] += m[x]; if (s) ac[x] -= s[x]; if (o) o[x] = (float)(ac[x] / w); } } } }
void cesped_pinta(const float *cov, const float *via, const float *ao, int N, uint8_t *d) { auto b = [](double v) { return (uint8_t)std::lrint(std::max(0., std::min(255., v))); }; for (int y = 0; y < N; y++) for (int x = 0; x < N; x++) { const int i = y * N + x; uint8_t *q = d + ((N - 1 - y) * N + x) * 4; q[0] = b((double)std::max(cov[i], via[i]) * 255); q[1] = b(std::min(255., ao[i] * 255 * 1.25)); q[2] = 0; q[3] = 255; } }

// Se evalúan los cuatro planos laterales en coordenadas locales. El radio
// proyectado incluye cizalla, rotaciones y escalas negativas. Las cámaras
// partidas tienen su propia matriz. No recortamos cerca ni sombras.
int geo_visible(const double *b, const float *m, const float *vp) {
  for (int eje = 0; eje < 2; ++eje) for (int signo = -1; signo <= 1; signo += 2) {
    float p[4];
    for (int j=0; j<4; ++j) p[j] = 1.025f*vp[4*j+3] + signo*vp[4*j+eje];
    double maximo = p[0]*m[12]+p[1]*m[13]+p[2]*m[14]+p[3];
    for (int j=0; j<3; ++j) {
      const float a = p[0]*m[4*j]+p[1]*m[4*j+1]+p[2]*m[4*j+2];
      maximo += a*b[j+(a>0 ? 3 : 0)];
    }
    if (maximo < -.015) return 0;
  }
  return 1;
}
