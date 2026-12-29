# the way of the giant catfish: from the great lake down to Phnom Penh, then up the Mekong to Chiang Khong
import json,urllib.request,numpy as np
from rasterio.warp import transform
from PIL import Image
OUT='/home/user/youtube/ride/phayao/';CE,CN=594600,2118620
def km(L): a,b=transform('EPSG:4326','EPSG:32647',[p[0] for p in L],[p[1] for p in L]);return np.array([[(x-CE)/1000,(CN-y)/1000] for x,y in zip(a,b)])
S=[(n,km(L)) for n,L in json.load(open('mekseg.json'))]
ts=[s for n,s in S if n.startswith('Tonle')];mk=[s for n,s in S if n.startswith('Mek')];la=[s for n,s in S if n.startswith('Lan')][0]
K=json.load(open(OUT+'khong.json'))['places'];k=np.array(K['khong']);i=np.argmin(((la-k)**2).sum(1))
way=np.vstack([ts[0],ts[2],ts[4],mk[2][::-1],mk[0][::-1],mk[1][::-1],la[i:][::-1],[k]])
way=np.array([p for j,p in enumerate(way) if j==0 or ((p-way[j-1])**2).sum()>1e-4])
print(len(way),'longest jump',np.sqrt((np.diff(way,axis=0)**2).sum(1)).max());d=np.r_[0,np.cumsum(np.sqrt((np.diff(way,axis=0)**2).sum(1)))];print('km',d[-1])
u=np.linspace(0,d[-1],420);W=np.c_[np.interp(u,d,way[:,0]),np.interp(u,d,way[:,1])]
full=np.vstack([la,mk[1],mk[0],mk[2],mk[6]]);d=np.r_[0,np.cumsum(np.sqrt((np.diff(full,axis=0)**2).sum(1)))];u=np.linspace(0,d[-1],500);F=np.c_[np.interp(u,d,full[:,0]),np.interp(u,d,full[:,1])]
L=json.loads(urllib.request.urlopen('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_lakes.geojson').read());lake=None
for f in L['features']:
    if 'Tonl' in str(f['properties'].get('name')): g=f['geometry'];c=g['coordinates'];c=max((q[0] for q in c),key=len) if g['type']=='MultiPolygon' else c[0];lake=km(c);print('lake',len(lake))
X0,Z0=json.load(open(OUT+'khong.json'))['box'][:2]
# the river near Chiang Khong, pointed out on the picture (1100 pixels wide)
Q=np.array([(330,0),(365,25),(380,60),(372,105),(395,118),(430,125),(445,160),(450,205),(465,270),(490,315),(520,360),(555,405),(572,450),(585,505),(615,540),(660,565),(710,585),(740,625),(747,670),(742,720),(755,745),(800,760),(850,810),(890,860),(930,915),(970,955),(1010,970),(1045,950),(1070,895),(1100,850)],float)
from scipy.interpolate import splprep,splev
tk,_=splprep(Q.T,s=60);u=np.linspace(0,1,160);near=[[round(float(X0+x*3/110),3),round(float(Z0+y*3/110),3)] for x,y in zip(*splev(u,tk))]
print('near',len(near),near[0],near[-1]);r2=lambda A:[[round(float(x),2),round(float(y),2)] for x,y in A]
json.dump(dict(way=r2(W),river=r2(F),lake=r2(lake) if lake is not None else [],near=near),open(OUT+'mekong.json','w'))
