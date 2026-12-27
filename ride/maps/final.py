import numpy as np,json,heapq,sys
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
from skimage.graph import route_through_array
from rasterio.warp import transform
OUT='/home/user/youtube/ride/phayao/';import os;os.makedirs(OUT,exist_ok=True)
CE,CN=594600,2118620
def km(lo,la):
    x,y=transform('EPSG:4326','EPSG:32647',list(lo),list(la));return [[(a-CE)/1000,(CN-b)/1000] for a,b in zip(x,y)]
def grade(a,g=1.0):
    a=a.astype(np.float32)/255;a=1-np.exp(-a*3.1*g);l=a.mean(-1,keepdims=True);a=l+(a-l)*1.22;a=a*np.array([.98,1.03,.97]);return a.clip(0,1)
def shade(h,res,z,shape):
    gy,gx=np.gradient(nd.gaussian_filter(h,1),res);n=np.stack([-gx*z,gy*z,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);s=(n@np.array([-.5,.45,.74])/.74).clip(.25,1.45);return np.asarray(Image.fromarray(s.astype(np.float32)).resize(shape[::-1],3))
def save(a,n,q=88): Image.fromarray((a.clip(0,1)*255).astype(np.uint8)).save(OUT+n,quality=q)
def step_far():
    save(np.asarray(Image.open('A.png'))/255.,'far.jpg')
    b=np.asarray(Image.open('B.png'));h=np.load('demB.npy');h=np.maximum(h,150)
    g=grade(b);w=(b.min(-1)>150);w=nd.gaussian_filter(w.astype(np.float32),2)[...,None]; s=shade(h,120,2.0,b.shape[:2])[...,None]
    g=g*(.5+.5*s);g=g*(1-w)+np.array([.95,.97,1.])*w; none=(b.max(-1)==0)[...,None];g=np.where(none,np.array([.3,.42,.26]),g);save(g,'near.jpg',86)
    H=nd.zoom(h,.25,order=1);print('near dem',H.shape);np.round(H).astype(np.int16).tofile(OUT+'near.bin')
    # the Ing river: the lowest way from the lake to the Mekong
    pts=[(99.9135,19.1625),(99.99,19.21),(100.13,19.42),(100.19,19.69),(100.30,20.0),(100.42,20.20)]
    e,n=transform('EPSG:4326','EPSG:32647',*map(list,zip(*pts)));ij=[(int((2310000-b)/120),int((a-500000)/120)) for a,b in zip(e,n)]
    cost=np.exp((h-nd.minimum_filter(h,25))/6).clip(1,1e5);path=[]
    for p,q in zip(ij,ij[1:]): r,_=route_through_array(cost,p,q);path+=r
    path=np.array(path)[::12].astype(float);path=nd.gaussian_filter1d(path,1.2,axis=0)
    ing=[[round((500000+(x+.5)*120-CE)/1000,2),round((CN-(2310000-(y+.5)*120))/1000,2)] for y,x in path]
    D=json.load(open('districts.geojson'));from collections import Counter
    P=[f for f in D['features'] if 'พะเยา' in json.dumps(f['properties'],ensure_ascii=False) or 'Phayao' in json.dumps(f['properties'])];print(len(P),P[0]['properties'])
    di=[]
    for f in P:
        c=f['geometry']['coordinates'];c=[c] if f['geometry']['type']=='Polygon' else c;r=max((x[0] for x in c),key=len);k=km(*zip(*[q[:2] for q in r]));k=k[::max(1,len(k)//160)];di.append(dict(p=f['properties'],ring=[[round(a,2),round(b,2)] for a,b in k]))
    th=[f for f in json.load(open('ne_10m_admin_0_countries.geojson' if os.path.exists('ne_10m_admin_0_countries.geojson') else 'ne_50m_admin_0_countries.geojson'))['features'] if f['properties']['ADMIN']=='Thailand'][0]['geometry']
    r=max((x[0] for x in th['coordinates']),key=len);tk=[[round(a,1),round(b,1)] for a,b in km(*zip(*r))]
    json.dump(dict(ing=ing,districts=di,thailand=tk),open(OUT+'lines.json','w'),ensure_ascii=False);print(len(ing),len(tk))
def step_lake():
    c=np.asarray(Image.open('C.png'));h=np.load('demC.npy');Hc,Wc=c.shape[:2]
    P=[(515,462),(528,458),(552,487),(575,540),(592,585),(608,622),(622,655),(632,675),(650,690),(676,690),(700,712),(722,730),(742,757),(760,780),(785,800),(803,830),(818,858),(824,880),(862,897),(905,893),(945,905),(972,915),(985,895),(1003,900),(1005,935),(950,940),(925,955),(920,985),(925,1005),(880,1040),(830,1055),(790,1050),(768,1040),(775,1010),(760,995),(735,1030),(690,1047),(655,1060),(620,1050),(582,1042),(570,1080),(520,1045),(492,1010),(482,972),(442,920),(422,870),(398,830),(388,780),(391,730),(398,680),(408,625),(433,580),(446,540),(473,502),(515,478)]
    P=[(x+640,y+553) for x,y in P];m=Image.new('L',(Wc,Hc));ImageDraw.Draw(m).polygon(P,fill=255);m=np.asarray(m.filter(ImageFilter.GaussianBlur(3)))/255.;m=nd.gaussian_filter((m>.5).astype(np.float32),1.6)
    g=grade(c);s=shade(h,20,1.6,(Hc,Wc))[...,None];M=m[...,None];g=g*(.55+.45*s)*(1-M)+g*M
    y,x=np.mgrid[0:Hc,0:Wc];lum=g.mean(-1,keepdims=True);blue=np.array([.13,.42,.56])*(.72+1.0*lum)+np.array([.0,.05,.06]);g=g*(1-M*.72)+blue*M*.72
    save(g,'lake.jpg',90)
    # before 1941 (an artist's picture, not a survey): fields, grass, small ponds and the river
    x0,y0,x1,y1=980,960,1700,1720;sub=np.s_[y0:y1,x0:x1];K=2;w,hh=(x1-x0)*K,(y1-y0)*K;rg=np.random.default_rng(5)
    def nz(s): a=nd.gaussian_filter(rg.standard_normal((hh,w)),s);return a/a.std()
    n1,n2,n3=nz(60),nz(16),nz(3);grass=np.array([.44,.58,.27])+n1[...,None]*np.array([.05,.03,.02])+n2[...,None]*np.array([.03,.035,.015])+n3[...,None]*.018
    # rice fields: rotated patches
    yy,xx=np.mgrid[0:hh,0:w];u=(xx*.94+yy*.34);v=(-xx*.34+yy*.94);cu,cv=(u//44).astype(int),((v+13*np.sin((u//44)*2.1))//30).astype(int);r=np.sin(cu*127.1+cv*311.7)*43758.5;r-=np.floor(r)
    pal=np.array([[.80,.70,.36],[.60,.68,.30],[.72,.74,.38],[.50,.62,.26],[.84,.76,.46]]);fld=pal[(r*5).astype(int)]+n3[...,None]*.012;bund=((u%44)<3)|(((v+13*np.sin((u//44)*2.1))%30)<3);fld=np.where(bund[...,None],np.array([.46,.50,.26]),fld)
    def L(p): return [((a+640-x0)*K,(b+553-y0)*K) for a,b in p]
    riv=L([(516,440),(520,490),(505,540),(530,590),(545,650),(590,700),(600,760),(640,800),(700,830),(745,850),(790,880),(835,905),(890,918),(945,920),(1015,918)]);I=Image.new('L',(w,hh));d=ImageDraw.Draw(I)
    from scipy.interpolate import splprep,splev
    tck,_=splprep(np.array(riv).T,s=0);sp=list(zip(*splev(np.linspace(0,1,300),tck)));sp=[(a+7*np.sin(i/7),b+7*np.cos(i/9)) for i,(a,b) in enumerate(sp)];d.line(sp,fill=255,width=17,joint='curve')
    ponds=[(470,640,34,22),(455,770,30,44),(560,860,44,26),(520,960,38,22),(640,930,34,20),(660,700,24,20),(728,790,30,17),(600,1000,26,14),(560,560,18,24),(800,985,30,16),(700,985,24,14)]
    for a,b,p,q in ponds:
        a,b=L([(a,b)])[0];t=np.linspace(0,6.28,40);d.polygon([(a+K*p*np.cos(z)*(1+.18*np.sin(3*z+a)),b+K*q*np.sin(z)*(1+.18*np.cos(2*z+b))) for z in t],fill=255)
    wat=nd.gaussian_filter(np.asarray(I)/255.,1.5);dist=nd.distance_transform_edt(wat<.5)/K
    lk=np.asarray(Image.fromarray(m[sub]).resize((w,hh)));sh=nd.distance_transform_edt(lk>.5)/K
    f=dist/(dist+sh+1e-3);f=nd.gaussian_filter(f+n2*.02,4);fk=(1/(1+np.exp(-(dist-26+n1*9)/3)))[...,None];mar=grass*(1-fk)+fld*fk
    bank=(1/(1+np.exp((dist-7)/2)))[...,None];mar=mar*(1-bank*.5)+np.array([.36,.50,.22])*bank*.5;W=wat[...,None];mar=mar*(1-W)+(np.array([.24,.55,.66])+n2[...,None]*.012)*W
    save(mar,'before.jpg',90);k=np.stack([lk,np.where(wat>.5,0,f.clip(.02,1)),wat],-1);save(k,'mask.png')
    fl=nd.maximum_filter(m,9)[::1,::1];Hh=np.asarray(Image.fromarray(h).resize((400,500),2));mm=np.asarray(Image.fromarray(nd.maximum_filter(m,25).astype(np.float32)).resize((400,500),2)).clip(0,1);base=float(np.median(h[np.asarray(Image.fromarray(m).resize((1200,1500)))>.9]));print('lake level',base);Hh=Hh*(1-mm)+base*mm;np.round(Hh*8).astype(np.int16).tofile(OUT+'lake.bin');open(OUT+'base.txt','w').write(str(base));print('box km',[(x0-1500)/100,(y0-1500)/100,(x1-1500)/100,(y1-1500)/100])
{'far':step_far,'lake':step_lake}[sys.argv[1]]()
