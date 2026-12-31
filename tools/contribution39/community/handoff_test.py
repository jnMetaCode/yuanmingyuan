"""Offline role transitions through the actual handlers on a small in-memory SQL double.
No HTTP, MySQL driver calls, file uploads, credentials, locks or real identities.
"""
from pathlib import Path
import hashlib,json,sqlite3,subprocess
from server import act,progress,Invalid

# Reduced schema and syntax shim only for these simulated text records.
# This deliberately cannot verify migrations, storage privileges, locking or concurrency.
class Cursor(sqlite3.Cursor):
    def execute(self,sql,args=()):
        sql=sql.replace('%s','?').replace(' FOR UPDATE','').replace(' FOR SHARE','')
        return super().execute(sql,args)

def reject(status,fn,*args):
    try:fn(*args)
    except Invalid as exc:assert exc.args[0]==status,exc
    else:raise AssertionError('Expected refusal in simulation')

def test():
    root=Path(__file__).resolve().parents[3]
    sample=json.loads(subprocess.check_output(['node','tools/handoff39.mjs','--sample'],cwd=root))
    assert set(sample)=={'task','body','source'} and sample['task']=='HY36'
    db=sqlite3.connect(':memory:')
    db.row_factory=lambda cur,row:dict(zip([d[0] for d in cur.description],row))
    db.create_function('GET_LOCK',2,lambda *_:1)
    db.create_function('SHA2',2,lambda uid,_:hashlib.sha256(uid.encode()).hexdigest())
    db.create_function('UNHEX',1,bytes.fromhex)
    c=db.cursor(factory=Cursor)
    c.executescript('''
      PRAGMA foreign_keys=ON;
      CREATE TABLE tasks(code TEXT PRIMARY KEY,scene,title,paused);
      CREATE TABLE submissions(id TEXT PRIMARY KEY,author,task,parent,body,source,excerpt,share_image,created);
      CREATE TABLE attachments(id TEXT PRIMARY KEY,ext,size);
      CREATE TABLE submitter_info(id TEXT PRIMARY KEY REFERENCES submissions(id) ON DELETE CASCADE,private_name,contact,nickname,rank_visible DEFAULT 0);
      CREATE TABLE reviews(id TEXT PRIMARY KEY REFERENCES submissions(id) ON DELETE CASCADE,
                         reviewer,verdict,feedback,scope,listed,reviewed);
      CREATE TABLE contribution_events(seq INTEGER PRIMARY KEY,record_digest,actor,event_type,occurred);
      CREATE TABLE model_decisions(seq INTEGER PRIMARY KEY,id TEXT REFERENCES submissions(id) ON DELETE CASCADE,
                                   verdict,revision,explanation,decided);
      INSERT INTO tasks VALUES('HY36','模拟景点','模拟石盆',0),('HY-F1','模拟景点','暂停',1);
    ''')
    writer,reader,reviewer,editor=range(1,5)
    post=dict(sample,action='submit')
    reject(400,act,c,writer,'author',post)
    post['ok']=True
    reject(400,act,c,writer,'author',dict(post,task='HY-F1'))
    saved=act(c,writer,'author',post)
    uid=saved['id']
    assert progress(c,saved)['status']=='待核对'
    assert act(c,reader,'author',dict(action='list'))['total']==0
    row=act(c,reviewer,'reviewer',dict(action='list'))['rows'][0]
    assert row['body']==sample['body'] and not row['listed'] and not row['excerpt']
    review=dict(action='review',id=uid,checked=True,scope='模拟轮廓确认',feedback='仅模拟记录',verdict='可作参考')
    reject(403,act,c,writer,'reviewer',review)
    reject(400,act,c,reviewer,'reviewer',dict(review,listed=True))
    act(c,reviewer,'reviewer',review)
    assert progress(c,saved)['decision'] is None and not progress(c,saved)['listed']
    detail=act(c,editor,'editor',dict(action='list'))['rows'][0]
    assert 'body' not in detail and 'source' not in detail
    decision=dict(action='decide',id=uid,verdict='暂缓采用',previous=0,revision='SIM',
                  confirmed=True,explanation='模拟记录不改变任何模型')
    reject(403,act,c,reviewer,'editor',decision)
    reject(403,act,c,writer,'editor',decision)
    act(c,editor,'editor',decision)
    assert progress(c,saved)['decision']=='暂缓采用'
    reject(409,act,c,editor,'editor',decision)
    withdraw=dict(action='withdraw',id=uid)
    reject(404,act,c,reader,'author',withdraw)
    act(c,writer,'author',withdraw)
    reject(404,progress,c,saved)
    for table in ['submissions','reviews','model_decisions']:
        assert c.execute('SELECT COUNT(*) n FROM '+table).fetchone()['n']==0
    assert [r['event_type'] for r in c.execute('SELECT event_type FROM contribution_events ORDER BY seq')]==['投稿','可作参考','暂缓采用','撤回']
    db.close()
    print('PASS synthetic JS handoff through author, reader, reviewer, editor, withdrawal and history. SQLite double only.')

if __name__=='__main__':
    if not __debug__:raise RuntimeError('Assertions required')
    test()
