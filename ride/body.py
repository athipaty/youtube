import numpy as np
from skimage.measure import marching_cubes
def grid(lo,hi,d):
    ax=[np.arange(a,b+d,d,dtype=np.float32) for a,b in zip(lo,hi)];return np.meshgrid(*ax,indexing='ij')
def ell(P,c,r):
    q=[(p-a)/b for p,a,b in zip(P,c,r)];k=np.sqrt(sum(x*x for x in q));return (k-1)*min(r)
def cap(P,a,b,r1,r2):
    a=np.array(a);b=np.array(b);ab=b-a;t=np.clip(sum((p-x)*y for p,x,y in zip(P,a,ab))/(ab@ab),0,1)
    return np.sqrt(sum((p-(x+t*y))**2 for p,x,y in zip(P,a,ab)))-(r1+(r2-r1)*t)
def su(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def save(n,D,lo,d,flip=False):
    v,f,nn,_=marching_cubes(D,0,spacing=(d,)*3);v+=np.array(lo)
    np.array([len(v),len(f)],'<u4').tofile(n);
    with open(n,'ab') as o:v.astype('<f4').tofile(o);(-nn if False else nn).astype('<f4').tofile(o);f.astype('<u4').tofile(o)
    print(n,len(v),len(f))
if __name__=='__main__':
    O=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/'
    lo=(-3,-6.6,-1.3);d=.055;P=grid(lo,(3,8.3,1.6),d);X=[np.abs(P[0]),P[1],P[2]]
    b=ell(P,(0,7.05,-.02),(.74,.86,.86));b=su(b,ell(P,(0,6.45,.2),(.52,.52,.6)),.3)
    b=su(b,ell(P,(0,6.75,.86),(.1,.2,.2)),.14);b=su(b,ell(X,(.76,6.85,-.05),(.09,.2,.14)),.08)
    b=su(b,cap(P,(0,6.4,-.1),(0,4.9,-.12),.36,.42),.25)
    b=su(b,ell(P,(0,4.1,0),(1.3,1.25,.78)),.35);b=su(b,cap(X,(0,4.85,-.05),(1.38,4.75,-.05),.36,.38),.4)
    b=su(b,ell(P,(0,2.2,.06),(1.26,1.7,.8)),.4);b=su(b,ell(P,(0,.55,-.02),(1.36,.95,.78)),.4)
    b=su(b,cap(X,(1.55,4.6,-.05),(2.0,2.9,-.1),.34,.27),.2);b=su(b,cap(X,(2.0,2.9,-.1),(2.15,1.2,.15),.26,.18),.12);b=su(b,ell(X,(2.18,.75,.2),(.17,.42,.24)),.15)
    b=su(b,cap(X,(.68,.2,0),(.72,-3,0),.62,.4),.3);b=su(b,cap(X,(.72,-3,0),(.74,-6,-.05),.38,.24),.15);b=su(b,ell(X,(.78,-6.25,.3),(.26,.22,.6)),.15)
    save(O+'body.bin',b,lo,d)
    lo=(-1.4,2.4,-.9);d=.04;P=grid(lo,(1.4,5.4,.9),d)
    l=su(ell(P,(-.62,4.0,-.05),(.46,.98,.5)),ell(P,(-.7,3.35,-.05),(.5,.5,.5)),.2);l=np.minimum(l,su(ell(P,(.66,4.15,-.05),(.42,.95,.5)),ell(P,(.78,3.75,-.05),(.4,.5,.46)),.2));save(O+'lungs.bin',l,lo,d)
    h=su(ell(P,(.16,3.95,.35),(.34,.3,.26)),ell(P,(.32,3.68,.4),(.24,.32,.22)),.15);h=su(h,cap(P,(.05,4.15,.3),(.02,4.6,.2),.1,.09),.08);save(O+'heart.bin',h,lo,d)
    v=su(ell(P,(-.62,2.98,.15),(.62,.38,.5)),ell(P,(.02,3.08,.25),(.4,.2,.3)),.2);save(O+'liver.bin',v,lo,d)
