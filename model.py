import bpy as b, random as r, math, json, gzip, os
from math import *
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree
b.ops.wm.read_factory_settings(use_empty=True)
r.seed(72)
noise.seed_set(71)
out={}
def save(obj,name,col=None,uv=None):
 m=obj.data
 m.calc_loop_triangles()
 xyz=[[round(a,5) for a in v.co] for v in m.vertices]
 out[name]=dict(p=xyz,i=[list(f.vertices) for f in m.loop_triangles],c=col,u=uv)
 print(name,len(xyz),flush=True)
def mesh(name,p,f,uv):
 m=b.data.meshes.new(name);m.from_pydata(p,[],f);m.update()
 ob=b.data.objects.new(name,m);b.context.collection.objects.link(ob)
 save(ob,name,uv=uv)
 return ob
def surface(name,n,k,fn):
 p=[];f=[];uv=[]
 for j in range(k+1):
  for i in range(n+1):
   u=i/n;v=j/k
   p.append(fn(u,v));uv.append([round(u,5),round(v,5)])
   a=j*(n+1)+i
   if j and i:f.append((a-n-2,a-n-1,a,a-1))
 return mesh(name,p,f,uv)
def bucket(u,v):
 a=tau*(u-.5);rad=.85+.24*v
 return rad*sin(a),-rad*cos(a),2*v-1.18
surface('Tub',96,5,bucket)
def bag(u,v):
 x=2*u-1;t=2*v-1
 h=max(0,1-abs(t)**5/0.59)**.62
 edge=abs(x)**4
 crease=(.033*sin(23*x+6*t)+.025*sin(35*x-11*t)+.015*cos(64*x+t*5))*abs(t)**3
 fold=.025*sin(27*t+10*x)*edge+.012*sin(x*11+t*7)
 seam=.005*sin(260*v) if abs(t)>.91 else 0
 y=(.01+.49*h*max(0,1-x*x)**.55+seam+(fold+crease)*h*(1-edge))
 return x*(.99-.09*h+.014*sin(t*9)*edge),-y,1.32*t+.016*sin(145*x)*abs(t)**80
surface('Pouch',108,104,bag)
def kernel():
 parts=[]
 def ball(x,y,z,scale):
  b.ops.mesh.primitive_ico_sphere_add(subdivisions=2,location=(x,y,z))
  ob=b.context.object;ob.scale=scale;ob.rotation_euler=[r.random()*pi for a in range(3)];parts.append(ob)
 ball(0,0,0,(.61,.57,.56))
 for j in range(7):
  a=j*2.4;z=1-2*(j+.5)/7
  p=Vector((cos(a)*sqrt(1-z*z),sin(a)*sqrt(1-z*z),z))*r.uniform(.48,.7)
  ball(*p,(r.uniform(.34,.5),.34,.46))
  for l in range(5):
   q=p+Vector([r.uniform(-.26,.26) for _ in range(3)])
   ball(*q,(.22,.24,.19))
 for o in parts:o.select_set(True)
 b.context.view_layer.objects.active=parts[0];b.ops.object.join();ob=b.context.object
 b.ops.object.transform_apply(location=True,rotation=True,scale=True)
 m=ob.data;m.remesh_voxel_size=.034;b.ops.object.voxel_remesh()
 def mod(t,**kw):
  md=ob.modifiers.new(t,t)
  for key,val in kw.items():setattr(md,key,val)
  b.ops.object.modifier_apply(modifier=md.name)
 mod('SMOOTH',iterations=4,factor=.65)
 for v in m.vertices:
  p=v.co.copy()
  v.co+=v.normal*(.115*noise.noise(p*4)+.044*noise.noise(p*13)+.022*noise.noise(p*26))
 m.update()
 def bake(name):
  tree=BVHTree.FromPolygons([v.co for v in m.vertices],[f.vertices[:] for f in m.polygons])
  colors=[]
  dirs=[Vector((cos(a*2.4)*sqrt(1-(a/10)**2),sin(a*2.4)*sqrt(1-(a/10)**2),a/10)) for a in range(-9,10)]
  for v in m.vertices:
   p=v.co;normal=v.normal
   oc=sum(tree.ray_cast(p+normal*.004,d,.6)[0] is not None for d in dirs if d.dot(normal)>.04)/9
   spot=noise.noise(p*5)+noise.noise(p*17)*.4
   toast=max(0,min(1,(.77-p.length)*4+spot*.59+oc*.86))
   light=(1-.54*oc)*(.97+.08*noise.noise(p*12))
   colors.append([round(255*min(1,max(0,light*c))) for c in (1-.54*toast**3,.91-.76*toast,.65-.62*toast**.7)])
  save(ob,name,colors)
 bake('Pop')
 mod('DECIMATE',ratio=.048)
 bake('Small')
kernel()
with gzip.open('snack.json.gz','wt',compresslevel=9) as f:json.dump(out,f,separators=(',',':'))
