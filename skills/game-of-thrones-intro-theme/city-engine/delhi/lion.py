# An original lion's face (an Asiatic lion, as in Gir), sculpted from smooth solids; writes lion.bin for lion.js. Front = +z, about 2 high with the mane.
import numpy as np, struct, sys
from skimage import measure
from scipy import ndimage as ni
rng=np.random.default_rng(5);H=float(sys.argv[1]) if len(sys.argv)>1 else .0065
xs=np.arange(-H*3,.80,H,np.float32);ys=np.arange(-.86,.92,H,np.float32);zs=np.arange(-.60,.98,H,np.float32)
X0,Y,Z=np.meshgrid(xs,ys,zs,indexing='ij');X=np.abs(X0)
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k):return -smin(-a,-b,k)
def rot(ax,ay,az):
    a,b,c=np.radians([ax,ay,az]);Rx=np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]]);Ry=np.array([[np.cos(b),0,np.sin(b)],[0,1,0],[-np.sin(b),0,np.cos(b)]]);Rz=np.array([[np.cos(c),-np.sin(c),0],[np.sin(c),np.cos(c),0],[0,0,1]]);return Rz@Ry@Rx
def ell(X,Y,Z,c,r,a=(0,0,0)):
    R=rot(*a).T;x,y,z=X-c[0],Y-c[1],Z-c[2];p=[(R[i,0]*x+R[i,1]*y+R[i,2]*z)/r[i] for i in range(3)];k=np.sqrt(p[0]**2+p[1]**2+p[2]**2)+1e-6;k1=np.sqrt((p[0]/r[0])**2+(p[1]/r[1])**2+(p[2]/r[2])**2)+1e-6;return k*(k-1)/k1
def cap(X,Y,Z,P,r):   # tube along points, r per point
    d=None
    for (a,b,ra,rb) in zip(P,P[1:],r,r[1:]):
        a,b=np.array(a),np.array(b);u=b-a;t=np.clip(((X-a[0])*u[0]+(Y-a[1])*u[1]+(Z-a[2])*u[2])/(u@u),0,1);q=np.sqrt((X-a[0]-t*u[0])**2+(Y-a[1]-t*u[1])**2+(Z-a[2]-t*u[2])**2)-(ra+(rb-ra)*t);d=q if d is None else np.minimum(d,q)
    return d
EY=np.array([.232,.170,.318]);ER=.078
def head(X,Y,Z,fine=True):
    d=ell(X,Y,Z,(0,.22,-.16),(.47,.46,.50))                                      # skull
    d=smin(d,ell(X,Y,Z,(.27,-.06,.05),(.22,.27,.28),(0,0,14)),.12)               # cheekbones
    d=smin(d,ell(X,Y,Z,(0,-.32,.04),(.36,.25,.34)),.14)                          # jaw
    d=smin(d,cap(X,Y,Z,[(0,.46,.16),(0,.26,.335),(0,.05,.50),(0,-.05,.585)],[.15,.135,.115,.105]),.10) # broad flat bridge
    d=smin(d,cap(X,Y,Z,[(.055,.24,.36),(.072,.08,.50),(.080,-.02,.575)],[.085,.075,.065]),.06)
    d=smin(d,ell(X,Y,Z,(0,-.18,.40),(.27,.21,.28)),.09)                          # muzzle block
    d=smin(d,ell(X,Y,Z,(.128,-.190,.560),(.162,.128,.165),(0,16,-10)),.045)      # whisker pads
    d=smin(d,ell(X,Y,Z,(.205,.292,.285),(.185,.062,.125),(20,18,17)),.060)       # brow
    d=smin(d,ell(X,Y,Z,(.10,.40,.22),(.13,.13,.12)),.09)                         # forehead halves
    d=smin(d,ell(X,Y,Z,(.265,.050,.285),(.125,.055,.09),(0,30,18)),.06)          # under the eye
    # eye socket, then the ball and the lids
    d=smax(d,-ell(X,Y,Z,(.218,.172,.415),(.108,.052,.075),(0,14,17)),.050)
    ball=np.sqrt((X-EY[0])**2+(Y-EY[1])**2+(Z-EY[2])**2)-ER
    lid=np.sqrt((X-EY[0])**2+(Y-EY[1])**2+(Z-EY[2])**2)-(ER+.012)
    c,s=np.cos(np.radians(17)),np.sin(np.radians(17));ex=(X-EY[0]+.004)*c+(Y-EY[1])*s;ey=-(X-EY[0]+.004)*s+(Y-EY[1])*c
    op=np.maximum(ey-(.034-5.6*ex**2+.10*ex),-(ey+(.037-5.6*ex**2+.10*ex)));lid=smax(lid,-op-.0,.006)
    d=smin(d,lid,.040)
    d=smin(d,cap(X,Y,Z,[(.172,.142,.385),(.150,.112,.420),(.142,.07,.46)],[.013,.011,.006]),.03)  # inner corner
    # lower jaw and chin, mouth line
    d=smin(d,ell(X,Y,Z,(0,-.385,.43),(.175,.105,.180)),.05)
    cut=cap(X,Y,Z,[(0,-.262,.735),(.05,-.292,.715),(.12,-.318,.665),(.19,-.318,.575),(.235,-.285,.47),(.255,-.25,.38)],[.010,.013,.016,.017,.015,.008])
    d=smax(d,-cut,.022)
    d=smax(d,-cap(X,Y,Z,[(0,-.115,.735),(0,-.265,.735)],[.006,.009]),.018)       # line under the nose
    # nose pad: broad, flat on top, notch in the middle, comma nostrils
    n=ell(X,Y,Z,(0,-.045,.660),(.125,.066,.060),(-18,0,0));n=smin(n,ell(X,Y,Z,(.082,-.050,.645),(.064,.052,.055),(0,24,-14)),.035);n=smin(n,ell(X,Y,Z,(0,-.105,.672),(.040,.045,.040)),.03)
    n=smax(n,-ell(X,Y,Z,(.062,-.072,.706),(.026,.017,.034),(0,30,28)),.012);n=smax(n,-cap(X,Y,Z,[(.080,-.060,.70),(.108,-.052,.665),(.118,-.036,.63)],[.010,.009,.004]),.010)
    n=smax(n,-cap(X,Y,Z,[(0,-.050,.722),(0,-.13,.715)],[.003,.005]),.012)
    d=smin(d,n,.012)
    # ears
    e=ell(X,Y,Z,(.440,.530,-.10),(.165,.170,.085),(-12,24,-32));e=smax(e,-ell(X,Y,Z,(.448,.535,-.015),(.120,.125,.085),(-12,24,-32)),.03);d=smin(d,e,.05)
    return d,ball,n,cut
d,ball,n,cut=head(X,Y,Z)
# ---- short fur: fine ridges that run back from the nose; none on the nose, lids and lips
def noise(sh,sg,seed):g=np.random.default_rng(seed).standard_normal(sh).astype(np.float32);g=ni.gaussian_filter(g,sg,mode='wrap');return g/g.std()
def field(X,Y,Z,seeds,fs):
    th=np.arctan2(X,(Y+.02));r=np.sqrt(X**2+(Y+.02)**2+.35*(Z-.66)**2);o=0
    for sd,(ft,fr,am) in zip(seeds,fs):
        N=noise((1024,256),(1.5,7.0),sd);a=(th/np.pi+.02*np.sin(r*9))*ft;o=o+am*ni.map_coordinates(N,[(a*1024)%1024,(r*fr*256)%256],order=1,mode='wrap')
    return o
mask=np.clip((n-.012)/.05,0,1)*np.clip((np.sqrt((X-EY[0])**2+(Y-EY[1])**2+(Z-EY[2])**2)-ER-.035)/.05,0,1)*np.clip(cut/.03,0,1)
v,f,_,_=measure.marching_cubes(d,0);v=v*H+np.array([xs[0],ys[0],zs[0]])
keep=(v[f][:,:,0].mean(1)>=-H*.5);f=f[keep];v[:,0]=np.maximum(v[:,0],0);f=f[:,::-1] if 0 else f
def interp(A,v):return ni.map_coordinates(A,[(v[:,0]-xs[0])/H,(v[:,1]-ys[0])/H,(v[:,2]-zs[0])/H],order=1,mode='nearest')
G=[ni.gaussian_filter(g,.6) for g in np.gradient(d,H)];nr=np.stack([interp(g,v) for g in G],1);nr/=np.linalg.norm(nr,axis=1)[:,None]+1e-9
# loop subdivision once, projected on the solid, gives finer triangles for the fur
fu=field(v[:,0],v[:,1],v[:,2],[1,2],[(5.0,.75,.55),(11.0,1.5,.45)]);mk=interp(mask,v);amp=.0036*mk*np.clip(1.25-np.abs(v[:,0])*0,0,1)
v2=v+nr*(fu*amp)[:,None];v2[v[:,0]<=1e-4,0]=0
# cavity shading: how open the space is along the normal
ao=np.zeros(len(v));
for k,(s,w) in enumerate([(.015,.25),(.035,.25),(.07,.25),(.14,.25)]):ao+=w*np.clip(interp(d,v+nr*s)/s,0,1)
ao=np.clip(ao,0,1)**1.25
# colours, linear: tawny gold; pale muzzle, chin and under the eyes; dark nose, eye line, lips
def mixc(c,t,m):return c*(1-m[:,None])+np.array(t)*m[:,None]
s_=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
x,y,z=v.T;c=np.tile(np.array([.52,.265,.080]),(len(v),1))
c=mixc(c,[.33,.150,.045],s_(.22,.60,y)*.75);c=mixc(c,[.80,.60,.34],s_(.02,.0,np.sqrt(((x-.118)/1.0)**2+((y+.20)/.9)**2)-.13)*s_(.45,.56,z))
c=mixc(c,[.86,.70,.45],s_(-.33,-.40,y)*s_(.30,.45,z)*s_(.24,.12,x));c=mixc(c,[.80,.60,.36],s_(.05,.0,np.sqrt(((x-.27)/1.7)**2+((y-.075)/.55)**2)-.02)*s_(.15,.25,z)*.75)
de=np.sqrt((x-EY[0])**2+(y-EY[1])**2+(z-EY[2])**2);c=mixc(c,[.045,.022,.010],s_(ER+.019,ER+.011,de)*s_(.16,.24,z));c=mixc(c,[.05,.025,.012],s_(.030,.012,cap(x,y,z,[(.178,.150,.395),(.152,.112,.425),(.138,.055,.47),(.136,.02,.50)],[.012,.012,.006,.002])))
for q0 in (.055,.125):c=mixc(c,[.20,.085,.028],s_(.022,.004,np.abs(x-q0-.10*(y-.30)))*s_(.30,.38,y)*s_(.60,.50,y)*.55)
c=mixc(c,[.24,.11,.036],s_(.05,.0,np.abs(x-.30-.25*(.05-y)))*s_(.02,-.08,y)*s_(-.30,-.15,y)*.35)
c=mixc(c,[.075,.036,.026],s_(.014,.004,interp(n,v)));c=mixc(c,[.05,.024,.014],s_(.016,.002,interp(cut,v)))
for i,(px,py) in enumerate([(a,b) for b in (-.145,-.180,-.215,-.250) for a in (.085,.120,.155,.190)]):c=mixc(c,[.12,.06,.03],s_(.011,.005,np.hypot(x-px-.006*(i%4),y-py-.10*(px-.085)))*s_(.4,.5,z))
c=mixc(c,[.10,.05,.02],s_(.03,-.02,np.sqrt(((x-.448)/1)**2+((y-.535)/1)**2+(z+.0)**2)-.10)*s_(.40,.44,y)*.75)
c*=(1+.10*fu*mk)[:,None]*(.22+.78*ao)[:,None]
def nrm(v,f):
    a=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);o=np.zeros_like(v)
    for k in range(3):np.add.at(o,f[:,k],a)
    return o/(np.linalg.norm(o,axis=1)[:,None]+1e-12)
def mirror(v,c,f,n):
    m=v*np.array([-1,1,1]);nm=n*np.array([-1,1,1]);return np.vstack([v,m]),np.vstack([c,c]),np.vstack([f,f[:,::-1]+len(v)]),np.vstack([n,nm])
nn=nrm(v2,f);
if (nn*nr).sum()<0:f=f[:,::-1];nn=-nn
sm=v[:,0]<1e-3;nn[sm,0]=0;nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-9
V,C,F,N=mirror(v2,c,f,nn)
# ---- mane: layered locks. each lock is a flat tapering tuft of three strands with a soft S bend; root on the head, tip outward, down with gravity
LV,LC,LF,LN=[],[],[],[];base=0;ncol=np.array
def lock(p0,dirs,L,w,col,tw,side,seed):
    global base;r=np.random.default_rng(seed);ns,nt=22,21;P=[np.array(p0,float)];dv=np.array(dirs,float);dv/=np.linalg.norm(dv);up=np.array([0,0,1.]);bend=side*r.uniform(.35,.95);
    T=[]
    for i in range(ns):
        u=i/(ns-1);q=dv.copy();ang=bend*np.sin(np.pi*(1.75*u-.35))*.62;c_,s_a=np.cos(ang),np.sin(ang);q=np.array([q[0]*c_-q[1]*s_a,q[0]*s_a+q[1]*c_,q[2]]);q+=np.array([0,-.55*u*u,-.30*u*u]);q/=np.linalg.norm(q);T.append(q)
        if i<ns-1:P.append(P[-1]+q*L/(ns-1))
    P=np.array(P);T=np.array(T);S=np.cross(up+0*T,T);S/=np.linalg.norm(S,axis=1)[:,None]+1e-9;Q=np.cross(T,S);a=np.linspace(0,2*np.pi,nt,endpoint=False);u=np.linspace(0,1,ns)[:,None]
    prof=np.minimum(1,.55+1.6*u)*np.power(np.clip(1-u**2.2,0,1),.62)*w;gr=1+.20*np.cos(7*a+2.6*u*side)+.08*np.cos(3*a+1.3+3*u);cx=np.cos(a)*prof*gr;cz=np.sin(a)*prof*.52*gr;tw_=tw*u;cx,cz=cx*np.cos(tw_)-cz*np.sin(tw_),cx*np.sin(tw_)+cz*np.cos(tw_)
    W=P[:,None]+S[:,None]*cx[...,None]+Q[:,None]*cz[...,None];cc=np.array(col)[None,None]*((.30+.70*np.minimum(1,u*2.2))*(.72+.28*np.clip((gr-.86)/.28,0,1))*(.62+.38*np.clip(np.sin(a)+.6,0,1)))[...,None]*(1+.35*u**2)[...,None]
    idx=np.arange(ns*nt).reshape(ns,nt)+base;f=[]
    A=idx[:-1];B=idx[1:];A2=np.roll(A,-1,1);B2=np.roll(B,-1,1);f=np.concatenate([np.stack([A,A2,B2],-1).reshape(-1,3),np.stack([A,B2,B],-1).reshape(-1,3)])
    LV.append(W.reshape(-1,3));LC.append(cc.reshape(-1,3));LF.append(f);base+=ns*nt
def pal(k,r):
    A,B,Cc=np.array([.56,.29,.085]),np.array([.33,.145,.042]),np.array([.105,.046,.018]);c=A*(1-k*2)+B*k*2 if k<.5 else B*(2-2*k)+Cc*(2*k-1);return c*r.uniform(.78,1.2)
r=np.random.default_rng(3);j=0
# rings from the back (long, dark) to the front (short, golden): radius of the roots, depth, lock length, width
for q,(n_,rx,ry,cy,zr,L,w,out,dk) in enumerate([(58,.56,.60,.10,-.46,.66,.066,-.25,1.0),(58,.555,.60,.09,-.36,.58,.062,-.10,.85),(58,.54,.59,.08,-.25,.50,.058,.06,.65),(58,.52,.57,.07,-.14,.42,.053,.20,.45),(58,.495,.54,.07,-.03,.33,.048,.34,.28),(58,.455,.50,.06,.07,.25,.040,.48,.14),(52,.425,.47,.04,.15,.17,.030,.62,.06)]):
    for i in range(n_):
        t=(i+.5*(q%2)+r.uniform(-.25,.25))/n_*2*np.pi;sx,sy=np.sin(t),np.cos(t);low=max(0,-sy);k=1+.38*low+.10*max(0,sy)
        if q>=4 and abs(sx)>.45 and .35<sy<.92:continue   # room for the ears
        if q>=5 and low>.72:continue
        x0,y0=rx*sx*(1-.18*low),cy+ry*sy*(1+.06*low);z0=zr+.05*r.uniform(-1,1)+.10*low*(q>=2);side=1 if sx<0 else -1
        lock((x0,y0,z0),(sx*(1-.35*low),sy-.10,out+r.uniform(-.08,.08)),L*k*r.uniform(.82,1.18),w*r.uniform(.85,1.2),pal(np.clip(dk+.25*low*(q>1)-.05+r.uniform(-.1,.1),0,1),r),r.uniform(-.8,.8),side*(1 if r.random()<.86 else -1),100+j);j+=1
# forelock between the ears, and the beard under the chin
for i in range(64):
    e=i%2;t=((i-31.5)/31.5);lock((.29*t,.545+.055*e-.11*t*t+.02*r.uniform(-1,1),.215-.10*e+.02*r.uniform(-1,1)),(.95*t+.12*r.uniform(-1,1),.80,.10-.1*e),r.uniform(.16,.24)+.08*e,.030+.008*e,pal(.38+.15*r.uniform(-1,1),r),r.uniform(-.6,.6),1 if t<0 else -1,400+i)
for i in range(58):
    t=(i-28.5)/28.5;lock((.27*t,-.47-.05*(1-t*t)+.02*r.uniform(-1,1),.24-.16*abs(t)+.08*r.uniform(-1,1)),(.38*t,-1,.10),r.uniform(.30,.48)*(1.1-.25*abs(t)),.036,pal(.45+.2*r.uniform(-1,1),r),r.uniform(-.6,.6),1 if t>0 else -1,500+i)
MV,MC,MF=np.vstack(LV),np.vstack(LC),np.vstack(LF);MN=nrm(MV,MF);print('head',len(V),len(F),'mane',len(MV),len(MF))
def pack(v,c,f,n):return struct.pack('<II',len(v),len(f))+v.astype('<f4').tobytes()+(np.clip(n,-1,1)*127).round().astype('i1').tobytes()+(np.clip(c,0,1)**(1/2.2)*255).round().astype('u1').tobytes()+(b'\0'*((-6*len(v))%4))+f.astype('<u4').tobytes()
open('lion.bin','wb').write(pack(V,C,F,N)+pack(MV,MC,MF,MN));print(MV.min(0),MV.max(0))
