# raw open map data -> pictures and shapes of the city. Run by "city.py map"; works in the folder map/. 1 unit = 100 m, north = -z
import pyarrow.parquet as pq,shapely,numpy as np,cv2,json,time
from shapely.geometry import LineString,Point,box
import mapbox_earcut as me,shapely.ops,sys;PART=sys.argv[1:]   # parts to make: base ins geo (all if none)
LO,LA=77.22,28.60;KX,KZ=977.5,1108.0
BX=(76.80,28.38,77.40,28.90);X0,X1,Z0,Z1=(BX[0]-LO)*KX,(BX[2]-LO)*KX,-(BX[3]-LA)*KZ,-(BX[1]-LA)*KZ
OUT='./';t0=time.time();log=lambda *a:print('%.0fs'%(time.time()-t0),*a,flush=True)
def rd(f,cols=None):
    t=pq.read_table('data/'+f+'.parquet').to_pydict();t['g']=shapely.transform(shapely.from_wkb(np.array(t['geometry'],dtype=object)),lambda a:np.c_[(a[:,0]-LO)*KX,-(a[:,1]-LA)*KZ]);t['n']=[(n or {}).get('primary') or '' for n in t['names']];return t
WA,LD,LU,IN,SG,BU,BP,DV=[rd(f) for f in ['water','land','land_use','infrastructure','segment','building','building_part','division_area']];log('read')
STOPS={'qutub':(77.18545,28.52442),'lotus':(77.25862,28.55336),'humayun':(77.2507,28.5933),'aksh':(77.27734,28.61253),'red':(77.23873,28.6559),'jama':(77.23338,28.65069),'gate':(77.2295,28.6129)}
VIA={'hanuman':(77.19801,28.64497),'bangla':(77.20909,28.62632)}
P={k:((a-LO)*KX,-(b-LA)*KZ) for k,(a,b) in STOPS.items()}
def polys(gs):
    for g in gs:
        if g is None or g.is_empty:continue
        if g.geom_type=='Polygon':yield g
        elif hasattr(g,'geoms'):yield from polys(g.geoms)
RW={'motorway':17,'trunk':14,'primary':12,'secondary':10,'tertiary':8.5,'residential':6.5,'unclassified':6.5,'living_street':6,'service':4.5,'unknown':5}
class Ras:
    def __init__(s,x0,z0,x1,z1,w,ss=1):s.x0,s.z0=x0,z0;s.k=w*ss/(x1-x0);s.w,s.h=w*ss,int(round((z1-z0)*s.k/ss))*ss;s.ss=ss;s.b=box(x0,z0,x1,z1)
    def px(s,c):return np.round((np.asarray(c)-[s.x0,s.z0])*s.k*16-8).astype(np.int32)
    def fill(s,gs,im=None,v=255):
        im=np.zeros((s.h,s.w),np.uint8) if im is None else im
        for g in polys(gs):
            if not g.intersects(s.b):continue
            r=[s.px(g.exterior.coords)]+[s.px(i.coords) for i in g.interiors]
            if len(r)==1 :cv2.fillPoly(im,r,v,cv2.LINE_8,4)
            else:
                a=np.vstack(r)//16;x0,y0=np.maximum(a.min(0)-1,0);x1,y1=np.minimum(a.max(0)+2,[s.w,s.h])
                if x1<=x0 or y1<=y0:continue
                m=np.zeros((y1-y0,x1-x0),np.uint8);cv2.fillPoly(m,[q-np.int32([x0,y0])*16 for q in r],255,cv2.LINE_8,4);im[y0:y1,x0:x1][m>0]=v
        return im
    def lines(s,gs,ws):
        im=np.zeros((s.h,s.w),np.uint8)
        for g,w in zip(gs,ws):
            if g.geom_type=='LineString' and g.intersects(s.b):cv2.polylines(im,[s.px(g.coords)],False,255,max(1,int(round(w/100*s.k))),cv2.LINE_8,4)
        return im
    def sdf(s,im,R):   # signed distance in map units, + inside, clipped to R
        a=cv2.distanceTransform(im,cv2.DIST_L2,5);b=cv2.distanceTransform(255-im,cv2.DIST_L2,5);d=(a-b)/s.k
        if s.ss>1:d=cv2.resize(d,(s.w//s.ss,s.h//s.ss),interpolation=cv2.INTER_AREA)
        return np.clip(d/R*127+128,1,255).astype(np.uint8)
wi=[i for i in range(len(WA['g'])) if WA['g'][i].geom_type!='LineString' and WA['class'][i] not in('swimming_pool','wastewater','bay')]
WG=[WA['g'][i] for i in wi];OC=[g for g,c in zip(WA['g'],WA['class']) if c=='ocean'];PO=[g for g,c in zip(WA['g'],WA['class']) if c=='swimming_pool']
GR=[g for g,s,c in zip(LU['g'],LU['subtype'],LU['class']) if s in('park','golf','horticulture') or c in('grass','garden','meadow','pitch','cemetery','fairway','green','rough')]+[g for g,s in zip(LD['g'],LD['subtype']) if s in('forest','grass')]
LAND=[g for g,s in zip(LD['g'],LD['subtype']) if s=='land']
SI=[i for i in range(len(SG['g'])) if SG['subtype'][i]=='road' and SG['class'][i] in RW and SG['g'][i].geom_type=='LineString']
def tun(i):return any('is_tunnel' in (f['values'] or []) for f in (SG['road_flags'][i] or []))
SI=[i for i in SI if not tun(i)]
MJ=[i for i in SI if SG['class'][i] in('motorway','trunk','primary','secondary')]
BG=BU['g']
def layers(r,Rw,Rr):
    w=r.fill(WG);wat=r.sdf(w,Rw);s=r.ss
    ds=lambda a:cv2.resize(a,(r.w//s,r.h//s),interpolation=cv2.INTER_AREA) if s>1 else a
    d=cv2.distanceTransform(w,cv2.DIST_L2,5)/r.k;wide=ds(np.clip(d/18*255,0,255).astype(np.uint8))
    gr=cv2.GaussianBlur(ds(r.fill(GR)),(0,0),.8);bl=ds(r.fill(BG));del w
    urb=cv2.blur(bl,(41,41));land=ds((d<=0).astype(np.uint8)*255);wide=np.where(land>127,np.clip(urb.astype(int)*2,0,255).astype(np.uint8),wide)
    ro=r.sdf(r.lines([SG['g'][i] for i in SI if i not in MS],[RW[SG['class'][i]] for i in SI if i not in MS]),Rr);mj=r.sdf(r.lines([SG['g'][i] for i in MJ],[RW[SG['class'][i]] for i in MJ]),Rr)
    pl=ds(r.fill(PO));foot=bl//2+np.where(pl>90,128,0).astype(np.uint8)
    return np.dstack([wide,gr,wat]),np.dstack([foot,mj,ro])     # BGR: R=water sdf G=green B=wide ; R=minor G=major B=footprints(0-127)/pools(128+)
MS=set(MJ)
if not PART or 'base' in PART:
    r=Ras(X0,Z0,X1,Z1,8192,2);a,b=layers(r,.8,.6);cv2.imwrite(OUT+'m1.png',a);cv2.imwrite(OUT+'m2.png',b);log('base',a.shape)
INS={'qutub':(P['qutub'],24,2048),'lotus':(P['lotus'],24,2048),'humayun':(P['humayun'],24,2048),'aksh':(P['aksh'],26,2048),'old':(((P['red'][0]+P['jama'][0])/2+1,(P['red'][1]+P['jama'][1])/2),28,2048),'gate':(P['gate'],28,2048)}
meta={'X0':X0,'X1':X1,'Z0':Z0,'Z1':Z1,'stops':P,'ins':{}}
for k,((cx,cz),w,n) in INS.items():
    meta['ins'][k]=[cx-w/2,cz-w/2,w]
    if PART and 'ins' not in PART:continue
    r=Ras(cx-w/2,cz-w/2,cx+w/2,cz+w/2,n,2);a,b=layers(r,.8,.3);cv2.imwrite(OUT+f'i1_{k}.png',a);cv2.imwrite(OUT+f'i2_{k}.png',b)
log('insets')
if PART and 'geo' not in PART:sys.exit()
# ---- buildings
V2={k:((a-LO)*KX,-(b-LA)*KZ) for k,(a,b) in VIA.items()}
RT=LineString([P['qutub'],P['lotus'],P['humayun'],P['aksh'],P['red'],P['jama'],V2['hanuman'],V2['bangla'],P['gate']])
LMR={'qutub':1.13,'lotus':.42,'humayun':.75,'aksh':.95,'red':.35,'jama':.62,'gate':.45}   # own models stand inside these circles (100 m)
LMN={'Lotus Temple','Qutb Minar','Jama Masjid','India Gate',"Humayun's Tomb"}
LMP=[(Point(P[k]),r) for k,r in LMR.items()]
import collections
near_names=collections.defaultdict(list)
fl=lambda b,h,f:h if h else (f*3.5 if f else None)
MRT=shapely.STRtree([SG['g'][i] for i in SI if SG['class'][i] in('motorway','trunk','primary','secondary')])
items=[];rng=np.random.default_rng(3);NP={}
pid={}
for i,b in enumerate(BP['building_id']):pid.setdefault(b,[]).append(i)
oldc=box((77.205-LO)*KX,-(28.668-LA)*KZ,(77.245-LO)*KX,-(28.640-LA)*KZ);lut=box((77.185-LO)*KX,-(28.628-LA)*KZ,(77.24-LO)*KX,-(28.585-LA)*KZ)
special={}
for i,g in enumerate(BU['g']):
    n=BU['n'][i];h=fl(0,BU['height'][i],BU['num_floors'][i]);ps=pid.get(BU['id'][i],[])
    c=g.centroid;hit=next((k for (p,r),k in zip(LMP,LMR) if p.distance(c)<r),None)
    if hit or n in LMN:special.setdefault(hit or n,[]).append([g,[]]);continue
    if BU['subtype'][i]=='transportation' and False:continue
    if BU['class'][i] in('roof','carport') or (h or 9)<2.6:continue
    dr=RT.distance(c);A=g.area*1e4
    if len(MRT.query(c,predicate='dwithin',distance=.055)) and A<900:continue   # nothing stands on a main road
    if (h or 0)<30 and dr>(18 if A<450 else 27 if A<1500 else 40):continue
    phs=[(BP['g'][j],(BP['min_height'][j] or 0),fl(0,BP['height'][j],BP['num_floors'][j])) for j in ps];phs=[p for p in phs if p[2] and p[2]>p[1]]
    cls=BU['class'][i] or '';isold=oldc.contains(c);islut=lut.contains(c)
    if not h:                                  # no height in the map: assumed, by use, size and quarter
        u=rng.random()
        if isold:h=7+u*8 if A>40 else 4+3*u
        elif islut:h=6+u*3 if A<900 else 9+u*11
        elif cls in('warehouse','industrial','hangar'):h=8+3*u
        elif cls in('train_station','stadium'):h=14
        elif cls in('temple','mosque','church','shrine'):h=9+3*u
        elif A<45:h=3.2+4*u
        elif A<650:h=8.5+u*6.5
        elif A<2500:h=11+u*10
        else:h=12+u*14
        if phs:h=max(h,max(p[2] for p in phs))
    big=max([h]+[p[2] for p in phs])
    st=4 if cls in('mosque','temple','church') else 5 if islut and h<9.5 else 3 if big<17 else 2 if big<45 else (0 if rng.random()<.6 else 1)
    sd=int(rng.integers(0,256));cc=(c.x,c.y)
    if phs and (max(p[2] for p in phs)>=.7*h):
        for gg,a_,b_ in phs:items.append((gg,a_/100,b_/100,st,sd,cc,big))
        if min(p[1] for p in phs)>3 or sum(p[0].area for p in phs)<.5*g.area:items.append((g,0,min(.12,h/100),st,sd,cc,big))
    else:items.append((g,0,h/100,st,sd,cc,big))
log('buildings',len(items))
V=[];U=[];C=[];S=[];I=[];TI=[];nv=0;idx=[]
def ring(g):
    c=np.asarray(g.coords)[:-1]
    return c
for gg,a,b,st,sd,cc,big in items:
    for g in polys([gg.simplify(.012 if big<30 else .006)]):
        rs=[ring(g.exterior)]+[ring(q) for q in g.interiors if q.length>.2]
        if len(rs[0])<3:continue
        ar=shapely.Polygon(rs[0]).exterior.is_ccw;rs[0]=rs[0] if ar else rs[0][::-1];rs[1:]=[q if not shapely.Polygon(q).exterior.is_ccw else q[::-1] for q in rs[1:]]
        ii=[];base=nv
        for q in rs:
            n=len(q);qq=np.vstack([q,q[:1]]);u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(qq,axis=0),axis=1))]
            v=np.empty((2*n+2,3),np.float32);v[0::2,0]=v[1::2,0]=qq[:,0];v[0::2,2]=v[1::2,2]=qq[:,1];v[0::2,1]=a;v[1::2,1]=b;V.append(v);U.append(np.repeat(u,2).astype(np.float32));k=nv+2*np.arange(n)
            ii.append(np.c_[k,k+1,k+2,k+2,k+1,k+3].ravel());nv+=2*n+2
        tr=me.triangulate_float64(np.vstack(rs),np.cumsum([len(q) for q in rs]).astype(np.uint32)).astype(np.int64)
        mp=np.concatenate([base+o+2*np.arange(len(q))+1 for q,o in zip(rs,np.r_[0,np.cumsum([2*len(q)+2 for q in rs])[:-1]])]);t=mp[tr].reshape(-1,3);ii.append(t[:,::1].ravel())
        m=nv-base;C.append(np.tile(np.float32([cc[0],cc[1]]),(m,1)));S.append(np.tile(np.uint8([st,sd,min(255,int(big/2)),0]),(m,1)))
        ii=np.concatenate(ii);I.append(ii);TI.append((int((cc[0]-X0)//12),int((cc[1]-Z0)//12),int(big>=38),len(ii),base,m))
V,U,C,S=np.vstack(V),np.concatenate(U),np.vstack(C),np.vstack(S);log('verts',len(V),'tris',sum(len(i) for i in I)//3)
# group by tile
order=sorted(range(len(TI)),key=lambda k:TI[k][:3]);rem=np.concatenate([np.arange(TI[k][4],TI[k][4]+TI[k][5]) for k in order]);inv=np.empty(len(V),np.int64);inv[rem]=np.arange(len(V))
tiles=[];io=0;IX=[];vo=0;import itertools
for key,g in itertools.groupby(order,key=lambda k:TI[k][:3]):
    g=list(g);nvv=sum(TI[k][5] for k in g);ix=np.concatenate([inv[I[k]] for k in g])-vo;IX.append(ix.astype(np.uint32));tiles.append([*key,vo,nvv,io,len(ix)]);vo+=nvv;io+=len(ix)
with open(OUT+'b.bin','wb') as f:
    for a in (V[rem],U[rem],C[rem],S[rem],np.concatenate(IX)):f.write(a.tobytes())
meta['b']={'nv':len(V),'ni':io,'tiles':tiles,'T':12}
# ---- landmarks' own footprints
rr=lambda g:[[round(x,4),round(z,4)] for x,z in np.asarray(g.exterior.coords)]
meta['sp']={k:[{'o':[rr(p) for p in polys([g])],'p':[{'g':[rr(q) for q in polys([pg])],'a':a,'b':b} for pg,a,b in ps]} for g,ps in v] for k,v in special.items()}
meta['lp']=[[round(a,3) for a in ((P_['g'].centroid.x-P['lotus'][0])*100,(P_['g'].centroid.y-P['lotus'][1])*100)] for P_ in []]
DL=[g for g,n,st_ in zip(DV['g'],DV['n'],DV['subtype']) if n=='Delhi' and st_=='region'][0]
meta['outline']=[np.round(np.asarray(p.simplify(.25).exterior.coords),2).ravel().tolist() for p in polys([DL]) if p.area>50]
# ---- main roads as ribbons, metro
RB=[]
for i in MJ:
    g=SG['g'][i]
    if RT.distance(g)<34:RB.append([{'motorway':0,'trunk':1,'primary':2,'secondary':3}[SG['class'][i]],np.round(np.asarray(g.simplify(.01).coords),3).ravel().tolist()])
MT=[]
for i in range(len(SG['g'])):
    if SG['class'][i] in('subway','monorail','light_rail') and SG['g'][i].geom_type=='LineString' and RT.distance(SG['g'][i])<45:
        g=SG['g'][i];fl_=SG['rail_flags'][i] or []
        cut=lambda w:[(f.get('between') or [0,1]) for f in fl_ if w in (f['values'] or [])]
        tn=cut('is_tunnel');br=cut('is_bridge')
        for a_,b_ in br:
            q=shapely.ops.substring(g,a_,b_,normalized=True)
            if q.geom_type=='LineString' and q.length>.05:MT.append([SG['n'][i],['is_bridge'],np.round(np.asarray(q.simplify(.004).coords),4).ravel().tolist()])
BRG=[]
for i in range(len(SG['g'])):
    g=SG['g'][i]
    if SG['subtype'][i]!='road' or g.geom_type!='LineString' or RT.distance(g)>25:continue
    if any('is_bridge' in (f['values'] or []) for f in (SG['road_flags'][i] or [])):
        w=RW.get(SG['class'][i],3 if SG['class'][i] in('footway','path','cycleway','pedestrian') else 0)
        fl_=[(f.get('between') or [0,1]) for f in SG['road_flags'][i] if 'is_bridge' in (f['values'] or [])]
        for a_,b_ in fl_:
            q=shapely.ops.substring(g,a_,b_,normalized=True)
            if w and q.geom_type=='LineString':BRG.append([w,np.round(np.asarray(q.simplify(.005).coords),3).ravel().tolist()])
SK=[]
json.dump({'roads':RB,'rail':MT,'bridge':BRG,'souk':SK},open(OUT+'roads.json','w'),separators=(',',':'));log('roads',len(RB),'rail',len(MT))
# ---- trees: mapped ones near the route, plus filling of parks near the stops
T=[(g.x,g.y,0) for g,s in zip(LD['g'],LD['class']) if s=='tree' and g.geom_type=='Point' and RT.distance(g)<25]
for g,s in zip(LD['g'],LD['class']):
    if s=='tree_row' and g.geom_type=='LineString' and RT.distance(g)<25:
        for d in np.arange(0,g.length,.09):q=g.interpolate(d);T.append((q.x,q.y,1))
near=[Point(p) for p in P.values()];ST=shapely.STRtree(BG)
for g in polys(GR):
    d=min(min(g.distance(p) for p in near),RT.distance(g)*.9)
    if d>16 or g.area<.004:continue
    n=min(1500,int(g.area*(46 if d<7 else 18)+rng.random()));b=g.bounds;xy=rng.uniform((b[0],b[1]),(b[2],b[3]),(n*3,2));ok=shapely.contains_xy(g,xy[:,0],xy[:,1]);xy=xy[ok][:n]
    if len(xy):T+= [(x,y,2) for x,y in xy]
# street trees: assumed, about one every 60 m on small streets near the route
for i in range(len(SG['g'])):
    g=SG['g'][i]
    if SG['class'][i] in('residential','tertiary','secondary','living_street','unclassified') and g.geom_type=='LineString' and RT.distance(g)<13:
        for d in np.arange(.1,g.length,.3):
            if rng.random()<.5:
                q=g.interpolate(d);a=rng.random()*6.28;T.append((q.x+.06*np.cos(a),q.y+.06*np.sin(a),3))
TT=np.float32(T);pt=shapely.points(TT[:,0],TT[:,1]);bad=np.zeros(len(TT),bool);q=ST.query(pt,predicate='dwithin',distance=.02);bad[q[0]]=True
MR=shapely.STRtree([SG['g'][i] for i in SI]);q=MR.query(pt,predicate='dwithin',distance=.045);bad[q[0]]=True;TT=TT[~bad];TT.tofile(OUT+'trees.bin');log('trees',len(TT))
json.dump(meta,open(OUT+'world.json','w'),separators=(',',':'));log('done')

# ---- fld.png: the open flood plain of the Yamuna, within about 2 km of the river and not built up. Small farm plots are drawn there
a=cv2.resize(cv2.imread(OUT+'m1.png'),(2048,2012),interpolation=cv2.INTER_AREA);u=(X1-X0)/2048
w=(a[...,2]>128).astype(np.uint8);w[:,:1150]=0;n,l,s,_=cv2.connectedComponentsWithStats(w);r=l==1+int(np.argmax(s[1:,4]))
d=cv2.distanceTransform((~r).astype(np.uint8),cv2.DIST_L2,5)*u;b=cv2.GaussianBlur(a[...,0].astype(np.float32),(0,0),2.5)
m=np.clip((21-d)/5,0,1)*np.clip((62-b)/40,0,1);cv2.imwrite(OUT+'fld.png',cv2.GaussianBlur((m*255).astype(np.uint8),(0,0),1.2));log('flood plain')
