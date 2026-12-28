# close map of Phu Sang: 24 x 26 km at 10 m, with its heights
import json,sys
src=open('dem.py').read().split("to(10,")[0];exec(src)
from rasterio.windows import from_bounds as fb
from rasterio.warp import transform
from scipy import ndimage as nd
OUT='/home/user/youtube/ride/phayao/';CE,CN=594600,2118620
km=lambda lo,la:[((a-CE)/1000,(CN-b)/1000) for a,b in zip(*transform('EPSG:4326','EPSG:32647',[lo],[la]))][0]
P=dict(fall=km(100.37691,19.66378),office=km(100.375152,19.660199),town=km(100.2946,19.5250));print(P)
X0,Z0,X1,Z1=38,-70,62,-44;S='https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/47/Q/PB/2026/12/S2C_47QPB_20261209_1_L2A/TCI.tif'
E0,E1,N1,N0=CE+X0*1000,CE+X1*1000,CN-Z0*1000,CN-Z1*1000
def rd(q):
    o=np.zeros(((Z1-Z0)*100,(X1-X0)*100,3),np.uint8)
    with rasterio.open(S.replace('PB',q)) as d:
        b=d.bounds;n1=min(N1,b.top);n0=max(N0,b.bottom);a=d.read(window=fb(E0,n0,E1,n1,d.transform)).transpose(1,2,0);r=int(round((N1-n1)/10));o[r:r+a.shape[0],:a.shape[1]]=a;print(q,b,a.shape,a.mean())
    return o
c=rd('PB')
to(13,(100.22,19.50,100.54,19.82),E0,N1,20,(X1-X0)*50,(Z1-Z0)*50,'demS');h=np.load('demS.npy')
g=c.astype(np.float32)/255;g=1-np.exp(-g*3.1);l=g.mean(-1,keepdims=True);g=(l+(g-l)*1.22)*np.array([.98,1.03,.97])
gy,gx=np.gradient(nd.gaussian_filter(h,1),20);n=np.stack([-gx*1.6,gy*1.6,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);s=(n@np.array([-.5,.45,.74])/.74).clip(.25,1.45);s=np.asarray(Image.fromarray(s.astype(np.float32)).resize(c.shape[1::-1],3))[...,None]
g=(g*(.55+.45*s)).clip(0,1);im=Image.fromarray((g*255).astype(np.uint8));im.save(OUT+'sang.jpg',quality=86);im.resize((960,1040)).save('sang.jpg')
nx,nz=(X1-X0)*20,(Z1-Z0)*20;H=np.asarray(Image.fromarray(h).resize((nx,nz),2));np.round(H*8).astype(np.int16).tofile(OUT+'sang.bin');print(nx,nz,H.min(),H.max())
json.dump(dict(box=[X0,Z0,X1,Z1],nx=nx,nz=nz,places=P),open(OUT+'sang.json','w'))
