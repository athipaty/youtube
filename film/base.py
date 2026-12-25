import bpy,math,random,sys,os
from mathutils import Vector,Matrix,noise
R=random.Random(7);TAU=math.tau
C=bpy.context;D=bpy.data
def reset(w=540,h=960,spp=20,frames=75,fps=15,bg=(.02,.004,.008),strength=1):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=C.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=spp;s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.05
    s.cycles.use_denoising=True
    try:s.cycles.denoiser='OPENIMAGEDENOISE'
    except Exception as e:print(e)
    s.cycles.max_bounces=5;s.cycles.diffuse_bounces=2;s.cycles.glossy_bounces=3;s.cycles.transmission_bounces=5;s.cycles.transparent_max_bounces=6;s.cycles.caustics_reflective=s.cycles.caustics_refractive=False
    s.render.resolution_x=w;s.render.resolution_y=h;s.render.fps=fps;s.frame_start=0;s.frame_end=frames-1;s.render.use_persistent_data=True
    s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
    W=D.worlds.new('w');s.world=W;W.use_nodes=True;n=W.node_tree.nodes['Background'] if 'Background' in W.node_tree.nodes else W.node_tree.nodes.new('ShaderNodeBackground');n.inputs[0].default_value=(*bg,1);n.inputs[1].default_value=strength
    if not any(x.type=='OUTPUT_WORLD' for x in W.node_tree.nodes):
        o=W.node_tree.nodes.new('ShaderNodeOutputWorld');W.node_tree.links.new(n.outputs[0],o.inputs[0])
    return s
def cam(loc,look,lens=35,fstop=None,focus=None):
    c=D.cameras.new('c');o=D.objects.new('c',c);C.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler();c.lens=lens;c.clip_start=.01;C.scene.camera=o
    if fstop:c.dof.use_dof=True;c.dof.aperture_fstop=fstop;c.dof.focus_distance=focus or (Vector(look)-Vector(loc)).length
    return o
def area(loc,look,size,power,col=(1,1,1)):
    l=D.lights.new('l','AREA');l.size=size;l.energy=power;l.color=col;o=D.objects.new('l',l);C.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def mat(name,col,rough=.4,sss=0,sssr=(1,.25,.15),scale=.1,metal=0,trans=0,ior=1.45,bump=0,bscale=8,coat=0,col2=None,cscale=3,emit=0,alpha=1,detail=6):
    m=D.materials.new(name);m.use_nodes=True;nt=m.node_tree;b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED');I=b.inputs
    I['Base Color'].default_value=(*col,1);I['Roughness'].default_value=rough;I['Metallic'].default_value=metal;I['IOR'].default_value=ior;I['Transmission Weight'].default_value=trans;I['Coat Weight'].default_value=coat;I['Coat Roughness'].default_value=.12;I['Alpha'].default_value=alpha
    if sss:I['Subsurface Weight'].default_value=sss;I['Subsurface Radius'].default_value=sssr;I['Subsurface Scale'].default_value=scale
    if emit:I['Emission Color'].default_value=(*col,1);I['Emission Strength'].default_value=emit
    tc=nt.nodes.new('ShaderNodeTexCoord')
    if bump:
        t=nt.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=bscale;t.inputs['Detail'].default_value=detail;u=nt.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.05;nt.links.new(tc.outputs['Object'],t.inputs['Vector']);nt.links.new(t.outputs[0],u.inputs['Height']);nt.links.new(u.outputs[0],I['Normal'])
    if col2:
        t=nt.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=cscale;t.inputs['Detail'].default_value=5;r=nt.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.38;r.color_ramp.elements[1].position=.64;r.color_ramp.elements[0].color=(*col,1);r.color_ramp.elements[1].color=(*col2,1);nt.links.new(tc.outputs['Object'],t.inputs['Vector']);nt.links.new(t.outputs[0],r.inputs[0]);nt.links.new(r.outputs[0],I['Base Color'])
    return m
def mesh(name,v,f,m=None,smooth=True,sub=0):
    me=D.meshes.new(name);me.from_pydata([tuple(x) for x in v],[],f);me.update()
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=D.objects.new(name,me);C.collection.objects.link(o)
    if m:me.materials.append(m)
    if sub:x=o.modifiers.new('s','SUBSURF');x.levels=x.render_levels=sub
    return o
def inst(o,name='i'):
    n=D.objects.new(name,o.data);C.collection.objects.link(n)
    for md in o.modifiers:
        x=n.modifiers.new(md.name,md.type)
        for a in('levels','render_levels','width','segments'):
            if hasattr(md,a):setattr(x,a,getattr(md,a))
    return n
def rbc(m,r=1):
    # biconcave disc, lathe
    prof=[];N=14
    for i in range(N+1):
        q=i/N;z=.5*math.sqrt(max(0,1-q*q))*(.2072+2.0026*q*q-1.1228*q**4);prof.append((q*r,z*r*.9))
    v=[];f=[];S=28;pts=prof+[(a,-b) for a,b in prof[::-1][1:]]
    for a,b in pts:
        for j in range(S):v.append((a*math.cos(TAU*j/S),a*math.sin(TAU*j/S),b))
    for i in range(len(pts)-1):
        for j in range(S):f.append((i*S+j,i*S+(j+1)%S,(i+1)*S+(j+1)%S,(i+1)*S+j))
    return mesh('rbc',v,f,m)
def tube(pts,r,m,name='tube',seg=20,closed=False):
    c=D.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=1;c.bevel_resolution=6;c.resolution_u=10;s=c.splines.new('BEZIER' if False else 'NURBS');s.points.add(len(pts)-1)
    for i,p in enumerate(pts):s.points[i].co=(*p,1);s.points[i].radius=r(i/(len(pts)-1)) if callable(r) else r
    s.use_endpoint_u=not closed;s.use_cyclic_u=closed;s.order_u=4;c.use_fill_caps=True;o=D.objects.new(name,c);C.collection.objects.link(o);c.materials.append(m);return o
def cube(m,size=1,bev=.08):
    h=size/2;v=[(x*h,y*h,z*h) for x in(-1,1) for y in(-1,1) for z in(-1,1)];o=mesh('cube',v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,smooth=False);b=o.modifiers.new('b','BEVEL');b.width=bev*size;b.segments=3;return o
def ball(m,r=1,seg=32):
    import bmesh
    b=bmesh.new();bmesh.ops.create_uvsphere(b,u_segments=seg,v_segments=seg//2,radius=r);me=D.meshes.new('ball');b.to_mesh(me);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));o=D.objects.new('ball',me);C.collection.objects.link(o);me.materials.append(m);return o
def handler(fn):
    bpy.app.handlers.frame_change_pre.clear();bpy.app.handlers.frame_change_pre.append(lambda s,d=None:fn(s.frame_current))
def render(name,frames=None):
    s=C.scene;os.makedirs('out/'+name,exist_ok=True);s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=94
    import time
    for f in (frames if frames is not None else range(s.frame_end+1)):
        p=os.path.abspath(f'out/{name}/{f:04d}.jpg')
        if os.path.exists(p) and frames is None:continue
        t=time.time();s.frame_set(f);s.render.filepath=p;bpy.ops.render.render(write_still=True);print('T',name,f,round(time.time()-t,1),flush=True)
