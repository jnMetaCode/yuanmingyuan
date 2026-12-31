"""Check and zip a static rehearsal. No listener unless explicitly run with --preview."""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED, ZIP_STORED
from argparse import ArgumentParser
from urllib.parse import quote
import gzip,json,re,subprocess,sys,os
root=Path(__file__).resolve().parents[1]
types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
       '.csv':'text/csv; charset=utf-8','.txt':'text/plain; charset=utf-8',
       '.br27':'application/octet-stream','.jpg':'image/jpeg'}
def fixed(name):
    return bool(re.fullmatch(r'(park|visit)/(mesh39/)?\w+\.[0-9a-f]{20}\.(js|bin\.br27)',name))

def mount_path(value):
    if not re.fullmatch(r'/(?:[\w-]+/)*',value):
        raise ValueError('预览路径应以 / 开头与结尾，各段只用文字、数字、下划线或短横线')
    return value

def application(files,mount='/'):
    base=mount_path(mount).rstrip('/')
    tags={name:'"'+sha256(content).hexdigest()+'"' for name,content in files.items()}
    directories={base+'/'+name.removesuffix('/index.html') if name!='index.html' else base
                 for name in files if name=='index.html' or name.endswith('/index.html')}
    def app(env,start):
        method=env['REQUEST_METHOD']
        if method not in ('GET','HEAD'):
            start('405 Method Not Allowed',[('Allow','GET, HEAD'),('Content-Length','0')])
            return []
        # WSGI carries percent-decoded URL bytes in a Latin-1 string.
        path=env['PATH_INFO'].encode('latin-1').decode('utf-8','replace')
        if path and path in directories:
            query=quote(env.get('QUERY_STRING',''),safe="!$&'()*+,;=:@/?%~-._",encoding='latin-1')
            dest=quote(path+'/')+('?'+query if query else '')
            start('308 Permanent Redirect',[('Location',dest),('Content-Length','0'),('Cache-Control','no-cache')])
            return []
        name=path[len(mount):]+('index.html' if path.endswith('/') else '')
        if not path.startswith(mount) or name not in files:
            start('404 Not Found',[('Content-Length','0')])
            return []
        data=files[name]
        # The client explicitly decompresses .br27 gzip streams. No transport encoding.
        tag=tags[name]
        headers=[('ETag',tag),('Referrer-Policy','no-referrer'),('X-Content-Type-Options','nosniff'),
            ('Cache-Control','public, max-age=31536000, immutable' if fixed(name) else 'no-cache')]
        match=env.get('HTTP_IF_NONE_MATCH','')
        if match.strip()=='*' or any(t.strip().removeprefix('W/')==tag for t in match.split(',')):
            start('304 Not Modified',headers)
            return []
        start('200 OK',headers+[('Content-Type',types[Path(name).suffix]),('Content-Length',str(len(data)))])
        return [] if method=='HEAD' else [data]
    return app

def verify(files):
    app=application(files)
    def call(path,method='GET',code='200'):
        response=[]
        def start(status,headers):
            assert status.startswith(code+' '),(path,status)
            response.append(dict(headers))
        result=b''.join(app({'REQUEST_METHOD':method,'PATH_INFO':path},start))
        return result,response[0]
    count=0
    for name,data in files.items():
        body,headers=call('/'+name)
        assert body==data and int(headers['Content-Length'])==len(body)
        assert call('/'+name,'HEAD')==(b'',headers)
        assert 'Content-Encoding' not in headers
        if name.endswith('.br27'):
            key=Path(name).name.split('.')[0]
            assert gzip.decompress(data)==(root/'public/park'/(key+'.bin')).read_bytes()
            count+=1
        if name.endswith(('.br27','.js')):
            assert 'immutable' in headers['Cache-Control']
        if name.endswith('.html'):
            assert 'no-cache'==headers['Cache-Control']
            assert call('/'+name.removesuffix('index.html'))==(body,headers)
    assert count==6
    for path in ['/reports/','/before/','/db/','/community/','/private39','/park/unknown.js','/study39/']:
        call(path,code='404')
    call('/','POST','405')
    print('PASS in-memory WSGI, GET/HEAD pairs',len(files),'gzip bodies',count,'no sockets')

def main():
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('report',type=Path)
    parser.add_argument('--mount',type=mount_path,default='/',help='本地预览的站点路径，例如 /展览/圆明园/')
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument('--preview',action='store_true')
    mode.add_argument('--zip',action='store_true')
    args=parser.parse_args()
    report=args.report.resolve()
    if report.parent!=root.parent/'reports' or not re.fullmatch(r'V39-\d{8}-\d{4,6}',report.name):
        parser.error('请指定 V39 报告目录')
    folder=report/'体验站'
    if folder.is_symlink() or not __debug__:
        parser.error('需要真实候选目录且必须启用校验')
    subprocess.run([sys.executable,'-B','tools/experiencecheck39.py',str(report)],cwd=root,check=True)
    subprocess.run(['node','tools/sitecheck39.mjs'],cwd=root,env={**os.environ,'R':str(report)},check=True)
    manifest=json.loads((report/'体验站清单.json').read_text())
    # Serve the verified bytes, never arbitrary files from a report or working tree.
    files={}
    for name,info in sorted(manifest.items()):
        path=folder/name
        assert re.fullmatch('[a-zA-Z0-9_./-]+',name) and '..' not in name and path.suffix in types
        assert path.resolve().is_relative_to(folder) and not path.is_symlink()
        data=path.read_bytes()
        assert sha256(data).hexdigest()==info['sha256']
        files[name]=data
    verify(files)
    if args.zip:
        archive=report/'V39-static-preview.zip'
        with ZipFile(archive,'x') as z:
            for name,data in files.items():
                entry=ZipInfo(name)
                entry.external_attr=0o100644<<16
                entry.compress_type=ZIP_STORED if name.endswith(('.br27','.jpg')) else ZIP_DEFLATED
                z.writestr(entry,data)
        with ZipFile(archive) as z:
            assert z.namelist()==list(files)
            for name,data in files.items():assert z.read(name)==data
        digest=sha256(archive.read_bytes()).hexdigest()
        archive.with_suffix('.sha256').write_text(digest+'  '+archive.name+'\n')
        print('PASS ZIP reread',len(files),archive.stat().st_size,digest)
    if args.preview:
        from wsgiref.simple_server import make_server, WSGIRequestHandler
        class Quiet(WSGIRequestHandler):
            def log_message(self,*args):pass
        with make_server('127.0.0.1',0,application(files,args.mount),handler_class=Quiet) as server:
            print('http://127.0.0.1:'+str(server.server_port)+quote(args.mount),flush=True)
            server.serve_forever()
if __name__=='__main__':main()
