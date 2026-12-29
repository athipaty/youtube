# map of the Chiang Mai - Lamphun basin: 75 x 85 km with its heights, and three true pictures from the satellite (no haze removed)
import json
src=open('dem.py').read().split("to(10,")[0];exec(src)
import re
from rasterio.windows import from_bounds as fb
from rasterio.warp import transform
from scipy import ndimage as nd
OUT='/home/user/youtube/ride/phayao/';CE,CN=594600,2118620
km=lambda lo,la:[((a-CE)/1000,(CN-b)/1000) for a,b in zip(*transform('EPSG:4326','EPSG:32647',[lo],[la]))][0]
P=dict(city=km(98.987,18.788),temple=km(98.9217,18.8049),suthep=km(98.8951,18.8160),lamphun=km(99.008,18.577),doitao=km(98.95,18.95))
X0,Z0,X1,Z1=-135,0,-60,85;R=15
E0,E1,N1,N0=CE+X0*1000,CE+X1*1000,CN-Z0*1000,CN-Z1*1000
B='https://sentinel-cogs.s3.us-west-2.amazonaws.com/'
nx,nz=(X1-X0)*1000//R,int((Z1-Z0)*1000/R)
def ls(q):
    x=urllib.request.urlopen(f'{B}?list-type=2&delimiter=/&prefix=sentinel-s2-l2a-cogs/47/Q/{q}/2026/12/',timeout=15).read().decode();return [(q,p) for p in re.findall('<Prefix>([^<]+)</Prefix>',x) if p.rstrip('/').endswith('L2A')]
def cut(p,step):
    q,p=p
    with rasterio.open(B+p+'TCI.tif') as d:
        b=d.bounds;e0,e1,n0,n1=max(E0,b.left),min(E1,b.right),max(N0,b.bottom),min(N1,b.top);w,h=int(round((e1-e0)/R/step)),int(round((n1-n0)/R/step))
        return int(round((e0-E0)/R)),int(round((N1-n1)/R)),d.read(window=fb(e0,n0,e1,n1,d.transform),out_shape=(3,h,w),resampling=rasterio.enums.Resampling.average).transpose(1,2,0)
S=[(0,(q,'sentinel-s2-l2a-cogs/47/Q/%s/2026/12/%s_%s_L2A/'%(q,d.split('_')[0]+'_47Q'+q,d.split('_',1)[1]))) for q in ('NB','MB','NA','MA') for d in (['S2A_20261211_0','S2B_20261214_0','S2C_20261229_0','S2C_20261209_0'] if q[1]=='B' else ['S2A_20261211_0','S2C_20261229_0','S2C_20261219_0','S2B_20261214_1'])];o=np.zeros((nz,nx,3),np.uint8)
for q in ('NB','MB','NA','MA'):
    K=[p for s,p in S if p[0]==q and s<.6][:4];print(q,[(round(s,3),p[1][-26:]) for s,p in S if p[0]==q][:4],flush=True)
    C=list(T(4).map(lambda p:cut(p,1),K));x,y=C[0][:2];n=C[0][2].shape[0]
    for r in range(0,n,200):
        a=np.stack([c[2][r:r+200] for c in C]);b=a.astype(np.int16);z=b.max(-1)==0;g=(~z).sum(0);b[z]=9999;b.sort(0);m=np.take_along_axis(b,np.maximum((g-1)//2,0)[None,...,None],0)[0].astype(np.uint8);k=(g>0)[...,None];v=o[y+r:y+r+m.shape[0],x:x+m.shape[1]];v[:]=np.where(k,m[:v.shape[0],:v.shape[1]],v)
    del C
np.save('basin.npy',o)

# second step: heights, light and the files for the film
src=open('basin.py').read().split("B='https")[0];exec(src)
from PIL import ImageFilter
nx,nz=5000,5666;c=np.load('basin.npy')
to(12,(98.55,18.33,99.45,19.18),E0,N1,50,1500,1700,'demBA');h=np.load('demBA.npy');m=nd.median_filter(h,7);h=np.where(abs(h-m)>60,m,h)
gy,gx=np.gradient(nd.gaussian_filter(h,.7),50);n=np.stack([-gx*2.8,gy*2.8,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);s=(n@np.array([-.5,.45,.74])/.74).clip(.25,1.45);S=(nx,nz);s=np.asarray(Image.fromarray(s.astype(np.float32)).resize(S,3))[...,None]
c=np.asarray(Image.fromarray(c).filter(ImageFilter.UnsharpMask(2,110,1)));g=c.astype(np.float32)/255;g=1-np.exp(-g*3.3);l=g.mean(-1,keepdims=True);g=(l+(g-l)*1.2)*np.array([.98,1.03,.97]);Image.fromarray(((g*(.52+.6*s)).clip(0,1)*255).astype(np.uint8)).save(OUT+'basin.jpg',quality=76)
a,b=(X1-X0)*8,(Z1-Z0)*8;H=np.asarray(Image.fromarray(nd.gaussian_filter(h,.8)).resize((a,b),2));np.round(H*8).astype(np.int16).tofile(OUT+'basin.bin')
at=lambda p:float(H[int((p[1]-Z0)*8),int((p[0]-X0)*8)])
for k in P: print(k,[round(v,1) for v in P[k]],round(at(P[k])))
json.dump(dict(box=[X0,Z0,X1,Z1],nx=a,nz=b,places=P),open(OUT+'basin.json','w'))
for n,f in (('2026-12-19','clear'),('2026-4-3','haze'),('2026-3-29','plume')):
    v=np.load('l1c/%s.npy'%n);v=(np.clip((v/255.-.10)/.42,0,1)**.8)*np.array([1.05,1,.94]);Image.fromarray((v.clip(0,1)*255).astype('uint8')).save(OUT+'cm%s.jpg'%f,quality=84)
Image.open(OUT+'basin.jpg').resize((1250,1416)).save('../v.jpg')
