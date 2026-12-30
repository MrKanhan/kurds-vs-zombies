# Leaves, grass, flowers, barks and meadow of the trees (src/assets/kt_*.webp), cut out of pictures from the owner's own local image model.
# python tools/kt_textures.py <folder with the raw pictures> <folder for a preview>
import sys,os,math,random
import numpy as np
from PIL import Image
from scipy import ndimage as nd
RAW,PRE=sys.argv[1:3];OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src','assets');os.makedirs(PRE,exist_ok=True)
rd=lambda n:np.asarray(Image.open(os.path.join(RAW,n+'.png')).convert('RGB')).astype(np.float32)/255
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def key(im,white=1,lo=.52,hi=.78,IN=3):
    """what is not background, with the background's light taken out of the edges"""
    if white:
        mn=im.min(2);bg=nd.uniform_filter(nd.maximum_filter(mn,61),61);q=mn/np.maximum(bg,.4);a=1-ss(lo,hi,q)
        c=(im-(1-a[...,None])*bg[...,None])/np.maximum(a[...,None],.25)
    else:
        a=ss(.12,.26,im.max(2));c=im/np.maximum(a[...,None],.3)
    c=np.clip(c,0,1)
    # colour of the edge comes from the inside of the leaf
    ins=nd.binary_erosion(a>.95,iterations=IN);i=nd.distance_transform_edt(~ins,return_distances=0,return_indices=1);c=np.where(ins[...,None],c,c[i[0],i[1]])
    return np.dstack([c,a])
def grade(c,mean,sat=1.,con=1.):
    """the same mean colour as the rest of the game's plants: olive, not garden green"""
    a=c[...,3];m=(c[...,:3]*a[...,None]).sum((0,1))/max(a.sum(),1);l=c[...,:3]@np.array([.3,.59,.11]);ml=(l*a).sum()/a.sum()
    d=c[...,:3]-m;d=l[...,None]*0+(l-ml)[...,None]+(d-(l-ml)[...,None])*sat;o=c.copy();o[...,:3]=np.clip(np.array(mean)+d*con,0,1);return o
def sprite(c,box):
    x0,y0,x1,y1=box;return Image.fromarray((c[y0:y1,x0:x1]*255).astype(np.uint8))
def premul(im):
    a=np.asarray(im).astype(np.float32);a[...,:3]*=a[...,3:]/255;return a
class Pic:
    def __init__(s,n=1024):s.n=n;s.a=np.zeros((n,n,4),np.float32)
    def put(s,im,ax,ay,x,y,ang,sc,li=1.,flip=0):
        """sprite im with its foot ax,ay laid at x,y, turned by ang (0 = as in the picture), sc times as large"""
        if flip:im=im.transpose(0);ax=im.width-ax
        R=int(math.hypot(im.width,im.height)*sc)+2;ca,sa=math.cos(ang),math.sin(ang)
        p=Image.fromarray(np.clip(premul(im),0,255).astype(np.uint8))
        k=max(1,int(1/sc/1.2));
        if k>1:p=p.resize((p.width//k,p.height//k),Image.BOX);ax/=k;ay/=k;sc=sc*k
        t=p.transform((2*R,2*R),Image.AFFINE,(ca/sc,sa/sc,ax-(ca*R+sa*R)/sc,-sa/sc,ca/sc,ay-(-sa*R+ca*R)/sc),Image.BICUBIC)
        t=np.asarray(t).astype(np.float32)/255;t[...,:3]*=li;X,Y=int(x)-R,int(y)-R
        x0,y0,x1,y1=max(0,X),max(0,Y),min(s.n,X+2*R),min(s.n,Y+2*R)
        if x0>=x1 or y0>=y1:return
        t=t[y0-Y:y1-Y,x0-X:x1-X];b=s.a[y0:y1,x0:x1];s.a[y0:y1,x0:x1]=t+b*(1-t[...,3:])
    def line(s,pts,w0,w1,col):
        n=len(pts);yy,xx=np.mgrid[0:s.n,0:s.n]
        for i in range(n-1):
            (x,y),(u,v)=pts[i],pts[i+1];w=w0+(w1-w0)*i/n;x0,x1=int(max(0,min(x,u)-w-3)),int(min(s.n,max(x,u)+w+3));y0,y1=int(max(0,min(y,v)-w-3)),int(min(s.n,max(y,v)+w+3))
            if x0>=x1 or y0>=y1:continue
            X,Y=xx[y0:y1,x0:x1],yy[y0:y1,x0:x1];l=(u-x)**2+(v-y)**2+1e-6;t=np.clip(((X-x)*(u-x)+(Y-y)*(v-y))/l,0,1);d=((X-x-(u-x)*t)*(v-y)-(Y-y-(v-y)*t)*(u-x))/math.sqrt(l);dd=np.hypot(X-x-(u-x)*t,Y-y-(v-y)*t)
            a=np.clip(w-dd+.5,0,1);li=(.75-.35*d/w)[...,None];q=np.dstack([np.clip(np.array(col)*li,0,1)*a[...,None],a]);b=s.a[y0:y1,x0:x1];s.a[y0:y1,x0:x1]=q+b*(1-a[...,None])
    def fit(s,n=1024,m=10,wide=0):
        """the picture moved and scaled so that nothing is cut off at the edges"""
        a=s.a[...,3]>.3;Y,X=np.nonzero(a);x0,x1,y0,y1=X.min()-m,X.max()+m,Y.min()-m,Y.max()+2;k=max(x1-x0,y1-y0)/n;h=(y1-y0)/n if wide else k;cx=(x0+x1)/2;o=np.zeros((n,n,4),np.float32)
        im=[np.asarray(Image.fromarray(s.a[...,c]).transform((n,n),Image.AFFINE,(k,0,cx-n/2*k,0,h,y1-n*h),Image.BICUBIC)) for c in range(4)];s.a=np.clip(np.dstack(im),0,None);s.a[...,3]=np.clip(s.a[...,3],0,1);s.n=n
    def save(s,name,size=512,q=78,keep=.5):
        a=s.a;im=np.dstack([nd.zoom(a[...,k],size/s.n,order=1) if size!=s.n//2 else a[...,k].reshape(size,2,size,2).mean((1,3)) for k in range(4)])
        al=im[...,3];c=im[...,:3]/np.maximum(al[...,None],.02);i=nd.distance_transform_edt(al<.5,return_distances=0,return_indices=1);c=np.where((al>=.5)[...,None],c,c[i[0],i[1]])
        al=np.clip((al-.12)/.76,0,1);f=min(1,1);o=Image.fromarray((np.dstack([np.clip(c,0,1),al])*255).astype(np.uint8));p=os.path.join(OUT,'kt_'+name+'.webp');o.save(p,quality=q,alpha_quality=70,method=6,exact=False)
        bg=Image.new('RGBA',o.size,(120,150,190,255));bg.alpha_composite(o);bg.convert('RGB').save(os.path.join(PRE,name+'.png'));m=(c*al[...,None]).sum((0,1))/al.sum();print(name,os.path.getsize(p)//1024,'KB cover',round(float(al.mean()),2),'mean',(m*255).astype(int))
def leaves(c,amin,amax,round_=.35):
    """single leaves of a picture: patches that touch nothing else. Each with its foot (the end nearer to where it is thin) and its direction"""
    lb,n=nd.label(c[...,3]>.5);L=[];H,W=lb.shape
    for i,sl in enumerate(nd.find_objects(lb)):
        y,x=sl
        if y.start<3 or x.start<3 or y.stop>H-3 or x.stop>W-3:continue
        m=lb[sl]==i+1;ar=m.sum()
        if not amin<ar<amax:continue
        Y,X=np.nonzero(m);P=np.stack([X,Y],1).astype(float);mu=P.mean(0);w,v=np.linalg.eigh(np.cov((P-mu).T));e=v[:,1];t=(P-mu)@e;hull=(t.max()-t.min())*math.sqrt(w[0])*3.4
        if ar<hull*.62 or w[0]/w[1]>.6:continue
        if ((t**3).mean())>0:e=-e;t=-t
        # the tail (stalk) lies on the side where the skew points
        foot=mu+e*t.max();k=c[sl].copy();k[...,3]*=nd.binary_dilation(m,iterations=2);L.append((Image.fromarray((k*255).astype(np.uint8)),foot[0],foot[1],math.atan2(-e[1],-e[0]),t.max()-t.min()))
    return L
def skeleton(r,ln=790,side=390,fill=.96,ang=.72,curl=.07,n=8,w=9):
    """the twig: a stem from the bottom middle and side twigs. Gives lines and points [x,y,direction,how far out]"""
    x,y,a=850,1600,-1.57+r.uniform(-.08,.08);S=[(x,y)];A=[]
    for i in range(n*3):
        x+=math.cos(a)*ln/n/3;y+=math.sin(a)*ln/n/3;a=a*.93-.11+r.uniform(-.06,.06);S.append((x,y));A.append((x,y,a,i/(n*3)))
    T=[];P=[]
    for i,(x,y,a,t) in enumerate(A):
        if t>.12 and i%2==0:
            for s in(-1,1):
                if r.random()<fill:
                    b=a+s*(ang+r.random()*.35);l=side*(1-t*.55)*r.uniform(.65,1.1);q=[(x,y)];u,v=x,y
                    for k in range(7):u+=math.cos(b)*l/7;v+=math.sin(b)*l/7;b-=s*curl*1.3-r.uniform(-.07,.07);q.append((u,v));P.append((u,v,b,(k+1)/7,t))
                    T.append((q,t))
        if t>.3:P.append((x,y,a,t,t))
    return S,T,P,A
def twig(name,spr,seed,mean,LS=1.,dens=1.,lay=2,sk={},stem=(.33,.26,.19),spread=(.45,1.2),sat=.8,con=1.):
    r=random.Random(seed);p=Pic(1700);S,T,P,A=skeleton(r,**sk)
    for q,t in T:p.line(q,4.2*(1-t*.5),1.6,stem)
    p.line(S,7,2.2,stem)
    for k in range(lay):
        Q=P[:];r.shuffle(Q)
        for x,y,a,u,t in Q:
            for s in(-1,1):
                if r.random()<dens:
                    im,fx,fy,d,L=r.choice(spr);want=(LS if not isinstance(LS,tuple) else LS[0] if L<260 else LS[1])*r.uniform(.72,1.2)*(.8+.3*u);b=a+s*r.uniform(*spread)*(1 if u<.95 else .5)
                    p.put(im,fx,fy,x+r.uniform(-12,12),y+r.uniform(-12,12),b-d,want/L,(.62+.38*k/max(1,lay-1))*r.uniform(.82,1.16),0)
    al=np.maximum(p.a[...,3:],1e-3);g=grade(np.dstack([np.clip(p.a[...,:3]/al,0,1.3),p.a[...,3]]),mean,sat,con);p.a[...,:3]=g[...,:3]*p.a[...,3:];p.fit();p.save(name);return p
def sprigs(c,L):return[(sprite(c,b),fx-b[0],fy-b[1],d,l) for b,fx,fy,d,l in L]
G=lambda *a:tuple(v/255 for v in a)
if __name__=='__main__':
    o1=key(rd('oak1'));lv=leaves(o1,2500,34000);print('oak leaves',len(lv));o2=key(rd('oak2'));T1=sprigs(o2,[((250,40,465,500),380,470,-1.75,440),((580,80,930,530),440+150,520,-.95,560),((560,560,950,830),570,700,.15,390),((80,500,400,810),390,700,-2.9,330)])
    twig('oak',lv*2+T1,7,G(94,103,58),LS=(150,300),dens=.42,sat=.75,con=1.05,sk=dict(side=360,ln=740,ang=.8))
    p1=key(rd('pop1'));twig('pop',sprigs(p1,[((205,60,500,340),470,300,-2.4,330),((480,100,735,410),495,340,-.9,330),((300,370,520,760),505,430,2.4,330),((520,390,790,660),535,520,-.2,280)]),5,G(104,122,60),LS=270,dens=.15,sat=.75,spread=(.1,1.),sk=dict(ang=.6,side=380,ln=740))
    o=key(rd('oli1'),0);twig('oli',sprigs(o,[((130,30,900,1000),555,950,-1.6,880)]),9,G(98,106,78),LS=330,dens=.12,spread=(.1,.8),lay=2,sat=.75,sk=dict(side=360,ln=740))
    b=key(rd('bush1'));twig('bush',sprigs(b,[((20,20,1000,830),530,820,-1.65,760)]),4,G(98,103,66),LS=310,dens=.11,spread=(.1,1.),lay=2,sat=.75,sk=dict(side=400,ang=.8,ln=740))
    k=key(rd('pine1'),1,.6,.86,1);twig('pine',sprigs(k,[((60,120,960,700),600,690,-1.9,620)]),6,G(66,84,48),LS=300,dens=.12,spread=(.15,.9),lay=2,sat=.7,sk=dict(side=380,ang=.6,ln=760),stem=(.38,.28,.2))

    def flat(a,s=90):
        """the same brightness everywhere, so the repeat does not show"""
        l=a.mean(2);return np.clip(a*(l.mean()/np.maximum(nd.gaussian_filter(l,s,mode='reflect'),.05))[...,None],0,1)
    def tile(a,b=150,seed=1):
        """meets itself at the edges: the outer band changes over, blade by blade, to the picture's own middle"""
        H,W=a.shape[:2];r=np.random.RandomState(seed);n=nd.gaussian_filter(r.rand(H,W),3,mode='wrap');n=(n-n.min())/(n.max()-n.min())
        for ax in(0,1):
            N=a.shape[ax];sh=np.roll(a,N//2,ax);x=np.arange(N);d=np.minimum(x,N-1-x)/b;d=d[:,None] if ax==0 else d[None,:];w=ss(-.12,.12,d*1.3-.15-n*.9+.0);w=w[...,None];a=a*w+sh*(1-w)
        return a
    def sheet(a,name,mean,sat,con,q,size=512):
        m=a.mean((0,1));l=a.mean(2,keepdims=True);d=(l-l.mean())+((a-m)-(l-l.mean()))*sat;o=np.clip(np.array(mean)+d*con,0,1);im=Image.fromarray((o*255).astype(np.uint8)).resize((size,size),Image.LANCZOS);p=os.path.join(OUT,'kt_'+name+'.webp');im.save(p,quality=q,method=6);t=Image.new('RGB',(size*2,size*2));[t.paste(im,(size*i,size*j)) for i in(0,1) for j in(0,1)];t.save(os.path.join(PRE,name+'.png'));print(name,os.path.getsize(p)//1024,'KB')
    sheet(tile(flat(rd('boak'))),'boak',G(122,108,92),.7,.95,60,384);sheet(tile(flat(rd('bpine'))),'bpine',G(128,96,74),.42,.8,55,384);sheet(tile(flat(rd('bpale'))),'bpale',G(150,142,126),.6,.9,50,384)
    sheet(tile(flat(rd('mead2'),60)),'meadow',G(112,112,72),.9,1.5,62);sheet(tile(flat(rd('mead1'),60)),'soil',G(140,120,96),.8,1.25,58)
    # grass: wedges of standing grass that lean apart, straw in front
    g2=key(rd('grass2'),1,.6,.9,1);g1=key(rd('grass1'),1,.7,.95,1);r=random.Random(3);p=Pic(1700);H,W=g2.shape[:2];yy,xx=np.mgrid[0:H,0:W];nz=nd.gaussian_filter(np.random.RandomState(2).rand(H,W),(30,2));nz=(nz-nz.min())/(nz.max()-nz.min())
    for i in range(13):
        c=r.uniform(.2,.8)*W;half=26+(960-yy)*.13;m=g2.copy();m[...,3]*=(np.abs(xx-c)<half*(.55+.9*nz))*(yy<965);b=(int(max(0,c-260)),60,int(min(W,c+260)),970);u=(i/12-.5)*2*(1 if i%2 else -1);h=r.uniform(.6,1.)*(1-.3*abs(u));p.put(sprite(m,b),c-b[0],905,850+u*230,1600,u*.42+r.uniform(-.12,.12),h*.82,.62+.4*i/12)
    for i in range(3):p.put(sprite(g1,(100,60,1000,1024)),r.choice([450,500]),955,850+(i-1)*170,1610,(i-1)*.3,r.uniform(.6,.78),1.,i%2)
    al=np.maximum(p.a[...,3:],1e-3);g=grade(np.dstack([np.clip(p.a[...,:3]/al,0,1.3),p.a[...,3]]),G(122,126,72),.8,.95);p.a[...,:3]=g[...,:3]*p.a[...,3:];p.fit(wide=1);p.save('grass',q=60)
    # flowers: the picture itself, thinned out towards its sides
    def bed(name,src,white,y1,sat):
        c=key(rd(src),white,*((.62,.9,1) if white else (.52,.78,1)));H,W=c.shape[:2];yy,xx=np.mgrid[0:H,0:W];n=nd.gaussian_filter(np.random.RandomState(5).rand(H,W),(60,4));n=(n-n.min())/(n.max()-n.min());d=np.minimum(xx,W-1-xx)/230.;c[...,3]*=(d+.25*(1-yy/H)>n*.95)*(yy<y1);p=Pic(1100);p.put(sprite(c,(0,0,W,y1)),W/2,y1,550,1095,0,1.);
        al=np.maximum(p.a[...,3:],1e-3);q=np.clip(p.a[...,:3]/al,0,1);gr=ss(-.02,.12,q[...,1]-q[...,0])[...,None];l=q@np.array([.3,.59,.11]);q=q*(1-gr)+gr*(l[...,None]*np.array([1.08,1.1,.62])*.9+q*.1);p.a[...,:3]=q*p.a[...,3:];p.fit();p.save(name,q=62)
    bed('poppy','poppy1',1,1010,1);bed('flower','flow1',0,1000,1)
