"""Original stylised CT Quest explorers & animal guides; Blender glTF export."""
import sys, math
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from build_atlas import World
from math import pi
out=Path(sys.argv[sys.argv.index('--')+1]).resolve();out.mkdir(parents=True,exist_ok=True)
def actor():
    w=World(3);w.colors.update(dict(skin='c88b63',hair='493546',coat='37a9a1',cap='ffc653',pack='f98850',pants='355578',boot='263b54',eye='2c394d',cheek='f4a38d',owl='5368aa',elephant='aa89cf',turtle='76cda7',firefly='fbc64e',soft='f8faf3'));return w
def eyes(w,x,y,z,s=.07,g='Static'):
    for dx in (-x,x):
        w.ell(dx,y,z,(s,s*.43,s*1.12),'white',group=g)
        w.ell(dx,y-.026,z,(s*.52,s*.27,s*.66),'eye',group=g)
        w.ball(dx-.016,y-.043,z+.023,s*.16,'white',group=g)
def explorer():
    w=actor()
    # Character faces -Y in Blender (+Z in glTF). Feet on ground, articulated hips and shoulders.
    for sign,name in [(-1,'Left'),(1,'Right')]:
        x=sign*.12;g=name+'Leg';w.origins[g]=(x,0,.30)
        w.ell(x,0,.20,(.095,.106,.19),'pants',group=g)
        w.box(x,-.054,.057,.19,.29,.12,'boot',group=g)
        x=sign*.235;g=name+'Arm';w.origins[g]=(x,0,.53)
        w.ell(x,0,.445,(.079,.087,.145),'coat',group=g)
        w.ball(x,-.005,.319,.077,'skin',group=g)
    w.ell(0,0,.434,(.224,.14,.248),'coat')
    w.box(0,.154,.43,.29,.16,.30,'pack');w.box(0,.24,.36,.22,.06,.17,'cap')
    for x in (-.14,.14):w.ell(x,-.12,.45,(.035,.035,.18),'pack')
    w.cyl(0,0,.596,.09,.12,'skin')
    w.ell(0,0,.743,(.225,.185,.223),'skin')
    w.ell(0,.02,.82,(.23,.18,.175),'hair')
    for x in (-.222,.222):w.ball(x,0,.74,.061,'skin')
    w.ell(0,0,.935,(.25,.199,.10),'cap');w.ell(0,-.16,.905,(.23,.13,.025),'cap')
    w.ball(0,-.218,.936,.043,'white')
    eyes(w,.093,-.172,.769,.054)
    w.ell(0,-.192,.707,(.041,.021,.018),'hair')
    w.ell(0,-.135,.63,(.14,.031,.05),'white')
    w.export(out/'explorer.glb')
def tara():
    # Original myna mentor: dark crown, bright yellow eye patches, cream wing markings.
    w=actor();w.colors.update(dict(myna='354556',birdbody='79645f',eyepatch='ffca4d'))
    w.ell(0,.03,.34,(.25,.20,.30),'birdbody')
    w.ell(0,.02,.66,(.26,.216,.22),'myna')
    for x in (-.12,.12):
        w.ell(x,-.18,.68,(.115,.048,.115),'eyepatch')
        w.ell(x,-.213,.679,(.065,.034,.072),'eye')
        w.ball(x-.021,-.242,.704,.018,'white')
    w.ell(0,-.24,.585,(.067,.097,.045),'gold')
    for x in (-.235,.235):
        w.ell(x,.04,.35,(.088,.14,.20),'myna')
        w.ell(x,.012,.33,(.057,.055,.105),'white')
    w.ell(0,.235,.28,(.108,.14,.18),'myna',rot=(.45,0,0))
    for x in (-.115,.115):
        w.rod((x,0,.15),(x,-.025,.066),.025,'gold')
        w.ell(x,-.05,.046,(.085,.125,.04),'gold')
    w.ring(0,0,.43,.225,'gold',rot=(.12,0,0))
    w.export(out/'tara.glb')
def binni():
    w=actor();w.ell(0,.05,.31,(.28,.23,.28),'elephant')
    for x in (-.156,.156):w.ell(x,-.045,.104,(.107,.14,.105),'elephant')
    w.ell(0,-.012,.60,(.28,.23,.244),'elephant')
    for x in (-.29,.29):
        w.ell(x,.01,.60,(.165,.095,.205),'elephant')
        w.ell(x,-.073,.60,(.109,.036,.14),'pink')
    eyes(w,.115,-.206,.642,.057)
    w.ell(0,-.228,.445,(.095,.104,.178),'elephant')
    w.ell(0,-.293,.327,(.095,.105,.074),'elephant')
    w.box(.21,-.184,.30,.23,.10,.27,'leaf');w.box(.21,-.24,.30,.18,.013,.21,'cream')
    w.export(out/'binni.glb')
def kiko():
    w=actor();w.ell(0,.055,.29,(.29,.255,.23),'turtle')
    w.ell(0,.14,.41,(.28,.23,.24),'leaf')
    for x in (-.22,.22):
        w.ell(x,-.04,.15,(.098,.15,.11),'turtle')
        w.ell(x,.19,.12,(.10,.12,.10),'turtle')
    w.ell(0,-.17,.50,(.20,.18,.18),'turtle');eyes(w,.082,-.31,.535,.048)
    w.ell(0,-.323,.454,(.04,.016,.016),'dark')
    w.ring(0,-.12,.355,.19,'coral',rot=(.2,0,0))
    w.ell(.16,-.23,.31,(.12,.04,.084),'coral')
    w.export(out/'kiko.glb')
def nila():
    w=actor();w.ell(0,0,.32,(.16,.14,.24),'firefly')
    w.ell(0,.06,.21,(.18,.14,.12),'yellow')
    w.ell(0,0,.57,(.19,.164,.18),'firefly')
    eyes(w,.078,-.143,.592,.052)
    for x in (-1,1):
        w.ell(x*.22,.06,.45,(.18,.05,.23),'glass',rot=(0,x*.35,x*.15))
        w.rod((x*.09,0,.70),(x*.17,0,.85),.025,'dark')
        w.ball(x*.17,0,.85,.039,'gold')
        w.ell(x*.085,0,.076,(.06,.08,.075),'navy')
    w.ell(0,-.16,.53,(.041,.018,.017),'dark')
    w.ring(.18,-.1,.36,.083,'navy',rot=(pi/2,0,0));w.rod((.18,-.1,.27),(.21,-.1,.18),.022,'navy')
    w.export(out/'nila.glb')
for fn in (explorer,tara,binni,kiko,nila):fn()
