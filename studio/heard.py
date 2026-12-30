# reads sound file paths from stdin, prints what each one sounds like
import sys,subprocess,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('deepdml/faster-whisper-large-v3-turbo-ct2',device='cpu',compute_type='int8',cpu_threads=4)
for f in sys.stdin:
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f.strip(),'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.float32)
    g=list(m.transcribe(a,language='th',beam_size=5,temperature=0,condition_on_previous_text=False)[0]);print(''.join(x.text for x in g).strip().replace('\n',' '),flush=True)
