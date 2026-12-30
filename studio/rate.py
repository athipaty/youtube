import json,base64,subprocess,numpy as np,sys,re
from pythainlp.tokenize import syllable_tokenize
D='@STUDIO@/'
def wav(b): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','pipe:0','-ac','1','-ar','16000','-f','s16le','-'],input=b,capture_output=True).stdout,np.int16).astype(float)
def syl(t): return sum(1 for w in t.split() for s in syllable_tokenize(w) if re.search('[ก-ฮ]',s))
def speech(b):
    x=wav(b);n=len(x)//160;p=np.abs(x[:n*160]).reshape(n,160).max(1)>400;i=np.where(p)[0]
    if not len(i): return 0,0,[]
    q=p[i[0]:i[-1]+1];gaps=[];r=0
    for k,v in enumerate(q):
        if not v:r+=1
        else:
            if r>=8:gaps.append((round((k-r)/100,2),r/100))
            r=0
    return len(q)/100,len(q)/100-sum(g for _,g in gaps),gaps
if __name__=='__main__':
    L=json.load(open(D+'list4.json'))
    for l in L:
        b=base64.b64decode(json.load(open(D+'voice/'+l['file']+'.json'))['audio']);tot,sp,g=speech(b);n=syl(l['text'])
        print(l['scene'],l['voice'][16:],f"{n}syl {tot:.2f}s {n/sp:.1f}/s",l['raw'],g)
