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
