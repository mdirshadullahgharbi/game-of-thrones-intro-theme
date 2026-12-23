# lists sudden changes of picture and frames that stand still. Planned cuts sit on whole beats inside a city; anything else is a jump to fix.
import cv2
from concurrent.futures import ThreadPoolExecutor
def run(folder,a,b,FM,RG):
    ok={n for s,k in zip(FM['arrive'],FM['route']) for n in range(int(s),int(s)+2*len(RG['places'][k].get('camera',{'sh':[0]})['sh'])+1,2)}|{FM['title_beat']}
    g=lambda i:cv2.imread(str(folder/('s1_%04d.jpg'%i)),cv2.IMREAD_REDUCED_COLOR_8) if (folder/('s1_%04d.jpg'%i)).exists() else None
    with ThreadPoolExecutor(3) as e:F=list(e.map(g,range(a,b)))
    D=[0 if p is None or q is None else float(cv2.absdiff(p,q).mean()) for p,q in zip(F,F[1:])]
    for k in range(1,len(D)-1):
        m=max(D[k-1],D[k+1],.6)
        if D[k]>1.9*m:
            i=a+k+1;t=(i/24-FM.get('first_beat',.415))/FM.get('beat_seconds',1.0615);print(f'frame {i}  beat {t:.2f}  change {D[k]:.1f} against {m:.1f}  ','planned cut' if any(0<=t-c<.06 for c in ok) else 'LOOK AT THIS')
        if D[k]<.02 and F[k] is not None and F[k+1] is not None:print('frame',a+k,'stands still')
