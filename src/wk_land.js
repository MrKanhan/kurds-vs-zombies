/* ---------- walking: the land itself. Heights come from the real map; places where people live are levelled, rivers and roads (wr_road.js) are cut in ---------- */
const WKUP=150;/* how much higher the hills are than on the map picture */
/* noise from FastNoise Lite: rolling ground, and sharp ridges high up */
const wkN1=(()=>{const n=new LIB_NOISE.F(71);n.SetNoiseType(LIB_NOISE.F.NoiseType.OpenSimplex2);n.SetFractalType(LIB_NOISE.F.FractalType.FBm);n.SetFractalOctaves(3);n.SetFrequency(.009);return n})();
const wkN2=(()=>{const n=new LIB_NOISE.F(72);n.SetNoiseType(LIB_NOISE.F.NoiseType.OpenSimplex2);n.SetFractalType(LIB_NOISE.F.FractalType.Ridged);n.SetFractalOctaves(4);n.SetFrequency(.0032);return n})();
/* the map heights are 60 units apart: a smooth curve through them, so no straight edges show */
function wkHmap(wx,wz){const u=Math.max(1,Math.min(HN-3,(wx/WKK-MX0)/MW*(HN-1))),v=Math.max(1,Math.min(HN-3,(wz/WKK-MX0)/MW*(HN-1))),i=u|0,j=v|0,f=u-i,g=v-j,f2=f*f,f3=f2*f,g2=g*g,g3=g2*g,a0=(1-3*f+3*f2-f3)/6,a1=(3*f3-6*f2+4)/6,a2=(-3*f3+3*f2+3*f+1)/6,a3=f3/6,H=HRAW;let o=(j-1)*HN+i-1;const r0=H[o]*a0+H[o+1]*a1+H[o+2]*a2+H[o+3]*a3;o+=HN;const r1=H[o]*a0+H[o+1]*a1+H[o+2]*a2+H[o+3]*a3;o+=HN;const r2_=H[o]*a0+H[o+1]*a1+H[o+2]*a2+H[o+3]*a3;o+=HN;const r3=H[o]*a0+H[o+1]*a1+H[o+2]*a2+H[o+3]*a3;
  return(r0*(1-3*g+3*g2-g3)+r1*(3*g3-6*g2+4)+r2_*(-3*g3+3*g2+3*g+1)+r3*g3)/6*WKUP}
/* wild height: before anything is levelled */
function wkWild(wx,wz){const h=wkHmap(wx,wz),k=sst(40,150,h);return h+wkN1.GetNoise(wx,wz)*(2.2+k*5)+(k>0?wkN2.GetNoise(wx,wz)*k*26:0)}
/* flat places: [x, z, flat inside, wild outside, height, is it a base]. Kept in squares of 256 units. Every phone gets the same land: nothing here may depend on who is looking */
let wkFlat=null;
/* the yard of a base. In a town it lies as high as the town, so the streets beside it stay open */
function wk_yard(x,z){const t=wkTownAt(x,z,0);t?wkFlatAdd(x,z,42,120,1,wkWild(t.x,t.z)):wkFlatAdd(x,z,42,120,1)}
function wkFlatAdd(x,z,a,b,p,h=wkWild(x,z)){const f=[x,z,a,b,h,p];/* a yard by the river stands above the water */if(p){const n=wa_at(x,z);for(let i=0;i<n;i++)if(wa_R[i].c.k=='r'&&wa_R[i].s<100)f[4]=Math.max(f[4],wa_R[i].l+.8)}for(let i=Math.floor((x-b)/256);i<=Math.floor((x+b)/256);i++)for(let j=Math.floor((z-b)/256);j<=Math.floor((z+b)/256);j++){const k=i*4096+j;wkFlat.get(k)?.push(f)||wkFlat.set(k,[f])}}
function wkFlats(){/* new bases that came while playing are only added; everything else starts again */
  if(ON&&wkFlat&&wkFlat.n<PINS.length){for(let i=wkFlat.n;i<PINS.length;i++){const p=PINS[i];wk_yard(p.x*WKK,p.y*WKK);wa_stale(p.x*WKK,p.y*WKK,420)}wkFlat.n=PINS.length;wa_profs.clear();return}
  wa_profs.clear();wkFlat=new Map();wkFlat.n=PINS.length;wkFlat.hx=ON?0:HOMEPIN.x;for(const t of wkTowns())wkFlatAdd(t.x,t.z,t.r*.9,t.r*1.7,0);wdFlats(wkFlatAdd);for(const p of PINS)wk_yard(p.x*WKK,p.y*WKK);/* alone, the own base is not on the list */if(!ON)wk_yard(wkHomeX(),wkHomeZ());wa_stale()}
/* towns first, then the bases around, the nearest one last: its yard is always level. wa_kb: 0 in a yard, 1 away from it */
let wa_kb=1;
function wa_dry(wx,wz){if(!wkFlat||wkFlat.n!=PINS.length||!ON&&wkFlat.hx!=HOMEPIN.x)wkFlats();let h=wkWild(wx,wz);wa_kb=1;const L=wkFlat.get(wkFk(wx,wz));if(L){let P=null;for(const f of L){const dx=wx-f[0],dz=wz-f[1],q=dx*dx+dz*dz;if(q>=f[3]*f[3])continue;const d=Math.sqrt(q);if(f[5])(P??=[]).push([d,f]);else h=lerp(f[4],h,sst(f[2],f[3],d))}if(P){if(P.length>1)P.sort((a,b)=>b[0]-a[0]);for(const[d,f]of P){h=lerp(f[4],h,sst(f[2],f[3],d));wa_kb=sst(44,60,d)}}}return h}
/* ---- roads and water in the land ----
   A road has its own height all along: the land under it, evened out over some 200 units, but never under a bridge's height over water. Made once for each road */
const wa_profs=new Map();
function wa_prof(c){let P=wa_profs.get(c.id);if(P)return P;const n=c.n,A=new Float64Array(n),W=new Float64Array(n).fill(-1e9);P=new Float32Array(n);wa_profs.set(c.id,P);let any=0;
  for(let i=0;i<n;i++){A[i]=wa_dry(c.x[i],c.z[i]);const m=wa_at(c.x[i],c.z[i]);for(let j=0;j<m;j++){const r=wa_R[j];if(r.c.k!='r')continue;if(r.s<5){W[i]=Math.max(W[i],r.l+1.75);any=1}if(r.s<60)A[i]=Math.max(A[i],r.l+.7)}}
  for(let p=0;p<2;p++){const S=new Float64Array(n+1);for(let i=0;i<n;i++)S[i+1]=S[i]+A[i];for(let i=0;i<n;i++){const k=Math.min(12,i,n-1-i);A[i]=(S[i+k+1]-S[i-k])/(2*k+1)}}
  if(any){for(let i=1;i<n;i++)W[i]=Math.max(W[i],W[i-1]-.7);for(let i=n-2;i>=0;i--)W[i]=Math.max(W[i],W[i+1]-.7);for(let i=0;i<n;i++)A[i]=Math.max(A[i],W[i])}
  /* where it leaves an older road it starts at that road's height */
  for(const e of[0,n-1]){const m=wa_at(c.x[e],c.z[e]);let o=null,oi=0,ot=0;for(let j=0;j<m;j++){const r=wa_R[j];if(r.c.id<c.id&&(r.c.k=='a'||r.c.k=='d')&&r.d<20&&!o){o=r.c;oi=r.i;ot=r.t}}if(!o)continue;const Q=wa_prof(o),D=lerp(Q[oi],Q[oi+1],ot)-A[e];for(let i=0;i<n;i++){const s=Math.abs(i-e)*8;if(s<160)A[i]+=D*(1-wa_ss(0,160,s))}}
  for(let i=0;i<n;i++)P[i]=A[i];return P}
/* what the last height found, for the picture: distance to the edge of water, of a road, of a stream bed */
let wa_sw=1e9,wa_sr=1e9,wa_sd=1e9;const wa_P=[];
function wkH(wx,wz){let h=wa_dry(wx,wz);wa_sw=wa_sr=wa_sd=1e9;let n=wa_at(wx,wz);if(!n)return h;const kb=wa_kb;let lv=0,lw=0;for(let i=0;i<n;i++){const r=wa_R[i];if(r.c.k!='r')continue;if(r.s<wa_sw)wa_sw=r.s;const q=1/(1+Math.max(0,r.s+8)**2);lv+=r.l*q;lw+=q}
  const s=wa_sw;if(s<150&&kb>0){const L=lv/lw;let q;if(s<=0)q=L-wa_deep(s);else{const H1=lerp(Math.max(h,L+.6),h,sst(24,120,s)),b=sst(0,Math.max(14,Math.min(150,Math.abs(H1-L)*2.9)),s);q=L+(H1-L)*b+.2*Math.min(s,2.5)*(1-b)}h=lerp(h,q,kb)}
  let a=0,b=0,k=0;for(let i=0;i<n;i++){const r=wa_R[i],t=r.c.k;if(t=='s'){if(r.d<r.w*2.2&&s>0){h-=(.5+r.w*.15)*(1-sst(r.w*.35,r.w*2.2,r.d))*Math.min(1,(r.i+r.t)/4)*sst(0,20,s)*kb;if(r.s<wa_sd)wa_sd=r.s}}}
  if(kb>0){const P_=wa_P;P_.length=0;for(let i=0;i<n;i++){const r=wa_R[i],t=r.c.k;if(t=='a'||t=='d')P_.push(r.c,r.i,r.t,r.d,r.w,r.s)}for(let i=0;i<P_.length;i+=6){if(P_[i+5]<wa_sr)wa_sr=P_[i+5];const Q=wa_prof(P_[i]),y=lerp(Q[P_[i+1]],Q[P_[i+1]+1],P_[i+2]),S=lerp(1.2,Math.max(6,Math.min(70,Math.abs(h-y)*2.2)),sst(2,16,s)),z=1-sst(P_[i+4]+.4,P_[i+4]+.4+S,P_[i+3]);if(z<=0)continue;const q=z*z/(1+P_[i+3]*P_[i+3]);a+=y*q;b+=q;if(z>k)k=z}
    /* the hill of the citadel is not cut by the road: it climbs to the gate */
    if(b>0){const q=WDP[0],d=(wx-q.x)**2+(wz-q.z)**2;h=lerp(h,a/b,k*kb*(d<4356?sst(46,66,Math.sqrt(d)):1))}}
  else wa_sr=1e9;if(kb<.5)wa_sw=wa_sd=1e9;return h}
/* ---- what the ground is made of ----
   Five close-up pictures drawn once by the graphics chip: 0 soil, 1 dry grass, 2 river stones, 3 rock, 4 asphalt. The fourth channel is how high each point stands, so the light finds the bumps */
const WA_NS=`float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545);}
/* soft noise that repeats every 4096 units, where the numbers of the land start again: k = waves in 4096 units */
float wn(vec2 p,float k){p*=k/4096.;vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=mod(i,k),b=mod(i+1.,k);return mix(mix(h2(a),h2(vec2(b.x,a.y)),f.x),mix(h2(vec2(a.x,b.y)),h2(b),f.x),f.y);}
`;
const wa_U={uWT:{value:null},uWm:{value:new T3.Vector3()},uT:uni.uT,uNight:uni.uNight};
function wa_tex(){if(wa_U.uWT.value)return;const S=LOWQ?256:512,N=5,D=new Uint8Array(S*S*4*N),rt=new T3.WebGLRenderTarget(S,S,{depthBuffer:false}),U={L:{value:0}},m=fsM(`varying vec2 vUv;uniform float L;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545);}vec2 hh(vec2 p){return vec2(h(p),h(p+17.3));}
float n(vec2 p,float k){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=mod(i,k),b=mod(i+1.,k);return mix(mix(h(a),h(vec2(b.x,a.y)),f.x),mix(h(vec2(a.x,b.y)),h(b),f.x),f.y);}
float fb(vec2 u,float k){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(u*k+float(i)*3.7,k);k*=2.;a*=.5;}return s;}
/* stones: x nearest, y second, zw the number of the stone */
vec4 vo(vec2 u,float k){vec2 p=u*k,i=floor(p),f=fract(p);vec4 r=vec4(9.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),c=mod(i+g,k),o=g+.1+.8*hh(c)-f;float d=length(o);if(d<r.x)r=vec4(d,r.x,c);else if(d<r.y)r.y=d;}return r;}
void main(){vec2 u=vUv;float H=0.;vec3 c=vec3(0.);float f=fb(u,7.),g=fb(u+.37,3.);
if(L<.5){float a=fb(u+.21,40.);H=f*.45+a*.3;c=mix(vec3(.41,.315,.22),vec3(.61,.50,.37),f*.8+g*.35-.12);c*=.72+.56*a;c*=.9+.2*n(u*190.,190.);
 for(int k=0;k<3;k++){float K=k==0?13.:k==1?27.:52.;vec4 b=vo(u+float(k)*.31,K);float r=h(b.zw+3.),R=.12+.3*h(b.zw+9.)*h(b.zw+5.);if(r<.5)continue;b.x*=.8+.4*n(u*K*3.+b.zw,K*3.);float q=1.-b.x*b.x/(R*R);c*=1.-.3*smoothstep(R*1.8,R,b.x);if(q>0.){H+=.34*sqrt(q)*R*(k==0?3.2:k==1?1.8:1.);c=mix(vec3(.47,.42,.35),vec3(.70,.65,.57),h(b.zw+1.))*(.6+.42*sqrt(q))*(.85+.3*n(u*90.,90.));}}}
else if(L<1.5){c=vec3(.33,.265,.165)*(.7+.6*f);H=.1*f;for(int k=0;k<8;k++){float K=13.+float(k)*3.,z=float(k)*7.7;vec2 p=u*K+z,i=floor(p),q=fract(p);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 G=vec2(x,y),d=mod(i+G,K)+z,o=q-G-hh(d);float a=h(d+2.)*6.283,s=sin(a),e=cos(a);o=vec2(o.x*e+o.y*s,-o.x*s+o.y*e);o.y+=o.x*o.x*(h(d+4.)-.5)*1.1;float l=.45+.5*h(d+6.),t=o.x/l,w=.05*(1.-t*t)*K/20.;if(abs(t)<1.&&abs(o.y)<w){float v=h(d+8.);vec3 b=v<.45?vec3(.74,.65,.42):v<.7?vec3(.84,.77,.57):v<.88?vec3(.56,.55,.31):vec3(.50,.39,.24);c=b*(.55+.07*float(k))*(1.-.35*abs(o.y)/w);H=.2+.09*float(k)+.08*(1.-abs(o.y)/w);}}}}
else if(L<2.5){c=vec3(.34,.29,.23)*(.6+.6*f);H=.08*f;for(int k=0;k<5;k++){float K=k==0?46.:k==1?33.:k==2?25.:k==3?19.:12.;vec4 b=vo(u+float(k)*.23,K);float r=h(b.zw+3.),R=.33+.22*h(b.zw+9.);if(r<(k==4?.55:.25))continue;b.x*=.75+.5*n(u*K*2.+b.zw,K*2.);float q=1.-b.x*b.x/(R*R);if(q>-.5&&q<=0.)c*=.72;if(q>0.){float t=h(b.zw+5.);H=.14*float(k)+.06+sqrt(q)*(.1+.05*float(k));c=mix(vec3(.45,.43,.40),vec3(.70,.655,.575),h(b.zw));c=mix(c,vec3(.50,.37,.30),step(.86,t));c*=(.52+.5*sqrt(q))*(.86+.28*n(u*120.,120.));}}}
else if(L<3.5){vec2 w=u+vec2(g-.5,f-.5)*.16;float s=fb(vec2(w.x,w.y),4.),k=fb(w+.6,11.),d=fb(u+.13,46.),r1=1.-abs(2.*fb(w*1.+.35,3.)-.97),r2=1.-abs(2.*fb(w+.75,7.)-.97),st=.5+.5*sin((w.y*5.+s*1.6)*6.2832);
 float cr=smoothstep(.95,1.,r1)*smoothstep(.45,.62,fb(u+.61,6.))*.8,c2=smoothstep(.95,1.,r2)*.6*smoothstep(.4,.6,fb(u+.11,9.));H=s*.42+k*.3+d*.16+st*.1-cr*.3-c2*.16;c=mix(vec3(.41,.365,.305),vec3(.69,.64,.56),clamp(s*.7+k*.45+st*.12-.2,0.,1.));c*=(1.-.5*cr)*(1.-.4*c2)*(.72+.52*d);c=mix(c,vec3(.55,.42,.29)*(.7+.5*d),smoothstep(.52,.7,fb(w+.9,5.))*.4);c=mix(c,vec3(.33,.33,.25),smoothstep(.6,.72,fb(u+.5,17.))*.45);}
else{vec4 a=vo(u,70.),b=vo(u+.2,120.);float q=smoothstep(.05,.4,a.y-a.x);c=vec3(.335,.33,.325)*(.75+.5*f);c=mix(c,mix(vec3(.30,.295,.29),vec3(.60,.585,.56),h(a.zw)*h(a.zw+4.)),q*.75);c*=.85+.3*h(b.zw);H=.4*q+.3*f;vec4 k=vo(u+vec2(f,g)*.13,4.);float r=smoothstep(.022,.0,k.y-k.x)*smoothstep(.42,.6,fb(u+.77,4.));c*=1.-.62*r;H-=.5*r;}
gl_FragColor=vec4(c,clamp(H,0.,1.));}`,U),b=new Uint8Array(S*S*4);
  for(let i=0;i<N;i++){U.L.value=i;pass(m,rt);R3.readRenderTargetPixels(rt,0,0,S,S,b);D.set(b,i*S*S*4)}R3.setRenderTarget(null);rt.dispose();m.dispose();
  const t=new T3.DataArrayTexture(D,S,S,N);t.format=T3.RGBAFormat;t.type=T3.UnsignedByteType;t.wrapS=t.wrapT=T3.RepeatWrapping;t.minFilter=T3.LinearMipmapLinearFilter;t.magFilter=T3.LinearFilter;t.generateMipmaps=true;t.anisotropy=LOWQ?2:8;t.colorSpace=T3.SRGBColorSpace;t.needsUpdate=true;wa_U.uWT.value=t}
/* bumps from the fourth channel of picture tl at place tq, tk high. The same few lines for land and roads */
const WA_BUMP=`#include <normal_fragment_maps>
#ifdef WA_HQ
{vec2 bx=dFdx(tq),by=dFdy(tq);float b0=texture(uWT,vec3(tq,tl)).a,b1=texture(uWT,vec3(tq+bx,tl)).a-b0,b2=texture(uWT,vec3(tq+by,tl)).a-b0;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 nb=abs(dt)*normal-sign(dt)*clamp(b1*r1+b2*r2,-abs(dt)*4.,abs(dt)*4.)*tk;if(dot(nb,nb)>0.)normal=normalize(nb);}
#endif
`;
/* far away the air is blue; at the edge of sight the land melts into the colour of the horizon */
const WA_FOG=`#ifdef USE_FOG
if(fogFar<1e5){float fl=smoothstep(fogNear,fogFar,vFogDepth),fe=1.-exp(-pow(vFogDepth/1050.,1.35));float ff=mix(max(fe,smoothstep(1700.,2500.,vFogDepth)),fl,uNight);vec3 fc=mix(fogColor*vec3(.72,.9,1.12),fogColor,mix(ff*ff,1.,uNight));gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,ff);}
#endif
`;
const WALAND=(()=>{const m=new T3.MeshStandardMaterial({roughness:.95,metalness:0});m.customProgramCacheKey=()=>'waland'+wl_v;if(!LOWQ)m.defines={...m.defines,WA_HQ:1};m.onBeforeCompile=s=>{Object.assign(s.uniforms,wa_U);
  /* every point also knows where it lies in the next bigger square, and slides there before that square takes over: nothing jumps, no cracks */
  s.vertexShader=`attribute vec4 an,ac,av;attribute float ad;uniform vec3 uWm;varying vec3 vP,vNo,vC;varying vec4 vA;float wk;\n`+s.vertexShader.replace('#include <beginnormal_vertex>',`{float z=exp2(floor(ac.a*12.75+.5));vec3 q=(modelMatrix*vec4(position,1.)).xyz;wk=clamp((max(abs(q.x-uWm.x),abs(q.z-uWm.y))/(z*2.*uWm.z)-.68)/.29,0.,1.);}
vec2 nn=mix(an.xy,an.zw,wk);vec3 objectNormal=vec3(nn.x,sqrt(max(.01,1.-dot(nn,nn))),nn.y);`).replace('#include <begin_vertex>','vec3 transformed=position;transformed.y+=ad*wk;vP=transformed;vNo=objectNormal;vC=ac.rgb*ac.rgb;vA=av;');
  s.fragmentShader=`precision highp sampler2DArray;uniform sampler2DArray uWT;uniform float uNight;varying vec3 vP,vNo,vC;varying vec4 vA;\n`+WA_NS+s.fragmentShader.replace('#include <color_fragment>',`
vec2 P=vP.xz,tq;float tl=0.,tk=0.,sR=.95,fw=max(fwidth(P.x),fwidth(P.y)),nr=smoothstep(.12,.012,fw);
float n0=wn(P,97.),n1=wn(P,410.),n2=wn(P,1733.),n3=wn(P,7001.),mx=n1*.45+n2*.33+n3*.22;
/* how much of each: rock on slopes, stones in beds, bare soil in patches and where people walk, grass on the rest */
float steep=1.-vNo.y,rk=smoothstep(.13,.27,steep+(mx-.5)*.16+smoothstep(95.,190.,vP.y)*.09),gv=smoothstep(.3,.62,vA.y+(mx-.5)*.5)*(1.-rk*.6);
float lush=clamp((vC.g-vC.r)*9.+.45,0.,1.),bare=smoothstep(.47,.66,n0*.34+n1*.3+n2*.22+n3*.14+steep*.7-lush*.1),wr=smoothstep(.25,.7,vA.w+(mx-.5)*.55);bare=max(bare*.85,wr);
vec2 q0=P*1365./4096.,q1=P*1460./4096.+P.yx*vec2(-437.,437.)/4096.,q2=P*1877./4096.;
vec3 G=texture(uWT,vec3(q1,1.)).rgb;G=mix(vec3(.245,.19,.095),G,.58);vec3 S=texture(uWT,vec3(q0,0.)).rgb;
#ifdef WA_HQ
G=mix(G,texture(uWT,vec3(P.yx*vec2(613.,-613.)/4096.,1.)).rgb,.38);S=mix(S,texture(uWT,vec3(P.yx*vec2(379.,-379.)/4096.+.3,0.)).rgb,.4);
#endif
float gl=dot(G,vec3(.3,.59,.11))*3.6;vec3 gc=vC*mix(vec3(gl),G*3.9,.45*(1.-lush))*(.8+.42*n0)*(.86+.28*n2);
vec3 sc=S*mix(vec3(1.02,.94,.84),vec3(1.12,.86,.66),smoothstep(.45,.8,wn(P+400.,61.)))*(.82+.3*n1);sc=mix(sc,vC*dot(S,vec3(1.2)),.22);
/* fields: strips with their own crop, ploughed one way or the other, with a bare edge between them */
float fd=0.;if(vA.x>.02){float ry=floor(P.y/51.2);vec2 f=vec2(P.x/64.+h2(vec2(ry,3.)),P.y/51.2),i=vec2(mod(floor(f.x),64.),ry),e=min(fract(f),1.-fract(f))*vec2(64.,51.2);float t=h2(i),ed=min(e.x,e.y)+(n2-.5)*1.6;fd=smoothstep(.35,.6,vA.x)*step(t,.86)*(1.-rk);
 float ln=(h2(i+9.)>.5?P.x:P.y)*1.25,fu=mix(.5,.5+.5*sin(ln*6.2832),smoothstep(.45,.12,fw)),ro=smoothstep(.2,.8,fu);
 vec3 a=t<.34?S*vec3(.74,.62,.5)*(.55+.75*ro):t<.62?mix(S*.95,vec3(.60,.47,.21)*gl,.35+.6*ro):t<.74?mix(S*.7,vec3(.15,.24,.05)*gl*1.3,.25+.7*ro):vec3(.42,.36,.17)*gl;a*=.84+.32*n1;gc=mix(gc,a,fd*smoothstep(.5,1.4,ed));bare=mix(bare,smoothstep(1.3,.5,ed)*.9,fd);}
vec3 c=mix(gc,sc,bare);float bs=max(bare,fd*.6);
vec3 gr=texture(uWT,vec3(q2,2.)).rgb*(.8+.35*n1)*vec3(1.02,.98,.92);c=mix(c,gr,gv);
if(rk>.01){vec3 R=texture(uWT,vec3(P*683./4096.+vP.y*.09,3.)).rgb;
#ifdef WA_HQ
vec3 w=pow(abs(vNo)*vec3(1.35,1.,1.35),vec3(6.));R=(R*w.y+texture(uWT,vec3(vP.zy/6.,3.)).rgb*w.x+texture(uWT,vec3(vP.xy/6.,3.)).rgb*w.z)/(w.x+w.y+w.z);{vec3 r2=(texture(uWT,vec3(P.yx*vec2(211.,-211.)/4096.,3.)).rgb*w.y+texture(uWT,vec3(vP.yz/23.,3.)).rgb*w.x+texture(uWT,vec3(vP.yx/23.,3.)).rgb*w.z)/(w.x+w.y+w.z);R=mix(R,r2,mix(.35,.72,smoothstep(.02,.16,fw)));}
#endif
R*=mix(vec3(1.05,.95,.82),vec3(.92,.93,.95),smoothstep(70.,170.,vP.y+n0*60.))*(.72+.5*wn(vec2(vP.y*9.+n0*40.,n1*30.+P.x*.02),4096.))*(.85+.3*n0);c=mix(c,R*1.12,rk);}
/* wet ground by the water is darker and shines a little; snow lies on high flat places */
c*=mix(1.,.5,vA.z);sR=mix(sR,.55,vA.z);float sn=smoothstep(188.,222.,vP.y+mx*30.-15.)*smoothstep(.6,.8,vNo.y);c=mix(c,vec3(.80,.84,.90),sn);
diffuseColor.rgb=c;
if(rk>.5){tl=3.;tq=abs(vNo.y)>.72?P*683./4096.+vP.y*.09:abs(vNo.x)>abs(vNo.z)?vP.zy/6.:vP.xy/6.;tk=.55*(rk*2.-1.);}else if(gv>.5){tl=2.;tq=q2;tk=.22*(gv*2.-1.);}else if(bs>.5){tl=0.;tq=q0;tk=.16*(bs*2.-1.);}else{tl=1.;tq=q1;tk=.075*(1.-bs*2.);}tk*=nr*(1.-sn);
`).replace('#include <roughnessmap_fragment>','float roughnessFactor=sR;').replace('#include <normal_fragment_maps>',WA_BUMP).replace('#include <fog_fragment>',WA_FOG);if(wl_v)wl_shade(s,m)};return m})();
/* ---- the ground you see: squares that get smaller the closer they are. Every square has the same number of points, and a skirt for the moments when a neighbour is not ready ---- */
const WKG=LOWQ?16:32,WKTOP=1024;let wkTree=new Map(),wa_job=null;
const wkGix=(()=>{let I;return()=>I??=(()=>{const n=WKG+3,ix=[];for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i,b=a+1,c=a+n,d=c+1;(i+j)%2?ix.push(a,c,b,b,c,d):ix.push(a,c,d,a,d,b)}return new T3.BufferAttribute(new Uint16Array(ix),1)})()})();
const wkLc=k=>new T3.Color(k),wkLC={dry:wkLc('#a8995f'),pale:wkLc('#b9a978'),olive:wkLc('#959054'),lush:wkLc('#848c50'),high:wkLc('#8b8558'),town:wkLc('#a3967a')};
/* how green the satellite picture is here, 0 to 1. Only for the colour */
const wa_gm=(x,z)=>{const u=Math.max(0,Math.min(WN-2,(x/WKK-MX0)/MW*WN-.5)),v=Math.max(0,Math.min(WN-2,(z/WKK-MX0)/MW*WN-.5)),i=u|0,j=v|0,f=u-i,g=v-j,o=j*WN+i;return((GMASK[o]*(1-f)+GMASK[o+1]*f)*(1-g)+(GMASK[o+WN]*(1-f)+GMASK[o+WN+1]*f)*g)/255};
/* a square is made a few rows at a time, so no frame waits for it */
function*wkTile(x0,z0,s){const n=WKG+3,e=s/WKG,m=n+4,H=new Float32Array(m*m),A=new Float32Array(m*m*3),bx=((x0%4096)+4096)%4096,bz=((z0%4096)+4096)%4096;
  for(let j=0;j<m;j++){for(let i=0;i<m;i++){const k=j*m+i;H[k]=wkH(x0+(i-3)*e,z0+(j-3)*e);A[k*3]=wa_sw;A[k*3+1]=wa_sr;A[k*3+2]=wa_sd}yield}
  const v=n*n,P=new Float32Array(v*3),N=new Int16Array(v*4),D=new Float32Array(v),C_=new Uint8Array(v*4),W=new Uint8Array(v*4),o=new T3.Color(),lg=Math.round(Math.log2(s)*20),big=s>=WKTOP,T_=wkTowns().filter(t=>Math.hypot(t.x-x0-s/2,t.z-z0-s/2)<t.r+340+s*.71);let lo=1e9,hi=-1e9;
  const nx=(k,d)=>H[k-d]-H[k+d],nz=(k,d)=>H[k-d*m]-H[k+d*m],par=(k,ii,jj,f)=>{const a=ii&1,b=jj&1;if(!a&&!b)return f(k);if(!b)return(f(k-1)+f(k+1))/2;if(!a)return(f(k-m)+f(k+m))/2;return((ii>>1)+(jj>>1))%2?(f(k+1-m)+f(k-1+m))/2:(f(k-1-m)+f(k+1+m))/2};
  for(let j=0;j<n;j++){for(let i=0;i<n;i++){const k=j*n+i,sk=i==0||j==0||i==n-1||j==n-1,ii=Math.max(1,Math.min(n-2,i))-1,jj=Math.max(1,Math.min(n-2,j))-1,q=(jj+3)*m+ii+3,h=H[q],wx=x0+ii*e,wz=z0+jj*e,X=nx(q,1),Z_=nz(q,1),l=1/Math.hypot(X,2*e,Z_),y=sk?h-e*.7-.3:h;
      P[k*3]=bx+ii*e;P[k*3+1]=y;P[k*3+2]=bz+jj*e;lo=Math.min(lo,y);hi=Math.max(hi,y);N[k*4]=X*l*32767;N[k*4+1]=Z_*l*32767;
      if(big){N[k*4+2]=N[k*4];N[k*4+3]=N[k*4+1]}else{D[k]=par(q,ii,jj,r=>H[r])-h;const a=par(q,ii,jj,r=>nx(r,2)),b=par(q,ii,jj,r=>nz(r,2)),u=1/Math.hypot(a,4*e,b);N[k*4+2]=a*u*32767;N[k*4+3]=b*u*32767}
      /* colours: dry straw on the plains, greener where the satellite sees green and in the valleys of the hills */
      const a=vn(wx*.011+3,wz*.011),b=vn(wx*.004+9,wz*.004),g=wa_gm(wx,wz),sw=A[q*3],sr=A[q*3+1],sd=A[q*3+2];o.copy(wkLC.dry).lerp(wkLC.pale,sst(.45,.85,b)*.8).lerp(wkLC.olive,sst(.4,.85,a)*.7).lerp(wkLC.lush,Math.min(1,sst(.1,.62,g+(a-.5)*.25)*.95+sst(60,4,sw)*.5+sst(26,5,sd)*.35)).lerp(wkLC.high,sst(80,150,h)*.6);
      let fi=0,wo=0;const ny=2*e*l;for(const t of T_){const d=Math.hypot(wx-t.x,wz-t.z),c=1-sst(t.r*.7,t.r*1.12,d);if(c>0){o.lerp(wkLC.town,c*.6);wo=Math.max(wo,c*(.35+.45*a))}fi=Math.max(fi,sst(t.r*.95,t.r*1.15,d)*(1-sst(t.r+120,t.r+330,d+(b-.5)*160)))}
      fi*=sst(.955,.985,ny)*sst(4,14,sr)*sst(8,22,sw)*sst(3,9,sd);wo=Math.max(wo,sst(4.5,.4,sr)*.85);
      C_[k*4]=Math.sqrt(o.r)*255;C_[k*4+1]=Math.sqrt(o.g)*255;C_[k*4+2]=Math.sqrt(o.b)*255;C_[k*4+3]=lg;W[k*4]=fi*255;W[k*4+1]=Math.max(sst(3.5,-1.5,sw),sst(2.5,-2,sd)*.95)*255;W[k*4+2]=sst(2.2,-.4,sw)*255;W[k*4+3]=wo*255}if(j%4==3)yield}
  const g=new T3.BufferGeometry(),B=(k,a,c,f)=>g.setAttribute(k,new T3.BufferAttribute(a,c,f));B('position',P,3);B('an',N,4,true);B('ad',D,1);B('ac',C_,4,true);B('av',W,4,true);g.setIndex(wkGix());g.boundingSphere=new T3.Sphere(V(bx+s/2,(lo+hi)/2,bz+s/2),Math.hypot(s*.71,(hi-lo)/2+e));
  const o3=new T3.Mesh(g,WALAND);o3.receiveShadow=s<=64;o3.wx=x0-bx;o3.wz=z0-bz;o3.b=[x0,z0,s];return o3}
const wkPut=o=>{o.position.set(o.wx-WK.ox,-WK.oy,o.wz-WK.oz);o.updateMatrixWorld()};
/* the land changed near this place (a new base): the squares there are made again, and the old ones stay until then */
function wa_stale(x,z,r){for(const o of wkTree.values())if(r==null||x+r>o.b[0]&&x-r<o.b[0]+o.b[2]&&z+r>o.b[1]&&z-r<o.b[1]+o.b[2])o.old=1;wa_job=null}
const wa_drop=(k,o)=>{scn.remove(o);o.geometry.dispose();wkTree.delete(k)};
/* walk down the tree of squares: a square is cut in four when you are near it. The big one stays until its four parts are ready; they are made a little before they are needed */
function wkGroundTick(ms=LOWQ?2.5:3){const px=wkX(WK.me.x),pz=wkZ(WK.me.z),t0=performance.now(),use=new Set(),need=[],show=[];
  const get=(x,z,s)=>{const k=s+'|'+x+'|'+z,o=wkTree.get(k);if(!o||o.old)need.push([k,x,z,s]);if(o)use.add(o);return o},four=(x,z,h)=>[[x,z],[x+h,z],[x,z+h],[x+h,z+h]];
  const go=(x,z,s)=>{const o=get(x,z,s),d=Math.max(Math.abs(px-x-s/2),Math.abs(pz-z-s/2))-s/2;if(s>32&&d<s*WKQ.lod){const n0=show.length;let ok=1;for(const[a,b]of four(x,z,s/2))if(!go(a,b,s/2))ok=0;if(ok)return 1;show.length=n0}else if(s>32&&d<s*WKQ.lod*1.2)for(const[a,b]of four(x,z,s/2))get(a,b,s/2);if(!o)return 0;show.push(o);return 1};
  const I=Math.floor(px/WKTOP),J=Math.floor(pz/WKTOP),R=LOWQ?2:3,L=[];for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++)L.push([a*a+b*b,I+a,J+b]);L.sort((a,b)=>a[0]-b[0]);for(const[,i,j]of L)go(i*WKTOP,j*WKTOP,WKTOP);
  for(const o of wkTree.values())o.visible=false;for(const o of show)o.visible=true;
  if(wa_job&&!need.some(q=>q[0]==wa_job.k))wa_job=null;
  while(need.length||wa_job){if(!wa_job){const q=need.shift();wa_job={k:q[0],g:wkTile(q[1],q[2],q[3])}}let r;do r=wa_job.g.next();while(!r.done&&performance.now()-t0<ms);if(!r.done)return 1;const k=wa_job.k,o=r.value,p=wkTree.get(k);if(p){o.visible=p.visible;wa_drop(k,p)}else o.visible=false;wkPut(o);scn.add(o);wkTree.set(k,o);use.add(o);wa_job=null;const i=need.findIndex(q=>q[0]==k);if(i>=0)need.splice(i,1);if(performance.now()-t0>ms)return 1}
  if(wkTree.size>(LOWQ?260:460))for(const[k,o]of wkTree)if(!use.has(o))wa_drop(k,o);return 0}
wkMod({name:'land',start(){wa_tex();for(let i=0;i<12&&wkGroundTick(60);i++);WK.gt=0;if(!WK.yard){land3(0);const y=lands[0].children[1];WK.yard=new T3.Mesh(y.geometry,y.material);WK.yard.position.copy(y.position);WK.yard.receiveShadow=true}scn.add(WK.yard);WK.yard.visible=!!WK.home},
  stop(){for(const[k,o]of wkTree)wa_drop(k,o);wa_job=null;scn.remove(WK.yard)},shift(){for(const o of wkTree.values())wkPut(o);WK.yard.visible=!!WK.home},
  tick(dt){if((WK.gt-=dt)<0)WK.gt=wkGroundTick()?0:.15},draw(dt,n){wa_U.uWm.value.set(WK.me.x,WK.me.z,WKQ.lod);}});
