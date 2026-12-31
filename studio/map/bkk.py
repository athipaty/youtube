# map of Bangkok around Rattanakosin and the Chao Phraya, 14 x 18 km, from Sentinel-2 (December 2026)
import json
src=open('dem.py').read().split("to(10,")[0];exec(src)
from rasterio.vrt import WarpedVRT
from rasterio.warp import transform
from PIL import ImageFilter
OUT='@STUDIO@/w44/ride/phayao/'
CE,CN=[round(q[0]) for q in transform('EPSG:4326','EPSG:32647',[100.4942],[13.7441])]
km=lambda lo,la:[((a-CE)/1000,(CN-b)/1000) for a,b in zip(*transform('EPSG:4326','EPSG:32647',[lo],[la]))][0]
P=dict(sanam=km(100.4942,13.7441),isara=km(100.4855,13.7384),tha=km(100.4740,13.7296),palace=km(100.4913,13.7500))
X0,Z0,X1,Z1=-7,-8,7,10;nx,nz=2800,3600
E0,N1=CE+X0*1000,CN-Z0*1000;PXM=(X1-X0)*1000/nx;TR=from_origin(E0,N1,PXM,PXM)
D=[('S2C','20261229'),('S2B','20261231'),('S2C','20261226'),('S2B','20261224'),('S2B','20261221'),('S2C','20261219'),('S2A','20261218'),('S2C','20261216'),('S2B','20261214'),('S2B','20261211')]
def day(d):
    try:
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'), rasterio.open(f'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/47/P/PR/2026/12/{d[0]}_47PPR_{d[1]}_0_L2A/TCI.tif') as f, WarpedVRT(f,crs='EPSG:32647',transform=TR,width=nx,height=nz,resampling=Resampling.cubic) as w: m=w.read().transpose(1,2,0)
    except Exception as e: print(d,str(e)[:90]);m=np.zeros((nz,nx,3),np.uint8)
    print(d,m.mean().round(1),flush=True);return m
C=np.stack(list(T(4).map(day,D)));np.save('bkkC.npy',C)
im=[Image.fromarray(c).resize((350,450)) for c in C];q=Image.new('RGB',(1750,900));[q.paste(a,(350*(i%5),450*(i//5))) for i,a in enumerate(im)];q.save('../bk0.jpg')
print(P);json.dump(dict(box=[X0,Z0,X1,Z1],nx=168,nz=216,places=P),open(OUT+'bangkok.json','w'))
