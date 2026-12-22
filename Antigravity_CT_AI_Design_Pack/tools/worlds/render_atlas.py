"""Render matching no-WebGL map artwork from the actual original GLB files.
blender -b -t 4 --python tools/worlds/render_atlas.py -- src/assets/atlas
Optional final argument: 3, 4 or 5, to render one grade.
"""
import bpy, sys, math, json
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
out=Path(sys.argv[sys.argv.index('--')+1]).resolve()
grades=[int(sys.argv[-1])] if sys.argv[-1] in ('3','4','5') else [3,4,5]
water_colors={3:('3da8c2','a8e5d5'),4:('4299be','a8e9e7'),5:('658bc7','c1e3e5')}
def rgb(s):
    def lin(c):return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
    return tuple(lin(int(s[i:i+2],16)/255) for i in (0,2,4))+(1,)
def point(obj,pos):obj.rotation_euler=(Vector(pos)-obj.location).to_track_quat('-Z','Y').to_euler()
def area(name,pos,power,color,size):
    bpy.ops.object.light_add(type='AREA',location=pos);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.color=color;o.data.shape='DISK';o.data.size=size;point(o,(0,0,0))
markers={}
for g in grades:
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    bpy.ops.import_scene.gltf(filepath=str(out/f'world-{g}.glb'))
    bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-1.22));o=bpy.context.object;o.name='Water'
    mat=bpy.data.materials.new('Illustrated Sea');mat.use_nodes=True;nodes=mat.node_tree.nodes;l=mat.node_tree.links
    bs=nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.55
    tex=nodes.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=.16;tex.inputs['Detail'].default_value=2;tex.inputs['Roughness'].default_value=.35
    coord=nodes.new('ShaderNodeTexCoord');l.new(coord.outputs['Object'],tex.inputs['Vector'])
    ramp=nodes.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.14;ramp.color_ramp.elements[0].color=rgb(water_colors[g][0]);ramp.color_ramp.elements[1].position=.83;ramp.color_ramp.elements[1].color=rgb(water_colors[g][1]);l.new(tex.outputs['Fac'],ramp.inputs[0]);l.new(ramp.outputs['Color'],bs.inputs['Base Color'])
    wave=nodes.new('ShaderNodeTexWave');wave.wave_type='BANDS';wave.bands_direction='DIAGONAL';wave.inputs['Scale'].default_value=.65;wave.inputs['Distortion'].default_value=5;wave.inputs['Detail'].default_value=2;l.new(coord.outputs['Object'],wave.inputs[0])
    bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.11;bump.inputs['Distance'].default_value=.07;l.new(wave.outputs['Color'],bump.inputs['Height']);l.new(bump.outputs['Normal'],bs.inputs['Normal'])
    o.data.materials.append(mat)
    scene=bpy.context.scene
    scene.world=bpy.data.worlds.new('Sky');scene.world.use_nodes=True
    bg=scene.world.node_tree.nodes.get('Background');bg.inputs['Color'].default_value=(.53,.72,.88,1);bg.inputs['Strength'].default_value=.48
    bpy.ops.object.light_add(type='SUN',location=(-8,-14,22));sun=bpy.context.object;sun.data.energy=2.25;sun.data.angle=math.radians(9);sun.data.color=(1,.91,.75);point(sun,(0,0,0))
    area('Soft fill',(8,5,19),1150,(.65,.83,1),16)
    bpy.ops.object.camera_add(location=(math.sin(.12)*27,-math.cos(.12)*27,27));cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=2*8.2*16/9;point(cam,(0,0,.55));scene.camera=cam
    scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=40;scene.cycles.use_denoising=False
    scene.render.resolution_x=1152;scene.render.resolution_y=648;scene.render.resolution_percentage=100
    scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.view_settings.exposure=.17
    anchors=[(-5.7,4.1,3.8),(5.7,4.1,3.9),(-5.7,-4.1,2.25),(5.7,-4.1,3.45)]
    bpy.context.view_layer.update()
    markers[g]=[[round(v.x*100,3),round((1-v.y)*100,3)] for v in [world_to_camera_view(scene,cam,Vector(a)) for a in anchors]]
    scene.render.image_settings.file_format='JPEG';scene.render.image_settings.quality=91;scene.render.filepath=str(out/f'poster-{g}.jpg')
    bpy.ops.render.render(write_still=True)
    print('RENDER',g,markers[g],flush=True)
old=out/'poster-markers.json'
if old.exists():
    data=json.loads(old.read_text());data.update({str(g):v for g,v in markers.items()})
else:data=markers
old.write_text(json.dumps(data))
