# Decor of the tutoring site: blender -b --python decor.py -- <out dir> <scale %> <samples> <wide|tall>
import bpy, math, sys, random
from mathutils import Vector
out, pct, spp, which = sys.argv[-4], int(sys.argv[-3]), int(sys.argv[-2]), sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.samples = spp; sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = 2400, 1800
sc.render.resolution_percentage = pct
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'

def mat(name, col, metal=0, rough=.4, trans=0, ior=1.45, coat=0, emit=0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF'].inputs
    b['Base Color'].default_value = (*col, 1); b['Metallic'].default_value = metal
    b['Roughness'].default_value = rough; b['Transmission Weight'].default_value = trans
    b['IOR'].default_value = ior; b['Coat Weight'].default_value = coat
    if emit: b['Emission Color'].default_value = (*col, 1); b['Emission Strength'].default_value = emit
    return m
GOLD = mat('gold', (.83, .56, .22), 1, .2)
BRUSH = mat('brushed', (.72, .5, .22), 1, .38)
BLACK = mat('black', (.012, .012, .014), 0, .16, coat=1)
SATIN = mat('satin', (.03, .03, .034), 0, .42)
IVORY = mat('ivory', (.82, .76, .64), 0, .5)
GLASS = mat('glass', (1, .97, .92), 0, .02, 1, 1.48)
FLOOR = mat('floor', (.016, .015, .016), 0, .2, coat=.4)
WALL = mat('wall', (.028, .026, .027), 0, .7)

def put(m, bevel=0, smooth=True):
    o = bpy.context.object; o.data.materials.append(m)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 4; b.limit_method = 'ANGLE'
    if smooth: bpy.ops.object.shade_auto_smooth(angle=math.radians(35))
    return o
A = bpy.ops.mesh
front = []
# table with a clean front-to-back plane; its far edge is the horizon that hides the letters
A.primitive_cube_add(size=1, location=(0, -2.6, -.25)); t = bpy.context.object; t.scale = (30, 8, .5)
bpy.ops.object.transform_apply(scale=True); front.append(put(FLOOR, .03))
# solids: each one is a chapter (sphere, cone, cube, torus, icosahedron, pendulum balls)
A.primitive_uv_sphere_add(segments=96, ring_count=64, radius=.62, location=(-3.55, .35, .62)); front.append(put(GOLD))
A.primitive_cone_add(vertices=128, radius1=.55, depth=1.5, location=(-2.5, .75, .75)); front.append(put(BLACK, .012))
A.primitive_torus_add(major_segments=128, minor_segments=48, major_radius=.42, minor_radius=.13, location=(-2.35, -.55, .13)); front.append(put(IVORY))
A.primitive_cube_add(size=.95, location=(3.0, .75, .475), rotation=(0, 0, .5)); front.append(put(SATIN, .035))
A.primitive_ico_sphere_add(subdivisions=1, radius=.5, location=(3.0, .75, 1.36), rotation=(.35, .2, .3)); front.append(put(BRUSH, .012, False))
A.primitive_uv_sphere_add(segments=96, ring_count=64, radius=.46, location=(3.95, .05, .46)); front.append(put(GLASS))
A.primitive_cylinder_add(vertices=128, radius=.36, depth=.5, location=(2.25, -.25, .25)); front.append(put(IVORY, .02))
A.primitive_uv_sphere_add(segments=64, ring_count=32, radius=.17, location=(1.55, -.75, .17)); front.append(put(GOLD))
# back wall: tall fluted panels, with a sine wave of thin gold rods
back = []
A.primitive_plane_add(size=1, location=(0, 5.2, 3)); w = bpy.context.object; w.scale = (30, 14, 1); w.rotation_euler = (math.pi/2, 0, 0); back.append(put(WALL, 0, False))
for i in range(61):
    x = -9 + i * .3; h = 2.5 + 1.0 * math.sin(i * .3)
    A.primitive_cylinder_add(vertices=24, radius=.032, depth=h, location=(x, 4.5, h/2 - .2)); back.append(put(BRUSH))

def light(loc, target, size, power, col):
    d = bpy.data.lights.new('a', 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y = size; d.energy = power; d.color = col
    o = bpy.data.objects.new('a', d); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False
    return o
light((-5, -3, 5.5), (-1, .5, 0), (2.2, 4), 420, (1, .86, .68))
light((5.5, 2.5, 4), (2.5, .5, .4), (.6, 4), 260, (1, .78, .5)).visible_glossy = False
light((-6, 3, 2.2), (-3, .4, .6), (.5, 3), 160, (.75, .85, 1)).visible_glossy = False
light((0, 2.6, 6), (0, 4.8, 1.2), (12, .5), 330, (1, .8, .55))
wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True
wd.node_tree.nodes['Background'].inputs[0].default_value = (.012, .012, .016, 1)
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam
cam.location = (0, -9.2, 1.75); cam.data.lens = 38
cam.rotation_euler = (Vector((0, 1.4, .95)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
if which == 'tall':
    # Phone framing: the same objects, smaller and closer together, under a longer lens
    sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
    K = .40
    for o in front[1:]:
        o.location = (o.location.x * .30, -1.3 + (o.location.y - .75) * K, o.location.z * K); o.scale = tuple(v * K for v in o.scale)
    cam.data.sensor_fit = 'HORIZONTAL'; cam.data.lens = 88
    cam.rotation_euler = (math.radians(86), 0, 0); cam.data.shift_y = .02
from bpy_extras.object_utils import world_to_camera_view as w2c
bpy.context.view_layer.update()
print('HORIZON', 1 - w2c(sc, cam, Vector((0, 1.4, 0))).y)
sc.render.image_settings.color_mode = 'RGBA'
if True:
    for o in back: o.visible_camera = False
    sc.render.film_transparent = True; sc.cycles.film_transparent_glass = False
    sc.render.filepath = out + '/front-' + which + '.png'; bpy.ops.render.render(write_still=True)
    for o in back: o.visible_camera = True
if True:
    sc.render.film_transparent = False
    for o in front[1:]: o.visible_camera = False
    sc.render.filepath = out + '/back-' + which + '.png'; bpy.ops.render.render(write_still=True)
