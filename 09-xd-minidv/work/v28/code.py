from crt import *
def editor(n):
 im=np.full((816,1232,3),[29,28,25],np.uint8)
 lines=['/* cam.c */','static char ramp[] = "  .:;+*xoX%#@M";','','void draw(unsigned char *p) {','  for (int y=0; y<51; ++y) {','    for (int x=0; x<112; ++x) {','      int i = (*p++ * 14) >> 8;','      putchar(ramp[i]);','    }',"    putchar('\\n');",'  }','}']
 chars=[(7,0),(9,54)]
 for j,s in enumerate(lines):
  for ln,start in chars:
   if j==ln:s=s[:max(0,(n-start)//2)]
  for k,c in enumerate(s):
   color=(166,184,122) if j==0 else (136,197,229) if j in (1,4,5,7,9) else (202,210,211)
   cv.putText(im,c,(62+k*30,76+j*59),0,1.18,color,2,cv.LINE_AA)
 return im
