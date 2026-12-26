# finished 3D frames -> film: names on the map, captions, bars, fades, encoding. Used by film.py
import json,subprocess,cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
from concurrent.futures import ThreadPoolExecutor
W,H=1920,1080
def setup(eng,region,film,work):
    """captions and names for one film of one region; returns one(i) -> finished frame i"""
    RG=json.load(open(eng/'regions'/region/'region.json',encoding='utf8'));FM=RG['films'][film];N=FM['frames'];T0,BT=FM.get('first_beat',.415),FM.get('beat_seconds',1.0615);B=lambda k:T0+BT*k;PL=[RG['places'][k] for k in FM['route']]
    AS=FM['arrive'];PER=FM['stay'];NM=[(p['name'],p['local']) for p in PL];FT={'cinzel700.ttf':str(eng/'fonts/cinzel700.ttf'),'local':str(eng/RG.get('localFont','fonts/deva700.ttf'))}
    # the caption comes in on the first cut and leaves as the flight starts
    # "captions": [[text, beats], ...] changes the last line during one visit; "badge" is a small outlined tag after it
    T=[]
    for a,p,q in zip(AS,PER,PL):
        for text,beats in q.get('captions') or [[q['caption'],p+.35]]:T.append((B(a),B(a+beats),q['name'],text,q['local'],q.get('badge') if text else None));a+=beats
    f_=lambda n,s:ImageFont.truetype(FT[n],s);BW,BH=1000,260
    def cap(tag,rows):
        m=Image.new('L',(BW,BH));d=ImageDraw.Draw(m)
        for y,t,fo,a,tr in rows:
            x=60
            if tr:
                for c in t:d.text((x,y),c,font=fo,fill=a,anchor='lm');x+=fo.getlength(c)+tr
            else:d.text((x,y),t,font=fo,fill=a,anchor='lm')
        if tag:
            fo=f_('cinzel700.ttf',22);x0=x+26;w=sum(fo.getlength(c)+2 for c in tag);d.rounded_rectangle([x0,y-19,x0+w+26,y+19],9,outline=235,width=2);u=x0+14
            for c in tag:d.text((u,y+1),c,font=fo,fill=240,anchor='lm');u+=fo.getlength(c)+2
        a=np.asarray(m,np.float32)/255;sh=np.clip(cv2.GaussianBlur(a,(0,0),12)*1.7,0,.8);A_=a+(1-a)*sh;return a[...,None]*np.array([170,222,250],np.float32),A_[...,None]
    L=[(a,b,*cap(g,[(70,e,f_('cinzel700.ttf',52),255,5),(138,h,f_('local',38),255,0),(192,s,f_('cinzel700.ttf',27),225,1.5)])) for a,b,e,s,h,g in T]
    # Names on the map: painted on the ground in front of each place and fixed to that spot. The camera brings a name into view by arriving there;
    # it never starts while the last place is still being left, and never slides along with the camera. On the first cut the caption takes over.
    GOLD=np.array([170,222,250],np.float32)
    def labels():
        J=json.load(open(work/'names.json'));G=lambda b:int(np.ceil(B(b)*24-1e-6));out={};fe,fh=f_('cinzel700.ttf',74),f_('local',58);PH=241
        for k,(a,m) in enumerate(zip(AS,NM)):
            e=G(a);tw=sum(fe.getlength(c)+8 for c in m[0])-8;PW=860;q=min(1,(PW-40)/max(tw,fh.getlength(m[1])))   # very long names are set smaller
            fE,fH=(fe,fh) if q==1 else (f_('cinzel700.ttf',int(74*q)),f_('local',int(58*q)));sp=8*q;tw=sum(fE.getlength(c)+sp for c in m[0])-sp
            im=Image.new('L',(PW,PH));d=ImageDraw.Draw(im);x=PW/2-tw/2
            for c in m[0]:d.text((x,78),c,font=fE,fill=255,anchor='lm');x+=fE.getlength(c)+sp
            d.text((PW/2,168),m[1],font=fH,fill=255,anchor='mm')
            al=np.asarray(im,np.float32)/255;sh=np.clip(cv2.GaussianBlur(al,(0,0),13)*2.2,0,.75);i=e-1
            lo=B(3+FM.get('badge_beats',8)) if k==0 else B(AS[k-1]+PER[k-1]+.4*(a-AS[k-1]-PER[k-1]))   # not before 40% of the flight
            while i/24>lo and all(c[2]>.3 for c in J[i][k]) and np.mean([c[1] for c in J[i][k]])>30:i-=1   # back to the moment the spot comes into the picture
            for n in range(i+1,e):out[n]=(al,sh,np.float32([c[:2] for c in J[n][k]]),min(1,(n-i)/5))
            print(m[0],'comes into view at beat %.2f, %.2f s before the first close view'%(((i+1)/24-T0)/BT,(e-i-1)/24))
        return out
    def put(f,q):
        a,s,Q,o=q;h,w=a.shape;M=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),Q);x1,y1=np.maximum(np.floor(Q.min(0)).astype(int)-1,[0,66]);x2,y2=np.minimum(np.ceil(Q.max(0)).astype(int)+1,[W,H-66])
        if x2<=x1 or y2<=y1:return
        M=np.array([[1,0,-x1],[0,1,-y1],[0,0,1]],float)@M;a,s=[cv2.warpPerspective(z,M,(int(x2-x1),int(y2-y1)),flags=cv2.INTER_AREA if np.linalg.norm(Q[1]-Q[0])<w*.6 else cv2.INTER_LINEAR)[...,None] for z in (a,s)]
        r=f[y1:y2,x1:x2].astype(np.float32);A=s+a*(1-s);f[y1:y2,x1:x2]=np.clip(r*(1-A*o)+GOLD*a*o,0,255).astype(np.uint8)
    # one line under the title at the end: "end_line": {"local": ..., "text": ..., "beat": beats after the title}
    def endline(q):
        im=Image.new('L',(1400,90));d=ImageDraw.Draw(im);fh,fe=f_('local',44),f_('cinzel700.ttf',33);h,e=q.get('local',''),q.get('text','');gap=70 if h and e else 0;w=fh.getlength(h)+gap+sum(fe.getlength(c)+1.5 for c in e);x=700-w/2;d.text((x,45),h,font=fh,fill=255,anchor='lm');x+=fh.getlength(h)+gap/2
        if gap:d.ellipse([x-4,41,x+4,49],fill=220);x+=35
        for c in e:d.text((x,46),c,font=fe,fill=255,anchor='lm');x+=fe.getlength(c)+1.5
        a=np.asarray(im,np.float32)/255;return a[...,None],np.clip(cv2.GaussianBlur(a,(0,0),9)*1.8,0,.8)[...,None]
    EQ=FM.get('end_line');EL=endline(EQ) if EQ else None;EB=B(FM['title_beat']+EQ.get('beat',3.3)) if EQ else 0;EY=918
    LB=labels();D0=int(B(FM.get('badge_beats',8))*24)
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
        k=min(1,max(0,(t-EB)/.8)) if EL else 0
        if k>0:k=k*k*(3-2*k);a,s_=EL;q=f[EY:EY+90,260:1660].astype(np.float32);A_=s_+a*(1-s_);f[EY:EY+90,260:1660]=np.clip(q*(1-A_*k)+np.array([150,214,255],np.float32)*a*k,0,255).astype(np.uint8)
        f[:66]=0;f[-66:]=0;e=min(1,(N-1-i)/14);return f if e>=1 else (f*e).astype(np.uint8)
    x=np.linspace(0,1,256);LUT=np.clip((x+.10*(x-.42)*x*(1-x)*4)*1.06*255,0,255).astype(np.uint8)
    return one,N

def encode(one,N,out):
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-vf','noise=alls=4:allf=t,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','medium','-crf','18','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',str(out)],stdin=subprocess.PIPE)
    with ThreadPoolExecutor(4) as ex:
        for s in range(0,N,24):
            for f in ex.map(one,range(s,min(N,s+24))):p.stdin.write(f.tobytes())
    p.stdin.close();return p.wait()
