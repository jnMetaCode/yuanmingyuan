"""Synthetic request/restore drill. No network, real accounts, uploads or MySQL.

Each buffered request has a fresh SQLite connection. BEGIN IMMEDIATE serializes
writers before reading. This tests the application under overlapping requests,
not InnoDB locking, grants, deadlocks or MySQL backup tooling.
"""
import hashlib
import io
import json
from pathlib import Path
import re
import sqlite3
import sys
import tempfile
import threading
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing, contextmanager
from types import SimpleNamespace
from unittest.mock import patch

from PIL import Image
from leads_request_test import Request, FakeCursor
from server import Budget

HERE = Path(__file__).resolve().parent
TABLES = ('tasks','visitors','submissions','attachments','reviews','contribution_events',
          'model_decisions','leads','lead_steps','submitter_info','rank_links','catalog')


def initialize(db):
    # Translate the project's empty DDL, retaining relationships and delete actions.
    for name in ('schema.sql', 'workflow.sql', 'leads.sql'):
        sql = (HERE/name).read_text()
        sql = re.sub(r',\s*INDEX\([^)]+\)', '', sql)
        sql = re.sub(r'ENUM\([^)]+\)', 'TEXT', sql)
        sql = re.sub(r'\b(?:BIGINT|INT) UNSIGNED AUTO_INCREMENT PRIMARY KEY',
                     'INTEGER PRIMARY KEY AUTOINCREMENT', sql)
        for term in (' CHARACTER SET ascii',' COLLATE ascii_bin',' ENGINE=InnoDB',' SQL SECURITY INVOKER'):
            sql = sql.replace(term, '')
        db.executescript(sql)
    db.execute("INSERT INTO tasks VALUES ('A-01','演练','模拟石盆',0)")
    db.execute("INSERT INTO tasks VALUES ('A-02','演练','暂停项',1)")
    db.commit()


@contextmanager
def driver_connection(path, **_):
    with closing(sqlite3.connect(path, timeout=10)) as db:
        db.execute('PRAGMA foreign_keys=ON')
        db.row_factory = lambda cur, row: dict(zip([d[0] for d in cur.description], row))
        db.create_function('GET_LOCK', 2, lambda *_: 1)
        db.create_function('SHA2', 2, lambda uid, _: hashlib.sha256(uid.encode()).hexdigest())
        db.create_function('UNHEX', 1, bytes.fromhex)
        db.execute('BEGIN IMMEDIATE')
        yield SimpleNamespace(cursor=lambda:closing(db.cursor(factory=FakeCursor)), commit=db.commit)
        # Closing without commit rolls back a rejected or interrupted request.


def send(app, cookie='', role='', data=None, raw=None, path='/api', expect=200):
    binary = raw is not None
    if not binary:
        raw = json.dumps(data, ensure_ascii=False).encode() if data else b''
    headers = [('POST' if raw else 'GET')+' '+path+' HTTP/1.0',
               'Host: demo.invalid','Origin: http://demo.invalid','X-YMY: community',
               'Content-Type: application/'+('octet-stream' if binary else 'json'),
               'Content-Length: '+str(len(raw)), 'X-Reviewer: '+role, 'Cookie: '+cookie,'','']
    out = io.BytesIO()
    Request((io.BytesIO('\r\n'.join(headers).encode()+raw), out), ('mock',0), app)
    head, body = out.getvalue().split(b'\r\n\r\n',1)
    status = int(head.split()[1])
    assert b'Cache-Control: no-store' in head and status in (expect if isinstance(expect,tuple) else (expect,)), (status,expect)
    for line in head.decode().split('\r\n'):
        if line.startswith('Set-Cookie: '):
            assert 'HttpOnly' in line and 'SameSite=Strict' in line
            cookie = line[12:].split(';')[0]
    return status, json.loads(body) if b'application/json' in head else body, cookie


def overlap(*jobs):
    gate = threading.Barrier(len(jobs),timeout=10)
    def run(job):
        gate.wait()
        return job()
    with ThreadPoolExecutor(len(jobs)) as pool:
        return list(pool.map(run,jobs))


def picture():
    img = Image.new('RGB',(32,24),'teal')
    raw, thumb = io.BytesIO(), io.BytesIO()
    exif = Image.Exif()
    exif[270] = 'private-fiction-only'
    img.save(raw,'PNG',exif=exif)
    img.save(thumb,'JPEG')
    return raw.getvalue(),thumb.getvalue()


def frame(data, payload):
    meta = json.dumps(dict(data, mime='image/png', fileHash=hashlib.sha256(payload).hexdigest())).encode()
    return len(meta).to_bytes(4,'big') + meta + payload


def restore(source, target):
    assert not target.exists()
    with closing(sqlite3.connect(source)) as db, closing(sqlite3.connect(target)) as restored:
        db.backup(restored)
        assert restored.execute('PRAGMA integrity_check').fetchall()==[('ok',)]
        assert not restored.execute('PRAGMA foreign_key_check').fetchall()
        for name in TABLES:
            query = 'SELECT * FROM '+name+' ORDER BY 1,2'
            rows = db.execute(query).fetchall()
            assert rows and rows == restored.execute(query).fetchall(), name
    print('PASS SQLite backup and restore, eleven nonempty tables and public view, foreign keys and integrity')


def run(root):
    path = root/'empty.db'
    with closing(sqlite3.connect(path)) as db:
        initialize(db)
    app = SimpleNamespace(host='demo.invalid', db=dict(path=path),key=b'review',editor=b'edit',
                          budget=Budget(),cookie='simulation')
    driver = SimpleNamespace(connect=driver_connection, cursors=SimpleNamespace(DictCursor=dict),
                             IntegrityError=sqlite3.IntegrityError, MySQLError=sqlite3.Error)
    original,preview = picture()
    def fixture_preview(raw, ext):
        # Only this exact in-memory fixture is accepted. No external files or parser fallback.
        assert raw==original and ext=='png'
        return preview
    def post(who, op, role='', expect=200, **fields):
        return send(app,who,role,data=dict(action=op,**fields),expect=expect)[1]
    with patch.dict(sys.modules,pymysql=driver),patch('server.parse_attachment',fixture_preview):
        author,other,reviewer,editor = [send(app,data=dict(action='session'))[2] for _ in range(4)]
        assert len({author,other,reviewer,editor})==4
        lead = dict(action='leadNew',topic='虚构桥名',place='模拟地点',body='演练图中可见题签',ok=True,nonce='a'*32)
        batch = overlap(*[lambda:send(app,author,data=lead) for _ in range(5)])
        uid = batch[0][1]['id']
        assert all(x[1]['id']==uid for x in batch) and sum(bool(x[1].get('repeated')) for x in batch)==4
        send(app,author,data=dict(lead,body='另一份稿件'),expect=409)
        assert post(other,'leadList')['total']==0
        post(editor,'leadList','edit',403)
        step = dict(action='leadReview',id=uid,revision=0,remark='请查明图号',verdict='需补证')
        send(app,author,'review',data=step,expect=403)
        def review(who):
            return send(app,who,'review',data=step,expect=(200,409))[0]
        assert sorted(overlap(lambda:review(reviewer),lambda:review(other)))==[200,409]
        post(other,'leadReply',expect=404,id=uid,revision=1,remark='不是原作者')
        post(author,'leadReply',id=uid,revision=1,remark='虚构题签第九页')
        link = dict(step,revision=2,verdict='已关联',remark='仅演练关联')
        send(app,reviewer,'review',data=dict(link,related='A-02'),expect=400)
        send(app,reviewer,'review',data=dict(link,related='A-01'))
        assert post(author,'leadList')['rows'][0]['revision']==3
        print('PASS five overlapping lead deliveries, one record, two competing reviews, self-review refused, reply and link')
        note = dict(action='submit',task='A-01',body='虚构的非公开文字内容',source='模拟图册',privateName='模拟投稿人',contact='demo@example.invalid',ok=True,receipt='1'*32)
        saved = send(app,author,data=note)[1]
        review_fields = dict(id=saved['id'],feedback='演练补证说明',verdict='需补证')
        post(reviewer,'review','review',**review_fields)
        child = dict(note,parent=saved['id'],share=True,picture=True,excerpt='虚构公开摘要用于演练',receipt='2'*32)
        packet = frame(child,original)
        send(app,author,raw=packet[:-1],expect=400)
        send(app,other,raw=packet,expect=400)
        # Abort after insertion to verify that the submission and blob roll back together.
        with closing(sqlite3.connect(path)) as db:
            db.execute("""CREATE TRIGGER interrupt_write BEFORE INSERT ON contribution_events
                        BEGIN SELECT RAISE(ABORT,'fixture rollback'); END""")
            send(app,author,raw=packet,expect=409)
            assert db.execute('SELECT COUNT(*) FROM submissions').fetchone()==(1,)
            assert db.execute('SELECT COUNT(*) FROM attachments').fetchone()==(0,)
            db.execute('DROP TRIGGER interrupt_write')
        posted = overlap(*[lambda:send(app,author,raw=packet) for _ in range(3)])
        item = posted[0][1]['id']
        assert len({x[1]['id'] for x in posted})==1 and sum(bool(x[1].get('repeated')) for x in posted)==2
        for who,role in [(other,''),(editor,'edit')]:
            post(who,'file',role,404,id=item)
        assert post(reviewer,'file','review',id=item)==original
        send(app,path='/picture/'+item,expect=404)
        approval = dict(id=item,verdict='可作参考',feedback='模拟核对记录',scope='仅演练用',checked=True,listed=True)
        post(author,'review','review',403,**approval)
        post(reviewer,'review','review',**approval)
        decision = dict(id=item,previous=0,verdict='模型采纳',explanation='虚构版本仅供演练使用',revision='DEMO',confirmed=True)
        post(reviewer,'decide','edit',403,**decision)
        post(author,'decide','edit',403,**decision)
        post(editor,'decide','edit',**decision)
        post(editor,'decide','edit',409,**decision)
        print('PASS corrupt frame and unrelated supplement refused, rollback, three simultaneous retries, private original, independent decision')
        restored = root/'restored.db'
        with closing(sqlite3.connect(path)) as db:
            db.execute('INSERT INTO rank_links SELECT sid,randomblob(32) FROM visitors LIMIT 1')
            db.commit()
        restore(path,restored)
        app.db['path']=restored
        public = send(app,path='/catalog')[1]
        assert public['total']==1 and public['items'][0]['excerpt']==child['excerpt']
        assert not any(v in str(public) for v in [note['body'],note['source'],note['privateName'],note['contact'],lead['topic'],lead['body']])
        assert send(app,path='/picture/'+item)[1]==preview and b'private-fiction-only' not in preview
        assert post(author,'file',id=item)==original
        assert post('','progress',receipt=child['receipt'])['decision']=='模型采纳'
        assert [x['revision'] for x in post(author,'leadList')['rows'][0]['steps']]==[1,2,3]
        post(author,'unlist',id=item)
        send(app,path='/picture/'+item,expect=404)
        post(author,'withdraw',id=item)
        post('','progress',expect=404,receipt=child['receipt'])
        send(app,author,raw=packet,expect=409)
        post(author,'leadWithdraw',id=uid)
        send(app,author,data=lead,expect=409)
        assert not post(author,'leadList')['total']
        assert send(app,path='/catalog')[1]['total']==0
        with closing(sqlite3.connect(restored)) as db:
            for name in ('lead_steps','leads','attachments','model_decisions'):
                assert not db.execute('SELECT COUNT(*) FROM '+name).fetchone()[0]
            assert not db.execute('PRAGMA foreign_key_check').fetchall()
        print('PASS restored history, preview only, unlisting, withdrawal cascade, expired receipt and stale replay refused')


if __name__=='__main__':
    if not __debug__:raise RuntimeError('Assertions required')
    with tempfile.TemporaryDirectory(prefix='ymy39-intake-') as scratch:
        run(Path(scratch))
    print('PASS scratch cleaned. SQLite serialized writers, synthetic preview, simulated roles, no MySQL or network')
