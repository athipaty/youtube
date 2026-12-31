import sys
N=lambda f,ms,step=.12,ln=.9,lv=.05,ty='':"[%s].forEach((m, i) => note(c, o, { at: at + %s + i * %s, midi: m, length: %s, level: %s%s }));"%(', '.join(map(str,ms)),f,step,ln,lv,ty)
water=lambda f='0.05',l='len * 0.95':"noise(c, o, { at: at + %s, length: %s, level: 0.045, from: 1400, to: 1100, q: 0.6, attack: 0.5 });"%(f,l)
wh=lambda f,l='1.3':"noise(c, o, { at: at + %s, length: %s, level: 0.08, from: 600, to: 2800, q: 1, attack: 0.4 });"%(f,l)
low=lambda f,l='0.9':"noise(c, o, { at: at + %s, length: %s, level: 0.15, type: 'lowpass', from: 90, to: 260, q: 1.1, attack: 0.3 });"%(f,l)
bub=lambda f,l:"seBubbles(c, o, at + %s, %s);"%(f,l)
run=lambda f,n,b,d,s='0.1':"for (let i = 0; i < %d; i++) note(c, o, { at: at + %s + i * %s, midi: %d + i * %d, length: 0.08, level: 0.04, type: 'triangle' });"%(n,f,s,b,d)
tick=lambda f,n,s:"for (let i = 0; i < %d; i++) note(c, o, { at: at + %s + i * %s, midi: 96, length: 0.05, level: 0.013 });"%(n,f,s)
thud=lambda f:"noise(c, o, { at: at + %s, length: 0.14, level: 0.14, from: 700, to: 260, q: 1.6 });"%f
F=lambda x:'len * %s'%x
fire=lambda f,l="2.6":"noise(c, o, { at: at + %s, length: %s, level: 0.05, from: 500, to: 900, q: 0.5, attack: 0.4 }); for (let i = 0; i < 26; i++) noise(c, o, { at: at + %s + i * 0.13 + 0.05 * ((i * 7) %% 5), length: 0.04, level: 0.05 + 0.02 * (i %% 3), from: 3200, to: 1800, q: 3 });"%(f,l,f)
clink=lambda f:"note(c, o, { at: at + %s, midi: 91, length: 0.9, level: 0.07 }); note(c, o, { at: at + %s + 0.02, midi: 98, length: 0.6, level: 0.04 });"%(f,f)
surf=lambda f,l="2.2":"noise(c, o, { at: at + %s, length: %s, level: 0.07, type: 'lowpass', from: 300, to: 1100, q: 0.6, attack: 0.8 });"%(f,l)
drip=lambda f,n=4,g="0.45":"for (let i = 0; i < %d; i++) note(c, o, { at: at + %s + i * %s, midi: 90 + (i * 5) %% 9, length: 0.35, level: 0.05 });"%(n,f,g)
clop=lambda f,n=8,g="0.22":"for (let i = 0; i < %d; i++) noise(c, o, { at: at + %s + i * %s, length: 0.05, level: 0.1, from: 1500 - 300 * (i %% 2), to: 800, q: 4 });"%(n,f,g)
crow=lambda f:"[72, 79, 84, 79].forEach((m, i) => note(c, o, { at: at + %s + [0, 0.13, 0.26, 0.62][i], midi: m, length: [0.12, 0.12, 0.36, 0.3][i], level: 0.05, type: 'triangle' }));"%f
grind=lambda f,n=5:"for (let i = 0; i < %d; i++) noise(c, o, { at: at + %s + i * 0.32, length: 0.24, level: 0.06, from: 3000, to: 4600, q: 2, attack: 0.08 });"%(n,f)
rumble=lambda f,l='1.8':low(f,l)
splash=lambda f:"noise(c, o, { at: at + %s, length: 0.5, level: 0.09, from: 900, to: 3200, q: 0.7, attack: 0.05 });"%f+drip(f,3,'0.12')
crack=lambda f:"for (let i = 0; i < 4; i++) noise(c, o, { at: at + %s + i * 0.55, length: 0.06, level: 0.12, from: 2600, to: 1200, q: 3 });"%f
chug=lambda f,n=8,g='0.24',l='0.08':"for (let i = 0; i < %d; i++) noise(c, o, { at: at + %s + i * %s, length: 0.12, level: %s, from: 700, to: 300, q: 0.9 });"%(n,f,g,l)
horn=lambda f,l='0.045':N(f,[70,73,76],.0,1.1)
hammer=lambda f,n=4:"for (let i = 0; i < %d; i++) noise(c, o, { at: at + %s + i * 0.42, length: 0.07, level: 0.12, from: 3200, to: 1500, q: 5 });"%(n,f)
hoof=lambda f,n=9:"for (let i = 0; i < %d; i++) noise(c, o, { at: at + %s + i * 0.19, length: 0.05, level: 0.1, from: 1100, to: 600, q: 4 });"%(n,f)
drl=lambda f,l='2.4':"noise(c, o, { at: at + %s, length: %s, level: 0.05, from: 420, to: 620, q: 3, attack: 0.3 }); for (let i = 0; i < 14; i++) noise(c, o, { at: at + %s + i * 0.15, length: 0.06, level: 0.05, from: 1500, to: 900, q: 3 });"%(f,l,f)
rk=lambda f,n=7:"for (let i = 0; i < %d; i++) noise(c, o, { at: at + %s + i * 0.16 + 0.05 * (i %% 3), length: 0.16, level: 0.13 - 0.01 * i, from: 520 - 40 * (i %% 4), to: 160, q: 1.2 });"%(n,f)
win=lambda f:N(f,[60,64,68,72,76],.11,1.5)
bad=lambda f:N(f,[58,55],.22,1.0)
S={'Hook':[surf('0.1','1.6'),wh('1.2'),bad(F(.13)),low(F(.26),'2.0'),thud(F(.34)),drip(F(.5),6,'0.2'),N(F(.8),[60,63,66],.14,1.4)],
'Where':[wh('0.1','1.6'),clink('0.8'),bub(F(.34),'1.6'),run(F(.4),9,55,2,'0.12'),tick(F(.72),8,'0.18'),wh(F(.8))],
'Dry':[low('0.1','2.2'),run('0.3',7,64,-2,'0.2'),wh(F(.24)),clink(F(.52)),clink(F(.57)),clink(F(.62)),clink(F(.67)),run(F(.82),6,60,-2,'0.2')],
'Low':[surf('0.1','2.0'),wh(F(.2)),bad(F(.3)),thud(F(.36)),N(F(.43),[58,55,52],.2,1.3),drip(F(.58),7,'0.22'),tick(F(.8),12,'0.18'),bad(F(.94))],
'Fight':[N('0.1',[52,57,60],.16,1.2),clink('0.9'),surf(F(.2),'2.6'),chug(F(.45),12,'0.2'),splash(F(.52)),drl(F(.74),'2.2'),thud(F(.84)),win(F(.94))],
'But':[win('0.1'),N(F(.2),[60,58,55],.22,1.4),low(F(.24),'2.2'),thud(F(.36)),surf(F(.44),'2.6'),run(F(.72),12,50,1,'0.12'),bad(F(.93))],
'Flood':[surf('0.1','2.8'),splash('0.6'),bad(F(.3)),surf(F(.4),'2.6'),bad(F(.6)),low(F(.8),'1.4'),wh(F(.86))],
'Why':[N('0.1',[52,55,58],.2,1.3),wh(F(.08)),rk(F(.24),9),thud(F(.32)),bub(F(.5),'1.4'),surf(F(.64),'2.4'),clink(F(.88))],
'Fix':[drl('0.1','2.0'),rk(F(.12),7),win(F(.2)),N(F(.34),[57,60],.25,1.2),chug(F(.5),8),clink(F(.66)),clink(F(.76)),clink(F(.84)),clink(F(.92))],
'End':[win('0.1'),bub(F(.2),'1.8'),N(F(.58),[60,64,69],.2,1.8)]}
p=sys.argv[1];s=open(p).read();assert 'yqHook:' not in s
s=s.replace('  nnHook:',''.join('  yq%s: (c, o, at, len) => { %s },\n'%(k,' '.join(v)) for k,v in S.items())+'  nnHook:',1);open(p,'w').write(s)
