# finished 3D frames -> film: names on the map, captions, bars, fades, encoding. Used by film.py
import json,subprocess,cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
from concurrent.futures import ThreadPoolExecutor
W,H=1920,1080
def setup(eng,region,film,work):
    """captions and names for one film of one region; returns one(i) -> finished frame i"""
    RG=json.load(open(eng/'regions'/region/'region.json',encoding='utf8'));FM=RG['films'][film];N=FM['frames'];T0,BT=FM.get('first_beat',.415),FM.get('beat_seconds',1.0615);B=lambda k:T0+BT*k;PL=[RG['places'][k] for k in FM['route']]
    AS=FM['arrive'];PER=FM['stay'];NM=[(p['name'],p['caption'],p['local']) for p in PL];FT={'cinzel700.ttf':str(eng/'fonts/cinzel700.ttf'),'local':str(eng/RG.get('localFont','fonts/deva700.ttf'))}
    # the caption comes in on the first cut and leaves as the flight starts
    T=[(B(a),B(a+p+.35),*m) for a,p,m in zip(AS,PER,NM)]
    f_=lambda n,s:ImageFont.truetype(FT[n],s);BW,BH=1000,260
    def cap(rows):
        m=Image.new('L',(BW,BH));d=ImageDraw.Draw(m)
        for y,t,fo,a,tr in rows:
            x=60
            if tr:
                for c in t:d.text((x,y),c,font=fo,fill=a,anchor='lm');x+=fo.getlength(c)+tr
            else:d.text((x,y),t,font=fo,fill=a,anchor='lm')
        a=np.asarray(m,np.float32)/255;sh=np.clip(cv2.GaussianBlur(a,(0,0),12)*1.7,0,.8);A_=a+(1-a)*sh;return a[...,None]*np.array([170,222,250],np.float32),A_[...,None]
    L=[(a,b,*cap([(70,e,f_('cinzel700.ttf',52),255,5),(138,h,f_('local',38),255,0),(192,s,f_('cinzel700.ttf',27),225,1.5)])) for a,b,e,s,h in T]
    # names on the map: from the moment the camera heads for a place until the first cut. names.json (names.js) says where the place is in each frame.
    def labels():
        J=json.load(open(work/'names.json'));G=lambda b:int(np.ceil(B(b)*24-1e-6));out=[];fe,fh=f_('cinzel700.ttf',60),f_('local',44)
        ease=lambda u:(lambda u:u*u*(3-2*u))(min(1,max(0,u)))
        for k,(a,m) in enumerate(zip(AS,NM)):
            e=G(a);l=9.5 if k==0 else AS[k-1]+PER[k-1]+.45;Q=[]
            for i in range(G(l),e):
                v=J[i];b=(i/24-T0)/BT
                if len(v)==1:p=v[0][k]
                else:
                    c=[x[k] for x in v];u,w=ease((b-9.80)/.16),ease((b-10.78)/.16);p=[c[0][j]*(1-u)+(c[1][j]*(1-w)+c[2][j]*w)*u for j in range(4)]
                ok=p[2]>0 and -.13<p[0]<1.13 and p[1]<1.15
                if not ok:Q=[];continue
                Q.append((i,p[0]*W,p[1]*H,p[3]))
            tw=sum(fe.getlength(c)+6 for c in m[0])-6;hw=max(tw,fh.getlength(m[2]))/2
            q=np.array(Q,float);off=np.clip(q[:,3]*1.12,95,360)          # the name floats above the building plot
            X=np.clip(q[:,1],hw+70,W-hw-70);Y=np.clip(q[:,2]-off,170,H-230)
            g=np.exp(-np.arange(-12,13)**2/2/4.**2);g/=g.sum();sm=lambda z:np.convolve(np.pad(z,12,'edge'),g,'valid')
            im=Image.new('L',(int(hw*2)+120,206));d=ImageDraw.Draw(im);x=im.width/2-tw/2
            for c in m[0]:d.text((x,66),c,font=fe,fill=255,anchor='lm');x+=fe.getlength(c)+6
            d.text((im.width/2,128),m[2],font=fh,fill=255,anchor='mm')
            al=np.asarray(im,np.float32)/255;sh=np.clip(cv2.GaussianBlur(al,(0,0),14)*2.1,0,.72)
            for (i,x,y,z),xx,yy in zip(Q,sm(X),sm(Y)):out.append((int(i),dict(x=xx,y=yy,cx=x,cy=y,a=al,s=sh,o=min(1,(i-Q[0][0]+1)/7),pin=0 if k==0 and i<G(11.36) else 1-ease((z-170)/170))))
            print(m[0],'is named on the map from beat %.2f, %.1f s'%((Q[0][0]/24-T0)/BT,len(Q)/24))
        return dict(out)
    GOLD=np.array([170,222,250],np.float32)
    def put(f,q):
        a,s,o=q['a'],q['s'],q['o'];h,w=a.shape;x,y=q['x'],q['y'];M=np.float32([[1,0,x-w/2-(X0:=int(x-w/2)-1)],[0,1,y-80-(Y0:=int(y-80)-1)]])
        a,s=[cv2.warpAffine(z,M,(w+2,h+2)) for z in (a,s)]                   # sub-pixel position, so the name glides
        x1,y1,x2,y2=max(X0,0),max(Y0,66),min(X0+w+2,W),min(Y0+h+2,H-66);a,s=[z[y1-Y0:y2-Y0,x1-X0:x2-X0,None] for z in (a,s)]
        # thin pin to the ground if the place is in the picture, else a small arrow towards it
        cx,cy=q['cx'],q['cy'];ly=y+82;L_=np.zeros((H,W),np.uint8);S=16
        if 0<cx<W and cy<H-66 and cy-ly>12:
            cv2.line(L_,(int(x*S),int(ly*S)),(int(cx*S),int(cy*S)),200,2,cv2.LINE_AA,4);cv2.circle(L_,(int(cx*S),int(cy*S)),int(6*S),255,-1,cv2.LINE_AA,4)
        elif cy<66 and y<196:
            t=np.array([[x-14,y-55],[x+14,y-55],[x,y-72]])*S;cv2.fillPoly(L_,[t.astype(np.int32)],255,cv2.LINE_AA,4)
        r=f[y1:y2,x1:x2].astype(np.float32);A=s+a*(1-s);f[y1:y2,x1:x2]=np.clip(r*(1-A*o)+GOLD*a*o,0,255).astype(np.uint8)
        yy,xx=np.nonzero(L_)
        if len(yy):k=(L_[yy,xx,None]/255.*o*q['pin']).astype(np.float32);f[yy,xx]=(f[yy,xx]*(1-k)+GOLD*k).astype(np.uint8)
    LB=labels();D0=int(B(8)*24)
    def rd(i):f=cv2.imread(str(work/'frames'/('s1_%04d.jpg'%i)));return f if f.shape[1]==W else cv2.resize(f,(W,H),interpolation=cv2.INTER_CUBIC)
    def one(i):
        f=rd(i);t=i/24
        if D0<i<D0+17:k=(i-D0)/17;k=k*k*(3-2*k);f=cv2.addWeighted(f,k,rd(D0),1-k,0)  # map light and city wheels come in over 0.7 s, not in one frame
        f=cv2.addWeighted(f,1.25,cv2.GaussianBlur(f,(0,0),1.4),-.25,0)
        f=cv2.LUT(f,LUT)
        for a,b,c,A_ in L:
            k=min(1,max(0,(t-a)/.35))*min(1,max(0,(b-t)/.25))
            if k>0:y,x=H-84-BH,30;r=f[y:y+BH,x:x+BW].astype(np.float32);f[y:y+BH,x:x+BW]=np.clip(r*(1-A_*k)+c*k,0,255).astype(np.uint8)
        if i in LB:put(f,LB[i])
        f[:66]=0;f[-66:]=0;e=min(1,(N-1-i)/14);return f if e>=1 else (f*e).astype(np.uint8)
    x=np.linspace(0,1,256);LUT=np.clip((x+.10*(x-.42)*x*(1-x)*4)*1.06*255,0,255).astype(np.uint8)
    return one,N

def encode(one,N,out):
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-vf','noise=alls=4:allf=t,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','medium','-crf','18','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',str(out)],stdin=subprocess.PIPE)
    with ThreadPoolExecutor(4) as ex:
        for s in range(0,N,24):
            for f in ex.map(one,range(s,min(N,s+24))):p.stdin.write(f.tobytes())
    p.stdin.close();return p.wait()
