"""Render new thumbnail art from the actual locally bundled 3D models.
blender -b -t 6 --python tools/worlds/render_explorer_art.py -- src/assets
"""
import bpy,sys,math
from pathlib import Path
from mathutils import Vector
root=Path(sys.argv[sys.argv.index('--')+1]).resolve();out=root/'explorer'
def reset():
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def rgb(h):
    def lin(x):return x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4
    return tuple(lin(int(h[i:i+2],16)/255) for i in (0,2,4))+(1,)
def material(name,h):
    m=bpy.data.materials.new(name);m.use_nodes=True;m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=rgb(h);return m
def imported(path,loc=(0,0,0),scale=1,angle=0):
    old=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=str(path))
    added=set(bpy.data.objects)-old
    bpy.ops.object.empty_add(type='PLAIN_AXES',location=loc);parent=bpy.context.object
    for o in added:
        if not o.parent:o.parent=parent
    parent.scale=(scale,)*3;parent.rotation_euler.z=angle;return parent
def point(obj,pos):obj.rotation_euler=(Vector(pos)-obj.location).to_track_quat('-Z','Y').to_euler()
def lighting(target,close=False):
    s=bpy.context.scene;s.world=bpy.data.worlds.new('Soft sky');s.world.use_nodes=True;s.world.node_tree.nodes.get('Background').inputs['Color'].default_value=(.58,.76,.93,1);s.world.node_tree.nodes.get('Background').inputs['Strength'].default_value=.62
    bpy.ops.object.light_add(type='SUN',location=(-5,-8,12));sun=bpy.context.object;sun.data.energy=2.6;sun.data.angle=math.radians(13);sun.data.color=(1,.90,.75);point(sun,(0,0,0))
    bpy.ops.object.light_add(type='AREA',location=(target[0]+4,target[1]-2,7 if close else 12));a=bpy.context.object;a.data.energy=190 if close else 820;a.data.shape='DISK';a.data.size=6;point(a,target)
def floor(h,z=-1.22):
    bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,z));bpy.context.object.data.materials.append(material('Backdrop',h))
def camera(target,pos,ortho):
    bpy.ops.object.camera_add(location=pos);cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=ortho;point(cam,target);bpy.context.scene.camera=cam
    return cam
def render(name,w,h,samples=20):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=samples;s.cycles.use_denoising=False
    s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=100
    s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=94;s.render.filepath=str(out/(name+'.jpg'))
    s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=.26
    bpy.ops.render.render(write_still=True);print('RENDER',name,flush=True)
places=[('maths',-5.7,4.1,'binni'),('tech',5.7,4.1,'tara'),('twau',-5.7,-4.1,'nila'),('challenges',5.7,-4.1,'kiko')]
for grade,sea in [(3,'72c9d5'),(4,'72c9e2'),(5,'a2badd')]:
    reset();imported(root/'atlas'/f'world-{grade}.glb');floor(sea)
    lighting((0,0,0))
    cam=camera((0,0,.65),(2,-10,10),8.1)
    for name,x,y,mentor in places:
        # Render a zoomed-in landmark. Guides are on the unobstructed inner arrival pad.
        d=math.hypot(x,y);vx=x/d;vy=y/d;distance=d-2.20
        guide=imported(out/f'{mentor}.glb',(vx*distance-vy*.5,vy*distance+vx*.5,.23),1.27,0)
        explorer=imported(out/'explorer.glb',(vx*(distance-.57),vy*(distance-.57),.42),1.10,0)
        target=(x-.18,y,.65);cam.location=(x+2.4,y-8.5,9.4);point(cam,target);cam.data.ortho_scale=8.1 if name=='tech' or name=='maths' else 8.4
        render(f'{name}-{grade}',768,512,20)
        for p in (guide,explorer):
            for child in list(p.children_recursive):bpy.data.objects.remove(child,do_unlink=True)
            bpy.data.objects.remove(p,do_unlink=True)
for name,h in [('tara','dbe6f6'),('binni','e8dff8'),('kiko','d9ecdf'),('nila','f5eac8')]:
    reset();imported(out/f'{name}.glb');floor(h,-.025);lighting((0,0,.4),True);camera((0,0,.42),(.5,-3,1.7),1.14);render(name+'-portrait',384,384,32)
reset();floor('b4dad8',-.02);lighting((0,0,.5),True)
for i,name in enumerate(['tara','binni','explorer','kiko','nila']):imported(out/f'{name}.glb',((i-2)*.68,abs(i-2)*.12,0),1.09 if name=='explorer' else 1.0,0)
camera((0,0,.49),(0,-5,2.7),3.75);render('crew',1000,600,28)
