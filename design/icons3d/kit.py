"""Small modelling kit: soft, slightly glossy shapes in one palette, one camera, one light."""
import bpy,math,os,sys,time
from mathutils import Vector as V,Matrix
C=dict(blue='#2f6fd6',navy='#1b3566',sky='#9cc7f5',pale='#dbe9fb',white='#f4f7fb',gold='#f2ae2e',orange='#f08a35',red='#e2473f',pink='#f59db0',green='#3fae6a',lime='#8ccf5a',dark='#23293a',tyre='#262a33',steel='#aab4c4',glass='#1f3350',wood='#b9763f',cream='#f7e6c8',soil='#8a5a3c',yellow='#ffc629',teal='#2bb3b1',skin='#eebf98',brown='#8c5636')
def lin(h):
    r=[int(h[i:i+2],16)/255 for i in(1,3,5)];return [x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in r]+[1]
def mat(c,rough=.34,metal=0,coat=.25,emit=0,alpha=1):
    k=f'{c}{rough}{metal}{coat}{emit}{alpha}';m=bpy.data.materials.get(k)
    if m:return m
    m=bpy.data.materials.new(k);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];i=b.inputs
    col=lin(C.get(c,c));i['Base Color'].default_value=col;i['Roughness'].default_value=rough;i['Metallic'].default_value=metal
    i['Coat Weight'].default_value=coat;i['Coat Roughness'].default_value=.12
    if emit:i['Emission Color'].default_value=col;i['Emission Strength'].default_value=emit
    if alpha<1:i['Alpha'].default_value=alpha
    return m
glass=lambda:mat('glass',.08,.1,1);tyre=lambda:mat('tyre',.7,0,0);steel=lambda:mat('steel',.25,.85,0);gold=lambda:mat('gold',.26,.55,.4)
M=lambda c:mat(c) if isinstance(c,str) else c
def link(me,m,loc=(0,0,0),rot=(0,0,0),smooth=True,name='o'):
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=[math.radians(a) for a in rot]
    me.materials.clear();me.materials.append(M(m))
    if smooth:
        for p in me.polygons:p.use_smooth=True
    return o
def bev(o,w,seg=4,angle=35):
    if w:
        b=o.modifiers.new('b','BEVEL');b.width=w;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=math.radians(angle);b.harden_normals=False
        o.modifiers.new('w','WEIGHTED_NORMAL').keep_sharp=True
    return o
def box(size,loc,m,r=.03,rot=(0,0,0),taper=None):
    """loc is the centre; taper=(sx,sy) scales the top."""
    x,y,z=[s/2 for s in size];tx,ty=taper or(1,1)
    v=[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x*tx,-y*ty,z),(x*tx,-y*ty,z),(x*tx,y*ty,z),(-x*tx,y*ty,z)]
    f=[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    me=bpy.data.meshes.new('b');me.from_pydata(v,[],f);return bev(link(me,m,loc,rot),min(r,min(size)*.49))
def cyl(r,h,loc,m,rot=(0,0,0),b=.015,r2=None,n=64):
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2 is None else r2,depth=h);o=bpy.context.object;me=o.data;bpy.data.objects.remove(o)
    return bev(link(me,m,loc,rot),b,4,50)
def ball(r,loc,m,scale=(1,1,1),rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=r);o=bpy.context.object;me=o.data;bpy.data.objects.remove(o)
    o=link(me,m,loc,rot);o.scale=scale;return o
def ring(R,r,loc,m,rot=(0,0,0),scale=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=72,minor_segments=20);o=bpy.context.object;me=o.data;bpy.data.objects.remove(o)
    o=link(me,m,loc,rot);o.scale=scale;return o
def plate(pts,depth,loc,m,r=.02,rot=(90,0,0),closed=True,smoothpts=False):
    """A flat outline (x,z) with thickness, standing upright and facing -y by default."""
    cu=bpy.data.curves.new('c','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH'
    if smoothpts:
        s=cu.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
        for p,q in zip(s.bezier_points,pts):p.co=(q[0],q[1],0);p.handle_left_type=p.handle_right_type='AUTO'
    else:
        s=cu.splines.new('POLY');s.points.add(len(pts)-1)
        for p,q in zip(s.points,pts):p.co=(q[0],q[1],0,1)
    s.use_cyclic_u=closed;cu.extrude=max(depth/2-r,.0005);cu.bevel_depth=r;cu.bevel_resolution=4;cu.resolution_u=16;cu.offset=-r
    o=bpy.data.objects.new('p',cu);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=[math.radians(a) for a in rot];cu.materials.append(M(m));return o
def tube(pts,r,m,smooth=True,cyclic=False,loc=(0,0,0),rot=(0,0,0)):
    cu=bpy.data.curves.new('t','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=8;cu.resolution_u=16;cu.use_fill_caps=True
    if smooth:
        s=cu.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
        for p,q in zip(s.bezier_points,pts):p.co=q;p.handle_left_type=p.handle_right_type='AUTO'
    else:
        s=cu.splines.new('POLY');s.points.add(len(pts)-1)
        for p,q in zip(s.points,pts):p.co=(*q,1)
    s.use_cyclic_u=cyclic
    o=bpy.data.objects.new('t',cu);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=[math.radians(a) for a in rot];cu.materials.append(M(m));return o
def loft(sections,m,n=40,sub=2,axis='x',loc=(0,0,0),rot=(0,0,0)):
    """sections: (pos, zlow, zhigh, halfwidth, power[, ycentre]); rounded cross-sections joined along an axis."""
    v=[];f=[]
    for s in sections:
        p,lo,hi,w,e=s[:5];yc=s[5] if len(s)>5 else 0
        for k in range(n):
            a=2*math.pi*k/n;c,d=math.cos(a),math.sin(a)
            y=yc+w*math.copysign(abs(c)**(2/e),c);z=(lo+hi)/2+(hi-lo)/2*math.copysign(abs(d)**(2/e),d)
            v.append((p,y,z) if axis=='x' else(y,p,z) if axis=='y' else(y,z,p))
    for i in range(len(sections)-1):
        for k in range(n):a=i*n+k;b=i*n+(k+1)%n;f.append((a,b,b+n,a+n))
    f.append(tuple(range(n))[::-1]);f.append(tuple(range((len(sections)-1)*n,len(sections)*n)))
    me=bpy.data.meshes.new('l');me.from_pydata(v,[],f);me.update()
    import bmesh;bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
    o=link(me,m,loc,rot)
    if sub:x=o.modifiers.new('s','SUBSURF');x.levels=x.render_levels=sub
    return o
def cut(o,tool):
    b=o.modifiers.new('c','BOOLEAN');b.operation='DIFFERENCE';b.object=tool;b.solver='EXACT';tool.hide_render=True;tool.display_type='WIRE';return o
def lathe(profile,m,loc=(0,0,0),rot=(0,0,0),n=72,smooth=True):
    """profile: (radius, z) from bottom to top."""
    v=[];f=[]
    for r,z in profile:
        for k in range(n):a=2*math.pi*k/n;v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(len(profile)-1):
        for k in range(n):a=i*n+k;b=i*n+(k+1)%n;f.append((a,b,b+n,a+n))
    f.append(tuple(range(n))[::-1]);f.append(tuple(range((len(profile)-1)*n,len(profile)*n)))
    me=bpy.data.meshes.new('t');me.from_pydata(v,[],f);o=link(me,m,loc,rot)
    return bev(o,.008,3,40)
def wheel(r,w,loc,rim='steel',hub=None):
    x,y,z=loc
    ring(r-w*.42,w*.42,(x,y,z),tyre(),(90,0,0),(1,1,1.05));cyl(r-w*.3,w*.8,(x,y,z),tyre(),(90,0,0),.01)
    R=r*.62;s=mat('#d5dce6',.25,.6,.3) if rim=='steel' else M(rim)
    for d in(-1,1):
        cyl(R,.02,(x,y+d*w*.42,z),s,(90,0,0),.008);cyl(R*.8,.012,(x,y+d*w*.45,z),mat('#59637a',.4,.5,0),(90,0,0),.004)
        for k in range(5):
            a=math.radians(72*k);box((R*.86,.014,R*.24),(x+math.cos(a)*R*.42,y+d*w*.47,z+math.sin(a)*R*.42),s,.01,(0,-72*k,0))
        cyl(R*.24,.03,(x,y+d*w*.48,z),s,(90,0,0),.008)
def group(before,loc=(0,0,0),rot=(0,0,0),s=1):
    e=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(e)
    for o in[o for o in bpy.context.scene.objects if o not in before and o is not e and o.parent is None]:o.parent=e
    e.location=loc;e.rotation_euler=[math.radians(a) for a in rot];e.scale=(s,s,s);return e
def now():return set(bpy.context.scene.objects)
def circle(r,n=48,a0=0,a1=360,cx=0,cy=0):return[(cx+r*math.cos(math.radians(a0+(a1-a0)*k/n)),cy+r*math.sin(math.radians(a0+(a1-a0)*k/n))) for k in range(n+(a1-a0!=360))]
def heart(s=1,n=80):
    out=[]
    for k in range(n):t=2*math.pi*k/n;out.append((s*.0625*16*math.sin(t)**3,s*.0625*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))))
    return out
def shield(w=.8,h=1):
    top=[(-w/2,h*.36),(-w*.25,h*.40),(0,h*.5),(w*.25,h*.40),(w/2,h*.36)];side=[]
    for k in range(1,17):
        t=k/16;side.append((w/2*math.cos(t*math.pi/2)**.72 if t<1 else 0,h*.36-(h*.86)*(t**1.25*.98+.02*t)))
    return top+side+[(-x,y) for x,y in side[:-1][::-1]]
def badge(loc,s=.4,c='green',rot=(0,0,30)):
    b=now();plate(shield(1,1.15),.22,(0,0,0),mat(c,.3,0,.5),.06);plate(shield(.78,.92),.03,(0,-.115,.005),mat('white',.4),.01)
    tube([(-.2,-.14,.02),(-.05,-.14,-.15),(.24,-.14,.2)],.05,mat(c,.3),False);return group(b,loc,rot,s)
def rot_badge():return(0,0,30)
def rounded(w,h,r,n=10):
    o=[]
    for cx,cy,a in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):o+=[(cx+r*math.cos(math.radians(a+90*k/n)),cy+r*math.sin(math.radians(a+90*k/n))) for k in range(n+1)]
    return o
def new():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES'
    p=bpy.context.preferences.addons['cycles'].preferences
    try:
        p.compute_device_type='OPTIX';p.get_devices()
        for d in p.devices:d.use=d.type=='OPTIX'
        s.cycles.device='GPU'
    except Exception as e:print(e)
def shoot(path,size=(480,360),samples=64,yaw=32,pitch=22,fill=.84,lens=90,shadow=True):
    s=bpy.context.scene;s.cycles.samples=samples;s.cycles.use_denoising=True;s.render.film_transparent=True
    s.view_settings.view_transform='Standard';s.view_settings.look='None';s.view_settings.exposure=0
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.resolution_x,s.render.resolution_y=size
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.80,.88,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.62
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();pts=[]
    for o in s.objects:
        if o.type in('MESH','CURVE') and not o.hide_render:
            e=o.evaluated_get(dg);me=e.to_mesh()
            st=max(1,len(me.vertices)//1500);pts+=[o.matrix_world@me.vertices[i].co for i in range(0,len(me.vertices),st)];e.to_mesh_clear()
    lo=V([min(p[i] for p in pts) for i in range(3)]);hi=V([max(p[i] for p in pts) for i in range(3)]);k=max(hi-lo);c=(lo+hi)/2
    if shadow:
        bpy.ops.mesh.primitive_plane_add(size=40*k,location=(c.x,c.y,lo.z-.002));bpy.context.object.is_shadow_catcher=True
    y=math.radians(yaw);pt=math.radians(pitch);R=Matrix.Rotation(y,3,'Z')
    def light(d,size,e,col):
        l=bpy.data.lights.new('l','AREA');l.size=size*k;l.energy=e*k*k;l.color=col;o=bpy.data.objects.new('l',l);s.collection.objects.link(o);o.location=c+R@V(d)*k;o.rotation_euler=(c-o.location).to_track_quat('-Z','Y').to_euler()
    light((-1.0,-1.5,2.4),1.5,62,(1,.96,.9));light((2.2,-1,.9),1.6,18,(.85,.92,1));light((.4,2,1.6),1.2,34,(1,1,1))
    cam=bpy.data.cameras.new('c');cam.lens=lens;co=bpy.data.objects.new('c',cam);s.collection.objects.link(co);s.camera=co
    d=R@V((0,-math.cos(pt),math.sin(pt)));q=(-d).to_track_quat('-Z','Y');Mx=q.to_matrix().transposed();v=[Mx@(p-c) for p in pts]
    tx=cam.sensor_width/2/lens*fill;ty=tx*size[1]/size[0];cx=(min(p.x for p in v)+max(p.x for p in v))/2;cy=(min(p.y for p in v)+max(p.y for p in v))/2
    dist=max(max(abs(p.x-cx)/tx,abs(p.y-cy)/ty)+p.z for p in v);co.rotation_euler=q.to_euler();co.location=c+q.to_matrix()@V((cx,cy,dist))
    sh=[o for o in s.objects if o.is_shadow_catcher]
    s.render.filepath=os.path.abspath(path);bpy.ops.render.render(write_still=True)
    if shadow:
        sh[0].hide_render=True;s.cycles.samples=samples;s.render.filepath=os.path.abspath(path+'.obj.png');bpy.ops.render.render(write_still=True)
        # keep only the soft shadow close to the object, so nothing is cut at the frame
        from PIL import Image,ImageFilter,ImageChops
        B=Image.open(path).convert('RGBA');A=Image.open(path+'.obj.png').convert('RGBA');W=size[0]
        near=A.split()[3].filter(ImageFilter.GaussianBlur(W*.035)).point(lambda x:min(255,int(x*1.7)))
        a=ImageChops.multiply(B.split()[3],near).point(lambda x:int(x*.55));r=Image.merge('RGBA',[Image.new('L',size,c) for c in(24,48,92)]+[a]);r.alpha_composite(A);r.save(path);os.remove(path+'.obj.png')
