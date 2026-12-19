"""Rebuild the optional UK map from a local GeoNames GB.zip and Natural Earth
10m GeoJSON files. See README for sources. No visitor data is involved."""
from pathlib import Path
from zipfile import ZipFile
import json,sys
root=Path(sys.argv[1])
west,east,south,north=-12,4,48,63
def inside(p):
    return west<=p[0]<=east and south<=p[1]<=north
def paths(coords,depth):
    if depth==1:
        yield coords
    else:
        for c in coords: yield from paths(c,depth-1)
def clip(ring):
    for k,edge,side in [(0,west,1),(0,east,-1),(1,south,1),(1,north,-1)]:
        if not ring: break
        result=[]
        a=ring[-1]
        for b in ring:
            keep=(b[k]-edge)*side>=0
            if ((a[k]-edge)*side>=0)!=keep:
                f=(edge-a[k])/(b[k]-a[k])
                result.append([a[i]+(b[i]-a[i])*f for i in (0,1)])
            if keep: result.append(b)
            a=b
        ring=result
    return ring
def layers(key):
    for f in json.loads((root/(key+'.geojson')).read_text())['features']:
        g=f['geometry']
        if key=='roads' and 'Ferry' in str(f['properties'].get('type')):continue
        if not g:continue
        for line in paths(g['coordinates'],{'Polygon':2,'MultiPolygon':3,'LineString':1,'MultiLineString':2}[g['type']]):
            if not any(map(inside,line)):continue
            if 'Polygon' in g['type']:
                yield clip(line)
            else:
                piece=[]
                for p in line:
                    if inside(p):piece.append(p)
                    elif piece:
                        yield piece
                        piece=[]
                if piece:yield piece
def compact(line):
    p=[]
    for x,y,*_ in line:
        v=[round(x,3),round(y,3)]
        if not p or p[-1]!=v:p.append(v)
    return p
places=[]
with ZipFile(root/'GB.zip') as z:
    for line in z.read('GB.txt').decode().splitlines():
        item=line.split('\t')
        if item[6]!='P' or item[7] not in ('PPLC','PPL','PPLA','PPLA2','PPLA3','PPLX'): continue
        pop=int(item[14] or 0)
        if pop<1700 and not (float(item[4])>56 and pop>=350): continue
        places.append((pop,item[1],round(float(item[5]),3),round(float(item[4]),3)))
data={'places':[[x,y,name] for _,name,x,y in sorted(places,reverse=True)]}
for key in ['land','urban_areas','rivers_lake_centerlines','lakes','roads']:
    data[key]=[p for p in map(compact,layers(key)) if len(p)>=2]
print({k:(len(v),len(json.dumps(v))) for k,v in data.items()})
Path('public/art/uk-map.json').write_text(json.dumps(data,separators=(',',':'),ensure_ascii=False)+'\n')
