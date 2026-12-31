import json,os
for l in json.load(open('list70.json')):
    if not os.path.exists('voice/'+l['file']+'.json'): print(l['raw'])
