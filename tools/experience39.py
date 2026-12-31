"""Assemble a read-only static rehearsal tree in a fresh report. No serving or upload."""
import csv, hashlib, json, re, sys
from pathlib import Path
from html import escape
from PIL import Image
from io import BytesIO, StringIO

root=Path(__file__).resolve().parents[1]
public=root/'public'
report=Path(sys.argv[1]).resolve()
if report.parent != root.parent/'reports' or not re.fullmatch(r'V39-\d{8}-\d{4,6}',report.name):
    raise ValueError('需要本轮报告目录')
out=report/'体验站'
out.mkdir()
tasks=json.loads((root/'tools/contribution39/targets.json').read_text())
manifest={}
def digest(b):
    return hashlib.sha256(b).hexdigest()
def put(name,data):
    if isinstance(data,str):
        data=data.encode()
    if name in ('park/index.html','feedback/index.html'):
        assert data.count(b'<head>')==1
        data=data.replace(b'<head>',b'<head><meta name="ymy-static39" content="offline-notes">')
    path=out/name
    assert not path.exists() and path.resolve().is_relative_to(out)
    if name.endswith('.jpg'):
        with Image.open(BytesIO(data)) as img:
            assert 34853 not in img.getexif()
            img.verify()
    elif not name.endswith('.br27'):
        text=data.decode('utf-8')
        for marker in ('yuanmingyuan-evidence.vasthen67.chatgpt.site','/Users/','file:///','id="private39"','review-key.txt','editor-key.txt','/reports/V39-'):
            assert marker not in text,(name,marker)
    path.parent.mkdir(parents=True,exist_ok=True)
    with path.open('xb') as stream:
        stream.write(data)
    manifest[name]=dict(bytes=len(data),sha256=digest(data))
def take(name,expected=None):
    path=public/name
    assert not path.is_symlink() and path.resolve().is_relative_to(public)
    raw=path.read_bytes()
    if expected:
        assert digest(raw)[:20]==expected,name
    put(name,raw)

# Include only this build's mesh URLs. Never enumerate the development tree for delivery.
for section,js in [('park','park.js'),('visit','gallery.js')]:
    body=(public/section/js).read_bytes()
    tag=digest(body)[:20]
    html=(public/section/'index.html').read_text()
    ref=js+'?v='+tag
    assert html.count(ref)==1
    versioned=js[:-3]+'.'+tag+'.js'
    put(section+'/'+versioned,body)
    put(section+'/index.html',html.replace(ref,versioned))
    take(section+'/three-license.txt')
web=(public/'park/park.js').read_text()
meshes=set(re.findall(r'\./(mesh39/\w+\.([a-f0-9]{20})\.bin\.br27)',web))
assert len(meshes)==6 and '.br27?v=38' not in web
for name,sha in sorted(meshes):
    take('park/'+name,sha)
for name in ['earth','tiles','paving','sky','marble','finish','boulder','small-sky','small-paving','small-marble','small-finish']:
    take('park/'+name+'.jpg')
take('park/credits.txt')
# Preserve historical CSV sources. Rebase only the old site's own navigation
# columns in this static copy, leaving outside citations unchanged.
for name in ('references29','footprints29','alignment31','jiuzhou31'):
    rel='park/'+name+'.csv'
    table=list(csv.reader((public/rel).read_text(encoding='utf-8-sig').splitlines(keepends=True)))
    stream=StringIO(newline='')
    writer=csv.writer(stream)
    writer.writerow(table[0])
    for row in table[1:]:
        for i,cell in enumerate(row):
            if cell.startswith('https://yuanmingyuan-evidence.vasthen67.chatgpt.site/'):
                path=cell.split('/',3)[3]
                if path.startswith('#'):path='feedback/index.html'+path
                if path.startswith('park/?'):path='park/index.html?'+path[6:]
                assert path.startswith(('park/index.html?','feedback/index.html#','atlas/index.html#'))
                row[i]='../'+path
        writer.writerow(row)
    put(rel,'\ufeff'+stream.getvalue())
plates=set(re.findall(r'\./((?:stone36|covers39)/[A-Za-z0-9_-]+\.jpg)\?v=([a-f0-9]{20})',web))
assert sum(name.startswith('covers39/') for name,_ in plates)==17
assert sum(name.startswith('stone36/') for name,_ in plates)>=12
for name,sha in sorted(plates):
    take('park/'+name,sha)
for group,count in [('ZD',13),('JZ',5)]:
    for i in range(1,count+1):
        take('visit/'+group+f'{i:02}.jpg')
take('feedback/index.html')
take('guide/index.html')
# A root-level standalone rehearsal. This page must never replace the existing site application.
put('index.html','''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>重返圆明园 · 体验版</title><a href="./park/index.html">进入海晏堂</a>　<a href="./guide/index.html">游园指南</a>　<a href="./feedback/index.html">提交资料</a>
<script>const q=new URLSearchParams(location.search)
const task=q.get('task')||q.get('at')
const fragment=location.hash||(task?'#'+encodeURIComponent(task):'')
if(q.has('guide')&&!task&&!q.has('research'))location.replace('./guide/index.html'+location.hash)
else if(fragment||q.has('research'))location.replace('./feedback/index.html'+fragment)
else if(location.protocol==='file:')location.replace('./guide/index.html')
else location.replace('./park/index.html'+location.search)</script></html>''')

# Text-only reference pages use the existing public CSVs, never the private literature or photographs.
def reference(section,title,source,count):
    with (out/'park'/source).open(encoding='utf-8-sig',newline='') as stream:
        rows=list(csv.reader(stream))[1:]
    assert len(rows)==len({row[0] for row in rows})==count
    records=[]
    for row in rows:
        ident=row[0]
        assert ident in tasks and re.fullmatch(r'[A-Z0-9-]+',ident)
        if section=='atlas':
            anchor=ident
            heading=row[1]+' · '+row[3]
            notes=[('依据',row[6]),('可知',row[8]),('待核',row[9])]
            target='to='+ident if row[10] and row[11] else 'scenes=all'
        else:
            anchor='record-'+ident
            heading=row[2]
            notes=[('有据部分',row[3]),('推测生成',row[4]),('待核',row[5]),('出处',row[6])]
            target='part='+ident
        fields=''.join(f'<p><b>{k}</b>　{escape(v)}</p>' for k,v in notes if v)
        records.append(f'<article id="{anchor}"><small>{ident}</small><h2>{escape(heading)}</h2>{fields}<a href="../park/index.html?{target}">回漫游查看</a>　<a href="../feedback/index.html#{ident}">提交资料</a></article>')
    page='''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>重返圆明园 · TITLE</title><style>body{background:#f6f3e9;color:#203831;font:16px/1.7 system-ui;margin:0 auto;padding:0 18px;max-width:760px}
header{position:sticky;top:0;padding:10px 0;background:#f6f3e9;border-bottom:1px solid #c7c5b2}
a,b{color:#185848}h1,h2{font:600 23px/1.5 serif;margin:5px 0}h2{font-size:20px}
input{width:100%;box-sizing:border-box;padding:10px;font:inherit;border:1px solid #b2bcae;border-radius:7px}
article{margin:16px 0;background:#fffdf7;padding:18px;border-radius:10px;scroll-margin-top:145px;overflow-wrap:anywhere}
article:target{outline:2px solid #946b38}small{color:#904420}p{margin:7px 0}</style>
<header><a href="../park/index.html">重返圆明园</a>　<span role="status"></span>
<h1>TITLE</h1><input type="search" aria-label="检索条目" placeholder="查找编号、名称或关键词"></header>
<p>文字简版 · 位置和尺度待核，研究推演仅供对照。</p>
'''.replace('TITLE',title)+''.join(records)+'''
<script>const input=document.querySelector('input'),items=Array.from(document.querySelectorAll('article'))
function render(){const q=input.value.trim().toUpperCase();let n=0
for(const el of items){el.hidden=!el.textContent.toUpperCase().includes(q);if(!el.hidden)n++}
document.querySelector('[role=status]').textContent=n+' 条'}
input.oninput=()=>{render();window.scrollTo(0,0)}
function locate(){input.value='';render();document.getElementById(location.hash.slice(1))?.scrollIntoView()}
window.addEventListener('hashchange',locate);locate()</script></html>'''
    put(section+'/index.html',page)
reference('atlas','三园图档','references29.csv',210)
reference('jiuzhou','九州清晏构件','jiuzhou31.csv',163)
(report/'体验站清单.json').write_text(json.dumps(manifest,indent=2,sort_keys=True))
print('files',len(manifest),'MiB',round(sum(f['bytes'] for f in manifest.values())/2**20,2),'meshes',len(meshes),'plates and covers',len(plates))
