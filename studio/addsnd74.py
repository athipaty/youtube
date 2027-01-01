import sys
N=lambda f,ms,step=.12,ln=.9,lv=.05,ty='':"[%s].forEach((m, i) => note(c, o, { at: at + %s + i * %s, midi: m, length: %s, level: %s%s }));"%(', '.join(map(str,ms)),f,step,ln,lv,ty)
water=lambda f='0.05',l='len * 0.95':"noise(c, o, { at: at + %s, length: %s, level: 0.045, from: 1400, to: 1100, q: 0.6, attack: 0.5 });"%(f,l)
wh=lambda f,l='1.3':"noise(c, o, { at: at + %s, length: %s, level: 0.08, from: 600, to: 2800, q: 1, attack: 0.4 });"%(f,l)
low=lambda f,l='0.9':"noise(c, o, { at: at + %s, length: %s, level: 0.15, type: 'lowpass', from: 90, to: 260, q: 1.1, attack: 0.3 });"%(f,l)
bub=lambda f,l:"seBubbles(c, o, at + %s, %s);"%(f,l)
run=lambda f,n,b,d,s='0.1':"for (let i = 0; i < %d; i++) note(c, o, { at: at + %s + i * %s, midi: %d + i * %d, length: 0.08, level: 0.04, type: 'triangle' });"%(n,f,s,b,d)
tick=lambda f,n,s:"for (let i = 0; i < %d; i++) note(c, o, { at: at + %s + i * %s, midi: 96, length: 0.05, level: 0.013 });"%(n,f,s)
thud=lambda f:"noise(c, o, { at: at + %s, length: 0.14, level: 0.14, from: 710, to: 260, q: 1.6 });"%f
F=lambda x:'len * %s'%x
fire=lambda f,l="2.6":"noise(c, o, { at: at + %s, length: %s, level: 0.05, from: 500, to: 900, q: 0.5, attack: 0.4 }); for (let i = 0; i < 26; i++) noise(c, o, { at: at + %s + i * 0.13 + 0.05 * ((i * 7) %% 5), length: 0.04, level: 0.05 + 0.02 * (i %% 3), from: 3200, to: 1800, q: 3 });"%(f,l,f)
clink=lambda f:"note(c, o, { at: at + %s, midi: 91, length: 0.9, level: 0.07 }); note(c, o, { at: at + %s + 0.02, midi: 98, length: 0.6, level: 0.04 });"%(f,f)
surf=lambda f,l="2.2":"noise(c, o, { at: at + %s, length: %s, level: 0.07, type: 'lowpass', from: 300, to: 1100, q: 0.6, attack: 0.8 });"%(f,l)
drip=lambda f,n=4,g="0.45":"for (let i = 0; i < %d; i++) note(c, o, { at: at + %s + i * %s, midi: 90 + (i * 5) %% 9, length: 0.35, level: 0.05 });"%(n,f,g)
clop=lambda f,n=8,g="0.22":"for (let i = 0; i < %d; i++) noise(c, o, { at: at + %s + i * %s, length: 0.05, level: 0.1, from: 1500 - 300 * (i %% 2), to: 800, q: 4 });"%(n,f,g)
crow=lambda f:"[74, 79, 84, 79].forEach((m, i) => note(c, o, { at: at + %s + [0, 0.13, 0.26, 0.62][i], midi: m, length: [0.12, 0.12, 0.36, 0.3][i], level: 0.05, type: 'triangle' }));"%f
grind=lambda f,n=5:"for (let i = 0; i < %d; i++) noise(c, o, { at: at + %s + i * 0.32, length: 0.24, level: 0.06, from: 3000, to: 4600, q: 2, attack: 0.08 });"%(n,f)
rumble=lambda f,l='1.8':low(f,l)
splash=lambda f:"noise(c, o, { at: at + %s, length: 0.5, level: 0.09, from: 900, to: 3200, q: 0.7, attack: 0.05 });"%f+drip(f,3,'0.12')
crack=lambda f:"for (let i = 0; i < 4; i++) noise(c, o, { at: at + %s + i * 0.55, length: 0.06, level: 0.12, from: 2600, to: 1200, q: 3 });"%f
chug=lambda f,n=8,g='0.24',l='0.08':"for (let i = 0; i < %d; i++) noise(c, o, { at: at + %s + i * %s, length: 0.12, level: %s, from: 710, to: 300, q: 0.9 });"%(n,f,g,l)
horn=lambda f,l='0.045':N(f,[71,74,76],.0,1.1)
hammer=lambda f,n=4:"for (let i = 0; i < %d; i++) noise(c, o, { at: at + %s + i * 0.42, length: 0.07, level: 0.12, from: 3200, to: 1500, q: 5 });"%(n,f)
hoof=lambda f,n=9:"for (let i = 0; i < %d; i++) noise(c, o, { at: at + %s + i * 0.19, length: 0.05, level: 0.1, from: 1100, to: 600, q: 4 });"%(n,f)
drl=lambda f,l='2.4':"noise(c, o, { at: at + %s, length: %s, level: 0.05, from: 420, to: 620, q: 3, attack: 0.3 }); for (let i = 0; i < 14; i++) noise(c, o, { at: at + %s + i * 0.15, length: 0.06, level: 0.05, from: 1500, to: 900, q: 3 });"%(f,l,f)
rk=lambda f,n=7:"for (let i = 0; i < %d; i++) noise(c, o, { at: at + %s + i * 0.16 + 0.05 * (i %% 3), length: 0.16, level: 0.13 - 0.01 * i, from: 520 - 40 * (i %% 4), to: 160, q: 1.2 });"%(n,f)
win=lambda f:N(f,[60,64,68,74,76],.11,1.5)
bad=lambda f:N(f,[58,55],.22,1.0)
zap=lambda f,l='1.0':"for (let i = 0; i < 12; i++) noise(c, o, { at: at + %s + i * 0.07, length: 0.05, level: 0.06, from: 4200 - 500 * (i %% 4), to: 2400, q: 4 });"%f+"noise(c, o, { at: at + %s, length: %s, level: 0.045, from: 1800, to: 2600, q: 5, attack: 0.05 });"%(f,l)
snap=lambda f:"noise(c, o, { at: at + %s, length: 0.05, level: 0.14, from: 5200, to: 2200, q: 3 });"%f+clink('%s + 0.04'%f)
hum=lambda f,l='1.6':"note(c, o, { at: at + %s, midi: 48, length: %s, level: 0.04 }); note(c, o, { at: at + %s, midi: 74, length: 0.8, level: 0.03 });"%(f,l,f)
beep=lambda f,n=6,g="0.35":"for (let i = 0; i < %d; i++) note(c, o, { at: at + %s + i * %s, midi: 88, length: 0.09, level: 0.03 });"%(n,f,g)
boom=lambda f:"noise(c, o, { at: at + %s, length: 1.3, level: 0.3, type: 'lowpass', from: 420, to: 60, q: 0.8 }); noise(c, o, { at: at + %s, length: 0.35, level: 0.16, from: 1800, to: 400, q: 0.8 });"%(f,f)
hiss=lambda f,l='1.8':"noise(c, o, { at: at + %s, length: %s, level: 0.05, from: 5200, to: 3600, q: 0.8, attack: 0.1 });"%(f,l)
burn=lambda f,l='1.6':"noise(c, o, { at: at + %s, length: %s, level: 0.13, type: 'lowpass', from: 300, to: 700, q: 0.8, attack: 0.15 });"%(f,l)
# a heart: two low knocks, again and again; faster when it is dangerous
heart=lambda f,n,g='0.8',lv='0.2':"for (let i = 0; i < %d; i++) for (const q of [0, 0.2]) noise(c, o, { at: at + %s + i * %s + q, length: 0.16, level: %s, type: 'lowpass', from: 150, to: 55, q: 1.2 });"%(n,f,g,lv)
drone=lambda f,l,m=38:"for (const m of [%d, %d]) note(c, o, { at: at + %s, midi: m, length: %s, level: 0.06 });"%(m,m+1,f,l)
jetn=lambda f,l,lv='0.06':"noise(c, o, { at: at + %s, length: %s, level: %s, type: 'lowpass', from: 420, to: 520, q: 0.9, attack: 0.2 }); noise(c, o, { at: at + %s, length: %s, level: 0.018, from: 2400, to: 2500, q: 6, attack: 0.2 });"%(f,l,lv,f,l)
down=lambda f:"noise(c, o, { at: at + %s, length: 1.6, level: 0.09, from: 2400, to: 160, q: 3, attack: 0.05 });"%f
wnd=lambda f,l,lv='0.05':"noise(c, o, { at: at + %s, length: %s, level: %s, from: 700, to: 1100, q: 0.7, attack: 0.6 });"%(f,l,lv)
kart=lambda f,n=5:"for (let i = 0; i < %d; i++) noise(c, o, { at: at + %s + i * 0.5, length: 0.6, level: 0.05, from: 320 + 60 * (i %% 3), to: 200, q: 5, attack: 0.1 });"%(n,f)
screech=lambda f,l='1.0':"noise(c, o, { at: at + %s, length: %s, level: 0.08, from: 2600, to: 1900, q: 9, attack: 0.02 });"%(f,l)
bell=lambda f:"for (const q of [0, 0.22]) { note(c, o, { at: at + %s + q, midi: 91, length: 0.5, level: 0.05 }); }"%f
rn=lambda l='len',lv='0.03':"noise(c, o, { at, length: %s, level: %s, from: 2600, to: 2300, q: 0.5, attack: 0.3 });"%(l,lv)
mom=lambda f:"noise(c, o, { at: at + %s, length: 0.9, level: 0.07, from: 520, to: 900, q: 9, attack: 0.05 }); noise(c, o, { at: at + %s, length: 0.8, level: 0.04, from: 1040, to: 1700, q: 12, attack: 0.05 });"%(f,f)
baby=lambda f:"for (const q of [0, 0.42]) noise(c, o, { at: at + %s + q, length: 0.34, level: 0.05, from: 1300, to: 2000, q: 14, attack: 0.03 });"%f
eng=lambda f,l,lv='0.06':"noise(c, o, { at: at + %s, length: %s, level: %s, type: 'lowpass', from: 170, to: 210, q: 2, attack: 0.3 });"%(f,l,lv)
S={'Hook':[rn(),baby('0.5'),thud('0.15'),mom(F(.42)),heart(F(.68),4,'0.8','0.16'),N(F(.88),[60,63,66],.14,1.3)],
'Rain':[rn('len','0.04'),clop(F(.16),8,'0.16'),baby(F(.6)),thud(F(.72)),thud(F(.84)),bad(F(.92))],
'Guard':[rn(),mom(F(.3)),low(F(.1),'1.4'),heart(F(.42),6,'0.7'),wh(F(.8),'0.5'),clink(F(.86))],
'Gun':[wh(F(.17),'0.5'),clink(F(.2)),thud(F(.38)),bad(F(.42)),tick(F(.56),12,'0.2')],
'Fall':[rn(),low('0.3','1.6'),heart(F(.1),9,'0.8','0.15'),rumble(F(.52),'1.8'),thud(F(.62)),grind(F(.7),4),boom(F(.79)),mom(F(.8)),bad(F(.9))],
'Lift':[heart('0.3',5,'0.6','0.17'),baby(F(.22)),eng(F(.32),'len * 0.4'),clink(F(.45)),clink(F(.5)),wh(F(.56),'1.6'),thud(F(.72)),low(F(.8),'1.8')],
'Heart':[heart('0.4',24,'0.7','0.17'),clop(F(.45),7,'0.35'),hiss(F(.72),'0.6'),drone(F(.8),'len * 0.2')],
'Ramp':[baby('0.3'),baby(F(.16)),eng(F(.28),'len * 0.36'),grind(F(.4),4),thud(F(.5)),grind(F(.56),4),clop(F(.68),9,'0.17'),win(F(.78))],
'Wake':[low('0.2','1.2'),N(F(.1),[60,64,67],.25,1.6),heart(F(.3),4,'0.8','0.13'),wh(F(.4),'0.8'),mom(F(.54)),win(F(.58)),N(F(.86),[62,65,69],.2,1.4)],
'Home':[N('0.3',[60,64,67,72],.2,1.6),clop(F(.06),8,'0.3'),crow(F(.38)),baby(F(.55)),N(F(.82),[60,64,69],.2,1.8)]}
p=sys.argv[1];s=open(p).read();assert 'ehHook:' not in s
s=s.replace('  nnHook:',''.join('  eh%s: (c, o, at, len) => { %s },\n'%(k,' '.join(v)) for k,v in S.items())+'  nnHook:',1);open(p,'w').write(s)
