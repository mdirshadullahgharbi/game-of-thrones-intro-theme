#!/usr/bin/env python3
"""Draw a map-intro film. Everything about the film is in regions/<name>/region.json.

  python film.py still  bihar 14 24 60            test pictures at these seconds
  python film.py beat   bihar 13 13.5 15          test pictures at these beats (beat = 0.415 s + 1.0615 s x number)
  python film.py draw   bihar                     all frames; can be stopped and started again
  python film.py check  bihar                     list sudden changes of picture; each must be a planned cut
  python film.py finish bihar                     names, captions, encoding: video.mp4 and sideways.mp4, both silent

Options: --film short   another film from region.json      --work DIR    where pictures go (default work/<region>-<film>)
         --width 640    smaller pictures, for a fast draft --workers 4   drawing processes (each needs about 3 GB)
         --from 0 --to 300   draw only these frames        --audio FILE  finish: add a copy with your own sound file
"""
import argparse,json,math,os,pathlib,shutil,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
ENG=pathlib.Path(__file__).resolve().parent;sys.path.insert(0,str(ENG/'tools'))
a=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
a.add_argument('job',choices=['still','beat','draw','check','finish']);a.add_argument('region');a.add_argument('at',nargs='*',type=float)
a.add_argument('--film',default='full');a.add_argument('--work');a.add_argument('--width',type=int);a.add_argument('--workers',type=int,default=4)
a.add_argument('--from',dest='a',type=int,default=0);a.add_argument('--to',dest='b',type=int);a.add_argument('--audio');o=a.parse_args()
RG=json.load(open(ENG/'regions'/o.region/'region.json',encoding='utf8'));FM=RG['films'][o.film];N=FM['frames'];B=lambda k:FM.get('first_beat',.415)+FM.get('beat_seconds',1.0615)*k
WK=pathlib.Path(o.work or ENG/'work'/f'{o.region}-{o.film}').resolve();WK.mkdir(parents=True,exist_ok=True)
def node(script,*args,**env):
    e=dict(os.environ,Q=f'&region={o.region}&film={o.film}'+env.pop('q',''),**env)
    e.setdefault('NODE_PATH',str(ENG/'node_modules'));r=subprocess.run(['node',str(ENG/'tools'/script),*map(str,args)],env=e)
    if r.returncode:sys.exit(f'{script} failed')
def runs(todo,size):
    # neighbouring frames stay together, so a worker keeps few monuments in memory
    out=[]
    for i in todo:
        if out and len(out[-1])<size and out[-1][-1]==i-1:out[-1].append(i)
        else:out.append([i])
    return out
def draw(frames,workers):
    F=WK/'frames';todo=[i for i in frames if not (F/f's1_{i:04d}.jpg').exists() or not (F/f's1_{i:04d}.jpg').stat().st_size]
    def job(r):node('draw.js',o.width or 1920,F,f'1,0,{r[-1]+1},24,1,{r[0]}',q='&mb=4');print(f'frames {r[0]} to {r[-1]} done',flush=True)
    with ThreadPoolExecutor(workers) as ex:list(ex.map(job,runs(todo,60)))
if o.job in('still','beat'):
    T=[round(B(x),3) if o.job=='beat' else x for x in o.at];L=[T[k::o.workers] for k in range(min(o.workers,len(T)))]
    with ThreadPoolExecutor(o.workers) as ex:list(ex.map(lambda l:node('draw.js',o.width or 1024,WK/'stills',*[f'1,{t}' for t in l]),L))
    print('pictures in',WK/'stills')
elif o.job=='draw':
    b=o.b or N;p0,p1=[int(B(FM['title_beat']+k)*24) for k in(-6.1,.6)]   # pull-out: every monument is alive, so fewer workers
    draw([i for i in range(o.a,b) if not p0<=i<p1],o.workers);draw([i for i in range(o.a,b) if p0<=i<p1],max(1,o.workers//2));print('all drawn')
elif o.job=='check':
    import check_cuts;check_cuts.run(WK/'frames',o.a,o.b or N,FM,RG)
else:
    import compose;node('names.js',LN=str(math.ceil(B(FM['title_beat'])*24)),LO=str(WK/'names.json'),FI=str(min(200,int(B(FM.get('badge_beats',8))*24))))
    miss=[i for i in range(N) if not (WK/'frames'/f's1_{i:04d}.jpg').exists()]
    if miss:sys.exit(f'{len(miss)} frames are not drawn yet, first {miss[0]}: run "draw" first')
    one,n=compose.setup(ENG,o.region,o.film,WK);v=WK/'video.mp4'
    if compose.encode(one,n,v):sys.exit('ffmpeg failed')
    C='-c:v libx264 -preset medium -crf 20 -maxrate 16M -bufsize 30M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart'.split()
    subprocess.run(['ffmpeg','-v','error','-y','-i',v,'-an','-vf','transpose=1',*C,WK/'sideways.mp4'],check=True)
    if o.audio:subprocess.run(['ffmpeg','-v','error','-y','-i',v,'-i',o.audio,'-map','0:v','-map','1:a','-t',str(N/24),'-c:v','copy','-af',f'afade=t=out:st={N/24-2.5}:d=2.5','-c:a','aac','-b:a','256k',WK/'video_with_sound.mp4'],check=True)
    print('finished films in',WK)
