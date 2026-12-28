# close map of Wiang Nong Lom, Mae Chan and Chiang Saen: 33 x 35 km at 10 m, with its heights
import json,os
src=open('dem.py').read().split("to(10,")[0];exec(src)
from rasterio.windows import from_bounds as fb
from rasterio.warp import transform
from scipy import ndimage as nd
OUT='/home/user/youtube/ride/phayao/';CE,CN=594600,2118620;X0,Z0,X1,Z1=-6,-137,27,-102
km=lambda lo,la:[round(v,3) for v in [((a-CE)/1000,(CN-b)/1000) for a,b in zip(*transform('EPSG:4326','EPSG:32647',[lo],[la]))][0]]
E0,E1,N1,N0=CE+X0*1000,CE+X1*1000,CN-Z0*1000,CN-Z1*1000;B='https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/47/Q/%s/2026/12/S2C_47Q%s_20261219_0_L2A/TCI.tif'
c=np.zeros(((Z1-Z0)*100,(X1-X0)*100,3),np.uint8)
for q in('PC','NC'):
    with rasterio.open(B%(q,q)) as d:
        b=d.bounds;e0,e1=max(E0,b.left),min(E1,b.right);a=d.read(window=fb(e0,N0,e1,N1,d.transform)).transpose(1,2,0);x=int(round((e0-E0)/10));k=a.sum(-1,keepdims=True)>0;c[:,x:x+a.shape[1]]=np.where(k,a,c[:,x:x+a.shape[1]])
to(13,(99.80,20.04,100.20,20.44),E0,N1,20,(X1-X0)*50,(Z1-Z0)*50,'demW');h=np.load('demW.npy')
g=c.astype(np.float32)/255;g=1-np.exp(-g*2.7);l=g.mean(-1,keepdims=True);g=(l+(g-l)*1.25)*np.array([.97,1.03,.98])
gy,gx=np.gradient(nd.gaussian_filter(h,1),20);n=np.stack([-gx*1.8,gy*1.8,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);s=(n@np.array([-.5,.45,.74])/.74).clip(.25,1.4);s=np.asarray(Image.fromarray(s.astype(np.float32)).resize(c.shape[1::-1],3))[...,None]
g=(g*(.55+.45*s)).clip(0,1);im=Image.fromarray((g*255).astype(np.uint8));im.save(OUT+'lom.jpg',quality=84)
nx,nz=(X1-X0)*20,(Z1-Z0)*20;H=np.asarray(Image.fromarray(h).resize((nx,nz),2));np.round(H*8).astype(np.int16).tofile(OUT+'lom.bin')
P=dict(lom=[9.6,-115.8],maechan=km(99.8535,20.1465),chiangsaen=km(100.0885,20.2745),quake=km(100.732,20.503),city=km(99.8325,19.9086),bongkhai=[(588000+690*30-CE)/1000,round((CN-(2256000-535*30))/1000,2)])
px=lambda x,y:[round((588000+x*30-CE)/1000,2),round((CN-(2256000-y*30))/1000,2)]
P['fault']=[px(*q) for q in((-900,1290),(-420,1090),(45,945),(300,880),(520,800),(700,700),(930,600),(1133,530),(1600,380),(2300,110),(2900,-150))]
json.dump(dict(box=[X0,Z0,X1,Z1],nx=nx,nz=nz,places=P),open(OUT+'lom.json','w'));print(P,H.min(),H.max(),os.path.getsize(OUT+'lom.jpg'))
i=lambda x,z:round(float(H[int((z-Z0)*20),int((x-X0)*20)]))
for z in range(-120,-111): print(z,[i(x,z) for x in range(5,16)])
