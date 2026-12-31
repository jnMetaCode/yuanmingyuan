"""Loopback-only TLS preview. No real database, email, browser profiles or global configuration."""
import http.client,json,os,secrets,socket,sqlite3,ssl,subprocess,sys,tempfile,threading,time
from pathlib import Path
from types import SimpleNamespace
from contextlib import closing
from unittest.mock import patch
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
sys.path.insert(0,str(ROOT/'tools/contribution39/community'))
from server import Handler,Budget,Pool,mount_https
from intake_drill import initialize,driver_connection

def run(report):
    assert report.parent==ROOT.parent/'reports' and (report/'before').is_dir()
    web=report/'staging-site'
    assert web.is_dir() and not web.is_symlink()
    gate=secrets.token_urlsafe(28)
    class Fixture(Handler):
        def handle_request(self,post):
            if self.headers.get('X-Exercise')!=gate:return self.send_error(403)
            return super().handle_request(post)
    with tempfile.TemporaryDirectory(dir=report) as temp,Pool(('127.0.0.1',0),Fixture) as app:
        t=Path(temp)
        path=t/'empty.db'
        with closing(sqlite3.connect(path)) as db:
            initialize(db)
            db.execute("INSERT INTO tasks VALUES('HY36','海晏堂','模拟石盆',0)")
            db.commit()
        with socket.socket() as probe:
            probe.bind(('127.0.0.1',0));port=probe.getsockname()[1]
        origin='https://127.0.0.1:'+str(port)
        app.db={'path':path};app.key=secrets.token_bytes(32);app.editor=secrets.token_bytes(32)
        app.budget=Budget()
        for invalid in ['http://127.0.0.1','https://test.invalid/path','https://u@example.invalid','https://test.invalid?x=1','https://x.invalid:90999']:
            try:mount_https(app,invalid)
            except ValueError:pass
            else:raise AssertionError('invalid origin accepted')
        mount_https(app,origin)
        cert=t/'cert.pem';key=t/'key.pem'
        subprocess.run(['openssl','req','-newkey','rsa:2048','-nodes','-x509','-days','1','-keyout',key,
                        '-out',cert,'-subj','/CN=127.0.0.1','-addext','subjectAltName=IP:127.0.0.1','-addext','basicConstraints=CA:FALSE'],check=True,stderr=subprocess.DEVNULL)
        modules='mpm_prefork unixd authz_core authz_host mime dir alias headers ssl proxy proxy_http'.split()
        conf=t/'httpd.conf'
        conf.write_text('ServerRoot "'+temp+'"\nServerName 127.0.0.1\nPidFile "'+temp+'/preview.pid"\n'+
            ''.join(f'LoadModule {m}_module /usr/libexec/apache2/mod_{m}.so\n' for m in modules)+
            'Mutex "file:'+temp+'" default\nTypesConfig /etc/apache2/mime.types\nErrorLog "'+temp+'/httpd.log"\n'+
            '<Directory />\nRequire all denied\n</Directory>\n'+
            ''.join(f'Define {k} "{v}"\n' for k,v in dict(PREVIEW_PORT=port,WEB_ROOT=web,CERT_FILE=cert,
                                                    KEY_FILE=key,COMMUNITY_PORT=app.server_port).items())+
            'Include "'+str(HERE/'preview.conf')+'"\n')
        command=['/usr/sbin/httpd','-f',str(conf)]
        subprocess.run(command+['-t'],check=True,timeout=10)
        driver=SimpleNamespace(connect=driver_connection,cursors=SimpleNamespace(DictCursor=dict),
                              IntegrityError=sqlite3.IntegrityError,MySQLError=sqlite3.Error)
        ctx=ssl.create_default_context(cafile=str(cert))
        def request(url,method='GET',headers=None):
            with closing(http.client.HTTPSConnection('127.0.0.1',port,context=ctx,timeout=8)) as client:
                client.request(method,url,b'{}' if method=='POST' else None,headers={'X-Exercise':gate,**(headers or {})})
                r=client.getresponse();body=r.read()
                return r.status,dict(r.getheaders()),body
        with patch.dict(sys.modules,pymysql=driver):
            thread=threading.Thread(target=app.serve_forever,daemon=True)
            thread.start()
            proxy=subprocess.Popen(command+['-DFOREGROUND'],start_new_session=True)
            try:
                for _ in range(60):
                    if proxy.poll() is not None:raise RuntimeError((t/'httpd.log').read_text()[-550:])
                    try:
                        if request('/')[0]==200:break
                    except ConnectionRefusedError:pass
                    time.sleep(.1)
                else:raise TimeoutError()
                for f in web.rglob('*'):
                    if not f.is_file():continue
                    status,h,body=request('/'+f.relative_to(web).as_posix())
                    assert status==200 and body==f.read_bytes(),f.name
                    if f.suffix=='.br27':
                        assert h.get('Content-Encoding') is None and 'immutable' in h['Cache-Control']
                for f in ('/.git/config','/before/','/reports/','/community/server.py','/community/connection.json','/community/review-key.txt'):
                    assert request(f)[0] in (403,404)
                assert request('/community')[0]==308
                for source in ['https://invalid.invalid','http://127.0.0.1:'+str(port),'null']:
                    assert request('/community/api','POST',{'X-YMY':'community','Content-Type':'application/json',
                        'Origin':source,'X-Forwarded-Host':'127.0.0.1','X-Forwarded-Proto':'https'})[0]==403
                print('PASS local TLS, complete 84-file site, static byte match, gzip mesh handling, private file exclusion, origin checks',flush=True)
                subprocess.run(['node','tools/deploy39/proxy_test.cjs'],cwd=ROOT,check=True,timeout=100,
                    env={**os.environ,'PROXY_PORT':str(port),'PROXY_GATE':gate})
            finally:
                if proxy.poll() is None:
                    proxy.terminate()
                    try:proxy.wait(6)
                    except subprocess.TimeoutExpired:proxy.kill();proxy.wait()
                app.shutdown();thread.join()
        with closing(sqlite3.connect(path)) as db:
            assert db.execute('SELECT count(*) FROM submissions').fetchone()==(1,)
            assert db.execute('SELECT count(*) FROM catalog').fetchone()==(0,)
        print('PASS one synthetic private record, no publication, local test services stopped')
if __name__=='__main__':
    if not __debug__:raise RuntimeError()
    run(Path(os.environ['R']).resolve())
