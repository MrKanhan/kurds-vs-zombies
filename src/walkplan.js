/* ---------- walking: where houses, streets and containers stand. Made from numbers only, so the phone and the server agree on every place ---------- */
/* every settlement: [name, map x, map y, size]. 3 = city, 2 = town, 1 = village */
const wkTowns=(()=>{let L;return()=>L??=[...Object.values(CITY).map(c=>[c.n,c.x,c.y,3]),...TOWN.map(t=>[t[0],t[1],t[2],2]),...TOWN2.map(t=>[t[0],t[1],t[2],1])].map(([n,x,y,s])=>({n,x:x*WKK,z:y*WKK,s,r:[0,90,150,420][s]}))})();
const wkTownAt=(x,z,m=0)=>wkTowns().find(t=>Math.hypot(t.x-x,t.z-z)<t.r+m);
/* one piece of land: h = houses {id,x,z,a: quarter turns,w,d,k,s: seed}, c = containers {id,x,z,y: height over the floor,k,h: house number}. All in world units */
const wkPlans=new Map(),wkFk=(x,z)=>Math.floor(x/256)*4096+Math.floor(z/256);
/* is there a base close to this place? */
let wkPinG=null;function wkPinNear(x,z,r){if(!ON&&Math.hypot(HOMEPIN.x*WKK-x,HOMEPIN.y*WKK-z)<r)return HOMEPIN;if(!wkPinG||wkPinG.n!=PINS.length){wkPinG=new Map();wkPinG.n=PINS.length;for(const p of PINS){const k=wkFk(p.x*WKK,p.y*WKK);wkPinG.get(k)?.push(p)||wkPinG.set(k,[p])}}
  for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const L=wkPinG.get(wkFk(x+a*256,z+b*256));if(L)for(const p of L)if(Math.hypot(p.x*WKK-x,p.y*WKK-z)<r)return p}return null}
/* slow random hills between 0 and 1: where woods are */
const wkVn=(x,z)=>{const H=(i,j)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296},i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,u=f*f*(3-2*f),v=g*g*(3-2*g),a=H(i,j),b=H(i+1,j),c=H(i,j+1),d=H(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
/* ---- streets and houses of a town ("wc"). Every piece of land in a town has one street along x and one along z that run on through the pieces beside it, and four quarters between them where the houses stand.
   Houses never cross the edge of their piece. All sizes in world units; turns a are quarter turns: a 0 looks to +z, 1 to +x, 2 to -z, 3 to -x ---- */
const WCS=2.9,WCT=.24,WCR=WCS/8;/* one storey, the thickness of a wall, one step of a stair */
const wcH=(a,b,c=0)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)+Math.imul(c|0,1442695041)|0;h=Math.imul(h^h>>>13,1274126177);return(h^h>>>16)>>>0};
const wcTurn=(a,x,z)=>[[x,z],[z,-x],[-x,-z],[-z,x]][a&3];
/* the town a piece of land belongs to, or nothing */
const wcTm=new Map(),wcTown=(i,j)=>{const k=i*8192+j;let t=wcTm.get(k);if(t===undefined){if(wcTm.size>9000)wcTm.clear();t=wkTownAt((i+.5)*WKC,(j+.5)*WKC,20)||null;wcTm.set(k,t)}return t};
/* the street of row or column i: c = its middle, w = half its width, m = 2 main street, 1 side street, 0 path. ax 0: it runs along z at x = c. ax 1: it runs along x at z = c */
function wcSt(t,ax,i){const m0=Math.floor((ax?t.z:t.x)/WKC),h=wcH(i,ax+7,t.x),n=Math.abs(i-m0),off=(h%9)-4;if(t.s==1)return{c:(i+.5)*WKC+off,w:n||ax?1.5:2.3,m:n?0:1};const m=!n||t.s==3&&n%3==0?2:1;return{c:(i+.5)*WKC+off*(m>1?.6:1),w:m>1?(t.s==3?5.2:4.3):(t.s==3?3.5:3.1),m}}
const wcWalk=t=>t.s>1?1.5:.7;/* the pavement */
/* the four quarters: rectangles between the pavement and the edge */
function wcQuart(t,i,j){const X=wcSt(t,0,i),Z=wcSt(t,1,j),b=wcWalk(t),e=.6,L=[];for(const u of[-1,1])for(const v of[-1,1]){const x=X.c+u*(X.w+b),z=Z.c+v*(Z.w+b);L.push({u,v,x,z,lx:u<0?x-i*WKC-e:(i+1)*WKC-e-x,lz:v<0?z-j*WKC-e:(j+1)*WKC-e-z})}return L}
/* a clear place for something special: {x,z: middle,a: quarter turns, the front looks at the street,w: along the street,d: deep}, or null. Nothing else stands there */
const wcLot=(i,j)=>{const l=wcLot0(i,j);return l&&!wkPinNear(l.x,l.z,34)?l:null};
function wcLot0(i,j){const t=wcTown(i,j);if(!t)return null;const i0=Math.floor(t.x/WKC),j0=Math.floor(t.z/WKC),h=wcH(i,j,t.z);if(!(t.s>1&&i==i0+1&&j==j0)&&h%12)return null;const q=wcQuart(t,i,j)[h>>>9&3],X=wcSt(t,0,i),Z=wcSt(t,1,j),zz=Z.w>=X.w,x=q.x+q.u*q.lx/2,z=q.z+q.v*q.lz/2;if(Math.hypot(x-t.x,z-t.z)>t.r*.85)return null;return{x,z,a:zz?(q.v>0?2:0):(q.u>0?3:1),w:zz?q.lx:q.lz,d:zz?q.lz:q.lx,q:h>>>9&3}}
/* which houses: [kind, how often]. v village house, y house with a walled yard, b flats, s shops, g garage, c school, - an empty lot */
const WCK={3:[[['b',46],['s',38],['y',4],['g',5],['-',7]],[['b',25],['s',16],['y',27],['g',9],['v',13],['-',10]]],2:[[['s',42],['b',22],['y',18],['v',10],['g',5],['-',3]],[['s',9],['b',8],['y',36],['v',28],['g',9],['-',10]]],1:[[['v',52],['y',30],['s',7],['g',4],['-',7]],[['v',48],['y',26],['g',4],['-',22]]]};
const wcPick=(T,q)=>{let s=0;for(const e of T)s+=e[1];s*=q;for(const e of T)if((s-=e[1])<=0)return e[0];return T[0][0]};
/* a new house by kind, from nine numbers between 0 and 1. w,d: its size, fl: storeys, yd: how deep the yard before it is, lw: how wide the yard, os: side of the outer stair, dm: 0 worn, 1 with holes, 2 a corner fell down, 3 only broken walls left */
function wcNew(t,k,in_,r){const q=[];for(let i=0;i<8;i++)q.push(r());const hf=v=>Math.round(v*2)/2,h={k,w:9,d:8,fl:1,yd:0,s:q[6]*1e9|0,t:t.s};
  if(k=='v')Object.assign(h,{w:hf(7+q[0]*3),d:hf(6+q[1]*2),fl:q[2]<.16?2:1});if(k=='y')Object.assign(h,{w:hf(9+q[0]*3),d:hf(6.5+q[1]*2),yd:hf(6+q[3]*3),fl:q[2]<(t.s>1?.42:.12)?2:1});
  if(k=='b')Object.assign(h,{w:hf(9.5+q[0]*3.5),d:hf(9+q[1]*2.5),fl:t.s==3?(in_?3+(q[2]*2.9|0):2+(q[2]*2.6|0)):2+(q[2]*1.9|0)});if(k=='s')Object.assign(h,{w:hf(7+q[0]*4),d:hf(8+q[1]*2.5),fl:t.s==1?1:1+(q[2]*(in_?2.99:2.2)|0)});
  if(k=='g')Object.assign(h,{w:hf(8+q[0]*2),d:hf(7.5+q[1]*1.5)});if(k=='c')Object.assign(h,{w:21,d:10,yd:hf(6+q[3]*2),fl:2});
  h.dm=q[4]<.46?0:q[4]<.74?1:q[4]<.92?2:3;if(k=='c'&&h.dm>2)h.dm=1;if(h.dm==3)h.fl=Math.min(2,h.fl);h.gap=t.s==1?1.5+q[5]*4:in_?(q[5]<.6?.06:.9+q[5]*1.2):q[5]<.3?.06:1+q[5]*2.4;return h}
/* rooms, stairs and places for things inside a house, in its own space: middle at 0,0, floor at 0, door to +z. X,Z: inner half sizes. st: 1 stair inside along the back wall, 2 outside: on the side os of the house, or before it in the yard. sx: where it starts, m: 1 or -1 for mirrored along x.
   hz: the wall between the hall at the back and the rooms, or null. rm: [x from, x to] of each room, dr: the room with the front door, sp: corners where a container can stand [storey,x,z,turn] */
function wcLay(h){if(h.L)return h.L;const r=rng(h.s),X=h.w/2-WCT,Z=h.d/2-WCT,st=h.fl>1||'bsc'.includes(h.k)?1:2,hz=st==1?-Z+2.4:null,n=h.k=='g'?1:h.k=='c'?4:h.k=='b'||h.k=='s'?(h.w>=10.5?3:2):h.w>=9.5&&st==1?3:2,m=r()<.5?1:-1,sx=-X+.8,rm=[],dr=n==3?1:n==4?1:r()<.5&&n>1?1:0,sp=[],zb=hz==null?-Z:hz+.14;
  let a=-X;for(let i=0;i<n;i++){const e=i==n-1?X:-X+2*X*(i+1)/n+(r()-.5)*.5;rm.push([a,e-(i==n-1?0:.07)]);a=e+.07}
  const L=h.L={X,Z,st,hz,rm,dr,m,sx,zb,sp,H:h.fl*WCS,cut:[]};wcCuts(h,L);
  for(let f=0;f<(h.dm==3?1:h.fl);f++)for(const[x0,x1]of rm)for(const[x,z,q]of[[x0+.5,Z-.5,2],[x1-.5,Z-.5,2],[x0+.5,zb+.5,0],[x1-.5,zb+.5,0]])if(!wcGone(L,x,z,f*WCS))sp.push([f,x,z,q]);return L}
/* what is broken away: boxes [x0,x1,z0,z1,y0,y1]. ramp: the heap you can walk up {x0,x1,z: its foot} */
function wcCuts(h,L){const r=rng(h.s^40503),C=L.cut,W=h.w/2,D=h.d/2,q=[];for(let i=0;i<12;i++)q.push(r());
  if(h.dm==1){const u=q[0]<.5?-1:1;if(q[1]<.5){const z=(q[2]-.5)*(D-1.4),a=W*u;C.push([a-.6,a+.6,z-.65,z+.65,.0,1.95],[a-.6,a+.6,z-.2,z+1.05,.75,2.35])}else{const e=L.rm[u<0?0:L.rm.length-1],x=(e[0]+e[1])/2;C.push([x-.95,x+.8,L.Z-2.6,L.Z-1,L.H-.5,L.H+.3],[x-.4,x+1.15,L.Z-2.2,L.Z-.6,L.H-.5,L.H+.3])}
    if(h.fl>1&&q[3]<.6){const x=(q[4]-.5)*W;C.push([x-.8,x+.9,D-.6,D+.2,(h.fl-1)*WCS+1,(h.fl-1)*WCS+2.7],[x-1.3,x+.3,D-.6,D+.2,(h.fl-1)*WCS+1.7,(h.fl-1)*WCS+3.6])}}
  if(h.dm==2){const n=L.rm.length,u=n==2?(L.dr?-1:1):q[0]<.5?-1:1,e=L.rm[u<0?0:n-1],bx=e[1]-e[0]+WCT,x0=u<0?-W-.3:W-bx,x1=u<0?-W+bx:W+.3,zc=D-2.95,far=D+1.6;C.push([x0,x1,zc,far,.02,99]);L.ramp={x0:Math.max(x0,-W),x1:Math.min(x1,W),z:D+.55,u};/* one room: a way in stays free beside the heap */if(n==1)u<0?L.ramp.x1=-W*.1:L.ramp.x0=W*.1;
    if(h.fl>1)C.push([u<0?x0:x0-1.2-q[1],u<0?x1+1.2+q[1]:x1,zc-.7-q[2],far,(h.fl-1)*WCS+.5+q[3]*.6,99]);if(h.fl>2)C.push([u<0?x0:x0-.5-q[4]*.5,u<0?x1+.5+q[4]*.5:x1,zc-.35,far,(h.fl-2)*WCS+.9+q[5]*.8,99],[u<0?x0:x0-2.2-q[6],u<0?x1+2.2+q[6]:x1,zc-1.6,far,h.fl*WCS-.9,99])}
  if(h.dm==3){const xs=[-W-.3,-W*.3+(q[0]-.5),W*.34+(q[1]-.5),W+.3],zs=[-D-.3,(q[2]-.5)*2,D+1.6],hi=h.fl>1?(q[3]*6|0):-1;let n=0;for(let a=0;a<3;a++)for(let b=0;b<2;b++){const y=n==hi?WCS+.9+q[4]*1.2:[.7,1.3,1.9,2.4][(q[5+n]*4)|0];C.push([xs[a],xs[a+1],zs[b],zs[b+1],y,99]);n++}}}
const wcGone=(L,x,z,y)=>L.cut.some(c=>x>c[0]-.4&&x<c[1]+.4&&z>c[2]-.4&&z<c[3]+.4&&c[4]<y+.8&&c[5]>y-.1);
/* one piece of a town: t the town, h houses, c containers, w burnt cars {id,x,z,a}, st its two streets, lot the clear place. Numbers of houses and containers never change when a base comes and takes their place */
const wcBs=new Map(),WCFREE={t:null,h:[],c:[],w:[],st:null,lot:null};
function wcBlock(i,j){const t=wcTown(i,j);if(!t)return WCFREE;const pn=PINS.length+(ON?0:HOMEPIN.x);if(wcBs.pn!=pn||wcBs.size>1200)wcBs.clear();wcBs.pn=pn;const K=i+','+j;let p=wcBs.get(K);if(p)return p;const X=wcSt(t,0,i),Z=wcSt(t,1,j),l0=wcLot0(i,j),lot=l0&&wcLot(i,j),r=rng(wcH(i,j,99)),all=[];p={t,h:[],c:[],w:[],st:[X,Z],lot};
  /* the lot is still empty ground when a base stands on it */const lq=l0?l0.q:-1;
  wcQuart(t,i,j).forEach((q,qi)=>{const s=rng(r()*1e9|0),zz=Z.w!=X.w?Z.w>X.w:s()<.5,out=[];if(qi==lq)return;const hit=o=>out.some(e=>Math.abs(e.cx-o.cx)<e.ex+o.ex+.05&&Math.abs(e.cz-o.cz)<e.ez+o.ez+.05);
    /* first the street that is wider, then the other one behind the corner house */
    let first=0;for(const side of[0,1]){const alongX=zz==!side,len=alongX?q.lx:q.lz,deep=alongX?q.lz:q.lx;let u=side?first+.4+s()*1.2:0,g=0;for(let n=0;n<5;n++){const mx=q.x+q.u*(alongX?u:4),mz=q.z+q.v*(alongX?4:u),f=Math.hypot(mx-t.x,mz-t.z)/t.r,in_=f<(t.s==3?.45:.4);let k=wcPick(WCK[t.s][in_?0:1],s());if(!side&&!n&&t.s>1&&len>21.6&&wcH(i,j,qi+3)%37==0)k='c';const h=wcNew(t,k=='-'?'v':k,in_,s);if(k=='-')h.no=1;if(h.yd&&h.yd+h.d>deep-.3)h.yd=Math.max(3,Math.floor((deep-h.d-.3)*2)/2);
        const xt=h.yd?1.6:h.fl==1&&'vg'.includes(h.k)?1.15:0,lw=h.w+xt,sb=t.s==1?1+s()*3:0;if(u+lw>len){if(len-u<7||h.k=='c')break;h.w=Math.floor((len-u-xt)*2)/2;if(h.w<6)break}const L=h.w+xt,D=h.d+h.yd;if(D+sb>deep)break;h.lw=L;const m=u+L/2,a=h.yd?m:u+h.w/2,b=sb+h.yd+h.d/2,c=sb+D/2;
        h.x=q.x+q.u*(alongX?a:b);h.z=q.z+q.v*(alongX?b:a);h.a=alongX?(q.v>0?2:0):(q.u>0?3:1);{const e=wcTurn(h.a,1,0);h.os=xt==1.15?(alongX?e[0]*q.u:e[1]*q.v)>0?1:-1:0}const o={cx:q.x+q.u*(alongX?m:c),cz:q.z+q.v*(alongX?c:m),ex:(alongX?L:D)/2,ez:(alongX?D:L)/2};if(!side&&!n)first=D+sb;u+=L+h.gap;if(hit(o))continue;out.push(o);h.o=o;all.push(h)}}});
  all.forEach((h,n)=>h.id=K+'h'+n);
  /* houses that touch: no windows on that side. gl: at its -x side, gr: at its +x side */
  for(const h of all){h.gl=h.gr=0;const ax=wcTurn(h.a,1,0);for(const o of all)if(o!=h&&!o.no)for(const u of[-1,1]){const x=h.x+ax[0]*u*(h.w/2+.5),z=h.z+ax[1]*u*(h.w/2+.5);if(Math.abs(o.o.cx-x)<o.o.ex+.3+Math.abs(ax[1])*h.d*.4&&Math.abs(o.o.cz-z)<o.o.ez+.3+Math.abs(ax[0])*h.d*.4)u<0?h.gl=1:h.gr=1}if(h.dm==1){const c=wcLay(h).cut[0];if(c&&c[4]==0&&(c[0]<0?h.gl:h.gr)){h.dm=0;h.L=null}}}
  let cn=0;const put=(x,z,y,k,q)=>({id:K+'c'+cn++,x,z,y,k,...q});
  for(const h of all){const L=wcLay(h),r=rng(h.s^9176),S=[...L.sp],n=Math.min(5,1+(r()*r()*(h.fl+2.5)|0));h.c=[];const ok=!h.no&&Math.hypot(h.x-t.x,h.z-t.z)<t.r*.93&&!wkPinNear(h.x,h.z,23+Math.max(h.w,h.d)/2+h.yd/2);
    for(let e=0;e<n;e++){const s=S.splice(r()*S.length|0,1)[0],q=r();if(!s)break;const[lx,lz]=wcTurn(h.a,s[1],s[2]),k=h.k=='g'?(q<.6?'trunk':'crate'):h.k=='s'&&!s[0]?(q<.7?'shelf':'crate'):['crate','shelf','chest'][q*3|0],c=put(h.x+lx,h.z+lz,s[0]*WCS,k,{h:h.id,a:h.a+s[3]});h.c.push([...s,c.id]);if(ok)p.c.push(c)}if(ok)p.h.push(h)}
  /* burnt cars at the side of the street. Some still have things in the back */
  const nw=t.s==3?4:t.s==2?2:1;for(let e=0;e<nw;e++){const ax=r()<.5?0:1,S=p.st[ax],v=r()*(WKC-8)+4,u=(r()<.5?-1:1)*(S.w-1.25),f=r(),lt=r(),ya=(r()-.5)*.5,x=ax?i*WKC+v:S.c+u,z=ax?S.c+u:j*WKC+v,o=p.st[1-ax],c=put(0,0,0,'trunk');if(f<.35||Math.abs((ax?x:z)-o.c)<o.w+2.5||S.w<2||Math.hypot(x-t.x,z-t.z)>t.r*.95||wkPinNear(x,z,30))continue;const a=ax?(f<.7?1:3):(f<.7?0:2),[bx,bz]=wcTurn(a,0,-1.85);p.w.push({id:K+'w'+e,x,z,a,ya,v:f});if(lt<.5){c.x=x+bx;c.z=z+bz;c.a=a+2;p.c.push(c)}}
  wa_clear(p);wdPlan(p);/* not on the big roads, in water or in a special place */wcBs.set(K,p);return p}
/* what is at this place of a town: 0 open ground, 1 street, 2 pavement, 3 house, yard or the clear place. m: how much room to keep */
function wcAt(x,z,m=0){const i=Math.floor(x/WKC),j=Math.floor(z/WKC),p=wcBlock(i,j);if(!p.t)return 0;const b=wcWalk(p.t),d=Math.min(Math.abs(x-p.st[0].c)-p.st[0].w,Math.abs(z-p.st[1].c)-p.st[1].w);if(d<m&&Math.hypot(x-p.t.x,z-p.t.z)<p.t.r+m)return d<=0||b<=d?1:2;if(d<b)return 2;for(const h of p.h)if(Math.abs(h.o.cx-x)<h.o.ex+m&&Math.abs(h.o.cz-z)<h.o.ez+m)return 3;const l=p.lot;if(l&&Math.abs(l.x-x)<(l.a&1?l.d:l.w)/2+m&&Math.abs(l.z-z)<(l.a&1?l.w:l.d)/2+m)return 3;return 0}
function wkPlan(i,j){const key_=i+','+j,pn_=PINS.length+(ON?0:HOMEPIN.x);if(wkPlans.size>600||wkPlans.pn!=pn_)wkPlans.clear();wkPlans.pn=pn_;let p=wkPlans.get(key_);if(p)return p;p={h:[],c:[],n:[]};const cx_=(i+.5)*WKC,cz=(j+.5)*WKC,t=wkTownAt(cx_,cz,20);
  if(t){const b=wcBlock(i,j);Object.assign(p,{h:b.h,c:b.c,w:b.w,st:b.st,lot:b.lot})}
  /* n = what grows and lies here {id,k:'tree'|'rock'|'bush',v: which kind,x,z,s: size,a: turned,q: 0 to 1 for small differences,r: how thick}: see wr_gather.js */
  p.n=wb_nodes(i,j,key_,t,p);
  /* nothing grows on streets and in houses */if(t)p.n=p.n.filter(o=>!wcAt(o.x,o.z,o.k=='tree'?1.2:.5));
  wa_clear(p);/* nothing stands on roads or in water */
  wdPlan(p);/* special places */
  wkPlans.set(key_,p);return p}
/* a container by its id, or nothing */
/* a tree, rock or bush by its id, or nothing */
const wkNode=id=>{const m=/^(-?\d{1,5}),(-?\d{1,5})n\d{1,3}$/.exec(id);return m?wkPlan(+m[1],+m[2]).n.find(c=>c.id==id):undefined};
const wkFind=id=>{const m=/^(-?\d{1,5}),(-?\d{1,5})c\d{1,3}$/.exec(id);return m?wkPlan(+m[1],+m[2]).c.find(c=>c.id==id):wdFind(id)};
