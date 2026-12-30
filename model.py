"""Run python model.py or blender -b -t 2 -P model.py in the game directory."""
from math import sin,cos,tau
import json,struct
from pathlib import Path
parts={}
pivots={'Hull':(0,0,0),'Steer':(-.39,.85,-.28)}
part='Hull'
def face(m,*points):
    buf=parts.setdefault((part,m),[])
    for i in range(2,len(points)):
        buf.extend((points[0],points[i-1],points[i]))
def loft(m,rings,cap=True):
    for a,b in zip(rings,rings[1:]):
        for i in range(len(a)):face(m,a[i-1],a[i],b[i],b[i-1])
    if cap:
        face(m,*rings[0][::-1])
        face(m,*rings[-1])
def box(m,x,y,z,w,h,d,a=0):
    loft(m,[[(x+i*w/2*cos(a)-j*h/2*sin(a),y+j*h/2*cos(a)+i*w/2*sin(a),z+k*d/2) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]] for k in [-1,1]])
def tube(m,p,q,r,n=10):
    from math import hypot
    def cross(a,b):return [a[i-2]*b[i-1]-a[i-1]*b[i-2] for i in range(3)]
    def unit(a):return [v/hypot(*a) for v in a]
    a=unit([v-u for u,v in zip(p,q)])
    b=unit(cross(a,[0,1,0] if abs(a[1])<.9 else [1,0,0]))
    c=cross(a,b)
    loft(m,[[tuple(v+r*(s*cos(i*tau/n)+t*sin(i*tau/n)) for v,s,t in zip(o,b,c)) for i in range(n)] for o in [p,q]])
paint='ed1439'
dark='111322'
metal='99a7c5'
carbon='24263b'
tail='ff1642'
led='96feff'
glass='20345b'
# z, half width, belt height, central deck height
sections=[(-2.32,.78,.46,.46),(-2.2,.95,.59,.51),(-1.86,1,.72,.56),(-1.48,1,.79,.62),(-1,.94,.72,.68),(-.45,.925,.67,.67),(.35,.94,.68,.66),(.94,1,.82,.70),(1.44,1.04,.87,.78),(1.92,1.02,.81,.78),(2.18,.94,.76,.74)]
rings=[]
for z,w,h,d in sections:
    half=[(.93*w,.16),(w,.28),(w*.99,h-.09),(.94*w,h),(.78*w,h+.015),(.59*w,d)]
    rings.append([(s*x,y,z) for s in [1,-1] for x,y in (half if s==1 else half[::-1])])
loft(paint,rings)
canopy=[(-1.04,.85,.69),(-.17,.70,1.19),(.14,.69,1.235),(.57,.69,1.22),(.86,.735,1.15),(1.65,.835,.78)]
for i,((z,w,h),(Z,W,H)) in enumerate(zip(canopy,canopy[1:])):
    face(glass if i in [0,4] else paint,(-w,h,z),(w,h,z),(W,H,Z),(-W,H,Z))
    for s in [-1,1]:
        face(glass,(s*w,h,z),(s*W,H,Z),(s*.88,.69,Z),(s*.88,.69,z))
        tube(paint,(s*w,h,z),(s*W,H,Z),.032)
for s in [-1,1]:
    tube(dark,(s*.732,1.15,.86),(s*.9,.69,.88),.05)
    tube(dark,(s*.85,.74,-.6),(s*1.08,.83,-.62),.025)
    box(paint,s*1.09,.85,-.64,.21,.1,.145)
    box(metal,s*1.09,.85,-.564,.18,.072,.01)
    box(dark,s*.98,.165,0,.12,.11,3.9)
    face(dark,(s*.955,.24,-.62),(s*1.012,.64,.92),(s*1.01,.22,.9))
    tube(paint,(s*.955,.2,-.67),(s*1.02,.64,.94),.026)
    for j in range(2):
        tube(led,(s*.38,.44-j*.056,-2.329),(s*.785,.478-j*.056,-2.325),.019)
    tube(led,(s*.785,.48,-2.325),(s*.956,.607,-2.14),.023)
    box(dark,s*.71,.294,-2.33,.21,.135,.04)
    box(dark,s*.65,.32,2.19,.42,.19,.09)
    for j in [.55,.73]:
        tube(metal,(s*j,.31,2.23),(s*j,.31,2.29),.078,24)
        tube(dark,(s*j,.31,2.28),(s*j,.31,2.296),.062,24)
    for j in range(6):box(tail,s*(.56+.055*j),.535,2.212,.027,.09,.025,-s*.54)
    box(carbon,s*.39,.68,.29,.51,.18,.55)
    box(dark,s*.39,.86,.56,.49,.52,.15)
    box(carbon,s*.39,1.09,.57,.31,.17,.14)
    for j in [-1,1]:box(paint,s*.39+j*.2,.87,.465,.04,.36,.04)
box(dark,0,.17,-2.17,1.91,.075,.46)
box(dark,0,.305,-2.328,1.03,.17,.04)
box(dark,0,.572,2.185,1.87,.23,.04)
box(tail,0,.635,2.213,1.76,.036,.02)
box(dark,0,.17,2,1.95,.1,.54)
for i in range(-3,4):box(carbon,.13*i,.17,2.17,.035,.24,.26)
for i in range(6):box(dark,0,.805+i*.048,1.64-i*.1,1.31,.038,.102)
box(dark,0,.747,-.716,1.73,.16,.42)
box(carbon,0,.69,0,.23,.15,1)
box(dark,-.39,.854,-.537,.54,.17,.08)
for i in range(21):box(led if i<15 else tail,-.605+i*.021,.89,-.492,.014,.034,.012)
box(led,0,.786,-.49,.19,.112,.015)
part='Steer'
for i in range(36):
    def rim(j):return (-.39+.18*cos(j*tau/36),.85+.164*sin(j*tau/36),-.28-.033*sin(j*tau/36))
    tube(dark if i!=9 else tail,rim(i),rim(i+1),.021)
for i in [0,18,27]:tube(carbon,pivots[part],rim(i),.025)
tube(dark,(-.39,.85,-.51),(-.39,.85,-.25),.068,24)
for s in [-1,1]:
    for z in [-1.48,1.44]:
        part='Wheel%d%d'%(s,z)
        pivots[part]=(s*1.005,.372,z)
        def axle(m,r,a,b):tube(m,(s*a,.372,z),(s*b,.372,z),r,40)
        axle('080912',.372,.81,1.073)
        axle(metal,.289,1.073,1.08)
        axle(dark,.27,1.08,1.086)
        axle(carbon,.192,1.086,1.09)
        for i in range(10):
            a=i*tau/10
            tube(metal,(s*1.11,.372,z),(s*1.094,.372+.274*cos(a),z+.274*sin(a)),.016,6)
        axle(dark,.069,1.1,1.123)
        axle(paint,.033,1.123,1.13)

data=bytearray()
doc=dict(asset=dict(version='2.0'),scenes=[dict(nodes=[])],scene=0,nodes=[],meshes=[],materials=[],accessors=[],bufferViews=[])
def add(k,v):
    doc[k].append(v)
    return len(doc[k])-1
def color(m):return [(v/255)**2.2 for v in bytes.fromhex(m)]
for name,pivot in pivots.items():
    prim=[]
    for (group,m),points in parts.items():
        if group!=name:continue
        mat=dict(name=m,doubleSided=True,pbrMetallicRoughness=dict(baseColorFactor=color(m)+[.4 if m==glass else 1],metallicFactor=.38,roughnessFactor=.28))
        if m in [led,tail]:mat['emissiveFactor']=color(m)
        if m==glass:mat['alphaMode']='BLEND'
        v=[tuple(a-b for a,b in zip(p,pivot)) for p in points]
        view=add('bufferViews',dict(buffer=0,byteOffset=len(data),byteLength=len(v)*12))
        for p in v:data.extend(struct.pack('<3f',*p))
        pos=add('accessors',dict(bufferView=view,type='VEC3',componentType=5126,count=len(v),min=list(map(min,zip(*v))),max=list(map(max,zip(*v)))))
        prim.append(dict(attributes=dict(POSITION=pos),material=add('materials',mat)))
    doc['scenes'][0]['nodes'].append(add('nodes',dict(name=name,translation=pivot,mesh=add('meshes',dict(primitives=prim)))))
doc['buffers']=[dict(byteLength=len(data))]
j=json.dumps(doc,separators=(',',':')).encode()
j+=b' '*(-len(j)%4)
out=Path(__file__).resolve().parent
(out/'vortex.glb').write_bytes(struct.pack('<4sIII4s',b'glTF',2,len(j)+len(data)+28,len(j),b'JSON')+j+struct.pack('<I4s',len(data),b'BIN\0')+data)
print(len(data)//36,'triangles')
try:import bpy
except ImportError:pass
else:
    scene=bpy.data.scenes.new('Vortex')
    bpy.context.window.scene=scene
    for group,p in pivots.items():
        root=bpy.data.objects.new(group,None)
        scene.collection.objects.link(root)
        root.location=p[0],-p[2],p[1]
        for (g,m),v in parts.items():
            if g!=group:continue
            mesh=bpy.data.meshes.new(g+m)
            mesh.from_pydata([(x-p[0],p[2]-z,y-p[1]) for x,y,z in v],[],[(i,i+1,i+2) for i in range(0,len(v),3)])
            ob=bpy.data.objects.new(g+m,mesh)
            scene.collection.objects.link(ob)
            ob.parent=root
            mat=bpy.data.materials.new(m)
            mat.use_nodes=True
            bs=mat.node_tree.nodes.get('Principled BSDF')
            bs.inputs['Base Color'].default_value=color(m)+[1]
            if m in (led,tail):
                bs.inputs['Emission Color'].default_value=color(m)+[1]
                bs.inputs['Emission Strength'].default_value=2
            if m==glass:bs.inputs['Alpha'].default_value=.4
            mesh.materials.append(mat)
    bpy.ops.export_scene.gltf(filepath=str(out/'blender-vortex.glb'),use_active_scene=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'Vortex.blend'),copy=True)
