import numpy as np,io,urllib.request,math,rasterio
from rasterio.warp import reproject,Resampling
from rasterio.transform import from_origin,from_bounds
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as T
def mos(z,lo0,la0,lo1,la1):
    n=2**z;tx=lambda l:int((l+180)/360*n);ty=lambda a:int((1-math.asinh(math.tan(math.radians(a)))/math.pi)/2*n)
    x0,x1,y0,y1=tx(lo0),tx(lo1),ty(la1),ty(la0)
    def g(q):
        x,y=q
        for i in range(4):
            try: return q,np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=20).read())).convert('RGB')).astype(np.float32)
            except Exception as e: err=e
        raise err
    o=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),np.float32)
    for (x,y),a in T(16).map(g,[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]): o[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    M=20037508.342789244;s=2*M/n;return o,from_origin(-M+x0*s,M-y0*s,s/256,s/256)
def to(z,box,e0,n1,res,w,h,name):
    a,t=mos(z,*box);o=np.zeros((h,w),np.float32);reproject(a,o,src_transform=t,src_crs='EPSG:3857',dst_transform=from_origin(e0,n1,res,res),dst_crs='EPSG:32647',resampling=Resampling.bilinear);np.save(name,o);print(name,o.shape,o.min(),o.max())
to(10,(98.9,17.9,101.1,20.95),500000,2310000,120,1750,2667,'demB')
to(13,(99.73,19.0,100.02,19.33),579600,2133620,20,1200,1500,'demC')
