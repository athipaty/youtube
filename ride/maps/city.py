# close map of Chiang Mai: 25 x 25 km at 10 m with its heights
import json
src=open('dem.py').read().split("to(10,")[0];exec(src)
from rasterio.windows import from_bounds as fb
from rasterio.warp import transform
from scipy import ndimage as nd
OUT='/home/user/youtube/ride/phayao/';CE,CN=594600,2118620
km=lambda lo,la:[((a-CE)/1000,(CN-b)/1000) for a,b in zip(*transform('EPSG:4326','EPSG:32647',[lo],[la]))][0]
P=dict(square=km(98.987,18.788),kumkam=km(99.0005,18.7515),suthep=km(98.9217,18.8049),kaew=km(98.9447,18.8110),bridge=km(99.0045,18.7873))
X0,Z0,X1,Z1=-110,28,-85,53
E0,E1,N1,N0=CE+X0*1000,CE+X1*1000,CN-Z0*1000,CN-Z1*1000
# four clear days in December 2026, the middle value of each point
def day(n):
    with rasterio.open('https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/47/Q/MA/2026/12/%s_L2A/TCI.tif'%n) as d: return d.read(window=fb(E0,N0,E1,N1,d.transform)).transpose(1,2,0)
c=np.median(np.stack(list(T(4).map(day,['S2A_47QMA_20261211_0','S2B_47QMA_20261214_1','S2C_47QMA_20261209_0','S2C_47QMA_20261219_0']))),0).astype(np.uint8);print(c.shape)
to(13,(98.80,18.65,99.12,18.95),E0,N1,20,(X1-X0)*50,(Z1-Z0)*50,'demCM');h=np.load('demCM.npy')
m=nd.median_filter(h,9);h=np.where(abs(h-m)>40,m,h);print(h.min(),h.max());gy,gx=np.gradient(nd.gaussian_filter(h,1),20);n=np.stack([-gx*1.6,gy*1.6,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);s=(n@np.array([-.5,.45,.74])/.74).clip(.25,1.45);S=(3500,3500);s=np.asarray(Image.fromarray(s.astype(np.float32)).resize(S,3))[...,None]
from PIL import ImageFilter
c=np.asarray(Image.fromarray(c).resize(S,3).filter(ImageFilter.UnsharpMask(2,110,1)))
g=c.astype(np.float32)/255;g=1-np.exp(-g*3.3);l=g.mean(-1,keepdims=True);g=(l+(g-l)*1.3)*np.array([.98,1.03,.97]);Image.fromarray(((g*(.62+.42*s)).clip(0,1)*255).astype(np.uint8)).save(OUT+'city.jpg',quality=84)
nx,nz=(X1-X0)*20,(Z1-Z0)*20;H=np.asarray(Image.fromarray(nd.gaussian_filter(h,1)).resize((nx,nz),2));np.round(H*8).astype(np.int16).tofile(OUT+'city.bin');print(nx,nz,H.min(),H.max())
json.dump(dict(box=[X0,Z0,X1,Z1],nx=nx,nz=nz,places=P),open(OUT+'city.json','w'));print(P)
a=Image.open(OUT+'city.jpg');z=Image.new('RGB',(2000,1000));z.paste(a.resize((1000,1000)),(0,0));u=[int((P['square'][0]-X0)*140),int((P['square'][1]-Z0)*140)];z.paste(a.crop((u[0]-250,u[1]-190,u[0]+510,u[1]+570)).resize((1000,1000),3),(1000,0));z.save('../v.jpg')
