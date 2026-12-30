import json,base64,subprocess,sys,os
sys.path.insert(0,'@STUDIO@');from rate import *
import re
story=sys.argv[1];L=json.load(open(D+f'list{story}.json'))
SY=lambda t:syl(re.sub(r'(\S+?)ๆ',lambda m:m[1]+' '+(re.search(r'(จู่|ค่อย|อยู่|ช้า|เบา|เล็ก)$',m[1]) or m)[0].replace('ๆ',''),t))
T={'Vindemiatrix':3.8,'Zubenelgenubi':4.3,'Zephyr':4.1,'Umbriel':4.6,'Rasalgethi':4.3,'Iapetus':4.6,'Algieba':4.3,'Schedar':4.6,'Kore':3.9,'Puck':3.9,'Charon':4.0,'Aoede':4.1,'Leda':4.0,'Algenib':3.9,'Gacrux':3.7,'Sulafat':3.9}
def tts(q): return json.loads(subprocess.run(['node','--no-warnings',D+'tts1.mjs'],input=json.dumps(q),capture_output=True,text=True,env={**os.environ,'NODE_USE_ENV_PROXY':'1'}).stdout)
u=list({l['file']:l for l in L}.values())
def grade(l,b):
    tot,sp,g=speech(b);v=l['voice'][16:];r=SY(l['text'])/sp
    gap=sum(max(0,x-.3) for _,x in g)+max(0,sum(1 for _,x in g if x>.14)-l['text'].count(' '))*.15
    return abs(r/T.get(v,3.9)-1)+gap,r,g
import kl as K
def khaok(l,b):
    if not l['text'].endswith('ค่ะ'): return 0
    t=K.last(b)
    if not t[2]: return .5
    l['kha']='ค่ะ %.2fs %.0f->%.0f'%(t[0],t[2],t[3]);return max(0,t[3]/t[2]-.75)*2+max(0,.2-t[0])*2+max(0,.8-t[1])
def rnd(items,n):
    q=[{'text':l['text'],'voice':l['voice'],'rate':rt} for l,rt in items for _ in range(n)];a=tts(q);k=0
    for l,rt in items:
        for _ in range(n):
            if a[k]:
                b=base64.b64decode(a[k]);s=grade(l,b);s=(s[0]+khaok(l,b),*s[1:])
                if 'best' not in l or s[0]<l['best'][0]: l['best']=(*s,rt,a[k]);l['bk']=l.get('kha','')
            k+=1
rnd([(l,1) for l in u if not l['text'].endswith('ค่ะ')],3);rnd([(l,1) for l in u if l['text'].endswith('ค่ะ')],7)
for l in u: l['first']=l['best'][1]
again=[(l,round(min(1.2,max(.82,T.get(l['voice'][16:],3.9)/l['best'][1])),2)) for l in u if abs(l['best'][1]/T.get(l['voice'][16:],3.9)-1)>.07]
if again: rnd(again,3)
for l in u:
    s,r,g,rt,a=l['best'];json.dump({'audio':a},open(D+'voice/'+l['file']+'.json','w'));print(l['scene'],l['voice'][16:],f"{l['first']:.1f} -> {r:.1f}/s x{rt}",l['raw'],[x for x in g if x[1]>.2],l.get('bk',''),'<<<' if s>.15 else '')
