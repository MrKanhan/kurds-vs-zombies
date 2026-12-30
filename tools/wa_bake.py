# Makes src/wr_road.js's data (WA_DATA): rivers, lakes, dry stream beds and roads of the walk, in map units.
# Run by hand only when towns or the map picture change:  python tools/wa_bake.py <folder with the dumps> <out.txt>
# The dumps: WILD.bin (wkWild every map unit from -60,-60, 1000 x 900 floats), mapc.bin (map picture 2048 x 2048 RGBA; alpha = water), info.json {pins}, towns.json {t,r}, pins.json
import numpy as np,json,sys,heapq,math
from scipy import ndimage as nd
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
D,OUT=sys.argv[1:3];X0,NX,NY=-60,1000,900;K=30
H=np.fromfile(D+'/WILD.bin',np.float32).reshape(NY,NX).astype(float)
def hat(x,y): return nd.map_coordinates(H,[np.atleast_1d(np.asarray(y,float))+60,np.atleast_1d(np.asarray(x,float))+60],order=1,mode='nearest')
T=json.load(open(D+'/towns.json'));P=[p[:2] for p in json.load(open(D+'/info.json'))['pins']]+[p[:2] for p in json.load(open(D+'/pins.json'))]+[[s['x'],s['y']] for s in T['spots']]
P=np.array(P);PT=cKDTree(P)
def push(L,need,fix):
    d,i=PT.query(L,4)
    for k in range(4):
        m=(d[:,k]<need)&~fix;v=L[m]-P[i[m,k]];n=np.hypot(*v.T)[:,None]+1e-6;L[m]=P[i[m,k]]+v/n*np.asarray(need)[m][:,None] if np.ndim(need) else P[i[m,k]]+v/n*need
    return L
# ---------- water: the middle line of the blue parts of the map picture, with the half width at every point
W=np.fromfile(D+'/mapc.bin',np.uint8).reshape(2048,2048,4)[...,3]>90
W=nd.binary_closing(np.pad(W,8),iterations=4)[8:-8,8:-8];lab,n=nd.label(W,np.ones((3,3)));sz=nd.sum(W,lab,range(n+1));W=sz[lab]>25;W=~(nd.label(~W)[0]>1) if 0 else W
holes,n=nd.label(~W);hs=nd.sum(~W,holes,range(n+1));W|=(hs[holes]<60)&~W
E_=nd.distance_transform_edt(W)
def thin(B):
    B=np.pad(B,1).astype(np.uint8);ch=1
    while ch:
        ch=0
        for s in(0,1):
            p=[np.roll(B,(a,b),(0,1)) for a,b in((1,0),(1,-1),(0,-1),(-1,-1),(-1,0),(-1,1),(0,1),(1,1))]# N,NE,E,SE,S,SW,W,NW
            N=sum(p);A=sum((p[i]==0)&(p[(i+1)%8]==1) for i in range(8));c=(p[0]*p[2]*p[4]==0)&(p[2]*p[4]*p[6]==0) if s==0 else(p[0]*p[2]*p[6]==0)&(p[0]*p[4]*p[6]==0)
            m=(B==1)&(N>=2)&(N<=6)&(A==1)&c
            if m.any():B[m]=0;ch=1
    return B[1:-1,1:-1]
def trace(S):
    pts={tuple(p) for p in np.argwhere(S)};nb=lambda p:[(p[0]+a,p[1]+b) for a in(-1,0,1) for b in(-1,0,1) if(a or b) and (p[0]+a,p[1]+b) in pts]
    N=lambda p:len(nb(p));seen=set();L=[]
    nodes=[p for p in sorted(pts) if N(p)!=2]
    for s in nodes:
        for q in nb(s):
            if (s,q) in seen:continue
            l=[s,q];seen.add((s,q))
            while N(l[-1])==2:
                c=[r for r in nb(l[-1]) if r!=l[-2]]
                if not c:break
                r=c[0]
                if r==l[0]:break
                l.append(r)
            seen.add((l[-1],l[-2]));L.append(l)
    return L
S=thin(W);LI=trace(S)
deg={}
for l in LI:
    for e in(l[0],l[-1]):deg[e]=deg.get(e,0)+1
u=lambda p:((p[1]+.5)/2048*1000-80,(p[0]+.5)/2048*1000-80)
RIV=[]
for l in LI:
    r=[E_[p] for p in l];ends=(deg[l[0]]==1)+(deg[l[-1]]==1)
    if ends and len(l)<max(12,1.6*max(r)):continue
    q=np.array([u(p) for p in l]);w=np.array(r)*.488*K
    if PT.query(q)[0].min()>45:continue# too far from everything
    w=np.where(w<75,np.clip(w*.5,6,15),w*.96);RIV.append((q,nd.gaussian_filter1d(w,2,mode='nearest')))
def resamp(q,w,step):
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];n=max(1,round(s[-1]/step));t=np.linspace(0,s[-1],n+1);return np.c_[np.interp(t,s,q[:,0]),np.interp(t,s,q[:,1])],np.interp(t,s,w)
R2=[]
for q,w in RIV:
    q=np.c_[nd.gaussian_filter1d(q[:,0],2.2,mode='nearest'),nd.gaussian_filter1d(q[:,1],2.2,mode='nearest')] if len(q)>8 else q
    a,b=RIV[0][0][0],0;q,w=resamp(q,w,2.0);R2.append([q,w])
# ends that meet get one common point
EN=[]
for i,(q,w) in enumerate(R2):
    for e in(0,-1):EN.append((i,e))
XY=np.array([R2[i][0][e] for i,e in EN]);t=cKDTree(XY);done=set()
for k in range(len(EN)):
    if k in done:continue
    g=t.query_ball_point(XY[k],2.2);done|=set(g);c=XY[g].mean(0)
    for j in g:i,e=EN[j];R2[i][0][e]=c
# tiny crumbs away, and pieces that simply continue each other become one river
def merge():
    global R2
    R2=[r for r in R2 if np.hypot(*np.diff(r[0],axis=0).T).sum()>.6];seen=set();N=[]
    for r in R2:
        k=tuple(sorted([(round(r[0][e][0],2),round(r[0][e][1],2)) for e in(0,-1)]))
        if k[0]==k[1] or (k in seen and len(r[0])<4):continue
        seen.add(k);N.append(r)
    R2=N
    while True:
        c={}
        for i,(q,w) in enumerate(R2):
            for e in(0,-1):c.setdefault((round(q[e][0],2),round(q[e][1],2)),[]).append((i,e))
        g=[v for v in c.values() if len(v)==2 and v[0][0]!=v[1][0]]
        if not g:break
        (i,e),(j,f)=g[0];a,b=R2[i],R2[j];a=[a[0][::-1],a[1][::-1]] if e==0 else a;b=[b[0][::-1],b[1][::-1]] if f==-1 else b
        R2[i]=[np.vstack([a[0],b[0][1:]]),np.r_[a[1],b[1][1:]]];del R2[j]
merge()
# an end that hangs loose near another end is joined to it
def ends():
    c={}
    for i,(q,w) in enumerate(R2):
        for e in(0,-1):c.setdefault((round(q[e][0],3),round(q[e][1],3)),[]).append((i,e))
    return c
c=ends();free=[(k,v[0]) for k,v in c.items() if len(v)==1];allp=[k for k in c];used=set()
for k,(i,e) in sorted(free):
    if k in used:continue
    o=[(math.hypot(k[0]-a[0],k[1]-a[1]),a) for a in allp if a!=k and all(ii!=i for ii,_ in c[a])]
    if not o or min(o)[0]>8:continue
    a=min(o)[1];used|={k,a};q,w=R2[i];R2[i]=[np.vstack([[a],q]) if e==0 else np.vstack([q,[a]]),np.r_[w[0],w] if e==0 else np.r_[w,w[-1]]]
merge()
for r in R2:r[0],r[1]=resamp(r[0],r[1],2.2)
for it in range(30):
    for r in R2:
        q,w=r;fix=np.zeros(len(q),bool);fix[[0,-1]]=1;small=w<60;need=np.where(small,(w+64)/K,0)
        if len(q)>2:
            m=(q[:-2]+q[2:])/2;s=small[1:-1];q[1:-1][s]=q[1:-1][s]*.7+m[s]*.3;r[0]=push(q,need,fix)
# bases too near a river after all: count
bad=sum(int(((PT.query(q)[0]*K<w+50)&(w<60)).sum()) for q,w in R2);print('rivers',len(R2),'points',sum(len(q) for q,w in R2),'points too near a base',bad)
# level of the water: from the lowest land around, never rising downstream
def low(q,w):
    o=np.array([(a,b) for a in(-1.5,-.7,0,.7,1.5) for b in(-1.5,-.7,0,.7,1.5)]);return np.min([hat(q[:,0]+a,q[:,1]+b) for a,b in o],0)
node={};key=lambda p:(round(p[0],3),round(p[1],3));edges=[]
for i,(q,w) in enumerate(R2):
    l=nd.median_filter(low(q,w),5,mode='nearest');R2[i].append(l);a,b=key(q[0]),key(q[-1]);edges.append((a,b))
# lakes are flat: every point of a wide part gets the lowest level of that part
for r in R2:
    q,w,l=r;m=w>=60
    if m.any():
        lb,n=nd.label(m)
        for k in range(1,n+1):l[lb==k]=np.median(l[lb==k])
# downstream: water runs to the lower end; solve by relaxing: level = min(own, upstream levels)
for i,r in enumerate(R2):
    if r[2][0]<r[2][-1]:R2[i]=[r[0][::-1].copy(),r[1][::-1].copy(),r[2][::-1].copy()]
top={}
for it in range(60):
    ch=0
    for r in R2:
        a,b=key(r[0][0]),key(r[0][-1]);l=r[2]
        if a in top and l[0]>top[a]+1e-6:l[0]=top[a];ch=1
        n=np.minimum.accumulate(l)
        if (n<l-1e-6).any():ch=1
        r[2]=n
        for k,v in((a,n[0]),(b,n[-1])):
            if v<top.get(k,1e9)-1e-6:top[k]=v;ch=1
    if not ch:break
for r in R2:
    a,b=key(r[0][0]),key(r[0][-1]);l=r[2];l[0]=top[a];l[-1]=top[b];l[:]=np.minimum.accumulate(l);l[-1]=min(l[-1],top[b]);r[2]=nd.uniform_filter1d(l,3,mode='nearest');r[2][0]=top[a];r[2][-1]=top[b];r[2]-=1.2
# ---------- dry stream beds: where rain would run on this land
Hf=nd.gaussian_filter(H,1.0);
def fill(Z):
    F=np.full_like(Z,1e9);q=[];h,w=Z.shape;done=np.zeros(Z.shape,bool);par=np.full(Z.shape,-1,int);order=[]
    for i in range(h):
        for j in(0,w-1):heapq.heappush(q,(Z[i,j],i,j));done[i,j]=1
    for j in range(w):
        for i in(0,h-1):
            if not done[i,j]:heapq.heappush(q,(Z[i,j],i,j));done[i,j]=1
    while q:
        z,i,j=heapq.heappop(q);order.append(i*w+j)
        for a in(-1,0,1):
            for b in(-1,0,1):
                y,x=i+a,j+b
                if 0<=y<h and 0<=x<w and not done[y,x]:done[y,x]=1;par[y,x]=i*w+j;heapq.heappush(q,(max(z,Z[y,x])+1e-5,y,x))
    return par.ravel(),order
sub=(slice(60,840),slice(60,910));Z=Hf[sub];par,order=fill(Z);acc=np.ones(Z.size)
for k in reversed(order):
    if par[k]>=0:acc[par[k]]+=acc[k]
Ac=acc.reshape(Z.shape);wet=np.zeros(Z.shape,bool)
for q,w,l in R2:
    for (x,y),ww in zip(resamp(q,w,.5)[0],resamp(q,w,.5)[1]):
        i,j=int(round(y)),int(round(x))
        if 0<=i<Z.shape[0] and 0<=j<Z.shape[1]:wet[max(0,i-int(1+ww/K)):i+2+int(ww/K),max(0,j-int(1+ww/K)):j+2+int(ww/K)]=1
gy,gx=np.gradient(Z);slope=np.hypot(gx,gy)
st=(Ac>95)&~wet;w_=Z.shape[1];up={}
for k in np.flatnonzero(st.ravel()):up.setdefault(par[k],[]).append(k)
heads=[k for k in np.flatnonzero(st.ravel()) if k not in up];heads.sort(key=lambda k:-Z.ravel()[k]);seen=set();DRY=[]
for h in heads:
    l=[h]
    while True:
        n=par[l[-1]]
        if n<0:break
        l.append(n)
        if n in seen or not st.ravel()[n]:break
    seen|=set(l[:-1])
    if len(l)<12 or Ac.ravel()[l[-2]]<130:continue
    q=np.array([(k%w_,k//w_) for k in l],float)
    if slope.ravel()[l].mean()<.35:continue# flat plains have none
    aa=Ac.ravel()[l];c=q[-1].copy();q=np.c_[nd.gaussian_filter1d(q[:,0],1.3,mode='nearest'),nd.gaussian_filter1d(q[:,1],1.3,mode='nearest')];q[-1]=c;q,w=resamp(q,np.clip(1.6+aa**.5*.16,2.4,7.5),3)
    fix=np.zeros(len(q),bool);fix[-1]=1
    for it in range(12):q=push(q,np.full(len(q),64/K),fix)
    if PT.query(q)[0].max()<14:DRY.append((q,w))
DRY.sort(key=lambda d:-len(d[0]));print('dry beds',len(DRY),'points',sum(len(d[0]) for d in DRY))
# ---------- roads
TW={t['n']:(t['x']/K,t['z']/K,t['s']) for t in T['t']}
for r in T['r']:
    for n,x,y in r:TW.setdefault(n,(x,y,0))
A="""Zakho-Semel Semel-Duhok Zakho-Darkar Duhok-Zawita Zawita-Mangesh Mangesh-Batifa Batifa-Zakho Zawita-Sarsing Sarsing-Bamarni Bamarni-Amedi Amedi-Deraluk Deraluk-Sheladze Sheladze-Barzan Barzan-Mergasor Mergasor-Soran
Duhok-Shekhan Shekhan-Qasrok Qasrok-Akre Qasrok-Bardarash Bardarash-Khabat Khabat-Erbil Akre-Dinarta Dinarta-Barzan Erbil-Salahaddin Salahaddin-Kore Kore-Shaqlawa Shaqlawa-Harir Harir-Khalifan Khalifan-Rawanduz Rawanduz-Soran Soran-Qasre Qasre-Choman Choman-Haji_Omaran
Erbil-Kasnazan Kasnazan-Degala Degala-Koya Koya-Hajiawa Hajiawa-Ranya Ranya-Sangasar Sangasar-Qaladze Koya-Taqtaq Taqtaq-Chamchamal Koya-Dukan Dukan-Piramagrun Piramagrun-Tasluja Tasluja-Sulaymaniyah Chamchamal-Takya Takya-Bazian Bazian-Tasluja
Erbil-Qushtapa Qushtapa-Dibaga Dibaga-Makhmur Erbil-Gwer Gwer-Makhmur Sulaymaniyah-Arbat Arbat-Zarayan Zarayan-Sayid_Sadiq Sayid_Sadiq-Khurmal Khurmal-Halabja Zarayan-Darbandikhan Darbandikhan-Maidan Maidan-Kalar Kalar-Rizgari Rizgari-Kifri Erbil-Binaslawa Binaslawa-Kasnazan""".split()
B="""Deraluk-Kani_Masi Atrush-Shekhan Atrush-Sarsing Soran-Sidakan Rawanduz-Warte Warte-Ranya Qaladze-Zharawa Sulaymaniyah-Chwarta Chwarta-Mawat Mawat-Zharawa Chwarta-Penjwen Penjwen-Sayid_Sadiq Arbat-Barzinja Barzinja-Penjwen Halabja-Byara Sulaymaniyah-Qaradagh Qaradagh-Sangaw Sangaw-Chamchamal Sangaw-Qadir_Karam Qadir_Karam-Kifri Qadir_Karam-Chamchamal Qaradagh-Darbandikhan Degala-Shaqlawa Hajiawa-Dukan Akre-Khalifan Qushtapa-Taqtaq""".split()
st=1.0;gx0,gy0,gw,gh=0,0,860,770;G=H[60:60+gh,60:60+gw];yy,xx=np.mgrid[0:gh,0:gw]
dp=PT.query(np.c_[xx.ravel(),yy.ravel()])[0].reshape(gh,gw)
near=np.full((gh,gw),1.0);near+=np.clip((3.2-dp)/1.0,0,1)*14+np.where(dp<2.2,60,0)
wd=np.full((gh,gw),99.)
RP=np.concatenate([np.c_[resamp(q,w,.4)[0],resamp(q,w,.4)[1]] for q,w,l in R2]);rt=cKDTree(RP[:,:2]);d,i=rt.query(np.c_[xx.ravel(),yy.ravel()]);wd=(d-RP[i,2]/K).reshape(gh,gw)
near+=np.where(wd<1,9,np.clip(2.8-wd,0,1.8)*4)+np.where((wd<.9)&(RP[i,2].reshape(gh,gw)>40),200,0)
for n,(x,y,s) in TW.items():# towns: the bases and rivers near do not matter as much
    pass
def graph(road):
    ii=[];jj=[];vv=[];idx=(yy*gw+xx)
    for a,b in((0,1),(1,0),(1,1),(1,-1),(1,2),(2,1),(1,-2),(2,-1)):
        ya=slice(0,gh-a);xa=slice(max(0,-b),gw-max(0,b));yb=slice(a,gh);xb=slice(max(0,b),gw-max(0,-b));L=math.hypot(a,b)
        g=np.abs(G[yb,xb]-G[ya,xa])/(L*K);c=L*(1+(g/.055)**2*1.0)*(near[ya,xa]+near[yb,xb])/2
        r=road[ya,xa]&road[yb,xb]&(L<1.5);c=np.where(r,L*.3,c)
        ii.append(idx[ya,xa].ravel());jj.append(idx[yb,xb].ravel());vv.append(c.ravel())
    return csr_matrix((np.concatenate(vv),(np.concatenate(ii),np.concatenate(jj))),shape=(gh*gw,gh*gw))
road=np.zeros((gh,gw),bool);own={};CH=[]# chains of grid cells
def cells(a,b):
    n=max(abs(a[0]-b[0]),abs(a[1]-b[1]));return[(round(a[0]+(b[0]-a[0])*k/n),round(a[1]+(b[1]-a[1])*k/n)) for k in range(1,n+1)]
for kind,LL in((0,A),(1,B)):
    for e in LL:
        a,b=e.replace('_',' ').split('-');pa,pb=TW[a],TW[b];ka,kb=[int(round(p[1]))*gw+int(round(p[0])) for p in(pa,pb)]
        d,pr=dijkstra(graph(road),directed=False,indices=ka,return_predecessors=True);l=[kb]
        while l[-1]!=ka:l.append(pr[l[-1]])
        l=[(k%gw,k//gw) for k in l[::-1]];f=[l[0]]
        for q in l[1:]:f+=cells(f[-1],q)
        # keep only what is not a road yet; every part starts and ends on an old road or a town
        cur=[f[0]]
        for q in f[1:]:
            onr=road[q[1],q[0]];cur.append(q)
            if onr:
                if any(not road[p[1],p[0]] for p in cur[1:-1]) :CH.append((kind,cur))
                cur=[q]
        if len(cur)>1:CH.append((kind,cur))
        for q in f:road[q[1],q[0]]=1
print('road pieces',len(CH),'cells',sum(len(c) for k,c in CH))
# smooth all of them together: shared cells stay shared
idn={};XY=[];LK=[]
for k,c in CH:
    ids=[]
    for q in c:
        if q not in idn:idn[q]=len(XY);XY.append(q)
        ids.append(idn[q])
    LK.append(ids)
XY=np.array(XY,float);nei=[[] for _ in XY]
for l in LK:
    for a,b in zip(l,l[1:]):nei[a].append(b);nei[b].append(a)
tp=np.array([(t[0],t[1]) for t in TW.values()]);tk=cKDTree(tp);fix=np.zeros(len(XY),bool)
for t in tp:
    k=idn.get((int(round(t[0])),int(round(t[1]))))
    if k is not None:XY[k]=t;fix[k]=1
pair=[]
for i,n in enumerate(nei):
    if len(n)==2:pair.append(tuple(n))
    elif len(n)>2:
        best=None;bv=9
        for a in range(len(n)):
            for b in range(a):
                v1=XY[n[a]]-XY[i];v2=XY[n[b]]-XY[i];c=v1@v2/(np.hypot(*v1)*np.hypot(*v2)+1e-9)
                if c<bv:bv=c;best=(n[a],n[b])
        pair.append(best)
    else:pair.append((i,i));fix[i]=1
pair=np.array(pair);ref=XY.copy()
for it in range(140):
    m=(XY[pair[:,0]]+XY[pair[:,1]])/2;N=XY*.5+m*.5;N=N+(ref-N)*.02;XY=np.where(fix[:,None],XY,N)
    if it<125:XY=push(XY,np.full(len(XY),2.3),fix)
OUTR=[]
for (k,c),l in zip(CH,LK):# keep every second point, and always where another road starts
    keep=[0];
    for i in range(1,len(l)-1):
        if len(nei[l[i]])>2 or fix[l[i]] or i-keep[-1]>=2 and not(i+1<len(l)-1 and (len(nei[l[i+1]])>2)):keep.append(i)
    keep.append(len(l)-1);OUTR.append((k,[l[i] for i in keep]))
L_=sum(np.hypot(*np.diff(XY[l],axis=0).T).sum() for k,l in OUTR);d=PT.query(XY)[0]*K;print('road length',round(L_),'map units, points',sum(len(l) for k,l in OUTR),'nearest base',np.sort(d)[:8].round())
# ---------- packing: numbers in base 36, differences between neighbours. kind: a asphalt, d dirt, r water (with width and level), s dry bed
def b36(v):
    v=int(round(v));z=v*2 if v>=0 else -v*2-1;s=''
    while True:
        s='0123456789abcdefghijklmnopqrstuvwxyz'[z%36]+s;z//=36
        if not z:return s
# numbers below 34 take one sign; bigger ones are written |xy (2) or ~xyz (3)
def en(v):
    s=b36(v)
    if len(s)==1 and s not in 'yz':return s
    if len(s)<=2:return 'y'+s.rjust(2,'0')
    if len(s)<=3:return 'z'+s.rjust(3,'0')
    raise Exception('too big '+str(v))
Q=20
def pack(kind,q,*ex):
    s=kind;px=py=0;pe=[0]*len(ex)
    for i,(x,y) in enumerate(q):
        X,Y=round(x*Q),round(y*Q)
        if i==0:s+=en(X//600)+en(X%600)+en(Y//600)+en(Y%600)
        else:s+=en(X-px)+en(Y-py)
        px,py=X,Y
        for j,e in enumerate(ex):v=round(e[i]);s+=en(v-pe[j]);pe[j]=v
    return s
out=[pack('ad'[k],XY[l]) for k,l in OUTR]+[pack('r',q,w,l*10) for q,w,l in R2]+[pack('s',q,w) for q,w in DRY]
open(OUT,'w').write(';'.join(out));print('bytes',len(';'.join(out)))
json.dump({'road':[[k,XY[l].tolist()] for k,l in OUTR],'riv':[[q.tolist(),w.tolist(),l.tolist()] for q,w,l in R2],'dry':[[q.tolist(),w.tolist()] for q,w in DRY]},open(D+'/baked.json','w'))
