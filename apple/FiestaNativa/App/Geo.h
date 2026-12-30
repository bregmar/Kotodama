#pragma once
#include <stdint.h>
#ifdef __cplusplus
extern "C" {
#endif
// Las mismas cuentas de three.js sobre arreglos completos (dobles por dentro, flotantes al guardar).
void geo_mueve(float *p, int n, const double *m);
void geo_normales_m(float *p, int n, const double *m3);
void geo_caja(const float *p, int n, double *s);
double geo_radio(const float *p, int n, const double *c);
void geo_normales(const float *p, float *q, int n, const void *idx, int k, int ancho);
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
