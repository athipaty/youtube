import json,base64,subprocess,re
L=json.load(open('@STUDIO@/list76.json'))
for x in L:
    b=base64.b64decode(json.load(open('@STUDIO@/voice/'+x['file']+'.json'))['audio'])
    o=subprocess.run(['ffmpeg','-hide_banner','-i','pipe:0','-af','silencedetect=noise=-38dB:d=0.09','-f','null','-'],input=b,capture_output=True).stderr.decode()
    s=[float(v) for v in re.findall(r'silence_start: (-?[\d.]+)',o)];e=[float(v) for v in re.findall(r'silence_end: ([\d.]+)',o)];d=re.search(r'Duration: 00:00:([\d.]+)',o)
    print(x['scene'],x['raw'],'| dur',d and d[1],'|',' '.join('%.2f+%.2f'%(a,c-a) for a,c in zip(s,e)))
