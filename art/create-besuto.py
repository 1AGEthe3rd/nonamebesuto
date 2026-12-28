"""Rebuild Besuto's editable Blender source and embedded GLB."""
from pathlib import Path
from math import asin, cos, sin, pi, sqrt, copysign
import bpy
import sys

ROOT = Path(__file__).resolve().parents[1]
ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
BALACLAVA = "--balaclava" in ARGS
RAINWEAR = "--rainwear" in ARGS
OUTPUT = ROOT / "assets/besuto" / ("besuto-rainwear.glb" if RAINWEAR else
    "besuto-balaclava.glb" if BALACLAVA else "besuto.glb")


def material(name, rgb, roughness, metal=0, emissive=0):
    result = bpy.data.materials.new(name)
    result.use_nodes = True
    shader = result.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*rgb, 1)
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = metal
    shader.inputs["Emission Color"].default_value = (*rgb, 1)
    shader.inputs["Emission Strength"].default_value = emissive
    result.diffuse_color = (*rgb, 1)
    return result


def mesh(name, vertices, faces, finish, weights):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(finish)
    for polygon in data.polygons:
        polygon.use_smooth = True
    obj.parent = rig
    deform = obj.modifiers.new("Besuto armature", "ARMATURE")
    deform.object = rig
    groups = {}
    for index, point in enumerate(vertices):
        for bone, weight in weights(point).items():
            if weight <= 0:
                continue
            if bone not in groups:
                groups[bone] = obj.vertex_groups.new(name=bone)
            groups[bone].add([index], weight, "REPLACE")
    return obj


def fixed(bone):
    return lambda _: {bone: 1}


def joint_blend(upper, lower, height, width):
    def weights(point):
        amount = max(0, min(1, (point[2] - height) / width + .5))
        return {upper: amount, lower: 1 - amount}
    return weights


def loft(name, rings, finish, weights, power=1, steps=32):
    """Continuous closed silhouette. Rings are z, center-x/y, width and depth."""
    vertices = []
    for z, x, y, rx, ry in rings:
        for i in range(steps):
            t = 2 * pi * i / steps
            c, s = cos(t), sin(t)
            vertices.append((x + rx * copysign(abs(c)**power, c),
                             y + ry * copysign(abs(s)**power, s), z))
    faces = [tuple(reversed(range(steps)))]
    for row in range(len(rings) - 1):
        for i in range(steps):
            j = (i + 1) % steps
            faces.append((row * steps + i, row * steps + j,
                          (row + 1) * steps + j, (row + 1) * steps + i))
    faces.append(tuple(range(len(vertices) - steps, len(vertices))))
    return mesh(name, vertices, faces, finish, weights)


def volume(name, x, y, z, rx, ry, rz, finish, bone, power=.66):
    rings = []
    for i in range(13):
        angle = -pi / 2 + pi * i / 12
        width = max(.012, cos(angle)**.57)
        rings.append((z + rz * sin(angle), x, y, rx * width, ry * width))
    return loft(name, rings, finish, fixed(bone), power, 24)


def line(name, points, radius, finish, bone):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = radius
    curve.bevel_resolution = 2
    spline = curve.splines.new("POLY")
    spline.points.add(len(points) - 1)
    for vertex, point in zip(spline.points, points):
        vertex.co = (*point, 1)
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    geometry = bpy.context.object
    vertices = [tuple(v.co) for v in geometry.data.vertices]
    faces = [tuple(p.vertices) for p in geometry.data.polygons]
    bpy.data.objects.remove(geometry, do_unlink=True)
    mesh(name, vertices, faces, finish, fixed(bone))


bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
white = material("Off-white branding", (.88,.87,.82), .58)
brown = material("Warm brown face and arms", (.29,.125,.069), .64)
green = material("Acid green visor", (.30,.76,.008), .25, .05, .19)
olive = material("Olive jersey", (.105,.115,.049), .89)
vest = material("Olive woven carrier", (.081,.09,.034), .84)
edge = material("Ochre olive binding", (.17,.17,.074), .72)
web = material("Dark webbing", (.041,.047,.021), .9)
pants = material("Charcoal cargo twill", (.024,.025,.025), .86)
seam = material("Cargo topstitch", (.065,.067,.059), .84)
leather = (material("Black glove leather", (.018,.019,.022), .42) if RAINWEAR else
           material("Olive glove leather", (.111,.117,.047), .46))
boot = (material("Black boot shell", (.020,.022,.025), .58) if RAINWEAR else
        material("Olive nubuck", (.119,.124,.051), .63))
sole = (material("Black rubber tread", (.010,.012,.014), .85) if RAINWEAR else
        material("Olive rubber tread", (.063,.071,.032), .85))
gear_trim = material("Black gear stitching", (.032,.035,.039), .75) if RAINWEAR else edge
metal = material("Dark coated hardware", (.092,.10,.076), .36, .42)

bpy.ops.object.armature_add()
rig = bpy.context.object
rig.name = "Besuto"
bpy.ops.object.mode_set(mode="EDIT")
bones = rig.data.edit_bones
bones.remove(bones[0])


def bone(name, start, end, parent=None):
    b = bones.new(name)
    b.head, b.tail = start, end
    if parent:
        b.parent = bones[parent]


bone("Hips", (0,0,.72), (0,0,.91))
bone("Spine", (0,0,.91), (0,0,1.05), "Hips")
bone("Chest", (0,0,1.05), (0,0,1.245), "Spine")
bone("Neck", (0,0,1.245), (0,0,1.29), "Chest")
bone("Head", (0,0,1.29), (0,0,1.68), "Neck")
for side, suffix in [(-1,"L"),(1,"R")]:
    bone("Clavicle."+suffix,(side*.04,0,1.195),(side*.253,0,1.212),"Chest")
    bone("UpperArm."+suffix, (side*.253,0,1.212),(side*.335,-.015,1.031),"Clavicle."+suffix)
    bone("Forearm."+suffix, (side*.335,-.015,1.031),(side*.383,-.035,.838),"UpperArm."+suffix)
    bone("Hand."+suffix, (side*.383,-.035,.838),(side*.40,-.049,.73),"Forearm."+suffix)
    bone("Thigh."+suffix, (side*.125,0,.77),(side*.153,.007,.49),"Hips")
    bone("Shin."+suffix, (side*.153,.007,.49),(side*.181,.012,.19),"Thigh."+suffix)
    bone("Boot."+suffix, (side*.181,.012,.19),(side*.181,-.105,.07),"Shin."+suffix)
bpy.ops.object.mode_set(mode="OBJECT")

# The render's head is about one third of overall height, with the visor below center.
mask_center, mask_rx, mask_ry, mask_rz = 1.563, .293, .257, .302
def balaclava():
    shell = material("Army olive laminated ripstop", (.117,.132,.060), .55)
    binding = material("Olive seam tape and slot binding", (.064,.077,.031), .64)
    lining = material("Opaque black slot liner", (.010,.013,.008), .86)
    cord = material("Olive braided drawcord", (.044,.055,.024), .8)
    # Embed a tiled tangent-space weave in the GLB so the laminate responds to light.
    size = 64
    image = bpy.data.images.new("Ripstop nylon weave normal", width=size, height=size, alpha=True)
    image.colorspace_settings.name = "Non-Color"
    pixels = []
    for y in range(size):
        for x in range(size):
            nx = .085*cos(x*pi/2) + .032*cos(x*pi/8)
            ny = .085*cos(y*pi/2) + .032*cos(y*pi/8)
            pixels.extend(((nx+1)/2,(ny+1)/2,(sqrt(1-nx*nx-ny*ny)+1)/2,1))
    image.pixels.foreach_set(pixels)
    image.pack()
    nodes = shell.node_tree.nodes
    links = shell.node_tree.links
    weave = nodes.new("ShaderNodeTexImage")
    weave.image = image
    normal = nodes.new("ShaderNodeNormalMap")
    normal.inputs["Strength"].default_value = .62
    links.new(weave.outputs["Color"], normal.inputs["Color"])
    links.new(normal.outputs["Normal"], nodes.get("Principled BSDF").inputs["Normal"])

    profile = [
        (1.225,.207,.151),(1.238,.227,.165),(1.255,.231,.180),
        (1.270,.205,.171),(1.285,.215,.184),(1.304,.203,.174),
        (1.328,.191,.178),(1.353,.215,.193),(1.379,.235,.207),
        (1.415,.259,.230),(1.466,.281,.251),(1.518,.297,.258),
        (1.571,.301,.262),(1.622,.294,.257),(1.679,.278,.243),
        (1.735,.254,.227),(1.775,.226,.202),(1.813,.183,.158),
        (1.842,.130,.112),(1.86,.073,.063),(1.868,.006,.006),
    ]

    def front_depth(x, z):
        for (low,a,b),(high,u,v) in zip(profile,profile[1:]):
            if low <= z <= high:
                t = (z-low)/(high-low)
                radius = a+(u-a)*t
                return -(b+(v-b)*t)*sqrt(max(.02,1-(x/radius)**2))
        return 0

    steps = 72
    vertices = []
    for row,(z,rx,ry) in enumerate(profile):
        for i in range(steps):
            theta = 2*pi*i/steps
            cuff = max(0, min(1,(1.45-z)/.20))
            fold = cuff*(.008*cos(5*theta+row*.5)+.004*sin(9*theta-row*.85))
            vertices.append(((rx+fold)*cos(theta),(ry+fold)*sin(theta),
                             z+cuff*.008*sin(theta+row*.65)))
    faces = []
    for row in range(len(profile)-1):
        for i in range(steps):
            j=(i+1)%steps
            faces.append((row*steps+i,row*steps+j,(row+1)*steps+j,(row+1)*steps+i))
    faces.append(tuple(range(len(vertices)-steps,len(vertices))))
    hood = mesh("Seam-taped ripstop balaclava", vertices, faces, shell,
                joint_blend("Head","Chest",1.30,.16))
    uv = hood.data.uv_layers.new(name="Ripstop UV")
    for poly in hood.data.polygons:
        for index in poly.loop_indices:
            vertex = hood.data.loops[index].vertex_index
            row,i = divmod(vertex,steps)
            u = 1 if i == 0 and poly.index < len(faces)-1 and poly.index%steps == steps-1 else i/steps
            uv.data[index].uv = (u*18, (profile[row][0]-profile[0][0])*13)

    def slot(name, half_length, radius, offset, finish):
        center = 1.515
        outline = []
        for side in [1,-1]:
            for i in range(25):
                theta=-pi/2+pi*i/24+(pi if side<0 else 0)
                outline.append((side*(half_length-radius)+radius*cos(theta), center+radius*sin(theta)))
            for i in range(1,17):
                x = side*(half_length-radius)*(1-2*i/17)
                outline.append((x,center+side*radius))
        points = [(0, front_depth(0,center)-offset, center)]
        for ring in range(1,9):
            for x,z in outline:
                x *= ring/8
                z = center+(z-center)*ring/8
                points.append((x,front_depth(x,z)-offset,z))
        n=len(outline)
        quads=[(0,1+i,1+(i+1)%n) for i in range(n)]
        for row in range(7):
            start=1+row*n
            for i in range(n):
                j=(i+1)%n
                quads.append((start+i,start+n+i,start+n+j,start+j))
        mesh(name, points, quads, finish, fixed("Head"))

    slot("Bound single eye slot",.229,.061,.014,binding)
    slot("Opaque single eye slot",.214,.048,.018,lining)
    line("Crown taped seam", [(0, ry+.004,z) for z,rx,ry in profile[5:]],.005,binding,"Head")
    for side in [-1,1]:
        line("Weather shell cut seam",[(side*rx*.896,-ry*.466,z) for z,rx,ry in profile[5:]],.0038,binding,"Head")
        line("Gathered drawcord",[(side*.20,-.104,1.285),(side*.145,-.167,1.262),
             (side*.072,-.188,1.248),(0,-.191,1.22)],.0045,cord,"Chest")
    volume("Drawcord lock",0,-.193,1.223,.016,.013,.023,binding,"Chest",.7)


def face_depth(x,z):
    return -mask_ry*sqrt(max(.04,1-(x/mask_rx)**2-((z-mask_center)/mask_rz)**2))

def add_rainwear():
    shell = material("Military olive laminated rain shell", (.085,.113,.055), .43)
    binding = material("Rain shell tape and reinforcement", (.042,.059,.031), .68)
    mask = material("Black woven face covering", (.014,.016,.019), .8)
    mask_edge = material("Black mask binding", (.022,.025,.028), .74)
    eye_white = material("Warm ivory eye white", (.83,.78,.67), .47)
    iris = material("Deep brown iris", (.126,.056,.024), .34)
    pupil = material("Eye pupil and eyebrows", (.012,.008,.006), .54)


    for side in [-1,1]:
        x=.103*side
        z=1.612
        # Concentric curved patches sit flush on the face, even in profile.
        def patch(name, cx, cz, width, height, depth, finish, almond=False):
            points = []
            for row in range(9):
                for col in range(25):
                    u = (col-12)/12
                    v = (row-4)/4
                    px = cx + width*u
                    edge = max(.0001,1-u*u)**(.82 if almond else .5)
                    pz = cz + height*v*edge + (.009*u*side if almond else 0)
                    points.append((px,face_depth(px,pz)-depth,pz))
            mesh(name,points,[(i,i+1,i+26,i+25) for i in range(200) if i%25!=24],finish,fixed("Head"))
        patch("Visible eye",x,z,.063,.024,.003,eye_white,True)
        patch("Brown iris",x,z,.021,.022,.005,iris)
        patch("Pupil",x,z,.012,.017,.007,pupil)
        patch("Eye catchlight",x-.007,z+.009,.004,.004,.009,white)
        for name, profile, radius in [
            ("Upper eyelid",[(-.063,-.009),(-.032,.015),(0,.024),(.034,.023),(.064,.009)],.005),
            ("Expressive eyebrow",[(-.060,.040),(-.032,.047),(.024,.068),(.055,.065)],.009)]:
            line(name,[(x+side*d,face_depth(x+side*d,z+h)-.007,z+h)
                       for d,h in profile],radius,pupil,"Head")
    # Build a fitted face covering around an actual opening for the eyes and brows.
    segments = 96
    rows = 36
    vertices = []
    for row in range(rows + 1):
        for i in range(segments):
            t = 2*pi*i/segments
            c, d = cos(t), sin(t)
            x = .184*copysign(abs(c)**.42,c)
            z = 1.629 + .074*copysign(abs(d)**.52,d)
            u, v = x/mask_rx, (z-mask_center)/mask_rz
            radius = sqrt(u*u+v*v)
            start = asin(radius)
            theta = start+(pi-.008-start)*row/rows
            radial = sin(theta)/radius
            height = mask_center+(mask_rz+.006)*v*radial
            # Raised nose bridge and small lower folds taper into the hood.
            center = max(0, 1-abs(u*radial)*4)
            nose = .021*center*max(0,1-abs(height-1.55)/.073)*max(0,cos(theta))
            folds = .006*sin(height*112)*max(0,1-abs(height-1.41)/.12)*max(0,cos(theta))
            vertices.append(((mask_rx+.007)*u*radial,
                             -(mask_ry+.024)*cos(theta)-nose-folds,height))
    faces = []
    for row in range(rows):
        for i in range(segments):
            j = (i+1)%segments
            a = row*segments
            faces.append((a+i,a+segments+i,a+segments+j,a+j))
    faces.append(tuple(reversed(range(rows*segments,len(vertices)))))
    mesh("Green full face mask with eye opening",vertices,faces,mask,fixed("Head"))
    # A matching underlayer keeps the chin covered when the fitted fabric crosses
    # the tightly curved lower shell at grazing angles.
    base_head.data.materials.append(mask)
    for polygon in base_head.data.polygons:
        if polygon.center.z < 1.551:
            polygon.material_index = 1
    line("Bound eye opening",vertices[:segments]+[vertices[0]],.006,mask_edge,"Head")

    # The hood wraps behind the head, leaving a single open face frame.
    hood_vertices=[]
    for row in range(25):
        for i in range(72):
            t=2*pi*i/72
            edge_angle=.95+.13*max(0,-sin(t))
            theta=edge_angle+((pi-.015)-edge_angle)*row/24
            wrinkle=.008*sin(8*t+row*.9)*sin(pi*row/24)
            hood_vertices.append(((.336+wrinkle)*sin(theta)*cos(t),
                                  .022-.319*cos(theta),
                                  1.566+(.335+wrinkle)*sin(theta)*sin(t)))
    hood_faces=[]
    for row in range(24):
        for i in range(72):
            j=(i+1)%72
            hood_faces.append((row*72+i,(row+1)*72+i,(row+1)*72+j,row*72+j))
    hood_faces.append(tuple(reversed(range(len(hood_vertices)-72,len(hood_vertices)))))
    mesh("Raised olive rain hood",hood_vertices,hood_faces,shell,fixed("Head"))
    line("Bound hood opening",hood_vertices[:72]+[hood_vertices[0]],.013,binding,"Head")
    line("Taped crown seam",[hood_vertices[row*72+18] for row in range(25)],.006,binding,"Head")
    for side in [-1,1]:
        line("Hood cinch cord",[(side*.082,-.115,1.32),(side*.10,-.139,1.268),
                                (side*.142,-.163,1.22),(side*.134,-.178,1.16)],.005,web,"Chest")
        volume("Hood cord lock",side*.136,-.171,1.228,.015,.016,.023,binding,"Chest")

    loft("Layered military rain jacket",[
        (.70,0,0,.229,.175),(.73,0,0,.249,.189),(.79,0,0,.240,.183),
        (.88,0,0,.251,.193),(1.01,0,0,.253,.193),(1.15,0,0,.275,.177),
        (1.226,0,0,.265,.161),(1.285,0,0,.151,.112),(1.315,0,0,.12,.098),
    ],shell,joint_blend("Chest","Hips",.89,.22),.85)
    line("Storm flap",[(0,-.181,.733),(0,-.198,.88),(0,-.198,1.035),(0,-.174,1.178),
                       (0,-.134,1.27)],.012,binding,"Chest")
    volume("Storm zipper pull",.013,-.156,1.234,.012,.010,.022,metal,"Chest")
    for side,suffix in [(-1,"L"),(1,"R")]:
        arm,fore="UpperArm."+suffix,"Forearm."+suffix
        loft("Full rain shell sleeve "+suffix,[
            (.804,.386*side,-.033,.089,.087),(.833,.384*side,-.031,.103,.096),
            (.925,.360*side,-.025,.101,.104),(.981,.348*side,-.023,.113,.101),
            (1.037,.325*side,-.016,.105,.100),(1.114,.299*side,-.007,.126,.121),
            (1.186,.27*side,-.004,.129,.128),(1.237,.234*side,0,.071,.093)
        ],shell,joint_blend(arm,fore,1.026,.17))
        volume("Adjustable shell cuff "+suffix,.387*side,-.034,.832,.099,.098,.035,binding,fore)
        line("Zipped hand pocket "+suffix,[(.114*side,-.184,.825),(.165*side,-.173,.947)],
             .008,binding,"Chest")
        line("Taped upper chest seam "+suffix,[(.074*side,-.183,1.139),(.15*side,-.165,1.161),
                                              (.224*side,-.126,1.2)],.004,binding,"Chest")


if BALACLAVA:
    balaclava()
else:
    rings = []
    for i in range(29):
        t = -pi/2+pi*i/28
        r = max(.009, cos(t))
        rings.append((mask_center+mask_rz*sin(t),0,0,mask_rx*r,mask_ry*r))
    base_head = loft("Smooth brown face", rings, brown, fixed("Head"), steps=56)
if RAINWEAR:
    add_rainwear()
volume("Rib collar",0,0,1.283,.108,.10,.056,web,"Chest")
loft("Olive jersey torso", [
    (.74,0,0,.166,.105),(.79,0,0,.199,.137),(.86,0,0,.214,.145),
    (1.01,0,0,.221,.143),(1.15,0,0,.262,.143),(1.223,0,0,.25,.132),
    (1.276,0,0,.16,.096),(1.294,0,0,.099,.078),
],olive,joint_blend("Chest","Hips",.91,.22),.88)
volume("Cargo seat",0,.01,.765,.213,.141,.12,pants,"Hips")
if not RAINWEAR:
    volume("Utility carrier padded front",0,-.116,1.012,.199,.073,.211,vest,"Chest")
    volume("Single square zip pocket",0,-.174,.998,.151,.038,.137,vest,"Chest",.44)
    line("Front pocket bound seams",[(-.131,-.202,.886),(-.149,-.202,.909),
        (-.149,-.202,1.098),(-.130,-.202,1.119),(.13,-.202,1.119),
        (.149,-.202,1.10),(.149,-.202,.907),(.13,-.202,.886),(-.131,-.202,.886)],.006,edge,"Chest")
    line("Front waterproof zip",[(-.113,-.217,.897),(-.113,-.217,1.107)],.007,web,"Chest")
    volume("Zipper pull",-.113,-.223,1.08,.012,.009,.022,metal,"Chest")
    volume("Back carrier panel",0,.121,.999,.185,.060,.203,web,"Chest",.54)

# Katakana strokes shared by the rear label and the glove badges.
besuto_strokes = [
        [(-.091,1.06),(-.063,1.092),(-.010,1.049)],
        [(-.051,1.106),(-.046,1.098)], [(-.037,1.109),(-.033,1.101)],
        [(.001,1.091),(.043,1.091),(.026,1.066),(.002,1.048)],
        [(.026,1.066),(.052,1.047)],
        [(.071,1.099),(.071,1.043)], [(.071,1.077),(.101,1.064)],
    ]

def glove_badge(side, hand):
    # Attach the wordmark to the outer knuckle panel, with readable lettering on each hand.
    x, y, z = side*.514, -.043, .750
    volume("Outer glove badge",x,y,z,.021,.082,.041,sole,hand,.49)
    for index,path in enumerate(besuto_strokes):
        line("Glove ベスト stroke "+str(index),
             [(side*.536,y+side*px*.63,z+(pz-1.075)*.75) for px,pz in path],
             .0028,white,hand)
    volume("Green dot on glove badge",side*.536,y+side*.070,z+.023,.003,.004,.004,green,hand)


for side,suffix in [(-1,"L"),(1,"R")]:
    arm, fore, hand = ("UpperArm."+suffix,"Forearm."+suffix,"Hand."+suffix)
    thigh, shin, shoe = ("Thigh."+suffix,"Shin."+suffix,"Boot."+suffix)
    x=side
    # The rain shell already covers this entire span. Hidden underlayers
    # can pierce a folded elbow when their skin weights interpolate differently.
    if not RAINWEAR:
        loft("Continuous woven forearm "+suffix,[
            (.802,.388*x,-.032,.061,.06),(.85,.38*x,-.031,.071,.066),
            (.927,.358*x,-.024,.083,.070),(1.018,.334*x,-.016,.08,.072),
            (1.103,.301*x,-.004,.081,.075),(1.152,.28*x,0,.088,.082)],
            brown,joint_blend(arm,fore,1.025,.145))
        loft("Olive short sleeve "+suffix,[
            (1.052,.315*x,-.007,.088,.081),(1.067,.308*x,-.006,.106,.093),
            (1.142,.282*x,0,.114,.111),(1.211,.255*x,0,.088,.104),
            (1.239,.229*x,0,.048,.084)],olive,fixed(arm),.91)
    volume("Padded leather glove "+suffix,.404*x,-.043,.747,.123,.109,.144,leather,hand,.78)
    volume("Inward thumb "+suffix,.337*x,-.100,.748,.065,.064,.078,leather,hand,.88)
    volume("Glove wrap "+suffix,.385*x,-.034,.841,.087,.091,.051,sole if RAINWEAR else web,hand)
    line("Glove stitch "+suffix,[(.32*x,-.096,.735),(.357*x,-.144,.692),
         (.416*x,-.150,.676),(.50*x,-.103,.704)],.004,gear_trim,hand)
    if RAINWEAR:
        glove_badge(side,hand)
    loft("Weighted cargo leg "+suffix,[
       (.126,.182*x,.014,.089,.092),(.167,.183*x,.013,.116,.102),
       (.229,.178*x,.012,.125,.119),(.275,.176*x,.009,.122,.109),
       (.329,.169*x,.007,.14,.126),(.383,.165*x,.013,.129,.108),
       (.462,.154*x,.009,.114,.104),(.52,.146*x,.005,.124,.116),
       (.613,.139*x,.003,.144,.133),(.697,.130*x,0,.147,.128),
       (.774,.125*x,0,.128,.106),(.812,.124*x,0,.092,.073),
    ],pants,joint_blend(thigh,shin,.49,.19),.83)
    volume("Cargo pocket "+suffix,.253*x,-.044,.58,.058,.097,.11,pants,thigh,.50)
    line("Cargo pocket welt "+suffix,[(.297*x,-.125,.50),(.303*x,-.126,.64),
         (.289*x,-.11,.673)],.004,seam,thigh)
    loft("Structured boot "+suffix,[
      (.031,.182*x,-.070,.12,.181),(.065,.181*x,-.069,.134,.187),
      (.098,.180*x,-.059,.132,.172),(.128,.18*x,-.032,.118,.145),
      (.169,.18*x,.002,.103,.109),(.217,.18*x,.012,.097,.091),
      (.232,.18*x,.01,.094,.089),
    ],boot,fixed(shoe),.68)
    loft("Sculpted outsole "+suffix,[
      (.004,.184*x,-.071,.118,.179),(.013,.182*x,-.072,.136,.193),
      (.039,.182*x,-.072,.137,.193),(.051,.182*x,-.071,.125,.183),
    ],sole,fixed(shoe),.59)
    for offset in [-.179,-.108,-.01,.056]:
        volume("Tread block "+suffix,.294*x,offset,.019,.030,.030,.017,sole,shoe,.52)
    for z,y in [(.156,-.145),(.182,-.105),(.208,-.090)]:
        line("Boot strap seam "+suffix,[(.108*x,y+.018,z),(.182*x,y,z+.009),
             (.249*x,y+.013,z)],.008,gear_trim,shoe)
    if not RAINWEAR:
        strap=volume("Shoulder webbing "+suffix,.143*x,-.083,1.222,.044,.105,.089,web,"Chest",.60)
        strap.rotation_euler.y=side*.10
        volume("Shoulder hardware "+suffix,.146*x,-.175,1.193,.052,.023,.036,metal,"Chest",.55)
        for z in [.939,1.013]:
            volume("Side adjustment strap "+suffix,.19*x,-.102,z,.045,.082,.028,web,"Chest",.61)
            volume("Side buckle "+suffix,.214*x,-.162,z,.037,.028,.029,metal,"Chest",.52)

if not RAINWEAR:
    for i,path in enumerate(besuto_strokes):
        line("Back ベスト stroke "+str(i), [(-x,.184,z) for x,z in path], .0034,white,"Chest")
    volume("Original green mark",-.106,.184,1.106,.007,.005,.007,green,"Chest")

# Retarget the garment panels, accessories and skeleton in the same rest space.
# Keep the soles at zero and the crown just under 1.9 metres.
def fighter_fit(point, region):
    x,y,z = point
    if region == "Head":
        return x*.49,y*.50-.025,1.555+(z-1.29)*.52
    if region.startswith(("UpperArm","Forearm","Hand")):
        # Long sleeves, with a separate glove volume at the wrist.
        height = 1.455 + (max(z,1.031)-1.212)*1.78 + (max(min(z,1.031),.838)-1.031)*1.39 + min(0,z-.838)*.80
        center = (.253 + .13*max(0,min(1,(1.212-z)/.374))) * (1 if x>0 else -1)
        return center*.84+(x-center)*.76,y*.76,height
    if region.startswith(("Thigh","Shin","Boot")):
        height = min(z,.19)*.78 + max(0,z-.19)*1.415
        taper = .76 + .10*max(0,1-abs(z-.63)/.2)
        return x*taper,y*.83,height
    height = .969+(z-.77)*1.10
    chest = max(0,min(1,(z-.89)/.27))
    return x*(.74+.18*chest),y*(.74+.12*chest),height

for obj in rig.children:
    if obj.type != "MESH":
        continue
    region = obj.vertex_groups[0].name
    for vertex in obj.data.vertices:
        vertex.co = fighter_fit(vertex.co,region)
    obj.data.update()
    # Curved facial patches stay on the mask surface as the lids meet.
    if RAINWEAR and obj.name.startswith(("Visible eye","Brown iris","Pupil","Eye catchlight","Upper eyelid","Expressive eyebrow")):
        obj.shape_key_add(name="Basis")
        brow=obj.name.startswith("Expressive")
        for key in (["Focus","Lift"] if brow else ["Blink"] + (["Left","Right"] if obj.name.startswith(("Brown iris","Pupil","Eye catchlight")) else [])):
            shape=obj.shape_key_add(name=key)
            for v in shape.data:
                x,y,z=v.co
                u=x/.49
                h=(z-1.555)/.52+1.29
                depth=face_depth(u,h)
                if key=="Blink":
                    h=1.612+.009*(abs(u)-.103)/.063 + .012*(h-1.612)
                elif key=="Focus":
                    h-=.025*(.17-abs(u))/.13
                elif key=="Lift":
                    h+=.016
                else:
                    u+=.016 if key=="Right" else -.016
                v.co=(u*.49,y+.50*(face_depth(u,h)-depth),1.555+(h-1.29)*.52)

bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode="EDIT")
for joint in rig.data.edit_bones:
    start,end = fighter_fit(joint.head,joint.name),fighter_fit(joint.tail,joint.name)
    joint.head,joint.tail = start,end
bpy.ops.object.mode_set(mode="OBJECT")

rig.animation_data_create()
bpy.context.scene.render.fps = 24
# Contact, compression, pass, lift, opposite contact, push, fold, reach.
# Each row keys thigh, knee, ankle, humerus, elbow, hip drop and shoulder roll.
cycles={
    "Walk":[(.39,.16,-.22,-.25,.27,-.012,.044),
            (.28,.32,-.035,-.19,.24,-.018,.064),
            (.01,.16,.07,-.07,.29,.006,.022),
            (-.18,.12,.06,.13,.38,.012,-.025),
            (-.34,.17,.14,.22,.46,-.012,-.044),
            (-.29,.53,.32,.18,.39,-.018,-.064),
            (.09,.73,.24,.03,.33,.006,-.022),
            (.41,.49,-.02,-.18,.29,.012,.025)],
    "Run":[(.48,.32,-.14,-.48,.96,-.01,.095),
           (.22,.63,.02,-.36,.82,-.026,.102),
           (-.19,.45,.13,-.22,.89,.002,.034),
           (-.50,.33,.36,.11,1.08,.026,-.067),
           (-.57,.76,.55,.36,1.2,-.01,-.095),
           (-.12,1.35,.44,.33,1.32,-.026,-.102),
           (.55,1.42,.25,.055,1.24,.002,-.034),
           (.82,.98,.06,-.34,1.05,.026,.067)]
}

def pose(name, x=0, y=0, z=0):
    rig.pose.bones[name].rotation_euler=(x,y,z)

for name,spacing in [("Idle",8),("Walk",4),("Run",3)]:
    action=bpy.data.actions.new(name)
    rig.animation_data.action=action
    for k in range(9):
        frame=1+k*spacing
        for b in rig.pose.bones:
            b.rotation_mode="XYZ"
            b.rotation_euler=(0,0,0)
            b.location=(0,0,0)
        if name=="Idle":
            phase=2*pi*k/8
            pose("Chest",.028,0,.017*sin(phase))
            pose("Head",-.025+.021*cos(phase),.04*sin(phase),-.016*sin(phase))
            rig.pose.bones["Hips"].location.y=.005*cos(phase)
            for suffix in ["L","R"]:
                pose("Forearm."+suffix,-.15)
        else:
            cycle=cycles[name]
            drop,roll=cycle[k%8][-2:]
            rig.pose.bones["Hips"].location.y=drop
            pose("Hips",0,-.55*roll,.25*roll)
            pose("Spine",.035 if name=="Run" else .009,.47*roll,-.36*roll)
            pose("Chest",.044 if name=="Run" else .013,.77*roll,.21*roll)
            pose("Neck",-.025,-.52*roll,-.1*roll)
            for side,suffix in [(-1,"L"),(1,"R")]:
                thigh,knee,foot,arm,elbow,_,_=cycle[(k+(4 if side>0 else 0))%8]
                pose("Clavicle."+suffix,arm*.115,0,-side*roll*.4)
                pose("Thigh."+suffix,thigh)
                pose("Shin."+suffix,-knee)
                pose("Boot."+suffix,foot)
                pose("UpperArm."+suffix,-arm,0,side*.038)
                pose("Forearm."+suffix,-elbow)
        for b in rig.pose.bones:
            b.keyframe_insert("rotation_euler",frame=frame)
        rig.pose.bones["Hips"].keyframe_insert("location",frame=frame)
    track=rig.animation_data.nla_tracks.new()
    track.name=name
    track.strips.new(name,1,action)
    rig.animation_data.action=None
    track.mute=True

# Original performance keys at 24 fps. Values are spine pitch, rib twist,
# neck pitch, head yaw, shoulder lift, and left/right arm reach in radians.
gestures = {
    "Spring":[(1,0,0,0,0,0,0,0),(3,.18,-.04,-.08,.03,-.06,-.31,-.36),
              (7,-.09,.1,.015,-.06,.16,.85,.64),(10,-.04,.08,.03,-.05,.18,.91,.71),
              (13,.035,0,.07,.04,.07,.42,.33),(16,.21,-.05,-.03,.05,-.02,.12,.16),
              (18,0,0,0,0,0,0,0)],
    "Study":[(1,0,0,0,0,0,0,0),(10,-.035,.04,-.05,.13,.02,0,0),
             (30,.08,-.11,.16,-.18,.07,.32,.66),(53,.06,-.08,.12,-.12,.05,.31,.62),
             (68,.065,-.075,.14,-.06,.055,.3,.64),(96,.045,-.04,.08,.02,.04,.24,.58)],
    "Compose":[(1,0,0,0,0,0,0,0),(14,.025,-.03,.06,.08,.08,.08,.05),
               (34,-.065,.065,-.06,-.22,-.06,-.31,-.34),(62,-.05,.04,-.04,-.15,-.04,-.28,-.3),
               (96,-.045,-.02,-.02,.16,-.035,-.28,-.3)],
    "Loosen":[(1,0,0,0,0,0,0,0),(14,.05,.14,.12,-.18,.11,.42,.24),
              (33,-.065,-.19,-.04,.14,.18,.96,.66),(52,.02,-.22,.06,.19,.13,.91,.61),
              (78,-.03,.12,-.09,-.16,.055,.54,.38),(96,0,0,0,0,0,0,0)],
    "Guard":[(1,.025,-.06,.08,.05,.075,.54,.49),(18,.04,.025,.115,-.03,.055,.46,.44),
             (33,.012,.055,.06,-.04,.085,.58,.51),(56,.025,-.06,.08,.05,.075,.54,.49)]
}
for name,keys in gestures.items():
    action=bpy.data.actions.new(name)
    rig.animation_data.action=action
    for frame,bend,twist,nod,look,lift,left,right in keys:
        for b in rig.pose.bones:
            b.rotation_euler=(0,0,0)
            b.location=(0,0,0)
        pose("Spine",bend,twist*.38)
        pose("Chest",bend*.35,twist*.62)
        pose("Neck",nod,look*.4)
        pose("Head",nod*.4,look*.6)
        for sign,suffix,angle in [(-1,"L",left),(1,"R",right)]:
            pose("Clavicle."+suffix, lift,0,sign*twist*.25)
            pose("UpperArm."+suffix,-angle)
            pose("Forearm."+suffix,-abs(angle)*1.3)
        for b in rig.pose.bones:
            b.keyframe_insert("rotation_euler",frame=frame)
    track=rig.animation_data.nla_tracks.new()
    track.name=name
    track.strips.new(name,1,action)
    rig.animation_data.action=None
    track.mute=True

bpy.context.scene.frame_set(1)
for b in rig.pose.bones:
    b.rotation_euler=(0,0,0)
    b.location=(0,0,0)
bpy.ops.object.select_all(action="DESELECT")
rig.select_set(True)
bpy.context.view_layer.objects.active=rig
for track in rig.animation_data.nla_tracks:
    track.mute=False
OUTPUT.parent.mkdir(parents=True,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(OUTPUT),export_format="GLB",export_animation_mode="NLA_TRACKS")
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(OUTPUT.with_suffix(".blend")))
