from kit import *
def carbody(c='blue',roof=None,taxi=False):
    """A small sedan in real proportions (length 2.2, height .84), heading +x."""
    p=mat(c,.2,.05,1);k=mat('dark',.5);W=.475
    b=loft([(-1.10,.27,.47,.36,3.6),(-1.075,.19,.545,.42,4.4),(-.96,.145,.60,.452,5),(-.6,.125,.625,.47,5.4),(0,.12,.615,.475,5.6),(.42,.12,.60,.472,5.4),(.72,.13,.565,.462,5),(.94,.15,.505,.435,4.6),(1.06,.19,.44,.385,4),(1.105,.24,.37,.31,3.4)],p,64,2)
    for x in(-.66,.68):
        t=cyl(.222,1.2,(x,0,.2),k,(90,0,0),0);cut(b,t);cyl(.215,.70,(x,0,.21),mat('dark',.9,0,0),(90,0,0),0)
        for y in(-1,1):
            wheel(.196,.14,(x,y*.385,.196))
            tube([(x+.226*math.cos(math.radians(a)),y*.462,.2+.226*math.sin(math.radians(a))) for a in range(-14,195,10)],.013,p)
    G=[(-1.0,.50,.60,.33,3),(-.86,.50,.68,.385,3.2),(-.62,.50,.79,.385,3.4),(-.22,.50,.838,.382,3.6),(.08,.50,.818,.382,3.5),(.32,.50,.735,.392,3.3),(.56,.50,.64,.398,3.1),(.74,.50,.58,.36,3)]
    loft(G,glass(),56,2);r=mat(roof,.2,.05,1) if roof else p
    loft([(-.70,.735,.752,.24,3),(-.60,.735,.806,.315,3.2),(-.22,.76,.858,.335,3.4),(.06,.745,.838,.325,3.3),(.17,.75,.80,.25,3)],r,44,2)
    for y in(-1,1):
        tube([(x,y*w*.80,(lo+hi)/2+(hi-lo)*.435) for x,lo,hi,w,e in G[1:-1]],.019,r)
        tube([(-.20,y*.396,.60),(-.21,y*.335,.80)],.019,k)
        tube([(-.90,y*.425,.598),(-.4,y*.432,.612),(.2,y*.434,.606),(.60,y*.425,.588)],.009,steel())
        for x in(-.19,.36):tube([(x,y*(W-.004),.20),(x+.005,y*(W+.002),.40),(x-.01,y*(W-.026),.575)],.0045,k)
        tube([(-.40,y*(W+.001),.20),(.40,y*(W+.001),.20)],.016,k)
        tube([(-.98,y*.452,.47),(-.4,y*(W+.002),.485),(.4,y*(W+.001),.475),(.88,y*.446,.43)],.007,p)
        for x in(-.32,.22):box((.11,.018,.02),(x,y*(W+.004),.515),steel(),.008)
        box((.09,.075,.06),(.43,y*.475,.645),r,.027);box((.05,.05,.02),(.44,y*.43,.61),k,.008)
        ball(.1,(.985,y*.325,.425),mat('#eef6ff',.04,0,1,.25),(.95,.92,.30),(0,14,y*-38));ball(.03,(1.035,y*.29,.425),mat('white',.1,0,1,1.2),(.7,1,.8))
        ball(.1,(-1.045,y*.33,.47),mat('red',.15,0,1,.25),(.45,.95,.38),(0,0,y*32));ball(.032,(1.075,y*.27,.235),mat('white',.1,0,1,.5),(.5,1,1))
    box((.035,.34,.05),(1.098,0,.375),k,.02);box((.012,.30,.008),(1.118,0,.378),steel(),.003);box((.03,.44,.06),(1.092,0,.235),k,.022)
    box((.014,.19,.05),(1.112,0,.295),'white',.006);box((.014,.19,.05),(-1.098,0,.35),'white',.006)
    if taxi:box((.13,.26,.085),(-.2,0,.895),mat('yellow',.3,0,.5,.25),.025)
def car():carbody('blue')
def taxi():carbody('dark','yellow',True)
def shieldart():pass
def house():
    w=mat('white',.5,0,.1);box((1.3,1,.78),(0,0,.45),w,.02);box((1.5,1.2,.08),(0,0,.04),mat('#c9d5e6',.6),.02)
    pts=[(-.5,.0),(.5,0),(0,.46)];plate(pts,1.28,(0,0,.83),w,.004,(90,0,90))
    for s in(-1,1):
        a=43;box((1.52,.80,.075),(0,s*.31,1.05),mat('blue',.4,0,.4),.02,(-s*a,0,0))
        for k in range(5):box((1.53,.018,.02),(0,s*(.10+.105*k),1.292-.098*k),mat('navy',.5),.004,(-s*a,0,0))
    box((.18,.18,.42),(-.35,.18,1.33),mat('#d9805a',.6,0,0),.01);box((.23,.23,.05),(-.35,.18,1.55),'white',.01)
    box((.26,.05,.5),(.12,-.51,.33),mat('gold',.4),.015);ball(.018,(.2,-.545,.33),steel())
    box((.42,.3,.05),(.12,-.62,.1),mat('#c9d5e6',.6),.01);box((.42,.34,.04),(.12,-.64,.68),mat('navy',.4),.01)
    def win(x,y,z,rot,wd=.26):
        b=now();box((wd,.04,.28),(0,0,0),'white',.01);box((wd-.05,.045,.23),(0,-.004,0),mat('#7fb4ee',.1,0,1),.006);box((.015,.05,.24),(0,-.006,0),'white',.003);box((wd-.04,.05,.015),(0,-.006,0),'white',.003);group(b,(x,y,z),(0,0,rot))
    win(-.36,-.505,.5,0,.36);win(.46,-.505,.5,0,.2)
    for y in(-.24,.24):win(.655,y,.5,90)
    cyl(.09,.03,(.65,0,.99),mat('#7fb4ee',.1,0,1),(0,90,0),.005)
    for x,y,r in((-.62,-.55,.12),(-.45,-.6,.09),(.62,-.56,.11)):ball(r,(x,y,r*.8+.04),mat('green',.7,0,0),(1,1,.9))
def umbrella(c1='blue',c2='#4d8bea',tilt=18,shaft=True):
    b=now();n=8;R=.95;H=.52;seg=14
    for g in range(n):
        v=[];f=[];m=10
        for i in range(seg+1):
            t=i/seg;rr=R*math.sin(t*math.pi/2*.97)/math.sin(math.pi/2*.97);z=H*math.cos(t*math.pi/2*.97)
            for j in range(m+1):
                u=j/m;a=2*math.pi*(g+u)/n;sag=math.sin(u*math.pi);r=rr*(math.cos(math.pi/n)/math.cos((u-.5)*2*math.pi/n)*(1-.02*sag*t));zz=z-.035*sag*t+.075*sag*t**6
                v.append((r*math.cos(a),r*math.sin(a),zz))
        for i in range(seg):
            for j in range(m):q=i*(m+1)+j;f.append((q,q+1,q+m+2,q+m+1))
        me=bpy.data.meshes.new('u');me.from_pydata(v,[],f);o=link(me,mat(c1 if g%2 else c2,.42,0,.3));s=o.modifiers.new('s','SOLIDIFY');s.thickness=.014
        a=2*math.pi*g/n;tube([((R*math.sin(t*math.pi/2*.97))*math.cos(a)*.985,(R*math.sin(t*math.pi/2*.97))*math.sin(a)*.985,H*math.cos(t*math.pi/2*.97)-.02) for t in(0,.25,.5,.75,1)],.008,steel());ball(.022,(R*math.cos(a),R*math.sin(a),.02),gold())
    cyl(.02,.12,(0,0,H+.05),gold(),r2=.008)
    if shaft:
        cyl(.022,1.25,(0,0,-.1),steel());tube([(0,0,-.6),(0,0,-.82),(.05,0,-.95),(.15,0,-.97),(.22,0,-.88),(.22,0,-.82)],.042,gold())
    return group(b,(0,0,1),(0,tilt,0))
def life():umbrella()
def puff(pts,depth,m,loc,rot=(0,0,0),n=16,cz=0):
    v=[];f=[];N=len(pts)
    for i in range(1,2*n):
        a=-math.pi/2+math.pi*i/(2*n);k=math.cos(a)**.62
        for x,z in pts:v.append((x*k,depth/2*math.sin(a),cz+(z-cz)*k))
    for i in range(2*n-2):
        for k in range(N):a=i*N+k;b=i*N+(k+1)%N;f.append((a,b,b+N,a+N))
    v+=[(0,-depth/2,cz),(0,depth/2,cz)];q=len(v)
    for k in range(N):f.append(((k+1)%N,k,q-2));f.append(((2*n-2)*N+k,(2*n-2)*N+(k+1)%N,q-1))
    me=bpy.data.meshes.new('h');me.from_pydata(v,[],f);import bmesh;bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();return link(me,m,loc,rot)
def ecg(z,y,w=.62,r=.034,m=None):tube([(-w,y,z),(-w*.42,y,z),(-w*.26,y,z+.2),(-w*.03,y,z-.24),(w*.2,y,z+.3),(w*.36,y,z),(w,y,z)],r,m or mat('white',.3,0,.5,.12),False)
def heartart():
    puff(heart(.66,120),.5,mat('red',.2,0,.9),(0,0,.68));ecg(.66,-.285,.58)
def coin(loc,r=.24,h=.06,rot=(0,0,0)):
    b=now();cyl(r,h,(0,0,0),gold(),b=.012);ring(r*.86,.012,(0,0,h/2),gold());g=group(b,loc,rot);return g
def stack(x,y,n):
    import random;R=random.Random(x*9+y)
    for k in range(n):coin((x+R.uniform(-.012,.012),y+R.uniform(-.012,.012),.032+k*.066))
def rupee(loc,s,rot=(0,0,0),m=None):
    b=now();m=m or mat('#c97f10',.4);r=.075
    for z in(.5,.24):tube([(-.32,0,z),(.32,0,z)],r*.8,m,False)
    tube([(-.3,0,.5),(-.05,0,.5),(.14,0,.38),(.14,0,.16),(-.05,0,.0),(-.28,0,.0),(.2,0,-.55)],r*.8,m,False);return group(b,loc,rot,s)
def arrow(pts,m,w=.07):
    tube(pts,w,m,False);a,b=V(pts[-2]),V(pts[-1]);d=(b-a).normalized();n=V((-d.z,0,d.x));p=b+d*.2
    q=[(b+n*.17-d*.03),(p),(b-n*.17-d*.03)];plate([(v.x,v.z) for v in q],.14,(0,b.y,0),m,.03)
def savings():
    stack(-.42,.05,5);stack(.12,.12,9);stack(-.12,-.38,3);coin((.55,-.42,.26),.26,.06,(72,0,20));rupee((.565,-.452,.27),.24,(-18,0,20))
    arrow([(.42,.1,.05),(.62,.1,.55),(.72,.1,.42),(.94,.1,.98)],mat('green',.3,0,.5),.055)
def truck():
    box((2.1,.62,.1),(-.05,0,.3),mat('dark',.6),.02);box((1.42,.8,.92),(-.38,0,.84),mat('white',.4,0,.3),.03)
    for y in(-1,1):box((1.36,.01,.16),(-.38,y*.402,.62),mat('blue',.4),.004);box((1.36,.01,.05),(-.38,y*.402,.76),mat('gold',.4),.004)
    for z in(.4,1.29):box((1.45,.83,.05),(-.38,0,z),mat('#c3cede',.4,.3),.012)
    c=mat('blue',.24,.05,1);loft([(.40,.28,1.02,.38,6),(.55,.27,1.12,.39,6),(.82,.27,1.10,.385,5),(.98,.27,.78,.38,5),(1.06,.28,.70,.36,4.5),(1.09,.34,.62,.32,4)],c,48,2)
    box((.03,.62,.30),(.955,0,.90),glass(),.012,(0,-24,0))
    for y in(-1,1):
        box((.27,.02,.27),(.70,y*.385,.87),glass(),.02);box((.04,.13,.1),(1.075,y*.25,.46),mat('white',.1,0,1,.4),.03);box((.06,.05,.2),(.98,y*.47,.86),mat('dark',.4),.02);box((.1,.02,.025),(.58,y*.392,.66),steel(),.008)
    box((.05,.36,.12),(1.09,0,.55),mat('dark',.4),.02);box((.1,.76,.12),(1.05,0,.3),mat('#c3cede',.4,.3),.03)
    for x in(-.78,-.42,.72):
        for y in(-.32,.32):wheel(.215,.17,(x,y,.215))
    box((.3,.6,.06),(-.6,0,.4),mat('dark',.6),.02)
VIEW=dict(health=dict(yaw=22,pitch=12))
FN=dict(car=car,taxi=taxi,home=house,life=life,health=heartart,savings=savings,truck=truck)
