from PIL import Image,ImageDraw
from random import randint as r,seed,choice
from math import sin
seed(9)
im=Image.new('RGB',(480,112));d=ImageDraw.Draw(im)
def box(x,y,w,h,c):d.rectangle((x,y,x+w-1,y+h-1),'#'+c)
def dot(x,y,c):box(x,y,1,1,c)
def rgb(a):return bytes.fromhex(a)
for y in range(112):
 t=min(1,y/70)
 d.line((0,y,480,y),tuple(round(i+(j-i)*t) for i,j in zip(rgb('7256d9'),rgb('ffc3ac'))))
for _ in range(90):
 x,y=r(0,480),r(0,48);dot(x,y,'ffe3de')
 if r(1,8)==1:box(x-1,y,3,1,'fff1db');box(x,y-2,1,5,'fff1db')
for x,y in [(217,32),(270,46),(423,23),(388,52),(155,25),(340,63)]:
 for i in range(8):
  a=x+r(-25,25);b=r(3,10)
  d.ellipse((a-b,y-b,a+b,y+b),'#ffb8cb')
 box(x-36,y,72,11,'ffbbca')
 for i in range(12):box(x+r(-50,30),y+r(2,14),r(5,25),r(1,2),'ffcfbc')
d.ellipse((319,25,357,63),'#fff3c9')
for y in range(48,64,5):box(310+r(0,12),y,r(22,51),1,'ffceaf')
for layer,(base,col,light) in enumerate([(65,'ae79cb','efacca'),(77,'775aba','b77cd1'),(91,'503c96','8352b7'),(104,'302467','563992')]):
 jitter=0
 for x in range(480):
  jitter=max(-4,min(4,jitter+r(-1,1)))
  y=int(base+10*sin(x*.047+layer*2)+5*sin(x*.109+layer)+jitter)
  box(x,y,1,60,col)
  if sin(x*.047+layer*2+1.57)>0:box(x,y,1,r(1,7),light)
  if layer>1 and r(1,3)==1:box(x,y-r(1,5),1,7,col)
for i in range(4):
 x=296+i*8;y=[35,31,37,29][i]
 for j in range(-2,3):dot(x+j,y-abs(j)//2,'503677')
def tree(x,y,h,col):
 box(x,y-h,2,h,col)
 for i in range(2,h):
  w=int((i%8+i*.4)*h/135)+r(0,1)
  box(x-w,y-h+i,2*w+1,1,col)
  if r(0,2):dot(x+w+1,y-h+i+1,col)
for x in [133,164,188,207,239,263,438,448,460,472,478]:
 tree(x,111,r(25,60),'332064')
for x in [165,193,218,454,469,482]:tree(x,109,r(41,85),'211847')
for x in range(351,480):
 y=80+round(2*sin(x/9))+r(-1,1)
 box(x,y,1,6,'39255c')
 box(x+5,y+5,1,7,'382059')
 box(x+11,y+10,1,35,choice(['261948','301c56','251943']))
 box(x,y,1,r(2,4),'9752af');box(x,y,1,1,'ff969f')
 if r(0,4)==0:box(x,y-r(2,5),1,4,'e675ac')
for x in range(362,480,4):box(x,r(85,95),r(1,4),r(1,12),'422468')
for _ in range(45):
 x=r(409,465);y=r(71,81);box(x,y,1,83-y,'642d84');box(x,y,2,2,choice(['ff9b98','ffc886','c665dc']))
palette=dict(k='251942',p='8254dc',l='bd95ff',w='fff4dc',s='56409c',r='f14860',o='ff984a',y='ffdc62',b='825037',g='36af7d',t='83e7a9',a='55adeb',c='adeafa')
def sprite(rows,x,y,z=1):
 for j,row in enumerate(rows.split('/')):
  for i,q in enumerate(row):
   if q!='.':box(x+i*z,y+j*z,z,z,palette[q])
sprite('......kkkkkk/....kkllllllkk/...klpppppppllk/..klppppppppplk/..klppkkkkkkppk/.klppkkkkkkkkpk/.klppkkwkkkwkkk/.ksp pkkwkkkwkkk/ksspppkkkkkkpk/.kkssppppppkk/...krrrrrrrok/..krrooooorrk/..kksssspppkk/.kspkspppppksk/.kskkbbbb ybkpk/ksssksssss skkk/kkkkkkk kkkk/....kkk.kkkk'.replace(' ', 'k'),375,45,2)
sprite('rrr....rrr/roorr.rrror/.rrroorr..rr/...rrr',356,64,2)
im.save('public/valley.png')
for name,rows in {
'blade':'..........kkk/.........kcwk/........kcwak/.......kcwak/......kcwak/..kk.kcwak/..klkcwak/...kppak/....kppkk/...kbkkplk/..kbk..kkk/.kyk/.kk',
'Study': '..kkkkkkkkkk/.klllllllpk/kppppppppsk/kplwwwwppsk/kplppppppsk/kplppppppsk/kplppppppsk/kppppppppsk/kkkkkkkkkkk/kwwwwwwwwwk/kskkrrkkkkk/....rr',
'Health':'..kkk...kkk/.krork.kro rk/krwrorrrroork/krwrrrrrrrrrk/krrrrrrrrrrrk/.krrrrrrrrrk/..krrrrrrrk/...krrrrrk/....krrrk/.....krk/......k',
'Work':'....kkkkk/...kccccck/...kkkkkkk/.kkkkkkkkkkk/kcaaaaaaaacak/kaaaaaaaa aak/kkaaaaaaaakk/kakkkkykkkak/kaaaakkkaaak/kaaaaaaaaaak/.kkkkkkkkkk',
'Personal':'.........kkk/......kkkttk/....kkttttgk/...ktttttggk/..kttttkgggk/.kttttkgggk/.ktttkggggk/.kttkggggk/.kgkggggk/..kggkkk/.kkkk/k',
'coin':'...kkkkk/..kyyyyyk/.kywwyy yok/kywyoooyyok/kywyoyoyyok/kyyyoyoyyok/kyyyoooyyok/.kyyyyyyok/..koooook/...kkkkk',
'fire':'.....r/.....rr/....ror/....roor.r/..rrooorr r/..rooyooor/.rooyyyooor/.royywyyyor/.royywwyyor/..roywwyor/...rooyor/....rrr',
'gift':'..kkk.kkk/.kryrkr y rk/..krrkrrk/kkkkkkkkkkk/kyyyrryyyyk/kkkkkkkkkkk/.kyo rroyyk/.kyo rroyyk/.kyy rryyk/.kkkkkkkkk'
}.items():
 im=Image.new('RGBA',(14,14));d=ImageDraw.Draw(im);sprite(rows.replace(' ',''),0,1);im.save('public/'+name+'.png')
