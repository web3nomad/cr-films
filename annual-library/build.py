"""Build a standalone folder. Originals and prior editions are read-only."""
import argparse, json, hashlib, os, subprocess
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

parser = argparse.ArgumentParser()
parser.add_argument('source', type=Path)
parser.add_argument('backup', type=Path)
parser.add_argument('dest', type=Path)
parser.add_argument('--write',action='store_true')
args=parser.parse_args()
here=Path(__file__).resolve().parent
data=json.loads((here/'catalog.json').read_text())
dest=args.dest.resolve()
old=args.source/'work/hippyghosts/annual-review'
from history_map import enrich
enrich(data,old)
data['entries'].update(json.loads((here/'avatars.json').read_text()))
data['names']['H']='HippyGhosts 原头像'
assert dest not in [old.resolve(),args.source.resolve(),args.backup.resolve()]
if args.write:
    if dest.exists() and not (dest/'.annual-library').is_file():
        raise RuntimeError('Refusing to use an existing unrelated folder')
    dest.mkdir(exist_ok=True,parents=True)
    (dest/'.annual-library').touch()
    for folder in ('originals','previews'):
        (dest/folder).mkdir(exist_ok=True)

def check(path,sha):
    if hashlib.sha256(path.read_bytes()).hexdigest()!=sha:
        raise ValueError(path)

def make(item):
    uid,e=item
    f=(args.backup if e['scene']=='X' else args.source)/e['file']
    check(f,e['sha'])
    check(args.backup/e['file'],e['sha'])
    if not args.write:return
    original=dest/'originals'/(e['sha']+f.suffix)
    if not original.exists():
        with original.open('xb') as fp:fp.write(f.read_bytes())
    check(original,e['sha'])
    e['src']=original.relative_to(dest).as_posix()
    if e['scene']=='H':
        e['thumb']=e['src']
        return None
    panel=e['cell']
    e['thumb']='previews/'+uid+'-'+e['sha'][:12]+'.jpg'
    return uid, original, dest/e['thumb'], panel

def preview(task):
    uid,src,target,panel=task
    if target.exists():return
    crop='' if panel<0 else f'crop=iw/3:ih:iw/3*{panel}:0:exact=1,'
    subprocess.run(['ffmpeg','-v','error','-n','-i',str(src),'-vf',crop+'scale=640:860:force_original_aspect_ratio=decrease','-q:v','3','-frames:v','1',str(target)],check=True)

tasks=[make(item) for item in data['entries'].items()]
if args.write:
    with ThreadPoolExecutor(5) as pool:
        list(pool.map(preview,filter(None,tasks)))
    data['history']=json.loads((old/'seven/feedback.json').read_text())
    raw=json.dumps(data,ensure_ascii=False).replace('</','<\\/')
    page=(here/'page.html').read_text().replace('/*DATA*/',raw).replace('/*STYLE*/',(here/'style.css').read_text()).replace('/*SCRIPT*/',(here/'app.js').read_text())
    tmp=dest/f'new-{os.getpid()}.html'
    with tmp.open('x') as f:f.write(page)
    tmp.replace(dest/'index.html')
print(len(tasks),'frames verified')
