# Lines up each scene with the audience graph: put the length, the graph and the list number of a film in C and below, then run it in the workshop folder.
import json,glob,re,subprocess,base64,os
R='/home/user/youtube/ride/'
n=lambda s:re.sub(r'[\s|/]','',s)
dur={}
def d(f):
    if f not in dur:
        b=base64.b64decode(json.load(open(f'voice/{f}.json'))['audio']);open('al.bin','wb').write(b)
        dur[f]=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','al.bin'],capture_output=True,text=True).stdout or 0)
    return dur[f]
Ls=[]
for f in glob.glob('list*.json'):
    try:L=json.load(open(f))
    except Exception:continue
    if isinstance(L,list) and L and isinstance(L[0],dict):Ls.append((f,L))
C={'phayao':(164,[150,116,103,96,93,90,88,86,85,83,81,80,78,75,72,71,70,68,66,65,55]),'kingdom':(163,[138,99,83,74,70,67,64,61,59,57,55,53,52,52,50,49,48,47,46,46,41]),'phone':(116,[119,104,86,77,71,64,59,54,52,50,48,47,45,44,44,44,42,41,36,30,23]),'cave':(150,None)}
for s,(T,c) in C.items():
    sc=re.findall(r"^ ?\['(\w+)','(.*)'\]",open(R+s+'-story.cjs').read(),re.M)
    best=('list%d.json'%{'phayao':41,'kingdom':42,'phone':34,'cave':39}[s],);L=json.load(open(best[0]))
    D=[sum(d(l['file'])+.12 for l in L if l['scene']==i and os.path.exists(f"voice/{l['file']}.json")) for i in range(len(sc))]
    miss=[k for (k,_),x in zip(sc,D) if not x]
    tot=sum(D);t=0;print('==',s,best[0],'voice total %.0f of %d'%(tot,T),'missing',miss)
    at=lambda x:(lambda p:c[int(p)]+(p-int(p))*(c[min(20,int(p)+1)]-c[int(p)]))(min(20,x/T*20))
    for (k,_),x in zip(sc,D):
        e=t+x/tot*T;print(f'{k:9}{t:5.0f}-{e:4.0f}s',('%3.0f -> %3.0f  loss/10s %.1f'%(at(t),at(e),(at(t)-at(e))/(e-t)*10) if c and e>t else ''));t=e
