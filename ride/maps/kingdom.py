import json
from rasterio.warp import transform
from shapely.geometry import shape,Polygon
from shapely.ops import unary_union,transform as st
CE,CN=594600,2118620
def f(x,y,z=None):
    e,n=transform('EPSG:4326','EPSG:32647',list(x),list(y));return [(a-CE)/1000 for a in e],[(CN-b)/1000 for b in n]
D=json.load(open('districts.geojson'))['features']
def U(q): return st(f,unary_union([shape(d['geometry']).buffer(0.002) for d in D if q(d['properties'])]))
def ring(g,s=2.5,b=3):
    g=g.buffer(b).buffer(-2*b).buffer(b).simplify(.4);g=max(g.geoms,key=lambda p:p.area) if g.geom_type!='Polygon' else g
    return [[round(x,1),round(y,1)] for x,y in g.exterior.coords]
P=lambda *n:(lambda p:p['pro_th'] in n)
gave={'พาน','เทิง','เชียงของ','ป่าแดด','ขุนตาล','พญาเม็งราย'}
print(sorted(p['properties']['amp_th'] for p in D if p['properties']['pro_th']=='เชียงราย'))
core=U(P('พะเยา'));g=U(lambda p:p['pro_th']=='เชียงราย' and p['amp_th'] in gave);full=core.union(g)
o=dict(core=ring(core),gave=ring(g),full=ring(full),lanna=ring(U(P('เชียงใหม่','ลำพูน','ลำปาง','เชียงราย','พะเยา','แพร่','น่าน')),b=4),north=ring(U(lambda p:p['pro_th'] in('เชียงใหม่','ลำพูน') or p['pro_th']=='เชียงราย' and p['amp_th'] not in gave),b=4),chiangrai=ring(U(P('เชียงราย','พะเยา'))),province=ring(core,b=.6))
C=dict(chiangmai=(98.987,18.79),sukhothai=(99.704,17.017),lampang=(99.51,18.30),chiangrai=(99.83,19.91),nan=(100.77,18.78),chiangkhong=(100.405,20.26),thoeng=(100.19,19.69),chiangsaen=(100.08,20.27))
x,y=f(*zip(*C.values()));o['towns']={k:[round(a,1),round(b,1)] for k,a,b in zip(C,x,y)}
json.dump(o,open('/home/user/youtube/ride/phayao/kingdom.json','w'));print(o['towns'],{k:len(v) for k,v in o.items()})
