// Cenas. Cores em espaço linear.
static const V STEEL(0.62f,0.63f,0.65f), CHROME(0.82f,0.83f,0.85f), BRASS(0.88f,0.62f,0.22f), AMBER(1.0f,0.55f,0.0f), GRAPH(0.045f,0.046f,0.05f), DSTEEL(0.20f,0.21f,0.23f);

static void studio(float k=1){
  S.amb0=V(0.012f,0.012f,0.013f)*k; S.amb1=V(0.10f,0.105f,0.115f)*k;
  box(V(-0.55f,0.75f,0.55f),0.55f,0.22f,V(3.4f,3.4f,3.5f)*k);      // principal, alto à esquerda
  box(V(1.0f,0.05f,0.15f),0.12f,0.9f,V(3.6f,1.9f,0.25f)*k);        // lateral âmbar
  box(V(-1.0f,-0.15f,0.2f),0.10f,0.8f,V(0.9f,1.0f,1.2f)*k);        // contraluz frio
  box(V(0.15f,0.1f,1.0f),0.9f,0.07f,V(1.3f,1.3f,1.35f)*k);         // faixa frontal
  box(V(0.0f,-1.0f,0.35f),0.8f,0.3f,V(0.35f,0.28f,0.18f)*k);       // rebatedor
}

static void keyRing(V pos,V rot,float R,float r,Mat m){ add([=](V p){ float a=sdTorusZ(p-V(0,0,0.025f),R,r); float b=sdTorusZ(p+V(0,0,0.025f),R*0.985f,r); return std::min(a,b); },pos,rot,1,R+r+0.1f,m); }

static void padlock(V pos,V rot,float s){
  // corpo
  add([](V p){ float d=sdBox(p,V(1.05f,0.92f,0.46f),0.20f); float g=sdBox(V(p.x,std::fabs(p.y)-0.60f,p.z),V(1.2f,0.022f,0.6f),0.01f); float shell=-(sdBox(p,V(1.02f,0.89f,0.43f),0.17f)); d=std::max(d,-std::max(g,shell));
      float hole=sdCylZ(p-V(0,-0.02f,0.46f),0.40f,0.07f,0.02f); return std::max(d,-hole); },pos,rot,s,1.7f,metal(V(0.16f,0.165f,0.18f),0.30f,0.8f,V(1,0,0)));
  M3 R=rotXYZ(rot.x,rot.y,rot.z);
  auto at=[&](V l){ return pos+toWorld(R,l)*s; };
  // anel âmbar e cilindro
  add([](V p){ return sdTorusZ(p,0.37f,0.032f); },at(V(0,-0.02f,0.445f)),rot,s,0.45f,metal(V(1.0f,0.60f,0.03f),0.22f));
  add([](V p){ float d=sdCylZ(p,0.31f,0.06f,0.025f); float slot=std::min(len2(p.x,p.y-0.07f)-0.075f,std::max(std::fabs(p.x)-0.035f-std::max(0.f,-p.y)*0.12f,std::fabs(p.y+0.07f)-0.13f));
      return std::max(d,-std::max(slot,-(p.z+0.0f))); },at(V(0,-0.02f,0.43f)),rot,s,0.45f,metal(BRASS,0.24f,0.5f,V(1,0,0)));
  // haste
  add([](V p){ float d; if(p.y>0) d=len2(len2(p.x,p.y)-0.62f,p.z)-0.17f; else d=len2(std::fabs(p.x)-0.62f,p.z)-0.17f; d=std::max(d,-(p.y+0.9f));
      return d; },at(V(0,1.45f,0)),rot,s,1.35f,metal(CHROME,0.12f,0.25f,V(0,1,0)));
  // parafusos
  for(int i=-1;i<=1;i+=2) add([](V p){ float d=sdCylZ(p,0.07f,0.03f,0.02f); float c=std::min(sdBox(p-V(0,0,0.03f),V(0.05f,0.011f,0.03f),0.004f),sdBox(p-V(0,0,0.03f),V(0.011f,0.05f,0.03f),0.004f)); return std::max(d,-c); },
      at(V(i*0.78f,-0.68f,0.45f)),rot,s,0.12f,metal(STEEL,0.2f));
}

static void carFob(V pos,V rot,float s,bool blade){
  M3 R=rotXYZ(rot.x,rot.y,rot.z); auto at=[&](V l){ return pos+toWorld(R,l)*s; };
  auto body2=[](V p){ float x=p.x,y=p.y; float t=clampf((x+1.1f)/2.2f,0,1); float hh=mixf(0.66f,0.84f,std::sin(t*3.14159f*0.8f)); return std::max(std::fabs(x)-1.12f+0.42f,std::fabs(y)-hh+0.42f)>0? len2(std::max(std::fabs(x)-0.70f,0.f),std::max(std::fabs(y)-hh+0.42f,0.f))-0.42f : std::max(std::fabs(x)-1.12f,std::fabs(y)-hh); };
  add([=](V p){ return extrude(body2(p),p.z,0.30f,0.17f); },pos,rot,s,1.55f,diel(V(0.012f,0.013f,0.015f),0.22f));
  add([=](V p){ return std::max(extrude(body2(p)-0.035f,p.z,0.065f,0.03f),-(body2(p)+0.1f)); },pos,rot,s,1.6f,metal(CHROME,0.14f,0.4f));
  // botões
  float bx[3]={-0.55f,0.05f,0.62f};
  for(int i=0;i<3;i++){ add([](V p){ return extrude(len2(std::max(std::fabs(p.x)-0.07f,0.f),std::max(std::fabs(p.y)-0.16f,0.f))-0.19f,p.z,0.055f,0.045f); },at(V(bx[i],0,0.29f)),rot,s,0.5f,diel(V(0.035f,0.036f,0.04f),0.5f)); }
  // ícones dos botões (cadeado fechado, aberto, porta-malas)
  for(int i=0;i<3;i++){ add([i](V p){ float d; if(i<2){ float bodyd=sdBox(p-V(0,-0.03f,0),V(0.07f,0.055f,0.012f),0.008f); float sh=std::max(sdTorusZ(p-V(i==1?0.05f:0.f,0.035f,0),0.045f,0.012f),-(p.y-0.035f)); d=std::min(bodyd,sh);} else { d=std::min(sdBox(p-V(0,-0.04f,0),V(0.09f,0.014f,0.012f),0.006f),std::min(sdBox(p-V(-0.075f,0.01f,0),V(0.014f,0.05f,0.012f),0.006f),sdBox(p-V(0.01f,0.05f,0),V(0.09f,0.014f,0.012f),0.006f))); } return d; },
      at(V(bx[i],0,0.352f)),rot,s,0.2f,metal(V(0.75f,0.76f,0.78f),0.3f)); }
  add([](V p){ return sdCylZ(p,0.055f,0.02f,0.012f); },at(V(-0.92f,0,0.29f)),rot,s,0.1f,glow(V(5.f,2.4f,0.1f)));
  // olhal
  add([](V p){ return sdTorusZ(p,0.22f,0.075f); },at(V(-1.28f,0,0)),rot,s,0.35f,metal(CHROME,0.18f));
  if(blade){
    add([](V p){ return sdCylZ(p,0.27f,0.24f,0.04f); },at(V(1.1f,0,0)),rot,s,0.45f,metal(DSTEEL,0.28f,0.6f));
    add([](V p){ static const float bl[6][2]={{0,0.19f},{1.75f,0.19f},{1.98f,0.04f},{1.98f,-0.06f},{1.8f,-0.19f},{0,-0.19f}}; float d=extrude(sdPoly(bl,6,p.x,p.y)-0.008f,p.z,0.075f,0.03f);
        float w=std::fabs(p.y-0.055f*std::sin(p.x*5.2f)*sm(0.15f,0.4f,p.x)*(1-sm(1.5f,1.8f,p.x)))-0.036f; float g=std::max(std::max(w,std::fabs(std::fabs(p.z)-0.075f)-0.032f),std::fabs(p.x-0.98f)-0.82f); return std::max(d,-g); },
        at(V(1.22f,0,0)),rot,s,2.1f,metal(CHROME,0.14f,0.6f,V(1,0,0)));
  }
}

static void door(V col,float z){
  add([](V p){ float d=sdBox(p,V(7,7,0.5f),0.02f); float panel=std::fabs(std::max(std::fabs(p.x+3.1f)-1.7f,std::fabs(p.y)-3.6f))-0.09f; float g=std::max(panel,-(p.z-0.42f)); return std::max(d,-g); },V(0,0,z-0.5f),V(0),1,0,Mat{1,col,0.34f,0,V(1,0,0),V(0),1,2});
}

static void cylinderLock(V pos,float s){
  add([](V p){ float d=sdCylZ(p,0.92f,0.09f,0.06f); float g=std::fabs(len2(p.x,p.y)-0.70f)-0.025f; d=std::max(d,-std::max(g,-(p.z-0.07f))); return d; },pos,V(0),s,1.0f,metal(STEEL,0.24f,0.7f,V(0,1,0)));
  add([](V p){ return sdCylZ(p,0.50f,0.19f,0.05f); },pos+V(0,0,0.05f)*s,V(0),s,0.6f,metal(BRASS,0.22f,0.35f));
  for(int i=-1;i<=1;i+=2) add([](V p){ float d=sdCylZ(p,0.07f,0.035f,0.025f); float c=sdBox(p-V(0,0,0.035f),V(0.05f,0.012f,0.03f),0.003f); return std::max(d,-c);} ,pos+V(0,i*0.80f,0.09f)*s,V(0,0,25),s,0.1f,metal(STEEL,0.2f));
}

static void leverHandle(V pos,float s,float dir){
  add([](V p){ return sdCylZ(p,0.52f,0.09f,0.05f); },pos,V(0),s,0.6f,metal(STEEL,0.22f,0.6f,V(0,1,0)));
  add([dir](V p){ float neck=sdCylZ(p-V(0,0,0.35f),0.19f,0.35f,0.03f); float bar=sdCapsule(p,V(0,0,0.68f),V(dir*1.9f,-0.02f,0.72f),0.17f); return smin(neck,bar,0.12f); },pos,V(0),s,2.3f,metal(STEEL,0.18f,0.7f,V(1,0,0)));
}

static bool buildScene(const string&name,const vector<float>&a){
  auto ar=[&](int i,float d){ return i<(int)a.size()?a[i]:d; };
  if(name=="key"||name=="keybrass"){
    studio(); S.alpha=true; S.cam=V(0,0,13.2f); S.look=V(0,0,0); S.fov=ar(3,24);
    Mat m= name=="key"? metal(V(0.74f,0.75f,0.77f),0.21f,0.75f,V(1,0,0)) : metal(V(0.95f,0.66f,0.20f),0.20f,0.65f,V(1,0,0));
    V rot(ar(1,-18),ar(0,-26),ar(2,0));
    add([](V p){ return brandKey(p,0.12f); },V(0,0,0),rot,1,3.0f,m);
    return true; }
  if(name=="padlock"){ studio(1.05f); S.alpha=true; S.cam=V(0,0.55f,10.5f); S.look=V(0,0.45f,0); S.fov=26; padlock(V(0,0,0),V(-8,-28,6),1); return true; }
  if(name=="carkey"){ studio(1.1f); S.alpha=true; S.cam=V(0,0,13); S.look=V(0,0,0); S.fov=25.5f; carFob(V(-0.55f,-0.35f,0),V(-24,-18,24),1,true); return true; }
  if(name=="bunch"){ // molho de chaves em argola
    studio(1.0f); S.alpha=true; S.cam=V(0,-0.5f,10); S.look=V(0,-0.55f,0); S.fov=27;
    keyRing(V(0,0.8f,0),V(8,18,0),0.72f,0.055f,metal(CHROME,0.12f));
    float ang[6]={-52,-31,-11,8,29,50}; float zz[6]={0.14f,-0.14f,0.2f,-0.05f,0.16f,-0.18f}; float sc[6]={1.45f,1.7f,1.55f,1.85f,1.5f,1.65f};
    for(int i=0;i<6;i++){ float an=ang[i]*0.01745f; V hang(std::sin(an)*0.72f,0.8f-std::cos(an)*0.72f,zz[i]); M3 R=rotXYZ(0,(i%2?22.f:-18.f),ang[i]);
      V c=hang-toWorld(R,V(0,0.13f,0))*sc[i]; int kind=i%3; Mat m= (i%3==1)?metal(BRASS,0.24f,0.6f,V(0,1,0)):((i%3==2)?metal(DSTEEL,0.3f,0.5f,V(0,1,0)):metal(CHROME,0.2f,0.6f,V(0,1,0)));
      add([kind](V p){ return blankKey(p,kind); },c,V(0,(i%2?22.f:-18.f),ang[i]),sc[i],1.4f,m); }
    return true; }
  if(name=="residential"){
    studio(0.75f); S.cam=V(5.2f,0.9f,7.6f); S.look=V(0.0f,-0.25f,0.5f); S.fov=31; S.aperture=0.08f; S.focus=8.7f;
    door(V(0.030f,0.036f,0.040f),0);
    cylinderLock(V(0.35f,-0.6f,0.04f),1.0f);
    leverHandle(V(0.35f,1.15f,0.05f),1.0f,-1);
    // chave inserida
    add([](V p){ return brandKey(p,0.11f); },V(0.35f,-0.6f,1.15f),V(0,90,0),0.62f,3.0f,metal(BRASS,0.2f,0.6f,V(1,0,0)));
    keyRing(V(0.35f,-1.08f,2.14f),V(0,78,0),0.38f,0.032f,metal(CHROME,0.14f));
    add([](V p){ return blankKey(p,0); },V(0.35f,-1.58f,2.14f),V(0,62,-6),1.05f,1.4f,metal(CHROME,0.2f,0.6f,V(0,1,0)));
    add([](V p){ return blankKey(p,1); },V(0.50f,-1.54f,1.98f),V(0,40,14),1.0f,1.4f,metal(DSTEEL,0.28f,0.5f,V(0,1,0)));
    S.sl.push_back(SphL{V(-3.5f,3.0f,3.5f),0.6f,V(26,22,18)}); S.sl.push_back(SphL{V(4.0f,-1.0f,2.0f),0.4f,V(14,7,1)});
    return true; }
  if(name=="night"){
    S.amb0=V(0.006f,0.007f,0.01f); S.amb1=V(0.035f,0.045f,0.07f);
    box(V(-0.9f,0.4f,0.5f),0.15f,0.8f,V(0.9f,1.2f,1.9f)); box(V(0.9f,0.3f,0.45f),0.12f,0.5f,V(5.0f,2.4f,0.25f)); box(V(0.1f,0.9f,0.6f),0.6f,0.1f,V(0.8f,0.8f,0.9f));
    S.cam=V(-3.0f,0.9f,8.4f); S.look=V(0.0f,0.1f,0.3f); S.fov=31; S.aperture=0.11f; S.focus=8.2f;
    door(V(0.016f,0.020f,0.028f),0);
    leverHandle(V(-0.55f,0.35f,0.05f),1.15f,1);
    cylinderLock(V(-0.55f,-1.35f,0.04f),0.82f);
    add([](V p){ return sdBox(p,V(0.06f,2.6f,0.06f),0.04f); },V(3.4f,1.2f,0.5f),V(0),1,0,glow(V(9,4.6f,0.5f)));
    S.sl.push_back(SphL{V(2.6f,1.4f,2.0f),0.3f,V(20,10,1.4f)}); S.sl.push_back(SphL{V(-4,3,4),0.8f,V(8,10,15)});
    return true; }
  if(name=="smartlock"){
    studio(0.55f); S.cam=V(-2.7f,0.4f,10.4f); S.look=V(0.25f,0.0f,0); S.fov=31; S.aperture=0.06f; S.focus=10.2f;
    add([](V p){ return sdBox(p,V(8,8,0.4f),0.02f); },V(0,0,-0.4f),V(0),1,0,Mat{1,V(0.10f,0.052f,0.026f),0.4f,0,V(1,0,0),V(0),1,0});
    S.o.back().mat.texKind=1; S.o.back().R=rotXYZ(0,0,90);
    // corpo
    add([](V p){ return sdBox(p,V(0.92f,2.35f,0.24f),0.2f); },V(0.1f,0.1f,0.24f),V(0),1,2.7f,metal(V(0.17f,0.175f,0.19f),0.34f,0.6f,V(0,1,0)));
    add([](V p){ return sdBox(p,V(0.76f,1.42f,0.05f),0.045f); },V(0.1f,0.84f,0.47f),V(0),1,1.7f,diel(V(0.004f,0.004f,0.005f),0.045f));
    for(int r=0;r<4;r++) for(int c=0;c<3;c++){ add([](V p){ return sdCylZ(p,0.058f,0.012f,0.006f); },V(0.1f+(c-1)*0.43f,1.62f-r*0.43f,0.525f),V(0),1,0.08f,glow(V(3.2f,3.2f,3.4f)));
        add([](V p){ return sdTorusZ(p,0.15f,0.006f); },V(0.1f+(c-1)*0.43f,1.62f-r*0.43f,0.522f),V(0),1,0.17f,glow(V(0.35f,0.35f,0.4f))); }
    add([](V p){ return sdBox(p,V(0.28f,0.022f,0.012f),0.01f); },V(0.1f,2.06f,0.525f),V(0),1,0.3f,glow(V(6,3,0.15f)));
    add([](V p){ return sdTorusZ(p,0.27f,0.025f); },V(0.1f,-0.1f,0.525f),V(0),1,0.31f,glow(V(5,2.5f,0.12f)));
    leverHandle(V(0.1f,-1.35f,0.50f),0.88f,1);
    S.sl.push_back(SphL{V(-4,3,3.5f),0.7f,V(30,25,20)}); S.sl.push_back(SphL{V(3.5f,-0.5f,1.6f),0.3f,V(10,5,0.7f)});
    return true; }
  if(name=="coded"){
    studio(0.85f); S.cam=V(0,5.6f,7.6f); S.look=V(0.15f,0,0.1f); S.fov=31; S.aperture=0.12f; S.focus=9.2f;
    add([](V p){ return p.y; },V(0,-0.42f,0),V(0),1,0,Mat{1,V(0.016f,0.017f,0.019f),0.28f,0,V(1,0,0),V(0),1,0}); S.o.back().mat.texKind=3;
    carFob(V(-0.55f,0,0.25f),V(-90,0,-18),1.05f,true);
    float R[3]={2.15f,2.85f,3.65f}; V E[3]={V(3.4f,1.7f,0.07f),V(1.6f,0.8f,0.03f),V(0.7f,0.35f,0.015f)};
    for(int i=0;i<3;i++){ float rr=R[i]; add([rr](V p){ float d=len2(len2(p.x,p.z)-rr,p.y)-0.018f; float ang=std::atan2(p.z,p.x); float seg=std::sin(ang*(9+rr*4)); return std::max(d,(-seg-0.55f)*0.12f); },V(-0.55f,-0.40f,0.25f),V(0),1,0,glow(E[i])); }
    S.sl.push_back(SphL{V(-4,4.5f,2),0.8f,V(34,32,30)});
    return true; }
  if(name=="commercial"){
    studio(0.7f); S.cam=V(-2.2f,0.0f,10.2f); S.look=V(0.1f,-0.45f,0.3f); S.fov=30; S.aperture=0.08f; S.focus=9.8f;
    // porta de enrolar
    add([](V p){ float y=std::fmod(p.y+50.f,0.62f)-0.31f; float d=p.z-0.13f*std::sqrt(std::max(0.f,1-(y/0.31f)*(y/0.31f))); return d*0.6f; },V(0,0,-0.35f),V(0),1,0,metal(V(0.25f,0.26f,0.28f),0.42f,0.7f,V(1,0,0)));
    add([](V p){ return sdBox(p,V(1.0f,0.55f,0.22f),0.12f); },V(0.1f,1.15f,0.05f),V(0),1,1.3f,metal(V(0.13f,0.135f,0.145f),0.32f,0.6f));
    cylinderLock(V(0.1f,1.15f,0.28f),0.52f);
    add([](V p){ return brandKey(p,0.11f); },V(0.1f,1.15f,0.95f),V(0,90,0),0.36f,3.0f,metal(CHROME,0.18f,0.6f));
    keyRing(V(0.1f,0.62f,1.55f),V(0,70,0),0.46f,0.036f,metal(CHROME,0.13f));
    float ang[5]={-30,-14,2,18,33};
    for(int i=0;i<5;i++){ M3 Rm=rotXYZ(0,(i%2?55.f:25.f),ang[i]); float s=1.3f+0.12f*(i%3); V hang(0.1f+std::sin(ang[i]*0.01745f)*0.4f,0.62f-std::cos(ang[i]*0.01745f)*0.46f,1.55f+(i-2)*0.09f);
      int kind=i%3; add([kind](V p){ return blankKey(p,kind); },hang-toWorld(Rm,V(0,0.13f,0))*s,V(0,(i%2?55.f:25.f),ang[i]),s,1.4f,(i%2)?metal(BRASS,0.24f,0.6f,V(0,1,0)):metal(CHROME,0.2f,0.6f,V(0,1,0))); }
    S.sl.push_back(SphL{V(-3,4,4),0.6f,V(36,30,22)}); S.sl.push_back(SphL{V(4,-2,2),0.4f,V(16,8,1)});
    return true; }
  if(name=="workshop"){
    S.amb0=V(0.018f,0.016f,0.015f); S.amb1=V(0.085f,0.085f,0.09f);
    box(V(-0.7f,0.5f,0.7f),0.5f,0.4f,V(1.5f,1.55f,1.7f)); box(V(0.9f,0.3f,0.5f),0.2f,0.6f,V(1.8f,1.0f,0.2f)); box(V(0,0.8f,0.8f),0.8f,0.15f,V(1.0f,0.95f,0.85f));
    S.cam=V(1.6f,2.0f,13.6f); S.look=V(0.0f,0.55f,0); S.fov=34; S.aperture=0.10f; S.focus=11.8f;
    // parede perfurada
    add([](V p){ float d=sdBox(p,V(10,6,0.15f),0.01f); float hx=std::fmod(p.x+50.f,0.42f)-0.21f, hy=std::fmod(p.y+50.f,0.42f)-0.21f; float h=std::max(len2(hx,hy)-0.035f,-(p.z-0.05f)); return std::max(d,-h); },V(0,2,-1.9f),V(0),1,0,diel(V(0.055f,0.058f,0.064f),0.5f));
    // fileiras de chaves
    for(int row=0;row<3;row++){ float y=4.5f-row*1.38f;
      add([](V p){ return sdCylX(p,0.035f,4.4f,0.015f); },V(-1.0f,y+0.22f,-1.52f),V(0),1,0,metal(STEEL,0.25f));
      for(int i=0;i<15;i++){ int h=(i*7+row*3)%11; float x=-5.1f+i*0.59f; int kind=(i+row*2)/4%3; float s=0.84f+0.05f*(h%3);
        Mat m= ((i+row*2)/5)%3==0? metal(BRASS,0.26f,0.5f,V(0,1,0)) : (((i+row*2)/5)%3==1? metal(CHROME,0.22f,0.5f,V(0,1,0)) : metal(DSTEEL,0.3f,0.4f,V(0,1,0)));
        add([kind](V p){ return blankKey(p,kind); },V(x,y,-1.47f+0.005f*h),V(0,(h-5)*3.f,(h-5)*0.8f),s,1.4f,m); } }
    // armário de gavetas à direita
    for(int r=0;r<5;r++) for(int c=0;c<3;c++){ V pos(4.55f+c*0.92f,0.55f+r*0.66f,-1.35f);
      add([](V p){ return sdBox(p,V(0.43f,0.30f,0.35f),0.03f); },pos,V(0),1,0.7f,metal(V(0.12f,0.125f,0.135f),0.4f,0.4f));
      add([](V p){ return sdBox(p,V(0.16f,0.035f,0.04f),0.02f); },pos+V(0,-0.08f,0.37f),V(0),1,0.2f,metal(CHROME,0.2f));
      add([](V p){ return sdBox(p,V(0.14f,0.06f,0.01f),0.006f); },pos+V(0,0.10f,0.355f),V(0),1,0.18f,diel(((r*3+c)%4==0)?V(0.8f,0.45f,0.0f):V(0.55f,0.55f,0.52f),0.5f)); }
    // bancada
    add([](V p){ return sdBox(p,V(10,0.22f,2.2f),0.05f); },V(0,-0.78f,0.1f),V(0),1,0,Mat{1,V(0.23f,0.12f,0.048f),0.38f,0,V(1,0,0),V(0),1,1});
    add([](V p){ return sdBox(p,V(10,1.2f,0.1f),0.02f); },V(0,-2.2f,2.0f),V(0),1,0,diel(V(0.02f,0.021f,0.024f),0.4f));
    // máquina copiadora (estilizada)
    V M(-1.5f,0,0.1f);
    add([](V p){ return sdBox(p,V(1.55f,0.30f,0.85f),0.12f); },M+V(0,-0.28f,0),V(0),1,1.9f,diel(V(0.75f,0.40f,0.0f),0.28f));
    add([](V p){ return sdBox(p,V(0.45f,0.75f,0.45f),0.14f); },M+V(-0.85f,0.70f,-0.2f),V(0),1,1.0f,diel(V(0.75f,0.40f,0.0f),0.28f));
    add([](V p){ return sdCylX(p,0.30f,0.50f,0.06f); },M+V(-0.30f,1.12f,-0.2f),V(0),1,0.7f,metal(DSTEEL,0.3f,0.6f,V(0,1,0)));
    add([](V p){ float ang=std::atan2(p.y,p.z); float d=sdCylX(p,0.56f+0.025f*std::sin(ang*44.f),0.07f,0.02f); return std::max(d*0.8f,-(len2(p.y,p.z)-0.09f)); },M+V(0.30f,1.12f,-0.2f),V(0),1,0.7f,metal(CHROME,0.2f,0.5f,V(0,1,0)));
    add([](V p){ return sdCylX(p,0.10f,0.30f,0.02f); },M+V(0.34f,1.12f,-0.2f),V(0),1,0.4f,metal(BRASS,0.25f));
    for(int k=0;k<2;k++){ float x=k?1.0f:0.15f;
      add([](V p){ return sdBox(p,V(0.22f,0.20f,0.24f),0.05f); },M+V(x,0.20f,0.35f),V(0),1,0.4f,metal(STEEL,0.3f,0.7f));
      add([](V p){ return sdBox(p,V(0.24f,0.06f,0.26f),0.03f); },M+V(x,0.47f,0.35f),V(0),1,0.4f,metal(DSTEEL,0.3f,0.7f));
      add([](V p){ return sdCylZ(p,0.14f,0.12f,0.04f); },M+V(x,0.20f,0.82f),V(0),1,0.25f,diel(V(0.012f,0.012f,0.013f),0.35f)); }
    add([](V p){ return blankKey(p,1); },M+V(0.62f,0.36f,0.45f),V(-90,0,90),1.0f,1.4f,metal(BRASS,0.22f,0.5f,V(0,1,0)));
    add([](V p){ return sdCylX(p,0.06f,1.1f,0.02f); },M+V(0.45f,0.05f,0.72f),V(0),1,1.2f,metal(CHROME,0.15f));
    // morsa/ferramentas na bancada
    auto driver=[&](V pos,float yaw,V hcol){ M3 R=rotXYZ(0,yaw,0);
      add([](V p){ float d=sdCylX(p,0.15f,0.48f,0.08f); float fl=len2(std::fabs(p.y)-0.15f,std::fabs(p.z)-0.0f)-0.035f; float fl2=len2(p.y,std::fabs(p.z)-0.15f)-0.035f; return std::max(d,-std::min(fl,fl2)); },pos,V(0,yaw,0),1,0.6f,diel(hcol,0.25f));
      add([](V p){ return sdCylX(p,0.055f,0.65f,0.01f); },pos+toWorld(R,V(1.05f,0,0)),V(0,yaw,0),1,0.75f,metal(CHROME,0.18f,0.5f)); };
    driver(V(1.3f,-0.40f,1.4f),18,V(0.80f,0.42f,0.0f)); driver(V(1.55f,-0.40f,0.8f),6,V(0.015f,0.015f,0.017f));
    add([](V p){ return sdTorusZ(p,0.42f,0.035f); },V(3.6f,-0.52f,1.3f),V(90,0,0),1,0.5f,metal(CHROME,0.13f));
    for(int i=0;i<4;i++){ float an=-60.f+i*34.f; M3 R=rotXYZ(0,an,0)  ; V off=toWorld(R,V(0,0,0.95f)); add([i](V p){ return blankKey(p,i%3); },V(3.6f,-0.52f,1.3f)+off*0.62f,V(-90,an,0),0.9f,1.4f,(i%2)?metal(BRASS,0.24f,0.5f,V(0,1,0)):metal(CHROME,0.22f,0.5f,V(0,1,0))); }
    padlock(V(3.1f,0.14f,-0.3f),V(0,-22,0),0.62f);
    // luminária
    S.sl.push_back(SphL{V(-0.6f,3.6f,1.6f),0.35f,V(26,19,10)});
    S.sl.push_back(SphL{V(4.2f,5.2f,0.8f),0.3f,V(16,11,5)});
    S.sl.push_back(SphL{V(-6.5f,3.0f,4.0f),0.8f,V(18,21,28)});
    return true; }
  if(name=="wall"){ // macro do quadro de chaves
    studio(0.6f); S.cam=V(-4.2f,0.3f,7.2f); S.look=V(0.1f,-0.1f,0); S.fov=31; S.aperture=0.17f; S.focus=8.0f;
    add([](V p){ return sdBox(p,V(12,8,0.15f),0.01f); },V(0,0,-0.45f),V(0),1,0,diel(V(0.022f,0.024f,0.028f),0.45f));
    for(int row=0;row<3;row++){ float y=2.15f-row*1.75f;
      add([](V p){ return sdCylX(p,0.04f,9.f,0.015f); },V(0,y+0.2f,-0.05f),V(0),1,0,metal(STEEL,0.25f));
      for(int i=0;i<18;i++){ int h=(i*5+row*7)%9; float x=-5.5f+i*0.66f+row*0.2f; int kind=(row+i/3)%3;
        Mat m=((i+row)%4==0)?metal(BRASS,0.22f,0.5f,V(0,1,0)):((i+row)%4==2?metal(DSTEEL,0.28f,0.5f,V(0,1,0)):metal(CHROME,0.19f,0.5f,V(0,1,0)));
        add([kind](V p){ return blankKey(p,kind); },V(x,y,0.01f*h),V(0,(h-4)*5.f,(h-4)*0.9f),1.15f,1.4f,m); } }
    S.sl.push_back(SphL{V(-1,3.5f,3),0.5f,V(30,24,15)});
    return true; }
  if(name=="flatlay"){ // vista superior: ferramentas organizadas
    studio(0.62f); S.cam=V(1.05f,12.4f,2.4f); S.look=V(1.05f,0,0.05f); S.fov=31; S.aperture=0.03f;
    add([](V p){ return p.y; },V(0,-0.5f,0),V(0),1,0,Mat{1,V(0.020f,0.021f,0.023f),0.55f,0,V(1,0,0),V(0),1,2});
    padlock(V(-2.25f,0.0f,-0.45f),V(-90,0,0),0.85f);
    add([](V p){ return brandKey(p,0.12f); },V(0.55f,-0.34f,-1.55f),V(-90,0,0),0.82f,3.0f,metal(BRASS,0.2f,0.65f));
    add([](V p){ return brandKey(p,0.12f); },V(0.85f,-0.34f,0.05f),V(-90,0,0),0.82f,3.0f,metal(CHROME,0.18f,0.65f));
    carFob(V(0.0f,-0.2f,1.65f),V(-90,0,0),0.82f,true);
    for(int i=0;i<5;i++) add([i](V p){ return blankKey(p,i%3); },V(3.05f+i*0.58f,-0.45f,-0.9f),V(-90,0,0),1.35f,1.4f,(i%2)?metal(BRASS,0.25f,0.5f,V(0,1,0)):metal(CHROME,0.22f,0.5f,V(0,1,0)));
    for(int i=0;i<3;i++){ float z=0.9f+i*0.52f; add([](V p){ return sdCylX(p,0.13f,0.48f,0.07f); },V(3.2f,-0.37f,z),V(0),1,0.6f,diel(i==1?V(0.8f,0.42f,0.0f):V(0.012f,0.012f,0.014f),0.28f)); add([](V p){ return sdCylX(p,0.05f,0.75f-0.0f,0.012f); },V(4.4f,-0.45f,z),V(0),1,0.8f,metal(CHROME,0.2f,0.5f)); }
    S.sl.push_back(SphL{V(-4,5,-3),0.7f,V(40,33,24)});
    return true; }
  return false;
}
