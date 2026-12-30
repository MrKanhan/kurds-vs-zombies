// Sculpts the people of the walk: node tools/we_sculpt.mjs   ->  src/assets/we_body.bin and we_body.json
// Every garment is its own closed shape (a distance function), turned into triangles, thinned out, and cut where another garment hides it.
// Lengths here are metres; the game gets units (1 unit = 1.35 m). Feet at 0, facing +z, left hand at +x, arms hang out at 40 degrees.
import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';import {fileURLToPath} from 'node:url';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),ctx=vm.createContext({console,WebAssembly,Uint8Array,Promise,Float32Array,Uint32Array,Int32Array,Uint16Array,Error,Math,atob});
vm.runInContext(fs.readFileSync(path.join(R,'src/lib/meshopt.js'),'utf8')+';globalThis.L=LIB_MESHOPT',ctx);const MO=ctx.L.simp;await MO.ready;
/* ---- shapes ---- */
const {abs,min,max,hypot,sin,cos,exp,PI,sqrt,atan2,floor}=Math,cl=(a,b,x)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl(0,1,(x-a)/(b-a));return x*x*(3-2*x)},bump=(c,w,x)=>exp(-(((x-c)/w)**2));
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25},smax=(a,b,k)=>-smin(-a,-b,k);
const cap=(x,y,z,a,b,ra,rb)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],h=cl(0,1,(px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz));return hypot(px-bx*h,py-by*h,pz-bz*h)-mix(ra,rb,h)};
const ell=(x,y,z,c,r)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k0=hypot(a,b,d),k1=hypot(a/r[0],b/r[1],d/r[2]);return k1<1e-9?-min(...r):k0*(k0-1)/k1};
const rbox=(x,y,z,c,h,r)=>{const a=abs(x-c[0])-h[0]+r,b=abs(y-c[1])-h[1]+r,d=abs(z-c[2])-h[2]+r;return hypot(max(a,0),max(b,0),max(d,0))+min(max(a,b,d),0)-r};
/* an upright tube with an oval section (a,b) and a wall of size w around it */
const oval=(x,z,a,b)=>{const q=hypot(x/a,z/b);return(q-1)*min(a,b)*(q>1?1:1)};
const h3=(i,j,k)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(k,1274126177)|0;h=Math.imul(h^h>>>13,1103515245);return((h^h>>>16)>>>0)/4294967296};
const ns=(x,y,z)=>{const i=floor(x),j=floor(y),k=floor(z),f=t=>t*t*(3-2*t),u=f(x-i),v=f(y-j),w=f(z-k),L=mix;return L(L(L(h3(i,j,k),h3(i+1,j,k),u),L(h3(i,j+1,k),h3(i+1,j+1,k),u),v),L(L(h3(i,j,k+1),h3(i+1,j,k+1),u),L(h3(i,j+1,k+1),h3(i+1,j+1,k+1),u),v),w)};
const ridge=(x,y,z)=>1-abs(2*ns(x,y,z)-1);
/* ---- the body underneath. F = 1 for a woman ---- */
const D0=[.6428,-.766,0],J=F=>{const s=F?.166:.186,S=[s,1.425,-.012],E=[S[0]+D0[0]*.285,S[1]+D0[1]*.285,S[2]-.004],W=[E[0]+D0[0]*.25,E[1]+D0[1]*.25,E[2]+.006];return{S,E,W,H:[.092,.905,-.004],K:[.106,.49,.012],A:[.112,.095,-.022]}};
const mk=F=>{const j=J(F),q=F?.92:1;
  const core=(x,y,z)=>{let d=ell(x,y,z,[0,1.27,-.008],[.158*q,.2,.112*q]);d=smin(d,cap(abs(x),y,z,[0,1.428,-.014],[j.S[0]-.03,1.425,-.014],.062,.056),.09);d=smin(d,ell(x,y,z,[0,1.09,.004],[.138*q,.15,.1*q]),.08);d=smin(d,ell(x,y,z,[0,.95,-.006],[F?.172:.162,.12,.118]),.07);d=smin(d,cap(abs(x),y,z,[.1*q,1.45,-.022],[.03,1.52,-.02],.036,.045),.07);
    if(F)d=smin(d,ell(abs(x),y,z,[.068,1.27,.083],[.062,.062,.048]),.045);else d=smin(d,ell(abs(x),y,z,[.075,1.325,.062],[.085,.07,.045]),.05);return d};
  const arm=(x,y,z,a=0,b=0)=>smin(cap(abs(x),y,z,j.S,j.E,.053*q+a,.043*q+a),cap(abs(x),y,z,j.E,j.W,.042*q+a,.029*q+b),.03);
  const leg=(x,y,z,a=0,b=0)=>smin(cap(abs(x),y,z,j.H,j.K,.088+a,.056+a),cap(abs(x),y,z,j.K,j.A,.055+a,.04+b),.03);
  const along=(x,y,z,A,B)=>((abs(x)-A[0])*(B[0]-A[0])+(y-A[1])*(B[1]-A[1])+(z-A[2])*(B[2]-A[2]))/((B[0]-A[0])**2+(B[1]-A[1])**2+(B[2]-A[2])**2);
  const T=(x,y,z)=>smin(core(x,y,z),arm(x,y,z),.055);
  /* wrinkles of cloth: a few long ones that run across, and small ones between */
  const wr=(x,y,z,s=1)=>.0075*(ridge(x*9*s+y*5*s,y*13*s-x*4*s,z*8*s+3)**2-.35)+.003*(ns(x*26*s,y*34*s,z*26*s)-.5);
  const jacket=(x,y,z)=>{const X=abs(x),b=core(x,y,z)-.016-.014*bump(1.1,.05,y)*(1-ss(.14,.2,X));/* the shirt billows over the sash */
    const t=along(x,y,z,j.S,j.E),u=along(x,y,z,j.E,j.W),el=bump(1,.22,t)+bump(0,.24,u);
    let a=smin(cap(X,y,z,j.S,j.E,.066*q,.056*q),cap(X,y,z,j.E,j.W,.057*q,.043*q),.03);a+=.0042*sin(t*34+3*ns(x*14,y*14,z*14)+(z>0?1.4:0))*bump(.95,.34,t)*(z<.03?1:.45)+.004*sin(u*30+4*ns(x*12+4,y*12,z*12))*(bump(0,.3,u)+bump(.95,.2,u)*1.1);
    let d=smin(b,a,.06)+wr(x,y,z);/* pleats above the sash, creases that run from the armpit */
    d+=.0045*sin(atan2(z,x)*17+4*ns(x*9,y*3,z*9))*bump(1.09,.055,y);d+=.005*sin((y*.8+X*1.1)*120+3*ns(x*8,y*8,z*8))*bump(.15,.045,X)*bump(1.33,.07,y);
    d=smax(d,(X-j.W[0])*D0[0]+(y-j.W[1])*D0[1]+.012,.008);/* cuff */{const c=max(cap(X,y,z,j.E,j.W,.049*q,.048*q),abs((X-j.W[0])*D0[0]+(y-j.W[1])*D0[1]+.03)-.02);d=smin(d,c,.006)}
    d=smax(d,.86+.012*sin(atan2(z,x)*5)-y,.01);{const n=hypot(x*.95,(z+.012))-.068;d=smax(d,-max(n,1.5-y),.012)}/* neck hole */
    if(z>0)d+=.004*bump(.006,.004,x)*(y<1.45?1:0);return d};
  const skirt=(x,y,z)=>{/* the lower part of the jacket, under the sash */const h=ss(1.0,.84,y),n=oval(x,z+.004,(.166+.022*h)*(F?1.05:1),(.128+.026*h));let d=n-.006+.006*h*sin(atan2(z,x)*11+3*ns(x*7,2,z*7));d=max(d,-(n+.014));d=smax(d,.838+.008*sin(atan2(z,x)*7)-y,.008);d=smax(d,y-1.02,.01);return d};
  const vest=(x,y,z)=>{const X=abs(x);let d=core(x,y,z)-.036-.004*ns(x*14,y*9,z*14);d=smax(d,-(cap(X,y,z,[j.S[0]+.012,1.44,-.012],[j.S[0]+.03,1.28,-.012],.074,.07)),.012);d=smax(d,1.055+.01*sin(x*20)-y,.012);d=smax(d,y-1.475,.012);{const n=hypot(x*.9,z+.012)-.098;d=smax(d,-max(n,1.42-y),.012)}if(z>0)d=smax(d,.02+max(0,y-1.2)*.13+.004*sin(y*60)-X,.008);d=smax(d,-(core(x,y,z)-.018),.003);
    /* seams and quilting */d+=.003*bump(0,.004,X-.115)+.0028*sin(y*92)*bump(.0,.5,x)*(z<0?.8:.35);return d};
  const pouch=(x,y,z)=>{const X=abs(x);const P=(cx,cy,w,h,t)=>{const c=[cx,cy,.118+.012*(cx<.1?1:0)-(cx>.1?.022:0)];let d=rbox(X,y,z,c,[w,h,t],.012);const f=rbox(X,y,z,[c[0],cy+h*.62,c[2]+.004],[w+.003,h*.42,t+.003],.01);d=min(d,f);return d};let d=min(P(.075,1.125,.03,.05,.02),P(.075,1.25,.026,.034,.014));return d-.002*ns(x*40,y*40,z*40)};
  const sash=(x,y,z)=>{const a=atan2(z,x),n=oval(x,z,.176*(F?1.03:1),.138);let d=abs(n+.0)-.016-.006*bump(1.0,.03,y);d+=.0045*sin((y*1.0+.012*sin(a*2+1)+.01*sin(a+.5))*205+.6*ns(a*2,y*9,3));d=smax(d,abs(y-1.0-.008*sin(a+.7))-.056,.014);
    /* the knot and the two ends that hang down on the left hip */d=smin(d,ell(x,y,z,[.118,.995,.118],[.03,.026,.024])+.003*sin((x+y)*160),.014);const tl=(ax,az,bx,by,bz,w)=>{const t=cl(0,1,(.99-y)/(.99-by)),cx=mix(ax,bx,t),cz=mix(az,bz,t);return smax(hypot(max(abs(x-cx)-w*(.6+.5*t),0),z-cz-.004*sin((x-cx)*190))-.006,max(by-y,y-.995),.006)};d=smin(d,min(tl(.112,.137,.105,.80,.152,.024),tl(.14,.12,.158,.84,.13,.02)),.008);return d};
  const trousers=(x,y,z)=>{const X=abs(x),t=along(x,y,z,j.H,j.K),u=along(x,y,z,j.K,j.A);let l=smin(cap(X,y,z,[.09,.9,-.004],[.112,.5,.008],.104,.084),cap(X,y,z,[.112,.5,.008],[.114,.2,-.022],.084,.068),.05);
    l=smin(l,ell(X,y,z,[.114,.262,-.02],[.079,.06,.082]),.05);/* it falls over the boot */
    l+=.0065*sin(u*27+3.5*ns(x*11,y*8,z*11)+(z>0?.9:0))*(bump(.72,.24,u))+.0055*sin((t*20+X*22)+3*ns(x*10,y*10,z*10))*(bump(1,.2,t)*(z<.03?1.15:.5)+bump(.1,.2,t)*.8)+.006*sin(atan2(z,X-.1)*7+3*ns(x*6,y*2.5,z*6))*bump(.45,.35,t);
    let d=smin(l,ell(x,y,z,[0,.935,-.006],[F?.186:.172,.11,.132]),.05);d=smin(d,cap(x,y,z,[0,.86,.02],[0,.84,-.04],.07,.08),.06);d+=wr(x,y+.3,z,.8)*1.15;d=smax(d,.198-y,.014);return smax(d,y-1.0,.01)};
  const foot=(x,y,z,a=0)=>{const X=abs(x);let d=smin(cap(X,y,z,[.114,.3,-.03],[.114,.1,-.026],.054+a,.047+a),cap(X,y,z,[.114,.056,-.052],[.123,.047,.105],.046+a,.042+a),.045);d=smin(d,ell(X,y,z,[.127,.044,.142],[.047+a,.036+a,.052+a]),.03);d=smin(d,ell(X,y,z,[.118,.1,.03],[.036+a,.04+a,.06+a]),.04);return d};
  const boots=(x,y,z)=>{const X=abs(x);let d=foot(x,y,z);d+=.0025*sin(y*150+2*ns(x*20,y*20,z*20))*bump(.13,.035,y)*(z<.05?1:.3)+.0015*ns(x*50,y*50,z*50);if(z>.0){const c=X-.118;d-=.004*max(0,sin((y*.9-z*.45)*330))*bump(0,.024,c)*ss(.075,.095,y)*ss(.3,.2,y)}d=smin(d,max(foot(x,y,z,.006),abs(y-.27)-.018),.006);d=smax(d,.014-y,.004);return smax(d,y-.29,.008)};
  const sole=(x,y,z)=>{let d=foot(x,.05,z,.005);const gr=.004*max(0,sin(z*170));d=smax(d,y-.026-.012*ss(-.02,-.06,z)*0,.005);d=smax(d,.0+gr*(y<.012?1:0)-y,.003);return d};
  /* a hand that holds something as thick as a grip. X = along the arm, T = to the thumb (forward), P = into the palm */
  const PX=[-D0[1]*-1,-D0[0]*1,0];const hand=(x,y,z)=>{const X=abs(x)-j.W[0],Y=y-j.W[1],Z=z-j.W[2],a=X*D0[0]+Y*D0[1],t=Z,p=X*D0[1]-Y*D0[0]*1,pp=p;/* p>0 is towards the body: (-.766,-.643)*/
    let d=rbox(a,t,pp,[.05,.0,.004],[.043,.04,.0135],.013);d=smin(d,cap(a,t,pp,[-.03,0,0],[.02,0,.002],.0275*q,.026*q),.025);d=smin(d,ell(a,t,pp,[.035,.026,.012],[.03,.019,.015]),.02);
    for(let i=0;i<4;i++){const T0=.0315-i*.0205,l=[.045,.049,.046,.037][i],r=[.0098,.0102,.0098,.0086][i],A=[.09-(i==3?.006:0),T0,.003],B=[A[0]+l*.62,T0*.97,A[2]+l*.72],C=[B[0]-.012,T0*.94,B[2]+l*.62],E=[C[0]-.02,T0*.92,C[2]+.004];let f=min(cap(a,t,pp,A,B,r*1.06,r),cap(a,t,pp,B,C,r,r*.94),cap(a,t,pp,C,E,r*.94,r*.82));d=i?smin(d,f,.0055):smin(d,f,.0055)}
    const f=min(cap(a,t,pp,[.028,.034,.01],[.062,.05,.03],.0145,.0118),cap(a,t,pp,[.062,.05,.03],[.082,.036,.05],.0115,.0095));return smin(d,f,.012)};
  const strap=(x,y,z)=>{const X=abs(x),c=core(x,y,z)-.034;let d=max(abs(c-.004)-.007,abs(X-(.098+.026*ss(1.28,1.44,y)))-.021);d=max(d,1.12-y);return d};
  return{j,core,T,arm,leg,jacket,skirt,vest,pouch,sash,trousers,boots,sole,hand,strap}};
/* ---- heads ---- */
const mkHead=F=>{const skull=(x,y,z)=>{const X=abs(x);let d=ell(x,y,z,[0,1.668,-.014],[.0745,.089,.094]);d=smin(d,ell(x,y,z,[0,1.602,.022],[F?.055:.059,.082,.064]),.04);d=smin(d,ell(X,y,z,[.02,1.566,.032],[F?.03:.037,.03,.045]),.035);d=smin(d,ell(x,y,z,[0,1.546,.07],[F?.016:.022,.015,.015]),.03);d=smin(d,ell(X,y,z,[.042,1.606,.05],[.021,.018,.022]),.025);return d};
  const neck=(x,y,z)=>smin(cap(x,y,z,[0,1.44,-.03],[0,1.565,-.012],F?.051:.06,F?.046:.054),ell(x,y,z,[0,1.44,-.02],[.11,.05,.075]),.05);
  const eye=[.0312,1.6285,.0665],er=.0132;
  const face=(x,y,z)=>{const X=abs(x);let d=smin(skull(x,y,z),neck(x,y,z),.03);d=smin(d,cap(X,y,z,[.013,1.646,.081],[.047,1.647,.062],F?.006:.0095,F?.006:.0085),.016);d=smax(d,-ell(X,y,z,[.0315,1.627,.091],[.021,.0135,.019]),.014);
    /* lids around the eye */{let l=hypot(X-eye[0],y-eye[1],z-eye[2])-er-.0032;const o=abs(y-eye[1]-.0008)-(.0052+.0012*bump(0,.008,X-eye[0]));l=smax(l,-max(o,abs(X-eye[0])-.0125),.002);d=smin(d,l,.007)}
    let n=smin(cap(x,y,z,[0,1.636,.084],[0,1.594,F?.103:.108],.0075,F?.0095:.0115),ell(X,y,z,[.0115,1.589,.096],[.0075,.0068,.0095]),.01);n=smin(n,ell(x,y,z,[0,1.584,.092],[.008,.006,.009]),.008);d=smin(d,n,.011);d=smax(d,-ell(X,y,z,[.0066,1.5815,.099],[.0032,.003,.0045]),.003);
    d=smin(d,ell(x,y,z,[0,1.5655,.0855],[F?.021:.023,.0055,.0095]),.008);d=smin(d,ell(x,y,z,[0,1.5555,.0835],[F?.018:.019,F?.0068:.006,.0095]),.007);d=smax(d,-ell(x,y,z,[0,1.5607,.0975],[.0235,.0013,.008]),.002);
    d+=.002*bump(.034,.006,X-(1.59-y)*.25)*bump(1.578,.018,y)*(z>0?1:0);/* the line beside the mouth */
    const ex=X-.077-(.006*ss(1.59,1.64,y)),ey=y-1.612,ez=z+.012+ey*.22;let e=hypot(ey/.031,ez/.0185);let er2=max(abs(ex)-.005,(e-1)*.0185);er2=smax(er2,-max((hypot((ey-.003)/.021,(ez-.001)/.0115)-1)*.011,.0005-ex),.004);d=smin(d,er2,.008);return smax(d,1.455-y,.01)};
  const eyeL=(x,y,z)=>hypot(abs(x)-eye[0],y-eye[1],z-eye[2])-er;
  const line=(z,X)=>1.689-.05*ss(.055,.02,z)-.075*ss(.02,-.03,z)+.012*ss(.02,.05,X)*ss(.03,.06,z);
  const strand=(x,y,z)=>.0032*(ridge(x*70,y*16,z*62)-.5)+.004*(ns(x*22,y*10,z*22)-.5);
  const hairM=(x,y,z)=>{const X=abs(x);let d=skull(x,y,z)-.0125+strand(x,y,z)-.006*bump(1.74,.03,y)*(z>0?1:0);d=smax(d,line(z,X)-y,.006);d=smin(d,smax(smin(skull(x,y,z),neck(x,y,z),.03)-.006+strand(x,y,z)*.6,max(z+.03,1.55-y),.008),.01);d=smax(d,-(hypot((y-1.612)/.034,(z+.012)/.021)-1)*.02-(X<.06?1:0),.004);
    /* brows */const bz=.074-.28*max(0,X-.02);return min(d,cap(X,y,z,[.014,1.6445,.0875],[.046,1.6485,.0675],.0046,.0028)+.0015*(ns(x*160,y*60,z*60)-.5))};
  const hairF=(x,y,z)=>{const X=abs(x);let d=skull(x,y,z)-.0165+strand(x,y,z)*1.2;d=smax(d,line(z,X)+.006-y-.0*X,.008);/* tied behind */d=smin(d,smax(skull(x,y,z)-.013+strand(x,y,z),max(z+.012,1.59-y),.008),.012);d=smin(d,ell(x,y,z,[0,1.642,-.115],[.026,.026,.026])+strand(x,y,z),.02);d=smin(d,smin(cap(x,y,z,[0,1.63,-.125],[.012,1.53,-.142],.024,.03),cap(x,y,z,[.012,1.53,-.142],[.026,1.41,-.15],.03,.011),.02)+strand(x,y*.5,z)*1.6,.012);return min(d,cap(X,y,z,[.014,1.6475,.0865],[.045,1.6505,.0665],.0032,.002))};
  const beard=(x,y,z)=>{const X=abs(x),b=smin(skull(x,y,z),neck(x,y,z)+.012,.02);let d=b-.0095+strand(x*1.4,y*1.6,z)*.95-.012*bump(1.535,.025,y)*bump(.07,.04,z);const top=1.585+.03*ss(.035,.07,X)-.0;let c=max(y-top,-.012-z+.0,1.505-y);c=max(c,-(ell(x,y,z,[0,1.5615,.09],[.026,.0105,.03])));d=smax(d,c,.005);/* moustache */d=smin(d,cap(X,y,z,[.002,1.576,.0965],[.03,1.5655,.08],.0068,.0036)+strand(x*2,y,z)*.5,.004);return smax(d,z<.0?-.02-z:-1,.01)};
  return{skull,neck,face,eyeL,hairM,hairF,beard,eye,er}};
const HD=mkHead(0),HF=mkHead(1);
/* a cloth wound around the head: bands that lie across each other */
const band=(x,y,z,c,a,b,w,h,tx,tz)=>{const X=x-c[0],Z=z-c[2],Y=y-c[1]-X*tx-Z*tz,q=hypot(X/a,Z/b),d=(q-1)*min(a,b);return(hypot(d/w,Y/h)-1)*min(w,h)};
const turban=(x,y,z)=>{let d=ell(x,y,z,[0,1.71,-.016],[.09,.082,.106]);d=smax(d,1.672-.02*ss(.02,-.06,z)-y,.01);const B=[[1.69,.088,.105,.021,.026,.0,.16],[1.7,.089,.106,.021,.025,.24,.1],[1.704,.09,.107,.021,.025,-.26,.05],[1.728,.083,.099,.022,.024,.12,-.14],[1.73,.082,.098,.021,.023,-.16,-.1],[1.756,.066,.08,.024,.02,.05,.1]];for(const[cy,a,b,w,h,tx,tz]of B)d=smin(d,band(x,y,z,[0,cy,-.016],a,b,w,h,tx,tz),.007);
  const A=atan2(z+.016,x);d+=.0026*sin((y+x*.22*sin(A*2))*300+5*ns(A*3,y*20,1))+.0016*(ns(x*60,y*60,z*60)-.5);
  /* the loose end behind the left ear */const t=cl(0,1,(1.69-y)/.2),cx=.06+.012*t,cz=-.092-.028*t;const e=smax(hypot(max(abs(x-cx)-.024*(1+.5*t),0),z-cz-.005*sin((x-cx)*170))-.0065,max(1.49+.02*sin(x*90)-y,y-1.7),.006);return smin(d,e,.012)};
const cap_=(x,y,z)=>{const s=HD.skull(x,y,z);let d=s-.017-.0022*sin(atan2(z+.014,x)*44)*ss(1.77,1.73,y)+.0012*sin(y*420);d-=.01*ss(1.72,1.77,y);d=smax(d,1.665-.034*ss(.04,-.05,z)-y,.006);const b=max(s-.0245-.0025*sin(atan2(z+.014,x)*44),abs(y-1.684+.034*ss(.04,-.05,z))-.02);return smin(d,b,.006)};
const scarf=(x,y,z)=>{const A=atan2(z,x);let d=1e9;/* loops around the neck, wider and lower in front with every turn */for(const[cy,a,b,w,h,tx,tz,oz]of[[1.512,.088,.088,.022,.024,-.06,-.2,-.012],[1.492,.099,.098,.024,.024,.07,-.32,-.008],[1.468,.111,.108,.023,.023,-.1,-.42,-.002],[1.44,.116,.112,.02,.022,.09,-.5,.004]])d=smin(d,band(x,y,z,[0,cy,oz],a,b,w,h,tx,tz),.006);
  /* the corner that hangs in front, lying on the chest */const w=max(.004,(y-1.262)*.66),fz=.128+.05*ss(1.27,1.42,y)*0-.35*x*x/.1;const f=smax(abs(z-fz+.0045*sin((x*1.5+y*.7)*95)+.003*sin((x*-1.1+y)*130))-.007,max(abs(x+.01)-w,1.262-y,y-1.43),.008);d=smin(d,f,.012);
  /* fine creases that run along the turns */d+=.0022*sin((y-.36*max(0,z)+.05*sin(A*2+1))*310+2.2*ns(A*2.2,y*8,4));/* the end over the back */const t=cl(0,1,(1.5-y)/.26),cx=-.05-.02*t,cz=-.128-.03*bump(.4,.4,t);const e=smax(hypot(max(abs(x-cx)-.03*(1+.4*t),0),z-cz-.006*sin((x-cx)*140))-.007,max(1.27+.02*sin(x*60)-y,y-1.5),.008);return smin(d,e,.016)};
/* backpacks, bigger with each step. The back of the wearer is at z -.15 */
const pack=L=>(x,y,z)=>{const w=[.125,.14,.155,.165][L],h=[.15,.185,.21,.235][L],t=[.06,.075,.09,.1][L],cy=[1.29,1.27,1.26,1.27][L],cz=-.155-t;let d=rbox(x,y,z,[0,cy,cz],[w,h,t],.05)-.012*bump(cy-h*.25,h*.6,y);
  d+=.005*(ridge(x*11,y*9,z*11)-.4)+.0035*sin(y*70+3*ns(x*10,1,z*10))*bump(cy+h*.55,.03,y);/* lid */d=smin(d,rbox(x,y,z,[0,cy+h-.012,cz-.006],[w+.01,.04,t+.012],.03),.006);
  /* front pocket, side pockets */d=smin(d,rbox(x,y,z,[0,cy-h*.38,cz-t-.012],[w*.68,h*.42,.03],.02),.008);d=smin(d,rbox(x,y,z,[0,cy-h*.38+h*.32,cz-t-.02],[w*.7,h*.13,.03],.012),.003);if(L>0)d=smin(d,rbox(abs(x),y,z,[w+.014,cy-h*.35,cz],[.026,h*.4,t*.6],.02),.008);
  /* straps over the lid */d=min(d,max(rbox(abs(x),y,z,[w*.48,cy+.02,cz-.004],[.012,h+.035,t+.018],.01),-(cz-.0-z)*1-.0));
  if(L>1)d=min(d,cap(x,y,z,[-w-.03,cy+h+.075,cz],[w+.03,cy+h+.075,cz],.058,.058)+.004*sin(atan2(y-cy-h-.075,z-cz)*3+hypot(y-cy-h-.075,z-cz)*300)+(abs(abs(x)-w*.5)<.012?-.004:.002));/* a rolled blanket */
  if(L>2)d=min(d,cap(x,y,z,[-w*.8,cy-h-.045,cz],[w*.8,cy-h-.045,cz],.045,.045)+.003*ns(x*40,y*40,z*40));return d};
/* ---- triangles from a shape: one point per cell that the surface crosses, then pulled onto the surface ---- */
function mesh(f,bb,c){const[x0,y0,z0,x1,y1,z1]=bb,nx=Math.ceil((x1-x0)/c)+1,ny=Math.ceil((y1-y0)/c)+1,nz=Math.ceil((z1-z0)/c)+1,V=new Float32Array(nx*ny*nz).fill(9),B=6,id=(i,j,k)=>(k*ny+j)*nx+i;
  for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){const m=B*c/2,d=f(x0+i*c+m,y0+j*c+m,z0+k*c+m);if(abs(d)>B*c*.87*1.6+.012){if(d<0)for(let a=0;a<B;a++)for(let b=0;b<B;b++)for(let e=0;e<B;e++)if(i+a<nx&&j+b<ny&&k+e<nz)V[id(i+a,j+b,k+e)]=-9;continue}
    for(let e=0;e<B&&k+e<nz;e++)for(let b=0;b<B&&j+b<ny;b++)for(let a=0;a<B&&i+a<nx;a++)V[id(i+a,j+b,k+e)]=f(x0+(i+a)*c,y0+(j+b)*c,z0+(k+e)*c)}
  const at=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[];for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let sx=0,sy=0,sz=0,n=0;const v=(a,b,e)=>V[id(i+a,j+b,k+e)];const E=(a,b,e,p,q,r)=>{const u=v(a,b,e),w=v(p,q,r);if((u<0)==(w<0))return;const t=u/(u-w);sx+=a+(p-a)*t;sy+=b+(q-b)*t;sz+=e+(r-e)*t;n++};
    E(0,0,0,1,0,0);E(0,1,0,1,1,0);E(0,0,1,1,0,1);E(0,1,1,1,1,1);E(0,0,0,0,1,0);E(1,0,0,1,1,0);E(0,0,1,0,1,1);E(1,0,1,1,1,1);E(0,0,0,0,0,1);E(1,0,0,1,0,1);E(0,1,0,0,1,1);E(1,1,0,1,1,1);if(!n)continue;at[id(i,j,k)]=P.length/3;P.push(x0+(i+sx/n)*c,y0+(j+sy/n)*c,z0+(k+sz/n)*c)}
  const quad=(a,b,e,g,fl)=>{if(a<0||b<0||e<0||g<0)return;fl?I.push(a,b,e,a,e,g):I.push(a,e,b,a,g,e)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=V[id(i,j,k)]<0;if(s!=V[id(i+1,j,k)]<0)quad(at[id(i,j-1,k-1)],at[id(i,j,k-1)],at[id(i,j,k)],at[id(i,j-1,k)],s);if(s!=V[id(i,j+1,k)]<0)quad(at[id(i-1,j,k-1)],at[id(i-1,j,k)],at[id(i,j,k)],at[id(i,j,k-1)],s);if(s!=V[id(i,j,k+1)]<0)quad(at[id(i-1,j-1,k)],at[id(i,j-1,k)],at[id(i,j,k)],at[id(i-1,j,k)],s)}
  const e=c*.35;for(let q=0;q<2;q++)for(let i=0;i<P.length;i+=3){const g=grad(f,P[i],P[i+1],P[i+2],e),d=cl(-c,c,f(P[i],P[i+1],P[i+2]))*.8;P[i]-=g[0]*d;P[i+1]-=g[1]*d;P[i+2]-=g[2]*d}return{P,I}}
function grad(f,x,y,z,e){const a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e),l=hypot(a,b,c)||1;return[a/l,b/l,c/l]}
/* thin out to n triangles, keeping the folds; then a coarse version (same points) for far away */
function thin(m,f,n,c,far){const P=new Float32Array(m.P),I=new Uint32Array(m.I),N=new Float32Array(P.length);for(let i=0;i<P.length;i+=3){const g=grad(f,P[i],P[i+1],P[i+2],c*.7);N.set(g,i)}
  let[ix]=MO.simplifyWithAttributes(I,P,3,N,3,[.35,.35,.35],null,min(I.length,n*3),1,['Prune']);let[lo]=MO.simplifyWithAttributes(ix,P,3,N,3,[.15,.15,.15],null,min(ix.length,far*3),1,['Prune']);return{P,N,ix:[...ix],lo:[...lo]}}
/* ---- which bones move a point ---- */
const BN=['hips','spine','chest','neck','head','armL','foreL','handL','armR','foreR','handR','thighL','shinL','footL','thighR','shinR','footR','tail','sashT'],bi=Object.fromEntries(BN.map((k,i)=>[k,i]));
function weigh(B,mode,x,y,z){const w={},j=B.j,X=abs(x),s=x>=0?'L':'R',add=(k,v)=>{if(v>1e-3)w[k]=(w[k]||0)+v};
  const col=(v)=>{const a=ss(.96,1.1,y),b=ss(1.1,1.28,y),c=ss(1.47,1.53,y),d=ss(1.54,1.6,y);add('hips',v*(1-a));add('spine',v*a*(1-b));add('chest',v*b*(1-c));add('neck',v*c*(1-d));add('head',v*d)};
  if(mode=='head')return{head:1};if(mode=='chest')return{chest:1};if(mode=='scarf'){if(z<-.115&&y<1.46&&x<0){const t=ss(1.47,1.38,y);return{chest:1-t,tail:t}}const n=ss(1.44,1.52,y)*.6;return{chest:1-n,neck:n}}
  if(mode=='hand'){return{['hand'+s]:1}}
  if(mode=='sashT'){const t=ss(.985,.93,y)*(z>.1&&x>.05?1:0);return t?{hips:1-t,sashT:t}:{hips:1}}
  if(mode=='leg'||mode=='jacket'&&y<1.0&&X<.3){const pelvis=ss(.98,.82,y);let lg=mode=='leg'?pelvis:pelvis*.75;{const l=ss(-.035,.035,x),kn=ss(.56,.42,y),an=ss(.17,.075,y);for(const[q,v]of[['L',l],['R',1-l]]){const t=lg*v;add('thigh'+q,t*(1-kn));add('shin'+q,t*kn*(1-an));add('foot'+q,t*kn*an)}if(mode=='leg'){add('hips',1-lg);return w}col(1-lg);return w}}
  /* sleeves */const t=((X-j.S[0])*D0[0]+(y-j.S[1])*D0[1]),da=cap(X,y,z,j.S,j.W,.05,.03),dt=B.core(x,y,z),a=ss(-.05,.055,dt-da)*ss(-.045,.03,t+.02);col(1-a);const u=t-.285,el=ss(-.05,.05,u),wr=ss(.225,.262,u);add('arm'+s,a*(1-el));add('fore'+s,a*el*(1-wr));add('hand'+s,a*el*wr);return w}
/* ---- put together ---- */
const U=1/1.35,out=[],info={k:U,bones:BN,parts:{}};let off=0;
const Z={skin:0,eye:1,hair:2,head:3,scarf:4,jacket:5,vest:6,pouch:7,sash:8,trousers:9,boots:10,sole:11,hand:12,strap:13,pack:14,beard:15};
function part(name,layers,B,hide){const pos=[],nor=[],shade=[],zone=[],bone=[],wt=[],ix=[],lo=[],all=layers.map(l=>l.f);
  for(const l of layers){const t0=Date.now(),m=l.mesh||thin(mesh(l.f,l.bb,l.c),l.f,l.n,l.c,l.far??(l.n*.22|0)),others=[...all.filter(f=>f!=l.f),...(hide||[])],occ=[...all,...(hide||[])];
    const ins=new Float32Array(m.P.length/3),mapI=new Map();for(let i=0;i<ins.length;i++){let d=9;for(const f of others)d=min(d,f(m.P[i*3],m.P[i*3+1],m.P[i*3+2]));ins[i]=d}
    const cut=L=>{const r=[];for(let i=0;i<L.length;i+=3)if(min(9,max(ins[L[i]],ins[L[i+1]],ins[L[i+2]]))>-(l.cut||.005)||l.keep)r.push(L[i],L[i+1],L[i+2]);return r};
    const vi=i=>{let q=mapI.get(i);if(q==null){q=pos.length/3;mapI.set(i,q);const p=[m.P[i*3],m.P[i*3+1],m.P[i*3+2]],n=[m.N[i*3],m.N[i*3+1],m.N[i*3+2]];pos.push(...p);nor.push(...n);let o=0;for(const[h,w]of[[.012,1.1],[.03,.75],[.07,.45],[.14,.28]]){let d=9;for(const f of occ)d=min(d,f(p[0]+n[0]*h,p[1]+n[1]*h,p[2]+n[2]*h));o+=w*max(0,h-d)/h}
        shade.push(l.sh?l.sh(p):cl(.2,1,1-o*.42));zone.push(l.z);const w=Object.entries(weigh(B,l.w,...p)).sort((a,b)=>b[1]-a[1]).slice(0,4),s=w.reduce((a,e)=>a+e[1],0);for(let k=0;k<4;k++){bone.push(w[k]?bi[w[k][0]]:0);wt.push(w[k]?w[k][1]/s:0)}}return q};
    const a=cut(m.ix),b=cut(m.lo);for(const i of a)ix.push(vi(i));for(const i of b)lo.push(vi(i));console.log(name,Object.keys(Z)[l.z],'triangles',a.length/3,'far',b.length/3,(Date.now()-t0)+' ms')}
  const n=pos.length/3,buf=Buffer.alloc(Math.ceil((n*20+(ix.length+lo.length)*2)/4)*4);for(let i=0;i<n;i++){const o=i*20;for(let k=0;k<3;k++){buf.writeInt16LE(Math.round(cl(-2,2,pos[i*3+k]*U)*16000),o+k*2);buf.writeInt8(Math.round(cl(-1,1,nor[i*3+k])*127),o+6+k)}buf.writeUInt8(Math.round(shade[i]*255),o+9);buf.writeUInt8(zone[i],o+10);for(let k=0;k<4;k++){buf.writeUInt8(bone[i*4+k],o+12+k);buf.writeUInt8(Math.round(wt[i*4+k]*255),o+16+k)}}
  ix.concat(lo).forEach((v,i)=>buf.writeUInt16LE(v,n*20+i*2));info.parts[name]={o:off,nv:n,ni:ix.length,nl:lo.length};off+=buf.length;out.push(buf)}
/* eyeballs: a ring of points around the pupil, so the iris has a clean edge */
const eyeMesh=H=>{const P=[],N=[],ix=[],lo=[],R_=[0,.3,.42,.6,1.1,1.75];for(const s of[-1,1]){const b=P.length/3;R_.forEach((a,i)=>{for(let k=0;k<10;k++){const t=k/10*2*PI,n=[sin(a)*cos(t),sin(a)*sin(t),cos(a)];N.push(...n);P.push(s*H.eye[0]+n[0]*H.er,H.eye[1]+n[1]*H.er,H.eye[2]+n[2]*H.er)}});for(let i=0;i<R_.length-1;i++)for(let k=0;k<10;k++){const a=b+i*10+k,c=b+i*10+(k+1)%10,d=a+10,e=c+10;ix.push(a,d,e,a,e,c)}}return{P,N,ix,lo}};
const irisShade=H=>p=>{const a=Math.acos(cl(-1,1,(p[2]-H.eye[2])/H.er));return a<.36?.02:a<.5?.16:1};
const BD=[0,1].map(mk),HB=[-.13,1.44,-.16,.13,1.8,.15];
for(const F of[0,1]){const B=BD[F],H=[HD,HF][F],k=F?'f':'m',hid=[scarf];
  part('body_'+k,[{f:B.jacket,z:Z.jacket,bb:[-.64,.83,-.22,.64,1.6,.22],c:.0085,n:1900,w:'jacket'},{f:B.skirt,z:Z.jacket,bb:[-.24,.81,-.22,.24,1.05,.22],c:.0085,n:500,w:'jacket'},{f:B.vest,z:Z.vest,bb:[-.26,1.03,-.24,.26,1.5,.24],c:.008,n:1000,w:'jacket'},{f:B.pouch,z:Z.pouch,bb:[-.2,1.05,.04,.2,1.34,.2],c:.006,n:420,w:'chest'},{f:B.sash,z:Z.sash,bb:[-.24,.76,-.2,.24,1.09,.2],c:.0075,n:800,w:'sashT'},{f:B.trousers,z:Z.trousers,bb:[-.26,.17,-.2,.26,1.02,.2],c:.009,n:1500,w:'leg',cut:.03},{f:B.boots,z:Z.boots,bb:[-.2,0,-.14,.2,.31,.22],c:.006,n:800,w:'leg'},{f:B.sole,z:Z.sole,bb:[-.2,-.02,-.14,.2,.05,.23],c:.006,n:260,w:'leg'},{f:B.hand,z:Z.hand,bb:[-.7,.78,-.09,.7,1.08,.09],c:.0045,n:1100,w:'hand',far:120},{f:B.strap,z:Z.strap,bb:[-.16,1.08,-.22,.16,1.55,.2],c:.006,n:360,w:'jacket'}],B,hid);
  part('head_'+k,[{f:H.face,z:Z.skin,bb:HB,c:.0028,n:1700,w:F||1?'neckhead':'',far:260},{f:H.eyeL,mesh:eyeMesh(H),z:Z.eye,w:'head',sh:irisShade(H),keep:1}],B,hid);
  part('hair_'+k,[{f:F?H.hairF:H.hairM,z:Z.hair,bb:[-.12,1.36,-.21,.12,1.8,.13],c:.0042,n:F?900:800,w:'head'}],B,[H.face]);}
part('beard',[{f:HD.beard,z:Z.beard,bb:[-.1,1.48,-.05,.1,1.63,.14],c:.0032,n:520,w:'head'}],BD[0],[HD.face]);
part('turban',[{f:turban,z:Z.head,bb:[-.14,1.45,-.17,.14,1.82,.13],c:.005,n:1300,w:'head'}],BD[0],[HD.face]);
part('cap',[{f:cap_,z:Z.head,bb:[-.12,1.6,-.14,.12,1.81,.12],c:.0045,n:700,w:'head'}],BD[0],[HD.face]);
part('scarf',[{f:scarf,z:Z.scarf,bb:[-.17,1.23,-.2,.17,1.57,.17],c:.006,n:1500,w:'scarf'}],BD[0],[HD.face]);
for(let L=0;L<4;L++)part('pack'+L,[{f:pack(L),z:Z.pack,bb:[-.26,.9,-.42,.26,1.68,-.1],c:.0085,n:800+L*200,w:'chest'}],BD[0]);
/* where the joints are, in game units */
const u=a=>a.map(v=>+(v*U).toFixed(4));info.J=BD.map(B=>({hips:u([0,.95,-.004]),spine:u([0,1.06,-.01]),chest:u([0,1.2,-.015]),neck:u([0,1.485,-.022]),head:u([0,1.565,-.012]),armL:u(B.j.S),foreL:u(B.j.E),handL:u(B.j.W),thighL:u(B.j.H),shinL:u(B.j.K),footL:u(B.j.A),tail:u([-.05,1.45,-.13]),sashT:u([.12,.985,.13])}));
info.d=D0.slice(0,2);const all=Buffer.concat(out);fs.writeFileSync(path.join(R,'src/assets/we_body.bin'),all);fs.writeFileSync(path.join(R,'src/assets/we_body.json'),JSON.stringify(info));console.log('we_body.bin',all.length,'bytes');
