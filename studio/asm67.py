b=open('bowl52.js').read().split('\n')
head='''// The tiger pen of Na Noi: a pit in Nan where people say tigers were trapped, the rain that dug it, and the stone tools in its gravel. A real map with its heights, and small sets.
import * as THREE from 'three';
import { W, H, V, clamp, mix, smooth, back, rnd } from './kit.js';
import { makeMap, std, add, roof } from './map.js';
import { pal } from './newyear.js';
const YELLOW = /(เมืองน่าน|สิบเมตร|จับเสือ|เสือเยอะมาก|คาบวัว|คาบควาย|คาบหมู|ต้อนเสือ|คอกเสือ|อำเภอนาน้อย|หกสิบกิโล|แปดร้อยเมตร|เสาดิน|ขุดหลุมนี้|น้ำฝน|แข็งไม่เท่ากัน|ดินอ่อน|แข็งกว่า|เป็นเสา|ก้นทะเล|กรวด|แม่น้ำสมัยก่อน|ของแปลก|ทุบจนคม|สองร้อยสามชิ้น|มีดเหล็ก|เมื่อไหร่|เกินหนึ่งหมื่นปี|จีนตอนใต้|ห้าแสนปี|อายุแน่นอน|ที่อยู่ของคน|ห้ามปีน|ปากหลุม|กล้าลงไป)/;
const Y = '#ffd23f', B = '#7fe3ff', G = '#a8f08a', A = '#ff9d85', PX = 700, PY = 600, UP = 2.1, BALL = new THREE.SphereGeometry(1, 24, 16);
const CAST = { gran: { skin: '#b8825a', cut: 'bun', hair: '#dcdce2', top: '#4a6a9a', dress: true, sash: '#f0e0c0' }, boy: { skin: '#cf9468', cut: 'short', top: '#ffd23f', low: '#2f5a8a', tall: 0.8 }, girl: { skin: '#e0ae84', cut: 'bob', top: '#ff7ab0', low: '#3a3a5a', tall: 0.92 }, guide: { skin: '#a87048', cut: 'short', top: '#5a8a4a', low: '#5a4630' }, v1: { skin: '#b07a50', cut: 'short', top: '#2f4a7a', low: '#1f2a44', sash: '#e8483a' }, v2: { skin: '#c08a5e', cut: 'short', beard: '#2a2020', top: '#8a3a3a', low: '#2f2a2a' }, v3: { skin: '#a87048', cut: 'short', top: '#3a6a6a', low: '#2a2a3a', sash: '#ffd23f' }, v4: { skin: '#d09a6a', cut: 'bun', top: '#7a4a9a', dress: true, sash: '#fff' }, st1: { skin: '#9a6440', cut: 'curly', hair: '#1c1412', beard: '#1c1412', top: '#a8743a', dress: true }, st2: { skin: '#a87048', cut: 'long', hair: '#2a1a14', top: '#c8a068', dress: true }, st3: { skin: '#a87048', cut: 'curly', hair: '#2a1a14', top: '#8a5a30', dress: true, tall: 0.75 }, prof: { skin: '#e8b890', cut: 'bob', top: '#f0f4f8', low: '#3a4a6a' } };
'''
i=next(k for k,x in enumerate(b) if x.startswith('export async function'));g=b[i:i+8]
j=[k for k,x in enumerate(b) if x.startswith('  const box = (q, x, y, f)')][0]
w=next(x for x in b if x.startswith('  const wipe')).replace("'#2f8a4a'","'#c87f4a'").replace("'#d8402a'","'#ffd23f'").replace("'#fff9ea'","'#5a2f1a'").replace('the round mouth of a bowl','a round window')
hs=next(x for x in b if x.startswith('  const horse = '))
g=[x.replace("'maemoh'","'nanoi'").replace("'lampang'","'nanoi'") for x in g];help='\n'.join(open('part64.js').read().split('\n')[:5]);assert "'nanoi'" in g[1]
p=open('part67.js').read().replace('//HORSE','').replace('//HELPERS',help);t=open('tail67.js').read().replace('//BOX',b[j]+'\n'+b[j+1]).replace('//WIPE',w)
open('shell67.js','w').write(head+'\n'+'\n'.join(g)+'\n'+p+t)
