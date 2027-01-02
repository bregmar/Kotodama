#pragma once
#include <stdint.h>
#ifdef __cplusplus
extern "C" {
#endif
// Las mismas cuentas de three.js sobre arreglos completos (dobles por dentro, flotantes al guardar).
void geo_mueve(float *p, int n, const double *m);
void geo_normales_m(float *p, int n, const double *m3);
void geo_caja(const float *p, int n, double *s);
int geo_visible(const double *b, const float *m, const float *vp);
double geo_radio(const float *p, int n, const double *c);
void geo_normales(const float *p, float *q, int n, const void *idx, int k, int ancho);
// Caja de una malla con huesos: cada punto con hasta cuatro huesos (b: una matriz por hueso; m y mi: matriz de unión y su inversa).
void geo_caja_piel(const float *p, int n, const float *si, const float *sw, const double *b, int nb, const double *m, const double *mi, double *s);
// Atributos guardados en enteros o intercalados, a flotantes. tipo: 0 i8, 1 u8, 2 i16, 3 u16, 4 i32, 5 u32, 6 f32. paso y desde, en elementos.
int geo_ancho(int tipo);
// Pesos de los huesos en enteros normalizados: que cada punto sume uno, como SkinnedMesh.normalizeSkinWeights.
void geo_pesos(void *a, int tipo, int paso, int desde, int n);
// Lo contrario: tres flotantes por punto de vuelta a su sitio, con el redondeo de three.js si va normalizado.
void geo_guarda(void *dst, int tipo, int paso, int desde, int n, int norm, const float *in);
void geo_flotantes(const void *src, int tipo, int paso, int desde, int k, int n, int norm, float *out);
// Pulido: normales suaves entre caras a menos de cierto ángulo (fiesta-pulido.js).
void geo_pule(const float *p, int n, double cs, float *out);
// Mapa del pasto (fiesta-cesped.js): lectura de alturas, senderos, desenfoque y pintura.
void cesped_lee(const uint8_t *g, const uint8_t *o, int n, double y0, double r, float *cov, float *ao, float *gy);
void cesped_senderos(const double *e, int ne, int N, double paso, double x0, double z0, const float *gy, float *via, float *ao);
void cesped_borra(float *A, int N, int R);
void cesped_pinta(const float *cov, const float *via, const float *ao, int N, uint8_t *d);
#ifdef __cplusplus
}
#endif
