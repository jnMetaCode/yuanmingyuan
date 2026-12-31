"""Check the rehearsal files and local link destinations without network access."""
import re,hashlib,json,sys,base64
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin,urlsplit,parse_qs
from collections import Counter
R=Path(sys.argv[1]).resolve()
folder=R/'体验站'
manifest=json.loads((R/'体验站清单.json').read_text())
tasks=json.loads(Path('tools/contribution39/targets.json').read_text())
assert {str(p.relative_to(folder)) for p in folder.rglob('*') if p.is_file()}==set(manifest)
known=set()
if (R/'八图匹配.json').exists():
    known.update(v['sha256'] for v in json.loads((R/'八图匹配.json').read_text())['items'].values())
if (R/'古今漫游.html').exists():
    raw=(R/'古今漫游.html').read_bytes()
    payload=json.loads(re.search(rb'<script id="private39" type="application/json">(.*?)</script>',raw)[1])
    assert len(payload)==13 and sum(map(len,payload.values()))==47
    for item in (item for group in payload.values() for item in group):
        data=base64.b64decode(item['src'].split(',')[1])
        known.add(hashlib.sha256(data).hexdigest())
    del raw,payload
print('reference digests excluded',len(known))
counts=Counter()
class CheckLinks(HTMLParser):
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        if tag=='article':
            counts['articles']+=1
        for key in ('src','href'):
            url=attrs.get(key)
            if not url or url.startswith(('data:','https://','http://')):continue
            u=urlsplit(urljoin('https://preview.invalid/'+name,url))
            link=u.path.lstrip('/')
            assert link in manifest,(name,link)
            if link=='feedback/index.html' and u.fragment:
                assert u.fragment in tasks
                counts['feedback']+=1
            if tag=='script':
                assert hashlib.sha256((folder/link).read_bytes()).hexdigest().startswith(link.split('.')[-2])
            if 'part' in parse_qs(u.query):
                assert parse_qs(u.query)['part'][0] in tasks
                counts['parts']+=1
            counts['static links']+=1
for name,info in manifest.items():
    path=folder/name
    assert not path.is_symlink() and path.resolve().is_relative_to(folder)
    body=path.read_bytes()
    assert len(body)==info['bytes'] and hashlib.sha256(body).hexdigest()==info['sha256']
    assert info['sha256'] not in known
    assert not name.endswith(('.sql','.sqlite','.glb','.log','.blend','.bin','.py','.pdf','.zip'))
    if name.endswith('.html'):
        checker=CheckLinks()
        checker.feed(body.decode());checker.close()
    if name.endswith(('.js','.html')):
        assert b'id="private39"' not in body
        for b64 in re.findall(rb'data:image/\w+;base64,([a-zA-Z0-9+/=]+)',body):
            assert hashlib.sha256(base64.b64decode(b64)).hexdigest() not in known
            counts['inline image checks']+=1
    if name.startswith('park/mesh39/'):
        assert info['sha256'].startswith(name.split('.')[1])
        counts['models']+=1
    counts['files']+=1
assert counts['models']==6 and counts['feedback']==counts['articles']==373 and counts['parts']==163
# Every image embedded in the guide must match a checked model plate.
guide=(folder/'guide/index.html').read_bytes()
allowed={info['sha256'] for name,info in manifest.items()
         if name.startswith(('park/covers39/','park/stone36/new-')) and name.endswith('.jpg')}
shown=re.findall(rb'data:image/jpeg;base64,([a-zA-Z0-9+/=]+)',guide)
digests={hashlib.sha256(base64.b64decode(b,validate=True)).hexdigest() for b in shown}
assert len(shown)==len(digests)==17 and digests<=allowed and digests.isdisjoint(known)
for edition,filename in [(b'local','游园指南.html'),(b'single','十三景共研.html')]:
    expected=guide.replace(b'data-edition="web"',b'data-edition="'+edition+b'"',1)
    assert expected!=guide and Path(filename).read_bytes()==expected
    if (R/filename).exists():
        assert (R/filename).read_bytes()==expected
counts['guide model plates']=len(digests)
print('PASS',dict(counts))

# Treat the four downloads as navigation sources too. Their historical originals
# stay unchanged. Compare every non-navigation field, including external citations.
import csv
def records(path):
    with path.open(newline='',encoding='utf-8-sig') as stream:
        return list(csv.reader(stream))
total=0
for title,columns in {
    'references29':{14:'atlas/index.html#'},
    'alignment31':{10:'park/index.html?part='},
    'jiuzhou31':{8:'park/index.html?part=',9:'feedback/index.html#'},
    'footprints29':{11:'park/index.html?roof='},
}.items():
    name='park/'+title+'.csv'
    src=records(Path('public')/name)
    dest=records(folder/name)
    assert len(src)==len(dest) and src[0]==dest[0]
    for a,b in zip(src[1:],dest[1:]):
        ident=a[0]
        assert len(a)==len(b)
        for i,(original,staged) in enumerate(zip(a,b)):
            if i not in columns:
                assert original==staged
                continue
            expected=columns[i]+ident+('&proof=1' if title=='alignment31' else '')
            assert staged=='../'+expected,(name,ident,staged)
            u=urlsplit(urljoin('https://preview.invalid/rehearsal/'+name,staged))
            assert u.path.startswith('/rehearsal/') and u.path[len('/rehearsal/'):] in manifest
            if title!='footprints29':assert ident in tasks
            if title=='references29':assert f'id="{ident}"' in (folder/'atlas/index.html').read_text()
            total+=1
assert total==1227
print('PASS',total,'CSV navigation targets and unchanged non-navigation columns')
