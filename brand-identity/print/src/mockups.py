"""Mockup renders from the finished preview images. Needs Blender's Python module: pip install bpy

Usage: python3 src/mockups.py [scene ...]
"""
import math
import sys
from pathlib import Path

import bpy  # must come first, it provides bmesh and mathutils
import bmesh
from mathutils import Matrix, Vector

ROOT = Path(__file__).resolve().parent.parent
ART = ROOT / "out" / "preview"
OUT = ROOT / "out" / "mockups"
OUT.mkdir(parents=True, exist_ok=True)
S = 0.01  # 1 mm


def linear(hex_colour):
    c = [int(hex_colour[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1]


def material(name, colour="#191a1e", rough=0.5, metal=0.0, image=None, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = linear(colour)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Specular IOR Level"].default_value = 0.5 if metal else 0.3
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = 0.25
    if image:
        t = m.node_tree.nodes.new("ShaderNodeTexImage")
        t.image = bpy.data.images.load(str(ART / f"{image}.png"), check_existing=True)
        t.interpolation = "Cubic"
        m.node_tree.links.new(t.outputs["Color"], b.inputs["Base Color"])
    return m


def sheet(w, h, art, thick=0.4, radius=0.0, edge="#f4f1ea", rough=0.45, coat=0.0, hole=None):
    """A flat printed piece lying on z=0, centred, artwork on top."""
    w, h, t, r = w * S, h * S, thick * S, radius * S
    outline = []
    if r:
        for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
            outline += [(cx + r * math.cos(math.radians(a0 + k * 9)), cy + r * math.sin(math.radians(a0 + k * 9))) for k in range(11)]
    else:
        outline = [(w / 2, h / 2), (-w / 2, h / 2), (-w / 2, -h / 2), (w / 2, -h / 2)]
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new()
    top = bm.faces.new([bm.verts.new((x, y, t)) for x, y in outline])
    for loop in top.loops:
        loop[uv].uv = (loop.vert.co.x / w + 0.5, loop.vert.co.y / h + 0.5)
    bottom = [bm.verts.new((x, y, 0)) for x, y in outline]
    ring = list(top.verts)
    for i in range(len(ring)):
        j = (i + 1) % len(ring)
        bm.faces.new((ring[j], ring[i], bottom[i], bottom[j])).material_index = 1
    bm.faces.new(bottom[::-1]).material_index = 1
    me = bpy.data.meshes.new(art)
    bm.to_mesh(me)
    ob = bpy.data.objects.new(art, me)
    bpy.context.collection.objects.link(ob)
    me.materials.append(material(art, image=art, rough=rough, coat=coat))
    me.materials.append(material(art + "-edge", edge, 0.6))
    if hole:
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=hole[2] * S, depth=1, location=(hole[0] * S, hole[1] * S, 0))
        cutter = bpy.context.object
        cutter.data.materials.append(me.materials[1])
        mod = ob.modifiers.new("hole", "BOOLEAN")
        mod.object, mod.operation, mod.solver = cutter, "DIFFERENCE", "EXACT"
        bpy.context.view_layer.objects.active = ob
        bpy.ops.object.modifier_apply(modifier="hole")
        bpy.data.objects.remove(cutter)
    return ob


def place(ob, x, y, z=0, turn=0, tilt=0):
    """tilt stands the piece up around its lower edge, turn rotates it on the table. x, y, z in mm."""
    low = min(v.co.y for v in ob.data.vertices)
    stand = Matrix.Translation((0, low, 0)) @ Matrix.Rotation(math.radians(tilt), 4, "X") @ Matrix.Translation((0, -low, 0))
    ob.matrix_world = Matrix.Translation((x * S, y * S, z * S)) @ Matrix.Rotation(math.radians(turn), 4, "Z") @ stand
    return ob


def box(w, d, h, mat, x, y, z=0, turn=0, bevel=1.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x * S, y * S, (z + h / 2) * S), rotation=(0, 0, math.radians(turn)))
    ob = bpy.context.object
    ob.scale = (w * S, d * S, h * S)
    bpy.ops.object.transform_apply(location=False, rotation=False)
    mod = ob.modifiers.new("bevel", "BEVEL")
    mod.width, mod.segments = bevel * S, 4
    ob.data.materials.append(mat)
    return ob


def light(x, y, z, size, power, colour=(1, 1, 1), target=(0, 0, 0)):
    data = bpy.data.lights.new("area", "AREA")
    data.shape, data.size, data.size_y = "RECTANGLE", size[0] * S, size[1] * S
    data.energy, data.color = power, colour
    ob = bpy.data.objects.new("area", data)
    bpy.context.collection.objects.link(ob)
    ob.location = Vector((x, y, z)) * S
    ob.rotation_euler = (Vector(target) * S - ob.location).to_track_quat("-Z", "Y").to_euler()


def camera(x, y, z, target, lens=60, fstop=None):
    data = bpy.data.cameras.new("cam")
    data.lens = lens
    ob = bpy.data.objects.new("cam", data)
    bpy.context.collection.objects.link(ob)
    ob.location = Vector((x, y, z)) * S
    aim = Vector(target) * S
    ob.rotation_euler = (aim - ob.location).to_track_quat("-Z", "Y").to_euler()
    if fstop:
        data.dof.use_dof, data.dof.focus_distance, data.dof.aperture_fstop = True, (aim - ob.location).length, fstop
    bpy.context.scene.camera = ob


def stone(colour="#34353b", rough=0.55):
    m = material("stone", colour, rough)
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    coord = n.new("ShaderNodeTexCoord")
    noise = n.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value, noise.inputs["Detail"].default_value = 2.2, 12
    ramp = n.new("ShaderNodeValToRGB")
    c = linear(colour)
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.3, 0.75
    ramp.color_ramp.elements[0].color = [v * 0.65 for v in c[:3]] + [1]
    ramp.color_ramp.elements[1].color = [v * 1.25 for v in c[:3]] + [1]
    fine = n.new("ShaderNodeTexNoise")
    fine.inputs["Scale"].default_value, fine.inputs["Detail"].default_value = 60, 6
    bump = n.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value, bump.inputs["Distance"].default_value = 0.12, 0.01
    l.new(coord.outputs["Object"], noise.inputs["Vector"])
    l.new(coord.outputs["Object"], fine.inputs["Vector"])
    l.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    l.new(ramp.outputs["Color"], b.inputs["Base Color"])
    l.new(fine.outputs["Fac"], bump.inputs["Height"])
    l.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m


def ground(mat):
    bpy.ops.mesh.primitive_plane_add(size=60)
    bpy.context.object.data.materials.append(mat)


def key_tag(x, y, turn, art, z=0):
    ob = sheet(45, 75, art, thick=1.6, radius=4, edge="#0b0b0d", rough=0.3, coat=0.3, hole=(0, 30.5, 2.5))
    place(ob, x, y, z, turn)
    steel = material("steel", "#c9c9cc", 0.18, 1.0)
    centre = ob.matrix_world @ Vector((0, 30.5 * S + 12 * S, 1.5 * S))
    bpy.ops.mesh.primitive_torus_add(major_radius=13 * S, minor_radius=1.0 * S, major_segments=96, minor_segments=20, location=centre)
    ring = bpy.context.object
    ring.rotation_euler = (math.radians(7), 0, math.radians(turn))
    ring.location.z = (z + 3.0) * S
    ring.data.materials.append(steel)
    bpy.ops.object.shade_smooth()


def stationery():
    ground(stone())
    place(sheet(210, 297, "antetli-kagit", 0.15, rough=0.7, edge="#ffffff"), -95, 30, 0, 8)
    for k in range(9):
        place(sheet(85, 55, "kartvizit-kurumsal-1", 0.45, edge="#26272c"), 78 + (k % 3) * 0.4, 52 - (k % 2) * 0.5, k * 0.47, -10 + (k % 4) * 0.5)
    place(sheet(85, 55, "kartvizit-kurumsal-2", 0.45), 92, -30, 0, -10)
    place(sheet(105, 148, "karsilama-karti-tr-1", 0.45, edge="#26272c"), -62, -18, 0.3, 8)
    key_tag(28, -60, 14, "anahtarlik-renault-duster-1")
    light(-430, 60, 400, (260, 260), 115)
    light(380, 60, 160, (60, 320), 22, (1, 0.93, 0.84))
    camera(20, -330, 430, (-24, 8, 0), 51, 5.6)


def cards():
    ground(stone())
    for k in range(14):
        place(sheet(85, 55, "kartvizit-kurumsal-1", 0.45, edge="#26272c"), -30 + (k % 3) * 0.5, 14 + (k % 2) * 0.5, k * 0.47, 16 + (k % 5) * 0.4)
    place(sheet(85, 55, "kartvizit-kurumsal-2", 0.45), 48, -14, 0, 16)
    light(-260, 20, 220, (200, 160), 48)
    light(260, 120, 90, (40, 260), 9, (1, 0.93, 0.84))
    camera(30, -200, 170, (12, -2, 2), 50, 4)


def welcome():
    ground(stone())
    place(sheet(105, 148, "karsilama-karti-tr-1", 0.45, edge="#26272c"), -118, 10, 0, 5)
    place(sheet(105, 148, "karsilama-karti-tr-2", 0.45), -4, 0, 0, 5)
    place(sheet(105, 148, "karsilama-karti-ar-2", 0.45), 110, -10, 0, 5)
    light(-440, 40, 380, (260, 240), 140)
    light(380, 60, 160, (60, 320), 16, (1, 0.93, 0.84))
    camera(10, -260, 400, (-4, -2, 0), 44, 6)


def key_tags():
    ground(stone())
    key_tag(-62, 6, 12, "anahtarlik-renault-duster-1")
    key_tag(-4, -8, -6, "anahtarlik-citroen-c5-aircross-2")
    key_tag(56, 4, -16, "anahtarlik-hyundai-bayon-2")
    light(-300, 20, 260, (200, 180), 62)
    light(260, 60, 110, (40, 240), 10, (1, 0.93, 0.84))
    camera(10, -170, 240, (-3, 10, 0), 52, 5)


def counter():
    """A5 card on a wooden block stand on a reception desk, vehicle card beside it."""
    ground(stone("#3a3b41", 0.35))
    wall = material("wall", "#26272c", 0.8)
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 330 * S, 0), rotation=(math.radians(90), 0, 0))
    bpy.context.object.data.materials.append(wall)
    walnut = material("walnut", "#4a3426", 0.45)
    box(158, 34, 16, walnut, -60, 8, turn=6, bevel=1.5)
    place(sheet(148, 210, "qr-masa-karti", 1.2, edge="#26272c", coat=0.3), -60, 104, 12, 6, 78)
    for k in range(6):
        place(sheet(148, 105, "qr-renault-duster-1", 0.45, edge="#26272c"), 92, -22, k * 0.47, -9 + (k % 3) * 0.5)
    light(-420, -160, 420, (260, 260), 230, target=(0, 40, 60))
    light(320, 200, 260, (60, 300), 34, (1, 0.93, 0.84), target=(0, 60, 60))
    camera(70, -520, 270, (22, 10, 92), 42, 5.6)


def flyers():
    ground(stone())
    place(sheet(148, 210, "el-ilani-1", 0.25, edge="#26272c", coat=0.35), -84, 8, 0, 7)
    place(sheet(148, 210, "el-ilani-2", 0.25, coat=0.35), 78, -12, 0, 7)
    light(-470, 40, 420, (260, 260), 165)
    light(400, 60, 180, (60, 340), 20, (1, 0.93, 0.84))
    camera(10, -330, 480, (-3, -4, 0), 50, 6)


def poster():
    wall = stone("#6d6c69", 0.8)
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0), rotation=(math.radians(90), 0, 0))
    bpy.context.object.data.materials.append(wall)
    floor = material("floor", "#2a2b2f", 0.25)
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -420 * S))
    bpy.context.object.data.materials.append(floor)
    frame = material("frame", "#0b0b0d", 0.35)
    for w, h, x, z in ((317, 10, 0, 215), (317, 10, 0, -215), (10, 440, -153.5, 0), (10, 440, 153.5, 0)):
        box(w, 14, h, frame, x, -7, z - h / 2, bevel=0.6)
    art = sheet(297, 420, "afis", 0.5, coat=0.2)
    art.matrix_world = Matrix.Translation((0, -4 * S, 0)) @ Matrix.Rotation(math.radians(90), 4, "X")
    light(-420, -420, 560, (240, 240), 420)
    light(420, -300, 200, (80, 300), 30, (1, 0.93, 0.84))
    camera(-330, -900, 10, (0, 0, 0), 53)


SCENES = {
    "kurumsal-set": (stationery, 1800, 1300),
    "kartvizit": (cards, 1800, 1200),
    "karsilama-kartlari": (welcome, 1800, 1200),
    "anahtarliklar": (key_tags, 1800, 1200),
    "qr-masa-karti": (counter, 1800, 1300),
    "el-ilani": (flyers, 1800, 1300),
    "afis": (poster, 1500, 1500),
}

for name in sys.argv[1:] or SCENES:
    build, width, height = SCENES[name]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    world = bpy.data.worlds.new("world")
    scene.world = world
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.55, 0.58, 0.65, 1)
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.25
    build()
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 64
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.02
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = 0.75
    scene.render.resolution_x, scene.render.resolution_y = width, height
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 93
    scene.render.filepath = str(OUT / f"{name}.jpg")
    bpy.ops.render.render(write_still=True)
