// Path tracer SDF para os assets originais da CHAVEON.
// uso: ./rt <cena> <w> <h> <spp> <saida.raw> [ry rx rz]
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <string>
#include <vector>
#include <functional>
#include <thread>
#include <atomic>
#include <algorithm>
#include <cstdint>
using std::vector; using std::string;

struct V { float x,y,z; V():x(0),y(0),z(0){} V(float a):x(a),y(a),z(a){} V(float a,float b,float c):x(a),y(b),z(c){} };
static inline V operator+(V a,V b){return V(a.x+b.x,a.y+b.y,a.z+b.z);}
static inline V operator-(V a,V b){return V(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V operator*(V a,V b){return V(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline V operator*(V a,float s){return V(a.x*s,a.y*s,a.z*s);}
static inline V operator*(float s,V a){return a*s;}
static inline V operator/(V a,float s){return a*(1.f/s);}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V cross(V a,V b){return V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline float len(V a){return std::sqrt(dot(a,a));}
static inline V norm(V a){return a/len(a);}
static inline float clampf(float x,float a,float b){return x<a?a:(x>b?b:x);}
static inline float mixf(float a,float b,float t){return a+(b-a)*t;}
static inline float len2(float x,float y){return std::sqrt(x*x+y*y);}

// ---------- ruído ----------
static inline float hashf(int x,int y,int z){ uint32_t h=(uint32_t)x*374761393u+(uint32_t)y*668265263u+(uint32_t)z*1274126177u; h=(h^(h>>13))*1103515245u; return ((h^(h>>16))&0xffffff)/16777216.f; }
static float vnoise(V p){ int xi=(int)std::floor(p.x),yi=(int)std::floor(p.y),zi=(int)std::floor(p.z); float x=p.x-xi,y=p.y-yi,z=p.z-zi;
  x=x*x*(3-2*x); y=y*y*(3-2*y); z=z*z*(3-2*z);
  return mixf(mixf(mixf(hashf(xi,yi,zi),hashf(xi+1,yi,zi),x),mixf(hashf(xi,yi+1,zi),hashf(xi+1,yi+1,zi),x),y),
              mixf(mixf(hashf(xi,yi,zi+1),hashf(xi+1,yi,zi+1),x),mixf(hashf(xi,yi+1,zi+1),hashf(xi+1,yi+1,zi+1),x),y),z); }

// ---------- primitivas ----------
static inline float sdSphere(V p,float r){return len(p)-r;}
static inline float sdBox(V p,V b,float r){ V q(std::fabs(p.x)-b.x+r,std::fabs(p.y)-b.y+r,std::fabs(p.z)-b.z+r);
  V m(std::max(q.x,0.f),std::max(q.y,0.f),std::max(q.z,0.f)); return len(m)+std::min(std::max(q.x,std::max(q.y,q.z)),0.f)-r; }
// cilindro ao longo de Z
static inline float sdCylZ(V p,float r,float h,float bev){ float dx=len2(p.x,p.y)-r+bev, dy=std::fabs(p.z)-h+bev;
  return std::min(std::max(dx,dy),0.f)+len2(std::max(dx,0.f),std::max(dy,0.f))-bev; }
static inline float sdCylX(V p,float r,float h,float bev){ return sdCylZ(V(p.z,p.y,p.x),r,h,bev); }
static inline float sdCylY(V p,float r,float h,float bev){ return sdCylZ(V(p.x,p.z,p.y),r,h,bev); }
static inline float sdTorusZ(V p,float R,float r){ return len2(len2(p.x,p.y)-R,p.z)-r; }
static inline float sdCapsule(V p,V a,V b,float r){ V pa=p-a,ba=b-a; float h=clampf(dot(pa,ba)/dot(ba,ba),0,1); return len(pa-ba*h)-r; }
// extrusão arredondada de uma SDF 2D
static inline float extrude(float d2,float z,float h,float r){ float qx=d2+r, qy=std::fabs(z)-h+r;
  return std::min(std::max(qx,qy),0.f)+len2(std::max(qx,0.f),std::max(qy,0.f))-r; }
static float sdPoly(const float (*v)[2],int N,float px,float py){
  float d=(px-v[0][0])*(px-v[0][0])+(py-v[0][1])*(py-v[0][1]); float s=1.f;
  for(int i=0,j=N-1;i<N;j=i,i++){ float ex=v[j][0]-v[i][0], ey=v[j][1]-v[i][1], wx=px-v[i][0], wy=py-v[i][1];
    float t=clampf((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1); float bx=wx-ex*t, by=wy-ey*t; d=std::min(d,bx*bx+by*by);
    bool c1=py>=v[i][1], c2=py<v[j][1], c3=ex*wy>ey*wx; if((c1&&c2&&c3)||(!c1&&!c2&&!c3)) s=-s; }
  return s*std::sqrt(d);
}
static inline float smin(float a,float b,float k){ float h=clampf(.5f+.5f*(b-a)/k,0,1); return mixf(b,a,h)-k*h*(1-h); }

// ---------- chave da marca (anel + lâmina) ----------
// comprimento total aprox. 4.9, centrada em x
static float brandKey(V p,float th){
  float x=p.x+0.55f, y=p.y;
  // arco: octógono suavizado
  float bx=x+1.05f;
  float ax=std::fabs(bx), ay=std::fabs(y);
  float oct=std::max(std::max(ax,ay),(ax+ay)*0.7071f*1.04f)-0.98f;
  float ring=mixf(len2(bx,y)-1.02f,oct,0.55f);
  // furo em forma de fechadura (alongado para a lâmina)
  float hc=len2(bx+0.20f,y)-0.36f;
  static const float slot[4][2]={{-0.22f,0.13f},{0.46f,0.175f},{0.46f,-0.175f},{-0.22f,-0.13f}};
  float hs=sdPoly(slot,4,bx,y)-0.015f;
  float hole=std::min(hc,hs);
  // colar
  float collar=std::max(std::fabs(x-0.07f)-0.14f,std::fabs(y)-0.50f)-0.02f;
  float neck=std::max(std::fabs(x+0.1f)-0.18f,std::fabs(y)-0.40f);
  static const float blade[18][2]={{0.1f,0.30f},{0.45f,0.30f},{0.62f,0.10f},{0.80f,0.30f},{1.02f,0.30f},{1.17f,0.17f},{1.30f,0.17f},{1.47f,0.34f},
    {1.66f,0.06f},{1.80f,0.06f},{2.00f,0.30f},{2.20f,0.18f},{2.40f,0.30f},{2.72f,0.30f},{3.08f,-0.03f},{2.80f,-0.30f},{0.1f,-0.30f},{0.1f,-0.30f}};
  float bl=sdPoly(blade,17,x,y)-0.008f;
  float bow=std::max(std::min(ring,neck),-hole);
  float dbow=extrude(bow,p.z,th*1.25f,0.07f);
  float dcol=extrude(collar,p.z,th*1.55f,0.05f);
  float dbl=extrude(bl,p.z,th*0.8f,0.035f);
  // frisos da lâmina
  float g1=sdBox(V(x-1.55f,y+0.09f,std::fabs(p.z)-th*0.8f),V(1.35f,0.045f,0.05f),0.03f);
  float g2=sdBox(V(x-1.45f,y+0.215f,std::fabs(p.z)-th*0.8f),V(1.25f,0.016f,0.03f),0.012f);
  dbl=std::max(dbl,-std::min(g1,g2));
  // friso no arco
  float rim=std::fabs(len2(bx,y)-0.74f)-0.018f;
  float rimd=sdBox(V(0,0,std::fabs(p.z)-th*1.25f),V(10,10,0.028f),0.f);
  dbow=std::max(dbow,-std::max(rim,rimd));
  return std::min(std::min(dbow,dcol),dbl);
}
// chave virgem comum, pendurada (eixo -Y), escala ~ 1
static float blankKey(V p,int kind){
  float x=p.x,y=p.y;
  float bow; if(kind==0) bow=len2(x,y)-0.30f; else if(kind==1) bow=std::max(std::fabs(x)-0.30f,std::fabs(y)-0.25f)-0.04f; else { float ax=std::fabs(x),ay=std::fabs(y); bow=std::max(std::max(ax,ay),(ax+ay)*0.72f)-0.30f; }
  float hole=len2(x,y-0.13f)-0.075f;
  float collar=std::max(std::fabs(x)-0.15f,std::fabs(y+0.33f)-0.05f);
  static const float bl[5][2]={{-0.09f,-0.3f},{0.09f,-0.3f},{0.09f,-1.12f},{0.0f,-1.26f},{-0.09f,-1.16f}};
  float b=sdPoly(bl,5,x,y);
  float d2=std::max(std::min(std::min(bow,collar),b),-hole);
  float d=extrude(d2,p.z,0.045f,0.02f);
  float g=sdBox(V(x-0.01f,y+0.76f,std::fabs(p.z)-0.045f),V(0.022f,0.42f,0.022f),0.012f);
  return std::max(d,-g);
}

// ---------- cena ----------
struct Mat{ int type; V col; float rough; float brush; V axis; V emit; float tex; int texKind; };
static Mat metal(V c,float r,float brush=0,V axis=V(1,0,0)){ return Mat{0,c,r,brush,axis,V(0),0,0}; }
static Mat diel(V c,float r){ return Mat{1,c,r,0,V(1,0,0),V(0),0,0}; }
static Mat glow(V e){ return Mat{2,V(0),1,0,V(1,0,0),e,0,0}; }

struct M3{ V r0,r1,r2; };
static M3 rotXYZ(float rx,float ry,float rz){ // graus; aplica Z, depois Y, depois X
  float a=rx*0.0174533f,b=ry*0.0174533f,c=rz*0.0174533f; float ca=cosf(a),sa=sinf(a),cb=cosf(b),sb=sinf(b),cc=cosf(c),sc=sinf(c);
  M3 m; m.r0=V(cb*cc,-cb*sc,sb); m.r1=V(sa*sb*cc+ca*sc,-sa*sb*sc+ca*cc,-sa*cb); m.r2=V(-ca*sb*cc+sa*sc,ca*sb*sc+sa*cc,ca*cb); return m; }
static inline V toLocal(const M3&m,V p){ return V(m.r0.x*p.x+m.r1.x*p.y+m.r2.x*p.z, m.r0.y*p.x+m.r1.y*p.y+m.r2.y*p.z, m.r0.z*p.x+m.r1.z*p.y+m.r2.z*p.z); }
static inline V toWorld(const M3&m,V p){ return V(dot(m.r0,p),dot(m.r1,p),dot(m.r2,p)); }

struct Obj{ std::function<float(V)> f; M3 R; V pos; float s; float br; Mat mat; };
struct Box{ V n,u,v; float hu,hv; V col; };          // softbox no infinito
struct SphL{ V p; float r; V col; };                 // luz local
struct Scene{ vector<Obj> o; vector<Box> boxes; vector<SphL> sl; V amb0,amb1; V cam,look; float fov; float aperture; float focus; bool alpha; float expo; };

static Scene S;
static void add(std::function<float(V)> f,V pos,V rot,float s,float br,Mat m){ S.o.push_back(Obj{f,rotXYZ(rot.x,rot.y,rot.z),pos,s,br*s,m}); }
static void box(V dir,float hu,float hv,V col){ V n=norm(dir); V u=norm(cross(std::fabs(n.y)<0.95f?V(0,1,0):V(1,0,0),n)); V v=cross(n,u); S.boxes.push_back(Box{n,u,v,hu,hv,col}); }

static inline float objDist(const Obj&o,V p){ V q=toLocal(o.R,p-o.pos)/o.s; return o.f(q)*o.s; }
static inline float mapS(V p,int&id){ float best=1e9f; id=-1; int n=(int)S.o.size();
  for(int i=0;i<n;i++){ const Obj&o=S.o[i]; if(o.br>0){ V d=p-o.pos; float lim=best+o.br; if(lim<0) continue; float d2=dot(d,d); if(d2>lim*lim) continue;
        float db=std::sqrt(d2)-o.br; if(db>0.2f){ if(db<best){best=db;id=i;} continue; } }
    float d=objDist(o,p); if(d<best){best=d;id=i;} }
  return best; }
static bool march(V ro,V rd,float tmax,float&t,int&id){ t=0.001f; for(int i=0;i<260;i++){ V p=ro+rd*t; float d=mapS(p,id); if(d<0.00025f*std::max(1.f,t*0.4f)) return true; t+=d*0.92f; if(t>tmax) return false; } return false; }
static V normalAt(const Obj&o,V p){ const float e=0.0007f; V k1(1,-1,-1),k2(-1,-1,1),k3(-1,1,-1),k4(1,1,1);
  return norm(k1*objDist(o,p+k1*e)+k2*objDist(o,p+k2*e)+k3*objDist(o,p+k3*e)+k4*objDist(o,p+k4*e)); }

static inline float sm(float a,float b,float x){ float t=clampf((x-a)/(b-a),0,1); return t*t*(3-2*t); }
static V envBase(V d){ float t=clampf(d.y*0.5f+0.5f,0,1); return S.amb0*(1-t)+S.amb1*t; }
static V envLights(V d){ V c(0); for(auto&b:S.boxes){ float z=dot(d,b.n); if(z<=0.05f) continue; float a=dot(d,b.u)/z, e=dot(d,b.v)/z;
    float fa=1-sm(b.hu*0.7f,b.hu*1.3f,std::fabs(a)), fe=1-sm(b.hv*0.7f,b.hv*1.3f,std::fabs(e)); if(fa>0&&fe>0) c=c+b.col*(fa*fe*(0.8f+0.2f*(1-std::fabs(e)/(b.hv*1.3f)))); } return c; }

struct Rng{ uint64_t s; float f(){ s^=s<<13; s^=s>>7; s^=s<<17; return (float)((s>>11)&0xffffff)/16777216.f; } };
static void basis(V n,V&t,V&b){ float sg=std::copysign(1.f,n.z); float a=-1.f/(sg+n.z); float c=n.x*n.y*a; t=V(1+sg*n.x*n.x*a,sg*c,-sg*n.x); b=V(c,sg+n.y*n.y*a,-n.y); }
static V sampleGGX(V n,V wo,float alpha,Rng&r){ V t,b; basis(n,t,b); V v(dot(wo,t),dot(wo,b),dot(wo,n));
  V vh=norm(V(alpha*v.x,alpha*v.y,std::max(v.z,0.001f))); float lsq=vh.x*vh.x+vh.y*vh.y; V T1=lsq>0?V(-vh.y,vh.x,0)/std::sqrt(lsq):V(1,0,0); V T2=cross(vh,T1);
  float u1=r.f(),u2=r.f(); float rr=std::sqrt(u1), phi=6.28318f*u2; float t1=rr*cosf(phi), t2=rr*sinf(phi); float s=0.5f*(1+vh.z); t2=(1-s)*std::sqrt(std::max(0.f,1-t1*t1))+s*t2;
  V nh=T1*t1+T2*t2+vh*std::sqrt(std::max(0.f,1-t1*t1-t2*t2)); V h=norm(V(alpha*nh.x,alpha*nh.y,std::max(0.f,nh.z)));
  return norm(t*h.x+b*h.y+n*h.z); }

// textura de albedo para madeira / pegboard
static V albedoAt(const Obj&o,V p){ const Mat&m=o.mat; V c=m.col; if(!m.texKind) return c; V q=toLocal(o.R,p-o.pos)/o.s;
  if(m.texKind==1){ float g=vnoise(V(q.x*0.9f,q.y*14.f,q.z*14.f)); float g2=vnoise(V(q.x*3.f,q.y*55.f,q.z*55.f)); c=c*(0.62f+0.55f*g+0.25f*g2); }     // madeira
  if(m.texKind==2){ float g=vnoise(q*38.f); c=c*(0.9f+0.2f*g); }                                                                                            // pintura
  if(m.texKind==3){ float a=std::fmod(std::fabs(q.x*11.f),1.f)>0.5f, b=std::fmod(std::fabs(q.y*11.f),1.f)>0.5f; c=c*((a!=b)?1.25f:0.75f); }                 // carbono
  return c; }

struct PixOut{ V col; float a; V alb; V nrm; };
static PixOut trace(V ro,V rd,Rng&r){
  PixOut out{V(0),1,V(1),V(0)}; V thr(1), L(0); bool specPath=true;
  for(int depth=0;depth<5;depth++){
    float t; int id;
    if(!march(ro,rd,60.f,t,id)){
      if(depth==0){ if(S.alpha){ out.a=0; out.col=V(0); return out; } L=L+envBase(rd); }
      else { V e=envBase(rd); if(specPath) e=e+envLights(rd); L=L+thr*e; }
      break; }
    const Obj&o=S.o[id]; const Mat&m=o.mat; V p=ro+rd*t; V n=normalAt(o,p); V wo=rd*-1.f; if(dot(n,wo)<0) n=norm(n+wo*(-2.f*dot(n,wo)));
    if(m.type==2){ if(depth==0){out.alb=V(1);out.nrm=n;} if(depth==0||specPath) L=L+thr*m.emit; else L=L+thr*m.emit*0.5f; break; }
    float rough=m.rough;
    if(m.brush>0){ V q=toLocal(o.R,p-o.pos)/o.s; V ax=norm(m.axis); float along=dot(q,ax); V perp=q-ax*along;
      float s1=vnoise(V(along*0.9f,0,0)+perp*70.f), s2=vnoise(V(along*2.f,7,3)+perp*170.f);
      V t1=norm(cross(ax,std::fabs(ax.z)<0.9f?V(0,0,1):V(0,1,0))); V nl=toLocal(o.R,n); V tg=norm(cross(nl,ax)+V(1e-4f));
      n=norm(n+toWorld(o.R,tg)*((s1-0.5f)*0.22f+(s2-0.5f)*0.14f)*m.brush);
      rough=clampf(rough+(vnoise(q*3.1f)-0.5f)*0.04f+(s1-0.5f)*0.08f*m.brush,0.03f,1);
      (void)t1; }
    V alb=albedoAt(o,p);
    if(depth==0){ out.alb=(m.type==1)?alb:V(1); out.nrm=n; }
    float alpha=std::max(0.002f,rough*rough);
    V pOff=p+n*0.0015f;
    if(m.type==0){
      V h=sampleGGX(n,wo,alpha,r); V wi=h*(2*dot(wo,h))-wo; if(dot(wi,n)<=0) wi=norm(wi+n*(-2*dot(wi,n)));
      float ct=clampf(dot(wi,h),0,1); float f5=powf(1-ct,5); thr=thr*(alb+(V(1)-alb)*f5);
      ro=pOff; rd=wi; specPath=true;
    } else {
      float ct=clampf(dot(n,wo),0,1); float F=0.04f+0.96f*powf(1-ct,5);
      float ps=clampf(F*2.0f,0.08f,0.6f);
      if(r.f()<ps){ V h=sampleGGX(n,wo,alpha,r); V wi=h*(2*dot(wo,h))-wo; if(dot(wi,n)<=0) wi=n; thr=thr*(F/ps); ro=pOff; rd=wi; specPath=true; }
      else {
        thr=thr*alb*((1-F)/(1-ps));
        // iluminação direta
        for(auto&b:S.boxes){ float a=(r.f()*2-1)*b.hu, e=(r.f()*2-1)*b.hv; V d=b.n+b.u*a+b.v*e; float l2=dot(d,d); d=d/std::sqrt(l2); float nd=dot(n,d); if(nd<=0) continue;
          float omega=4*b.hu*b.hv/(l2*std::sqrt(l2)); float tt; int ii; if(!march(pOff,d,30.f,tt,ii)) L=L+thr*b.col*(nd*omega*0.3183f); }
        for(auto&s:S.sl){ V off; do{ off=V(r.f()*2-1,r.f()*2-1,r.f()*2-1);}while(dot(off,off)>1); V d=s.p+off*s.r-pOff; float dist=len(d); d=d/dist; float nd=dot(n,d); if(nd<=0) continue;
          float tt; int ii; bool hit=march(pOff,d,dist-s.r*1.05f,tt,ii); if(!hit||S.o[ii].mat.type==2) L=L+thr*s.col*(nd/(dist*dist+0.05f)); }
        float u1=r.f(),u2=r.f(); float rr=std::sqrt(u1),phi=6.28318f*u2; V tg,bt; basis(n,tg,bt);
        rd=norm(tg*(rr*cosf(phi))+bt*(rr*sinf(phi))+n*std::sqrt(1-u1)); ro=pOff; specPath=false;
      }
    }
    if(depth>=2){ float q=clampf(std::max(thr.x,std::max(thr.y,thr.z)),0.08f,0.95f); if(r.f()>q) break; thr=thr/q; }
  }
  float mx=std::max(L.x,std::max(L.y,L.z)); if(mx>9.f) L=L*(9.f/mx);
  out.col=L; return out;
}

#include "scenes.h"

int main(int argc,char**argv){
  if(argc<6){ fprintf(stderr,"uso: rt cena w h spp saida [args]\n"); return 1; }
  string name=argv[1]; int W=atoi(argv[2]),H=atoi(argv[3]),spp=atoi(argv[4]);
  vector<float> args; for(int i=6;i<argc;i++) args.push_back(atof(argv[i]));
  S.alpha=false; S.aperture=0; S.focus=0; S.fov=30; S.expo=1;
  if(!buildScene(name,args)){ fprintf(stderr,"cena desconhecida\n"); return 1; }
  vector<float> buf((size_t)W*H*10,0.f);
  V fw=norm(S.look-S.cam), rt_=norm(cross(fw,V(0,1,0))), up=cross(rt_,fw);
  float tanf_=tanf(S.fov*0.0087266f); float focus=S.focus>0?S.focus:len(S.look-S.cam);
  std::atomic<int> row(0);
  auto work=[&](){ for(;;){ int y=row++; if(y>=H) break; Rng r{0x9E3779B97F4A7C15ULL*(uint64_t)(y+7)+12345};
      for(int i=0;i<8;i++) r.f();
      for(int x=0;x<W;x++){ V c(0),al(0),nr(0); float a=0; int sq=(int)std::sqrt((float)spp);
        for(int s=0;s<spp;s++){ float jx=(s<sq*sq)?((s%sq)+r.f())/sq:r.f(), jy=(s<sq*sq)?((s/sq)+r.f())/sq:r.f();
          float px=((x+jx)/W*2-1)*tanf_*((float)W/H), py=(1-(y+jy)/H*2)*tanf_;
          V rd=norm(fw+rt_*px+up*py), ro=S.cam;
          if(S.aperture>0){ float ft=focus/dot(rd,fw); V fp=ro+rd*ft; float rr=std::sqrt(r.f())*S.aperture, ph=6.28318f*r.f(); ro=ro+rt_*(rr*cosf(ph))+up*(rr*sinf(ph)); rd=norm(fp-ro); }
          PixOut o=trace(ro,rd,r); c=c+o.col*S.expo; a+=o.a; al=al+o.alb; nr=nr+o.nrm; }
        float inv=1.f/spp; float*p=&buf[((size_t)y*W+x)*10];
        p[0]=c.x*inv;p[1]=c.y*inv;p[2]=c.z*inv;p[3]=a*inv;p[4]=al.x*inv;p[5]=al.y*inv;p[6]=al.z*inv;p[7]=nr.x*inv;p[8]=nr.y*inv;p[9]=nr.z*inv; } } };
  int nt=std::max(1u,std::thread::hardware_concurrency()); vector<std::thread> th; for(int i=0;i<nt;i++) th.emplace_back(work); for(auto&t:th) t.join();
  FILE*f=fopen(argv[5],"wb"); int hdr[2]={W,H}; fwrite(hdr,4,2,f); fwrite(buf.data(),4,buf.size(),f); fclose(f); return 0;
}
