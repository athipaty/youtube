# Models the animals and the diver of the deep-sea film. Each one looks along +x.
import numpy as np,os
from body import grid,ell,cap,su,save
O=os.path.dirname(os.path.abspath(__file__))+'/'
def tri(P,a,b,c,t):  # a flat fin: a triangle with thickness
    a,b,c=[np.array(v,float) for v in(a,b,c)];n=np.cross(b-a,c-a);n/=np.linalg.norm(n);d=np.abs(sum((p-x)*y for p,x,y in zip(P,a,n)))-t
    e=[sum((p-x)*y for p,x,y in zip(P,q,np.cross(r-q,n)/np.linalg.norm(r-q))) for q,r in((a,b),(b,c),(c,a))];return np.maximum(np.maximum(np.maximum(*e[:2]),e[2]),d)
def make(name,lo,hi,d,f):
    P=grid(lo,hi,d);save(O+name+'.bin',f(P,[P[0],P[1],np.abs(P[2])]),lo,d)
def whale(P,X):
    b=ell(P,(1.5,.12,0),(1.75,.78,.66));b=su(b,ell(P,(-.4,0,0),(2.6,.72,.66)),.5);b=su(b,cap(P,(-1.6,.02,0),(-4.1,.12,0),.46,.1),.5)
    jaw=cap(P,(.9,-.72,0),(2.65,-.66,0),.15,.07);b=su(np.maximum(b,-(cap(P,(1.0,-.6,0),(3.4,-.52,0),.05,.07))),jaw,.05)
    b=su(b,tri(X,(-3.7,.1,0),(-4.35,.16,1.25),(-4.55,.14,.15),.05),.12);b=su(b,tri(X,(.35,-.4,.5),(-.35,-.85,1.35),(-.35,-.55,.5),.06),.12);return su(b,ell(P,(-1.7,.62,0),(.45,.2,.1)),.2)
def angler(P,X):
    b=ell(P,(0,0,0),(.95,.8,.62));b=su(b,cap(P,(-.6,0,0),(-1.35,.05,0),.38,.13),.3);b=np.maximum(b,-ell(P,(.95,-.08,0),(.62,.36,.5)))
    b=su(b,cap(P,(.35,-.55,0),(1.08,-.42,0),.2,.15),.14);b=su(b,tri(P,(-1.25,.1,0),(-1.9,.6,0),(-1.9,-.5,0),.05),.1);b=su(b,tri(P,(-.2,.6,0),(-.75,1.1,0),(-.95,.4,0),.05),.1);b=su(b,tri(X,(-.1,-.1,.5),(-.55,.1,1.05),(-.6,-.35,.6),.05),.08);return su(b,cap(P,(.3,.65,0),(.55,1.2,0),.06,.035),.08)
def snail(P,X):
    b=ell(P,(.45,0,0),(.6,.42,.42));b=su(b,cap(P,(.1,0,0),(-1.9,.06,0),.34,.05),.35);b=su(b,ell(P,(-.7,.06,0),(1.2,.3,.045)),.1);return su(b,ell(X,(.35,-.18,.42),(.3,.07,.26)),.1)
def fish(P,X):
    b=ell(P,(0,0,0),(.6,.32,.16));b=su(b,tri(P,(-.5,0,0),(-.95,.32,0),(-.95,-.32,0),.035),.06);b=su(b,tri(P,(.1,.28,0),(-.3,.5,0),(-.35,.2,0),.03),.05);return su(b,tri(X,(.1,-.05,.14),(-.2,-.2,.36),(-.2,-.05,.16),.025),.04)
def squid(P,X):
    b=cap(P,(.2,0,0),(-1.5,0,0),.32,.08);b=su(b,ell(P,(.45,0,0),(.3,.26,.26)),.1);b=su(b,tri(X,(-.8,0,.05),(-1.3,0,.75),(-1.75,0,.05),.045),.08)
    for i in range(8):
        a=i*np.pi/4;b=su(b,cap(P,(.6,.15*np.cos(a),.15*np.sin(a)),(1.5,.4*np.cos(a)+.08*np.sin(i*3),.4*np.sin(a)),.075,.03),.04)
    return b
def diver(P,X):
    b=ell(P,(.95,.1,0),(.2,.21,.18));b=su(b,cap(P,(.6,0,0),(-.2,0,0),.22,.18),.1);b=su(b,cap(P,(.45,.28,0),(-.15,.28,0),.13,.13),.03)
    b=su(b,cap(X,(.55,-.04,.24),(.75,-.35,.32),.075,.06),.06);b=su(b,cap(X,(.75,-.35,.32),(1.05,-.3,.2),.06,.05),.04);b=su(b,cap(X,(-.2,0,.1),(-.75,-.12,.14),.11,.08),.08);b=su(b,cap(X,(-.75,-.12,.14),(-1.2,.02,.15),.08,.06),.05);return su(b,tri(X,(-1.2,.02,.15),(-1.75,.12,.02),(-1.75,.12,.3),.03),.05)
make('whale',(-4.8,-1.2,-1.6),(3.6,1.2,1.6),.06,whale);make('angler',(-2.1,-1.1,-1.2),(1.5,1.4,1.2),.045,angler);make('snailfish',(-2.2,-.6,-.8),(1.2,.6,.8),.035,snail)
make('fish',(-1.1,-.5,-.45),(.75,.65,.45),.045,fish);make('squid',(-2,-.7,-.9),(1.7,.7,.9),.045,squid);make('diver',(-1.9,-.6,-.6),(1.3,.6,.6),.035,diver)
