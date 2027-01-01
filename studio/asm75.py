# puts film 75 together: the common lines of the light bulb film (71) with this film's people, words, sets and shots
b=open('/home/user/youtube/ride/bulb.js').read().split('\n');n=next(i for i,x in enumerate(b) if 'a glass bulb with changeable wires' in x)
L=lambda p:next(x for x in b if x.startswith(p))
h=b[:n]+[L('  const basic = '),L('  const glassM = '),L('  const curve = ').split(', rng = ')[0]+', rng = (n, f) => [...Array(n)].map((_, i) => f(i / (n - 1)));']
h[0]="// How an escalator works: built up from nothing, one part at a time. A drawing, not to scale."
Y=r"""const YELLOW = /(ออกมาจากพื้น|มุดหายลงไปใต้พื้น|หายไปไหน|ใส่ไปทีละชิ้น|โครงเหล็ก|ใส่เฟือง|แล้วเอาโซ่|โซ่จักรยาน|มอเตอร์|วิ่งวนเป็นวง|ขั้นบันไดกลับเอียง|ทางลาด|ลื่นลงมา|ตั้งตรง|สองคู่|คนละเส้น|วิ่งไปกับโซ่|ไม่ให้เอียง|ก้าวออกยังไง|แนวราบ|พื้นเรียบ|หมุนลงไปใต้พื้น|กลับหัว|กลับขึ้นมาใหม่|โดนหนีบ|ต้องทำร่องไว้|เป็นซี่|เหมือนหวี|อยู่ในร่องพอดี|ราวจับ|แปรงข้างบันได|คอยเตือน|ปุ่มสีแดง|หยุดได้ทันที|บันไดเลื่อนดูเลย|ยืนนิ่ง|เดินขึ้นไปด้วย)/;"""
C=r"""const CAST = { en: { skin: '#d8a074', cut: 'bob', hair: '#1c1614', top: '#ff6a3a', low: '#33415f' }, girl: { skin: '#f0c8a4', cut: 'bun', hair: '#3a2418', top: '#ffcf3a', low: '#e8508a', tall: 0.78 }, dad: { skin: '#c98d63', cut: 'short', hair: '#1c1614', top: '#2f8fd8', low: '#3a3f52' }, lady: { skin: '#e9b78a', cut: 'long', hair: '#4a2a1a', top: '#c84a9a', low: '#f0e8f4' }, boy: { skin: '#d39a6c', cut: 'curly', hair: '#1c1614', top: '#3fb87a', low: '#5a4a3a', tall: 0.84 }, gran: { skin: '#e0b088', cut: 'bun', hair: '#d8d8de', top: '#8a6ad0', low: '#4a3a5a', tall: 0.92 }, w1: { skin: '#b87a50', cut: 'short', hair: '#1c1614', top: '#f4f4f0', low: '#22304a', tall: 1.04 } };"""
h=[Y if x.startswith('const YELLOW') else C if x.startswith('const CAST') else x for x in h]
w=L('  const wipe').replace("'#2a1a4a'","'#2a4a8a'").replace("'#ffd23f'","'#ffd84a'").replace("'#ffe9b0'","'#fff0c0'")
j=next(i for i,x in enumerate(b) if x.startswith('  const box = (q, x, y, f)'))
D=L('  const D = 0.12');mk=L('    const mark = ')+"\n    const nt = (d, x, y, w, col = Y, size = 54, ink = '#10204a') => note(live(d), x, y, w, col, ink, size);"
t=open('tail75.js').read()
for a,q in (('//DLINE',D),('//ORDLINE',L('  for (const [s, i, f0, f1, key] of ORD)')),('//SKIES',L('  const skies = ').replace("['#ff2f7e', '#ff4f8f', '#ff7aa0', '#ffa0b0']","['#f4f7fb', '#f4f7fb', '#ffffff', '#ffffff']")),('//BOX',b[j]+'\n'+b[j+1]),('//WIPE',w),('//MARK',mk)):
    assert t.count(a+'\n')==1,a; t=t.replace(a+'\n',q+'\n')
assert '#f4f7fb' in t
open('shell75.js','w').write('\n'.join(h)+'\n'+open('part75.js').read()+t)
