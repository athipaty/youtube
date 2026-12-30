# map of the south of Nan: the city, Na Noi and its earth pillars, 48 x 82 km with its heights, from Sentinel-2 (December 2026) and Terrain Tiles
import json
src=open('dem.py').read().split("to(10,")[0];exec(src)
from rasterio.vrt import WarpedVRT
from rasterio.warp import transform
from scipy import ndimage as nd
from PIL import ImageFilter
OUT='@STUDIO@/w44/ride/phayao/';CE,CN=594600,2118620
km=lambda lo,la:[((a-CE)/1000,(CN-b)/1000) for a,b in zip(*transform('EPSG:4326','EPSG:32647',[lo],[la]))][0]
P=dict(city=km(100.7717,18.7748),nanoi=km(100.7161,18.3262),wiang=km(100.7470,18.5780),sao=km(100.7527,18.2990))
X0,Z0,X1,Z1=66,30,114,112;nx,nz=3360,5740
E0,N1=CE+X0*1000,CN-Z0*1000;PXM=(X1-X0)*1000/nx;TR=from_origin(E0,N1,PXM,PXM)
B='https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/47/Q/'
def one(a):
    tile,d=a
    for v in '01':
        try:
            with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'), rasterio.open(f'{B}{tile}/2026/12/{d[0]}_47Q{tile}_{d[1]}_{v}_L2A/TCI.tif') as f, WarpedVRT(f,crs='EPSG:32647',transform=TR,width=nx,height=nz,resampling=Resampling.bilinear) as w: return w.read().transpose(1,2,0)
        except Exception as e: err=e
    print('none',tile,d,str(err)[:80]);return np.zeros((nz,nx,3),np.uint8)
D=[('S2A','20261211'),('S2B','20261214'),('S2B','20261221'),('S2B','20261224'),('S2B','20261201'),('S2C','20261206'),('S2C','20261216'),('S2A','20261218'),('S2C','20261226')];TL=['PA'];C=[]
def day(d):
    m=np.zeros((nz,nx,3),np.uint8)
    for a in TL: np.maximum(m,one((a,d)),out=m)
    Image.fromarray(m).resize((336,574)).save('../no_%s.jpg'%d[1]);return m
C+=list(T(3).map(day,D))
np.save('naoC.npy',np.stack(C))
o=np.zeros((nz,nx,3),np.uint8)
for r in range(0,nz,200):
    b=np.stack([c[r:r+200] for c in C]).astype(np.int16);z=b.max(-1)==0;g=(~z).sum(0);b[z]=9999;b.sort(0);o[r:r+200]=np.where((g>0)[...,None],np.take_along_axis(b,np.maximum((g*3)//10,0)[None,...,None],0)[0],0)
0 or to(12,(100.45,18.05,101.1,18.98),E0,N1,20,(X1-X0)*50,(Z1-Z0)*50,'demNao');h=np.load('demNao.npy');m=nd.median_filter(h,7);h=np.where(abs(h-m)>60,m,h)
gy,gx=np.gradient(nd.gaussian_filter(h,1.2),20);n=np.stack([-gx*1.8,gy*1.8,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);s=(n@np.array([-.5,.45,.74])/.74).clip(.25,1.45);s=np.asarray(Image.fromarray(s.astype(np.float32)).resize((nx,nz),3))[...,None]
c=np.asarray(Image.fromarray(o).filter(ImageFilter.UnsharpMask(2,90,1)));g=c.astype(np.float32)/255;g=1-np.exp(-g*3.3);l=g.mean(-1,keepdims=True);k=np.clip((.30-l)/.24,0,1);g=g*(1-k)+(np.array([.17,.29,.19])+g*.8)*k;l=g.mean(-1,keepdims=True);g=(l+(g-l)*1.2)*np.array([.98,1.03,.97]);Image.fromarray(((g*(.68+.55*s)).clip(0,1)*255).astype(np.uint8)).save(OUT+'nanoi.jpg',quality=76)
a,b=(X1-X0)*12,(Z1-Z0)*12;H=np.asarray(Image.fromarray(nd.gaussian_filter(h,1)).resize((a,b),2));np.round(H*8).astype(np.int16).tofile(OUT+'nanoi.bin')
at=lambda p:float(H[int((p[1]-Z0)*12),int((p[0]-X0)*12)])
for k in P: print(k,[round(v,2) for v in P[k]],round(at(P[k])))
print('max',h.max());json.dump(dict(box=[X0,Z0,X1,Z1],nx=a,nz=b,places=P),open(OUT+'nanoi.json','w'));Image.open(OUT+'nanoi.jpg').resize((840,1435)).save('../vmap.jpg')
