"""Original CT Quest atlas. Run Blender (no third-party assets):
blender -b -t 4 --python tools/worlds/build_atlas.py -- src/assets/atlas
Optional grade argument 3, 4, or 5. Blender units use Z up; glTF converts to Y up.
"""
import bpy, bmesh, math, random, sys, json
from pathlib import Path
from collections import defaultdict
from mathutils import Vector, Matrix, Euler
from math import sin, cos, pi

out = Path(sys.argv[sys.argv.index('--')+1]).resolve()
out.mkdir(parents=True, exist_ok=True)
grades = [int(sys.argv[-1])] if sys.argv[-1] in ('3','4','5') else [3,4,5]
def linear(c):
    return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
PALETTES={
  3: dict(grass='79bd63',grass2='88c96d',rock='aa8064',rock2='d6a77e',sand='ffe0a2',leaf='238e73',leaf2='67c784',leaf3='b9e46b',roof='ed7050',yellow='ffc64e',tech='7a75cb',water='44c9c2',sky='96dce1'),
  4: dict(grass='4cbda0',grass2='65c7a8',rock='7b8f95',rock2='a6b8ae',sand='ffe4bb',leaf='167f7e',leaf2='4ecab0',leaf3='c4e78b',roof='f18b58',yellow='ffd475',tech='5279c9',water='51c5e7',sky='8bd9ed'),
  5: dict(grass='91baad',grass2='9ec7b0',rock='746f9d',rock2='aca0ca',sand='f6e0c0',leaf='417e93',leaf2='77bcb7',leaf3='c5dca6',roof='bc6388',yellow='ffd588',tech='7364bc',water='77d6e4',sky='a6c4ed')}
COMMON=dict(cream='fff0cf',white='fff9e9',dark='274257',wood='986447',woodlight='e6b881',terra='ce7948',coral='ff886f',pink='ef9bc5',blue='409fc0',glass='8ddde5',navy='314b77',violet='a47bce',red='d9575c',gold='dda143',foam='e9f9ed',charcoal='213c46',flower='fbd85d',inside='45666c',window='437b9c')
def template(kind):
    bm=bmesh.new()
    if kind=='cube':
        bmesh.ops.create_cube(bm,size=2)
        # Small sculpted fillet on all box edges, not sharp primitive boxes.
        bmesh.ops.bevel(bm,geom=list(bm.edges),offset=.16,segments=2,affect='EDGES')
    elif kind=='sphere':
        bmesh.ops.create_uvsphere(bm,u_segments=14,v_segments=8,radius=1)
    elif kind=='ico':
        bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1)
    elif kind=='cyl':
        bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=16,radius1=1,radius2=1,depth=2)
    elif kind=='cone':
        bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=12,radius1=1,radius2=.05,depth=2)
    bm.verts.index_update()
    vs=[v.co.copy() for v in bm.verts]
    fs=[tuple(v.index for v in f.verts) for f in bm.faces]
    bm.free()
    return vs,fs
T={k:template(k) for k in ('cube','sphere','ico','cyl','cone')}
def torus(r=1,t=.15,n=32,m=8):
    vs=[];fs=[]
    for i in range(n):
        a=i*2*pi/n
        for j in range(m):
            b=j*2*pi/m
            vs.append(Vector(((r+t*cos(b))*cos(a),(r+t*cos(b))*sin(a),t*sin(b))))
    for i in range(n):
        for j in range(m):fs.append((i*m+j,((i+1)%n)*m+j,((i+1)%n)*m+(j+1)%m,i*m+(j+1)%m))
    return vs,fs
T['ring']=torus()

class World:
    def __init__(self,g):
        self.g=g;self.r=random.Random(803+g);self.colors=COMMON|PALETTES[g];self.b=defaultdict(lambda:[[],[]]);self.origins={};self.meta={}
    def add(self,kind,loc,scale,mat,rot=(0,0,0),group='Static',smooth=True):
        vs,fs=T[kind] if isinstance(kind,str) else kind
        loc=Vector(loc)-Vector(self.origins.get(group,(0,0,0)))
        rot=rot.to_matrix() if isinstance(rot,Euler) else Euler(rot).to_matrix()
        verts,faces=self.b[(group,mat,smooth)]
        base=len(verts)
        verts.extend(tuple(rot@Vector((v[0]*scale[0],v[1]*scale[1],v[2]*scale[2]))+loc) for v in vs)
        faces.extend(tuple(base+i for i in f) for f in fs)
    def box(self,x,y,z,w,d,h,m,**kw): self.add('cube',(x,y,z),(w/2,d/2,h/2),m,**kw)
    def ball(self,x,y,z,s,m,**kw): self.add('sphere',(x,y,z),(s,s,s),m,**kw)
    def ell(self,x,y,z,s,m,**kw): self.add('sphere',(x,y,z),s,m,**kw)
    def cyl(self,x,y,z,r,h,m,**kw): self.add('cyl',(x,y,z),(r,r,h/2),m,**kw)
    def cone(self,x,y,z,r,h,m,**kw): self.add('cone',(x,y,z),(r,r,h/2),m,**kw)
    def ring(self,x,y,z,r,m,**kw): self.add('ring',(x,y,z),(r,r,r),m,**kw)
    def rod(self,a,b,r,m,group='Static'):
        v=Vector(b)-Vector(a);mid=(Vector(a)+Vector(b))*.5
        self.add('cyl',mid,(r,r,v.length*.5),m,rot=v.to_track_quat('Z','Y').to_euler(),group=group)
    def organic(self,x,y,rx,ry,top,seed,small=False):
        r=random.Random(seed);n=34 if not small else 18
        angles=[2*pi*i/n for i in range(n)]
        shape=[1+.08*sin(a*3+.9)+.06*cos(a*5+seed)+r.uniform(-.035,.035) for a in angles]
        # Layered scalloped shore, vertical rock stratum, green cap.
        rings=[(.67,-1.9),(.85,-1.38),(1,-.68),(1.04,-.27),(1.0,top-.12),(.92,top),(.60,top+.015),(.25,top+.02)]
        vs=[]
        for j,(s,z) in enumerate(rings):
            for i,a in enumerate(angles):
                f=s*shape[i]
                vs.append(Vector((x+rx*f*cos(a),y+ry*f*sin(a),z+(r.uniform(-.075,.075) if j<4 else 0))))
        for j in range(len(rings)-1):
            for i in range(n):
                k=(i+1)%n
                col=('rock' if (i+j)%4 else 'rock2') if j<2 else ('rock2' if j==2 else 'sand' if j<4 else 'grass' if (i+j)%5 else 'grass2')
                v=[vs[j*n+i],vs[j*n+k],vs[(j+1)*n+k],vs[(j+1)*n+i]]
                self.add((v,[(0,1,2,3)]),(0,0,0),(1,1,1),col,smooth=False)
        last=vs[-n:]+[Vector((x,y,top+.02))]
        self.add((last,[(i,(i+1)%n,n) for i in range(n)]),(0,0,0),(1,1,1),'grass',smooth=False)
        # Small, rounded rocks around the shoreline, mixed sizes.
        for i in range(0,n,3):
            a=angles[i];f=shape[i]*.97
            self.add('ico',(x+rx*cos(a)*f,y+ry*sin(a)*f,-.11),(r.uniform(.18,.4),r.uniform(.18,.34),r.uniform(.14,.27)),'rock2')
    def ribbon(self,points,w,z,m):
        vs=[]
        for i,(x,y) in enumerate(points):
            a=Vector(points[max(0,i-1)]);b=Vector(points[min(len(points)-1,i+1)])
            v=(b-a).normalized();vs.extend([Vector((x-v.y*w/2,y+v.x*w/2,z)),Vector((x+v.y*w/2,y-v.x*w/2,z))])
        self.add((vs,[(i*2,i*2+1,i*2+3,i*2+2) for i in range(len(points)-1)]),(0,0,0),(1,1,1),m,smooth=False)
    def tree(self,x,y,z,s=1,pine=False):
        self.rod((x,y,z),(x+.06*s,y,z+.9*s),.105*s,'wood')
        if pine:
            for j in range(3):self.cone(x,y,z+(.53+j*.36)*s,(.58-j*.12)*s,.9*s,['leaf','leaf2','leaf3'][j])
        else:
            for dx,dy,dz,a,mat in [(-.27,0,.88,.45,'leaf'),(.22,-.09,1.02,.45,'leaf2'),(.02,.24,1.15,.47,'leaf2'),(.03,0,1.43,.37,'leaf3')]:
                self.ell(x+dx*s,y+dy*s,z+dz*s,(a*s,a*.9*s,a*1.07*s),mat)
            if self.g==3:
                for dx,dy in [(-.25,-.35),(.24,-.31)]:self.ball(x+dx*s,y+dy*s,z+1.02*s,.075*s,'coral')
    def flowers(self,x,y,z,n=3):
        for j in range(n):
            a=self.r.random()*2*pi;d=self.r.uniform(.03,.24);xx=x+cos(a)*d;yy=y+sin(a)*d
            self.rod((xx,yy,z),(xx,yy,z+.16),.023,'leaf')
            for k in range(4):
                a2=k*pi/2;self.ball(xx+.06*cos(a2),yy+.06*sin(a2),z+.17,.05,self.r.choice(['pink','white','yellow']))
            self.ball(xx,yy,z+.18,.044,'gold')
    def mushroom(self,x,y,z,s):
        self.cyl(x,y,z+.17*s,.11*s,.34*s,'cream')
        self.ell(x,y,z+.32*s,(.34*s,.34*s,.18*s),'coral')
        for a in (0,2.2,4.4):self.ball(x+.19*cos(a)*s,y+.19*sin(a)*s,z+.43*s,.045*s,'cream')
    def bridge(self,x,y):
        d=math.hypot(x,y);v=Vector((x/d,y/d));perp=Vector((-v.y,v.x))
        start=1.63;end=d-2.42
        ctr=lambda t:v*(start+t*(end-start))
        z=lambda t:.34+.22*sin(t*pi)
        n=max(7,int((end-start)/.19))
        for i in range(n+1):
            t=i/n;p=ctr(t)
            self.box(p.x,p.y,z(t),.97,.22,.11,'woodlight' if i%3 else 'wood',rot=(0,0,math.atan2(-v.x,v.y)))
        for side in (-1,1):
            old=None
            for j in range(9):
                t=j/8;p=ctr(t)+perp*side*.47
                height=z(t)+.42
                if j%2==0:self.rod((p.x,p.y,z(t)-.06),(p.x,p.y,height+.08),.053,'wood')
                if old:self.rod(old,(p.x,p.y,height),.035,'cream')
                old=(p.x,p.y,height)
        for t in (0,1):
            p=ctr(t)
            for side in (-1,1):
                q=p+perp*side*.55
                self.cyl(q.x,q.y,z(t)+.25,.085,.64,'wood');self.ball(q.x,q.y,z(t)+.63,.105,'gold')
    def window(self,x,y,z,w=.42,h=.53):
        self.box(x,y,z,w,.12,h,'cream')
        self.box(x,y-.07,z,w*.76,.07,h*.76,'window')
        self.box(x,y-.115,z,.045,.04,h*.78,'cream')
        self.box(x,y-.115,z,w*.78,.04,.04,'cream')
    def house(self,x,y,z,s=1,roof='roof'):
        self.box(x,y,z+.57*s,1.45*s,1.1*s,1.13*s,'cream')
        # Custom gabled roof, overhang and contrasting ridge.
        v=[Vector(a) for a in [(-.83,-.65,0),(.83,-.65,0),(.83,.65,0),(-.83,.65,0),(0,-.65,.60),(0,.65,.60)]]
        f=[(0,1,4),(2,3,5),(0,4,5,3),(1,2,5,4),(0,3,2,1)]
        self.add((v,f),(x,y,z+1.06*s),(s,s,s),roof,smooth=False)
        self.rod((x,y-.7*s,z+1.68*s),(x,y+.7*s,z+1.68*s),.055*s,'cream')
        for sign in (-1,1):
            for i in range(1,4):
                xx=x+sign*.83*s*i/4;hh=z+1.66*s-.6*s*i/4
                self.rod((xx,y-.67*s,hh),(xx,y+.67*s,hh),.027*s,'terra')
        self.box(x,y-.57*s,z+.36*s,.39*s,.14*s,.72*s,'wood')
        self.window(x+.49*s,y-.57*s,z+.64*s,.36*s,.42*s)
        self.window(x-.49*s,y-.57*s,z+.64*s,.36*s,.42*s)
        self.box(x+.46*s,y+.24*s,z+1.52*s,.23*s,.24*s,.65*s,'terra')
        self.box(x+.46*s,y+.24*s,z+1.86*s,.33*s,.33*s,.12*s,'cream')
    def maths(self,x,y,z):
        g=self.g
        # Puzzle Palace: stepped terraces, giant counting/geometry sculpture and a welcoming arch.
        self.box(x,y,z+.11,4.4,3.3,.22,'sand')
        self.box(x,y+.22,z+.29,3.5,2.6,.19,'cream')
        if g==3:
            self.box(x,y+.34,z+1.25,2.9,2.05,1.75,'cream')
            self.box(x,y+.34,z+2.15,3.1,2.3,.21,'roof')
            self.cone(x,y+.34,z+2.7,1.70,1.12,'roof')
            self.ball(x,y+.34,z+3.26,.14,'yellow')
            for a in (-1,1):
                self.cyl(x+a*1.55,y+.04,z+1.13,.52,1.72,'cream')
                self.cone(x+a*1.55,y+.04,z+2.21,.73,.95,'terra')
                self.ball(x+a*1.55,y+.04,z+2.72,.11,'gold')
            self.box(x,y-.75,z+.92,.76,.13,1.2,'wood')
            self.ring(x,y-.84,z+1.62,.35,'gold',rot=(pi/2,0,0))
            self.ball(x,y-.84,z+1.62,.27,'blue')
        elif g==4:
            for i in range(3):self.box(x,y+.4,z+.32+i*.39,3.1-i*.57,2.45-i*.4,.42,['cream','blue','yellow'][i])
            self.box(x,y+.4,z+1.75,1.75,1.4,.85,'cream')
            self.add('cube',(x,y+.4,z+2.55),(.75,.75,.75),'yellow',rot=(.47,.27,.65))
            self.ring(x,y+.4,z+2.52,1.12,'blue',rot=(.8,.6,0))
            self.box(x,y-.95,z+.74,.7,.13,.95,'navy')
        else:
            self.cyl(x,y+.25,z+.7,1.50,.95,'cream')
            self.cyl(x,y+.25,z+1.25,1.6,.20,'navy')
            self.ell(x,y+.25,z+1.65,(1.35,1.35,.95),'tech')
            self.ring(x,y+.25,z+2.01,1.08,'gold',rot=(.35,.2,0))
            self.box(x,y-1.19,z+.63,.72,.14,.91,'navy')
            for a in range(8):
                t=a*pi/4;self.rod((x+1.21*cos(t),y+.25+1.21*sin(t),z+1.27),(x+.62*cos(t),y+.25+.62*sin(t),z+2.42),.043,'cream')
            self.ball(x,y+.25,z+2.65,.35,'glass')
        for dx in (-1.05,1.05):self.window(x+dx,y-.75,z+1.22,.42,.61)
        # Mosaic of tactile shape tiles leading to palace.
        for i in range(5):
            for j in range(2):self.box(x+(i-2)*.55,y-1.40-j*.39,z+.26,.46,.3,.09,['yellow','blue','coral','violet','white'][(i+j)%5])
        self.ell(x-2.25,y-.08,z+.35,(.38,.38,.20),'terra')
        self.ball(x-2.25,y-.08,z+.64,.31,'leaf3')
        self.ell(x+2.25,y-.08,z+.35,(.38,.38,.20),'terra')
        self.ball(x+2.25,y-.08,z+.64,.31,'leaf2')
    def robot(self,x,y,z,s=1):
        self.box(x,y,z+.52*s,.77*s,.61*s,.73*s,'cream')
        self.box(x,y,z+1.15*s,.98*s,.72*s,.79*s,'tech')
        self.box(x,y-.37*s,z+1.16*s,.79*s,.10*s,.53*s,'navy')
        for a in (-1,1):
            self.ell(x+a*.19*s,y-.435*s,z+1.21*s,(.105*s,.045*s,.13*s),'glass')
            self.ball(x+a*.51*s,y,z+1.18*s,.14*s,'gold')
            self.rod((x+a*.43*s,y,z+.69*s),(x+a*.65*s,y-.08*s,z+.38*s),.10*s,'navy')
            self.ball(x+a*.65*s,y-.08*s,z+.35*s,.13*s,'coral')
            self.box(x+a*.24*s,y-.04*s,z+.10*s,.31*s,.52*s,.22*s,'navy')
        self.box(x,y-.33*s,z+.54*s,.41*s,.07*s,.27*s,'glass')
        self.rod((x,y,z+1.54*s),(x,y,z+1.83*s),.045*s,'navy');self.ball(x,y,z+1.85*s,.14*s,'yellow')
    def tech(self,x,y,z):
        g=self.g
        self.box(x,y,z+.09,4.5,3.45,.18,'cream')
        self.cyl(x,y+.28,z+.82,1.55,1.25,'navy')
        self.cyl(x,y+.28,z+1.48,1.68,.17,'cream')
        self.ell(x,y+.28,z+1.79,(1.50,1.50,.95),'tech')
        # Ring ribs arching over the observatory dome.
        for i in range(12):
            a=i*2*pi/12
            pts=[(x+1.46*cos(a)*cos(j*pi/16),y+.28+1.46*sin(a)*cos(j*pi/16),z+1.78+.95*sin(j*pi/16)) for j in range(9)]
            for aa,bb in zip(pts,pts[1:]):self.rod(aa,bb,.033,'glass')
        self.box(x,y-1.25,z+.77,1.0,.15,1.32,'white')
        self.box(x,y-1.35,z+.77,.72,.1,1.12,'window')
        self.window(x-1.25,y-.87,z+.93,.42,.55);self.window(x+1.25,y-.87,z+.93,.42,.55)
        # Rotating radio telescope (local origin for animation).
        p=(x,y+.28,z+2.72);self.origins['Radar']=p
        self.rod((x,y+.28,z+2.43),p,.13,'navy')
        self.ell(x,y+.28,z+2.92,(.75,.28,.15),'cream',rot=(.65,0,.2),group='Radar')
        self.ring(x,y+.28,z+3.0,.48,'navy',rot=(.65,0,.2),group='Radar')
        self.rod((x,y+.28,z+2.9),(x,y+.08,z+3.47),.065,'navy',group='Radar');self.ball(x,y+.08,z+3.48,.12,'yellow',group='Radar')
        self.robot(x-1.91,y-.82,z+.15,.67 if g==5 else .85)
        for dx in (1.9,-1.9):
            self.box(x+dx,y+.9,z+.28,.72,.75,.26,'navy')
            self.box(x+dx,y+.9,z+.52,.86,.71,.15,'glass',rot=(.35,0,0))
        if g>=4:
            self.cyl(x+1.93,y-.73,z+.32,.32,.48,'navy')
            self.ball(x+1.93,y-.73,z+.65,.28,'glass')
            self.ring(x+1.93,y-.73,z+.64,.42,'gold',rot=(.8,0,0))
    def nature(self,x,y,z):
        g=self.g
        # A shimmering pond, stepping stones, sculpted reeds and forest canopy.
        self.ell(x-.22,y-.36,z+.06,(1.72,1.06,.12),'sand')
        self.ell(x-.22,y-.36,z+.11,(1.54,.91,.105),'water')
        for j in range(6):
            a=j*pi/3;self.add('ico',(x-.22+1.47*cos(a),y-.36+.87*sin(a),z+.18),(.23,.19,.13),'rock2')
        for j in range(4):
            xx=x-.98+j*.5;yy=y-.42+.11*sin(j)
            self.ell(xx,yy,z+.23,(.19,.17,.025),'leaf')
            self.ball(xx,yy,z+.28,.075,'pink')
        for xx,yy,s in [(-2.21,.95,1.17),(-1.38,1.44,.9),(.24,1.5,1.13),(-2.42,.18,.89),(2.32,.4,.76)]:
            self.tree(x+xx,y+yy,z,s,pine=g==4 and xx<0)
        if g==3:
            self.house(x+1.55,y-.2,z,.73,'leaf')
            for a in range(5):self.mushroom(x-2.1+a*.20,y-.7-.15*sin(a),z,.8)
        else:
            # Glass garden canopy: open arch ribs and roof panes, with visible planter beds.
            self.box(x+1.42,y+.06,z+.16,1.65,1.75,.22,'cream')
            for j in range(3):
                yy=y-.68+j*.74
                points=[(x+1.42+.77*cos(a*pi/12),yy,z+.36+1.02*sin(a*pi/12)) for a in range(13)]
                for a,b in zip(points,points[1:]):self.rod(a,b,.049,'white')
            for dx in (-.52,0,.52):
                self.box(x+1.42+dx,y+.06,z+.33,.33,1.2,.25,'wood')
                for j in range(5):self.ball(x+1.42+dx,y-.42+j*.26,z+.53,.12,'leaf3')
            self.rod((x+1.42,y-.68,z+1.40),(x+1.42,y+.8,z+1.40),.055,'glass')
        # A little duck on the pond (original sculpted figure).
        self.ell(x-.54,y-.77,z+.31,(.29,.18,.19),'yellow')
        self.ball(x-.35,y-.79,z+.48,.15,'yellow')
        self.ell(x-.21,y-.80,z+.45,(.11,.073,.055),'roof')
        self.ball(x-.31,y-.92,z+.52,.027,'dark')
    def workshop(self,x,y,z):
        g=self.g
        self.box(x,y,z+.1,4.1,3.2,.20,'sand')
        self.house(x-.65,y+.22,z+.18,1.34,'roof')
        # A workshop door and awning with alternating coloured cloth panels.
        self.box(x-.65,y-.57,z+.84,.81,.15,1.12,'navy')
        for j in range(6):
            self.box(x-1.17+j*.21,y-.99,z+1.46,.22,.75,.09,'cream' if j%2 else 'coral',rot=(.18,0,0))
        # Wind-powered invention tower, movable rotor faces front.
        wx=x+1.52;wy=y+.39
        self.cyl(wx,wy,z+.78,.36,1.5,'cream')
        self.cyl(wx,wy,z+1.59,.45,.18,'wood')
        self.cone(wx,wy,z+1.92,.56,.66,'roof')
        p=(wx,wy-.49,z+1.62);self.origins['Windmill']=p
        for i in range(4):
            t=i*pi/2+.3;dx=cos(t);dz=sin(t)
            self.rod(p,(p[0]+dx*1.03,p[1],p[2]+dz*1.03),.046,'wood',group='Windmill')
            self.box(p[0]+dx*.69,p[1],p[2]+dz*.69,.76,.12,.24,'cream' if g==3 else 'glass',rot=(0,-t,0),group='Windmill')
        self.ball(*p,.135,'gold',group='Windmill')
        for j in range(3):
            self.box(x+1.14+(j%2)*.52,y-1.13+j*.17,z+.28,.43,.43,.43,['coral','yellow','blue'][j],rot=(0,0,j*.38))
        # Tool table; independent visual landmark.
        self.box(x-.62,y-1.52,z+.47,1.4,.53,.14,'woodlight')
        for dx in (-.55,.55):
            self.box(x-.62+dx,y-1.52,z+.26,.12,.43,.45,'wood')
        self.box(x-.95,y-1.55,z+.62,.34,.27,.17,'blue')
        self.ball(x-.30,y-1.55,z+.64,.16,'gold')
    def waterfall(self,x,y,z):
        # A narrow curved stream coming out of the pond and flowing down the rock face.
        pts=[(x-.22,y-.94),(x-.17,y-1.28),(x+.06,y-1.58),(x+.04,y-1.94),(x-.16,y-2.32),(x-.12,y-2.78)]
        self.ribbon(pts,.35,z+.10,'water')
        a=pts[-1];vs=[];fs=[]
        for j in range(7):
            t=j/6;yy=a[1]-.28*sin(t*pi/2)-.12*t;hh=z+.10-1.57*t
            width=.19+.04*t;vs.extend([Vector((a[0]-width,yy,hh)),Vector((a[0]+width,yy,hh))])
            if j<6:fs.append((j*2,j*2+1,j*2+3,j*2+2))
        self.add((vs,fs),(0,0,0),(1,1,1),'water')
        for k in range(3):
            t=-.1+k*.1
            for j in range(5):
                self.rod((a[0]+t,a[1]-.13-.052*j,z+.03-j*.28),(a[0]+t,a[1]-.17-.045*j,z-.18-j*.28),.018,'foam')
        for i in range(5):self.ell(a[0]+(i-2)*.12,a[1]-.54,-1.16,(.14,.19,.025),'foam')
    def balloon(self,x,y,z):
        # Fabric balloon: separate curved gores produce a striped, sculptural silhouette.
        self.origins['Balloon']=(x,y,z)
        n=24;m=10
        for i in range(n):
            vs=[]
            for j in range(m+1):
                t=pi*j/m;r=sin(t)
                for a in (i*2*pi/n,(i+1)*2*pi/n):
                    vs.append(Vector((.80*r*cos(a),.80*r*sin(a),1.05*cos(t))))
            faces=[(2*j,2*j+1,2*j+3,2*j+2) for j in range(m)]
            self.add((vs,faces),(x,y,z),(1,1,1),['coral','yellow','cream','blue'][i//3%4],group='Balloon')
        self.cyl(x,y,z-1.03,.23,.18,'gold',group='Balloon')
        self.box(x,y,z-1.68,.48,.48,.38,'woodlight',group='Balloon')
        for dx in (-1,1):
            for dy in (-1,1):self.rod((x+dx*.24,y+dy*.24,z-1.48),(x+dx*.19,y+dy*.19,z-1.05),.025,'wood',group='Balloon')
    def grade_details(self):
        g=self.g
        self.waterfall(-5.7,-4.1,.22)
        if g==3:
            # Explorer balloon above the distant water, flower arch and lanterns.
            self.balloon(.25,6.55,3.18)
            for a in range(7):
                self.mushroom(-8.06+a*.27,-2.5+.10*sin(a),.22,.60+.12*(a%3))
            for i in range(5):
                self.ball(-7.5+i*.36,4.1-1.9,.41,.15,['red','yellow','blue','pink','violet'][i])
        elif g==4:
            # Creator Coast: a tall kinetic gear tower with a second, smaller gear.
            x,y=8.25,-3.25
            self.cyl(x,y,.72,.25,1.04,'navy')
            for size,dx,dz,col,group in [(.66,0,0,'gold','Gear'),(.40,.78,.32,'coral','GearSmall')]:
                self.origins[group]=(x+dx,y,1.57+dz)
                self.ring(x+dx,y,1.57+dz,size,col,rot=(pi/2,0,0),group=group)
                for i in range(12):
                    a=i*pi/6;self.box(x+dx+cos(a)*size,y,1.57+dz+sin(a)*size,.26*size/.66,.19,.23*size/.66,col,rot=(0,-a,0),group=group)
                for a in (0,pi/3,2*pi/3):
                    self.rod((x+dx+cos(a)*size,y,1.57+dz+sin(a)*size),(x+dx-cos(a)*size,y,1.57+dz-sin(a)*size),.045,'cream',group=group)
            # More engineering landmarks with crane and stacked shape blocks.
            x,y=6.95,6.06
            self.rod((x,y,.22),(x,y,2.2),.085,'gold')
            self.rod((x-.25,y,2.18),(x+.91,y,2.18),.075,'gold')
            self.rod((x+.79,y,2.18),(x+.79,y,1.35),.025,'navy')
            self.box(x+.79,y,1.16,.33,.33,.30,'blue')
        else:
            # Future Frontier: crystal outcrops, solar field and a model rocket on its launchpad.
            for x,y in [(-8.2,2.6),(-7.9,-5.3),(7.8,-5.5),(6.8,6.0)]:
                for i in range(3):
                    self.add('ico',(x+i*.16,y+i*.09,.46+i*.10),(.18,.19,.44+i*.10),['glass','violet','cream'][i],rot=(.28,-.2*i,.2*i))
            x,y=7.8,5.70
            self.cyl(x,y,.38,.67,.22,'navy')
            self.cyl(x,y,1.10,.28,1.22,'white')
            self.cone(x,y,1.92,.30,.49,'coral')
            self.ring(x,y,1.16,.24,'tech',rot=(pi/2,0,0))
            self.ball(x,y-.27,1.17,.13,'glass')
            for i in range(3):
                a=i*2*pi/3
                self.box(x+cos(a)*.29,y+sin(a)*.29,.71,.34,.14,.48,'tech',rot=(0,-.27,a))
            for i in range(2):
                xx=-4.3+i*.85; yy=-6.05
                self.rod((xx,yy,.22),(xx,yy,.78),.055,'cream')
                self.box(xx,yy,.78,.77,.60,.08,'navy',rot=(.35,0,0))
                for j in range(3):self.box(xx-.25+j*.25,yy-.015,.84,.018,.58,.02,'glass',rot=(.35,0,0))
            # Satellite flying over north-central waters, with two patterned solar wings.
            px,py,pz=.25,6.65,2.45
            self.origins['Balloon']=(px,py,pz)
            self.box(px,py,pz,.65,.65,.65,'cream',group='Balloon',rot=(.15,.1,.2))
            for a in (-1,1):
                self.rod((px,py,pz),(px+a*1.15,py,pz),.07,'navy',group='Balloon')
                self.box(px+a*1.11,py,pz,1.10,.68,.08,'tech',group='Balloon')
                for j in range(3):self.box(px+a*1.11-.34+j*.34,py,pz+.055,.025,.68,.025,'glass',group='Balloon')
            self.ell(px,py,pz+.54,(.42,.42,.12),'white',group='Balloon')
            self.rod((px,py,pz+.55),(px,py,pz+.93),.06,'navy',group='Balloon')
            self.ball(px,py,pz+.96,.10,'gold',group='Balloon')
    def build(self):
        g=self.g
        landmarks=[(-5.7,4.1,'maths'),(5.7,4.1,'tech'),(-5.7,-4.1,'nature'),(5.7,-4.1,'workshop')]
        for i,(x,y,name) in enumerate(landmarks):
            self.organic(x,y,3.65,3.07,.19,g*10+i)
            self.bridge(x,y)
            getattr(self,name)(x,y,.22)
            for j in range(12):
                a=j*2*pi/12+.16
                xx=x+cos(a)*2.98; yy=y+sin(a)*2.46
                # leave inner entrances clear
                if (xx-x)*x+(yy-y)*y < -8:continue
                if j%3==0:self.tree(xx,yy,.22,.54+self.r.random()*.18,pine=g==4 and j%2==0)
                else:self.flowers(xx,yy,.22,2)
            # Flanking lanterns on every island entrance.
            v=Vector((x,y)).normalized();p=Vector((x,y))-v*2.39;perp=Vector((-v.y,v.x))
            for k in range(3):
                q=Vector((x,y))-v*(2.19-k*.14)
                self.ell(q.x,q.y,.222,(.15,.13,.023),'cream')
            for side in (-1,1):
                q=p+perp*.75*side
                self.cyl(q.x,q.y,.54,.07,.64,'wood');self.ball(q.x,q.y,.91,.13,'yellow')
        self.organic(0,0,2.2,1.83,.20,77+g)
        self.cyl(0,0,.31,1.48,.18,'cream')
        self.ring(0,0,.43,1.25,'gold')
        for i in range(8):
            a=i*pi/4
            self.box(.98*cos(a),.98*sin(a),.47,.46,.12,.04,'navy' if i%2==0 else 'gold',rot=(0,0,a))
        # A welcoming compass beacon in the hub: crystal and pedestal.
        self.cyl(0,0,.61,.44,.39,'navy')
        self.cyl(0,0,.86,.52,.14,'gold')
        self.add('ico',(0,0,1.14),(.31,.31,.53),'glass')
        self.origins['Beacon']=(0,0,1.12)
        self.ring(0,0,1.12,.69,'yellow',rot=(.72,.24,0),group='Beacon')
        # Little floating rocks, shells and skerries, used as a composition frame.
        for i,(x,y) in enumerate([(-10.5,1.0),(10.5,1.6),(-3.5,8.0),(3.9,-8.0)]):
            self.organic(x,y,.82,.60,-.12,91+i,True)
            if i%2:self.tree(x,y,-.12,.54)
            else:self.add('ico',(x,y,.17),(.36,.31,.47),'rock2')
        # An animated explorer skiff with curved hull and colourful sail.
        px,py=0,-7.1;self.origins['Skiff']=(px,py,-.62)
        self.ell(px,py,-.54,(.40,.83,.23),'wood',group='Skiff')
        self.ell(px,py,-.40,(.30,.66,.10),'cream',group='Skiff')
        self.rod((px,py,-.40),(px,py,.80),.055,'wood',group='Skiff')
        vs=[Vector((0,-.02,.00)),Vector((0,-.02,1.10)),Vector((.74,-.02,.18))]
        self.add((vs,[(0,1,2),(0,2,1)]),(px,py,-.34),(1,1,1),'coral',group='Skiff',smooth=False)
        # Low cloud puffs/sea foam on the edges (geometry remains understated).
        for i,(x,y) in enumerate([(-8,-7),(8,-7),(8,7),(-8,7)]):
            for j in range(3):
                self.ell(x+j*.36,y+.08*sin(j),-.63,(.26,.08,.025),'foam')
        self.grade_details()
        self.export()
    def export(self,dest=None):
        bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
        mats={}
        for key,val in self.colors.items():
            mat=bpy.data.materials.new(key);mat.use_nodes=True
            rgb=tuple(linear(int(val[i:i+2],16)/255) for i in (0,2,4))
            bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*rgb,1);bs.inputs['Roughness'].default_value=.82 if key!='glass' else .35
            if key=='glass':bs.inputs['Metallic'].default_value=.1
            mat.diffuse_color=(*rgb,1);mats[key]=mat
        groups={}
        for name,origin in self.origins.items():
            obj=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(obj);obj.location=origin;groups[name]=obj
        # Batched by material and animation group to reduce draw calls.
        tris=0
        for (group,mat,smooth),(verts,faces) in self.b.items():
            mesh=bpy.data.meshes.new(group+'_'+mat);mesh.from_pydata(verts,[],faces);mesh.update()
            for p in mesh.polygons:p.use_smooth=smooth
            mesh.materials.append(mats[mat])
            obj=bpy.data.objects.new(group+'_'+mat,mesh);bpy.context.collection.objects.link(obj)
            if group in groups:obj.parent=groups[group]
            mesh.calc_loop_triangles();tris+=len(mesh.loop_triangles)
        path=dest or out/f'world-{self.g}.glb'
        bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_materials='EXPORT',export_animations=False,export_yup=True,export_apply=True)
        print(f'ATLAS grade {self.g}: {tris} triangles, {len(self.b)} material batches, {path.stat().st_size} bytes',flush=True)

if __name__=="__main__":
    for grade in grades:World(grade).build()
