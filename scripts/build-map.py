"""Generate an editable breadth-first traversal and a moving coordinate marker."""
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo

root=Path(__file__).resolve().parents[1]/'docs/map'
blocks={}
variables={k:[k,0] for k in ['現在','候補','位置','距離','X値','Y値']}
lists={'graph':['隣接先',['BC','AD','AD','BCE','D']],
       'queue':['待ち行列',[]],'seen':['発見順',[]],'depth':['道の数',[]]}
def block(op,fields=None,**args):
    key = ('p' if 'stage_blocks' in globals() else 'b')+str(len(blocks))
    slots = {}
    blocks[key] = dict(opcode=op,inputs=slots,fields=fields or {},parent=None,next=None,shadow=False,topLevel=False)
    for name,v in args.items():
        if isinstance(v,tuple):
            child, = v
            blocks[child]['parent'] = key
            slots[name] = [2,child] if name.startswith('SUBSTACK') or name in ('CONDITION','OPERAND') else [3,child,[10,'']]
        elif v in variables or v=='一時':
            slots[name] = [3,[12,v,v],[10,'']]
        else:
            slots[name] = [1,[4 if isinstance(v,int) else 10,str(v)]]
    return (key,)


def chain(*nodes):
    for (a,),(b,) in zip(nodes,nodes[1:]):
        blocks[a]['next'] = b
        blocks[b]['parent'] = a
    return nodes[0]


def put(k,v):
    return block('data_setvariableto',{'VARIABLE':[k,k]},VALUE=v)


def compare(op,x,y):
    return block('operator_'+op,OPERAND1=x,OPERAND2=y)


def script(x,*nodes):
    blocks[chain(*nodes)[0]].update(topLevel=True,x=x,y=30)


def field(k):
    return {'LIST':[lists[k][0],k]}

def item(k,i):
    return block('data_itemoflist',field(k),INDEX=i)

def inc(k,v=1):
    return block('data_changevariableby',{'VARIABLE':[k,k]},VALUE=v)

def add(k,v):
    return block('data_addtolist',field(k),ITEM=v)

def index():
    return block('data_itemnumoflist',field('seen'),ITEM='現在')

def neighbors():
    return item('graph',block('data_itemnumoflist',field('names'),ITEM='現在'))

lists['names']=['地点',list('ABCDE')]
script(20,block('event_whenflagclicked'),
       *[block('data_deletealloflist',field(k)) for k in ('queue','seen','depth')],
       put('現在','開始前'),put('距離',0),add('queue','A'),add('seen','A'),add('depth',0))
script(420,block('event_whenkeypressed',{'KEY_OPTION':['space',None]}),
       block('control_if',CONDITION=compare('gt',block('data_lengthoflist',field('queue')),0),
             SUBSTACK=chain(put('現在',item('queue',1)),block('data_deleteoflist',field('queue'),INDEX=1),
                 put('距離',item('depth',index())),put('位置',0),
                 block('control_repeat',TIMES=block('operator_length',STRING=neighbors()),
                       SUBSTACK=chain(inc('位置'),put('候補',block('operator_letter_of',LETTER='位置',STRING=neighbors())),
                          block('control_if',CONDITION=block('operator_not',OPERAND=block('data_listcontainsitem',field('seen'),ITEM='候補')),
                                SUBSTACK=chain(add('seen','候補'),add('queue','候補'),
                                    add('depth',block('operator_add',NUM1='距離',NUM2=1)))))))))
stage_blocks=blocks
blocks={}

def move():
    return block('motion_gotoxy',X=block('operator_multiply',NUM1='X値',NUM2=21),
                 Y=block('operator_multiply',NUM1='Y値',NUM2=21))

script(15,block('event_whenflagclicked'),put('X値',3),put('Y値',1),move())
for i in (1,2):
    rotation=[put('一時','X値'),put('X値',block('operator_subtract',NUM1=0,NUM2='Y値')),put('Y値','一時')]
    stretch=[put('X値',block('operator_multiply',NUM1='X値',NUM2=2))]
    first,last=(rotation,stretch) if i==1 else (stretch,rotation)
    script(i*360,block('event_whenkeypressed',{'KEY_OPTION':[str(i),None]}),
           put('X値',3),put('Y値',1),*first,move(),block('control_wait',DURATION='0.5'),*last,move())
assets={}
def costume(name,w,h,body):
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}">{body}</svg>'.encode()
    aid=hashlib.md5(svg,usedforsecurity=False).hexdigest()
    assets[aid+'.svg']=svg
    return dict(name=name,dataFormat='svg',assetId=aid,md5ext=aid+'.svg',bitmapResolution=1,
                rotationCenterX=w//2,rotationCenterY=h//2)

grid='<rect width="480" height="360" fill="#f0f6fc"/>'
for j in range(-4,5):
    for k in range(-6,7):
        grid+=f'<circle cx="{240+21*j}" cy="{180+21*k}" r="1.4" fill="#77909c"/>'
grid+='<path d="M150 180H330M240 40V320" fill="none" stroke="#183b58"/>'
grid+='<g fill="#183b58" font-size="13" font-family="sans-serif"><text x="12" y="20">スペースで探索　　1 回転→横2倍　　2 横2倍→回転</text><text x="154" y="349">1目盛＝21歩　赤は地点E</text></g>'
stage=dict(isStage=True,name='Stage',variables=variables,lists=lists,broadcasts={},blocks=stage_blocks,
           comments={},currentCostume=0,sounds=[],volume=100,layerOrder=0,tempo=60,
           videoTransparency=50,videoState='off',textToSpeechLanguage=None,costumes=[costume('方眼',480,360,grid)])
marker=dict(isStage=False,name='地点E',variables={'一時':['一時',0]},lists={},broadcasts={},blocks=blocks,
            comments={},currentCostume=0,sounds=[],volume=100,layerOrder=1,visible=True,x=63,y=21,
            size=100,direction=90,draggable=False,rotationStyle='all around',
            costumes=[costume('地点',16,16,'<circle cx="8" cy="8" r="7" fill="#c52e47"/>')])
monitors=[]
for k,x,y in [('現在',6,28),('距離',6,58),('X値',350,28),('Y値',350,58)]:
    monitors.append(dict(id=k,mode='default',opcode='data_variable',params={'VARIABLE':k},spriteName=None,
                         value=0,width=0,height=0,x=x,y=y,visible=True,sliderMin=0,sliderMax=100,isDiscrete=True))
for k,x,y,h in [('queue',5,93,106),('graph',5,206,147),('seen',350,93,128),('depth',350,225,131)]:
    title,values=lists[k]
    monitors.append(dict(id=k,mode='list',opcode='data_listcontents',params={'LIST':title},
                         spriteName=None,value=values,width=124,height=h,x=x,y=y,visible=True))
project=dict(targets=[stage,marker],monitors=monitors,extensions=[],
             meta=dict(semver='3.0.0',vm='0.2.0',agent='TurboWarp Plus Guides'))
with ZipFile(root/'map.sb3','w') as z:
    z.writestr(ZipInfo('project.json'),json.dumps(project,ensure_ascii=False).encode())
    for name,svg in assets.items():
        z.writestr(ZipInfo(name),svg)
