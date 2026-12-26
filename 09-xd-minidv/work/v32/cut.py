from crt import *
import sys
def take(name, anchors):
    v=cv.VideoCapture(name+'-take.mp4')
    assert v.get(5)==24
    v.set(1,anchors[0][1])
    cur=anchors[0][1]-1
    for i in range(anchors[-1][0]+1):
        t=round(np.interp(i,*zip(*anchors)))
        while cur<t:
            ok,p=v.read()
            assert ok,(name,t)
            cur+=1
        yield p.copy()
    v.release()

def dialogue():
    # The same webcam timeline runs straight through the question and answer.
    cam=read('../v25/webcam',42,318)
    pos=41
    for i in range(198):
        target=round(np.interp(i,[-26,5,114,198],[89,163,222,274]))
        while pos<target:
            pic=next(cam)
            pos+=1
        if i%2==0: screen=ascii_video(pic[:,62:-62],small=True)
        yield screen

def watch():
    pts=[[789,190],[1133,184],[1132,482],[789,469]]
    for (p,corners),screen in zip(track(take('turn',look),pts),dialogue()):
        yield glass(p,screen,corners)

def render():
    inserts={84:take('desk',side),222:take('room',walk),564:watch(),828:take('desk',tail)}
    for i,p in enumerate(read('../../final/v31/change',0,930)):
        if i in inserts: src=inserts[i]
        if 84<=i<162 or 222<=i<312 or 564<=i<762 or 828<=i<918:
            p=next(src)[6:762]
        assert p.shape==(756,1344,3)
        sys.stdout.buffer.write(p.tobytes())

if __name__=='__main__':
    from edit import side,walk,look,tail
    render()
