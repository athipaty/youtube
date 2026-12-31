# two pictures of the same place: a full lake (cut from lake.jpg, box -15,-15,9,15) and 4 May 2023, only the tones changed
import numpy as np,json
from PIL import Image,ImageFilter
OUT='@STUDIO@/w44/ride/phayao/'
f=Image.open(OUT+'lake.jpg');s=f.width/24
f.crop((int(6.5*s),int(4.5*s),int(20.5*s),int(22.5*s))).resize((2800,3600),Image.LANCZOS).save(OUT+'kwan.jpg',quality=84)
C=np.load('kwC.npy',mmap_mode='r');o=C[9]
g=np.asarray(Image.fromarray(np.ascontiguousarray(o)).filter(ImageFilter.UnsharpMask(2,90,1))).astype(np.float32)/255
q=g.mean(-1,keepdims=True);g=((q+(g-q)*1.25)*np.array([.98,1.0,1.02])*.92).clip(0,1)
Image.fromarray((g*255).astype(np.uint8)).save(OUT+'kwandry.jpg',quality=80)
np.zeros(168*216,np.int16).tofile(OUT+'kwan.bin');json.dump(dict(box=[-8.5,-10.5,5.5,7.5],nx=168,nz=216,places=dict(temple=[0,0],town=[.5,-1.5],gate=[1.4,-.3])),open(OUT+'kwan.json','w'))
q=Image.new('RGB',(1400,900));[q.paste(Image.open(OUT+n).resize((700,900)),(700*i,0)) for i,n in enumerate(('kwan.jpg','kwandry.jpg'))];q.save('../a3.jpg')
