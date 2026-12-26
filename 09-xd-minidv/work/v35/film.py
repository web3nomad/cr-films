import sys
import cv2 as cv
from code import editor
from crt import read, glass, track
from cut import dialogue
from edit import typing_start, walk_start, answer_start, tail_start, watch_start

def watch():
    corners = [[790,192],[1136,185],[1136,478],[790,469]]
    camera = track(read('watch',0,114+watch_start),corners)
    feed = dialogue()
    for index,(frame,quad) in enumerate(camera):
        if index >= watch_start:
            yield glass(frame,next(feed),quad)[6:762]

def shot(name,start,count):
    for frame in read(name,start,count):
        yield frame[6:762]

def opening():
    corners = [[941,226],[1113,222],[1111,366],[937,360]]
    for i,(frame,quad) in enumerate(track(read("../v33/steady-take",0,102),corners)):
        yield glass(frame,editor(i),quad)[6:762]

# One source frame per output frame. The original audio clock is 24 fps.
shots = [
    opening(),
    shot('desk',typing_start,60),
    read('../v28/picture',162,60),
    shot('walk',walk_start,90),
    read('../v28/picture',312,78),
    read('../../final/v34/change',390,60),
    read('../v28/picture',450,114),
    watch(),
    shot('answer',answer_start,84),
    read('../v28/picture',762,66),
    shot('desk',tail_start,90),
    read('../v28/picture',918,12),
]
count=0
for sequence in shots:
    for frame in sequence:
        assert frame.shape == (756,1344,3)
        sys.stdout.buffer.write(frame.tobytes())
        count+=1
assert count==930
