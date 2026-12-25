from base import *
N=48
def st(bg=(.02,.05,.09),strength=1,spp=8,b=2,tb=2):
    s=reset(bg=bg,strength=strength,frames=N,fps=12,spp=spp);c=s.cycles;c.adaptive_threshold=.12;c.max_bounces=max(b,tb);c.diffuse_bounces=min(b,2);c.glossy_bounces=b;c.transmission_bounces=tb;s.render.resolution_x=540;s.render.resolution_y=960;return s
def shot(loc,look,lens=50,f=None,up=.083,focus=None):
    o=cam(loc,look,lens,f,focus);o.data.shift_y=-up;return o
def studio(k=1,key=(1,.93,.86),rim=(.45,.7,1)):
    area((-4,-5,5),(0,0,0),3,700*k,key);area((5,3,3),(0,0,0),3,800*k,rim);area((4,-5,-1),(0,0,0),4,140*k,(1,.8,.75));area((-5,3,1),(0,0,0),2,350*k,rim)
def blob(fn,m,seg=96,name='blob'):
    v=[];f=[];A=seg;B=seg//2
    for i in range(B+1):
        for j in range(A):
            p=math.pi*i/B;t=TAU*j/A;v.append(fn(Vector((math.sin(p)*math.cos(t),math.sin(p)*math.sin(t),math.cos(p)))))
    for i in range(B):
        for j in range(A):f.append((i*A+j,(i+1)*A+j,(i+1)*A+(j+1)%A,i*A+(j+1)%A))
    return mesh(name,v,f,m)
def lathe(prof,m,seg=48,name='lathe'):
    v=[];f=[]
    for r,z in prof:
        for j in range(seg):v.append((r*math.cos(TAU*j/seg),r*math.sin(TAU*j/seg),z))
    for i in range(len(prof)-1):
        for j in range(seg):f.append((i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j))
    return mesh(name,v,f,m)
def group(objs,loc=(0,0,0),rot=(0,0,0),sc=1):
    e=D.objects.new('g',None);C.collection.objects.link(e)
    for o in objs:
        if o.parent is None:o.parent=e
    e.location=loc;e.rotation_euler=rot;e.scale=(sc,)*3;return e
def floor(m,z=0,s=40):return mesh('floor',[(-s,-s,z),(s,-s,z),(s,s,z),(-s,s,z)],[(0,1,2,3)],m,False)
RED=(.5,.012,.012);WET=dict(rough=.3,coat=.5)
def water():return mat('water',(.05,.32,.85),.08,coat=1,emit=.25)
def salt():return mat('salt',(.92,.94,1),.18,coat=.6,emit=.12)
# ---- organs
def brain(m,m2):
    def fn(d):
        w=Vector((noise.noise(d*3.1+Vector((5,1,2))),noise.noise(d*3.1+Vector((1,7,3))),noise.noise(d*3.1+Vector((2,4,9)))));n=noise.noise(d*4.3+w*1.1+Vector((3,3,3)));g=math.exp(-(n/.075)**2);h=1+.035*math.cos(min(1,abs(n)/.35)*math.pi)*-1-.1*g-.16*math.exp(-(d.x/.05)**2)*(1 if d.z>-.35 else 0)
        z=d.z*.8*(.72 if d.z<0 else 1);return Vector((d.x*.86*h,d.y*1.12*h,z*h))
    a=blob(fn,m,300,'brain');c=blob(lambda d:Vector((d.x*.52,d.y*.36+.68,d.z*.3-.52))*1+d*.018*math.sin(d.z*42),m2,120);s=tube([(0,.35,-.4),(0,.45,-.8),(0,.5,-1.3)],lambda t:.16-.05*t,m2);return [a,c,s]
def kidney(m,rough=0,sc=1,seed=0,pipes=True,flip=1):
    def fn(d):
        z=d.z;x=d.x*.56+.42*z*z-.12;x-=.17*math.exp(-(z/.28)**2)*max(0,d.x);h=1+.012*noise.noise(d*3)+rough*(noise.noise(d*7+Vector((seed,0,0)))*.6+abs(noise.noise(d*13))*.5);return Vector((x*h*flip,d.y*.42*h,z*h))*sc
    o=[blob(fn,m,140,'kidney')]
    if pipes:
        a=mat('art',(.55,.02,.02),**WET);v=mat('vein',(.05,.09,.38),**WET);u=mat('ure',(.85,.6,.25),**WET);q=flip*sc
        o+=[tube([(.12*q,0,.05*sc),(.5*q,-.02,.12*sc),(1.05*q,0,.3*sc)],.075*sc,a),tube([(.12*q,.05,.0),(.5*q,.06,-.02*sc),(1.05*q,.05,.08*sc)],.09*sc,v),tube([(.1*q,0,-.1*sc),(.42*q,0,-.2*sc),(.52*q,0,-.7*sc),(.55*q,0,-2.2*sc)],lambda t:(.1-.05*min(1,t*3))*sc,u)]
    return o
KID=(.42,.075,.05)
def kmat(c=KID,c2=(.55,.13,.08),b=.25):return mat('kid',c,.28,coat=.7,bump=b,bscale=9,col2=c2,cscale=3)
def heart():
    m=mat('hrt',(.5,.045,.035),.3,coat=.7,bump=.35,bscale=7,col2=(.72,.33,.16),cscale=1.7);ax=Vector((.42,0,-.9)).normalized()
    def ven(d):
        r=.86-.2*d.dot(ax);q=d*r;q=q+ax*(d.dot(ax)*.42);q.y*=.82;return q*(1+.03*noise.noise(d*2.3))-Vector((0,0,.1))
    o=[blob(ven,m,120)]
    for c,r in(((-.52,-.02,.62),.42),((.5,.12,.62),.38),((-.05,-.28,.55),.36)):
        b=blob(lambda d,c=c,r=r:Vector(c)+d*r*(1+.08*noise.noise(d*2+Vector(c))),m,60);o.append(b)
    a=mat('ao',(.62,.05,.04),**WET);v=mat('ve',(.1,.14,.42),**WET);p=mat('pu',(.22,.2,.5),**WET)
    o+=[tube([(-.1,0,.6),(-.14,0,1.15),(.05,.05,1.62),(.45,.2,1.6),(.62,.35,1.1),(.62,.4,.2)],.2,a),tube([(0,-.3,.5),(.12,-.32,.95),(.42,-.15,1.2),(.95,.1,1.25)],.19,p),tube([(-.55,.05,.5),(-.58,.05,1.1),(-.6,.05,1.8)],.17,v)]
    for x in(-.08,.12,.32):o.append(tube([(x+.05,.08,1.55),(x+.02,.06,1.8),(x-.03,.05,2.1)],.07,a))
    for sg,col in((1,a),(-1,v)):
        for br in range(4):
            pts=[]
            for i in range(9):
                t=i/8;th=-math.pi/2+sg*.12+(br-1.5)*.75*t+.1*math.sin(t*7+br);ph=.55+t*1.7;d=Vector((math.sin(ph)*math.cos(th),math.sin(ph)*math.sin(th),math.cos(ph)));pts.append(ven(d)*1.012)
            o.append(tube(pts,lambda t:.034*(1-.75*t),col))
    return o
# ---- shots
def cover(wide=False):
    soup();C.scene.cycles.adaptive_threshold=.05
    for o in list(D.objects):
        if o.type=='MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name.startswith(('mball','pork')):D.objects.remove(o)
    ks=kidney(kmat());D.objects.remove(ks.pop());g=group([group(ks,rot=(0,.75,0))],(.35,-.1,2.12),(-.62,0,0),1.28);u=mat('ure',(.85,.6,.25),**WET);a=mat('art',(.55,.02,.02),**WET)
    cam_=C.scene.camera;D.objects.remove(cam_);area((3,5,5),(0,0,1.6),2,420,(.75,.87,1))
    if wide:C.scene.render.resolution_x,C.scene.render.resolution_y=1920,1080;o=cam((0,-6.6,7.4),(1.75,0,1.2),40,5.6)
    else:o=shot((0,-6.8,8.2),(0,0,1.3),40,5.6,up=-.04)
def coverwide():cover(True)
def soup(noodles=True):
    st((.35,.3,.26),.5,40,4,4);floor(mat('wood',(.16,.065,.025),.35,coat=.3,col2=(.3,.14,.06),cscale=1.1,bump=.15,bscale=3))
    cer=mat('cer',(.86,.84,.78),.12,coat=1);lathe([(0,.05),(.9,.05),(.95,0),(1.05,0),(1.1,.12),(1.8,.65),(2.35,1.35),(2.55,1.95),(2.52,2.0),(2.44,1.95),(2.2,1.4),(1.6,.75),(0,.4)],cer,96)
    lathe([(2.553,1.86),(2.575,1.9),(2.565,1.96)],mat('band',(.5,.03,.02),.15,coat=1),96)
    br=mat('broth',(.2,.055,.012),.05,coat=1,bump=.12,bscale=1.6,col2=(.32,.1,.02),cscale=1.5);lathe([(0,1.56),(2.29,1.56)],br,64)
    oil=mat('oil',(.65,.22,.03),.04,coat=1)
    for i in range(46):
        r=2.15*math.sqrt(R.random());a=R.random()*TAU;o=ball(oil,.03+.07*R.random(),16);o.scale=(1,1,.12);o.location=(r*math.cos(a),r*math.sin(a),1.565)
    if noodles:
        nm=mat('nood',(.86,.7,.42),.25,sss=.3,sssr=(1,.6,.3),scale=.08,coat=.5)
        for i in range(70):
            c=Vector((-.45,.1,0));p=[];a=R.random()*TAU;r=.25+.9*R.random();h=1.55+.42*(1-r/1.2)*R.random()+.08
            for j in range(9):a+=.62;q=r*(1+.25*math.sin(j*1.7+i));p.append((c.x+q*math.cos(a)*1.1,c.y+q*math.sin(a),h+.09*math.sin(j*1.3+i)-(.25 if j in(0,8) else 0)))
            tube(p,.043,nm)
        mb=mat('mball',(.33,.16,.09),.35,sss=.2,scale=.1,coat=.3,bump=.5,bscale=9)
        for x,y in((1.15,-.55),(1.45,.15),(.95,.45),(.65,-1.1)):o=blob(lambda d:d*.36*(1+.04*noise.noise(d*3+Vector((x,y,0)))),mb,60);o.location=(x,y,1.62)
        pk=mat('pork',(.62,.36,.27),.35,sss=.3,scale=.1,coat=.4,bump=.4,bscale=5,col2=(.78,.56,.45),cscale=2)
        for i in range(4):o=blob(lambda d:Vector((d.x*.5,d.y*.33,d.z*.05+.07*math.sin(d.x*3))),pk,50);o.location=(-.3+i*.33,-1.15+.12*i,1.78+.03*i);o.rotation_euler=(.25,.2*i-.2,i*.5)
        g=mat('green',(.1,.36,.03),.35,coat=.4)
        for i in range(60):
            r=1.5*math.sqrt(R.random());a=R.random()*TAU;o=lathe([(.045,0),(.075,0),(.075,.06),(.045,.06),(.045,0)],g,14);x,y=-.1+r*math.cos(a),r*math.sin(a);o.location=(x,y,1.68+.25*max(0,1-math.hypot(x+.45,y)/1.2));o.rotation_euler=(R.random(),R.random(),0)
    area((-4,3,7),(0,0,1),3,900,(1,.94,.85));area((5,-3,4),(0,0,1),3,200,(1,.8,.6));shot((0,-7.6,7.6),(0,0,1.1),39,5.6)
def broth():soup(False)
def spoon():
    st((.02,.05,.09),1,40,4,2);floor(mat('dk',(.02,.045,.08),.3,coat=.4),-.55);steel=mat('steel',(.75,.77,.8),.16,metal=1)
    def fn(d):z=d.z*.42;return Vector((d.x*.95*(1),d.y*1.3,min(z,.0)))
    v=[];f=[];A=64;B=14
    for sh in(0,1):
        for i in range(B+1):
            for j in range(A):r=i/B;t=TAU*j/A;v.append((.95*r*math.cos(t),1.3*r*math.sin(t),-.42*(1-r*r)-(.04 if sh else 0)))
    for sh in(0,1):
        for i in range(B):
            for j in range(A):b=sh*(B+1)*A;f.append((b+i*A+j,b+(i+1)*A+j,b+(i+1)*A+(j+1)%A,b+i*A+(j+1)%A))
    mesh('sp',v,f,steel);h=tube([(0,-1.2,-.03),(0,-1.8,.12),(0,-3,.25),(0,-5,.2)],lambda t:.13+.05*t,steel);h.scale=(1,1,.45)
    s=salt();b=cube(s,.075,.12);b.location=(0,0,-20)
    for i in range(1500):
        r=math.sqrt(R.random());a=R.random()*TAU;x,y=.88*r*math.cos(a),1.22*r*math.sin(a);z=.42*(1-r*r)**.8-.02+.03*R.random();o=inst(b);o.location=(x,y,z);o.rotation_euler=[R.random()*3 for _ in range(3)];o.scale=(.7+.7*R.random(),)*3
    lathe([(0,-.1),(.95,-.0)],s,40).scale=(.95,1.3,1)
    blob(lambda d:Vector((d.x*.84,d.y*1.16,max(0,d.z)*.38)),s,40)
    for i in range(70):a=R.random()*TAU;r=1.3+1.1*R.random();o=inst(b);o.location=(r*math.cos(a),r*math.sin(a)*1.1,-.51);o.rotation_euler=(0,0,R.random()*3)
    studio(.75);shot((3.2,-5.2,4.6),(0,-.35,0),52,4)
def crystals():
    st((.02,.05,.1),1,30,5,5);m=mat('cry',(.93,.96,1),.05,trans=.5,ior=1.5,coat=.6,bump=.1,bscale=2);b=cube(m,1,.05);b.location=(0,0,-90)
    for i in range(130):o=inst(b);k=.45+.5*R.random();o.scale=(k,k*(.8+.4*R.random()),k);r=4.2*math.sqrt(R.random());a=R.random()*TAU;o.location=(r*math.cos(a),r*math.sin(a),max(0,1.7-r*.5)*R.random()-.2);o.rotation_euler=[R.random()*3 for _ in range(3)]
    floor(mat('dk',(.02,.045,.09),.25,coat=.5),-.7);studio(1);shot((0,-6.5,4),(0,0,.4),50,1.8)
def sauce():
    st((.05,.045,.04),1,40,4,5);floor(mat('wd',(.12,.05,.02),.4,coat=.3,col2=(.22,.1,.045),cscale=1.2,bump=.1))
    gl=mat('gl',(.95,.8,.6),.03,trans=1,ior=1.45);lq=mat('lq',(.3,.07,.008),.05,trans=.35,coat=1);cap=mat('cap',(.6,.02,.02),.3,coat=.6)
    def bottle(x,y,s,l):
        p=[(0,.05),(.5,.05),(.55,.12),(.55,1.7),(.5,1.95),(.2,2.45),(.17,2.9)];o=[lathe([(r*.95,z) for r,z in p[:4]]+[(.4,1.9),(0,1.9)],l),lathe(p,gl),lathe([(0,3.2),(.22,3.2),(.23,3.15),(.23,2.82),(.18,2.82)],cap),lathe([(.556,.45),(.56,.46),(.56,1.4),(.556,1.41)],mat('lab',(.9,.82,.6),.5),64)]
        group(o,(x,y,0),sc=s)
    bottle(-1.1,.9,1.1,lq);bottle(.05,1.25,1.2,mat('soy',(.02,.006,.003),.05,coat=1));wh=mat('wh',(.88,.87,.83),.12,coat=1)
    lathe([(0,.04),(.5,.04),(.8,.28),(.82,.3),(.78,.3),(.48,.1),(0,.1)],wh).location=(-1.15,-.95,0);l=lathe([(0,.24),(.72,.24)],mat('l2',(.17,.035,.006),.04,coat=1));l.location=(-1.15,-.95,0)
    bc=mat('bc',(.62,.36,.1),.6,bump=.8,bscale=12,col2=(.75,.5,.2),cscale=8)
    for x,y,z,a in((.35,-.55,.24,.2),(.78,-.95,.24,.9),(.52,-.72,.7,.5)):o=cube(bc,.46,.1);o.location=(x,y,z);o.rotation_euler=(0,0,a)
    sg=mat('sg',(.55,.12,.05),.25,sss=.2,scale=.1,coat=.8,col2=(.66,.2,.09),cscale=2)
    for i in range(3):o=blob(lambda d:Vector((d.x*.26,d.y*.62+.4*(1 if d.y>0 else -1)*min(1,abs(d.y)*3),d.z*.26)),sg,50);o.location=(1.35+.16*i,.15-.02*i,.27 if i<2 else .68);o.rotation_euler=(0,0,.35+.5*i)
    area((-4,-2,6),(0,0,1),3,600,(1,.92,.82));area((4,4,4),(0,0,1),2,600,(1,.8,.6));area((-3,5,3),(0,0,1),2,350,(.7,.85,1));shot((0,-7.4,3.6),(0.15,0,1.3),33,4)
def villi():
    st((.09,.02,.018),.7);m=mat('vil',(.72,.24,.2),.3,coat=.5,bump=.5,bscale=7,col2=(.85,.42,.34),cscale=2.4);floor(m,0,20)
    pr=[(.62,0),(.46,.12),(.38,.5),(.36,1.1),(.34,1.7),(.28,2.02),(.15,2.2),(0,2.25)];b=lathe(pr,m,24);b.location=(0,0,-50);vs=[]
    for i in range(-5,6):
        for j in range(0,11):o=inst(b);o.location=(i*.86+(j%2)*.43+R.random()*.12,-1.2+j*.8+R.random()*.12,0);k=.85+.3*R.random();o.scale=(1,1,k);vs.append((o,R.random()*TAU))
    s=salt();w=water();dots=[]
    for i in range(46):
        o=cube(s,.13,.12) if i<30 else ball(w,.085,20);dots.append((o,-3+6*R.random(),-1.4+5*R.random(),R.random(),[R.random()*3 for _ in range(3)]))
    def fr(n):
        k=n/N
        for o,a in vs:o.rotation_euler=(.09*math.sin(TAU*k+a),.12*math.cos(TAU*k+a+o.location.x),0)
        for o,x,y,p,e in dots:q=(k+p)%1;o.location=(x+.25*math.sin(TAU*q),y,4.6-4.2*q);o.rotation_euler=(e[0]+TAU*q,e[1],e[2]);o.scale=(max(.01,min(1,(1-q)*7,q*9)),)*3
    handler(fr);area((-3,-4,7),(0,1,1),3,650,(1,.9,.82));area((3,7,5),(0,1,1),3,800,(1,.6,.5));shot((0,-5.6,4.4),(0,1.2,1.35),32,2.8)
def vessel(kind=0):
    s=st((.05,.006,.008),.5);wall=mat('wall',(.42,.04,.035),.4,bump=.5,bscale=1.2,coat=.3,col2=(.6,.1,.07),cscale=.7,detail=3);v=[];f=[];NN=90;S=64
    for i in range(NN):
        y=-6+i*.5
        for j in range(S):a=TAU*j/S;r=3.1+.24*noise.noise(Vector((math.cos(a)*1.5,math.sin(a)*1.5,y*.45)))+.05*math.sin(a*9+y*.3);v.append((r*math.cos(a),y,r*math.sin(a)))
    for i in range(NN-1):
        for j in range(S):f.append((i*S+j,(i+1)*S+j,(i+1)*S+(j+1)%S,i*S+(j+1)%S))
    mesh('wall',v,f,wall);red=mat('red',(.42,.008,.008),.3,coat=.3,emit=.05);b=rbc(red,.46);b.location=(0,-60,0);P=9;cells=[]
    nb={0:46,1:26,2:58}[kind]
    for i in range(nb):
        r=(.75 if kind==1 else .55)+1.95*math.sqrt(R.random());a=R.random()*TAU
        for q in range(4):cells.append((inst(b),r*math.cos(a),(i*P/nb)+P*q,r*math.sin(a),(a*3,i*1.3,i*2.1)))
    w=water();sm=salt();dr=[];sa=[]
    if kind==1:
        for i in range(5):o=cube(sm,.5,.1);sa.append((o,(-.75,.8,.1,-1.0,.9)[i],1.6+i*.85,(.75,-.3,.05,-.75,1.0)[i]))
        for i in range(90):o=ball(w,.1+.05*R.random(),20);k=sa[i%5];dr.append((o,k,R.random()*TAU,R.random()*math.pi,R.random()))
    if kind==2:
        for i in range(120):
            r=2.6*math.sqrt(R.random());a=R.random()*TAU
            for q in range(2):dr.append((ball(w,.09+.08*R.random(),16),r*math.cos(a),(i*P/120)+P*q,r*math.sin(a)))
    sp={0:1,1:0,2:1}[kind]
    def fr(n):
        k=n/N
        for o,x,y,z,e in cells:
            o.location=(x+(.12*math.sin(TAU*k+e[0])),(y-k*P*sp)%(4*P)-3.2+(.3*math.sin(TAU*k+e[1]) if not sp else 0),z);o.rotation_euler=(e[0]+.5*math.sin(TAU*k+e[2]),e[1]+.5*math.cos(TAU*k+e[0]),e[2])
        for i,(o,x,y,z) in enumerate(sa):o.location=(x,y,z+.06*math.sin(TAU*k+i));o.rotation_euler=(.5+.3*math.sin(TAU*k+i),i,.4+.25*math.cos(TAU*k+i))
        for d in dr:
            if kind==1:
                o,q,a,p,ph=d;u=(k+ph)%1;r=.42+2.1*(1-u)**1.6;o.location=(q[1]+r*math.sin(p)*math.cos(a),q[2]+r*math.sin(p)*math.sin(a),q[3]+r*math.cos(p));o.scale=(min(1,u*6,(1-u)*5+.02),)*3
            else:o,x,y,z=d;o.location=(x,(y-k*P)%(2*P)-2.5,z)
    handler(fr);shot((.2,-4.4,.3),(0,6,-.1),24,2.8,.06,5);area((0,-3.6,2),(0,7,0),2,170,(1,.88,.8));area((0,17,0),(0,0,0),4,800,(1,.5,.35));area((0,6,2.8),(0,6,-2),1.5,60,(1,.8,.7))
def osmo():vessel(1)
def fuller():vessel(2)
def brainshot():
    st((.012,.035,.075),1,40,3);m=mat('br',(.72,.42,.36),.35,sss=.25,scale=.08,coat=.45,bump=.12,bscale=14,col2=(.8,.52,.45),cscale=3);m2=mat('cb',(.62,.33,.28),.4,coat=.3);group(brain(m,m2),rot=(0,0,math.pi/2+.35),sc=1.25);studio(.9);shot((0,-7,1.6),(0,0,-.12),45)
def hose(k=0):
    st((.5,.68,.85),.9,30,4,5);floor(mat('gr',(.05,.16,.025),.8,bump=1,bscale=14,col2=(.1,.26,.04),cscale=5),-1.7);h=mat('hose',(.02,.28,.1),.3,coat=.6);br=mat('brass',(.75,.5,.16),.2,metal=1);wt=mat('jet',(.75,.9,1),.05,trans=.75,ior=1.33,coat=.5,bump=.4,bscale=4)
    r=.23+.05*k;tube([(-3.6,.3,.9),(-2.4,.2,1.1),(-1.4,0,-.6),(-.5,-.2,-.9),(.2,0,.5),(.75,0,.75)],r,h);tube([(.7,0,.74),(1.0,0,.8)],.32,br)
    if k:
        tube([(1,0,.8),(2,0,.98),(3.6,.2,1.15)],lambda t:.17+.12*t,wt)
        for i in range(150):x=1.3+2.4*R.random();o=ball(wt,.02+.05*R.random(),10);o.location=(x,(R.random()-.5)*.35*x,.85+.1*x+(R.random()-.5)*.36*x)
    else:
        tube([(1,0,.8),(1.3,0,.78),(1.55,0,.3),(1.68,0,-.6),(1.72,0,-1.7)],lambda t:.09-.03*t,wt)
        for i in range(24):o=ball(wt,.02+.04*R.random(),10);o.location=(1.72+(R.random()-.5)*.7,(R.random()-.5)*.6,-1.65+.35*R.random())
    area((-3,-5,7),(0,0,0),3,900,(1,.96,.88));area((5,4,5),(0,0,0),3,600);shot((0,-8,1.6),(.5,0,.05),36,2.4)
def hose2():hose(1)
def heartshot():
    st((.03,.008,.014),1);g=group(heart(),rot=(0,0,.15),sc=1.02);studio(.85,rim=(1,.5,.45))
    def fr(n):
        k=(n%12)/12;b=math.exp(-((k-.2)/.09)**2)+.45*math.exp(-((k-.48)/.08)**2);g.scale=(1.02*(1-.075*b),1.02*(1-.075*b),1.02*(1-.04*b));g.rotation_euler=(0,.03*b,.15+.12*math.sin(TAU*n/N))
    handler(fr);shot((0,-8,.9),(.05,0,.42),52)
def artery():
    st((.025,.012,.02),1);cols=[mat('adv',(.75,.42,.32),.45,coat=.2,bump=.4,bscale=8),mat('med',(.6,.12,.09),.4,coat=.3,bump=.35,bscale=11),mat('int',(.85,.5,.36),.3,coat=.5,bump=.25,bscale=6),mat('lum',(.35,.02,.02),.35,coat=.4)];S=96;L=10
    def coords(k):
        v=[];rs=[]
        for j in range(S):
            a=TAU*j/S;o=2.0+.04*math.sin(3*a+1);i=lerp(1.42,.62,k)+k*.2*noise.noise(Vector((math.cos(a)*1.4,math.sin(a)*1.4,3)));rs.append((o,o-.24,i+lerp(.1,.42,k),i))
        for ri in range(4):
            for j in range(S):a=TAU*j/S;v.append((rs[j][ri]*math.cos(a),-.02*ri,rs[j][ri]*math.sin(a)))
        for ri in(0,3):
            for y in(3,L):
                for j in range(S):a=TAU*j/S;v.append((rs[j][ri]*math.cos(a),y,rs[j][ri]*math.sin(a)))
        return v
    lerp=lambda a,b,x:a+(b-a)*x;f=[];mi=[]
    for r in range(3):
        for j in range(S):f.append((r*S+j,r*S+(j+1)%S,(r+1)*S+(j+1)%S,(r+1)*S+j));mi.append(r)
    for a,b,m in((0,4,0),(4,5,0),(3,6,3),(6,7,3)):
        for j in range(S):q=(a*S+j,a*S+(j+1)%S,b*S+(j+1)%S,b*S+j);f.append(q if m else q[::-1]);mi.append(m)
    ob=mesh('art',coords(0),f)
    for m in cols:ob.data.materials.append(m)
    ob.data.polygons.foreach_set('material_index',mi);red=mat('red',(.42,.008,.008),.3,coat=.3,emit=.05);b=rbc(red,.3);b.location=(0,-60,0);cs=[]
    for i in range(56):cs.append((inst(b),math.sqrt(R.random()),R.random()*TAU,i*8/56,(i*1.1,i*2.3,i*.7)))
    def fr(n):
        k=n/(N-1);k=k*k*(3-2*k);co=[c for p in coords(k) for c in p];ob.data.vertices.foreach_set('co',co);ob.data.update();r=lerp(1.05,.36,k)
        for o,q,a,y,e in cs:o.location=(r*q*math.cos(a),(y-n*8/N)%8-1.2,r*q*math.sin(a));o.rotation_euler=(e[0]+n*.05,e[1],e[2]);o.scale=(lerp(1,.72,k),)*3
    handler(fr);studio(.7,rim=(1,.7,.6));group([],);shot((2.6,-7.4,1.5),(0,.6,0),39)
def xray():
    m=D.materials.new('xr');m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();o=nt.nodes.new('ShaderNodeOutputMaterial');mx=nt.nodes.new('ShaderNodeMixShader');t=nt.nodes.new('ShaderNodeBsdfTransparent');e=nt.nodes.new('ShaderNodeEmission');l=nt.nodes.new('ShaderNodeLayerWeight');p=nt.nodes.new('ShaderNodeMath');p.operation='POWER';p.inputs[1].default_value=2.2;l.inputs[0].default_value=.5;e.inputs[0].default_value=(.16,.5,.95,1);e.inputs[1].default_value=1.1
    for a,b in((l.outputs['Facing'],p.inputs[0]),(p.outputs[0],mx.inputs[0]),(t.outputs[0],mx.inputs[1]),(e.outputs[0],mx.inputs[2]),(mx.outputs[0],o.inputs[0])):nt.links.new(a,b)
    return m
def body(only=None):
    st((.008,.02,.045),1,40,2);C.scene.cycles.transparent_max_bounces=12;m=xray();ps=[((0,0,3.35),(.5,.56,.68)),((0,0,2.65),(.25,.26,.5)),((0,.02,1.55),(1.02,.52,.85)),((0,0,.55),(.93,.5,1.15)),((0,0,-.2),(.93,.52,.95)),((-.98,0,1.85),(.42,.38,.42)),((.98,0,1.85),(.42,.38,.42)),((-1.25,0,.95),(.27,.28,.95)),((1.25,0,.95),(.27,.28,.95)),((-1.38,-.08,-.5),(.21,.22,.85)),((1.38,-.08,-.5),(.21,.22,.85))]
    import bmesh
    bm=bmesh.new()
    for c,r in ps:
        g=bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=24,radius=1)['verts']
        for v in g:v.co=Vector((c[0]+v.co.x*r[0],c[1]+v.co.y*r[1],c[2]+v.co.z*r[2]))
    me=D.meshes.new('b');bm.to_mesh(me);ob=D.objects.new('b',me);C.collection.objects.link(ob);me.materials.append(m);x=ob.modifiers.new('r','REMESH');x.mode='VOXEL';x.voxel_size=.05;x.use_smooth_shade=True;x=ob.modifiers.new('s','SMOOTH');x.iterations=22;x.factor=.6
    k=lambda c,e:mat('org',c,.35,coat=.4,emit=e)
    if only!='kid':
        q=k((.9,.42,.4),.5);group(brain(q,q),(0,0,3.45),(0,0,.5),.42);group(heart(),(.12,-.05,1.45),(0,0,.1),.36)
    q=k((.75,.1,.07),.55 if only!='kid' else .9)
    for s in(-1,1):group(kidney(q,flip=-s,sc=1),(s*.42,.1,.55),(0,-s*.12,0),.36)
    a=k((.65,.03,.03),.4);v=k((.08,.14,.6),.4);tube([(.06,.1,1.4),(.07,.12,.6),(.05,.1,-.4)],.055,a);tube([(-.07,.1,1.4),(-.07,.12,.6),(-.06,.1,-.4)],.065,v)
    area((-4,-5,5),(0,0,1),3,300);area((4,-3,3),(0,0,1),3,200,(.6,.8,1))
    if only=='kid':shot((0,-7,1.0),(0,0,.62),54)
    else:shot((0,-12,1.6),(0,0,1.45),50,up=.05)
def bodykid():body('kid')
def kidneys():
    st((.012,.03,.06),1,40,3)
    for s in(-1,1):group(kidney(kmat(),flip=-s,seed=s),(s*.98,0,.2),(0,-s*.16,-s*.2),1.02)
    a=mat('a',(.55,.02,.02),**WET);v=mat('v',(.05,.09,.38),**WET);tube([(.12,.05,3),(.13,.05,0),(.13,.05,-3)],.13,a);tube([(-.14,.06,3),(-.13,.06,0),(-.13,.06,-3)],.15,v);studio(.9);shot((0,-8,.7),(0,0,0),40)
def tangle():
    rr=random.Random(11);p=[]
    for i in range(150):
        z=1-2*((i*.618)%1);a=i*1.35+rr.random()*.9;q=math.sqrt(1-z*z);r=.78+.26*rr.random();p.append((r*q*math.cos(a),r*q*math.sin(a),r*z))
    return p
def glom(bad=False):
    st((.03,.012,.016),1);t=mat('cap',(.55,.03,.025),.28,coat=.6,bump=.12,bscale=8);o=tube(tangle(),.092,t);bk=mat('bow',(.8,.5,.36),.4,coat=.3,bump=.3,bscale=6,col2=(.72,.36,.27),cscale=2)
    v=[];f=[];A=72;B=26;top=1.72
    for i in range(B+1):
        for j in range(A):p=math.pi*(.0+i/B*.6);a=TAU*j/A;r=1.5+.03*math.sin(5*a);v.append((r*math.sin(p)*math.cos(a),r*math.cos(p),r*math.sin(p)*math.sin(a)))
    for i in range(B):
        for j in range(A):f.append((i*A+j,(i+1)*A+j,(i+1)*A+(j+1)%A,i*A+(j+1)%A))
    b=mesh('bow',v,f,bk);x=b.modifiers.new('s','SOLIDIFY');x.thickness=.12;x.offset=1
    a=mat('a',(.6,.03,.025),**WET);tube([(-.2,0,.75),(-.45,-.1,1.35),(-1.0,0,1.9),(-2.4,.2,2.4)],.24,a);tube([(.2,0,.75),(.5,-.1,1.35),(1.05,0,1.85),(2.4,.2,2.2)],.18,a);tube([(.1,.1,-1.35),(.2,.1,-1.8),(.1,.2,-2.4),(.5,.3,-3.6)],.34,bk)
    w=water();s=salt();dr=[]
    for i in range(64):q=ball(w,.055,16) if i%4 else cube(s,.1,.12);z=1-2*R.random();a=R.random()*TAU;r=math.sqrt(1-z*z);dr.append((q,Vector((r*math.cos(a),-abs(r*math.sin(a))*.6,z)),R.random()))
    I=next(n for n in t.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
    def fr(n):
        k=n/N;q=n/(N-1);q=q*q*(3-2*q) if bad else 0
        for c in(o,):c.scale=((1+.022*math.sin(TAU*k*2)*(1-q))*(1-.24*q),)*3
        I['Base Color'].default_value=(.55-.17*q,.03+.24*q,.025+.17*q,1);I['Roughness'].default_value=.28+.35*q;I['Coat Weight'].default_value=.6-.55*q
        for d,p,h in dr:
            u=(k+h)%1;x=p*(1.02+.32*min(1,u*1.7));
            if u>.45:e=(u-.45)/.55;x=x.lerp(Vector((.12,-.15,-1.75)),e*e)
            d.location=x;d.scale=(max(.001,min(1,u*8,(1-u)*8)*(1-min(1,q*1.6))),)*3
    handler(fr);studio(.8,rim=(1,.75,.65));shot((0,-9,.5),(0,0,0),58)
def glombad():glom(True)
def tubule():
    st((.03,.014,.02),1);tm=mat('tub',(.9,.62,.32),.25,coat=.5,alpha=.42);a=mat('a',(.55,.025,.02),**WET)
    P=[(-1.3,0,2.9),(-1.25,0,1.6),(-1.2,0,.2),(-1.0,0,-1.1),(-.35,0,-1.65),(.3,0,-1.1),(.45,0,.2),(.5,0,1.4),(1.0,0,2.0),(1.5,0,1.3),(1.55,0,0),(1.6,0,-1.6),(1.6,0,-3.4)]
    def bz(t):
        x=t*(len(P)-1);i=min(int(x),len(P)-2);u=x-i;g=lambda j:Vector(P[max(0,min(len(P)-1,j))]);p0,p1,p2,p3=g(i-1),g(i),g(i+1),g(i+2);return .5*((2*p1)+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u**3)
    pt=[bz(i/60) for i in range(61)];tube(pt,.3,tm);hx=[]
    for i in range(150):t=i/149*.93+.02;c=bz(t);d=(bz(min(1,t+.01))-bz(t-.01)).normalized();n=d.cross(Vector((0,1,0))).normalized();b=d.cross(n);q=t*TAU*7;hx.append(c+n*.52*math.cos(q)+b*.52*math.sin(q))
    tube(hx,.1,a);w=water();s=salt();u=mat('uri',(.95,.68,.08),.15,coat=1,emit=.2);B=[]
    for i in range(132):
        k=i/132;leave=.08+.8*((i*.618)%1) if i%11 else 2;B.append((ball(w if i%11 else u,.085 if i%11 else .1,16) if i%12!=5 else cube(s,.14,.12),k,leave,i*2.4))
    def fr(n):
        for o,k,l,e in B:
            t=(k+n/N/6*1)%1 if False else (k+n/N*(12/132)*1)%1
            j=t-l;c=bz(t);off=Vector((math.cos(e),math.sin(e),math.sin(e*2)))*.12
            if j>0:q=min(1,j/.05);d=Vector((math.cos(e),math.sin(e)-.4,.3*math.sin(e*3))).normalized();c=bz(l)+(c-bz(l))*.3+d*.6*q;o.scale=(max(.001,1-q),)*3
            else:o.scale=(1,)*3
            o.location=c+off
    handler(fr);studio(.8,rim=(1,.8,.6));shot((0,-10,.4),(.15,0,.1),52)
def tanks():
    st((.55,.66,.74),.8,40,4,8);m=mat('pl',(.35,.68,.95),.08,trans=.9,ior=1.2,coat=.4);wt=mat('wa',(.2,.55,.9),.05,trans=.75,ior=1.25);cp=mat('cp',(.02,.12,.5),.35,coat=.4);floor(mat('fl',(.62,.68,.72),.25,coat=.4),0)
    p=[(0,.02),(.62,.02),(.7,.1)]
    for i in range(4):z=.25+i*.36;p+=[(.7,z),(.66,z+.05),(.66,z+.1),(.7,z+.15)]
    p+=[(.7,1.75),(.6,2.0),(.22,2.15),(.2,2.35)];k=[lathe([(r*.94,z+.02) for r,z in p if z<1.8]+[(0,1.8)],wt,40),lathe(p,m,40),lathe([(0,2.5),(.25,2.5),(.27,2.46),(.27,2.24),(.2,2.24)],cp,32)]
    for o in k:o.location=(0,0,-50)
    sh=mat('sh',(.75,.78,.8),.3,metal=.6)
    for r in range(3):
        for i in range(3):
            for o in k:n=inst(o);n.location=((i-1)*1.62,0,r*2.85+.03)
        if r:q=cube(sh,1,.02);q.location=(0,0,r*2.85-.04);q.scale=(5.2,1.7,.1)
    area((-4,-6,9),(0,0,3.5),4,900);area((4,4,8),(0,0,3.5),4,900,(.85,.94,1));area((0,3,4),(0,0,4),5,250);shot((0,-17,4.6),(0,0,4.05),42,up=.125)
def decline():
    st((.012,.03,.06),1,40,3)
    for x,z,sc,r,c,c2 in((-1.05,1.35,.98,0,KID,(.55,.13,.08)),(1.05,.55,.82,.07,(.42,.17,.11),(.58,.3,.2)),(-.75,-1.05,.6,.17,(.36,.24,.17),(.5,.38,.28))):group(kidney(kmat(c,c2,.25+r*3),rough=r,pipes=False,seed=x),(x,0,z),(0,.12,.3),sc)
    studio(.9);shot((0,-9.5,.7),(0,0,.1),46,up=.055)
def people():
    st((.03,.06,.1),1,30,2);floor(mat('fl',(.035,.075,.12),.3,coat=.4));w=mat('w',(.75,.8,.86),.35,coat=.3);r=mat('r',(.85,.04,.03),.3,coat=.4,emit=.35);q=random.Random(4);hit=set(q.sample(range(100),17))
    pr=[(0,0),(.26,0),(.3,.05),(.27,.5),(.33,.85),(.3,1.0),(.1,1.08),(0,1.08)];ba=[(lathe(pr,m,24),ball(m,.23,24)) for m in(w,r)]
    for a,b in ba:a.location=b.location=(0,0,-50)
    for i in range(100):
        a,b=ba[i in hit];x,y=(i%10-4.5)*.78,(i//10-4.5)*1.0;n=inst(a);n.location=(x,y,0);n=inst(b);n.location=(x,y,1.3)
    studio(1.6);shot((0,-13,13.5),(0,.1,0),42,up=.12)
def tests():
    st((.35,.42,.48),.7,40,4,6);floor(mat('fl',(.7,.75,.78),.2,coat=.5));g=mat('g',(.97,.99,1),.02,trans=1,ior=1.3);bl=mat('bl',(.25,.004,.004),.12,coat=1);ur=mat('ur',(1,.74,.12),.05,trans=.3,ior=1.33,coat=.6,emit=.12)
    def tb(x,c):group([lathe([(0,.0),(.18,.04),(.27,.2),(.28,2.4)],g),lathe([(0,.05),(.16,.08),(.24,.22),(.245,1.5),(0,1.5)],bl),lathe([(0,2.85),(.3,2.85),(.34,2.8),(.34,2.3),(.28,2.3)],c)],(x,.3,.12))
    tb(-1.5,mat('p',(.3,.04,.45),.35,coat=.4));tb(-.72,mat('y',(.75,.5,.05),.35,coat=.4));rk=cube(mat('rk',(.85,.87,.9),.35,coat=.3),1,.06);rk.scale=(2.1,.95,.8);rk.location=(-1.1,.3,.35)
    c=[lathe([(0,.05),(.72,.05),(.76,.1),(.9,1.6),(.94,1.62)],g,64),lathe([(0,.08),(.7,.08),(.72,.12),(.83,1.1),(0,1.1)],ur,64)];group(c,(1.15,0,0));sp=cube(mat('st',(.92,.92,.9),.5),1,.02);sp.scale=(.16,2.0,.03);sp.location=(.2,-1.45,.03);sp.rotation_euler=(0,0,-1.0)
    for i,cc in enumerate(((.85,.75,.1),(.2,.55,.3),(.85,.35,.3),(.3,.45,.75))):o=cube(mat('c%d'%i,cc,.6),.17,.02);o.scale=(.9,.9,.1);a=-1.0;d=-.75+i*.3;o.location=(.2-math.sin(a)*d,-1.45+math.cos(a)*d,.055);o.rotation_euler=(0,0,a)
    area((-4,-4,6),(0,0,1),3,500);area((4,4,5),(0,0,1),3,600,(.8,.92,1));shot((0,-8,3.2),(.02,0,1.0),37,4)
def bpm():
    st((.32,.38,.44),.7,40,3);floor(mat('fl',(.6,.52,.44),.35,coat=.3,col2=(.68,.6,.52),cscale=1));bo=cube(mat('bo',(.88,.9,.92),.3,coat=.4),1,.1);bo.scale=(2.6,2.5,.55);T=group([bo],(-.25,-.35,.42),(.42,0,0))
    sc=cube(mat('sc',(.03,.05,.06),.12,coat=1),1,.04);sc.scale=(1.7,1.75,.06);sc.location=(-.3,.17,.28);sc.parent=T;bt=lathe([(0,.08),(.25,.08),(.29,.04),(.29,0)],mat('bt',(.03,.2,.65),.3,coat=.6));bt.location=(.92,-.35,.27);bt.parent=T
    em=mat('em',(.55,.95,1),.5,emit=2.2)
    for s,x,y,z in(('142',.42,.42,.78),('91',.42,-.2,.7),('SYS',-1.05,.62,.17),('DIA',-1.05,0,.17)):
        c=D.curves.new('t','FONT');c.body=s;c.size=z;c.align_x='RIGHT' if len(s)<4 and s.isdigit() else 'LEFT';o=D.objects.new('t',c);C.collection.objects.link(o);c.materials.append(em);o.location=(x,y-.12,.32);o.parent=T
    cu=mat('cu',(.02,.06,.17),.75,bump=.5,bscale=30);q=lathe([(.62,0),(.72,0),(.78,.06),(.78,1.5),(.72,1.56),(.62,1.56),(.62,0)],cu,64);q.location=(1.15,1.9,.8);q.rotation_euler=(0,-1.35,.5);tube([(.6,1.3,.35),(1.6,.6,.12),(2,-.2,.1),(1.5,-.9,.14),(.95,-.5,.4)],.05,mat('tb',(.05,.05,.06),.4,coat=.4))
    area((-4,-3,6),(0,0,.5),3,480,(1,.95,.88));area((4,4,5),(0,0,.5),3,480,(.8,.9,1));shot((0,-7.4,6),(0,.25,.5),50,5)
def plaster(k,at,w,h,rot,m,pad):
    # A sticking plaster laid on the front of the kidney: every point is dropped onto the surface.
    C.view_layer.update();dg=C.evaluated_depsgraph_get();e=k.evaluated_get(dg);inv=k.matrix_world.inverted()
    def strip(w,h,off,mt,nx=40,ny=14):
        v=[];f=[]
        for j in range(ny+1):
            for i in range(nx+1):
                a=(i/nx*2-1);b=(j/ny*2-1);q=max(0,(abs(a)*w-(w-h))/h);b*=math.sqrt(max(.02,1-q*q)) if q else 1
                x=a*w;y=b*h;X=at[0]+x*math.cos(rot)-y*math.sin(rot);Z=at[1]+x*math.sin(rot)+y*math.cos(rot)
                ok,l,n,_=e.ray_cast(inv@Vector((X,-6,Z)),inv.to_3x3()@Vector((0,1,0)));P=k.matrix_world@l if ok else Vector((X,0,Z));v.append((P.x,P.y-off,P.z))
        for j in range(ny):
            for i in range(nx):c=j*(nx+1)+i;f.append((c,c+1,c+nx+2,c+nx+1))
        o=mesh('plaster',v,f,mt);x=o.modifiers.new('t','SOLIDIFY');x.thickness=.025;x.offset=1
    strip(w,h,.03,m);strip(w*.32,h*.8,.055,pad)
def tired(cov=False,wide=False):
    st((.03,.05,.075) if cov else (.012,.03,.06),1,40,3);m=kmat((.42,.13,.09),(.56,.24,.16),.45);ks=kidney(m,rough=.035,pipes=True,flip=-1,seed=3);group(ks,(0,0,0),(0,-.16,-.2),1.25)
    if cov:
        b=mat('band',(.8,.55,.36),.6,bump=.25,bscale=60);d=mat('pad',(.93,.86,.74),.75,bump=.3,bscale=70)
        plaster(ks[0],(-.1,.42),.62,.17,.6,b,d);plaster(ks[0],(-.1,.42),.62,.17,-.6,b,d)
        area((-3,-4,5),(0,0,0),2,650,(1,.83,.6));area((4,2,2),(0,0,0),3,600,(.3,.75,.85))
        if wide:cam((1.6,-7.6,.4),(1.6,0,0),50)
        else:shot((0,-7.4,.5),(0,0,-.1),50,up=0)
    else:studio(.75);shot((0,-7.6,.6),(0,0,0),50)
def banda():tired(True)
def bandawide():tired(True,True)
def alone():
    st((.012,.03,.06),1,40,3);group(kidney(kmat(),flip=-1,seed=1),(0,0,0),(0,-.16,-.2),1.25);studio(.95);shot((0,-7.6,.6),(0,0,0),50)
def empty():
    soup(False)
    for o in list(D.objects):
        n=o.data.materials[0].name if o.type=='MESH' and o.data.materials and o.data.materials[0] else ''
        if n.startswith('broth'):o.scale=(.4,.4,1);o.location=(0,0,-1.09)
        elif n.startswith('oil'):
            o.location=(o.location.x*.3,o.location.y*.3,.476)
    g=mat('green',(.1,.36,.03),.35,coat=.4)
    for x,y,z in((1.2,.3,.6),(-.9,.7,.56),(1.7,-.35,.86),(-.3,-.5,.5),(.2,.6,.5)):o=lathe([(.045,0),(.075,0),(.075,.06),(.045,.06),(.045,0)],g,14);o.location=(x,y,z)
if __name__=='__main__':
    import time
    mode=sys.argv[1]
    for n in sys.argv[2:]:
        R.seed(7);t=time.time()
        try:
            {'brain':brainshot,'heart':heartshot}.get(n,globals().get(n))();s=C.scene;os.makedirs('out',exist_ok=True)
            if mode=='test':
                s.render.resolution_x=270;s.render.resolution_y=480;s.cycles.samples=6;s.render.image_settings.file_format='JPEG'
                for f in((0,40) if n in('artery','glombad') else (10,)):
                    s.frame_set(f);s.render.filepath=os.getcwd()+f'/out/t_{n}_{f}.jpg';bpy.ops.render.render(write_still=True)
            elif mode=='still':s.render.resolution_x,s.render.resolution_y=(1920,1080) if n.endswith('wide') else (1080,1920);s.cycles.samples=24;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=95;s.frame_set(0);s.render.filepath=os.getcwd()+f'/out/{n}.jpg';bpy.ops.render.render(write_still=True)
            else:render(n)
            print('T',n,round(time.time()-t,1),flush=True)
        except Exception as e:
            import traceback;print('BAD',n,repr(e),traceback.extract_tb(e.__traceback__)[-1].lineno,flush=True)
