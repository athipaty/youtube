# puts film 74 together: the common lines of the light bulb film (71) with this film's people, words, sets and shots
b=open('/home/user/youtube/ride/bulb.js').read().split('\n');n=next(i for i,x in enumerate(b) if 'a glass bulb with changeable wires' in x)
L=lambda p:next(x for x in b if x.startswith(p))
h=b[:n]+[L('  const basic = '),L('  const glassM = '),L('  const curve = ').split(', rng = ')[0]+', rng = (n, f) => [...Array(n)].map((_, i) => f(i / (n - 1)));']
h[0]="// A wild elephant calf falls into a drain pit beside Khao Yai (Thailand, July 2022) and how people got it and its mother out. A drawing, not to scale."
Y=r"""const YELLOW = /(ตกลงไปในบ่อ|สองเมตร|ไม่ยอมให้ใคร|เข้าใกล้ลูกเลย|ขึ้นมาได้ยังไง|ฝนตกไม่หยุด|รีบมาช่วย|หนึ่งขวบ|ขึ้นมาไม่ได้|ผ่านแม่ไปให้ได้ก่อน|ยิงยา|ซึมลงก่อน|สองเข็มพร้อมกัน|ดันยิงไม่ออก|เข็มเดียว|เกือบยี่สิบนาที|ยืนเฝ้าลูก|พังลงไป|ลื่นลงไปในบ่อด้วย|ทั้งแม่ทั้งลูก|หายใจไม่ออก|สายเส้นใหญ่|ดึงขึ้นมา|ไม่รู้สึกตัวเลย|กู้ชีพแม่ช้าง|อยู่บนตัว|กดลงไปพร้อมกัน|ยังไม่ตื่น|ร้องหาแม่|ทางลาด|เดินขึ้นมาเองได้แล้ว|ตรงไปหาแม่ทันที|ดูดนม|ลุกขึ้นยืนได้|แรงจากลูก|เดินกลับเข้าป่า|เดินหากินอยู่ด้วยกัน|ลุ้นแม่|ลุ้นลูก)/;"""
C=r"""const CAST = { vet: { skin: '#f0c8a4', cut: 'bun', hair: '#241814', top: '#2fb89a', low: '#2a3a4a' }, o1: { skin: '#c98d63', cut: 'short', hair: '#1c1614', top: '#8a9a5a', low: '#4a5238' }, o2: { skin: '#e0ac80', cut: 'short', hair: '#1c1614', top: '#8a9a5a', low: '#4a5238', tall: 1.05 }, o3: { skin: '#b87a50', cut: 'short', hair: '#1c1614', top: '#8a9a5a', low: '#4a5238' }, dr: { skin: '#d8a074', cut: 'short', hair: '#1c1614', top: '#ff8a2a', low: '#3a4a5a' }, w1: { skin: '#d8a074', cut: 'short', hair: '#1c1614', top: '#ff8a2a', low: '#3a4a6a' } };"""
h=[Y if x.startswith('const YELLOW') else C if x.startswith('const CAST') else x for x in h]
w=L('  const wipe').replace("'#2a1a4a'","'#1a5a3a'").replace("'#ffd23f'","'#ffd84a'").replace("'#ffe9b0'","'#fff0c0'")
j=next(i for i,x in enumerate(b) if x.startswith('  const box = (q, x, y, f)'))
D=L('  const D = 0.12');mk=L('    const mark = ')+"\n    const nt = (d, x, y, w, col = Y, size = 54, ink = '#10204a') => note(live(d), x, y, w, col, ink, size);"
t=open('tail74.js').read()
for a,q in (('//DLINE',D),('//ORDLINE',L('  for (const [s, i, f0, f1, key] of ORD)')),('//SKIES',L('  const skies = ').replace("['#ff2f7e', '#ff4f8f', '#ff7aa0', '#ffa0b0']","['#ffd21a', '#ffe04a', '#fff08a', '#fff8c8']")),('//BOX',b[j]+'\n'+b[j+1]),('//WIPE',w),('//MARK',mk)):
    assert t.count(a+'\n')==1,a; t=t.replace(a+'\n',q+'\n')
assert '#ffd21a' in t
open('shell74.js','w').write('\n'.join(h)+'\n'+open('part74.js').read()+t)
