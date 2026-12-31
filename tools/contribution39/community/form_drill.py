"""One isolated browser exercise with artificial records. No live DB or real recipients."""
import json,sqlite3,sys,tempfile,threading,os,subprocess,secrets
from pathlib import Path
from unittest.mock import patch
from contextlib import closing
from types import SimpleNamespace
from intake_drill import initialize,driver_connection,picture
from server import Handler,Pool,Budget
from rank_mail import RankMail
import io,zipfile
from PIL import Image
HERE=Path(__file__).resolve().parent
def main():
    root=Path(os.environ['R']).resolve()
    assert root.parent==HERE.parents[3]/'reports' and (root/'before').is_dir()
    gate=secrets.token_urlsafe(32)
    replies=[]
    class Fixture(Handler):
        def reply(self,code,obj,*args,**kw):
            # Simulate a truncated acknowledgement after the fourth transaction commits.
            if code==200 and isinstance(obj,dict) and 'receipt' in obj and 'id' in obj:
                replies.append((obj['id'],obj['receipt']))
                if len(replies)==4:obj={'receipt':obj['receipt']}
            if code>=400:print('Fixture response',code, obj.get('message','') if isinstance(obj,dict) else '',flush=True)
            return super().reply(code,obj,*args,**kw)
        def handle_request(self,post):
            if post:print('Fixture POST, origin match',self.headers.get('Origin')=='http://'+self.server.host,flush=True)
            if self.headers.get('X-Exercise')!=gate:
                return self.send_error(403)
            return super().handle_request(post)
    with tempfile.TemporaryDirectory(dir=root) as work:
        path=Path(work)/'empty.sqlite'
        with closing(sqlite3.connect(path)) as conn:
            initialize(conn)
            conn.execute("INSERT INTO tasks VALUES ('B-01','模拟园林','第二项任务',0)")
            conn.commit()
        driver=SimpleNamespace(connect=driver_connection,cursors=SimpleNamespace(DictCursor=dict),
                              IntegrityError=sqlite3.IntegrityError,MySQLError=sqlite3.Error)
        with patch.dict(sys.modules,pymysql=driver),Pool(('127.0.0.1',0),Fixture) as app:
            app.host='127.0.0.1:'+str(app.server_port)
            app.db={'path':path}
            app.key=b'synthetic-review'
            app.editor=b'synthetic-editor'
            app.cookie='test39'
            app.budget=Budget()
            # Private in-memory channel to the local test runner. No code in HTTP or files.
            read_fd,write_fd=os.pipe()
            def simulate(address,code):
                assert address=='visitor@example.invalid'
                os.write(write_fd,code.encode('ascii'))
            app.rank_mail=RankMail(secrets.token_bytes(32),simulate)
            t=threading.Thread(target=app.serve_forever,daemon=True)
            t.start()
            try:
                for ext,fmt in [('jpg','JPEG'),('pdf','PDF')]:
                    Image.new('RGB',(48,32),'teal').save(Path(work)/('sample.'+ext),fmt)
                (Path(work)/'sample.png').write_bytes(picture()[0])
                subprocess.run(['node','tools/form39.cjs'],cwd=HERE.parents[2],timeout=180,check=True,
                    pass_fds=(read_fd,),env={**os.environ,'FORM39_MAIL':str(read_fd),'FORM39_GATE':gate,'FORM39_PORT':str(app.server_port),'FORM39_TMP':work})
            finally:
                app.shutdown()
                t.join()
                os.close(write_fd);os.close(read_fd)
        assert len(replies)==5 and replies[3]==replies[4]
        with closing(sqlite3.connect(path)) as db:
            assert db.execute('SELECT count(*) FROM rank_links').fetchone()==(0,)
            assert db.execute('SELECT count(*) FROM catalog').fetchone()==(0,)
            assert db.execute('SELECT count(*) FROM submissions').fetchone()==(3,)
            assert db.execute('SELECT count(*) FROM reviews').fetchone()==(2,)
            assert db.execute('SELECT count(*) FROM submitter_info').fetchone()==(0,)
            for ext,raw in db.execute('SELECT ext,original FROM attachments'):
                assert raw==(Path(work)/('sample.'+ext)).read_bytes()
            assert db.execute('SELECT count(*) FROM attachments').fetchone()==(2,)
        with zipfile.ZipFile(Path(work)/'offline.zip') as z:
            assert z.testzip() is None and z.namelist()==['资料说明.txt','附件.png']
            assert z.read('附件.png')==picture()[0]
            assert '模拟石盆' in z.read('资料说明.txt').decode('utf-8-sig')
        for name,count in [('withCard.zip',3),('textCard.zip',2)]:
            with zipfile.ZipFile(Path(work)/name) as z:
                assert z.testzip() is None and len(z.namelist())==count
                card=z.read('提交人信息（请勿公开）.txt').decode('utf-8-sig')
                assert '演练投稿者' in card and 'demo@example.invalid' in card
                assert '演练投稿者' not in z.read('资料说明.txt').decode('utf-8-sig')
                assert b'demo@' not in z.read('资料说明.txt')
        print('PASS ZIPs with/without file and contact, exact attachments, contact erased, two reviews, no public entries.')
if __name__=='__main__':
    if not __debug__:raise RuntimeError()
    main()
