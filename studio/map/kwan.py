# Kwan Phayao, 14 x 18 km, Sentinel-2: the drought of 2023 and a full lake
src=open('dem.py').read().split("to(10,")[0];exec(src)
from rasterio.vrt import WarpedVRT
from rasterio.warp import transform
CE,CN=594600,2118620   # the temple in the lake (as in map.js)
print(transform('EPSG:32647','EPSG:4326',[CE],[CN]))
X0,Z0,X1,Z1=-8.5,-10.5,5.5,7.5;nx,nz=2800,3600
TR=from_origin(CE+X0*1000,CN-Z0*1000,5,5)
D=[('B','20221115'),('A','20221130'),('B','20221215'),('B','20221225'),('A','20230320'),('B','20230404'),('A','20230419'),('B','20230424'),('A','20230429'),('B','20230504'),('A','20230509'),('B','20230514'),('B','20230524'),('B','20240925'),('A','20241109'),('A','20241129')]
def day(d):
    try:
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'), rasterio.open(f'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/47/Q/NB/{d[1][:4]}/{int(d[1][4:6])}/S2{d[0]}_47QNB_{d[1]}_0_L2A/TCI.tif') as f, WarpedVRT(f,crs='EPSG:32647',transform=TR,width=nx,height=nz,resampling=Resampling.cubic) as w: m=w.read().transpose(1,2,0)
    except Exception as e: print(d,str(e)[:90]);m=np.zeros((nz,nx,3),np.uint8)
    print(d,m.mean().round(1),flush=True);return m
C=np.stack(list(T(4).map(day,D)));np.save('kwC.npy',C)
q=Image.new('RGB',(8*230,2*300))
for i,c in enumerate(C): q.paste(Image.fromarray(c).resize((230,296)),(230*(i%8),300*(i//8)))
q.save('../a3.jpg',quality=88)
