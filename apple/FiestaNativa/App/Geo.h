#pragma once
#ifdef __cplusplus
extern "C" {
#endif
// Las mismas cuentas de three.js sobre arreglos completos (dobles por dentro, flotantes al guardar).
void geo_mueve(float *p, int n, const double *m);
void geo_normales_m(float *p, int n, const double *m3);
void geo_caja(const float *p, int n, double *s);
double geo_radio(const float *p, int n, const double *c);
void geo_normales(const float *p, float *q, int n, const void *idx, int k, int ancho);
#ifdef __cplusplus
}
#endif
