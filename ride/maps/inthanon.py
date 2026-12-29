# map from Doi Inthanon to Chiang Mai: 80 x 48 km with its heights
import json
src=open('dem.py').read().split("to(10,")[0];exec(src)
from rasterio.windows import from_bounds as fb
from rasterio.warp import transform
from scipy import ndimage as nd
OUT='/home/user/youtube/ride/phayao/';CE,CN=594600,2118620
km=lambda lo,la:[((a-CE)/1000,(CN-b)/1000) for a,b in zip(*transform('EPSG:4326','EPSG:32647',[lo],[la]))][0]
P=dict(summit=km(98.4867,18.5885),kiew=km(98.4822,18.5565),maeya=km(98.5969,18.4383),wachira=km(98.5989,18.5411),maeklang=km(98.6685,18.4966),chomthong=km(98.678,18.417),khunklang=km(98.5189,18.5436),city=km(98.987,18.788),suthep=km(98.8951,18.8160))
X0,Z0,X1,Z1=-173,38,-93,86
E0,E1,N1,N0=CE+X0*1000,CE+X1*1000,CN-Z0*1000,CN-Z1*1000
# four clear days in December 2026, the middle value of each point
def day(n):
    with rasterio.open('https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/47/Q/MA/2026/12/%s_L2A/TCI.tif'%n) as d: return d.read(window=fb(E0,N0,E1,N1,d.transform),out_shape=(3,3456,5760),resampling=rasterio.enums.Resampling.average).transpose(1,2,0)
c=np.median(np.stack(list(T(4).map(day,['S2A_47QMA_20261211_0','S2B_47QMA_20261214_1','S2C_47QMA_20261209_0','S2C_47QMA_20261219_0']))),0).astype(np.uint8);print(c.shape)
to(13,(98.22,18.35,99.06,18.84),E0,N1,40,(X1-X0)*25,(Z1-Z0)*25,'demIN');h=np.load('demIN.npy')
m=nd.median_filter(h,9);h=np.where(abs(h-m)>40,m,h);print(h.min(),h.max());gy,gx=np.gradient(nd.gaussian_filter(h,.7),40);n=np.stack([-gx*2.6,gy*2.6,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);s=(n@np.array([-.5,.45,.74])/.74).clip(.25,1.45);S=(5760,3456);s=np.asarray(Image.fromarray(s.astype(np.float32)).resize(S,3))[...,None]
from PIL import ImageFilter
c=np.asarray(Image.fromarray(c).resize(S,3).filter(ImageFilter.UnsharpMask(2,110,1)))
g=c.astype(np.float32)/255;g=1-np.exp(-g*3.3);l=g.mean(-1,keepdims=True);g=(l+(g-l)*1.12)*np.array([.98,1.03,.97]);Image.fromarray(((g*(.50+.64*s)).clip(0,1)*255).astype(np.uint8)).save(OUT+'inthanon.jpg',quality=78)
nx,nz=(X1-X0)*10,(Z1-Z0)*10;H=np.asarray(Image.fromarray(nd.gaussian_filter(h,.8)).resize((nx,nz),2));np.round(H*8).astype(np.int16).tofile(OUT+'inthanon.bin');print(nx,nz,H.min(),H.max())
json.dump(dict(box=[X0,Z0,X1,Z1],nx=nx,nz=nz,places=P),open(OUT+'inthanon.json','w'));print(P)
Image.open(OUT+'inthanon.jpg').resize((1600,1200)).save('../v.jpg')
# the way of the water down from the summit (each point runs to its lowest neighbour), and the rivers on to Bangkok
import heapq,urllib.request;D=OUT;J=json.load(open(D+'inthanon.json'));X0,Z0,X1,Z1=J['box'];nx,nz=J['nx'],J['nz'];h=np.fromfile(D+'inthanon.bin',np.int16).reshape(nz,nx)/8.
f=np.full((nz,nx),np.inf);par=-np.ones((nz,nx),int);q=[]
for j in range(nz):
    for i in (0,nx-1): f[j,i]=h[j,i];heapq.heappush(q,(h[j,i],j,i))
for i in range(nx):
    for j in (0,nz-1): f[j,i]=h[j,i];heapq.heappush(q,(h[j,i],j,i))
seen=np.zeros((nz,nx),bool)
while q:
    a,j,i=heapq.heappop(q)
    if seen[j,i]: continue
    seen[j,i]=1
    for dj in (-1,0,1):
        for di in (-1,0,1):
            u,v=j+dj,i+di
            if 0<=u<nz and 0<=v<nx and not seen[u,v]:
                e=max(h[u,v],a+1e-4)
                if e<f[u,v]: f[u,v]=e;par[u,v]=j*nx+i;heapq.heappush(q,(e,u,v))
def path(x,z):
    i,j=int((x-X0)*10),int((z-Z0)*10);L=[]
    while True:
        L.append([X0+i/10,Z0+j/10,float(h[j,i])]);p=par[j,i]
        if p<0: break
        j,i=divmod(p,nx)
    return L
P=J['places'];S=path(P['summit'][0]+.8,P['summit'][1]+.3);near=lambda L,p:min(range(len(L)),key=lambda i:np.hypot(L[i][0]-p[0],L[i][1]-p[1]))
sm=lambda L,k=2:[[round(float(np.mean([q[c] for q in L[max(0,i-k):i+k+1]])),2) for c in (0,1)] for i in range(len(L))]
J['fallAt']=near(S,P['wachira']);J['stream']=sm(S);J['ping']=sm(path(-94.1,41.3),3)
G=json.loads(urllib.request.urlopen('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_rivers_lake_centerlines.geojson').read());R=[]
for f in G['features']:
    if f['properties'].get('name') in ('Ping','Chao Phraya','Mae Nam Ping'):
        g=f['geometry'];
        for l in ([g['coordinates']] if g['type']=='LineString' else g['coordinates']): xs,ys=transform('EPSG:4326','EPSG:32647',[a[0] for a in l],[a[1] for a in l]);R.append([f['properties']['name'],[[round((a-CE)/1000,1),round((CN-b)/1000,1)] for a,b in zip(xs,ys)]])
J['rivers']=R;json.dump(J,open(D+'inthanon.json','w'));print(J['fallAt'],len(S),len(J['ping']),[(n,len(l),l[0],l[-1]) for n,l in R])
