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
horn=lambda f,l='0.045':N(f,[69,73,76],.0,1.1)
hammer=lambda f,n=4:"for (let i = 0; i < %d; i++) noise(c, o, { at: at + %s + i * 0.42, length: 0.07, level: 0.12, from: 3200, to: 1500, q: 5 });"%(n,f)
hoof=lambda f,n=9:"for (let i = 0; i < %d; i++) noise(c, o, { at: at + %s + i * 0.19, length: 0.05, level: 0.1, from: 1100, to: 600, q: 4 });"%(n,f)
S={'Hook':[low('0.1','2.0'),N('0.15',[45,52,57],.16,1.6),clink(F(.3)),wh(F(.52)),N(F(.62),[69,68,64],.18,1.5)],
'Room':[wh('0.1','1.8'),clink(F(.16)),N(F(.18),[64,67,71],.12,1.2),run(F(.3),10,58,1,'0.1'),thud(F(.4)),wh(F(.52)),clink(F(.82)),N(F(.84),[72,76],.16,1.2)],
'Hunt':[tick('0.3',12,'0.2'),wh(F(.16)),run(F(.18),10,50,1,'0.14'),bub(F(.32),'2.6'),drip(F(.36),6,'0.4'),thud(F(.58)),surf(F(.5),'2.2'),clink(F(.86))],
'Map':[run('0.2',9,55,1,'0.12'),run(F(.22),9,60,1,'0.12'),clink(F(.42)),N(F(.6),[60,64,67,72],.14,1.3)],
'War':[N('0.2',[62,61],.3,1.2),low(F(.24),'2.6'),thud(F(.28)),thud(F(.33)),thud(F(.38)),fire(F(.3),'2.4'),N(F(.54),[50,53],.3,1.4),wh(F(.62)),clink(F(.84)),N(F(.86),[60,64,67],.13,1.2)],
'Curse':[low('0.1','2.6'),N('0.3',[45,46],.5,1.8),fire(F(.3),'2.6'),wh(F(.46),'2.0'),N(F(.6),[45,51,57],.24,1.8),thud(F(.9))],
'Code':[grind('0.3',5),tick(F(.2),10,'0.1'),thud(F(.42)),N(F(.5),[64,63],.24,1.2),tick(F(.6),12,'0.09'),clink(F(.72)),clink(F(.86))],
'Dark':[N('0.2',[60,63],.2,1.2),wh(F(.14)),low(F(.2),'2.4'),tick(F(.28),14,'0.14'),bub(F(.6),'2.2'),drip(F(.62),5,'0.4'),N(F(.86),[62,60],.3,1.2)],
'End':[wh('0.1','2.0'),run(F(.1),9,62,-1,'0.16'),N(F(.52),[60,64,67,71],.18,1.5),clink(F(.84))]}
p=sys.argv[1];s=open(p).read();assert 'tkHook:' not in s
s=s.replace('  naHook:',''.join('  tk%s: (c, o, at, len) => { %s },\n'%(k,' '.join(v)) for k,v in S.items())+'  naHook:',1);open(p,'w').write(s)
