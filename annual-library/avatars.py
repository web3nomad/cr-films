from pathlib import Path
import hashlib, json, sys

root = Path(sys.argv[1])
directory = root/'work/hippyghosts'
roles = {'99':'Nina','214':'银子','1018':'范老师'}
assets = {}
for p in sorted(directory.glob('casting-*/raw/*.png'),key=lambda f:int(f.stem)):
    uid = 'H-'+p.stem
    assert uid not in assets
    assets[uid] = dict(scene='H', file=str(p.relative_to(root)), cell=-1,
                       sha=hashlib.sha256(p.read_bytes()).hexdigest(), era='原头像',
                       old='',parent=None,tags=[],who=roles.get(p.stem,''))
assert len(assets)==666
for p in directory.glob('casting-*/shortlist/raw/*.png'):
    assert assets['H-'+p.stem]['sha']==hashlib.sha256(p.read_bytes()).hexdigest()
out=Path('avatars.json')
if out.exists():
    assert json.loads(out.read_text())==assets
else:
    with out.open('x') as f:
        json.dump(assets,f,ensure_ascii=False,indent=1)
        f.write('\n')
