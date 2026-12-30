/* ---------- walking: roads, bridges, water and what stands beside a road: poles, signs, kerb stones, wrecked cars. Where they run is in wr_road.js ---------- */
const WA_PC=32,WA_FAR=LOWQ?420:900;/* a road is drawn in pieces of 32 steps, as far as this */
/* things that lie on the land are drawn a little nearer to the eye than they are, so the coarse land far away does not cover them */
const WA_PULL='#include <project_vertex>\n{float pk=1.-min(.03,.0025+.00006*length(mvPosition.xyz));gl_Position=projectionMatrix*vec4(mvPosition.xyz*pk,1.);}';
const WAROAD=(()=>{const m=new T3.MeshStandardMaterial({roughness:.9});m.customProgramCacheKey=()=>'waroad'+wl_v;if(!LOWQ)m.defines={...m.defines,WA_HQ:1};m.onBeforeCompile=s=>{Object.assign(s.uniforms,wa_U);
  /* rd = across (units from the middle), along, half width, 0 dirt 1 asphalt 2 bridge; mk = how strong the paint is */
  s.vertexShader='attribute vec4 rd;attribute float mk;varying vec4 vR;varying vec3 vP;varying float vK;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;vP=position;vR=rd;vK=mk;').replace('#include <project_vertex>',WA_PULL);
  s.fragmentShader=`precision highp sampler2DArray;uniform sampler2DArray uWT;uniform float uNight;varying vec4 vR;varying vec3 vP;varying float vK;\n`+WA_NS+s.fragmentShader.replace('#include <color_fragment>',`
vec2 P=vP.xz,tq=P*1365./4096.;float tl=0.,tk=0.,sR=.93,fw=max(fwidth(P.x),fwidth(P.y)),nr=smoothstep(.1,.01,fw),x=vR.x,y=vR.y,ax=abs(x),hw=vR.z,n1=wn(P,410.),n2=wn(P,1733.),n3=wn(P,7001.),aa=fwidth(x)+.02;
vec3 S=texture(uWT,vec3(tq,0.)).rgb,c;
if(vR.w>.5){tq=P*1024./4096.;vec3 A=texture(uWT,vec3(tq,4.)).rgb;float br=step(1.5,vR.w),e=hw-.1-(n1*.5+n2*.7+n3*.5-.55)*.75*(1.-br)-ax;
 /* asphalt greyed by the sun, darker where wheels roll, patched here and there */
 float wh=smoothstep(.75,.1,abs(ax-hw*.5));c=A*vec3(1.02,1.,.96)*(.82+.36*n1)*(1.-.16*wh*(.5+n2));
 vec2 pt=vec2(floor(y/7.),step(0.,x)),pf=vec2(fract(y/7.)*7.,ax);float ph=h2(pt);if(ph>.8){vec2 q=min(pf-vec2(.8,.5),vec2(3.+ph*2.,2.4)-pf);c*=mix(1.,.66,smoothstep(0.,.08,min(q.x,q.y)));}
 /* holes worn through to the gravel */
 float ho=smoothstep(.735,.79,n1*.55+n2*.35+n3*.1+(1.-br)*.0);c=mix(c,S*.72,ho);
 /* paint: a broken line in the middle, a line at each side, both half gone */
 float gone=smoothstep(.3,.62,n2*.55+n3*.45),da=smoothstep(.0,.06,fract(y/6.)-.02)*smoothstep(.52,.46,fract(y/6.));
 float l=smoothstep(.075+aa,.075,ax)*da+smoothstep(.06+aa,.06,abs(ax-hw+.42))*.75;l*=vK*(1.-gone*.8)*(1.-ho)*min(1.,.16/aa+.25);c=mix(c,vec3(.62,.60,.53),clamp(l,0.,1.)*.85);
 float du=smoothstep(.55,.0,e+n2*.3)*.75+smoothstep(.45,.75,n1*.6+wn(P,97.)*.4)*.22;c=mix(c,S*vec3(1.05,.95,.82),du*(1.-br*.5));
 if(e<0.){if(e<-.75-n3*.4+n2*.3)discard;c=S*vec3(.86,.8,.72);tl=0.;tk=.14;tq=P*1365./4096.;}else{tl=4.;tk=.05;}}
else{float e=hw+.55-(n1*.7+n2*.8)*.9-ax,ru=smoothstep(.42,.12,abs(ax-.82-(n1-.5)*.3)),mi=smoothstep(.42,.05,ax)*smoothstep(.35,.6,n2);if(e<0.)discard;
 c=S*vec3(1.08,.97,.83)*(.85+.3*n1);c*=1.-.24*ru;c=mix(c,vec3(.36,.33,.16)*(.7+.6*n3),mi*.65);if(e<.35&&n3*.35>e)discard;tk=.15;}
tk*=nr;diffuseColor.rgb=c;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=sR;').replace('#include <normal_fragment_maps>',WA_BUMP).replace('#include <fog_fragment>',WA_FOG);if(wl_v)wl_shade(s,m)};return m})();
/* water: clear at the edge, dark green-blue where it is deep, small waves that run with the river, the sky in it */
const WAWATER=(()=>{const m=new T3.MeshStandardMaterial({roughness:.09,metalness:0,transparent:true,depthWrite:false,envMapIntensity:1.6});m.customProgramCacheKey=()=>'wawater'+wl_v;if(!LOWQ)m.defines={...m.defines,WA_HQ:1};m.onBeforeCompile=s=>{Object.assign(s.uniforms,wa_U);
  s.vertexShader='attribute vec3 wv;varying vec3 vW,vP;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <begin_vertex>','vec3 transformed=position;vP=position;vW=wv;').replace('#include <project_vertex>',WA_PULL.replace('.0025','.0006'));
  s.fragmentShader='uniform float uT,uNight;varying vec3 vW,vP;\n'+WA_NS+s.fragmentShader.replace('#include <color_fragment>',`
vec2 P=vP.xz,fl=vW.yz;float sd=vW.x,fw=max(fwidth(P.x),fwidth(P.y)),edge=(wn(P,900.)-.5)*1.1;float e=sd+edge*.6;if(e<-.25)discard;
float dp=smoothstep(0.,6.5,e);vec3 wc=mix(vec3(.17,.185,.12),vec3(.022,.062,.060),dp);diffuseColor.rgb=wc;
float fo=smoothstep(.55,.1,abs(e-.28-.14*sin(uT*1.1+wn(P,1200.)*9.)))*smoothstep(.35,.7,wn(P-fl*uT*.5,6000.))*.55;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.64,.6),fo)*mix(1.,.6,uNight);
diffuseColor.a=smoothstep(-.25,.35,e)*mix(.42,.94,smoothstep(0.,4.5,e));diffuseColor.a=max(diffuseColor.a,fo);`).replace('#include <normal_fragment_maps>',`
{float a=smoothstep(1.2,.03,fw)*.9+.1;vec2 g=vec2(0.);
#define WG(K,V,AM) {vec2 q=P-V*uT;float o=8192./K*.25,h0=wn(q,K);g+=vec2(wn(q+vec2(o,0.),K)-h0,wn(q+vec2(0.,o),K)-h0)*AM;}
WG(1500.,(fl*.9+vec2(.12,.05)),.05*a)WG(4200.,(fl*1.2-vec2(.1,.16)),.07*a)
#ifdef WA_HQ
WG(11000.,(fl*1.5+vec2(-.22,.13)),.06*a)
#endif
vec3 wn_=normalize(vec3(-g.x,.42,-g.y));normal=normalize((viewMatrix*vec4(wn_,0.)).xyz);}`).replace('#include <opaque_fragment>',`{float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),4.);diffuseColor.a=mix(diffuseColor.a,1.,fr*.7*step(.05,e));
#ifdef USE_FOG
outgoingLight=mix(outgoingLight,fogColor*mix(vec3(.62,.80,1.02),vec3(.8),uNight),fr*mix(.75,.4,uNight));
#endif
}
#include <opaque_fragment>`).replace('#include <fog_fragment>',WA_FOG);if(wl_v)wl_shade(s,m)};return m})();
/* ---- models, all shared ---- */
const wa_Gm={};const wa_geo=k=>wa_Gm[k]??=(()=>{const m=new Model(),r=rng(k.length*77+k.charCodeAt(0));
  if(k=='pole'){m.cyl(0,-.6,0,.13,.085,7.3,'#6d5a44',WD,7);m.box(-.95,6.05,-.05,1.9,.11,.1,'#5d4c39',WD,.01);m.rod([-.55,6.05,0],[0,5.5,0],.025,'#4b4b4b',MT);m.rod([.55,6.05,0],[0,5.5,0],.025,'#4b4b4b',MT);for(const x of[-.85,0,.85])m.cyl(x,6.16,0,.05,.035,.17,'#cfd6cf',PL,6)}
  else if(k=='kerb'){m.box(-.17,-.3,-.14,.34,.92,.28,'#d9d4c6',PS,.04);m.box(-.18,.38,-.15,.36,.13,.3,'#26262a',PL,.02)}
  else if(k=='stone'){m.box(-.55,-.2,-.16,1.1,.42,.32,'#b9b2a2',PS,.05)}
  else if(k=='post'){m.cyl(0,-.5,0,.05,.05,3.1,'#8d9196',MT,7)}
  else if(k=='board'){m.cyl(-.85,-.5,0,.055,.055,3.5,'#8d9196',MT,7);m.cyl(.85,-.5,0,.055,.055,3.5,'#8d9196',MT,7);m.box(-1.3,1.55,.055,2.6,1.35,.06,'#7f858b',MT,.01)}
  else{/* burnt out cars: car0 a saloon on its rims, car1 a small bus on its side wheels gone */
    const bus=k=='car1',L=bus?4.2:3.5,W_=bus?1.65:1.45,Y=.34,R1='#6b3f28',R2='#3f2d25',R3_='#7d6a58',w=(x,z)=>{m.at(x,.3,z,0,0,Math.PI/2);m.loc(new T3.CylinderGeometry(.3,.3,.2,12),0,0,0,r()<.5?'#1c1b1a':'#5a4434',PL);m.o()};for(const x of[-W_/2+.06,W_/2-.06])for(const z of[-L*.31,L*.31])if(r()<.85)w(x,z);
    m.box(-W_/2,Y,-L/2,W_,bus?.62:.4,L,R1,MT,.09);if(bus){m.box(-W_/2,Y+.62,-L/2,W_,.14,L*.98,R3_,MT,.04);for(const x of[-W_/2,W_/2-.07])for(let i=0;i<5;i++)m.box(x,Y+.74,-L/2+.05+i*(L-.2)/4,.07,.62,.1,R2,MT,.01);m.box(-W_/2,Y+1.34,-L/2,W_,.12,L*.97,R1,MT,.05);m.box(-W_/2+.12,Y+.3,-L/2+.4,W_-.24,.62,L-1,'#1d1815',PL,.03)}
    else{m.box(-W_/2+.03,Y+.38,-L*.18,W_-.06,.08,L*.46,R2,MT,.02);for(const x of[-W_/2+.06,W_/2-.12])for(const[z,a]of[[-L*.2,.25],[L*.06,0],[L*.26,-.3]]){m.at(x+.03,Y+.42,z,a,0,0);m.box(-.03,0,-.035,.06,.46,.07,R2,MT,.01);m.o()}m.box(-W_/2+.1,Y+.8,-L*.15,W_-.2,.07,L*.36,R3_,MT,.03);m.at(0,Y+.4,-L*.36,-.32,0,0);m.box(-W_/2+.06,0,-.5,W_-.12,.05,.95,R3_,MT,.02);m.o();m.box(-W_/2+.15,Y+.2,-L*.12,W_-.3,.42,L*.32,'#191512',PL,.03)}
    for(let i=0;i<9;i++){const x=(r()-.5)*(W_+1.6),z=(r()-.5)*(L+1.6);m.at(x,.02,z,r(),r()*6,r()*.4);m.box(-.12,0,-.08,.12+r()*.2,.03,.14,[R1,R2,'#2a2a2c'][i%3],MT,.005)}m.o();m.cyl(0,.012,0,L*.62,L*.62,.012,'#2a241e',DI,18)}
  return m.done()})();
/* a bridge side: a low wall with arches under it, 8 units long, that reaches down to the river bed */
const wa_side=(()=>{let g;return()=>g??=(()=>{const s=new T3.Shape();s.moveTo(-4.03,-4.2);s.lineTo(-4.03,.62);s.lineTo(4.03,.62);s.lineTo(4.03,-4.2);s.lineTo(2.9,-4.2);s.lineTo(2.9,-3.3);s.absarc(0,-3.3,2.9,0,Math.PI,false);s.lineTo(-2.9,-4.2);s.closePath();const m=new Model();m.ext(s,-.22,.44,'#a99c84',BR);m.box(-4.03,.62,-.3,8.06,.14,.6,'#beb39c',PS,.03);const d=new T3.Shape();d.moveTo(-3,-4.2);d.lineTo(3,-4.2);d.lineTo(3,-.35);d.lineTo(-3,-.35);d.closePath();m.ext(d,-.5,.02,'#17140f',PL);return m.done()})()})();
/* a sign: up to three lines [words, km or nothing], Kurdish over English like on the real ones. green = way to a town, blue = here the town begins */
function wa_board(L,blue){const c=mk(512,266),g=c.getContext('2d');g.fillStyle=blue?'#1d4f9c':'#0d6a45';g.fillRect(0,0,512,266);g.strokeStyle='#eef2ee';g.lineWidth=7;g.beginPath();g.roundRect(10,10,492,246,18);g.stroke();g.fillStyle='#f4f6f2';const h=236/L.length;
  L.forEach(([n,km],i)=>{const y=15+h*i;if(L.length==1){g.textAlign='center';g.font='700 82px Vazirmatn,Rubik,sans-serif';g.fillText(KU[n]||n,256,y+98,460);g.font='600 62px Rubik,sans-serif';g.fillText(n,256,y+192,460)}else{const s=Math.min(52,h*.42);g.textAlign='right';g.font=`700 ${s}px Vazirmatn,Rubik,sans-serif`;g.fillText(KU[n]||n,484,y+h*.42,330);g.textAlign='left';g.font=`600 ${s*.86}px Rubik,sans-serif`;g.fillText(n,28,y+h*.86,340);if(km){g.textAlign='right';g.fillText(km+' km',484,y+h*.86,140)}if(i){g.fillRect(28,y-1,456,3)}}});
  /* rust, dust and bullet holes */
  const r=rng(L[0][0].length*31+L.length+(L[0][1]|0));for(let i=0;i<150;i++){g.fillStyle=`rgba(${r()<.4?'95,58,30':'150,135,108'},${.05+r()*.14})`;const a=4+r()*26;g.fillRect(r()*512,r()*266,a*.5,a)}for(let i=r()*6|0;i--;){const x=30+r()*450,y=30+r()*200;g.fillStyle='#8b8f8f';g.beginPath();g.arc(x,y,8,0,7);g.fill();g.fillStyle='#141210';g.beginPath();g.arc(x,y,4.5,0,7);g.fill()}
  const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=8;return new T3.MeshStandardMaterial({map:t,roughness:.5,metalness:.1})}
const wa_bg=new T3.PlaneGeometry(2.56,1.31);
/* towns along a road: [step, name], in order. A town belongs to the road when it lies on it */
const wa_onway=c=>c.tw??=(()=>{const L=[];for(const t of wkTowns()){let b=-1,bd=45;for(let i=0;i<c.n;i+=2){const d=Math.hypot(c.x[i]-t.x,c.z[i]-t.z);if(d<bd){bd=d;b=i}}if(b>=0)L.push([b,t.n,t.r,t.s])}return L.sort((a,b)=>a[0]-b[0])})();
/* where a road runs on when it ends in another one: the nearest town over there */
const wa_beyond=(c,e)=>{const x=c.x[e],z=c.z[e];let b=null,bd=1e9;for(const t of wkTowns()){const d=Math.hypot(t.x-x,t.z-z);if(d<bd){bd=d;b=t}}return b&&[b.n,bd]};
/* ---- pieces of road ---- */
const wa_Pc=new Map();let wa_list=null,wa_bt=0,wa_cars=[];
const wa_all=()=>wa_list??=wa_net().C.filter(c=>c.k=='a'||c.k=='d').flatMap(c=>{const L=[];for(let a=0;a<c.n-1;a+=WA_PC){const b=Math.min(c.n-1,a+WA_PC),m=(a+b)>>1;L.push({k:c.id+'.'+a,c,a,b,x:c.x[m],z:c.z[m],r:Math.max(Math.hypot(c.x[a]-c.x[m],c.z[a]-c.z[m]),Math.hypot(c.x[b]-c.x[m],c.z[b]-c.z[m]))})}return L});
const wa_dir=(c,i)=>{const a=Math.max(0,i-1),b=Math.min(c.n-1,i+1),x=c.x[b]-c.x[a],z=c.z[b]-c.z[a],l=Math.hypot(x,z)||1;return[x/l,z/l]};
const wa_wetAt=(x,z)=>{const n=wa_at(x,z);let s=1e9;for(let i=0;i<n;i++)if(wa_R[i].c.k=='r')s=Math.min(s,wa_R[i].s);return s};
const wa_cross=(c,x,z,d)=>{const n=wa_at(x,z);for(let i=0;i<n;i++){const r=wa_R[i];if(r.c!==c&&(r.c.k=='a'||r.c.k=='d')&&r.s<d)return 1}return 0};
/* the strip of road itself */
function wa_strip(q){const c=q.c,as=c.k=='a',U_=as?[-1.32,-1,-.45,0,.45,1,1.32]:[-1.45,-.8,0,.8,1.45],nu=U_.length,n=q.b-q.a+1,P=new Float32Array(n*nu*3),N=new Float32Array(n*nu*3),D=new Float32Array(n*nu*4),K=new Float32Array(n*nu),I=[],ox=q.ox,oz=q.oz;let lo=1e9,hi=-1e9;
  for(let i=0;i<n;i++){const s=q.a+i,[dx,dz]=wa_dir(c,s),w=c.w[s],x=c.x[s],z=c.z[s],br=wa_wetAt(x,z)<3?1:0,mkk=as&&!wa_cross(c,x,z,4)&&s>1&&s<c.n-2?1:0,g=[wkH(x+dx*3,z+dz*3)-wkH(x-dx*3,z-dz*3)][0]/6;for(let j=0;j<nu;j++){const k=i*nu+j,u=U_[j]*w,X=x-dz*u,Z=z+dx*u,y=wkH(X,Z)+.03;P[k*3]=X-ox;P[k*3+1]=y;P[k*3+2]=Z-oz;const l=1/Math.hypot(1,g);N[k*3]=-g*dx*l;N[k*3+1]=l;N[k*3+2]=-g*dz*l;D[k*4]=u;D[k*4+1]=s*8;D[k*4+2]=w;D[k*4+3]=as?1+br:0;K[k]=mkk;lo=Math.min(lo,y);hi=Math.max(hi,y);if(i&&j){const a=k-nu-1;I.push(a,a+1,k-1,k-1,a+1,k)}}}
  const G=new T3.BufferGeometry(),A=(k,a,m)=>G.setAttribute(k,new T3.BufferAttribute(a,m));A('position',P,3);A('normal',N,3);A('rd',D,4);A('mk',K,1);G.setIndex(I);G.computeBoundingSphere();const o=new T3.Mesh(G,WAROAD);o.receiveShadow=true;o.renderOrder=-3;return o}
function wa_piece(q){const c=q.c,as=c.k=='a',g=new T3.Group();q.ox=Math.floor(q.x/4096)*4096;q.oz=Math.floor(q.z/4096)*4096;q.g=g;q.m=[];q.box=[];g.add(wa_strip(q));
  const r=rng(c.id*1009+q.a*13+5),M={},put=(k,x,y,z,a,s=1,rx=0,rz=0)=>(M[k]??=[]).push([x,y,z,a,s,rx,rz]),box=(x,z,rr,h,own)=>{const y=wkH(x,z);q.box.push([x-rr,x+rr,z-rr,z+rr,y-1,y+h,own||'c'])},side=c.id%2?1:-1,W=[],at=(s,u)=>{const[dx,dz]=wa_dir(c,s);return[c.x[s]-dz*u,c.z[s]+dx*u,Math.atan2(dx,dz)]},ok=(x,z,d=0)=>wa_free(x,z)>.9&&!wa_cross(c,x,z,2+d),dry=(x,z)=>wa_wetAt(x,z)>1.5;
  for(let s=q.a;s<q.b;s++){const w=c.w[s],tn=wkTownAt(c.x[s],c.z[s],10),q1=r(),q2=r(),q3=r(),q4=r(),br=wa_wetAt(c.x[s],c.z[s])<4;
    if(br){/* both sides of a bridge */if(s%1==0){const m=[(c.x[s]+c.x[s+1])/2,(c.z[s]+c.z[s+1])/2],[dx,dz]=[(c.x[s+1]-c.x[s]),(c.z[s+1]-c.z[s])],l=Math.hypot(dx,dz)||1,y=wkH(m[0],m[1]),gr=(wkH(c.x[s+1],c.z[s+1])-wkH(c.x[s],c.z[s]))/l;for(const e of[1,-1])put('side',m[0]-dz/l*e*(w+1.15),y,m[1]+dx/l*e*(w+1.15),Math.atan2(dx,dz)-Math.PI/2+(e>0?0:Math.PI),l/8,0,e>0?gr:-gr)}continue}
    /* the poles stand in one row, every fifth step, with their wires */
    if(as&&s%5==0&&!tn){const a=at(s,side*(w+4.6));if(ok(a[0],a[1],2)&&dry(a[0],a[1])){const y=wkH(a[0],a[1]);put('pole',a[0],y,a[1],a[2],.95+q1*.1,(q2-.5)*.1,(q3-.5)*.1);box(a[0],a[1],.16,6,'w')}}
    /* black and white kerb stones on the outside of bends and where the land falls away */
    if(as&&s>0){const d0=wa_dir(c,s-1),d1=wa_dir(c,s+1),t=d0[0]*d1[1]-d0[1]*d1[0],e=t>0?-1:1;for(const u of[1,-1])for(const f of[0,.5]){const X=lerp(c.x[s],c.x[s+1],f),Z=lerp(c.z[s],c.z[s+1],f),dd=d1,x=X-dd[1]*u*(w+.75),z=Z+dd[0]*u*(w+.75),fall=wkH(X,Z)-wkH(X-dd[1]*u*(w+7),Z+dd[0]*u*(w+7));if((Math.abs(t)>.13&&u==e||fall>2.4)&&(q4*10+f*2|0)%6&&ok(x,z))put('kerb',x,wkH(x,z),z,Math.atan2(dd[0],dd[1]),1,(q1-.5)*.25,(q2-.5)*.3)}}
    /* kerb in towns */
    if(as&&tn&&tn.s>1&&s%2==0&&q1<.8)for(const u of[1,-1])for(let f=0;f<5;f++){const x=lerp(c.x[s],c.x[s+1],f/5)-wa_dir(c,s)[1]*u*(w+.5),z=lerp(c.z[s],c.z[s+1],f/5)+wa_dir(c,s)[0]*u*(w+.5);if((q2*97+f*3+u|0)%7>1&&ok(x,z,-1.6))put('stone',x,wkH(x,z)-.06,z,at(s,0)[2]+Math.PI/2+(q3-.5)*.1)}
    /* wrecks: more of them near towns */
    if(q1<(tn?.075:as?.028:.012)&&s>2){const u=(q2-.5)*2*(w+.6),[x,z,a]=at(s,u);if(ok(x,z)&&dry(x,z)){const k='car'+(q3<.7?0:1),ya=a+(q3*13%1-.5)*(q4<.5?.7:3);put(k,x,wkH(x,z)+.02,z,ya,1,0,0);const b=q3<.7?1.05:1.3;for(const e of[-.9,.9])box(x+Math.sin(ya)*e,z+Math.cos(ya)*e,b*.72,k=='car1'?1.75:1.15)}}}
  /* signs */
  const sign=(s,back,L,blue)=>{if(s<q.a||s>=q.b||s<2||s>c.n-3)return;const w=c.w[s],[x,z,a]=at(s,(back?-1:1)*-(w+1.9));if(!ok(x,z,2)||!dry(x,z))return;const y=wkH(x,z),ya=a+(back?0:Math.PI);put('board',x,y,z,ya);const m=new T3.Mesh(wa_bg,wa_board(L,blue));m.position.set(x-q.ox+Math.sin(ya)*.125,y+2.225,z-q.oz+Math.cos(ya)*.125);m.rotation.y=ya;g.add(m);q.m.push(m);box(x+Math.cos(ya)*.85,z-Math.sin(ya)*.85,.1,3,'w');box(x-Math.cos(ya)*.85,z+Math.sin(ya)*.85,.1,3,'w')};
  {const T_=wa_onway(c),km=d=>Math.max(1,Math.round(d*8/WKK*.44));for(const[i,n,rr]of T_){const f=Math.ceil((rr+14)/8);sign(i-f,0,[[n]],1);sign(i+f,1,[[n]],1)}
    /* every 1100 units: which towns lie ahead, for both ways */
    for(let s=20;s<c.n-20;s+=138)for(const bk of[0,1]){const p=s+(bk?6:0);if(p<q.a||p>=q.b||wkTownAt(c.x[p],c.z[p],30))continue;const L=T_.filter(t=>bk?t[0]<p-8:t[0]>p+8).sort((a,b)=>bk?b[0]-a[0]:a[0]-b[0]).slice(0,3).map(t=>[t[1],km(Math.abs(t[0]-p))]);if(L.length<2){const e=bk?0:c.n-1,b=wa_beyond(c,e);if(b&&!L.some(l=>l[0]==b[0]))L.push([b[0],km(Math.abs(e-p)+b[1]/8)])}if(L.length)sign(p,bk,L,0)}}
  /* repeated things in one go each */
  const mx=new T3.Matrix4(),qt=new T3.Quaternion(),eu=new T3.Euler();for(const k in M){const L=M[k],im=new T3.InstancedMesh(k=='side'?wa_side():wa_geo(k),MAT,L.length);L.forEach(([x,y,z,a,s,rx,rz],i)=>{qt.setFromEuler(eu.set(rx,a,rz,'YXZ'));mx.compose(V(x-q.ox,y,z-q.oz),qt,k=='side'?V(s*1.01,1,1):V(s,s,s));im.setMatrixAt(i,mx)});im.castShadow=k!='kerb'&&k!='stone';im.receiveShadow=true;im.computeBoundingSphere();g.add(im);q.m.push(im);if(k=='pole'&&L.length>1){/* wires hang between the poles */const p=[];for(let i=1;i<L.length;i++){const A=L[i-1],B=L[i];if(Math.hypot(A[0]-B[0],A[2]-B[2])>52)continue;for(const e of[-.85,0,.85]){const f=(P,t)=>[P[0]-q.ox+Math.cos(P[3])*e*P[4],P[1]+6.33*P[4],P[2]-q.oz-Math.sin(P[3])*e*P[4]],a=f(A),b=f(B);for(let j=0;j<6;j++)for(const t of[j/6,(j+1)/6])p.push(lerp(a[0],b[0],t),lerp(a[1],b[1],t)-4*t*(1-t)*.9,lerp(a[2],b[2],t))}}
      const G=new T3.BufferGeometry();G.setAttribute('position',new T3.Float32BufferAttribute(p,3));const l=new T3.LineSegments(G,wa_wire);g.add(l);q.m.push(l)}}
  wa_pcPut(q);wkCol('wa'+q.k,q.box.map(b=>[b[0]-WK.ox,b[1]-WK.ox,b[2]-WK.oz,b[3]-WK.oz,b[4]-WK.oy,b[5]-WK.oy,b[6]]));scn.add(g);wa_Pc.set(q.k,q)}
const wa_wire=new T3.LineBasicMaterial({color:'#1b1b1d',transparent:true,opacity:.75}),wa_pcPut=q=>q.g.position.set(q.ox-WK.ox,-WK.oy,q.oz-WK.oz);
function wa_pcOff(q){scn.remove(q.g);q.g.children[0].geometry.dispose();for(const m of q.m){if(m.isInstancedMesh)m.dispose();else if(m.isLineSegments)m.geometry.dispose();else{m.material.map.dispose();m.material.dispose()}}q.g=null;q.m=null;wkCol('wa'+q.k);wa_Pc.delete(q.k)}
/* ---- pieces of water: squares of 256 units with a net of points; each knows how far from the edge it is ---- */
const wa_Wt=new Map();const WA_WS=256,WA_WN=32;
function*wa_wtMake(i,j){const n=WA_WN+1,e=WA_WS/WA_WN,x0=i*WA_WS,z0=j*WA_WS,S=new Float32Array(n*n).fill(-99),P=[],W=[],I=[],id=new Int32Array(n*n).fill(-1),LV=new Float32Array(n*n),F=new Float32Array(n*n*2);let any=0;const ox=Math.floor(x0/4096)*4096,oz=Math.floor(z0/4096)*4096;
  for(let b=0;b<n;b++){for(let a=0;a<n;a++){const x=x0+a*e,z=z0+b*e,m=wa_at(x,z);let s=1e9,lv=0,lw=0,fx=0,fz=0;for(let k=0;k<m;k++){const r=wa_R[k];if(r.c.k!='r')continue;const q=1/(1+Math.max(0,r.s+8)**2),c=r.c,u=c.x[r.i+1]-c.x[r.i],v=c.z[r.i+1]-c.z[r.i],l=Math.hypot(u,v)||1,g=(c.l[r.i]>=c.l[r.i+1]?1:-1)*Math.min(1,16/r.w);s=Math.min(s,r.s);lv+=r.l*q;lw+=q;fx+=u/l*q*g;fz+=v/l*q*g}if(!lw)continue;const k=b*n+a,fr=wa_free(x,z);S[k]=fr<1?Math.min(-s,(fr-.5)*20):-s;LV[k]=lv/lw;F[k*2]=fx/lw;F[k*2+1]=fz/lw;if(S[k]>-1)any=1}if(b%4==3)yield}
  if(!any)return null;for(let b=0;b<n-1;b++)for(let a=0;a<n-1;a++){const k=[b*n+a,b*n+a+1,(b+1)*n+a,(b+1)*n+a+1];if(Math.max(...k.map(q=>S[q]))<-1.2)continue;for(const q of k)if(id[q]<0){id[q]=P.length/3;const a1=q%n,b1=(q-a1)/n;P.push(x0-ox+a1*e,LV[q]||LV[k[0]]||LV[k[3]],z0-oz+b1*e);W.push(S[q],F[q*2],F[q*2+1])}I.push(id[k[0]],id[k[2]],id[k[1]],id[k[1]],id[k[2]],id[k[3]])}
  const G=new T3.BufferGeometry();G.setAttribute('position',new T3.Float32BufferAttribute(P,3));G.setAttribute('wv',new T3.Float32BufferAttribute(W,3));G.setIndex(I);G.computeBoundingSphere();const o=new T3.Mesh(G,WAWATER);o.receiveShadow=false;o.renderOrder=-2;o.wx=ox;o.wz=oz;return o}
let wa_wj=null;
function wa_wtTick(t0,ms){const x=wkX(WK.me.x),z=wkZ(WK.me.z),I=Math.floor(x/WA_WS),J=Math.floor(z/WA_WS),R=LOWQ?3:5;for(const[k,o]of wa_Wt)if(Math.max(Math.abs(o.i-I),Math.abs(o.j-J))>R+1){if(o.o){scn.remove(o.o);o.o.geometry.dispose()}wa_Wt.delete(k)}
  for(;;){if(!wa_wj){let b=null,bd=1e9;for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++){const k=(I+a)+','+(J+c);if(wa_Wt.has(k))continue;const d=a*a+c*c;if(d<bd){bd=d;b=[I+a,J+c,k]}}if(!b)return 0;wa_wj={i:b[0],j:b[1],k:b[2],g:wa_wtMake(b[0],b[1])}}let r;do r=wa_wj.g.next();while(!r.done&&performance.now()-t0<ms);if(!r.done)return 1;const o=r.value;wa_Wt.set(wa_wj.k,{i:wa_wj.i,j:wa_wj.j,o});wa_wj=null;if(o){wa_wtPut(o);scn.add(o)}if(performance.now()-t0>ms)return 1}}
const wa_wtPut=o=>o.position.set(o.wx-WK.ox,-WK.oy,o.wz-WK.oz);
/* near pieces come, far ones go: one a frame at most */
function wa_pcTick(all){const x=wkX(WK.me.x),z=wkZ(WK.me.z);for(const q of wa_Pc.values())if(Math.hypot(q.x-x,q.z-z)-q.r>WA_FAR+80)wa_pcOff(q);for(let n=all?40:1;n--;){let b=null,bd=all||WA_FAR;for(const q of wa_all()){if(q.g)continue;const d=Math.hypot(q.x-x,q.z-z)-q.r;if(d<bd){bd=d;b=q}}if(!b)return 0;wa_piece(b)}return 1}
/* rings and drops where you wade */
let wa_px=0,wa_pz=0,wa_pin=0;
wkMod({name:'road',start(){wa_pin=PINS.length;wa_pcTick(200);wa_wtTick(performance.now(),60);wa_bt=0;wa_px=WK.me.x;wa_pz=WK.me.z},
  stop(){for(const q of[...wa_Pc.values()])wa_pcOff(q);for(const o of wa_Wt.values())if(o.o){scn.remove(o.o);o.o.geometry.dispose()}wa_Wt.clear();wa_wj=null},
  shift(dx,dy,dz){for(const q of wa_Pc.values())wa_pcPut(q);for(const o of wa_Wt.values())if(o.o)wa_wtPut(o.o);wa_px+=dx;wa_pz+=dz},
  tick(dt){const me=WK.me;/* a new base came: roads near it have moved a little */if(wa_pin!=PINS.length){for(const p of PINS.slice(wa_pin))for(const q of[...wa_Pc.values()])if(Math.hypot(q.x-p.x*WKK,q.z-p.y*WKK)<q.r+420)wa_pcOff(q);wa_pin=PINS.length;wa_bt=0}
    if((wa_bt-=dt)<0){const a=wa_pcTick(),b=wa_wtTick(performance.now(),LOWQ?1:1.5);wa_bt=a||b?0:.4}
    /* wading: water holds you back, the deeper the more */
    const c=me.car,d=me.dead||me.ride?0:wkWaterAt(wkX(c?c.x:me.x),wkZ(c?c.y:me.z));me.wade=d>.05&&(c||me.y+WK.oy<wkH(wkX(me.x),wkZ(me.z))+.3)?d:0;
    if(me.wade&&c){if(!c.so&&Math.abs(c.v)>3.2)c.v*=Math.exp(-dt*2.6*d)}else if(me.wade&&me.wet==null&&!me.climb&&Math.hypot(me.x-wa_px,me.z-wa_pz)<2){const k=1-.55*sst(.1,.8,d);me.x=lerp(wa_px,me.x,k);me.z=lerp(wa_pz,me.z,k)}
    if(me.wade&&(c?Math.abs(c.v)>1:Math.hypot(me.vx,me.vz)>.5)&&Math.random()<dt*(c?40:14)){const y=(c?c.py:me.y)+d;a6_e(0,me.x+rn(c?1:.3),y+.05,me.z+rn(c?1.2:.3),rn(c?1.6:.5),c?1.6:.7,rn(c?1.6:.5),.5,c?.5:.16,'#dfe9ea',0,3,1.4,1,.5)}
    wa_px=me.x;wa_pz=me.z},
  foot(run){if(WK.me.wade)snd('dig',run?.5:.3)}});
