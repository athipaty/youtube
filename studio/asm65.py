b=open('bowl52.js').read().split('\n')
head='''// The story of Nan told through its salt: a well in the mountains, the sea that left it, a gift that cost a city, moves for want of water and because of too much, and the river that reaches Bangkok. A real map with its heights, and small sets.
import * as THREE from 'three';
import { W, H, V, clamp, mix, smooth, back, rnd } from './kit.js';
import { makeMap, std, add, roof } from './map.js';
import { pal } from './newyear.js';
const YELLOW = /(เสียเมือง|ของฝาก|ก็คือเกลือ|ไกลทะเล|หลายร้อยกิโล|บ่อน้ำเค็ม|สี่ห้าชั่วโมง|เกลือสีขาว|หลายร้อยปี|ถึงมีเกลือ|ไดโนเสาร์|หลายสิบล้านปีก่อน|แอ่งน้ำเค็ม|เหลือแต่เกลือ|ทับอยู่ข้างบน|แผ่นดินชนกัน|เป็นภูเขา|ละลายเกลือ|ผุดขึ้นมาเป็นบ่อ|ไม่มีตู้เย็น|ต้องใช้เกลือ|มีบ่อทอง|เมืองจีน|เจ้าที่|ไหว้ขอ|ไม่ไหว|ไปฝาก|ของทำเงิน|ไอโอดีน|พระเจ้าติโลกราช|อยากได้ทั้งเมือง|ยกทัพมา|ก็ต้องหนี|เรื่องน้ำ|ที่ปัว|พระธาตุแช่แห้ง|น้ำไม่พอ|ริมแม่น้ำ|น้ำกลับมากเกินไป|น้ำท่วมใหญ่|กำแพงเมือง|กันทั้งเมือง|สามสิบกว่าปี|สวยขึ้น|วัดภูมินทร์|เต็มผนัง|กระซิบข้างหูสาว|ไม่มีใครรู้|ที่เคยพังเมือง|แข่งเรือกัน|พญานาค|เรียกฝน|อำเภอบ่อเกลือ|แม่น้ำเจ้าพระยา|สี่ในสิบส่วน|แม่น้ำน่าน|กรุงเทพ|หมู่บ้านเกลือ|ยังต้มกันอยู่|ชอบที่ไหนที่สุด)/;
const Y = '#ffd23f', B = '#7fe3ff', G = '#a8f08a', A = '#ff9d85', PX = 700, PY = 600, UP = 2.1, BALL = new THREE.SphereGeometry(1, 24, 16);
const CAST = { oy: { skin: '#d8a27a', cut: 'bun', hair: '#1e1a22', top: '#3a4f9a', dress: true, dots: '#ff9a8a' }, gran: { skin: '#c89068', cut: 'bun', hair: '#d8d8de', top: '#8a3f6a', dress: true, dots: '#ffd8a0', tall: 0.92 }, boy: { skin: '#cf9468', cut: 'bowl', top: '#ff8a3a', low: '#3f6a4a', tall: 0.74 }, boon: { skin: '#b07a50', cut: 'short', top: '#2f5f8a', low: '#2a2f4a' }, envoy: { skin: '#c08a5e', cut: 'short', top: '#3f8f7a', low: '#5a3a2a', sash: '#ffd23f' }, king: { skin: '#e0b088', cut: 'short', top: '#d8a02a', low: '#a83a2a', sash: '#c8321f' }, lord: { skin: '#c8946a', cut: 'short', top: '#7a3f8f', low: '#4a2a3a', sash: '#ffd23f' }, g1: { skin: '#b07a50', cut: 'short', top: '#a83a2a', low: '#3a2a2a' }, g2: { skin: '#c08a5e', cut: 'short', top: '#a83a2a', low: '#3a2a2a' }, mer: { skin: '#e0b088', cut: 'short', beard: '#2a2428', top: '#4a5a6a', low: '#2f3440' }, lin: { skin: '#f0c8a0', cut: 'bob', hair: '#2a1e1a', top: '#e85a7a', dress: true, dots: '#fff' }, art: { skin: '#b8825a', cut: 'short', hair: '#3a3438', top: '#f4ecd8', low: '#7a4a2a', sash: '#3a6a6a' } };
'''
i=next(k for k,x in enumerate(b) if x.startswith('export async function'));g=b[i:i+8]
j=[k for k,x in enumerate(b) if x.startswith('  const box = (q, x, y, f)')][0]
w=next(x for x in b if x.startswith('  const wipe')).replace("'#2f8a4a'","'#8a5a34'").replace("'#d8402a'","'#ffd23f'").replace("'#fff9ea'","'#0f2a3a'").replace('the round mouth of a bowl','the mouth of a well')
hs=next(x for x in b if x.startswith('  const horse = '))
g=[x.replace("'maemoh'","'nan'").replace("'lampang'","'nan'") for x in g];help='\n'.join(open('part64.js').read().split('\n')[:5]);assert "'nan'" in g[1]
p=open('part65.js').read().replace('//HORSE',hs).replace('//HELPERS',help);t=open('tail65.js').read().replace('//BOX',b[j]+'\n'+b[j+1]).replace('//WIPE',w)
open('shell65.js','w').write(head+'\n'+'\n'.join(g)+'\n'+p+t)
