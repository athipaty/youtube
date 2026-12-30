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
S={'Hook':[low('0.1','2.6'),N('0.15',[50,53,57],.18,1.4),thud('0.9'),thud('1.5'),thud('2.1'),wh(F(.5)),clink(F(.66)),N(F(.7),[72,76,79,84],.1,1.2)],
'Well':[wh('0.1','2.0'),drip(F(.3),5,'0.3'),bub(F(.42),'2.2'),fire(F(.4),'2.6'),clink(F(.62)),N(F(.7),[64,67,71],.14,1.2)],
'Sea':[N('0.2',[60,63,66],.16,1.2),surf(F(.16),'3.0'),N(F(.2),[43,46],.4,1.6),tick(F(.4),12,'0.1'),low(F(.5),'1.0'),rumble(F(.6),'3.0'),thud(F(.7)),drip(F(.8),8,'0.2'),clink(F(.95))],
'Gold':[tick('0.5',10,'0.12'),thud(F(.22)),clink(F(.46)),N(F(.5),[67,71,74,79],.09,1.2),hoof(F(.7),10)],
'Gift':[N('0.2',[55,59,62],.2,1.4),clink(F(.24)),N(F(.36),[50,53],.3,1.4),low(F(.62),'2.4'),thud(F(.7)),thud(F(.75)),hoof(F(.86),8)],
'Move':[N('0.2',[62,60,57],.2,1.2),run(F(.36),10,55,1,'0.12'),clink(F(.5)),drip(F(.68),2,'0.5'),run(F(.78),9,60,1,'0.12'),surf(F(.88),'1.4')],
'Flood':[surf('0.1','2.6'),low(F(.14),'3.0'),thud(F(.32)),thud(F(.37)),thud(F(.42)),splash(F(.4)),surf(F(.34),'2.4'),hammer(F(.72),4),N(F(.86),[64,67,72],.13,1.2)],
'Love':[N('0.2',[67,71,74],.16,1.4),clink(F(.18)),grind(F(.32),4),N(F(.55),[72,76,74],.24,1.5),wh(F(.78),'1.0'),N(F(.86),[69,73],.3,1.4)],
'Boat':[surf('0.1','2.2'),"for (let i = 0; i < 12; i++) { noise(c, o, { at: at + len * 0.3 + i * 0.42, length: 0.3, level: 0.06, from: 900, to: 2600, q: 0.8, attack: 0.05 }); note(c, o, { at: at + len * 0.3 + i * 0.42, midi: i % 2 ? 45 : 41, length: 0.18, level: 0.1, type: 'triangle' }); }",drip(F(.9),5,'0.15')],
'River':[drip('0.3',5,'0.3'),surf(F(.1),'2.4'),run(F(.32),14,50,1,'0.16'),bub(F(.55),'2.4'),clink(F(.64)),surf(F(.74),'2.4'),N(F(.88),[64,67,71,76],.13,1.3)],
'End':[fire('0.2','2.4'),bub('0.4','1.8'),N(F(.42),[67,69,72,76],.13,1.3),clink(F(.6)),drip(F(.7),4,'0.3')]}
p=sys.argv[1];s=open(p).read();assert 'naHook:' not in s
s=s.replace('  ktHook:',''.join('  na%s: (c, o, at, len) => { %s },\n'%(k,' '.join(v)) for k,v in S.items())+'  ktHook:',1);open(p,'w').write(s)
