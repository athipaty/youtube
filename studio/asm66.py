b=open('bowl52.js').read().split('\n')
head='''// The black tusk of Nan: why there is only one, two legends of how its pair was parted, the words scratched on it, and why old ivory turns dark. A real map with its heights, and small sets.
import * as THREE from 'three';
import { W, H, V, clamp, mix, smooth, back, rnd } from './kit.js';
import { makeMap, std, add, roof } from './map.js';
import { pal } from './newyear.js';
const YELLOW = /(งาช้างสีดำ|กิ่งเดียว|หายไปไหน|วังเก่ากลางเมือง|ครุฑ|เกือบหนึ่งเมตร|สิบแปดกิโล|สีน้ำตาลเข้ม|รอยถู|งาข้างซ้าย|ข้างขวา|นายพรานเมืองน่าน|เขตเชียงตุง|ลำห้วย|งาดำทั้งสองข้าง|พร้อมกัน|คนละกิ่ง|สามร้อยกิโล|เป็นเพื่อนกัน|อีกตำนาน|ล้อมเชียงตุง|หลายเดือน|แยกงาคู่นี้|กลัวงาหาย|สาปแช่ง|ตลอดไป|ตัวหนังสือโบราณ|หนึ่งหมื่นห้าพัน|หมื่นห้าพันอะไร|น้ำหนักจริง|หนึ่งกรัมนิดๆ|ทำไมงาถึงสีเข้ม|งาแมมมอธ|แร่เหล็ก|สีน้ำตาล|ผลตรวจ|เชียงตุง|อยู่ที่ไหน|คู่กัน)/;
const Y = '#ffd23f', B = '#7fe3ff', G = '#a8f08a', A = '#ff9d85', PX = 700, PY = 600, UP = 2.1, BALL = new THREE.SphereGeometry(1, 24, 16);
const CAST = { hn: { skin: '#b07a50', cut: 'short', top: '#5a7a3a', low: '#3a2f2a', sash: '#c8a050' }, hk: { skin: '#c89068', cut: 'short', top: '#3a5a8a', low: '#2f2a3a', sash: '#e8683a' }, lordN: { skin: '#c8946a', cut: 'short', beard: '#2a2020', top: '#2f8a7a', low: '#6a2a3a', sash: '#ffd23f' }, lordK: { skin: '#e0b088', cut: 'short', top: '#a8386a', low: '#3a2a5a', sash: '#fff2c8' }, astro: { skin: '#c08a5e', cut: 'long', hair: '#e8e8ee', beard: '#e8e8ee', top: '#f4f0e4', dress: true, sash: '#d8a02a' }, env: { skin: '#b8825a', cut: 'short', hair: '#4a4040', top: '#d87a2a', low: '#3a3a4a' }, g1: { skin: '#b07a50', cut: 'short', top: '#3f5f4a', low: '#2a2a2a', sash: '#c8321f' }, g2: { skin: '#c08a5e', cut: 'short', top: '#3f5f4a', low: '#2a2a2a', sash: '#c8321f' }, cura: { skin: '#e8b890', cut: 'long', hair: '#2a1e1a', top: '#5a4a9a', dress: true, dots: '#ffd23f' }, kid: { skin: '#d8a27a', cut: 'curly', hair: '#2a1a16', top: '#3fb0c8', low: '#d85a3a', tall: 0.78 }, sci: { skin: '#cf9468', cut: 'short', top: '#f4f8fc', low: '#3a4a6a' } };
'''
i=next(k for k,x in enumerate(b) if x.startswith('export async function'));g=b[i:i+8]
j=[k for k,x in enumerate(b) if x.startswith('  const box = (q, x, y, f)')][0]
w=next(x for x in b if x.startswith('  const wipe')).replace("'#2f8a4a'","'#c8321f'").replace("'#d8402a'","'#ffd23f'").replace("'#fff9ea'","'#1a0c14'").replace('the round mouth of a bowl','a round window')
hs=next(x for x in b if x.startswith('  const horse = '))
g=[x.replace("'maemoh'","'nan'").replace("'lampang'","'nan'") for x in g];help='\n'.join(open('part64.js').read().split('\n')[:5]);assert "'nan'" in g[1]
p=open('part66.js').read().replace('//HORSE','').replace('//HELPERS',help);t=open('tail66.js').read().replace('//BOX',b[j]+'\n'+b[j+1]).replace('//WIPE',w)
open('shell66.js','w').write(head+'\n'+'\n'.join(g)+'\n'+p+t)
