# region B: 500..710 km E, 1990..2310 km N at 60 m; lake C: 24x30 km at 10 m
import rasterio,numpy as np
from rasterio.windows import from_bounds
from rasterio.enums import Resampling
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as T
S='https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/47/Q/'
R=60;E0,E1,N0,N1=500000,710000,1990000,2310000
W,H=(E1-E0)//R,(N1-N0)//R
def get(sq):
    with rasterio.open(f'{S}{sq}/2026/12/S2B_47Q{sq}_20261214_0_L2A/TCI.tif') as d:
        b=d.bounds;n=round((b.right-b.left)/R);return b,d.read(out_shape=(3,n,n),resampling=Resampling.average)
o=np.zeros((3,H,W),np.uint8)
for b,a in T(6).map(get,['NA','PA','NC','PC','PB','NB']):
    x=round((b.left-E0)/R);y=round((N1-b.top)/R);h,w=a.shape[1:]
    x2,y2=min(W,x+w),min(H,y+h);xs,ys=max(0,x),max(0,y);s=a[:,ys-y:y2-y,xs-x:x2-x];t=o[:,ys:y2,xs:x2];m=s.max(0)>0;t[:,m]=s[:,m]
    print(b,(a.max(0)==0).mean().round(3))
Image.fromarray(o.transpose(1,2,0)).save('B.png');print('B',o.shape)
CE,CN=594600,2118620
with rasterio.open(f'{S}NB/2026/12/S2B_47QNB_20261214_0_L2A/TCI.tif') as d:
    a=d.read(window=from_bounds(CE-15000,CN-15000,CE+9000,CN+15000,d.transform));Image.fromarray(a.transpose(1,2,0)).save('C.png');print('C',a.shape)
