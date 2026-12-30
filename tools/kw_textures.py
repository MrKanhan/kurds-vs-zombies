# Makes the cloth and face pictures of the people of the walk: python tools/kw_textures.py <folder with the raw pictures of the local image model>
# Result: src/assets/kw_*.webp, 512 px. Alpha 1 = takes the colour of the person's own cloth, a half = keeps its colour (flowers, gold).
import sys,os
import numpy as np,cv2
from PIL import Image
from scipy.interpolate import RBFInterpolator
R=sys.argv[1];O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src','assets')
lin=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
srgb=lambda a:np.where(a<=.0031308,a*12.92,1.055*np.maximum(a,1e-9)**(1/2.4)-.055)
def load(n,s=1024):return np.asarray(Image.open(os.path.join(R,n)).convert('RGB').resize((s,s),3)).astype(np.float32)/255
# a picture that repeats: the best place to repeat is looked for, then the two sides are joined along the line where they differ least
def wrapx(a,o,lo,soft):
    h,w=a.shape[:2];g=cv2.GaussianBlur(a.mean(2),(0,0),1.2);b=(1e9,0)
    for n in range(int(w*lo),w-o):
        e=((g[:,:o]-g[:,n:n+o])**2).mean()
        if e<b[0]:b=(e,n)
    n=b[1];L=a[:,:o];Q=a[:,n:n+o];e=((cv2.GaussianBlur(L,(0,0),1)-cv2.GaussianBlur(Q,(0,0),1))**2).sum(2);D=e.copy()
    for y in range(1,h):
        p=np.pad(D[y-1],1,constant_values=9);D[y]+=np.minimum(np.minimum(p[:-2],p[1:-1]),p[2:])
    x=int(D[-1].argmin());M=np.zeros((h,o),np.float32)
    for y in range(h-1,-1,-1):
        M[y,x:]=1
        if y:l=max(0,x-1);x=l+int(D[y-1,l:x+2].argmin())
    M=cv2.GaussianBlur(M,(0,0),soft)[...,None];r=a[:,:n].copy();r[:,:o]=Q*(1-M)+L*M
    return r
def tile(a,o=150,lo=.6,soft=1.2,flat=60):
    if flat:m=cv2.GaussianBlur(a,(0,0),flat,borderType=cv2.BORDER_REFLECT);a=a/np.maximum(m,.02)*a.mean((0,1))
    a=wrapx(a,o,lo,soft);a=wrapx(a.transpose(1,0,2),o,lo,soft).transpose(1,0,2)
    return np.clip(cv2.resize(a,(512,512),interpolation=cv2.INTER_AREA),0,1)
def gray(a,mean=.4,con=1.):
    l=lin(a)@np.array([.3,.59,.11]);l=l/l.mean();l=np.maximum(0,1+(l-1)*con);return np.repeat(srgb(np.clip(l*mean,0,1))[...,None],3,2)
def save(n,a,al=None,q=78):
    a=np.clip(a*255+.5,0,255).astype(np.uint8);i=Image.fromarray(a if al is None else np.dstack([a,np.clip(al*127+128.5,0,255).astype(np.uint8)]))
    p=os.path.join(O,'kw_'+n+'.webp');i.save(p,quality=q,method=6,**({} if al is None else dict(alpha_quality=40,exact=True)));print(n,os.path.getsize(p))
save('stripe',gray(tile(load('stripe1.png'),lo=.7),.4,1.5),q=50)
save('wool',gray(tile(cv2.GaussianBlur(load('wool1.png')[:760,:760],(0,0),1.),120),.4,.8),q=45)
save('leather',gray(tile(load('leather1.png')),.4,2.2),q=70)
save('klash',gray(tile(load('klash2.png')[:760,:760],120),.4,1.1),q=60)
# the netted cloth: white threads take the colour of the cloth, dark ones the colour of the net
j=tile(load('jamana2.png'),lo=.7,flat=80);l=j.mean(2);l=np.clip((l-l.min())/(np.percentile(l,96)-l.min()),0,1);save('net',np.repeat(cv2.GaussianBlur(l,(0,0),.6)[...,None],3,2),q=38)
def masked(n,src,gnd,rng,o=170):
    a=tile(src,o,lo=.72,soft=1.5,flat=0);g=np.array(gnd);d=np.sqrt(((cv2.GaussianBlur(a,(0,0),.8)-g)**2*[1,1,1]).sum(2));m=1-np.clip((d-rng[0])/(rng[1]-rng[0]),0,1);L=lin(a);gl=L@np.array([.3,.59,.11]);k=gl[m>.8].mean()
    # the ground becomes grey around 0.4, flowers stay as they are
    G=np.repeat(np.clip((gl/k)**.55*.4,0,1)[...,None],3,2);save(n,srgb(L*(1-m[...,None])+G*m[...,None]),m,40)
sh=load('../sash.png');masked('flower',sh,np.median(sh.reshape(-1,3),0),(.13,.26))
dr=load('dress1.png');masked('gold',dr,np.median(dr.reshape(-1,3),0),(.2,.38))
# folds: only light and dark, used as height
f=load('folds3.png').mean(2);f=f/cv2.GaussianBlur(f,(0,0),110)
def fade(a,o):n=a.shape[1]-o;t=np.arange(o)/o;t=t*t*(3-2*t);r=a[:,:n].copy();r[:,:o]=a[:,n:]*np.sqrt(1-t)+a[:,:o]*np.sqrt(t);r[:,:o]/=np.sqrt(1-t)+np.sqrt(t);return r
f=fade(fade(f,420).T,420).T;f=cv2.resize(f,(512,512),interpolation=cv2.INTER_AREA);f=cv2.GaussianBlur(np.tile(f,(3,3)),(0,0),1.5)[512:1024,512:1024];f=(f-f.mean())/f.std()*.17+.5;save('folds',np.repeat(np.clip(f,0,1)[...,None],3,2),q=60)
# ---- faces, seen from the front and pulled onto the places of the sculpted face (metres). Saved as "how much lighter or darker than plain skin", a quarter = the same
T=lambda ey,by:[(-.0437,1.628),(-.0187,1.627),(-.0312,1.6345),(-.0312,1.6222),(.0187,1.627),(.0437,1.628),(.0312,1.6345),(.0312,1.6222),(-.032,by),(.032,by),(0,1.579),(-.0185,1.588),(.0185,1.588),(-.0245,1.5605),(.0245,1.5605),(0,1.5607),(0,1.522),(-.066,1.628),(.066,1.628),(-.058,1.565),(.058,1.565),(0,1.7)]
F=dict(m1=[(345,466),(437,472),(392,444),(392,482),(570,472),(668,466),(618,444),(618,483),(380,405),(620,405),(507,630),(438,600),(576,600),(413,700),(597,700),(505,692),(505,868),(275,470),(745,470),(300,690),(730,690),(505,235)],
 m2=[(325,470),(430,468),(372,444),(372,490),(585,455),(695,452),(645,432),(645,472),(365,400),(645,388),(505,665),(425,625),(598,620),(385,765),(645,760),(515,748),(520,960),(222,470),(800,460),(250,720),(765,720),(500,160)],
 m3=[(335,492),(437,497),(385,470),(385,513),(580,497),(685,492),(635,470),(635,513),(380,430),(635,430),(510,672),(440,635),(582,635),(410,748),(612,748),(511,748),(512,915),(255,495),(765,495),(285,730),(745,730),(510,245)],
 m4=[(298,470),(428,480),(362,443),(362,490),(585,480),(725,468),(657,443),(657,488),(360,402),(655,402),(515,712),(422,665),(607,665),(400,795),(630,795),(515,792),(515,985),(205,470),(815,470),(225,740),(800,740),(515,150)],
 m5=[(315,425),(430,430),(373,398),(373,442),(580,430),(695,428),(637,398),(637,446),(365,357),(645,357),(507,610),(425,575),(590,575),(395,688),(622,688),(508,684),(500,890),(222,430),(780,430),(240,670),(765,670),(505,165)],
 f1=[(328,455),(437,470),(385,432),(385,476),(575,470),(690,458),(632,432),(632,480),(385,383),(630,385),(505,632),(442,600),(570,600),(412,703),(603,703),(507,706),(505,855),(260,460),(760,460),(300,690),(720,690),(510,190)],
 f2=[(335,480),(435,492),(385,458),(385,500),(565,490),(668,480),(614,455),(614,498),(385,425),(615,420),(503,650),(442,620),(565,620),(412,717),(590,714),(500,719),(505,855),(268,485),(750,485),(300,700),(710,700),(510,235)],
 f3=[(315,505),(432,522),(375,478),(375,532),(573,522),(700,505),(632,478),(632,532),(370,432),(640,432),(502,690),(436,655),(568,655),(402,762),(597,762),(500,763),(500,912),(232,510),(775,510),(265,740),(745,740),(510,235)])
def face(n):
    a=lin(load('face_'+n+'.png'));P=np.array(F[n],np.float64);t=np.array(T(0,1.6475 if n[0]=='m' else 1.6495));f=RBFInterpolator(t*1000,P,kernel='thin_plate_spline',smoothing=2);N=256
    x=(np.arange(N)+.5)/N*.19-.095;y=1.705-(np.arange(N)+.5)/N*.19;X,Y=np.meshgrid(x,y);q=f(np.dstack([X,Y]).reshape(-1,2)*1000).reshape(N,N,2).astype(np.float32);w=np.dstack([cv2.remap(cv2.GaussianBlur(a[...,c].astype(np.float32),(0,0),1.1),q[...,0],q[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT) for c in range(3)])
    # the colour of plain skin: cheeks and forehead
    k=(abs(abs(X)-.036)<.012)&(abs(Y-1.605)<.008)|(abs(X)<.03)&(abs(Y-1.668)<.008);s=np.median(w[k],0);r=w/s
    # the light of the studio is taken out: slow changes are made smaller
    sm=cv2.GaussianBlur(np.log(np.clip(r,.3,2.)),(0,0),18);both=(sm+sm[:,::-1])/2;r=r*np.exp(.42*both.mean(2,keepdims=True)-sm);r=np.where(r>1.12,1.12+(r-1.12)*(.45+.55*np.exp(-((abs(X)-.0312)/.013)**4-((Y-1.628)/.007)**4))[...,None],r)
    # a lamp from the side leaves a bright rim on temple and cheek: take it out
    o=np.maximum(cv2.GaussianBlur(r.mean(2).astype(np.float32),(0,0),2.5)/.98,1);r=r/(1+(o-1)*np.clip((abs(X)-.036)/.012,0,1)*1.1)[...,None]
    r=r**(.72 if n[0]=='f' else .9)
    # to plain skin at the rim
    e=np.clip((.076-abs(X))/.016,0,1)*np.clip((Y-1.516)/.008,0,1)*np.clip((1.699-Y)/.012,0,1);e=(e*e*(3-2*e))[...,None];return np.clip(srgb((r*e+1-e)/4),0,1)
g=[face(n) for n in F];sheet=lambda q:np.vstack([np.hstack(q[:2]),np.hstack(q[2:])]);save('face0',sheet(g[:4]),q=80);save('face1',sheet(g[4:]),q=80)
