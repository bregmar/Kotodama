// Web Audio propio: los nodos que usa el juego original, mezclados en C++.
#pragma once
#ifdef __cplusplus
extern "C" {
#endif
enum { SN_SALIDA, SN_GANANCIA, SN_FUENTE, SN_OSC, SN_FILTRO, SN_PANEO, SN_PANEO3D, SN_ECO, SN_CURVA, SN_COMPRESOR };
void sn_inicia(double rate);
double sn_tiempo(void);
float sn_nivel(void); // volumen medio de la salida en el último segundo
int sn_nodo(int tipo);
void sn_suelta(int nodo);
void sn_une(int a, int b, int param);      // param < 0: entrada de audio
void sn_separa(int a, int b, int param);   // b < 0: de todo
void sn_evento(int nodo, int param, int tipo, double valor, double t, double k); // 0 valor, 1 lineal, 2 exponencial, 3 hacia, 4 cancela
double sn_valor(int nodo, int param);
void sn_pon(int nodo, int clave, double v); // 0 tipo de onda o filtro, 1 repite, 2 inicio de vuelta, 3 fin de vuelta, 4 distancia de referencia, 5 caída, 6 normaliza
void sn_arranca(int nodo, double t, double desde, double dura);
void sn_para(int nodo, double t);
int sn_bufer(const float *const *canales, int n, int largo, double rate);
int sn_bufer16(const short *datos, int n, int largo, double rate); // entrelazado
int sn_datos(int bufer, int canal, float *sale, int cabe);
void sn_sueltaBufer(int bufer);
void sn_usa(int nodo, int bufer);
void sn_curva(int nodo, const float *c, int n);
int sn_fines(int *sale, int cabe);
void sn_cuenta(int *vivos, int *activos);
void sn_mezcla(float *izq, float *der, int n);
#ifdef __cplusplus
}
#endif
