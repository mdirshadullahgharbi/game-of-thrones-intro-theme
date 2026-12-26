"""finished pictures of the map -> film: names on the ground, captions, bars, fades. Used by city.py"""
import json,math,pathlib,subprocess,cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
W,H=1920,1080;GOLD=np.array([170,222,250],np.float32);FONTS=pathlib.Path(__file__).resolve().parents[2]/'engine/fonts'
font=lambda n,s:ImageFont.truetype(str(FONTS/n),s)
def spaced(d,x,y,t,f,gap,fill=255):
    for c in t:d.text((x,y),c,font=f,fill=fill,anchor='lm');x+=f.getlength(c)+gap
    return x
def beats(C):
    """film time of a beat, and back. "opening" in city.json: how many beats the opening lasts (8 if left out). All other beats keep their numbers and simply come earlier"""
    f0,bs,op=C['beats']['first'],C['beats']['seconds'],C.get('opening',8)
    return (lambda k:f0+bs*(k-8+op if k>=8 else k*op/8)),(lambda t:(lambda b:b+8-op if b>=op else b*8/op)((t-f0)/bs))
def film(C,which):
    """numbers of the drawn pictures, in the order in which the film shows them"""
    n=C['frames'];f0,bs=C['beats']['first'],C['beats']['seconds'];up=lambda b:math.ceil((f0+bs*b)*24-1e-6)
    if which=='full':return list(range(n)),[n]
    S=C['short']
    if 'parts' in S:P=[range(a,b) for a,b in S['parts']]
    else:
        P=[];at=0
        for a,b in S['beats']:   # whole beats are taken out, so the film stays on the music
            s=round(a-at);z=at+b-a;P.append(range(up(at)+round(s*bs*24) if at else round(s*bs*24),min(n,up(z)+round(s*bs*24))));at=z
    return [i for p in P for i in p],[p[-1]+1 for p in P]
def setup(CITY,C,which,WK):
    B,BACK=beats(C);L0=int(B(8)*24);LO=C['local'];IDX,ENDS=film(C,which);N=len(IDX);F=WK/'frames'
    CP=[(p['arrive']+p['caption'][0],p['arrive']+p['caption'][1],p) for p in C['places']]+[(p['at'],p['until'],p) for p in C.get('more_captions',[])]
    CAPS=[]
    for a,b,p in CP:
        m=Image.new('L',(1000,260));d=ImageDraw.Draw(m);spaced(d,60,70,p['en'],font('cinzel700.ttf',52),5);d.text((60,138),p['local'],font=font(LO['font'],54),fill=255,anchor='lm');spaced(d,60,192,p['line'],font('cinzel700.ttf',27),1.5,225)
        x=np.asarray(m,np.float32)/255;sh=np.clip(cv2.GaussianBlur(x,(0,0),13)*2.6,0,.86);a,b=B(a),B(b)
        for e in ENDS:   # in the short film a caption ends with its part
            if which!='full' and a<e/24<b:b=e/24
        CAPS.append((a,b,x[...,None]*GOLD,(x+(1-x)*sh)[...,None]))
    # names: fixed to one spot of the ground; the camera brings them into view by arriving there
    J=json.load(open(WK/'names.json'));NAMES={}
    for k,p in enumerate(C['places']):
        fe=font('cinzel700.ttf',74);im=Image.new('L',(1240,241));d=ImageDraw.Draw(im);w=sum(fe.getlength(c)+8 for c in p['en'])-8;spaced(d,620-w/2,78,p['en'],fe,8);d.text((620,LO['y']),p['local'],font=font(LO['font'],LO['size']),fill=255,anchor='mm')
        x=np.asarray(im,np.float32)/255;sh=np.clip(cv2.GaussianBlur(x,(0,0),13)*2.1,0,.68);hold=p.get('name_stays',0);c0=math.ceil(B(p['arrive'])*24-1e-6);e=int(B(p['arrive']+hold)*24) if hold else c0;i=c0 if hold else c0-1
        lo=B(p.get('name_from',p['arrive']-2.1))*24
        ok=lambda i:J[i] and all(q[2]>.2 for q in J[i][k]) and np.mean([q[1] for q in J[i][k]])>30 and np.hypot(J[i][k][1][0]-J[i][k][0][0],J[i][k][1][1]-J[i][k][0][1])>230
        while i>lo and ok(i):i-=1
        for n in range(i+1,e):NAMES[n]=(x,sh,np.float32([q[:2] for q in J[n][k]]),min(1,(n-i)/6)*(min(1,(e-n)/9) if hold else 1))
        print(f"{p['en']}: name on the ground for {(e-i-1)/24:.2f} s")
    x=np.linspace(0,1,256);LUT=np.clip((x+.10*(x-.42)*x*(1-x)*4)*1.06*255,0,255).astype(np.uint8);LT=C.get('lighten');BL=C.get('short',{}).get('blend',0) if which!='full' else 0
    def load(i):
        f=cv2.imread(str(F/f'{i:04d}.jpg'));return f if f.shape[1]==W else cv2.resize(f,(W,H),interpolation=cv2.INTER_LANCZOS4)
    def lay(f,q):
        a,s,Q,o=q;h,w=a.shape;x1,y1=np.maximum(np.floor(Q.min(0)).astype(int)-1,[0,66]);x2,y2=np.minimum(np.ceil(Q.max(0)).astype(int)+1,[W,H-66])
        if x2<=x1 or y2<=y1:return
        M=np.array([[1,0,-x1],[0,1,-y1],[0,0,1]],float)@cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),Q);how=cv2.INTER_AREA if np.linalg.norm(Q[1]-Q[0])<w*.6 else cv2.INTER_LINEAR
        a,s=[cv2.warpPerspective(z,M,(int(x2-x1),int(y2-y1)),flags=how)[...,None] for z in(a,s)];r=f[y1:y2,x1:x2].astype(np.float32);f[y1:y2,x1:x2]=np.clip(r*(1-(s+a*(1-s))*o)+GOLD*a*o,0,255).astype(np.uint8)
    joins=[n for n in range(1,N) if IDX[n]!=IDX[n-1]+1]
    def one(n):
        i=IDX[n];f=load(i);t=i/24
        for j in joins:
            if BL and abs(n-j+.5)<BL:   # soft change between two parts of the short film
                k=(n-j+BL)/(2*BL);k=k*k*(3-2*k);f=cv2.addWeighted(load(IDX[j]+n-j),k,load(IDX[j-1]+n-j+1),1-k,0)
        if L0<=i<L0+17:k=(i-L0+1)/18;k=k*k*(3-2*k);f=cv2.addWeighted(f,k,load(L0-1),1-k,0)   # light on the whole map comes in over 0.7 s
        if LT:
            b=BACK(t);k=max(0,min(1,(b-LT[0])/(LT[1]-LT[0]),(LT[3]-b)/(LT[3]-LT[2])))
            if k:f=cv2.LUT(f,np.uint8(255*(np.arange(256)/255)**(1/(1+LT[4]*k*k*(3-2*k)))+.5))
        f=cv2.LUT(cv2.addWeighted(f,1.25,cv2.GaussianBlur(f,(0,0),1.4),-.25,0),LUT)
        for a,b,c,s in CAPS:
            k=min(1,max(0,(t-a)/.35))*min(1,max(0,(b-t)/.25))
            if k>0:r=f[H-344:H-84,30:1030].astype(np.float32);f[H-344:H-84,30:1030]=np.clip(r*(1-s*k)+c*k,0,255).astype(np.uint8)
        if i in NAMES:lay(f,NAMES[i])
        f[:66]=0;f[-66:]=0;e=min(1,(N-1-n)/14);return f if e>=1 else (f*e).astype(np.uint8)
    return one,N
def encode(one,N,out):
    from concurrent.futures import ThreadPoolExecutor
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-vf','noise=alls=4:allf=t,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','medium','-crf','18','-maxrate','18M','-bufsize','34M','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',str(out)],stdin=subprocess.PIPE)
    with ThreadPoolExecutor(4) as ex:
        for s in range(0,N,24):
            for f in ex.map(one,range(s,min(N,s+24))):p.stdin.write(f.tobytes())
    p.stdin.close();return p.wait()
