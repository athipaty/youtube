# the course of the Nan river from its spring to the city, followed on the heights
import heapq,json
src=open('dem.py').read().split("to(10,")[0];exec(src)
CE,CN=594600,2118620;E0,N1=664600,2188620;R=60;w,h=1250,1950
to(11,(100.5,18.6,101.5,19.85),E0,N1,R,w,h,'demNR');H=np.load('demNR.npy')
g=H.ravel().tolist();par=[-2]*(w*h);q=[];out=[]
# water leaves only at the south edge, in the valley of the city
for x in range(w):
    if abs((E0+x*R-CE)/1000-92)<12: heapq.heappush(q,(g[(h-1)*w+x],(h-1)*w+x));par[(h-1)*w+x]=-1
while q:
    e,i=heapq.heappop(q);x=i%w;y=i//w
    for dx,dy in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)):
        a,b=x+dx,y+dy
        if 0<=a<w and 0<=b<h:
            j=b*w+a
            if par[j]==-2: par[j]=i;heapq.heappush(q,(max(e,g[j]),j))
from rasterio.warp import transform
def go(lo,la):
    [a],[b]=transform('EPSG:4326','EPSG:32647',[lo],[la]);i=int((N1-b)/R)*w+int((a-E0)/R);L=[]
    while i>=0: L.append([(E0+(i%w)*R-CE)/1000,(CN-N1+(i//w)*R)/1000]);i=par[i]
    return L
for lo,la in ((101.2,19.33),(101.17,19.28),(101.155,19.15)):
    L=go(lo,la);d=min(((p[0]-92.4)**2+(p[1]-41.8)**2)**.5 for p in L);print(lo,la,len(L),'near city km',round(d,2),L[0],[L[k] for k in range(0,len(L),max(1,len(L)//12))])
L=go(101.2,19.33)
k=min(range(len(L)),key=lambda k:(L[k][1]-48)**2+0*L[k][0]);L=L[:k];A=np.array(L);s=np.ones(9)/9;A=np.stack([np.convolve(np.pad(A[:,j],4,mode='edge'),s,'valid') for j in (0,1)],1)[::4];json.dump(np.round(A,2).tolist(),open('nanriver.json','w'));print(len(A),A[0],A[-1])
