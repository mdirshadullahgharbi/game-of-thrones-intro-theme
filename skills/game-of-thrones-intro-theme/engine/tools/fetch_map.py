# open map data for one box of longitude and latitude. Used by make_region.py
#  water, land cover, bridges: Overture Maps (OpenStreetMap and ESA WorldCover); heights: Terrain Tiles on AWS
import io,json,math,re,urllib.request,cv2,numpy as np,pyarrow as pa,pyarrow.parquet as pq,pyarrow.compute as pc
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import quote
BASE='https://overturemaps-us-west-2.s3.amazonaws.com/'
def get(u,rng=None,tries=5):
    for t in range(tries):
        try:return urllib.request.urlopen(urllib.request.Request(u,headers={'Range':rng} if rng else {}),timeout=90).read()
        except Exception:
            if t==tries-1:raise
def release():
    # Overture keeps only its newest releases online, so ask which one is there
    x=get(BASE+'?list-type=2&prefix=release/&delimiter=/').decode();return max(re.findall(r'<Prefix>release/(\d{4}-\d\d-\d\d\.\d+)/</Prefix>',x))
class Remote(io.RawIOBase):
    # reads only the parts of a remote file that are asked for
    def __init__(s,k,n):s.u=BASE+quote(k);s.n=n;s.p=0
    def readable(s):return True
    def seekable(s):return True
    def tell(s):return s.p
    def seek(s,o,w=0):s.p=o if w==0 else (s.p+o if w==1 else s.n+o);return s.p
    def read(s,n=-1):
        n=s.n-s.p if n<0 else n
        if n==0 or s.p>=s.n:return b''
        d=get(s.u,f'bytes={s.p}-{min(s.n,s.p+n)-1}');s.p+=len(d);return d
    def readinto(s,b):d=s.read(len(b));b[:len(d)]=d;return len(d)
def overture(rel,theme,typ,cols,box,out):
    if out.exists():return
    keys=[];tok=''
    while 1:
        x=get(BASE+f'?list-type=2&prefix=release/{rel}/theme={theme}/type={typ}/'+('&continuation-token='+quote(tok,safe='') if tok else '')).decode()
        keys+=re.findall(r'<Key>([^<]*parquet)</Key>.*?<Size>(\d+)',x,re.S);m=re.search(r'<NextContinuationToken>([^<]*)',x)
        if not m:break
        tok=m[1]
    x0,y0,x1,y1=box
    def one(a):
        f=pq.ParquetFile(Remote(a[0],int(a[1])));md=f.metadata;ix={md.schema.column(i).path:i for i in range(md.num_columns)};o=[]
        for r in range(md.num_row_groups):
            g=md.row_group(r);s=lambda c:g.column(ix['bbox.'+c]).statistics
            if s('xmin').min>x1 or s('xmax').max<x0 or s('ymin').min>y1 or s('ymax').max<y0:continue
            t=f.read_row_group(r,columns=cols+['bbox','geometry']);b=t['bbox'].combine_chunks();F=b.field
            o.append(t.filter(pc.and_(pc.and_(pc.less(F('xmin'),x1),pc.greater(F('xmax'),x0)),pc.and_(pc.less(F('ymin'),y1),pc.greater(F('ymax'),y0)))))
        return o
    with ThreadPoolExecutor(12) as e:T=[t for o in e.map(one,keys) for t in o]
    T=pa.concat_tables(T);pq.write_table(T,out);print(typ,T.num_rows,'shapes',flush=True)
def heights(lo,la,Z):
    """metres above sea level on the grid lo (columns) x la (rows), from zoom-Z tiles"""
    tx=lambda v:(np.asarray(v)+180)/360*2**Z;ty=lambda v:(1-np.arcsinh(np.tan(np.radians(v)))/math.pi)/2*2**Z
    X,Y=tx(lo),ty(la);x0,x1,y0,y1=int(X.min()),int(X.max()),int(Y.min()),int(Y.max())
    def g(a):
        i=cv2.imdecode(np.frombuffer(get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{a[0]}/{a[1]}.png'),np.uint8),1).astype(np.float32);return i[...,2]*256+i[...,1]+i[...,0]/256-32768
    J=[(x,y) for y in range(y0,y1+1) for x in range(x0,x1+1)]
    with ThreadPoolExecutor(16) as e:R=list(e.map(g,J))
    w=x1-x0+1;M=np.vstack([np.hstack(R[i:i+w]) for i in range(0,len(R),w)])
    return cv2.remap(M,*[v.astype(np.float32) for v in np.meshgrid((X-x0)*256-.5,(Y-y0)*256-.5)],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def natural_earth(name):
    # state and province outlines, public domain. Rough, and borders follow Natural Earth's view: use your country's official outline where that matters.
    d=json.loads(get('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson'))
    f=[f for f in d['features'] if name.lower() in((f['properties'].get('name') or '').lower(),(f['properties'].get('name_en') or '').lower())]
    if len(f)!=1:raise SystemExit(f'Natural Earth has {len(f)} regions called {name}: '+', '.join(str(x["properties"].get("admin")) for x in f))
    return f[0]['geometry']
