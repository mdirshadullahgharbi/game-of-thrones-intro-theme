#!/usr/bin/env python3
"""Turn regions/<name>/region.json into the map files the film needs.

  python tools/make_region.py goa            everything
  python tools/make_region.py goa --only names   only the letters (after changing a name)

Reads  map.boundary (a GeoJSON file in the region folder, or "ne:Goa" for a rough public domain outline), map.rivers, map.cities, map.relief, places.
Writes world.json, height.bin, mask.png, urban.png, hills.json and glyphs.json into the region folder. Downloads are kept in data-cache/.
"""
import argparse,json,math,pathlib,sys,numpy as np,cv2
P=pathlib.Path(__file__).resolve();sys.path.insert(0,str(P.parent));ENG=P.parent.parent
a=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter);a.add_argument('region');a.add_argument('--only',choices=['names','hills']);o=a.parse_args()
D=ENG/'regions'/o.region;RG=json.load(open(D/'region.json',encoding='utf8'));MP=RG['map'];PL=RG['places']
def names():
    import uharfbuzz as hb
    from fontTools.ttLib import TTFont
    from fontTools.pens.recordingPen import DecomposingRecordingPen
    def run(text,font):
        t=TTFont(font);gs=t.getGlyphSet();F=hb.Font(hb.Face(hb.Blob.from_file_path(str(font))));b=hb.Buffer();b.add_str(text);b.guess_segment_properties();hb.shape(F,b);x=0;out=[]
        for i,p in zip(b.glyph_infos,b.glyph_positions):
            n=t.getGlyphName(i.codepoint)
            if n=='.notdef':raise SystemExit(f'{font.name} has no letters for "{text}": set localFont in region.json to a font that has')
            pen=DecomposingRecordingPen(gs);gs[n].draw(pen);out.append(dict(x=x+p.x_offset,y=p.y_offset,cmd=[[c,[list(q) for q in v]] for c,v in pen.value]));x+=p.x_advance
        return dict(upm=t['head'].unitsPerEm,w=x,g=out)
    en,lo=ENG/RG.get('titleFont','fonts/cinzel900.ttf'),ENG/RG.get('localFont','fonts/deva700.ttf')
    G={RG['title']:dict(en=run(RG['title'],en),local=run(RG['titleLocal'],lo))}
    if RG.get('emblemText'):G['EMBLEM']=run(RG['emblemText'],ENG/RG['emblemFont'])
    json.dump(G,open(D/'glyphs.json','w'),separators=(',',':'));print('letters done')
def hills():
    # real hill shapes: hill.centre [lon, lat], hill.km = real length across the 3.2 units of the model, hill.angle = turn in degrees
    from fetch_map import heights
    O={}
    for k,p in PL.items():
        h=p.get('hill')
        if not h or not h.get('centre'):continue
        N=96;xs=np.linspace(-1.6,1.6,N)*h['km']/3.2;X,Z=np.meshgrid(xs,xs);c,s=math.cos(math.radians(h.get('angle',0))),math.sin(math.radians(h.get('angle',0)));lo,la=h['centre']
        R=h['km']*1.2;n=400;gx=lo+np.linspace(-R,R,n)/(111.32*math.cos(math.radians(la)));gy=la-np.linspace(-R,R,n)/110.9;E=cv2.GaussianBlur(heights(gx,gy,14),(0,0),1.2)
        g=cv2.remap(E,(((X*c-Z*s)/R+1)/2*(n-1)).astype(np.float32),(((X*s+Z*c)/R+1)/2*(n-1)).astype(np.float32),cv2.INTER_CUBIC);base=np.percentile(E,20);g=np.clip(g-base-6,0,None)
        x=np.linspace(-1.6,1.6,N);e=np.hypot(*np.meshgrid(x/1.42,x/1.3));g*=np.clip((1-e)/.18,0,1);O[h['data']]=[round(float(v/max(1,g.max())),3) for v in g.ravel()];print(p['name'],'hill stands',round(float(g.max())),'m above the plain')
    if O:json.dump(O,open(D/(RG.get('hills') or 'hills.json'),'w'))
def world():
    import shapely,fetch_map as fm,pyarrow.parquet as pq
    from shapely import wkb
    from shapely.geometry import shape
    b=MP['boundary']
    if b.startswith('ne:'):geo=shape(fm.natural_earth(b[3:]))
    else:
        g=json.load(open(D/b));geo=shapely.union_all([shape(f['geometry']).buffer(0) for f in g['features']]) if 'features' in g else shape(g.get('geometry',g))
    main=max(getattr(geo,'geoms',[geo]),key=lambda p:p.area);w0,s0,e0,n0=main.bounds;mid=((w0+e0)/2,(s0+n0)/2)
    # one map unit is chosen so that every region fills the picture like the first film did: about 144 x 104 units
    c=math.cos(math.radians(mid[1]));ky=min(143.5/((e0-w0)*c),103.7/(n0-s0));kx=ky*c;K=6;fit=[kx*100/K,1920-kx*100/K*mid[0],-ky*100/K,1080+ky*100/K*mid[1]]
    U=lambda lo,la:((lo-mid[0])*kx,(mid[1]-la)*ky);X0,X1,Z0,Z1=-104.,104.,-86.,80.;W=8192;PPU=W/(X1-X0);H=round((Z1-Z0)*PPU/4)*4;gw,gh=2048,H//4
    box=(mid[0]+X0/kx,mid[1]-Z1/ky,mid[0]+X1/kx,mid[1]-Z0/ky);km=110.9/ky;print(f'1 unit = {km:.2f} km; map box',[round(v,3) for v in box],flush=True)
    C=ENG/'data-cache'/o.region;C.mkdir(parents=True,exist_ok=True);rel=(C/'release.txt').read_text() if (C/'release.txt').exists() else fm.release();(C/'release.txt').write_text(rel);print('Overture release',rel,flush=True)
    for th,ty,cols in [('base','water',['subtype','class','names']),('base','land_cover',['subtype']),('base','infrastructure',['subtype','class','names'])]:fm.overture(rel,th,ty,cols,box,C/f'{ty}.parquet')
    px=lambda c:np.stack([(np.asarray(c)[:,0]-mid[0])*kx-X0,(mid[1]-np.asarray(c)[:,1])*ky-Z0],1)*PPU
    def fill(m,g,v=255):
        for p in getattr(g,'geoms',[g]):
            if p.geom_type=='Polygon':cv2.fillPoly(m,[np.round(px(r.coords)*8).astype(np.int64).clip(-2**27,2**27).astype(np.int32) for r in [p.exterior,*p.interiors]],v,cv2.LINE_8,3)
    clip=shapely.box(*box).buffer(.02);riv=np.zeros((H,W),np.uint8);A=kx*ky;L={}
    wt=[r for r in pq.read_table(C/'water.parquet').to_pylist()]
    for r in wt:
        r['g']=g=wkb.loads(r['geometry']);n=r['names'] or {};r['n']=(dict(n.get('common') or []).get('en') or n.get('primary') or '').strip()
        if 'Line' in g.geom_type and r['class']=='river' and r['n']:L[r['n']]=L.get(r['n'],0)+shapely.intersection(g,clip).length*ky
    want={k.lower():v for k,v in (MP.get('rivers') or {k:max(.14,.42-.04*i) for i,(k,v) in enumerate(sorted(L.items(),key=lambda x:-x[1])[:8])}).items()}
    print('longest rivers:',', '.join(f'{k} ({v*km:.0f} km)' for k,v in sorted(L.items(),key=lambda x:-x[1])[:14]));print('drawn:',want)
    for r in wt:
        g=r['g']
        if 'Polygon' in g.geom_type:
            if r['subtype']=='ocean' or r['class'] in('ocean','sea','bay','strait') or (r['class']=='river' and g.area*A>.05) or (r['subtype'] in('lake','reservoir') and g.area*A>.16):
                fill(riv,shapely.intersection(shapely.make_valid(g),clip))
        elif r['class']=='river' and r['n'].lower() in want:
            v=want[r['n'].lower()]
            for l in getattr(g,'geoms',[g]):cv2.polylines(riv,[np.round(px(l.coords)*8).astype(np.int32)],False,255,max(2,int(v*PPU*(.42 if v>.3 else .8))),cv2.LINE_8,3)
    el=lambda n:cv2.getStructuringElement(2,(n,n));riv=cv2.morphologyEx(cv2.dilate(riv,el(7)),cv2.MORPH_CLOSE,el(9))
    O=np.stack(U(*np.asarray(main.simplify(.06/ky).exterior.coords)[:,:2].T),1);st=np.zeros((H,W),np.uint8);cv2.fillPoly(st,[np.round((O-[X0,Z0])*PPU).astype(np.int32)],255)
    sd=lambda m:cv2.distanceTransform(m,cv2.DIST_L2,5)-cv2.distanceTransform(255-m,cv2.DIST_L2,5);SR=np.clip(cv2.GaussianBlur(sd(riv),(0,0),1.6)/PPU,-99,99) if riv.any() else np.full((H,W),-9,np.float32);SS=sd(st)/PPU
    lc=pq.read_table(C/'land_cover.parquet',columns=['subtype','geometry']);fo=np.zeros((H,W),np.uint8);ur=np.zeros((H,W),np.uint8)
    for s,g in zip(lc['subtype'].to_pylist(),lc['geometry'].to_pylist()):
        if s in('forest','urban'):fill(fo if s=='forest' else ur,wkb.loads(g))
    fo=cv2.GaussianBlur(fo,(0,0),7);ur=cv2.GaussianBlur(ur,(0,0),5)
    # places stand on a platform 1.6 units wide: move each one off the water, and say how far
    S={};gy,gx=np.gradient(cv2.GaussianBlur(SR,(0,0),20))
    for p in PL.values():
        x,z=U(p['lon'],p['lat']);u=(x,z)
        if not st[int((z-Z0)*PPU),int((x-X0)*PPU)]:print('WARNING',p['name'],'is outside the outline: check lon and lat')
        for _ in range(400):
            i,j=int((z-Z0)*PPU),int((x-X0)*PPU)
            if -SR[i,j]>=1.62:break
            g=np.array([gx[i,j],gy[i,j]]);g/=np.hypot(*g)+1e-9;x-=g[0]*.03;z-=g[1]*.03
        S[p['stop']]=[round(float(x),3),round(float(z),3)];d=math.hypot(x-u[0],z-u[1])
        if d>.1:print(p['name'],f'moved {d*km:.1f} km away from the water')
    q=list(S.items())
    for i in range(len(q)):
        for j in range(i):
            d=math.dist(q[i][1],q[j][1])
            if d<4:print(f'WARNING {q[i][0]} and {q[j][0]} are only {d:.1f} units apart: below 4 their towns run into each other')
    lo=((np.arange(gw)+.5)/gw*(X1-X0)+X0)/kx+mid[0];la=mid[1]-((np.arange(gh)+.5)/gh*(Z1-Z0)+Z0)/ky
    e=np.clip(fm.heights(lo,la,int(np.clip(9+round(math.log2(7.2/(box[2]-box[0]))),5,13))),0,9000);sm=cv2.GaussianBlur(e,(0,0),3.2);rough=cv2.GaussianBlur(np.abs(e-cv2.GaussianBlur(e,(0,0),6)),(0,0),5);e=sm+(e-sm)*np.clip((rough-6)/20,0,1)*.75
    Y=6.2*(1-np.exp(-e/1000*2.3*MP.get('relief',1)/6.2));R4=cv2.resize(SR.astype(np.float32),(gw,gh),interpolation=cv2.INTER_AREA);wet=np.clip((R4+.12)/.2,0,1);Y=Y*(1-wet)+(cv2.GaussianBlur(cv2.erode(Y,np.ones((9,9))),(0,0),4)-.05)*wet
    XX,ZZ=np.meshgrid((np.arange(gw)+.5)/gw*(X1-X0)+X0,(np.arange(gh)+.5)/gh*(Z1-Z0)+Z0)
    for x,z in S.values():
        y=float(Y[int((z-Z0)/(Z1-Z0)*gh),int((x-X0)/(X1-X0)*gw)]);k=np.clip((2.25-np.hypot(XX-x,ZZ-z))/.75,0,1);k=k*k*(3-2*k)*(1-wet);Y=Y*(1-k)+y*k
    Y.astype('<f4').tofile(D/'height.bin');enc=lambda s,a:np.clip(128+s*a,0,255).astype(np.uint8)
    cv2.imwrite(str(D/'mask.png'),np.dstack([enc(127/3.,SS),fo,enc(127/.8,SR)]));cv2.imwrite(str(D/'urban.png'),cv2.resize(ur,(gw,gh),interpolation=cv2.INTER_AREA))
    # bridges over water, longest first, no two on the same spot
    B=[]
    for r in pq.read_table(C/'infrastructure.parquet').to_pylist():
        if r['subtype']!='bridge':continue
        g=wkb.loads(r['geometry'])
        if g.geom_type!='LineString':continue
        c=px(g.coords)/PPU+[X0,Z0];l=np.hypot(*np.diff(c,axis=0).T).sum()
        if l<.18:continue
        q=np.array(shapely.LineString(c).segmentize(.05).coords);wl=np.mean([SR[int(np.clip((v-Z0)*PPU,0,H-1)),int(np.clip((u-X0)*PPU,0,W-1))]>0 for u,v in q])*l
        if wl>.12:B.append((l,wl,(r['names'] or {}).get('primary'),q))
    B.sort(key=lambda a:-a[1]);keep=[]
    for l,wl,n,q in B:
        if not any(np.hypot(*(q.mean(0)-k[1].mean(0)))<.22 for k in keep) and len(keep)<200:keep.append((n,q))
    json.dump(dict(K=K,fit=fit,X0=X0,Z0=Z0,X1=X1,Z1=Z1,gw=gw,gh=gh,stops=S,cities={n:[round(v,3) for v in U(*c)] for n,c in MP.get('cities',{}).items()},bridges=[dict(n=n,p=np.round(np.vstack([q[::3],q[-1:]]) if len(q)>8 else q,3).tolist()) for n,q in keep]),open(D/'world.json','w'),ensure_ascii=False,separators=(',',':'))
    # a flat picture of the result, to look at before drawing anything in 3D
    v=cv2.resize(np.dstack([np.clip(Y*60,0,255).astype(np.uint8),cv2.resize(fo,(gw,gh)),np.zeros((gh,gw),np.uint8)]),(gw,gh));v[R4>0]=[255,160,60];v[np.abs(cv2.resize(SS.astype(np.float32),(gw,gh)))<.12]=[0,200,255]
    for n,q in keep:cv2.polylines(v,[np.round((q-[X0,Z0])*PPU/4).astype(np.int32)],False,(0,0,255),3)
    for x,z in S.values():cv2.circle(v,(int((x-X0)*PPU/4),int((z-Z0)*PPU/4)),14,(255,255,255),2)
    cv2.imwrite(str(C/'check.jpg'),v);print(len(keep),'bridges. Look at',C/'check.jpg')
if o.only in(None,'names'):names()
if o.only in(None,'hills'):hills()
if o.only is None:world()
