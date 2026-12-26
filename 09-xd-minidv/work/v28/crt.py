import numpy as np,cv2 as cv
cv.setNumThreads(3)
C,R=112,51
palette="  .:;+*xoX%#@M"
glyph=np.zeros((len(palette),16,11),np.uint8)
for i,c in enumerate(palette):
 font=cv.FONT_HERSHEY_PLAIN
 w,h=cv.getTextSize(c,font,.96,1)[0]
 cv.putText(glyph[i],c,((11-w)//2,12),font,.96,255,1,cv.LINE_AA)
glyph=cv.addWeighted(glyph,1,glyph[:,[0]+list(range(15))],.46,0)
def read(file,start,n):
 v=cv.VideoCapture(file+'.mp4')
 if start:v.set(1,start)
 for i in range(n):
  ok,p=v.read()
  if not ok: raise ValueError((file,i))
  yield p
 v.release()
def glass(frame,img,p):
 tl,tr,br,bl=np.float32(p)
 top=tr-tl;side=bl-tl
 # grid follows the curved tube
 u,v=np.meshgrid(np.linspace(0,1,21,dtype='f'),np.linspace(0,1,17,dtype='f'))
 s=u+.026*(2*u-1)*4*v*(1-v)
 t=v+.035*(2*v-1)*4*u*(1-u)
 pts=(tl+(tr-tl)*s[...,None])*(1-t[...,None])+(bl+(br-bl)*s[...,None])*t[...,None]
 x0,y0=np.maximum(np.floor(pts.min((0,1))).astype(int)-5,0)
 x1,y1=np.minimum(np.ceil(pts.max((0,1))).astype(int)+6,frame.shape[1::-1])
 if x1<=x0 or y1<=y0:return frame
 pts-=np.float32([x0,y0])
 patch=frame[y0:y1,x0:x1]
 w,h=x1-x0,y1-y0
 m=cv.getPerspectiveTransform(np.float32([tl,tr,br,bl])-np.float32([x0,y0]),np.float32([[0,0],[1,0],[1,1],[0,1]]))
 y,x=np.mgrid[:h,:w].astype('f')
 a,b=cv.perspectiveTransform(cv.merge([x,y]),m).transpose(2,0,1)
 a-=.026*(2*a-1)*4*b*(1-b)
 b-=.035*(2*b-1)*4*a*(1-a)
 d=np.sqrt(np.maximum(abs(a-.5)-.44,0)**2+np.maximum(abs(b-.5)-.44,0)**2)
 mask=np.clip((.064-d)*95,0,1)[...,None]
 tw=max(60,int(np.linalg.norm(top)));th=max(50,int(np.linalg.norm(side)))
 p=cv.resize(img,(tw,th),interpolation=cv.INTER_AREA)
 p=cv.remap(p,a*(tw-1),b*(th-1),cv.INTER_LINEAR,borderMode=cv.BORDER_REPLICATE)
 light=1+.47*max(0,1-tw/830)
 p=p.astype('f')*light+np.float32([6,6,8])
 sheen=np.exp(-((a-.07)**2+(b-.1)**2)*21)*19
 p+=sheen[...,None]
 patch[:]=np.clip(p*mask+patch*(1-mask),0,255)
 return frame
def ascii_video(pic,c=112,small=False):
 r=round(c*.455)
 if pic.shape[1]/pic.shape[0]>1.5:
  w=round(pic.shape[0]*1.33); l=(pic.shape[1]-w)//2
  pic=pic[:,l:l+w]
 b,g,a=cv.split(cv.resize(pic,(c,r),interpolation=cv.INTER_AREA).astype('f'))
 light=.33*a+.57*g+.1*b
 light+=.92*(light-cv.GaussianBlur(light,(5,5),1.12))
 if small:light+=.08*(light-114)
 idx=np.clip((light-39)/13,0,len(palette)-1).astype('i')
 z=glyph[idx].transpose(0,2,1,3).reshape(16*r,11*c).astype('f')
 z=(cv.GaussianBlur(z,(3,3),.5)+.46*cv.GaussianBlur(z,(13,13),3))
 if small:
  phosphor=cv.resize(np.clip((light-28)/135,0,1),z.shape[::-1],interpolation=cv.INTER_LINEAR)
  z=z*(.49+.48*phosphor)+phosphor*36
 z[::3]*=.84
 return np.clip(cv.merge([z*.56,z*.88,z*1.04])+np.float32([17,18,18]),0,255).astype('uint8')
W,H=1344,768
plate=cv.resize(cv.imread('../../final/v17/alone.png'),(W,H))
edge=np.float32([[286,79],[1531,33],[1543,887],[279,824]])*[W/1672,H/941]
def term(n):
 img=np.full((816,1232,3),18,np.uint8)
 lines=['$ gcc -O2 cam.c -o cam','$ ./cam -ascii','  /dev/video0     OK','  320 x 240       RGB24','  charset         112 x 51']
 for j,(s,start) in enumerate(zip(lines,[0,0,5,12,19])):
  if n<start:continue
  for k,ch in enumerate(s):
   cv.putText(img,ch,(65+29*k,105+74*j),cv.FONT_HERSHEY_SIMPLEX,1.38,(131,195,228),2,cv.LINE_AA)
 if n<31 and n%12<8:cv.rectangle(img,(70,460),(96,464),(131,195,228),-1)
 return img
def display(img):
 return glass(plate.copy(),img,edge)
def track(video,pts):
 old=None
 pts=np.float32(pts)
 for pic in video:
  g=cv.cvtColor(pic,cv.COLOR_BGR2GRAY)
  if old is not None:
   new,st,err=cv.calcOpticalFlowPyrLK(old,g,feat,None,winSize=(25,25),maxLevel=3)
   ok=(st[:,0]>0)&(err[:,0]<22)
   if ok.sum()>6:
    m,mask=cv.estimateAffinePartial2D(feat[ok],new[ok],ransacReprojThreshold=2)
    if m is not None: pts=cv.transform(pts[None],m)[0]
  mask=np.zeros_like(g)
  cv.fillConvexPoly(mask,np.int32(pts),255)
  ring=cv.dilate(mask,np.ones((117,117),np.uint8))-cv.erode(mask,np.ones((25,25),np.uint8))
  feat=cv.goodFeaturesToTrack(g,160,.006,7,mask=ring)
  old=g
  yield pic,pts
def oblique(frame,screen,n):
 # At grazing incidence the curved glass is just a 20px strip.
 x,y=1100,190
 dst=frame[y:y+250,x:x+90]
 rows=np.arange(250,dtype='f')
 left=np.interp(rows,[28,43,85,130,184,208,226],[49,47,38,32,27,27,30])
 right=np.interp(rows,[28,43,85,130,184,208,226],[69,67,59,53,47,45,45])
 dx=min(1,n/65)
 yy,xx=np.mgrid[:250,:90].astype('f')
 u=((xx-left[:,None]-dx)/(right-left)[:,None]).astype('f')
 v=(yy-28-3*u)/(185+7*u)
 mask=np.clip(np.minimum.reduce([u*20,(1-u)*20,v*180,(1-v)*180])+1.2,0,1)
 mask=cv.GaussianBlur(mask,(5,5),.8)[...,None]
 small=cv.resize(screen,(25,195),interpolation=cv.INTER_AREA)
 ref=cv.remap(small,u*24,v*194,cv.INTER_LINEAR,borderMode=cv.BORDER_REPLICATE)
 light=np.interp(rows,[0,30,100,178,226],[10,19,41,47,27])[:,None,None]
 ref=cv.GaussianBlur(ref,(3,5),.8)*.94+light
 dst[:]=np.clip(ref*mask+dst*(1-mask),0,255)
 return frame

