# the picture: median of three clear days, the river found as the largest dark smooth body and tinted
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
OUT='@STUDIO@/w44/ride/phayao/'
C=np.load('bkkC.npy',mmap_mode='r');o=np.median(np.stack([C[i] for i in (1,2,4)]),0).astype(np.float32)
l=o.mean(-1);s=nd.uniform_filter(l,9);v=np.sqrt(np.maximum(nd.uniform_filter(l*l,9)-s*s,0));m=(s<62)&(v<12);m=nd.binary_opening(m,iterations=4);L,n=nd.label(nd.binary_closing(m,iterations=5));z=nd.sum(m,L,range(1,n+1));k=np.argsort(z)[::-1][:6];print([int(z[i]) for i in k]);
main=np.zeros_like(m)
for i in np.argsort(z)[::-1][:12]:
    if z[i]>9000: main|=L==i+1
main=nd.binary_fill_holes(main) if 0 else main
a=nd.gaussian_filter(nd.binary_dilation(main,iterations=2).astype(np.float32),2)[...,None]
g=np.asarray(Image.fromarray(o.astype(np.uint8)).filter(ImageFilter.UnsharpMask(2,90,1))).astype(np.float32)/255
g=1-np.exp(-g*1.5);q=g.mean(-1,keepdims=True);g=((q+(g-q)*1.6)*np.array([1.03,1.0,.93])).clip(0,1)**.95
w=np.array([.12,.42,.50])*(.85+1.2*q);g=g*(1-a*.85)+w*a*.85
Image.fromarray((g.clip(0,1)*255).astype(np.uint8)).save(OUT+'bangkok.jpg',quality=78);np.zeros(168*216,np.int16).tofile(OUT+'bangkok.bin')
Image.open(OUT+'bangkok.jpg').crop((700,900,2100,2700)).resize((933,1200)).save('../vmap.jpg')
