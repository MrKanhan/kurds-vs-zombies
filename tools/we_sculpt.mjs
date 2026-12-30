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
/* a ring of cloth or leather: c middle, a and b how wide, w and h how thick and high, tx and tz how crooked */
const band=(x,y,z,c,a,b,w,h,tx,tz)=>{const X=x-c[0],Z=z-c[2],Y=y-c[1]-X*tx-Z*tz,q=hypot(X/a,Z/b),d=(q-1)*min(a,b);return(hypot(d/w,Y/h)-1)*min(w,h)};
const mk=F=>{const j=J(F),q=F?.92:1;
  const core=(x,y,z)=>{let d=ell(x,y,z,[0,1.27,-.008],[.158*q,.2,.112*q]);d=smin(d,cap(abs(x),y,z,[0,1.428,-.014],[j.S[0]-.03,1.425,-.014],.062,.056),.09);d=smin(d,ell(x,y,z,[0,1.09,.004],[.138*q,.15,.1*q]),.08);d=smin(d,ell(x,y,z,[0,.95,-.006],[F?.172:.162,.12,.118]),.07);d=smin(d,cap(abs(x),y,z,[.1*q,1.45,-.022],[.03,1.52,-.02],.036,.045),.07);
    if(F)d=smin(d,ell(abs(x),y,z,[.066,1.272,.076],[.06,.062,.042]),.05);else d=smin(d,ell(abs(x),y,z,[.075,1.325,.062],[.085,.07,.045]),.05);return d};
  const arm=(x,y,z,a=0,b=0)=>smin(cap(abs(x),y,z,j.S,j.E,.053*q+a,.043*q+a),cap(abs(x),y,z,j.E,j.W,.042*q+a,.029*q+b),.03);
  const leg=(x,y,z,a=0,b=0)=>smin(cap(abs(x),y,z,j.H,j.K,.088+a,.056+a),cap(abs(x),y,z,j.K,j.A,.055+a,.04+b),.03);
  const along=(x,y,z,A,B)=>((abs(x)-A[0])*(B[0]-A[0])+(y-A[1])*(B[1]-A[1])+(z-A[2])*(B[2]-A[2]))/((B[0]-A[0])**2+(B[1]-A[1])**2+(B[2]-A[2])**2);
  const T=(x,y,z)=>smin(core(x,y,z),arm(x,y,z),.055);
  /* wrinkles of cloth: a few long ones that run across, and small ones between */
  const wr=(x,y,z,s=1)=>.011*(ridge(x*8*s+y*5*s,y*11*s-x*4*s,z*7*s+3)**2-.35)+.003*(ns(x*26*s,y*34*s,z*26*s)-.5);
  /* a pleat: round on top, sharp in the valley. n around, turned by noise */
  const pl=(a,n,q)=>abs(sin(a*n*.5+q))*1.57-1;
  const sg=x=>ss(-.03,.03,x)*2.3;
  /* the open front of the jacket: a V from the collar down into the sash */
  const vee=(x,y)=>abs(x)-(.006+.25*max(0,y-1.115));
  const shirt=(x,y,z)=>{const X=abs(x);let d=core(x,y,z)-.013+wr(x+5,y,z,1.2)*.45;d+=.0022*bump(0,.003,X-.017)*(z>0?1:0)*(X>.012?1:.0);if(z>0)for(let i=0;i<5;i++)d=min(d,ell(x,y,z,[0,1.15+i*.062,.118+.012*bump(1.28,.12,1.15+i*.062)-.02*ss(1.33,1.4,1.15+i*.062)],[.0055,.0055,.004]));
    {const n=hypot(x*.97,(z+.02))-.0625,top=1.494-.26*max(0,z);d=smin(d,max(abs(n)-.0042,abs(y-top+.02)-.02),.012);d=smax(d,y-top,.004);d=smax(d,-max(n+.0045,1.452-y),.003);if(z>0)d=smax(d,-max(.7*(X-.0015-.3*max(0,y-1.452)),1.452-y),.003)}d=smax(d,1.03-y,.01);d=max(d,-z-.06,vee(x,y)-.05-.2*ss(1.42,1.45,y));return d};
  /* the shirt shows again at the wrist */
  const cuffs=(x,y,z)=>{const X=abs(x),t=(X-j.W[0])*D0[0]+(y-j.W[1])*D0[1];return smax(cap(X,y,z,j.E,j.W,.05*q,.044*q)+.0009*sin(t*240),abs(t+.018)-.026,.008)};
  const jacket=(x,y,z)=>{const X=abs(x),t=along(x,y,z,j.S,j.E),u=along(x,y,z,j.E,j.W),A=atan2(z,X-.02);
    let b=core(x,y,z)-.0305-.024*bump(1.115,.055,y)*(1-ss(.16,.22,X));/* it is full above the sash */
    b+=.009*pl(atan2(z,x),15,2.4*ns(x*7,y*3,z*7)+sg(x))*bump(1.11,.06,y)+.0055*pl((y*.75+X*1.05)*62,2,2*ns(x*7,y*7,z*7))*bump(.15,.05,X)*bump(1.33,.08,y);
    let a=smin(cap(X,y,z,j.S,j.E,.074*q,.069*q),cap(X,y,z,j.E,j.W,.069*q,.06*q),.03);/* wide sleeves, creased at the elbow and pushed up a little at the wrist */
    a+=.0085*pl(t*15+.5*A,2,2.6*ns(x*11,y*11,z*11)+sg(x))*bump(.98,.3,t)*(z<.02?1:.55)+.008*pl(u*17-.4*A,2,2.4*ns(x*10+4,y*10,z*10)+sg(x))*(bump(.05,.25,u)*.8+bump(.86,.2,u));
    let d=smin(b,a,.05)+wr(x+sg(x),y,z)*.9;d=smax(d,(X-j.W[0])*D0[0]+(y-j.W[1])*D0[1]+.03,.008);
    {const c=max(cap(X,y,z,j.E,j.W,.064*q,.0605*q),abs((X-j.W[0])*D0[0]+(y-j.W[1])*D0[1]+.042)-.013);d=smin(d,c,.004)}
    d=smax(d,1.04-y,.01);{const n=hypot(x*.95,(z+.02))-.071;d=smax(d,-max(n,1.46-y),.01)}/* neck hole */
    if(z>-.02)d=smax(d,-vee(x,y)-(z<.02?ss(.02,-.02,z)*.06:0),.006);return max(d,-(core(x,y,z)-.0135-(a<b?-.02:0)))};
  /* a sewn band along the open front and round the neck */
  const trim=(x,y,z)=>{if(z<-.03&&y<1.4)return 1;const b=core(x,y,z)-.0305-.024*bump(1.115,.055,y),v=z>0?abs(vee(x,y)-.011)-.0125:1;let d=max(abs(b+.001)-.0065,v,1.05-y);const n=hypot(x*.95,z+.02)-.071;d=min(d,max(abs(n-.004)-.0055,abs(y-1.475+.12*max(0,z))-.021,z>.045?1:-1));return d-.0015};
  const vest=(x,y,z)=>{/* kulanja: a short dark vest, open in front */const X=abs(x);let d=core(x,y,z)-.03;d=smax(d,-(cap(X,y,z,[j.S[0]+.012,1.44,-.012],[j.S[0]+.03,1.3,-.012],.078,.07)),.01);d=smax(d,1.085+.012*cos(x*16)-y,.008);d=smax(d,y-1.47,.01);{const n=hypot(x*.9,z+.012)-.092;d=smax(d,-max(n,1.4-y),.01)}if(z>0)d=smax(d,.03+max(0,y-1.18)*.16-X,.006);d=smax(d,-(core(x,y,z)-.017),.002);return d};
  const SR=y=>[(.187+.007*bump(1.03,.05,y))*(F?.98:1),.151+.006*bump(1.03,.05,y)];
  const sash=(x,y,z)=>{const a=atan2(z,x),[p,r]=SR(y),n=oval(x,z,p,r);/* many turns of a long cloth: each roll lies a bit crooked over the last */
    const tw=y+.010*sin(a+.5)+.006*sin(2*a+1.3),v=tw*41.5+.55*ns(a*1.3,y*5,3);let d=abs(n+.012)-.0225-.0095*(abs(sin(v*PI))*1.5-1)-.002*sin(v*31);d+=.003*(ns(a*9,y*30,2)-.5);
    d=smin(d,band(x,y,z,[0,1.045,0],p+.013,r+.013,.013,.017,.16,.05),.007);d=smin(d,band(x,y,z,[0,1.03,0],p+.012,r+.012,.012,.016,-.2,-.04),.007);
    d=smax(d,abs(y-1.04-.008*sin(a+.7))-.083,.016);
    /* the knot and the two ends that hang down on the left hip */d=smin(d,ell(x,y,z,[.128,1.035,.14],[.034,.03,.027])+.004*sin((x+y)*150),.014);
    const tl=(ax,az,bx,by,bz,w)=>{const t=cl(0,1,(1.03-y)/(1.03-by)),cx=mix(ax,bx,t),cz=mix(az,bz,t);return smax(hypot(max(abs(x-cx)-w*(.55+.6*t),0),z-cz-.006*sin((x-cx)*150))-.0065,max(by+.008*sin(x*260)-y,y-1.035),.005)};d=smin(d,min(tl(.12,.158,.112,.74,.192,.03),tl(.15,.142,.172,.80,.165,.026)),.008);return d};
  /* very wide trousers (shalwar): full from the hip, widest at the knee, falling over the gathered ankle */
  const TR=[[1.0,.098,.128,.092,-.004],[.9,.112,.15,.1,-.002],[.72,.124,.162,.117,.006],[.52,.121,.155,.133,.018],[.34,.108,.132,.13,.004],[.235,.094,.112,.124,-.012],[.175,.074,.086,.119,-.018],[.135,.052,.058,.116,-.02],[.09,.049,.056,.115,-.021],[.0,.049,.056,.115,-.021]];
  const tr=y=>{let i=0;while(i<TR.length-2&&y<TR[i+1][0])i++;const A=TR[i],B=TR[i+1],t=cl(0,1,(A[0]-y)/(A[0]-B[0])),h=t*t*(3-2*t)*.6+t*.4;return A.map((v,k)=>mix(v,B[k],h))};
  const trousers=(x,y,z)=>{const X=abs(x),[,a,b,cx,cz]=tr(y),A=atan2((z-cz)/b,(X-cx)/a),k=x>0?0:1.9,n=hypot((X-cx)/a,(z-cz)/b);
    let l=(n-1)*min(a,b)*.94;/* pleats from the waist down, a second set that starts at the ankle, and the bag that folds over the cuff */
    const w1=1.7*ns(A*1.1+k,y*3.2,k+1),lo=ss(.42,.16,y),mid=bump(.6,.24,y);
    l+=.0135*pl(A,9,w1*1.6+k)*(1-lo)*ss(1.0,.86,y)*(.6+.5*mid)+.011*pl(A,17,w1*1.2+k)*lo*(y>.15?1:.45)+.0085*pl(y*42+1.1*sin(A+k)+2.2*ns(A*1.3,y*4,k+5),2,0)*bump(.27,.085,y);
    l+=.005*pl(y*21+1.5*sin(A*1.0+k)+z*7,2,2*ns(x*6,y*5,z*6))*bump(.5,.13,y)*(z<.02?1.1:.45);
    let d=smin(l,ell(x,y,z,[0,.955,-.004],[F?.19:.18,.13,.14])+.006*pl(atan2(z,x),21,ns(x*9,y*2,z*9)*2)*ss(.86,.96,y),.05);d=smin(d,cap(x,y,z,[0,.83,.03],[0,.80,-.05],.075,.085),.07);d+=wr(x+k,y+.3,z,.75)*.55;
    d=smax(d,.082-y,.008);d=smin(d,max(hypot((X-.115)/.0555,(z+.021)/.063)*.0555-.0555,abs(y-.112)-.013),.005);return smax(d,y-1.02,.01)};
  /* the long dress, its wide sleeves, and the narrow trousers under it */
  const skirtR=y=>{const t=cl(0,1,(1.04-y)/.80);return[.158+.028*ss(0,.16,t)+.135*t,.128+.03*ss(0,.16,t)+.128*t]};
  const dress=(x,y,z)=>{const X=abs(x),A=atan2(z,x),t=along(x,y,z,j.S,j.E),u=along(x,y,z,j.E,j.W);let b=core(x,y,z)-.017+wr(x,y,z)*.6;b=smax(b,1.0-y,.01);const[p,r]=skirtR(y),n=(hypot(x/p,z/r)-1)*min(p,r),h=ss(1.03,.4,y);
    let s=n+(.004+.0135*h)*pl(A,15,1.9*ns(A*1.4+3,y*1.7,1)+.3)+.006*h*sin(A*9+y*5);s=max(s,-s-.0145);s=smax(s,.185+.006*sin(A*6)-y,.004);s=smax(s,y-1.06,.01);
    let a=smin(cap(X,y,z,j.S,j.E,.062*q,.056*q),cap(X,y,z,j.E,j.W,.056*q,.098*q),.03);a+=.006*pl(t*13,2,2*ns(x*11,y*11,z*11))*bump(1,.4,t)+.010*pl(atan2(z,(X-j.W[0])*D0[1]-(y-j.W[1])*D0[0]),9,1.5*ns(x*8,y*8,z*8)+sg(x))*ss(.2,1,u);
    a=smax(a,(X-j.W[0])*D0[0]+(y-j.W[1])*D0[1]+.0,.006);a=smax(a,-smax(cap(X,y,z,j.E,j.W,.04,.084*q),-((X-j.W[0])*D0[0]+(y-j.W[1])*D0[1]+.13),.01),.004);
    let d=smin(b,a,.04);{const n=hypot(x*.9,z+.004)-.079-.02*max(0,z)*8;d=smax(d,-max(n,1.43-y),.008)}return min(d,s)};
  const under=(x,y,z)=>{const X=abs(x);let d=cap(X,y,z,[.112,.42,.0],[.114,.1,-.022],.085,.05)+.005*pl(atan2(z,X-.113),13,ns(x*9,y*6,z*9)*2);return smax(smax(d,.082-y,.006),y-.36,.01)};
  /* a belt of coins */
  const coins=(x,y,z)=>{const a=atan2(z,x),p=.19,r=.158,n=(hypot(x/p,z/r)-1)*r;let d=max(abs(n)-.004,abs(y-1.045)-.013);const N=24,s=PI*2/N,b=(floor(a/s)+.5)*s,cx=cos(b)*(p+.005),cz=sin(b)*(r+.005);const e=hypot(x-cx,z-cz);d=min(d,max(abs(n-.004)-.0045,hypot(e,y-1.021)-.0195));return d};
  const foot=(x,y,z,a=0)=>{const X=abs(x);let d=smin(cap(X,y,z,[.114,.3,-.03],[.114,.1,-.026],.054+a,.047+a),cap(X,y,z,[.114,.056,-.052],[.123,.047,.105],.046+a,.042+a),.045);d=smin(d,ell(X,y,z,[.127,.044,.142],[.047+a,.036+a,.052+a]),.03);d=smin(d,ell(X,y,z,[.118,.1,.03],[.036+a,.04+a,.06+a]),.04);return d};
  const boots=(x,y,z)=>{const X=abs(x);/* a low woven shoe with a round, slightly raised toe */let d=foot(x,y,z);d=smin(d,ell(X,y,z,[.125,.056,.168],[.03,.022,.03]),.03);d+=.0016*sin(z*260)*bump(.1,.05,z)*(y>.05?1:0);{const r=hypot((X-.115)/.052,(z+.022)/.058);d=smin(d,max(abs(foot(x,y,z,.002))-.004,abs(y-.093)-.006),.004)}d=smax(d,.014-y,.004);return smax(d,y-.1-.02*ss(.0,-.06,z),.006)};
  const sole=(x,y,z)=>{let d=foot(x,.05,z,.005);const gr=.004*max(0,sin(z*170));d=smax(d,y-.026-.012*ss(-.02,-.06,z)*0,.005);d=smax(d,.0+gr*(y<.012?1:0)-y,.003);return d};
  /* a hand that holds something as thick as a grip. X = along the arm, T = to the thumb (forward), P = into the palm */
  const PX=[-D0[1]*-1,-D0[0]*1,0];const hand=(x,y,z)=>{const X=abs(x)-j.W[0],Y=y-j.W[1],Z=z-j.W[2],a=X*D0[0]+Y*D0[1],t=Z,p=X*D0[1]-Y*D0[0]*1,pp=p;/* p>0 is towards the body: (-.766,-.643)*/
    let d=rbox(a,t,pp,[.05,.0,.004],[.043,.04,.0135],.013);d=smin(d,cap(a,t,pp,[-.03,0,0],[.02,0,.002],.0275*q,.026*q),.025);d=smin(d,ell(a,t,pp,[.035,.026,.012],[.03,.019,.015]),.02);
    for(let i=0;i<4;i++){const T0=.0315-i*.0205,l=[.045,.049,.046,.037][i],r=[.0098,.0102,.0098,.0086][i],A=[.09-(i==3?.006:0),T0,.003],B=[A[0]+l*.62,T0*.97,A[2]+l*.72],C=[B[0]-.012,T0*.94,B[2]+l*.62],E=[C[0]-.02,T0*.92,C[2]+.004];let f=min(cap(a,t,pp,A,B,r*1.06,r),cap(a,t,pp,B,C,r,r*.94),cap(a,t,pp,C,E,r*.94,r*.82));d=i?smin(d,f,.0055):smin(d,f,.0055)}
    const f=min(cap(a,t,pp,[.028,.034,.01],[.062,.05,.03],.0145,.0118),cap(a,t,pp,[.062,.05,.03],[.082,.036,.05],.0115,.0095));return smin(d,f,.012)};
  return{j,core,T,arm,leg,shirt,cuffs,jacket,trim,vest,sash,trousers,dress,under,coins,boots,sole,hand,SR}};
/* ---- heads ---- */
const mkHead=F=>{const skull=(x,y,z)=>{const X=abs(x);let d=ell(x,y,z,[0,1.668,-.014],[.0745,.089,.094]);d=smin(d,ell(x,y,z,[0,1.602,.022],[F?.055:.059,.082,.064]),.04);d=smin(d,ell(X,y,z,[.02,1.566,.032],[F?.03:.037,.03,.045]),.035);d=smin(d,ell(x,y,z,[0,F?1.541:1.538,.069],[F?.016:.022,.016,.016]),.03);d=smin(d,ell(X,y,z,[.042,1.606,.05],[.021,.018,.022]),.025);return d};
  const neck=(x,y,z)=>smin(cap(x,y,z,[0,1.44,-.03],[0,1.565,-.012],F?.051:.06,F?.046:.054),ell(x,y,z,[0,1.44,-.02],[.11,.05,.075]),.05);
  const eye=[.0312,1.6285,.0665],er=.0132;
  const face=(x,y,z)=>{const X=abs(x);let d=smin(skull(x,y,z),neck(x,y,z),.03);d=smin(d,cap(X,y,z,[.013,1.646,.081],[.047,1.647,.062],F?.006:.0095,F?.006:.0085),.016);d=smax(d,-ell(X,y,z,[.0315,1.627,.091],[.021,.0135,.019]),.014);
    /* lids around the eye */{let l=hypot(X-eye[0],y-eye[1],z-eye[2])-er-.0032;const o=abs(y-eye[1]-.0008)-(.0052+.0012*bump(0,.008,X-eye[0]));l=smax(l,-max(o,abs(X-eye[0])-.0125),.002);d=smin(d,l,.007)}
    let n=smin(cap(x,y,z,[0,1.636,.084],[0,1.594,F?.0985:.107],F?.0065:.0075,F?.0085:.011),ell(X,y,z,[F?.0098:.0115,1.589,F?.093:.096],[F?.0065:.0075,.0062,.0092]),.01);n=smin(n,ell(x,y,z,[0,1.584,.092],[.008,.006,.009]),.008);d=smin(d,n,.011);d=smax(d,-ell(X,y,z,[.0066,1.5815,.099],[.0032,.003,.0045]),.003);
    d=smin(d,ell(x,y,z,[0,1.5655,F?.088:.087],[F?.021:.023,.0055,.0095]),.008);d=smin(d,ell(x,y,z,[0,1.5555,F?.0855:.085],[F?.018:.019,F?.0068:.006,.0095]),.007);d=smax(d,-ell(x,y,z,[0,1.5607,.0975],[.0235,.0013,.008]),.002);
    d+=.002*bump(.034,.006,X-(1.59-y)*.25)*bump(1.578,.018,y)*(z>0?1:0);/* the line beside the mouth */
    const ey=(y-1.611)*1.1,ez=(z+.012)*1.1+ey*.2,ex=X-.0745-(.005*ss(1.59,1.64,y))-.27*max(0,.004-ez);/* the ear: a plate that opens to the back, a rolled rim, a second ridge, the hollow, the lobe */
    const e=hypot(ey/.0305,ez/(.0165+.0035*ss(-.015,.02,ey)-.004*ss(-.012,-.03,ey))),fr=ss(.0145,.006,ez+.35*max(0,-ey));let r=max(abs(ex)-.0032,(e-1)*.0165);r=smin(r,hypot((e-.9)*.0165,ex-.0034)-.0031*fr-.0004,.0025);r=smin(r,hypot((e-.5)*.0165,ex-.002)-.0026*ss(.006,-.003,ez),.003);r=smax(r,-ell(ex,ey,ez,[.0062,-.0035,.004],[.0075,.0095,.0068]),.0025);r=smin(r,ell(ex,ey,ez,[.0015,-.004,.0135],[.0042,.0065,.0042]),.004);r=smin(r,ell(ex,ey,ez,[.0012,-.0285,.0055],[.0042,.0085,.0075]),.006);d=smin(d,r,.0055);return smax(d,1.455-y,.01)};
  const eyeL=(x,y,z)=>hypot(abs(x)-eye[0],y-eye[1],z-eye[2])-er;
  const line=(z,X)=>1.689-.05*ss(.055,.02,z)-.075*ss(.02,-.03,z)+.012*ss(.02,.05,X)*ss(.03,.06,z);
  const strand=(x,y,z)=>.0032*(ridge(x*70,y*16,z*62)-.5)+.004*(ns(x*22,y*10,z*22)-.5);
  const hairM=(x,y,z)=>{const X=abs(x);let d=skull(x,y,z)-.0125+strand(x,y,z)-.006*bump(1.74,.03,y)*(z>0?1:0);d=smax(d,line(z,X)-y,.006);d=smin(d,smax(smin(skull(x,y,z),neck(x,y,z),.03)-.006+strand(x,y,z)*.6,max(z+.03,1.55-y),.008),.01);d=smax(d,-(hypot((y-1.612)/.034,(z+.012)/.021)-1)*.02-(X<.06?1:0),.004);
    return d};
  const hairF=(x,y,z)=>{const X=abs(x);let d=skull(x,y,z)-.0165+strand(x,y,z)*1.2;d=smax(d,line(z,X)+.006-y-.0*X,.008);/* tied behind */d=smin(d,smax(skull(x,y,z)-.013+strand(x,y,z),max(z+.012,1.59-y),.008),.012);d=smin(d,ell(x,y,z,[0,1.642,-.115],[.026,.026,.026])+strand(x,y,z),.02);d=smin(d,smin(cap(x,y,z,[0,1.63,-.125],[.012,1.53,-.142],.024,.03),cap(x,y,z,[.012,1.53,-.142],[.026,1.41,-.15],.03,.011),.02)+strand(x,y*.5,z)*1.6,.012);return d};
  const beard=(x,y,z)=>{const X=abs(x),b=smin(skull(x,y,z),neck(x,y,z)+.012,.02);let d=b-.005-.006*ss(1.565,1.54,y)+strand(x*1.4,y*1.6,z)*.95-.011*bump(1.535,.025,y)*bump(.07,.04,z);const top=1.5485+.027*ss(.03,.066,X);let c=max(y-top,-.012-z+.0,1.505-y);c=max(c,-(ell(x,y,z,[0,1.5615,.09],[.026,.0105,.03])));d=smax(d,c,.005);return smax(d,z<.0?-.02-z:-1,.01)};
  return{skull,neck,face,eyeL,hairM,hairF,beard,eye,er}};
const HD=mkHead(0),HF=mkHead(1);
/* the wound cloth of the head (jamana): a long folded cloth laid around the head turn over turn, each turn a flat strip with creases along it, crossing the one below. G 0 as people wear it, 1 thicker, 2 thicker still around a steel cap */
const strip=(x,y,z,[cy,a,b,w,h,tx,tz],q)=>{const Z_=z+.016,Y=y-cy-x*tx-Z_*tz-.004*sin(3*atan2(Z_,x)+q*2),d=(hypot(x/a,Z_/b)-1)*min(a,b)+.55*Y*(Y>0?1:.35),c=.0021*(abs(sin(Y*330+q*1.7+.9*sin(2*atan2(Z_,x)+q)))-.4);const u=abs(d-.0)-w-c,v=abs(Y)-h;return hypot(max(u+.004,0),max(v+.004,0))+min(max(u,v)+.004,0)-.004};
const turbanG=G=>(x,y,z)=>{y+=.006-.05*min(0,z+.02);const g=[0,.011,.013][G],A=atan2(z+.016,x);let d=ell(x,y,z,[0,1.702,-.016],[.088+g*.4,.08+g*(G==2?1.4:.9),.104+g*.4])-.0022*(abs(sin((x*.8+z*.6)*150+2*sin(A)))-.4);d=smax(d,1.68-y,.01);
  const B=[[1.688,.0925,.1105,.0085,.0165,.13,.12],[1.698,.0965,.1145,.009,.0165,-.17,.06],[1.709,.0995,.1175,.009,.017,.2,.0],[1.719,.1,.1175,.009,.0165,-.16,-.1],[1.731,.0975,.1145,.009,.0165,.1,-.14],[1.742,.0915,.107,.009,.015,-.12,.08],[1.752,.082,.095,.009,.014,.16,-.05]];if(G)B.push([1.693,.105,.123,.009,.0165,-.1,.13],[1.706,.109,.127,.009,.017,.17,.03],[1.72,.1095,.1275,.009,.017,-.15,-.06],[1.735,.106,.123,.009,.016,.12,-.1]);if(G==2)B.push([1.698,.115,.133,.009,.017,.12,.1],[1.713,.118,.136,.009,.017,-.16,.0],[1.728,.116,.134,.009,.016,.1,-.12]);
  let r=1e9;B.forEach((b,i)=>{r=min(r,strip(x,y,z,b,i))});r+=.0012*(ns(x*50,y*50,z*50)-.5);d=min(d,r);
  /* the loose end behind the left ear, and a short one */const E=(x0,z0,x1,z1,y1,w)=>{const t=cl(0,1,(1.7-y)/(1.7-y1)),cx=mix(x0,x1,t),cz=mix(z0,z1,t);return smax(hypot(max(abs(x-cx)-w*(1+.35*t),0),z-cz-.007*sin((x-cx)*130+t*2))-.0065,max(y1+.018*abs(sin(x*150))-y,y-1.71),.005)};d=smin(d,E(.072,-.088,.098,-.128,1.40,.027),.012);if(G)d=smin(d,E(-.02,-.13,-.035,-.158,1.44,.03),.012);return d};
const pl_=v=>abs(sin(v))*1.57-1,turban=turbanG(0),steel=(x,y,z)=>{let d=ell(x,y,z,[0,1.722,-.016],[.097,.106,.114]);d=min(d,ell(x,y,z,[0,1.829,-.016],[.012,.012,.012]));return smax(d,1.71-y,.004)};
/* a flowered cloth over the hair of a woman, crossed under the chin at the back, its ends on the back and one shoulder */
const scarfF=(x,y,z)=>{const X=abs(x),s=HF.skull(x,y,z),A=atan2(z,x);let d=min(s-.021,ell(x,y,z,[0,1.66,-.075],[.07,.085,.07]))+.004*pl_((y*.8-z*1.1)*34+2*ns(x*9,y*9,z*9))*ss(.05,-.02,z);/* open in front: the face, and a line of hair above it */const f=max((hypot(X/.0775,(y-1.612)/.105)-1)*.08,.012-z);d=smax(d,-f,.006);d=smax(d,1.545-y,.02);
  d=smin(d,ell(x,y,z,[0,1.53,-.075],[.068,.04,.045])+.004*pl_(x*70+y*30),.03);for(const[cy,a,b,w,h,tx,tz]of[[1.512,.082,.088,.017,.022,.1,-.25],[1.492,.092,.095,.018,.022,-.12,-.3]])d=smin(d,band(x,y,z,[0,cy,-.012],a,b,w,h,tx,tz)+.0025*pl_(y*150+A*3),.01);
  const t=cl(0,1,(1.52-y)/.36),cz=-.118-.045*bump(.35,.4,t),w=.05+.075*t;const e=smax(hypot(max(X-w,0),z-cz-.009*sin(x*62+1)-.03*X*X/.02)-.007,max(1.17+.35*X+.006*sin(x*200)-y,y-1.53),.008);return smin(d,e,.02)};
/* a small cap sewn with coins */
const capF=(x,y,z)=>{const s=HF.skull(x,y,z),lo=1.700-.035*ss(.05,-.06,z);let d=smax(s-.021,lo-y,.005);d=min(d,max(s-.025,abs(y-lo-.012)-.009));const a=atan2(z+.014,x),N=26,q=PI*2/N,b=(floor(a/q)+.5)*q;const r=.0965;return d+.0*r*b};
const capCoins=(x,y,z)=>{const s=HF.skull(x,y,z),lo=1.700-.035*ss(.05,-.06,z),a=atan2(z+.014,x),q=PI*2/20,u=(a/q-floor(a/q)-.5)*q*.095,v=(y-lo+.004);return min(max(abs(s-.0255)-.003,hypot(u,v)-.0118),max(abs(s-.0255)-.002,abs(y-lo-.026)-.0025))};
const cap_=(x,y,z)=>{const s=HD.skull(x,y,z);let d=s-.0135;d=smax(d,1.665-.034*ss(.04,-.05,z)-y,.006);const b=max(s-.0165,abs(y-1.675+.034*ss(.04,-.05,z))-.0085);return smin(d,b,.003)};
const scarf=(x,y,z)=>{const A=atan2(z,x);let d=1e9;/* loops around the neck, wider and lower in front with every turn */for(const[cy,a,b,w,h,tx,tz,oz]of[[1.512,.088,.088,.022,.024,-.06,-.2,-.012],[1.492,.099,.098,.024,.024,.07,-.32,-.008],[1.468,.111,.108,.023,.023,-.1,-.42,-.002],[1.44,.116,.112,.02,.022,.09,-.5,.004]])d=smin(d,band(x,y,z,[0,cy,oz],a,b,w,h,tx,tz),.006);
  /* the corner that hangs in front, lying on the chest */const w=max(.004,(y-1.262)*.66),fz=.128+.05*ss(1.27,1.42,y)*0-.35*x*x/.1;const f=smax(abs(z-fz+.0045*sin((x*1.5+y*.7)*95)+.003*sin((x*-1.1+y)*130))-.007,max(abs(x+.01)-w,1.262-y,y-1.43),.008);d=smin(d,f,.012);
  /* fine creases that run along the turns */d+=.0022*sin((y-.36*max(0,z)+.05*sin(A*2+1))*310+2.2*ns(A*2.2,y*8,4));/* the end over the back */const t=cl(0,1,(1.5-y)/.26),cx=-.05-.02*t,cz=-.128-.03*bump(.4,.4,t);const e=smax(hypot(max(abs(x-cx)-.03*(1+.4*t),0),z-cz-.006*sin((x-cx)*140))-.007,max(1.27+.02*sin(x*60)-y,y-1.5),.008);return smin(d,e,.016)};
/* bags, bigger with each step: two woven ones, a woven one with a rolled blanket, a leather one. The back of the wearer is at z -.16 */
const PK=[[.115,.12,.045,1.2],[.14,.16,.062,1.22],[.16,.195,.075,1.23],[.158,.215,.09,1.25]];
const pack=L=>(x,y,z)=>{const[w,h,t,cy]=PK[L],cz=-.165-t;let d=rbox(x,y,z,[0,cy,cz],[w,h,t],.05)-(L<3?.02:.01)*bump(cy-h*.35,h*.55,y);d+=(L<3?.009:.004)*(ridge(x*9,y*8,z*9)-.4)+.004*pl_(x*42+2*ns(x*9,y*5,z*9))*bump(cy+h*.9,.04,y);
  /* the flap */d=smin(d,smax(rbox(x,y,z,[0,cy+h*.45,cz-.008],[w+.007,h*.62,t+.007],.045),-(z-cz-t*1.2),.01)+.003*(ns(x*20,y*20,3)-.5),.004);
  if(L==3)d=smin(d,rbox(x,y,z,[0,cy-h*.45,cz-t-.012],[w*.62,h*.4,.028],.02),.006);if(L==3)d=smin(d,rbox(abs(x),y,z,[w+.014,cy-h*.35,cz],[.028,h*.42,t*.6],.02),.006);
  if(L==2)d=min(d,cap(x,y,z,[-w-.04,cy+h+.045,cz+.01],[w+.04,cy+h+.045,cz+.01],.052,.052)+.004*sin(atan2(y-cy-h-.045,z-cz)*3+hypot(y-cy-h-.045,z-cz)*300));return d};
const packStrap=L=>{const P=pack(L);return(x,y,z)=>{const[w]=PK[L];const d=max(abs(abs(x)-w*.5)-.0125,abs(P(x,y,z)-.001)-.0045);return d}};
/* the shoulder straps lie on what the person wears: over the shoulder, down the chest and under the arm to the bag. W 0 the suit, 1 the dress */
const strapOn=(B,W)=>(x,y,z)=>{const X=abs(x),b=B.core(x,y,z)-(W?.0295:.0335);let c=W?min(B.dress(x,y,z),B.vest(x,y,z)):B.jacket(x,y,z);c=smin(c,b+.004,.012);const d=max(abs(c-.0022)-.0042,abs(X-(.1+.02*ss(1.3,1.44,y)+(z>0?.08*ss(1.3,1.12,y):0)))-.0155-(z>0?.007*bump(1.2,.07,y):0));return smax(d,1.13-y,.003)};
const tass=L=>(x,y,z)=>{/* tassels under the woven bags */const[w,h,t,cy]=PK[L],cz=-.165-t,s=.034,i=cl(-3,3,Math.round(x/s));return cap(x,y,z,[i*s,cy-h-.008,cz],[i*s,cy-h-.062,cz-.004],.0065,.01)+.0015*sin(x*900)};
/* leather for bullets. The belt lies over the sash */
const belt=(x,y,z)=>{const[p,r]=BD[0].SR(1.045);return smax(abs((hypot(x/(p+.019),z/(r+.019))-1)*(r+.019))-.0055,abs(y-1.045-.006*sin(atan2(z,x)+1))-.021,.004)};
const beltP=(x,y,z)=>{const[p,r]=BD[0].SR(1.045),a=atan2(z,x),N=18,q=PI*2/N,b=(floor(a/q)+.5)*q,cx=cos(b)*(p+.034),cz=sin(b)*(r+.034),l=hypot(cos(b)/p,sin(b)/r),nx=cos(b)/p/l,nz=sin(b)/r/l,U=(x-cx)*-nz+(z-cz)*nx,W=(x-cx)*nx+(z-cz)*nz,Y=y-1.041-.006*sin(a+1);if(abs(abs(b)-PI/2)<q*.6&&b>0)return max(rbox(U,Y,W,[0,.004,-.006],[.026,.024,.005],.004),-rbox(U,Y,W,[0,.004,-.006],[.015,.014,.02],.003));return min(rbox(U,Y,W,[0,-.002,0],[.0215,.027,.0125],.007),rbox(U,Y,W,[0,.016,.0015],[.023,.012,.0145],.006))};
/* a belt of bullets across the chest. s 1: over the left shoulder, -1: over the right */
const bandS=(s,B=BD[0])=>(x,y,z)=>{const u=x*s,v=(u*.62-(y-1.24)*.785)-.012,c=B.core(x,y,z)-.038-.004*(s>0?1:0);return smax(abs(c)-.0055,abs(v)-.0245-.0*z,.004)};
const bandB=(s,B=BD[0])=>(x,y,z)=>{const u=x*s,v=(u*.62-(y-1.24)*.785)-.012,l=u*.785+(y-1.24)*.62,c=B.core(x,y,z)-.047-.004*(s>0?1:0),P=.0165,k=(l/P-floor(l/P)-.5)*P;if(y>1.44||y<1.08)return 1;return smax(hypot(k,c)-.0066*(v<-.012?.72:1),abs(v+.004)-.029,.004)};
const bandC=B=>{const a=bandS(1,B),b=bandS(-1,B);return(x,y,z)=>min(a(x,y,z),b(x,y,z))},bandE=B=>{const a=bandB(1,B),b=bandB(-1,B),c=bandS(1,B);return(x,y,z)=>min(a(x,y,z),smax(b(x,y,z),-(c(x,y,z)-.012),.002))};
/* chest rig: four long pouches for magazines, small ones at the side, a wide strap over each shoulder */
const rigP=(x,y,z)=>{const X=abs(x),P=(cx,cy,cz,w,h,t,ry)=>{const c=cos(ry),s=sin(ry),a=(X-cx)*c-(z-cz)*s,b=(X-cx)*s+(z-cz)*c;return min(rbox(a,y,b,[0,cy,0],[w,h,t],.012),rbox(a,y,b,[0,cy+h*.6,.003],[w+.0025,h*.45,t+.003],.009),rbox(a,y,b,[0,cy+h*.15,t+.004],[.007,h*.5,.004],.003))};return min(P(.038,1.205,.158,.032,.062,.021,.08),P(.108,1.205,.133,.03,.06,.02,.55),P(.166,1.19,.06,.03,.045,.022,1.25))-.0015*ns(x*40,y*40,z*40)};
const rigS=B=>(x,y,z)=>{const X=abs(x),c=B.core(x,y,z)-.037;let d=max(abs(c)-.0065,abs(X-(.075+.045*ss(1.26,1.44,y)))-.02,1.2-y);d=min(d,max(abs(c)-.006,abs(y-1.2)-.045));return smax(d,y-1.6,.004)};
/* a curved dagger in the sash */
const dagS=(x,y,z)=>{/* sheath */const t=cl(0,1,(1.10-y)/.2),cx=-.045-.055*t-.05*t*t,cz=.172+.008*t;return smax(hypot((x-cx)/1.0,(z-cz)*1.7)-(.021-.009*t),abs(y-1.0)-.1,.006)-.0*x};
const dagH=(x,y,z)=>min(cap(x,y,z,[-.043,1.105,.172],[-.03,1.175,.176],.0105,.009),cap(x,y,z,[-.047,1.182,.176],[-.012,1.176,.177],.0095,.0095),cap(x,y,z,[-.066,1.104,.171],[-.02,1.108,.173],.007,.007));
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
const BN=['hips','spine','chest','neck','head','armL','foreL','handL','armR','foreR','handR','thighL','shinL','footL','thighR','shinR','footR','tail','sashT','pack','skF','skB','trL','trR'],bi=Object.fromEntries(BN.map((k,i)=>[k,i]));
let name_='';function weigh(B,mode,x,y,z){const w={},j=B.j,X=abs(x),s=x>=0?'L':'R',add=(k,v)=>{if(v>1e-3)w[k]=(w[k]||0)+v};
  const col=(v)=>{const a=ss(.96,1.1,y),b=ss(1.1,1.28,y),c=ss(1.47,1.53,y),d=ss(1.54,1.6,y);add('hips',v*(1-a));add('spine',v*a*(1-b));add('chest',v*b*(1-c));add('neck',v*c*(1-d));add('head',v*d)};
  if(mode=='head')return{head:1};if(mode=='turban'){const t=ss(1.6,1.48,y)*(z<-.08?1:0);return{head:1-t*.65,neck:t*.4,chest:t*.25}}if(mode=='headF'){const t=ss(1.56,1.47,y);return{head:1-t,neck:t*.4*(y>1.44?1:0),chest:t*(y>1.44?.6:1)}}if(mode=='chest')return{chest:1};if(mode=='scarf'){if(z<-.115&&y<1.46&&x<0){const t=ss(1.47,1.38,y);return{chest:1-t,tail:t}}const n=ss(1.44,1.52,y)*.6;return{chest:1-n,neck:n}}
  if(mode=='dress'&&y<1.02&&X<.36&&y<1.02-(X-.2)*0){const lg=ss(1.0,.84,y);{/* the skirt is moved by two boards, one in front and one behind, that the legs push away */const f=ss(-.13,.13,z);add('skF',lg*f);add('skB',lg*(1-f))}add('hips',1-lg);return w}
  if(mode=='pack')return{pack:1};if(mode=='hand'){return{['hand'+s]:1}}
  if(mode=='hips')return{hips:.6,spine:.4};if(mode=='sashT'){const t=ss(.99,.92,y)*(z>.1&&x>.05?1:0),k=ss(1.02,1.11,y)*.6;if(!t)return{hips:1-k,spine:k};return t?{hips:1-t,sashT:t}:{hips:1}}
  if(mode=='leg'||mode=='shoe'){const pelvis=ss(1.0,.78,y);let lg=mode=='shoe'?1:pelvis;{const m=.022+.07*ss(.6,.82,y),l=ss(-m,m,x),kn=mode=='shoe'?1:ss(.61,.40,y),an=mode=='shoe'?ss(.135,.07,y):0;const bg=mode=='shoe'||name_=='under'?0:ss(.2,.33,y)*ss(.68,.5,y)*.45;/* the bag of the wide trousers swings after the leg */for(const[q,v]of[['L',l],['R',1-l]]){add('tr'+q,lg*v*bg);const t=lg*v*(1-bg);add('thigh'+q,t*(1-kn));add('shin'+q,t*kn*(1-an));add('foot'+q,t*kn*an)}add('hips',1-lg);return w}}
  /* sleeves */const t=((X-j.S[0])*D0[0]+(y-j.S[1])*D0[1]),da=cap(X,y,z,j.S,j.W,.05,.03),dt=B.core(x,y,z),a=ss(-.05,.055,dt-da)*ss(-.045,.03,t+.02);col(1-a);const u=t-.285,el=ss(-.05,.05,u),wr=ss(.225,.262,u);add('arm'+s,a*(1-el));add('fore'+s,a*el*(1-wr));add('hand'+s,a*el*wr);return w}
/* ---- put together ---- */
const U=1/1.35,out=[],info={k:U,bones:BN,parts:{},zones:{}};let off=0;
/* zones 0 to 15 are the old ones, 16 and up are new */
const Z={skin:0,eye:1,hair:2,head:3,scarf:4,jacket:5,vest:6,pouch:7,sash:8,trousers:9,boots:10,sole:11,hand:12,strap:13,pack:14,beard:15,shirt:16,trim:17,gold:18,steel:19,dress:20};
/* which limb a piece of cloth is wrapped around: 0 the body, 1 left arm, 2 right arm, 3 left leg, 4 right leg. Byte 11 of a corner */
const grp=(B,l,x,y,z)=>{const X=abs(x),j=B.j;if(l.w=='leg'||l.w=='shoe')return y<.8||l.w=='shoe'?x>=0?3:4:0;if(l.w=='hand')return x>=0?1:2;if(l.w=='jacket'||l.w=='dress'){const t=(X-j.S[0])*D0[0]+(y-j.S[1])*D0[1];if(t>.0&&cap(X,y,z,j.S,j.W,.05,.03)<B.core(x,y,z)+.004&&(l.w!='dress'||cap(X,y,z,j.S,j.W,.05,.09)<.03))return x>=0?1:2}return 0};
function part(name,layers,B,hide){if(only&&!name.startsWith(only))return;const pos=[],nor=[],shade=[],zone=[],gr=[],bone=[],wt=[],ix=[],lo=[],all=layers.map(l=>l.f);
  for(const l of layers){const t0=Date.now(),m=l.mesh||thin(mesh(l.f,l.bb,l.c),l.f,l.n,l.c,l.far??(l.n*.22|0)),others=[...all.filter(f=>f!=l.f),...(hide||[])],occ=[...all,...(hide||[])];
    const ins=new Float32Array(m.P.length/3),mapI=new Map();for(let i=0;i<ins.length;i++){let d=9;for(const f of others)d=min(d,f(m.P[i*3],m.P[i*3+1],m.P[i*3+2]));ins[i]=d}
    const cut=L=>{const r=[];for(let i=0;i<L.length;i+=3)if(min(9,max(ins[L[i]],ins[L[i+1]],ins[L[i+2]]))>-(l.cut||.005)||l.keep)r.push(L[i],L[i+1],L[i+2]);return r};
    const vi=(i,G)=>{const key=i*8+G;let q=mapI.get(key);if(q==null){q=pos.length/3;mapI.set(key,q);gr.push(G);const p=[m.P[i*3],m.P[i*3+1],m.P[i*3+2]],n=[m.N[i*3],m.N[i*3+1],m.N[i*3+2]];pos.push(...p);nor.push(...n);let o=0;for(const[h,w]of[[.012,1.1],[.03,.75],[.07,.45],[.14,.28]]){let d=9;for(const f of occ)d=min(d,f(p[0]+n[0]*h,p[1]+n[1]*h,p[2]+n[2]*h));o+=w*max(0,h-d)/h}
        shade.push(l.sh?l.sh(p):cl(.2,1,1-o*.42));zone.push(l.z);name_=l.nm||'';const w=Object.entries(weigh(B,l.w,...p)).sort((a,b)=>b[1]-a[1]).slice(0,4),s=w.reduce((a,e)=>a+e[1],0);for(let k=0;k<4;k++){bone.push(w[k]?bi[w[k][0]]:0);wt.push(w[k]?w[k][1]/s:0)}}return q};
    const a=cut(m.ix),b=cut(m.lo);const put=(L,o)=>{for(let i=0;i<L.length;i+=3){let c=[0,0,0];for(let k=0;k<3;k++)for(let e=0;e<3;e++)c[e]+=m.P[L[i+k]*3+e]/3;const G=grp(B,l,...c);for(let k=0;k<3;k++)o.push(vi(L[i+k],G))}};put(a,ix);put(b,lo);console.log(name,Object.keys(Z)[l.z],'triangles',a.length/3,'far',b.length/3,(Date.now()-t0)+' ms')}
  const n=pos.length/3,buf=Buffer.alloc(Math.ceil((n*20+(ix.length+lo.length)*2)/4)*4);for(let i=0;i<n;i++){const o=i*20;for(let k=0;k<3;k++){buf.writeInt16LE(Math.round(cl(-2,2,pos[i*3+k]*U)*16000),o+k*2);buf.writeInt8(Math.round(cl(-1,1,nor[i*3+k])*127),o+6+k)}buf.writeUInt8(Math.round(shade[i]*255),o+9);buf.writeUInt8(zone[i],o+10);buf.writeUInt8(gr[i],o+11);for(let k=0;k<4;k++){buf.writeUInt8(bone[i*4+k],o+12+k);buf.writeUInt8(Math.round(wt[i*4+k]*255),o+16+k)}}
  ix.concat(lo).forEach((v,i)=>buf.writeUInt16LE(v,n*20+i*2));info.parts[name]={o:off,nv:n,ni:ix.length,nl:lo.length};off+=buf.length;out.push(buf)}
/* eyeballs: a ring of points around the pupil, so the iris has a clean edge */
const eyeMesh=H=>{const P=[],N=[],ix=[],lo=[],R_=[0,.3,.42,.6,1.1,1.75];for(const s of[-1,1]){const b=P.length/3;R_.forEach((a,i)=>{for(let k=0;k<10;k++){const t=k/10*2*PI,n=[sin(a)*cos(t),sin(a)*sin(t),cos(a)];N.push(...n);P.push(s*H.eye[0]+n[0]*H.er,H.eye[1]+n[1]*H.er,H.eye[2]+n[2]*H.er)}});for(let i=0;i<R_.length-1;i++)for(let k=0;k<10;k++){const a=b+i*10+k,c=b+i*10+(k+1)%10,d=a+10,e=c+10;ix.push(a,d,e,a,e,c)}}return{P,N,ix,lo}};
const irisShade=H=>p=>{const a=Math.acos(cl(-1,1,(p[2]-H.eye[2])/H.er));return a<.36?.02:a<.5?.16:1};
const BD=[0,1].map(mk),HB=[-.13,1.44,-.16,.13,1.8,.15];
const only=process.argv[2];
for(const F of[0,1]){const B=BD[F],H=[HD,HF][F],k=F?'f':'m';
  const feet=[{f:B.boots,z:Z.boots,bb:[-.2,0,-.14,.2,.16,.22],c:.0055,n:520,w:'shoe'},{f:B.sole,z:Z.sole,bb:[-.2,-.02,-.14,.2,.05,.23],c:.006,n:200,w:'shoe'},{f:B.hand,z:Z.hand,bb:[-.7,.78,-.09,.7,1.08,.09],c:.0045,n:850,w:'hand',far:110}];
  part('body_'+k,[{f:B.jacket,z:Z.jacket,bb:[-.64,.83,-.22,.64,1.6,.22],c:.0075,n:2000,w:'jacket',far:360},{f:B.trim,z:Z.trim,bb:[-.16,1.03,-.2,.16,1.52,.2],c:.005,n:360,w:'jacket',far:90},{f:B.shirt,z:Z.shirt,bb:[-.2,1.02,-.12,.2,1.54,.2],c:.0042,n:620,w:'jacket',far:90},{f:B.cuffs,z:Z.shirt,bb:[-.64,.83,-.1,.64,1.1,.1],c:.006,n:160,w:'jacket',far:0},{f:B.sash,z:Z.sash,bb:[-.26,.7,-.22,.26,1.15,.24],c:.0065,n:1050,w:'sashT',far:190},{f:B.trousers,z:Z.trousers,bb:[-.3,.06,-.24,.3,1.04,.24],c:.0085,n:2400,w:'leg',cut:.03,far:460},...feet],B);
  part('head_'+k,[{f:H.face,z:Z.skin,bb:HB,c:.0023,n:2700,w:'neckhead',far:260},{f:H.eyeL,mesh:eyeMesh(H),z:Z.eye,w:'head',sh:irisShade(H),keep:1}],B,[]);
  part('hair_'+k,[{f:F?H.hairF:H.hairM,z:Z.hair,bb:[-.12,1.36,-.21,.12,1.8,.13],c:.0042,n:F?800:700,w:'head'}],B,[H.face]);
  if(F)part('dress',[{f:B.dress,z:Z.dress,bb:[-.7,.16,-.36,.7,1.55,.36],c:.0095,n:2900,w:'dress',cut:.03,far:500},{f:B.under,z:Z.trousers,bb:[-.22,.06,-.14,.22,.38,.14],c:.007,n:260,w:'leg',nm:'under',far:70},{f:B.vest,z:Z.vest,bb:[-.26,1.04,-.24,.26,1.5,.24],c:.007,n:650,w:'jacket',far:130},{f:B.coins,z:Z.gold,bb:[-.22,.98,-.2,.22,1.08,.2],c:.0042,n:800,w:'hips',far:70},...feet],B)}
part('beard',[{f:HD.beard,z:Z.beard,bb:[-.1,1.46,-.05,.1,1.63,.14],c:.0032,n:520,w:'head'}],BD[0],[HD.face]);
part('turban',[{f:turbanG(0),z:Z.head,bb:[-.17,1.37,-.19,.17,1.84,.15],c:.0042,n:2300,w:'turban',far:280}],BD[0],[HD.face]);
part('turban2',[{f:turbanG(1),z:Z.head,bb:[-.19,1.37,-.2,.19,1.86,.17],c:.0046,n:2500,w:'turban',far:280}],BD[0],[HD.face]);
part('turban3',[{f:turbanG(2),z:Z.head,bb:[-.19,1.37,-.2,.19,1.86,.18],c:.0046,n:2500,w:'turban',far:280},{f:steel,z:Z.steel,bb:[-.12,1.7,-.15,.12,1.86,.12],c:.005,n:260,w:'head',far:80}],BD[0],[HD.face]);
part('cap',[{f:cap_,z:Z.head,bb:[-.12,1.6,-.14,.12,1.81,.12],c:.0045,n:600,w:'head'}],BD[0],[HD.face]);
part('cap_f',[{f:capF,z:Z.head,bb:[-.12,1.6,-.14,.12,1.81,.12],c:.0045,n:420,w:'head'},{f:capCoins,z:Z.gold,bb:[-.13,1.63,-.15,.13,1.76,.13],c:.0032,n:400,w:'head',far:50}],BD[1],[HF.face]);
part('scarf_f',[{f:scarfF,z:Z.scarf,bb:[-.2,1.12,-.24,.2,1.8,.13],c:.006,n:1300,w:'headF',far:240}],BD[1],[HF.face]);
part('scarf',[{f:scarf,z:Z.scarf,bb:[-.17,1.23,-.2,.17,1.57,.17],c:.006,n:1000,w:'scarf'}],BD[0],[HD.face]);
for(let L=0;L<4;L++)part('pack'+L,[{f:pack(L),z:Z.pack,bb:[-.26,.9,-.42,.26,1.68,-.1],c:.0085,n:460+L*110,w:'pack'},{f:packStrap(L),z:Z.strap,bb:[-.17,.94,-.42,.17,1.6,.2],c:.0062,n:300,w:'pack'},...(L<3?[{f:tass(L),z:Z.pack,bb:[-.13,.92,-.3,.13,1.1,-.17],c:.0055,n:200,w:'pack',far:0}]:[])],BD[0]);
part('rig1',[{f:belt,z:Z.strap,bb:[-.24,.99,-.2,.24,1.1,.2],c:.0055,n:260,w:'hips',far:60},{f:beltP,z:Z.pouch,bb:[-.26,.99,-.22,.26,1.1,.22],c:.005,n:900,w:'hips',far:160}],BD[0]);
for(const F of[0,1]){const B=BD[F],q=F?'_f':'';part('rig2'+q,[{f:bandC(B),z:Z.strap,bb:[-.22,1.05,-.2,.22,1.56,.2],c:.0055,n:480,w:'jacket',far:110},{f:bandE(B),z:Z.gold,bb:[-.2,1.06,-.2,.2,1.46,.2],c:.0036,n:900,w:'jacket',far:0}],B);
  part('rig3'+q,[{f:F?(x,y,z)=>rigP(x/.95,y,(z-.006)/.97):rigP,z:Z.pouch,bb:[-.24,1.1,-.02,.24,1.3,.22],c:.0048,n:760,w:'chest',far:150},{f:rigS(B),z:Z.strap,bb:[-.22,1.12,-.2,.22,1.6,.2],c:.006,n:420,w:'jacket',far:100}],B);
  part('straps_'+(F?'f':'m'),[{f:strapOn(B,0),z:Z.strap,bb:[-.24,1.08,-.22,.24,1.6,.22],c:.0052,n:420,w:'jacket',far:100}],B)}
part('straps_d',[{f:strapOn(BD[1],1),z:Z.strap,bb:[-.24,1.08,-.22,.24,1.6,.22],c:.0052,n:420,w:'jacket',far:100}],BD[1]);
part('dagger',[{f:dagS,z:Z.pouch,bb:[-.2,.87,.12,.05,1.13,.21],c:.0045,n:160,w:'hips',far:0},{f:dagH,z:Z.gold,bb:[-.09,1.07,.14,.02,1.21,.2],c:.0042,n:150,w:'hips',far:0}],BD[0]);
/* where the joints are, in game units */
const u=a=>a.map(v=>+(v*U).toFixed(4));info.J=BD.map(B=>({hips:u([0,.95,-.004]),spine:u([0,1.06,-.01]),chest:u([0,1.2,-.015]),neck:u([0,1.485,-.022]),head:u([0,1.565,-.012]),armL:u(B.j.S),foreL:u(B.j.E),handL:u(B.j.W),thighL:u(B.j.H),shinL:u(B.j.K),footL:u(B.j.A),tail:u([-.05,1.45,-.13]),sashT:u([.12,.985,.13]),pack:u([0,1.42,-.15]),skF:u([0,.94,.0]),skB:u([0,.94,.0]),trL:u(B.j.K),trR:u([-B.j.K[0],B.j.K[1],B.j.K[2]])}));
/* who does not know the bones after number 18 may use these instead */info.par={pack:'chest',skF:'hips',skB:'hips',trL:'shinL',trR:'shinR'};
info.d=D0.slice(0,2);info.zones=Z;const all=Buffer.concat(out);fs.writeFileSync(path.join(R,'src/assets/we_body.bin'),all);fs.writeFileSync(path.join(R,'src/assets/we_body.json'),JSON.stringify(info));console.log('we_body.bin',all.length,'bytes');
