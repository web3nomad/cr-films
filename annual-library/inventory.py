"""Import the historical catalog once. Each frame is identified by original bytes + panel."""
from pathlib import Path
from collections import Counter
import json, hashlib, sys

def read(p):
    return json.loads(p.read_text())

root, backup = [Path(x).resolve() for x in sys.argv[1:3]]
annual = root/'work/hippyghosts/annual-review'
checks = read(backup/'backup-sha256.json')
archive = read(annual/'seven/archive.json')
names = archive['titles']
names['R22'] = 'Nina 校稿与产品讨论'
names['X'] = '其他作品 · 会话附录'
labels = read(annual/'seven/contact.json')
old = {v:k for k,v in labels.items()}
entries, versions, refs = {}, {}, {}
numbers = Counter()

def add(scene, path, panel=-1, era='早期', alias='', expected=None, parent=None):
    path = path.resolve()
    src = str(path.relative_to(backup if scene=='X' else root))
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    assert checks[src]==digest and (not expected or digest==expected), src
    assert (digest,panel) not in refs, (src,refs.get((digest,panel)))
    numbers[scene]+=1
    uid = f'{scene}-{numbers[scene]:02d}'
    entries[uid] = dict(scene=scene, file=src, cell=panel, sha=digest, era=era,
                        old=alias, parent=parent, tags=[])
    refs[digest,panel] = uid
    return uid

def lookup(path, cell=-1):
    return refs[hashlib.sha256(path.read_bytes()).hexdigest(),cell]

keys = {}
for k,r in archive['shots'].items():
    src = r['src']
    keys[k] = add(r['scene'],annual/'seven'/src,r['cell'],'06' if '/six/' in src else '早期',old[k],archive['files'][src])
for k,r in read(annual/'seven/new.json').items():
    keys[k] = add(r['scene'],annual/'seven'/r['src'],r['cell'],'07',k,r['sha'])

def include(version, uid, alias, section='正卷'):
    row=entries[uid]
    row['tags'].append([version,section,alias])
    versions.setdefault(version,dict(book=[],extras=[]))['book' if section=='正卷' else 'extras'].append(uid)

for r in read(annual/'six/selection.json')['book']:
    include('06',lookup(annual/'six'/r['src'],r['cell']),r['id'])
for r in read(annual/'six/selection.json')['extra']:
    include('06',lookup(annual/'six'/r['src'],r['cell']),r['id'],'另选')
for r in read(annual/'six/selection.json')['takes']:
    if r['id'].startswith('旧'):
        entries[lookup(annual/'six'/r['src'],r['cell'])]['tags'].append(['06','对照',r['id']])
for r in read(annual/'seven/sequence.json')['shots']:
    include('07',lookup(annual/'seven'/r['src'],r['cell']),r['id'])
for i,k in enumerate(read(annual/'seven/edit.json')['alternates'],1):
    include('07',keys[labels.get(k,k)],f'＋{i:02d}','另选')

for ver,folder in [('08','eight'),('09','nine'),('10','ten')]:
    base=annual/folder
    s=read(base/'selection.json')
    items=read(base/('candidates.json' if ver=='08' else 'edits.json'))
    for r in items if isinstance(items,list) else items.values():
        parent_path=base/(r.get('refs') or r['paths'])[0]
        parent=lookup(parent_path,2 if parent_path.name=='b6_street.png' else -1)
        add(entries[parent]['scene'],base/r['src'],era=ver,expected=r.get('sha') or r['hash'],parent=parent)
    for group in ['book','extras']:
        for k in s[group]:
            r=s['rows'][k]
            uid=lookup(base/r['photo'],-1 if r['task'] else r['cell'])
            assert entries[uid]['sha']==r['phash']
            include(ver,uid,r['id'],'正卷' if group=='book' else '另选')

assert len(entries)==249
for p in sorted((backup/'other-images').glob('*.png')):
    add('X',p,era='附录')
for pattern in ['../rewind-*/**/*.png','six/neg/*.png','seven/proofs/*.png','*/edits/*.png','study15/*.png']:
    for p in annual.glob(pattern):
        assert any(e['file']==str(p.resolve().relative_to(root)) for e in entries.values()),p
for v,s in versions.items():
    assert len(set(s['book']+s['extras']))==len(s['book']+s['extras'])
    print(v,len(s['book']),len(s['extras']))
out=Path('catalog.json')
data=dict(names=names, versions=versions, entries=entries)
if out.exists():
    prev=read(out)
    for uid,e in prev['entries'].items():
        assert all(e[k]==entries[uid][k] for k in ('sha','file','cell','scene')), uid
    assert prev==data, 'Historical tags changed'
else:
    with out.open('x') as f:
        json.dump(data,f,indent=1,ensure_ascii=False)
        f.write('\n')
