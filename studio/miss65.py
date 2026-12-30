import json,os
for l in json.load(open('list65.json')):
    if not os.path.exists('voice/'+l['file']+'.json'): print(l['raw'])
