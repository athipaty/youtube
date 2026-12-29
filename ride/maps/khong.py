# close map of Chiang Khong: 30 x 28 km at 10 m with its heights, and the course of the Mekong
import json,sys
src=open('dem.py').read().split("to(10,")[0];exec(src)
from rasterio.windows import from_bounds as fb
from rasterio.warp import transform
from scipy import ndimage as nd
OUT='/home/user/youtube/ride/phayao/';CE,CN=594600,2118620
km=lambda lo,la:[((a-CE)/1000,(CN-b)/1000) for a,b in zip(*transform('EPSG:4326','EPSG:32647',[lo],[la]))][0]
P=dict(khong=km(100.4055,20.2600),krai=km(100.4180,20.2440),phnom=km(104.93,11.57),tonle=km(104.1,12.8),phataem=km(105.51,15.40),kampong=km(105.46,11.99),vientiane=km(102.6,17.96),nongkhai=km(102.74,17.88),saen=km(100.09,20.27));print(P)
X0,Z0=round(P['khong'][0])-15,round(P['khong'][1])-14;X1,Z1=X0+30,Z0+28
E0,E1,N1,N0=CE+X0*1000,CE+X1*1000,CN-Z0*1000,CN-Z1*1000
with rasterio.open('https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/47/Q/PC/2026/11/S2C_47QPC_20261129_0_L2A/TCI.tif') as d: c=d.read(window=fb(E0,N0,E1,N1,d.transform)).transpose(1,2,0);print(c.shape)
to(13,(100.22,20.10,100.60,20.43),E0,N1,20,(X1-X0)*50,(Z1-Z0)*50,'demK');h=np.load('demK.npy')
gy,gx=np.gradient(nd.gaussian_filter(h,1),20);n=np.stack([-gx*1.6,gy*1.6,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);s=(n@np.array([-.5,.45,.74])/.74).clip(.25,1.45);s=np.asarray(Image.fromarray(s.astype(np.float32)).resize(c.shape[1::-1],3))[...,None]
g=c.astype(np.float32)/255;g=1-np.exp(-g*3.1);l=g.mean(-1,keepdims=True);g=(l+(g-l)*1.22)*np.array([.98,1.03,.97]);Image.fromarray(((g*(.55+.45*s)).clip(0,1)*255).astype(np.uint8)).save(OUT+'khong.jpg',quality=84)
nx,nz=(X1-X0)*20,(Z1-Z0)*20;H=np.asarray(Image.fromarray(h).resize((nx,nz),2));np.round(H*8).astype(np.int16).tofile(OUT+'khong.bin');print(nx,nz,H.min(),H.max())
R=json.loads(urllib.request.urlopen('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_rivers_lake_centerlines.geojson').read())
seg=[]
for f in R['features']:
    q=f['properties'];nm=str(q.get('name'))+str(q.get('name_en'));
    if 'Mekong' in nm or 'Lancang' in nm or 'Tonle' in nm or 'Khong' in nm:
        gm=f['geometry'];
        for L in (gm['coordinates'] if gm['type']=='MultiLineString' else [gm['coordinates']]): seg.append((nm,L));print(nm,len(L),L[0],L[-1])
json.dump(seg,open('mekseg.json','w'))
json.dump(dict(box=[X0,Z0,X1,Z1],nx=nx,nz=nz,places=P),open(OUT+'khong.json','w'))
a=Image.open(OUT+'khong.jpg').resize((1100,1027));b=Image.open(OUT+'far.jpg');print(b.size);b.thumbnail((900,1027));z=Image.new('RGB',(1100+b.width,1027));z.paste(a,(0,0));z.paste(b,(1100,0));z.save('../v.jpg')
