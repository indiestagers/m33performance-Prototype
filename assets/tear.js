var i={tilt:[30,24],tab:[.29,.4],curl:[22,15],dpr:1.5,flip:[[0,0],[.012,.1],[.045,.95],[.085,1.9],[.14,2.93]],path:[[[.16,.1],[.41,.45],[.68,1]],[[.16,.09],[.41,.36],[.68,.8]]],gone:.71,pinch:1,gather:.7,pleat:1,wet:1,crease:1,scratches:1,shade:1.2,grime:1,dull:.36,soil:[.62,0]},ue=i.dpr,A=o=>`#version 300 es
${o?"#define FULL":""}
precision highp float; precision highp int;
uniform vec2 uS,N,T; uniform vec4 uLens,uNose,uTab,uHead; uniform vec3 uPull; uniform vec2 uFlip; uniform float uRad,uFold,uPinch,uTabT,uR,uLive,uPx,uPleat;   // uPull: loose length at the tab, gather, lean
#ifdef FULL
uniform vec4 uClr[14]; uniform int uNc; uniform vec2 uPale;                  // every set of words on the screen; mud thins out over them
float hash(vec2 p); float vn(vec2 p);
float near(vec2 s,float w){ vec2 e=vec2(s.x*.80-s.y*.60,s.x*.60+s.y*.80); float k=0.,r=((vn(vec2(e.x*.013,e.y*.055)+6.)-.5)*3.4+(vn(s*.05+2.)-.5)*1.5+(vn(s*.17+9.)-.5)*.9)*w;      // edges torn along the way the mud flew, never a box
 for(int i=0;i<uNc;i++){ float d=length(max(max(uClr[i].xy-s,s-uClr[i].zw),0.)); k=max(k,smoothstep(i<2?w*1.7:w*.95,0.,d+r*smoothstep(0.,9.,d))); } return k; }
#else
float near(vec2 s,float w){ return smoothstep(w,0.,length(max(max(uHead.xy-s,s-uHead.zw),0.))); }
#endif
const vec3 LD=vec3(-.46,-.60,.655); const float TM=2.93;
float box(vec2 p,vec2 c,vec2 h,float r){vec2 q=abs(p-c)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float smax(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
float lens(vec2 p){float b=box(p,(uLens.xy+uLens.zw)*.5,(uLens.zw-uLens.xy)*.5,uRad);vec2 q=(p-uNose.xy)/uNose.zw;float e=(length(q)-1.)*min(uNose.z,uNose.w);return smax(b,-e,uRad*.55);}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float foldAt(float t){float q=t-uTabT;return uFold-uPinch*(sqrt(q*q+14400.)-120.)+uLive*((vn(vec2(t*.0052,3.))-.5)*46.+(vn(vec2(t*.016,8.))-.5)*11.);}
float curlR(float t){float q=abs(t-uTabT);return uR*(.72+.75*smoothstep(30.,620.,q)+.55*(vn(vec2(t*.0075,21.))-.5));}
float narrow(float u){u=clamp(u,0.,1.);return 1.-uPull.y*u*(1.6-.6*u);}
vec2 tabC(){return vec2(uTab.x+uTab.z*.30,uTab.y);} vec2 tabH(){return vec2(uTab.z*.62,uTab.w*.5);} vec2 hinge(){return vec2(uTab.x+uTab.z*.92,uTab.y);}
// how much loose film hangs over this point, soft; used for the shade it throws
float flapOver(vec2 p){ float tq=dot(p,T)-uTabT,f=foldAt(tq+uTabT),r=curlR(tq+uTabT),o=(dot(p,N)-f)/.93,u=o/uPull.x; if(o<0.||u>1.1)return 0.; float tt=tq/narrow(u); vec2 q=N*(f-o-r*TM)+T*(uTabT+tt); return smoothstep(14.,-22.,lens(q))*smoothstep(1.1,.95,u); }
`,Pe=o=>A(o)+"in vec2 a; out vec2 p0; void main(){p0=a*uS; gl_Position=vec4(a.x*2.-1.,1.-a.y*2.,0,1);}",Ae=o=>A(o)+`in vec2 p0; out vec4 o; uniform float uFoam,uLip,uUp,uCut;
float pores(vec2 q){float m=1.;vec2 i=floor(q);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 c=i+vec2(x,y);vec2 j=vec2(hash(c),hash(c+7.3));m=min(m,length(q-c-j)/(.45+.5*hash(c+3.1)));}return m;}
void main(){ vec2 p=p0; if(p.y+uUp>uCut)p.y+=uUp;      // the lower gasket rides up with the next section, under the film
 float d=lens(p); vec2 g=normalize(vec2(lens(p+vec2(1,0))-d,lens(p+vec2(0,1))-d)+1e-5); float aa=1./uPx;
 vec3 c; float a=1.; float lit=dot(-g,LD.xy);
 if(d<0.){ float s=.60*exp(d/7.)+(uRad<80.?.10:.24)*exp(d/30.); s*=.75+.55*max(dot(g,LD.xy),0.)/.75; a=clamp(s,0.,.85); c=vec3(.012,.016,.022); }
 else if(d<uLip){ float u=d/uLip; float sl=cos(u*3.14159); vec3 n=normalize(vec3(-g*sl*1.25,.62)); float df=max(dot(n,LD),0.); vec3 h=normalize(LD+vec3(0,0,1)); float sp=pow(max(dot(n,h),0.),26.);
   c=vec3(.030,.033,.038)+vec3(.085,.09,.10)*df+vec3(.42,.45,.5)*sp*(.8+.2*vn(p*.5)); c*=.45+.55*smoothstep(0.,.22,u)*smoothstep(1.,.86,u); }
 else if(d<uLip+uFoam){ float u=(d-uLip)/uFoam; float q=pores(p*.36)*.62+pores(p*.71+9.)*.38; float n=vn(p*.05);
   float rnd=sqrt(max(1.-pow(u*2.-1.,2.)*.92,0.)); c=vec3(.105,.112,.122)*(.30+1.0*smoothstep(.14,.74,q))*(.8+.4*n); c*=.30+.85*rnd; c*=1.+.75*lit*(u-.2); c*=smoothstep(0.,.18,u)*.75+.25; }
 else { float e=d-uLip-uFoam; float bev=exp(-e/3.5); c=mix(vec3(.030,.038,.050),vec3(.052,.064,.082),smoothstep(0.,1.,1.-p.y/uS.y)); c+=vec3(.20,.22,.26)*bev*max(lit,0.)*1.3; c*=1.-.5*exp(-e/1.5); c+=(vn(p*.9)-.5)*.006; }
 vec2 sp=p-vec2(uTab.x,uTab.y); float sr=uTab.z*.17, sd=length(sp)-sr;                       // the post the tab hooks over
 if(sd<6.&&d>0.){ c*=1.-.6*smoothstep(6.,0.,sd); if(sd<0.){ vec3 n=normalize(vec3(sp/sr*.9,.75)); float df=max(dot(n,LD),0.); c=vec3(.20,.22,.24)*(.25+df)+vec3(.8)*pow(max(dot(n,normalize(LD+vec3(0,0,1))),0.),30.); } }
 #ifdef FULL
 a=0.;
 #endif
 // shade thrown by the film and the tab as they lift
 if(uLive>0.){ p=p0; float t=dot(p,T),x=dot(p,N)-foldAt(t),r=curlR(t); float s=x>0.?.50*exp(-x/(r*3.)):.46*exp(x/(r*1.5)); s=max(s,.40*flapOver(p-vec2(13.,19.)*uR/22.)); s*=.62+.62*vn(p*.021+vec2(4.,9.))*.7+.30*vn(p*.07); s*=uLive;
  float ca=cos(uFlip.x),sa=sin(uFlip.x); vec2 hg=hinge(); if(uFlip.x<1.5){ vec2 q=p-hg-vec2(.5,.75)*uTab.z*.55*sa; float bx=box(q,vec2(-uTab.z*.62*ca,0.),vec2(uTab.z*.62*ca+.5,uTab.w*.5),6.)+((vn(p*.055+2.)-.5)*15.+(vn(p*.16)-.5)*6.)*min(1.,sa*3.); s=max(s,.55*smoothstep(4.+22.*sa,-10.*sa-2.,bx)*smoothstep(0.,.12,uFlip.x)); }
  s*=1.-.78*near(p,30.);
  c=mix(c,vec3(0.),s*(d<0.?1.-a:.75)); a=a+(1.-a)*(d<0.?s:0.); if(d<0.)c=vec3(.01,.013,.018); }
 o=vec4(c*a,a);
}`,fe=`
vec4 place(vec2 q,out float load){ float d=dot(q,N),t=dot(q,T),tt=t-uTabT,f=foldAt(t),s=f-d,r=curlR(t); load=0.;
 if(s<=0.) return vec4(q,exp(s/(r*3.))*uLive*r*.30,0.);
 float an=min(s/r,TM),over=max(s-r*TM,0.),u=over/uPull.x,g=uPull.y; load=clamp(u,0.,1.)*g;
 float w=smoothstep(0.,.30,u)*g*uPleat, pl=((vn(vec2(tt*.021+5.,over*.0016))-.5)*64.+(vn(vec2(tt*.052+1.,over*.003+9.))-.5)*30.)*w+(vn(vec2(tt*.012+over*.004,over*.011))-.5)*46.*w;
 vec2 b=T*(uTabT+tt*narrow(u))+N*(f-r*sin(an)+over*(.93-.05*g*u));
 return vec4(b,r*(1.-cos(an))+over*.17+pl*uR/22.,an); }
// the tab is stiff: one hinge, one lean, no bending
vec3 tabPose(vec2 q){ float l; vec2 h=hinge(); vec4 P=place(h,l); float a=q.x-h.x,b=q.y-h.y,ca=cos(uFlip.x),sa=sin(uFlip.x),cl=cos(uFlip.y),sl=sin(uFlip.y); vec2 v=vec2(a*ca,b); return vec3(P.xy+vec2(v.x*cl-v.y*sl,v.x*sl+v.y*cl),P.z-a*sa+1.5); }
vec4 proj(vec3 p){ vec2 c=uS*.5,v=c+(p.xy-c)*(1500./(1500.-p.z)); return vec4(v.x/uS.x*2.-1.,1.-v.y/uS.y*2.,0.,1.); }
`,Me=o=>A(o)+fe+`in vec2 a; out vec2 m,scr; out vec3 nr,tx,ty; out float th,ld; uniform vec4 uBox;
vec4 whole(vec2 q,out float l){ vec4 p=place(q,l); float k=1.-smoothstep(0.,uTab.w*.42,box(q,tabC(),tabH(),8.)); k*=uLive; if(k>0.){ p.xyz=mix(p.xyz,tabPose(q),k); p.w=mix(p.w,uFlip.x,k); } return p; }
void main(){ m=mix(uBox.xy,uBox.zw,a); float l; vec4 p=whole(m,ld); vec3 px=whole(m+vec2(2,0),l).xyz-p.xyz,py=whole(m+vec2(0,2),l).xyz-p.xyz; tx=px*.5; ty=py*.5; nr=cross(px,py); th=p.w; gl_Position=proj(p.xyz); scr=(gl_Position.xy*vec2(.5,-.5)+.5)*uS; }`,Ue=o=>A(o)+fe+`in vec2 a; out vec2 m; out vec3 nr; uniform float uThick;
void main(){ vec2 c=tabC(),h=tabH()+2.; m=c+(a*2.-1.)*h; vec3 p=tabPose(m),px=tabPose(m+vec2(2,0))-p,py=tabPose(m+vec2(0,2))-p; nr=normalize(cross(px,py)); gl_Position=proj(p-nr*uThick); }`,Ne=o=>A(o)+`in vec2 m; in vec3 nr; out vec4 o; uniform sampler2D uInk,uMud; uniform vec4 uUV; uniform float uThick,uGrime;
void main(){ float aa=1.2/uPx; float d=box(m,tabC(),tabH(),uTab.z*.20),hl=uTab.z*.185-length(m-uTab.xy); float s=max(d,hl); float cov=smoothstep(aa,-aa,s); if(cov<=0.)discard;
 vec3 n=normalize(nr); bool back=n.z<0.; if(back)n=-n; vec2 q=(m-tabC())/tabH();
 float rib=m.x*6.2832/(uTab.z*.083), inb=smoothstep(-5.,-9.,d)*smoothstep(-4.,-8.,hl);                // ribs stop short of the moulded border
 float bev=smoothstep(-5.,0.,s); vec2 gd=normalize(vec2(box(m+vec2(1,0),tabC(),tabH(),uTab.z*.20)-d,box(m+vec2(0,1),tabC(),tabH(),uTab.z*.20)-d)+1e-5); if(hl>d)gd=-normalize(m-uTab.xy);
 float flipX=back?-1.:1.; vec3 nt=normalize(n+vec3(sin(rib)*.34*inb*flipX*(back?.7:1.),0,0)+vec3(gd*bev*.8*vec2(flipX,1.),0));
 float df=max(dot(nt,LD),0.),sp=pow(max(dot(nt,normalize(LD+vec3(0,0,1))),0.),34.);
 vec4 ink=texture(uInk,vec2((m.x-uTab.x+uTab.z*.32)/(uTab.z*1.24),(m.y-uTab.y)/uTab.w+.5)); vec3 base=vec3(.64,.050,.040); if(!back)base=mix(base,vec3(.90,.91,.92),ink.a); else base=mix(base*.86,base*.60,ink.a*.0);
 vec3 c=base*(.50+.70*df)+vec3(1.,.93,.9)*sp*(.20+.10*inb); c*=.90+.16*vn(m*.9); c*=1.-.35*bev*(1.-df);
 vec4 mud=texture(uMud,(m-uUV.xy)*uUV.zw); if(!back){ float k=mud.a*.85; c=mix(c,mud.rgb*(.45+.7*df),k); }
 if(uThick>0.) c=vec3(.23,.020,.018)*(.6+.5*df);
 { // the tab has been through the same mud: packed between the ribs and along the border, smeared by a thumb, scuffed on the high spots
  vec2 z=m*84./uTab.z+(back?vec2(37.,11.):vec2(0.)); float big=vn(z*.045+3.)*.6+vn(z*.11+8.)*.4, fine=vn(z*.42)*.6+vn(z*.95+4.)*.4;
  float valley=smoothstep(.35,-.85,sin(rib+1.2))*inb, rim=smoothstep(-13.,-3.,s)*(.35+.65*vn(z*.09+15.)), thumb=smoothstep(.52,.78,vn(vec2(z.x*.035+z.y*.02,z.y*.075)+21.));
  float k=valley*smoothstep(.30,.62,big+.25*fine)*.85+rim*smoothstep(.36,.66,big*.6+fine*.5)*.80+thumb*(.28+.34*fine)+smoothstep(.74,.80,fine)*smoothstep(.42,.6,big)*.8;
  k=clamp(k,0.,.92)*uGrime; if(!back)k*=1.-.80*ink.a; vec3 soil=mix(vec3(.235,.160,.100),vec3(.52,.39,.265),fine*.8+.25*(big-.5))*(.40+.80*df);
  float sc=smoothstep(.80,.93,vn(vec2(z.x*.10+z.y*.16,z.y*.9-z.x*.55)))*smoothstep(.45,.7,vn(z*.06+30.)); c=mix(c,c*.62+vec3(.17,.10,.09)*df,sc*.75*uGrime); if(uThick>0.)k=min(k*1.3,.85); c=mix(c,soil,k); }
 o=vec4(c*cov,cov); }`,_e=o=>A(o)+`in vec2 m,scr; in vec3 nr,tx,ty; in float th,ld; out vec4 o; uniform sampler2D uMud,uRel; uniform vec4 uUV; uniform float uTop,uK,uDull,uSoil; uniform vec4 uTune;
float sky(vec3 r){ return smoothstep(.10,.34,-r.y)*smoothstep(.80,.50,-r.y)*smoothstep(-.75,-.35,r.x)*smoothstep(.42,.05,r.x); }   // one window, up and to the left
float scratch(vec2 p){ vec2 z=uLens.zw-uLens.xy,c=(uLens.xy+uLens.zw)*.5; float s=0.; for(int i=0;i<9;i++){ float f=float(i),e=f*2.39996+.6; vec2 k=c+z*vec2(cos(e),sin(e))*vec2(.40,.36)*(.86+.22*hash(vec2(f,2.))); float g=e*.5+hash(vec2(f,5.))*2.2; vec2 dr=vec2(cos(g),sin(g)),nn=vec2(-dr.y,dr.x); float R=150.+420.*hash(vec2(f,7.)),al=dot(p-k,dr),len=26.+74.*hash(vec2(f,9.)); float l=abs(length(p-k-nn*R)-R+(vn(vec2(al*.06,f))-.5)*3.); s+=smoothstep(1.05,.15,l)*smoothstep(len,len*.35,abs(al))*smoothstep(.25,.75,vn(vec2(al*.11+f*4.,f))); } return min(s,1.); }
#ifdef FULL
uniform sampler2D uWM,uWR; uniform vec4 uWr;                // the writing has its own patch, so it keeps its shape on every screen
vec2 wuv(vec2 uv){ return (uv/uUV.zw+uUV.xy-uWr.xy)*uWr.zw; }
vec3 REL(vec2 uv){ vec4 k=texture(uWR,wuv(uv)); return mix(texture(uRel,uv).rgb,k.rgb,k.a); }
float PEN(vec2 uv,float a){ vec2 w=wuv(uv); return texture(uWR,w).a*(1.-a); }                // where the finger went down to the glass
vec4 MUD(vec2 uv){ vec2 w=wuv(uv); return mix(texture(uMud,uv),texture(uWM,w),texture(uWR,w).a); }
#else
#define REL(q) texture(uRel,q).rgb
#define MUD(q) texture(uMud,q)
#endif
void main(){
 bool over=th>1.5708; if(over!=(uTop>.5)) discard;
 float d=lens(m)-uTab.z*.085; float aa=1.2/uPx; float cov=smoothstep(aa,-aa,d); if(cov<=0.) discard;
 vec3 n=normalize(nr); bool back=n.z<0.; if(back) n=-n; vec3 V=vec3(0,0,1); float tt=dot(m,T)-uTabT;
 vec2 uv=(m-uUV.xy)*uUV.zw; vec4 mud=MUD(uv); vec3 rel=REL(uv); vec2 g=(rel.rg*255.-127.5)/56.; float th0=rel.b;
 // creases run to the tab; they only open where the sheet is under load
 float cq=vn(vec2(tt*.050+2.,dot(m,N)*.0022)),c2=vn(vec2(tt*.112+7.,dot(m,N)*.0040)); float cr=(smoothstep(.055,.0,abs(cq-.5))*smoothstep(.35,.7,vn(vec2(tt*.02,dot(m,N)*.006)))+.6*smoothstep(.07,.0,abs(c2-.52))*smoothstep(.45,.75,vn(vec2(tt*.03+4.,dot(m,N)*.009))))*smoothstep(.03,.30,ld)*uTune.y;
 float sc=scratch(m)*uTune.z; vec3 nf=normalize(n+vec3((vn(m*.02)-.5)*.10+(cq-.5)*ld*.9,(vn(m*.02+40.)-.5)*.10+(c2-.5)*ld*.7,0.)); vec3 rf=reflect(-V,nf); float fr=.04+.96*pow(1.-max(nf.z,0.),4.); float bend=1.-n.z;
 float broke=smoothstep(.22,.70,vn(vec2(tt*.011+9.,2.)));                                                // the curl catches light in places, not all along
 float gl=sky(rf)*(.08+.95*smoothstep(.02,.35,bend)*(.25+.95*broke))+fr*.50; float hz=.030+.12*bend+.05*ld; float curl=smoothstep(.25,.9,th)*(1.-smoothstep(1.9,2.8,th)); gl+=curl*(.10+.50*broke)*smoothstep(.35,.8,vn(vec2(tt*.02,th*1.7)))+(back?.05+.10*smoothstep(.45,.8,cq):0.);
 vec3 col=vec3(.80,.85,.90)*hz+vec3(1.,1.,.98)*gl*.78+vec3(.95)*sc*(.09+.4*bend); float a=clamp(hz+gl*.78+sc*(.09+.4*bend),0.,1.);
 float tn=smoothstep(.9,1.5,th)*(1.-smoothstep(1.5,2.4,th)); float dk=tn*.34; col=col*(1.-dk); a=a+(1.-a)*dk; col+=vec3(1.)*cr*.34; a=min(1.,a+cr*.34); { float q=cr*.0; a+=q; }
 float rim=smoothstep(-2.2,-.6,d)*smoothstep(.6,-.4,d)*(.35+.65*vn(m*.013)); col+=rim*.26; a=min(1.,a+rim*.26);
 { float v=uDull*(1.-smoothstep(.0,1.1,th)); v*=1.-.85*near(scr,40.);
 #ifdef FULL
 v*=1.-PEN(uv,mud.a);
 v+=uDull*.30*near(scr,40.)*(1.-smoothstep(.0,1.1,th));                                            // a breath of haze left on the headline too, so no dark box shows around it
 v*=1.-.82*max(smoothstep(uPale.x+1.,uPale.x-1.,scr.y),smoothstep(uPale.y-1.,uPale.y+1.,scr.y));      // grey haze over the white header and contact bar only looks like blur
 #endif
 col+=(1.-a)*v*vec3(.062,.055,.047); a=a+(1.-a)*v; }       // the dirty side stays dull; the clean side gets the light
 // the loose film keeps a smeared coat of dried dirt, so it never reads as clean sheeting
 if(uSoil>0.){ float on=smoothstep(.7,1.9,th),b1=vn(m*.013+3.)*.55+vn(m*.037+11.)*.30+vn(m*.11)*.15,b2=vn(vec2(dot(m,N)*.012+tt*.004,tt*.075)+20.),b3=vn(m*.55)*.6+vn(m*.23+5.)*.4; float w=uSoil*on*clamp(smoothstep(.34,.62,b1)*(.45+.55*smoothstep(.3,.7,b2))+.16,0.,1.)*(.62+.6*b3); w*=1.-.86*near(scr,40.); w=clamp(w,0.,.9); vec3 dc=mix(vec3(.200,.152,.108),vec3(.36,.295,.225),b3*b1*1.5)*(.62+.6*max(dot(nf,LD),0.)); col=mix(col,dc+gl*.10,w); a=mix(a,1.,w); }
 // shade the clods throw on the film
 vec2 off=LD.xy*uUV.zw*uK; float h1=REL(uv+off*4.).b,h2=REL(uv+off*9.).b; float sh=clamp(max(h1*1.2-th0,0.)*.85+max(h2-th0,0.)*.5,0.,.5)*(back?.3:1.)*uTune.w; col*=1.-sh; a=a+(1.-a)*sh;
 // mud: matte where it has dried, wet in a few patches only
 vec3 bx=normalize(tx),by=normalize(ty); vec3 nm=normalize(n-(bx*g.x+by*g.y)*(back?.55:1.1)); if(nm.z<.05)nm.z=.05; nm=normalize(nm);
 float df=max(dot(nm,LD),0.); float wet=smoothstep(.16,.42,th0)*smoothstep(.56,.66,vn(m*.0135+3.)*.7+vn(m*.05)*.3)*uTune.x; vec3 H=normalize(LD+V); float nh=max(dot(nm,H),0.);
 vec3 alb=pow(mud.rgb,vec3(1.8)); alb*=mix(1.,.34,wet); vec3 rr=reflect(-V,nm);
 vec3 mc=alb*(.30+1.42*df)+alb*vec3(.7,.54,.38)*(1.-smoothstep(.0,.30,th0))*.16; mc+=vec3(.90,.95,1.)*(sky(rr)*(.006+.30*wet)+pow(nh,90.)*.62*wet+pow(nh,10.)*.035); mc*=1.-.42*clamp(REL(uv+off*3.).b-th0,0.,1.);
 if(back){ float gr=vn(m*.42)*.5+vn(m*.16+7.)*.5; mc=alb*(.34+1.0*df)*(.55+.9*gr)*mix(1.25,.72,smoothstep(.08,.45,th0)); mc+=vec3(.9,.95,1.)*(gl*.30+cr*.10); }       // seen through the film: pressed flat, grain and tide marks still show
 mc=pow(mc,vec3(1./2.05)); float ma=mud.a; { float clear=near(scr,26.); ma*=1.-(back?.86:.75)*clear; a=mix(a,a*.26,clear); col=mix(col,col*.5,clear); }   // words stay readable under the film
 col=mix(col,mc,ma); a=mix(a,1.,ma);
 if(!over&&uLive>0.){ float x=dot(m,N)-foldAt(dot(m,T)),r=curlR(dot(m,T)); float s=max(.46*exp(-max(x,0.)/(r*2.8)),.34*flapOver(m-vec2(12.,17.)*uR/22.))*uLive; col*=1.-s; a=a+(1.-a)*s*.0; }
 o=vec4(min(col,vec3(1.))*cov,a*cov);
}`,me=(o,p,z)=>{let c=o.createShader(p);if(o.shaderSource(c,z),o.compileShader(c),!o.getShaderParameter(c,o.COMPILE_STATUS))throw new Error(o.getShaderInfoLog(c));return c},W=(o,p,z)=>{let c=o.createProgram();if(o.attachShader(c,me(o,o.VERTEX_SHADER,p)),o.attachShader(c,me(o,o.FRAGMENT_SHADER,z)),o.bindAttribLocation(c,0,"a"),o.linkProgram(c),!o.getProgramParameter(c,o.LINK_STATUS))throw new Error(o.getProgramInfoLog(c));let d={};for(let e=0,F=o.getProgramParameter(c,o.ACTIVE_UNIFORMS);e<F;e++){let k=o.getActiveUniform(c,e).name;d[k]=o.getUniformLocation(c,k)}return{p:c,u:d}},qe=o=>new Promise((p,z)=>{let c=new Image;c.onload=()=>c.decode().then(()=>p(c),()=>p(c)),c.onerror=()=>z(new Error("missing "+o)),c.src=o}),G=async o=>{try{let p=await fetch(o);if(!p.ok)throw new Error("missing "+o);return await createImageBitmap(await p.blob(),{premultiplyAlpha:"none",colorSpaceConversion:"none"})}catch{return qe(o)}};async function Se(o,{base:p=new URL("./tear/",import.meta.url).href,version:z="",onLost:c,full:d=!1}={}){let e=o.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,powerPreference:"high-performance"});if(!e)throw new Error("no webgl2");let F={},k=(t,r)=>{let a=e.createTexture();e.bindTexture(e.TEXTURE_2D,a),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.NONE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,t),e.generateMipmap(e.TEXTURE_2D);for(let[u,l]of[[e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,u,l);return{t:a,w:t.width,h:t.height}},X=t=>F[t]??=Promise.all([G(`${p}mud-${t}.webp?v=${z}`),G(`${p}relief-${t}.webp?v=${z}`)]).then(([r,a])=>[k(r),k(a)]),_=document.createElement("canvas");_.width=160,_.height=256;{let t=_.getContext("2d");await document.fonts.load("800 50px Archivo").catch(()=>{}),t.translate(112,128),t.rotate(-Math.PI/2),t.fillStyle="#fff",t.font="800 50px Archivo, sans-serif",t.textAlign="center",t.textBaseline="middle",t.letterSpacing="5px",t.fillText("PULL",2,2)}let he=W(e,Pe(d),Ae(d)),M=W(e,Me(d),_e(d)),D=W(e,Ue(d),Ne(d)),ve=k(_),P=190,C=96,$=[],I=[];for(let t=0;t<=C;t++)for(let r=0;r<=P;r++)$.push(r/P,t/C);for(let t=0;t<C;t++)for(let r=0;r<P;r++){let a=t*(P+1)+r;I.push(a,a+1,a+P+1,a+1,a+P+2,a+P+1)}let Y=(t,r)=>{let a=e.createVertexArray();return e.bindVertexArray(a),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array(t),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),r&&(e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(r),e.STATIC_DRAW)),a},j=Y([0,0,1,0,0,1,1,1]),pe=Y($,I);e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),o.addEventListener("webglcontextlost",t=>{t.preventDefault(),c?.()});let de=d&&await Promise.all(["mud","rel"].map(t=>G(`${p}write-${t}.webp?v=${z}`).then(k))),n=null,U=null;function Q(){let t=o.getBoundingClientRect(),r=l=>[l.left-t.left-5,l.top-t.top-2,l.right-t.left+5,l.bottom-t.top+3];n.clr=[...document.querySelectorAll(".say [data-clear]"),...document.querySelectorAll(".hdr .logo,.hdr-tel,.menu-btn,.hdr .wrap>.btn,#nav,.bar .btn,.strip p:not(.nudge),.strip .btn")].filter(l=>l.checkVisibility({visibilityProperty:!0})).map(l=>l.getBoundingClientRect()).filter(l=>l.width>1&&l.top<t.bottom).slice(0,14).map(r);let a=document.querySelector(".bar"),u=a&&a.checkVisibility()?a.getBoundingClientRect().top-t.top:1e5;n.pale=[document.querySelector(".hdr").getBoundingClientRect().bottom-t.top,u]}async function J(){if(d)return be();let t=o.clientWidth,r=o.clientHeight,a=t<=900,u=Math.min(devicePixelRatio||1,ue);o.width=Math.round(t*u),o.height=Math.round(r*u);let l=getComputedStyle(o.parentElement),b=T=>parseFloat(l.getPropertyValue(T)),h=b("--gx"),x=b("--gt"),w=r-b("--gb"),N=t-h;n={w:t,h:r,px:u,small:a,lens:[h,x,N,w],rad:b("--gr"),nose:a?[t/2,w+24,100,85]:[t/2,w+62,190,126],lip:a?8:12,foam:a?22:30,tab:[h-(a?4:22),x+(w-x)*i.tab[+a],a?62:84,a?96:128]};{let T=o.getBoundingClientRect(),g=[...o.parentElement.querySelectorAll("[data-clear]")].map(v=>v.getBoundingClientRect()).filter(v=>v.width);n.head=g.length?[Math.min(...g.map(v=>v.left))-T.left-6,Math.min(...g.map(v=>v.top))-T.top-2,Math.max(...g.map(v=>v.right))-T.left+6,Math.max(...g.map(v=>v.bottom))-T.top+4]:[-99,-99,-98,-98],a&&(n.tab[1]=Math.max(n.tab[1],n.head[3]+n.tab[3]/2+10))}U=await X(a?"tall":"wide")}async function be(){let t=o.clientWidth,r=o.clientHeight,a=t<=900,u=Math.min(devicePixelRatio||1,ue,Math.sqrt(26e5/(t*r))),l=o.getBoundingClientRect();o.width=Math.round(t*u),o.height=Math.round(r*u);let b=a?62:84,h=a?96:128;n={w:t,h:r,px:u,small:a,lens:[-20,-20,t+20,r+20],rad:.01,nose:[t/2,r+900,10,10],lip:8,foam:22,tab:[b*.25,r*(a?.46:.34),b,h],head:[-99,-99,-98,-98]},Q();let x=document.querySelector(".nudge").getBoundingClientRect();n.pen=[x.left-l.left,x.top-l.top,1/x.width,1/x.height],a&&(n.tab[1]=Math.max(n.tab[1],Math.max(...n.clr.slice(0,2).map(w=>w[3]))+h/2+12)),U=await X(a?"ftall":"fwide")}let xe=(t,r,a)=>t+(r-t)*a,K=(t,r)=>{for(let a=1;a<r.length;a++)if(t<=r[a][0])return xe(r[a-1][1],r[a][1],(t-r[a-1][0])/(r[a][0]-r[a-1][0]));return r.at(-1)[1]};function Z(t,r,a=0){if(!U)return;let{w:u,h:l,px:b,tab:h}=n,[x,w,N,T]=n.lens,g=+n.small,v=i.tilt[g]*Math.PI/180,E=Math.cos(v),L=Math.sin(v),B=i.curl[g],Te=x*E+w*L,te=N*E+T*L,ge=te-Te,oe=h[0]+h[2]*.92,q=oe*E+h[1]*L,ye=x*E+h[1]*L,ae=u*E+l*L+B*2+40,ne=K(t,[[0,ye-60],[.09,q+6],...i.path[g].map(f=>[f[0],q+(te-q)*f[1]]),[i.gone,ae],[1,ae]]),Re=Math.min(1,t/.012),re=Math.max(ne-q-B*2.1,1),V=(f,R,s)=>(s=Math.min(1,Math.max(0,(s-f)/(R-f))),s*s*(3-2*s)),H=K(t,i.flip),ze=v*V(.4,2.8,H),Ee=i.pinch*(1-V(.12,.37,t)),Le=i.gather*V(10,ge*.42,re),O=f=>{let R=f.u,s=(se,...ie)=>R[se]&&e["uniform"+ie.length+"f"](R[se],...ie);return e.useProgram(f.p),s("uS",u,l),s("N",E,L),s("T",-L,E),s("uLens",x,w,N,T),s("uNose",...n.nose),s("uRad",Math.min(n.rad,(T-w)/2)),s("uTab",...h),s("uHead",...n.head),s("uFold",ne),s("uPinch",Ee),s("uPull",re,Le,0),s("uFlip",H,ze),s("uTabT",-oe*L+h[1]*E),s("uR",B),s("uLive",Re),s("uPleat",i.pleat),s("uPx",b),d&&(e.uniform4fv(R["uClr[0]"],n.clr.flat()),e.uniform1i(R.uNc,n.clr.length),s("uPale",...n.pale)),s},ke=r==="film";e.viewport(0,0,o.width,o.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT);let m=O(he);if(m("uFoam",n.foam),m("uLip",n.lip),m("uUp",a),m("uCut",ee()),e.bindVertexArray(j),ke||e.drawArrays(e.TRIANGLE_STRIP,0,4),t>=i.gone)return;m=O(M);let S=12,y=[Math.min(x-S,h[0]-h[2]*.4),w-S,N+S,T+S],ce=y[2]-y[0],le=y[3]-y[1];m("uBox",...y),m("uUV",y[0],y[1],1/ce,1/le),m("uK",n.small?.8:1),m("uTune",i.wet,i.crease,i.scratches,i.shade),m("uDull",i.dull),m("uSoil",i.soil[g]),n.box=y,[U[0].t,U[1].t,ve.t].forEach((f,R)=>{e.activeTexture(e.TEXTURE0+R),e.bindTexture(e.TEXTURE_2D,f)}),e.uniform1i(M.u.uMud,0),e.uniform1i(M.u.uRel,1),d&&(de.forEach((f,R)=>{e.activeTexture(e.TEXTURE3+R),e.bindTexture(e.TEXTURE_2D,f.t)}),e.uniform1i(M.u.uWM,3),e.uniform1i(M.u.uWR,4),m("uWr",...n.pen)),e.bindVertexArray(pe);for(let f of t>0?[0,1]:[0])m("uTop",f),e.drawElements(e.TRIANGLES,I.length,e.UNSIGNED_SHORT,0);m=O(D),m("uUV",y[0],y[1],1/ce,1/le),e.uniform1i(D.u.uInk,2),e.uniform1i(D.u.uMud,0),e.bindVertexArray(j);for(let f of[n.small?3:4,0])m("uGrime",i.grime),m("uThick",H>1.57?-f:f),e.drawArrays(e.TRIANGLE_STRIP,0,4)}await J();let ee=()=>Math.max(0,Math.min(n.lens[3]-Math.min(n.rad,(n.lens[3]-n.lens[1])/2),n.nose[1]-n.nose[3]-n.lip-14));function we(t){Z(1);let{w:r,h:a,px:u}=n,l=ee(),b=n.lens[3]+n.lip+n.foam*.75;return t.width=o.width,t.height=Math.round((b-l)*u),t.style.height=b-l+"px",t.getContext("2d").drawImage(o,0,-Math.round(l*u)),a-b}return{draw:Z,resize:J,words:Q,gasket:we,gone:i.gone,info:()=>n}}export{i as TUNE,Se as createTear};
