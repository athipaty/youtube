# prints every line of film 76 as it is spoken, with [the length] of every silence where it is heard
import json,base64,subprocess,re,sys,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('deepdml/faster-whisper-large-v3-turbo-ct2',device='cpu',compute_type='int8',cpu_threads=2)
L=json.load(open('list76.json'));k,n=int(sys.argv[1]),int(sys.argv[2])
for i,x in enumerate(L):
    if i%n!=k or len(sys.argv)>3 and not any(q in x['raw'] for q in sys.argv[3:]): continue
    try: b=base64.b64decode(json.load(open('voice/'+x['file']+'.json'))['audio'])
    except FileNotFoundError: print(i,'NOT RECORDED',x['raw']);continue
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','pipe:0','-f','f32le','-ac','1','-ar','16000','-'],input=b,capture_output=True).stdout,np.float32)
    o=subprocess.run(['ffmpeg','-hide_banner','-i','pipe:0','-af','silencedetect=noise=-38dB:d=0.09','-f','null','-'],input=b,capture_output=True).stderr.decode()
    S=list(zip([float(v) for v in re.findall(r'silence_start: (-?[\d.]+)',o)],[float(v) for v in re.findall(r'silence_end: ([\d.]+)',o)]))
    W=[w for s in m.transcribe(a,language='th',beam_size=5,temperature=0,word_timestamps=True)[0] for w in s.words];out='';S=[s for s in S if s[0]>.05 and s[1]<len(a)/16000-.05]
    for w in W:
        while S and (S[0][0]+S[0][1])/2<(w.start+w.end)/2: s=S.pop(0);out+=' [%.2f] '%(s[1]-s[0])
        out+=w.word.strip()
    print('%2d'%i,x['raw'],'\n    =>',out,flush=True)
