#!/usr/bin/env python3
"""Check a finished film, or a small preview of it, picture by picture. Works for any film file, whatever drew it.

  python film_check.py sheets  film.mp4 --out check       measures every frame, then writes sheets of pictures to look at
  python film_check.py verdict views.json --out check     compares what was SEEN on the sheets with the rules; ends with PASS or a list of faults

How to fill in views.json: see references/film-check.md. Write down what the pictures show, not what the plan says.
Needs Python 3.10+, opencv-python-headless and numpy.
"""
import argparse,json,math,pathlib,sys
a=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
a.add_argument('job',choices=['sheets','verdict']);a.add_argument('file',type=pathlib.Path);a.add_argument('--out',type=pathlib.Path,default=pathlib.Path('check'))
a.add_argument('--every',type=int,default=4,help='one picture on the sheets for so many frames; 1 = every single frame')
a.add_argument('--bars',type=float,default=.061,help='height of each black bar as a share of the picture')
o=a.parse_args();o.out.mkdir(parents=True,exist_ok=True)
clock=lambda t:f'{int(t//60)}:{t%60:05.2f}'

def sheets():
    import cv2,numpy as np
    v=cv2.VideoCapture(str(o.file));fps=v.get(cv2.CAP_PROP_FPS)
    if not fps:sys.exit('cannot read '+str(o.file))
    D,L,C,F=[],[],[],[];last=None;n=0
    tile=lambda f,w,i:cv2.putText(cv2.resize(f,(w,round(w*f.shape[0]/f.shape[1])),interpolation=cv2.INTER_AREA),f'{i}  {clock(i/fps)}',(5,14),cv2.FONT_HERSHEY_SIMPLEX,.42,(0,255,255),1,cv2.LINE_AA)
    def sheet(T,cols,name):
        T=T+[np.zeros_like(T[0])]*(-len(T)%cols);cv2.imwrite(str(o.out/name),np.vstack([np.hstack(T[i:i+cols]) for i in range(0,len(T),cols)]),[cv2.IMWRITE_JPEG_QUALITY,88])
    page,look,half=[],0,[]
    while True:
        ok,f=v.read()
        if not ok:break
        h=f.shape[0];b=round(h*o.bars);s=cv2.resize(f[b:h-b],(320,160),interpolation=cv2.INTER_AREA);g=cv2.cvtColor(s,cv2.COLOR_BGR2GRAY)
        D.append(0. if last is None else float(cv2.absdiff(g,last).mean()));L.append(float(g.mean()));C.append(cv2.cvtColor(s,cv2.COLOR_BGR2LAB).reshape(-1,3).mean(0));last=g
        e=cv2.cvtColor(cv2.resize(f[b:h-b],(480,240),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY);F.append([(cv2.Sobel(e,cv2.CV_32F,x,2-x,ksize=3)**2).reshape(4,60,8,60).mean((1,3))+8 for x in(2,0)])
        if n%o.every==0:page.append(tile(f,384,n))
        if n%round(fps/2)==0:half.append(tile(f,240,n))
        if len(page)==30:sheet(page,5,f'look_{look:02d}.jpg');page=[];look+=1
        n+=1
    if page:sheet(page,5,f'look_{look:02d}.jpg');look+=1
    for k in range(0,len(half),80):sheet(half[k:k+80],8,f'overview_{k//80}.jpg')
    jumps=[i for i in range(2,n-1) if D[i]>1.8*max(D[i-1],D[i+1],1.2)]
    def runs(test,least):
        r=[];s=None
        for i in range(n+1):
            t=i<n and test(i)
            if t and s is None:s=i
            if not t and s is not None:
                if i-s>=least:r.append([s,i-1])
                s=None
        return r
    still=runs(lambda i:i and D[i]<.02,3);dark=runs(lambda i:L[i]<6,round(fps/3))
    # light or colour of the whole picture turns over within a quarter of a second without a cut: a flash, or a light switched too fast
    w=max(2,round(fps/4));turn=lambda i:float(np.linalg.norm(C[min(n-1,i+w)]-C[i])) if not any(i<j<=i+w for j in jumps) else 0.
    fast=[]
    for x,y in runs(lambda i:i<n-round(fps*1.5) and turn(i)>45,1):
        if fast and x-fast[-1][1]<=2*w:fast[-1][1]=y+w
        else:fast.append([x,y+w])
    # sharpness jumps from one picture to the next in many of 32 fields, sideways and upright alike, and stays: the lens was switched. Motion blur mostly comes gradually or in one direction
    F=np.array(F);lens=[]
    for i in range(2,n-1):
        if any(abs(i-j)<2 for j in jumps):continue
        p,q=F[i-2:i],F[i:i+2];r=np.maximum((p.min(0)/q.max(0)).min(0),(q.min(0)/p.max(0)).min(0))
        calm=np.maximum((p.max(0)/p.min(0)).max(0),(q.max(0)/q.min(0)).max(0))<1.5;full=np.maximum(p.min((0,1)),q.min((0,1)))>120;hit=(r>2.2)&calm&full
        if hit.sum()>=6 and hit.sum()>=.25*full.sum():lens.append(i)
    T=[]
    for i in lens:
        for k in range(i-2,i+3):v.set(cv2.CAP_PROP_POS_FRAMES,min(n-1,k));ok,f=v.read();T.append(tile(f,384,k))
    for k in range(0,len(T),30):sheet(T[k:k+30],5,f'lens_{k//30}.jpg')
    T=[]
    for x,y in fast:
        for k in np.linspace(max(0,x-2),min(n-1,y+3),10).round().astype(int):v.set(cv2.CAP_PROP_POS_FRAMES,int(k));ok,f=v.read();T.append(tile(f,384,int(k)))
    for k in range(0,len(T),30):sheet(T[k:k+30],5,f'fast_{k//30}.jpg')
    near=sorted({k for j in jumps for k in range(max(0,j-2),min(n,j+3))});T=[]
    for k in near:v.set(cv2.CAP_PROP_POS_FRAMES,k);ok,f=v.read();T.append(tile(f,384,k))
    for k in range(0,len(T),30):sheet(T[k:k+30],5,f'cuts_{k//30}.jpg')
    json.dump(dict(film=o.file.name,fps=fps,frames=n,jumps=jumps,fast=fast,lens=lens,still=still,dark=dark),open(o.out/'numbers.json','w'))
    print(f'{n} frames, {n/fps:.2f} s, every one measured')
    print('sudden changes, each must be a planned cut:',', '.join(f'{j} ({clock(j/fps)})' for j in jumps) or 'none')
    if lens:print('sharpness jumps in one picture, a lens switched?',', '.join(f'{i} ({clock(i/fps)})' for i in lens))
    for name,r in(('light or colour turns over very fast, a flash?',fast),('picture stands still',still),('nearly black',dark)):
        for x,y in r:print(f'{name}: frames {x} to {y} ({clock(x/fps)} to {clock(y/fps)})')
    print(f'now look at {look} sheets look_*.jpg, at cuts_*.jpg (two frames before and after each change), fast_*.jpg (light that turns over fast), lens_*.jpg (sudden blur) and overview_*.jpg in {o.out}, then write views.json')

# limits in beats (travel_share: part of the journey), set after comparing two approved films with one that was sent back; change them in views.json under "limits"
LIM=dict(badge_seconds=4,flight=3,flight_min=1.5,flight_empty=2,travel_share=.25,empty=.5,front=2,place=5,passing=1.5,aerial=2)
def verdict():
    J=json.load(open(o.file,encoding='utf8'));B=J.get('beat_seconds',1.);lim={**LIM,**J.get('limits',{})};V=sorted(J['views'],key=lambda v:v['from']);bad=[];say=lambda t,m:bad.append((t,m));eps=.06
    for v in V:
        if v.get('kind') not in('badge','opening','map','flight','place','title'):sys.exit(f"view at {v['from']}: kind must be badge, opening, map, flight, place or title")
        if v['kind']=='place':
            for k in('place','front','complete'):
                if k not in v:sys.exit(f"view at {v['from']}: say {k!r}")
    num=o.out/'numbers.json';N=json.load(open(num)) if num.exists() else None
    if V[0]['from']>eps:say(0,'the start of the film was not looked at')
    for p,q in zip(V,V[1:]):
        if q['from']-p['to']>eps:say(p['to'],f"nothing written down until {clock(q['from'])}: look at these pictures too")
        if p['to']-q['from']>eps:say(q['from'],'two views overlap: one line for each view')
    d=sum(v['to']-v['from'] for v in V if v['kind']=='badge' and v['from']<V[-1]['to']/2)
    if d>lim['badge_seconds']+.1:say(0,f"the symbol at the start stays {d:.1f} seconds, at most {lim['badge_seconds']}")
    if not d:print('no view of kind "badge": the length of the symbol at the start is not checked')
    seen={}
    for i,v in enumerate(V):
        if v['kind']=='place':seen.setdefault(v['place'],[]).append(i)
    for p in J.get('passing',[]):
        d=sum(v['to']-v['from'] for v in V if p in (v.get('place') or v.get('sees') or ''))/B
        if not d:say(0,f'{p}: promised, but never shown')
        elif d<lim['passing']-eps:say(0,f"{p}: seen for {d:.1f} beats, {lim['passing']} are needed to recognise it")
    for p in J['promised']+[p for p in J.get('passing',[]) if p in seen]:
        if p not in seen:say(0,f'{p}: promised, but never shown');continue
        I=seen[p];X=[V[i] for i in I];t=X[0]['from']
        for i,j in zip(I,I[1:]):
            if any(V[k]['kind']!='map' for k in range(i+1,j)):
                w=sorted({V[k].get('place') or 'a flight' for k in range(i+1,j)});say(V[j]['from'],f"{p} comes back after {', '.join(w)}. Finish one place before the next one starts")
                if not V[i]['complete']:say(V[i]['to'],f'{p} is left while it is still being built')
        if p in J.get('passing',[]):continue
        way=[v for v in V[:I[0]] if v['kind']=='flight' and v['from']>=max([V[k]['to'] for k in range(I[0]) if V[k].get('place') in J['promised']]+[0])-eps]
        d=sum(v['to']-v['from'] for v in way)/B
        if any(V[k].get('place') in J['promised'] for k in range(I[0])) and d<lim['flight_min']-eps:say(t,f"{p} is reached too suddenly: {d:.1f} beats of travel, at least {lim['flight_min']}. Zoom out of the last place and let the camera travel")
        why=next((x['starts_built'] for x in X if x.get('starts_built')),None);d=0
        for x in X:
            if not x.get('empty'):break
            d+=(x['to']-x['from'])/B
        if why:print(f'{p} does not start from zero, reason given: {why}')
        elif not d:say(t,f'{p}: something is already built when the camera arrives. Show the empty place with its name first, then start the building from zero')
        elif d<lim['empty']-eps:say(t,f"{p}: the empty place is seen for {d:.1f} beats, {lim['empty']} are needed before the first part rises")
        if p in J.get('large',[]):
            d=sum(x['to']-x['from'] for x in X if x.get('aerial'))/B
            if d<lim['aerial']-eps:say(t,f"{p}: seen whole from the air for {d:.1f} beats, {lim['aerial']} are needed for a large site")
        f=[x for x in X if x['front'] and x['complete']];d=sum(x['to']-x['from'] for x in f)/B
        if not any(x['front'] for x in X):say(t,f'{p}: the front is never shown')
        elif not X[-1]['complete']:say(X[-1]['to'],f'{p} is never finished: the last view still has missing parts')
        elif d<lim['front']-eps:say(t,f"{p}: finished front shown for {d:.1f} beats, {lim['front']} are needed")
        d=sum(x['to']-x['from'] for x in X)/B
        if d<lim['place']-eps:say(t,f"{p}: only {d:.1f} beats in all, {lim['place']} are needed. Give it more time, or leave the place out")
    for p in seen:
        if p not in J['promised']+J.get('passing',[]):say(V[seen[p][0]]['from'],f'{p} is shown but not on the list of promised places')
    for v in V:
        if v.get('caption') and v['caption']!=v.get('place'):say(v['from'],f"the name {v['caption']} stands over {v.get('place') or 'a flight'}")
        if v['kind']=='place' and v.get('faults'):say(v['from'],f"{v['place']}: {v['faults']}")
        elif v.get('faults'):say(v['from'],v['faults'])
    for key,what in(('caption','name on the screen'),('ground_name','name on the ground')):
        have={v.get('place') for v in V if v.get(key)}
        if not have:print(f'no view has "{key}": write down where a {what} is seen, or it is not checked');continue
        for p in seen:
            if p in J['promised'] and p not in have:say(V[seen[p][0]]['from'],f'{p}: no {what}, although other places have one')
    first=min(V[i[0]]['from'] for i in seen.values());end=max(V[i[-1]]['to'] for i in seen.values());fl=0;run=None;R=[]
    for v in V:
        if v['kind']=='flight' and first<v['from']<end:
            if run and abs(run['to']-v['from'])<=eps:run['to']=v['to'];run['parts'].append(v)
            else:run=dict(v,parts=[v]);R.append(run)
        else:run=None
    for r in R:
        d=(r['to']-r['from'])/B;fl+=d;e=max([0]+[(x['to']-x['from'])/B for x in r['parts'] if not x.get('sees')])
        if d>lim['flight']+eps:say(r['from'],f"flight of {d:.1f} beats, at most {lim['flight']}: fly higher and faster, or put the places in another order")
        if e>lim['flight_empty']+eps:say(r['from'],f"{e:.1f} beats of the flight show nothing to recognise, at most {lim['flight_empty']}")
    share=fl*B/(end-first)
    if share>lim['travel_share']+.005:say(first,f"{share:.0%} of the journey is travel, at most {lim['travel_share']:.0%} is the aim")
    if N:
        ed=[v['from'] for v in V]
        for j in N['jumps']:
            if min(abs(j/N['fps']-e) for e in ed)>.09:say(j/N['fps'],f'sudden change at frame {j} that is not a planned cut')
        for i in N.get('lens',[]):say(i/N['fps'],f'sharpness jumps in one picture, frame {i}: blend the lens setting over half a second')
        for x,y in N.get('fast',[]):
            x/=N['fps'];y/=N['fps']
            if not any(v.get('fast') for v in V if v['from']<y and v['to']>x):say(x,f'light or colour of the whole picture turns over between {clock(x)} and {clock(y)} without a cut: a flash? If it is planned, write the reason as "fast" in that view')
        for x,y in N['still']:
            if x/N['fps']<V[-1]['from']:say(x/N['fps'],f'the picture stands still, frames {x} to {y}')
        if abs(V[-1]['to']-N['frames']/N['fps'])>.1:say(V[-1]['to'],'the end of the film was not looked at')
    else:print('no numbers.json in',o.out,': run "sheets" first, or sudden changes are not checked')
    print('place'.ljust(26),'beats  finished front  first seen')
    for p,I in seen.items():X=[V[i] for i in I];print(p.ljust(26),f"{sum(x['to']-x['from'] for x in X)/B:5.1f}  {sum(x['to']-x['from'] for x in X if x['front'] and x['complete'])/B:14.1f}  {clock(X[0]['from'])}")
    print(f'travel between the places: {fl:.1f} beats, {share:.0%} of the journey')
    if not bad:print('PASS');return
    print(f'\n{len(bad)} fault'+'s'*(len(bad)>1))
    for t,m in sorted(bad):print(f'  {clock(t)}  {m}')
    sys.exit(1)
sheets() if o.job=='sheets' else verdict()
