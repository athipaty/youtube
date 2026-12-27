src=open('dem.py').read().split("to(10,")[0];exec(src)
a,t=mos(7,95.5,2.5,110,26.5);R=800;w,h=2000,3250
o=np.zeros((h,w),np.float32);reproject(a,o,src_transform=t,src_crs='EPSG:3857',dst_transform=from_origin(0,2900000,R,R),dst_crs='EPSG:32647',resampling=Resampling.bilinear);np.save('demA',o)
gy,gx=np.gradient(o,R);z=14;n=np.stack([-gx*z,gy*z,np.ones_like(o)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);sh=(n@np.array([-.5,.5,.707])/.707).clip(0,1.6)
def ramp(v,xs,cs): return np.stack([np.interp(v,xs,[c[i] for c in cs]) for i in range(3)],-1)
land=ramp(o,[0,60,250,700,1500,2600],[(126,160,98),(134,164,96),(108,146,82),(78,124,70),(62,104,64),(120,128,104)])*(.45+.55*sh[...,None])
sea=ramp(-o,[0,30,80,1500,4000],[(86,170,190),(58,142,176),(38,112,156),(20,70,118),(12,46,90)])
Image.fromarray(np.where((o>0)[...,None],land,sea).clip(0,255).astype('uint8')).save('A.png')
