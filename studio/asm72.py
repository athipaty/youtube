# puts film 72 together: the common lines of the light bulb film (71) with this film's people, words, sets and shots
b=open('/home/user/youtube/ride/bulb.js').read().split('\n');n=next(i for i,x in enumerate(b) if 'a glass bulb with changeable wires' in x)
L=lambda p:next(x for x in b if x.startswith(p))
h=b[:n]+[L('  const basic = '),L('  const glassM = '),L('  const curve = ').split(', rng = ')[0]+', rng = (n, f) => [...Array(n)].map((_, i) => f(i / (n - 1)));']
h[0]="// Apollo 13: a tank blows up on the way to the moon. Every trouble on the way home and what was done about it. A drawing, not to scale."
Y=r"""const YELLOW = /(แล้วยานก็ระเบิด|สามแสนกว่ากิโล|ไม่มีใครมาช่วยคุณได้|กลับบ้านยังไง|เหลือศูนย์|กำลังลดลง|แก๊สพุ่ง|ที่คุณใช้หายใจ|สิบห้านาที|ทางรอดทางเดียว|ยานเล็ก|ยานใหญ่|ก่อนไฟจะดับ|ยังครับ|สองคน|สองวัน|สามคน|สี่วัน|เลี้ยวกลับ|ระเบิดซ้ำ|อ้อมหลังดวงจันทร์|ไม่มีใครได้ยินคุณเลย|โลกก็โผล่ขึ้นมา|ไฟเตือน|เป็นพิษ|สี่เหลี่ยม|วงกลม|ใส่ไม่ได้|ถุงพลาสติก|กระดาษแข็ง|ท่อจากชุดอวกาศ|เทปกาว|ทีละขั้น|หายใจได้แล้ว|เบี้ยวออก|ไม่ได้กลับโลก|คอมพิวเตอร์|นาฬิกาข้อมือ|สิบสี่วินาที|เข้าทางพอดี|น้ำเต็มแผงไฟ|ไฟลัดวงจร|ไฟก็ติด|ขาดหาย|สามนาที|ไม่มีเสียงตอบ|คุณรอดแล้ว|เรื่องจริง|อะพอลโลสิบสาม|ได้กลับบ้าน|จะรอดไหม)/;"""
C=r"""const CAST = { a1: { skin: '#f0c8a4', cut: 'short', hair: '#6a4a30', top: '#f4f6fa', low: '#f4f6fa' }, a2: { skin: '#eebf98', cut: 'curly', hair: '#2a1a14', top: '#f4f6fa', low: '#f4f6fa' }, a3: { skin: '#f4d0b0', cut: 'short', hair: '#d8a050', top: '#f4f6fa', low: '#f4f6fa' }, e1: { skin: '#f0c8a8', cut: 'bald', top: '#ffffff', low: '#3a4a5a' }, e2: { skin: '#8a5636', cut: 'short', hair: '#1c1614', top: '#e8f0ff', low: '#4a4038' }, e3: { skin: '#f2cca4', cut: 'short', hair: '#b85a2a', top: '#fff4dc', low: '#2a3a4a' }, e4: { skin: '#f4d0b4', cut: 'bob', hair: '#5a2a1a', top: '#ff8a5a', dress: true }, pa: { skin: '#c98d63', cut: 'short', hair: '#1c1614', top: '#4ac08a', low: '#3a4058', tall: 1.04 }, gi: { skin: '#d8a478', cut: 'bun', hair: '#241814', top: '#ffb03a', dress: true, tall: 0.78 } };"""
h=[Y if x.startswith('const YELLOW') else C if x.startswith('const CAST') else x for x in h]
w=L('  const wipe').replace("'#2a1a4a'","'#0a1a3a'").replace("'#ffd23f'","'#ff7a3a'").replace("'#ffe9b0'","'#ffe0c8'")
j=next(i for i,x in enumerate(b) if x.startswith('  const box = (q, x, y, f)'))
D=L('  const D = 0.12');mk=L('    const mark = ')+"\n    const nt = (d, x, y, w, col = Y, size = 54, ink = '#10204a') => note(live(d), x, y, w, col, ink, size);"
t=open('tail72.js').read()
for a,q in (('//DLINE',D),('//ORDLINE',L('  for (const [s, i, f0, f1, key] of ORD)')),('//SKIES',L('  const skies = ').replace("['#ff2f7e', '#ff4f8f', '#ff7aa0', '#ffa0b0']","['#2a0a7a', '#4a18b0', '#7a34e0', '#b070ff']")),('//FIRE',L('  const fire2 = ')),('//BOX',b[j]+'\n'+b[j+1]),('//WIPE',w),('//MARK',mk)):
    assert t.count(a+'\n')==1,a; t=t.replace(a+'\n',q+'\n')
assert '#2a0a7a' in t
open('shell72.js','w').write('\n'.join(h)+'\n'+open('part72.js').read()+t)
