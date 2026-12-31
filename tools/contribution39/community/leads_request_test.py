"""Exercise Handler against byte buffers only. Never bind a port or import a DB driver."""
import io,json,sqlite3,sys
from types import SimpleNamespace
from unittest.mock import patch
from contextlib import contextmanager
from leads_test import fixture,Cursor
from server import Handler,Budget

class FakeCursor(Cursor):
    def execute(self,sql,args=()):
        if sql=='SET TRANSACTION ISOLATION LEVEL READ COMMITTED':return self
        return super().execute(sql,args)

class Request(Handler):
    def finish(self):self.wfile.flush()
    def setup(self):
        self.connection=SimpleNamespace(settimeout=lambda _:None)
        self.rfile,self.wfile=self.request

def test():
    db=fixture()
    db.create_function('GET_LOCK',2,lambda *_:1)
    @contextmanager
    def cursor():
        with db:
            c=db.cursor(factory=FakeCursor)
            try:yield c
            finally:c.close()
    @contextmanager
    def connect(**kwargs):
        yield SimpleNamespace(cursor=cursor,commit=db.commit)
    driver=SimpleNamespace(connect=connect,cursors=SimpleNamespace(DictCursor=dict),
                           IntegrityError=sqlite3.IntegrityError,MySQLError=sqlite3.Error)
    server=SimpleNamespace(host='demo.invalid',db={},key=b'sim-review',editor=b'sim-editor',
                           budget=Budget(),cookie='mock')
    def send(data=None,cookie='',role='',path='/api',expected=200):
        raw=json.dumps(data,ensure_ascii=False).encode() if data else b''
        head=[('POST' if data else 'GET')+' '+path+' HTTP/1.0','Host: demo.invalid',
              'Origin: http://demo.invalid','Content-Type: application/json','X-YMY: community',
              'Content-Length: '+str(len(raw)),'X-Reviewer: '+role,'Cookie: '+cookie,'','']
        source=io.BytesIO('\r\n'.join(head).encode()+raw)
        out=io.BytesIO()
        with patch.dict(sys.modules,pymysql=driver):
            Request((source,out),('mock',0),server)
        headers,body=out.getvalue().split(b'\r\n\r\n',1)
        assert int(headers.split()[1])==expected and b'Cache-Control: no-store' in headers
        for line in headers.decode().split('\r\n'):
            if line.startswith('Set-Cookie: '):
                assert 'HttpOnly' in line and 'SameSite=Strict' in line
                cookie=line[12:].split(';')[0]
        return (json.loads(body) if b'application/json' in headers else body),cookie
    assert b'leadPanel' in send(path='/leads.js')[0]
    query=dict(action='leadList')
    new=dict(action='leadNew',topic='模拟题目',body='模拟私有线索',ok=True,nonce='1'*32)
    send(new,expected=401)
    _,author=send(query)
    _,reviewer=send(query,role='sim-review')
    assert author and reviewer and author!=reviewer
    uid=send(new,author)[0]['id']
    assert send(new,author)[0]['repeated']
    assert not send(query,reviewer)[0]['total']
    send(query,reviewer,'sim-editor',expected=403)
    review=dict(id=uid,action='leadReview',revision=0,verdict='需补证',remark='补充模拟来源')
    send(review,author,'sim-review',expected=403)
    send(review,reviewer,'sim-review')
    send(dict(id=uid,action='leadReply',revision=1,remark='模拟书目页码'),author)
    send(dict(review,revision=2,verdict='已关联',related='HY36'),reviewer,'sim-review')
    assert send(query,author)[0]['rows'][0]['status']=='已关联'
    assert not send(path='/catalog')[0]['items']
    send(dict(action='leadWithdraw',id=uid),author)
    assert not send(query,reviewer,'sim-review')[0]['total']
    db.close()
    print('PASS buffered HTTP handler, simulated cookie roles, retry, review, supplement, association, private list and withdrawal. SQLite only.')

if __name__=='__main__':
    if not __debug__:raise RuntimeError('Assertions required')
    test()
