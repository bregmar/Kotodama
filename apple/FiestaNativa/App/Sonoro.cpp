// El hilo del juego solo deja órdenes; el grafo es del hilo de audio. Un nodo sin entradas se duerme y no cuesta nada.
#include "Sonoro.h"
#include <Accelerate/Accelerate.h>
#include <algorithm>
#include <atomic>
#include <cmath>
#include <memory>
#include <mutex>
#include <vector>
namespace {
constexpr int B = 128, MAXN = 1 << 18, PART = 512; constexpr double INF = 1e300;
double R = 48000; std::atomic<long long> cuadros{0};
struct Bufer { std::vector<short> s; std::vector<float> f; int ch = 1, n = 0; double rate = 48000; float en(int c, int i) const { return s.empty() ? f[(size_t)std::min(c, ch - 1) * n + i] : s[(size_t)i * ch + std::min(c, ch - 1)] / 32768.f; } };
using PBufer = std::shared_ptr<Bufer>;
struct Nodo;
struct Ev { int k; float v; double t, c; };
struct Par { float base = 0; std::atomic<float> ya{0}; std::vector<Ev> ev; std::vector<Nodo *> mod; float buf[B];
  void pon(const Ev &e) { if (e.k == 4) { ev.erase(std::remove_if(ev.begin(), ev.end(), [&](const Ev &x) { return x.t >= e.t; }), ev.end()); return; } auto i = std::upper_bound(ev.begin(), ev.end(), e.t, [](double t, const Ev &x) { return t < x.t; }); ev.insert(i, e); }
  double t0 = 0; float v0 = 0; int cur = -1; double curT = 0, curC = 1; float curV = 0; // último evento cumplido
  float en(double t) { while (!ev.empty() && ev[0].t <= t) { Ev e = ev[0]; if (e.k == 3) { v0 = valor(e.t); curV = e.v; curC = std::max(e.c, 1e-5); cur = 3; } else { v0 = curV = e.v; cur = 0; } t0 = e.t; ev.erase(ev.begin()); }
    if (!ev.empty() && (ev[0].k == 1 || ev[0].k == 2)) { const Ev &e = ev[0]; float a = cur == 3 ? valor(t0) : v0; double q = e.t > t0 ? (t - t0) / (e.t - t0) : 1; q = std::min(1., std::max(0., q)); if (e.k == 1) return a + (e.v - a) * (float)q; return a * e.v > 0 ? a * std::pow(e.v / a, (float)q) : a; }
    return valor(t); }
  float valor(double t) const { return cur == 3 ? curV + (v0 - curV) * (float)std::exp(-std::max(0., t - t0) / curC) : v0; }
  bool fijo(double t) { return mod.empty() && cur != 3 && (ev.empty() || (ev[0].k == 0 || ev[0].k == 3 ? ev[0].t > t + B / R : false)); } };
struct Tramo { Nodo *n; int p; };
struct Eco { int np = 0, pos = 0, cab = 0; float esc = 1; FFTSetup fs = nullptr; std::vector<float> Hr[2], Hi[2], Xr[2], Xi[2], ent[2], sal[2], cola; ~Eco() { if (fs) vDSP_destroy_fftsetup(fs); } };
struct Nodo { int id, tipo; Par par[5]; int np = 0; std::vector<Tramo> sal; std::vector<Nodo *> ent; bool act = false, suelto = false, gira = false, usado = false; float L[B], D[B]; int ch = 1; long long sello = -1; double callado = 0;
  int onda = 0; bool rep = false; double vIni = 0, vFin = 0, ref = 1, cae = 1; bool norma = true; PBufer buf; double t0 = INF, t1 = INF, pos = 0, resta = INF; bool sono = false, fin = false; double fase = 0; double z[4] = {0, 0, 0, 0}; std::vector<float> curva; std::unique_ptr<Eco> eco; float env = 0; };
struct Orden { int op, a, b, c; double x, y, z; std::shared_ptr<void> p; };
Nodo *tabla[MAXN]; std::vector<int> libres; int tope = 1; std::mutex cerrojo; std::vector<Orden> cartas, leidas; std::vector<PBufer> bufs(1); std::vector<int> bufLibres; std::vector<Nodo *> fuentes, activos, basura;
int anillo[8192]; std::atomic<unsigned> rIn{0}, rOut{0}; std::atomic<int> nAct{0}; std::atomic<float> nivel{0}; double suma = 0; int cuantos = 0;
void manda(Orden o) { std::lock_guard<std::mutex> g(cerrojo); cartas.push_back(std::move(o)); }
void quita(std::vector<Nodo *> &v, Nodo *n) { auto i = std::find(v.begin(), v.end(), n); if (i != v.end()) v.erase(i); }
void activa(Nodo *n) { if (n->act) return; n->act = true; n->callado = 0; activos.push_back(n); for (auto &t : n->sal) { if (t.p >= 0) t.n->par[t.p].mod.push_back(n); else { t.n->ent.push_back(n); activa(t.n); } } }
void duerme(Nodo *n) { if (!n->act) return; n->act = false; quita(activos, n); for (auto &t : n->sal) quita(t.p >= 0 ? t.n->par[t.p].mod : t.n->ent, n); }
struct Rosa { double b0, b1, b2, a1, a2; };
Rosa filtro(int k, double f, double q, double g) { double w = std::min(std::max(f / (R / 2), 0.), 1.); if (w >= 1 && (k == 0)) return {1, 0, 0, 0, 0}; if (w >= 1 && k == 1) return {0, 0, 0, 0, 0}; if (w <= 0 && k == 0) return {0, 0, 0, 0, 0}; if (w <= 0) w = 1e-6; if (w >= 1) w = 1 - 1e-6;
  double o = M_PI * w, c = cos(o), s = sin(o), A = pow(10, g / 40), al, b0, b1, b2, a0, a1, a2; double qq = std::max(q, 1e-4);
  switch (k) { case 0: al = s / (2 * pow(10, q / 20)); b1 = 1 - c; b0 = b2 = b1 / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; break; case 1: al = s / (2 * pow(10, q / 20)); b1 = -1 - c; b0 = b2 = -b1 / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; break;
    case 2: al = s / (2 * qq); b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; break; case 3: al = s / (2 * qq); b0 = b2 = 1; b1 = -2 * c; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; break; case 4: al = s / (2 * qq); b0 = 1 - al; b1 = -2 * c; b2 = 1 + al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; break;
    case 5: al = s / (2 * qq); b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; break;
    case 6: { al = s / 2 * sqrt(2.); double r = 2 * sqrt(A) * al; b0 = A * (A + 1 - (A - 1) * c + r); b1 = 2 * A * (A - 1 - (A + 1) * c); b2 = A * (A + 1 - (A - 1) * c - r); a0 = A + 1 + (A - 1) * c + r; a1 = -2 * (A - 1 + (A + 1) * c); a2 = A + 1 + (A - 1) * c - r; break; }
    default: { al = s / 2 * sqrt(2.); double r = 2 * sqrt(A) * al; b0 = A * (A + 1 + (A - 1) * c + r); b1 = -2 * A * (A - 1 + (A + 1) * c); b2 = A * (A + 1 + (A - 1) * c - r); a0 = A + 1 - (A - 1) * c + r; a1 = 2 * (A - 1 - (A + 1) * c); a2 = A + 1 - (A - 1) * c - r; } }
  return {b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0}; }
void rinde(Nodo *n, long long s);
bool lee(Par &p, double t, long long s) { bool f = p.fijo(t); if (f) { p.buf[0] = p.en(t); } else { if (p.ev.empty() && p.cur != 3) { float v = p.v0; for (int i = 0; i < B; i++) p.buf[i] = v; } else for (int i = 0; i < B; i++) p.buf[i] = p.en(t + i / R); for (Nodo *m : p.mod) { rinde(m, s); for (int i = 0; i < B; i++) p.buf[i] += m->ch > 1 ? (m->L[i] + m->D[i]) / 2 : m->L[i]; } } p.ya.store(p.valor(t + B / R), std::memory_order_relaxed); if (!f && !p.ev.empty()) p.ya.store(p.buf[B - 1], std::memory_order_relaxed); return f; }
float blep(double t, double d) { if (t < d) { t /= d; return (float)(t + t - t * t - 1); } if (t > 1 - d) { t = (t - 1) / d; return (float)(t * t + t + t + 1); } return 0; }
void prepara(Nodo *n) { auto e = std::make_unique<Eco>(); if (!n->buf) { n->eco = nullptr; return; } const Bufer &b = *n->buf; double p = 0; if (n->norma) { for (int c = 0; c < b.ch; c++) for (int i = 0; i < b.n; i++) { double v = b.en(c, i); p += v * v; } p = std::max(sqrt(p / ((double)b.ch * b.n)), 0.000125); e->esc = (float)(1 / p * 0.00125 * 44100 / b.rate); }
  e->np = (b.n + PART - 1) / PART; e->fs = vDSP_create_fftsetup(10, 2); int m = PART; for (int c = 0; c < 2; c++) { e->Hr[c].assign((size_t)e->np * m, 0); e->Hi[c] = e->Hr[c]; e->Xr[c] = e->Hr[c]; e->Xi[c] = e->Hr[c]; e->ent[c].assign(2 * PART, 0); e->sal[c].assign(PART, 0); std::vector<float> t(2 * PART); for (int k = 0; k < e->np; k++) { std::fill(t.begin(), t.end(), 0.f); for (int i = 0; i < PART && k * PART + i < b.n; i++) t[i] = b.en(c, k * PART + i) * e->esc; DSPSplitComplex z{&e->Hr[c][(size_t)k * m], &e->Hi[c][(size_t)k * m]}; vDSP_ctoz((DSPComplex *)t.data(), 2, &z, 1, m); vDSP_fft_zrip(e->fs, &z, 1, 10, FFT_FORWARD); } } n->eco = std::move(e); }
void eco(Nodo *n) { Eco &e = *n->eco; int m = PART; for (int c = 0; c < 2; c++) { float *x = c ? n->D : n->L; memcpy(&e.ent[c][PART + e.pos], x, B * 4); memcpy(x, &e.sal[c][e.pos], B * 4); } e.pos += B; if (e.pos < PART) return; e.pos = 0; e.cab = (e.cab + e.np - 1) % e.np; std::vector<float> &t = e.cola; t.resize(4 * PART);
  for (int c = 0; c < 2; c++) { DSPSplitComplex X{&e.Xr[c][(size_t)e.cab * m], &e.Xi[c][(size_t)e.cab * m]}; vDSP_ctoz((DSPComplex *)e.ent[c].data(), 2, &X, 1, m); vDSP_fft_zrip(e.fs, &X, 1, 10, FFT_FORWARD); float *yr = &t[0], *yi = &t[PART]; std::fill(yr, yr + 2 * PART, 0.f); float dc = 0, ny = 0; DSPSplitComplex Y{yr, yi};
    for (int k = 0; k < e.np; k++) { size_t a = (size_t)((e.cab + k) % e.np) * m, h = (size_t)k * m; DSPSplitComplex P{&e.Xr[c][a], &e.Xi[c][a]}, H{&e.Hr[c][h], &e.Hi[c][h]}; dc += P.realp[0] * H.realp[0]; ny += P.imagp[0] * H.imagp[0]; vDSP_zvma(&P, 1, &H, 1, &Y, 1, &Y, 1, m); } yr[0] = dc; yi[0] = ny; vDSP_fft_zrip(e.fs, &Y, 1, 10, FFT_INVERSE); float *o = &t[2 * PART]; vDSP_ztoc(&Y, 1, (DSPComplex *)o, 2, m); float q = 1.f / (4 * 2 * PART); for (int i = 0; i < PART; i++) e.sal[c][i] = o[PART + i] * q; memcpy(&e.ent[c][0], &e.ent[c][PART], PART * 4); } }
void acaba(Nodo *n) { if (n->fin) return; n->fin = true; unsigned i = rIn.load(std::memory_order_relaxed); if (i - rOut.load(std::memory_order_acquire) < 8192) { anillo[i & 8191] = n->id; rIn.store(i + 1, std::memory_order_release); } }
void rinde(Nodo *n, long long s) { if (n->sello == s) return; n->sello = s; double t = s / R; float *L = n->L, *D = n->D;
  if (n->tipo == SN_FUENTE || n->tipo == SN_OSC) { memset(L, 0, sizeof n->L); n->ch = 1; if (n->fin || n->t0 >= t + B / R) { memset(D, 0, sizeof n->D); return; } int i = n->t0 > t ? std::min(B, (int)ceil((n->t0 - t) * R)) : 0; int hasta = n->t1 < t + B / R ? std::max(0, std::min(B, (int)ceil((n->t1 - t) * R))) : B;
    if (n->tipo == SN_OSC) { bool f0 = lee(n->par[0], t, s), f1 = lee(n->par[1], t, s); double d = 0; for (; i < hasta; i++) { if (i == 0 || !f0 || !f1 || d == 0) d = std::min(.5, std::max(0., (double)n->par[0].buf[f0 ? 0 : i] * (n->par[1].buf[f1 ? 0 : i] == 0 ? 1. : exp2(n->par[1].buf[f1 ? 0 : i] / 1200.)) / R)); double p = n->fase; float v;
        switch (n->onda) { case 0: v = (float)sin(2 * M_PI * p); break; case 1: { double q = p + .5; if (q >= 1) q -= 1; v = ((p < .5 ? 1.f : -1.f) + blep(p, d) - blep(q, d)) * .85f; break; } case 2: { double q = p + .5; if (q >= 1) q -= 1; v = (float)(2 * q - 1 - blep(q, d)) * .85f; break; } default: v = (float)(p < .25 ? 4 * p : p < .75 ? 2 - 4 * p : 4 * p - 4); } L[i] = v; n->fase += d; if (n->fase >= 1) n->fase -= 1; } }
    else if (n->buf && n->buf->n > 0) { const Bufer &b = *n->buf; lee(n->par[0], t, s); lee(n->par[1], t, s); double r = b.rate / R * std::max(0.f, n->par[0].buf[0]) * (n->par[1].buf[0] == 0 ? 1. : exp2(n->par[1].buf[0] / 1200.)); double a = 0, z = b.n; if (n->rep && n->vFin > n->vIni && n->vFin * b.rate <= b.n + 1) { a = n->vIni * b.rate; z = std::min((double)b.n, n->vFin * b.rate); } int c2 = b.ch > 1; n->ch = b.ch > 1 ? 2 : 1; if (c2) memset(D, 0, sizeof n->D);
      for (; i < hasta; i++) { if (n->rep) { while (n->pos >= z) n->pos -= z - a; } else if (n->pos >= b.n) { acaba(n); break; } if (n->resta <= 0) { acaba(n); break; } int k = (int)n->pos; float f = (float)(n->pos - k); int k2 = k + 1; if (n->rep) { if (k2 >= z) k2 = (int)a; } else if (k2 >= b.n) k2 = k; L[i] = b.en(0, k) * (1 - f) + b.en(0, k2) * f; if (c2) D[i] = b.en(1, k) * (1 - f) + b.en(1, k2) * f; n->pos += r; n->resta -= r / b.rate; } }
    if (hasta < B) acaba(n); if (n->ch == 1) memcpy(D, L, sizeof n->L); return; }
  memset(L, 0, sizeof n->L); memset(D, 0, sizeof n->D); n->ch = 1; if (n->gira) return; n->gira = true; for (Nodo *e : n->ent) { rinde(e, s); if (e->ch > 1) n->ch = 2; vDSP_vadd(L, 1, e->L, 1, L, 1, B); vDSP_vadd(D, 1, e->D, 1, D, 1, B); } n->gira = false;
  switch (n->tipo) { case SN_GANANCIA: { Par &p = n->par[0]; if (lee(p, t, s)) { float g = p.buf[0]; if (g != 1) { vDSP_vsmul(L, 1, &g, L, 1, B); vDSP_vsmul(D, 1, &g, D, 1, B); } } else { vDSP_vmul(L, 1, p.buf, 1, L, 1, B); vDSP_vmul(D, 1, p.buf, 1, D, 1, B); } break; }
    case SN_FILTRO: { bool f = true; for (int k = 0; k < 4; k++) f &= lee(n->par[k], t, s); int paso = f ? B : 16; for (int a = 0; a < B; a += paso) { auto v = [&](int k) { Par &p = n->par[k]; return (double)(p.fijo(t) ? p.buf[0] : p.buf[a]); }; double fr = v(0), de = v(3); if (de != 0) fr *= exp2(de / 1200); Rosa q = filtro(n->onda, fr, v(1), v(2)); for (int c = 0; c < 2; c++) { float *x = c ? D : L; double z1 = n->z[c * 2], z2 = n->z[c * 2 + 1]; for (int i = a; i < a + paso; i++) { double e = x[i], y = q.b0 * e + z1; z1 = q.b1 * e - q.a1 * y + z2; z2 = q.b2 * e - q.a2 * y; x[i] = (float)y; } if (fabs(z1) < 1e-20) z1 = 0; if (fabs(z2) < 1e-20) z2 = 0; n->z[c * 2] = z1; n->z[c * 2 + 1] = z2; } } break; }
    case SN_PANEO: case SN_PANEO3D: { bool f = true; float g = 1, fijo = 0; if (n->tipo == SN_PANEO) f = lee(n->par[0], t, s); else { for (int k = 0; k < 3; k++) lee(n->par[k], t, s); double x = n->par[0].buf[0], y = n->par[1].buf[0], z = n->par[2].buf[0], d = sqrt(x * x + y * y + z * z); g = (float)(n->ref / (n->ref + n->cae * (std::max(d, n->ref) - n->ref))); double h = sqrt(x * x + z * z); fijo = h > 1e-6 ? (float)(asin(std::min(1., std::max(-1., x / h))) / (M_PI / 2)) : 0; }
      for (int i = 0; i < B; i++) { float p = n->tipo == SN_PANEO ? n->par[0].buf[f ? 0 : i] : fijo; p = std::min(1.f, std::max(-1.f, p)); if (n->ch == 1) { float a = (p + 1) / 2 * (float)M_PI_2, x = L[i] * g; L[i] = x * cosf(a); D[i] = x * sinf(a); } else { float a = (p <= 0 ? p + 1 : p) * (float)M_PI_2, l = L[i] * g, d = D[i] * g; if (p <= 0) { L[i] = l + d * cosf(a); D[i] = d * sinf(a); L[i] = l + d * cosf(a); } else { L[i] = l * cosf(a); D[i] = d + l * sinf(a); } } } n->ch = 2; break; }
    case SN_ECO: if (n->eco) { eco(n); n->ch = 2; } else { memset(L, 0, sizeof n->L); memset(D, 0, sizeof n->D); } break;
    case SN_CURVA: if (n->curva.size() > 1) { int m = (int)n->curva.size(); for (int c = 0; c < 2; c++) { float *x = c ? D : L; for (int i = 0; i < B; i++) { float v = (m - 1) * .5f * (std::min(1.f, std::max(-1.f, x[i])) + 1); int k = std::min((int)v, m - 2); float f = v - k; x[i] = n->curva[k] * (1 - f) + n->curva[k + 1] * f; } } } break;
    case SN_COMPRESOR: { for (int k = 0; k < 5; k++) lee(n->par[k], t, s); float th = n->par[0].buf[0], kn = n->par[1].buf[0], ra = std::max(1.f, n->par[2].buf[0]), at = std::max(1e-4f, n->par[3].buf[0]), re = std::max(1e-3f, n->par[4].buf[0]); auto cur = [&](float x) { float o = x - th; if (2 * o <= -kn) return x; if (kn > 0 && 2 * fabsf(o) < kn) return x + (1 / ra - 1) * (o + kn / 2) * (o + kn / 2) / (2 * kn); return th + o / ra; }; float mk = -cur(0) * .6f, ca = expf(-1 / (at * (float)R)), cr = expf(-1 / (re * (float)R)); for (int i = 0; i < B; i++) { float m = std::max(fabsf(L[i]), fabsf(D[i])), x = m > 1e-6f ? 20 * log10f(m) : -120, r = cur(x) - x; n->env = r < n->env ? ca * (n->env - r) + r : cr * (n->env - r) + r; float g = powf(10, (n->env + mk) / 20); L[i] *= g; D[i] *= g; } break; }
    default: break; } }
void cumple(Orden &o) { Nodo *n = o.a > 0 && o.a < MAXN ? tabla[o.a] : nullptr; if (!n) return; switch (o.op) {
    case 1: { Nodo *b = tabla[o.b]; if (!b) return; for (auto &t : n->sal) if (t.n == b && t.p == o.c) return; n->sal.push_back({b, o.c}); if (n->act) { if (o.c >= 0) b->par[o.c].mod.push_back(n); else { b->ent.push_back(n); activa(b); } } break; }
    case 2: for (size_t i = n->sal.size(); i-- > 0;) { Tramo t = n->sal[i]; if (o.b > 0 && (t.n->id != o.b || (o.c != -2 && t.p != o.c))) continue; if (n->act) quita(t.p >= 0 ? t.n->par[t.p].mod : t.n->ent, n); n->sal.erase(n->sal.begin() + i); } break;
    case 3: n->par[o.b].pon({o.c, (float)o.x, o.y, o.z}); break;
    case 4: switch (o.b) { case 0: n->onda = (int)o.x; break; case 1: n->rep = o.x != 0; break; case 2: n->vIni = o.x; break; case 3: n->vFin = o.x; break; case 4: n->ref = o.x; break; case 5: n->cae = o.x; break; case 6: n->norma = o.x != 0; break; } break;
    case 5: if (n->t0 < INF) return; n->t0 = std::max(o.x, cuadros.load() / R); n->resta = o.z >= 0 ? o.z : INF; if (n->buf) n->pos = std::min((double)n->buf->n, std::max(0., o.y * n->buf->rate)); fuentes.push_back(n); activa(n); break;
    case 6: n->t1 = std::max(o.x, n->t0 < INF ? n->t0 : 0.); break;
    case 7: n->buf = std::static_pointer_cast<Bufer>(o.p); if (n->tipo == SN_ECO) prepara(n); break;
    case 8: n->curva = *std::static_pointer_cast<std::vector<float>>(o.p); break;
    case 9: n->suelto = true; basura.push_back(n); break; } }
void bloque(float *l, float *d) { if (cerrojo.try_lock()) { leidas.swap(cartas); cerrojo.unlock(); for (auto &o : leidas) cumple(o); leidas.clear(); } long long s = cuadros.load(); Nodo *m = tabla[1]; rinde(m, s); memcpy(l, m->L, B * 4); memcpy(d, m->D, B * 4); { float q = 0; vDSP_svesq(l, 1, &q, B); suma += q; if (++cuantos >= 375) { nivel.store((float)std::sqrt(suma / (cuantos * (double)B))); suma = 0; cuantos = 0; } }
  for (size_t i = fuentes.size(); i-- > 0;) { Nodo *n = fuentes[i]; if (n->sello != s && n->t0 <= s / R && (n->t1 <= s / R || (n->tipo == SN_FUENTE && !n->rep && n->buf && (s / R - n->t0) > n->buf->n / n->buf->rate * 4 + 1))) acaba(n); if (n->fin) { fuentes.erase(fuentes.begin() + i); duerme(n); n->buf = nullptr; } }
  for (size_t i = activos.size(); i-- > 0;) { if (i >= activos.size()) continue; Nodo *n = activos[i]; if (n->tipo <= SN_SALIDA || n->tipo == SN_FUENTE || n->tipo == SN_OSC) continue; if (!n->ent.empty()) { n->callado = 0; continue; } n->callado += B / R; double cola = n->tipo == SN_ECO && n->buf ? n->buf->n / n->buf->rate + .05 : n->tipo == SN_FILTRO ? .15 : n->tipo == SN_COMPRESOR ? .3 : 0; if (n->callado > cola) duerme(n); }
  if ((s / B) % 40 == 0 && !basura.empty() && cerrojo.try_lock()) { for (int k = 1; k < tope; k++) if (Nodo *q = tabla[k]) for (auto &t : q->sal) t.n->usado = true; size_t m = 0; for (Nodo *n : basura) { if (n->act || (n->t0 < INF && !n->fin) || n->usado) { n->usado = false; basura[m++] = n; } else { tabla[n->id] = nullptr; libres.push_back(n->id); delete n; } } basura.resize(m); for (int k = 1; k < tope; k++) if (tabla[k]) tabla[k]->usado = false; cerrojo.unlock(); }
  nAct.store((int)activos.size()); cuadros.store(s + B); }
}
extern "C" {
void sn_inicia(double r) { std::lock_guard<std::mutex> g(cerrojo); R = r; if (!tabla[1]) { auto *n = new Nodo; n->id = 1; n->tipo = SN_SALIDA; n->act = true; tabla[1] = n; tope = 2; } }
float sn_nivel(void) { return nivel.load(); }
double sn_tiempo(void) { return cuadros.load() / R; }
int sn_nodo(int k) { auto *n = new Nodo; n->tipo = k; static const float D[10][5] = {{0}, {1}, {1, 0}, {440, 0}, {350, 1, 0, 0}, {0}, {0, 0, 0}, {0}, {0}, {-24, 30, 12, .003f, .25f}}; for (int i = 0; i < 5; i++) { n->par[i].v0 = D[k][i]; n->par[i].ya = D[k][i]; } if (k == SN_GANANCIA || k == SN_PANEO) n->np = 1; std::lock_guard<std::mutex> g(cerrojo); int i; if (!libres.empty()) { i = libres.back(); libres.pop_back(); } else if (tope < MAXN) i = tope++; else { delete n; return 0; } n->id = i; tabla[i] = n; return i; }
void sn_suelta(int n) { manda({9, n, 0, 0, 0, 0, 0, nullptr}); }
void sn_une(int a, int b, int p) { manda({1, a, b, p < 0 ? -1 : p, 0, 0, 0, nullptr}); }
void sn_separa(int a, int b, int p) { manda({2, a, b, p, 0, 0, 0, nullptr}); }
void sn_evento(int n, int p, int k, double v, double t, double c) { if (n <= 0 || n >= MAXN || !tabla[n] || p < 0 || p > 4 || !std::isfinite(v) || !std::isfinite(t)) return; if (k == 0 && t <= sn_tiempo()) tabla[n]->par[p].ya.store((float)v); manda({3, n, p, k, v, t, c, nullptr}); }
double sn_valor(int n, int p) { return n > 0 && n < MAXN && tabla[n] ? tabla[n]->par[p].ya.load() : 0; }
void sn_pon(int n, int k, double v) { manda({4, n, k, 0, v, 0, 0, nullptr}); }
void sn_arranca(int n, double t, double o, double d) { manda({5, n, 0, 0, t, o, d, nullptr}); }
void sn_para(int n, double t) { manda({6, n, 0, 0, t, 0, 0, nullptr}); }
static int guarda(PBufer b) { std::lock_guard<std::mutex> g(cerrojo); if (!bufLibres.empty()) { int i = bufLibres.back(); bufLibres.pop_back(); bufs[i] = b; return i; } bufs.push_back(b); return (int)bufs.size() - 1; }
int sn_bufer(const float *const *c, int n, int l, double r) { auto b = std::make_shared<Bufer>(); b->ch = n; b->n = l; b->rate = r; b->f.resize((size_t)n * l); for (int k = 0; k < n; k++) memcpy(&b->f[(size_t)k * l], c[k], l * 4); return guarda(b); }
int sn_bufer16(const short *d, int n, int l, double r) { auto b = std::make_shared<Bufer>(); b->ch = n; b->n = l; b->rate = r; b->s.assign(d, d + (size_t)n * l); return guarda(b); }
static PBufer pide(int i) { std::lock_guard<std::mutex> g(cerrojo); return i > 0 && i < (int)bufs.size() ? bufs[i] : nullptr; }
int sn_datos(int i, int c, float *s, int m) { auto b = pide(i); if (!b) return 0; int n = std::min(m, b->n); for (int k = 0; k < n; k++) s[k] = b->en(c, k); return n; }
void sn_sueltaBufer(int i) { PBufer b; std::lock_guard<std::mutex> g(cerrojo); if (i > 0 && i < (int)bufs.size() && bufs[i]) { b.swap(bufs[i]); bufLibres.push_back(i); } }
void sn_usa(int n, int i) { manda({7, n, 0, 0, 0, 0, 0, pide(i)}); }
void sn_curva(int n, const float *c, int m) { manda({8, n, 0, 0, 0, 0, 0, std::make_shared<std::vector<float>>(c, c + m)}); }
int sn_fines(int *s, int m) { int k = 0; unsigned o = rOut.load(std::memory_order_relaxed), i = rIn.load(std::memory_order_acquire); while (o != i && k < m) s[k++] = anillo[o++ & 8191]; rOut.store(o, std::memory_order_release); return k; }
void sn_cuenta(int *v, int *a) { std::lock_guard<std::mutex> g(cerrojo); *v = tope - 1 - (int)libres.size(); *a = nAct.load(); }
void sn_mezcla(float *l, float *d, int n) { static float rl[B], rd[B]; static int q = B; for (int i = 0; i < n;) { if (q == B) { bloque(rl, rd); q = 0; } int k = std::min(n - i, B - q); memcpy(l + i, rl + q, k * 4); memcpy(d + i, rd + q, k * 4); i += k; q += k; } }
}
