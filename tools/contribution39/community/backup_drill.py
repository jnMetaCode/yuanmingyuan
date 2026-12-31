"""Disposable MySQL 8 restore rehearsal. No inputs from any existing database or dump."""
import hashlib
import io
import os
from pathlib import Path
import secrets
import shutil
import subprocess
import tempfile
import time

import pymysql
from PIL import Image
from server import act, progress, Invalid

HERE=Path(__file__).resolve().parent
TABLES=['tasks','visitors','submissions','attachments','reviews','contribution_events','model_decisions','leads','lead_steps','submitter_info','rank_links']

def init_schema(conn,name):
    with conn.cursor() as c:
        c.execute(f'CREATE DATABASE {name} CHARACTER SET utf8mb4')
        conn.select_db(name)
        for filename in ('schema.sql','workflow.sql','leads.sql'):
            for ddl in (HERE/filename).read_text().split(';'):
                if ddl.strip():c.execute(ddl)

def sample(conn):
    author,reviewer,editor=[secrets.token_bytes(32) for _ in range(3)]
    buf=io.BytesIO()
    Image.new('RGB',(72,56),'teal').save(buf,'PNG')
    with conn.cursor() as c:
        c.execute("INSERT INTO tasks VALUES ('A-01','模拟景点','模拟陈设',0)")
        for actor in [author,reviewer,editor]:
            c.execute('INSERT INTO visitors VALUES(%s,1)',(actor,))
        c.execute('INSERT INTO rank_links VALUES (%s,%s)',(author,secrets.token_bytes(32)))
        data=dict(action='submit',task='A-01',ok=True,body='模拟原文不可公开，测试 🏛',
                  mime='image/png',data=buf.getvalue(),source='模拟图片',privateName='模拟投稿人',contact='demo@example.invalid')
        shared=act(c,author,'author',dict(data,share=True,excerpt='模拟公开摘要供回归测试',picture=True))
        review=dict(action='review',feedback='人工模拟核对',scope='模拟适用范围',checked=True)
        act(c,reviewer,'reviewer',dict(review,id=shared['id'],verdict='可作参考',listed=True))
        act(c,editor,'editor',dict(action='decide',id=shared['id'],previous=0,revision='test',
                                   explanation='模拟验证备份和恢复记录',confirmed=True,verdict='模型采纳'))
        private=act(c,author,'author',data)
        act(c,reviewer,'reviewer',dict(review,id=private['id'],verdict='需补证'))
        act(c,author,'author',dict(data,parent=private['id']))
        lead=act(c,author,'author',dict(action='leadNew',ok=True,nonce=secrets.token_hex(16),
                     topic='模拟题目',body='这条线索不应出现在公开目录'))
        act(c,reviewer,'reviewer',dict(action='leadReview',id=lead['id'],revision=0,
                     verdict='已关联',related='A-01',remark='只作模拟关联'))
        removed=act(c,author,'author',data)
        act(c,author,'author',dict(action='withdraw',id=removed['id']))
    conn.commit()
    return shared,removed,buf.getvalue()

def verify(conn,shared,removed,original):
    with conn.cursor() as c:
        for table in TABLES+['catalog']:
            c.execute(f'SELECT * FROM ymy39_sandbox.{table} ORDER BY 1')
            before=c.fetchall()
            c.execute(f'SELECT * FROM ymy39_restore.{table} ORDER BY 1')
            assert before and before==c.fetchall(),table
            print(table,len(before),'identical')
        c.execute('SELECT id FROM catalog')
        assert c.fetchall()==[dict(id=shared['id'])]
        c.execute('SELECT original,preview,digest FROM attachments')
        for row in c.fetchall():
            assert row['original']==original and row['digest']==hashlib.sha256(original).digest()
            assert row['preview'].startswith(b'\xff\xd8')
        assert progress(c,shared)['decision']=='模型采纳'
        try:progress(c,removed)
        except Invalid as exc:assert exc.args[0]==404
        else:raise AssertionError('withdrawn receipt returned')
        c.execute('SELECT COUNT(*) n FROM submissions s LEFT JOIN submissions p ON s.parent=p.id WHERE s.parent IS NOT NULL AND p.id IS NULL')
        assert c.fetchone()['n']==0
    print('PASS restored eleven tables, catalog, private blobs, decisions, follow-up and receipt revocation')

def drill(tmp):
    root=Path(tmp)
    bindir=Path(shutil.which('mysqld')).resolve().parent
    sock=str(root/'test.sock')
    env=dict(HOME=tmp,MYSQL_TEST_LOGIN_FILE=str(root/'absent'),PATH='/usr/bin:/bin',LANG='en_US.UTF-8')
    server=[str(bindir/'mysqld'),'--no-defaults','--basedir='+str(bindir.parent),
            '--datadir='+str(root/'data'),'--skip-log-bin','--skip-networking','--mysqlx=OFF',
            '--secure-file-priv=NULL','--innodb-buffer-pool-size=64M','--tmpdir='+tmp,'--socket='+sock,
            '--pid-file='+str(root/'test.pid'),'--log-error='+str(root/'server.log')]
    subprocess.run(server+['--initialize-insecure'],cwd=root,env=env,timeout=90,check=True)
    proc=subprocess.Popen(server,cwd=root,env=env)
    try:
        for _ in range(150):
            if proc.poll() is not None:raise RuntimeError('isolated instance stopped')
            try:
                db=pymysql.connect(unix_socket=sock,user='root',charset='utf8mb4',
                    binary_prefix=True,cursorclass=pymysql.cursors.DictCursor)
                break
            except pymysql.OperationalError:time.sleep(.2)
        else:raise TimeoutError('isolated startup')
        with db:
            with db.cursor() as c:
                c.execute('SELECT @@datadir d,@@skip_networking isolated')
                state=c.fetchone()
                if not state['isolated'] or not Path(state['d']).samefile(root/'data'):
                    raise RuntimeError('refusing other MySQL instance')
            init_schema(db,'ymy39_sandbox')
            sample_rows=sample(db)
            args=['--no-defaults','--protocol=SOCKET','--socket='+sock,'--user=root','--default-character-set=utf8mb4']
            dump=root/'simulation.sql'
            with dump.open('xb') as stream:
                subprocess.run([str(bindir/'mysqldump'),*args,'--single-transaction','--skip-triggers',
                    '--no-tablespaces','--no-create-info','--hex-blob','--set-gtid-purged=OFF',
                    '--skip-add-locks','--skip-disable-keys','ymy39_sandbox',*TABLES],
                    cwd=root,env=env,check=True,timeout=40,stdout=stream)
            checksum=hashlib.sha256(dump.read_bytes()).digest()
            init_schema(db,'ymy39_restore')
            with dump.open('rb') as stream:
                if hashlib.file_digest(stream,'sha256').digest()!=checksum:raise RuntimeError('dump changed')
                stream.seek(0)
                subprocess.run([str(bindir/'mysql'),*args,'--binary-mode','ymy39_restore'],
                    cwd=root,env=env,check=True,timeout=40,stdin=stream)
            verify(db,*sample_rows)
    finally:
        if proc.poll() is None:proc.terminate()
        try:proc.wait(timeout=30)
        except subprocess.TimeoutExpired:
            proc.kill()
            proc.wait()
            raise

if __name__=='__main__':
    if not __debug__:raise RuntimeError('Assertions required')
    os.umask(0o077)
    with tempfile.TemporaryDirectory(prefix='ymy-drill-',dir='/tmp') as tmp:
        drill(tmp)
    print('PASS temporary socket-only instance stopped and scratch data removed')
