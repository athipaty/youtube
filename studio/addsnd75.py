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
crow=lambda f:"[75, 79, 84, 79].forEach((m, i) => note(c, o, { at: at + %s + [0, 0.13, 0.26, 0.62][i], midi: m, length: [0.12, 0.12, 0.36, 0.3][i], level: 0.05, type: 'triangle' }));"%f
grind=lambda f,n=5:"for (let i = 0; i < %d; i++) noise(c, o, { at: at + %s + i * 0.32, length: 0.24, level: 0.06, from: 3000, to: 4600, q: 2, attack: 0.08 });"%(n,f)
rumble=lambda f,l='1.8':low(f,l)
splash=lambda f:"noise(c, o, { at: at + %s, length: 0.5, level: 0.09, from: 900, to: 3200, q: 0.7, attack: 0.05 });"%f+drip(f,3,'0.12')
crack=lambda f:"for (let i = 0; i < 4; i++) noise(c, o, { at: at + %s + i * 0.55, length: 0.06, level: 0.12, from: 2600, to: 1200, q: 3 });"%f
chug=lambda f,n=8,g='0.24',l='0.08':"for (let i = 0; i < %d; i++) noise(c, o, { at: at + %s + i * %s, length: 0.12, level: %s, from: 710, to: 300, q: 0.9 });"%(n,f,g,l)
horn=lambda f,l='0.045':N(f,[71,75,76],.0,1.1)
hammer=lambda f,n=4:"for (let i = 0; i < %d; i++) noise(c, o, { at: at + %s + i * 0.42, length: 0.07, level: 0.12, from: 3200, to: 1500, q: 5 });"%(n,f)
hoof=lambda f,n=9:"for (let i = 0; i < %d; i++) noise(c, o, { at: at + %s + i * 0.19, length: 0.05, level: 0.1, from: 1100, to: 600, q: 4 });"%(n,f)
drl=lambda f,l='2.4':"noise(c, o, { at: at + %s, length: %s, level: 0.05, from: 420, to: 620, q: 3, attack: 0.3 }); for (let i = 0; i < 14; i++) noise(c, o, { at: at + %s + i * 0.15, length: 0.06, level: 0.05, from: 1500, to: 900, q: 3 });"%(f,l,f)
rk=lambda f,n=7:"for (let i = 0; i < %d; i++) noise(c, o, { at: at + %s + i * 0.16 + 0.05 * (i %% 3), length: 0.16, level: 0.13 - 0.01 * i, from: 520 - 40 * (i %% 4), to: 160, q: 1.2 });"%(n,f)
win=lambda f:N(f,[60,64,68,75,76],.11,1.5)
bad=lambda f:N(f,[58,55],.22,1.0)
zap=lambda f,l='1.0':"for (let i = 0; i < 12; i++) noise(c, o, { at: at + %s + i * 0.07, length: 0.05, level: 0.06, from: 4200 - 500 * (i %% 4), to: 2400, q: 4 });"%f+"noise(c, o, { at: at + %s, length: %s, level: 0.045, from: 1800, to: 2600, q: 5, attack: 0.05 });"%(f,l)
snap=lambda f:"noise(c, o, { at: at + %s, length: 0.05, level: 0.14, from: 5200, to: 2200, q: 3 });"%f+clink('%s + 0.04'%f)
hum=lambda f,l='1.6':"note(c, o, { at: at + %s, midi: 48, length: %s, level: 0.04 }); note(c, o, { at: at + %s, midi: 75, length: 0.8, level: 0.03 });"%(f,l,f)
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
mach=lambda f='0',l='len',lv='0.05':"noise(c, o, { at: at + %s, length: %s, level: %s, type: 'lowpass', from: 190, to: 230, q: 1.6, attack: 0.25 }); for (let i = 0; i < %s / 0.47; i++) noise(c, o, { at: at + %s + i * 0.47, length: 0.05, level: 0.03, from: 1500, to: 900, q: 4 });"%(f,l,lv,l,f)
put=lambda f:wh(f+' - 0.35','0.4')+thud(f)+clink(f+' + 0.03')
S={'Hook':[mach('0','len * 0.72'),N(F(.5),[60,63,66],.14,1.3),*[wh('len * %s'%x,'0.5') for x in (.76,.82,.88)],down(F(.78))],
'Frame':[clop('0.3',5,'0.2'),wh(F(.38),'0.9'),thud(F(.56)),boom(F(.57)).replace('0.3,','0.16,',1),clink(F(.58))],
'Chain':[put(F(.14)),put(F(.3)),"for (let i = 0; i < 22; i++) noise(c, o, { at: at + len * 0.55 + i * 0.1, length: 0.04, level: 0.07, from: 3000, to: 1800, q: 5 });",win(F(.92))],
'Motor':[N(F(.1),[60,63,66],.14,1.2),put(F(.44)),eng(F(.62),'len * 0.38','0.09'),run(F(.64),10,52,2,'0.08'),mach(F(.7),'len * 0.3')],
'Step':["for (let i = 0; i < 16; i++) { const q = at + 0.5 + i * len * 0.3 / 16; noise(c, o, { at: q, length: 0.06, level: 0.1, from: 1900 + 40 * i, to: 900, q: 4 }); }",mach(F(.34),'len * 0.66'),bad(F(.5)),clop(F(.68),5,'0.18'),down(F(.82)),thud(F(.97))],
'Wheel':[N(F(.06),[60,63,66],.14,1.2),put(F(.32)),clink(F(.4)),wh(F(.64),'0.7'),thud(F(.7)),win(F(.74)),mach(F(.76),'len * 0.24')],
'Flat':[mach(),N(F(.1),[60,63,66],.14,1.2),win(F(.8))],
'Loop':[mach('0','len','0.07'),low('0.3','1.4'),wh(F(.38),'1.2'),win(F(.76))],
'Comb':[mach('0','len * 0.3'),bad(F(.16)),thud(F(.2)),grind(F(.34),3),put(F(.52)),mach(F(.66),'len * 0.34'),clink(F(.82)),win(F(.86))],
'Rail':[wh(F(.1),'1.0'),thud(F(.24)),mach(F(.25),'len * 0.75'),clink(F(.56)),hum(F(.6))],
'Safe':[mach('0','len * 0.8'),put(F(.1)),hiss(F(.42),'0.7'),bad(F(.48)),put(F(.7)),beep(F(.84),3,'0.18'),down(F(.84))],
'Done':[wh(F(.08),'1.2'),thud(F(.2)),mach(F(.22),'len * 0.78'),win(F(.3)),clop(F(.5),6,'0.3'),N(F(.8),[60,64,69],.2,1.8)]}
p=sys.argv[1];s=open(p).read();assert 'esHook:' not in s
s=s.replace('  nnHook:',''.join('  es%s: (c, o, at, len) => { %s },\n'%(k,' '.join(v)) for k,v in S.items())+'  nnHook:',1);open(p,'w').write(s)
