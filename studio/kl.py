import sys
sys.path.insert(0,'@STUDIO@/')
from rate import *
def f0(x):
    n=max(0,(len(x)-700)//160)
    if not n: return []
    idx=np.arange(n)[:,None]*160+np.arange(642)[None];F=x[idx];A=F[:,:512];e=(A*A).sum(1)
    sq=np.concatenate([np.zeros((n,1)),np.cumsum(F*F,1)],1);K=range(40,130)
    c=np.stack([(A*F[:,k:k+512]).sum(1)/np.sqrt(e*(sq[:,k+512]-sq[:,k])+1) for k in K],1);m=c.max(1)
    lag=40+np.argmax(c>m[:,None]*.94,1);return [16000/l if q>.7 and w/512>6e4 else 0 for l,q,w in zip(lag,m,e)]
def last(b):
    # the final syllable: back from the end of speech, over the loud vowel, to the quiet puff of ค
    x=wav(b);v=np.array(f0(x));n=len(v);r=np.array([np.sqrt((x[i*160:i*160+320]**2).mean()) for i in range(n)]);ref=np.percentile(r,90)
    e=max(np.where(r>ref*.08)[0]);i=e
    while i>0 and r[i]<ref*.45: i-=1
    while i>0 and r[i]>ref*.3: i-=1
    q=[p for p in v[i:e+1] if 110<p<390];al=np.median([p for p in v if 110<p<390])
    if len(q)<4: return (e-i)/100,r[i:e+1].max()/ref,0,0,al
    m=max(2,len(q)//4);return (e-i)/100,r[i:e+1].max()/ref,np.median(q[:m]),np.median(q[-m:]),al
