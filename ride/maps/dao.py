# map of Doi Chiang Dao and the valley to Mueang Na: 40 x 52 km with its heights, from Sentinel-2 (December 2026) and Terrain Tiles
import json
src=open('dem.py').read().split("to(10,")[0];exec(src)
from rasterio.windows import from_bounds as fb
from rasterio.warp import transform
from scipy import ndimage as nd
from PIL import ImageFilter
OUT='/home/user/youtube/ride/phayao/';CE,CN=594600,2118620
km=lambda lo,la:[((a-CE)/1000,(CN-b)/1000) for a,b in zip(*transform('EPSG:4326','EPSG:32647',[lo],[la]))][0]
P=dict(cave=km(98.9283,19.3937),town=km(98.9640,19.3660),muangna=km(98.965,19.63))
X0,Z0,X1,Z1=-128,-61,-88,-9;R=10
E0,E1,N1,N0=CE+X0*1000,CE+X1*1000,CN-Z0*1000,CN-Z1*1000
B='https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/47/Q/MB/2026/12/'
nx,nz=4000,5200
def cut(d):
    with rasterio.open(B+d+'/TCI.tif') as f: return f.read(window=fb(E0,N0,E1,N1,f.transform),out_shape=(3,nz,nx)).transpose(1,2,0)
D=['S2A_47QMB_20261211_0_L2A','S2B_47QMB_20261214_0_L2A','S2C_47QMB_20261229_0_L2A','S2C_47QMB_20261209_0_L2A'];C=list(T(4).map(cut,D));o=np.zeros((nz,nx,3),np.uint8)
for r in range(0,nz,200):
    b=np.stack([c[r:r+200] for c in C]).astype(np.int16);z=b.max(-1)==0;g=(~z).sum(0);b[z]=9999;b.sort(0);o[r:r+200]=np.where((g>0)[...,None],np.take_along_axis(b,np.maximum((g-1)//2,0)[None,...,None],0)[0],0)
for d,c in zip(D,C): Image.fromarray(c).resize((400,520)).save('../dao_%s.jpg'%d[10:18])
to(12,(98.65,19.2,99.1,19.76),E0,N1,20,2000,2600,'demDao');h=np.load('demDao.npy');m=nd.median_filter(h,7);h=np.where(abs(h-m)>60,m,h)
gy,gx=np.gradient(nd.gaussian_filter(h,1.2),20);n=np.stack([-gx*1.8,gy*1.8,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);s=(n@np.array([-.5,.45,.74])/.74).clip(.25,1.45);s=np.asarray(Image.fromarray(s.astype(np.float32)).resize((nx,nz),3))[...,None]
c=np.asarray(Image.fromarray(o).filter(ImageFilter.UnsharpMask(2,90,1)));g=c.astype(np.float32)/255;g=1-np.exp(-g*3.3);l=g.mean(-1,keepdims=True);k=np.clip((.30-l)/.24,0,1);g=g*(1-k)+(np.array([.17,.29,.19])+g*.8)*k;l=g.mean(-1,keepdims=True);g=(l+(g-l)*1.2)*np.array([.98,1.03,.97]);Image.fromarray(((g*(.68+.55*s)).clip(0,1)*255).astype(np.uint8)).save(OUT+'dao.jpg',quality=78)
a,b=(X1-X0)*16,(Z1-Z0)*16;H=np.asarray(Image.fromarray(nd.gaussian_filter(h,1)).resize((a,b),2));np.round(H*8).astype(np.int16).tofile(OUT+'dao.bin')
i=np.argwhere(h==h[1500:2100,600:1500].max())[0];P['top']=(X0+i[1]*.02,Z0+i[0]*.02)
at=lambda p:float(H[int((p[1]-Z0)*16),int((p[0]-X0)*16)])
for k in P: print(k,[round(v,2) for v in P[k]],round(at(P[k])))
print('max',h.max());json.dump(dict(box=[X0,Z0,X1,Z1],nx=a,nz=b,places=P),open(OUT+'dao.json','w'));Image.open(OUT+'dao.jpg').resize((1000,1300)).save('../v.jpg')
