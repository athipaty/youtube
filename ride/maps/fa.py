# close map of Phu Chi Fa: 30 x 28 km at 10 m, on a clear day and on a morning with real fog, with its heights
import json,sys
src=open('dem.py').read().split("to(10,")[0];exec(src)
from rasterio.windows import from_bounds as fb
from rasterio.warp import transform
from scipy import ndimage as nd
OUT='/home/user/youtube/ride/phayao/';CE,CN=594600,2118620
km=lambda lo,la:[((a-CE)/1000,(CN-b)/1000) for a,b in zip(*transform('EPSG:4326','EPSG:32647',[lo],[la]))][0]
X0,Z0,X1,Z1=46,-94,76,-66;B='https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/47/Q/'
E0,E1,N1,N0=CE+X0*1000,CE+X1*1000,CN-Z0*1000,CN-Z1*1000
def rd(day):
    o=np.zeros(((Z1-Z0)*100,(X1-X0)*100,3),np.uint8);m=2200020
    for q,n0,n1 in(('PB',N0,m),('PC',m,N1)):
        with rasterio.open(B+q+'/2026/'+day%q+'/TCI.tif') as d:
            a=d.read(window=fb(E0,n0,E1,n1,d.transform)).transpose(1,2,0);r=int(round((N1-n1)/10));o[r:r+a.shape[0],:a.shape[1]]=a
    return o
with T(2) as ex: c,f=ex.map(rd,['11/S2C_47Q%s_20261129_0_L2A','12/S2B_47Q%s_20261214_0_L2A'])
to(13,(100.27,19.70,100.66,20.04),E0,N1,20,(X1-X0)*50,(Z1-Z0)*50,'demP');h=np.load('demP.npy')
gy,gx=np.gradient(nd.gaussian_filter(h,1),20);n=np.stack([-gx*1.6,gy*1.6,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);s=(n@np.array([-.5,.45,.74])/.74).clip(.25,1.45);s=np.asarray(Image.fromarray(s.astype(np.float32)).resize(c.shape[1::-1],3))[...,None]
def grade(a,k=1.):
    g=a.astype(np.float32)/255;g=1-np.exp(-g*3.1);l=g.mean(-1,keepdims=True);g=(l+(g-l)*1.22)*np.array([.98,1.03,.97]);return Image.fromarray(((g*(1-k*.45+k*.45*s)).clip(0,1)*255).astype(np.uint8))
grade(c).save(OUT+'fa.jpg',quality=84)
g=f.astype(np.float32);w=(g.min(-1)/255-.12)/.38;w=nd.gaussian_filter(w.clip(0,1),1.5)
t=1-np.exp(-g/255*1.9);g=Image.fromarray((t.clip(0,1)*255).astype(np.uint8));g.resize((1500,1400),1).save(OUT+'fafog.jpg',quality=86)
nx,nz=(X1-X0)*20,(Z1-Z0)*20;H=np.asarray(Image.fromarray(h).resize((nx,nz),2));np.round(H*8).astype(np.int16).tofile(OUT+'fa.bin');print(nx,nz,H.min(),H.max())
hh=lambda x,z:float(h[int((z-Z0)*50),int((x-X0)*50)])
P=dict(top=[57.66,-77.0],thoeng=km(100.19,19.68));
for a in range(0,360,30): print(a,[int(hh(57.66+r*np.sin(np.radians(a)),-77.0-r*np.cos(np.radians(a)))) for r in(0,.1,.2,.3,.5,.8,1,1.5,2,3,5)])
json.dump(dict(box=[X0,Z0,X1,Z1],nx=nx,nz=nz,places=P),open(OUT+'fa.json','w'))
a=Image.open(OUT+'fa.jpg').resize((1000,933));b=Image.open(OUT+'fafog.jpg').resize((1000,933));z=Image.new('RGB',(2000,933));z.paste(a,(0,0));z.paste(b,(1000,0));z.save('../v.jpg')
