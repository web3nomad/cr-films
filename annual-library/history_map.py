"""Resolve legacy version slots against the fixed catalog, never by title alone."""
import json, hashlib
from pathlib import Path

def enrich(data,annual):
    def read(p):
        return json.loads(p.read_text())
    rows=data['entries']
    versions=data['versions']
    by_hash={(e['sha'],e['cell']):k for k,e in rows.items()}

    def find(p,cell=-1):
        return by_hash[hashlib.sha256(p.read_bytes()).hexdigest(),cell]

    def frame(folder,r):
        return find(folder/r['src'],r['cell'])

    for v,name in [('01','first-final'),('02','second-final'),('03','third-catalog'),
                   ('04','fourth-catalog'),('05','catalog')]:
        s=(annual/(name+'.js')).read_text()
        d=json.JSONDecoder().raw_decode(s[s.index('{'):])[0]
        edition=versions[v]={'book':[],'extras':[]}
        for n,slot in enumerate(d['order'],1):
            pane='abc'.find(slot[-1])
            k=find(annual/d['files'][int(slot.rstrip('abc'))],pane)
            edition['book'].append(k)
            rows[k]['tags'].append([v,'正卷',f'{n:02d}'])

    s=(annual.parent.parent/'HippyGhosts-05B-review.html').read_text()
    old=json.JSONDecoder().raw_decode(s.split('const {photos,book,takes}= ')[1])[0]
    edition=versions['05B']={'book':[],'extras':[]}
    for key,group in [('book','book'),('takes','extras')]:
        for r in old[key]:
            k=frame(annual,r)
            edition[group].append(k)
            rows[k]['tags'].append(['05B','正卷' if key=='book' else '另选',r['id']])

    for v in versions:
        versions[v]['pairs']=[]
    six=read(annual/'six/selection.json')['takes']
    folder=annual/'seven'
    seven=json.JSONDecoder().raw_decode((folder/'index.html').read_text().split('const D=')[1])[0]
    for v,items,folder in [('06',six,annual/'six'),('07',seven['pairs'],folder)]:
        for a,b in zip(items[::2],items[1::2]):
            x,y=frame(folder,a),frame(folder,b)
            versions[v]['pairs'].append([x,y])
            if v=='07':rows[x]['tags'].append([v,'对照',a['id']])
    for v,name in [('08','eight'),('09','nine'),('10','ten')]:
        folder=annual/name
        sel=read(folder/'selection.json')
        for k in sel['pairs']:
            row=sel['rows'][k]
            versions[v]['pairs'].append([find(folder/row['source'],row['cell']),find(folder/row['photo'])])
    for version,edition in versions.items():
        for a,b in edition['pairs']:
            assert a!=b and rows[a]['scene']==rows[b]['scene'], (version,a,b)
