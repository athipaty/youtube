# map of Lampang: Khun Tan pass, the city and Chae Hom, 44 x 62 km with its heights, from Sentinel-2 (December 2026) and Terrain Tiles
import json
src=open('dem.py').read().split("to(10,")[0];exec(src)
from rasterio.windows import from_bounds as fb
from rasterio.warp import transform
from scipy import ndimage as nd
from PIL import ImageFilter
OUT='/home/user/youtube/ride/phayao/';CE,CN=594600,2118620
km=lambda lo,la:[((a-CE)/1000,(CN-b)/1000) for a,b in zip(*transform('EPSG:4326','EPSG:32647',[lo],[la]))][0]
P=dict(city=km(99.4936,18.2900),station=km(99.4764,18.2783),chaehom=km(99.5575,18.7128),khuntan=km(99.2652,18.5005),pangkha=(-34.2,67.2))
X0,Z0,X1,Z1=-73,43,-28,106;R=10
E0,E1,N1,N0=CE+X0*1000,CE+X1*1000,CN-Z0*1000,CN-Z1*1000
B='https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/47/Q/NA/2026/12/'
nx,nz=3750,5250
def cut(d):
    with rasterio.open(B+d+'/TCI.tif') as f: return f.read(window=fb(E0,N0,E1,N1,f.transform),out_shape=(3,nz,nx)).transpose(1,2,0)
D=['S2A_47QNA_20261211_0_L2A','S2B_47QNA_20261214_0_L2A','S2C_47QNA_20261229_0_L2A','S2C_47QNA_20261209_0_L2A'];C=list(T(4).map(cut,D));o=np.zeros((nz,nx,3),np.uint8)
for r in range(0,nz,200):
    b=np.stack([c[r:r+200] for c in C]).astype(np.int16);z=b.max(-1)==0;g=(~z).sum(0);b[z]=9999;b.sort(0);o[r:r+200]=np.where((g>0)[...,None],np.take_along_axis(b,np.maximum((g-1)//2,0)[None,...,None],0)[0],0)
for d,c in zip(D,C): Image.fromarray(c).resize((375,525)).save('../lp_%s.jpg'%d[10:18])
to(12,(99.1,18.1,99.75,18.85),E0,N1,20,2250,3150,'demLp');h=np.load('demLp.npy');m=nd.median_filter(h,7);h=np.where(abs(h-m)>60,m,h)
gy,gx=np.gradient(nd.gaussian_filter(h,1.2),20);n=np.stack([-gx*1.8,gy*1.8,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);s=(n@np.array([-.5,.45,.74])/.74).clip(.25,1.45);s=np.asarray(Image.fromarray(s.astype(np.float32)).resize((nx,nz),3))[...,None]
c=np.asarray(Image.fromarray(o).filter(ImageFilter.UnsharpMask(2,90,1)));g=c.astype(np.float32)/255;g=1-np.exp(-g*3.3);l=g.mean(-1,keepdims=True);k=np.clip((.30-l)/.24,0,1);g=g*(1-k)+(np.array([.17,.29,.19])+g*.8)*k;l=g.mean(-1,keepdims=True);g=(l+(g-l)*1.2)*np.array([.98,1.03,.97]);Image.fromarray(((g*(.68+.55*s)).clip(0,1)*255).astype(np.uint8)).save(OUT+'lampang.jpg',quality=78)
a,b=(X1-X0)*16,(Z1-Z0)*16;H=np.asarray(Image.fromarray(nd.gaussian_filter(h,1)).resize((a,b),2));np.round(H*8).astype(np.int16).tofile(OUT+'lampang.bin')

at=lambda p:float(H[int((p[1]-Z0)*16),int((p[0]-X0)*16)])
for k in P: print(k,[round(v,2) for v in P[k]],round(at(P[k])))
print('max',h.max());json.dump(dict(box=[X0,Z0,X1,Z1],nx=a,nz=b,places=P),open(OUT+'lampang.json','w'));Image.open(OUT+'lampang.jpg').resize((1000,1400)).save('../v.jpg')
