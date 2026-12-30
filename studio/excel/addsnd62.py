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
ck=lambda f:"for (const d of [0, 0.07]) noise(c, o, { at: at + %s + d, length: 0.03, level: 0.12, from: 2600, to: 1600, q: 3 });"%f
pr=lambda f:"for (let i = 0; i < 5; i++) noise(c, o, { at: at + %s + i * 0.2, length: 0.15, level: 0.05, from: 900 + 200 * (i %% 2), to: 700, q: 1.2 });"%f
err=lambda f:"[58, 52].forEach((m, i) => note(c, o, { at: at + %s + i * 0.17, midi: m, length: 0.3, level: 0.06, type: 'triangle' }));"%f
ok=lambda f:N(f,[72,76,79],.09)
ty=lambda f,n=5:"for (let i = 0; i < %d; i++) noise(c, o, { at: at + %s + i * 0.09, length: 0.025, level: 0.07, from: 2000 + 300 * (i %% 3), to: 1300, q: 2.5 });"%(n,f)
S={'Hook':[ck('0.4'),ck('1.15'),ck('1.9'),ok(F(.6))],'Count':[ck('0.45'),ty(F(.2),8),ck(F(.4)),ck(F(.62)),ck(F(.8)),N(F(.86),[72,74,76,79],.12),ok(F(.93))],
'Sum':[ty(F(.08),6),N(F(.27),[64],.1),N(F(.35),[67],.1),N(F(.42),[71],.1),ck(F(.5)),ck(F(.59)),ck(F(.66)),ck(F(.83)),ok(F(.9))],'Lock':[ck(F(.1)),err(F(.18)),wh(F(.33),'0.7'),err(F(.42)),ck(F(.63)),ck(F(.73)),ck(F(.88)),ok(F(.93))],
'More':[N(F(.25),[67,71,74],.1),ty(F(.55),6),ok(F(.9))],'Ifs':[ck(F(.15)),ck(F(.28)),N(F(.4),[72],.1),N(F(.6),[67],.1),N(F(.82),[71],.1),ok(F(.93))],'End':[N('0.1',[64],.1),N(F(.4),[69],.1),N(F(.65),[67,72,76,79],.11,1.5)]}
p=sys.argv[1];s=open(p).read();assert 'smHook:' not in s and s.count('  ddHook:')==1
s=s.replace('  ddHook:',''.join('  sm%s: (c, o, at, len) => { %s },\n'%(k,' '.join(v)) for k,v in S.items())+'  ddHook:',1);open(p,'w').write(s)
