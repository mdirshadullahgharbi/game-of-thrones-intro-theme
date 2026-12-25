#!/usr/bin/env python3
"""Draw a map-intro film of one real city. Each city has its own folder: city.json (names, times), route.js (camera), and its landmarks.

  python city.py map    delhi                  download the open map and build the city (once)
  python city.py letters delhi                 only the big letters of the title, after a change of "title"
  python city.py beat   delhi 14.5 22 35       test pictures at these beats
  python city.py draw   delhi                  all frames; can be stopped and started again
  python city.py check  delhi                  list sudden changes of picture; each must be a planned cut
  python city.py finish delhi                  names, captions, encoding: video.mp4 and sideways.mp4, both silent

Options: --width 640    smaller pictures, for a fast draft      --work DIR    where pictures go (default work/<city>)
         --workers 3    drawing processes                       --from 0 --to 300   draw only these frames
         --film short   finish: the version under a minute, cut from the same pictures     --audio FILE   finish: add a copy with your own sound file
"""
import argparse,json,math,os,pathlib,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
ENG=pathlib.Path(__file__).resolve().parent;sys.path[:0]=[str(ENG/'tools'),str(ENG.parent/'engine/tools')]
a=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
a.add_argument('job',choices=['map','letters','beat','draw','check','finish']);a.add_argument('city');a.add_argument('at',nargs='*',type=float)
a.add_argument('--film',default='full',choices=['full','short']);a.add_argument('--work');a.add_argument('--width',type=int);a.add_argument('--workers',type=int,default=3)
a.add_argument('--from',dest='a',type=int,default=0);a.add_argument('--to',dest='b',type=int);a.add_argument('--audio');o=a.parse_args()
CITY=ENG/o.city;C=json.load(open(CITY/'city.json',encoding='utf8'));N=C['frames'];B=lambda k:C['beats']['first']+C['beats']['seconds']*k
WK=pathlib.Path(o.work or ENG/'work'/o.city).resolve();F=WK/'frames'
def node(*args,**env):
    e=dict(os.environ,Q=C['draw'],**env);e.setdefault('NODE_PATH',str(ENG/'node_modules'))
    if subprocess.run(['node',str(ENG/'tools/draw.js'),*map(str,args)],env=e).returncode:sys.exit('drawing failed')
if o.job in('map','letters'):
    import letters
    letters.make(CITY,C,ENG.parent/'engine/fonts')
    if o.job=='letters':sys.exit()
    import fetch_map as fm
    M=CITY/'map';D=M/'data';D.mkdir(parents=True,exist_ok=True);R=D/'release.txt'
    if not R.exists():R.write_text(fm.release())
    rel=R.read_text().strip();print('Overture Maps',rel);bl=['id','names','height','num_floors','min_height'];base=['id','names','subtype','class']
    J=[('buildings','building',bl+['class','subtype','has_parts'],'near'),('buildings','building_part',bl+['building_id'],'near'),('base','water',base,'wide'),('base','land',base,'wide'),('base','land_use',base,'wide'),
       ('base','infrastructure',base,'near'),('transportation','segment',base+['road_flags','rail_flags'],'wide')]+([('divisions','division_area',base+['country','region'],'wide')] if C['map'].get('outline') else [])
    for th,ty,cols,bx in J:fm.overture(rel,th,ty,cols,C['map'][bx],D/f'{ty}.parquet')
    subprocess.run([sys.executable,str(CITY/'map.py')],cwd=M,check=True)
    if C['map'].get('sculpture'):subprocess.run([sys.executable,str(CITY/C['map']['sculpture'])],cwd=M,check=True)
    print('the city is ready:',M);sys.exit()
if not (CITY/'map/world.json').exists():sys.exit(f'build the city first: python city.py map {o.city}')
WK.mkdir(parents=True,exist_ok=True)
if o.job=='beat':
    T=[round(B(x),3) for x in o.at];L=[T[k::o.workers] for k in range(min(o.workers,len(T)))]
    with ThreadPoolExecutor(o.workers) as ex:list(ex.map(lambda l:node(o.city,o.width or 1024,WK/'stills',*l),L))
    print('pictures in',WK/'stills')
elif o.job=='draw':
    todo=[i for i in range(o.a,o.b or N) if not (F/f'{i:04d}.jpg').exists() or not (F/f'{i:04d}.jpg').stat().st_size];R=[]
    for i in todo:   # neighbouring frames stay together
        if R and R[-1][1]==i-1 and i-R[-1][0]<120:R[-1][1]=i
        else:R.append([i,i])
    def job(r):node(o.city,o.width or 1920,F,f'f{r[0]}-{r[1]}');print(f'frames {r[0]} to {r[1]} done',flush=True)
    with ThreadPoolExecutor(o.workers) as ex:list(ex.map(job,R))
    print('all drawn')
elif o.job=='check':
    import cv2
    g=lambda i:cv2.imread(str(F/f'{i:04d}.jpg'),cv2.IMREAD_REDUCED_COLOR_8)
    with ThreadPoolExecutor(4) as ex:X=list(ex.map(g,range(o.a,o.b or N)))
    print('missing frames:',sum(x is None for x in X));D=[None if x is None or y is None else float(cv2.absdiff(x,y).mean()) for x,y in zip(X,X[1:])];left=[c for c in C['cuts'] if o.a<B(c)*24<(o.b or N)]
    for k in range(1,len(D)-1):
        if None in D[k-1:k+2]:continue
        n=k+1+o.a;b=(n/24-C['beats']['first'])/C['beats']['seconds'];jump=D[k]>1.8*max(D[k-1],D[k+1],.6);plan=[c for c in left if abs(b-c)<.05]
        if jump and plan:left.remove(plan[0])
        elif jump and not any(abs(b-c)<.05 for c in C['cuts']):print(f'unplanned jump at frame {n}, beat {b:.2f}: {D[k]:.1f}')
    print('planned cuts that show no jump:',left)
else:
    import compose
    IDX,_=compose.film(C,o.film);need={i for i in IDX};miss=[i for i in sorted(need) if not (F/f'{i:04d}.jpg').exists()]
    if miss:sys.exit(f'{len(miss)} frames are not drawn yet, first {miss[0]}: run "draw" first')
    node('names',o.city,WK/'names.json',LAST=str(math.ceil(B(C['cuts'][-1])*24)));one,n=compose.setup(CITY,C,o.film,WK);s='' if o.film=='full' else '_short';v=WK/f'video{s}.mp4'
    if compose.encode(one,n,v):sys.exit('ffmpeg failed')
    X='-c:v libx264 -preset medium -crf 20 -maxrate 16M -bufsize 30M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart'.split()
    subprocess.run(['ffmpeg','-v','error','-y','-i',v,'-an','-vf','transpose=1',*X,WK/f'sideways{s}.mp4'],check=True)
    if o.audio:subprocess.run(['ffmpeg','-v','error','-y','-i',v,'-i',o.audio,'-map','0:v','-map','1:a','-t',str(n/24),'-c:v','copy','-af',f'afade=t=out:st={n/24-2.5}:d=2.5','-c:a','aac','-b:a','256k',WK/f'video{s}_with_sound.mp4'],check=True)
    print('finished films in',WK)
