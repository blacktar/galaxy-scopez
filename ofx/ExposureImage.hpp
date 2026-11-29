#pragma once
#include <cmath>
#include <cstdint>
#include <cstring>
#include <limits>
namespace tap {
inline double exposureLinear(double v,int t){
 if(t==1)return v;
 if(t==2)return v<=.02740668?v/10.44426855:std::exp2(v/.07329248-7)-.0075;
 double a=std::abs(v),sign=v<0?-1:1;
 if(t==3||t==4)return sign*std::pow(a,t==3?2.2:2.4);
 if(t==5)return sign*(a<=.04045?a/12.92:std::pow((a+.055)/1.055,2.4));
 if(t==6)return sign*(a<.081?a/4.5:std::pow((a+.099)/1.099,1/.45));
 if(t==7){if(v<0)return NAN;double p=std::pow(v,32./2523),den=2413./128-2392./128*p;return den>0?std::pow(std::max(p-3424./4096,0.)/den,16384./2610)*100:NAN;}
 if(t==8)return v<0?NAN:v<=.5?v*v/3:(std::exp((v-.55991073)/.17883277)+.28466892)/12;
 return NAN;
}
inline void exposureMetrics(const float*rgb,int transfer,int primaries,bool bt709,float*out){
 if(!std::isfinite(rgb[0])||!std::isfinite(rgb[1])||!std::isfinite(rgb[2])){out[0]=out[1]=NAN;return;}
 out[0]=rgb[0]*(bt709?.2126:.2627)+rgb[1]*(bt709?.7152:.6780)+rgb[2]*(bt709?.0722:.0593);
 const double weights[3][3]={{.2126,.7152,.0722},{.2627,.6780,.0593},{.2741185109,.8736317751,-.1477502860}};
 double y=0;for(int ch=0;ch<3;ch++)y+=exposureLinear(rgb[ch],transfer)*weights[primaries][ch];out[1]=float(y);
}
}
