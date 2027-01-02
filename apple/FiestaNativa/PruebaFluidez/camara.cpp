#include "../App/Geo.h"
#include <random>
#include <cassert>
#include <cstdio>
// Oráculo independiente: proyectar las ocho esquinas. Si una sola toca la
// ventana, el motor debe conservar la pieza, incluso con escala reflejada.
int main(){
  std::mt19937 g(712);
  std::uniform_real_distribution<float> n(-1.f,1.f);
  int dentro=0, fuera=0;
  for(int i=0;i<50000;++i){
    float m[16]={},vp[16]={},p[6]={-1,-2,-.1,2,1,.3};
    double b[6];
    geo_caja(p,2,b);
    for(int k=0;k<12;k++)if(k%4!=3)m[k]=2*n(g);
    m[15]=1;m[12]=18*n(g);m[13]=17*n(g);m[14]=12*n(g);
    for(int k=0;k<16;k++)vp[k]=n(g);
    vp[15]=6*n(g);
    bool todos[4]={true,true,true,true};
    for(int k=0;k<8;k++){
      double x[4]={},q[4]={};
      for(int a=0;a<4;a++){
        x[a]=m[12+a];
        for(int j=0;j<3;j++)x[a]+=b[j+3*((k>>j)&1)]*m[4*j+a];
      }
      for(int a=0;a<4;a++)for(int j=0;j<4;j++)q[a]+=x[j]*vp[4*j+a];
      for(int j=0;j<4;j++)todos[j]&=(j%2?q[j/2]:-q[j/2])+1.025*q[3]<-.014;
    }
    if(geo_visible(b,m,vp))++dentro;
    else{assert(todos[0]||todos[1]||todos[2]||todos[3]);++fuera;}
  }
  assert(dentro>5000&&fuera>5000);
  printf("Cámara · %d conservadas y %d fuera de cuadro\n",dentro,fuera);
}
